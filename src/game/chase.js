function sizeCourse(){
 const course=$('#course'),v=trackView;
 if(!v||!course.clientHeight)return;
 v.em=parseFloat(getComputedStyle(course).fontSize);
 v.height=course.clientHeight/v.em;
 v.boardPlace='';v.width=course.clientWidth;v.view.resize(v.width,course.clientHeight);
 v.baseScale=3/tick*Math.min(1,Math.max(.72,(v.height-3.3)/17));
 drawTrack()
}
new ResizeObserver(sizeCourse).observe($('#course'));
function buildTrack(){
 if(trackView)clearSurgeCue(trackView);
 $('#course .breakFx')?.remove();$('#course').classList.remove('engulfed');$('#course').style.translate='';$('#course .undertow')?.remove();$('#waveTitle').style.opacity='';
 cancelAnimationFrame(cameraFrame);
 $('#track').querySelector('.chiefIntro')?.remove();const sign=$('#nextWave'),symbol=storm(room.build.hazard);
 sign.hidden=true;
 sign.innerHTML='<b>'+symbol+'NEXT MOVE</b><small></small>';
 const goal=$('#goal');
 goal.onclick=routePosition;
 $('#behindMe').innerHTML=symbol+'<b></b><em>away</em><svg class="pointer" viewBox="0 0 22 18"><path fill="#170d21" d="M6 0H16V5H22V9H20V11H18V13H16V15H14V17H12V18H10V17H8V15H6V13H4V11H2V9H0V5H6Z"/><path fill="#ff354b" d="M8 0H14V7H20V8H18V10H16V12H14V14H12V16H10V14H8V12H6V10H4V8H2V7H8Z"/><path fill="#ff9382" d="M8 0H10V8H4V7H8ZM14 7H20V8H14Z"/></svg>';
 $('#track').classList.toggle('longRoute',finishSpace>=1000);
 $('#lanes').innerHTML='<div class="lane chosen"><div class="horse" aria-label="Your ride"><canvas class="coach" aria-hidden="true" width="96" height="68"></canvas><span class="rideShield" aria-label="Shield"></span></div></div>';
 trackStyle();
 const world=$('#scenery');
 world.innerHTML=Array.from({length:gates.length+2},(_,k)=>{
  const cls=k===gates.length+1?'finishLine':k?'crossing':'startLine';
  return '<div class="courseMark '+cls+'" data-metres="'+Math.round(k*gateEvery)+'"><span>'+Math.round(k*gateEvery)+'</span>'+(cls==='crossing'?'<button class="gate"></button>':'')+'</div>'
 }).join('');
 const v=trackView={shown:pos.slice(),horses:all('.horse'),front:$('#frontLine'),gap:$('#behindMe'),goal,height:35,follow:0,progress:0,zoom:null,entered:-1000,launched:-10000};
 v.view=createRoadView(v);
 v.view.passengers(playCards(sides[0]));
 sizeCourse();startWall()
}
// Keep the original movement clock independent of the perspective rendering.
function overviewScale(v){
 const anchor=Math.min(v.height-4.35,Math.max(4.5,v.height*.54));
 return Math.max(1,anchor-v.height*.155)/Math.max(1,v.shown[0]-v.shown[1])
}
function drawTrack(){
 const v=trackView,shown=v.shown,distance=Math.max(0,Math.round(shown[0]-shown[1]));
 v.dirty=true;v.requestRoad?.();v.scale=v.zoom??overviewScale(v);
 for(const el of $('#gatePreview').children){
  const metres=Math.max(0,Math.round(+el.dataset.at-shown[0]));
  const label=metres?metres.toLocaleString('en-US')+' m away':'Here';
  if(el.lastElementChild.textContent!==label)el.lastElementChild.textContent=label
 }
 const here=Math.round(shown[0]);
 if(v.here!==here){
  v.here=here;
  const text=room.endless?'R'+endlessRegion(here)+' · '+tripNum(here)+' m':Math.max(0,finishSpace-here).toLocaleString('en-US')+' m to finish';
  if(room.endless)v.goal.textContent='∞ '+text;
  else{
   let distance=v.goal.querySelector('.finishCount b');
   if(!distance){
    v.goal.innerHTML='<svg class="flagMark" viewBox="0 0 18 20" aria-hidden="true"><path fill="currentColor" d="M1 1h2v18H1zM0 18h5v2H0z"/><path fill="#fffce5" d="M3 1h15v12H3z"/><path fill="#14152b" d="M3 1h4v4H3zm8 0h4v4h-4zM7 5h4v4H7zm8 0h3v4h-3zM3 9h4v4H3zm8 0h4v4h-4z"/></svg><span class="finishCount"><b></b> <span>TO FINISH</span></span>';
    distance=v.goal.querySelector('.finishCount b')
   }
   distance.textContent=Math.max(0,finishSpace-here).toLocaleString('en-US')+' m';
   v.goal.classList.toggle('far',finishSpace-here>=10000)
  }
  if(room.endless)v.goal.style.setProperty('--traveled',(here%routeSpan())*100/routeSpan()+'%');
  v.goal.setAttribute('aria-label',text+'. Show exact position')
 }
 if(v.lastDistance!==distance){
  v.lastDistance=distance;
  v.gap.querySelector('b').textContent=distance.toLocaleString('en-US')+' m';
  v.gap.setAttribute('aria-label',room.build.name+' '+distance+' m away')
 }
}

