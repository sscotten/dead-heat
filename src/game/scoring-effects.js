function weatherKind(n){
 if(n===entropyHazard)return 'void';
 const themed={'Killer Bees':'bees','Queen Swarm':'bees','Rat King':'swarm','Clown Car':'circus','Hungry Forest':'forest','Zombie Horde':'grave','Acid Rain':'acid','Hydra':'spray','Mad Scientist':'bubbles'};
 const shapes=['ember','stone','twister','spray','snow','meteor','ember','twister','spray'];
 return themed[threats[n][0]]||shapes[n]||threatAdditions.find(o=>o.hazard===n)?.weather||extraBosses[n-firstBossSprite].weather
}
function weatherRain(n){
 return '<div class="rain '+weatherKind(n)+'">'+repeatArt(22,i=>'<i style="left:'+((i*43)%100)+'%;animation-delay:-'+(i*.27)+'s;animation-duration:'+(1.05+i%7*.19)+'s"></i>')+'</div>'
}
function trackStyle(){
 const n=room.build.hazard;
 $('#track').style.setProperty('--sky',threats[n][1]);
 // Anchor each pursuer to the measured front, below the vehicle and the route markers.
 $('#frontLine').innerHTML=n>=9?'<div class="pursuer" aria-hidden="true">'+storm(n)+'</div>':'';
 $('#frontLine').classList.toggle('chiefFront',!!room.boss);
 $('#frontLine').classList.toggle('mobFront',n===cloggerSprite||n===obesitySprite);
 $('#frontLine').classList.toggle('glutton',n===obesitySprite);
 $('#drive').hidden=true;
}
function scoringBackdrop(movie){
 const {sky,verge,world}=trackView.view;
 movie.style.background=world.top;
 movie.prepend(sky);
 const strip=document.createElement('div');
 strip.className='speedTrees';
 const bg=document.createElement('canvas');bg.width=390;bg.height=40;
 const pen=bg.getContext('2d');pen.imageSmoothingEnabled=false;
 pen.fillStyle=world.dark;pen.fillRect(0,36,390,4);
 for(let k=0;k<10;k++){
  const x=k*39+8,h=14+(k*31)%19;
  if(verge){
   pen.drawImage(verge[k%2],x,37-h,Math.round(h*.84),h)
  }else{
   pen.fillStyle=world.deep;pen.fillRect(x,37-h/2,h,Math.ceil(h/2));
   pen.fillStyle=world.light;pen.fillRect(x,37-h/2,h,1)
  }
 }
 const copy=bg.cloneNode();copy.getContext('2d').drawImage(bg,0,0);
 strip.append(bg,copy);sky.after(strip)

}
function startDrive(i,plan){
 $('.chiefIntro')?.remove();
 const d=$('#drive'),n=room.build.hazard;
 d.style.removeProperty('--heat');d.className=i?'calamity':'';
 d.innerHTML='<div class="movie">'+weatherRain(n)+'<div class="tar"></div><div class="backwash"></div><div class="actor">'+(i?storm(n):bus(mount.coat,scoredThreatCards(plan).filter(c=>!c.reprise)))+'</div><div class="rush">'+repeatArt(16,k=>'<i style="top:'+(k*37%100)+'%;animation-delay:-'+(k*.045)+'s"></i>')+'</div></div><div class="mechanics"></div><div class="motorText"></div><div class="rev">'+repeatArt(playCards(sides[i]).length+Number(!!sides[i].encore),()=>'<i></i>')+'</div>';
 scoringBackdrop(d.querySelector('.movie'));
 d.hidden=false
}
function workCard(i,k,c,p,repeat=false){
 const d=$('#drive'),stage=d.querySelector('.mechanics'),label=d.querySelector('.motorText');
 d.style.setProperty('--charge',i?threats[room.build.hazard][1]:light[c.s]);
 d.style.setProperty('--speed',(0.82/(k+1+p.echoes*.6))+'s');
 if(!i){
  // Seating does not change while the hand is counting. Keep the existing
  // passengers, and remove overlays added by the previous scoring beat.
  const actor=d.querySelector('.actor');
  if(riding('Sleigh'))actor.querySelector('.pulling')?.classList.remove('pulling');
  else{
   actor.querySelector('.dinoLegs')?.remove();
   const body=actor.querySelector('.suspension');
   if(body){
    // Bird wings, fish jets and insect rotors append to the suspension.
    // Preserve the original vehicle and remove only those temporary parts.
    body._stock??=body.childElementCount;
    while(body.childElementCount>body._stock)body.lastElementChild.remove()
   }
  }
 }
 animatePower(i,c,k); stage.innerHTML=i?'':mechanism(c);
 label.textContent=i?room.build.name:c.name+' · '+(c.name==='T-Rex'?'Dino lift':isChild(c)?'Field trip':powerNames[c.type]||'Road trip');
 d.classList.toggle('dino',!i&&c.name==='T-Rex');
 const segment=d.querySelectorAll('.rev i')[k];
 segment.style.background=i?'var(--sky)':light[c.s];segment.style.boxShadow='0 0 12px '+light[c.s];
 if(repeat)return;
 if(i)engineSound(150,40,.55,true);
 if(!i&&c.type===1)tone(rootHz*2**(scorePhrases[melody][3]/12),.19,.04,'sine',.036);
 if(!i&&c.type===3)for(let z=0;z<3;z++)tone(rootHz*2**(scorePhrases[melody][z]/12),.13,z*.055,'sine',.038);
 if(!reduced())stage.animate([{transform:'scale(.2) rotate(-30deg)'},{transform:'scale(1.12)',offset:.64},{transform:'none'}],{duration:290});
}
function pulseDrive(i,beat,engine=true){
 const d=$('#drive'),actor=d.querySelector('.actor'),machine=d.querySelector('.machine'),boost=!!beat.kind;
 if(reduced()||!actor)return;
 const target=actor.getBoundingClientRect(),source=machine?.getBoundingClientRect()||target,scene=d.getBoundingClientRect();
 if(engine&&boost&&(!beat.rapid||beat.repeat===1))engineSound((i?145:90)+melody*6,i?35:310+noteStep*18,.24,!!i);
 const strength=boost?1.23:1.07;
 actor.animate([{scale:1},{scale:strength,rotate:i?'6deg':'-8deg',filter:'brightness(1.55)',offset:.4},{scale:1}],{duration:265});
 if(machine)machine.animate([{scale:1},{scale:strength,offset:.45},{scale:1}],{duration:220});
 for(let k=0;k<(boost?15:7);k++){
 // Keep the same random sequence for all players, even when skipping sparks.
 const radius=.4+Math.random()*.5;
 if(saveBattery&&k%2)continue;
 const bit=document.createElement('i');bit.className='piston';
 const x=target.left+target.width*.5-scene.left,y=target.top+target.height*.5-scene.top;
 bit.style.left=x+'px';bit.style.top=y+'px';
 d.append(bit);
 const a=k*2.4,r=target.width*radius;
 bit.animate([{transform:'translate('+(source.left+source.width/2-x-scene.left)+'px,'+(source.top+source.height/2-y-scene.top)+'px)'},{transform:'translate(0,0) scale(1.8)',offset:.38},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(180deg)',opacity:0}],{duration:(360+7*k)/handPace,delay:k*4/handPace}).onfinish=()=>bit.remove()
 }
}
function takeOff(i,plan,blaze){
 const d=$('#drive'),actor=d.querySelector('.actor'),go=plan.distance>0;
 d.classList.add('launch');
 d.querySelector('.motorText').textContent=go?(i?room.build.name+'!':blaze?'BEAST MODE!':'FULL THROTTLE!'):plan.distance<0?'SETBACK!':'BLOCKED';
 if(go&&i)movementCue(room,plan.distance,standardMs(900));
 else if(go)routeCue('ride',mount.id,{pitch:standardMs(900)<500?1.16:1});
 if(reduced())return;
 const time=blaze?standardMs(1550,560):standardMs(495);
 actor.animate([{transform:'translateX(0)'},{transform:'translateX(-10%) rotate(-6deg)',offset:.32},{transform:'translateX('+(go?'170%':'-140%')+') rotate('+(go?'-10':'10')+'deg)'}],{duration:time,fill:'forwards',easing:'ease-in'})
}

// Family-specific reactions are cosmetic and never advance the race simulation.
function animatePower(i,c,slot){
 const d=$('#drive'),actor=d.querySelector('.actor');
 const family=i?'danger':['dash','soar','stomp','jet','gears'][c.type<0?0:c.type];
 d.dataset.motion=family;
 const fx=d.querySelector('.backwash');
 const lines=repeatArt(11,x=>'<i style="--n:'+x+';--angle:'+(x-5)*6+'deg;--delay:-'+(x*.17)+'s"></i>');
 fx.innerHTML=lines;
 if(i){
 const n=room.build.hazard;
 if(n===9||n===15||(n>=firstBossSprite&&n<firstBossSprite+extraBosses.length)||[10,12,35,40].includes(n)){
 const kind=n===9||room.boss?.key==='beam'?'tractorLight':n===15||room.boss?.key==='order'?'rally':'vortex';
 fx.insertAdjacentHTML('beforeend','<div class="'+kind+'"></div>');
 }
 if(n>=9){
 const root=[523,165,123,220,392,294][Math.floor((n-9)/6)%6];
 tone(root,.18,0,'triangle',.063);tone(root*(n===9?1.5:1.19),.2,.075,n===15?'square':'sine',.035);
 }
 if([2,7].includes(n))fx.innerHTML+=sprite('0 0 120 90',pathD('M32 0L23 39H33L10 84L48 33H36L57 0Z M94 3L70 34H83L66 70L100 29H86Z',cream),'flashBolt');
 return
 }
 const riders=actor.querySelectorAll('.crewRider,.rocketRider');
 if(riders.length){
  const rider=riders[slot];
  if(rider&&!reduced())rider.animate([{translate:'0 0'},{translate:'0 -4px',filter:'brightness(1.45) drop-shadow(0 0 2px #fff2ad)',offset:.36},{translate:'0 0'}],{duration:390});
  return
 }
 if(riding('Sleigh')){
  // Put the scoring highlight on the animal instead of covering Santa with vehicle parts.
  actor.querySelectorAll('.sledPull')[slot]?.classList.add('pulling');
  return
 }
 const base=actor.querySelector('.suspension');
 if(c.name==='T-Rex'){
 const feet=pathD('M12 3H31L28 8H9L0 3L10 4Z','#2a935c')+'<g class="foot">'+rect(11,6,7,6,ink)+rect(9,11,12,3,ink)+rect(12,6,4,5,'#5ac473')+'</g><g class="foot alt">'+rect(21,5,7,7,ink)+rect(21,11,12,3,ink)+rect(23,6,3,5,'#5ac473')+'</g>'+portrait(c.animal,24,-2,15);
 actor.insertAdjacentHTML('beforeend',sprite('0 0 40 16',feet,'dinoLegs'));engineSound(165,35,.82,true)
 }
 if(c.type===1){
 base.insertAdjacentHTML('beforeend','<g class="flap">'+pathD('M37 23L24 20L11 6L29 10L25 4L43 14L45 21Z',ink)+pathD('M36 21L25 18L16 9L34 14L30 9L41 15L43 20Z',cream)+'</g>')
 }
 if(c.type===3)base.insertAdjacentHTML('beforeend',rect(0,26,13,6,'#58daff')+rect(0,27,4,4,cream));
 if(c.type===4)base.insertAdjacentHTML('beforeend',repeatArt(2,k=>'<g transform="translate('+(13+k*18)+' 5)"><g class="hub">'+rect(-12,-1,24,2,cream)+rect(-1,-4,2,8,'#ffd454')+'</g></g>'));
}
function salute(){if(assist.flash)return;
 if(reduced())return;
 const box=$('.podium');if(!box)return;
 for(let k=0;k<48;k++){
 const q=document.createElement('i');q.className='ribbon';q.style.background=[...light,cream,gold][k%6];q.style.left=(k*43%100)+'%';box.append(q);
 q.animate([{transform:'translateY(-1em)'},{transform:'translate('+Math.sin(k)*5+'em,23em) rotate('+k*43+'deg)',opacity:0}],{duration:1100+Math.random()*900,delay:k*19,fill:'backwards'}).onfinish=()=>q.remove()
 }
}




function rescueNote(passengers,news=[]){
 const node=document.createElement('div');node.className='rescueNote';node.setAttribute('role','status');
 node.innerHTML=passengers.map(c=>sprite('0 0 16 16',portrait(c.animal),'buddy')).join('')+'<div><small>SAFE AT THE SANCTUARY</small>'+(passengers.length>2?passengers.length+' animals rescued':passengers.map(c=>c.name).join(' & '))+(news.length?'<span class="safeDeck">'+tripText(news[0])+'</span>':'')+'<span class="safeDeck">Deck '+(collection.length+passengers.length)+' → '+collection.length+'</span></div>';
 document.body.append(node);sparks(node);
 if(!reduced())node.animate([{transform:'translateY(130%)',opacity:0},{transform:'none',opacity:1,offset:.14},{opacity:1,offset:.85},{opacity:0}],{duration:2150,fill:'forwards'});
 setTimeout(()=>node.remove(),2150)
}










function rankStars(n,s){
 const [w,digit]=glyphs(n,true),scale=Math.min(11.5/7,14/w);
 const shape='M-1.9 -12.4Q0 -16 1.9 -12.4L5.2 -6 12.4 -5Q16.4 -4.3 13.5 -1.4L8.5 3.8 9.6 10.7Q10.4 15 6.7 13.1L0 9.8 -6.7 13.1Q-10.4 15 -9.6 10.7L-8.5 3.8 -13.5 -1.4Q-16.4 -4.3 -12.4 -5L-5.2 -6Z';
 // Keep the displayed frame color when the star flies off the card during scoring.
 return '<g class="rankStar"><path transform="translate(40 14) scale('+26.5/29+')" d="'+shape+'" fill="'+(s===WHITE?'#343458':'#fff7de')+'"/>'+
 '<g color="'+colors[s]+'" transform="translate('+(40-w*scale*.48)+' '+(15-3.51*scale)+') scale('+scale+')">'+digit+'</g></g>'
}
// Extra stars belong to this copy. The species template stays unchanged.
function withStars(c,amount){
 return amount?{...c,base:c.base+amount,extraStars:(c.extraStars||0)+amount}:c
}
const tints=['#8ce7cf','#8cbaff','#ffd164'];
// Keep the legacy tile for custom guide entries with no built-in mod art.
function jewel(n,art,bg){
 const tier=charmTier(n),rim=tints[tier],shine=['#edffdf','#e7efff','#fff4ac'][tier];
 const gem=['#ff8559','#4ce0ee','#c079ff','#ff5256','#64ffd6','#ffbe44','#be8dff','#48e8a9','#ff7aab','#fa8347','#53ffa5','#87dfff','#56a7ff','#ffa738','#ff576d'][pool[n].art??n]||rim;
 const shell='M10 1H22V3H26V6H29V10H31V22H29V26H26V29H22V31H10V29H6V26H3V22H1V10H3V6H6V3H10Z';
 const medallion='<path d="'+shell+'" fill="#101223" stroke="#101223" stroke-width="2"/><path d="'+shell+'" fill="'+rim+'"/>'+
 '<path d="M1 15H31V22H29V26H26V29H22V31H10V29H6V26H3V22H1Z" fill="#22112f" opacity=".48"/>'+
 '<path d="M10 3H22L29 10V22L22 29H10L3 22V10Z" stroke="#311b45" stroke-width="1.6" fill="'+bg+'"/>'+
 '<path fill="'+gem+'" d="M4 11L11 4H21L28 11 24 9 8 9 4 21Z M5 22L10 19 22 19 27 22 21 28H11Z"/>'+
 '<path d="M9 8H23L27 14 24 23 16 26 7 23 5 14Z" fill="#170d39" opacity=".51"/>'+
 '<path fill="'+shine+'" d="M7 6H11V8H7ZM11 4H19V6H11ZM4 10H6V15H4Z M23 24H26V26H23Z"/>'+
 '<g transform="translate(2.7 2.2) scale(2.42)">'+art+'</g>'+
 '<path fill="#fffddd" d="M6 3h2v3h3v2H8v3H6V8H3V6h3Z M25 20h1v2h2v1h-2v2h-1v-2h-2v-1h2Z"/>';
 return '<div class="icon sigil tier'+tier+'" style="--gem:'+gem+';--rim:'+rim+'">'+svg('0 0 32 32',medallion,'shape-rendering="crispEdges"')+'</div>'
}
function powerIcon(o,kind){
 const color=tints[o.rarity],idx=kind===3?ultimates.indexOf(o):o.t;
 const tint=kind===4&&o.t===chorusSlot?'#ff704d':kind===4&&o.t>=5?light[o.t-5]:['#de6796','#7885f4','#40bcaf','#5386e5','#eb9a45'][idx%5]||'#eb9a45';
 const bolt=['M16 5h8l-7 9h6L10 28l4-10H8Z','M5 11h16V7l7 7-7 7v-4H5ZM6 21h11v3H6Z','M6 7l10 3 10-3v12L16 27 6 19Z','M16 4l3 8 9 4-9 3-3 9-3-9-9-3 9-4Z','M7 9h5l6 7-6 7H7l6-7ZM16 9h5l6 7-6 7h-5l6-7Z','M5 10h22v3H5ZM9 15h15v3H9ZM13 20h8v3h-8Z','M12 5H20V11H18V15H23L26 18V21H6V18L9 15H14V11H12ZM7 23H25V26H7Z','M14 5h4v7l6-4 2 4-6 4 6 4-2 4-6-4v7h-4v-7l-6 4-2-4 6-4-6-4 2-4 6 4Z','M16 5l11 10h-6l-5-5-5 5H5ZM16 15l11 10h-6l-5-5-5 5H5Z'];
 bolt.push('M6 14h5l7-6v17l-7-6H6ZM21 11l5 5-5 6-2-2 3-4-3-3Z');
 if(kind===3&&idx>=10)bolt.push(
 'M5 14L14 6V11H19Q27 11 26 25Q22 16 14 17V22Z',
 'M6 8H19Q26 8 23 15H19Q21 12 17 12H6ZM6 15H16V19H6ZM10 22H21V25H10Z',
 'M6 10H19V6L27 13H6ZM26 22H13V26L5 19H26Z',
 'M24 10L27 7V16H18L21 13A6 6 0 1 0 22 19H26A10 10 0 1 1 24 10',
 'M4 16Q16 -1 28 16Q16 33 4 16M11 16A5 5 0 1 0 21 16A5 5 0 1 0 11 16',
 'M6 10H10V22H18V25H6ZM12 6H25V20H12ZM17 9V12H14V15H17V18H20V15H23V12H20V9Z',
 'M6 16L14 8L11 5L14 4L25 15L15 25ZM25 18L28 24L25 27L22 24Z',
 'M6 11L9 7L12 11L9 15ZM13 8L16 4L19 8L16 12ZM20 11L23 7L26 11L23 15ZM9 24V19L16 13L23 19V24Z',
 'M6 7H15V23H6ZM17 9H26V25H17Z',
 'M5 18V12L12 5H19L21 8L18 11H14L10 15V19L7 21ZM27 14V20L20 27H13L11 24L14 21H18L22 17V13L25 11ZM10 19L19 10L22 13L13 22Z',
 'M5 16L16 7V16L27 7V25L16 16V25Z',
 'M6 7L19 16L6 25ZM21 7H25V25H21Z',
 'M16 4L26 16L16 28L6 16Z',
 'M6 12L10 7H14L16 10L18 7H22L26 12L16 25Z',
 'M8 6H16L10 16H15L5 26L8 19H5ZM20 6H27L21 16H26L16 26L19 19H16Z',
 'M6 6H18V10H10V22H18V26H6ZM13 14H21V10L28 16L21 22V18H13Z',
 'M8 25V14A9 9 0 0 1 26 14V18H21V14A4 4 0 0 0 13 14V18H17L10 26L4 18H8Z',
 'M6 8L16 12L26 8V19L21 24L16 21L11 24L6 19ZM9 13V17L14 19V16ZM23 13L18 16V19L23 17Z',
 'M16 4L19 11L27 12L21 17L23 24L16 20L9 24L11 17L5 12L13 11Z M10 26L16 23L22 26H10Z');
 const emblem=svg('0 0 32 32','<path fill="'+tint+'" stroke="'+color+'" stroke-width="2" d="M9 2H23L30 9V23L23 30H9L2 23V9Z"/><path fill="#181932" opacity=".76" d="M10 5h12l5 5v12l-5 5H10l-5-5V10Z"/>'+(kind===4&&o.t<5?'<g transform="translate(6 6) scale(1.2)">'+familyArt[o.t]+'</g>':'<path fill="'+(kind===4?tint:color)+'" d="'+bolt[kind===4?(o.t===chorusSlot?9:8):idx]+'"/>'));
 return '<div class="powerIcon">'+emblem+'</div>'
}
function serviceGlyph(){
 return svg('0 0 24 24','<g transform="rotate(12 12 12)"><rect x="2" y="2" width="20" height="20" rx="4" fill="#bacaff"/><rect x="2" y="2" width="20" height="17" rx="4" fill="#fffbea"/><path fill="#39316b" d="M5 5h4v4H5ZM15 5h4v4h-4ZM10 10h4v4h-4ZM5 14h4v4H5ZM15 14h4v4h-4Z"/></g>','class="serviceGlyph" aria-hidden="true"')
}
const tip=document.createElement('div');tip.id='tooltip';tip.role='tooltip';tip.hidden=true;
// Describe the same projected events that score the hand, including effects from earlier cards.
function effectTag(c,p){
 const stack=[],seen=new Set();
 function row(kind,name,detail,ink,group='up',icon=null){
  const key=[kind,name,detail].join('|');
  if(seen.has(key)){
   const prior=stack.find(a=>a[4]===key);
   if(typeof icon==='number')prior[7]+=icon;
   prior[5]++;prior[0]=kind+' · '+prior[5]+' times';
  }else{seen.add(key);stack.push([kind,name,detail,ink,key,1,group,icon])}
 }
 function eventIcon(e){
  if(p?.limoMove&&e.label===mount.name)return ['limo',p.limoMove];
  if(e.moveDelta)return e.moveDelta;
  const echo=/^\+(\d+) Echo/.exec(e.value);
  if(echo)return ['echo',Number(echo[1])];
  if(e.charm!=null)return ['charm',e.charm];
  return null
 }
 const green='#69f3be',red='#ff9587',purple='#e3a3ff',blue='#8fd7ff';
 if(c.form==='Zombie'&&c.origin)row('Threat','Zombie Horde',infectionOrigin(c),light[2],'down','trim');
 if(isChild(c))row('Threat',"Harambe's Revenge",childOrigin(c),light[WHITE],'down','trim');
 for(const t of prints(c))row('Imprint',t.name,t.desc,t.ink,'up',['imprint',t.key]);
 if(!isBasic(c))row('Ability',c.name,[c.text,c.bonus].filter(t=>t&&!/^No (extra ability|color bonus)/.test(t)).join(' '),blue);
 if(p){
  const side=p.side;
  if(p.typeRun)row('Family match',typeName(c.type)+' · +'+p.typeMove+' Power',(p.familyReason?p.familyReason+' ':'')+'Adds '+p.typeMove*pace+' Power to the card and each Echo.',purple,'up',['family',p.typeMove]);
  if(!side&&p.typeRun&&levels[c.type])row('Streaks',typeName(c.type),'Includes +'+levels[c.type]*streakPower[c.type]+' Power from permanent upgrades.',purple,'up',['family',levels[c.type]*streakPower[c.type]]);
  if(!side&&p.extraEcho)row('Nitrous',ultimate.name,'+'+echoText(p.extraEcho)+' this hand.',purple,'up',['echo',p.extraEcho]);
  if(p.colorRun){
   row(!side&&riding('Party')?'Color change':'Color match',names[p.shade]+' · +'+p.colorMove+' Power','Adds '+p.colorMove*pace+' Power to the card and each Echo.',light[p.shade],'up',['color',p.colorMove]);
   if(!side&&levels[colorSlot(c.s)])row('Streaks',names[c.s],'Includes +'+levels[colorSlot(c.s)]*streakPower[colorSlot(c.s)]+' Power from permanent upgrades.',blue,'up',['color',levels[colorSlot(c.s)]*streakPower[colorSlot(c.s)]])
  }
  if(p.herdRun)row('Animal match',p.copy?'Dual Exhaust · '+echoText(p.herdRun):c.name+' · +'+echoText(p.herdRun),p.copy?'Dual Exhaust links your first two cards.':'Same animal, any color. Echoes repeat stars, match Power, Imprint rewards and per-play Mods.','#ffdc62','up',['echo',p.herdRun]);
  for(const e of p.events){
   if(e.kind==='frenzy'){
    row(e.value,e.label,e.detail+' Hand Frenzy → '+e.frenzy+'.','#ff9b77','up',['frenzy',e.n,e.op]);continue
   }
   if(e.boss){row((room?.boss?'Boss':'Threat')+' · '+e.value,e.label,e.detail,e.bad?red:green,e.bad?'down':'up',e.value==='Reverse'||e.value.startsWith('×')?'rule':eventIcon(e));continue}
   if(e.charm!=null){
    const ch=pool[e.charm],bad=e.owner!==side||(/^[-−]/.test(e.value)&&!e.value.endsWith('% speed'));
    if(e.kind==='echo'&&e.repeat>1)continue;
    row((e.owner!==side?'Opposing mod':'Mod')+(e.kind==='echo'?'':' · '+(e.value.endsWith('% speed')?'Threat ':'')+e.value),ch[0],charmInfo(e.charm),bad?red:tints[charmTier(e.charm)],bad?'down':'up',eventIcon(e));
    continue
   }
   if(e.kind||e.label.startsWith('Base ')||e.label.startsWith('✦ '))continue;
   const bad=e.bad||/^[-−]/.test(e.value),horse=!side&&e.label===mount.name,ult=e.label===ultimate?.name;
   if(prints(c).some(t=>t.name===e.label))continue;
   const source=horse?'Vehicle Ability':ult?'Nitrous':e.owner===1?'Threat':'Power';
   row(source+' · '+e.value,e.label, e.detail||(horse?mount.desc:ult?ultimate.desc:e.label==='Flood'?'Non-Fish lose Power '+scheduleText().toLowerCase()+'.':e.label==='Slow'?'This card loses Power.':bad?'Reduces this card’s Power.':'Adds Power before Frenzy.'),bad?red:horse?blue:green,bad?'down':'up',eventIcon(e));
  }
  if(p.reverse)row(p.blocked?'Shield':'Debuff','Reverse',p.blocked?'Your shield stops this setback.':'This move sends you backward.',p.blocked?green:red,p.blocked?'up':'down',p.blocked?'guard':'reverse');
  if(!side&&p.raw===(p.base+p.colorMove+p.typeMove)*p.copies*pace&&p.raw===p.actual&&!p.reverse){
   const base=p.colorMove||p.typeMove?'('+[p.base,p.colorMove,p.typeMove].filter(Boolean).join(' + ')+')':String(p.base);
   const math=base+(p.copies>1?' × '+p.copies+' plays':'')+(pace>1?' × '+pace:'');
   if(p.colorMove||p.typeMove||p.copies>1||pace>1)row('Before Frenzy',signed(p.actual)+' Power',math+' = '+p.actual+' Power',green,'info')
  }
  if(p.push)row('Color bonus','Push',colorSummary(c,p),blue,'up','push')
 }
 return stack.length?' data-fx="'+encodeURIComponent(JSON.stringify(stack.map(a=>[...a.slice(0,4),a[6],a[7]])))+'"':''
}
// Use the on-card artwork, with individual contributions where the face shows a sum.
function effectIcon(el,icon){
 if(typeof icon==='number')return cardMarks(icon>0?{up:icon}:{down:-icon},false);
 if(Array.isArray(icon)){
  const [key,n,op]=icon;
  if(key==='imprint')return trimArt({trait:n});
  if(key==='charm')return tile(n).split('<div class="charmCopy">')[0];
  const cls={limo:'limoTag',color:'moveTag',family:'moveTag familyMove',echo:'echoTag',frenzy:'frenzyTag'}[key];
  return cls?'<em class="'+cls+'" style="--paint:'+el.style.getPropertyValue('--paint')+'">'+markers.combo(cls)+(op||'+')+n+'</em>':''
 }
 const selector={trim:'.trimTag',guard:'.badge.guard',reverse:'.badge.reverse',push:'.badge.push',rule:'.ruleStamp'}[icon];
 return selector?el.querySelector(selector)?.outerHTML||'':''
}
const tipSelector='.pickCard,.card[data-species],[data-fx],[data-trinket]';
let tipAnchor,holdTimer,holdTarget;
function hideTip(){clearTimeout(holdTimer);tipAnchor=null;tip.hidden=true}
function showTip(target,touch=false){
 tip.classList.toggle('touchTip',touch);
 if(drag?.art||((lesson||routeTime()<hoverDelay)&&target.closest('.pickCard')))return;
 if(target.closest('#collection .mini'))return hideTip();
 const el=target.closest('.pickCard')||target.closest(tipSelector);
 if(!el)return hideTip();
 if(tipAnchor===el&&!tip.hidden)return;
 const face=el.querySelector('.card')||el;
 const ch=pool[el.dataset.trinket];
 if(ch&&!touch&&inspectModCue(el))return;
 const rows=face.dataset.fx?JSON.parse(decodeURIComponent(face.dataset.fx)):[];
 if(ch)rows.push([rarities[charmTier(+el.dataset.trinket)]+' mod'+(modFactor(+el.dataset.trinket)?' · ×'+modFactor(+el.dataset.trinket)+' Overdrive':'')+(el.dataset.cue==='active'?' · Active this hand':''),ch[0],charmInfo(+el.dataset.trinket),tints[charmTier(+el.dataset.trinket)]]);
 const species=face.dataset.species;
 if(!species&&!rows.length)return hideTip();
 tipAnchor=el;
 (modal.open?modal:document.body).append(tip);
 const grouped=rows.some(a=>a[4]==='down'||a[4]==='up');
 const tipBox=([type,name,desc,color,dir,icon],i)=>{
  const art=icon&&species&&effectIcon(el,icon);
  const text='<small>'+type+'</small><b>'+name+'</b>'+heatText(String(desc));
  return '<div class="tipBox" style="--gem:'+color+'">'+(art?'<span class="effectIcon" aria-hidden="true">'+art+'</span><div>'+text+'</div>':text)+'</div>'
 };
 tip.classList.toggle('grouped',grouped);
 tip.innerHTML=grouped?['up','down','info'].map(dir=>{
  const group=rows.map((a,i)=>(a[4]||'info')===dir?tipBox(a,i):'').join('');
  if(!group)return '';
  return '<section class="effectGroup '+dir+'">'+(dir==='info'?'':'<strong>'+(dir==='up'?'▲ BUFFS':'▼ DEBUFFS')+'</strong>')+group+'</section>'
 }).join(''):rows.map(tipBox).join('');
 if(species){
  const head=document.createElement('div');
  head.className='animalTip';
  const name=document.createElement('b'),kind=document.createElement('span');
  name.textContent=decodeURIComponent(species);
  kind.className='tipStats';
  kind.innerHTML=animalStats({s:+face.dataset.shade,type:+face.dataset.familyId});
  head.append(name);head.insertAdjacentHTML('beforeend',moveLabel(+face.dataset.stars));head.append(kind);tip.prepend(head)
 }
 tip.hidden=false;
 tip.classList.toggle('dense',rows.length>3);
 tip.scrollTop=0;
 const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
 let x=r.left+(r.width-w)/2,y=r.top-h-10;
 if(y<8){
  if(r.left>w+20){x=r.left-w-12;y=r.top+(r.height-h)/2}
  else if(innerWidth-r.right>w+20){x=r.right+12;y=r.top+(r.height-h)/2}
  else y=innerHeight-r.bottom>r.top?r.bottom+10:r.top-h-10
 }
 tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px';
 tip.style.top=Math.max(8,Math.min(innerHeight-h-10,y))+'px'
}
document.addEventListener('pointerover',e=>{if(!controller.active&&e.pointerType!=='touch')showTip(e.target)});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='touch'&&!tipAnchor?.contains(e.relatedTarget))hideTip()});
document.addEventListener('focusin',e=>{if(!controller.active&&e.target.matches(':focus-visible'))showTip(e.target)});
document.addEventListener('focusout',hideTip);
document.addEventListener('scroll',e=>{if(e.target!==tip)hideTip()},true);
document.addEventListener('wheel',e=>{
 if(!tip.hidden&&tip.scrollHeight>tip.clientHeight){e.preventDefault();tip.scrollTop+=e.deltaY}
},{passive:false});
document.addEventListener('pointerdown',e=>{
 if(tip.contains(e.target))return;
 hideTip();holdTarget=null;
 if(e.pointerType==='touch'&&e.target.closest('.pickCard,.carryStat,#chainGauge,.card[data-species],.frenzyChip[data-fx]')){
  const card=e.target.closest('.pickCard,.carryStat,#chainGauge,.card[data-species],.frenzyChip[data-fx]');
  holdTimer=setTimeout(()=>{if(card.isConnected){showTip(card,true);if(!tip.hidden)holdTarget=card}},360)
 }
});
document.addEventListener('pointerup',()=>clearTimeout(holdTimer));
document.addEventListener('pointercancel',hideTip);
document.addEventListener('click',e=>{if(holdTarget?.contains(e.target)){e.preventDefault();e.stopPropagation();holdTarget=null}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()});
window.addEventListener('blur',hideTip);























