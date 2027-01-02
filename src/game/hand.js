const effectTime=t=>t==='Next'?'Next card':t==='Race'?'This route':t;
function effectSymbol(label){
 const surge=/^(Threat|Surge) /.test(label);
 const path=surge?'M6 0H12L9 5H13L4 14 6 8H2Z':label==='Shield'?'M2 1H12V8H11V10H9V12H8V13H6V12H5V10H3V8H2ZM4 3V8H5V9H6V10H7V3Z':
  label.startsWith('Echo')?'M1 2H4V4H6V6H8V8H6V10H4V12H1V10H3V8H5V6H3V4H1ZM7 2H10V4H12V6H14V8H12V10H10V12H7V10H9V8H11V6H9V4H7Z':
  label.startsWith('Frenzy')?'M6 0H8V2H10V6H11V4H12V6H13V11H11V13H3V11H1V7H2V5H4V7H5V4H6ZM6 12H9V9H8V7H7V9H6Z':
  'M6 1H8V3H10V5H12V7H14V9H10V13H4V9H0V7H2V5H4V3H6Z';
 return svg('0 0 14 14','<path fill-rule="evenodd" fill="currentColor" d="'+path+'"/>','class="signalIcon'+(surge?' bolt':'')+'" aria-hidden="true"')
}
function describeEffects(rows){
 return ['down','up'].map(dir=>{
  const items=rows.filter(r=>r[4]===dir);
  if(!items.length)return '';
  return '<section class="effectList '+dir+'"><h3>'+(dir==='down'?'Debuffs':'Buffs')+' · '+items.length+'</h3>'+
   items.map(([time,label,body,color])=>'<div class="statusLine" style="--fg:'+color+'"><b>'+effectSymbol(label)+label.replace(/^Threat /,'Surge ')+'</b><small>'+effectTime(time)+'</small><div>'+body+'</div></div>').join('')+'</section>'
 }).join('')
}
function renderEffects(rows){
 const el=$('#activeEffects');
 const ordered=rows.map(([t,l,...rest])=>[effectTime(t),l.replace(/^Threat /,'Surge '),...rest]).sort((a,b)=>Number(b[4]==='down')-Number(a[4]==='down'));
 const encoded=encodeURIComponent(JSON.stringify(ordered));
 if(el.dataset.fx===encoded)return;
 if(tipAnchor===el)hideTip();
 el.hidden=!ordered.length;
 if(!ordered.length){el.replaceChildren();delete el.dataset.fx;el.removeAttribute('aria-label');el.onclick=null;return}
 el.setAttribute('aria-label','View effects · '+ordered.map(([t,l])=>l+' '+effectTime(t)).join(', '));
 el.dataset.fx=encoded;
 el.innerHTML=ordered.map(([time,label,,color,dir])=>{
  const text=label.replace(/, /g,',').replace(/ card\b/,'');
  return '<span class="signal '+dir+(label.endsWith(' Overdrive')?' odSignal':'')+'" style="--fg:'+color+'">'+effectSymbol(label)+'<b>'+text+'</b><small>'+time+'</small></span>'
 }).join('')+'<b class="extraSignals" hidden></b>';
 el.onclick=()=>{
  if(phase!=='play')return;
  sheet(fieldFrame('Active effects','combo',describeEffects(ordered)));
  modal.scrollTop=0
 };
 fitEffects()
}
function fitEffects(){
 const box=$('#activeEffects');
 if(box.hidden||!box.clientWidth)return;
 const items=Array.from(box.children),more=items.pop();
 const tiny=matchMedia('(max-height:760px) and (orientation:portrait),(max-height:455px) and (orientation:landscape)').matches;
 // Use the intrinsic widths to find the last complete row, reserving room
 // for the overflow count. The entire rail opens the complete breakdown.
 box.classList.add('measure');
 more.hidden=false;more.textContent='+'+items.length;
 for(const item of items)item.hidden=false;
 const css=getComputedStyle(box),gap=parseFloat(css.columnGap);
 const width=box.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
 const widths=items.map(el=>el.scrollWidth+2),extra=more.scrollWidth+2;
 const fits=n=>{
  let row=1,used=0;
  for(const size of widths.slice(0,n).concat(n<items.length?[extra]:[])){
   if(used&&used+gap+size>width){row++;used=0}
   used+=size+(used?gap:0)
  }
  return row<=(tiny?1:2)
 };
 let count=items.length;
 while(count>1&&!fits(count))count--;
 items.forEach((el,i)=>el.hidden=i>=count);
 box.classList.remove('measure');
 more.hidden=count===items.length;
 more.textContent='+'+(items.length-count)
}
window.addEventListener('resize',fitEffects);
function activeText(){
 return sides&&['play','busy'].includes(phase)?describeEffects(activeEffects(sides,handPreview)):''
}


