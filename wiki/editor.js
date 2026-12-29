'use strict';
const textTools=(()=>{
 const text=createStampedeText(), $=s=>dialog.querySelector(s);
 const dialog=document.createElement('dialog');
 dialog.id='wording';dialog.setAttribute('aria-label','Edit game text');document.body.append(dialog);
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const open=document.querySelector('#wordingOpen');
 let items=[],group='',query='',scroll=0,dirty=false;
 const header=(title,back=false)=>'<div class="wordTop">'+(back?'<button id="wBack">‹ Back</button>':'')+'<h2>'+title+'</h2><button aria-label="Close text editor" id="wClose">✕</button></div>';
 const saved=new Map(text.rows.map(e=>[e.from,e.to]));
 const official=new Map(text.official.map(e=>[e.from,e.to]));
 const local=()=>Array.from(new Set([...saved.keys(),...official.keys()])).filter(s=>saved.get(s)!==official.get(s));
 const payload=()=>({version:1,entries:Array.from(saved,([from,to])=>({from,to}))});
 function collect(groups){
  items=[];
  const add=(group,name,from,art='',type='Description')=>{
   if(typeof from==='string'&&from.trim()&&!items.some(x=>x.group===group&&x.name===name&&x.from===from))
    items.push({group,name,from,art,type})
  };
  for(const s of ['NEW RUN','Collection','Sanctuary','Progress','Run history','How to play','Settings','Quit game','PICK YOUR RIDE','UNLOCK GOAL','Choose difficulty','CHOOSE A ROUTE','SCOUT ROUTES','BOSS ROUTE','FACE BOSS','HIT THE ROAD','PREVIOUS HAND','PLAY','REDRAW','DRAW','DISCARD','REST STOP','MODS','PACKS','Reroll','Buy','Skip','Back','ALL SAFE!','View unlocks','Run stats','OUTRUN THE UNIVERSE','FINAL REST STOP','OPEN SHOP','Finish run'])add('Menus & buttons',s,s,'','Label');
  for(const [k,label] of Object.entries({...groups,roadblocks:'Roadblocks'})){
   if(!Array.isArray(data[k]))continue;
   for(const x of data[k]){
    const a=x.art||'';
    add(label,x.name,x.name,a,'Name');
    (x.rules||[x.desc]).forEach((s,i)=>add(label,x.name,s,a,x.rules?(k==='edits'?data.meta.rarities[i]:'Region '+(i+1)):'Description'));
    add(label,x.name,x.unlock,a,'Unlock goal')
   }
  }
  for(const f of data.meta.fields)if(f.goalText)add('Unlock goals',f.entry,f.goalText,'','Requirement');
 }
 function context(e){
  const button=document.createElement('button');
  button.className='editNumbers';button.textContent='Edit text';
  button.onclick=()=>show(e.name);
  document.querySelector('#detail .body').prepend(button)
 }
 function launch(){
  for(const e of flat){
   if(e.cat!=='guide')continue;
   for(const from of [e.name,e.desc,...(e.notes||[]).flat()])if(typeof from==='string'&&!from.includes('<')&&/[a-zA-Z]/.test(from))
    items.push({group:'Guide',name:e.name,from,art:e.art,type:'Guide'})
  }
  if(local().length)open.classList.add('localSettings');
  open.disabled=false;open.onclick=()=>show();
  text.watch(document.querySelector('main'));
  const url=new URL(location.href);
  if(url.searchParams.has('wording')){
   url.searchParams.delete('wording');history.replaceState(null,'',url);
   let state={};
   try{state=JSON.parse(sessionStorage.getItem('stampede:wording-ui'))||{};sessionStorage.removeItem('stampede:wording-ui')}catch{}
   show(state.query||'');group=state.group||'';scroll=state.scroll||0;home();
   $('.wordFoot span').textContent='Saved locally ✓'
  }
 }
 function show(term=''){
  query=term;group='';scroll=0;home();dialog.showModal()
 }
 function home(){
  dirty=false;dialog.classList.remove('picking');
  const groups=Array.from(new Set(items.map(x=>x.group)));
  dialog.innerHTML=header('Game text')+
   '<div class="wordFilters"><input type="search" id="wordFind" placeholder="Search names or wording" aria-label="Search text"><select id="wordGroup" aria-label="Section"><option value="">All sections</option><option value="@">Edited text</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join('')+'</select></div>'+
   '<div class="wordTools"><button id="pickText">⌖ Pick in game</button><button id="newText">+ Custom phrase</button><button id="tourText">Tutorial ↗</button></div>'+
   '<div id="wordRows"></div><div class="wordFoot"><span>'+local().length+' local changes</span><a href="../" target="_blank" rel="noopener">Play ↗</a><button class="wordSave" id="shareText">Publish & backup</button></div>';
  $('#wordFind').value=query;$('#wordGroup').value=group;
  $('#wordFind').oninput=e=>{query=e.target.value;scroll=0;list()};
  $('#wordGroup').onchange=e=>{group=e.target.value;scroll=0;list()};
  $('#newText').onclick=()=>edit();
  $('#pickText').onclick=pick;
  $('#tourText').onclick=()=>{dialog.close();document.querySelector('#tutorialOpen').click()};
  $('#shareText').onclick=share;
  list()
 }
 function list(){
  const changes=new Set([...saved.keys(),...official.keys()]);
  const extra=[...changes].filter(from=>!items.some(x=>x.from===from)).map(from=>({name:'Custom phrase',group:'Other',type:'Phrase',from}));
  const words=query.toLowerCase().trim().split(/\s+/);
  const found=[...extra,...items].filter(x=>x.from&&(!group||(group==='@'?changes.has(x.from):group===x.group))&&words.every(w=>[x.name,x.from,saved.get(x.from),x.group].join(' ').toLowerCase().includes(w)));
  const area=$('#wordRows');
  area.innerHTML=found.map((x,i)=>'<button class="wordRow" data-i="'+i+'"><span class="wordIcon">'+(x.art||'Aa')+'</span><span><small>'+esc(x.group)+' · '+esc(x.type)+(changes.has(x.from)?' · Edited':'')+'</small><b>'+esc(x.name)+'</b>'+(x.from!==x.name||saved.has(x.from)?'<span>'+esc(saved.get(x.from)||x.from)+'</span>':'')+'</span><strong>›</strong></button>').join('')||'<p>Nothing found. Pick text in the game or enter a custom phrase.</p>';
  area.scrollTop=scroll;
  area.onclick=e=>{
   const el=e.target.closest('[data-i]');if(!el)return;
   scroll=area.scrollTop;edit(found[el.dataset.i])
  }
 }
 function edit(item){
  const source=item?.from||'',current=saved.get(source)||source;
  dialog.innerHTML=header('Edit text',true)+'<div class="wordBody">'+
   '<h3>'+esc(item?.name||'Custom phrase')+'</h3><p>Changes every matching phrase in the game and library. Use the exact capitalization. Balance and unlock rules stay the same.</p>'+
   '<label>Original wording<textarea rows="3" id="originalText" '+(source?'readonly':'')+' placeholder="Paste the original phrase"></textarea></label>'+
   '<label>New wording<textarea rows="4" id="newWording" placeholder="Write your version"></textarea></label>'+
   '<div id="tokenHelp"></div><p id="wordError" role="alert"></p></div>'+
   '<div class="wordFoot"><button id="undoWords">Reset</button><span>Applies in this browser</span><button class="wordSave" id="saveWords">Save</button></div>';
  const before=$('#originalText'),after=$('#newWording');
  before.value=source;after.value=current;
  function help(){
   const s=before.value;
   $('#tokenHelp').innerHTML=/\{[1-9]\}/.test(s)?'Keep each numbered placeholder once. The game fills in live values.':
    /\d/.test(s)&&!saved.has(s)&&!official.has(s)&&s.match(/\d+(?:\.\d+)?/g).length<=9?'<button id="wNumbers">Use live numbers</button> Keep values in sync with Balance.':'';
   if($('#wNumbers'))$('#wNumbers').onclick=()=>{
    let n=0;
    const matches=s.match(/\d+(?:\.\d+)?/g),next=s.replace(/\d+(?:\.\d+)?/g,()=>'{'+(++n)+'}');
    if(saved.has(next)&&dirty&&!confirm('Load the saved version of this pattern?'))return;
    before.value=next;n=0;
    after.value=saved.get(next)||after.value.replace(/\d+(?:\.\d+)?/g,x=>x===matches[n]?'{'+(++n)+'}':x);
    help();dirty=true
   }
  }
  before.oninput=()=>{dirty=true;help()};
  after.oninput=()=>dirty=true;
  $('#undoWords').onclick=()=>{before.value=source;after.value=official.get(source)||source;dirty=true;help()};
  $('#saveWords').onclick=()=>{
   const from=before.value.trim(),to=after.value.trim();
   try{
    text.validate([{from,to}]);
    if(!source&&saved.has(from)&&!confirm('Replace the existing edit for this phrase?'))return;
    if(from===to)saved.delete(from);else saved.set(from,to);
    const entries=local().map(from=>({from,to:saved.get(from)||from}));
    if(entries.length)localStorage.setItem(text.key,JSON.stringify({version:1,entries}));
    else localStorage.removeItem(text.key);
    dirty=false;
    try{sessionStorage.setItem('stampede:wording-ui',JSON.stringify({query,group,scroll}))}catch{}
    const url=new URL(location.href);url.searchParams.set('wording','1');
    location.replace(url.href)
   }catch(err){$('#wordError').textContent=err.message}
  };
  help()
 }
 function share(){
  dialog.innerHTML=header('Publish text',true)+'<div class="wordBody"><h3>Share your changes</h3><p>Save updates this browser. Reload any open game to see your edits. Copy this file into chat or replace <b>wording.json</b> on GitHub and commit to main to update everyone.</p><textarea id="wordJSON" aria-label="Wording file" rows="10" readonly></textarea><div class="wordTools"><button id="copyWords" class="wordSave">Copy text</button><a target="_blank" rel="noopener" href="https://github.com/sscotten/dead-heat/edit/main/wording.json">Open GitHub ↗</a></div></div>';
  const box=$('#wordJSON');box.value=JSON.stringify(payload(),null,2)+'\n';
  $('#copyWords').onclick=async()=>{try{await navigator.clipboard.writeText(box.value);$('#copyWords').textContent='Copied'}catch{box.select();$('#copyWords').textContent='Select and copy'}}
 }
 function pick(){
  dialog.classList.add('picking');
  dialog.innerHTML='<div class="wordTop"><button id="wBack">‹ Back</button><span id="pickTip">Practice copy · Navigate, then pick text.</span><button class="wordSave" id="armPick">Pick text</button></div><iframe title="Game preview" id="gamePreview"></iframe>';
  const frame=$('#gamePreview'),b=$('#armPick'),tip=$('#pickTip');
  let armed=false;
  b.disabled=true;
  b.onclick=()=>{armed=!armed;b.textContent=armed?'Cancel':'Pick text';tip.textContent=armed?'Tap the words to edit.':'Navigate, then pick text.'};
  frame.onload=()=>{
   const doc=frame.contentDocument;
   if(!doc){tip.textContent='Use a custom phrase instead.';return}
   b.disabled=false;
   for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click']){
    frame.contentWindow.addEventListener(type,e=>{
     if(!armed)return;
     e.stopImmediatePropagation();
     if(type!=='click')return;
     e.preventDefault();
     const el=e.target,px=el.closest('.px[aria-label]'),caret=doc.caretRangeFromPoint?.(e.clientX,e.clientY)?.startContainer;
     const node=caret?.nodeType===3&&el.contains(caret)?caret:Array.from(el.childNodes).find(n=>n.nodeType===3&&n.data.trim());
     const from=(px?.getAttribute('data-word-source')||px?.getAttribute('aria-label')||(node&&(frame.contentWindow.stampedeSource?.(node)??node.data))||el.getAttribute('title')||'').trim();
     if(!/[a-zA-Z]/.test(from)){tip.textContent='Tap a word or label.';return}
     dialog.classList.remove('picking');edit(items.find(x=>x.from===from)||{name:'In-game text',from})
    },true)
   }
  };
  frame.src='../?pick-text=1'
 }
 const discard=()=>!dirty||confirm('Discard this wording change?');
 dialog.oncancel=e=>{if(!discard())e.preventDefault()};
 dialog.onclick=e=>{
  if(e.target.id==='wClose'&&discard())dialog.close();
  if(e.target.id==='wBack'&&discard())home()
 };
 dialog.onclose=()=>{dialog.replaceChildren();dialog.classList.remove('picking')};
 return {context,collect,launch,edited:s=>text.format(s)!==s}
})();
