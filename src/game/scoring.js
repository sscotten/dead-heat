function shiftHorse(i,n,gateHit=false,preview=null){
 const positions=preview?preview.positions:pos;
 const trigger=preview?charmValue:triggerCharm;
 const travel=preview?(side,amount)=>{
  const m=positions[side]+Math.round(amount);
  positions[side]=side?m:Math.min(finishSpace,Math.max(0,m))
 }:move;
 if(!n)return;
 if(n<0){
 if(!i&&!positions[i])return;
 if(gateHit)n-=trigger(1-i,9)*pace;
 if(!preview){if(charmValue(i,1))sides[i].wind=true;if(!i)jumpStarter(sides[i])}
 }
 travel(i,n);
 if(n<0&&gateHit){
 const advance=trigger(1-i,7);
 if(advance)travel(1-i,advance*pace)
 }
}
function resolveCard(i,c,p,racers,moveBy,original=c){
 const s=racers[i],r=racers[1-i],n=c.n*p.copies;
 s.wildColor=p.wild;
 if(s.slot===0)s.venom=0;
 if(!i&&c.type===2&&ownsStyle('venom'))r.venom=(r.venom||0)+2*p.copies;
 if(s.slot===0)s.opener=Math.max(0,p.actual);
 s.loot=[];r.loot.push(...p.loot);
 for(const id of p.mud)for(let echo=0;echo<echoRewards(p.echoes);echo++)moveBy(1-i,-setbackUnits(pool[id].n,courseFor(room))*pace);
 for(const target of cardTargets(c)){
 s.bonus[target]=[];
 // The Insect counter (Bug Zapper) counts cards, so its own Echoes cannot feed it.
 s.targetPlays[target]+=target===0||target===3?p.copies:1
 }
 if(s.triple)s.triple--;s.doubleEcho=0;if(s.gateEcho)s.gateEcho--;
 s.burst=0;s.wind=s.slow=s.reverse=false;s.nextMove=0;s.nextGate=null;s.gateCharms=[];
 s.plays++;s.afterBridge=s.bridge===original;s.last={...shownCard(c,p)};s.lastAdvance=Math.max(0,p.actual);
 s.charge=p.charge;s.colorRun=p.colorRun;s.colorMove=p.colorMove;s.typeRun=p.typeRun;s.typeMove=p.typeMove;s.herdRun=p.herdRun;s.echoes=p.echoes;
 s.bestColor=Math.max(s.bestColor,p.colorRun);s.bestType=Math.max(s.bestType,p.typeRun);
 moveBy(i,p.steps);
 if(!i&&p.events.some(e=>e.owner===1&&(e.bad||e.moveDelta<0)))jumpStarter(s)
 switch(c.key){
 case 'Fox':for(let j=0;j<p.copies;j++)moveBy(1-i,-c.n*pace);break;
 case 'Bear':r.shield=false;break;
 case 'Snake':r.slow=(r.slow||0)+n;break;
 case 'Turtle':s.shield=true;break;
 case 'Salmon':s.bonus[c.target].push([n,c.name]);break;
 case 'Bee':if(c.form!=='Bee')s.raceBonus[c.target]+=n;break
 }
 if(p.push)for(let j=0;j<p.copies;j++)moveBy(1-i,-c.amount*pace);
 if(c.paint===2)s.bonus[c.bonusTarget].push([c.amount*p.copies,names[c.s]]);
}
// A preview runs the real card effects on copies, without drawing, spending or revealing rival cards.
// Cards add to the counter. Save charm multipliers for a separate step after the last card.
// Only played cards count. A Wild can fill one color slot, never a species slot.
function hasMatchingTrio(hand,field,allowWilds=false,required=3){
 if(hand.length<required)return false;
 const counts=new Map();
 let wilds=0,largest=0;
 for(const [slot,card] of hand.entries()){
  if(allowWilds&&spotColor(card,slot))wilds++;
  else{
   const key=card[field];
   if(key==null)continue;
   const count=(counts.get(key)||0)+1;
   counts.set(key,count);
   largest=Math.max(largest,count)
  }
 }
 return largest+wilds>=required
}
function hasRisingTrio(hand){
 // Keep the lowest ending rank for a single card and an increasing pair.
 let first=Infinity,second=Infinity;
 for(const {base} of hand){
  if(base<=first)first=base;
  else if(base<=second)second=base;
  else return true
 }
 return false
}
function scoreFrenzy(i,hand,plans){
 let frenzy=1,matched=false,awarded=0,ducks=sides[i].ducks||0;
 const multipliers=[];
 const side=sides[i],ids=k=>signatureIds(i,k);
 const colorTrio=!side.held.size&&hand.filter(c=>!c.reprise).length===side.hand.length&&hasMatchingTrio(hand,'s',!i,hand.length);
 plans.forEach((p,k)=>{
  const c=hand[k],last=k===hand.length-1,boosts=[];
  function boost(label,op,n,charm=null,detail=''){
   n=tenth(n);
   if(!n||(n<0&&pool[charm]?.work!==81))return;
   if(op==='×'&&charm!=null){
    if(n>1)multipliers.push({label,op,n,charm,detail,owner:i,kind:'frenzy',value:'×'+n+' Overdrive'})
   }else boosts.push({label,op:'+',n,charm,detail})
  }
  function charmBoost(rule,op,amount){
   for(const id of ids(rule))boost(pool[id][0],op,amount??pool[id].n,id,pool[id][1])
  }
  if(!k){
   
   if(side.howl)boost(ultimate?.name||'Howl','+',side.howl,null,'Nitrous · this hand');
   if(side.punchBonus)boost('Punch Card','+',side.punchBonus,null,'Redraw bonus · this hand');
   if(side.passFrenzy)boost(howlPass.name,'+',side.passFrenzy,null,'Supply Drop · this hand')
  }
  // Pay each tier at most once per hand. Completed groups stay locked through the end of this race.
  const tier=streakLevel(p.charge);
  if(tier>awarded){
   boost('Frenzy streak','+',tier-awarded,null,'One Frenzy for every '+frenzyStep+' linked segments. Locked for this route.');
   awarded=tier
  }
  if(p.herdRun&&!matched){
   matched=true;
   if(!i)boost('Animal Streak','+',levels[chorusSlot]*streakPower[chorusSlot],null,'Permanent streak upgrade · first animal match this hand');
   for(const id of ids(4))boost(pool[id][0],'+',gate*pool[id].n,id,pool[id][1])
  }
  if(c.type===0)charmBoost(15,'+',p.copies*frenzyCharms[0].n);
  if(side.rhythm&&p.echoes)boost(wildRhythm.name,'+',p.echoes*side.rhythm,null,'Supply Drop · +'+side.rhythm+' Frenzy per Echo');
  if(p.echoes)charmBoost(16,'+',echoRewards(p.echoes)*frenzyCharms[1].n);
  if(last){
   if(!i&&riding('Ice')&&new Set(plans.map(a=>a.shade)).size>=names.length)boost(mount.name,'+',fleet.ice,null,'All four colors in this hand.');
   if(inDanger())charmBoost(2,'×');
   if(new Set(hand.map(a=>a.base)).size>=3)charmBoost(8,'×');
   if(hasMatchingTrio(hand,'species',false,matchCounts['frenzy-2']))charmBoost(17,'×');
   if(colorTrio)charmBoost(18,'×')
  }
  if(!i){
   const grant=(key,n,op='+')=>{
    const id=strategy(key);
    if(id!=null)for(let j=0;j<copiesOf(key);j++)boost(pool[id][0],op,n,id,charmInfo(id))
   };
   workFrenzy(hand,plans,side,c,k,last,boost);
   if(!hijacked()&&room.build.name==='Clogger'&&c.form==='Roll'&&!c.reprise)boost('Toilet Roll','+',2,null,'Clogger · +2 Frenzy per Roll played.')
   for(const key of ['fierce','prism','end']){
    if(hasPrint(c,key)){const t=enhancements.find(t=>t.key===key);boost(t.name,'+',traits[key]*p.copies,null,t.desc)}
    if(!k&&sleeping(side,key))boost('Sleeping Giant','+',traits[key]*sleeping(side,key),workId(34),'Benched Imprint')
   }

   grant(names[c.s].toLowerCase(),p.copies*(C[names[c.s].toLowerCase()]));
   if(c.name==='Duck')grant('honk',p.copies*(C.duck));
   if(c.name==='Goose'&&ducks>=2)grant('honk',C.honk,'×');
   ducks=c.name==='Duck'?Math.min(2,ducks+1):0;
   if(c.type===3)grant('shoal',p.copies*(last?C.lastFish:C.shoal));
   if(c.base===1)grant('small',p.copies*(C.small));
   if(highStar(c))grant('heavy',p.copies*(C.heavy));
   if(c.redrawn)grant('chance',p.copies*(C.chance));
   if(last&&hasMatchingTrio(hand,'s',true,matchCounts['build-mono']))grant('mono',C.mono);
   if(k&&hand.slice(0,k).some(a=>a.species===c.species)&&new Set(hand.slice(0,k).map(a=>a.species)).size===k)grant('ark',C.ark);
   if(!k){
    grant('piggy',levelBonus('piggy',Math.floor(coins/C.piggy)));
    for(const key of ['prune','collector','obsess','roller'])grant(key,levelBonus(key))
   }
   if(last){
    grant('lightLoad',C.lightLoad*side.held.size*benchTimes());
    const rainbow=new Set(hand.map(a=>a.s)).size>=3,bio=new Set(hand.filter(c=>c.type!==NOFAMILY).map(a=>a.type)).size>=3;
    if(rainbow)grant('rainbow',C.rainbow);
    if(bio)grant('bio',C.bio);
    if(rainbow&&bio)grant('ecosystem',C.ecosystem,'×');
    if(hand.filter(a=>a.base===1).length>=matchCounts['build-tiny'])grant('tiny',C.tiny,'×');
    if(hasRisingTrio(hand))grant('chain',C.chain,'×');
    if(!side.redraws)grant('desperate',C.desperate,'×');
    if(hand.filter(a=>a.trait).length>=matchCounts['build-team'])grant('team',C.team,'×');
    if(trophyMatches(plans))grant('natural',trophyFactor(),'×')
   }
  }

  p.frenzyAdd=0;
  for(const b of boosts){
   // The first scoring beat also pays the bank from earlier hands. Only tag new gains.
   p.frenzyAdd=tenth(p.frenzyAdd+b.n-(!k&&b.label==='Frenzy streak'?streakLevel(p.beforeCharge):0));frenzy=tenth(frenzy+b.n);
   const value=signed(b.n)+' Frenzy';
   p.events.push({...b,owner:i,kind:'frenzy',value,total:p.actual,frenzy});
   p.parts.push(b.label+' '+value)
  }
  p.frenzy=frenzy
 });
 if(side.roadOverdrive&&hand.length)multipliers.push({label:'Overdrive Station',op:'×',n:side.roadOverdrive,charm:null,detail:'Supply Drop · this hand',owner:i,kind:'frenzy',value:'×'+side.roadOverdrive+' Overdrive'});
 if(side.overload&&hand.length)multipliers.push({label:'Overload',op:'×',n:side.overload,charm:null,detail:'Nitrous · reset after scoring',owner:i,kind:'frenzy',value:'×'+side.overload+' Overdrive'});
 frenzy=Math.max(1,frenzy);const subtotal=frenzy;
 // Accumulate tenths as integer units. Do not round individual Overdrive procs.
 let factor=1,units=1,scale=1;
 for(const beat of multipliers){
  beat.beforeFrenzy=frenzy;
  if(Number.isInteger(beat.n))units*=beat.n;
  else{units*=Math.round(beat.n*10);scale*=10}
  factor=units/scale;
  frenzy=Math.round(subtotal*100)*units/(100*scale);
  beat.frenzy=frenzy
 }
 return {frenzy,subtotal,factor,multipliers,ducks}
}


