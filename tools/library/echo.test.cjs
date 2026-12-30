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
 room.build={...room.build,name:'Test',score:null,speed:null};room.boss=null;
 const s=sides[0];s.held=new Set();s.charge=0;s.echo=2;s.last=null;s.roll=0;
 const mk=(name,trait,base=2)=>({...cards.find(c=>c.name===name&&c.s===1),trait,base});
 function single(c,...keys){equip(...keys);s.hand=[c];return projectHand(0,s.hand)}
 let h=single(mk('Cat','gold'),'work-36');
 s.markStar=2;
 h=single(mk('Cat','gold'),'work-36','work-57');
 eq(h.plans[0].cash,3,'Golden, no ticket on a 2-star play');s.markColor=1;
 eq(single(mk('Cat','gold'),'work-36','work-57').plans[0].cash,4,'Toll Booth once');
 eq(single(mk('Cat','bags')).plans[0].cash,15,'bags');
 eq(single(mk('Cat','twin'),'build-apex').plans[0].copies,5,'Twin no recursion');
 eq(single(mk('Cat','giant')).move,15,'Giant');
 eq(single(mk('Cat','fierce'),'frenzy-0','build-red').frenzy,7,'Ferocious + Claw + red');
 eq(single(mk('Cat','end')).frenzy,16,'end');
 eq(single(mk('Cat','prism')).frenzy,7,'prism');
 eq(single(mk('Cat','gold'),'work-68').move,6,'imprint tuner grows after scoring');
 eq(single(mk('Cat',null,3),'work-22').move,18,'odd');
 eqp(single(mk('Cat',null,2),'work-21').frenzy,2.5,'even');
 eq(single(mk('Cat',null,5),'work-23').move,21,'lucky power');
 eq(single(mk('Cat',null,5),'work-23').frenzy,4,'lucky frenzy');
 eq(single(mk('Cat',null,1),'build-small').frenzy,4,'spark plug');
 eq(single(mk('Cat',null,2),'build-herd').move,9,'water pump');
 eq(single(mk('Guppy',null,2),'C13').move,9,'fish tank');
 eq(single(mk('Guppy',null,2),'build-shoal').frenzy,5.5,'outboard');


 s.targetPlays[4]=2;h=single(mk('Ant','twin'),'C14','build-hive');eq(h.plans[0].echoes,7,'no recursive Bug Zapper');eq(h.racers[0].targetPlays[4],3,'insect counter');s.targetPlays[4]=0;
 s.echo=0;
 equip('build-copy','work-101','work-36','work-47','build-obsess','work-100');
 const a=mk('Cat','pupil'),b=mk('Cat','pupil'),c=mk('Cat','end'),d=mk('Cat','bags');
 const deck=[a,b,c,d];collection=deck.concat(collection);growth.favorite=a.species;growth.obsess=0;growth.w100=0;
 s.hand=deck.map(c=>({...c,origin:c}));s.charge=0;
 let x=projectHand(0,s.hand);
 for(let j=0;j<6;j++)eq(projectHand(0,s.hand).distance,x.distance,'preview consistency');
 const copies=x.plans.map(p=>p.copies);
 eq(copies.join(','),'2,3,4,5','streak and Custom Fit');
 eq(x.plans[3].herdRun,3,'animal streak');eq(x.plans[3].typeRun,3,'family streak');eq(x.plans[3].colorRun,3,'color streak');
 eq(x.plans[3].charge,6,'no repeated streak segments');
 eq(collection[0].base,2,'preview stars');eq(coins,10,'preview cash');eq(growth.obsess,0,'preview counter');
 const before=collection.length;phase='busy';commitHand(0,x);
 eq(collection.length,before,'Endangered retired and Panther added');eq(collection[0].base,5,'Pupil + Trailblazer');eq(collection[1].base,5,'Pupil 3 plays');eq(coins,10+25,'committed cash');eq(growth.obsess,14,'Tracking Collar');eq(workStat(100),5,'Nine Lives');
 eq(selectionLeader().plays,14,'adaptive');eq(collection.at(-1).name,'Panther','cat reward');eq(collection.at(-1).base,5,'panther stars');
 return {checks,copies,distance:x.distance,stars:collection.slice(0,2).map(a=>a.base),coins};
 });
 console.log(report,errors);assert.deepEqual(errors,[])
}finally{await b.close()}})().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1});
