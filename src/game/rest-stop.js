function charmPrice(item,regular=false){const n=Math.max(0,pool[item.id].cost+shopTax()-perkAmount('wholesale')-Number(!!heldOffer(item)));return regular?n:shopPrice(item,n)}
function reservePanel(item){
 if(overhaul(item.id))return '';
 if(item.sold||has(item.id))return '';
 if(trip?.endlessRoad&&!item.held)return '';
 if(item.held)return '<p class="bookNote">Deposit applied · Last chance this stop</p>';
 if(heldOffer(item))return '<p class="bookNote">Reserved · $1 paid. Buy now or next stop.</p>';
 if(charmPrice(item)<=1)return '';
 return '<button id="reserveCharm" class="key" '+(!canAfford(1)?'disabled':'')+'>Reserve for $1</button><small>'+(stage===2&&depth===3?'Next stop is in Endless. ':'')+'Pay $1 less at the next stop. Deposit expires if you pass.</small>'
}
function bookCharm(item){
 if(!trip||trip.endlessRoad||phase!=='shop'||!inventory.includes(item)||heldOffer(item)||charmPrice(item)<=1||item.sold||has(item.id)||overhaul(item.id)||!canAfford(1))return;
 (trip.bookings??=[]).push(pool[item.id].id);closeSheet();spend(1,pool[item.id][0]+' reserved for the next Rest Stop.');savePoint()
}

