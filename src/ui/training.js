function commitPick(offers,offer){
 if(pendingPick?.offers===offers){pendingPick.committed=offer;queueSave()}
}
function bindSkip(button,skip){
 button.textContent='Skip';
 button.dataset.skip='';
 button.onclick=skip
}
function toolChoices(offers,done,heading){
 const skip=()=>{skipWorkPack();closeSheet();done('')};
 const choose=o=>{
  if(!canEdit(o))return skip();
  commitPick(offers,o);beginEdit(o,skip,done)
 };
 if(pendingPick?.offers===offers&&offers.includes(pendingPick.committed))return choose(pendingPick.committed);
 queueMicrotask(()=>{if(offers.some(o=>o.trait))contextNote('traitTip',$('.workshop>p'),true);else contextNote('packTip',$('.workshop>p'),true)});
 sheet('<div class="workshop"><h2>'+heading+'</h2><p>Pick one to reveal its targets. Skipping ends the pack.</p><div class="toolList">'+offers.map((o,i)=>{
  const ink=o.trait?.ink||tints[o.rarity];
  return '<button class="toolChoice rankOffer'+o.rarity+'" data-tool="'+i+'" style="--tool:'+ink+'" '+(canEdit(o)?'':'disabled')+'>'+editArt(o)+'<span>'+gradeLabel(o.rarity,true)+'<strong>'+o.name+'</strong>'+(o.trait?.desc||o.desc)+'</span></button>'
 }).join('')+'</div><div class="toolExit"><button class="key" id="pass">Skip</button></div></div>',true);
 $('#pass').onclick=skip;
 all('[data-tool]').forEach((el,i)=>el.onclick=()=>{if(el.isConnected&&!el.disabled)choose(offers[i])})
}
// The Rest Stop already shows the chosen edit. Only packs need a list.
function beginEdit(o,skip,done){
 if(!canEdit(o))return skip();
 const finish=msg=>{if(modal.open)closeSheet();done(msg)};
 const work={...o,skip,finish,source:o};
 if(o.key==='trade'){
  if(o.target)return editCards(work);
  const options=o.options.filter(t=>collection.some(c=>c.species!==t.species));
  if(!options.length)return skip();
  return speciesPicker('Trade for',options,'Choose once. Keep each card’s color and Imprint.',target=>{
   o.target=target;queueSave();editCards({...work,target})
  },skip)
 }
 editCards(work)
}
// A family icon is a representative species, not a roll of the pack.
const habitats=[
 ['#ffbf61','#864753','#ffd07b','#cf6c4d','#86413b','#592841','Wolf'],
 ['#92dfff','#415597','#70cff8','#6399da','#475599','#2a396a','Robin'],
 ['#77e6ac','#267668','#8fdeb0','#54ab83','#277260','#124453','Turtle'],
 ['#75e9f1','#265ba8','#5acce5','#318ebd','#205492','#153367','Salmon'],
 ['#e1aaff','#773e95','#eb9bc5','#a264b7','#704997','#402562','Butterfly']
];
function habitatArt(type,animal){
 const [, ,sky,far,near,ground]=habitats[type];
 const water=type===3;
 const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
 const pine=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+path(near,'M0 0h2v4h2v4h2v3H4v2h3v3h2v4H2v4H0v-4h-7v-4h2v-3h3v-2h-2V8h2V4h2z')+'</g>';
 const sparkle=(x,y)=>'<path fill="#fffbe5" d="M'+x+' '+y+'h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>';
 let scene='<rect width="96" height="72" fill="'+far+'"/>'+path(sky,'M0 0H96V23H0zM0 24H96V28H0zM0 30H96V31H0Z');
 if(water){
  scene+=path('#96e6e4','M0 0h96v2H0zM0 4h19v2H0zM29 3h37v2H29zM73 5h12v2H73z')+
   path('#70d8e2','M6 0h14L1 36H0V11zm18 0h4L7 36H4zm62 0h10L66 54H55z')+
   path(near,'M0 42h8v5h6v4h6v6h43v-5h8v-5h13v-6h12v31H0z')+
   path(ground,'M0 72V50h5V38H3V27h3v9h3v12h3V33h3v10h2v10h5v7h51v-6h5V41h3v8h3V32h3v-6h3v13h-2v7h4v-5h4v31z');
  for(const [x,y,r] of [[12,19,2],[18,10,1],[78,26,2],[84,16,1],[23,38,1]])scene+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="#bffbff"/>';
 }else{
  scene+=path('#fff4b3','M67 8h10v2h3v3h2v10h-2v3h-3v2H67v-2h-3v-3h-2V13h2v-3h3z')+
   path('#fff5d394','M0 14h7v-3h12v3h7v2H0zM76 20h6v-3h12v3h2v2H76zM6 19h8v1H6z')+
   path(near,'M0 28h6v3h6v3h5v4h7v4h11v7h26v-4h8v-4h5v-5h4v-4h4v-3h3v-3h6v-3h5v49H0z');
  if(type===0||type===1)scene+=pine(7,19,1)+pine(16,26,.7)+pine(90,14,1);
  scene+=path(ground,'M0 39h5v5h7v3h6v4h7v3h12v2h22v-2h10v-3h7v-4h6v-4h8v-4h6v33H0z');
  if(type===2||type===4)scene+=path(ground,'M0 36h6v4h5V29h3v7h4v3h-4v10H0zm78 16V37h5v-5h4v5h5v5h4v10z');
 }
 scene+=path(near,'M2 58h12v2H2zm17 4h9v2h-9zm52 1h10v2H71zm12-7h11v2H83z')+
  '<ellipse cx="48" cy="62" rx="24" ry="3" fill="#0a1629" opacity=".62"/>'+sparkle(22,24)+sparkle(74,40)+portrait(animal,23,10,50);
 return svg('0 0 96 72',scene,'class="habitat" shape-rendering="crispEdges" aria-hidden="true"')
}
function animalChoice(c,attr,title,detail){
 const [ink,edge]=habitats[c.type];
 return '<button class="animalChoice" '+attr+' style="--accent:'+ink+';--edge:'+edge+'">'+habitatArt(c.type,c.animal)+
  '<span class="animalCaption"><strong>'+title+'</strong><small>'+detail+'</small></span></button>'
}
function animalChoices(title,note,choices,kind){
 const count=Math.min(3,choices.length);
 sheet('<div class="workshop animalPicker"><h2>'+title+'</h2><p>'+note+'</p>'+
  '<div class="animalChoices '+kind+'" style="--columns:'+count+'">'+choices.join('')+'</div>'+
  '<button class="key" id="workBack">Back</button></div>',true)
}
function speciesPicker(title,list,note,take,skip){
 animalChoices(title,note,list.map((c,j)=>animalChoice(c,'data-species-pick="'+j+'"',c.name,'<span class="choiceStats">'+moveLabel(c.base)+familyLabel(c.type)+'</span>')),'speciesPicks');
 bindSkip($('#workBack'),skip);
 for(const button of $('#sheet').querySelectorAll('button[data-species-pick]')){
  const choice=list[Number(button.dataset.speciesPick)];
  button.onclick=()=>take(choice)
 }
}


