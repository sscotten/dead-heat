const cloggerSprite=threats.length;
threat('Clogger','Clogger','#ffab57',4,13,3,'sludge','Drops 1 and 3 clog. Each pulls Clogger 5% of the route closer.');
threatAdditions.at(-1).block={at:[0,2],name:'Clog',desc:'Clogger moves forward 5% of the route.',action:routeAction(({shift})=>shift(1,Math.ceil(finishSpace*.05)))};
const obesitySprite=threats.length;
threat('Obesity','Obesity','#ff7896',0,7,1,'stampers',surgeRule(45,'if you play your entire hand'),null,h=>h.length===handSize?45:0);

// Former boss locations are part of the map pool. The original three
// retain their live guide IDs, regardless of the stage they are drawn for.
const extraBosses=[];
const firstBossSprite=threats.length;
function chief(key,name,type,color,weather,curse,effect,gateName,desc,action){
 const index=extraBosses.length,hazard=threats.length;
 const site=place(gateName,index%3,index*61%340-170,desc,action);
 bossSites[key]=site;
 threats.push([name,color]);
 extraBosses.push({key,name,type,hazard,weather,curse,effect,site})
}
function clearChain(side){
 Object.assign(side,{last:null,charge:lockedCharge(side.charge),typeRun:0,colorRun:0,colorMove:0,herdRun:0,typeMove:0,echoes:0})
}
chief('beam','Mothership',3,'#7cffbb','beam','Abduction',
 'Your first card scores 0. The blocked slot moves right each turn, then wraps.',
 'Uplink','Triple your next card’s Power.',()=>{sides[0].triple=Number(sides[0].triple||0)+1});
chief('clock','Time Eater',4,'#88edff','void','Time Loop',
 'Every third hand, each boss card gets an extra Echo.',
 'Midnight','Gain 2 redraws.',routeAction(({bus})=>bus.redraws+=2));
chief('clone','Doppelbus',0,'#ed9aff','mist','Carbon Copy',
 'Enemy adds half your best card to its last card.',
 'Detour','Push the threat back 8% of the route.',routeAction(({shift})=>shift(1,-Math.ceil(finishSpace*.08))));
chief('prism','Prism King',1,'#f49dff','pixel','Spectrum',
 'Play 3+ colors to double your last card or it scores 0. Next turn, repeat a color.',
 'Paint Spill','Red and Blue cards gain +3 Power for the rest of this route.',()=>{for(const s of [0,1]){const k=colorSlot(s);terrain[k]+=3;terrainNames[k].push('Paint Spill')}});
chief('tiny','Titan Rex',2,'#ff965e','stone','Tiny Giants',
 'Your 1★ cards score double and your 3★ or higher cards score half. They swap each turn.',
 'Footprints','Your next 3 cards each gain +1 Echo and play one extra time.',()=>{sides[0].gateEcho=(sides[0].gateEcho||0)+3});
chief('dj','Bass Kraken',3,'#62e6ff','pixel','Bass Drop',
 'Your second card scores double, the others half. The bonus moves right each turn.',
 'Encore','Your next card gets +2 Echoes and plays two extra times.',()=>{sides[0].doubleEcho=Number(sides[0].doubleEcho||0)+1});
chief('tax','Gold Goblin',4,'#ffd77b','coin','Hoard Tax',
 'Last card +2 Power per redraw you hold after playing, up to +8.',
 'Cashback','Advance 2 spaces per remaining redraw (max 5).',routeAction(({shift,bus})=>shift(0,pace*Math.min(10,bus.redraws*2))));
chief('rocket','Star Engine',1,'#ff7856','meteor','Liftoff',
 'Enemy’s first card gains 1 Echo per roadblock.',
 'Launchpad','Leap forward 6 spaces.',routeAction(({shift})=>shift(0,6*pace)));
chief('duck','Doom Duck',3,'#ffdf55','bubbles','Odd Duck',
 'Your odd-star cards score ×1.5 and your even-star cards score 0. They swap each turn.',
 'Duck Pond','All Fish gain +3 Power for the rest of this route.',()=>{terrain[3]+=3;terrainNames[3].push('Duck Pond')});
chief('void','Night Sun',2,'#9aafff','void','Blackout',
 'Your red and orange cards score 0. They alternate with blue and green each turn.',
 'Daybreak','Both sides gain 3 redraws and a shield.',routeAction(({bus})=>{bus.redraws+=3;bus.shield=true}));
chief('swarm','Queen Swarm',4,'#ffbf4a','bats','Echo Theft',
 'Enemy’s first card gets +2 Power per Echo you played.',
 'Hot Honey','All Insects gain +4 Power for the rest of this route.',()=>{terrain[4]+=4;terrainNames[4].push('Hot Honey')});
chief('heads','King Hydra',2,'#5bffbf','spray','Regrow',
 'Enemy’s last card gains 1 Echo each turn after the first.',
 'Molting Pool','Push the threat back 5% of the route.',routeAction(({shift})=>shift(1,-Math.ceil(finishSpace*.05))));
chief('hound','Hellhound',0,'#ff7652','ember','Backfire',
 'Your last card moves you back unless it matches the previous card. Match color, then family.',
 'Firebreak','Block one catch.',routeAction(({bus})=>bus.shield=true));
chief('lucky','Lady Luck',1,'#ff88aa','coin','Lucky Seven',
 'Your last card scores ×7 if your hand totals 7★, otherwise 0. The goal alternates with 6★.',
 'Jackpot','Jump forward 7 spaces.',routeAction(({shift})=>shift(0,7*pace)));
chief('order','Overlord',0,'#ff747e','banners','March Order',
 'Your last card scores double if stars rise or tie, else 0. Reverse the order each turn.',
 'Parade','Your next card gains +5 Power.',()=>{sides[0].nextMove+=5;sides[0].nextGate='Parade'});
