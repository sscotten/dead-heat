'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chapters = require('./chapters.json');
const tips = require('./tips.json');
const root = path.resolve(__dirname, '../..');
const output = path.join(root, '_site');
const read = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/,'');
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,12);

// Only the game and its public assets go to Pages. Do not ship build tooling.
function stageFiles(){
 fs.mkdirSync(path.join(output,'wiki'), {recursive:true});
 for(const item of fs.readdirSync(root,{withFileTypes:true})){
  if(!['index.html','manifest.webmanifest','wiki','assets','about','privacy'].includes(item.name) && !/\.(png|ico|webp|svg|js|css|woff2?|mp3|ogg)$/i.test(item.name)) continue;
  if(item.isDirectory()||item.isFile()){
   fs.cpSync(path.join(root,item.name),path.join(output,item.name),{
    recursive:true,filter:source=>source!==path.join(root,'wiki/data.js')
   });
  }
 }
}
function prepare(d){
 for(const a of d.animals){
  const pixels = a.art.match(/<g [^>]*>([\s\S]+)<\/g>/)?.[1].replaceAll('/>','></path>');
  if(pixels)for(const face of a.faces)face.svg=face.svg.replace(pixels,'@@');
 }
 const previousMods={"Dashboard Cat":"Lucky Cat","Jump Starter":"Second Wind","Emergency Turbo":"Dark Horse","Smoke Screen":"False Start","Radar Detector":"Inside Tip","Reserve Tank":"Deep Pockets","Gullwing Doors":"Flock","Coilovers":"Rebound","Fuzzy Dice":"High Roller","Mud Flaps":"Mud Track","Twin Turbo":"Double Down","Intercooler":"Cold Snap","Fish Tank":"School","Bug Zapper":"Swarm","Cattle Guard":"Poacher’s Net","Claw Decals":"Predator","Subwoofer":"Wild Instinct","Rally Lights":"Pack Leader","Factory Finish":"Feeding Time","Spare Tire":"Spare Tire","Blue Underglow":"Blue Lagoon","Redline Gauge":"Seeing Red","Pine Freshener":"Evergreen","Amber Beacon":"Sunset","Color-Shifting Paint":"Chameleon","Racing Stripes":"Color Rush","Water Pump":"Watering Hole","Rear Wing":"Jetstream","Oil Slick":"Venom","Outboard Motor":"High Tide","Honeycomb Grille":"Hive Mind","Tandem Axle":"Noah’s Ark","Dual Exhaust":"Copycat","Spark Plug":"Underdog","Mini Pistons":"Ant Colony","Pocket Rocket":"Small but Mighty","Lift Kit":"Heavyweight","Hood Ornament":"Apex Predator","Stick Shift":"Food Chain","Prism Wrap":"Rainbow","Safari Snorkel":"Biodiversity","Hybrid Engine":"Ecosystem","Nitrous Bottle":"Second Chance","Lucky Shifter":"Slot Machine","Low Fuel Light":"Desperation","Odometer":"Creature of Habit","Lockbox":"Piggy Bank","Toll Tag":"Bounty Hunter","Coin Tray":"Nest Egg","Performance Chip":"Dream Team","Scrap Magnet":"Growing Pains","Cargo Trailer":"Animal Shelter","Bumper Stickers":"The Collector","Trophy Rack":"Boss Hunter","Tracking Collar":"Obsession","Novelty Horn":"Duck Duck Goose","Spray Gun":"Paint Roller","Trickle Charger":"Patience","Weight Reduction":"Travel Light","Passenger Seat":"Shotgun","Timing Belt":"Dynamic Duo","Premium Fuel":"Star Power","Roof Rack":"Double Delivery","Rearview Mirror":"Rearview Mirror","Adaptive Transmission":"Natural Selection"};
 for(const x of d.charms){
  x.previousName=previousMods[x.name];
  if(x.name==='Dashboard Cat')x.group='Stars';
  if(x.name==='Emergency Turbo')x.group='Frenzy';
  if(x.name==='Jump Starter')x.group='Echoes';
 }
 d.roadblocks=[...d.disasters,...d.bosses].filter(e=>e.block).map(e=>({
  name:e.block.name,source:e.name,desc:e.block.desc,at:e.block.at.map(n=>n+1),art:e.art,ink:e.ink
 }));
 // A video is historical footage. Never attach the next clip to a new enemy.
 d.meta.chapters=chapters;
 for(const e of [...d.disasters,...d.bosses]){
  e.chapter=chapters.findIndex(clip=>clip.name===e.name);
  e.tip=tips[e.name];
 }
 for(const [key,list] of Object.entries(d)){
  if(key==='meta')continue;
  assert(Array.isArray(list),key);
  for(const e of list){
   assert(e.name && (e.art || e.short || d.meta.sky[e.scene]),'Incomplete entry in '+key+': '+e.name);
   if(e.rules&&new Set(e.rules).size===1)delete e.rules;
  }
 }
 return 'const data='+JSON.stringify(d).replaceAll(' xmlns=\\"http://www.w3.org/2000/svg\\"','')+';\n';
}

