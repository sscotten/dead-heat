function animate(el,key){el.classList.remove(key);void el.offsetWidth;el.classList.add(key)}
function hit(n){animate($('#ch'+n),'hit');tone(920,.16,.08)}
function triggerCharm(i,rule){
 const ids=matchingCharms(i,rule);
 if(i===0)ids.forEach(hit);
 else if(ids.length)animate($('#enemy'),'hit');
 return ids.reduce((total,id)=>total+pool[id].n,0)
}
const flood=()=>!hijacked()&&room.boss?.key==='flood'&&surgeTurn(turn);
const who=i=>i?room.build.name:'You';
function record(msg){historyLog.unshift('R'+turn+' · '+msg)}
function describeState(i){
 const s=sides[i],out=[];
 if(stunned&&i)out.push('Stunned');
 for(const a of new Set(s.auras.map(a=>a.name+' '+turnCount(a.until-turn+1))))out.push(a);
 if(s.shield)out.push('Shield');
 if(s.nextMove)out.push('Next +'+s.nextMove);
 if(s.reverse)out.push('Reverse');
 if(s.wind&&charmValue(i,1))out.push('Wind +'+charmValue(i,1));
 if(s.wind&&signatureIds(i,1).length)out.push('Jump Starter +'+playCount(charmValue(i,101)));
 if(s.loot.length)out.push('Net +'+s.loot.reduce((v,[,m])=>v+m,0)+' m');
 if(s.slow)out.push('Slow −'+penalty(s.slow));
 s.raceBonus.forEach((n,t)=>{if(n)out.push(targetName(t)+' +'+n+' this route')});
 if(s.last&&playCards(s).some(c=>c.paint===1&&c.s===s.last.s))out.push(names[s.last.s]+' ready');
 for(const t of new Set(matchingCharms(i,13).map(id=>pool[id].target)))out.push(targetName(t)+' '+s.targetPlays[t]%3+'/3');
 s.bonus.forEach((effects,j)=>{
 const total=effects.reduce((sum,[n])=>sum+(n<0?-penalty(-n):n),0);
 if(total)out.push(effectName([j,total]))
 });
 return out.join(' · ')
}
// Bar sizes determine presentation only. Scores have no tier or streak ceiling.

