function buyPack(item){
 if(phase!=='shop'||modal.open||pendingPick||item.sold||!packStock.includes(item)||!packAvailable(item.kind))return;
 const {kind}=item,grade=item.grade,cost=packPrice(item);
 if(!canAfford(cost))return;
 const choices=drawPack(kind,grade);
 if(!choices.length)return;
 if(trip.coupon&&shopPrice(item,packPrice(item,true))>0)delete trip.coupon;

 if(hasMod('frequent')&&!(work(62)&&kind===4))trip.packCounter=freePack()?0:(trip.packCounter||0)+1;
 notePurchase();trip.lastPack=kind;trip.packsBought=(trip.packsBought||0)+1;
 hideTip();if(item.clearance)trip.saleUsed=true;item.sold=true;spend(cost,'');
 pendingPick={kind,offers:choices};
 openPack(kind,grade,choices,finishPurchase)
}
const sample=a=>a[Math.floor(Math.random()*a.length)];
// The base roll sets stars and attachment odds. Grade the finished offer
// separately so a promotion cannot reroll the animal or add another star.
function animalOfferTier(baseTier,card){
 return Math.min(rarities.length-1,baseTier+Number(!!card.trait))
}
function drawPack(kind,grade,force=null){
 if(kind===5||kind===6)return rollEdits(grade,force,packChoices(),kind);
 const offers=[];
 for(let j=0;j<(force==null?packChoices():3);j++){
 let rarity=force??roll(odds[grade]),entry;
 if(kind===0){
 const animals=cards.filter(c=>packAnimal(c)&&!offers.some(o=>o.card.id===c.id));
 const card=sample(animals.filter(c=>c.packTier!=null?c.packTier===rarity:(c.rank??c.base)===(rarity===0?4:5)))||sample(animals);
 if(card){
 rarity=card.packTier??((card.rank??card.base)===4?0:(card.rank??card.base)<4?rarity:Math.max(1,rarity));
 const dressed=dressCard(withStars({...card},rarity===2?1:0),Math.min(1,tuning.packEnhancement[rarity]/100),rarity);
 entry={card:dressed,name:card.name,desc:(dressed.trait?traitOf(dressed).name+' · ':'')+typeName(card.type)+' · Power '+dressed.base,rarity:animalOfferTier(rarity,dressed)}
 }
 }else if(kind===4){
 const available=availableUpgrades().filter(i=>!offers.some(o=>o.t===i));
 if(!available.length)break;
 const t=sample(available.filter(i=>upgradeTiers[i]==null||upgradeTiers[i]===rarity))??sample(available);
 const base=upgradeTiers[t]??rarity;entry=upgrade(t,base+1+perkAmount('fast'));entry.rarity=base
 }else{
 const list=(kind===1?newCharmIds().filter(id=>!overhaul(id)&&offerMod(id)&&!heldOffer({id})&&!inventory.some(o=>o.held&&o.id===id)).map(id=>({id,name:pool[id][0],desc:pool[id][1],rarity:charmTier(id)})):ultimates.filter(u=>availableItem(u)&&u!==ultimate)).filter(o=>!offers.some(x=>x.name===o.name));
 entry=sample(list.filter(o=>o.rarity===rarity))||sample(list)
 }
 if(entry)offers.push(entry)
 }
 if(kind===0&&force==null&&hasMod('magnet'))earnedTrait(offers,grade);
 return offers
}
function confetti(count){
 return '<div class="confetti" aria-hidden="true">'+Array.from({length:count},(_,k)=>{
 const angle=k*2.4,radius=7+(k*7%17);
 return '<i style="--x:'+(Math.cos(angle)*radius).toFixed(2)+'em;--y:'+(Math.sin(angle)*radius).toFixed(2)+'em;--d:'+(k%12*.04)+'s;--turn:'+(k*53)+'deg;--c:'+['#ffdf60','#fffce8','#ff7e4b','#fff1a5'][k%4]+'"></i>'
 }).join('')+'</div>'
}
function revealRare(kind,offer,done){
 const gold=offer.rarity===2;
 const art=kind===5||kind===6?editArt(offer):kind===0?face(offer.card):kind===1?'<div class="charm">'+tile(offer.id)+'</div>':powerIcon(offer,kind);
 const crown=svg('0 0 36 18','<path fill="#ffab24" d="M1 3l9 5 8-8 8 8 9-5-4 14H5Z"/><path fill="#fff4aa" d="M1 3l9 5 8-8 8 8 9-5-4 10H5Z"/><path fill="#ff6549" d="M18 5l3 4-3 3-3-3Z"/>','class="crown"');
 sheet('<div class="discovery tier'+offer.rarity+'"><div class="nova"></div><div class="orbit"></div>'+confetti(gold?76:25)+'<div class="showpiece">'+(gold?crown:'')+art+'</div><div class="legendTitle">'+px(gold?'LEGENDARY':'RARE',true)+'</div><strong>'+offer.name+'</strong></div>',true);
 if(gold){
 [98,147,196].forEach(n=>tone(n,1.1,.06,'triangle',.12));
 [392,494,587,784,988,1175,1568,1976].forEach((n,j)=>tone(n,.5,j*.073,'sine',.11));
 [523,659,784,1047].forEach((n,j)=>tone(n,1,.65+j*.04,'triangle',.08))
 }else [330,494,659,988].forEach((n,j)=>tone(n,.38,j*.08));
 setTimeout(done,gold?2300:1080)
}
function openPack(kind,grade,offers,done){
 workOpened();
 if(!offers.length){coins+=5;closeSheet();done('+$5');return}
 const id=epoch;
 sheet('<div class="opening" style="--ink:'+packColors[grade]+'"><div class="rays"></div><div class="wrapper">'+foil(kind,grade)+foil(kind,grade)+'</div><b>'+gradeLabel(grade)+packs[kind][0]+' Pack</b></div>',true);
 flick();[165,220,247,330,494,659,988].forEach((n,i)=>tone(n,.16,i*.078,'triangle',.065));
 if(!reduced())sparks($('.wrapper'));
 setTimeout(()=>{
 if(epoch!==id)return;
 const best=offers.reduce((a,b)=>b.rarity>a.rarity?b:a);
 const deal=()=>{if(epoch===id){tone(523,.22);tone(784,.25,.09);chooseOffer(kind,offers,done)}};
 if(best.rarity&&!reduced())revealRare(kind,best,deal);else deal()
 },reduced()?100:820)



}
// Each committed offer keeps its targets through inspection and resume.
let editSamples=new WeakMap(),restoreChoice=null;
function offerDraw(owner){
 queueSave();
 let draw=editSamples.get(owner);
 if(!draw||draw.deck.length!==collection.length||draw.deck.some((card,k)=>card!==collection[k])){
  draw={deck:collection.slice(),species:new Map()};
  editSamples.set(owner,draw)
 }
 return draw
}
function editHand(owner,blocked){
 const draw=offerDraw(owner);
 if(!draw.order){
  draw.order=shuffle(collection.map((_,i)=>i));
  // Training offers a way past five whenever the deck supports it.
  if(owner.key==='training'){
   const k=draw.order.findIndex(i=>collection[i].base+starGainFor(owner)>5);
   if(k>=tuning.editSample)draw.order.unshift(...draw.order.splice(k,1))
  }
 }
 return draw.order.filter(i=>!blocked?.(collection[i])).slice(0,tuning.editSample+(hasMod('tools')?partValues.tools:0))
}
function sampleSpecies(owner,list,id){
 const saved=offerDraw(owner).species;
 if(!saved.has(id))saved.set(id,shuffle(list.slice()).slice(0,3));
 return saved.get(id)
}
function streakPick(o,i){
 const {t,n,rarity}=o,lv=levels[t]+1,chorus=t===chorusSlot,family=t<families.length;
 const kind=chorus?'Animal':family?'Family':'Color';
 const tint=chorus?'#ffbc5e':family?'#e4a2ff':light[t-families.length];
 const title=chorus?'Animal Streak':family?typeName(t):names[t-families.length];
 const amount='+'+tenth(n*streakPower[t])+(chorus?' Frenzy':' Power');
 const caption=chorus?'First animal match each hand':'Each '+title+' '+kind.toLowerCase()+' match';
 return '<button class="pickReward upgradePick tier'+rarity+'" data-pick="'+i+'" style="--ink:'+tints[rarity]+';--tone:'+tint+';--delay:'+i*.08+'s">'+powerIcon(o,4)+
 '<span class="upgradeName">'+gradeLabel(rarity,true)+'<b>'+title+'</b></span><span class="upgradeLv">Lv '+lv+' <i>→</i> <b>Lv '+(lv+n)+'</b></span><span class="upgradeGain"><b>'+amount+'</b>'+caption+groupFit(t)+'</span></button>'
}
function choicePowers(){
 const strip=document.createElement('div');
 strip.className='choicePowers';
 const power=(label,name,art,desc,tint)=>'<div class="choicePower" style="--tone:'+tint+'">'+art+
  '<div><div class="powerTitle"><strong>'+name+'</strong><span>'+label+'</span></div><div class="powerText">'+desc+'</div></div></div>';
 strip.innerHTML=power('Vehicle Ability',mount.name,bus(mount.coat),mount.desc+(trip?.mods?.length?' · '+trip.mods.map(k=>rideParts[k][0]).join(' + '):''),mount.coat[0])+
  (ultimate?power('Nitrous',ultimate.name,powerIcon(ultimate,3),nitrousText(ultimate),'#ffce69'):'');
 return strip
}
function addRunLinks(tab='',deckSlot=null){
 const host=$('#sheet'),bar=document.createElement('div');
 bar.className='runLinks';
 bar.innerHTML=(tab?menuReturn('',false,'returnPick'):'')+
 '<button data-run-tab="deck" aria-pressed="'+(tab==='deck')+'">'+svg('0 0 20 20','<path fill="currentColor" d="M1 4h3v12h9v3H1zM6 1h12v13H6z"/><path fill="#12263c" d="M9 5h6v2H9zm0 4h4v2H9z"/>')+'Deck <b>'+collection.length+'</b></button>'+
 '<button data-run-tab="charms" aria-pressed="'+(tab==='charms')+'">'+svg('0 0 20 20','<path fill="currentColor" d="M12 2h3l-3 3v2l2 2h2l3-3v3l-2 3-5 1-6 6H3l-2-2v-3l7-7V5z"/>')+'Mods <b>'+modCount()+'</b></button>';
 if(deckSlot){
  bar.querySelector('[data-run-tab="charms"]').remove();
  deckSlot.append(bar)
 }else host.prepend(bar,choicePowers());
 if(tab)bar.firstChild.onclick=restoreChoice;
 for(const b of bar.querySelectorAll('[data-run-tab]'))b.onclick=()=>{
  if(!restoreChoice){
   const nodes=[...host.childNodes],y=modal.scrollTop,lock=mandatory;
   restoreChoice=()=>{
    hideTip();host.replaceChildren(...nodes);restoreChoice=null;lockSheet(lock);
    // Reattaching the same cards must not deal them across the Back button again.
    for(const a of host.getAnimations({subtree:true}))if(a.animationName==='flipIn')a.finish();
    b.focus({preventScroll:true});modal.scrollTop=y;controller.refresh()
   }
  }
  const next=b.dataset.runTab;
  if(next==='deck'){
   deckSheet();
   host.querySelector('#ok').closest('.deckActions').remove()
  }else{
   sheet('<div class="ownedCharms"><h2>'+px('YOUR MODS',true)+'</h2>'+(charms.map(n=>'<div class="charm well">'+tile(n)+'</div>').join('')||fieldLine(foil(1,0),'No mods yet','Buy a mod or open a Mod Pack to gain a passive ability.',guideInk.shop))+'</div>')
  }
  addRunLinks(next);
  modal.scrollTop=0;
  host.querySelector('.returnPick').focus({preventScroll:true})
 }
}


