function lastStand(r){
 const last=r.races.at(-1),short=r.lastNeed||Math.max(1,Math.min(finishSpace-pos[0],pos[1]-pos[0]+1));
 const line=r.lastCause?tripText(r.lastCause):room.boss&&chargedBosses[room.boss.key]&&surgeTurn(turn)?'Boss strike':sides[1].lastAdvance?'Surge +'+tripNum(sides[1].lastAdvance)+' m':'Final hand';
 return `<div class="stand"><div class="caughtTop">${storm(room.build.hazard)}<div><small>${tripText(last.name)} · ${line}</small><b>${tripNum(short)} m short of safety</b></div></div>
 <div class="standRoad"><i style="width:${Math.min(100,100*last.meters/last.length)}%"></i></div>
 <div class="standPair"><b>${Math.floor(100*last.meters/last.length)}% traveled</b><span>${tripNum(last.length-last.meters)} m to finish</span></div>
 <div class="lastCards">${(r.lastCrew||[]).map(c=>`<i style="background:${colors[c.s]}">${sprite('0 0 16 16',portrait(c.animal),'buddy')}</i>`).join('')}<small>Last hand<br><b>+${tripNum(r.lastMeters)} m</b></small></div></div>`
}


function veteranCrew(){
 return refuge.residents.slice(-4).map(r=>({animal:r.animal}))
}

