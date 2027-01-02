const {chromium}=require('../library/node_modules/playwright-core');
const fs=require('fs'),zlib=require('zlib'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'../../_site/index.html'),'utf8');
const url='https://sscotten.github.io/dead-heat/',errors=[],db=new Map(),requests=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function poll(f,title){for(let i=0;i<200;i++){if(await f())return;await wait(80)}throw Error('timeout: '+title)}
const identity='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const tester={id:identity,app_metadata:{provider:'google'},aud:'authenticated',email:'driver@example.com',user_metadata:{}};
let browser;
const btn=n=>'[data-cloud="'+n+'"]';
async function device(mobile){
 const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
 const p=await ctx.newPage();p.setDefaultTimeout(6000);
 p.on('pageerror',e=>{console.log('error',e.stack.slice(0,350));errors.push(e.message)});
 await p.addInitScript(()=>{if(top!==self)return;localStorage.setItem('stampede:username','OfflineDriver');localStorage.setItem('stampede:guided-race:1','1');localStorage.setItem('stampede:music','off');localStorage.setItem('stampede:reports','off')});
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=req.url(),json=x=>route.fulfill({json:x,headers:{'Access-Control-Allow-Origin':'*'}});
  if(u===url)return route.fulfill({body:html,contentType:'text/html'});
  if(u==='https://accounts.google.com/gsi/client')return route.fulfill({contentType:'text/javascript',body:`window.google={accounts:{id:{initialize(opts){this.opts=opts},renderButton(host){let b=document.createElement('button');b.id='mockGoogle';b.textContent='Test login';host.append(b);b.onclick=()=>this.opts.callback({credential:'mock.'+this.opts.nonce})}}}}`});
  if(u.includes('/auth/v1/token')){
   const {id_token,nonce}=req.postDataJSON();assert.equal(id_token,'mock.'+require('crypto').createHash('sha256').update(nonce).digest('hex'));
   return json({access_token:'fake',token_type:'bearer',refresh_token:'test',expires_in:3600,user:tester})
  }
  if(u.includes('/auth/v1/logout'))return json({});
  if(u.includes('/auth/v1/user'))return json(tester);
  if(u.includes('/rest/v1/rpc/stampede_sync_v1')){
   assert.equal(req.headers()['authorization'],'Bearer fake');
   const {p_revision:r,p_body:b}=req.postDataJSON();requests.push([mobile,r,!!b]);
   const row=db.get(identity)||{revision:0};if(b&&row.revision===r){
    const saved=new Date().toISOString(),revision=r+1;
    const save=JSON.parse(zlib.gunzipSync(Buffer.from(b,'base64')));assert(!JSON.stringify(save).includes('driver@example.com'));assert(!('rev' in save.career));
    db.set(identity,{revision,saved,body:b,save});return json({revision,saved})
   }
   return json({revision:row.revision,body:row.revision!==r?row.body:null,saved:row.saved,conflict:!!b})
  }
  return route.abort()
 });
 const click=async s=>{try{await p.locator(s).first().click()}catch(e){console.log((await p.locator('body').innerText()).slice(-430));throw e}};
 const shot=async name=>{await wait(350);if(process.env.CAPTURE_SAVES)await p.screenshot({path:name+'.png'})};
 const ev=f=>p.evaluate(f),status=async()=>console.log((await p.locator('#cloudDesk').innerText()).slice(0,500));
 const desk=async()=>{await click('#portSettings');await click('#titleCloud')};
 const sign=async()=>{await click(btn('login'));await click('#mockGoogle')};
 await p.goto(url);await p.waitForSelector('#portSettings');
 return {click,shot,ev,ctx,p,desk,sign,status}
}
(async()=>{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 const a=await device(true);await a.desk();await a.shot('guest');await a.click('#cloudBack');await a.click('#goHome');await a.click('#goGarage');await a.click('#takeRide');await a.click('[data-install]');await wait(550);
 const residents=await a.ev(()=>{(career.earnedMods??={}).C12=true;
 const r={...tripSummary('Caught'),start:12345,at:12346};career.log.push(r);
 // Run each generator through Sanctuary, including temporary forms as a
 // precaution. New registered forms must work without adding a test fixture.
 const c=cards.find(x=>x.type===0);
 const forms=formKeys.map(kind=>specialForm({...c},kind,kind==='Raptor'?6:5,0,kind==='Raptor'?2:0));
 forms.push(childForm({...c,origin:c},{}));
 if(forms.at(-1).species!=='route:child')throw Error('Child fixture was blocked');
 const tables=structuredClone(defaults);
 families.forEach((_,i)=>tables[0].push([typeName(i),'Custom '+i,names[0],1,'None','None','Shop',2,'sample'+i]));
 const custom=prepareGuide(tables).deck.filter(x=>x.custom);
 if(custom.length!==families.length)throw Error('Missing custom animals');
 saveCritters([...cards,...forms,...forms,...custom],true);
 refuge.residents[0].n=10;
 if(refuge.residents.some(x=>portrait(x.animal).includes('undefined')))throw Error('Missing portrait');
 persistHome();savePoint();return refuge.residents});assert(await a.ev(()=>!!career.active));
 await a.p.reload();await a.desk();assert.equal(requests.length,0);await a.sign();
 await a.p.waitForSelector(btn('onlyLocal'));await a.shot('create');await a.click(btn('onlyLocal'));await a.p.waitForSelector(btn('sync'));
 await a.status();await a.shot('linked');assert.equal(db.get(identity).revision,1);assert(db.get(identity).save.career.active);
 const b=await device(false);await b.desk();await b.sign();await b.p.waitForSelector(btn('onlyCloud'));await b.shot('transfer');await b.click(btn('onlyCloud'));await b.click(btn('confirm'));
 await b.p.waitForSelector('#continueTrip');assert(await b.ev(()=>career.earnedMods.C12));await b.click('#continueTrip');await wait(450);assert(await b.ev(()=>!!trip));
 assert.deepEqual(await b.ev(()=>refuge.residents),residents);
 assert(await b.ev(()=>{
  const doc=JSON.parse(profileStore.snapshot()),list=doc.refuge.residents;
  const raptor=list.find(x=>x.species==='route:Raptor'),custom=list.find(x=>x.species.startsWith('new:'));
  if(raptor?.animal!==-12||!custom||!list.some(x=>x.species==='route:child'&&x.animal===-1))return false;
  return [{animal:-200},{species:'route:Panther'},{animal:-2},{animal:-1},{animal:'-12'},
   {animal:animals.length},{...custom,animal:animals.length+1},{...custom,animal:animals.length+families.length}].every(bad=>{
   list[0]={...raptor,...bad};
   try{parseSave(JSON.stringify(doc));return false}catch{return true}
  })
 }));
 await b.ev(()=>{(career.earnedMods??={}).C01=true;savePoint()});
 await poll(()=>db.get(identity).save.career.earnedMods.C01,'resumed progress uploaded');
 console.log('Mobile → PC, active run and unlocks OK');
 await a.click(btn('sync'));await a.p.waitForSelector('#continueTrip');assert(await a.ev(()=>career.earnedMods.C01));
 await a.ctx.setOffline(true);await wait(150);await a.ev(()=>{career.earnedMods.C05=true;refuge.residents[0].n+=2;persistHome();career.log.unshift({...career.log[0],start:321,at:12349});writeCareer()});
 await a.p.reload();await a.p.waitForSelector('#continueTrip');assert(await a.ev(()=>!navigator.onLine&&career.earnedMods.C05));console.log('Offline restart OK');
 const rev=db.get(identity).revision;
 await b.ev(()=>{career.earnedMods.C14=true;refuge.residents[0].n+=3;persistHome();career.log.unshift({...career.log[0],start:322,at:12348});writeCareer()});await poll(()=>db.get(identity).revision>rev,'pc save');
 assert(!db.get(identity).save.career.earnedMods.C05);
 await a.ctx.setOffline(false);await a.p.waitForSelector(btn('combineCloud'));await a.shot('conflict');await a.click(btn('combineCloud'));
 await poll(()=>db.get(identity).save.career.earnedMods.C05,'merged');await a.p.waitForSelector('#continueTrip');
 residents[0].n=15;
 assert.deepEqual(db.get(identity).save.refuge.residents,residents);
 assert(db.get(identity).save.career.earnedMods.C14);assert.equal(db.get(identity).save.career.log.length,3);assert.equal(db.get(identity).save.refuge.residents[0].n,15);
 await a.desk();await a.p.getByText('Previous save files ›').waitFor();await a.click(btn('out'));await a.click(btn('disconnect'));await a.p.waitForSelector(btn('login'));
 assert(await a.ev(()=>career.earnedMods.C14&&!localStorage.getItem('stampede:auth:v1')));
 console.log('Offline conflict, merge, backup, sign out OK',requests);
 await a.click(btn('files'));const download=a.p.waitForEvent('download');await a.click('#backupWrite');const file=await (await download).path();
 assert(!fs.readFileSync(file,'utf8').includes('driver@example.com'));
 await a.ev(()=>{career.earnedMods.C14=false;writeCareer()});
 await a.p.locator('#restoreFile').setInputFiles(file);await a.click('#archiveApply');await a.p.waitForSelector('#continueTrip');
 assert(await a.ev(()=>career.earnedMods.C14&&career.log.length===3&&refuge.residents[0].n===15));
 assert.deepEqual(await a.ev(()=>refuge.residents),residents);
 console.log('Backup, merge and restore passed for',residents.length,'residents including',residents.filter(x=>x.species.startsWith('route:')).length,'special forms and',residents.filter(x=>x.species.startsWith('new:')).length,'custom animals');assert.deepEqual(errors,[])
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1}).finally(()=>browser?.close())

