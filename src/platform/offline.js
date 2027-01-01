const guideCache='dead-heat:cards:v5';
let pendingGuide,lastGuide='',syncing=false,syncError='',syncedAt='',refreshCatalog;
function syncStatus(){
 const status=$('#syncStatus');
 if(!status)return;
 status.textContent=syncError||(pendingGuide?'Changes ready at the next route choice':syncedAt?'Synced '+syncedAt:'Offline cards');
 status.className=syncError||pendingGuide?'gold':'mint';
 $('#syncCards').disabled=syncing;
 $('#syncCards').textContent=syncing?'Syncing…':'Sync now'
}
function recolor(c,s){
 const target=cards.find(d=>d.species===c.species&&d.s===s);
 if(target)return withStars({...target,trait:c.trait,layers:c.layers,...(c.hat?{hat:true}:{})},c.extraStars||0);
 if(isBasic(c))return {...c,s,dyed:s};
 const type=c.target>=pairStart?(c.target-pairStart)%families.length:null;
 return {...c,s,dyed:s,...(c.sameColor?targetedAbility(c.key,colorSlot(s,type),c.n):{}),paint:s,amount:1,bonusTarget:c.type,bonus:s===0?openerText(1):paintRules[s]}
}
function applyPending(){
 if(!pendingGuide||phase!=='route'||scouting||modal.open&&!$('#sfCatalog'))return;
 installGuide(pendingGuide);pendingGuide=null;
 collection=trip?collection.map(old=>{
 const c=cards.find(card=>card.id===old.id);
 if(!c)return old;
 return withStars({...(old.dyed===undefined?c:recolor(c,old.dyed)),trait:old.trait,layers:old.layers,...(old.hat?{hat:true}:{})},old.extraStars||0)
 }):starterDeck();
 if(!raceCount)seenAnimals=new Set(collection.map(c=>c.species));
 refreshFeatures();
 for(const stageMap of stages)for(const r of stageMap.rows[3])r.track=roadSets.get(threats[r.boss.hazard][0])?.title||r.boss.name;
 updateLeft();renderRooms();syncStatus();
 if(modal.open&&$('#sfCatalog'))refreshCatalog()
}
async function syncGuide(){
 if(syncing)return;
 lastGuideAttempt=routeTime();
 syncing=true;syncError='';syncStatus();
 try{
 const tables=await Promise.all(guideTabs.map(readGuideTab));
 const guide=prepareGuide(tables),version=JSON.stringify(guide);
 if(version!==lastGuide){
 pendingGuide=guide;lastGuide=version;
 try{localStorage.setItem(guideCache,JSON.stringify(tables))}catch{}
 applyPending()
 }
 syncedAt=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:'2-digit'})
 }catch(e){syncError=e.message}
 finally{syncing=false;syncStatus()}
}
// Guide changes are applied on the map. Coalesce focus events, and defer
// automatic polling during a race until the map can use those changes.
let lastGuideAttempt=-Infinity;
function refreshGuideIfDue(){
 if(!navigator.onLine||document.hidden||syncing||saveBattery&&(['play','busy','done','shop'].includes(phase)||restingUI&&!$('#sfCatalog')))return;
 if(routeTime()-lastGuideAttempt>=59000)syncGuide()
}
function startGuide(){
 let initial=prepareGuide(defaults);
 try{
 const cached=localStorage.getItem(guideCache);
 if(cached)initial=prepareGuide(JSON.parse(cached))
 }catch{}
 installGuide(initial);restoreModBook();
 // Existing profiles start clean. Check only progress earned from now on.
 career.catalogRead??=catalogMilestones();
 restoreAchievements();
 lastGuide=JSON.stringify(initial);
 run();if(username&&firstLaunch())startPractice();refreshGuideIfDue();
 window.addEventListener('focus',refreshGuideIfDue);
 window.addEventListener('online',()=>{if(!document.hidden)syncGuide()});
 setInterval(refreshGuideIfDue,60000);
 modal.addEventListener('close',applyPending)
}
// Drop local edits once they ship, so they don't mask subsequent balance updates.
function retirePublishedEdits(){
 let changed=false;
 if(Object.hasOwn(privateBalance,'game.edit')){delete privateBalance['game.edit'];changed=true}
 for(const id of retiredTrainingKeys){
  for(const key of ['rarity.edits.'+id,'lock.edits.'+id,...rarities.map((_,i)=>'edits.'+id+'.limit.'+i)]){
   if(Object.hasOwn(privateBalance,key)){delete privateBalance[key];changed=true}
  }
 }
 for(const f of balanceFields.values()){
  if(privateBalance[f.id]===f.official){delete privateBalance[f.id];changed=true}
 }
 if(!changed)return;
 try{
  if(Object.keys(privateBalance).length)localStorage.setItem(balanceKey,JSON.stringify({version:1,values:privateBalance}));
  else localStorage.removeItem(balanceKey)
 }catch{}
}

// Only the published build has a versioned offline package.
const gameRelease='__STAMP_RELEASE__';
let pendingRelease=false,paintOffline=()=>{};
function refreshAtMenu(){
 if(practice)return;
 const guide=document.getElementById('stable');
 if(pendingRelease&&!document.hidden&&phase==='stable'&&($('#goGarage')||guide&&!practice)){
  pendingRelease=false;
  location.reload();
 }
}
function enableOfflinePlay(){
 if(!/^[0-9a-f]{16}$/.test(gameRelease)||parent!==window)return;
 const workers=navigator.serviceWorker;
 const label=message=>{
  const el=document.getElementById('offlineState');
  if(el)el.textContent=message;
 };
 if(location.protocol==='file:')return;
 if(!workers){paintOffline=()=>label('Online only');paintOffline();return}
 const url=new URL('./sw.js',location.href).href;
 let ready=false,failed=false,checking=false,lastCheck=-Infinity;
 function paint(){
  label(ready?(navigator.onLine?'✓ Offline ready':'✓ Playing offline'):failed?'Online only':'Saving offline…');
 }
 paintOffline=paint;
 function status(){
  paint();
  if(workers.controller?.scriptURL===url)workers.controller.postMessage('stampede-status');
 }
 workers.addEventListener('message',event=>{
  if(event.source!==workers.controller||event.data?.type!=='stampede-release')return;
  ready=event.data.ready;failed=!ready;
  pendingRelease=ready&&event.data.release!==gameRelease;
  paint();refreshAtMenu();
 });
 workers.addEventListener('controllerchange',status);
 async function check(force=false){
  if(document.hidden)return;
  refreshAtMenu();
  if(checking||!navigator.onLine||(!force&&routeTime()-lastCheck<60000))return;
  checking=true;lastCheck=routeTime();
  try{
   const registration=await workers.register(url,{scope:'./',updateViaCache:'none'});
   if(registration.active&&!registration.installing)await registration.update();
   const installing=registration.installing;
   if(installing)installing.addEventListener('statechange',()=>{
    if(installing.state==='redundant'&&!ready){failed=true;paint()}
   });
   if(!registration.active&&!installing&&!registration.waiting)failed=true;
  }catch{failed=true}
  finally{checking=false;paint()}
 }
 window.addEventListener('online',()=>{lastCheck=-Infinity;status();check(true)});
 window.addEventListener('offline',paint);
 window.addEventListener('pageshow',e=>{if(e.persisted){status();check(true)}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){status();check()}});
 setInterval(()=>check(),300000);
 status();check();
}


