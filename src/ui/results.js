async function renderWinCard(r){
 const page=document.createElement('canvas'),ctx=page.getContext('2d'),{animal,mods,star}=winners(r);
 const crew=(r.top||[]).slice(0,6),model=stable[r.ride];
 page.width=1080;page.height=1350;ctx.scale(3,3);ctx.imageSmoothingEnabled=false;
 const gold='#ffdc75',cream='#fff7dd',mint='#74ffdc',dim='#bcb3e9',dark='#151126';
 const bar=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const type=(s,x,y,size,c=cream,w=300,align='center')=>{
  ctx.font='bold '+size+'px Consolas, monospace';ctx.textAlign=align;ctx.fillStyle=c;
  ctx.fillText(s,x,y,w)
 };
 async function graphic(mark,x,y,w,h){
  const temp=document.createElement('div');temp.innerHTML=mark;
  const node=temp.querySelector('svg');if(!node)return;
  node.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const bounds=node.viewBox.baseVal,ratio=Math.min(w/bounds.width,h/bounds.height);
  const ww=bounds.width*ratio,hh=bounds.height*ratio;
  node.setAttribute('width',Math.round(ww*3));node.setAttribute('height',Math.round(hh*3));
  const img=new Image();img.src='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(node.outerHTML);
  await img.decode();ctx.drawImage(img,x+(w-ww)/2,y+(h-hh)/2,ww,hh)
 }
 const pet=(id,...args)=>graphic(sprite('0 0 16 16',portrait(id),'pet'),...args);
 const art=document.createElement('canvas');paintHome(art,-1,true);
 const gradient=ctx.createLinearGradient(0,0,0,450);
 gradient.addColorStop(0,'#503278');gradient.addColorStop(1,'#1d153a');
 bar(0,0,360,450,dark);bar(8,8,344,434,gold);bar(10,10,340,430,gradient);
 for(const x of [10,346])for(const y of [10,436])bar(x,y,4,4,gold);
 type('BACKSEAT BUDDIES',20,27,14,gold,150,'left');
 type('RESCUE MISSION',20,37,10,mint,150,'left');
 type('DIFFICULTY '+(r.gear+1),340,31,11,cream,158,'right');
 ctx.drawImage(art,20,42,320,124);
 type('ALL SAFE!',180,77,32,'#301a38');type('ALL SAFE!',180,74,32,cream);
 await graphic(bus(model.coat,crew.length?crew.map(([animal,name,s])=>({animal,name,s})):r.lastCrew||[]),31,101,130,62);
 for(const [i,[id]] of crew.entries())await pet(id,167+i*169/crew.length,125,Math.min(36,163/crew.length),34);
 type(model.name.toUpperCase(),20,188,15,cream,170,'left');type(tripNum(r.saved)+' RESCUED',340,188,13,mint,147,'right');
 bar(20,199,320,79,dark);
 type('BEST HAND',31,218,10,dim,130,'left');type(tripNum(r.peak)+' m',31,247,25,gold,149,'left');
 type('×'+tripNum(r.topFrenzy||1)+' FRENZY',31,266,11,'#ff9382',144,'left');
 for(const [i,[id,,s]] of crew.entries()){
  const w=Math.min(35,145/crew.length),x=259+(i-crew.length/2)*w;
  bar(x,215,w-2,46,colors[s]);bar(x+2,222,w-6,32,cream);
  await pet(id,x+2,222,w-6,32)
 }
 if(animal){
  await pet(animal.animal,20,291,36,36);
  type('MOST PLAYED',62,303,9,dim,106,'left');type(animal.name,62,318,14,cream,103,'left');
  type(tripNum(animal.n)+' plays',62,331,10,mint,111,'left')
 }
 if(star?.hands){
  await graphic(tileArt(star.id),180,291,36,36);
  type('TOP MOD',222,303,9,dim,96,'left');type(pool[star.id][0],222,318,14,cream,118,'left');
  type(tripNum(star.hands)+' hands',222,331,10,mint,110,'left')
 }else{
  type('PEAK FRENZY',260,302,10,dim);type('×'+tripNum(r.high),260,325,19,gold)
 }
 bar(20,346,320,58,dark);
 type(mods.length?'MODS':'NO MODS',180,359,9,dim);
 for(const [i,m] of mods.entries()){
  const w=Math.min(46,306/mods.length);
  await graphic(tileArt(m.id),180+(i-mods.length/2)*w,363,w-2,34)
 }
 if(!mods.length)type('Just the crew',180,387,13,cream);
 type(r.races.filter(x=>x.boss&&x.won).length+' BOSSES   •   '+tripNum(r.hands)+' HANDS   •   '+tripNum(r.echoes)+' ECHOES',180,427,11,gold,317);
 return page
}
async function victoryCard(r,back){
 sheet('<section class="winPrint"><div class="printSlot">Drawing your victory card…</div><div class="printActions"><button class="key" id="printBack">‹ Back</button><button class="action" id="printSave" disabled>Save PNG</button><button class="action" id="sendCard" hidden>Share</button></div><small role="status"></small></section>',true);
 const host=$('.winPrint'),slot=$('.printSlot'),save=$('#printSave'),send=$('#sendCard'),message=host.querySelector('small');
 const leave=()=>{restoreChoice=null;back()};restoreChoice=leave;$('#printBack').onclick=leave;
 try{
  const page=await renderWinCard(r);
  if(!host.isConnected)return;
  const data=page.toDataURL('image/png'),img=new Image();img.alt='Backseat Buddies victory · '+stable[r.ride].name+' · '+tripNum(r.peak)+' m best hand';img.src=data;slot.replaceChildren(img);
  const name='Backseat-Buddies-Rescue-Mission-'+stable[r.ride].id+'-'+r.at+'.png';
  save.disabled=false;
  save.onclick=()=>{const link=document.createElement('a');link.download=name;link.href=data;link.click();message.textContent='On mobile you can also hold the image to save it.'};
  if(navigator.canShare&&navigator.share&&window.File){
   const blob=await new Promise(resolve=>page.toBlob(resolve));
   if(!blob)return;
   const files=[new File([blob],name,{type:'image/png'})];
   if(navigator.canShare({files})){
    send.hidden=false;
    send.onclick=()=>navigator.share({files}).catch(e=>{if(e.name!=='AbortError')message.textContent='Try saving the PNG instead.'})
   }
  }
 }catch(e){message.textContent='Couldn’t make this image. Your run is still saved.';console.warn('Victory card',e)}
}
function arrivalCard(result){
 const crew=result.lastCrew||[],arrivals=crew.length?crew:collection.slice(0,4);
 const news=result.sanctuaryNews||[],fresh=result.discoveries||[];
 const note=news.find(s=>s.endsWith(' statue'))||news.find(s=>s.startsWith('Golden '))||news[0];
 return '<div class="welcome"><div class="homeArt landing'+(reduced()?' still':'')+'" tabindex="-1" autofocus><canvas id="homeArrival" width="320" height="124"></canvas>'+
 '<strong>'+px('ALL SAFE!',true)+'</strong><div class="arriveCar">'+bus(mount.coat,arrivals)+'</div>'+
 arrivals.map((c,i)=>'<i class="freed" style="--slot:'+i+';--land:'+(53+i*(40/arrivals.length))+'%;width:'+Math.min(8,38/arrivals.length)+'%">'+homePortrait(c)+'</i>').join('')+'</div>'+
 '<b class="mint">'+endingIcon('paw')+result.deck+' delivered</b>'+
 '<div class="gold">'+endingIcon('tree')+(fresh.length?fresh.length+' new · ':'')+tripNum(population())+' safe</div>'+
 (note?'<details class="arrivalNews"><summary>★ '+tripText(note)+' unlocked'+(news.length>1?' · +'+(news.length-1)+' more':'')+'</summary>'+news.map(s=>'<span>'+tripText(s)+'</span>').join('')+'</details>':'')+'</div>'
}
// One low-resolution background per open habitat. Only the inhabitants and glints move.
function paintHome(canvas,t,arrival=false){
 if(!canvas)return;
 const g=canvas.getContext('2d');canvas.width=320;canvas.height=124;
 const residents=homeList(t).filter(a=>a.n),total=residents.reduce((s,a)=>s+a.n,0);
 const ocean=t===3,lake=t===1,jungle=t===2,meadow=t===4,hub=t===-1;
 const life=!total?0:1+Number(residents.length>=(hub?10:3))+Number(total>=(hub?100:25)||residents.length===(hub?25:5));
 const decor=homeDecor(t,total),gold='#ffcc58',edge='#202939',cream='#fff3c5';
 let seed=905+t*109;
 const random=n=>{seed=(seed*16807)%2147483647;return Math.floor(n*seed/2147483647)};
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const dot=(x,y,c)=>b(x,y,1,1,c);
 const oval=(x,y,w,h,c)=>{for(let j=-h;j<=h;j++){const d=Math.round(w*Math.sqrt(1-j*j/(h+.3)**2));b(x-d,y+j,d*2+1,1,c)}};
 const ramp=(y,h,c,d)=>{
  const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),a=rgb(c),z=rgb(d);
  for(let i=0;i<h;i+=2)b(0,y+i,320,2,'rgb('+a.map((n,k)=>Math.round(n+(z[k]-n)*i/h)).join(',')+')')
 };
 const [sky,haze,far,mid,deep,ground,sunlit]=!life?['#693e59','#ffc382','#995b59','#6d4652','#3a3044','#976357','#df9562']:[
 ['#569ced','#ffedb0','#79b7be','#448794','#245667','#4ca45d','#abd966'],
 ['#4085db','#b6f8f0','#64b1c3','#367a98','#174868','#36986d','#abd958'],
 ['#8759c1','#ffcb96','#cf7995','#914f84','#393f73','#398579','#97d47c'],
 ['#2dbac0','#ffedb8','#52b6aa','#2c828b','#11475a','#329978','#93d15a'],
 ['#1de8dd','#206bb7','#2493b8','#175997','#163668','#8569a0','#ffd994'],
 ['#6482e2','#ffdbac','#a79acf','#717cb1','#345677','#87b650','#e2ed7c']][t+1];
 ramp(0,78,sky,haze);b(0,78,320,46,ground);
 const sun=lake?96:215;
 if(!ocean){
  if(life===3&&(meadow||hub)){
   const band=['#ff77768c','#ffb76294','#ffeb8199','#86fcaa87','#72e6ff88','#c79bff80'];
   for(let j=0;j<6;j++)for(let p=0;p<156;p++){
    const h=77-Math.sqrt(Math.max(0,(78-j*2)**2-(p-78)**2));
    b(p+24,h,1,3,band[j])
   }
  }
  oval(sun,36,24,24,'#fff6be26');oval(sun,36,17,17,'#fff8bc55');oval(sun,36,14,14,life?'#ffffdb':'#ff8756');
  for(let i=0;i<10;i++){
   let x=random(317),y=random(38)+3;
   b(x-9,y+3,37,2,'#fff5dd66');b(x-5,y,25,3,'#fff2cfa1');b(x,y-3,11,4,'#fff7dcb0');b(x+18,y+6,17,1,'#fff4db9c')
  }
  for(let j=0;j<3;j++){
   let y0=70+j*5;
   for(let x=0;x<320;x+=2){
    const q=x+37*j+t*12;
    const h=Math.floor((Math.abs(Math.sin(q*.033)+.4*Math.sin(q*.096)+.22*Math.sin(q*.185))*(24-j*6)+random(3))/2)*2;
    b(x,y0-h,2,h+11,[far,mid,deep][j]);
    if(h>29&&j===0)b(x,y0-h,2,Math.min(9,h-29),'#ffe9d4a8');
    if(j===2&&life&&x%4===0){
     let y=y0-h-random(7);
     for(let k=0;k<4;k++)b(x-k,y+k*2,k*2+1,3,deep)
    }
   }
  }
 }else{
  ramp(0,110,life?'#38e5e6':'#985772',deep);
  for(let i=0;i<9;i++){
   const x=random(340);
   for(let y=0;y<96;y++)b(x-y*.57,y,6+y*.15,1,'#a8fff710')
  }
  for(let x=0;x<320;x+=2){
   b(x,0,2,random(4)+1,'#d5fff6');b(x,7+random(7),random(14),1,'#bbfff792');
   b(x,92-Math.abs(Math.sin(x*.05)*19)-random(5),2,43,'#145283');
  }
  for(let i=0;i<55;i++)dot(random(320),random(90),cream)
 }
 const leaf=(x,y,k=1)=>{
  const a=jungle?'#114d51':meadow?'#863e75':'#155551',m=jungle?'#12856a':meadow?'#db608c':'#1f8662',l=jungle?'#5dcb65':meadow?'#ffacaa':'#6bc754';
  oval(x,y,12*k,9*k,a);oval(x-2*k,y-3*k,10*k,7*k,m);oval(x-4*k,y-6*k,7*k,4*k,l);
  b(x-7*k,y-8*k,4*k,1,sunlit);b(x+3*k,y-5*k,3*k,1,l)
 };
 function tree(x,y,s){
  b(x-2*s,y-24*s,5*s,25*s,'#312e3b');b(x-s,y-24*s,2*s,23*s,'#975133');
  if(!life||life===1&&x>25&&x<295){for(let i=0;i<7;i++){b(x+2*i,y-9*s-i*2,3,3,deep);b(x-2*i,y-16*s-i*2,3,3,deep)}return}
  if(jungle||meadow||lake){
   leaf(x-9*s,y-20*s,s);leaf(x+10*s,y-21*s,s);leaf(x,y-31*s,s);
   if(jungle||lake)for(let k=-14;k<=15;k+=4)b(x+k*s,y-20*s,1,random(14)*s,'#22574c')
  }else{
   for(let k=0;k<3;k++)for(let i=0;i<12;i++){
    const w=(i+1)*s,Y=y-(28+8*k-i*2)*s;
    b(x-w,Y,w*2,2*s,'#103f4c');if(i<10){b(x-w,Y,w*1.4,2*s,k===2?'#30a77a':'#247b65');b(x-w,Y,w*.44,2*s,k===2?'#86d96f':'#54b360')}
   }
  }
 }
 if(!ocean){
  for(let i=0;i<life*5+4;i++){const x=random(320);if(Math.abs(x-160)>44)tree(x,81+random(6),1)}
  for(let i=0;i<4;i++)tree([5,46,274,317][i],86+i%2*4,i%3?1:2);
  for(let i=0;i<6;i++){const x=random(320);b(x,48+random(25),3,1,'#fffab8')}
 }
 if(jungle&&life){
  for(let x of [65,247]){b(x,48,15,40,'#527c86');b(x+2,48,11,39,'#5ae1ee');b(x+4,48,3,39,'#eaffff');for(let i=0;i<7;i++)oval(x+random(18),85-random(4),4,2,'#a4fff3')}
 }
 const base=ocean?100:lake?80:84;
 if(!ocean){b(0,base-4,320,5,ground);b(0,base,320,3,sunlit)}
 if(lake||ocean){
  if(lake)ramp(83,41,life?'#f9aba7':'#c38775',life?'#397fbb':deep);
  else for(let x=0;x<320;x++){let y=102+Math.sin(x*.06)*4+Math.cos(x*.08)*2;b(x,y,1,26,ground);b(x,y-2,1,8,sunlit);b(x,y-2,1,2,cream)}
  for(let i=0;i<100;i++)b(random(320),base+random(40),random(10)+1,1,i%2?'#ffffff54':'#18114426');
  if(lake)for(let i=0;i<18;i++){const x=random(320),y=random(40)+85;oval(x,y,7,1,deep);oval(x,y-1,6,1,ground);if(life&&i%2){b(x-1,y-4,4,3,'#ff89a6');b(x,y-5,2,2,cream)}}
 }else{
  ramp(84,40,sunlit,ground);
  for(let i=0;i<160;i++)b(random(320),85+random(38),2+random(6),1,i%2?'#fff39768':'#0b393325');
  if(hub||arrival){
   for(let y=83;y<124;y++){
    const x=162+Math.sin((y-83)*.18)*13,w=5+(y-83)*.63;
    b(x-w,y,w*2,1,'#dfa869');b(x-w+2,y,w*2-4,1,'#ffe2a1')
   }
   if(arrival){b(0,108,320,16,'#935e4c');b(0,109,320,9,'#d19a65');b(0,109,320,1,'#ffcd82')}
  }
 }
 const posts=(x,y)=>{b(x-2,y-12,4,13,'#573542');b(x-1,y-12,2,11,'#edad73');b(x-3,y-13,6,2,cream)};
 const roof=(x,y,w,col)=>{
  for(let i=0;i<w;i+=2){
   b(x-i-2,y+i*.72,2*i+4,3,edge);b(x-i,y+i*.72,2*i,2,i%4?col:'#b83940');b(x-i,y+i*.72,2,2,'#ffad62')
  }
 };
 function house(x,y){
  b(x-19,y-25,38,26,edge);b(x-17,y-23,34,22,'#cb7042');
  for(let i=0;i<5;i++)b(x-17,y-20+4*i,34,2,'#efad5e');
  b(x+9,y-37,5,14,edge);b(x+8,y-38,7,3,'#b6583e');
  roof(x,y-39,23,'#ef6140');
  b(x-5,y-14,10,15,edge);b(x-3,y-12,6,12,'#833941');dot(x+2,y-6,gold);
  for(let a of [-14,7]){b(x+a,y-15,8,10,edge);b(x+a+1,y-14,6,7,'#ffdf77');b(x+a+3,y-14,1,7,'#9e4c34');b(x+a,y-11,7,1,'#ac5041')}
  b(x-4,y-28,8,8,edge);b(x-3,y-27,6,6,'#ffe284');b(x-1,y-26,2,4,'#ff6361');b(x-2,y-25,4,2,'#ff6361')
 }
 const x=160,y=ocean?105:82;
 if(!life){
  for(let i=0;i<17;i++){let a=115+random(86);b(a,64-random(16),6,33,deep);b(a,49+random(21),2,3,'#ffbd74')}
  b(106,78,110,7,deep);for(let j of [129,151,170,197])posts(j,86);
  for(let i=0;i<25;i++)b(random(320),random(60),1,2,gold)
 }else{
  if(decor[0]===1)house(x,y);
  if(decor[0]===2){
   b(x-10,y-44,20,45,edge);b(x-8,y-41,16,40,'#f7dfaa');
   for(let i=0;i<3;i++){b(x-8,y-35+i*13,16,6,'#dd463d');b(x-2,y-39+i*13,4,5,edge)}
   b(x-14,y-50,28,8,edge);b(x-9,y-56,18,12,edge);b(x-7,y-54,14,9,gold);b(x-4,y-53,7,6,cream);roof(x,y-64,12,'#f33e51')
  }
  if(decor[0]===3){
   for(const d of [-1,1]){b(x+d*15-3,y-29,6,29,edge);b(x+d*15-1,y-29,3,29,'#ff6a40');b(x+d*15-5,y-4,10,4,'#665578')}
   b(x-24,y-31,48,6,edge);b(x-22,y-30,44,3,gold);b(x-21,y-22,42,4,'#b5384a');b(x-6,y-26,12,12,edge);b(x-4,y-24,8,8,gold);
   for(const d of [-1,1]){b(x+d*25-4,y-34,8,5,edge);b(x+d*26-2,y-38,5,6,edge)}
  }
  if(decor[1]===1){
   for(const d of [-1,1])for(let j=0;j<6;j++){const a=x+d*(31+12*j);b(a-6,y-8,13,4,'#844344');b(a-6,y-8,13,1,'#ffda8c');posts(a,y)}
  }else if(decor[1]===2||decor[1]===3){
   for(const d of [-1,1]){
    for(const i of [31,98]){b(x+d*i,y-34,2,34,edge);b(x+d*i,y-35,2,3,gold)}
    for(let i=0;i<68;i++){const a=x+d*(31+i),h=y-32+Math.round(Math.sin(i/67*Math.PI)*9);b(a,h,1,2,edge);
     if(i%11===6){
      if(decor[1]===2){oval(a,h+4,6,7,'#ffd54835');b(a-2,h+2,5,6,'#f75a38');b(a-1,h+2,3,5,gold);b(a,h+3,1,3,cream)}
      else for(let k=0;k<4;k++)b(a-k,h+8-2*k,1+2*k,2,[gold,'#ff6c60','#73fff4'][Math.floor(i/11)%3])
     }
    }
   }
  }
 }
 if(life===1&&!ocean){
  for(let j=0;j<5;j++){let a=22+random(275),d=85+random(31);oval(a,d,14,3,'#a97556');b(a-6,d,9,1,'#764c52');b(a+2,d-1,6,1,'#764c52')}
 }
 if(life&&!ocean&&!lake)for(let i=0;i<life*21;i++){
  const a=random(320),h=random(35)+87;if(hub&&Math.abs(a-160)<28)continue;
  b(a,h-3,1,4,'#227459');if(i%3){b(a-1,h-4,3,2,['#fffcca','#ff798e','#b789ff'][i%3]);dot(a,h-4,gold)}
 }
 for(let side of [0,1]){
  for(let j=0;j<11;j++){
   let a=side?319-j*3:j*3,h=122-random(7);
   if(!life){oval(a,h,7,4,deep);continue}
   if(lake||ocean){
    b(a,h-random(19),2,28,ocean?'#10ada6':'#226358');
    if(lake){b(a,h-15,2,17,'#226358');b(a,h-22,3,9,'#9f453f');b(a,h-22,2,3,gold)}
    else{const c=j%2?'#fc677f':'#ffb965';for(let k=0;k<16;k++){b(a+Math.sin(j+k*.36)*3,h-k,2,2,c);if(k===8)b(a-4,h-k,6,2,c)}}
   }else leaf(a,h+5,1)
  }
 }
 if(life&&hub&&!arrival){
  oval(229,107,47,12,'#1d7860');oval(229,106,45,11,'#45dbe2');oval(229,108,42,9,'#288cc2');
  for(let i=0;i<9;i++)b(199+random(58),101+random(13),6,1,'#b7ffff');
  for(let a of [193,258]){oval(a,109,6,2,'#1c745a');oval(a,108,5,1,sunlit);b(a-1,105,3,3,'#ff86a1')}
 }
 if(life&&lake){b(205,94,21,5,'#542e46');b(206,94,19,2,'#ffb56b');b(200,99,30,1,'#fff3b7')}
 if(life&&!hub&&residents.length>=5){
  b(8,75,12,9,'#51334b');b(9,76,9,7,'#9c6755');b(7,82,14,3,'#674049');b(8,82,12,1,gold);

 }
 if(life&&t===0){
  for(const a of [4,15,302,314]){
   b(a-3,0,8,90,'#382841');b(a-2,0,4,90,'#8a463c');b(a,85,8,4,'#402c48');
   for(let j=0;j<5;j++)leaf(a+random(41)-20,random(22),1)
  }
  for(let i=0;i<6;i++){
   let a=[8,16,21,296,303,313][i],h=110+random(10);
   b(a-1,h-4,3,6,cream);oval(a,h-5,4,3,'#ff5343');b(a-2,h-7,2,1,cream);dot(a+2,h-5,cream)
  }
 }
 if(life&&ocean)for(let a of [32,72,152,253,290]){
  for(let j=0;j<3;j++){
   const h=72-random(44);oval(a+j*3,h,2,2,'#a5fbffb5');oval(a+j*3,h,1,1,'#1e99bc');dot(a+j*3-1,h-1,cream)
  }
 }
 if(life>1)for(let i=0;i<30;i++){let a=random(320),h=random(30)+54;dot(a,h,'#fffbad')}
}
