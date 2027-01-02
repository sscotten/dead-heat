// Keep inventory dense for saves, prices and capacity. Only the rack stores empty spaces.
// Seats correspond to physical inventory entries, including duplicate Mods.
const isPositionMod=id=>[110,111,112,113].includes(pool[id]?.work);
const isCopier=id=>[110,111].includes(pool[id]?.work);
function modSeats(){
 const seats=trip?.modSeats,limit=totalSlots();
 if(Array.isArray(seats)&&seats.length===charms.length&&seats.every((x,i)=>Number.isInteger(x)&&x>=0&&x<limit&&(!i||x>seats[i-1])))return seats.slice();
 return charms.map((id,i)=>pool[id].work===113&&i===charms.length-1?Math.max(i,limit-1):i)
}
function modRack(){
 const rack=Array(totalSlots()).fill(null);
 modSeats().forEach((seat,i)=>rack[seat]=i);
 return rack
}
function openModSeat(id){
 const rack=modRack(),limit=totalSlots([...charms,id]);
 if(pool[id].work===113&&rack[limit-1]==null)return limit-1;
 const gap=rack.indexOf(null);
 return gap<0?rack.length:gap
}
function installMod(id){
 const seats=modSeats(),seat=openModSeat(id);
 const i=seats.filter(x=>x<seat).length;
 seats.splice(i,0,seat);charms.splice(i,0,id);trip.modSeats=seats
}
function removeModAt(i){
 const seats=modSeats();seats.splice(i,1);
 const [id]=charms.splice(i,1);
 if(charms.some(isPositionMod))trip.modSeats=seats;else delete trip.modSeats;
 return id
}
function moveModTo(i,to){
 const rack=modRack(),from=rack.indexOf(i);
 if(from<0||to<0||to>=rack.length||to===from)return i;
 [rack[from],rack[to]]=[rack[to],rack[from]];
 const order=rack.filter(j=>j!=null);
 trip.modSeats=rack.flatMap((j,x)=>j==null?[]:[x]);
 charms=order.map(j=>charms[j]);
 return order.indexOf(i)
}
// Follow links to the actual source slot. A loop, empty neighbor or self-copy
// has no effect. A copied positional bonus still checks its original neighbors.
function modLink(i,rack){
 const visited=new Set();
 while(isCopier(charms[i])){
  if(visited.has(i))return null;
  visited.add(i);
  i=pool[charms[i]].work===110?rack[rack.indexOf(i)+1]:0;
  if(i==null)return null
 }
 return i
}
function mountedAt(i,rack){
 const seat=rack.indexOf(i),key=pool[charms[i]].work;
 if(key===112)return [rack[seat-1],rack[seat+1]].every(j=>j!=null&&charmTier(charms[j])===0);
 return key===113&&seat>0&&seat===rack.length-1&&rack[seat-1]==null
}
function positionBonus(i){
 const rack=modRack(),id=charms[i],k=pool[id].work;
 if(isCopier(id)){
  const j=modLink(i,rack),target=charms[j];
  if(j==null)return {mark:'',label:k===111&&i===0?'Move off the left edge':rack[rack.indexOf(i)+1]==null&&k===110?'No Mod to the right':'Copy loop · inactive'};
  if(!canRepeatMod(target))return {mark:'',label:pool[target][0]+' · cannot stack'};
  if(isPositionMod(target)&&!mountedAt(j,rack))return {mark:'',label:pool[target][0]+' · inactive'};
  return {mark:'×2',label:(k===110?'Copying: ':'Doubling: ')+pool[target][0],target}
 }
 const on=mountedAt(i,rack);
 return {mark:on?'×'+wv(k):'',label:on?'×'+wv(k)+' Overdrive active':k===112?'Needs two Common neighbors':rack.at(-1)!==i?'Move to the last slot':'Leave the slot to the left empty'}
}
// One-time transactions and on/off rules have no additional instance to score.
function canRepeatMod(id){
 const t=pool[id];
 return ![5,20,27,28,37,38,55,60,62,67,73,75,76,80,90,105,108].includes(t.work)&&
  !['paint','wings','copy','peek','signal','spare'].includes(t.styleKey)&&![100,106].includes(t.rule)
}
function modEffects(){
 if(!charms.some(isCopier))return charms;
 const rack=modRack(),out=[];
 for(const [i,id] of charms.entries()){
  if(!isCopier(id)){out.push(id);continue}
  const j=modLink(i,rack);
  if(j!=null&&canRepeatMod(charms[j]))out.push(charms[j])
 }
 return out
}
function totalSlots(list=charms){
 return charmLimit+joyrideCount(list)+Number(list.some(i=>pool[i].work===73)&&list.some(i=>charmTier(i)===0))
}
function borrowedMod(id){return trip?.loans?.some(l=>l.joyride&&l.key===pool[id].id)}
function joyrideCount(list){return list.filter(borrowedMod).length}
function modCount(list=charms){const extra=joyrideCount(list);return (list.length-extra)+'/'+(totalSlots(list)-extra)}
function freeSlots(list=charms){return Math.max(0,totalSlots(list)-list.length)}
function fitsMod(id,list=charms){return list.length<totalSlots([...list,id])}
function offerMod(id){if(overhaul(id))return !overhaulBlock();return (!has(id)||work(75))&&(pool[id].work!==5||charms.some(n=>!purchaseOnly(n))&&freeSlots()>0)}
function sellingBonus(id){return trip?.polish?.[pool[id].id]||0}
function raisePrice(id,n){
 const values=trip.polish??={},k=pool[id].id;
 values[k]=(values[k]||0)+n
}
function forgetWork(id){
 if(has(id))return;
 const item=pool[id];
 if(trip.paidMods)delete trip.paidMods[item.id];
 if(trip.polish)delete trip.polish[item.id];
 if(item.work)delete growth[item.styleKey]
}
function fixedMod(id){return pool[id]?.work===107}
// Preserve live route references (including the Mixer's use counts) without
// mutating the card templates that the starter deck may share.
function weldDeck(id,n,boss){
 const run=trip,before=collection,upgrades=new Map();
 collection=before.map(c=>{
  const upgraded=withStars(c,n);upgrades.set(c,upgraded);return upgraded
 });
 if(boss)for(const card of sides[0].mixerPlays?.keys()||[]){
  if(upgrades.has(card.origin))card.origin=upgrades.get(card.origin)
 }
 if(hydrating||!before.length||document.body?.nodeType!==1)return;
 // Show actual cards, preferring different colors and animals, without rolling RNG.
 const sample=[];
 for(const key of ['both','species','s',null]){
  for(const card of before){
   if(sample.length===4)break;
   if(!sample.includes(card)&&(!key||!sample.some(old=>key==='both'?old.s===card.s||old.species===card.species:old[key]===card[key])))sample.push(card)
  }
 }
 queueMicrotask(()=>{if(run===trip)showWeld(id,n,boss,before.length,sample)})
}
function showWeld(id,n,boss,count,sample){
 const quiet=reduced(),ms=standardMs(2400,1750),scale=ms/2400;
 const layer=document.createElement('div');
 layer.id='weldBurst';layer.setAttribute('role','status');
 layer.innerHTML='<div class="weldPlate"><div class="weldCap">'+(boss?'BOSS DEFEATED':'MOD INSTALLED')+'</div>'+
  '<div class="weldTitle">'+tileArt(id)+'<strong>'+pool[id][0]+'</strong></div>'+
  '<div class="weldRow">'+sample.map(c=>'<div class="weldSlot">'+face(c)+'</div>').join('')+'</div>'+
  '<div class="weldReward">+'+n+'★ <b>to all '+count+' animals</b></div><div class="weldTag">PERMANENT UPGRADE</div></div>';
 const host=modal.open?modal:document.body;
 if(layer.showPopover)layer.popover='manual';
 host.append(layer);layer.showPopover?.();
 const remove=()=>{layer.remove();host.removeEventListener('close',remove)};
 host.addEventListener('close',remove,{once:true});
 layer.onclick=e=>{e.stopPropagation();remove()};
 setTimeout(remove,ms);
 const plate=layer.firstChild,slots=layer.querySelectorAll('.weldSlot');
 const later=(time,fn)=>setTimeout(()=>{if(layer.isConnected)fn()},scale*time);
 function animate(el,frames,time,delay=0){
  if(!quiet)el.animate(frames,{duration:scale*time,delay:scale*delay,easing:'ease-out',fill:'both'})
 }
 animate(layer,[{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.9},{opacity:0}],2400);
 animate(plate,[{transform:'translateY(6%) scale(.78)'},{transform:'scale(1.035)',offset:.69},{transform:'none'}],345);
 animate(plate.querySelector('.weldReward'),[{opacity:0,scale:.72},{opacity:1,scale:1.14,offset:.55},{opacity:1,scale:1}],330,1050);
 animate(plate.querySelector('.weldTag'),[{opacity:0},{opacity:1}],180,1200);
 slots.forEach((slot,i)=>{
  animate(slot,[{translate:'0 28%',opacity:0},{translate:'0 0',opacity:1}],195,120+i*55);
  const impact=620+i*145;
  if(!quiet)later(impact-265,()=>{
   const star=document.createElement('span');star.className='weldStar';star.textContent='★';slot.append(star);
   animate(star,[{transform:'translate('+((slots.length-1)/2-i)*110+'%,-210%) scale(.25) rotate(-95deg)',opacity:0},
    {opacity:1,offset:.21},{transform:'translate(0,0) scale(1.18)',opacity:1}],265)
  });
  later(quiet?0:impact,()=>{
   slot.innerHTML=face(withStars(sample[i],n));
   slot.classList.add('weldHot');
   if(quiet)return;
   tone(490+i*145,.18,0,'triangle',.072);
   tone(120-i*8,.095,0,'sine',.11);
   animate(slot.firstChild,[{scale:.88},{scale:1.12,offset:.36},{scale:1}],355);
   if(!assist.flash)for(let j=0;j<10;j++){
    const spark=document.createElement('i'),a=j*Math.PI/5,r=j%2?7:11;
    slot.append(spark);
    animate(spark,[{opacity:1,transform:'scale(.25)'},{opacity:1,offset:.35},
     {opacity:0,transform:'translate('+Math.cos(a)*r+'cqw,'+Math.sin(a)*r+'cqw) rotate(110deg)'}],420)
   }
  })
 });
 later(quiet?0:1100,()=>{starChime();if(!quiet)animate(plate,[{scale:1},{scale:1.035,offset:.26},{scale:1}],320)})
}