const streakNames=[...families,...names,'Animal Streak'],chorusSlot=streakNames.length-1;
const upgradeTiers=streakNames.map((name,i)=>optionalTier('streaks',i,name));
// Permanent Imprints and temporary effects have separate silhouettes.
const markers=(()=>{
const svg=(w,h,s)=>'<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>',p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>',box=(x,y,w,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>',g=(x,y,s,art)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+art+'</g>';
const D='#080f23',W='#fff9dc',gold='#ffce4b',mint='#56ffc1',red='#ff4765',aqua='#69e9ff';
const symbols=[
'M3 6H6V10H3ZM7 3H10V8H7ZM12 3H15V8H12ZM16 6H19V10H16ZM8 10H14V12H16V14H17V17H15V18H12V17H10V18H7V17H5V14H6V12H8Z',
'M3 17V14H5V8H8V11H9V6H12V4H20V7H16V9H18V11H14V13H15V15H10V17Z',
'M2 10H4V7H7V5H10V8H12V5H15V7H18V10H20V15H17V17H5V15H2ZM5 10V13H8V10ZM14 10V13H17V10ZM9 14V15H13V14Z',
'M2 9H4V7H6V6H12V7H14V9H16V8H18V6H20V16H18V14H16V13H14V15H12V16H6V15H4V13H2ZM5 9V11H7V9Z',
'M2 5H6V6H8V8H10V10H12V8H14V6H16V5H20V11H18V13H16V14H18V18H14V17H12V14H10V17H8V18H4V14H6V13H4V11H2ZM8 3H10V6H8ZM12 3H14V6H12Z',
'M10 2H12V5H14V8H16V11H18V16H16V18H13V19H9V18H6V16H4V11H6V8H8V5H10ZM7 12V16H10V14H9V12Z',
'M2 6H4V4H9V6H13V4H18V6H20V12H18V14H16V16H14V18H12V20H10V18H8V16H6V14H4V12H2Z',
'M3 18V15H5V10H7V7H10V5H15V3H19V11H17V14H14V16H9V14H12V12H14V10H16V8H13V10H10V12H8V15H6V18Z',
'M9 1H13V4H9ZM9 18H13V21H9ZM1 9H4V13H1ZM18 9H21V13H18ZM3 3H6V6H3ZM16 3H19V6H16ZM3 16H6V19H3ZM16 16H19V19H16ZM8 5H14V7H17V15H14V17H8V15H5V7H8Z',
'M2 5H7L12 11L7 17H2L7 11ZM11 5H16L21 11L16 17H11L16 11Z',
'M2 5H13V2H18V4H20V9H18V11H3V8H16V6H2ZM5 13H16V15H18V18H16V20H12V17H14V16H5Z',
'M2 5L7 9L11 3L15 9L20 5L18 15H4ZM4 17H18V19H4Z',
'M10 1H12V6L16 3L18 5L14 9H20V13H14L18 17L16 19L12 16V21H10V16L6 19L4 17L8 13H2V9H8L4 5L6 3L10 6Z',
'M1 13H4V10H6V7H9V5H16V6H19V10H16V9H13V11H15V14H20V17H2Z',
'M10 1H19L13 9H19L6 21L9 13H3Z',
'M10 1H12L14 8L21 10V12L14 14L12 21H10L8 14L1 12V10L8 8Z',
'M2 8H6L14 3V19L6 14H2ZM16 7H18V9H20V13H18V15H16V12H18V10H16Z',
'M2 3H16V12H9L5 16V12H2ZM5 6V9H7V6ZM9 6V9H11V6ZM12 14H18V9H21V17H18V20L14 17H10V15Z',
'M1 18L10 3H13L21 18H16L11 10L6 18ZM9 18L11 14L14 18Z'
];
const icon=(id,c)=>'<path fill-rule="evenodd" fill="'+c+'" d="'+symbols[id]+'"/>';
const pawColors=['#ffbd78','#95deff','#afff7d','#65f2ee','#ffb3fb','#55b9ff','#ff6377','#57ec9b','#ffad32'];
const gems=['#ff653f','#ffcd45','#65ecae','#7fe6ff','#f0c6ff','#53e5ff','#f483ff','#ff656d','#81fddc','#ffe56c'];
function gem(i){
 let hue=gems[i],s=p('M13 0H19L32 13V19L19 32H13L0 19V13Z',D)+p('M14 2H18L30 14V18L18 30H14L2 18V14Z',hue)+p('M2 18L12 23H21L30 14V18L18 30H14Z','#0003')+p('M13 6H19L26 13V19L19 26H13L6 19V13Z',D)+p('M4 12L14 2H18L9 11Z',W);
 const flame=(x,y,k)=>g(x,y,k,p('M10 1L17 9V7H19V17H17V20H6V18H3V11H5V7L8 10L11 7Z','#ff632d')+p('M10 10H13V13H15V18H13V20H9V18H7V14H10Z','#ffed78'));
 const wild=p('M1 8L8 1H15L8 8Z','#ff486d')+p('M1 8H8L15 1L20 6L6 20L1 15Z','#ffd954')+p('M1 14L14 1L18 5L5 18Z','#54edac')+p('M5 18L18 5L21 8V11L11 21H8Z','#4ebaff')+p('M11 21L21 11V15L15 21Z','#df72ff');
 s+=g(6,6,.91,[flame(0,0,1),p('M6 2H16V4H19V7H21V15H19V18H16V20H6V18H3V15H1V7H3V4H6Z',gold)+box(8,5,5,12,'#c87112')+box(8,5,3,10,W),p('M2 9L11 1L20 9V14L11 7L2 14ZM2 17L11 9L20 17V22L11 15L2 22Z',mint),wild,icon(0,'#fffcf4'),icon(9,aqua),flame(-1,3,.84)+flame(7,-1,.81)+box(17,1,4,3,W),icon(6,'#ff577b')+box(10,7,2,6,W)+box(10,14,2,2,W),
  p('M10 1H12L15 7L22 8L17 13L18 20L11 17L4 20L5 13L0 8L7 7Z',gold)+p('M5 10L11 4L17 10H13V15H9V10Z',D),
  p('M5 2H17L14 7L19 12V18H16V20H6V18H3V12L8 7Z',mint)+box(6,5,10,2,gold)+p('M10 8H12V9H15V11H9V12H15V17H12V18H10V17H7V15H13V14H7V9H10Z',D)
 ][i]);
 if(i===6)s+=p('M2 14L14 2H18L4 16Z','#5ffaff')+p('M30 18L18 30H14L28 16Z',gold);
 return svg(32,32,s)
}

function status(i,n){
 if(i<2){
 const c=i?red:mint;
 const [w,ink]=glyphs((i?'-':'+')+n,true),z=Math.min(1.45,17/w);
 return svg(38,22,p(i?'M0 0H38V15L31 22H7L0 15Z':'M7 0H31L38 7V22H0V7Z',D)+p(i?'M2 2H36V14L30 20H8L2 14Z':'M8 2H30L36 8V20H2V8Z',c)+p(i?'M4 10L9 15L14 10V6L9 11L4 6Z':'M4 12L9 7L14 12V16L9 11L4 16Z',D)+'<g color="'+D+'">'+g(24.8-z*w/2,11-z*3.5,z,ink)+'</g>')
 }
 const shade=['#ffcd45','#ce8bff','#57e1ff'][i-2];
 const body=['M1 4H18L26 13L18 22H1Z','M7 1H19L25 7V19L19 25H7L1 19V7Z','M2 4L13 1L24 4V15L21 20L13 26L5 20L2 15Z'][i-2];
 return svg(28,28,g(1,1,1,'<path fill="'+shade+'" stroke="'+D+'" stroke-width="2.6" d="'+body+'"/>'+[g(1,2,1,icon(9,D)),p('M4 11L12 4V8H18L21 11V17L18 20H11V16H17V12H12V16Z',D),p('M6 7L13 5L20 7V15L13 21L6 15Z',D)+p('M12 8H15V16H12ZM9 11H18V14H9Z',W)][i-2]))
}

function combo(cls){
 if(cls==='limoTag')return '<svg class="matchIcon" aria-hidden="true" viewBox="0 0 22 22"><path fill="currentColor" d="M11 0 14 7 22 8 16 14 18 22 11 18 4 22 6 14 0 8 8 7Z"/></svg>';
 const i=cls.includes('bothMove')?2:cls.includes('familyMove')?1:cls==='echoTag'?3:cls==='frenzyTag'?4:0;
 const art=[icon(5,'currentColor'),icon(0,'currentColor'),g(-2,1,.8,icon(5,'currentColor'))+g(12,2,.76,icon(0,'currentColor')),icon(9,'currentColor'),icon(14,'currentColor')][i];
 return '<svg class="matchIcon" aria-hidden="true" viewBox="0 0 '+(i===2?30:22)+' 22">'+art+'</svg>'
}
const diamonds=enhancements.map((_,i)=>gem(i));
return {status,combo,gem:t=>diamonds[enhancements.indexOf(t)]}
})();

