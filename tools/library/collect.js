// Evaluated by the build browser after the game has initialized its built-in catalog.
(()=>{
 const art=str=>{const tmp=document.createElement('div');tmp.innerHTML=str;return tmp.querySelector('svg')?.outerHTML||''};
 const clean=s=>{const el=document.createElement('span');el.innerHTML=s;return el.textContent.trim().replace(/\s+/g,' ')};
 const byStage=f=>{const save=stage,variants=courses.map((_,s)=>{stage=s;return clean(f(s))});stage=save;return variants};
 const icon=a=>svg('0 0 16 16',a);
 const a=speciesList(cards.slice().sort(byFamily)).map(c=>{
  const variants=cards.filter(d=>d.species===c.species).sort((a,b)=>a.s-b.s);
  
  return {name:c.name,group:typeName(c.type),stars:c.base,rank:c.rank,rarity:rarities[c.packTier]??null,cost:c.cost,art:icon(portrait(c.animal)),shop:!!c.shop,faces:variants.map(d=>({color:names[d.s],stars:d.base,name:d.name,cost:d.cost,shop:!!d.shop,desc:isBasic(d)?'':d.text+' '+d.bonus,svg:art(face(d)),ink:colors[d.s]}))}
 });
 const charmsBody=document.createElement('div');charmsBody.innerHTML=catalogCharms(true);
 const cm=charmIds().map(i=>({offer:modOfferText(i)||undefined,unlock:modGoals.get(pool[i].id)?.goal||'',name:pool[i][0],overdrive:pool[i].overdrive||undefined,rarity:rarities[charmTier(i)],art:art(tile(i)),desc:charmInfo(i),group:[...charmsBody.querySelectorAll('[data-style-group]')].find(e=>e.querySelector('.charmCopy span').textContent===pool[i][0])?.dataset.styleGroup||'Other',cost:pool[i].cost}));
 const roster=[...routeRoster.slice().sort((a,b)=>a.hazard-b.hazard),...bossPool].map((b,i)=>{
  const boss=bossPool.includes(b);
  const rules=byStage(s=>boss?bossEffect(b,s):hazardText(b,s));
  return {bounty:routeBounties.get(b.name)||0,name:b.name,art:storm(b.hazard),index:i+1,boss,region:(boss?openingBosses.includes(b.key):!!b.speed)?'Pine Valley':'Ash City and Caldera',group:promotedChiefs.includes(b)?b.block?'Roadblocks':'Every hand':(boss||formerChiefs.includes(b))?(b.key==='heads'?'Every hand':chargedBosses[b.key]?'Every third turn':'Rotating rule'):b.hazard>=62?'Villains':rivals.includes(b)?threatGroups.at(-1):threatGroups[Math.floor(threatAdditions.indexOf(b)/6)]||'Other',block:b.block,desc:rules[0],rules,ink:threats[b.hazard][1],key:b.key}
 });
 // The endless pursuer has no campaign region, unlock or prize.
 roster.push({name:entropyThreat.name,art:storm(entropyHazard),index:roster.length+1,boss:true,endless:true,
  region:'Region 4 onward',group:'Endless',desc:entropyThreat.effect||threats[entropyHazard][2],ink:threats[entropyHazard][1],key:entropyThreat.key});
 const drops=[...starterSites,...wildSites].map(d=>({name:d.name,scene:d.art,hue:d.hue,rarity:rarities[d.rarity],desc:[0,10].includes(d.rule)?'Push the threat back by about '+(d.n*2)+'% of the route.':d.desc,rule:d.rule}));
 const jobs=modTypes.map(k=>{const o=editOffer(k,editTiers[k]??0);return {name:o.name,rarity:rarities[editTiers[k]]??null,art:art(editArt(o)),desc:o.desc,rules:[0,1,2].map(n=>editOffer(k,n).desc)}});
 // Frame the same pixel emblems used in the boss reward picker.
 const parts=Object.entries(rideParts).map(([key,[name,desc,mark,ink]])=>{
  const emblem='<path fill="#0a1528" d="M7 0H25V3H29V7H32V25H29V29H25V32H7V29H3V25H0V7H3V3H7Z"/>'+
   '<path fill="'+ink+'" d="M8 2H24V5H27V8H30V24H27V27H24V30H8V27H5V24H2V8H5V5H8Z"/>'+
   '<path fill="#22374e" d="M9 4H23V7H25V9H28V23H25V25H23V28H9V25H7V23H4V9H7V7H9Z"/>'+
   '<path fill="#13233a" d="M4 19L28 10V23H25V25H23V28H9V25H7V23H4Z"/>'+
   '<g color="'+ink+'">'+fieldIcon(mark).replace('<svg ','<svg x="8" y="8" width="16" height="16" ')+'</g>';
  return {key,name,desc,ink,group:perkPool(key),art:svg('0 0 32 32',emblem,'shape-rendering="crispEdges"')}
 });
 const buses=garageOrder.map(id=>stable.find(s=>s.id===id)).map(s=>({name:s.name,desc:s.desc,ink:s.coat[0],art:bus(s.coat)}));

 const nitrous=ultimates.map(x=>({name:x.name,overdrive:x.name==='Overload'?skillValues.Overload:undefined,desc:x.desc,rules:byStage(()=>x.desc),rarity:rarities[x.rarity],art:art(powerIcon(x,3)),duration:x.duration}));
 return {animals:a,charms:cm,ultimates:nitrous,buses,parts,disasters:roster.filter(r=>!r.boss),bosses:roster.filter(r=>r.boss),drops,edits:jobs,enhancements:enhancements.map(t=>({name:t.name,desc:t.desc,ink:t.ink,short:t.short,rarity:rarities[t.rarity],})),
 // Some pack slots are retired. Keep the game’s original IDs for prices and links.
 packs:packs.flatMap((pack,i)=>pack?[{kind:i,name:pack[0]+' Pack',grade:packGrades[i],desc:pack[1],art:foil(i,packGrades[i]??0),ink:pack[2],tiers:grades.map((g,j)=>foil(i,j))}]:[]),
 streaks:streakNames.map((name,i)=>({name,rarity:rarities[upgradeTiers[i]]??null,group:i<families.length?'Family':i===chorusSlot?'Animal':'Color',desc:upgradeText(i,1),art:art(powerIcon(upgrade(i,(upgradeTiers[i]??0)+1),4))})),
 rewards:routeRewardIds.map(i=>({kind:i,name:edits[i],art:atlasIcon(i),pack:rewardPack(i)})),
 meta:{unlockRules:[...unlockRules].map(([id,{target,template,group}])=>({id,target,template,group})),fields:[...balanceFields.values()],headStartPercent,openingRedraws,turnRedraws,handSize,starterCount:starterDeck().length,minDeck,tuning,visibleGates,courseSegments,logo:px('BACKSEAT BUDDIES',true),country:country(),night:country(true),sky:[0,1,2].map(skyline),ink:light,colors:names,rarities,grades,odds,courses,charmLimit,prices,frenzyStep,coin,families:families.map((_,i)=>typeName(i)),familyArt:familyArt.map(icon)}}
})()
