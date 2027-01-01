const mapThumbnailCache=new Map();
// Reuse the race landscape, without starting a race or its effects.
const thumbnailSizer=new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected&&target.clientWidth&&target._route)mapThumbnail(target,target._route)
});
function mapThumbnail(dest,selected){
 if(!dest.clientWidth||!dest.clientHeight)return;
 const h=selected.build.hazard,portrait=dest.clientHeight>dest.clientWidth*.58;
 const H=portrait?Math.min(560,Math.max(210,Math.round(370*dest.clientHeight/dest.clientWidth))):Math.max(95,Math.min(146,Math.round(370*dest.clientHeight/dest.clientWidth)));
 const key=h+'-'+H+'-'+mapFor(selected);
 if(dest.dataset.scene===key)return;
 let snapshot=mapThumbnailCache.get(key);
 if(!snapshot){
  snapshot=document.createElement('canvas');
  snapshot.width=370;snapshot.height=H;
  createRoadView({shown:[7,0],height:H},selected,snapshot);
  if(mapThumbnailCache.size>=6)mapThumbnailCache.delete(mapThumbnailCache.keys().next().value);
  mapThumbnailCache.set(key,snapshot)
 }
 dest.dataset.scene=key;
 dest.width=370;dest.height=H;dest.getContext('2d').drawImage(snapshot,0,0);
}
function createRoadView(v,selected=room,snapshot=null){
 const world=roadSets.get(selected.endless?'Entropy':threats[selected.build.hazard][0])||roadSets.get(tracks[selected.art]==='Moon Pines'?'Blizzard':tracks[selected.art]==='Neon Mile'?'Serial Killer':'Rockslide');
 if(!snapshot)selected.track=world.title;
 const W=370,moon=world.feature==='snow',city=world.feature==='mirrorball';
 if(!snapshot)$('#roadWorld').setAttribute('aria-label',world.title);
 const shades=world.land!=='classic'?[world.deep,'#473956','#312c46','#191c34']:city?['#67557b','#514567','#403759','#2d2848']:moon?['#435d8b','#374d75','#2d3c61','#222d4c']:['#80586a','#684455','#51394a','#392d41'];
 const pavement=Array.from({length:97},(_,i)=>{
  const j=Math.min(2,i>>5),a=parseInt(shades[j].slice(1),16),b=parseInt(shades[j+1].slice(1),16);
  return 'rgb('+[16,8,0].map(s=>Math.round(((a>>s)&255)*(1-i/32+j)+((b>>s)&255)*(i/32-j))).join(',')+')'
 });
 const hazard=selected.build.hazard,blizzard=hazard===4,wildfire=hazard===0;
 const scene=snapshot||$('#roadWorld'),hud=snapshot?null:$('#roadLabels'),ride=v.horses?.[0],rear=ride?.querySelector('.coach');
 const vehicle=rear?.getContext('2d'),road=snapshot?null:scene.getContext('2d'),c=snapshot?null:hud.getContext('2d');
 const landscape=snapshot||document.createElement('canvas');
 const {sin,cos,exp,pow,PI,round:rnd,abs,max,min}=Math;
 const cl=x=>min(1,max(0,x)),sm=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,k)=>a+(b-a)*k,fract=x=>x-Math.floor(x);
 const orange=threats[hazard][1],lightColor=blizzard?'#e0fcff':'#fff3a6';
 const art=snapshot?null:new Image();if(art)v.finaleArt=art;
 if(art)art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(storm(hazard).replace('<svg ','<svg width="96" height="80" '));
 function icon(x,y,w,h){if(art.complete&&art.naturalWidth)c.drawImage(art,x,y,w,h)}
 function type(t,x,y,col,size){c.font='bold '+size+'px Consolas,monospace';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
 let g=road,H=160,lastKey='',crew=[],rideBox='',labelsDirty=true;
 const sprites=new Map(),font=new Map();
 if(rear&&(extraRides.has(mount?.id)||riding('Sleigh')||riding('Rocket')||riding('Monster')))rear.height=74;
 function crewTile(id,pixels,w=16,h=16){
  if(!sprites.has(id)){
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const ctx=tile.getContext('2d'),template=document.createElement('template');
   template.innerHTML=svg('0 0 '+w+' '+h,pixels??portrait(id));
   for(const el of template.content.querySelectorAll('path,rect')){
    ctx.fillStyle=el.getAttribute('fill');
    if(el.hasAttribute('d'))ctx.fill(new Path2D(el.getAttribute('d')));
    else ctx.fillRect(+el.getAttribute('x'),+el.getAttribute('y'),1,1)
   }
   sprites.set(id,tile)
  }
  return sprites.get(id)
 }
 function passengers(cards){
  crew=cards.map(card=>crewTile(card.animal))
 }
 function flat(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function round(x,y,w,h,radius,col,outline,weight=1){c.beginPath();c.roundRect(x,y,w,h,radius);c.fillStyle=col;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=weight;c.stroke()}}
 function word(t,x,y,w,h,col){
  if(!font.has(t)){
   const [size,p]=glyphs(t,true);
   if(font.size>100)font.clear();
   font.set(t,[size,new Path2D(p.match(/d="([^"]+)"/)[1])])
  }
  const [size,path]=font.get(t);
  c.save();c.translate(x-w/2,y);c.scale(w/size,h/7);c.fillStyle=col;c.fill(path);c.restore()
 }
 function resize(w,h){
  H=max(108,min(720,rnd(W*h/w)));
  
  const density=deviceOptions.density(min(saveBattery?2:3,max(1.5,w*devicePixelRatio/W)),3);
  if(landscape.width===W&&landscape.height===H&&scene.height===H&&scene.width===W&&hud.width===rnd(W*density)&&hud.height===rnd(H*density))return;
  scene.width=landscape.width=W;scene.height=landscape.height=H;
  hud.width=rnd(W*density);hud.height=rnd(H*density);
  c.setTransform(hud.width/W,0,0,hud.height/H,0,0);c.imageSmoothingEnabled=false;
  lastKey=''
 }
 const random=(n,s=0)=>fract(sin(n*172.33+s*761.17+32)*9493.221);
 let state=1;

const r=n=>Math.floor((state=state*16807%2147483647)/2147483647*n);

function B(x,y,w,h,col){g.fillStyle=col;g.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))}
function oval(x,y,w,h,col){for(let j=-h;j<=h;j++){let a=rnd(w*Math.sqrt(max(0,1-(j/h)**2)));B(x-a,y+j,2*a+1,1,col)}}
function glow(x,y,radius,hex,a=1){let rad=g.createRadialGradient(x,y,0,x,y,radius);rad.addColorStop(0,hex);rad.addColorStop(1,hex.slice(0,7)+'00');g.globalAlpha=a;B(x-radius,y-radius,2*radius,2*radius,rad);g.globalAlpha=1}
function line(x,y,u,v,c,w=1){let n=max(1,abs(v-y),abs(u-x));for(let j=0;j<=n;j++)B(x+(u-x)*j/n,y+(v-y)*j/n,w,w,c)}
function polygon(c,...p){let lo=H,hi=0;
 for(let k=1;k<p.length;k+=2){lo=min(lo,p[k]);hi=max(hi,p[k])}
 for(let y=rnd(lo);y<=rnd(hi);y++){let a=[];for(let i=0,l=p.length-2;i<p.length;l=i,i+=2){let y0=p[i+1],y1=p[l+1];if((y0<=y&&y1>y)||(y0>y&&y1<=y))a.push(rnd(p[i]+(p[l]-p[i])*(y-y0)/(y1-y0)))}
 a.sort((a,b)=>a-b);for(let j=0;j+1<a.length;j+=2)B(a[j],y,a[j+1]-a[j],1,c)
 }}
function grad(y,h,colors){const gr=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));B(0,y,W,h,gr)}
function spark(x,y,color){B(x-1,y,3,1,color);B(x,y-1,1,3,color);B(x,y,1,1,'#fffeda')}
// Cache common pixel sizes on a single bounded sheet per road. Large foreground
// scenery still renders directly so it never gets scaled or blurred.
const props=new Map();
let sheet,xNext=0,yNext=0,rowHeight=0;
function roadsideSprite(paint,x,y,size){
 if(size>64||size<1)return paint(x,y,size);
 const tree=paint===pine,key=tree?size:-size;
 let tile=props.get(key);
 if(!tile){
  const dx=(tree?rnd(size*.23):size)+2,dy=Math.ceil(size*1.01)+3;
  const w=dx*2+1,h=dy+4;
  if(xNext+w>512){yNext+=rowHeight;xNext=rowHeight=0}
  if(yNext+h>256)return paint(x,y,size);
  if(!sheet){sheet=document.createElement('canvas');sheet.width=512;sheet.height=256}
  const orig=g;g=sheet.getContext('2d');
  paint(xNext+dx,yNext+dy,size);
  g=orig;
  tile={sx:xNext,sy:yNext,w,h,dx,dy};props.set(key,tile);
  xNext+=w;rowHeight=max(rowHeight,h)
 }
 const {sx,sy,w,h,dx,dy}=tile;
 g.drawImage(sheet,sx,sy,w,h,x-dx,y-dy,w,h)
}
function pine(x,y,h){
 let w=rnd(h*.23);
 oval(x,y-1,w,2,'#3c59a3');B(x-h*.04,y-h*.45,h*.1,h*.43,'#221e44');
 for(let j=0;j<4;j++){
  let top=y-h*(.54+.155*j),a=rnd(w*(1-j*.17)),z=rnd(h*(.43-j*.04));
  polygon('#101b42',x,top,x+a,top+z,x+1,top+z*.92,x-a,top+z);
  polygon('#214074',x,top,x+1,top+z*.82,x-a+1,top+z*.91);
  polygon('#89cbf2',x,top-1,x+a*.92,top+z*.81,x+a*.34,top+z*.64,x,top+z*.76,x-a*.5,top+z*.68,x-a,top+z*.83);
  polygon('#e2fbff',x,top-1,x-1,top+z*.54,x-a*.69,top+z*.61);
 }
}
function cactus(x,y,h){
 const w=max(2,rnd(.12*h)),c='#35223c';
 oval(x,y,w*2,2,'#66203b');B(x,y-h,w,h,c);B(x+1,y-h-1,w-2,1,c);
 B(x+(x<180?w-1:0),y-h+1,1,h-2,'#427167');
 for(let d of [-1,1]){let a=x+d*rnd(h*(d===1?.2:.24)),b=y-h*(d===1?.62:.76);B(a,b,w*.8,h*.29,c);B(min(a,x),b+h*.27,abs(a-x)+w*.76,w*.9,c);B(a+1,b,1,h*.18,'#47736b')}
}
function stone(x,y,w){
 const c=moon?['#40559b','#779edf','#d6f6ff']:['#69223f','#983349','#ef6943'];
 oval(x,y,w,2,c[0]+'ae');polygon(c[0],x-w,y,x-w*.65,y-w*.6,x-w*.2,y-w*.8,x+w*.53,y-w*.65,x+w,y);
 polygon(c[1],x-w*.95,y,x-w*.65,y-w*.6,x-w*.2,y-w*.8,x+w*.4,y-w*.6,x+w*.08,y-w*.32,x+w*.15,y);
 polygon(c[2],x-w*.94,y-w*.18,x-w*.65,y-w*.6,x-w*.2,y-w*.8,x+w*.53,y-w*.65,x+w*.8,y-w*.27,x+w*.4,y-w*.46,x+w*.26,y-w*.36,x-w*.39,y-w*.44)
}
function cabin(x,y){oval(x+20,y,34,5,'#6374ad');B(x,y-23,45,23,'#402441');B(x+2,y-19,23,18,'#923c41');B(x+31,y-39,6,15,'#523555');B(x+30,y-40,9,3,'#ecfcff');for(let i=0;i<6;i++)oval(x+35+i*2,y-42-i*3,2+i,2,'#f7e4ff35');
 polygon('#372440',x-6,y-18,x+13,y-39,x+33,y-39,x+50,y-18);
 polygon('#a1c4e1',x+13,y-39,x+34,y-39,x+50,y-21,x+30,y-21);
 polygon('#efffff',x-6,y-20,x+12,y-41,x+35,y-41,x+50,y-23,x+31,y-24,x+13,y-35,x-4,y-17);
 polygon('#914452',x-1,y-19,x+13,y-34,x+25,y-19);
 B(x+11,y-25,4,5,'#ffdb79');B(x+11,y-11,5,11,'#301732');
 for(const dx of [3,18,29,37]){B(x+dx-1,y-15,7,9,'#241d3c');B(x+dx,y-14,5,7,'#ffb952');B(x+dx,y-14,5,4,'#ffe994');B(x+dx+2,y-14,1,7,'#b4512e');glow(x+dx+2,y-10,11,'#ffac3a',.49)}
 B(x-5,y-2,57,3,'#f6faff')
 }