// Append after all legacy bosses to preserve every saved hazard ID.
const newThreatIds={},newThreatIcons={};
threat("The Catfather","Catfather","#ffae67",0,2,8,"mist","Fish become 0★ Fish Bones. Cats become 5★ Panthers for this route.");
newThreatIds["The Catfather"]=threats.length-1;
newThreatIcons[threats.length-1]="<path fill=\"#232337\" d=\"M1 1h1v1h-1Z M14 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 1h1v1h-1Z M13 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 2h1v1h-1Z M14 2h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 2h1v1h-1Z M13 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 2h1v1h-1Z M12 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 3h1v1h-1Z M14 3h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 3h1v1h-1Z M13 3h1v1h-1Z\"/><path fill=\"#ff9299\" d=\"M3 3h1v1h-1Z M12 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 3h1v1h-1Z M11 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 3h1v1h-1Z M10 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 3h1v1h-1Z M9 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 3h1v1h-1Z M8 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 4h1v1h-1Z M14 4h1v1h-1Z\"/><path fill=\"#ff9299\" d=\"M2 4h1v1h-1Z M13 4h1v1h-1Z\"/><path fill=\"#ff9299\" d=\"M3 4h1v1h-1Z M12 4h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M4 4h1v1h-1Z M11 4h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M5 4h1v1h-1Z M10 4h1v1h-1Z\"/><path fill=\"#df6528\" d=\"M6 4h1v1h-1Z M9 4h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M7 4h1v1h-1Z M8 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 5h1v1h-1Z M14 5h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 5h1v1h-1Z M13 5h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M3 5h1v1h-1Z M12 5h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M4 5h1v1h-1Z M11 5h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M5 5h1v1h-1Z M10 5h1v1h-1Z\"/><path fill=\"#df6528\" d=\"M6 5h1v1h-1Z M9 5h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M7 5h1v1h-1Z M8 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 6h1v1h-1Z M15 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M1 6h1v1h-1Z M14 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 6h1v1h-1Z M13 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M3 6h1v1h-1Z M12 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M4 6h1v1h-1Z M11 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M5 6h1v1h-1Z M10 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M6 6h1v1h-1Z M9 6h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M7 6h1v1h-1Z M8 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 7h1v1h-1Z M15 7h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M1 7h1v1h-1Z M14 7h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 7h1v1h-1Z M13 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 7h1v1h-1Z M12 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 7h1v1h-1Z M11 7h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M5 7h1v1h-1Z M10 7h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M6 7h1v1h-1Z M9 7h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M7 7h1v1h-1Z M8 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 8h1v1h-1Z M15 8h1v1h-1Z\"/><path fill=\"#df6528\" d=\"M1 8h1v1h-1Z M14 8h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 8h1v1h-1Z M13 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 8h1v1h-1Z M12 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 8h1v1h-1Z M11 8h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M5 8h1v1h-1Z M10 8h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M6 8h1v1h-1Z M9 8h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M7 8h1v1h-1Z M8 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 9h1v1h-1Z M15 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 9h1v1h-1Z M14 9h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 9h1v1h-1Z M13 9h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M3 9h1v1h-1Z M12 9h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M4 9h1v1h-1Z M11 9h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M5 9h1v1h-1Z M10 9h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M6 9h1v1h-1Z M9 9h1v1h-1Z\"/><path fill=\"#ff9299\" d=\"M7 9h1v1h-1Z M8 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 10h1v1h-1Z M15 10h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M1 10h1v1h-1Z M14 10h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M2 10h1v1h-1Z M13 10h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M3 10h1v1h-1Z M12 10h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M4 10h1v1h-1Z M11 10h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M5 10h1v1h-1Z M10 10h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M6 10h1v1h-1Z M9 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 10h1v1h-1Z M8 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 11h1v1h-1Z M15 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 11h1v1h-1Z M14 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 11h1v1h-1Z M13 11h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M3 11h1v1h-1Z M12 11h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M4 11h1v1h-1Z M11 11h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M5 11h1v1h-1Z M10 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 11h1v1h-1Z M9 11h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M7 11h1v1h-1Z M8 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 12h1v1h-1Z M14 12h1v1h-1Z\"/><path fill=\"#df6528\" d=\"M2 12h1v1h-1Z M13 12h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M3 12h1v1h-1Z M12 12h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M4 12h1v1h-1Z M11 12h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M5 12h1v1h-1Z M10 12h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M6 12h1v1h-1Z M9 12h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M7 12h1v1h-1Z M8 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 13h1v1h-1Z M13 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 13h1v1h-1Z M12 13h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M4 13h1v1h-1Z M11 13h1v1h-1Z\"/><path fill=\"#ffae38\" d=\"M5 13h1v1h-1Z M10 13h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M6 13h1v1h-1Z M9 13h1v1h-1Z\"/><path fill=\"#fff2cd\" d=\"M7 13h1v1h-1Z M8 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 14h1v1h-1Z M11 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 14h1v1h-1Z M10 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 14h1v1h-1Z M9 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 14h1v1h-1Z M8 14h1v1h-1Z\"/><path fill=\"#201831\" d=\"M0 6h16v1H15v2H9V7H7v2H1V7H0Z\"/><path fill=\"#baf9ff\" d=\"M2 6H4V7H2ZM10 6H12V7H10Z\"/><path fill=\"#160f2c\" d=\"M4 0H12V3H15V5H1V3H4Z\"/><path fill=\"#475175\" d=\"M5 0H11V2H5Z\"/><path fill=\"#ef6552\" d=\"M5 2H11V3H5Z\"/>";
threat("The HOA","HOA","#96f68b",0,14,1,"banners","Each hand has an approved color. Other colors get −1★. Play only the approved color for $3.");
newThreatIds["The HOA"]=threats.length-1;
newThreatIcons[threats.length-1]="<path fill=\"#1c1932\" d=\"M8 1h1v1h-1ZM7 2h1v1h-1ZM9 2h1v1h-1ZM6 3h1v1h-1ZM10 3h1v1h-1ZM5 4h1v1h-1ZM11 4h1v1h-1ZM4 5h1v1h-1ZM12 5h1v1h-1ZM3 6h1v1h-1ZM12 6h1v1h-1ZM2 7h1v1h-1ZM13 7h1v1h-1ZM1 8h1v1h-1ZM4 8h1v1h-1ZM5 8h1v1h-1ZM6 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM11 8h1v1h-1ZM14 8h1v1h-1ZM2 9h1v1h-1ZM12 9h1v1h-1ZM2 10h1v1h-1ZM12 10h1v1h-1ZM2 11h1v1h-1ZM12 11h1v1h-1ZM2 12h1v1h-1ZM12 12h1v1h-1ZM2 13h1v1h-1ZM3 13h1v1h-1ZM4 13h1v1h-1ZM5 13h1v1h-1ZM6 13h1v1h-1ZM7 13h1v1h-1ZM8 13h1v1h-1ZM9 13h1v1h-1ZM10 13h1v1h-1ZM11 13h1v1h-1ZM12 13h1v1h-1Z\"/><path fill=\"#d83443\" d=\"M8 2h1v1h-1ZM7 3h1v1h-1ZM8 3h1v1h-1ZM9 3h1v1h-1ZM6 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM9 4h1v1h-1ZM10 4h1v1h-1ZM5 5h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM11 5h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM10 6h1v1h-1ZM11 6h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM11 7h1v1h-1ZM12 7h1v1h-1ZM2 8h1v1h-1ZM3 8h1v1h-1ZM12 8h1v1h-1ZM13 8h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM3 9h1v1h-1ZM4 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM11 9h1v1h-1ZM3 10h1v1h-1ZM6 10h1v1h-1ZM11 10h1v1h-1ZM3 11h1v1h-1ZM6 11h1v1h-1ZM11 11h1v1h-1ZM3 12h1v1h-1ZM4 12h1v1h-1ZM5 12h1v1h-1ZM6 12h1v1h-1ZM9 12h1v1h-1ZM10 12h1v1h-1ZM11 12h1v1h-1Z\"/><path fill=\"#5ecbff\" d=\"M4 10h1v1h-1ZM5 10h1v1h-1ZM9 10h1v1h-1ZM10 10h1v1h-1ZM4 11h1v1h-1ZM5 11h1v1h-1ZM9 11h1v1h-1ZM10 11h1v1h-1Z\"/><path fill=\"#99603a\" d=\"M7 10h1v1h-1ZM8 10h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1ZM7 12h1v1h-1ZM8 12h1v1h-1Z\"/>";
threat("The Tooth Fairy","Fairy","#70e4ff",1,6,2,"coin","A 2★ or higher opener trades 1★ for $1 each turn. The star stays gone this route. A 1★ opener pays nothing.");
newThreatIds["The Tooth Fairy"]=threats.length-1;
newThreatIcons[threats.length-1]="<path fill=\"#1c1932\" d=\"M3 3h1v1h-1ZM4 3h1v1h-1ZM5 3h1v1h-1ZM6 3h1v1h-1ZM9 3h1v1h-1ZM10 3h1v1h-1ZM11 3h1v1h-1ZM12 3h1v1h-1ZM2 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM13 4h1v1h-1ZM2 5h1v1h-1ZM13 5h1v1h-1ZM2 6h1v1h-1ZM5 6h1v1h-1ZM10 6h1v1h-1ZM13 6h1v1h-1ZM2 7h1v1h-1ZM13 7h1v1h-1ZM3 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM12 8h1v1h-1ZM3 9h1v1h-1ZM12 9h1v1h-1ZM3 10h1v1h-1ZM7 10h1v1h-1ZM8 10h1v1h-1ZM12 10h1v1h-1ZM3 11h1v1h-1ZM6 11h1v1h-1ZM9 11h1v1h-1ZM12 11h1v1h-1ZM4 12h1v1h-1ZM5 12h1v1h-1ZM10 12h1v1h-1ZM11 12h1v1h-1Z\"/><path fill=\"#fff8e4\" d=\"M3 4h1v1h-1ZM4 4h1v1h-1ZM5 4h1v1h-1ZM6 4h1v1h-1ZM9 4h1v1h-1ZM10 4h1v1h-1ZM11 4h1v1h-1ZM12 4h1v1h-1ZM3 5h1v1h-1ZM4 5h1v1h-1ZM5 5h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM10 5h1v1h-1ZM11 5h1v1h-1ZM12 5h1v1h-1ZM3 6h1v1h-1ZM4 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM11 6h1v1h-1ZM12 6h1v1h-1ZM4 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM11 7h1v1h-1ZM5 8h1v1h-1ZM6 8h1v1h-1ZM9 8h1v1h-1ZM10 8h1v1h-1ZM4 9h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM7 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM10 9h1v1h-1ZM11 9h1v1h-1ZM4 10h1v1h-1ZM5 10h1v1h-1ZM6 10h1v1h-1ZM9 10h1v1h-1ZM10 10h1v1h-1ZM11 10h1v1h-1ZM4 11h1v1h-1ZM11 11h1v1h-1Z\"/><path fill=\"#c1d4e7\" d=\"M3 7h1v1h-1ZM12 7h1v1h-1ZM4 8h1v1h-1ZM11 8h1v1h-1ZM5 11h1v1h-1ZM10 11h1v1h-1Z\"/>";
threat("The Influencer","Influencer","#fd89b8",0,1,5,"pixel","The leftmost animal you draw gets a blue check. Play it first for double stars. Play it later for 0★.");
newThreatIds["The Influencer"]=threats.length-1;
newThreatIcons[threats.length-1]="<path fill=\"#232337\" d=\"M5 0h1v1h-1Z M10 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 0h1v1h-1Z M9 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 0h1v1h-1Z M8 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 1h1v1h-1Z M12 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 1h1v1h-1Z M11 1h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M5 1h1v1h-1Z M10 1h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M6 1h1v1h-1Z M9 1h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M7 1h1v1h-1Z M8 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 2h1v1h-1Z M13 2h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 2h1v1h-1Z M12 2h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M4 2h1v1h-1Z M11 2h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M5 2h1v1h-1Z M10 2h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M6 2h1v1h-1Z M9 2h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M7 2h1v1h-1Z M8 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 3h1v1h-1Z M13 3h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 3h1v1h-1Z M12 3h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M4 3h1v1h-1Z M11 3h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M5 3h1v1h-1Z M10 3h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M6 3h1v1h-1Z M9 3h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M7 3h1v1h-1Z M8 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 4h1v1h-1Z M14 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 4h1v1h-1Z M13 4h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 4h1v1h-1Z M12 4h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M4 4h1v1h-1Z M11 4h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M5 4h1v1h-1Z M10 4h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M6 4h1v1h-1Z M9 4h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M7 4h1v1h-1Z M8 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 5h1v1h-1Z M15 5h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M1 5h1v1h-1Z M14 5h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M2 5h1v1h-1Z M13 5h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 5h1v1h-1Z M12 5h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M4 5h1v1h-1Z M11 5h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M5 5h1v1h-1Z M10 5h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M6 5h1v1h-1Z M9 5h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M7 5h1v1h-1Z M8 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 6h1v1h-1Z M15 6h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M1 6h1v1h-1Z M14 6h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M2 6h1v1h-1Z M13 6h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M3 6h1v1h-1Z M12 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 6h1v1h-1Z M11 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 6h1v1h-1Z M10 6h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M6 6h1v1h-1Z M9 6h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M7 6h1v1h-1Z M8 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 7h1v1h-1Z M15 7h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M1 7h1v1h-1Z M14 7h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M2 7h1v1h-1Z M13 7h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M3 7h1v1h-1Z M12 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 7h1v1h-1Z M11 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 7h1v1h-1Z M10 7h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M6 7h1v1h-1Z M9 7h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M7 7h1v1h-1Z M8 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M0 8h1v1h-1Z M15 8h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M1 8h1v1h-1Z M14 8h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M2 8h1v1h-1Z M13 8h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M3 8h1v1h-1Z M12 8h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M4 8h1v1h-1Z M11 8h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M5 8h1v1h-1Z M10 8h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M6 8h1v1h-1Z M9 8h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M7 8h1v1h-1Z M8 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 9h1v1h-1Z M14 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 9h1v1h-1Z M13 9h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 9h1v1h-1Z M12 9h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M4 9h1v1h-1Z M11 9h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M5 9h1v1h-1Z M10 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 9h1v1h-1Z M9 9h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M7 9h1v1h-1Z M8 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 10h1v1h-1Z M13 10h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 10h1v1h-1Z M12 10h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M4 10h1v1h-1Z M11 10h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M5 10h1v1h-1Z M10 10h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M6 10h1v1h-1Z M9 10h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M7 10h1v1h-1Z M8 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 11h1v1h-1Z M13 11h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M3 11h1v1h-1Z M12 11h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M4 11h1v1h-1Z M11 11h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M5 11h1v1h-1Z M10 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 11h1v1h-1Z M9 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 11h1v1h-1Z M8 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 12h1v1h-1Z M12 12h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M4 12h1v1h-1Z M11 12h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M5 12h1v1h-1Z M10 12h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M6 12h1v1h-1Z M9 12h1v1h-1Z\"/><path fill=\"#ffe0a5\" d=\"M7 12h1v1h-1Z M8 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 13h1v1h-1Z M11 13h1v1h-1Z\"/><path fill=\"#8c472e\" d=\"M5 13h1v1h-1Z M10 13h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M6 13h1v1h-1Z M9 13h1v1h-1Z\"/><path fill=\"#ffca83\" d=\"M7 13h1v1h-1Z M8 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 14h1v1h-1Z M10 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 14h1v1h-1Z M9 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 14h1v1h-1Z M8 14h1v1h-1Z\"/><path fill=\"#201831\" d=\"M0 6h16v1H15v2H9V7H7v2H1V7H0Z\"/><path fill=\"#baf9ff\" d=\"M2 6H4V7H2ZM10 6H12V7H10Z\"/>";
threat("The Exterminator","Bug Spray","#b4ea82",4,13,3,"acid","Insects become 0★ Bug Splats. Each Splat adds 3★ to the next Bird you play in that hand.");
newThreatIds["The Exterminator"]=threats.length-1;
newThreatIcons[threats.length-1]="<path fill=\"#232337\" d=\"M2 0h1v1h-1Z M13 0h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 1h1v1h-1Z M12 1h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 2h1v1h-1Z M11 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 2h1v1h-1Z M9 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 2h1v1h-1Z M8 2h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 3h1v1h-1Z M10 3h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M6 3h1v1h-1Z M9 3h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M7 3h1v1h-1Z M8 3h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 4h1v1h-1Z M11 4h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M5 4h1v1h-1Z M10 4h1v1h-1Z\"/><path fill=\"#ff9761\" d=\"M6 4h1v1h-1Z M9 4h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M7 4h1v1h-1Z M8 4h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 5h1v1h-1Z M11 5h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M5 5h1v1h-1Z M10 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 5h1v1h-1Z M9 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 5h1v1h-1Z M8 5h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 6h1v1h-1Z M11 6h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M5 6h1v1h-1Z M10 6h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M6 6h1v1h-1Z M9 6h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M7 6h1v1h-1Z M8 6h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 7h1v1h-1Z M13 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 7h1v1h-1Z M10 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 7h1v1h-1Z M9 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 7h1v1h-1Z M8 7h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 8h1v1h-1Z M12 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 8h1v1h-1Z M11 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 8h1v1h-1Z M9 8h1v1h-1Z\"/><path fill=\"#791e36\" d=\"M7 8h1v1h-1Z M8 8h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 9h1v1h-1Z M10 9h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M6 9h1v1h-1Z M9 9h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M7 9h1v1h-1Z M8 9h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 10h1v1h-1Z M13 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 10h1v1h-1Z M12 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 10h1v1h-1Z M11 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 10h1v1h-1Z M10 10h1v1h-1Z\"/><path fill=\"#791e36\" d=\"M6 10h1v1h-1Z M9 10h1v1h-1Z\"/><path fill=\"#791e36\" d=\"M7 10h1v1h-1Z M8 10h1v1h-1Z\"/><path fill=\"#232337\" d=\"M1 11h1v1h-1Z M14 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 11h1v1h-1Z M10 11h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M6 11h1v1h-1Z M9 11h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M7 11h1v1h-1Z M8 11h1v1h-1Z\"/><path fill=\"#232337\" d=\"M3 12h1v1h-1Z M12 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 12h1v1h-1Z M11 12h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M5 12h1v1h-1Z M10 12h1v1h-1Z\"/><path fill=\"#791e36\" d=\"M6 12h1v1h-1Z M9 12h1v1h-1Z\"/><path fill=\"#ff9761\" d=\"M7 12h1v1h-1Z M8 12h1v1h-1Z\"/><path fill=\"#232337\" d=\"M2 13h1v1h-1Z M13 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M4 13h1v1h-1Z M11 13h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M5 13h1v1h-1Z M10 13h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M6 13h1v1h-1Z M9 13h1v1h-1Z\"/><path fill=\"#cf4833\" d=\"M7 13h1v1h-1Z M8 13h1v1h-1Z\"/><path fill=\"#232337\" d=\"M5 14h1v1h-1Z M10 14h1v1h-1Z\"/><path fill=\"#791e36\" d=\"M6 14h1v1h-1Z M9 14h1v1h-1Z\"/><path fill=\"#791e36\" d=\"M7 14h1v1h-1Z M8 14h1v1h-1Z\"/><path fill=\"#232337\" d=\"M6 15h1v1h-1Z M9 15h1v1h-1Z\"/><path fill=\"#232337\" d=\"M7 15h1v1h-1Z M8 15h1v1h-1Z\"/><path fill=\"#160f2c\" d=\"M4 0H12V3H15V5H1V3H4Z\"/><path fill=\"#475175\" d=\"M5 0H11V2H5Z\"/><path fill=\"#ef6552\" d=\"M5 2H11V3H5Z\"/>";
threat("Lactose Intolerance","Lactose","#f198df",3,7,4,"bubbles","One animal gets a cone each hand. Play it last or it melts into a 0★ Puddle until you draw it again.");
newThreatIds["Lactose Intolerance"]=threats.length-1;
newThreatIcons[threats.length-1]="<path fill=\"#1c1932\" d=\"M6 1h1v1h-1ZM7 1h1v1h-1ZM8 1h1v1h-1ZM5 2h1v1h-1ZM9 2h1v1h-1ZM4 3h1v1h-1ZM10 3h1v1h-1ZM3 4h1v1h-1ZM11 4h1v1h-1ZM3 5h1v1h-1ZM11 5h1v1h-1ZM2 6h1v1h-1ZM12 6h1v1h-1ZM2 7h1v1h-1ZM3 7h1v1h-1ZM4 7h1v1h-1ZM5 7h1v1h-1ZM6 7h1v1h-1ZM7 7h1v1h-1ZM8 7h1v1h-1ZM9 7h1v1h-1ZM10 7h1v1h-1ZM11 7h1v1h-1ZM12 7h1v1h-1ZM3 8h1v1h-1ZM11 8h1v1h-1ZM4 9h1v1h-1ZM10 9h1v1h-1ZM4 10h1v1h-1ZM10 10h1v1h-1ZM5 11h1v1h-1ZM9 11h1v1h-1ZM6 12h1v1h-1ZM8 12h1v1h-1ZM7 13h1v1h-1Z\"/><path fill=\"#ed60a4\" d=\"M6 2h1v1h-1ZM7 2h1v1h-1ZM8 2h1v1h-1ZM5 3h1v1h-1ZM7 3h1v1h-1ZM9 3h1v1h-1ZM9 4h1v1h-1ZM10 4h1v1h-1ZM10 5h1v1h-1ZM11 6h1v1h-1Z\"/><path fill=\"#ffaba8\" d=\"M6 3h1v1h-1ZM8 3h1v1h-1ZM4 4h1v1h-1ZM5 4h1v1h-1ZM6 4h1v1h-1ZM7 4h1v1h-1ZM8 4h1v1h-1ZM4 5h1v1h-1ZM5 5h1v1h-1ZM6 5h1v1h-1ZM7 5h1v1h-1ZM8 5h1v1h-1ZM9 5h1v1h-1ZM3 6h1v1h-1ZM4 6h1v1h-1ZM5 6h1v1h-1ZM6 6h1v1h-1ZM7 6h1v1h-1ZM8 6h1v1h-1ZM9 6h1v1h-1ZM10 6h1v1h-1Z\"/><path fill=\"#ec792c\" d=\"M4 8h1v1h-1ZM10 8h1v1h-1ZM5 9h1v1h-1ZM6 9h1v1h-1ZM8 9h1v1h-1ZM9 9h1v1h-1ZM5 10h1v1h-1ZM7 10h1v1h-1ZM9 10h1v1h-1ZM7 11h1v1h-1ZM8 11h1v1h-1ZM7 12h1v1h-1Z\"/><path fill=\"#ffd445\" d=\"M5 8h1v1h-1ZM6 8h1v1h-1ZM7 8h1v1h-1ZM8 8h1v1h-1ZM9 8h1v1h-1ZM7 9h1v1h-1ZM6 10h1v1h-1ZM8 10h1v1h-1ZM6 11h1v1h-1Z\"/>";
// Entropy lives outside the normal region draws. Append its art after all saved hazard IDs.
const entropyHazard=threats.length;
const entropyThreat={name:'Entropy',short:'Entropy',hazard:entropyHazard,weather:'void',type:2,power:2,key:'endless',
 effect:'Entropy speeds up every hand. After hand 5, its base move grows by 30% each hand.'};
