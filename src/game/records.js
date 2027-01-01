const trials=[
 ['No second chances','Win with the Race Car without redrawing.','Neon'],
 ['Double act','Win with the Motorcycle playing at most two cards per hand.','Bike'],
 ['All aboard','Win with the Semi Truck without benching any cards.','Semi']
];
let nextTrial=null;
function rememberKit(){
 if(!trip)return;
 const seen=career.found??={};
 for(const id of charms)seen['c'+pool[id].id]=1;
 if(ultimate)seen['u'+nitrousKey(ultimate.name)]=1;
 for(const k of trip.mods||[])seen['p'+k]=1;
 checkModGoals(modContext());
 catalogAlerts()
}
function careerRows(){
 return [...career.log,...(trip?[tripSummary('Racing')]:career.active?[career.active.info]:[])]
}
function bests(rows){
 const stat=f=>rows.reduce((x,r)=>Math.max(x,f(r)||0),0);
 return [stat(r=>r.peak),stat(r=>r.high),stat(r=>Math.max(...(r.streak||[0])))]
}
function recordsList(rows){
 const [peak,heat,chain]=bests(rows);
 return fieldStats([['Best hand',tripNum(peak)+' m'],['Frenzy','×'+heat],['Streak',chain]])
}
