let terrainNames;
// Keep the original object as the target of permanent deck edits. Only the
// racer's copy changes. A new route always deals from the real collection.
function matchSlots(options,seen){
 const slots=options.map((_,i)=>i);
 for(const t of seen)if(t<0){
  const j=slots.findIndex(i=>!seen.has(i));
  if(j>=0)slots[j]=t
 }
 return slots
}
function childForm(card,s){
 if(card.origin?.type!==0||isChild(card)||card.childProtected)return card;
 if(enemyDebuff(s,'transformation')){card.childProtected=true;return card}
 return Object.assign(card,{s:WHITE,type:HUMAN,animal:CHILD,species:'route:child',
  name:'Child',key:'Child',base:1+(card.handBonus||0),rank:1,extraStars:0,shop:false,paint:-1})
}
// Threat effects mutate only the racer's copies. The two permanent
// transformations replace an owned card explicitly, as training does.
function roleCards(s){
 return [...s.hand,...s.deck.slice().reverse(),...s.pile,s.reserved,s.returnCard].filter(Boolean)
}
function roleMajority(key){
 const plays=new Map(),counts=new Map();
 const add=(m,k)=>m.set(k,(m.get(k)||0)+1);
 if(key==='species')for(const t of trip?.turns||[]){
  for(const species of t.playedSpecies||t.crew?.map(([id])=>'art:'+id)||[])add(plays,species)
 }
 for(const c of collection)add(counts,c[key]);
 // Break ties by current population, then by stable deck order. An
 // opening Rockslide naturally uses deck population alone.
 return [...counts.keys()].sort((a,b)=>(plays.get(b)||0)-(plays.get(a)||0)||counts.get(b)-counts.get(a))[0]
}
function roleForm(c,kind,stars,suit=c.s,type=c.type){
 delete c.hat;
 specialForm(c,kind,stars,suit,type);
 c.routeOverride=true;
 return c
}
function roleRouteCard(s,c){
 if(room.build.legacyRoute)return c;
 const loseStar=()=>{c.base=Math.max(0,c.base-(c.handBonus||0)-1)+(c.handBonus||0);c.routeOverride=true};
 switch(room.build.name){
 case 'Zombie Horde':
  if(!s.cured&&s.infectedAnimals?.has(c.species))roleForm(c,'Zombie',2,2,NOFAMILY);
  break;
 case 'The Catfather':
  if(c.type===3){if(!enemyDebuff(s,'Fish Bones'))roleForm(c,'Bones',0)}
  else if(c.name==='Cat')roleForm(c,'Panther',5);
  break;
 case 'Rockslide':
  if(c.species===s.rockSpecies&&!enemyDebuff(s,'Petrification'))roleForm(c,'Rock',1,GRAY,NOFAMILY);
  break;
 case 'Evil Dictator':
  if(c.s===s.bannedColor&&!enemyDebuff(s,'Mandatory uniforms')){c.s=WHITE;loseStar()}
  break;
 case 'Sky Sharks':
  if((c.type===1||c.type===3)&&!enemyDebuff(s,'Sky Sharks')){c.type=3;loseStar()}
  break;
 case 'The Exterminator':
  if(c.type===4&&!enemyDebuff(s,'Bug Splat'))roleForm(c,'Splat',0);
  break;
 case 'Time Rift':roleRiftCard(s,c);break
 }
 return c
}
function rolePrepare(s){
 if(room.build.legacyRoute)return;
 if(s.formsPrepared)return;
 s.formsPrepared=true;
 if(room.build.name==='Rockslide')s.rockSpecies=roleMajority('species');
 if(room.build.name==='Evil Dictator')s.bannedColor=roleMajority('s');
 for(const c of roleCards(s))roleRouteCard(s,c)
}
function roleOpening(s){
 if(room.build.legacyRoute)return;
 if(room.build.name==='Zombie Horde'&&!s.infectedAnimals&&!s.cured){
  s.infectedAnimals=new Set();
  // Older saves stored individual Zombies. Expand only those already infected.
  if(s.formsDealt)for(const card of roleCards(s)){
   const c=s.masks?.find(m=>m.card===card)?.old||card;
   if(c.form==='Zombie'&&c.origin)infectAnimal(s,c,true)
  }
 }
 if(s.formsDealt||!s.hand.length)return;
 s.formsDealt=true;
 if(room.build.name==='Zombie Horde'&&!enemyDebuff(s,'Infection'))infectAnimal(s,s.hand[0]);
 if(room.build.name==='Windows Update')roleInstall(s,turn)
}
function roleNatural(c,name,stars){
 const animal=animals.findIndex(a=>a.name===name);
 const source=cards.find(a=>a.animal===animal&&a.s===c.s)||cards.find(a=>a.animal===animal);
 // Artwork remains available when an editable animal row is omitted.
 const template=source||{animal,id:name+'-'+names[c.s],species:'art:'+animal,name,type:2,shop:true,key:'Rabbit',paint:-1,n:0,amount:0};
 return {...template,s:c.s,trait:c.trait,layers:c.layers,base:stars,rank:stars,extraStars:0}
}
function roleReplace(c,after){
 // Keep all in-play identity, counters and temporary bonuses. In particular
 // do not copy handBonus, played or redrawn back into collection.
 delete c.form;delete c.hat;delete c.routeOverride;
 Object.assign(c,after,{base:after.base+(c.handBonus||0)})
}
function roleEvolve(s){
 if(room.build.legacyRoute)return;
 const dino=room.build.name==='Dino Escape';
 const c=s.hand.find(a=>s.held.has(a)&&a.origin&&(!dino||a.type===2));
 const i=collection.indexOf(c?.origin);
 if(i<0)return;
 const before=c.origin;
 let after;
 if(dino){
  if(before.form==='Raptor')return;
  after={...before};delete after.hat;
  specialForm(after,'Raptor',6,before.s,2);
  after.id='route:Raptor:'+before.s;
  delete after.routeOverride
 }else if(before.name==='Crocodile')after={...withStars(before,2),hat:true};
 else after=roleNatural(before,'Crocodile',4);
 if(before.base>after.base&&enemyDebuff(s,'Star loss'))return;
 collection[i]=c.origin=after;
 roleReplace(c,after);discover([after]);
 record(room.build.name+' · '+before.name+' → '+after.name+' '+after.base+'★'+(after.hat?' with a hat':'')+' · Permanent.')
}
function roleRiftCard(s,c){
 const rank=s.riftRanks?.get(c.species);
 if(rank==null)return;
 c.base=rank+(c.handBonus||0);c.routeOverride=true
}
function roleRiftPreview(s,played){
 // The projection has a shallow copy of the racer. Fork its counters
 // before updating them so hover and reorder never age a real animal.
 const next=s.riftRanks=new Map(s.riftRanks),cards=[];
 for(const c of played){
  if(c.reprise){cards.push({...cards[0],reprise:true});continue}
  const rank=next.get(c.species)??(c.base-(c.handBonus||0));
  const base=rank+(c.handBonus||0);
  cards.push(c.base===base?c:{...c,base});
  if(rank>1&&enemyDebuff(s,'Aging'))continue;
  next.set(c.species,rank<=1?5:rank-1)
 }
 return cards
}
function infectionOrigin(c){
 return 'All copies of '+c.origin.name+' are green 2★ Zombies this route. Play 3 Zombies in a row to cure them.'
}
function infectAnimal(s,target,restoring=false){
 const source=target.origin||target;
 if(!source.species||s.cured||s.infectedAnimals?.has(source.species))return;
 (s.infectedAnimals??=new Set()).add(source.species);
 let count=0;
 for(const card of roleCards(s)){
  const c=s.masks?.find(m=>m.card===card)?.old||card;
  if(c.retired||(c.origin||c).species!==source.species)continue;
  if(c.form!=='Zombie')roleForm(c,'Zombie',2,2,NOFAMILY);
  count++
 }
 if(!restoring)record('Zombie Horde · Infected every copy of '+source.name+' (×'+count+').')
}
function roleInfection(s,played){
 if(s.cured)return;
 const infected=c=>c?.form==='Zombie';
 // Consecutive plays can span deals, just like an animal streak.
 for(const c of played){
  s.zombieChain=infected(c)?(s.zombieChain||0)+1:0;
  if(s.zombieChain<3)continue;
  s.cured=true;s.infectedAnimals?.clear();
  for(const c of roleCards(s))if(infected(c)&&c.origin)roleReplace(c,c.origin);
  record('Zombie Horde · Three Zombies in a row cured the deck.');
  return
 }
 for(const [i,c] of s.hand.entries()){
  if(!infected(c)||c.retired)continue;
  const target=[s.hand[i+1],s.hand[i-1]].find(a=>a&&!a.retired&&!infected(a));
  if(!target)continue;
  if(!enemyDebuff(s,'Infection'))infectAnimal(s,target);
  break
 }
}
function roleHatch(s){
 if(room.build.legacyRoute)return;
 if(room.build.name!=='Meteor Rain')return;
 for(const [i,c] of s.hand.entries())if(c.form==='Fossil'&&(s.hand[i-1]?.type===1||s.hand[i+1]?.type===1)){
  roleReplace(c,roleNatural(c,'T-Rex',5));c.routeOverride=true;
  record('Meteor Rain · A Bird hatched a 5★ T-Rex.')
 }
}
function roleCancelInstall(s){
 const c=s.installing;
 if(!c)return;
 delete s.installing;delete c.installing;s.held.delete(c)
}
function roleInstall(s,handNumber){
 if(room.build.legacyRoute)return;
 if(s.hand.length<2||s.silence>=handNumber||enemyDebuff(s,'Windows Update'))return;
 const c=sample(s.hand.filter(a=>a!==s.updated));
 delete s.updated;
 if(!c)return;
 s.installing=c;c.installing=true;s.held.add(c)
}
function roleCommit(s,plan){
 if(room.build.legacyRoute)return;
 const name=room.build.name;
 if(name==='Clogger'){
  for(const c of s.hand)if(!s.held.has(c)&&c.form==='Roll'&&!c.origin)c.retired=true;
  return
 }
 if(hijacked())return;
 if(name==='Windows Update'){
  const c=s.installing;
  if(c&&s.hand.includes(c)&&s.held.has(c)){
   c.base=6+(c.handBonus||0);c.routeOverride=true;s.updated=c;
   record('Windows Update · '+c.name+' installed at 6★.')
  }
  if(c)delete c.installing;
  delete s.installing
 }else if(name==='Time Rift')for(const c of roleCards(s))roleRiftCard(s,c);
 else if(name==='Zombie Horde')roleInfection(s,plan.cards.filter(c=>!c.reprise));
 else if(name==='Meteor Rain'&&turn%2===0){
  for(const c of roleCards(s))if(c.type===2&&c.form!=='Fossil'&&!c.retired&&!enemyDebuff(s,'Meteor Rain'))roleForm(c,'Fossil',1)
 }
}
function roleRoll(s){
 if(room.build.legacyRoute)return;
 if(room.build.name!=='Clogger'||s.thisTurn!==1||hijacked()||enemyDebuff(s,'Toilet Roll'))return;
 s.deck.push(roleForm({},'Roll',0,WHITE,NOFAMILY))
}
function roleSkill(s,name){
 if(s.installing){
  if(name==='Hijack'||!s.hand.includes(s.installing)||s.hand.length<=1)roleCancelInstall(s);
  else s.held.add(s.installing)
 }
 if(['Hot Swap','Time Machine','Fresh Start','Hitchhiker'].includes(name)&&!hijacked())roleHatch(s)
}
function prepareChildren(s){
 if(!room.build.children||s.childrenApplied)return;
 for(const card of [...s.hand,...s.deck.slice().reverse(),...s.pile])childForm(card,s);
 s.childrenApplied=true
}
function routeAnimal(origin,s){
 const card={...origin,origin};
 return room.build.children?childForm(card,s):roleRouteCard(s,card)
}
function childOrigin(c){
 if(!c.origin)return 'Only transformed for this route.';
 return 'Returns to '+names[c.origin.s]+' '+c.origin.name+' after this route.'
}
function setup(selectedRoom,snapshot=null){
 if(selectedRoom.endless&&selectedRoom.build!==entropyThreat)selectedRoom=entropyRoom(selectedRoom);
 $('#route [data-tip-id="routeTip"]')?.remove();
 if(trip&&!snapshot)trip.modRoute={trail:[],threes:true,bench:true,small:true,redraws:trip.redraws};
 if(!snapshot&&!selectedRoom.trainingCourse)workStart();
 undoStack=[];
 setRideRules(!!selectedRoom.trainingCourse);
 const course=selectedRoom.startedCourse??(snapshot?resumeOldCourse(selectedRoom):courseFor(selectedRoom));
 selectedRoom.startedCourse=course;
 finishSpace=selectedRoom.endless?Infinity:course.length;pace=course.pace;tick=course.tick;gateEvery=course.length/(selectedRoom.endless?5:selectedRoom.roadblocks.length+1);
 room=selectedRoom;$('#track').classList.toggle('endlessRoad',!!room.endless);phase='play';prepareRouteSounds(room);
 if(!snapshot&&ultimate)playStats.run('equipped',ultimate.name);
 if(snapshot){
  if(snapshot.sides[0].normalSize||snapshot.sides[0].extraSeats){
   handSize=snapshot.sides[0].hand.length+(snapshot.sides[0].shortHand||0);
   $('#hand').style.setProperty('--hand-size',handSize);$('#hand').dataset.count=handSize
  }
  ({used,stunned,turn,gate,selected,furthest,pos,historyLog,terrain,terrainNames,sides}=snapshot);caught=false
 }else{
 used=stunned=false;turn=1;gate=selected=0;caught=false;furthest=Math.round(course.length*perkAmount("head")/100);pos=[furthest,-headStart(course)];historyLog=[];terrain=targets.map(()=>0);terrainNames=targets.map(()=>[]);
 const deck=selectedRoom.trainingCourse?starterDeck(true):collection;
 sides=[racer(deck.map(origin=>({...origin,origin})),startRedraws()),racer([],0)];
 const driver=sides[0];
 if(riding('Medic')&&trip?.usedShieldStage!==stage)driver.shield=true;
 prepareChildren(driver);
 rolePrepare(driver);
 if(trip?.assistShield){if(driver.shield)driver.backupShield=1;driver.shield=true}
 if(riding('Neon'))driver.charge=frenzyStep*fleet.race;
 if(riding('Rocket')&&depth>0)driver.charge=rocketFuel(trip?.fuel||0);
 if(riding('Bike'))driver.charge=bikeFloor();
 driver.charge+=perkAmount('tank');
 // Give a permanent Imprint a chance to matter even in a short race.
 const draw=sides[0].deck,marked=draw.findIndex(c=>c.trait);
 if(marked>=0)draw.push(...draw.splice(marked,1));
 if(hasMod('early')&&draw.length){
  const best=Math.max(...draw.map(c=>c.base));
  const k=draw.findIndex(c=>c.base===best);
  draw.push(...draw.splice(k,1))
 }
 if(!guided)workOpening(driver);
 if(guided){for(const c of draw)c.base=c.rank??c.base;rigDraw(draw)}
 refill(sides[0]);
 }
 if(snapshot)prepareChildren(sides[0]);
 if(snapshot)rolePrepare(sides[0]);
 roleOpening(sides[0]);
 dealHandThreat(sides[0]);
 gates=room.roadblocks.map(site=>routeSite(site,course));
 if(work(94)){
  const k=gates.findIndex(x=>x.bad);
  if(k>=0)gates[k]=routeSite(room.roadblocks[k].original||starterSites.find(x=>!x.bad),course)
 }
 suppliesByStop=supplyDraft(room,course,gates);
 window.scrollTo(0,0);
 $('#roadStop').hidden=true;
 $('#route').hidden=true;$('#track').hidden=$('#right').hidden=false;
 placeRacePowers();
 refreshRule();
 $('#nextWave').onclick=$('#enemy').onclick=()=>rivalInfo(room);
 $('#lastPlay').hidden=true;
 $('main').classList.toggle('bossRace',!!room.boss);
 $('#scoring').hidden=true;
 $('#streakBurst').hidden=true;
 buildTrack();scheduleMusic();wakeUI();
 gates.forEach((_,i)=>showSite(i));

 if(snapshot)all('.gate').slice(0,gate).forEach(g=>g.classList.add('spent'));
 else showBoss();if(!snapshot&&room.endless)recordEndless(trip.endlessRoad);else if(!snapshot)record(room.build.name+' · '+(pos[0]-pos[1])+' m lead · '+finishSpace+' m route · Stops every '+Math.round(gateEvery)+' m · Power multiplier ×'+pace+'.');
 if(snapshot&&sides[0].pendingService){
  phase='busy';controls();handTransport(true);
  completeDeal(sides[0].hand.slice(),sides[0].pendingService.step,epoch).finally(()=>handTransport(false));
  return
 }
 controls();showDealLinks();
 if(snapshot&&sides[0].scoutOpen&&ultimate?.name==='Scout Ahead'&&!used){loadout();chooseSkill();return}
 if(sides[0].pickStarter){chooseStarter(sides[0]);return}
 if(sides[0].tradeOffer){tradeDiscard(sides[0],sides[0].tradeOffer);return}
 if(practice)nextPracticeStep();
 else if(!snapshot){
  const owner=room;
  setTimeout(()=>{
   if(room!==owner||phase!=='play'||drag||lesson||modal.open||practice)return;
   const key=room.boss?'bossTip':'threat';
   if(needsTip(key))showLesson(key,tutorialCopy(key),()=>[$('#enemy')])
  },room.boss?2670:480)
 }
}