function purchaseEffect(id){
 const k=pool[id].work;
 if(k===107)weldDeck(id,wv(k),false);
 if(k===55){
  trip.hunterPaid=collection.filter(c=>c.base>=5).length*wv(k);
  coins+=trip.hunterPaid;modGain(id,'Deck bounty','5★+ animals','+$'+trip.hunterPaid)
 }
}
function endLoan(id){
 const index=trip?.loans?.findIndex(t=>t.key===pool[id]?.id)??-1;
 if(index>=0)trip.loans.splice(index,1)
}
function purchaseOnly(id){return fixedMod(id)||pool[id]?.work===55}
function equipWork(id){
 if(trip)(career.found??={})['c'+pool[id].id]=1;
 if(pool[id]?.work===74&&phase==='play')return;
 setRideRules()
}
function breakWork(id){
 if(fixedMod(id)||id==null||!has(id))return;
 const borrowed=borrowedMod(id);endLoan(id);
 if(work(109)){const n=workStat(109);bankWork(109);modGain(workId(109),'Overdrive','×'+(1+n),'×'+(1+workStat(109)))}
 if(!borrowed&&work(80)&&!trip.repaired&&pool[id].work!==80){
  trip.repaired=true;trip.repair=pool[id].id
 }
 removeModAt(charms.indexOf(id));forgetWork(id);
 if(pool[id].work)perkNotice(pool[id][0]+' broke')
}
function capsuleReady(id){return pool[id].work===76&&workStat(76)>=2}
function sellInstalledMod(slot,incoming=null){
 const id=charms[slot],price=sellValue(id),isCapsule=capsuleReady(id);
 removeModAt(slot);
 endLoan(id);
 if(pool[id].work===90)trip.doubleNext=true;
 forgetWork(id);bankWork(78);
 // A replacement reserves the freed slot before Time Capsule checks for space.
 if(isCapsule&&incoming==null&&freeSlots()){
  const candidates=charms.filter(n=>!purchaseOnly(n));
  if(candidates.length){
   const copy=sample(candidates);installMod(copy);perkNotice('Time Capsule · '+pool[copy][0])
  }
 }
 coins+=price;playStats.run('sold',pool[id][0]);
 if(incoming==null)setRideRules();
 return price
}
function sidecarPick(accept,skip){
 if(!charms.length||!freeSlots())return skip();
 sheet('<div class="gearDesk"><h2>Sidecar · '+modCount()+'</h2><p>Choose a Mod to copy into the empty slot.</p><div class="slotStrip">'+charms.map((id,j)=>'<button class="key" data-copygear="'+j+'">'+tileArt(id)+'<small>'+pool[id][0]+'</small></button>').join('')+'</div><button id="keepGear" class="key">Back</button></div>',true);
 all('[data-copygear]').forEach((b,i)=>b.disabled=purchaseOnly(charms[i]));
 all('[data-copygear]').forEach((b,j)=>b.onclick=()=>{
   if(purchaseOnly(charms[j])||!freeSlots()||!b.isConnected)return;
   const copy=charms[j];installMod(copy);closeSheet();equipWork(copy);legendary(pool.findIndex(x=>x.work===5));accept()
 });
 bindSkip($('#keepGear'),skip)
}
function scrapWork(slot){
 const id=charms[slot],gain=sellValue(id)*wv(77);
 if(fixedMod(id))return;
 fieldPrompt('Scrap '+pool[id][0]+'?','Mod slots · '+modCount()+'<br>Destroy this Mod for +'+gain+' Power on Scrap Yard. You get no gold.','<button class="action" id="scrapYes">Scrap · +'+gain+' Power</button><button class="key" id="scrapNo">Cancel</button>','danger',true);
 $('#scrapNo').onclick=()=>manageCharms(slot);
 $('#scrapYes').onclick=()=>{
  if(trip.scrapped||id!==charms[slot])return;
  endLoan(id);removeModAt(slot);forgetWork(id);trip.scrapped=true;bankWork(77,gain);
  setRideRules();closeSheet();renderShop('Scrap Yard · +'+gain+' Power');savePoint()
 }
}
function canAfford(cost){return cost<=0||coins+wc(51)*wv(51)>=cost}
function clearance(item){return !!item?.clearance&&!item.sold&&phase==='shop'}
function salePrice(n){return Math.floor(n*(100-(trip?.blackFriday||0))/100)}
function shopPrice(item,regular){
 return salePrice(clearance(item)?Math.floor(regular*(100-item.clearance)/100):regular)
}
function stockSale(){
 if(!work(60)||trip.saleUsed||[...inventory,...packStock].some(o=>o.clearance))return;
 const eligible=[...packStock,...inventory].filter(o=>!o.sold&&offerState(o.kind==null?'charm':'pack',o).cost>0&&!offerState(o.kind==null?'charm':'pack',o).status);
 if(eligible.length)sample(eligible).clearance=wv(60)
}




