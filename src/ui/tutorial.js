// The dimmer lives outside the game panels. Its cutouts follow the real
// controls, including a lifted card, without intercepting taps or drags.
// Text is data. The guide's deals, actions and spotlight targets stay in the game.
const tutorialSteps=[
 ['arrival','Prologue','Opening','It’s Armageddon!','The world is falling apart. Pick up the animals and outrun the disasters to reach Sanctuary.',{},'Start the bus'],
 ['skipTour','Prologue','Skip button','','Skip tutorial',{}],
 ['meet','Hand 1','Animal and color','Meet the Monkey','The picture shows the animal. The frame shows its color.',{},'Next','Monkey'],
 ['card','Hand 1','Stars and Power','Stars give you Power','Each star gives 1 Power. This Monkey adds {stars} Power to your hand. Movement (m) is how far you drive.',{stars:2},'Got it','Monkey'],
 ['colorPair','Hand 2','Your first combo','Drag the green cards together','Cards of the same color give you extra Power when they’re side by side.',{}],
 ['colorReady','Hand 2','Color bonus','Green combo · +{gain} Power','The second green card gets the bonus. Play your hand!',{gain:1}],
 ['pair','Hand 3','Animal families','Meet the families','The label below each picture shows the animal’s family. The Cat and Monkey are both Mammals. Matching families side by side adds Power, even across colors.',{},'','Monkey'],
 ['echoPair','Hand 5','Set up an Echo','Drag the Monkeys next to each other','Echo ready! Play your hand.',{},'','Monkey'],
 ['echo','Hand 5','Echo','That Monkey played twice!','Match two Monkeys in a row and the second plays again for {gain} more Power. Echoes also repeat Imprint rewards and per-play Mods.',{gain:3},'OK','Monkey'],
 ['frenzy','Hand 7','Frenzy','Power × Frenzy = Movement','Color and family matches fill the bar. A full bar locks in ×{frenzy} Frenzy for this route. Your {move} Power becomes {distance} m.',{move:22,frenzy:2,distance:44},'OK','Bear'],
 ['bench','Hand 9','Hold and carry over','Tap the red Wolf to hold it','Held cards stay in your hand for next turn. Hold the Wolf so you finish on orange.',{},'','Wolf'],
 ['previous','Hand 10','Previous Hand','Previous Hand','Your first animal can continue the last card’s color, family or animal streak. Try moving the orange Monkey to the front.',{}],
 ['continued','Hand 10','Continuing a streak','Color and family match!','The Monkey continues both streaks. Orange ×4 means four in a row. Three from last hand, plus the Monkey.',{gain:3}],
 ['redraw','Hand 11','Single-card redraw','Try a redraw','Tap Redraw to replace one card. You get {gain} more redraw after each hand.',{gain:1},'','Gecko'],
 ['replace','Hand 11','Choose a card','Tap the last card','Only this animal will change. All the others stay in place.',{},'','Gecko'],
 ['finale','Hand 13','Final pickup','One last pickup!','Four 10★ Wolves are here to help. Play them together to stack color, family and Echoes.',{},'','Wolf'],
 ['arrivalSafe','Sanctuary','Arrival','Everyone made it!','Your animals are safe in Sanctuary. Choose a vehicle and lead your first rescue.',{},'Choose a vehicle'],
 ['safeReplay','Sanctuary','Replay complete','Everyone made it!','Your animals are safe in Sanctuary. Take what you learned onto the open road.',{},'Main menu'],
 ['rideTip','First run','Vehicles','Vehicle powers','Each ride has a different power for the whole run. Try the Race Car to start every route with extra Frenzy.',{}],
 ['perkTip','First run','Perks','Perks','Pick a permanent bonus for this run. You’ll get another choice after each region boss.',{}],
 ['routeTip','First run','Routes','Choose a route','Compare three threats and their rewards. Pick one route at each stop. After three stops you face the region boss.',{}],
 ['threat','On the road','Threats','Watch the threat','Read its ability before playing. Stay ahead of the red line or your run ends.',{},'OK'],
 ['effects','On the road','Active effects','Active effects','Green helps you. Red hurts you. Tap an effect to see how long it lasts.',{},'OK'],
 ['supplyTip','On the road','Supply Drops','Supply Drop','Pick one. Green means safe, amber means your choice or a save matters, and red means you’ll be caught.',{}],
 ['blockTip','On the road','Roadblocks','Roadblock','Some threats turn drops into red roadblocks. Passing one triggers a penalty.',{}],
 ['stopTip','Rest Stop','Shopping','Rest Stop','Select a Mod or pack to see details and buy it. A crossed-out price means a sale. Reroll changes only the Mods.',{},'OK'],
 ['packTip','Rest Stop','Packs','Packs','Pick one reward to keep. Silver and Gold packs give you better odds of a rare find.',{}],
 ['overdriveTip','Upgrades','Overdrive','Overdrive multiplies Frenzy','Add all your red +Frenzy bonuses first. Then apply each purple Overdrive multiplier. For example, 2.5 Frenzy with ×2 Overdrive becomes 5 Frenzy.',{},'OK'],
 ['modTip','Upgrades','Mods','Mods','Some Mods pay out when you buy them. Others work while equipped. A permanent bonus on a Mod lasts while you keep it. Permanent changes to cards stay even if you sell the Mod.',{}],
 ['traitTip','Upgrades','Imprints','Imprints','An Imprint is permanent for this run unless removed or replaced. Normally, a new one replaces the old one. Double Coat lets you keep both.',{}],
 ['skillTip','Upgrades','Nitrous','Nitrous','Equip one Nitrous power. Use it once per route on your turn, before you play a hand.',{}],
 ['streakTip','Upgrades','Streaks','Streak upgrades','Pick a streak for a permanent upgrade. It applies to every matching hand this run.',{}],
 ['bossTip','Progress','Region boss','Boss ahead','Boss powers can change or activate on specific turns. Check the rule before each hand.',{},'OK'],
 ['unlockTip','Progress','First unlock','New unlock','Open Collection and tap a Mod with an orange dot to see what it does.',{}]


].map(([id,chapter,name,title,body,examples,button,art])=>{
 const fields={title,body};
 if(button)fields.button=button;
 if(id==='pair')fields.action='Drag the Monkey one slot left.';
 if(id==='meet')Object.assign(fields,{color:'Color',species:'Animal'});
 if(id==='card')Object.assign(fields,{base:'Stars',power:'Power'});

 return {id,chapter,name,examples,fields,art}
});
const tutorialIndex=new Map(tutorialSteps.map(row=>[row.id,row]));
const tutorialStorage='stampede:tutorial-text:2';
const tutorialFields={action:['Action prompt',80],title:['Title',65],body:['Message',240],button:['Button',30],solo:['Button without effects',30],color:['Color label',12],species:['Animal label',12],family:['Family label',12],base:['Stars label',15],power:['Power label',12]};
function checkTutorialField(row,field,value){
 if(typeof value!=='string'||!Object.hasOwn(row.fields,field))throw Error('Unknown field in '+row.name);
 if(!value.trim()&&(field!=='title'||!row.fields.body))throw Error('Enter a '+tutorialFields[field][0].toLowerCase()+'.');
 if(value.length>tutorialFields[field][1])throw Error('Shorten the '+tutorialFields[field][0].toLowerCase()+'.');
 const rest=value.replace(/\{(\w+)\}/g,(token,key)=>{
  if(!Object.hasOwn(row.examples,key))throw Error('Unknown placeholder '+token+' in '+row.name+'.');
  return ''
 });
 if(/[{}]/.test(rest))throw Error('Check the braces in '+row.name+'.');
}
function readTutorialFile(data){
 if(data?.version!==1||!data.steps||typeof data.steps!=='object'||Array.isArray(data.steps))throw Error('Choose a Backseat Buddies tutorial file.');
 const clean={};
 for(const [id,fields] of Object.entries(data.steps)){
  const row=tutorialIndex.get(id);
  if(!row||!fields||typeof fields!=='object'||Array.isArray(fields))throw Error('Unknown tutorial step '+id);
  clean[id]={};
  for(const [field,value] of Object.entries(fields)){
   checkTutorialField(row,field,value);
   clean[id][field]=value
  }
 }
 return clean
}
const publishedTutorial=readTutorialFile(JSON.parse($('#tutorialData').textContent));
let myTutorial={};
try{const raw=localStorage.getItem(tutorialStorage);if(raw)myTutorial=readTutorialFile(JSON.parse(raw))}catch{}
function tutorialCopy(id,values={},changes=myTutorial){
 const row=tutorialIndex.get(id);
 const fields={...row.fields,...publishedTutorial[id],...changes[id]};
 if(id==='traitTip')for(const key of Object.keys(fields))fields[key]=imprintCopy(fields[key]);
 if(controller.active){
  const lb=controller.sony?'L1':'LB',a=controller.sony?'×':'A',x=controller.sony?'□':'X';
  if(id==='colorPair'||id==='echoPair')fields.title=fields.title.replace('Drag','Use '+lb+' or '+(controller.sony?'R1':'RB')+' to move');
  if(id==='pair')fields.action=fields.action.replace('Drag','Press '+lb+' to move');
  if(id==='redraw')fields.body=fields.body.replace('Tap Redraw','Press '+x);
  if(id==='replace'||id==='bench')fields.title=fields.title.replace('Tap ','Press '+a+' on ')
 }
 const numbers={...row.examples,...values};
 return Object.fromEntries(Object.entries(fields).map(([key,value])=>[key,value.replace(/\{(\w+)\}/g,(_,name)=>numbers[name])]))
}
function tutorialMarkup(copy,card,step){
 const text=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>');
 const title=copy.title?'<strong>'+text(copy.title)+'</strong>':'';
 if(step==='pair')return title+text(copy.body)+'<div class="familyAction">'+text(copy.action)+'</div>';
 if(!card)return title+text(copy.body);
 const stars=step==='card';
 const fields=stars?[[copy.base,card.base+' ★'],[copy.power,'+'+card.base+' Power']]:[[copy.species,card.name],[copy.color,names[card.s]]];
 return title+'<div class="introHero '+(stars?'showStars':'showAnimal')+'">'+face(card)+'<aside>'+fields.map(([key,value])=>'<i>'+text(key)+'</i><b>'+text(value)+'</b>').join('')+'</aside></div><div class="introBody">'+text(copy.body)+'</div>'
}
function tutorialButton(box,copy,next){
 const button=document.createElement('button');
 button.type='button';button.className='driveNext';button.textContent=copy.button;
 button.onclick=next;box.append(button);
 return button
}