// Deal these marks once. Reordering, previews and restoring a save never roll new targets.
function dealHandThreat(s){
 if(room.build.legacyRoute)return;
 if(!s?.hand.length||s.threatDeal===turn||hijacked())return;
 const name=room.build.name,drawn=s.hand.slice(-Math.max(1,s.lastDraw?.count||s.hand.length));
 switch(name){
  case 'The HOA':s.hoaColor=sample([0,1,2,3]);break;
  case 'The Influencer':drawn[0].verifiedTurn=turn;break;
  case 'Lactose Intolerance':sample(drawn).coneTurn=turn;break;
  case 'Alien Invasion':sample(drawn).alienTurn=turn;break;
  default:return
 }
 s.threatDeal=turn
}
function threatMarker(c){
 if(!room||!turn||hijacked())return '';
 if(c.verifiedTurn===turn)return 'verified';
 if(c.coneTurn===turn)return 'cone';
 if(c.alienTurn===turn)return 'alien';
 return ''
}
function projectedForm(c,kind,stars,suit,type){
 const card={...c};specialForm(card,kind,stars,suit,type);
 // These are the stars to score, including any already applied hand bonus.
 card.base=stars;
 return card
}
function heldThreatCard(c){
 if(threatMarker(c)==='alien')return projectedForm(c,'Alien',2,2,NOFAMILY);
 if(c.melted)return projectedForm(c,'Puddle',0,c.s,NOFAMILY);
 return c
}
function threatBadge(c,p){
 const marker=threatMarker(c),fx=p?.handThreat;
 if(!fx&&!marker)return '';
 const symbols={
  verified:'<path d="M6 0h8v2h4v4h2v8h-2v4h-4v2H6v-2H2v-4H0V6h2V2h4Z" fill="#1288f5" stroke="#fff" stroke-width="1.6"/><path d="m4.5 10 4 4 7-8" fill="none" stroke="white" stroke-width="3"/>',
  cone:'<path d="M4 8h12l-5 12H9z" fill="#ffbe55" stroke="#3e2230" stroke-width="1.6"/><path d="M8 12h6m-5 3h4" stroke="#ad5a29" stroke-width="1.3"/><path d="M3 10V6h2V3h3V1h4v2h3v3h2v4H3Z" fill="#ffa7d6" stroke="#3e2230" stroke-width="1.7"/><path d="M7 6h2V4h3" fill="none" stroke="white" stroke-width="2"/>'
 };
 const tag=symbols[marker];
 const msg=fx?.badge;
 if(!tag&&!msg)return '';
 const badge=tag?'<g transform="translate(56 3)">'+tag+'</g>':'';
 const y=p?.up||p?.down?52:78;
 const strip=msg?'<g transform="translate(0 '+y+')"><rect x="13" width="54" height="16" rx="4" fill="'+(fx.bad?'#842438':'#14523f')+'" stroke="'+(fx.bad?'#ffada1':'#8effbf')+'" stroke-width="1.4"/><text x="40" y="11.5" font-size="10.5" text-anchor="middle" fill="#fff9ea" font-family="system-ui,sans-serif" font-weight="900">'+msg+'</text></g>':'';
 return '<svg aria-hidden="true" class="handThreatBadge" viewBox="0 0 80 112" style="position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none">'+badge+strip+'</svg>'
}