function confirmImprintChange(cards,next,accept){
 const affected=work(108)?[]:cards.filter(c=>c?.trait&&c.trait!==next?.key);
 if(!affected.length)return accept();
 // Retain the original controls, their selection, and the current pack's reroll state.
 const host=$('#sheet'),nodes=[...host.childNodes],scroll=modal.scrollTop,lock=mandatory,previous=restoreChoice,focus=document.activeElement;
 const rows=affected.map(c=>{
  const old=traitOf(c);
  const animal=tripText((names[c.s]||'')+' '+c.name),name=tripText(old?.name||c.trait);
  if(affected.length>1)return '<div class="priorImprint"><i>'+(old?markers.gem(old):fieldIcon('danger'))+'</i><span>'+animal+'</span><b style="color:'+(old?.ink||'#fff')+'">'+name+'</b></div>';
  return fieldLine(old?markers.gem(old):'danger',animal+' · '+c.base+'★',name,old?.ink)
 }).join('');
 const change=next?fieldLine(markers.gem(next),tripText(next.name),next.desc,next.ink):
   fieldLine(powerIcon(ultimate,3),'Stamping Press','Every animal in hand, even on the bench, gets a permanent random Imprint.',guideInk.shop);
 const actions='<div class="fieldActions"><button class="action alt" id="keepImprint">Cancel</button><button class="action" id="replaceImprint">'+(next?'Replace':'Activate')+'</button></div>';
 const single=affected.length===1;
 sheet(fieldFrame(single?'Replace Imprint?':'Replace Imprints?','danger',fieldLabel(single?'Current Imprint':'Current Imprints')+rows+fieldLabel(next?'New permanent Imprint':'Nitrous')+change+actions,'','lossWarning dropWarning imprintWarning',''),true);
 const back=$('#keepImprint'),confirm=$('#replaceImprint');
 function resume(ok){
  if(!back.isConnected||!modal.open)return;
  hideTip();host.replaceChildren(...nodes);restoreChoice=previous;lockSheet(lock);
  for(const a of host.getAnimations({subtree:true}))if(a.animationName==='flipIn')a.finish();
  modal.scrollTop=scroll;controller.refresh();
  if(ok)accept();
  else if(focus?.isConnected)focus.focus({preventScroll:true})
 }
 restoreChoice=()=>resume(false);
 back.onclick=restoreChoice;
 confirm.onclick=()=>resume(true);
 $('.imprintWarning').onkeydown=e=>{
  if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(e.key==='ArrowLeft'?back:confirm).focus()}
 };
 back.focus({preventScroll:true})
}
function editCards(offer){
 const {key,limit,target,trait}=offer;
 offer.max=key==='rescue'?Math.min(limit,collection.length-minDeck):key==='breed'?1:limit;
 offer.block=c=>key==='enhance'?hasPrint(c,trait.key):key==='trade'?c.species===target.species:false;
 offer.label=target?'Trade for '+target.name:key==='enhance'?'Apply '+trait.name:offer.name;
 if(key==='enhance')offer.desc=trait.desc+(work(108)?' Double Coat keeps all existing Imprints.':' Permanent for this run. Replaces the top Imprint.');
 if(key==='trade')offer.desc='Choose '+(limit===1?'one card':'up to '+limit+' cards')+' to permanently turn into '+target.name+'. Keep color and upgrades.';
 deckSheet(key==='paint'?2:4,false,offer)
}
function changeAnimal(c,target){
 const base=cards.find(a=>a.species===target.species&&a.s===c.s)||recolor({...target,base:target.base-(target.extraStars||0),extraStars:0},c.s);
 return withStars({...base,s:c.s,trait:c.trait,layers:c.layers},c.extraStars||0)
}
// A result uses the deck as it was when the player confirmed the selection.
// The purchase/reward has already settled. Inspecting the deck never repeats it.
function deckResult(key,before,indices=[],kitBefore=null){
 const editBefore=workStat(43)-Math.abs(collection.length-before.length)*wv(43);

 
 const oldSize=before.length,size=collection.length,delta=size-oldSize;
 const added=delta>0,rescued=delta<0;
 const old=before[indices[0]],now=added?collection[oldSize]:collection[indices[0]];
 const copies=(deck,c)=>deck.filter(a=>a.species===c.species).length;
 const count=Math.abs(delta)||indices.length;
 const amount=count+' card'+(count===1?'':'s');
 const countText=(a,b)=>a+' <i>→</i> <b>'+b+'</b>';
 const total=c=>countText(copies(before,c),copies(collection,c));
 const arrow='<div class="changeArrow" aria-hidden="true">'+sprite('0 0 24 18','<path fill="#844238" d="M1 8h13V3h2v2h2v2h2v2h2v4h-2v2h-2v2h-2v1h-2v-4H1Z"/><path fill="#ffce50" d="M1 6h13V1h2v2h2v2h2v2h2v4h-2v2h-2v2h-2v2h-2v-5H1Z"/><path fill="#fff8c7" d="M1 6h13v2H1ZM14 1h2v3h-2Z"/>','arrowArt')+'</div>';
 const house=sprite('0 0 48 48',
  '<path fill="#183c48" d="M0 37h48v6H0Z"/><path fill="#98d859" d="M1 36h46v4H1Z"/>'+
  '<path fill="#3c2440" d="M4 21h4v-4h4v-4h4V9h5V5h6v4h5v4h4v4h4v4h4v5h-5v12H9V26H4Z"/>'+
  '<path fill="#ffcf81" d="M11 23 24 10 37 23v13H11Z"/><path fill="#ce5734" d="M28 18h5v5h4v13h-9Z"/>'+
  '<path fill="#ff6b4d" d="M6 22h4v-4h4v-4h4v-4h4V7h4v3h4v4h4v4h4v4h4v2h-6v-4h-4v-4h-4v-4h-8v4h-4v4h-4v4H6Z"/>'+
  '<path fill="#412b44" d="M18 26h11v10H18ZM12 25h4v5h-4ZM31 25h4v5h-4Z"/><path fill="#fff8ca" d="M20 17h3v2h2v-2h3v5h-2v2h-4v-2h-2Z"/>','refugeHouse');
 const single=indices.length===1;
 const namesOf=c=>traitOf(c)?.name||'';
 const title=added?(count===1?'Card added':count+' copies added'):rescued?(count===1?'Animal rescued':count+' animals rescued'):({
  training:'Star training',paint:amount+' recolored',trade:amount+' traded',
  enhance:old?.trait&&!work(108)?'Imprint replaced':'Imprint added'
 })[key];
 function label(c,after){
  if(key==='paint')return [c.name,'<b style="color:'+light[c.s]+'">'+names[c.s]+'</b>'];
  if(key==='enhance')return [c.name,traitOf(c)?.name||'No Imprint'];
  return [c.name,c.base+'★'+(after&&key==='training'?' · +'+(c.base-old.base)+' Power':'')]
 }
 function side(art,name,subtitle,to=false){
  return '<div class="changeSide '+(to?'to':'from')+'"><div class="changeArt">'+art+'</div><div class="changeText"><strong>'+name+'</strong><span>'+subtitle+'</span></div></div>'
 }
 function row(left,right,style=''){
  return '<div class="changeRow '+style+'">'+left+arrow+right+'</div>'
 }
 let content='',note='';
 if(added||rescued){
  const list=added?collection.slice(oldSize):indices.map(i=>before[i]);
  const focus=list[0];
  const show=rescued?list:list.slice(0,1);
  const fan=show.map(c=>'<div>'+face(c)+'</div>').join('');
  const group=show.length===1?'':' group group'+Math.ceil(show.length/(show.length>3?2:1));
  const from=side('<div class="changeFan'+group+'">'+fan+'</div>',show.length===1?focus.name:amount,show.length===1?names[focus.s]+' · '+focus.base+'★':'From deck');
  const to=added?side('<div class="changePile">'+back()+'</div>','Your deck',countText(oldSize,size),true):
    side(house,'Sanctuary',countText(population()-count,population())+' safe',true);
  content=row(from,to);
  if(rescued)note=lastHomeUnlocks.length?'★ '+tripText(lastHomeUnlocks[0])+' unlocked':count>1?list.map(c=>c.name).join(' · '):'Safe at the sanctuary';
  else note=namesOf(focus)
 }else{
  content=indices.map(i=>{
   const from=before[i],to=collection[i];
   return row(side(face(from),...label(from,false)),side(face(to),...label(to,true),true))
  }).join('');
  if(key==='trade')note='Colors and upgrades kept';
  if(key==='enhance')note=traitOf(now).desc
 }
 function moveChange(k,previous){
  if(previous==null||!work(k)||workStat(k)<=previous)return '';
  const id=workId(k),copies=wc(k);
  return '<div class="kitGain">'+tileArt(id)+'<div><strong>'+pool[id][0]+'</strong><small>Power per hand'+(copies>1?' · '+copies+' copies':'')+'</small></div><b>+'+(previous*copies)+' <i>→</i> <em>+'+(workStat(k)*copies)+'</em></b></div>'
 }
 const kitGain=[104,43].map((k,i)=>{
  const change=moveChange(k,i?editBefore:kitBefore);
  if(change)pendingGains.delete(workId(k)+':Power per hand');
  return change
 }).join('');
 const check=sprite('0 0 16 16','<path fill="#61f4bc" d="M3 0h10v2h2v2h1v8h-2v2h-2v2H4v-2H2v-2H0V4h2V2h1Z"/><path fill="#123e43" d="M3 7h2v2h2V7h2V5h2V3h2v4h-2v2H9v2H7v2H5v-2H3Z"/>','changeCheck');
 const summary=rescued?'Deck '+countText(oldSize,size):added?(copies(before,now)?'Copies '+total(now):'First copy'):'Deck <b>'+size+'</b>';
 const compact=!added&&!rescued&&!single;
 sheet('<section class="deckResult" role="status"><div class="changeTop"><span>'+check+' DECK UPDATED</span><span>'+summary+'</span></div>'+
  '<h2>'+title+'</h2><div class="changeScene'+(compact?' many':'')+'">'+(compact?'':country(!rescued))+content+'</div>'+
  (note?'<p>'+note+'</p>':'')+kitGain+'</section><button class="action" id="ok">Done</button>');
 addRunLinks();
 const result=$('.deckResult');
 // Keep a mod level-up visible alongside the edit that earned it.
 const bonus=document.querySelector('body > .buildGain');
 if(bonus){
  const gains=bonus.cloneNode(true);
  gains.className='changeGains';
  result.append(gains);bonus.remove()
 }
 if(reduced())return;
 for(const mark of result.querySelectorAll('.kitGain em'))mark.animate([{transform:'scale(.8)'},{transform:'scale(1.16)',offset:.55},{transform:'scale(1)'}],{duration:340,easing:'ease-out'});
 const burst=el=>{
  for(let j=0;j<10;j++){
   const bit=document.createElement('i'),a=j*Math.PI/5;
   bit.className='changeStar';el.append(bit);
   const at=n=>'translate(-50%,-50%) translate('+Math.cos(a)*n+'em,'+Math.sin(a)*n+'em)';
   bit.animate([{transform:at(1.5)+' scale(.2)',opacity:0},{transform:at(3.6),opacity:1,offset:.42},{transform:at(5.6)+' scale(.2)',opacity:0}],{duration:470,easing:'ease-out'}).onfinish=()=>bit.remove()
  }
 };
 const pop=(el,delay)=>{
  el.animate([{scale:.75,opacity:0},{scale:1.1,opacity:1,offset:.65},{scale:1}],{duration:305,delay,fill:'backwards',easing:'ease-out'});
  if(!compact)setTimeout(()=>{if(el.isConnected)burst(el)},delay+110)
 };
 const targets=result.querySelectorAll('.to .changeArt');
 if(added||rescued){
  const source=result.querySelector('.changeFan'),to=targets[0];
  const a=source.parentElement.getBoundingClientRect(),b=to.getBoundingClientRect(),counter=result.querySelector('.to b');
  const dx=b.left+b.width/2-a.left-a.width/2;
  const final=Number(counter.textContent);
  counter.textContent=final-count;
  const flights=Array.from(source.children,el=>el.firstElementChild.getBoundingClientRect());
  for(let j=0;j<count;j++){
   const flying=source.children[rescued?j:0].firstElementChild.cloneNode(true);
   const start=flights[rescued?j:0],x=start.left+start.width/2-a.left-a.width/2,y=start.top+start.height/2-a.top-a.height/2;
   flying.classList.add('changeFly');flying.setAttribute('aria-hidden','true');source.append(flying);
   flying.animate([
    {opacity:0,transform:'translate('+x+'px,'+y+'px) scale('+start.width/a.width+')'},
    {opacity:1,offset:.19,transform:'translate('+x+'px,-8%) scale(.86) rotate(-8deg)'},
    {opacity:1,offset:.76,transform:'translate('+dx*.86+'px,-10%) scale(.68) rotate(7deg)'},
    {opacity:0,transform:'translateX('+dx+'px) scale(.4)'}
   ],{duration:450,delay:95+j*90,easing:'ease-in-out',fill:'both'}).onfinish=()=>flying.remove();
   setTimeout(()=>{
    counter.textContent=final-count+j+1;
    if(to.isConnected)to.animate([{scale:1},{scale:1.09,offset:.42},{scale:1}],{duration:180})
   },470+j*90)
  }
  const delay=470+(count-1)*90;
  setTimeout(()=>{if(to.isConnected){burst(to);flick()}},delay);
  counter.animate([{scale:1},{scale:1.28,offset:.42},{scale:1}],{duration:300,delay})
 }else{
  targets.forEach((el,i)=>pop(el,125+i*75));
  flick()
 }
}


function performEdit(work,selected,dye){
 const {key,limit,trait,target,finish}=work,indices=[...selected],first=collection[indices[0]];
 if(!selected.size||selected.size>work.max||[...selected].some(i=>work.block(collection[i])))return;
 const before=collection.slice();
 if(key==='training')for(const i of indices)collection[i]=withStars(collection[i],starGainFor(work));
 if(key==='breed')addAnimals(...Array.from({length:limit},()=>first));
 if(key==='rescue'){
  saveCritters(collection.filter((_,i)=>selected.has(i)));
  bankWork(43,selected.size*wv(43));collection=collection.filter((_,i)=>!selected.has(i))
 }
 if(key==='paint')for(const i of selected)collection[i]=recolor(collection[i],dye);
 if(key==='trade'){
  for(const i of selected)collection[i]=changeAnimal(collection[i],target);
  discover(collection)
 }
 const kitBefore=workStat(104);
 if(key==='enhance'){
  installTraits(indices,trait.key)
 }
 finish(work.name+' · '+(key==='breed'?'+'+limit+' cards':selected.size+' updated'));
 deckResult(key,before,indices,kitBefore)
}
// Goodie Bag and Garbage Truck are earned services, never paid stock.
