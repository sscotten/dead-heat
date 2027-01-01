function dressCard(c,chance,grade=0){
 if(Math.random()>=chance)return {...c};
 const tier=roll(odds[grade]);
 const choices=enhancements.filter(availableItem);
 return {...c,trait:pickImprint(choices,tier)?.key}
}
function spotColor(c,k){return hasPrint(c,'wild')||ownsStyle('paint')&&k===0||ownsStyle('wings')&&c.type===2}
// Change only the owned copies. Hand-only bonuses stay on the in-play cards.
function raiseDeckStars(hand,amount){
 const changes=[];
 for(const card of hand){
  const before=card.origin,slot=collection.indexOf(before);
  if(slot<0||!amount)continue;
  const after=withStars(before,amount);
  collection[slot]=card.origin=after;
  if(isRouteCopy(card)){
   const base=card.base-(card.handBonus||0);
   card.base+=amount;card.extraStars=(card.extraStars||0)+amount;
   changes.push({card,before:{...card,base},after:{...card,base:base+amount}});
   continue
  }
  card.base=after.base+(card.handBonus||0)-(card.teethLost||0);
  card.extraStars=after.extraStars;
  changes.push({card,before,after})
 }
 return changes
}
function starChime(){
 [659,988,1318].forEach((hz,k)=>tone(hz,.31,k*.059,'sine',.082-k*.013))
}
function popRank(star,ms){
 if(!reduced())star.animate([{scale:.76},{scale:assist.flash?1.13:1.53,offset:.33},{scale:.94,offset:.75},{scale:1}],{duration:ms,easing:'ease-out'})
}
async function risingStarReveal(changes,hand,id){
 const still=reduced(),targets=[];
 for(const {card,before,after} of changes){
  const tile=$('#hand [data-card="'+hand.indexOf(card)+'"] .card');
  const star=tile?.querySelector('.rankStar');
  if(!star)continue;
  targets.push({tile,star,before,after,bonus:card.handBonus||0})
 }
 if(!targets.length)return;
 if(!still){
  // Keep the old numeral visible until the bolt hits. The actual cards are
  // already committed, so playing or redrawing during the animation is safe.
  for(const target of targets){
   const {tile,star,before,bonus}=target;
   tile.classList.add('starPending');
   target.finalStar=star;
   star.outerHTML=rankStars(before.base+bonus,+tile.dataset.shade);
   target.star=tile.querySelector('.rankStar');
  }
  const from=$('#ultimate .powerIcon').getBoundingClientRect(),ms=handMs(525,285);
  charmLaunch(ms/1000);
  await Promise.all(targets.map(({star})=>charmFlight(from,star,'#ffda55',ms,id)))
 }
 // The hand can be played or rearranged immediately, even while the trails are flying.
 if(id!==epoch||phase!=='play'||!targets[0].tile.isConnected)return;
 starChime();
 for(const {tile,star,before,after,finalStar,bonus} of targets){
  if(finalStar)star.replaceWith(finalStar);
  tile.classList.remove('starPending');
  tile.classList.add('starRaised');
  const label=document.createElement('span');
  label.className='starGain';
  label.textContent=bonus||after.base>=100?'+'+(after.base-before.base)+'★':before.base+' → '+after.base+'★';
  label.setAttribute('aria-hidden','true');
  tile.append(label);
  popRank(finalStar||star,400);
  if(!still)label.animate([{translate:'0 4px',opacity:0},{translate:'0 0',opacity:1,offset:.15},{opacity:1,offset:.82},{opacity:0}],{duration:1120});
  setTimeout(()=>{label.remove();tile.classList.remove('starRaised')},1120)
 }
}



 // Race copies retain their identity across draws. The saved racer owns the
 // counts, so an Echo, a preview or a resumed turn cannot count as a new play.
