function dissolveUniverse(v,id){
 const calm=reduced(),quiet=calm||assist.flash,track=$('#course'),coach=v.horses[0].querySelector('.coach');
 const ride=document.createElement('canvas');ride.width=coach.width;ride.height=coach.height;
 ride.getContext('2d').drawImage(coach,0,0);
 const e=trip.endlessRoad,dist=tripNum(e.distance),best=e.distance>e.best;
 const layer=document.createElement('div');
 layer.className='universeFade';
 layer.innerHTML='<canvas aria-hidden="true"></canvas><section role="status" aria-label="You outran the universe for '+dist+' meters. Region '+e.region+'."><div>YOU OUTRAN THE</div><h2>'+px('UNIVERSE',true)+'</h2><div class="voidFor">FOR</div><strong>'+dist+'<small> m</small></strong><b>REGION '+e.region+(best?' &nbsp;✦&nbsp; NEW RECORD':'')+'</b></section>';
 document.body.append(layer);
 const canvas=layer.querySelector('canvas'),ctx=canvas.getContext('2d'),title=layer.querySelector('section');
 const crop=document.createElement('canvas'),front=crop.getContext('2d'),cardDust=[],bits=[];
 const rand=i=>{const f=Math.sin(123.77*i+4.1)*22591.495;return f-Math.floor(f)};
 const unit=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=unit(x);return x*x*(3-2*x)};
 const hues=['#ffffff','#81fff2','#a387fa','#ffca79','#cdc6ff'];
 let W,H,scale,r,x,y,bw,bh,base,ready=false,skipped=false;
 function box(node){
  const b=node.getBoundingClientRect();
  return {x:(b.left-base.left)*scale,y:(b.top-base.top)*scale,w:b.width*scale,h:b.height*scale}
 }
 function measure(){
  base=canvas.getBoundingClientRect();
  scale=Math.min(1,Math.sqrt(460000/Math.max(1,base.width*base.height)));
  W=canvas.width=Math.max(1,Math.ceil(base.width*scale));H=canvas.height=Math.max(1,Math.ceil(base.height*scale));
  ctx.imageSmoothingEnabled=false;
  r=box(track);
  const c=box(coach);x=c.x+c.w*.5;y=c.y+c.h*.5;bw=c.w;bh=c.h;
  crop.width=370;crop.height=Math.min(1200,Math.round(370*r.h/Math.max(1,r.w)));
  if(calm)return;
  cardDust.length=bits.length=0;
  // Read each animal card's own SVG so the departing flecks match the hand.
  all('#hand .pickCard .card').forEach((card,i)=>{
   const b=box(card),svg=card.querySelector('svg'),img=new Image(),ink=getComputedStyle(card).getPropertyValue('--s').trim()||hues[i%5];
   const block={b,ink,at:480+64*i,pixels:[]};cardDust.push(block);
   if(!svg)return;
   img.onload=()=>{
    const s=document.createElement('canvas');s.width=14;s.height=20;
    const p=s.getContext('2d');p.imageSmoothingEnabled=false;
    try{
     p.drawImage(img,0,0,14,20);
     const a=p.getImageData(0,0,14,20).data;
     for(let k=0;k<a.length;k+=4)block.pixels.push('rgb('+a[k]+','+a[k+1]+','+a[k+2]+')')
    }catch{}
   };
   const copy=svg.cloneNode(true);copy.setAttribute('width',80);copy.setAttribute('height',112);copy.setAttribute('color',ink);
   copy.querySelector('.suitWord')?.remove();
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy))
  });
  // An expanding, irregular tile front crosses both sidebars and the backdrop.
  const size=Math.max(4,Math.round(Math.sqrt(W*H/12500)));
  const far=Math.hypot(Math.max(W-x,x),Math.max(H-y,y));
  for(let j=0;j<H;j+=size)for(let i=0;i<W;i+=size){
   const a=i*13+j*57,D=Math.hypot(i-x,j-y)/far;
   const crack=Math.sin(j*.07+i*.02)*.038+Math.sin(i*.09-j*.04)*.035;
   const t=1040+Math.min(1100,Math.max(0,(D+crack)*960+rand(a)*196));
   bits.push({i,j,t,size,seed:rand(a+1),tone:hues[Math.floor(rand(a+2)*hues.length)]})
  }
 }
 measure();
 const resize=()=>{if(layer.isConnected)measure()};
 window.addEventListener('resize',resize);
 layer.onclick=()=>{if(ready)skipped=true};
 const onKey=evt=>{if(ready&&['Enter','Space','Escape'].includes(evt.code)){evt.preventDefault();skipped=true}};
 document.addEventListener('keydown',onKey,true);
 track.classList.add('engulfed');$('#waveTitle').hidden=true;v.swallow=.001;
 if(!calm)coach.style.opacity='0';
 $('#message').textContent='Entropy';$('#survival').dataset.state='caught';$('#survival').textContent='Caught!';
 entropyDissolveSound();
 function cards(ms){
  for(const card of cardDust){
   if(ms<card.at)continue;
   const {b,at,pixels,ink}=card,w=b.w/14,h=b.h/20;
   for(let k=0;k<280;k++){
    const a=k%14,d=Math.floor(k/14),q=unit((ms-at-d*15-115*rand(k+at))/640);
    if(!q)continue;
    const X=b.x+w*a,Y=b.y+h*d;
    ctx.fillStyle='#04030d';ctx.fillRect(Math.floor(X),Math.floor(Y),Math.ceil(w)+1,Math.ceil(h)+1);
    if(q>=1)continue;
    const lit=q<.11&&!quiet;
    ctx.fillStyle=lit?'#9bfffb':pixels[k]||((k%3)?ink:'#fff5e4');
    const arc=Math.sin(Math.PI*q),z=ease(q)*.62;
    const tx=X+(x-X)*z+arc*b.w*(rand(k)-.5)*1.28,ty=Y+(y-Y)*z-arc*(.33+rand(k+5))*b.h;
    ctx.fillRect(Math.round(tx),Math.round(ty),Math.ceil(w*(1-q)),Math.ceil(h*(1-q)))
   }
  }
 }
 function draw(ms){
  ctx.clearRect(0,0,W,H);
  if(!calm&&ms<2300){
   front.clearRect(0,0,crop.width,crop.height);
   const k=370/r.w;
   drawFinale(front,entropyHazard,v.finaleArt,ride,unit(ms/1750),(x-r.x)*k,(y-r.y)*k,bw*k,bh*k,'#8d6dfd');
   ctx.drawImage(crop,r.x,r.y,r.w,r.h);
   cards(ms);
   if(ms>1040){
    ctx.fillStyle='#010107';
    for(const b of bits)if(ms>=b.t)ctx.fillRect(b.i,b.j,b.size,b.size);
    for(const b of bits){
     const q=(ms-b.t)/340;
     if(q<0||q>1||b.seed<.75)continue;
     const z=Math.max(1,Math.round(b.size*(1-q)*.72));
     ctx.fillStyle=b.tone;ctx.globalAlpha=(1-q)*(quiet?.32:.85);
     ctx.fillRect(Math.round(b.i+(x-b.i)*q*q*.23),Math.round(b.j-22*q*b.seed+(y-b.j)*q*.2),z,z)
    }
   }
  }
  ctx.fillStyle='#000';ctx.globalAlpha=calm?ease(ms/880):ease((ms-1740)/550);ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=1;
 }
 const start=routeTime(),reveal=calm?1080:2480;
 return new Promise(resolve=>{
  let last=-1000,revealed=false;
  function done(){
   window.removeEventListener('resize',resize);document.removeEventListener('keydown',onKey,true);
   layer.remove();resolve()
  }
  function frame(now){
   if(epoch!==id||v!==trackView)return done();
   const ms=now-start,t=ms-reveal;
   if(ms-last<(saveBattery?30:14)){routeFrame(frame);return}
   last=ms;
   if(t<0)draw(ms);
   else {
    if(!revealed){revealed=true;draw(2500);entropyRecordSound()}
    title.style.opacity=ease(t/540);
    title.querySelector('strong').style.opacity=ease((t-320)/510);
    title.querySelector('b').style.opacity=ease((t-730)/460);
    if(!calm)title.style.transform='translateY('+(11*(1-ease(t/800)))+'px)';
    ready=t>900;
    if(skipped||t>2650)return done()
   }
   routeFrame(frame)
  }
  frame(start)
 })
}

