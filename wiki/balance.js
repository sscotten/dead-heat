'use strict';
const wikiTools=(()=> {
 const app=document.currentScript.dataset.app;
 const storageKey='stampede:balance:1', selector=s=>document.querySelector(s);
 const groups={guide:'Run & shop',shop:'Shop odds',courses:'Routes',animals:'Animals',buses:'Vehicles',parts:'Perks',streaks:'Streaks',edits:'Training',charms:'Mods',ultimates:'Nitrous',enhancements:'Imprints',packs:'Packs',disasters:'Threats',bosses:'Bosses',drops:'Supply Drops'};
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const params=new URLSearchParams(location.search);
 const unlockButton=selector('#unlockOpen'),button=selector('#balanceOpen'),tutorialButton=selector('#tutorialOpen');
 button.disabled=unlockButton.disabled=tutorialButton.disabled=true;
 let accessMode=false;
 const inMode=f=>!!(f.access||f.order||f.progression)===accessMode;
 const categories={...groups,rewards:'Route rewards'};
 const vehicles=()=>fields.filter(f=>f.position).sort((a,b)=>values[a.position]-values[b.position]);
 const locked=f=>!!values[f.id];
 const fieldFor=id=>fields.find(f=>f.id===id);
 const accessChanged=f=>[f.id,f.position,f.goalKey,f.targetKey].some(id=>id&&values[id]!==fieldFor(id).official);
 const followGarage=68;
 function previousRide(f){
  const list=vehicles().filter(x=>!locked(x));
  return list[list.indexOf(f)-1]
 }
 const byOrder=f=>f.position&&values[f.goalKey]===followGarage;
 const ruleFor=f=>data.meta.unlockRules.find(g=>g.id===values[f.goalKey]);
 const chainLabel=prior=>'<b>'+(prior?'Unlock':'Starter')+'</b> '+(prior?'Beat Difficulty 1 with '+esc(prior.entry)+'.':'First vehicle in the garage.');
 function requirementEditor(f){
  const mode=locked(f)?'disabled':byOrder(f)?'chain':values[f.goalKey]?'earn':'starter';
  const gate=ruleFor(f);
  const choose='<select data-mode="'+esc(f.id)+'" aria-label="Availability of '+esc(f.entry)+'" class="modePicker '+mode+'">'+
   [...(f.position?[['chain','By order']]:[]),['starter','Starter'],['earn','Unlockable'],['disabled','Disabled']].map(([k,label])=>'<option value="'+k+'" '+(k===mode?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  if(mode==='chain'){
   const prior=previousRide(f);
   return choose+'<div class="chainInfo">'+chainLabel(prior)+'</div>'
  }
  if(mode!=='earn')return choose;
  const opts=Object.entries(data.meta.unlockRules.reduce((out,g)=>{(out[g.group]??=[]).push(g);return out},{})).map(([group,options])=>
   '<optgroup label="'+group+'">'+options.map(g=>'<option value="'+g.id+'" '+(g===gate?'selected':'')+'>'+esc(g.template.replace('{n}','X'))+'</option>').join('')+'</optgroup>').join('');
  const n=values[f.targetKey];
  return choose+'<div class="requirementLine"><label>Goal<select data-goal="'+esc(f.id)+'" aria-label="Goal for '+esc(f.entry)+'">'+opts+'</select></label>'+
   (gate.template.includes('{n}')?'<label>Amount<input data-amount="'+esc(f.id)+'" aria-label="Target for '+esc(f.entry)+'" type="number" inputmode="numeric" min="1" max="1000000" value="'+(n??'')+'"></label>':'')+
   '<div class="goalReadout">'+esc(goalLine(gate,n))+'</div></div>'
 }
 function goalLine(gate,n){
  if(!n)return 'Enter a whole number.';
  return gate.group+' · '+goalSentence(gate.template,n)
 }
 function editUnlock(el){
  const key=el.dataset.mode||el.dataset.goal||el.dataset.amount;
  const f=fieldFor(key);
  if(el.dataset.amount){
   values[f.targetKey]=Number.isFinite(el.valueAsNumber)?el.valueAsNumber:null;
   const row=el.closest('.accessRow');
   row.querySelector('.goalReadout').textContent=goalLine(ruleFor(f),values[f.targetKey]);
   row.classList.toggle('modified',!!accessChanged(f));status();return
  }
  const box=selector('#tuneList'),y=box.scrollTop;
  if(el.dataset.mode){
   values[f.id]=Number(el.value==='disabled');
   if(el.value==='starter'){
    values[f.goalKey]=0;values[f.targetKey]=fieldFor(f.targetKey).official
   }
   if(el.value==='chain'){values[f.goalKey]=followGarage;values[f.targetKey]=1}
   if(el.value==='earn'&&(!values[f.goalKey]||byOrder(f))){
    const g=fieldFor(f.goalKey);
    values[f.goalKey]=[g.official,g.base,13].find(k=>k&&k!==followGarage);
    values[f.targetKey]=values[f.goalKey]===g.official?fieldFor(f.targetKey).official:values[f.goalKey]===g.base?fieldFor(f.targetKey).base:3
   }
  }else{
   values[f.goalKey]=Number(el.value);
   values[f.targetKey]=ruleFor(f).target
  }
  draw();box.scrollTop=y;
  const target=[...box.querySelectorAll(el.dataset.mode?'[data-mode]':'[data-goal]')].find(e=>(e.dataset.mode||e.dataset.goal)===key);
  if(target){target.focus({preventScroll:true});target.closest('.accessRow').scrollIntoView({block:'nearest'})}
 }
function goalSentence(template,n){
 const text=template.replace('{n}',n);
 if(n!==1||!template.includes('{n}'))return text;
 return text.replace('1 different families','1 family').replace('1 times','once').replace('1 different vehicles','1 vehicle').replace('1 different Mods','1 Mod').replace('1 different Nitrous powers','1 Nitrous power').replace('1 different Perks','1 Perk').replace('1 different animal pairs','1 animal pair').replace('1 different Imprints','1 Imprint').replace('1 copies of the same animal','1 copy of an animal').replace('1 different animals','1 animal').replace(/\b1 (Reptile Echoes|Echoes|Insects|Mammals|hands|cards|Roadblocks|routes|bosses|Supply Drops|packs|streak levels|one-star animals|animals|different vehicles|different Mods|different Nitrous powers|different Perks|copies)\b/,(_,word)=>'1 '+(word==='copies'?'copy':word==='bosses'?'boss':word.endsWith('Echoes')?word.slice(0,-2):word.replace(/s$/,'')))
}


 let fields=data.meta.fields, filter='guide', focus='',values={},stored={},raw,previewFailed=false;
 const dlg=document.createElement('dialog');
 dlg.id='tuning';dlg.setAttribute('aria-labelledby','tuneTitle');document.body.append(dlg);
 const read=()=>{try{return localStorage.getItem(storageKey)}catch{return null}};
 const diff=()=>fields.filter(f=>values[f.id]!==f.official);
 const dirty=()=>fields.some(f=>values[f.id]!==stored[f.id]);
 const valid=f=>{const n=values[f.id];return Number.isFinite(n)&&n>=f.min&&n<=f.max&&Math.abs(n/f.step-Math.round(n/f.step))<1e-7};
 function issue(){
  const enabled=cat=>fields.filter(f=>f.access&&f.cat===cat&&!locked(f));
  for(const cat of ['buses','disasters','bosses'])if(!enabled(cat).length)return 'Keep at least one option unlocked in '+categories[cat]+'.';
  if(enabled('drops').filter(f=>!fields.some(g=>g.cat==='drops'&&g.entry===f.entry&&g.id.startsWith('drop.targets.'))).length<3)return 'Keep at least 3 non-regional Supply Drops enabled so Signal Booster can offer all 3 choices.';
  if(!enabled('buses').some(f=>!values[f.goalKey]||(byOrder(f)&&!previousRide(f))))return 'Keep at least one Starter vehicle so new players can begin.';
  const starters=enabled('animals').filter(f=>f.starter);
  for(const v of enabled('buses')){
   const copies=v.position==='position.Patrol'?2:4;
   if(v.position==='position.Clown'){
    const animals=enabled('animals');
    for(let n=1;n<=4;n++)if(!animals.some(f=>(values[f.starKey]??f.stars)===n||f.originalRank===n))return 'Unlock a '+n+'★ animal for Clown Car.';
    continue
   }
   const eligible=starters.filter(f=>v.position!=='position.Scout'||((values[f.starKey]??f.stars)<=2&&f.family!==4));
   if(eligible.length*copies<(v.position==='position.Semi'?6:5))return 'Unlock more starter animals for '+v.entry+'.'
  }
  if(new Set(vehicles().map(v=>values[v.position])).size!==vehicles().length)return 'Vehicle positions overlap. Reset the order or move a vehicle to fix it.';
  const bad=fields.find(f=>!valid(f));
  if(bad)return bad.entry+' · '+bad.label+' needs '+bad.min+'–'+bad.max+' in steps of '+bad.step+'.';
  if(values['part.market.deluxe']+values['part.market.gold']>100)return 'Black Market · Silver and Gold chances must total 100% or less.';
  const total=shopRates().reduce((sum,v)=>sum+v,0);
  if(total!==100)return 'Shop odds total '+total+'%. Adjust them to 100%.';
  const dropTotal=dropRates().reduce((sum,v)=>sum+v,0);
  if(fieldFor('dropOdds.0')&&dropTotal!==100)return 'Supply Drop odds total '+dropTotal+'%. Adjust them to 100%.';
  for(let i=0;i<3;i++){
   const n=[0,1,2].reduce((s,k)=>s+values['odds.'+i+'.'+k],0);
   if(n!==100)return data.meta.grades[i]+' odds total '+n+'%. Adjust them to 100%.'
  }
  return ''
 }
 function msg(s,bad=false){const target=selector('#tuneStatus');target.textContent=s;target.classList.toggle('error',bad)}
 const shopRates=()=>[0,1,2].map(i=>values['shopOdds.'+i]);
 const dropRates=()=>[0,1,2].map(i=>values['dropOdds.'+i]);
 function status(){
  for(const meter of dlg.querySelectorAll('.oddsMeter')){
   const drops=meter.id==='dropChance',rates=drops?dropRates():shopRates(),sum=rates.reduce((n,v)=>n+v,0);
   const ready=sum===100&&rates.every(v=>Number.isInteger(v)&&v>=0&&v<=100);
   meter.querySelectorAll('i').forEach((el,i)=>el.style.width=(ready?rates[i]:0)+'%');
   meter.querySelector('span').textContent=!ready?'Total '+sum+'% · Must equal 100%':drops?
    rates.map((n,i)=>data.meta.rarities[i]+' '+n+'%').join(' · '):
    Number(((1-(1-rates[2]/100)**2)*100).toFixed(2))+'% chance of at least one Legendary in two slots';
  }
  const count=accessMode?fields.filter(f=>f.access&&accessChanged(f)).length:diff().filter(inMode).length;
  selector('#tuneCount').textContent='Changes ('+count+')';
  selector('#tuneReset').disabled=!count;
  selector('#tuneSave').disabled=!dirty();
  selector('#tunePublish').disabled=!diff().length;
  const error=issue();
  if(error)selector('#tuneSave').disabled=selector('#tunePublish').disabled=true;
  msg(error||(dirty()?'Unsaved changes':count?'Saved in this browser · '+count+' local '+(count===1?'change':'changes'):'Using published settings'),!!error)
 }
 function entryFor(f){return data[f.cat]?.find(e=>e.name===f.entry)}
 // Search and Changes can hide the rarity selector. Resolve it from the full
 // catalog, never from the number or position of a visible setting.
 function settingPreview(f){
  const entry=entryFor(f);
  if(!entry||['guide','animals','packs'].includes(f.cat))return '';
  const same=other=>other.cat===f.cat&&other.entry===f.entry;
  let description=entry.desc;
  if(f.cat==='edits'){
   const rarity=fields.find(g=>same(g)&&g.id.startsWith('rarity.edits.'));
   if(!rarity)return esc(description);
   const selected=values[rarity.id],key=rarity.id.slice('rarity.edits.'.length);
   const prefix='edits.'+key+'.',limits=data.meta.rarities.map((_,tier)=>values[prefix+'limit.'+tier]);
   if(limits[0]===undefined)return esc(entry.rules?.[Math.max(0,selected-1)]||description);
   const copies=key==='breed',unit=copies?'copy':key==='rescue'?'animal':'card';
   const tiers=limits.map((n,tier)=>{
    const stars=key==='training'?'<strong>+'+esc(values[prefix+'stars.'+tier]??'–')+'★</strong>':'';
    const count=(n??'–')+' '+(n===1?unit:copies?'copies':unit+'s');
    return '<span data-grade="'+tier+'" class="'+(selected&&selected!==tier+1?'unused':'')+'"><b>'+esc(data.meta.rarities[tier])+'</b>'+stars+esc(count)+'</span>'
   }).join('');
   const sample=values['game.sample'];
   const hint=!copies&&sample&&limits.some((n,j)=>(!selected||selected===j+1)&&n>sample)?
    '<small>Training offers up to '+esc(sample)+' eligible cards before Perks. Change this in Run &amp; shop → Deck building.</small>':'';
   const summary={training:'Extra stars per selected card for the rest of the run.',breed:'Copies of one card, including its Imprint.',paint:'Choose one color for the selected cards.',rescue:'Send selected animals to the sanctuary.',trade:'Trade selected cards for one of three animals.'}[key];
   return (summary?'<span class="trainingSummary">'+esc(summary)+'</span>':'')+'<span class="trainingPreview">'+tiers+'</span>'+hint
  }
  if(f.cat==='drops'){
   const percent=fields.find(g=>same(g)&&g.id.startsWith('drop.percent.'));
   if(percent){
    const minimum=values[percent.id.replace('drop.percent.','drop.')];
    description='Advance '+(values[percent.id]??'–')+'% of the route'+(minimum===undefined?'':' (at least '+(minimum??'–')+' '+(minimum===1?'space':'spaces')+')')+
     (f.entry==='Cashback'?' per redraw, up to 5 redraws. Keep your redraws.':'.')
   }
  }
  return esc(description||'')
 }
 const notes={drops:'Each choice rolls its own rarity. By default Rare drops appear less often and Legendary drops are the least likely. If a tier has no eligible drops, its odds are split proportionally among the remaining tiers. Movement uses the greater of the minimum and the route percentage.',shop:'Each slot rolls separately, including rerolls. Pack odds stay the same. Unavailable tiers are skipped.',charms:'Prices follow rarity. Clear a custom price to use the automatic price again.',edits:'Auto rolls a rarity for each offer. Choose a fixed rarity to use only that tier. Each tier can be adjusted separately. Driving School adds extra cards or copies.',streaks:'Auto rolls a tier. Common grants 1 level, Rare grants 2 and Legendary grants 3.',animals:'All colors change together. A fixed rarity puts the animal in packs without removing starter copies. An Imprint can raise the animal’s tier.',courses:'Opening speed is a percentage of the route per turn. The guided route has its own course.',guide:'These settings apply to new runs. The standalone tutorial keeps its five-segment meter.',packs:'Prices apply to new Rest Stops before any difficulty surcharge. Auto rolls the grade. Odds must total 100% per grade.',bosses:'100% uses the route’s normal opening speed. Boss abilities still apply.'};
 const iconLock=closed=>'<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor"/><path d="'+(closed?'M6 9V6a4 4 0 0 1 8 0v3':'M6 9V6a4 4 0 0 1 8 0')+'" stroke="currentColor" stroke-width="2.3"/><path d="M10 12v3" stroke="#101c2e" stroke-width="2"/></svg>';
 function installVehicleDrag(list){
  let held=null;
  function move(el,index){
   el.value=String(index+1);
   changeAccess(el)
  }
  list.onkeydown=e=>{
   if(held){if(e.key==='Escape'){e.preventDefault();finish(false)}return}
   const el=e.target.closest('button[data-position]');if(!el)return;
   const i=values[el.dataset.position]-1,last=vehicles().length-1;
   const dest={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:last}[e.key];
   if(dest===undefined)return;
   e.preventDefault();if(dest>=0&&dest<=last&&dest!==i)move(el,dest)
  };
  function frame(){
   const h=held;if(!h)return;
   if(!h.row.isConnected||!dlg.open){finish(false);return}
   const {top,bottom}=list.getBoundingClientRect(),zone=Math.min(60,(bottom-top)/5);
   const delta=h.y<top+zone?h.y-top-zone:h.y>bottom-zone?h.y-bottom+zone:0;
   if(delta)list.scrollTop+=Math.sign(delta)*Math.min(18,Math.ceil(Math.abs(delta)/4));
   const row=h.row,offset=h.y-h.start;
   h.ghost.style.transform='translateY('+offset+'px)';
   const others=[...list.querySelectorAll('.accessRow.vehicle')].filter(r=>r!==row);
   const next=others.find(r=>{const b=r.getBoundingClientRect();return h.center+offset<b.top+b.height/2});
   if(row.nextElementSibling!==(next||null)){
    list.insertBefore(row,next||null);
    let prior=null;
    list.querySelectorAll('.accessRow.vehicle').forEach((el,i)=>{
     const f=fieldFor(el.querySelector('[data-mode]').dataset.mode);
     const paint=r=>{
      r.querySelector('.sortGrip b').textContent=i+1;
      const line=r.querySelector('.chainInfo');
      if(line)line.innerHTML=chainLabel(prior)
     };
     paint(el);if(el===row)paint(h.ghost);
     if(!locked(f))prior=f
    })
   }
   h.raf=requestAnimationFrame(frame)
  }
  function finish(commit){
   if(!held)return;
   const h=held;held=null;cancelAnimationFrame(h.raf);h.ghost.remove();
   if(list.hasPointerCapture(h.id))list.releasePointerCapture(h.id);
   list.classList.remove('sorting');h.row.classList.remove('sortSpace');
   if(!h.row.isConnected)return;
   const index=[...list.querySelectorAll('.accessRow.vehicle')].indexOf(h.row);
   if(commit&&index>=0)move(h.el,index);
   else{const y=list.scrollTop;draw();list.scrollTop=y}
  }
  list.onpointerdown=e=>{
   const el=e.target.closest('button[data-position]');
   if(!el||held||!e.isPrimary||e.button!==0)return;
   e.preventDefault();list.setPointerCapture(e.pointerId);
   const row=el.closest('.vehicle'),b=row.getBoundingClientRect(),ghost=row.cloneNode(true);
   ghost.inert=true;ghost.classList.add('floatingRide');
   ghost.querySelectorAll('[data-position],[data-mode]').forEach(x=>{x.removeAttribute('data-position');x.removeAttribute('data-mode')});
   Object.assign(ghost.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
   dlg.append(ghost);row.classList.add('sortSpace');list.classList.add('sorting');
   held={el,row,ghost,center:b.top+b.height/2,id:e.pointerId,y:e.clientY,start:e.clientY};frame()
  };
  list.onpointermove=e=>{if(held?.id===e.pointerId)held.y=e.clientY};
  list.onpointerup=e=>{if(held?.id===e.pointerId){held.y=e.clientY;cancelAnimationFrame(held.raf);frame();finish(true)}};
  list.onpointercancel=list.onlostpointercapture=e=>{if(held?.id===e.pointerId)finish(false)}
 }
 function drawAccess(list,q){
  const garage=vehicles(),cat=filter==='changed'?null:filter;
  const allAccess=fields.filter(f=>f.access);
  const rows=(cat==='buses'&&!q?garage:allAccess).filter(f=>q?[f.entry,categories[f.cat]].join(' ').toLowerCase().includes(q):cat?f.cat===cat:accessChanged(f));
  const help={parts:'Locked Perks leave the opening and boss pools. Existing selections stay active.',buses:'Drag to move a vehicle. Locked rides stay visible in the picker.',animals:'Applies to all colors, starter decks and new choices. The guided lesson borrows its original cards.',packs:'Locks the pack itself in shops, gifts and route rewards. Its contents can still appear elsewhere.',rewards:'Changes future maps. Empty reward pools fall back to cash.',edits:'Applies to the Rest Stop and Training Pack. Vehicle abilities and route rewards have separate rules.',streaks:'Controls which upgrades can appear. Regular matches still score.',drops:'Keep at least 3 drops enabled for Signal Booster. Set how often each drop appears under Balance → Supply Drops. The guided route keeps its original stops.',disasters:'Applies to new maps. The guided route uses its original opponents.'};
  const editable=rows.some(f=>f.goalKey);
  const tip=cat==='buses'?'Drag the dotted handles or use ↑ and ↓ to reorder. With “By order”, the first vehicle starts unlocked. Win on Difficulty 1 to unlock the next enabled vehicle.':editable?'Starter items are available immediately. Pick a goal for unlockable items. Disabled items stay out of new offers. Earned unlocks are kept.':help[cat]||'Locked items stay in the library. Existing purchases and saved choices are kept.';
  const count=rows.filter(f=>!locked(f)).length;
  const goals=rows.filter(f=>!locked(f)&&f.goalKey&&values[f.goalKey]&&(!byOrder(f)||previousRide(f))).length;
  list.innerHTML='<div class="accessHead"><b>'+esc(q?'Search results':categories[cat]||'Changed items')+'</b><span>'+(editable&&!q&&cat?(count-goals)+' starter · '+goals+' unlockable'+(rows.length>count?' · '+(rows.length-count)+' disabled':''):count+' / '+rows.length+' enabled')+'</span></div>'+
   (!q&&cat?'<p class="tuneNote">'+tip+'</p>':'')+
   (rows.map(f=>{
    const e=entryFor(f),name=esc(f.entry),off=locked(f),rank=values[f.position];
    const image=e?.art||(e?.scene!=null?data.meta.sky[e.scene]:e?.short?'<b style="color:'+esc(e.ink)+'">'+esc(e.short)+'</b>':data.meta.coin);
    const order=!f.position?'':cat==='buses'&&!q?'<button type="button" class="sortGrip" data-position="'+esc(f.position)+'" aria-label="Move '+name+', position '+rank+'. Drag or use arrow keys." title="Drag or use ↑ and ↓"><i></i><b>'+rank+'</b></button>':'<span class="sortGrip">'+rank+'</span>';
    const subtitle=q||!cat?categories[f.cat]:f.position?'':e?.group||e?.rarity||'';
    return '<div class="accessRow '+(f.goalKey?'withGoal ':'')+(f.position?'vehicle ':'')+(off?'off ':'')+(accessChanged(f)?'modified':'')+'">'+order+'<div class="accessArt">'+image+'</div><div class="accessName">'+name+(subtitle?'<small>'+esc(subtitle)+'</small>':'')+'</div>'+
     (f.goalKey?requirementEditor(f):'<button type="button" role="switch" aria-checked="'+(!off)+'" aria-label="Unlock '+name+'" data-access="'+esc(f.id)+'">'+iconLock(off)+(off?'Locked':'Unlocked')+'</button>')+'</div>'
   }).join('')||'<p class="tuneNote">No matching items.</p>');
  selector('#tuneGroup').value=cat||'';selector('#tuneAll').hidden=true;
  selector('#tuneCount').setAttribute('aria-pressed',!cat);list.scrollTop=0;status()
 }
 function changeAccess(el){
  const y=selector('#tuneList').scrollTop,key=el.dataset.access,position=el.dataset.position;
  if(key)values[key]=Number(!values[key]);
  else{
   const order=vehicles(),from=order.findIndex(v=>v.position===position);
   order.splice(Number(el.value)-1,0,order.splice(from,1)[0]);
   order.forEach((f,i)=>values[f.position]=i+1)
  }
  draw();
  const list=selector('#tuneList');
  list.scrollTop=y;
  const target=Array.from(list.querySelectorAll(key?'[data-access]':'[data-position]')).find(b=>key?b.dataset.access===key:b.dataset.position===position);
  if(target){target.focus({preventScroll:true});if(position)target.scrollIntoView({block:'nearest'})}
 }
 function draw(){
  const list=selector('#tuneList'),q=selector('#tuneSearch').value.trim().toLowerCase();
  if(accessMode)return drawAccess(list,q);
  const chosen=(filter==='changed'?diff():fields).filter(inMode);
  const grouped=new Map();
  for(const f of chosen){
   if(q?![f.entry,f.label,groups[f.cat]].join(' ').toLowerCase().includes(q):filter!=='changed'&&(f.cat!==filter||focus&&focus!==f.entry))continue;
   const k=f.cat+'/'+f.entry;
   if(!grouped.has(k))grouped.set(k,[]);
   grouped.get(k).push(f)
  }
  const blocks=[];
  if(notes[filter]&&!q)blocks.push('<p class="tuneNote">'+notes[filter]+'</p>');
  if(!grouped.size)blocks.push('<p class="tuneNote">'+(q?'No settings match that search.':'No local changes.')+'</p>');
  const dropOdds='drops/Supply Drop odds';
  const ordered=[...grouped.keys()].sort((a,b)=>Number(b===dropOdds)-Number(a===dropOdds));
  const meter=id=>'<div id="'+id+'" class="oddsMeter"><div aria-hidden="true"><i></i><i></i><i></i></div><span aria-live="polite"></span></div>';
  for(const key of ordered){
   const row=grouped.get(key);
   if(row[0].cat==='edits'||row[0].cat==='drops')row.sort((a,b)=>Number(!!b.choices)-Number(!!a.choices));
   const first=row[0],entry=entryFor(first);
   const icon=entry?.art||data.meta.sky[entry?.scene]||(key===dropOdds?data.meta.sky[0]:data.meta.coin);
   const description=settingPreview(first);
   const desc=description?'<p class="settingPreview">'+description+'</p>':'';
   blocks.push('<section class="settingBlock"><div class="settingHead"><div class="settingArt">'+icon+'</div><div><small>'+esc(groups[first.cat])+'</small><h3>'+esc(first.entry)+'</h3></div></div>'+desc+row.map(f=>{
    const changed=values[f.id]!==f.official;
    if(f.tierPrices){
     const price=f.tierPrices[values[f.tierKey]],published=f.official||f.tierPrices[fields.find(t=>t.id===f.tierKey).official];
     return '<label class="settingLine'+(changed?' touched':'')+'"><span>'+esc(f.label)+'<small>Published '+published+(f.official?'':' · Auto')+'</small></span>'+
      '<input type="number" min="1" max="'+f.max+'" inputmode="numeric" data-field="'+esc(f.id)+'" data-price-for="'+esc(f.tierKey)+'" aria-label="'+esc(f.entry)+' · Price ($)" placeholder="Auto '+price+'" value="'+(values[f.id]||'')+'">'+
      '<button type="button" class="undo" data-undo="'+esc(f.id)+'" aria-label="Reset price to published" '+(changed?'':'disabled')+'>↶</button></label>'
    }
    if(f.choices){
     const text=n=>esc(f.choices[n]);
     const options=f.choices.map((name,i)=>'<option value="'+i+'" '+(i===values[f.id]?'selected':'')+'>'+esc(name)+'</option>').join('');
     return '<label class="settingLine choiceLine'+(changed?' touched':'')+'"><span>'+esc(f.label)+'<small>Published '+text(f.official)+(f.official!==f.base?' · Original '+text(f.base):'')+'</small></span>'+
      '<select data-field="'+esc(f.id)+'" data-tone="'+text(values[f.id])+'" aria-label="'+esc(f.entry+' · '+f.label)+'">'+options+'</select>'+
      '<button type="button" class="undo" data-undo="'+esc(f.id)+'" aria-label="Reset '+esc(f.label)+' to published" title="Use published value" '+(changed?'':'disabled')+'>↶</button></label>'
    }
    return '<label class="settingLine'+(changed?' touched':'')+'"><span>'+esc(f.label)+'<small>Published '+f.official+(f.official!==f.base?' · Original '+f.base:'')+'</small></span><input type="number" required inputmode="'+(f.step===1?'numeric':'decimal')+'" data-field="'+esc(f.id)+'" aria-label="'+esc(f.entry+' · '+f.label)+'" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+(values[f.id]??'')+'"><button type="button" class="undo" data-undo="'+esc(f.id)+'" aria-label="Reset '+esc(f.label)+' to published" title="Use published value" '+(changed?'':'disabled')+'>↶</button></label>'
   }).join('')+(key===dropOdds?meter('dropChance'):'')+'</section>')
  }
  if(grouped.has('shop/Mod rarity per slot'))blocks.push(meter('shopChance'));
  list.innerHTML=blocks.join('');list.scrollTop=0;
  selector('#tuneAll').hidden=!focus;
  selector('#tuneGroup').value=filter==='changed'?'':filter;
  selector('#tuneCount').setAttribute('aria-pressed',filter==='changed');
  status()
 }
 function leave(){
  if(dirty()&&!confirm('Discard unsaved changes?'))return;
  dlg.close();cleanLink()
 }
 function cleanLink(){
  const u=new URL(location.href);
  for(const k of ['tutorial-editor','balance','unlocks'])u.searchParams.delete(k);
  history.replaceState({},'',u)
 }
 function storeChanges(){
  const error=issue();if(error){msg(error,true);return false}
  if(read()!==raw){msg('Another tab saved changes. Reload the wiki before saving.',true);return false}
  const next=diff();
  try{
   if(next.length)localStorage.setItem(storageKey,JSON.stringify({version:1,values:Object.fromEntries(next.map(f=>[f.id,values[f.id]]))}));
   else localStorage.removeItem(storageKey)
  }catch{msg('Storage is unavailable. Allow site storage to save.',true);return false}
  raw=read();stored={...values};return true
 }
 function refresh(){
  cleanLink();location.reload()
 }
 function publish(){
  if(!storeChanges())return;
  const payload={version:1,values:Object.fromEntries(fields.filter(f=>values[f.id]!==f.base).map(f=>[f.id,values[f.id]]).sort(([a],[b])=>a.localeCompare(b)))};
  dlg.innerHTML='<div class="tuneBar"><h2 id="tuneTitle">Publish balance</h2><button id="tuneDone">Done</button></div><div class="releaseBody"><h3>'+diff().length+' changes for everyone</h3><p>Saved in this browser. To make these the defaults for future builds, confirm them on GitHub using an account with write access.</p><ol><li>Copy the settings below.</li><li>Open GitHub and replace all of <b>balance.json</b>.</li><li>Choose <b>Commit changes</b> and confirm on <b>main</b>. The game and wiki rebuild together.</li></ol><div class="releaseActions"><button id="copyNumbers" class="bright">Copy settings</button><a target="_blank" rel="noopener" href="https://github.com/sscotten/dead-heat/edit/main/balance.json">Open GitHub ↗</a></div><p role="status" id="copyNote"></p><textarea id="tuneJson" spellcheck="false" readonly aria-label="Balance file"></textarea></div>';
  selector('#tuneJson').value=JSON.stringify(payload,null,2)+'\n';
  selector('#copyNumbers').onclick=async()=>{
   const field=selector('#tuneJson');
   try{await navigator.clipboard.writeText(field.value);selector('#copyNote').textContent='Copied. Paste into balance.json.'}
   catch{field.focus();field.select();selector('#copyNote').textContent='Copy the selected settings manually.'}
  };
  selector('#tuneDone').onclick=refresh;dlg.oncancel=e=>{e.preventDefault();refresh()}
 }
 function open(cat='guide',name='',access=false){
  accessMode=access;
  const first=access?'buses':'guide';
  const menu=access?Object.entries(categories).filter(([k])=>fields.some(f=>f.cat===k&&f.access)):Object.entries(groups);
  filter=cat;focus=name;values={...stored};
  dlg.innerHTML='<div class="tuneBar"><h2 id="tuneTitle">'+(access?'Unlocks & order':'Game balance')+'</h2><button id="closeTune" aria-label="Close balance">✕</button></div>'+
  '<div class="tuneFilters"><input type="search" placeholder="Search settings" aria-label="Search settings" id="tuneSearch"><select id="tuneGroup" aria-label="Category"><option value="" disabled>Category</option>'+menu.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><button id="tuneCount"></button></div>'+
  '<button id="tuneAll">‹ All '+esc(groups[filter])+'</button><div id="tuneList"></div>'+
  '<div class="tuneFoot"><div role="status" id="tuneStatus"></div><div><button id="tuneReset">Reset all</button><button id="tunePublish">Publish</button><button id="tuneSave" class="bright">Save</button></div><p>Save in this browser. Publish includes all saved settings and requires GitHub confirmation.</p></div>';
  dlg.oncancel=e=>{e.preventDefault();leave()};selector('#closeTune').onclick=leave;
  selector('#tuneSearch').oninput=()=>{focus='';if(filter==='changed')filter=first;draw()};
  function select(k){filter=k;focus='';selector('#tuneSearch').value='';draw()}
  selector('#tuneGroup').onchange=e=>select(e.target.value);
  selector('#tuneCount').onclick=()=>select(filter==='changed'?first:'changed');
  selector('#tuneAll').onclick=()=>select(filter);
  if(access){
   selector('#tuneSearch').placeholder='Search all content';
   selector('#tuneSearch').setAttribute('aria-label','Search all content');
   selector('#tuneReset').textContent='Reset unlocks'
  }
  if(access)installVehicleDrag(selector('#tuneList'));
  selector('#tuneList').onchange=e=>{if(e.target.dataset.mode||e.target.dataset.goal)editUnlock(e.target)};
  selector('#tuneList').oninput=e=>{
   const el=e.target,key=el.dataset.field;if(el.dataset.amount)return editUnlock(el);if(!key)return;
   if(el.tagName==='SELECT'){
    values[key]=Number(el.value);el.dataset.tone=el.selectedOptions[0].textContent;
    const price=el.closest('.settingBlock').querySelector('[data-price-for]');
    if(price)price.placeholder='Auto '+fields.find(x=>x.id===price.dataset.field).tierPrices[values[key]]
   }else if(el.dataset.priceFor&&el.value===''&&!el.validity.badInput)values[key]=0;
   else values[key]=Number.isFinite(el.valueAsNumber)?el.valueAsNumber:null;
   const f=fields.find(x=>x.id===key),row=el.closest('.settingLine');
   if(f.cat==='edits'||f.cat==='drops'){
    const preview=row.closest('.settingBlock').querySelector('.settingPreview');
    if(preview)preview.innerHTML=settingPreview(f)
   }
   row.classList.toggle('touched',values[key]!==f.official);row.querySelector('button').disabled=values[key]===f.official;
   status()
  };
  selector('#tuneList').onclick=e=>{
   const toggle=e.target.closest('[data-access]');
   if(toggle)return changeAccess(toggle);
   const key=e.target.dataset.undo;if(!key)return;e.preventDefault();
   const y=selector('#tuneList').scrollTop;values[key]=fields.find(x=>x.id===key).official;draw();selector('#tuneList').scrollTop=y
  };
  selector('#tuneReset').onclick=()=>{if(confirm('Reset '+(access?'all unlock requirements, availability and vehicle positions':'all balance settings')+' to published values? Click Save to apply.')){for(const f of fields.filter(inMode))values[f.id]=f.official;draw()}};
  selector('#tuneSave').onclick=()=>{if(storeChanges())refresh()};
  selector('#tunePublish').onclick=publish;
  draw();dlg.showModal()
 }
 function tutorial(){
  const frame=document.createElement('iframe');frame.id='tutorialFrame';frame.title='Tutorial Editor';
  frame.src='../?wiki-panel=tutorial&step='+encodeURIComponent(params.get('tutorial-editor')||'');
  const onMessage=e=>{
   if(e.source!==frame.contentWindow||e.data!=='stampede-close-tutorial')return;
   window.removeEventListener('message',onMessage);frame.remove();cleanLink();tutorialButton.focus()
  };
  window.addEventListener('message',onMessage);document.body.append(frame);frame.focus()
 }
 function context(e){
  textTools.context(e);
  const matches=fields.filter(f=>f.cat===e.cat&&f.entry===e.name);
  if(matches.some(f=>f.access)){
   const access=document.createElement('button');access.className='editNumbers manageUnlocks';
   access.textContent=(e.locked?'Locked · ':'')+(e.cat==='buses'?'Order & unlocks':'Unlocks');
   access.onclick=()=>{
    open(e.cat,'',true);
    const key=matches.find(f=>f.access).id;
    const row=Array.from(selector('#tuneList').querySelectorAll('[data-access],[data-mode]')).find(el=>(el.dataset.mode||el.dataset.access)===key);
    if(row){row.closest('.accessRow').classList.add('inspected');row.scrollIntoView({block:'nearest'})}
   };selector('#detail .body').prepend(access)
  }
  const list=matches.filter(f=>!f.access&&!f.order&&!f.progression);
  const cat=e.id==='guide/routes-bosses'?'courses':e.cat==='rewards'&&e.kind===9?'guide':e.cat;
  const name=cat==='courses'?'':e.cat==='rewards'?'Rest Stop':e.name;
  if(!list.length&&!['courses','packs'].includes(cat)&&cat!=='guide')return;
  if(cat==='guide'&&!fields.some(f=>f.cat===cat&&f.entry===name))return;
  const el=document.createElement('button');el.className='editNumbers';
  el.innerText=list.some(f=>f.value!==f.official)?'Edit balance · Local':'Edit balance';
  el.onclick=()=>open(cat,name);selector('#detail .body').prepend(el)
 }
 function launch(){
  textTools.collect(categories);
  const script=document.createElement('script');script.src=app;
  script.onload=()=>{
   textTools.launch();
   for(const f of fields)stored[f.id]=f.value;
   if(previewFailed){try{Object.assign(stored,JSON.parse(raw)?.values)}catch{}}
   values={...stored};
   const changed=diff().filter(f=>!f.access&&!f.order&&!f.progression).length;
   if(changed){button.title=changed+' local balance changes';button.classList.add('localSettings')}
   unlockButton.onclick=()=>open('buses','',true);
   button.onclick=()=>open();tutorialButton.onclick=tutorial;
   button.disabled=unlockButton.disabled=tutorialButton.disabled=false;
   if(params.has('tutorial-editor'))tutorial();
   else if(params.has('unlocks'))open('buses','',true);
   else if(params.has('balance'))open(params.get('balance')==='imprints'?'enhancements':Object.hasOwn(groups,params.get('balance'))?params.get('balance'):'guide');
   if(previewFailed)button.title='Preview unavailable. Reload the library to see saved values.'
  };
  document.head.append(script)
 }
 function start(){
  raw=read();let edits={};
  try{edits=JSON.parse(raw)?.values||{}}catch{}
  // A published edit is no longer a private override.
  let matched=false;
  for(const f of fields)if(edits[f.id]===f.official){delete edits[f.id];matched=true}
  if(matched)try{
   if(Object.keys(edits).length)localStorage.setItem(storageKey,JSON.stringify({version:1,values:edits}));
   else localStorage.removeItem(storageKey);
   raw=read()
  }catch{}
  if(edits['game.pack']==null&&!fields.some(f=>edits[f.id]!=null&&edits[f.id]!==f.official)){launch();return}
  // Run the same catalog code as the build, only for a browser with local edits.
  const frame=document.createElement('iframe');frame.hidden=true;frame.title='Local game data';
  frame.src='../?wiki-panel=balance';
  let ready=false;
  function load(){
   if(ready)return;ready=true;
   try{
    const d=frame.contentWindow.getLibrarySnapshot();
    for(const k of ['animals','edits','charms','buses','parts','disasters','bosses','ultimates','drops','enhancements','packs','streaks']){
     for(const item of data[k]){
      const next=d[k].find(x=>x.name===item.name);if(!next)continue;
      for(const key of ['desc','overdrive','cost','duration','rules','stars','faces','rarity','grade','art','unlock'])if(key in next)item[key]=next[key];
      if(item.rules&&new Set(item.rules).size===1)delete item.rules
     }
    }
    for(const reward of data.rewards){
     const current=d.rewards.find(r=>r.kind===reward.kind);
     if(current)reward.name=current.name
    }
    Object.assign(data.meta,d.meta);fields=d.meta.fields
   }catch(e){previewFailed=true;console.warn('Local balance preview unavailable',e)}
   frame.remove();launch()
  }
  frame.onload=load;document.body.append(frame);setTimeout(load,4500)
 }
 queueMicrotask(start);
 return {context}
})();