let frenzyStep=defaultFrenzyStep;
const streakLevel=charge=>Math.floor(charge/frenzyStep);
const lockedCharge=charge=>streakLevel(charge)*frenzyStep;
const echoRewards=echoes=>Math.ceil(echoes/2);
const echoText=n=>n+' '+(n===1?'Echo':'Echoes');
// One score plan drives hand previews, the count-up and actual movement.
function forecast(i,c,sidesAtPlay=sides,positions=pos,hand=sidesAtPlay[i].hand,handThreat=null,original=c){
 const s=sidesAtPlay[i],other=sidesAtPlay[1-i],behind=inDanger(),matches=cardTargets(c);
 // The projection includes any effects that slow or repel the threat.
 const wash=!i&&s.washUntil>=turn;
 const ids=k=>signatureIds(i,k),onType=id=>pool[id].target===c.type;
 const first=s.slot===0,last=s.slot===hand.length-1;
 const link=ids(6).find(id=>onType(id));
 const k=s.slot,wild=!i&&spotColor(c,k);
 const bridge=!i&&(s.bridge===original||s.afterBridge);
 // Only active cards participate. A leading Wild can look ahead through other Wilds.
 const shade=hasPrint(c,'wild')&&!c.dyed?(s.last?.s??hand.find(a=>!hasPrint(a,'wild'))?.s??c.s):c.s;
 const party=!i&&riding('Party');
 const colorRun=s.last&&(party?k>0&&s.last.s!==shade:bridge||!i&&first&&sleeping(s,'wild')||s.last.s===c.s||wild||s.wildColor)?s.colorRun+1:0;
 // The played order omits held cards. Each rising edge qualifies both ends,
 // including the start of a new run after a break. A replay never forms an edge.
 const tankCard=!i&&riding('Tank')&&!c.reprise;
 const tankRise=tankCard&&k>0&&!hand[k-1].reprise&&hand[k-1].base<c.base;
 const tank=tankRise||(tankCard&&k+1<hand.length&&!hand[k+1].reprise&&c.base<hand[k+1].base);
 // Check adjacent active cards in this hand only. Echoes do not create new pairs.
 const limoMove=!i&&riding('Limo')&&k>0&&hand[k-1].base===c.base?fleet.limoMove:0;
 const typeRun=s.last&&s.last.type!==NOFAMILY&&c.type!==NOFAMILY&&(bridge||!i&&first&&sleeping(s,'albino')||s.last.type===c.type||link!=null||hasPrint(s.last,'albino')||hasPrint(c,'albino'))?s.typeRun+1:0;
 const familyReason=typeRun&&s.last.type!==c.type?familyLinkReason(s.last,c,bridge,link):'';
 const copy=!i&&k===1&&ownsStyle('copy')&&s.last?.species!==c.species;
 // Only real plays advance a chain. Species IDs cover dyes, copies and custom animals.
 const herdRun=(bridge&&s.last||copy||c.species&&s.last?.species===c.species)?s.herdRun+1:0;
 // Equal stars can keep the meter alive without extending color or family.
 const limoSegments=limoMove?fleet.limoSegments:0;
 const links=Number(colorRun>0)+Number(typeRun>0)+limoSegments;
 // The first card of a race has no predecessor to match. Preserve Rocket's carried partial bar.
 let charge=links?s.charge+links:!i&&!s.plays&&(riding('Rocket')||hasMod('tank'))?s.charge:lockedCharge(s.charge);
 // Pay once after the last active card's normal match or reset, before scoring Frenzy.
 const relay=!i&&last?wc(99)*wv(99):0;
 charge+=relay;
 // Only multiply the Power award. Streak length and meter progress stay unscaled.
 const duo=!i&&hand.length===C.duoSize?strategy('duo'):null;
 const matchFactor=(duo==null?1:C.duo**copiesOf('duo'))*(!i&&colorRun&&typeRun&&work(16)?wv(16)**wc(16):1);
 const colorMove=matchFactor*(colorRun+(!i&&colorRun&&c.s>=0?levels[colorSlot(c.s)]*streakPower[colorSlot(c.s)]:0));
 const typeMove=matchFactor*(typeRun+(!i&&typeRun&&c.type>=0?levels[c.type]*streakPower[c.type]:0));
 const extraEchoes=[...s.wind?ids(1):[],...c.redrawn?ids(10):[],...ids(13).filter(id=>onType(id)&&s.targetPlays[c.type]%3===2)];
 const extraBoss=0;
 const extraGate=(s.chainDrop||0)+(s.doubleEcho?2*s.doubleEcho:0)+(s.gateEcho?1:0);
 const extras=[];
 if(!i){
  workEchoes(extras,c,s,hand,k,first,last,colorRun,typeRun,herdRun);
  if(first&&sleeping(s,'twin'))extras.push(['w34',traits.twin*sleeping(s,'twin')]);
  if(last&&hand.length<=C.shotgunLimit&&ownsStyle('shotgun'))extras.push(['shotgun',C.shotgun*copiesOf('shotgun')]);
  if(c.base===1&&ownsStyle('colony'))extras.push(['colony',C.colony*copiesOf('colony')]);
  if(c.type===4&&ownsStyle('hive'))extras.push(['hive',C.hive*copiesOf('hive')]);
  if(ownsStyle('apex')&&k===hand.findIndex(a=>a.base===Math.max(...hand.map(a=>a.base))))extras.push(['apex',C.apex*copiesOf('apex')])
 }
 const echoes=extras.reduce((n,pair)=>n+pair[1],0)+(hasPrint(c,'twin')?traits.twin:0)+extraBoss+extraGate+herdRun+Number(s.echo||0)+extraEchoes.reduce((sum,id)=>sum+pool[id].n,0),copies=1+echoes;
 const rabbit=c.base===1?ids(0)[0]:null,base=rabbit!=null?pool[rabbit].n:c.base;
 const frost=ids(11).find(onType),mud=ids(9),loot=[];
 let echoPower=0,perEarlier=0;


 const push=c.paint===1&&colorRun?c.amount*pace*copies:0;
 const steal=c.key==='Fox'?c.n*pace*copies:0,pushBlocked=false,pushActual=push;
 const events=[],parts=[];
 let up=0,down=0,total=0;
 function beat(label,value,charm,kind,repeat,detail,owner=i,destination='card',earnings=0){
 events.push({label,value,total,charm,kind,repeat,detail,owner,destination,earnings});
 parts.push(label+' '+value)
 }
 function charmBeat(id,value,destination,earnings=0){
  beat(pool[id][0],value,id,null,null,null,i,destination,earnings)
 }
 function add(m,label,charm,repeat,detail,owner=i,destination='move'){
 if(!m&&!repeat||wash&&m<0&&!repeat)return;
 total+=m;
 if(!repeat){if(m>0)up+=m;else down-=m;}
 beat(label,signed(m)+' Power',charm,repeat?'echo':null,repeat,detail,owner,repeat?'card':destination);
 if(!repeat)events.at(-1).moveDelta=m
 }
 function boost(rule,condition){
 if(condition)for(const id of matchingCharms(i,rule)){
 const target=pool[id].target;
 if(target!=null&&!matches.includes(target))continue;
 if(rule===13&&s.targetPlays[target]%3!==2)continue;
 add(pool[id].n*pace,pool[id][0],id)
 }
 }
 const extra={
 Koi:behind?c.n*pace:0,Bear:behind?c.n*pace:0,
 Shark:Math.max(0,baseAdvance(room,stage,turn)-positions[0]+positions[1]),Penguin:behind?c.n*pace:0,
 Gecko:Math.max(0,other.lastAdvance-c.n*pace),Moth:gate<gates.length?c.n*pace:0
 };
 function card(repeat){
 if(repeat)add(((base+(tank?c.base:0))*(frost==null?1:1+repeat)+colorMove+typeMove+(hasPrint(c,'giant')?traits.giant:0)+echoPower+perEarlier*repeat)*pace,c.name+' Echo '+repeat,frost,repeat);
 else {
  total=c.base*pace;beat('Base '+c.base+' × '+pace,'='+total+' Power');
  if(colorMove){
   if(duo!=null)charmBeat(duo,'×'+matchFactor+' Color','color');
   total+=colorMove*pace;
   beat(names[shade]+(party?' switch':' match'),'+'+(colorMove*pace)+' Power',null,'color')
  }
  if(typeMove){
   if(duo!=null)charmBeat(duo,'×'+matchFactor+' Family','type');
   total+=typeMove*pace;
   beat(typeName(c.type)+' match','+'+(typeMove*pace)+' Power',null,'type')
  }
 }
 if(c.paint===0&&s.slot===0)add(c.amount*pace,names[c.s]+' opener');
 if(c.key==='Draw'&&s.slot===hand.length-1)add(c.n*pace,c.name+' finish');
 if(c.paint===3&&behind)add(c.amount*pace,'Close call');
 if(c.key==='Fox'){add(c.n*pace,'Steal')
 }else if(!repeat||c.key!=='Bear')add(extra[c.key],c.name);
 }
 card(0);
 const foe=room.build;
 function markBoss(label,value,bad,detail=room.boss?bossEffect(room.boss):''){
  beat(label,value,null,null,null,detail,1);
  Object.assign(events.at(-1),{boss:true,bad})
 }
 if(extraBoss)markBoss(foe.curse,'+'+echoText(extraBoss),false);
 if(s.gateEcho)beat(bossSites.tiny.name,'+1 Echo',null,null,null,bossSites.tiny.desc);
 if(s.chainDrop)beat('Chain Reaction','+'+playCount(s.chainDrop),null,null,null,'Extra plays this hand.');
 if(s.doubleEcho)beat(bossSites.dj.name,'+'+2*s.doubleEcho+' Echoes',null,null,null,bossSites.dj.desc);
 const shift=hijacked()?0:foe.score?.({i,c,hand,first,last,middle:k===1,s,other,behind})||0;
 if(shift&&!(shift<0&&!i&&(wash||consumeDetour(s,'Power loss'))))add((shift<0?-penalty(-shift,copies):shift)*pace,foe.name,null,null,hazardText(foe),1);
 if(!i&&c.borrowed)charmBeat(workId(27),c.base+'★','move');
 if(!i&&c.handBonus)charmBeat(strategy('shine'),'+'+c.handBonus+'★','card');
 if(rabbit!=null)add((base-c.base)*pace,pool[rabbit][0],rabbit,null,null,i,'card');
 if(typeRun&&link!=null&&s.last&&s.last.type!==c.type)charmBeat(link,'link','type');
 for(const id of extraEchoes)charmBeat(id,'+'+playCount(pool[id].n),'echo');
 for(const [id,n] of s.loot)add(n,pool[id][0],id);
 if(first)for(const id of signatureIds(1-i,3))add(-other.lastColors*penalty(pool[id].n,copies)*pace,pool[id][0],id,null,null,1-i);
 if(last){
 for(const id of ids(5))add(s.redraws*pool[id].n*pace,pool[id][0],id);
 if(new Set(hand.filter(c=>c.type!==NOFAMILY).map(c=>c.type)).size>=3)for(const id of ids(7))add(s.opener,pool[id][0],id)
 }
 // Water Pump and Fish Tank grow after every play, including the current card's Echoes.
 for(const id of ids(12).filter(onType)){
  perEarlier+=pool[id].n;
  add(s.targetPlays[c.type]*pool[id].n*pace,pool[id][0],id)
 }
 if(!i){
 
 if(riding('Blaze')&&c.base===1)add(pace*fleet.fire,mount.name);
 if(tank)add(c.base*pace,mount.name,null,null,'Part of a rising pair. Double this animal’s star Power.');
 if(limoMove){
  // Its own gold star tag replaces the generic green buff sticker.
  total+=limoMove*pace;
  beat(mount.name,signed(limoMove*pace)+' Power',null,null,null,'Matching '+c.base+'★ cards add +'+segmentText(limoSegments)+'. Echoes do not repeat this bonus.');
  events.at(-1).moveDelta=limoMove*pace
 }
 if(s.burst||s.rush)add((s.burst||s.rush)*pace,ultimate.name)
 }
 const cashKeys=['gold','bags'].filter(key=>hasPrint(c,key));
 const cashImprint=cashKeys.reduce((n,key)=>n+traits[key]*copies,0);
 let cash=i?0:cashImprint+(ownsStyle('bounty')?C.bounty*echoRewards(echoes):0);
 if(handThreat&&!handThreat.zero){
  const {badge,bad,value,cash:gift=0,fee=0,tooth=false}=handThreat;
  cash+=gift;
  beat(foe.name,value||badge,null,null,null,room.boss?bossEffect(room.boss):hazardText(foe),1,gift||fee?'cash':'card',gift-fee);
  Object.assign(events.at(-1),{bad,tooth,boss:!!room.boss})
 }
 if(!i){
  function gift(key,n){const id=strategy(key);if(id!=null)add(n*pace*copiesOf(key),pool[id][0],id)}
  function emit(key,text,destination,earnings){const id=strategy(key);if(id!=null)charmBeat(id,text,destination,earnings)}
  cash+=modCardAward(c,s,hand,k,first,add,emit,copies,n=>{echoPower+=n});
  if(relay)emit('w99','+'+relay+' segment','frenzy');
  if(colorRun&&typeRun&&work(16))emit('w16','×'+wv(16)+' both','color');
  if(c.type===0){perEarlier+=C.herd*copiesOf('herd');gift('herd',C.herd*s.targetPlays[0])}
  echoPower+=perEarlier*s.targetPlays[c.type]||0;
  if(first){gift('shelter',C.shelter*levelOf('shelter'));gift('habit',C.habit*(s.spent||0))}
  if(c.type===2)emit('venom','−'+Math.round((1-.81**copies)*100)+'% speed','threat');
  for(const id of signatureIds(0,3))if(hand.findIndex(a=>a.s===c.s)===s.slot)charmBeat(id,'−'+Math.round((1-.92**pool[id].n)*100)+'% speed','threat');
  for(const id of signatureIds(0,14))if(matches.includes(pool[id].target))charmBeat(id,'−'+Math.round((1-.8**(pool[id].n*copies))*100)+'% speed','threat');
  for(const key of cashKeys){const t=enhancements.find(t=>t.key===key),amount=traits[key]*copies;beat(t.name,'+$'+amount,null,null,null,t.desc,i,'cash',amount)}
  if(first&&work(34)&&s.held.size){
   const gold=sleeping(s,'gold')*traits.gold+sleeping(s,'bags')*traits.bags;
   if(gold){cash+=gold;emit('w34','+$'+gold,'cash',gold)}
   gift('w34',sleeping(s,'giant')*traits.giant/wc(34))
  }
  if(hasPrint(c,'giant'))add(traits.giant*pace,'Giant');
  if(hasPrint(c,'twin'))beat('Twin','+'+echoText(traits.twin),null,null,null,prints(c).find(t=>t.key==='twin').desc);
  if(echoes){const coins=C.bounty*echoRewards(echoes);emit('bounty','+$'+coins,'cash',coins)}
  for(const [key,n] of extras)emit(key,'+'+playCount(n),'echo');
  if(copy)emit('copy','Animal match','herd');
  if(!party&&colorRun&&s.last.s!==c.s&&!hasPrint(c,'wild')&&!hasPrint(s.last,'wild')){
   if(ownsStyle('wings')&&(s.last.type===2||c.type===2))emit('wings','Color match','color');
   else if(first||s.slot===1)emit('paint','Color match','color')
  }
 }
 if(first&&s.venom)add(-penalty(s.venom,copies)*pace,'Oil Slick',strategy('venom'),null,'Slowed by Reptiles.',1-i);

 if(s.feast)add(s.feast*pace,trailFeast.name,null,null,'Supply Drop · every animal this hand');
 if(s.drag)add(-penalty(s.drag,copies)*pace,ultimate.name);
 for(const a of s.auras)if(a.until>=turn&&(a.target==null||matches.includes(a.target)!==!!a.invert))add((a.n<0?-penalty(-a.n,copies):a.n)*pace,a.name,null,null,(a.until-turn+1)+(a.until===turn?" turn left":" turns left"));
 for(const target of matches){
 for(const [value,label] of s.bonus[target])add((value<0?-penalty(-value,copies):value)*pace,label,null,null,"Next "+targetName(target)+" only");
 add(terrain[target]*pace,terrainNames[target].join(' + ')||'Location',null,null,targetName(target)+' · rest of route');
 add(s.raceBonus[target]*pace,targetName(target)+' route bonus')
 }
 add((s.nextMove-(s.gateCharms||[]).reduce((n,id)=>n+pool[id].n,0))*pace,s.nextGate||'Route bonus',null,null,'Location · next card only');
 for(const id of s.gateCharms||[])add(pool[id].n*pace,pool[id][0],id);
 add(-penalty(s.slow,copies)*pace,'Slow');
 if(!i&&!wash&&flood()&&c.type!==3&&!consumeDetour(s,'Flood')){add(-penalty(strike.flood,copies)*pace,room.boss.curse,null,null,bossEffect(room.boss),1);Object.assign(events.at(-1),{boss:true,bad:true})}
 boost(0,animals[c.animal]?.name==='Rabbit');boost(1,s.wind);boost(2,behind);boost(6,true);
 boost(8,!s.plays);boost(5,turn===1&&last);boost(10,c.redrawn);boost(13,true);
 if(!s.plays)for(const id of matchingCharms(1-i,3))add(-penalty(pool[id].n,copies)*pace,pool[id][0],id,null,null,1-i);
 for(const id of matchingCharms(1-i,11))if(matches.includes(pool[id].target))add(-penalty(pool[id].n,copies)*pace,pool[id][0],id,null,null,1-i);
 const echoStart=events.length;
 for(let repeat=1;repeat<=echoes;repeat++)card(repeat);
 const echoEnd=events.length;
 for(const id of signatureIds(1-i,14).filter(onType)){
 const n=wash?0:Math.min(Math.max(0,total),penalty(pool[id].n,copies)*pace);
 if(n){add(-n,pool[id][0],id,null,null,1-i);loot.push([id,n])}
 }
 if(echoes)for(const id of mud)charmBeat(id,'push '+echoRewards(echoes)*setbackUnits(pool[id].n,courseFor(room))*pace+' m','threat');
 const raw=Math.max(0,total);
 let reverse=s.reverse;
 let change=hijacked()?null:bossRule(room.build.key,i,s,other,hand,c,first,last,colorRun,typeRun);
 if(!i&&change&&(change.back||change.factor<1)&&consumeDetour(s,foe.curse))change=null;
 function adjust(factor,meters,label,desc){
  const start=Math.max(0,total);
  total=start*factor+meters;
  const delta=Math.round(total)-Math.round(start);
  up+=Math.max(0,delta);down+=Math.max(0,-delta);
  markBoss(label,meters?'+'+meters+' Power':'×'+factor,factor<1,desc);
  events.at(-1).moveDelta=delta
 }
 if(s.triple){adjust(3,0,bossSites.beam.name,bossSites.beam.desc);events.at(-1).boss=false}
 if(change?.back){
  reverse=true;
  markBoss(foe.curse,'Reverse',true)
 }else if(change&&(change.factor!=null||change.meters)){
  adjust(change.factor??1,change.meters??0,foe.curse,bossEffect(foe))
 }
 if(handThreat?.zero&&!wash){
  const delta=-Math.max(0,total);total=0;
  beat(foe.name,'0 Power',null,null,null,hazardText(foe),1);
  Object.assign(events.at(-1),{bad:true,moveDelta:delta})
 }
 const steps=Math.round(Math.max(0,total))*(reverse?-1:1);
 const blocked=false;
 const actual=blocked?0:Math.max(-positions[i],steps);
 const echoReason=!echoes?'':copy?'Dual Exhaust':herdRun?'Same animal':hasPrint(c,'twin')?'Twin':extraGate?(s.chainDrop?'Chain Reaction':s.doubleEcho?bossSites.dj.name:bossSites.tiny.name):s.echo?ultimate?.name||'Nitrous':pool[extraEchoes[0]??strategy(extras[0]?.[0])]?.[0]||'Mod';
 return {side:i,shade,tank,tankRise,tankPower:tank?c.base*pace:0,limoMove,limoSegments,relay,echoReason,beforeCharge:s.charge,charge,links:links+relay,cash,wild,copy,extraEcho:s.echo,loot,mud,steps,actual,push,pushActual,pushBlocked,steal,parts,up,down,reverse,blocked,events,echoStart,echoEnd,colorRun,colorMove,typeRun,typeMove,familyReason,herdRun,echoes,copies,raw,base}
}
// Describe the combined effect when Echo also repeats a non-movement ability.
function playSummary(c,p){
 if(c.trait)return traitOf(c).name;
 if(isBasic(c))return 'Power '+c.base;
 if(!p.echoes)return c.summary;
 const n=c.n*p.copies;
 if(c.key==='Salmon'||c.key==='Bee')return targetedAbility(c.key,c.target,n).summary;
 if(c.key==='Draw')return 'Last in hand +'+n;
 if(c.key==='Snake')return 'Slow surge '+Math.round(100*(1-.9**n))+'%';
 if(c.key==='Fox')return 'Steal '+c.n+' ×'+p.copies;
 if(c.key==='Koi'||c.key==='Moth'||c.key==='Penguin')return c.summary.replace('+'+c.n,'+'+n);
 return c.summary
}
function colorSummary(c,p){
 if(isBasic(c))return typeName(c.type)+' · Power '+c.base;
 const n=c.amount*p.copies;
 if(c.paint===0)return '+'+n+' if played first.';
 if(c.paint===2)return 'Next '+targetName(c.bonusTarget)+' +'+n+'.';
 if(c.paint===3)return '+'+n+' within one base advance.';
 if(p.push){
 if(p.pushActual)return (p.pushBlocked?'Break shield · ':'')+'Push back '+p.pushActual+' m.';
 return p.pushBlocked?'Break shield.':'Rival at start.'
 }
 return c.bonus
}
function streakClass(p){
 if(p.herdRun)return 'dual hasHerd'+(p.colorRun&&p.typeRun?' triple':'');
 return p.colorRun?(p.typeRun||p.echoes?'dual':'colorOnly'):p.typeRun||p.echoes?'typeOnly':''
}
function matchTags(p){
 const tags=[];
 if(p.colorMove+p.typeMove)tags.push(['moveTag'+(!p.colorMove?' familyMove':p.typeMove?' bothMove':''),'+'+(p.colorMove+p.typeMove),'Power']);
 if(p.limoMove)tags.push(['limoTag','+'+p.limoMove,'Power']);
 if(p.echoes)tags.push(['echoTag','+'+p.echoes,p.echoes===1?'Echo':'Echoes']);
 if(p.frenzyAdd)tags.push(['frenzyTag',signed(p.frenzyAdd),'Frenzy']);
 if(!tags.length)return '';
 return '<div class="rewards" aria-hidden="true">'+tags.map(([cls,n,label])=>'<em class="'+cls+'">'+markers.combo(cls)+n+(handSize>5?'':' '+label)+'</em>').join('')+'</div>'
}
const streakRows=[
 {id:'color',name:'Color',label:c=>names[c.s],key:'colorRun',bonus:s=>s.colorMove,unit:'Power',sign:'+'},
 {id:'type',name:'Family',label:c=>typeName(c.type),key:'typeRun',bonus:s=>s.typeMove,unit:'Power',sign:'+'},
 {id:'herd',name:'Animal',label:c=>c.name,key:'herdRun',bonus:s=>s.herdRun,unit:'Echo',sign:'+'}
];
// Show the locked bonus separately from progress toward the next level.
function showFrenzyStreak(state,finalCharge,locking=false){
 const meter=$('#chainGauge');
 if(meter.querySelectorAll('.fuse i').length!==frenzyStep){
  const flame='<svg aria-hidden="true" viewBox="0 0 15 18" shape-rendering="crispEdges"><path fill="#fa4235" d="M6 0h2v2h2v3h2v4h1V7h1v3h1v5h-2v2h-3v1H4v-1H2v-2H0V9h1V7h2v3h1V6h2z"/><path fill="#ff9729" d="M7 4h1v3h2v4h2v-1h1v5h-2v2H4v-1H2v-5h2v2h1V9h2z"/><path fill="#fff392" d="M7 10h1v2h2v2h1v2H9v2H6v-1H5v-3h2z"/></svg>';
  meter.innerHTML='<b class="frenzyName">'+flame+'FRENZY</b><strong class="bank"></strong><div class="fuse">'+'<i></i>'.repeat(frenzyStep)+'</div><b class="segments"></b>'
 }
 const now=state.charge,end=finalCharge??now,tier=streakLevel(now);
 // Only draw the next threshold. The badge counts every level the hand will lock.
 const current=locking?frenzyStep:now%frenzyStep,gain=streakLevel(end)-tier;
 const projected=locking||gain>0?frenzyStep:end%frenzyStep;
 meter.querySelectorAll('.fuse i').forEach((pip,k)=>{
  const mark=k<current?(k<projected?'burning':'lost'):k<projected?'pending':'';
  if(pip.className!==mark)pip.className=mark
 });
 meter.querySelector('.bank').textContent='+'+tier;
 const label=meter.querySelector('.segments');
 const ready=gain>0;
 meter.classList.toggle('locking',locking);
 label.classList.toggle('levelReady',ready||locking);
 label.textContent=locking?'LOCKED!':ready?'+'+gain+' FRENZY':'';

 meter.dataset.locked=tier;
 meter.dataset.charge=now;
 meter.dataset.preview=end;
 meter.classList.toggle('litUp',tier>0);
 meter.style.setProperty('--tier',Math.min(6,tier));

 const describe=n=>'+'+streakLevel(n)+' locked · '+n%frenzyStep+'/'+frenzyStep;
 const title='Now '+describe(now)+' · End '+describe(end)+routeFuelHint(meter,end);
 const detail='Frenzy multiplies the whole hand after Echoes. '+(riding('Party')?'Changing colors or matching family adds 1 segment, both add 2.':'Color or family adds 1 segment, both add 2.')+(riding('Limo')?' Matching stars in this hand add '+segmentText(fleet.limoSegments)+'.':'')+' Every '+frenzyStep+' locks in +1 Frenzy for the route. A miss clears unfinished progress. Bright segments are yours, dim ones are predicted, stripes show losses.';


 meter.dataset.fx=encodeURIComponent(JSON.stringify([['Frenzy streak',title,detail,'#ff9355']]));
 meter.setAttribute('aria-label','Frenzy streak. '+title+'. '+detail)
}
function fireHue(rank){
 return [14,16,336,272,196,43][rank?1+(rank-1)%5:0]
}
function flashFrenzyStreak(before,after){
 if(before===after)return;
 const meter=$('#chainGauge'),tier=streakLevel(after),levelUp=tier>streakLevel(before);
 const flame=meter.querySelector('svg');
 if(levelUp){
  scoreNotes('lock',tier)
 }
 if(reduced())return;
 if(after<before){
  meter.animate([{filter:'brightness(1)'},{filter:'brightness(.78)',transform:'translateX(-2px)',offset:.25},{transform:'translateX(2px)',offset:.5},{transform:'none'}],{duration:240});
  return
 }
 if(levelUp){
  sparks(flame.parentElement);
  meter.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)',boxShadow:'0 0 1em #ff8045',offset:.22},{filter:'brightness(1)'}],{duration:handMs(650,310)})
 }
 flame.animate([{transform:'scale(1)'},{transform:'scale('+(levelUp?1.7:1.26)+') rotate(8deg)',offset:.3},{transform:'scale(1)'}],{duration:levelUp?470:240})
}