newThreatIds.Entropy=entropyHazard;
threats.push([entropyThreat.name,'#8cf9f8',entropyThreat.effect]);
function entropyPortrait(){
 const near='#100c26',blue='#432381',rim='#9365fe',edge='#d6b6ff',face='#fff3d9',shade='#9b9bd2',cyan='#70fff6',sand='#ffb356';
 const p=pathD,r=rect,mirror=a=>a+'<g transform="translate(36 0) scale(-1 1)">'+a+'</g>';
 // A broken clock halo, flared cheekbones, an hourglass cut through the skull.
 const halo=mirror(p('M16 1H20V3H16ZM10 3H15V4H10ZM7 5H10V6H7ZM5 7H7V9H5ZM3 10H5V13H3ZM2 14H4V18H2ZM4 20H6V23H4ZM6 23H9V25H6ZM10 25H13V26H10Z',blue)+
 p('M10 2H14V3H10ZM5 6H7V8H5ZM2 12H3V15H2ZM3 19H4V21H3ZM6 22H8V23H6Z',rim)+
 p('M5 1H6V3H8V4H6V6H5V4H3V3H5Z M1 16H3V17H1Z M7 25H9V26H7Z',sand));
 const crown=mirror(p('M18 2H12V4H9V6H7V8H6V11H5V16H7V18H5V21H8V22H11V24H13V26H15V27H18Z',near)+
 p('M18 3H12V5H9V7H8V9H7V14H9V18H7V20H10V21H12V23H14V25H18Z',rim)+
 p('M18 4H13V6H10V8H9V11H8V14H10V18H9V19H12V20H13V22H15V24H18Z',shade)+
 p('M18 4H14V5H12V7H10V10H9V12H10V13H12V14H14V15H16V18H15V19H13V20H15V21H18Z',face)+
 p('M8 10H11V11H13V12H15V13H16V18H14V19H10V18H8Z',near)+
 p('M9 12H11V13H13V14H15V17H11V16H10V15H9Z','#155671')+
 p('M10 13H12V14H14V16H11V15H10Z',cyan)+r(12,14,2,1,'#fff')+
 p('M7 14H8V18H7ZM6 17H7V20H6ZM4 18H6V19H4Z',cyan)+p('M12 21H15V23H12ZM15 22H16V25H15Z',near));
 const cut=p('M15 6H21V8H20V9H19V10H20V11H21V13H15V11H16V10H17V9H16V8H15Z M17 16H19V18H20V20H16V18H17Z M17 22H19V26H17Z',near)+
 p('M16 7H20V8H19V9H17V8H16ZM17 11H19V12H17Z M17 24H19V26H17Z',sand)+r(17,10,1,1,face)+
 p('M21 3H23V5H22V7H21V4H20V3H21ZM22 6H24V7H23V9H22Z M24 16H27V18H24Z',near)+r(24,17,2,1,cyan);
 const dust=r(25,5,2,2,near)+r(28,3,1,1,cyan)+r(27,7,3,2,near)+r(29,6,2,2,edge)+r(31,5,1,1,face)+r(28,10,2,1,cyan)+r(27,18,2,2,near)+r(29,20,2,2,edge)+r(31,19,1,1,face)+r(26,22,2,2,rim)+r(23,24,2,2,edge)+r(20,26,1,1,face)+r(17,27,1,1,sand)+r(18,29,1,1,face)+r(15,26,1,2,sand)+r(4,24,1,1,cyan);
 return sprite('0 0 36 30','<g class="expiryHalo">'+halo+'</g><g class="creature">'+crown+cut+'</g><g class="expiryDust">'+dust+'</g>','pony tempest entropyIcon')
}
function entropyRoom(saved={}){
 return {...saved,boss:entropyThreat,build:entropyThreat,endless:true,roadblocks:[],row:3,track:'The Last Light',edit:9}
}

