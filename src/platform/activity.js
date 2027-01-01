const touchScreen=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<1024;
let saveBattery=touchScreen,restingUI=false,idleTimer=0;
try{
 const choice=localStorage.getItem('stampede:battery');
 if(choice==='on'||choice==='off')saveBattery=choice==='on'
}catch{}
let idleRoad=false;
const pausedLoops=new Set();
function restUI(){
 idleTimer=0;
 if(drag||lesson&&!saveBattery||phase==='busy'&&!lesson?.done)return;
 if(!saveBattery&&phase!=='play')return;
 restingUI=saveBattery;
 idleRoad=true;
 // Pause decorative loops only. One-shot reveals and instructional gestures finish normally.
 for(const a of document.getAnimations?.()||[]){
  if(!a.animationName||a.animationName==='teachSlide'||a.playState!=='running'||a.effect?.getTiming().iterations!==Infinity)continue;
  a.pause();pausedLoops.add(a)
 }
}
function wakeUI(){
 if(idleTimer){clearTimeout(idleTimer);idleTimer=0}
 if(document.hidden)return;
 if(restingUI||idleRoad){
  idleRoad=restingUI=false;
  if(phase==='route')refreshGuideIfDue();
  for(const a of pausedLoops){
   if(a.playState==='paused'&&a.effect?.target?.isConnected)a.play()
  }
  pausedLoops.clear()
 }
 idleTimer=setTimeout(restUI,saveBattery?3100:4000);
 if(phase==='play'||phase==='busy')trackView?.requestRoad?.();
 if(lesson?.resume)lesson.resume()
}
function toggleBattery(){
 saveBattery=!saveBattery;
 try{localStorage.setItem('stampede:battery',saveBattery?'on':'off')}catch{}
 applyBatteryMode();
 if(trackView&&phase==='play')sizeCourse()
}
function applyBatteryMode(){
 document.body.classList.toggle('odStill',reduced()||assist.flash||saveBattery);
 document.documentElement.classList.toggle('saveBattery',saveBattery);
 wakeUI()
}
for(const evt of ['pointerdown','pointerup','pointercancel','keydown','resize','pageshow'])window.addEventListener(evt,wakeUI,{capture:true,passive:true});
document.addEventListener('visibilitychange',wakeUI);
modal.addEventListener('close',wakeUI);
const fxScale=()=>deviceOptions.density(Math.min(devicePixelRatio||1,saveBattery?1.5:2),2);

// Only scoring, pile animations and supply reveals use the quicker clock. Keep travel and manual redraws at standard speed.
const handPace=1.5;


let gameParked=false,frozen=false,pauseAt=0,waited=0,frozenAnimations=[],padTwo=null,heldSpeed=null,skipStop=false;
const routeTime=()=> (frozen?pauseAt:performance.now())-waited;
function routeFrame(f){
 const h=t=>{if(frozen)requestAnimationFrame(h);else f(t-waited)};
 return requestAnimationFrame(h)
}

// Controller inputs use the same buttons, validation and confirmation screens as touch.
