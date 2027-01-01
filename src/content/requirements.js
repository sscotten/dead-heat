// Keys match the wiki and the save file. Never key progression by shop or catalog order.
// Numeric rule IDs are part of balance.json. Append new rules without renumbering old ones.
const unlockRules=new Map([
 [1,{group:'Lifetime',target:75,template:"Play {n} one-star animals.",read:({t})=>t.one}],
 [2,{group:'Lifetime',target:20,template:"Trigger {n} Echoes.",read:({t})=>t.echoes}],
 [3,{group:'Lifetime',target:40,template:"Play {n} Insects.",read:({t})=>t.bugs}],
 [5,{group:'Lifetime',target:60,template:"Play {n} Mammals.",read:({t})=>t.mammals}],
 [6,{group:'Lifetime',target:50,template:"Play {n} hands.",read:({t})=>t.hands}],
 [7,{group:'Lifetime',target:30,template:"Redraw {n} cards.",read:({t})=>t.redraws}],
 [8,{group:'Lifetime',target:1,template:"Reach the Sanctuary {n} times.",read:({t})=>t.victories}],
 [9,{group:'Lifetime',target:100,template:"Spend ${n} across your runs.",read:({t})=>t.spent}],
 [10,{group:'Lifetime',target:3,template:"Hit {n} Roadblocks.",read:({t})=>t.blocks}],
 [11,{group:'Lifetime',target:10,template:"Rescue {n} animals, including Sanctuary arrivals.",read:({t})=>t.saved}],
 [12,{group:'Lifetime',target:150,template:"Play {n} animals.",read:({t})=>t.played}],
 [13,{group:'Lifetime',target:25,template:"Clear {n} routes.",read:({t})=>t.routes}],
 [14,{group:'Lifetime',target:6,template:"Beat {n} bosses.",read:({t})=>t.bosses}],
 [15,{group:'Lifetime',target:20,template:"Collect {n} Supply Drops.",read:({t})=>t.drops}],
 [17,{group:'Combo',target:1,template:"Start a hand with the previous hand’s final animal and color.",read:({h})=>h.carry}],
 [18,{group:'Combo',target:3,template:"Play {n} copies of the same animal in one hand.",read:({h})=>h.copies}],
 [19,{group:'Combo',target:4,template:"Play {n} cards of the same color in one hand.",read:({h})=>h.mono}],
 [20,{group:'Combo',target:1,template:"Play 4 different colors and 4 different families in one hand.",read:({h})=>h.rainbow}],
 [21,{group:'Combo',target:2,template:"Play {n} different animal pairs in one hand.",read:({h})=>h.pairs}],
 [22,{group:'Combo',target:1,template:"Play 3 different animals from one family in one hand.",read:({h})=>h.diverse}],
 [23,{group:'Combo',target:1,template:"Match both color and family on two consecutive links in a hand.",read:({h})=>h.double}],
 [24,{group:'Combo',target:2,template:"Play {n} animals worth at least 5★ in one hand.",read:({h})=>h.giants}],
 [25,{group:'Combo',target:1,template:"Play 1★, 2★, 3★ in order in one hand.",read:({h})=>h.stairs}],
 [26,{group:'Combo',target:1,template:"Play a 4★ or higher animal immediately before a 1★ animal in one hand.",read:({h})=>h.shrink}],
 [27,{group:'Combo',target:3,template:"Play {n} cards with equal stars in one hand.",read:({h})=>h.stars}],
 [28,{group:'Combo',target:2,template:"Play {n} animals with Imprints in one hand.",read:({h})=>h.traitAnimals}],
 [29,{group:'Deck',target:3,template:"Have {n} animals with Imprints in your deck.",read:({d})=>d.traits}],
 [30,{group:'Deck',target:18,template:"Have {n} different animals in your deck.",read:({d})=>d.species}],
 [31,{group:'Deck',target:6,template:"Have {n} copies of one animal in your deck.",read:({d})=>d.copies}],
 [33,{group:'Deck',target:6,template:"Raise a card in your deck to {n}★ or more.",read:({d})=>d.max}],
 [34,{group:'Deck',target:4,template:"Have {n} different Imprints in your deck.",read:({d})=>d.kinds}],
 [35,{group:'Deck',target:3,template:"Have {n} different animals worth 5★ or more in your deck.",read:({d})=>d.giants}],
 [36,{group:'Deck',target:5,template:"Have {n} cards worth 4★ or more in your deck.",read:({d})=>d.big}],
 [37,{group:'Deck',target:1,template:"Have a 4★ or higher animal with an Imprint.",read:({d})=>d.both}],
 [38,{group:'Deck',target:6,template:"Gain {n} streak levels in a run.",read:({d})=>d.levels}],
 [39,{group:'Scoring',target:4,template:"Trigger {n} Echoes in one hand.",read:({h})=>h.echoes}],
 [40,{group:'Scoring',target:2,template:"Trigger {n} Reptile Echoes in one hand.",read:({h})=>h.reptile}],
 [41,{group:'Scoring',target:7,template:"Build a color streak of {n} on one route.",read:({r})=>r.streak?.[0]}],
 [42,{group:'Scoring',target:150,template:"Score {n} m in a single hand.",read:({r})=>r.peak}],
 [43,{group:'Scoring',target:10,template:"Reach ×{n} Frenzy in a single hand.",read:({r})=>r.high}],
 [45,{group:'Victory',target:1,template:"Clear a route playing exactly 3 animals every hand.",read:({v})=>v.threes}],
 [46,{group:'Victory',target:1,template:"Beat a boss with at least 2 empty Mod slots.",read:({v})=>v.space}],
 [47,{group:'Victory',target:1,template:"Beat a boss with a card benched every hand.",read:({v})=>v.bench}],
 [48,{group:'Victory',target:1,template:"Beat a boss with at least $20 before the payout.",read:({v})=>v.rich}],
 [49,{group:'Victory',target:1,template:"Beat a boss with 3 or more Mods, all Common.",read:({v})=>v.common}],
 [50,{group:'Victory',target:1,template:"Reach the Sanctuary with at least 2 Legendary Mods equipped.",read:({v})=>v.legend}],
 [51,{group:'Victory',target:1,template:"Clear a route playing at most 2 animals per hand.",read:({v})=>v.small}],
 [52,{group:'Victory',target:1,template:"Beat a boss without redrawing on that route.",read:({v})=>v.clean}],
 [53,{group:'Collection',target:3,template:"Reach the Sanctuary with {n} different vehicles.",read:({t})=>t.rides}],
 [54,{group:'Collection',target:40,template:"Discover {n} different Mods.",read:({t})=>t.mods}],
 [56,{group:'Collection',target:6,template:"Equip {n} different Nitrous powers across your runs.",read:({t})=>t.skills}],
 [57,{group:'Secret',target:1,template:"Play Duck, Duck, Goose in order on one route, even across hands.",read:({h})=>h.honk,hint:"Two quacks, then a honk. Keep them together."}],
 [58,{group:'Secret',target:1,template:"Finish a route with a single-card hand.",read:({v})=>v.solo,hint:"Let just one passenger cross the line."}],
 [59,{group:'Secret',target:1,template:"Play two different animal pairs in A-A-B-B order in one hand.",read:({h})=>h.date,hint:"Two couples. Seat each pair together."}],
 [60,{group:'Secret',target:1,template:"Alternate two colors for 6 cards in a row on one route.",read:({h})=>h.zebra,hint:"Stripe the road in two colors for six cards."}],
 [61,{group:'Secret',target:1,template:"Play 3★, 1★, 3★ in order in one hand.",read:({h})=>h.middle,hint:"Seat a single star between two trios."}],
 [62,{group:'Secret',target:1,template:"Beat a boss with exactly $0 before the payout.",read:({v})=>v.broke,hint:"Beat the boss with an empty wallet."}],
 [63,{group:'Secret',target:1,template:"Play 3 cards of the same color with strictly rising stars in a row in one hand.",read:({h})=>h.study,hint:"One color. Three animals. Keep aiming higher."}],
 [64,{group:'Secret',target:1,template:"Play 9 Cats in a single run.",read:({r})=>r.catsPlayed>=9,hint:"How many lives does a Cat have?"}],
 [65,{group:'Lifetime',target:20,template:"Activate Nitrous {n} times.",read:({t})=>t.ults}],
 [66,{group:'Lifetime',target:6,template:"Buy {n} packs at Rest Stops.",read:({t})=>t.packs}],
 [67,{group:'Collection',target:8,template:"Choose {n} different Perks.",read:({t})=>t.perks}],
 // 68 stays reserved for the vehicle chain, even when more goals are added.
 [69,{group:'Combo',target:3,template:"Play 3 or more 1★ animals together {n} times in one run.",read:({r})=>r.styles?.tiny}],
 [70,{group:'Combo',target:4,template:"Play 2 or more redraw replacements together {n} times in one run.",read:({r})=>r.styles?.redrawn}],
 [71,{group:'Combo',target:3,template:"Play animals with {n} different Imprints in one hand.",read:({h})=>h.traitKinds}],
 [72,{group:'Rest Stop',target:5,template:"Pay to reroll the shop {n} times in one run.",read:({r})=>r.paidRerolls}],
 [73,{group:'Combo',target:3,template:"Match the previous hand’s last animal and color with your first card {n} times in one run.",read:({r})=>r.styles?.carry}],
 [74,{group:'Combo',target:2,template:"Play two different animal pairs in one hand {n} times in one run.",read:({r})=>r.styles?.pairs}],
 [75,{group:'Combo',target:4,template:"Play 3 different animals from one family together {n} times in one run.",read:({r})=>r.styles?.diverse}],
 [76,{group:'Combo',target:6,template:"Play 1★, 2★, 3★ in a row in one hand {n} times in one run.",read:({r})=>r.styles?.stairs}],
 [77,{group:'Combo',target:4,template:"Follow a 4★ or higher animal with a 1★ in the same hand {n} times in one run.",read:({r})=>r.styles?.shrink}],
 [78,{group:'Scoring',target:8,template:"Trigger at least 3 Echoes in a hand {n} times in one run.",read:({r})=>r.styles?.echo}],
 [79,{group:'Combo',target:4,template:"Start {n} routes in one run with a 4★ or higher animal.",read:({r})=>r.styles?.first}],
 [80,{group:'Victory',target:3,template:"Beat {n} bosses in one run without redrawing on those boss routes.",read:({r})=>r.styles?.clean}],
 [81,{group:'Combo',target:24,template:"Play the same animal {n} times in one run.",read:({r})=>r.styles?.favorite}],
 [82,{group:'Victory',target:1,template:"Beat a boss with no Mods equipped.",read:({v})=>v.empty}],
 [83,{group:'Secret',target:1,template:"Play only 3★, 1★, 3★ in that order in one hand.",read:({h})=>h.onlyMiddle,hint:"A single star between two trios. Leave every other seat empty."}],
 [84,{group:'Deck',target:3,template:"Upgrade {n} different family streaks in one run.",read:({d})=>d.families}],
 [85,{group:'Scoring',target:4,template:"Fill the Frenzy bar {n} times on one route.",read:({h})=>h.fills}],
 [86,{group:'Deck',target:5,template:"Gain {n} streak levels on a single streak in one run.",read:({d})=>d.focus}],
 [87,{group:'Combo',target:1,template:"Beat a boss with a 4★ or higher animal with an Imprint in your final hand.",read:({v})=>v.both}],
 [88,{group:'Deck',target:3,template:"Have at least 6 copies each of {n} different animals in your deck.",read:({d})=>d.lineages}],
 [89,{group:'Combo',target:4,template:"Play {n} different families with the same star value in one hand.",read:({h})=>h.starFamilies}],
 [90,{group:'Combo',target:3,template:"Play the same animal in {n} different colors in one hand.",read:({h})=>h.rainbowCopies}],
 [91,{group:'Combo',target:4,template:"Play {n} different animals of one color in a hand.",read:({h})=>h.monoAnimals}],
 [92,{group:'Scoring',target:12,template:"Reach ×{n} Frenzy playing only 1 or 2 animals in a hand.",read:({h})=>h.shortHeat}],
 [93,{group:'Secret',target:1,template:"Play 3 cards of one color in rising star order in two hands in one run.",read:({r})=>r.styles?.study>=2,hint:"One color and three rising stars. Do it in two hands in one run."}]
]);
const defaultRequirements=new Map([
 ["parts.double",[65,35]],
 ["parts.vip",[14,8]],
 ["parts.market",[9,335]],
 ["parts.showroom",[54,16]],
 ["parts.fast",[86,5]],
 ["parts.supply",[15,65]],
 ["ultimates.Hitchhiker",[12,280]],
 ["ultimates.Encore",[2,110]],
 ["ultimates.Supernova",[42,25000]],
 ["ultimates.Echo Storm",[39,7]],
 ["ultimates.Time Machine",[73,3]],
 ["ultimates.Overload",[92,12]],
 ["ultimates.Hijack",[10,9]],
 ["ultimates.Rising Star",[33,9]],
 ["charms.C01",[1,95]],
 ["charms.C10",[2,28]],
 ["charms.C14",[3,85]],
 ["charms.frenzy-1",[2,275]],
 ["charms.build-herd",[5,140]],
 ["charms.build-colony",[69,3]],
 ["charms.build-chance",[70,4]],
 ["charms.build-natural",[8,1]],
 ["charms.work-3",[72,5]],
 ["charms.work-8",[10,5]],
 ["charms.work-37",[11,165]],
 ["charms.work-40",[7,95]],
 ["charms.work-59",[84,3]],
 ["charms.work-76",[14,15]],
 ["charms.work-93",[15,175]],
 ["charms.work-94",[10,24]],
 ["charms.work-20",[17,1]],
 ["charms.frenzy-2",[90,3]],
 ["charms.frenzy-3",[91,4]],
 ["charms.build-ecosystem",[20,1]],
 ["charms.work-9",[74,2]],
 ["charms.work-13",[75,4]],
 ["charms.work-16",[23,1]],
 ["charms.work-23",[24,3]],
 ["charms.work-24",[76,6]],
 ["charms.work-27",[77,4]],
 ["charms.work-36",[89,4]],
 ["charms.work-68",[28,3]],
 ["charms.build-team",[71,3]],
 ["charms.build-collector",[30,18]],
 ["charms.build-obsess",[31,9]],
 ["charms.build-selection",[81,24]],
 ["charms.work-28",[33,13]],
 ["charms.work-50",[34,7]],
 ["charms.work-55",[35,5]],
 ["charms.work-67",[36,10]],
 ["charms.work-69",[87,1]],
 ["charms.work-62",[38,16]],
 ["charms.C05",[78,8]],
 ["charms.C12",[40,4]],
 ["charms.build-roller",[41,7]],
 ["charms.work-47",[79,4]],
 ["charms.work-83",[43,40]],
 ["charms.work-99",[85,4]],
 ["charms.build-duo",[45,1]],
 ["charms.work-1",[82,1]],
 ["charms.work-35",[47,1]],
 ["charms.work-54",[48,1]],
 ["charms.work-72",[49,1]],
 ["charms.work-75",[50,1]],
 ["charms.work-85",[51,1]],
 ["charms.work-86",[80,3]],
 ["charms.work-5",[53,3]],
 ["charms.work-63",[66,48]],
 ["charms.work-73",[54,27]],
 ["charms.work-91",[56,6]],
 ["charms.build-honk",[57,1]],
 ["charms.work-2",[58,1]],
 ["charms.work-10",[59,1]],
 ["charms.work-17",[60,1]],
 ["charms.work-26",[83,1]],
 ["charms.work-64",[62,1]],
 ["charms.work-65",[93,1]],
 ["charms.work-100",[64,1]]
]);
// Reserved vehicle-only setting. The first enabled ride in the picker starts unlocked.
const followGarage=68;
function linkGarage(){
 let prev=null;
 for(const id of garageOrder){
  const ride=stable.find(v=>v.id===id),e=progressByItem.get(ride),f=balanceFields.get('lock.'+e.code);
  if(lockedContent.has(ride))continue;
  if(balanceFields.get(f.goalKey).value===followGarage){
   e.rule=prev?{previous:prev.id,goal:'Beat Difficulty 1 with '+prev.name+'.',group:'Vehicle',target:1}:null;
   f.goalText=e.rule?.goal||''
  }
  prev=ride
 }
}
const modGoals=new Map(),progressByKey=new Map(),progressByItem=new Map();
function goalSentence(template,n){
 const text=template.replace('{n}',n);
 if(n!==1||!template.includes('{n}'))return text;
 return text.replace('1 different families','1 family').replace('1 times','once').replace('1 different vehicles','1 vehicle').replace('1 different Mods','1 Mod').replace('1 different Nitrous powers','1 Nitrous power').replace('1 different Perks','1 Perk').replace('1 animals with Imprints','1 animal with an Imprint').replace('1 different animal pairs','1 animal pair').replace('1 different Imprints','1 Imprint').replace('1 copies of the same animal','1 copy of an animal').replace('1 different animals','1 animal').replace(/\b1 (Reptile Echoes|Echoes|Insects|Mammals|hands|cards|Roadblocks|routes|bosses|Supply Drops|packs|streak levels|one-star animals|animals|different vehicles|different Mods|different Nitrous powers|different Perks|copies)\b/,(_,word)=>'1 '+(word==='copies'?'copy':word==='bosses'?'boss':word.endsWith('Echoes')?word.slice(0,-2):word.replace(/s$/,'')))
}
function defineRequirement(f,key,item){
 const code=f.cat+'.'+key,base=f.cat==='buses'?[followGarage,1]:defaultRequirements.get(code)||[0,5],mode='goal.'+code,targetKey='target.'+code;
 const choice=setting(mode,f.cat,f.entry,'Unlock requirement',base[0],0,Math.max(...unlockRules.keys()));
 const n=setting(targetKey,f.cat,f.entry,'Goal amount',base[1],1,1000000);
 for(const id of [mode,targetKey])balanceFields.get(id).progression=true;
 const task=unlockRules.get(choice),rule=task?{...task,choice,target:task.template.includes('{n}')?n:1,goal:goalSentence(task.template,n)}:null;
 const entry={code,cat:f.cat,key,item,name:f.entry,rule};
 f.goalKey=mode;f.targetKey=targetKey;f.goalText=rule?.goal||'';
 progressByKey.set(code,entry);progressByItem.set(item,entry);
 if(f.cat==='charms'&&rule)modGoals.set(key,rule)
}
function contentEarned(e){
 if(!e?.rule)return true;
 if(e.cat==='charms')return modUnlocked(e.key);
 if(career.earnedItems?.[e.code])return true;
 if(e.cat==='buses')return !!career.clears[e.key]||stable[career.active?.info.ride]?.id===e.key;
 return !!career.found?.[(e.cat==='parts'?'p':'u')+e.key]
}
function progressionAvailable(item){
 const e=progressByItem.get(item);
 if(!e||e.cat==='charms')return true;
 return contentEarned(e)&&!trip?.otherRewards?.includes(e.code)
}
function awardRunItem(e,reward){
 (career.earnedItems??={})[e.code]=true;
 if(reward)(reward.otherRewards??=[]).push(e.code)
}
// Reuse completed runs so restores and cloud merges never need a second counter.
// A beaten boss followed by a defeat means Region 2 or later, even in older saves.
function creditGarageLosses(report=null){
 if(practice||report&&(report.outcome!=='Caught'||report.lap))return;
 const attempts=new Map();
 for(const run of career.log){
  if(run.outcome!=='Caught'||run.lap||run.sanctuaryReached||report&&run.ride!==report.ride)continue;
  const id=stable[run.ride]?.id;
  if(!id||career.clears[id]||attempts.get(id)?.size>=3)continue;
  if(!run.races?.some(r=>r.boss&&r.won))continue;
  if(!attempts.has(id))attempts.set(id,new Set());
  attempts.get(id).add(run.start??run.at)
 }
 if(!attempts.size)return;
 for(const e of progressByKey.values()){
  if(e.cat!=='buses'||attempts.get(e.rule?.previous)?.size!==3)continue;
  if(!lockedContent.has(e.item)&&!contentEarned(e))awardRunItem(e,report)
 }
}
