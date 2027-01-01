function tripCodec(){
 const byKey=new Map(),byObject=new Map();
 function bind(key,obj){if(obj){byKey.set(key,obj);byObject.set(obj,key)}}
 bind('detour',roughRoad.action);
 for(const b of previousRouteRules.values()){
  bind('legacy-route/'+b.name,b);
  if(b.block)bind('block/'+b.block.name,b.block.action)
 }
 for(const b of originalChiefs)bind('boss/'+b.key,b);
 for(const b of rivals.concat(threatAdditions)){
  if(b.name==='AI Uprising')byKey.set('threat/Robot Revolt',b);
  for(const [old,name] of Object.entries(retiredThreats))if(b.name===name)byKey.set('threat/'+old,b);
  bind('threat/'+b.name,b);if(b.block)bind('block/'+b.block.name,b.block.action)
 }
 for(const t of enhancements)bind('upgrade/'+t.key,t);
 for(const u of ultimates)bind('skill/'+nitrousKey(u.name),u);
 for(const g of [...allSites,...starterSites,...wildSites])bind('site/'+(g.id||g.name),g);
 function pack(root){
  const refs=new Map(),nodes=[];
  function visit(o){
   if(o===null||typeof o!=='object'&&typeof o!=='function')return o;
   if(byObject.has(o))return {key:byObject.get(o)};
   if(typeof o==='function')throw Error('Unknown run effect');
   if(!refs.has(o)){
    const n=nodes.length;refs.set(o,n);nodes.push(null);
    nodes[n]=Array.isArray(o)?['a',o.map(visit)]:o instanceof Set?['s',[...o].map(visit)]:o instanceof Map?['m',[...o].map(([k,v])=>[visit(k),visit(v)])]:['o',Object.entries(o).filter(([,v])=>v!==undefined).map(([k,v])=>[k,visit(v)])]
   }
   return {n:refs.get(o)}
  }
  visit(root);return nodes
 }
 function unpack(nodes){
  let retiredStop=false;
  const rows=nodes.map(([kind])=>kind==='a'?[]:kind==='s'?new Set():kind==='m'?new Map():{});
  function get(v){
   if(!v||typeof v!=='object')return v;
   if(typeof v.key==='string'&&v.key.startsWith('badge/'))return true;
   if(v.key==='skill/Time Stop'){retiredStop=true;return byKey.get('skill/U-Turn')}
   if(v.key&&!byKey.has(v.key))throw Error('Missing game item');
   return v.key?byKey.get(v.key):rows[v.n]
  }
  nodes.forEach(([kind,data],i)=>{
   const obj=rows[i];
   if(kind==='a')data.forEach((v,i)=>obj[i]=get(v));
   else if(kind==='s')data.forEach(v=>obj.add(get(v)));
   else if(kind==='m')data.forEach(([k,v])=>obj.set(get(k),get(v)));
   else data.forEach(([k,v])=>{if(!['__proto__','constructor','prototype'].includes(k))obj[k]=get(v)})
  });
  migrateRetiredUpgrades(rows[0],rows);
  migrateRouteChoices(rows[0]);
  // Preserve a legendary defensive Nitrous without introducing duplicate pack choices.
  if(retiredStop&&rows[0].pendingPick?.kind===3){
   const picks=rows[0].pendingPick.offers||[];
   const used=new Set([rows[0].ultimate]);
   for(const [j,p] of picks.entries()){
    if(p?.name==='U-Turn'&&used.has(p))picks[j]=ultimates.find(u=>!used.has(u)&&!picks.includes(u)&&u.rarity===2&&availableItem(u))
      ||ultimates.find(u=>!used.has(u)&&!picks.includes(u)&&availableItem(u))||p;
    used.add(picks[j])
   }
  }
  for(const item of rows){
   renameSavedCard(item);
   if(item.key==='breed'||item.key==='enhance'||item.name==='Trait Tuner'){
    if(item.name==='Trait Tuner')item.name='Imprint Tuner';
    if(typeof item.desc==='string')item.desc=imprintCopy(item.desc)
   }
   if(typeof item.heading==='string')item.heading=imprintCopy(item.heading);
   if(item.card?.animal!=null&&item.name)item.name=speciesName(item.card.animal,item.name)
  }
  const savedGrowth=rows[0].growth;
  if(savedGrowth?.favorite?.startsWith('art:')){
   savedGrowth.favoriteName=speciesName(+savedGrowth.favorite.slice(4),savedGrowth.favoriteName)
  }
  for(const offer of rows[0].pendingPick?.offers||[]){
   if(offer.name==='Lucky Rabbit')offer.name='Dashboard Cat'
  }
  // Older runs stored descriptions on the offers themselves.
  for(const offer of [rows[0].shopEdit,rows[0].extraEdit,rows[0].pendingPick?.item,...(rows[0].pendingPick?.offers||[])]){
   if(!offer)continue;
   if(offer.t===9&&offer.name?.startsWith('Chorus'))offer.name=offer.name.replace('Chorus',streakNames[9]);
   if(offer.key==='breed'&&offer.desc)offer.desc=offer.desc.replace('and enhancement','and Imprint');
   if(!offer.free&&(offer.key==='rescue'||offer.key==='enhance')&&/retire|enhancement|^Drop off/i.test(offer.desc))offer.desc=editOffer(offer.key,offer.rarity,offer.trait).desc
  }
  renameReport(rows[0].trip);
  if(rows[0].room?.endless)rows[0].room=entropyRoom(rows[0].room);
  for(const map of rows[0].stages||[])for(const r of map.rows.flat())if(r?.build)r.track=roadSets.get(threats[r.build.hazard][0])?.title||r.track;
  return rows[0]
 }
 return {pack,unpack}
}
function queueSave(){
 if(practice)return;
 if(!trip||writingLater||hydrating)return;
 writingLater=true;queueMicrotask(()=>{writingLater=false;savePoint()})
}
function savePoint(){
 if(practice)return false;
 // Only the committed card picker is a safe checkpoint during hand resolution.
 const atDrop=phase==='busy'&&sides?.[0]?.pendingService;
 if(!trip||hydrating||!atDrop&&!['play','done','route','shop'].includes(phase))return false;
 try{
  rememberKit();
  const where=atDrop?'play':scouting?'shop':phase;
  const race=where==='play'?{used,stunned,turn,gate,selected,furthest,pos,historyLog,terrain,terrainNames,sides}:null;
  const samples=[pendingPick?.item,pendingPick?.owner,...(pendingPick?.offers||[])].filter(o=>o&&editSamples.has(o)).map(o=>[o,editSamples.get(o)]);
  const state={where,trip,pendingPick,stages,stage,depth,raceCount,collection,coins,growth,seenAnimals,levels,ultimate,room,viewStage,preview,
   charms,inventory,packStock,rerollCost,extraEdit,race,samples};
  const data=tripCodec().pack(state);
  career.active={info:tripSummary('Racing'),where,turn,data,ids:pool.map(p=>p.id)};
  if(trip.lap)noteEndless(career.active.info);
  return writeCareer()
 }catch(e){
  console.warn('Run save failed',e);storageIssue='Could not save this turn. Keep the game open.';return false
 }
}
const retiredTrainingKeys=['migrate','evolve','family'];
function restoreTrainingOffers(offers){
 for(const offer of offers){
  if(!retiredTrainingKeys.includes(offer?.key))continue;
  const choices=modTypes.filter(k=>availableItem(k)&&canEdit(editOffer(k)));
  const key=choices.find(k=>!offers.some(o=>o?.key===k))||choices[0]||'training';
  delete offer.familyOptions;delete offer.draws;
  Object.assign(offer,editOffer(key,offer.rarity));
  if(key==='trade')offer.options=shuffle(speciesList(cards.filter(availableItem))).slice(0,3);
  editSamples.delete(offer)
 }
}
function continueTrip(){
 playStats.notice();
 const saved=career.active;
 if(!saved)return;
 hydrating=true;
 try{
  const s=tripCodec().unpack(saved.data);
  const charmAt=i=>{
   if(i==null)return i;
   const k=pool.findIndex(p=>p.id===saved.ids[i]);
   if(k<0)throw Error('Missing mod');
   return k
  };
  s.charms=s.charms.map(charmAt);
  for(const m of s.stages)for(const r of m.rows.flat())r.featured=charmAt(r.featured);
  for(const offer of (s.inventory||[]))offer.id=charmAt(offer.id);
  if(s.pendingPick?.purchase==='charm'&&!s.inventory.includes(s.pendingPick.item))s.pendingPick.item.id=charmAt(s.pendingPick.item.id);
  if(s.pendingPick?.kind===1)for(const o of s.pendingPick.offers){o.id=charmAt(o.id);o.name=pool[o.id][0];o.desc=pool[o.id][1]}
  if(s.race)for(const side of s.race.sides)if(side.gateCharms)side.gateCharms=side.gateCharms.map(charmAt);
  unlockAudio();closeSheet();epoch++;
  ({trip,pendingPick,stages,stage,depth,raceCount,collection,coins,growth,seenAnimals,levels,ultimate,room,viewStage,preview,charms,inventory,packStock,rerollCost,extraEdit}=s);
  // Keep the stable slot IDs in saves. Retired items leave the pool and refund their original cost.
  for(const id of charms)if(retiredMods.has(pool[id].id))coins+=trip.paidMods?.[pool[id].id]??pool[id].cost;
  charms=charms.filter(id=>!retiredMods.has(pool[id].id));
  inventory=(inventory||[]).filter(o=>!retiredMods.has(pool[o.id]?.id));
  for(const map of stages)for(const r of map.rows.flat())if(retiredMods.has(pool[r.featured]?.id))r.featured=null;
  if(pendingPick?.kind===1)pendingPick.offers=pendingPick.offers.filter(o=>!retiredMods.has(pool[o.id]?.id));
  guided=false;drill='';
  if(trip.booking){trip.bookings=[trip.booking];delete trip.booking} // Single-reservation saves
  mount=stable[trip.ride];setRideRules();harderRoads();migratePerks();editSamples=new WeakMap(s.samples);scouting=false;
  if(pendingPick?.kind===1&&!pendingPick.offers.length)pendingPick.offers=drawPack(1,pendingPick.grade??0);
  // Drop obsolete paid offers but retain claimed benefits and transactions in progress.
  if(!extraEdit?.free||!riding('Trash'))extraEdit=null;
  restoreTrainingOffers([extraEdit,pendingPick?.item]);
  if(trip.giftTrain?.length)restoreTrainingOffers(trip.giftTrain);
  if(pendingPick?.offers)restoreTrainingOffers(pendingPick.offers);
  if(pendingPick?.restoreTraits){
   pendingPick.offers=drawPack(6,pendingPick.grade);delete pendingPick.restoreTraits
  }
  if(s.race){pos=s.race.pos;sides=s.race.sides;turn=s.race.turn}
  phase=s.where;updateLeft(phase==='play');flick();if(phase!=='done')scheduleMusic();wakeUI();
  if(trip.lap&&!trip.endlessRoad&&['shop','route'].includes(phase))prepareEndless();
  // Preserve legacy distances and region spans. A partially played adaptive chase
  // can continue on the new curve without competing with fixed-schedule records.
  if(trip.endlessRoad&&trip.endlessRoad.schedule==null){
   const e=trip.endlessRoad;
   if(e.hands){e.schedule=0;e.best=0}
   else{e.schedule=1;e.best=endlessBest(trip.start);e.span=courses[2][3].length}
  }
  if(phase==='route'&&trip.endlessRoad){launchEndless()}
  else if(phase==='route'){$('#shop').hidden=true;$('#route').hidden=false;renderRooms();presentStart()}
  else if(phase==='play'){
   setup(room,s.race);

  }else if(phase==='shop'){
   $('#route').hidden=true;$('#shop').hidden=false;turn=0;
   packStock=restorePackShelf(packStock);
   renderShop('');
   if((!pendingPick||pendingPick.bonus)&&bonusFlow()){}
   else if(trip.leaving)leaveForRoute();
   else if(pendingPick?.purchase)showPurchase();
   else if(pendingPick)chooseOffer(pendingPick.kind,pendingPick.offers,finishPurchase);
   else showLastShopNotice()
  }else if(phase==='done'){collectReward(room.edit)}
 }catch(e){
  console.warn('Resume failed',e);run();$('#resumeError').textContent='This save could not load. Your previous save is still here.'
 }finally{hydrating=false}
 if(trip)queueSave()
}
window.addEventListener('pagehide',savePoint);
document.addEventListener('visibilitychange',()=>{if(document.hidden)savePoint()});
