// Run with node tools/library/mod-replacement.test.cjs. Uses isolated offline browser storage.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [width,height] of [[390,844],[1280,800],[320,640]]){
   const p=await browser.newPage({viewport:{width,height},offline:true,isMobile:width<900,hasTouch:width<900,reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.stack));
   p.setDefaultTimeout(5500);
   await p.addInitScript(()=>{
    for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))
     localStorage.setItem('stampede:'+k,v);
    let seed=730;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   });
   await p.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
   await p.waitForSelector('#goGarage');
   await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
   await p.locator('[data-install]').first().click();
   await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
   await p.waitForFunction(()=>phase==='play');
   const click=s=>p.locator(s).first().click();
   const text=s=>p.locator(s).first().textContent();
   const snap=async name=>{if(process.env.MOD_SHOTS){await p.waitForTimeout(300);await p.screenshot({path:path.join(process.env.MOD_SHOTS,name+width+'.png'),animations:'disabled'})}};
   await p.evaluate(()=>{
    window.gear=k=>pool.findIndex(t=>t.work===k);
    clearLesson();clearUnlockNotice();closeSheet();
    trip.mods=[];charms=[78,90,107,1,76].map(gear);setRideRules();putWork(76,2);
    coins=28;updateLeft();openRunMenu()
   });
   assert.match(await text('[data-menu=equipped]'),/5\/5/);
   await click('[data-menu=equipped]');
   assert.match(await text('.fieldHead h2'),/5\/5/);
   await p.evaluate(()=>{closeSheet();clearUnlockNotice();enterShop();inventory=[{id:gear(2)},{id:gear(5)}];raisePrice(gear(90),4);renderShop('')});
   assert.equal(await text('#shopModCount'),'5/5');
   await snap('shop');
   const before=await p.evaluate(()=>({cash:coins,cost:offerState('charm',inventory[0]).cost,payout:sellValue(gear(90)),bonus:wv(78)}));
   await click('[data-charm-info="0"]');
   assert.match(await text('.stockExtra'),/5\/5/);
   await click('#stockBuy');
   assert.match(await text('[data-run-tab=charms]'),/5\/5/);
   assert.equal(await text('[data-replace="1"] .swapPayout'),'Sell +$'+before.payout);
   assert.ok(await p.locator('[data-replace="2"]').isDisabled());
   assert.match(await text('[data-replace="4"]'),/No spare slot/);
   await snap('swap');
   if(width===390){
    assert.ok(await p.evaluate(()=>savePoint()));
    await p.reload();await p.waitForSelector('#goGarage');
    await p.evaluate(()=>{window.gear=k=>pool.findIndex(t=>t.work===k);continueTrip()});
    await p.waitForSelector('[data-replace]');
    assert.equal(await p.evaluate(()=>coins),before.cash-before.cost);
    assert.equal(await text('[data-replace="1"] .swapPayout'),'Sell +$'+before.payout);
   }
   await click('[data-run-tab=charms]');
   await click('.returnPick');
   await p.evaluate(()=>{window.old=$('[data-replace="1"]')});
   await click('[data-replace="1"]');
   const result=await p.evaluate(()=>{old.onclick();return [coins,workStat(78),trip.doubleNext,charms.map(i=>pool[i].work),pendingPick]});
   assert.deepEqual(result,[before.cash-before.cost+before.payout,before.bonus,true,[78,2,107,1,76],null]);
   // Pick a free reward while full. Time Capsule cannot displace that reward.
   const reward=await p.evaluate(()=>{
    const id=gear(90);chooseOffer(1,[{id,rarity:charmTier(id)}],()=>renderShop(''));
    return coins+sellValue(gear(76))
   });
   await click('[data-pick="0"]');await click('[data-replace="4"]');
   assert.deepEqual(await p.evaluate(()=>[coins,modCount(),pool[charms[4]].work,workStat(78)]),[reward,'5/5',90,before.bonus*2]);
   // A normal sale of a charged capsule still creates its copy.
   await p.evaluate(()=>{charms[4]=gear(76);putWork(76,2);manageCharms(4)});
   assert.match(await text('.gearDesk h2'),/5\/5/);
   await click('#sellGear');await click('#sellNow');
   assert.deepEqual(await p.evaluate(()=>[modCount(),new Set(charms).size,work(76)]),['5/5',4,false]);
   // Plus One needs a Common to unlock the sixth slot. Swapping away the only
   // Common or Plus One must not leave six Mods in a five-slot vehicle.
   const extra=await p.evaluate(()=>{
    const common=pool.findIndex((t,i)=>charmTier(i)===0&&!t.work);
    const rare=pool.findIndex((t,i)=>charmTier(i)>0&&!t.work);charms=[gear(73),gear(78),gear(107),rare,gear(90),common];
    renderShop('');takeCharm(gear(76),()=>renderShop(''));
    return [modCount(),coins]
   });
   assert.equal(extra[0],'6/6');
   assert.equal(await text('#shopModCount'),'6/6');
   for(const i of [0,2,5])assert.ok(await p.locator('[data-replace="'+i+'"]').isDisabled());
   await click('#keep');
   assert.equal(await p.evaluate(()=>coins),extra[1]);
   assert.deepEqual(await p.evaluate(()=>{
    charms=[];setRideRules();const cash=coins;
    takeCharm(gear(1),()=>renderShop(''));
    return [coins-cash,modCount(),$('#shopModCount').textContent,tripSummary('Test').modCapacity]
   }),[0,'1/5','1/5',5]);
   assert.deepEqual(errors,[]);
   console.log('Passed shop sale, reward swap, slot bonuses, skip and capacity at',width,height);
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