// Return adjusted copies for scoring, plus receipts for tally and commit. Each physical
// seat is assessed once. Neither Echoes nor Encore can pay, steal or transform twice.
function projectHandThreat(s,played){
 const cards=played.slice(),effects=[],name=room.build.name;
 const count=played.length-Number(!!played.at(-1)?.reprise),last=count-1;
 if(!count||hijacked()||room.build.legacyRoute)return {cards,effects};
 const note=(k,badge,bad=false,fields={})=>effects[k]={badge,bad,...fields};
 const block=label=>consumeDetour(s,label);
 const stars=(k,n,badge,bad=false,fields={})=>{
  cards[k]={...cards[k],base:Math.max(0,n)};
  note(k,badge,bad,fields)
 };
 const blank=(k,why)=>{
  if(s.washUntil>=turn||block(why))return;
  note(k,'ZERO',true,{zero:true})
 };
 const form=(k,kind,n,suit,type,bad)=>{
  cards[k]=projectedForm(cards[k],kind,n,suit,type);
  note(k,n+'★',bad,{value:cards[k].name+' '+n+'★'})
 };
 switch(name){
 case 'Time Rift':return {cards:roleRiftPreview(s,played),effects};
 case 'Late Stage Capitalism':{
  let wallet=Math.max(0,coins);
  for(let k=0;k<count;k++)if(cards[k].base>3&&!block(wallet?'$1 fee':'3★ cap')){
   if(wallet>=1){note(k,'−$1',true,{fee:1});wallet--}
   else stars(k,3,'3★',true)
  }
  break
 }
 case 'The HOA':{
  let approved=true;
  for(let k=0;k<count;k++)if(cards[k].s!==s.hoaColor){
   approved=false;
   if(cards[k].base>0&&!block('HOA fine'))stars(k,cards[k].base-1,'−1★',true)
  }
  if(approved)note(last,'+$3',false,{cash:3});
  break
 }
 case 'The Tooth Fairy':{
  const c=cards[0];
  if(c.base-(c.handBonus||0)>1&&!block('lost tooth'))
   stars(0,c.base-1,'+$1',true,{cash:1,tooth:true,value:'−1★ · +$1'});
  break
 }
 case 'The Influencer':{
  const k=cards.findIndex(c=>c.verifiedTurn===turn);
  if(k===0)stars(0,cards[0].base*2,'×2★');
  else if(k>0&&k<count)blank(k,'unverified play');
  break
 }
 case 'The Exterminator':{
  let pending=0;
  for(let k=0;k<count;k++){
   if(cards[k].form==='Splat')pending+=3;
   else if(pending&&cards[k].type===1){stars(k,cards[k].base+pending,'+'+pending+'★');pending=0}
  }
  break
 }
 case 'Lactose Intolerance':{
  for(let k=0;k<count;k++){
   const c=cards[k];
   if(c.melted||c.coneTurn===turn&&k!==last&&!block('melting cone')){
    form(k,'Puddle',0,c.s,NOFAMILY,true);
    effects[k].melt=true
   }
  }
  const held=[...s.held].find(c=>c.coneTurn===turn);
  if(held&&!block('melting cone'))s.meltHeld=held;
  break
 }
 case 'Alien Invasion':{
  const k=cards.findIndex(c=>c.alienTurn===turn);
  if(k<0||k>=count)break;
  const n=k<last?cards[k+1].base:2;
  const bad=cards[k].base>n;
  if(!bad||!block('Alien'))form(k,'Alien',n,2,cards[k-1]?.type??NOFAMILY,bad);
  break
 }
 case 'Vampire Lord':{
  const delta=Array(count).fill(0);
  for(let k=0;k<count;k++)if(cards[k].s===1){
   for(const j of [k-1,k+1])if(j>=0&&j<count&&cards[j].s!==1&&cards[j].base+delta[j]>0&&!block('star drain')){
    delta[j]--;delta[k]++
   }
  }
  delta.forEach((n,k)=>{if(n)stars(k,cards[k].base+n,signed(n)+'★',n<0)});
  break
 }
 case 'Sandworm':
  if(cards[0].type===1)stars(0,cards[0].base+4,'+4★');
  else blank(0,'Sandworm');
  break;
 case 'Cursed Mummy':
  if(count>=2){
   const c=cards[1];
   if(count>=3&&cards[0].s===c.s&&cards[2].s===c.s)stars(1,c.base*2,'×2★');
   else if(!block('Mummy'))form(1,'Mummy',0,c.s,NOFAMILY,true)
  }
  break;
 case 'Dino Escape':{
  const k=cards.findIndex(c=>c.type===2);
  if(k>=0&&k<count)blank(k,'hunted Reptile');
  break
 }
 case 'Eruption':{
  if(!surgeTurn(turn))break;
  const start=Math.max(0,Math.floor(count/2)-1);
  for(let k=start;k<Math.min(start+2,count);k++){
   if(cards[k].type===2)form(k,'Lizard',6,3,2,false);
   else if(!block('Ash'))form(k,'Ash',0,GRAY,NOFAMILY,true)
  }
  break
 }
 case 'Queen Swarm':{
  if(!surgeTurn(turn))break;
  const n=1+2*(s.workerBees||0),bad=n<cards[last].base;
  if(!bad||!block('Worker Bee')){
   form(last,'Bee',n,YELLOW,4,bad);
   s.workerBees=(s.workerBees||0)+1
  }
  break
 }
 }
 if(count<cards.length&&cards[0]!==played[0])cards[count]={...cards[0],reprise:true};
 return {cards,effects}
}

