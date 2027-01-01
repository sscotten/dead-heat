const guideInk={play:'#69f4c6',combo:'#dea2ff',heat:'#ff9866',road:'#7acbff',shop:'#ffdc74',run:'#ff99af',danger:'#ff8c83'};
function fieldIcon(key){
 const marks={
 perk_head:'M1 2H4V4H6V6H8V10H6V12H4V14H1V11H3V9H5V7H3V5H1ZM8 2H11V4H13V6H15V10H13V12H11V14H8V11H10V9H12V7H10V5H8Z',
 perk_tank:'M1 1H10V10H11V12H13V7H11V2H13V4H15V13H14V14H11V13H10V15H0V13H1ZM3 3V7H8V3Z',
 perk_cash:'M0 2H16V12H0ZM2 4H14V10H2ZM6 5H10V9H6ZM1 13H15V15H1Z',
 perk_loyal:'M0 2H16V14H0ZM2 4V6H14V4ZM3 9V11H7V9ZM10 8V11H13V8Z',
 perk_wholesale:'M0 1H9V3H11V5H13V7H15V10H13V12H11V14H8V12H6V10H4V8H2V6H0ZM2 3V6H5V3Z',
 perk_frequent:'M7 0H9V2H10V6H12V7H15V10H12V9H10V12H12V15H4V12H6V9H4V10H1V7H4V6H6V2H7Z',
 perk_window:'M0 1H16V15H0ZM2 3V7H7V3ZM9 3V7H14V3ZM2 9V13H7V9ZM9 9V13H14V9Z',
 perk_showroom:'M3 4H5V2H11V4H13V7H15V14H12V12H4V14H1V7H3ZM5 4V7H11V4ZM3 8V10H6V8ZM10 8V10H13V8Z',
 perk_salvage:'M0 6V2H2V6H6V2H8V8H6V10H5V15H3V10H2V8H0ZM11 1H14V9H15V15H10V9H11Z',
 perk_school:'M0 2H6V3H10V2H16V14H10V15H6V14H0ZM2 4V12H6V13H7V5H6V4ZM9 5V13H10V12H14V4H10V5Z',
 perk_magnet:'M1 1H5V10H6V11H10V10H11V1H15V11H14V13H12V15H4V13H2V11H1ZM1 4V5H5V4ZM11 4V5H15V4Z',
 perk_genes:'M2 0H5V2H11V0H14V4H12V6H10V10H12V12H14V16H11V14H5V16H2V12H4V10H6V6H4V4H2ZM6 4V5H10V4ZM6 11V12H10V11Z',
 perk_selective:'M1 1H15V4H13V6H11V8H10V13H8V15H6V8H5V6H3V4H1ZM4 3V4H12V3Z',
 perk_early:'M1 6H4V8H7V4H9V2H13V5H16V7H13V11H11V13H5V12H3V10H1ZM10 4V6H12V4ZM5 9V10H8V9Z',
 perk_second:'M3 0H6V2H12V4H14V6H16V9H13V7H11V5H6V7H3V5H1V2H3ZM0 8H3V10H5V12H10V10H13V12H15V14H13V16H10V15H4V13H2V11H0Z',
 perk_assist:'M1 1H15V10H13V12H11V14H9V16H7V14H5V12H3V10H1ZM7 3V6H4V8H7V11H9V8H12V6H9V3Z',
 perk_supply:'M0 2H16V14H0ZM2 4V6H6V4ZM10 4V6H14V4ZM2 8V12H14V8H10V10H6V8Z',
 perk_detour:'M1 5H4V3H6V1H11V3H13V5H15V8H13V10H11V12H9V15H6V10H8V8H10V6H8V4H6V6H4V8H1Z',
 perk_scout:'M2 2H6V5H10V2H14V6H15V9H16V14H9V9H7V14H0V9H1V6H2ZM2 10V12H5V10ZM11 10V12H14V10Z',
 perk_fast:'M0 4H3V3H5V2H11V3H13V4H16V7H15V13H13V8H11V9H5V8H3V7H0ZM3 9H5V10H11V9H12V13H10V14H5V13H3Z',
 perk_double:'M4 1H9L5 6H8L1 15L3 9H0ZM12 1H16L13 6H16L9 15L11 9H8Z',
 perk_vip:'M0 2H16V6H14V10H16V14H0V10H2V6H0ZM7 4V6H5V9H7V11H9V9H11V6H9V4Z',
 perk_paint:'M1 1H13V3H16V9H9V11H10V15H6V11H7V7H14V5H13V6H1Z',
 perk_haven:'M1 3H3V1H6V3H10V1H13V3H15V8H13V10H11V12H9V14H7V12H5V10H3V8H1Z',
 perk_lucky:'M2 1H6V3H7V7H3V6H1V2H2ZM10 1H14V2H15V6H13V7H9V3H10ZM3 9H7V13H6V15H1V10H3ZM9 9H13V10H15V15H10V13H9Z',
 play:'M3 1H6V3H9V5H12V7H15V9H12V11H9V13H6V15H3Z',
 combo:'M2 0H5V2H7V6H2ZM10 2H12V0H15V6H10ZM6 7H10V9H13V14H10V13H6V14H3V9H6Z',
 heat:'M6 0H9V2H11V7H13V4H15V13H13V15H3V13H1V6H3V8H5V5H6ZM6 12V14H10V10H8V8H7V12Z',
 road:'M4 0H12V4H13V9H15V15H1V9H3V4H4ZM7 1V5H9V1ZM7 8V13H9V8Z',
 shop:'M2 1H14V3H15V7H1V3H2ZM2 8H14V15H2ZM4 9V12H8V9ZM10 9V14H12V9Z',
 run:'M1 1H15V9H4V15H1ZM4 3V5H7V3ZM7 5V7H10V5ZM10 3V5H13V3Z',
 danger:'M7 0H9V2H10V4H11V6H12V8H13V10H14V12H15V15H1V12H2V10H3V8H4V6H5V4H6V2H7ZM7 5V10H9V5ZM7 11V13H9V11Z',
 card:'M1 4H3V13H11V15H1ZM5 1H15V11H5ZM8 4V8H12V4Z',
 swap:'M0 4H10V1H12V3H14V5H16V7H0ZM0 9H16V12H6V15H4V13H2V11H0Z',
 star:'M7 0H9V2H10V5H16V7H14V9H12V14H10V13H8V12H7V13H5V14H3V9H2V7H0V5H6V2H7Z',
 log:'M2 1H14V15H2ZM4 4V6H12V4ZM4 8V9H12V8ZM4 11V12H10V11Z',
 save:'M1 1H12V3H15V15H1ZM4 2V6H11V2ZM4 9V14H12V9Z',
 settings:'M1 3H4V1H7V3H15V5H7V7H4V5H1ZM1 10H9V8H12V10H15V12H12V14H9V12H1Z',
 plus:'M6 1H10V6H15V10H10V15H6V10H1V6H6Z',
 menu:'M1 2H15V4H1ZM1 7H15V9H1ZM1 12H15V14H1Z'
 };
 return svg('0 0 16 16','<path fill-rule="evenodd" fill="currentColor" d="'+marks[key]+'"/>','class="fieldIcon" aria-hidden="true"')
}
function fieldFrame(title,key,body,nav='',cls='',close='Close'){
 return '<section class="fieldBook '+cls+'" style="--tone:'+guideInk[key]+'"><header class="fieldHead"><h2>'+fieldIcon(key)+title+'</h2>'+(close?'<button class="fieldClose" id="ok">'+close+'</button>':'')+'</header>'+nav+'<div class="fieldPage">'+body+'</div></section>'
}
function fieldLine(key,title,text,tone=guideInk[key]||guideInk.road){
 return '<div class="fieldLine" style="--tone:'+tone+'"><i>'+(key.startsWith('<')?key:fieldIcon(key))+'</i><div><strong>'+title+'</strong><div>'+text+'</div></div></div>'
}
const fieldLabel=t=>'<div class="fieldLabel">'+t+'</div>';
const fieldMore=(label,body)=>'<details class="fieldMore"><summary>'+label+'</summary><div>'+body+'</div></details>';
const fieldStats=entries=>'<div class="fieldStats">'+entries.map(([title,value,tint])=>'<div style="--stat:'+(tint||'#ffe092')+'"><small>'+title+'</small><b>'+value+'</b></div>').join('')+'</div>';
function fieldBanner(title,copy,model=mount){
 return '<div class="fieldBanner"><div><strong>'+title+'</strong><span>'+copy+'</span></div><aside>'+skyline(0)+bus(model.coat)+'</aside></div>'
}
function chaseHelp(){
 return fieldLine('road','Your landing spot','The green line moves as you change your hand. Finish beyond the red line to stay safe.','var(--mint)')+
 fieldLine('danger','Their next move','The number beside a threat’s name shows the extra meters from its ability this turn. The red arrow shows the current gap. Next Move measures the surge from where you are now. A tie counts as a catch.')+
 fieldLine('play','Read the forecast','All safe covers every choice. Drop decides means some choices get you caught. A red forecast means none will save you. Tap the flag for your position.')+
 fieldLine('plus','One catch, one save','A shield restores a '+tuning.shieldLead+'% lead. Otherwise, Spare Tire breaks to give you '+tuning.spareLead+'%. Without either, a catch ends the run.',guideInk.shop)
}
const fieldTopics=[['play','Basics'],['combo','Combos'],['heat','Frenzy'],['road','Road'],['shop','Shop'],['run','Run']];
function exampleHand(){
 const row=[['Cat',riding('Party')?0:1],['Monkey',1],['Monkey',riding('Party')?1:0]].map(([name,s])=>cards.find(c=>c.name===name&&c.s===s));
 if(row.some(c=>!c))return '';
 const [a,b,c]=row.map(c=>c.base),gains=[a,b+2,(c+2)*2];
 return '<div class="fieldDemo"><div class="fieldHand">'+row.map((c,i)=>'<div>'+face(c)+'<strong>'+c.name+'</strong><small>'+['Base',riding('Party')?'Switch + family':'Color + family','Family + Echo'][i]+'</small><b>'+[a+' Power',b+' + 1 + 1','('+c.base+' + 2) × 2'][i]+'</b></div>').join('')+'</div><div class="fieldSum">Example hand <b>'+gains.join(' + ')+' = '+gains.reduce((x,y)=>x+y)+' Power</b></div></div>'
}
function fieldGuidePage(id){
 const n=frenzyStep,pad=controller.active,ps=controller.sony;
 const action=ps?'✕':'A',move=ps?'L1 and R1':'LB and RB',redraw=ps?'□':'X';
 switch(id){
 case 'play':return fieldBanner('Outrun danger','Reach the flag before you’re caught.')+
  fieldLabel('On your turn')+
  fieldLine('swap','Arrange your animals',pad?'Move a card with <b>'+move+'</b>. Press <b>'+action+'</b> to bench it or bring it back.':'Drag to reorder. Tap to bench a card for next turn. Tap again to unbench.',guideInk.road)+
  fieldLine('card','Replace one card',(pad?'Press <b>'+redraw+'</b>, then <b>'+action+'</b> on one card.':'Tap <b>Redraw</b>, then one card.')+' Start with <b>'+(startRedraws())+'</b> per route. '+refillText(),guideInk.combo)+
  fieldLine('play','Play 1–'+handSize+' cards','Power × Frenzy = Movement (m). You drive first, then stops trigger and the threat advances.')+
  '<button class="fieldNext" data-read="combo">See how combos work <span>›</span></button>'+
  fieldMore('Drawing, discarding & controls',
   fieldLine('card','Draw back to '+handSize,'Played cards go to discard. When the draw pile runs out, discards shuffle back in. '+(pad?'Select either pile to inspect it.':'Tap either pile to inspect it.'))+
   fieldLine('swap','Redraws','A replacement keeps its slot and bench status. The rejected card stays out of its own redraw. Unused redraws expire at the next route.')+
   fieldLine('settings','Shortcuts',pad?'Hold <b>'+(ps?'L2':'LT')+'</b> to inspect. Press <b>'+(ps?'○':'B')+'</b> to undo a move or <b>'+(ps?'△':'Y')+'</b> to play.':'Hover or hold for details. 1–'+handSize+' bench cards, arrows reorder, S toggles Redraw and Space plays.'));
 case 'combo':return exampleHand()+
  fieldLine('star','Stars give base Power','A 2★ Monkey starts with 2 Power.',guideInk.shop)+
  fieldLine('combo','Color and family add Power','Each chain adds <b>+1, +2, +3…</b> independently. '+(riding('Party')?'Party Bus builds a new color streak each hand. The first Monkey changes color and matches the family.':'The red Monkey matches both.')+(riding('Limo')?' '+mount.desc+' Star matches don’t extend color or family streaks.':''))+
  fieldLine(effectSymbol('Echo'),'Matching animals add Echo','The second Monkey scores twice, bonuses included. A third Monkey would score three times.',guideInk.play)+
  fieldMore('Carryover & Echo rules',fieldLine(effectSymbol('Echo'),'Extra plays','Each Echo repeats stars, match Power, Imprint rewards and per-play Mods. It can add Frenzy directly, but adds no meter segments. It cannot create Echoes, advance streaks or repeat once-per-hand or once-per-route effects.')+fieldLine('card','Previous Hand',''+(riding('Party')?'Only family and animal streaks carry over on Party Bus.':'The last card you play carries its streaks forward.')+' The ghost shows your last card. Lit counts include matching cards in a row from the start of this hand. Tap a streak to see the breakdown. Benched cards are skipped.'))+
  '<button class="fieldNext" data-read="heat">Multiply your Power <span>›</span></button>';
 case 'heat':return '<div class="fieldFire"><div>'+fieldIcon('heat')+' Frenzy <strong>×1 → ×2</strong></div><div class="fieldFuse">'+Array.from({length:n},(_,j)=>'<i class="'+(j<n-1?'full':'future')+'"></i>').join('')+'</div><small>One more segment locks in +1 Frenzy</small><div class="fieldMath"><b>12 Power</b> × <b>2 Frenzy</b> = <strong>24 Movement</strong></div></div>'+
  fieldLine('combo','Fill the bar',(riding('Party')?'Switching colors or matching a family':'Matching color or family')+' gives <b>1 segment</b>. Do both for <b>2</b>.'+(riding('Limo')?' Adjacent equal stars add <b>'+segmentText(fleet.limoSegments)+'</b> within a hand.':'')+' Echoes add none.')+
  fieldLine('heat','Keep every full level','Every <b>'+n+' segments</b> locks in +1 Frenzy for the route. A card with no match clears only the unfinished part.')+
  fieldLine('play','Read the preview','Bright segments are yours. Dim ones show gains, stripes show losses. Hold the bar for exact counts.')+
  fieldLine('plus','Overdrive multiplies Frenzy','Add all red <b class="heatTag">+Frenzy</b> bonuses first. Then apply each purple multiplier from Mods or Nitrous. With 5 Frenzy, '+odTag(2)+' gives you 10 Frenzy. Another '+odTag(3)+' takes you to 30.','#d49bff')+
  fieldMore('How the total works',fieldLine('plus','Power × Frenzy','Start at 1 Frenzy. Add locked levels and temporary bonuses before Overdrive. Multiply Power by the final Frenzy to get Movement. Frenzy never multiplies setbacks.')+
  fieldLine('run','No ceiling','Keep stacking levels. Beat the whole route distance in one hand to ignite the score. The Rocket Ship keeps its meter between routes.'));
 case 'road':return fieldBanner('You move first','Reach the flag and escape before the next surge.')+chaseHelp()+
  fieldMore('Regional deck edits',districts.map((zone,i)=>fieldLine(districtGlyph(i),zone.name+' · '+zone.stop,serviceStops.filter(s=>s.zone===i).map(s=>s.detail).join(' '),zone.color)).join('')+'<p>Look for one local offer per route. Choose a card from your draw or discard pile. Your edit is permanent for this run.</p>')+
  fieldMore('Stops, speed & penalties',fieldLine('shop','Roadside signs','Tap a sign to inspect upcoming stops. Choose one bonus at each green Supply Drop. Your safety preview checks every choice. “Drop decides” means only some paths keep you safe. Red Roadblocks apply automatically. Stops are evenly spaced along the route.')+
   fieldLine('danger','The chase speeds up','The threat starts about '+headStartPercent+'% behind. Each turn it moves farther. Tap its name to see the distances.')+
   fieldLine('road','Longer routes','The route multiplier is already included in your displayed Power. Power penalties also affect Echoes and scale to 1.5× in Region 2 and 2× in Region 3.'));
 case 'shop':return fieldLabel('Packs · choose one item')+'<div class="fieldPacks">'+packs.map((pack,i)=>pack&&fieldLine(foil(i,0),pack[0]+' Pack',[
   'Permanently add an animal to your deck. It may have an Imprint.','Install a mod that triggers automatically during your run.',null,'Equip one power. Use it on your turn once per route.','Permanently upgrade a color, family or animal streak.','Choose a permanent deck edit.','Give one animal a permanent Imprint.'][i],pack[2])).join('')+'</div>'+
  fieldMore('Buying & rerolling',fieldLine('shop','Buy before opening','Select an item to see its price and buy it. Pack contents stay hidden until purchase. Skipping doesn’t refund the price. Training offers up to '+(tuning.editSample+(hasMod('tools')?partValues.tools:0))+' eligible cards.')+
  fieldLine('save','Reserve a mod','Tap a mod and pay $1 toward its price to hold it through your next Rest Stop. The deposit expires if unused.')+fieldLine('swap','Reroll','Refresh unreserved Mods. Packs stay put. '+(!firstRoll()?(freeRerolls()>1?'First '+freeRerolls()+' rerolls are free.':'Your first roll is free.'):'Start at $'+prices.reroll+'.')+' Paid rerolls add $'+prices.rerollStep+' to the price until the next shop.')+
  fieldLine('star','Rarity','An Imprint raises animal rarity by one tier up to Legendary. Star values stay the same. Higher pack grades improve the odds.'))+
  fieldMore('Imprints & drop rates',fieldLine('combo','Opening hand','If possible, one animal with an Imprint starts in your hand. Copying or dyeing keeps it.')+
   fieldLine('card','Imprints','Imprints are permanent for the run unless removed or replaced. Double Coat lets you stack different Imprints. See All Cards → Training.')+
   fieldLine('play','Streak levels','Color and family upgrades add Power on every match and its Echoes. Animal Streak adds Frenzy on your first animal match each hand. Permanent bonuses on a Mod only apply while it’s equipped. Permanent card upgrades stay if you sell the Mod.')+
   fieldStats(['Common','Rare','Legendary'].map((v,i)=>[v,tuning.packEnhancement[i]+'%']))+'<div class="fieldNote">Imprint chance by Animal Pack rarity.</div>');
 case 'run':return fieldStats([['Regions',3],['Routes',12],['Bosses',3]])+
  fieldLine('run','Pick a route','Choose one of three threats and rewards at each stop. Beat three routes, then the region boss. Clear all three regions to reach Sanctuary.')+
  fieldLine('shop','Route rewards','Tougher opponents pay more. Wins start at $'+prices.win+' and bosses at $'+prices.bossWin+'. Difficulty 4, 7, 10 and every third level after that add $1 per win. The green number is your guaranteed cash.')+
  fieldLine('danger','Watch the threat','Check the rule before each hand. It can change every turn or trigger '+scheduleText().toLowerCase()+'.')+
  fieldLine('save','Save & quit','This browser keeps one active run. Continue from the latest checkpoint. Replacing a run retires it to Run history.',guideInk.play)+
  fieldLine('star','Unlock higher difficulty','Beat your highest level to unlock the next for that ride. Routes get longer and threats get faster. The final boss adds '+tripNum(routeGrowth[2][1])+'% of its starting distance per level. Replay lower levels anytime.',guideInk.shop)+
  fieldMore('Perks & Endless',fieldLine('settings','Perks','Pick a Perk at the start and after the first two bosses. Monster Truck picks two each time. Tap your vehicle to review them.')+fieldLine('road','Outrun the Universe','Your win is safe at Sanctuary. Shop once more, then race Entropy on one endless road. The region number climbs with your distance. Entropy accelerates every hand.'))+
  fieldMore('Difficulty rules',difficultyNotes(9))+
  fieldMore('Starting decks & Sanctuary',fieldLine('card','Your starting crew','Most rides start with '+starterDeck().length+' animals. School Bus starts with only 1★ and 2★ animals. No Insects. Police Car uses red and blue. Clown Car starts with 30 random animals, 7 or 8 each from 1★ to 4★. Safari Jeep adds a 5★ per family. The tutorial uses a practice deck.')+
  fieldLine('combo','Build your deck',(riding('Party')?'Keep different colors in your deck to build a streak.':'Dye cards to match colors. Wild links colors and Albino links families.')+' Star Training can push stars above 5.')+
  fieldLine('play','Rescue animals','A rescue permanently removes an animal from your deck and sends it to safety. Win the last region to rescue everyone aboard. Sanctuary progress stays on this device.'));
 }
}
function openFieldGuide(back=closeSheet){
 const nav='<nav class="fieldNav" aria-label="How to play topics">'+fieldTopics.map(([id,title])=>'<button data-read="'+id+'" style="--tone:'+guideInk[id]+'">'+fieldIcon(id)+title+'</button>').join('')+'</nav>';
 sheet(fieldFrame('How to play','play','',nav,'manual',''),true);
 $('.manual .fieldHead').insertAdjacentHTML('afterbegin',menuReturn('guideBack'));
 $('#guideBack').onclick=back;
 const root=$('.fieldBook'),page=root.querySelector('.fieldPage');
 function show(id){
  const key=root.querySelector('.fieldNav [data-read="'+id+'"]');
  for(const el of root.querySelectorAll('.fieldNav button'))el.setAttribute('aria-pressed',String(el===key));
  page.innerHTML=fieldGuidePage(id);page.scrollTop=0;page.tabIndex=0;page.setAttribute('aria-label',key.textContent)
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-read]');if(!b)return;
  show(b.dataset.read);
  if(!b.isConnected)root.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 };
 show('play')
}


