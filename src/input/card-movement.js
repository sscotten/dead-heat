function reorder(k){
 if(guided&&drill)return;
 if(phase!=='play'||modal.open||k<0||k>=sides[0].hand.length-1)return;
 const hand=sides[0].hand,before=handPreview;
 stashOrder(hand,selected);
 [hand[k],hand[k+1]]=[hand[k+1],hand[k]];
 if(selected===k)selected++;else if(selected===k+1)selected--;
 controls();brushCard();showHandLinks(before);
 if(!reduced()){
 const buttons=all('.pickCard'),delta=buttons[k+1].offsetLeft-buttons[k].offsetLeft;
 for(const j of [k,k+1])buttons[j].animate([{transform:'translateX('+(j===k?delta:-delta)+'px)'},{transform:'translateX(0)'}],{duration:185,easing:'ease-out'})
 }
}
// One dry paper brush per gesture. No tones or per-slot sounds.
let brushTake=0;
function brushCard(){
 if(muted||!window.AudioContext||gameParked||frozen||!assist.sound||document.hidden)return;
 feedbackSerial++;
 unlockAudio();
 const rate=audio.sampleRate,key="brush/"+rate;
 let paper=soundShelf.get(key);
 if(!paper){
 let seed=61247;const grainNoise=()=>(seed=seed*16807%2147483647)/2147483647;
 const hz=audio.sampleRate,buffer=audio.createBuffer(1,Math.ceil(hz*.146),hz),data=buffer.getChannelData(0);
 let bass=0,mid=0,top=0,grain=1;
 const alpha=f=>1-Math.exp(-2*Math.PI*f/hz);
 const a=alpha(460),b=alpha(1650),c=alpha(4700);
 for(let j=0;j<data.length;j++){
  const t=j/data.length,noise=grainNoise()*2-1;
  bass+=a*(noise-bass);mid+=b*(noise-mid);top+=c*(noise-top);
  if(j%Math.floor(hz*.002)===0)grain=.65+grainNoise()*.45;
  const shape=Math.sin(Math.PI*t)**1.25*(1.24-t);
  data[j]=shape*grain*((mid-bass)*.098+(top-mid)*(.016+.047*t))
 }
 paper=buffer;soundShelf.set(key,buffer)
 }
 const src=audio.createBufferSource();src.buffer=paper;src.playbackRate.value=[1,.966,1.032,.981,1.017][brushTake++%5];
 src.connect(fxBus);src.start()
}

