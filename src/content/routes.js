// Card Power includes route scaling before Frenzy. Final Movement uses the short label m.
// Each map has three regular routes and a boss. Power is the percent of the course covered on the first surge.
const courses=[
 [[75,1,3,7.6],[120,1,4,10.8],[200,1,8,11.3],[620,2,20,12.1]],
 [[1350,3,40,13.1],[1800,3,50,12.3],[2450,3,75,11.15],[6000,5,165,9.5]],
 [[11000,9,300,11.65],[14000,9,400,11.15],[17500,9,500,11.15],[50000,14,1300,7.8]]
].map((rows,map)=>rows.map(([length,pace,tick,power],i)=>{
 const id='course.'+map+'.'+i+'.',entry='Region '+(map+1)+' · '+(i===3?'Boss':'Route '+(i+1));
 const field=(k,l,v,min,max,step)=>setting(id+k,'courses',entry,l,v,min,max,step);
 const distance=field('length','Distance (m)',length,25,500000);
 return {length:distance,pace:field('pace','Power multiplier',pace,1,100),tick:Math.max(1,Math.round(tick*distance/length)),power:field('power','Opening speed (%)',power,0.1,100,0.01),map}
}));
// Each step adds a share of the base distance. Speed already scales with the length of the road.
const routeGrowth=[2,3,4].map((rate,map)=>{
 const entry='Region '+(map+1)+' · Difficulty';
 return [rate,[4,6,10][map]].map((n,boss)=>setting('difficulty.'+map+'.'+boss,'courses',entry,(boss?'Boss':'Route')+' distance per level (%)',n,0,100))
});
const firstGearRelief=gameNumber('firstGearRelief','Reading the road','Difficulty 1 threat speed reduction (%)',12,0,90);
const speedStep=gameNumber('difficultySpeed','Reading the road','Extra threat speed per level (%)',1,0,100);

const difficultyRules=[
 [4,'+$1 per win every 3 difficulty levels, starting at 4.'],[4,'Start each route with 1 fewer redraw.'],
 [6,'Shop items cost $1 more.'],[8,'One extra Roadblock on each route.'],
 [10,'Scheduled bosses strike every second turn.']
];
function atLevel(level){return (trip?.gear??0)+1>=level}
function difficultyNotes(gear){
 const active=difficultyRules.filter(([n])=>n<=gear+1);
 return active.length?'<div class="ruleList">'+active.map(([n,label])=>'<div><b>'+difficultyBadge(n-1,true)+'</b>'+label+'</div>').join('')+'</div>':''
}
let trip=null;
function hasMod(key){return !!trip?.mods?.includes(key)}
function bikeFloor(){return riding('Bike')?frenzyStep*(trip?.races?.filter(r=>r.boss&&r.won).length??0):0}
function startRedraws(){if(trip&&work(86))return 0;return Math.max(0,openingRedraws+(riding('Taxi')?fleet.taxi:0)+(hasMod('battery')?partValues.battery:0)-Number(atLevel(4)))}
function shopTax(){return Number(atLevel(6))}
function freeRerolls(){return hasMod('dealer')?partValues.dealer:Number(riding('Tow'))}
function firstRoll(){return freeRerolls()?0:prices.reroll}
function scheduleText(){return atLevel(10)?'Every second turn':'Every third turn'}
function harderRoads(){
 if(!atLevel(8))return;
 for(const m of stages)for(const r of m.rows.flat()){
  if(r.startedCourse||r.roadblocks.some(d=>d.action===roughRoad.action))continue;
  const k=r.roadblocks.findLastIndex(d=>!d.bad);
  if(k>=0)r.roadblocks[k]={...roughRoad,art:r.roadblocks[k].art,hue:r.roadblocks[k].hue}
 }
}

