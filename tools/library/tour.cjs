'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

// Run the real first launch in isolated storage. Nothing here runs in a player's tab.
async function capture(browser,output){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1.5,offline:true,isMobile:true,hasTouch:true});
 try{
  const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto(pathToFileURL(path.join(output,'index.html')).href);
  const wait=ms=>p.waitForTimeout(ms);
  const tap=s=>p.locator(s).first().tap();
  const rows=await p.evaluate(()=>tutorialSteps.map(({id,name,chapter})=>({id,name,chapter,...tutorialCopy(id)})));
  const slides=[];
  const shot=async(id,label,custom='',time=450)=>{
   await wait(time);
   const row=rows.find(r=>r.id===id);
   const hand=await p.evaluate(()=>turn);
   const text=custom||await p.evaluate(()=>{
    const el=document.querySelector('body > #lesson')||document.querySelector('dialog[open] .rescueStory .storyText')||document.querySelector('#pickHint');
    return el?.innerText.trim()
   });
   assert(text,id+' missing tutorial text');
   const capture=await cdp.send('Page.captureScreenshot',{format:'webp',quality:94});
   const image='data:image/webp;base64,'+capture.data;
   slides.push({id,chapter:row?.chapter||'Hand '+hand,label:label||row?.name,text,image,note:!!custom});
   console.log('Tour',id,text.slice(0,34).replace(/\n/g,' '));
  };
  const move=async(from,to)=>{
   const at=n=>p.locator('#hand [data-card="'+n+'"] .card').first().boundingBox();
   const a=await at(from),b=await at(to);
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
   await p.mouse.down();
   await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:14});
   await p.mouse.up();await p.mouse.move(1,1);await wait(300);
  };
  const hand=n=>p.waitForFunction(n=>turn===n&&phase==='play'&&!!handPreview,n,{timeout:45000});
  // Complete the separate local profile step before capturing the rescue tutorial.
  await p.locator('#driverName').fill('TourDriver');
  await tap('#saveUsername');
  await p.waitForSelector('#driveStart');
  await shot('arrival','The rescue','',1250);
  await tap('#driveStart');
  for(let n=1;n<=13;n++){
   await hand(n);await wait(230);
   if(n===1){
    await p.evaluate(()=>{fast=true;assist.road=3});
    await shot('meet');await tap('.driveNext');
    await shot('card',null,'',780);await tap('.driveNext');
   }
   if(n===2){
    await shot('colorPair','Color combo');await move(2,1);
    await shot('colorReady','Color bonus');
   }
   if(n===3){
    await shot('pair','Family combo');await move(2,1);
    await shot('double-match','Both bonuses','The red Cat and Monkey match in color and family. The Monkey gets both Power bonuses.',820);
   }
   if(n===4||n===6||n===8||n===12){
    await shot('hand-'+n,'Free play','No prompt here. The player can arrange the hand and play at their own pace.',750);
   }
   if(n===5){
    await shot('echoPair','Set up an Echo');await move(2,1);
    await shot('echo-ready','Monkeys paired','',230);
   }
   if(n===7){await shot('frenzy');await tap('.driveNext')}
   if(n===8){await move(2,0);await move(3,2);await shot('cats','Cats together','Putting the two red Cats together adds an Echo and matches both color and family.',700)}
   if(n===9){
    await shot('bench','Hold a card');await tap('[data-card="3"]');
    await shot('held','Wolf held','The Wolf waits for the next hand. The three orange cards play together.',800);
   }
   if(n===10){
    await shot('previous','Previous Hand');await move(1,0);
    assert(await p.evaluate(()=>lesson.gain>0));
    await shot('continued','Streak continued');
   }
   if(n===11){
    await shot('redraw','Redraw');await tap('#swap');await shot('replace','Pick one card');
    await tap('[data-card="3"]');await hand(n);
    await shot('redrawn','New card','Only the last card changes. The other three stay in place.',1150);
   }
   if(n===13)await shot('finale','Final pickup');
   await tap('#play');await p.evaluate(()=>{if(fastPad)fastPad.hurry(true)});
   if(n===5){
    await p.waitForFunction(()=>lesson?.key==='echo',null,{timeout:30000});
    await shot('echo','Echo in action');await tap('.driveNext')
   }
  }
  await p.waitForSelector('.homeSafe',{timeout:45000});
  await shot('arrivalSafe','Sanctuary','',1900);
  assert.deepEqual(errors,[]);
  return {slides,rows}
 }finally{await ctx.close()}
}
function render({slides,rows},d,output){
 const byId=new Map(rows.map(r=>[r.id,r]));
 const extra={'echo-ready':'echoPair','double-match':'pair',held:'bench',redrawn:'replace'};
 const names=new Set();
 const sections=['Opening','First combos','Echoes & Frenzy','Hold & redraw','Final stretch'];
 for(const s of slides){
  const n=Number(s.chapter.split(' ')[1])||0;
  s.group=sections[s.id==='arrivalSafe'?4:n<2?0:n<5?1:n<9?2:n<12?3:4];
  s.edit=byId.has(s.id)?s.id:extra[s.id];
  names.add(s.id);
 }
 const art=(k,i=0)=>d[k][i].art;
 const illustrations={
  rideTip:d.buses.find(b=>b.name==='Race Car')?.art,perkTip:d.parts.find(p=>p.key==='battery').art,routeTip:d.parts.find(p=>p.key==='detour').art,
  threat:art('disasters'),effects:d.parts.find(p=>p.key==='tank').art,supplyTip:d.parts.find(p=>p.key==='supply').art,blockTip:d.parts.find(p=>p.key==='detour').art,
  stopTip:d.parts.find(p=>p.key==='window').art,packTip:art('packs',0)+art('packs',1),modTip:art('charms'),overdriveTip:d.charms.find(m=>m.name==='Factory Finish').art+d.ultimates.find(u=>u.name==='Overload').art,
  traitTip:d.packs.find(p=>p.kind===6).art,skillTip:art('ultimates'),streakTip:art('streaks',1),bossTip:art('bosses'),unlockTip:art('buses',2)
 };
 for(const row of rows.slice(rows.findIndex(r=>r.id==='safeReplay')+1)){
  slides.push({id:row.id,group:'Later · '+row.chapter,chapter:row.chapter,title:row.title||row.name,label:row.name,
   art:illustrations[row.id]||art('buses'),text:row.body,edit:row.id});
  names.add(row.id)
 }
 // These are variations of the opening / closing controls, not extra hands.
 for(const id of ['skipTour','safeReplay'])names.add(id);
 for(const row of rows)assert(names.has(row.id),'Add tutorial capture for '+row.id);
 assert.equal(new Set(slides.map(s=>s.id)).size,slides.length);
 const assets={logo:d.meta.logo,cat:art('animals'),night:d.meta.night,country:d.meta.country};
 const html=fs.readFileSync(path.join(__dirname,'tour.html'),'utf8').replace(/^\uFEFF/,'').replace('__DATA__',()=>JSON.stringify({slides,assets}).replaceAll('<','\\u003c'));
 const dir=path.join(output,'wiki/tutorial');
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'index.html'),html);
 console.log('Tutorial slideshow:',slides.length,'slides,',Math.round(Buffer.byteLength(html)/1024),'KB')
}
module.exports=async function buildTour(browser,output,d){
 render(await capture(browser,output),d,output);
 const check=await browser.newPage({viewport:{width:390,height:844},offline:true});
 try{
  await check.goto(pathToFileURL(path.join(output,'wiki/tutorial/index.html')).href+'#colorPair');
  assert.equal(await check.locator('#name').textContent(),'Color combo');
  await check.locator('#next').click({timeout:3500});
  assert(check.url().endsWith('#colorReady'));
  await check.locator('#screen').evaluate(img=>img.decode());
  await check.locator('#open').click({timeout:3500});
  assert(await check.locator('nav button').count()>=25)
 }finally{await check.close()}
};
