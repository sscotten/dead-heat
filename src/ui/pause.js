$('#settings').onclick=$('#phoneMenu').onclick=()=>openRunMenu();
function showEquippedMods(){
 if(charms.some(isPositionMod)&&canArrangeMods())return manageCharms();
 const list=charms.map(n=>'<div class="charm well">'+tile(n)+'</div>').join('');
 sheet(fieldFrame('Your Mods · '+modCount(),'perk_salvage',list||fieldLine(foil(1,0),'No Mods yet','Buy a Mod or open a Mod Pack to gain a passive ability.',guideInk.shop)))
}
function openRunMenu(tab='run'){

 if(fastPad&&!lesson)return routePause();
 const tools=[['viewDeck',$('#viewDeck').textContent,'card'],['loadout','Vehicle & Nitrous','heat'],['streakLevels','Streak levels','star'],['tripStats','Run stats','log']];
 if(!$('#track').hidden)tools.push(['gatesLabel','Supply Drops','shop'],['log','Route log','road']);
 if(charms.length)tools.push(['equipped','Your Mods · '+modCount(),'perk_salvage']);
 const link=([id,title,key])=>'<button class="key" data-menu="'+id+'" style="--tone:'+(guideInk[key]||guideInk.road)+'">'+(key?fieldIcon(key):'')+title+'</button>';
 const group=entries=>'<div class="quickMenu">'+entries.map(link).join('')+'</div>';
 const audioControls=group([['music','Music'],['sound','Effects']]);
 const options='<div class="quickMenu"><button id="speed" class="key"></button><button id="screenMode" class="key"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg><span>Full screen</span></button><button id="batteryMode" class="key"><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M0 1h24v14H0zM2 3v10h20V3zM25 5h3v6h-3zM4 5h4v6H4zM10 5h4v6h-4zM16 5h4v6h-4z" fill-rule="evenodd"/></svg>Battery Saver <b></b></button><button id="pauseDevice" class="key">Display & controller</button></div>';
 const library=[['rules','How to play','play'],['allCards','Collection','combo'],['sanctuary','Sanctuary','run']];
 const nav=menuHeader('ok','PAUSED',false,'',trip?difficultyBadge(trip.gear,true):'','Resume');
 const banner='<div class="pauseScene">'+garageSunset()+'<div class="pauseRide">'+bus(mount.coat)+'</div><div><b>'+mount.name+'</b><small>'+runLocation()+'</small></div><strong>$'+tripNum(coins)+'</strong></div>';
 const tabs=[['run','Run'],['settings','Settings'],['library','Library']];
 const bar='<div class="pauseTabs" role="group" aria-label="Pause menu">'+tabs.map(([id,label])=>'<button data-pause-tab="'+id+'" aria-controls="pause-'+id+'">'+label+'</button>').join('')+'</div>';
 sheet('<section class="settingsBook pauseBook">'+nav+banner+bar+
  '<div class="pauseBody"><div id="pause-run">'+group(tools)+'</div>'+
  '<div id="pause-settings">'+audioControls+options+'</div>'+
  '<div id="pause-library">'+group(library)+'</div></div>'+
  '<div class="pauseFoot">'+group([['park','Save & quit','save'],['restart','Restart run','danger']])+'</div></section>');
 const selectTab=id=>{
  tab=id;
  for(const b of all('[data-pause-tab]')){
   const active=b.dataset.pauseTab===tab;
   b.setAttribute('aria-pressed',String(active));
   $('#'+b.getAttribute('aria-controls')).hidden=!active
  }
 };
 for(const b of all('[data-pause-tab]'))b.onclick=()=>selectTab(b.dataset.pauseTab);
 for(const [i,b] of all('#pause-library button').entries())b.insertAdjacentHTML('beforeend','<small>'+['Rules & controls','Items & unlocks','Rescued animals'][i]+' ›</small>');
 selectTab(tab);catalogAlerts();
 const back=()=>openRunMenu(tab);
 const battery=$('#batteryMode');battery.after(document.createRange().createContextualFragment(tipButton()));$('[data-tip-toggle]').onclick=toggleTips;
 function showMode(){
  battery.setAttribute('aria-pressed',String(saveBattery));
  battery.querySelector('b').textContent=saveBattery?'ON':'OFF';
  battery.title='Pause idle animations and reduce effects between turns. Scoring and chases keep their speed.'
 }
 showMode();
 battery.onclick=()=>{toggleBattery();showMode()};
 const speed=$('#speed');
 speed.textContent='Play settings';
 speed.onclick=()=>accessMenu(back);
 $('#screenMode').onclick=toggleDisplay;
 $('#pauseDevice').onclick=()=>deviceSettings(back);
 refreshDisplayButtons();refreshMix();
 all('[data-menu]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.menu;
 if(id==='park')return parkRide();
 if(id==='tripStats')return showReport(tripSummary('Racing'),back);
 if(id==='sanctuary')return visitHome(back);
 if(id==='rules')return openFieldGuide(back);
 if(id==='sound'||id==='music'){
 toggleChannel(id)
 }else if(id==='restart')$('#restart').click();
 else{
  // Reuse the normal inspectors, keeping the menu as their parent only for this visit.
  if(id==='equipped')showEquippedMods();
  else if(id==='log')showRaceLog();else if(id==='gatesLabel')siteSheet();else $('#'+id).click();
  const view=$('#sheet').firstElementChild,close=view.querySelector('.fieldHead #ok');
  if(close){
   close.parentElement.insertAdjacentHTML('afterbegin',menuReturn('ok'));
   close.remove()
  }
  view.classList.add('fromRunMenu');view.returnToMenu=back
 }
 })
};
$('#play').onclick=()=>play();$('#swap').onclick=toggleRedraw;

// In-game reference. Illustrations use catalog art without drawing or changing the run.
