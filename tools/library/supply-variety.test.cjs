// Run with node tools/library/supply-variety.test.cjs. All storage is temporary.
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
  const checks=await p.evaluate(()=>{
   const assert=(value,why)=>{if(!value)throw Error(why)};
   const course=room.startedCourse||courseFor(room),all=liveSupplies();
   const byName=name=>all.find(s=>s.name===name);
   const names=row=>row.map(x=>x.name).join('|');
   const sign=s=>routeSite(s,course);
   const check=row=>{
    assert(row.length===3,'Missing choice '+names(row));
    let used=0;
    for(const item of row){
     const bits=supplyBenefits(item);
     assert(bits,'Unclassified '+item.name);
     assert(!(used&bits),'Overlap '+names(row));
     used|=bits
    }
   };
   let count=0;
   const edits=new Set(),priorStage=stage;
   for(stage=0;stage<3;stage++){
    for(const first of all)for(let i=0;i<100;i++){
     const route={},lead=sign(first);
     const [row]=supplyDraft(route,course,[lead]);
     check(row);count++;
     assert(row[0]===lead,'Sign changed');
     if(row[1].edit){
      assert(row[1].zone===stage,'Wrong region');edits.add(row[1].edit)
     }
     const [again]=supplyDraft(route,course,[lead]);
     assert(names(again)===names(row),'Rerolled '+names(row))
    }
   }
   stage=priorStage;
   assert(edits.size===6,'Expected six regional services');
   const duplicates=[
    ['Air Mail','Pit Crew'],['Air Mail','Pit Stop'],['Midnight','Daybreak'],['Shelter','Daybreak'],
    ['Daybreak','Air Mail'],['Daybreak','Harbor'],['Detour','Quicksand'],['Fog Bank','Tar Pit'],
    ['Burrows','Stampede'],['Parade','Uplink'],['High Nest','Low Tide'],['Tailwind','Cashback'],
    ['Footprints','Encore'],['Wild Rhythm','Howling Pass']
   ];
   for(const [a,b] of duplicates){
    const lead=sign(byName(a)),keep=byName(a==='Tailwind'?'Blue Bay':'High Road');
    for(const order of [[byName(b),keep],[keep,byName(b)]]){
     const route={supplyRolls:[order]};
     const [row]=supplyDraft(route,course,[lead]);
     check(row);
     assert(!row.some(s=>s.name===b)&&row.some(s=>s.name===keep.name),'Legacy conflict '+names(row));
     assert(names(row)===names(supplyDraft(route,course,[lead])[0]),'Repair not stable')
    }
   }
   const block={bad:true,name:'Washout'};
   assert(supplyDraft({},course,[block])[0].length===0,'Roadblock converted');
   const edit=serviceStops.find(s=>s.edit==='copy'),cash=coins;
   const alternative=unavailableService(edit,[edit,byName('Blue Bay')]);
   assert(stopReceipt(alternative)[0]==='+$1','Fallback label');
   alternative.action();assert(coins===cash+1,'Fallback payout');
   assert(!unavailableService(edit,[edit,byName('Air Mail')]).cashFallback,'Changed unrelated fallback');
   clearLesson();clearUnlockNotice();closeSheet();charms=[];
   gates[0]=sign(byName('Air Mail'));
   const route={supplyRolls:[[byName('Pit Stop'),byName('Daybreak')]]};
   suppliesByStop=supplyDraft(route,course,[gates[0]]);
   assert(supplyOptions(0).length===2,'Normal offer');
   charms=[pool.findIndex(s=>s.styleKey==='signal')];
   check(supplyOptions(0));
   window.chosenDrop=chooseSupply(epoch,0);
   return {stops:count,types:all.length,edits:edits.size,legacy:2*duplicates.length}
  });
  const options=p.locator('[data-supply]');
  await options.first().waitFor();assert.equal(await options.count(),3);
  const redraws=await options.filter({hasText:/redraw/i}).count();assert.equal(redraws,1);
  await options.first().click();
  assert.equal(await p.evaluate(async()=>(await window.chosenDrop).name),'Air Mail');
  // Even if a regional edit has no legal targets, the visible fallback must
  // be distinct, repeat correctly and match the player's receipt.
  const before=await p.evaluate(()=>{
   charms=[];mount=stable.find(s=>s.id==='Parcel');
   gates[0]=routeSite(liveSupplies().find(s=>s.name==='Parade'),room.startedCourse);
   suppliesByStop[0]=[gates[0],serviceStops.find(s=>s.edit==='copy')];
   sides[0].deck=[];sides[0].pile=[];
   window.chosenDrop=chooseSupply(epoch,0);
   return {coins,repeats:truckRepeats()}
  });
  assert.equal(before.repeats,2);
  await options.first().waitFor();assert.equal(await options.count(),2);
  assert.ok((await options.nth(1).innerText()).includes('+$2'));
  await options.nth(1).click();
  assert.deepEqual(await p.evaluate(async()=>{
   const site=await window.chosenDrop;
   for(let i=0;i<dropCount(site);i++)site.action(site.n,i);
   return [coins,stopReceipt(site)[0]]
  }),[before.coins+2,'+$2']);
  assert.deepEqual(errors,[]);console.log('Verified supply choices, resume, Signal Booster and picker',checks)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
