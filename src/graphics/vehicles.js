function sleighPixels(rows){
 const palette={'#':'#1b152c',r:'#f32f43',h:'#ff7862',b:'#a31738',w:'#fffdeb',i:'#bfd8ea',p:'#ffcc8a',s:'#da784e',o:'#ff8c70',g:'#efa43e',y:'#ffdf78'};
 const paths={};
 rows.forEach((row,y)=>[...row].forEach((key,x)=>{
  if(palette[key])paths[key]=(paths[key]||'')+'M'+x+' '+y+'h1v1h-1Z'
 }));
 return Object.entries(paths).map(([key,d])=>pathD(d,palette[key])).join('')
}
const santaPixels=sleighPixels([
 '.......########.....',
 '.....##rrrrrrrh#....',
 '....#bbrhhrrrrrh#...',
 '...#bb#brrrrrrrr#...',
 '..#rb#brrrrrrrhh#...',
 '.####b###########...',
 '#www##wwwwwwwwwww#..',
 '#wwi#iwwwwwwwwwww#..',
 '.###.############...',
 '.....#wiwppppppp#...',
 '....#iwwpp#ppp#p#...',
 '....#wwippspooop#...',
 '....#iwwooowwwwoo#..',
 '...#iiwwwwww#wwwi#..',
 '...#biwwwii#b#iwi#..',
 '..#rb#iwwwwwwwwi#r#.',
 '.#hrbr#iwwwwwwi#rh#.',
 '.#rrbrb#iiwwwi#brr#.',
 '.#bb#rrr##iii#rr#b#.',
 '.###brrrrr###rrrb##.',
 '....#############...'
]);
const antlerPixels=sleighPixels([
 '.##............##.',
 '.#y#.##....##.#y#.',
 '.#y##y#....#y##y#.',
 '.#gyyy#....#yyyg#.',
 '..###gy#..#yg###..',
 '.....#y#..#y#.....',
 '.....#g#..#g#.....'
]);