function fieldThreat(r){
 const map=mapFor(r),course=courseFor(r,map),live=r===room&&['play','busy'].includes(phase),t=live?turn:1;
 const b=r.build,boss=r.boss,changing=boss||formerChiefs.includes(b),charged=changing&&chargedBosses[b.key],hazard=b.hazard;
 const preview=live&&phase==='play'&&playCards(sides[0]).length&&trackView?.forecast;
 const meters=x=>Math.round(x).toLocaleString('en-US')+' m';
 const headline=live?'Turn '+t:'Region '+(map+1),tag=r.endless?'Endless pursuit':charged?scheduleText():b.key==='heads'?'Every hand':promotedChiefs.includes(b)?b.block?'Roadblocks':'Every hand':changing?'Changes each turn':'Route ability';
 let rule;
 if(r.trainingCourse)rule=practiceChase.rule;
 else if(live&&hijacked())rule='Ability disabled · '+(sides[0].silence-turn+1)+' left';
 else if(!changing)rule=hazardText(b,map,preview?trackView.boost?.cost:0);
 else rule=live?bossCaption(b):charged?charged(b,map):bossEffect(b,map);
 const hero='<div class="fieldDanger" style="--haz:'+threats[hazard][1]+'"><aside>'+storm(hazard)+'</aside><div><small>'+(boss?'Boss':'Threat')+' · '+headline+'</small><strong>'+b.name+'</strong></div></div>';
 const example=!live&&!r.trainingCourse&&routeBoost(r,map);
 const ability='<section class="fieldRule"><small>'+fieldIcon('danger')+tag+'</small><div class="ruleCopy">'+rule+'</div>'+(example?'<small>'+example+' before other effects</small>':'')+'</section>';
 let stats=fieldStats([[live?'Your lead':'Head start',meters(live?Math.max(0,pos[0]-pos[1]):headStart(course)+Math.round(course.length*perkAmount('head')/100)),guideInk.play],['Route',r.endless?'Endless':meters(course.length)],['Power boost','×'+course.pace,guideInk.road]]);
 let positions='';
 if(preview){
  const step=trackView.step,boost=trackView.boost,adjust=preview.front-pos[1]-step;
  const breakdown=boost?.enabled&&preview.state!=='escape'?fieldStats([
   ['Without ability',meters(step-boost.meters)],
   ['Extra surge',boostMeters(boost.meters),boost.meters>0?guideInk.danger:guideInk.play],
   ['Total surge',meters(step),step<0?guideInk.play:guideInk.danger]
  ]):'';
  const {state,short,lead}=preview;
  const label=state==='escape'?'Finish before the surge':state==='caught'?meters(short)+' short':state==='safe'?'Safe by '+meters(lead):(state==='spare'?'Spare Tire':'Shield')+' will save you';
  const tone=state==='caught'?'danger':state==='safe'||state==='escape'?'play':'shop';
  const offset=Math.round(preview.front-pos[0]);
  const landing=offset?meters(Math.abs(offset))+(offset>0?' ahead':' behind'):'Level with you';
  if(state!=='escape')positions=fieldLabel('Threat position · '+landing)+fieldStats([['Now',meters(pos[1])],...(adjust?[['Effects',signed(adjust)+' m']]:[]),['Next',meters(preview.front),guideInk.danger]]);
  stats=fieldLabel('This hand')+'<div class="fieldVerdict" style="--tone:'+guideInk[tone]+'">'+fieldIcon(tone==='play'?'run':tone)+'<b>'+label+'</b><span>'+meters(Math.max(0,pos[0]-pos[1]))+' lead now</span></div>'+
    (state==='escape'?'':breakdown||fieldStats([['Surge',boostMeters(step),guideInk.danger],['Next move',landing,offset>=0?guideInk.danger:guideInk.road]]))
 }
 if(r.endless)return sheet(fieldFrame('Endless pursuit','danger',hero+ability+stats+positions+fieldLabel('Base movement before effects')+fieldStats([t,t+1,t+2].map(n=>['Hand '+n,meters(endlessAdvance(n)),guideInk.danger]))+fieldLine('road','No finish line','Your distance never changes Entropy’s speed. Slows can cut its move by up to 75%.')));
  if(r.trainingCourse)return sheet(fieldFrame('Practice chase','danger',hero+ability+stats+positions,'','intel'));
 const stops=roadblockList(r);
 return sheet(fieldFrame(boss?'Boss ability':'Threat ability','danger',hero+ability+stats+
  (!live?fieldLine('shop','Win reward','+$'+guaranteedGold(r)+' · '+(boss?(map===2?'Reach Sanctuary':'Choose a Perk'):editText(r.edit)),guideInk.play):'')+
  (stops?fieldLabel('Upcoming stops')+stops:'')+
  fieldMore('How the chase works',positions+fieldLabel('Base surge before effects')+
    fieldStats([t,t+1,t+2].map(n=>['Turn '+n,meters(baseAdvance(r,map,n)),guideInk.danger]))+chaseHelp()+
    fieldLine('road','Reading distances','Negative positions are before the start. Effects include Movement from cards and stops. Reach the flag to escape before the surge.')),'','intel'))
}
function fieldLog(){
 const groups=new Map();
 for(const msg of historyLog){
  const [,n,body]=/^R(\d+) · (.*)$/s.exec(msg)||['',turn,msg];
  if(!groups.has(n))groups.set(n,[]);
  groups.get(n).push(body)
 }
 const list=Array.from(groups,([n,rows],i)=>{
  const lines=rows.map(s=>{
   // Older saves store text only. Keep the original breakdown available.
   const card=/^You played (.+?) \(([+−-]?[\d,]+ m)\)\. (.*)$/s.exec(s);
   if(card){
    const animal=cards.find(c=>names[c.s]+' '+c.name===card[1]);
    const art=animal?svg('0 0 16 16',portrait(animal.animal),'aria-hidden="true"'):fieldIcon('card');
    const parts=Array.from(new Set(card[3].split(' · ').filter(Boolean)));
    return '<details class="logPlay" style="--tone:'+(animal?light[animal.s]:guideInk.combo)+'"><summary>'+art+'<strong>'+tripText(card[1])+'</strong><b>'+tripText(card[2])+'</b></summary><div>'+parts.map(x=>'<span>'+tripText(x)+'</span>').join('')+'</div></details>'
   }
   const key=s.startsWith(room.build.name)?'danger':s.includes('played ')?'combo':s.includes('Frenzy')?'heat':s.includes('coin')?'shop':s.includes('moved')?'play':'road';
   return '<div class="logItem" style="--tone:'+guideInk[key]+'">'+fieldIcon(key)+'<div>'+tripText(s).replace(/^You · /,'Your hand · ').split(' · ').map((bit,k)=>k?'<span>'+bit+'</span>':'<strong>'+bit+'</strong>').join('')+'</div></div>'
  }).join('');
  return '<details class="fieldMore" '+(i?'':'open')+'><summary>Turn '+n+' <small>'+rows.length+(rows.length===1?' event':' events')+'</small></summary>'+lines+'</details>'
 }).join('');
 sheet(fieldFrame('Route log','road','<div id="raceLog">'+(list||fieldLine('road','No events yet','Play your first hand to start the log.'))+'</div>'))
}
function fieldPrompt(title,desc,actions,key='danger',locked=false){
 sheet(fieldFrame(title,key,fieldLine(key==='danger'?'danger':'save',key==='danger'?'Run progress':'Checkpoint',desc,guideInk[key])+'<div class="fieldActions">'+actions+'</div>','','prompt',''),locked)
}