function notePurchase(){trip.purchases=(trip.purchases||0)+1}
function installTraits(indices,key){
 const recycled=[];
 for(const i of indices){
  const old=collection[i].trait;
  if(old&&old!==key&&work(70)&&!work(108))recycled.push(old);
  collection[i]=printed(collection[i],key)
 }
 let count=indices.length;
 if(recycled.length){
  const targets=shuffle(collection.flatMap((c,i)=>c.trait?[]:[i]));
  for(const old of recycled)for(const i of targets.splice(0,wc(70)*wv(70))){
   collection[i]={...collection[i],trait:old};count++
  }
 }
 bankWork(104,count*wv(104))
}
function workWon(){
 const low=coins<=wv(64);
 if(low)for(let n=wc(64);n>0;n--)bonusPack(5,'On the House');

 if(work(56)){coins+=(wv(56)+workStat(56))*wc(56);if(room.boss)bankWork(56,wv(56,1))}
 if(work(59))coins+=levels.slice(0,5).filter(Boolean).length*wv(59)*wc(59);
 if(work(76))bankWork(76,1);

 if(work(52))raisePrice(workId(52),wv(52)*wc(52));
 if(work(53))for(const id of new Set(charms)){
  const n=wc(53)-Number(pool[id].work===53);
  if(n)raisePrice(id,n*wv(53))
 }
 for(const id of charms.slice())if(pool[id].work===83&&workRoll(83,wv(83,1)))breakWork(id);
 if(trip.hitch){(trip.loans??=[]).push({key:trip.hitch,left:1});delete trip.hitch}
 for(const loan of trip.loans||[]){
  if(--loan.left>0)continue;
  const i=charms.findIndex(id=>pool[id].id===loan.key);
  if(i>=0){const id=removeModAt(i);forgetWork(id)}
 }
 if(trip.loans)trip.loans=trip.loans.filter(t=>t.left>0);




 if(trip.repair){
  const id=pool.findIndex(c=>c.id===trip.repair);
  if(id>=0&&fitsMod(id)){installMod(id);perkNotice('Spare Parts · '+pool[id][0]+' restored')}
  delete trip.repair
 }
 if(trip.doubleNext){delete trip.doubleNext;trip.doubleReward=true}
 setRideRules()
}
function bonusPack(kind,source){(trip.bonusPacks??=[]).push({kind,source})}
function workOpened(){
 if(!pendingPick||pendingPick.workOpened)return;
 pendingPick.workOpened=true;bankWork(103);
 for(let n=wc(61);n>0;n--)if(workRoll(61)){trip.freeTraining=(trip.freeTraining||0)+1;perkNotice('Goodie Bag · Free Training next stop')}
 savePoint()
}
function skipWorkPack(){
 if(pendingPick?.workOpened&&!pendingPick.passed){
  pendingPick.passed=true;bankWork(6);if(work(6))perkNotice('Rain Check · +'+wv(6)+' Power')
 }
}
function bonusFlow(){
 if(!trip?.bonusPacks?.length||pendingPick&&!pendingPick.bonus)return false;
 const {kind,source,grade=0}=trip.bonusPacks[0];
 pendingPick??={kind,bonus:true,grade,offers:drawPack(kind,grade)};
 const next=()=>{
  closeSheet();trip.bonusPacks.shift();pendingPick=null;savePoint();
  if(!bonusFlow()){if(trip.leaving)leaveForRoute();else renderShop(source+' · Pack complete')}
 };
 if(pendingPick.workOpened)chooseOffer(kind,pendingPick.offers,next,source+' · '+packs[kind][0]+' Pack');
 else openPack(kind,grade,pendingPick.offers,next);
 return true
}
function leaveForRoute(){
 if(!trip.leaving){
  trip.leaving=true;
  if(!trip.purchases)bankWork(88);
  if(work(63)&&trip.lastPack!=null){for(let n=wc(63);n>0;n--)bonusPack(trip.lastPack,'Carbon Copy');legendary(workId(63))}
 }
 if(bonusFlow())return;
 delete trip.leaving;delete trip.lastPack;delete trip.blackFriday;if(trip.endlessRoad)return launchEndless();nextRooms();savePoint()
}
function freeTraining(){
 const b=$('#workTraining');b.hidden=!trip.giftTrain?.length;
 if(!b.hidden){
  b.textContent='Free Training ×'+trip.giftTrain.length;
  b.onclick=()=>{if(phase!=='shop'||pendingPick||modal.open)return;
   startService('training',trip.giftTrain[0])}
 }
}