function scoredThreatCards(plan){
 return plan.cards.map((c,k)=>plan.plans[k]?.threatCard||c)
}
function settleHandThreat(s,plan){
 let fees=0;
 for(const [k,p] of plan.plans.entries()){
  const fx=p.handThreat;if(!fx)continue;
  const c=plan.cards[k];
  if(fx.tooth){
   c.base=Math.max(1,c.base-(c.handBonus||0)-1)+(c.handBonus||0);
   c.teethLost=(c.teethLost||0)+1
  }
  if(fx.melt)c.melted=true;
  fees+=fx.fee||0
 }
 if(s.meltHeld){s.meltHeld.melted=true;delete s.meltHeld}
 if(fees){coins-=fees;if(trip)trip.spent+=fees;record(room.build.name+' · −$'+fees);updateLeft(true)}
}

function projectHand(i,hand,snapshots=null,check=true,unhold=null){
 let stand=false;
 if(!i&&check&&work(89)&&hand.length){
  const probe=projectHand(i,hand,null,false,unhold);
  stand=pos[1]+chaseStep(probe)>=pos[0]
 }
 if(sides[i].encore&&hand.length)hand=hand.concat({...hand[0],reprise:true});
 const racers=sides.map(s=>({...s,loot:s.loot.slice(),auras:s.auras.slice(),bonus:s.bonus.map(a=>a.slice()),raceBonus:s.raceBonus.slice(),targetPlays:s.targetPlays.slice()}));
 if(unhold){
  racers[i].held=new Set(racers[i].held);
  racers[i].held.delete(unhold)
 }
 const positions=pos.slice();
 function projectMove(j,n){if(j===1){positions[1]+=Math.round(n);return}
 if(n<0){
 if(!positions[j])return;
 
 if(charmValue(j,1))racers[j].wind=true;
 if(!j)jumpStarter(racers[j])
 }
 positions[j]=Math.max(0,positions[j]+Math.round(n))
 }
 const played=hand;racers[i].lastStand=stand;
 const projected=i?null:projectHandThreat(racers[i],played);
 if(projected)hand=projected.cards;
 if(!i&&(work(12)||work(57)||work(91))){
  let shade=racers[i].last?.s??hand.find(a=>!hasPrint(a,'wild'))?.s;
  racers[i].modColors=hand.map(c=>shade=hasPrint(c,'wild')&&!c.dyed?(shade??c.s):c.s)
 }
 if(!i&&work(27)){
  hand=hand.slice();
  for(let j=1;j<hand.length;j++)if(hand[j].base===1)hand[j]={...hand[j],base:hand[j-1].base,borrowed:true}
 }
 const plans=hand.map((c,index)=>{
 racers[i].slot=index;
 const p=forecast(i,c,racers,positions,hand,projected?.effects[index],played[index]);
 if(c!==played[index]&&projected?.cards[index]!==played[index])p.threatCard=c;
 if(projected?.effects[index])p.handThreat=projected.effects[index];
 if(c.borrowed)p.borrowedStars=c.base;
 resolveCard(i,c,p,racers,projectMove,played[index]);
 if(snapshots)snapshots.push(activeEffects(racers));
 return p
 });
 if(hand.length){
  racers[i].lastColors=new Set(hand.map(c=>c.s)).size;
  racers[i].bestPlay=Math.max(0,...plans.map(p=>p.actual));
  racers[i].echoCount=plans.reduce((sum,p)=>sum+p.echoes,0)
 }
 const move=positions[i]-pos[i];
 const score=scoreFrenzy(i,hand,plans),frenzy=score.frenzy;
 // Apply the multiplier to forward travel once. Reversals and enemy setbacks stay unscaled.
 racers[i].ducks=score.ducks;
 // Redraws recover distance, never Power or matches. Consume only on commit.
 const regen=!i&&hand.length?racers[i].regen||0:0;
 const driven=forward(move,frenzy)+regen;
 const rally=!i&&hand.length&&driven>0&&racers[i].rally?Math.round(driven*racers[i].rally/100):0;
 const distance=driven+rally;
 if(hand.length)delete racers[i].rally;
 if(regen)delete racers[i].regen;
 positions[i]=pos[i]+distance;
 if(hand.length){racers[i].howl=0;racers[i].passFrenzy=0;racers[i].feast=0;racers[i].rhythm=0}
 racers[i].slot=0;
 return {cards:played,plans,move,...score,regen,rally,distance,racers,positions,score:distance+pos[1-i]-positions[1-i]}
}
function endHand(s){
 delete s.chainDrop;delete s.punchBonus;delete s.roadOverdrive;delete s.splitFare;
 for(const c of s.hand)unmask(s,c);
 for(const c of roleCards(s)){delete c.roadWild;delete c.requestedDrop}
 s.previous=s.hand.filter(c=>!c.retired);
 for(const c of playCards(s))if(!c.retired){c.played=true;s.pile.push(c)}
 s.hand=s.hand.filter(c=>s.held.has(c));
 s.held.clear();s.resolved=[];
 workDeal(s);
 if(s.normalSize){handSize=s.normalSize;delete s.normalSize}
 if(s.extraSeats){handSize-=s.extraSeats;delete s.extraSeats}
 // Reordering a copy of Stunt Driver affects the next deal, never the held hand.
 if(s===sides[0]&&charms.some(isCopier)&&charms.some(id=>pool[id].work===85))handSize=rideHandSize();
 if(s.returnCard){s.deck.push(s.returnCard);delete s.returnCard;handSize++;s.extraSeats=1}
 handSize=Math.max(1,handSize);$('#hand').style.setProperty('--hand-size',handSize);$('#hand').dataset.count=handSize;

 delete s.shortHand;delete s.bridge;delete s.afterBridge;delete s.encore;delete s.overload;delete s.reverseChase;
 if(s.reserved){s.deck.push(s.reserved);delete s.reserved}
 s.drawingFamily=s.familyNext;delete s.familyNext;
 if(practice&&s===sides[0])practiceDeal(s);
 refill(s);delete s.drawingFamily

}
// Scoring only touched the projected copies. Apply statuses and move each affected horse once.
function commitHand(i,plan){
 if(!i)rollTickets(plan);
 const s=plan.racers[i];
 if(!i&&detourReady(sides[0])){
  if(!s.detourUsed){
   const boost={};chaseStep(plan,plan.distance,boost);
   if(boost.detour)consumeDetour(s,'+'+tripNum(boost.detour)+' m')
  }
  if(s.detourUsed)detourNotice(s.detourUsed)
 }
 if(!i&&handGains)for(const id of new Set(charms)){
  const item=pool[id],herd=item.styleKey==='herd';
  if(!herd&&item.rule!==112)continue;
  const t=herd?0:item.target,amount=herd?C.herd:item.n;
  modGain(id,'Next '+targetName(t)+' Power','+'+sides[i].targetPlays[t]*amount,'+'+s.targetPlays[t]*amount)
 }
 s.resolved=plan.plans;
 s.peak=Math.max(s.peak,plan.distance);
 const refill=turnRedraws;
 s.redraws+=refill;
 sides=plan.racers;
 if(!i){
  trackHand(plan);
  if(s.splitFare){
   const gain=s.splitFare*new Set(plan.cards.map(c=>c.type).filter(t=>t!==NOFAMILY)).size;
   coins+=gain;showRunCash(coins);record('Split Fare · +$'+gain);perkNotice('Split Fare · +$'+gain)
  }
  if(s.overload)s.charge=bikeFloor();
  const pupils=new Map();
  plan.cards.forEach((c,k)=>{
   if(!hasPrint(c,'pupil'))return;
   const source=c.reprise?plan.cards[0]:c;
   pupils.set(source,(pupils.get(source)||0)+plan.plans[k].copies)
  });
  if(work(34))for(const c of s.held)if(hasPrint(c,'pupil'))pupils.set(c,wc(34)*benchTimes());
  for(const c of s.hand)unmask(s,c);
  settleHandThreat(s,plan);
  if(!hijacked()&&['Dino Escape','Florida Man'].includes(room.build.name))roleEvolve(s);
  settleBuild(s,plan)
  if(plan.plans.some(p=>p.events.some(e=>e.owner===1&&(e.bad||e.moveDelta<0))))payHazard(s);
  afterWorkHand(s,plan);
  // One permanent write per physical card for all of its scoring plays.
  if(pupils.size){
   const changes=[...pupils].flatMap(([c,count])=>raiseDeckStars([c],traits.pupil*count));
   if(changes.length){
    (plan.starGains??=[]).push({imprint:enhancements.find(t=>t.key==='pupil'),changes});
    record('Star Pupil · '+changes.map(({before,after})=>after.name+' +'+(after.base-before.base)+'★ → '+after.base+'★').join(', '))
   }
  }
 }
 if(!i)roleCommit(s,plan);
 record(who(i)+' · '+plan.move+' Power · '+plan.frenzy+' Frenzy · '+(plan.regen?'Braking +'+plan.regen+' m · ':'')+(plan.rally?'Rally +'+plan.rally+' m · ':'')+signed(plan.distance)+' m · '+(refill?'+'+refill+' redraw'+(refill===1?'':'s')+' · ':'')+s.redraws+' redraw'+(s.redraws===1?'':'s')+' left.');
 if(plan.distance)move(i,plan.distance);
 const setback=plan.positions[1-i]-pos[1-i];
 if(setback)move(1-i,setback);
 return refill
}
function cardOrders(indices){
 if(indices.length<2)return [indices];
 return indices.flatMap(k=>cardOrders(indices.filter(i=>i!==k)).map(tail=>[k,...tail]))
}
const orders=new Map();
function bestOrder(i,hand){
 let best=null;
 if(!orders.has(hand.length))orders.set(hand.length,cardOrders(hand.map((_,i)=>i)));
 for(const order of orders.get(hand.length)){
 const cards=order.map(k=>hand[k]),plan=projectHand(i,cards);
 if(!best||plan.score>best.score)best={cards,...plan}
 }
 return best
}
function sparks(el,layer=el){if(assist.flash)return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 // Keep draw and discard particles in the fixed flight layer. Otherwise a burst
 // at the edge of the screen can extend the page just as a Supply Drop opens.
 let origin='left:48%;top:48%;';
 if(layer!==el){
  const r=el.getBoundingClientRect();
  origin='left:'+(r.left+r.width*.48)+'px;top:'+(r.top+r.height*.48)+'px;font-size:'+getComputedStyle(el).fontSize+';'
 }
 for(let i=0;i<13;i++){
 const a=i*Math.PI*2/13,r=3+Math.random()*2.75;
 const dot=document.createElement('i');dot.className='spark';
 dot.style.cssText=origin+'background:'+(i%2?'#ffcc52':'#fffaab');
 layer.append(dot);
 const outward='translate('+Math.cos(a)*r+'em,'+Math.sin(a)*r+'em)';
 dot.animate([{transform:'scale(.3)'},{transform:outward+' rotate(45deg)',offset:.6},{transform:outward+' translateY(1.3em) scale(0)'}],{duration:410+i*14,easing:'ease-out'}).onfinish=()=>dot.remove()
 }
}
// The road, markers and pursuer all use the same chase projection. Art coordinates
// are in pixels across a 370-wide viewport; taller screens reveal more highway.
// The encounter identity selects the whole environment, independently of map position.
const roadStyles={
 bay:'882861 ff9861 ffe590 fff8bd 251732 37a8b3 15385c',
 burn:'29102e a02d46 ff812a ffe9a5 461731 fe8135 542034',
 ochre:'613562 ed6b51 ffdf7d fffac1 662448 f59946 88283b',
 storm:'101838 45447d 9cb8a9 f1ffb1 221838 898054 35344a',
 blue:'243288 4596dc ffd7a3 fff6b2 162a63 309adc 153579',
 ice:'121845 4174cb 85f2ed ddffff 152f61 a3cee9 4967a7',
 cosmos:'140e35 582479 e66577 ffc365 201340 895572 361a47',
 lava:'210e2a 831532 ff5624 ffeb69 260e29 e43719 4c1020',
 aqua:'10245c 1573a2 55ede2 fff0bb 14244c 299cb0 092d56',
 toxic:'162338 468259 b9fb44 f5ff6d 16253c 66b440 223936',
 violet:'100c2a 4f2274 bb65ef f7b7ff 1d103d 693387 281642',
 steel:'112343 345177 fa9366 82ecff 13203a 556983 1b243d',
 mint:'10132e 166467 67f7d1 9bffff 122039 309593 15234b',
 sun:'a63365 f9673c ffd65e fff7ba 662433 db6544 6e294a',
 red:'2b102b af2940 ff7166 ffd389 311629 9a454a 381834',
 blood:'140f31 572051 b73559 ff4555 170e28 663050 20102d',
 rose:'4b1657 c93470 fca788 fff0b6 41143f b64967 361a4c',
 jungle:'123f4e 28a494 ffe981 ffffbc 0a3039 72b444 0c473b',
 frost:'273f97 7bc1ee ffcef5 fff9ff 27336b c2e9ff 5879c9',
 venom:'0d2436 307759 c8f58d adff57 132036 518443 143739',
 plum:'281246 852680 ff77a3 fff594 1d0e39 933969 2c1648',
 honey:'9d3750 f09932 fffa8a fff9b9 5a2736 ffbc32 9c4031',
 disco:'1c104f 8e237e f774a0 5dfaff 1b1042 7b3779 181541',
 fair:'4637a0 c450a0 ffa879 fff236 382056 be62ac 3b3271',
 slime:'142635 57744a e9cd65 c2f575 252138 986029 3e2133',
 grease:'512044 b74a31 ffb639 fff48c 381127 b46223 56202c'
};
const roadSets=new Map(`Wildfire|Cinder Ridge|burn|forest|fireline|snag|ember
Rockslide|Red Canyon|ochre|classic|mesa|rock|cactus
Tornado|Twister Alley|storm|farm|funnel|mill|hay
Tidal Wave|Breaker Point|blue|coast|breakers|lighthouse|palm
Blizzard|Moon Pines|ice|classic|snow|spruce|snow
Meteor Rain|Impact Basin|cosmos|lunar|comets|meteor|spike
Eruption|Caldera Run|lava|peaks|volcano|ember|spike
Supercell|Thunder Grid|storm|towers|bolts|pylon|coil
Megaflood|Drowned Delta|aqua|city|flood|buoy|roof
Alien Invasion|Crop Circle County|toxic|farm|saucers|hay|beam
Black Hole|Event Horizon|violet|space|singularity|shard|star
AI Uprising|Assembly Row|steel|factory|mech|gear|coil
Time Rift|Split Meridian|mint|spires|rift|clock|shard
Solar Flare|Helios Array|sun|lunar|corona|panel|pylon
Moon Crash|Lunar Fault|ice|lunar|moonfall|meteor|spike
Evil Dictator|Iron Square|red|fort|rally|flag|bunker
Mad Scientist|Serum Works|toxic|factory|lab|flask|coil
Pirate King|Black Sail Bay|bay|coast|galleon|palm|cask
Vampire Lord|Bloodmoon Pass|blood|crags|castle|grave|thorn
Evil Chef|Inferno Kitchen|burn|town|kitchen|knife|pepper
Florida Man|Gator Alley|jungle|bog|gator|palm|reed
Harambe's Revenge|Canopy Heights|jungle|jungle|ape|palm|idol
Kraken|Shipwreck Strait|aqua|coast|arms|mast|buoy
Sandworm|Dune Sea|ochre|dunes|worm|rib|rock
Dragon|Wyvern Peaks|lava|crags|wings|spire|ember
Yeti|Frostbite Summit|frost|peaks|yeti|ice|spruce
Hydra|Venom Marsh|venom|bog|serpent|reed|egg
Zombie Horde|Dead End|toxic|ruins|cemetery|grave|hand
Windows Update|Reboot Boulevard|blue|towers|reboot|pylon|coil
Haunted Doll|Porcelain Lane|rose|town|manor|bear|block
Grim Reaper|Last Ferry|violet|bog|scythe|lantern|grave
Cursed Mummy|Scarab Sands|sun|dunes|pyramid|obelisk|palm
Karen|Manager Lane|rose|town|mall|lamp|arrow
Dino Escape|Raptor Valley|jungle|peaks|sauropods|egg|fern
Killer Bees|Honeycomb Hill|honey|meadow|hives|flower|hive
Serial Killer|Dead Signal|blood|forest|cabin|snag|signal
Clown Car|Funhouse Freeway|fair|fair|wheel|balloon|drum
Rat King|Ratwater Wharf|steel|ruins|rat|cask|pipe
Sky Sharks|Cloud Reef|blue|cloud|sharks|fin|cloud
Acid Rain|Corrosion Creek|venom|factory|acid|barrel|pipe
Mirror World|Silver Divide|frost|spires|mirrors|shard|crystal
Crypto Crash|Token Falls|red|city|ticker|coin|crystal
Hungry Forest|Gnawing Grove|jungle|forest|tree|jaw|mushroom
Mutant Pizza|Pepperoni Plaza|sun|town|pizza|slice|pepper
Late Stage Capitalism|Buyout Plaza|steel|city|bank|coin|lamp
Clogger|Sewer Spillway|slime|factory|drains|pipe|plunger
The Catfather|Little Kibble|blood|crags|kibble|fishbone|lamp
The HOA|Cul-de-sac of Doom|steel|city|suburb|notice|lamp
The Tooth Fairy|Cavity Canyon|rose|city|dental|molar|coin
The Influencer|Clout Coast|frost|spires|clout|like|crystal
The Exterminator|Bugsy Boulevard|honey|meadow|fumigation|swat|hive
Lactose Intolerance|Rocky Road|ice|peaks|parlor|scoop|spruce
Obesity|The Grease Pit|grease|town|diner|burger|fries
Mothership|Contact Zero|mint|space|carrier|beam|shard
Time Eater|Midnight Bell|steel|spires|belfry|clock|star
Doppelbus|Wrong Way|plum|city|reflection|arrow|lamp
Prism King|Spectrum Summit|disco|spires|prism|crystal|shard
Titan Rex|Fossil Badlands|ochre|ridge|skull|rib|egg
Bass Kraken|Subwoofer Sound|disco|coast|sound|speaker|buoy
Gold Goblin|Gilded Gorge|honey|crags|gold|coin|crystal
Star Engine|Orbital Launchway|cosmos|space|rocket|pylon|panel
Doom Duck|Bathwater Bay|fair|cloud|duck|bubble|buoy
Night Sun|Eclipse Road|blood|peaks|eclipse|lantern|spike
Queen Swarm|Royal Apiary|honey|jungle|queen|hive|flower
King Hydra|Serpent Citadel|venom|fort|heads|idol|reed
Hellhound|Brimstone Gate|lava|fort|gate|spike|ember
Lady Luck|Jackpot Strip|rose|city|casino|dice|coin
Entropy|The Last Light|cosmos|space|entropy|shard|star
Overlord|The Final March|red|city|citadel|bunker|flag`.split('\n').map(s=>{
 const [name,title,style,land,feature,left,right]=s.split('|');
 const [top,middle,horizon,light,dark,near,deep]=roadStyles[style].split(' ').map(x=>'#'+x);
 return [name,{title,style,land,feature,left,right,top,middle,horizon,light,dark,near,deep}]
}));
