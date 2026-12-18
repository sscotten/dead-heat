
'use strict';
// Pages supplies these after embedding the published tutorial and balance.
const release = '__STAMP_RELEASE__';
const assets = /* STAMP_ASSETS */ {};
const scope = new URL(self.registration.scope);
const prefix = 'stampede:' + scope.pathname + ':';
const version = prefix + release;
const requestFor = name => new Request(new URL(name + '?build=' + release, scope), {
 cache:'no-store', credentials:'same-origin', redirect:'error', integrity:assets[name]
});
async function installGame(){
 const cache = await caches.open(version);
 // addAll commits as a batch. An interrupted download or mixed release
 // must leave the last working copy available, even with two open tabs.
 await cache.addAll(Object.keys(assets).map(requestFor));
 return cache;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 if(!assets['index.html'])throw Error('Run the Pages build before installing');
 try{await installGame()}
 catch(error){await caches.delete(version);throw error}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys()){
  if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 }
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 // Keep the wiki, its live game previews and any other pages network-only.
 const name=url.pathname.slice(scope.pathname.length)||'index.html';
 if(!Object.hasOwn(assets,name)||url.searchParams.has('wiki-panel')||url.searchParams.has('tutorial-editor'))return;
 event.respondWith((async()=>{
  const hit=await caches.match(requestFor(name),{cacheName:version}).catch(()=>null);
  return hit||fetch(req);
 })());
});
self.addEventListener('message',event=>{
 if(event.data!=='stampede-status')return;
 event.waitUntil((async()=>{
  let ready=false;
  try{
   const cache=await caches.open(version);
   if((await cache.keys()).length!==Object.keys(assets).length)await installGame();
   ready=true;
  }catch{}
  event.source?.postMessage({type:'stampede-release',release,ready});
 })());
});

