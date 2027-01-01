function startWall(){
 const v=trackView,n=room.build.hazard,canvas=$('#wall'),color=threats[n][1];
 let ctx=canvas.getContext('2d');
 if(v.view.customWall)ctx.clearRect(0,0,canvas.width,canvas.height);
 const kind=v.kind=weatherKind(n);
 const mob=kind==='stampers'?Array.from({length:4},(_,i)=>{
  const tile=document.createElement('canvas');tile.width=44;tile.height=32;
  const pen=tile.getContext('2d');
  greasePixels((x,y,w,h,c)=>{pen.fillStyle=c;pen.fillRect(x,y,w,h)},i);
  return tile
 }):null;
 const flame=['ember','meteor'].includes(kind),water=kind==='spray',space=['void','beam','pixel'].includes(kind),wind=['twister','mist','sand'].includes(kind);
 const palette=kind==='sludge'?['#522237','#9c4927','#dd8b3c','#ffe069','#fff9bd']:kind==='stampers'?['#312344','#a5355f','#ff8293','#ffd650','#fff0c9']:flame?['#911344','#ef3038','#ff892c','#ffe568','#fffbd2']:water&&n!==27&&kind!=='bubbles'&&color!=='#bbff54'?['#182174','#1759ad','#1694da','#66e1ff','#ebffff']:['#231945',color+'88',color,color,'#ffffee'];
 const [deep,mid,lit,tip,white]=palette;
 const {sin,cos,round,abs,max,min,PI}=Math;
 const hash=q=>{let x=sin(q*95.327)*16591.39;return x-Math.floor(x)};
 const dot=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))};
 function orb(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(round(x),round(y),r,0,2*PI);ctx.fill()}
 function bolt(x,y,end,k){
  for(let j=0;j<15;j++){
   const u=x+(hash(k+j)-.5)*15,h=(end-y)/(15-j);
   for(let p=0;p<7;p++){const a=x+(u-x)*p/7,b=y+h*p/7;dot(a-1,b,4,3,color);dot(a,b,2,2,white)}
   x=u;y+=h
  }
 }
 // Solid fronts use anchored facets. Only loose debris moves between surges.
 const rubble=kind==='stone'||kind==='snow',ice=kind==='snow';
 function poly(points,c){
  ctx.fillStyle=c;ctx.beginPath();
  for(let j=0;j<points.length;j+=2)ctx.lineTo(round(points[j]),round(points[j+1]));
  ctx.closePath();ctx.fill()
 }
 const rock=ice?['#1b325e','#265996','#439cce','#93e4ff','#ffffff']:['#211c32','#4c3440','#855046','#c17b56','#ffce89'];
 function shard(x,y,w,h,k,dark){
  const [edge,lo,mid,high,shine]=rock;
  const peak=x+w*(.18+.55*hash(k+23)),top=y-h,heel=x+w*.63,shoulder=top+h*(.22+hash(k+3)*.26);
  poly([x-1,y,x+1,shoulder,peak-1,top-1,peak+2,top-1,x+w,top+h*.38,x+w+1,y-2,heel,y+2],edge);
  poly([x,y-2,x+2,shoulder,peak,top,x+w-1,top+h*.42,x+w-1,y-3,heel,y],lo);
  poly([x,y-2,x+2,shoulder,peak,top,heel,y-3],dark?lo:mid);
  poly([x+2,shoulder,peak,top,x+w-1,top+h*.42,heel,top+h*.48],dark?mid:high);
  poly([x+2,shoulder,peak,top,peak+1,top+2,heel,top+h*.48],dark?mid:shine);
  if(w>12){poly([heel,y,heel-3,top+h*.68,heel+1,top+h*.52,heel-1,top+h*.73,heel+3,y-2],edge)}
 }
 function stones(y,w,h,t,burst){
  dot(0,y+4,w,h,rock[0]);
  for(let d=34;d<h-y+18;d+=11)for(let j=0;j<15;j++){
   const k=d+j;shard(j*15-9+hash(k)*7,y+d,18+hash(k+13)*6,13+hash(k+6)*11,k,true)
  }
  for(let j=0;j<15;j++){
   const x=j*15-10,v=hash(j+8);
   shard(x,y+11,18+v*8,(ice?18:11)+hash(j+29)*13+burst*v*9,j,false)
  }
  for(let j=0;j<20;j++)shard(j*11-8,y+18,13+hash(j)*9,10+hash(j+7)*13,j+82,j%3===0);
  for(let j=0;j<22;j++)shard(j*10-5,y+26,11+hash(j+20)*9,9+hash(j*27)*11,j+38,true);
  for(let j=0;j<19;j++){
   const q=(hash(j+17)+t*(.38+hash(j)*.54))%1;
   const x=hash(j+34)*w+q*6,cy=y-3-4*q*(1-q)*(4+hash(j)*11+burst*20);
   if(j%3===0)shard(x,cy,3+hash(j)*4,4+hash(j+21)*4,j,false);
   else{ctx.globalAlpha=.65*(1-q);dot(x,cy-q*10,2+q*5,1+q*2,rock[4]);ctx.globalAlpha=1}
  }
 }
 function fringe(y,t,burst,w,h){
  if(kind==='sludge'||kind==='stampers'){
   const sludge=kind==='sludge';
   dot(0,y,w,h,sludge?'#532633':'#312344');
   if(sludge){
    // Brown surge with lumpy foam, splashes, bubbles and curling piles.
    for(let l=0;l<3;l++)for(let j=-1;j<16;j++){
     const x=j*15+sin(t*2+j)*4+l*6,cy=y+l*8+sin(t*4+j*3+l)*3;
     orb(x,cy,10,['#e08b3c','#a8542c','#713124'][l]);
     orb(x,cy+2,9,['#a8542c','#713124','#532633'][l])
    }
    for(let j=0;j<7;j++){
     const x=8+30*j+sin(t*2+j)*3,b=y+3-abs(sin(j+t*3))*(4+burst*6);
     for(let i=0;i<3;i++){
      const len=9-i*2,xx=x-len+(i===1?-2:i),cy=b-i*4;
      dot(xx,cy-2,len*2,7,'#422036');dot(xx-1,cy,len*2+2,3,'#422036');
      dot(xx+1,cy-1,len*2-2,5,'#8e4325');dot(xx+2,cy-1,len+1,1,'#ffb757')
     }
     dot(x+2,b-12,3,3,'#562130');dot(x,b-13,4,2,'#ab5723');
     for(const d of [-1,1]){dot(x+d*3-1,b-5,3,3,'#fff6c8');dot(x+d*3,b-4,2,2,'#231633')}
     dot(x-1,b,3,1,'#372033')
    }
    for(let j=0;j<24;j++){
     const q=(hash(j)+t*.8)%1,x=hash(j+23)*w,cy=y+7-4*q*(1-q)*(10+hash(j+2)*17);
     orb(x,cy,1+j%3,j%3?'#c26026':'#ffc85e')
    }
   }else{
    // A staggered tide of smaller, heaving figures. Cache their pixel art once per race.
    ctx.imageSmoothingEnabled=false;
    for(let row=0;row<min(10,Math.ceil((h-y+20)/12));row++)for(let j=-1;j<10;j++){
     const k=j+row*11+10,a=t*(6+burst*3)+k*2.27;
     const x=round(j*23+row%2*12+sin(k*3+t*2)*3),z=round(y+row*12-14-abs(sin(a))*3);
     const stretch=round(sin(a*2));
     ctx.drawImage(mob[k%4],x,z+stretch,26,19-stretch);
     if(k%3===0)dot(x+17,z+12+(a*4%7),1,2,'#ceff55');
    }
   }
   return
  }
  // Keep the front at the measured chase position, including during camera pans.
  dot(0,y,w,h,deep);
  for(let j=0;j<27;j++){
   const x=j*8-5,dy=hash(j)*6;
   dot(x,y-dy,9,dy+10,mid);dot(x,y-dy,8,1,color)
  }

  if(newThreatIcons[n]&&v.view.verge){
   ctx.imageSmoothingEnabled=false;
   for(let j=0;j<10;j++){
    const x=j*21-5+sin(t*2+j)*2,z=y-15-hash(j)*6-abs(sin(t*3+j))*5-burst*(6+j%3*4);
    ctx.drawImage(v.view.verge[0],round(x),round(z),19,23)
   }
   return
  }

  if(kind==='forest'){
   for(let j=0;j<16;j++){
    const x=j*14-4,z=y-8-hash(j)*13-burst*8;
    dot(x,z,3,y-z+6,'#392637');
    for(let k=0;k<4;k++){const a=x+sin(t*2+j)*k;poly([a,z+k*3-4,x-4-k,z+k*3+5,x+6+k,z+k*3+5],k?'#125541':color);dot(x-2-k,z+k*3+3,3,1,'#6cc252')}
    if(j%3===1){dot(x-2,y-5,2,2,'#ffd460');dot(x+3,y-5,2,2,'#ffd460')}
   }
  }else if(kind==='banners'||kind==='circus'){
   for(let j=0;j<10;j++){
    const x=j*22+1,z=y-16-hash(j)*8-burst*5;
    dot(x,z-1,2,y-z+8,'#302239');dot(x,z-2,2,2,'#ffe696');
    for(let k=0;k<16;k++){
     const b=z+sin(k*.39-t*5)*1.6;
     dot(x+2+k,b,1,kind==='circus'?14-abs(8-k)*1.45:11,k%5<2?'#912343':color);
     if(kind==='banners'&&abs(k-8)<4)dot(x+2+k,b+4+abs(k-8)*.63,1,2,cream)
    }
   }
  }else if(kind==='coin'){
   for(let j=0;j<26;j++){
    const x=j*8,z=y-4-hash(j+3)*9;
    for(let k=0;k<4;k++){dot(x,z+k*4,9,4,'#74313c');dot(x,z+k*4,8,3,'#ffa832');dot(x,z+k*4,7,1,'#fff590')}
    if(j%3===0){const a=z-3-abs(sin(t*2+j))*(8+burst*16);orb(x,a,4,'#b74928');orb(x,a-1,3,gold);dot(x-1,a-3,1,3,white)}
   }
  }else if(kind==='pixel'){
   for(let j=0;j<25;j++){
    const a=y-6-abs(sin(j*23+t*4))*(8+burst*9),x=j*8;
    for(let b=a;b<y+7;b+=4)dot(x,b,7,3,b===a?white:[color,'#aa58ff','#37ccfa'][j%3]);
    if(n===11&&j%4===0){dot(x-4,a-4,14,10,'#152639');dot(x-2,a-2,10,6,color);dot(x,a,6,2,deep)}
   }
  }else if(kind==='grave'||kind==='bats'||kind==='bees'||kind==='swarm'){
   for(let j=0;j<11;j++){
    const x=j*19+3,z=y-9+sin(t*3+j)*4-burst*8;
    if(kind==='grave'){
     dot(x,z,5,y-z+3,'#377142');dot(x-2,z-3,9,8,color);
     for(let k=0;k<4;k++)dot(x-2+k*2,z-6+k%2,1,5,color)
    }else if(kind==='swarm'){
     orb(x,z,5,'#76536c');orb(x+3,z-4,3,'#9a7880');dot(x-6,z,3,3,'#ffb298');dot(x-3,z-2,2,1,white);dot(x+5,z+2,8,1,'#f79caa')
    }else{
     const bee=kind==='bees',flap=sin(t*13+j)*4;
     for(const a of [-1,1])poly([x,z,x+9*a,z-4+flap,x+5*a,z+4+flap*.35,x+3*a,z+1],bee?'#e4ffff':'#15132d');
     dot(x-3,z,7,6,deep);
     if(bee){dot(x-2,z,2,5,gold);dot(x+1,z,2,5,gold)}else{dot(x-2,z+1,1,2,color);dot(x+2,z+1,1,2,color)}
    }
   }
  }else if(kind==='bubbles'||kind==='acid'){
   for(let j=0;j<23;j++){
    const x=j*9+cos(t*2+j)*2,z=y+3-((j*7+t*10)%18)*(1+burst*.8),r=2+hash(j)*4;
    orb(x,z,r,color);orb(x,z,r-1,deep);dot(x-1,z-r+1,2,1,white)
   }
  }else if(kind==='mist'){
   for(let j=0;j<20;j++){
    const x=j*11+sin(t*2+j)*4,z=y-5+cos(t*3+j)*4;
    orb(x,z,8,mid);orb(x,z+5,9,deep);
    if(j%4===0){dot(x-3,z,2,2,white);dot(x+2,z,2,2,white)}
   }
  }
 }



 $('#waveTitle').hidden=true;
 const drive=$('#drive');
 let last=-1e3,pending=false,sleep=0;
 // A stopped loop is restarted by input, resize, redraws or a camera change.
 function requestRoad(){
  if(sleep){clearTimeout(sleep);sleep=0}
  if(pending||document.hidden||trackView!==v)return;
  pending=true;routeFrame(frame)
 }
 v.requestRoad=requestRoad;
 function frame(ms){
  pending=false;
  if(trackView!==v||!room||document.hidden||!['play','busy','done'].includes(phase))return;
  if(!drive.hidden||modal.open&&!v.dirty)return;
  const quiet=reduced(),active=v.tracking||v.follow||v.swallow||v.travel>0&&v.travel<1;
  const animate=phase!=='done'&&!modal.open&&(!restingUI||phase==='busy');
  if(animate&&(!quiet||active)){
   // Keep scenery moving while thinking, with no polling between idle frames.
   // A hand change, drag or chase calls requestRoad immediately.
   if(idleRoad&&!active&&phase==='play')sleep=setTimeout(requestRoad,85);
   else requestRoad()
  }
  if(!animate&&!v.dirty&&phase!=='done')return;
  // The chase stays smooth at 60 Hz on high refresh screens. Always draw its last frame.
  const interval=active?16:saveBattery?79:32;
  if(phase!=='done'&&ms-last<interval&&!quiet&&(!v.dirty||active)&&animate)return;
  v.dirty=false;
  last=ms;
  if(!v.width)return;
  v.view.draw(ms,quiet);
  if(v.view.customWall)return;
  const w=196,h=round(w*v.height*v.em/v.width);if(!h||h>700)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.clearRect(0,0,w,h);
  const t=quiet?1:ms/1000,p=v.surge&&!quiet?max(0,min(1,(ms-v.surge)/v.duration)):0,burst=sin(p*PI)**2;
  const back=v.roadY/v.height*h;
  const crest=h-v.waveY/v.height*h+6+Math.max(0,12-h*.064)-(v.swallow||0)*(h*.63+20);
  if(crest>h+64)return;
  const surge=burst>.02,top=crest-6;
  const glow=ctx.createLinearGradient(0,max(0,top-30-burst*h*.5),0,max(h,crest+8));
  glow.addColorStop(0,color+'00');glow.addColorStop(.67,color+'68');glow.addColorStop(1,color+'e6');
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  if(surge&&v.step){
   for(let k=0;k<24;k++){
    const x=hash(k)*w,y=h*((hash(k+800)+1-p*1.7)%1);
    dot(x,y,1+hash(k)*2,4+hash(k+3)*15,color+'77')
   }
   if(kind==='twister'||kind==='void'||kind==='pixel')for(const x of [15,w-15])bolt(x,0,crest,Math.floor(t*8)+x)
  }
  
  if(rubble)stones(top,w,h,t,burst);
  else if(!flame&&!water)fringe(top,t,burst,w,h);
  else for(let x=0;x<w;x++){
   const ripple=sin(x*.12+t*4)+.65*sin(x*.317-t*5)+.35*cos(x*.69+t*6);
   const hump=water?sin(x*.069+t*3)*5+sin(x*.16+t*3)*2:wind?sin(x*.06-t*5)*6:sin(x*.11+t*2)*2;
   const height=flame?max(1,5+ripple*4+sin(x*.21+t*8)*4+sin(x*.05+t)*3):water?2+ripple*1.4:3+ripple*2;
   const base=crest+hump+(space?cos(x*.12+t*4)*3:0);
   const cap=base-height*(1+burst*.8);
   dot(x,cap,1,h,flame?'#e63231':tip);
   dot(x,cap+2,1,h,lit);
   dot(x,base-height*.48+2,1,h,flame?'#ffbd32':mid);
   dot(x,base+4+sin(t*5+x*.15)*2,1,h,deep);
   if(flame)dot(x,base+sin(x*.29+t*3)*4,1,2+height*.4,tip);
   else if(water||hash(x)>.64)dot(x,cap,1,water?2:1,white);
   if(hash(x)>.65)dot(x,base+8+sin(t*3+x*.17)*3,1,1,lit)
  }
  if(water){
   for(let k=0;k<9;k++){
    const x=((k*31+t*11)%230)-13,y=crest+sin(x*.069+t*3)*5+5;
    for(let j=0;j<24;j++){
     const a=j*.22-PI,r=12-j*.41;
     dot(x+cos(a)*r,y+sin(a)*r,3,3,j<12?tip:white)
    }
   }
  }
  if(kind==='beam'||kind==='void'||kind==='twister'||kind==='sand'){
   const cx=105+57*sin(t*.87);
   if(kind==='beam'){
    const cy=crest-9;
    for(let j=1;j<22;j++)dot(cx-j*.85,cy+j,j*1.7,1,'#c0ff8b99');
    orb(cx,cy-3,7,deep);orb(cx,cy-4,5,lit);
    dot(cx-16,cy,32,5,deep);dot(cx-13,cy-2,26,2,white);
    for(let k=0;k<6;k++)dot(cx-13+k*5,cy+1,3,2,k===Math.floor(t*7)%6?white:lit)
   }else for(let j=0;j<110;j++){
    const a=t*6+j*.18,r=2+j*.24,dy=wind?-j*.27:0;
    const x=cx+cos(a)*r+sin(t*5+dy*.1)*5,y=crest+dy+sin(a)*r*(wind?.21:.48);
    dot(x,y,3+(j%4),1+(j%3),j%5===0?white:j%3===0?color:deep)
   }
  }
  if(kind==='meteor'){
   for(let j=0;j<9;j++){
    const x=hash(j+11)*w,y=crest-5-abs(sin(t*1.7+j*25))*(6+burst*18),r=2+hash(j)*5;
    orb(x,y,r+1,deep);orb(x,y,r,kind==='meteor'?'#af3641':lit);dot(x-2,y-r+1,3,2,white)
   }
  }
  if(!rubble)for(let j=0;j<(flame||water?54:14)+round(burst*60);j++){
   const q=(t*(.35+hash(j)*.87)+hash(j+7))%1;
   const x=hash(j+44)*w+sin(t*2+j)*6+sin(j)*q*11;
   const y=crest-q*(8+hash(j)*23+burst*h*.66);
   ctx.globalAlpha=(1-q)*.9;
   dot(x,y,j%4?1:2,j%3?2:3,j%2?white:tip)
  }
  ctx.globalAlpha=1;
  if(!rubble&&h-crest>24){
   for(let j=0;j<60;j++){
    const x=hash(17+j)*w,y=crest+18+((hash(92+j)*h-t*(6+12*hash(32+j)))%h+h)%h;
    ctx.globalAlpha=.07+.19*hash(j);
    dot(x,y,space?2:2+hash(j+4)*10,space?2:1,lit)
   }
   ctx.globalAlpha=1
  }
  if(surge&&v.step){
   for(let k=0;k<16;k++){
    const x=k%2?0:w,span=burst*hash(k+13)*42;
    const y=(1-p)*h+hash(k+1)*h*.5;
    dot(x===0?0:w-span,y,span,2,tip);
    dot(x===0?0:w-span*.6,y+2,span*.6,1,white)
   }
  }
 }
 requestRoad()
}


