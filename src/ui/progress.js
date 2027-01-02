const liveries=[['Sunset',0,'#ffdc7c'],['Northern lights',3,'#70ffe1'],['Wild roses',6,'#ff8cbd'],['Starlight',9,'#c8a7ff']];
function dress(){
 const style=career.paint||0;
 document.documentElement.dataset.paint=style;
 document.documentElement.style.setProperty('--paint',liveries[style]?.[2]||'#ffd274')
}
function progressBook(tab=0,back=showLobby){
 const rows=careerRows(),goals=careerGoals(),earned=goals.filter(g=>g[2]).length,seen=career.found||{};
 const row=(title,copy,status,lit=false,art='')=>`<div class="goalRow ${lit?'earned':''}">${art}<div><b>${tripText(title)}</b><small>${tripText(copy)}</small></div><strong>${status}</strong></div>`;
 const counts=(name,list,yes)=>{const n=list.filter(yes).length;return `<div class="shelfMeter"><b>${name}</b><span>${n} / ${list.length}</span><progress max="${list.length||1}" value="${n}"></progress></div>`};
 let body='';
 if(!tab)body=recordsList(rows)+`<h3>Achievements · ${earned} / ${goals.length}</h3>`+achievementRows().map(({id,name,desc,earned,value,target})=>'<div data-achievement="'+id+'">'+row(name,desc,earned?'★':target>1?tripNum(value)+' / '+tripNum(target):'☆',earned)+'</div>').join('');
 if(tab===1)body='<p>Earn one star each for a route, a boss and a run win. The trophy shows your highest cleared difficulty.</p>'+garageOrder.map(id=>{
  const i=stable.findIndex(s=>s.id===id),ride=stable[i],history=rows.filter(r=>r.ride===i),wins=history.filter(r=>r.outcome==='Safe').length;
  const rank=wins?3:history.some(r=>r.races?.some(e=>e.won&&e.boss))?2:history.some(r=>r.wins)?1:0;
  return row(ride.name,goalStatus(ride)||wins+' wins · '+tripNum(bests(history)[0])+' m best','★'.repeat(rank)+'☆'.repeat(3)+(maxGear(ride)?'<br>🏆 '+maxGear(ride):''),rank,rideIcon(i))
 }).join('');
 if(tab===2){
  body='<h3>Collection progress</h3>'+counts('Animals rescued',[...new Set(cards.map(c=>c.species))],id=>refuge.residents.some(r=>r.species===id))+counts('Color variants',cards,c=>refuge.residents.some(r=>r.species===c.species&&r.colors.includes(c.s)))+
  counts('Vehicles unlocked',stable.filter(v=>garageOrder.includes(v.id)),availableItem)+counts('Perks unlocked',Object.values(rideParts),availableItem)+counts('Nitrous powers unlocked',ultimates,availableItem)+counts('Mods unlocked',charmIds(),i=>modUnlocked(pool[i].id))+counts('Mods discovered',charmIds(),i=>seen['c'+pool[i].id]||rows.some(r=>r.trinkets?.includes(pool[i].id)))+
  counts('Nitrous powers equipped',ultimates,u=>seen['u'+u.name]||seen['u'+nitrousKey(u.name)]||rows.some(r=>r.skill===u.name||r.skill===nitrousKey(u.name)))+
  '<h3>Sanctuary & menu colors</h3>'+liveries.map(([name,n,color],k)=>`<button class="key paintPick" data-paint-id="${k}" style="--swatch:${color}" ${earned<n?'disabled':''}>${name}<span>${earned<n?n+' achievements':(career.paint||0)===k?'✓ Active':'Use'}</span></button>`).join('')
 }
 if(tab===3)body='<p>Optional runs with a fixed ride and rule. Each win earns a star. Maps are random.</p>'+trials.map(([name,desc,id],k)=>{
  const i=stable.findIndex(v=>v.id===id);
  return row(name,desc,goals.at(k-3)[2]?'★':'☆',goals.at(k-3)[2],rideIcon(i))+`<button class="key trialStart" data-trial="${k}" ${!availableItem(stable[i])?'disabled':''}>Start · ${stable[i].name} ${difficultyBadge(0,true)}</button>`
 }).join('');
 sheet(`<section class="journey careerPanel"><div class="tripHead">${menuReturn('bookBack',back===showLobby)}<h2>${px("PROGRESS",true)}</h2><b>${earned} ★</b></div><div class="careerTabs">${['Goals','Rides','Collection','Trials'].map((title,i)=>`<button class="key" aria-pressed="${tab===i}" data-book="${i}">${title}</button>`).join('')}</div><div class="careerBody">${body}</div></section>`,true);
 $('#bookBack').onclick=back;
 all('[data-book]').forEach((b,i)=>b.onclick=()=>progressBook(i,back));
 all('[data-paint-id]').forEach((b,i)=>b.onclick=()=>{if(b.disabled)return;career.paint=i;dress();writeCareer();progressBook(tab,back)});
 all('[data-trial]').forEach((b,i)=>b.onclick=()=>{nextTrial=i;confirmTrip(stable.findIndex(v=>v.id===trials[i][2]),0,()=>progressBook(tab,back))})
}
function journeyNotes(r){
 const prev=bests(career.log.filter(e=>e!==r&&e.start!==r.start&&e.at!==r.at))[0];
 const trophy=r.earned?.length?'<div class="earnedNow">★ '+tripText(r.earned[0])+(r.earned.length>1?' +'+(r.earned.length-1)+' more':'')+'</div>':'';
 return trophy+`<div class="bestNote">${r.peak>prev?'★ New best hand!':prev?tripNum(prev-r.peak)+' m off your best hand':''}${r.trial!=null?' · '+trials[r.trial][0]:''}</div>`
}
function allHands(r,label='Review hands'){
 if(!r.turns?.length)return '';
 return `<details class="handsLog"><summary>${label} · ${r.turns.length}</summary>${r.turns.map((t,k)=>`<div><span><b>${tripText(t.road)} · ${t.turn}</b><small>${t.move} Power × ${t.heat}${t.regen?' + '+t.regen+' m':''}${t.rally?' + '+t.rally+' m Rally':''}${t.loss?' · −'+t.loss+' m':''}${t.advance!=null?'<br>Threat '+tripNum(t.advance)+' m':''}</small></span><span>${t.crew.map(([a,s])=>`<i style="background:${colors[s]}">${sprite('0 0 16 16',portrait(a),'buddy')}</i>`).join('')}</span><b>${tripNum(t.m)} m</b></div>`).reverse().join('')}</details>`
}

