// Run with node tools/library/menu-navigation.test.cjs. No account or network required.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
async function check(browser,width,height){
 const mobile=width<760,errors=[];
 const page=await browser.newPage({viewport:{width,height},offline:true,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6000);
 await page.addInitScript(()=>{
  for(const [key,value] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off',reports:'off'}))
   localStorage.setItem('stampede:'+key,value)
 });
 await page.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
 const click=s=>page.locator(s).first().click();
 const back=async (target,esc=false)=>{
  if(esc)await page.keyboard.press('Escape');else await click('.menuReturn');
  await page.waitForSelector(target)
 };
 await click('#goGarage');
 await page.evaluate(()=>{
  const pos=()=>['#garageBack','.rideArrow','.rideAction','#rideProgress'].map(s=>$(s).getBoundingClientRect().y);
  const before=pos();
  for(const id of garageOrder){
   $('[data-shift="1"]').click();
   if(pos().some((v,i)=>Math.abs(before[i]-v)>1))throw Error('Vehicle layout shifted near '+id)
  }
 });
 assert.equal(await page.locator('#stable :is(#tripHistory,#visitHome,#continueTrip)').count(),0);
 await page.locator('#rideProgress').getByText('First drive').waitFor();
 await page.evaluate(()=>{career.clears[garageOrder[garageIndex]]=6;garageScreen()});
 assert.deepEqual(await page.locator('#rideProgress .inlineGear').allTextContents(),['6','7']);
 await click('#takeRide');
 if(width===844){
  assert(await page.evaluate(()=>modal.scrollHeight<=modal.clientHeight+1));
  await click('.gearPages button:last-child');await page.locator('[data-gear="0"]').waitFor()
 }
 await back('#stable');
 await back('#goGarage');
 for(const id of ['goGarage','milestones','tripHistory','portSettings','portCatalog','visitHome']){
  await click('#'+id);
  const nav=await page.locator('.menuReturn').boundingBox();
  assert(nav.width>=80&&nav.height>=44&&(height<500||nav.y<height*.1),id+' return control');
  await back('#goGarage',true)
 }
 await click('#portSettings');
 for(const id of ['titleSpeed','titleCloud','bookButton','editUsername']){
  await click('#'+id);if(width===844&&id==='titleSpeed'){
   assert(await page.evaluate(()=>modal.scrollHeight<=modal.clientHeight+1));
   await click('.speedHelp');await page.locator('#speedNote').waitFor();await click('.speedHelp')
  }
  await back('#titleSpeed',true)
 }
 await back('#goGarage');
 await page.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
 await click('[data-install]');
 await page.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
 await page.waitForFunction(()=>phase==='play');
 await page.evaluate(()=>{clearLesson();clearUnlockNotice();closeSheet();$('#settings').click()});
 const tab=key=>click('[data-pause-tab="'+key+'"]');
 const active=()=>page.locator('[data-pause-tab][aria-pressed=true]').getAttribute('data-pause-tab');
 const top=()=>page.locator('.pauseFoot').evaluate(el=>el.getBoundingClientRect().top);
 const y=await top();
 for(const [group,items] of Object.entries({run:['loadout','viewDeck','streakLevels','tripStats','log','gatesLabel'],library:['rules','allCards','sanctuary'],settings:['speed']})){
  await tab(group);
  assert(Math.abs(y-await top())<=1,'Pause footer moved on '+group);
  for(const id of items){
   await click(id==='speed'?'#speed':'[data-menu="'+id+'"]');
   await back('.pauseBook',id!=='viewDeck');
   assert.equal(await active(),group,'Return to '+group+' from '+id)
  }
 }
 await tab('run');
 await click('#ok');
 await page.waitForSelector('#modal',{state:'hidden'});
 await page.evaluate(()=>{savePoint();run();showLobby()});
 await click('#goGarage');
 assert.equal(await page.locator('#continueTrip').count(),0);
 await click('#takeRide');
 if(await page.locator('.nextGear').count())await click('.nextGear');
 await click('.tripBack');
 await page.waitForSelector('#stable,.gearPicker');
 if(await page.locator('.gearPicker').count())await back('#stable');
 await back('#goGarage');await click('#continueTrip');
 await page.waitForFunction(()=>phase==='play');
 assert.deepEqual(errors,[]);await page.close();
 console.log('Menu navigation checked',width,height)
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const [w,h] of [[390,844],[1280,800],[844,390]])await check(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