function freshHand(s){
 const original=s.hand.slice(),active=playCards(s);
 s.hand=s.hand.filter(c=>s.held.has(c));
 refill(s);
 if(s.hand.length<handSize){
  s.pile.push(...shuffle(active.splice(0)));refill(s)
 }
 const fresh=s.hand.slice(s.held.size);
 s.hand=original.map(c=>s.held.has(c)?c:Object.assign(fresh.shift(),{redrawn:true}));
 s.pile.push(...active)
}
function rewindHand(s){
 const target=new Set(s.previous);
 s.deck=s.hand.filter(c=>!target.has(c)).concat(s.deck.filter(c=>!target.has(c)));
 s.pile=s.pile.filter(c=>!target.has(c));
 for(const c of s.previous)if(!s.hand.includes(c))delete c.melted;
s.hand=s.previous.slice();s.held.clear();
 if(s.hand.length<handSize)refill(s)
}
function maskCard(s,c,values){
 (s.masks??=[]).push({card:c,old:{...c}});
 const {origin,redrawn,played}=c;
 if(values.origin||values.form==='Roll')for(const key of Object.keys(c))delete c[key];
 Object.assign(c,values,{origin,redrawn,played});
 if(c===s.installing)c.installing=true;else delete c.installing
}
function restoreThreatMarks(s,c){
 const old=s.masks?.find(m=>m.card===c)?.old;
 if(!old)return;
 for(const key of ['verifiedTurn','coneTurn','alienTurn','melted']){
  if(old[key]!=null)c[key]=old[key];else delete c[key]
 }
}
function unmask(s,c){
 const mask=s.masks?.find(m=>m.card===c);
 if(!mask)return;
 for(const key of Object.keys(c))delete c[key];
 Object.assign(c,mask.old);s.masks.splice(s.masks.indexOf(mask),1)
}
function nextStop(){return gates.findIndex((site,k)=>k>=gate&&!site.bad&&threshold(k)>pos[0])}
function skipToDrop(){
 const index=nextStop(),meters=threshold(index)-pos[0];
 gate=index+1;all('.gate').slice(0,gate).forEach(g=>g.classList.add('spent'));move(0,meters);furthest=Math.max(furthest,pos[0]);
 for(let i=gate;i<Math.min(gates.length,gate+visibleGates);i++)showSite(i);
 updateGatePreview();drawTrack()
}
function skillProblem(s,name){
 if(guided)return 'Finish the tutorial first.';
 const draw=s.deck.length+s.pile.length;
 switch(name){
 case 'Stamping Press':if(!enhancements.some(availableItem))return 'No Imprints available.';break;
 case 'Recall':if(!s.pile.some(c=>c.played))return 'Play an animal into the discard pile first.';break;
 case 'Hot Swap':if(!s.pile.length)return 'Your discard pile is empty.';break;
 case 'Fresh Start':if(!playCards(s).length)return 'Unbench a card first.';if(!draw)return 'No other animals to draw.';break;
 case 'Scout Ahead':if(s.deck.length<2)return 'You need two animals in the draw pile.';break;
 case 'Hitchhiker':if(handSize>=7)return 'All seven seats are full.';if(!draw)return 'No extra animals to draw.';break;
 case 'Time Machine':if(!s.previous?.length)return 'Play your first hand to unlock this.';break;
 case 'Doppelgänger':if(s.hand.length<2)return 'You need two animals in hand.';break;
 case 'All In':if(!s.redraws)return 'No redraws to spend.';break;
 case 'Sacrifice':if(collection.length<=minDeck||s.hand.length<=1||!s.hand.some(c=>collection.includes(c.origin)))return 'Deck too small to sacrifice.';break;
 case 'Emergency Exit':if(nextStop()<0)return 'No Supply Drops ahead.';break
 }
 return ''
}
function chooseSkill(){
 if(phase!=='play'||used||!modal.open||!ultimate)return;
 const skill=ultimate,name=skill.name,s=sides[0],n=skillValues[name],before=handPreview;
 if(skillProblem(s,name))return;
 function commit(...args){
  if(phase!=='play'||used||!modal.open||skill!==ultimate||s!==sides[0])return;
  delete s.scoutOpen;
  const old=s.hand.slice();
  undoStack=[];selected=0;s.aim=false;
  const result=skill.fire(...sides,...args);
  roleSkill(s,name);
  used=true;if(trip)trip.ults++;if(ultimate)playStats.run('activated',ultimate.name);
  s.usedSkill=true;s.jumpTurn=turn;
  if(!gameParked)routeCue('nitrous','boost');
  if(hasMod('double')&&!s.chargeRolled){
   s.chargeRolled=true;
   s.chargePending=Math.random()*100<partValues.double;
   const msg=s.chargePending?'Double Charge · Ready next turn!':'Double Charge · No recharge';
   record(msg);perkNotice(msg);
   if(s.chargePending)tone(980,.18,.18)
  }
  record('⚡ '+name+' · '+skill.desc);closeSheet();controls();
  if(name==='Rising Star'){
   if(!reduced()&&!assist.flash)animate($('#ultimate'),'hit');
   risingStarReveal(result,s.hand,epoch);
   return
  }
  animate($('#ultimate'),'hit');sparks($('#ultimate'));
  if(name==='Stamping Press'&&!reduced())all('#hand .printPrimary').forEach((el,j)=>{
   el.animate([{scale:.88,opacity:.9},{scale:assist.flash?1.1:1.6,opacity:1,offset:.55},{scale:1}],{duration:360,delay:55*j,fill:'backwards',easing:'ease-out'})
  });
  if(!reduced()){
   const start=$('#drawPile').getBoundingClientRect();
   all('#hand .pickCard').forEach((el,j)=>{
    if(old.includes(s.hand[j]))return;
    const box=el.getBoundingClientRect();
    el.animate([{transform:'translate('+(start.left-box.left)+'px,'+(start.top-box.top)+'px) scale(.38) rotate(-12deg)',opacity:0},{transform:'none',opacity:1}],{duration:330,delay:j*38,fill:'backwards',easing:'ease-out'})
   })
  }
  showHandLinks(before)
 }
 function pick(title,items,action,kind='card',order=null,confirm=''){
  const choices=items.map((c,k)=>{
   const v=order?.indexOf(c)??-1;
   const body=kind==='color'?'<i style="color:'+light[c]+'">'+markers.combo('colorMove')+'</i>'+names[c]:kind==='family'?svg('0 0 16 16',familyArt[c])+families[c]:face(c)+'<small>'+tripText(c.name)+'</small>';
   return '<button data-powerpick="'+k+'" class="'+(v>=0?'ordered':'')+'">'+body+(v>=0?'<b>'+(v+1)+'</b>':'')+'</button>'
  }).join('');
  sheet(fieldFrame(name,'shop',fieldLine(powerIcon(skill,3),title,skill.desc)+
   '<div class="skillGrid '+kind+'Choices">'+choices+'</div><div class="skillFoot">'+(order?'<button class="key" id="skipScout">Skip</button>':'<button id="skillBack">Back</button>')+(confirm?'<button id="skillConfirm" class="action">'+confirm+'</button>':'')+'</div>','','skillWindow',order?'':'Cancel'),!!order);
  if(order)$('#skipScout').onclick=()=>commit(items);
  else $('#skillBack').onclick=loadout;
  if(kind==='card'&&items.length>6)$('#sheet .skillGrid').classList.add('many');
  all('[data-powerpick]').forEach((el,k)=>el.onclick=()=>action(items[k]));
 }
 const pile=s.pile.slice().reverse();
 switch(name){
 case 'Stamping Press':return confirmImprintChange(s.hand.map(c=>c.origin).filter(c=>collection.includes(c)),null,commit);
 case 'Recall':return pick('Draw first next turn',pile.filter(c=>c.played),commit);
 case 'Hot Swap':return pick('Choose an animal to send away',s.hand,c=>pick('Replace '+c.name+' with…',pile,d=>commit(c,d)));
 case 'Scout Ahead':{
  s.scoutOpen=true;queueSave();
  const top=s.deck.slice(-n).reverse(),order=[];
  function paint(){
   pick('Tap in draw order · '+order.length+'/'+top.length,top,c=>{
    const k=order.indexOf(c);if(k>=0)order.splice(k,1);else order.push(c);paint()
   },'card',order,'Set order');
   $('#skillConfirm').onclick=()=>commit(order.concat(top.filter(c=>!order.includes(c))))
  }
  return paint()
 }
 case 'Paint Bucket':return pick('Choose your color',names.map((_,i)=>i),commit,'color');
 case 'Family Reunion':return pick('Draw this family first',room.build.children?[...new Set([...s.hand,...s.pile,...s.deck].map(c=>c.type))]:families.map((_,i)=>i),commit,'family');
 case 'Doppelgänger':return pick('Choose the animal to transform',s.hand,c=>pick('Turn '+c.name+' into…',s.hand.filter(x=>x!==c),d=>commit(c,d)));
 case 'Missing Link':return pick('Match both neighbors',s.hand,commit);
 case 'Sacrifice':return pick('Choose an animal to remove',s.hand.filter(c=>collection.includes(c.origin)),c=>{
  pick('Permanently remove '+c.name+'?', [c],()=>{},'card',null,'Remove · +'+n+' Frenzy');
  $('#skillConfirm').onclick=()=>commit(c);$('#skillBack').onclick=chooseSkill
 });
 default:commit()
 }
}

