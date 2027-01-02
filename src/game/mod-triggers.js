function workInfo(k,id){
 if(!trip||!has(id))return '';
 const s=phase==='play'||phase==='busy'?sides?.[0]:null;
 const target=k===57?names[s?.markColor]:k===58?s?.wantedName:k===46?selectionLeader()?.target?.name:'';
 return target?' Marked · '+target+(k===58&&s?.bountyClaimed?' ✓':''):''
}


function workPairs(hand){
 const seen=new Map();
 for(const c of hand)seen.set(c.species,(seen.get(c.species)||0)+1);
 return [...seen.values()].filter(n=>n>=2).length>=2
}
function pairEcho(h,k){
 for(let j=Math.max(0,k-3);j<=Math.min(h.length-4,k);j++){
  const [a,b,c,d]=h.slice(j,j+4);
  if(a.species===b.species&&c.species===d.species&&b.species!==c.species)return true
 }
 return false
}
function workEchoes(out,c,s,h,k,first,last,colorRun,typeRun,herdRun){
 const prev=h[k-1],next=h[k+1],left=s.hand.find(a=>s.held.has(a));
 const add=(id,ok,n=wv(id))=>{if(ok&&n&&work(id))out.push([workKey(id),n*wc(id)])};
 add(10,work(10)&&pairEcho(h,k));
 add(12,work(12)&&new Set(s.modColors??h.map(x=>x.s)).size>=4);

 add(25,k>=2&&h[k-2].base>prev.base&&prev.base>c.base);



 add(69,c.trait&&highStar(c));add(101,c.trait);
 add(89,s.lastStand);add(91,first&&s.last&&(colorRun||typeRun||herdRun));
 add(96,first&&s.jumpTurn===turn)
}
// Extra plays share the original card's snapshot. Never feed replays back
// into the hand array, matching, once-only triggers or Echo generation.
function countPlays(plan,match){
 return plan.cards.reduce((total,c,k)=>total+(match(c)?plan.plans[k].copies:0),0)
}
// Roll Ticket Stub only for a committed hand. Hovering or rearranging never spends a roll.
function rollTickets(plan){
 if(!work(36)||plan.ticketsRolled)return;
 plan.ticketsRolled=true;
 for(const [i,p] of plan.plans.entries()){
  if((p.borrowedStars??p.threatCard?.base??plan.cards[i].base)!==1)continue;
  let earned=0;
  for(let j=0;j<p.copies*wc(36);j++)if(workRoll(36))earned+=wv(36,1);
  if(!earned)continue;
  p.cash+=earned;p.events.push({label:'Ticket Stub',value:'+$'+earned,total:p.actual,charm:workId(36),owner:0,destination:'cash',earnings:earned})
 }
}
function modCardAward(c,s,h,k,first,add,emit,copies,repeatPower){
 let cash=0;
 for(const id of modEffects()){
  const key=pool[id].work;if(!key)continue;
  let n=0,pay=0;
  if(first){
   n=modMoveNow(id,s)??0;
   if(key===58&&!s.bountyClaimed&&h.filter(a=>a.species===s.wanted).length>=2)pay=wv(key)
  }
  if(key===22&&c.base%2)n=wv(key);
  if(key===23&&highStar(c,5))n=wv(key);

  if(key===57&&k===(s.modColors??h.map(x=>x.s)).indexOf(s.markColor))pay=wv(key);

  if(n){
   add(n*pace,pool[id][0],id);
   if(key===22||key===23)repeatPower(n)
  }
  if(pay){cash+=pay;emit(workKey(key),'$+'+pay,'cash',pay)}
 }
 return cash
}
function alternating(h){
 for(let j=3;j<h.length;j++)if(h[j]===h[j-2]&&h[j-1]===h[j-3]&&h[j]!==h[j-1])return true;
 return false
}
function workFrenzy(hand,plans,s,c,k,last,boost){
 if(last&&charms.some(isPositionMod)){
  const rack=modRack();
  for(const [i,id] of charms.entries()){
   const j=modLink(i,rack);
   if(j==null||!mountedAt(j,rack))continue;
   const target=charms[j];
   boost(pool[id][0],'×',wv(pool[target].work),id,modDescription(target))
  }
 }
 for(const id of modEffects()){
  const key=pool[id].work;if(!key)continue;
  let n=0,op='+';
  if(key===21&&c.base%2===0)n=wv(key);
  if(key===23&&highStar(c,5))n=wv(key,1);
  if(last)switch(key){
   case 9:if(workPairs(hand)){op='×';n=wv(key)}break;
   case 17:if(alternating([...(s.stripe||[]),...plans.map(p=>p.shade)])){op='×';n=wv(key)}break;
   case 19:if(new Set([...(s.familiesSeen||[]),...hand.filter(c=>c.type!==NOFAMILY).map(a=>a.type)]).size>=5)n=wv(key);break;
    case 109:op='×';n=1+workStat(key);break;
   case 30:if(hand.reduce((m,a)=>m+a.base,0)===10){op='×';n=wv(key)}break;
   case 46:{const mark=selectionLeader()?.target;if(mark&&!hand.some(a=>a.species===mark.species))n=wv(key);break}
   case 95:if(s.airbag===turn)n=wv(key);break;
   case 98:if(s.tail===turn)n=wv(key);break
   default:n=modFrenzyNow(key,s)??n
  }
  if(n)boost(pool[id][0],op,key===21||key===23?n*plans[k].copies:n,id,charmInfo(id))
 }
}
// Capture applied upgrades only. Simulated hands and previews never enqueue feedback.
let handGains=null;
const pendingGains=new Map();
function modGain(id,label,before,after,down=false){
 if(id==null||before===after||!trip)return;
 const list=handGains||pendingGains,key=id+':'+label;
 const start=list.get(key)?.before??before;
 if(start===after)list.delete(key);
 else list.set(key,{id,label,before:start,after,down});
 if(!handGains&&list.size===1)queueMicrotask(flushModGains)
}
function gainRows(rows){
 return rows.map(({id,label,before,after,down})=>'<div class="modDelta'+(down?' lower':'')+'" data-gain="'+id+'">'+tileArt(id)+
 '<div><strong>'+pool[id][0]+'</strong><small>'+label+'</small></div><span>'+before+'</span><i>→</i><b>'+after+'</b></div>').join('')
}
function pulseGain(el){
 legendary(+el.dataset.gain);
 const source=equippedCharm(+el.dataset.gain);
 if(reduced())return;
 el.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:145});
 el.querySelector('b').animate([{scale:.8,opacity:.4},{scale:assist.flash?1:1.16,opacity:1,offset:.56},{scale:1}],{duration:300,delay:110,fill:'backwards'});
 if(!assist.flash&&source)animate(source,'hit')
}
function flushModGains(){
 if(!pendingGains.size)return;
 const rows=Array.from(pendingGains.values());pendingGains.clear();
 if(!trip||phase==='stable')return;
 let box=$('.modGains');
 if(!box){box=document.createElement('div');box.className='modGains';box.setAttribute('role','status')}
 (modal.open?modal:document.body).append(box);
 for(const row of rows){
  box.querySelector('[data-gain="'+row.id+'"]')?.remove();
  box.insertAdjacentHTML('beforeend',gainRows([row]));
  const el=box.lastElementChild;pulseGain(el);
  setTimeout(()=>{el.remove();if(!box.children.length)box.remove()},2050)
 }
}
function workProgress(k,old,n){
 if(n===old)return;
 const id=workId(k);
 if(storedMoveMods.has(k)||storedFrenzyMods.has(k)){
  const label=storedMoveMods.has(k)?'Power per hand':'Frenzy per hand';
  modGain(id,label,'+'+old,'+'+n,n<old)
 }else if(k===44){
  const step=wv(k),a=levelBonus(k,Math.floor(old/step)),b=levelBonus(k,Math.floor(n/step));
  if(a!==b)modGain(id,'Frenzy per hand','+'+a,'+'+b);
  else modGain(id,'Streak levels',old%step+'/'+step,n%step+'/'+step)
 }else if(k===100&&n>old){
  modGain(id,'Cats',old+'/'+wv(k),n>=wv(k)?'Panther!':n+'/'+wv(k))
 }else if(k===56)modGain(id,'Gold per route','$'+(wv(k)+old),'$'+(wv(k)+n));
 else if(k===76&&old<2)modGain(id,'Routes won',old+'/2',n+'/2')
}
function gainStreak(t,n){
 const firstFamily=t<families.length&&!levels[t];
 levels[t]+=n;bankWork(44,n);
 if(firstFamily&&work(59)){
  const earned=levels.slice(0,families.length).filter(Boolean).length*wv(59);
  modGain(workId(59),'Gold per route','$'+(earned-wv(59)),'$'+earned)
 }
}
function stampTrait(c,key){
 const idx=collection.indexOf(c.origin);
 if(idx<0)return false;
 const fresh=printed(c.origin,key);
 collection[idx]=c.origin=fresh;c.trait=fresh.trait;c.layers=fresh.layers;
 if(key)bankWork(104);
 return true
}
function afterWorkHand(s,plan){
 const scored=scoredThreatCards(plan).filter(c=>!c.reprise);
 const h=plan.cards.filter(c=>!c.reprise);
 const first=!s.workPlayed;s.workPlayed=true;
 if(h.length===1&&work(2)&&h[0].origin){
  const at=collection.length;addAnimals(...Array(wc(2)).fill(h[0].origin));
  for(const origin of collection.slice(at))s.deck.splice(Math.floor(Math.random()*(s.deck.length+1)),0,routeAnimal(origin,s));
  perkNotice('Cloning Van · '+h[0].name+' joined the deck')
 }
 if(work(13))for(const v of h){
  if(v.type===NOFAMILY)continue;
  if(new Set(scored.filter(a=>a.type===v.type).map(a=>a.species)).size>=3){
   const t=v.type,n=wv(13)*wc(13),old=levels[t]+1;
   const team=[...new Map(scored.filter(a=>a.type===t).map(a=>[a.species,a])).values()].slice(0,3);
   plan.streakRise={t,n,old,team,source:workId(13)};
   gainStreak(t,n);
   record('Family Tree · '+typeName(t)+' streak Lv '+old+' → '+(old+n)+' · +'+tenth(n*streakPower[t])+' Power per match.');
   break
  }
 }
 function raiseByMod(k,c,count=1){
  const changes=raiseDeckStars([c],wc(k)*wv(k)*count);
  if(!changes.length)return;
  const groups=plan.starGains??=[];
  const batch=groups.find(g=>g.charm===workId(k));
  if(batch)batch.changes.push(...changes);
  else groups.push({charm:workId(k),changes})
 }
 if(work(68)){
  const amounts=new Map();
  plan.cards.forEach((c,j)=>{
   const target=c.reprise?h[0]:c,n=imprintKeys(c).length*plan.plans[j].copies;
   if(n)amounts.set(target,(amounts.get(target)||0)+n)
  });
  for(const [c,n] of amounts)raiseByMod(68,c,n)
 }
 const toRaise=work(47)&&!workStat(47)&&h[0];
 if(work(24))for(let j=2;j<h.length;j++)if(scored[j-2].base===1&&scored[j-1].base===2&&scored[j].base===3)raiseByMod(24,h[j-2]);
 if(toRaise){raiseByMod(47,h[0]);putWork(47,wv(47,1))}else if(workStat(47))putWork(47,workStat(47)-1);
 if(work(58)&&h.filter(a=>a.species===s.wanted).length>=2)s.bountyClaimed=true;
 if(work(17))s.stripe=[...(s.stripe||[]),...plan.plans.map(p=>p.shade)].slice(-3);
 if(work(19)){
  const prev=s.familiesSeen?.length||0;
  s.familiesSeen=[...new Set([...(s.familiesSeen||[]),...scored.filter(c=>c.type!==NOFAMILY).map(a=>a.type)])];
  const now=s.familiesSeen.length;
  if(now>prev&&prev<5)modGain(workId(19),'Families',prev+'/5',now>=5?'+'+wv(19)+' Frenzy':now+'/5')
 }






 if(work(32)&&s.held.size){const cash=wv(32)*wc(32)*benchTimes()*s.held.size;coins+=cash;perkNotice('Reserved Parking · +$'+cash)}
 bankWork(41);bankWork(85);
 if(h.some(c=>c.base>=3))putWork(42,workStat(42)-wv(42,1));else bankWork(42);
 if(h.some(c=>highStar(c)))bankWork(102);else putWork(102,Math.floor(workStat(102)/2));
 if(work(45)&&workPairs(h))bankWork(45);
 if(work(65)&&!s.research){
  const old=s.study||[],a=old.concat(plan.plans.map((p,i)=>({s:p.shade,b:(p.threatCard||plan.cards[i]).base})));
  for(let j=2;j<a.length;j++)if(a[j].b>a[j-1].b&&a[j-1].b>a[j-2].b){
   s.research=true;for(let n=wc(65);n>0;n--)bonusPack(6,'Field Research');perkNotice('Field Research · Imprint Pack earned');break
  }
  s.study=a.slice(-2)
 }
 const edible=h.find(c=>c.trait&&!c.retired),plain=h.find(c=>!c.trait&&highStar(c));
 if(work(50)&&!s.stripped&&edible&&stampTrait(edible,null)){s.stripped=true;bankWork(50);legendary(workId(50));perkNotice('Scavenger · +'+wv(50)+' Frenzy')}
 if(work(67)&&!s.gilded&&plain&&stampTrait(plain,'gold')){s.gilded=true;perkNotice(plain.name+' · Golden')}
 if(work(100)){
  bankWork(100,countPlays(plan,c=>c.name==='Cat'));
  while(workStat(100)>=wv(100)){
   putWork(100,workStat(100)-wv(100));
   const source=h.find(c=>c.name==='Cat')||cards.find(c=>c.name==='Cat');
   const panther={...cards.find(c=>c.name==='Cat'),s:source.s};
   specialForm(panther,'Panther',wv(100,1),source.s,0);
   addAnimals(...Array(wc(100)).fill(panther));perkNotice('Nine Lives · '+wv(100,1)+'★ Panther joined your deck')
  }
 }
 if(work(82)&&workStat(82)+1>=wv(82)){breakWork(workId(82));putWork(82,0)}else bankWork(82,1)
}

