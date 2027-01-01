const assistKey='stampede:access:1';
let assist={road:null,soft:false,flash:false,big:false,color:false,adaptive:true,music:100,sound:100};
try{Object.assign(assist,JSON.parse(localStorage.getItem(assistKey)||'{}'))}catch{}
for(const k of ['sound','ui','animals']){
 const n=assist[k]??assist.sound;assist[k]=Number.isFinite(n)?Math.min(100,Math.max(0,n)):100
}
let musicGain;
function usePrefs(){
 for(const k of ['soft','flash','big','color'])document.documentElement.classList.toggle('access-'+k,!!assist[k]);
 if(audio&&musicGain)musicGain.gain.setTargetAtTime(assist.music/100,audio.currentTime,.015);
 if(audio&&fxBus)setEffects()
}
function keepPrefs(){
 try{localStorage.setItem(assistKey,JSON.stringify(assist))}catch{}
 usePrefs()
}
function accessMenu(back){
 const checkbox=(k,label)=>`<button class="key opt" data-flag="${k}" aria-pressed="${!!assist[k]}">${label}<b>${assist[k]?'On':'Off'}</b></button>`;
 const volume=(k,label)=>`<label class="slider">${label}<input aria-label="${label}" type="range" min="0" max="100" value="${assist[k]}" data-mix="${k}"><output>${assist[k]}%</output></label>`;
 sheet(`<section class="accessMenu playPrefs"><header>${menuReturn('aBack')}<h2>Play settings</h2><button class="key speedHelp" aria-expanded="false" aria-controls="speedNote">Speed tips</button></header>
 <div class="prefsGroup"> <h3>Volume</h3>${volume('music','Music')}${volume('sound','Gameplay')}${volume('animals','Animals')}${volume('ui','UI')}
 <details class="padGuide"><summary>Controller & keys</summary>
<div data-bindings></div>
<h3>Keyboard</h3><p>1–6 select a card. Move it with ← and →. Z undoes a move. S starts a redraw. Space plays. P pauses during scoring.</p></details>
 ${phase==='stable'?'<button class="key" id="backups">Save backups ›</button>':''}</div>
 <div class="prefsGroup"> <h3>Speed</h3><div class="optGrid"><button class="key opt" id="aScore">Scoring<b>${fast?'3×':'1×'}</b></button><button class="key opt" id="aRoad">Chase<b>${assist.road??(fast?3:1)}×</b></button></div>
 ${checkbox('adaptive','Speed up repeated Echoes')}<p id="speedNote">Hold ${controller.active?(controller.sony?'R2':'RT'):'anywhere'} while scoring to speed up. Pick a Supply Drop, then tap to skip its animation.</p>
 <h3>Display</h3><div class="optGrid">${checkbox('color','Color initials')}${checkbox('big','Larger text')}${checkbox('soft','Less motion')}${checkbox('flash','Less flashing')}</div>
</div></section>`,true);
 controller.guideBindings();
 $('#aBack').onclick=back;
 $('.speedHelp').onclick=e=>{
  const open=$('.playPrefs').classList.toggle('showSpeedHelp');
  e.currentTarget.setAttribute('aria-expanded',String(open))
 };
 all('[data-mix]').forEach(b=>b.oninput=()=>{
  const k=b.dataset.mix;assist[k]=+b.value;b.nextElementSibling.textContent=b.value+'%';
  if(+b.value&&(k==='music'?!musicOn:muted))toggleChannel(k==='music'?'music':'sound');
  unlockAudio();keepPrefs()
 });
 all('[data-flag]').forEach(b=>b.onclick=()=>{const k=b.dataset.flag;assist[k]=!assist[k];keepPrefs();b.setAttribute('aria-pressed',assist[k]);b.querySelector('b').textContent=assist[k]?'On':'Off'});
 $('#aScore').onclick=()=>{assist.road??=fast?3:1;fast=!fast;try{localStorage.setItem('stampede:speed',fast?'3':'1')}catch{}keepPrefs();$('#aScore b').textContent=fast?'3×':'1×'};
 $('#aRoad').onclick=()=>{assist.road=(assist.road??(fast?3:1))===1?3:1;keepPrefs();$('#aRoad b').textContent=assist.road+'×'};
 if($('#backups'))$('#backups').onclick=()=>backupDesk(()=>accessMenu(back))
}
// Portable save file shared by manual backups and linked devices.
// Keep platform identities, auth and local preferences out of the payload.