const rack=$('#hand');
rack.style.setProperty('--hand-size',handSize);
let drag=null,hoverDelay=0;
function glints(button){if(assist.flash)return;
 for(let i=0;i<10;i++){
  const dot=document.createElement('i'),sign=i%2?1:-1;
  dot.className='cardGlint';
  dot.style.left=(button.offsetLeft+(sign>0?.92:.08)*button.offsetWidth)+'px';
  dot.style.top=(button.offsetTop+button.offsetHeight*(.12+.127*(i>>1)))+'px';
  rack.append(dot);
  const dx=(9+(i*17)%15)*sign,dy=(i>>1)*6-18;
  dot.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'translate('+dx*.5+'px,'+dy*.6+'px) scale(1.07)',offset:.27},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.1) rotate(78deg)'}],{duration:275+(i*59)%122,easing:'ease-out'}).onfinish=()=>dot.remove()
 }
}
function dockCard(d){
 const held=rack.querySelector('[data-card="'+d.slot+'"]');
 held.classList.add('lifted');
 const face=held.querySelector('.card'),bounds=rack.getBoundingClientRect(),box=face.getBoundingClientRect();
 const art=face.cloneNode(true);
 art.setAttribute('aria-hidden','true');art.classList.remove('charged');art.classList.add('floatArt');
 Object.assign(art.style,{left:(box.left-bounds.left)+'px',top:(box.top-bounds.top)+'px',width:box.width+'px',height:box.height+'px',fontSize:getComputedStyle(face).fontSize});
 rack.append(art);d.art=art;d.held=held;d.center=box.left+box.width/2
}
function drawDrag(d){
 const angle=d.still?0:d.tilt;
 d.art.style.transform='translate3d('+(d.x-d.center)+'px,'+(d.y-(handSize>5?35:0))+'px,0) rotate('+angle+'deg) scale('+(d.still?1:handSize>5?1.64:1.105)+')';
 if(!d.still)d.art.style.setProperty('--glint',Math.max(0,75-80*Math.abs(d.x-d.start)/d.step)+'%')
}
function moveSlot(d,next){
 const before=all('#hand .pickCard').map(el=>el.getBoundingClientRect().left);
 const hand=sides[0].hand;
 before.splice(next,0,before.splice(d.slot,1)[0]);
 hand.splice(next,0,hand.splice(d.slot,1)[0]);d.slot=selected=next;
 controls(false);dockCard(d);
 if(d.still)return;
 for(const tag of d.held.querySelectorAll('.prediction,small'))tag.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:194});
 all('#hand .pickCard').forEach((el,k)=>{
  if(k===next)return;
  const dx=before[k]-el.getBoundingClientRect().left;
  if(Math.abs(dx)<1)return;
  el.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX('+(-dx*.04)+'px) scale(.985)',offset:.69},{transform:'translateX(0)'}],{duration:235,easing:'cubic-bezier(.22,.74,.28,1)'})
 });
 for(const el of [$('#message .result'),$('#message .frenzyChip')]){
  el?.animate([{filter:'brightness(1)'},{filter:'brightness(1.35)',offset:.33},{filter:'brightness(1)'}],{duration:228})
 }
}
function finishDrag(cancel=false){
 const d=drag;if(!d)return;
 cancelAnimationFrame(d.settle);drag=null;hideTip();holdTarget=null;
 if(rack.hasPointerCapture(d.id))rack.releasePointerCapture(d.id);
 if(!d.art)return;
 hoverDelay=routeTime()+260;
 rack.classList.remove('dragging');
 d.held.classList.remove('lifted');d.art.remove();
 if(d.hand!==sides?.[0]?.hand||phase!=='play')return;
 if(cancel){
  d.hand.splice(d.from,0,d.hand.splice(d.slot,1)[0]);selected=d.selected;
  controls(false);return
 }
 if(d.slot!==d.from){
  const prior=d.hand.slice();prior.splice(d.from,0,prior.splice(d.slot,1)[0]);stashOrder(prior,d.selected);showVillainSpeed(trackView,trackView.boost)
 }
 if(guided)driveDrop();
 ;
 if(d.slot!==d.from)showHandLinks(d.before);
 else if(!guided&&!sides[0].aim)showHandLinks({cards:[],plans:[]},d.hand[d.slot]);
 if(d.still)return;
 const face=d.held.querySelector('.card');
 face.animate([{transform:d.art.style.transform},{transform:'translateY(2px) scale(1.03,.965)',offset:.51},{transform:'translateY(-2px) scale(.99,1.012)',offset:.76},{transform:'none'}],{duration:268,easing:'cubic-bezier(.25,.74,.42,1)'});
 glints(d.held)
}
rack.addEventListener('pointerdown',e=>{
 const btn=e.target.closest('.pickCard:enabled');

 if(guided&&drill&&(!movingLesson()||btn?.dataset.card!=='2'))return;
 if(!btn||phase!=='play'||modal.open||!e.isPrimary||e.button!==0||drag)return;
 const index=Number(btn.dataset.card),box=btn.querySelector('.card').getBoundingClientRect();
 const buttons=all('#hand .pickCard'),step=buttons[1].offsetLeft-buttons[0].offsetLeft;
 const center=box.left+box.width/2;
 drag={id:e.pointerId,before:handPreview,selected,from:index,slot:index,hand:sides[0].hand,step,start:center,x:center,
  down:e.clientX,top:e.clientY,height:btn.offsetHeight,still:reduced(),tilt:0};
 hoverDelay=0
});
rack.addEventListener('dragstart',e=>e.preventDefault());
rack.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});
window.addEventListener('pointermove',e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;
 if(phase!=='play'||modal.open||sides[0].hand!==d.hand)return finishDrag(true);
 const dx=e.clientX-d.down,dy=e.clientY-d.top;
 if(!d.art){
  const touch=e.pointerType==='touch';
  if(Math.abs(dx)<(touch?8:5)&&dy>-(touch?10:6))return;
  rack.setPointerCapture(e.pointerId);
  stopHandLinks?.();hideTip();holdTarget=null;brushCard();
  rack.classList.add('dragging');selected=d.slot;
  // A drag changes order only.
  dockCard(d);
  if(!d.still)d.art.animate([{scale:'.915',translate:'0 8px'},{scale:'1.025',translate:'0 -1px',offset:.69},{scale:'1',translate:'0 0'}],{duration:155,easing:'ease-out'})
 }
 const edge=d.start-d.step*d.from;
 const x=Math.max(edge-d.step*.06,Math.min(edge+d.step*(d.hand.length-.94),d.start+dx));
 d.tilt=Math.max(-7,Math.min(7,d.tilt*.66+(x-d.x)*.64));
 d.x=x;d.y=d.still?0:Math.max(-.075*d.height,Math.min(0,-.046*d.height+dy*.15));
 const at=(x-edge)/d.step;
 if(Math.abs(at-d.slot)>.54)moveSlot(d,Math.round(at));
 drawDrag(d);
 if(!d.still){
  cancelAnimationFrame(d.settle);
  const start=routeTime(),amount=d.tilt;
  d.settle=routeFrame(function settle(t){
   if(drag!==d)return;
   const u=Math.max(0,Math.min(1,(t-start-35)/170));
   d.tilt=amount*(1-u)**2;drawDrag(d);
   if(u<1)d.settle=routeFrame(settle)
  })
 }
});
window.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.art){drag=null;return}
 const cancel=Math.abs(e.clientY-drag.top)>drag.height;
 // A quick release may arrive before the last coalesced move.
 const at=drag.from+(e.clientX-drag.down)/drag.step;
 const last=Math.max(0,Math.min(drag.hand.length-1,Math.round(at)));
 if(!cancel&&Math.abs(at-drag.slot)>.54&&last!==drag.slot){
  moveSlot(drag,last);drawDrag(drag)
 }
 finishDrag(cancel)
});
rack.addEventListener('lostpointercapture',e=>{if(e.target===rack&&drag?.art&&drag.id===e.pointerId)finishDrag(true)});
window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)finishDrag(true)});
window.addEventListener('blur',()=>finishDrag(true));
window.addEventListener('resize',()=>finishDrag(true));
document.addEventListener('pointerdown',e=>{if(drag&&drag.id!==e.pointerId)finishDrag(true)},true);


