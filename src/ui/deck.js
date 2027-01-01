function extraDeckFilters(){
 const shades=names.map((name,s)=>'<button aria-pressed="false" data-deck-color="'+s+'" style="--tone:'+light[s]+'">'+colorLabel(s)+'</button>').join('');
 const gem=collection.map(traitOf).find(Boolean)||enhancements[0];
 const toggle=(key,icon,label,tone)=>'<button data-attachment="'+key+'" aria-pressed="false" style="--tone:'+tone+'">'+icon+label+' <b></b></button>';
 return '<div class="deckOptions"><div class="deckColors" role="group" aria-label="Card colors">'+shades+'</div>'+
  '<div class="deckExtras" role="group" aria-label="Cards with an Imprint">'+toggle('trait',markers.gem(gem),'Imprints','#e1afff')+'</div></div>'
}
// Selections within a group are alternatives. Different groups narrow the results together.
function wireDeckFilters(grid,show){
 const familiesInDeck=all('#collection [data-type]'),shades=all('[data-deck-color]'),extras=all('[data-attachment]');
 const cells=[...grid.querySelectorAll('.mini')].map(el=>[el,collection[+el.dataset.index]]);
 const reset=$('#clearDeckFilters');
 const selected=b=>b.getAttribute('aria-pressed')==='true';
 function refresh(){
  const family=+familiesInDeck.find(selected).dataset.type;
  const colors=new Set(shades.filter(selected).map(b=>+b.dataset.deckColor));
  const upgrades=extras.filter(selected).map(b=>b.dataset.attachment);
  const counts=Array(familiesInDeck.length).fill(0),withUpgrade={trait:0};
  let total=0;
  for(const [el,c] of cells){
   const type=family<0||family===c.type;
   const color=!colors.size||colors.has(c.s);
   const upgraded=!upgrades.length||upgrades.some(key=>c[key]);
   if(color&&upgraded){counts[0]++;counts[c.type+1]++}
   if(type&&color){
    if(c.trait)withUpgrade.trait++
   }
   el.hidden=!(type&&color&&upgraded);
   if(!el.hidden)total++
  }
  familiesInDeck.forEach((b,i)=>b.querySelector('b').textContent=counts[i]);
  for(const b of extras)b.querySelector('b').textContent=withUpgrade[b.dataset.attachment];
  for(const row of grid.querySelectorAll('.colorRow')){
   const count=row.querySelectorAll('.mini:not([hidden])').length;
   row.hidden=!count;
   row.querySelector('.groupCount').textContent=count
  }
  reset.hidden=family<0&&!colors.size&&!upgrades.length;
  $('#deckTotal').textContent=reset.hidden?total:total+'/'+cells.length;
  grid.scrollTop=0;
  show(grid.querySelector('.mini:not([hidden])'))
 }
 for(const button of familiesInDeck)button.onclick=()=>{
  for(const b of familiesInDeck)b.setAttribute('aria-pressed',b===button);
  refresh()
 };
 for(const button of [...shades,...extras])button.onclick=()=>{
  button.setAttribute('aria-pressed',!selected(button));
  refresh()
 };
 reset.onclick=()=>{
  for(const b of [...shades,...extras])b.setAttribute('aria-pressed','false');
  familiesInDeck[0].click();
  familiesInDeck[0].focus({preventScroll:true})
 };
 refresh()
}


function animalProfile(c,from){
 return '<div class="profileCore">'+habitatArt(c.type,c.animal)+'<div class="profileTitle"><strong>'+tripText(c.name)+'</strong>'+animalStats(c,from)+'</div>'+moveLabel(c.base)+'</div>'+animalPowers(c)
}
function animalSummary(c,meta=''){
 return '<span class="animalSummary"><span class="summaryName"><strong>'+tripText(c.name)+'</strong>'+moveLabel(c.base)+'</span>'+animalStats(c)+animalPowers(c)+meta+'</span>'
}
function animalEntry(c,meta=''){
 return '<div class="catalogEntry well" style="--edge:'+light[c.s]+'">'+face(c)+animalSummary(c,meta)+'</div>'
}


