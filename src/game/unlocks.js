function recordRequirements(context,reward=trip){
 if(practice)return;
 const fresh=[];
 const best=career.goalBest??={};
 for(const [i,g] of unlockRules){
  const n=Number(g.read(context))||0;
  if(n>(best[i]||0))best[i]=n
 }
 for(const e of progressByKey.values()){
  const g=e.rule;
  if(!g||lockedContent.has(e.item)||contentEarned(e))continue;
  if(g.previous){
   // Existing saves have a clear count for each ride. New rewards are announced on the winning run.
   if(!career.clears[g.previous]&&!(reward?.sanctuaryReached&&!reward.lap&&reward.gear===0&&stable[reward.ride].id===g.previous))continue
  }else if(!(best[g.choice]>=g.target))continue;
  fresh.push(e);
  if(e.cat==='charms'){
   (career.earnedMods??={})[e.key]=true;
   if(reward)(reward.modRewards??=[]).push(e.key)
  }else awardRunItem(e,reward)
 }
 announceUnlocks(fresh,reward)
}
function goalStatus(item,short=false){
 const e=progressByItem.get(item),g=e?.rule;
 if(lockedContent.has(item))return 'Disabled in settings';
 if(!g)return '';
 if(contentEarned(e))return trip?.otherRewards?.includes(e.code)?'Available next run':'';
 const progress=career.goalBest?.[g.choice]||0;
 const text=g.hint||g.goal;
 return g.target>1&&!g.hint&&!short?text.replace(/\.$/,'')+' · '+progress+' / '+g.target:text
}

