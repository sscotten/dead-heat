// Run from a fresh browser profile using node tools/library/mod-offers.test.cjs.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({offline:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off'}))
   localStorage.setItem('stampede:'+k,v)
 });
 await p.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
 await p.locator('#goGarage').waitFor({timeout:6000});
 const stats=await p.evaluate(()=>{
  const ok=(v,m)=>{if(!v)throw Error(m)},id=key=>{const ix=pool.findIndex(x=>x.id===key);ok(ix>=0,key);return ix},equip=(...keys)=>{charms=keys.map(id)},hasOffer=k=>newCharmIds().includes(id(k));
  run();startTrip(stable.findIndex(v=>v.id==='Neon'),0);
  let seed=770;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const locked=modGoals.size;
  ok(!modGoals.has('work-35')||!unlockedModIds().includes(id('work-35')),'progression');
  modGoals.clear();lockedContent.clear();
  for(const e of progressByKey.values())e.rule=null;
  const full=unlockedModIds();
  ok(full.length===155,'unlocked '+full.length);
  for(const name of modOfferRules.keys())ok(full.includes(id(name)),name);
  const base=starterDeck();collection=base;
  equip();ok(!hasOffer('work-95'),'Airbag without a shield source');
  equip('build-spare');ok(!hasOffer('work-95'),'Spare Tire is not a shield');
  equip();trip.assistShield=true;ok(hasOffer('work-95'),'Airbag with carried shield');delete trip.assistShield;
  trip.mods=['assist'];ok(hasOffer('work-95'),'Airbag with Roadside Assistance');trip.mods=[];
  ultimate=ultimates.find(u=>u.name==='Rally');ok(hasOffer('work-95'),'Airbag with Rally');
  inventory=[{id:id('work-95'),held:true}];trip.bookings=['work-95'];ultimate=null;
  const reserved=coins;refreshConditionalOffers();
  ok(coins===reserved+1&&!trip.bookings.length&&!inventory.some(o=>o.id===id('work-95')),'Refund Airbag after replacing Rally');
  inventory=[];
  equip();ok(!hasOffer('work-109'),'no Salvage without a breakable');
  for(const part of ['build-spare','work-82','work-83']){
   equip(part);ok(hasOffer('work-109'),'Salvage with '+part)
  }
  inventory=[{id:id('work-109'),held:true}];equip();const deposited=coins;
  refreshConditionalOffers();ok(coins===deposited+1&&!inventory.some(o=>o.id===id('work-109')),'Refund stale Salvage');
  inventory=[];

  ok(!hasOffer('work-35'),'no early Double Shift');
  for(const target of ['build-patience','build-lightLoad','work-31','work-32','work-34']){
   equip(target);ok(hasOffer('work-35'),target)
  }
  for(const target of ['build-shotgun','build-duo','build-slot','work-35']){equip(target);ok(!hasOffer('work-35'),target)}
  equip('build-slot');ok(hasOffer('work-48')&&hasOffer('work-79'),'Lucky Shifter');
  equip('work-83');ok(hasOffer('work-48')&&!hasOffer('work-79')&&hasOffer('work-80'),'Firecracker');
  trip.repaired=true;ok(!hasOffer('work-80'),'already repaired');delete trip.repaired;
  equip('build-spare');ok(hasOffer('work-80'),'spare');
  equip('work-32');ok(!hasOffer('work-79'),'parking is guaranteed');
  equip('work-36');ok(hasOffer('work-79'),'ticket rolls');
  equip('build-shine');ok(!hasOffer('work-27')&&hasOffer('work-32'),'Premium Fuel');
  equip();ultimate=null;
  const early=['work-96','build-team','work-101','work-68'];
  ok(!collection.some(c=>c.trait),'starter deck without Imprints');
  for(const key of early)ok(hasOffer(key)&&!modOfferText(id(key)),'early offer '+key);
  const shopIds=new Set(),packIds=new Set();
  for(let i=0;i<500;i++){
   for(const o of rollCharms())shopIds.add(o.id);
   for(const o of drawPack(1,i%3))packIds.add(o.id)
  }
  for(const key of early)ok(shopIds.has(id(key))&&packIds.has(id(key)),'shop and Mod Packs '+key);
  collection=base.filter(c=>c.s<2);ok(!hasOffer('build-rainbow')&&!hasOffer('build-green')&&!hasOffer('work-12')&&hasOffer('build-red'),'Police');
  collection=base.filter(schoolStarter);ok(!hasOffer('build-hive')&&!hasOffer('C14')&&!hasOffer('work-19')&&hasOffer('C12'),'Bus');
  collection=base.filter(c=>c.name!=='Cat'&&c.name!=='Goose'); ok(!hasOffer('work-100')&&hasOffer('build-honk'),'species');
  collection=base.map(c=>({...c}));ok(!hasOffer('work-50')&&!hasOffer('work-70')&&!hasOffer('work-49')&&hasOffer('work-104'),'imprint');
  collection[0].trait='wild';ok(hasOffer('work-50')&&hasOffer('work-70')&&!hasOffer('work-49'),'wild');
  collection[0].trait='end';ok(hasOffer('work-49'),'end');
  collection=base;
  collection=base.map(c=>({...c}));collection[0].trait="wild";collection[0].base=4;ok(hasOffer('work-69'),'4★ Imprint');collection=starterDeck();
  equip('work-74');
  for(let t=0;t<50;t++){
   workStart();
   ok(charms.length===2&&modEligible(charms[1],modOfferContext([id('work-74')])),'Hitching Post');
   charms.pop();delete trip.loans
  }
  equip();
  let n=0;
  for(let i=0;i<100;i++){
    const shop=rollCharms(id('work-35')),batch=shop.concat(rollCharms(null,shop),drawPack(1,i%3,2));
    ok(batch.every(o=>o.id!==id('work-35')),'blocked roll');n+=batch.length
  }
  trip.bookings=['work-35'];const before=coins;stockShop();ok(!inventory.some(o=>o.id===id('work-35'))&&coins===before+1,'stale booking');
  equip('work-34');trip.bookings=['work-35'];stockShop();ok(inventory[0].id===id('work-35'),'valid booking');
  inventory=[];trip.bookings=[];let offered=0;
  for(let i=0;i<100;i++)if(drawPack(1,2,2).some(o=>o.id===id('work-35')))offered++;
  ok(offered,'Double Shift pack');
  equip('work-34','work-79','work-32','build-spare','work-36');
  let bad=0,example=[];
  for(let t=0;t<500;t++){
   if(t===250)equip('build-slot','C01','C02','C06','C09');
   const next=rollOverhaul();
   ok(new Set(next).size===5&&next.every(i=>i!=null),'overhaul empty');
   if(!next.every(i=>modEligible(i,modOfferContext(next)))){bad++;example=next.map(n=>pool[n][0])}
  }
  return {locked,all:full.length,rules:modOfferRules.size,n,offered,bad,example}
 });
 console.log(stats);assert.equal(stats.bad,0);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