// Keep save references stable even when a threat changes roles. Room.boss
// determines course, presentation and rewards. Build determines the ability.
const originalChiefs=[...bosses,...extraBosses];
const formerChiefs=originalChiefs.filter(b=>['tiny','lucky','prism','clone'].includes(b.key));
const promotedKeys={'Windows Update':'update','Mad Scientist':'scientist','Cursed Mummy':'mummy','Sandworm':'worm'};
const promotedChiefs=threatAdditions.filter(b=>Object.hasOwn(promotedKeys,b.name));
for(const b of promotedChiefs)b.key=promotedKeys[b.name];
const bossPool=[...originalChiefs.filter(b=>!formerChiefs.includes(b)),...promotedChiefs];
const routeRoster=[...threatAdditions.filter(b=>!promotedChiefs.includes(b)),...rivals,...formerChiefs];
const bossSpeed={},strike={};
const routeRules={
 "Harambe's Revenge": "Mammals become white 1★ Children in the Human family for this route.",
 "The Catfather": "Fish become 0★ Fish Bones. Cats become 5★ Panthers for this route.",
 "Florida Man": "Each hand, your first held animal becomes a permanent 4★ Crocodile. Crocodiles get a hat and a permanent +2★ instead.",
 "Windows Update": "One animal is stuck at 99%. Hold it this turn for 6★ this route, or redraw to cancel.",
 "Clogger": "Your first redraw each turn gives a white 0★ Toilet Roll. Play it for +2 Frenzy that hand.",
 "Late Stage Capitalism": "Playing an animal above 3★ costs $1. If you can’t pay, it plays at 3★.",
 "The HOA": "One color is approved each hand. Other colors lose 1★. Play only the approved color for $3.",
 "The Tooth Fairy": "Each hand, your first animal loses 1★ for this route and earns $1. No trade at 1★.",
 "The Influencer": "Play the blue check first for double stars. Play it later and it scores 0 Power.",
 "The Exterminator": "Insects become 0★ Bug Splats. Each Splat gives +3★ to the next Bird this hand.",
 "Lactose Intolerance": "Play the cone last or it becomes a 0★ Puddle until redrawn.",
 "Rockslide": "Every copy of your most played animal becomes a gray 1★ Rock for this route.",
 "Meteor Rain": "Every second hand, Reptiles become 1★ Fossils. Draw one beside a Bird to hatch a 5★ T-Rex.",
 "Alien Invasion": "One animal becomes a green Alien. It takes the family on its left and the stars on its right.",
 "Time Rift": "Play an animal and the next of its kind has one fewer star, in any color. 1★ wraps to 5★.",
 "Evil Dictator": "Your most common color turns white and loses 1★ for this route.",
 "Vampire Lord": "Red animals steal 1★ from each non-red neighbor for the hand.",
 "Sandworm": "Your first animal scores 0 Power. Lead with a Bird instead for +4★.",
 "Zombie Horde": "Each hand, Zombies infect every copy of one adjacent animal. Play 3 Zombies in a row to cure all.",
 "Cursed Mummy": "Your second animal loses its stars and family. Match its color on both sides to double its stars instead.",
 "Dino Escape": "Your first Reptile played scores 0 Power. The first Reptile you hold each hand becomes a permanent 6★ Raptor.",
 "Sky Sharks": "Birds and Fish lose 1★ for this route. Both count as Fish.",
 "Eruption": "The middle two become 0★ Ash. Reptiles there become 6★ Lava Lizards instead.",
 "Queen Swarm": "Your last animal becomes a 1★ Worker Bee, plus 2★ per Bee already played this route."
};
function configureThreats(){
 prepareRegionalThreats();
 for(const b of promotedChiefs){b.effect=hazardText(b,0);b.curse=b.name}
 for(const b of [...bossPool,...formerChiefs]){
  const category=formerChiefs.includes(b)?'disasters':'bosses';
  const hit={wind:100,tax:15,rocket:25,heads:12,clone:45,flood:4}[b.key];
  if(hit)strike[b.key]=setting('strike.'+b.key,category,b.name,({heads:'Speed per color (%)',tax:'Speed per redraw (%)',rocket:'Speed per step (%)',clone:'Distance copied (%)',flood:'Power penalty · region 1'})[b.key]||'Speed bonus (%)',b.key==='flood'?b.n*2:hit,1,300);
  bossSpeed[b.key]=setting('boss.'+b.key,category,b.name,'Base speed (% of route speed)',Math.round(bossSpeedDefault(b.key)*100),1,300)/100;
 }
 for(const b of [...rivals,...threatAdditions]){
  const row=threats[b.hazard];
  if(!b.originalEffect)b.originalEffect={speed:b.speed,score:b.score,text:row[2]};
  const {speed,score,text}=b.originalEffect;
  if(!speed&&!score)continue;
  const pattern=/(\d+) Power/;
  const old=speed?text.rate:Number(text.match(pattern)?.[1]||0);
  if(!old)continue;
  const n=setting('hazard.'+b.hazard,'disasters',b.name,speed?'Speed bonus (%)':'Power penalty · region 1',old,0,speed?500:30);
  if(speed){
   b.speed=(...args)=>Math.round(speed(...args)*n/old);
   b.surge={...text,rate:n};
   row[2]=speedRule(b)
  }else{
   b.score=x=>Math.round(score(x)*n/old);
   row[2]=text.replace(pattern,n+' Power')
  }
 }
}
const bossHistoryKey='stampede:previous-bosses';
let previousChiefs=[];
try{
 const list=JSON.parse(localStorage.getItem(bossHistoryKey));
 if(Array.isArray(list)&&list.length===courses.length)previousChiefs=list
}catch{}
// A reviewed rule replaces the entire old ability, including roadblock and speed triggers.
const previousRouteRules=new Map();
function previousNumber(id,base,max,min=0){
 const valid=v=>Number.isInteger(v)&&v>=min&&v<=max;
 return valid(privateBalance[id])?privateBalance[id]:valid(publishedBalance[id])?publishedBalance[id]:base
}
function keepPreviousRule(b,boss=false){
 if(previousRouteRules.has(b.name))return;
 const old={...b,legacyRoute:true};
 if(boss){
  old.effect=b.key==='lock'?'You can’t redraw any cards.':b.name+' speeds up for each Echo.';
  if(b.key==='swarm')old.echoRate=previousNumber('strike.swarm',24,300,1)
 }else{
  const text=threats[b.hazard][2],id='hazard.'+b.hazard;
  const {speed,score}=b;
  old.previousText=text;
  if(speed&&text?.rate){
   const rate=previousNumber(id,text.rate,500);
   old.speed=(...args)=>Math.round(speed(...args)*rate/text.rate);
   old.surge={...text,rate};
   old.previousText=speedRule(old)
  }else if(score&&typeof text==='string'){
   const power=Number(text.match(/(\d+) Power/)?.[1]);
   if(power){
    const n=previousNumber(id,power,30);
    old.score=x=>Math.round(score(x)*n/power);
    old.previousText=text.replace(/(\d+) Power/,n+' Power')
   }
  }
 }
 previousRouteRules.set(b.name,old)
}
function migrateRouteChoices(state){
 const {stages:maps,room:current,preview:choice}=state;
 // The previous route graph is identified by the four-card middle row.
 // Collapse it once so changing the selection and saving cannot swap out
 // one of the displayed offers. Keep the exact room and reward references.
 if(!maps?.some(map=>map.rows?.[1]?.length===4))return;
 if(state.where==='play'&&current){
  const old=previousRouteRules.get(current.build.name);
  if(old){current.build=old;if(current.boss)current.boss=old}
 }
 for(const [i,map] of maps.entries()){
  const middle=map.rows[1];
  if(middle.length===4){
   const preserve=[current,...map.path,choice].find(r=>middle.includes(r));
   middle.splice(preserve===middle[3]?2:3,1);
   middle.forEach((r,j)=>r.col=j)
  }
  const valley=i===0&&state.stage===0;
  const future=r=>valley&&r.row>=state.depth;
  const simple=valley?rivals.concat(threatAdditions).filter(b=>b.speed&&!routeRules[b.name]&&availableItem(b)):[];
  const used=new Set(map.rows.flat().map(r=>r.build.name));
  for(const row of map.rows)for(const r of row){
   if(r===current||r.startedCourse||r.won||map.path.includes(r))continue;
   let replaced=false;
   if(future(r)&&r.boss&&!openingBosses.includes(r.boss.key)){
    const allowed=bossPool.filter(b=>openingBosses.includes(b.key)&&availableItem(b));
    r.boss=r.build=allowed.find(b=>!maps.some(map=>map.rows[3][0].boss.key===b.key))||allowed[0]||bosses[1];
    replaced=true
   }else if(future(r)&&!r.boss&&(!r.build.speed||routeRules[r.build.name])){
    r.build=simple.find(b=>!used.has(b.name))||simple.find(b=>!row.some(t=>t.build.name===b.name))||simple[0]||rivals[0];
    used.add(r.build.name);replaced=true
   }
   // Restore the saved supply, retaining its art, independent difficulty
   // roadblocks and any extra stops acquired through a perk.
   if(replaced||previousRouteRules.has(r.build.name)&&!r.build.block){
    r.roadblocks=r.roadblocks.map(site=>site.bad&&site.original?site.original:site)
   }
  }
 }
}
function prepareRegionalThreats(){
 for(const b of rivals.concat(threatAdditions)){
  const rule=routeRules[b.name];if(!rule)continue;
  keepPreviousRule(b);
  delete b.speed;delete b.surge;delete b.score;delete b.block;
  b.originalEffect={text:rule};threats[b.hazard][2]=rule
 }
 for(const b of originalChiefs)if(routeRules[b.name]){
  keepPreviousRule(b,true);
  b.effect=routeRules[b.name];
  b.curse=b.key==='lock'?'The floor is lava':'Worker Bee'
 }
}
const openingBosses=['wind','tax','rocket'];
function bossDraw(){
 const active=bossPool.filter(availableItem),opening=active.filter(b=>openingBosses.includes(b.key));
 const pick=pool=>sample(pool.some(b=>!previousChiefs.includes(b.key))?pool.filter(b=>!previousChiefs.includes(b.key)):pool);
 const first=pick(opening.length?opening:[bosses[1]]);
 const later=active.filter(b=>!openingBosses.includes(b.key));
 const second=pick(later.length?later:active);
 const rest=active.filter(b=>b!==second&&b!==first);
 const third=pick(rest.some(b=>later.includes(b))?rest.filter(b=>later.includes(b)):rest.length?rest:active);
 return [first,...shuffle([second,third])]
}
function threatDeck(){
 const threatsOpen=routeRoster.filter(availableItem);
 const simple=threatsOpen.filter(b=>b.speed&&!routeRules[b.name]);
 const unusual=threatsOpen.filter(b=>routeRules[b.name]||formerChiefs.includes(b));
 // Draw without replacement across both later regions. Even a reduced wiki pool
 // is exhausted before repeats, with three unique choices whenever possible.
 function draw(pool,n){
  const deck=[];
  while(deck.length<n){
   const recent=deck.slice(deck.length-deck.length%3);
   const next=shuffle(pool.slice());
   deck.push(...next.filter(b=>!recent.includes(b)),...next.filter(b=>recent.includes(b)))
  }
  return deck.slice(0,n)
 }
 const basic=draw(simple.length?simple:[rivals[0]],9);
 const classics=threatsOpen.filter(b=>!b.speed&&!unusual.includes(b));
 // Keep the original non-movement threats in circulation. At each later
 // junction there are always at least two reviewed rules by default.
 const twists=draw(unusual.length?unusual:threatsOpen,18);
 const spare=classics.length?draw(classics,6):[];
 const advanced=[];
 for(let i=0;i<6;i++){
  const group=twists.splice(0,3);
  if(spare.length&&i%3===1)group[2]=spare.pop();
  advanced.push(...shuffle(group))
 }
 return bossDraw().map((b,i)=>buildStage(b,i?advanced.splice(0,9):basic))
}


