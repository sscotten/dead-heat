'use strict';
function editTutorial(back,initial=''){
 const originalCancel=modal.oncancel;
 const clone=source=>JSON.parse(JSON.stringify(source));
 const defaults=row=>({...row.fields,...publishedTutorial[row.id]});
 let draft=clone(myTutorial),index=Math.max(0,tutorialSteps.findIndex(step=>step.id===initial)),secondary=false,focusedField='body';
 const fieldsOf=row=>({...defaults(row),...draft[row.id]});
 function overrides(local,forExport=false){
  const steps={};
  for(const row of tutorialSteps){
   const base=forExport?row.fields:defaults(row);
   const edits={...defaults(row),...local[row.id]};
   for(const [k,v] of Object.entries(edits))if(v!==base[k])(steps[row.id]??={})[k]=v
  }
  return steps
 }
 const dirty=()=>JSON.stringify(overrides(draft))!==JSON.stringify(overrides(myTutorial));
 function leave(){
  if(secondary)return showForm();
  if(dirty()&&!confirm('Discard your unsaved tutorial edits?'))return;
  modal.oncancel=originalCancel;back()
 }
 function panel(inner){
  sheet('<div id="tutor">'+inner+'</div>');
  modal.oncancel=e=>{e.preventDefault();leave()};
 }
 function message(text,error=false){
  const el=$('#tutorStatus');el.textContent=text;el.classList.toggle('tutorError',error)
 }
 const fieldId=k=>'tutor-'+k;
 function status(){
  $('#tutorSave').disabled=!dirty();
  const count=Object.keys(overrides(draft)).length;
  message(dirty()?'Unsaved changes':count?count+' edited step'+(count===1?'':'s')+' on this device':'Using published text')
 }
 function updateRow(){
  const row=tutorialSteps[index];
  const edited=!!overrides(draft)[row.id];
  $('#tutorReset').disabled=!edited;
  $('#tutorialList [data-index="'+index+'"]').classList.toggle('edited',edited);
  status();
  const body=$('#tutor-body');
  body.style.height='auto';body.style.height=Math.min(245,body.scrollHeight+3)+'px';
  const sample=$('#tutorSample');
  if(sample){
   const copy=tutorialCopy(row.id,{},draft);
   sample.textContent=(copy.title?copy.title+'\n':'')+copy.body
  }
 }
 function valid(allSteps=false){
  for(const row of allSteps?tutorialSteps:[tutorialSteps[index]]){
   for(const [key,value] of Object.entries(fieldsOf(row))){
    try{checkTutorialField(row,key,value)}catch(err){
     const i=tutorialSteps.indexOf(row);
     if(index!==i){index=i;showForm()}
     $('#'+fieldId(key)).focus();message(err.message,true);return false
    }
   }
  }
  return true
 }
 function save(){
  if(!valid(true))return false;
  const steps=overrides(draft);
  try{
   if(!Object.keys(steps).length)localStorage.removeItem(tutorialStorage);
   else localStorage.setItem(tutorialStorage,JSON.stringify({version:1,steps}))
  }catch{
   message('Browser storage unavailable. Export a backup instead.',true);return false
  }
  myTutorial=steps;draft=clone(steps);status();message('Saved on this device');return true
 }
 function showForm(){
  secondary=false;focusedField='body';
  const row=tutorialSteps[index],fields=fieldsOf(row),edited=overrides(draft);
  let list='',options='',group='';
  tutorialSteps.forEach((r,i)=>{
   if(r.chapter!==group){
    if(group)options+='</optgroup>';
    group=r.chapter;options+='<optgroup label="'+group+'">';
    list+='<div>'+group+'</div>'
   }
   const number=String(i+1).padStart(2,'0');
   options+='<option value="'+i+'" '+(index===i?'selected':'')+'>'+number+' · '+r.name+'</option>';
   list+='<button data-index="'+i+'" class="'+(edited[r.id]?'edited':'')+'" aria-current="'+(i===index?'step':'false')+'"><span>'+number+'</span>'+r.name+'</button>'
  });
  const input=k=>{
   const [label,max]=tutorialFields[k],attr='id="'+fieldId(k)+'" maxlength="'+max+'"';
   return '<label>'+label+(k==='body'?'<textarea rows="4" '+attr+'></textarea>':'<input type="text" '+attr+'>')+'</label>'
  };
  const tokens=Object.keys(row.examples);
  panel('<header><button id="tutorBack">‹ Wiki</button><h2>Tutorial Editor</h2><button id="tutorShare">Publish</button></header>'+
   '<div class="tutorLayout"><nav id="tutorialList" aria-label="Tutorial steps">'+list+'</nav>'+
   '<section class="tutorForm"><div class="tutorStep"><button aria-label="Previous step" id="tutorPrev">‹</button>'+
   '<div><small>'+row.chapter+' · '+(index+1)+' / '+tutorialSteps.length+'</small><strong>'+row.name+'</strong>'+
   '<select id="tutorSelect" aria-label="Choose a tutorial step">'+options+'</optgroup></select></div>'+
   '<button aria-label="Next step" id="tutorNext">›</button></div>'+
   input('title')+input('body')+
   (tokens.length?'<div class="tutorTokens"><small>Insert live value</small>'+tokens.map(key=>'<button data-insert="'+key+'">{'+key+'}</button>').join('')+'</div>':'')+
   '<div class="tutorExtra">'+Object.keys(fields).slice(2).map(input).join('')+'</div>'+
   (['meet','card'].includes(row.id)?'':'<aside class="tutorExample"><small>Sample in game</small><div id="tutorSample"></div></aside>')+
   '<div class="tutorActions"><button id="tutorReset">Reset to default</button><button id="tutorPreview">Preview</button><button class="primary" id="tutorSave">Save</button></div>'+
   '<div role="status" id="tutorStatus"></div></section></div>');
  $('#tutorBack').onclick=leave;
  $('#tutorShare').onclick=()=>{if(valid(true))share()};
  $('#tutorSave').onclick=save;
  $('#tutorPreview').onclick=()=>{if(valid())preview()};
  $('#tutorReset').onclick=()=>{delete draft[row.id];showForm()};
  for(const [key,value] of Object.entries(fields)){
   const el=$('#'+fieldId(key));el.value=value;
   el.onfocus=()=>{focusedField=key};
   el.oninput=()=>{(draft[row.id]??={})[key]=el.value;updateRow()}
  }
  for(const chip of all('#tutor [data-insert]'))chip.onclick=()=>{
   const input=$('#'+fieldId(focusedField)),text='{'+chip.dataset.insert+'}';
   if(input.value.length+text.length-(input.selectionEnd-input.selectionStart)>input.maxLength)return message('Make more room for the value.',true);
   input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');input.focus();input.oninput()
  };
  const go=i=>{index=i;showForm()};
  for(const btn of all('#tutorialList button'))btn.onclick=()=>go(+btn.dataset.index);
  $('#tutorSelect').onchange=e=>go(+e.target.value);
  $('#tutorPrev').disabled=index===0;$('#tutorNext').disabled=index===tutorialSteps.length-1;
  $('#tutorPrev').onclick=()=>go(index-1);$('#tutorNext').onclick=()=>go(index+1);
  const current=$('#tutorialList [aria-current=step]');
  $('#tutorialList').scrollTop=current.offsetTop-$('#tutorialList').clientHeight*.4;
  updateRow()
 }
 function preview(){
  const row=tutorialSteps[index],copy=tutorialCopy(row.id,{},draft);
  secondary=true;
  const id=row.id,kind=['echo','otherEcho'].includes(id)?'echo':index<=tutorialSteps.findIndex(s=>s.id==='safeReplay')||['threat','effects'].includes(id)?'drive':'shop';
  const card=(name,s)=>collection.find(c=>c.s===s&&c.name===name)||cards.find(c=>c.name===name&&c.s===s);
  const scenes={
   colorPair:[[2,'Wolf'],[1,'Guppy'],[2,'Duck'],[0,'Gecko']],colorReady:[[2,'Wolf'],[2,'Duck'],[1,'Guppy'],[0,'Gecko']],
   pair:[[1,'Cat'],[0,'Duck'],[1,'Monkey'],[2,'Ant']],echoPair:[[0,'Monkey'],[1,'Robin'],[2,'Monkey'],[3,'Ant']],echo:[[0,'Monkey'],[2,'Monkey']],
   bench:[[3,'Duck'],[3,'Goose'],[3,'Bear'],[1,'Wolf']],frenzy:[[2,'Cat'],[2,'Monkey'],[2,'Wolf'],[2,'Bear']],
   previous:[[1,'Wolf'],[3,'Monkey'],[0,'Guppy'],[0,'Salmon']],continued:[[3,'Monkey'],[1,'Wolf'],[0,'Guppy'],[0,'Salmon']],
   replace:[[2,'Robin'],[2,'Duck'],[3,'Ant'],[0,'Gecko']],finale:Array(4).fill([1,'Wolf'])
  };
  const art=scenes[id]||(!['meet','card'].includes(id)&&row.art?[[['link','frenzy','replace','redraw'].includes(id)?2:0,row.art]]:[]);
  panel('<header><button id="tutorBack">‹ Edit</button><h2>Preview</h2><span>'+(index+1)+' / '+tutorialSteps.length+'</span></header>'+
   '<section class="tutorStage"><div id="lesson" data-lesson="'+kind+'"></div>'+
   '<div class="tutorArt">'+art.map(([s,n])=>card(n,s)).filter(Boolean).map(c=>face(id==='finale'?{...c,base:10}:c)).join('')+'</div></section>'+
   '<div class="tutorActions"><button id="tutorPrev">‹ Previous</button><button class="primary" id="tutorEdit">Edit text</button><button id="tutorNext">Next ›</button></div>'+
   '<div id="tutorStatus" role="status"><a style="background:none;border:0;box-shadow:none;color:inherit;text-decoration:underline;padding:0;min-height:0" href="wiki/tutorial/#'+({skipTour:'arrival',safeReplay:'arrivalSafe'}[id]||id)+'" target="_blank" rel="noopener">Live slideshow ↗</a></div>');
  const box=$('#tutor #lesson');
  box.innerHTML=tutorialMarkup(copy,['meet','card'].includes(id)?card('Monkey',2):null,id);
  if(copy.button)tutorialButton(box,{button:copy.button},showForm);
  $('#tutorBack').onclick=$('#tutorEdit').onclick=showForm;
  $('#tutorPrev').disabled=!index;$('#tutorNext').disabled=index===tutorialSteps.length-1;
  $('#tutorPrev').onclick=()=>{index--;preview()};
  $('#tutorNext').onclick=()=>{index++;preview()}
 }
 function share(){
  secondary=true;
  const json=JSON.stringify({version:1,steps:overrides(draft,true)},null,2)+'\n';
  panel('<header><button id="tutorBack">‹ Edit</button><h2>Publish & backup</h2></header>'+
   '<div class="tutorPublish"><p>Save keeps edits in this browser. To update the game for everyone, use a GitHub account with write access.</p>'+
   '<ol><li>Copy your wording, including unsaved edits.</li><li>Open GitHub, replace all of <b>tutorial.json</b> with the copied text and commit to <b>main</b>.</li></ol>'+
   '<div class="tutorActions"><button id="tutorCopy" class="primary">Copy text</button><a href="https://github.com/sscotten/dead-heat/edit/main/tutorial.json" target="_blank" rel="noopener noreferrer">Open GitHub ↗</a></div>'+
   '<details><summary>View file</summary><textarea id="tutorJSON" readonly rows="5" aria-label="Tutorial data"></textarea></details>'+
   '<div class="tutorActions"><button id="tutorDownload">Export file</button><button id="tutorImport">Import file</button><input type="file" id="tutorFile" accept=".json,application/json" hidden></div>'+
   '<button id="tutorClear">Reset all to default</button><div id="tutorStatus" role="status"></div></div>');
  $('#tutorBack').onclick=showForm;$('#tutorJSON').value=json;
  $('#tutorCopy').onclick=async()=>{
   try{await navigator.clipboard.writeText(json);if($('#tutorJSON'))message('Copied. Paste into tutorial.json on GitHub.')}
   catch{if(!$('#tutorJSON'))return;$('#tutor details').open=true;$('#tutorJSON').select();message('Copy the selected text manually.')}
  };
  $('#tutorDownload').onclick=()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
   a.download='tutorial.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  };
  $('#tutorClear').onclick=()=>{
   if(!confirm('Reset every step on this device to the published text?'))return;
   draft={};showForm();save()
  };
  $('#tutorImport').onclick=()=>$('#tutorFile').click();
  $('#tutorFile').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   try{
    if(file.size>100000)throw Error('Choose a smaller tutorial file.');
    const incoming=readTutorialFile(JSON.parse(await file.text()));
    if(!e.target.isConnected||!confirm('Replace your draft with this file? Save to keep it.'))return;
    draft=incoming;index=0;showForm();message('Imported. Save to keep these changes.')
   }catch(err){if(e.target.isConnected)message(err.message,true)}
  }
 }
 showForm()
}

