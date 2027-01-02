// Steam can map a verified ticket to the same player_id on the server later.
// No platform credentials or device preferences are embedded in a save.
const cloudSave=(()=>{
 const root='https://chzuhtmrowdlsxywtoly.supabase.co',key='sb_publishable_pDzLS6Xvkw8FyIml_VkXsA_ZyUlmhng';
 const googleId='685161106183-vmmqarm95igkkcsldm6omhe92raaatsf.apps.googleusercontent.com';
 const authKey='stampede:auth:v1',linkKey='stampede:cloud:v1';
 const supported=parent===window&&!wikiPanel&&location.protocol==='https:'&&location.hostname==='sscotten.github.io'&&location.pathname.startsWith('/dead-heat/');
 const bytes=new TextEncoder();
 const fault=msg=>Object.assign(Error(msg),{friendly:true});
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const link=()=>get(linkKey);
 let client,googlePending,user,checking=false,again=false,timer,retry=10000,decision,info='',warning=false,epoch=0,applying=false,booted=false;
 function auth(){
  if(!client)client=new StampedeAuth.AuthClient({url:root+'/auth/v1',headers:{apikey:key},storageKey:authKey,detectSessionInUrl:false,persistSession:true,autoRefreshToken:true});
  return client
 }
 function sameAccount(){return user&&link()?.uid===user.id}
 function snapshot(){
  if(storageIssue||temporary||readCareer().rev!==profileRev)throw fault('Save changed or unavailable. Close other game tabs and reopen Backseat Buddies.');
  return profileStore.snapshot()
 }
 function checkLocalSave(text){
  try{return parseSave(text)}
  catch{throw fault('This device’s save couldn’t be verified. Download a backup and contact support.')}
 }
 async function encode(text){
  if(!window.CompressionStream)throw fault('Update your browser to use cloud saves.');
  const stream=new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  const bin=new Uint8Array(await new Response(stream).arrayBuffer());
  if(bin.length>524288)throw fault('This save is too large for the cloud. Keep a file backup.');
  let s='';
  for(let i=0;i<bin.length;i+=8192)s+=String.fromCharCode(...bin.subarray(i,i+8192));
  return btoa(s)
 }
 async function decode(body){
  try{
   if(!body||body.length>720000)throw Error();
   const data=Uint8Array.from(atob(body),c=>c.charCodeAt(0));
   const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
   const chunks=[];let total=0;
   for(;;){
    const {done,value}=await reader.read();if(done)break;
    if((total+=value.length)>16*1024*1024){await reader.cancel();throw Error()}
    chunks.push(value)
   }
   return parseSave(await new Blob(chunks).text())
  }catch{throw fault('Could not read this cloud save. Update the game and retry. Your local progress is safe.')}
 }
 // One round trip on a clean check. A stale upload returns the other version.
 async function rpc(revision,body=null){
  const {data,error}=await auth().getSession(),s=data?.session;
  if(error||!s||s.user.id!==user?.id)throw fault('Please reconnect your Google account.');
  const stop=new AbortController(),id=setTimeout(()=>stop.abort(),16000);
  try{
   const res=await fetch(root+'/rest/v1/rpc/stampede_sync_v1',{method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{apikey:key,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},
    body:JSON.stringify({p_revision:revision,p_body:body}),signal:stop.signal});
   if([401,403].includes(res.status))throw fault('Please reconnect your Google account.');
   if(res.status===429||res.status===507)throw fault('Cloud limit reached. Progress is saved on this device.');
   if(!res.ok)throw Error();
   const result=await res.json();
   if(!Number.isSafeInteger(result?.revision)||result.revision<0)throw Error();
   return result
  }finally{clearTimeout(id)}
 }
 function mark(meta,text,digest){
  const {refuge}=JSON.parse(text);
  localStorage.setItem(linkKey,JSON.stringify({uid:user.id,version:meta.revision,hash:digest,time:meta.saved,
   base:{wins:refuge.wins,counts:refuge.residents.map(x=>[x.species,x.n])}}));
  retry=10000;decision=null;status('Up to date')
 }
 // Keep both originals outside localStorage before replacing or combining saves.
 function archive(pair){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('stampede-recovery',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('copies');
   req.onerror=req.onblocked=()=>reject(fault('Allow storage before replacing your save.'));
   req.onsuccess=()=>{
    const db=req.result,t=db.transaction('copies',pair?'readwrite':'readonly'),store=t.objectStore('copies');
    const request=pair?store.put(pair,user.id):store.get(user.id);
    t.oncomplete=()=>{db.close();resolve(request.result)};
    t.onabort=()=>{db.close();reject(fault('Could not back up both saves. Free some device storage first.'))}
   }
  })
 }
 function combine(a,b,base){
  // Prefer a for run state and decoration. Do not replay rewards or count the same run twice.
  const c=a.career,d=b.career,r=a.refuge,s=b.refuge;
  const runs=new Map(d.log.map(x=>[x.start??x.at,x]));
  const shared=c.log.some(x=>runs.has(x.start??x.at))||!!(c.active&&c.active.info.start===d.active?.info.start);
  for(const x of c.log){
   const k=x.start??x.at,y=runs.get(k);
   const progress=r=>r.endless?.distance??r.endless?.routes??0;
   if(!y||x.outcome==='Safe'&&(progress(x)>progress(y)||progress(x)===progress(y)&&(x.endless?.at??x.at)>=(y.endless?.at??y.at))||y.outcome!=='Safe'&&x.at>=y.at)runs.set(k,x)
  }
  c.log=[...runs.values()].sort((x,y)=>y.at-x.at);
  for(const k of ['clears','mastery','catalogRead','goalBest','found','earnedMods','earnedItems','achievements']){
   for(const [id,n] of Object.entries(d[k]||{})){
    const m=c[k]??={};
    if(!(id in m)||Number(n)>Number(m[id]))m[id]=n
   }
  }
  if(c.active&&!c.active.info.lap&&runs.has(c.active.info.start))delete c.active;
  const total=(x,y,prior)=>prior!=null?Math.max(x,y,x+y-prior):shared?Math.max(x,y):x+y;
  r.wins=total(r.wins,s.wins,base?.wins);
  const before=new Map(base?.counts);
  for(const item of s.residents){
   const row=r.residents.find(x=>x.species===item.species);
   if(!row){r.residents.push(item);continue}
   row.n=total(row.n,item.n,base?(before.get(row.species)||0):null);
   row.colors=[...new Set([...row.colors,...item.colors])];
   if(item.rareAt&&(!row.rareAt||row.rareAt>item.rareAt))row.rareAt=item.rareAt
  }
  return a
 }
 function canApply(){return !trip&&!practice&&phase==='stable'&&!!$('#portSettings,#cloudDesk,#titleCloud')&&!document.hidden}
 function install(doc,raw,result,text,digest){
  if(!canApply()||snapshot()!==raw)throw fault('Progress changed. Return to the main menu and sync again.');
  installCareer(doc);
  mark(result,text,digest);applying=true;location.reload()
 }
 function status(message,alert=false){
  info=message;warning=alert;
  const label=$('#cloudStatus');
  if(label){label.textContent=message;label.classList.toggle('cloudWarn',alert)}
  const title=$('#titleCloud .cloudState');if(title)title.textContent=decision?'Review':user?alert?'Paused':'On':'Off';
  const settings=$('#portSettings');
  if(settings){settings.classList.toggle('syncAlert',!!decision||!!user&&alert);settings.title=message}
 }
 function schedule(ms=2200){
  if(!booted||!user||applying||decision)return;
  clearTimeout(timer);timer=setTimeout(()=>sync(),ms)
 }
 function changed(){
  if(!user||!booted||applying)return;
  if(decision){decision=null;status('Changes to review',true)}
  if(checking)again=true;
  else{status(navigator.onLine?'Saving…':'Offline · saved here');schedule()}
 }
 function showConflict(raw,remote,result){
  decision={raw,remote,result};status('Choose your progress',true);
  if($('#cloudDesk')||canApply()&&$('#portSettings'))desk()
 }
 async function sync(choice){
  if(!user||applying)return;
  if(checking){again=true;return}
  clearTimeout(timer);checking=true;again=false;
  const sequence=epoch,owner=user.id;
  const valid=()=>sequence===epoch&&user?.id===owner;
  try{
   if(!navigator.onLine){status('Offline · saved here');return}
   status('Checking…');
   const raw=snapshot(),history=link();
   const linked=history?.uid===owner;
   const digest=await hash(raw),dirty=linked&&history.hash!==digest;
   let text=raw,revision=linked?history.version:0,upload=dirty,replace=false;
   if(choice){
    const pair=decision;
    if(!pair||!canApply()||raw!==pair.raw)throw fault('Progress changed. Check both saves again.');
    revision=pair.result.revision;
    if(pair.remote){
     await archive({local:raw,cloud:JSON.stringify(pair.remote)});
     const remote=structuredClone(pair.remote);
     const local=checkLocalSave(raw);
     const target=choice.endsWith('Cloud')?remote:local,other=target===remote?local:remote;
     const merged=choice.startsWith('combine')?combine(target,other,linked?history.base:null):target;
     text=JSON.stringify(merged);replace=text!==raw
    }
    upload=choice!=='onlyCloud';
   }
   if(upload)checkLocalSave(text);
   const body=upload?await encode(text):null;
   if(!valid()||choice&&(!canApply()||snapshot()!==raw))return;
   const result=await rpc(revision,body);
   if(!valid())return;
   if(result.body){
    const remote=await decode(result.body);
    if(!valid())return;
    const remoteText=JSON.stringify(remote),remoteHash=await hash(remoteText);
    if(!valid())return;
    if(snapshot()!==raw){again=true;return}
    if(remoteHash===digest){mark(result,raw,digest);return}
    if(!choice&&linked&&!dirty&&!canApply()){
     status('New cloud save · return to the menu',true);return
    }
    if(!choice&&linked&&!dirty&&canApply()){
     await archive({local:raw,cloud:remoteText});
     if(!valid())return;
     install(remote,raw,result,remoteText,remoteHash);return
    }
    showConflict(raw,remote,result);return
   }
   if(result.conflict||!result.revision){
    if(snapshot()!==raw){again=true;return}
    showConflict(raw,null,result);return
   }
   if(upload?result.revision!==revision+1:result.revision!==revision)throw Error();
   const hashAfter=text===raw?digest:await hash(text);
   if(!valid())return;
   if(replace)return install(JSON.parse(text),raw,result,text,hashAfter);
   mark(result,text,hashAfter);
   if(snapshot()!==raw)again=true
  }catch(e){
   if(!valid())return;
   status(e.friendly?e.message:'Cloud unavailable · saved here. Will retry.',true);
   if(!e.friendly&&!decision){retry=Math.min(300000,retry*2);schedule(retry)}
  }finally{
   checking=false;
   if(valid()&&!applying){
    if($('#cloudDesk')&&!$('#cloudLogin'))desk();
    if(again)schedule(400)
   }
  }
 }

 const cloudIcon='<svg viewBox="0 0 32 24" aria-hidden="true"><path fill="#89c9ff" d="M1 12h3V9h4V5h3V2h10v3h3v4h4v3h3v8h-3v2H4v-2H1z"/><path fill="#d9f5ff" d="M4 12h4V9h3V5h10v2H13v4H9v3H4z"/><path fill="#5593da" d="M4 19h24v-2h3v3h-3v2H4z"/><path fill="#271f54" d="M12 13h2v-2h2V9h2v2h2v2h2v2h-4v5h-3v-5h-3z"/></svg>';
 const button=(id,label,primary=false)=>'<button class="'+(primary?'action':'key')+'" data-cloud="'+id+'">'+label+'</button>';
 function card(doc,name){
  const c=doc.career,a=c.active?.info;
  const when=a?.at||c.log[0]?.at,mods=Object.keys(c.earnedMods||{}).length;
  const summary=a?tripText(stable[a.ride].name)+' '+difficultyBadge(a.gear,true)+'<br>'+a.wins+'/12 · '+a.hands+' hands':'No active run';
  return '<div class="cloudCard"><b>'+name+'</b><div class="cloudArt">'+(a?rideIcon(a.ride):fieldIcon('log'))+'</div><strong>'+summary+'</strong><span>'+c.log.length+(c.log.length===1?' run':' runs')+' · '+c.log.filter(r=>r.outcome==='Safe').length+' wins</span><span>'+mods+(mods===1?' Mod':' Mods')+' earned</span><span>'+doc.refuge.residents.reduce((sum,x)=>sum+x.n,0)+' rescued</span>'+(when?'<span class="cloudDate">'+tripText(new Date(when).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))+'</span>':'')+'</div>'
 }
 function choices(){
  const local=JSON.parse(decision.raw),remote=decision.remote;
  if(!remote)return '<p>No cloud save yet. Use this device’s progress for this account?</p>'+card(local,'This device')+button('onlyLocal','Create cloud save',true);
  const empty=!local.career.log.length&&!local.career.active&&!local.refuge.residents.length&&!Object.keys(local.career.clears).length&&!Object.keys(local.career.earnedMods||{}).length;
  const running=(a,b)=>a.active&&(a.active.info.lap||!b.log.some(r=>r.start===a.active.info.start));
  const here=running(local.career,remote.career),there=running(remote.career,local.career),both=here&&there;
  const merge=empty?'':'<p>Combine history and unlocks. '+(both?'Which run should continue?':'Keep '+(here?'this device’s run':there?'the cloud run':'the current Sanctuary layout')+' and the highest rescue totals for shared runs.')+'</p>'+
   (both?'<div class="cloudPair">'+button('combineLocal','Keep device run',true)+button('combineCloud','Keep cloud run',true)+'</div>':button(there?'combineCloud':'combineLocal','Combine progress',true));
  return '<div class="cloudPair">'+card(local,'This device')+card(remote,'Cloud')+'</div>'+merge+
   (empty?button('onlyCloud','Load cloud save',true):'<div class="cloudPair">'+button('onlyLocal','Use device only')+button('onlyCloud','Use cloud only')+'</div>')+
   '<small>Both originals are backed up on this device before you choose. Only one run can be active.</small>'
 }
 function frame(title,body,back=portSettings){
  sheet('<section class="accessMenu" id="cloudDesk"><header>'+menuReturn('cloudBack')+'<h2>'+title+'</h2>'+cloudIcon+'</header>'+body+'<small class="cloudContact"><a class="privacyJump" target="_blank" rel="noopener noreferrer" href="https://sscotten.github.io/dead-heat/privacy/">Privacy policy ↗</a><span>Help · sunsfan@doubleedge.gg</span></small></section>',true);
  $('#cloudBack').onclick=back;
  for(const b of all('#cloudDesk [data-cloud]'))b.onclick=()=>command(b.dataset.cloud)
 }
 function desk(){
  const linked=sameAccount();
  const intro='<div class="cloudWelcome"><div>'+starAnimal(1)+cloudIcon+starAnimal(19)+'</div><b>One save across devices</b><p>Continue your run on your phone or PC. History, unlocks and your Sanctuary travel with you.</p></div>';
  const note='<div id="cloudStatus" role="status" class="'+(warning?'cloudWarn':'')+'">'+tripText(info)+'</div>';
  if(!user){
   frame('Cloud saves',intro+note+(supported?button('login','Connect Google',true):'<p>Open the published game to sign in.</p>')+
    '<small>Optional. Signing in shares basic account details with Supabase. Linking stores your progress there. Play offline and sync when you reconnect.</small>'+button('files','Save backups ›'));
   return
  }
  const top='<b class="cloudUser">'+tripText(user.email)+'</b>'+note;
  const last=linked&&link()?.time?'<small>Last synced · '+tripText(new Date(link().time).toLocaleString())+'</small>':'';
  const actions=decision?choices():checking?'<p>Checking your progress…</p>':last+button('sync','Sync now',true)+'<small>Sync happens automatically. Wait for “Up to date” before switching devices. Offline changes stay here until you reconnect.</small>';
  frame(decision?'Review saves':'Cloud saves',top+actions+(checking?'':'<div class="cloudPair">'+button('files','Backups')+button('out','Sign out')+'</div>'));
  if(checking)for(const b of all('#cloudDesk button'))b.disabled=true;
  if(!checking){
   const el=$('#cloudDesk'),uid=user.id;
   archive().then(pair=>{
    if(pair&&el.isConnected&&uid===user?.id){
     const b=document.createElement('button');b.className='key';b.textContent='Previous save files ›';
     b.onclick=()=>{frame('Previous saves','<p>Copies from the last sync that replaced progress on this device.</p>'+button('deviceFile','Download device copy')+button('cloudFile','Download cloud copy')+'<small>Use Save backups to restore a downloaded copy.</small>',desk);
      for(const [id,field] of [['deviceFile','local'],['cloudFile','cloud']])$('[data-cloud="'+id+'"]').onclick=()=>downloadCareer(JSON.parse(pair[field]),field)};
     el.insertBefore(b,el.lastElementChild)
    }
   }).catch(()=>{})
  }
 }
 async function command(id){
  if(id==='files')return backupDesk(desk);
  if(id==='login')return login();
  if(id==='out'){
   frame('Sign out?','<p>This device keeps its current progress. Cloud sync will stop. Other devices stay linked.</p>'+button('disconnect','Sign out on this device',true),desk);return
  }
  if(id==='disconnect'){
   epoch++;clearTimeout(timer);decision=null;user=null;info='';warning=false;
   localStorage.removeItem(linkKey);
   try{await auth().signOut({scope:'local'})}catch{}
   localStorage.removeItem(authKey);desk();return
  }
  if(id==='sync'){decision=null;const job=sync();desk();await job;return}
  if(!decision||checking)return;
  if(id==='onlyLocal'&&decision.remote||id==='onlyCloud'){
   const cloud=id==='onlyCloud';
   frame('Confirm save','<p>'+(cloud?'Replace progress on this device with the cloud save?':'Replace your cloud save with this device’s progress?')+'</p><small>Both copies will be available under Previous save files.</small>'+button('confirm',cloud?'Load cloud save':'Replace cloud save',true),desk);
   $('[data-cloud="confirm"]').onclick=()=>execute(id);return
  }
  execute(id)
 }
 function execute(id){if(!decision||checking)return;const job=sync(id);desk();job.catch(()=>{})}
 function loadGoogle(){
  if(window.google?.accounts?.id)return Promise.resolve();
  if(!googlePending)googlePending=new Promise((resolve,reject)=>{
   const g=document.createElement('script');
   g.src='https://accounts.google.com/gsi/client';g.async=true;
   g.onload=resolve;g.onerror=()=>{googlePending=null;g.remove();reject(Error())};
   document.head.append(g)
  });
  return googlePending
 }
 async function login(){
  if(!supported)return;
  if(!navigator.onLine){status('Reconnect to sign in.',true);desk();return}
  const attempt=++epoch;
  frame('Connect Google','<p>Choose the same Google account on both devices. You can review your saves before linking.</p><div id="cloudLogin">Loading Google…</div><small>Google handles sign-in. Backseat Buddies never sees your password.</small>',desk);
  const host=$('#cloudLogin');
  try{
   const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
   const hashed=await hash(nonce);
   await loadGoogle();
   if(!host.isConnected)return;
   const g=window.google.accounts.id;
   g.initialize({client_id:googleId,nonce:hashed,auto_select:false,callback:async response=>{
    if(!host.isConnected||attempt!==epoch)return;
    host.textContent='Connecting…';$('#cloudBack').disabled=true;
    try{
     const {data,error}=await auth().signInWithIdToken({provider:'google',token:response.credential,nonce});
     if(error||!data.user)throw Error();
     user=data.user;decision=null;status('Checking…');desk();await sync()
    }catch{status('Sign-in failed. Try connecting again.',true);desk()}
   }});
   host.replaceChildren();g.renderButton(host,{theme:'outline',size:'large',shape:'pill',text:'signin_with',width:Math.min(280,host.clientWidth-6)})
  }catch{if(host.isConnected)host.textContent='Google is unavailable. Check your connection and try again.'}
 }
 async function start(){
  if(!supported||booted)return;
  booted=true;
  window.addEventListener('stampede-save',changed);
  window.addEventListener('online',()=>user?schedule(250):restore());
  window.addEventListener('focus',()=>{if(canApply())schedule(500)});
  setInterval(()=>{if(user&&$('#portSettings')&&canApply()&&!checking&&!decision)schedule(100)},120000);
  window.addEventListener('offline',()=>{if(user)status('Offline · saved here')});
  document.addEventListener('visibilitychange',()=>schedule(document.hidden?0:200));
  window.addEventListener('pageshow',e=>{if(e.persisted)schedule(100)});
  window.addEventListener('storage',e=>{
   if(e.key===authKey&&user&&get(authKey)?.user?.id!==user.id){
    epoch++;user=null;decision=null;clearTimeout(timer);status('Sign-in changed. Reopen the game.',true);if($('#cloudDesk'))desk()
   }
  });
  await restore()
 }
 async function restore(){
  if(!get(authKey)||!navigator.onLine){if(get(authKey))status('Offline · saved here');return}
  const seq=epoch;
  try{
   const {data}=await auth().getSession();
   if(seq!==epoch)return;
   if(!data.session)throw Error();
   user=data.session.user;await sync()
  }catch{status('Reconnect Google to resume syncing.',true)}
 }
 function menu(){
  if(!booted||!user)return;
  status(info,warning);
  if(!decision)schedule(300)
 }
 return {start,desk,menu,paint:()=>status(info,warning)}
})();