// Stamp the final page, including wiki edits, and make every asset verifiable
// even if a CDN edge is serving files from two different deployments.
function packageGame(){
 const files=['index.html','manifest.webmanifest','bus-180.png','bus-192.png','bus-512.png'];
 const file=name=>path.join(output,name);
 const worker=read(file('sw.js'));
 const marker='__STAMP_RELEASE__';
 const html=read(file('index.html'));
 const slot=`const gameRelease='${marker}'`;
 assert(html.includes(slot)&&worker.includes(marker)&&worker.includes('/* STAMP_ASSETS */ {}'));
 const hash=createHash('sha256').update(worker);
 for(const name of files)hash.update(name).update(fs.readFileSync(file(name)));
 const release=hash.digest('hex').slice(0,16);
 fs.writeFileSync(file('index.html'),html.replace(slot,`const gameRelease='${release}'`));
 const assets={};
 for(const name of files)assets[name]='sha256-'+createHash('sha256').update(fs.readFileSync(file(name))).digest('base64');
 fs.writeFileSync(file('sw.js'),worker.replace(marker,release).replace('/* STAMP_ASSETS */ {}',JSON.stringify(assets)));
 console.log('Offline release',release);
}


async function build(){
 require('./assemble.cjs')();
 stageFiles();
 // Ship the text inside the game so offline installs need no extra request.
 const game=path.join(output,'index.html'),input=JSON.parse(read(path.join(root,'tutorial.json')));
 const anchor='<script type="application/json" id="tutorialData">';
 const config=JSON.parse(read(path.join(root,'balance.json')));
 assert(config?.version===1 && config.values && typeof config.values==='object'&&!Array.isArray(config.values),'Invalid balance.json');
 const safe=JSON.stringify(config).replaceAll('<','\\u003c');
 fs.writeFileSync(path.join(output,'balance.json'),safe);
 const words=JSON.parse(read(path.join(root,'wording.json')));
 assert.equal(words.version,1,'Unknown wording version');
 const runtime=read(path.join(root,'wiki/wording.js'));
 require(path.join(root,'wiki/wording.js'))(words.entries);
 const injectWording=s=>{
  assert(s.includes('id="wordingData"'),'Missing wording slot');
  return s.replace(/(<script type="application\/json" id="wordingData">).*?(<\/script>)/s,(_,a,b)=>a+JSON.stringify(words).replaceAll('<','\\u003c')+b)
 };
 const htmlSource=injectWording(read(game))
  .replace(/\/\/ Display overrides never change[\s\S]*?\/\/ End of display overrides/,()=>runtime.trimEnd())
  .replace(/(<script type="application\/json" id="balanceData">).*?(<\/script>)/s,(_,a,b)=>a+safe+b)
  .replace('/* library preview goes here */',()=> 'window.getLibrarySnapshot=()=>'+read(path.join(__dirname,'collect.js'))+';');
 assert(htmlSource.includes('window.getLibrarySnapshot='),'Missing balance preview');
 
 assert(htmlSource.includes(anchor),'Missing tutorial text slot');
 const start=htmlSource.indexOf(anchor)+anchor.length,end=htmlSource.indexOf('</script>',start);
 assert(end>start,'Unclosed tutorial text slot');
 fs.writeFileSync(game,htmlSource.slice(0,start)+JSON.stringify(input).replaceAll('<','\\u003c')+htmlSource.slice(end));
 packageGame();
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{if(msg.type()==='error'&&msg.text().includes('SyntaxError'))errors.push(msg.text())});
  // No saved run, external sheet or network data can override this commit.
  await page.context().setOffline(true);
  await page.addInitScript(()=>{localStorage.setItem('stampede:username','WikiDriver');localStorage.setItem('stampede:guided-race:1','1');localStorage.setItem('stampede:context:1','off')});
  await page.goto(pathToFileURL(path.join(output,'index.html')).href);
  assert.deepEqual(errors,[]);
  await page.locator('#goGarage').click({timeout:8000});
  await page.locator('[data-mount]').first().click({timeout:8000});
  const d=await page.evaluate(read(path.join(__dirname,'collect.js')));
  assert.deepEqual(errors,[]);
  const fields=new Map(d.meta.fields.map(f=>[f.id,f]));
  for(const [key,v] of Object.entries(config.values)){
   const field=fields.get(key);
   assert(field,'Unknown balance key: '+key);
   assert.equal(field.value,v,'Invalid override for '+key);
  }
  for(const field of fields.values()){
   assert(Number.isFinite(field.value)&&field.value>=field.min&&field.value<=field.max,'Invalid balance value for '+field.id);
  }
  assert(d.meta.fields.filter(f=>f.cat==='drops'&&f.access&&!f.value&&!d.meta.fields.some(g=>g.cat==='drops'&&g.entry===f.entry&&g.id.startsWith('drop.targets.'))).length>=3,'Keep at least three non-regional Supply Drops enabled for Signal Booster');
  const access=d.meta.fields.filter(f=>f.goalKey);
  assert(access.some(f=>f.cat==='buses'&&!f.value&&!f.goalText),'Keep a Starter vehicle');
  for(const f of access){
   const choice=fields.get(f.goalKey).value;
   assert(!choice||(f.cat==='buses'&&choice===68)||d.meta.unlockRules.some(r=>r.id===choice),'Unsupported unlock rule for '+f.entry)
  }
  for(let i=0;i<3;i++)assert.equal([0,1,2].reduce((sum,k)=>sum+fields.get('odds.'+i+'.'+k).value,0),100,'Pack odds must total 100%');
  assert.equal([0,1,2].reduce((sum,k)=>sum+fields.get('dropOdds.'+k).value,0),100,'Supply Drop odds must total 100%');
  assert.equal([0,1,2].reduce((sum,k)=>sum+fields.get('shopOdds.'+k).value,0),100,'Shop odds must total 100%');
  for(const pack of d.packs){
   const kind=pack.kind;
   const amounts=d.meta.grades.map((_,tier)=>fields.get('price.packs.'+kind+'.'+tier).value);
   assert.deepEqual(d.meta.prices.packs[kind],amounts,pack.name+' price mismatch')
  }
  const dir=path.join(output,'wiki');
  fs.writeFileSync(path.join(dir,'data.js'),prepare(d));
  // The dashboard shell contains no reports or private reader credentials.
  const linked=new Set(d.meta.fields.filter(f=>f.cat==='buses'&&f.access&&!f.value&&f.goalText&&fields.get(f.goalKey)?.value===68).map(f=>f.entry));
  const roster=d.buses.map(v=>v.name).filter(name=>linked.has(name));
  assert.equal(roster.length,linked.size,'Stats roster mismatch');
  const stats=read(path.join(root,'tools/analytics/reports.html')).replace('/*linkedVehicles*/[]',()=>JSON.stringify(roster).replaceAll('<','\\u003c'));
  assert(!/attachReportReader\s*\(\s*['"][a-f0-9]{64}/i.test(stats),'Do not ship a paired reader');
  // Reuse the licensed, pinned client from the game without loading the game or its save logic.
  const authStart=htmlSource.indexOf('<script>/* Supabase Auth '),authEnd=htmlSource.indexOf('</script>',authStart);
  assert(authStart>=0&&authEnd>authStart&&stats.includes('<!-- stats-auth -->'),'Missing Stats sign-in client');
  const authBundle=htmlSource.slice(authStart,authEnd+9);
  // The wiki only loads this client when a saved login needs renewal.
  fs.writeFileSync(path.join(dir,'session-client.js'),htmlSource.slice(authStart+8,authEnd));
  const gate=read(path.join(dir,'sandbox.html'));
  assert(gate.includes('src="owner.js"')&&!gate.includes('labEngine'),'Never publish the offline sandbox');
  fs.writeFileSync(path.join(dir,'sandbox.html'),gate.replace('src="owner.js"','src="owner.js?v='+digest(fs.readFileSync(path.join(dir,'owner.js')))+'"'));
  fs.writeFileSync(path.join(dir,'stats.html'),stats.replace("script-src 'unsafe-inline' file:","script-src 'unsafe-inline'").replace('<!-- stats-auth -->',()=>authBundle));
  const html=injectWording(read(path.join(dir,'index.html'))).replace('href="../tools/analytics/reports.html"','href="stats.html"').replace(/(src|href|data-app)="(owner\.js|data\.js|library\.js|library\.css|wording\.js|editor\.js|balance\.js|balance\.css)"/g,
    (_,attr,file)=>attr+'="'+file+'?v='+digest(fs.readFileSync(path.join(dir,file)))+'"');
  fs.writeFileSync(path.join(dir,'index.html'),html);
  await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
  assert.deepEqual(errors,[]);
  await page.waitForFunction(()=>typeof flat!=='undefined'&&flat.length>0,null,{timeout:12000});
  const totals=await page.evaluate(()=>{
   for(const e of flat){
    show(e);
    const el=document.querySelector('#detail');
    if(!el.querySelector('h2')||!el.querySelector('svg')||el.innerHTML.includes('@@')||el.innerText.includes('undefined'))throw Error('Bad entry '+e.id);
   }
   if(new Set(flat.map(x=>x.id)).size!==flat.length)throw Error('Duplicate wiki links');
   return {fields:data.meta.fields.length,entries:flat.length,animals:data.animals.length,cards:data.animals.reduce((n,a)=>n+a.faces.length,0),charms:data.charms.length,bosses:data.bosses.length,clips:lineup.length}
  });
  assert.deepEqual(errors,[]);
  console.log('Game and library verified:',totals);
  await require('./tour.cjs')(browser,output,d)
 }finally{await browser.close()}
}
build().catch(error=>{console.error(error);process.exitCode=1});