const strategy=k=>charms.find(id=>pool[id]?.styleKey===k);
const ownsStyle=k=>strategy(k)!=null;
const growthRules={prune:[C.prune,'rescued'],shelter:[1,'added'],collector:[1,'new animals'],natural:[1,'bosses'],obsess:[C.obsess,'plays'],roller:[C.roller,'matches']};
let growth,seenAnimals,extraEdit;

function levelOf(key){return Math.floor((growth[key]||0)/growthRules[key][0])}
// Keep multiplier copy and the displayed factor tied to the same tuning keys as scoring.
function overdriveVerb(n){
 return n===2?'double your total Frenzy':n===3?'triple your total Frenzy':'multiply your total Frenzy by '+n
}
function overdriveMod(t){
 const count=matchCounts[t.id],key=t.styleKey;
 const factor=t.work?wv(t.work):key?C[key]:t.n;
 const apply=overdriveVerb(factor);
 let desc;
 switch(t.rule){
  case 102:desc='If the threat’s normal move could reach you before you play, '+apply+'.';break;
  case 108:desc='Play 3 different star values to '+apply+'.';break;
  case 117:desc='Play at least '+count+' copies of the same animal to '+apply+'.';break;
  case 118:desc='Play your entire hand in one color to '+apply+'.';break;
  case 'build-tiny':desc='Play at least '+count+' animals with 1★ to '+apply+'.';break;
  case 'build-chain':desc='Play 3 animals in rising star order to '+apply+'. They can be spaced apart.';break;
  case 'build-ecosystem':desc='Play 3 different colors and 3 different families to '+apply+'.';break;
  case 'build-desperate':desc='Play with no redraws left to '+apply+'.';break;
  case 'build-team':desc='Play at least '+count+' animals with Imprints to '+apply+'.';break;
  case 'build-natural':desc='Match a color, a family and an animal in the same hand to '+apply+'. Each boss win permanently raises this Mod’s multiplier by '+frenzyGains.natural+'.';break;
  case 'build-honk':desc='Ducks give +'+C.duck+' Frenzy. Play Duck, Duck, Goose in a row to '+apply+'. Carries across hands.';break;
  case 'work-112':desc='Place this between two Common Mods to '+apply+'.';break;
  case 'work-113':desc='Place this in the last slot and leave the slot to its left empty to '+apply+'.';break;
  case 'work-109':return 1;
  case 'work-9':desc='Play two different animal pairs in any order to '+apply+'.';break;
  case 'work-17':desc='Alternate two colors for 4 cards in a row to '+apply+'. Carries across hands.';break;
  case 'work-30':desc='Play exactly 10 stars in total to '+apply+'.';break;
  default:return 0
 }
 t[1]=desc;return factor
}
function modFactor(id){
 const t=pool[id];
 if(t?.work===109)return 1+workStat(109);
 return t?.overdrive?(t.styleKey==='natural'&&has(id)?trophyFactor():t.overdrive):0
}
function odTag(n){
 return '<b class="odTag"><i aria-hidden="true"></i>×'+n+' OVERDRIVE</b>'
}
function heatText(s){
 return s.replace(/\+\d+(?:\.\d+)? Frenzy\b/g,v=>'<b class="heatTag">'+v+'</b>')
}
function nitrousText(o){
 return o.name==='Overload'?odTag(skillValues.Overload)+' '+o.desc.split('. ').slice(1).join('. '):heatText(o.desc)
}
function charmInfo(id,map=stage){
 const current=bonusText(liveBonus(id));
 return modDescription(id,map)+(current?' Currently '+current+'.':'')
}
function modDescription(id,map=stage){
 const loan=trip?.loans?.find(t=>t.key===pool[id].id);
 if(loan?.joyride)return pool[id][1]+' Temporary · Joyride ends after this route. Uses no slot.';
 if(loan)return pool[id][1]+' Temporary · '+loan.left+' route'+(loan.left===1?'':'s')+' left.';
 if(pool[id]?.work)return pool[id][1]+workInfo(pool[id].work,id);
 const item=pool[id],key=item.styleKey;
 if(item.rule===102&&room&&['play','busy'].includes(phase))return 'Start the turn '+(baseAdvance(room,stage,turn)*pace).toLocaleString('en-US')+' m or less ahead of the threat to '+overdriveVerb(item.overdrive)+'.';
 if(item.rule===109)return 'On the first Echo of each card and every other Echo after that, push the threat back '+(room&&['play','busy'].includes(phase)?setbackUnits(item.n,courseFor(room))*pace+' m.':item.n*2+'% of the route, rounded to spaces.');
 if(item.rule===103)return 'Each distinct color you play slows the threat by '+Math.round(100*(1-.92**item.n))+'%.';
 if(item.rule===114)return 'Each '+typeName(item.target)+' slows the threat by '+Math.round(100*(1-.8**item.n))+'%.';
 if(item.overdrive)return key==='natural'&&has(id)?item[1].replace(overdriveVerb(item.overdrive),overdriveVerb(modFactor(id))):item[1];
 if(item.rule===2)return '+'+item.n+' Power within one base advance of the threat.';
 if(item.rule===3)return 'The first surge slows by '+Math.round(100*(1-.7**item.n))+'%.';
 if(item.rule===11)return 'Each '+typeName(item.target)+' slows the threat by '+Math.round(100*(1-.85**item.n))+'%.';
 if(key==='venom')return 'Each Reptile slows this surge by 19%.';
 return item[1].replace(/cleared roadblock/gi,'cleared stop').replace(/a roadblock triggers/gi,'a drop or Roadblock triggers');
}
function grow(key,n){
 if(!n||!ownsStyle(key))return;
 const old=levelOf(key),step=growthRules[key][0],prev=(growth[key]||0)%step;
 growth[key]=(growth[key]||0)+n;
 if(handGains&&old===levelOf(key)&&step>1)
  modGain(strategy(key),key==='obsess'?growth.favoriteName+' plays':'Color matches',prev+'/'+step,growth[key]%step+'/'+step);
 if(levelOf(key)>old){
  const name=pool[strategy(key)][0],level=levelOf(key);
  if(phase==='busy')record(name+' grew to level '+level+'.');
  if(handGains){
   if(key==='natural')modGain(strategy(key),'Overdrive','×'+trophyFactor(old),'×'+trophyFactor(level));
   else modGain(strategy(key),key==='shelter'?'Power per hand':'Frenzy per hand','+'+(key==='shelter'?C.shelter*old:levelBonus(key,old)),'+'+(key==='shelter'?C.shelter*level:levelBonus(key,level)));
   return
  }
  const gain=liveBonus(strategy(key)).label;
  let node=$('.buildGain');
  if(!node){node=document.createElement('div');node.className='buildGain';node.setAttribute('role','status');document.body.append(node)}
  const text=document.createElement('span');text.innerHTML='✦ '+name+' &nbsp; <b>'+gain+'</b>';node.append(text);
  if(!reduced())text.animate([{transform:'translateY(-10px) scale(.83)',opacity:0},{transform:'scale(1.08)',offset:.56},{transform:'none',opacity:1}],{duration:295});
  setTimeout(()=>{text.remove();if(!node.children.length)node.remove()},1680)
 }
}
function discover(animals){
 for(const c of animals)if(!seenAnimals.has(c.species)){seenAnimals.add(c.species);grow('collector',1)}
}
function addAnimals(...newCards){
 const added=newCards.map(c=>({...c}));
 collection.push(...added);bankWork(43,added.length*wv(43));grow('shelter',added.length);discover(added)
}
const enhancements=[
 ['fierce','Ferocious',1,'+1 Frenzy per play, including Echoes.','#ff735d','+1F'],
 ['gold','Golden',0,'Earn $1 per play, including Echoes.','#ffcf51','+$1'],
 ['giant','Giant',0,'+3 Power, including on Echoes.','#92dc75','+3M'],
 ['wild','Wild',1,'Matches either neighbor. Takes the previous color, or the next if leading. Keeps its color across hands.','#65cff5','W'],
 ['albino','Albino',1,'Matches any family on both sides.','#e6c3ff','A'],
 ['twin','Twin',1,'One extra Echo on the original play only.','#80f1d9','+1E'],
 ['prism','Prismatic',2,'+2 Frenzy per play, including Echoes.','#f399ff','+2F'],
 ['end','Endangered',2,'+5 Frenzy per play, including Echoes. Permanently rescue this animal once after scoring. If rescue is unavailable, only the Imprint expires.','#ff8860','+5F'],
 ['pupil','Star Pupil',0,'After scoring, permanently gains +1★ per play, including Echoes.','#81fddc','+1★'],
 ['bags','Moneybags',2,'Earn $5 per play, including Echoes.','#ffe56c','+$5']
].map(([key,name,rarity,desc,ink,short])=>({key,name,rarity,desc,ink,short}));
const traits={};
for(const e of enhancements){
 e.rarity=fixedTier('enhancements',e.key,e.name,e.rarity);
 const n={giant:3,gold:1,twin:1,prism:2,fierce:1,end:5,pupil:1,bags:5}[e.key];
 if(!n)continue;
 const v=traits[e.key]=setting('trait.'+e.key,'enhancements',e.name,({giant:'Power',gold:'Cash',bags:'Cash',pupil:'Stars per play',twin:'Extra Echoes'})[e.key]||'Frenzy',n,1,e.key==='twin'?10:99);
 e.short=e.short.replace(String(n),String(v));
 e.desc=e.desc.replace('+'+n,'+'+v).replace('Earn $'+n,()=> 'Earn $'+v).replace('One extra Echo',v+' extra Echo'+(v===1?'':'es'))
}
const traitOf=c=>enhancements.find(t=>t.key===c?.trait);
// Retain the most recently installed Imprint as the primary icon for old saves.
function imprintKeys(c){return c?.trait?[c.trait,...(c.layers||[])]:[]}
function hasPrint(c,key){return (key==='wild'&&!!c?.roadWild)||c?.trait===key||!!c?.layers?.includes(key)}
function prints(c){
 const keys=imprintKeys(c);
 if(c?.roadWild&&!keys.includes('wild'))keys.push('wild');
 return keys.map(key=>enhancements.find(t=>t.key===key)).filter(Boolean)
}
function printed(c,key){
 const next={...c};
 const keys=imprintKeys(c).filter(t=>t!==key);
 if(key&&work(108))keys.unshift(key);
 else if(key)keys.splice(0,1,key);
 else keys.shift();
 next.trait=keys.shift()||null;
 next.layers=keys.length?keys:undefined;
 return next
}
function imprintPool(c,choices){return work(108)?choices.filter(t=>!hasPrint(c,t.key)):choices}
function sleeping(s,key){
 if(!s?.held?.size||!work(34))return 0;
 let n=0;
 for(const c of s.held)if(hasPrint(c,key))n++;
 return n*wc(34)*benchTimes()
}
function trimArt(c){
 // The primary (newest) print stays first in the DOM for awards and removal.
 // Lay out in acquisition order so the older gems keep their corners.
 const list=prints(c),rows=Math.ceil(list.length/2);
 return list.map((t,i)=>{
  const slot=list.length-1-i,side=slot%2?'printRight':'printLeft';
  return '<span class="trimTag '+side+(i?'':' printPrimary')+'" style="--trim:'+t.ink+';--row:'+Math.floor(slot/2)+';--rows:'+rows+'">'+markers.gem(t)+'</span>'
 }).join('')
}
function pickImprint(choices,tier){
 return sample(choices.filter(t=>t.rarity===tier))||sample(choices)
}
