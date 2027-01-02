// Run with node tools/library/new-drops.test.cjs. All storage is temporary.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
  await p.addInitScript(()=>{
   for(const [k,v] of Object.entries({username:'Test Driver','guided-race:1':'1',music:'off',effects:'off','context:1':'off',reports:'off',speed:'3'}))
    localStorage.setItem('stampede:'+k,v);
   let seed=730;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  });
  p.setDefaultTimeout(10000);
  const resume=async()=>{
   await p.reload();await p.waitForSelector('#goGarage');await p.evaluate(()=>continueTrip())
  };
  await p.goto(pathToFileURL(path.join(__dirname,'../../index.html')).href);
  await p.waitForSelector('#goGarage');
  await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
  await p.locator('[data-install]').first().click();
  await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
  await p.waitForFunction(()=>phase==='play');
  const checks=await p.evaluate(()=>{
   const check=(x,msg)=>{if(!x)throw Error(msg)};
   const s=sides[0],d=key=>extraDrops.find(o=>o.dropKey===key);
   const apply=(key,n=1)=>{
    const site=d(key),offer=site.request?extraDropOffers(site):null;
    if(site.request)check(offer,'Missing offers for '+key);
    const chosen=offer?.picks.slice(0,offer.limit);
    takeRoadside({...site,chosen},n);
    return chosen?.[0]
   };
   check(extraDrops.length===24,'Count');
   for(const site of extraDrops){
    check(liveSupplies().includes(site),'Disabled '+site.name);
    check(stopReceipt(site)[0]&&supplyIcon(site)[0],'Art and text '+site.name);
    check(liveSupplies().filter(d=>d.name===site.name).length===1,'Duplicate '+site.name);
   }
   const preview=()=>projectHand(0,playCards(s));
   const total=collection.length;
   const cash=coins;
   apply('loose');check(coins===cash+2,'Loose Change');
   const gold=coins;apply('mine');check(coins===gold+Math.min(gold,15),'Gold Mine');
   const charge=s.charge;apply('light');check(s.charge===charge+2,'Green Light');
   s.pile.push(...s.deck.splice(-5));
   const picked=apply('lost');check(s.hand.includes(picked.c)&&!s.pile.includes(picked.c),'Lost & Found');
   const radio=apply('radio');check(s.hand.some(c=>c.type===radio.type&&c.requestedDrop&&c!==picked.c),'Radio Request');
   const size=handSize;apply('stow');check(s.hand.length===size+1&&handSize===size+1,'Stowaway');
   check(new Set(roleCards(s)).size===total,'Physical deck');
   const previewCopies=preview().plans.map(p=>p.copies);
   apply('chain');check(preview().plans.every((p,i)=>p.copies===previewCopies[i]+1),'Chain Reaction');
   const f=preview().frenzy;apply('station');check(preview().frenzy===2*f,'Overdrive Station');
   const normal=preview().move;s.slow=10;
   apply('wash');turn++;check(preview().move===normal,'Car Wash');turn--;s.slow=0;
   apply('park');check(s.peekUntil===turn+1&&nextAnimal(s)===s.deck.at(-1),'Free Parking');
   apply('valet');check(s.peekUntil===turn+3,'Free Parking+');
   apply('punch');const top=nextAnimal(s);redraw(0,0);
   check(s.hand[0]===top&&s.punchBonus===1&&s.punches===2,'Punch Card redraw');
   apply('paint');check(s.hand.filter(c=>c.roadWild&&hasPrint(c,'wild')).length===1&&!collection.some(c=>c.roadWild),'Paint Thinner');
   const prev=collection.slice(),buddy=apply('buddy');
   check(collection.every((c,i)=>c.base===prev[i].base+2*Number(c.species===buddy.target)),'Buddy System');
   const before=collection.slice(),family=apply('reunion');
   check(collection.every((c,i)=>c.base===before[i].base+Number(c.type===family.target)),'Family Reunion');
   const imprints=collection.filter(c=>c.trait).length;
   apply('full');check(collection.filter(c=>c.trait).length===imprints+3,'Full Service');
   const streak=levels.slice(),lane=apply('lane');check(levels[lane.t]===streak[lane.t]+1,'Pit Lane');
   apply('coupon');check(packPrice({kind:1,cost:10})===packPrice({kind:1,cost:10},true)-2,'Coupon Book');
   apply('friday');check(trip.nextSale===50&&salePrice(8)===8,'Black Friday pending');
   apply('ship',120);check(new Set(trip.shipments.map(t=>t.grade)).size===3,'Pack grades');delete trip.shipments;
   apply('time');check(s.waitMoves===1&&chaseStep(preview())===0,'Borrowed Time');delete s.waitMoves;
   apply('pass');check(s.passUntil===turn+1,'Fast Pass');
   apply('split');check(s.splitFare===1,'Split Fare');
   const available=joyridePool().map(id=>pool[id][0]),space=freeSlots();
   if(available.length){
    apply('joy');check(freeSlots()===space&&modDescription(charms.at(-1)).includes('Temporary'),'Joyride');
    check(handSize===size+1,'Joyride changed hand size')
   }
   endHand(s);check(handSize===size&&!s.roadOverdrive&&!s.chainDrop&&!s.splitFare&&!s.punchBonus&&s.punches===2&&!roleCards(s).some(c=>c.roadWild),'Cleanup');
   if(available.length){workWon();check(!trip.loans.length&&freeSlots()===space,'Joyride expiry')}
   check(available.length,'No eligible legendary Mod');
   return {available,total}
  });
  console.log('Checked new effects',checks);
  // Drive through the stop, commit to the picker and resume before confirming.
  for(const key of ['buddy','lane','reunion','radio','lost','stow','time','pass','split','joy','paint','park','chain','station','loose','mine','wash','coupon','full','light','ship','friday','punch','valet']){
   await p.reload();await p.waitForSelector('#goGarage');
   await p.evaluate(()=>{garageScreen();startTrip(stable.findIndex(v=>v.id==='Neon'),0)});
   await p.locator('[data-install]').first().click();
   await p.evaluate(()=>{closeSheet();clearUnlockNotice();$('#enter').click()});
   await p.waitForFunction(()=>phase==='play');
   const data=await p.evaluate(key=>{
    clearLesson();clearUnlockNotice();closeSheet();charms=[];
    const drop=extraDrops.find(d=>d.dropKey===key);
    coins=9;
    room.roadblocks[0]=drop;gates[0]=drop;
    suppliesByStop[0]=[drop,extraDrops.find(d=>d.dropKey===(key==='coupon'||key==='friday'?'light':'coupon'))];
    pos[0]=furthest=Math.max(0,threshold(0)-handPreview.distance);pos[1]=-100;
    controls();play(handPreview);
    return {key,turn,request:!!drop.request,stars:collection.reduce((n,c)=>n+c.base,0)}
   },key);
   await p.waitForSelector('[data-supply="0"]');
   if(process.env.SNAP)await p.screenshot({path:process.env.SNAP+'/offer-'+key+'.png'});
   await p.click('[data-supply="0"]');
   if(data.request){
    await p.waitForSelector('[data-service]');
    if(process.env.SNAP)await p.screenshot({path:process.env.SNAP+'/pick-'+key+'.png'});
    const cards=await p.innerText('.serviceGrid');
    await resume();await p.waitForSelector('[data-service]');
    assert.equal(await p.innerText('.serviceGrid'),cards);
    await p.locator('[data-service]').last().click();
    await p.click('#doService')
   }
   await p.waitForFunction(()=>phase==='play'&&!modal.open);
   if(process.env.SNAP)await p.screenshot({path:process.env.SNAP+'/active-'+key+'.png'});
   assert.deepEqual(errors,[]);
   const result=await p.evaluate(({key,turn:old,stars})=>{
    const s=sides[0];
    if(turn!==old+1||gate!==1||!savePoint())return 'end of turn';
    switch(key){
     case 'loose':return coins===11;
     case 'mine':return coins===18;
     case 'wash':return s.washUntil===turn;
     case 'coupon':return trip.coupon===2;
     case 'full':return collection.filter(c=>c.trait).length>=3;
     case 'light':return s.charge>=2;
     case 'ship':return trip.shipments.length===1;
     case 'friday':return trip.nextSale===50;
     case 'punch':return s.punches===3;
     case 'valet':return s.peekUntil===turn+1;
     case 'time':return pos[1]===-100&&!s.waitMoves;
     case 'stow':return s.hand.length===5&&handSize===5;
     case 'buddy':case 'reunion':return collection.reduce((n,c)=>n+c.base,0)>stars;
     case 'lane':return levels.some(Boolean);
     case 'pass':return hijacked();
     case 'split':return s.splitFare===1;
     case 'joy':return !!trip.loans?.some(l=>l.joyride);
     case 'paint':return s.hand.some(c=>c.roadWild);
     case 'park':return !!nextAnimal(s);
     case 'station':return s.roadOverdrive===2;
     case 'chain':return handPreview.plans.every(p=>p.copies>1);
     default:return s.hand.some(c=>c.requestedDrop)
    }
   },data);
   assert.equal(result,true,key+' '+result);console.log('Played through',key);
   if(key==='split'){
    const outcome=await p.evaluate(()=>{
     const s=sides[0],hand=playCards(s).slice(0,2),plan=projectHand(0,hand),before=coins;
     commitHand(0,plan);
     return [coins-before,new Set(hand.map(c=>c.type)).size]
    });
    assert.equal(outcome[0],outcome[1])
   }
  }
  await p.evaluate(()=>{
   coins=50;trip.shipments=[{kind:0,grade:2,source:'Overnight Shipping'}];
   trip.nextSale=50;trip.coupon=2;enterShop()
  });
  await p.waitForSelector('#pass');
  assert.deepEqual(await p.evaluate(()=>[pendingPick.grade,trip.blackFriday,trip.coupon]),[2,50,2]);
  await p.click('#pass');await p.waitForFunction(()=>!modal.open&&!pendingPick);
  await resume();await p.waitForFunction(()=>phase==='shop'&&!pendingPick);
  assert.ok(await p.evaluate(()=>{
   const mod=inventory[0],pack=packStock[0],before=coins;
   if(trip.blackFriday!==50||trip.coupon!==2||trip.shipments||trip.bonusPacks.length)return false;
   if(charmPrice(mod)!==Math.floor(charmPrice(mod,true)/2))return false;
   const cost=packPrice(pack);
   if(cost!==Math.max(0,Math.floor(packPrice(pack,true)/2)-2))return false;
   buyPack(pack);
   return coins===before-cost&&!trip.coupon&&!!pendingPick
  }));
  await p.locator('#pass,#skip').first().click();await p.waitForFunction(()=>!modal.open&&!pendingPick);
  await p.click('#leave');
  assert.equal(await p.evaluate(()=>!!trip.blackFriday),false);
  console.log('Verified bonus pack, shop sale, coupon, resume and expiry');
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