function loadout(){
 const ready=phase==='play'&&ultimate&&!used,problem=ready&&skillProblem(sides[0],ultimate.name);
 const buffs=levels.map((n,t)=>n?fieldLine(powerIcon(upgrade(t,1),4),streakNames[t]+' · Lv '+(n+1),upgradeText(t,n),guideInk.combo):'').join('');
 const effects=activeText();
 sheet(fieldFrame('Vehicle & Nitrous','play',fieldBanner(mount.name,mount.desc)+modNotes()+difficultyNotes(trip?.gear??0)+
  (ultimate?fieldLine(powerIcon(ultimate,3),ultimate.name,nitrousText(ultimate),guideInk.shop)+
   (problem?'<div class="fieldNote">'+problem+'</div>':ready?'<button class="action" id="fireUlt">Activate Nitrous</button>':'<div class="fieldNote">'+(used&&room&&phase==='play'?(sides[0].chargePending?'Recharges next turn':'Used this route'):hasMod('double')?partValues.double+'% chance to recharge once':'Once per route on your turn')+'</div>'):fieldLine(foil(3,0),'Nitrous slot open','Find a Nitrous Pack to equip a power you can use once per route.',guideInk.shop))+
   effects+(buffs?fieldLabel('Streak upgrades')+buffs:'')))
 if(ready&&!problem)$('#fireUlt').onclick=chooseSkill;

}
$('#ultimate').onclick=$('#loadout').onclick=loadout;
function refreshUltimate(){
 document.body.classList.toggle('odStill',reduced()||assist.flash||saveBattery);
 const b=$('#ultimate');
 b.hidden=!ultimate;
 if(!ultimate){b.classList.remove('primed');b.replaceChildren();b.disabled=true;b.removeAttribute('title');b.removeAttribute('aria-label');return}
 const ready=!!ultimate&&phase==='play'&&!used;
 const state=phase==='play'||phase==='busy';
 b.disabled=!ultimate||phase==='busy'||state&&used;
 b.classList.toggle('primed',ready);
 const ridingExtra=state&&sides?.[0]?.normalSize;
 b.classList.toggle('hitchOn',!!ridingExtra);
 const label=ridingExtra?'Hitchhiker +'+(handSize-ridingExtra):state&&used?(sides?.[0]?.chargePending?'Next turn':'Used'):ultimate.name;
 b.innerHTML=powerIcon(ultimate,3)+'<span><small>'+(ready?'ACTIVATE':'NITROUS')+'</small><b>'+label+'</b><em>'+nitrousText(ultimate)+'</em></span>';
 b.title=ultimate.desc;
 b.setAttribute('aria-label',ready?'Activate Nitrous · '+ultimate.name+' · '+ultimate.desc:'Nitrous · '+label)



}
const streakPower=streakNames.map((name,k)=>setting('streak.'+k,'streaks',name,k===chorusSlot?'Frenzy per level':'Power per level',1,1,30));
function upgradeText(t,n){n=tenth(n*streakPower[t]);return t===chorusSlot?'+'+n+' Frenzy on your first animal match each hand':'+'+n+' Power per play on '+(t<5?'family':'color')+' matches'}
function upgrade(t,n){
 return {t,n,name:streakNames[t]+' · Lv '+(levels[t]+1)+' → '+(levels[t]+1+n),desc:upgradeText(t,n),rarity:n-1}
}

