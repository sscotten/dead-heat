function portSettings(){
 sheet(`<section class="journey portPrefs">${menuHeader('goHome','SETTINGS',true)}<div class="quickMenu"><button class="key" data-menu="music"></button><button class="key" data-menu="sound"></button></div><button class="key" id="titleSpeed">Speed, volume & accessibility ›</button><button class="key" id="titleCloud">Cloud saves ›</button><button class="key" id="titleDevice">Display & controller ›</button><button id="bookButton" class="key">How to play</button><button id="replayTour" class="key">Replay tutorial</button>${playStats.control()}${tipButton()}</section>`,true);
 for(const [id,mark] of [['titleSpeed','settings'],['titleCloud','save'],['titleDevice','road'],['bookButton','log'],['replayTour','run']]){
  const b=document.getElementById(id),label=b.textContent.replace(' ›','');
  b.innerHTML='<span class="sfMini">'+fieldIcon(mark)+'</span>'+label+'<span class="sfHint">›</span>'
 }
 refreshMix();
 all('.portPrefs [data-menu]').forEach(b=>b.onclick=()=>toggleChannel(b.dataset.menu));
 $('#titleSpeed').onclick=()=>accessMenu(portSettings);
 $('#editUsername').onclick=()=>namePrompt(true);
 $('#titleCloud').onclick=cloudSave.desk;
 $('#titleCloud .sfHint').outerHTML='<span class="cloudState">Off</span>';cloudSave.paint();
 $('#titleDevice').onclick=()=>deviceSettings(portSettings);
 $('#bookButton').onclick=()=>openFieldGuide(portSettings);
 $('#replayTour').onclick=()=>startPractice(true);$('[data-tip-toggle]').onclick=toggleTips;
 $('#goHome').onclick=showLobby
}