function rememberLineup(){
 previousChiefs=stages.map(m=>m.rows[3][0].boss.key);
 try{localStorage.setItem(bossHistoryKey,JSON.stringify(previousChiefs))}catch{}
}

function blackoutColors(t){
 return names.flatMap((name,s)=>s%2===t%2?['<em class="ink'+s+'">'+name+'</em>']:[]).join(' and ')
}
const blankSlot=t=>(t-1)%handSize;
const cardOrder=['first','second','third','fourth','fifth','sixth','seventh'];
const starGoal=t=>t%2?7:6;
const hotSlot=t=>t%handSize;
const inOrder=(hand,t)=>hand.every((c,j)=>!j||(t%2?c.base>=hand[j-1].base:c.base<=hand[j-1].base));
const prismMatch=(hand,t)=>{
 const colors=new Set(hand.map(a=>a.s)).size;
 return t%2?colors>=3:colors<hand.length
};
const starSum=h=>h.reduce((n,c)=>n+c.base,0);
function hydraSpeed(plan){return new Set(plan.plans.map(p=>p.shade)).size*strike.heads}
function forgetLinks(){
 const s=sides[0];
 if(!surgeTurn(turn)||hijacked())return;
 if(previousRedrawLock()&&enemyDebuff(s,'redraw lock'))s.detourUnlockTurn=turn;

 if(room.boss?.key==='clock'){
  if(s.last&&enemyDebuff(s,'streak reset')){s.detourClockTurn=turn;return}
  s.last=null;s.typeRun=s.herdRun=s.colorRun=s.typeMove=s.colorMove=s.ducks=0;s.afterBridge=s.wildColor=false
 }
}
function bossCaption(b){
 if(b.legacyRoute&&b.key==='lock'&&sides[0].detourUnlockTurn===turn)return 'Detour blocked this turn’s redraw lock.';
 if(b.key==='heads')return bossEffect(b);
 const charge=chargedBosses[b.key],odd=turn%2,h=playCards(sides[0]);
 if(b.key==='clock'&&sides[0].detourClockTurn===turn)return 'Detour blocked this turn’s streak reset.';
 if(charge){
  const active=surgeTurn(turn),cue=active?'ACTIVE':surgeTurn(turn+1)?'NEXT TURN':'IN 2 TURNS';
  let action=charge(b,stage);
  if(!b.legacyRoute&&b.key==='swarm')action+=' Next Bee '+(1+2*(sides[0].workerBees||0))+'★.';
  return '<b class="chargeCue '+(active?'strike':surgeTurn(turn+1)?'soon':'')+'">'+cue+'</b> '+action
 }
 const next=(now,then)=>now+' <b class="nextRule">Next turn · '+then+'</b>';
 switch(b.key){
 case 'beam':return next('Your '+cardOrder[blankSlot(turn)]+' card scores 0.','Your '+cardOrder[blankSlot(turn+1)]+' card');
 case 'void':return '<b class="blackoutNow">Your '+blackoutColors(turn)+' cards score 0.</b> <b class="blackoutNext">Next turn · '+blackoutColors(turn+1)+'</b>';
 case 'lucky':{
  const stars=starSum(h),goal=starGoal(turn);
  return next(stars===goal?'Your '+stars+'★ total makes your last card score ×7.':'You have '+stars+'★. Hit '+goal+'★ for ×7 on your last card or it scores 0.',starGoal(turn+1)+'★')
 }
 case 'prism':{
  const met=prismMatch(h,turn);
  return next(met?(odd?'Playing 3+ colors':'Repeating a color')+' doubles your last card.':(odd?'Play 3+ colors':'Repeat a color')+' or your last card scores 0.',odd?'Repeat a color':'Play 3+ colors')
 }
 case 'order':{
  const order=odd?'low to high':'high to low';
  return next(inOrder(h,turn)?'Your stars go '+order+', so your last card scores double.':'Sort your stars '+order+' or your last card scores 0.',odd?'High to low':'Low to high')
 }
 case 'hound':if(riding('Party'))return next(odd?'Your last card must change colors or it moves you back.':'Your last card must match the previous family or it moves you back.',odd?'Match family':'Change color');return next('Your last card moves you back unless it matches the previous card’s '+(odd?'color.':'family.'),odd?'Match family':'Match color');
 case 'dj':return next('Your '+cardOrder[hotSlot(turn)]+' card scores double. Other cards score half.','Double your '+cardOrder[hotSlot(turn+1)]+' card');
 case 'duck':return next('Your '+(odd?'odd':'even')+'-star cards score ×1.5. Your '+(odd?'even':'odd')+'-star cards score 0.',odd?'Even stars score ×1.5':'Odd stars score ×1.5');
 case 'tiny':return next('Your 1★ cards score '+(odd?'double':'half')+' and your 3★ or higher cards score '+(odd?'half.':'double.'),odd?'3★ and up score double':'1★ scores double');
 default:return bossEffect(b)
 }
}
function bossRule(key,i,s,other,hand,c,first,last,colorRun,typeRun){
 const odd=turn%2,k=s.slot;
 switch(key){
 case 'beam':if(k===blankSlot(turn))return {factor:0};break;
 case 'prism':if(last)return {factor:prismMatch(hand,turn)?2:0};break;
 case 'tiny':if(c.base!==2)return {factor:(c.base===1)===!!odd?2:.5};break;
 case 'dj':return {factor:k===hotSlot(turn)?2:.5};
 case 'duck':return {factor:c.base%2===odd?1.5:0};
 case 'void':if(c.s%2===odd)return {factor:0};break;
 case 'hound':if(last&&!(odd?colorRun:typeRun))return {back:true};break;
 case 'lucky':if(last)return {factor:starSum(hand)===starGoal(turn)?7:0};break;
 case 'order':if(last)return {factor:inOrder(hand,turn)?2:0};break
 }
}
function bossHit(card,beat){
 if(!beat.boss)return;
 const bad=beat.bad;
 if(!bad){tone(523,.19,0,'square',.027);tone(784,.3,.07,'triangle',.096)}
 if(reduced())return;
 const tag=document.createElement('div');tag.className='threatStrike bossImpact '+(bad?'edictHit':'beamHit');
 tag.innerHTML=storm(room.build.hazard)+'<b>'+beat.value+'</b>';
 card.parentElement.append(tag);
 tag.animate([{transform:'rotate(-13deg) scale(1.9)',opacity:0},{transform:'rotate(-8deg) scale(1.04)',opacity:1,offset:.25},{transform:'rotate(-8deg)',opacity:1,offset:.74},{transform:'translateY(-45%)',opacity:0}],{duration:fast?190:470}).onfinish=()=>tag.remove()
}
function showIntroBonus(bonus){
 const label=$('#track .chiefIntro>span');
 if(!label)return;
 label.textContent=bonus?.enabled&&bonus.meters?label.dataset.cue+' · Surge '+boostMeters(bonus.meters):label.dataset.cue
}
function showBoss(change=false){
 const b=room.boss;
 if(!b)return;
 const track=$('#track');
 track.querySelector('.chiefIntro')?.remove();
 const box=document.createElement('div');
 box.className='chiefIntro';box.style.setProperty('--chief',threats[b.hazard][1]);
 const charged=!!chargedBosses[b.key];
 const finale=stage===stages.length-1&&!change;
 if(finale){box.classList.add('lastChief');gameCue('combo',3)}
 const cue=room.endless?'REGION '+trip.endlessRoad.region+' · ENDLESS':!change?(finale?'FINAL BOSS':atlasNames[stage].toUpperCase()+' BOSS'):charged?(surgeTurn(turn)?'POWER ACTIVE':surgeTurn(turn+1)?'POWER INCOMING':'RECHARGING'):b.key==='void'?'COLORS CHANGED':['beam','dj'].includes(b.key)?'SLOT MOVED':'RULE CHANGED';
 if(charged&&surgeTurn(turn)){box.classList.add('powerTurn');dangerSound()}
 box.setAttribute('role','alert');
 box.innerHTML='<span>★ '+cue+' ★</span>'+storm(b.hazard)+'<strong>'+px(b.name.toUpperCase(),true)+'</strong>'+(room.endless?'<div class="ruleCopy"><small>Everything ends.<br>How far can you go?</small></div>':ruleCopy(room,stage,true,false));
 track.append(box);
 const label=box.querySelector('span');label.dataset.cue=label.textContent;
 if(change)showIntroBonus(trackView?.boost);
 const ms=change?1850:finale?3250:2550;
 if(!reduced()){
  box.animate([{transform:'scale(.84)',opacity:0},{transform:'scale(1.03)',opacity:1,offset:.1},{transform:'scale(1)',opacity:1,offset:.19},{opacity:1,offset:.87},{opacity:0}],{duration:ms,fill:'forwards'});
  $('#enemy').animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:640,iterations:2})
 }
 if(change&&!(charged&&surgeTurn(turn))){tone(turn%2?294:392,.27,0,'triangle',.065);tone(turn%2?440:523,.3,.11,'sine',.07)}
 else [110,165,220,330,440].forEach((f,i)=>tone(f,.28,.075*i,'triangle',.08));
 setTimeout(()=>box.remove(),ms)
}