function spareWheel(){
 const tire='<path fill="#10172a" stroke="#bbd8ff" d="M8 2H16V4H20V8H22V16H20V20H16V22H8V20H4V16H2V8H4V4H8Z"/><path fill="#6379a3" d="M6 5H10V4H14V6H8V8H6V12H4V8H6ZM18 16H20V18H18V20H14V18H18Z"/><path fill="#d2e7ff" d="M9 6H15V8H18V16H15V18H9V16H6V8H9Z"/><path fill="#374579" d="M11 7H13V17H11ZM7 11H17V13H7Z"/><path fill="#ffcf55" d="M10 10H14V14H10Z"/>';
 return svg('0 0 24 24',tire,'class="tempest" aria-hidden="true"')
}
$('#streakLevels').onclick=()=>{
 const line=t=>{
  const n=levels[t],chorus=t===chorusSlot,family=t<families.length;
  const color=chorus?'#ffcf66':family?'#e2afff':light[t-families.length];
  return '<div class="levelEntry'+(n?' raised':'')+'" style="--tint:'+color+'">'+powerIcon(upgrade(t,1),4)+'<strong>'+streakNames[t]+'</strong><span>Lv '+(1+n)+'</span><b>'+(n?'+'+tenth(n*streakPower[t])+(chorus?' Frenzy':' Power'):'—')+'</b></div>'
 };
 const section=(label,start,end)=>'<section><h3>'+label+'</h3>'+levels.slice(start,end).map((_,i)=>line(i+start)).join('')+'</section>';
 sheet(fieldFrame('Streak levels','combo','<div class="streakBook"><div class="levelGroups">'+section('Family',0,families.length)+
 '<div>'+section('Color',families.length,chorusSlot)+section('Animal',chorusSlot,levels.length)+'</div></div></div>'+
 fieldMore('How permanent upgrades score',fieldLine('combo','Color & family','Each level adds extra Power on every match and its Echoes.')+fieldLine('heat','Animal Streak','Your first animal match each hand grants extra Frenzy.'))))
};