function glide(){
 cancelAnimationFrame(cameraFrame);
 const v=trackView,from=v.shown.slice(),start=routeTime(),startScale=v.scale;
 const travel=Math.max(...pos.map((n,i)=>Math.abs(n-from[i])))*startScale;
 const duration=reduced()?0:standardMs(Math.min(1050,325+travel*10));
 if(pos[0]!==from[0]){v.leftBehind=true;v.launched=start;v.delta=Math.round(pos[0]-from[0])}
 const endScale=Math.min(startScale,Math.max(v.baseScale,v.height*1.5/Math.max(1,pos[0]-pos[1])));
 let lastStep=-Infinity;
 const step=now=>{
  if(trackView!==v)return;
  if(now-lastStep<16&&now-start<duration){cameraFrame=routeFrame(step);return}
  lastStep=now;
  const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1,e=1-(1-t)**2;
  for(let i=0;i<2;i++)v.shown[i]=from[i]+(pos[i]-from[i])*e;
  if(room.trainingCourse)v.shown[1]=Math.max(v.shown[1],v.shown[0]-practiceChase.travelGap);
  v.zoom=startScale*(endScale/startScale)**e;v.travel=t;
  drawTrack();
  cameraFrame=t<1?routeFrame(step):0
 };
 step(start)
}
function chasePan(v,id,duration,paint){
 return new Promise(resolve=>{
  const start=routeTime();
  let lastStep=-Infinity;
  function frame(now){
   if(trackView!==v||id!==epoch)return resolve();
   if(now-lastStep<16&&now-start<duration&&!reduced()){routeFrame(frame);return}
   lastStep=now;
   const t=reduced()?1:Math.min(1,Math.max(0,(now-start)/duration));
   paint(t*t*(3-2*t));drawTrack();
   if(t===1)resolve();else routeFrame(frame)
  }
  frame(start)
 })
}

