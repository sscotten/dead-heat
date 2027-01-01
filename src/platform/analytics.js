const playStats=(()=>{
 const endpoint='https://chzuhtmrowdlsxywtoly.supabase.co',publishable='sb_publishable_pDzLS6Xvkw8FyIml_VkXsA_ZyUlmhng';
 const pref='stampede:reports',playerKey=pref+':player',queue=pref+':pending:',day=86400000;
 const eligible=parent===window&&!wikiPanel&&location.origin==='https://sscotten.github.io'&&location.pathname.startsWith('/dead-heat/')&&/^[0-9a-f]{16}$/.test(gameRelease)&&/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(endpoint)&&publishable.startsWith('sb_publishable_');
 let enabled=true,seen=false,storage=true,controller=null,timer=0,delay=15000,lastLoss=0,lastLossItem="",lastLossLevel=1,lessonHand=0;
 try{const choice=localStorage.getItem(pref);seen=!!choice;enabled=choice!=='off'}catch{storage=false}
 const totals=new Map();
 const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(queue));
 function stop(){
  lastLoss=lessonHand=0;totals.clear();clearTimeout(timer);timer=0;controller?.abort();
  try{localStorage.removeItem(playerKey);keys().forEach(k=>localStorage.removeItem(k))}catch{}
 }
 // This browser code is independent of accounts, saves and gameplay randomness.
 const validCode=id=>/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
 function playerId(){
  if(!eligible||!enabled||!storage)return '';
  try{
   if(localStorage.getItem(pref)==='off')return '';
   let id=localStorage.getItem(playerKey);
   if(!validCode(id)){
    id=crypto.randomUUID();
    localStorage.setItem(playerKey,id)
   }
   return id
  }catch{storage=false;return ''}
 }
 function playerCode(){
  if(!username)return '';
  const id=playerId();
  return id?id.replaceAll('-','').slice(0,12).toUpperCase().match(/.{4}/g).join('-'):''
 }
 function saveName(value){
  // Prior anonymous activity must not acquire a name. Unsent counts remain aggregate.
  try{
   if(!savedName()){
    const old=localStorage.getItem(playerKey);
    if(old){
     for(const k of keys()){
      let batch;
      try{batch=JSON.parse(localStorage.getItem(k))}catch{continue}
      if(batch?.player_key!==old)continue;
      delete batch.player_key;delete batch.username;
      for(const row of batch.payload||[])if(Array.isArray(row)&&row.length===5)row.pop();
      localStorage.setItem(k,JSON.stringify(batch))
     }
     localStorage.removeItem(playerKey)
    }
   }
   localStorage.setItem(usernameKey,value)
  }catch{storage=false;stop()}
  username=value;
  if(enabled&&storage&&seen)schedule()
 }
 function note(){
  if(!storage)return 'Storage unavailable. No reports will be sent.';
  if(!eligible)return 'Reports only run on the live game.';
  return enabled?'The game team sees your username, ID and results. Turn off to clear the ID and unsent reports.':'Sharing is off. Turning it on gives this browser a new random ID.'
 }
 function control(){
  const code=playerCode();
  return (username?'<button id="editUsername" class="key" type="button"><span class="sfMini">'+fieldIcon('perk_loyal')+'</span>Username <b>'+tripText(username)+'</b><span class="sfHint">›</span></button>':'')+
   '<button type="button" class="key reportToggle" data-reports aria-pressed="'+enabled+'"><b>Share gameplay stats <span>'+(enabled?'On':'Off')+'</span></b><small>'+note()+'</small></button>'+
   '<div class="reportLinks"><button type="button" class="reportCode" aria-label="Copy browser ID" '+(code?'':'hidden')+' data-browser-id>ID '+code+'</button><a class="privacyJump" target="_blank" rel="noopener noreferrer" href="https://sscotten.github.io/dead-heat/privacy/">Privacy policy ↗</a></div>'
 }
 function paint(){
  for(const b of document.querySelectorAll('[data-reports]')){
   const label=b.parentElement.querySelector('[data-browser-id]'),code=label?playerCode():'';
   b.setAttribute('aria-pressed',String(enabled));b.querySelector('span').textContent=enabled?'On':'Off';
   b.querySelector('small').textContent=note();
   if(label){label.hidden=!code;label.textContent='ID '+code}
  }
 }
 document.addEventListener('click',async event=>{
  const b=event.target.closest('[data-browser-id]');
  if(!b)return;
  const code=playerCode();if(!code)return;
  try{
   await navigator.clipboard.writeText(code);
   if(!b.isConnected||!enabled||playerCode()!==code)return;
   b.textContent='ID copied ✓';setTimeout(()=>{if(b.isConnected)paint()},1200)
  }catch{b.textContent='ID '+code}
 });
 function notice(){
  seen=true;
  try{localStorage.setItem(pref,enabled?'on':'off')}catch{storage=false;stop()}
  paint()
 }
 document.addEventListener('click',event=>{
  if(!event.target.closest('[data-reports]'))return;
  enabled=!enabled;notice();if(!enabled)stop()
 },true);
 window.addEventListener('storage',e=>{
  if(e.key===playerKey){if(e.newValue)paint();return}
  if(e.key!==pref&&e.key!==null)return;
  enabled=e.newValue!=='off';seen=!!e.newValue;if(!enabled||!seen)stop();paint()
 });
 function active(){return eligible&&enabled&&seen&&storage&&!!username}
 function schedule(ms=15000){if(!timer&&active())timer=setTimeout(()=>{timer=0;flush()},ms)}
 function count(metric,item,level,n=1,unlock){
  if(!active()||!item||!Number.isSafeInteger(n)||n<=0)return;
  const key=[metric,item,Math.min(level,100)];if(unlock)key.push(unlock);
  const k=JSON.stringify(key);
  totals.set(k,Math.min(1000000,(totals.get(k)||0)+n));schedule()
 }
 function flush(){
  if(!active())return;
  try{
   if(localStorage.getItem(pref)!=='on'){stop();return}
   const now=Date.now(),pending=[];
   for(const key of keys()){
    const at=Number(key.slice(queue.length).split(':')[0]);
    if(!(at>now-7*day)||at>now+day)localStorage.removeItem(key);
    else pending.push(key)
   }
   pending.sort();
   // Newly earned vehicles travel with their standard run result.
   // Keep tutorial, shop and other counters on the original aggregate endpoint.
   const grouped=k=>['start','hands','Safe','Caught'].includes(JSON.parse(k)[0]);
   while(totals.size){
    const player=grouped(totals.keys().next().value);
    const entries=Array.from(totals).filter(([k])=>grouped(k)===player).slice(0,64),batch_id=crypto.randomUUID(),key=queue+now+':'+batch_id;
    const payload=entries.map(([k,n])=>{
     const [metric,item,level,unlock]=JSON.parse(k);
     return unlock?[metric,item,level,n,unlock]:[metric,item,level,n]
    });
    while(pending.length>=32)localStorage.removeItem(pending.shift());
    const batch={batch_id,build:gameRelease,payload};
    if(player){batch.player_key=playerId();batch.username=savedName();if(!batch.player_key||!batch.username){stop();return}}
    localStorage.setItem(key,JSON.stringify(batch));
    entries.forEach(([k])=>totals.delete(k));pending.push(key)
   }
   if(!pending.length||controller||!navigator.onLine)return;
   const key=pending[0],body=localStorage.getItem(key);
   if(!body)return;
   let batch;
   try{batch=JSON.parse(body)}catch{}
   if(!batch||(batch.player_key!==undefined&&(!validCode(batch.player_key)||batch.player_key!==localStorage.getItem(playerKey)))){
    localStorage.removeItem(key);schedule(1000);return
   }
   // Apply a rename to pending named reports without labeling legacy batches.
   if(batch.player_key&&batch.username){batch.username=savedName();if(!batch.username)return}
   const rpc=!batch.player_key?'stampede_submit':batch.payload.some(row=>row.length===5)?'stampede_run_submit':'stampede_player_submit';
   const request=controller=new AbortController(),timeout=setTimeout(()=>request.abort(),12000);
   fetch(endpoint+'/rest/v1/rpc/'+rpc,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',keepalive:true,signal:request.signal,headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify(batch)})
   .then(r=>{
    if(r.ok||r.status===400||r.status===413){localStorage.removeItem(key);delay=15000}
    else delay=Math.min(300000,delay*2)
   }).catch(()=>{delay=Math.min(300000,delay*2)}).finally(()=>{
    clearTimeout(timeout);controller=null;
    if(active()&&(pending.length>1||totals.size||delay>15000))schedule(delay>15000?delay:1000)
   })
  }catch{totals.clear()}
 }
 if(eligible){
  window.addEventListener('online',flush);window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  if(!enabled)stop();else if(active())schedule()
 }
 function run(metric,item,n=1,unlock){
  if(trip&&!practice&&!trip.lap&&trip.trial==null)count(metric,item,trip.gear+1,n,unlock)
 }
 function tutorial(action,hand=lessonHand){
  if(!practice||practice.replay)return;
  if(!seen)notice();
  if(action==='reach'&&lessonHand===hand)return;
  lessonHand=hand;count(action,'Hand '+hand,0);
  if(action!=='reach')lessonHand=0
 }
 return {control,saveName,notice,run,tutorial,offers(items){for(const o of items)if(!o.held)run('shown',pool[o.id]?.[0])},
  start(){
   if(!seen)notice();
   run('start',mount.name);
   if(trip.trial==null&&lastLoss&&Date.now()-lastLoss<60000)count('retry',lastLossItem,lastLossLevel);
   lastLoss=0
  },
  end(result,unlock){
   run(result,mount.name,1,unlock);
   if(unlock&&active())flush();
   if(result==='Caught'&&active()&&!trip.lap&&trip.trial==null&&!practice){
    run('cash',mount.name,coins);lastLoss=Date.now();lastLossItem=mount.name;lastLossLevel=trip.gear+1
   }
  }
 };
})();

