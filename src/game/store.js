function stockEdit(){return sample(rollEdits())||null}
function freeRescue(){
 const b=$('#truckRescue'),item=extraEdit;
 b.hidden=!riding('Trash')||!item?.free||!!item.sold;
 b.disabled=!b.hidden&&!canEdit(item);
 b.onclick=()=>{
  if(b.hidden||b.disabled||modal.open||phase!=='shop'||pendingPick||extraEdit!==item||item.sold)return;
  startService('rescue',item)
 }
}
// Free services are one use, even if the player passes on every target.
function startService(service,item){
 if(!item||pendingPick||!canEdit(item))return;
 pendingPick={purchase:'edit',service,item};
 showPurchase();queueSave()
}
// Full Overhaul is an instant purchase. Reserve Legendary replacements before
// rolling Commons so the order of the player's slots cannot starve a Rare.
const overhaul=id=>pool[id]?.work===105;
function overhaulPool(replacements=[]){
 // Already picked Mods are excluded, so the one look-ahead for Premium Fuel is bounded.
 const rare=[],legend=[];
 for(const n of newCharmIds(replacements)){
  if(replacements.includes(n)||has(n)||purchaseOnly(n)||overhaul(n)||pool[n].work===5||heldOffer({id:n}))continue;
  // Premium Fuel can remove the last 1★ target. Check both earlier picks and
  // remaining slots before adding it. No other replacement can remove a target.
  if(pool[n].styleKey==='shine'){
   const withFuel=[...replacements,n],ctx=modOfferContext(withFuel);
   if(replacements.some(id=>!modEligible(id,ctx)))continue;
   const rest=overhaulPool(withFuel);
   const needed=charms.filter(i=>!fixedMod(i)&&charmTier(i)>0).length-replacements.length-Number(charmTier(n)===2);
   if(rest.legend.length<needed||rest.legend.length+rest.rare.length<charms.filter(i=>!fixedMod(i)).length-withFuel.length)continue
  }
  if(charmTier(n)===2)legend.push(n);
  if(charmTier(n)===1)rare.push(n)
 }
 return {rare,legend}
}
function overhaulBlock(){
 if(!charms.some(n=>!fixedMod(n)))return 'Equip a Mod first';
 if(charms.length>charmLimit)return 'Free a slot first';
 const {rare,legend}=overhaulPool();
 if(legend.length<charms.filter(n=>!fixedMod(n)&&charmTier(n)>0).length||rare.length+legend.length<charms.filter(n=>!fixedMod(n)).length)return 'Too few upgrades';
 return ''
}
function rollOverhaul(){
 // A Mod being removed cannot enable its own replacement. Reserve Legendary slots first.
 const next=charms.map(id=>fixedMod(id)?id:null),picked=[];
 for(const high of [true,false])for(const [j,id] of charms.entries()){
  if(fixedMod(id))continue;
  if((charmTier(id)>0)!==high)continue;
  const {rare,legend}=overhaulPool(picked);
  const options=high||legend.length&&(!rare.length||Math.random()*100<wv(105))?legend:rare;
  if(!options.length)return next;
  next[j]=sample(options);picked.push(next[j])
 }
 return next
}
function applyOverhaul(id,item,cost){
 if(overhaulBlock())return;
 const prev=charms.slice(),next=rollOverhaul();
 if(next.some(n=>n==null))return;
 charms=next;
 delete trip.loans;delete trip.hitch;
 for(const n of prev){
  forgetWork(n);
  if(pool[n].styleKey in growthRules)delete growth[pool[n].styleKey]
 }
 delete growth.favorite;delete growth.favoriteName;
 if(ownsStyle('obsess')){
  const animal=sample(collection);growth.favorite=animal.species;growth.favoriteName=animal.name;growth.obsess=0
 }
 for(const n of next)equipWork(n);
 (career.found??={})['c'+pool[id].id]=1;
 if(item.clearance)trip.saleUsed=true;item.sold=true;notePurchase();playStats.run('bought',pool[id][0]);
 legendary(id);refreshFeatures();spend(cost,'Full Overhaul · '+next.filter(n=>!fixedMod(n)).length+' replaced');
 const entry=n=>'<span class="ohItem" style="--tier:'+tints[charmTier(n)]+'">'+tileArt(n)+'<span><small>'+rarities[charmTier(n)]+'</small>'+tripText(pool[n][0])+'</span></span>';
 sheet('<section class="gearDesk ohResult'+(reduced()||assist.flash?' calm':'')+'"><h2>Full Overhaul</h2><p>New Mods installed · '+modCount()+'</p>'+
  next.map((n,j)=>fixedMod(n)?'':'<div class="ohRow" style="--delay:'+100*j+'ms">'+entry(prev[j])+'<b>›</b>'+entry(n)+'</div>').join('')+
  '<button class="action" id="ok">Back to shop</button></section>',true);
 $('#ok').onclick=closeSheet;
 if(!muted){tone(650,.09);tone(980,.14,.09);tone(1470,.2,.18)}
}
function overhaulDetails(id,sold){
 const row=(label,result)=>'<div class="ohRule"><span>'+label+'</span><b>›</b><strong>'+result+'</strong></div>';
 return {title:pool[id][0],tag:rarities[charmTier(id)]+' Mod',ink:tints[charmTier(id)],art:tileArt(id),desc:modDescription(id),
  extra:'<div class="stockLabel">Mod slots · '+modCount()+'</div><div class="ohRules">'+row('Common','Rare or Legendary')+row('Rare','Legendary')+row('Legendary','New Legendary')+'</div>'+
   (sold?'':('<div class="slotLine">'+charms.map(n=>tileArt(n)).join('')+'</div><small>'+(overhaulBlock()||'All '+charms.length+' equipped Mod'+(charms.length===1?'':'s')+' will be replaced. No sale effects.')+'</small>'))}
}


