// Run with node tools/library/position-mods.test.cjs. Uses isolated offline browser storage.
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

   await p.evaluate(()=>{
    clearLesson();clearUnlockNotice();closeSheet();trip.mods=[];setRideRules();
    window.gear=k=>pool.findIndex(m=>typeof k==='number'?m.work===k:m.id===k);
    window.equipTest=(...keys)=>{charms=keys.map(gear);delete trip.modSeats;updateLeft(true);controls()};
    const eq=(actual,expected,why)=>{if(actual!==expected)throw Error(why+' got '+actual+' expected '+expected)};
    const sub='build-shine',cat='build-bounty';
    eq(document.title,'Backseat Buddies: Rescue Mission','title');
    eq(charmIds().length,155,'catalog size');
    for(const k of [110,111,112,113]){
     eq(newCharmIds().includes(gear(k)),true,'offer '+k);
     eq(charmTier(gear(k)),k<=111?2:1,'rarity '+k);
    }
    eq(new Set([110,111,112,113].map(k=>tileArt(gear(k)))).size,4,'unique icons');
    const common=pool.find(t=>t.available&&t.rarity===0&&t.id!==cat&&!t.overdrive&&t.styleKey==='herd').id;
    equipTest(cat,112,common,113);
    eq(handPreview.factor,3,'both positional factors');
    const mounted=handPreview.distance;
    moveModTo(2,3);controls();eq(handPreview.factor,1,'gap breaks sandwich and blocks spoiler');
    moveModTo(2,2);controls();eq(handPreview.distance,mounted,'restore both');
    moveModTo(3,3);controls();eq(handPreview.factor,1.5,'spoiler must be in last slot');
    equipTest(cat,112,sub);eq(handPreview.factor,1,'needs two Commons');
    equipTest(110,111);eq(modEffects().length,0,'mutual link');
    equipTest(111,sub);eq(copiesOf('shine'),1,'self link');
    equipTest(110,110,sub);eq(copiesOf('shine'),3,'chain');
    equipTest(110,108);eq(positionBonus(0).label.includes('cannot stack'),true,'on/off rule');
    equipTest(113,111);moveModTo(1,4);controls();eq(handPreview.factor,1,'spoiler not last');
    equipTest(110,cat);
    const s=sides[0];s.echo=3;
    eq(projectHand(0,[s.hand[0]]).plans[0].cash,4,'alternating cash');
    s.echo=0;
    equipTest(110,99);eq(handPreview.plans.at(-1).relay,2,'copied relay');
    equipTest('build-roller',111);growth.roller=C.roller;
    const a=projectHand(0,s.hand).frenzy;
    equipTest('build-roller');eq(tenth(a-handPreview.frenzy),.2,'copies Spray Gun payout');
    equipTest(110,sub,111,113);
    eq(s.hand.every(c=>c.handBonus===3),true,'chain to Premium Fuel');
    moveModTo(2,3);controls();eq(handPreview.factor,1,'occupied adjacent slot');
    moveModTo(2,2);controls();eq(handPreview.factor,2,'free adjacent slot');
    const mine=extraDrops.find(d=>d.dropKey==='mine');
    coins=7;eq(stopReceipt(mine)[0],'Double your Gold (+$7)','gold');
    eq(supplyDescription(mine).includes('(+$7)'),true,'tooltip');
    coins=25;eq(stopReceipt(mine)[0],'Gain $15 Gold (max)','cap');
    takeRoadside(mine,1);eq(coins,40,'actual payout');
    for(const d of [...liveSupplies(),...serviceStops]){
     const site=routeSite(d,courseFor(room));
     for(const t of [stopReceipt(site).join(' '),supplyDescription(site),stopEffect(site)])if(!t||/undefined|NaN|both sides|both racers/i.test(t))throw Error(d.name+' bad tooltip '+t)
    }
   });
   const click=selector=>p.locator(selector).first().click();
   await click(width<900?'#mobileGems button':'#charms button');
   await p.waitForSelector('.modRack');
   assert.match(await p.locator('.modRack').innerText(),/Copying: Premium Fuel/);
   await click('[data-gear-slot="3"]');
   assert.equal(await p.evaluate(()=>copiesOf('shine')),2);
   await click('[data-gear-slot="0"]');
   assert.equal(await p.evaluate(()=>copiesOf('shine')),3);
   await click('#gearR');
   assert.match(await p.locator('.modRack').innerText(),/Copying: Premium Fuel/);
   await click('#gearR');
   assert.match(await p.locator('.modRack').innerText(),/No Mod to the right/);
   await click('#ok');
   const before=await p.evaluate(()=>{moveModTo(2,3);updateLeft(true);controls();savePoint();return [modRack(),charms,handPreview.distance]});
   await p.reload();await click('#continueTrip');await p.waitForFunction(()=>phase==='play'&&handPreview?.distance>0);
   assert.deepEqual(await p.evaluate(()=>[modRack(),charms,handPreview.distance]),before);
   await p.evaluate(()=>{enterShop();renderShop('');manageCharms(2)});
   await click('#gearL');
   assert.equal(await p.evaluate(()=>positionBonus(charms.length-1).mark),'×2');
   assert.deepEqual(errors,[]);await p.close();
   console.log('Checked positional Mods, save, shop and drop descriptions at',width,height);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
