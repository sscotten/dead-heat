function offerState(type,item){
 const pack=type==='pack',charm=type==='charm';
 const cost=pack?packPrice(item):charmPrice(item);
 const status=item.sold?(pack?'Opened':'Sold'):pack&&!packAvailable(item.kind)?'Unavailable':charm&&overhaul(item.id)?overhaulBlock():charm&&!offerMod(item.id)?(has(item.id)?'Equipped':'Needs a free slot'):charm&&!fitsMod(item.id)&&!charms.some((_,i)=>canSwapMod(item.id,i))?'No replaceable slot':'';
 return {cost,status,disabled:!!status||!canAfford(cost)}
}
function shopBuy(type,item,attr){
 const {cost,status,disabled}=offerState(type,item);
 const label=status||(cost?'Buy '+priceTag(cost):type==='pack'?'Open free':'Equip free');
 return '<button class="buy" '+attr+(disabled?' disabled':'')+'>'+label+'</button>'
}
function shelfTag(type,item){
 const {cost,status,disabled}=offerState(type,item);
 const full=type==='pack'?packPrice(item,true):charmPrice(item,true);
 if(!item.sold&&full>cost)return '<span class="shopTag cutPrice"><s>$'+full+'</s> $'+cost+'</span>';
 return '<span class="shopTag'+(item.sold?' claimed':disabled?' short':'')+'">'+(item.sold?status:status==='Unavailable'?'—':cost?'$'+cost:'Free')+'</span>'
}
function shopPacks(){
 const shelf=$('#packShelf');
 // Keep these buttons in place during Mod rerolls and recompute prices on purchases.
 const key=packStock.map(p=>[p.kind,p.grade,p.sold,packAvailable(p.kind),p.clearance,packPrice(p),canAfford(packPrice(p))].join(':')).join('/');
 if(shelf.dataset.stock===key)return;
 shelf.dataset.stock=key;
 shelf.style.setProperty('--count',Math.max(1,packStock.length));
 shelf.innerHTML=packStock.map((item,k)=>{
  const {kind,sold}=item,grade=item.grade,title=packs[kind][0],ink=packColors[grade];
  return '<div class="packPocket metal'+grade+(sold?' sold':'')+'" style="--ink:'+ink+'">'+
   '<button class="packFace" data-pack="'+k+'" aria-haspopup="dialog">'+
   '<span class="wrapperArt" aria-hidden="true">'+foil(kind,grade)+'</span>'+
   '<span class="packLabel">'+gradeLabel(grade)+'<strong>'+title+' Pack</strong></span>'+
   shelfTag('pack',item)+'</button></div>'
 }).join('');
 shelf.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>inspectOffer('pack',packStock[+b.dataset.pack]))
}
function packDetails(item){
 const {kind}=item,grade=item.grade,[title,desc,ink]=packs[kind];
 const count=Math.min(packChoices(),packCount(kind));
 const details=[
  'Permanently add one animal to your deck. An Imprint raises its rarity by one tier, up to Legendary.',
  'Mod slots · '+modCount()+'. '+(!freeSlots()?'Choose a Mod to sell and replace if you need room.':'Install a Mod that stays equipped between routes.'),
  null,
  (hasMod('double')?'Use once per route, with a '+partValues.double+'% chance to recharge next turn. ':'Use this power once per route on your turn. ')+(ultimate?'It replaces your current Nitrous power.':'You can equip one Nitrous power at a time.'),
  'Permanently upgrade one streak. Common +'+(1+perkAmount('fast'))+', Rare +'+(2+perkAmount('fast'))+', Legendary +'+(3+perkAmount('fast'))+'. Color and family add Power. Animal Streak adds Frenzy on your first animal match each hand.',
  desc,desc
 ];
 const oddsRow=odds[grade].map((v,i)=>'<div style="--tier:'+tints[i]+'"><b>'+v+'%</b>'+rarities[i]+'</div>').join('');
 return {title:title+' Pack',tag:gradeLabel(grade)+' · Pick 1 of '+count,ink:packColors[grade],art:foil(kind,grade),desc:details[kind],
  extra:'<div class="stockLabel">Base odds per draw</div><div class="drawRates">'+oddsRow+'</div>'}
}
function charmTip(id,desc){
 if(modFactor(id))return 'Overdrive multiplies total Frenzy after all +Frenzy bonuses. Multiple triggers stack.';
 if(pool[id].work===35)return 'Trickle Charger gives double stars, Reserved Parking pays double cash and Sleeping Giant triggers benched Imprints twice.';
 if(pool[id].work===106)return 'Redraw a 4 Power card for +4 m, even at ×3 Frenzy. Redraw again to add more.';
 const key=pool[id].styleKey;
 if(key==='selection')return 'The most recently played animal wins a tie. Echoes count. Encore’s final copy doesn’t. Cards already matching the winner stay put.';
 if(key==='obsess')return 'All colors and Echoes count. The bonus applies only while Tracking Collar is equipped.';
 if(key==='spare')return 'A shield breaks first. The tire saves you once, then disappears.';
 if(key==='paint')return 'Lead with a card between two different colors to link both hands.';
 if(key==='team')return 'Only animals with an Imprint count. Find Imprints in Imprint Packs.';
 if(key==='patience')return 'Only the copies left on the bench when you press Play grow. Keep benching the same animal to build its stars.';
 if(key==='lightLoad')return 'Tap a card to bench it. This bonus applies before multipliers and expires after the hand.';
 if(/additional times?\b/i.test(desc))return 'No match needed. Each extra play repeats stars, match Power, Imprint rewards and per-play Mods. It cannot create more Echoes.';
 if(key==='shine')return 'Temporary stars count for matches and star-based powers. Your deck stays unchanged.';
 if(key==='signal')return 'Pick one reward. Delivery Truck and Roof Rack repeat your pick. Extra copies add no more choices.';
 if(key==='supply')return 'Stacks with the Delivery Truck. Only Roof Rack multiplies shields. Roadblocks trigger once.';
 if(key==='peek')return 'Draw from the top with a redraw or play your hand. The preview updates after each draw.';
 if(key==='duo')return 'Includes streak upgrades and matches with your previous hand. Echoes repeat the boosted Power.';
 if(key==='honk')return 'Try ending one hand with two Ducks and leading the next with a Goose.';
 if(key==='copy'||/echo/i.test(desc))return 'Each Echo repeats stars, match Power, Imprint rewards and per-play Mods. It cannot start another Echo or extend a streak.';
 if(/frenzy/i.test(desc))return 'Frenzy multiplies your total Power after all cards and Echoes score.';
 if(/redraw/i.test(desc))return 'Redraw swaps one card. '+refillText();
 if(/slow/i.test(desc))return 'Slowing the threat reduces how far it advances after your hand.';
 if(/\bmove\b/i.test(desc))return 'Extra Power counts before Frenzy multiplies your hand.';
 if(/cash|\$/i.test(desc))return 'Keep unused cash between Rest Stops for the rest of this run.';
 return 'This power activates automatically while equipped, across routes.'
}