function district(){
 const {style,land,feature:f,top,middle:m,horizon:h,light:l,dark:d,near:n,deep:e}=world;
 const w='#fff8d5',ink='#100e25',red='#f94243',a='#ffbb3c',mint='#5fffc8',accent=orange;
 const b=B,o=oval,p=polygon,L=line;
 const disc=(x,y,r,c)=>o(x,y,r,r,c);
 function ring(x,y,k,c,width=1){for(let j=0;j<k*7;j++){let t=j/(k*7)*2*PI;b(x+cos(t)*k,y+sin(t)*k,width,width,c)}}
 const dome=(x,y,k,c)=>{o(x,y,k,rnd(k*.66),c);b(x-k,y,k*2+1,60,c)};
 function moonAt(x,y,k,c){glow(x,y,k*2.1,c,.55);disc(x,y,k,c)}
 function ridge(col,y,factor){
  for(let x=0;x<W;x++){const z=y+sin(x*.046+factor)*3+cos(x*.09-factor)*1.6+r(2);b(x,z,1,60-z,col)}
 }
 function pineLine(x,y,c,k){b(x-1,y,2,55-y,c);for(let j=0;j<3;j++)p(c,x,y+j*k*.23,x-k*(.17+j*.06),y+k*(.55+j*.22),x+k*(.17+j*.06),y+k*(.55+j*.22))}
 function stack(x,y,k,c,fl=0){
  b(x-k,y,2*k,56-y,c);b(x-k,y,1,56-y,m);b(x-k-1,y,2*k+2,2,c);
  if(fl===1){p(c,x-k-2,y,x,y-2*k-4,x+k+2,y);b(x-1,y-2*k-5,2,4,c);b(x,y-2*k-6,1,2,l)}
  if(fl===2)for(let v=-k;v<k;v+=4)b(x+v,y-3,2,4,c);
  for(let z=y+4;z<50;z+=6)for(let u=x-k+2;u<x+k-1;u+=4)if(r(3))b(u,z,1,fl===1?4:2,l)
 }
 function window(x,y,c=l){b(x,y,4,6,c);b(x+1,y,1,6,d);b(x,y+2,4,1,d)}
 function bat(x,y){p(d,x-6,y-2,x-3,y-2,x,y,x+3,y-2,x+6,y-2,x+3,y+1,x+1,y+2,x,y+4,x-2,y+1)}
 function stormBolt(x,y){for(let j=0;j<5;j++){let x1=x-4+r(10);L(x,y,x1,y+6,l,2);L(x,y,x1,y+6,w);x=x1;y+=6}}
 function hive(x,y,k){for(let i=0;i<5;i++)o(x,y+i*3,k-abs(2-i)*2,3,i%2?'#ec8038':a);disc(x,y+9,3,d)}
 function palm(x,y,k,c){L(x,y,x+3,y+k,c,2);for(let j=-2;j<3;j++){let t=x+j*k*.4;p(c,x,y,t,y-9+abs(j)*3,t+j*2,y+2+abs(j)*2,t,y-4+abs(j)*2)}}
 function pane(x,y,k,col){p(d,x,y-k,x+k*.48,y,x,y+k,x-k*.48,y);p(col,x,y-k+2,x+k*.48-2,y,x,y+k-2,x-k*.48+2,y);p(w,x,y-k+2,x,y,x-k*.45+2,y)}
 function cloud(x,y,k,c){o(x,y,k,3,c);o(x-4,y-3,rnd(k*.52),4,c);o(x+5,y-2,6,4,c)}
 function mill(x,y){b(x-2,y,4,55-y,d);for(let i=0;i<4;i++){let t=.45+i*PI/2;L(x,y,x+cos(t)*12,y+sin(t)*12,d,2)}disc(x,y,2,w)}
 function arch(x,y,r,c){for(let i=0;i<r*4;i++){let t=PI*i/(r*4);disc(rnd(x+cos(t)*r),rnd(y-sin(t)*r),2,c)}}
 function tent(x,y,k){b(x-1,y-8,1,10,d);p(red,x,y-8,x+10,y-5,x,y-2);b(x-k,y+14,k*2,25,'#9a244b');for(let j=-3;j<3;j++){let u=x+j*k/3;p(j%2?red:w,x,y,u,y+16,u+k/3+1,y+16);b(u,y+16,k/3,25,j%2?'#c11c43':'#f4ae65')}arch(x,y+28,6,d);dome(x,y+27,6,d)}
 function spikes(x,y,k,c){for(let i=0;i<7;i++)p(c,x+i*5,y,x+i*5+2,y-(i%2?4:7)*k,x+i*5+4,y)}
 function wheel(x,y,k){ring(x,y,k,w);ring(x,y,k-2,d);for(let j=0;j<12;j++){let u=x+cos(PI*j/6)*k,z=y+sin(PI*j/6)*k;L(x,y,u,z,d);b(u-2,z,5,5,j%2?l:red)}L(x,y,x-10,54,d,2);L(x,y,x+10,54,d,2);disc(x,y,4,l)}
 function saucer(x,y,k){
  p(mint+'50',x-k*.23,y,x-k*.58,55,x+k*.58,55,x+k*.23,y);
  o(x,y-3,rnd(k*.45),rnd(k*.23),mint);o(x,y-2,rnd(k*.42),rnd(k*.18),e);
  o(x,y,k,rnd(k*.23),d);b(x-k,y-1,2*k,2,mint);
  for(let j=-3;j<=3;j++)b(x+j*k/4,y+2,2,2,w);o(x,y+rnd(k*.17),rnd(k*.28),2,mint)
 }
 function roof(x,y,k,c){b(x-k,y,k*2,56-y,c);p(c,x-k-3,y+1,x,y-k,x+k+3,y+1);window(x-2,y+1)}
 function face(x,y,k,c){disc(x,y,k,c);o(x-4,y,2,3,ink);o(x+4,y,2,3,ink);b(x-5,y-1,1,1,w);b(x+3,y-1,1,1,w)}
 function splat(x,y){for(let k=0;k<12;k++){let t=PI*k/6;L(x,y,x+cos(t)*12,y+sin(t)*12,k%2?w:l)}}
 if(land!=='classic'){
  state=5187+hazard*449;
  grad(0,55,[top,m,h]);
  for(let j=0;j<90;j++){let x=r(W),y=r(38);if(j%23===0)spark(x,y,l);else b(x,y,1,1,w+'99')}
  if(!['space','lunar','spires'].includes(land)){
   for(let i=0;i<24;i++){let x=r(W),y=5+r(35);b(x,y,9+r(28),1,h+'46');b(x+6,y-2,4+r(13),2,h+'28')}
  }
  if(!['broom','yeti','eclipse','corona','moonfall','singularity','castle','bolts','comets','queen','funnel','carrier','rift','prism','clock','belfry','rocket','saucers','duck'].includes(f))moonAt(hazard%2?126:244,22,12,l);
  const far=m+'b0',mid=e+'d6';
  if(land==='space'||land==='lunar'){
   for(let j=0;j<18;j++){let x=r(370),y=r(36);disc(x,y,2+r(3),e);b(x-1,y-2,3,1,h)}
   if(land==='space'){for(let k=0;k<3;k++){let x=80+k*133,y=25+r(8);disc(x,y,9,m);o(x,y+2,15,1,l);disc(x,y-2,6,e)}}
  }
  if(['peaks','crags','ridge','lunar','spires'].includes(land)){
   for(let j=0;j<2;j++)for(let x=-8;x<392;x+=11+r(16)){
    const y=22+r(20)+j*7,k=land==='spires'?10:26+r(17);
    p(j?e:m,x-k,55,x,y,x+k,55);p(j?d:e,x,y,x+k,55,x+9,55);
    if(land==='peaks'||land==='spires')p(land==='peaks'?w:l,x-k*.3,y+(55-y)*.3,x,y,x+k*.25,y+(55-y)*.25,x+1,y+(55-y)*.18,x-1,y+(55-y)*.29)
   }
  }
  if(['fort','city','town','factory','ruins','towers'].includes(land)){
   for(let layer=0;layer<2;layer++)for(let x=-5;x<390;){
    const k=4+r(7),y=25+layer*9+r(13)+(abs(x-185)<34?6:0),c=layer?e:top+'aa';
    if(land==='town')roof(x,y+6,k,c);
    else if(land==='factory'){
     b(x-k,y+4,2*k+2,32,c);b(x-3,y-8,6,19,c);b(x-3,y-5,6,2,h);b(x-3,y-1,6,2,h);cloud(x+6,y-11,8,d+'44')
    }else if(land==='ruins'){b(x-k,y,2*k,30,c);b(x,y-4,k,6,c);for(let j=0;j<3;j++)b(x-k+2+j*3,y-r(9),1,12,c)}
    else stack(x,y,k,c,land==='fort'?2:0);
    x+=k*2+r(6)
   }
  }
  if(['coast','cloud'].includes(land)){
   for(let i=0;i<21;i++)cloud(r(W),35+r(19),10+r(25),i%2?w+'aa':h);
   if(land==='coast')for(let x of [47,89,286,322]){o(x,55,22,5,e);palm(x,35+r(6),20,d)}
  }
  if(['forest','jungle','bog','meadow','farm','dunes','fair'].includes(land)){
   ridge(m,37,1);ridge(e,44,4);
   for(let x=0;x<370;x+=5+r(8)){
    let y=24+r(17);
    if(land==='forest')pineLine(x,y,e,19);
    if(land==='jungle'){palm(x,y,28,d);disc(x,y+9,10,e)}
    if(land==='bog'){b(x,y,2,26,d);L(x,y+7,x+6,y,d);L(x,y+11,x-4,y+4,d);o(x+5,y,7,3,e)}
    if(land==='meadow')disc(x,43+r(6),5+r(6),d)
   }
   if(land==='farm'){roof(88,36,10,d);roof(289,34,14,d);mill(113,31);mill(308,21)}
   if(land==='fair'){tent(86,25,15);tent(289,30,21)}
   if(land==='dunes'){for(let x=-30;x<W;x+=64)o(x,55,53,8+r(8),n)}
  }
  ridge(d,52,1+hazard)
 }
 function blast(x,y,k){for(let j=0;j<k;j++){let z=2+r(11);b(x+j,y-z,2,z,red);b(x+j,y-z/2,1,z/2,a);if(j%3===0)b(x+j,y-r(16),1,1,l)}}
 function head(x,y,k,c){disc(x,y,k,c);b(x-k-2,y,2*k+4,k,c);b(x-5,y-2,3,2,l);b(x+2,y-2,3,2,l);b(x-5,y+3,11,3,ink);for(let i=-4;i<5;i+=4)b(x+i,y+3,2,2,w)}
 function tentacle(x,y,dir,ht=1){
  for(let j=0;j<38;j++){
   const xx=x+sin(j*.15)*dir*6+dir*j*.24,yy=y-j*ht;
   disc(rnd(xx),rnd(yy),rnd(7-j*.145),d);
   b(xx-3+j*.06,yy,2,2,j%5<2?l:accent)
  }
 }
 function chimney(x,y){b(x-5,y,10,55,d);b(x-6,y,12,3,l);for(let j=0;j<5;j++){b(x-4,y+4+j*7,8,2,m);o(x+j*4,y-j*4-4,4+j,3+j,e+'cc')}}
 function burger(x,y){
  o(x,y,24,12,'#e97327');o(x,y-3,20,8,'#ffba47');
  for(let j=0;j<12;j++)b(x-14+r(27),y-4-r(5),2,1,w);
  b(x-25,y+1,50,4,'#81ba29');b(x-24,y+5,48,9,'#6d211c');b(x-26,y+7,52,3,'#e62d37');b(x-24,y+10,48,3,a);p(l,x-10,y+11,x,y+19,x+6,y+11);b(x-22,y+16,44,5,'#ff8a28');b(x-19,y+21,38,2,d)
 }
 function clock(x,y,k){disc(x,y,k+2,d);disc(x,y,k,l);disc(x,y,k-2,e);for(let i=0;i<12;i++)b(x+(k-4)*sin(i*PI/6),y+(k-4)*cos(i*PI/6),1,2,w);L(x,y,x-6,y-6,w,2);L(x,y,x+2,y-k+5,w,2);disc(x,y,2,a)}
 switch(f){

 case 'kibble':
  moonAt(218,22,21,'#ff6565');
  for(const x of [93,115,135,148,244,258,274])stack(x,21+r(19),8,d,2);
  for(const x of [130,256]){b(x,8,2,42,d);b(x+1,10,12,7,ink);b(x+3,13,7,1,a);b(x+4,12,2,3,a)}
  o(217,36,19,15,d);for(const j of [-1,1]){
   p(d,217+j*17,33,217+j*16,13,217+j*6,23);L(217+j*4,32,217+j*11,29,a,2);
   L(217+j*10,38,217+j*22,36,d,2);L(217+j*10,39,217+j*22,42,d,2)
  }b(215,36,4,2,red);break;
 case 'suburb':
  for(const x of [73,116,159,212,255,298]){
   let y=25+r(7);b(x+7,y-14,5,16,d);roof(x,y,16,d);
   p('#ad4142',x-19,y,x,y-18,x+19,y);p('#572840',x-12,y,x,y-11,x+12,y);
   window(x-2,y-6);window(x-11,y+5,w);window(x+7,y+5,w);b(x-3,y+5,6,14,e);
   for(let j=-16;j<=16;j+=4){b(x+j,y+13,2,11,w);b(x+j-1,y+16,4,2,w)}
   for(let j=-2;j<=2;j++)disc(x+21,46+j*2,7,'#356b4a')
  }break;
 case 'dental':
  moonAt(245,13,10,accent);
  for(const x of [92,111,134,158,212,235,260,279]){
   let y=20+r(13);o(x-4,y,6,8,w);o(x+4,y,6,8,w);b(x-8,y,16,6,w);
   for(let j of [-1,1]){p(w,x+j*10,y,x+j*6,52,x,y+7);L(x+j*7,y,x+j*6,y+4,accent,2)}
   spark(x-7,y-6,l)
  }
  for(const x of [142,209,275]){glow(x,8,11,accent,.71);spark(x,8,w)}break;
 case 'clout':
  for(const [x,y] of [[98,12],[122,23],[149,7],[216,12],[241,19],[267,8]]){
   b(x-11,y,22,36,d);b(x-9,y+2,18,31,x%2?'#7352bd':'#2d78d9');b(x-4,y+1,8,2,d);
   disc(x-3,y+13,4,accent);disc(x+3,y+13,4,accent);p(accent,x-7,y+13,x+7,y+13,x,y+21);
   b(x-6,y+24,12,1,w);b(x-6,y+27,7,1,w);spark(x-9,y+3,l)
  }break;
 case 'fumigation':
  for(let x of [101,131,239,271]){b(x-14,0,3,34,d);b(x-14,6,20,3,d);b(x,6,2,14,d);hive(x,19,13)}
  for(let i=0;i<18;i++){let x=82+r(218),y=9+r(32);o(x,y,3,2,d);b(x,y-2,1,4,a);b(x-2,y-4,3,2,w)}
  for(let j=0;j<19;j++)cloud(72+r(233),40+r(12),13,'#bbfe8ba0');break;
 case 'parlor':
  moonAt(224,11,9,w);
  for(const [x,y,k,col] of [[86,28,14,'#9eefff'],[115,23,18,'#ffe2ad'],[145,32,14,'#f690d3'],[236,34,15,'#9eefff'],[267,22,18,'#f690d3']]){
   p('#d07739',x-k,y,x+k,y,x,62);for(let i=-1;i<=1;i++)L(x+i*4,y,x+i*3,47,a);
   disc(x,y,k,col);for(let i=-2;i<=2;i++)disc(x+i*k*.42,y+k*.38,4,col);
   for(let i=0;i<9;i++)b(x+r(k)-k/2,y-r(k*.7),3,1,i%2?red:w);
   disc(x,y-k,3,red);L(x,y-k,x+3,y-k-4,d)
  }break;

 case 'fireline':
  for(let i=0;i<13;i++){cloud(65+r(232),18+r(13),20,d+'86');blast(65+i*19,50,21)}
  for(let i=0;i<22;i++)pineLine(60+r(240),19+r(26),d,25);break;
 case 'mesa':case 'snow':break;
 case 'funnel':
  for(let j=0;j<4;j++)cloud(144+j*28,10+r(4),46,d);
  for(let y=11;y<53;y++){let k=rnd((53-y)**2/46)+2,x=156+sin(y*.14)*6;b(x-k,y,k*2,1,y%5<2?e:d);b(x-k,y,k*.6,1,m);if(y%2===0)b(x+k+r(9),y,2,1,d)}
  stormBolt(230,11);break;
 case 'breakers':
  for(let x of [85,147,232,285]){let y=r(15)+31;disc(x,y,25,w);disc(x,y+3,24,'#299cdb');disc(x+8,y+7,18,'#145494');disc(x+12,y+4,14,'#75ddef');o(x+5,y-5,8,4,w);o(x-12,y+6,10,3,mint)}
  for(let j=0;j<100;j++)o(r(W),47+r(9),6+r(13),r(3)+1,j%3?'#288bcf':w);break;
 case 'comets':
  for(let i=0;i<13;i++){let x=70+r(214),y=15+r(24),k=i%4+2;p(red,x-k,y-2,x+39,y-24,x+2,y+k);L(x,y,x+23,y-15,a,2);disc(x,y,k,a);disc(x-1,y,rnd(k/2),w)}break;
 case 'volcano':
  p(d,95,55,155,17,188,17,245,55);for(let j=0;j<6;j++)L(156+j*6,18,130+j*17,49,j%2?red:a,r(4)+1);
  for(let j=0;j<24;j++)cloud(159+r(41),r(12),13,d);blast(154,21,35);break;
 case 'bolts':
  for(let j=0;j<20;j++)cloud(r(W),7+r(9),44,d);for(let j=0;j<6;j++){let x=90+j*36;glow(x,22,23,l,.46);stormBolt(x,8)}break;
 case 'flood':
  b(0,38,370,17,'#19759f');for(let j=0;j<100;j++)b(r(W),38+r(17),2+r(11),1,l);
  for(let x of [74,141,251,290]){p(d,x-24,49,x,31,x+24,49);window(x-2,40);b(x+9,29,4,14,d)}break;
 case 'saucers':saucer(226,18,16);saucer(260,25,11);saucer(148,23,36);break;
 case 'singularity':
  moonAt(178,26,24,'#ff935a');disc(178,26,22,ink);for(let j=0;j<5;j++){let k=62-j*5;for(let t=0;t<300;t++){let x=cos(t/47)*k,y=sin(t/47)*(4+j)+x*.18;b(178+x,26+y,2,1,j%2?w:a)}}disc(178,22,15,ink);break;
 case 'mech':
  b(120,16,38,38,d);b(117,22,44,13,d);b(125,23,28,6,accent);b(129,25,20,2,w);b(127,35,24,7,m);for(let x=127;x<151;x+=4)b(x,36,2,6,d);b(138,6,2,11,d);disc(139,6,3,red);
  for(let j of [-1,1]){L(139+j*30,53,139+j*36,29,d,6);disc(139+j*36,25,7,d);b(136+j*36,17,7,9,h)}break;
 case 'rift':
  for(let j=0;j<6;j++){let x=167+j*5;L(x,0,x+13,19,j===3?w:l,4);L(x+13,19,x-4,30,j===3?w:mint,5);L(x-4,30,x+12,55,j===3?w:l,4)}
  clock(134,28,13);clock(235,15,9);break;
 case 'corona':moonAt(184,34,28,w);for(let j=0;j<26;j++){let t=PI*j/26;L(184-cos(t)*27,34-sin(t)*27,184-cos(t)*(30+r(22)),34-sin(t)*38,w,2)}arch(207,30,16,a);break;
 case 'moonfall':
  moonAt(148,24,31,'#fff3da');for(let j=0;j<25;j++){let t=j*2.4,k=r(26);disc(148+rnd(k*cos(t)),24+rnd(k*sin(t)),2+r(4),'#b7bbde')}
  for(let j=0;j<3;j++){L(143,28,130+j*15,13-j*5,e,2);L(143,28,127+j*15,46,e,2)}break;
 case 'rally':
  for(const x of [120,233]){stack(x,21,15,d,2);b(x-8,14,17,34,red);p(w,x-5,23,x,18,x+5,23,x,28);b(x-1,26,2,6,w)}for(let i=0;i<4;i++)L(140+i*22,45,113+i*43,0,w+'77',3);break;
 case 'lab':
  for(let x of [147,223]){b(x-15,19,30,36,d);b(x-12,22,24,29,'#327243');b(x-12,32,24,17,l);for(let j=0;j<12;j++)disc(x-9+r(18),23+r(25),1+r(2),mint);b(x-14,15,28,4,ink);disc(x,12,4,l)}
  for(let j=0;j<7;j++)L(147+j*11,12+r(4),158+j*11,12+r(4),w,2);break;
 case 'galleon':
  for(let [x,y,k] of [[126,17,10],[145,6,13],[163,19,8]]){b(x,y,2,40,d);p(w,x+2,y+5,x+k,y+6,x+k+4,y+23,x+2,y+20);p(d,x,y+1,x-10,y+3,x,y+5)}
  p(d,108,37,167,39,182,34,166,51,118,51);for(let x=120;x<169;x+=6)b(x,42,3,3,l);
  b(0,49,W,6,n);for(let j=0;j<48;j++)b(r(W),49+r(6),4+r(14),1,l);break;
 case 'castle':
  moonAt(211,24,20,'#ff494d');b(118,32,71,24,d);glow(145,25,32,'#e64961',.45);
  for(let [x,y,k] of [[110,35,6],[129,25,8],[146,16,6],[159,27,7],[177,22,6],[256,40,5]])stack(x,y,k,d,1);
  for(let [x,y] of [[191,16],[221,24],[235,11],[246,21],[206,31]])bat(x,y);break;
 case 'kitchen':
  for(let j of [-1,1]){let x=185+j*44;L(x,7,x-j*19,44,d,5);for(let k=0;k<4;k++)L(x+k*3-5,6,x-j*7,22,w,2)}
  blast(148,52,73);o(186,39,31,13,d);b(150,31,72,6,ink);o(186,28,31,6,w);b(179,18,14,8,d);break;
 case 'gator':
  moonAt(217,20,13,'#ffb466');b(0,41,W,13,'#245653');for(let i=0;i<40;i++)b(60+r(252),42+r(10),r(17)+2,1,'#66b09c');
  for(let x of [102,112,122,132,142])p(d,x,40,x+6,31,x+12,39);
  o(142,40,48,8,d);o(181,41,22,5,d);disc(151,31,7,d);disc(151,31,4,a);b(151,28,2,6,ink);disc(197,38,3,d);for(let k=0;k<7;k++)p(w,161+k*5,42,164+k*5,42,162+k*5,46);break;
 case 'ape':
  for(let j=0;j<4;j++)stack(125+j*13,27-j*5,7,d,2);head(151,22,11,'#422131');for(let j of [-1,1]){L(151+j*10,37,151+j*23,21,d,7);disc(151+j*24,18,7,d)}break;
 case 'arms':for(let j=0;j<8;j++)tentacle(90+j*27,54,j%2?-1:1,.5+r(54)/100);o(178,49,21,12,d);for(let x of [168,188])o(x,46,4,2,l);break;
 case 'worm':
  arch(232,48,22,d);for(let j=0;j<7;j++)o(132+sin(j*.48)*5,52-j*4,13,6,j%2?d:e);disc(136,23,17,d);disc(136,23,14,ink);for(let j=0;j<16;j++){let t=j*PI/8;L(136+13*cos(t),23+13*sin(t),136+8*cos(t),23+8*sin(t),w,2)}break;
 case 'wings':
  for(let j of [-1,1]){const x=182;p(d,x,30,x+29*j,7,x+67*j,13,x+44*j,20,x+52*j,32,x+27*j,27,x+22*j,38);L(x+8*j,30, x+30*j,11,red);L(x+29*j,10,x+43*j,25,red)}
  head(182,25,8,d);L(182,33,189,54,d,5);p(red,185,32,224,49,202,51);p(a,185,32,215,48,204,48);blast(204,53,21);break;
 case 'yeti':
  for(let x of [103,219,265])pineLine(x,18,e,32);o(147,45,26,24,'#ceeafa');spikes(132,22,1,w);head(147,25,13,w);o(147,35,7,3,d);b(144,32,2,3,w);b(149,32,2,3,w);o(147,24,11,6,e);b(139,21,5,3,red);b(150,21,5,3,red);break;
 case 'serpent':case 'heads':
  for(let j=-1;j<=1;j++){let x=147+j*24,y=17+abs(j)*9;L(144,52,x-5,y+12,d,10);L(x-5,y+12,x,y,d,9);head(x,y,8,d);b(x-5,y-2,3,2,l);b(x+3,y-2,3,2,l);if(f==='heads'){spikes(x-14,y-8,1,a);b(x-9,y-10,18,3,a)}}break;
 case 'cemetery':
  for(let j=0;j<12;j++){let x=60+j*21,y=24+r(20);b(x,y,3,55-y,d);b(x-5,y+5,13,3,d)}
  for(let x of [145,225]){b(x,22,8,27,d);for(let j=0;j<4;j++)b(x-2+j*3,10+r(7),2,14,d);L(x,28,x-7,19,d,3)}break;
 case 'reboot':
  for(let x of [116,181])b(x,22,6,34,d);b(109,6,86,35,d);b(112,9,80,29,'#104fb5');for(let i=0;i<9;i++)disc(151+sin(i*.53)*9,21+cos(i*.53)*9,1.8,i>3?w:l);b(121,33,61,2,d);b(121,33,49,2,w);break;
 case 'manor':
  roof(145,30,19,d);stack(121,26,6,d,1);stack(167,29,6,d,1);for(let x of [130,145,157])window(x,36);
  for(let j=0;j<5;j++){let x=193+j*15,y=21+r(9);b(x,0,1,y,d);disc(x,y,7,w);for(let z of [-4,2]){L(x+z,y-2,x+z+2,y,d);L(x+z,y,x+z+2,y-2,d)}b(x-2,y+3,5,1,d)}break;
 case 'scythe':
  o(137,40,20,23,d);disc(137,26,13,d);face(137,29,9,w);b(133,36,9,4,w);
  L(158,9,170,55,e,3);p(w,157,10,179,10,195,18,203,32,187,21,171,18,158,19);for(let j=0;j<5;j++)bat(209+r(52),11+r(19));break;
 case 'pyramid':
  for(let [x,y] of [[219,23],[148,8],[95,31]]){let k=55-y;p(n,x-k,y+k,x,y,x+k,y+k);p(d,x,y,x+k,y+k,x-9,y+k);p(w,x-8,y+8,x,y,x+8,y+8);b(x-3,43,6,12,d)}break;
 case 'mall':
  b(97,24,129,30,d);b(101,28,121,4,'#ff7c9b');for(let x=104;x<218;x+=12)b(x,35,8,14,x%8?l:m);
  b(128,18,49,38,e);b(135,29,35,25,d);for(let x=138;x<166;x+=7)b(x,32,5,21,l);
  for(let k=0;k<3;k++)b(126,19+k*2,53,1,w);disc(152,12,9,d);b(151,6,3,7,l);b(151,15,3,2,l);break;
 case 'sauropods':
  for(let x of [115,217]){o(x,43,23,11,d);L(x+11,42,x+24,16,d,7);o(x+31,15,7,4,d);b(x+33,13,2,2,w);p(d,x-13,40,x-48,30,x-20,46);for(let i of [-13,7])b(x+i,44,6,13,d)}break;
 case 'hives':
  for(let x of [110,149,237,280]){b(x-14,0,3,34,d);b(x-14,6,20,3,d);b(x,6,2,14,d);hive(x,19,13)}
  for(let i=0;i<30;i++){let x=91+r(180),y=11+r(32);o(x,y,3,2,d);b(x,y-2,1,4,a);b(x-2,y-4,3,2,w)}break;
 case 'cabin':
  moonAt(154,21,19,'#ff825a');b(123,33,59,22,ink);p(ink,115,36,149,15,190,36);b(164,19,6,15,ink);b(131,37,11,9,red);b(136,37,1,9,ink);b(149,36,12,19,d);b(154,41,2,1,w);b(157,41,2,1,w);for(let x of [99,116,189,210])pineLine(x,18+r(10),ink,36);break;
 case 'wheel':wheel(156,28,22);tent(216,32,25);splat(252,17);splat(105,9);break;
 case 'rat':
  for(let x of [124,159]){disc(x,20,11,d);disc(x,20,7,m)}o(142,38,22,21,d);spikes(127,15,1,a);b(128,14,28,4,a);for(let j of [-1,1]){b(139+j*9,26,6,3,red);b(142+j*2,38,3,8,w);for(let q=0;q<3;q++)L(142,35,142+j*39,26+q*10,w)}o(142,34,5,3,'#ff7899');break;
 case 'sharks':
  for(let [x,y] of [[138,15],[192,29],[253,12],[97,36]]){o(x,y,21,6,d);p(d,x-11,y,x-6,y-12,x+5,y,x,y+11,x-11,y+2);p(d,x-14,y,x-28,y-8,x-26,y+8);b(x+10,y-2,2,2,w);b(x+8,y+2,10,2,w)}break;
 case 'acid':
  for(let j=0;j<18;j++)cloud(r(W),9+r(7),44,d);for(let j=0;j<55;j++){let x=r(W),y=15+r(21);L(x,y,x-3,y+7,l);b(x-3,y+7,2,2,l)}for(let x of [130,222])chimney(x,29);break;
 case 'mirrors':
  for(let j=-3;j<=3;j++){let x=185+j*27,k=23-abs(j)*3;pane(x,26,k,j%2?'#5391ee':'#cb66da');L(x-5,28,x+4,20,w,2)}break;
 case 'ticker':
  b(111,6,97,41,ink);for(let x=114;x<206;x+=8)b(x,9,1,36,d);for(let y=10;y<46;y+=7)b(113,y,93,1,d);
  for(let [x,y,z] of [[116,25,12],[129,12,22],[142,22,14],[155,14,29],[168,29,24],[181,24,40]])L(x,y,x+13,z,y>z?'#42ecb7':'#ff344f',3);p('#ff344f',184,39,196,42,196,30);break;
 case 'tree':
  b(128,24,33,31,d);for(let j=0;j<9;j++)disc(109+j*9,15+r(12),13,d);for(let i of [-1,1]){L(142+i*9,35,142+i*35,12,e,4);o(145+i*9,26,4,2,l)}
  o(145,39,12,7,ink);for(let j=0;j<5;j++)p(w,136+j*4,35,139+j*4,35,137+j*4,41);break;
 case 'pizza':
  p(a,117,16,178,10,155,48);L(117,14,176,8,d,5);L(117,14,176,8,'#ff8832',3);for(let [x,y] of [[134,20],[164,18],[152,30]])disc(x,y,5,red);
  for(let x of [144,153]){disc(x,20,4,w);disc(x,21,2,d)}b(150,35,2,17,a);b(139,27,3,11,a);break;
 case 'bank':
  b(115,23,83,30,d);p(ink,104,24,156,4,209,24);L(104,24,209,24,a,2);
  for(let x=119;x<197;x+=14){b(x,26,7,25,m);b(x,26,2,25,l)}b(110,49,92,3,a);disc(156,16,7,a);b(155,11,2,10,ink);b(153,14,6,1,ink);b(153,17,6,1,ink);break;
 case 'drains':
  for(let x of [108,151,232,267]){let k=x===151?21:14;b(x-8,0,16,33,'#41645d');b(x-8,10,16,5,d);disc(x,33,k,d);disc(x,33,k-2,'#88957b');disc(x,33,k-5,ink);o(x,38,k-7,4,'#965128');b(x-k+8,38,(k-8)*2,18,'#904524');b(x-5,38,4,16,'#d07d2d')}
  for(let i=0;i<15;i++)disc(80+r(217),46+r(9),2,l);break;
 case 'diner':
  b(105,33,154,22,d);b(102,31,160,5,red);b(104,33,156,1,w);for(let x=109;x<258;x+=10)b(x,39,7,12,l);
  for(let i=0;i<9;i++)b(203+i*5,9+r(10),4,18,a);
  p(red,201,22,250,22,245,37,206,37);p(l,208,26,242,26,241,29,209,29);burger(148,17);
  for(let i=0;i<9;i++)b(148+r(88),32,2,4+r(12),'#c99216');break;
 case 'carrier':
  saucer(185,19,70);for(let j=0;j<3;j++)saucer(87+j*89,40,12);break;
 case 'belfry':
  stack(158,12,17,d,1);clock(158,23,17);for(let x of [99,224,266]){b(x,0,1,22,d);o(x,23,4,7,a);b(x-7,28,15,2,l);disc(x,32,2,a)}break;
 case 'reflection':
  for(let j of [0,1]){let x=120+j*76;b(x,16,54,33,d);b(x+3,19,48,26,j?l:'#f667bf');b(x+6,22,42,11,ink);for(let k=1;k<4;k++)b(x+4+k*11,22,2,11,d);for(let u of [6,39]){b(x+u,37,9,4,w);b(x+u,46,9,6,ink)}}L(188,0,180,49,w,2);break;
 case 'prism':
  for(let j=0;j<6;j++)L(181,26,300,7+j*8,['#ff4365',a,w,mint,l,'#cc61ff'][j],3);L(61,27,178,27,w,2);p(w,181,2,154,46,208,46);p(e,181,8,161,42,200,42);pane(181,28,11,mint);break;
 case 'skull':
  for(let j=0;j<4;j++)arch(205+j*16,52,18-j,w);p(w,110,29,118,12,156,8,182,19,182,28,142,29,167,40,138,44);disc(137,20,7,d);b(168,20,7,4,d);for(let x=148;x<182;x+=6)p(w,x,27,x+5,27,x+3,34);break;
 case 'sound':
  for(let j=0;j<47;j++){let k=4+r(26);b(80+j*5,48-k,4,k,j%3?l:'#ff6886')}
  for(let x of [131,239]){b(x-14,9,29,46,d);for(let y of [20,40]){disc(x,y,10,ink);ring(x,y,9,l);disc(x,y,4,m)}}tentacle(162,55,1);tentacle(211,55,-1);break;
 case 'gold':
  p(d,91,55,141,18,176,35,222,26,267,55);for(let i=0;i<35;i++){let x=115+r(123),y=43+r(12)-max(0,23-abs(x-150)/2);b(x,y,16,7,d);b(x+1,y,14,5,a);b(x+2,y,10,2,w);if(i%4===0)spark(x,y,w)}break;
 case 'rocket':
  for(let x of [119,165]){b(x,15,3,40,d);for(let j=0;j<7;j++)L(x,15+j*6,145,22+j*6,e)}
  p(w,131,38,131,17,143,2,155,17,155,39);p(red,131,17,143,2,155,17);disc(143,25,6,d);disc(143,25,4,mint);b(133,36,20,5,red);blast(134,54,18);for(let x=104;x<179;x+=10)cloud(x,54,12,w);break;
 case 'duck':
  o(159,38,32,14,a);disc(144,20,15,l);disc(140,18,3,d);o(128,26,12,4,red);o(166,35,14,6,l);for(let x of [97,210,257])ring(x,21+r(13),9,w);break;
 case 'eclipse':
  glow(186,25,48,red);disc(186,25,23,w);disc(185,24,22,ink);spark(206,33,w);for(let j=0;j<5;j++)b(211,33,4+j*4,1,l);break;
 case 'queen':
  for(let x of [116,160,204,248]){hive(x,30,15);b(x,0,1,30,d)}
  p(d,142,22,132,4,155,13,178,1,200,13,223,4,214,23);b(141,19,74,5,a);pane(178,14,10,red);break;
 case 'gate':
  blast(136,55,87);arch(180,43,27,d);for(let x of [150,210])stack(x,21,9,d,1);
  for(let j=0;j<9;j++){let t=j*PI/8;L(180+cos(t)*26,43-sin(t)*26,180+cos(t)*36,43-sin(t)*36,d,3)}head(180,21,8,d);break;
 case 'casino':
  for(let j=0;j<3;j++){let x=116+j*24;b(x,14,24,29,d);b(x+2,16,20,25,w);b(x+5,20,14,4,red);L(x+15,23,x+8,35,red,4)}
  wheel(245,27,16);splat(213,10);break;
 case 'citadel':
  for(let i=-3;i<=3;i++){let x=183+i*16;stack(x,8+abs(i)*9,8,d,2);b(x-3,12+abs(i)*9,6,44,red)}
  p(ink,159,17,207,17,183,48);p(l,168,22,198,22,183,40);p(d,174,25,192,25,183,34);break;
 }
}
// Two small textures per encounter. The road scrolls underneath the signs.
function sceneryTile(id){
 const saved=g,tile=document.createElement('canvas');tile.width=40;tile.height=48;
 g=tile.getContext('2d');
 const b=B,o=oval,p=polygon,L=line,d=world.dark,m=world.deep,l=world.light,w='#fff5d4',a='#ffba37',red='#f23b48',t='#47efe4',green='#89dc49',black='#121227';
 const disc=(x,y,r,c)=>o(x,y,r,r,c);
 function box(x,y,k,q,c){b(x-1,y-1,k+2,q+2,d);b(x,y,k,q,c)}
 function pole(c=d){b(18,10,5,34,d);b(19,11,2,32,c)}
 o(20,44,15,2,black+'70');
 switch(id){

 case 'fishbone':
  pole(m);box(3,4,34,24,d);b(6,11,10,10,w);b(9,13,3,3,d);b(8,19,4,2,d);
  b(15,15,17,2,w);for(const x of [19,24])b(x,10,2,12,w);p(w,27,16,33,11,33,21);break;
 case 'notice':
  pole('#835035');box(5,5,30,25,w);b(7,7,26,5,red);b(10,15,20,2,d);b(10,20,13,2,d);b(10,24,16,2,d);break;
 case 'molar':
  pole(l);disc(15,14,8,w);disc(25,14,8,w);b(9,13,22,9,w);for(let j of [-1,1])p(w,20+j*12,14,20+j*7,33,20,21);
  b(14,13,2,4,d);b(24,13,2,4,d);b(18,19,4,1,d);break;
 case 'like':
  pole('#5587cc');box(4,5,32,25,'#f14481');p('#f14481',11,28,11,35,20,28);
  disc(16,15,5,w);disc(24,15,5,w);p(w,11,15,29,15,20,25);break;
 case 'swat':
  pole(green);disc(20,17,15,red);disc(20,17,12,w);o(20,18,4,7,d);
  for(const j of [-1,1])for(const i of [-1,0,1])L(20,18+i*3,20+j*8,18+i*5,d,2);
  L(11,7,29,27,red,4);break;
 case 'scoop':
  p(d,5,19,35,19,20,45);p(a,7,20,33,20,20,43);for(const x of [15,20,25])L(x,21,x-1,32,'#bd6831',2);
  disc(20,15,12,'#ff9fc4');for(let i=-1;i<=1;i++)disc(20+i*9,21,5,'#ff9fc4');disc(20,5,4,red);b(12,13,4,3,w);break;

 case 'thorn':case 'snag':
  pole('#693445');for(let i=0;i<4;i++){let x=i%2?6:32,y=i*6+14;L(19,y,x,y-7,d,3);b(x,y-13,2,9,d);if(id==='snag')b(x,y-13,3,4,red)}break;
 case 'ember':case 'meteor':
  p(red,9,39,7,16,17,24,20,3,32,30,30,43,12,43);p(l,12,39,19,19,27,40);disc(20,36,9,d);disc(18,35,5,m);b(15,33,5,2,a);break;
 case 'mill':
  pole(w);for(let j=0;j<4;j++)L(20,18,20+16*cos(.6+j*PI/2),18+16*sin(.6+j*PI/2),d,4);disc(21,19,3,l);break;
 case 'hay':case 'cask':case 'barrel':
  {const col=id==='hay'?a:id==='barrel'?'#5ca43b':'#a05124';box(8,20,24,24,col);for(let y of [22,37])b(7,y,26,3,d);b(10,25,3,11,w+'80');if(id==='barrel'){disc(20,30,6,l);disc(20,30,2,black)}}break;
 case 'lighthouse':
  p(w,9,44,15,14,25,14,31,44);for(let y of [17,29])b(13,y,15,6,red);box(14,7,12,8,d);b(16,9,8,4,l);glow(20,11,11,l,.7);p(red,10,7,20,1,30,7);break;
 case 'palm':case 'fern':
  L(19,43,16,14,'#53333b',5);for(let j=-2;j<=2;j++){let x=18+j*8,y=4+abs(j)*5;p(green,17,17,x,y,x+j,y+10,18,15);L(17,17,x,y+2,d)}break;
 case 'spike':case 'shard':case 'crystal':case 'ice':case 'obelisk':case 'spire':
  for(let j of (id==='obelisk'?[0]:[-1,1,0])){let x=20+j*10,y=6+abs(j)*15;p(id==='spike'||id==='spire'?d:l,x-8,43,x,y,x+8,43);p(m,x,y,x+8,43,x,43);L(x,y,x-7,41,id==='ice'?w:world.horizon)}break;
 case 'pylon':case 'mast':case 'signal':case 'flag':case 'arrow':
  pole(m);if(id==='flag'){p(red,20,7,39,9,37,22,20,20);b(26,12,6,4,l)}
  else if(id==='arrow'){box(5,12,30,18,red);b(9,19,21,5,w);p(w,9,21,18,13,18,29)}
  else{L(20,13,7,43,d,2);L(20,13,31,43,d,2);b(5,14,30,3,d);b(9,21,22,2,d);if(id==='signal'){disc(11,14,5,red);disc(30,14,5,red);L(11,6,25,17,w,2);L(25,6,11,17,w,2)}}break;
 case 'lamp':case 'lantern':case 'buoy':case 'coil':case 'gear':case 'star':case 'clock':
  pole(m);if(id==='gear')for(let i=0;i<8;i++)b(17+13*sin(i*PI/4),15+13*cos(i*PI/4),7,7,d);
  disc(20,18,12,d);disc(20,18,9,l);
  if(id==='clock'){L(20,18,15,14,d,2);L(20,18,21,11,d,2)}
  else if(id==='gear')disc(20,18,5,m);else if(id==='coil')for(let j=0;j<3;j++)b(12,25+j*4,16,2,t);
  else {glow(20,18,16,l,.6);b(17,15,5,5,w)}break;
 case 'roof':case 'bunker':
  box(5,27,30,17,m);p(d,1,27,20,12,39,27);b(10,30,20,5,l);b(19,30,3,5,d);break;
 case 'beam':p(t+'99',2,45,18,12,22,12,38,45);o(20,10,10,7,t);o(20,15,18,5,d);b(5,14,30,2,l);break;
 case 'panel':
  pole(d);box(3,12,34,20,'#223983');for(let j=0;j<4;j++)b(4+j*9,12,1,20,t);b(4,21,32,1,t);break;
 case 'flask':
  box(16,8,9,17,t);disc(20,31,13,d);disc(20,31,11,t);o(20,35,9,6,l);b(14,6,13,4,w);break;
 case 'grave':
  disc(20,23,12,d);b(8,23,25,21,d);b(18,19,4,17,'#ad6476');b(13,23,14,4,'#ad6476');b(5,41,30,4,d);break;
 case 'knife':case 'plunger':
  L(20,38,25,8,d,6);L(21,37,26,8,'#d48941',3);
  if(id==='knife')p(w,12,44,17,20,29,20,26,39);else{o(20,42,14,10,red);b(4,43,32,4,d)}break;
 case 'pepper':case 'balloon':
  L(20,42,20,8,green,2);o(20,22,10,14,red);b(14,15,3,7,w);break;
 case 'drum':case 'block':case 'dice':case 'chest':
  box(6,18,28,26,id==='dice'?w:red);
  if(id==='dice')for(let x=0;x<3;x++)disc(12+x*8,23+x*8,3,d);
  else{b(6,22,28,4,a);b(6,36,28,4,a);b(17,27,6,8,w)}break;
 case 'idol':case 'bear':
  if(id==='bear'){disc(10,14,7,d);disc(30,14,7,d)}
  box(10,12,21,32,m);b(12,20,5,4,l);b(23,20,5,4,l);b(14,30,13,4,d);break;
 case 'rib':for(let j=0;j<12;j++)disc(rnd(30-19*sin(j*.19)),44-3*j,4,w);break;
 case 'reed':case 'hand':
  for(let i=0;i<4;i++)b(10+i*6,11+abs(i-2)*5,4,31-abs(i-2)*5,green);
  if(id==='hand'){b(10,26,22,18,'#66af51');L(11,33,4,22,green,5)}break;
 case 'egg':
  o(20,28,12,16,w);disc(17,18,4,m);disc(25,25,3,m);disc(15,32,5,m);break;
 case 'mushroom':
  b(16,23,8,21,w);o(20,23,17,12,red);disc(14,19,4,w);disc(25,24,3,w);break;
 case 'flower':
  pole(green);for(let j=0;j<6;j++)disc(rnd(20+10*cos(j*PI/3)),rnd(16+10*sin(j*PI/3)),6,l);disc(20,16,7,d);break;
 case 'hive':for(let i=0;i<6;i++)o(20,17+i*5,15-abs(i-3)*2,4,i%2?a:'#ea7629');disc(20,33,4,d);break;
 case 'speaker':
  box(8,8,24,36,black);for(let y of [16,33]){disc(20,y,8,l);disc(20,y,6,m);disc(20,y,3,w)}break;
 case 'pipe':
  box(13,21,14,23,'#639280');disc(20,19,14,d);disc(20,19,12,'#8ab094');disc(20,19,9,black);o(20,24,7,3,world.style==='slime'?'#a96930':l);b(16,23,8,21,world.style==='slime'?'#a96930':l);break;
 case 'fin':p(d,3,43,12,32,14,14,29,27,35,43);break;
 case 'cloud':case 'bubble':case 'foam':
  for(let i=0;i<3;i++){let x=10+i*10,y=36-i%2*15;disc(x,y,10,w);disc(x+1,y+1,8,l);disc(x-3,y-5,2,w)}break;
 case 'jaw':pole(green);disc(20,20,14,red);o(20,20,14,7,black);for(let i=0;i<4;i++)p(w,9+i*6,15,13+i*6,15,11+i*6,21);break;
 case 'slice':p(a,4,14,36,14,22,43);b(4,11,32,5,m);disc(15,21,4,red);disc(24,29,4,red);break;
 case 'coin':for(let i=0;i<5;i++){o(20,41-i*5,14,4,'#bd6026');o(20,39-i*5,14,3,l)}break;
 case 'burger':o(20,25,16,10,a);b(4,25,32,4,green);b(3,29,34,8,d);b(4,33,32,3,red);b(5,38,30,6,a);for(let x of [12,19,26])b(x,20,2,2,w);break;
 case 'fries':for(let j=0;j<6;j++)b(5+j*5,8+(j*3)%9,4,23,a);p(red,3,22,36,22,31,44,9,44);b(13,28,13,6,w);break;
 }
 g=saved;return tile
}
const verge=world.land==='classic'?null:[sceneryTile(world.left),sceneryTile(world.right)];

