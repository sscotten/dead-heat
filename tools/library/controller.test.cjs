'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
async function check(b,id,ps){
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3600);
 await p.addInitScript(id=>{
  for(const [k,v] of Object.entries({'guided-race:1':'1',music:'off',effects:'off',reports:'off'}))localStorage.setItem('stampede:'+k,v);
  window.pad={index:0,id,mapping:'standard',axes:[0,0,0,0],connected:true,buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 },id);
 const press=i=>p.evaluate(async i=>{
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  pad.buttons[i].pressed=true;await frame();await frame();
  pad.buttons[i].pressed=false;await frame();await frame()
 },i);
 const focus=selector=>p.waitForFunction(selector=>document.activeElement?.matches(selector),selector);
 try{
  await p.goto(url);await p.waitForSelector('#driverName');
  await press(10);await focus('#driverName');
  assert.equal(await p.evaluate(()=>controller.sony),ps);
  await press(0);await focus('[data-letter=q]');await press(0);await press(15);await press(0);
  assert.equal(await p.innerText('#nameDraft'),'Qw');
  await press(2);await press(0);await press(3);await focus('#driverName');
  assert.equal(await p.inputValue('#driverName'),'Qw');
  await press(13);await focus('#saveUsername');await press(0);await focus('#goGarage');
  await p.evaluate(()=>{deviceOptions.change('input','pad');deviceOptions.change('glyphs',controller.sony?'xbox':'ps')});
  await p.waitForFunction(ps=>controller.sony!==ps,ps);
  await p.waitForTimeout(725);await p.mouse.move(100,120);
  assert.equal(await p.evaluate(()=>controller.active),true);
  await press(0);await p.waitForSelector('#takeRide');
  await p.evaluate(()=>{pad.connected=false;dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:pad}))});
  await p.waitForFunction(()=>!controller.active&&!controller.connected);
  assert.equal(await p.evaluate(()=>document.body.classList.contains('usingPad')),false);
  await p.evaluate(()=>{pad.connected=true;dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:pad}))});
  await p.waitForFunction(()=>controller.active&&controller.connected);
  assert.deepEqual(errors,[]);console.log('Controller passed:',id)
 }catch(e){
  console.error(errors,await p.evaluate(()=>[document.hasFocus(),document.activeElement?.outerHTML.slice(0,190),controller.active,controller.connected,controller.sony]));throw e
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome'});try{for(const [id,ps] of [['Steam Deck',false],['DualSense Wireless Controller',true],['Xbox Wireless Controller',false]])await check(b,id,ps)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