// Small vector sprites use a shared 24 × 20 grid and the same palette as the cards.
// These two share the same hand-drawn sprites on the map, the road and in the guide.
// The roadside giant and his smaller followers share a pixel silhouette.
function greasePixels(draw,tone=0){
 const black='#1c1129',fold='#7f3543',red='#de5b51',pale='#ffe29d',spit='#ceff55',w='#fff3b6';
 const [fat,shade,lit]=[['#f6ab69','#c1684e','#ffd78c'],['#d1925c','#ac4d3e','#f8ba77'],['#ed8967','#bd4c54','#ffbe80'],['#ddb363','#a56041','#ffda89']][tone];
 const b=draw;
 const pair=(x,y,u,v,c)=>{b(x,y,u,v,c);b(44-x-u,y,u,v,c)};
 // Low, spreading outline, with a torn vest and an overhanging belly.
 b(5,27,34,4,black);b(9,30,26,2,black);b(1,19,42,10,black);b(3,16,38,9,black);b(6,13,32,6,black);
 b(10,10,24,6,black);b(13,7,18,9,black);b(15,4,14,7,black);b(17,2,10,6,black);
 pair(7,28,10,2,'#634063');pair(11,30,5,1,shade);
 b(5,18,34,10,fold);b(7,15,30,11,shade);b(9,14,26,8,fat);
 pair(8,14,6,6,'#bc933d');pair(10,13,4,5,w);pair(8,16,3,2,w);
 b(8,20,28,8,shade);b(11,18,22,8,fat);b(14,21,16,7,fat);b(12,20,7,2,lit);b(18,21,5,1,lit);
 b(12,27,6,1,fold);b(19,28,8,1,fold);b(28,26,4,1,fold);b(22,24,3,2,fold);b(23,26,2,1,lit);
 pair(3,20,7,7,shade);pair(4,18,5,6,fat);pair(4,19,4,2,lit);pair(2,24,7,3,fold);
 pair(5,23,8,5,black);pair(5,22,7,4,fat);pair(7,21,5,2,lit);pair(7,24,1,2,shade);pair(10,24,1,2,shade);
 // Rolls of neck fat under the cheeks.
 b(11,12,22,6,fold);b(14,16,16,4,fold);b(14,15,15,4,fat);b(16,18,10,1,shade);
 b(12,12,20,4,shade);b(14,9,16,7,fat);b(16,10,12,7,shade);
 b(15,8,14,6,shade);b(16,5,12,7,fat);b(18,3,8,6,fat);b(18,4,5,2,lit);
 pair(13,9,3,5,fat);pair(14,10,4,2,red);pair(15,8,5,2,fold);
 pair(16,8,4,2,w);pair(18,8,2,2,black);pair(15,6,3,1,black);pair(17,7,4,1,black);
 b(19,9,6,3,red);b(20,9,3,1,pale);pair(20,11,1,1,fold);
 b(17,13,10,2,black);b(19,12,6,4,black);b(19,12,2,1,w);b(23,12,1,1,w);b(21,15,4,1,red);
 b(20,0,1,3,black);b(18,0,2,1,black);b(24,1,1,2,black);b(25,0,2,1,black);
 // Sour-green drool, mustard, sweat and crumbs.
 b(26,14,2,3,spit);b(27,16,1,6,spit);b(26,21,2,2,spit);b(27,23,1,1,fold);
 b(17,15,1,3,'#ffe77b');b(16,21,2,2,'#cc762e');b(14,23,1,1,fold);
 b(30,18,2,2,'#df862f');b(32,19,1,2,'#df862f');b(24,5,1,2,w);b(29,11,1,2,w);
 b(12,7,2,1,'#a3edf4');b(10,5,1,2,'#a3edf4');b(31,4,1,2,'#a3edf4');
}
let greaseIcon;
function greaseArt(){
 if(!greaseIcon){
  let body='';greasePixels((x,y,u,v,c)=>body+=rect(x,y,u,v,c));
  greaseIcon=sprite('0 0 44 32','<g class="creature">'+body+'</g>','pony tempest')
 }
 return greaseIcon
}
function convoyArt(n){
 if(n===obesitySprite)return greaseArt();
 const porcelain=n===cloggerSprite,night='#1a142f',r=rect;
 const outline=(x,y,w,h,c)=>r(x,y,w,h,night)+r(x+1,y+1,w-2,h-2,c);
 const mirror=a=>a+'<g transform="translate(24 0) scale(-1 1)">'+a+'</g>';
 let body='';
 if(porcelain){
  // Porcelain tank, chrome lever, angry eyes, hinged seat and a chocolate whirlpool.
  body=outline(5,0,14,12,'#91abce')+outline(4,0,16,3,'#ecfcff')+
   r(6,3,10,6,'#f4ffff')+r(7,3,1,5,'#fff')+outline(17,3,5,3,'#ffcf4c')+
   mirror(pathD('M6 3H8V4H10V5H12V9H7V7H6Z',night)+r(8,6,3,2,'#f13e55')+r(9,6,1,1,'#fff4b3'))+
   outline(8,16,9,5,'#9ab8e0')+outline(6,19,13,3,'#efffff')+
   pathD('M2 11H22V15H21V17H19V19H7V18H5V16H3V14H2Z',night)+
   pathD('M4 12H20V16H18V18H8V17H6V15H4Z','#95b4d7')+r(6,14,10,3,'#ebfcff')+r(8,16,5,2,'#fff')+
   outline(1,10,22,5,'#d3f5ff')+outline(3,8,18,5,'#fff')+r(2,11,20,2,'#fff')+
   r(4,10,16,2,'#372031')+r(6,9,12,1,'#584065')+r(5,11,14,1,'#ad5121')+
   r(8,10,7,1,'#f0a146')+r(13,11,3,1,'#5b2b26')+r(3,12,4,1,'#a5d4e0')+
   mirror(r(0,6,2,2,'#85e8e9')+r(2,4,1,1,'#e5fff5')+r(4,15,2,2,'#b96521'))+
   r(14,12,3,2,'#844025')+r(15,14,2,2,'#a85b28')+r(15,12,1,1,'#ffd066')

 }
 return sprite('0 0 24 22','<g class="creature">'+body+'</g>','pony tempest')
}
function menaceArt(n){
 if(newThreatIcons[n])return sprite('0 0 24 20','<g class="creature float'+n%3+'"><g transform="translate(2 0) scale(1.25)">'+newThreatIcons[n]+'</g></g>','pony tempest');
 if(n===cloggerSprite||n===obesitySprite)return convoyArt(n);
 const [,t]=threats[n],r=rect,p=pathD,o=roundel,d=ink,w=cream,g=gold,a='#ef425c',b='#50608f',m='#793857',z='#42bf9a',u='#8052cf',skin='#f39b75';
 const twice=(art)=>art+'<g transform="translate(24 0) scale(-1 1)">'+art+'</g>';
 const frame=(x,y,h,v,c)=>r(x,y,h,v,d)+r(x+1,y+1,h-2,v-2,c);
 const disc=(x,y,s,c)=>o(x,y,s,d)+o(x,y,s-1,c);
 const star=(x,y,c=w)=>r(x-1,y,3,1,c)+r(x,y-1,1,3,c);
 const shine=twice(r(4,5,2,1,w)+r(3,6,1,2,w));
 const glow=s=>'<g class="signal">'+s+'</g>';
 const fly=s=>'<g class="flit">'+s+'</g>';
 const face=(c=skin)=>p('M4 19V16H7V14H17V16H20V19Z',d)+r(6,17,12,2,t)+frame(5,4,14,13,c)+r(6,13,12,3,m)+r(8,13,8,2,c)+r(7,5,10,2,w);
 const glare=(c=d)=>twice(p('M7 8L11 10V12H8V10H7Z',c));
 const eyes=(c=d)=>twice(r(8,9,2,3,c)+r(8,9,1,1,w));
 const teeth=twice(p('M6 12H10V15H8Z',w));
 const crown=p('M4 2L9 4L12 0L15 4L20 2L18 8H6Z',d)+p('M6 4L10 6L12 2L14 6L18 4L17 7H7Z',g)+r(11,5,2,2,a);
 const skull=(x,y)=>r(x,y,5,4,w)+r(x+1,y+4,3,1,w)+r(x+1,y+1,1,2,d)+r(x+3,y+1,1,2,d);
 const jaw=frame(6,11,12,5,d)+teeth+r(10,14,4,1,a);
 const wing=twice(p('M7 6L1 1L0 15L4 12L6 16L9 10Z',d)+p('M6 7L2 4L2 12L4 10L6 13Z',m));
 const ears=twice(disc(5,10,4,m)+o(5,10,2,skin));
 const hat=p('M4 7V3H7V1H17V3H20V7Z',d)+r(6,4,12,3,t)+r(8,2,8,2,t)+r(4,7,16,2,d);
 const horns=twice(p('M6 8L2 1L10 5Z',d)+p('M7 7L4 3L9 6Z',g));
 const starfield=star(4,4)+star(21,14,t)+star(19,2,g)+star(3,17,t);
 const tail=twice(p('M9 14H3V11H0V16H3V18H10Z',d)+p('M8 15H2L4 17H9Z',t));
 const drops=twice(r(4,14,2,4,t)+r(7,11,1,4,w));
 let body='';
 // Boss artwork has its own stable range after the original 36 villains.
 switch(n>=firstBossSprite?36+n-firstBossSprite:n-9){
 case 0: // Saucer and tractor beam
 body=glow(p('M9 12H15L20 20H4Z','#48cb94')+p('M11 12H13L16 20H8Z','#d1ff86'))+disc(12,9,8,'#52c7e5')+disc(12,9,6,t)+twice(p('M8 6L11 8V10H9Z',d))+p('M0 10H4V8H6V10H18V8H20V10H24V14H20V16H4V14H0Z',d)+r(2,11,20,2,b)+glow(repeatArt(5,i=>r(3+4*i,11,2,2,i%2?g:w)))+shine;break;
 case 1:
 body=starfield+disc(12,10,9,u)+o(12,10,7,t)+o(12,10,6,d)+p('M0 14L7 8L4 12L23 5L20 10L13 14L18 9Z',g)+glow(p('M0 14L24 5L13 11Z',w));break;
 case 2:
 body=twice(frame(1,8,4,7,b))+r(11,2,2,5,d)+o(12,2,2,a)+frame(4,4,16,14,b)+r(6,5,12,2,t)+r(5,8,14,5,d)+glow(glare('#ff5747'))+repeatArt(4,i=>r(7+i*3,14,2,2,w));break;
 case 3:
 body=starfield+disc(12,10,10,u)+disc(12,10,8,t)+twice(r(5,9,2,2,d))+r(11,3,2,2,d)+r(11,15,2,2,d)+p('M17 7L11 11V6H13V9Z',d)+glow(p('M14 0L9 11H13L9 20L16 8H12Z',w));break;
 case 4:
 body=p('M0 10L6 7L3 1L10 4L13 0L16 5L23 2L19 8L24 12L18 13L20 19L13 16L9 20L7 15L1 18L4 12Z','#e54c34')+disc(12,10,8,t)+o(12,10,6,'#ff963c')+glare()+glow(r(9,13,6,1,w)+star(8,5));break;
 case 5:
 body=starfield+p('M2 13L7 4L23 0L17 7L24 5L15 17Z','#fb6842')+disc(10,11,9,b)+o(10,10,7,t)+o(7,6,2,'#878ab1')+o(14,13,2,'#878ab1')+r(5,10,2,3,d)+r(11,9,2,3,d)+r(7,14,4,1,d);break;
 case 6: // A completely fictional general
 body=face()+twice(r(3,16,5,3,g))+r(15,16,2,3,a)+glare()+hat+r(5,5,14,2,m)+star(12,4,g)+twice(p('M12 12L6 15H11L12 14Z',d))+r(8,8,8,1,d);break;
 case 7:
 body=p('M2 3L9 5L6 0L14 3L18 0V5L24 3L20 10L22 16L12 13L1 16L4 9Z',w)+face()+twice(disc(8,10,4,t)+r(6,8,2,2,w))+r(10,14,4,2,d)+glow(disc(21,16,3,t)+r(20,11,2,4,t));break;
 case 8:
 body=face()+p('M0 3L6 4L9 0H15L18 4L24 3L20 9H4Z',d)+skull(10,2)+r(6,7,12,1,a)+r(8,9,2,3,d)+r(13,9,5,3,d)+r(10,13,4,1,w)+disc(19,13,2,g);break;
 case 9:
 body=wing+face('#ddd3ff')+p('M4 3H20V8L16 6L12 9L8 6L4 8Z',d)+glare(a)+jaw+r(10,17,4,2,a);break;
 case 10:
 body=face()+twice(disc(7,5,4,w))+disc(12,4,4,w)+frame(5,6,14,4,w)+eyes()+twice(r(7,12,4,2,d))+r(10,16,4,2,a);break;
 case 11:
 body=face()+r(4,4,16,3,d)+r(6,2,12,3,'#f85836')+r(11,4,11,2,a)+r(5,8,14,2,d)+twice(r(6,9,5,3,d)+r(7,9,2,1,t))+r(9,13,6,2,d)+r(10,14,4,1,w)+r(2,16,20,3,z)+twice(r(4,14,3,3,z)+r(5,14,1,2,d)+r(8,17,1,2,w));break;
 case 12:
 body=ears+disc(12,10,10,'#773b34')+r(6,8,12,6,'#ea9460')+glare()+frame(7,12,10,6,skin)+twice(r(10,13,1,2,d))+r(9,16,6,1,d);break;
 case 13:
 body=tail+disc(12,9,8,u)+r(6,6,12,6,t)+glare()+twice(p('M7 11V17H2V19H9L11 12Z',t)+r(1,9,3,5,u))+r(11,14,2,5,u);break;
 case 14:
 body=tail+disc(12,10,10,'#a35133')+disc(12,10,8,t)+o(12,10,6,m)+o(12,10,4,d)+repeatArt(10,i=>'<g transform="rotate('+i*36+' 12 10)">'+p('M10 4H14L12 7Z',w)+'</g>');break;
 case 15:
 body=wing+face('#db543d')+horns+glare(g)+jaw+glow(p('M12 13L17 19L12 17L7 20Z',g));break;
 case 16:
 body=disc(12,10,10,w)+r(4,7,16,8,t)+glare()+jaw+twice(p('M4 9L1 16L4 14L6 19L8 14Z',w));break;
 case 17:
 body=twice(p('M11 19L3 10L5 7L13 17Z',z)+disc(5,9,5,t)+r(3,8,4,2,d)+r(5,8,1,1,a))+r(10,9,4,10,z)+disc(12,6,6,t)+twice(r(9,5,2,2,d))+r(11,9,3,1,a);break;
 case 18:
 body=face(t)+r(5,3,14,4,d)+r(8,5,6,3,'#fc8a92')+r(10,5,1,3,m)+disc(8,10,3,w)+r(8,10,2,1,d)+r(14,9,3,2,d)+r(9,13,6,2,d)+r(10,13,2,2,w)+r(15,14,1,4,z);break;
 case 19:
 body=frame(1,1,22,16,'#1461c9')+r(7,17,10,2,d)+repeatArt(9,i=>o(12+Math.cos(i*.57)*4,8+Math.sin(i*.57)*4,1.1,i>3?w:t))+r(4,14,16,1,d)+r(4,14,12,1,t);break;
 case 20:
 body=twice(disc(4,9,4,m))+face(w)+twice(p('M12 5L6 0V6Z',a)+disc(8,10,3,d)+r(7,9,2,1,t))+r(9,14,6,1,m)+repeatArt(3,i=>r(10+i*2,13,1,3,m));break;
 case 21:
 body=p('M1 19L4 6L9 1H15L20 6L23 19Z',d)+p('M4 17L6 7L11 2H14L18 7L20 17Z',u)+disc(12,11,7,w)+twice(r(7,9,4,3,d))+r(11,12,2,2,d)+repeatArt(3,i=>r(9+2*i,15,1,2,d));break;
 case 22:
 body=disc(12,10,10,'#ac7659')+r(4,7,16,6,d)+glare(g)+p('M3 6L18 3L20 6L4 8Z M5 14L20 11L19 14L6 16Z M7 16L17 17L15 19H9Z',t)+r(8,3,7,1,w);break;
 case 23:
 body=face()+p('M2 14V4H5V1H17V3H20V14H17V7L10 4L5 10V14Z',d)+p('M3 12V5H6V2H17V4H19V11L15 6L10 5Z',g)+r(6,4,6,1,w)+twice(frame(6,8,5,4,w)+r(8,9,2,2,d))+r(11,9,2,1,d)+r(10,13,4,3,a)+r(11,14,2,1,d)+frame(17,10,5,9,b)+r(18,11,3,4,t);break;
 case 24:
 body=p('M1 7L5 4L3 0L10 3L15 0L18 6L24 9L21 16L16 18L12 20H2Z',d)+p('M3 7L9 4L16 6L21 9V11H8L13 16H20L15 18H4Z',t)+r(9,7,3,2,d)+r(10,7,1,1,a)+r(18,9,1,1,d)+repeatArt(3,i=>p('M'+(11+3*i)+' 11h2l-1 3Z',w));break;
 case 25:
 body=fly(twice(disc(5,6,5,w)))+disc(12,11,8,g)+r(6,7,12,2,d)+r(6,13,12,2,d)+glare()+twice(r(7,2,1,4,d)+r(6,2,2,2,g))+p('M10 17H14L12 20Z',d);break;
 case 26:
 body=p('M2 20L4 6L8 1H15L19 6L21 20Z',d)+p('M5 12V7L9 3H14L17 7V12L13 18H10Z','#ccbbac')+r(7,6,8,8,w)+glare()+r(10,13,3,1,d)+r(11,14,1,2,d)+r(14,4,1,5,a)+p('M19 15V7L23 2V15Z',b)+p('M20 14V8L22 5V14Z',w)+r(18,14,6,2,d)+r(20,16,2,4,m);break;
 case 27:
 body=twice(o(6,7,4,a)+disc(6,16,3,b))+disc(12,7,6,w)+twice(r(9,5,1,2,d))+o(12,8,2,a)+frame(1,11,22,6,a)+twice(r(3,12,3,3,w))+r(8,13,8,2,g);break;
 case 28:
 body=ears+disc(12,11,8,b)+crown+eyes()+twice(r(3,13,6,1,w)+r(4,15,6,1,w))+r(10,13,4,2,a)+r(11,15,2,3,w);break;
 case 29:
 body=fly(twice(p('M1 5L7 11L6 15H1L3 11Z',t)))+p('M3 16L6 9L9 8L8 0L15 5L16 8L23 12L22 17H8Z',d)+p('M5 14L10 9L10 3L14 7V9L21 12L16 15H8Z',t)+r(14,10,2,2,d)+teeth;break;
 case 30:
 body=drops+disc(8,8,6,b)+disc(16,7,6,b)+disc(12,6,6,b)+r(3,7,18,6,b)+glare(t)+glow(r(12,13,2,5,t)+r(18,14,2,2,t));break;
 case 31:
 body=starfield+disc(12,9,9,g)+disc(12,9,8,t)+p('M5 10L12 2H16L6 13Z M9 15L18 5V9L12 16Z',w)+r(10,16,4,4,g)+p('M12 2L9 10H13L11 16L16 8H12Z',d);break;
 case 32:
 body=disc(10,9,9,g)+o(10,9,6,'#cd6228')+r(7,5,2,9,w)+r(7,5,6,2,w)+r(7,9,6,1,w)+r(7,12,6,2,w)+r(12,6,2,7,w)+twice(r(8,4,1,11,w))+p('M1 10L6 6L14 13L17 10L21 14L24 12V20H16L18 17L16 15L13 18L6 10L1 14Z',a);break;
 case 33:
 body=tail+r(8,9,8,10,'#93452f')+twice(disc(6,8,6,z))+disc(12,7,7,t)+glare()+jaw+twice(r(1,4,2,4,t));break;
 case 34:
 body=p('M1 3L10 20L23 4L20 1H5Z',d)+p('M3 4L10 18L21 4Z',g)+r(4,2,16,3,'#ca633b')+o(7,7,2,a)+o(15,7,2,a)+o(11,13,2,a)+twice(r(8,9,2,2,d))+r(16,9,1,6,g);break;
  case 36:
 body=starfield+glow(p('M9 11H15L20 20H4Z',z)+p('M11 11H13L15 20H9Z',t))+disc(12,8,7,u)+disc(12,8,5,t)+twice(p('M0 2L6 7V12L0 13Z',d)+r(1,7,2,3,u))+frame(1,10,22,5,b)+glow(repeatArt(5,j=>r(3+4*j,11,2,2,t)))+disc(12,8,3,d)+o(12,8,1,a)+crown;break;
 case 37:
 body=starfield+frame(5,1,14,18,u)+r(4,1,16,2,g)+r(4,17,16,2,g)+p('M7 4H17L13 10L17 16H7L11 10Z',t)+glow(p('M9 6H15L12 10Z M7 16L12 12L17 16Z',w))+twice(r(3,8,2,5,t));break;
 case 38:
 body=starfield+twice(disc(5,15,4,u))+frame(4,3,16,15,t)+r(6,5,12,7,d)+glare(a)+r(5,13,14,3,u)+twice(r(5,13,3,2,g))+r(10,14,4,3,d)+horns+glow(r(9,4,6,1,w));break;
 case 39:
 body=p('M0 8L6 3H18L24 8L12 20Z',d)+p('M2 9L8 6H16L22 9L12 18Z',t)+p('M2 9H10L12 18Z','#4beaff')+p('M22 9H14L12 18Z',a)+glare()+crown+glow(shine);break;
 case 40:
 body=tail+horns+frame(3,5,18,13,m)+r(5,6,14,7,t)+glare()+jaw+twice(r(4,15,3,2,t))+crown;break;
 case 41:
 body=tail+disc(12,9,8,u)+twice(disc(5,10,4,g)+r(4,8,2,4,d))+r(5,7,14,5,d)+glow(repeatArt(5,j=>r(7+j*2,8+j%2,1,3-j%2,t)))+r(10,13,4,1,w)+twice(p('M7 14L6 20H9L11 14Z',t));break;
 case 42:
 body=twice(p('M0 5L9 9L8 15L2 12Z',z))+face('#80de65')+glare()+twice(disc(8,10,3,g)+r(8,9,1,2,m))+jaw+crown;break;
 case 43:
 body=starfield+glow(twice(p('M6 11L4 20L10 15V11Z',g)))+p('M2 16L6 8H9L12 0L15 8H18L22 16L12 14Z',d)+p('M5 14L8 9H10L12 3L14 9H16L19 14Z',t)+disc(12,10,3,w)+r(11,9,2,2,a);break;
 case 44:
 body=twice(p('M3 18L0 11L9 14V18Z',g))+disc(12,11,9,t)+crown+glare()+frame(6,12,12,5,'#fb7d25')+r(8,14,8,1,m);break;
 case 45:
 body=repeatArt(10,i=>'<g transform="rotate('+36*i+' 12 10)">'+p('M10 3L12 0L15 4Z',i%2?g:t)+'</g>')+disc(12,10,8,t)+o(12,10,6,d)+glow(glare(a)+r(10,14,4,1,w));break;
 case 46:
 body=fly(twice(disc(5,9,5,w)+disc(4,15,4,t)))+disc(12,11,8,t)+r(6,12,12,2,d)+r(8,15,8,2,d)+glare()+crown;break;
 case 47:
 body=twice(p('M8 20L3 8H6L13 19Z',z)+disc(4,10,4,t)+r(2,9,4,1,a)+r(3,12,2,1,w))+r(10,10,4,10,z)+disc(12,10,7,t)+glare()+jaw+crown;break;
 case 48:
 body=glow(p('M1 18L0 5L5 10L7 0L14 8L18 0L19 10L24 5L21 18Z',t))+disc(12,12,8,m)+horns+glare(g)+jaw+r(10,11,4,2,d);break;
 case 49:
 body=twice(disc(5,9,5,m)+frame(1,12,6,6,w)+r(3,14,2,2,a))+face(w)+crown+glare(a)+r(10,13,4,2,a)+glow(shine);break;
 case 50:
 body=wing+disc(12,11,9,d)+r(6,8,12,6,m)+glare(t)+twice(r(8,14,2,4,g))+r(11,12,2,5,b)+crown+glow(star(12,5,w));break;

 case 35:
 body=face()+hat+r(6,6,12,1,z)+r(6,9,12,2,d)+r(8,13,8,2,w)+r(11,16,2,4,a)+disc(17,10,4,g)+r(16,8,2,4,d)+r(15,9,4,1,d)+r(20,13,1,6,g);break
 }
 return sprite('0 0 24 20','<g class="creature float'+n%3+'">'+body+'</g>','pony tempest')
}


