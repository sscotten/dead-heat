let modCues=new Map(),cueFocus=null,cueReplayTimer=0,cuePrev=null;
function cueSymbols(v,mini=false){
 const count=v.icons.length;
 if(mini&&(!count||v.icons.some(i=>i.kind==='rank'&&i.value>9)||count>4||['hybrid','pair','wanted','family','borrow'].includes(v.kind)))return (v.kind==='wanted'&&count?starAnimal(v.icons[0].value):'')+tripText(v.short);
 if(!count)return '';
 return v.icons.map(({kind,value,lit,past,tone},i)=>{
  let content='';
  if(kind==='animal')content=value==null?'?':starAnimal(value);
  else if(kind==='paw'||kind==='family')content=svg('0 0 16 16',carryFamilies[value]);
  else if(kind==='color')tone=light[value]||'#8c88a4';
  else if(kind==='dual')content=(i?svg('0 0 16 16',carryFamilies[0]):svg('0 0 16 16',carryArt('color',{s:0})))+value;
  else content=tripText(value)+(mini?'':'★');
  return '<i class="cuePiece cp-'+kind+(lit?' earned':'')+(past?' past':'')+'" style="--bit:'+(tone||'var(--signalInk)')+'">'+content+'</i>'
 }).join('')
}
function cueInk(v){
 if(v.status==='active'&&v.text?.includes('Overdrive'))return '#e0a1ff';
 return v.status==='risk'||v.danger?'#ff887d':v.status==='active'?'#ffe082':v.status==='done'?'#93a4b8':'#8aeada'
}
function cueReadout(v,compact=false){
 return '<span class="cueStrip" data-theme="'+v.kind+'" style="--signalInk:'+cueInk(v)+'">'+(v.icons.length?'<span class="cueSymbols">'+cueSymbols(v)+'</span>':'')+'<span class="cueText">'+tripText(compact&&v.compact||v.text)+'</span></span>'
}
function dismissCue(){
 cueFocus=null;$('#modPeek')?.remove();
 clearTimeout(cueReplayTimer);$('#cueArt')?.remove()
}
function playCue(v,pinned=false){
 if(!v||!v.slots.length||phase!=='play'||modal.open||sides[0].aim)return;
 clearTimeout(cueReplayTimer);$('#cueArt')?.remove();
 const tiles=all('#hand .pickCard');
 const area=document.createElement('div');area.id='cueArt';area.setAttribute('aria-hidden','true');area.dataset.theme=v.kind;
 area.style.setProperty('--signalInk',cueInk(v));
 const cards=v.slots.map(slot=>tiles[slot]?.querySelector('.card')).filter(Boolean);
 const boxes=cards.map(card=>card.getBoundingClientRect());
 const pair=v.kind==='pair',bridge=v.kind==='bridge',fall=v.kind==='fall',stars=['fall','rise','grow','star','borrow'].includes(v.kind);
 const painted=new Set();
 for(const [i,r] of boxes.entries()){
  if(!r.width||painted.has(cards[i]))continue;
  painted.add(cards[i]);
  const ring=document.createElement('div');
  const ink=pair&&i>=2?'#84edff':v.kind==='color'||v.kind==='sequence'&&v.key===17?light[+cards[i].dataset.shade]:cueInk(v);
  ring.className='cueRing';
  ring.style.cssText='--halo:'+ink+';--wait:'+i*48+'ms;left:'+r.x+'px;top:'+r.y+'px;width:'+r.width+'px;height:'+r.height+'px';
  if(stars||v.kind==='lowest'){
   const star=cards[i].querySelector('.rankStar')?.getBoundingClientRect();
   if(star)ring.innerHTML='<i class="cueStar" style="top:'+(star.top-r.top-3)+'px;left:'+(star.left-r.left-3)+'px;width:'+(star.width+6)+'px;height:'+(star.height+6)+'px"></i>'
  }
  if(v.kind==='strip'){
   const badge=cards[i].querySelector('.printPrimary')?.getBoundingClientRect();
   if(badge)ring.innerHTML='<i class="cueStar" style="top:'+(badge.top-r.top-2)+'px;left:'+(badge.left-r.left-2)+'px;width:'+(badge.width+4)+'px;height:'+(badge.height+4)+'px"></i>'
  }
  if(v.kind==='grow'&&v.award?.includes(v.slots[i]))ring.innerHTML+='<b>+'+wv(24)*wc(24)+'★</b>';
  if(v.kind==='gold')ring.innerHTML+='<b>Golden</b>';
  if(v.kind==='fall'&&v.award?.includes(v.slots[i]))ring.innerHTML+='<b>↻ +'+wv(25)*wc(25)+'</b>';
  if(v.kind==='reset'&&v.status==='risk'&&v.key===42)ring.innerHTML+='<b>Reset</b>';
  area.append(ring)
 }
 // Arcs travel above the matching feature even when cards between them are skipped.
 let paths='';
 for(let i=1;i<boxes.length;i++){
  if(pair&&i%2===0||v.kind==='grow'&&i%3===0||fall&&v.status==='active'&&v.breaks?.includes(i))continue;
  if(!pair&&!bridge&&!['rise','fall','grow','sequence'].includes(v.kind))break;
  const a=boxes[i-1],b=boxes[i];
  if(!a.width||!b.width||a.x===b.x)continue;
  const bottom=bridge||pair&&i>=3;
  const dir=b.x>a.x?1:-1,y=bottom ? .88 : pair ? .08 : stars ? .13 : .24;
  const ax=a.x+a.width*(.5+dir*.22),bx=b.x+b.width*(.5-dir*.22),ay=a.y+a.height*y,by=b.y+b.height*y;
  const mid=(ax+bx)/2,arc=(bottom?1:-1)*Math.min(28,Math.abs(ax-bx)*.17);
  const ink=pair&&i>=3?'#84edff':cueInk(v);
  const d='M'+ax+' '+ay+' Q'+mid+' '+(Math.min(ay,by)+arc)+' '+bx+' '+by;
  paths+='<path d="'+d+'" stroke="#170e2c" stroke-width="5"/><path d="'+d+'" stroke="'+ink+'" stroke-width="2.4"/>';
  if(!pair){
   const cy=(ay+by+arc)/2;
   paths+='<path d="M-3 -4L2 0L-3 4" transform="translate('+mid+' '+cy+') scale('+dir+' 1)" stroke="#160d29" stroke-width="5"/><path d="M-3 -4L2 0L-3 4" transform="translate('+mid+' '+cy+') scale('+dir+' 1)" stroke="'+ink+'" stroke-width="2.7"/>'
  }
 }
 if(paths)area.insertAdjacentHTML('beforeend','<svg width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>');
 document.body.append(area);
 const quiet=assist.flash||reduced();
 if(!quiet){
  for(const node of area.querySelectorAll('.cueRing'))node.animate([{opacity:.2,scale:'.94'},{opacity:1,scale:'1.04',offset:.55},{opacity:1,scale:'1'}],{duration:245,delay:parseInt(node.style.getPropertyValue('--wait')),fill:'backwards'});
  if(!pinned)area.animate([{opacity:1},{opacity:0}],{duration:245,delay:980,fill:'forwards'})
 }
 if(!pinned)cueReplayTimer=setTimeout(()=>area.remove(),1260)
}
function inspectModCue(button,touch=false){
 const id=Number(button.dataset.trinket),v=modCues.get(id);
 if(!v||!button.closest('#mobileGems,#charms')||phase!=='play'||modal.open||sides[0].aim||drag?.art)return false;
 if(cueFocus===button&&$('#modPeek'))return true;
 dismissCue();hideTip();cueFocus=button;
 const box=document.createElement('div');box.id='modPeek';box.classList.toggle('byTap',touch);
 box.style.setProperty('--signalInk',cueInk(v));
 const item=pool[id];
 box.innerHTML='<div class="cueHeading">'+tileArt(id)+'<strong>'+tripText(item[0])+'</strong><b class="cueSlots">'+modCount()+'</b>'+(touch?'<button type="button">Details ›</button>':'')+'</div>'+cueReadout(v)+'<div class="cueDesc">'+(modFactor(id)?odTag(modFactor(id))+' ':'')+heatText(tripText(modDescription(id)))+'</div>';
 document.body.append(box);
 if(touch)box.querySelector('button').onclick=()=>{dismissCue();button.click()};
 const r=button.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
 const side=r.right+12+w<$('#controls').getBoundingClientRect().left&&!!button.closest('#charms');
 let x=side?r.right+9:r.left+(r.width-w)/2,y=side?r.top+(r.height-h)/2:r.top-h-9;
 if(!side&&y<5)y=r.bottom+8;
 box.style.left=Math.max(6,Math.min(innerWidth-w-6,x))+'px';
 box.style.top=Math.max(5,Math.min(innerHeight-h-5,y))+'px';
 playCue(v,true);
 return true
}
document.addEventListener('pointerdown',e=>{
 if(cueFocus&&!cueFocus.contains(e.target)&&!e.target.closest('#modPeek'))dismissCue()
},true);
document.addEventListener('pointerout',e=>{
 if(cueFocus&&e.pointerType!=='touch'&&cueFocus.contains(e.target)&&!cueFocus.contains(e.relatedTarget))dismissCue()
});
document.addEventListener('focusout',e=>{if(cueFocus===e.target&&!$('#modPeek')?.classList.contains('byTap'))dismissCue()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissCue()});
window.addEventListener('resize',dismissCue);
window.addEventListener('blur',dismissCue);
document.addEventListener('scroll',e=>{if(!e.target.closest?.('#modPeek'))dismissCue()},true);
function drawModCues(plan,lit){
 dismissCue();
 const views=modCues=buildModCues(plan);
 if(!views.size&&!cuePrev)return;
 const prev=cuePrev?.s===sides[0]?cuePrev.views:null;
 const tiles=all('#hand .pickCard');
 let flash=null;
 for(const [id,v] of views){
  if(v.status==='active')lit.add(id);else lit.delete(id);
  const old=prev?.get(id);
  const fresh=old?.status!==v.status||old?.slots.join()!==v.slots.join();
  const priority=v.status==='risk'||v.danger?4:['grow','bridge','pair','rise','fall','sequence','gold'].includes(v.kind)?3:1;
  if(fresh&&v.slots.length&&(v.status==='active'||v.status==='risk')&&priority>(flash?.priority??0))flash={priority,v};
  if(v.badges)for(const [at,name] of v.badges){
   const tile=tiles[at];if(!tile)continue;
   let chip=tile.querySelector('.benchProgress');
   if(!chip){chip=document.createElement('span');chip.className='benchProgress';chip.setAttribute('aria-hidden','true');tile.append(chip)}
   const piece=document.createElement('i');piece.className=v.kind;piece.textContent=name;chip.append(piece);
   tile.setAttribute('aria-label',tile.getAttribute('aria-label')+'. '+pool[id][0]+' '+name)
  }
  if(v.kind==='lowest')for(const at of v.slots)tiles[at]?.classList.add('lowStar');
  if(v.kind==='strip'&&v.status==='active')tiles[v.slots[0]]?.classList.add('stripSoon');
  if(v.kind==='gold'&&v.status==='active')tiles[v.slots[0]]?.classList.add('gildSoon');
  if(v.status==='risk'&&v.key===42)for(const at of v.slots)tiles[at]?.classList.add('resetRisk')
 }
 if(plan&&!sides[0].aim){
  for(const [i,p] of plan.plans.entries()){
   if(p.borrowedStars==null||plan.cards[i].reprise)continue;
   const tile=tiles[sides[0].hand.indexOf(plan.cards[i])],card=tile?.querySelector('.card');
   if(!card)continue;
   const star=card.querySelector('.rankStar');if(!star)continue;
   star.outerHTML=rankStars(p.borrowedStars,p.shade);
   tile.classList.add('borrowedStar');
   tile.setAttribute('aria-label',tile.getAttribute('aria-label')+'. Big Shoes · borrowed '+p.borrowedStars+' stars.')
  }
 }
 if(flash&&prev&&!sides[0].aim&&!assist.flash&&!reduced())requestAnimationFrame(()=>{
  if(modCues===views&&!cueFocus&&!drag?.art)playCue(flash.v)
 });
 cuePrev=views.size?{s:sides[0],views}:null
}
function drawModReadout(button,v){
 const mobile=!!button.closest('#mobileGems');
 const dest=mobile?button:button.querySelector('.charmCopy');
 if(!dest)return;
 let label=dest.querySelector('.modProgress');
 if(!v){
  if(label)label.remove();
  delete button.dataset.progress;
  return
 }
 if(!label){label=document.createElement('span');label.className='modProgress';label.setAttribute('aria-hidden','true');dest.append(label)}
 button.dataset.progress=v.status;
 label.style.setProperty('--signalInk',cueInk(v));
 const simple=v.status==='done'?'✓':v.short;
 const html=mobile?'<span class="cueMini">'+(v.status==='done'||v.status==='risk'&&v.kind==='reset'?tripText(simple):cueSymbols(v,true))+'</span><span class="cueTiny">'+tripText(simple.length<=4?simple:v.status==='active'?'✓':v.status==='risk'?'!':'…')+'</span>':cueReadout(v,true);
 if(label._content!==html){label.innerHTML=html;label._content=html}
}
function previewCharms(plan,forecast){
 if(!charms.length){if(cuePrev)drawModCues(null,new Set());return}
 const lit=new Set();
 if(plan){
  const mark=e=>{if(e.charm!=null&&e.owner!==1)lit.add(e.charm)};
  for(const card of plan.plans)card.events.forEach(mark);
  plan.multipliers.forEach(mark);
  // These happen outside the score sequence.
  if(sides[0].held.size){
   lit.add(strategy('patience'));lit.add(workId(34));
   if([...sides[0].held].some(c=>highStar(c)))lit.add(workId(32));
   if(benchModKeys.some(ownsStyle))lit.add(workId(35))
  }
  if(plan.regen)lit.add(workId(106));
  if(plan.cards.length===1)lit.add(workId(2));
  if(workPairs(plan.cards))lit.add(workId(45));
  if(!workStat(47))lit.add(workId(47));
  if(!sides[0].stripped&&plan.cards.some(c=>c.trait))lit.add(workId(50));
  if(!sides[0].gilded&&plan.cards.some(c=>!c.trait&&highStar(c)))lit.add(workId(67));
  if(plan.cards.some(c=>c.name==='Cat'))lit.add(workId(100));
  if(forecast?.state==='escape'&&ownsStyle('selection')){
   const lead=selectionLeader(plan.cards,plan.plans);
   if(lead&&collection.some(c=>c.species!==lead.target.species))lit.add(strategy('selection'))
  }
  if(forecast?.state==='spare')lit.add(strategy('spare'));
  if(forecast?.next>gate&&gates.slice(gate,forecast.next).some(site=>!site.bad)){lit.add(strategy('supply'));lit.add(strategy('signal'))}
  if(forecast?.state==='escape'&&ownsStyle('invest')&&!(room.boss&&stage===stages.length-1)){
   const earnings=plan.plans.reduce((sum,p)=>sum+(p.cash||0),0);
   if(coins+earnings+(riding('Solar')?fleet.gold:0)>=C.invest)lit.add(strategy('invest'))
  }
 }
 drawModCues(plan,lit);
 // Update both layouts so a rotation never loses a cue. No layout reads or new
 // animations while the condition stays true.
 for(const button of all('#charms [data-trinket],#mobileGems [data-trinket]')){
  const id=+button.dataset.trinket,item=pool[id];
  const bonus=liveBonus(id,button.dataset.rackIndex==null?undefined:+button.dataset.rackIndex),s=sides[0],k=item.work;
  const value=bonus?.mark||(k===36?'1★':k===57?names[s.markColor]:k===58?(s.bountyClaimed?'✓':s.wantedName):k===46?selectionLeader()?.target?.name:'');
  if(button.closest('#mobileGems')){
   let tag=button.querySelector('.workMark');
   if(value){
    if(!tag){tag=document.createElement('b');tag.className='workMark';button.append(tag)}
    if(tag.textContent!==value)tag.textContent=value;
    tag.style.setProperty('--tone',k===57?light[s.markColor]:'#ffe89a')
   }else if(tag)tag.remove()
  }else if(bonus||k){
   const label=button.querySelector(bonus?'.kitLive':'small'),text=bonus?bonus.label:modDescription(id);
   if(label&&label.dataset.copy!==text){label.dataset.copy=text;label.innerHTML=bonus?tripText(text):(modFactor(id)?odTag(modFactor(id))+' ':'')+heatText(text)}
  }
  const cue=modCues.get(id);
   const factor=modFactor(id);
   if(factor){const mark='×'+factor;if(button.dataset.drive!==mark)button.dataset.drive=mark}
  drawModReadout(button,cue);
  const state=!plan||['peek','slot','shine'].includes(item.styleKey)?'':isPositionMod(id)?(bonus?.mark?'active':'idle'):lit.has(id)?'active':'idle';
  const signature=(value||'')+'|'+bonusText(bonus)+'|'+(cue?.text||'');
  if((button.dataset.cue||'')===state&&button.dataset.readout===signature)continue;
  button.dataset.readout=signature;
  if(state)button.dataset.cue=state;else delete button.dataset.cue;
  button.setAttribute('aria-label',item[0]+(state==='active'?' · Active this hand':'')+(cue?' · '+cue.text:'')+' · '+charmInfo(id));
  if(tipAnchor===button)hideTip()
 }
}
// The Tank preview reads the scored slots, including borrowed stars. It never
// re-scores by DOM position: benched cards and Encore have no visible slot here.
let tankPreview=null,tankClickAt=-1;
function tankLockSound(){
 if(muted||document.hidden||frozen||gameParked||!window.AudioContext)return;
 unlockAudio();
 const t=audio.currentTime;
 if(t-tankClickAt<.24)return;
 tankClickAt=t;
 // Two short catches, with a softer metal tail. No game RNG.
 for(const [offset,hz,peak,len] of [[0,1130,.028,.028],[.046,490,.058,.058],[.046,132,.09,.088],[.048,2270,.012,.046]]){
  const o=audio.createOscillator(),gain=audio.createGain(),at=t+offset;
  o.type='triangle';o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(hz*.54,at+len);
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(peak,at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(gain);gain.connect(fxBus);o.start(at);o.stop(at+len+.002)
 }
}
function refreshTankGuide(ready,chosen,plans){
 const tank=riding('Tank');
 if(!tank&&!tankPreview)return;
 const area=$('#handArea'),ride=$('#loadout');
 area.classList.toggle('tankDrive',tank);
 if(!tank){
  $('#tankGuide')?.remove();ride.classList.remove('tankLit');tankPreview=null;return
 }
 const side=sides[0];
 if(tankPreview?.side!==side||tankPreview.turn!==turn){
  tankPreview={side,turn,lit:new Set(),art:$('#loadout .coach')?.outerHTML||bus(mount.coat)}
 }
 let guide=$('#tankGuide');
 if(!guide){
  guide=document.createElement('div');guide.id='tankGuide';guide.setAttribute('role','status');
  guide.setAttribute('aria-atomic','true');area.prepend(guide)
 }
 const visible=ready&&chosen.length>0;
 guide.hidden=!visible;
 if(!visible){
  ride.classList.remove('tankLit');
  if(!chosen.length)tankPreview.lit.clear();
  return
 }
 const prev=tankPreview.lit,lit=new Set(),tiles=all('#hand .pickCard'),edges=[];
 let bonus=0;
 const fresh=[];
 for(const [j,card] of chosen.entries()){
  const plan=plans[j],slot=side.hand.indexOf(card),tile=tiles[slot];
  if(j){
   const rising=plan.tankRise;
   const icon=rising?'M1 0H4V2H6V4H8V5H9V7H8V8H6V10H4V12H1V9H3V7H5V5H3V3H1Z':'M0 0H3V2H4V3H6V2H7V0H10V3H8V4H7V6H8V7H10V10H7V8H6V7H4V8H3V10H0V7H2V6H3V4H2V3H0Z';
   edges.push('<span class="tankJoin '+(rising?'rise':'break')+'" style="--at:'+slot+'">'+svg(rising?'0 0 10 12':'0 0 10 10',pathD(icon,'currentColor'))+'</span>')
  }
  if(!plan.tank)continue;
  lit.add(card);bonus+=plan.tankPower;
  tile.querySelector('.card').classList.add('tankBoost');
  tile.classList.add('tankLit');
  tile.setAttribute('aria-label',tile.getAttribute('aria-label')+'. Tank doubles star Power, +'+plan.tankPower+' Power.');
  if(!prev.has(card))fresh.push(tile)
 }
 const active=lit.size>0;
 tankPreview.lit=lit;
 ride.classList.toggle('tankLit',active);
 guide.classList.toggle('active',active);
 guide.style.setProperty('--slots',side.hand.length);
 const range=tripNum(bonus)+' → '+tripNum(bonus*2);
 const text=active?'STAR POWER ×2<i>'+range+'</i>':(chosen.length>1?'Stars low to high':'Play 2+ animals')+'<i>×2</i>';
 const html='<span class="tankPlate">'+tankPreview.art+'<b>'+text+'</b></span>'+edges.join('');
 if(guide._last!==html){
  guide.innerHTML=html;guide._last=html;
  guide.setAttribute('aria-label',active?'Tank doubles star Power on '+lit.size+' of '+chosen.length+' played animals, from '+bonus+' to '+bonus*2+'.':'Tank inactive. Play at least two animals with rising stars.')
 }
 if(!fresh.length)return;
 tankLockSound();
 if(reduced()||assist.flash)return;
 guide.firstElementChild.animate([{scale:'.97',filter:'brightness(1.6)'},{scale:'1.045',offset:.4},{scale:'1'}],{duration:325});
 ride.animate([{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{duration:460});
 fresh.forEach((tile,index)=>{
  const star=tile.querySelector('.rankStar');
  star.animate([{scale:'1'},{scale:'1.2',filter:'brightness(1.5)',offset:.33},{scale:'.97',offset:.78},{scale:'1'}],{duration:340,delay:index*70,easing:'ease-out'});
  const burst=document.createElement('span');burst.className='tankFlare';burst.setAttribute('aria-hidden','true');
  tile.append(burst);
  burst.animate([{opacity:0,scale:'.55'},{opacity:1,scale:'.92',offset:.35},{opacity:0,scale:'1.4'}],{duration:425,delay:index*70,easing:'ease-out'}).onfinish=()=>burst.remove()
 })
}
// The hand strip and the small contextual cues use the same resolved cards as
// the score preview. Never roll an Imprint or break a Mixer tie in the UI.
const stripRides=new Set(['Party','Ice','Limo','Chariot','Mixer']);
function mixerCounts(s){
 const counts=new Map();
 for(const [card,n] of s.mixerPlays||[])counts.set(card.origin,n);
 return counts
}
function mixerLeaders(s){
 if(collection.length<=minDeck)return {text:'Deck too small to merge',label:'No merge this route.'};
 const counts=mixerCounts(s);
 const ranked=collection.filter(card=>counts.get(card)>0).sort((a,b)=>counts.get(b)-counts.get(a));
 if(!ranked.length)return {text:'Most played pair<i>— + —</i>',label:'Your two most played cards merge at the end of this route.'};
 const [a,b,c]=ranked;
 const tile=card=>'<span class="mixPortrait" style="--hue:'+light[card.s]+'">'+starAnimal(card.animal)+card.base+'★</span>';
 const ambiguity=b&&c&&counts.get(b)===counts.get(c);
 const tied=ambiguity?ranked.filter(card=>counts.get(card)===counts.get(b)).length:0;
 const allTied=ambiguity&&counts.get(a)===counts.get(b);
 const identify=card=>names[card.s]+' '+card.name+', '+card.base+' stars ('+counts.get(card)+' plays)';
 const label=allTied?tied+' cards tied for first. Two are picked at random if the tie holds.':identify(a)+' and '+(!b?'an undecided second card.':ambiguity?tied+' cards tied for second. One is picked at random if the tie holds.':identify(b)+'. Combined stars: '+(a.base+b.base)+'.');
 const text=allTied?'Most played<i>'+tied+' tied for first</i>':'Merge '+tile(a)+' + '+(!b?'?':ambiguity?'<i>'+tied+' tied</i>':tile(b)+'<i>→ '+(a.base+b.base)+'★</i>');
 return {text,label,active:!!b&&!ambiguity}
}
const canImprintHeld=card=>!!card.origin&&(!card.trait&&!card.origin.trait||work(108)&&imprintPool(card,enhancements.filter(availableItem)).length>0);
const keptChance=()=>'<span class="rideStamp" aria-hidden="true">'+svg('0 0 14 14',pathD('M5 0H9V2H11V6H9V8H13V10H14V12H0V10H1V8H5V6H3V2H5ZM1 13H13V14H1Z','currentColor'))+fleet.chariot+'%</span>';
function rideHandSummary(id,s,chosen,plans,tiles){
 const edges=[],lit=new Set();
 function mark(card,cls,hint){
  const tile=tiles[s.hand.indexOf(card)];
  if(!tile)return;
  tile.classList.add(cls);
  tile.setAttribute('aria-label',tile.getAttribute('aria-label')+'. '+hint);
  lit.add(tile)
 }
 let text='',label='',active=false;
 if(id==='Mixer')return {...mixerLeaders(s),edges,lit};
 if(id==='Ice'){
  const shown=new Set(plans.map(p=>p.shade));
  const lamps=matchSlots(light,shown).map(i=>'<span class="rideLamp'+(shown.has(i)?' on':'')+'" style="--lamp:'+light[i]+'">'+(shown.has(i)?'✓':'')+'</span>').join('');
  active=shown.size>=names.length;
  text=lamps+'<i>'+(active?'+'
   +fleet.ice+' Frenzy':shown.size+'/'+names.length+' colors')+'</i>';
  label=active?'All four colors. +'+fleet.ice+' Frenzy this hand.':room.build.children?'Play four different colors.':'Missing '+names.filter((_,i)=>!shown.has(i)).join(', ')+'.';
  if(active)chosen.forEach(c=>mark(c,'scoopLit','All four colors active.'))
 }else if(id==='Chariot'){
  const guaranteed=fleet.chariot===100;
  if(fleet.chariot&&enhancements.some(availableItem))for(const c of s.held)if(canImprintHeld(c)){
   mark(c,'imprintReady',guaranteed?'Gains a permanent random Imprint after play.':fleet.chariot+'% chance of a permanent Imprint after play.');
   tiles[s.hand.indexOf(c)].querySelector('.prediction b').innerHTML=keptChance()
  }
  active=lit.size>0;
  if(active){
   text=guaranteed?lit.size+' Imprint'+(lit.size===1?'':'s')+' ready':'Imprint roll<i>'+lit.size+' held · '+fleet.chariot+'% each</i>';
   label=guaranteed?text+' after play. Permanent for this run.':lit.size+' held. Each has a '+fleet.chariot+'% chance of a permanent Imprint.'
  }else{
   text=s.held.size?'No eligible cards held':'Bench for an Imprint'+(guaranteed?'':'<i>'+fleet.chariot+'%</i>');
   label=guaranteed?'Bench an animal without an Imprint to give it a permanent random Imprint.':'Hold a card without an Imprint for a chance at a permanent Imprint.'
  }
 }else{
  const limo=id==='Limo';
  let power=0,segments=0;
  for(let j=1;j<plans.length;j++){
   const p=plans[j],gain=limo?p.limoMove:p.colorMove;
   if(!gain)continue;
   // Color Power is part of every Echo. Limo matches only pay once.
   power+=gain*pace*(limo?1:1+p.echoes);segments+=p.limoSegments;
   const target=chosen[j]||chosen[0]; // Encore plays the first animal again at the end.
   const prev=chosen[j-1],slot=s.hand.indexOf(target);
   if(j<chosen.length){
    const glyph=limo?'<span>═</span>':svg('0 0 10 12',pathD('M1 0H4V2H6V4H8V5H9V7H8V8H6V10H4V12H1V9H3V7H5V5H3V3H1Z','currentColor'));
    edges.push('<span class="tankJoin pairJoin" style="--at:'+slot+';--from:'+light[plans[j-1].shade]+';--to:'+light[p.shade]+'">'+glyph+'</span>')
   }
   for(const card of [prev,target])if(!lit.has(tiles[s.hand.indexOf(card)]))mark(card,limo?'pairGold':'pairPaint',limo?'Equal-star pair.':'Color switch.')
  }
  active=power>0;
  text=active?'+'+tripNum(power)+' Power<i>'+(limo?'+'+segments+' Frenzy '+(segments===1?'segment':'segments'):'Color switch')+'</i>':limo?'Match adjacent stars':'Switch colors';
  label=active?(limo?'Equal stars add '+power+' Power and '+segments+' Frenzy segments.':'Switches add '+power+' Color Power including Echoes.'):(limo?'Put equal stars next to each other.':'Change colors between cards to build a Color streak.')
 }
 return {text,label,active,edges,lit}
}
function fireStars(s,chosen,plans,tiles){
 let on=false;
 chosen.forEach((c,j)=>{
  const paid=plans[j].events.find(e=>e.label===mount.name&&e.moveDelta>0);
  if(!paid)return;
  on=true;
  const tile=tiles[s.hand.indexOf(c)];
  tile.classList.add('fireStar');
  tile.setAttribute('aria-label',tile.getAttribute('aria-label')+'. Fire Truck adds '+paid.moveDelta+' Power.');
  // The fire badge takes the truck's share out of the generic Power badge.
  const tag=tile.querySelector('.badge.up'),other=plans[j].up-paid.moveDelta;
  if(tag){
   if(other>0)tag.outerHTML=markers.status(0,other).replace('<svg ','<svg class="badge up" ');
   else tag.remove()
  }
  const fire=svg('0 0 14 16',pathD('M6 0H8V2H10V5H12V4H13V8H14V12H12V14H10V16H4V14H2V12H0V7H2V4H3V7H5V4H6Z','#ff4a24')+pathD('M7 5H8V8H10V10H12V13H10V15H4V13H2V10H5V11H6V8H7Z','#ffa92c')+pathD('M6 10H8V12H10V15H5V13H6Z','#fffb9b'));
  tile.insertAdjacentHTML('beforeend','<span class="fireBonus" aria-hidden="true">'+fire+'+'+paid.moveDelta+'</span>')
 });
 return on
}
function refreshVehicleUI(ready,chosen,plans){
 const id=mount?.id,area=$('#handArea'),ride=$('#loadout');
 refreshTankGuide(ready,chosen,plans);
 const strip=stripRides.has(id);
 let guide=$('#rideGuide');
 if(!strip){
  if(guide){guide.remove();if(id!=='Tank')area.classList.remove('tankDrive')}
  if(id!=='Tank')ride.classList.toggle('tankLit',!!(id==='Blaze'&&ready&&fireStars(sides[0],chosen,plans,all('#hand .pickCard'))));
  return
 }
 area.classList.add('tankDrive');
 if(!guide){
  guide=document.createElement('div');guide.id='rideGuide';guide.setAttribute('role','status');guide.setAttribute('aria-atomic','true');area.prepend(guide)
 }
 guide.hidden=!ready||!chosen.length;
 if(guide.hidden){ride.classList.remove('tankLit');return}
 const s=sides[0],view=rideHandSummary(id,s,chosen,plans,all('#hand .pickCard'));
 const active=!!view.active;
 const changed=guide.dataset.ride!==id;
 if(changed)guide._art=ride.querySelector('.coach')?.outerHTML||bus(mount.coat);
 const html='<span class="tankPlate">'+guide._art+'<b>'+view.text+'</b></span>'+view.edges.join('');
 const flash=active&&(changed||guide._last!==html||guide._turn!==turn);
 guide._turn=turn;guide.dataset.ride=id;
 guide.classList.toggle('active',active);
 guide.style.setProperty('--slots',s.hand.length);
 ride.classList.toggle('tankLit',active);
 if(changed||guide._last!==html){guide.innerHTML=html;guide._last=html}
 if(guide.getAttribute('aria-label')!==view.label)guide.setAttribute('aria-label',view.label);
 if(flash&&!reduced()&&!assist.flash){
  guide.firstElementChild.animate([{scale:'.97'},{scale:'1.04',filter:'brightness(1.45)',offset:.35},{scale:'1'}],{duration:320});
  if(id==='Ice')guide.querySelectorAll('.rideLamp').forEach((lamp,i)=>lamp.animate([{scale:'1'},{scale:'1.32'},{scale:'1'}],{delay:55*i,duration:265}))
 }
}
function rocketFuel(charge){return Math.floor(charge*fleet.carry/100)}
function routeFuelHint(meter,charge){
 const old=meter.querySelector('.routeFuel');
 const bike=riding('Bike'),rocket=riding('Rocket'),start=streakLevel(bikeFloor());
 if(!rocket&&!(bike&&start)){old?.remove();return ''}
 const carry=rocketFuel(room.boss||sides[0]?.overload?0:charge);
 const levels=streakLevel(carry),pips=carry%frenzyStep;
 const copy=bike?'Start +'+start:room.boss?'Boss · reset':'Next route +'+levels+' · '+pips+'/'+frenzyStep;
 const detail=bike?'Boss wins give you a permanent +'+start+' starting Frenzy.':room.boss?'Rocket Ship resets after this boss.':'If you finish with this hand, carry over +'+levels+' Frenzy and '+pips+' of '+frenzyStep+' segments.';
 const tag=old||document.createElement('strong');
 tag.className='routeFuel '+(bike?'bike':'rocket');tag.textContent=copy;
 if(!old)meter.querySelector('.bank').after(tag);
 return ' '+detail
}
function routeFuelPrize(){
 if(riding('Rocket')){
  const n=rocketFuel(trip.fuel||0);
  return '<div class="fuelPrize">'+bus(mount.coat)+(room.boss?'Frenzy reset after boss':'<span class="fuelReadout"><small>NEXT ROUTE</small>+'+streakLevel(n)+' Frenzy · '+n%frenzyStep+'/'+frenzyStep+' segments</span>')+'</div>'
 }
 if(riding('Bike')&&room.boss)return '<div class="fuelPrize bike">'+bus(mount.coat)+'Starting Frenzy · +'+(streakLevel(bikeFloor())-1)+' → +'+streakLevel(bikeFloor())+'</div>';
 return ''
}
// Highlight the part of a delivery that actually repeats. Some repeat the
// duration or number of targets instead of the amount on the first line.
function deliveryLine(site,effect,detail){
 if(site.chosen||site.skipped)return '';
 if(!riding('Parcel')||site.bad||truckRepeats()<=1||(shieldDrop(site)&&site.name!=='Daybreak')||/^(Already |No |Shield )/.test(effect))return '';
 return ['Uplink','Footprints','Fog Bank'].includes(site.name)&&detail?'detail':'effect'
}
function deliveryMark(){
 return '<span class="deliveryMark" aria-label="Delivery Truck ×'+truckRepeats()+' included">'+bus(mount.coat)+'×'+truckRepeats()+'</span>'
}
// The world around the road fades with it. Paint once per era, never during idle frames.
function endlessSky(){
 const era=Math.min(8,Math.max(4,trip?.endlessRoad?.region||4));
 let sky=$('#entropyStars');
 if(sky&&Number(sky.dataset.era)===era)return;
 if(!sky){
  sky=document.createElement('canvas');sky.id='entropyStars';sky.setAttribute('aria-hidden','true');
  $('#horizon').after(sky);
 }
 sky.dataset.era=era;
 const w=sky.width=640,h=sky.height=400,c=sky.getContext('2d'),k=(8-era)/4;
 c.fillStyle='#02020a';c.fillRect(0,0,w,h);
 function nebula(x,y,color,r){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 c.globalAlpha=.05+k*.95;
 nebula(80,280,'#462074',345);nebula(578,106,'#2d246b',297);
 nebula(6,179,'#283680',117);nebula(615,79,'#66377a',170);
 let seed=49233;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<46+740*k;i++){
  const x=~~(rnd()*w),y=~~(rnd()*h);
  c.fillStyle=['#afa2ff','#ffdfb2','#9eeff7','#bebded'][i%4];
  c.globalAlpha=(.18+rnd()*.68)*(.47+k*.53);
  c.fillRect(x,y,1,1);
  if(k>.45&&i%48===4){
   c.globalAlpha=.3*k;c.fillRect(x-1,y,3,1);c.fillRect(x,y-2,1,5)
  }
 }
 c.globalAlpha=1
}
