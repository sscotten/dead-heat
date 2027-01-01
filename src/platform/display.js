// Per-device options never travel with a player profile.
const deviceOptions=(()=>{
 const key='stampede:device:1';
 const choices={
  scale:['compact','fit','large'],
  resolution:['low','auto','high'],
  glyphs:['auto','xbox','ps'],
  input:['auto','pad']
 };
 const state={scale:'fit',resolution:'auto',glyphs:'auto',input:'auto'};
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  for(const [k,list] of Object.entries(choices))if(list.includes(saved?.[k]))state[k]=saved[k]
 }catch{}
 const apply=()=>{document.documentElement.dataset.uiSize=state.scale};
 apply();
 function change(name,value){
  if(!choices[name]?.includes(value))return;
  state[name]=value;apply();
  try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  if(name==='glyphs'||name==='input')controller.configure();
  if(name==='resolution'||name==='scale')routeFrame(sizeCourse)
 }
 // The scene uses native pixel art. Scale its high-resolution overlay and FX
 // buffers independently of CSS, touch coordinates and the simulation clock.
 function density(auto,max){
  if(state.resolution==='low')return 1;
  if(state.resolution==='high')return max;
  return auto
 }
 return {get value(){return state},change,density}
})();

function deviceSettings(back){
 const row=(name,title,entries)=>'<div class="deviceRow" role="group" aria-label="'+title+'"><b>'+title+'</b><div>'+
  entries.map(([key,label])=>'<button class="key" data-option="'+name+'" data-value="'+key+'">'+label+'</button>').join('')+'</div></div>';
 sheet('<section class="devicePanel">'+menuHeader('deviceBack','DEVICE')+
  '<div class="deviceBody"><section><h3>'+fieldIcon('road')+'Display <small id="viewportSize"></small></h3>'+
  row('scale','Interface size',[['compact','Compact'],['fit','Fit'],['large','Large']])+
  row('resolution','Effects resolution',[['low','Low'],['auto','Auto'],['high','High']])+
  '<p>Low saves power. High sharpens road signs and effects.</p>'+
  '<button class="key" id="deviceFull"></button><button class="key" id="deviceInstall" hidden>Add to Home Screen</button></section>'+
  '<section><h3>'+fieldIcon('settings')+'Controls</h3>'+
  row('glyphs','Button icons',[['auto','Auto'],['xbox','Xbox'],['ps','PlayStation']])+
  row('input','Input mode',[['auto','Auto'],['pad','Controller']])+
  '<p id="padStatus"></p><button class="key" id="deviceBattery"></button>'+
  '<p id="deviceNote" role="status"></p></section></div></section>',true);
 const panel=$('.devicePanel');
 const refresh=()=>{
  for(const b of all('[data-option]'))b.setAttribute('aria-pressed',String(deviceOptions.value[b.dataset.option]===b.dataset.value));
  const battery=$('#deviceBattery');
  battery.setAttribute('aria-pressed',String(saveBattery));battery.textContent='Battery Saver · '+(saveBattery?'On':'Off');
  refreshDeviceStatus()
 };
 $('#deviceBack').onclick=back;
 for(const b of all('[data-option]'))b.onclick=()=>{
  deviceOptions.change(b.dataset.option,b.dataset.value);
  refresh()
 };
 $('#deviceBattery').onclick=()=>{toggleBattery();refresh()};
 $('#deviceInstall').onclick=installGame;
 $('#deviceFull').onclick=async()=>{
  try{
   if(fullElement())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else if(document.fullscreenEnabled||document.webkitFullscreenEnabled)await fitScreen();
   else return displayHelp();
   if(panel.isConnected)refresh()
  }catch{
   if(panel.isConnected)$('#deviceNote').textContent='Full screen was blocked. Try the browser’s full screen command.'
  }
 };
 refresh()
}
function refreshDeviceStatus(){
 const full=$('#deviceFull');if(!full)return;
 const app=launchedAsApp();
 $('#viewportSize').textContent=innerWidth+' × '+innerHeight;
 full.textContent=fullElement()?'Exit full screen':app?'Fit screen':'Full screen';
 full.hidden=!!app&&!fullElement()&&!document.fullscreenEnabled&&!document.webkitFullscreenEnabled;
 $('#deviceInstall').hidden=!!app||!!fullElement()||!installPrompt;
 const label=controller.connected?'Connected · '+(controller.playstation?'PlayStation':'Xbox / Deck'):'Press a controller button.';
 $('#padStatus').textContent=label+' '+(deviceOptions.value.input==='pad'?'Ignore mouse movement while using a controller.':'Prompts follow your input.')
}
window.addEventListener('resize',refreshDeviceStatus);
document.addEventListener('fullscreenchange',refreshDeviceStatus);