function sleighProfile(team){
 const group=(x,y,art)=>'<g transform="translate('+x+' '+y+')">'+art+'</g>';
 const r=rect,p=pathD,edge='#1b152c',snow='#fffdeb',trim='#ffc644',red='#f32f43';
 const gift=(color,x,y)=>group(x,y,r(0,0,11,12,edge)+r(1,1,9,10,color)+r(4,1,3,10,trim)+r(1,3,9,2,trim)+r(2,1,2,1,snow));
 const sled=gift('#14826a',4,9)+gift('#3168c1',12,13)+group(15,2,santaPixels)+
  p('M2 14H8V18H11V21H37V17H44V24H41V29H37V33H9V30H6V23H2Z',edge)+
  p('M4 16H7V20H10V23H39V19H42V23H39V28H35V31H11V28H8V21H4Z','#9a1334')+
  r(10,23,28,5,red)+r(9,22,30,2,trim)+r(13,22,21,1,snow)+r(38,18,5,3,trim)+
  r(11,32,4,5,edge)+r(31,32,4,5,edge)+r(12,32,2,5,trim)+r(32,32,2,5,trim)+
  p('M3 35H38V32H41V29H46V34H43V37H39V40H3Z',edge)+
  p('M5 36H39V34H42V30H45V33H42V36H39V38H5Z',trim)+r(6,36,28,1,snow)+
  r(19,25,9,4,'#9a1334')+r(21,23,5,8,'#9a1334')+r(20,26,7,2,trim)+r(22,24,3,6,trim)+r(23,26,1,2,snow);
 let lead='M34 19',animals='';
 team.forEach((id,i)=>{
  const x=48+i*24,y=8-Math.round(7*i/Math.max(1,team.length-1));
  lead+=' L'+(x+13)+' '+(y+23);
  const legs=p('M4 23H16V26H20V29H23V32H18V30H15V28H10V30H7V32H2V29H5Z',edge)+r(6,26,3,3,'#a44c2f')+r(15,26,3,3,'#d48946');
  const body=p('M0 19H4V21H8V19H18V26H15V28H5V26H2V23H0Z',edge)+r(1,20,3,2,snow)+r(4,22,11,4,'#ad532d')+
    r(5,22,6,2,'#ed9043')+r(10,21,3,5,red)+r(13,22,4,3,snow)+r(13,22,3,3,trim)+r(14,22,1,1,snow);
  animals+=group(x,y,'<g class="sledPull" style="animation-delay:-'+(i%2)*.21+'s">'+legs+body+group(5,0,antlerPixels)+portrait(id,6,6,16)+r(10,21,9,2,red)+r(15,22,3,3,trim)+r(15,22,2,1,snow)+'</g>')
 });
 return sprite('0 0 '+(48+24*team.length)+' 42','<g class="suspension"><path d="'+lead+'" stroke="'+edge+'" stroke-width="3" fill="none"/><path d="'+lead+'" stroke="'+trim+'" fill="none"/>'+sled+animals+'</g>','pony coach sleigh')
}
// Shared wheels and passengers for the garage, map, results and wiki.
// SVG profiles share their rooftop signs, decorations and palette with the
// rear sprites. The road converts the rear artwork to a canvas once per route.
const extraRides=new Set(['Parcel','Ice','Party','Tank','Clown','Food','Chariot','Mixer']);
function truckSign(model,x=0,y=0){
 const dark='#17162b',white='#fff9eb',pink='#ff609e';
 const stamp=(x,y,rows,paint)=>{
  const d={};rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(paint[ch])d[ch]=(d[ch]||'')+'M'+(x+i)+' '+(y+j)+'h1v1h-1Z'}));
  return Object.keys(d).map(ch=>pathD(d[ch],paint[ch])).join('')
 };
 return model==='Ice'?stamp(x,y,[
  '........###.......','......##ww#.......','.....#wwwwi##.....','.....#wwwiiii#....','....#wwwiiiii#....','...#wwwwiwiii##...','..#wwwiiwwiiiib#..','..#wwiiwwiiibbb#..','..#iiiiiiibbbb##..','.#pppppppppppppp#.','#ppwhpppphhpppppb#','#pppphpphpppphbbb#','#pppbbbbbbpbbbbbb#','.###yyyyyyyyyy###.','...#yoyyooyyyo#...','....#yoyyyyyo#....','....#yyoyyoyo#....','.....#yyoooy#.....','.....#yyoyoo#.....','......#yoyo#......','......#yoyo#......','.......#yo#.......','.......#yo#.......','........##........'
 ],{'#':dark,w:white,i:'#b3f7f7',b:'#cd3073',p:pink,h:'#ff95b7',y:'#ffc354',o:'#ce6b32'}):stamp(x,y,[
 '......############......','....##yyyyyyyyyyyy##....','..##yyyywyyyyyywyyyy##..','.#yywyyyyyyywyyyyyyyyy#.','.#yyyyyyyywyyyyyyywyyy#.','#yyyywyyyyyyyyyyyyyyooo#','#yooooooooooooooooooooo#','########################','#gggggggggggggggggggggg#','.#gg#rrrr#ggg#rrrr#ggg#.','#yyyyyyyyyyyyyyyyyyyyyy#','#bbbbbyyybbbbbbbyyybbbb#','#bbbbbbybbbbbbbbbybbbbb#','########################','.#yyyyyyyyyyyyyyyyyyyy#.','.#oooooooooooooooooooo#.','..####################..'
 ],{'#':dark,y:'#ffb338',w:white,o:'#d76e2e',r:'#f33348',g:'#92da45',b:'#7d3443'});
}
function fleetArtwork(model,[main,hi,lo],players=[],rear=false){
 const dark='#17162b',steel='#99a9c4',hub='#424764',white='#fff9eb',pink='#ff609e',cherry='#f03750',yellow='#ffcd3b',aqua='#42ebe1',sky='#5ea9ff',glass='#317791',violet='#7746ed';
 let a='',wheels='';
 const p=(c,d)=>{a+=pathD(d,c)};
 const r=(x,y,w,h,c)=>p(c,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z');
 const disk=(x,y,n,c)=>{
  let d='';for(let j=-n+1;j<n;j++){
    const k=Math.floor(Math.sqrt(n*n-j*j));
    d+='M'+(x-k)+' '+(y+j)+'h'+(k*2)+'v1h-'+(k*2)+'Z'
  }p(c,d)
 };
 const icon=(x,y)=>{a+=truckSign(model,x,y)};
 const glitter=(x,y,c)=>{r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,white)};
 const disco=(x,y)=>{
  disk(x,y,9,dark);disk(x,y,7,violet);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i!==0&&i!==3)||(j!==0&&j!==3))r(x-6+i*3,y-6+j*3,2,2,[sky,white,aqua,pink,'#b271ff'][(i+2*j)%5]);
  glitter(x-5,y-4,white);glitter(x+6,y+4,aqua)
 };
 const speaker=(x,y,n)=>{disk(x,y,n,dark);disk(x,y,n-2,pink);disk(x,y,n-3,hub);disk(x,y,2,dark);r(x-1,y-1,2,1,white)};
 const spokes=(x,y,n,c)=>{
  wheels+='<g transform="translate('+x+' '+y+')">'+roundel(0,0,n,dark)+roundel(0,0,n-2,hub)+roundel(0,0,n-3,c)+roundel(0,0,n-4,dark)+'<g class="hub">'+repeatArt(n>=9?8:4,j=>'<g transform="rotate('+(j*(n>=9?45:90))+')">'+rect(-1,-n+3,2,n-3,c)+'</g>')+roundel(0,0,n>=9?3:2,white)+'</g></g>'
 };
 const lights=(x,y,w,n,colors)=>{for(let i=0;i<n;i++){const dx=x+i*w;r(dx,y,w-1,3,colors[i%colors.length]);r(dx,y,2,1,white)}};
 const paintDot=(x,y,c)=>{disk(x,y,2,c);r(x-1,y-1,1,1,white)};
 const hat=(x,y)=>{
  r(x-5,y,10,2,dark);r(x-3,y+2,6,3,dark);r(x-7,y+4,14,3,dark);
  r(x-4,y+1,8,1,violet);r(x-2,y+2,4,3,violet);r(x-2,y+3,4,2,yellow);r(x-6,y+5,12,1,'#854cff');glitter(x+4,y+1,aqua)
 };
 const crew=players.length?players.map(c=>c.animal):['Rabbit','Tiger','Duck','Monkey'].map(name=>Math.max(0,animals.findIndex(c=>c.name===name)));
 const bench=(cx,bottom,span,max=14)=>{
  const size=Math.min(max,Math.floor(span/crew.length)),x=cx-Math.floor(crew.length*size/2);
  a+=crew.map((id,i)=>'<g class="crewRider">'+portrait(id,x+i*size,bottom-size,size)+'</g>').join('')
 };
 const bar=(x,y,w,c)=>{r(x,y,w,4,dark);r(x+1,y+1,w-2,2,c);r(x+1,y+1,w/2,1,white)};
 // Custom two-tone PetEx lettering. Shared by the cargo panel and rear roll-up door.
 const petEx=(x,y)=>{
  // Absolute coordinates also work in the road's path-only canvas renderer.
  const ink=(tone,...blocks)=>p(tone,blocks.map(([dx,dy,w,h])=>'M'+(x+dx)+' '+(y+dy)+'h'+w+'v'+h+'h-'+w+'Z').join(''));
  ink('#492493',
   [0,0,3,12],[3,0,6,3],[3,5,6,3],[7,1,3,6],
   [11,4,3,7],[12,3,7,2],[17,4,3,5],[14,7,3,2],[12,10,7,2],
   [22,1,3,10],[21,3,7,2],[23,10,5,2]);
  ink('#fa5a0a',
   [29,0,3,12],[32,0,5,3],[32,5,4,2],[32,9,5,3],
   [38,3,3,3],[44,3,3,3],[39,5,3,2],[43,5,3,2],[40,6,5,3],
   [39,8,3,2],[43,8,3,2],[38,9,3,3],[44,9,3,3])
 };
 const sandwich=model==='Food',rose='#da2260';
 let view='0 0 88 52';
 if(!rear){
 switch(model){
 case 'Parcel':{
  view='0 0 99 56';
  // High, continuous roof with a short windshield and squared-off nose.
  p(dark,'M2 14H5V11H79V13H83V17H85V23H87V28H93V30H96V46H2Z');
  p(main,'M4 16H7V13H78V15H81V19H83V25H85V30H92V32H94V42H4Z');
  r(4,15,57,20,hi);r(4,36,55,6,lo);r(5,14,72,1,hi);
  r(5,16,54,1,main);r(4,16,2,26,steel);r(57,15,2,27,lo);
  r(5,34,52,2,'#52289d');r(38,34,19,2,'#ff6414');
  r(6,38,50,1,steel);r(2,42,91,4,dark);r(31,43,25,1,hub);
  r(1,40,8,6,dark);r(1,40,8,2,steel);r(3,29,3,9,dark);
  r(3,30,2,5,cherry);r(3,36,2,1,yellow);
  petEx(9,20);
  // Sliding cab door, black window gasket, long side mirror and running board.
  r(60,15,19,26,steel);r(61,16,17,24,hi);
  r(61,17,17,16,dark);r(63,18,13,13,glass);r(63,18,13,3,'#a7ebff');
  p(dark,'M79 17H82V21H84V25H86V32H79Z');r(80,20,2,9,sky);r(82,26,2,3,aqua);
  r(62,35,5,2,dark);r(60,40,18,3,hub);r(58,43,17,2,steel);
  r(87,26,4,3,dark);r(88,20,5,10,dark);r(89,21,2,6,steel);r(84,27,4,2,dark);
  r(88,33,7,6,dark);r(89,34,5,3,yellow);r(89,34,5,2,hi);
  r(89,40,9,6,dark);r(90,41,7,2,steel);
  r(5,13,4,2,cherry);r(75,13,5,2,'#ff9d21');r(48,40,4,2,'#ff9d21');
  for(const x of [19,80]){disk(x,46,10,dark);spokes(x,46,9,steel)}
  a+='<g class="crewRider">'+portrait(crew.shift(),62,17,15)+'</g>';
  if(crew.length){bench(31,13,52,13);bar(11,12,39,steel)}
  break
 }
 case 'Food':{
  // A tall walk-in van with a short nose, diner checks and a rooftop grill.
  view='0 0 93 52';
  p(dark,'M4 41V16H7V13H69V15H75V19H79V23H82V28H85V40H81V43H8V41Z');
  p(main,'M6 39V17H9V15H68V17H72V21H77V25H80V31H83V39Z');
  r(6,18,52,20,hi);r(60,15,9,3,hi);r(6,32,77,7,'#de3237');
  r(7,39,75,3,lo);r(5,33,5,6,dark);r(6,34,3,4,cherry);
  for(let i=0;i<12;i++)r(10+4*i,33+i%2*3,4,3,hi);
  r(9,20,46,12,dark);r(11,21,42,10,glass);r(11,21,42,3,'#8dd9ee');
  r(7,29,50,4,dark);r(8,30,48,2,steel);r(8,30,48,1,white);
  r(10,25,3,4,cherry);r(11,23,1,2,cherry);r(14,26,3,3,yellow);r(15,24,1,2,yellow);
  r(6,15,51,5,dark);r(7,16,49,2,cherry);r(8,16,44,1,'#ff9873');
  lights(9,17,6,8,[hi,yellow]);
  p(dark,'M60 18H72V21H76V25H79V31H60Z');r(62,20,9,9,glass);r(71,24,5,5,glass);r(71,22,3,5,aqua);
  r(59,32,19,1,hi);r(60,34,5,1,dark);bar(77,31,8,yellow);
  r(80,37,8,5,dark);r(81,38,6,2,steel);r(79,36,4,1,dark);
  r(45,8,9,6,dark);r(47,8,5,5,steel);r(43,6,13,4,dark);r(44,7,11,2,steel);
  r(46,2,2,3,white);r(49,1,2,2,steel);r(52,3,2,2,white);
  icon(17,0);
  spokes(17,42,8,hi);spokes(69,42,8,hi);
  a+='<g class="crewRider">'+portrait(crew.shift(),60,18,12)+'</g>';
  if(crew.length)bench(34,30,37,11);
  break
 }
 case 'Ice':{
  const stripe=pink,edge=rose;
  p(dark,'M2 41V20H4V16H56V19H72V21H75V25H78V31H84V34H86V41Z');
  r(4,19,51,20,main);r(56,21,15,18,main);r(71,27,5,12,main);r(74,33,10,6,main);
  r(4,20,51,15,hi);r(4,34,51,3,stripe);r(4,39,80,2,lo);
  r(7,21,45,12,dark);r(8,22,43,8,glass);r(8,22,43,3,aqua);
  for(let i=0;i<6;i++)r(11+i*6,35+i%2,3,1,'#b22064');
  for(let i=0;i<4;i++){disk(11+i*12,29,3,[pink,yellow,aqua,'#b487ff'][i]);r(10+i*12,27,2,1,white)}
  r(8,32,43,2,steel);r(8,32,43,1,white);
  for(let i=0;i<8;i++){
    const x=6+i*6,c=i%2?hi:stripe;r(x,18,6,5,c);r(x+1,23,4,1,i%2?steel:edge)
  }
  r(4,16,51,2,dark);r(6,18,47,1,white);
  p(dark,'M58 22H72V25H75V29H77V33H58Z');r(60,23,11,8,glass);r(72,27,2,4,aqua);r(60,23,11,2,aqua);
  r(57,34,19,2,hi);r(59,35,4,1,dark);bar(78,33,7,yellow);r(82,39,5,3,steel);r(3,35,3,4,cherry);
  spokes(16,42,8,hi);spokes(70,42,8,hi);
  icon(20,0);
  // Seat the front passenger in the cab and the remaining crew under the awning.
  const first=crew.shift();
  a+='<g class="crewRider">'+portrait(first,59,21,11)+'</g>';
  if(crew.length)bench(31,32,37,11);
  break
 }
 case 'Party':{
  view='0 0 102 52';
  p(dark,'M1 39V17H5V14H86V16H92V20H95V26H99V40Z');
  r(3,17,86,22,main);r(4,17,84,3,hi);r(5,20,82,14,dark);
  r(7,21,74,11,'#362661');r(8,21,72,3,'#5b3e97');
  r(86,21,4,18,lo);r(91,25,3,14,lo);r(90,29,7,10,main);
  r(4,34,85,5,lo);r(4,39,91,2,dark);
  lights(24,35,6,10,[sky,white,aqua,yellow,pink]);
  lights(5,15,6,14,[aqua,pink,yellow,sky]);
  speaker(12,27,8);speaker(77,27,8);
  bar(92,32,6,yellow);r(94,38,7,3,steel);r(1,29,3,6,cherry);
  r(44,10,9,6,dark);disco(48,9);glitter(34,7,aqua);glitter(64,8,pink);
  spokes(16,42,8,pink);spokes(31,42,8,aqua);spokes(86,42,8,pink);
  bench(44,33,50,13);
  break
 }
 case 'Tank':{
  view='0 0 98 52';
  p(dark,'M1 26H7V23H20V13H25V10H51V12H57V16H88V13H97V24H88V22H57V26H70L83 34V38L74 49H10L1 42Z');
  r(22,14,32,12,main);r(26,12,24,2,hi);r(22,21,31,5,lo);r(29,18,8,4,lo);
  r(55,18,37,2,main);r(57,17,29,1,hi);r(89,15,6,7,lo);r(89,15,6,2,hi);r(94,18,2,3,dark);
  p(main,'M4 28H67L77 34H5Z');r(8,26,62,2,hi);r(5,32,65,2,lo);
  p(hub,'M4 36H80L73 47H11L4 42Z');
  for(let i=0;i<6;i++){const x=13+i*11;spokes(x,41,6,main);r(9+10*i,34,7,2,steel)}
  for(let i=0;i<11;i++)r(10+i*6,47,4,2,hub);
  for(let i=0;i<4;i++){r(10+i*14,28,8,5,lo);r(12+i*14,28,6,3,main)}
  p(white,'M43 13L45 17H50L46 20L48 24L43 21L38 24L40 20L36 17H41Z');
  bar(65,28,7,yellow);bench(35,13,59,13);r(14,12,42,2,dark);r(15,12,35,1,hi);
  break
 }
 case 'Clown':{
  view='0 0 78 52';
  p(dark,'M2 27H11V21H16V17H49V20H57V24H61V29H72V43H3Z');
  p(main,'M5 29H13V23H53V25H59V31H70V40H5Z');r(6,36,60,5,lo);
  r(16,20,35,10,dark);r(17,21,33,7,glass);r(13,28,42,4,yellow);r(11,28,47,1,white);
  r(22,30,26,10,main);paintDot(27,33,aqua);paintDot(35,36,yellow);paintDot(43,32,violet);paintDot(52,37,aqua);
  disk(66,29,8,dark);disk(66,29,6,'#fc2245');disk(64,27,2,white);
  r(62,39,12,4,steel);r(64,39,10,1,white);
  r(3,18,3,11,dark);r(4,19,1,7,lo);disk(4,16,4,dark);disk(4,16,3,aqua);
  spokes(16,41,9,yellow);spokes(58,42,8,aqua);
  bench(34,28,53,14);
  hat(33,8);glitter(18,7,yellow);glitter(53,10,sky);
  break
 }
 case 'Chariot':{
  view='0 0 116 52';
  const mare='#e77e36',shadow='#8d372a',shine='#ffb267',mane='#512137';
  // Galloping feet and leather traces behind the brass chariot.
  p(dark,'M65 27H74L68 39H57V44H50V36H61Z M82 28H91L99 35H105L111 44H104L100 40H93Z');
  p(shadow,'M65 30H70L66 37H54L54 41L52 41L52 38H62Z M85 30H91L99 37H104L107 41H105L101 38H94Z');
  p(dark,'M48 26V22H52V19H61V21H66V25H60V24H54V28H47V32H40V29H44V26Z');
  p(mane,'M45 27H50V23H54V21H61V23H53V27H49V29H45Z');
  p(dark,'M56 24H60V20H77V17H80V13H84V9H88V5H93V9H96V4H99V8H104V11H107V15H111V18H115V25H112V27H105V24H98V21H94L90 32H86L82 37H69L62 35H58Z');
  p(mare,'M58 25H62V22H77L87 12H92V10H102V13H105V17H109V20H113V24H107V22H99V19H93L86 32L80 35H67L59 31Z');
  p(mane,'M73 19H79V16H80V11H84V9H89V7H92V12H89V16H85V20H81V24H78V19Z');
  r(90,9,4,4,mane);r(97,7,2,5,mare);r(99,13,4,4,dark);r(101,13,2,2,white);r(110,22,2,2,dark);r(102,19,4,4,white);
  p(shine,'M60 26L63 23H76V25H65L60 30Z M85 22L92 14H95L88 24Z');
  p(shadow,'M59 29L64 31H81L89 25L85 33L80 35H68L60 32Z');
  p(dark,'M69 31L69 40L64 45V49H56V44L62 38V33Z M81 33L88 30L94 41H101V48H95V45H90Z');
  p(mare,'M64 33H68V39L61 45H58L64 38Z M84 32H87L93 42H98V44H91Z');
  r(60,31,5,3,mare);r(79,31,5,3,shadow);
  p(cherry,'M82 16L86 13L89 34H85Z');r(85,23,6,5,dark);r(86,24,4,3,main);
  p(dark,'M38 26L85 24V27L38 30Z');p(main,'M36 27L85 25V26L36 29Z');
  p(dark,'M4 22H30V16H37V24H42V32H37V40H17L2 30V25Z');
  p(rose,'M5 24H32V18H35V26H39V30H35V38H18L5 29Z');
  r(12,24,20,3,main);r(5,26,30,1,hi);
  p(main,'M30 19V8H34V15H37V7H40V18H37V21H34V23H31Z');
  disk(34,19,3,dark);disk(34,19,2,hi);r(23,35,12,3,main);
  spokes(17,38,12,main);
  bench(18,24,36,14);
  break
 }
 case 'Mixer':{
  view='0 0 101 52';
  r(2,34,93,8,dark);r(3,35,92,4,lo);r(5,35,90,2,main);
  p(dark,'M60 11H82V14H87V20H90V26H97V29H100V38H60Z');
  r(62,14,21,22,main);r(82,22,6,14,main);r(86,29,12,7,main);r(63,14,19,2,hi);
  r(65,17,21,11,dark);r(66,18,17,8,glass);r(66,18,17,2,aqua);
  r(65,31,5,2,dark);bar(92,29,7,yellow);r(94,36,7,3,steel);r(60,10,4,25,steel);r(60,11,1,24,hi);
  r(2,18,5,20,dark);r(3,20,3,12,main);r(3,14,13,7,dark);r(4,15,11,4,steel);
  p(dark,'M6 10L18 1L42 6L60 17V28L48 35L26 33L9 19Z');
  p(steel,'M8 11L19 3L41 8L58 18V27L47 33L26 31L11 18Z');
  p(white,'M8 11L19 3L41 8L57 18V22L27 19L10 16Z');
  p(lo,'M14 7L20 4L17 22L11 16Z M27 5L35 7L29 31L22 27Z M43 9L51 14L45 33L36 32Z M56 18L58 18V27L52 30Z');
  p(main,'M15 6L20 4L18 18L11 15Z M27 5L35 7L31 20L24 19Z M43 9L51 14L49 23L40 21Z');
  r(35,34,18,2,hi);spokes(16,42,8,hi);spokes(35,42,8,hi);spokes(81,42,8,hi);
  const first=crew.shift();a+='<g class="crewRider">'+portrait(first,69,16,12)+'</g>';
  if(crew.length){bench(35,22,45,13);bar(14,22,42,main)}
  break
 }
 }
 return sprite(view,'<g class="suspension">'+a+'</g>'+wheels,'pony coach')
 }
 // Rear silhouette on a 96×74 tile. Passengers are composited separately so
 // the animal art and order follow the active hand without re-baking the body.
 const pairs=draw=>{for(const dir of [-1,1])draw(dir)};
 const lens=(x,y)=>{r(x,y,11,8,dark);r(x+1,y+1,9,5,'#ca264a');r(x+1,y+1,9,3,'#ff4d4e');r(x+2,y+1,7,1,white);r(x+2,y+6,7,1,yellow)};
 const bumper=(y,c=steel)=>{r(11,y,74,7,dark);r(13,y+1,70,3,c);r(14,y+1,67,1,white);r(41,y-2,14,7,dark);r(43,y-1,10,4,yellow);r(45,y,6,1,dark)};
 const wheelsRear=()=>{pairs(dir=>{const x=41+27*dir;r(x,55,14,14,dark);r(x+2,59,10,8,hub);r(x+5,59,2,8,dark);r(x+9,59,2,8,dark)})};
 const pane=(y,c=glass)=>{r(12,y,72,21,dark);r(14,y+2,68,17,c);r(14,y+2,68,4,'#78d9e9');r(14,y+18,68,1,lo)};
 switch(model){
 case 'Parcel':{
  wheelsRear();
  p(dark,'M10 9H12V6H15V4H81V6H84V9H86V61H10Z');
  r(12,10,72,50,main);r(14,7,68,15,hi);r(16,6,64,2,lo);
  r(12,12,72,1,steel);r(12,13,72,1,hi);
  // Five clearance lamps above the full-width passenger window.
  for(const x of [14,38,45,52,77]){
   r(x,8,5,3,dark);r(x+1,8,3,2,cherry);r(x+1,8,2,1,'#ffac8d')
  }
  pane(15,'#295275');
  // Shutter, lower door handle, latch rails, and pairs of vertical brake lamps.
  r(12,36,72,23,lo);r(21,36,54,23,steel);r(22,36,52,22,hi);
  r(23,37,50,1,main);petEx(25,39);
  r(22,52,52,1,lo);r(22,54,52,4,main);r(40,54,16,3,dark);r(42,55,12,1,steel);
  r(23,54,14,2,'#52289d');r(59,54,14,2,'#ff6414');
  pairs(dir=>{
   const x=dir>0?76:12,mirror=dir>0?88:1;
   r(mirror,20,7,14,dark);r(mirror+1,21,4,9,steel);r(mirror+1,21,2,8,main);
   r(dir>0?85:6,30,5,2,dark);r(dir>0?85:6,22,5,2,dark);
   r(x,36,8,22,hi);r(x,39,8,18,dark);
   for(const y of [40,46]){r(x+1,y,6,5,'#be1c44');r(x+1,y,6,3,cherry);r(x+2,y,4,1,'#ffa691')}
   r(x+1,52,6,2,white);r(x+1,55,6,1,'#ff971a');
   for(const y of [37,51])r(dir>0?72:20,y,4,2,hub)
  });
  bumper(59,hub);r(16,62,14,1,steel);r(66,62,14,1,steel);
  break
 }
 case 'Ice':case 'Food':{
  const hot=sandwich?'#eb4041':pink;
  wheelsRear();r(11,21,74,40,dark);r(14,18,68,43,dark);
  r(13,22,70,36,main);r(16,19,64,35,hi);
  r(14,45,68,11,main);r(14,47,68,4,hot);
  pane(27);pairs(dir=>{
   const x=44+dir*40;
   r(x,28,8,11,dark);r(x+1,29,6,7,lo);r(x+1,29,6,2,hi);
   lens(42+dir*25,48)
  });
  for(let i=0;i<10;i++){
   const x=13+7*i,c=i%2?hi:hot;r(x,20,7,6,c);r(x+1,26,5,2,c);r(x+1,28,5,1,dark)
  }
  r(13,19,70,2,dark);r(15,21,66,1,white);
  if(sandwich){
   for(let x of [18,68]){
    r(x,10,10,9,dark);r(x+2,12,6,6,steel);r(x+3,12,2,6,white);r(x-2,8,14,5,dark);r(x-1,9,12,2,steel);
    r(x+2,3,2,3,white);r(x+5,1,2,2,steel);r(x+7,4,2,2,white)
   }
   icon(36,2);for(let i=0;i<8;i++)r(28+i*5,48+i%2*3,5,3,hi)
  }
  else{icon(39,0);for(let i=0;i<6;i++)paintDot(30+7*i,51,[violet,aqua,hi][i%3])}
  bumper(57);break
 }
 case 'Party':{
  wheelsRear();r(9,17,78,44,dark);r(12,14,72,46,dark);r(11,19,74,39,main);r(14,16,68,43,lo);
  r(17,17,62,4,main);lights(18,17,5,12,[pink,yellow,aqua,violet]);
  r(11,21,74,3,dark);pane(24,'#332869');
  for(let i=0;i<10;i++){
   const n=3+(i*7)%9;
   r(29+4*i,56-n,3,n,[aqua,pink,sky,yellow][i%4])
  }
  pairs(dir=>{const cx=48+dir*29;r(cx-7,5,14,17,dark);r(cx-6,6,12,14,lo);speaker(cx,12,6);speaker(cx,51,8);glitter(48+dir*14,8,hi)});
  bumper(58,violet);disco(48,10);break
 }
 case 'Tank':{
  r(16,33,64,29,dark);r(20,42,56,18,lo);r(23,45,50,12,main);
  r(43,2,10,25,dark);r(45,2,6,23,lo);r(46,2,2,23,hi);r(41,2,14,8,dark);r(43,3,10,5,main);
  r(21,19,54,17,dark);r(24,16,48,20,dark);r(26,18,44,12,lo);
  pairs(dir=>{
   const x=dir===1?72:3;r(x,42,21,25,dark);r(x+2,44,17,21,hub);
   for(let j=0;j<4;j++)r(x+2,45+j*6,17,2,dark);
   r(x-1,36,23,10,dark);r(x+1,38,19,6,main);r(x+1,38,19,2,hi);
   lens(x+5,39)
  });
  r(11,30,74,10,dark);r(14,32,68,7,lo);r(14,32,68,3,hi);
  r(23,36,50,18,dark);r(25,38,46,13,main);r(26,39,44,3,hi);
  for(let i=0;i<3;i++){r(28,44+2*i,10,1,lo);r(58,44+2*i,10,1,lo)}
  p(white,'M48 37L51 42H57L52 46L54 51L48 48L42 51L44 46L39 42H45Z');
  break
 }
 case 'Clown':{
  wheelsRear();r(10,39,76,19,dark);r(15,34,66,28,dark);r(17,37,62,22,main);
  r(12,42,72,13,main);r(15,51,66,6,lo);r(19,33,58,8,yellow);r(20,34,56,2,white);
  pairs(dir=>{let x=48+dir*32;
    disk(x,29,10,dark);disk(x,29,8,dir>0?yellow:aqua);disk(x,47,11,dark);disk(x,47,9,main);disk(x,47,7,lo);disk(x,47,5,yellow);disk(x,47,3,cherry);r(x-3,44,5,1,white)
  });
  r(26,17,44,19,dark);r(28,19,40,15,glass);
  disk(48,45,9,dark);disk(48,45,7,'#fa2144');disk(46,43,3,'#ffb486');
  paintDot(31,44,yellow);paintDot(63,44,aqua);paintDot(36,50,aqua);paintDot(58,50,violet);
  bumper(57);hat(48,9);break
 }
 case 'Chariot':{
  // Reins flank the horse, with a bright harness and a flowing red plume.
  pairs(dir=>{
   const x=dir<0?8:77;
   r(x,42,11,27,dark);r(x+2,45,7,22,lo);r(x+4,46,3,19,main);
   r(x+1,48,9,3,hi);r(x+1,60,9,3,hi);
   p(dark,dir<0?'M23 45L34 13H39L30 44Z':'M73 45L62 13H57L66 44Z');
   p(main,dir<0?'M25 43L35 14H37L28 43Z':'M71 43L61 14H59L68 43Z')
  });
  r(16,43,64,20,dark);r(13,39,70,10,dark);
  r(18,45,60,15,'#a22942');r(16,41,64,7,main);r(17,42,62,2,hi);r(18,57,60,3,lo);
  pairs(dir=>{
   const x=48+dir*23;
   for(let i=0;i<3;i++)r(x-dir*4*i-5,47+i*3,10,2,i===0?hi:main)
  });
  disk(48,53,9,dark);disk(48,53,7,main);disk(48,53,5,lo);disk(48,53,4,'#ff3455');r(46,51,3,2,white);break
 }
 case 'Mixer':{
  wheelsRear();r(13,17,70,43,dark);r(15,19,66,39,main);r(16,19,64,3,hi);
  pane(14);r(17,9,62,8,dark);r(19,11,58,4,hi);
  disk(48,42,24,dark);disk(48,42,22,steel);disk(48,42,20,white);
  pairs(dir=>{const x=42+dir*32;lens(x,48);
   r(x,39,12,7,dark);r(x+2,40,8,4,lo);r(x+2,40,8,1,hi)
  });
  r(11,56,74,5,dark);r(12,57,72,2,steel);
  for(let i=0;i<5;i++){r(11+i*3,56,2,5,yellow);r(71+i*3,56,2,5,yellow)}
  break
 }
 }
 return a
}
function bus(coat,crew=[]){
 const model=stable.find(m=>m.coat===coat)?.id||'Scout';
 if(extraRides.has(model))return fleetArtwork(model,coat,crew);
 const [main,hi,lo]=coat;
 const r=rect,p=pathD,d=roundel,glass='#8cf1fb',steel='#8ca5bc',dark='#28334b';
 const heads=['Rabbit','Tiger','Duck','Monkey'];
 function passengers(x,y,step,size){
  if(crew.length>4){step=step*4/crew.length;size=step+1}
  return '<g class="passengers">'+repeatArt(Math.max(4,crew.length),i=>{
   const left=x+step*i;
   return crew[i]?portrait(crew[i].animal,left,y,size):rider(heads[i],left,y,size)
  })+'</g>'
 }
 function wheel(x,size=7,rim=steel){
  return '<g transform="translate('+x+' '+(40-size)+')">'+d(0,0,size,ink)+d(0,0,size-2,dark)+
   d(0,0,size===10?5:size-3,rim)+'<g class="hub">'+r(-1,-4,2,8,cream)+r(-4,-1,8,2,cream)+d(0,0,2,ink)+'</g></g>'
 }
 let deck=r(4,30,70,5,ink)+r(11,35,53,1,dark);
 const lamp=(x,y)=>r(x-1,y-1,6,5,ink)+r(x,y,4,3,'#ff404b')+r(x,y,2,1,cream);
 const cab=(x,y)=>'<g transform="translate('+x+' '+y+')">'+p('M0 0H4V3H6V7H8V11H0Z','#207896')+p('M1 0H4V3H6V8H3V5H1Z',glass)+r(1,0,3,2,cream)+'</g>';
 const windowRow=(x,y,step)=>repeatArt(4,i=>r(x+i*step,y,step-1,10,'#275978')+r(x+i*step,y,step-1,3,'#60becd'));
 const flash=(x,y)=>r(x-2,y-2,20,8,ink)+r(x,y,8,4,'#fc353f')+r(x+8,y,8,4,'#2ba8ff')+r(x+1,y,5,2,cream)+r(x+10,y,5,2,'#c1f4ff');
 const crate=(x,y,color='#c1783e',tape='#ffda90')=>r(x,y,13,12,ink)+r(x+1,y+1,11,10,color)+r(x+1,y+1,11,2,tape)+r(x+5,y+1,3,5,tape)+r(x+7,y+8,4,2,cream);
 // Scoring riders use the same slot order as the played hand.
 const crewFace=(slot,x,y,size)=>'<g class="crewRider">'+portrait(crew[slot].animal,x,y,size)+'</g>';
 function crewRack(){
  const count=crew.length-1;
  if(count<1)return '';
  const tow=model==='Tow',step=count>4?10:count===4?12:14,cx=count>4?31:tow?26:23,y=tow?26:model==='Semi'?2:5;
  const left=cx-count*step/2;
  return r(left-1,y-4,count*step+2,6,ink)+r(left,y-3,count*step,3,lo)+
   repeatArt(count,i=>{
    const x=left+i*step;
    return crewFace(i+1,x,y-step-1,step)
   })+r(left-1,y-1,count*step+2,3,ink)+r(left,y,count*step,1,hi)+
   repeatArt(count,i=>{
    const x=left+i*step+step/2;
    return r(x-4,y-2,3,2,cream)+r(x+1,y-2,3,2,cream)
   })
 }
 const lorry=()=>p('M46 8H63V11H67V16H70V21H75V24H77V33H46Z',ink)+p('M48 10H62V13H65V17H68V23H74V31H48Z',main)+r(48,10,14,2,hi)+r(49,13,16,10,ink)+r(51,14,12,7,glass)+cab(62,12)+(crew[0]?crewFace(0,50,11,12):rider('Duck',50,11,12))+r(48,22,20,2,hi)+r(48,28,24,3,lo)+r(50,24,5,2,ink)+r(70,23,4,3,cream)+r(69,29,8,3,steel);
 let body,wheels;
 switch(model){
 case 'Taxi':case 'Patrol':{
  const taxi=model==='Taxi',base=taxi?main:hi;
  body=p('M2 33V20H13L23 9H49L61 20H71V22H76V33Z',ink)+
   p('M5 31V22H15L24 11H48L59 22H70V24H74V31Z',taxi?main:lo)+
   p('M17 21L25 12H47L57 21Z',glass)+r(34,12,3,10,ink)+passengers(16,10,10,11)+r(20,21,36,11,base)+
   r(5,22,11,2,hi)+r(58,22,11,2,base)+lamp(4,24)+r(70,24,5,3,cream)+r(69,30,8,2,steel);
  if(taxi){
   body+=r(27,2,18,8,ink)+r(29,4,14,4,cream)+r(32,5,8,2,ink)+
    repeatArt(11,i=>r(16+4*i,22+i%2*3,4,3,ink))+r(26,30,26,2,lo)
  }else body+=flash(28,4)+r(4,27,68,3,'#407bf2')+p('M37 17L40 22H46L42 26L44 32L37 29L31 32L33 26L28 22H34Z',ink)+p('M37 20L40 24H43L40 26L41 29L37 27L34 29L35 26L32 24H35Z',gold);
  wheels=wheel(15,8)+wheel(61,8);break
 }
 case 'Medic':case 'Trash':case 'Semi':case 'Tow':{
  body=lorry();
  wheels=wheel(13,8)+wheel(62,8);
  if(model==='Medic'){
   body+=r(1,4,47,30,ink)+r(3,6,43,25,main)+r(4,8,41,2,'#a3ddef')+r(3,21,43,5,lo)+r(47,23,21,3,lo)+r(17,10,17,17,main)+r(22,11,6,15,lo)+r(17,16,16,5,lo)+flash(46,3)+lamp(5,6)+lamp(39,6)
  }else if(model==='Trash'){
   body+=p('M0 4H41L48 11V33H9L2 20Z',ink)+p('M3 6H39L46 12V30H11L5 20Z',lo)+r(5,7,34,3,hi)+r(8,12,34,14,main)+r(7,10,3,13,dark)+repeatArt(3,i=>r(33+4*i,12,2,14,lo))+p('M21 10H25L30 18H24L26 16L23 14L20 19H15Z M15 18H21L18 22H23V26H15L12 22Z M25 20H31L33 25H26V28L22 24Z',ink)+r(0,27,10,4,steel);
   wheels+=wheel(30,7)
  }else if(model==='Semi'){
   body+=r(0,1,46,29,ink)+r(2,3,42,24,'#a5b7cd')+r(3,4,40,3,cream)+repeatArt(9,i=>r(4+i*4,7,2,17,'#647792'))+r(2,17,42,5,lo)+r(2,17,42,2,main)+r(44,0,4,31,ink)+r(45,1,2,27,steel)+r(51,3,11,5,lo)+r(52,3,8,2,hi);
   wheels+=wheel(30,8)+wheel(46,7)
  }else{
   if(crew.length>1){
    body+=r(2,27,46,5,main)+p('M2 0H13L46 15V22L10 6H2Z',ink)+p('M4 2H12L44 16V19L10 4H4Z',gold)+
     r(3,4,2,10,steel)+r(1,4,6,4,lo)+p('M3 12H6V16H4V19H0V17H-2V15H1V16H3Z',gold)+
     repeatArt(5,i=>r(18+5*i,28,3,3,gold))+r(51,3,10,5,ink)+r(53,4,6,4,'#ff9c1a')
   }else body+=r(2,27,46,5,main)+r(30,19,16,8,lo)+p('M9 5L15 1L46 22L39 28Z',ink)+p('M12 6L15 4L43 23L40 25Z',gold)+r(10,6,2,11,steel)+r(8,6,7,4,lo)+p('M10 15H13V20H7V17H4V22H6V24H14V22H16V17Z',gold)+repeatArt(5,i=>r(18+5*i,28,3,3,gold))+r(51,3,10,5,ink)+r(53,4,6,4,'#ff9c1a')
  }
  body+=crewRack();
  break
 }
 case 'Bike':{
  deck='';wheels=wheel(17,10,main)+wheel(61,10,main);
  body=p('M5 16H25L35 22L40 14H53L59 22L48 34H30L19 22H5Z',ink)+p('M8 17H24L31 22H16Z M35 25L41 16H51L54 21L45 31H34Z',main)+p('M43 17H51L49 21H39Z',hi)+p('M51 8H56L66 31H61Z',steel)+r(51,10,10,6,cream)+r(47,8,9,3,ink)+r(11,29,31,4,steel)+r(8,29,6,5,dark)+r(33,20,6,7,dark)+r(39,11,10,3,dark);
  if(crew.length){
   body+=r(5,15,36,4,ink)+r(7,18,27,2,lo)+crew.map((card,i)=>{
    const x=crew.length>3?44-11*i:34-15*i,y=crew.length>3?4:i===1?0:2;
    return r(x+2,y+11,10,6,dark)+r(x+3,y+13,8,2,main)+crewFace(i,x,y,crew.length>3?11:15)
   }).join('')
  }else body+=rider('Monkey',23,4,18)+r(25,4,13,3,main)+r(28,2,8,3,hi);
  break
 }
 case 'Rocket':{
  deck='';wheels='';
  body=p('M2 21L19 14V28Z','#ff6436')+p('M6 21L24 17V25Z',gold)+r(15,13,10,16,ink)+p('M21 13L16 2H28L42 10H55L69 14L78 21L69 28L55 32H42L28 40H16L21 29Z',ink)+p('M24 14L20 4H27L42 13V29L27 38H20L25 27Z',lo)+p('M23 16L34 12H55L66 15L74 21L66 27L55 30H34L23 26Z',hi)+p('M22 23H69L58 29H34L22 26Z',main)+p('M64 15L74 21L64 27Z','#ff5c59')+d(48,21,9,ink)+d(48,21,7,glass)+(crew.length?d(46,19,3,cream):rider('Monkey',42,15,12))+r(26,13,4,15,lo)+r(16,16,3,10,main);
  if(crew.length){
   const riders=crew.map((c,i)=>{
    const x=40+(i-(crew.length-1)/2)*(crew.length>5?12:14);
    return '<g class="rocketRider">'+portrait(c.animal,x-7,0,14)+
     r(x-5,12,4,3,ink)+r(x+1,12,4,3,ink)+r(x-4,12,2,2,cream)+r(x+2,12,2,2,cream)+'</g>'
   }).join('');
   body+=riders
  }
  break
 }
 case 'Monster':{
  // Lifted pickup, exposed cross braces and tractor tires with chunky lugs.
  const metal='#a5b5d1',trim='#9235cf';
  const tire=x=>'<g transform="translate('+x+' 37)">'+
   d(0,0,14,ink)+'<g class="hub">'+repeatArt(12,i=>'<g transform="rotate('+30*i+')">'+r(-3,-16,6,5,ink)+r(-2,-15,4,3,'#414159')+'</g>')+
   d(0,0,11,'#38364c')+d(0,0,9,ink)+d(0,0,7,main)+d(0,0,5,dark)+
   repeatArt(6,i=>'<g transform="rotate('+60*i+')">'+r(-1,-5,2,2,metal)+'</g>')+d(0,0,2,metal)+'</g></g>';
  deck=r(14,25,54,4,ink)+r(16,36,51,4,ink)+r(25,37,34,1,metal)+r(37,34,9,8,dark)+
   p('M25 28H31L51 37H45Z M59 28H53L33 37H39Z',trim)+
   repeatArt(2,i=>'<g transform="translate('+(i?52:29)+' 25) skewX('+(i?23:-23)+')">'+r(-1,0,6,12,ink)+r(1,0,2,11,metal)+repeatArt(4,j=>r(-1,1+j*3,6,1,main))+'</g>');
  body=r(6,10,22,7,ink)+r(8,12,18,3,lo)+
   p('M3 13H22V5H25V2H51V5H55V9H59V13H75V15H80V24H58V28H23V24H4Z',ink)+
   p('M6 15H24V6H27V4H50V7H54V11H57V15H74V17H78V22H55V25H25V22H6Z',main)+
   r(24,5,28,11,ink)+cab(50,5)+r(26,6,24,8,'#367597')+passengers(24,4,8,9)+
   r(26,2,24,2,hi)+r(5,14,70,2,hi)+r(25,23,31,3,lo)+
   p('M7 17H22L31 21H37L29 17H38L46 20H50L44 17H60L55 22H48L44 25H29L22 21H6Z',trim)+
   p('M32 17H39L44 20H40L44 22H36Z',hi)+r(3,16,5,5,ink)+r(4,16,3,3,'#ff4836')+
   r(72,16,7,5,ink)+r(73,17,5,2,cream)+r(74,22,8,3,metal)+r(2,22,7,3,metal)+
   repeatArt(2,i=>r(i?59:9,20,15,3,ink)+r(i?60:10,19,13,2,main))+
   repeatArt(2,i=>r(11+i*6,4,5,10,ink)+r(12+i*6,5,3,8,steel)+r(12+i*6,5,1,8,cream)+r(11+i*6,3,5,2,dark));
  wheels=tire(16)+tire(66);break
 }
 case 'Limo':{
  // Stretch body with a long privacy cabin, chrome pillars and a separate chauffeur window.
  const black='#0b0d1b',enamel='#1b1f34',chrome='#afbed5',reflection='#505571';
  const pane=(x,w)=>'<g transform="translate('+x+' 14)">'+r(0,0,w,8,'#142440')+
   r(0,0,w,3,'#354969')+p('M1 8L8 0H12L5 8Z','#4e6a89')+r(0,0,w,1,'#7296ac')+'</g>';
  const rim=x=>'<g transform="translate('+x+' 33)">'+d(0,0,8,black)+d(0,0,6,'#35374a')+d(0,0,5,hi)+
   d(0,0,4,black)+'<g class="hub">'+repeatArt(6,i=>'<g transform="rotate('+i*60+')">'+r(-.6,-4,1.2,4,chrome)+'</g>')+d(0,0,2,main)+'</g></g>';
  deck=r(3,30,130,5,black);
  body=passengers(38,-1,12,14)+
   p('M1 33V20H14L24 11H92L107 20H128V21H134V24H136V33Z',black)+
   r(24,11,69,1,hi)+r(23,12,71,1,reflection)+r(37,10,52,2,black)+r(38,11,50,1,main)+
   p('M14 21L24 12H30L24 22H14Z',reflection)+p('M16 21L25 13H28L22 21Z','#203c58')+
   r(26,14,5,8,enamel)+r(28,16,1,4,main)+
   repeatArt(4,i=>pane(32+13*i,12))+
   p('M85 14H93L105 22H85Z','#35516f')+p('M86 21L92 14H94L96 16L91 21Z','#7091a8')+
   p('M92 13H95L108 21H104Z',chrome)+r(83,14,1,8,main)+
   r(2,21,22,1,chrome)+r(106,21,23,1,chrome)+r(2,22,131,1,hi)+
   r(2,23,131,2,reflection)+r(3,25,129,6,enamel)+r(3,25,128,1,main)+r(26,31,80,1,reflection)+r(27,33,78,1,chrome)+
   repeatArt(4,i=>r(30+13*i,26,1,6,black))+r(82,26,1,6,black)+r(104,26,1,6,black)+
   r(33,27,5,1,hi)+r(77,27,4,1,hi)+r(85,27,4,1,hi)+r(98,19,6,3,black)+r(99,19,4,1,chrome)+
   r(1,23,6,6,'#901735')+r(1,23,5,3,'#ff3a45')+r(1,23,4,1,'#ffb095')+r(0,30,10,3,chrome)+
   r(125,23,7,4,hi)+r(125,25,2,2,'#ffa622')+r(132,22,2,9,main)+r(129,30,7,3,chrome)+
   r(126,18,1,3,main)+d(126,17,1.6,main)+d(126,17,.65,hi);
  wheels=rim(18)+rim(115);break
 }
 case 'Sleigh':{
  const team=crew.length?crew.map(c=>c.animal):['Tiger','Duck'].map(name=>animals.findIndex(a=>a.name===name));
  return sleighProfile(team)
 }
 case 'Scout':{
  // School bus with a long nose, stop paddle, warning lights and black rub rails.
  body=p('M2 33V8H4V5H8V3H54V5H58V9H60V12H62V17H64V20H73V22H76V29H78V34H2Z',ink)+
   p('M4 31V9H6V7H9V5H53V7H56V11H58V16H60V22H72V24H74V31Z',main)+
   r(9,5,43,2,hi)+r(4,9,52,2,'#ff9f0b')+r(4,28,70,2,main)+r(4,30,70,1,lo)+r(4,31,70,1,'#bc560e')+
   lamp(6,6)+lamp(49,6)+r(16,5,27,4,ink)+r(18,6,7,2,main)+r(34,6,7,2,main)+r(28,5,2,4,cream)+r(27,6,1,1,cream)+
   r(4,10,54,12,ink)+windowRow(5,11,12)+cab(54,10)+passengers(5,9,12,12)+
   r(4,21,49,2,main)+r(4,23,57,2,ink)+r(4,27,57,1,ink)+r(5,25,54,1,hi)+
   r(52,21,2,10,ink)+r(57,21,2,10,ink)+r(54,22,3,8,'#33708a')+r(54,22,3,3,glass)+
   r(62,22,9,2,hi)+r(70,25,4,3,cream)+r(73,29,4,3,steel)+r(0,30,9,3,ink)+r(1,30,6,2,steel)+r(2,23,3,4,'#ff4231')+
   p('M31 19H39L42 22V29L39 32H31L28 29V22Z',ink)+p('M32 20H38L41 23V28L38 31H32L29 28V23Z',cream)+
   p('M32 21H38L40 23V28L38 30H32L30 28V23Z','#ed3031')+'<g transform="translate(-5 24)">'+label('STOP',0,3,'#fff',9)+'</g>';
  wheels=wheel(15)+wheel(63);
  break
 }
 case 'Neon':{
  // Low open cockpit, swept fins, spoiler and a four-color racing stripe.
  const spectrum=['#ff4274','#ffb12b','#4ef78e','#4dbbff'];
  body=p('M1 10H16V14H12V20H18V16H25V13H51V15H56V18H60V21H68V23H73V26H76V31H78V34H1V30H4V23H7V15H1Z',ink)+
   r(2,11,12,2,'#ff7ae6')+r(8,14,2,7,main)+r(17,17,37,8,dark)+
   passengers(12,9,11,12)+p('M53 12H56V15H59V18H62V21H65V24H57V19H55Z',ink)+
   p('M55 14H56V16H58V19H61V21H58V19H56Z',glass)+
   p('M6 24H10V20H20V22H46V21H64V23H69V25H72V27H74V31H5Z',main)+
   p('M6 28H25V30H45V28H54V26H74V31H6Z',lo)+r(26,32,25,2,'#ff65df')+
   r(11,20,9,2,hi)+r(48,21,14,2,hi)+r(5,23,5,3,'#ff305f')+
   (repeatArt(4,i=>'<g transform="translate('+(23+i*6)+' 0)">'+p('M0 31L6 22H12L6 31Z',spectrum[i])+'</g>'))+
   r(69,26,5,2,cream)+r(68,31,9,1,glass)+r(2,31,7,1,'#ff7ae6');
  wheels=wheel(16,8,'#ff58cf')+wheel(60,8,'#59e5ff');
  break
 }
 case 'Grove':{
  // Open safari roof, spare tire, knobby wheels and a paw on the door.
  body=r(1,14,9,16,ink)+r(2,16,3,12,dark)+repeatArt(3,i=>r(1,16+i*5,7,2,'#495467'))+
   r(9,6,3,19,ink)+r(31,6,3,19,ink)+r(52,6,3,19,ink)+cab(54,10)+
   p('M5 9V5H9V3H53V5H59V9Z',ink)+r(8,5,48,2,'#f7d681')+r(10,4,41,1,cream)+r(10,7,44,2,'#867040')+
   passengers(9,9,11,12)+
   p('M6 20H62V18H71V20H75V27H77V32H7Z',ink)+r(9,22,63,8,main)+r(61,20,10,2,hi)+
   r(10,22,46,2,hi)+r(10,29,56,2,lo)+p('M22 22H30L25 30H18Z M44 30L51 22H57L50 30Z','#219464')+
   r(26,31,23,2,'#ecbd62')+r(69,22,4,4,cream)+r(73,26,3,4,steel)+
   repeatArt(2,i=>'<g transform="translate('+(7+i*43)+' 0)">'+p('M0 30V26H3V23H18V26H21V30Z',ink)+r(4,24,13,2,'#387367')+'</g>')+
   r(32,19,12,12,ink)+r(33,20,10,10,'#f8e3a0')+
   r(34,22,2,2,lo)+r(37,21,2,2,lo)+r(40,22,2,2,lo)+r(36,25,4,1,lo)+r(35,26,6,3,lo);
  wheels=wheel(17,10,'#e3bb71')+wheel(60,10,'#e3bb71');
  break
 }
 case 'Solar':{
  // Steel vault truck with stacks of gold and a heavily plated cab.
  body=r(2,5,49,28,ink)+r(4,7,45,23,main)+r(4,7,45,2,hi)+r(4,25,45,5,lo)+
   p('M49 34V10H65V13H68V17H71V21H75V29H78V34Z',ink)+p('M51 30V12H64V15H66V19H69V23H73V30Z',main)+
   r(52,13,9,10,ink)+r(53,14,7,8,'#296a91')+p('M53 14H60L53 21Z',glass)+r(54,14,4,1,cream)+cab(61,12)+r(51,25,22,5,lo)+r(53,24,6,2,hi)+r(70,24,4,3,cream)+r(71,30,6,2,steel)+
   r(5,9,43,12,ink)+windowRow(6,10,10)+passengers(6,9,10,11)+r(5,20,43,2,steel)+
   repeatArt(4,i=>r(7+12*i,26,2,2,hi))+r(0,28,7,4,ink)+r(1,28,5,2,'#ef4759')+
   repeatArt(3,i=>'<g transform="translate('+(9+i*12)+' '+[3,1,4][i]+')">'+r(0,0,12,6,ink)+r(1,1,10,4,'#db8712')+r(1,1,10,2,gold)+r(3,1,3,2,cream)+'</g>')+
   d(37,27,8,ink)+d(37,27,7,'#b36a1d')+d(37,26,6,gold)+d(37,26,4,'#f69518')+
   r(36,23,2,6,cream)+r(34,25,6,2,cream)+r(45,25,3,5,steel);
  wheels=wheel(12,7)+wheel(24,7)+wheel(62,8);
  break
 }
 case 'Blaze':{
  // Ladder engine with a single large star on the equipment locker.
  body=p('M2 34V9H46V6H65V8H69V12H71V17H74V29H77V34Z',ink)+
   r(4,11,42,19,main)+r(47,8,18,22,main)+r(65,11,3,19,main)+r(68,19,4,12,main)+
   r(5,11,58,12,ink)+windowRow(6,12,13)+cab(63,11)+passengers(6,10,13,13)+
   r(4,22,66,2,main)+r(4,24,68,3,cream)+r(4,27,68,4,lo)+r(47,9,18,2,hi)+
   repeatArt(3,i=>r(4,23+i*3,7,1,steel))+r(45,23,2,8,ink)+r(69,25,4,3,'#fff692')+r(72,30,4,2,steel)+
   r(1,2,48,8,ink)+r(2,3,46,1,cream)+r(2,7,46,2,steel)+repeatArt(8,i=>r(2+6*i,4,2,3,'#b4dbea'))+
   r(51,2,12,5,ink)+r(53,3,8,3,'#ff274f')+r(54,3,3,2,'#fff4e9')+
   r(26,21,18,13,ink)+r(27,22,16,10,'#be2946')+
   p('M35 19L37 24H43L38 27L40 33L35 30L30 33L32 27L27 24H33Z',gold)+r(34,24,2,3,cream);
  wheels=wheel(16,8)+wheel(60,8);
  break
 }
 }
 return sprite(model==='Limo'?'0 -3 136 45':model==='Monster'?'0 0 83 54':'0 0 78 42',deck+'<g class="suspension">'+body+'</g>'+wheels,'pony coach')
}
// A fixed percentage drives the simulation. Players see the trigger and the
// actual change in the current surge, which varies by route, turn and hand.
function surgeRule(rate,when,first=1,unit=''){return {rate,when,first,unit}}
const threats=[
 ['Wildfire','#ff7149',surgeRule(10,'for each turn after the first',2)],
 ['Rockslide','#e69b6d',surgeRule(15,'for each animal with 3★ or more',1,'qualifying animal')],
 ['Tornado','#b09cff',surgeRule(20,'for each Bird you play',1,'Bird')],
 ['Tidal Wave','#43d7ff',surgeRule(100,'every third turn',3)],
 ['Blizzard','#a7eeff',surgeRule(15,'for each 1★ animal you play',1,'1★ animal')],
 ['Meteor Rain','#ff9670',surgeRule(30,'on even turns',2)],
 ['Eruption','#ff593b'],['Supercell','#cd8aff'],['Megaflood','#47ddff']
];
// The original six names are part of the card guide's import keys.
// The original six assignments remain as import keys only. Encounters have no equipped mods.
const threatGroups=['Outer space','Villains','Monsters','Hauntings','Chaos','Strange events','Road terrors','Wild weather'];
const threatAdditions=[];
function threat(name,short,color,type,power,site,weather,text,score,speed){
 const hazard=threats.length;
 threats.push([name,color,text]);
 threatAdditions.push({hazard,name,short,type,power,site:typeof site==='number'?starterSites[site]:site,weather,score,speed})
}
// Score in spaces before hand Frenzy. Only the stated side ever gets the adjustment.
threat('Alien Invasion','Aliens','#93ff91',3,1,harbor,'beam','Your second card loses 1 Power.',x=>!x.i&&x.middle?-1:0);
threat('Black Hole','Black Hole','#ce94ff',2,2,0,'void',surgeRule(12,'for each stop you’ve passed',2,'stop'),null,(h,s)=>12*gate);
threat('AI Uprising','AI','#61ecff',4,13,3,'pixel',surgeRule(30,'if you play 3 or more families'),null,(h,s)=>new Set(h.map(c=>c.type)).size>=3?30:0);
threat('Time Rift','Rift','#6bffdd',1,6,1,'void',surgeRule(15,'for each Echo',1,'Echo'),null,(h,s)=>s.echoCount*15);
threat('Solar Flare','Solar','#ffc451',1,7,6,'ember',surgeRule(25,'for each orange card you play',1,'orange card'),null,(h,s)=>25*h.filter(c=>c.s===3).length);
threat('Moon Crash','Moon','#d0d5ff',0,1,0,'meteor',surgeRule(40,'if your last animal has 3★ or more'),null,(h,s)=>h.at(-1).base>=3?40:0);