function chooseOffer(kind,offers,done,heading=packs[kind][0]+' Pack',prompt=null){
 if(kind===1)duplicateOffer(offers);
 if(kind===5||kind===6){
  // Already-open mixed packs from older saves keep their exact offers.
  const legacy=kind===5&&offers.some(o=>o.key==='enhance');
  return toolChoices(offers,done,legacy?'Training & Imprints':heading)
 }
 const finish=msg=>{closeSheet();done(msg)};
 const skip=()=>{skipWorkPack();finish('')};
 if(pendingPick?.offers===offers&&offers.includes(pendingPick.committed))return choose(pendingPick.committed);
 const note=prompt??([0,4,5,6].includes(kind)?'Choose one · Permanent for this run':kind===3&&ultimate?'Replace '+ultimate.name:'Keep one');
 sheet('<div class="draft"><h2>'+heading+'</h2><p>'+note+'</p><div class="offerGrid'+(offers.length>=4?' fourPicks':'')+'">'+offers.map((o,i)=>{
 if(kind===4)return streakPick(o,i);
 const art=kind===0?face(o.card):kind===1?'<div class="charm">'+tile(o.id)+'</div>':powerIcon(o,kind);
 return '<button class="pickReward tier'+o.rarity+'" data-pick="'+i+'" style="--ink:'+tints[o.rarity]+';--delay:'+Math.min(3,i)*.12+'s">'+gradeLabel(o.rarity,true)+art+(kind===0?animalSummary(o.card):kind===1?charmFit(o.id):'<span><strong>'+o.name+'</strong>'+(kind===3?nitrousText(o):o.desc)+'</span>')+'</button>'

 }).join('')+'</div><button class="key" id="pass">Skip</button></div>',true);
 const hasDrive=offers.some(o=>kind===1?modFactor(o.id):kind===3&&o.name==='Overload');
 const teaching=hasDrive&&needsTip('overdriveTip')?'overdriveTip':['packTip','modTip',null,'skillTip','streakTip'][kind];
 if(teaching)contextNote(teaching,$('.draft>p'),true);
 $('#pass').onclick=skip;
 all('[data-pick]').forEach((el,i)=>el.onclick=()=>{if(el.isConnected)choose(offers[i])});
 function choose(o){
 const take=()=>{tone(740,.18);tone(1109,.32,.09);finish(o.name+' added')};
 if(kind===0){
  const before=collection.slice();
  addAnimals(o.card);take();deckResult('add',before);return
 }
 if(kind===1){
  commitPick(offers,o);
  return takeCharm(o.id,()=>{refreshFeatures();take()},skip,null,o)
 }
 if(kind===3&&ultimate){
  commitPick(offers,o);
  const side=(name,u)=>'<div class="stockLabel">'+name+'</div><div class="powerCompare">'+powerIcon(u,3)+'<div><b>'+u.name+'</b><p>'+nitrousText(u)+'</p></div></div>';
  sheet('<section class="gearDesk">'+side('Current Nitrous',ultimate)+side('New Nitrous',o)+'<button class="action" id="replacePower">Equip '+o.name+'</button><button class="key" id="skipPower">Skip pack</button></section>',true);
  $('#skipPower').onclick=skip;$('#replacePower').onclick=()=>{ultimate=o;take()};return
 }
 if(kind===3)ultimate=o;
 if(kind===4)gainStreak(o.t,o.n);
 take()
 }
}
function rewardPick(edit){
 if(edit<3)return {edit,owner:{}};
 const kind=rewardPack(edit);
 if(kind!=null){
  const grade=rewardGrade(edit,stage);
  return {kind,grade,offers:drawPack(kind,grade)}
 }
 if(edit===10){
  const offers=drawPack(0,0,1);
  return {kind:0,offers,heading:offers.every(o=>o.rarity>=1)?'Choose a rare animal':'Choose an animal'}
 }
 if(edit===12)return {kind:4,offers:drawPack(4,0,0),heading:'Upgrade a streak'};
 return null
}
function finishPurchase(msg){
 const service=pendingPick?.service;
 if(service==='training')trip.giftTrain.shift();
 if(service==='paint')trip.paintUsed=true;
 if(service==='rescue')pendingPick.item.sold=true;
 pendingPick=null;renderShop(msg)
}

