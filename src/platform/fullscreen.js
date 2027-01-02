// Fullscreen needs a direct tap. When a browser prevents it, explain how to launch without browser controls.
let installPrompt;
const fullElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
const launchedAsApp=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches||(!fullElement()&&matchMedia('(display-mode: fullscreen)').matches);
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installPrompt=event;refreshDisplayButtons()
});
window.addEventListener('appinstalled',()=>{installPrompt=null;refreshDisplayButtons()});
function displayHelp(failed=false){
 if(failed&&launchedAsApp())return sheet(fieldFrame('Full screen','road',
  fieldLine('danger','Full screen unavailable','Your phone declined the request. You can keep playing at the current size.')));
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const steps=apple?['Safari','Tap Share, then Add to Home Screen.','Turn on Open as Web App if shown, then tap Add.']:['Chrome','Open the ⋮ menu and choose Install app.','You may find Install under Add to Home screen or Install and create shortcut.'];
 sheet(fieldFrame('Full screen','road',(failed?fieldLine('danger','Full screen unavailable','Try installing the game instead.'):'')+
 fieldLine('menu','1 · Open in '+steps[0],steps[1])+fieldLine('plus','2 · Install Backseat Buddies',steps[2],guideInk.shop)+
 fieldLine('play','3 · Launch from home','Open the new icon to hide the browser bar. Continue resumes a run saved in this browser.')))
}
function refreshDisplayButtons(){
 refreshDeviceStatus();
 const b=$('#screenMode');
 if(!b)return;
 const full=!!fullElement(),app=launchedAsApp();
 const canExpand=document.fullscreenEnabled||document.webkitFullscreenEnabled;
 // An installed mobile app can report fullscreen while the browser still reserves both system bars.
 b.hidden=!!app&&!full&&!(touchScreen&&canExpand);
 b.querySelector('span').textContent=full?'Exit full screen':app?'Fit screen':'Full screen';
}
async function fitScreen(){
 const root=document.documentElement;
 if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
 else await root.webkitRequestFullscreen()
}
// The installed window may still be inset. Use the first real game tap, without closing
// a dialog or consuming the tap, and don't re-enter after the player exits fullscreen.
if(touchScreen&&launchedAsApp()&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)){
 window.addEventListener('click',function autoFit(event){
  if(!event.isTrusted||event.target.closest?.('input,textarea,select,a[href],[contenteditable],#cloudDesk,[data-browser-id]'))return;
  window.removeEventListener('click',autoFit);
  if(!fullElement()&&!event.target.closest?.('#screenMode,#deviceFull,#deviceInstall'))fitScreen().catch(()=>{})
 })
}
async function toggleDisplay(){
 if(!fullElement()&&!(document.fullscreenEnabled||document.webkitFullscreenEnabled))return displayHelp();
 closeSheet();
 try{
 if(fullElement())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await fitScreen()
 }catch{
 if(!modal.open&&!fullElement())displayHelp(true)
 }
}
function displayChanged(){
 refreshDisplayButtons();
 routeFrame(sizeCourse)
}
document.addEventListener('fullscreenchange',displayChanged);
document.addEventListener('webkitfullscreenchange',displayChanged);

// Chrome can keep the status/navigation bar space after granting fullscreen to an
// installed Android app (crbug.com/407420295). Re-evaluate viewport-fit only when
// the browser still reports a short viewport. Never grow the page past its bounds.
if(touchScreen&&launchedAsApp()&&/Android/i.test(navigator.userAgent)&&window===top){
 const viewport=document.querySelector('meta[name="viewport"]');
 let fitTimer,lastRefresh=-Infinity,restoreFit=null;
 function refreshAppBounds(){
  const missing=screen.height-innerHeight;
  if(document.hidden||restoreFit||performance.now()-lastRefresh<2000||
     !(fullElement()||matchMedia('(display-mode: fullscreen)').matches)||
     missing<12||missing>screen.height*.24||Math.abs(screen.width-innerWidth)>3||
     (window.visualViewport&&Math.abs(visualViewport.scale-1)>.01)||
     document.activeElement?.matches('input,textarea,select,[contenteditable]'))return;
  const original=viewport.content,fit=original.replace(/,\s*viewport-fit=cover/i,'');
  if(fit===original)return;
  lastRefresh=performance.now();
  const restore=()=>{
   if(restoreFit!==restore)return;
   if(viewport.content===fit)viewport.content=original;
   restoreFit=null
  };
  restoreFit=restore;
  viewport.content=fit;
  requestAnimationFrame(()=>requestAnimationFrame(restore))
 }
 function scheduleFit(event){
  clearTimeout(fitTimer);
  if(document.hidden){restoreFit?.();return}
  if(event?.type==='visibilitychange'||event?.type==='fullscreenchange')lastRefresh=-Infinity;
  fitTimer=setTimeout(refreshAppBounds,240)
 }
 window.addEventListener('pageshow',scheduleFit);
 window.addEventListener('resize',scheduleFit);
 document.addEventListener('visibilitychange',scheduleFit);
 document.addEventListener('fullscreenchange',scheduleFit);
 scheduleFit()
}
async function installGame(){
 if(!installPrompt)return displayHelp();
 const prompt=installPrompt;installPrompt=null;refreshDisplayButtons();
 try{await prompt.prompt();await prompt.userChoice}catch{displayHelp()}
}