const modKnown=id=>!!career.found?.['c'+id];
const modUnlocked=id=>!modGoals.has(id)||modKnown(id)||!!career.earnedMods?.[id];
const modAvailable=i=>modUnlocked(pool[i].id)&&!trip?.modRewards?.includes(pool[i].id);
function modTally(row){
 const races=row.races||[];
 return {ults:row.ults,packs:row.packsBought,hands:row.hands,one:row.onePlayed,mammals:row.mammalsPlayed,bugs:row.bugsPlayed,echoes:row.echoes,redraws:row.redraws,spent:row.spent,blocks:row.blocks,saved:row.saved,played:row.realPlayed??row.count,routes:races.filter(x=>x.won).length,bosses:races.filter(x=>x.won&&x.boss).length,drops:row.drops}
}
function addModStats(t,stats){
 for(const [k,n] of Object.entries(stats))t[k]=(t[k]||0)+(n||0)
}
// Cache completed runs. An Endless lap belongs to its original run.
let modPast;
function careerModStats(r){
 const skip=r.lap?r.start:null;
 if(!modPast||modPast.skip!==skip||modPast.size!==career.log.length||modPast.last!==career.log[0]){
  const totals={victories:0},vehicles=new Set();
  for(const row of career.log){
   if(row.start!==skip)addModStats(totals,row.modEndless||modTally(row));
   if(row.outcome==='Safe'){totals.victories++;vehicles.add(row.ride)}
  }
  modPast={skip,size:career.log.length,last:career.log[0],totals,vehicles}
 }
 const t={...modPast.totals};
 addModStats(t,modTally(r));
 t.rides=modPast.vehicles.size;
 if(r.sanctuaryReached&&!r.lap){t.victories++;if(!modPast.vehicles.has(r.ride))t.rides++}
 t.mods=0;t.skills=0;t.perks=0;
 for(const k in career.found)if(k[0]==='c')t.mods++;else if(k[0]==='u')t.skills++;else if(k[0]==='p')t.perks++;
 return t
}
function modFrequency(values){
 const counts=new Map();
 for(const v of values)counts.set(v,(counts.get(v)||0)+1);
 return [...counts.values()]
}
function modDeckStats(){
 const count=test=>collection.filter(test).length;
 const distinct=(list,key)=>new Set(list.map(c=>c[key])).size;
 const traits=collection.filter(c=>c.trait);
 return {focus:Math.max(0,...levels),lineages:modFrequency(collection.map(c=>c.species)).filter(n=>n>=6).length,families:levels.slice(0,families.length).filter(n=>n>0).length,traits:traits.length,kinds:new Set(traits.flatMap(imprintKeys)).size,species:distinct(collection,'species'),copies:Math.max(0,...modFrequency(collection.map(c=>c.species))),
  max:collection.reduce((n,c)=>Math.max(n,c.base),0),giants:distinct(collection.filter(c=>c.base>=5),'species'),big:count(c=>c.base>=4),both:collection.some(c=>c.base>=4&&c.trait),levels:levels.reduce((a,b)=>a+b,0)}
}
function modContext(r=trip||career.active?.info||{}){
 return {r,t:careerModStats(r),h:{},d:trip?modDeckStats():{},v:{}}
}
function checkModGoals(context,reward=trip){recordRequirements(context,reward)}
function restoreModBook(){
 const seen=career.found??={};
 for(const r of [...career.log,career.active?.info].filter(Boolean)){
  // Honor the original award receipts, including rewards pending in a saved run.
  // Never re-test earned items against revised thresholds or guess past plays.
  for(const k of r.modRewards||[])if(progressByKey.has('charms.'+k))(career.earnedMods??={})[k]=true;
  for(const k of r.otherRewards||[])if(progressByKey.has(k))(career.earnedItems??={})[k]=true;
  for(const id of r.trinkets||[])seen['c'+id]=1;
  if(r.skill)seen['u'+nitrousKey(r.skill)]=1;
  for(const k of r.mods||[])seen['p'+k]=1;
  if((r.outcome==='Safe'||r===career.active?.info)&&stable[r.ride])(career.earnedItems??={})['buses.'+stable[r.ride].id]=true
 }
 // Only import evidence in older saves. Do not infer past hand order or restrictions.
 const ctx=modContext();
 const best=bests(career.log);
 const r={...ctx.r,peak:Math.max(ctx.r.peak||0,best[0]),high:Math.max(ctx.r.high||0,best[1]),streak:[ctx.r.streak?.[0]||0]};
 for(const row of career.log)r.streak[0]=Math.max(r.streak[0],row.streak?.[0]||0);
 checkModGoals({...ctx,r},null);
 creditGarageLosses()
}
// Counters live on the run, alongside the route trail. Only committed hands
// advance them. goalBest stores the best single run for the Collection.
function countStyle(run,key,hit){
 if(hit){const stats=run.styles??={};stats[key]=(stats[key]||0)+1}
}
function modHandGoals(plan){
 // Use committed cards and resolved Wild colors. Benched cards and virtual copies cannot form patterns.
 const a=plan.cards.flatMap((c,i)=>c.reprise?[]:[{name:c.name,id:c.species,f:c.type,s:plan.plans[i].shade??c.s,b:c.base,trait:c.trait,redrawn:!!c.redrawn}]);
 const count=test=>a.filter(test).length;
 const unique=k=>new Set(a.map(c=>c[k])).size;
 const freq=k=>modFrequency(a.map(c=>c[k]));
 const three=test=>a.some((c,i)=>i>=2&&test(a[i-2],a[i-1],c));
 const r=trip,route=r.modRoute??={trail:[],threes:true,bench:true,small:true};
 const prior=route.trail.at(-1);
 route.threes&&=a.length===3;route.bench&&=sides[0].held.size>0;route.small&&=a.length<=2;route.last=a.length;
 for(const [k,n] of Object.entries({realPlayed:a.length,catsPlayed:count(c=>c.name==='Cat'),onePlayed:count(c=>c.b===1),bugsPlayed:count(c=>c.f===4),mammalsPlayed:count(c=>c.f===0)}))r[k]=(r[k]??(k==='realPlayed'?r.count-plan.cards.length:0))+n;
 const h={copies:Math.max(0,...freq('id')),mono:Math.max(0,...freq('s')),rainbow:unique('s')>=4&&unique('f')>=4,
  carry:!!prior&&prior.id===a[0]?.id&&prior.s===a[0].s,
  pairs:freq('id').filter(n=>n>=2).length,diverse:a.some(c=>new Set(a.filter(x=>x.f===c.f).map(x=>x.id)).size>=3),
  double:three((x,y,z)=>x.s===y.s&&x.s===z.s&&x.f===y.f&&x.f===z.f),giants:count(c=>c.b>=5),
  stairs:three((x,y,z)=>x.b===1&&y.b===2&&z.b===3),shrink:a.some((c,i)=>c.b===1&&a[i-1]?.b>=4),
  stars:Math.max(0,...freq('b')),traitAnimals:count(c=>!!c.trait),
  echoes:plan.plans.reduce((n,p)=>n+p.echoes,0),reptile:plan.plans.reduce((n,p,i)=>n+(plan.cards[i].type===2?p.echoes:0),0),
  date:a.some((c,i)=>i>=3&&c.id===a[i-1].id&&c.id!==a[i-2].id&&a[i-2].id===a[i-3].id),
  middle:three((x,y,z)=>x.b===3&&y.b===1&&z.b===3),study:three((x,y,z)=>x.s===y.s&&y.s===z.s&&x.b<y.b&&y.b<z.b)};
 countStyle(r,'tiny',count(c=>c.b===1)>=3);
 countStyle(r,'redrawn',count(c=>c.redrawn)>=2);
 countStyle(r,'study',h.study);
 countStyle(r,'carry',h.carry);
 countStyle(r,'pairs',h.pairs>=2);
 countStyle(r,'diverse',h.diverse);
 countStyle(r,'stairs',h.stairs);
 countStyle(r,'shrink',h.shrink);
 countStyle(r,'echo',h.echoes>=3);
 countStyle(r,'first',!prior&&a.length&&a[0].b>=4);
 const plays=r.playsByAnimal??={};
 for(const c of a){
  const key='animal.'+c.id,n=plays[key]=(plays[key]||0)+1;
  const stats=r.styles??={};stats.favorite=Math.max(stats.favorite||0,n)
 }
 h.onlyMiddle=h.middle&&a.length===3;
 h.traitKinds=new Set(plan.cards.flatMap(imprintKeys)).size;
 const spread=(by,key)=>Math.max(0,...a.map(c=>new Set(a.filter(o=>c[by]===o[by]).map(o=>o[key])).size));
 h.starFamilies=spread('b','f');h.rainbowCopies=spread('id','s');h.monoAnimals=spread('s','id');
 h.shortHeat=a.length>0&&a.length<=2?plan.frenzy:0;
 route.both=a.some(c=>c.b>=4&&c.trait);
 // Ignore starting Frenzy, saved meter levels and temporary multipliers.
 route.fills=(route.fills||0)+plan.plans.reduce((sum,p)=>sum+Math.max(0,streakLevel(p.charge)-streakLevel(p.beforeCharge)),0);
 h.fills=route.fills;
 for(const c of a){
  const q=route.trail;
  if(c.name==='Goose'&&q.at(-1)?.name==='Duck'&&q.at(-2)?.name==='Duck')h.honk=true;
  q.push(c);
  if(q.length===6){
   if(q[0].s!==q[1].s&&q.every((x,i)=>x.s===q[i%2].s))h.zebra=true;
   q.shift()
  }
 }
 checkModGoals({...modContext(),h})
}
function modRouteGoals(won,end){
 if(!trip)return;
 const q=trip.modRoute||{},boss=!!room.boss;
 if(won&&end&&!trip.lap)trip.sanctuaryReached=true;
 const v=won?{threes:q.threes,space:boss&&freeSlots()>=2,bench:boss&&q.bench,rich:boss&&coins>=20,
  common:boss&&charms.length>=3&&charms.every(i=>charmTier(i)===0),legend:end&&!trip.lap&&charms.filter(i=>charmTier(i)===2).length>=2,
  small:q.small,clean:boss&&q.redraws===trip.redraws,solo:q.last===1,broke:boss&&coins===0}:{};
 if(won){
  countStyle(trip,'clean',v.clean);
  v.empty=boss&&!charms.length;v.both=boss&&q.both;
 }
 checkModGoals({...modContext(),v})
}

