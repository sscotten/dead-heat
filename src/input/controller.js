const controller=(()=>{
 const dock=document.createElement('div');
 dock.id='padDock';dock.hidden=true;dock.setAttribute('aria-hidden','true');
 const backSelector='.menuReturn,#backDrops,#scrapNo,#keepDiscard,#keepImprint,#cloudBack,#printBack,.returnPick,#archiveBack,#aBack,#goHome,#gearBack,#stockBack,#keep:not([data-skip]),#keepGear:not([data-skip]),#workBack:not([data-skip]),#homeBack,#bookBack,.tripBack,#garageBack,#ok';
 const arrows=[[0,-1],[0,1],[-1,0],[1,0]],directions=[12,13,14,15];
 let frame=0,active=false,source=-1,sony=false,dirty=true,resetFocus=false,lastScene='',lastTarget=null,cardSlot=0,returnTo=null;
 let lastPadInput=-Infinity,prior=new Set(),repeatAt=0,repeatKey=null,stick=-1,lastTime=0,inspect=false,triggerRush=false;
 const stop=$('#roadStop'),sheetBox=$('#sheet');
 const scene=()=>frozen?'pause':modal.open?'sheet':lesson?.done?'notice':drill==='frenzy'&&lesson?'frenzyHelp':drill?'guide-'+drill:phase==='busy'?(!stop.hidden?'stop':fastPad?'score':'wait'):phase;
 const visible=b=>b?.isConnected&&!b.disabled&&!b.closest('[inert],[hidden]')&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible';
 const first=(root,sel)=>[...root.querySelectorAll(sel)].find(visible);
 const card=k=>$('#hand [data-card="'+k+'"]');
 function backButton(){
  const explicit=first(sheetBox,'.sfClose,.returnPick,#skillBack,#unlockSkip')||first(sheetBox,backSelector);
  if(explicit)return explicit;
  return [...sheetBox.querySelectorAll('button')].find(b=>visible(b)&&/^(‹\s*)?(back|cancel|close)$/i.test(b.textContent.trim()))
 }
 function targets(){
  const root=frozen?$('#pauseCover'):modal.open?sheetBox:lesson?.done?lesson.box:document;
  const buttons=[...root.querySelectorAll('button,summary,input,select,a[href],[tabindex="0"]')].filter(visible);
  if(root!==document||!drill)return buttons;
  return buttons.filter(b=>b.matches('#lesson button,#skipDrive')||(
   movingLesson()?b.matches('.pickCard')&&(b.dataset.card==='2'):b===guideTarget()))
 }
 function guideTarget(){
  if(!lesson)return drill==='frenzy'?$('#play'):null;
  if(lesson.done||['meet','card','frenzy'].includes(drill))return lesson.box.querySelector('button');
  if(movingLesson())return card(2);
  return ({redraw:$('#swap'),replace:card(3),bench:card(3)})[drill]||$('#play')
 }
 function initial(){
  if(frozen)return $('#unfreeze');
  if(modal.open&&$('#stable')&&!visible($('#takeRide')))return first(sheetBox,'.rideArrow');
  if(modal.open&&$('#sfCatalog')){
   const el=document.activeElement;
   return el.closest('#sfCatalog')&&visible(el)?el:first(sheetBox,'.sfClose,.unit,#ok')
  }
  if(modal.open){
   if($('.padKeyboard'))return $('[data-letter="q"]');
   if($('.devicePanel'))return first(sheetBox,'[data-option=scale][aria-pressed=true]');
   if($('#driverForm'))return $('#driverName');
   if(document.activeElement.matches('.supplyChoices [data-supply],[data-service],.returnPick')&&visible(document.activeElement))return document.activeElement;
   // Never default to replacing a save, selling a mod, or restarting a run.
   if(first(sheetBox,'#replaceTrip,#reset,#sellNow,#sellGear,#scrapYes,#saveDiscard,#replaceImprint,#playAnyway,#takeAnyway'))return backButton()||targets()[0];
   for(const sel of ['.pauseTabs [aria-pressed=true]','.port #continueTrip','#goGarage','#takeRide','.nextGear','#unlockNext','#claimPrize','#fireUlt','#stockBuy','[data-powerpick]','#skillConfirm','#again','#collection .mini','.pickReward,.upgradePick button,.editHand button:not(#pass),[data-pick]','.deckResult ~ #ok','.fieldPage button:not(#reset)']){
    const b=first(sheetBox,sel);if(b)return b
   }
   return targets().find(b=>!b.closest('.runLinks')&&!b.matches('#pass,#skip'))||targets()[0]
  }
  if(lesson?.done||drill)return guideTarget();
  if(phase==='play')return card(Math.min(cardSlot,sides[0].hand.length-1))||card(0);
  if(phase==='route')return $('.node[aria-pressed=true]')||$('.node.open');
  if(phase==='shop')return first($('#shop'),'[data-charm-info],.packFace,#leave');
  return null
 }
 function safeScroll(b){
  // Only scroll the panel that owns the selection, never the entire table.
  for(let p=b.parentElement;p&&p!==document.body;p=p.parentElement){
   if(p.scrollHeight<=p.clientHeight+1&&p.scrollWidth<=p.clientWidth+1)continue;
   const css=getComputedStyle(p),r=b.getBoundingClientRect(),box=p.getBoundingClientRect();
   const adjust=(lo,hi,start,end)=>lo<start||hi-lo>end-start?lo-start:hi>end?hi-end:0;
   const edge=box.top+p.clientTop,left=box.left+p.clientLeft;
   if(/auto|scroll/.test(css.overflowY)){
    let bottom=edge+p.clientHeight;
    if(modal.contains(p)&&!dock.hidden&&modal.contains(dock)){
     const d=dock.getBoundingClientRect();
     if(d.top>edge&&d.bottom>=bottom-1&&d.left<r.right&&d.right>r.left&&/sticky|fixed|absolute/.test(getComputedStyle(dock).position))bottom=Math.min(bottom,d.top)
    }
    p.scrollTop+=adjust(r.top,r.bottom,edge+5,bottom-5)
   }
   if(/auto|scroll/.test(css.overflowX))p.scrollLeft+=adjust(r.left,r.right,left+5,left+p.clientWidth-5)
  }
 }
 function focus(b){
  if(!visible(b))return;
  if(b!==lastTarget)hideTip();
  b.focus({preventScroll:true});safeScroll(b);
  lastTarget=b;if(b.matches('.pickCard'))cardSlot=+b.dataset.card;
  if(inspect&&b.matches('.pickCard'))showTip(b);
  dirty=true
 }
 function visit(b){
  if(!b)return;
  if(b.matches('.node')&&b.getAttribute('aria-pressed')!=='true'){
   b.click();b=$('.node[aria-pressed=true]')
  }
  focus(b)
 }
 function browseRide(step){
  const arrow=$('[data-shift="'+step+'"]');
  if(!visible(arrow))return;
  arrow.click();focus(visible($('#takeRide'))?$('#takeRide'):arrow)
 }
 function moveFocus(dx,dy){
  if(phase==='busy'&&!lesson&&!modal.open)return;
  const a=document.activeElement,list=targets();
  if(!list.includes(a))return focus(initial()||list[0]);
  if(a.id==='goHome'&&$('#driverForm')&&dy>0)return focus($('#driverName'));
  if(a.closest('#driverForm')){
   if(a.matches('#driverName,#rollName')){
    if(dx)return focus($(dx>0?'#rollName':'#driverName'));
    if(dy>0)return focus($('#saveUsername'));
    if(dy<0&&$('#goHome'))return focus($('#goHome'))
   }else if(a.id==='saveUsername'){
    if(dy<0)return focus($('#driverName'));
    if(dy>0&&$('#nameSettings'))return focus($('#nameSettings'))
   }else if(dy<0)return focus($('#saveUsername'));
   return
  }
  if(dx&&(a.type==='range'||a.tagName==='SELECT')){
   if(a.type==='range'){a.value=+a.value+dx*5;a.dispatchEvent(new Event('input',{bubbles:true}))}
   else {a.selectedIndex=Math.max(0,Math.min(a.options.length-1,a.selectedIndex+dx));a.dispatchEvent(new Event('change',{bubbles:true}))}
   return
  }
  if(dx&&a.matches('#takeRide,.rideArrow'))return browseRide(dx);
  if(a.matches('.supplyChoices [data-supply]')){
   const options=list.filter(el=>el.matches('[data-supply]'));
   if(dy<0&&a===options[0]&&visible($('.dropHead [data-run-tab="deck"]')))return focus($('.dropHead [data-run-tab="deck"]'));
   return focus(options[options.indexOf(a)+dx+dy])
  }
  if(dx&&a.matches('.pickCard')){
   const next=card(cardSlot+dx);
   if(next&&list.includes(next))return focus(next);
   if(sides[0].aim||guided&&drill)return
  }
  const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  let best,cost=Infinity;
  for(const b of list){
   if(b===a)continue;
   const t=b.getBoundingClientRect(),u=t.left+t.width/2-x,v=t.top+t.height/2-y;
   const forward=u*dx+v*dy,side=Math.abs(u*dy-v*dx);
   if(forward<5)continue;
   const cross=dx?Math.max(0,t.top-r.bottom,r.top-t.bottom):Math.max(0,t.left-r.right,r.left-t.right);
   if(cross>0&&forward<side*.32)continue;
   // Prefer the next control in the same row or column over a nearby diagonal.
   let score=forward+side*(cross>0?.6:.24)+cross*2.5;
   if(a.matches('.node')&&b.matches('.node'))score*=.54;
   if(score<cost){cost=score;best=b}
  }
  visit(best)
 }
 function cycle(dir){
  const list=targets(),i=list.indexOf(document.activeElement);
  if(list.length)visit(list[(i+dir+list.length)%list.length])
 }
 const scrollable=b=>b&&b.clientHeight>0&&b.scrollHeight>b.clientHeight+3&&/auto|scroll/.test(getComputedStyle(b).overflowY);

 // Scroll the focused list, or the screen's main content when navigating its toolbar.
 function padScroller(){
  if(!tip.hidden)return scrollable(tip)?tip:null;
  let box=modal.open?document.activeElement:lesson?.box||document.activeElement;
  while(box&&box!==document.body&&box!==modal&&box!==sheetBox){
   if(scrollable(box))return box;
   box=box.parentElement
  }
  if(!modal.open){
   const list=phase==='shop'?(scrollable($('#shop'))?$('#shop'):$('#trinkets')):phase==='route'?$('#route'):null;
   return scrollable(list)?list:null
  }
  const root=sheetBox.querySelector('.sfPanel')||sheetBox;
  const inside=[...root.querySelectorAll('.careerBody,.historyBody,.fieldPage,#catalogList,#pileList,.deckGrid,.archiveList,#raceLog,#wildBody,.offerGrid,.toolList,.zooList,.editReference,.changeScene.many,.skillWindow .many,section')].find(el=>scrollable(el)&&visible(el));
  return inside||[...root.querySelectorAll('#details.profile,.choicePowers'),root,sheetBox,modal].find(el=>scrollable(el)&&visible(el))
 }
 const canPadScroll=()=>{
   const el=padScroller();
   if(!el)return false;
   // Don't advertise a scroll just because the controller legend is present.
   return el!==modal||sheetBox.offsetHeight>modal.clientHeight+3
  };
 function scroll(dy){
  const box=padScroller();
  if(box)box.scrollTop+=dy
 }
 function shift(dir){
  if(!document.activeElement.matches('.pickCard')||sides[0].aim)return;
  const k=cardSlot,to=k+dir;
  if(!card(to))return;
  if(guided&&drill){if(movingLesson()&&k===2&&dir<0)placeExample();return}
  selected=k;reorder(Math.min(k,to));focus(card(to))
 }
 // Prompts follow the actual enabled controls. Keep key names out of button
 // textContent (used for menu labels and by the tutorial).
 const mounted=new Map();
 // Some controls rebuild their contents without changing focus, e.g. Hold to rush.
 function lostPrompt(){
  for(const k of mounted.values())if(!k.isConnected)return true;
  return false
 }
 function clearPrompts(){
  for(const el of mounted.values())el.remove();
  mounted.clear()
 }
 function hints(){
  const a=document.activeElement,out=[],isCard=a.matches('.pickCard'),pins=new Map();
  const add=(key,label)=>out.push([key,label]);
  function pin(key,target,place='corner',fallback){
   const el=typeof target==='string'?$(target):target;
   if(!visible(el)){if(fallback)add(key,fallback);return}
   pins.set(key,{el,place})
  }
  // Keep a prompt on the control when it has a dedicated space. Compact
  // controls use the legend so the key never hides a label, price or star.
  const choose=()=>{
   if(a===document.body||a===modal||!visible(a)||a.matches('#catalogList,#collection .mini:not(.rewardPick)'))return;
   if(a.id==='driverName')return add('A','Type');
   if(a.type==='range'||a.tagName==='SELECT')return add('↔','Adjust');
   if(a.type==='checkbox'){if(a.id!=='driving')add('A','Toggle');return}
   if(a.matches('input,textarea,[contenteditable]')||[...pins.values()].some(t=>t.el===a))return;
   if(a.matches('#takeRide,#goGarage,#continueTrip,#stockBuy,#enter,#inspect,#scout,#reserveCharm,.starfall .controls .start'))pin('A',a,'inset');
   else if(a.matches('.supplyChoices [data-supply],.pickReward,[data-install],.upgradePick button,.unit,.packFace,[data-charm-info]'))pin('A',a,a.matches('.unit')?'right':'corner');
   else add('A',a.matches('[data-fx]:not(button)')?'Inspect':'Select')
  };
  const globals=()=>{
   if(guided){pin('View','#skipDrive','outside');return}
   if(phase==='route'){
    pin('View','#routeDeck','deck','Deck');
    pin('≡','#routeMenu','menu','Menu');return
   }
   pin('View','#viewDeck','deck','Deck');
   pin('≡',visible($('#settings'))?$('#settings'):$('#phoneMenu'),'menu','Menu')
  };
  const shoulders=(left,right)=>{
   pin('LB',left,'left');pin('RB',right,'right')
  };
  const cardMoves=()=>{
   const keys=[card(cardSlot-1)&&'LB',card(cardSlot+1)&&'RB'].filter(Boolean);
   if(keys.length)add(keys.join(' '),'Move')
  };
  if(frozen)pin('A','#unfreeze','inset','Resume');
  else if(modal.open){
   if(sheetBox.querySelector('button,summary,input,select')){
    const back=backButton();
    if(back||!mandatory)pin('B',back,'back','Back');
    if($('#stable')){
     shoulders($('[data-shift="-1"]'),$('[data-shift="1"]'))
    }else{
     pin('Y',visible($('#apply'))?$('#apply'):$('#skillConfirm'),'inset');
    if(!restoreChoice)pin('View',first(sheetBox,'[data-run-tab="deck"]'),'tab')
    }
    choose();
    if($('.padKeyboard')){add('X','Delete');add('Y','Done')}
    else if(!$('#stable')&&targets().length>2)add('LB RB',$('.pauseTabs')?'Tabs':'Cycle');
    if(canPadScroll())add('RS','Scroll')
   }
  }else if(lesson?.done||drill){
   pin('View','#skipDrive','outside');
   if(a.matches('#skipDrive,#lesson button'))choose();
   else if(movingLesson())add('LB','Move left');
   else if(drill==='redraw')pin('X','#swap','action');
   else if(drill==='replace'){add('A','Replace');pin('B','#swap','action')}
   else if(drill==='bench')add('A','Bench');
   else if(drill==='finale')pin('Y','#play','action')
  }else if(phase==='busy'){
   if(!stop.hidden)pin('A',stop,'continue');
   if(fastPad){pin('RT','#rushPad','action');pin('≡','#pausePad','action')}
  }else if(phase==='play'){
   const s=sides[0],aim=s.aim;
   globals();
   if(aim)pin('B','#swap','action','Cancel');
   else {
    if(!guided||turn>=11&&turn!==13)pin('X','#swap','action');
    pin('Y','#play','action');
    if(isCard)cardMoves();else if(!guided)add('LB RB','Cycle');
    if(!guided&&undoStack.length)pin('B','#undoOrder','outside','Undo');
    else if(!guided&&!isCard)add('B','Hand');
    if(ultimate&&!used)pin('RT','#ultimate','power','Nitrous')
   }
   if(isCard){
    const selectedCard=s.hand[cardSlot],benched=s.held.has(selectedCard);
    const space=!(s.normalSize||s.extraSeats)||s.held.size<Math.max(1,(s.normalSize||handSize)-(s.extraSeats||0));
    if(aim)add('A','Replace');
    else if(trip?.trial!==2&&(!guided||turn>9&&turn!==13)&&selectedCard!==s.installing&&(benched||space))add('A',benched?'Return':'Bench');
    if(!lesson)add('LT','Inspect')
   }else choose()
  }else if(phase==='route'){
   globals();
   pin('X','#inspect','inset','Details');
   const tabs=all('#legList .crossing'),current=tabs.findIndex(el=>el.getAttribute('aria-pressed')==='true');
   if(tabs.length>1&&current>=0)shoulders(tabs[(current+tabs.length-1)%tabs.length],tabs[(current+1)%tabs.length]);
   if(scouting||current<0)pin('B','#enter','inset');
   else pin(a.matches('.node[aria-pressed=true]')?'A':'Y','#enter','inset');
   if(!a.matches('.node[aria-pressed=true]'))choose()
  }else if(phase==='shop'){
   globals();pin('X','#reroll','inset');pin('Y','#leave','inset');choose()
  }
  for(const [key,kbd] of mounted){
   const t=pins.get(key);
   if(!t||kbd.parentElement!==t.el||kbd.dataset.place!==t.place||kbd.dataset.sony!==String(sony)){
    kbd.remove();mounted.delete(key)
   }
  }
  for(const [key,{el,place}] of pins){
   if(mounted.has(key))continue;
   const kbd=badge(key);
   kbd.dataset.place=place;
   if(getComputedStyle(el).position==='static')kbd.classList.add('padRelative');
   el.append(kbd);mounted.set(key,kbd)
  }
  return out
 }
 const glyphs={A:'×',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2',View:'Share',RS:'RS','≡':'Options'};
 function guideBindings(){
  const legend=sheetBox.querySelector('.padGuide [data-bindings]');
  if(!legend)return;
  const ps=sony&&active;
  const profile=ps?glyphs.View:'Xbox';
  if(legend.dataset.bindings===profile)return;
  legend.dataset.bindings=profile;
  const rows=[
   ['D-pad / LS','Navigate'],['RS','Scroll'],['A','Select · Bench or return a card'],['B','Back · Undo a card move'],
   ['LB / RB','Move a card left or right · Cycle choices'],['LT','Hold to inspect a card'],
   ['X → A','Redraw one card'],['Y','Play your hand'],['RT','Nitrous · Hold to speed up scoring'],
   ['View','Open deck'],['Menu','Settings · Pause during scoring']
  ];
  const labels={...glyphs,A:'✕',Menu:'Options'};
  legend.innerHTML='<h3>'+(ps?'PlayStation':'Xbox')+' controller</h3><dl>'+rows.map(([keys,action])=>{
   const text=ps?keys.split(' ').map(k=>labels[k]||k).join(' '):keys;
   return '<dt>'+text+'</dt><dd>'+action+'</dd>'
  }).join('')+'</dl>'
 }
 function badge(key){
  const k=document.createElement('kbd');
  k.className='padKey';k.setAttribute('aria-hidden','true');
  k.dataset.pad=key;k.dataset.sony=String(sony);
  k.dataset.glyph=sony&&glyphs[key]||key;
  return k
 }
 function paint(){
  const items=hints();
   guideBindings();
  const host=modal.open?modal:phase==='play'&&!lesson?$('#controls'):document.body;
  if(dock.parentElement!==host)host.append(dock);
  dock.hidden=!items.length;
  const stamp=JSON.stringify([sony,glyphs.View,items]);
  if(dock.dataset.stamp!==stamp){
   dock.dataset.stamp=stamp;dock.replaceChildren();
   for(const [key,label] of items){
    const part=document.createElement('div');
    part.dataset.action=label;part.append(...key.split(' ').map(badge),document.createTextNode(label));dock.append(part)
   }
  }
  dirty=false
 }
 // Rendering new shop stock replaces the buttons. Restore the offer by its slot.
 function shopSlot(el){
  if(!el||phase!=='shop'||!el.matches('[data-charm-info],.packFace[data-pack]'))return null;
  const attr=el.hasAttribute('data-charm-info')?'data-charm-info':'data-pack';
  return all('#shop ['+attr+']').find(b=>visible(b)&&b.getAttribute(attr)===el.getAttribute(attr))
 }
 function sync(){
  const now=scene(),a=document.activeElement,changed=lastScene!==now;
  if(changed||dirty||lastTarget!==a||lastTarget&&!lastTarget.isConnected||lostPrompt()){
   const afterSheet=lastScene==='sheet'&&!modal.open;
   if(changed&&modal.open)returnTo=lastTarget;
   lastScene=now;
   if(resetFocus||changed||!lastTarget?.isConnected||!visible(a)||a===document.body||a===modal){
    const opener=afterSheet&&!lesson?(visible(returnTo)?returnTo:shopSlot(returnTo)):null;
    const b=opener||(!changed&&!modal.open&&shopSlot(lastTarget))||initial();
    if(b)focus(b);else lastTarget=document.activeElement
   }else lastTarget=a;
   resetFocus=false;if(!modal.open)returnTo=null;
   paint()
  }
 }
 function back(){
  if(modal.open){
   const b=backButton();
   if(b)b.click();else if(!mandatory)closeSheet();
   return
  }
  if(phase==='route'&&(scouting||!$('.node.open[aria-pressed=true]')))return $('#enter').click();
  if(phase!=='play')return;
  if(!tip.hidden&&tipAnchor?.matches('.carryStat,.frenzyChip,.regenChip'))return hideTip();
  if(sides[0].aim)toggleRedraw();
  else if(!guided&&undoStack.length){undoOrder();cardSlot=selected}
  if(!guided)focus(card(cardSlot))
 }
 function key(i){
  wakeUI();dirty=true;
  const a=document.activeElement;
  if(frozen){if([0,1,9].includes(i))routePause();return}
  if(i>=12&&i<=15)return moveFocus(...arrows[i-12]);
  if(modal.open){
   if(i===1)return back();
   if(i===0&&a.id==='driverName')return padNameEntry(a);
   if($('.padKeyboard')&&i===2)return $('#eraseName').click();
   if($('.padKeyboard')&&i===3)return $('#finishName').click();
   if(i===4||i===5){
    if($('#stable'))return browseRide(i===4?-1:1);
    if($('.pauseTabs')){
     const tabs=all('[data-pause-tab]'),n=tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true');
     const dest=tabs[(n+(i===4?-1:1)+tabs.length)%tabs.length];dest.click();return focus(dest)
    }
    return cycle(i===4?-1:1)
   }

   if(i===3&&visible($('#apply')))return $('#apply').click();
   if(i===3&&visible($('#skillConfirm')))return $('#skillConfirm').click();
   if(i===8&&!restoreChoice)return first(sheetBox,'[data-run-tab="deck"]')?.click();
   if(i===0&&visible(a)&&sheetBox.contains(a)&&a.tagName!=='SELECT'&&a.type!=='range')a.click();
   return
  }
  if(guided&&i===8&&visible($('#skipDrive')))return $('#skipDrive').click();
  if(lesson?.done||drill){
   if(i===0&&a.matches('#lesson button,#skipDrive'))return a.click();
   if(lesson?.done||lastScene==='frenzyHelp')return;
   if(i===1&&drill==='replace')return back();
   if(i===4||i===5)return shift(i===4?-1:1);
   if((i===2||i===0)&&drill==='redraw')return $('#swap').click();
   if(i===0&&['bench','replace'].includes(drill))return guideTarget()?.click();
   if((i===0||i===3)&&drill==='finale')return $('#play').click();
   return
  }
  if(phase==='busy'){
   if(i===0&&!stop.hidden)skipStop=true;
   if(i===9&&fastPad)routePause();
   return
  }
  if(!['play','route','shop'].includes(phase))return;
  if(i===1)return back();
  if(i===8)return $('#viewDeck').click();
  if(i===9)return $('#settings').click();
  if(i===0){
   if(!scouting&&a.matches('.node[aria-pressed=true]'))return $('#enter').click();
   if(a.matches('.carryStat[data-fx],.frenzyChip[data-fx],.regenChip[data-fx]'))return tipAnchor===a&&!tip.hidden?hideTip():showTip(a);
   if(visible(a)&&a!==document.body)a.click();
   return
  }
  if(phase==='route'){
   if(i===2)return $('#inspect').click();
   if(i===3&&$('.node.open[aria-pressed=true]')&&!scouting)return $('#enter').click();
   if(i===4||i===5){
    const tabs=all('#legList .crossing');if(tabs.length>1){const current=tabs.indexOf($('.node[aria-pressed=true]'));tabs[(current+tabs.length+(i===4?-1:1))%tabs.length].click();focus(initial())}
   }
  }else if(phase==='shop'){
   if(i===2)return $('#reroll').click();
   if(i===3)return $('#leave').click();
   if(i===4||i===5)cycle(i===4?-1:1)
  }else{
   if(i===2&&!$('#swap').disabled){$('#swap').click();focus(card(cardSlot))}
   if(i===3)$('#play').click();
   if(i===4||i===5){if(a.matches('.pickCard'))shift(i===4?-1:1);else cycle(i===4?-1:1)}
   if(i===7&&ultimate&&!used&&!sides[0].aim)$('#ultimate').click()
  }
 }
 function release(){
  if(triggerRush)fastPad?.hurry(false);
  if(inspect)hideTip();
  triggerRush=inspect=false;prior.clear();stick=-1;repeatKey=null
 }
 function leave(){
  release();source=-1;
  if(!active)return;
  active=false;document.body.classList.remove('usingPad');dock.hidden=true;clearPrompts();guideBindings();
  if(lastTarget===document.activeElement)lastTarget?.blur();
  lastTarget=returnTo=null;lastScene=''
 }
 let connected=false,lastId='',lastDevice='';
 const preferPad=()=>deviceOptions.value.input==='pad';
 const isSony=id=>deviceOptions.value.glyphs==='ps'||deviceOptions.value.glyphs==='auto'&&/playstation|dualsense|dualshock|054c|\bps[45]\b/i.test(id);
 const pads=()=>{try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected!==false&&p?.buttons?.length)}catch{return []}};
 const pressed=b=>b?.pressed||b?.value>.55;
 function sample(now){
  frame=0;
  if(document.hidden)return;
  const list=pads();
  if(!list.length){leave();if(connected){connected=false;lastId='';refreshDeviceStatus()}return}
  if(!connected){connected=true;lastId=list[0].id;refreshDeviceStatus()}
  frame=requestAnimationFrame(sample);
  if(!document.hasFocus())return;
  const dt=Math.max(0,Math.min(38,now-lastTime));lastTime=now;
  const live=list.find(p=>p.buttons.some(pressed)||p.axes.some((x,i)=>i<4&&Math.abs(x)>.58));
  const pad=list.find(p=>p.index===source&&p.buttons.some(pressed))||live||list.find(p=>p.index===source)||(preferPad()?list[0]:null);
  if(!pad){if(active)leave();return}
  if(live)lastPadInput=performance.now();
  if(source!==pad.index||lastId!==pad.id||lastDevice!==deviceOptions.value.glyphs){
   release();source=pad.index;lastId=pad.id;lastDevice=deviceOptions.value.glyphs;sony=isSony(lastId);
   refreshDeviceStatus();
   glyphs.View=/dualsense|\bps5\b|054c.*(?:0ce6|0df2)/i.test(pad.id)?'Create':'Share';
   dirty=true;clearPrompts()
  }
  if(!active&&!live&&!preferPad())return;
  if(!active){active=true;document.body.classList.add('usingPad');hideTip();dirty=true;wakeUI()}
  sync();
  if(!live&&!prior.size&&stick<0&&Math.abs(pad.axes[3]||0)<=.24&&!triggerRush&&!inspect)return;
  const held=new Set();
  pad.buttons.forEach((b,i)=>{if(pressed(b))held.add(i)});
  const [x=0,y=0,,ry=0]=pad.axes;
  const edge=stick<0?.56:.36;
  stick=Math.max(Math.abs(x),Math.abs(y))<edge?-1:Math.abs(x)>Math.abs(y)?(x<0?14:15):(y<0?12:13);
  if(stick>=0)held.add(stick);
  const dir=directions.find(j=>held.has(j));
  if(dir==null)repeatKey=null;
  else if(dir!==repeatKey||now>=repeatAt){
   repeatAt=now+(dir!==repeatKey?335:125);repeatKey=dir;key(dir);sync()
  }
  for(const i of [9,1,0,2,3,4,5,7,8])if(held.has(i)&&!prior.has(i)){key(i);sync();break}
  const show=held.has(6)&&!modal.open&&!lesson&&phase==='play'&&document.activeElement.matches('.pickCard');
  if(show!==inspect){inspect=show;if(show)showTip(document.activeElement);else{hideTip();dismissCue()}}
  const rushNow=!!fastPad&&!frozen&&!lesson&&!modal.open&&held.has(7);
  if(rushNow!==triggerRush){triggerRush=rushNow;fastPad?.hurry(rushNow)}
  if(Math.abs(ry)>.24)scroll(Math.sign(ry)*(Math.abs(ry)-.24)*dt*1.6);
  if(!reduced())for(const i of held)if(!prior.has(i)){
   const label=['A','B','X','Y','LB','RB','LT','RT','View','≡',null,'RS','D','D','D','D'][i];
   if(label)(mounted.get(label)||dock.querySelector('[data-pad="'+label+'"]'))?.animate([{filter:'brightness(1.8)',scale:'1.16'},{filter:'none',scale:'1'}],{duration:230})
  }
  prior=held
 }
 function start(){if(!frame&&!document.hidden)frame=requestAnimationFrame(sample)}
 window.addEventListener('gamepadconnected',start);
 window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===source)leave();start()});
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){release();cancelAnimationFrame(frame);frame=0}else start()});
 document.addEventListener('pointerup',e=>{
  if(!active||preferPad())return;
  if(e.pointerType==='mouse'&&performance.now()-lastPadInput<400)return;
  const when=performance.now();setTimeout(()=>{if(lastPadInput<when)leave()},0)
 },true);
 // Steam Input can also emit a mouse move for the same stick movement.
 document.addEventListener('pointermove',e=>{if(active&&!preferPad()&&e.pointerType==='mouse'&&!e.buttons&&performance.now()-lastPadInput>650&&Math.hypot(e.movementX,e.movementY)>3)leave()},true);
 document.addEventListener('keydown',()=>{if(active&&!preferPad())leave()},true);
 window.addEventListener('resize',()=>{dirty=true});
 start();
 return {configure(){dirty=true;start()},get connected(){return connected},get playstation(){return isSony(lastId)},refresh(){dirty=true;resetFocus=true},get active(){return active},get sony(){return sony},guideBindings}
})();

