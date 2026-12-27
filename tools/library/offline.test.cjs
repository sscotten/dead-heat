
// Run after build.cjs with `node tools/library/offline.test.cjs`.
// Serve a copy of the built site in memory. No live accounts or saves are used.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const http=require('node:http');
const path=require('node:path');
const read=name=>require('node:fs').readFileSync(path.join(__dirname,'../../_site',name));
const sha=data=>createHash('sha256').update(data).digest('base64');
const html=read('index.html').toString(),worker=read('sw.js').toString();
const first=worker.match(/const release = '([a-f0-9]{16})'/)[1];
const second=first.split('').map(c=>(15-parseInt(c,16)).toString(16)).join('');
let release=first;
const server=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname.slice('/dead-heat/'.length)||'index.html';
 if(!['index.html','sw.js','manifest.webmanifest','bus-180.png','bus-192.png','bus-512.png'].includes(file))return res.writeHead(404).end();
 const page=html.replace(first,release);
 const content=file==='index.html'?page:file==='sw.js'?worker.replace(first,release).replace(sha(html),sha(page)):read(file);
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('png')?'image/png':file.endsWith('webmanifest')?'application/manifest+json':'text/html;charset=utf-8');
 res.setHeader('Cache-Control','max-age=600');
 res.end(content);
});
async function test(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=`http://127.0.0.1:${server.address().port}/dead-heat/`;
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.route('https://**/*',route=>route.abort());
  const open=async offline=>{
   const p=await ctx.newPage();
   const response=await p.goto(url,{waitUntil:'domcontentloaded'});
   assert.equal(response.fromServiceWorker(),offline);
   await p.waitForFunction(()=>navigator.serviceWorker.controller);
   await p.evaluate(()=>new Promise(resolve=>{
    const ready=e=>{if(e.data?.type==='stampede-release'&&e.data.ready){navigator.serviceWorker.removeEventListener('message',ready);resolve()}};
    navigator.serviceWorker.addEventListener('message',ready);navigator.serviceWorker.controller.postMessage('stampede-status')
   }));
   assert.equal(await p.evaluate(()=>gameRelease),release);
   return p;
  };
  const start=await open(false);
  await (await ctx.newCDPSession(start)).send('Network.clearBrowserCache');
  await ctx.setOffline(true);
  await start.close();
  const game=await open(true);
  await game.locator('#driverName').fill('OfflineDriver');
  await game.locator('#saveUsername').tap();
  for(const target of ['#skipIntro','#takeRide','[data-install]','#enter'])await game.locator(target).first().tap();
  await game.waitForFunction(()=>phase==='play');
  release=second;
  await ctx.setOffline(false);
  await game.waitForFunction(()=>pendingRelease);
  assert.deepEqual(await game.evaluate(()=>[gameRelease,phase,turn]),[first,'play',1]);
  await ctx.setOffline(true);
  await game.close();
  const updated=await open(true);
  assert.equal(await updated.evaluate(()=>localStorage.getItem('stampede:username')),'OfflineDriver');
  await updated.locator('#continueTrip').tap();
  await updated.waitForFunction(()=>phase==='play'&&turn===1);
  console.log('Verified offline launch, reconnect, deferred update and saved run.');
 }finally{await browser.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());

