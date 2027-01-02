function routePause(){
 if(frozen){
  frozen=false;waited+=performance.now()-pauseAt;
  for(const a of frozenAnimations)if(a.playState==='paused')a.play();
  frozenAnimations=[];$('#pauseCover')?.remove();$('main').inert=false;
  if(!document.hidden)unlockAudio();scheduleMusic();return
 }
 if(!fastPad||phase!=='busy'||lesson||modal.open)return;
 fastPad.onblur();heldSpeed=null;pauseAt=performance.now();frozen=true;
 frozenAnimations=document.getAnimations().filter(a=>a.playState==='running');
 frozenAnimations.forEach(a=>a.pause());$('main').inert=true;clearTimeout(musicTimer);musicTimer=0;
 if(audio?.state==='running')audio.suspend().catch(()=>{});
 const cover=document.createElement('div');cover.id='pauseCover';
 cover.innerHTML='<div><strong>PAUSED</strong><p>'+tripText(room.build.name)+' · Hand '+turn+'</p><button class="action" id="unfreeze">Resume</button></div>';
 document.body.append(cover);$('#unfreeze').onclick=routePause;$('#unfreeze').focus()
}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyP'&&fastPad&&!modal.open&&!lesson){e.preventDefault();if(!e.repeat)routePause()}
 if(frozen){if(e.code==='Escape')routePause();e.stopImmediatePropagation()}
},true);
window.addEventListener('pointerdown',e=>{
 if(!fastPad||modal.open||frozen||lesson||e.button!==0||e.target.closest('#pausePad,#rushPad,#pauseCover'))return;
 if(!$('#roadStop').hidden){skipStop=true;return}
 heldSpeed=e.pointerId;fastPad.hurry(true)
},true);
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{
 if(e.pointerId===heldSpeed){heldSpeed=null;fastPad?.hurry(false)}
},true);
let undoStack=[];
function stashOrder(arr,focus){
 if(guided||phase!=='play')return;
 undoStack.push([arr.slice(),focus]);if(undoStack.length>30)undoStack.shift();undoUI()
}
function undoUI(){
 let b=$('#undoOrder');
 if(!b){b=document.createElement('button');b.id='undoOrder';b.textContent='↶ Undo';b.className='key';$('#courseHead').append(b);b.onclick=undoOrder}
 b.hidden=phase!=='play'||guided||!undoStack.length||!!sides?.[0].aim
}
function undoOrder(){
 if(!undoStack.length||guided||phase!=='play'||modal.open||drag||sides[0].aim)return;
 const [order,k]=undoStack.pop(),s=sides[0];
 if(order.length!==s.hand.length||!order.every(c=>s.hand.includes(c))){undoStack=[];undoUI();return}
 const before=handPreview;s.hand.splice(0,s.hand.length,...order);selected=k;brushCard();controls();showHandLinks(before)
}

let rush=false,fastPad=null,chainSpeed=1;
function handTransport(active){
 if(frozen)routePause();
 if(fastPad){fastPad.remove();fastPad=null}
 padTwo?.remove();padTwo=null;chainSpeed=1;heldSpeed=null;skipStop=false;
 rush=false;document.body.classList.remove('rushing');
 if(!active)return;
 const pad=document.createElement('button');fastPad=pad;pad.id='rushPad';
 const set=on=>{
  if(fastPad!==pad)return;
  rush=on&&!lesson&&!modal.open;document.body.classList.toggle('rushing',rush);
  pad.textContent=rush?'▶▶ RUSH':'▶▶ Hold';pad.setAttribute('aria-pressed',String(rush))
 };
 pad.setAttribute('aria-label','Hold to fast-forward this hand');
 pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);set(true)};
 pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=pad.onblur=()=>set(false);
 pad.oncontextmenu=e=>e.preventDefault();
 pad.onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();set(true)}};
 pad.onkeyup=()=>set(false);
 pad.hurry=set;padTwo=document.createElement('button');padTwo.id='pausePad';padTwo.textContent='Ⅱ Pause';padTwo.onclick=routePause;
 // Share the action slots so effect rows, charm changes and resizing move both controls.
 $('#play').after(pad);$('#swap').after(padTwo);set(false)
}
window.addEventListener('blur',()=>{if(fastPad)fastPad.onblur()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&fastPad)fastPad.onblur()});
function pacedPause(ms,clock){
 if(!fastPad)return new Promise(resolve=>setTimeout(resolve,clock(ms)));
 return new Promise(resolve=>{
  let left=ms,last=routeTime(),scale=clock(1);
  const tick=()=>{
   const now=routeTime();left-=(now-last)/scale;last=now;scale=clock(1);
   if(!frozen&&(left<=1||skipStop&&!$('#roadStop').hidden))return resolve();
   setTimeout(tick,frozen?80:Math.min(50,Math.max(1,left*scale)))
  };tick()
 })
}

