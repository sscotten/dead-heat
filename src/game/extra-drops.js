// Roadside rewards resolve after the next hand has been dealt internally,
// but before it is revealed or the threat advances. Save only data on the run.
const extraDrops=[];
function roadside(key,name,tier,benefit,icon,sign,describe,values={},request=''){
 const amounts={};
 for(const [id,[label,value,max,min=1]] of Object.entries(values))
  amounts[id]=setting('drop.'+key+'.'+id,'drops',name,label,value,min,max);
 const lines=n=>describe(amounts,n);
 const site=place(name,extraDrops.length%3,extraDrops.length*47%360,lines(1).join(' · '),function(_,repeat){
  if(!repeat)return takeRoadside(this,dropCount(this))
 });
 supplyRanks.set(name,tier);
 extraDrops.push(Object.assign(site,{dropKey:key,benefit,icon,sign,lines,amounts,request}))
}
const dropCards=n=>n+' animal'+(n===1?'':'s');
roadside('loose','Loose Change',0,'cash','cash','Cash',({cash},n)=>['Gain $'+cash*n+' Gold','Collect now'],{cash:['Cash',2,25]});
roadside('light','Green Light',0,'frenzy','heat','Fill Frenzy',({segments},n)=>['Fill '+segments*n+' Frenzy segment'+(segments*n===1?'':'s'),'Applies now'],{segments:['Frenzy segments',2,10]});
roadside('lost','Lost & Found',0,'draw','draw','Reclaim a\ncard',({choices},n)=>['Choose '+dropCards(n)+' to draw next hand','From up to '+choices*n+' discarded cards'],{choices:['Discard choices',3,6]},'Choose from your discard pile for the next hand');
roadside('wash','Car Wash',0,'power','wash','Clean off\npenalties',(_,n)=>['Ignore Power penalties',n===1?'Next hand only':'Next '+n+' hands']);
roadside('coupon','Coupon Book',0,'discount','ticket','Pack\ndiscount',({cash},n)=>['Save $'+cash*n+' on a pack','Applies to your next pack purchase'],{cash:['Discount',2,12]});
roadside('split','Split Fare',0,'cash','cash','Cash per\nfamily',({cash},n)=>['Earn $'+cash*n+' per different family','Counts families you play next hand'],{cash:['Cash per family',1,10]});
roadside('radio','Radio Request',0,'draw','draw','Request a\nfamily',(_,n)=>['Choose a family','Draw '+dropCards(n)+' from it next hand'],{},'Draw from the family you choose next hand');
for(const [tier,key,name] of [[0,'park','Free Parking'],[1,'valet','Free Parking+']])
 roadside(key,name,tier,'peek','eye','See next\nredraw',({turns},n)=>['Preview your next redraw card','For the next '+turnCount(turns*n)],{turns:['Turns',tier+1,10]});
roadside('pass','Fast Pass',1,'threat','guard','Block ability',(_,n)=>['Block the villain’s ability','Skip roadblocks '+(n===1?'next turn':'for '+turnCount(n))+' too']);
roadside('stow','Stowaway',1,'draw','draw','Extra seat',(_,n)=>['Draw '+n+' extra card'+(n===1?'':'s'),'Next hand only']);
roadside('paint','Paint Thinner',1,'wild','wash','Wild card',(_,n)=>[n+' random card'+(n===1?' becomes':'s become')+' Wild','Match either neighbor’s color next hand only']);
roadside('punch','Punch Card',1,'frenzy','ticket','Redraw for\nFrenzy',({count,gain},n)=>['+'+gain+' Frenzy per redraw','Next '+count*n+' redraws · applies to the hand you redraw in'],{count:['Redraws',3,12],gain:['Frenzy per redraw',1,10]});
roadside('buddy','Buddy System',2,'edit','star','Upgrade all\ncopies',({stars},n)=>['Choose one animal','Permanently give every copy +'+stars*n+'★'],{stars:['Stars',2,10]},'Choose one animal to upgrade every copy permanently');
roadside('lane','Pit Lane',1,'streak','rhythm','Upgrade a\nstreak',({levels},n)=>['Permanently raise one streak by '+levels*n+' level'+(levels*n===1?'':'s'),'Choose from two streaks'],{levels:['Streak levels',1,10]},'Choose a permanent streak upgrade');
roadside('ship','Overnight Shipping',1,'pack','box','Free pack',(_,n)=>[n===1?'Free random pack':n+' free random packs','Next Rest Stop · Any grade']);
roadside('joy','Joyride',2,'loan','gear','Temporary\nMod',(_,n)=>[n===1?'Borrow a random Legendary Mod':'Borrow '+n+' random Legendary Mods','This route only · Uses no slots']);
roadside('chain','Chain Reaction',2,'echo','echo','All Echo',(_,n)=>['Every animal gets +'+n+' Echo'+(n===1?'':'es'),'Next hand only']);
roadside('full','Full Service',2,'edit','gear','Add Imprints',({count},n)=>['Up to '+count*n+' random unmarked card'+(count*n===1?' gets':'s get')+' an Imprint','Each Imprint is random and permanent'],{count:['Animals',3,10]});
roadside('friday','Black Friday',2,'discount','ticket','Shop sale',({discount},n)=>[Math.min(100,n*discount)+'% off everything','Next Rest Stop only'],{discount:['Discount (%)',50,100]});
roadside('time','Borrowed Time',2,'threat','clock','Skip threat\nmove',(_,n)=>['The villain skips '+n+' move'+(n===1?'':'s'),'Starting this turn']);
roadside('station','Overdrive Station',2,'frenzy','power','Overdrive',({factor},n)=>['×'+(factor**n)+' Overdrive','Multiply total Frenzy by '+(factor**n)+' next hand'],{factor:['Overdrive',2,5,2]});
roadside('mine','Gold Mine',2,'cash','cash','Double Gold',({cap},n)=>['Double your Gold','Gain up to $'+cap*n],{cap:['Maximum gain',15,100]});
roadside('reunion','Family Reunion',2,'edit','star','Upgrade a\nfamily',({stars},n)=>['Choose one family','Permanently give each animal in it +'+stars*n+'★'],{stars:['Stars',1,10]},'Choose one family to upgrade permanently');