function engulfBus(v,id){
 if(room.endless)return dissolveUniverse(v,id);
 const course=$('#course'),coach=v.horses[0].querySelector('.coach'),tag=$('#waveTitle'),hazard=room.build.hazard;
 const calm=reduced(),duration=calm?520:standardMs(2400,1370);
 const canvas=document.createElement('canvas');canvas.className='undertow';canvas.setAttribute('aria-hidden','true');
 const front=canvas.getContext('2d'),ride=document.createElement('canvas');
 ride.width=coach.width;ride.height=coach.height;ride.getContext('2d').drawImage(coach,0,0);
 course.append(canvas);course.classList.add('engulfed');
 tag.innerHTML=storm(hazard)+'<span>CAUGHT!<b>'+room.build.name+'</b></span>';
 tag.hidden=false;tag.className='caught';tag.style.opacity='0';
 tag.getAnimations().forEach(a=>a.cancel());
 $('#message').textContent=room.build.name;
 const forecast=$('#survival');forecast.dataset.state='caught';forecast.dataset.label='Caught!';forecast.innerHTML='<strong>Caught!</strong>';
 catchSound(v.kind);
 const start=routeTime(),color=threats[hazard][1];
 let focus;
 function frameRide(){
  const box=course.getBoundingClientRect(),rect=coach.getBoundingClientRect();
  const scale=370/Math.max(1,box.width);
  canvas.width=370;canvas.height=Math.max(1,Math.min(900,Math.round(box.height*scale)));
  focus=[(rect.left+rect.width/2-box.left)*scale,(rect.top+rect.height/2-box.top)*scale,rect.width*scale,rect.height*scale]
 }
 frameRide();const size=v.width;coach.style.opacity='0';v.swallow=.001;
 return new Promise(resolve=>{
  let last=-Infinity,lastWidth=size;
  function step(now){
   if(id!==epoch||trackView!==v){canvas.remove();return resolve()}
   if(now-last<(saveBattery?31:15)&&now-start<duration){routeFrame(step);return}
   if(lastWidth!==v.width){lastWidth=v.width;frameRide()}
   last=now;
   const p=Math.max(0,Math.min(1,(now-start)/duration));
   tag.style.opacity=calm?1:Math.max(0,Math.min(1,(p-.48)*6));
   front.clearRect(0,0,canvas.width,canvas.height);
   drawFinale(front,hazard,v.finaleArt,ride,calm?.78:p,...focus,color);
   if(calm)canvas.style.opacity=Math.min(1,p*3);
   if(p<1)routeFrame(step);else resolve()
  }
  step(start)
 })
}


