function handCard(c,k,ready,p,played,order){
 if(order<0&&c.installing){
  const badge='<b class="ruleStamp curse">99%</b>';
  return '<button class="pickCard kept installing" data-card="'+k+'" aria-pressed="false" aria-label="Windows Update · '+cardTitle(c)+' · held at 99%. Six stars next hand. Redraw to cancel." '+(ready?'':'disabled')+'><span class="playIndex">–</span>'+face(c,null,badge)+'<div class="prediction"><b>HELD</b><em class="benchStars">6★</em></div></button>'
 }
 c=order<0?heldThreatCard(c):p?.threatCard||c;
 const threatTag=threatBadge(c,p);
 if(order<0){
  const growing=ownsStyle('patience')&&ready&&handPreview.cards.length>0;
  const note=growing?'<em class="benchStars">+'+C.patience+'★</em>':'';
  return '<button class="pickCard kept" data-card="'+k+'"'+' aria-pressed="false" aria-label="Held · '+cardTitle(c)+(growing?' · Trickle Charger permanently adds '+C.patience+' stars after play':'')+'. Tap to include." '+(ready?'':'disabled')+'><span class="playIndex">–</span>'+face(c,null,threatTag)+'<div class="prediction"><b>HELD</b>'+note+'</div></button>'
 }
 const mark=p.events.findLast(e=>e.boss);
 const stamp=mark&&(mark.bad||mark.value.startsWith('×'))?'<b class="ruleStamp '+(mark.bad?'curse':'gift')+'">'+(mark.bad?'! ':'✦ ')+(mark.value==='×0'?'ZERO':mark.value==='Reverse'?'REVERSE':mark.value)+'</b>':'';
 const kind=streakClass(p);
 const tags=matchTags(p);
 return '<button class="pickCard '+kind+(played?' resolved':'')+'" style="--paint:'+light[p.shade]+'" data-card="'+k+'"'+' aria-label="Card '+(k+1)+' · '+cardTitle(c,p)+(mark?' · '+mark.label+' '+mark.value:'')+'"'+' aria-pressed="'+(order>=0)+'" '+(ready?'':'disabled')+'>'+(played?'<span class="playIndex">✓</span>':'') +face(c,p,stamp+threatTag)+'<div class="prediction"><b style="--chars:'+(signed(p.actual).length+4.4)+'" class="'+(p.actual<0?'red':'')+'">'+signed(p.actual)+'<span class="powerUnit"> Power</span></b>'+tags+'</div><small>'+(!c.trait&&isBasic(c)?'':playSummary(c,p))+'</small></button>'
}
// Keep preview, score animation and chase on the same whole meter, including half-meter ties.
function forward(move,frenzy){
 if(move<=0)return move;
 const distance=move*frenzy;
 return Math.round(distance+Math.min(1e-8,Number.EPSILON*distance))
}
function regenChip(regen,rally){
 const value=regen+rally;
 if(!value)return '';
 const rows=[];
 if(regen)rows.push(['Regenerative Braking','+'+regen+' Movement','Regenerative Braking adds '+regen+' m from redraws.','#6fffc8']);
 if(rally)rows.push(['Rally','+'+rally+' Movement','Rally adds '+rally+' m after Frenzy.','#6fffc8']);
 const hint=rows.map(r=>r[2]).join(' ');
 const fx=encodeURIComponent(JSON.stringify(rows));
 return '<span class="regenChip" tabindex="0" data-fx="'+fx+'" aria-label="'+hint+'"><b>+'+value+'</b></span>'
}
function showFormula(move,frenzy,final=false,plan=null,regen=plan?.regen||0,rally=plan?.rally||0){
 if(tipAnchor?.closest('#message'))hideTip();
 const box=$('#message');
 const totalDistance=forward(move,frenzy)+regen+rally;
 box.innerHTML='<div class="equation"><span class="moveChip">Power <b id="moveCount"></b></span><i>×</i><span class="frenzyChip">Frenzy <b id="frenzyCount"></b></span>'+regenChip(regen,rally)+(final?'<i class="equals">=</i><b class="result" aria-label="'+signed(totalDistance)+' Movement">'+signed(totalDistance)+'<small> m</small></b>':'')+'</div>';
 updateFormula(move,frenzy);
 if(!plan||plan.frenzy===1)return;
 const eq=box.querySelector('.equation'),chip=eq.querySelector('.frenzyChip');
 const sources=new Map();
 for(const p of plan.plans)for(const b of p.events){
  if(b.kind==='frenzy'&&b.op==='+')sources.set(b.label,tenth((sources.get(b.label)||0)+b.n))
 }
 const additions=['Base 1',...Array.from(sources,([name,n])=>name+' '+signed(n))].join(' · ');
 const total=plan.factor===1?plan.frenzy+' Frenzy':plan.subtotal+' × '+plan.factor+' = '+plan.frenzy;
 const rows=[['Frenzy',total,additions,'#ffaf68']];
 for(const b of plan.multipliers)rows.push(['Overdrive ×'+b.n,b.label,b.detail+' '+b.beforeFrenzy+' Frenzy → '+b.frenzy+'.','#d393ff']);
 chip.dataset.fx=encodeURIComponent(JSON.stringify(rows));
 chip.tabIndex=0;
 chip.setAttribute('aria-label',total+'. '+additions);
 eq.removeAttribute('title');
 if(plan.factor===1)return;
 const counter=$('#frenzyCount'),badge=document.createElement('em');
 counter.textContent=plan.subtotal;
 badge.className='odTag';badge.innerHTML='<i aria-hidden="true"></i>×'+plan.factor;
 chip.setAttribute('aria-label',plan.subtotal+' Frenzy, Overdrive ×'+plan.factor+' gives '+plan.frenzy+' Frenzy. '+additions);
 chip.append(badge);
 if(eq.scrollWidth>box.clientWidth)eq.classList.add('large');
 if(eq.scrollWidth>box.clientWidth)eq.classList.add('huge')
}
// Refit long scores when a hand changes or the phone rotates.
function fitReadout(){
 const eq=$('#controls[data-survival] #message .equation');
 if(!eq)return;
 const width=eq.parentElement.clientWidth;
 if(!width)return;
 eq.style.removeProperty('font-size');
 if(eq.scrollWidth>width){
  const ratio=width/eq.scrollWidth;
  eq.style.fontSize=(parseFloat(getComputedStyle(eq).fontSize)*ratio*.975)+'px'
 }
}
new ResizeObserver(fitReadout).observe($('#handReadout'));
function updateFormula(move,frenzy){
 const eq=$('#message .equation');
 if(!eq)return;
 const moveBox=$('#moveCount'),fireBox=$('#frenzyCount');
 if(moveBox.textContent!==String(move))moveBox.textContent=move;
 if(fireBox.textContent!==String(frenzy))fireBox.textContent=frenzy;
 const setback=move<=0&&frenzy>1;
 eq.classList.toggle('dormant',setback);eq.classList.toggle('negativeMove',move<0&&!!eq.querySelector('.result'));
 eq.classList.toggle('hot',frenzy>1&&!setback);
 eq.classList.toggle('huge',String(move).length+String(frenzy).length+String(forward(move,frenzy)).length>15);
 eq.classList.toggle('large',String(move).length+String(frenzy).length+String(forward(move,frenzy)).length>10);
 eq.title=setback?'Frenzy only multiplies forward travel.':'Power × Frenzy = Movement (m). '+(riding('Party')?'Switch colors and match families':'Match color and family')+' for Power. Match animals for Echoes.'
}
async function finishFrenzy(panel,plan){
 const d=$('#drive'),equation=$('#message .equation');
 const splash=document.createElement('div');
 splash.className='frenzyFinish';
 splash.innerHTML='<div><small>'+plan.move+' POWER &nbsp;×&nbsp; '+plan.frenzy+' FRENZY'+(plan.regen?' + '+plan.regen+' m':'')+(plan.rally?' + '+plan.rally+' m Rally':'')+'</small><b>'+signed(plan.distance)+' m</b></div>';
 d.append(splash);
 if(!reduced()){
  const ms=handMs(650,230);
  splash.animate([{opacity:.1,transform:'scale(.7)'},{opacity:1,transform:'scale(1.08)',offset:.24},{transform:'scale(1)',opacity:1,offset:.8},{opacity:0,transform:'scale(1.14)'}],{duration:ms});
  for(const [el,x] of [[equation.querySelector('.moveChip'),12],[equation.querySelector('.frenzyChip'),-12]]){
   el.animate([{transform:'none'},{transform:'translateX('+x+'%) scale(1.14)',filter:'brightness(1.5)',offset:.32},{transform:'none'}],{duration:ms*.74})
  }
  sparks(splash.firstChild);animate(panel,'herdRush')
 }
 scoreNotes('lift');
 await handWait(645);splash.remove()
}

