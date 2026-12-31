// Run with node tools/library/committed-choices.test.cjs. All storage is temporary.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(()=>{
   for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))
    localStorage.setItem('stampede:'+k,v);
   let seed=730;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  });
  p.setDefaultTimeout(10000);
  const resume=async()=>{
   await p.reload();await p.waitForSelector('#goGarage');await p.evaluate(()=>continueTrip())
  };
  await p.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
  await p.waitForSelector('#goGarage');
  await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
  await p.locator('[data-install]').first().click();
  await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
  await p.waitForFunction(()=>phase==='play');
  // Play through the first stop. Saving a choice must not roll back the scored hand.
  await p.evaluate(()=>{
   clearLesson();clearUnlockNotice();closeSheet();charms=[];
   const rescue=serviceStops.find(site=>site.edit==='rescue');
   room.roadblocks[0]=rescue;gates[0]=rescue;
   suppliesByStop[0]=[rescue,serviceStops.find(site=>site.edit==='paint')];
   pos[0]=furthest=Math.max(0,threshold(0)-handPreview.distance);pos[1]=-100;
   controls();play(handPreview)
  });
  await p.click('[data-run-tab="deck"]');await p.click('.returnPick');
  await p.click('[data-supply="0"]');await p.click('[data-service="0"]');
  const options=await p.innerText('.serviceGrid');
  await p.click('[data-run-tab="deck"]');await p.keyboard.press('Escape');
  for(let n=0;n<3;n++)await p.keyboard.press('Escape');
  assert.ok(await p.isEnabled('#doService'));
  const start=await p.evaluate(()=>[collection.length,trip.turns.length,turn,trip.drops]);
  await resume();
  assert.equal(await p.innerText('.serviceGrid'),options);
  await p.click('#skipService');await p.waitForFunction(()=>phase==='play'&&!modal.open);
  assert.deepEqual(await p.evaluate(()=>[collection.length,trip.turns.length,turn,trip.drops,gate]),[start[0],start[1],start[2]+1,start[3],1]);
  // Trade In has two successive reveals. Neither one can return to a sibling choice.
  await p.evaluate(()=>{
   enterShop();closeSheet();clearUnlockNotice();
   pendingPick={kind:5,offers:[{...editOffer('trade'),options:speciesList(cards).slice(0,3)},editOffer('training')]};
   chooseOffer(5,pendingPick.offers,finishPurchase)
  });
  await p.click('[data-tool="0"]');await p.click('[data-species-pick="0"]');
  const rows=()=>p.locator('.editHand button').evaluateAll(nodes=>nodes.map(b=>b.dataset.index));
  const before=await rows();assert.ok(before.length);
  await resume();await p.waitForSelector('.editHand');assert.deepEqual(await rows(),before);
  await p.click('#skip');await p.waitForFunction(()=>phase==='shop'&&!modal.open&&!pendingPick);
  await p.evaluate(()=>{trip.mods=['paint'];renderShop('')});
  await p.click('#freshPaint');await p.click('#skip');
  assert.ok(await p.evaluate(()=>trip.paintUsed&&$('#freshPaint').hidden&&!pendingPick));
  assert.deepEqual(errors,[]);
  console.log('Passed supply inspection, repeated Escape, resume, skip, trade targets and free paint.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
