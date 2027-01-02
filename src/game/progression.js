const maxGear=m=>career.clears[m.id]||0;

function emptyTrip(i,gear,trial,startedWith=[]){return {startedWith,ride:i,gear,trial,start:Date.now(),hands:0,count:0,redraws:0,echoes:0,drops:0,blocks:0,ults:0,saved:0,spent:0,peak:0,high:0,top:[],races:[],streak:[0,0,0],honks:0}}
function startTrip(i,gear){
 if(!stable[i]||!availableItem(stable[i])||!Number.isSafeInteger(gear)||gear<0||gear>maxGear(stable[i]))return;
 if(career.active){
  if(career.active.info.lap)noteEndless({...career.active.info,outcome:'Retired'});
  else career.log.unshift({...career.active.info,outcome:'Retired',at:Date.now()});
  delete career.active
 }
 const startedWith=careerGoals().map(g=>!!g[2]);mount=stable[i];trip=emptyTrip(i,gear,nextTrial,startedWith);
 playStats.start();
 setRideRules();harderRoads();collection=vehicleDeck();seenAnimals=new Set(collection.map(c=>c.species));
 if(riding('Sleigh'))trip.gifts=sleighGifts();
 nextTrial=null;unlockAudio();rememberLineup();flick();horn();closeSheet();
 trip.startChoices=pickParts(true);
 nextRooms();presentStart();savePoint()
}
// An opened gift uses the same persisted offer and nested pickers as a bought pack.
function sleighGifts(){
 const choices=shuffle(activePackIds.filter(packAvailable)).slice(0,3);
 const gifts=choices.map(kind=>({kind,grade:packGrades[kind]??roll([60,30,10])}));
 if(gifts.length&&!gifts.some(g=>g.grade===1)){
  const bronze=gifts.filter(g=>g.grade===0);
  sample(bronze.length?bronze:gifts).grade=1
 }
 return gifts
}
function showGifts(){
 if(!trip?.gifts?.length||phase!=='route')return;
 if(pendingPick?.gift)return chooseOffer(pendingPick.kind,pendingPick.offers,finishGift);
 const gifts=trip.gifts.map(({kind,grade:g},i)=>{const grade=g;return '<button data-present="'+i+'" class="grade'+grade+'" style="--ink:'+packColors[grade]+'">'+foil(kind,grade)+gradeLabel(grade)+'<b>'+packs[kind][0]+'</b><span>Open</span></button>'}).join('');
 sheet('<section class="giftShelf"><div class="giftRide">'+bus(mount.coat)+'</div><h2>Santa’s Sleigh</h2><p>Open your starting packs</p><div class="presents">'+gifts+'</div></section>',true);
 addRunLinks();
 all('[data-present]').forEach(btn=>btn.onclick=()=>{
  if(pendingPick)return;
  const gift=trip.gifts[+btn.dataset.present],{kind}=gift,grade=gift.grade;
  pendingPick={gift,kind,offers:drawPack(kind,grade)};
  queueSave();openPack(kind,grade,pendingPick.offers,finishGift)
 })
}
function finishGift(){
 trip.gifts=trip.gifts.filter(gift=>gift!==pendingPick.gift);
 pendingPick=null;
 updateLeft();renderRooms();queueSave();
 // An animal or edit may open its own confirmation synchronously.
 queueMicrotask(()=>{if(!modal.open)showGifts()})
}
// Use recorded hands so a mod bought mid-run can see earlier routes too.
// Older saves have just the portrait and color for each played animal.
function selectionLeader(hand=[],plans=[]){
 const counts=new Map();
 let winner=null,plays=0;
 function count(species,copies=1){
  const n=(counts.get(species)||0)+copies;
  counts.set(species,n);
  if(n>=plays){winner=species;plays=n}
 }
 for(const t of trip?.turns||[]){
  const species=t.playedSpecies||t.crew.map(([animal])=>'art:'+animal);
  species.forEach((key,j)=>count(key,t.scoringPlays?.[j]??1))
 }
 hand.forEach((c,k)=>{if(!c.reprise&&c.form!=='Roll')count(isRouteCopy(c)&&c.origin?c.origin.species:c.species,plans[k]?.copies??1)});
 const target=winner&&cards.find(c=>c.species===winner);
 return target?{target,plays}:null
}
function selectAnimals(){
 const id=strategy('selection');
 if(id==null)return '';
 const lead=selectionLeader();
 if(!lead)return '';
 const {target}=lead;
 const candidates=collection.flatMap((c,i)=>c===trip?.rideReward?.result||c.species===target.species?[]:[i]);
 if(!candidates.length)return '';
 const picked=shuffle(candidates).slice(0,C.selection*copiesOf('selection'));
 const prior=collection[picked[0]];
 for(const i of picked)collection[i]=changeAnimal(collection[i],target);
 discover([target]);
 addImpact(id,'changed',picked.length);legendary(id);
 const art=c=>'<i style="--shade:'+colors[c.s]+'">'+sprite('0 0 16 16',portrait(c.animal),'convertedAnimal')+'</i>';
 const one=picked.length===1;
 const from=one?tripText(prior.name):picked.length+' animals';
 const to=tripText(target.name);
 return '<div class="selectionResult">'+tileArt(id)+'<span><strong>'+pool[id][0]+'</strong><small>'+from+' → '+to+'</small></span>'+
  (one?art(prior)+'<b>→</b>':'')+art(collection[picked[0]])+'</div>'
}
function trackHand(plan){
 if(practice)return;
 if(!trip)return;
 playStats.run('hands',mount.name);if(sides[0].held.size)playStats.run('bench',mount.name);
 logImpact(plan);
 const recent=trip.sampleHands??=[];
 recent.push({trophy:trophyMatches(plan.plans),empty:!sides[0].redraws,redrawn:plan.cards.some(c=>c.redrawn),held:sides[0].held.size,echo:plan.plans.some(p=>p.echoes>0),link:plan.plans.some(p=>p.colorRun||p.typeRun),
  cards:plan.cards.map(({species,s,type,trait,layers,base})=>({species,s,type,trait,layers,base}))});
 if(recent.length>10)recent.shift();
 trip.lastCrew=plan.cards.map((c,i)=>({animal:c.animal,name:c.name,s:plan.plans[i]?.shade??c.s}));
 trip.lastMeters=plan.distance;
 (trip.turns??=[]).push({turn,road:room.build.name,move:plan.move,heat:plan.frenzy,regen:plan.regen||undefined,rally:plan.rally||undefined,m:plan.distance,crew:trip.lastCrew.map(c=>[c.animal,c.s])});
 // Only custom species and virtual replays need more than the existing hand log.
 if(plan.cards.some(c=>c.reprise||c.form==='Roll'||c.routeOverride||c.species!=='art:'+c.animal))
  trip.turns.at(-1).playedSpecies=plan.cards.filter(c=>!c.reprise&&c.form!=='Roll').map(c=>isRouteCopy(c)&&c.origin?c.origin.species:c.species);

 if(plan.plans.some(p=>p.echoes))trip.turns.at(-1).scoringPlays=plan.plans.filter((_,k)=>!plan.cards[k].reprise&&plan.cards[k].form!=='Roll').map(p=>p.copies);
 trip.hands++;trip.count+=plan.cards.length;trip.high=Math.max(trip.high,plan.frenzy);
 if(!trip.top.length||plan.distance>trip.peak){
  trip.peak=plan.distance;trip.top=plan.cards.map((c,i)=>[c.animal,c.name,plan.plans[i]?.shade??c.s]);trip.topFrenzy=plan.frenzy
 }
 trip.honks+=plan.multipliers.filter(b=>b.charm!=null&&pool[b.charm]?.styleKey==='honk').length;
 for(const p of plan.plans){
  trip.echoes+=p.echoes;
  [p.colorRun,p.typeRun,p.herdRun].forEach((n,k)=>trip.streak[k]=Math.max(trip.streak[k],n+1))
 }
 modHandGoals(plan)
}

