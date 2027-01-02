function glyphs(t,bold=false){
 const key=(bold?'b':'r')+t;
 if(pixelLabels.has(key))return pixelLabels.get(key);
 let path='',x=0;
 for(let l of String(t)){
 if(letters[l]) letters[l].match(/../g).forEach((n,y)=>{for(let i=0;i<5;i++) if(parseInt(n,16)&(16>>i))path+='M'+(x+i)+' '+y+'h'+(bold?1.6:1.18)+'v1.06H'+(x+i)+'Z'});
 x+=l===' '?3:bold?6.8:6.25}
 const result=[x-1,'<path fill="currentColor" d="'+path+'"/>'];
 if(pixelLabels.size>=128)pixelLabels.delete(pixelLabels.keys().next().value);
 pixelLabels.set(key,result);
 return result
}
function px(t,b=false){
 const revised=displayText.format(String(t));
 if(revised!==String(t)){
  const safe=v=>v.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const label=revised.toUpperCase(),[width,path]=glyphs(label,b);
  const art=[...label].every(c=>c===' '||Object.hasOwn(letters,c))?path:'<text x="0" y="6.5" font-size="7" font-family="monospace" font-weight="bold" fill="currentColor" textLength="'+width+'" lengthAdjust="spacingAndGlyphs">'+safe(label)+'</text>';
  return svg('0 0 '+width+' 7',art,'class="px" data-word-source="'+safe(String(t))+'" aria-label="'+safe(revised)+'" role="img" style="aspect-ratio:'+width+'/7"')
 }
 const [w,p]=glyphs(t,b);return svg('0 0 '+w+' 7',p,'class="px" aria-label="'+t+'" role="img" style="aspect-ratio:'+w+'/7"')}
all('[data-px]').forEach(el=>el.innerHTML=px(el.dataset.px,true));

const names=['Blue','Red','Green','Orange'];
const colors=['#2666d4','#d22647','#008254','#eb7212'],light=['#73bcff','#ff687c','#4ce1a7','#ffb343'];



































const shoe='<path fill="currentColor" d="M1 6h4v5H1zM5 1h4v6H5zM11 1h4v6h-4zM15 6h4v5h-4zM4 13h2v-2h2V9h4v2h2v2h2v5h-4v-1H8v1H4z"/>';
function back(){
 let p='',h=112;
 for(let i=0;i<11;i++)for(let j=0;j<16;j++){let x=8+i*6.4,y=8+j*6.4;if(y<=h-8)p+='<path d="M'+x+' '+y+'l3.2 3.2 -3.2 3.2 -3.2 -3.2Z" fill="'+((i+j)%2?'#9b2447':'#f4766b')+'"/>'}
 return '<div class="card">'+svg('0 0 80 '+h,'<rect x="3.5" y="3.5" width="73" height="'+(h-7)+'" rx="3" fill="#b62748"/>'+p+'<rect x="7" y="7" width="66" height="'+(h-14)+'" fill="none" stroke="#ffe4a0" stroke-width="2"/><g transform="translate(40 '+h/2+')"><path d="M0 -32L28 0L0 32L-28 0Z" fill="#791f42" stroke="#ffe9ac" stroke-width="3"/><path d="M0 -26L22 0L0 26L-22 0Z" fill="#c03648" stroke="#efa869" stroke-width="1.5"/><g transform="translate(-13 -10) scale(1.3)" color="#fff0bd">'+shoe+'</g></g>')+'</div>'
}
// Mirror eight-pixel rows for front views. Side views use all sixteen pixels.
const families=['Mammals','Birds','Reptiles','Fish','Insects'];
// These route-only IDs never enter the permanent deck, pack or upgrade pools.
const WHITE=-1,HUMAN=-1,CHILD=-1;
const GRAY=-2,YELLOW=-3,NOFAMILY=-2;
names[GRAY]='Gray';colors[GRAY]='#62657c';light[GRAY]='#d9d3f1';
names[YELLOW]='Yellow';colors[YELLOW]='#e7ad18';light[YELLOW]='#ffe984';
families[NOFAMILY]='None';
// Keep ids stable across local saves and cloud resumes. Never add route-only animals to the draft pool.
const formKeys=['Bones','Panther','Raptor','Roll','Rock','Fossil','Zombie','Splat','Alien','Puddle','Ash','Lizard','Bee','Mummy'];
const firstFormId=-10;
function routeFormKey(id){return formKeys[firstFormId-id]}
const formNames={Bones:'Fish Bones',Roll:'Toilet Roll',Splat:'Bug Splat',Lizard:'Lava Lizard',Bee:'Worker Bee'};
function specialForm(c,kind,n,suit=c.s,type=c.type){
 const id=formKeys.indexOf(kind);
 if(id<0)throw Error('Unknown route animal '+kind);
 return Object.assign(c,{s:suit,type,animal:firstFormId-id,species:'route:'+kind,
   base:n+(c.handBonus||0),rank:n,extraStars:0,key:kind,paint:-1,shop:false,
   form:kind,name:formNames[kind]||kind})
}
function isRouteCopy(c){return isChild(c)||!!c.routeOverride||!!c.form&&c.form!==c.origin?.form}
function swampHat(){
 return '<g transform="translate(31 27) rotate(10 12 6)"><path fill="#241935" d="M4 0H20V9H24V13H0V9H4Z"/><path fill="#8a4121" d="M6 2H18V10H6Z"/><path fill="#fec04d" d="M6 6H18V9H6Z"/><path fill="#c06c30" d="M2 10H22V12H2Z"/></g>'
}

