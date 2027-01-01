function partSetting(key,name,label,base,max,min=1){
 const value=setting('part.'+key,'parts',name,label,base,min,max);
 partValues[key]=value;
 return value
}
const rideParts={};
function ridePart(key,name,icon,ink,describe){
 const number=(label,base,max,suffix='',min=1)=>partSetting(key+suffix,name,label,base,max,min);
 rideParts[key]=[name,describe(number),icon,ink]
}
ridePart('storage','Extra Storage','plus','#7ef4cc',num=>{
 const n=num('Extra mod slots',1,3);
 return 'Equip '+n+' extra mod'+(n===1?'':'s')+'.'
});
ridePart('battery','Spare Battery','swap','#ffdd75',num=>{
 const n=num('Extra redraws per route',1,20);
 return 'Start each route with '+n+' extra redraw'+(n===1?'':'s')+'.'
});
ridePart('market','Black Market','star','#e5a7ff',num=>{
 // One adjustable weight keeps Silver and Gold at 100% together.
 const gold=num('Gold packs (%) · remaining packs are Silver',30,100,'.gold',0);
 return 'No Bronze packs at Rest Stops. '+(100-gold)+'% Silver, '+gold+'% Gold.'
});
ridePart('dealer','Negotiator','shop','#8cd1ff',num=>{
 const n=num('Free rerolls per Rest Stop',1,20);
 return n===1?'Your first reroll at each Rest Stop is free.':'Your first '+n+' rerolls at each Rest Stop are free.'
});
ridePart('cargo','Cargo Rack','card','#ff9b85',num=>{
 const n=num('Extra choices per pack',1,3);
 return 'See '+n+' extra choice'+(n===1?'':'s')+' per pack when available. Keep one.'
});
ridePart('tools','Mechanic','settings','#81ebf4',num=>{
 const n=num('Extra cards shown in Training',4,99);
 return 'See '+n+' more eligible card'+(n===1?'':'s')+' during Training.'
});
ridePart('reserve','Emergency Reserve','save','#ffd080',num=>{
 const chance=num('Payout chance (%)',50,100,'.chance'),gold=num('Cash awarded',1,99,'.coins');
 return 'Win with a redraw left for a '+chance+'% chance to earn an extra $'+gold+'.'
});
function marketOdds(){
 if(!hasMod('market'))return [60,30,10];
 const gold=partValues['market.gold'];
 return [0,100-gold,gold]
}
// A run gets one opening pick and one pick after each of the first two bosses.
// Keys are stable across saves. The library reads eligibility from the same sets.
const openingPerks=new Set(['battery','dealer','cargo','tools','reserve','head','tank','cash','loyal','wholesale','window','showroom','salvage','early','detour','haven']);
function perkPool(key){return key==='cash'?'Start only':openingPerks.has(key)?'Start or boss':'Boss only'}
ridePart('head','Head Start','perk_head','#6de0ff',num=>'Start '+num('Start position (%)',10,15)+'% of the way down each route.');
ridePart('tank','Full Tank','perk_tank','#ffae65',num=>'Start each route with +'+num('Frenzy segments',1,10)+' on the Frenzy bar.');
ridePart('cash','Deep Pockets','perk_cash','#76f2bf',num=>'Start with an extra $'+num('Starting cash',10,99)+'.');
ridePart('loyal','Loyalty Card','perk_loyal','#8ee1ff',num=>'Pay $'+num('Pack discount',1,20)+' less for every pack.');
ridePart('wholesale','Wholesale','perk_wholesale','#acb7ff',num=>'Pay $'+num('Mod discount',1,20)+' less for every Mod.');
ridePart('frequent','Frequent Flyer','perk_frequent','#ffe475',num=>{
 const n=num('Paid packs per free pack',2,10);
 return 'Buy '+n+' pack'+(n===1?'':'s')+' across any Rest Stops. Your next pack is free.'
});
ridePart('window','Window Shopping','perk_window','#7ef2cd',()=> 'Each Rest Stop offers an extra pack.');
ridePart('showroom','Showroom','perk_showroom','#b6a8ff',()=> 'Each Rest Stop offers an extra Mod, including on rerolls.');
ridePart('salvage','Salvage Yard','perk_salvage','#ffc276',()=> 'Sell purchased Mods for the full amount you paid.');
ridePart('school','Driving School','perk_school','#ffdc6a',num=>{
 const n=num('Extra animals',1,5);
 return 'All Training upgrades affect '+n+' additional animal'+(n===1?'':'s')+'.'
});
ridePart('magnet','Animal Magnet','perk_magnet','#ff9cbb',()=> 'At least one animal in every Animal Pack comes with an Imprint.');
ridePart('early','Early Bird','perk_early','#ffdc68',()=> 'Draw one of your highest-star animals in every opening hand.');
ridePart('assist','Roadside Assistance','perk_assist','#8ff4c5',()=> 'After each boss, carry a shield until it blocks a catch. Includes this boss.');
ridePart('supply','Supply Chain','perk_supply','#62e7ba',num=>{
 const n=num('Extra Supply Drops per route',2,5);
 return 'Add '+n+' extra Supply Drop'+(n===1?'':'s')+' to each route.'
});
ridePart('detour','Detour','perk_detour','#ffab77',()=> 'Skip the first Roadblock and block the first enemy debuff on each route.');
ridePart('fast','Fast Learner','perk_fast','#ffdc74',num=>'Increase each permanent streak upgrade by +'+num('Extra levels',1,10)+'.');
ridePart('double','Double Charge','perk_double','#ffe874',num=>'The first time you activate Nitrous each route, there’s a '+num('Recharge chance (%)',50,100,'',0)+'% chance it recharges next turn.');
ridePart('vip','VIP Pass','perk_vip','#f6a4ff',()=> 'Choose from three rewards after each regular route, including the reward you chose.');
ridePart('paint','Fresh Paint','perk_paint','#ff91bb',()=> 'Permanently recolor one animal for free at every Rest Stop.');
ridePart('haven','Safe Haven','perk_haven','#7bf9ca',num=>'Earn $'+num('Cash per rescue',2,50)+' per animal rescued from your deck before the finish.');
function perkAmount(k){return hasMod(k)?partValues[k]:0}
function perkPicks(){return riding('Monster')?2:1}
function picksAvailable(){return Math.min(perkPicks(),(3+(trip?.extraDrafts||0))*perkPicks()-(trip?.mods?.length||0))}
function pickParts(opening=false){
 if(picksAvailable()<=0)return [];
 const valid=Object.keys(rideParts).filter(k=>{
  if(!availableItem(rideParts[k])||hasMod(k)||(opening?!openingPerks.has(k):k==='cash'))return false;
  if(guided&&opening&&['early','head','tank'].includes(k))return false;
  if(trip.trial===0&&['battery','reserve'].includes(k))return false;
  if(k==='dealer'&&((riding('Tow')&&partValues.dealer===1)||!prices.reroll))return false;
  if(k==='magnet'&&!enhancements.some(availableItem))return false;
  if(k==='fast'&&!availableUpgrades().length)return false;
  if(k==='double'&&!ultimate&&!ultimates.some(availableItem))return false;
  if(k==='paint'&&!availableItem('paint'))return false;
  return true
 });
 return shuffle(valid).slice(0,3)
}
function perkNotice(text){
 const el=document.createElement('div');el.className='perkAlert';el.setAttribute('role','status');el.textContent=text;
 document.querySelector('.perkAlert')?.remove();document.body.append(el);
 if(!reduced())el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0',offset:.14},{opacity:1,offset:.83},{opacity:0}],{duration:2200});
 setTimeout(()=>el.remove(),2200)
}
function applyRoutePerks(){
 for(const map of stages)for(const r of map.rows.flat()){
  if(r.startedCourse||r.trainingCourse)continue;
  if(hasMod('supply')){
   // Older saves used true to record one additional stop.
   const added=Number(r.bonusSupply||0),target=partValues.supply;
   if(added<target){
    const options=liveSupplies();
    if(options.length){
     for(let n=added;n<target;n++)r.roadblocks.push(nextMapSupply(options,r.roadblocks));
     r.bonusSupply=target
    }
   }
  }
  if(hasMod('detour')){
   const i=r.roadblocks.findIndex(x=>x.bad);
   if(i>=0&&!r.roadblocks[i].bypassed)r.roadblocks[i]={...r.roadblocks[i],bypassed:true,desc:'Detour skips this Roadblock.'}
  }
 }
}
const retiredPerks={second:'battery',genes:'magnet',selective:'cargo',scout:'detour',lucky:'market'};
function migratePerks(){
 const owned=trip.mods||[],assigned=new Set(owned.filter(k=>rideParts[k]));
 const valid=k=>!!rideParts[k]&&!assigned.has(k)&&availableItem(rideParts[k])&&!(trip.trial===0&&['battery','reserve'].includes(k));
 trip.mods=owned.flatMap(k=>{
  if(rideParts[k])return [k];
  const fallback=[retiredPerks[k],'window','salvage','head',...openingPerks].find(key=>key!=='cash'&&valid(key));
  if(!fallback)return [];
  assigned.add(fallback);return [fallback]
 });
 for(const opening of [true,false]){
  const key=opening?'startChoices':'partChoices',old=trip[key];
  if(!old?.some(k=>!rideParts[k]||assigned.has(k)))continue;
  const choices=old.filter(valid);
  for(const k of pickParts(opening))if(choices.length<3&&!choices.includes(k))choices.push(k);
  if(choices.length)trip[key]=choices;else delete trip[key];
  if(!choices.includes(trip.firstPerk))delete trip.firstPerk
 }
 if(hasMod('supply')||hasMod('detour'))applyRoutePerks()
}
function presentStart(){
 if(trip.startChoices?.length)return garageReward(true);
 if(trip.gifts?.length)showGifts()
}
function garageReward(opening=false,priorTip=null){
 const options=opening?trip.startChoices:trip.partChoices;
 const two=picksAvailable()>=2&&options.length>=2;
 const first=two&&options.includes(trip.firstPerk)?trip.firstPerk:null;
 const tag=opening?(two?'STARTING PERKS':'STARTING PERK'):'REGION '+stage+' CLEARED';
 const title=two?(first?'Choose 1 more Perk':'Choose 2 Perks'):'Choose a Perk';
 const note='Permanent for this run';
 sheet('<section class="engineBay perkPicker"><small>★ '+tag+' ★</small><h2 aria-live="polite">'+title+'</h2><p>'+note+'</p><div>'+options.map(key=>{
  const [name,desc,icon,ink]=rideParts[key],chosen=key===first;
  return '<button data-install="'+key+'" style="--part:'+ink+'"'+(chosen?' class="perkTaken" disabled':'')+'><i>'+fieldIcon(icon)+'</i><strong>'+name+'</strong><span>'+desc+'</span><b>'+(chosen?'✓ Selected':'Choose ›')+'</b></button>'
 }).join('')+'</div></section>',true);
 addRunLinks();
 if(opening){
  if(first&&priorTip) $('.perkPicker>p').after(priorTip);
  else if(!first)contextNote('perkTip',$('.perkPicker>p'),true);
 }
 all('[data-install]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.install;
  if(!trip||(opening?trip.startChoices:trip.partChoices)!==options||!options.includes(key)||hasMod(key)||key===first||!b.isConnected)return;
  // Keep the same offers and persist the first selection until both are committed.
  if(two&&!first){
   trip.firstPerk=key;flick();savePoint();garageReward(opening,$('.perkPicker .contextNote'));return
  }
  const picks=first?[first,key]:[key];
  (trip.mods??=[]).push(...picks);
  delete trip.firstPerk;delete trip.startChoices;delete trip.partChoices;
  if(picks.includes('cash'))coins+=partValues.cash;
  if(picks.includes('assist'))trip.assistShield=true;
  applyRoutePerks();setRideRules();closeSheet();
  if(opening){updateLeft();renderRooms();presentStart();if(!modal.open)contextNote('routeTip',$('#routeInfo'),true)}
  else {enterShop();if(phase==='shop')renderShop(picks.map(k=>rideParts[k][0]).join(' + ')+' added')}
  savePoint()
 })
}

function modNotes(){
 return (trip?.mods||[]).map(k=>{
 const [name,desc,icon,ink]=rideParts[k];return fieldLine(icon,name,desc,ink)
 }).join('')
}

function heldOffer(item){return !!item.held||!!trip?.bookings?.includes(pool[item.id].id)}