function garageScreen(){
 phase='stable';
 const save=career.active;
 const arrow=d=>'<button type="button" class="rideArrow" data-shift="'+d+'" aria-label="'+(d<0?'Previous':'Next')+' vehicle">'+sprite('0 0 12 16',pathD('M7 1H11V4H8V6H6V10H8V12H11V15H7V13H5V11H3V9H1V7H3V5H5V3H7Z','currentColor'),'chev')+'</button>';
 sheet('<div id="stable" class="'+(save?'hasSave':'')+'">'+
 '<section class="rideBrowser" tabindex="-1" autofocus role="region" aria-label="Pick your ride" aria-roledescription="carousel">'+
 menuHeader('garageBack','PICK YOUR RIDE',true,'','<b id="rideCount"></b>')+
  '<div class="rideShow">'+garageSunset()+'<div id="showcase"></div>'+arrow(-1)+arrow(1)+'</div>'+
 '<div class="rideReadout"><div class="rideSteps" aria-hidden="true">'+garageOrder.map(()=>'<i></i>').join('')+'</div>'+
 '<div aria-live="polite" aria-atomic="true">'+
 '<div id="rideInfo"></div></div></div></section>'+
 '<div class="garageControls"><div id="rideProgress" aria-live="polite"></div><div id="resumeError" role="status">'+tripText(storageIssue)+'</div>'+
 '<div class="rideAction"><button id="takeRide" class="action"></button><div id="rideGoal" role="group" aria-label="Vehicle unlock goal"></div></div>'+
 (save?'<div class="saveHint">You’ll confirm before replacing your saved run.</div>':'')+
 '<div class="lobbyOptions"><span role="status" id="offlineState"></span></div></div></div>',true);
 $('#garageBack').onclick=showLobby;

 const panel=$('.rideBrowser'),display=$('#showcase'),info=$('#rideInfo'),start=$('#takeRide'),dots=all('.rideSteps i');
 function selectRide(step){
  if(step)interfaceCue("page");
  garageIndex=(garageIndex+step+garageOrder.length)%garageOrder.length;
  const model=garageOrder[garageIndex],i=stable.findIndex(m=>m.id===model),v=stable[i];
  const before=display.lastElementChild;
  const anim=step&&!reduced();
  if(before){
   before.getAnimations().forEach(a=>a.cancel());
   if(anim){
    const out=before;
    display.replaceChildren(out);
    out.animate([{transform:'translateX(0)'},{transform:'translateX('+(-step*140)+'%)',opacity:0}],{duration:190,easing:'ease-in',fill:'forwards'}).onfinish=()=>out.remove()
   }else display.replaceChildren()
  }
  panel.style.setProperty('--ink',v.coat[0]);
  display.insertAdjacentHTML('beforeend','<div class="rideModel">'+bus(v.coat).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')+'</div>');
  dots.forEach((el,k)=>el.classList.toggle('lit',k===garageIndex));
  $('#rideCount').textContent=String(garageIndex+1).padStart(2,'0')+' / '+garageOrder.length;
  info.innerHTML='<h2>'+v.name+'</h2><p>'+v.desc+'</p>';
  const box=$('#rideGoal'),locked=!availableItem(v);
  const level=maxGear(v);
  $('#rideProgress').innerHTML=locked?'<span>Locked</span>':level?
   '<span>✓ Cleared '+difficultyBadge(level-1,true)+'</span><span>Up next '+difficultyBadge(level,true)+'</span>':
   '<span>First drive '+difficultyBadge(0,true)+'</span>';
  box.classList.toggle('rideGoal',locked);box.hidden=!locked;start.hidden=locked;
  dots.forEach((el,k)=>el.classList.toggle('unearned',!availableItem(stable.find(x=>x.id===garageOrder[k]))));
  if(locked){
   const g=progressByItem.get(v)?.rule,n=g?career.goalBest?.[g.choice]||0:0;
   const meter=g&&g.target>1&&!g.hint&&!lockedContent.has(v)?'<div class="bookProgress"><progress value="'+n+'" max="'+g.target+'"></progress>'+n+' / '+g.target+'</div>':'';
   box.innerHTML=svg('0 0 12 14','<path fill="currentColor" fill-rule="evenodd" d="M2 6V2H4V0H8V2H10V6H12V14H0V6ZM4 6H8V2H4ZM5 9V12H7V9Z"/>')+'<div><small>UNLOCK GOAL</small>'+tripText(goalStatus(v,true))+meter+'</div>'
  }else box.replaceChildren();
  start.dataset.mount=garageIndex;start.dataset.ride=i;
  start.disabled=!availableItem(v);
  panel.classList.toggle('rideLocked',start.disabled);
  if(start.disabled){
   start.innerHTML=px('LOCKED',true);start.setAttribute('aria-label',v.name+' locked')
  }else{
  const label=maxGear(v)?'CHOOSE DIFFICULTY':save?'NEW RUN':'START RUN';
  start.innerHTML=px(label,true);
  start.setAttribute('aria-label',(maxGear(v)?'Choose difficulty for ':save?'New run with ':'Start run with ')+v.name);
  }
  if(anim){
   display.lastElementChild.animate([{transform:'translateX('+(step*140)+'%)',opacity:0},{opacity:1,offset:.4},{transform:'translateX('+(-step*4)+'%)',offset:.82},{transform:'translateX(0)'}],{duration:300,easing:'ease-out'});
   info.animate([{opacity:0,transform:'translateX('+(step*1.2)+'em)'},{opacity:1,transform:'translateX(0)'}],{duration:200,easing:'ease-out'})
  }
 }
 selectRide(0);
 all('[data-shift]').forEach(el=>{
  el.onclick=()=>selectRide(+el.dataset.shift);
  // A browser can suppress the synthetic click on the first tap after a swipe.
  el.addEventListener('touchend',e=>{
   if(!e.cancelable||e.touches.length||e.changedTouches.length!==1)return;
   e.preventDefault();
   const t=e.changedTouches[0];
   if(el.contains(document.elementFromPoint(t.clientX,t.clientY)))el.click()
  },{passive:false})
 });
 let origin=null;
 panel.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  origin={x:e.clientX,y:e.clientY,id:e.pointerId};panel.setPointerCapture(e.pointerId)
 };
 panel.onlostpointercapture=()=>{origin=null};
 panel.onpointerup=e=>{
  if(!origin||e.pointerId!==origin.id)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.25))selectRide(dx<0?1:-1)
 };
 let scrollAt=-Infinity;
 panel.addEventListener('wheel',e=>{
  const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
  if(e.ctrlKey||(!horizontal&&!e.shiftKey&&modal.scrollHeight>modal.clientHeight))return;
  const dx=horizontal?e.deltaX:e.deltaY;
  if(!dx)return;
  e.preventDefault();
  const now=routeTime();
  if(now-scrollAt>150)selectRide(Math.sign(dx));
  scrollAt=now
 },{passive:false});
 contextNote('rideTip',$('.garageControls .lobbyOptions'));
 paintOffline();queueMicrotask(refreshAtMenu);
 start.onclick=()=>{
  if(start.disabled)return;
  const i=+start.dataset.ride;
  if(maxGear(stable[i]))return chooseGear(i);
  confirmTrip(i,0)
 }
}
function chooseGear(i,page=0){
 const ride=stable[i],highest=maxGear(ride),size=4,pages=Math.ceil(highest/size);
 const first=highest-1-page*size;
 const row=k=>{
  const replay=k<highest;
  const distance='Final boss · '+tripNum(scaledCourse(courses[2][3],true,k,ride).length)+' m';
  return '<button class="rideRow gearPick'+(replay?'':' nextGear')+'" data-gear="'+k+'" aria-label="'+difficultyLabel(k)+'. '+distance+'. '+(replay?'Replay':'Play')+'">'+
   '<strong>'+difficultyBadge(k,true)+'</strong><span><b>'+(replay?'✓ Cleared':'Next challenge')+'</b><small>'+distance+'</small></span><b>'+(replay?'Replay':'Play')+' ›</b></button>'
 };
 // Render a small window of cleared levels even after a very long career.
 const rows='<div class="gearRows">'+Array.from({length:Math.min(size,first+1)},(_,j)=>row(first-j)).join('')+'</div>';
 const pager=pages>1?'<div class="gearPages"><button class="key" data-page="0" aria-label="Highest cleared levels">«</button><button class="key" data-page="'+(page-1)+'">Higher</button><span>'+(page+1)+' / '+pages+'</span><button class="key" data-page="'+(page+1)+'">Lower</button><button class="key" data-page="'+(pages-1)+'" aria-label="Lowest levels">»</button></div>':'';
 sheet('<div class="journey gearPicker"><div class="gearTitle">'+menuReturn('',false,'tripBack')+'<h2>'+ride.name+'</h2>'+rideIcon(i)+'</div>'+
  '<div class="gearGroup"><div class="gearDivider">Difficulty</div>'+row(highest)+difficultyNotes(highest)+'<p>Longer routes and faster threats each level.<br>Win on '+(highest+1)+' to unlock '+(highest+2)+'.</p>'+
  '</div><div class="gearGroup"><div class="gearDivider">Play again</div>'+rows+pager+'</div>'+
  '</div>',true);
 $('.tripBack').onclick=garageScreen;
 for(const b of all('[data-gear]'))b.onclick=()=>confirmTrip(i,+b.dataset.gear,()=>chooseGear(i,page));
 for(const b of all('[data-page]')){
  const to=+b.dataset.page;
  b.disabled=to===page||to<0||to>=pages;
  b.onclick=()=>chooseGear(i,to)
 }
}
function confirmTrip(i,gear,back=garageScreen){
 if(!career.active)return startTrip(i,gear);
 const a=career.active.info;
 fieldPrompt('Replace saved run?',stable[a.ride].name+' '+difficultyBadge(a.gear,true)+' · '+endlessTitle(a)+'.<br>This run will be retired to history. You won’t be able to resume it.','<button class="action" id="replaceTrip">Start '+stable[i].name+' · '+difficultyLabel(gear)+'</button><button class="key tripBack">Keep saved run</button>','danger',true);
 $('.tripBack').onclick=()=>{nextTrial=null;back()};$('#replaceTrip').onclick=()=>startTrip(i,gear)
}
// The deck, hand, last card and held cards can point to the same object.
// Preserve those links and restore game behavior from the current catalog, never saved code.
const retiredThreats={"Giant Ape":"Harambe's Revenge","Ringmaster":"Florida Man","Ghost Train":"Windows Update","Witch Queen":"Karen","Disco Fever":"Serial Killer","Bubble Flood":"Crypto Crash","Living Chest":"Late Stage Capitalism"};
function imprintCopy(text){
 return text.replace(/\b([Aa]) [Tt]rait\b/g,'$1n Imprint').replace(/\b[Tt]rait(s?)\b/g,'Imprint$1')
}
function migrateRetiredUpgrades(s,rows){
 const {trip:t,pendingPick:p}=s;
 const replacement=i=>i===5||i===11?13:i;
 const safeTrait=enhancements.find(e=>e.key==='giant'&&availableItem(e))||enhancements.find(e=>e.key!=='end'&&availableItem(e));
 for(const item of rows){
  if(Object.hasOwn(item,'badge')){
   if(item.badge&&item.animal!=null&&!item.trait&&safeTrait)item.trait=safeTrait.key;
   delete item.badge
  }
  if(typeof item.desc==='string'&&/badge/i.test(item.desc)&&item.key==='breed')item.desc=item.desc.replace(/badge and (?:trait|enhancement)/ig,'Imprint')
 }
 for(const item of rows)if(item.card?.animal!=null&&item.desc?.includes?.('✦')){
  const c=item.card;
  item.desc=(c.trait?traitOf(c).name+' · ':'')+typeName(c.type)+' · Power '+c.base
 }
 for(const layer of s.stages||[])for(const stop of layer.rows.flat())if(stop)stop.edit=replacement(stop.edit);
 if(s.room)s.room.edit=replacement(s.room.edit);
 if(s.preview?.edit!=null)s.preview.edit=replacement(s.preview.edit);
 if(t?.rewardChoice)t.rewardChoice=[...new Set(t.rewardChoice.map(replacement))];
 if(t?.lastPack===2)t.lastPack=6;
 if(p?.kind===2){
  const paid=s.packStock?.find(o=>o.kind===2&&o.sold);
  p.grade??=p.gift?.grade??paid?.grade??s.stage??0;
  p.kind=6;p.offers=[];delete p.heading;p.restoreTraits=true
 }
 for(const packs of [s.packStock,t?.gifts,t?.bonusPacks]){
  for(const item of packs||[])if(item.kind===2)item.kind=6
 }
 if(p?.gift?.kind===2)p.gift.kind=6;
 for(const side of s.race?.sides||[])if(side.auras){
  side.auras=side.auras.filter(a=>!/(?: Rally| Surge| Hex)$|^(Slipstream|Headwind|Gold Rush|Black Ice|Flash Flood|Thunderclap)$/.test(a.name))
 }
}