function showLobby(){
 nextTrial=null;dress();phase='stable';
 if(!username)return namePrompt();
 const a=career.active?.info;
 sheet(starLobby(a),true);catalogAlerts();
 $('#goGarage').onclick=()=>{unlockAudio();flick();garageScreen()};
 if(a)$('#continueTrip').onclick=continueTrip;
 $('#tripHistory').onclick=()=>showLog();
 $('#visitHome').onclick=()=>visitHome(showLobby);
 $('#milestones').onclick=()=>{unlockAudio();progressBook()};
 $('#portCatalog').onclick=()=>openCatalog();
 $('#portSettings').onclick=portSettings;
 $('#quitGame').onclick=quitPrompt;
 paintOffline();queueMicrotask(refreshAtMenu);scheduleMusic();cloudSave.menu()
}
function powerSwitch(){
 return sprite('0 0 16 16','<path fill="currentColor" d="M7 0h2v8H7zM3 3h2v2H3v2H2v5h2v1h2v1h4v-1h2v-1h2V7h-1V5h-2V3h2v1h2v2h1v6h-1v2h-2v1h-2v1H5v-1H3v-1H1v-2H0V6h1V4h2z"/>','quitPower')
}
function quitPrompt(){
 const parked=()=>{
  const app=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  sheet('<section class="quitPanel parked"><div class="parkArt">'+garageSunset()+bus(stable.find(v=>v.id==='Neon').coat,veteranCrew())+'</div><h2>'+px('PARKED',true)+'</h2><p>'+(app?'Close Backseat Buddies from your app switcher.':'You can close this tab now.')+'</p><button id="goHome" class="key">Return to game</button></section>',true);
  $('#goHome').onclick=()=>{gameParked=false;unlockAudio();showLobby()}
 };
 sheet('<section class="quitPanel">'+powerSwitch()+'<h2>Quit game?</h2><p>'+(storageIssue?tripText(storageIssue):career.active?'Your saved run will be here when you return.':'You can come back anytime.')+'</p><div><button id="goHome" class="key" autofocus>Cancel</button><button id="confirmQuit" class="key">Quit Game</button></div></section>',true);
 $('#goHome').onclick=showLobby;
 $('#confirmQuit').onclick=()=>{
  gameParked=true;clearTimeout(musicTimer);musicTimer=0;
  if(audio?.state==='running')audio.suspend().catch(()=>{});
  parked();
  if(parent===window){try{window.close()}catch{}}
 }
}