threat('Evil Dictator','Dictator','#ff827e',0,14,trap,'banners','Drops 1 & 3 become Roadblocks. Each pushes your ride back 4% of the route.');
threatAdditions.at(-1).block={at:[0,2],name:'Barricade',desc:'Move back 4% of the route.',action:routeAction(({shift})=>shift(0,-Math.ceil(finishSpace*.04)))};
threat('Mad Scientist','Mad Lab','#8cf569',2,1,7,'bubbles','Drops 2 & 4 become Roadblocks. Your next card moves you backward.');
threatAdditions.at(-1).block={at:[1,3],name:'Reverser',desc:'Your next card moves you backward.',action:()=>sides[0].reverse=true};
threat('Pirate King','Pirate','#ffbd62',3,2,harbor,'coin','Drops 1 & 2 become Roadblocks. Each steals one of your redraws.');
threatAdditions.at(-1).block={at:[0,1],name:'Ambush',desc:'Lose 1 redraw.',action:routeAction(({bus})=>bus.redraws=Math.max(0,bus.redraws-1))};
threat('Vampire Lord','Vampire','#ff6b99',4,13,3,'bats','Your red cards lose 2 Power.',x=>!x.i&&x.c.s===1?-2:0);
threat('Evil Chef','Chef','#ffb591',3,7,5,'ember','Your Fish lose 2 Power.',x=>!x.i&&x.c.type===3?-2:0);
threat('Florida Man','Gator','#87ec8e',2,7,4,'spray',surgeRule(20,'for each Reptile you play',1,'Reptile'),null,h=>20*h.filter(c=>c.type===2).length);

