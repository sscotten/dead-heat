// IDs are permanent. Display text, translations and the order of cards can change.
// Keep the Trials last so earlier startedWith arrays still line up on resume.
function achievementRows(rows=careerRows()){
 const [peak,heat,chain]=bests(rows),wins=rows.filter(r=>r.outcome==='Safe');
 const max=key=>rows.reduce((value,r)=>Math.max(value,r[key]||0),0);
 const species=new Set(cards.map(c=>c.species));
 const residents=new Set(refuge.residents.map(r=>r.species).filter(id=>species.has(id)));
 const goals=[
  ['ACH_FIRST_ROUTE','Getting rolling','Clear your first route.',max('wins'),1],
  ['ACH_FULL_THROTTLE','Full throttle','Score 1,000 m in one hand.',peak,1000],
  ['ACH_ON_FIRE','On fire','Reach ×10 Frenzy.',heat,10],
  ['ACH_STICK_TOGETHER','Stick together','Reach a streak of 6.',chain,6],
  ['ACH_APPLAUSE','Round of applause','Score 10 Echoes in one run.',max('echoes'),10],
  ['ACH_HONK','Honk!','Trigger Novelty Horn with Duck, Duck, Goose.',max('honks'),1],
  ['ACH_SANCTUARY','Sanctuary bound','Win a run.',Math.max(wins.length,refuge.wins),1],
  ['ACH_FOUR_COLORS','Four of a kind','Rescue one animal in all four colors.',refuge.residents.reduce((n,r)=>Math.max(n,r.colors.length),0),4],
  ['ACH_KEEPER','Keeper','Rescue every animal.',residents.size,species.size],
  ['ACH_FLEET','Fleet manager','Win in three different vehicles.',new Set(wins.map(r=>r.ride)).size,3],
  ...trials.map(([name,desc],i)=>[['ACH_NO_SECOND_CHANCES','ACH_DOUBLE_ACT','ACH_ALL_ABOARD'][i],name,desc,Number(wins.some(r=>r.trial===i)),1])
 ];
 return goals.map(([id,name,desc,n,target])=>{
  const earned=career.achievements?.[id]===1||n>=target;
  return {id,name,desc,earned,value:earned?target:Math.min(n,target),target}
 })
}
function careerGoals(){return achievementRows().map(g=>[g.name,g.desc,g.earned])}
function pendingAchievements(){
 if(practice||wikiPanel)return [];
 const awards=[];
 const rows=career.active?[...career.log,career.active.info]:career.log;
 for(const g of achievementRows(rows)){
  if(!g.earned||career.achievements?.[g.id])continue;
  awards.push(g.id)
 }
 return awards
}
// Platform consumers can reconcile earned IDs at startup and then subscribe.
// Never send an achievement until its checkpoint has been saved successfully.
function publishAchievements(ids){
 for(const id of ids)window.dispatchEvent(new CustomEvent('stampede-achievement',{detail:{id}}))
}
function restoreAchievements(){
 if(storageIssue||temporary||practice)return;
 if(achievementRows().some(g=>g.earned&&!career.achievements?.[g.id]))writeCareer()
}