function selectCard(i){
 if(phase!=='play'||modal.open||drag?.art||lesson?.done)return;
 if(guided){
  if(movingLesson()&&i===2){placeExample();return}
  if(turn<9||turn===13)return;
  if(drill==='bench'){if(i!==3||sides[0].aim)return}
  else if(drill==='replace'){if(i!==3||!sides[0].aim)return;drill=''}
  else if(drill||turn===9)return
 }
 if(!lesson?.carry)clearLesson();
 const s=sides[0],card=s.hand[i];
 if(!card)return;
 selected=i;
 if(s.aim){if(!s.redraws)return;s.aim=false;return swap()}
 if(card===s.installing){$('#pickHint').textContent='Installing · 6★ next hand. Redraw to cancel.';return}
 const keyboard=rack.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
 const before=handPreview,hold=!s.held.has(card);
 if(trip?.trial===2)return;
 if(hold&&(s.normalSize||s.extraSeats)&&s.held.size>=Math.max(1,(s.normalSize||handSize)-(s.extraSeats||0))){$('#pickHint').textContent='Keep up to '+Math.max(1,(s.normalSize||handSize)-(s.extraSeats||0))+' animals';return}
 if(hold)s.held.add(card);else s.held.delete(card);
 controls(false);showHandLinks(before);
 if(guided&&drill==='bench'&&hold)releaseStep();
 const el=rack.querySelector('[data-card="'+i+'"]');
 if(keyboard)el.focus({preventScroll:true});
 if(!reduced())el.animate([{transform:'translateY('+(hold?'-6px':'6px')+')'},{transform:'none'}],{duration:165,easing:'ease-out'});
 tone(hold?310:440,.055,0,'triangle',.025)
}
function toggleRedraw(){
 if(trip?.trial===0)return;

 if(lesson?.done||guided&&(turn<11||turn===13||drill&&!['redraw','replace'].includes(drill)))return;
 clearLesson();
 const s=sides[0];
 if(phase!=='play'||modal.open||!s.redraws||redrawLocked())return;
 s.aim=!s.aim;
 interfaceCue(s.aim?'enable':'disable');
 controls(false);
 if(guided&&drill)coach(s.aim?'replace':'redraw')
}
// Capture the outgoing card before the replacement changes adjacency or redraw bonuses.
function recoverRedraw(s,old){
 const copies=wc(106);
 if(!copies)return;
 const active=s.hand.filter(c=>c===old||!s.held.has(c));
 const preview=projectHand(0,active,null,true,s.held.has(old)?old:null);
 const gain=Math.max(0,preview.plans[active.indexOf(old)].actual)*copies;
 if(!gain)return;
 const before=s.regen||0;
 s.regen=before+gain;
 modGain(workId(106),'Movement this hand',signed(before)+' m',signed(s.regen)+' m');
 record('Regenerative Braking · '+old.name+' +'+gain+' m.')
}
function redraw(i,k){
 undoStack=[];undoUI();
 const s=sides[i],old=s.hand[k];
 if(!i&&s.punches){s.punches--;s.punchBonus=(s.punchBonus||0)+extraDrops.find(d=>d.dropKey==='punch').amounts.gain}
 if(!i&&old&&work(106))recoverRedraw(s,old);
 if(!i){s.spent=(s.spent||0)+1;s.thisTurn=(s.thisTurn||0)+1}
 const refund=!i&&ownsStyle('slot')&&workRoll('slot',100*(1-(1-C.slot/100)**copiesOf('slot')));
 if(!i){
  putWork(41,workStat(41)-wv(41,1));
  if(ownsStyle('habit'))modGain(strategy('habit'),'Power per hand','+'+C.habit*(s.spent-1),'+'+C.habit*s.spent);
  if(work(87)){
   const id=workId(87);
   modGain(id,'Power this route','+'+modMoveNow(id,{spent:s.spent-1}),'+'+modMoveNow(id,s),true)
  }
 }
 if(refund)record('Lucky Shifter refunded your redraw.');
 if(refund)addImpact(strategy('slot'),'refunds');
 else s.redraws--;
 if(!i){
  if(old===s.installing)roleCancelInstall(s);
  roleRoll(s)
 }
 unmask(s,old);delete old.roadWild;delete old.requestedDrop;if(old===s.bridge)delete s.bridge;s.hand.splice(k,1);refill(s);
 const replacement=s.hand.pop();replacement.redrawn=true;
 if(s.held.delete(old))s.held.add(replacement);
 s.hand.splice(k,0,replacement);s.pile.push(old);
 if(!i&&!hijacked())roleHatch(s);
 if(!i&&s.spent===1&&work(38)){s.returnCard=old;s.pile.pop()}
 record(who(i)+' discarded '+old.name+'.');
 flick();
 return refund?strategy('slot'):null
}
async function swap(){
 if(modal.open||phase!=='play'||sides[0].redraws<=0||redrawLocked())return;
 const id=epoch,old=sides[0].hand.slice(),before=handPreview;
 phase='busy';controls(true,true);
 const refund=redraw(0,selected);if(trip)trip.redraws++;
 if(refund!=null){
  await sendCharm({charm:refund,owner:0,destination:'redraw'},null,id);
  if(id!==epoch)return;
  animate($('#leftover'),'gained')
 }
 await dealMotion(old,selected,true);
 if(id!==epoch)return;
 phase='play';wakeUI();controls();showHandLinks(before);
 if(work(37)&&sides[0].spent===1&&collection.length>minDeck){
  tradeDiscard(sides[0],old[selected]);return
 }

}
