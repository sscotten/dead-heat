function installGuide({deck,trinkets,sites,chiefs}){
 cards=deck;
 for(const c of cards)if(c.species.startsWith('art:')){
  const slot=animals[c.animal].name;
  c.rank=c.base;
  c.packTier=optionalTier('animals',slot,c.name,c.shop?'Auto':'Starter only',rarities,'Pack rarity');
  c.base=setting('stars.'+slot,'animals',c.name,'Stars · all four colors',c.base,1,99);
 }
 for(const c of cards)for(const key of ['text','summary','bonus'])if(c[key])c[key]=c[key].replaceAll('this type','this family');
 // Reuse slots so sorting or removing a custom row cannot change an equipped
 // charm, a featured item on the map, or a roadblock already placed on the map.
 const byCharm=new Map(pool.map(t=>[t.id,t]));
 for(const t of pool)t.available=false;
 trinkets.concat(frenzyCharms,strategies).forEach((t,i)=>{
 t={...t,rarity:fixedTier('charms',t.id,t[0],t.rarity??0)};
 if(i<defaults[1].length||t.emblem){
  // Zero means the price follows rarity. Explicit prices survive tier changes.
  const costKey='cost.'+t.id;
  const customPrice=setting(costKey,'charms',t[0],'Price ($)',0,0,999);
  Object.assign(balanceFields.get(costKey),{tierPrices:charmPrices,tierKey:'rarity.charms.'+t.id});
  t={...t,cost:customPrice||charmPrices[t.rarity]};
  const spec=signatures[t.rule-100];
  if(spec&&spec[1]!=null){
   t.n=setting('power.'+t.id,'charms',t[0],({100:'Stars',101:'Additional plays',102:'Overdrive multiplier',103:'Slow stacks per color',104:'Frenzy per stop',105:'Power per redraw',108:'Overdrive multiplier',109:'Pushback units (2% each)',110:'Additional plays',112:'Power per match',113:'Additional plays',114:'Slow stacks per match'})[t.rule]||'Power',t.n,1,15);
   t[1]=signatureText(spec[0],t.n,t.target)
  }
 }
 t.overdrive=overdriveMod(t);
 let slot=i<defaults[1].length?pool[i]:byCharm.get(t.id);
 if(!slot){slot=[];pool.push(slot)}
 const [icon,bg]=t.emblem||charmArt[t.art??t.rule];
 Object.assign(slot,{art:null,rarity:0},t,{2:icon,3:bg,available:!retiredMods.has(t.id)})
 });
 for(const [id,f] of balanceFields)if(f.cat==='charms'&&[...retiredMods].some(key=>id.endsWith('.'+key)||key.startsWith('work-')&&id.startsWith('work.'+key.slice(5)+'.')||key==='build-venom'&&id==='charm.venom'))balanceFields.delete(id);
 const bySite=new Map([...starterSites,...wildSites].filter(site=>site.id).map(site=>[site.id,site]));
 starterSites.length=wildSites.length=0;
 sites.forEach((site,i)=>{
 const slot=allSites[i]||bySite.get(site.id)||{};
 const {art,hue,action}=siteRules[site.rule];
 Object.assign(slot,site,{art,hue,action});
 if([0,3,5,6,7,8,11,12,13,14,15,21,22].includes(site.rule)){
  const label=[0,10].includes(site.rule)?'Pushback units (2% each)':'Bonus Power';
  slot.n=setting('drop.'+site.id,'drops',site.rule===22?'Trail Mix':site.name,label,site.n,1,99);
  if(site.rule===21)slot.desc=site.desc.replace(/\d+/,slot.n)
 }
 if(site.source==='Starter')starterSites.push(slot);
 if(site.source==='Free shop pick')wildSites.push(slot)
 });
 wildSites.push(howlPass,honey,harbor,trap,...Object.values(bossSites),fogBank,trailFeast,wildRhythm,...serviceStops,...extraDrops);
 chiefs.forEach((b,i)=>Object.assign(bosses[i],b)); applyWeather();configureThreats();
 bosses.forEach(b=>b.site=bossSites[b.key]);applyRouteSites();configureAccess()
}
function paintDescription(s){
 const list=cards.filter(c=>c.s===s);
 return list.every(c=>c.bonus===list[0].bonus)?list[0]?.bonus||'No cards.':'Color bonuses vary by card.'
}

// Replace future offers you already own without changing the rest of the route.
function refreshFeatures(){
 for(const map of stages.slice(stage)){
 const rooms=map.rows.flat().filter(r=>!r.boss&&!map.path.includes(r));
 const free=shuffle(unlockedModIds().filter(n=>!has(n)&&!rooms.some(r=>r.featured===n)));
 for(const r of rooms)if(has(r.featured)||!pool[r.featured]?.available||!availableItem(pool[r.featured])||!modAvailable(r.featured))r.featured=free.pop()??null
 }
}
// Submenus reuse the choices drawn for the purchased edit.
