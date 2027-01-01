function controls(syncPiles=true,keepCombo=false){
 if(room?.endless)endlessSky();
 clearCues();syncStars(sides[0]);
 document.body.classList.toggle('rideExtra',handSize>5);
 const slots=sides[0].hand.length;
 $('#hand').style.setProperty('--hand-size',slots);$('#hand').dataset.count=slots;
 undoUI();if(phase==='play')queueSave();
 stopHandLinks?.();
 refreshUltimate();
 const ready=phase==='play',s=sides[0];
 $('#goal').disabled=!ready;
 $('#behindMe').hidden=!ready;
 if(!ready){$('#nextWave').hidden=true;if(trackView)clearSurgeCue(trackView)}

 updateGatePreview();

 if(syncPiles)showPiles();
 const chosen=playCards(s),aim=ready&&s.aim;
 const pairLimit=trip?.trial===1&&chosen.length>2;
 const setupEcho=ready&&guided&&turn===5,missingPair=ready&&needsPracticeMatch(chosen);
 $('#play').disabled=!ready||aim||!chosen.length||pairLimit||missingPair;
 $('#play').innerHTML=px(!ready?'WAIT':aim?'PICK 1':pairLimit?'MAX 2':chosen.length?'PLAY '+chosen.length:'PLAY',true);
 $('#hand').classList.toggle('aim',!!aim);
 $('#pickHint').textContent=!ready?'':aim?'Tap a card to redraw':!chosen.length?'Tap a held card to play it':'';
 const hint=$('#pickHint');
 hint.classList.toggle('echoSetup',setupEcho);
 hint.classList.toggle('paired',setupEcho&&!missingPair);
 if(setupEcho){
  const text=tutorialCopy('echoPair');
  hint.textContent=missingPair?text.title:text.body;
 }
 $('#swap').classList.toggle('cancel',!!aim);
 $('#swap').setAttribute('aria-label',aim?'Cancel redraw':'Redraw · '+s.redraws+' left. Choose a card to replace.');
 $('#swap').title=guided&&turn<11?'Redraw unlocks on hand 11':aim?'Cancel redraw':'Tap Redraw, then tap one card to replace it';
 $('#swap').disabled=!ready||!s.redraws||redrawLocked()||trip?.trial===0;
 $('#leftover').classList.remove('gained');
 $('#leftover').textContent=(redrawLocked()?'🔒':'×')+s.redraws;
 handPreview=projectHand(0,chosen.slice(s.resolved.length));
 if(ready&&trackView)trackView.view.passengers(scoredThreatCards(handPreview).filter(c=>!c.reprise));
 renderEffects(activeEffects(sides,ready&&chosen.length?handPreview:null,true));
 if(ready)refreshRule();
 const plans=s.resolved.concat(handPreview.plans);
 if(!keepCombo)showStreaks(s,ready&&chosen.length?handPreview:null,handPreview.racers[0].charge);
 if(tipAnchor?.closest("#hand,#message"))hideTip();
 $('#hand').innerHTML=s.hand.map((c,k)=>{
  const j=chosen.indexOf(c);
  return handCard(c,k,ready,plans[j],j>=0&&j<s.resolved.length,j)
 }).join('');
 if(ready){updateBench();previewFirstCombo()}
 refreshVehicleUI(ready&&!aim,chosen,plans);
 if(s.bridge&&s.hand.includes(s.bridge))all('#hand .pickCard')[s.hand.indexOf(s.bridge)].classList.add('bridging');
 if(s.encore&&chosen.length)$('#hand .pickCard:not(.kept)')?.classList.add('encoring');
 if(s.normalSize)all('#hand .pickCard').slice(s.normalSize).forEach(el=>el.classList.add('plusSeat'));
 all('.pickCard').forEach((el,k)=>el.onclick=e=>{if(!e.detail||routeTime()>=hoverDelay)selectCard(k)});
 if(ready&&chosen.length)paintChase(handPreview);
 else{
  $('#survival').hidden=true;$('#surgeMark').hidden=true;
  delete $('#controls').dataset.survival;
  $('#play').removeAttribute('aria-label');
  if(ready&&trackView){
   trackView.forecast=trackView.target=null;trackView.risk=false;
   showVillainSpeed(trackView,null);drawTrack();
   $('#nextWave').hidden=true;$('#nextWave').className='';$('#nextWave').title='';
   $('#track').classList.remove('risk');$('#track').classList.toggle('protected',!!s.shield)
  }
 }
 const escaping=ready&&!aim&&!$('#play').disabled&&!room.endless&&$('#controls').dataset.survival==='escape';
 $('#controls').classList.toggle('escapeReady',escaping);
 $('#goal').classList.toggle('escapeReady',escaping);
 checkPulse();
 previewCharms(ready&&chosen.length&&!pairLimit?handPreview:null,trackView?.forecast);
 if(ready){
  if(chosen.length){showFormula(handPreview.move,handPreview.frenzy,true,handPreview);fitReadout()}
  else $('#message').innerHTML='<b>Choose 1–'+handSize+' cards</b>';

 }
}

