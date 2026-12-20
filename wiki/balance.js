'use strict';
const wikiTools=(()=> {
 const app=document.currentScript.dataset.app;
 const storageKey='stampede:balance:1', selector=s=>document.querySelector(s);
 const groups={guide:'Run & shop',courses:'Routes',animals:'Animals',buses:'Vehicles',streaks:'Streaks',edits:'Deck edits',charms:'Charms',badges:'Badges',ultimates:'Ultimates',enhancements:'Enhancements',packs:'Packs',disasters:'Disasters',bosses:'Bosses',drops:'Supply Drops'};
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const params=new URLSearchParams(location.search);
 const button=selector('#balanceOpen'),tutorialButton=selector('#tutorialOpen');
 button.disabled=tutorialButton.disabled=true;
 let fields=data.meta.fields, filter='guide', focus='',values={},stored={},raw,previewFailed=false;
 const dlg=document.createElement('dialog');
 dlg.id='tuning';dlg.setAttribute('aria-labelledby','tuneTitle');document.body.append(dlg);
 const read=()=>{try{return localStorage.getItem(storageKey)}catch{return null}};
 const diff=()=>fields.filter(f=>values[f.id]!==f.official);
 const dirty=()=>fields.some(f=>values[f.id]!==stored[f.id]);
 const valid=f=>{const n=values[f.id];return Number.isFinite(n)&&n>=f.min&&n<=f.max&&Math.abs(n/f.step-Math.round(n/f.step))<1e-7};
 function issue(){
  const bad=fields.find(f=>!valid(f));
  if(bad)return bad.entry+' · '+bad.label+' needs '+bad.min+'–'+bad.max+' in steps of '+bad.step+'.';
  for(let i=0;i<3;i++){
   const n=[0,1,2].reduce((s,k)=>s+values['odds.'+i+'.'+k],0);
   if(n!==100)return data.meta.grades[i]+' odds total '+n+'%. Adjust them to 100%.'
  }
  return ''
 }
 function msg(s,bad=false){const target=selector('#tuneStatus');target.textContent=s;target.classList.toggle('error',bad)}
 function status(){
  const count=diff().length;
  selector('#tuneCount').textContent='Changes ('+count+')';
  selector('#tuneReset').disabled=!count;
  selector('#tuneSave').disabled=!dirty();
  selector('#tunePublish').disabled=!count;
  const error=issue();
  msg(error||(dirty()?'Unsaved changes':count?'Saved in this browser · '+count+' local '+(count===1?'change':'changes'):'Using published settings'),!!error)
 }
 function entryFor(f){return data[f.cat]?.find(e=>e.name===f.entry)}
 const notes={charms:'Prices follow rarity. Clear a custom price to use the automatic price again.',edits:'Auto rolls a tier for each offer. A fixed rarity sets its strength and price.',streaks:'Auto rolls a tier. Common grants 1 level, Rare grants 2 and Legendary grants 3.',animals:'All colors change together. A fixed rarity puts the animal in packs without removing starter copies. Badges and enhancements can raise its tier.',courses:'Opening speed is a percentage of the route per turn. The guided route has its own course.',guide:'These settings apply to new runs. The guided route keeps its five-segment meter.',packs:'Auto varies the grade. A fixed grade sets the price and odds. Each row of odds must total 100%.',bosses:'100% uses the route’s normal opening speed. Boss abilities still apply.'};
 function draw(){
  const list=selector('#tuneList'),q=selector('#tuneSearch').value.trim().toLowerCase();
  const chosen=filter==='changed'?diff():fields;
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
  for(const row of grouped.values()){
   const first=row[0],entry=entryFor(first);
   const icon=entry?.art||data.meta.coin;
   const description=first.cat==='edits'&&entry?.rules?entry.rules[Math.max(0,values[first.id]-1)]:entry?.desc;
   const desc=description&&!['guide','animals','packs'].includes(first.cat)?'<p>'+esc(description)+'</p>':'';
   blocks.push('<section class="settingBlock"><div class="settingHead"><div class="settingArt">'+icon+'</div><div><small>'+esc(groups[first.cat])+'</small><h3>'+esc(first.entry)+'</h3></div></div>'+desc+row.map(f=>{
    const changed=values[f.id]!==f.official;
    if(f.tierPrices){
     const price=f.tierPrices[values[f.tierKey]],published=f.official||f.tierPrices[fields.find(t=>t.id===f.tierKey).official];
     return '<label class="settingLine'+(changed?' touched':'')+'"><span>'+esc(f.label)+'<small>Published '+published+(f.official?'':' · Auto')+'</small></span>'+
      '<input type="number" min="1" max="'+f.max+'" inputmode="numeric" data-field="'+esc(f.id)+'" data-price-for="'+esc(f.tierKey)+'" aria-label="'+esc(f.entry)+' · Price (coins)" placeholder="Auto '+price+'" value="'+(values[f.id]||'')+'">'+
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
   }).join('')+'</section>')
  }
  list.innerHTML=blocks.join('');list.scrollTop=0;
  selector('#tuneAll').hidden=!focus;
  selector('#tuneGroup').value=filter==='changed'?'':filter;
  selector('#tuneCount').setAttribute('aria-pressed',filter==='changed');
  status()
 }
 function leave(){
  if(dirty()&&!confirm('Discard unsaved balance changes?'))return;
  dlg.close();cleanLink()
 }
 function cleanLink(){
  const u=new URL(location.href);
  for(const k of ['tutorial-editor','balance'])u.searchParams.delete(k);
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
 function open(cat='guide',name=''){
  filter=cat;focus=name;values={...stored};
  dlg.innerHTML='<div class="tuneBar"><h2 id="tuneTitle">Game balance</h2><button id="closeTune" aria-label="Close balance">✕</button></div>'+
  '<div class="tuneFilters"><input type="search" placeholder="Search settings" aria-label="Search settings" id="tuneSearch"><select id="tuneGroup" aria-label="Category"><option value="" disabled>Category</option>'+Object.entries(groups).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><button id="tuneCount"></button></div>'+
  '<button id="tuneAll">‹ All '+esc(groups[filter])+'</button><div id="tuneList"></div>'+
  '<div class="tuneFoot"><div role="status" id="tuneStatus"></div><div><button id="tuneReset">Reset all</button><button id="tunePublish">Publish</button><button id="tuneSave" class="bright">Save</button></div><p>Save for this browser, then open Play to start a new run. Publish for everyone via GitHub.</p></div>';
  dlg.oncancel=e=>{e.preventDefault();leave()};selector('#closeTune').onclick=leave;
  selector('#tuneSearch').oninput=()=>{focus='';if(filter==='changed')filter='guide';draw()};
  function select(k){filter=k;focus='';selector('#tuneSearch').value='';draw()}
  selector('#tuneGroup').onchange=e=>select(e.target.value);
  selector('#tuneCount').onclick=()=>select(filter==='changed'?'guide':'changed');
  selector('#tuneAll').onclick=()=>select(filter);
  selector('#tuneList').oninput=e=>{
   const el=e.target,key=el.dataset.field;if(!key)return;
   if(el.tagName==='SELECT'){
    values[key]=Number(el.value);el.dataset.tone=el.selectedOptions[0].textContent;
    const price=el.closest('.settingBlock').querySelector('[data-price-for]');
    if(price)price.placeholder='Auto '+fields.find(x=>x.id===price.dataset.field).tierPrices[values[key]]
   }else if(el.dataset.priceFor&&el.value===''&&!el.validity.badInput)values[key]=0;
   else values[key]=Number.isFinite(el.valueAsNumber)?el.valueAsNumber:null;
   const f=fields.find(x=>x.id===key),row=el.closest('.settingLine');
   if(f.cat==='edits'&&entryFor(f)?.rules)row.closest('.settingBlock').querySelector('p').textContent=entryFor(f).rules[Math.max(0,values[key]-1)];
   row.classList.toggle('touched',values[key]!==f.official);row.querySelector('button').disabled=values[key]===f.official;
   status()
  };
  selector('#tuneList').onclick=e=>{
   const key=e.target.dataset.undo;if(!key)return;e.preventDefault();
   const y=selector('#tuneList').scrollTop;values[key]=fields.find(x=>x.id===key).official;draw();selector('#tuneList').scrollTop=y
  };
  selector('#tuneReset').onclick=()=>{if(confirm('Reset all local settings to the published values? Click Save to apply.')){for(const f of fields)values[f.id]=f.official;draw()}};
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
  const list=fields.filter(f=>f.cat===e.cat&&f.entry===e.name);
  const cat=e.id==='guide/routes-bosses'?'courses':e.cat==='rewards'&&e.num===9?'guide':e.cat;
  const name=cat==='courses'?'':e.cat==='rewards'?'Rest Stop':e.name;
  if(!list.length&&!['courses','packs'].includes(cat)&&cat!=='guide')return;
  if(cat==='guide'&&!fields.some(f=>f.cat===cat&&f.entry===name))return;
  const el=document.createElement('button');el.className='editNumbers';
  el.innerText=list.some(f=>f.value!==f.official)?'Edit balance · Local':'Edit balance';
  el.onclick=()=>open(cat,name);selector('#detail .body').prepend(el)
 }
 function launch(){
  const script=document.createElement('script');script.src=app;
  script.onload=()=>{
   for(const f of fields)stored[f.id]=f.value;
   if(previewFailed){try{Object.assign(stored,JSON.parse(raw)?.values)}catch{}}
   values={...stored};
   if(diff().length)button.textContent+=' · '+diff().length;
   button.onclick=()=>open();tutorialButton.onclick=tutorial;
   button.disabled=tutorialButton.disabled=false;
   if(params.has('tutorial-editor'))tutorial();
   else if(params.has('balance'))open();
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
  if(!fields.some(f=>edits[f.id]!=null&&edits[f.id]!==f.official)){launch();return}
  // Run the same catalog code as the build, only for a browser with local edits.
  const frame=document.createElement('iframe');frame.hidden=true;frame.title='Local game data';
  frame.src='../?wiki-panel=balance';
  let ready=false;
  function load(){
   if(ready)return;ready=true;
   try{
    const d=frame.contentWindow.getLibrarySnapshot();
    for(const k of ['animals','edits','charms','badges','buses','disasters','bosses','ultimates','drops','enhancements','packs','streaks']){
     for(const item of data[k]){
      const next=d[k].find(x=>x.name===item.name);if(!next)continue;
      for(const key of ['desc','cost','duration','rules','stars','faces','rarity','grade','art'])if(key in next)item[key]=next[key];
      if(item.rules&&new Set(item.rules).size===1)delete item.rules
     }
    }
    data.rewards[9].name=d.rewards[9].name;
    Object.assign(data.meta,d.meta);fields=d.meta.fields
   }catch(e){previewFailed=true;console.warn('Local balance preview unavailable',e)}
   frame.remove();launch()
  }
  frame.onload=load;document.body.append(frame);setTimeout(load,4500)
 }
 queueMicrotask(start);
 return {context}
})();
