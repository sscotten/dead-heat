const homeStyles=[['None','Lodge','Beacon','Arch'],['None','Fence','Lanterns','Flags']];
const homeCosts=[[0,1,25,100],[0,5,50,150]];
function persistHome(){
 try{profileStore.writeSanctuary(refuge);temporary=false;window.dispatchEvent(new Event('stampede-save'))}catch{temporary=true}
}
// Roll the rescue number once so looking around never rerolls a discovery.
// The first 99 rescues each have a 1% chance, with a guaranteed find at 100.
function homeRare(r){
 if(!Number.isInteger(r.rareAt)||r.rareAt<1||r.rareAt>100){
  const v=crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
  r.rareAt=Math.min(100,1+Math.floor(Math.log1p(-v)/Math.log(.99)))
 }
 return r.n>=r.rareAt
}
if(refuge.residents.some(r=>!r.rareAt)){refuge.residents.forEach(homeRare);persistHome()}
function homeList(t=-1){
 const known=new Map(refuge.residents.map(r=>[r.species,r]));
 const all=new Map(cards.map(c=>[c.species,c]));
 for(const r of known.values())if(!all.has(r.species))all.set(r.species,r);
 return [...all.values()].filter(c=>t===-1||c.type===t).sort((a,b)=>a.type-b.type||(a.base||1)-(b.base||1)).map(c=>{
  const r=known.get(c.species),n=r?.n||0;
  return {species:c.species,name:c.name,animal:c.animal,type:c.type,colors:r?.colors||[],n,rare:r?homeRare(r):false,shine:r?homeRare(r)&&!r.normal:false,tier:homeTiers.filter(x=>n>=x).length}
 })
}
function homeProgress(){
 const entries=homeList(),earned=new Set();
 for(const a of entries){
  if(a.rare)earned.add('Golden '+a.name);
  for(let i=0;i<a.tier;i++)earned.add(a.name+' · '+homeTitles[i])
 }
 for(let t=-1;t<5;t++){
  const list=t===-1?entries:entries.filter(a=>a.type===t),total=list.reduce((n,a)=>n+a.n,0);
  const name=homeBiomes[t]||'Valley';
  if(t>=0&&list.length&&list.every(a=>a.n))earned.add(name+' statue');
  if(t>=0)habitatPlans[t].forEach(([name],i)=>{if(habitatReady(i,total,list.filter(a=>a.n).length))earned.add(homeBiomes[t]+' · '+name)});
  homeCosts.forEach((costs,j)=>costs.forEach((cost,k)=>{if(k&&total>=cost)earned.add(name+' · '+homeStyles[j][k])}))
 }
 return earned
}
function homeNews(before){return [...homeProgress()].filter(x=>!before.has(x))}
function homeDecor(t,count){
 const saved=refuge.decor?.[t+1];
 return homeCosts.map((row,j)=>{
  const k=saved?.[j];return Number.isInteger(k)&&count>=row[k]?k:t<0?row.filter(n=>n<=count).length-1:count>=row[1]?1:0
 })
}
function homePortrait(a,statue=false){
 let art=portrait(a.animal);
 if(a.shine||statue)art=art.replace(/fill="(#[a-f0-9]{6})"/gi,(_,c)=>{
  const power=parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.55+parseInt(c.slice(5,7),16)*.15;
  return 'fill="'+(power<57?'#522846':power<108?'#bd5b26':power<156?'#f19a24':power<215?'#ffda52':'#fff4a3')+'"'
 });
 return sprite('0 0 16 16',art,'homeFace')
}
function homeStatue(a){
 return '<i class="homeStatue">'+homePortrait(a,true)+'<span></span></i>'
}
function homePal(a,i,t){
 const name=a.name,fly=['Robin','Eagle','Butterfly','Hornet'].includes(name),cat=name==='Cat',swing=name==='Monkey',swim=a.type===3||['Duck','Goose'].includes(name);
 const pos=t<0?[[12,85],[28,78],[49,94],[71,90],[86,88]][i]:
 [[[12,85],[30,62],[49,95],[69,84],[86,91]],[[18,47],[28,89],[45,96],[67,78],[85,49]],[[12,87],[30,95],[48,86],[66,94],[85,85]],[[16,41],[30,80],[41,39],[67,79],[84,42]],[[13,89],[31,82],[39,49],[66,41],[84,89]]][a.type][i%5];
 const size=cat?6.5:t<0?8:[6.5,7.3,8,8.7,9.4][i%5];
 return '<button class="homePal '+(fly?'soar':cat?'nap':swing?'swing':swim?'swim':'hop')+(a.shine?' gilded':'')+'" data-pal="'+i+'" aria-label="'+(a.shine?'Golden ':'')+tripText(name).replaceAll('"','&quot;')+'" style="left:'+pos[0]+'%;bottom:'+(100-pos[1])+'%;width:'+size+'%;--wait:-'+i*.69+'s">'+
  (a.tier>=1?'<i class="homeBloom">✿</i>':'')+(a.tier>=2?'<i class="homeLamp"></i>':'')+
  '<span class="homeBody">'+(a.tier>=4?'<i class="homeCrown">♛</i>':a.tier===3?'<i class="homeHalo"></i>':'')+
  (cat?'<i class="snooze">Z</i>':'')+homePortrait(a)+(a.shine?'<i class="rareTwinkle">✦</i>':'')+
  (name==='Duck'&&a.n>=2?'<i class="duckling">'+homePortrait(a)+'</i>':'')+'</span></button>'
}
function homeView(t){
 const list=homeList(t),safe=list.filter(a=>a.n),total=safe.reduce((n,a)=>n+a.n,0);
 const complete=list.length>0&&safe.length===list.length,hub=t===-1;
 const pals=hub?families.map((f,j)=>safe.find(a=>a.type===j&&a.shine)||safe.find(a=>a.type===j)):list.slice(0,5);
 const statues=hub?families.map((_,i)=>list.filter(a=>a.type===i)).filter(arr=>arr.length&&arr.every(a=>a.n)):[];
 const trophy=!hub&&complete?homeStatue(list.at(-1)):'';
 const sky=repeatArt(7,i=>'<i class="homeSpark" style="left:'+(7+i*14)+'%;top:'+(24+i%3*15)+'%;animation-delay:-'+i*.51+'s"></i>');
 return {list,total,safe,pals,complete,statues,art:'<div class="homeArt'+(reduced()||saveBattery?' still':'')+'"><canvas width="320" height="124" aria-hidden="true"></canvas>'+
 (total?sky:'')+trophy+pals.map((a,i)=>a?.n?homePal(a,i,t):'').join('')+
 (!total?'<strong class="emptyHome">Rescue '+(hub?'animals':families[t].toLowerCase())+' to bring this place to life.</strong>':'')+'</div>'}
}
function visitHome(backTo=null,filter=-1,selected=null,mode=''){
 const hub=filter===-1,v=homeView(filter),{list,total,safe,pals,complete,statues}=v;
 const title=homeBiomes[filter]||'Valley',chosen=list.find(c=>c.species===selected)||safe[0]||list[0];
 const icon=a=>a?homePortrait(a):'';
 const habitatTiles=families.map((f,i)=>{
  const all=homeList(i),have=all.filter(a=>a.n),done=have.length===all.length&&!!all.length;
  const [built,available]=habitatCount(i,all);return '<button class="homeTile" data-home="'+i+'" style="--accent:'+biomeInk[i]+'"><span class="homeMini"><canvas width="320" height="124" aria-hidden="true"></canvas>'+icon(have.at(-1)||all[0])+'</span><b>'+homeBiomes[i]+'</b><small>'+f+'</small><strong>'+(done?'★ ':'')+have.length+' / '+all.length+'</strong><small>'+(available>built?'＋ '+(available-built)+' ready':built+' / 4 built')+'</small></button>'
 }).join('');
 const animalTiles=list.map((a,i)=>'<button class="homeTile animalTile'+(!a.n?' missing':'')+'" data-resident="'+i+'" aria-pressed="'+(a===chosen)+'"><span>'+icon(a)+(a.rare?'<i>✦</i>':'')+'</span><b>'+tripText(a.name)+'</b><strong>'+(a.n?'×'+tripNum(a.n):'—')+'</strong><small class="homeDots">'+light.map((c,s)=>'<i style="background:'+(a.colors.includes(s)?c:'#39516a')+'"></i>').join('')+'</small></button>').join('');
 const styles=homeDecor(filter,total);
 const store=homeStyles.map((row,j)=>'<div class="homeShop"><b>'+['Building','Decor'][j]+'</b>'+row.map((name,k)=>{
  const cost=homeCosts[j][k],owned=cost<=total;
  return '<button data-style="'+j+','+k+'" aria-pressed="'+(styles[j]===k)+'" '+(owned?'':'disabled')+'>'+name+'<small>'+(owned?styles[j]===k?'Selected':'Owned':cost+' safe')+'</small></button>'
 }).join('')+'</div>').join('');
 const stages=chosen&&homeTiers.map((n,i)=>'<span class="'+(chosen.n>=n?'earned':'')+'"><b>'+(chosen.n>=n?'✓ ':'' )+n+'</b>'+homeTitles[i]+'</span>').join('');
 const info=chosen?'<div class="homeInfo"><div class="homeBio"><strong>'+tripText(chosen.name)+'</strong> '+(chosen.rare?'<button id="toggleRare">✦ '+(chosen.shine?'Golden':'Original')+' ⇄</button>':'<small>1% Golden chance per rescue · Guaranteed at 100</small>')+'</div><div class="homeSteps">'+stages+'</div></div>':'';
 const detail=hub?'<div class="homeTip">'+(statues.length===5?'★ All five statues earned!': 'Rescue every animal in a family to earn its gold statue.')+'</div>':info;
 const paint=biomeInk[filter]||'#80f7c6';
 sheet('<section id="reserve" style="--accent:'+paint+'"><header class="homeTitle">'+menuReturn('homeBack',hub&&!mode&&backTo===showLobby)+'<strong>'+px('SANCTUARY',true)+'</strong><span>'+refuge.wins+' win'+(refuge.wins===1?'':'s')+'</span></header>'+
 '<nav class="homeNav">'+['Valley',...homeBiomes].map((f,i)=>'<button data-home="'+(i-1)+'" aria-pressed="'+(filter===i-1)+'">'+f+'</button>').join('')+'</nav>'+
 (hub?v.art+'<div class="homeBar"><div><b>'+tripNum(total)+' safe</b><small> · '+(hub?statues.length+' / 5 statues':safe.length+' / '+list.length+' '+families[filter])+'</small></div><button id="decorate" aria-pressed="'+(mode==='decor')+'">'+(mode==='decor'?'✓ Done':'Decorate')+'</button></div>'+
 (mode==='decor'?store+'<div class="homeTip">Unlock with total rescues in '+(hub?'Sanctuary':'the '+title)+'. No animals spent.</div>':'<div class="homeGrid">'+(hub?habitatTiles:animalTiles)+'</div>'+detail):habitatPanel(filter,list,total))+
 (temporary?'<small>Storage unavailable · Saved for this session only</small>':'')+'</section>',!!backTo);
 if(hub)paintHome($('#reserve .homeArt canvas'),filter);
 all('.homeMini canvas').forEach((c,i)=>paintHome(c,i));
 const go=(t,id,m='')=>{flick();visitHome(backTo,t,id,m)};
 if(!hub)startHabitat(filter,list,total,chosen,animalTiles,info,store,mode,go,backTo);
 $('#homeBack').onclick=()=>mode?go(filter,chosen?.species):!hub?go(-1):backTo?backTo():closeSheet();
 all('[data-home]').forEach(b=>b.onclick=()=>go(+b.dataset.home));
 if(hub)$('#decorate').onclick=()=>go(filter,chosen?.species,mode?'':'decor');
 all('[data-style]').forEach(el=>el.onclick=()=>{
  const [j,k]=el.dataset.style.split(',').map(Number);
  if(total<homeCosts[j][k])return;
  const safeDecor=Array.isArray(refuge.decor)?refuge.decor:[];
  const pair=Array.isArray(safeDecor[filter+1])?safeDecor[filter+1]:[];
  pair[j]=k;safeDecor[filter+1]=pair;refuge.decor=safeDecor;persistHome();
  go(filter,chosen?.species,'decor')
 });
 function pick(a){
  if(a.n)routeCue('animal',a.name,{pair:false});else flick();
  visitHome(backTo,a.type,a.species,'animals');
  const p=$('#reserve [data-pal="'+homeList(a.type).findIndex(c=>c.species===a.species)+'"]');
  if(p&&!reduced())p.animate([{scale:'1'},{scale:'1.28',translate:'-50% -15%'},{scale:'1'}],{duration:470})
 }
 all('[data-resident]').forEach(b=>b.onclick=()=>pick(list[+b.dataset.resident]));
 all('[data-pal]').forEach(b=>b.onclick=()=>pick(pals[+b.dataset.pal]));
 if($('#toggleRare'))$('#toggleRare').onclick=()=>{
  const r=refuge.residents.find(a=>a.species===chosen.species);
  r.normal=!r.normal;persistHome();go(filter,chosen.species,'animals')
 }
}
const endingIcons={
infinity:'M0 5h2V3h4v2h2v1h1V5h2V3h4v2h1v6h-2v2h-4v-2H8v-1H7v1H6v2H2v-2H0Zm2 1v4h3V9h1V7H5V6Zm12 0h-3v1h-1v2h1v1h3Z',
paw:'M2 4h3v4H2zm4-3h3v5H6zm4 1h3v5h-3zm4 4h2v4h-2zM6 8h5v2h2v2h1v3h-4v-1H7v1H3v-4h2V9h1Z',
tree:'M7 0h2v2h2v2h2v2h-2v1h2v2h2v2h-3v1h3v2H9v2H7v-2H1v-2h3v-1H1V9h2V7h2V6H3V4h2V2h2Z',
unlock:'M4 7V2h2V0h6v2h2v3h-3V3H7v4h6v8H1V7zm2 3v3h2v-3Z',
up:'M1 7V4h2V3h2V2h2V1h2v1h2v1h2v1h2v3h-3V6h-2V5H6v1H4v1zM1 14v-3h2v-1h2V9h2V8h2v1h2v1h2v1h2v3h-3v-1h-2v-1H6v1H4v1Z',
graph:'M1 8h3v7H1Zm5-6h4v13H6Zm6 3h3v10h-3Z',arrow:'M1 2h3v2h2v2h2v4H6v2H4v2H1v-3h2V9h2V7H3V5H1ZM8 2h3v2h2v2h2v4h-2v2h-2v2H8v-3h2V9h2V7h-2V5H8Z',
flag:'M1 1h2v15H1Zm3 0h11v9H4Zm0 0v3h3V1Zm6 0v3h3V1ZM7 4v3h3V4Zm6 0v3h2V4ZM4 7v3h3V7Zm6 0v3h3V7Z',
info:'M3 1h10v2h2v10h-2v2H3v-2H1V3h2Zm4 2v2h2V3Zm0 4v5h2V7Z',star:'M7 0h2v3h2v2h5v2h-2v2h-2v3h1v3h-3v-2H6v2H3v-3h1V9H2V7H0V5h5V3h2Z'};
function endingIcon(key){
 return '<svg class="arcIcon" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill-rule="evenodd" d="'+endingIcons[key]+'"/></svg>'
}
function endingLabel(icon,text){
 return endingIcon(icon)+px(text,true)
}
// Derive the team from saved hand logs, so earlier wins can make a card too.
function winners(r){
 const stats=new Map();
 for(const t of r.turns||[])for(const [animal,s] of t.crew||[]){
  const row=stats.get(animal)||{animal,s,n:0};
  row.n++;stats.set(animal,row)
 }
 const animal=[...stats.values()].sort((a,b)=>b.n-a.n)[0];
 if(animal)animal.name=cards.find(c=>c.animal===animal.animal)?.name||animals[animal.animal]?.name||'Passenger';
 const mods=(r.trinkets||[]).map(key=>{
  const id=pool.findIndex(p=>p.id===key),hands=r.impact?.[key]?.hands||0;
  return {id,hands}
 }).filter(m=>m.id>=0);
 const star=mods.slice().sort((a,b)=>b.hands-a.hands)[0];
 return {animal,mods,star}
}
function rescueRibbon(r){
 const {animal,star}=winners(r);
 const hero=animal?'<span>'+sprite('0 0 16 16',portrait(animal.animal),'heroPet')+'<span><b>'+tripText(animal.name)+'</b><small>'+tripNum(animal.n)+' plays</small></span></span>':'';
 const highlight=star?.hands?'<span>'+tileArt(star.id)+'<span><b>'+tripText(pool[star.id][0])+'</b><small>'+tripNum(star.hands)+' hands</small></span></span>':'';
 return '<button class="rescueRibbon" id="postcard" aria-label="View and share victory card">'+hero+highlight+'<span class="postOpen">'+endingIcon('star')+'Victory card ›</span></button>'
}
function skySalute(){
 if(reduced()||assist.flash)return;
 const scene=$('#homeArrival')?.parentElement;
 if(!scene)return;
 for(let i=0;i<5;i++){
  const burst=document.createElement('i');
  burst.className='arrivalBurst';
  burst.style.cssText='left:'+([19,79,37,90,12][i])+'%;top:'+([40,26,21,49,21][i])+'%;--fire:'+['#fff9a8','#72ffe6','#ffb1cd','#ffd982','#93eeff'][i];
  scene.append(burst);
  for(let j=0;j<14;j++){
   const spark=document.createElement('i'),a=j*Math.PI/7,d=j%2?2.1:3.4;
   spark.style.cssText='--x:'+Math.cos(a)*d+'em;--y:'+Math.sin(a)*d+'em;animation-delay:'+(240+385*i)+'ms';
   burst.append(spark)
  }
  setTimeout(()=>burst.remove(),3100)
 }
}