const isChild=c=>c?.animal===CHILD;
names[WHITE]='White';colors[WHITE]='#f5fbff';light[WHITE]='#f5fbff';families[HUMAN]='Humans';
const typeName=i=>families[i].replace(/s$/,'');
// Keep pairs separate so a partial match cannot spend a bonus or advance a counter.
const pairStart=families.length+names.length;
const colorSlot=(s,type)=>s<0||type<0?-1:type==null?families.length+s:pairStart+s*families.length+type;
const targets=[...families,...names.map(color=>color+' cards'),
 ...names.flatMap(color=>families.map(family=>color+' '+family))];
const targetName=t=>targets[t].replace(/s$/,'');
const cardTargets=c=>c.type<0||c.s<0?
 [c.type,colorSlot(c.s)].filter(i=>i>=0):[c.type,colorSlot(c.s),colorSlot(c.s,c.type)];
const nextBoost=(t,n)=>'Your next '+targetName(t)+' moves '+n+' extra '+(n===1?'space.':'spaces.');
function targetedAbility(key,target,n){
 if(key==='Salmon')return {target,summary:'Next '+targetName(target)+' +'+n,text:nextBoost(target,n)};
 return {target,summary:targets[target]+' +'+n+' this route',text:'Your '+targets[target]+' gain +'+n+' for the rest of this route.'}
}
const animals=[
 ['Fox',0,'#eb6c26','#ffbb49','#fff6de',[
 '.##.....','.#a#....','.#ab#...','.#awb###','.#awbaaa','.#baaaaa','.#aaaaaa','#aa##aaa','#wa##aab','#wwaaabb','.#wwawww','..#www##','...#ww##','....#www','.....###']],
 ['Rabbit',0,'#fff9ec','#ee96a0','#d5c7cd',[
 '..###...','.#aaa#..','.#aba#..','.#aba#..','.#aba#..','.#aba###','..#aaaaa','.#aaaaaa','#aaaaaaa','#aa##aaa','#aa##aaa','#bbaaaab','.#aaaaa#','..#waaaa','...#wwww','....####']],
 ['Bear',0,'#a75c36','#643645','#ffdb91',[
 '..###...','.#aaa###','#abbb#ba','#abbaaaa','#aaaaaaa','.#aaaaaa','.#aaaaaa','#aa##aaa','#aa##aww','#aaaaaww','#aaaaw##','.#aaaww#','..#baaww','...#bbbb','....####']],
 ['Owl',1,'#935146','#ffbc3b','#fff7cd',[
 '#......#','#a#..##a','#aa##aaa','#aaaaaaa','#awwwaaa','#wwwwwaw','#wbbbbw#','#wb##bw#','#wb##bwb','#awwwwab','.#aaaaba','.#aawaww','..#aawaw','...#aaaw','....####']],
 ['Duck',1,'#ffd043','#ff8231','#fff39f',[
 '......##','....##ww','...#wwaa','..#waaaa','.#waaaaa','.#aaaaaa','.#aa##aa','.#aa##aa','.#aaaaaa','..#aaa##','..#aa#bb','...##bbb','...#bb##','....##bb','......##']],
 ['Penguin',1,'#344971','#ffae35','#fff6df',[
 '.....###','...##aaa','..#aaaaa','.#aaaaaa','.#aawwwa','#aawwwww','#aww##ww','#aww##ww','#awwwwwb','#awwwwbb','#aawwwwb','.#awwwww','.#aawwww','..#aawww','...#####']],
 ['Snake',2,'#6cb943','#c9ec55','#ffe780',[
 '....####','..##abba','.#aaaaab','#abaaaaa','#awwaaaa','#a##aaaa','.#aaabaa','..#bba##','...#bbb#','....###b','..##aaa#','.#ab#aaa','#aaab###','#babaaaa','.#######']],
 ['Turtle',2,'#92d84f','#217653','#ffcf5b',[
 '................','................','....#####.......','...#aabaac#.....',
 '..#aabbbbac####.','..#bbaccbb#aaaa#','.#acbaaaab#aW#a#','.#aabbcbbbaaa#a#',
 '#bbbbbbbbbb#aaa#','.#wwwwwwwwwa###.','..#aaaaaaaac#...','..#ac#####aa#...',
 '.#aac#...#aac#..','.####.....###...','................','................']],

 ['Gecko',2,'#41be99','#c5ec52','#fbd447',[
 '..###...','.#www#..','#ww#ww##','#ww#wwaa','.#wwwaab','..#aaaaa','#..#ab##','b##baaa#','.#aaaaaa','.#a#baaa','#b##aaab','...#bbba','..#a####','.#ab#...','..##....']],
 ['Salmon',3,'#ef685f','#336782','#ffe3bb',[
 '................','................','.......###......','......#bb#......',
 '....########..##','..##bbbbbbbb##b#','.#aaababaababbb#','#aw#aaaaaaaaab#.',
 '#aaaaaaaaaaaab#.','.##wwwwwwwabbbb#','..##wwwwww###bb#','....###ab#...###',
 '.......##.......','................','................','................']],
 ['Koi',3,'#fff4db','#f55028','#ffb73b',[
 '................','..........###...','.........#ww#...','......###ww#....',
 '....##aabb##..##','..##baaabbba##w#','.#bbbaaaabbaaww#','#a#baaabbaaaaw#.',
 '#aaaaabbbbaaa#..','.#aaawwbbaaaww#.','..##aawwbaa##aw#','....##aw###..###',
 '......##........','................','................','................']],
 ['Shark',3,'#629fe8','#33599f','#f5fcff',[
 '........#.......','.......#a#......','......#aa#......','......#aa#....##',
 '....##aaaa##.#b#','..##aaaaaaab#bb#','.#aaaaaababaabb.','##a##aaababaab#.',
 '#aaaaaaaaaaaab#.','.#ww#w#wwwwbbab#','..#wwwwwba####b#','...#####ba#...##',
 '........#b#.....','.........##.....','................','................']],
 ['Bee',4,'#ffbd2b','#523540','#c3f3fc',[
 '...##...','...#.#..','.....###','.##.#aaa','#ww#aaaa','#ww#abbb','#w#aaaaa','#w#a##aa','.##a##aa','#w#aaaaa','#w#bbbbb','.###aaaa','....#bbb','.....###','.......#']],
 ['Moth',4,'#c388e8','#704587','#ffdd88',[
 '.....#..','###...#.','#aa##..#','#waaab.#','#abbaab#','.#bwwab#','.#aawba#','..#abaaw','...#bbaw','..#aaba#','.#abba##','..#aa#.#','..#a#...','...#....']],
 ['Beetle',4,'#e64247','#962947','#fff2df',[
 '....#...','.....###','....#w##','...#w###','.#.#####','..#aaab#','.#awaaa#','#aw##aa#','#aa##ab#','#aaaaab#','#aa##ab#','.#a##ab#','.#aaaab#','#.##abb#','....####']],
 ['Chameleon',2,'#70c83d','#22966d','#ffe05a',[
 '....##..........','...#aa#.........','..#aba#.........',
 '.##aaa#..####...','.#www####abab#..','#aw#waaaababaa#.',
 '#aw#waaabababa#.', '#aaawaaaabaaaaa#','#a####aaabbbbaa#',
 '.#wwwwwb##aaa#a#','..##baaa##a##aa#','....#a#.#a#b#a#.',
 '...#aa#.#a#aaa#.','...###...#b###..','..........###...']],
 ['Macaw',1,'#f14e41','#2285cb','#ffc83e',[
 '......#####.....','....##aaaaa#....','...#aaaaawaa#...','..#aaww#wwaa#...',
 '.####wwwwaaa#...','#wwww#aaaaa#....','#ww##aaaabb##...','#w#.#aawbbbbb#..',
 '.#..#awwabbabb#.','....#awwbbbbbb#.','.....#awwwbbbbb#','......##wwa###b#',
 '......#.#bb#..##','.....##.#ab#....','.........#bb#...','..........###...']],
 ['Otter',0,'#ab633d','#744137','#ffda94',[
 '....####','..##aaaa','##aaaaaa','#baaaaaa','#aaa##aa','.##a##aw','.#aaaaww','.#aaww##',
 '#bawwww#','.##www#w','..#wwwww','...#awww','..#a#www','..#aa#ww','...##www','.....###']],
 ["Monkey",0,"#8c472e","#ffca83","#ffe0a5",[".....###","...##aaa","..#aaaaa","..#aabbb",".##abbbb","#baabbbb","#bab##bb","#bab##bb","#babbbww",".##abw#w","..#abwww","..#abw##","...#abww","....#abb",".....###"]],
 ["Tiger",0,"#ff8e1b","#ffbd38","#fff0d6",[".###....","#aaa####","#aw#aa##","#ww#aa##","#aaa#aaa",".#baaaaa",".#aa##ab","##aa##ab","#baaaaaa",".#b#aw##","##aawww#","#bb#aww#",".#aawww#","..##wwww","....####"]],
 ["Robin",1,"#895338","#f56028","#ffe795",["......####......","....##aaaa##....","...#aaaaaaaa#...","..#aaww#aaaa#...","..#aw##waaaa#...",".#wwb##bbbaaa#..","##wwbbbbbb#aaa#.","..#bbbbbbb#aaa#.","..#bbbbbbb#waaa#","..#bbbbbbb#aaww#","...#bbwwwww#aaa#","....##wwww#.#aa#","......####...###","......#..#......",".....##.##......"]],
 ["Goose",1,"#ffffff","#ff8927","#9bd5ec",[".......#####....","......#aaaaa#...",".....#aa##aaa#..","....##aa##aaw#..","..##bb#aaaaaw#..",".#bbbb#aaaaww#..","..#######aaw#...","........#aaw#...","........#aaw#...","........#aaw#...",".......#aaaw##..",".....##aaaaaww#.","....#aaaawwwww#.","....#awwwwwww#..",".....########..."]],
 ["Lizard",2,"#6bcb58","#288351","#ffe268",[".....###","...##aaa","..#awwaa","..#w##wa","..#awwaa","...#aaa#",".#..#ba#","#a##aaba",".#aa#aba","..##aaba","...#baba","..##aaba",".#aa#aaa","#a##.###",".#......"]],
 ["Iguana",2,"#90ca41","#24764b","#ffb44a",[".........#......","......#.#w#.#...","...#####ww##w#..","..#aaaaaabbbaa#.",".#aww#aabaabbb#.","#aaw##aa#baaaab#","#aaaaaawwaabbab#","#a###aawwaaa#ba#",".#aaaabbbbaa#ba#","..##abwwbbaaabb#","....#wwwbaabbbb#","....#bwbba#baaa#",".....#b#ba#b###.","......##aa#.....",".......###......"]],
 ["Guppy",3,"#66c9f5","#3768be","#ff9946",["................","................",".........##.....","......###a#..##.","....##aaab#.#ww#","...#aaaaaab#wwb#","..#awwaaaabwwww#",".#aa##aaabbawbb#",".#aaaaaabbbawww#","..#baaaabb#bwwb#","...##bbb#..#www#",".....#aa#...#ww#","......###....##."]],
 ["Clownfish",3,"#ff8227","#ffb134","#fff9e0",["................",".......####.....",".....##aaba#....","...##ww#abb#....","..#aa#ww#aa##.##",".#aaa#ww#aa#w#a#","#ab##a#w#aaa#wa#","#aa##a#w#aaa#wa#","#baaaa#w#aaa#wa#",".#aaa#ww#aa#w#a#","..#ba#ww#aa##.##","...##ww#abb#....",".....##aaa#.....",".......###......"]],
 ["Ant",4,"#cf4833","#791e36","#ff9761",["..#.....","...#....","....#.##",".....#aa","....#awa","....#a##","....#aaa","..#..###","...##.#b",".....#aa","..####bb",".#...#aa","...##abw","..#.#aaa",".....#bb","......##"]],
 ["Butterfly",4,"#bb76e8","#663eb1","#ffdc58",["......#.",".##...#.","#aa##..#","#awbba##","#bwwbaa#","#abbbaa#",".#baaaa#","..#bbbb#","..#aaaa#",".#aabaa#",".#awbaa#",".#awba##","..#aa#.#","...##..."]]
,
 ["Bison",0,"#8c4731","#512d32","#ffcf83",["##...###","#w###aaa","#waaaaab",".#aabbba","#aabbbbb","#abbawbb","#abb##bb",".#abbbbb","..#abbba",".##aaaaa","#bb#####","#ab#wwwb",".##bbbbb","...#baba","....####"]],
 ["Elephant",0,"#839add","#425589","#ffb4a4",["..####..",".#aaaa##","#aaaaaaa","#aawwaaa","#awwwbaa","#awwwba#","#awwwba#","#aawwbaa",".#aabba#","..##.##a",".....#aa","..##.#aa",".#aa##aa",".#baaaab","..#bbbb#","...####."]],
 ["Swan",1,"#fff8dc","#93b8e9","#ff7827",[".......####.....","......#aaaa#....",".....#a##aa#....","....#ww#baa#....","...#www#ba#.....","....###baa#.....","......#ba#....#.","......#ba#..##a#","......#ba###aa#.",".....#baaabaaa#.","....#baaaabaab#.","....#baaaabbb#..",".....#baabbb#...","......######....","..bbbbbbbbbbbb..","....wwww........"]],
 ["Ostrich",1,"#2d3955","#f5b077","#fff0d0",[".........###....","........#www#...","........#w#w#...","........#bbbbb#.","........#b##....","..#####.#b#.....",".#aaaaw##b#.....","#aawwaaa#b#.....","#waaaawaa#......",".#aaaaaa#.......","..######........","....#b#b#.......","....#b#b#.......","...#b#..#b#......","...#bb#.#bb#....","...####.####...."]],
 ["Crocodile",2,"#50ac56","#226558","#ffea9c",["................",".........##..#..","........#aa##a#.",".......#aw#aaa#.",".#######aa#aaab#","#aaaaaaaaaaaaab#","#abababbabaabbb#",".#wwwwwwwwww#bb#","..#.#.#.#.#.#bb#","..#wwwwwwwwwabb#","...#aaaaaaaaabb#","....#########bb#",".............##."]],
 ["T-Rex",2,"#48b790","#226477","#ffcc52",[".....########...","...##aaaaaaaa#..","..#aaaab#aaaab#.",".#aaaaaw##aaab#.","#a#a#aaaaaaabb#.","#aaaaaaaaaabb#..",".###w#w###aab#..","....#.#..#abb#..","......###waab#..",".....#wwwaabb#..","......###aaabb#.",".......#waaabb#.",".....##wwaab#b#.","....#b#waaab#b#.","......#waabb###.","......######...."]],
 ["Tuna",3,"#5486d9","#263e78","#fbd75e",["..........##....","........##b#..#.","......##bb#..#w#","....##bbbb###w#.","..##bbbbbabb#w#.",".#aaaabaaaaabw#.","#aw#aaabbaaabw#.","#a##aabbbbabbb#.","#aaaaaabaaaa#w#.",".##wwwwwwww#.#w#","...##wwwww#...#w",".....##ww#.....#",".......##......."]],
 ["Manta Ray",3,"#4568ae","#24346b","#afe5ef",["..##....",".#ab#...",".#ab#...","#aaab#..","#aaaab##","#aawaaba","#awwaaaa","#waaaabb",".#aaabbw","..#abbww","...#bbww","....##bb","......##",".......#",".......#",".......#"]],
 ["Mantis",4,"#8bc943","#23825a","#ffe467",[".#......","..#...##","...###aa","..#ww#ba","..#w##aa","...#baaa","....##bb",".##...#a","#aa###aa","#abaaaaa",".#ab###a","..#a#.#b","...##.#b",".....#ab","....#ab#","...###.."]],
 ["Stick Bug",4,"#b5783c","#78422e","#cce16c",["#.......",".#......","..#...##","...###wa",".....#b#","..##..#a",".#..###a","#....#ba","..###.#a",".#...##a",".#....#b","#...###a","...#..#a","..#...#b",".#....#a","#......#"]]
].map(([name,type,base,accent,detail,pattern])=>{
 const palette={'#':'#232337',a:base,b:accent,w:detail,c:"#469b45",W:"#fffef2"};
 let pixels='';
 pattern.forEach((row,y)=>[...row].forEach((key,x)=>{
 if(palette[key])pixels+='<path fill="'+palette[key]+'" d="M'+x+' '+y+'h1v1h-1Z'+(row.length===8?' M'+(15-x)+' '+y+'h1v1h-1Z':'')+'"/>'
 }));
 return {name,type,pixels}
});
// Slot names stay fixed for saved decks and card-guide IDs. Snapshot the old
// pixels first so the three Fish promotions take place simultaneously.