// A wild family can be linked from either side of a carryover.
function albinoFamily(c){
 return hasPrint(c,'albino')&&c.type!==NOFAMILY
}
function albinoRule(c){
 return c.name+' ('+typeName(c.type)+') has the Albino Imprint. It matches any family.'
}
function familyLinkReason(previous,current,bridge,link){
 if(albinoFamily(previous))return albinoRule(previous);
 if(albinoFamily(current))return albinoRule(current);
 if(bridge)return 'Missing Link connects these families.';
 return link!=null?pool[link][0]+' connects these families.':''
}
function carryArt(id,card){
 if(id==='herd')return portrait(card.animal);
 if(id==='type')return carryFamilies[card.type];
 return '<path fill="#0f1c3b" d="M7 0h2v2h2v3h2v2h1v6h-2v2H4v-2H2V7h1V5h2V2h2Z"/><path fill="'+light[card.s]+'" d="M7 1h2v2h1v2h2v2h1v5h-2v2H5v-2H3V7h1V5h2V3h1Z"/><path fill="'+colors[card.s]+'" d="M3 9h2v1h4V8h2V5h1v2h1v5h-2v2H5v-2H3Z"/><path fill="#fffbea" d="M5 6h2v2H5zM4 8h1v2H4z"/>'
}
// Streak counters in scoring count links. The strip counts the animals in
// the chain, including the original one. Stop at the first broken link.
function carryCount(state,preview,row,reset){
 const last=reset?0:1+(state[row.key]||0);
 let added=0;
 if(!reset&&preview)for(const [index,plan] of preview.plans.entries()){
  if(preview.cards[index]?.reprise||!plan[row.key])break;
  added++
 }
 return {last,added,total:last+added}
}
function drawCarryGhost(ghost,card){
 const signature=[card.animal,card.s,card.type,card.base,card.hat].join('|');
 if(ghost.dataset.signature===signature)return;
 ghost.dataset.signature=signature;
 const ink=card.s===3||card.s===WHITE||card.s===YELLOW?'#291930':'#fff9e8';
 ghost.innerHTML=svg('0 0 80 112','<rect width="80" height="112" rx="6" fill="'+colors[card.s]+'"/><rect x="4" y="27" width="72" height="70" rx="3" fill="#fff5dc"/>'+portrait(card.animal,8,30,64)+(card.hat?swampHat():'')+rankStars(card.base,card.s)+label(typeName(card.type),100.5,8,ink,66))+'<i></i>'
}
function showStreaks(s,preview=null,finalCharge=preview?.racers[0].charge){
 if(tipAnchor?.closest('#streaks'))hideTip();
 showFrenzyStreak(s,finalCharge);
 const box=$('#lastCombo'),card=s.last;
 box.hidden=!card;
 if(!card)return;
 const first=preview?.plans[0],ink=[light[card.s],'#ecb3ff','#ffdb69'];
 previewCarry(first);
 const ghost=box.querySelector('.carryGhost'),rows=[];
 drawCarryGhost(ghost,card);
 for(const [i,r] of streakRows.entries()){
  const albino=r.id==='type'&&albinoFamily(card);
  const cell=box.querySelector('.'+r.id),name=albino?'Albino':r.label(card);
  const party=i===0&&riding('Party'),none=r.id==='type'&&card.type===NOFAMILY;
  const {last,added,total}=carryCount(s,preview,r,party||none);
  const matched=added>0,amount=party?'Resets':none?'—':'×'+total;
  const signature=[card.animal,card.type,card.s,name,card.base].join('|');
  if(cell.dataset.signature!==signature){
   cell.dataset.signature=signature;
   cell.style.setProperty('--light',ink[i]);
   const icon=albino?markers.gem(prints(card).find(t=>t.key==='albino')):svg('0 0 16 16',carryArt(r.id,card),'aria-hidden="true"');
   cell.innerHTML=icon+'<span><strong></strong><b></b></span>';
   cell.querySelector('strong').textContent=name;
   cell.classList.toggle('long',name.length>6);
   cell.classList.toggle('extraLong',name.length>10)
  }
  const counter=cell.querySelector('b');
  if(counter.textContent!==amount){
   if(matched&&counter.textContent&&!reduced()&&!assist.flash)counter.animate([{scale:1},{scale:1.17,offset:.42},{scale:1}],{duration:250});
   counter.textContent=amount
  }
  cell.classList.toggle('lit',matched);
  cell.classList.toggle('reset',party);
  cell.classList.toggle('large',total>=100);
  const summary=total?last+' + '+added+' = '+total:amount;
  let detail=matched?'First card earns +'+(r.unit==='Echo'?echoText(r.bonus(first)):r.bonus(first)+' Power')+'.':party?'Party Bus starts a fresh color streak each hand. Change colors between cards in this hand.':'Match this '+r.name.toLowerCase()+' with your first active card to continue the streak.';
  if(r.id==='type'){
   const lead=first&&preview.cards?.[0]&&shownCard(preview.cards[0],first);
   if(none)detail='Your last animal has no family to carry over.';
   else if(lead?.type===NOFAMILY)detail=(albino?albinoRule(card)+' ':'')+lead.name+' has no family to match.';
   else if(albino||first?.familyReason)detail=(albino?albinoRule(card):first.familyReason)+' '+detail
  }
  const row=[r.name+' · '+name+(total?' ×'+total:''),summary,(total?'Last hand + new matches. ':'')+detail,ink[i]];
  rows.push(row);
  cell.dataset.fx=encodeURIComponent(JSON.stringify([row]));
  cell.setAttribute('aria-label',row.slice(0,3).join('. '))
 }
 ghost.dataset.fx=encodeURIComponent(JSON.stringify(rows));
 ghost.setAttribute('aria-label','Last card, '+names[card.s]+' '+card.name+'. Show streak lengths.')
}
$('#lastCombo').addEventListener('click',e=>{
 const target=e.target.closest('.carryStat[data-fx]');
 if(target)showTip(target,e.pointerType==='touch')
});
