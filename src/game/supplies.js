function transformAnimal(c,steps){
 // A trained animal may have more stars than its natural rank. Only rank
 // determines the next animal, even when base Power is tuned in the wiki.
 while(steps>0){
  const rank=c.rank??c.base-(c.extraStars||0);
  const next=cards.find(d=>d.type===c.type&&d.s===c.s&&(d.rank??d.base)===rank+1&&availableItem(d));
  if(!next)return withStars(c,steps);
  c=changeAnimal(c,next);
  steps--
 }
 return c
}
function serviceChoices(site){
 const s=sides[0],pool=[...s.deck,...s.pile],owned=new Set(collection),key=site.edit;
 const repeats=dropCount(site),single=key==='grow'||key==='copy';
 let limit=single?1:repeats;
 if(key==='rescue')limit=Math.min(limit,collection.length-minDeck);
 if(limit<1)return null;
 const impressions=enhancements.filter(t=>availableItem(t)&&t.rarity===0);
 const picks=[];
 for(const card of shuffle(pool)){
  const c=card.origin;
  if(!c||!owned.has(c)||card.retired)continue;
  let after=c,label='',extra='';
  if(key==='grow'){
   after=transformAnimal(c,site.steps*repeats);
   label=after.species===c.species?c.base+'★ → '+after.base+'★':'→ '+after.name+' '+after.base+'★'
  }else if(key==='rescue'){
   after=null;label='Rescue'
  }else if(key==='paint'){
   if(hasPrint(c,'wild'))continue;
   const shades=[0,1,2,3].filter(k=>k!==c.s&&cards.some(d=>d.species===c.species&&d.s===k&&availableItem(d)));
   if(!shades.length)continue;
   after=recolor(c,sample(shades));label='→ '+names[after.s]
  }else if(key==='copy'){
   if(c.trait||c.base>site.limit)continue;
   label='+'+repeats+(repeats===1?' copy':' copies')
  }else if(key==='trade'){
   const into=cards.filter(t=>t.type===c.type&&t.s===c.s&&t.species!==c.species&&availableItem(t)&&Math.abs(t.base-(c.base-(c.extraStars||0)))===1);
   if(!into.length)continue;
   after=changeAnimal(c,sample(into));label='→ '+after.name+' '+after.base+'★'
  }else if(key==='imprint'){
   const choices=imprintPool(c,impressions);if(c.trait&&!work(108)||!choices.length)continue;
   const trait=sample(choices);after=printed(c,trait.key);label=trait.name;extra=trait.desc
  }
  picks.push({card,c,after,label,extra});
  if(picks.length>=Math.max(site.targets,limit))break
 }
 if(!picks.length)return null;
 return {picks,limit:Math.min(limit,picks.length),repeats}
}
// The runtime copy may be a different object from the persistent card. Keep
// previous-hand history intact while updating the draw pile/discard in place.
function applyService(site,selected){
 const s=sides[0],changes=[];
 for(const {card,c,after,label} of selected){
  const at=collection.indexOf(c),pile=s.deck.includes(card)?s.deck:s.pile;
  if(at<0||!pile.includes(card))continue;
  if(site.edit==='rescue'){
   if(collection.length<=minDeck)continue;
   pile.splice(pile.indexOf(card),1);collection.splice(at,1);
  bankWork(43);
   s.mixerPlays?.delete(card);saveCritters([c])
  }else if(site.edit==='copy'){
   const begin=collection.length;addAnimals(...Array(dropCount(site)).fill(c));
   for(const origin of collection.slice(begin))s.pile.push(routeAnimal(origin,s))
  }else{
   collection[at]=after;
   if(site.edit==='imprint')bankWork(104);
   if(['grow','trade','paint'].includes(site.edit))discover([after]);
   // Retain per-copy play counters and temporary stars, including Premium Fuel.
   const delta=card.base-c.base;
   if(card.form==='Zombie'&&c.species!==after.species){
    // Trades and Transform change which animal's infection applies.
    card.origin=after;roleReplace(card,after);roleRouteCard(s,card)
   }else if(isRouteCopy(card)){
    card.origin=after;card.trait=after.trait;
    card.layers=after.layers;
    if(site.edit==='grow')card.base+=after.base-c.base
   }else{
    Object.assign(card,after,{origin:after,base:after.base+delta});
    if(!after.extraStars)delete card.extraStars
    if(c.form&&!after.form)delete card.form;
    if(c.hat&&!after.hat)delete card.hat;
    if(c.species!==after.species||c.s!==after.s)roleRouteCard(s,card)
   }
  }
  changes.push(c.name+' · '+label)
 }
 if(changes.length){
  record(site.name+' · '+changes.join(', '));showPiles();updateLeft(true);
  (trip.roadEdits??=[]).push({name:site.name,count:changes.length})
 }
 return changes
}
function liveSupplies(){
 return [...starterSites,...wildSites].filter(s=>!s.bad&&!s.edit&&availableItem(s))
}
function rollSupply(candidates){
 if(!candidates.length)return null;
 const tiers=[[],[],[]];
 for(const s of candidates)tiers[s.rarity??0].push(s);
 const weights=tiers.map((group,i)=>group.length?supplyOdds[i]:0);
 const total=weights[0]+weights[1]+weights[2];
 if(!total)return sample(candidates);
 const r=Math.random()*total;
 return sample(tiers[r<weights[0]?0:r<weights[0]+weights[1]?1:2])
}
function nextMapSupply(pool,route){
 const unused=pool.filter(s=>!route.some(o=>(o.original||o).name===s.name));
 const choices=unused.some(s=>supplyOdds[s.rarity])?unused:pool;
 return rollSupply(choices)
}
function mapRoadblocks(build){
 const pool=liveSupplies(),route=[];
 while(route.length<courseSegments-1)route.push(nextMapSupply(pool,route));
 return routeEvents(build,route)
}
function routeEvents(build,sites){
 const block=build?.block;
 return sites.map((site,i)=>block?.at.includes(i)?{...block,original:site,art:site.art,hue:site.hue,bad:true}:site)
}
const shieldDrop=s=>s.rule===18||s.rule===23||s.name==='Firebreak'||s.name==='Daybreak';
const truckRepeats=()=>riding('Parcel')?fleet.parcel:1;
const dropCount=site=>site.bad?(site.bypassed||hijacked()?0:1):truckRepeats()*(ownsStyle('supply')?C.supply**copiesOf('supply'):1);
// Daybreak shows the truck's extra redraws directly, without multiplying the shield.
const shownDropCount=site=>shieldDrop(site)?dropCount(site)/truckRepeats():dropCount(site);
function daybreakDetails(n){
 const draws=n+' redraw'+(n===1?'':'s');
 return {sign:'+'+draws+'\n+1 Shield\nThis route only',desc:'Gain '+draws+' and one shield. The shield expires at the end of this route.'}
}
const eventLabel=site=>site.bad?(site.bypassed?'Detour':hijacked()&&phase==='play'?'Bypass':'Roadblock'):shownDropCount(site)>1?'Supply Drop ×'+shownDropCount(site):'Supply Drop';
function roadblockList(r){
 const racing=r===room&&['play','busy','done'].includes(phase),course=courseFor(r,mapFor(r)),from=racing?gate:0;
 const sites=racing?gates:r.roadblocks;
 return sites.slice(from,from+visibleGates).map((s,j)=>{
  const meters=Math.round((from+j+1)*course.length/(sites.length+1));
  const site=racing?s:routeSite(s,course,mapFor(r));
  return '<div class="siteRow well">'+siteInfo(site,eventLabel(site)+' · '+(racing?Math.max(0,meters-pos[0]).toLocaleString('en-US')+' m away':meters.toLocaleString('en-US')+' m'))+'</div>'+(racing&&!site.bad?otherSupplies(from+j):'')
 }).join('')
}
// Forecasts never expose the draw pile or change the chase.
function rivalInfo(r){fieldThreat(r)}
// The minimum protects short courses. The percentage keeps pace with later
// regions, difficulty, Rocket Ship and Endless. Both use the actual route.
const movementDrops={
 1:[4,4],4:[4,4],9:[5,5],19:[5,5],20:[5,5],24:[5],25:[7],
 Launchpad:[6,6],Jackpot:[7,7],Cashback:[1.5,2]
};
function configureMovementDrop(site){
 const spec=movementDrops[site.rule??site.name];
 if(!spec){delete site.movement;return}
 const id=site.id||site.name,cash=site.name==='Cashback',unit=cash?' per redraw':'';
 const percent=setting('drop.percent.'+id,'drops',site.name,'Route distance'+unit+' (%)',spec[0],0.1,cash?20:100,0.1);
 const min=spec[1]?setting('drop.'+id,'drops',site.name,'Minimum spaces'+unit,spec[1],1,99):0;
 site.movement={percent,min,cash};
 if(min)site.n=min;
 site.desc='Advance '+percent+'% of the route'+unit+'.'+
  (min?' At least '+min+' m'+unit+', scaled by the route multiplier.':'')+
  (cash?' Counts up to 5 remaining redraws.':'');
 site.action=routeAction(({shift,bus})=>shift(0,dropMeters(site,finishSpace,pace)*(cash?Math.min(5,bus.redraws):1)))
}
function dropMeters(site,length,multiplier){
 const {percent,min}=site.movement,meters=length*percent/100;
 if(site.rule===24)return Math.ceil(meters);
 if(site.rule===25)return multiplier*Math.ceil(meters/multiplier);
 return Math.max(min*multiplier,Math.round(meters))
}
function routeSite(site,course,map=stage){
 if(!site||site.bad)return site;
 if(site.name==='Daybreak')return {...site,rated:true,...daybreakDetails(dropRedraws[4]*truckRepeats())};
 // Resolve the exact same meter amounts for signs, the survival forecast and movement.
 if(site.movement){
  const {cash}=site.movement,meters=dropMeters(site,course.length,course.pace);
  return {...site,rated:true,sign:cash?'+'+meters+' m/redraw\nMax +'+5*meters+' m':'Advance '+meters+' m',desc:cash?'Advance '+meters+' m per remaining redraw (max 5).':'Advance '+meters+' m.',
   action:routeAction(({bus,shift})=>shift(0,meters*(cash?Math.min(5,bus.redraws):1)))}
 }
 if([5,6,7,8,11,12,13,14,15,22].includes(site.rule)){
  const n=site.n+Math.min(2,map);
  return {...site,n,rated:true,sign:'Next '+typeName(site.target)+'\n+'+n+' Power',desc:'Your next '+typeName(site.target)+' gets +'+n+' Power.'}
 }
 if(site.rule===0||site.rule===10){
  const n=setbackUnits(site.n,course);
  return {...site,n,rated:true,sign:'Push threat\nback '+n*course.pace+' m',desc:'The threat moves back '+n*course.pace+' m.'}
 }
 if(site.bad&&site.name==='Washout')return {...site,rated:true,desc:'Your ride moves back '+Math.ceil(course.length*.03)+' m.'};
 if(site.bad&&site.name==='Clog')return {...site,rated:true,desc:'Clogger moves forward '+Math.ceil(course.length*.05)+'\u00a0m.'};
 if(site.bad&&site.name==='Barricade')return {...site,rated:true,desc:'Your ride moves back '+Math.ceil(course.length*.04)+' m.'};
 return site
}
function gateMove(i,n){shiftHorse(i,n*pace,true)}
function siteArt(site){
 return '<div class="postcard" style="--hue:'+site.hue+'deg">'+skyline(site.art)+'<strong>'+site.name+'</strong></div>'
}
// Use the current balance and repeat count, even for the alternate choices on a sign.
function supplyDescription(site){
 if(!site.dropKey||site.bad||site.cashFallback||site.segmentFallback||site.noTarget)return site.desc;
 const n=dropCount(site);
 return (site.dropKey==='mine'?mineLines(site,n):site.lines(n)).join(' · ')
}
function siteInfo(site,caption,art=true){
 if(!site.rated){
  if(room&&['play','busy'].includes(phase))site=routeSite(site,courseFor(room));
  else if(site.rule===0||site.rule===10)site={...site,desc:'The threat'+' moves back about '+site.n*2+'% of the route.'};
  
 }
 return (art?siteArt(site):'')+'<div class="eventCopy '+(site.bad?'bad':'good')+'"><small>'+caption+'</small>'+dropSeal(site)+supplyDescription(site)+'</div>'
}
function showSite(i){
 const site=gates[i],g=all('.gate')[i];
 const label=threshold(i)+' m';
 g.dataset.at=threshold(i);g.dataset.event=site.bad?'block':'drop';
 if(i>=gate+visibleGates){
 g.disabled=true;
 g.setAttribute('aria-label',label+' · Face down');
 return
 }
 g.innerHTML='<b></b>';
 g.firstChild.textContent=site.name;

 g.disabled=false;
 g.title=eventLabel(site)+' · '+label+' · '+site.name+' · '+supplyDescription(site);
 g.setAttribute('aria-label',g.title);
 g.onclick=()=>{
 if(phase==='busy')return;
 const left=threshold(i)-pos[0];
 const status=i<gate?'Resolved':left<=0?'Reached':left+' m to go';
 sheet(fieldFrame(eventLabel(site),site.bad?'danger':'play','<div class="siteRow well">'+siteInfo(site,'Stop '+(i+1)+' · '+label+' · '+status)+'</div>'+(i>=gate&&!site.bad?otherSupplies(i):'')))
 }
}
// Short sign text uses the same resolved values as the upcoming stops panel.
function stopEffect(site){
 const {rule,name,n}=site;
 if(site.bad&&hijacked())return 'Bypassed';
 if(site.dropKey==='mine'){
  const {cap,gain}=mineReward(site,dropCount(site));
  return coins<=0?'Double Gold':coins>cap?'Gain $'+gain+'\n(max)':'Double Gold\n(+$'+gain+')'
 }
 if(site.sign)return site.sign;
 if(rule===3)return 'Next card\n+'+n+' Power';
 if(rule===21)return 'Insects\n+'+n+' Power\nThis route';
 if(shieldDrop(site))return '+1 Shield\nThis route only';
 if(site.movement)return 'Advance\n'+site.movement.percent+'% of route'+(site.movement.cash?' per redraw':'');
 if(rule===16||name==='Encore')return 'Next card\n+2 Echoes';
 switch(name){
  case 'Fog Bank':return 'Threat −'+supplyTune.slow+'%\n'+turnCount(supplyTune.turns);
  case 'Trail Feast':return 'Next hand\n+'+supplyTune.power+' Power each';
  case 'Wild Rhythm':return 'Next hand\n+'+supplyTune.frenzy+' Frenzy\nper Echo';
  case 'Howling Pass':return 'Next hand\n+'+howlAmount+' Frenzy';
  case 'Uplink':return 'Next card\n×3 Power';
  case 'Detour':return 'Push threat\nback 8%';
  case 'Molting Pool':return 'Push threat\nback 5%';
  case 'Paint Spill':return 'Red & Blue\n+3 Power\nThis route';
  case 'Footprints':return 'Next 3 cards\n+1 Echo each';
  case 'Duck Pond':return 'Fish\n+3 Power\nThis route';
  case 'Hot Honey':return 'Insects\n+4 Power\nThis route';
  case 'Parade':return 'Next card\n+5 Power';
  case 'Clog':return 'Clogger gains\n5% of route';
  case 'Reverser':return 'Next card\ngo backward';
  case 'Ambush':return 'Lose 1 redraw';
  case 'Washout':return 'Move back\n3% of route';
  case 'Barricade':return 'Move back\n4% of route';
  default:return site.desc
 }
}
function updateGatePreview(){
 const preview=$('#gatePreview'),site=gates[gate];
 preview.hidden=!site;
 if(!site){preview.replaceChildren();return}
 const at=threshold(gate),event=site.bad?'block':'drop';
 let button=preview.firstElementChild;
 if(!button||button.dataset.at!==String(at)||button.dataset.event!==event||button.dataset.name!==site.name){
  button=document.createElement('button');
  button.dataset.at=at;button.dataset.event=event;button.dataset.name=site.name;
  const symbol=site.bad?'<path fill="currentColor" d="M7 1h2l7 13H0z"/><path fill="#641329" d="M7 5h2v4H7zm0 5h2v2H7z"/>':'<path fill="currentColor" d="M1 2h14v3H1zm1 4h12v8H2z"/><path fill="#094435" d="M7 7h2v6H7zM5 9h6v2H5z"/>';
  button.innerHTML='<b><svg aria-hidden="true" viewBox="0 0 16 16">'+symbol+'</svg></b><span class="stopEffect" aria-hidden="true"></span><small></small>';
  if(!site.bad){
   button.dataset.grade=site.rarity??0;
   if(site.rarity)button.firstChild.innerHTML=dropMark(site.rarity)
  }
  button.firstChild.append(site.name);
  if(site.name.length>=10)button.dataset.long='';
  if(site.name.length>=12)button.dataset.verylong='';
  button.onclick=()=>{if(phase==='play')siteSheet()};
  preview.replaceChildren(button)
 }
 const effect=button.children[1],text=site.bypassed?'Detour · Skip':stopEffect(site),times=shownDropCount(site);
 if(effect.textContent!==text)effect.textContent=text;
 if(times>1)button.dataset.repeat='×'+times;
 else delete button.dataset.repeat;
 const remaining=Math.max(0,at-pos[0]);
 button.disabled=phase!=='play';
 button.title=(site.bad?'':rarities[site.rarity??0]+' ')+eventLabel(site)+' · '+site.name+' · '+remaining+' m away · '+supplyDescription(site);
 button.setAttribute('aria-label',button.title+' Show upcoming stops.');
 button.lastElementChild.textContent=remaining?remaining.toLocaleString('en-US')+' m away':'Here'
}
function siteSheet(){
 sheet(fieldFrame('Upcoming stops','road',gate<gates.length?roadblockList(room)+fieldMore('Reading the signs',fieldLine('play','Supply Drop','Choose one bonus. The sign shows one option. Your safety preview checks every combination, including later stops.')+fieldLine('danger','Roadblock','Red signs replace supplies with a penalty.')):fieldBanner('All stops cleared','Next up, the finish line.')))
}
let stages,stage,depth,viewStage,preview,scouting;