const standardMs=(ms,quick=ms/3)=>rush?Math.min(quick,ms/7):(assist.road??(fast?3:1))===3?quick:ms;
const handMs=(ms,quick=ms/3)=>(rush?Math.min(quick,ms/7):fast?quick:ms)/handPace/(chainSpeed||1);
const travelWait=ms=>pacedPause(ms,standardMs);
const handWait=ms=>pacedPause(ms,handMs);
const has=n=>charms.includes(n);
const charmIds=()=>pool.flatMap((charm,i)=>charm.available?[i]:[]);
const matchingCharms=(side,rule)=>side===0?modEffects().filter(id=>pool[id]?.rule===rule):[];
const charmValue=(side,rule)=>matchingCharms(side,rule).reduce((total,id)=>total+pool[id].n,0);
function shuffle(a){for(let k=a.length-1;k>0;k--){const i=Math.floor(Math.random()*(k+1));[a[k],a[i]]=[a[i],a[k]]}return a}
const tracks=['Red Canyon','Neon Mile','Moon Pines'];
const extraPrize=gameNumber('coinReward','Rest Stop','Bonus cash reward',5,1,999);
const edits=['Copy a card twice','Rescue up to 2 animals','Recolor up to 2 cards','Animal Pack','Mod Pack',null,'Nitrous Pack','Streaks Pack','Training Pack','Gain $'+extraPrize,'Choose a rare animal',null,'Upgrade a streak','Imprint Pack'];
// IDs 5 and 11 are retired. Keep 12 for previously saved maps.
const routeRewardIds=[...edits.keys()].filter(i=>i!==5&&i!==11&&i!==12);
function rewardPack(i){return i===13?6:i>=3&&i<=8&&i!==5?i-3:null}
function rewardGrade(i,region=0){return packGrades[rewardPack(i)]??region}
// A redraw needs a spare card outside the hand.
let minDeck=handSize+1;
// The same effect templates drive the offline deck and the live sheet reader.
// Each family has one animal of each speed, in every color.
const starterFamilies=[["Rabbit","Monkey","Tiger"],["Robin","Duck","Goose"],["Lizard","Turtle","Iguana"],["Guppy","Clownfish","Koi"],["Ant","Beetle","Butterfly"]];
const starterMoves=new Map(starterFamilies.flatMap(row=>row.map((name,i)=>[name,i+1])));
const wildFamilies=[["Bison","Elephant"],["Swan","Ostrich"],["Crocodile","T-Rex"],["Tuna","Manta Ray"],["Mantis","Stick Bug"]];
const wildMoves=new Map(wildFamilies.flatMap(row=>row.map((name,i)=>[name,i+4])));
// Keep legacy Sheet phrases as input keys. Redraws are earned only by completing a hand.
const openerText=n=>'Gain +'+n+' Power if played first in hand.';
const closerText=n=>'Gain +'+n+' Power if played last in hand.';
const paintRules=["Gain 1 redraw.","Two Reds in a row push the threat back 1.","Your next card of this type gains 1 space.","Gain 1 space if behind."];
const moves={
 Fox:[1,'Take 1 space from an unshielded rival above 0.'],
 Rabbit:[2,'Move 2 spaces with no extra ability.'],
 Bear:[2,'Break the rival’s shield to gain 2 extra spaces.'],
 Owl:[1,'Gain 2 redraws.'],
 Duck:[1,'Gain 1 redraw.'],
 Penguin:[1,'Move 3 extra spaces if tied.'],
 Snake:[1,'Reduce the rival’s next move by 2 spaces.'],
 Turtle:[1,'Gain a shield that blocks one setback.'],
 Gecko:[1,'Match the rival’s last advance, with a minimum of 1.'],
 Salmon:[1,'Your next Mammal moves 3 extra spaces.'],
 Koi:[1,'Move 1 extra space if behind.'],
 Shark:[1,'If behind, add the distance to the leader.'],
 Bee:[1,'Your Insects gain 1 extra space for the rest of this route.'],
 Moth:[1,'Move 3 extra spaces if any roadblock is unresolved.'],
 Beetle:[2,'Move 2 spaces with no extra ability.'],
};
let cards;
const byFamily=(a,b)=>a.type-b.type||Number(a.shop)-Number(b.shop)||a.base-b.base||a.animal-b.animal||a.s-b.s;
const starterDeck=(lesson=false)=>cards.filter(c=>!c.shop&&(lesson||availableItem(c))).sort(byFamily);
const isBasic=c=>isChild(c)||!!c.form||c.paint===-1&&(c.key==='Rabbit'||c.key==='Beetle');

