// Same local game, fixed seed, disposable profile. Run with no other browsers under load.
const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const [width,height,mobile] of [[1280,800,false],[390,844,true]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?3:1,offline:true});
 p.on('pageerror',e=>{throw e});
 const c=await p.context().newCDPSession(p);
 await c.send('Performance.enable');
 await p.addInitScript(()=>{
  let seed=721;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(const [k,v] of Object.entries({username:'Tester','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))localStorage.setItem('stampede:'+k,v);
 });
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../../index.html'))).href);
 await p.waitForSelector('#goGarage');
 await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
 await p.locator('[data-install]').first().click();
 await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
 await p.waitForFunction(()=>phase==='play');
 await p.evaluate(()=>{
  window.draws=0;const old=trackView.view.draw;trackView.view.draw=(...args)=>{draws++;return old(...args)};
  if(!navigator.maxTouchPoints){
   const pad={index:0,id:'Steam Deck',mapping:'standard',axes:[0,0,0,0],connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===10}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});window.dispatchEvent(new Event('gamepadconnected'));window.testPad=pad
  }
 });
 if(!mobile){
  await p.waitForFunction(()=>controller.active,undefined,{timeout:3500});
  await p.evaluate(()=>testPad.buttons[10].pressed=false)
 }
 await p.waitForTimeout(5100);
 const sample=async()=>{const {metrics}=await c.send('Performance.getMetrics');return Object.fromEntries(metrics.map(v=>[v.name,v.value]))};
 await p.evaluate(()=>draws=0);const a=await sample();await p.waitForTimeout(4000);const z=await sample();
 console.log(JSON.stringify({width,idleDraws:await p.evaluate(()=>draws),idleTaskMs:Math.round(1000*(z.TaskDuration-a.TaskDuration)),layouts:z.LayoutCount-a.LayoutCount,heapMB:Math.round(z.JSHeapUsedSize/1048576),pad:await p.evaluate(()=>controller.active)}));
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})