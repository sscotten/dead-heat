// The flight counters consume the same immutable score plan as the preview.
function createFlightTally(i,id,panel,plan,snapshots){
 const live=()=>epoch===id&&panel.firstElementChild===hud;
const inks={stars:'#ffda50',color:'#ff9341',type:'#e494ff',echo:'#64f7dd',frenzy:'#ff7552',overdrive:'#d999ff'};
const shapes={
 stars:'M10 0 13 6.4 20 7.2 15 12.1 16 19 10 15.7 4 19 5 12.1 0 7.2 7 6.4Z',
 color:'M10 0 18 8 18 13 15 18 10 20 5 18 2 13 2 8Z',
 type:'M1 10V6H5V10ZM5 6V1H9V6ZM11 6V1H15V6ZM15 10V6H19V10ZM3 17V14H5V12H7V9H13V12H15V14H17V17H15V19H5V17Z',
 echo:'M0 2H5L12 10 5 18H0L7 10ZM9 2H14L21 10 14 18H9L16 10Z',
 overdrive:'M8 0H19L12 8H18L3 21L7 12H2Z',
 frenzy:'M9 0 15 6 15 10 18 7 19 14 16 18 12 20H7L3 17 1 13 3 7 6 10 7 5 10 6Z'
};
const icon=key=>svg('-1 -1 23 22','<path fill="'+inks[key]+'" d="'+shapes[key]+'"/>'+(key==='frenzy'?'<path d="M8 19 6 15 11 9 11 14 14 13 14 17 12 19Z" fill="#ffe873"/>':''));
const mid=b=>{const a=b.getBoundingClientRect();return [a.left+a.width*.5,a.top+a.height*.5]};
const canvas=document.createElement('canvas');
canvas.id='scoreFlights';canvas.setAttribute('aria-hidden','true');
const ctx=canvas.getContext('2d');
let poolFx=[],running=false,unit=1;
function fit(){
 const width=innerWidth,height=innerHeight,scale=fxScale();
 if(canvas.width!==Math.round(width*scale)||canvas.height!==Math.round(height*scale)){
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  ctx.setTransform(scale,0,0,scale,0,0)
 }
 const area=$('#handArea'),streaks=$('#streaks');
 panel.style.setProperty('--overlap',(streaks.getBoundingClientRect().top-area.getBoundingClientRect().top)+'px');
 unit=Math.max(.8,Math.min(1.55,panel.clientWidth/356))
}
let lastPaint=-Infinity;
function frame(now){
 if(now-lastPaint<16&&!poolFx.some(o=>now-o.t0>=o.ms)){routeFrame(frame);return}
 lastPaint=now;
 ctx.clearRect(0,0,innerWidth,innerHeight);
 const list=poolFx;poolFx=[];
 for(const o of list){
  if(!live()){o.resolve();continue}
  const t=Math.max(0,Math.min(1,(now-o.t0)/o.ms));ctx.save();o.f(t);ctx.restore();
  if(t<1)poolFx.push(o);else o.resolve()
 }
 if(poolFx.length)routeFrame(frame);else running=false
}
function fx(ms,f,min=0){return new Promise(resolve=>{
 if(!live()||reduced()){resolve();return}
 poolFx.push({ms:Math.max(min,handMs(ms)),t0:routeTime(),f,resolve});
 if(!running){running=true;routeFrame(frame)}
})}
function spark(x,y,c,n=14,scale=1){
 if(reduced())return;
 fx(365,t=>{
  ctx.globalAlpha=(1-t)**1.3;
  ctx.strokeStyle=c;ctx.lineWidth=2.4*(1-t)+.4;ctx.beginPath();ctx.arc(x,y,(9+23*(1-(1-t)**3))*scale,0,Math.PI*2);ctx.stroke();
  for(let k=0;k<n;k++){
   const a=k*2.4+.15,r=(10+(k*37%53)*(.4+1.3*(1-(1-t)**2)))*scale;
   const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.76+t*t*24;
   ctx.fillStyle=k%3?c:'#fffbe1';const w=(1-t)*3.5+.6;
   ctx.fillRect(xx-w*.5,yy-w*.5,w,w);if(k%3===0){ctx.fillRect(xx-1,yy-w*1.6,2,w*3.2);ctx.fillRect(xx-w*1.6,yy-1,w*3.2,2)}
  }
 })
}
function hit(el,level=1.19,ms=245){
 if(!el||reduced()||assist.flash)return;
 el.animate([{scale:1},{scale:level,filter:'brightness(1.63)',offset:.25},{scale:.97,offset:.7},{scale:1}],{duration:handMs(ms)})
}
function orb(pass,num,sz){
 const c=inks[pass];ctx.save();ctx.scale(sz,sz);
 ctx.shadowColor=c;ctx.shadowBlur=21;
 ctx.lineJoin='round';
 ctx.strokeStyle='#22192a';ctx.lineWidth=3.8;ctx.fillStyle=c;
 if(pass==='stars'){
  ctx.translate(-18,-18);ctx.scale(1.8,1.8);
  const p=new Path2D(shapes.stars);ctx.lineWidth=2.5;ctx.stroke(p);ctx.fill(p);ctx.shadowBlur=0;
  ctx.strokeStyle='#ffffdc';ctx.lineWidth=1;ctx.stroke(p);
  ctx.scale(1/1.8,1/1.8);ctx.translate(18,18)
 }else{
  ctx.beginPath();ctx.moveTo(-12,-11);ctx.lineTo(10,-11);ctx.lineTo(15,-6);ctx.lineTo(15,6);ctx.lineTo(10,11);ctx.lineTo(-10,11);ctx.lineTo(-15,6);ctx.lineTo(-15,-7);ctx.closePath();
  if(String(num).length>2)ctx.scale(Math.max(1.17,String(num).length*.26),1);
  ctx.stroke();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fffcd6';ctx.lineWidth=1.7;ctx.stroke();
  if(String(num).length>2)ctx.scale(1/Math.max(1.17,String(num).length*.26),1)
 }
 ctx.font='bold '+Math.min(16,Math.floor((pass==='stars'?30:49)/String(num).length))+'px Consolas,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1b1523';ctx.fillText(num,0,pass==='stars'?2.4:1.4);ctx.restore()
}
// Peel only the temporary tally copies. Rebuild each repeated Echo from
// the original art, since the portrait left on the card is now a silhouette.
const pieces=new Set();
const ghostFaces=new Map();
function echoFace(k){
 if(!ghostFaces.has(k)){
  const face=unplayed[k].replace(/#[a-f0-9]{6}\b/gi,hex=>{
   const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;
   if(Math.max(r,g,b)<104)return '#082d50';
   if(r>212&&g>215&&b>175)return '#d4fff8';
   return g>140&&r+g+b>315?'#5affdf':'#169eb5'
  });
  ghostFaces.set(k,face)
 }
 return ghostFaces.get(k)
}
async function spiritRide(k,beat,p,c,delta){
 const slot=units[k],anchor=slot.querySelector('.playedCard'),ghost=document.createElement('div');
 ghost.className='spiritRide';ghost.setAttribute('aria-hidden','true');
 ghost.innerHTML='<div class="spiritWord">'+px('ECHO',true)+'</div><div class="specter">'+echoFace(k)+'</div><b></b>';
 const amount=ghost.querySelector('b');
 amount.textContent=signed(delta)+' Power';
 amount.style.fontSize=Math.min(22,143/amount.textContent.length)+'%';
 const compact=beat.rapid&&beat.repeat>1&&beat.repeat<p.echoes;
 // Lift a second face out of the upper corner, then stamp it back on the source.
 // Measure the stationary wrapper so the card's bounce doesn't move the pivot.
 const still=reduced();
 const counters=Array.from(hud.querySelectorAll('.store'));
 let x,y,w,side;
 const place=()=>{
  const r=anchor.getBoundingClientRect();
  x=r.left+r.width/2;y=r.top+r.height/2;w=r.width;
  // Mirror the fan when the left edge would clip it.
  side=x-w*1.24<6?1:-1;
  const cx=x+side*w*.575;
  const bounds=counters.map(node=>node.getBoundingClientRect());
  ghost.style.width=ghost.style.fontSize=w+'px';
  counters.forEach((node,j)=>{
   const box=bounds[j];
   node.classList.toggle('underEcho',box.bottom>y-w*1.55&&Math.abs(cx-box.left-box.width/2)<w*.54+box.width*.35)
  })
 };
 const pose=(fan,lift,alpha)=>{
  const dx=side*w*.575*fan,dy=-w*.575*lift;
  ghost.style.transform='translate3d('+(x+dx)+'px,'+(y+dy)+'px,0) translate(-50%,-58.5%) rotate('+(side*9.75*fan)+'deg) scale('+(.97-.065*fan)+')';
  ghost.style.opacity=alpha
 };
 place();pose(0,0,0);
 pieces.add(ghost);document.body.append(ghost);
 const realign=()=>{place();pose(1,1,1)};
 window.addEventListener('resize',realign);
 try{
  if(!still){
   spark(x+side*w*.37,y-w*.5,inks.echo,8,.42);
   tone(340,.16,0,'sine',.023);tone(510,.16,.048,'sine',.015);
   await fx(compact?230:500,t=>pose(Math.sin(t*Math.PI/2),1-(1-t)**3,Math.min(1,t*4)));
   if(!live())return
  }
  pose(1,1,1);
  if(!still)spark(x+side*w*.96,y-w*1.05,inks.echo,9,.4);
  if(beat.repeat===1){
   const pause=teachEcho(c,p,slot,ghost,delta);
   if(pause)await pause
  }
  if(!live())return;
  await handWait(compact?135:reduced()?500:435);
  if(!live()||still||reduced())return;
  const drift=compact?155:285;
  await Promise.all([
   fx(drift,t=>pose(Math.cos(t*Math.PI/2),1-t*t*(3-2*t),Math.min(1,(1-t)*4))),
   flight([x+side*w*.42,y-w*.38],mid(bank('echo').querySelector('.gain')),'echo',signed(delta),drift,30)
  ]);
  if(live()){hit(cards[k],1.07,190);spark(x,y,inks.echo,16,.68)}
 }finally{
  window.removeEventListener('resize',realign);
  counters.forEach(node=>node.classList.remove('underEcho'));
  pieces.delete(ghost);ghost.remove()
 }
}