function routeTally(r){return r.endlessRoad?'12/12':r.lap?'∞ '+r.wins:r.wins+'/12'}
function endlessStats(report,win){
 const e=report.endlessRoad;
 const turns=e.hands?(report.turns||[]).slice(-e.hands):[];
 const delta=k=>Math.max(0,report[k]-(win?.[k]||0));
 return {...e,turns,at:report.at,outcome:report.outcome,
  peak:turns.reduce((v,h)=>Math.max(v,h.m),0),
  high:turns.reduce((v,h)=>Math.max(v,h.heat),0),
  count:delta('count'),echoes:delta('echoes'),redraws:delta('redraws'),ults:delta('ults'),
  trinkets:report.trinkets,skill:report.skill}
}
function noteEndless(report){
 const win=career.log.find(r=>r.start===report.start&&r.outcome==='Safe');
 if(win){
  // Keep the original Sanctuary loadout and win. Store the best Endless milestones on that win.
  win.modEndless=modTally(report);win.modRewards=report.modRewards?.slice();win.otherRewards=report.otherRewards?.slice();
  if(report.endlessRoad?.hands&&(!win.endless||report.endlessRoad.hands>=(win.endless.hands||0)))
   win.endless=endlessStats(report,win);
  else if(!report.endlessRoad)win.endless={routes:Math.max(0,report.wins-12),peak:report.peak,lap:report.lap,at:report.at,end:report.races.at(-1)?.name};
  if(report.peak>win.peak){
   win.sanctuaryBest??={peak:win.peak,top:win.top};
   win.peak=report.peak;win.top=report.top;win.topFrenzy=report.topFrenzy
  }
 }
}
// The final Rest Stop and a single unbroken pursuit. The completed Sanctuary run
// remains in history. Stage 2 supplies the last course's scale, never its finish.
function routeSpan(){return room?.endless?room.startedCourse.length:finishSpace}
function endlessBest(except){return career.log.reduce((n,r)=>r.start===except?n:Math.max(n,r.endless?.schedule===1?r.endless.distance:0),0)}
function endlessRegion(d,e=trip.endlessRoad){return e.startRegion+Math.floor(Math.max(0,d)/e.span)}
function endlessProgress(e){return 'Region '+e.region+' · '+tripNum(e.distance)+' m'}
function endlessTitle(r){return r.endlessRoad?endlessProgress(r.endlessRoad):routeTally(r)+' routes'}
function prepareEndless(){
 if(trip.endlessRoad)return;
 const last=courses[2][3];
 const startRegion=Math.max(4,1+trip.races.filter(r=>r.boss&&r.won).length);
 trip.lap=trip.lap||1;
 trip.endlessRoad={schedule:1,distance:0,region:startRegion,startRegion,hands:0,span:last.length,best:endlessBest(trip.start)};
 stage=viewStage=2;depth=3;preview=null;scouting=false;
 delete trip.usedShieldStage
}
// Your own ride at the edge of the last town before Endless.
function lastStopScene(){
 const r=rect,p=pathD,ink='#151436',lamp='#fff4af',mint='#77ffe8',rose='#ff6175';
 let art='<defs><linearGradient id="restDusk" x2="0" y2="1"><stop stop-color="#0f103c"/><stop offset=".47" stop-color="#69459c"/><stop offset=".81" stop-color="#ff9676"/></linearGradient></defs>'+r(0,0,180,60,'url(#restDusk)');
 for(let i=1;i<=88;i++)art+=r((i*61+5)%179,(i*i*31%167)%31,1,1,['#9d83cc',mint,lamp,'#7369bc'][i%4]);
 for(const [x,y] of [[12,18],[52,8],[94,14],[134,6],[167,21]])art+=r(x-1,y,3,1,mint)+r(x,y-2,1,5,lamp);
 art+=p('M25 11h4V9h9v2h4v4h2v10h-2v4h-4v2h-9v-2h-4v-4h-2V15h2Z','#b094e7')
  +p('M24 15h2v-4h4v-1h6v2h-4v3h-3v5h1v3h3v3h7v2h-4v2h-7v-2h-4v-4h-1Z','#ffe0bf')
  +p('M23 24H9v-2h13v-1h6v1h13v2h8v1H23ZM56 28h11v-1h9v2h-6v1h-14Z','#f399a1')
  +p('M0 28h10v3h6v3h11v3h11v-4h10v-3h8v2h6v3h10v3h12v-3h11v-3h9v2h8v3h28v-4h11v-4h10v2h9v2h10v17H0Z','#4a386c');
 for(let i=0;i<60;i++){
  const x=i*3,h=3+(i*17%8);
  art+=r(x,46-h,3,h,'#292852');
  if(i%3)art+=r(x+1,48-h,1,1,i%2?lamp:rose)
 }
 art+=r(0,46,180,14,ink)+r(0,47,180,1,'#735177')+r(0,50,180,1,'#3e3765');
 for(let x=6;x<180;x+=26)art+=r(x,56,13,1,'#d49384');
 // Neon canopy, backlit windows and two pumps.
 art+=r(90,25,70,22,ink)+r(93,28,64,17,'#533654')+r(95,30,60,12,'#fe9670');
 for(let i=0;i<7;i++)art+=r(96+8*i,30,7,9,lamp)+r(96+8*i,30,7,2,'#ffc76e')+r(102+8*i,30,1,12,'#853e58');
 art+=r(134,31,12,16,ink)+r(136,32,8,12,'#65c7cb')+r(136,33,8,6,mint)+r(142,39,1,2,lamp)
  +r(85,20,80,8,ink)+r(86,20,78,2,mint)+r(86,24,78,2,rose)+r(89,27,72,1,lamp)
  +r(111,12,28,13,ink)+r(112,13,26,10,'#3a244c')
  +p('M116 19v-2h3v-2h3v2h-2v2h-2v2h-3v-2Zm7 0v-2h3v-2h3v2h-2v2h-2v2h-3v-2Zm7 0v-2h3v-2h3v2h-2v2h-2v2h-3v-2Z',lamp);
 for(const x of [84,102]){
  art+=r(x-1,35,13,15,ink)+r(x,35,9,13,rose)+r(x,35,9,1,lamp)+r(x+1,37,7,5,ink)+r(x+2,38,5,2,mint)+r(x+3,44,3,1,lamp)+r(x+10,38,1,8,'#85779f')+r(x-2,48,13,2,ink)
 }
 return '<div class="lastStopScene" aria-hidden="true">'+svg('0 0 180 60',art,'shape-rendering="crispEdges"')+'<div>'+bus(mount.coat)+'</div></div>'
}
function showLastShopNotice(){
 if(!trip?.endlessRoad||phase!=='shop'||trip.leaving||pendingPick||modal.open||!firstVisit('finalStop'))return;
 sheet('<div class="lastStopNotice">'+lastStopScene()+'<h2>'+px('FINAL REST STOP',true)+'</h2>'+
  '<div class="lastStopFunds">'+coin+'<strong>$'+tripNum(coins)+'</strong> left to spend</div>'+
  '<p>This is your <b>last shop.</b> Once you leave, it’s just you and Entropy. No more Supply Drops.</p>'+
  '<button class="action" id="shopReady">'+px('OPEN SHOP',true)+'</button></div>');
 $('#shopReady').onclick=closeSheet;
 markTip('finalStop')
}