function describe(c){
 return names[c.s]+' '+c.name+' · '+typeName(c.type)+' · Power '+c.base+(c.trait?' · '+prints(c).map(t=>t.name+' · '+t.desc).join(' · '):'')+(isBasic(c)?'':' · '+c.text+' · '+c.bonus)
}
const turnCount=n=>n+' turn'+(n===1?'':'s');
function place(name,art,hue,desc,action){return {name,art,hue,desc,action}}
const boostSite=(name,art,hue,type,n)=>place(name,art,hue,'Both racers get '+effectName([type,n])+' on their next matching card.',function(value){sides.forEach(s=>s.bonus[this.target].push([Math.sign(n)*value,this.name]))});
const leader=()=>pos[0]===pos[1]?null:pos[0]>pos[1]?0:1;
function affectFront(n){const i=leader();if(i!==null)gateMove(n<0?i:1-i,n)}
const starterSites=[
 place('Quicksand',0,10,'The leader moves back 3. Ties are safe.',n=>affectFront(-n)),
 place('Tailwind',2,0,'The trailing horse advances 2.',n=>affectFront(n)),
 place('Avalanche',2,45,'Discard your hand and draw '+handSize+'.',()=>[sides[0]].forEach(s=>{s.pile.push(...s.hand.splice(0));refill(s)})),
 place('Blue Bay',2,35,'Both racers gain 2 redraws.',function(n){sides.forEach(s=>{s.nextMove+=n;s.nextGate=this.name})}),
 place('High Road',0,28,'Both racers advance 2.',n=>{gateMove(0,n);gateMove(1,n)}),
 boostSite('Low Tide',2,55,3,-2),boostSite('High Nest',1,-65,1,2),boostSite('Green Bog',2,-60,2,2),
 boostSite('Burrows',0,-30,0,2)

];
const wildSites=[
 place('Shortcut',2,-42,'Your horse advances 3 spaces.',n=>gateMove(0,n)),
 place('Tar Pit',0,-55,'Your rival moves back 3 spaces.',n=>gateMove(1,-n)),
 boostSite('Stampede',0,12,0,4),boostSite('Sun Rock',0,40,2,4),boostSite('Reef Run',2,20,3,4),
 boostSite('Bloom',1,65,4,4),boostSite('Jetstream',2,75,1,4),
 place('Mirror Lake',2,105,'Swap the two horses’ positions.',()=>{const d=pos[1]-pos[0];if(d){move(0,d);move(1,-d)}}),
 place('Pit Stop',1,-28,'If behind, catch up to your rival.',()=>shiftHorse(0,Math.max(0,pos[1]-pos[0]),true)),
 place('Shelter',1,170,'You gain a shield and a redraw.',()=>{sides[0].shield=true}),
 place('Mudslide',2,-130,'The leader moves back 4. Ties are safe.',n=>affectFront(-n)),
 place('Gold Rush',0,20,'The trailing horse advances 3 spaces.',n=>affectFront(n))
];
const honey=place('Honey Farm',0,24,'All Insects gain +2 for the rest of the route.',function(n){terrain[this.target]+=n;terrainNames[this.target].push(this.name)});
const harbor=place('Harbor',2,22,'Both horses gain a shield against the next setback.',()=>sides.forEach(s=>s.shield=true));
const trap=place('Snare',2,-84,'Both racers’ next Mammal loses 3 Power.',function(n){sides.forEach(s=>s.bonus[this.target].push([-n,this.name]))});
const bossSites={
 lock:place('Cell Block',1,-48,'You return to the start unless shielded.',()=>shiftHorse(0,-pos[0],true)),
 wind:place('Slingshot',0,145,'The trailing horse jumps 1 ahead of the leader.',n=>affectFront(Math.abs(pos[0]-pos[1])/pace+n)),
 flood:place('Whirlpool',1,15,'Both racers reverse their next move. A shield blocks going backward.',()=>sides.forEach(s=>s.reverse=true))
};
const bosses=[
 {name:'The Warden',curse:'Lockdown',effect:'You cannot redraw this route.',icon:'stop',key:'lock',type:2},
 {name:'The Baron',curse:'Headwind',effect:'The Baron starts 3 spaces ahead.',icon:'wind',key:'wind',type:1},
 {name:'The Kraken',curse:'Flood',effect:'Every third round, non-Fish lose 2 Power.',icon:'salmon',key:'flood',type:3}
];
const rivals=[
 {name:'Beekeeper',type:4,power:13,site:honey},
 {name:'Poacher',type:2,power:14,site:trap},
 {name:'Falconer',type:1,power:6,site:starterSites[6]},
 {name:'Angler',type:3,power:12,site:harbor},
 {name:'Ranger',type:0,power:1,site:starterSites[0]},
 {name:'Outrider',type:2,power:2,site:starterSites[2]}
];
// Locations belong to the route.
const roughRoad={name:'Washout',bad:true,desc:'Move back 3% of the route.',action:routeAction(({shift})=>shift(0,-Math.ceil(finishSpace*.03)))};
// Rarity is rolled before the individual drop. A crowded tier never
// becomes more likely simply because it contains more locations.
const supplyOdds=(()=>{
 const defaults=[72.5,25,2.5];
 const keys=defaults.map((_,i)=>'dropOdds.'+i);
 const local=keys.map((id,i)=>setting(id,'drops','Supply Drop odds',rarities[i]+' (%)',defaults[i],0,100,0.5));
 const official=keys.map(id=>balanceFields.get(id).official);
 const complete=a=>a.reduce((sum,n)=>sum+n,0)===100;
 return complete(local)?local:complete(official)?official:defaults
})();
const supplyRanks=new Map([
 // Short advances, single draws and small or conditional bonuses.
 ['L01','L02','L03','L04','L05','L06','L07','L08','L09','L10','L11','L18','L21','L22','L23','L25','L27','Midnight','Molting Pool','Cashback'],
 // Bigger advances, enhanced Power, extra plays and speed control.
 ['L12','L13','L14','L15','L16','L17','L20','L26','Uplink','Detour','Encore','Launchpad','Duck Pond','Hot Honey','Jackpot','Parade','Fog Bank','Trail Feast'],
 // Protection against a catch, large hand multipliers and multi-card effects.
 ['L19','L24','Firebreak','Daybreak','Howling Pass','Paint Spill','Footprints','Wild Rhythm']
].flatMap((keys,tier)=>keys.map(id=>[id,tier])));
// The first matching side offer is a regional service. Keep the original tier roll,
// the main sign and a normal choice. At most one service per route.
const districts=[
 {name:'Pine Valley',stop:'Ranger station',theme:'Transform & rescue',color:'#7effc7',symbol:'M7 0h2v2h2v2h2v2h-2v1h2v2h2v2H9v4H7v-4H1V9h2V7h2V6H3V4h2V2h2z'},
 {name:'Ash City',stop:'Street garage',theme:'Paint & copies',color:'#80daff',symbol:'M0 15V6h4v9zm5 0V2h2V0h1v2h2v13zm6 0V5h4v10z'},
 {name:'Caldera',stop:'Lava forge',theme:'Trade & Imprint',color:'#ffad71',symbol:'M1 15v-2h2v-3h2V7h1V5h1v2h2V5h1v2h1v3h2v3h2v2zm6-11V1h2v3zM3 2h2v2H3zm8-1h2v2h-2z'}
];
function districtGlyph(i){
 return '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="'+districts[i].symbol+'"/></svg>'
}
const serviceDefs=[
 ['grow','Transform','Change one animal into the next animal in its family.',0],
 ['rescue','Ranger Lodge','Remove one animal from your deck and send it to Sanctuary.',1],
 ['paint','Spray Booth','Repaint one animal in the color shown.',0],
 ['copy','Copy Shop','Copy one plain 1–3★ animal.',1],
 ['trade','Molten Swap','Change one animal to another in its family. Keep its color and upgrades.',0],
 ['imprint','Hot Stamp','Give an unmarked animal the Common Imprint shown.',1]
];
function transformSummary(count){
 const times=count===1?'':count===2?' twice':' '+count+' times';
 return ['Permanently upgrade one animal'+times,(count===1?'It':'Each time, it')+' becomes the next animal in its family or gains +1★ at max rank.']
}
const serviceStops=serviceDefs.map(([edit,name,info,tier],i)=>{
 const zone=i>>1,targets=setting('drop.targets.'+edit,'drops',name,'Cards to choose from',2,1,4);
 const steps=edit==='grow'?setting('drop.stars.grow','drops',name,'Transformation steps',1,1,5):0;
 const limit=edit==='copy'?setting('drop.limit.copy','drops',name,'Maximum stars to copy',3,1,9):0;
 const detail=steps?transformSummary(steps).join('. ')+' It keeps its color, Imprints and bonus stars.':limit?'Copy one animal without an Imprint (up to '+limit+'★).':info;
 const site=place(name,zone,[42,169,-12][zone],districts[zone].name+' only. '+detail+' Pick from up to '+targets+' random cards in your draw or discard pile. This deck edit is permanent for the run.',()=>{});
 // Preserve the original save references and balance keys under the new display name.
 if(edit==='grow')site.id='Trail School';
 supplyRanks.set(site.id||name,tier);
 return Object.assign(site,{edit,zone,targets,steps,limit,detail,sign:'Deck edit\n'+name})
});
function localOptions(region){
 return serviceStops.filter(s=>s.zone===region&&availableItem(s)&&supplyOdds[s.rarity]>0)
}
function localShelf(route,rows,cache){
 if(practice||route.trainingCourse||route.serviceRolled)return;
 route.serviceRolled=true;
 const services=localOptions(stage);
 for(let i=0;i<rows.length;i++){
  const second=rows[i][1];
  if(!second||rows[i].some(s=>supplyBenefits(s)&supplyBenefit.edit))continue;
  const matching=services.filter(x=>x.rarity===second.rarity);
  if(!matching.length)continue;
  rows[i][1]=cache[i][0]=sample(matching);
  break
 }
}
function serviceReceipt(site,offer){
 const n=offer&&!['copy','grow'].includes(site.edit)?offer.limit:dropCount(site);
 const one=n===1?'one animal':n+' animals';
 return ({
  grow:transformSummary(site.steps*n),
  rescue:['Rescue '+one,'Remove from deck and send to Sanctuary'],
  paint:['Repaint '+one,'Random new color'],
  copy:['Copy one animal'+(n>1?' ×'+n:''),'Up to '+site.limit+'★ · No Imprint'],
  trade:['Swap '+one,'Same family · Keep color and upgrades'],
  imprint:['Imprint '+one,'Give an unmarked card a Common Imprint']
 })[site.edit]
}