const seenHints=new Set();
let lesson=null;
function clearLesson(){
 document.body.classList.remove('wolfPuzzle');delete document.body.dataset.introStep;
 if(!lesson)return;
 const {box,shade,frame,pointer,resolve}=lesson;
 lesson=null;cancelAnimationFrame(frame);
 if(resolve){$('main').inert=false;wakeUI();resolve()}
 pointer?.remove();box.remove();
 if(reduced())shade.remove();
 else shade.animate([{opacity:getComputedStyle(shade).opacity},{opacity:0}],{duration:210}).finished.then(()=>shade.remove())
}
function focusLesson(title,targets){
 const l=lesson;
 if(l.done){
  l.box.innerHTML=tutorialMarkup(title);
  const ok=tutorialButton(l.box,title,()=>{if(lesson===l)(l.next||clearLesson)()});
  ok.classList.add('lessonOK');ok.focus({preventScroll:true})
 }else l.box.textContent=title;
 l.targets=targets;
 l.last='';
 drawLesson()
}
function drawLesson(){
 const l=lesson;
 if(!l)return;
 const {shade,box}=l;
 const rects=l.targets().filter(e=>e?.isConnected).map(e=>e.getBoundingClientRect()).filter(b=>b.width&&b.height);
 if(!rects.length)return;
 const viewW=shade.clientWidth,viewH=shade.clientHeight;
 if(!viewW||!viewH)return;
 const key=viewW+'x'+viewH+':'+box.offsetHeight+':'+rects.map(b=>[b.left,b.top,b.width,b.height].map(Math.round).join(',')).join('|');
 if(l.last===key)return;
 l.last=key;
 const ctx=shade.getContext('2d');
 ctx.setTransform(shade.width/viewW,0,0,shade.height/viewH,0,0);
 ctx.globalCompositeOperation='source-over';
 ctx.clearRect(0,0,viewW,viewH);
 ctx.fillStyle='rgba(3,8,20,.86)';
 ctx.fillRect(0,0,viewW,viewH);
 const pad=viewW<500?3:5;
 ctx.globalCompositeOperation='destination-out';
 ctx.fillStyle='#000';
 for(const b of rects){
  ctx.beginPath();ctx.roundRect(b.left-pad,b.top-pad,b.width+2*pad,b.height+2*pad,9);ctx.fill()
 }
 ctx.globalCompositeOperation='source-over';
 ctx.lineWidth=2;ctx.strokeStyle=l.key==='echo'?'#67ffed':'#80ffcf';
 for(const b of rects){
  ctx.beginPath();ctx.roundRect(b.left-pad,b.top-pad,b.width+2*pad,b.height+2*pad,9);ctx.stroke()
 }
 // Frame the two matching family labels on the actual cards, including during a drag.
 if(drill==='pair'&&l.key==='drive'){
  for(const i of [0,2]){
   const label=lessonCard(dealt[i])?.querySelector('svg > g > path');
   if(!label)continue;
   const b=label.getBoundingClientRect();
   ctx.beginPath();ctx.roundRect(b.left-5,b.top-3,b.width+10,b.height+6,4);
   ctx.strokeStyle='#311839';ctx.lineWidth=4;ctx.stroke();
   ctx.strokeStyle='#ffe284';ctx.lineWidth=2;ctx.stroke()
  }
 }
 const top=(l.key==='order'&&l.pair||l.key==='hold')?$('#hand').getBoundingClientRect().top-9:Math.min(...rects.map(b=>b.top)),bottom=Math.max(...rects.map(b=>b.bottom));
 const left=Math.min(...rects.map(b=>b.left)),right=Math.max(...rects.map(b=>b.right));
 const w=box.offsetWidth,h=box.offsetHeight,above=top-h-21;
 const center=l.key==='drive'&&viewW<600?{left:0,right:viewW}:l.key==='order'||l.key==='hold'?$('#hand').getBoundingClientRect():{left,right};
 const beside=l.key==='drive'&&above<6&&left>=w+30&&rects.length>1;
 const x=beside?left-w-21:Math.min(viewW-w-8,Math.max(8,(center.left+center.right-w)/2));
 const gap=l.key==='echo'&&rects.length>1&&rects[1].top-rects[0].bottom>h+24;
 const y=beside?Math.max(6,Math.min(viewH-h-6,(top+bottom-h)/2)):gap?(rects[1].top+rects[0].bottom-h)/2:above>=6?above:Math.min(viewH-h-6,bottom+20);
 box.style.left=Math.round(x)+'px';box.style.top=Math.round(y)+'px'
}
function showLesson(key,title,targets){
 const once=key!=='drive';
 const storage='stampede:learn:'+key;
 if(once&&(seenHints.has(key)||modal.open))return false;
 try{if(once&&localStorage.getItem(storage))return false}catch{}
 if(fastPad)fastPad.onblur();
 clearLesson();hideTip();seenHints.add(key);
 try{if(once)localStorage.setItem(storage,'1')}catch{}
 const box=document.createElement('div'),shade=document.createElement('canvas');
 box.id='lesson';box.dataset.lesson=key;box.setAttribute('role','status');
 shade.className='lessonShade';shade.setAttribute('aria-hidden','true');
 const scale=fxScale();
 shade.width=Math.ceil(innerWidth*scale);shade.height=Math.ceil(innerHeight*scale);

 document.body.append(shade,box);
 lesson={key,box,shade};
 if(once){
  $('main').inert=true;
  lesson.done=new Promise(resolve=>{lesson.resolve=resolve})
 }
 focusLesson(title,targets);
 if(!lesson)return false;
 let lastUpdate=-Infinity;
 function track(now){
  if(lesson?.box!==box)return;
  lesson.frame=0;
  if(restingUI||document.hidden)return;
  if(saveBattery&&now-lastUpdate<32){lesson.resume();return}
  lastUpdate=now;
  drawLesson();
  lesson?.resume()
 }
 lesson.resume=()=>{if(lesson?.box===box&&!lesson.frame)lesson.frame=routeFrame(track)};
 wakeUI();
 return true
}
function lessonCard(c){
 const i=sides[0].hand.indexOf(c);
 if(drag?.art&&drag.slot===i)return drag.art;
 return $('#hand [data-card="'+i+'"] .card')
}