function keepDriving(run){
 run.shownMods=run.modRewards?.length||0;run.shownItems=run.otherRewards?.length||0;
 closeSheet();trip=run;trip.startedWith=careerGoals().map(g=>!!g[2]);
 prepareEndless();room=null;setRideRules();enterShop();
 savePoint()
}
function explainEndless(){
 const e=trip.endlessRoad,best=endlessBest(trip.start);
 sheet(fieldFrame('Endless road','road',fieldBanner('Final Rest Stop','Your Sanctuary win is safe.')+
 fieldLine('danger','Entropy','One chase. No more stores, Supply Drops or finish lines. Entropy follows the same schedule every run. After hand 5, its base move grows by 30% each hand.')+
 fieldLine('run','Go the distance','Start at Region '+e.startRegion+'. Every '+tripNum(e.span)+' m takes you one region farther. Your best distance stays in Run history.')+
 (best?fieldStats([['Distance to beat',tripNum(best)+' m']]):'')))
}
function launchEndless(){
 const chase=entropyRoom();
 $('#shop').hidden=true;scouting=false;preview=null;epoch++;updateLeft(true);
 setup(chase);savePoint()
}
// Same schedule for every vehicle and difficulty. Only the hand number advances it.
function endlessAdvance(t){
 const hand=Math.max(1,t);
 const opening=1350*(1+.85*Math.log(Math.min(hand,5)));
 return Math.round(opening*1.30**Math.max(0,hand-5))
}
function endSurge(base,surge){
 // Stacked slows can buy time, but the minimum advance grows exponentially too.
 return Math.max(surge,Math.ceil(base*.25))
}
async function markEndless(){
 const e=trip.endlessRoad,distance=Math.max(0,Math.round(pos[0])),n=endlessRegion(distance,e);
 const record=e.best>0&&e.distance<=e.best&&distance>e.best,advanced=n>e.region;
 e.distance=distance;e.hands++;
 if(!advanced&&!record)return;
 e.region=n;
 if(advanced)endlessSky();
 if(advanced)$('#regionName').innerHTML=runLocation(true);
 const box=document.createElement('div');
 box.className='endMarker'+(reduced()||assist.flash?' still':'');box.setAttribute('role','status');
 box.innerHTML='<small>✦ '+(record?'NEW DISTANCE RECORD':'BEYOND SANCTUARY')+' ✦</small><strong aria-label="Region '+n+'">'+px('REGION '+n,true)+'</strong><b>'+tripNum(distance)+' m</b>';
 $('#track').append(box);
 recordEndless(e);
 gameCue('combo',3);
 [440,554,659,880].forEach((f,i)=>tone(f,.18,i*.08,'triangle',.08));
 await new Promise(done=>setTimeout(done,reduced()?900:1250));box.remove()
}
function recordEndless(e){record('Endless · '+endlessProgress(e))}
function endlessCard(r){
 const e=r.endlessRoad,best=Math.max(e.best,endlessBest(r.start)),record=e.distance>best;
 return '<div class="endMedal"><small>✦ '+(record?'NEW DISTANCE RECORD':'ENDLESS ROAD')+' ✦</small><h2 aria-label="Region '+e.region+'">'+px('REGION '+e.region,true)+'</h2><strong>'+tripNum(e.distance)+' m</strong><b>'+e.hands+' hand'+(e.hands===1?'':'s')+(best?' · '+(record?'Previous best ':'Best ')+tripNum(best)+' m':'')+'</b></div><p class="mint">Your Sanctuary win is safe.</p>'
}

