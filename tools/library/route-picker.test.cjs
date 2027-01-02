'use strict';
// Exercise route selection offline, including the return trip from scouting.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=require('node:url').pathToFileURL(path.join(__dirname,'../../index.html')).href;
async function check(browser,width,height){
 const mobile=width<600,errors=[];
 const page=await browser.newPage({viewport:{width,height},offline:true,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(5000);
 await page.addInitScript(()=>{
  for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off',reports:'off',speed:'3'}))localStorage.setItem('stampede:'+k,v);
  let seed=721;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 });
 await page.goto(url);await page.waitForSelector('#goGarage');
 await page.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
 const click=s=>page.locator(s).first().click();
 await click('[data-install]');
 await page.evaluate(()=>{closeSheet();clearUnlockNotice()});
 await page.waitForSelector('#legList .crossing');
 const fits=async()=>assert.deepEqual(await page.evaluate(()=>{
  const list=[$('#route'),$('#routeTools'),...all('#route .crossing')];
  return list.filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1).map(el=>el.id||el.className)
 }),[]);
 await fits();
 for(const i of [1,2,0]){
  await click('[data-choice="'+i+'"]');
  assert(await page.evaluate(i=>{
   const el=$('#legList [aria-pressed=true]'),canvas=$('#routeSpotlight canvas');
   return preview===stages[stage].rows[depth][i]&&canvas._route===preview&&canvas.dataset.scene&&
    el.querySelector('.routePay').textContent==='+$'+guaranteedGold(preview)&&
    el.querySelector('.routePrize b').textContent===editText(preview.edit)&&
    $('#spotCopy p').textContent.length>0&&$('#legDistance').textContent.includes(tripNum(courseFor(preview,stage).length)+' m')
  },i))
 }
 for(const id of ['chiefLook','inspect','routeDeck','routeMods','routeRide','routeMenu']){
  await click('#'+id);await page.waitForSelector('#modal[open]');
  if(id==='inspect')assert(await page.evaluate(()=>$('#sheet').innerText.includes(preview.build.name)));
  await page.evaluate(()=>closeSheet())
 }
 await page.evaluate(()=>enterShop());
 await page.waitForFunction(()=>lesson?.key==='stopTip');await page.evaluate(()=>clearLesson());
 await click('#scout');await click('[data-choice="1"]');
 await click('#enter');await page.waitForSelector('#shop:visible');
 await page.evaluate(()=>nextRooms());
 assert(await page.evaluate(()=>preview===stages[stage].rows[depth][1]));
 await page.evaluate(()=>{depth=3;preview=null;renderRooms()});
 assert.equal(await page.locator('#legList .crossing').count(),1);
 assert(!await page.locator('#chiefLook').isVisible());await fits();
 await page.evaluate(()=>{depth=0;preview=null;renderRooms()});
 await click('#enter');await page.waitForFunction(()=>phase==='play');
 assert(!await page.locator('#routeTools').isVisible());
 assert.deepEqual(errors,[]);await page.close();console.log('Route picker passed',width,height)
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{for(const [w,h] of [[390,844],[1280,800],[844,390]])await check(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