// Use the same stat line for previews, charm management, and run totals.
function charmStat(icon,label,value='',kind=''){
 const mark=icon.startsWith('<')?icon:fieldIcon(icon);
 return '<span class="deckFit '+kind+'">'+mark+'<i>'+label+'</i>'+(value!==''?'<b>'+value+'</b>':'')+'</span>'
}
function populationNote(test,label){
 return charmStat('card',label,collection.filter(test).length+' / '+collection.length)
}
function groupFit(t){
 if(t===chorusSlot)return charmStat('combo','Pair in '+handSize+' cards',groupOdds('species',2));
 return t<5?populationNote(c=>c.type===t,families[t]):populationNote(c=>c.s===t-5,names[t-5]+' cards')
}

// Count qualifying groups exactly, drawing without replacement from the current deck.
function groupOdds(key,need){
 const groups=new Map(),n=Math.min(collection.length,handSize);
 for(const c of collection)groups.set(c[key],1+(groups.get(c[key])||0));
 const choose=(m,k)=>{let x=1;for(let i=1;i<=k;i++)x=x*(m-i+1)/i;return x};
 const ways=Array(n+1).fill(0);ways[0]=1;
 for(const size of groups.values())for(let j=n;j>0;j--)
  for(let k=1;k<=Math.min(size,j,need-1);k++)ways[j]+=ways[j-k]*choose(size,k);
 const pct=100*Math.max(0,1-ways[n]/choose(collection.length,n));
 return !pct?'0%':pct<.01?'&lt;0.01%':+pct.toFixed(2)+'%'
}
function fitSummary(id){
 const {styleKey:k,rule:r,id:key}=pool[id],hands=trip?.sampleHands||[];
 const need=matchCounts[key]??3;
 let qualify;
 if(r===117||k==='ark')qualify=h=>hasMatchingTrio(h.cards,'species',false,k==='ark'?2:need);
 if(r===118||k==='mono')qualify=h=>(r!==118||!h.held)&&hasMatchingTrio(h.cards,'s',true,r===118?h.cards.length:need);
 if(k==='tiny')qualify=h=>h.cards.filter(c=>c.base===1).length>=need;
 if(k==='team')qualify=h=>h.cards.filter(c=>c.trait).length>=need;
 if(r===107)qualify=h=>new Set(h.cards.map(c=>c.type)).size>=3;
 if(r===108)qualify=h=>new Set(h.cards.map(c=>c.base)).size>=3;
 if(k==='chance')qualify=h=>h.redrawn;
 if(k==='desperate')qualify=h=>h.empty;
 if(k==='natural')qualify=h=>h.trophy;
 if(k==='chain')qualify=h=>hasRisingTrio(h.cards);
 if(k==='shotgun')qualify=h=>h.cards.length<=C.shotgunLimit;
 if(k==='duo')qualify=h=>h.cards.length===C.duoSize&&h.link;
 if(k==='patience'||k==='lightLoad')qualify=h=>h.held>0;
 if(r===116||r===109||k==='bounty')qualify=h=>h.echo;
 if(['bio','rainbow','ecosystem'].includes(k))qualify=h=>(k==='bio'||new Set(h.cards.map(c=>c.s)).size>=3)&&(k==='rainbow'||new Set(h.cards.map(c=>c.type)).size>=3);
 if(qualify&&hands.length)return charmStat("card","Condition met",hands.filter(qualify).length+" of "+hands.length+(hands.length===1?" hand":" hands"));
 return ''
}
function speciesFit(id){
 const need=pool[id].rule===117?matchCounts[pool[id].id]??3:2;
 return charmStat("combo","Match in "+handSize+" cards",groupOdds("species",need))
}