function tripSummary(outcome){
 const wins=trip.races.filter(r=>r.won).length;
 return {...trip,at:Date.now(),outcome,wins,coins,deck:collection.length,modCapacity:totalSlots(),trinkets:charms.map(i=>pool[i].id),skill:ultimate?.name,upgrades:levels.slice(),current:phase==='play'?room?.build.name:null}
}
function retireTrip(outcome){
 if(!trip)return null;
 if(outcome==='Safe'&&!trip.lap)trip.sanctuaryReached=true;
 rememberKit();
 clearUnlockNotice();
 const report=tripSummary(outcome),prior=career.clears[mount.id]||0;
 const finalGoals=careerGoals().map(r=>r[2]);
 if(outcome==='Safe'&&trip.gear===prior&&!trip.lap){
  career.clears[mount.id]=trip.gear+1;report.unlocked=true
 }
 if(trip.lap)noteEndless(report);
 else{
  career.log.unshift(report);
  creditGarageLosses(report)
 }
 // Only new garage awards attached to a finished run count. Ignore restores and custom goals.
 const unlocked=report.otherRewards?.map(code=>progressByKey.get(code)).find(e=>
  e?.cat==='buses'&&e.rule?.previous===mount.id&&!prior&&
  (outcome==='Safe'&&report.unlocked||outcome==='Caught'));
 playStats.end(outcome,unlocked?.name);
 delete career.active;trip=null;pendingPick=null;
 const before=report.startedWith??finalGoals;
 report.earned=careerGoals().filter(([,,ok],i)=>ok&&!before[i]).map(([name])=>name);
 delete report.startedWith;writeCareer();return report
}
function waitForTurn(){
 fieldPrompt('Finishing hand','Wait until the chase ends, then try again.','<button class="key" id="ok">Back</button>','road')
}
function parkRide(){
 if(phase==='busy')return waitForTurn();
 if(!savePoint())return fieldPrompt('Run still open',storageIssue||'Wait for the next turn before saving.','<button class="key" id="ok">Keep playing</button>','road');
 closeSheet();run()
}
const tripNum=n=>Number(n||0).toLocaleString('en-US');
const tripText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const tripDate=n=>new Date(n).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const rideIcon=i=>'<span class="tripRide">'+bus(stable[i].coat)+'</span>';