function peelPiece(k,key,mate=false){
 const node=cards[k].querySelector('svg'),c=shownCard(plan.cards[k],plan.plans[k]),cardRect=node.getBoundingClientRect(),u=cardRect.width/80;
 const group=node.querySelector('g[shape-rendering]'),family=node.querySelector('g'),star=node.querySelector('.rankStar');
 const ink=inks[key],wrapper=document.createElement('div');
 if(!u||!group||!family||(key==='stars'&&!star))return null;
 wrapper.className=mate?'familyMate':'scorePiece';wrapper.dataset.piece=key;wrapper.setAttribute('aria-hidden','true');
 const original=mate?family.getAttribute('opacity'):null;
 let body,view,w,h,cy;
 const shape=(d,fill,stroke,width)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-linejoin="round" stroke-width="'+width+'"/>';
 if(key==='stars'){
  cy=15;w=40;h=36;view='20 -3 40 36';
  body=star.outerHTML;
  const hollow=star.firstElementChild.cloneNode();hollow.setAttribute('fill','#0a1b37');hollow.setAttribute('stroke','#ffffff');hollow.setAttribute('stroke-width',1.1);hollow.setAttribute('opacity',.44);
  star.replaceWith(hollow)
 }else if(key==='type'){
  cy=104.5;w=80;h=20;view='0 -2.5 80 20';
  body='<rect x="1" y="-1.5" width="78" height="18" rx="5" fill="#411c67" stroke="#ffceff" stroke-width="1.8"/>'+label(typeName(c.type),2.6,9.8,'#ffffff',70);
  family.setAttribute('opacity','0');
 }else if(key==='echo'){
  cy=62;w=72;h=72;view='4 26 72 72';
  body=portrait(c.animal,8,30,64);
  group.style.filter='brightness(0)';group.style.opacity='.11';
 }else{
  cy=56;w=80;h=112;view='0 0 80 112';
  const col=colors[c.s];
  node.style.color='#37475e';
  if(c.s===3)family.setAttribute('color','#fff7ea');
  const frame='<path fill-rule="evenodd" d="M7 0H73Q80 0 80 7V105Q80 112 73 112H7Q0 112 0 105V7Q0 0 7 0ZM8 27H72Q76 27 76 31V93Q76 97 72 97H8Q4 97 4 93V31Q4 27 8 27Z" fill="'+col+'" stroke="'+ink+'" stroke-width="1.6"/>';
  const drop='M40 31C35 38 18 54 18 65A22 22 0 0 0 62 65C62 53 46 37 40 31Z';
  body='<g>'+frame+'</g><g opacity="0">'+shape(drop,col,'#142031',5)+shape(drop,col,ink,2.75)+'<path d="M36 48Q24 61 28 68" stroke="white" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="31" y="72" width="4" height="4" fill="white"/></g>';

 }
 wrapper.innerHTML=svg(view,body,'width="100%" height="100%" style="overflow:visible;display:block"');
 Object.assign(wrapper.style,{position:'fixed',left:'0px',top:'0px',width:w*u+'px',height:h*u+'px',zIndex:'151',pointerEvents:'none',transformOrigin:'50% 50%',willChange:'transform',filter:saveBattery?'drop-shadow(0 2px 2px #10172b)':'drop-shadow(0 2px 0 #10172b) drop-shadow(0 0 2px #fff8dd) drop-shadow(0 0 6px '+ink+')'});
 pieces.add(wrapper);document.body.append(wrapper);
 const a=[cardRect.left+cardRect.width/2,cardRect.top+cy*u],bound=x=>Math.max(0,Math.min(1,x)),smooth=x=>bound(x)**2*(3-2*bound(x));
 let lifted=false;
 function lift(amount,tilt){
  lifted=!mate;
  const dy=7*u*amount;
  wrapper.style.transform='translate3d('+a[0]+'px,'+(a[1]-dy)+'px,0) translate(-50%,-50%) rotate('+(tilt*amount)+'deg) scale('+(1+.105*amount)+')'
 }
 function at(X,Y,t){
  const swell=smooth(t/.24),fall=smooth((t-.71)/.29),spin=Math.sin(t*Math.PI)*(k%2===0?-1:1);
  let size=(1+({stars:.68,color:.12,type:.14,echo:.23}[key])*swell)*(1-.79*fall);
  if(key==='stars')size+=.21*(1-swell);
  if(lifted){
   size+=.105*(1-swell);
   Y-=7*u*(1-swell)
  }
  if(key==='color'){
   const f=smooth((t-.025)/.32),[rim,drop]=wrapper.firstChild.children;
   rim.setAttribute('opacity',1-f);rim.setAttribute('transform','translate(40 56) scale('+(1-.62*f)+') translate(-40 -56)');drop.setAttribute('opacity',f)
  }
  wrapper.style.transform='translate3d('+X+'px,'+Y+'px,0) translate(-50%,-50%) rotate('+(spin*(key==='stars'?18:key==='type'?5:10))+'deg) scale('+size+')';

 }
 at(...a,0);
 return {a,at,lift,remove(){
  if(mate){
   if(original==null)family.removeAttribute('opacity');
   else family.setAttribute('opacity',original)
  }
  wrapper.remove();pieces.delete(wrapper)
 }}
}
// Both family headers rise. Only the scoring label continues to the bank.
// In a chain, the previous header may already have flown away.
async function liftFamily(k,piece){
 const mate=k>0?peelPiece(k-1,'type',true):null;
 const rise=t=>1-(1-t)**3+.18*Math.sin(Math.PI*t);
 if(mate)fx(400,t=>{
  const amount=t<.5?rise(t*2):.5+.5*Math.cos(Math.PI*(t-.5)*2);
  mate.lift(amount,2)
 }).finally(mate.remove);
 hit(bank('type').querySelector('h4'),1.15,310);
 await fx(200,t=>piece.lift(rise(t),-2*(1-t)))
}
async function flyFairyCoin(card){
 // The scoring scene normally covers the phone's road header. Lift only the cash
 // badge above the scene for this payout, leaving the other header controls hidden.
 const target=$('#cash').offsetWidth?$('#cash'):roadCash;
 if(target===roadCash&&roadCash.offsetWidth){
  $('#courseHead').style.zIndex='6';roadCash.style.visibility='visible'
 }
 if(!target.offsetWidth||reduced())return;
 const [x,y]=mid(card),[u,v]=mid(target.querySelector('svg')||target);
 const bend=(u<x?1:-1)*Math.min(88,innerWidth*.18);
 const point=t=>[x+(u-x)*t+Math.sin(t*Math.PI)*bend,y+(v-y)*t-Math.sin(t*Math.PI)*80];
 spark(x,y,'#ffcd48',10,.6);
 await fx(850,t=>{
  const p=t*t*(3-2*t);
  for(let j=13;j>0;j--){
   const [a,b]=point(Math.max(0,p-j*.015));
   ctx.fillStyle=j%2?'#ffe45e':'#ff9d2c';ctx.globalAlpha=(14-j)/17;
   ctx.beginPath();ctx.arc(a,b,(14-j)*.5,0,2*Math.PI);ctx.fill()
  }
  ctx.globalAlpha=1;
  const r=(.8+Math.sin(Math.PI*t)*.35)*Math.min(23,Math.max(16,innerWidth*.042));
  ctx.translate(...point(p));ctx.rotate(.27*Math.sin(6*Math.PI*t));
  ctx.scale(r*(.24+.76*Math.abs(Math.cos(t*Math.PI*3)))/12,r/12);
  for(const [cy,radius,color] of [[1,13,'#55260e'],[1,12,'#de700d'],[0,11,'#ffda32'],[0,9,'#bf650f'],[0,8,'#ffb61a']]){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,cy,radius,0,Math.PI*2);ctx.fill()
  }
  ctx.lineWidth=2;ctx.strokeStyle='#fffaba';ctx.beginPath();ctx.arc(0,0,10,Math.PI*1.06,Math.PI*1.67);ctx.stroke();
  for(const [dy,color] of [[1,'#9c4613'],[0,'#fff9ac']]){
   ctx.fillStyle=color;ctx.fillRect(-1,-7+dy,2,14);
   for(const [a,b,w,h] of [[-3,-5,7,2],[-4,-4,2,4],[-3,-1,6,2],[2,0,2,4],[-4,3,7,2]])ctx.fillRect(a,b+dy,w,h)
  }
 },490);
 if(live()){spark(u,v,'#ffdc5e',15,.68);hit(target,1.24,460)}
}
function flight(a,b,key,num,ms,bend=0,piece=null){
 const [x,y]=a,[u,v]=b,c=inks[key],dx=u-x,dy=v-y;
 const bx=dx*.38+(bend||((x<innerWidth/2?1:-1)*50)),by=dy*.5-Math.min(50,Math.abs(dx)*.27);
 const pt=t=>[x+2*(1-t)*t*bx+t*t*dx,y+2*(1-t)*t*by+t*t*dy];
 if(key!=='overdrive'&&!muted){tone(295,.09,0,'sine',.024);tone(431,.1,.04,'sine',.018)}
 return fx(ms,t=>{
  const progress=.12*t+.88*t*t*(2-t),tail=Math.max(.001,progress-.68);
  const [X,Y]=pt(progress);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const [width,alpha,color] of [[17,.2,c],[10,.75,c],[3,.93,'#fff9d6']]){
   ctx.strokeStyle=color;
   for(let j=1;j<=17;j++){
    const f=j/17,st=pt(tail+(progress-tail)*(j-1)/17),end=pt(tail+(progress-tail)*f);
    ctx.globalAlpha=alpha*f;ctx.lineWidth=width*(.08+.92*f);ctx.beginPath();ctx.moveTo(...st);ctx.lineTo(...end);ctx.stroke()
   }
  }
  for(let j=0;j<29;j++){
   const d=j/37;if(d>progress)break;
   const [xx,yy]=pt(progress-d),r=d*18;
   ctx.globalAlpha=.9-d;ctx.fillStyle=j%2?'#fffde0':c;ctx.fillRect(xx+Math.cos(j*7+t)*r,yy+Math.sin(j*5+t)*r,2.6,2.6)
  }
  ctx.globalAlpha=1;ctx.translate(X,Y);ctx.rotate(Math.sin(t*Math.PI)*.14*Math.sign(dx));
  if(piece)piece.at(X,Y,t);
  else orb(key,num,unit*(.75+.35*Math.sin(t*Math.PI)))
 }).finally(()=>piece?.remove())
}

