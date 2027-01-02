const frenzyCharms=[
 ['Claw Decals','+1 Frenzy for each Mammal played this hand.','fang','#982855',0],
 ['Subwoofer','Gain +1 Frenzy on the first Echo of each card and every other Echo after that.','howl','#6b39b0',1],
 ['Rally Lights','Play at least 3 copies of the same animal for ×3 Frenzy.','pride','#932845',2],
 ['Factory Finish','Play at least 3 cards of the same color for ×2 Frenzy.','flare','#a0411e',1]
].map(([name,desc,art,bg,rarity],j)=>({id:'frenzy-'+j,rule:115+j,0:name,1:desc,emblem:[art,bg],cost:prices.charm,rarity,n:1}));
// Run-only effects live alongside Sheet charms. Each has a stable key even if the Sheet is sorted.
const strategies=[
 ['spare','Spare Tire',1,'If caught without a shield, this mod breaks and gives you a '+tuning.spareLead+'% lead.','tire','#2948ac'],
 ['blue','Blue Underglow',0,'+1 Frenzy per blue card.','guppy','#2968b7'],
 ['red','Redline Gauge',0,'+1 Frenzy per red card.','tiger','#ba3043'],
 ['green','Pine Freshener',0,'+1 Frenzy per green card.','iguana','#167258'],
 ['orange','Amber Beacon',0,'+1 Frenzy per orange card.','clownfish','#be5526'],
 ['paint','Color-Shifting Paint',1,'Your first card each hand matches any color on both sides.','chameleon','#42893c'],
 ['mono','Racing Stripes',1,'Play at least 3 cards of the same color for +2 Frenzy.','flare','#a2378b'],
 ['herd','Water Pump',0,'Mammals get +1 Power per earlier Mammal played this route.','bison','#95603d'],
 ['wings','Rear Wing',0,'Reptiles match the colors of both neighbors.','swan','#3961ac'],
 ['venom','Oil Slick',1,'Each Reptile slows the threat by 19%.','snake','#395d24'],
 ['shoal','Outboard Motor',0,'+1 Frenzy per Fish. A Fish in the last slot gives +2 instead.','tuna','#19638c'],
 ['hive','Honeycomb Grille',1,'Each Insect plays X additional times.','bee','#b56e0c'],
 ['ark','Tandem Axle',0,'+3 Frenzy for the first repeated animal in a hand, even apart.','elephant','#6a449d'],
 ['copy','Dual Exhaust',2,'Your first two cards always count as an animal match.','monkey','#865437'],
 ['small','Spark Plug',0,'+2 Frenzy per 1★ animal.','rabbit','#924a86'],
 ['colony','Mini Pistons',1,'Each 1★ animal plays X additional times.','ant','#b63b38'],
 ['tiny','Pocket Rocket',2,'Play at least 3 animals with 1★ for ×4 Frenzy.','beetle','#5d3d9f'],
 ['heavy','Lift Kit',0,'+2 Frenzy per animal with 4★ or more.','bear','#7e3730'],
 ['apex','Hood Ornament',1,'Your highest-star animal plays X additional times each hand. Ties go to the first one played.','shark','#2853a9'],
 ['chain','Stick Shift',1,'Play 3 cards in rising star order for ×2 Frenzy. You can skip a card in between.','crocodile','#397e52'],
 ['rainbow','Prism Wrap',0,'+3 Frenzy for three different colors.','macaw','#8a3971'],
 ['bio','Safari Snorkel',0,'+3 Frenzy for three different families.','butterfly','#793fa2'],
 ['ecosystem','Hybrid Engine',2,'×4 Frenzy for three different colors and three different families.','mantis','#227a65'],
 ['chance','Nitrous Bottle',0,'+2 Frenzy for each replacement you play after a redraw.','double','#985630'],
 ['slot','Lucky Shifter',1,'Each redraw has a 25% chance to refund itself.','dice','#7235a2'],
 ['desperate','Low Fuel Light',1,'×2 Frenzy when you play with no redraws left.','bolt','#a03540'],
 ['habit','Odometer',0,'Your first card gets +1 Power per redraw used this route.','moth','#6144a7'],
 ['piggy','Lockbox',1,'+1 Frenzy per $5 held at hand start.','coin','#a25d27'],
 ['bounty','Toll Tag',0,'Earn $1 on the first Echo of each card and every other Echo after that.','fox','#992f54'],
 ['invest','Coin Tray',0,'After each route, earn $1 per $5 saved.','goose','#8d6132'],
 ['team','Performance Chip',1,'Play at least 3 cards with Imprints for ×2 Frenzy.','crown','#9a2e67'],
 ['prune','Scrap Magnet',1,'This Mod gains a permanent +1 Frenzy per hand for every 3 animals you rescue.','lizard','#2e7a44'],
 ['shelter','Cargo Trailer',0,'Each animal you add permanently boosts this Mod by +1 Power for the first card of each hand.','otter','#864920'],
 ['collector','Bumper Stickers',1,'This Mod gains a permanent +1 Frenzy per hand for each new kind of animal you add.','penguin','#315294'],
 ['natural','Trophy Rack',2,'Match a color, a family and an animal in the same hand to trigger Overdrive. Each boss win permanently increases the multiplier.','ostrich','#bd5634'],
 ['obsess','Tracking Collar',1,'Choose an animal. Every 5 plays across all copies give this Mod a permanent +1 Frenzy per hand.','eye','#7b3f95'],
 ['honk','Novelty Horn',1,'Ducks give +1 Frenzy. Play Duck, Duck, Goose in a row for ×5 Frenzy on the Goose. Carries across hands.','goose','#bd551d'],
 ['roller','Spray Gun',1,'This Mod gains a permanent +1 Frenzy per hand every 5 color matches.','koi','#ac3343'],
 ['patience','Trickle Charger',1,'After each hand, every benched animal gains a permanent +1★.','hourglass','#82348c'],
 ['lightLoad','Weight Reduction',2,'Gain +1 Frenzy per benched card this hand.','feather','#087b89'],
 ['shotgun','Passenger Seat',1,'If you play up to 3 animals, the last one plays X additional times.','passenger','#bb4122'],
 ['duo','Timing Belt',0,'Play exactly 2 cards for ×2 Color and Family Power bonuses.','twins','#3951ab'],
 ['shine','Premium Fuel',2,'Every animal in your hand gets +1★ while this Mod is equipped.','nova','#82315e'],
 ['supply','Roof Rack',2,'Your chosen Supply Drop triggers ×2.','crate','#096461'],
 ['peek','Rearview Mirror',0,'See your next draw on the draw pile.','preview','#3d4492'],
 ['selection','Adaptive Transmission',2,'After each win, permanently turn 1 random card into your most-played animal this run. Keeps its color and upgrades.','sprout','#087050']
].map(([key,name,rarity,desc,art,bg])=>({id:'build-'+key,styleKey:key,rule:'build-'+key,0:name,1:desc,emblem:[art,bg],cost:prices.charm,rarity,n:1}));
// These coefficients feed both the Mod text and the scoring pass.
const charmAmounts={selection:1,shine:1,supply:2,patience:1,lightLoad:1,shotgun:1,duo:2,"blue":1,"red":1,"green":1,"orange":1,"mono":2,"herd":1,"shoal":1,"hive":1,"ark":3,"small":2,"colony":2,"tiny":4,"heavy":2,"apex":1,"chain":2,"rainbow":3,"bio":3,"ecosystem":4,"chance":2,"slot":25,"desperate":2,"habit":1,"piggy":5,"invest":5,"team":2,"natural":3,"honk":5,"roller":5,"prune":3,"obsess":5,"bounty":1};
const charmUnits={selection:'Cards changed per win',shine:'Stars per card',supply:'Supply Drop multiplier',patience:'Stars per benched turn',lightLoad:'Frenzy per benched card',shotgun:'Additional plays',duo:'Match Power multiplier',"mono":"Frenzy","herd":"Power per earlier Mammal","shoal":"Frenzy per Fish","slot":"Refund chance (%)","habit":"Power per redraw","piggy":"Cash per trigger","invest":"Cash per $1 of interest","roller":"Color matches per level","obsess":"Plays per level","prune":"Rescues per level","bounty":"Cash per paid Echo","tiny":"Frenzy multiplier","chain":"Frenzy multiplier","ecosystem":"Frenzy multiplier","desperate":"Frenzy multiplier","team":"Frenzy multiplier","natural":"Starting multiplier","honk":"Goose multiplier","colony":"Additional plays","hive":"Additional plays","apex":"Additional plays"};
const C={};
for(const t of strategies){
 const key=t.styleKey,amount=charmAmounts[key];
 if(amount==null)continue;
 const name=t[0],label=charmUnits[key]||'Frenzy';
 const n=C[key]=setting('charm.'+key,'charms',name,label,amount,label.includes('multiplier')?2:1,key==='supply'?5:key==='slot'?100:['colony','hive','apex','shotgun'].includes(key)?10:99);
 if(t[1].includes('X additional times'))t[1]=t[1].replace('X additional times',additionalTimes(n));
 else if(key==='invest')t[1]=t[1].replace('per $5 saved','per $'+n+' saved');
 else if(['prune','obsess','roller'].includes(key))t[1]=t[1].replace(/every \d+/i,m=>m.split(' ')[0]+' '+n);
 else if(key==='piggy')t[1]=t[1].replace('per $5','per $'+n);
 else if(key==='bounty')t[1]=t[1].replace('$1',()=>'$'+n);
 else if(key!=='honk')t[1]=t[1].replace(/([+×])\d+|25%/,(s,p)=>p?p+n:n+'%');
 if(key==='selection'&&n!==1)t[1]=t[1].replace('1 random card',n+' random cards').replace('Keeps its','They keep their');
 if(key==='shotgun'){
  C.shotgunLimit=setting('count.'+t.id,'charms',name,'Maximum cards played',3,1,5);
  t[1]=C.shotgunLimit===1?'If you play just one animal, it plays '+additionalTimes(n)+'.':t[1].replace('up to 3','up to '+C.shotgunLimit)
 }
 if(key==='duo'){
  C.duoSize=setting('count.'+t.id,'charms',name,'Exact cards played',2,1,5);
  t[1]='Play exactly '+C.duoSize+' card'+(C.duoSize===1?'':'s')+' for ×'+n+' Color and Family Power bonuses.'
 }
 if(key==='shoal'){
  C.lastFish=setting('charm.lastFish','charms',name,'Last Fish instead',2);
  t[1]=t[1].replace('gives +2','gives +'+C.lastFish)
 }
 if(key==='honk'){
  C.duck=setting('charm.duck','charms',name,'Frenzy per Duck',1);
  t[1]=t[1].replace('+1','+'+C.duck).replace('×5','×'+n)
 }
}
for(const [i,t] of frenzyCharms.entries()){
 const amount=[1,1,3,2][i],sign=i<2?'+':'×';
 t.n=setting('charm.'+t.id,'charms',t[0],i<2?'Frenzy per trigger':'Overdrive multiplier',amount,i<2?1:2);
 t[1]=t[1].replace(sign+amount,sign+t.n)
}
// Separate the reward from its trigger so e.g. a fractional payout never changes the cash threshold.
const frenzyGains={};
for(const key of ['piggy','prune','collector','obsess','roller','natural']){
 const t=strategies.find(a=>a.styleKey===key);
 const label=key==='natural'?'Overdrive added per boss':key==='piggy'?'Frenzy per trigger':'Frenzy per level';
 const n=frenzyGains[key]=setting('gain.'+key,'charms',t[0],label,1,0.1,99,0.1);
 t[1]=t[1].replace('+1 Frenzy','+'+n+' Frenzy')
}
function levelBonus(key,count=levelOf(key)){return tenth(count*(frenzyGains[key]??1))}
C.shelter=setting('charm.shelter','charms','Cargo Trailer','Power per animal',2);
{const trailer=strategies.find(t=>t.styleKey==='shelter');trailer[1]=trailer[1].replace('+1 Power','+'+C.shelter+' Power')}
function trophyMatches(plans){
 return plans.some(p=>p.colorRun)&&plans.some(p=>p.typeRun)&&plans.some(p=>p.herdRun)
}
function trophyFactor(count=levelOf('natural')){return tenth(C.natural+levelBonus('natural',count))}
const matchCounts={};
for(const t of [...frenzyCharms,...strategies]){
 if(t.id==='frenzy-3'||!t[1].includes('at least 3'))continue;
 matchCounts[t.id]=setting('count.'+t.id,'charms',t[0],'Cards required',3,2,handSize);
 t[1]=t[1].replace('at least 3','at least '+matchCounts[t.id])
}
const workshopRows=[[1,"Elbow Room",1,"Small hands","Gain +{1} Frenzy per empty Mod slot."],[2,"Cloning Van",1,"Growth","Play just one animal to add a permanent copy to your deck."],[3,"Test Drive",1,"Growth","Each paid reroll permanently adds +{1} Power to this Mod’s first-card bonus each hand."],[5,"Sidecar",2,"Mods","Make a permanent copy of an equipped Mod. Requires an empty slot."],[6,"Rain Check",1,"Growth","Each opened pack you skip permanently adds +{3} Power to this Mod’s first-card bonus each hand."],[8,"Hazard Pay",0,"Cash","Earn $1 the first time a threat penalizes you each turn. Up to ${3} per route."],[9,"Two by Two",2,"Matching animals","Two distinct animal pairs in any order give ×{3} Frenzy."],[10,"Double Date",1,"Matching animals","Play two different animal pairs back to back. Each of the four plays {1} additional times."],[12,"Full Spectrum",1,"Color","If you play all four colors, each animal plays {1} additional times."],[13,"Family Tree",1,"Family","Each hand with three different animals from one family permanently raises that family’s streak by {1} level."],[15,"Bookends",0,"Matching animals","Play at least two animals. If the first and last match, each plays {1} additional times."],[16,"Double Take",1,"Color","Match both color and family to multiply both Power bonuses by {2}."],[17,"Zebra Crossing",2,"Color","Alternate two colors for four or more cards in a row for ×{3} Frenzy. Continues across hands."],[19,"Roll Call",1,"Family","Play all five families to gain +{2} Frenzy for the rest of this route."],[20,"Starting Grid",1,"On the road","Choose an opening animal to count as the last card of your previous hand."],[21,"Even Keel",0,"Stars","Each even-star animal gives +{1} Frenzy."],[22,"Oddball",0,"Stars","Each odd-star animal gets +{3} Power."],[23,"Lucky Numbers",1,"Stars","Every 5★ or higher animal gets +{2} Power and +{1} Frenzy."],[24,"Growth Spurt",1,"Stars","Play 1★, 2★, 3★ in a row. The 1★ animal permanently gains +{1}★."],[25,"Downhill",0,"Stars","Play three animals in a row with fewer stars each time. The third plays {2} additional times."],[26,"Middle Child",0,"Stars","An animal with fewer stars than both neighbors plays {1} additional times."],[27,"Big Shoes",1,"Stars","Each 1★ animal borrows the stars of the animal directly to its left."],[28,"Honorary Giant",1,"Stars","Animals below 4★ count as 4★ for Mod requirements only. Their actual stars stay the same."],[30,"Perfect Ten",1,"Stars","Play exactly 10 stars in total for ×{3} Frenzy."],[31,"Smallest Passenger",1,"Small hands","Gain Frenzy equal to the fewest stars on your bench."],[32,"Reserved Parking",0,"Small hands","Earn ${1} after each hand for every benched animal."],[33,"Backseat Driver",0,"Small hands","Your first animal plays {1} additional times if it shares a family with your first benched animal."],[34,"Sleeping Giant",1,"Small hands","Benched Imprints trigger once per hand. Wild, Albino and Twin help your first animal. Endangered animals retire."],[35,"Double Shift",2,"Small hands","All bench-related Mod effects trigger twice."],[36,"Ticket Stub",0,"Cash","Each 1★ play, including Echoes, has a {50}% chance to earn ${1}."],[37,"Trade Secret",0,"Redraws","On your first redraw each route, you may permanently rescue the discarded animal for free."],[38,"Return Ticket",1,"Redraws","Your first redraw each route returns the discarded animal next turn as an extra card."],[39,"Fuel Cell",0,"On the road","Gain +1 Power per {10} animals left in your draw pile."],[40,"Last Resort",0,"Redraws","Each reshuffle adds +{3} Frenzy for the rest of this route."],[41,"Clean Driving",0,"Growth","Permanently gain +{2} Power after each hand. Lose {1} per redraw, down to zero."],[42,"Baby Steps",1,"Growth","Permanently gain +{2} Power after a hand of only 1★ and 2★ animals. Otherwise lose {1} Power."],[43,"Renovation",0,"Growth","Permanently gain +{2} Power per animal added to or removed from your deck."],[44,"Star Chart",1,"Growth","This Mod gains a permanent +1 Frenzy per hand for every {3} streak levels you gain."],[45,"Matchmaker",0,"Matching animals","Play two different animal pairs in one hand to give this Mod a permanent +{1} Power per hand."],[46,"Creature Comforts",0,"Matching animals","Avoid your most-played animal to gain +{2} Frenzy this hand."],[47,"Trailblazer",1,"Growth","Your first animal permanently gains +{1}★ after scoring. Cooldown of {5} hands."],[48,"Lucky Break",0,"Growth","This Mod gains a permanent +{1} Power per hand each time a chance-based Mod succeeds."],[49,"Farewell Gift",1,"Imprints","This Mod gains a permanent +{1} Frenzy per hand each time an Endangered animal retires."],[50,"Scavenger",2,"Imprints","Each route, permanently strip the first Imprint you play after it scores. This Mod gains a permanent +{1} Frenzy per hand."],[101,"Custom Fit",1,"Imprints","Each animal with an Imprint plays {1} additional times."],[102,"Heavy Hauler",0,"Growth","Permanently gain +{1} Power after a hand with a 4★ or higher animal. Otherwise keep half this bonus, rounded down."],[103,"Unboxing",0,"Growth","This Mod gains a permanent +{1} Power per hand for each pack you open."],[104,"Detail Kit",0,"Growth","Each Imprint you apply permanently adds +{1} Power to this Mod’s first-card bonus each hand."],[51,"Line of Credit",0,"Cash","Spend up to ${8} below zero. Earnings repay your debt first."],[52,"Nest Builder",0,"Cash","Each route permanently raises this Mod’s sell value by ${2}."],[53,"Polishing Cloth",1,"Cash","Each route permanently raises your other Mods’ sell values by ${1}."],[54,"Precious Cargo",1,"Cash","Gain Power equal to the combined sell value of your other Mods."],[55,"Big Game Hunter",0,"Cash","When purchased, earn ${1} per animal with 5★ or more in your deck."],[56,"Pay Raise",0,"Cash","Earn ${1} after each route. Each boss permanently raises the payout by ${2}."],[57,"Toll Booth",0,"Cash","Each route marks a random color from your deck. Earn ${1} on its first play each hand."],[58,"Wanted Poster",0,"Matching animals","Each route marks an animal in your deck. Play two copies in one hand to earn ${4} once that route."],[59,"Mileage Club",0,"Cash","Earn ${1} after each route per different family streak upgraded this run."],[60,"Clearance Sale",0,"Rest Stop","One item at each Rest Stop is {50}% off."],[61,"Goodie Bag",1,"Rest Stop","Each pack you open has a {25}% chance to grant free Training at the next Rest Stop."],[62,"Stargazer",1,"Rest Stop","Streaks Packs are free."],[63,"Carbon Copy",2,"Rest Stop","Leave a Rest Stop to open a free Bronze copy of the last pack you bought there."],[64,"On the House",1,"Rest Stop","Win with ${2} or less before payout to open a free Bronze Training Pack."],[65,"Field Research",1,"Color","Play three animals in a row with rising stars to earn a Bronze Imprint Pack. Once per route."],[66,"Adoption Papers",2,"On the road","Start each route with an extra random animal. It permanently joins your deck with an Imprint rolled at Bronze Pack odds."],[67,"Golden Touch",1,"Imprints","The first 4★ or higher animal without an Imprint you play each route becomes permanently Golden after scoring."],[68,"Imprint Tuner",1,"Imprints","Each time an animal plays, it permanently gains +{2}★ per Imprint it has. Echoes count."],[69,"Collector’s Edition",0,"Imprints","Each animal with an Imprint and at least 4★ plays {1} additional times."],[70,"Recycle Bin",1,"Imprints","When you replace an Imprint, up to {2} random animals with no Imprints permanently gain the one you removed."],[71,"Packed In",0,"Mods","Gain +{2} Power per equipped Mod, including this one."],[72,"Bargain Bin",1,"Mods","Gain +{1} Frenzy per equipped Common Mod."],[73,"Plus One",1,"Mods","Your first Common Mod uses no slot."],[74,"Hitching Post",0,"Mods","Start each route with a temporary Mod if you have an empty slot. It lasts {3} routes. Cycle through Common, Rare, then Legendary."],[75,"Double Vision",2,"Mods","Rest Stops and packs can offer Mods you already own. Compatible effects stack."],[76,"Time Capsule",1,"Mods","Win two routes with this Mod, then sell it for a permanent copy of another random Mod."],[77,"Scrap Yard",1,"Rest Stop","Once per Rest Stop, scrap another Mod. This Mod gains a permanent Power bonus per hand equal to {2} times its sell value."],[78,"Bonfire",1,"Rest Stop","Each Mod you sell permanently adds +{1} Frenzy per hand."],[79,"Loaded Dice",1,"Mods","Multiply your other Mods’ success chances by {2}, up to 100%."],[80,"Spare Parts",1,"Mods","The first time another Mod breaks this run, restore it after the route if you have a free slot."],[81,"Mystery Fuel",0,"On the road","Roll −1 to +4 Frenzy when dealt a hand. Redraws and rearranging keep the same roll."],[82,"Ice Pack",0,"On the road","Start with +{20} Power. Lose 1 after each hand. Break at zero."],[83,"Firecracker",1,"On the road","Gain +{4} Frenzy. After each route, this Mod has a {10}% chance to break."],[85,"Stunt Driver",1,"Small hands","Lose one hand slot. Permanently gain +{2} Power after each hand you play."],[86,"No Brakes",1,"Survival","Start with zero redraws. The threat skips its first advance. Later redraws refill normally."],[87,"Leaky Tank",0,"Redraws","Start each route with +{10} Power. Lose {2} per redraw for that route, down to zero."],[88,"Express Lane",1,"Rest Stop","Leave a Rest Stop without buying anything to give this Mod a permanent +{1} Frenzy per hand."],[89,"Last Stand",1,"Survival","If the threat would reach your current position this turn, each animal plays {1} additional times."],[90,"Double Coupon",1,"Rest Stop","Sell to double the next route reward you win."],[91,"Baton Pass",1,"Matching animals","Your first animal plays {1} additional times if it matches the previous hand’s last animal by color, family or animal."],[93,"Pit Stop Picnic",1,"On the road","Each Supply Drop permanently gives the lowest-star animal in your next hand +{1}★."],[94,"Snowplow",1,"On the road","Turn the first Roadblock each route back into a Supply Drop."],[95,"Airbag",0,"Survival","When a shield breaks, gain +{3} Frenzy next hand."],[96,"Jump Start",1,"On the road","When you activate Nitrous, your first animal this turn plays {2} additional times."],[98,"Tailgater",0,"Survival","End a turn within 5 m of the threat for +{2} Frenzy next hand."],[99,"Overdrive Relay",2,"On the road","Fill {1} Frenzy segment each hand."],[100,"Nine Lives",1,"Survival","Every {9} Cat plays permanently add a {5}★ Panther to your deck. Echoes count."],[105,"Full Overhaul",2,"Mods","Permanently replace all equipped Mods. Commons become Rare with a {20}% chance of Legendary. All others become Legendary. Uses no slot."],[107,"Welded Frame",2,"Growth","On purchase and after each boss win, permanently give every animal in your deck +{1}★. Cannot be sold, scrapped or replaced."],[108,"Double Coat",1,"Imprints","Animals can keep multiple different Imprints. Existing stacks stay permanently."],[109,"Salvage Turbo",1,"Overdrive","Whenever a Mod breaks, permanently add {1} to this Mod’s Overdrive multiplier. Starts at ×1."]];
// Workshop Mod identities and values are shared by the catalog, saves and the wiki.
const positioningRows=[
 [110,'Jumper Cables',2,'Mods','Copy the Mod one slot to the right. Move Mods to change the target.'],
 [111,'Pole Position',2,'Mods','Double the effect of the leftmost Mod. Put another Mod first.'],
 [112,'Sandwich Mount',1,'Overdrive','Between two Common Mods, gain ×{1.5} Overdrive.'],
 [113,'Rear Spoiler',1,'Overdrive','Gain ×{2} Overdrive in the last slot with an empty slot immediately to the left.']
];
const workValues={};
function registerWorkshopMod([key,name,rarity,group,template]){
 const id='work-'+key,values=workValues[key]=[];
 let desc=template.replace(/\{(\d+(?:\.\d+)?)\}/g,(match,n,at)=>{
  const percent=template[at+match.length]==='%';
  const label=template.includes(' additional times')?'Additional plays':percent?'Chance (%)':template[at-1]==='$'?'Gold':template.slice(at+match.length).trim().split(/[ .,]/)[0]||'Amount';
  const val=setting('work.'+key+'.'+values.length,'charms',name,[9,17,30].includes(key)?'Overdrive multiplier':label[0].toUpperCase()+label.slice(1),+n,percent?0:1,percent?100:99);
  values.push(val);return String(val)
 }).replace(/(\d+) additional times/,(_,n)=>additionalTimes(+n));
 if([31,44,81].includes(key)){
  const label={31:'Frenzy per star',44:'Frenzy per trigger',81:'Frenzy per roll step'}[key];
  const gain=frenzyGains[key]=setting('gain.'+key,'charms',name,label,1,0.1,99,0.1);
  if(key===31)desc='Gain +'+gain+' Frenzy per star on your lowest-star benched animal.';
  if(key===44)desc=desc.replace('+1 Frenzy','+'+gain+' Frenzy');
  if(key===81)desc=desc.replace('−1 to +4','−'+gain+' to +'+tenth(4*gain))
 }
 strategies.push({id,work:key,workGroup:group,styleKey:'w'+key,rule:id,0:name,1:desc,rarity,emblem:['star','#4279ae'],cost:prices.charm,n:1})
}
workshopRows.forEach(registerWorkshopMod);
strategies.push({id:'build-signal',styleKey:'signal',rule:'build-signal',0:'Signal Booster',
 1:'Choose from 3 Supply Drops instead of 2.',rarity:1,emblem:['eye','#096566'],cost:prices.charm,n:1});
