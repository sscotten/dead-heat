'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
async function visit(b,width,height){
 const errors=[],mobile=width<900;
 const p=await b.newPage({viewport:{width,height},offline:true,hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.addInitScript(()=>{
  for(const [k,v] of Object.entries({username:'Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))localStorage.setItem('stampede:'+k,v);
  let seed=721;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 });
 const snap=async name=>{if(process.env.DEVICE_SHOTS)await p.screenshot({path:path.join(process.env.DEVICE_SHOTS,name+width+'.png'),animations:'disabled'})};
 const click=s=>p.locator(s).first().click();
 await p.goto(url);await click('#portSettings');await click('#titleDevice');
 await snap('device');
 const shape=()=>p.evaluate(()=>[modal.scrollWidth-modal.clientWidth,modal.scrollHeight-modal.clientHeight]);
 const [extra,vertical]=await shape();assert(extra<=1,'device overflow '+extra);
 await click('[data-value=large]');await click('[data-value=low]');await click('[data-value=ps]');
 if(width===1280){
  await click('#deviceFull');await p.waitForFunction(()=>!!fullElement());
  await click('#deviceFull');await p.waitForFunction(()=>!fullElement())
 }
 await p.reload();await p.waitForSelector('#goGarage');
 assert.deepEqual(await p.evaluate(()=>Object.values(deviceOptions.value)),['large','low','ps','auto']);
 await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
 await click('[data-install]');await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
 await p.waitForFunction(()=>phase==='play');
 await p.waitForTimeout(450);await snap('large');
 const sizes=[];
 for(const value of ['large','fit','compact']){
  const out=await p.evaluate(async value=>{
   deviceOptions.change('scale',value);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return ['#play','#swap','#hand','#controls','#enemy','#course'].filter(s=>{
    const box=$(s).getBoundingClientRect();
    return !box.height||box.right>innerWidth+2||box.top< -2||box.bottom>innerHeight+2||box.left< -2
   })
  },value);
  const flag=await p.evaluate(()=>{
   const el=$('#goal'),text=el.querySelector('.finishCount b');
   return text&&text.scrollWidth<=text.clientWidth+1&&getComputedStyle(el).overflowY==='visible'
  });
  assert(flag,width+' '+value+' finish distance or tap area clipped');
  sizes.push(await p.evaluate(()=>parseFloat(getComputedStyle($('main')).fontSize)));
  assert.deepEqual(out,[],width+' '+value+' overflow '+out)
 }
 assert(sizes[0]>sizes[1]&&sizes[1]>sizes[2],'Size options out of order at '+width+' '+sizes);
 await p.evaluate(()=>{openRunMenu('settings')});await snap('pause');
 await click('#pauseDevice');await click('[data-value=high]');await click('#deviceBack');
 await p.waitForSelector('#pause-settings');await click('#ok');
 await p.waitForTimeout(100);
 assert.equal(await p.evaluate(()=>deviceOptions.density(1,3)),3);
 assert.deepEqual(errors,[]);console.log('Checked display',width,height,'extra height',vertical);
 await p.close()
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const size of [[1280,800],[390,844],[320,568],[844,390],[1920,1080],[1280,720],[360,740],[412,915],[768,1024]])await visit(b,...size)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