function buySelection(type,item,confirmed=false){
 if(phase!=='shop'||modal.open||pendingPick||!item)return;
 if(type!=='charm'||!inventory.includes(item))return;
 const {cost,disabled}=offerState(type,item);
 if(disabled)return;
 if(type==='charm'){
  if(overhaul(item.id))return confirmed?applyOverhaul(item.id,item,cost):inspectOffer(type,item);
  const key=pool[item.id].id;
  pendingPick={purchase:'charm',item,paid:cost+Number(heldOffer(item))};
  notePurchase();if(item.clearance)trip.saleUsed=true;
  item.sold=true;playStats.run('bought',pool[item.id][0]);
  if(trip.bookings)trip.bookings=trip.bookings.filter(k=>k!==key);
  spend(cost,'');showPurchase()
 }
}
// An opened service or a paid purchase remains pending until applied or skipped.
function skipPurchase(){
 closeSheet();
 finishPurchase('Skipped '+(pendingPick.purchase==='edit'?pendingPick.item.name:pool[pendingPick.item.id][0])+'.')
}
function showPurchase(){
 const {purchase,item,paid}=pendingPick;
 if(purchase==='edit')return beginEdit(item,skipPurchase,finishPurchase);
 takeCharm(item.id,()=>{
  if(paid!=null&&pool[item.id].work!==5)(trip.paidMods??={})[pool[item.id].id]=paid;
  refreshFeatures();finishPurchase('Equipped '+pool[item.id][0]+'.')
 },skipPurchase,null,item)
}