// Compare the two actual previews by card identity. Run lengths can change
// farther down a chain without creating any new neighboring pairs.
const linkStyles={
 stars:{hz:523.25,run:'limoMove',ring:[14,33,33,'#ffac23','#fffac2']},
 color:{run:'colorRun',hz:392,ring:[92,78,110,'#ffad26','#fff3a2']},
 family:{run:'typeRun',hz:493.88,ring:[108,61,15,'#ae50f1','#f8c5ff']},
 species:{run:'herdRun',hz:587.33,ring:[62,57,57,'#19ebc5','#c1fff5']}
};
// Each nonzero run connects an active card to its predecessor. Keep the
// previous hand as a distinct member so we can pulse the matching panel.
function handStreaks(view,run){
 if(view.cards.at(-1)?.reprise)view={cards:view.cards.slice(0,-1),plans:view.plans.slice(0,-1)};
 const streaks=[];
 for(let i=0;i<view.cards.length;i++){
  if(!view.plans[i][run])continue;
  const start=i-1;
  while(view.plans[i+1]?.[run])i++;
  const cards=view.cards.slice(Math.max(0,start),i+1);
  if(start<0)cards.unshift(null);
  streaks.push({start,cards})
 }
 return streaks
}
function newHandLinks(before,after,replay=null){
 const groups=[];
 for(const [key,{run}] of Object.entries(linkStyles)){
  const pairs=[],previous=replay?[]:handStreaks(before,run);
  for(const {start,cards} of handStreaks(after,run)){
   // Compare ordered card identities, not slots. A shifted but unchanged
   // streak stays quiet. A changed streak lights up along its entire length.
   if(replay&&!cards.includes(replay))continue;
   if(previous.some(old=>old.cards.length===cards.length&&cards.every((c,j)=>c===old.cards[j])))continue;
   for(let j=1;j<cards.length;j++)pairs.push([start+j-1,start+j])
  }
  if(pairs.length){
   const indices=new Set(pairs.flat());
   const carry=indices.delete(-1);
   groups.push({key,pairs,indices,carry})
  }
 }
 return groups
}
// Use the settled hand after all deals, reshuffles and road events. There are
// no prior pairs within this hand. The first plan still includes the last play.
function showDealLinks(){
 showHandLinks({cards:[],plans:[]})
}
// Only light Chameleon when a link being shown uses its actual scoring event.
function highlightChameleon(groups,still,flashes){
 const id=strategy('paint');
 const color=groups.find(g=>g.key==='color');
 if(id==null||!color?.pairs.some(([,b])=>handPreview.plans[b]?.events.some(e=>e.charm===id&&e.destination==='color')))return;
 const button=equippedCharm(id),icon=button?.querySelector('.sigil');
 if(!icon?.offsetWidth)return;
 const r=icon.getBoundingClientRect(),x=r.left+r.width/2;
 const cue=document.createElement('div');
 cue.className='chameleonPulse';cue.ariaHidden=true;
 Object.assign(cue.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 const tag=document.createElement('b');tag.className='chameleonName';tag.textContent=pool[id][0].toUpperCase();
 const copy=icon.cloneNode(true);
 cue.append(copy,tag);document.body.append(cue);
 const time={duration:1040,delay:65,fill:'both'};
 // The desktop sidebar already names the charm. Highlight its row without covering a neighbor.
 const label=button.querySelector('.charmCopy span');
 if(label?.offsetWidth){
  tag.remove();
  flashes.push(button.animate([
   {boxShadow:'0 0 0 0 transparent'},
   {boxShadow:'inset 0 0 0 2px #ceff7d,0 0 12px #86ff5188',offset:.15},
   {boxShadow:'inset 0 0 0 2px #9ade56,0 0 6px #86ff5155',offset:.78},
   {boxShadow:'0 0 0 0 transparent'}
  ],time));
  flashes.push(label.animate([{color:'#deff8d',textShadow:'0 0 6px #94ef58'},{color:'#deff8d',offset:.72},{}],{...time,fill:'none'}))
 }else{
  const left=Math.max(9,Math.min(innerWidth-tag.offsetWidth-9,x-tag.offsetWidth/2));
  cue.style.setProperty('--tag',(left-r.left)+'px');
  cue.style.setProperty('--pointer',(x-left-6)+'px')
 }
 cue.animate([{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.78},{opacity:0}],time);
 if(!still){
  copy.animate([{transform:'scale(1)'},{transform:'scale(1.48) rotate(-9deg)',filter:'brightness(1.55)',offset:.15},{transform:'scale(1.22) rotate(5deg)',filter:'brightness(1.1)',offset:.33},{transform:'scale(1.32) rotate(-3deg)',filter:'brightness(1.28)',offset:.52},{transform:'scale(1.16)',offset:.8},{transform:'scale(1)'}],time);
  if(tag.isConnected)tag.animate([{transform:'translateY(9px)'},{transform:'translateY(-3px)',offset:.16},{transform:'translateY(0px)',offset:.32},{transform:'translateY(0px)',offset:.8},{transform:'translateY(-5px)'}],time);
  for(let k=0;k<9;k++){
   const t=k*2*Math.PI/9+.17,p=document.createElement('i'),size=(k%2?.98:1.22)*r.width;
   if(k%2)p.style.background='#bcff57';
   cue.append(p);
   p.animate([0,.25,.68,1].map((f,j)=>({opacity:[0,1,1,0][j],transform:'translate(-50%,-50%) translate('+Math.cos(t)*size*(.37+.68*f)+'px,'+Math.sin(t)*size*(.37+.57*f)+'px) scale('+[0,1,.7,.1][j]+') rotate('+f*85+'deg)',offset:f})),{duration:650,delay:100+(k%3)*119,fill:'both'});
  }
 }
 return cue
}


let stopHandLinks=null;

function updateBench(){
 const s=sides[0],view=handPreview;
 if(!s.held.size||!view.cards.length)return;
 const projected={...view.racers[0],slot:0,afterBridge:false,bridge:null};
 all('#hand .kept').forEach(btn=>{
  const card=s.hand[Number(btn.dataset.card)],keep=s.masks?.find(m=>m.card===card)?.old||card;
  const first=forecast(0,keep,[projected,view.racers[1]],view.positions,[keep]);
  const flags=streakRows.map(row=>first[row.key]>0);
  const drop=carryArt('color',shownCard(keep,first)),paw=carryArt('type',keep),echo=pathD('M0 2H4L9 8L4 14H0L5 8Z M7 2H11L16 8L11 14H7L12 8Z','#ffda60');
  const matches=streakRows.filter((r,k)=>flags[k]).map(r=>r.name).join(', ');
  btn.dataset.future=matches;
  btn.setAttribute('aria-label',btn.getAttribute('aria-label')+' If played first next hand, '+(matches?'matches '+matches:'no matches')+'.');
  btn.insertAdjacentHTML('beforeend','<div class="futureMatch"><em>IF FIRST</em><div class="tinyRow">'+[drop,paw,echo].map((a,i)=>'<div class="'+(flags[i]?'on':'')+'">'+svg('0 0 16 16',a)+'</div>').join('')+'</div>')
 })
}
function clearCues(){all('.benchPath,.floatDiff,.redBreak,.redChip').forEach(el=>el.remove())}
function comboFeedback(before){
 if(!Number.isFinite(before.distance)||guided)return;
 const diff=handPreview.distance-before.distance;
 const old={lit:streakRows.map(row=>!!before.plans[0]?.[row.key])};
 function make(cls,html=''){const box=document.createElement('div');box.className=cls;box.ariaHidden=true;box.innerHTML=html;document.body.append(box);return box}
 const end=handPreview.cards.at(-1),last=end?.reprise?$('#hand .pickCard:not(.kept)'):all('#hand .pickCard:not(.kept)').at(-1);
 if(last&&!reduced()&&!assist.flash)for(const btn of all('#hand .kept')){
  if(!btn.dataset.future)continue;
  const keep=sides[0].hand[+btn.dataset.card];
  if(before.cards.at(-1)===end&&!before.cards.includes(keep))continue;
  const from=last.querySelector('.card').getBoundingClientRect(),to=btn.querySelector('.card').getBoundingClientRect(),right=to.left>from.left;
  const distant=Math.abs(to.left-from.left)>from.width*1.7;
  const path=make('benchPath'),x1=right?from.right-8:from.left+8,x2=right?to.left+8:to.right-8;
  const y1=from.top+(distant?2:from.height*.34),y2=to.top+(distant?2:to.height*.34);
  const curve='M'+x1+' '+y1+' Q'+((x1+x2)/2)+' '+(Math.min(y1,y2)-(distant?25:15))+' '+x2+' '+y2;
  path.innerHTML='<svg width="100%" height="100%"><path d="'+curve+'" fill="none" stroke="#092637" stroke-width="5"/><path class="nextLink" d="'+curve+'"/>'+[from,to].map((v,i)=>'<circle cx="'+(i?x2:x1)+'" cy="'+(i?y2:y1)+'" r="3.5" stroke="#0c302f" stroke-width="1.5" fill="#93ffdf"/>').join('')+'</svg>';
  path.animate([{opacity:0},{opacity:1,offset:.18},{opacity:.94,offset:.66},{opacity:0}],{duration:1380}).onfinish=()=>path.remove();
  btn.querySelector('.tinyRow').animate([{transform:'scale(.7)',opacity:.5},{transform:'scale(1.12)'},{transform:'scale(1)',opacity:1}],{duration:380})
 }
 const calm=reduced()||assist.flash;
   all('.carryStat:not(.carryGhost)').forEach((el,i)=>{
   if(!el.offsetWidth||!old.lit[i]||el.classList.contains('lit'))return;
   const r=el.getBoundingClientRect(),f=make('redBreak');
   Object.assign(f.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px'});
   f.animate([{opacity:0},{opacity:1,offset:.09,transform:'scale(1.04)'},{opacity:.72,offset:.5},{opacity:0}],{duration:920}).onfinish=()=>f.remove();
   if(calm)return;
   for(let a=0;a<13;a++){
    const b=make('redChip'),phi=a*2.4,dx=Math.cos(phi),dy=Math.sin(phi);
    b.style.cssText='left:'+(r.left+r.width*(.5+dx*.47))+'px;top:'+(r.top+r.height*(.5+dy*.47))+'px;--co:'+['#ffad82','#ff434e','#ff776d'][a%3];
    b.animate([{opacity:0},{opacity:1,offset:.16},{opacity:.8,offset:.48},{transform:'translate('+dx*(14+a%4*4)+'px,'+(dy*23+10)+'px) rotate(95deg) scale(.25)',opacity:0}],{duration:750+a%3*55,easing:'ease-out',delay:a%3*23}).onfinish=()=>b.remove()
   }
  });
  if(!diff)return;
  const r=$('#message .result')?.getBoundingClientRect(),edge=$('#hand').getBoundingClientRect();if(!r?.width)return;
  const chip=make('floatDiff'+(diff<0?' down':''),svg('0 0 10 10',pathD(diff<0?'M3 0H7V5H10L5 10L0 5H3Z':'M3 10H7V5H10L5 0L0 5H3Z','currentColor'))+(diff<0?'−':'+')+Math.abs(diff)+' m');
  // Keep the movement change clear of the streaks and vehicle guide.
  const boundary=$('#lastCombo').hidden ? ($('#handArea').classList.contains('tankDrive')?$('#handArea').getBoundingClientRect().top:edge.top) : $('#lastCombo').getBoundingClientRect().top;
  const space=boundary-r.bottom;
  if(space<chip.offsetHeight+8)chip.classList.add('shortDelta');
  if(space>=chip.offsetHeight+8){
   chip.style.left=(edge.right-chip.offsetWidth)+'px';
   chip.style.top=(r.bottom+4)+'px'
  }else{
   const goal=$('#goal').getBoundingClientRect(),road=$('#track').getBoundingClientRect();
   const right=Math.min(road.right-8,...all('#courseHead button:not(#goal),#roadCash').filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect().left-6));
   const fits=right-goal.right>chip.offsetWidth+8;
   chip.style.left=(fits?goal.right+7:(road.left+road.right-chip.offsetWidth)/2)+'px';
   chip.style.top=(fits?goal.top+(goal.height-chip.offsetHeight)/2:$('#courseHead').getBoundingClientRect().bottom+5)+'px'
  }
  if(calm){setTimeout(()=>chip.remove(),1300);return}
  chip.animate([{opacity:0,transform:'translateY(-6px) scale(.86)'},{opacity:1,offset:.13,transform:'translateY(0) scale(1.05)'},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0,transform:'translateY(-4px)'}],{duration:1770}).onfinish=()=>chip.remove()
}