function charmFit(id){
 if(pool[id].styleKey==='selection'){
  const lead=selectionLeader();
  return lead?charmStat(sprite('0 0 16 16',portrait(lead.target.animal),'fitAnimal'),tripText(lead.target.name),lead.plays+(lead.plays===1?' play':' plays'),'leaderStat'):''
 }
 const recent=fitSummary(id);
 if(recent)return recent;
 if(pool[id].rule===117||pool[id].styleKey==='ark')return speciesFit(id);
 if([109,116].includes(pool[id].rule)||pool[id].styleKey==='bounty')return charmStat('combo','Match animals to Echo');
 const {styleKey:k,rule:r,target:t}=pool[id],color=['blue','red','green','orange'].indexOf(k),family=['herd','','wings','shoal','hive'].indexOf(k);
 if(color!==-1)return groupFit(5+color);
 if(family!==-1||[106,111,112,113,114,115].includes(r))return groupFit(family!==-1?family:r===115?0:t);
 if(['tiny','small','colony'].includes(k)||r===100)return populationNote(c=>c.base===1,'at 1★');
 if(k==='piggy'&&!has(id)&&phase==='shop'&&inventory.some(o=>o.id===id))return charmStat('heat','After purchase','+'+levelBonus('piggy',Math.floor(Math.max(0,coins-charmPrice(inventory.find(o=>o.id===id)))/C.piggy))+' Frenzy');
 if(k==='heavy')return populationNote(c=>c.base>=4,'at 4★ or higher');
 if(k==='honk')return populationNote(c=>c.name==='Duck','Ducks')+populationNote(c=>c.name==='Goose','Geese');
 if(k==='team')return populationNote(c=>c.trait,'with Imprints');
 if(k==='obsess'&&has(id))return populationNote(c=>c.species===growth.favorite,tripText(growth.favoriteName));
 
 if(k==='mono'||r===118)return groupFit(5+[0,1,2,3].sort((a,b)=>collection.filter(c=>c.s===b).length-collection.filter(c=>c.s===a).length)[0]);
 if(['chain','bio','rainbow','ecosystem'].includes(k)||[103,107,108].includes(r)){
  const count=key=>new Set(collection.map(c=>c[key])).size;
  return charmStat('card',count('s')+' colors · '+count('type')+' families · '+count('base')+' star values')
 }
 return ''
}
function charmImpact(id){
 // Live values already appear on the tile and in the tooltip. Keep run totals for other Mods.
 if(liveBonus(id))return '';
 const x=trip?.impact?.[pool[id].id];
 if(!x)return has(id)&&!['peek','spare'].includes(pool[id].styleKey)?charmStat('run','No triggers yet','','quietStat'):'';
 const rows=[];
 function line(key,icon,label,prefix='',unit=''){
  if(x[key])rows.push(charmStat(icon,label,prefix+x[key]+unit,'impactStat'))
 }
 line('changed','swap','Cards changed');
 line('plus','heat','Frenzy','+');
 line('times','heat','Multiplier triggers');
 line('move','plus','Base Power','+');
 line('meters','plus','Power before Frenzy','+');
 line('recovered','swap','Movement recovered','+',' m');
 line('gold',coin,'Cash earned','+');
 line('stars','star','Stars gained','+');
 line('refunds','swap','Redraws refunded');
 line('options','plus','Extra choices offered');
 line('drops','plus','Extra drops');
 if(!rows.length)line('hands','card','Hands active');
 return rows.length?'<div class="charmTotals"><div>'+fieldIcon('run')+'This run</div>'+rows.join('')+'</div>':''
}
function addImpact(id,metric,n=1){
 if(id==null||!trip||!n)return;
 const x=(trip.impact??={})[pool[id].id]??={};
 x[metric]=(x[metric]||0)+n;
 if(metric==='plus')x[metric]=tenth(x[metric])
}
function logImpact(plan){
 const active=new Set();
 if(plan.regen&&work(106)){
  const id=workId(106);
  addImpact(id,'recovered',plan.regen);
  active.add(id)
 }
 for(const e of [...plan.plans.flatMap(p=>p.events),...plan.multipliers]){
  if(e.charm==null||e.owner===1)continue;
  active.add(e.charm);
  if(e.op==='×')addImpact(e.charm,'times');
  else if(e.kind==='frenzy')addImpact(e.charm,'plus',e.n);
  else if(e.moveDelta>0)addImpact(e.charm,'meters',e.moveDelta);
  else if(e.earnings)addImpact(e.charm,'gold',e.earnings)
 }
 for(const id of active)addImpact(id,'hands')
}
function canArrangeMods(){
 return trip&&!pendingPick&&!mandatory&&!restoreChoice&&!guided&&
  (phase==='shop'||phase==='route'&&!scouting||phase==='play'&&!sides[0].aim)
}
function manageCharms(slot=0){
 if(!canArrangeMods()||!charms.length)return;
 const id=charms[slot],price=sellValue(id),rack=modRack(),seat=rack.indexOf(slot),shop=phase==='shop';
 if(seat<0)return;
 const change=to=>{
  if(!canArrangeMods()||charms[slot]!==id||to<0||to>=rack.length)return;
  const at=moveModTo(slot,to);
  if(shop){setRideRules();renderShop('')}
  else{
   if(phase==='play')undoStack=[];
   updateLeft(phase==='play');
   if(phase==='play')controls();else renderRooms();
   queueSave()
  }
  manageCharms(at)
 };
 const strip=rack.map((j,x)=>{
  const empty=j==null,caption=empty?'Move here':pool[charms[j]][0];
  return '<button data-gear-slot="'+x+'" class="key'+(empty?' rackGap':'')+'" aria-label="Slot '+(x+1)+' · '+tripText(caption)+'" aria-pressed="'+(x===seat)+'">'+(empty?'<span>'+ (x+1)+'</span>':tileArt(charms[j]))+'</button>'
 }).join('');
 const info=isPositionMod(id)?positionBonus(slot):null;
 const target=info?.target;
 const preview=phase==='play'&&handPreview?.cards.length?'<div class="rackPreview">Hand forecast <strong>'+signed(handPreview.distance)+' m'+'</strong></div>':'';
 sheet('<section class="gearDesk modRack"><h2>Equipped Mods · '+modCount()+'</h2><div class="slotStrip">'+strip+'</div>'+
 '<div class="charm well">'+tile(id,null,null,'',false,slot)+'</div>'+
 (target!=null?'<div class="rackSource">'+tileArt(target)+'<div>'+heatText(modDescription(target))+'</div></div>':'')+
 '<div class="gearBtns"><button id="gearL" class="key" '+(seat?'':'disabled')+'>‹ Left</button><button class="key" id="gearR" '+(seat<rack.length-1?'':'disabled')+'>Right ›</button></div>'+
 (rack.includes(null)?'<small>Choose an empty slot to move this Mod there.</small>':'')+
 preview+charmFit(id)+charmImpact(id)+
 (shop?'<button id="sellGear" class="action">Sell for $'+price+'</button>':'')+
 '<button id="ok" class="key">'+(shop?'Back to shop':phase==='play'?'Back to hand':'Back to routes')+'</button></section>');
 all('[data-gear-slot]').forEach((b,x)=>b.onclick=()=>rack[x]==null?change(x):manageCharms(rack[x]));
 $('#gearL').onclick=()=>change(seat-1);$('#gearR').onclick=()=>change(seat+1);
 if(!shop)return;
 if(fixedMod(id)){$('#sellGear').disabled=true;$('#sellGear').textContent='Permanently installed';return}
 if(work(77)&&pool[id].work!==77&&!trip.scrapped){
  $('#sellGear').insertAdjacentHTML('afterend','<button class="key" id="scrapGear">Scrap · +'+price*wv(77)+' Power</button>');
  $('#scrapGear').onclick=()=>scrapWork(slot)
 }
 $('#sellGear').onclick=()=>{
  sheet(`<section class="gearDesk"><h2>Sell ${tripText(pool[id][0])}?</h2><div class="stockLabel">Mod slots · ${modCount()}</div><div class="charm well">${tile(id)}</div><p>You lose its power and receive $${price}.</p><button class="action" id="sellNow">Sell for $${price}</button><button class="key" id="keepGear">Keep mod</button></section>`,true);
  $('#keepGear').onclick=()=>manageCharms(slot);
  $('#sellNow').onclick=e=>{
   if(phase!=='shop'||!e.currentTarget.isConnected||charms[slot]!==id||fixedMod(id))return;
   sellInstalledMod(slot);closeSheet();shopSound('sell');renderShop('Sold '+pool[id][0]+' · +$'+price)
  }
 }
}