function stockShop(featured=null){
 packStock=makePacks();
 delete trip.saleUsed;
 // A deposit holds its own slot through this stop. Refund unavailable Mods individually.
 const held=[];
 for(const key of trip.bookings||[]){
  const id=pool.findIndex(c=>c.id===key);
  if(id>=0&&offerMod(id)&&availableItem(pool[id])&&modEligible(id,modOfferContext()))held.push({id,held:true});
  else coins++
 }
 const vacancies=Math.max(0,(hasMod('showroom')?3:2)-held.length);
 inventory=vacancies?held.concat(rollCharms(featured).slice(0,vacancies)):held;
 delete trip.bookings
 playStats.offers(inventory);duplicateOffer(inventory);
 extraEdit=riding('Trash')?{...editOffer('rescue'),free:true,limit:1,name:'Free rescue',desc:'Send one animal to the sanctuary.'}:null;
}
function enterShop(){
 if(trip.lap&&!trip.endlessRoad)prepareEndless();
 pendingPick=null;
 if(trip.doubleReward){
  delete trip.doubleReward;if(room?.boss)trip.extraDrafts=(trip.extraDrafts||0)+1;
  if(room?.boss){
   const more=pickParts();
   if(more.length)trip.partChoices=more
  }else if(room){
   if(room.edit===9)coins+=extraPrize;
   else pendingPick=rewardPick(room.edit)
  }
  if(trip.partChoices||pendingPick){
   savePoint();queueMicrotask(()=>{if(phase==='done'&&!modal.open)collectReward(room.edit)});return
  }
 }
 trip.scrapped=false;trip.purchases=0;delete trip.lastPack;
 trip.giftTrain=Array.from({length:trip.freeTraining||0},()=>stockEdit()).filter(Boolean);
 trip.freeTraining=0;
 if(trip.shipments?.length){(trip.bonusPacks??=[]).push(...trip.shipments);delete trip.shipments}
 if(trip.nextSale){trip.blackFriday=trip.nextSale;delete trip.nextSale}
 phase='shop';turn=0;$('#route').hidden=true;delete trip.paintUsed;delete trip.paintOffer;trip.freeRolls=freeRerolls();rerollCost=firstRoll();scheduleMusic();wakeUI();
 $('#track').hidden=$('#right').hidden=true;
 $('#utils').before($('#powers'));
 $('#shop').hidden=false;
 stockShop(room?.featured);$('#shop').scrollTop=$('#trinkets').scrollTop=0;
 renderShop('');
 showLastShopNotice();
 queueMicrotask(()=>{if(phase==='shop'&&!modal.open&&!pendingPick)bonusFlow()});
 // Reward callbacks may open a deck result immediately after entering the shop.
 queueMicrotask(()=>{if(phase==='shop'&&!modal.open)teachShop()})
}
function priceTag(n){return '<span class="gold">$'+n+'</span>'}
// A sale or swap can remove the last breakable or shield source after the shop rolled.
function refreshConditionalOffers(){
 for(const item of inventory.slice()){
  if(item.sold||![95,109].includes(pool[item.id]?.work)||modEligible(item.id,modOfferContext()))continue;
  if(heldOffer(item)){
   coins++;
   trip.bookings=(trip.bookings||[]).filter(key=>key!==pool[item.id].id)
  }
  const fresh=rollCharms(null,inventory).find(o=>!inventory.some(other=>other.id===o.id));
  inventory.splice(inventory.indexOf(item),1,...(fresh?[fresh]:[]))
 }
}
function renderShop(message){
 refreshConditionalOffers();
 const last=!!trip.endlessRoad;
 if($('#shop').classList.contains('finalStop')!==last){
  $('#shop').classList.toggle('finalStop',last);
  $('#shop .storeHead h2').innerHTML=px(last?'FINAL REST STOP':'REST STOP',true);
  $('#scout').textContent=last?'Endless rules':'Scout routes';
  $('#leave').innerHTML=px(last?'FACE ENTROPY':'NEXT ROUTE',true)
 }
 if(last&&!message)message='Last chance to spend your cash';
 queueSave();
 stockSale();
 updateLeft();shopPacks();freshPaint();freeTraining();freeRescue();
 paintCash($('#wallet'),coins);
 const offer=(item,i)=>{
  const fit=heldOffer(item)&&!item.sold?charmStat('save',item.held?'Held · $1 off':'Reserved','','booked'):charmFit(item.id);
  return '<div class="offer jewelOffer tier'+charmTier(item.id)+(item.sold?' sold':'')+'"><button class="charm" data-charm-info="'+i+'" aria-haspopup="dialog">'+tile(item.id,null,null,fit)+shelfTag('charm',item)+'</button></div>'
 };
 $('#trinkets').innerHTML=inventory.map(offer).join('')||'<div class="emptyCharms">No Mods available</div>';
 all('[data-charm-info]').forEach((el,i)=>el.onclick=()=>inspectOffer('charm',inventory[i]));
 $('#reroll').title='Refresh unreserved Mods. Packs stay put. Each paid reroll adds $'+prices.rerollStep+' to the price at this Rest Stop.';
 const rollPrice=salePrice(rerollCost);
 $('#reroll').setAttribute('aria-label','Reroll for $'+rollPrice+'. '+$('#reroll').title);
 $('#reroll').innerHTML=serviceGlyph()+'Reroll '+(rollPrice?priceTag(rollPrice):'<span class="mint">FREE</span>');
 $('#reroll').disabled=!canAfford(salePrice(rerollCost))||!canRefreshMods();


 $('#receipt').textContent=message||[trip.blackFriday?'Black Friday · '+trip.blackFriday+'% off':'',trip.coupon?'Next pack −$'+trip.coupon:''].filter(Boolean).join(' · ')||(freePack()?'Frequent Flyer · Free pack':hasMod('frequent')?'Free pack after '+(partValues.frequent-(trip.packCounter||0))+' more':'')
}
function spend(cost,message,sound='buy'){
 if(trip)trip.spent+=cost;
 coins-=cost;shopSound(sound);
 renderShop(message)
}
function canSwapMod(id,slot){
 return !fixedMod(charms[slot])&&fitsMod(id,charms.filter((_,i)=>i!==slot))
}
function takeCharm(id,accept,skip=closeSheet,chosen=null,owner=pool[id]){
 if(overhaul(id))return skip();
 if(pool[id].work===5)return sidecarPick(()=>{(career.found??={})['c'+pool[id].id]=1;accept()},skip);
 chosen??=owner.favorite;
 if(pool[id].styleKey==='obsess'&&!chosen){
  return speciesPicker(pool[id][0],sampleSpecies(owner,speciesList(collection),'favorite'),'All colors count toward this Mod’s permanent Frenzy bonus.',c=>{owner.favorite=c;queueSave();closeSheet();takeCharm(id,accept,skip,c,owner)},skip)
 }
 const equipped=()=>{equipWork(id);purchaseEffect(id);if(chosen){if(growth.favorite!==chosen.species)growth.obsess=0;growth.favorite=chosen.species;growth.favoriteName=chosen.name}accept()};
 if(fitsMod(id)){installMod(id);equipped();return}
 const current=charms.slice();
 const choices=current.map((n,i)=>{
  const allowed=canSwapMod(id,i);
  const label=allowed?'Sell +$'+sellValue(n):fixedMod(n)?'Fixed':'Slot needed';
  const payout='<b class="swapPayout">'+label+'</b>';
  const warning=allowed&&capsuleReady(n)?'<strong class="swapWarning">No spare slot for a copy.</strong>':'';
  return '<button class="charm well tier'+charmTier(n)+'" data-replace="'+i+'" '+(allowed?'':'disabled')+'>'+tile(n,null,null,warning+charmImpact(n))+payout+'</button>'
 }).join('');
 sheet('<div class="charmSwap"><h2>'+px('SWAP MODS',true)+'</h2><div class="charm well incoming tier'+charmTier(id)+'">'+tile(id,null,null,charmFit(id))+'</div><p>Choose a Mod to sell and replace.</p>'+choices+'<button class="key" id="keep">Cancel</button></div>',true);
 bindSkip($('#keep'),skip);
 all('[data-replace]').forEach(el=>{el.onclick=()=>{
  const slot=+el.dataset.replace,prev=current[slot];
  if(!el.isConnected||el.disabled||charms[slot]!==prev||!canSwapMod(id,slot))return;
  el.disabled=true;
  const seats=modSeats(),price=sellInstalledMod(slot,id);
  charms.splice(slot,0,id);trip.modSeats=seats;
  closeSheet();equipped();perkNotice('Sold '+pool[prev][0]+' · +$'+price)
 }})
}
function canRefreshMods(){return inventory.some(o=>o.sold||!heldOffer(o))}
$('#reroll').onclick=()=>{
 clearLesson();
 if(phase!=='shop'||modal.open||pendingPick||!canRefreshMods()||!canAfford(salePrice(rerollCost)))return;
 const cost=salePrice(rerollCost);
 const held=inventory.filter(o=>!o.sold&&heldOffer(o));
 const fresh=rollCharms(null,inventory).filter(o=>!held.some(h=>h.id===o.id)).slice(0,(hasMod('showroom')?3:2)-held.length);
 inventory=held.concat(fresh);
 playStats.offers(fresh);duplicateOffer(fresh);
 if(!rerollCost&&prices.reroll){
  trip.freeRolls=Math.max(0,(trip.freeRolls??1)-1);
  rerollCost=trip.freeRolls?0:prices.reroll
 }else rerollCost+=prices.rerollStep;
 if(cost>0){bankWork(3);trip.paidRerolls=(trip.paidRerolls||0)+1}
 spend(cost,'Next reroll costs $'+salePrice(rerollCost)+'.','reroll');
 $('#trinkets').scrollTop=0;
 if(!reduced())all('#charmShelf .offer').forEach((el,i)=>el.animate([{transform:'translateY(-7px) scale(.94)',opacity:.45},{}],{duration:210,delay:i*55,fill:'backwards'}))
};
$('#leave').onclick=()=>{if(phase==='shop'&&!modal.open&&!pendingPick){flick();leaveForRoute()}};
$('#scout').onclick=()=>{flick();if(trip?.endlessRoad)return explainEndless();nextRooms(true)};

