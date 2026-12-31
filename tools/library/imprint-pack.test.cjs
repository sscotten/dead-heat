// Exercise the reward buttons in Chrome, including the shared deck picker.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const errors=[],p=await browser.newPage({offline:true,viewport:{width:1440,height:850},reducedMotion:'reduce'});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.stack));
  await p.addInitScript(()=>{
   for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off'}))
    localStorage.setItem('stampede:'+k,v)
  });
  await p.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
  await p.locator('#goGarage').waitFor();
  await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
  await p.locator('[data-install]').first().click();
  await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
  await p.waitForFunction(()=>phase==='play');
  const keys=['giant','pupil','wild'];
  for(const [i,skip] of [[0,true],[0,false],[1,false],[2,false]]){
   const key=keys[i];
   await p.evaluate(({keys,i})=>{
    clearLesson();clearUnlockNotice();closeSheet();phase='done';room.edit=13;
    charms=i===2?[pool.findIndex(t=>t.work===108)]:[];
    collection=starterDeck().map(c=>i?{...c,trait:'giant'}:{...c});
    const offers=keys.map(key=>{
     const t=enhancements.find(e=>e.key===key);return editOffer('enhance',t.rarity,t)
    });
    pendingPick={kind:6,grade:0,offers};collectReward(room.edit)
   },{keys,i});
   const choice=p.locator('[data-tool="'+i+'"]'),cards=p.locator('#collection .rewardPick');
   await choice.click();
   assert.deepEqual(errors,[]);
   const draw=()=>cards.evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.index)));
   const indices=await draw();assert.ok(indices.length>0,key+' should open card selection');
   await p.click('[data-run-tab="deck"]');await p.click('.returnPick');
   assert.deepEqual(await draw(),indices);
   await p.keyboard.press('Escape');assert.equal(await choice.count(),0);
   assert.equal(await p.textContent('#skip'),'Skip');
   if(skip){
    await p.click('#skip');await p.waitForFunction(()=>phase==='shop'&&!modal.open&&!pendingPick);
    assert.equal(await p.evaluate(()=>collection.some(c=>c.trait)),false);
    continue
   }
   await cards.first().click();await p.click('#apply');
   if(i===1){
    await p.click('#keepImprint');
    assert.equal(await p.evaluate(j=>collection[j].trait,indices[0]),'giant');
    await p.click('#apply');await p.click('#replaceImprint')
   }
   await p.locator('.deckResult').waitFor();
   assert.deepEqual(await p.evaluate(j=>imprintKeys(collection[j]),indices[0]),i===2?[key,'giant']:[key]);
   await p.click('#ok');await p.waitForFunction(()=>phase==='shop'&&!modal.open&&!pendingPick)
  }
  assert.deepEqual(errors,[]);
  console.log('Imprint Pack passed • inspect, skip, add, cancel, replace, Double Coat and return to shop')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