// Play at contact, on the effects channel. Local noise keeps the card RNG untouched.
function breakSound(tire,delay){
 if(muted||!window.AudioContext)return;
 unlockAudio();
 const t=audio.currentTime,rate=audio.sampleRate;
 function hit(offset,from,to,level,len){
  const at=t+offset,o=audio.createOscillator(),g=audio.createGain();
  o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+len*.74);
  g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(level,at+.005);
  g.gain.exponentialRampToValueAtTime(.001,at+len);o.connect(g);g.connect(fxBus);o.start(at);o.stop(at+len+.01)
 }
 function crack(offset,from,to,level,len,q){
  const at=t+offset,src=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();
  const buf=audio.createBuffer(1,Math.ceil(rate*len),rate),a=buf.getChannelData(0);
  let seed=179471;
  for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed/2147483648-1}
  src.buffer=buf;f.type='bandpass';f.Q.value=q;
  f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+len);
  g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(level,at+.004);g.gain.exponentialRampToValueAtTime(.001,at+len);
  src.connect(f);f.connect(g);g.connect(fxBus);src.start(at)
 }
 if(!tire)hit(0,168,54,.19,.25);
 if(tire){
  hit(Math.max(.01,delay-.22),174,342,.056,Math.min(.22,delay));
  hit(delay,221,38,.33,.31);crack(delay,1420,170,.69,.16,.58);
  crack(delay+.035,4600,580,.22,.56,.81);
  for(const [at,gain] of [[.12,.086],[.27,.04]]){
   hit(delay+at,530,430,gain,.115);hit(delay+at,823,799,gain*.64,.11)
  }
 }else{
  hit(0,395,522,.086,.35);hit(.04,785,782,.044,.29);
  crack(delay,2850,650,.36,.23,.72);hit(delay,310,97,.18,.18);
  [1319,1980,2637,1568,2349,1047].forEach((f,i)=>{
   const at=delay+[0,.017,.044,.09,.14,.21][i];
   hit(at,f,f*.99,.056-i*.006,.32+i*.028);crack(at,f*1.4,f,.085,.071,1.3)
  })
 }
}
function breakShieldIcon(){
 return svg('0 0 24 24','<path fill="#115496" stroke="#aaffff" stroke-width="1.6" d="M12 2 21 5V13L18 18 12 22 6 18 3 13V5Z"/><path fill="#61fafa" d="M5 6 12 4V19L8 16 5 12Z"/><path fill="#e7ffff" d="M15 5 9 11H13L10 16 17 10H13Z"/>','class="tempest" aria-hidden="true"')
}
function equippedCharm(id){
 const row=$('#mobileGems').offsetWidth?$('#mobileGems'):$('#charms');
 return row.querySelector('[data-trinket="'+id+'"]')
}
// The bus always gets the blue shield. For a Spare Tire, split the equipped
// medallion into four pieces using the same fragment and spark animation.
function fractureArt(layer,play,calm,split,icon=null){
 const tire=!!icon;
 const hot=tire?'#ffcf53':'#7affff',edge=tire?'#ff672f':'#30bfff',white='#fffde1';
 // Each piece follows the same fracture line as its neighbour until the split.
 const facets=['M0 6 -15 -8 -10 -15 -26 -35 -48 -29 -48 -4 -28 2 -22 -3Z',
 'M0 6 -15 -8 -10 -15 -26 -35 0 -42 22 -36 14 -22 18 -18Z',
 'M0 6 18 -18 14 -22 22 -36 48 -29 48 1 24 -4 16 6Z',
 'M0 6 16 6 24 -4 48 1 43 17 29 31 16 17 7 21Z',
 'M0 6 7 21 16 17 29 31 0 44 -20 35 -14 21 -8 23Z',
 'M0 6 -8 23 -14 21 -20 35 -29 31 -43 17 -48 -4 -28 2 -22 -3Z'];
 const cuts=['M0 0 -6 -9 -3 -15 -12 -33H-34V4L-17 -3 -12 2Z','M0 0 -6 -9 -3 -15 -12 -33H34V-4L15 4 11 -3Z','M0 0 11 -3 15 4 34 -4V34H12L4 16 6 12Z','M0 0 6 12 4 16 12 34H-34V4L-17 -3 -12 2Z'];
 const wheel=tire?'<g transform="translate(-30 -30) scale(1.875)">'+icon.innerHTML+'</g>':'';
 const pieces=(tire?cuts:facets).map((d,i)=>'<g class="piece">'+(tire?
  '<clipPath id="treadCut'+i+'"><path d="'+d+'"/></clipPath><g clip-path="url(#treadCut'+i+')">'+wheel+'</g>':
  '<path d="'+d+'" fill="'+(i%2?'#17ccff':'#79fff8')+'" fill-opacity=".24" stroke="#dbffff" stroke-width="1.5"/>')+'</g>').join('');
 const shape=tire?'<path d="M-19 -23 -9 -29H9L19 -23 28 -10V10L19 23 9 29H-9L-19 23 -28 10V-10Z"/>':
 '<path d="M0 -42 48 -29V1L43 17 29 31 0 44 -29 31 -43 17 -48 1V-29Z"/>';
 const fissure=tire?'M-23 0 -17 -3 -12 2 0 0 -6 -9 -3 -15 -8 -24M0 0 11 -3 15 4 25 0M0 0 6 12 4 16 8 25':
 'M-48 -4 -28 2 -22 -3 0 6 -15 -8 -10 -15 -26 -35M0 6 18 -18 14 -22 22 -36M0 6 16 6 24 -4 48 1M0 6 7 21 16 17 29 31M0 6 -8 23 -14 21 -20 35';
 const particles=repeatArt(24,i=>'<g class="burstPart">'+(i%3===0?
  (tire?'<path d="M-7 -4H6V1H2V4H-7Z" fill="#121728" stroke="#aab5da"/><path d="M-4 -4V1M0 -4V1" stroke="#596982"/>':'<path d="M-7 -3 6 -6 2 7Z" fill="#24aaff" stroke="#c3ffff"/><path d="M-6 -3 5 -5 1 1Z" fill="#96ffff"/>'):
  '<path fill="'+(i%2?white:hot)+'" d="M-6 -1H-1V-3H1V-1H6V1H1V3H-1V1H-6Z"/>')+'</g>');
 layer.innerHTML=svg('-100 -76 200 152',
  '<g class="pulse" fill="none" stroke="'+hot+'" stroke-width="3"><ellipse rx="52" ry="41"/><ellipse rx="45" ry="36" stroke="white" stroke-width="1" stroke-dasharray="14 8"/></g>'+
  '<g class="shell">'+pieces+'<g class="rim" fill="none" stroke="'+hot+'" stroke-width="3" style="filter:drop-shadow(0 0 3px '+edge+')">'+shape+'</g>'+
  '<path class="fracture" stroke="'+white+'" stroke-width="2.4" fill="none" d="'+fissure+'"/></g>'+
  '<path class="pop" fill="'+white+'" stroke="'+hot+'" stroke-width="3" d="M0 -17 20 -42 14 -12 59 -26 23 -2 75 9 20 11 38 36 6 17 -5 41 -11 12 -55 31 -21 3 -72 -6 -18 -11 -39 -41Z"/>'+particles,
  'width="100%" height="100%" style="overflow:visible"');
 const find=k=>layer.querySelector('.'+k);
 if(calm){
  find('pulse').remove();find('pop').remove();layer.querySelectorAll('.burstPart').forEach(el=>el.remove());
  play(layer,[{opacity:.93},{opacity:.93,offset:.68},{opacity:0}])
 }else{
  if(tire){
   play(find('shell'),[{transform:'scale(1)'},{transform:'scale(1.38) rotate(-8deg)',offset:.54},{transform:'scale(1.25) rotate(5deg)',offset:.78},{transform:'scale(1.45,1.22)'}],0,split);
   play(find('pulse'),[{opacity:0,transform:'scale(.54)'},{opacity:1,transform:'scale(.9)',offset:split},{opacity:0,transform:'scale(1.85,1.95)'}],0,.85)
  }else{
  play(find('shell'),[{transform:'scale(.46)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.43},{transform:'scale(1)',offset:.8},{transform:'scale(1)'}],0,split);
  play(find('pulse'),[{transform:'scale(.48)',opacity:1},{opacity:.78,offset:.32},{transform:'scale(1.95,1.5)',opacity:0}],split,.72);
  }
  play(find('fracture'),[{opacity:0,strokeDasharray:'0 240'},{opacity:1,strokeDasharray:'240 0',offset:.85},{opacity:0}],.13,split+.02);
  play(find('rim'),[{opacity:1},{opacity:0}],split-.01,split+.04);
  play(find('pop'),[{transform:'scale(.15)',opacity:0},{opacity:.93,transform:'scale(.82)',offset:.28},{transform:'scale(1.25)',opacity:0}],split-.02,split+.15);
  layer.querySelectorAll('.piece').forEach((el,i)=>{
   const a=tire?[-2.45,-.78,.76,2.34][i]:[-2.64,-1.58,-.51,.45,1.46,2.66][i];
   const dx=Math.cos(a)*70,dy=Math.sin(a)*49,spin=(i%2?1:-1)*(tire?144:88);
   el.style.transformBox='fill-box';el.style.transformOrigin='center';
   const fly=(t,lift,s)=>'translate('+dx*t+'px,'+(dy*t+lift)+'px) rotate('+spin*t+'deg) scale('+s+')';
   play(el,[{opacity:1,transform:fly(0,0,1)},{opacity:1,transform:fly(.55,-13,.78),offset:.31},{opacity:.7,transform:fly(.83,-4,.58),offset:.64},{opacity:0,transform:fly(1,22,.24)}],split,.91+.03*(i%3))
  });
  layer.querySelectorAll('.burstPart').forEach((el,i)=>{
   const a=i*2.4,r=56+(i*17)%50,dx=r*Math.cos(a),dy=r*.64*Math.sin(a);
   const pose=(t,h,s)=>'translate('+(dx*t)+'px,'+(dy*t+h)+'px) rotate('+(a*57+127*t)+'deg) scale('+s+')';
   play(el,[{transform:pose(.2,0,.4),opacity:0},{transform:pose(.63,-8,1),opacity:1,offset:.24},{transform:pose(.91,-6,.82),opacity:.9,offset:.59},{transform:pose(1,15,.22),opacity:0}],split,.68+(i%6)*.055)
  })
 }
 }
async function breakProtection(v,id,tire,slot){
 const course=$('#course'),coach=v.horses[0].querySelector('.coach');
 const calm=reduced(),ms=calm?780:standardMs(1160,660),split=.32;
 const rect=coach.getBoundingClientRect(),road=course.getBoundingClientRect();
 const x=(rect.left+rect.width/2-road.left)/road.width,y=(rect.top+rect.height/2-road.top)/road.height;
 const unit=Math.min(rect.width/78,road.height/92);
 const layer=document.createElement('div');
 layer.className='breakFx shatter';layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;z-index:12;pointer-events:none;left:'+100*x+'%;top:'+100*y+'%;width:'+unit*200+'px;aspect-ratio:200/152;transform:translate(-50%,-50%)';
 course.append(layer);
 $('#track').classList.remove('protected');
 const tag=$('#waveTitle');
 tag.innerHTML=(tire?spareWheel():breakShieldIcon())+'<span>'+(tire?'SPARE TIRE BROKE':'SHIELD BROKE')+'<b>+'+(pos[0]-pos[1])+' m lead</b></span>';
 tag.style.setProperty('--surge',tire?'#ffcf53':'#7affff');tag.className=v.outcome;tag.hidden=false;
 $('#message').textContent=(tire?'Spare Tire':'Shield')+' saved your ride!';
 const animations=[];
 const total=ms*(tire&&!calm?1.23:1);
 const timeline=(start,duration)=>(el,frames,from=0,to=1)=>{
  animations.push(el.animate(frames,{duration:(to-from)*duration,delay:start+from*duration,fill:'both'}))
 };
 const play=timeline(0,ms);
 if(!calm){
  timeline(0,total)(tag,[{opacity:0,transform:'scale(.87)'},{opacity:1,transform:'scale(1.05)',offset:.18},{transform:'scale(1)',offset:.32},{opacity:1,offset:.86},{opacity:0}]);
  play(coach,[{translate:'0 0'},{translate:'0 7%',offset:.09},{translate:'0 0',offset:.23},{translate:'0 0',offset:split},{translate:'0 -24%',rotate:'-6deg',offset:.46},{translate:'0 4%',rotate:'2deg',offset:.63},{translate:'0 0',rotate:'0deg',offset:.79},{translate:'0 0'}]);
 }
 fractureArt(layer,play,calm,split);
 breakSound(false,ms*split/1000);
 let burst;
 if(tire){
  const icon=slot?.querySelector('.sigil svg'),box=icon?.getBoundingClientRect();
  const delay=calm?0:ms*.34,span=total-delay,burstAt=.38;
  if(box?.width){
   // Keep the original slot occupied until the fragments clear its neighbours.
   // Overlay the exact icon in viewport space so the sidebar cannot clip the sparks.
   burst=document.createElement('div');
   burst.className='charmBreak';burst.setAttribute('aria-hidden','true');
   Object.assign(burst.style,{position:'fixed',pointerEvents:'none',zIndex:1200,
    left:box.left+box.width/2+'px',top:box.top+box.height/2+'px',
    width:box.width*200/60+'px',aspectRatio:'200/152',transform:'translate(-50%,-50%)'});
   document.body.append(burst);
   fractureArt(burst,timeline(delay,span),calm,burstAt,icon);
   const hold=timeline(0,total);
   if(!calm)hold(burst,[{opacity:0},{opacity:1}],delay/total,delay/total+.01);
   hold(icon.parentElement,[{opacity:1},{opacity:0}],delay/total,delay/total+.01);
   hold(slot,[{opacity:1},{opacity:0}],(delay+span*burstAt)/total,.89);
   slot.disabled=true
  }
  breakSound(true,(delay+span*burstAt)/1000)
 }
 try{await Promise.allSettled(animations.map(a=>a.finished))}finally{
  animations.forEach(a=>a.cancel());layer.remove();burst?.remove();
  if(trackView===v&&id===epoch){
   tag.hidden=true;
   if(tire)updateLeft(true)
  }
 }
}

async function chaseSurge(step,id){
 if(room.endless&&trip.endlessRoad.region>=8&&!reduced()&&!assist.flash&&!saveBattery){
  $('#enemy .ruleTop strong')?.animate([{textShadow:'none'},{textShadow:'-2px 0 #be78ff,2px 0 #5ffbff',transform:'translateX(1px)'},{textShadow:'none'},{textShadow:'1px 0 #93faff,-1px 0 #ff9183'},{textShadow:'none'}],{duration:325,easing:'steps(2,end)'})
 }
 const v=trackView;
 cancelAnimationFrame(cameraFrame);
 // On a big tutorial hand, part of the surge already followed the bus during travel.
 const bus=pos[0],start=room.trainingCourse?Math.max(pos[1],bus-practiceChase.travelGap):pos[1];
 v.shown=[bus,start];v.travel=0;v.progress=0;v.tracking=true;v.chaseStart=start;
 const distance=Math.max(1,bus-start);
 const scale0=v.scale,focus=Math.min(v.height*2.45/distance,Math.max(v.baseScale,v.height*.87/distance,v.height*.47/Math.max(step,1)));
 v.target=pos[1]+step;
 $('#roadStop').hidden=true;
 $('#message').textContent=room.build.name+' · '+(step<0?'Retreat '+(-step)+' m':step?'Surge '+step+' m':'Frozen');
 const duration=standardMs(700,245);
 if(step)await chasePan(v,id,duration,t=>{
  v.follow=t;v.zoom=scale0*(focus/scale0)**t
 });
 if(id!==epoch||trackView!==v)return;
 const result=surgeOutcome(bus,v.target,sides[0].shield);
 const spare=result==='spare',saved=spare||result==='shield';
 v.surge=routeTime();v.duration=saved?standardMs(890,380):standardMs(1120,425);v.outcome=result;
 const title=!step?'TIME STOP':step<0?'U-TURN':room.build.name;
 const caption=!step?'Frozen':step<0?'Retreat '+(-step)+' m':'+'+step+' m';
 $('#roadStop').hidden=true;
 $('#nextWave').disabled=true;
 $('#message').textContent=result==='caught'||saved?room.build.name+' · Closing in!':Math.max(0,bus-v.target)+' m lead · '+(room.endless?tripNum(pos[0])+' m traveled':(finishSpace-pos[0])+' m to go');
 const tag=$('#waveTitle');tag.style.setProperty('--surge',threats[room.build.hazard][1]);tag.innerHTML=storm(room.build.hazard)+'<span>'+title+'<b>'+caption+'</b></span>';
 tag.hidden=false;tag.className=saved?'':result;
 if(step)movementCue(room,step,v.duration,result!=='safe'||!!room.boss&&surgeTurn(turn));
 else tone(520,.3,0,'sine');
 if(!reduced()){
  if(step){
   animate($('#track'),'rumble');
   const boom=document.createElement('div');boom.className='impactRing';boom.style.setProperty('--flare',threats[room.build.hazard][1]);$('#track').append(boom);
   boom.animate([{opacity:0},{opacity:result==='safe'?.57:.9,offset:.27},{opacity:0}],{duration:v.duration}).onfinish=()=>boom.remove();
   const actor=tag.querySelector('svg');
   actor?.animate([{transform:'rotate(-15deg) scale(1.8)'},{transform:'rotate(9deg) scale(1.05)',offset:.35},{transform:'rotate(0) scale(1)'}],{duration:v.duration*.72})
  }
  tag.animate([{opacity:0,transform:'translateY(30%) scale(.77)'},{opacity:1,transform:'translateY(0) scale(1.08)',offset:.22},{transform:'scale(1)',offset:.42},{opacity:1,offset:.82},{opacity:0}],{duration:v.duration})
 }
 if(step)await chasePan(v,id,v.duration,t=>{
  v.progress=t;v.shown[1]=start+(Math.min(bus,v.target)-start)*t
 });
 else await travelWait(930);
 if(id!==epoch||trackView!==v)return;
 tag.hidden=true;v.surge=0;v.tracking=false;
 // Commit at contact, but keep the equipped slot in place until its animation finishes.
 v.view.draw(routeTime(),reduced());
 const slot=spare?equippedCharm(strategy('spare')):null;
 advanceChase(step,spare);renderEffects(activeEffects(sides));
 record(room.build.name+' moved '+step+' m. '+(spare?'Spare Tire broke to save your ride! ':saved?'Shield saved your ride! ':caught?'Caught! ':'')+Math.max(0,pos[0]-pos[1])+' m lead.');
 if(result==='caught')return engulfBus(v,id);
 if(saved){
  sizeCourse();
  await breakProtection(v,id,spare,slot);
  if(id!==epoch||trackView!==v)return
 }
 const recoilStart=v.shown[1],scale1=v.zoom||v.scale;
 v.recoil=saved;
 if(v.recoil){
  await chasePan(v,id,standardMs(330,115),t=>{v.shown[1]=recoilStart+(pos[1]-recoilStart)*t});
  if(id!==epoch||trackView!==v)return
 }
 v.arrived=true;v.returning=true;v.leftBehind=false;
 const end=overviewScale(v);
 await chasePan(v,id,duration,t=>{
  v.follow=(step?1:0)*(1-t);
  v.zoom=scale1*(end/scale1)**t
 });
 if(id!==epoch||trackView!==v)return;
 v.follow=0;v.progress=0;v.recoil=false;v.zoom=null;v.returning=false;v.chaseStart=null;v.entered=routeTime()-500;drawTrack()
}