function run(){
 clearUnlockNotice();
 frenzyStep=defaultFrenzyStep;
 trip=null;pendingPick=null;restoreChoice=null;extraEdit=null;packStock=inventory=[];
 editSamples=new WeakMap();mount=stable[0];setRideRules();ultimate=null;levels=streakNames.map(()=>0);used=stunned=false;
 coins=startingCoins;raceCount=stage=depth=0;sides=null;charms=[];
 $('.starResult')?.remove();guided=false;drill='';
 $('.buildGain')?.remove();$('.modGains')?.remove();pendingGains.clear();collection=starterDeck();stages=threatDeck();growth={};seenAnimals=new Set(collection.map(c=>c.species));

 nextRooms();stableScreen()
}
// Depth advances after a win, so the Rest Stop previews the next encounter.
function runLocation(compact=false){
 if(trip?.endlessRoad)return 'Region '+trip.endlessRoad.region+' · ∞';
 if(trip?.lap)return 'Region '+(3*trip.lap+1+stage)+' · ∞';
 const region=Math.min(stage+1,bosses.length);
 const area='Region '+region;
 if(practice||!trip)return area;
 const boss=stage>=bosses.length||!!stages[stage]?.rows[depth]?.[0]?.boss;
 const stop=boss?'Boss '+region:'Route '+(depth+1);
 if(!compact)return area+' – '+stop;
 return '<span>'+area+'</span><span class="routeStep'+(boss?' bossStep':'')+'"><span class="stepDash">– </span>'+stop+'</span>'
}
function updateLeft(racing=false){
 if(cueFocus)dismissCue();
 if(!racing)$('main').classList.remove('bossRace');
 $('#perks').classList.remove('silenced');
 $('#race').innerHTML='<span id="regionName">'+runLocation(true)+'</span>'+(trip?difficultyBadge(trip.gear):'');
 $('#phoneLevel').innerHTML=trip?difficultyBadge(trip.gear):'Menu';
 $('#phoneMenu').setAttribute('aria-label','Run menu'+(trip?' · '+difficultyLabel(trip.gear):''));
 showRunCash(coins);
 if(!racing||!riding('Tank'))$('#loadout').classList.remove('tankLit');
 $('#loadout').title=mount.name+' · '+mount.desc;
 $('#loadout').innerHTML=bus(mount.coat)+'<span><small>VEHICLE ABILITY</small><b style="color:'+mount.coat[0]+'">'+mount.name+'</b><em>'+mount.desc+(trip?.trial!=null?' · '+trials[trip.trial][0]:'')+'</em></span>';
 refreshUltimate();
 $('#viewDeck').textContent='Deck · '+collection.length;
 score();
 $('#count').textContent=modCount().replace('/',' / ');
 $('#shopModCount').textContent=modCount();
 if(phase==='route')refreshRouteTools();
 $('#mobileGems').dataset.capacity=modCount();
 $('#mobileGems').setAttribute('aria-label','Equipped Mods · '+modCount());
 $('#charms').innerHTML=charms.length?charms.map((n,j)=>'<button class="well charm" data-rack-index="'+j+'" data-trinket="'+n+'" id="ch'+n+(charms.indexOf(n)===j?'':'-'+j)+'" aria-label="'+pool[n][0]+'">'+tile(n,null,null,'',true,j)+'</button>').join(''):'<div class="emptyCharms">No mods equipped</div>';
 const inspectCharm=(n,slot)=>canArrangeMods()?manageCharms(slot):sheet(fieldFrame('Your Mods · '+modCount(),'shop',[n,...charms.filter((_,j)=>j!==slot)].map((id,k)=>'<div class="charm well'+(k?'':' chosenCharm')+'" style="--tint:'+tints[charmTier(id)]+'">'+tile(id,null,null,(pool[id].styleKey==='selection'?charmFit(id):'')+charmImpact(id))+'</div>').join('')));
 all('#charms button').forEach((el,i)=>el.onclick=()=>inspectCharm(charms[i],i));
 $('#mobileGems').replaceChildren(...all('#charms .sigil').map((icon,i)=>{
  const button=document.createElement('button'),id=charms[i];
  button.setAttribute('aria-label',pool[id][0]+' · '+charmInfo(id));
  button.dataset.trinket=id;button.dataset.rackIndex=i;
  if(borrowedMod(id))button.classList.add('borrowedMod');
  button.onclick=e=>{
   if(e.detail&&cueFocus!==button&&inspectModCue(button,true))return;
   dismissCue();inspectCharm(id,i)
  };
  button.append(icon.cloneNode(true));
  return button
 }));
 $('main').classList.toggle('many',charms.length>1);
}
function nextRooms(fromShop=false){
 $('#route [data-tip-id="routeTip"]')?.remove();
 clearLesson();
 scouting=fromShop;
 cancelAnimationFrame(cameraFrame);trackView=null; $('#drive').hidden=true; $('#drive').replaceChildren(); $('#climate').replaceChildren();
 $('#roadStop').hidden=true;$('#cardFlights').replaceChildren();$('#message').classList.remove('shuffling');
 all('.fullBurn').forEach(b=>b.remove());
 epoch++;phase='route';turn=0;room=null;preview=null;viewStage=stage;scheduleMusic();wakeUI();
 updateLeft();
 $('#shop').hidden=true;
 $('#route').hidden=false;$('#track').hidden=$('#right').hidden=true;
 $('#utils').before($('#powers'));
 renderRooms();applyPending();refreshGuideIfDue()
}
// Held cards keep their identity while the hand is reordered.
function playCards(s){return s.hand.filter(c=>!s.held.has(c))}
function racer(cards,redraws){
 return {auras:[],loot:[],lastColors:0,opener:0,deck:shuffle(cards),hand:[],held:new Set(),slot:0,pile:[],resolved:[],redraws,nextMove:0,charge:0,colorRun:0,colorMove:0,typeRun:0,herdRun:0,typeMove:0,echoes:0,bestColor:0,bestType:0,peak:0,bonus:targets.map(()=>[]),shield:false,wind:false,slow:false,reverse:false,last:null,lastAdvance:0,targetPlays:targets.map(()=>0),raceBonus:targets.map(()=>0),plays:0}
}