// Give the two headline enemies a visible hit at the exact scoring beat.
function threatStrike(card,beat){
 const n=room.build.hazard;
 if(beat.label!==room.build.name||![9,15].includes(n)||!beat.value.startsWith('-'))return;
 if(reduced())return;
 const tag=document.createElement('div');
 tag.className='threatStrike '+(n===9?'beamHit':'edictHit');
 tag.innerHTML=storm(n)+'<b>'+beat.value+'</b>';
 card.parentElement.append(tag);
 if(n===9)card.animate([{translate:'0 0'},{translate:'0 -13%',filter:'brightness(1.5) saturate(.5)',offset:.45},{translate:'0 0'}],{duration:360});
 tag.animate(n===9?[{transform:'translateY(-55%)',opacity:0},{transform:'translateY(-20%)',opacity:1,offset:.28},{transform:'translateY(-35%)',opacity:1,offset:.78},{transform:'translateY(-70%)',opacity:0}]:[{transform:'rotate(-14deg) scale(2)',opacity:0},{transform:'rotate(-14deg) scale(.94)',opacity:1,offset:.21},{transform:'rotate(-14deg)',opacity:1,offset:.73},{transform:'rotate(-14deg)',opacity:0}],{duration:fast?205:510}).onfinish=()=>tag.remove()
}



