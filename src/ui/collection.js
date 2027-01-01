function catalogCharms(full=false){
 const groups=[
  ['Color',['blue','red','green','orange','paint','mono']],
  ['Family',['herd','wings','venom','shoal','hive']],
  ['Matching animals',['ark','copy','selection']],
  ['Stars',['small','colony','tiny','heavy','apex','chain']],
  ['Diversity',['rainbow','bio','ecosystem']],
  ['Redraws',['chance','slot','desperate','habit']],
  ['Cash',['piggy','bounty','invest']],
  ['Growth',Object.keys(growthRules)],
  ['Imprints',['team']],
  ['On the road',['shine','supply','signal','peek']],
  ['Small hands',['patience','lightLoad','shotgun','duo']],
  ['Survival',['spare']]
 ];
 const tags=['Family','Matching animals','Cash','Diversity','Matching animals','Redraws','Family','Diversity','Stars','Matching animals','Redraws','Family','Family','Family','Family','Family','Matching animals','Matching animals','Color'];
 for(const [,,,name] of workshopRows)if(!groups.some(g=>g[0]===name))groups.push([name,[]]);
 const group=id=>pool[id].workGroup??(pool[id].styleKey?groups.find(g=>g[1].includes(pool[id].styleKey))?.[0]:tags[pool[id].rule-100]);
 const ids=charmIds();
 const choices=['All',...groups.map(g=>g[0]),...ids.some(id=>!group(id))?['Other']:[]];
 const renderKnown=i=> '<div data-style-group="'+(group(i)||'Other')+'" class="charm well jewelOffer tier'+charmTier(i)+'">'+tile(i)+'<div class="charmCost '+(has(i)?'mint':'gold')+'">'+(has(i)?'Equipped':'$'+(pool[i].cost+shopTax()))+'</div></div>';
 ids.sort((a,b)=>customFirst(pool[a],pool[b]));
 if(full)return ids.map(renderKnown).join('');
 return {ids,group,choices}
}
function vehicleEntry(id){
 const v=stable.find(x=>x.id===id),key='buses.'+id,best=maxGear(v);
 const locked=!availableItem(v),current=trip?.ride===stable.indexOf(v);
 const label=locked?(lockedContent.has(v)?'Disabled':goalStatus(v,true)==='Available next run'?'Next run':'Locked'):
  current?'In use':best?'Won · '+best:'Available';
 return {key,name:v.name,state:locked?'locked':'available',label,art:()=>bus(v.coat),
  text:()=>{
   const goal=goalStatus(v),status=goal|| (best?'Highest difficulty beaten · '+best:current?'Driving this run':'Ready to drive');
   return '<p>'+tripText(v.desc)+'</p><div class="sfGoal">'+(locked?starLock:fieldIcon(best?'star':'perk_showroom'))+'<span>'+tripText(status)+'</span></div>'
  }}
}
function catalogTraining(key){
 const tier=editTiers[key],o=editOffer(key,tier??0);
 const variants=tier==null?[0,1,2]:[tier];
 return {name:o.name,art:()=>editArt(o),text:()=>'<b>Training Pack</b><div class="sfTraining">'+variants.map(i=>'<div><strong style="color:'+tints[i]+'">'+rarities[i]+'</strong><span>'+tripText(editOffer(key,i).desc)+'</span></div>').join('')+'</div>'}
}
function catalogStreak(name,t){
 const n=trip?levels[t]:0,animal=t===chorusSlot;
 const effect=animal?'Your first animal match each hand gains +'+streakPower[t]+' Frenzy per upgrade.':
  'Each '+(t<families.length?typeName(t):name)+' match gains +'+streakPower[t]+' Power per upgrade.';
 return {name,label:trip?'Lv '+(1+n):animal?'Animal':t<families.length?'Family':'Color',art:()=>powerIcon(upgrade(t,1),4),
  text:()=>'<p>'+tripText(effect)+'</p>'+(n?'<b>Now '+tripText(upgradeText(t,n))+'</b>':'')+'<small>Streak upgrades are permanent for this run.</small>'}
}
function catalogRoad(o){
 const road=roadSets.get(threats[o.hazard][0]);
 return road?'<b>'+tripText(road.title)+'</b>':''
}
// Starfall uses the same card records, unlock rules and artwork as a run.
const starLock=svg('0 0 12 14','<path fill="#e0d6ff" fill-rule="evenodd" d="M2 6V2H4V0H8V2H10V6H12V14H0V6ZM4 6H8V2H4ZM5 9V12H7V9Z"/>');
const starArrow='<svg aria-hidden="true" class="arrow" viewBox="0 0 12 20"><path fill="currentColor" d="M0 0H4V3H7V6H10V8H12V12H10V14H7V17H4V20H0V16H3V13H6V7H3V4H0Z"/></svg>';
// A Menu button returns to the lobby. Back returns to the immediate parent.
function menuReturn(id,home=false,extra='',label=home?'Menu':'Back'){
 return '<button type="button" class="key menuReturn '+extra+'"'+(id?' id="'+id+'"':'')+(home?' aria-label="Main menu"':'')+'>'+starArrow+label+'</button>'
}
function menuHeader(id,title,home=false,extra='',end='',label){
 return '<header class="tripHead menuHead">'+menuReturn(id,home,extra,label)+'<h2>'+px(title,true)+'</h2>'+end+'</header>'
}
function starAnimal(n){return svg('0 0 16 16',portrait(n))}
function lobbyArt(){return '<div class="hero"><div class="night"></div>'+logoArt()+'<div class="crew">'+[30,19,1].map(starAnimal).join('')+'</div></div>'}
function starLobby(a){
 const nav=(id,key,name)=>'<button id="'+id+'">'+fieldIcon(key)+name+starArrow+'</button>';
 const resume=a?'<button id="continueTrip" class="start"><span>'+px('CONTINUE',true)+'<small>'+tripText(stable[a.ride].name)+' · '+endlessTitle(a)+' '+difficultyBadge(a.gear,true)+'</small></span>'+starArrow+'</button>':'';
 return '<div class="starfall port"><section class="wrap lobby '+(a?'saved':'')+'">'+lobbyArt()+''+
 '<div class="controls"><div class="motif"><i></i>'+familyMark(0)+'<i></i></div>'+resume+
 '<button id="goGarage" class="start">'+px('NEW RUN',true)+starArrow+'</button>'+
 '<div class="choices">'+nav('portCatalog','card','Collection')+nav('visitHome','run','Sanctuary')+nav('milestones','star','Progress')+nav('tripHistory','log','Run history')+'</div>'+
 '<div class="low"><button id="portSettings">'+fieldIcon('settings')+'Settings</button><button id="quitGame">'+powerSwitch()+'Quit Game</button></div>'+
 '<div id="resumeError" role="status">'+tripText(storageIssue)+'</div><span id="offlineState" role="status"></span></div></section></div>'
}
// Persist only real discoveries, independent of sorting, filters and the color variant.
// Reading a Mod covers its full effect. Older saves can have a read level of 2.
function catalogMilestones(){
 const marks={},pending=trip||career.active?.info,seen=career.found||{};
 for(const e of progressByKey.values()){
  if(lockedContent.has(e.item))continue;
  if(e.cat==='buses'){
   if(career.earnedItems?.[e.code]&&!pending?.otherRewards?.includes(e.code))marks[e.code]=1;
   continue
  }
  if(e.cat==='charms'){
   if(modKnown(e.key)||(career.earnedMods?.[e.key]&&!pending?.modRewards?.includes(e.key)))marks[e.code]=1
  }else if(!pending?.otherRewards?.includes(e.code)&&(career.earnedItems?.[e.code]||seen[(e.cat==='parts'?'p':'u')+e.key]))marks[e.code]=1
 }
 const rescued=new Set(refuge.residents.map(r=>r.species));
 for(const c of cards)if(rescued.has(c.species))marks['animals.'+c.species]=1;
 return marks
}
function unreadCatalog(){
 const marks=catalogMilestones();
 return new Map(Object.entries(marks).filter(([key,value])=>value>(career.catalogRead?.[key]||0)))
}
function newDot(el,flag){
 if(!el)return;
 const dot=el.querySelector(':scope > .newDot');
 if(flag&&!dot)el.insertAdjacentHTML('beforeend','<i class="newDot" role="img" aria-label="New"></i>');
 else if(!flag)dot?.remove()
}
function catalogAlerts(hasNew=unreadCatalog().size>0){
 newDot($('#portCatalog'),hasNew);newDot($('#allCards'),hasNew);newDot($('[data-menu="allCards"]'),hasNew)
}
function starMods(){
 const {ids,group,choices}=catalogCharms(false);
 return {choices,entries:ids.map(i=>{
  const mod=pool[i],id=mod.id,state=modBookState(i),goal=modGoals.get(id),tier=charmTier(i);
  const locked=state==='locked',identified=state==='used'||state==='unused';
  const tag=group(i)||'Other',track=locked&&goal.target>1&&!goal.hint;
  const count=track?Math.min(goal.target,career.goalBest?.[goal.choice]||0):0;
  const note=locked?goal.hint||goal.goal:state==='disabled'?'Disabled in settings.':'Revealed at the end of this run.';
  return {key:'charms.'+id,name:identified?mod[0]:locked?tag:tag+' Mod',tag,state,mask:identified?'':locked?starLock:'?',label:rarities[tier],art:()=>tileArt(i),progress:track?count/goal.target:0,
   text:()=>identified?'<b>'+tag+' · '+(has(i)?'Equipped':'$'+(mod.cost+shopTax()))+'</b><p>'+(modFactor(i)?odTag(modFactor(i))+' ':'')+heatText(modDescription(i))+'</p>'+starModStatus(i)+(modOfferText(i)?'<p><b>Offer requirement</b><br>'+tripText(modOfferText(i))+'</p>':''):
   '<b>'+(locked?goal.group:tag)+' · '+(locked?'Locked':state==='disabled'?'Disabled':'Unlocked')+'</b><p>'+tripText(note)+'</p>'+(track?'<progress value="'+count+'" max="'+goal.target+'"></progress> '+count+' / '+goal.target:'')}
 }).sort((a,b)=>b.progress-a.progress)}
}
function starModStatus(i){
 const bonus=liveBonus(i);
 return bonus?'<small>'+tripText(bonus.label)+(bonus.progress?' · '+tripText(bonus.progress):'')+'</small>':''
}
function starProgress(cat){
 const perk=cat==='parts';
 return [...progressByKey.values()].filter(e=>e.cat===cat).sort((a,b)=>perk?a.name.localeCompare(b.name):b.item.rarity-a.item.rarity).map(e=>{
  const o=e.item,g=e.rule,blocked=!availableItem(o),n=career.goalBest?.[g?.choice]||0;
  const seen=career.found?.[(perk?'p':'u')+e.key],active=perk?trip?.mods?.includes(e.key):ultimate===o;
  const label=blocked?(lockedContent.has(o)?'Disabled':contentEarned(e)?'Earned':g?.group||'Locked'):perk?perkPool(e.key):rarities[o.rarity];
  return {key:e.code,name:e.name,label,mask:blocked?starLock:'',state:blocked?'locked':'available',art:()=>perk?fieldIcon(o[2]):powerIcon(o,3),
   text:()=>blocked?'<p>'+tripText(goalStatus(o,true))+'</p>'+(g?.target>1&&!g.hint&&!lockedContent.has(o)&&!contentEarned(e)?'<progress value="'+n+'" max="'+g.target+'"></progress> '+n+' / '+g.target:''):
    '<b>'+(active?'Equipped':seen?'✓ Found':'Available')+'</b><p>'+(perk?heatText(tripText(o[1])):nitrousText(o))+'</p><small>'+(perk?'Lasts for the whole run.':'Equip one. Activate once per route on your turn.')+'</small>'}
 })
}
function starEntries(k){
 switch(k){
 case 0:{
  const animalsById=new Map();
  for(const c of cards.slice().sort(byFamily)){
   const key=c.type+'|'+c.species;
   if(!animalsById.has(key))animalsById.set(key,{key:'animals.'+c.species,name:c.name,type:c.type,label:'★ '+c.base,art:()=>starAnimal(c.animal),variants:[]});
   animalsById.get(key).variants.push(c)
  }
  return [...animalsById.values()]
 }
 case 2:return garageOrder.map(vehicleEntry);
 case 3:return starProgress('ultimates');
 case 4:return streakNames.map(catalogStreak);
 case 5:return [...starterSites,...wildSites].sort((a,b)=>a.rarity-b.rarity||customFirst(a,b)).map(o=>({name:o.name,dropGrade:o.rarity,label:rarities[o.rarity],art:()=>siteArt(o),text:()=>siteInfo(o,'Supply Drop',false)}));
 case 6:return routeRoster.map(o=>({name:o.name,art:()=>storm(o.hazard),text:()=>catalogRoad(o)+'<p>'+hazardText(o,stage)+'</p>'}));
 case 7:return [...bossPool,entropyThreat].map(o=>{
  if(o===entropyThreat)return {name:o.name,label:'Endless',art:()=>storm(o.hazard),text:()=>catalogRoad(o)+'<p>'+o.effect+'</p><p class="mint">After Sanctuary, choose Outrun the Universe to face Entropy in Region 4.</p>'};
  const pos=stages.findIndex(m=>m.rows[3][0].boss===o);
  return {name:o.name,label:!trip||pos<0?'':'Region '+(pos+1),art:()=>storm(o.hazard),text:()=>catalogRoad(o)+'<p>'+bossEffect(o,!trip||pos<0?stage:pos)+'</p>'}
 });
 case 8:return modTypes.map(catalogTraining);
 case 10:return enhancements.map(t=>({name:t.name,label:rarities[t.rarity],art:()=>editArt(editOffer('enhance',t.rarity,t)),text:()=>'<p>'+tripText(t.desc)+'</p><small>Permanent for this run unless removed or replaced.</small>'}));
 case 9:return starProgress('parts')
 }
}