function deckSheet(edit=null,reward=false,work=null){
 if(edit===1&&collection.length<=minDeck){
 closeSheet();enterShop()
 return
 }
 const editing=edit!==null,selected=new Set(),limit=work?work.max:edit===0?1:edit===1?Math.min(2,collection.length-minDeck):2;
 let dye=null;
 const heading=work?work.name.toUpperCase():editing?['COPY A CARD','RESCUE','RECOLOR CARDS'][edit]:'YOUR DECK';
 // Reuse the draw when inspecting the run or backing out of a sub-choice.
 const owner=work?.source||pendingPick?.owner||{};
 const choices=editing?editHand(owner,work?.block):null;
 const rows=editing?'<div class="tenCards editHand">'+choices.map(index=>{
  const c=collection[index];
  return '<button class="mini rewardPick" data-index="'+index+'" aria-label="'+describe(c)+'" aria-pressed="false">'+face(c)+'</button>'
 }).join('')+'</div>':names.map((name,s)=>{
 const cards=collection.flatMap((card,index)=>card.s===s?[{...card,index}]:[]).sort(byFamily);
 const cells=cards.map(c=>{
 const a=c,title=describe(c);
 return '<button class="mini'+(c.shop?' wild':'')+'" style="--s:'+colors[s]+'" data-index="'+c.index+'" data-family="'+a.type+'" aria-label="'+title+'" aria-pressed="false">'+svg('0 0 21 17',portrait(c.animal,2.5,1,16))+'<span class="miniName">'+a.name+'</span>'+trimArt(c)+'<small>'+typeName(a.type)+'</small><b class="miniMove">'+c.base+'</b></button>'
 }).join('');
 return '<div class="colorRow"'+(cards.length?'':' hidden')+'><span class="groupName">'+colorLabel(s)+'<b class="groupCount">'+cards.length+'</b></span><div class="cards">'+cells+'</div></div>'
 }).join('');
 const filters=['All',...families].map((name,i)=>'<button class="filter" aria-pressed="'+(i===0)+'" data-type="'+(i-1)+'">'+(i?familyMark(i-1):deckMark())+name+' <b></b></button>').join('');
 const dyePicker=edit===2?'<div id="dye" class="catalogColors" role="group" aria-label="New card color">'+names.map((name,s)=>'<button data-dye="'+s+'" style="--tint:'+light[s]+'" aria-pressed="false">'+name+'</button>').join('')+'</div>':'';
 const hint=work?work.desc:edit===2?'Permanently recolor one or two cards.':reward&&edit===0?'Add two permanent copies of one animal.':reward&&edit===1?'Permanently rescue up to '+limit+' animals from your deck.':editing?editText(edit)+'. Select cards below.':'';
 const head=editing?'<h2>'+px(heading,true)+'</h2><p>'+hint+'</p><div class="drawNote">'+choices.length+' drawn · '+collection.length+' in deck</div>':
  '<div class="deckHeading"><div class="deckActions">'+menuReturn('ok')+'</div><h2>'+deckMark()+px(heading,true)+'<span id="deckTotal" aria-live="polite"></span></h2><button class="key" id="clearDeckFilters" hidden>Reset</button></div><div class="filters" role="group" aria-label="Animal family">'+filters+'</div>'+extraDeckFilters();
 const foot=editing?'<div class="deckActions'+(edit===2?' dyeActions':'')+'"><button class="key" id="skip">Skip</button>'+dyePicker+'<button class="action" disabled id="apply"></button></div>':'';
 sheet('<div id="collection">'+head+'<div id="details" class="profile" role="status" aria-atomic="true"></div>'+(editing?rows:'<div class="deckGrid">'+rows+'</div>'+(collection.some(c=>c.shop)?'<div class="deckLegend"><span><b class="gold">◆</b> Pack animal</span></div>':''))+foot+'</div>',editing);

 const details=$('#details'),grid=$('.deckGrid');
 if(!editing&&collection.some(c=>c.trait||!isBasic(c)))details.classList.add('hasPowers');
 let shown=null;
 function preview(el){
  const c=collection[+el.dataset.index];
  const card=edit===2&&dye!==null?recolor(c,dye):c;
  if(shown===el&&details.dataset.shade===String(card.s))return;
  if(!editing){
   shown?.setAttribute('aria-pressed','false');
   el.setAttribute('aria-pressed','true')
  }
  shown=el;
  details.dataset.shade=card.s;
  details.style.setProperty('--accent',light[card.s]);
  details.innerHTML=animalProfile(card,c.s);details.scrollTop=0;
 }
 function promptCard(msg){
  shown=null;delete details.dataset.shade;
  details.style.removeProperty('--accent');
  details.innerHTML='<div class="profileHint">'+deckMark()+msg+'</div>'
 }
 for(const el of all('.mini')){
  el.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))preview(el)};
  el.onfocus=()=>{if(el.matches(':focus-visible'))preview(el)};
  if(!editing)el.onclick=()=>preview(el)
 }
 if(!editing){
  wireDeckFilters(grid,first=>{
   if(first)preview(first);
   else{shown?.setAttribute('aria-pressed','false');promptCard('No matches. Try another filter.')}
  });
  return
 }
 promptCard('Choose a card to preview it.');


 function refresh(){
 for(const el of all('.mini')){
 const active=selected.has(+el.dataset.index);
 el.setAttribute('aria-pressed',active);
 el.disabled=!!work?.block(collection[+el.dataset.index])||(!active&&selected.size===limit)||(edit===2&&collection[+el.dataset.index].s===dye)
 }
 $('#apply').disabled=selected.size===0||(edit===2&&dye===null);
 $('#apply').textContent=edit===2?(selected.size?'Dye '+selected.size+' card'+(selected.size===1?'':'s'):'Apply dye'):selected.size?(edit===0?'Add 2 copies':'Rescue '+selected.size):'Choose '+(limit===1?'a card':'1 or 2 cards');
 if(work)$('#apply').textContent=selected.size?(work.label+(work.max>1?' · '+selected.size:'')):'Choose '+(work.max>1?'up to '+work.max:'a card');
 if(edit===2&&selected.size&&dye==null)$('#apply').textContent='Pick a color';
 }
 if(edit===2){
 for(const btn of all('[data-dye]'))btn.onclick=()=>{
 dye=+btn.dataset.dye;
 for(const b of all('[data-dye]'))b.setAttribute('aria-pressed',b===btn);
 const count=selected.size;
 for(const i of selected)if(collection[i].s===dye)selected.delete(i);
 if(selected.size)preview($('#collection .mini[data-index="'+[...selected].at(-1)+'"]'));
 else promptCard(count?'Already '+names[dye]+'. Pick another color or card.':'Select a card to preview it in '+names[dye]+'.');
 refresh()
 }
 }
 all('.mini').forEach(el=>el.onclick=()=>{
 preview(el);const i=+el.dataset.index;selected.has(i)?selected.delete(i):selected.add(i);tone(500);refresh()
 });
 refresh();
 $('#skip').onclick=()=>{if(work)return work.skip();closeSheet();enterShop()};
 $('#apply').onclick=()=>{
 if(work?.key==='enhance')return confirmImprintChange([...selected].map(i=>collection[i]),work.trait,()=>performEdit(work,selected,dye));
 if(work)return performEdit(work,selected,dye);
 const before=collection.slice(),indices=[...selected];
 if(edit===0){
 const card=collection[[...selected][0]];
 addAnimals(card,card)
 }else if(edit===1){saveCritters(collection.filter((_,i)=>selected.has(i)));bankWork(43,selected.size*wv(43));collection=collection.filter((_,i)=>!selected.has(i))}
 else for(const i of selected)collection[i]=recolor(collection[i],dye);
 closeSheet();
 tone(652,.23);enterShop();
 deckResult(['breed','rescue','paint'][edit],before,indices)
 }
}
$('#viewDeck').onclick=()=>deckSheet();
// Surface sheet additions first without changing the order used by gameplay.
const customFirst=(a,b)=>Number(!!b.custom)-Number(!!a.custom);