function horn(){
 tone(349,.19,0,'square',.028);tone(440,.16,0,'triangle',.08);
 tone(523,.32,.13,'square',.025);tone(659,.33,.13,'triangle',.08)
}
function engineSound(pitch,end,duration,stormy=false){
 if(muted||!window.AudioContext)return;
 unlockAudio();
 const t=audio.currentTime,o=audio.createOscillator(),amp=audio.createGain(),lp=audio.createBiquadFilter();
 o.type=stormy?'sawtooth':'triangle';lp.frequency.value=stormy?340:680;
 o.frequency.setValueAtTime(pitch,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 amp.gain.setValueAtTime(.001,t);amp.gain.exponentialRampToValueAtTime(stormy?.075:.13,t+.035);amp.gain.exponentialRampToValueAtTime(.001,t+duration);
 o.connect(lp);lp.connect(amp);amp.connect(fxBus);o.start(t);o.stop(t+duration+.02)
}
function applyWeather(){
 [...rivals,...bosses].forEach((b,n)=>{
 b.hazard=n;if(n<6)b.speed=[(h,s)=>(turn-1)*10,(h,s)=>h.filter(c=>c.base>=3).length*15,(h,s)=>h.filter(c=>c.type===1).length*20,(h,s)=>turn%3===0?100:0,(h,s)=>h.filter(c=>c.base===1).length*15,(h,s)=>turn%2===0?30:0][n];if(n<6||b.name===defaults[3][n-6][1])b.name=threats[n][0];
 if(n===7)b.effect=b.effect.replace('The Baron',b.name);
 });
 for(const site of [...starterSites,...wildSites,...allSites]){
 site.desc=site.desc.replace(/both horses/gi,'Both sides').replace('the two horses’ positions','positions').replace('Your horse','Your ride').replace(/horse/g,'side');
 if(site.name==='Cell Block')site.name='Lava Field'
 }
}
function weatherBadge(r){
 const b=r.build;
 return '<div class="warning" style="--hot:'+threats[b.hazard][1]+'">'+storm(b.hazard)+'<div><strong>'+b.name+'</strong>'+ruleCopy(r,r.row==null?stage:mapFor(r))+'</div></div>'
}
const powerNames=['Treadmill','Wing lift','Tail drive','Hydro jet','Gear crew'];
function mechanism(c){
 const cog=(x,y,r)=>'<g transform="translate('+x+' '+y+')"><g class="hub">'+repeatArt(8,i=>'<g transform="rotate('+i*45+')">'+rect(-r*.2,-r,r*.4,r*.45,gold)+'</g>')+roundel(0,0,r*.75,'#de6c35')+roundel(0,0,r*.51,gold)+roundel(0,0,r*.24,ink)+'</g></g>';
 const fan='<g transform="translate(20 20)"><g class="hub">'+repeatArt(6,i=>'<g transform="rotate('+i*60+')">'+pathD('M0 0L2 -16L10 -13L7 -6Z','#77efff')+'</g>')+'</g></g>';
 const ring=roundel(20,20,19,ink)+roundel(20,20,17,'#274363');
 const drive=[
 '<g transform="translate(20 20)"><g class="hub">'+repeatArt(14,i=>'<g transform="rotate('+i*360/14+')">'+rect(-1,-17,2,4,gold)+'</g>')+'</g></g>',
 fan+rect(1,32,38,2,cream),
 cog(19,20,18),
 fan+repeatArt(5,i=>roundel(4+i*8,30+i%2*3,2,'#89ffff')),
 cog(12,26,11)+cog(29,15,10)
 ][c.type<0?0:c.type];
 return sprite('0 0 40 40',ring+drive+'<g class="workAnimal">'+portrait(c.animal,7,5,26)+'</g>','machine')
}
// Road movement is shared by forecasts and the live turn.
// Roadblocks that change this surge share one action between the live game and forecast.
// Project only movement, shields and redraws. Never draw cards, fire charms or roll RNG here.
function routeAction(effect){
 const action=(n,repeat=0)=>effect({bus:sides[0],positions:pos,shift:(i,m)=>shiftHorse(i,m,true)},n,repeat);
 action.project=effect;
 return action
}
function surgeOutcome(bus,front,shield){
 if(bus>=finishSpace)return 'escape';
 if(bus>front)return 'safe';
 return shield?'shield':ownsStyle('spare')?'spare':'caught'
}
// Explore real stop choices without rolling new offers, dealing or mutating the run.
// Each branch carries its own redraw count, fog, protection and high-water mark.
function projectStops(start,positions,bus,step,fog,high,forced=null){
 const paths=[];
 function walk(index,where,driver,speed,inFog,peak,choice){
  if(index>=gates.length||where[0]>=finishSpace||peak<threshold(index)){
   const front=where[1]+speed,lead=where[0]-front;
   paths.push({outcome:surgeOutcome(where[0],front,driver.shield),front,lead,choice,next:index,high:peak});
   return
  }
  const options=index===start&&forced?[forced]:supplyOptions(index);
  for(const site of options){
   const copy=where.slice(),rider={...driver};
   const env={bus:rider,positions:copy,shift:(i,m)=>shiftHorse(i,m,true,env)};
   const mist=site.name===fogBank.name;
   for(let n=0;n<dropCount(site);n++)site.action.project?.(env,site.n,n);
   walk(index+1,copy,rider,site.dropKey==='time'?0:mist&&!inFog?fogStep(speed):speed,inFog||mist,Math.max(peak,copy[0]),choice||options.length>1)
  }
 }
 walk(start,positions,bus,step,fog,high,false);
 const caught=paths.filter(x=>x.outcome==='caught'),wins=paths.filter(x=>x.outcome==='escape');
 const minLead=list=>list.reduce((a,b)=>a.lead<b.lead?a:b);
 const best=list=>list.reduce((a,b)=>a.lead>b.lead?a:b);
 let key,state;
 if(caught.length===paths.length){state='caught';key=best(caught)}
 else if(caught.length){state='choice';key=best(paths.filter(x=>x.outcome!=='caught'))}
 else if(wins.length===paths.length){state='escape';key=paths[0]}
 else{
  key=minLead(paths.filter(x=>x.outcome!=='escape'));
  state=key.outcome
 }
 const mixedSave=['shield','spare'].includes(state)&&paths.some(x=>x.outcome!==state);
 return {...key,state,mixedSave,paths}
}
function predictSurge(plan,meters,step){
 const driver=plan.racers[0],positions=[Math.min(finishSpace,Math.max(0,pos[0]+Math.round(meters))),plan.positions[1]];
 return projectStops(gate,positions,{redraws:driver.redraws+turnRedraws,shield:driver.shield,backupShield:driver.backupShield},step,!!plan.racers[1].fog,Math.max(furthest,positions[0]))
}
function survivalForecast(plan,step){
 const distance=Math.round(plan.distance),remaining=finishSpace-pos[0];
 const projected=predictSurge(plan,distance,step);
 if(room.endless){const {paths,...f}=projected,need=Math.max(0,projected.front-pos[0]+1);return {...f,need,short:Math.max(0,need-distance),remaining,variable:false,bestEscape:false}}
 const {state}=projected,saves=state==='shield'||state==='spare';
 let need=state==='caught'||saves?Math.max(0,distance):0;
 const copying=room.trainingCourse||(!hijacked()&&room.build?.key==='clone'&&surgeTurn(turn));
 while(need<remaining){
  const speed=copying?chaseStep(plan,need):step;
  const trial=need===distance?projected:predictSurge(plan,need,speed);
  // A later stop may help, so jump only to the earliest reachable change.
  let gap=remaining-need;
  for(const p of trial.paths){
   if(p.outcome!=='caught'&&(!saves||p.outcome==='safe'||p.outcome==='escape')){gap=0;break}
   const untilGate=p.next<gates.length?threshold(p.next)-p.high:remaining-need;
   gap=Math.min(gap,Math.max(1,Math.min(untilGate,1-p.lead,finishSpace-p.high)))
  }
  if(!gap)break;
  need+=gap
 }
 const {paths,...f}=projected;
 return {...f,need,short:Math.max(0,need-distance),remaining,
  variable:paths.some(p=>p.lead!==f.lead||p.outcome!==f.outcome),bestEscape:paths.some(p=>p.outcome==='escape')}
}
function paintSurvival(plan,step){
 const f=survivalForecast(plan,step),risk=f.state==='caught',tag=$('#survival');
 trackView.forecast=f;
 let main='',detail='',label='';
 if(risk){
  main=f.choice?'Not Safe':'Need '+tripNum(f.need)+' m';detail=tripNum(f.short)+' m short';
  label='You’ll be caught. '+(f.choice?'No drop can save this hand. ':'')+detail+' of safety.'
 }else if(f.state==='choice'){
  main='Drop decides';detail=f.bestEscape?'Can finish':f.outcome==='shield'?'Need shield':f.outcome==='spare'?'Spare Tire':'Best +'+tripNum(f.lead)+' m';
  label='Only some Supply Drop choices keep you safe. '+detail+'.'
 }else if(f.state==='shield'||f.state==='spare'){
  const name=f.state==='shield'?'Shield':'Spare Tire';
  main=f.mixedSave?'Safe · check drop':name+' save';
  detail=f.mixedSave?'May use '+name:'+'+tripNum(f.short)+' m to keep';
  label=f.mixedSave?'Safe, but some choices use your '+name+'.':'Your '+name+' saves you. Move '+tripNum(f.short)+' m more to keep it.'
 }else if(f.state==='escape'){detail='⚑ Escape!';label='You’ll reach the flag this turn.'}
 else if(f.choice){
  main='✓ All safe';detail=(f.variable?'At least +':'Lead +')+tripNum(f.lead)+' m';
  label='Every choice is safe. '+detail+'.'
 }else{
  if(f.need)main='Need '+tripNum(f.need)+' m';
  detail='✓ Safe by '+tripNum(f.lead)+' m';label='Safe by '+tripNum(f.lead)+' m.'
 }
 const text=main?main+' · '+detail:detail;
 if(tag.dataset.label!==text){
  const change=tag.dataset.state!==f.state;
  tag.dataset.label=text;tag.dataset.state=f.state;
  tag.innerHTML=main?'<strong>'+main+'</strong><b>'+detail+'</b>':'<strong class="safeOnly">'+detail+'</strong>';
  if(!reduced()&&!tag.hidden&&change)tag.animate([{transform:'scale(.95)'},{transform:'scale(1.05)',filter:'brightness(1.4)',offset:.45},{transform:'scale(1)'}],{duration:240})
 }
 tag.hidden=false;tag.classList.toggle('long',Math.max(main.length,detail.length)>14);
 tag.title=label;
 $('#play').setAttribute('aria-label','Play '+plan.cards.length+'. '+label);
 $('#controls').dataset.survival=f.state;
 return f
}
function routePosition(){
 if(phase!=='play'||!room)return;
 const here=Math.round(pos[0]),left=Math.max(0,finishSpace-here);
 const metres=x=>x.toLocaleString('en-US')+' m';
 if(room.endless){
  const e=trip.endlessRoad,next=(endlessRegion(here)-e.startRegion+1)*e.span;
  return sheet(fieldFrame('Endless road','road',fieldBanner('Region '+e.region,metres(here)+' traveled')+
   '<progress class="fieldDistance" aria-label="Next region" max="'+e.span+'" value="'+(here%e.span)+'"></progress>'+
   fieldStats([['Next region',metres(next-here)],['Best distance',metres(Math.max(here,e.best))],['Power boost','×'+pace]])+
   fieldLine('danger','Entropy','This chase has no finish line. Entropy accelerates every hand and eventually overcomes slowdowns.')))
 }
 sheet(fieldFrame('Route progress','road',fieldBanner(room.track,metres(left)+' to finish')+
  '<progress class="fieldDistance" aria-label="Route progress" max="'+finishSpace+'" value="'+Math.max(0,here)+'"></progress>'+
  fieldStats([['Position',metres(here)],['Finish',metres(finishSpace)],['Power boost','×'+pace]])+fieldMore('Reading the road',chaseHelp())))
}
// The sign compares the projected endpoint with the truck BEFORE this hand.
// Survival uses the truck's projected endpoint, including stops and saves.
function showLanding(chip,f,step){
 chip.hidden=f.state==='escape';
 if(chip.hidden)return;
 const offset=Math.round(f.front-pos[0]),direction=offset>0?'ahead':offset<0?'behind':'';
 const distance=Math.abs(offset),amount=distance.toLocaleString('en-US'),desc=direction?amount+' m '+direction:'At your spot';
 chip.classList.toggle('behind',offset<0);
 chip.classList.toggle('longOffset',distance>=100);
 chip.classList.toggle('hugeOffset',distance>=1000);
 const line=chip.querySelector('small');
 if(line.textContent!==desc){
  if(!direction)line.textContent=desc;
  else{
   const word=document.createElement('span');word.textContent=direction;
   line.replaceChildren(amount+' m ',word)
  }
 }
 const copy=room.build.name+' lands '+(direction?desc+' relative to your current position':'at your current position')+'. Surge of '+step+' m. '+$('#survival').title;
 chip.title=copy;
 chip.setAttribute('aria-label',copy+' Show details.')
}
const speedIcon='<svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M0 1H4L9 7 4 13H0L5 7ZM6 1H10L14 7 10 13H6L11 7Z"/></svg>';
function clearSurgeCue(v){
 clearTimeout(v.cueTimer);
 v.pathFx?.remove();v.pathFx=null
}
function showSurgeCue(v,pip,metres){
 const sign=$('#nextWave'),portrait=$('#enemy .bossMark');
 if(!pip.isConnected||!pip.offsetWidth||!sign.offsetWidth||modal.open||phase!=='play'||v!==trackView||document.hidden)return;
 const a=pip.getBoundingClientRect(),b=sign.getBoundingClientRect();
 const x=a.left+a.width*.5,y=a.bottom,X=b.left+b.width*.5,Y=b.top;
 const path=v.pathFx=document.createElement('div');
 path.className='surgePath';document.body.append(path);
 const still=reduced();
 dangerSound();
 const travel=still?0:fast?155:305;
 if(!still){
  const flash=[{filter:'brightness(1)',scale:1},{filter:'brightness(1.7) drop-shadow(0 0 5px #ff623d)',scale:1.11,offset:.16},{filter:'brightness(1.12)',scale:1.03,offset:.55},{filter:'brightness(1)',scale:1}];
  pip.animate(flash,{duration:690});portrait?.animate(flash,{duration:590});
  for(let k=0;k<10;k++){
   const dot=document.createElement('i');path.append(dot);
   dot.animate([{translate:x+'px '+y+'px',scale:.4},{translate:(X-10)+'px '+(y+31)+'px',scale:1,offset:.5},{translate:X+'px '+Y+'px',scale:.25}],{duration:travel,delay:k*8,fill:'backwards'}).onfinish=()=>dot.remove()
  }
  sign.animate(flash,{duration:545,delay:travel})
 }
 const cue=document.createElement('div');cue.id='burstCue';
 cue.innerHTML=speedIcon+'Surge +'+tripNum(metres)+' m';
 cue.style.left=X+'px';cue.style.top=(Y-7)+'px';
 path.append(cue);
 const half=cue.offsetWidth/2+6;
 cue.style.left=Math.max(half,Math.min(innerWidth-half,X))+'px';
 if(still)setTimeout(()=>path.remove(),1450);
 else cue.animate([{opacity:0,translate:'0 12px',scale:.45},{opacity:1,translate:'0 -3px',scale:1.12,offset:.12},{opacity:1,translate:'none',scale:1,offset:.23},{opacity:1,translate:'none',offset:.77},{opacity:0,translate:'0 -9px'}],{duration:fast?930:1450,delay:travel,fill:'both'}).onfinish=()=>path.remove()
}
// During a drag the badge tracks each slot. Only the settled change can
// fire the warning. Compare rounded, slowed distances, not raw percentages.
function showVillainSpeed(v,bonus){
 const top=$('#enemy .ruleTop');
 if(!top)return;
 let pip=top.querySelector('#speedPip');
 const rule=room.build.surge;
 if(rule?.when.startsWith('if ')&&!hijacked()){
  const line=top.parentElement.querySelector('small');
  const cost=bonus?.cost;
  const text=hazardText(room.build,stage,cost);
  if(line.dataset.rule!==text){line.dataset.rule=text;line.textContent=text}
 }
 if(!bonus||!bonus.enabled){
  if(pip)$('#enemy').setAttribute('aria-label',room.build.name+' · '+top.parentElement.querySelector('small').textContent);
  pip?.remove();clearSurgeCue(v);
  if(room.boss)showIntroBonus(null);
  if(!drag?.art&&bonus)v.lastBoost=null;
  return
 }
 if(!pip){
  pip=document.createElement('span');pip.id='speedPip';top.append(pip)
 }
 const amount=bonus.meters,reading=bonus.detour?'Detour':boostMeters(amount);
 if(room.boss)showIntroBonus(bonus);
 if(pip.dataset.value!==reading||pip.dataset.cost!==String(bonus.cost)){
  pip.dataset.cost=String(bonus.cost);pip.dataset.value=reading;pip.innerHTML=speedIcon+(bonus.detour?'':'Surge ')+reading;
  pip.classList.toggle('idle',!amount);
  pip.classList.toggle('retreat',amount<0);
  $('#enemy').setAttribute('aria-label',room.build.name+' · '+top.parentElement.querySelector('small').textContent+' '+room.build.name+' this turn · '+reading)
 }
 if(drag?.art){clearSurgeCue(v);return}
 const old=v.lastBoost,prior=old?.turn===turn?old:null;
 if(v.forecast.state==='escape')clearSurgeCue(v);
 if(prior&&prior.amount===amount)return;
 v.lastBoost={turn,amount};
 clearSurgeCue(v);
 const gain=amount-Math.max(0,prior?.amount||0);
 if(gain<=0||v.forecast.state==='escape'||stunned||guided)return;
 const delay=prior?55:room.boss?1850:350;
 v.cueTimer=setTimeout(()=>showSurgeCue(v,pip,gain),delay)
}
function boostMeters(n){return (n<0?'−':'+')+tripNum(Math.abs(n))+' m'}
function paintChase(plan){
 const v=trackView,bonus=v.boost={},step=v.step=chaseStep(plan,plan.distance,bonus),chip=$('#nextWave'),shield=plan.racers[0].shield;
 const forecast=paintSurvival(plan,step);
 const finish=forecast.state==='escape',risk=forecast.state==='caught';
 v.arrived=false;v.risk=risk;v.target=forecast.front;
 chip.disabled=false;
 chip.className=finish?'clear':risk?'urgent':(forecast.state==='shield'||forecast.state==='spare')?'saving':!step?'clear':'';
 showLanding(chip,forecast,step);
 showVillainSpeed(v,bonus);
 $('#play').setAttribute('aria-label',$('#play').getAttribute('aria-label')+(forecast.choice?'':' Projected landing at '+(forecast.front+forecast.lead)+' m.'));
 $('#track').classList.toggle('risk',risk);
 $('#track').classList.toggle('protected',!!shield);
 $('#rivalStats').textContent='';
 drawTrack()
}

// Impact starts at physical contact, after the camera has followed the surge.
function catchSound(kind){
 if(muted||!window.AudioContext)return;
 unlockAudio();
 const rock=kind==='stone'||kind==='snow',wet=['spray','acid','bubbles'].includes(kind);
 const space=['beam','void','pixel'].includes(kind);
 const t=audio.currentTime,len=standardMs(1340,760)/1000;
 function sweep(at,span,start,end,vol){
  const osc=audio.createOscillator(),g=audio.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(start,t+at);osc.frequency.exponentialRampToValueAtTime(end,t+at+span);
  g.gain.setValueAtTime(.001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.018);g.gain.exponentialRampToValueAtTime(.001,t+at+span);
  osc.connect(g);g.connect(fxBus);osc.start(t+at);osc.stop(t+at+span+.01)
 }

 // Individual contact accents over the shared impact, synchronized to the chase speed.
 switch(room?.build?.name){
  case 'The Catfather':for(let i=0;i<3;i++)sweep(len*(.42+i*.12),.19,1651,180,.082);break;
  case 'The HOA':for(let i=0;i<4;i++)sweep(len*i*.2,.21,211,61,.15);break;
  case 'The Tooth Fairy':for(let i=0;i<6;i++)sweep(len*(.22+i*.08),.27,1244+i*91,1311+i*87,.045);break;
  case 'The Influencer':for(let i=0;i<3;i++)sweep(len*(.57+i*.08),.14,1180,422,.075);break;
  case 'The Exterminator':sweep(.01,len*.77,346,69,.126);sweep(.03,len*.76,361,71,.061);break;
  case 'Lactose Intolerance':for(let i=0;i<6;i++)sweep(len*(.44+i*.083),.22,145+13*i,501-23*i,.087);break;
 }

 sweep(0,.63,149,31,.29);sweep(len*.32,.82,83,25,.20);
 if(space){sweep(.04,len*.67,165,758,.085);sweep(.06,len*.69,171,780,.065)}
 const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),a=buf.getChannelData(0);
 for(let j=0;j<a.length;j++){
  const p=j/a.length;
  a[j]=(Math.random()*2-1)*(.55+.35*Math.cos(p*(rock?78:wet?21:36))**2)
 }
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 src.buffer=buf;filter.type='lowpass';
 filter.frequency.setValueAtTime(rock?2200:850,t);filter.frequency.exponentialRampToValueAtTime(wet?3200:space?1000:1700,t+len*.37);filter.frequency.exponentialRampToValueAtTime(68,t+len);
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.4,t+.018);gain.gain.linearRampToValueAtTime(.49,t+len*.36);gain.gain.exponentialRampToValueAtTime(.001,t+len);
 src.connect(filter);filter.connect(gain);gain.connect(fxBus);src.start(t)
}
// One deterministic scene per threat. The review player uses this exact renderer.
// Coordinates are relative to the live ride, in road pixels. No gameplay RNG.
function drawFinale(c,id,art,car,p,x,y,width,height,tint){
 const {sin,cos,PI,min,max,abs,floor}=Math,W=c.canvas.width,H=c.canvas.height,
 rnd=i=>{const a=sin(78.233*i+17.31)*43758.545;return a-floor(a)},
 clamp=a=>max(0,min(1,a)),ramp=(a,b)=>clamp((p-a)/(b-a)),s=(a,b)=>{const k=ramp(a,b);return k*k*(3-2*k)},
 ink='#0c0c20',night='#161733',ice='#6ee9ff',red='#ff364d',gold='#ffc843',milk='#fff4ce',white='#ffffff',leaf='#69ef86',violet='#bc7dff',
 t=PI*2*p,u=s(.03,.39),v=s(.33,.61),z=s(.57,.88),out=s(.77,1),a=sin(PI*v),r=width/2;
 const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)},both=f=>{f(-1);f(1)};
 function rect(X,Y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h))}
 function oval(X,Y,R,h,col){if(R<=0||h<=0)return;c.beginPath();c.ellipse(X,Y,R,h,0,0,PI*2);c.fillStyle=col;c.fill()}
 function poly(col,...xy){c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=col;c.fill()}
 function line(col,w,...xy){c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function ring(X,Y,R,h,w,col){if(R<=0||h<=0)return;c.beginPath();c.ellipse(X,Y,R,h,0,0,PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function at(X,Y,rot,scale,draw){if(!scale)return;c.save();c.translate(X,Y);c.rotate(rot);c.scale(scale,scale);draw();c.restore()}
 function fade(k,fn){if(k<=0)return;c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
 function cover(col,k){fade(k,()=>rect(-W,-H,W*2,H*2,col))}
 function glow(X,Y,R,col,k=1){if(R<1)return;fade(k,()=>{const g=c.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,col);g.addColorStop(1,col+(col.length===4?'0':'00'));rect(X-R,Y-R,2*R,2*R,g)})}
 function label(msg,X,Y,size,fg=milk,bg=ink){c.font='900 '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';if(bg){c.strokeStyle=bg;c.lineWidth=3;c.strokeText(msg,X,Y)}c.fillStyle=fg;c.fillText(msg,X,Y)}
 function face(X,Y,w,rot=0){if(w>0&&art?.complete&&art.naturalWidth)at(X,Y,rot,1,()=>c.drawImage(art,-w/2,-w*5/12,w,w*5/6))}
 function ride(X=0,Y=0,rot=0,k=1,squash=1,alpha=1){if(k<=.005)return;fade(alpha,()=>at(X,Y,rot,k,()=>{c.scale(1,squash);c.drawImage(car,-r,-height/2,width,height)}))}
 function split(k,angle=0){both(d=>at(d*k*97,k*42-48*sin(PI*k),k*d*1.9,1,()=>{c.rotate(angle);c.beginPath();c.rect(d<0?-200:0,-150,200,300);c.clip();c.rotate(-angle);ride()}))}
 function confetti(k,col=tint,X=0,Y=0,n=36){if(k<=0||k>=1)return;fade(1-k*k,()=>each(n,i=>{let j=i*2.4,D=(24+130*rnd(i))*k,dx=cos(j)*D,dy=sin(j)*D*.76+44*k*k;line(i%3?col:milk,1+i%3,X+dx*.8,Y+dy*.8,X+dx,Y+dy)}))}
 function strike(k,col=tint,X=0,Y=0){if(k<=0||k>=1)return;glow(X,Y,100,col,sin(PI*k));fade(1-k,()=>{ring(X,Y,100*k,70*k,4,col);each(12,i=>at(X,Y,i*PI/6,k,()=>poly(i%2?milk:col,-6,-13,2,-(65+45*rnd(i)),7,-14)))})}
 function bolt(X,Y,A,B,col,seed){let q=[X,Y];each(8,i=>{let n=(i+1)/9;q.push(X+(A-X)*n+20*rnd(seed+i)-10,Y+(B-Y)*n+10*rnd(seed+18+i)-5)});q.push(A,B);line(col,5,...q);line(white,1.5,...q)}
 function rock(X,Y,k,j,lo='#653244',hi='#ec9860'){at(X,Y,j,k,()=>{poly(ink,-18,-6,-7,-18,12,-13,20,4,8,18,-12,14);poly(lo,-16,-5,-6,-16,10,-11,17,4,7,15,-10,12);poly(hi,-16,-5,-6,-16,10,-11,2,-3,-13,4);poly('#28163177',4,-2,15,3,6,14,-5,10)})}
 function coins(i,k){let X=(rnd(i)*2-1)*195,Y=-y+(H+40)*((k+rnd(i+7))%1)-15;at(X,Y,sin(i+k*8),.6+rnd(i+4),()=>{oval(0,0,9,9,'#a34f2b');oval(0,-2,8,8,gold);ring(0,-2,6,6,1,milk);label('$',0,-2,10,'#9f4130',null)})}
 function water(Y,col='#286adb',foam=ice,tilt=0){for(let i=-220;i<221;i+=3){let h=Y+sin(i*.06+t*2)*5+cos(i*.13-t*3)*2+i*tilt;rect(i,h,3,H+200,foam);rect(i,h+5,3,H+200,col);rect(i,h+14+sin(i*.09+t)*6,3,H+200,'#060b3544')}each(32,i=>{const j=(i*39+160*p)%420-210;rect(j,Y+tilt*j+8+30*rnd(i),3+i%9,2,foam)})}
 function fire(X,Y,w,h,hot=gold){each(35,i=>{let dx=(i/34-.5)*w,f=h*(.62+.18*sin(i*7+t*4)+.22*sin(i*2+t*3));for(let j=0;j<3;j++){const b=(1-j*.3)*f;poly([red,hot,milk][j],X+dx-w/15,Y,X+dx+sin(i+t*3)*11,Y-b,X+dx+w/15,Y)}})}
 function iceSpike(X,Y,h,w){poly('#2173af',X-w,Y,X-w*.75,Y-h*.55,X+2,Y-h,X+w,Y-h*.4,X+w,Y);poly(ice,X-w,Y,X-w*.75,Y-h*.55,X+2,Y-h,X,Y);poly(white,X-w*.75,Y-h*.55,X+2,Y-h,X-3,Y-h*.48)}
 function claw(d,X,Y,k,col){at(X,Y,d*.22,k,()=>{rect(-19,0,38,99,ink);rect(-15,0,30,94,col);each(4,i=>{const q=i*10-20,l=14+(i%3)*4;rect(q,-l,12,l+17,ink);rect(q+2,2-l,8,l+8,col);rect(q+2,1-l,7,5,milk)});rect(d<0?10:-24,-3,14,14,ink);rect(d<0?13:-21,-2,9,10,col)})}
 function tentacle(d,k,col,angle=1){each(45,i=>{let j=i/44,h=13-9*j,X=d*(99-j*82+sin(j*7+t)*19*angle),Y=H-y+25-(H-y+76)*j*k;oval(X,Y,h+2,h+2,ink);oval(X,Y,h,h,col);if(i%4===0)oval(X-d*h*.48,Y,3,2,milk)})}
 function jaws(k,col,point=0){both(d=>{let Y=d*(H*.74*(1-k)+3);rect(-220,Y+(d<0?-H:0),440,H,ink);rect(-210,Y+d*3,420,d*33,col);each(15,i=>{let X=i*28-210;poly(milk,X,Y,X+26,Y,X+14,Y-d*(i%2?24:14));poly('#b3bdcf',X,Y,X+7,Y,X+14,Y-d*(i%2?24:14))});if(d<0)both(j=>{oval(j*43,Y-21,17,10,ink);oval(j*43,Y-21,12,7,gold);rect(j*43-2,Y-29,4,15,ink)})})}
 function vortex(k,col,w=1){glow(0,0,138*k,col);each(13,i=>at(0,0,t*1.8+i*.11,k,()=>{const R=14+i*6;ring(0,0,R*w,R*.53,3,i%3?col:milk)}));oval(0,0,45*k,34*k,ink)}
 function screen(X,Y,w,h,col){rect(X-3,Y-3,w+6,h+6,ink);rect(X,Y,w,h,col);rect(X,Y,w,2,'#ffffff88')}
 function stamp(msg,k,col=red,Y=0){if(k<=0)return;at(0,Y,-.13,1+.6*(1-k),()=>fade(k,()=>{let w=msg.length*12+19;screen(-w/2,-16,w,32,col);rect(-w/2+3,-13,w-6,26,ink);label(msg,0,1,19,col,null)}))}
 c.save();c.imageSmoothingEnabled=false;c.translate(x,y);
 cover('#090722',.52*u);glow(0,0,145,tint,.2*u);oval(0,height*.46,r*.91,6,'#0a071b88');
 switch(id){
  case newThreatIds.Entropy:{
  // Its face rises over the ride. A crack sweeps through the actual sprite,
  // then the scraps leave their grid, spiral inward and fall like sand.
  const m=min(W*.45,H*.74,max(100,width*1.65)),rise=s(0,.31),close=s(.48,.96),
   home=max(-y+m*.36,-height*.92),cy=(H-y+m*.28)*(1-rise)+home*rise,
   center=cy+m*.21,scale=rise*(1-close);
  cover('#030314',.45*rise+.55*z);
  glow(0,cy,m*.97,'#713ccd',scale*.85);
  each(76,i=>{
   const q=t*.03+i*2.4,B=(.17+rnd(i+21)*.84)*m*(1-.88*close);
   const X=Math.round(cos(q)*B),Y=Math.round(sin(q)*B*.62+cy);
   fade(scale*(.3+.7*rnd(i)),()=>rect(X,Y,1+i%3,2,i%3?ice:gold))
  });
  fade(scale,()=>{both(d=>{
   each(14,i=>{
    const q=PI*(.02+.047*i+p*.24),D=m*(.42+.18*rise)*(1-close);
    rect(d*Math.round(sin(q)*D),cy-Math.round(cos(q)*D*.74),2+i%2,i%2?4:2,i%4?violet:gold)
   })
  })});
  face(0,cy,m*scale);
  const sy=height/18,sx=width/25;
  for(let j=0;j<18;j++)for(let i=0;i<25;i++){
   const id=i+j*25,rx=(i-12)*sx,ry=(j-8.5)*sy;
   const q=clamp((p-.085-(17-j)*.009-abs(i-12)*.003-rnd(id)*.095)/.438);
   if(q>=1)continue;
   const B=q*q,arc=sin(q*PI),Y=ry*(1-B)+center*B-(6+20*rnd(id+2))*arc;
   const X=rx*(1-B)+arc*(rx*.8+sin(id*3+q*4)*m*.14);
   if(q<.57){
    c.drawImage(car,i*car.width/25,j*car.height/18,car.width/25,car.height/18,Math.round(X-sx*.5),Math.round(Y-sy*.5),Math.ceil(sx*(1-.52*B)),Math.ceil(sy*(1-.52*B)))
   }else if(rnd(id+423)>.17)rect(X,Y,max(1,5-5*q),max(1,5-5*q),id%7?id%2?ice:milk:gold)
  }
  // The clock itself comes apart. A final star collapses to one dot.
  each(116,i=>{
   const b=i*2.4,dist=(1-close)*m*(.18+.65*rnd(i)),x=dist*cos(b+close*1.7),y=dist*sin(b+close*1.7)*.72;
   fade(s(.4,.7)*(1-out),()=>rect(x,cy+y,1+i%3,1+i%3,[ice,gold,white,violet][i%4]))
  });
  const last=sin(PI*s(.63,.98));
  glow(0,cy,58*last,'#70fff6',last*.75);
  rect(-m*.53*last,cy,m*1.06*last,2*last,milk);
  rect(-1,cy-m*.28*last,2*last,.56*m*last,white);
  cover('#000000',s(.83,.99));c.restore();return
 }

 case 0: // forest fire closes on both sides
  both(d=>fire(d*119,78,141,170*u));ride(0,12*v,-.13*v,1-.34*z,1,1-z);
  fire(0,90,420,170*s(.23,.88));glow(0,10,138,'#ff6722',v);each(80,i=>rect(rnd(i)*400-200,70-((p*2+rnd(i+3))%1)*180,2,5,gold));break;
 case 1:
  ride(0,23*v,.17*v,1,1-.87*v);each(26,i=>{let k=s(.02+i*.018,.35+i*.018),Y=42-(i>>3)*25;rock((i%8-3.5)*49+sin(i)*15,(Y+y+55)*k-y-55,1.3+rnd(i)*.7,k*4+i)});confetti(s(.32,.7),'#db8953');break;
 case 2:
  each(34,i=>{let b=i/33,R=(12+b*b*91)*u;oval(sin(t*2+b*8)*15,55-b*(y+60),R,6+i*.15,i%2?'#655991':'#a49ce3')});
  ride(68*sin(t*2)*v,-(y+62)*s(.26,.92),p*v*15,1-.8*z);each(36,i=>{let q=i/36;line(ice,2,(23+q*68)*cos(t*4+i),47-q*160,(28+q*68)*cos(t*4+i+.6),44-q*160)});break;
 case 3:
  ride(45*v,40*z-43*a,.85*v,1,1,1-z);water(H-y+12-(H-y+68)*s(.11,.83),'#1976cd','#beeaff',.25);each(23,i=>{let X=-216+315*s(.04,.76)+34*cos(i*.14),Y=5-42*sin(i*.14);oval(X-i*5,Y,23,12,i%4?'#56c8ff':milk)});break;
 case 4:
  ride(0,4*v);each(16,i=>iceSpike((i*29%162)-81,54, (67+rnd(i)*54)*s(i*.024,.45+i*.024),15));cover('#d7ffff',z*.42);each(110,i=>rect((rnd(i)*420+800*(1-p))%420-220,(rnd(i+3)*H+p*210)%H-y,5,2,white));break;
 case 5:
  ride(0,-a*30,v,1-z);each(10,i=>{let k=s(i*.035,.35+i*.035),X=(i===5?0:rnd(i)*360-180)+151*(1-k),Y=22-(y+50)*(1-k);poly('#ff642c',X-9,Y-9,X+105,Y-100,X+9,Y+9);glow(X,Y,45,gold);rock(X,Y,i===5?1.75:.82,k*4)});strike(s(.49,.89),gold);confetti(s(.49,1),red);break;
 case 6:
  both(d=>fire(d*99,55,99,u*133));ride(0,-(y+51)*v,7*v,1-.65*v);each(7,i=>{let X=(i-3)*23;fire(X,83,54,(y+128)*s(.19+i*.028,.57+i*.028))});water(35-z*72,'#b32325',gold);break;
 case 7:
  each(13,i=>oval(i*36-210,-y-31+u*48+sin(i)*5,46,19,'#2a214c'));ride(4*sin(t*11)*v,-18*a,0,1-z);both(d=>{if(p>.16&&p<.83)bolt(d*125,-y+20,d*17,3,violet,floor(p*18)+d)});strike(s(.38,.8),ice);confetti(s(.39,.98),violet);break;
 case 8:
  water(41-u*52,'#284695');ride(23*v,-18*u+59*z,-.42*v,1-.29*z);water(H-y-(H-y+66)*s(.13,.86),'#1d66b0',ice,-.04);each(16,i=>{let j=(rnd(i)+p)%1;ring(rnd(i+3)*240-120,52-145*j,5*j,5*j,1,milk)});break;
 case 9:case 47:{
  let boss=id===47,Y=-y-65+(y+13)*u,k=s(.28,.77),R=boss?148:66;
  if(boss){both(d=>face(d*118,Y+24,46));both(d=>bolt(d*118,Y+29,0,4,ice,d+floor(p*15)))}
  fade(u*(1-out),()=>{poly(boss?'#8cfbff77':'#d9ff6377',-15,Y,15,Y,68,60,-68,60);each(9,i=>{let j=(i/9+1-p*2%1)%1;ring(0,Y+j*104,12+49*j,5,2,boss?ice:leaf)})});
  ride(5*sin(29*p)*k,-k*62,k*1.3,1-k);oval(0,Y,R,17,ink);oval(0,Y-5,R-5,14,boss?'#6084bb':'#65ba61');oval(0,Y-14,R*.55,17,ink);oval(0,Y-16,R*.49,12,boss?ice:leaf);each(11,i=>oval((i-5)*R*.16,Y+2,3,3,i===floor(11*p)?red:milk));glow(0,Y+11,27,white);break}
 case 10:vortex(u,violet,1.6);ride(48*v*cos(t*2),39*v*sin(t*2),t*1.5*v,1-s(.21,.76),1+v);ring(0,0,53*u,37*u,4,'#ff944f');break;
 case 11:
  each(16,i=>{let X=i*26-195;rect(X,-y,2,H*s(.01*i,.42+i*.01),'#27f4ee99');for(let j=0;j<6;j++)label((i+j)%2,X,((j*20+p*210+i*33)%H)-y,9,ice,null)});
  face(0,-76+u*27,71);ride(0,0,0,1,1,1-v);each(42,i=>{const X=(i%7-3)*13,Y=(floor(i/7)-3)*11,k=s(.21+i*.007,.55+i*.007);if(k>0)rect(X+sin(i)*k*100,Y-k*(y+15),12,10,i%3?ice:violet)});stamp('OVERRIDE',z,ice);break;
 case 12:
  both(d=>{at(d*104,0,d*.26,1,()=>vortex(.73*u,d>0?ice:violet,.45));each(4,i=>ride(d*i*27*v,sin(i)*11*v,d*i*.2,1-i*.16,1,.28*v*(1-z)))});ride(116*v,-6*v,-.34*v,1-s(.43,.71),1-v*.7);bolt(-104,-36,104,36,ice,floor(t*3));break;
 case 13:
  glow(0,-52,150*u,'#ff8d26');each(24,i=>at(0,-52,i*PI/12+p*.4,u,()=>poly('#ffb62199',-4,-24,0,-187,6,-24)));oval(0,-52,44*u,44*u,gold);ride(0,6*v,0,1,1,1-z);ring(0,-52,190*v,188*v,14,milk);cover('#fff0ab',.91*s(.35,.74));break;
 case 14:{
  const k=s(.04,.56),Y=19-(y+115)*(1-k);ride(0,29*v,0,1,1-.97*v);oval(0,Y-104,110,110,'#756987');oval(-4,Y-108,106,106,'#eadac6');each(14,i=>{const X=cos(i*3)*rnd(i)*77;oval(X,Y-92+sin(i*3)*63,7+i%10,5+i%9,'#b6a5ac')});confetti(s(.46,.9),milk);break}
 case 15:
  both(d=>{let X=d*(246-u*158);rect(X-14,-y,28,H,'#a62a43');poly(milk,X-12,-28,X,-48,X+12,-28,X,-36);each(3,i=>{const j=89+i*30;face(d*(j+140*(1-v)),12+sin(t*4+i)*3,35)})});
  ride(0,14*v,0,1-.45*z);each(14,i=>{const X=(i-6.5)*24;rect(X-8,88-136*v,14,200,night);rect(X-8,88-136*v,3,200,'#83829c')});stamp('DETAINED',z);break;
 case 16:{
  const Y=H-y+10-u*(H-y+69);face(81,-44,67);ride(0,0,0,1-.9*v,1+.42*a,1-z);rect(-54,Y,108,113,'#5ed7c332');both(d=>rect(d*54,Y,3,113,'#6e9eaf'));rect(-59,Y-3,118,9,'#7692ba');rect(-51,Y+8,5,94,'#d9ffff99');fade(u,()=>{rect(-50,50-85*v,100,85*v,'#69ff4599');each(22,i=>ring(rnd(i)*88-44,48-(p*2+rnd(i+2))%1*85*v,2+i%5,3+i%6,1,milk))});rect(-59,Y+109,118,8,'#324260');break}
 case 17:
  ride(-a*68,-a*29,-a*1.2,1-z);both(d=>{const X=d*(255-128*u);at(X,19,-d*.22,1,()=>{screen(-38,-13,76,26,night);oval(0,16,17,17,ink);oval(0,16,10,10,'#975d49')});oval(X*(1-v),6-43*a,13,13,ink);oval(X*(1-v)-4,1-43*a,4,3,'#8686ae')});strike(s(.52,.89),gold);confetti(s(.51,.96),milk);break;
 case 18:
  face(0,-93+62*u,91);ride(0,8*v,0,1-.58*v,.98,1-z);each(34,i=>{const k=s(i*.012,.44+i*.012),X=(rnd(i)*370-185)*(1-k),Y=(rnd(i+6)*H-y)*(1-k);both(d=>poly(ink,X,Y,X+d*14,Y-9*cos(i+t*6),X+d*11,Y+6,X,Y+4))});both(d=>poly(milk,d*40,-y,d*17,-y,d*26,-y+u*(y+14)));cover('#520a29',.45*z);break;
 case 19:
  oval(0,41,117,26,'#10131c');rect(98,31,123,13,night);oval(0,37,100,19,'#734232');fire(0,73,187,55*u);ride(0,-a*(y*.76)+28*z,v*PI*2,1-.38*z,.95,1-z);at(0,-y-78+(y+99)*z,0,1,()=>{oval(0,-3,109,29,'#7d94b7');oval(-11,-11,87,21,'#bed6d7');rect(-21,-43,42,17,ink)});break;
 case 20:{
  water(66-u*43,'#197556','#91df75');
  let X=-306+254*u+305*z;at(X,0,v*.15,1,()=>{oval(-55,11,78,54,ink);oval(-54,7,73,49,'#427d46');oval(-12,-28,21,22,ink);oval(-11,-28,16,16,gold);rect(-14,-42,6,27,ink);rect(-26,19,150,24,ink);rect(-25,21,145,17,'#b3cc63');each(11,i=>poly(milk,-7+i*11,20,i*11,20,-3+i*11,9))});
  ride(254*z,9*v,v*.16,1-.28*v,1-.68*v);at(X-26,-5,-.46*(1-v)+.12*v,1,()=>{rect(0,-26,161,32,ink);rect(0,-22,157,24,'#569e48');rect(2,-23,145,4,'#ace771');oval(139,-24,10,7,ink);each(13,i=>poly(milk,i*12,3,9+i*12,3,i*12+5,15))});face(X-32,-67+v*12,57,-.16);confetti(s(.48,.89),leaf);water(57-16*z,'#196751','#85e477');break}
 case 21:{
  face(0,-y-53+u*(y-6),124);ride(0,24*v,.09*v,1,1-.92*v);both(d=>at(d*(149-88*u),-y-96+(y+85)*s(.23,.53),d*.13,1.4,()=>{rect(-27,-119,54,118,'#422e36');screen(-32,-30,64,51,'#593832');each(4,i=>{screen(-29+i*15,-6,12,25,'#a15840');rect(-28+i*15,9,10,6,'#e1905f')});screen(-13,-23,39,13,'#bf754a')}));confetti(s(.46,.94),'#e5bb83');break}
 case 22:
  both(d=>tentacle(d,u,'#933bc7'));ride(0,(H-y+50)*z,-v*.5,1-.25*v);both(d=>tentacle(d,s(.14,.55)*(1-.77*z),'#da60db',-1));water(58-v*43,'#275ea3',ice);break;
 case 23:
  oval(0,28,112*u,41*u,ink);each(28,i=>{let j=i*PI/14;at(98*cos(j),28+37*sin(j),j+PI*.5,u,()=>poly(gold,-13,8,0,-21,13,8))});ride(0,36*v,-v*.27,1-v);face(0,135-147*z,146);each(75,i=>rect(rnd(i)*269-135,57-123*rnd(i+2)*sin(p*PI),4,3,gold));break;
 case 24:
  face(113,-113+76*u,94,-.21);ride(-35*v,-a*17,-v*.5,1-z);at(94,-22,-1.98,1,()=>fire(0,0,46,239*s(.19,.56)));fire(0,75,270,121*z);glow(0,0,142,'#ff5229',v);break;
 case 25:
  face(-111,-18,95*u);ride(129*v,0,v*4,1-v);at(-249+546*s(.14,.85),0,7*p,1,()=>{oval(0,0,75,75,'#6bafdf');oval(-3,-4,71,71,'#cdffff');each(17,i=>oval(cos(i*5)*48,sin(i*5)*46,10,6,'#9ce2f8'))});confetti(s(.41,.88),white);break;
 case 26:
  each(3,i=>{const X=(i-1)*105,Y=-134+u*(i===1?71:119);line('#185358',23,X+28,-y,X,Y);face(X,Y,68,sin(t+i)*.21);if(v)bolt(X,Y+10,0,6,leaf,i+floor(t*3))});ride(0,0,0,1-z);glow(0,0,77,leaf,v);each(27,i=>oval(80*cos(i*3)*v,40*sin(i*3)*v,20*z,18*z,'#67e74fbb'));break;
 case 27:
  each(8,i=>face(i*44-161,-y-24+(y+40)*s(.04*i,.52+i*.04),48,sin(i+t*3)*.2));ride(0,79*z,.34*v,1-.45*z);each(10,i=>claw(i%2?1:-1,i*31-141,132-127*s(i*.03,.66+i*.019),.78,'#81ba63'));break;
 case 28:{
  const k=s(.19,.62);ride((1-v)*5*sin(t*12),0,0,1,1,1-v);each(14,i=>{let b=s(i*.016,.22+i*.016);rect(-x,-y+i*H/14,W*b,H/14+1,'#104bba')});
  fade(u,()=>{each(10,i=>oval(14*cos(t*2+i*.47),-29+14*sin(t*2+i*.47),2,2,white));label('Working on updates',0,0,14,white,null);label((1+floor(98*k))+'% complete',0,18,11,white,null);rect(-76,32,152,4,'#072783');rect(-76,32,150*k,4,ice)});stamp('RESTARTING',z,milk,57);break}
 case 29:
  face(0,-y-74+u*(y+31),135);both(d=>{line(milk,2,d*123,-y,d*38+v*d*19,-23-59*z);line(milk,2,d*75,-y,d*27,13-59*z)});ride(sin(t*3)*v*18,-(y+46)*z,sin(t*4)*v*.5,1-.22*z);both(d=>rect(d<0?-x:W-x-W*.5*z,-y,W*.5*z,H,'#641036'));break;
 case 30:{
  face(82,-34,98*u);ride(0,0,0,1,1,1-v);fade(v,()=>split(z,.43));at(135-289*v,5,-.57,1,()=>{rect(-3,-112,6,222,'#ae764e');poly(ice,0,-48,-44,-52,-125,-16,-80,-55,-41,-72,0,-67);line(milk,4,0,-48,-44,-52,-125,-16)});confetti(s(.49,.92),violet);break}
 case 31:
  ride(0,0,.08*v,1-.24*v);each(13,i=>{let d=i%2?-1:1,k=s(i*.038,.24+i*.038);at(0,i*7-45,d*(.1+rnd(i)*.21),1,()=>{rect(-230*d,-5,305*d*k,13,'#a07d52');rect(-230*d,-5,305*d*k,10,i%2?'#e9cea1':milk)})});both(d=>oval(d*13,-6,6*z,3*z,ink));break;
 case 32:
  face(0,-121+70*u,97,-.11);ride(0,12*v,0,1-.65*z,1,1-z);both(d=>{each(3,i=>{let k=s(i*.108,.27+i*.108);at(d*(267-202*k+i*26),-22+i*31,d*.11,k,()=>{screen(-47,-13,94,26,milk);poly(milk,-d*37,9,-d*53,20,-d*15,9);label((d>0?['MANAGER!','REFUND!','NOW!']:['EXCUSE ME','ONE STAR','REPORT!'])[i],0,0,13,ink,null)})})});stamp('BANNED',s(.49,.79),'#ff6d99');break;
 case 33:
  ride(0,29*v,.12*v,1,1-v*.96);at(0,-y-131+(y+121)*s(.09,.53),0,1,()=>{rect(-37,-157,74,162,'#376446');oval(0,0,71,32,ink);each(3,i=>{let q=i*47-47;oval(q,3,21,27,'#698e35');poly(milk,q-12,12,q+11,12,q,40)})});confetti(s(.44,.92),'#cf9654');break;
 case 34:
  ride(0,0,sin(t*7)*.08*v,1-.66*z);each(54,i=>{let j=i*2.4+t*2,R=(190+rnd(i)*88)*(1-s(i*.004,.6+i*.004))+rnd(i+3)*54;at(cos(j)*R,sin(j)*R*.71,j,1,()=>{oval(0,-6,6,3,white);oval(0,0,10,6,ink);rect(-4,-5,3,10,gold);rect(1,-5,3,10,gold)})});break;
 case 35:
  cover(ink,.83*u);glow(0,0,95,red,.72*u);face(0,-y-50+(y+18)*u,133,.08);split(s(.51,.84),.7);each(3,i=>{let k=s(.27+i*.116,.41+i*.116);if(!k)return;let X=i*36-32;poly(red,X+54,-75,X+70,-68,X+60-136*k,-75+151*k);line(milk,2,X+62,-71,X+60-136*k,-75+151*k)});cover(ink,out);break;
 case 36:
  ride(0,0,0,1-v*.85);each(12,i=>{const j=i*2.4,R=223*(1-s(i*.016,.53+i*.016))+42;face(R*cos(j),R*sin(j)*.68,54,j*.2)});confetti(s(.37,.93),'#ff6aba');face(0,0,z*151,.13*sin(t*3));break;
 case 37:
  ride(0,39*z,-.14*v,1-.54*z);each(42,i=>{let d=i%2?-1:1,X=d*(244-365*s(.006*i,.47+.012*i)),Y=rnd(i)*66-24;line('#e2778b',2,X,Y,X+22*d,Y+3,X+37*d,Y-6);oval(X,Y,15,9,'#524355');oval(X-7*d,Y-8,5,5,'#bc8487');rect(X-11*d,Y-3,3,3,red)});face(0,111-110*z,128);break;
 case 38:
  each(7,i=>face((rnd(i)*300-150),-y-45+u*(y+41)+z*133,45+i*3,.32));ride(0,-63*v,-.15*v,1-z);at(0,121-155*s(.25,.74),-.1,1,()=>{poly('#365486',-87,13,0,-82,87,13,57,113,-57,113);oval(0,17,58,42,ink);each(9,i=>{const X=i*11-44,Y=26*Math.sqrt(1-(X/51)**2);both(d=>poly(white,X-5,17+d*Y,X+5,17+d*Y,X,17+d*(Y-15)))})});break;
 case 39:
  ride(0,25*v,0,1-.1*v,1-v*.89,1-z);each(80,i=>{let X=rnd(i)*410-205,Y=(p*2+rnd(i+7))%1*(y+45)-y;line(leaf,2,X,Y,X+4,Y-17);if(abs(X)<60)rect(X,24+(i%5)-48*(1-v),4,12*v,'#bfff49')});water(75-50*v,'#4e9135','#d4ff62');each(15,i=>oval(rnd(i)*120-60,27-(p*2+rnd(i+38))%1*62*z,12*z,13*z,'#c3ff8c77'));break;
 case 40:
  both(d=>{let X=d*(211-158*u);at(X,0,-d*.11,1,()=>{screen(-44,-65,88,127,'#5577ac');fade(.64,()=>ride(0,0,0,.68));poly('#ccffff66',-44,-61,-12,-61,44,26,44,59);rect(-44,-62,3,121,ice)})});ride(0,0,0,1,1,1-z);each(17,i=>{let j=i*2.4;line(white,1,0,0,29*v*cos(j),35*v*sin(j),130*v*cos(j+.19),130*v*sin(j+.19));at(z*144*cos(j),z*132*sin(j),j+z, v,()=>poly('#abedffbb',0,0,25,-4,39,23))});break;
 case 41:{
  cover(night,u*.72);each(16,i=>rect(i*24-180,-y,1,H,'#879edd30'));each(9,i=>rect(-190,-80+i*20,380,1,'#879edd30'));each(21,i=>coins(i,p*.92));let X=-177+318*s(0,.81),Y=-44+sin(t*4)*12+143*s(.34,.78);
  const q=[-200,0];for(let j=1;j<40;j++){let m=-200+j*10;if(m>X)break;q.push(m,m<0?-36+19*sin(m*.09):-46+m*.94)}q.push(X,Y);line(ink,11,...q);line(red,6,...q);poly(red,X+6,Y+15,X-22,Y-2,X+7,Y-18);
  ride(67*v,139*s(.39,.84),1.9*v,1-.59*v);stamp('-99.9%',s(.54,.83));break}
 case 42:
  face(0,-76+u*50,126);ride(0,-34*v,-.15*v,1-v);both(d=>each(10,i=>{let X=d*(214-u*(112+i*11));line('#663939',9,X+d*70,95,X,43,X-d*26,-22-i*4);oval(X-d*26,-22-i*4,15,9,'#45983c')}));jaws(z,'#6f4224');break;
 case 43:
  ride(0,20*v,v*.2,1-.6*z);each(8,i=>at(0,6,t*.45+i*PI/4,1,()=>{let Y=-304+305*s(i*.023,.49+i*.023);poly('#c25e26',-47,Y-106,47,Y-106,0,Y);poly(gold,-41,Y-94,41,Y-94,0,Y);oval(-12,Y-73,12,12,'#c93433');oval(10,Y-51,10,10,'#d33833');rect(-29,Y-91,51,3,milk)}));face(0,0,99*z);break;
 case 44:
  each(36,i=>{let j=(p*1.12+rnd(i))%1;at(rnd(i+3)*390-195,j*H-y,sin(i+t)*.45,1,()=>{screen(-19,-9,38,18,'#52b475');label('$',0,0,14,milk)})});
  ride(0,37*z,0,1-v*.68);at(0,135-93*u,0,1,()=>{screen(-93,-19,186,104,'#32445a');screen(-83,-9,166,23,ink);each(10,i=>rect(i*17-80,-7,9,14,'#adb1b3'));screen(-83,20,166,18,'#163636')});at(0,-y-84+(y+63)*v,0,1,()=>{screen(-67,-95,134,91,milk);label('TOTAL DUE',0,-73,14,ink,null);label('EVERYTHING',0,-50,18,ink,null);each(25,i=>rect(-50+i*4,-35,1+i%3,21,ink))});stamp('REPOSSESSED',z,leaf,14);break;
 case 45:
  oval(0,12,126*u,67*u,white);oval(0,12,109*u,54*u,'#726c81');oval(0,12,101*u,48*u,'#875129');each(10,i=>ring(0,12,10*i*u,4.6*i*u,3,i%2?'#ae602a':'#613527'));ride(38*v*cos(t*2),19*v*sin(t*2)+9,t*v,1-s(.21,.8));each(34,i=>{let R=120*u*(1-(p+rnd(i))%1);oval(R*cos(i+t*2),12+R*.5*sin(i+t*2),6,4,'#e49d43')});oval(0,-55+66*z,129*z,74*z,'#d5e7ef');face(0,6,96*z);break;
 case 46:
  each(6,i=>face(i*60-150,-128+u*95,64));ride(0,12*v,0,1,1-.96*v);at(0,-y-91+(y+104)*s(.11,.59),0,1,()=>{oval(0,-17,110,51,'#df7327');oval(0,-26,105,48,'#ffb740');each(31,i=>oval(87*cos(i*4)*rnd(i),-28-35*rnd(i+5),3,1,milk));rect(-110,1,220,11,leaf);rect(-114,12,228,17,'#77372a');poly(gold,-104,18,112,18,88,27,74,40,42,27,-50,32);face(0,-58,113)});confetti(s(.48,.92),gold);break;
 case 48:
  oval(0,0,85*u,85*u,night);ring(0,0,84*u,84*u,4,gold);each(12,i=>at(0,0,i*PI/6,u,()=>rect(-2,-81,4,11,milk)));both(d=>at(0,0,t*(d>0?3:-1),u,()=>rect(-2,-70,5,78,d>0?red:gold)));
  each(6,i=>ride(sin(t*3-i*.3)*54*v,cos(t*3-i*.3)*41*v,t*3-i*.3,1-z,1,.26));ride(0,0,-t*1.5*v,1-s(.3,.75));face(0,0,113*z);break;
 case 49:
  ride(0,26*v,.21*v,1-z);at(0,-y-53+(y+26)*u,PI,1,()=>{glow(0,0,104,violet);c.scale(-1,1);ride(0,0,0,.6+.6*u);rect(-37,-7,74,9,'#981aff77');both(d=>rect(26*d,-6,9,5,red))});strike(s(.31,.64),violet);confetti(s(.34,.92),ice);break;
 case 50:
  face(0,-112+u*60,88);each(7,i=>{let col=[red,'#ff8a29',gold,leaf,ice,'#6087ff',violet][i];line(col,7,0,-49,(i-3)*71*v,98*v-49);fade(v,()=>{let X=(i-3)*49*z;ride(X,26*z,(i-3)*z*.49,.84-z*.83);glow(X,12,38,col,.71)})});ride(0,0,0,1,1,1-v);strike(s(.39,.93),white);break;
 case 51:
  ride(0,-14*a,.14*u,1-.7*z);jaws(s(.06,.55), '#7da452');confetti(s(.47,.91),gold);cover(ink,z);break;
 case 52:
  both(d=>{tentacle(d,u,'#885dbc');let X=d*(226-119*u);screen(X-38,-56,76,119,ink);for(let Y of [-34,18]){let R=(Y>0?26:13)+sin(t*6)*4;oval(X,Y,R,R,'#635388');ring(X,Y,R,R,3,violet);oval(X,Y,8,8,ice);ring(X,Y,8+104*((p*4)%1),8+104*((p*4)%1),2,'#71eaff99')}});ride(sin(t*7)*v*15,-abs(sin(t*5))*29*v-136*z,sin(t*5)*v,v*.23+1);break;
 case 53:
  face(0,-102+u*61,85,.1);ride(0,9*v,.05*v);each(52,i=>coins(i,p*1.5));each(23,i=>{let X=i*16-176,n=floor(s(.19+rnd(i)*.27,.81)*(9+14*rnd(i+6)));each(n,j=>{rect(X,68-j*6,16,6,'#924129');rect(X,67-j*6,15,4,gold);rect(X+3,67-j*6,4,4,milk)})});break;
 case 54:
  each(45,i=>{let X=rnd(i)*380-190,Y=((p*3+rnd(i+8))%1)*H-y;line(milk,1,X,Y,X,Y+24*v)});ride(0,-(y+79)*v,v*.16,1-v*.82);at(0,112-(y+220)*s(.13,.91),0,1,()=>{fire(0,155,58,121);face(0,0,104)});strike(s(.66,1),gold,0,-43);break;
 case 55:
  water(50-u*44,'#329ae0');ride(0,29*v,0,1,1-.98*v);let duckY=-y-129+(y+124)*s(.03,.57);face(0,duckY,201,.08*sin(t*2));water(75-42*v,'#277fc9',milk);confetti(s(.47,.93),ice);each(28,i=>ring(rnd(i)*350-175,84-160*((p+rnd(i))%1),4+i%10,4+i%10,2,'#deffffaa'));break;
 case 56:
  glow(0,0,151*u,'#ff6031');oval(0,0,78*u,78*u,'#ff8531');oval(-224+224*v,0,74*u,74*u,ink);ride(0,0,0,1-z,1,1-v);cover('#06061b',z*.8);ring(0,0,76*u,76*u,3,'#ff8641');both(d=>oval(d*22,-9,11*z,3*z,red));break;
 case 57:
  face(0,-111+u*68,98);ride(0,0,0,1-.35*v);each(9,i=>each(7,j=>{let X=(i-4)*34,Y=(j-3)*39+i%2*20,k=s(.49-.05*(abs(i-4)+abs(j-3)),.84-.05*(abs(i-4)+abs(j-3)));at(X,Y,0,k,()=>{poly('#f8c032',-22,0,-11,-19,11,-19,22,0,11,19,-11,19);poly('#ac5222',-18,0,-9,-15,9,-15,18,0,9,15,-9,15)})}));face(0,0,99*z);break;
 case 58:
  ride(0,-13*a,-.27*v,1-z);each(5,i=>{const j=i*PI*.4+t*.35,R=197-156*s(i*.056,.44+i*.056);line('#2d8268',24,239*cos(j),239*sin(j),R*cos(j),R*sin(j));face(R*cos(j),R*sin(j),81,-.2*cos(j))});confetti(s(.37,.95),leaf);break;
 case 59:
  both(d=>{fire(118*d,62,107,148*u);face(d*(243-151*u),0,89)});ride(0,-11*v,0,1-z);each(4,i=>{const X=i*31-67;let k=s(.29+i*.054,.58+i*.054);poly(red,X+44,-91,X+59,-91,X+32-79*k,-91+181*k);line(gold,4,X+49,-91,X+32-79*k,-91+181*k)});fire(0,88,306,z*196);break;
 case 60:
  ride(0,21*v,0,1-v);screen(-112,-y-100+(y+59)*u,224,102,'#891b53');at(0,-y-50+(y+62)*u,0,1,()=>{each(3,i=>{let X=(i-1)*68;screen(X-29,-36,58,68,milk);let k=s(.21+i*.12,.46+i*.12);label(k<1?(floor(p*40)+i)%10:(i===2?'6':'7'),X,-2,45,i===2?red:ink,null)});each(14,i=>oval(-99+i*15,-45,3,3,i%2?gold:white))});stamp('BUST',z);break;
 case 61:
  face(0,-155+96*u,128);both(d=>{const X=d*(252-u*139);rect(X-30,-y,60,H,'#8c1b39');poly(gold,X-25,-39,X,-17,X+25,-39,X+25,-24,X,-1,X-25,-24);bolt(X,0,X*(1-v),0,red,4+floor(p*20))});ride(0,0,.16*a,1-v);strike(s(.43,.85),red);each(12,i=>face(i*34-185,143-108*z,42));stamp('CONQUERED',z,gold,-1);break;

 case newThreatIds['The Catfather']:{
  face(104,-y-63+(y+27)*u,83,-.12);
  ride(0,0,0,1,1,1-v);fade(v,()=>split(z,.64));
  const swipe=s(.18,.66);
  at(183-380*swipe,-y-43+(y+121)*swipe,-.74,1.25,()=>{
   rect(-30,-172,60,180,ink);rect(-27,-172,54,180,'#e87929');
   for(let i=-1;i<=1;i++){let X=i*19;oval(X,4,14,21,ink);oval(X,3,11,19,'#ffb24d');poly(milk,X-5,15,X+5,15,X-4,35)}
  });
  each(3,i=>{let X=i*27-27,k=s(.32+i*.04,.6+i*.04);fade(1-out,()=>poly(milk,X+66,-73,X+71,-68,X+68-137*k,-73+154*k))});
  confetti(s(.42,.91),gold);break}
 case newThreatIds['The HOA']:{
  ride(0,15*v,.08*a,1-.3*z,1,1-z);
  both(j=>{rect(j*205,15,-j*207*u,7,'#a87b53');rect(j*205,37,-j*207*u,6,'#a87b53')});
  each(21,i=>{let X=i*18-180,k=s(abs(i-10)*.035,.36+abs(i-10)*.035),Y=H-y+21-(H-y+48)*k;
    poly(milk,X-8,Y+12,X,Y,X+8,Y+12,X+8,Y+121,X-8,Y+121);rect(X+4,Y+9,4,111,'#deb686');rect(X-2,Y+45,3,3,night)
  });
  face(0,-y-85+u*(y+42),77);
  confetti(s(.4,.87),leaf);stamp('VIOLATION',s(.49,.73),red,5);break}
 case newThreatIds['The Tooth Fairy']:{
  const k=s(.27,.81),Y=-y-45+(y+6)*u-(y+58)*s(.58,.94);
  both(j=>{oval(j*47,Y-11+8*sin(t*9),34,10,'#adffffc9');oval(j*38,Y+9,24,8,'#acdbffbd');fade(1-z,()=>line(ice,2,j*23,Y,j*23*(1-k),-(y+76)*k))});
  ride(sin(t*4)*4*k,-(y+76)*k,.14*a,1-.78*k,1,1-z);face(0,Y,74);
  each(24,i=>{const X=rnd(i)*208-104,Q=(p+rnd(i+3))%1,Z=56-Q*138;fade(sin(PI*Q)*u,()=>{rect(X-2,Z,5,1,white);rect(X,Z-2,1,5,white)})});
  at(0,-33+52*z,-a*.41,z,()=>{oval(0,0,29,29,'#ae552e');oval(0,-3,27,27,gold);ring(0,-3,22,22,2,milk);label('$',0,-1,32,'#b55331',null)});
  confetti(s(.52,.9),ice);break}
 case newThreatIds['The Influencer']:{
  at(0,0,.09*u,u,()=>{screen(-59,-74,118,148,night);screen(-53,-67,106,133,'#7440ad');rect(-50,-65,100,18,'#d3508d');rect(-50,37,100,25,milk);label('LIVE',-18,-55,12,white,null);oval(-41,-55,4,4,red)});
  ride(0,5*u,0,1-.45*u,1,1-z);face(15,-35,64*u,.12);
  each(24,i=>{const q=(p*1.67+rnd(i))%1;at((i%2?1:-1)*(66+65*rnd(i+1))+sin(t*3+i)*12,88-186*q,.2*sin(i+t),u*(1-q)*1.32,()=>{
   oval(-5,-3,6,6,red);oval(5,-3,6,6,red);poly(red,-11,-2,11,-2,0,11)
  })});
  cover(white,.5*a);stamp('UNFOLLOWED',s(.5,.76),'#ff78b2',9);break}
 case newThreatIds['The Exterminator']:{
  const X=227-111*u;
  ride(-13*v,12*v,-.21*v,1-.5*v,1-.62*z,1-z);
  at(X,1,-.28,1,()=>{screen(-24,-33,48,101,'#287655');screen(-17,-43,34,12,milk);screen(-32,-54,43,12,'#a9f657');oval(0,8,21,21,milk);face(0,8,47)});
  fade(u,()=>{poly('#c9f44f66',X-39,-42,X-46,-55,-146,-48,-122,59);each(57,i=>{
   const q=(p*3+rnd(i+4))%1;oval(X-42-q*237,-46+q*(rnd(i)*106-14),2+q*11,2+q*10,i%2?'#aee65f88':'#bffda4aa')
  })});
  each(11,i=>{const R=33+rnd(i)*38;line('#57b64b',11*z,0,4,R*cos(i*2.4)*z,4+R*sin(i*2.4)*z);oval(R*cos(i*2.4)*z,4+R*sin(i*2.4)*z,9*z,8*z,leaf)});
  oval(0,4,42*z,26*z,leaf);oval(-11,-11,11*z,4*z,milk);break}
 case newThreatIds['Lactose Intolerance']:{
  const Y=-y-98+(y+78)*s(.06,.54);
  ride(0,21*v,0,1,1-.94*v,1-z);
  at(0,Y,.08*a,1,()=>{
   oval(0,0,90+34*z,51-33*z,'#ee679e');oval(-6,-6,80+34*z,49-33*z,'#ffb4d2');
   each(7,i=>oval((i-3)*(24+9*z),23-14*z,16+6*z,14+3*sin(i+t),'#ff91be'));
   each(21,i=>rect(rnd(i)*129-63,-31+rnd(i+9)*43,7,3,[white,gold,ice][i%3]));
   face(0,-46+18*z,62,-.17)
  });
  each(21,i=>{let R=(63+96*rnd(i))*v;oval(R*cos(i*3),14-(55+rnd(i+4)*52)*a+92*z,5*v,7*v,'#ff95c7')});
  water(H-y+15-(H-y+25)*z,'#ed629e','#ffcfdf');break}

 default: ride(0,47*z,v,1-z);
 }
 const vignette=c.createRadialGradient(0,0,44,0,0,max(180,H*.8));vignette.addColorStop(0,'#03051800');vignette.addColorStop(1,'#030518be');cover(vignette,u);
 cover('#090a1e',out*.47);c.restore()
}


// The camera stays on the actual vehicle and the last hand. The star field
// consumes the board in three waves. No player RNG or screen-capture API.
