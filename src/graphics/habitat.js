function startHabitat(b,list,total,chosen,animalTiles,info,store,mode,go,backTo){
 const canvas=$('.wildStage canvas'),ctx=canvas.getContext('2d'),bg=document.createElement('canvas'),kinds=list.filter(a=>a.n).length,forest=b===0,wet=b===1,jungle=b===2,ocean=b===3,field=b===4;
 const spots=habitatSpots(b,total,kinds),plans=habitatPlans[b],styles=homeDecor(b,total);
 const faces=list.map(a=>{
  const img=new Image();
  let body=homePortrait(a);body=body.slice(body.indexOf('>')+1,body.lastIndexOf('</svg>'));
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">'+body+'</svg>');
  return {...a,img}
 });
 const slow=reduced(),interval=slow?160:saveBattery?83:1000/30;
 let selected=list.indexOf(chosen),placing=-1,toast=0,night=!!refuge.dusk?.[b],focus=-1,performanceEnd=0,focusStart=0,nextShow=9;
 const fx=[],actors=[],sites=forest?[[151,154],[66,211],[246,179],[183,231]]:wet?[[88,147],[252,218],[103,225],[263,141]]:jungle?[[78,151],[229,215],[117,224],[256,143]]:ocean?[[77,201],[181,225],[264,179],[144,135]]:[[83,154],[133,226],[242,198],[261,137]];
 const built=Object.fromEntries(spots.map((p,i)=>[i,p]).filter(a=>a[1]));
 let bridged=forest&&!!built[2];
bg.width=352;bg.height=268;let g=bg.getContext('2d'),seed=1,t=0;
const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647),R=n=>Math.floor(rnd()*n),round=Math.round,sin=Math.sin,cos=Math.cos,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,c){for(let i=-h;i<=h;i++){let dx=round(Math.sqrt(1-i*i/h/h)*w);r(x-dx,y+i,2*dx+1,1,c)}}
function line(x,y,a,b,w,c){let n=Math.max(1,Math.abs(a-x),Math.abs(b-y));for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)}
const ink='#22253d',bark='#673c3c',wood='#b86539',light='#f6b95e',white='#fff4c9';
function pine(x,y,s){
 oval(x,y,s*.68,3,'#255f55');r(x-2,y-18,5,18,bark);r(x-1,y-17,2,16,wood);
 for(let j=0;j<3;j++){
 let base=y-6-j*s*.62,w=s-j*s*.13;
 for(let i=0;i<w*1.65;i+=2){
 let dx=round(w-i*.61);r(x-dx,base-i,dx*2+1,2,'#113b48');r(x-dx+1,base-i,Math.max(1,dx*1.6),2,i<5?'#154d4c':'#116052');
 if(i>3)r(x-dx,base-i,dx*.85+1,2,i>w?'#57b858':'#239252');
 if(i<4&&i>0)r(x-dx+2,base-i,dx*.45,1,'#3ca355');
 }
 }
}
function flower(x,y){
 r(x,y,1,4,'#327347');r(x-1,y+2,1,1,'#599332');let c=['#ff7158','#fff5e4','#ffa1a8','#ffdd6b'][R(4)];r(x-1,y,3,1,c);r(x,y-1,1,3,c);r(x,y,1,1,'#ffaf39')
}
function bush(x,y,s){
 oval(x,y,s+3,3,'#347146');
 for(let j=0;j<8;j++){let a=x+R(2*s)-s,b=y-R(s*.5),w=3+R(5);oval(a,b,w,5,'#155741');oval(a,b-2,w,4,'#37894a');oval(a-1,b-4,w*.72,2,'#79b638');if(!R(3))r(a,b,2,2,'#ff8464')}
}
function fence(x,y,n){for(let k=0;k<2;k++){r(x,y-5-k*6,n*14,4,bark);r(x,y-5-k*6,n*14,2,light)}
for(let i=0;i<=n;i++){let a=x+14*i;r(a-2,y-14,6,16,bark);r(a-1,y-13,4,14,wood);r(a-1,y-14,4,3,'#ffdb87');r(a,y-9,1,1,ink)}}
function cabin(x,y){
 oval(x,y,38,6,'#397448');r(x-29,y-35,57,36,ink);
 for(let i=0;i<7;i++){r(x-27,y-32+i*5,53,4,wood);r(x-27,y-32+i*5,53,1,light)}
 r(x+15,y-58,9,23,bark);r(x+14,y-58,11,4,ink);r(x+16,y-54,2,11,wood);
 for(let i=0;i<23;i++){let w=round(35-i*.72);r(x-w,y-32-i,2*w,1,ink);if(i>3)r(x-w+2,y-32-i,2*w-4,1,i%5===0?'#922f3d':i%5===4?'#ff9150':'#e34e3d')}
 r(x-21,y-56,42,3,light);
 for(let a of [-20,10]){r(x+a-1,y-22,14,16,bark);r(x+a,y-21,12,12,'#6abbd2');r(x+a+1,y-20,10,9,night?'#ffce57':'#3a6174');r(x+a+5,y-21,2,13,wood);r(x+a,y-16,12,1,wood);r(x+a-1,y-8,14,2,light)}
 r(x-7,y-19,15,20,ink);r(x-5,y-17,11,17,'#385654');r(x+3,y-10,2,2,light);r(x-9,y,19,3,bark);r(x-9,y,19,1,light);
 oval(x,y-32,11,10,bark);oval(x,y-33,9,8,'#ffcf6c');oval(x,y-31,4,2,bark);for(let a of [-4,0,4])r(x+a-1,y-36+(a?1:-1),3,3,bark)
}
const river=y=>280+round(17*sin((y-84)*.048)-.12*(y-84)),width=y=>round(15+5*sin((y-89)*.065)+.058*(y-84));
function landscape(){
 g=bg.getContext('2d');seed=412;
 for(let i=0;i<8;i++)r(0,i*10,352,10,['#4599d5','#52abdf','#65bce4','#81d8ec','#a1e6ee','#ffeda3','#ffd18d','#ffb075'][i]);
 oval(212,37,23,23,'#ffefae');oval(212,37,19,19,white);
 for(let j=0;j<13;j++){let x=R(345),y=6+R(45);for(let i=0;i<6;i++){let w=R(10)+6,h=2+R(6);r(x+R(30),y-h,w,h,'#fff7e0')}r(x-4,y,R(30)+19,2,'#d0f6fc')}
 for(let i=0;i<2;i++)for(let x=0;x<352;x+=2){
 let y=round(39+i*18+8*sin(x*.04+i)+12*Math.abs(sin(x*.068)))-R(3);
 r(x,y,2,100,i?'#3a8295':'#659bc3');r(x,y,2,R(8)+3,i?'#6bb1ae':'#b5e4ee')
 }
 for(let j=0;j<3;j++)for(let x=-3;x<359;x+=4){
 let y=round(64+j*8+sin(x*.047+j)*6)+R(7);
 let c=['#3a9493','#197471','#155653'][j];r(x,y,5,56,c);for(let k=0;k<6;k++)r(x-k,y-12+k*2,1+2*k,2,c)
 }
 for(let y=90;y<268;y++){r(0,y,352,1,y<100?'#60a74f':y<123?'#a3d957':y<172?'#97d65b':y<205?'#86c958':y<235?'#74bd55':'#62aa51')}
 for(let i=0;i<2600;i++){let x=R(352),y=98+R(172);r(x,y,1+R(4),1,['#d5e969','#498e4e','#6db751','#acf06d'][R(4)]);if(!R(12)){r(x+1,y-2,1,3,'#53a449');r(x+3,y-1,1,2,'#56993b')}}
 for(let y=110;y<268;y++){
 let x=77+round((y-109)*.57+14*sin((y-110)*.063)),w=round(8+(y-110)/22);
 r(x-w-R(4),y,w*2+5,1,'#e1be68');r(x-w,y,2*w,1,'#f5d786');r(x-w+R(2*w),y,3,1,'#dfa965')
 }
 for(let x=98;x<245;x++){let y=169+round(6*sin(x*.06));r(x,y,1,12+R(3),'#e8c06b');r(x,y+2,1,9,'#f4d381')}
 for(let i=0;i<112;i++)flower(5+R(336),103+R(165));
 for(let y=87;y<269;y++){
 let x=river(y),w=width(y);
 for(let [k,c] of [[5,'#e4d378'],[3,'#9b6545'],[1,'#304d52'],[0,'#96f0dd'],[-2,'#32c5c6'],[-5,'#1f98bd']])r(x-w-k,y,2*(w+k),1,c);
 if(R(3))r(x-w+3+R(w*2-9),y,R(7)+1,1,'#6adfcf')
 }
 for(let i=0;i<37;i++){let y=110+R(154),x=river(y)+(R(2)?1:-1)*(width(y)+R(6));oval(x,y,5,3,'#465564');oval(x-1,y-1,4,2,'#98a6a2');r(x-3,y-3,4,1,'#ebe0be')}
 for(let x=238;x<329;x+=6){let y=60+R(10);r(x,y,7,97-y,'#354656');r(x+1,y,4,95-y,'#576671');r(x,y-2,7,4,'#609733');r(x,y-4,7,3,'#9bd039')}
 for(let x=-6;x<372;x+=12)if(x<260||x>300)pine(x,94+R(9),13+R(12));
 fence(309,132,4);

 for(let i=0;i<7;i++){pine(R(29),100+i*24,15+R(12));pine(329+R(28),98+i*25,17+R(10))}
 for(let i=0;i<19;i++){bush(R(38),125+R(145),9);bush(322+R(32),101+R(166),9)}
 for(let x=0;x<352;x+=12)if(x<130||x>181&&x<217||x>290)bush(x,266+R(9),11);
 for(let i=0;i<57;i++)flower(i%2?R(45):310+R(42),123+R(140));
 for(let i=0;i<12;i++)bush(118+R(121),117+R(4),6);
 g=ctx;ctx.imageSmoothingEnabled=false
}
function glow(x,y,size,color){
 let grad=g.createRadialGradient(x,y,0,x,y,size);grad.addColorStop(0,color);grad.addColorStop(1,'#ffae3b00');g.fillStyle=grad;g.fillRect(x-size,y-size,2*size,2*size)
}
function falls(){
 for(let i=0;i<24;i++){
 r(267+i,64,1,38,['#52cfde','#b3f7ed','#7cdeee','#d2ffff'][i%4]);r(267+i,64+((t*40+i*17)%33),1,4,'#fff')
 }
 for(let i=0;i<10;i++)oval(267+i*3,101+round(2*sin(t*3+i)),3,3,'#dcfffb');
 for(let i=0;i<18;i++){let y=107+(t*17+i*9)%157;r(river(y)+12*sin(i*9),y,5,1,'#ccfff2')}
 if(styles[0]===1)for(let i=0;i<3;i++){let n=(i*11+t*6)%32;g.globalAlpha=.65-.02*n;oval(95+n*.42,54-n,3+Math.floor(n/8),3,'#fffce5')}g.globalAlpha=1;
 if(bridged){
 for(let i=0;i<15;i++){let x=211+i*5,y=169-round(4*sin(i/14*Math.PI));r(x,y,5,20,bark);r(x,y,4,17,wood);r(x,y,4,3,light);r(x+1,y+6,1,6,light)}
 for(let x of [212,279])for(let y of [171,187]){r(x-1,y-9,6,12,bark);r(x,y-10,5,3,light)}
 }
}
function drawThing(i,x,y){
 if(i===2)return;
 oval(x,y,18,4,'#357248');
 if(i===0){
 for(let j of [-15,12]){r(x+j,y-32,5,33,bark);r(x+j+1,y-31,2,30,light)}
 r(x-19,y-34,39,5,bark);r(x-19,y-34,39,2,light);
 for(let k=0;k<4;k++){r(x-12,y-28+k*6,12,3,bark);r(x-12,y-28+k*6,12,1,light)}
 let a=x+7+4*sin(t*3);line(x+6,y-29,a,y-16,1,bark);oval(a,y-12,5,6,ink);oval(a,y-12,3,3,'#72b453');
 line(x-15,y-34,x-15,y-48,2,bark);r(x-13,y-48,11,7,'#dc4143');r(x-13,y-47,9,2,'#ff8867')
 }else if(i===1){
 r(x-4,y-27,9,28,bark);r(x-2,y-21,3,20,wood);line(x,y-15,x+13,y-27,3,bark);
 for(let [dx,dy] of [[-10,-28],[10,-32],[0,-39]]){oval(x+dx,y+dy,13,11,'#22584a');oval(x+dx-1,y+dy-3,12,9,'#449545');oval(x+dx-2,y+dy-7,9,5,'#8ace4a');r(x+dx,y+dy-3,3,3,'#fe624d')}
 for(let j=0;j<4;j++){oval(x+12,y-22+j*3,5+j%3,3,'#ab5329');oval(x+12,y-23+j*3,5+j%3,2,'#ffc843')}r(x+10,y-16,4,4,bark);
 for(let k of [0,2,4]){let a=x+13+12*cos(t*2+k),b=y-16+6*sin(t*3+k);r(a,b,4,2,ink);r(a+1,b,2,2,light);r(a,b-2,2,2,white)}
 }else{
 for(let j of [-18,18]){r(x+j-1,y-29,4,30,bark);r(x+j,y-28,1,28,wood)}
 for(let j=-18;j<=18;j++){let b=y-28+round(4*cos(j*.085));r(x+j,b,1,2,bark);if(j%8===0){r(x+j-2,b+1,5,7,bark);r(x+j-1,b+2,3,5,j%16?'#ff8947':light);if(night)glow(x+j,b+4,11,'#ffcd68')}}
 }
}
function palm(x,y,h){
 const top=y-h;line(x-2,y-6,x-5,top,7,'#48374a');line(x,y-5,x-3,top,3,'#ac6241');
 for(let j=0;j<h;j+=7)r(x-2-j/h*3,y-j,5,2,'#573e3b');
 for(let j=0;j<7;j++){
  const dx=cos(j*1.66)*38,dy=sin(j*1.66)*24;
  for(let k=0;k<21;k++){let z=k/20,w=round(sin(z*3.1)*5),a=x-2+dx*z,d=top+dy*z+z*z*12;
   r(a,d,w+2,w+4,'#12434a');r(a,d-1,w+2,w+1,j%2?'#168657':'#25a665');if(j%2)r(a,d-1,2,2,'#90d43d')
  }
 }
}
function reed(x,y){for(let j=0;j<6;j++){
 let a=x-6+R(12),d=y-8-R(13);line(x,y,a,d,2,'#31725c');line(x,y,a-1,d+2,1,'#a1ce53');if(j%3===0){r(a-1,d-5,3,7,'#7c3d48');r(a,d-4,1,3,'#ffa75d')}
}}
function coral(x,y,h,c){
 for(let i=-1;i<=1;i++){
 let a=x+i*h*.42,k=y-h+Math.abs(i)*6;
 line(x-1,y,a,k+4,4,'#5a4165');line(x-1,y-1,a,k,3,c);
 line(a,k+8,a+i*5,k+4,3,c);r(a+i*5,k+1,3,5,c);r(a,k,2,2,white)
 }
}
function lily(x,y){
 oval(x,y,11,3,'#206565');oval(x,y-1,9,3,'#93cb69');r(x-6,y,6,1,'#4ba87b');
 for(let j=-1;j<2;j++)oval(x+2*j,y-4+Math.abs(j),2,2,'#ffb6cd');
 r(x-1,y-5,3,2,'#fff796')
}
function meadowFlower(x,y,h,c){
 line(x,y,x+2,y-h,2,'#205c50');oval(x-2,y-h/2,3,1,'#4b9e39');
 for(let i=0;i<5;i++)oval(x+3*sin(i*1.26),y-h+3*cos(i*1.26),2,2,c);
 oval(x,y-h,2,2,light)
}
function otherWorld(){
 seed=510+b;g=bg.getContext('2d');
 const sky=wet?['#7869a7','#dc82ad','#ffa780','#ffda91']:jungle?['#269ba1','#5bcac0','#b9ecbe','#fff4b7']:ocean?['#56efed','#25b8dc','#1483bf','#195897','#203973','#142753']:['#267ec3','#48b7f4','#76d6ff','#ade9ef'];
 for(let i=0;i<sky.length;i++)r(0,i*(ocean?45:28),352,ocean?46:29,sky[i]);
 if(ocean){
  for(let i=0;i<9;i++){
   for(let y=0;y<225;y+=3)r(i*49-y*.39,y,6+i%4*5,3,'#94fff91b')
  }
  for(let i=0;i<94;i++)r(R(352),R(19),3+R(22),1,'#c3fff39c');
  for(let j=0;j<3;j++)for(let x=0;x<352;x+=2){let y=150+j*27+round(11*sin(j+x*.061))+R(3);r(x,y,2,145,['#195495','#213e76','#392e65'][j])}
  for(let i=0;i<58;i++){let x=R(352);coral(x,183+R(41),11+R(22),'#23527a')}
  for(let x=0;x<352;x+=2){let y=218+round(8*sin(x*.048))+R(3);r(x,y,2,58,'#be8794');r(x,y,2,25,'#e8b68f');r(x,y,2,9,'#ffda9d')}
  for(let j=0;j<190;j++)r(R(352),231+R(38),1+R(3),1,'#9b728d');
  for(let j=0;j<32;j++){let x=R(44)+(j%2?305:0),y=187+R(85);coral(x,y,14+R(51),['#fb756c','#ab65c8','#ed9c46','#39ba9c'][j%4])}
  for(let i=0;i<14;i++){let x=R(352);oval(x,266,12,5,'#684776');oval(x-2,263,9,3,'#91566f')}
  for(let i=0;i<11;i++)coral(R(345),270,10+R(14),'#e96180');
 }else{
  let sun=wet?221:jungle?138:207;
  oval(sun,50,26,26,wet?'#ffc68d':white);oval(sun,50,21,21,'#fff3bb');
  for(let q=0;q<12;q++){
   let x=R(350),y=12+R(54);for(let j=0;j<5;j++){let h=R(6)+1;r(x+R(19),y-h,9+R(14),h,wet?'#ffcad0aa':'#ffffffaf')}
  }
  for(let i=0;i<3;i++)for(let x=0;x<352;x+=2){
   let y=65+13*i+round((jungle?20:11)*sin(x*.042+i*3))+round(6*cos(x*.084))+R(3);
   r(x,y,2,80,(wet?['#a26a9b','#70538a','#453e6f']:jungle?['#4aada2','#288781','#155654']:['#68bbaa','#73bc65','#508e54'])[i])
  }
  if(wet){
   for(let i=0;i<28;i++){let x=R(349);r(x,64,2,42,'#3d365e');for(let j=-3;j<4;j++)oval(x+j*3,73+R(6),4,10,'#433866')}
   for(let y=97;y<269;y++){
    r(0,y,352,1,y<126?'#ea9eab':y<153?'#bd87ad':y<199?'#746fa4':y<233?'#515f8d':'#384e7e');
    r(200+R(28),y,4+R(24),1,y<155?'#ffe494':'#ffbf8780');
    for(let i=0;i<4;i++)r(R(352),y,R(18)+2,1,'#fff9e031')
   }
   for(let x of [43,305]){oval(x,124,77,19,'#653d68');oval(x,119,81,19,'#976675');oval(x,115,79,18,'#a2a150');for(let i=0;i<9;i++)reed(x-59+R(117),117+R(11))}
   for(let i=0;i<9;i++)lily(R(321),152+R(104));
   for(let i=0;i<20;i++){reed(R(31)+i%2*317,134+R(140));reed(R(339),268+R(7))}
   for(let i=0;i<3;i++)line(135+i*9,68-i*4,138+i*9,71-i*4,1,ink),line(138+i*9,71-i*4,142+i*9,68-i*4,1,ink)
  }else{
   for(let y=95;y<270;y++){
    r(0,y,352,1,jungle?(y<132?'#81bb43':y<193?'#4fa457':y<221?'#338457':'#286857'):(y<116?'#adcd4f':y<170?'#c1db5d':y<225?'#a3c944':'#74b449'));
    for(let i=0;i<14;i++)r(R(352),y,1+R(5),1,i%2?'#fff69755':'#113a363d')
   }
   if(jungle){
    for(let i=0;i<6;i++){let w=19+i*6;r(171-w,51+i*9,w*2,10,'#374e4a');r(171-w,51+i*9,w*2,2,'#9fbc69');r(171-w,53+i*9,w*1.6,5,'#6c8864')}
    r(162,55,18,49,'#142f3d');for(let i=0;i<9;i++)r(159-i*1.7,67+5*i,24+i*3.4,3,'#6f9575');
    for(let i=0;i<11;i++)palm(i*37,107+R(10),37+R(31));
    for(let i=0;i<12;i++){bush(R(352),105+R(13),11);bush(R(352),270,12)}
    for(let i=0;i<6;i++)palm(i%2?332:17,165+i*16,88+R(34));
    for(let x=0;x<352;x+=7)if(x<75||x>280)oval(x,4+R(17),13,18,x%2?'#16634f':'#164643')
   }else{
    for(let i=0;i<20;i++){let x=R(352),y=92+R(18);r(x-1,y-14,4,15,bark);oval(x,y-17,10,12,'#437c47');oval(x-1,y-20,9,9,'#8cb944')}
    fence(38,116,19);for(let i=0;i<220;i++)flower(R(352),111+R(160));
    for(let i=0;i<24;i++)meadowFlower(R(350),268+R(19),14+R(20),['#f6a3cd',white,'#ff7157'][i%3])
   }
   for(let i=0;i<62;i++){let x=R(32)+i%2*319,y=116+R(163);if(i%3===0)bush(x,y,8);else meadowFlower(x,y,14+R(34),[white,'#fe636c','#ffbb39'][i%3])}
  }
 }
 g=ctx;ctx.imageSmoothingEnabled=false
}
function ambient(){
 if(forest)falls();
 if(wet)for(let i=0;i<22;i++)r(30+i*13+5*sin(t+i),144+(i*13)%117,5+4*sin(t*2+i),1,'#ffd698b0');
 if(jungle)for(let i=0;i<14;i++){let y=(t*16+17*i)%268;r((i*84+12*sin(y/20))%350,y,3,2,'#a8cb50')}
 if(ocean)for(let i=0;i<36;i++){let y=244-(t*14+59*i)%246;let x=(i*57)%350+4*sin(y/11);oval(x,y,2,2,'#b5fcfc61');r(x,y-1,1,1,white)}
 if(field)for(let i=0;i<14;i++){let x=(t*12+i*48)%363-8,y=93+i*10+5*sin(i+t);r(x,y,2,2,'#fff5ba');r(x-1,y-1,1,1,white)}
 if(night){
  r(0,0,352,268,'#14154388');
  if(!ocean){
   let x=forest?212:wet?221:jungle?138:207,y=forest?37:50;
   oval(x,y,16,16,'#fff3c1');oval(x+6,y-4,14,14,'#484779');glow(x,y,40,'#fffbc139');
   for(let i=0;i<43;i++){g.globalAlpha=.6+.35*sin(t*2+i);r((i*51)%349,(i*31)%46,1,1,white)}g.globalAlpha=1;
  }
 }
 for(let j=0;j<22;j++){let x=(j*49+7*sin(t+j))%351,y=110+(j*31%147)+4*cos(t*1.4+j);
 if(night)glow(x,y,6,'#faf6668a');g.globalAlpha=.6+.4*sin(t*2+j);r(x,y,night?2:1,1,'#ffffb1');g.globalAlpha=1}
}
function project(i,x,y){
 const on=focus===i&&performanceEnd>t,dt=t-focusStart;
 if(forest){drawThing(i,x,y);return}
 oval(x,y,22,4,'#17254665');
 if(wet){
  if(i===0){
   r(x-3,y-35,6,35,bark);r(x-2,y-34,2,33,light);r(x-12,y-43,24,22,wood);r(x-11,y-42,22,19,light);
   oval(x,y-33,5,5,ink);r(x-16,y-24,32,4,bark);r(x-16,y-24,32,2,light);
   for(let k=0;k<13;k++)r(x-16+k,y-43-k,32-k*2,2,k%4?'#e55142':'#98304a')
  }else if(i===1){
   for(let k=0;k<6;k++)lily(x+20*cos(k*1.046),y-5+9*sin(k*1.046)+sin(t+k))
  }else if(i===2){
   for(let j of [-18,14]){r(x+j,y-21,5,24,bark);r(x+j,y-21,3,20,wood)}
   for(let j=0;j<10;j++){r(x-26+j*5,y-16,5,10,bark);r(x-26+j*5,y-16,4,7,light)}
   r(x-16,y-25,8,9,ink);r(x-14,y-23,4,5,'#ffcf5e');
   if(on){let u=(dt*1.1)%1;oval(x+27,y-23*sin(u*3.14),4,2,'#a8e8ff');r(x+22,y-23*sin(u*3.14)-2,2,5,white)}
  }else{
   for(let j=0;j<39;j++){let w=round(15-j*.17);r(x-w,y-j,w*2,2,j%8?white:'#eeb677')}
   for(let j=0;j<17;j++)r(x-18+j,y-38-j,36-2*j,2,'#c33b45');
   r(x-4,y-12,9,12,bark);
   for(let k=0;k<4;k++){let v=t*(on?1.4:.45)+1.57*k;line(x,y-35,x+cos(v)*29,y-35+sin(v)*29,2,bark);line(x+cos(v)*9-1,y-36+sin(v)*9,x+cos(v)*27-1,y-36+sin(v)*27,4,'#ffd574')}
   oval(x,y-35,4,4,bark)
  }
 }else if(jungle){
  if(i===0){
   for(let k=-1;k<2;k++){oval(x+13*k,y-6,11,k?6:10,'#53515b');oval(x+13*k,y-9,10,k?5:9,'#af9480');oval(x+13*k,y-(k?12:15),9,3,'#f1ce87')}
   glow(x,y-21,25,'#ffbe3280');for(let j=0;j<3;j++)r(x-10+j*9+sin(t*4+j)*2,y-20-(t*8+j*7)%15,1,4,light)
  }else if(i===1){
   oval(x,y-3,28,12,'#6e6553');oval(x,y-5,26,11,'#8be7ce');oval(x,y-4,23,9,'#138da9');
   for(let j=0;j<11;j++){let v=j*.57;oval(x+26*cos(v),y+10*sin(v)-6,5,4,'#516068');oval(x+26*cos(v),y+10*sin(v)-8,4,2,'#94ac84')}
   for(let k=0;k<7;k++)r(x+sin(t+k)*17,y-7+cos(t+k)*4,4,1,white)
  }else if(i===2){
   for(let j of [-21,14]){r(x+j,y-40,8,39,'#384943');r(x+j+1,y-39,5,38,'#829368');for(let k=0;k<5;k++)r(x+j-1,y-7-k*8,10,2,'#435639')}
   r(x-26,y-44,52,10,'#355644');r(x-25,y-43,50,5,'#9fc261');
   for(let k=0;k<8;k++){let a=x-20+k*6;line(a,y-41,a+3*sin(t+k),y-31+10*sin(k),2,'#2f9347');r(a,y-44,4,4,'#f78b45')}
  }else{
   for(let j=0;j<39;j++){let w=round(33-j*.59);r(x-w,y-j,2*w,1,'#4a3648');r(x-w+2,y-j,w,1,'#86504a');if(j>15)r(x+sin(j*.35)*2,y-j,5,1,'#e54a2d')}
   oval(x,y-39,11,4,'#ff7635');oval(x,y-39,8,2,light);glow(x,y-36,on?45:20,'#ff622bbd');
   for(let j=0;j<(on?32:5);j++){let z=(t*1.2+j*.17)%1;r(x+z*(j%2?1:-1)*(on?35:7),y-40-sin(z*Math.PI)*(on?36+j%21:9),2,3,j%2?light:'#fb4b33')}
  }
 }else if(ocean){
  if(i===0)for(let k=0;k<5;k++)coral(x-18+k*9,y-2,19+12*Math.abs(cos(k)),['#fb7468','#f8b5ec','#ce448b'][k%3]);
  if(i===1){for(let k=0;k<3;k++){let h=12+k*5;r(x-10+k*8,y-h,8,h,'#594380');r(x-10+k*8,y-h,4,h,'#bd78bf');oval(x-7+k*8,y-h,5,2,'#fdabcf')}
   for(let k=0;k<17;k++){let v=(t*19+k*6)%89,xx=x+sin(v*.15+k)*11,yy=y-20-v;oval(xx,yy,3,3,'#c9fffb73');r(xx,yy-2,2,1,white)}
  }
  if(i===2){
   r(x-1,y-53,3,46,bark);for(let j=0;j<25;j++)r(x+2,y-51+j,j*.92,1,j%7?white:'#eab175');
   for(let j=0;j<16;j++)r(x-25+j*.7,y-19+j,50-1.4*j,1,j%5?wood:bark);
   for(let j=-1;j<=1;j++)oval(x+12*j,y-12,3,3,ink);coral(x+17,y,16,'#e67868')
  }
  if(i===3){for(let k=0;k<7;k++)line(x,y-4,x+19*sin(k*.42-1.26),y-4-20*cos(k*.42-1.26),6,'#b773b6');
   oval(x,y-4,22,6,'#ffbbd2');oval(x,y-5,17,4,'#9b638f');glow(x,y-13,on?54:27,'#91f8ff');oval(x,y-14+sin(t*3)*2,8,8,'#b5eef5');oval(x-2,y-16+sin(t*3)*2,5,5,white)}
 }else{
  if(i===0)for(let k=-1;k<2;k++){
   let a=x+k*14,h=k?26:43;line(a,y,a,y-h,3,'#4f8036');oval(a-4,y-12,6,2,'#427c39');for(let j=0;j<10;j++)oval(a+8*cos(j*.628),y-h+8*sin(j*.628),4,4,'#ffbd35');oval(a,y-h,6,6,'#83432f')
  }
  if(i===1){for(let k=0;k<21;k++){let w=round(24-k*.8);r(x-w,y-k,2*w,1,k%5?'#a15736':'#cf8044')}oval(x,y-21,9,3,bark);oval(x,y-21,6,2,ink);for(let j=0;j<5;j++)r(x+23-(t*9+j*8)%45,y-1,3,2,ink)}
  if(i===2){r(x-16,y-24,32,25,bark);for(let j=0;j<6;j++)r(x-14+j*5,y-24,3,23,wood);oval(x,y-25,18,7,'#d28849');oval(x,y-25,14,5,light);oval(x,y-25,8,3,wood);oval(x,y-25,6,2,light);meadowFlower(x-13,y-23,14,white);
   let a=x+11+(on?sin(t*4)*12:0);r(a-9,y-4,18,8,bark);oval(a+8,y,4,4,light)}
  if(i===3){for(let j=-2;j<3;j++){let a=x+j*9,d=y-34+Math.abs(j)*8;line(a,y,a+3,d,2,'#225755');glow(a,d,14,'#fff280aa');oval(a,d,5,7,'#c78af5');r(a-4,d+3,9,4,white)}
   if(on)for(let j=0;j<36;j++){let a=x+cos(t+j)*62,d=y-42+28*sin(t*1.8+j*3);glow(a,d,9,'#fff376');r(a,d,2,2,white)}
  }
 }
}
const palette=['#fa982f','#ab5530','#808499','#a05731','#879ad2'],pale=['#ffe3af','#ffd69d','#efecdf','#dd9853','#bcccf4'];
function burst(x,y,kind=0,n=5){for(let i=0;i<n;i++)fx.push({x,y,dx:(Math.random()-.5)*38,dy:-20-Math.random()*19,born:t,kind})}
function animal(a){
 const {i,x,y}=a,c=faces[i].shine?'#eea738':palette[i],p=faces[i].shine?white:pale[i],step=a.walk?Math.floor(t*7)%2:0;
 let jump=0,happy=a.love>t,rest=a.rest>t;
 if(rest&&a.use===0)jump=30+Math.abs(sin(t*4))*9;
 else if(happy)jump=Math.abs(sin(t*6))*5;
 if(rest&&a.use===1&&sin(t*4)>.45)jump=2;
 oval(x,y,10+i,3,'#31594292');
 if(selected===i){let yy=y+6;for(let k=0;k<3;k++)r(x-3+k,yy+k,7-k*2,1,white)}
 g.save();g.translate(round(x),round(y-jump));g.scale(a.dir,1);
 let size=[18,19,20,22,27][i],dx=i===4?5:i===1?2:4,dy=step?1:0;
 let tail=(i===2?-5:-9)+2*sin(t*3+i);
 if(i===1){
 for(let w of [4,2]){let d=(4-w)/2;for(let j=0;j<25;j++){let a=1+j*.217,rad=8-j*.205;r(-15+cos(a)*rad+d,tail-2+sin(a)*rad+d,w,w,w===4?ink:c)}}
 }else if(i<=2){for(let [w,color] of [[5,ink],[3,c]]){
 let d=(5-w)/2;line(-7+d,-7+d,-14+d,tail+d,w,color);line(-14+d,tail+d,-15+d,tail-6+d,w,color);
 }if(i===2)r(-14,tail-5,3,3,p)}
 for(let j of i>2?[-10,2]:[-7,2]){let foot=j+(a.walk?(j>0?1:-1)*(step?2:-1):0);r(foot,-6,7,8,ink);r(foot+1,-5,5,6,c);r(foot+2,-1,4,2,p)}
 oval(-2,-9-dy,8+(i>2?3:0),6+(i>2?2:0),ink);oval(-2,-9-dy,7+(i>2?3:0),5+(i>2?2:0),c);r(0,-9-dy,5,4,p);
 if(i===0){r(-8,-10-dy,2,4,'#994528');r(-5,-11-dy,2,4,'#994528')}
 let h=-size-8-dy-(i>2?2:0)+round(sin(t*2+i)*.7);if(rest&&a.use===1)h+=4;
 if(i===4)h+=7;if(i===1)h-=1;if(faces[i].img.naturalWidth)g.drawImage(faces[i].img,dx-Math.floor(size/2),h,size,size);
 g.restore();
 if(happy||rest){let xx=x-1,yy=y-jump-size-16+sin(t*5);r(xx-2,yy,3,2,'#ed395d');r(xx+2,yy,3,2,'#ed395d');r(xx-2,yy+2,7,1,'#ed395d');r(xx-1,yy+3,5,1,'#ed395d');r(xx,yy+4,3,1,'#ed395d');r(xx-1,yy,1,1,white)}
}
const missions=[[[0,1],[3],[4,2],[2]],[[0,3],[1],[4],[2]],[[0,2],[1,3],[0,4],[4]],[[0,1],[2],[3,4],[0]],[[1,2],[0],[3,4],[2]]];
const inks=[[],['#cb5732','#ffc83b','#f6efe1','#9f7564','#925034'],['#93ce3d','#4d9c57','#7bc443','#338153','#278557'],['#a7ccef','#de785a','#468ace','#368fbe','#609bb9'],['#df432f','#e6443b','#b477cc','#f7b725','#7e6453']];
function portraitAt(i,x,y,size){const f=faces[i];if(f?.img.naturalWidth)g.drawImage(f.img,round(x-size/2),round(y-size/2),size,size)}
function critter(a){
 const {i,x,y}=a,f=faces[i],flying=wet&&![1,2].includes(i)||field&&i>0&&i!==4||wet&&focus===3&&performanceEnd>t;
 const bob=slow?0:round(1.5*sin(t*4+i)),s=[18,19,21,23,26][i],flip=a.dir,happy=a.love>t,c=f.shine?'#faba3c':inks[b][i];
 if(forest)animal(a);
 else{
  let yy=y-(flying?7:0)+bob-(happy?Math.abs(sin(t*6))*3:0);
  if(!ocean)oval(x,y,10,2,'#10294452');
  if(selected===i)for(let j=0;j<3;j++)r(x-3+j,y+5+j,7-j*2,1,white);
  g.save();g.translate(round(x),round(yy));g.scale(flip,1);
  if(wet){
   const flap=round(sin(t*10+i)*6);
   if(flying)for(let d of [-1,1]){line(d*4,-12,d*16,-15+flap,5,ink);line(d*5,-12,d*16,-15+flap,3,c);r(d*15,-16+flap,3,2,white)}
   else {oval(-4,-6,11,5,ink);oval(-4,-7,10,5,c);oval(-6,-7,6,3,white);r(-15,-1,27,1,'#b2faff');r(-21,1,8,1,'#eafaff');if(i===1&&f.n>=2)portraitAt(i,-21,-7,10)}
   portraitAt(i,flying?0:4,-s/2-5,s)
  }else if(jungle){
   if(i===2){oval(-4,-5,11,5,ink);oval(-4,-6,10,4,c);r(-10,-5,12,1,light)}
   else{
    let w=i===3?16:11;
    line(-5,-7,-w-7,-5+bob,4,ink);line(-5,-7,-w-7,-5+bob,2,c);
    for(let d of [-7,2])r(d+round(sin(t*8)*2)*(a.walk?1:0),-5,5,6,ink);
    oval(-4,-8,w,6,ink);oval(-4,-8,w-1,5,c);
    if(i===1){oval(-6,-10,10,8,'#4c5430');oval(-6,-12,7,5,'#91c54b');r(-10,-14,5,2,light)}
    if(i===4)for(let j=0;j<3;j++)r(-13+4*j,-16,3,4,'#ff9448')
   }
   portraitAt(i,6,-s/2-5,s)
  }else if(ocean){
   portraitAt(i,0,-s/2,s+4);if(a.walk&&sin(t*5)>0){r(-s*.6,-8,4,1,'#e8fff5');r(-s*.75,-5,3,1,'#a4e8ff')}
  }else{
   if(!flying){for(let j=-1;j<2;j++){line(j*5,-6,j*6+bob,0,2,ink)}oval(-6,-10,7,6,ink);oval(-6,-10,5,4,c)}
   if(i===3||i===1)for(let d of [-1,1])oval(d*9,-13+round(sin(13*t)*5),6,3,'#fff9d6ac');
   if(i===0&&a.use===1)oval(11,-19,5,3,light);
   if(i===2)g.scale(1+.14*sin(9*t),1);
   portraitAt(i,flying?0:4,-s/2-4,s)
  }
  g.restore();
  if(happy){r(x-3,yy-s-13,3,3,'#f24767');r(x+1,yy-s-13,3,3,'#f24767');r(x-2,yy-s-11,5,2,'#f24767');r(x-1,yy-s-9,3,1,'#f24767')}
 }
 if(f.tier>=1)r(x-8,y-3,3,2,'#ff9ec0');
 if(f.tier>=2)glow(x-8,y-5,10,'#ffce5199');
 if(f.tier>=3){let z=y-s-17-(forest&&a.use===0&&a.rest>t?34:0);r(x-6,z,13,2,light);for(let d of [-5,0,5])r(x+d,z-(f.tier===4?4:1),2,f.tier===4?5:1,white)}
 if(f.shine){let v=x+11*sin(t*3),h=y-22+9*cos(t*2);r(v-2,h,5,1,white);r(v,h-2,1,5,white)}
}
function destination(a,x,y,use=-1){
 a.tx=clamp(x,24,328);a.ty=clamp(y,42,249);a.use=use;a.rest=0;a.walk=false
}
function update(a,dt){
 const {i}=a,age=t-focusStart,id=a.use;
 if(id>=0&&performanceEnd>t){
  let [x,y]=built[id]||[175,198],k=a.rank,phase=k*6.283/Math.max(1,actors.length);
  if(id===4||forest&&id===3){x=forest?115:176;y=forest?184:185;a.tx=x+(k-(actors.length-1)/2)*36;a.ty=y+8*sin(k*2)}
  else if(forest){
   if(id===0){a.tx=x+(i===1?16:-16);a.ty=y+3}
   if(id===1){a.tx=x+21;a.ty=y+3}
   if(id===2){a.tx=age<1.5?211:age<(i===4?2.2:1.5)?213:age<(i===4?5:4)?295:211;a.ty=i===4?184:174;if(i===4&&age>3.7&&R(3)===0)burst(233,175,2,2)}
  }else if(wet){
   if(id===0){a.tx=x+(i===3?14:-12);a.ty=y-33}
   if(id===1){a.tx=x+31*sin(age*1.8);a.ty=y+13*cos(age*1.8)}
   if(id===2){a.tx=x+25+23*cos(age*2);a.ty=y-56+50*Math.pow(Math.max(0,sin(age*2)),4);if(a.y>y-14)burst(a.x,y,2,2)}
   if(id===3){a.tx=174+70*sin(age*1.2)+(k-(actors.length-1)/2)*32;a.ty=82+Math.abs(k-(actors.length-1)/2)*23+15*cos(age)}
  }else if(jungle){
   if(id===0){a.tx=x+(i===0?-12:15);a.ty=y-8}
   if(id===1){a.tx=x+18*sin(age*1.8+k*3);a.ty=y+6*cos(age*1.8+k*3);if(!R(12))burst(x,y,2,2)}
   if(id===2){a.tx=x+(i===0?-19:32*sin(age*2));a.ty=i===0?y-30+15*sin(age*3):y+5;if(i===4&&sin(7*age)>.83)burst(a.x,a.y,1,2)}
   if(id===3){a.tx=x>175?43+29*k:308-29*k;a.ty=143+22*k+7*sin(age*6+k)}
  }else if(ocean){
   if(id===0){a.tx=x+31*sin(age*2+i*3);a.ty=y-18+18*cos(age*2+i*3)}
   if(id===1){a.tx=x+5*sin(age*6);a.ty=y-30-74*Math.abs(sin(age*1.6))}
   if(id===2){a.tx=x+53*sin(age*(i===3?2.4:1.2));a.ty=y-(i===3?17:46)+13*cos(age*1.3)}
   if(id===3){let rad=37+20*sin(age*2);a.tx=x+rad*cos(phase+age*1.9);a.ty=y-4+.72*rad*sin(phase+age*1.9)}
  }else{
   if(id===0){a.tx=x+(i===2?11:-14);a.ty=y-24+6*sin(age*3+i)}
   if(id===1){a.tx=x+42*cos(age*1.4);a.ty=y+4}
   if(id===2){a.tx=x+(i===3?30*cos(age*2):10*sin(age*4)-9);a.ty=y+(i===3?-32+10*sin(age*2):6)}
   if(id===3){a.tx=x+62*sin(age*1.7+phase);a.ty=y-25+32*cos(age*2+phase)}
  }
  a.tx=clamp(a.tx,21,331);a.ty=clamp(a.ty,45,250)
 }else if(id>=0||a.next<t){
  const fly=wet&&[0,3,4].includes(i)||field&&[2,3].includes(i);
  const x=forest?43+R(157):38+R(275),y=fly?58+R(88):ocean?61+R(157):wet?151+R(94):137+R(103);
  destination(a,x,y);a.next=t+4+R(6)
 }
 let dx=a.tx-a.x,dy=a.ty-a.y,len=Math.hypot(dx,dy);a.walk=len>.8;
 if(a.walk){
  let d=slow?len:Math.min(dt*(a.use<0?24+i*2:forest?105:150),len);a.x+=dx*d/len;a.y+=dy*d/len;if(Math.abs(dx)>1)a.dir=Math.sign(dx)
 }else if(a.use>=0&&!a.rest){a.rest=performanceEnd;if(forest&&a.use===0)a.dir=i===1?-1:1;if(forest&&a.use===1)a.dir=-1;burst(a.x,a.y-18)}
}
function decorateScene(){
 g=bg.getContext('2d');
 const [style,trim]=styles;
 if(ocean){
  if(style===1){oval(69,221,22,23,'#6a5478');oval(69,218,15,16,'#153253');coral(53,217,20,'#fb6675')}
  if(style===2){for(let i=0;i<39;i++){let w=round(10-i*.14);r(53-w,224-i,w*2,1,i%9<3?'#e3b65f':'#566184')}oval(53,183,10,8,'#193353');oval(53,182,7,6,'#85fdfc');glow(53,182,31,'#bffffa')}
  if(style===3){oval(66,223,30,37,'#413464');oval(66,225,18,30,'#1a5796');coral(42,220,22,'#de7dcb');coral(88,224,20,'#f08582')}
  if(trim===1)fence(118,246,8);
  if(trim===2)for(let i=0;i<5;i++){let x=119+27*i;r(x,227,2,16,'#296862');oval(x,227,4,5,white);glow(x,226,16,'#80f8fc')}
  if(trim===3){for(let i=0;i<8;i++){let x=116+16*i;r(x,231,2,13,'#2a425d');r(x+1,231,8,5,i%2?light:'#e76859')}}
  if(kinds===list.length&&kinds){oval(304,229,18,9,'#414565');r(292,218,24,4,light)}
  g=ctx;return
 }
 if(kinds===list.length&&kinds){r(293,108,17,15,'#574240');r(290,119,23,4,'#382e3b');r(295,112,13,5,'#c59054')}
 if(forest&&style===1)cabin(76,114);
 if(!forest&&style===1){g.save();g.translate(54,110);g.scale(.68,.68);cabin(0,0);g.restore()}
 if(style===2){
  let x=forest?76:53,y=107;
  for(let i=0;i<38;i++){let w=round(10-i*.15);r(x-w,y-i,w*2,1,Math.floor(i/8)%2?white:'#d34c40')}
  r(x-8,y-42,16,6,ink);r(x-6,y-45,12,8,light);r(x-9,y-46,18,3,bark);glow(x,y-40,21,'#ffd969bd')
 }
 if(style===3){const x=forest?78:55,y=ocean?134:108;for(let d of [-1,1]){r(x+d*18-3,y-31,6,31,bark);r(x+d*18-2,y-31,3,31,wood)}
 for(let j=-21;j<=21;j++)r(x+j,y-38+round(j*j/52),1,7,light);r(x-10,y-34,22,9,bark);r(x-8,y-33,18,5,light)}
 if(trim===1)fence(117,110,8);
 if(trim>1){
  for(let x of [110,169,228])r(x,80,2,28,bark);
  for(let j=0;j<119;j++){let x=j+110,y=80+round(6*Math.abs(sin(j*Math.PI/59)));r(x,y,1,1,bark);
   if(j%11===5){if(trim===2){r(x-2,y+1,5,7,light);if(night)glow(x,y+3,11,'#ffe481')}else for(let k=0;k<6;k++)r(x-3+k*.5,y+k,7-k,1,['#ff7664',light,'#a1efd8'][j%3])}
  }
 }
 if(kinds===list.length&&kinds){
  r(289,108,27,5,ink);r(291,105,23,5,light);r(294,101,17,4,'#ad6735')
 }
 g=ctx
}
function redrawWorld(){if(forest)landscape();else otherWorld();decorateScene()}
let statue=new Image;
if(kinds===list.length&&kinds){
 const markup=homePortrait(list.at(-1),true);
 statue.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">'+markup.slice(markup.indexOf('>')+1,markup.lastIndexOf('</svg>'))+'</svg>')
}
function save(){
 if(!Array.isArray(refuge.projects))refuge.projects=[];
 if(!Array.isArray(refuge.dusk))refuge.dusk=[];
 refuge.projects[b]=spots;refuge.dusk[b]=night;persistHome()
}
function say(s){const n=$('#wildNotice');n.textContent=s;n.hidden=false;toast=t+3.1}
function startAct(id,manual=true){
 if(!actors.length)return;
 const allPlay=id>=3,who=actors.filter(a=>allPlay||missions[b][id].includes(a.i)),performers=who.length?who:[actors[0]];
 focus=id;focusStart=t;performanceEnd=t+(id===4?4:7);nextShow=performanceEnd+5;
 if(manual&&id===3&&(forest||field)&&!night){night=true;save();redrawWorld();timeButton()}
 for(const a of actors){
  if(performers.includes(a)){a.use=id;a.rest=0;a.love=t+1.7}
  else if(a.use>=0){a.use=-1;a.next=0}
 }
 if(manual){
  const a=performers[0];routeCue('animal',faces[a.i].name,{pair:false});
  if(id===4)say('Everyone’s here!');
  else if(id===3)say(['Moonlit gathering','Flying in formation','Eruption!','Pearl spiral','Firefly dance'][b]);
  else say((who.length?plans[id][0]+' · '+performers.map(p=>faces[p.i].name).join(' & '):faces[a.i].name+' explores the '+plans[id][0].toLowerCase()));
  if(id<4)burst(...spots[id],1,23)
 }
}
function isOpen(x,y){
 if(forest&&placing===2)return x===246&&y===179;
 if(x<36||x>316||y<(ocean?95:126)||y>243)return false;
 if(forest&&x>Math.min(205,river(y)-width(y)-22))return false;
 if(forest&&Math.abs(x-246)<54&&Math.abs(y-179)<39)return false;
 return !spots.some((v,i)=>i!==placing&&v&&Math.abs(x-v[0])<54&&Math.abs(y-v[1])<43)
}
function choices(){
 if(forest&&placing===2)return [sites[2]];
 const options=[sites[placing],...sites.filter((p,i)=>i!==placing&&!(forest&&i===2))].filter(p=>isOpen(...p));
 for(let y=139;y<244&&options.length<3;y+=49)for(let x=45;x<318&&options.length<3;x+=58){
  if(isOpen(x,y)&&!options.some(([a,c])=>Math.hypot(a-x,c-y)<38))options.push([x,y])
 }
 return options
}
function place(x,y){
 const i=placing;
 if(i<0||!habitatReady(i,total,kinds))return;
 if(!isOpen(x,y)){say(forest&&i===2?'Choose the river crossing.':'Choose a ring or a clear space.');return}
 built[i]=spots[i]=[x,y];bridged=forest&&!!built[2];save();placing=-1;mode='';refresh();startAct(i)
}
function timeButton(){$('#wildTime').textContent=night?'☀ Day':'☾ Night'}
const side=$('#wildBody');
function refresh(){
 const n=spots.filter(Boolean).length;
 $('.wildProgress i').style.width=n*25+'%';
 const next=spots.findIndex(v=>!v);
 let tip=next<0?'All four projects built. Tap one to see it in action.':habitatReady(next,total,kinds)?plans[next][1]:'Next up · '+plans[next][0]+'. Rescue '+(total<habitatGoals[next][0]?(habitatGoals[next][0]-total)+' more '+families[b].toLowerCase():'another kind of '+families[b].toLowerCase().replace(/s$/,''))+'.';
 function team(id){
  const group=missions[b][id].map(i=>list[i]).filter(Boolean);
  return '<div class="projectTeam">'+group.map(a=>'<span class="'+(a.n?'':'absent')+'">'+homePortrait(a)+tripText(a.name)+'</span>').join('')+'</div>'+
  (group.some(a=>!a.n)?'<p>Rescue '+group.filter(a=>!a.n).map(a=>tripText(a.name)).join(' and ')+' to see the full activity.</p>':'')
 }
 const grid=plans.map(([name,desc],i)=>{
  let [goal,m]=habitatGoals[i],ready=habitatReady(i,total,kinds);
  const req=[total<goal?goal+' safe':'',kinds<m&&m>1?m+' kinds':''].filter(Boolean).join(' · ');
  return '<button data-project="'+i+'" class="'+(spots[i]?'built':ready?'available':'locked')+'" '+(ready?'':'disabled')+'><b>'+name+'</b><small>'+(spots[i]?'✓ Visit':ready?'＋ Build':req)+'</small></button>'
 }).join('');
 let markup='<div class="wildTabs">'+['Projects','Animals','Decor'].map((s,i)=>'<button data-wildtab="'+i+'" aria-pressed="'+(mode===['','animals','decor'][i])+'">'+s+'</button>').join('')+'</div>';
 if(placing>=0){
  markup+='<strong>'+plans[placing][0]+'</strong><p>'+plans[placing][1]+'</p>'+team(placing)+'<p>'+(forest&&placing===2?'Build at the river crossing.':'Tap a ring or an open spot in the scene.')+'</p><button id="wildAuto">Place here</button><button id="wildCancel">Cancel</button>'
 }else if(mode==='animals'){
  markup+='<div class="homeGrid">'+animalTiles+'</div>'+info;
  if(chosen?.n)markup+='<button id="wildPet">Call '+tripText(chosen.name)+'</button>';
  else markup+='<p>Rescue this animal to bring it home.</p>'
 }else if(mode==='decor'){
  markup+=store+'<p>Unlocked by total rescues here. No animals spent.</p>'
 }else if(mode.startsWith('show')){
  const id=Number(mode.slice(4));
  markup+='<strong>'+plans[id][0]+'</strong><p>'+plans[id][1]+'</p>'+team(id)+'<div class="wildActions"><button id="wildReplay">Replay</button>'+(forest&&id===2?'':'<button id="wildMove">Move</button>')+'</div><button id="wildCancel">All projects</button>'
 }else{
  markup+='<div class="wildMeta">'+n+' / 4 built <span>'+kinds+' / '+list.length+' animals</span></div><div class="wildGrid">'+grid+'</div><p>'+tip+'</p>'
 }
 side.innerHTML=markup;
 if(placing>=0){const p=choices()[0];$('#wildAuto').disabled=!p;$('#wildAuto').onclick=()=>{if(p)place(...p)}}
 if($('#wildCancel'))$('#wildCancel').onclick=()=>{mode='';placing=-1;refresh()};
 if($('#wildMove'))$('#wildMove').onclick=()=>{placing=Number(mode.slice(4));refresh()};
 if($('#wildReplay'))$('#wildReplay').onclick=()=>startAct(Number(mode.slice(4)));
 if($('#wildPet'))$('#wildPet').onclick=()=>call(selected);
 all('[data-wildtab]').forEach(el=>el.onclick=()=>{flick();go(b,chosen?.species,['','animals','decor'][+el.dataset.wildtab])});
 all('[data-project]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.project;
  if(spots[i]){mode='show'+i;startAct(i)}else{placing=i;flick()}
  refresh()
 });
 controller.refresh()
}
function call(i){
 const a=actors.find(p=>p.i===i);if(!a)return;
 selected=i;destination(a,forest?129:176,220);a.love=t+3;a.next=t+5;burst(a.x,a.y-22);routeCue('animal',faces[i].name,{pair:false});say(faces[i].name+' · '+tripNum(faces[i].n)+' safe')
}
$('#wildCall').disabled=!kinds;$('#wildCall').onclick=()=>startAct(4);
$('#wildTime').onclick=()=>{night=!night;save();redrawWorld();timeButton();flick()};
canvas.onclick=e=>{
 const rect=canvas.getBoundingClientRect(),x=round((e.clientX-rect.left)*352/rect.width),y=round((e.clientY-rect.top)*268/rect.height);
 if(placing>=0){
  const snap=choices().find(([a,c])=>Math.hypot(x-a,y-c)<20);
  if(snap)place(...snap);else place(x,y);return
 }
 const a=actors.find(p=>Math.hypot(p.x-x,p.y-12-y)<19);
 if(a){call(a.i);return}
 const i=spots.findIndex(p=>p&&Math.abs(x-p[0])<27&&y>p[1]-49&&y<p[1]+9);
 if(i>=0)startAct(i)
};
let prev=0;
function frame(now){
 if(!canvas.isConnected||!modal.open)return;
 requestAnimationFrame(frame);
 if(document.hidden||now-prev<interval-1)return;
 const dt=Math.min(.16,(now-prev)/1000);prev=now;t+=dt;
 g=ctx;g.drawImage(bg,0,0);ambient();
 if(statue.naturalWidth)g.drawImage(statue,ocean?293:291,ocean?198:81,22,22);
 if(t>nextShow&&placing<0&&!slow&&!saveBattery){
  const ids=Object.keys(built).map(Number);nextShow=t+10;
  if(ids.length)startAct(ids[(ids.indexOf(focus)+1)%ids.length],false)
 }
 let objects=actors.map(a=>{if(!slow||a.use>=0||a.love>t)update(a,dt);return [a.y,()=>critter(a)]});
 for(let [i,[x,y]] of Object.entries(built))objects.push([y,()=>project(+i,x,y)]);
 objects.sort((a,c)=>a[0]-c[0]).forEach(o=>o[1]());
 if(placing>=0){
  choices().forEach(([x,y],idx)=>{
   oval(x,y,18,7,'#10203fb0');
   for(let j=0;j<12;j++)r(x+16*cos(j*.524+t),y+6*sin(j*.524+t),3,2,idx?'#ffed9e':'#73ffcf');
   r(x-4,y-1,10,2,white);r(x,y-4,2,8,white)
  })
 }
 for(let j=fx.length-1;j>=0;j--){let {born,x,y,dx,dy,kind}=fx[j],age=t-born;if(age>1.45){fx.splice(j,1);continue}
 let a=x+dx*age,b=y+dy*age+(kind===2?32:9)*age*age;
 g.globalAlpha=Math.min(1,2.9-2*age);let c=kind===2?'#87efff':[white,'#ffda4d','#ff9765'][j%3];r(a-1,b,3,1,c);r(a,b-1,1,3,c);g.globalAlpha=1}

 if(t>toast)$('#wildNotice').hidden=true
}
const positions=forest?[[52,157],[126,195],[171,141],[181,230],[67,230]]:wet?[[72,79],[102,191],[205,227],[264,104],[168,74]]:ocean?[[74,128],[154,78],[164,201],[281,110],[248,178]]:[[50,150],[83,232],[160,170],[268,145],[281,235]];
list.forEach((a,i)=>{if(!a.n)return;const [x,y]=positions[i%5];actors.push({i,x,y,tx:x,ty:y,rank:actors.length,use:-1,rest:0,next:2+i*.4,dir:i>1?-1:1,love:0})});
redrawWorld();timeButton();refresh();requestAnimationFrame(frame);
}


const homeBiomes=['Forest','Wetlands','Jungle','Ocean','Meadow'];
const biomeInk=['#8feb9b','#ffb9dc','#59e5c7','#82cdff','#ffdf75'];
const homeTiers=[10,50,100,500],homeTitles=['Flowers','Lantern','Halo','Crown'];
let lastHomeUnlocks=[];