function rideHandPower(s,plan){
 if(riding('Mixer')){
  const uses=s.mixerPlays??=new Map();
  for(const c of plan.cards)if(!c.reprise&&c.origin)uses.set(c,(uses.get(c)||0)+1)
 }
 if(!riding('Chariot')||!s.held.size)return;
 const pool=enhancements.filter(availableItem);
 if(!pool.length)return;
 for(const card of s.held){
  // Both the permanent copy and the card left in hand gain the same trait.
  if(!canImprintHeld(card)||Math.random()*100>=fleet.chariot)continue;
  // Each eligible animal gets an independent Bronze Imprint Pack roll.
  const trait=pickImprint(imprintPool(card,pool),roll(odds[0]));
  if(!trait||!stampTrait(card,trait.key))continue;
  (plan.traitsByRide??=[]).push(card.origin);
  record('Chariot · '+card.origin.name+' gained '+trait.name+'.')
 }
}
function routeRideReward(s){
 if(riding('Food')&&collection.length){
  return {kind:'Food',slots:shuffle(collection.map((_,i)=>i)).slice(0,3),amount:fleet.food}
 }
 if(!riding('Mixer')||collection.length<=minDeck)return null;
 const counts=mixerCounts(s);
 // Random order before the stable sort gives every tied copy the same odds.
 const ranked=shuffle(collection.map((card,i)=>({card,i,n:counts.get(card)||0}))).sort((a,b)=>b.n-a.n);
 const [a,b]=ranked,parents=[a.card,b.card];
 const animal=sample(parents),shade=sample(parents).s;
 const model=shade===animal.s?animal:recolor(animal,shade);
 const result=withStars({...model},a.card.base+b.card.base-model.base);
 // Keep a parent's Imprint. When both have one, pick either with equal odds.
 const marked=parents.filter(c=>c.trait);
 if(marked.length){const parent=marked.length===2?sample(marked):marked[0];result.trait=parent.trait;result.layers=parent.layers}
 collection[a.i]=result;collection.splice(b.i,1);
  bankWork(43);
 return {kind:'Mixer',parents,plays:[a.n,b.n],result}
}
function applyFoodReward(bonus,slot){
 if(bonus?.kind!=='Food'||bonus.chosen!=null||!bonus.slots.includes(slot)||!collection[slot])return null;
 bonus.chosen=slot;
 return collection[slot]=withStars(collection[slot],bonus.amount)
}
function settleBuild(s,plan){
 // Commit once, including on the winning hand. Never modify a shared catalog card.
 if(ownsStyle('patience')&&s.held.size){
  const raised=raiseDeckStars(s.held,C.patience*benchTimes()*copiesOf('patience'));
  if(raised.length){
   plan.starGains=[{charm:strategy('patience'),changes:raised}];
   record('Trickle Charger · '+raised.map(({after})=>after.name+' '+after.base+'★').join(' · '))
  }
  addImpact(strategy('patience'),'stars',raised.length*C.patience*benchTimes()*copiesOf('patience'));
 }
 // Only retire Imprints that were present when the hand scored, before Chariot awards any new ones.
 const retiring=(work(34)?[...plan.cards,...s.held]:plan.cards).filter(c=>hasPrint(c,'end')&&!c.reprise);
 rideHandPower(s,plan);
 const earnings=plan.plans.reduce((sum,p)=>sum+(p.cash||0),0);
 if(earnings){coins+=earnings;record('Earned $'+earnings+' this hand.')}
 grow('roller',plan.plans.filter(p=>p.colorRun).length);
 if(ownsStyle('obsess'))grow('obsess',countPlays(plan,c=>c.species===growth.favorite));
 const saved=[];
 for(const c of retiring){
  const index=collection.indexOf(c.origin||c);
  if(index<0)continue;
  if(collection.length>minDeck){
   saved.push(collection.splice(index,1)[0]);c.retired=true;s.held.delete(c)
  bankWork(43);
  }else {const [trait,...layers]=imprintKeys(c).filter(t=>t!=='end');Object.assign(collection[index],{trait,layers});Object.assign(c,{trait,layers})}
 }
 if(saved.length){bankWork(49,wv(49)*saved.length);saveCritters(saved);record(saved.map(c=>c.name).join(', ')+' rescued and sent to Sanctuary.')}
 if(earnings||saved.length||charms.some(id=>growthRules[pool[id].styleKey]))updateLeft(true)
}