function syncStars(s){
 const n=copiesOf('shine')*C.shine;
 if(!s.boosted&&!n)return;
 const inHand=new Set(s.hand);
 for(const c of s.boosted||[])if(!inHand.has(c)){c.base-=c.handBonus||0;delete c.handBonus}
 for(const c of inHand){c.base+=n-(c.handBonus||0);c.handBonus=n}
 s.boosted=s.hand.slice()
}
function nextAnimal(s){
 if(!s||(!ownsStyle('peek')&&!(s.peekUntil>=turn)))return;
 if(s.deck.length)return s.deck.at(-1);
 if(!s.pile.length)return;
 if(!s.pile.includes(s.peek))s.peek=s.pile[Math.floor(Math.random()*s.pile.length)];
 return s.peek
}

function refill(s){
 const limit=handSize-(s.shortHand||0);
 s.lastDraw={count:limit-s.hand.length,remaining:s.deck.length,shuffled:0};
 while(s.hand.length<limit){
 if(!s.deck.length){
 s.lastDraw.shuffled=s.pile.length;
 if(s===sides?.[0]&&s.pile.length){
  s.mixes=(s.mixes||0)+1;
  if(work(40))modGain(workId(40),'Frenzy this route','+'+tenth((s.mixes-1)*wv(40)),'+'+tenth(s.mixes*wv(40)))
 }
 s.deck=shuffle(s.pile.splice(0));
 for(const c of s.deck)delete c.redrawn;
 if(s.peek&&s.deck.includes(s.peek))s.deck.push(...s.deck.splice(s.deck.indexOf(s.peek),1));
 delete s.peek;
 if(!s.deck.length)break
 }
 if(s.drawingFamily!=null){
  const index=s.deck.findLastIndex(c=>c.type===s.drawingFamily);
  if(index>=0)s.deck.push(...s.deck.splice(index,1))
 }
 const drawn=s.deck.pop();delete drawn.melted;s.hand.push(drawn)
 }
 syncStars(s)
}
// The second position is signed. It starts off the road and has no cards or turns.
let caught=false,furthest=0;
const practiceChase={start:5,minGap:3,maxGap:8,travelGap:12,rule:'The fire follows your pace. It can’t catch you during the tutorial.'};
const headStart=c=>c.training?practiceChase.start:Math.max(4,Math.round(c.length*headStartPercent/100));
// Aim just behind the actual landing point, including very small hands and overkill.
function practiceAdvance(bus,front,meters){
 const travel=Math.min(finishSpace-bus,Math.max(0,Math.round(meters)));
 const gap=Math.min(practiceChase.maxGap,practiceChase.minGap+Math.floor(travel/8));
 return Math.max(0,bus+travel-front-gap)
}
function baseAdvance(r,map,t){
 if(r.endless)return endlessAdvance(t);
 return Math.max(1,Math.round(courseFor(r,map).length*powerFor(r,map)/100*(1+(r.trainingCourse?48:tuning.surgeGrowth)/100)**(t-1)))
}
function inDanger(){return !!room&&pos[0]-pos[1]<=baseAdvance(room,stage,turn)}
function charmSpeed(rate,h,s,plans){
 for(const id of signatureIds(0,3))rate*=.92**(s.lastColors*pool[id].n);
 for(const id of signatureIds(0,14))rate*=.8**(h.reduce((n,c,k)=>n+(cardTargets(c).includes(pool[id].target)?plans[k].copies:0),0)*pool[id].n);
 for(const id of matchingCharms(0,3))if(turn===1)rate*=.7**pool[id].n;
 for(const id of matchingCharms(0,11))rate*=.85**(h.reduce((n,c,k)=>n+(cardTargets(c).includes(pool[id].target)?plans[k].copies:0),0)*pool[id].n);
 return rate
}
function adjustSurge(step,s,r){return s.reverseChase?-step:r.fog?fogStep(step):step}
function chaseStep(plan,meters=plan.distance,bonus=null){
 if(room?.trainingCourse)return practiceAdvance(pos[0],plan.positions[1],meters);
 if(turn===1&&work(86))return 0;
 if(stunned||sides[0].waitMoves)return 0;
 const h=scoredThreatCards(plan),r=plan.racers[1],s=plan.racers[0];
 let pct=100;
 const base=baseAdvance(room,stage,turn);
 if(!hijacked()&&room.boss){
  if(room.boss.key==='heads')pct+=hydraSpeed(plan);
  else if(surgeTurn(turn))pct+=({wind:strike.wind,tax:s.redraws*strike.tax,rocket:strike.rocket*(1+gate),swarm:s.echoCount*(room.boss.echoRate||0)}[room.boss.key]||0)
 }else if(!hijacked()&&room.build.speed)pct+=room.build.speed(h,s);
 let distance=base*pct/100;
 if(!hijacked()&&surgeTurn(turn)&&room.build?.key==='clone')distance+=Math.max(0,meters)*strike.clone/100;
 // Slows compound independently, so successive effects still help without reversing time.
 let rate=(1-.25*(r.drag||0))*.9**((r.venom||0)+(r.slow||0));
 for(const a of r.auras)if(a.until>=turn){
  const count=a.target==null?1:h.filter(c=>cardTargets(c).includes(a.target)!==!!a.invert).length;
  rate*=.8**(Math.abs(a.n)*count)
 }
 rate=charmSpeed(rate,h,s,plan.plans);
 const step=Math.max(1,Math.round(distance*rate));
 const surge=room.endless&&!s.reverseChase?endSurge(base,adjustSurge(step,s,r)):adjustSurge(step,s,r);
 // Block one actual extra surge, not a rounded-away bonus or a retreat.
 if(detourReady(s)&&surge>0&&distance>base){
  const normalSurge=adjustSurge(Math.max(1,Math.round(base*rate)),s,r);
  if(surge>normalSurge){
   if(bonus)Object.assign(bonus,{enabled:true,percent:0,meters:0,extra:0,detour:surge-normalSurge});
   return normalSurge
  }
 }
 if(bonus){
  bonus.copy=!hijacked()&&room.build?.key==='clone'&&surgeTurn(turn);
  bonus.enabled=hijacked()?false:room.boss?room.boss.key==='heads'||surgeTurn(turn)&&(!!room.boss.echoRate||['wind','tax','rocket','clone'].includes(room.boss.key)):!!room.build.speed||bonus.copy;
  bonus.percent=pct-100;
  // Keep the original hazard trigger for gameplay. For display, compare
  // the two rounded landing distances after the same slows and U-Turn.
  const normal=Math.max(1,Math.round(base*rate));
  bonus.extra=step-normal;
  const unboosted=adjustSurge(normal,s,r);
  bonus.meters=surge-unboosted;
  // For an unmet condition, show the cost of triggering it using the
  // current hand's slowdowns. The badge always reports the live total.
  const rule=room.build.surge;
  if(rule&&rule.when.startsWith('if ')&&!s.reverseChase){
   bonus.cost=adjustSurge(Math.max(1,Math.round(base*(100+rule.rate)/100*rate)),s,r)-unboosted
  }
 }
 return surge
}
function advanceChase(step,deferCharmRefresh=false){
 const s=sides[0],r=sides[1];
 pos[1]+=step;r.lastAdvance=step;
 stunned=false;s.thisTurn=0;r.venom=r.slow=0;
 if(r.fog)r.fog--;
 if(s.waitMoves)s.waitMoves--;
 for(const p of sides)p.drag=p.rush=p.burst=p.echo=0;
 const outcome=surgeOutcome(pos[0],pos[1],s.shield);
 if(pos[0]>pos[1]&&pos[0]-pos[1]<=5&&work(98))s.tail=turn+1;
 if(outcome==='shield'&&work(95))s.airbag=turn+1;
 if(outcome==='caught')caught=true;
 if(outcome==='spare'){
  // Commit only on the real surge. Planning a hand never consumes a Mod.
  breakWork(strategy('spare'));
  pos[1]=pos[0]-Math.ceil(routeSpan()*(tuning.spareLead/100));
  if(!deferCharmRefresh)updateLeft(true);
  return outcome
 }
 if(outcome!=='shield')return outcome;
 if(trip?.assistShield)trip.assistShield=false;else if(riding('Medic')&&trip)trip.usedShieldStage=stage;
 s.shield=!!s.backupShield;s.backupShield=Math.max(0,Number(s.backupShield||0)-1);pos[1]=pos[0]-Math.ceil(routeSpan()*(tuning.shieldLead/100));return 'shield'
}
const dropRedraws=[['Air Mail',1],['Pit Stop',2],['Pit Crew',2],['Midnight',2],['Daybreak',3]].map(([name,n])=>setting('drop.'+name,'drops',name,'Redraws',n,1,20));
function applyRouteSites(){
 const reset=(id,desc,action)=>{
  for(const g of new Set([...allSites,...wildSites,...starterSites]))if(g.rule===id)Object.assign(g,{desc,action})
 };
 // Keep each Roof Rack activation. Truck repeats still trigger redraws and on-drop Mods.
 function receiveShield(bus,repeat=0){
  if(repeat%truckRepeats())return;
  if(ownsStyle('supply')&&bus.shield)bus.backupShield=Number(bus.backupShield||0)+1;
  bus.shield=true
 }
 const shield=routeAction(({bus},n,repeat)=>receiveShield(bus,repeat));
 const shieldDesc='Block one catch and regain a '+tuning.shieldLead+'% lead. The shield expires at the end of this route.';
 reset(0,'Push the threat back.',routeAction(({shift},n)=>shift(1,-n*pace)));
 reset(10,'Push the threat back.',routeAction(({shift},n)=>shift(1,-n*pace)));
 reset(16,'Your next card gets +2 Echoes and plays two extra times.',()=>{sides[0].doubleEcho=Number(sides[0].doubleEcho||0)+1});
 reset(17,'Gain 2 redraws.',routeAction(({bus})=>bus.redraws+=2));
 reset(18,shieldDesc,shield);
 reset(23,shieldDesc,shield);
 for(const g of new Set([...allSites,...wildSites,...starterSites])){
  if(g.rule===2)Object.assign(g,{name:'Air Mail',desc:'Gain 1 redraw.',action:routeAction(({bus})=>bus.redraws++)});
  if(g.rule===5||g.rule===22){
   if(g.rule===22&&g.name==='Snare')g.name='Trail Mix';
   Object.assign(g,{desc:'Your next '+typeName(g.target)+' gets +'+g.n+' Power.',action:function(n){sides[0].bonus[this.target].push([n,this.name])}})
  }
  if(g.rule===24)g.name='Fuel Tank';
  configureMovementDrop(g);
  if(g.rule===26)g.name='Pit Crew';
  const refill=g.rule===2?0:g.rule===17?1:g.rule===26?2:g.name==='Midnight'?3:g.name==='Daybreak'?4:-1;
  if(refill!==-1){
   const n=dropRedraws[refill];
   const draws=n+' redraw'+(n===1?'':'s');
   Object.assign(g,refill===4?daybreakDetails(n):{sign:'+'+draws,desc:'Gain '+draws+'.'});
   g.action=routeAction(({bus},value,repeat)=>{bus.redraws+=n;if(refill===4)receiveShield(bus,repeat)})
  }
  if(g.name==='Firebreak')Object.assign(g,{desc:shieldDesc,action:shield});
  if(g.rule===21)g.desc='All Insects gain +'+g.n+' Power for the rest of this route.';
  if(g.rule===3)g.desc='Your next card gets +'+g.n+' Power.';
  if([6,7,8,11,12,13,14,15].includes(g.rule))g.desc='Your next '+typeName(g.target)+' gets +'+g.n+' Power.';
  if([5,6,7,8,11,12,13,14,15,22].includes(g.rule))g.desc='Your next '+typeName(g.target)+' gets +'+g.n+' / +'+(g.n+1)+' / +'+(g.n+2)+' Power in Regions 1 / 2 / 3.';
  g.desc=g.desc.replace(/for both sides/gi,'for you').replace(/their next/g,'your next').replace(/Both (?:sides|racers)[’']? next/gi,'Your next').replace(/Both (?:sides|racers) /gi,'You ').replace(/ for both sides/g,'').replace(/Both (?:sides|racers)[’']/g,'Your').replace('You repeat their','You repeat your')
 }
}


