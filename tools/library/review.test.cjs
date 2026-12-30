// Run from a fresh browser profile using node tools/library/echo.test.cjs.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({offline:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))
   localStorage.setItem('stampede:'+k,v)
 });
 await p.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
 await p.locator('#goGarage').waitFor({timeout:6000});
 const id='Neon';
 await p.evaluate(id=>{garageScreen();startTrip(stable.findIndex(v=>v.id===id),0)},id);
 await p.waitForSelector('[data-install]');
 await p.evaluate(()=>{clearUnlockNotice();$('[data-install]').click()});await p.waitForTimeout(160);
 await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
 await p.waitForFunction(()=>phase==='play');await p.waitForTimeout(250);
 const report=await p.evaluate(()=>{
 let checks=0;
 const eq=(x,y,why)=>{if(x!==y)throw Error(why+' got '+x+' expected '+y);checks++};
 const eqp=(x,y,why)=>eq(Math.round(x*1000),Math.round(y*1000),why);
 const equip=(...keys)=>charms=keys.map(key=>{const id=pool.findIndex(t=>t.id===key);if(id<0)throw Error('missing '+key);return id});
 trip.mods=[];levels.fill(0);gate=0;coins=10;terrain.fill(0);
 const originalBuild=room.build;room.build={...room.build,name:'Test',score:null,speed:null};room.boss=null;
 const s=sides[0];s.held=new Set();s.charge=0;s.echo=2;s.last=null;s.roll=0;
 const mk=(name,trait,base=2)=>({...cards.find(c=>c.name===name&&c.s===1),trait,base});

 const id=k=>pool.findIndex(t=>t.id===(typeof k==='string'?k:'work-'+k));
 const use=(...keys)=>equip(...keys.map(k=>pool[id(k)].id));
 const project=(cards,held=[])=>{s.hand=cards.concat(held);s.held=new Set(held);return projectHand(0,cards)};
 const cat=mk('Cat',null,1),fish=mk('Guppy',null),bird=mk('Goose',null),snake=mk('Snake',null),ant=mk('Ant',null);
 const green=c=>({...c,s:2});
 const real=c=>{const origin={...c};collection.push(origin);return {...origin,origin}};
 s.echo=0;
 eq(charmIds().length,151,'total');
 eq(charmTier(id(108)),1,'Double Coat is Rare');
 eq(frenzyGains.roller,.2,'Spray Gun growth');
 use(50);bankWork(50);eq(workStat(50),.75,'Scavenger quarter steps');putWork(50,0);
 use('build-natural');
 eq(project([cat,mk('Wolf',null),{...fish,trait:'twin'}]).factor,1,'Trophy needs an animal match even with a free Echo');
 eq(project([cat,green(cat)]).factor,1,'Trophy needs color');
 eq(project([cat,green(cat),green(fish)]).factor,trophyFactor(),'Trophy across separate pairs');
 s.last=cat;eq(project([cat]).factor,trophyFactor(),'Trophy across hands');s.last=null;
 use(99);
 const unlinked=project([cat,green(fish)],[bird]);
 eq(unlinked.plans[0].relay,0,'Relay waits for last active animal');
 eq(unlinked.plans[1].charge,1,'Relay without matches');
 s.last=cat;s.charge=frenzyStep-3;
 const threshold=project([cat]);
 eq(threshold.plans[0].charge,frenzyStep,'Relay at threshold');
 use();eq(threshold.frenzy,project([cat]).frenzy+1,'Relay counts this hand');
 use(99);s.charge=frenzyStep-1;eq(project([cat,cat]).plans[1].charge,frenzyStep+4,'No Relay recursion');
 s.charge=0;s.last=null;

 use('C07');eq(project([cat,bird,fish]).plans.map(p=>p.typeRun).join(','),'0,1,0','gullwing');
 use('build-wings');eq(project([cat,green(snake),fish]).plans[2].colorRun,2,'wings');eq(project([cat,green(bird),fish]).plans[2].colorRun,0,'not bird');
 use('frenzy-3');eq(project([cat,bird,fish]).factor,2,'motorcycle');eq(project([cat,bird,fish],[ant]).factor,1,'benched');eq(project([cat,bird,fish,ant,green(snake)]).factor,1,'5 cards');eq(project([cat,bird,fish,ant,snake]).factor,2,'5 match');
 use(91);s.last=cat;eq(project([fish]).plans[0].copies,2,'color');eq(project([green(fish)]).plans[0].copies,1,'no carry');eq(project([green(mk('Wolf',null))]).plans[0].copies,2,'family');s.last=null;
 use('C02');enemyDebuff(s,'Test');let h=project([cat,fish]);eq(h.plans[0].copies,3,'jump');enemyDebuff(h.racers[0],'Test');eq(h.racers[0].wind,false,'same turn');s.wind=false;
 use(72,'C02');eqp(project([cat]).frenzy,1.75,'quarter');use(72,'C02','frenzy-3');eqp(project([cat]).frenzy,3.5,'quarter OD');
 use(109,82);breakWork(id(82));eq(project([cat]).factor,2,'turbo');charms.push(id(83));breakWork(id(83));eq(project([cat]).factor,3,'turbo stack');
 use(108);collection=[cat,fish,bird,ant,snake].map(c=>({...c}));for(const key of ['gold','bags','pupil','giant','fierce','twin','wild','albino'])installTraits([0],key);let stacked=collection[0];
 eq(imprintKeys(stacked).length,8,'layers');const fake=room.build;room.build=originalBuild;eq(imprintKeys(tripCodec().unpack(tripCodec().pack({collection,trip,stages})).collection[0]).length,8,'save');room.build=fake;
 h=project([stacked]);eq(h.plans[0].cash,12,'stacked cash');eq(h.move,8,'stacked giant');eq(h.frenzy,3,'stacked frenzy');
 use(34,32,68);const a=real(stacked),b=real(fish);
 h=project([b],[a]);eq(h.plans[0].cash,6,'sleep cash');eq(h.move,7,'sleep giant and twin');eq(h.frenzy,2,'sleep frenzy');eq(h.plans[0].copies,2,'sleep twin');
 const prior=coins;afterWorkHand(s,h);eq(coins,prior+1,'parking pays');eq(a.base,1,'held tuner stays');
 h=project([a]);afterWorkHand(s,h);eq(a.base,33,'stack tuner');
 use(13);let trio=[cat,mk('Wolf',null),mk('Bear',null)];h=project(trio);afterWorkHand(s,h);afterWorkHand(s,h);eq(levels[0],2,'family repeated');
 use(36);const orig=Math.random;let rolls=0;Math.random=()=>++rolls%2?.05:.95;
 h=project([{...cat,trait:'twin'},fish]);eq(rolls,0,'preview no rolls');rollTickets(h);rollTickets(h);eq(rolls,2,'1 star only');eq(h.plans[0].cash,1,'ticket');Math.random=orig;
 use(41,42,85,102);setRideRules();eq(handSize,3,'stunt hand');h=project([cat]);afterWorkHand(s,h);eq(workStat(85),2,'stunt growth');eq(workStat(41),2,'clean growth');eq(workStat(42),2,'baby');
 h=project([mk('Cat',null,5)]);afterWorkHand(s,h);eq(workStat(42),1,'baby drop');putWork(102,7);afterWorkHand(s,project([fish]));eq(workStat(102),3,'hauler');
 use(47);const f=real(cat);for(let i=1;i<=7;i++){afterWorkHand(s,project([f]));eq(f.base,i===7?3:2,'cooldown '+i)}
 use(43);addAnimals(cat,cat,cat);eq(workStat(43),6,'reno');
 use(65);afterWorkHand(s,project([cat,green(fish),mk('Cat',null,3)]));eq(s.research,true,'field');
 use(107);const old=collection.map(c=>c.base);purchaseEffect(id(107));eq(collection.every((c,i)=>c.base===old[i]+1),true,'weld');eq(!!overhaulBlock(),true,'protected overhaul');
 use(55);const saved=coins;purchaseEffect(id(55));eq(coins-saved,collection.filter(c=>c.base>=5).length,'bounty');
 use(60);phase='shop';stockShop();stockSale();let sales=[...inventory,...packStock].filter(clearance);eq(sales.length,1,'one sale');const item=sales[0],price=item.kind==null?charmPrice:packPrice;eq(price(item),Math.floor(price(item,true)/2),'sale price');
 use(74);modGoals.clear();lockedContent.clear();for(const e of progressByKey.values())e.rule=null;
 delete trip.bonusPacks;for(let i=0;i<4;i++){workStart();eq(charmTier(charms.at(-1)),i%3,'loan '+i);workWon();eq(trip.loans.length,Math.min(i+1,2),'expire '+i)}
 use(107,85,108);
 eq(rollOverhaul()[0],id(107),'overhaul');
 use(107);const original={...cat,trait:'twin'};collection=[original];purchaseEffect(id(107));
 eq(collection[0].base,2,'Welded Frame purchase');eq(original.base,1,'template unchanged');
 const tracked={origin:collection[0]};s.mixerPlays=new Map([[tracked,2]]);
 weldDeck(id(107),1,true);weldDeck(id(107),1,true);
 eq(collection[0].base,4,'two more boss wins');eq(collection[0].trait,'twin','Imprint preserved');
 eq(mixerCounts(s).get(collection[0]),2,'Mixer history preserved');

 return {checks}
 });
 console.log(report,errors);assert.deepEqual(errors,[])
}finally{await b.close()}})().catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1});