function skyline(){
 const sky=document.createElement('canvas');sky.width=W;sky.height=55;
 g=sky.getContext('2d');state=moon?1889:71845;
 const T=0;
 if(!verge){if(city){
  grad(0,55,['#17163a','#56287c','#ba397f','#fe846e','#ffbf86']);
  for(let i=0;i<65;i++)B(r(W),r(26),1,1,'#ffeeed');
  glow(204,32,53,'#ff62ac',.7);oval(204,32,19,19,'#ffdda0');
  for(let i=0;i<8;i++)B(184,27+i*3,41,i>3?2:1,'#e64e83');
  for(let d=0;d<3;d++){
   for(let x=-4;x<W;){
    const w=6+r(10)+d*3,h=4+r(11)+min(29,rnd(abs(x-191)/6.6)*(d+1)*.53);
    const hot=['#ffc358','#69e2ff','#ff50c0'][r(3)];
    const y=55-rnd(h);
    B(x,y,w,h+1,['#a24780','#4f306f','#201b45'][d]);
    if(d===2){
     B(x,y,w,1,hot);B(x+2,y-4,w-5,4,'#332253');
     if(r(3)){B(x+4,y-10,1,7,'#251a40');B(x+4,y-10,1,1,'#f58791')}
     for(let j=y+3;j<55;j+=4)for(let k=x+2;k<x+w-2;k+=4)if(r(3))B(k,j,2,2,r(3)?hot:'#ffe9cb')
    }
    x+=w+1
   }
  }
 }else{

const center=185, horizon=55, sunX=moon?213:154;
grad(0,68,moon?['#141a50','#293182','#395eac','#479cd0','#6ae3e3','#ffd6c4']:['#65387e','#bb4d78','#fa7367','#ffa457','#ffd36c','#fff3af']);
if(moon){
 for(let j=0;j<2;j++)for(let x=0;x<W;x++){
  let h=12+Math.sin(x*.042+1.6*j+T*.45)*7+Math.cos(x*.081)*1.4+10*j;
  let k=17+Math.sin(x*.16)*5+r(7);
  const aurora=g.createLinearGradient(0,h-k,0,h+5);
  aurora.addColorStop(0,'#38ffce00');aurora.addColorStop(.73,j?'#5bf6e983':'#57ffc87a');aurora.addColorStop(.87,'#8fffe592');aurora.addColorStop(1,'#42f4fa00');g.globalAlpha=.42+.3*Math.sin(x*.05+T*.65)+r(18)/100;B(x,h-k,1,k+6,aurora);g.globalAlpha=1;
 }
 for(let j=0;j<100;j++){let x=r(W),y=r(40);if(j%10)sparkDot(x,y);else spark(x,y,'#aaf8ff')}
 function sparkDot(x,y){B(x,y,1,1,r(2)?'#c8ebff':'#7cbdff')}
}
glow(sunX,26,53,moon?'#c5fdff':'#ffca64',.86);
oval(sunX,25,moon?14:19,moon?14:19,moon?'#e1fffa':'#fff8b0');
if(moon){
 for(const [u,v,w] of [[-6,-4,3],[6,3,2],[-4,7,2],[2,-8,1],[-8,1,1],[0,6,1]])oval(sunX+u,25+v,w,w,'#bdf3f5');
}else{
 for(let y=0;y<7;y++)B(132,25+3*y,45,y>3?2:1,['#ffef9b','#ffdf83','#ffbf64','#ffa654','#ff9959','#ff8e59','#ffa366'][y]);
 for(let j=0;j<29;j++){let x=r(W),y=3+r(39),l=4+r(25);B(x,y,l,1,'#ffdf9577');if(j%3===0){B(x+3,y-2,l*.5,2,'#ff9a8177');B(x,y+1,l+9,1,'#ff868071')}}
 for(const [x,y] of [[188,17],[197,20],[208,14]]){line(x-3,y-1,x,y+1,'#703155');line(x,y+1,x+3,y-1,'#703155')}
}
function peak(x,y,w,h,col,shadow,snow){
 polygon(col,x-w,y+h,x-r(6)-4,y+6,x,y,x+5,y+2,x+7,y+5,x+w,y+h);
 polygon(shadow,x,y,x+5,y+2,x+7,y+5,x+w,y+h,x+6,y+h,x+2,y+h*.66,x-2,y+h*.63,x+3,y+h*.35,x-2,y+h*.3);
 if(snow){polygon(snow,x-w*.6,y+h*.59,x-w*.28,y+h*.21,x-4,y+4,x,y,x+5,y+2,x+7,y+5,x+w*.46,y+h*.44,x+5,y+h*.29,x+10,y+h*.55,x+1,y+h*.28,x-4,y+h*.44,x-6,y+h*.32);
 polygon('#92c1ee',x,y,x+5,y+2,x+7,y+5,x+w*.46,y+h*.44,x+5,y+h*.29,x+10,y+h*.55,x+1,y+h*.28,x,y+6)}
}
function mesa(x,y,w,h,lit,mid,shade){
 const u=x+w;polygon(mid,x-h*.39,y+h,x-3,y+h*.52,x-3,y+6,x,y+6,x,y+2,x+5,y+2,x+5,y,u-3,y,u-3,y+3,u,y+3,u,y+h*.64,u+h*.35,y+h);
 for(let j=2;j<w-1;j+=r(5)+2){let st=y+r(4)+3;B(j+x,st,r(3)+1,r(h-7)+2,j%2?lit:shade)}
 B(x+5,y,w-7,2,lit);B(x,y+2,w-2,1,lit);
 for(let j=6;j<h*.7;j+=5+r(5))B(x-1,y+j,w,1,shade+'77');
 const side=x<180?-1:1,edge=x<180?x:u;
 polygon(shade,edge,y+3,edge-side*w*.57,y+3,edge-side*w*.55,y+h*.56,edge-side*w*.35,y+h*.79,edge-side*w*.22,y+h,edge+side*h*.39,y+h,edge+side*3,y+h*.45);
 B(x<180?u-3:x+1,y+4,2,h*.51,lit)
}
if(moon){
 for(let i=-12;i<420;i+=24)peak(i,(abs(i-sunX)<32?39:23)+r(21),33,42,'#6d97cd','#597ec0','#b2def2');
 for(const [x,y,w] of [[15,4,51],[81,18,49],[120,10,43],[154,30,42],[279,12,48],[341,1,61]])peak(x,y,w,62-y,'#527ab7','#304685','#e5f9ff');
}else{
 for(let i=-10;i<409;i+=23)peak(i,39+r(10),28,24,'#ef7951','#d55a4d');
 for(const [x,y,w] of [[66,23,32],[109,35,14],[130,45,8],[221,30,13],[245,36,24],[283,13,40],[327,23,19]])mesa(x,y,w,62-y,'#ffac55','#cd4f43','#993855');
 for(const [x,y,w] of [[2,-6,40],[45,14,11],[78,33,25],[263,24,16],[301,5,12],[319,-3,42]])mesa(x,y,w,69-y,'#ff8940','#ac3942','#682644');
}
for(let x=0;x<W;x++){
 let h=51+Math.sin(x*.067)*3+Math.cos(x*.14)*2+r(2)-abs(x-196)*.047;
 B(x,h,1,70-h,moon?'#24417c':'#9c3950');
 if(moon){let ht=r(9);B(x,h-ht,1,ht+1,'#24417c')}
}

 }
 }
 district();
 g=road;
 return sky
}
// The Last Light. The mural is painted once per era, never on every frame.
// The side-on scoring scene and the overhead chase share the same skyline.
const entropyRoad=world.feature==='entropy';
let voidCache=null;
function voidAge(){
 const e=trip?.endlessRoad;
 return snapshot||!e?selected.region||4:min(8,max(4,e.region))
}
function lostWorld(canvas,h,era){
 const orig=g;canvas.width=W;canvas.height=h;g=canvas.getContext('2d');state=32057+131*era;
 const band=min(126,rnd(h*.315)),base=h<101?rnd(h*.49):band+12;
 const cy=h<101?base-2:max(47,rnd(base*.95)),rad=min(78,max(23,rnd(h*.151)));
 const c=era===4?'#6efdef':era===5?'#fed377':'#bddbff';
 grad(0,h,era===4?['#050a21','#271652','#2c1752','#0b1033','#07071a']:era===5?['#210c34','#472253','#221742','#0a091d']:era===6?['#080d21','#1f223d','#0d1422','#04060f']:era===7?['#08091b','#0e1121','#03040a']:['#020205','#030309','#000001']);
 function glint(x,y,d,tint){
  B(x-d-2,y,d*2+5,1,tint+'61');B(x,y-2*d,1,4*d+1,tint+'8a');
  B(x-1,y-1,3,3,tint);B(x,y-1,1,3,'#ffffef');B(x-1,y,3,1,'#fff9ea')
 }
 function rubble(x,y,k,j){
  const shade=j===1?['#5dedf0','#268ebf','#18326f','#100f2e']:j===2?['#ffa684','#cf5794','#723777','#260e3e']:['#dceafb','#8495b0','#374363','#171b32'];
  const a=rnd(.62*k),b=rnd(.22*k);
  polygon(shade[3],x,y,x+k,y-b,x+k+b,y+a,x+a,y+k,x,y+a);
  polygon(shade[2],x,y,x+k,y-b,x+a,y+a,x,y+a);
  polygon(shade[1],x,y,x+k,y-b,x+a,y+b,x+b,y+b);
  line(x,y,x+k,y-b,shade[0]);B(x,y,1,a,shade[1])
 }
 if(era<=6){
  // A low-contrast Milky Way crossed by a thin band of white hot stars.
  const mist=era===4?'#9a58f8':era===5?'#fc697f':'#979bff';
  for(let i=0;i<12;i++){
   const x=i*36,y=base+(191-x)*.37;
   glow(x,y,32+r(40),mist,.17)
  }
  for(let i=0;i<1100;i++){
   const x=r(W),y=base+(191-x)*.37+(r(72)-36)*(r(70)/70);
   B(x,y,1+r(3),1,i%6===0?'#fef7ff61':mist+'31')
  }
 }
 for(let i=0;i<h*(era===8?.07:era===7?.64:1.85);i++){
  const x=r(W),y=r(h),n=r(12),side=era===8?'#434b63':n>5?'#96abe255':n>2?'#ebe4ff88':'#fff5d8';
  if(era<8&&i%74===0){glow(x,y,11,c,.22);glint(x,y,2,c)}
  else B(x,y,n===1?2:1,n===1?2:1,side)
 }
 function body(x,y,R,kind,damage=0){
  // Earth has hand-positioned landmasses and a jagged, hot fault. Gas giants
  // and moons share its sphere lighting but use bands and crater fields.
  const earth=kind===1,gas=kind===2;
  const colors=earth?['#152559','#243d85','#2566c6','#389cf4','#50cdf4']:gas?['#411151','#7c295e','#bb3d75','#e65876','#ff906d','#fcb56e','#ffe1a5']:['#1a1d3e','#3b3c71','#686095','#ab93bf','#f6d5ba'];
  const rim=earth?'#79ffff':gas?'#ffcd91':'#f7e2ff';
  const oceanMoss=['#093859','#08666a','#0d916d','#76c47f','#b8dc88'],clouds=['#566b9d','#82accc','#c0eef8','#effdff','#ffffff'];
  const land=[[.04,-.40,.33,.29],[.24,-.29,.34,.21],[.24,-.13,.14,.31],[.46,.12,.25,.20],[.46,.32,.16,.28],[.52,.50,.12,.28],[-.50,-.04,.15,.19],[-.37,-.53,.16,.16],[-.76,.25,.23,.34],[-.24,.45,.14,.08]];
  glow(x,y,R*1.65,earth?'#27c0ff':gas?'#ffa766':'#b68afa',.57);
  if(gas){
   for(let k=0;k<8;k++){
    const R1=R*(1.34+k*.105);
    for(let i=0;i<=320;i++){
     const a=PI*i/320,dx=R1*cos(a),dy=-R1*.18*sin(a)-dx*.29;
     B(x+dx,y+dy,2,k%4===1?3:1,['#dd669b','#ffa884','#fb8b8e','#992d74','#efa569','#9f3f5e','#ffe79f','#ffac8a'][k])
    }
   }
  }
  for(let j=-R;j<=R;j++){
   const v=j/R,half=rnd(R*Math.sqrt(max(0,1-v*v))),k=j+R;
   const shift=earth&&damage?max(1,rnd(R*.06)):0;
   const seam=.35*v+.045*sin(v*9)+.069*sin(v*6)+.036*cos(v*23)+.07;
   const band=.49+.1*sin(v*68)+.14*sin(v*21)+.08*cos(v*44);
   const edge=R*.65+(r(9)-4)*.3;
   for(let i=-half;i<=half;i++){
    const u=i/R,z=Math.sqrt(max(0,1-v*v-u*u));
    const w=u*-.69-v*.51+z*.50;
    let lum=cl(.39+w*.62);
    const split=u-seam;
    const glowLine=earth&&damage&&abs(split)<.05;
    let left=split<0,xx=x+i+(left?-shift:shift),yy=y+j+(left?-shift:shift);
    if(damage&&i>edge+v*.15*R&&r(100)<(i-edge)/R*350)continue;
    let paint=colors[rnd(lum*4)];
    if(earth){
     const du=u+.045*sin(21*v)+.018*sin(74*v),dv=v+.037*sin(21*u)+.022*cos(39*u);
     for(const [cx,cy,a,b] of land)if(((du-cx)/a)**2+((dv-cy)/b)**2<1){paint=oceanMoss[rnd(lum*4)];break}
     if(abs(v)>.81+.042*cos(24*u)||z>.24&&cos(36*v+6*u+4*z+sin(8*u)*2)>.9&&sin(14*u+22*v)>.07)paint=clouds[rnd(lum*4)];
     if(damage&&split>0&&abs(v-.29-.34*u+.035*sin(u*27))<.035&&!glowLine&&u<.8)paint=u<.52?'#ffbb5d':'#ec7147';
    }else if(gas){
     paint=colors[rnd(cl(band+.15*sin(v*27+z*3+.6)+lum*.72-.40)*6)];
     if(((u+.26)/.24)**2+((v+.26)/.09)**2<1)paint='#fc9871'
    }else if(cos(12*u+19*v)*sin(13*v-8*u)>.6)paint=colors[max(0,rnd(lum*4)-1)];
    if(half-abs(i)<2||abs(v)>.98)paint=lum>.38?rim:colors[2];
    if(glowLine)paint=abs(split)<.025?'#fff6b4':'#ff7138';
    B(xx,yy,1,1,paint)
   }
   if(earth&&damage){
    const d=rnd(R*seam);if(abs(d)<half){B(x+d-shift,y+j-shift,1+shift,1,'#ffb750');B(x+d,y+j+shift,1+shift,1,'#ff7540')}
   }
  }
  if(gas){
   for(let k=0;k<8;k++){
    const R1=R*(1.34+k*.105);
    for(let i=0;i<=320;i++){
     const a=PI*i/320,dx=R1*cos(a),dy=R1*.18*sin(a)-dx*.29;
     if(damage&&dx>R&&r(80)<(dx-R)*2)continue;
     B(x+dx,y+dy,2,k%4===1?3:1,['#fc95aa','#ffcc85','#fff8d5','#ec7d6d','#ffa46f','#af4857','#fff6d8','#ffca7b'][k])
    }
   }
  }
  if(damage){
   for(let i=0;i<170;i++){
    const u=r(100)/100,j=(r(100)-50)/50,tx=x+R*(.68+u*1.08),ty=y+j*R*(.68+.24*u)-u*R*.55;
    const k=max(1,rnd((1-u)*(1+r(5))));
    B(tx,ty,k,k,i%7?colors[r(colors.length)]:rim);
   }
   for(let i=0;i<9;i++){
    const a=-1.1+r(20)/10,tx=x+R*(.93+r(86)/100),ty=y+R*(a-.29);
    rubble(rnd(tx),rnd(ty),max(3,rnd(R*(.08+r(11)/100))),kind)
   }
  }
 }
 if(era===4){
  body(93,cy+2,rad,1,1);
  body(293,cy*.76,rnd(rad*.33),0);
  glow(91,cy-3,rad*.45,'#ff954a',.3);
  glint(92,cy-5,4,'#ffda78');
 }else if(era===5){
  body(106,cy,min(53,rad),2,1);
  body(278,cy*.66,rnd(rad*.37),0,1);
  if(h>260)body(36,rnd(h*.64),rnd(rad*.47),0,1)
 }else if(era===6){
  // Twin spirals collapsing into a white-hot core.
  const x=147,y=cy-3,rr=min(133,max(49,1.63*rad));
  glow(x,y,rr,'#6789df',.48);glow(x,y,rr*.4,'#d2c8ff',.65);
  for(let i=0;i<4100;i++){
   const a=r(1000)/1000,theta=13*Math.sqrt(a)+(i%3)*2*PI/3;
   const radius=rr*(a+(r(30)-15)*.004),u=cos(theta)*radius,w=sin(theta)*radius*.46;
   const xx=x+u,yy=y+w-u*.29;
   B(xx,yy,1+r(3),1+r(2),['#a0cffe77','#ffffff50','#676eea77','#b5a3ff66'][r(4)])
  }
  for(let j=0;j<100;j++)B(x+r(18)-9,y+r(7)-3,2,2,'#ddedffaa');
  glow(x,y,24,'#fffcee',.9);glint(x,y,9,'#d2f7ff');
  B(x-63,y,124,1,'#bee9fc77');
 }else if(era===7){
  const x=185,y=rnd(cy*.72);
  glow(x,y,73,'#6559a4',.45);glint(x,y,4,'#bde3ff');
  for(let j=0;j<70;j++){
   const a=j*2.399,sz=1+r(6),dx=cos(a)*(17+r(83)),dy=sin(a)*(33+r(20));
   rubble(rnd(x+dx),rnd(y+dy-dx*.27),sz,0)
  }
 }else{
  glow(185,cy*.72,24,'#819adb',.17);glint(185,cy*.72,1,'#dae6fa')
 }
 g=orig
}
function entropySky(){
 const age=voidAge();const tile=document.createElement('canvas');
 lostWorld(tile,73,age);
 tile.className='roadSky';return tile
}
const sky=entropyRoad?entropySky():skyline();
function voidField(era){
 if(!voidCache||voidCache.tile.height!==H||voidCache.age!==era){
  const tile=document.createElement('canvas');
  lostWorld(tile,H,era);
  if(voidCache&&voidCache.age!==era)lostWorld(sky,73,era);
  voidCache={tile,age:era};
 }
 g.drawImage(voidCache.tile,0,0)
}