function openCatalog(){
 const sections=[
  ['Animals','card',()=>new Set(cards.map(c=>c.type+'|'+c.species)).size,'animals'],
  ['Mods','settings',()=>charmIds().length,'charms'],
  ['Vehicles','perk_showroom',()=>garageOrder.length,'buses'],
  ['Nitrous','combo',()=>ultimates.length,'ultimates'],
  ['Streaks','perk_head',()=>streakNames.length],
  ['Supply Drops','shop',()=>starterSites.length+wildSites.length],
  ['Threats','danger',()=>routeRoster.length],
  ['Bosses','run',()=>bossPool.length+1],
  ['Training','log',()=>modTypes.length],
  ['Perks','plus',()=>Object.keys(rideParts).length,'parts'],
  ['Imprints','perk_genes',()=>enhancements.length]
 ];
 const order=[0,2,1,9,3,4,8,10,5,6,7];
 const statusName={all:'All',locked:'Locked',available:'Available',unused:'Unused',used:'Used',pending:'Next run',disabled:'Disabled'};
 let k=0,page=0,color=-1,family=-1,tag=0,mode='',entries=[],choices=[],states=[],picked=-1;
 const btn=(attr,v,html,cls='',extra='')=>'<button class="'+cls+'" data-'+attr+'="'+v+'" '+extra+'>'+html+'</button>';
 const icon=i=>fieldIcon(sections[i][1]);
 const swatch=i=>'style="--dot:'+light[i]+'"';
 sheet('<div class="starfall" id="sfCatalog"><section class="wrap"></section></div>');
 const root=$('#sfCatalog .wrap');
 const groups=sections.map(s=>s[3]);
 let unread=unreadCatalog(),jump=-1;
 const isNew=o=>unread.has(o.key);
 const hasNew=i=>groups[i]&&[...unread.keys()].some(key=>key.startsWith(groups[i]+'.'));
 function findNew(excludeVisible=false){
  const start=entries.findIndex((o,i)=>isNew(o)&&(!excludeVisible||!root.querySelector('[data-entry="'+i+'"]')));
  if(start<0)return false;
  jump=start;mode=k===2?'all':entries[start].state||'';tag=0;
  if(k===0)family=color=-1;
  return true
 }
 function dots(){
  root.querySelectorAll('[data-cat]').forEach(b=>newDot(b,hasNew(+b.dataset.cat)));
  root.querySelectorAll('[data-entry]').forEach(b=>newDot(b,isNew(entries[+b.dataset.entry])));
  newDot(root.querySelector('[data-drawer]'),unread.size>0);
  const more=entries.some((o,i)=>isNew(o)&&!root.querySelector('[data-entry="'+i+'"]'));
  const next=root.querySelector('[data-nextnew]');
  next.hidden=!more;root.querySelector('.sfCaption').hidden=more;
  catalogAlerts(unread.size>0)
 }
 function inspectEntry(o){
  // A player can inspect a starter Mod before first equipping it.
  if(!isNew(o)&&(o.state!=='unused'||career.catalogRead?.[o.key]))return;
  (career.catalogRead??={})[o.key]=unread.get(o.key)??1;
  unread.delete(o.key);dots();writeCareer()
 }
 const sub=()=>root.querySelector('.sfPanel');
 let lastButton=null;
 function close(){
  if(sub()){
   sub().remove();root.querySelector('.sfBody').inert=false;
   lastButton?.focus({preventScroll:true});lastButton=null
  }else closeSheet()
 }
 function panel(title,body,cls=''){
  if(!sub()){
   lastButton=document.activeElement;root.querySelector('.sfBody').inert=true;
   root.insertAdjacentHTML('beforeend','<div class="sfPanel"><section role="dialog" aria-modal="true"></section></div>')
  }
  const box=sub().firstElementChild;
  box.className=cls;box.setAttribute('aria-label',title);
  box.innerHTML=btn('dismiss',0,'<span>×</span>','sfClose','aria-label="Close"')+'<h2>'+tripText(title)+'</h2>'+body;
  box.scrollTop=0;box.querySelector('.sfClose').focus({preventScroll:true})
 }
 function options(title,attr,options,current){
  panel(title,'<div class="sfOptions">'+options.map((v,i)=>btn(attr,i,v,'','aria-pressed="'+(i===current)+'"')).join('')+'</div>')
 }
 function load(){
  if(k===1)({entries,choices}=starMods());else entries=starEntries(k);
  states=k===1?['unused','used','locked','pending','disabled'].filter(v=>!['pending','disabled'].includes(v)||entries.some(e=>e.state===v)):k===2?['all','available','locked']:k===3||k===9?['available','locked']:[];
  if(!states.includes(mode))mode=k===2?'all':states.find(v=>entries.some(e=>e.state===v))||'';
  if(tag>=choices.length)tag=0
 }
 function render(focus){
  const filtered=entries.map((o,i)=>i).filter(i=>{
   const o=entries[i];
   return k===0?(family<0||family===o.type)&&(color<0||o.variants.some(c=>c.s===color)):
    (!mode||mode==='all'||mode===o.state)&&(k!==1||!tag||choices[tag]===o.tag)
  });
  const lines=[],perRow=k===2?4:5;
  function group(ids,t=-1){
   for(let off=0;off<ids.length;off+=perRow)lines.push({t,ids:ids.slice(off,off+perRow),label:t===-1?(off+1)+' – '+Math.min(off+perRow,ids.length):familyMark(t)+families[t]})
  }
  if(k===0)families.forEach((_,t)=>group(filtered.filter(i=>entries[i].type===t),t));else group(filtered);
  const pages=Math.max(1,Math.ceil(lines.length/2));
  if(jump>=0){
   page=Math.floor(lines.findIndex(row=>row.ids.includes(jump))/2);
   focus='[data-entry="'+jump+'"]';jump=-1
  }
  page=Math.min(Math.max(0,page),pages-1);
  const side=order.map(i=>{const item=sections[i];return btn('cat',i,icon(i)+'<span>'+item[0]+'</span><b>'+item[2]()+'</b>',k===i?'on':'','aria-pressed="'+(k===i)+'"')}).join('');
  const filters=k===0?btn('families',0,(family<0?'All families':families[family])+'<span>⌄</span>','families')+
   '<div class="colors">'+btn('color',-1,'All',color<0?'sel':'','aria-label="All colors" aria-pressed="'+(color<0)+'"')+names.map((name,i)=>btn('color',i,'','sw',swatch(i)+' title="'+name+'" aria-label="'+name+'" aria-pressed="'+(color===i)+'"')).join('')+'</div>':
   states.length?btn('status',0,statusName[mode]+' ('+filtered.length+')<span>⌄</span>','families')+(k===1?btn('tags',0,'<b>'+tripText(tag?choices[tag]:'Playstyle')+'</b><span>⌄</span>','families'):''):'<span>'+filtered.length+' entries</span>';
  const rows=lines.slice(2*page,2*page+2).map(({t,label,ids})=>'<div class="line">'+label+'<i></i>'+(t<0?'':'<small>0'+(t+1)+'</small>')+'</div><div class="grid">'+ids.map(i=>{
   const o=entries[i],title=tripText(o.name),level=o.variants?.find(c=>c.s===color)?.base;
   if(k===2)return btn('entry',i,'<span class="tile">'+o.art()+'</span><em>'+(o.state==='locked'?starLock:fieldIcon(o.label.startsWith('Won')?'star':'perk_showroom'))+o.label+'</em><strong>'+title+'</strong>','unit sfRide '+o.state+(i===picked?' pick':''));
   return btn('entry',i,'<span class="tile">'+o.art()+'</span>'+(o.mask?'<span class="mask">'+o.mask+'</span>':'')+'<strong>'+title+'</strong>'+(k===5?dropSeal({rarity:o.dropGrade}):o.label?'<em>'+tripText(level?'★ '+level:o.label)+'</em>':''),'unit'+(i===picked?' pick':'')+(o.name.length>11?' long':'')+(o.mask?' masked':''))
  }).join('')+'</div>').join('');
  const caption=k===1&&trip?'Mod slots · '+modCount():k===0?(color<0?names.length+' colors per animal':names[color]+' animals'):k===2?entries.filter(e=>e.state==='available').length+' / '+entries.length+' unlocked':'Select an entry';
  const empty=k===1&&tag?'No matches. Try All playstyles.':mode==='locked'?'Everything unlocked!':mode==='used'?'Equip your first Mod to see it here.':'No entries yet.';
  root.innerHTML='<div class="sfBody"><header><div class="night"></div>'+menuReturn('ok',phase==='stable','back')+'<h1>'+px('COLLECTION',true)+'</h1>'+
   '</header>'+
   '<section class="layout"><aside>'+side+'</aside><article><div class="bar">'+btn('drawer',0,icon(k)+sections[k][0]+'<span>⌄</span>','category')+filters+'</div>'+
   '<div class="rows '+(k===2?'fleet':k?'extra':'')+(color>=0&&!k?' colored':'')+'" style="--hue:'+light[Math.max(0,color)]+'">'+(rows||'<p class="sfEmpty">'+empty+'</p>')+'</div>'+
   '<footer><span class="sfCaption">'+caption+'</span>'+btn('nextnew',0,'Next new ›','','hidden')+'<div class="dots">'+Array.from({length:Math.min(5,pages)},(_,i)=>'<i class="'+(i===Math.round(page*4/Math.max(4,pages-1))?'active':'')+'"></i>').join('')+'</div><div class="flip">'+
   btn('step',-1,starArrow,'','aria-label="Previous page"'+(!page?' disabled':''))+'<b aria-live="polite">'+(page+1)+' / '+pages+'</b>'+btn('step',1,starArrow,'','aria-label="Next page"'+(page>=pages-1?' disabled':''))+'</div></footer></article></section></div>';
  dots();
  const target=focus&&root.querySelector(focus);
  if(target&&!target.disabled&&target.offsetWidth)target.focus({preventScroll:true});
  else (root.querySelector('.unit')||root.querySelector('#ok')).focus({preventScroll:true})
 }
 function detail(i,s=color){
  picked=i;
  root.querySelectorAll('[data-entry]').forEach(b=>b.classList.toggle('pick',+b.dataset.entry===i));
  const o=entries[i];
  inspectEntry(o);
  if(k===2)return panel(o.name,'<div class="sfRoad">'+o.art()+'</div>'+o.text(),'sfVehicle '+o.state);
  if(!o.variants){
   panel(o.name,'<div class="sfArt '+(o.mask?'masked':'')+'">'+o.art()+(o.mask?'<span class="mask">'+o.mask+'</span>':'')+'</div>'+(k!==5&&o.label?'<strong>'+tripText(o.label)+(k===1&&trip?' · Mod slots '+modCount():'')+'</strong>':'')+o.text());return
  }
  const c=o.variants.find(c=>c.s===s)||o.variants[0];
  const owned=trip?collection.filter(x=>x.id===c.id&&x.s===c.s).length:0;
  panel(c.name,'<div class="sfFace">'+face(c)+'</div><b>'+typeName(c.type)+' · ★ '+c.base+' Power</b>'+animalPowers(c)+'<p>'+(c.shop?'Animal Pack':'Starting deck')+(owned?' · In deck ×'+owned:'')+'</p>'+
   '<div class="variants">'+o.variants.map(v=>btn('variant',v.s,'<i '+swatch(v.s)+'></i>'+names[v.s],v===c?'sel':'','aria-pressed="'+(v===c)+'"')).join('')+'</div>')
 }
 root.onkeydown=e=>{
  if(e.key==='Escape'&&sub()){e.preventDefault();e.stopPropagation();close()}
 };
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(e.target===sub())return close();
  if(!b||b.id==='ok')return;
  const d=b.dataset;
  if('dismiss'in d)return close();
  if('drawer'in d)return panel('Collection','<aside>'+root.querySelector('aside').innerHTML+'</aside>','sfDrawer');
  if('families'in d)return options('Family','family',['All families',...families],family+1);
  if('status'in d){
   options('Status','mode',states.map(v=>statusName[v]+' · '+entries.filter(e=>v==='all'||e.state===v).length),states.indexOf(mode));
   sub().querySelectorAll('[data-mode]').forEach(el=>newDot(el,entries.some(o=>(states[+el.dataset.mode]==='all'||o.state===states[+el.dataset.mode])&&isNew(o))));
   return
  }
  if('nextnew'in d){if(findNew(true)){picked=-1;render()}return}
  if('tags'in d)return options('Playstyle','tag',choices.map((v,i)=>i?tripText(v):'All playstyles'),tag);
  if('entry'in d)return detail(+d.entry);
  if('variant'in d){detail(picked,+d.variant);root.querySelector('[data-variant="'+d.variant+'"]').focus({preventScroll:true});return}

  let focus;
  if('cat'in d){k=+d.cat;mode='';tag=0;load();findNew();focus=sub()?'.category':'[data-cat="'+k+'"]'}
  else if('family'in d){family=+d.family-1;focus='[data-families]'}
  else if('tag'in d){tag=+d.tag;focus='[data-tags]'}
  else if('mode'in d){mode=states[+d.mode];focus='[data-status]'}
  else if('color'in d){color=+d.color;focus='[data-color="'+color+'"]'}
  else if('step'in d){page+=+d.step;focus='[data-step="'+d.step+'"]'}
  else return;
  if(!('step'in d))page=0;
  picked=-1;lastButton=null;render(focus)
 };
 refreshCatalog=()=>{if(!root.isConnected)return;unread=unreadCatalog();load();render()};
 k=order.find(hasNew)??0;load();findNew();render()
}


$('#allCards').onclick=openCatalog;
// Run bonuses and temporary effects share the same forecast as the actual tally.
// The first five slots are also historical ride indices in saved runs.