function charmDetails({id,sold}){
 if(overhaul(id))return overhaulDetails(id,sold);
 const tier=charmTier(id),full=!fitsMod(id),owned=sold||has(id)&&!work(75),desc=(modFactor(id)?odTag(modFactor(id))+' ':'')+heatText(charmInfo(id));
 const projected=full||owned?charms:[...charms,id];
 const rack=modRack(),incoming=full||owned?-1:openModSeat(id);
 const slots=Array.from({length:totalSlots(projected)},(_,i)=>rack[i]!=null?tileArt(charms[rack[i]]):i===incoming?'<span class="newSlot">'+tileArt(id)+'</span>':'<span class="emptySlot"></span>').join('');
 const note=owned?'Already purchased.':full?'Buy to choose a Mod to sell and replace. No refund if you skip.':pool[id].styleKey==='obsess'||pool[id].work===5?'Buy to choose a target. No refund if you skip.':charmTip(id,desc);
 return {title:pool[id][0],tag:rarities[tier]+' mod',ink:tints[tier],art:tileArt(id),desc,
  extra:charmFit(id)+(has(id)?charmImpact(id):'')+((pool[id].rule===117||pool[id].styleKey==='ark')&&fitSummary(id)?speciesFit(id):'')+'<div class="stockLabel">Mod slots · '+modCount()+(projected===charms?(full&&!owned?' · Full':''):' → '+modCount(projected))+'</div><div class="slotLine" aria-hidden="true">'+slots+'</div><small>'+note+'</small>'}
}
function inspectOffer(type,item){
 if(phase!=='shop'||modal.open)return;
 const {title,tag,ink,art,desc,extra}=(type==='pack'?packDetails:charmDetails)(item);
 const {cost,status}=offerState(type,item);
 const funds=!status&&!canAfford(cost)?'Need $'+(cost-coins)+' more':coin+coins;
 const sale=clearance(item)?'<b class="saleHint">'+item.clearance+'% off · was $'+(type==='pack'?packPrice(item,true):charmPrice(item,true))+'</b> ':'';
 sheet('<section class="stockView" style="--accent:'+ink+'">'+
  '<div class="stockHero"><div class="stockArt" aria-hidden="true">'+art+'</div><div class="stockTag">'+tag+'</div><h2>'+title+'</h2></div>'+
  '<div class="stockBody"><p>'+desc+'</p><div class="stockExtra">'+extra+'</div>'+
  '<div class="stockActions"><button class="key" id="stockBack">Back</button><span class="stockFunds">'+sale+funds+'</span>'+shopBuy(type,item,'id="stockBuy"')+'</div>'+(type==='charm'?reservePanel(item):'')+'</div></section>');
 if(type==='pack'||type==='charm')contextNote(type==='pack'?'packTip':modFactor(item.id)&&needsTip('overdriveTip')?'overdriveTip':'modTip',$('.stockBody>p'),true);
 if($('#reserveCharm'))$('#reserveCharm').onclick=()=>bookCharm(item);
 $('#stockBack').onclick=closeSheet;
 const confirm=$('#stockBuy');
 confirm.onclick=()=>{
  if(!modal.open||!confirm.isConnected||confirm.disabled||phase!=='shop'||pendingPick||
    !(type==='pack'?packStock:inventory).includes(item)||offerState(type,item).disabled)return;
  confirm.disabled=true;closeSheet();
  if(type==='pack')buyPack(item);
  else buySelection(type,item,true)
 }
}