function buildStage(boss,roster){
 const features=shuffle(unlockedModIds()),prizes=shuffle(routeRewardIds.filter(rewardAvailable));
 // Offer at least one pack at each fork, with nine different rewards per region.
 const packs=shuffle(prizes.filter(n=>rewardPack(n)!=null)).slice(0,3);
 const rest=prizes.filter(n=>!packs.includes(n));
 if(prizes.length<9||packs.length<3){
  if(!prizes.length)prizes.push(9);
  while(packs.length<3)packs.push(sample(packs.length?packs:prizes));
  while(rest.length<6)rest.push(...shuffle(prizes.slice()))
 }
 const rows=[3,3,3,1].map((size,row)=>{
 const builds=row===3?[]:roster.splice(0,size);
 const edits=row===3?[]:shuffle([packs[row],...rest.splice(0,size-1)]),foes=shuffle(names.map((_,i)=>i)),art=shuffle([0,1,2]);
 return Array.from({length:size},(_,col)=>{
 const isBoss=row===3,build=isBoss?boss:builds[col];
 return {row,col,x:50+(col-(size-1)/2)*24,y:[86,61,36,11][row],
 track:roadSets.get(threats[build.hazard][0])?.title||tracks[art[col%3]],art:art[col%3],foe:foes[col],
 build,roadblocks:mapRoadblocks(build),featured:isBoss?null:features.pop()??null,edit:edits[col],
 boss:isBoss?boss:null,next:row<2?[0,1,2]:row===2?[0]:[]}
 })
 });
 return {rows,path:[]}
}
function accessible(map,r){return map===stages[stage]&&r.row===depth&&map.rows[depth].includes(r)}
// One scheduled rule per boss. A turn ends after the surge.
const chargedBosses={
 lock:b=>b.effect,
 wind:b=>b.name+' speeds up.',
 flood:(b,map)=>'Your cards lose '+penalty(strike.flood,1,map)+' Power per play unless they’re Fish.',
 clock:()=> 'Your combos reset. You keep your Frenzy.',
 clone:b=>b.name+' speeds up by copying part of your Movement.',
 tax:b=>b.name+' speeds up for each unused redraw.',
 rocket:b=>b.name+' speeds up. Each stop adds to the boost.',
 swarm:b=>b.effect,

};
const surgeTurn=t=>t>0&&t%(atLevel(10)?2:3)===0;
function hijacked(){return !!sides?.[0]?.silence&&sides[0].silence>=turn}
const previousRedrawLock=()=>room?.boss?.legacyRoute&&room.boss.key==='lock'&&surgeTurn(turn)&&!hijacked()&&sides[0].detourUnlockTurn!==turn;
const redrawLocked=()=>previousRedrawLock()||trip?.trial===0||guided&&(turn<11||turn===13)||!!sides?.[0]&&!(sides[0].deck.length+sides[0].pile.length);
function bossEffect(b,map=stage){
 if(b.key==='heads')return b.name+' speeds up for each different color you play.';
 const charge=chargedBosses[b.key];
 if(!charge)return b.effect;
 const action=charge(b,map);
 return scheduleText()+' · '+action
}
function mapFor(r){return r===room?stage:viewStage}
function bossTile(boss,map=stage){
 return '<div class="icon bossMark">'+storm(boss.hazard)+'</div>'+ruleCopy({boss,build:boss},map)
}
// Route previews have no hand yet. Quote one trigger on the first
// applicable turn, before Mods and Supply Drops, never a fixed bonus.
function routeBoost(r,map){
 const key=r.boss?.key,rule=r.build.surge;
 if(!rule&&!['wind','tax','rocket','heads'].includes(key))return '';
 const t=rule?.first??(key==='heads'?1:surgeTurn(2)?2:3);
 const base=baseAdvance(r,map,t),rate=rule?.rate??strike[key];
 const extra=Math.round(base*(100+rate)/100)-base;
 const unit=rule?.unit??({tax:'unused redraw',heads:'color'})[key];
 const amount=tripNum(extra)+' m';
 const per=key==='rocket'?' + '+amount+' per stop':unit?' per '+unit:'';
 return 'Turn '+t+' · '+amount+' extra'+per
}
function ruleCopy(r,map,live=false,showName=live){
 let body;
 if(r.trainingCourse)body=practiceChase.rule;
 else if(live&&hijacked())body='Ability disabled · '+(sides[0].silence-turn+1)+' left';
 else if(live&&!r.build.legacyRoute&&r.build.name==='Clogger'&&sides[0].thisTurn)body='Further redraws are normal this turn. Play a Roll for +2 Frenzy.';
 else if(live&&!r.build.legacyRoute&&r.build.name==='Zombie Horde'&&sides[0].cured)body='Cured! No more infections this route.';
 else if(live&&!r.build.legacyRoute&&r.build.name==='Zombie Horde'&&sides[0].detourUsed==='Infection')body='Detour blocked the outbreak. Your animals are safe.';
 else if(live&&r.build.name==='The HOA'&&sides[0].hoaColor!=null)body='Approved · <b style="color:'+light[sides[0].hoaColor]+'">'+names[sides[0].hoaColor]+'</b>. Other colors −1★. Play only '+names[sides[0].hoaColor]+' for $3.';
 else if(live&&r.build.name==='Evil Dictator'&&sides[0].bannedColor!=null)body=names[sides[0].bannedColor]+' cards turn white and lose 1★ this route.';
 else if(live)body=r.boss||formerChiefs.includes(r.build)?bossCaption(r.build):hazardText(r.build,map);
 else{
  body=r.boss?bossEffect(r.boss,map):hazardText(r.build,map);
  const example=routeBoost(r,map);
  if(example)body+=' <span class="surgeExample">'+example+'</span>'
 }
 const title=showName?'<div class="ruleTop"><strong>'+(r.boss?'★ ':'')+r.build.name+'</strong></div>':'';
 return '<div class="ruleCopy">'+title+'<small>'+body+'</small></div>'
}
function refreshRule(){
 const el=$('#enemy'),body=ruleCopy(room,stage,true);
 if(el._rule===body)return;
 $('#track .chiefIntro')?.remove();
 el._rule=body;
 $('#choice').style.setProperty('--signal',threats[room.build.hazard][1]);
 el.innerHTML='<div class="icon bossMark">'+storm(room.build.hazard)+'</div>'+body;
 el.setAttribute('aria-label',room.build.name+' · '+el.querySelector('small').textContent)
}
function score(){
 $('#bossCount').innerHTML=(trip?.lap?bosses.length:stage)+'<small> / '+bosses.length+'</small>';
 const gained=levels.reduce((a,b)=>a+b,0);
 $('#upgradeCount').textContent='↑ '+gained;
 $('#streakLevels').setAttribute('aria-label','View streak levels · '+gained+' upgrades')
}
function editText(edit){
 if(edit===1&&collection.length<=minDeck+1)return collection.length<=minDeck?'Rescue unavailable':'Rescue 1 animal';
 return edits[edit]
}
// These miniatures illustrate the edit. The player chooses the actual cards after the race.
function rewardArt(edit){
 if(rewardPack(edit)!=null)return foil(rewardPack(edit),rewardGrade(edit,viewStage));
 if(edit>8)return '<div class="prizeIcon">'+['◉','★','✦','↑'][edit-9]+'</div>';
 const rabbit=animals.findIndex(a=>a.name==='Rabbit');
 function card(x,y,angle,tint){
 return '<g transform="translate('+x+' '+y+') rotate('+angle+')">'+
 '<rect x="-13" y="-17" width="26" height="35" rx="2" fill="'+tint+'" stroke="#10182b" stroke-width="2"/>'+
 '<rect x="-12" y="-16" width="24" height="32" rx="1" fill="none" stroke="#fff1c6"/>'+
 '<rect x="-10" y="-11" width="20" height="22" rx="1" fill="#fff3d8"/>'+portrait(rabbit,-8,-8,16)+'</g>'
 }
 const cards=edit===1?card(56,21,-9,'#d14961')+
 '<g transform="translate(67 29)"><path d="M-8 -6L-5 -9L0 -4L5 -9L9 -5L4 0L9 5L5 9L0 4L-5 9L-9 5L-4 0Z" fill="#ff675f" stroke="#300f2c" stroke-width="2"/></g>':
 card(41,23,-17,edit===2?'#ed525c':'#357ddd')+card(79,23,17,edit===2?'#17a46c':'#357ddd')+card(60,19,0,'#357ddd');
 const stars=[[18,14,1],[28,31,.62],[96,7,.64],[104,25,1.05]].map(([x,y,k])=>
 '<g transform="translate('+x+' '+y+') scale('+k+')"><path class="shine" fill="currentColor" d="M-1 -6H1V-3H3V-1H6V1H3V3H1V6H-1V3H-3V1H-6V-1H-3V-3H-1Z"/></g>').join('');
 return svg('0 0 120 44',cards+stars,'class="rewardArt" aria-hidden="true"')
}
function roomPrize(r,bossPrize){
 if(r.boss){
 return '<div class="prize deckReward"><small>BOSS REWARD</small><strong>'+bossPrize+' · +$'+guaranteedGold(r)+'</strong></div>'
 }
 return '<div class="prize deckReward reward'+r.edit+'"><small>ROUTE REWARD</small>'+rewardArt(r.edit)+'<strong>'+(rewardPack(r.edit)!=null?grades[rewardGrade(r.edit,viewStage)]+' ':'')+editText(r.edit)+' · +$'+guaranteedGold(r)+'</strong></div>'
}
// Each ticket has a little landscape printed behind its name.
function skyline(k){
 const palettes=[['#ffcf69','#ff8651','#c54a44','#742847','#331d36'],['#8041a1','#d258ae','#753386','#3e296d','#151838'],['#63d5c1','#479eb1','#33798c','#285574','#112b46']];
 const p=palettes[k],x=[92,28,75][k];
 let art='';
 function rect(a,b,w,h,c){art+='<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
 rect(0,0,120,52,p[0]);rect(0,15,120,37,p[1]);
 for(let j=-13;j<=13;j++){
 const d=Math.round(Math.sqrt(169-j*j));
 if(k!==0||j<3||j%3)rect(x-d,18+j,d*2,1,k===0?'#fff198':k===1?'#ff9f92':'#d6ffe2')
 }
 for(let i=0;i<20;i++)rect(i*37%120,i*17%21,i%4===0?2:1,1,'#fff6c9');
 for(let i=0;i<60;i++){
 const h=24+Math.floor(6*Math.sin(i*.23+k)+3*Math.cos(i*.49));
 rect(i*2,h,2,52-h,p[2])
 }
 for(let i=0;i<120;i+=6){
 const y=14+(i*13%19);
 if(k===1){
 rect(i,y,6,42,p[3]);rect(i+3,y-3,1,4,p[3]);
 for(let j=y+2;j<36;j+=4)rect(i+2,j,2,1,(i+j)%3?'#ffbd6d':'#79edd8')
 }else if(k===2){
 for(let j=0;j<8;j++)rect(i-j,y+j*2,j*2+1,4,p[3])
 }else if(i%42===0){
 rect(i,y,18,35,p[3]);rect(i-4,y+6,25,32,p[3]);rect(i+2,y-2,12,3,p[3])
 }
 }
 rect(0,35,120,17,p[4]);
 if(!k)for(const a of [23,102]){rect(a,17,3,21,p[4]);rect(a-5,21,3,7,p[4]);rect(a-4,26,11,3,p[4]);rect(a+6,23,2,6,p[4])}
 return svg('0 0 120 52',art,'shape-rendering="crispEdges"')
}
// Pixel scenery is deterministic and never consumes a gameplay roll.
const atlasNames=['Pine Valley','Ash City','Caldera'];

function atlasIcon(e){
 if(rewardPack(e)!=null)return foil(rewardPack(e),rewardGrade(e,viewStage));
 const r=rect,p=pathD,c=cream,d=ink,y=gold;
 const star=p('M12 1L15 8L23 9L17 15L19 23L12 19L5 23L7 15L1 9L9 8Z',y)+p('M12 4L12 13L5 10L10 10Z',c);
 const card=(x,a,t)=>'<g transform="translate('+x+' 12) rotate('+a+')">'+r(-6,-9,12,18,d)+r(-5,-8,10,16,t)+r(-4,-6,8,10,c)+r(-2,-4,1,3,d)+r(1,-4,1,3,d)+r(-3,-2,6,4,d)+r(-2,-1,4,2,c)+'</g>';
 let icon;
 switch(e){
 case 0:icon=card(7,-14,'#408cff')+card(16,13,'#408cff');break;
 case 1:icon=card(10,-14,'#f35f62')+p('M12 14H16V9H21V14H24V19H21V23H16V19H12Z','#64ffc3');break;
 case 2:icon=['#ff565f','#ffd351','#49e294','#49baff'].map((a,i)=>'<g transform="translate('+(i*4+2)+' '+(8-Math.abs(i-1.5)*3)+')">'+r(0,0,6,15,d)+r(1,1,4,13,a)+r(1,2,3,2,c)+'</g>').join('');break;
 case 9:icon=r(2,9,20,13,'#542343')+r(3,10,18,10,'#c66435')+r(4,5,16,7,'#612036')+r(2,8,20,5,y)+r(3,14,18,2,y)+r(5,11,2,9,y)+r(17,11,2,9,y)+r(10,13,4,5,c)+r(11,15,2,2,d)+r(7,3,4,6,y)+r(8,3,2,4,c)+r(13,1,5,7,y)+r(14,2,2,4,c);break;
 case 10:icon=star+r(10,8,5,1,d)+r(10,8,1,5,d)+r(10,12,5,1,d)+r(14,12,1,5,d)+r(10,16,5,1,d);break;
 case 11:icon=p('M5 9H19L22 24L12 20L2 24Z','#ef4776')+roundel(12,10,10,y)+roundel(12,10,8,'#6e4cb7')+'<g transform="translate(5 3) scale(.59)">'+star+'</g>';break;
 case 12:icon=p('M1 12L12 1L23 12V17L12 7L1 17ZM1 20L12 10L23 20V24L12 16L1 24Z','#52ffc6')+p('M2 11L12 1L22 11L12 4Z',c);break;
 default:icon=star
 }
 return sprite('0 0 24 24',icon,'atlasPic')
}
// All routes on this leg are open. Keep the choices fixed while comparing,
// including the currently selected route when revisiting the Rest Stop.
function legChoices(map){
 const row=map.rows[depth];
 // A pre-junction save can have four routes in its second row.
 if(row.length<=3)return row;
 const kept=row.slice(0,3);
 if(row.includes(preview)&&!kept.includes(preview))kept[2]=preview;
 return kept
}
// Relative difficulty within the local pool, based on the simulated clear rates.
// Freeze these tiers until the next balance review. No player telemetry is needed.
const routeBounties=new Map([
 ["Tidal Wave|Clown Car|Solar Flare|Obesity|Serial Killer|Hydra|Supercell|Star Engine|Lactose Intolerance|Zombie Horde|Kraken|Dino Escape|Evil Dictator|Haunted Doll|Acid Rain|Evil Chef|Hungry Forest|Harambe's Revenge|Killer Bees|Yeti|Alien Invasion|Late Stage Capitalism|Mothership|Eruption|King Hydra|Time Eater|Overlord|Cursed Mummy",1],
 ['Rockslide|Grim Reaper|Pirate King|The HOA|Lady Luck|Titan Rex|Windows Update|Megaflood|Bass Kraken',2],
 ['Night Sun|Mad Scientist|Doppelbus|Prism King',3]
].flatMap(([list,n])=>list.split('|').map(name=>[name,n])));
function routeGold(r){
 return Math.max(6,r.boss?prices.bossWin:prices.win)+Math.floor((trip?.gear||0)/3)+(routeBounties.get(r.build.name)||0)
}
function guaranteedGold(r){
 return routeGold(r)*(r.boss&&(trip?.doubleReward||trip?.doubleNext)?2:1)+(riding('Solar')?fleet.gold:0)
}
function refreshRouteTools(){
 if(!trip)return;
 const ride=$('#routeRide');
 ride.innerHTML=bus(mount.coat)+'<span>'+mount.name+'</span>';
 ride.title=mount.name+' · '+mount.desc;
 ride.setAttribute('aria-label',mount.name+' · Vehicle and Nitrous');
 $('#routeDeck').textContent='Deck '+collection.length;
 $('#routeMods').textContent='Mods '+modCount();
 $('#routeMenu').innerHTML=$('#phoneMenu svg').outerHTML+difficultyBadge(trip.gear,true);
 $('#routeMenu').setAttribute('aria-label','Run menu · '+difficultyLabel(trip.gear))
}
$('#routeMenu').onclick=()=>openRunMenu();
$('#routeRide').onclick=()=>loadout();
$('#routeDeck').onclick=()=>deckSheet();
$('#routeMods').onclick=()=>showEquippedMods();

function routeCard(r,i){
 const h=r.build.hazard,final=stage===stages.length-1;
 const prize=r.boss?(final?'Reach Sanctuary':'Choose a Perk'):editText(r.edit);
 const grade=!r.boss&&rewardPack(r.edit)!=null?gradeLabel(rewardGrade(r.edit,stage)):'<small>'+(r.boss?'Boss reward':'Reward')+'</small>';
 const reward=r.boss?districtGlyph(stage):atlasIcon(r.edit);
 return '<button type="button" class="node open crossing" style="--hot:'+threats[h][1]+'" aria-pressed="'+(preview===r)+'" data-choice="'+i+'">'+
  '<i class="routeArt" aria-hidden="true">'+reward+'</i><span class="routePrize">'+grade+'<b>'+prize+'</b>'+
  '<span class="routeFoe">'+storm(h)+r.build.name+'</span></span>'+
  '<span class="roadCheck" aria-hidden="true">✓</span><em class="routePay">+$'+guaranteedGold(r)+'</em></button>'
}
function showRoutePreview(r){
 const h=r.build.hazard,canvas=$('#routeSpotlight canvas'),name=r.build.name;
 canvas._route=r;mapThumbnail(canvas,r);
 $('#spotThreat').style.setProperty('--hot',threats[h][1]);
 $('#spotThreat').innerHTML=storm(h);
 const rule=r.boss?bossEffect(r.boss,stage):hazardText(r.build,stage);
 const prefix=name+' speeds up ';
 const text=rule.startsWith(prefix)?'Speeds up '+rule.slice(prefix.length).replace('in this hand','in a hand'):rule;
 const heading=name.toUpperCase();
 const pixelTitle=[...heading].every(c=>c===' '||Object.hasOwn(letters,c));
 $('#spotCopy').innerHTML='<h3>'+(pixelTitle?px(heading,true):'')+'</h3><p></p>';
 if(!pixelTitle)$('#spotCopy h3').textContent=heading;
 const desc=$('#spotCopy p');
 desc.textContent=text;
 if(text.startsWith('Speeds up ')){
  const trigger=text.match(/1★ animal|switch families|every third turn|each stop|every turn after the first|on (?:even|odd) turns|3 or more families|entire hand|(?:orange|red|blue|green) card|Echo|redraw|Bird|Reptile|3★ or more/);
  if(trigger){
   const emphasis=document.createElement('strong');emphasis.textContent=trigger[0];
   desc.replaceChildren(text.slice(0,trigger.index),emphasis,text.slice(trigger.index+trigger[0].length))
  }
 }
 const course=courseFor(r,stage);
 $('#legDistance').innerHTML='<b>'+tripNum(course.length)+' m</b> · '+r.roadblocks.length+' Supply Drops';
 $('#legStatus').textContent='Selected '+name+'. '+text
}
function renderRooms(){
 viewStage=stage;
 const map=stages[stage],choices=legChoices(map),chief=map.rows[3][0],final=stage===stages.length-1;
 if(!choices.includes(preview))preview=choices[map.pick?.[depth]]||choices[0];
 const root=$('#route'),zone=districts[stage],boss=depth===3;
 root.classList.toggle('atBoss',boss);
 root.style.setProperty('--zone',zone.color);
 root.dataset.district=stage;
 const label=boss?(final?'Final boss':'Region boss'):'Route '+(depth+1)+'/3';
 $('#legTitle').innerHTML='<small>'+districtGlyph(stage)+' '+zone.name+' <span>· '+label+'</span></small><h2>'+px(boss?'BOSS ROUTE':scouting?'SCOUT ROUTES':'CHOOSE A ROUTE',true)+'</h2>';
 const banner=$('#chiefLook');
 banner.hidden=boss;
 banner.innerHTML=boss?'':storm(chief.build.hazard)+'<span><small>'+(final?'Final boss':'Region boss')+'</small>'+chief.build.name+'</span><b aria-hidden="true">›</b>';
 banner.onclick=()=>rivalInfo(chief);
 thumbnailSizer.disconnect();
 $('#legList').innerHTML=choices.map(routeCard).join('');
 const nodes=all('#legList .crossing');
 function select(r){
  preview=r;
  (map.pick??=[])[depth]=choices.indexOf(r);
  nodes.forEach((node,i)=>node.setAttribute('aria-pressed',String(choices[i]===r)));
  $('#inspect').setAttribute('aria-label','Inspect '+r.build.name);
  showRoutePreview(r);queueSave()
 }
 nodes.forEach((node,i)=>{
  const r=choices[i];
  node.onclick=()=>{
   if(preview===r){rivalInfo(r);return}
   interfaceCue('page');select(r)
  }
 });
 select(preview);
 thumbnailSizer.observe($('#routeSpotlight canvas'));
 $('#inspect').onclick=()=>rivalInfo(preview);
 $('#enter').innerHTML=px(scouting?'BACK TO REST STOP':boss?'FACE BOSS':'HIT THE ROAD',true);
 $('#enter').onclick=()=>{
  if(scouting){scouting=false;phase='shop';root.hidden=true;$('#shop').hidden=false;queueSave();return}
  if(phase!=='route'||!accessible(map,preview))return;
  flick();setup(preview)
 }
}

