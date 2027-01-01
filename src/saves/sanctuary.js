let refuge={residents:[],wins:0},temporary=false;
try{
 const prior=profileStore.readSanctuary();
 if(Array.isArray(prior?.residents)&&Number.isSafeInteger(prior.wins))refuge=prior
}catch{temporary=true}
refuge.residents.forEach(renameSavedCard);
const population=()=>refuge.residents.reduce((a,r)=>a+r.n,0);
const homeLabel=()=>'Sanctuary · '+population()+' safe';
function saveCritters(passengers,won=false){
 const fresh=[],before=homeProgress();
 if(trip)trip.discoveries??=[];
 if(trip)trip.saved+=passengers.length;
 if(!won&&hasMod('haven')&&passengers.length){
  const bonus=passengers.length*partValues.haven;coins+=bonus;perkNotice('Safe Haven · +$'+bonus)
 }
 if(!won)grow('prune',passengers.length);
 if(won)refuge.wins++;
 for(const {species,name,animal,type,s} of passengers){
 let item=refuge.residents.find(r=>r.species===species);
 if(!item){item={species,name,animal,type,n:0,colors:[]};refuge.residents.push(item);fresh.push(species);if(trip)trip.discoveries.push(species)}
 item.n++;
 if(!item.colors.includes(s))item.colors.push(s)
 }
 if(fresh.length)refuge.latest=fresh;
 const news=homeNews(before);lastHomeUnlocks=news;if(trip&&news.length)trip.sanctuaryNews=[...new Set([...(trip.sanctuaryNews||[]),...news])];
 persistHome();
 if(!won){horn();if(!modal.open)rescueNote(passengers,news)}
}

// Habitat projects are earned from lifetime rescues. Coordinates are local to the habitat.
const habitatPlans=[
 [['Climber','Cat and Monkey climb up for a better view.'],['Honey tree','Bear tracks the scent of honey.'],['Footbridge','Animals cross the stream. Elephant can splash in the shallows.'],['Moon festival','Wolf calls the family to a moonlit gathering.']],
 [['Nest box','Robin and Owl perch above the water.'],['Lily garden','Duck paddles around the lilies with its duckling.'],['Fish pier','Eagle dives for a fish at the end of the pier.'],['Windmill','Goose leads the flock in a flying V.']],
 [['Sun stones','Gecko and Snake bask on warm rocks.'],['Spring','Turtle and Crocodile cool off in the spring.'],['Vine arch','Gecko climbs the vines. T-Rex stomps through.'],['Volcano','A rumbling eruption sends the reptiles running for cover.']],
 [['Coral nursery','Guppy and Salmon circle the new coral.'],['Bubble vent','Tuna rides a column of bubbles.'],['Shipwreck','Swordfish darts through the wreck. Shark patrols the hull.'],['Pearl bed','A glowing pearl draws the whole school into a spiral.']],
 [['Sunflowers','Ladybug and Butterfly land on the petals.'],['Ant farm','Ant carries a seed home through the grass.'],['Oak stump','Hercules Beetle rolls a log. Hornet circles the tree.'],['Moonbells','The meadow lights up with a firefly dance.']]
];
const habitatGoals=[[1,1],[8,1],[24,2],[50,3]];
function habitatReady(i,total,kinds){const [n,k]=habitatGoals[i];return total>=n&&kinds>=k}
function habitatSpots(b,total,kinds){
 const src=refuge.projects?.[b];
 return habitatGoals.map((_,i)=>{
  const p=src?.[i];
  return habitatReady(i,total,kinds)&&Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=25&&p[0]<=327&&p[1]>=88&&p[1]<=250?p.slice():null
 })
}
function habitatCount(b,list){
 const n=list.reduce((s,x)=>s+x.n,0),k=list.filter(x=>x.n).length;
 return [habitatSpots(b,n,k).filter(Boolean).length,habitatGoals.filter((_,i)=>habitatReady(i,n,k)).length]
}
function habitatPanel(b,list,total){
 const spots=habitatSpots(b,total,list.filter(a=>a.n).length);
 return '<div class="wildWrap"><div class="wildStage"><canvas width="352" height="268" role="img" aria-label="'+homeBiomes[b]+' habitat"></canvas><div class="wildTime"><button id="wildTime"></button><button id="wildCall">Gather</button></div><div id="wildNotice" aria-live="polite" hidden></div></div>'+
 '<div class="wildSide"><div class="wildHeading"><strong>'+homeBiomes[b]+'</strong><span>'+tripNum(total)+' safe</span></div><div class="wildProgress"><i style="width:'+spots.filter(Boolean).length*25+'%"></i></div><div id="wildBody"></div></div></div>'
}