const titles={stars:'STARS',color:'COLOR',type:'FAMILY',echo:'ECHO',frenzy:'FRENZY'};
const keys=['stars','color','type','echo'];
const groups=scorePasses(plan),hud=document.createElement('div');
hud.id='tallyHud';
hud.innerHTML='<div class="chargebar"><span>'+icon('frenzy')+' FRENZY</span>'+'<i></i>'.repeat(frenzyStep)+'<b></b></div>'+
 '<div class="operation"><div class="opbox move">POWER <b>0</b></div>×<div class="opbox mult">FRENZY <b>1</b></div>=<div class="opbox sum"><b class="total">+0</b><small>m</small></div></div>'+
 '<div class="stores">'+keys.map(key=>'<div class="store dim" data-bank="'+key+'" style="--c:'+inks[key]+'"><h4>'+icon(key)+titles[key]+'</h4><b class="gain">+0</b></div>').join('')+'</div>'+
 '<div class="flightHand">'+plan.cards.map((c,k)=>'<div class="flightUnit"><div class="stepGlow"></div><div class="playedCard">'+face(shownCard(c,plan.plans[k]))+'</div><b class="foot">—</b></div>').join('')+'</div>';
panel.replaceChildren(hud);panel.hidden=false;
if(!reduced())document.body.append(canvas);
fit();
const resize=new ResizeObserver(fit);
for(const el of [$('#controls'),$('#streaks'),$('#handArea')])resize.observe(el);
window.addEventListener('resize',fit);
const units=Array.from(hud.querySelectorAll('.flightUnit')),bank=key=>hud.querySelector('[data-bank="'+key+'"]');
const cards=units.map(el=>el.querySelector('.card')),mult=hud.querySelector('.mult'),base=hud.querySelector('.move'),gauge=hud.querySelector('.chargebar'),output=hud.querySelector('.sum');
// Keep the unpeeled face. Stars and family labels have flown away by the Echo pass.
const unplayed=cards.map((card,k)=>plan.plans[k].echoes?card.firstElementChild.outerHTML:null);
const board=document.createElement('div'),drive=$('#drive'),lower=drive.querySelector('.motorText');
board.id='scorePhase';drive.append(board);
cards.forEach((card,k)=>{
 card.insertAdjacentHTML('beforeend','<div class="highlight"></div>');
 if(!reduced())card.animate([{opacity:0,translate:'0 13px'},{opacity:1,translate:'0 0'}],{duration:handMs(220,85),delay:handMs(40,12)*k,fill:'backwards'})
});
let regenAdd;
if(plan.regen||plan.rally){
 regenAdd=document.createElement('b');
 regenAdd.className='regenAdd';
 regenAdd.textContent=signed(plan.regen+plan.rally);
 regenAdd.style.setProperty('--figure',Math.min(5.4,20/regenAdd.textContent.length)+'cqw');
 mult.parentElement.classList.add('withRegen');mult.after(regenAdd)
}
const meter=handCounter(i,id,panel,plan);
let move=0,driving=-1;
function put(el,text,limit){
 el.textContent=text;
 el.style.setProperty('--size',limit/Math.max(3,String(text).length)+'cqw')
}
function announce(key){
 panel.dataset.pass=key;
 board.style.setProperty('--h',inks[key]);
 const title=key==='echo'?'PLAY AGAIN':titles[key];
 board.innerHTML=icon(key)+px(title,true)+'<strong></strong>';
 if(!reduced())board.animate([{transform:'translateY(-12px) scale(.86)',opacity:.2},{transform:'scale(1.06)',offset:.62},{transform:'none'}],{duration:handMs(239,95)});
 for(const k of keys){
  bank(k).classList.toggle('lit',k===key);
  bank(k).classList.toggle('dim',keys.indexOf(k)>keys.indexOf(key)&&key!=='frenzy')
 }
 drive.style.setProperty('--charge',inks[key])
}
function title(text){board.querySelector('strong').textContent=text.toUpperCase()}
// A miss discards unfinished links, even if the matching cards are counted
// in different passes. Only send surviving links into the gauge.
const links=[];
let charge=plan.plans[0].beforeCharge;
for(const [k,p] of plan.plans.entries()){
 if(!p.links){
  const lost=p.beforeCharge-(p.charge-p.relay);
  charge-=Math.max(0,lost-links.length);links.length=Math.max(0,links.length-lost);continue
 }
 for(let j=0;j<p.limoSegments;j++)links.push('stars'+k);
 if(p.colorRun)links.push('color'+k);
 if(p.typeRun)links.push('type'+k);
}
function setGauge(locked=false){
 const num=charge%frenzyStep,level=streakLevel(charge),target=gauge.querySelector('b');
 [...gauge.querySelectorAll('i')].forEach((el,k)=>{
  const on=locked||k<num;
  if(on&&!el.classList.contains('lit'))hit(el,1.4);
  el.classList.toggle('lit',on)
 });
 target.textContent=locked?'+'+level+' LOCKED':level?'+'+level+' FRENZY':'';
 target.classList.toggle('lock',level>0);
 if(locked){
  scoreNotes('lock',level);hit(gauge,1.05,335);spark(...mid(target),inks.frenzy,15,.7)
 }
}
setGauge();
const marks=units.map(()=>0);
function mark(k,key){
 const el=units[k],card=cards[k];
 el.dataset.mark=key;el.style.setProperty('--h',inks[key]);card.classList.add('isOn');
 if(!reduced()){
  card.animate([{translate:'0 0'},{translate:'0 -10px',offset:.27},{translate:'0 -5px',offset:.62},{translate:'0 0'}],{duration:handMs(396,134)});
 }
 return ++marks[k]
}
function clear(k){delete units[k].dataset.mark;cards[k].classList.remove('isOn')}
function sourcePoint(k,key){
 const r=cards[k].getBoundingClientRect();
 return [r.left+r.width*(key==='color'?.1:.5),r.top+r.height*({stars:.134,color:.82,type:.933,echo:.554}[key])]
}
const current=units.map(()=>0);
async function countPass(key){
 const entries=groups[key],target=bank(key),gain=target.querySelector('.gain');
 if(!entries.length)return;
 let paid=0,hits=0;
 announce(key);
 units.forEach((u,k)=>u.classList.toggle('idle',!entries.some(e=>e.k===k)));
 const category=(c,p)=>key==='color'?names[c.s]:key==='type'?typeName(c.type):c.name;
 const first=entries[0].k,heading=category(shownCard(plan.cards[first],plan.plans[first]),plan.plans[first]);
  title(heading);lower.textContent=heading;
 await handWait(195);if(!live())return;
 async function send(e){
  const {k,beat,star,delta}=e,p=plan.plans[k],c=shownCard(plan.cards[k],p);
  const echo=beat.kind==='echo',match=beat.kind==='color'||beat.kind==='type',regular=star||match||echo;
  const busPower=!regular&&beat.label===mount.name;
  const name=regular?category(c,p):beat.label;
  if(star){
   renderEffects(snapshots[k]);
   // Only the joining card sings harmony. Extra Echoes do not replay the call.
   const previous=k?plan.plans[k-1].threatCard||plan.cards[k-1]:sides[i].last;
   const pair=!!(p.herdRun&&!c.reprise&&c.species&&c.species===previous?.species);
   routeCue('animal',c.name,{pair})
  }
  if(driving!==k){
   if(star||plan.cards[driving]?.animal!==c.animal||plan.plans[driving]?.shade!==c.s)workCard(i,k,c,p,!star);
   driving=k
  }
  if(key==='color'){
   inks.color=light[c.s];target.style.setProperty('--c',inks.color);
   target.querySelector('path').setAttribute('fill',inks.color);board.querySelector('path').setAttribute('fill',inks.color);
   board.style.setProperty('--h',inks.color)
  }
  drive.style.setProperty('--charge',inks[key]);
  title(busPower?mount.name:category(c,p));
  lower.textContent=echo?(beat.rapid?beat.label:c.name+' · Play '+(beat.repeat+1)+' of '+p.copies):name+' '+(regular?signed(delta):beat.value);
  if(beat.earnings&&!$('#cash').offsetWidth){
   lower.textContent=beat.label+' ';const badge=document.createElement('span');
   badge.className='coinReward';badge.innerHTML=coin+signed(beat.earnings);lower.append(badge)
  }
  const source=busPower?$('#loadout .coach'):null;
  const version=source?marks[k]:mark(k,key);
  if(source)hit(source,1.35,390);
  const harmful=beat.bad||delta<0||beat.moveDelta<0;
  if(harmful&&!beat.repeat)dangerSound(true);
  threatStrike(cards[k],beat);bossHit(cards[k],beat);
  if(!live())return;
  await handWait(reduced()?40:beat.rapid?24:echo?72:105);
  if(!live())return;
  const to=mid(gain);
  if(beat.charm!=null&&(!beat.rapid||beat.repeat===1)){
   await sendCharm(beat,cards[k],id)
  }
  if(!live())return;
  if(beat.tooth)await flyFairyCoin(cards[k]);
  else if(echo)await spiritRide(k,beat,p,c,delta);
  else if(beat.charm==null&&!reduced()&&(delta||regular)){
   const piece=regular?peelPiece(k,key):null;
   if(piece&&beat.kind==='type'&&p.typeRun){
    await liftFamily(k,piece);
    if(!live()){piece.remove();return}
   }
   const a=piece?piece.a:source?.offsetWidth?mid(source):sourcePoint(k,key);
   const duration=beat.rapid?255:busPower?280:!piece?385:key==='color'?640:560;
   spark(...a,inks[key],7,.48);
   await flight(a,to,key,star&&delta>=0?c.base:signed(delta),duration,busPower?-44:k===3?-48:39,piece)
  }else if(beat.charm==null)await handWait(175);
  if(!live())return;
  if(beat.earnings){
   panel.dataset.earned=Number(panel.dataset.earned)+beat.earnings;
   showRunCash(coins+Number(panel.dataset.earned))
  }
  if(!source&&marks[k]===version)clear(k);
  move+=delta;paid+=delta;current[k]+=delta;
  put(gain,signed(paid),20);hits++;
  if(delta||regular){spark(...to,inks[key],14,.78);hit(target,1.1);hit(gain,1.18)}
  const foot=units[k].querySelector('.foot');put(foot,signed(current[k])+' Power',units.length>4?16:21);
  foot.classList.toggle('red',current[k]<0);hit(foot);
  meter.display(move,echo?2:match||delta>0&&!star?1:0);put(base.querySelector('b'),move,17);
  hud.querySelector('.operation').classList.toggle('long',Math.abs(move)>=1000);
  if(delta)hit(base,1.075,215);
  if(match||(busPower&&p.limoSegments)){
   for(const link of links)if(link===key+k){
    charge++;setGauge(charge%frenzyStep===0)
   }
  }
  if(star||match||echo||delta)pulseDrive(i,beat);
  if(beat.charm==null&&!harmful)scoreNotes(echo?'echo':match?key:star?'card':'hit',echo?beat.repeat:match?hits:0,beat.rapid||echo&&hits>2)
 }
 // Overlap ordinary flights. Special effects and grouped Echoes resolve in order.
 const pending=[];
 for(const [j,e] of entries.entries()){
  if(!live())return;
  const {beat,star}=e,echo=beat.kind==='echo';
  const ordinary=star||beat.kind==='color'||beat.kind==='type'||echo;
  if(echo||!ordinary||beat.charm!=null||beat.rapid||reduced()){
   await Promise.all(pending);if(!live())return;
   const highlight=plan.distance>=routeSpan()||plan.distance>Math.max(trip?.peak||0,...career.log.map(r=>r.peak||0));
   if(assist.adaptive&&echo&&j>=3&&!highlight)chainSpeed=Math.min(3,1+(j-2)*.36);
   try{await send(e)}finally{chainSpeed=1}
   if(!ordinary||reduced())await handWait(beat.boss?210:85)
  }else{
   pending.push(send(e));
   if(j<entries.length-1)await handWait(echo?Math.max(275,425-j*27):key==='stars'?435:525)
  }
 }
 await Promise.all(pending);if(!live())return;
 units.forEach((_,k)=>clear(k));
 await handWait(310);
 if(live())setGauge()
}
// Overdrive plays the immutable scoring beats in order, including repeated Mods and Nitrous.
async function drivePass(){
 if(!live())return;
 const forwardOnly=plan.move>0,stores=hud.querySelector('.stores');
 output.classList.remove('charging');
 let prev=plan.subtotal;
 const show=n=>{
  put(mult.querySelector('b'),n,17);
  hud.querySelector('.operation').classList.toggle('long',n>=100);
  updateFormula(move,n);meter.display(forward(plan.move,n))
 };
 show(prev);
 title(String(prev));lower.textContent='Frenzy total · '+prev;
 await handWait(740);
 if(!live())return;
 const relay=document.createElement('div');
 relay.className='odRelay';relay.setAttribute('role','status');
 stores.replaceChildren(relay);stores.classList.add('odActive');
 panel.dataset.pass='overdrive';
 drive.style.setProperty('--charge',inks.overdrive);
 board.style.setProperty('--h',inks.overdrive);
 board.innerHTML=icon('overdrive')+px('OVERDRIVE',true)+'<strong></strong>';
 const quiet=reduced()||assist.flash;
 for(const [j,beat] of plan.multipliers.entries()){
  if(!live())return;
  const mod=beat.charm!=null,source=mod?equippedCharm(beat.charm)?.querySelector('.sigil'):$('#ultimate');
  const honk=mod&&pool[beat.charm].styleKey==='honk';
  const factor='×'+beat.n,level=Math.min(j,5);
  const art=mod?tileArt(beat.charm):powerIcon(ultimate,3);
  relay.innerHTML='<div class="odArt">'+art+'</div><div class="odSource">'+odTag(beat.n)+'<strong>'+tripText(beat.label)+'</strong></div><div class="odResult"><small>FRENZY</small><b>'+prev+' <i>→</i> <span>'+beat.frenzy+'</span></b></div>';
  const result=relay.querySelector('.odResult b');
  result.style.setProperty('--digits',Math.min(6.3,55/(3+String(prev).length+String(beat.frenzy).length))+'cqw');
  title(factor);lower.textContent=beat.label+' · '+prev+' Frenzy '+factor;
  relay.classList.remove('landed');
  if(!quiet){
   if(source)hit(source,1.36,380);
   relay.animate([{opacity:.3,transform:'translateY(12%) scale(.94)'},{opacity:1,transform:'none'}],{duration:handMs(225)});
  }
  const pitch=1+level*.066;
  const driveSound=key=>{
   const quick=handMs(415)<175;
   gameCue('overdrive',key,{quick,pitch:key==='impact'?1-level*.035:pitch,gain:(1+level*.065)*(rush?.56:quick?.81:1)})
  };
  if(!rush)driveSound('wind');
  await handWait(300);if(!live())return;
  const end=mid(mult);
  driveSound('arc');
  if(!quiet)await flight(mid(source?.offsetWidth?source:relay.querySelector('.odArt')),end,'overdrive',factor,415,mod?49:-43);
  else await handWait(310);
  if(!live())return;
  relay.classList.add('landed');mult.classList.add('odOn');
  show(beat.frenzy);
  if(!quiet){
   hit(mult,1.18+.025*level,380);hit(output,1.14,360);hit(result,1.13,330);
   spark(...end,inks.overdrive,19+level*5,1+.13*level);
   spark(...mid(output),'#ffdf78',12+level*3,.76);
   const flash=relay.querySelector('.odSource');
   flash.animate([{filter:'brightness(1.65)'},{filter:'none'}],{duration:handMs(450)})
  }
  if(honk){tone(336,.14,0,'triangle',.088);tone(280,.2,.1,'triangle',.1)}
  driveSound('impact');
  lower.textContent=forwardOnly?plan.move+' Power × '+beat.frenzy+' Frenzy = '+forward(plan.move,beat.frenzy)+' m':'Frenzy only multiplies forward Movement';
  record(who(i)+' · '+beat.label+' · Overdrive '+factor+' → '+beat.frenzy+' Frenzy');
  pulseDrive(i,beat,false);
  prev=beat.frenzy;
  await handWait(930)
 }
}
async function finishPass(){
 units.forEach(u=>u.classList.remove('idle'));
 if(!groups.frenzy.length&&!plan.multipliers.length)return;
 announce('frenzy');title('1');lower.textContent='Frenzy';
 const apply=plan.move>0;
 if(apply){
  output.classList.add('charging');
  output.querySelector('.total').innerHTML='<i></i><i></i><i></i>'
 }
 await handWait(190);
 for(const {beat,k} of groups.frenzy){
  if(!live())return;
  const charm=beat.charm!=null;
  const from=charm?equippedCharm(beat.charm)?.querySelector('.sigil'):
   beat.label==='Animal Streak'?bank('echo'):beat.label==='Frenzy streak'?gauge.querySelector('b'):
   beat.label===ultimate?.name?$('#ultimate'):cards[k];
  lower.textContent=beat.label+'  '+signed(beat.n);
  hit(from,charm?1.44:1.17,340);
  await handWait(118);if(!live())return;
  const end=mid(mult);
  if(from?.offsetWidth&&!reduced()){
   if(charm&&charmTier(beat.charm)!==2)charmLaunch(handMs(360)/1000);
   await flight(mid(from),end,'frenzy',signed(beat.n),365,charm?46:-39)
  }else await handWait(145);
  if(!live())return;
  spark(...end,inks.frenzy,19,.88);hit(mult,1.2,303);
  if(charm&&!legendary(beat.charm))charmLand();scoreNotes('frenzy',beat.frenzy);
  title(signed(beat.n));
  if(beat.frenzy>=100)hud.querySelector('.operation').classList.add('long');
  put(mult.querySelector('b'),beat.frenzy,17);
  updateFormula(move,beat.frenzy);hit(board,1.09,240);pulseDrive(i,beat);
  // Multipliers have their own pass.
  await handWait(228)
 }
 if(plan.multipliers.length)return drivePass();
 if(!apply||!live())return;
 lower.textContent=plan.move+' Power × '+plan.frenzy+' Frenzy = '+forward(plan.move,plan.frenzy)+' m';
 hit(mult,1.13,345);hit(base,1.13,345);
 const goal=mid(output);
 await Promise.all([flight(mid(base),goal,'stars',move,380,20),flight(mid(mult),goal,'frenzy','×'+plan.frenzy,380,-18)]);
 if(!live())return;
 spark(...goal,'#ffdc51',27,1.2);output.classList.remove('charging');meter.display(move)
}
async function count(){
 await handWait(140);
 for(const key of keys){if(!live())return;await countPass(key)}
 if(!live())return;
 const bonus=plan.plans.at(-1)?.relay||0;
 if(bonus){
  const id=workId(99),source=equippedCharm(id)?.querySelector('.sigil'),origin=source?.offsetWidth?source:cards.at(-1);
  const end=mid(gauge.querySelectorAll('i')[charge%frenzyStep]);
  lower.textContent=pool[id][0]+' · +'+bonus+' segment'+(bonus===1?'':'s');
  hit(origin,1.15,275);
  if(!reduced())await flight(mid(origin),end,'frenzy','+'+bonus,350,43);
  if(!live())return;
  for(let n=0;n<bonus;n++){charge++;setGauge(charge%frenzyStep===0)}
  spark(...end,inks.frenzy,14,.75);legendary(id);await handWait(210);if(!live())return;setGauge()
 }
 await finishPass();if(!live())return;
 board.remove();delete panel.dataset.pass;
 for(const [k,p] of plan.plans.entries()){
  const c=shownCard(plan.cards[k],p);
  record(who(i)+' played '+names[c.s]+' '+c.name+' ('+signed(p.actual)+' Power). '+[...p.parts,playSummary(c,p),colorSummary(c,p)].join(' · '))
 }
}
async function regenerate(){
 if(!live())return;
 const gain='+'+(plan.regen+plan.rally)+' m';
 const source=plan.rally?(plan.regen?'Braking + Rally':'Rally'):'Regenerative Braking';
 const art=plan.regen?tileArt(workId(106)):powerIcon(ultimate,3).replace('class="powerIcon"','class="icon"');
 lower.textContent=source+' '+gain;
 const label=document.createElement('div');
 label.className='regenHit';
 label.innerHTML=art+'<span>'+source+'</span><b>'+gain+'</b>';
 hud.append(label);
 if(plan.regen&&!reduced()&&!assist.flash)await sendCharm({charm:workId(106),owner:0,destination:'distance'},regenAdd,id);
 if(!live())return;
 regenAdd.classList.add('lit');
 meter.display(plan.distance);
 hit(output,1.18,260);spark(...mid(output),'#64ffc5',19,.91);
 await handWait(600);
 label.remove()
}
function land(){
 hit(output,1.2,470);spark(...mid(output),'#ffcf40',27,1.3);
 if(!reduced()&&plan.frenzy>1&&move>0)units.forEach((el,k)=>el.animate([{translate:'0 0'},{translate:'0 -10px',filter:'brightness(1.55)',offset:.34},{translate:'0 0'}],{duration:handMs(440,155),delay:k*handMs(68,20)}))
}
// Keep the final score in view. Upgrades occupy the spent cards' space during travel.
async function showGains(){
 const streak=plan.streakRise,rows=plan.modGains||[];
 const still=reduced(),soft=still||assist.flash,clock=ms=>standardMs(ms,ms*.62);
 if(!streak&&!rows.length&&!plan.starGains&&!plan.traitsByRide)return;
 const stage=document.createElement('div');
 stage.className='modStage';stage.setAttribute('role','status');
 const pages=async list=>{
  while(list.length&&live()){
   stage.innerHTML=gainRows(list.splice(0,4));
   stage.classList.toggle('compact',stage.children.length<=2);
   for(const el of stage.children)pulseGain(el);
   await pacedPause(860+125*(stage.children.length-1),clock)
  }
 };
 if(streak&&live()){
  const {t,old,n,source,team}=streak;
  const linked=rows.filter(o=>[44,59].includes(pool[o.id].work));
  const title=typeName(t)+' streak';
  stage.innerHTML='<div class="treeRise"><div class="treeTop">'+tileArt(source)+
   '<strong>'+pool[source][0]+'</strong><div>'+team.map(c=>'<i style="--shade:'+colors[c.s]+'">'+starAnimal(c.animal)+'</i>').join('')+'</div></div>'+
   '<div class="treeLevels">'+powerIcon(upgrade(t,n),4)+'<span>'+title+'</span><em>Lv '+old+'</em><i>→</i><b>Lv '+(old+n)+'</b></div>'+
   '<div class="treeBonus"><b>+'+tenth(n*streakPower[t])+' Power</b> per match · Permanent</div></div>'+gainRows(linked);
  hud.append(stage);
  const target=stage.querySelector('.treeLevels b'),badge=stage.querySelector('.treeTop .sigil'),origin=equippedCharm(source);
  if(!still){
   stage.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:clock(150)});
   stage.querySelectorAll('.treeTop i').forEach((el,k)=>el.animate([{scale:.56,opacity:.1},{scale:1.1,opacity:1,offset:.68},{scale:1}],{duration:clock(220),delay:clock(65*k),fill:'backwards'}));
   if(origin&&!soft)animate(origin,'hit');
   for(const el of stage.querySelectorAll('.treeBonus,.modDelta,.treeLevels b'))el.style.opacity='0';
   await pacedPause(245,clock);if(!live())return;
   if(!soft)await charmFlight(badge.getBoundingClientRect(),target,'#e8a5ff',clock(260),id);
   if(!live())return;
   for(const el of stage.querySelectorAll('.treeBonus,.modDelta,.treeLevels b'))el.style.opacity='';
   popRank(target,clock(370));
   if(!soft)spark(...mid(target),'#ffe16a',18,.79)
  }
  for(const el of stage.querySelectorAll('.modDelta'))pulseGain(el);
  tone(523,.19,0,'sine',.052);tone(659,.2,.07,'sine',.05);tone(784,.28,.14,'sine',.048);
  await pacedPause(1430,clock);stage.remove();
  for(const row of linked)rows.splice(rows.indexOf(row),1)
 }
 if(!live())return;
 if(rows.length){hud.append(stage);await pages(rows);stage.remove()}
 for(const batch of plan.starGains||[])if(live())await showStarGain(batch);
 if(plan.traitsByRide&&live())await showChariotTraits(plan.traitsByRide)
}
async function showChariotTraits(grants){
 const still=reduced(),soft=still||assist.flash,clock=ms=>standardMs(ms,ms*.65);
 const banner=hud.querySelector('.stores,.patienceTitle'),row=hud.querySelector('.flightHand');
 banner.className='patienceTitle chariotTitle';
 banner.innerHTML=bus(mount.coat)+'<div><strong>CHARIOT</strong><span>'+grants.length+' new Imprint'+(grants.length===1?'':'s')+' on the bench</span></div>';
 row.className='flightHand traitAward';
 row.setAttribute('role','status');
 row.setAttribute('aria-label',grants.map(c=>c.name+' gained '+traitOf(c).name).join('. '));
 row.innerHTML=grants.map(c=>{
  const t=traitOf(c);
  return '<div class="flightUnit" style="--gift:'+t.ink+'">'+face(c)+'<b class="traitName">'+tripText(t.name)+'</b></div>'
 }).join('');
 const tiles=Array.from(row.children),stride=grants.length>3?48:80;
 if(!still){
  const horse=banner.querySelector('.coach'),box=horse.getBoundingClientRect();
  const awards=tiles.map((tile,i)=>{
   const gem=tile.querySelector('.printPrimary'),[x,y]=mid(gem);
   const dx=box.left+box.width*.8-x,dy=box.top+box.height*.38-y;
   const at=(k,h=0)=>(dx*k)+'px '+(dy*k-h)+'px';
   const delay=clock(100+i*stride),duration=clock(450);
   // The actual corner marker rides the arc. Echoes fade before the strike.
   const arc=[
    {translate:at(1),scale:.45,rotate:'-24deg',opacity:0},
    {translate:at(.79,box.height*.36),scale:1.24,rotate:'-9deg',opacity:1,offset:.25},
    {translate:at(.33,box.height*.46),scale:1.8,rotate:'13deg',opacity:1,offset:.64},
    {translate:at(0),scale:1,rotate:'0deg',opacity:1}
   ];
   if(!soft){
    for(let k=1;k<=3;k++){
     const tail=document.createElement('i');tail.className='traitTrail';
     Object.assign(tail.style,{left:gem.offsetLeft+'px',top:gem.offsetTop+'px',width:gem.offsetWidth+'px'});
      gem.parentElement.append(tail);
     tail.animate(arc.map((v,j)=>({...v,scale:v.scale*(1-k*.16),opacity:j===3?0:v.opacity*(.76-.12*k)})),{duration,delay:delay+clock(k*37),easing:'ease-in'})
    }
   }
   const flight=gem.animate(arc,{duration,delay,fill:'backwards',easing:'ease-in-out'});
   return {tile,gem,flight}
  });
  if(!soft)horse.animate([{translate:'-12% 0',opacity:.5},{translate:'7% -6%',opacity:1,offset:.7},{translate:'0 0'}],{duration:clock(300)});
  tone(415,.125,0,'triangle',.048);
  tone(625,.13,.062,'sine',.044);
  for(const [i,{tile,gem,flight}] of awards.entries()){
   await pacedPause(i?stride:550,clock);
   if(!live())return;
   flight.cancel();
   tile.classList.add('etched');
   if(!soft){
    const ink=tile.style.getPropertyValue('--gift');
    spark(...mid(gem),ink,15,.76);
    tile.animate([{scale:1},{scale:.93,offset:.2},{scale:1.055,offset:.56},{scale:1}],{duration:clock(305)});
    gem.animate([{scale:1.52},{scale:.92,offset:.72},{scale:1}],{duration:clock(275)});
    const shine=document.createElement('i');shine.className='traitSweep';
    gem.parentElement.append(shine);
    shine.animate([{clipPath:'inset(0 100% 100% 0)',opacity:.9},{clipPath:'inset(0 0% 0% 0)',opacity:0}],{duration:clock(405)})
   }
   tile.querySelector('.traitName').animate([{scale:.74,opacity:.1},{scale:1.12,opacity:1,offset:.66},{scale:1}],{duration:clock(245)});
   tone([700,880,1050,1175][Math.min(i,3)],.235,0,'sine',.054)
  }
 }
 row.classList.add('awarded');
 tone(1050,.31,still?0:.078,'sine',.045);
 await pacedPause(still?1120:980,clock)
}
// Replace the spent scoring cards with the exact deck copies that gained stars.
// The upgraded hand is underneath the tally and stays untouched by the reveal.
async function showStarGain({charm,imprint,changes}){
 if(!changes?.length||!live())return;
 const still=reduced(),soft=assist.flash||still;
 const clock=ms=>standardMs(ms,ms*.55);
 const banner=hud.querySelector('.stores,.patienceTitle'),row=hud.querySelector('.flightHand');
 row.classList.remove('upgraded');
 banner.className='patienceTitle';
 const title=imprint?imprint.name:pool[charm][0];
 const art=imprint?'<div class="icon sigil">'+markers.gem(imprint)+'</div>':tileArt(charm);
 const stars=changes.reduce((total,{before,after})=>total+after.base-before.base,0);
 const label=imprint&&changes.length>1?'+'+stars+'★ total':'+'+(changes[0].after.base-changes[0].before.base)+'★';
 banner.innerHTML=art+'<div><strong>'+title.toUpperCase()+'</strong><span>'+label+' · Permanent</span></div>';
 row.classList.add('patienceRow');
 row.innerHTML=changes.map(({before,after})=>
  '<div class="flightUnit">'+face(before)+'<div class="rankChange"><span>'+before.base+'</span><i>→</i><b>'+after.base+'★</b></div></div>'
 ).join('');
 row.setAttribute('role','status');
 row.setAttribute('aria-label',title+' upgraded '+changes.map(({before,after})=>after.name+' from '+before.base+' to '+after.base+' stars').join(', ')+' permanently.');
 const tiles=Array.from(row.children);
 if(!still){
  for(const el of [banner,row])el.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:clock(155),easing:'ease-out'});
  await pacedPause(145,clock);
  if(!live())return;
  const source=banner.querySelector('.sigil');
  const from=source.getBoundingClientRect(),ms=clock(290);
  if(!soft){hit(source,1.22,360);if(!imprint)animate(equippedCharm(charm)||source,'hit')}
  charmLaunch(ms/1000);
  await Promise.all(tiles.map(el=>charmFlight(from,el.querySelector('.rankStar'),'#ffda55',ms,id)));
  if(!live())return
 }
 row.classList.add('upgraded');
 for(const [k,el] of tiles.entries()){
  el.querySelector('.card').outerHTML=face(changes[k].after);
  const star=el.querySelector('.rankStar');
  if(!soft)spark(...mid(star),'#ffdb62',14,.72);
  if(!still){
   popRank(star,clock(420));
   el.querySelector('.rankChange b').animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:clock(200)});
  }
 }
 // One shared, rising chime even when the entire bench levels up.
 starChime();
 await pacedPause(still?980:760,clock)
}

