"use strict";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const M=data.meta;
const balanceValue=id=>M.fields.find(f=>f.id===id)?.value;
const dropOddsLine=M.rarities.map((name,i)=>name+' '+balanceValue('dropOdds.'+i)+'%').join(' · ');
const deliveryCount=balanceValue('ride.Parcel');
const deliveryTimes=deliveryCount===2?'twice':deliveryCount+' times';
const limoSegments=balanceValue('ride.Limo.segments');
const limoCharge=limoSegments+' Frenzy segment'+(limoSegments===1?'':'s');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9★+]+/g,' ').trim();
const slug=s=>normalize(s).replaceAll('★','-star').replaceAll(' ','-');
const at=(k,i)=>data[k][i]?.art||data[k][0]?.art||M.coin;
const colors=['#74b9ff','#ff828a','#52e2ab','#ffb565'];
const rare={Common:'#95e1ce',Rare:'#97beff',Legendary:'#ffd164'};
const lineup=M.chapters;
const threatCount=data.disasters.length+data.bosses.length;
const {prices:P,tuning:T}=M;
const wolf=data.animals.find(a=>a.name==='Wolf'),redWolf=wolf?.faces.findIndex(f=>f.color==='Red')??-1;
const accessByName=new Map(M.fields.filter(f=>f.access).map(f=>[f.cat+'/'+f.entry,f]));
const orderOf=b=>balanceValue(accessByName.get('buses/'+b.name)?.position);
data.buses.sort((a,b)=>orderOf(a)-orderOf(b));
const busArt=at('buses',0);
// Keep the numeric effects from the game and spell out which stat changes.
for(const x of [...data.edits,...data.ultimates,...data.buses,...data.drops]){
 const polish=t=>textTools.edited(t)?t:t.replace('up to 1 cards','one card').replace(/For (\d+) turns\. (.+) \+(\d+), others −(\d+) per play\./,'For $1 turns, $2 gain +$3 Power per play. All other cards lose $4 Power per play.')
 .replace(/^Your (.+) \+(\d+) for (\d+) turns\.$/,'Your $1 gain +$2 Power for $3 turns.')
 .replace('Your cards +2 and','Your cards gain +2 Power and')
 .replace(/(get|gets|gain|gains) \+(\d+)(?=\.| this hand| for the rest| for you| on Blue| and \+)/g,'$1 +$2 Power').replace('and +1 next hand','and +1 Power next hand');
 x.desc=polish(x.desc);if(x.rules)x.rules=x.rules.map(polish)
}
data.streaks.forEach(e=>{if(!textTools.edited(e.desc))e.desc='Each level gives '+e.desc+'.'});
const guide=(name,art,desc,notes,links)=>({name,art,desc,notes,links});
data.guide=[
 guide('How to play',busArt,'Play any number of cards from your hand. Most rides hold '+M.handSize+' animals, Motorcycle holds 3 and Semi Truck holds 5. Reach the flag before the threat catches you.',[
 ['Read a card','The star shows base Power. Each star adds 1 Power before the route multiplier. The frame shows color, the portrait shows the animal, and the bottom label shows family. Star Training can raise Power past 5★ without a cap.'],
 ['Build your hand','All cards start ready. Tap to hold a card for next turn. Tap again to include it. Drag to change the order. Press Redraw, then tap the card to replace. The standalone tutorial teaches Redraw on hand 11. Replay it from Settings in the main menu. Most rides start with '+M.openingRedraws+' redraws and earn '+M.turnRedraws+' after each hand. Police Car skips the automatic refill and needs '+(M.frenzyStep+balanceValue('ride.Patrol.extra'))+' segments per Frenzy level. When your draw pile runs out, your discards shuffle back in.'],
 ['Play your hand','Active cards score from left to right. Keep held cards and refill your hand after each turn. Your ride moves once, then any stops you crossed resolve. Reaching the flag ends the route immediately.'],
 ['Outrun the surge','The threat moves last. A tie counts as a catch. Without protection, one catch ends your run.']],['buses','guide/reading-the-road','guide/scoring','packs']),
 guide('Scoring',at('animals',2),'Power × Frenzy = Movement (m). Match adjacent cards for more Power and Echoes.',[
 ['Read the streaks','Previous Hand shows the last animal you played. Its matching color, family or animal lights up when the first active card continues a streak. Each card shows its Power before Frenzy.'],
 ['Color + family','Consecutive color matches add +1, +2, +3 Power and so on. On Party Bus, matching colors give no Color bonus. Switching colors builds a Color streak that resets each hand. Red → Blue → Red → Blue earns +1, then +2, then +3 Power. Family and animal streaks still carry over. Family matches add the same amount as normal color matches. Both bonuses can apply, and each resets independently. The Limousine adds +'+balanceValue('ride.Limo.move')+' Power and +'+limoCharge+' for each adjacent pair with equal stars in a hand. Three in a row count as two pairs. Star matches do not extend color or family streaks.'],
 ['Animal → Echo','Repeating the same animal in any color gives one extra play, then two, then three. Each Echo repeats stars, match Power, Imprint rewards and per-play Mods. It never creates another Echo or extends a streak. Once-per-hand and once-per-route effects keep their limits.'],
 ['Power × Frenzy = Movement','Movement (m) is how far you drive. With 20 Power and ×3 Frenzy, you travel 60 m. The route multiplier is already included in the displayed Power. Frenzy never multiplies setbacks. Cover a whole route in one hand to ignite the score.']],['guide/frenzy','streaks','animals/wolf','drops/wild-rhythm']),
 guide('Frenzy',data.parts.find(p=>p.key==='tank').art,'Most vehicles lock in +1 Frenzy every '+M.frenzyStep+' segments. Motorcycle needs '+balanceValue('ride.Bike')+'. Each boss you beat on Motorcycle permanently raises your starting Frenzy by one for the rest of that run. Other earned levels normally last one route. There’s no cap.',[
 ['Build the meter','Bright segments show current progress. Muted segments preview gains up to the next level. Stripes show progress at risk. The glowing number shows how much Frenzy this hand will lock in. A color or family match fills one segment. Match both to fill two. On the Limousine, matching stars in the same hand add '+limoCharge+' even if color and family change. Echoes add no segments. Imprints and Mods can still give direct Frenzy on each replay. A miss drops only unfinished segments. With a '+M.frenzyStep+'-segment meter at '+(2*M.frenzyStep+1)+', you fall back to '+(2*M.frenzyStep)+' and keep +2.'],
 ['Add, then multiply','Frenzy multiplies your hand’s Power. Start at 1, add locked levels and red +Frenzy bonuses, then apply each purple Overdrive multiplier from Mods and Nitrous. Frenzy bonuses and Overdrive can use tenths. Meter levels still add a whole point. Temporary bonuses expire after the hand. Ice Cream Truck gains +'+balanceValue('ride.Ice')+' Frenzy for a hand with all four colors. Rocket Ship keeps '+balanceValue('ride.Rocket.carry')+'% of its meter between routes, rounded down to whole segments. Beating a boss resets it. Its routes are '+balanceValue('ride.Rocket')+'% longer.'],
 ['An example','Wild Rhythm grants +'+balanceValue('drop.rhythm')+' Frenzy per Echo on your next hand. With two Echoes, that adds +'+(2*balanceValue('drop.rhythm'))+'. Play your entire hand in one color to trigger Factory Finish for Overdrive ×'+balanceValue('charm.frenzy-3')+'. Starting at ×1 with no other bonuses, the total is ×'+(Math.round((1+2*balanceValue('drop.rhythm'))*balanceValue('charm.frenzy-3')*100)/100)+' Frenzy.']],['guide/overdrive','drops/wild-rhythm','charms/factory-finish','guide/scoring']),
 guide('Overdrive',data.charms.find(c=>c.name==='Factory Finish').art,'Overdrive multiplies your total Frenzy after all bonuses have been added.',[
 ['Red adds. Purple multiplies.','Start with 5 Frenzy. A red +2 Frenzy bonus gives you 7. A purple ×2 Overdrive bonus would double 5 to 10. Get both and you finish with 14 Frenzy.'],
 ['Decimal bonuses','With 10 Power and 2 Frenzy, +0.5 Frenzy brings you to 2.5. Overdrive ×1.5 then gives 3.75 Frenzy. Your 37.5 m rounds to 38 m. Only Movement rounds to the nearest meter.'],
 ['Stacking Overdrive','Each multiplier uses the previous result. With 30 Power and 5 Frenzy, you have 150 m. Overdrive ×2 takes you to 300 m. Another ×6 takes you to 1,800 m. Overdrive lasts for this hand.'],
 ['Nitrous','Overload applies its Overdrive after your Mods, then resets the Frenzy meter. Motorcycle keeps the minimum it earned from bosses.'],
 ['All Overdrive Mods',data.charms.filter(c=>c.overdrive).map(c=>c.name+' ×'+c.overdrive).join(' · ')]],
 ['guide/frenzy','ultimates/overload',...data.charms.filter(c=>c.overdrive).map(c=>'charms/'+slug(c.name))]),
 guide('Reading the road',at('disasters',3),'Check Need before playing. It updates as you drag and redraw cards.',[
 ['Read the gap','Your starting lead is '+M.headStartPercent+'% of the route, with a minimum of 4 m. NEXT marks the threat’s projected position after this hand. The number beside a threat’s name shows the extra meters its ability adds this turn. Tap the threat to see the surge with and without its ability. The road below your ride compresses when the gap is large.'],
 ['Plan for the stops','Check the next '+M.visibleGates+' signs. At a green sign, pick one of two Supply Drops. The sign shows one option. All safe checks every path. Drop decides warns that only some choices save you. Red means no choice can save the hand. Signal Booster adds a third choice. The Delivery Truck applies your pick '+deliveryTimes+', except for shields. Supply Drop shields expire when the route ends. Red Roadblocks apply their penalty automatically.'],
 ['Regional deck edits','At one stop per route, a local offer can replace the second choice of matching rarity. Pine Valley offers Transform and Ranger Lodge. Transform moves one card up its family while keeping color, Imprint and bonus stars. At the top, each extra step adds 1★. Ranger Lodge rescues a card. Ash City recolors or copies them. Caldera trades animals or applies Common Imprints. Inspect the random draw and discard candidates before confirming. These edits are permanent for the run.'],
 ['Supply Drop odds per choice',dropOddsLine+'. Each choice rolls separately. If a rarity has no eligible drops, the others share its odds.'],
 ['Pick for your hand','Fog Bank slows the threat. Trail Feast adds Power to every animal in your next hand. Wild Rhythm adds Frenzy for each Echo that hand.'],
 ['Survive a catch','Red shows the missing distance. Amber means a save will trigger. A shield restores a '+T.shieldLead+'% lead. Spare Tire breaks only if no shield remains and restores a '+T.spareLead+'% lead.']],['drops/fog-bank','drops/trail-feast','drops/wild-rhythm','charms/signal-booster','buses/delivery-truck','roadblocks']),
 guide('Routes & bosses',at('bosses',3),'Drive through three regions. Beat three regular routes and one boss per region to reach the sanctuary.',[
 ['Choose a route','Pick one of three threats and rewards at each stop. Tap the boss above them to plan ahead. The next stop always offers three fresh routes.'],
 ['Pine Valley','Threats and the boss can only gain extra Movement. Check when they speed up.'],['Ash City and Caldera','Expect changing hands, unusual scoring rules and transformations. Most changes expire after the route. Florida Man and Dino Escape make permanent changes to your deck for this run.'],['Cash rewards','Wins pay at least $6. Tougher opponents pay up to $3 extra. Get another $1 per win every three difficulty levels starting at Difficulty 4. The green number includes these bonuses.'],['Face the boss','Each region has one boss. Check its rule before you start, and watch for changing rules on regular routes too.'],['Endless road','Reach Sanctuary to secure your win. Choose Outrun the Universe for one final Rest Stop. Entropy chases you from Region 4 onward, speeding up every hand. The same base speed applies to every run. After hand 5 it grows by 30% each hand. Open your win in Run history for the Endless breakdown.'],['Perks','Choose from three Perks at the start and after each of the first two bosses. Monster Truck takes two each time. Other vehicles take one. All picks stay active through Endless.']],['bosses','bosses/entropy','parts','rewards','guide/reading-the-road']),
 guide('Rest Stop',M.coin,'Start with $'+balanceValue('game.coins')+'. Spend cash between routes. Wins start at $'+P.win+' and bosses at $'+P.bossWin+'. Check each route for its guaranteed payout.',[
 ['Mods','Select a Mod to see its details, then choose Buy. If your slots are full, pick a Mod to replace before paying.'],
 ['Shop odds',M.rarities.map((name,i)=>name+' '+balanceValue('shopOdds.'+i)+'%').join(' · ')+'. Unavailable tiers are skipped.'],
 ['Training','Garbage Truck gets a free rescue after every win. Food Truck lets you raise one of three cards by '+balanceValue('ride.Food')+'★. Cement Mixer merges your two most played cards on that route. Open a Training Pack to choose a deck change.'],
 ['Reroll','Refresh unreserved Mods only. Packs stay put. The first roll costs $'+P.reroll+'. Each paid reroll adds $'+P.rerollStep+' to the price until the next Rest Stop.'],
 ['Packs','Each stop offers three random packs, or four with Window Shopping. Duplicate packs can appear. Select one to inspect it. Buy it to reveal the choices inside. Santa’s Sleigh also starts with three free packs.']],['charms','edits','packs','guide/sanctuary']),
 guide('Deck building',at('packs',0),'A standard starting deck has '+M.starterCount+' cards across '+M.colors.length+' colors and '+M.families.length+' families.',[
 ['Permanent for this run','Permanent upgrades on a Mod apply while it’s equipped. Permanent changes to cards and streaks stay even if you sell the Mod. Starting a new run resets these upgrades.'],
 ['Focus your deck','Motorcycle draws three cards, Semi Truck draws five. Training offers up to '+T.editSample+' eligible cards. Checking Deck or Mods keeps your selection. A streak upgrade offers three random choices.'],
 ['Add an Imprint','Animals normally carry one Imprint. Double Coat lets you stack different Imprints. Imprints are permanent for the run unless removed or replaced. Copying or recoloring a card keeps its Imprint.'],
 ['Opening hand','If any animal in your deck has an Imprint, one of those animals starts in your opening hand.']],['animals','edits','enhancements','guide/sanctuary']),
 guide('Sanctuary',at('animals',0),'Rescue passengers during the run or reach the final flag to rescue everyone still aboard.',[
 ['Rescue early','Use Sanctuary Training or a Rescue reward to rescue selected animals. Removing a card makes the others easier to draw.'],
 ['Restore the Valley','The Forest is home to mammals, the Wetlands to birds, the Jungle to reptiles, the Ocean to fish and the Meadow to insects. Complete a family to earn a gold statue in its habitat.'],
 ['Build projects','Each habitat has four projects. They unlock at 1, 8, 24 and 50 rescues in that habitat. The third also needs two different animals and the fourth needs three. Earlier rescues count.'],
 ['Place and visit','Open Projects and choose Build. Tap a ring or an open spot, or use Place here. The footbridge stays at the river crossing. Choose Visit to replay an activity or move a project.'],
 ['Family activities','Build the last project to see a moonlit gathering in the Forest, a flying V in the Wetlands, an eruption in the Jungle, a spiral of fish in the Ocean, or a firefly dance in the Meadow. Gather calls your residents over.'],
 ['Decorate','Choose Decor in a habitat or Decorate in the Valley. Rescues in that habitat unlock the lodge (1), fence (5), beacon (25), lanterns (50), arch (100) and flags (150). The Valley counts every rescue. Decorating never spends animals.'],
 ['Animal milestones','Rescue the same animal 10 times for flowers, 50 for a lantern, 100 for a halo and 500 for a crown. Open Animals and tap a resident to see its progress and the colors you have saved.'],
 ['Golden animals','Each rescue has a 1% chance to reveal a Golden variant, guaranteed by the 100th rescue of that animal. Select it to switch between Golden and Original. Sanctuary rewards are cosmetic.'],
 ['After a run','Your sanctuary stays on this device across runs. Deck changes, streak levels, Mods and vehicle abilities reset on a new run.']],['edits/sanctuary','guide/routes-bosses','guide/rest-stop'])
];
const sections=[
 ['guide','How to play',busArt],['animals','Animals',at('animals',2)],['buses','Vehicles',at('buses',0)],['streaks','Streaks',at('streaks',9)],
 ['parts','Perks',data.parts.find(p=>p.key==='tools').art],['charms','Mods',at('charms',0)],['ultimates','Nitrous',at('ultimates',0)],['enhancements','Imprints',data.packs.find(p=>p.kind===6).art],['edits','Training',at('edits',1)],['packs','Packs',at('packs',0)],
 ['disasters','Threats',at('disasters',0)],['bosses','Bosses',at('bosses',3)],['drops','Supply Drops',data.parts.find(p=>p.key==='supply').art],['roadblocks','Roadblocks',at('roadblocks',0)],['rewards','Route rewards',data.packs.find(p=>p.kind===4).art]
];
const title=Object.fromEntries(sections.map(([k,v])=>[k,v]));
const navMap=Object.create(null),flat=[];
const labels=['Redraws','Frenzy','Overdrive','Echo','Power','Movement','Cash','Shield','Animal','Family','Color'];
const cashReward=data.rewards.find(r=>r.kind===9);
const rewardCopy={'Copy a card twice':'Add two permanent copies of one card, keeping its Imprint.','Rescue up to 2 animals':'Permanently remove up to two animals from your deck and send them to Sanctuary.','Recolor up to 2 cards':'Permanently change up to two cards to the same color.',...Object.fromEntries(data.packs.map(p=>[p.name,p.desc])),[cashReward.name]:'Add $'+balanceValue('game.coinReward')+' to your regular route payout.','Choose a rare animal':'Permanently add an animal to your deck. Plain cards are Rare. Cards with an Imprint are Legendary.'};
data.rewards.forEach(r=>r.desc=rewardCopy[r.name]||r.name);
for(const a of data.animals)a.desc='Gives '+a.stars+' base Power per play. '+(a.shop?'Find it in Animal Packs.':'Starts in your deck.');
for(const [k] of sections)data[k].forEach((e,i)=>{
 e.locked=!!accessByName.get(k+'/'+e.name)?.value;e.cat=k;e.num=i;e.id=k+'/'+slug(e.name);if(navMap[e.id])e.id+='-'+(i+1);
 const body=[e.name,e.overdrive?'Overdrive Frenzy multiplier':'',e.previousName,title[k],e.group,e.rarity,e.desc,k==='edits'?e.rules?.join(' '):'',e.notes?.flat().join(' '),e.source,e.stars?e.stars+' star '+e.stars+'★ '+e.faces.map(f=>f.color).join(' ')+' '+(e.shop?'wild':'starter'):'',e.cat==='streaks'?'Stampede':''].join(' ');
 e.search=normalize(body)+(body.includes('$')?' cash':'');e.effects=labels.filter(s=>e.search.includes(s.toLowerCase().replace(/s$/,''))||s==='Movement'&&/\b(?:advance|push|backward|jump|leap|moves?)\b/.test(e.search));
 navMap[e.id]=e;flat.push(e)
});
navMap['ultimates/overdrive']=navMap['ultimates/power-surge'];
// Older links and search terms still lead to the same entries.
for(const k of ['packs','rewards']){
 navMap[k+'/enhancement-pack']=navMap[k+'/trait-pack']=navMap[k+'/imprint-pack'];
 navMap[k+'/ultimate-pack']=navMap[k+'/nitrous-pack'];
 navMap[k+'/deck-edit-pack']=navMap[k+'/training-pack'];
}
navMap['charms/trait-tuner']=navMap['charms/imprint-tuner'];
navMap['disasters/giant-ape']=navMap['disasters/'+slug("Harambe's Revenge")];
navMap['disasters/robot-revolt']=navMap['disasters/ai-uprising'];
for(const e of [...data.disasters,...data.bosses])navMap[(e.boss?'disasters/':'bosses/')+slug(e.name)]??=e;
navMap['streaks/species-streak']=navMap['streaks/chorus']=navMap['streaks/animal-streak'];
navMap['rewards/save-up-to-2-animals']=data.rewards[1];
navMap['rewards/gain-'+balanceValue('game.coinReward')+'-coins']=cashReward;
for(const e of data.packs.concat(data.rewards,data.streaks))for(const [name,alias] of [['Nitrous Pack','ultimate pack'],['Imprint Pack','enhancement pack'],['Training Pack','deck edit pack'],['Animal Streak','chorus species streak']])if(e.name===name)e.search+=' '+alias;
// Keep old vehicle bookmarks working after switching to vehicle names.
for(const field of M.fields.filter(f=>f.id.startsWith('ride.'))){
 const ride=data.buses.find(b=>b.name===field.entry);
 if(ride)navMap['buses/'+slug(field.id.slice(5))]=ride
}
// Preserve pre-Mod bookmarks. The underlying category and tuning keys stay stable.
for(const e of data.charms)if(e.previousName)navMap['charms/'+slug(e.previousName)]=e;
for(const k of ['packs','rewards'])navMap[k+'/charm-pack']=navMap[k+'/mod-pack'];
// Existing bookmarks follow the card or charm that occupied the same slot.
for(const tab of ['packs','rewards']){
 navMap[tab+'/stampede-pack']=navMap[tab+'/streaks-pack'];
 navMap[tab+'/remix-pack']=navMap[tab+'/deck-edit-pack']
}
navMap['rewards/upgrade-a-streak']=navMap['rewards/streaks-pack'];
navMap['animals/rabbit']=navMap['animals/cat'];
navMap['animals/tiger']=navMap['animals/wolf'];
navMap['animals/pelican']=navMap['animals/owl'];
navMap['charms/lucky-rabbit']=navMap['charms/lucky-cat'];
const resolve=id=>navMap[id]||data[id]?.[0]||wolf||data.animals[0];
// The original category stays stable for saves, balance IDs and older links.
const publicId=id=>id.replace(/^ultimates(?=\/|$)/,'nitrous').replace(/^enhancements(?=\/|$)/,'imprints');
const url=e=>'#'+publicId(e.id);
navMap.imprints=navMap.traits=data.enhancements[0];
for(const imprint of data.enhancements)navMap[publicId(imprint.id)]=navMap[imprint.id.replace(/^enhancements\//,'traits/')]=imprint;
navMap.nitrous=data.ultimates[0];
for(const power of data.ultimates){
 navMap[publicId(power.id)]=power;
 power.search+=' ultimate ultimates'
}
const player=$('#player'),movie=$('#movie');
const art=(e,i=0)=>e.cat==='drops'?M.sky[e.scene]:e.cat==='enhancements'?'<span class="mod" style="--tone:'+e.ink+'">'+esc(e.short)+'</span>':e.cat==='packs'?e.tiers[i]:e.art;
const thumb=e=>'<span class="thumb '+e.cat+'" style="--rotation:'+(e.hue||0)+'deg">'+art(e)+'</span>';
const star=n=>'<span class="stars" aria-label="'+n+' stars">'+(n>5?n+'★':'★'.repeat(n))+'</span>';
const shade=e=>e.ink||rare[e.rarity]||({'Mammal':'#ffca78',Bird:'#82d4fa',Fish:'#56dbda',Reptile:'#a3dd88',Insect:'#dea0ff'}[e.group])||'#8ce7cf';
const info=e=>e.cat==='animals'?e.group:e.rarity||(e.cat==='edits'?'Auto rarity':e.group)||(e.cat==='buses'?'Run power':e.cat==='rewards'?'Route reward':title[e.cat]);
function links(ids=[]){return '<div class="links">'+ids.filter(id=>navMap[id]||data[id]?.length).map(id=>{const e=resolve(id);return '<a href="'+url(e)+'">'+thumb(e)+'<span>'+esc(id.includes('/')?e.name:title[e.cat])+'</span><i>›</i></a>'}).join('')+'</div>'}
const block=(name,body)=>'<section class="block"><h3>'+esc(name)+'</h3>'+body+'</section>';
const text=(s)=>'<p>'+esc(s)+'</p>';
const note=(name,body)=>'<div class="note"><b>'+esc(name)+'</b>'+text(body)+'</div>';
const stats=items=>'<div class="stats">'+items.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
function table(head,rows){return '<div class="table"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function face(e,i){
 const f=e.faces[i],img=f.svg.includes('@@')?f.svg.replace('@@',e.art.match(/<g [^>]*>([\s\S]+)<\/g>/)[1]):f.svg;
 return '<div class="animalCard" style="color:'+f.ink+'">'+img+'</div>'
}
const watch=(i,label)=>'<button class="watch" data-play="'+i+'"><span>▶</span> '+label+'</button>';
let current,category,query='',group='',rank='',effect='',matches=[],tier=0;
const compact=matchMedia('(max-width:850px)');
$('#brand').innerHTML=busArt+'<div><span class="libraryTitle">'+M.logo+'<small>RESCUE MISSION</small></span><b>Library</b></div>';
const statsLink=$('#statsLink'),ownerTools=$('#ownerTools');
const sandboxLink=ownerTools?.content.querySelector('#sandboxLink');
let showSandbox=location.protocol==='file:'&&ownerTools?.hasAttribute('data-local-owner');
if(sandboxLink)window.StampedeOwner?.watch(grant=>{
 showSandbox=!!grant;
 if(showSandbox)statsLink.after(sandboxLink);
 else sandboxLink.remove()
});
function nav(){
 $('#sections').innerHTML=sections.map(([k,l,img],i)=>((k==='guide'||k==='parts'||k==='disasters')?'<h2>'+({guide:'Essentials',parts:'Workshop',disasters:'On the road'}[k])+'</h2>':'')+'<a href="#'+publicId(k)+'" data-section="'+k+'" '+(category===k?'aria-current="page"':'')+'><span class="icon">'+img+'</span>'+l+'<small>'+data[k].length+'</small></a>').join('')+'<a href=finishes.html><span>▦</span> Defeat gallery</a><a id="show" href="#showcase"><span>▶</span> Watch all '+lineup.length+'</a>'
 $('#sections [data-section=guide]').after(statsLink);
 if(showSandbox&&sandboxLink)statsLink.after(sandboxLink);
}
function filter(id,hint,items,value){
 return '<select id="'+id+'" aria-label="'+hint+'"><option value="">'+hint+'</option>'+items.map(n=>'<option '+(value===String(n)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
}
function dropGrade(e){
 const icon={Common:'◆',Rare:'✦',Legendary:'★'}[e.rarity];
 return '<span class="dropGrade" style="--grade:'+rare[e.rarity]+'"><i aria-hidden="true">'+icon+'</i>'+esc(e.rarity)+'</span>'
}
function list(){
 const k=category,base=query?flat:data[k],unique=key=>[...new Set(base.map(e=>e[key]).filter(Boolean))];
 const options=unique('group'),hasRarity=unique('rarity').length>0,animal=k==='animals',mechanics=['ultimates','charms','drops','disasters','bosses'].includes(k);
 const term=normalize(query).replace(/\btrait(s?)\b/g,'imprint$1'),tokens=term.split(' ');
 matches=base.filter(e=>query?tokens.every(word=>e.search.includes(word)) : (!group||group===e.group)&&(!rank||rank===(animal?e.stars+'★':e.rarity||(k==='edits'?'Auto':'')))&&(!effect||e.effects.includes(effect)));
 if(query)matches.sort((a,b)=>Number(normalize(b.name).startsWith(term))-Number(normalize(a.name).startsWith(term)));
 const optionsHTML=query?'':(options.length>1?filter('group',animal?'All families':k==='charms'?'Playstyle':'All groups',options,group):'')+(animal||hasRarity?filter('rank',animal?'All stars':'All rarities',animal?[1,2,3,4,5].map(n=>n+'★'):k==='edits'?['Auto',...M.rarities]:M.rarities,rank):'')+(mechanics?filter('effect','All effects',labels.filter(l=>base.some(e=>e.effects.includes(l))),effect):'');
 $('#listTools').innerHTML='<div class="listTitle"><h1>'+(query?'Search results':title[k])+'</h1><span>'+matches.length+'</span>'+(query||group||rank||effect?'<button id="reset">Clear</button>':'')+'</div>'+(optionsHTML?'<div class="filters">'+optionsHTML+'</div>':'');
 $('#entries').innerHTML=matches.map(e=>'<a class="row" data-entry="'+e.id+'" '+(e===current?'aria-current="true"':'')+' href="'+url(e)+'">'+thumb(e)+'<span class="rowInfo"><strong>'+esc(e.name)+'</strong><small style="color:'+(e.rarity&&!query?rare[e.rarity]:'')+'">'+(e.cat==='drops'&&e.rarity?dropGrade(e)+(e.locked?' · Locked':query?' · Supply Drop':''):esc(e.locked?'Locked':query?title[e.cat]:info(e)))+'</small></span>'+(e.stars?star(e.stars):'<span class="arrow">›</span>')+'</a>').join('')||'<div class="empty">No matches.<br>Try another search or clear the filters.</div>';
 $('#browse').innerHTML=(query?'Search results':title[k])+' <small>'+matches.length+' ▾</small>';
 all('[data-step]').forEach(b=>b.disabled=matches.length<2)
}

const familyLink=e=>data.streaks.find(b=>b.name.toLowerCase().startsWith(e.group.toLowerCase()))?.id;
function faceDetails(e,f){
 return f.color+' '+f.name+' · '+f.stars+' Power. '+(f.desc||'Matches '+f.color.toLowerCase()+' cards and '+e.group.toLowerCase()+' cards for extra Power.')
}
function animalDetail(e){
 const buddies=data.charms.filter(c=>c.desc.includes(e.group));
 const swatch=e.faces.findIndex(f=>normalize(query).split(' ').includes(f.color.toLowerCase()));
 const options=[...buddies.map(c=>c.id),familyLink(e),'streaks/animal-streak'];
 return stats([['Base Power',e.stars],['Source',e.rarity?(e.shop?'':'Starter + ')+e.rarity:e.shop?'Wild animal':'Starting deck'],['Family',e.group]])+
 block('Card colors','<div class="cards">'+e.faces.map((f,i)=>'<button aria-label="'+f.color+' '+e.name+' details" aria-pressed="'+(swatch===i)+'" data-face="'+i+'">'+face(e,i)+'</button>').join('')+'</div><p id="variant" aria-live="polite">'+esc(swatch>=0?faceDetails(e,e.faces[swatch]):e.desc)+'</p>')+
 block('Matching bonuses',text('Play another '+e.group.toLowerCase()+' for extra Power. Repeat '+e.name+' in any color to add an Echo. A color match also adds Power.')+links(options.slice(0,4)))
}
function guideDetail(e){
 let s=text(e.desc);
 e.notes.forEach(([a,b],i)=>{
  s+=note(a,b);
  if(i===1&&e.num===1&&redWolf>=0){
   const rank=wolf.faces[redWolf].stars,move=[rank,(rank+2)*2,(rank+4)*3];
   s+=block('Three red Wolves','<div class="example">'+move.map((v,n)=>'<div>'+face(wolf,redWolf)+'<strong>'+v+' Power</strong><small>'+(n?'('+rank+' + '+n+' + '+n+') × '+(n+1):rank+' × 1')+'</small></div>').join('')+'</div>'+text('From a fresh hand that’s '+move.reduce((a,b)=>a+b,0)+' Power. The second Wolf plays twice, and the third plays three times.'))
  }
 });
 if(e.num===4)s+=block('Difficulty 1 distances (m)',table(['Region','Route 1','Route 2','Route 3','Boss'],M.courses.map((row,i)=>[i+1,...row.map(b=>b.length.toLocaleString('en-US'))])))+block('Extra distance per difficulty level',text('Difficulty 1 reduces base threat speed by '+balanceValue('game.firstGearRelief')+'% on regular routes and bosses. The tutorial and Endless use their own speeds. From Difficulty 2 onward, each level adds a percentage of the original distance. Vehicle bonuses apply afterward. Threats scale with distance and gain another '+balanceValue('game.difficultySpeed')+'% of base speed per level.')+table(['Region','Regular routes','Boss'],M.courses.map((_,i)=>[i+1,...[0,1].map(b=>balanceValue('difficulty.'+i+'.'+b)+'%')]))+text('Route Power multipliers stay the same across difficulty levels. These apply before Frenzy.')+table(['Region','Route 1','Route 2','Route 3','Boss'],M.courses.map((row,i)=>[i+1,...row.map(b=>'×'+b.pace)])));
 return s+block('Explore',links(e.links))
}
const bossTips={
 lock:'Move Reptiles into the middle seats before the next eruption.',wind:'Save Sandstorm for a charged surge.',flood:'Fish keep their Power during the penalty.',clock:'Compare your lead to the surge on turns 3, 6 and 9.',clone:'Check the bonus meters as you change your hand. Bigger hands can also pull Doppelbus closer.',tax:'Spend spare redraws on a charged turn before playing.',rocket:'Expect the biggest surge late in the route, after several stops.',swarm:'Finish charged hands with a low-star animal. Each Worker Bee you play strengthens the next one.',heads:'Compare the extra Movement from a new color with the extra meters it gives King Hydra.',beam:'The blocked slot cycles first, middle, last. Put the lowest scorer there.',prism:'Alternate a three-color hand with a hand containing a repeated color.',tiny:'Compare the forecast on both turns. Two-star cards stay unaffected.',dj:'Move your best scorer to the highlighted slot.',duck:'Odd stars are safe on the first turn. Even stars take over on the second.',void:'Start with Blue and Green. Switch to Red and Orange on turn two.',hound:'Link the last two cards by color on the first turn and by family on the next.',lucky:'A 1★, 2★ and 4★ hand reaches seven. Replace the 4★ with a 3★ to reach six.',order:'Start with low to high ranks. Equal ranks work in either direction.'
};
function detailBody(e){
 const k=e.cat,i=e.num;
 if(k==='animals')return animalDetail(e);
 if(k==='guide')return guideDetail(e);
 const variants=e.rules?table(k==='edits'?['Rarity','Training']:['Region','Effect'],e.rules.map((r,j)=>[k==='edits'?M.rarities[j]:j+1,esc(r)])):'';
 const access=accessByName.get(k+'/'+e.name);
 const availability=access?.goalKey?note(e.locked?'Disabled':access.goalText?'Unlock goal':'Starter',e.locked?'Disabled in settings.':access.goalText?access.goalText+' Available from the next run.':'Available from the start.'):'';
 const chip=e.overdrive?'<a class="wikiDrive" href="#guide/overdrive">⚡ ×'+e.overdrive+' OVERDRIVE ›</a>':'';
 const desc=e.overdrive&&k==='ultimates'?e.desc.replace(/^Overdrive ×\d+(?:\.\d+)?\. /,''):e.desc;
 const effect=chip+(variants||'<p class="lead">'+esc(desc).replace(/\+\d+(?:\.\d+)? Frenzy\b/g,v=>'<b class="wikiHeat">'+v+'</b>')+'</p>')+availability;
 const end=(a,b,refs)=>effect+note(a,b)+block('Related',links(refs));
 if(e.endless)return '<a class="watch" href="finishes.html#entropy">▶ Watch catch</a>'+effect+
  note('After Sanctuary','Choose Outrun the Universe for one last Rest Stop. From Region 4 on, you face Entropy on a single road with no finish line or Supply Drops.')+
  note('Distance record','Entropy follows the same schedule for every vehicle and difficulty. Your distance never changes its speed. Open your Sanctuary win in Run history to review your Endless hands and stats.')+
  block('Beyond Sanctuary',table(['Region','What changes'],[['4','Earth breaks apart.'],['5','Stars and planets disappear.'],['6','Galaxies collapse and color fades.'],['7','The road breaks into fragments.'],['8+','The last light disappears.']]))+
  block('Related',links(['guide/routes-bosses','guide/reading-the-road','guide/rest-stop']));
 if(k==='disasters'||k==='bosses'){
  const tip=bossTips[e.key]||e.tip;
  return (e.chapter>=0?watch(e.chapter,'Watch catch'):'<a class="watch" href="finishes.html#'+slug(e.name)+'">▶ Watch catch</a>')+effect+note('Win reward','$'+((e.boss?P.bossWin:P.win)+(e.bounty||0))+' before difficulty and build bonuses.')+(e.region?note('Appears in',e.region):'')+(tip?note('What to try',tip):'')+
   block(e.block?'Roadblock':'More on the road',links(e.block?['roadblocks/'+slug(e.block.name),'guide/reading-the-road']:['guide/reading-the-road','charms/spare-tire','ultimates/sandstorm','drops/shelter']))
 }
 if(k==='roadblocks')return end('Stops '+e.at.join(' and '),e.source+' replaces these two Supply Drops with Roadblocks.', [(data.bosses.some(b=>b.name===e.source)?'bosses/':'disasters/')+slug(e.source),'guide/reading-the-road']);
 if(k==='parts'){
  const related={storage:'charms',battery:'guide/how-to-play',market:'packs',dealer:'guide/rest-stop',cargo:'packs',tools:'edits',reserve:'guide/rest-stop'};
  return end(e.group,e.group==='Start only'?'Choose this when starting a run. The cash is available right away.':(e.group==='Boss only'?'Available after the Region 1 and 2 bosses.':'Available at the start and after the Region 1 and 2 bosses.')+' Pick one of three offers, or two with Monster Truck. Perks stay active through Endless and never repeat.',[related[e.key]||'guide/rest-stop','buses','guide/routes-bosses'])
 }
 if(k==='buses'&&e.name==='Delivery Truck')return end('One pick, '+deliveryCount+' activations','A Supply Drop shield blocks one catch this route. The truck multiplies Daybreak’s redraws, leaving its shield unchanged. With one Roof Rack, you get '+balanceValue('charm.supply')+' shields and other bonuses activate '+(deliveryCount*balanceValue('charm.supply'))+' times. Roadblocks still trigger once.', ['drops','charms/roof-rack','charms/signal-booster','guide/reading-the-road']);
 if(k==='buses')return end('Vehicle Ability','Pick a ride before your first route. Difficulty unlocks are separate for each vehicle.', ['parts','guide/how-to-play','guide/rest-stop','guide/scoring']);
 if(k==='charms'){
  const pair=e.name==='Signal Booster'?['drops','buses/delivery-truck']:data.charms.filter(c=>c!==e&&c.group===e.group).slice(0,2).map(x=>x.id);
  return stats([['Rarity',e.rarity],['Price',M.coin+' $'+e.cost],['Slots',M.charmLimit+' total']])+end('How to get it',(e.offer?'Offer requirement · '+e.offer+' ':'')+(e.name==='Full Overhaul'?'Buy at a Rest Stop. ':'Buy at a Rest Stop or choose from a Mod Pack. ')+(e.name==='Spare Tire'?'Shields trigger first. This Mod breaks only if it saves your run.':e.group==='Growth'?'Only progress while equipped counts. New levels apply on your next hand.':'The effect is automatic while equipped.'),['packs/mod-pack',...pair,e.name==='Spare Tire'?'drops/shelter':'guide/scoring'])
 }
 if(k==='streaks')return end('Permanent for the run',e.group==='Animal'?'Start at level 1. At level 3 your first animal match adds '+(2*balanceValue('streak.'+i))+' Frenzy each hand.':'Start at level 1. At level 3 every matching card adds '+(2*balanceValue('streak.'+i))+' extra Power, including Echoes.', ['packs/streaks-pack',i===9?'guide/frenzy':'guide/scoring']);
 if(k==='ultimates')return end('When to activate','Equip one Nitrous power. Activate it on your turn before you play a hand. It recharges at the start of each route.',['packs/nitrous-pack','guide/reading-the-road']);
 if(k==='enhancements')return end('Permanent for the run','Each card can hold one Imprint. You’ll be asked before replacing an existing Imprint. Find one in an Imprint Pack or on a new animal.',['packs/imprint-pack','packs/animal-pack','charms/performance-chip']);
 if(k==='edits'){
  const source=e.rarity?'Only the '+e.rarity+' version is offered.':'Each offer rolls a rarity.';
  const sample='Choose from up to '+T.editSample+' eligible cards before Perks.';
  return end('Training',source+' Look for this option in a Training Pack. '+sample,['packs/training-pack','guide/deck-building'])
 }
 if(k==='packs')return (e.grade!=null?text('Fixed grade · '+M.grades[e.grade]):'')+'<div class="tierButtons">'+M.grades.map((g,j)=>'<button data-tier="'+j+'" aria-pressed="'+(j===tier)+'">'+g+'</button>').join('')+'</div>'+effect+
  block(i===0?'Base odds per choice':'Odds per choice',table(['Price',...M.rarities],[['$'+P.packs[e.kind][tier],...M.odds[tier].map(v=>v+'%')]]))+
  text(i===0?'Auto uses the first wild animal for Common and the second for Rare or Legendary. A fixed pack rarity overrides that rule. Legendary adds a star. An Imprint raises rarity by one tier, up to Legendary. Imprint odds by base rarity are '+T.packEnhancement.map(n=>n+'%').join(', ')+' respectively.':'Choose one of up to three offers. Cargo Rack adds choices. With Auto, free route packs improve with each region.')+
  block('Inside this pack',links(({0:['animals','enhancements'],1:['charms','guide/rest-stop'],3:['ultimates','guide/how-to-play'],4:['streaks','guide/scoring'],5:['edits','guide/deck-building'],6:['enhancements','guide/deck-building']})[e.kind]));
 if(k==='drops'){
  const repeated=e.name==='Daybreak'?'The Delivery Truck gives you '+(balanceValue('drop.Daybreak')*deliveryCount)+' redraws and one shield.':
   [18,23].includes(e.rule)||e.name==='Firebreak'?'The Delivery Truck grants no extra shield.':{
   'Fog Bank':'The Delivery Truck extends the slowdown to '+(balanceValue('drop.fog.turns')*deliveryCount)+' turns. The threat still slows by '+balanceValue('drop.fog.slow')+'%.',
   'Trail Feast':'The Delivery Truck grants +'+balanceValue('drop.feast')*deliveryCount+' Power per animal next hand.',
   'Wild Rhythm':'The Delivery Truck grants +'+(Math.round(balanceValue('drop.rhythm')*deliveryCount*10)/10)+' Frenzy per Echo next hand.'
  }[e.name]||'The Delivery Truck activates your pick '+deliveryTimes+'.';
  return end('Supply Drop odds per choice',dropOddsLine+'. Unavailable rarities are skipped. Pick one of two bonuses at a green sign. Signal Booster adds a third choice. '+repeated,['guide/reading-the-road','charms/signal-booster','buses/delivery-truck','charms/roof-rack','roadblocks'])
 }
 if(k==='rewards')return end('After a win','Each route pays the cash shown in green plus its listed reward. Tougher threats pay more. Collect both before the Rest Stop.',[e.pack!=null?'packs/'+slug(e.name):e.kind===10?'animals':'guide/deck-building','guide/routes-bosses']);
 return effect
}
function show(e){
 const k=e.cat,scene=k==='drops'?M.sky[e.scene].replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" '):['bosses','disasters','roadblocks'].includes(k)?M.night:M.country;
 const stamp=e.endless?'Endless':k==='animals'?e.group:k==='disasters'||k==='parts'?e.group:e.rarity||(k==='edits'?'Training · Auto rarity':e.group)||title[k];
 const subtitle=e.endless?'<span class="counter">Region 4 onward</span>':e.stars?star(e.stars):e.index?'<span class="counter">'+(e.boss?'Boss':'Threat')+' '+String(e.index).padStart(2,'0')+' / '+threatCount+'</span>':'';
 $('#detail').innerHTML='<div class="hero '+k+'" style="--accent:'+shade(e)+';--rotation:'+(e.hue||0)+'deg"><div class="land">'+scene+'</div><div class="intro"><small>'+(k==='drops'&&e.rarity?dropGrade(e):esc(stamp))+'</small><h2 class="'+(e.name.length>13?'long':'')+'">'+esc(e.name)+'</h2>'+subtitle+'</div>'+(k==='drops'?'':'<div class="subject">'+art(e,tier)+'</div>')+'</div><div class="body">'+detailBody(e)+'</div>';
 wikiTools.context(e);
 document.title=e.name+' · Backseat Buddies: Rescue Mission Library'
}

function panels(name=''){
 document.body.dataset.panel=name;
 $('#openNav').setAttribute('aria-expanded',name==='nav');$('#browse').setAttribute('aria-expanded',name==='list')
}
function reset(){group=rank=effect=query='';$('#search').value=''}
function setEntry(e,opts={}){
 if(!opts.keep){reset();category=e.cat}
 current=e;tier=e.grade??0;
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
  current=matches[0];tier=current.grade??0;show(current);list();$('#detail').scrollTop=0;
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
  $('#variant').textContent=faceDetails(current,f);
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
 if(document.querySelector("#wording[open]")||player.open||ev.ctrlKey||ev.metaKey||ev.altKey)return;
 if(ev.key==='Escape'){if(query){reset();category=current.cat;list();nav()}panels();$('#search').blur();return}
 if(ev.target===$('#search')&&ev.key==='Enter'&&matches[0]){setEntry(matches[0],{keep:true});ev.target.blur();return}
 if(ev.target.tagName==='INPUT'||ev.target.tagName==='SELECT')return;
 if(ev.key==='/'){ev.preventDefault();$('#search').focus();return}
 if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();browse(ev.key==='ArrowDown'?1:-1)}
});
$('#chapters').innerHTML=lineup.map((e,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(e.name)+'</option>').join('');
let watchIndex=0,continuous=false;
function chapter(n){
 watchIndex=n;$('#chapters').value=n;$('#vName').textContent=continuous?'All '+lineup.length+' catches':lineup[n].name;
 $('#previous').disabled=!n;$('#next').disabled=n===lineup.length-1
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
$('#next').onclick=()=>openMovie(Math.min(lineup.length-1,watchIndex+1),continuous);
$('#previous').onclick=()=>openMovie(Math.max(0,watchIndex-1),continuous);
restore();
