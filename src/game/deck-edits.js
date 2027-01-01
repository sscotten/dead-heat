const modTypes=['training','breed','paint','rescue','trade'];
// Training values follow the rarity of the individual offer, not the pack wrapper.
const trainingDefaults=[3,4,5];
function trainingValues(key,name,knob,label,defaults,max=30){
 return rarities.map((tier,i)=>setting('edits.'+key+'.'+knob+'.'+i,'edits',name,tier+' · '+label,defaults[i],1,max))
}
const trainingStars=trainingValues('training','Star Training','stars','Stars gained per card',trainingDefaults,99);
const trainingLimits={
 training:trainingValues('training','Star Training','limit','Cards to upgrade',[1,1,1]),
 breed:trainingValues('breed','Breeding','limit','Copies added',[3,4,5]),
 paint:trainingValues('paint','Paint Bucket','limit','Cards to recolor',[5,6,7]),
 rescue:trainingValues('rescue','Sanctuary','limit','Animals to rescue',[5,6,7]),
 trade:trainingValues('trade','Trade In','limit','Cards to trade',[3,4,5])
};
// Keep already-offered upgrades consistent with the text stored on the save.
const starGainFor=offer=>offer.starsGranted??trainingDefaults[offer.rarity];
function editOffer(key,rarity=0,trait=null){
 const limit=trainingLimits[key]?trainingLimits[key][rarity]+perkAmount('school'):1;
 const cardsText=limit===1?'one card':'up to '+limit+' cards';
 const info={
  training:['Star Training','Give '+cardsText+' a permanent +'+trainingStars[rarity]+'★. No limit.','arrow'],
  breed:['Breeding','Add '+limit+' permanent '+(limit===1?'copy':'copies')+' of one card, including its Imprint.','double'],
  paint:['Paint Bucket','Permanently recolor '+cardsText+'.','koi'],
  rescue:['Sanctuary','Permanently remove '+(limit===1?'one animal':'up to '+limit+' animals')+' from your deck and send them to Sanctuary.','rabbit'],
  trade:['Trade In','Permanently turn '+cardsText+' into one of three offered animals.','dice'],
  enhance:[trait?.name,'Apply a permanent Imprint to one card. '+trait?.desc,'flare']
 }[key];
 const [name,desc,icon]=info,offer={key,rarity,name,desc,limit,icon,trait};
 if(key==='training')offer.starsGranted=trainingStars[rarity];
 return offer
}
const speciesList=list=>[...new Map(list.map(c=>[c.species,c])).values()];
function canEdit(o){
 if(o.key==='rescue')return collection.length>minDeck;
 if(o.key==='enhance')return collection.some(c=>!hasPrint(c,o.trait.key));
 if(o.key==='trade')return speciesList(cards.filter(availableItem)).length>=3;
 return true
}
const editTiers=Object.fromEntries(modTypes.map(k=>[k,optionalTier('edits',k,editOffer(k).name)]));
function packChoices(){return 3+(hasMod('cargo')?partValues.cargo:0)}
// Individual shop slots still mix edits and Imprints. Dedicated packs
// draw only from their own pool, without repeating an effect.
function rollEdits(grade=0,force=null,count=3,kind=null){
 const out=[],keys=shuffle(modTypes.filter(k=>availableItem(k)&&canEdit(editOffer(k))));
 const traits=enhancements.filter(t=>availableItem(t)&&collection.some(c=>!hasPrint(c,t.key)));
 for(let j=0;j<count;j++){
  const tier=force??roll(odds[grade]);
  if(kind===6||kind==null&&(j===2||!keys.length)){
   const t=pickImprint(traits,tier);
   if(!t)continue;
   traits.splice(traits.indexOf(t),1);
   out.push(editOffer('enhance',t.rarity,t))
  }else{
   const match=keys.findLastIndex(k=>editTiers[k]==null||editTiers[k]===tier);
   if(match<0&&(!keys.length||kind!==5||force!=null))continue;
   const key=keys.splice(match,1)[0],offer=editOffer(key,editTiers[key]??tier);
   if(offer.key==='trade')offer.options=shuffle(speciesList(cards.filter(availableItem))).slice(0,3);
   out.push(offer)
  }
 }
 return out
}
function editArt(o){
 const tint=o.trait?.ink||tints[o.rarity];
 const art=o.key==='enhance'?markers.gem(o.trait):tileArt(0,['','',o.icon,'#263447']);
 return '<div class="toolIcon" style="--tool:'+tint+'">'+art+'</div>'
}
// Store the offer itself so a resumed pack opens at the committed step.