// The same labels and card markings follow an animal through every inspection view.
function familyMark(type){
 if(type<0)return svg('0 0 16 16',familyArt[type],'class="familyMark" shape-rendering="crispEdges" aria-hidden="true"');
 if(!document.getElementById('familySymbols')){
  document.body.insertAdjacentHTML('beforeend',svg('0 0 16 16','<defs>'+familyArt.map((art,i)=>'<g id="familyMark'+i+'">'+art+'</g>').join('')+'</defs>','id="familySymbols" width="0" height="0" aria-hidden="true" style="position:absolute;top:0;left:0;width:0;height:0;overflow:hidden;pointer-events:none"'));
 }
 return svg('0 0 16 16','<use href="#familyMark'+type+'"/>','class="familyMark" shape-rendering="crispEdges" aria-hidden="true"')
}
function deckMark(){
 return svg('0 0 18 18','<path fill="currentColor" d="M1 4h2v11h10v2H1zm4-3h12v12H5z"/><path fill="#142238" d="M8 4h6v2H8zm0 4h4v2H8z"/>','class="deckMark" aria-hidden="true"')
}
function colorLabel(s){
 return '<span class="colorLabel" style="--paint:'+light[s]+';--fill:'+colors[s]+'"><i aria-hidden="true"></i>'+names[s]+'</span>'
}
function familyLabel(type){
 return '<span class="familyLabel">'+familyMark(type)+typeName(type)+'</span>'
}
function moveLabel(base){
 const star=svg('0 0 20 20','<path fill="#ffac30" d="M10 1l3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z"/><path fill="#ffdf64" d="M10 0l3 6 7 1-5 5 1 5-6-3-6 3 1-5-5-5 7-1Z"/><path fill="#fff9cb" d="M10 1l1 6-8 1 5-2Z"/>','aria-hidden="true"');
 return '<span class="moveLabel">'+star+'<b>'+base+'</b> Power</span>'
}
function animalStats(c,from){
 const change=from!=null&&from!==c.s?'<span class="oldShade" aria-label="'+names[from]+'" style="--old:'+light[from]+';--oldFill:'+colors[from]+'">'+colorLabel(from)+'</span><span class="paintArrow" aria-label="to">→</span>':'';
 return '<span class="animalStats">'+(change?'<span class="paintChange">'+change+colorLabel(c.s)+'</span>':colorLabel(c.s))+familyLabel(c.type)+'</span>'
}
function animalPowers(c){
 const trait=traitOf(c);
 const row=(art,ink,name,desc)=>'<span class="animalPower" style="--power:'+ink+'">'+art+'<span><b>'+tripText(name)+'</b> '+tripText(desc)+'</span></span>';
 let text='';
 if(c.form==='Zombie'&&c.origin)text+=row(markers.combo('colorMove'),light[2],'Zombie Horde',infectionOrigin(c));
 if(isChild(c))text+=row(familyMark(HUMAN),light[WHITE],"Harambe's Revenge",childOrigin(c));
 for(const trait of prints(c))text+=row(markers.gem(trait),trait.ink,trait.name,c.roadWild&&trait.key==='wild'?'Paint Thinner · Wild for this hand only. Matches neighboring colors.':trait.desc);
 if(!isBasic(c)){
  if(c.text&&c.text!=='No extra ability.')text+=row(familyMark(c.type),habitats[c.type][0],'Ability',c.text);
  if(c.bonus&&c.bonus!=='No color bonus.')text+=row(markers.combo('colorMove'),light[c.s],names[c.s]+' bonus',c.bonus)
 }
 return text?'<span class="animalPowers">'+text+'</span>':''
}

