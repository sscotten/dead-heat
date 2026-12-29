'use strict';
// Use Stampede's existing Google sessions. Storage checks the pinned Google
// identity on the server. Never use profile fields to decide who has access.
window.StampedeOwner=(()=>{
 const endpoint='https://chzuhtmrowdlsxywtoly.supabase.co',publishable='sb_publishable_pDzLS6Xvkw8FyIml_VkXsA_ZyUlmhng';
 const keys=['stampede:stats:auth:v1','stampede:auth:v1'];
 const storage=endpoint+'/storage/v1/object/',file='workbench.json';
 const clients=new Map();
 let bundle;
 function read(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
 }
 // Only the existing auth client handles token rotation. Never make a second
 // copy of a session or sign a player out just for visiting the wiki.
 async function session(key){
  const s=read(key);
  if(!s?.access_token||!s.user?.id)return null;
  if(s.expires_at*1000>Date.now()+30000)return s;
  if(!s.refresh_token)return null;
  if(!bundle)bundle=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.onload=resolve;script.onerror=()=>{bundle=null;reject(Error('auth'))};
   script.src='./session-client.js';document.head.append(script)
  });
  await bundle;
  if(!read(key)?.refresh_token)return null;
  if(!clients.has(key))clients.set(key,new StampedeAuth.AuthClient({
   url:endpoint+'/auth/v1',headers:{apikey:publishable},storageKey:key,
   detectSessionInUrl:false,persistSession:true,autoRefreshToken:false
  }));
  const {data}=await clients.get(key).getSession();
  return data.session
 }
 function watch(update){
  if(top!==window||location.origin!=='https://sscotten.github.io'||
     !/^\/dead-heat\/wiki\/(?:index\.html|sandbox\.html)?$/.test(location.pathname))return;
  const launch=location.pathname.endsWith('/sandbox.html');
  let seq=0,active=null,abort,timer;
  function hide(reason){
   active=null;update(null,reason)
  }
  function cancel(){
   ++seq;clearTimeout(timer);abort?.abort()
  }
  async function check(){
   cancel();
   const id=seq;
   if(active&&read(active.key)?.user?.id!==active.id)hide('checking');
   if(!navigator.onLine)return hide('offline');
   abort=new AbortController();
   const signal=abort.signal;
   const timeout=setTimeout(()=>{if(seq===id){cancel();hide('offline')}},25000);
   let reason='guest';
   try{
    for(const key of keys){
     if(seq!==id)return;
     try{
      const s=await session(key);
      if(seq!==id)return;
      if(!s?.access_token||!s.user?.id||!(s.expires_at*1000>Date.now()))continue;
      const current=()=>seq===id&&read(key)?.access_token===s.access_token&&s.expires_at*1000>Date.now();
      if(!current())continue;
      const headers={apikey:publishable,Authorization:'Bearer '+s.access_token};
      const request=(path,params)=>fetch(storage+path,{credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal,...params});
      // A filtered list is tiny. The wiki never downloads the private editor.
      const list=await request('list/stampede-lab',{method:'POST',headers:{...headers,'Content-Type':'application/json'},
       body:JSON.stringify({prefix:'',search:file,limit:1,offset:0})});
      if(!current())continue;
      if(!list.ok){reason=list.status>=500?'offline':'denied';continue}
      const rows=await list.json();
      if(!Array.isArray(rows)||!rows.some(row=>row.name===file&&row.id)){reason='denied';continue}
      if(!current())continue;
      const same=active?.key===key&&active.id===s.user.id;
      let html;
      if(launch&&!same){
       const response=await request('authenticated/stampede-lab/'+file,{headers});
       if(!response.ok){reason=response.status>=500?'offline':'denied';continue}
       const pack=await response.json();
       if(pack?.version!==1||typeof pack.html!=='string'||!pack.html.trim())throw Error('version');
       html=pack.html
      }
      if(!current())continue;
      if(!same){
       active={key,id:s.user.id};
       update({html})
      }
      timer=setTimeout(check,Math.max(1000,Math.min(2147483647,s.expires_at*1000-Date.now()-15000)));
      return
     }catch{reason='offline'}
    }
    if(seq===id)hide(reason)
   }finally{clearTimeout(timeout)}
  }
  addEventListener('storage',e=>{if(e.key===null||keys.includes(e.key))check()});
  addEventListener('online',check);
  addEventListener('offline',()=>{cancel();hide('offline')});
  addEventListener('pagehide',()=>{cancel();hide('checking')});
  addEventListener('pageshow',e=>{if(e.persisted)check()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  check()
 }
 return {watch}
})();
