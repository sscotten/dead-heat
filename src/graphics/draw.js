const pileBack=back();
function paintPiles(draw,discard,top){
 const next=nextAnimal(sides?.[0]);
 for(const [el,n,label,art] of [[$('#drawPile'),draw,'Draw',next?face(next):pileBack],[$('#discardPile'),discard,'Discard',top?face(top):'']]){
 const stack=el.querySelector('.stackFace');
 const markup=n||label==='Draw'&&next?art:'';
 if(stack._art!==markup){stack.innerHTML=markup;stack._art=markup}
 stack.classList.toggle('stacked',n>1);
 el.querySelector('b').textContent=n;
 el.setAttribute('aria-label','Inspect '+label.toLowerCase()+' pile, '+n+(n===1?' card':' cards'));
 el.title=(label==='Draw'&&next?'Next draw · '+next.name+' · ':'')+label+' pile · '+(label==='Draw'&&!n?'Shuffle discards on the next draw':n+(n===1?' card':' cards'))+' · Click to inspect'
 }
}
function showPiles(){
 const s=sides[0];
 paintPiles(s.deck.length,s.pile.length,s.pile.at(-1));
 if(modal.open&&$('#pileView'))inspectPile($('#pileView').dataset.tab,true)
}
function inspectPile(tab,refresh=false){
 if(!room||!['play','busy'].includes(phase))return;
 const s=sides[0],draw=s.deck.length,previous=$('#pileList');
 if(refresh&&previous?.draw===s.lastDraw&&tab!=='hand')return;
 const group={deck:'Draw',hand:'Hand',pile:'Discard'};
 const waiting=phase==='busy'&&(!$('#roadStop').hidden||(!s.resolved.length&&roadblockDue()));
 const items=tab==='hand'&&waiting?[]:s[tab].slice();
 if(tab==='deck')items.sort((a,b)=>a.s-b.s||byFamily(a,b));
 if(tab==='pile')items.reverse();
 const note={deck:nextAnimal(s)?'Next draw · '+nextAnimal(s).name+'. Sorted by color.':'Sorted by color. Draw order is hidden.',hand:'Held cards stay in hand. The others score from left to right.',pile:'Most recently discarded first.'}[tab];
 const shuffle=tab==='hand'?'':draw?'Discards shuffle in when you draw from an empty pile.':'Your next draw shuffles the discards.';
 const list=items.map(c=>animalEntry(c,tab==='hand'&&s.held.has(c)?'<span class="benchNote">Held for next turn</span>':'')).join('');
 const tabs=Object.keys(group).map(k=>'<button class="tab" data-pile="'+k+'" aria-pressed="'+(tab===k)+'">'+group[k]+' <span>'+s[k].length+'</span></button>').join('');
 const html='<div class="catalogHead"><h2>'+px('YOUR CARDS',true)+'</h2><button class="key" id="ok">Back</button></div><div class="catalogTabs">'+tabs+'</div><div class="pileNote">'+(items.length?note+' ':'')+shuffle+'</div><div id="pileList">'+(list?'<div class="catalogGroup animals">'+list+'</div>':'<div class="emptyPile"><div aria-hidden="true">'+pileBack+'</div><p>'+(tab==='hand'?'Your cards arrive after the roadblocks.':tab==='pile'?'No discards yet. Played and replaced cards land here.':'Your draw pile is empty.')+'</p></div>')+'</div>';
 if(!previous||!modal.open)sheet('<div id="pileView"></div>');
 const view=$('#pileView');view.dataset.tab=tab;view.innerHTML=html;$('#pileList').draw=s.lastDraw;
 for(const b of view.querySelectorAll('[data-pile]'))b.onclick=()=>{inspectPile(b.dataset.pile);$('#pileView [aria-pressed=true]').focus()}
}
$('#drawPile').onclick=()=>inspectPile('deck');
$('#discardPile').onclick=()=>inspectPile('pile');
// Animate the resolved hand change. Gameplay owns the cards throughout the flight.
function flyCard(art,from,to,kind,delay,clock){
 if(reduced())return;
 const layer=$('#cardFlights');
 layer.insertAdjacentHTML('beforeend',art);
 const el=layer.lastElementChild;
 const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
 const w=Math.max(from.width,to.width),h=w*1.4,draw=kind==='draw',shuffle=kind==='shuffle';
 const tilt=shuffle?-22:draw?-14:18;
 el.style.left=(from.left+(from.width-w)/2)+'px';
 el.style.top=(from.top+(from.height-h)/2)+'px';
 el.style.width=w+'px';
 el.style.setProperty('--trail',draw?'#64ceff':shuffle?'#ffe077':'#ff945c');
 const motion=(t,lift,angle,size)=>'translate('+dx*t+'px,'+(dy*t-lift)+'px) rotate('+angle+'deg) scale('+size+')';
 const anim=el.animate([
 {transform:motion(0,0,draw?-9:0,from.width/w)},
 {transform:motion(.45,shuffle?w*.2:w*.55,tilt,shuffle?1.24:.89),offset:.46},
 {transform:motion(1,0,draw?0:9,to.width/w)}
 ],{duration:clock(shuffle?530:390),delay:clock(delay),easing:'cubic-bezier(.23,.65,.35,1)',fill:'backwards'});
 anim.onfinish=()=>el.remove()
}
function pileHit(id){
 const el=$(id);
 animate(el,'bump');
 if(!reduced())sparks(el,$('#cardFlights'));
 tone(id==='#drawPile'?565:285,.13)
}
async function dealMotion(old,k,swap=false,step=0){
 // On the final impact Entropy consumes the last hand in place of discarding it.
 if(!swap&&room.endless&&surgeOutcome(pos[0],pos[1]+step,sides[0].shield)==='caught')return chaseSurge(step,epoch);
 const id=epoch,s=sides[0],{remaining,shuffled}=s.lastDraw;
 let count=s.lastDraw.count;
 // Held cards are compacted to the left before dealing replacements.
 const kept=s.hand.slice(0,s.hand.length-count);
 const resuming=!!s.pendingService;
 const indices=resuming?[]:swap?[k]:old.flatMap((c,j)=>kept.includes(c)?[]:[j]);
 const draw=$('#drawPile .stackFace'),discard=$('#discardPile .stackFace');
 const outgoing=all('.pickCard');
 const slots=outgoing.map(b=>b.querySelector('.card').getBoundingClientRect());
 const message=$('#message');
 const clock=swap?standardMs:handMs;
 const dealWait=ms=>pacedPause(ms,clock);
 const travel=async n=>{if(!reduced())await dealWait(400+(n-1)*65)};
 async function mix(shuffled){
 const previous=message.innerHTML;message.classList.add('shuffling');
 message.innerHTML='<b>'+px('RESHUFFLE!',true)+'</b><span>'+shuffled+' '+(shuffled===1?'card returns':'cards return')+' to the draw pile</span>';
 record('Shuffled '+shuffled+' discarded '+(shuffled===1?'card':'cards')+' into your draw pile.');
 const n=Math.min(shuffled,5);
 for(let j=0;j<n;j++){
 flyCard(pileBack,discard.getBoundingClientRect(),draw.getBoundingClientRect(),'shuffle',j*65,clock);
 tone(320+90*j,.13,clock(j*65)/1000)
 }
 await dealWait(reduced()?420:560+(n-1)*65);if(id!==epoch)return;
 paintPiles(shuffled,0);pileHit('#drawPile');
 await dealWait(290);if(id!==epoch)return;
 message.classList.remove('shuffling');message.innerHTML=previous
 }
 // A redraw draws from the old pile before the rejected card can rejoin it.
 if(swap&&shuffled){await mix(shuffled);if(id!==epoch)return}
 for(const [j,index] of indices.entries()){
 outgoing[index].style.visibility='hidden';
 if(old[index].retired){if(!reduced())sparks(outgoing[index]);continue}
 flyCard(face(old[index]),slots[index],discard.getBoundingClientRect(),'discard',j*65,clock)
 }
 if(resuming)outgoing.forEach(b=>b.style.visibility='hidden');
 else await travel(count);
 if(id!==epoch)return;
 const blocked=!swap&&roadblockDue();
 const toMix=shuffled>0&&!swap&&!resuming;
 const discardCount=toMix?shuffled:s.pile.length;
 const top=indices.map(k=>old[k]).filter(c=>!c.retired).at(-1)||s.pile.at(-1);
 paintPiles(swap&&shuffled?shuffled:remaining,discardCount,top);pileHit('#discardPile');
 // Leave the spent cards hidden. A chain of roadblocks gets one reveal, at the end.
 if(blocked){
  if(toMix){await mix(shuffled);if(id!==epoch)return}
  const inFog=!!sides[1].fog;
  await resolveRoadblocks(id,mix,step);
  if(!inFog&&sides[1].fog)step=fogStep(step);
  count=s.lastDraw.count;
  if(s.waitMoves)step=0;
  if(id!==epoch||(caught||pos[0]>=finishSpace))return
 }
 if(!swap){
  await chaseSurge(step,id);if(id!==epoch||caught)return;
  turn++;selected=0;forgetLinks();
  if(s.passUntil>=turn)s.silence=Math.max(s.silence||0,s.passUntil);
  // Resolve deal effects after Fast Pass, extra seats and requested draws.
  if(room.build.name==='Windows Update')roleInstall(s,turn);
  if(!hijacked())roleHatch(s);
  dealHandThreat(sides[0]);
  if(sides[0].chargePending){
   sides[0].chargePending=false;used=false;
   perkNotice('Double Charge · Nitrous ready!');tone(740,.12);tone(1100,.14,.09)
  }
  for(const racer of sides)racer.auras=racer.auras.filter(a=>a.until>=turn)
 }
 refreshRule();
 controls(false,swap);
 const incoming=all('.pickCard'),start=swap?k:incoming.length-count;
 const targets=incoming.slice(start,start+count);
 targets.forEach(b=>b.style.visibility='hidden');
 if(!swap&&!reduced())for(let j=0;j<start;j++){
 const dx=slots[old.indexOf(s.hand[j])]?.left-incoming[j].querySelector('.card').getBoundingClientRect().left;
 if(dx)incoming[j].animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],{duration:handMs(255,90),easing:'ease-out'})
 }
 async function deal(first,n){
 if(!n)return;
 const from=draw.getBoundingClientRect();
 for(let j=0;j<n;j++){
 const index=first+j;
 flyCard(targets[index].querySelector('.card').outerHTML,from,targets[index].querySelector('.card').getBoundingClientRect(),'draw',j*65,clock)
 }
 flick();await travel(n);if(id!==epoch)return;
 targets.slice(first,first+n).forEach(b=>b.style.visibility='');
 pileHit('#drawPile')
 }
 if(toMix&&!blocked){
 await deal(0,remaining);if(id!==epoch)return;
 paintPiles(0,shuffled,top);
 await mix(shuffled);if(id!==epoch)return;
 await deal(remaining,count-remaining)
 }else await deal(0,count);
 if(id===epoch)showPiles()
}
let handPreview;
// Read the same projected beats that will power the scoring animation, including
// end-of-hand multipliers. A cue must never consume a mod or roll a random effect.
// Read-only hand previews. Store indices of real hand slots, so holding a card
// never shifts a cue onto its neighbor. Encore points back to the first slot.
function buildModCues(plan){
 const result=new Map();
 if(!plan||!plan.cards.length||!charms.length||phase!=='play')return result;
 const s=sides[0],held=s.hand.filter(c=>s.held.has(c)),slot=c=>s.hand.indexOf(c);
 const played=plan.cards.map((c,i)=>({c:plan.plans[i].threatCard||c,i,at:slot(c.reprise?plan.cards[0]:c),star:plan.plans[i].borrowedStars??plan.plans[i].threatCard?.base??c.base,shade:plan.plans[i].shade}));
 const hand=played.filter(a=>!a.c.reprise);
 const pick=(arr,fn)=>{const seen=new Set();return arr.filter(a=>{const v=fn(a);if(seen.has(v))return false;seen.add(v);return true})};
 const byAnimal=a=>a.c.species;
 const byFamily=a=>a.c.type;
 const familiesIn=pick(hand.filter(a=>a.c.type!==NOFAMILY),byFamily);
 const shade=a=>a.c.s,star=a=>a.star;
 const buckets=(a,key)=>{const map=new Map();for(const x of a){const k=key(x);if(!map.has(k))map.set(k,[]);map.get(k).push(x)}return [...map.values()].sort((a,b)=>b.length-a.length)};
 const inHand=card=>({at:slot(card),c:card});
 const pts=n=>'+'+n+' Power',heat=n=>'+'+tenth(n)+' Frenzy',times=n=>'×'+n+' Overdrive';
 const numeric=(n,max)=>n+'/'+max, animalId=name=>name==='Child'?CHILD:cards.find(c=>c.name===name)?.animal;
 const stamp=(kind,value,lit=true,past=false)=>({kind,value,lit,past});
 const faces=(arr,n)=>Array.from({length:n},(_,i)=>stamp('animal',arr[i]?.c.animal,!!arr[i]));
 const ranks=(arr,n,pattern=[])=>Array.from({length:n},(_,i)=>stamp('rank',arr[i]?.star??pattern[i]??'?',!!arr[i]));
 const colorsAt=arr=>arr.map(x=>stamp('color',x.shade,x.on!==false,x.at<0));
 const bench=held.map(inHand);
 for(const id of new Set(charms)){
  const item=pool[id],key=item.work??item.id;
  const out={id,key,short:'',text:'',icons:[],slots:[],kind:'match',status:'idle'};
  const set=(ok,short,text,group=[],icons=[],kind='match')=>{
   out.status=ok?'active':'idle';out.short=short;out.text=text;
   out.slots=group.map(a=>a.at).filter(n=>n>=0);out.icons=icons;out.kind=kind
  };
  const done=()=>{set(false,'✓','Already earned this route');out.status='done'};
  switch(key){
   case 30:{
    const n=played.reduce((v,a)=>v+a.star,0);
    set(n===10,n+'/10',n+'★ · '+(n===10?times(wv(30)):n>10?(n-10)+'★ over':(10-n)+'★ short'),played,[], 'star');
    if(n>10)out.status='risk';
    break
   }
   case 'build-honk':{
    const line=[...Array.from({length:s.ducks||0},()=>({at:-1,c:{name:'Duck'}})),...played];
    let ducks=[],win;
    for(const a of line){
     if(a.c.name==='Goose'&&ducks.length===2){win=[...ducks,a];break}
     ducks=a.c.name==='Duck'?[...ducks,a].slice(-2):[]
    }
    const team=win||ducks;
    set(!!win,numeric(team.length,3),win?times(C.honk):ducks.length===2?'Goose next':'Duck next',team,
     ['Duck','Duck','Goose'].map((n,i)=>stamp('animal',animalId(n),!!team[i],team[i]?.at<0)),'sequence');
    if(!win&&played.some(a=>a.c.name==='Duck'))out.text+=' · Ducks +'+C.duck;
    break
   }
   case 'build-chain':{
    let a,b,pair=[],win;
    for(const x of played){
     if(!a||x.star<=a.star)a=x;
     else if(!b||x.star<=b.star){b=x;pair=[a,b]}
     else{win=[...pair,x];break}
    }
    const line=win||(pair.length?pair:[a]);
    set(!!win,numeric(line.length,3),win?times(C.chain):'Raise the stars',line,ranks(line,3),'rise');break
   }
   case 17:{
    const line=[...(s.stripe||[]).map(shade=>({at:-1,shade})),...played];
    let run=[];
    for(const a of line){
     if(a.shade===run.at(-1)?.shade)run=[a];
     else if(run.length>=2&&run.at(-2).shade!==a.shade)run=[run.at(-1),a];
     else run.push(a);
     if(run.length===4)break
    }
    const lamps=Array.from({length:4},(_,i)=>run[i]||{shade:run[i%2]?.shade,on:false});
    set(run.length===4,numeric(run.length,4),run.length===4?times(wv(17)):run.length>1?names[run.at(-2).shade]+' next':'Change color',run,colorsAt(lamps),'sequence');break
   }
   case 24:{
    let run=[],sets=[];
    for(const a of hand){
     if(a.c.base===1)run=[a];
     else if(run.length&&a.c.base===run.length+1)run.push(a);
     else run=[];
     if(run.length===3){sets.push(run);run=[]}
    }
    out.award=sets.map(team=>team[0].at);
    const line=sets.length?sets.flat():run;
    const reward=sets.length>1?sets.length+' animals':line[0]?.c.name;
    set(!!sets.length,numeric(Math.min(3,line.length),3),sets.length?reward+' +'+wv(24)*wc(24)+'★':(run.length+1)+'★ next',line,ranks(line.map(a=>({...a,star:a.c.base})),3,[1,2,3]),'grow');break
   }
   case 34:{
    const row=bench.filter(a=>a.c.trait),n=row.reduce((sum,a)=>sum+imprintKeys(a.c).length,0)*benchTimes()*wc(34);
    set(!!n,n?'×'+n:'—',n?n+' benched Imprint'+(n===1?'':'s'):'Bench an imprinted animal',row,[],'sleep');break





   }
   case 65:{
    if(s.research){done();break}
    let run=[];
    const line=[...(s.study||[]).map(a=>({shade:a.s,star:a.b,at:-1})),...played.map(a=>({...a,star:a.c.base}))];
    for(const a of line){run=run.length&&a.star>run.at(-1).star?[...run,a]:[a];if(run.length===3)break}
    const last=run.at(-1);
    set(run.length===3,numeric(run.length,3),run.length===3?'Imprint Pack':'Above '+last.star+'★',run,
     Array.from({length:3},(_,i)=>({...stamp('rank',run[i]?.star??'?',!!run[i],run[i]?.at<0),tone:light[last.shade]})),'rise');break
   }
   case 13:{

    if(!familiesIn.length){set(false,'0/3','Play a family');break}
    const sets=familiesIn.map(a=>pick(hand.filter(b=>byFamily(a)===byFamily(b)),byAnimal));
    const team=sets.sort((a,b)=>b.length-a.length)[0].slice(0,3),t=team[0].c.type;
    set(team.length===3,numeric(team.length,3),typeName(t)+(team.length===3?' +'+wv(13)*wc(13)+' level':' · '+team.length+'/3'),team,faces(team,3),'family');break
   }
   case 9:case 10:{
    let pairs=[];
    if(key===10){
     for(let j=3;j<played.length;j++){
      const [a,b,c,d]=played.slice(j-3,j+1).map(byAnimal);
      if(a===b&&c===d&&a!==c){pairs=played.slice(j-3,j+1);break}
     }
     if(!pairs.length){
      const index=played.findIndex((a,k)=>k&&byAnimal(a)===byAnimal(played[k-1]));
      if(index>0)pairs=played.slice(index-1,index+1)
     }
    }else pairs=buckets(played,byAnimal).filter(a=>a.length>=2).slice(0,2).flatMap(a=>a.slice(0,2));
    const n=pairs.length/2;
    set(n===2,numeric(n,2),n===2?(key===9?times(wv(9)):'+'+playCount(wv(10)*wc(10))+' each'):key===9?'Two animal pairs':'Pairs back to back',pairs,faces(pairs,4),'pair');break
   }
   case 'build-ecosystem':{
    const colors=pick(played,shade).slice(0,3),types=pick(played.filter(a=>a.c.type!==NOFAMILY),byFamily).slice(0,3),ok=colors.length===3&&types.length===3;
    set(ok,colors.length+'·'+types.length,ok?times(C.ecosystem):'Colors · Families',[...new Set([...colors,...types])],
     [stamp('dual',colors.length+'/3',colors.length===3),stamp('dual',types.length+'/3',types.length===3)],'hybrid');break
   }
   case 12:{
    const seen=new Set(played.map(a=>a.shade)),n=Math.min(4,seen.size);
    set(n===4,numeric(n,4),n===4?'+'+playCount(wv(12)*wc(12))+' each':room.build.children?'Play four different colors':'Need '+names.filter((_,j)=>!seen.has(j)).join(', '),played,matchSlots(light,seen).map(j=>stamp('color',j,seen.has(j))),'color');break
   }
   case 19:{
    const prev=s.familiesSeen||[],seen=new Set([...prev,...played.filter(a=>a.c.type!==NOFAMILY).map(a=>a.c.type)]);
    const icons=matchSlots(families,seen).map(i=>stamp('family',i,seen.has(i),prev.includes(i)));
    const n=icons.filter(x=>x.lit).length;
    set(n===5,numeric(n,5),n===5?heat(wv(19)):room.build.children?'Play five different families':'Need '+icons.filter(x=>!x.lit).map(x=>typeName(x.value)).join(', '),familiesIn.filter(a=>!prev.includes(byFamily(a))),icons,'family');break
   }
   case 'frenzy-2':case 'frenzy-3':case 'build-mono':case 'build-tiny':case 'C09':{
    const need=key==='frenzy-3'?s.hand.length:matchCounts[key]??3;
    let row=[],icons=[],kind='star',hint='',reward='';
    if(key==='frenzy-2'){
     row=buckets(played,byAnimal)[0].slice(0,need);
     icons=faces(row,need);hint=row[0].c.name+' · '+row.length+'/'+need;reward=times(item.n);kind='match'
    }else if(key==='frenzy-3'||key==='build-mono'){
     const wild=a=>spotColor(a.c,a.i);
     const group=buckets(played.filter(a=>!wild(a)),shade)[0]||[];
     const color=group[0]?.c.s??played[0].shade;
     row=group.concat(played.filter(wild)).slice(0,need);
     icons=Array.from({length:need},(_,i)=>stamp('color',color,i<row.length));
     hint=names[color]+' · '+row.length+'/'+need;reward=key==='build-mono'?heat(C.mono):times(item.n);kind='color'
    }else{
     row=(key==='C09'?pick(played,star):played.filter(a=>a.star===1)).slice(0,need);
     icons=ranks(row,need,key==='C09'?[]:Array(need).fill(1));hint=key==='C09'?'Different ranks':'1★ animals';
     reward=times(key==='C09'?item.n:C.tiny)
    }
    set(row.length===need&&(key!=='frenzy-3'||!held.length),numeric(row.length,need),row.length===need?reward:hint,row,icons,kind);break
   }
   case 25:{
    let run=[],winners=[];
    out.award=[];out.breaks=[];
    for(const a of played){
     run=a.star<run.at(-1)?.star?[...run,a]:[a];
     if(run.length>=3){
      out.award.push(a.at);
      if(run.length===3){out.breaks.push(winners.length);winners.push(...run)}
      else winners.push(a)
     }
    }
    const row=winners.length?winners:run;
    set(!!winners.length,numeric(Math.min(3,row.length),3),winners.length?'+'+playCount(wv(25)*wc(25))+(out.award.length>1?' each':''):'Lower stars next',row,ranks(row,Math.max(row.length,3)),'fall');break
   }
   case 33:{
    const ok=bench.length&&hand[0].c.type!==NOFAMILY&&bench[0].c.type===hand[0].c.type;
    set(ok,ok?'+'+wv(33)*benchTimes():'↔',ok?'+'+playCount(wv(33)*wc(33)*benchTimes()):bench.length?'Lead with '+typeName(bench[0].c.type):'Hold a matching family',[...bench.slice(0,1),hand[0]],faces([bench[0],hand[0]],2),'bridge');break
   }
   case 31:{
    const low=bench.length?Math.min(...held.map(c=>c.base)):0;
    set(!!low,low?'+'+levelBonus(31,low*benchTimes()):'—',low?heat(levelBonus(31,low*benchTimes())):'Hold an animal',bench.filter(a=>a.c.base===low),[],'lowest');break
   }
   case 32:{
    const n=wc(32)*wv(32)*benchTimes();
    set(!!bench.length,'$'+bench.length*n,bench.length?'Earn $'+bench.length*n:'Bench any animal',bench,[],'cash');
    out.badges=bench.map(a=>[a.at,'+$'+n]);break


   }
   case 27:{
    const row=played.filter(a=>plan.plans[a.i].borrowedStars!=null);
    set(!!row.length,row.length?'+'+row.length:'—',row.length?'Borrowed '+row.map(x=>x.star+'★').join(' · '):'No borrowed stars',row,ranks(row,row.length),'borrow');break
   }
   case 50:case 67:{
    if(key===50?s.stripped:s.gilded){done();break}
    const a=hand.find(a=>key===50?a.c.trait&&!a.c.retired:!a.c.trait&&highStar(a.c));
    const ok=a&&collection.includes(a.c.origin);
    set(!!ok,ok?(key===50?'−':'★'):'—',ok?(key===50?'Strip ':'Golden ')+a.c.name:key===50?'No Imprint':'No open 4★+',ok?[a]:[],ok?faces([a],1):[],key===50?'strip':'gold');
    if(ok&&key===50)out.danger=true;break
   }
   case 42:case 102:{
    const row=hand.filter(a=>key===42?a.c.base>2:highStar(a.c));
    const ok=key===42?!row.length:!!row.length,now=workStat(key);
    const next=ok?now+wv(key):key===42?Math.max(0,now-wv(42,1)):Math.floor(now/2);
    set(ok,'+'+next,now||ok?pts(now)+' → +'+next:key===42?'Only 1★ or 2★':'Need a 4★+',key===42||ok?row:[],[],ok?'save':'reset');
    if(!ok&&now)out.status='risk';
    break
   }
   case 58:{
    if(s.bountyClaimed){done();break}
    const row=played.filter(a=>a.c.species===s.wanted).slice(0,2);
    set(row.length===2,numeric(row.length,2),s.wantedName+(row.length===2?' · +$'+wv(58):' · '+row.length+'/2'),row,[0,1].map(i=>stamp('animal',animalId(s.wantedName),i<row.length)),'wanted');break
   }
   case 100:{
    const row=hand.filter(a=>a.c.name==='Cat'),n=workStat(100),goal=wv(100),next=n+countPlays(plan,c=>c.name==='Cat');
    set(next>=goal,numeric(Math.min(next,goal),goal),next>=goal?'Panther ready':n+' → '+next+'/'+goal+' Cats',row,
     goal<=12?Array.from({length:goal},(_,j)=>stamp('paw',0,j<next,j<n)):[],'cats');break
   }
   default:continue
  }
  result.set(id,out)
 }
 return result
}
// One live readout per Mod. The hand only shows one pattern at a time.