// An uninterrupted strip of roadside scenery, cropped at the edges on phones.
function garageSunset(){
 const r=rect,p=pathD,n=repeatArt;
 const pine=(x,h,c)=>'<g transform="translate('+x+' 92)">'+r(-1,-h,2,h,c)+n(4,j=>{
  const w=Math.floor(h*(j+1)/17);return r(-w,-h+Math.floor(h*(.12+j*.18)),2*w,Math.ceil(h*.19),c)
 })+'</g>';
 return sprite('0 0 360 120',
 ['#151336','#221a53','#322072','#472a89','#6136a5','#7946b6','#9150ca','#ad66df','#d086ec','#e3a2f4'].map((c,i)=>r(0,i*8,360,8,c)).join('')+
 n(42,i=>r((i*113)%360,2+i*19%37,1+i%2,1,i%4?'#ffc2ab':'#fff09f'))+
 n(30,i=>{const y=i-15;const w=Math.round(Math.sqrt(225-y*y));return r(245-w,48+y,2*w,1,'#fff7b7')})+
 n(28,i=>{const y=i-14,w=Math.round(Math.sqrt(196-y*y));return r(251-w,45+y,2*w,1,'#7441b6')})+
 n(10,i=>{const x=i*73%340,y=27+i*17%32;return r(x,y,13+i%4*5,1,'#a084db')+r(x+6,y-2,6+i,2,'#a084db')})+
 p('M0 60L32 33L67 71L89 50L128 78L151 60L194 78L222 57L233 62L265 44L310 70L336 40L360 50V94H0Z','#633ba5')+
 p('M0 57L21 51L71 72L101 56L147 81L164 70L221 81L249 66L288 48L319 66L360 51V93H0Z','#402d80')+
 n(45,i=>{const x=i*8,h=10+(i*17%18);return r(x,91-h,7,h,'#282060')+r(x+2,89-h,3,3,'#282060')+r(x+1,94-h,2,1,'#ff9e72')+r(x+4,97-h,1,2,'#f58178')})+
 n(33,i=>pine(i*11,9+i*17%24,'#201947'))+n(20,i=>pine(i*19,12+i*13%27,'#121133'))+
 r(0,90,360,30,'#272743')+r(0,90,360,2,'#ae8eee')+r(0,92,360,2,'#4b3380')+
 n(12,i=>r(3+i*31,99,18,1,'#77536c'))+r(0,109,360,11,'#141c32')+
 n(13,i=>r(5+28*i,110,15,2,'#ffbb60'))+r(0,115,360,1,'#39425e')+
 n(30,i=>r(17*i%360,116+i*7%4,2+i%6,1,'#30344e')),'rideVista').replace('aria-hidden','preserveAspectRatio="xMidYMid slice" aria-hidden')
}