function dispose(){
 if(roadCash.style.visibility==='visible'){
  roadCash.style.removeProperty('visibility');$('#courseHead').style.removeProperty('z-index')
 }
 resize.disconnect();window.removeEventListener('resize',fit);board.remove();canvas.remove();
 for(const el of pieces)el.remove();
 pieces.clear();
 if(panel.firstElementChild===hud){panel.hidden=true;panel.replaceChildren();panel.style.removeProperty('--overlap')}
}
return {count,land,dispose,meter,showGains,regenerate}
}


// Check the complete, uncapped score before the camera stops at the finish line.
function handCounter(i,id,panel,plan){
 const count=panel.querySelector('.total'),pressure=scorePressure();
 let fire;
 function display(meters,points=0){
  if(!i)pressure(meters,points);
  count.textContent=signed(meters);
  count.style.setProperty('--size',Math.min(7,39/(count.textContent.length+1))+'cqw');
  if(!fire&&meters>=routeSpan()&&plan.distance>=routeSpan()){
   panel.classList.add('onFire');
   fire=fullBurn(i,meters,id)
  }
  if(fire)fire.value.textContent=count.textContent+' m'
 }
 function finish(){
  display(plan.distance);
  if(fire)fire.finish();
  return !!fire
 }
 return {display,finish}
}
function ignitionSound(){
 if(muted||!window.AudioContext)return;
 tone(65,.95,0,'sine',.26);
 [196,294,392,494,587,784,988,1175,1568].forEach((n,k)=>tone(n,.4,.06*k,'triangle',.1));
 [130.8,261.6,329.6,392,523.25].forEach(n=>tone(n,1.25,.48,'triangle',.105));
 // A falling sub-bass and filtered noise give the fire a low roar.
 const t=audio.currentTime,g=audio.createGain(),sub=audio.createOscillator(),noise=audio.createBufferSource(),filter=audio.createBiquadFilter();
 const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*1.8),audio.sampleRate),samples=buf.getChannelData(0);
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
 sub.frequency.setValueAtTime(170,t);sub.frequency.exponentialRampToValueAtTime(37,t+.52);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.25,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+1.75);
 filter.frequency.setValueAtTime(180,t);filter.frequency.exponentialRampToValueAtTime(3200,t+.35);filter.frequency.exponentialRampToValueAtTime(160,t+1.7);
 noise.buffer=buf;noise.connect(filter);filter.connect(g);sub.connect(g);g.connect(fxBus);
 noise.start(t);sub.start(t);sub.stop(t+1.8)
}
function fullBurn(i,meters,id){
 const box=document.createElement('div');
 box.className='fullBurn';
 box.innerHTML='<canvas width="180" height="102"></canvas><div class="fireScore"><small>'+(i?room.build.name:'YOU')+' · FULL TRACK STREAK</small>'+px('BLAZE!',true)+'<b>+'+meters+' m</b></div>';
 $('#track').append(box);
 const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d');
 const start=routeTime(),duration=reduced()?850:standardMs(2450,1380);
 let end=Infinity,last=0;
 const value=box.querySelector('.fireScore b');
 ignitionSound();record(who(i)+' · BLAZE! '+meters+(room.endless?' m on the endless road':' m on a '+finishSpace+' m track'));
 const heat=new Float32Array(180*104);
 const palette=['#ff331000','#f50d0914','#ff2b1940','#ff351c88','#ee2810ce','#ff4a00','#ff810d','#ffd033','#fff697','#fffde0'];
 // Upload the fire as one pixel buffer instead of thousands of canvas calls.
 const fireImage=ctx.createImageData(180,102),pixels=new Uint32Array(fireImage.data.buffer);
 const rgba=new Uint32Array(Uint8Array.from(palette.flatMap(col=>
  (col.length===7?col+'ff':col).slice(1).match(/../g).map(hex=>parseInt(hex,16)))).buffer);
 const cooling=new Float32Array(180);
 const staticMode=reduced();
 function burn(now){
 if(id!==epoch||!box.isConnected){box.remove();return}
 if(now>=end){box.remove();return}
 if(now-last<30){routeFrame(burn);return}
 last=now;
 const age=(now-start)/duration;
 box.style.opacity=Math.min(1,(end-now)/400);
 if(now-start>850/handPace&&end===Infinity)box.classList.add('stillScoring');
 if(!staticMode){
 for(let x=0;x<180;x++){
  cooling[x]=.32+.17*Math.sin(x*.23+age*20);
  heat[102*180+x]=heat[103*180+x]=7+Math.random()*6
 }
 for(let y=0;y<102;y++)for(let x=0;x<180;x++){
 const j=y*180+x,k=j+180+(Math.random()*3|0)-1;
 const h=heat[j]=Math.max(0,(heat[k]+heat[k+1]+heat[k-1]+heat[j+360])*.25-Math.random()*cooling[x]);
 pixels[j]=h>1?rgba[Math.min(9,h|0)]:0
 }
 ctx.putImageData(fireImage,0,0);
 for(let j=0;j<74;j++){
 ctx.fillStyle=j%2?'#fff085':'#ff9431';
 ctx.fillRect((j*83+Math.sin(age*12+j)*4+5)%180,102-(age*135+j*23)%102,1,2)
 }
 }
 routeFrame(burn)
 }
 routeFrame(burn);
 return {value,finish(){
  box.classList.remove('stillScoring');
  end=routeTime()+duration
 }}
}
async function playHand(i,id){
 const snapshots=[],plan=projectHand(i,playCards(sides[i]),snapshots),panel=$('#scoring');
 if(!i)rollTickets(plan);
 hideTip();panel.className='';panel.dataset.earned='0';
 showFormula(0,1);nextMotif(i);startDrive(i,plan);
 const tally=createFlightTally(i,id,panel,plan,snapshots),meter=tally.meter;
 try{
 await tally.count();if(id!==epoch)return;
 const setback=pos[1-i]-plan.positions[1-i];
 if(!plan.multipliers.length&&plan.frenzy>1&&plan.move>0&&!reduced()&&!fast){
  const start=routeTime();
  await new Promise(resolve=>{
   function finishCount(now){
    if(id!==epoch)return resolve();
    const t=Math.min(1,Math.max(0,(now-start)/handMs(360)));
    meter.display(Math.round(plan.move+(plan.distance-plan.regen-plan.rally-plan.move)*(1-(1-t)**2)));
    if(t<1)routeFrame(finishCount);else resolve()
   }
   routeFrame(finishCount)
  });
  if(id!==epoch)return
 }
 if(plan.regen||plan.rally){
  meter.display(plan.distance-plan.regen-plan.rally);
  await tally.regenerate();
  if(id!==epoch)return
 }
 showFormula(plan.move,plan.frenzy,true,null,plan.regen,plan.rally);
 meter.display(plan.distance);tally.land();
 if(plan.frenzy>1&&plan.move>0){
  await finishFrenzy(panel,plan);
  if(id!==epoch)return
 }
 const blaze=meter.finish();takeOff(i,plan,blaze);
 if(!blaze)scoreNotes('win');
 await travelWait(blaze?(fast?2500:1650):540);if(id!==epoch)return;
 $('#drive').hidden=true;$('#drive').replaceChildren();
 let gained;
 handGains=new Map();
 try{
  if(!i&&work(35)&&sides[0].held.size&&benchModKeys.some(ownsStyle))legendary(workId(35));
  gained=commitHand(i,plan);
  plan.modGains=[...handGains.values()]
 }finally{handGains=null}
 renderEffects(activeEffects(sides));
 $('#message').innerHTML='<b>'+signed(plan.distance)+' m'+(setback?' · '+(i?'You lose ':'Threat loses ')+setback+' m':'')+'</b>'+(i?'<span>Threat hand complete</span>':gained?'<span>+'+gained+' redraw'+(gained===1?'':'s')+'</span>':'');
 controls();
 if(!i&&gained)animate($('#leftover'),'gained');
 if(Math.abs(plan.distance)>=gateEvery)animate($('#track'),'rumble');
 const travel=blaze?(fast?1700:890):Math.min(1250,620+Math.max(Math.abs(plan.move),setback)*trackView.scale*10);
 await Promise.all([travelWait(travel),tally.showGains()]);if(id!==epoch)return;
 }finally{tally.dispose()}
}
// Pile views never expose the upcoming draw order or mutate the shuffled deck.