function mineReward(site,n){
 const cap=site.amounts.cap*n;
 return {cap,gain:Math.min(Math.max(0,coins),cap)}
}
function mineLines(site,n){
 const {cap,gain}=mineReward(site,n);
 if(coins<=0)return ['Double your Gold','Requires Gold · Gain up to $'+cap];
 return coins>cap?['Gain $'+gain+' Gold (max)','Double your Gold, capped at +$'+cap]:
  ['Double your Gold (+$'+gain+')','Gain up to $'+cap]
}
function roadsideCards(s){
 const active=new Map(roleCards(s).map(c=>[c.origin,c]));
 return collection.map(origin=>active.get(origin)||{...origin,origin})
}
function openSeats(s){
 return s.hand.slice(Math.max(0,s.hand.length-(s.lastDraw?.count??s.hand.length))).filter(c=>!c.requestedDrop&&!c.installing)
}
function requestedPool(s,discard){
 return (discard?s.pile:[...s.deck,...s.pile]).filter(c=>!c.retired)
}
function extraDropOffers(site){
 const s=sides[0],n=dropCount(site),key=site.dropKey;
 const picks=[];let limit=1;
 if(key==='lost'||key==='radio'){
  const slots=openSeats(s).length;
  if(!slots)return null;
  const pile=requestedPool(s,key==='lost');
  if(key==='lost'){
   limit=Math.min(slots,n);
   for(const c of shuffle(pile).slice(0,site.amounts.choices*n))picks.push({c,label:'Draw next hand'})
  }else for(const type of new Set(pile.map(c=>c.type))){
   const cards=pile.filter(c=>c.type===type);
   if(families[type])picks.push({type,c:cards[0],title:families[type],family:type,label:'Draw '+Math.min(cards.length,n,slots)+' next hand'})
  }
 }else if(key==='lane'){
  for(const t of shuffle(availableUpgrades()).slice(0,2)){
   const gain=site.amounts.levels*n;
   picks.push({t,title:streakNames[t],label:'Lv '+(levels[t]+1)+' → '+(levels[t]+1+gain),extra:upgradeText(t,gain)})
  }
 }else{
  const field=key==='buddy'?'species':'type';
  for(const target of new Set(collection.map(c=>c[field]))){
   const cards=collection.filter(c=>c[field]===target),c=cards[0];
   picks.push({c,target,family:key==='buddy'?undefined:target,title:key==='buddy'?c.name:families[target]||c.name,label:'+'+site.amounts.stars*n+'★ each',extra:dropCards(cards.length)})
  }
 }
 return picks.length?{picks,limit:Math.min(picks.length,limit)}:null
}
function joyridePool(){
 return newCharmIds().filter(id=>!has(id)&&charmTier(id)===2&&!purchaseOnly(id)&&!overhaul(id)&&pool[id].styleKey!=='obsess'&&![5,56,59,63,64,66,74,76,85,88].includes(pool[id].work))
}
function roadsideEligible(site){
 switch(site.dropKey){
  case 'joy':return joyridePool().length>0;
  case 'full':return enhancements.some(availableItem)&&collection.some(c=>!c.trait);
  case 'mine':return coins>0;
  case 'ship':return activePackIds.some(packAvailable);
  case 'paint':return sides[0].hand.some(c=>!hasPrint(c,'wild'));
  case 'stow':return handSize<7&&(sides[0].deck.length||sides[0].pile.length);
  default:return true
 }
}
function takeRoadside(site,n){
 const s=sides[0],a=site.amounts,chosen=site.chosen||[],first=chosen[0];
 function addCash(amount){coins+=amount;showRunCash(coins)}
 function extend(key,count){s[key]=Math.max(s[key]||0,turn)+count}
 switch(site.dropKey){
  case 'loose':addCash(a.cash*n);break;
  case 'mine':addCash(mineReward(site,n).gain);break;
  case 'light':s.charge+=a.segments*n;break;
  case 'coupon':trip.coupon=(trip.coupon||0)+a.cash*n;break;
  case 'split':s.splitFare=(s.splitFare||0)+a.cash*n;break;
  case 'wash':extend('washUntil',n);break;
  case 'park':case 'valet':extend('peekUntil',a.turns*n);break;
  case 'pass':extend('passUntil',n);break;
  case 'lost':case 'radio':{
   const seats=openSeats(s);
   const incoming=site.dropKey==='lost'?chosen.map(p=>p.c):shuffle(requestedPool(s,false).filter(c=>c.type===first.type)).slice(0,n);
   for(const c of incoming){
    const old=seats.pop(),pile=s.pile.includes(c)?s.pile:s.deck;
    if(!old||!pile.includes(c))continue;
    if(s.peek===c)delete s.peek;
    pile.splice(pile.indexOf(c),1);s.deck.push(old);
    s.hand[s.hand.indexOf(old)]=c;c.requestedDrop=true;delete c.redrawn;delete c.melted;
    if(old.roadWild){delete old.roadWild;c.roadWild=true}
   }
   syncStars(s);break
  }
  case 'stow':{
   const add=Math.min(n,7-handSize,s.deck.length+s.pile.length);
   if(add<=0)break;
   const deal=s.lastDraw;
   handSize+=add;s.extraSeats=(s.extraSeats||0)+add;
   $('#hand').style.setProperty('--hand-size',handSize);$('#hand').dataset.count=handSize;
   refill(s);s.lastDraw.count+=deal.count;break
  }
  case 'paint':for(const c of shuffle(s.hand.filter(c=>!hasPrint(c,'wild'))).slice(0,n))c.roadWild=true;break;
  case 'punch':s.punches=(s.punches||0)+a.count*n;break;
  case 'lane':gainStreak(first.t,a.levels*n);break;
  case 'buddy':case 'reunion':{
   const field=site.dropKey==='buddy'?'species':'type';
   raiseDeckStars(roadsideCards(s).filter(c=>c.origin[field]===first.target),a.stars*n);
   syncStars(s);break
  }
  case 'full':{
   const traits=enhancements.filter(availableItem),changed=[];
   for(const c of shuffle(roadsideCards(s).filter(c=>!c.origin.trait)).slice(0,a.count*n)){
    const imprint=pickImprint(imprintPool(c,traits),roll(odds[0]));
    if(imprint&&stampTrait(c,imprint.key))changed.push(c.origin.name)
   }
   syncStars(s);return [dropCards(changed.length)+' imprinted','Permanent · '+changed.slice(0,3).join(', ')+(changed.length>3?'…':'')]
  }
  case 'joy':{
   const loaned=shuffle(joyridePool()).slice(0,n);
   for(const id of loaned){
    (trip.loans??=[]).push({key:pool[id].id,left:1,joyride:true});
    installMod(id);record('Joyride · '+pool[id][0]+' · This route only')
   }
   updateLeft(true);return [loaned.length===1?pool[loaned[0]][0]:loaned.length+' Legendary Mods','Temporary · This route only']
  }
  case 'ship':for(let i=0;i<n;i++)(trip.shipments??=[]).push({kind:sample(activePackIds.filter(k=>packAvailable(k))),grade:roll(marketOdds()),source:site.name});break;
  case 'friday':trip.nextSale=Math.min(100,(trip.nextSale||0)+a.discount*n);break;
  case 'time':s.waitMoves=(s.waitMoves||0)+n;break;
  case 'station':s.roadOverdrive=(s.roadOverdrive||1)*a.factor**n;break;
  case 'chain':s.chainDrop=(s.chainDrop||0)+n;break
 }
}
