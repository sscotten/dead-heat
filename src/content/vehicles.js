const fleetPower=(key,label,n,lo=1,hi=99)=>setting('ride.'+key,'buses',rideNames[key.split('.')[0]],label,n,lo,hi);
const segmentText=n=>n+' Frenzy segment'+(n===1?'':'s');
const defaultFrenzyStep=gameNumber('frenzy','Frenzy','Segments per level',5,2,10);
const fleet={
 taxi:3, // Legacy runs only. Retired IDs keep their original save slots.
 parcel:fleetPower('Parcel','Supply Drop multiplier',2,2,5),
 ice:fleetPower('Ice','Four-color Frenzy',2),
 food:fleetPower('Food','Stars gained per route',1),
 chariot:fleetPower('Chariot','Imprint chance per benched animal (%)',100,0,100),
 carry:fleetPower('Rocket.carry','Frenzy carried between routes (%)',75,0,100),
 patrol:fleetPower('Patrol.extra','Extra segments per level',1,0,5),
 race:fleetPower('Neon.start','Starting Frenzy levels',1),
 fire:fleetPower('Blaze','Power per 1★ animal',2),gold:fleetPower('Solar','Extra cash per win',2),
 bike:fleetPower('Bike','Segments per Frenzy level',2,2,10),rocket:fleetPower('Rocket','Extra distance (%)',10,1,300),
 limoMove:fleetPower('Limo.move','Power per adjacent star match',3),
 limoSegments:fleetPower('Limo.segments','Frenzy segments per adjacent star match',1,1,10),
 semi:fleetPower('Semi','Fewer Mod slots',2,1,4)
};
const ride=(id,coat,desc)=>({id,name:rideNames[id],coat,desc});
const stable=[
 ride('Scout',['#ffcf23','#fff3a1','#d88712'],'Start with only 1★ and 2★ animals. No Insects.'),
 ride('Neon',['#bb93ff','#ffdbf4','#6238a0'],'Start every route with +'+fleet.race+' Frenzy.'),
 ride('Grove',['#55d5a8','#f8ffd0','#208663'],'Start with an extra random 5★ animal from each family.'),
 ride('Solar',['#a4c7ff','#ebf6ff','#4d658f'],'Earn $'+fleet.gold+' for every win.'),
 ride('Blaze',['#ff6554','#ffcf92','#b0203d'],'Every 1★ animal gets +'+fleet.fire+' Power.'),
 ride('Taxi',['#ffbf31','#fff395','#cf6309'],'Start every route with +'+fleet.taxi+' redraws.'),
 ride('Medic',['#ffefdf','#ffffff','#db4254'],'Start each region with a shield. Refresh it after each boss.'),
 ride('Parcel',['#e8edf8','#ffffff','#bfcbdf'],fleet.parcel===2?'Double Supply Drop bonuses except shields.':'Multiply Supply Drop bonuses by '+fleet.parcel+', except shields.'),
 ride('Trash',['#91e36f','#d5ffa1','#31815b'],'Permanently rescue one animal for free after every route.'),
 ride('Tow',['#79e0ff','#d2ffff','#2977ac'],'First reroll is free.'),
 ride('Patrol',['#84afff','#f1f7ff','#263562'],'Start with only red and blue animals. Each Frenzy level takes '+(defaultFrenzyStep+fleet.patrol)+' segments.'),
 ride('Bike',['#34e5ca','#b6ffec','#117886'],'3 cards. Level up Frenzy every '+fleet.bike+' segments. Each boss win grants a permanent +1 starting Frenzy.'),
 ride('Semi',['#f69084','#ffe5af','#9f3040'],'5-card hand. Lose '+fleet.semi+' Mod slots.'),
 ride('Rocket',['#c7acff','#f8edff','#6652c2'],'Keep '+fleet.carry+'% of Frenzy progress between routes. Reset after bosses. Routes are '+fleet.rocket+'% longer.'),
 ride('Sleigh',['#ff8191','#ffecaa','#ad203a'],'Open 3 random packs at the start of the run.'),
 ride('Limo',['#ffda76','#fff7d5','#463654'],'In each hand, adjacent cards with equal stars give +'+fleet.limoMove+' Power and +'+segmentText(fleet.limoSegments)+' per pair.'),
 ride('Monster',['#adf93f','#f4ff9d','#528b30'],'Choose 2 Perks at the start and after each of the first two bosses.'),
 ride("Ice",["#72efe1","#fff8dc","#228cb6"],'Play all four colors for +'+fleet.ice+' Frenzy this hand.'),
 ride("Party",["#ae72ff","#f78eff","#523194"],'Matching colors no longer grant bonuses. Switching colors builds a Color streak instead. Resets each hand.'),
 ride("Tank",["#a1ca65","#e7fa99","#42613e"],'When stars rise from one played animal to the next, both get double star Power. Each animal doubles only once.'),
 ride("Clown",["#ff4e61","#ffed73","#ad214d"],'Start with 30 random animals, with 7 or 8 of each star value from 1★ to 4★.'),
 ride("Food",["#ffaa39","#fff1bb","#da5427"],'After each route, pick 1 of 3 random animals to gain +'+fleet.food+'★ permanently.'),
 ride("Chariot",["#ffc64e","#fff29f","#be6530"],fleet.chariot===100?'After each hand, benched animals without Imprints gain a permanent random Imprint.':'Each benched animal without an Imprint has a '+fleet.chariot+'% chance to gain a permanent random Imprint after each hand.'),
 ride("Mixer",["#ff913c","#fff589","#a83f29"],'After each route, permanently merge your two most played cards. Add their stars and inherit a random color and animal from the pair.')
];
// Presentation order only. Save files refer to the original stable indices.
const defaultGarageOrder=["Neon","Limo","Tank","Parcel","Blaze","Sleigh","Solar","Food","Grove","Scout","Patrol","Ice","Party","Semi","Trash","Chariot","Bike","Monster","Clown","Mixer","Rocket"];
let garageIndex=0;
const garageOrder=defaultGarageOrder.slice();
// Keep the complete catalog and every save index intact. Only new draws and
// start buttons consult this list. The wiki can always show a locked item.
const lockedContent=new Set();
const availableItem=item=>!lockedContent.has(item)&&progressionAvailable(item);
function configureAccess(){
 lockedContent.clear();
 for(const v of stable)if(!defaultGarageOrder.includes(v.id))lockedContent.add(v);
 modGoals.clear();progressByKey.clear();progressByItem.clear();
 function register(cat,key,name,item,meta={}){
  const id=promotedChiefs.includes(item)?'lock.disasters.'+item.hazard:formerChiefs.includes(item)?'lock.bosses.'+item.key:'lock.'+cat+'.'+key;
  const locked=setting(id,cat,name,'Availability',0,0,1);
  Object.assign(balanceFields.get(id),{access:true,...meta});
  if(locked)lockedContent.add(item);
  if(["buses","parts","ultimates","charms"].includes(cat))defineRequirement(balanceFields.get(id),key,item)
 }
 const ranks=new Map();
 defaultGarageOrder.forEach((id,i)=>{
  const v=stable.find(x=>x.id===id),position='position.'+id;
  register('buses',id,v.name,v,{position});
  ranks.set(id,setting(position,'buses',v.name,'Picker position',i+1,1,defaultGarageOrder.length));
  balanceFields.get(position).order=true
 });
 garageOrder.splice(0,garageOrder.length,...defaultGarageOrder.slice().sort((a,b)=>ranks.get(a)-ranks.get(b)));

 for(const c of cards)register('animals',c.species,c.name,c,{starter:!c.shop,family:c.type,originalRank:c.rank,starKey:'stars.'+animals[c.animal]?.name,stars:c.base});
 // Conflicting local and published settings can leave a starter deck too
 // small for a hand. Keep those vehicles unplayable until the draft is fixed.
 for(const v of stable){
  if(v.id==='Clown'){
   if(clownPools().some(pool=>!pool.length))lockedContent.add(v);
   continue
  }
  const eligible=cards.filter(c=>!c.shop&&availableItem(c)&&(v.id!=='Patrol'||c.s<2)&&(v.id!=='Scout'||schoolStarter(c)));
  if(eligible.length<(v.id==='Semi'?6:5))lockedContent.add(v)
 }
 linkGarage();
 // Keep a playable ride if a stale draft collides with a newer set of defaults.
 if(!stable.some(availableItem)){
  const fallback=stable.find(v=>!lockedContent.has(v));
  if(fallback)progressByItem.get(fallback).rule=null
 }
 garageIndex=Math.max(0,garageOrder.findIndex(id=>availableItem(stable.find(v=>v.id===id))));
 for(const id of charmIds())register('charms',pool[id].id,pool[id][0],pool[id]);
 for(const t of enhancements)register('enhancements',t.key,t.name,t);
 for(const u of ultimates)register('ultimates',nitrousKey(u.name),u.name,u);
 for(const [k,part] of Object.entries(rideParts))register('parts',k,part[0],part);
 for(const k of modTypes)register('edits',k,editOffer(k).name,k);
 streakNames.forEach((name,t)=>register('streaks',t,name,'upgrade'+t));
 for(const i of activePackIds)register('packs',i,packs[i][0]+' Pack',packs[i]);
 routeRewardIds.forEach(i=>register('rewards',i,edits[i],'reward'+i));
 for(const b of bossPool)register('bosses',b.key,b.name,b);
 for(const d of routeRoster)register('disasters',d.hazard,d.name,d);
 for(const d of [...starterSites,...wildSites]){
  const id=d.id||d.name;
  d.rarity=fixedTier('drops',id,d.name,supplyRanks.get(id)??0);
  register('drops',id,d.name,d)
 }
 // A stale local draft combined with new defaults must still be playable.
 for(const [list,minimum] of [[bossPool,1],[routeRoster,1],[[...starterSites,...wildSites].filter(s=>!s.edit),3]]){
  let missing=minimum-list.filter(availableItem).length;
  for(const item of list){if(missing<=0)break;if(lockedContent.delete(item))missing--}
 }
}
// Permanent unlocks and the Collection are independent of eligibility for a new roll.
// Evaluate against the run deck (never a temporary threat form or the current hand).
const unlockedModIds=()=>charmIds().filter(i=>availableItem(pool[i])&&modAvailable(i));
const benchModKeys=['patience','lightLoad','w31','w32','w34'];
const modOfferRules=new Map();
function modRule(ids,description,allows){
 for(const id of ids.split(' '))modOfferRules.set(id,{description,allows})
}
modRule('work-35','Equip Trickle Charger, Weight Reduction, Smallest Passenger, Reserved Parking or Sleeping Giant.',r=>benchModKeys.some(key=>r.styles.has(key)));
modRule('work-48','Equip Lucky Shifter, Ticket Stub, Goodie Bag or Firecracker with a chance above 0%. Firecracker breaking also counts.',r=>r.rolls.some(n=>n>0)||r.styles.has('w83')&&wv(83,1)>0);
modRule('work-79','Equip Lucky Shifter, Ticket Stub or Goodie Bag with a chance between 0% and 100%.',r=>r.rolls.some(n=>n>0&&n<100));
modRule('work-80','Equip Spare Tire, Ice Pack or Firecracker before using your one repair this run.',r=>!trip?.repaired&&r.any('spare','w82','w83'));
modRule('work-95','Have Roadside Assistance, equip Rally Nitrous or carry a shield into the next route.',()=>hasMod('assist')||ultimate?.name==='Rally'||!!trip?.assistShield||(riding('Medic')&&trip?.usedShieldStage!==stage));
modRule('work-109','Equip Spare Tire, Ice Pack or Firecracker.',r=>r.any('spare','w82','w83'));
modRule('work-34','Have at least one Imprint in your deck or ride the Chariot.',r=>r.deck.some(c=>c.trait)||riding('Chariot'));
modRule('work-49','Have an Endangered animal in your deck.',r=>r.deck.some(c=>hasPrint(c,'end')));
modRule('work-50 work-70','Have at least one animal with an Imprint in your deck.',r=>r.deck.some(c=>c.trait));
modRule('build-honk','Have a Duck in your deck. Ducks give Frenzy even without a Goose.',r=>r.deck.some(c=>c.name==='Duck'));
modRule('work-100','Have a Cat in your deck.',r=>r.deck.some(c=>c.name==='Cat'));
for(const [t,ids] of ['frenzy-0 build-herd','C07','C12 build-wings','C13 build-shoal','C14 build-hive'].entries()){
 modRule(ids,'Have at least one '+typeName(t)+' in your deck.',r=>r.types.has(t))
}
for(const [s,color] of names.entries()){
 modRule('build-'+color.toLowerCase(),'Have at least one '+color+' card in your deck.',r=>r.colors.has(s))
}
modRule('build-rainbow','Have at least three colors in your deck.',r=>r.colors.size>=3);
modRule('build-bio','Have at least three families in your deck.',r=>r.types.size>=3);
modRule('build-ecosystem','Have at least three colors and three families in your deck.',r=>r.colors.size>=3&&r.types.size>=3);
modRule('work-12','Have all four colors in your deck.',r=>r.colors.size>=4);
modRule('work-19','Have all five families in your deck.',r=>r.types.size>=5);
modRule('C01 build-small build-colony build-tiny work-27 work-36','Have a 1★ animal after hand-wide star boosts.',r=>r.stars.has(1));
modRule('work-24','Have 1★, 2★ and 3★ animals after hand-wide star boosts.',r=>[1,2,3].every(n=>r.stars.has(n)));
modRule('work-67','Have an animal without an Imprint that counts as 4★ or higher in hand.',r=>r.deck.some(c=>!c.trait&&r.highStar(c)));
modRule('work-69','Have an animal with an Imprint that counts as 4★ or higher in hand.',r=>r.deck.some(c=>c.trait&&r.highStar(c)));
modRule('build-heavy work-102','Have an animal that reaches 4★ or higher in hand.',r=>r.high>=4);
modRule('work-23','Have an animal that reaches 5★ in hand.',r=>r.high>=5);
modRule('work-55','Have a 5★ or higher animal in your deck.',r=>r.deck.some(c=>c.base>=5));
function modOfferText(i){
 if(pool[i].work===5)return 'Equip another Mod and leave a slot open.';
 if(overhaul(i))return 'Equip at least one Mod. Enough eligible replacements must be available.';
 return modOfferRules.get(pool[i].id)?.description||''
}
function modOfferContext(equipped=charms){
 const deck=collection||[],styles=new Set(equipped.map(i=>pool[i].styleKey));
 const any=(...keys)=>keys.some(k=>styles.has(k));
 const rolls=[];
 if(any('slot'))rolls.push(C.slot);
 for(const k of [36,61])if(any(workKey(k)))rolls.push(wv(k));
 const bonus=(equipped===charms?copiesOf('shine'):equipped.filter(i=>pool[i].styleKey==='shine').length)*C.shine;
 const colors=new Set(),types=new Set(),stars=new Set();
 let high=0;
 for(const c of deck){
  colors.add(c.s);if(c.type!==NOFAMILY)types.add(c.type);
  stars.add(c.base+bonus);high=Math.max(high,c.base+bonus)
 }
 return {deck,styles,any,rolls,types,colors,stars,high,highStar:c=>c.base+bonus>=4}
}
function modEligible(i,context){
 const rule=modOfferRules.get(pool[i].id);
 return !rule||rule.allows(context)
}
function newCharmIds(equipped=charms){
 const context=modOfferContext(equipped);
 return unlockedModIds().filter(i=>modEligible(i,context))
}
const packAnimal=c=>availableItem(c)&&(c.shop||c.packTier!=null);
const availableUpgrades=()=>streakNames.map((_,i)=>i).filter(i=>availableItem('upgrade'+i));
function packCount(kind){
 switch(kind){
  case 0:return cards.filter(packAnimal).length;
  case 1:return newCharmIds().filter(i=>!overhaul(i)&&offerMod(i)&&!heldOffer({id:i})&&!inventory.some(o=>o.held&&o.id===i)).length;
  case 3:return ultimates.filter(u=>availableItem(u)&&u!==ultimate).length;
  case 4:return availableUpgrades().length;
  case 5:return modTypes.filter(k=>availableItem(k)&&canEdit(editOffer(k))).length;
  case 6:return enhancements.filter(t=>availableItem(t)&&collection.some(c=>!hasPrint(c,t.key))).length
 }
}
function packAvailable(k){return !!packs[k]&&availableItem(packs[k])&&packCount(k)>0}
function rewardAvailable(i){
 if(!edits[i]||!availableItem('reward'+i))return false;
 if(rewardPack(i)!=null)return packAvailable(rewardPack(i));
 if(i===10)return cards.some(packAnimal);
 if(i===12)return packCount(4)>0;
 return true
}
window.addEventListener('keydown',e=>{
 if(!modal.open||!$('#stable')||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();if(!e.repeat)$('[data-shift="'+(e.key==='ArrowLeft'?-1:1)+'"]').click()
});
function rideHandSize(training=false){
 const size=training?4:riding('Bike')?3:riding('Semi')?5:4;
 return !training&&trip?Math.max(1,size-wc(85)):size
}
function setRideRules(training=false){
 handSize=rideHandSize(training);
 charmLimit=(riding('Semi')?Math.max(1,baseCharmLimit-fleet.semi):baseCharmLimit)+(hasMod('storage')?partValues.storage:0);
 minDeck=Math.max(5,handSize+1);
 frenzyStep=training?5:riding('Bike')?fleet.bike:defaultFrenzyStep+(riding('Patrol')?fleet.patrol:0);
 $('#hand').style.setProperty('--hand-size',handSize);
 $('#hand').dataset.count=handSize
}
function refillText(){
 const n=turnRedraws;
 return n?'Gain '+n+' redraw'+(n===1?'':'s')+' after each hand.':'Redraws don’t refill after each hand.'
}
function schoolStarter(c){return c.base<=2&&c.type!==4}
function clownPools(){
 // A custom star override can move every card out of a tier. Use the original rank then.
 const eligible=cards.filter(availableItem);
 return [1,2,3,4].map(n=>{
  const tier=eligible.filter(c=>c.base===n);
  return tier.length?tier:eligible.filter(c=>c.rank===n)
 })
}
function vehicleDeck(){
 if(riding('Clown')){
  // Deal 7 of every rank, then give 2 different ranks an extra card at random.
  const counts=shuffle([8,8,7,7]);
  return shuffle(clownPools().flatMap((pool,k)=>
   Array.from({length:counts[k]},()=>({...sample(pool),base:k+1}))))
 }

 const deck=starterDeck();
 if(riding('Scout'))return deck.filter(schoolStarter);
 if(riding('Patrol'))return deck.filter(c=>c.s===0||c.s===1);
 if(riding('Grove'))for(let type=0;type<families.length;type++){
  const candidates=cards.filter(c=>c.type===type&&c.shop&&availableItem(c));
  const wild=sample(candidates.filter(c=>c.base===5))||sample(candidates);
  if(wild)deck.push({...wild,base:5})
 }
 return deck
}
let mount,ultimate,used,stunned,levels,packStock;
// Backseat Buddies: Rescue Mission • sprite workshop
const ink='#101b33',gold='#ffcf54',cream='#fff4ce';
const rect=(x,y,w,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>';
const pathD=(d,f)=>'<path fill="'+f+'" d="'+d+'"/>';
const roundel=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const repeatArt=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const sprite=(v,body,style)=>svg(v,body,'class="'+style+'" shape-rendering="crispEdges" aria-hidden="true"');
function rider(name,x,y,w){
 const id=animals.findIndex(a=>a.name===name);
 return portrait(id<0?0:id,x,y,w)
}
// The same Santa and antlers appear in the profile art and on the road.
// Pack the pixels by colour once. The road renderer caches its canvas tiles per route.