// Visuals use the saved cards only. Finish, skip and resume never roll another merge.
function mixerStage({parents,plays,result}){
 const source=(c,k)=>'<div class="mixInput mix'+k+'" style="--shade:'+light[c.s]+'">'+face(c)+
  '<strong>'+tripText(c.name)+'</strong><small>'+plays[k]+(plays[k]===1?' play':' plays')+'</small></div>';
 const part=c=>'<b style="--shade:'+light[c.s]+'">'+c.base+'★</b>';
 const dust=Array.from({length:24},(_,k)=>{
  const paint=[light[parents[0].s],'#ffe360','#fffbe5',light[parents[1].s]];
  return '<i style="--angle:'+15*k+'deg;--travel:'+(20+k*13%23)+'cqw;--paint:'+paint[k%4]+'"></i>'
 }).join('');
 const total=parents.map(part).join('<span>+</span>')+'<span>=</span><b class="mixTotal">'+result.base+'★</b>';
 const extras=[result.trait&&traitOf(result).name].filter(Boolean);
 return '<div class="mixMath" aria-label="'+parents[0].base+' plus '+parents[1].base+' equals '+result.base+' stars">'+total+'</div>'+
  '<div class="mixGrid"><div class="mixRotor" aria-hidden="true"></div><div class="mixPlus" aria-hidden="true"></div>'+
  parents.map(source).join('')+
  '<div class="mixOutput">'+face(result)+'<strong>'+tripText(result.name)+'</strong><small>NEW CARD</small></div>'+
  '<div class="mixBlast" aria-hidden="true">'+dust+'</div></div>'+
  (extras.length?'<div class="mixKeep">'+extras.map(tripText).join(' · ')+'</div>':'')
}
// A short filtered paper pull and a low mechanical clunk. Use a local noise
// sequence so the animation never consumes any of the run's random draws.
function mixerCue(impact){
 if(muted||gameParked||frozen||!window.AudioContext)return;
 unlockAudio();
 const now=audio.currentTime,len=impact ? .2:.36,buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate);
 const samples=buf.getChannelData(0);
 let seed=73;
 for(let k=0;k<samples.length;k++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;samples[k]=seed/2147483648-1}
 const sound=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 sound.buffer=buf;filter.type='bandpass';filter.Q.value=.78;
 filter.frequency.setValueAtTime(impact?1950:410,now);
 filter.frequency.exponentialRampToValueAtTime(impact?250:2800,now+len);
 gain.gain.setValueAtTime(.001,now);
 gain.gain.exponentialRampToValueAtTime(impact ? .16:.064,now+(impact ? .004:len*.8));
 gain.gain.exponentialRampToValueAtTime(.001,now+len);
 sound.connect(filter);filter.connect(gain);gain.connect(fxBus);sound.start();
 if(impact){
  const hit=audio.createOscillator(),bass=audio.createGain();
  hit.frequency.setValueAtTime(176,now);hit.frequency.exponentialRampToValueAtTime(54,now+.18);
  bass.gain.setValueAtTime(.001,now);bass.gain.linearRampToValueAtTime(.22,now+.008);bass.gain.exponentialRampToValueAtTime(.001,now+.25);
  hit.connect(bass);bass.connect(fxBus);hit.start();hit.stop(now+.26)
 }
}
function mealStage(bonus){
 const choices=bonus.slots.map((i,k)=>{
  const c=collection[i],chosen=i===bonus.chosen,from=c.base-(chosen?bonus.amount:0),to=from+bonus.amount;
  const rank='<small class="mealRank">'+from+'★ <span>→</span> <b>'+to+'★</b></small>';
  return '<button type="button" data-meal="'+i+'" class="mealCard'+(chosen?' fed':'')+'" style="--slide:'+
   ((bonus.slots.length-1)/2-k)+';--color:'+light[c.s]+'" '+(bonus.chosen!=null?'disabled':'')+'>'+
   '<div class="mealFace">'+face(c)+'</div><strong>'+tripText(c.name)+'</strong>'+rank+'</button>'
 }).join('');
 const heart=svg('0 0 11 10','<path fill="#8c2341" d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"/><path fill="#ff5372" d="M1 2h1V1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1Z"/><path fill="#fff6d7" d="M2 2h2v1H3v1H2Z"/>');
 const star=svg('0 0 20 19','<path fill="#ff9234" d="M10 0l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/><path fill="#ffeb65" d="M10 0l3 6 7 1-5 4 1 6-6-3-6 3 1-6-5-4 7-1Z"/><path fill="#fffce0" d="M10 3v7L3 8l5-1Z"/>');
 const sparks=Array.from({length:16},(_,j)=>'<i style="--angle:'+j*22.5+'deg;--reach:'+(14+j*7%15)+'cqw"></i>').join('');
 return '<div class="mealGrid">'+choices+'<div class="mealScene" aria-hidden="true">'+
  '<div class="snackVan">'+bus(mount.coat)+'</div>'+
  '<div class="snack">'+svg('0 0 24 17',truckSign('Food'),'shape-rendering="crispEdges"')+'</div>'+
  '<div class="mealLove">'+heart+heart+'</div><div class="mealStar">'+star+'</div>'+
  '<div class="mealBurst">'+sparks+'</div><div class="mealBonus">+'+bonus.amount+'★</div></div></div>'
}
// Two short, filtered crunches with a soft pop. Keep the run RNG untouched.
function biteCue(){
 if(muted||!window.AudioContext||frozen||gameParked||document.hidden||!assist.sound)return;
 unlockAudio();
 const len=Math.ceil(audio.sampleRate*.14),clip=audio.createBuffer(1,len,audio.sampleRate),wave=clip.getChannelData(0);
 let seed=121;
 for(let k=0;k<len;k++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const t=k/audio.sampleRate,env=Math.exp(-75*t)+(t>.039?.71*Math.exp(-60*(t-.039)):0)+(t>.075?.39*Math.exp(-74*(t-.075)):0);
  wave[k]=(seed/2147483648-1)*env*.24
 }
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter();
 filter.type='bandpass';filter.frequency.value=2050;filter.Q.value=.77;
 src.buffer=clip;src.connect(filter);filter.connect(fxBus);src.start();
 tone(162,.13,.032,'triangle',.089)
}
// Both vehicle rewards are committed before playback. Inspection, skip and
// resume finish the reveal without applying the reward a second time.
function animateRideReward(bonus,mode,showResult){
 if(hydrating||reduced()||rush){showResult();return null}
 const food=mode==='feeding',panel=$('#sheet .rideReward'),next=$('#rideRewardNext'),header=panel.querySelector('h2');
 const duration=food?standardMs(2010,1240):standardMs(2050,1260),timers=[];
 const active=()=>panel.isConnected&&modal.open&&trip?.rideReward===bonus;
 const later=(fraction,cb)=>timers.push(setTimeout(()=>{if(active())cb()},fraction*duration));
 let revealed=false;
 function reveal(){
  if(revealed)return;
  revealed=true;showResult()
 }
 function finish(){
  for(const t of timers)clearTimeout(t);
  if(!panel.classList.contains(mode))return false;
  panel.classList.remove(mode);reveal();
  next.textContent='Continue ›';
  return true
 }
 panel.style.setProperty('--reward-time',duration+'ms');
 panel.classList.toggle('rewardSoft',assist.flash);
 panel.classList.add(mode);header.innerHTML=px(food?'ORDER UP!':'MIXING',true);
 next.textContent='Skip animation ›';
 for(const b of modal.querySelectorAll('[data-run-tab]'))b.addEventListener('click',finish,{once:true});
 if(food){
  flick();
  later(.165,()=>tone(775,.19,0,'sine',.062));
  later(.26,()=>{tone(398,.11,0,'triangle',.052);tone(614,.14,.06,'triangle',.034)});
  later(.51,biteCue);
  later(.69,()=>{reveal();starChime()})
 }else{
  later(.10,()=>tone(354,.1,0,'triangle',.046));
  later(.20,()=>tone(478,.1,0,'triangle',.046));
  later(.34,()=>mixerCue(false));
  later(.52,()=>mixerCue(true));
  later(.62,()=>{reveal();starChime()})
 }
 later(1,finish);
 return finish
}
function presentRideReward(edit){
 const bonus=trip.rideReward,food=bonus.kind==='Food',waiting=food&&bonus.chosen==null;
 const done=food?'STAR UP!':'MIX COMPLETE',title=waiting?'FEED AN ANIMAL':done;
 const help='<div class="mealHelp">Choose one for <b>+'+bonus.amount+'★</b> this run</div>';
 const nextButton='<button class="action" id="rideRewardNext"'+(waiting?' hidden':'')+'>Continue ›</button>';
 const art=food?mealStage(bonus)+'<div class="mealFooter">'+(waiting?help:'')+nextButton+'</div>':mixerStage(bonus)+nextButton;
 sheet('<div class="rideReward '+(food?'foodReward':'mixReward')+'"><h2 aria-live="polite">'+px(title,true)+'</h2>'+art+'</div>',true);
 addRunLinks();
 const panel=$('#sheet .rideReward'),next=$('#rideRewardNext'),header=panel.querySelector('h2');
 let skip=null;
 const result=()=>{
  header.innerHTML=px(done,true);
  if(food){
   const animal=collection[bonus.chosen];
   panel.querySelector('.fed .mealFace').innerHTML=face(animal);
   header.setAttribute('aria-label',animal.name+' upgraded to '+animal.base+' stars')
  }
 };
 next.onclick=()=>{
  if(trip?.rideReward!==bonus||bonus.kind==='Food'&&bonus.chosen==null||skip?.())return;
  const final=trip.rideEnd,selection=final?selectAnimals():'';
  delete trip.rideReward;delete trip.rideEnd;
  if(final)return completeRide(true,selection);
  savePoint();collectReward(edit)
 };
 if(waiting){
  const options=panel.querySelectorAll('[data-meal]');
  for(const b of options)b.onclick=()=>{
   if(trip?.rideReward!==bonus||!applyFoodReward(bonus,+b.dataset.meal))return;
   savePoint();
   const focused=b.matches(':focus-visible');
   for(const pick of options)pick.disabled=true;
   b.classList.add('fed');
   panel.querySelector('.mealHelp').remove();next.hidden=false;
   skip=animateRideReward(bonus,'feeding',result);
   if(focused)next.focus({preventScroll:true})
  }
 }else if(!food)skip=animateRideReward(bonus,'mixing',result);
 else result()
}
function collectReward(edit){
 if(trip?.rideReward)return presentRideReward(edit);
 const done=()=>{closeSheet();enterShop()};
 if(trip?.partChoices)return garageReward();
 if(trip?.rewardChoice)return vipReward();
 if(!pendingPick)return done();
 if(edit<3)return deckSheet(edit,true);
 const {kind,offers,heading}=pendingPick;
 if(rewardPack(edit)!=null&&!pendingPick.workOpened)return openPack(kind,pendingPick.grade??stage,offers,done);
 chooseOffer(kind,offers,done,heading)
}

function rollCharms(featured=null,previous=[]){
 const options=newCharmIds().filter(id=>offerMod(id)&&!heldOffer({id})&&shopOdds[charmTier(id)]>0);
 const offers=[];
 while(offers.length<(hasMod('showroom')?3:2)&&options.length){
  // Prefer new faces. Repeat a prior offer only if fresh choices run out.
  const fresh=options.filter(id=>!previous.some(item=>item.id===id));
  const candidates=fresh.length?fresh:options;
  const tiers=shopOdds.map((_,k)=>candidates.filter(id=>charmTier(id)===k));
  const weights=tiers.map((list,k)=>list.length?shopOdds[k]:0);
  let ticket=Math.random()*weights.reduce((sum,n)=>sum+n,0);
  const tier=weights.findIndex(n=>(ticket-=n)<0);
  const picks=tiers[tier];
  const id=!offers.length&&picks.includes(featured)?featured:sample(picks);
  offers.push({id});options.splice(options.indexOf(id),1)
 }
 return offers
}

// Stable keys are shared by installed upgrades, the wiki and save files.
const partValues={};