// A common unit keeps long late-game routes in view. The front is pinned
// to the bumper on contact, even after pushes or a shield recoil.
function draw(ms,quiet){
 const T=quiet?0:ms/1000,pull=quiet?0:v.follow,go=v.progress||0;
 const surge=quiet||!v.surge?0:sin(go*PI),speed=quiet?0:sin(PI*(v.travel||0));
 // The tutorial omits Supply Drops. Keep the camera at normal route scale.
 const unit=snapshot?1:(room?.trainingCourse?finishSpace/courseSegments:gateEvery)/30,bus=v.shown[0]/unit,dis=v.shown[1]/unit;
 const start=(v.chaseStart??v.shown[1])/unit;
 const span=max(.01,bus-start),gap=max(0,bus-dis);
 const compression=max(1,span/60);
 const follow=.55-.24*sm((span-21)/26);
 const cam=mix(bus,start+(dis-start)*follow,pull);
 // Short phone layouts need a little extra road above the roof for the marker.
 const horizon=min(H*.26,115,H*.48-40);
 const hy=snapshot?rnd(H>180?min(H*.36,140):H*.55):rnd(mix(horizon,min(H*.105,50),pull)-speed*2);
 const depth=mix(17.5,19.5*compression,pull);
 const tall=cl((H-160)/310);
 // Reserve a strip below the bumper for the distance badge on short screens.
 const base=snapshot?H*(.787-.085*tall):min(H*(.787-.085*tall),max(H*.637,H-65));
 const magnitude=mix(base,H*.85,pull)-hy-speed*5;
 const dep=p=>depth/max(.01,depth+p-cam),posY=p=>hy+magnitude*dep(p);
 const rel=y=>cam+depth*(magnitude/max(.01,y-hy)-1);
 const sway=sin(cam*.07)*(moon?-1:1);
 function path(y){
  const n=(y-hy)/magnitude;
  const curve=verge?((hazard%2?1:-1)*(9+hazard%15)):city?7:moon?-24:22;
  const bend=(curve*cos(cam*.042)+sway*11)*max(0,1-n)**2*(1-.75*pull);
  return [185+bend,rnd(3+n*(94-28*pull+8*tall))]
 }
 const bv=dep(bus),by=posY(bus),bx=path(by)[0];
 const bs=max(.35,pow(bv,.71))*(1-.065*speed)*min(1.34,H/190);
 const projected=p=>hy+magnitude/(1+max(0,p-start-(dis-start)*follow)/depth);
 const clearance=cl(gap/10),idle=max(min(H*.94,base+91),base+min(H*.18,105)*(.26+.74*clearance));
 const training=!snapshot&&room?.trainingCourse;
 const frontY=p=>training?projected(p)+min(24,H*.10):projected(p);
 const fireY=mix(idle+(v.leftBehind&&!quiet&&!training?H*.32*sm((ms-v.launched)/standardMs(470))*(1-pull):0),frontY(dis),pull);
 const wall=gap<.001?by:fireY;
 v.roadY=(1-by/H)*v.height;v.waveY=(1-wall/H)*v.height;
 
 // Keep the shared preview clear of the roof, including on short phone screens.
 const planning=!snapshot&&phase==='play'&&!v.tracking&&!v.swallow&&v.forecast;
 const toFinish=snapshot?Infinity:(finishSpace-v.shown[0])/unit;
 const visibleFinish=toFinish<=24;
 const far=hy+5,near=max(far+(visibleFinish?26:9),by-48*bs-8);
 function landingY(metres){
  const offset=(metres-v.shown[0])/unit;
  if(!offset)return rnd(by);
  if(offset>0)return rnd(far+(near-far)*16/(16+offset));
  const back=by+max(4,min(12,(H-by)*.11));
  return rnd(back+min(1,-offset/16)*min(50,max(0,wall-back)*.74))
 }
 // Project the checker and both landing lines onto the same stretch of road.
 // Reserve space for two distinct near misses even on a short phone screen.
 const spanPx=near-far,markGap=min(11,Math.floor(spanPx/4));
 const goalY=visibleFinish?landingY(finishSpace):null;
 const rowPx=visibleFinish?max(2,min(Math.floor(spanPx/12),rnd(path(goalY)[1]*.65/12))):0;
 const flagY=visibleFinish?min(Math.floor(near)-2*markGap-3*rowPx,max(far+markGap,goalY)):null;
 const shortY=visibleFinish?flagY+3*rowPx+min(9,markGap):far;
 function forecastY(metres){
  if(!visibleFinish||metres<=v.shown[0])return landingY(metres);
  if(metres===finishSpace)return flagY;
  if(metres>finishSpace)return min(flagY-markGap,landingY(metres));
  // Remap the remaining distance, keeping even a one-metre miss under the flag.
  const ahead=(metres-v.shown[0])/unit;
  return rnd(mix(shortY,near,(1-ahead/toFinish)*16/(16+ahead)))
 }
 function ridePreview(stripe){
  if(!planning){v.rideMark=null;return}
  // Lead includes projected Supply Drops, Roadblocks and knockbacks.
  const end=planning.front+planning.lead,forward=end>v.shown[0];
  const reaches=end>=finishSpace;
  let target=reaches?(flagY??far):forecastY(end);
  if(!reaches&&stripe!=null&&forward&&planning.front>v.shown[0]&&(!visibleFinish||planning.front<finishSpace)){
   const direction=Math.sign(planning.lead),roomPx=direction>0?stripe-shortY:near-stripe;
   const gap=min(11,roomPx*.8);
   // Preserve changes in distance even when two endpoints are very close.
   const spacing=gap+abs(target-stripe)*(1-gap/max(1,roomPx));
   target=direction?rnd(stripe-direction*min(roomPx,spacing)):stripe
  }
  const mark=v.rideMark??={to:target,y:target,from:target,start:ms};
  if(target!==mark.to){
   mark.start=ms;mark.from=mark.y;mark.to=target
  }
  const t=quiet||restingUI?1:cl((ms-mark.start)/230);
  mark.y=mix(mark.from,mark.to,1-(1-t)**3);
  // A reorder can flip a winning hand to a miss partway through the tween.
  if(visibleFinish)mark.y=reaches?flagY:max(shortY,mark.y);
  const z=rnd(mark.y),[xx,ww]=path(z),x=rnd(xx),w=rnd(ww*.94);
  const main='#23ff9b',edge='#003e35',bright='#d9ffe4';
  g.save();
  for(let k=0;k<9;k++){
   const [cx,span]=path(z+k);g.globalAlpha=.37*(1-k/9);
   B(cx-span*.94,z+k,span*1.88,1,main)
  }
  g.globalAlpha=1;
  // A tie keeps the red edges exposed. Only passing the marker is safe.
  const tied=stripe===z;
  if(!tied){
   g.shadowBlur=7;g.shadowColor=main;
   B(x-w,z-2,2*w+1,5,'#00e989');g.shadowBlur=0;
   for(const d of [-1,1]){
    const a=x+d*w;
    B(a-2,z-4,5,9,edge);B(a-1,z-3,3,7,main);B(a,z-2,1,5,bright)
   }
  }
  const bar=tied?w-4:w;
  B(x-bar,z-1,2*bar+1,2,main);B(x-bar,z-1,2*bar+1,1,bright);
  for(let i=-6;i<=6;i++)B(x+i,z-7+abs(i),1,8,edge);
  for(let i=-5;i<=5;i++){
   const y=z-5+abs(i);B(x+i,y,1,4,main);B(x+i,y,1,1,bright)
  }
  g.restore()
 }
 function landingStripe(z,opacity=1){
  const [center,width]=path(z),half=rnd(width*.94),x=rnd(center),L=x-half,R=x+half;
  const hot='#ff233e',mid='#ff4c57',core='#fff3d5',shadow='#460d25';
  const h=min(14,max(6,rnd(half*.18)));
  g.save();
  for(let k=0;k<h;k++){
   const [cx,span]=path(z+k);g.globalAlpha=opacity*.42*(1-k/h);
   B(cx-span*.94,z+k,span*1.88,1,hot)
  }
  g.globalAlpha=opacity;
  g.shadowBlur=7;g.shadowColor=hot;
  B(L,z-2,R-L+1,5,hot);g.shadowBlur=0;
  B(L,z-1,R-L+1,2,'#ffb8a1');B(L,z-1,R-L+1,1,core);
  for(const d of [-1,1]){
   const a=x+d*half;
   B(a-3,z-5,7,11,shadow);B(a-2,z-4,5,9,hot);B(a-1,z-3,3,6,core);
   for(let i=0;i<5;i++){
    B(a+d*(6+i),z-i-1,2,3+2*i,shadow);
    B(a+d*(6+i),z-i,2,1+2*i,mid)
   }
  }
  g.restore()
 }
 // Cache the preview with the asphalt, including when idle animation is paused.
 let stripe=planning&&planning.state!=='escape'?forecastY(planning.front):null;
 if(stripe!=null&&planning.front>v.shown[0]&&planning.front+planning.lead>v.shown[0]){
  if(!visibleFinish){
   const pad=min(14,spanPx*.43);
   stripe=rnd(min(near-pad,max(far+pad,stripe)))
  }else if(planning.front<finishSpace){
   if(planning.lead>0)stripe=max(stripe,shortY+markGap);
   if(planning.lead<0)stripe=min(stripe,near-markGap)
  }
 }
 // Slide from the preview to the real crossing as the vehicle finishes.
 const crossing=visibleFinish&&pos[0]>=finishSpace?(toFinish<=0?1:v.travel||0):0;
 const finish=visibleFinish?rnd(mix(flagY,posY(finishSpace/unit),max(pull,crossing))):null;
 const era=entropyRoad?voidAge():0;
 const groundKey=[cam,hy,magnitude,depth,gate,stripe,finish,rowPx,era].join('|');
 if(lastKey!==groundKey){
  lastKey=groundKey;
  g=landscape.getContext('2d');g.imageSmoothingEnabled=false;
  if(entropyRoad){
 voidField(era);
 const cyan=era<6?'#7afff8':era<8?'#c6e0ff':'#7a8197',violet=era<6?'#9967ff':era===6?'#8788c0':'#616779';
 const roadInk=era<=5?'#1c1740':era===6?'#181d33':era===7?'#171928':'#0e1019';
 const darkInk=era<=5?'#2b2760':era===6?'#303656':era===7?'#25283b':'#12141f';
 // Parallax shards in the volume immediately outside the guard rails.
 for(let k=Math.floor(cam/3)+25;k>=cam/3-5;k--){
  const p=k*3,z=dep(p),y=posY(p),[mid,w]=path(y);
  if(y>H+30||era===8&&random(k,15)>.29)continue;
  for(let dir of [-1,1]){
   const x=mid+dir*(w+11+random(k+55,dir)*130*z);
   const size=max(1,rnd(z*(2+random(k,dir+3)*(era===8?4:12))));
   if(x<0||x>W||y<hy+2)continue;
   if(size>4){
    const a=rnd(size*(.3+random(k,dir+54)*.57));
    polygon(darkInk,x-size,y,x+a,y-a,x+size,y+1,x-a,y+size);
    polygon(violet,x-size,y,x+a,y-a,x,y+a);
    line(x-size,y,x+a,y-a,cyan)
   }else B(x,y,size,size,cyan+'99')
  }
 }
 // The road remains readable as its outer paving crumbles away.
 for(let y=hy;y<H;y++){
  const t=(y-hy)/magnitude,[center,w]=path(y),p=rel(y),s=max(1,rnd(3*t*(1-.25*pull)));
  const u=fract((p+2)/5),tile=Math.floor((p+2)/5),split=era>=7&&t>.06;
  const cut=split?(era===7?.09:.21):0;
  const dx=split?(random(tile,8)-.5)*t*(era===7?7:16):0;
  const x=center+dx,base=w;
  if(u<cut)continue;
  const rim=split?(u-cut<.04||u>.975):u<.022;
  const l=split?rnd(base*(.88+random(Math.floor(p*1.14),27)*.12)):base;
  const ri=split?rnd(base*(.88+random(Math.floor(p*1.4),53)*.12)):base;
  B(x-l,y,l+ri,1,rim?darkInk:roadInk);
  if(u-cut<.012&&t>.5)B(x-l,y,l+ri,1,violet+'64');
  for(const d of [-1,1]){
   const half=d<0?l:ri,edge=x+d*half;
   const rail=d<0?cyan:violet;
   if(!split){
    B(edge-s*2,y,s*4,1,darkInk);
    B(edge-s/2,y,s,1,rail);
    if(u<.68&&t>.09)B(edge+2*s*d-s*.5,y,s,1,rail);
    B(x+d*half*.91-s/2,y,s,1,era===4?'#efdfcc':'#e1deff')
   }else{
    B(edge-s/2,y,s,1,rail+'aa');
    if(u<.8)B(x+d*base*.80-s*.5,y,s,1,rail+'95');
    if(t>.25&&random(tile,18+d)<.55){
     const length=(u-cut)*.85;
     const jag=length*half*.61+sin(length*23)*s*2;
     B(edge-jag*d-s/2,y,s,1,'#04040c');
     if(u-cut<.31)B(edge-jag*d+s/2,y,1,1,rail+'68')
    }
   }
  }
  if(t>.15&&fract((p+2)/9)<.54)B(x-s*.67,y,max(1,1.4*s),1,era===4?'#ffcb77':era<7?'#ffffdb':'#b9bcd2')
 }
 if(era<7){
  for(let k=Math.floor(cam/8)+6;k>=cam/8-2;k--){
   const z=dep(k*8),y=posY(k*8),[mid,w]=path(y);
   if(y>H+20||z<.17)continue;
   for(let dir of [-1,1]){
    const x=mid+dir*(w+6*z),n=max(1,rnd(2*z)),a=max(2,rnd(13*z)),col=dir<0?cyan:violet;
    B(x-n,y-a,2*n,a+1,'#0a0e24');B(x-n,y-a,2*n,a*.39,col);
    B(x-n,y-a,2*n,1,'#fefcdb');glow(x,y-a,max(2,n*5),col,.36)
   }
  }
 }
}else{
  const skyH=snapshot?hy+1:max(55,min(rnd(H*.34)+1,116)),skyWidth=snapshot?min(1.96,max(1,skyH/55)):skyH/55;
  g.drawImage(sky,rnd((1-skyWidth)*W/2),hy+1-skyH,rnd(W*skyWidth),skyH);
  state=moon?1889:71845;

grad(rnd(hy),H-rnd(hy),verge?[world.near,world.deep,world.dark]:city?['#743776','#36245c','#261c4a','#14152e']:moon?['#719fd1','#adcfe7','#7eabd1','#5788ba']:['#fa9d54','#d86440','#ac3f39','#662746']);
function treePos(p,d,k){
 let y=posY(p),[mid,w]=path(y);
 return [rnd(mid+d*(k*w+3)),rnd(y),dep(p)]
}
if(verge){
 const bridge=['coast','cloud','space'].includes(world.land)||['flood','drains','train','acid','casino','mirrors','singularity','reflection','rift'].includes(world.feature);
 const gleam=bridge?world.light+'66':world.horizon+'52';
 for(let k=Math.floor(cam/1.23)+155;k>=cam/1.23-12;k--){
  const p=k*1.23,y=posY(p),z=dep(p);
  if(z<.09||y>H+100)continue;
  const [x,w]=path(y);
  for(let j=0;j<6;j++){
   const v=random(k,j+2),dx=(j%2?1:-1)*(1.2+random(k,j+42)*5)*w;
   if(y<=H)B(x+dx,y+v*5*z,1+rnd((bridge?22:9)*z*v),1+rnd(z*v),v>.41?gleam:world.dark+'50')
  }
  for(let j=0;j<2;j++){
   const s=j?1:-1;
   if((k+j*3)%8===0&&z>.135){
    const scale=z*(.85+random(k,2)*.55),a=rnd(scale*40),h=rnd(scale*48),xx=rnd(x+s*(w*(1.42+random(k,3)*1.06)+7));
    if(xx>-a&&xx<W+a)g.drawImage(verge[j],xx-(a>>1),rnd(y-h),a,h)
   }
   if(z>.12&&random(k,j+84)>.53){
    const xx=x+s*(w*(2.16+random(k,j+51)*3.7)+10);
    if(xx>0&&xx<W&&y<H){
     const u=max(1,rnd(z*7));
     B(xx-u,y,2*u+2,1,world.dark+'99');
     if(bridge)B(xx-u*1.5,y-1,3*u,1,gleam);
     else if(['forest','bog','farm','jungle','meadow','crags'].includes(world.land)){
      B(xx-u,y-u,u*2,u,world.deep);B(xx-u*.7,y-u*1.3,u,1,world.horizon+'88');B(xx+u*.6,y-u*2,u*.3+1,u*2,world.dark)
     }else {B(xx-u,y-u*.7,2*u,u*.7,world.dark+'88');B(xx-u*.4,y-u,u*1.3,1,world.horizon+'77')}
    }
   }
   if(k%7===0&&z>.14){
    const xx=x+s*(w*1.136+4),u=max(1,rnd(z*4));
    B(xx-u/2,y-u*3,u,u*3,world.dark);B(xx-u/2,y-u*3,u,u,world.light)
   }
  }
 }
}else{
// Neon Mile crosses a bay. All of the towers stay on the far shore.
if(city){
 B(0,hy,W,2,'#261b4c');
 for(let j=0;j<210;j++){
  const x=r(370),y=hy+2+Math.pow(r(100)/100,1.8)*(H-hy);
  const tint=x>180&&x<240?'#ff9c87':x%79<28?'#62dcf9':'#fa6fd3';
  B(x,y,2+r(10),1,tint+(y<hy+18?'66':'27'))
 }
}else{
 for(let i=Math.floor((cam-12)/1.27);i<cam/1.27+110;i++){
  const p=i*1.27,y=posY(p),z=dep(p);
  if(y>H||z<.105)continue;
  const [x,w]=path(y);
  for(let j=1;j<=6;j++){
   const dx=(1.34+3.9*random(i,j+7))*w;
   B(x+(j%2?dx:-dx),y+z*random(i,34+j)*3,2+rnd(z*9),1+~~(z*random(i,j)),moon?(j%3?'#e7fbff93':'#3862a041'):(j%3?'#ffc5788f':'#6a1c393f'))
  }
 }
}
state=3333;
for(let k=Math.floor(cam/.99)+116;k>=cam/.99-16;k--){
 const p=k*.99;
 for(let d of [-1,1]){
 const j=k+777*d;
 if(city){
  if(k%14===0){
   const [x,y,z]=treePos(p,d,1.19);
   if(y>H+58||z<.15||x<-25||x>W+25)continue;
   const col=d>0?'#ff70c5':'#65eeff',poleH=z*(63+22*tall),top=y-poleH;
   B(x-z,top,3*z+1,poleH,'#0f122f');B(x,top+2,max(1,z),poleH-2,'#74668d');
   B(x-(d>0?14*z:0),top,16*z,3*z,'#1a153d');
   B(x-(d>0?14*z:-3*z),top+2*z,11*z,max(1,z*2),col);
   glow(x-8*d*z,top+3*z,max(1,11*z),col,.59)
  }
  continue
 }
 const stoneP=p+random(j,44);
 const [x,y,z]=treePos(stoneP,d,1.27+random(j,3)*1.9);
 if(x>-35&&x<405&&y<H+25&&(moon||random(j,11)<.46))roadsideSprite(stone,x,y,max(1,rnd((3+random(j,2)*7)*z)));
 if(k%9===0){
  let [xx,yy,ss]=treePos(p,d,1.086);ss*=.92;
  if(yy<H+36&&ss>.13){
   const width=max(1,5*ss);
   B(xx-width/2,yy-16*ss,width,17*ss,'#1d1e36');B(xx-width/2,yy-16*ss,width,7*ss,'#f9f5dc');B(xx-width/2,yy-14*ss,width,3*ss,moon?'#2ad1ff':'#ff5723');
   glow(xx,yy-13*ss,max(1,rnd(8*ss)),moon?'#4be2ff':'#ff5216',.45)
  }
 }
 if(k%2===0||moon){
  let [x,y,z]=treePos(p+random(j,8),d,(moon?1.36:1.45)+random(j)*2.8);
  if(z<4&&x>-42&&x<412&&y<H+80&&(d<0||!moon||p<32||p>43||x>338)){
   if(moon&&random(j,7)<.48&&!(p>22&&p<40&&d===1&&x>248&&x<348))roadsideSprite(pine,x,y,rnd((43+random(j,12)*68)*z));
   if(!moon&&random(j,8)<.175)cactus(x,y,rnd((31+random(j,6)*44)*z))
  }
 }
 }
 if(moon&&k%51===39){
  let [x,y,z]=treePos(p,1,2.30);
  if(x<455&&y<H+75){g.save();g.translate(x,y);g.scale(z*2,z*2);cabin(-13,0);g.restore()}
 }
}

if(city){
 const x=path(hy)[0];
 B(x-10,hy-7,20,8,'#332649');B(x-8,hy-10,16,10,'#332649');
 B(x-6,hy-7,12,8,'#110e27');B(x-4,hy-8,8,1,'#110e27');
 B(x-8,hy-10,16,1,'#ff9cb3');B(x-8,hy-7,1,6,'#69faff');B(x+7,hy-7,1,6,'#ff60bf');
 B(x-3,hy-6,6,1,'#ffd396')
}
}
if(verge&&['castle','train','rally','manor','citadel','diner','lab','gate','drains','mech','casino','tent','sound','gold','mimic','rat','reflection','belfry','heads','flask','kitchen','ape','tree'].includes(world.feature)){
 const x=path(hy)[0],u=skyWidth;
 const stone=world.dark,port='#0b0b20';
 B(x-8*u,hy-8*u,16*u,9*u,stone);
 B(x-6*u,hy-10*u,12*u,3*u,stone);
 B(x-5*u,hy-6*u,10*u,7*u,port);B(x-3*u,hy-8*u,6*u,3*u,port);
 B(x-6*u,hy-6*u,1,5*u,world.light);B(x+6*u,hy-6*u,1,5*u,world.light);
 B(x-3*u,hy-9*u,6*u,1,world.light)
}
// Paint the carriageway last so roadside props cannot cross the edge lines.

for(let y=hy;y<H;y++){
 const u=(y-hy)/magnitude,[x,w]=path(y),p=rel(y),s=max(1,rnd(3*u*(1-.25*pull)));
 const index=min(96,rnd(u*81));
 const rail=rnd(s*(city?3.8:2.4));
 const bank=verge?world.dark:city?'#15132e':moon?'#c1e6ff':'#df7643';
 B(x-w-rail,y,2*(w+rail),1,bank);
 B(x-w-s,y,2*(w+s),1,verge?world.deep:city?'#302342':moon?'#6782ad':'#ad4433');
 B(x-w,y,2*w,1,pavement[index]);
 if(u<.045)continue;
 for(const d of [-1,1]){
  const edge=x+w*d;
  if(city){
   const strip=d<0?'#42e9ff':'#ff5abb';
   B(edge+d*rail*.74-s/2,y,s,1,strip);
   B(edge+d*rail*.37-s/2,y,s,1,fract(p/6)<.14?'#ffefc2':'#685072')
  }else if(fract(p/6)<.5)B(edge+rail*d*.65-s*.65,y,s*1.35,1,verge?world.light:moon?'#7099c0':'#ffd186');
  B(x+d*w*.915-s*.5,y,s,1,moon?'#dfeeff':'#fff0d9')
 }
 // One center stripe with true perspective spacing. Suppress tiny dashes at the horizon.
 if(u>.16&&fract((p+2)/9)<.56)B(x-s*.74,y,max(1,1.48*s),1,'#ffd367')
}
// Paint only on existing road frames. Leave the center, traffic and signs clear.
if(!selected.trainingCourse){
 const zone=snapshot?mapFor(selected):stage;
 const time=reduced()?0:T;
 g.save();g.globalAlpha=.78;
 for(let j=0;j<26;j++){
  const r=random(j,179),drift=fract(random(j,135)+time*(.095+r*.064));
  const x=Math.round((j%2?276:6)+random(j,61)*80+sin(time*1.6+j)*6);
  const y=Math.round((zone===2?1-drift:drift)*H);
  if(zone===0){
   B(x,y,4,2,j%3?'#e1ef69':'#65eeb3');B(x+(j%2?0:2),y+2,2,1,'#70c451')
  }else if(zone===1){
   B(x,y,1,6+r*7,j%3?'#88d9ff':'#de90ff');B(x-1,y+7,1,3,'#7bddff')
  }else{
   B(x,y,2,4,'#ff6b2b');B(x,y+1,2,2,'#ffe15c');B(x+1,y+5,1,2,'#fe803a')
  }
 }
 g.restore()
}
 }
 if(snapshot)return;
 if(finish!==null&&finish>hy+2){
  const [x,w]=path(finish),cols=min(24,2*max(3,Math.floor(w/3))),a=2*w/cols;
  for(let j=0;j<3;j++)for(let i=0;i<cols;i++)B(x-w+a*i,finish+j*rowPx,Math.ceil(a),rowPx,(i+j)%2?'#19162e':'#fff5d3')
 }
 if(stripe!==null)landingStripe(stripe);
 }
 g=road;g.drawImage(landscape,0,0);
 if(entropyRoad&&!quiet){
 // A restrained drift punctuated by the occasional tear in the late void.
 const qt=T*.13;
 for(let i=0;i<(era===8?9:34);i++){
  const d=i%2?1:-1;
  const f=fract(random(i,9)+qt*(.5+random(i,3))+cam*.006);
  const x=185+d*(37+random(i,2)*162)*(1+.24*f),y=hy+(H-hy)*f;
  if(abs(x-path(y)[0])<path(y)[1]+7)continue;
  const k=i%3===1?1:2;
  B(x,y,k,k+rnd(speed*4),era>=7?'#acb9c780':i%3===0?'#ffcb77':'#7afff8a0')
 }
 if(era===8&&!assist.flash&&!saveBattery&&fract(T*.38)<.042){
  const yy=rnd((.28+random(Math.floor(T*.38),372)*.21)*H);
  g.drawImage(landscape,0,yy,W,3,4,yy,W,3)
 }
}
 ridePreview(stripe);
 // After the truck moves, use the actual surge endpoint in the chase camera.
 const approach=sm((pull-.33)/.57);
 const chasing=approach>0&&!v.swallow&&!v.returning&&go<.99&&v.target>v.shown[1]&&!v.recoil;
 const stopY=chasing?rnd(frontY(min(bus,v.target/unit))):null;
 if(chasing)landingStripe(stopY,approach*cl((1-go)*6));

function dust(){
 for(let d of [-1,1])for(let k=0;k<48;k++){
  const a=fract(random(k,d)+(2.1+random(k,9))*T),v=(.2+.8*speed)*(1-pull*.89);
  let x=bx+d*bs*(26+a*(15+random(k,4)*40)*v);
  let y=by+bs*a*(10+random(k,7)*23*v);
  let w=rnd((2+4*random(k,1))*v*bs*(1-a*.46));
  if(w>0){g.globalAlpha=(1-a)*.56;oval(x,y,w,w,moon?'#e6ffff':'#ffe3aa');g.globalAlpha=1}
 }
}
dust();

const bob=sin(9*T)*.69+sin(T*24)*1.38*speed;
const dark='#15162a',rubber='#29243c',white='#fff6c4';
const [paint,hi,lo]=mount.coat;
const model=mount.id,neon=model==='Neon',grove=model==='Grove',solar=model==='Solar',blaze=model==='Blaze';
function car(){
 if(model!=='Bike'){
  oval(bx,by,rnd(48*bs),max(1,rnd(6*bs)),'#10102966');oval(bx,by,rnd(39*bs),max(1,rnd(5*bs)),'#121228')
 }
 g=vehicle;g.clearRect(0,0,96,rear.height);
 const X=48,Y=10;
 function b(x,y,w,h,col){B(x+X,y+Y,w,h,col)}
 const bike=model==='Bike',rocket=model==='Rocket',sleigh=model==='Sleigh',patrol=model==='Patrol',taxi=model==='Taxi';
 const freight=model==='Semi',width=freight?13:16;
 function windowCrew(y){
 if(crew.length>5){
   if(freight){crew.slice(0,4).forEach((a,i)=>g.drawImage(a,16+16*i,23,16,16));return}
   crew.forEach((a,i)=>g.drawImage(a,12+i*12,26,12,12));return;
 }
  crew.forEach((tile,i)=>g.drawImage(tile,X-Math.round(crew.length*width/2)+width*i,Y+y+rnd(sin(T*8+i*5)*(.55+.85*speed)),width,width))
 }
 function beacon(y){
  b(-28,y,56,9,dark);
  for(let dir of [-1,1]){
   const x=dir<0?-26:1,light=dir<0?'#ff344d':'#458aff';
   b(x,y+1,25,6,light);b(x+1,y+2,19,2,white);b(x+18,y+1,2,6,dark);
   if(sin(T*6)*dir>.2)glow(X+x+12,Y+y+4,12,light,.68)
  }
 }
 if(extraRides.has(model)){
  g.imageSmoothingEnabled=false;
  const base=sprites.get('extraRide')||crewTile('extraRide',fleetArtwork(model,mount.coat,[],true),96,74);
  const load=(bottom,maxSize=16)=>{
    const w=Math.min(maxSize,Math.floor(68/Math.max(1,crew.length)));
    crew.forEach((tile,i)=>g.drawImage(tile,48-Math.floor(crew.length*w/2)+w*i,bottom-w+rnd(sin(T*8+i*5)*(.52+.45*speed)),w,w))
  };
  if(model==='Chariot'){
   const trot=T*(6+speed*8),horseY=rnd(sin(trot)*1.3),chestnut='#d47331';
   // The horse gallops ahead of the passengers. Alternate the feet and plume.
   g.save();g.translate(48,horseY+1);
   for(let dir of [-1,1]){
    const foot=dir*9;
    B(foot-3,15,6,14+rnd(3*dir*sin(trot)),dark);B(foot-2,15,4,10+rnd(3*dir*sin(trot)),chestnut);
    B(foot-3,1,5,10,dark);B(foot-2,3,2,5,chestnut)
   }
   B(-9,5,18,16,dark);B(-7,7,14,12,chestnut);
   oval(0,20,16,8,dark);oval(0,20,14,6,chestnut);
   B(-10,11,20,4,'#c52943');B(-10,12,20,2,paint);
   B(-4,6,8,13,'#55213b');B(-1,2,4,17,'#7c3237');B(-2,1,5,9,'#f74b57');B(0,1,6,3,'#f74b57');
   for(let k=0;k<7;k++)B(-3+rnd(4*sin(k*.45+trot)),20+k,6,3,dark);
   g.restore()
  }
  g.drawImage(base,0,0);
  switch(model){
  case 'Parcel':load(33);break;
  case 'Ice':case 'Food':load(46);break;
  case 'Party':
   load(43);
   if(speed>.1){
    for(let k=0;k<10;k++)B(29+k*4,45+(k%3),3,1+rnd(4*(1+sin(T*17+k))),['#ff81cf','#75fadb','#799fff'][k%3]);
    glow(48,10,13,'#9e70ff',.5)
   }
   break;
  case 'Tank':load(31);
   if(speed>.1)for(let i=0;i<4;i++){const y=44+i*5+rnd((T*42)%5);B(6,y,15,1,'#757686');B(75,y,15,1,'#757686')}
   break;
  case 'Clown':load(33,15);break;
  case 'Chariot':load(42,15);break;
  case 'Mixer':{
    const shade='#d45627';
    for(let j=0;j<3;j++){
      const spin=T*speed*3+j*2.094;
      for(let i=0;i<13;i++){
       const angle=spin+i*.16,dx=rnd(cos(angle)*(i+6)),dy=rnd(sin(angle)*(i+6));
       B(46+dx,40+dy,5,5,paint)
      }
    }
    oval(48,42,11,11,dark);oval(48,42,9,9,shade);oval(48,42,7,7,'#4a2736');
    polygon(dark,40,42,56,42,62,68,34,68);polygon('#8499b3',42,44,54,44,59,66,37,66);
    polygon('#424864',44,45,52,45,55,64,41,64);B(38,65,20,2,hi);
    load(23);break
  }
  }
 }else if(bike){
  // One set of wheels per active card. The lead rider sits farther up the road.
  g.imageSmoothingEnabled=false;
  const bikes=crew.length||3;
  if(bikes>3){g.save();g.translate(48,57);g.scale(3/bikes,3/bikes);g.translate(-48,-57)}
  for(let i=0;i<bikes;i++){
   const x=48+(i-(bikes-1)/2)*(bikes===2?38:32);
   const bottom=bikes===3&&i===1?51:64;
   oval(x,bottom,15,3,'#10102966');oval(x,bottom,11,2,'#121228');
   const y=bottom-48+rnd(sin(T*8+i*5)*(.45+.7*speed));
   const pixel=(dx,dy,w,h,c)=>B(x+dx,y+dy,w,h,c);
   pixel(-6,31,12,16,dark);pixel(-5,44,10,4,dark);pixel(-4,35,8,11,'#515771');
   for(let k=0;k<3;k++)pixel(-4,36+k*4,8,2,rubber);
   pixel(-13,18,26,3,dark);
   for(const dir of [-1,1]){
    pixel(dir*12-1,14,2,6,dark);pixel(dir*12-3,12,6,5,dark);pixel(dir*12-2,13,4,2,hi);
    pixel(dir*9-3,25,6,11,dark);pixel(dir*9-2,27,4,7,lo);pixel(dir*9-2,27,4,3,paint);
    pixel(dir*9-3,35,6,6,'#aab4cb');pixel(dir*9-2,36,4,4,dark);pixel(dir*9-2,35,4,1,white);
    pixel(dir*10-2,23,4,3,'#ffac36')
   }
   pixel(-10,18,20,12,dark);pixel(-8,25,16,10,dark);pixel(-8,19,16,8,lo);
   pixel(-6,18,12,6,paint);pixel(-2,19,4,5,hi);
   if(crew[i])g.drawImage(crew[i],x-10,y,20,20);
   pixel(-10,25,20,3,paint);pixel(-8,25,16,1,hi);
   pixel(-6,29,12,4,'#ff2648');pixel(-4,29,8,2,'#ffe2af');
   pixel(-4,34,8,3,'#d1e2e5');pixel(-2,35,4,1,dark);
   glow(x,y+31,7,'#ff3829',.5+.3*speed)
  }
  if(bikes>3)g.restore();
 }else if(rocket){
  // Looking forward over the single engine bell. The swept fins sit behind the hull.
  const red='#ff454d',scarlet='#bc2041',ivory='#fff6fc',shade='#9076da';
  for(const dir of [-1,1]){
   g.save();g.translate(48,0);g.scale(dir,1);
   polygon(dark,10,23,31,28,43,45,44,59,37,59,15,49);
   polygon(lo,12,26,29,30,41,46,41,56,14,46);
   polygon(paint,14,28,28,31,39,45,16,39);
   polygon(red,32,36,41,46,41,56,36,54);
   B(38,45,2,6,'#ff9b81');
   g.restore()
  }
  // Tapered hull with a bright nose, a sunlit port side and a rounded tail.
  for(let y=0;y<51;y++){
   const a=y<19?2+rnd(14*Math.sin(y/21*1.46)):y<38?16+rnd((y-19)/5):20-rnd((y-38)/4);
   B(X-a,y,2*a,1,dark);
   if(y<2)continue;
   const nose=y<15,band=y===15||y===16;
   B(X-a+2,y,2*a-4,1,nose?scarlet:band?lo:shade);
   B(X-a+3,y,Math.floor(1.28*a),1,nose?red:band?shade:hi);
   B(X-a+5,y,Math.min(4,a-3),1,nose?'#ffada0':band?paint:ivory)
  }
  oval(48,43,18,7,lo);oval(48,42,17,6,paint);oval(48,42,13,4,ivory);
  oval(48,45,14,5,dark);
  for(let y=0;y<10;y++){
   const r=11+Math.floor(y/2);
   B(X-r,46+y,2*r,1,dark);B(X-r+2,46+y,2*r-4,1,'#554b88');
   B(X-r+4,46+y,4,1,shade);B(X+5,46+y,2,1,'#332853')
  }

  oval(X,56,17,7,dark);oval(X,56,15,5,paint);oval(X,56,13,4,'#582942');
  glow(X,61,19,'#ff6821',.65);
  const flare=13+rnd(2*sin(T*19)+3*speed);
  for(let k=0;k<flare;k++){
   const r=1+rnd(10*(1-k/flare)+sin(k*1.5+T*21)*.8);
   B(X-r,56+k,2*r,1,'#ff5c2e');
   if(r>2)B(X-r+2,56+k,2*r-4,1,'#ffbb30');
   if(r>5)B(X-r+4,56+k,2*r-8,1,'#fff7b2')
  }
  oval(X,56,11,3,'#ff8c21');oval(X,56,9,3,'#ffcf49');oval(X,56,6,2,'#fffde9');
  crew.forEach((tile,i)=>{
   const x=X+(i-(crew.length-1)/2)*(crew.length>5?14:18);
   const y=16+rnd(abs(x-X)*.32);
   oval(x,y+15,9,3,'#21183888');
   g.drawImage(tile,x-8,y+rnd(sin(T*8+i*2)*(.65+.7*speed)),16,16);
   for(const side of [-1,1]){
    B(x+side*4-2,y+13,5,4,dark);B(x+side*4-1,y+14,3,2,white)
   }
  })
 }else if(model==='Monster'){
  const metal='#a5b5d1',trim='#a13dd4';
  // Rear axle and suspension sit behind the raised bed.
  B(17,54,62,5,dark);B(24,55,48,1,metal);B(41,51,14,11,dark);B(44,53,8,6,rubber);
  for(const dir of [-1,1]){
   const left=dir<0,tx=left?1:71;
   for(let i=0;i<14;i++){
    B(45+dir*(7+i),54-i,6,3,trim);
    B(45+dir*(18+(i>>2)),42+i,6,1,i%3?metal:paint)
   }
   B(tx+2,29,20,37,dark);B(tx,32,24,31,dark);B(tx+3,32,18,31,rubber);
   for(let j=0;j<5;j++){
    const y=31+7*j+rnd(speed*2*sin(T*30));
    for(let i=0;i<4;i++){
     B(tx+1+i*3,y+i,3,4,i===0?'#59607a':'#41425b');
     B(tx+20-i*3,y+i,3,4,i===0?'#59607a':'#41425b')
    }
   }
   const pipe=45+dir*36;
   B(pipe-1,10,8,20,dark);B(pipe,11,6,15,metal);B(pipe+1,11,2,15,white);B(pipe,11,6,3,rubber)
  }
  B(19,8,58,17,dark);B(21,10,54,12,lo);B(24,11,48,9,'#243556');B(24,11,48,2,'#547998');
  B(12,19,72,14,dark);B(15,21,66,11,lo);
  windowCrew(-8);
  B(11,16,74,5,dark);B(13,17,70,2,hi);
  B(13,20,70,22,dark);B(15,21,66,16,paint);B(16,22,64,2,hi);
  B(22,34,52,4,lo);B(17,39,62,3,metal);B(21,39,54,1,white);
  for(const dir of [-1,1]){
   const lamp=43+dir*28;
   B(lamp,23,10,14,dark);B(lamp+2,24,6,11,'#fd263a');B(lamp+2,26,6,2,'#ffaf64');B(lamp+2,31,6,2,white);
   for(let i=0;i<8;i++){
    B(45+dir*(i+4),32-i,6,2,trim);B(45+dir*(i+12),32-i,6,2,trim)
   }
   B(45+dir*16,38,6,7,dark);B(46+dir*16,39,4,3,metal)
  }
  B(43,25,10,4,dark);B(45,26,6,1,white);B(42,36,12,6,dark);B(44,37,8,4,white);

 }else if(model==='Limo'){
  const black='#0e1020',chrome='#727997';
  // A long tapered roof and two panes of smoked glass behind the passengers.
  windowCrew(-9);
  for(let j=0;j<31;j++){
   const half=27+Math.floor(j*.43),y=j+4;
   b(-half,y,2*half,1,black);
   b(2-half,y,1,1,chrome);b(half-3,y,1,1,chrome);
   if(j<2||j===12||j===26)b(3-half,y,2*half-6,1,j===0?paint:'#484765');
   if((j>=4&&j<10)||(j>=15&&j<26)){
    b(6-half,y,2*half-12,1,j===4||j===15?'#718ead':'#223551');
    b(3-j,y,8,1,'#485d7f');b(14-j,y,3,1,'#485d7f')
   }
  }
  b(-40,34,80,18,black);b(-38,34,76,2,chrome);b(-38,34,76,1,hi);b(-37,36,74,1,paint);
  b(-9,28,18,2,'#ff4c58');b(-6,28,12,1,'#ffb893');
  for(const d of [-1,1]){
   const x=d*30-7;
   b(x,49,14,8,dark);b(x+2,51,9,4,rubber);
   b(d*34-5,11,10,6,black);b(d*34-4,12,8,2,chrome);
   b(x,35,14,10,'#832441');b(x,35,14,4,'#ff3452');b(x+1,36,11,1,'#fff9cc');
   b(x,41,14,3,'#ff5d39');b(x+1,41,11,1,white);b(x+6,35,2,10,black);
   glow(X+x+7,Y+39,10,'#ff4032',.45);
   b(d*17-5,50,10,4,chrome);b(d*17-4,51,8,2,black)
  }
  b(-38,46,76,3,chrome);b(-38,46,76,1,paint);
  b(-16,39,32,1,paint);b(-2,36,4,8,paint);b(-6,38,12,2,hi);b(-4,40,8,2,paint);
  b(-5,42,3,2,paint);b(2,42,3,2,paint);b(-1,35,2,3,hi);
 }else if(sleigh){
  // Keep the runners at the usual road anchor. The selected animals gallop ahead.
  const trim='#ffc648',red='#f13246',shine='#fff7ce',wine='#991c38';
  const santa=crewTile('santa',santaPixels,20,21),antlers=crewTile('antlers',antlerPixels,18,7);
  const stride=T*(7+speed*8);
  for(let i=0;i<crew.length;i++){
   const x=48+(i-(crew.length-1)/2)*(crew.length>4?15:22),y=rnd(2+sin(stride+i*3)*1.3+abs(x-48)/11);
   // Each line runs from the animal's harness to Santa's mittens.
   const hand=x<48?35:60;
   line(x-1,y+22,hand-1,49,dark,3);line(x,y+23,hand,50,trim);
   for(let d of [-1,1]){
    const hoof=rnd(sin(stride+i*3)*d*2);
    B(x+4*d-2,y+23,4,6+hoof,dark);B(x+4*d-1,y+23,2,4+hoof,'#e6944a')
   }
   B(x-6,y+17,12,9,dark);B(x-5,y+20,10,5,'#ab542b');B(x-3,y+21,6,4,white);
   g.drawImage(antlers,x-9,y);g.drawImage(crew[i],x-8,y+6);
   B(x-6,y+20,12,2,red);B(x-2,y+21,4,3,trim);B(x-1,y+21,2,1,shine)
  }
  g.save();g.translate(0,6);
  for(const d of [-1,1]){
   const x=48+d*23;
   B(x-3,51,6,14,dark);B(x-1,52,3,12,trim);
   B(x-9,60,18,6,dark);B(x-7,61,14,3,trim);B(x-6,61,12,1,shine);
   B(x-7,35,14,14,dark);B(x-6,36,12,12,d<0?'#0baa79':'#4f76eb');
   B(x-2,36,4,11,trim);B(x-6,39,12,3,trim);B(x-1,37,1,9,shine);
   B(x-4,33,3,3,red);B(x+1,33,3,3,red)
  }
  g.drawImage(santa,38,26);
  B(14,44,68,8,dark);B(17,50,62,6,dark);B(21,56,54,3,dark);
  B(16,46,64,5,red);B(19,50,58,5,wine);B(22,55,52,2,red);
  B(15,45,66,3,trim);B(18,45,60,1,shine);B(24,56,48,1,trim);
  for(const d of [-1,1]){
   B(47+d*22,48,3,8,red);B(47+d*22,49,3,3,trim);B(48+d*22,49,1,1,shine);
   if(sin(T*4+d*2)>.3)spark(48+33*d,43,shine)
  }
  oval(48,51,8,8,dark);oval(48,51,7,7,'#026854');oval(48,51,5,5,'#18ba78');oval(48,51,3,3,wine);
  B(43,44,4,4,red);B(49,44,4,4,red);B(47,45,2,3,trim);B(43,52,2,2,trim);B(51,51,2,2,trim);
  g.restore();
 }else{
 for(let d of [-1,1]){
  const x=d*26-6;
  b(x,40,13,17,dark);b(x+2,47,3,8,rubber);b(x+8,47,3,8,rubber);
  b(33*d-7,12,14,3,dark);b(40*d-3,10,7,12,dark);b(40*d-2,11,5,3,'#59637c')
 }
 b(-36,5,72,42,dark);b(-33,2,66,47,dark);b(-29,0,58,4,dark);
 b(-34,6,68,39,lo);b(-32,4,64,39,paint);b(-28,2,56,4,hi);b(-26,2,52,2,white);
 b(-32,5,64,5,paint);b(-31,6,62,3,lo);
 for(let xx of [-28,-22,22,28]){b(xx-2,5,5,5,dark);b(xx-1,6,3,3,abs(xx)===28?'#ff4331':'#ff9c23');b(xx-1,6,2,1,'#fff6b0')}
 b(-15,6,30,3,'#382231');b(-12,7,24,1,paint);
 b(-34,11,68,20,dark);b(-32,12,64,17,'#194061');b(-32,12,64,8,'#3983a2');b(-32,12,64,2,'#93eaf0');
 if(neon||grove){
  g.clearRect(9,10,78,12);
  b(-35,11,70,2,dark);
  if(grove){b(-37,1,74,6,dark);b(-35,2,70,3,hi);for(let x of [-34,31])b(x,5,3,12,dark)}
 }
 windowCrew(freight?15:13);
 if(crew.length===4)b(-1,12,2,18,dark);
 b(-34,31,68,2,hi);b(-34,34,68,2,dark);b(-34,36,68,7,paint);b(-34,42,68,1,lo);
 b(-36,43,72,6,dark);b(-34,44,68,3,'#748192');b(-33,44,66,1,'#f8e6bf');
 for(let d of [-1,1]){
  let x=d*28-4;
  b(x-1,33,10,10,dark);b(x,34,8,5,'#ba202d');b(x+1,34,6,4,'#ff5238');b(x+1,34,5,2,'#fff8ab');b(x,40,8,2,'#ff7b25');
  glow(X+x+4,Y+37,11,'#ff4023',.7);b(d*21-1,39,2,2,hi)
 }
 if(grove){
  for(let d of [-1,1]){b(35*d-5,37,11,20,dark);for(let h=38;h<55;h+=4)b(35*d-4,h,9,2,'#384152')}
  oval(48,44,9,9,dark);oval(48,44,6,6,'#7b908a');oval(48,44,3,3,dark)
 }else if(neon){
  for(let d of [-1,1]){b(30*d-6,31,14,25,dark);b(30*d,35,3,19,hi)}
  b(-43,29,86,7,dark);b(-41,30,82,3,paint);b(-41,33,82,1,'#ff48c7');
  ['#ff4274','#ffb12b','#4ef78e','#4dbbff'].forEach((col,i)=>line(32+i*9,49,39+i*9,41,col,4))
 }else if(solar){
  b(-36,-2,72,6,dark);b(-34,0,68,3,'#bfd9ff');
  for(let i=0;i<5;i++){b(-24+i*10,-6,9,5,'#9e4f0e');b(-23+i*10,-6,7,3,'#ffe45e')}
  b(-23,30,46,13,'#586489');b(-21,31,42,10,'#bccdee');oval(48,46,7,7,dark);oval(48,46,5,5,'#ffca35');b(-1,33,2,6,'#804913')
 }else if(blaze){
  b(-31,-7,62,9,dark);for(let d of [-1,1]){b(d*22-7,-5,14,5,d>0?'#fe342d':'#389eff');b(d*22-6,-4,10,2,white)}
  for(let x of [-8,6])b(x,-5,3,15,'#c8dbec');
  for(let h=-5;h<=7;h+=4)b(-6,h,13,2,'#8699b7');
  for(let i=0;i<7;i++)line(29+i*6,41,35+i*6,48,'#fff8bd',3)
 }
 if(taxi||patrol){
  g.clearRect(9,0,78,19);
  b(-32,7,64,5,dark);b(-29,8,58,3,patrol?hi:paint);
  if(taxi){
   b(-15,-3,30,12,dark);b(-13,-2,26,9,hi);
   for(let x of [-10,-4,2,8])b(x,0,3,5,dark);
   b(-23,33,46,9,paint);for(let j=0;j<11;j++)b(j*4-22,33+4*(j%2),4,4,dark)
  }else{
   beacon(0);b(-22,32,44,10,hi);b(-22,35,44,4,lo);oval(X,Y+37,5,5,'#ffca50')
  }
 }else if(model==='Medic'){
  beacon(-6);b(-32,30,64,3,lo);b(-15,29,30,16,paint);
  b(-3,29,6,15,lo);b(-9,34,18,5,lo)
 }else if(model==='Trash'){
  b(-36,0,72,10,dark);b(-33,1,66,6,lo);b(-28,1,56,2,hi);
  b(-21,30,42,14,dark);b(-20,31,40,8,lo);
  for(let i=0;i<6;i++)b(-20+i*7,38,4,5,'#feb935');
  for(let d of [-1,1]){b(d*33-3,10,6,35,rubber);b(d*33-2,13,4,23,'#93a59e')}
 }else if(model==='Tow'){
  for(let d of [-1,1]){
   b(d*22-6,-4,12,6,'#ff9918');b(d*22-5,-3,10,2,white);
   for(let j=0;j<20;j++)b(d*(4+j)-2,j-6,5,3,'#ffd654')
  }
  b(-2,-4,4,37,dark);b(-1,-2,2,34,'#b0ceea');b(-4,30,8,6,'#ffbf32');b(1,34,4,8,'#ffaa30');b(-6,40,10,3,hi);b(-7,36,3,6,hi)
 }else if(freight){
  b(-36,-8,72,17,dark);b(-34,-6,68,14,'#b1bbca');b(-32,-5,64,4,'#e8e7d9');
  for(let j=0;j<7;j++)b(-31+j*10,3,4,3,'#ffbd49');
  for(let d of [-1,1]){b(d*36-4,35,9,21,dark);b(d*36-2,42,4,11,rubber);b(d*38-2,-6,5,17,'#8595aa')}
  b(-23,30,46,12,lo);for(let k=0;k<5;k++)b(-21+k*9,36,5,3,hi)
 }
 if(model==='Scout'||solar||blaze)for(let i=0;i<4;i++){if(sin(18*T+i*3)>.15)glow(-28+Math.floor(i/2)*50+i%2*6+X,Y+7,8,'#ff6023',.85)}
 
 if(freight&&crew.length>5){
 const n=crew.length-4,roof=48-n*8;
 B(roof-3,14,n*16+6,6,'#17192c');B(roof-1,15,n*16+2,2,'#ffb744');
 crew.slice(4).forEach((a,i)=>g.drawImage(a,roof+i*16,0,16,16));
 }
 if(surge>0||speed>.1)for(let d of [-1,1])glow(X+d*28,Y+37,16,'#ff3d24',.78*max(surge,speed));
 }
 g=road;
 const w=bs*96;
 // The idle bounce is a fraction of the vehicle's own height. Keep the
 // layout box still so other HUD elements don't need to be laid out again.
 const box='left:'+bx/W*100+'%;top:'+by/H*100+'%;width:'+w/W*100+'%;height:'+w*rear.height/96/H*100+'%';
 if(box!==rideBox){ride.style.cssText=box;rideBox=box}
 ride.style.translate='0 '+(bob/rear.height*100)+'%';
}
car();
const storming=pull,rush=surge,wave=wall+min(11,7*pull)-(v.swallow||0)*H*.75;

if(entropyRoad){
 // A serrated frontier of pixels being erased, above a band of absolute black.
 const q=quiet?0:T,crest=wave-3-5*rush;
 const step=saveBattery?5:4;
 const bound=(x)=>{
  const j=Math.floor(x/step),side=abs(x-185)/185;
  return rnd(crest-side*side*17-(random(j,7)*7+random(j>>2,19)*6)*(1+.52*rush)+sin(q*3+j*.47)*2+sin(q*1.8+j*.13)*2)
 };
 for(let i=0;i<W;i+=step){
  const y=bound(i),v=random(i,99);
  B(i,y-10,step,16,'#6616ba38');B(i,y-4,step,8,'#9d69ff88');
  B(i,y,step,H-y+50,'#020209');
  B(i,y,step,2,v<.7?'#eefffc':'#7afff8');
  B(i,y+2,step,2,v<.4?'#6a64ed':'#35cfde');
  B(i,y+4,step,3+v*8,'#522c97');
  if(v<.75)B(i,y+5+v*5,step,2+v*8,'#241550');
  const t=fract(random(i,28)+q*(.35+v*.25));
  if(v<.65){
   B(i,y+6,step,max(1,(25+v*64)*(1.3-t)*(.5+rush)),'#190f35');
   B(i,y+6,step,max(1,(9+v*41)*(1-t)*(.7+rush)),'#37216c');
   if(t<.32)B(i,y+6+(1-t)*40,step,2,'#7242c3')
  }
 }
 // Pinpricks of light stretch downward into the consuming edge, then cut out.
 for(let j=0;j<(saveBattery?20:36);j++){
  const x=random(j,272)*W,t=fract(random(j,271)+q*(.46+.45*random(j,221)));
  const y=bound(x)+t*(28+random(j,201)*67+min(62,(H-wave)*.24));
  B(x,y,1+(j%2),1+rnd(rush*t*8),t>.61?'#38225c':t>.25?'#8653d4':j%2?'#7afff8':'#ffcb77')
 }
 for(let j=0;j<(saveBattery?50:92);j++){
  const x=random(j,888)*W,t=fract(random(j,92)+q*(.58+.61*random(j,80)));
  const d=abs(x-185)/185;
  const height=23+15*d+12*storming+17*rush;
  const y=bound(x)+t*height-height*.65;
  const size=1+rnd(3.8*(1-t));
  if(t<.65&&y<by+1&&abs(x-bx)<46*bs)continue;
  B(x,y,size,size,t>.74?'#49249c':j%7===0?'#ffcb77':j%3===0?'#7afff8':j%2?'#9562ff':'#120b29')
 }
}else if(wildfire){ B(0,wave+47,W,H,"#391335");
 const stride=saveBattery?2:1;
 for(let i=0;i<W;i+=stride){
 const e=abs(i-185)/185;
 const out=e*e,off=wave-15*out-2.4*sin(i*.105-T*5)-2.5*cos(i*.21+T*3)-1.8*sin(i*.47-T*6);
 const u=off-7*storming-4*rush;
 let peak=0;
 for(let j=Math.floor(i/17)-2;j<Math.floor(i/17)+3;j++){
  const h=(7+random(j,1)*14)*(e+.35+storming*.48+rush*.49)*(.62+.38*sin(T*9+j*11)),x=j*17+4*sin(7*T+j*.6)+sin(i*.16+T*6)*1.65; 
  peak=max(peak,h*(1-abs(i-x)/max(5,h*.72)))
 }
 const q=u-peak;
 B(i,q-8,stride,100,'#ff51302d');B(i,q-4,stride,100,'#ffc2477b');
 B(i,q-1,stride,100,'#fd652c');B(i,q,stride,110,'#ffdf4a');B(i,q+1,stride,1,'#fffabd');
 B(i,q+3+sin(i*.32+T*8),stride,105,'#ff9619');B(i,q+6+1.6*cos(i*.34+T*11),stride,108,'#ff4918');
 B(i,u+8-peak*.7+3*sin(i*.15-T*6),stride,110,'#e02328');B(i,u+13-peak*.4+3*sin(i*.14+T*7),stride,110,'#a71937');
 B(i,u+21-peak*.6+3*sin(i*.22-T*5),stride,108,'#6e1734');
 B(i,u+31+sin(i*.1+T*4)*8,stride,100,'#3e1431');
 }
 for(let j=0;j<24;j++){
  const a=fract(random(j)+T*.74),x=random(j,1)*375;
  const y=wave+35-33*a-20*((x-185)/185)**2;
  glow(x,y,20,'#ff7222',.58*(1-a))
 }
 for(let i=0;i<160;i++){
  const a=fract(random(i)+T*(.91+random(i,2))),x=random(i,3)*W+sin(a*6.28+i)*5;
  const y=wave+10-a*(18+random(i,5)*(24+42*storming))-18*((x-185)/185)**2;
  if(abs(x-bx)<bs*38&&y<by+6)continue;
  g.globalAlpha=(1-a)*.89;B(x,y,1+random(i,9),1+random(i,1)*(2+rush*6),i%3?'#ffe274':'#ff8042');g.globalAlpha=1;
  if(i%7===2)glow(x,y,5,'#ff5519',.74*(1-a))
 }
}else if(blizzard){ B(0,wave+49,W,H,"#203869");
 for(let j=0;j<5;j++){
  for(let k=-2;k<36;k++){
   let x=k*12+6*sin(T*3+k*13+j),q=abs(x-185)/185;
   const h=6+random(k,j)*7;
   const y=wave-16*q*q+6*j+2*sin(k*3+T*6+j*3)-5*rush+(1-q)*5;
   const col=['#fdffff','#abedff','#64bcf7','#427bd5','#284b98'][j];
   oval(x,y,14,rnd(h),col);B(x-14,y,28,107,col)
  }
 }
 for(let j=0;j<4;j++){
  for(let k=-2;k<19;k++){
   let x=k*23+11*sin(T*2+k*13+j*7)+j*4,q=abs(x-185)/185;
   const h=5+random(k,j)*10;
   const y=wave-16*q*q+33+8*j+5*sin(k*3+T*4+j*3)-4*rush+(1-q)*5;
   const col=['#487ccc','#3260b1','#234b99','#1d3676'][j];
   oval(x,y,19,rnd(h),col);B(x-17,y,34,86,col)
  }
 }
 for(let i=0;i<270;i++){
  const a=fract(random(i,8)+T*(.65+random(i,7)*.94)),v=random(i,0),x=fract(random(i,3)-T*.15)*400-15;
  const y=wave+35-a*(28+(30+76*storming)*v)-15*((x-185)/185)**2;
  if(abs(x-bx)<bs*38&&y<by+6)continue;
  g.globalAlpha=.86*(1-a*.57);
  line(x,y,x+(2+rush*8)*v,y+v*(1+rush*7),i%3?'#feffff':'#99e2ff',1+(i%7===0?1:0));g.globalAlpha=1
 }
 for(let i=0;i<105;i++){
  let x=fract(random(i,37)-T*(.038+random(i)*.18))*W,y=fract(random(i,16)+T*(.27+random(i)*.31))*H;
  if(abs(x-bx)<bs*38&&y<by&&y>by-54*bs)continue;
  if(i%13===0)spark(x,y,'#d4eeff');else B(x,y,1+random(i),1,'#d4eeffb4')
 }
}
if(moon&&!blizzard)for(let k=0;k<55;k++)B(fract(random(k,7)-T*.05)*W,fract(random(k,9)+T*.31)*H,1.4,1,'#f0ffffbc');

// The high-DPI overlay is empty between moves. Clear it once on return.
if(labelsDirty)c.clearRect(0,0,W,H);
labelsDirty=false;
function board(x,y,w,h,bkg,edge){round(x-1,y-1,w+2,h+4,3,'#0e142b');round(x,y,w,h,2.7,bkg,edge,1.35);flat(x+2,y+1,w-4,1,'#ffffff22')}
function chevrons(x,y){
 c.fillStyle=lightColor;c.strokeStyle='#0c1332';c.lineWidth=1;
 for(let j=0;j<2;j++){
 let a=x-j*7;c.beginPath();c.moveTo(a,y-6);c.lineTo(a-6,y);c.lineTo(a,y+6);c.lineTo(a+4,y+6);c.lineTo(a-2,y);c.lineTo(a+4,y-6);c.closePath();c.stroke();c.fill()
 }}

const resting=phase==='play'&&!v.tracking;
if(v.badgeHeight!==H){
 v.gap.style.top=(base+min(24,max(3,(H-base-38)*.19)))/H*100+'%';
 v.badgeHeight=H
}
const moving=ms-v.launched<standardMs(1280);
const launch=cl((ms-v.launched)/standardMs(1050));

const signs=v.leftBehind&&!v.returning?1-sm((ms-v.launched)/standardMs(330)):1-sm(pull*2.8);
const show=quiet?Number(resting):resting?sm((ms-v.entered)/standardMs(300)):signs;

// Both shoulder signs share one plane. Keep posts on the verge, even at a bend.
const course=scene.parentElement,away=show<.015||!!v.swallow;
course.classList.toggle('boardAway',away);
if(!away){
 const height=Math.max(28,hy+magnitude*.315,H<134?H*.524:0),offset=rnd((1-show)*130);
 const place=[rnd(height),offset,H].join('/');
 if(v.boardPlace!==place){
  course.style.setProperty('--signY',rnd(height)/H*100+'%');
  course.style.setProperty('--signOffset',offset*v.width/W+'px');
  course.style.setProperty('--signDrop',(1-show)*12+'px');
  v.boardPlace=place
 }
}
// During the chase the truck has already moved. Show the remaining gap
// rather than two absolute course positions.
if(approach>0&&!v.swallow){
 labelsDirty=true;
 c.save();c.globalAlpha=approach;
 const jy=min(H-15,max(17,wall-12)),ox=5-45*(1-approach);
 board(ox,jy-10,96,21,'#132039',orange);icon(ox+2,jy-9,21,18);
 const remaining=max(0,Math.ceil(v.shown[0]-v.shown[1]));
 type(remaining?remaining+' m away':'Contact!',ox+59,jy,'#fff5cf',11);
 if(chasing){
  const z=stopY-5,nx=277;
  c.globalAlpha=approach*cl((1-go)*6);
  const [x,w]=path(stopY);
  for(let j=x+w+10;j<nx-16;j+=6)flat(j,z+4,3,1.5,lightColor);
  const endGap=rnd(v.shown[0]-v.target);
  board(nx,z-6,89,21,'#132039',orange);
  type(endGap>0?'Ends '+endGap+' m back':v.outcome==='shield'||v.outcome==='spare'?'Saved':'Catch!',nx+44,z+5,'#fff5cf',endGap>999?9:10);
  chevrons(nx-9,z+4)
 }
 c.restore()
}
if(moving&&v.delta&&!pull){
 labelsDirty=true;
 c.save();c.globalAlpha=cl((standardMs(1280)-(ms-v.launched))/standardMs(240));
 const y=by-66*bs-10*launch;
 board(bx-34,y-10,68,18,'#352137','#ffdc59');
 if(v.delta>0)word('+'+v.delta+' M',bx,y-6,min(60,29+String(v.delta).length*6),10,'#fff0a6');
 else type(v.delta+' m',bx,y,'#ffbabb',12);
 c.restore()
}
const front=v.front;
if(front.firstChild){
 front.hidden=wall>H+12||!!v.swallow;
 front.style.top=(wall-5)/H*100+'%';
 front.style.left=(3+pull*27)+'%';
}
}
if(snapshot){H=snapshot.height;draw(0,true);return}
return {resize,draw,passengers,world,sky,verge,customWall:entropyRoad||wildfire||blizzard}
}


let cameraFrame=0,trackView;