function showHandLinks(before,replay=null){
 if(!before||phase!=='play'||modal.open)return;
 if(!replay)comboFeedback(before);
 const groups=newHandLinks(before,handPreview,replay);
 if(!groups.length)return;
 stopHandLinks?.();
 const cards=all('#hand .pickCard:not(.kept):not(.resolved) .card > svg:first-child');
 if(cards.length!==handPreview.cards.length-Number(!!handPreview.cards.at(-1)?.reprise))return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const still=reduced(),D=fxScale(),pad=18;
 // Leave room for the glow without extending the scrolling area past the screen.
 const room=rack.getBoundingClientRect();
 const width=rack.clientWidth+pad+Math.min(pad,Math.max(0,Math.floor(innerWidth-room.right))),height=rack.clientHeight+2*pad;
 if(!ctx||width<=2*pad)return;
 canvas.className='handLinks';canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{pointerEvents:'none',position:'absolute',left:-pad+'px',top:-pad+'px',width:width+'px',height:height+'px',zIndex:8});
 canvas.width=Math.ceil(width*D);canvas.height=Math.ceil(height*D);rack.append(canvas);
 const start=routeTime()+80,spacing=154;
 // One pop per active card, even when three or four animals link.
 // Keep the overlays independent of card clipping and pointer handling.
 const popups=new Map();
 function popSpecies(index,side,delay){
  if(index<0||popups.has(index))return;
  const src=cards[index],c=handPreview.plans[index].threatCard||handPreview.cards[index],origin=src.querySelector('g[shape-rendering]');
  if(!origin)return;
  const host=document.createElement('div');
  host.className='speciesPop';host.setAttribute('aria-hidden','true');
  const flare=Array.from({length:12},(_,j)=>'<path transform="rotate('+j*30+' 40 48.5)" d="M38 14L40 '+(j%2?6:0)+'L42 14Z" fill="'+(j%2?'#fff8bc':'#73ffdd')+'"/>').join('');
  host.innerHTML=svg('0 0 80 112','<g class="twinkle">'+flare+'</g><g class="bigArt">'+portrait(c.animal,8,16.5,64)+'</g>','style="width:100%;height:100%;overflow:visible"');
  Object.assign(host.style,{position:'fixed',zIndex:148,pointerEvents:'none',visibility:'hidden',left:0,top:0});
  document.body.append(host);
  const art=host.querySelector('.bigArt'),burst=host.querySelector('.twinkle');
  art.style.filter='drop-shadow(1.4px 0 #fffce4) drop-shadow(-1.4px 0 #fffce4) drop-shadow(0 1.8px #fffce4) drop-shadow(0 -1.4px #fffce4) drop-shadow(0 3px #14203a) drop-shadow(0 0 5px #19ebc5)';
  const restore=()=>{origin.style.removeProperty('opacity');host.remove()};
  popups.set(index,{restore,step(t,r){
   t-=delay;if(t<=0||!host.isConnected)return;
   if(t>1180)return restore();
   const rise=ease(t/245),end=smooth((t-855)/325),p=rise*(1-end),bounce=Math.sin(Math.PI*sat(t/335));
   origin.style.opacity=0;
   Object.assign(host.style,{visibility:'visible',transform:'translate3d('+r.left+'px,'+r.top+'px,0)',width:r.width+'px',height:r.height+'px'});
   const angle=side*(4*p+5*bounce-2.8*Math.sin(t/100)*p);
   art.setAttribute('transform','translate('+(40+side*1.6*p)+' '+(62-10*p-4*bounce+1.7*Math.sin(t/89)*p)+') rotate('+angle+') scale('+(1+.24*p+.15*bounce)+') translate(-40 -48.5)');
   burst.setAttribute('opacity',Math.sin(Math.PI*sat(t/670)));
   burst.setAttribute('transform','translate(40 52) scale('+(.55+.68*ease(t/550))+') translate(-40 -48.5)')
  }})
 }
 if(!still)groups.forEach(({key,pairs},i)=>{
  if(key!=='species')return;
  for(const [a,b] of pairs){
   popSpecies(a,1,i*spacing+257);
   popSpecies(b,-1,i*spacing+257)
  }
 });
 // Pulse only the categories that connect to the previous hand.
 const carryFlashes=[];
 const charmCue=highlightChameleon(groups,still,carryFlashes);
 // Trace the card's own pixel lettering once per linked family label.
 const familyNames=new Map();
 for(const [a,b] of groups.find(g=>g.key==='family')?.pairs||[]){
  for(const index of [a,b]){
   if(still)continue;
   if(index<0||familyNames.has(index))continue;
   const el=cards[index].querySelector('g > path');
   if(!el)continue;
   familyNames.set(index,{el,box:el.getBBox(),ink:new Path2D(el.getAttribute('d'))})
  }
 }
 groups.forEach(({key,carry},i)=>{
  if(!carry)return;
  const el=$('#lastCombo .'+({color:'color',family:'type',species:'herd'})[key]);
  if(!el.classList.contains('lit'))return;
  const delay=80+i*spacing+(key==='species'&&!still?257:0);
  carryFlashes.push(el.animate([
   {filter:'brightness(1)',scale:1},
   {filter:'brightness(1.52)',scale:still?1:1.047,offset:.29},
   {filter:'brightness(1.18)',scale:1,offset:.68},
   {filter:'brightness(1)',scale:1}
  ],{duration:570,delay}))
 });
 let frame,voice;
 function stop(){
  charmCue?.remove();
  for(const flash of carryFlashes)flash.cancel();
  for(const pop of popups.values())pop.restore();
  for(const name of familyNames.values())name.el.style.removeProperty('visibility');
  cancelAnimationFrame(frame);canvas.remove();
  if(voice){
   const now=audio.currentTime;
   voice.gain.setTargetAtTime(0,now,.006)
  }
  stopHandLinks=null
 }
 stopHandLinks=stop;
 // A carryover uses one soft note, synchronized with the panel pulse.
 if(!muted&&window.AudioContext){
  unlockAudio();
  voice=audio.createGain();voice.connect(fxBus);
  groups.forEach(({key,carry},i)=>{
   const freq=linkStyles[key].hz,delay=i*spacing/1000;
   if(carry){
    note(freq,.13+delay+(key==='species'&&!still ? .257 : 0),.044,.32)
   }else{
    note(freq,.108+delay,.048,.255);
    note(freq*1.5,.39+delay,.072,.43)
   }
  })
 }
 let lastLink=-Infinity;
 function tick(t){
  if(t-lastLink<16){frame=routeFrame(tick);return}
  lastLink=t;
  const elapsed=t-start;
  if(!canvas.isConnected||phase!=='play'||modal.open||elapsed>(popups.size?1470:1080)+(groups.length-1)*spacing)return stop();
  if(elapsed>=0){
   const origin=canvas.getBoundingClientRect(),boxes=cards.map(card=>card.getBoundingClientRect());
   for(const [index,pop] of popups)pop.step(elapsed,boxes[index]);
   const scale=boxes[0].width/80;
   if(!scale)return stop();
   ctx.setTransform(D*scale,0,0,D*scale,0,0);
   ctx.clearRect(0,0,width/scale,height/scale);
   const positions=boxes.map(r=>[(r.left+r.width/2-origin.left)/scale,(r.top-origin.top)/scale,r.height/scale]);
   groups.forEach((group,i)=>pulse(positions,group,elapsed-i*spacing))
  }
  frame=routeFrame(tick)
 }
 frame=routeFrame(tick);

 const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),ease=x=>1-(1-sat(x))**3;
 function note(hz,t,amp,length){
  const start=audio.currentTime+t;
  for(const [harm,vol,decay] of [[1,1,1],[2,.23,.46],[3.98,.082,.25],[5.7,.04,.14]]){
   const osc=audio.createOscillator(),g=audio.createGain();
   osc.frequency.setValueAtTime(hz*harm*1.02,start);
   osc.frequency.exponentialRampToValueAtTime(hz*harm,start+.035);
   g.gain.setValueAtTime(.00001,start);g.gain.exponentialRampToValueAtTime(amp*vol,start+.005);g.gain.exponentialRampToValueAtTime(.00001,start+length*decay);
   osc.connect(g);g.connect(voice);osc.start(start);osc.stop(start+length*decay+.02);
  }
 }
 function path(p,c,l,glow=0){
  ctx.strokeStyle=c;ctx.lineWidth=l;ctx.shadowColor=c;ctx.shadowBlur=glow*D;ctx.stroke(p);ctx.shadowBlur=0
 }
 // Pulse each participating card once, including the first active card after a hold.
 function pulse(positions,{indices,key,carry},dt){
  if(dt<=0||dt>1080)return;
  const [frac,w,h,c,bright]=linkStyles[key].ring;
  const family=key==='family'&&familyNames.size>0;
  const lift=family?(ease(dt/178)+.19*Math.sin(Math.PI*sat(dt/280)))*(1-smooth((dt-645)/245)):0;
  const alpha=smooth(dt/60)*(1-smooth((dt-758)/320));
  const bounce=still?1:1+.055*Math.sin(Math.PI*sat(dt/290))+.025*Math.sin(Math.PI*sat((dt-300)/180));
  const frame=key==='color',W=frame?w:family?w+15*lift:w*bounce,H=frame?h:family?h+5*lift:h*bounce;
  ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';ctx.lineJoin='round';
  for(const index of indices){
   if(key==='species'&&popups.has(index))continue;
   const [x,top,height]=positions[index],y=top+frac/112*height-5*lift;
   ctx.save();ctx.translate(x,y);
   if(frame){
    // Color follows the card frame, leaving the family and portrait unobstructed.
    const rim=new Path2D();
    rim.roundRect(-W/2,positions[index][1]-y+1,W,H,6);
    if(!still)ctx.setLineDash([380*ease(dt/254),400]);
    const tint=carry&&index===0?light[sides[0].last.s]:light[+cards[index].parentElement.dataset.shade];
    path(rim,tint,3.5,5);path(rim,'#fffbe6',1.25);
    ctx.restore();continue
   }
   const name=family&&familyNames.get(index);
   if(name){
    // Lift the family's original lettering in place.
    name.el.style.visibility=dt>38&&dt<851?'hidden':'';
    ctx.save();
    ctx.globalAlpha*=smooth(dt/65)*(1-smooth((dt-740)/145));
    const plate=new Path2D();plate.roundRect(-W/2,-H/2,W,H,H/2);
    ctx.fillStyle='#401d68';ctx.fill(plate);
    const box=name.box,scale=Math.min((8+3.2*lift)/box.height,(W-11)/box.width);
    ctx.scale(scale,scale);ctx.translate(-box.x-box.width/2,-box.y-box.height/2);
    ctx.fillStyle='#fffbff';ctx.fill(name.ink);ctx.restore()
   }
   const R=H/2,bar=(W-H)/2,perimeter=2*Math.PI*R+4*bar;
   const p=new Path2D();p.moveTo(-W/2,0);p.arc(-bar,0,R,Math.PI,Math.PI*1.5);p.lineTo(bar,-R);p.arc(bar,0,R,-Math.PI/2,Math.PI/2);p.lineTo(-bar,R);p.arc(-bar,0,R,Math.PI/2,Math.PI);
   const f=still?1:ease(dt/254);
   if(f<1)ctx.setLineDash([perimeter*f,perimeter+5]);
   path(p,'#17142f',4.1);path(p,c,2.9,4);path(p,bright,1.3);
   ctx.restore();
  }
  ctx.restore();
 }
}