threat("Harambe's Revenge","Harambe",'#ffb986',0,2,8,'stone','All Mammals become white 1★ Children (Human) for this route.');
threatAdditions.at(-1).children=true;
threat('Kraken','Kraken','#f695ff',3,1,harbor,'spray','Your blue cards lose 2 Power.',x=>!x.i&&x.c.s===0?-2:0);
threat('Sandworm','Worm','#ffce73',2,7,0,'sand',surgeRule(40,'if your last card has fewer stars than your first'),null,(h,s)=>h.at(-1).base<h[0].base?40:0);
threat('Dragon','Dragon','#fa754a',2,1,7,'ember',surgeRule(50,'if your last animal has 3★ or more'),null,(h,s)=>h.at(-1).base>=3?50:0);
threat('Yeti','Yeti','#9debff',0,14,2,'snow','Your 1★ cards lose 1 Power.',x=>!x.i&&x.c.base===1?-1:0);
threat('Hydra','Hydra','#79f5a9',2,2,trap,'bubbles',surgeRule(15,'each time you switch families in this hand',1,'switch'),null,(h,s)=>15*h.filter((c,j)=>j&&c.type!==h[j-1].type).length);

threat('Zombie Horde','Zombies','#b2f27b',0,7,8,'bubbles',surgeRule(15,'for each redraw this turn',1,'redraw'),null,(h,s)=>(s.thisTurn||0)*15);
threat('Windows Update','Update','#65ccff',1,1,1,'pixel',surgeRule(45,'on odd turns'),null,()=>turn%2?45:0);
threat('Haunted Doll','Doll','#ff99be',4,13,2,'void','Your 2★ cards lose 1 Power.',x=>!x.i&&x.c.base===2?-1:0);
threat('Grim Reaper','Reaper','#c796ff',1,7,6,'mist','Your last card loses 2 Power.',x=>!x.i&&x.last?-2:0);
threat('Cursed Mummy','Mummy','#efe49c',4,1,0,'sand','Your first card loses 1 Power.',x=>!x.i&&x.first?-1:0);
threat('Karen','Karen','#ff85bf',1,6,3,'banners',surgeRule(35,'if you play fewer than 3 animals'),null,h=>h.length<3?35:0);

