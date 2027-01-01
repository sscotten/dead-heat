function warnBeforePlay(plan,forecast,redraws,nitrous){
 const shortfall=forecast.choice?'No Supply Drop can save this hand.':tripNum(forecast.short)+' m short of safety';
 const remaining=redraws?tripNum(redraws)+(redraws===1?' redraw left':' redraws left'):sides[0].redraws?'Redraws locked':'No redraws left';
 const power=nitrous?fieldLine(powerIcon(nitrous,3),nitrous.name+'<small>Nitrous ready</small>',nitrousText(nitrous),guideInk.shop):'';
 const info=fieldLine(storm(room.build.hazard),shortfall,'<b>'+remaining+'</b>',guideInk.danger);
 const actions='<div class="fieldActions"><button class="action alt" id="ok" autofocus>Back to hand</button><button class="action" id="playAnyway">Play anyway</button></div>';
 sheet(fieldFrame('You’ll be caught!','danger',info+power+actions,'','lossWarning',''));
 $('#playAnyway').onclick=()=>{closeSheet();play(plan)}
}
async function play(confirmedPlan=null){

 if(trip?.trial===1&&sides?.[0]&&playCards(sides[0]).length>2)return;
 if(lesson?.done||guided&&drill&&drill!=='finale'||guided&&needsPracticeMatch(playCards(sides[0])))return;
 if(modal.open||phase!=='play'||sides[0].aim||!playCards(sides[0]).length)return;
 const id=epoch;
 const forecast=trackView.forecast;
 if(confirmedPlan!==handPreview&&forecast?.state==='caught'){
  const s=sides[0],redraws=redrawLocked()?0:s.redraws;
  const nitrous=ultimate&&!used&&!skillProblem(s,ultimate.name)?ultimate:null;
  if(redraws||nitrous){
   return warnBeforePlay(handPreview,forecast,redraws,nitrous)
  }
 }

 drill='';clearLesson();phase='busy';
 controls();handTransport(true);
 try{
 const beforeMove=pos[0],step=chaseStep(handPreview);
 const modifier={};chaseStep(handPreview,handPreview.distance,modifier);
 if(modifier.percent>0||modifier.extra>0||previousRedrawLock())payHazard(sides[0]);
 undoStack=[];if(trip)trip.lastCause='';
 if(trip)trip.lastNeed=survivalForecast(handPreview,step).short;
 await playHand(0,id);if(id!==epoch)return;
 if(room.endless){
  const hand=trip.turns.at(-1);
  hand.advance=step;
  await markEndless();if(id!==epoch)return
 }
 if(pos[0]>=finishSpace)return finish();
 // The live position wins if the resolved distance ever differs from the preview.
 const surge=room.trainingCourse?practiceAdvance(beforeMove,pos[1],pos[0]-beforeMove):step;
 const old=sides[0].hand.slice();
 endHand(sides[0]);
 await completeDeal(old,surge,id)
 }finally{handTransport(false)}
}
async function completeDeal(old,surge,id){
 const oldRule=room.boss&&$('#enemy')._rule;
 await dealMotion(old,0,false,surge);if(id!==epoch)return;
 if((caught||pos[0]>=finishSpace))return finish();
 phase='play';wakeUI();controls();showDealLinks();
 if(practice)nextPracticeStep();else checkRoadEffects();
 if(!hijacked()&&room.boss&&room.boss.key!=='heads'&&oldRule!==$('#enemy')._rule&&(!chargedBosses[room.boss.key]||!surgeTurn(turn-1)||surgeTurn(turn+1)))showBoss(true)
}
function lockSheet(lock){
 mandatory=lock;
 // Browsers can force-close a dialog on repeated dismissals, even if cancel was prevented.
 modal.setAttribute('closedby',lock||restoreChoice?'none':'closerequest')
}
function sheet(html,lock=false){
 if(pulseMix){pulseMix.gain.setTargetAtTime(0,pulseMix.context.currentTime,.015);pulseMix=null}
 dismissCue();
 controller.refresh();
 clearLesson();hideTip();modal.scrollTop=0;
 lockSheet(lock);
 refreshCatalog=null;
 $('#dialogLevel').innerHTML=trip?difficultyBadge(trip.gear):'';
 $('#sheet').innerHTML=html;

 if($('#sheet').querySelector('.draft,.workshop,.packInfo,.editHand,[data-replace]'))addRunLinks();
 if(!modal.open)modal.showModal();
 wakeUI()
}
function closeSheet(){hideTip();mandatory=false;modal.close()}
modal.addEventListener('close',()=>{
 if(!modal.open&&phase==='stable')return showLobby();
 if(!modal.open&&phase==='route'&&(trip?.startChoices?.length||trip?.gifts?.length)&&!pendingPick)presentStart();
 if(!modal.open&&phase==='shop'&&!pendingPick&&trip?.bonusPacks?.length){bonusFlow();return}
 if(!modal.open&&phase==='done'&&$('#sheet .deckResult')&&(pendingPick||trip?.partChoices)){collectReward(room.edit);return}
 if(!modal.open&&phase==='shop'&&$('#sheet .deckResult'))teachShop();
 if(!modal.open&&$('#sheet :is(#sfCatalog,#collection,#pileView)')){
  refreshCatalog=null;$('#sheet').replaceChildren()
 }
});
function dismissSheet(e){
 if($('#sfCatalog .sfPanel')){e.preventDefault();$('#sfCatalog .sfClose').click()}
 else if(restoreChoice){e.preventDefault();restoreChoice()}
 else if($('#sheet .menuReturn')){
  e.preventDefault();
  if(!e.repeat)$('#sheet .menuReturn').click()
 }
 else if(mandatory)e.preventDefault()
}
modal.oncancel=dismissSheet;
// Replacing the contents of an open dialog can leave keyboard focus on the body.
window.addEventListener('keydown',e=>{
 if(modal.open&&e.key==='Escape'&&!e.defaultPrevented&&(mandatory||restoreChoice||$('#sheet .menuReturn')))dismissSheet(e)
});
function finish(){
 if(practice)return practiceWon();
 setRideRules();document.body.classList.remove('rideExtra');
 const won=!room.endless&&pos[0]===finishSpace;
 if(trip)trip.races.push({name:room.build.name,won,boss:!!room.boss,turn,meters:pos[0],length:room.endless?null:finishSpace});
 const threatLabel=threats[room.build.hazard]?.[0];
 playStats.run(won?'escaped':'caught',threatLabel);
 if(room.boss){playStats.run('boss',threatLabel);if(won&&turn===1)playStats.run('onehand',threatLabel)}
 modRouteGoals(won,won&&room.boss&&stage===bosses.length-1);
 phase='done';raceCount++;scheduleMusic();wakeUI();
 if(won){
 const beforeWork=coins;
 workWon();trip.workCash=coins-beforeWork;
 if(riding('Rocket'))trip.fuel=room.boss?0:sides[0].charge;
 if(riding('Solar'))coins+=fleet.gold;
 room.won=true;
 stages[stage].path.push(room);
 if(room.boss){
  if(work(107))weldDeck(workId(107),wv(107)*wc(107),true);
  grow('natural',1);if(hasMod('assist'))trip.assistShield=true;stage++;depth=0}
 else depth++
 }
 score();
 setRideRules();
 const end=!won||stage===bosses.length;
 const title=end?(won?'ALL SAFE!':'RUN OVER'):room.boss?'BOSS BEATEN!':'ESCAPED!';
 const ridePrize=won&&routeRideReward(sides[0]);
 if(ridePrize)trip.rideReward=ridePrize;
 const selection=won&&!end?selectAnimals():'';
 const result=won?'Your ride escaped!':room.build.name+' caught your ride.';
 $('#message').textContent=result;
 if(won)routeCue('win',room.boss?'boss':'route');
 else if(!room.endless)[330,294,220].forEach((f,i)=>tone(f,.35,i*.105));
 const summary='<div class="podium '+(won?'won':'lost')+'"><div class="flagBand"></div><h2>'+px(title,true)+'</h2>'+bus(mount.coat)+'</div>';
 if(end){
  if(won){trip.finalPayout=guaranteedGold(room);coins+=routeGold(room)*(trip.doubleReward?2:1);delete trip.doubleReward;showRunCash(coins)}
  if(ridePrize){trip.rideEnd=true;savePoint();return collectReward(room.edit)}
  return completeRide(won,won?selectAnimals():'')
 }
 const reservePay=hasMod('reserve')&&sides[0].redraws>0&&Math.random()*100<partValues['reserve.chance']?partValues['reserve.coins']:0;
 if(room.boss&&!trip.lap){
  const choices=pickParts();
  if(choices.length)trip.partChoices=choices
 }
 const payout=reservePay+(ownsStyle('invest')?Math.floor(coins/C.invest):0)+routeGold(room);
 if(ownsStyle('invest'))addImpact(strategy('invest'),'gold',Math.floor(coins/C.invest));
 if(trip.doubleReward&&room.boss)coins+=routeGold(room);
 coins+=payout;
 if(!room.boss&&!rewardAvailable(room.edit))room.edit=9;
 const prize=(trip.doubleReward?'Double Coupon · ':'')+(reservePay?'Reserve +$'+reservePay+' · ':'')+(trip.partChoices?(trip.partChoices.length>1&&picksAvailable()>1?'Choose 2 Perks':'Choose a Perk'):room.boss?'Region '+(stage+1)+' unlocked':editText(room.edit));
 if(!room.boss&&hasMod('vip')){
  const others=shuffle(routeRewardIds.filter(i=>i!==room.edit&&rewardAvailable(i)&&!(i===1&&collection.length<=minDeck)));
  trip.rewardChoice=[room.edit,...others.slice(0,2)]
 }
 const bonus=!room.boss&&!trip.rewardChoice&&room.edit===9?extraPrize:0;
 coins+=bonus;
 showRunCash(coins);
 pendingPick=room.boss||trip.rewardChoice||room.edit===9?null:rewardPick(room.edit);
 rememberKit();
 showVictory(summary+selection,payout+bonus+(trip.workCash||0)+(trip.doubleReward&&room.boss?routeGold(room):0)+(riding('Solar')?fleet.gold:0),trip.rewardChoice?'VIP Pass · Choose a reward':bonus?'Includes your $'+bonus+' bonus':prize);
 savePoint();salute()
}
function completeRide(won,selection){
 const completed=trip;
 if(won&&!trip.lap)saveCritters(collection,true);
 const resultCard=retireTrip(won?'Safe':'Caught');scheduleMusic();
 const prizes=earnedContent(resultCard,resultCard.shownMods,resultCard.shownItems);
 let celebrate=won;
 const replay=()=>unlockShowcase(prizes,resultCard,()=>{showEnding();if(celebrate)salute();celebrate=false});
 function showEnding(){
  const unlock=won&&resultCard.unlocked?'<p class="gold">'+difficultyLabel(resultCard.gear+1)+' unlocked for '+mount.name+'!</p>':'';
  const canRetry=availableItem(stable[resultCard.ride]);
  sheet('<div class="terminal">'+(resultCard.endlessRoad?endlessCard(resultCard):resultCard.lap?'<div class="outTitle">'+px(won?'LAP CLEAR!':'ENDLESS OVER',true)+'</div><p class="mint">Sanctuary win saved · '+(resultCard.wins-12)+' extra route'+(resultCard.wins===13?'':'s')+'</p>'+(won?'':lastStand(resultCard)):won?arrivalCard(resultCard):'<div class="outTitle">'+px('RUN OVER',true)+'</div>'+lastStand(resultCard))+
   '<div class="arcLevel">'+difficultyBadge(resultCard.gear)+(won&&resultCard.finalPayout?'<span class="routePay">+$'+resultCard.finalPayout+' boss reward</span>':'')+unlock+'</div>'+selection+(prizes.length?'<button class="key" id="replayUnlocks">'+endingLabel('unlock','VIEW '+prizes.length+' UNLOCK'+(prizes.length===1?'':'S'))+'</button>':'')+(won&&!resultCard.lap?rescueRibbon(resultCard):resultCard.endlessRoad?'':journeyNotes(resultCard))+
   fieldStats([[won&&!resultCard.lap&&resultCard.peak>bests(career.log.filter(r=>r.start!==resultCard.start))[0]?'★ New best':'Best hand',tripNum(resultCard.peak)+' m'],['Frenzy','×'+resultCard.high],['Rescued',tripNum(resultCard.saved)]])+
   '<div class="tripButtons"><button class="key statsLink">'+endingLabel('graph','RUN STATS')+'</button><button class="key" id="visitHome">'+endingLabel('tree','SANCTUARY')+'</button></div>'+
   (!won&&canRetry?'<button class="action" id="fastRetry">'+('Retry · '+mount.name)+'</button>':'')+
   (won?'<button class="action" id="keepDriving">'+endingLabel('infinity','OUTRUN THE UNIVERSE')+'</button><small class="lapInfo"><b>Endless mode</b> · Keep your build. Your win is safe.</small>':'')+
   '<button class="key" id="again">'+endingLabel('flag',won?'FINISH RUN':'MAIN MENU')+'</button></div>',true);
  if(prizes.length)$('#replayUnlocks').onclick=replay;
  if(prizes.some(e=>e.cat==='charms'))contextNote('unlockTip',$('#replayUnlocks'),true);
  if(won&&!resultCard.lap){paintHome($('#homeArrival'),-1,true);modal.scrollTop=0;if(celebrate)skySalute();$('#postcard').onclick=()=>victoryCard(resultCard,showEnding)}
  if(won)$('#keepDriving').onclick=()=>keepDriving(structuredClone(completed));
  if($('#fastRetry'))$('#fastRetry').onclick=()=>{
   closeSheet();run();nextTrial=resultCard.trial??null;
   startTrip(resultCard.ride,resultCard.gear)
  };
  $('.statsLink').onclick=()=>showReport(resultCard,showEnding);
  $('#visitHome').onclick=()=>visitHome(showEnding);
  $('#again').onclick=()=>{closeSheet();run()};
 }
 replay();

 return
 }
function showVictory(summary,cash,prize){
 const back=()=>showVictory(summary,cash,prize);
 sheet(summary+routeFuelPrize()+'<div class="winnings">'+coin+' +'+cash+'</div><div class="payoutPrize">'+prize+'</div><div class="tripButtons"><button class="key statsLink">Run stats</button><button class="action" id="claimPrize">'+(trip.rideReward?mount.name:trip.partChoices?(trip.partChoices.length>1&&picksAvailable()>1?'Perks':'Perk'):pendingPick||trip.rewardChoice?'Claim reward':'Rest Stop')+' ›</button></div>',true);
 $('.statsLink').onclick=()=>showReport(tripSummary('Racing'),back);
 $('#claimPrize').onclick=()=>{tone(675,.2);collectReward(room.edit)}
}