strategies.push({id:'work-106',styleKey:'w106',rule:'work-106',work:106,workGroup:'Redraws',0:'Regenerative Braking',
  1:'Redrawing adds 1 m to this hand’s Movement for each Power on the discarded card.',rarity:1,emblem:['arrow','#148772'],cost:prices.charm,n:1});
// Append new slots after Signal Booster and Regenerative Braking to preserve existing indices.
workshopRows.push(...positioningRows);
positioningRows.forEach(registerWorkshopMod);
const retiredMods=new Set(["C04","C08","C10","C15","build-venom","work-15","work-20","work-25","work-28","work-33","work-40","work-45","work-86","work-94","work-98"]);
const workKey=k=>'w'+k,workId=k=>strategy(workKey(k)),work=k=>workId(k)!=null;
function copiesOf(k){let n=0;for(const id of modEffects())if(pool[id]?.styleKey===k)n++;return n}
const wc=k=>copiesOf(workKey(k)),wv=(k,j=0)=>workValues[k]?.[j]??1;
const benchTimes=()=>2**wc(35),workStat=k=>growth?.['w'+k]||0;
function putWork(k,n){
 if(!work(k))return;
 const old=workStat(k);
 growth['w'+k]=Math.max(0,storedFrenzyMods.has(k)?tenth(n):n);
 workProgress(k,old,workStat(k))
}
function bankWork(k,n=wv(k)){if(work(k))putWork(k,workStat(k)+n)}
function workChance(k,chance=wv(k)){return Math.min(100,chance*(work(79)&&k!==79?wv(79)**wc(79):1))}
function workRoll(k,chance=wv(k)){
 const success=Math.random()*100<workChance(k,chance);
 if(success)bankWork(48);return success
}
function highStar(c,n=4){return c.base>=n}
// Per-copy values on equipped Mods. Projected bonuses use Power.
// Keep the formulas shared with the hand scorer, including the wiki overrides.
const storedMoveMods=new Set([3,6,41,42,43,45,48,77,85,102,103,104]);
const storedFrenzyMods=new Set([49,50,78,88]);
function modMoveNow(id,s){
 const k=pool[id].work;
 if(storedMoveMods.has(k))return workStat(k);
 switch(k){
  case 39:return s?Math.floor(s.deck.length/wv(k)):null;
  case 54:return charms.reduce((v,j)=>v+sellValue(j),0)-sellValue(id);
  case 71:return charms.length*wv(k);
  case 82:return Math.max(0,wv(k)-workStat(k));

  case 87:return Math.max(0,wv(k)-(s?.spent||0)*wv(k,1));
 }
 return null
}
function modFrenzyNow(k,s){
 if(storedFrenzyMods.has(k))return workStat(k);
 switch(k){
  case 1:return freeSlots()*wv(k);
  case 31:return s?.held?.size?levelBonus(31,Math.min(...[...s.held].map(a=>a.base))*benchTimes()):0;
  case 40:return (s?.mixes||0)*wv(k);
  case 44:return levelBonus(k,Math.floor(workStat(k)/wv(k)));
  case 72:return charms.filter(j=>charmTier(j)===0).length*wv(k);
  case 81:return s?.roll??0;
  case 83:return wv(k)
 }
 return null
}
function liveBonus(id,slot){
 if(!trip||!has(id))return null;
 const item=pool[id],k=item.work,key=item.styleKey;
 if(isPositionMod(id))return positionBonus(slot??charms.indexOf(id));
 const s=(phase==='play'||phase==='busy')?sides?.[0]:null;
 const stat=(mark,what,progress='')=>({mark,label:mark+' '+what,progress});
 const move=(n,where='per hand')=>stat(signed(n),'Power '+where);
 const heat=(n,where='per hand',progress='')=>stat(signed(tenth(n)),'Frenzy '+where,progress);
 const money=(n,where)=>stat('$'+n,where);
 // A route-only stat has no active value while shopping. Never substitute the last route's total.
 const waiting={mark:'',label:'',progress:''};
 if(growthRules[key]){
  const [step,unit]=growthRules[key],level=levelOf(key);
  const name=key==='obsess'&&growth.favoriteName?growth.favoriteName+' · ':'';
  const progress=step>1?name+(growth[key]||0)%step+'/'+step+' '+unit:'';
  if(key==='natural')return stat('×'+trophyFactor(level),'Overdrive on all 3 matches');
  return key==='shelter'?move(level*C.shelter):heat(levelBonus(key,level),'per hand',progress)
 }
 if(key==='habit')return move(C.habit*(s?.spent||0));
 if(key==='herd')return move(C.herd*(s?.targetPlays?.[0]||0),'on next Mammal');
 if(key==='piggy')return heat(levelBonus('piggy',Math.floor(coins/C.piggy)));
 if(key==='invest')return money(Math.floor(coins/C.invest),'at current savings');
 if(key==='lightLoad')return s?heat(C.lightLoad*s.held.size*benchTimes(),'this hand'):waiting;
 if(item.rule===104)return heat(s?gate*item.n:0,'on animal match');
 if(item.rule===105)return s?move(s.redraws*item.n,'on last card'):waiting;
 if(item.rule===112)return move((s?.targetPlays?.[item.target]||0)*item.n,'on next '+targetName(item.target));
 if(!k)return null;
 if(k===106)return s?stat(signed(s.regen||0)+' m','this hand'):null;
 if(k===39&&!s)return waiting;
 const amount=modMoveNow(id,s);
 if(amount!==null)return move(amount);
 if(k===19){
  const count=Math.min(5,s?.familiesSeen?.length||0);
  return s?heat(count>=5?wv(k):0,'per hand',count+'/5 families'):waiting
 }
 if(k===52)return money(sellValue(id),'sell value');
 if(k===55)return stat('+$'+(trip.hunterPaid||0),'on purchase');
 if(k===56)return money(wv(k)+workStat(k),'per route win');
 if(k===59)return money(levels.slice(0,5).filter(Boolean).length*wv(k),'per route win');
 if(k===76)return stat(Math.min(2,workStat(k))+'/2','wins');
 if(k===47)return stat(workStat(47)?workStat(47)+' hands':'Ready',workStat(47)?'to recharge':'');
 if(k===74)return stat(rarities[trip.hitchTier||0],'next');
 if(k===109)return stat('×'+(1+workStat(k)),'Overdrive');
 if(k===100)return stat(workStat(k)+'/'+wv(k),'Cats');
 if((k===31||k===81)&&!s)return waiting;
 const frenzy=modFrenzyNow(k,s);
 if(frenzy!==null)return heat(frenzy,k===31||k===81?'this hand':'per hand',k===44?workStat(k)%wv(k)+'/'+wv(k)+' streak levels':'');
 return null
}
function bonusText(b){
 return b?.label?b.label+(b.progress?' · '+b.progress:''):''
}