function applyAura(racers,owner,b){
 for(const [side,target,n,invert] of b.mods){
 racers.forEach((s,i)=>{
 if(side===2?i===owner:side===(i===owner?0:1))s.auras.push({name:b.name,target,n,invert,until:turn+b.duration-1})
 })
 }
}
const skillValues={};
// Preserve the original Nitrous identity in saved games, progression and balance files.
function nitrousKey(name){return name==='Power Surge'?'Overdrive':name}
for(const [name,label,n] of [['Nitro','First card Power',5],['Dust Cloud','Slow (%)',25],['Rally','Movement boost (%)',10],['Power Surge','Power per card',2],['Echo Bell','Extra Echoes',1],['Sandstorm','Slow (%)',75],['Supernova','Power this hand',3],['Echo Storm','Extra Echoes',2],['Howl','Frenzy',2],['Second Wind','Extra redraws',3],['Scout Ahead','Cards to inspect',6],['All In','Frenzy per redraw',1],['Sacrifice','Frenzy',3],['Hijack','Turns',2],['Overload','Overdrive multiplier',2],['Rising Star','Stars per animal',1]]){
 skillValues[name]=setting('skill.'+nitrousKey(name),'ultimates',name,label,n,1,label==='Extra Echoes'?10:99)
}
const ultimates=[
 ['Nitro',0,n=>'Your first card gets +'+n+' this hand.',(s,r,n)=>s.burst=n],
 ['Dust Cloud',0,n=>'Slow the threat by '+n+'% this turn.',(s,r,n)=>r.drag=n/25],
 ['Rally',2,n=>'Gain a shield and +'+n+'% Movement this hand.',(s,r,n)=>{s.shield=true;s.rally=n}],
 ['Power Surge',1,n=>'Every animal gains +'+n+' Power this hand.',(s,r,n)=>s.rush=n],
 ['Echo Bell',1,n=>'Each card gets '+echoText(n)+' this hand.',(s,r,n)=>s.echo=n],
 ['Sandstorm',1,n=>'Slow the threat by '+n+'% this turn.',(s,r,n)=>r.drag=n/25],
 ['Stamping Press',1,()=> 'Give every animal in hand, including benched animals, a permanent random Imprint. Replaces the top Imprint unless you have Double Coat.',s=>{
  const choices=enhancements.filter(availableItem);
  if(!choices.length)return;
  for(const c of s.hand){const t=pickImprint(imprintPool(c,choices),roll(odds[0]));if(t)stampTrait(c,t.key)}
 }],
 ['Supernova',2,n=>'Your cards gain +'+n+' this hand and +1 next hand.',(s,r,n)=>{applyAura(sides,0,{name:'Supernova',duration:2,mods:[[0,null,1]]});s.rush=n-1}],
 ['Echo Storm',2,n=>'Each card gets '+echoText(n)+' this hand.',(s,r,n)=>s.echo=n],
 ['Howl',1,n=>'+'+n+' Frenzy on the first card of this hand.',(s,r,n)=>s.howl=n],
 ['Recall',0,()=> 'Choose a played animal from the discard pile to draw first next turn.',(s,r,n,c)=>{s.reserved=c;s.pile.splice(s.pile.indexOf(c),1)}],
 ['Second Wind',0,n=>'Gain '+n+' redraws.',(s,r,n)=>s.redraws+=n],
 ['Hot Swap',1,()=> 'Trade one animal in hand for one in the discard pile.',(s,r,n,c,d)=>{
  delete d.melted;
s.hand[s.hand.indexOf(c)]=d;s.pile.splice(s.pile.indexOf(d),1,c);
  if(s.held.delete(c))s.held.add(d);if(s.peek===d)delete s.peek
 }],
 ['Fresh Start',0,()=> 'Redraw all active cards for free. Keep your benched cards.',freshHand],
 ['Scout Ahead',0,n=>'Arrange the top '+n+' cards of your draw pile. Revealing them uses this Nitrous.',(s,r,n,order)=>s.deck.splice(-order.length,order.length,...order.slice().reverse())],
 ['Hitchhiker',2,()=> 'Draw up to 2 extra animals. Play them all this turn.',s=>{
   s.normalSize=handSize;handSize+=Math.min(2,7-handSize,s.deck.length+s.pile.length);refill(s)
 }],
 ['Paint Bucket',1,()=> 'Pick a color for every animal in your hand this turn.',(s,r,n,color)=>s.hand.forEach(c=>maskCard(s,c,{s:color,dyed:true}))],
 ['Family Reunion',1,()=> 'Choose a family to draw first when refilling your next hand.',(s,r,n,t)=>s.familyNext=t],
 ['Doppelgänger',1,()=> 'Turn an animal into a copy of another in your hand for this turn.',(s,r,n,c,d)=>{maskCard(s,c,d);restoreThreatMarks(s,c)}],
 ['Missing Link',1,()=> 'Choose a card. This turn, it matches the Color, Family, and Animal of the cards on both sides.',(s,r,n,c)=>s.bridge=c],
 ['Time Machine',2,()=> 'Bring back your previous hand in its original order. Return the current hand to the draw pile.',rewindHand],
 ['Encore',2,()=> 'This hand, your first card plays twice — once at the start and once at the end.',s=>s.encore=true],
 ['All In',1,n=>'Spend all remaining redraws for +'+n+' Frenzy each this hand.',(s,r,n)=>{s.howl=tenth(s.redraws*n);s.redraws=0}],
 ['Sacrifice',1,n=>'Permanently remove an animal in hand for +'+n+' Frenzy this hand.',(s,r,n,c)=>{
  if(!collection.includes(c.origin))return;
  collection.splice(collection.indexOf(c.origin),1);s.held.delete(c);s.hand.splice(s.hand.indexOf(c),1);
  bankWork(43);
  if(!playCards(s).length)s.held.delete(s.hand[0]);
  s.howl=n;s.shortHand=1;grow('prune',1);updateLeft(true)
 }],
 ['Overload',2,n=>'Overdrive ×'+n+'. '+(n===2?'Double':'Multiply')+' your total Frenzy'+(n===2?'':' by '+n)+' this hand. Then reset Frenzy to 1. Motorcycle keeps its boss bonuses.',(s,r,n)=>s.overload=n],
 ['Emergency Exit',1,()=> 'Jump straight to the next Supply Drop. Skip its effect and any Roadblocks on the way.',skipToDrop],
 ['U-Turn',2,()=> 'The threat moves backward instead of forward this turn.',s=>s.reverseChase=true],
 ['Hijack',1,n=>'Disable the villain’s ability and bypass Roadblocks for '+n+' turns.',(s,r,n)=>s.silence=turn+n-1],
 ['Rising Star',1,n=>'Every animal in your hand, including benched animals, gains a permanent +'+n+'★.',(s,r,n)=>raiseDeckStars(s.hand,n)]
].map(([name,rarity,describe,activate])=>({name,rarity:fixedTier('ultimates',nitrousKey(name),name,rarity),get desc(){return describe(skillValues[name])},fire:(s,r,...args)=>activate(s,r,skillValues[name],...args)}));
// Show committed effects only.
function activeEffects(pair,projection=null,header=false){
 const [s,r]=pair,out=[];
 function push(label,time,description,negative=false){
  out.push([time,label,description,negative?'#ff9689':label.endsWith(' Overdrive')?'#dda8ff':'#75f2bf',negative?'down':'up'])
 }
 const move=(n,label,when,source)=>{if(n&&!(n<0&&s.washUntil>=turn))push(label+' '+signed(n),when,source+' · '+signed(n)+' Power',n<0)};
 const scaled=n=>n<0?-penalty(-n):n;
 const percent=f=>Math.round((1-f)*1000)/10+'%';
 if(s.reverse)push('Reverse','Next','Your next card moves the vehicle backward.',true);
 if(s.shield)push('Shield',s.backupShield?(1+Number(s.backupShield))+' hits':'1 hit','Blocks one catch and restores a '+tuning.shieldLead+'% lead.');
 if(detourReady(s))push('Detour',projection?.racers[0].detourUsed?'Blocking':'Ready','Blocks the first enemy debuff on this route.');
 if(s.peekUntil>=turn)push('See next redraw',turnCount(s.peekUntil-turn+1),'Free Parking · Check the top card on your draw pile.');
 if(s.washUntil>=turn)push('Car Wash',turnCount(s.washUntil-turn+1),'Temporary Power penalties are ignored.');
 if(s.punches||s.punchBonus)push('Punch Card +'+(s.punchBonus||0)+' Frenzy',(s.punches||0)+' left','Earn Frenzy for this hand when you redraw.');
 if(s.splitFare)push('+$'+s.splitFare+'/family','This hand','Split Fare · Paid once for each different family you play.');
 if(s.roadOverdrive)push('×'+s.roadOverdrive+' Overdrive','This hand','Overdrive Station · Multiplies total Frenzy.');
 if(s.chainDrop)push('+'+s.chainDrop+' Echo each','This hand','Chain Reaction · Every animal you play gets extra plays.');
 if(s.waitMoves)push('Borrowed Time',s.waitMoves+' left','The villain skips its next move.');
 if(s.hand?.some(c=>c.roadWild))push('Paint Thinner','This hand','A temporary Wild matches neighboring colors.');
 if(s.silence>=turn)push(s.passUntil>=turn?'Fast Pass':'Hijack',s.silence-turn+1+' left','Villain ability disabled. Roadblocks are skipped.');
 if(s.reserved)push('Recall · '+s.reserved.name,'Next','Your first draw next turn.');
 if(s.familyNext!=null)push(families[s.familyNext],'Next','Draw this family first next turn.');
 if(s.overload||s.encore||s.reverseChase||s.bridge||s.masks?.length||s.normalSize)push(s.overload?'×'+s.overload+' Overdrive':ultimate.name,'1 turn',ultimate.desc);
 if(stunned)push('Frozen','1 turn','The threat cannot advance this turn.');
 for(const [i,owner] of pair.entries()){
  const stacks=new Map();
  for(const a of owner.auras){
   if(a.until<turn)continue;
   const id=[a.target,a.invert,a.until,a.n<0].join('/');
   if(!stacks.has(id))stacks.set(id,{...a,n:0,sources:new Set()});
   const slot=stacks.get(id);slot.n+=scaled(a.n);slot.sources.add(a.name);
   if(i)slot.strength=(slot.strength||0)+Math.abs(a.n)
  }
  for(const a of stacks.values()){
   const what=a.target==null?'All':(a.invert?'Non-':'')+targetName(a.target);
   const time=turnCount(a.until-turn+1),source=[...a.sources].join(' + ');
   if(!i)move(a.n,what,time,source);
   else{
    const slow=percent(.8**a.strength);
    push('Threat −'+slow+(a.target==null?'':'/'+what.replace(' card','')),time,source+' · Threat speed −'+slow+(a.target==null?'':' per '+what+' card.'))
   }
  }
 }
 move(s.nextMove,'Power','Next',s.nextGate||'Route bonus');
 if(s.slow)move(-penalty(s.slow),'Power','Next','Slowed');
 if(s.burst)move(s.burst,'Power','Next',ultimate.name);
 if(s.rally)push('Movement +'+s.rally+'%','1 turn','Rally · Adds '+s.rally+'% to your total Movement after Frenzy.');
 if(s.rush)move(s.rush,'All','1 turn',ultimate.name);
 if(s.echo)push('Echo +'+s.echo,'1 turn',ultimate.name+' · Each card plays '+s.echo+' extra time'+(s.echo>1?'s':'')+'.');
 if(s.triple)push('Power ×3',s.triple>1?s.triple+' cards':'Next','Uplink triples the Power of each remaining card.');
 if(s.doubleEcho)push('Echo +'+2*s.doubleEcho,'Next','Extra plays for your next card.');
 if(s.gateEcho)push('Echo +1',s.gateEcho+(s.gateEcho===1?' card':' cards'),'Footprints · Extra play for each remaining card.');
 if(r.fog)push('Threat −'+supplyTune.slow+'%',turnCount(r.fog),fogBank.name+' · Slows each advance. Repeats add turns.');
 if(s.feast)move(s.feast,'All','1 turn',trailFeast.name);
 if(s.rhythm)push('+'+s.rhythm+' Frenzy/Echo','1 turn',wildRhythm.name+' · Each Echo adds Frenzy to this hand.');
 if(s.howl||s.passFrenzy)push('Frenzy +'+tenth(((s.howl||0)+(s.passFrenzy||0))),'1 turn','Extra Frenzy for this hand.');
 if(s.wind){
  move(charmValue(0,1),'Boost','Next','Jump Starter');
  const repeats=charmValue(0,101);
  if(repeats)push('Echo +'+repeats,'Next','Jump Starter · Your next animal plays '+additionalTimes(repeats)+'.')
 }
 if(r.drag)push('Threat −'+Math.round(r.drag*25)+'%','1 turn',ultimate.name+' · Slows the threat.');
 if(r.slow||r.venom)push('Threat −'+percent(.9**((r.venom||0)+(r.slow||0))),'1 turn','Slowed threat.');
 s.bonus.forEach((list,j)=>{
  for(const bad of [false,true]){
   const part=list.filter(([n])=>(n<0)===bad);
   if(part.length)move(part.reduce((n,[v])=>n+scaled(v),0),targetName(j),'Next',part.map(x=>x[1]).join(' + '))
  }
 });
 s.raceBonus.forEach((n,j)=>{if(n||terrain[j])move(n+terrain[j],targetName(j),'Race',terrainNames[j].join(' + ')||'Route bonus')});
 if(projection&&!stunned){
  const rate=charmSpeed(1,scoredThreatCards(projection),projection.racers[0],projection.plans);
  if(rate<1)push('Threat −'+percent(rate),'1 turn','Mods · Combined slowdown for this hand.')
 }
 if(!header&&projection?.cards.length&&!hijacked()){
  const bonus={};
  chaseStep(projection,projection.distance,bonus);
  if(bonus.meters)push('Surge '+boostMeters(bonus.meters),'1 turn',room.boss?bossEffect(room.boss):hazardText(room.build),bonus.meters>0)
 }
 if(projection?.cards.length&&(!room.boss||promotedChiefs.includes(room.build))&&!hijacked()){
  const hits=projection.plans.flatMap((p,k)=>p.events.filter(e=>e.owner===1&&e.label===room.build.name&&!e.repeat).map(e=>[k,e.value,e.bad]));
  for(const value of new Set(hits.map(([,v])=>v))){
   const ids=hits.filter(([,v])=>v===value).map(([k])=>k+1);
   push((ids.length===projection.plans.length?'All':(ids.length===1?'Card ':'Cards ')+ids.join(', '))+' '+value,'1 turn',hazardText(room.build),/^[-−]/.test(value)||hits.some(([,v,bad])=>v===value&&bad))
  }
 }
 return out
}
// Show the live consequences of the selected hand first. A faster threat
// is a penalty even though the change in speed has a positive sign.