const packs=[
 ['Animal','Permanently add an animal to your deck. An Imprint raises rarity by one tier, up to Legendary.','#56edbc','#16695f','M9 17h2v-3h4v3h2v4h-2v2h-4v-2H9zM19 11h5v7h-5zM28 11h5v7h-5zM35 15h5v7h-5zM21 21h9v3h4v4h2v6h-3v2h-5v-2h-6v2h-6v-2h-2v-6h3v-4h4z'],
 ['Mod','Install a mod that triggers automatically during your run.','#ffaf68','#a54132','M31 8h5l-7 7v4l3 3h4l6-6v6l-3 5-5 2h-6L16 41h-5l-4-4v-5l13-13v-5l5-5z'],
 null,
 ['Nitrous','Equip one active power. Tap it once per route during your turn.','#ffe25d','#b64819','M25 8h13L27 21h9L17 40l5-14h-9z'],
 ['Streaks','Permanently raise a streak by 1, 2 or 3 levels. Color and family add Power. Animal Streak adds Frenzy.','#86caff','#284fc1','M10 21 25 8l15 13v7L25 16 10 28zM10 33l15-13 15 13v7L25 28 10 40z'],
 ['Training','Choose a permanent deck edit. Train, copy, rescue, recolor or transform animals.','#e9abff','#782e90','M7 12h8l19 20v-5l9 9-9 9v-6h-4L7 18zM7 33l9-9 4 4-9 11H7zM25 15l6-6h3V4l9 9-9 9v-6l-5 4z'],
 ['Imprint','Give one animal a permanent Imprint like Wild or Giant. Double Coat lets you keep different Imprints together.','#51f3e9','#07647b','M6 20L15 10H35L44 20L25 40Z M11 20H20L17 14Z M21 14L25 20L29 14Z M33 14L30 20H39Z M13 24L22 33L19 24Z M23 24L25 33L27 24Z M31 24L28 33L37 24Z']
];
const grades=['Bronze','Silver','Gold'],odds=[[70,25,5],[40,45,15],[15,50,35]].map((values,i)=>{
 const [common,rare,legend]=values.map((v,j)=>setting('odds.'+i+'.'+j,'packs',grades[i]+' packs',['Common','Rare','Legendary'][j]+' (%)',v,0,100));
 return common+rare+legend===100?[common,rare,legend]:values
});
const activePackIds=packs.flatMap((p,i)=>p?[i]:[]);
const packGrades=packs.map((pack,i)=>pack&&optionalTier('packs',i,pack[0]+' Pack','Auto',grades,'Pack grade'));
// Pack and grade IDs match the saved offers. Keep the price quoted when a shop opens.
prices.packs=packs.map((pack,kind)=>{
 if(!pack)return null;
 const [name]=pack;
 const defaults=kind===1?[5,7,9]:[4,5,6];
 return grades.map((grade,tier)=>{
  const key='price.packs.'+kind+'.'+tier;
  // Expand an older local starting price for the six unchanged packs.
  const legacy=privateBalance['game.pack'];
  if(kind!==1&&Number.isInteger(legacy)&&legacy>=1&&legacy<=999&&privateBalance[key]==null){
   privateBalance[key]=legacy+tier
  }
  return setting(key,'packs',name+' Pack',grade+' price ($)',defaults[tier],1,1001)
 })
});
function roll(weights){
 let n=Math.random()*100;
 for(let i=0;i<weights.length-1;i++){
 if(n<weights[i])return i;
 n-=weights[i]
 }
 return weights.length-1
}
// The rim, seals and rank marks identify the grade even on the route map.
// The center keeps the pack's own color and emblem.
const packColors=['#ffa56d','#d2e1f4','#ffdb58'];
function gradeLabel(i,offer=false){
 return '<small class="packRank '+(offer?'':'packMetal ')+'rank'+i+'">'+['◆','✦','★'][i]+' '+(offer?rarities:grades)[i]+'</small>'
}
function foil(kind,grade){
 const [title,,ink,,path]=packs[kind];
 const [light,mid,shadow,deep]=[
  ['#ffdfb5','#ea9055','#af542f','#632d21'],
  ['#ffffff','#cedaeb','#8494ac','#394761'],
  ['#fffad5','#ffdc50','#ff9d17','#972d16']
 ][grade];
 const seams=Array.from({length:12},(_,i)=>'<path fill="'+shadow+'" d="M'+(2+i*4)+' 1h2v5h-2zm0 59h2v5h-2z"/>').join('');
 const stamp=grade===2?'M0-5 1-2 5-2 2 1 3 5 0 3-3 5-2 1-5-2-1-2Z':grade===1?'M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z':'M0-4 4 0 0 4-4 0Z';
 const marks=Array.from({length:grade+1},(_,i)=>'<path transform="translate('+(25+(i-grade*.5)*12)+' 51)" fill="'+mid+'" stroke="'+deep+'" stroke-width="1" d="'+stamp+'"/>').join('');
 const gleam=grade?'<path fill="'+light+'" opacity=".6" d="M1 43 32 8H43L1 54ZM17 58 49 21V27L23 58Z"/><path fill="'+light+'" d="M6 11h2v3h3v2H8v3H6v-3H3v-2h3zM42 36h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>':'';
 const crest=grade===2?'<path fill="'+deep+'" d="M13 9H37V13L31 18H19L13 13Z"/><path fill="'+light+'" d="M17 9 22 12 25 8 28 12 33 9 31 15H19Z"/>':'';
 return svg('0 0 50 66','<rect width="50" height="66" rx="2" fill="'+mid+'"/>'+
 '<path fill="'+shadow+'" d="M0 7H50V59H0Z"/><path fill="'+deep+'" d="M3 10H47V56H3Z"/>'+
 '<path fill="'+mid+'" d="M1 10H49V18L1 46ZM1 48 49 21V35L1 56Z"/>'+gleam+
 '<path fill="'+light+'" d="M0 0H50V2H0ZM0 7H50V9H0ZM0 57H50V59H0ZM0 64H50V66H0Z"/>'+seams+
 '<path fill="#0a142a" stroke="'+light+'" stroke-width="1.5" d="M8 20 18 13H32L42 20V38L30 46H20L8 38Z"/>'+
 '<path fill="'+ink+'" fill-rule="evenodd" transform="translate(5 9) scale(.8)" d="'+path+'"/>'+crest+marks,
 'class="foil" aria-label="'+grades[grade]+' '+title+' pack"')
}
function freePack(){return hasMod('frequent')&&(trip.packCounter||0)>=partValues.frequent}
function packPrice(item,regular=false){const n=freePack()||work(62)&&item.kind===4?0:Math.max(0,item.cost-perkAmount('loyal'));return regular?n:Math.max(0,shopPrice(item,n)-(trip?.coupon||0))}
function freshPaint(){
 const b=$('#freshPaint');
 b.hidden=!hasMod('paint')||!!trip.paintUsed;
 if(b.hidden)return;
 const offer=trip.paintOffer??={...editOffer('paint'),name:'Fresh Paint',limit:1,desc:'Permanently recolor one animal for free.'};
 b.onclick=()=>{
  if(phase!=='shop'||modal.open||pendingPick||trip.paintUsed)return;
  startService('paint',offer)
 }
}
function sellValue(id){
 const paid=trip?.paidMods?.[pool[id].id];
 return sellingBonus(id)+(hasMod('salvage')&&paid!=null?paid:Math.min(paid??Infinity,Math.floor(pool[id].cost/2)))
}
function earnedTrait(offers,grade){
 if(!offers.length||offers.some(o=>o.card.trait))return;
 const trait=pickImprint(enhancements.filter(availableItem),roll(odds[grade]));
 if(!trait)return;
 const o=sample(offers);
 o.card.trait=trait.key;o.rarity=animalOfferTier(o.rarity,o.card);
 o.desc=trait.name+' · '+typeName(o.card.type)+' · Power '+o.card.base
}
function vipReward(){
 const options=trip.rewardChoice;
 sheet('<section class="engineBay perkPicker vipPicker"><small>★ VIP PASS ★</small><h2>Choose a reward</h2><p>Keep one before the Rest Stop</p><div>'+options.map((edit,i)=>{
  const kind=rewardPack(edit),grade=kind==null?0:rewardGrade(edit,stage);
  const art=kind==null?atlasIcon(edit):foil(kind,grade);
  return '<button data-vip="'+edit+'" style="--part:'+(kind==null?'#78f2c4':packColors[grade])+'"><i>'+art+'</i><strong>'+editText(edit)+'</strong><span>'+(kind!=null?grades[grade]+' · ':'')+(i?'VIP Pass':'Route reward')+'</span><b>Choose ›</b></button>'
 }).join('')+'</div></section>',true);addRunLinks();
 all('[data-vip]').forEach(b=>b.onclick=()=>{
  if(trip.rewardChoice!==options)return;
  const edit=+b.dataset.vip;delete trip.rewardChoice;room.edit=edit;
  if(edit===9)coins+=extraPrize;
  pendingPick=rewardPick(edit);savePoint();collectReward(edit)
 })
}