// Extra seats last one deal. These modifiers are rolled once, never while previewing.
function workDeal(s){if(work(81))s.roll=levelBonus(81,Math.floor(Math.random()*6)-1)}
function workStart(){
 for(let n=wc(74);n>0&&freeSlots();n--){
  const tier=trip.hitchTier||0;
  const id=sample(newCharmIds().filter(n=>!has(n)&&charmTier(n)===tier&&!purchaseOnly(n)&&pool[n].work!==5&&!overhaul(n)&&pool[n].styleKey!=='obsess'));
  if(id!=null){
   (trip.loans??=[]).push({key:pool[id].id,left:wv(74)});
   trip.hitchTier=(tier+1)%3;installMod(id);equipWork(id)
  }
 }



 if(work(66)&&enhancements.some(availableItem)){
  const eligible=cards.filter(availableItem);
  const choices=enhancements.filter(availableItem);
   // Adoption Papers uses the same rarity roll as a Bronze Imprint Pack.
  const added=Array.from({length:wc(66)},()=>({...sample(eligible),trait:pickImprint(choices,roll(odds[0])).key}));
  addAnimals(...added);trip.openRiders=added;legendary(workId(66))
 }
}
function workOpening(s){

 if(work(57))s.markColor=sample(room.build.children?s.deck:collection).s;
 if(work(58)){const c=sample(room.build.children?s.deck:collection);s.wanted=c.species;s.wantedName=c.name}
 if(trip.openRiders){
  s.extraSeats=trip.openRiders.length;handSize+=s.extraSeats;
  for(const c of trip.openRiders){
   const i=s.deck.findIndex(x=>x.origin===c);
   if(i>=0)s.deck.push(...s.deck.splice(i,1))
  }
  delete trip.openRiders
 }
 workDeal(s);s.pickStarter=work(20)
}
function chooseStarter(s){
 if(!s?.pickStarter||!work(20))return;
 sheet('<div class="draft"><h2>Starting Grid</h2><p>Choose your previous animal. It stays in your hand.</p><div class="offerGrid fourPicks">'+s.hand.map((c,i)=>'<button class="pickReward tier0" data-starter="'+i+'">'+face(c)+'<strong>'+c.name+'</strong></button>').join('')+'</div></div>',true);
 all('[data-starter]').forEach((b,j)=>b.onclick=()=>{
  if(s!==sides[0]||!s.pickStarter)return;
  s.pickStarter=false;s.last={...s.hand[j]};delete s.last.origin;
  closeSheet();controls();showDealLinks();savePoint()
 })
}
function detourReady(s){return !!s&&hasMod('detour')&&!s.detourUsed}
function detourNotice(reason){
 const text='Detour · Blocked '+reason;
 record(text);perkNotice(text)
}
function jumpStarter(s){
 if(!s||s.jumpStarterTurn===turn||!signatureIds(0,1).length)return;
 s.jumpStarterTurn=turn;s.wind=true
}
function enemyDebuff(s,reason){
 if(consumeDetour(s,reason))return true;
 jumpStarter(s);return false
}
function consumeDetour(s,reason){
 if(!detourReady(s))return false;
 s.detourUsed=reason;
 if(s===sides?.[0])detourNotice(reason);
 return true
}
function payHazard(s){
 if(!work(8)||s.hazardTurn===turn||(s.paidHazard||0)>=wv(8))return;
 s.hazardTurn=turn;s.paidHazard=(s.paidHazard||0)+1;coins+=wc(8);perkNotice('Hazard Pay · +$'+wc(8))
}
function tradeDiscard(s,c){
 if(!c?.origin||!collection.includes(c.origin)||collection.length<=minDeck)return;
 s.tradeOffer=c;
 sheet('<div class="gearDesk"><h2>Trade Secret</h2>'+face(c)+'<p>Rescue '+c.name+' permanently for free?</p><button id="saveDiscard" class="action">Rescue for free</button><button id="keepDiscard" class="key">Keep in deck</button></div>',true);
 const finish=take=>{
  if(take){
   const i=collection.indexOf(c.origin);if(i<0)return;
   saveCritters(collection.splice(i,1));
   s.pile=s.pile.filter(x=>x!==c);s.deck=s.deck.filter(x=>x!==c);if(s.returnCard===c)delete s.returnCard;
   if(s.peek===c)delete s.peek;
   bankWork(43);perkNotice(c.name+' rescued')
  }
  delete s.tradeOffer;closeSheet();updateLeft(true);controls();savePoint()
 };
 $('#saveDiscard').onclick=()=>finish(true);$('#keepDiscard').onclick=()=>finish(false);savePoint()
}
