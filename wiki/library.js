"use strict";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const M=data.meta;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9★+]+/g,' ').trim();
const slug=s=>normalize(s).replaceAll('★','-star').replaceAll(' ','-');
const at=(k,i)=>data[k][i].art;
const colors=['#74b9ff','#ff828a','#52e2ab','#ffb565'];
const rare={Common:'#95e1ce',Rare:'#97beff',Legendary:'#ffd164'};
const lineup=[...data.disasters,...data.bosses];
const busArt=at('buses',3);
// Keep the numeric effects from the game and spell out which stat changes.
for(const x of [...data.edits,...data.badges,...data.ultimates,...data.buses,...data.drops]){
 const polish=t=>t.replace('up to 1 cards','one card').replace(/For (\d+) turns\. (.+) \+(\d+), others −(\d+) per play\./,'For $1 turns, $2 gain +$3 Move per play. All other cards lose $4 Move per play.')
 .replace(/^Your (.+) \+(\d+) for (\d+) turns\.$/,'Your $1 gain +$2 Move for $3 turns.')
 .replace('Your cards +2 and','Your cards gain +2 Move and')
 .replace(/(get|gets|gain|gains) \+(\d+)(?=\.| this hand| for the rest| for you| on Blue| and \+)/g,'$1 +$2 Move').replace('and +1 next hand','and +1 Move next hand');
 x.desc=polish(x.desc);if(x.rules)x.rules=x.rules.map(polish)
}
data.streaks.forEach((e,i)=>{if(i<9)e.desc='Each level adds +1 Move per play when you match '+(i<5?'the '+M.families[i]+' family':e.name.toLowerCase())+'.'});
const guide=(name,art,desc,notes,links)=>({name,art,desc,notes,links});
data.guide=[
 guide('How to play',busArt,'Power your bus with three animal cards. Reach the flag before the disaster catches you.',[
 ['Build your hand','Drag to change the order. Select a card and press Redraw to replace it. Start each race with 3 redraws and earn 1 after each hand. When your draw pile runs out, your discards shuffle back in.'],
 ['Play all','Cards score from left to right. Your bus moves once, then any stops you crossed resolve. Reaching the flag ends the race immediately.'],
 ['Outrun the surge','The disaster moves last. A tie counts as a catch. Without protection, one catch ends your run.']],['buses','guide/reading-the-road','guide/scoring','packs']),
 guide('Scoring',at('animals',2),'Match adjacent cards to add Move and Echoes. The last card in one hand can start a match in the next.',[
 ['Color + family','Each color match in a row adds 1 Move. Family works the same way. Both bonuses can apply, and each resets independently.'],
 ['Species → Echo','Repeating a species in any color gives one extra play, then two, then three. Echoes repeat Move bonuses and card abilities. They don’t advance streaks or fire badges again.'],
 ['Distance','Add the hand’s forward Move, multiply by Frenzy, then multiply by metres per space. Setbacks are separate. A hand worth the entire route ignites the score.']],['guide/frenzy','streaks','animals/tiger','badges/spark']),
 guide('Frenzy',at('badges',33),'Every five matching segments lock in +1 Frenzy for the rest of the race. There’s no cap.',[
 ['Build the meter','A color or family match fills one segment. Match both to fill two. Echoes add none. A miss drops only unfinished segments. At 13, you fall back to 10 and keep +2.'],
 ['Add, then multiply','Start with 1, add locked levels and all +Frenzy bonuses, then apply each ×Frenzy Charm at hand end. Temporary bonuses expire after the hand.'],
 ['An example','Spark adds 1 and Apex adds 3. With no locked levels that gives 5 Frenzy. Three cards of one color activate Feeding Time, doubling the total to 10.']],['badges/spark','badges/apex','charms/feeding-time','guide/scoring']),
 guide('Reading the road',at('disasters',3),'Check Need before playing. It updates as you drag and redraw cards.',[
 ['Read the gap','Your lead is the difference between your positions. NEXT marks the disaster’s projected position after this hand. Its base speed grows 48% per turn. The road below the bus compresses when the gap is large.'],
 ['Plan for the stops','The first two upcoming stops show their remaining distance. Each stop triggers once. Green Supply Drops help you. Red Roadblocks come from specific disasters.'],
 ['Survive a catch','Red shows the missing distance. Amber means a save will trigger. A shield restores a 10% lead. Spare Tire breaks only if no shield remains and restores a 25% lead.']],['drops/shelter','charms/spare-tire','roadblocks','disasters']),
 guide('Routes & bosses',at('bosses',3),'Drive through three stages. Beat three regular routes and one boss per stage to reach the sanctuary.',[
 ['Choose a route','Inspect the disaster and reward before committing. Each map offers ten regular encounters across three forks. Your choice limits the next roads.'],
 ['Face the boss','Each stage ends with a different random boss. Watch for a rotating rule or a major strike every third turn. Bosses have no retries.']],['bosses','rewards','guide/reading-the-road']),
 guide('Rest Stop',M.coin,'Spend coins between races. A regular win pays 6 coins and a stage boss pays 8 before bonuses.',[
 ['Buy animals','Each of the three animals costs 2 coins. The chance of rolling each rank is 30%, 30%, 25%, 12% and 3% from one to five stars. Each shop animal has a 20% chance of an enhancement.'],
 ['Reroll','Refresh the three animals and the deck edit. The first roll costs 1 coin, then 3, then 5. The price resets at your next Rest Stop. Charms and packs stay put.'],
 ['Special offers','There are two Charms and two packs. The rotating edit costs 3 coins when applied. Rescue costs 3 coins and removes a passenger from your deck.']],['packs','edits','enhancements','guide/sanctuary']),
 guide('Deck building',at('packs',0),'Your starting deck has 60 cards. Each of the four colors contains three species in each of five families.',[
 ['Focus your deck','Keep at least four cards. Deck edits sample up to eight eligible cards. Checking Deck or Charms keeps your selection. A streak upgrade offers three random choices.'],
 ['Build a combination','An animal can carry one enhancement and one badge. A new enhancement replaces the old one. Copying and recoloring preserve the badge.'],
 ['Timing matters','At the start of a race, one random card with a badge or enhancement is put into your opening hand if available. A badge fires once when scored, counting the current turn.']],['animals','edits','badges','guide/sanctuary']),
 guide('Sanctuary',at('animals',0),'Rescue passengers during the run or reach the final flag to save everyone still aboard.',[
 ['Rescue early','The Rest Stop and some route rewards let you rescue selected animals. Removing a card makes the others easier to draw.'],
 ['After a run','Your sanctuary stays on this device across runs. Deck changes, streak levels, Charms and bus powers reset on a new run.']],['edits/sanctuary','guide/routes-bosses','guide/rest-stop'])
];
const sections=[
 ['guide','How to play',busArt],['animals','Animals',at('animals',2)],['buses','Buses',at('buses',0)],['streaks','Streaks',at('streaks',9)],
 ['charms','Charms',at('charms',0)],['badges','Badges',at('badges',35)],['ultimates','Ultimates',at('ultimates',0)],['enhancements','Enhancements',at('rewards',10)],['edits','Deck edits',at('edits',1)],['packs','Packs',at('packs',0)],
 ['disasters','Disasters',at('disasters',0)],['bosses','Bosses',at('bosses',3)],['drops','Supply Drops',at('rewards',9)],['roadblocks','Roadblocks',at('roadblocks',0)],['rewards','Route rewards',at('rewards',12)]
];
const title=Object.fromEntries(sections.map(([k,v])=>[k,v]));
const navMap={},flat=[];
const labels=['Redraws','Frenzy','Echo','Move','Coins','Shield','Species','Family','Color'];
const rewardCopy=['Choose one card. Add two copies, keeping its badge and enhancement.','Send up to two passengers to the sanctuary. Your deck must keep at least four cards.','Choose up to two cards and give them the same new color.',...data.packs.map(p=>p.desc),'Add 5 coins to your regular race payout.','Choose one of three 5★ animals to add to your deck.','Pick a badge, then pin it to one eligible card.','Choose one of three random streaks. Gain one level for the rest of the run.'];
data.rewards.forEach((r,i)=>r.desc=rewardCopy[i]);
for(const a of data.animals)a.desc='Moves '+a.stars+' '+(a.stars===1?'space':'spaces')+' per play. '+(a.shop?'Find it at Rest Stops or in Animal Packs.':'You start with one in each color.');
for(const [k] of sections)data[k].forEach((e,i)=>{
 e.cat=k;e.num=i;e.id=k+'/'+slug(e.name);
 const body=[e.name,title[k],e.group,e.rarity,e.desc,e.notes?.flat().join(' '),e.source,e.stars?e.stars+' star '+e.stars+'★ '+M.colors.join(' ')+' '+(e.shop?'wild':'starter'):'',e.cat==='streaks'?'Stampede':''].join(' ');
 e.search=normalize(body);e.effects=labels.filter(s=>e.search.includes(s.toLowerCase().replace(/s$/,''))||s==='Move'&&/advance|push|backward|space|jump|leap|move/.test(e.search));
 navMap[e.id]=e;flat.push(e)
});
const resolve=id=>navMap[id]||data[id]?.[0]||data.animals[2];
const url=e=>'#'+e.id;
const player=$('#player'),movie=$('#movie');
const art=(e,i=0)=>e.cat==='drops'?M.sky[e.scene]:e.cat==='enhancements'?'<span class="mod" style="--tone:'+e.ink+'">'+esc(e.short)+'</span>':e.cat==='packs'?e.tiers[i]:e.art;
const thumb=e=>'<span class="thumb '+e.cat+'" style="--rotation:'+(e.hue||0)+'deg">'+art(e)+'</span>';
const star=n=>'<span class="stars" aria-label="'+n+' stars">'+'★'.repeat(n)+'</span>';
const shade=e=>e.ink||rare[e.rarity]||({'Mammal':'#ffca78',Bird:'#82d4fa',Fish:'#56dbda',Reptile:'#a3dd88',Insect:'#dea0ff'}[e.group])||'#8ce7cf';
const info=e=>e.cat==='animals'?e.group:e.rarity||e.group||(e.cat==='buses'?'Run power':e.cat==='rewards'?'Route reward':title[e.cat]);
function links(ids){return '<div class="links">'+ids.filter(Boolean).map(id=>{const e=resolve(id);return '<a href="'+url(e)+'">'+thumb(e)+'<span>'+esc(id.includes('/')?e.name:title[e.cat])+'</span><i>›</i></a>'}).join('')+'</div>'}
const block=(name,body)=>'<section class="block"><h3>'+esc(name)+'</h3>'+body+'</section>';
const text=(s)=>'<p>'+esc(s)+'</p>';
const note=(name,body)=>'<div class="note"><b>'+esc(name)+'</b>'+text(body)+'</div>';
const stats=items=>'<div class="stats">'+items.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
function table(head,rows){return '<div class="table"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function face(e,i){
 const f=e.faces[i],img=f.svg.replace('@@',e.art.match(/<g [^>]*>([\s\S]+)<\/g>/)[1]);
 return '<div class="animalCard" style="color:'+f.ink+'">'+img+'</div>'
}
const watch=(i,label)=>'<button class="watch" data-play="'+i+'"><span>▶</span> '+label+'</button>';
let current,category,query='',group='',rank='',effect='',matches=[],tier=0;
const compact=matchMedia('(max-width:850px)');
$('#brand').innerHTML=busArt+'<div>'+M.logo+'<b>Library</b></div>';
function nav(){
 $('#sections').innerHTML=sections.map(([k,l,img],i)=>((i===0||i===4||i===10)?'<h2>'+({0:'Essentials',4:'Upgrades',10:'On the road'}[i])+'</h2>':'')+'<a href="#'+k+'" data-section="'+k+'" '+(category===k?'aria-current="page"':'')+'><span class="icon">'+img+'</span>'+l+'<small>'+data[k].length+'</small></a>').join('')+'<a id="show" href="#showcase"><span>▶</span> Watch all 60</a>'
}
function filter(id,hint,items,value){
 return '<select id="'+id+'" aria-label="'+hint+'"><option value="">'+hint+'</option>'+items.map(n=>'<option '+(value===String(n)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
}
function list(){
 const k=category,base=query?flat:data[k],unique=key=>[...new Set(base.map(e=>e[key]).filter(Boolean))];
 const options=unique('group'),hasRarity=unique('rarity').length>0,animal=k==='animals',mechanics=['badges','ultimates','charms','drops','disasters','bosses'].includes(k);
 const tokens=normalize(query).split(' ');
 matches=base.filter(e=>query?tokens.every(word=>e.search.includes(word)) : (!group||group===e.group)&&(!rank||rank===(animal?e.stars+'★':e.rarity))&&(!effect||e.effects.includes(effect)));
 if(query)matches.sort((a,b)=>Number(normalize(b.name).startsWith(normalize(query)))-Number(normalize(a.name).startsWith(normalize(query))));
 const optionsHTML=query?'':(options.length>1?filter('group',animal?'All families':k==='charms'?'Playstyle':'All groups',options,group):'')+(animal||hasRarity?filter('rank',animal?'All stars':'All rarities',animal?[1,2,3,4,5].map(n=>n+'★'):M.rarities,rank):'')+(mechanics?filter('effect','All effects',labels.filter(l=>base.some(e=>e.effects.includes(l))),effect):'');
 $('#listTools').innerHTML='<div class="listTitle"><h1>'+(query?'Search results':title[k])+'</h1><span>'+matches.length+'</span>'+(query||group||rank||effect?'<button id="reset">Clear</button>':'')+'</div>'+(optionsHTML?'<div class="filters">'+optionsHTML+'</div>':'');
 $('#entries').innerHTML=matches.map(e=>'<a class="row" data-entry="'+e.id+'" '+(e===current?'aria-current="true"':'')+' href="'+url(e)+'">'+thumb(e)+'<span class="rowInfo"><strong>'+esc(e.name)+'</strong><small style="color:'+(e.rarity&&!query?rare[e.rarity]:'')+'">'+esc(query?title[e.cat]:info(e))+'</small></span>'+(e.stars?star(e.stars):'<span class="arrow">›</span>')+'</a>').join('')||'<div class="empty">No matches.<br>Try another search or clear the filters.</div>';
 $('#browse').innerHTML=(query?'Search results':title[k])+' <small>'+matches.length+' ▾</small>';
 all('[data-step]').forEach(b=>b.disabled=matches.length<2)
}

const familyLink=e=>data.streaks.find(b=>b.name.toLowerCase().startsWith(e.group.toLowerCase()))?.id;
function animalDetail(e){
 const buddies=data.charms.filter(c=>c.desc.includes(e.group)),next=data.animals.find(c=>c.stars===e.stars+1&&c.group===e.group);
 const swatch=M.colors.findIndex(c=>normalize(query).split(' ').includes(c.toLowerCase()));
 const options=[...buddies.map(c=>c.id),familyLink(e),'streaks/chorus'];
 return stats([['Base move',e.stars+(e.stars===1?' space':' spaces')],['Source',e.shop?'Wild animal':'Starting deck'],['Shop price',M.coin+' '+e.cost+' coins']])+
 block('Card colors','<div class="cards">'+e.faces.map((f,i)=>'<button aria-label="'+f.color+' '+e.name+' details" aria-pressed="'+(swatch===i)+'" data-face="'+i+'">'+face(e,i)+'</button>').join('')+'</div><p id="variant" aria-live="polite">'+esc(e.desc)+'</p>')+
 block('Matching bonuses',text('Play another '+e.group.toLowerCase()+' for extra Move. Repeat '+e.name+' in any color to add an Echo. A color match also adds Move.')+links(options.slice(0,4)))+
 (next?block('Evolution',links(['edits/evolution',next.id])):'')
}
function guideDetail(e){
 let s=text(e.desc);
 e.notes.forEach(([a,b],i)=>{
  s+=note(a,b);
  if(i===1&&e.num===1)s+=block('Three red Tigers', '<div class="example">'+[0,1,2].map((n)=>'<div>'+face(data.animals[2],1)+'<strong>'+[3,10,21][n]+' Move</strong><small>'+['3 × 1','(3 + 1 + 1) × 2','(3 + 2 + 2) × 3'][n]+'</small></div>').join('')+'</div>'+text('From a fresh hand that’s 34 Move. The second Tiger plays twice, and the third plays three times.'));
 });
 if(e.num===4)s+=block('Metres to the flag',table(['Stage','Route 1','Route 2','Route 3','Boss'],M.courses.map((row,i)=>[i+1,...row.map(b=>b.length.toLocaleString('en-US'))]))+text('Metres per space for the four routes in each stage')+table(['Stage','Route 1','Route 2','Route 3','Boss'],M.courses.map((row,i)=>[i+1,...row.map(b=>b.pace)])));
 return s+block('Explore',links(e.links))
}
const threatTips=[
 'Bank early matches. The longer this race lasts, the faster the fire gets.',
 'Compare the projected lead before keeping several high-star animals.',
 'Swap out Birds when their extra Move cannot cover the faster surge.',
 'Keep a slowdown or Time Stop for turns 3, 6 and 9.',
 'A higher-star animal removes the speed penalty even if your hand loses a match.',
 'Push on odd turns and keep a defensive power ready for even turns.',
 'Move your strongest animal to the first or last slot.',
 'Clearing stops accelerates the chase. Build a lead before the next one.',
 'Pair two animals from the same family to avoid the speed bonus.',
 'Watch the surge preview before committing to a long species chain.',
 'Try a different color with the same species to keep your Echo.',
 'Finish with a 1★ or 2★ card.',
 'Leave extra room for the setback when crossing stops one and three.',
 'Put a low-Move animal first after a reversal.',
 'Use redraws early if you expect to cross both Roadblocks.',
 'Swap red cards for a different color in the same family.',
 'Keep an eye on Fish when choosing cards for a long chain.',
 'Repeat one of your colors to keep the hand below three colors.',
 'Non-Mammals let you slow the chase while keeping a color streak.',
 'Look for a non-blue copy of your species.',
 'Move a lower-star card to the front or finish with an equal rank.',
 'Keep the last slot for a 1★ or 2★ animal.',
 'Try a higher-star replacement in your current color.',
 'Group the same family together to reduce transitions.',
 'Check how much safety a redraw buys before using another.',
 'Save a slowing power for an odd turn.',
 'Compare your 2★ cards with other ranks before playing.',
 'Place a weaker card at the end if it preserves your chain.',
 'Keep your best scorer out of the first slot.',
 'A color change may be worth losing the next color match.',
 'Weigh your largest plays against the faster chase.',
 'Try a different family in the same color.',
 'Group repeated colors together.',
 'Three different star ranks avoid the penalty.',
 'Open with at least three stars.',
 'Mammals, Insects and Reptiles avoid the speed bonus.',
 'Consider a different family in the same color.',
 'Check the previous hand’s last color before committing.',
 'Red, orange and green cards avoid the speed bonus.',
 'Use other families when a Reptile would lose its base Move.',
 'A non-red card can preserve a family match without accelerating the chase.',
 'End on the same rank as your first card or a lower one.'
];
const bossTips={
 lock:'Use redraws on the preceding turn. The lock lasts one hand.',wind:'Hold a slowdown or Time Stop for the double surge.',flood:'Fish keep their Move during the penalty.',clock:'Compare your lead to the surge on turns 3, 6 and 9.',clone:'Distance still helps. The copy uses less than half your movement.',tax:'Spend spare redraws on a charged turn before playing.',rocket:'Expect the biggest surge late in the race, after several stops.',swarm:'Check the forecast before chaining multiple Echoes on turn three.',heads:'Time a shield or slowdown for the third surge.',beam:'The blocked slot cycles first, middle, last. Put the lowest scorer there.',prism:'Alternate a three-color hand with a hand containing a repeated color.',tiny:'Compare the forecast on both turns. Two-star cards stay unaffected.',dj:'Move your best scorer to the highlighted slot.',duck:'Odd stars are safe on the first turn. Even stars take over on the second.',void:'Start with Blue and Green. Switch to Red and Orange on turn two.',hound:'Link the last two cards by color on the first turn and by family on the next.',lucky:'A 1★, 2★ and 4★ hand reaches seven. Replace the 4★ with a 3★ to reach six.',order:'Start with low to high ranks. Equal ranks work in either direction.'
};
function detailBody(e){
 const k=e.cat,i=e.num;
 if(k==='animals')return animalDetail(e);
 if(k==='guide')return guideDetail(e);
 const variants=e.rules?table(k==='edits'?['Rarity','Edit']:['Stage','Effect'],e.rules.map((r,j)=>[k==='edits'?M.rarities[j]:j+1,esc(r)])):'';
 const effect=variants||'<p class="lead">'+esc(e.desc)+'</p>';
 const end=(a,b,refs)=>effect+note(a,b)+block('Related',links(refs));
 if(k==='disasters'||k==='bosses'){
  return watch(e.index-1,'Watch catch')+effect+note('What to try',e.boss?bossTips[e.key]:threatTips[i])+
   block(e.block?'Roadblock':'More on the road',links(e.block?['roadblocks/'+slug(e.block.name),'guide/reading-the-road']:['guide/reading-the-road','charms/spare-tire','ultimates/time-stop','drops/shelter']))
 }
 if(k==='roadblocks')return end('Stops '+e.at.join(' and '),e.source+' replaces these two Supply Drops with Roadblocks.', ['disasters/'+slug(e.source),'guide/reading-the-road']);
 if(k==='buses')return end('Run power','Pick one bus before your first route. Its power stays active through all three stages.',[['guide/scoring','ultimates/nitro'],['charms/feeding-time','streaks/red'],['charms/flock','streaks/mammals'],['charms/nest-egg','charms/piggy-bank'],['charms/underdog','charms/ant-colony']][i]);
 if(k==='charms'){
  const pair=data.charms.filter(c=>c!==e&&c.group===e.group).slice(0,2).map(x=>x.id);
  return stats([['Rarity',e.rarity],['Price',M.coin+' '+e.cost+' coins'],['Slots',M.charmLimit+' total']])+end('How to get it','Buy at a Rest Stop or choose from a Charm Pack. '+(e.name==='Spare Tire'?'Shields trigger first. This Charm breaks only if it saves your run.':e.group==='Growth'?'Only progress while equipped counts. New levels apply on your next hand.':'The effect is automatic while equipped.'),['packs/charm-pack',...pair,e.name==='Spare Tire'?'drops/shelter':'guide/scoring'])
 }
 if(k==='streaks')return end('Level up',i===9?'Start at level 1. At level 3 your first species match adds 2 Frenzy each hand.':'Start at level 1. At level 3 every matching card adds 2 extra Move, including Echoes. Upgrades last for the run.', ['packs/stampede-pack',i===9?'guide/frenzy':'guide/scoring']);
 if(k==='ultimates')return end('When to activate','Equip one Ultimate. Use it on your turn before playing your hand. It recharges at the start of the next race.',['packs/ultimate-pack','guide/reading-the-road']);
 if(k==='badges')return end(e.duration?e.duration===1?'This turn':e.duration+' turns':'On play','Pin to one animal. The effect begins on its first play and counts the current turn. Echoes don’t restart the badge. Copying and recoloring keep it attached.', ['packs/badge-pack','edits/breeding',e.op?'guide/frenzy':'guide/deck-building']);
 if(k==='enhancements')return end('Permanent for the run','Each card can hold one enhancement and one badge. A new enhancement replaces the old one. Look in Remix Packs and the fourth shop slot, or find one on a new animal.',['packs/remix-pack','packs/animal-pack','charms/dream-team']);
 if(k==='edits')return end('Deck edit','Pay 3 coins at a Rest Stop or find this edit in a Remix Pack. Card edits draw up to eight eligible choices. Species and family picks offer up to three.', ['packs/remix-pack','guide/deck-building']);
 if(k==='packs')return '<div class="tierButtons">'+M.grades.map((g,j)=>'<button data-tier="'+j+'" aria-pressed="'+(j===tier)+'">'+g+'</button>').join('')+'</div>'+effect+
  block('Odds per choice',table(['Price',...M.rarities],[[4+tier+' coins',...M.odds[tier].map(v=>v+'%')]]))+
  text(i===0?'Common pulls are 4★, Rare and Legendary pulls are 5★. Enhancement odds are 25%, 45% and 70% respectively.':'Choose one of three offers. Free packs improve with each stage.')+
  block('Inside this pack',links([['animals','enhancements'],['charms','guide/rest-stop'],['badges','guide/deck-building'],['ultimates','guide/how-to-play'],['streaks','guide/scoring'],['edits','enhancements']][i]));
 if(k==='drops')return end('On the route','A route has three standard drops and one special drop before any Roadblock replacements. Cross the marker to trigger it. Reach the finish and you escape immediately.', ['guide/reading-the-road','roadblocks']);
 if(k==='rewards')return end('After a win','Choose a route on the map to see its reward. Collect it when you escape, before the Rest Stop.',[i>=3&&i<=8?'packs/'+slug(e.name):i===11?'badges':i===12?'streaks':i===10?'animals':'guide/deck-building','guide/routes-bosses']);
 return effect
}
function show(e){
 const k=e.cat,scene=k==='drops'?M.sky[e.scene].replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" '):['bosses','disasters','roadblocks'].includes(k)?M.night:M.country;
 const stamp=k==='animals'?e.group:k==='disasters'?e.group:e.rarity||e.group||title[k];
 const subtitle=e.stars?star(e.stars):e.index?'<span class="counter">'+(e.boss?'Boss':'Disaster')+' '+String(e.index).padStart(2,'0')+' / 60</span>':'';
 $('#detail').innerHTML='<div class="hero '+k+'" style="--accent:'+shade(e)+';--rotation:'+(e.hue||0)+'deg"><div class="land">'+scene+'</div><div class="intro"><small>'+esc(stamp)+'</small><h2 class="'+(e.name.length>13?'long':'')+'">'+esc(e.name)+'</h2>'+subtitle+'</div>'+(k==='drops'?'':'<div class="subject">'+art(e,tier)+'</div>')+'</div><div class="body">'+detailBody(e)+'</div>';
 document.title=e.name+' · Stampede! Library'
}

function panels(name=''){
 document.body.dataset.panel=name;
 $('#openNav').setAttribute('aria-expanded',name==='nav');$('#browse').setAttribute('aria-expanded',name==='list')
}
function reset(){group=rank=effect=query='';$('#search').value=''}
function setEntry(e,opts={}){
 if(!opts.keep){reset();category=e.cat}
 current=e;tier=0;
 category=e.cat;
 if(!opts.fromHistory&&location.hash!==url(e))history.pushState({},'',url(e));
 nav();list();show(e);
 if(!opts.filters)panels();
 $('#detail').scrollTop=0;
 const selected=$('#entries [aria-current]');
 if(selected)selected.scrollIntoView({block:'nearest'});
 if(compact.matches&&!opts.filters)window.scrollTo(0,0)
}
function filterChange(){
 list();$('#entries').scrollTop=0;
 if(matches.length&&!matches.includes(current)){
  current=matches[0];tier=0;show(current);list();$('#detail').scrollTop=0;
  history.replaceState({},'',url(current))
 }
}
function browse(dir){
 if(!matches.length)return;
 setEntry(matches[(matches.indexOf(current)+matches.length+dir)%matches.length],{keep:true})
}
function restore(){
 const id=location.hash.slice(1);
 if(id==='showcase'){
  setEntry(data.disasters[0],{fromHistory:true});openMovie(0,true)
 }else setEntry(resolve(id),{fromHistory:true})
}
window.addEventListener('popstate',()=>{if(player.open)player.close();restore()});
$('#search').addEventListener('input',ev=>{
 const txt=ev.target.value;
 query=txt.trim();group=effect=rank='';
 if(!query){category=current.cat;nav()}
 filterChange();panels('list')
});
$('#search').addEventListener('focus',()=>{if(query)panels('list')});
$('#index').onchange=ev=>{
 const v=ev.target.value;if(ev.target.id==='group')group=v;else if(ev.target.id==='rank')rank=v;else effect=v;
 filterChange();$('#'+ev.target.id)?.focus({preventScroll:true})
};
function picker(name){const next=document.body.dataset.panel===name?'':name;panels(next);if(next){window.scrollTo(0,0);if(next==='list')$('#entries [aria-current]')?.scrollIntoView({block:'nearest'})}}
$('#openNav').onclick=()=>picker('nav');$('#browse').onclick=()=>picker('list');
document.addEventListener('click',event=>{
 const el=event.target.closest('a,button');if(!el)return;
 if(el.dataset.play!==undefined){openMovie(+el.dataset.play,false);return}
 if(el.id==='show'){event.preventDefault();panels();openMovie(0,true);return}
 if(el.dataset.face!==undefined){
  const f=current.faces[+el.dataset.face];
  $('#variant').textContent=f.color+' '+current.name+' · '+current.stars+' Move. '+(f.desc||'Matches '+f.color.toLowerCase()+' cards and '+data.streaks[M.families.indexOf(current.group)].name.toLowerCase()+' for extra Move.');
  all('[data-face]').forEach(b=>b.setAttribute('aria-pressed',b===el));return
 }
 if(el.dataset.tier!==undefined){tier=+el.dataset.tier;show(current);$('[data-tier="'+tier+'"]').focus({preventScroll:true});return}
 if(el.id==='reset'){reset();category=current.cat;nav();list();$('#entries').scrollTop=0;return}
 if(el.dataset.step){browse(+el.dataset.step);return}
 const href=el.getAttribute('href');
 if(!href?.startsWith('#')||event.ctrlKey||event.metaKey||event.shiftKey)return;
 event.preventDefault();
 const id=href.slice(1);
 if(el.dataset.section){setEntry(resolve(id));$('#entries').scrollTop=0;if(compact.matches)panels('list')}
 else{setEntry(resolve(id),{keep:!!el.dataset.entry});$('#search').blur()}
});
document.addEventListener('keydown',ev=>{
 if(player.open||ev.ctrlKey||ev.metaKey||ev.altKey)return;
 if(ev.key==='Escape'){if(query){reset();category=current.cat;list();nav()}panels();$('#search').blur();return}
 if(ev.target===$('#search')&&ev.key==='Enter'&&matches[0]){setEntry(matches[0],{keep:true});ev.target.blur();return}
 if(ev.target.tagName==='INPUT'||ev.target.tagName==='SELECT')return;
 if(ev.key==='/'){ev.preventDefault();$('#search').focus();return}
 if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();browse(ev.key==='ArrowDown'?1:-1)}
});
$('#chapters').innerHTML=lineup.map((e,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(e.name)+'</option>').join('');
let watchIndex=0,continuous=false;
function chapter(n){
 watchIndex=n;$('#chapters').value=n;$('#vName').textContent=continuous?'All 60 catches':lineup[n].name;
 $('#previous').disabled=!n;$('#next').disabled=n===59
}
function openMovie(n,allClips){
 continuous=allClips;chapter(n);
 if(!player.open)player.showModal();
 if(!movie.getAttribute('src'))movie.src='catches.mp4';
 movie.currentTime=lineup[n].start;
 movie.play().catch(()=>{})
}
movie.addEventListener('loadedmetadata',()=>{if(player.open&&Math.abs(movie.currentTime-lineup[watchIndex].start)>1)movie.currentTime=lineup[watchIndex].start});
movie.addEventListener('timeupdate',()=>{
 if(movie.seeking||!player.open)return;
 if(continuous){const i=lineup.findLastIndex(e=>e.start<=movie.currentTime);if(i>=0&&i!==watchIndex)chapter(i)}
 else if(movie.currentTime>=lineup[watchIndex].end&&!movie.paused){movie.pause();movie.currentTime=lineup[watchIndex].start}
});
$('#close').onclick=()=>player.close();
player.onclose=()=>movie.pause();$('#chapters').onchange=ev=>openMovie(+ev.target.value,continuous);
$('#next').onclick=()=>openMovie(Math.min(watchIndex+1,59),continuous);
$('#previous').onclick=()=>openMovie(Math.max(0,watchIndex-1),continuous);
restore();