function dragGuide(from,to){
 const pointer=document.createElement('div');
 pointer.className='dragLesson';pointer.setAttribute('aria-hidden','true');
 pointer.innerHTML=svg('0 0 24 24','<path fill="#fff3d4" stroke="#151428" stroke-width="1.5" d="M8 14V4h1V2h3v2h1v6h2V8h2v2h3v2h2v7h-2v3H9v-2H7v-2H5v-2H3v-3h3v1z"/><path fill="#ffb444" d="M10 18h9v2h-9z"/>');
 pointer.style.left=(from.left+from.width*.52)+'px';
 pointer.style.top=(from.top+from.height*.45)+'px';
 pointer.style.setProperty('--travel',(to.left-from.left)+'px');
 document.body.append(pointer);lesson.pointer=pointer
}
// Tutorial state is temporary. It never occupies the career save slot.
const driveKey='stampede:guided-race:1',tipKey='stampede:context:1';
let practice=null,guided=false,drill='',dealt=[];
let tipsOn=true;
try{tipsOn=localStorage.getItem(tipKey)!=='off'}catch{}
function firstLaunch(){
 if(career.active||career.log.length||Object.values(career.clears).some(Boolean))return false;
 try{return !localStorage.getItem(driveKey)}catch{return true}
}
function toggleTips(){
 tipsOn=!tipsOn;
 try{localStorage.setItem(tipKey,tipsOn?'on':'off')}catch{}
 if(!tipsOn)all('.contextNote').forEach(el=>el.remove());
 for(const b of all('[data-tip-toggle]')){b.textContent='Gameplay tips · '+(tipsOn?'On':'Off');b.setAttribute('aria-pressed',String(tipsOn))}
}
function tipButton(){return '<button class="key" data-tip-toggle aria-pressed="'+tipsOn+'">Gameplay tips · '+(tipsOn?'On':'Off')+'</button>'}
function needsTip(key){return tipsOn&&firstVisit(key)}
function firstVisit(key){
 if(practice||wikiPanel||seenHints.has(key))return false;
 try{return !localStorage.getItem('stampede:learn:'+key)}catch{return true}
}
function markTip(key){
 seenHints.add(key);try{localStorage.setItem('stampede:learn:'+key,'1')}catch{}
}
// Attach context to a real choice. It never creates an extra confirmation.
function contextNote(key,anchor,after=false){
 if(!anchor||!needsTip(key))return;
 const note=document.createElement('div'),copy=tutorialCopy(key);
 note.className='contextNote';note.dataset.tipId=key;
 const label=document.createElement('strong');label.textContent=copy.title;
 note.append(label,document.createTextNode(copy.body));
 if(after)anchor.after(note);else anchor.append(note);
 const observer=new IntersectionObserver(entries=>{
  if(!note.isConnected){observer.disconnect();return}
  if(entries.some(e=>e.isIntersecting)){markTip(key);observer.disconnect()}
 });
 observer.observe(note);setTimeout(()=>observer.disconnect(),15000);
 return note
}
function teachShop(){
 if(modal.open||phase!=='shop'||lesson)return;
 if(needsTip('stopTip'))showLesson('stopTip',tutorialCopy('stopTip'),()=>[$('#trinkets')]);
 else if(needsTip('overdriveTip')&&$('#trinkets .odTag'))showLesson('overdriveTip',tutorialCopy('overdriveTip'),()=>all('#trinkets .odTag'))
}
// Accept any order that creates the taught link inside this hand.
function needsPracticeMatch(hand){
 if(!guided||(turn!==2&&turn!==5))return false;
 const key=turn===2?'s':'species';
 return !hand.some((c,i)=>i&&hand[i-1][key]===c[key])
}
function previewFirstCombo(){
 if(!lesson?.firstCombo)return;
 const i=handPreview.cards.findIndex((c,i,h)=>i&&c.s===h[i-1].s);
 const gain=i<0?0:handPreview.plans[i].colorMove;
 if(lesson.gain===gain)return;
 lesson.gain=gain;
 lesson.box.innerHTML=tutorialMarkup(tutorialCopy(gain?'colorReady':'colorPair',{gain}));
 lesson.last='';drawLesson()
}
function teachEcho(c,p,slot,ghost,delta){
 if(!practice||turn!==5||practice.echo)return;
 practice.echo=true;
 const text=tutorialCopy('echo',{gain:delta});
 if(!showLesson('drive','',()=>[ghost,slot.querySelector('.playedCard')]))return;
 const l=lesson;
 l.done=new Promise(resolve=>l.resolve=resolve);
 $('main').inert=true;l.key='echo';l.box.dataset.lesson='echo';focusLesson(text,l.targets);
 return l.done
}
function checkRoadEffects(){
 if(!needsTip('effects')||lesson||turn<2||phase!=='play'||modal.open||$('#activeEffects').hidden||$('#track .chiefIntro'))return;
 showLesson('effects',tutorialCopy('effects'),()=>[$('#activeEffects')])
}
const movingLesson=()=>drill==='pair';
const practiceSpecies={Cat:1,Duck:4,Ladybug:14,Monkey:18,Wolf:19,Robin:20,Goose:21,Gecko:22,Guppy:24,Salmon:25,Ant:26,Bear:28};
const rescueCrew=()=>['Cat','Duck','Monkey','Wolf'].map(name=>cards.find(c=>c.animal===practiceSpecies[name]));
function storyScene(won){
 const crew=rescueCrew(),ride=stable.find(v=>v.id==='Scout');
 const story=tutorialCopy(won?(practice.replay?'safeReplay':'arrivalSafe'):'arrival');
 const animalsOnRoad=crew.map((a,i)=>'<i style="--n:'+i+'">'+sprite('0 0 16 16',portrait(a.animal),'cub')+'</i>').join('');
 const sanctuary=svg('0 0 120 80','<path fill="#122338" d="M3 70V34L34 10L65 34V70ZM65 70V31L86 15L111 32V70Z"/><path fill="#ca583b" d="M8 68V35L34 16L60 35V68Z"/><path fill="#ff9652" d="M65 68V33L86 20L106 34V68Z"/><path fill="#fee7a2" d="M24 32H44V44H24ZM73 37H81V45H73ZM91 37H99V45H91Z"/><path fill="#281e31" d="M23 70V50H46V70ZM82 70V53H94V70Z"/><path stroke="#fff5ce" stroke-width="3" d="M13 68H117M13 74H117M16 61V79M55 61V79M75 61V79M111 61V79"/><path fill="#ffd357" d="M83 5H103L98 9L102 13H83Z"/><path fill="#132033" d="M82 4H84V21H82Z"/>');
 sheet('<section class="rescueStory '+(won?'homeSafe':'onFire')+'"><div class="storyArt" aria-hidden="true">'+country(!won)+'<div class="rescueSky">'+(won?'':storm(5)+storm(2)+storm(0))+'</div><div class="safeHouse">'+sanctuary+'</div><div class="roadCrew">'+animalsOnRoad+'</div><div class="storyRide">'+bus(ride.coat,crew,0)+'</div></div><div class="storyText"><h2>'+tripText(story.title)+'</h2><p>'+tripText(story.body)+'</p>'+'<button class="action" id="driveStart">'+tripText(story.button)+'</button>'+(won?'':'<button class="storySkip" id="skipIntro">'+tripText(tutorialCopy('skipTour').body)+'</button>')+'</div></section>',true);
 $('#driveStart').onclick=won?()=>leavePractice(true):launchPractice;
 if(!won)$('#skipIntro').onclick=()=>leavePractice(false)
}
function startPractice(replay=false){
 if(practice)return;
 practice={replay};clearLesson();storyScene(false)
}
function launchPractice(){
 if(!practice||guided)return;
 playStats.tutorial('begin',0);
 unlockAudio();flick();closeSheet();
 guided=true;stage=depth=raceCount=0;charms=[];ultimate=null;levels=streakNames.map(()=>0);
 mount=stable.find(v=>v.id==='Scout');collection=starterDeck(true);seenAnimals=new Set(collection.map(c=>c.species));
 trip=emptyTrip(stable.indexOf(mount),0,null);
 const build=rivals.find(b=>b.hazard===0);
 const course={...courses[0][0],length:540,power:1,pace:1,tick:10,training:true};
 const route={...stages[0].rows[0][0],build,boss:null,track:'Cinder Ridge',roadblocks:[],trainingCourse:course,startedCourse:course};
 document.body.classList.add('inPractice');
 const skip=document.createElement('button');skip.id='skipDrive';skip.textContent=tutorialCopy('skipTour').body;
 skip.onclick=()=>leavePractice(false);document.body.append(skip);
 setRideRules(true);updateLeft(true);setup(route)
}
function leavePractice(complete){
 if(!practice)return;
 const replay=practice.replay;
 if(!complete)playStats.tutorial('skip');
 try{localStorage.setItem(driveKey,'1')}catch{}
 epoch++;finishDrag(true);clearLesson();hideTip();
 $('#lastCombo').classList.remove('carryOrange');
 $('#skipDrive')?.remove();document.body.classList.remove('inPractice');
 if(frozen)routePause();
 if(fastPad)handTransport(false);
 practice=null;guided=false;drill='';dealt=[];trip=null;
 closeSheet();run();
 if(!replay)garageScreen()
}
function practiceWon(){
 playStats.tutorial('complete');
 clearLesson();$('#skipDrive')?.remove();drill='';phase='done';trip=null;
 routeCue('win','route');storyScene(true)
}
// The ordinary scorer, deck, chase, and hand controls run the practice route.
// Leave space between lessons once the player has learned how to make a combo.
const practiceTwelfth='0Ant 3Goose 0Ant 0Robin';
function rigDraw(draw){
 const deals=[
 '0Guppy 1Ant 2Monkey 3Robin',
 '2Wolf 1Guppy 2Duck 0Gecko',
 '1Cat 0Duck 1Monkey 2Ant',
 '3Robin 2Gecko 3Ladybug 3Duck',
 '0Monkey 1Robin 2Monkey 3Ant',
 '0Duck 3Ladybug 0Duck 3Ant',
 '2Cat 2Monkey 2Wolf 2Bear',
 '1Cat 0Gecko 3Monkey 1Cat',
 '3Duck 3Goose 3Bear 1Wolf',
 '3Monkey 0Guppy 0Salmon',
 '2Robin 2Duck 3Ant 0Gecko 3Ladybug',
 practiceTwelfth,
 '0Ant 1Duck 2Cat 3Guppy 1Robin 2Gecko 3Ant 0Salmon 1Cat 3Monkey 0Robin 1Duck 3Ant 2Gecko 0Guppy 1Monkey'
 ];
 const stack=deals.flatMap(row=>row.split(' ')).map(token=>practiceCard(+token[0],token.slice(1)));
 draw.splice(0,draw.length,...stack.reverse());collection=stack.map(c=>c.origin)
}
function practiceCard(s,name,stars){
 const original=cards.find(c=>c.s===s&&c.animal===practiceSpecies[name]);
 const origin={...original,base:stars??original.rank??original.base};
 return {...origin,origin}
}
function practiceDeal(s){
 if(turn===10){
  // The player may have held any of the previous cards. The last slot
  // is always newly dealt, and the next draw matches its neighbour.
  const extra=4-s.hand.length;
  const next=['2Robin','2Duck','3Ant','0Gecko'].slice(-extra);
  const neighbor=extra===1?s.hand.at(-1):null;
  const replacement=neighbor?{...neighbor,origin:{...neighbor.origin}}:practiceCard(3,'Ladybug');
  s.deck.splice(-5,5,replacement,...next.reverse().map(q=>practiceCard(+q[0],q.slice(1))))
 }
 if(turn===11){
  // A redraw can consume the planned hand. Deal the puzzle from the
  // remaining deck, and give any held card a matching partner.
  const kept=s.hand.length,deal=practiceTwelfth.split(' ').slice(kept).map(q=>practiceCard(+q[0],q.slice(1)));
  if(kept&&deal.length){
   const mate=s.hand[0];
   deal[deal.length-1]={...mate,origin:{...mate.origin}}
  }
  s.deck.splice(-deal.length,deal.length,...deal.reverse())
 }
 if(turn===12){
  // A fresh rescue squad boards for the finale. Everyone else is safely aboard.
  s.pile.push(...s.hand);s.hand=[];
  s.deck.push(...Array.from({length:4},()=>practiceCard(1,'Wolf',10)))
 }
}
function placeExample(){
 const h=sides[0].hand,before=handPreview;h.splice(1,0,h.splice(2,1)[0]);controls(false);driveDrop();showHandLinks(before)
}
function driveDrop(){
 if(!movingLesson())return;
 const h=sides[0].hand;
 if(h[1]===dealt[2])return releaseStep();
 h.splice(0,h.length,...dealt);controls(false);coach('pair')
}
function releaseStep(){drill='';clearLesson();controls(false)}
function coach(step){
 const s=sides[0],h=s.hand;drill=step;dealt=h.slice();
 const card=i=>lessonCard(dealt[i]);
 let targets,values={},ok=false;
 switch(step){
  case 'meet':case 'card':values.stars=h[2].base;targets=()=>[card(2)];ok=true;break;
  case 'pair':targets=()=>[card(0),card(1),card(2)];break;
  case 'frenzy':values={move:handPreview.move,frenzy:handPreview.frenzy,distance:handPreview.distance};targets=()=>[$('#chainGauge'),$('#message .equation')];ok=true;break;
  case 'bench':targets=()=>[card(2),card(3)];break;
  case 'redraw':values.gain=turnRedraws;targets=()=>[$('#swap')];break;
  case 'replace':targets=()=>[card(3)];break;
  case 'finale':targets=()=>[$('#hand'),$('#play')];break
 }
 const copy=tutorialCopy(step,values);
 showLesson('drive',copy.title,targets);const box=lesson.box;
 const intro=step==='meet'||step==='card';
 if(intro)document.body.dataset.introStep=step;
 box.innerHTML=tutorialMarkup(copy,intro?h[2]:null,step);
 if(ok)tutorialButton(box,copy,step==='meet'?()=>coach('card'):releaseStep);
 lesson.last='';drawLesson();
 if(step==='pair'&&!reduced())dragGuide(card(2).getBoundingClientRect(),card(1).getBoundingClientRect())
}
// Keep the hand playable while the carryover lesson responds to the order.
function previewCarry(first){
 if(!lesson?.carry)return;
 const gain=first?.colorMove||0;
 if(lesson.gain===gain)return;
 lesson.gain=gain;
 lesson.box.innerHTML=tutorialMarkup(tutorialCopy(gain?'continued':'previous',{gain}));
 lesson.last='';drawLesson()
}
function nextPracticeStep(){
 playStats.tutorial('reach',turn);
 const step={1:'meet',3:'pair',7:'frenzy',9:'bench',11:'redraw',13:'finale'}[turn];
 $('#lastCombo').classList.toggle('carryOrange',turn===10);
 if(turn===2){
  showLesson('drive','',()=>[$('#hand'),lesson.gain?$('#play'):null]);
  lesson.firstCombo=true;previewFirstCombo();
  if(!reduced()){
   const h=sides[0].hand;
   dragGuide(lessonCard(h[2]).getBoundingClientRect(),lessonCard(h[1]).getBoundingClientRect())
  }
 }else if(turn===10){
  showLesson('drive','',()=>[$('#lastCombo'),$('#hand'),$('#play'),$('#message .equation')]);
  lesson.carry=true;previewCarry(handPreview.plans[0])
 }else if(step)coach(step)
}
document.addEventListener('pointerdown',e=>{
 if(lesson?.key==='drive'&&e.target.closest('.pickCard'))lesson.pointer?.remove()
},true);
window.addEventListener('click',e=>{
 if(!guided||modal.open||e.target.closest('#lesson,#skipDrive,#hand .pickCard,#play,#swap,#unfreeze,#pauseCover,#pausePad,#rushPad'))return;
 e.preventDefault();e.stopImmediatePropagation()
},true);
window.addEventListener('keydown',e=>{
 if(practice&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();leavePractice(false);return}
 if(lesson?.done){e.stopImmediatePropagation();if(e.repeat||e.key==='Escape')e.preventDefault();return}
 if(!guided)return;
 if(drill&&['Space','Enter'].includes(e.code)&&lesson?.box.querySelector('button')){
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)lesson.box.querySelector('button').click()
 }
},true);


function adjustDrive(){
 if(!lesson)return;
 const canvas=lesson.shade,s=fxScale();
 canvas.width=Math.ceil(innerWidth*s);canvas.height=Math.ceil(innerHeight*s);
 lesson.last='';drawLesson()
}
window.addEventListener('resize',adjustDrive);
window.addEventListener('scroll',adjustDrive);

// One local run slot, a permanent completion record for each ride and a log of finished runs.