const showRaceLog=fieldLog;
$('#rules').onclick=()=>openFieldGuide();
$('#restart').onclick=()=>phase==='busy'?waitForTurn():fieldPrompt('Reset run?','This ends your current run and records it as retired.','<button class="action" id="reset">New run</button><button class="key" id="ok">Keep playing</button>');
$('#sheet').addEventListener('click',e=>{if(e.target.closest('#ok')){
  const back=e.target.closest('.fromRunMenu')?.returnToMenu;if(back)back();else closeSheet()
 }
 if(e.target.closest('#reset')){retireTrip('Retired');closeSheet();run()}});
window.addEventListener('keydown',e=>{
 if(drag?.art){if(e.key==='Escape')finishDrag(true);e.preventDefault();return}
 if(modal.open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(!['play','busy'].includes(phase))return;
 if(phase==='busy'&&!$('#roadStop').hidden&&['Space','Enter'].includes(e.code)){e.preventDefault();skipStop=true;return}
 if(e.code==='Space'&&e.target.closest?.('.pileButton,#ultimate,#loadout'))return;
 if(e.code==='KeyZ'){undoOrder();return}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
 e.preventDefault();if(!e.repeat)reorder(selected-(e.code==='ArrowLeft'?1:0));return
 }
 if(e.code==='Space'||e.code==='KeyS'){e.preventDefault();if(!e.repeat)e.code==='KeyS'?toggleRedraw():play()}
 if(e.key==='Escape'&&sides[0].aim)toggleRedraw();
 if(/^[1-9]$/.test(e.key)&&Number(e.key)<=sides[0].hand.length)selectCard(+e.key-1)
});
// Google Visualization returns a callback. Isolate it in an opaque frame, pass
// only the resulting values back, and discard the frame after each request.
function readGuideTab([title,gid,range]){
 return new Promise((resolve,reject)=>{
 const frame=document.createElement('iframe');
 frame.hidden=true;frame.sandbox='allow-scripts';frame.title='Read '+title;
 const url=guideUrl+'/gviz/tq?gid='+gid+'&range='+range+'&headers=1&tqx=out:json;responseHandler:receive&_='+Date.now();
 frame.srcdoc='<script>function receive(data){parent.postMessage(data,"*")}<\/script>'+
 '<script referrerpolicy="no-referrer" src="'+url+'" onerror="receive(null)"><\/script>';
 const timer=setTimeout(()=>finish(null),12000);
 function receive(event){if(event.source===frame.contentWindow)finish(event.data)}
 function finish(data){
 clearTimeout(timer);window.removeEventListener('message',receive);frame.remove();
 try{
 if(data?.status!=='ok'||data.table.cols.at(-1)?.label!=='Card ID')throw Error();
 const rows=data.table.rows.map(row=>data.table.cols.map((_,i)=>{
 const value=row.c[i]?.v;
 return typeof value==='string'?value.trim():value??''
 }));
 resolve(rows.filter(r=>r.some(v=>v!=='')).map(row=>guideRow(title,row)))
 }catch{reject(Error(title+' unavailable. Using saved cards.'))}
 }
 window.addEventListener('message',receive);
 document.body.append(frame)
 })
}