// Soft fireworks: a rising rush of air, a round pop, then scattered crackles.
// Cache a few variations so a chain doesn't repeat the exact same burst.
let charmAir,lastCharmHit=-Infinity,charmBurstIndex=0;
const charmBursts=[];
function charmLaunch(seconds){
 if(muted||!window.AudioContext)return;
 unlockAudio();
 if(!charmAir){
  charmAir=audio.createBuffer(1,Math.ceil(audio.sampleRate*.5),audio.sampleRate);
  const sample=charmAir.getChannelData(0);
  for(let j=0;j<sample.length;j++)sample[j]=Math.random()*2-1
 }
 const now=audio.currentTime,end=now+seconds;
 const air=audio.createBufferSource(),filter=audio.createBiquadFilter(),wind=audio.createGain();
 air.buffer=charmAir;filter.type='bandpass';filter.Q.value=1.1;
 filter.frequency.setValueAtTime(290,now);
 filter.frequency.exponentialRampToValueAtTime(1420,now+seconds*.78);
 filter.frequency.exponentialRampToValueAtTime(980,end);
 wind.gain.setValueAtTime(0,now);
 wind.gain.linearRampToValueAtTime(now-lastCharmHit<.35?.084:.14,now+seconds*.48);
 wind.gain.exponentialRampToValueAtTime(.001,end);
 air.connect(filter).connect(wind).connect(fxBus);air.start(now);air.stop(end)
}
function makeCharmBurst(ctx,variant){
 const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(rate*.46),rate);
 const samples=buffer.getChannelData(0),tau=Math.PI*2;
 let low=0,mid=0,phase=0;
 for(let i=0;i<samples.length;i++){
  const t=i/rate,noise=Math.random()*2-1;
  low+=Math.min(1,2400/rate)*(noise-low);
  mid+=Math.min(1,9300/rate)*(noise-mid);
  phase+=tau*(98+variant*7+195*Math.exp(-t*85))/rate;
  const body=.116*Math.sin(phase)*Math.exp(-t*25);
  const snap=(mid-low)*.24*Math.exp(-t*66);
  const rumble=low*.25*Math.exp(-t*10);
  samples[i]=Math.min(1,t*900)*(body+snap+rumble)
 }
 for(let j=0;j<13;j++){
  const time=.04+(j+Math.random()*.85)*.026,first=Math.floor(time*rate);
  const gain=(.067+Math.random()*.09)*Math.exp(-time*4.8);
  const decay=.004+Math.random()*.009;
  let soft=0,deep=0;
  for(let i=first;i<Math.min(samples.length,first+decay*6*rate);i++){
   const t=(i-first)/rate;
   soft+=Math.min(1,14800/rate)*(Math.random()*2-1-soft);
   deep+=Math.min(1,3800/rate)*(soft-deep);
   samples[i]+=(soft-deep)*gain*Math.min(1,t*2600)*Math.exp(-t/decay)
  }
 }
 return buffer
}
function charmLand(){
 if(muted||!window.AudioContext)return;
 unlockAudio();
 const now=audio.currentTime,k=charmBurstIndex++%3;
 const pop=audio.createBufferSource(),volume=audio.createGain();
 pop.buffer=charmBursts[k]??=makeCharmBurst(audio,k);
 pop.playbackRate.value=fast?1.17:1;
 volume.gain.value=now-lastCharmHit<.72?.65:1;
 lastCharmHit=now;
 pop.connect(volume).connect(fxBus);pop.start()
}
// Draw only the rectangle swept by the charm. A tapered ribbon and two
// thin wakes follow the same curve, then drain into the card after impact.
function charmFlight(from,anchor,color,ms,id){
 const target=anchor.getBoundingClientRect(),x=from.left+from.width/2,y=from.top+from.height/2;
 let dx=target.left+target.width/2-x,dy=target.top+target.height/2-y;
 const length=Math.max(1,Math.hypot(dx,dy)),nx=dy/length,ny=-dx/length;
 const size=Math.min(1.35,Math.max(.8,target.width/71));
 const bend=Math.min(length*.29,148)*(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):x<innerWidth/2?1:-1);
 const pad=Math.abs(bend)+62*size,left=Math.min(x,x+dx)-pad,top=Math.min(y,y+dy)-pad;
 const w=Math.ceil(Math.abs(dx)+2*pad),h=Math.ceil(Math.abs(dy)+2*pad);
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
 if(!ctx)return Promise.resolve();
 const scale=fxScale();
 layer.width=Math.ceil(w*scale);layer.height=Math.ceil(h*scale);
 layer.className='charmBolt';layer.setAttribute('aria-hidden','true');
 layer.style.cssText='left:'+left+'px;top:'+top+'px;width:'+w+'px;height:'+h+'px';
 ctx.scale(scale,scale);document.body.append(layer);
 const point=(t,offset=0)=>{
  const arc=4*t*(1-t)*bend+offset;
  return [x-left+dx*t+nx*arc,y-top+dy*t+ny*arc]
 };
 function spark(a,b,r,angle){
  ctx.save();ctx.translate(a,b);ctx.rotate(angle);
  ctx.beginPath();
  for(let j=0;j<8;j++){
   const d=j%2?r*.23:r;
   ctx.lineTo(Math.cos(j*Math.PI/4)*d,Math.sin(j*Math.PI/4)*d)
  }
  ctx.closePath();ctx.fill();ctx.restore()
 }
 const start=routeTime();
 return new Promise(resolve=>{
  let arrived=false;
  function frame(now){
   const age=Math.max(0,(now-start)/ms);
   if(epoch!==id||!anchor.isConnected||!layer.isConnected){layer.remove();resolve();return}
   // Counters can move while the previous score pulse settles.
   if(!arrived){
    const box=anchor.getBoundingClientRect();
    if(box.width&&box.height){dx=box.left+box.width/2-x;dy=box.top+box.height/2-y}
   }
   const t=Math.min(1,age),head=.72*t+.28*t*t;
   const tail=Math.max(0,Math.min(1,(age-.62)/.93));
   if(tail>=1&&arrived){layer.remove();return}
   const fade=1-Math.min(1,Math.max(0,age-1)/.55);
   ctx.clearRect(0,0,w,h);
   function ribbon(width,offset,ink,alpha){
    ctx.fillStyle=ink;ctx.globalAlpha=alpha*fade;ctx.beginPath();
    for(const sign of [1,-1])for(let j=0;j<=32;j++){
     const k=sign>0?j/32:1-j/32,u=tail+(head-tail)*k;
     const spread=size*(offset*Math.sin(Math.PI*k)+sign*width*k**1.45);
     ctx.lineTo(...point(u,spread))
    }
    ctx.closePath();ctx.fill()
   }
   ribbon(23,0,color,.12);ribbon(14,0,color,.32);
   ribbon(8,0,color,1);ribbon(3.3,0,'#fffde8',1);
   ribbon(2,12,color,.98);ribbon(1.6,-10,'#fffee1',.78);
   for(let j=1;j<=24;j++){
    const u=j/25,lag=head-u;
    if(lag<0||u<tail)continue;
    const p=point(u,Math.sin(j*32.5)*(6+45*lag)*size);
    ctx.globalAlpha=fade*(1-lag);ctx.fillStyle=j%3?color:'#ffffda';
    const r=(2+j%4)*size;
    if(j%4===0)spark(...p,r*1.6,age+j);
    else ctx.fillRect(p[0]-r/2,p[1]-r/2,r,r)
   }
   const [a,b]=point(head),radius=size*(t===1?45:29);
   const halo=ctx.createRadialGradient(a,b,0,a,b,radius);
   halo.addColorStop(0,'#ffffed');halo.addColorStop(.3,color);halo.addColorStop(1,'transparent');
   ctx.globalAlpha=fade;ctx.fillStyle=halo;ctx.fillRect(a-radius,b-radius,2*radius,2*radius);
   ctx.fillStyle='#fffff1';spark(a,b,radius*.81,t*1.65);
   spark(a,b,radius*.47,t*1.65+.785);
   if(t===1&&!arrived){arrived=true;resolve()}
   routeFrame(frame)
  }
  routeFrame(frame)
 })
}
// Choose the visible recipient when a beat plays, after the current card,
// streaks and counters have rendered. Preview data never stores DOM nodes.
function charmRecipient(beat,card){
 const destination=beat.kind==='frenzy'?'frenzy':beat.destination;
 switch(destination){
  case 'frenzy':return $('#tallyHud .mult');
  case 'move':return $('#tallyHud .move');
  case 'color':case 'type':return $('#tallyHud [data-bank='+destination+']');
  case 'herd':case 'echo':return $('#tallyHud [data-bank=echo]')||card;
  case 'threat':return $('#enemy .bossMark')||$('#enemy');
  case 'cash':return $('#cash').offsetWidth?$('#cash'):$('#drive .coinReward');
  case 'redraw':return $('#leftover');
  default:return card
 }
}
async function sendCharm(beat,card,id,quiet=false){
 const recipient=charmRecipient(beat,card);
 if(!recipient||!recipient.offsetWidth)return;
 const anchor=recipient.querySelector('.gain,.opbox b')||recipient;
 const rival=beat.owner===1;
 const source=rival?$('#enemy'):equippedCharm(beat.charm);
 if(!source)return;
 const from=source.querySelector('.sigil')||source;
 const color=getComputedStyle(from).getPropertyValue('--gem').trim()||tints[charmTier(beat.charm)];
 const a=from.getBoundingClientRect();
 if(!quiet){animate(source,'hit');sparks(from)}
 const signature=!rival&&charmTier(beat.charm)===2;
 if(reduced()||!a.width){if(!quiet&&!legendary(beat.charm))charmLand();return}
 const clock=beat.destination==='redraw'?standardMs:handMs;
 const duration=clock(390,166);
 if(!quiet&&!signature)charmLaunch(duration/1000);
 await charmFlight(a,anchor,color,duration,id);
 if(id!==epoch||!recipient.isConnected)return;
 if(!quiet&&(!signature||!legendary(beat.charm)))charmLand();
 if(recipient===card)animate(card,'hit');
 else if(beat.kind!=='frenzy')recipient.animate([
  {scale:1},{scale:1.13,filter:'brightness(1.65)',offset:.32},{scale:1}
 ],{duration:clock(310,145),easing:'ease-out'});
 // Keep rings and particles out of counter text and the streak pip grids.
 const box=recipient.getBoundingClientRect(),ring=document.createElement('i');
 ring.className='charmImpact';ring.setAttribute('aria-hidden','true');
 Object.assign(ring.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
 ring.style.setProperty('--beam',color);
 document.body.append(ring);sparks(ring);
 ring.animate([{opacity:1,transform:'scale(.84)'},{opacity:0,transform:'scale(1.24)'}],{duration:clock(365,170),easing:'ease-out'}).onfinish=()=>ring.remove()
}

// Score every trigger. Group only the animated counters for long chains, including
// each Echo's secondary effects. Keep the first two and final hits distinct.
function echoPlayback(p){
 if(p.echoes<4)return p.events;
 const hits=p.events.slice(p.echoStart,p.echoEnd);
 const offsets=[];
 hits.forEach((e,j)=>{if(e.kind==='echo')offsets.push(j)});
 offsets.push(hits.length);
 const sequence=p.events.slice(0,p.echoStart);
 const stride=Math.ceil((p.echoes-3)/6);
 for(let from=0;from<p.echoes;){
  const to=from<2||from===p.echoes-1?from+1:Math.min(p.echoes-1,from+stride);
  const first=hits[offsets[from]],total=hits[offsets[to]-1].total;
  const gain=total-sequence.at(-1).total;
  const label='Echo '+(to===from+1?to:(from+1)+'–'+to)+' / '+p.echoes;
  sequence.push({...first,total,repeat:to,label,value:signed(gain)+' Power',rapid:true,delay:Math.max(80,Math.round(350/(1+from*.6)))});
  from=to
 }
 return sequence.concat(p.events.slice(p.echoEnd))
}

// Read-only playback of the original left-to-right projection. Compute each
// event's change BEFORE regrouping. Echo totals already include match bonuses.
function scorePasses(plan){
 const groups={stars:[],color:[],type:[],echo:[],frenzy:[]};
 for(const [k,p] of plan.plans.entries()){
  let previous=0,echoing=false;
  const entries=[];
  for(const [j,beat] of echoPlayback(p).entries()){
   if(beat.kind==='frenzy'){groups.frenzy.push({k,beat});continue}
   if(beat.kind==='echo')echoing=true;
   let pass='stars';
   if(echoing||beat.destination==='herd'||beat.destination==='echo')pass='echo';
   else if(beat.kind==='color'||beat.destination==='color')pass='color';
   else if(beat.kind==='type'||beat.destination==='type')pass='type';
   const entry={k,beat,species:!!p.herdRun,star:j===0,delta:beat.total-previous,pass};
   previous=beat.total;entries.push(entry)
  }
  let raw=0,shown=0;
  // Settle rounding, reversals, boss adjustments and the zero floor per card.
  // Never move a penalty onto another card or replay a paid trigger.
  const ordered=['stars','color','type','echo'].flatMap(key=>entries.filter(e=>e.pass===key));
  for(const e of ordered){
   raw+=e.delta;
   const n=Math.max(0,Math.round(raw));
   const next=e===ordered.at(-1)?p.actual:p.blocked?0:p.reverse?Math.max(p.actual,-n):n;
   e.delta=next-shown;e.total=shown=next;
   groups[e.pass].push(e)
  }
 }
 // All stars light in hand order before any other modifiers.
 groups.stars.sort((a,b)=>Number(b.star)-Number(a.star));
 // Multipliers play separately after the last additive beat.
 return groups
}