function scaledCourse(c,boss,gear,ride){
 const growth=gear*routeGrowth[c.map][Number(boss)];
 const scale=(100+growth)*(ride?.id==='Rocket'?100+fleet.rocket:100);
 return {...c,length:Math.round(c.length*scale/10000),tick:Math.round(c.tick*scale/10000),power:c.power*(1+gear*speedStep/100)}
}
function courseFor(r,map=stage){
 if(r.startedCourse)return r.startedCourse;
 if(r.endless)return courses[2][3];
 if(trip?.lap){
  // Keep the final course's Power multiplier. A new loop must never reset to the tutorial scale.
  const last=scaledCourse(courses[2][3],true,trip.gear,mount);
  const step=12*(trip.lap-1)+4*map+(r.row??depth)+1;
  const scale=1.12**step;
  return {...last,map,length:Math.round(last.length*scale),tick:Math.round(last.tick*scale),power:last.power*(1+step*.01)}
 }
 const c=r.trainingCourse??courses[Math.min(map,2)][r.boss?3:r.row??depth];
 const gear=r.trainingCourse?0:trip?.gear??0;
 const course=scaledCourse(c,!!r.boss,gear,mount);
 // The tutorial, saved routes and Endless have their own pacing.
 if(!gear&&!r.trainingCourse)course.power*=1-firstGearRelief/100;
 return course
}
// Saves made before distance scaling have positions, but no record of their finish line.
// Finish that single encounter at its original length and speed.
function resumeOldCourse(r){
 const c=r.trainingCourse??courses[stage][r.boss?3:r.row??depth];
 const old=r.boss&&[null,[5400,150,11.1],[36500,950,10.85]][stage];
 const base={...c};
 if(old){
  const id='course.'+stage+'.3.';
  const overridden=k=>[privateBalance,publishedBalance].some(values=>Number.isFinite(values[id+k]));
  if(!overridden('length'))base.length=old[0];
  base.tick=Math.round(old[1]*base.length/old[0]);
  if(!overridden('power'))base.power=old[2]
 }
 base.power*=1+trip.gear*10/100;
 return scaledCourse(base,!!r.boss,0,mount)
}
function powerFor(r,map=stage){
 const {power}=courseFor(r,map);
 // Less raw power when fights already remove a large part of a hand.
 const key=r.boss?.key||(formerChiefs.includes(r.build)?r.build.key:null);
 const factor=key&&!r.endless?bossSpeed[key]:1;
 return power*factor
}
function bossSpeedDefault(key){return ({update:.68,scientist:.72,mummy:.87,worm:.91,clock:.86,tax:.78,clone:.83,void:.50,beam:.62,heads:.85,dj:1.06,duck:.81,lucky:1.21,tiny:1.1,order:1.16,rocket:.85,prism:1.08,swarm:.93,hound:.8,flood:.79,wind:.77}[key]||1)
}
function penalty(n,count=1,map=stage){return Math.round(n*[1,1.5,2][Math.min(map,2)])*count}
function setbackUnits(n,course){return Math.max(n,Math.round(n*course.length/(50*course.pace)))}

function speedRule(team,cost=0){
 const {when}=team.surge;
 if(when==='for each turn after the first')return team.name+' speeds up every turn after the first.';
 if(when==='for each stop you’ve passed')return team.name+' speeds up with each stop you pass.';
 if(cost>0)return team.name+' moves '+tripNum(cost)+' m farther '+when+'.';
 return team.name+' speeds up '+when+'.'
}
function hazardText(team,map=stage,cost=0){
 if(formerChiefs.includes(team))return bossEffect(team,map);
 if(team.legacyRoute){
  if(team.surge)return speedRule(team,cost);
  return team.previousText?.replace?.(/(loses? )(\d+)/,(_,verb,n)=>verb+penalty(+n,1,map))||team.effect
 }
 if(routeRules[team.name])return routeRules[team.name];
 if(team.surge)return speedRule(team,cost);
 return threats[team.hazard][2].replace(/(loses? )(\d+)/,(_,verb,n)=>verb+penalty(+n,1,map))
}

const openingRedraws=gameNumber('opening','How to play','Starting redraws',3,1,30),turnRedraws=gameNumber('refill','How to play','Redraws per hand',1,0,20);
let handSize=4;
const courseSegments=5;
let finishSpace=50,pace=1,tick=2,gateEvery=finishSpace/courseSegments;
const visibleGates=2;
const threshold=i=>Math.round((i+1)*gateEvery);
const signed=n=>(n>=0?'+':'')+n;
const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');