const packSlots=()=>hasMod('window')?4:3;
function makePacks(count=packSlots(),existing=[]){
 const used=new Set(existing.map(p=>p.kind));
 const kinds=activePackIds.filter(k=>!used.has(k)&&packAvailable(k));
 return Array.from({length:Math.min(count,kinds.length)},()=>{
  const [kind]=kinds.splice(Math.floor(Math.random()*kinds.length),1);
  const grade=hasMod('market')?roll(marketOdds()):packGrades[kind]??roll(marketOdds());
  return {kind,grade,cost:prices.packs[kind][grade]+shopTax()}
 })
}
function restorePackShelf(stock){
 if(hasMod('market'))for(const p of stock)if(!p.sold&&p.grade===0)p.grade=roll(marketOdds());
 // Prioritize bought slots, never refund a purchase or reopen a spent slot.
 const keep=new Set(),seen=new Set();
 for(const sold of [true,false])for(const p of stock){
  if(!!p.sold!==sold||seen.has(p.kind))continue;
  seen.add(p.kind);keep.add(p)
 }
 const retained=stock.filter(p=>keep.has(p));
 const replacements=makePacks(Math.max(stock.length,packSlots())-retained.length,retained);
 const shelf=stock.map(p=>{
  if(keep.has(p))return p;
  const next=replacements.shift();
  if(next&&p.sold)next.sold=true;
  return next
 }).filter(Boolean);
 return shelf.concat(replacements)
}