threat('Dino Escape','Dinos','#ade656',2,7,7,'stone',surgeRule(20,'for each animal with 3★ or more',1,'qualifying animal'),null,(h,s)=>20*h.filter(c=>c.base>=3).length);
threat('Killer Bees','Bees','#ffdc55',4,13,honey,'bats','Your Birds lose 2 Power.',x=>!x.i&&x.c.type===1?-2:0);
threat('Serial Killer','Killer','#ff5865',1,7,4,'mist',surgeRule(15,'each time you switch colors in this hand',1,'switch'),null,h=>15*h.filter((c,j)=>j&&c.s!==h[j-1].s).length);
threat('Clown Car','Clowns','#ff867b',0,1,2,'banners',surgeRule(30,'if two animals have the same number of stars'),null,(h,s)=>new Set(h.map(c=>c.base)).size<h.length?30:0);
threat('Rat King','Rats','#ffd486',0,14,trap,'coin',surgeRule(25,'if your first animal has 1★ or 2★'),null,(h,s)=>h[0].base<=2?25:0);
threat('Sky Sharks','Sharks','#56d7ff',3,7,harbor,'twister',surgeRule(20,'for each Bird or Fish you play',1,'Bird or Fish'),null,(h,s)=>20*h.filter(c=>[1,3].includes(c.type)).length);

threat('Acid Rain','Acid','#bbff54',4,1,3,'spray','Your Insects lose 2 Power.',x=>!x.i&&x.c.type===4?-2:0);
threat('Mirror World','Mirror','#92d6ff',3,2,harbor,'pixel',surgeRule(25,'for each card matching your previous hand’s final color',2,'match'),null,(h,s)=>25*h.filter(c=>c.s===sides[0].last?.s).length);
threat('Crypto Crash','Crash','#ff9c48',3,7,5,'coin',surgeRule(25,'each time the next card has fewer stars',1,'decrease'),null,h=>25*h.filter((c,j)=>j&&c.base<h[j-1].base).length);
threat('Hungry Forest','Forest','#7efb87',4,13,8,'mist','Your Reptiles lose 2 Power.',x=>!x.i&&x.c.type===2?-2:0);
threat('Mutant Pizza','Pizza','#ffc662',0,1,4,'ember',surgeRule(25,'for each red card you play',1,'red card'),null,(h,s)=>25*h.filter(c=>c.s===1).length);
threat('Late Stage Capitalism','Capitalism','#84f9a8',2,7,1,'coin',surgeRule(10,'for every $5 you hold',1,'$5'),null,()=>10*Math.floor(Math.max(0,coins||0)/5));