function storm(n){
 if(n===entropyHazard)return entropyPortrait();
 if(n>=9)return menaceArt(n);
 const f=threats[n][1],kind=[0,1,2,3,4,5,0,2,3][n];
 const clouds=rect(3,9,42,6,ink)+rect(7,6,33,8,ink)+rect(15,3,16,8,ink)+rect(6,10,36,3,'#56739d')+rect(10,7,26,4,'#8babcb')+rect(17,4,12,4,'#ceddec');
 const core=[
 pathD('M20 2L32 12V18L38 12L44 27L39 36H10L4 24L13 11L14 21L21 15Z',ink)+pathD('M22 5L30 14V22L38 16L42 27L38 34H11L6 24L12 16L13 25L23 16Z','#e53538')+pathD('M25 11L28 26L36 20L37 29L34 34H14L10 25L17 28Z','#ff922d')+pathD('M18 34L24 22L26 29L32 26L30 34Z','#ffef77'),
 repeatArt(4,i=>'<g transform="translate('+[16,3,29,15][i]+' '+[2,17,18,15][i]+')">'+pathD('M0 7L6 0H15L21 8L16 18H5L0 15Z',ink)+pathD('M2 8L7 2H14L19 8L15 16H6L2 13Z','#90524b')+pathD('M2 8L7 2H14L10 9Z','#ffcc86')+pathD('M3 9L11 10L6 15L2 13Z',f)+'</g>'),
 clouds+repeatArt(6,i=>'<g transform="translate('+(7+3*i+Math.round(3*Math.sin(i)))+' '+(13+i*4)+') skewX(-20)">'+rect(-2,-1,38-5*i,6,ink)+rect(0,0,34-5*i,4,i%2?'#7663b3':f)+rect(2,0,8-i,1,cream)+'</g>'),
 pathD('M1 35L5 21L15 8L28 3H39L47 10L43 17L34 13L29 17L35 24L47 27V36H1Z',ink)+pathD('M3 33L7 21L16 10L29 5H39L45 10L43 14L35 10L26 16L31 25L45 29V34Z','#255ac0')+pathD('M4 31L11 21L23 11L35 8L24 17L27 25L41 32L22 29L16 22Z',f)+pathD('M8 20L17 10L28 5H39L45 10L43 14L37 9L33 12L30 9L24 14L20 12L14 19L13 16Z M19 32L24 31L28 33L36 31L45 29V34H19Z','#efffff'),
 clouds+pathD('M0 36L12 17L18 24L26 10L43 28L48 36Z',ink)+pathD('M4 34L12 21L18 28L26 14L44 34Z','#5baedf')+pathD('M4 34L12 21L18 28L26 14L36 25L29 23L26 27L23 24L20 31L12 28Z',cream),
 pathD('M2 26L10 16L45 1L39 13L47 10L28 31L21 36H9Z',ink)+pathD('M5 26L11 18L41 4L33 18L42 14L21 34H10Z','#fb4c35')+pathD('M7 26L13 19L32 10L23 22L32 19L19 33H10Z','#ffcd46')+roundel(15,26,7,'#993c48')+rect(11,22,5,3,'#ff9154')+rect(16,27,4,4,'#632f46')
 ][kind];
 return sprite('0 0 48 40','<g class="swirl s'+kind+'">'+core+'</g>'+repeatArt(6,i=>'<g class="ash" style="animation-delay:-'+i*.23+'s">'+rect((i*11+4)%44,4+(i*13)%30,2,i%2?2:4,i%2?cream:f)+'</g>')+(n>=6?pathD('M15 14L21 17V20L15 18Z M33 14L27 17V20L33 18Z','#fff999'):''),'pony tempest')
}
function country(night=false){
 const pine=(x,y,h,color)=>pathD('M'+x+' '+y+'l'+h*.35+' '+h*.65+'h-'+h*.18+'l'+h*.35+' '+h*.45+'h-'+h+'l'+h*.35+' -'+h*.45+'h-'+h*.2+'Z',color);
 return sprite('0 0 240 80',rect(0,0,240,80,night?'#4e3b79':'#48bcb5')+repeatArt(6,i=>rect(0,8+6*i,240,6,(night?['#765182','#ac5e80','#ed7970','#fa945f','#ffe09c','#ffbf69']:['#64ced0','#91e2d2','#b5edd3','#e4f5bb','#fff1ab','#ffd97b'])[i]))+
 roundel(172,29,18,'#fff8c8')+repeatArt(9,i=>rect((19+i*83)%230,6+i*4,8+i*2,1,cream))+
 pathD('M0 46L29 16L53 43L85 22L122 47L136 32L155 43L188 26L219 44L240 26V79H0Z',night?'#674273':'#478fa0')+
 pathD('M0 36L36 51L66 38L144 56L177 44L213 53L240 38V80H0Z',night?'#392f5b':'#216c71')+
 repeatArt(40,i=>pine(i*6,33+(i*37)%16,29-(i*37)%16,night?'#252444':'#17455b'))+
 rect(0,60,240,20,night?'#20203b':'#43965b')+rect(0,60,240,2,night?'#ffae68':'#a7dd65')+repeatArt(45,i=>rect(i*47%237,63+i*13%17,2+i%4,1,night?'#634667':'#7abb66')),'valley').replace('aria-hidden','preserveAspectRatio="xMidYMid slice" aria-hidden')
}
function logoArt(){
 return '<div class="wordmark rescueTitle" role="img" aria-label="Backseat Buddies: Rescue Mission">'+px('BACKSEAT',true)+px('BUDDIES',true)+'<span class="missionRibbon">'+px('RESCUE MISSION',true)+'</span></div>'
}