function move(i,amount){if(i===1){pos[i]+=Math.round(amount);glide();return}
 const el=trackView.horses[i],lane=el.parentElement;
 const old=pos[i];pos[i]=Math.max(0,Math.min(finishSpace,old+Math.round(amount)));
 const delta=pos[i]-old;
 if(!delta)return;
 glide();
 record(who(i)+' moved '+signed(delta)+' m to '+pos[i]+' m.');
 if(delta<0){tone(240,.19);tone(128,.24,.1)}
 else {
 const pitch=250+Math.min(1,pos[i]/routeSpan())*550;
 tone(pitch,.15);
 if(!i)tone(pitch+280,.16,.06)
 if(delta>=gateEvery*2){animate($('#course'),'surge');tone(95,.32,0,'triangle',.13)}
 }
}
function roadblockDue(){
 return gate<gates.length&&(furthest=Math.max(furthest,pos[0]))>=threshold(gate)
}
function roadblockCue(bad){
 if(bad){dangerSound();return}
 // A quick clack and a two-note crossing bell. Follows the effects switch.
 tone(116,.075,0,'triangle',.18);
 tone(830,.115,.016,'sine',.114);
 tone(1245,.185,.092,'sine',.093);
 tone(2490,.082,.092,'sine',.025)
}
// Compare benefits, never display text, amounts, targets or rarity. A bundle
// reserves every benefit it grants, even when one of them is already active.
const supplyBenefit={advance:1,threat:2,redraw:4,shield:8,power:16,echo:32,frenzy:64,edit:128,cash:256,draw:512,discount:1024,peek:2048,wild:4096,streak:8192,pack:16384,loan:32768};
function supplyBenefits(site){
 const b=supplyBenefit,{rule,name}=site;
 if(site.benefit)return b[site.benefit];
 if(site.edit)return b.edit;
 if(site.movement)return b.advance;
 if(name==='Daybreak')return b.redraw|b.shield;
 if(shieldDrop(site))return b.shield;
 if([2,17,26].includes(rule)||name==='Midnight')return b.redraw;
 if([0,10].includes(rule)||['Detour','Molting Pool','Fog Bank'].includes(name))return b.threat;
 if(rule===16||['Encore','Footprints'].includes(name))return b.echo;
 if(name==='Howling Pass'||name==='Wild Rhythm')return b.frenzy;
 if([3,5,6,7,8,11,12,13,14,15,21,22].includes(rule)||
    ['Parade','Uplink','Trail Feast','Duck Pond','Hot Honey','Paint Spill'].includes(name))return b.power;
 return 0
}
// Keep the advertised stop first, including Snowplow conversions. Cache
// canonical references so valid offers survive save, resume and reload.
function supplyDraft(route,course,sites){
 const cache=route.supplyRolls??=[],pool=liveSupplies();
 const tags=new Map(pool.map(s=>[s,supplyBenefits(s)]));
 const saved=cache.some(a=>a?.length),rows=sites.map((first,index)=>{
  if(first.bad){cache[index]??=[];return []}
  const picks=[first],seen=new Set([first.name]),others=[];
  let used=supplyBenefits(first);
  const distinct=s=>!seen.has(s.name)&&!(used&(tags.get(s)??supplyBenefits(s)));
  function add(s){
   seen.add(s.name);used|=tags.get(s)??supplyBenefits(s);
   picks.push(routeSite(s,course));others.push(s)
  }
  // An older save may have a redundant second or third choice. Replace
  // only conflicts, keeping any other valid options before drawing more.
  for(const s of cache[index]||[]){
   if(picks.length===3)break;
   if(s&&!s.bad&&availableItem(s)&&distinct(s))add(s)
  }
  while(picks.length<3){
   const pick=rollSupply(pool.filter(distinct));
   if(!pick)break;
   add(pick)
  }
  cache[index]=others;
  return picks
 });
 if(!saved)localShelf(route,rows,cache);return rows
}
let suppliesByStop=[];
function supplyOptions(index){
 const list=suppliesByStop[index];
 if(!list?.length||list[0]!==gates[index])return [gates[index]];
 return list.slice(0,ownsStyle('signal')?3:2)
}
function otherSupplies(index){
 const options=supplyOptions(index);
 if(options.length<2)return '';
 return '<details class="otherSupplies"><summary>Other '+(options.length===2?'choice':'choices')+'</summary>'+options.slice(1).map(s=>'<p>'+dropSeal(s)+'<strong>'+tripText(s.name)+'</strong> · '+tripText(s.desc)+'</p>').join('')+'</details>'
}
function afterSupply(option,step){
 const driver=sides[0];
 const p=projectStops(gate,pos.slice(),{redraws:driver.redraws,shield:driver.shield,backupShield:driver.backupShield},step,!!sides[1].fog,Math.max(furthest,pos[0]),option);
 if(p.state==='caught')return ['caught','Caught · '+tripNum(1-p.lead)+' m short',1-p.lead];
 if(p.state==='choice')return ['next','Next drop decides'];
 if(p.state==='escape')return ['escape','⚑ Reach the finish'];
 if(p.state==='shield'||p.state==='spare')return [p.state,(p.mixedSave?'May use ':'Uses ')+(p.state==='shield'?'shield':'Spare Tire')];
 return ['safe','✓ Safe '+(p.choice?'≥ ':'by ')+tripNum(p.lead)+' m']
}
function supplyIcon(site){
 if(site.edit)return [districtGlyph(site.zone),districts[site.zone].color];
 const {name,rule}=site;
 if([5,6,7,8,11,12,13,14,15,21,22].includes(rule)||['Duck Pond','Hot Honey'].includes(name)){
  const key=name==='Duck Pond'?3:name==='Hot Honey'||rule===21?4:site.target;
  return [familyMark(key),'#ffdf87']
 }
 const kind=site.icon|| (name===fogBank.name?'fog':name===trailFeast.name?'meal':name===wildRhythm.name?'rhythm':
  [18,23].includes(rule)||name==='Firebreak'?'guard':
  name==='Howling Pass'?'heat':rule===16||['Encore','Footprints'].includes(name)?'echo':
  [0,10].includes(rule)||['Molting Pool','Detour'].includes(name)?'brake':
  [2,17,26].includes(rule)||['Midnight','Daybreak'].includes(name)?'draw':
  rule===3||['Uplink','Paint Spill','Parade'].includes(name)?'power':'go');
 const [color,mark]={
  clock:['#a2ddff','M4 0h8v2h2v2h2v8h-2v2h-2v2H4v-2H2v-2H0V4h2V2h2zm0 3v1H3v8h1v1h8v-1h1V4h-1V3zm3 1h2v4h3v2H7z'],
  star:['#ffe690','M7 0h2v3h2v2h5v2h-2v2h-2v3h1v4h-2v-1H9v-1H7v1H5v1H3v-4h1V9H2V7H0V5h5V3h2z'],
  cash:['#70ffd4','M0 3h16v10H0zm2 2v6h12V5zm4 1h4v4H6z'],
  ticket:['#ffc47a','M0 3h16v4h-2v2h2v4H0V9h2V7H0zm9 1v2h2V4zm0 3v2h2V7zm0 3v2h2v-2z'],
  eye:['#8ef3fb','M0 7h2V5h2V3h8v2h2v2h2v2h-2v2h-2v2H4v-2H2V9H0zm5-1v4h1v1h4v-1h1V6h-1V5H6v1zm2 1h2v2H7z'],
  box:['#ffc77d','M1 2h14v13H1zm2 2v9h10V4h-3v4H6V4z'],
  wash:['#88e4ff','M7 0h2v3h2v3h2v2h1v5h-2v2H4v-2H2V8h1V6h2V3h2zm-3 9v3h2v1h3v-2H6V9z'],
  gear:['#dbc3ff','M6 0h4v3h2V2h2v2h-1v2h3v4h-3v2h1v2h-2v-1h-2v3H6v-3H4v1H2v-2h1v-2H0V6h3V4H2V2h2v1h2zm0 6v4h4V6z'],
  fog:['#99e6ff','M4 2h5v1h2v2h2v2H1V5h2V4h1zM0 8h12v2H0zm4 3h12v2H4zm-2 3h9v1H2z'],
  meal:['#ffd078','M5 1h6v1h2v1h1v2H2V3h1V2h2zM1 6h14v2H1zm1 3h7v1h2V9h3v2H2zm0 3h12v2h-2v1H4v-1H2z'],
  rhythm:['#ffa3d9','M1 6h2v4H1zm3-3h2v10H4zm3 2h2v6H7zm3-4h2v14h-2zm3 4h2v6h-2z'],
  guard:['#a0d9ff','M7 0h2v1h3v1h3v7h-1v2h-2v2h-2v2H6v-2H4v-2H2V9H1V2h3V1h3zm1 3v10h1v-2h2V9h1V4h-2V3z'],
  heat:['#ffab72','M7 0h2v2h2v3h1v3h1V6h1v2h1v4h-2v2h-2v1H5v-1H3v-2H1V7h2V4h1v3h1V5h2zm0 8v2H6v3h4v-3H9V8z'],
  echo:['#95f5ee','M0 3h4l5 5-5 5H0l5-5zm7 0h4l5 5-5 5H7l5-5z'],
  brake:['#ffc489','M6 2h4L4 8l6 6H6L0 8zm6 0h4l-6 6 6 6h-4L6 8z'],
  draw:['#b5bbff','M1 2h2V0h2v2h3v2H5v2H3V4H1zm6 3h8v10H7zm2 2v6h4V7zm-7 0h3v5H2z'],
  power:['#ffe47a','M7 1h5L9 6h5L5 16l2-6H2z'],
  go:['#88f2c7','M8 0l8 8h-5v3H5V8H0zM5 12h6v2H5zm0 3h6v1H5z']
 }[kind];
 return ['<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="'+mark+'"/></svg>',color]
}
function dropMark(tier){
 const shape=['M7 1h2v2h2v2h2v2h2v2h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V7h2V5h2V3h2Z',
  'M7 0h2v4h2v2h2v1h3v2h-3v1h-2v2H9v4H7v-4H5v-2H3V9H0V7h3V6h2V4h2Z',
  'M7 0h2v2h1v3h6v2h-2v2h-2v2h1v4h-2v-1H9v-1H7v1H5v1H3v-4h1V9H2V7H0V5h6V2h1Z'][tier];
 return '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="'+shape+'"/></svg>'
}
function dropSeal(site){
 if(site.bad)return '';
 const t=site.rarity??0;
 return '<span class="supplySeal" data-grade="'+t+'">'+dropMark(t)+rarities[t]+'</span>'
}
function supplyGlimmer(tier){
 if(!tier)return '';
 const stars=[[13,23,12],[25,69,9],[82,50,12],[76,14,8],[9,51,6],[68,74,7]];
 return '<span class="supplyRays" aria-hidden="true"></span><span class="supplyGems" aria-hidden="true">'+stars.slice(0,tier===2?6:3).map(([x,y,w],i)=>'<i style="--x:'+x+'%;--y:'+y+'%;--s:'+w+'%;--wait:'+(i*73+90)+'ms"></i>').join('')+'</span>'
}
// One reveal per stop, using only the choices the player can see.
// A latch, rising air and a glass strike. All layers follow the Effects bus.
let supplyAir=null;
function supplyRevealSound(tier){
 feedbackSerial++;
 if(!tier){roadblockCue(false);return}
 if(muted||document.hidden||frozen||gameParked||!window.AudioContext)return;
 unlockAudio();
 if(!audio||!fxBus)return;
 const gold=tier===2,now=audio.currentTime+.008,hit=gold?.172:.102;
 function strike(freq,finish,volume,start,len,wave='sine'){
  const src=audio.createOscillator(),gain=audio.createGain(),at=now+start;
  src.type=wave;src.frequency.setValueAtTime(freq,at);
  src.frequency.exponentialRampToValueAtTime(finish,at+len*.65);
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(volume,at+.006);
  gain.gain.exponentialRampToValueAtTime(.0001,at+len);
  src.connect(gain);gain.connect(fxBus);src.start(at);src.stop(at+len+.015)
 }
 if(!supplyAir){
  supplyAir=audio.createBuffer(1,Math.ceil(audio.sampleRate*.8),audio.sampleRate);
  const raw=supplyAir.getChannelData(0);
  let seed=307;
  for(let i=0;i<raw.length;i++){seed=(Math.imul(1664525,seed)+1013904223)|0;raw[i]=seed/2147483648}
 }
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),air=audio.createGain();
 src.buffer=supplyAir;filter.type='bandpass';filter.Q.value=.85;
 filter.frequency.setValueAtTime(420,now);filter.frequency.exponentialRampToValueAtTime(gold?4300:3000,now+hit);
 filter.frequency.exponentialRampToValueAtTime(1450,now+hit+.25);
 air.gain.setValueAtTime(.0001,now);air.gain.linearRampToValueAtTime(gold?.117:.085,now+hit);
 air.gain.exponentialRampToValueAtTime(.0001,now+hit+.37);
 src.connect(filter);filter.connect(air);air.connect(fxBus);src.start(now);src.stop(now+hit+.38);
 strike(370,85,.105,0,.104,'triangle');
 strike(gold?154:202,65,gold?.19:.113,hit,gold?.49:.27);
 const f=gold?523.25:659.26;
 for(const [ratio,vol,t,len] of [[1,.107,0,.56],[2.016,.047,0,.34],[3.96,.013,.006,.23],[1.5,.068,.074,.52],[3.03,.022,.08,.36]]){
  strike(f*ratio*1.005,f*ratio,vol,hit+t,len)
 }
 if(gold){
  strike(262,261.6,.081,hit,.79,'triangle');
  strike(1048,1046.5,.069,hit+.152,.68);
  strike(1566,1570,.031,hit+.233,.58);
  strike(2087,2093,.014,hit+.32,.53);
  strike(1046,1047,.019,hit+.41,.54)
 }
}
function serviceMenu(site,offer,commit){
 const {picks,limit}=offer,chosen=new Set(),zone=site.request?{color:supplyIcon(site)[1]}:districts[site.zone];
 const faceArt=c=>'<i class="workCard" style="--rim:'+colors[c.s]+'">'+face(c)+'</i>';
 const items=picks.map(({c,after,label,extra,title,family},i)=>{
  if(site.request)return '<button data-service="'+i+'" aria-pressed="false">'+(family!=null?'<i class="requestFamily">'+familyMark(family)+'</i>':c?'<span class="serviceCards">'+faceArt(c)+'</span>':'')+'<span>'+tripText(title||c.name)+'</span><strong>'+tripText(label)+'</strong>'+(extra?'<small>'+tripText(extra)+'</small>':'')+'</button>';
  const pair=after&&['grow','trade','paint'].includes(site.edit);
  return '<button data-service="'+i+'" aria-pressed="false"><span class="serviceCards">'+faceArt(c)+(pair?'<b>›</b>'+faceArt(after):'')+'</span><span>'+tripText(c.name)+'</span><strong style="color:'+(site.edit==='paint'?light[after.s]:zone.color)+'">'+tripText(label)+'</strong>'+(extra?'<small>'+tripText(extra)+'</small>':'')+'</button>'
 }).join('');
 sheet('<section class="servicePanel" style="--zone:'+zone.color+'"><div class="dropHead"><div class="districtTag">'+(site.request?supplyIcon(site)[0]+' Supply Drop':districtGlyph(site.zone)+zone.name+' · '+zone.stop)+'</div></div><h2>'+px(site.name.toUpperCase().replace('&','AND'),true)+'</h2><p>'+(site.request?site.request+(limit>1?' · Up to '+limit:''):(limit>1?'Choose up to '+limit+' cards':'Choose one card')+' · Permanent for this run')+'</p><div class="serviceGrid'+(site.request?' requestGrid':'')+'" data-n="'+picks.length+'">'+items+'</div><div class="serviceActions"><button class="key" id="skipService">Skip drop</button><button class="action" id="doService" disabled>Confirm</button></div></section>',true);
 addRunLinks('', $('.servicePanel .dropHead'));
 const host=$('.servicePanel'),confirm=$('#doService'),els=all('[data-service]');
 $('#skipService').onclick=()=>{if(host.isConnected)commit([],host)};
 els.forEach((b,i)=>b.onclick=()=>{
  if(chosen.has(i))chosen.delete(i);
  else{if(chosen.size===limit)chosen.delete(chosen.values().next().value);chosen.add(i)}
  els.forEach((el,k)=>el.setAttribute('aria-pressed',chosen.has(k)));
  confirm.disabled=!chosen.size;
  confirm.textContent=chosen.size&&!site.request?({rescue:'Rescue',copy:'Copy',grow:'Transform',paint:'Repaint',trade:'Trade',imprint:'Imprint'})[site.edit]+(limit>1?' '+chosen.size:''):'Confirm'
 });
 confirm.onclick=()=>{
  if(!chosen.size||!host.isConnected||confirm.disabled)return;
  host.querySelectorAll('button').forEach(b=>b.disabled=true);
  host.classList.add('stamped');starChime();
  setTimeout(()=>commit([...chosen].map(i=>picks[i]),host),reduced()?0:425)
 };
 els[0].focus({preventScroll:true})
}
function pickService(id,step,site,offer,resolve){
 const s=sides[0];
 if(!s.pendingService){
  s.pendingService={step,edit:site.edit,dropKey:site.dropKey,offer};
  savePoint()
 }
 serviceMenu(site,offer,(picks,host)=>{
  if(id!==epoch||!host.isConnected||!s.pendingService)return;
  delete s.pendingService;
  closeSheet();
  resolve(picks.length?{...site,chosen:picks}:{...site,skipped:true})
 })
}
// An unavailable edit usually compensates with next-card Power. Never
// show that compensation next to another Power offer.
function unavailableService(site,choices){
 const used=choices.reduce((bits,s)=>s===site?bits:bits|supplyBenefits(s),0);
 const n=dropCount(site),fallback={...site,noTarget:true};
 if(!(used&supplyBenefit.power))return {...fallback,benefit:'power',desc:'Next card gets +'+n+' Power.',action:()=>sides[0].nextMove++};
 if(!(used&supplyBenefit.cash))return {...fallback,benefit:'cash',cashFallback:true,desc:'Gain $'+n+'.',action:()=>showRunCash(++coins)};
 return {...fallback,benefit:'frenzy',segmentFallback:true,desc:'Fill '+n+' Frenzy segments.',action:()=>sides[0].charge++}
}
function chooseSupply(id,step){
 const pending=sides[0].pendingService;
 if(pending)return new Promise(resolve=>pickService(id,step,pending.dropKey?extraDrops.find(s=>s.dropKey===pending.dropKey):serviceStops.find(s=>s.edit===pending.edit),pending.offer,resolve));
 const choices=supplyOptions(gate);
 const offers=choices.map(s=>s.request?extraDropOffers(s):s.edit?serviceChoices(s):null);
 for(const [i,s] of choices.entries())if(((s.edit||s.request)&&!offers[i])||(s.dropKey&&!roadsideEligible(s)))choices[i]=unavailableService(s,choices);
 const shieldException=riding('Parcel')&&choices.some(shieldDrop);
 const repeat=dropCount(choices[0]),best=Math.max(...choices.map(o=>o.rarity??0));
 if(choices.length>2)addImpact(strategy('signal'),'options',choices.length-2);
 const results=choices.map(x=>afterSupply(x,step));
 const survivors=choices.map((_,i)=>i).filter(i=>results[i][0]!=='caught');
 const tiles=choices.map((site,i)=>{
  const [effect,detail]=offers[i]&&site.edit?serviceReceipt(site,offers[i]):stopReceipt(site),[icon,color]=supplyIcon(site),[state,summary]=results[i];
   const boosted=deliveryLine(site,effect,detail),delivered=(key,txt)=>boosted===key?'<span class="truckBoost">'+deliveryMark()+tripText(txt)+'</span>':tripText(txt);
  return `<button type="button" data-supply="${i}" data-local="${site.edit||''}" data-grade="${site.rarity??0}" style="--accent:${color}">
    <span class="supplyPicture" style="--hue:${site.hue}deg">${skyline(site.art).replace("<svg ","<svg preserveAspectRatio=\"xMidYMid slice\" ")}${supplyGlimmer(site.rarity)}<i class="supplyEmblem">${icon}</i>${dropSeal(site)}</span>
    <span class="supplyText"><b>${tripText(site.name)}</b><strong>${delivered('effect',effect)}</strong>${detail?'<small>'+delivered('detail',detail)+(site.edit&&site.edit!=='grow'&&offers[i]?' · Permanent':'')+'</small>':''}</span>
    <span class="supplyRisk" data-risk="${state}">${summary}</span>
   </button>`
 }).join('');
 return new Promise(resolve=>{
  fastPad?.hurry(false);heldSpeed=null;skipStop=false;
  sheet(`<section class="supplyPicker" aria-label="Supply Drop" data-total="${choices.length}" data-best="${best}" data-spark="${!reduced()&&!assist.flash}">
   <header><div>${fieldIcon('perk_supply')} SUPPLY DROP${repeat>1?'<b>×'+repeat+'</b>':''}</div>
    <h2>${px('CHOOSE ONE',true)}</h2></header>
   <div class="supplyChoices">${tiles}</div>
   ${repeat>1?'<p class="supplyRepeat">'+(shieldException?'Delivery Truck doesn’t multiply shields.':'Bonuses shown include ×'+repeat+'.')+'</p>':''}
  </section>`,true);
  const panel=$('.supplyPicker'),buttons=all('.supplyChoices button');
  if(offers.some(Boolean)||choices.some(s=>s.dropKey==='full')){
   const line=panel.querySelector('header>div');
   line.classList.add('dropHead');
   const label=document.createElement('span');
   label.append(...line.childNodes);line.append(label);
   addRunLinks('',line);
   if(offers.some(Boolean))panel.querySelector('header').insertAdjacentHTML('beforeend','<p class="dropHint">Choose a drop to commit. Pick or skip.</p>')
  }
  supplyRevealSound(best);
  contextNote('supplyTip',panel);
  let claimed=false;
  // Reuse the original picker so Back never rolls new offers or grants credit twice.
  function warn(index){
   const row=i=>{
    const [state,summary,short]=results[i],loss=state==='caught';
    const why=loss?(short?tripNum(short)+' m short of safety':'No later drop can save you'):
     ({next:'Choose carefully at the next drop',shield:'A shield saves you',spare:'Spare Tire saves you'})[state]||summary;
    return fieldLine(supplyIcon(choices[i])[0],tripText(choices[i].name),why,loss?guideInk.danger:guideInk.play)
   };
   const actions='<div class="fieldActions"><button class="action alt" id="backDrops">Back to drops</button><button class="action" id="takeAnyway">Take anyway</button></div>';
   const scroll=modal.scrollTop;
   sheet(fieldFrame('You’ll be caught!','danger',row(index)+survivors.map(row).join('')+actions,'','lossWarning dropWarning',''),true);
   const back=$('#backDrops'),take=$('#takeAnyway');
   function resume(confirmed){
    if(claimed||id!==epoch||!modal.open||!back.isConnected)return;
    restoreChoice=null;
    panel.dataset.spark='false';
    $('#sheet').replaceChildren(panel);
    modal.scrollTop=scroll;
    controller.refresh();
    if(confirmed)claim(index);
    else buttons[survivors[0]].focus()
   }
   restoreChoice=()=>resume(false);
   back.onclick=restoreChoice;
   take.onclick=()=>resume(true);
   $('.dropWarning').onkeydown=e=>{
    if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(e.key==='ArrowLeft'?back:take).focus()}
   };
   back.focus({preventScroll:true})
  }
  function select(index){
   if(claimed||id!==epoch||!panel.isConnected||!choices[index])return;
   if(results[index][0]==='caught'&&survivors.length)return warn(index);
   claim(index)
  }
  function claim(index){
   if(claimed||id!==epoch||!panel.isConnected)return;
   claimed=true;
   if(offers[index])return pickService(id,step,choices[index],offers[index],resolve);
   panel.querySelectorAll('button').forEach(b=>b.disabled=true);
   buttons[index].classList.add('taken');
   tone(622,.08,0,'triangle',.11);tone(932,.12,.045,'sine',.09);
   setTimeout(()=>{
    if(panel.isConnected){closeSheet();panel.remove()}
    resolve(choices[index])
   },reduced()?0:170)
  }
  buttons.forEach((b,k)=>b.onclick=()=>select(k));
  panel.onkeydown=e=>{
   if(e.target.closest('.runLinks')){
    if(e.key==='ArrowDown'){e.preventDefault();buttons[0].focus()}
    return
   }
   if(e.key==='ArrowUp'&&e.target===buttons[0]&&panel.querySelector('.runLinks')){
    e.preventDefault();panel.querySelector('.runLinks button').focus();return
   }
   if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return}
   const dir=({ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1})[e.key];
   if(dir){e.preventDefault();const from=Array.from(buttons).indexOf(document.activeElement);buttons[(from+dir+buttons.length)%buttons.length].focus()}
   if(!e.repeat&&/^[1-3]$/.test(e.key))select(Number(e.key)-1)
  };
  buttons[0].focus({preventScroll:true})
 })
}
function stopReceipt(site){
 if(site.skipped)return ['Drop skipped','No deck changes'];
 if(site.segmentFallback)return ['+'+dropCount(site)+' Frenzy segment'+(dropCount(site)===1?'':'s'),'No eligible target'];
 if(site.cashFallback)return ['+$'+dropCount(site),site.dropKey?'No eligible target':'No eligible card'];
 if(site.noTarget)return ['+'+dropCount(site)+' Power',site.dropKey?'No target · Next card':'No eligible card · Next card'];
 if(site.dropKey){
  const n=dropCount(site),s=sides[0];
  if(site.chosen){
   const first=site.chosen[0],label=first.title||first.c.name;
   if(site.dropKey==='lost')return [site.chosen.map(p=>p.c.name).join(' + '),'Draw next hand'];
   if(site.dropKey==='radio')return [label,first.label];
   return [label+' · '+first.label,'Permanent for this run']
  }
  if(site.dropKey==='mine')return ['+$'+Math.min(coins,n*site.amounts.cap),'Double your cash · Up to $'+n*site.amounts.cap];
  if(site.dropKey==='stow')return site.lines(Math.min(n,7-handSize,s.deck.length+s.pile.length));
  if(site.dropKey==='paint')return site.lines(Math.min(n,s.hand.filter(c=>!hasPrint(c,'wild')).length));
  if(site.dropKey==='joy')return site.lines(Math.min(n,joyridePool().length));
  return site.lines(n)
 }
 if(site.edit)return site.chosen?[site.name,site.chosen.length===1?site.chosen[0].c.name+' · '+site.chosen[0].label:site.chosen.length+' cards updated']:serviceReceipt(site);
 const count=dropCount(site),{rule,name,n}=site;
 if(site.action.project){
  const driver=sides[0],bus={redraws:driver.redraws,shield:driver.shield,backupShield:driver.backupShield};
  const preview={bus,positions:pos.slice(),shift:(i,m)=>shiftHorse(i,m,true,preview)};
  for(let i=0;i<count;i++)site.action.project(preview,n,i);
  const shields=s=>Number(!!s.shield)+Number(s.backupShield||0);
  const draws=bus.redraws-driver.redraws,armor=shields(bus)-shields(driver);
  const travel=preview.positions[0]-pos[0],chase=preview.positions[1]-pos[1];
  const gain=(v,unit)=>(v>0?'+':'−')+Math.abs(v)+' '+unit+(Math.abs(v)===1?'':'s');
  if(draws||armor){
   const protection=armor?gain(armor,'shield'):'Shield already active';
   if(draws)return [gain(draws,'redraw'),name==='Daybreak'?protection+(armor?' this route only':''):''];
   return [protection+' this route only','Block a catch and regain a '+tuning.shieldLead+'% lead']
  }
  if(chase<0)return ['Threat pushed back '+tripNum(-chase)+' m',travel?'You advance '+tripNum(travel)+' m':''];
  if(chase>0)return ['Clogger advances '+tripNum(chase)+' m'];
  if(travel){
   const effect=(travel<0?'Move back ':'Advance ')+tripNum(Math.abs(travel))+' m';
   if(name!=='Cashback')return [effect,''];
   if(preview.positions[0]===finishSpace)return [effect,'Reaches the finish'];
   // Use the projected gain so repeat effects are included in the rate.
   const used=Math.min(5,bus.redraws);
   return [effect,used+' redraw'+(used===1?'':'s')+(bus.redraws>used?' (max)':'')+' × '+tripNum(travel/used)+' m']
  }
  if(name==='Ambush')return ['No redraws to lose'];
  if(name==='Cashback'&&!bus.redraws)return ['No redraws left','No extra distance'];
  if(shieldDrop(site))return ['Shield already active','No extra shield'];
  return [pos[0]===finishSpace?'Already at the finish':'Already at the start']
 }
 const move=(v,target)=>['+'+v*count+' Power',target];
 if(rule===3)return move(n,'On your next card');
 if([5,6,7,8,11,12,13,14,15,22].includes(rule))return move(n,'On your next '+typeName(site.target));
 if(rule===21)return move(n,'All Insects for this route');
 if(rule===16)return ['+'+2*count+' Echoes','On your next card'];
 switch(name){
  case 'Fog Bank':return ['Threat −'+supplyTune.slow+'% speed',sides[1].fog?'Extends fog by '+turnCount(supplyTune.turns*count):turnCount(supplyTune.turns*count)+' starting now'];
  case 'Trail Feast':return move(supplyTune.power,'Each animal next hand');
  case 'Wild Rhythm':return ['+'+tenth(supplyTune.frenzy*count)+' Frenzy','Per Echo next hand'];
  case 'Howling Pass':return ['+'+tenth(howlAmount*count)+' Frenzy','On your next hand'];
  case 'Parade':return move(5,'On your next card');
  case 'Paint Spill':return move(3,'Red and Blue cards for this route');
  case 'Duck Pond':return move(3,'All Fish for this route');
  case 'Hot Honey':return move(4,'All Insects for this route');
  case 'Uplink':return ['×3 Power',count===1?'On your next card':'On your next '+count+' cards'];
  case 'Footprints':return ['+1 Echo each','On your next '+3*count+' cards'];
  case 'Encore':return ['+'+2*count+' Echoes','On your next card'];
  case 'Reverser':return ['Move backward','On your next card'];
  default:return [site.desc]
 }
}
function renderStop(stop,site,receipt){
 const [effect,detail]=receipt||stopReceipt(site);
 stop.dataset.event=site.bad?'block':'drop';
 if(site.bad)delete stop.dataset.grade;else stop.dataset.grade=site.rarity??0;
 stop.querySelector('.contextNote')?.remove();if(site.bad)contextNote('blockTip',stop);
 stop.querySelector('small').textContent=(site.bad?eventLabel(site).toUpperCase():rarities[site.rarity??0].toUpperCase()+(shownDropCount(site)>1?' ×'+shownDropCount(site):''))+' · '+site.name;
 stop.querySelector('strong').textContent=effect;
 stop.querySelector('.stopDetail').textContent=detail||'';
 const boosted=deliveryLine(site,effect,detail);
 for(const [key,sel] of [['effect','strong'],['detail','.stopDetail']]){
  const line=stop.querySelector(sel);
  line.classList.toggle('truckBoost',key===boosted);
  if(key===boosted)line.insertAdjacentHTML('afterbegin',deliveryMark())
 }
 stop.style.setProperty('--effect-size',Math.min(8,146/effect.length)+'cqw')
}
async function resolveRoadblocks(id,mix,step=0){
 const stop=$('#roadStop');
 while(roadblockDue()){
  const g=all('.gate')[gate];let site=gates[gate];
  if(site.bad&&(site.bypassed||hijacked())){
   gate++;record((site.bypassed?'Detour':'Hijack')+' bypassed '+site.name);
   if(site.bypassed)perkNotice('Detour · Skipped '+site.name);
   if(gate+visibleGates-1<gates.length)showSite(gate+visibleGates-1);
   updateGatePreview();continue
  }
  animate(g,'hit');if(site.bad)roadblockCue(true);
  if(!site.bad){
   stop.hidden=true;
   site=await chooseSupply(id,step);
   if(id!==epoch)return;
   if(site.name===fogBank.name&&!sides[1].fog)step=fogStep(step);
   if(site.dropKey==='time')step=0;
   gates[gate]=site
  }
  gate++;
  skipStop=false;renderStop(stop,site);
  const reveal=gate+visibleGates-1;
  if(reveal<gates.length){
   showSite(reveal);
   animate(all('.gate')[reveal],'flip')
  }
  updateGatePreview();
  record(eventLabel(site)+' '+gate+' · '+threshold(gate-1)+' m · '+site.name+' · '+(site.skipped?'Skipped':site.desc));
  $('#message').textContent='Stop '+gate+' of '+gates.length+' · '+tripNum(threshold(gate-1))+' m';
  stop.hidden=false;
  animate(stop,'arrive');
  showPiles();
  await handWait(site.bad?1400:320);if(id!==epoch)return;
  const prior=sides[0].lastDraw,previous=pos[0],priorThreat=pos[1],repeats=dropCount(site);
  for(let n=0;!site.skipped&&n<repeats;n++){
   if(n){roadblockCue(false);animate(stop,'arrive')}
   if(!n&&site.chosen&&site.edit)applyService(site,site.chosen);
   const receipt=site.action(site.n,n);
   if(site.dropKey&&Array.isArray(receipt))renderStop(stop,site,receipt);
   if(site.bad){payHazard(sides[0]);jumpStarter(sides[0])}
   else if(work(93)&&sides[0].hand.length){
    const low=sides[0].hand.reduce((a,b)=>a.base<=b.base?a:b);
    const [gain]=raiseDeckStars([low],wv(93)*wc(93));
    if(gain)modGain(workId(93),low.name,gain.before.base+'★',gain.after.base+'★')
   }
   sides.forEach((s,i)=>{s.gateCharms=(s.gateCharms||[]).concat(matchingCharms(i,4));s.nextMove+=triggerCharm(i,4)})
  }
  if(pos[1]!==priorThreat)movementCue(room,pos[1]-priorThreat,500,site.bad);
  if(trip&&!site.skipped)trip[site.bad?'blocks':'drops']++;
  if(site.chosen)delete site.chosen;
  if(!site.bad&&!site.skipped){addImpact(strategy('supply'),'drops',repeats-truckRepeats());if(repeats>truckRepeats())legendary(strategy('supply'))}
  const delta=pos[0]-previous,rec=trip?.turns?.at(-1);
  if(delta<0&&rec){
   const before=rec.m-(rec.loss||0);
   rec.loss=(rec.loss||0)-delta;trip.lastCause=site.name+' −'+(-delta)+' m';
   stop.querySelector('.stopDetail').textContent='Hand total '+tripNum(before)+' → '+tripNum(before+delta)+' m';
   $('#message').textContent=trip.lastCause;
   if(!reduced())animate(stop,'hit')
  }
  showStreaks(sides[0]);
  renderEffects(activeEffects(sides));
  const next=sides[0].lastDraw;
  if(next!==prior&&next.shuffled){await mix(next.shuffled);if(id!==epoch)return}
  showPiles();
  $('#leftover').textContent=(redrawLocked()?'🔒':'×')+sides[0].redraws;
  if(stop.querySelector('.contextNote')){
   while(!skipStop&&id===epoch&&!stop.hidden)await new Promise(resolve=>setTimeout(resolve,70))
  }else await handWait(site.bad?1800:780);
  if(id!==epoch)return;
  skipStop=false;g.classList.add('spent');
  if((caught||pos[0]>=finishSpace))break
 }
 stop.hidden=true
}



