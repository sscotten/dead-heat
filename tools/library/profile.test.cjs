'use strict';
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'}),errors=[];
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:800},reducedMotion:'reduce'});
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(()=>{
   for(const [k,v] of Object.entries({username:'Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))localStorage.setItem('stampede:'+k,v);
   window.awards=[];addEventListener('stampede-achievement',e=>awards.push(e.detail.id))
  });
  await p.goto(url);await p.waitForSelector('#goGarage');
  await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
  await p.locator('[data-install]').first().click();
  await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
  await p.waitForFunction(()=>phase==='play');
  const legacy=await p.evaluate(()=>{
   coins=17;savePoint();
   const doc=parseSave(profileStore.snapshot());
   doc.career.log.push({...doc.career.active.info,at:1,start:1,wins:1,peak:1200,outcome:'Caught'});
   doc.refuge.wins=1;
   delete doc.career.achievements;doc.career.rev=99;
   const backup=JSON.stringify(doc);
   installCareer(parseSave(backup));return backup
  });
  await p.reload();await p.waitForSelector('#continueTrip');
  const restored=await p.evaluate(()=>({ids:awards,doc:parseSave(profileStore.snapshot()),n:new Set(achievementRows().map(o=>o.id)).size}));
  assert.equal(restored.n,13);
  assert.deepEqual(restored.ids.sort(),['ACH_FIRST_ROUTE','ACH_FULL_THROTTLE','ACH_SANCTUARY']);
  assert.equal(restored.doc.career.rev,undefined);assert.equal(restored.doc.refuge.wins,1);
  assert.deepEqual(restored.doc.career.active,JSON.parse(legacy).career.active);
  await p.reload();await p.locator('#continueTrip').click();await p.waitForFunction(()=>phase==='play');
  assert.deepEqual(await p.evaluate(()=>[coins,awards]),[17,[]]);
  const result=await p.evaluate(()=>{
   const saved=profileStore.snapshot(),source=parseSave(saved);
   const blocked=[{ACH_BROKEN:2},{bad:1},[]].every(achievements=>{
    try{parseSave(JSON.stringify({...source,career:{...source.career,achievements}}));return false}catch{return true}
   });
   const old=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key==='stampede:career:1')throw Error('Quota');return old.call(this,key,value)
   };
   let rejected=false;
   try{installCareer({...source,refuge:{residents:[],wins:72}})}catch{rejected=true}
   const rollback=saved===profileStore.snapshot();
   career.log[0].high=12;
   const failed=!writeCareer()&&!awards.length&&!career.achievements.ACH_ON_FIRE;
   Storage.prototype.setItem=old;
   const ok=writeCareer()&&writeCareer();
   const file=parseSave(profileStore.snapshot());
   profileStore.writeCareer({...career,otherTab:true},profileRev+1);
   const stale=!writeCareer()&&readCareer().otherTab;
   return {blocked,rejected,rollback,failed,ok,awards,earned:file.career.achievements.ACH_ON_FIRE,stale}
  });
  assert.deepEqual(result,{blocked:true,rejected:true,rollback:true,failed:true,ok:true,awards:['ACH_ON_FIRE'],earned:1,stale:true});
  assert.deepEqual(errors,[]);console.log('Passed profile migration, resume, 13 IDs, event deduplication, invalid records, failed write, restore rollback and stale tab checks.')
 }finally{if(errors.length)console.error(errors);await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
