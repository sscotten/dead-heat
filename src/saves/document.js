function saveDocument(c=career,r=refuge){
 // Browser tab revisions belong to the storage device, never the portable file.
 const {rev,...progress}=c;
 return {format:'stampede-career-1',career:progress,refuge:r}
}
// Sanctuary rescues retain the same art IDs as cards. Special forms use
// negative IDs outside the regular roster, even when rescued permanently.
function validResident(x){
 if(!x||!Array.isArray(x.colors)||!Number.isSafeInteger(x.n)||!Number.isSafeInteger(x.animal))return false;
 // Custom animals without their own sprite use the family's artwork.
 if(x.animal>=animals.length){
  const family=x.animal-animals.length;
  return family<families.length&&typeof x.name==='string'&&!!x.name&&x.species===customSpecies(family,x.name)
 }
 if(x.animal>=0)return !!animals[x.animal];
 if(x.animal===CHILD)return x.species==='route:child';
 const form=routeFormKey(x.animal);
 return !!form&&x.species==='route:'+form
}
function parseSave(text){
 if(text.length>16*1024*1024)throw Error();
 const save=JSON.parse(text,(k,v)=>{
  if(['__proto__','prototype','constructor'].includes(k)||/[<>"']/.test(k)||typeof v==='string'&&/<[a-z!/]|on\w+\s*=/i.test(v))throw Error();
  return v
 });
 const c=save.career,r=save.refuge;
 if(c?.achievements!==undefined&&(!c.achievements||typeof c.achievements!=='object'||Array.isArray(c.achievements)||Object.entries(c.achievements).some(([key,value])=>!/^ACH_[A-Z0-9_]+$/.test(key)||value!==1)))throw Error('Invalid achievement record.');
 if(save.format!=='stampede-career-1'||!Array.isArray(c.log)||!c.clears||!Array.isArray(r.residents)||!Number.isSafeInteger(r.wins)||!r.residents.every(validResident)||!Object.values(c.clears).every(n=>Number.isSafeInteger(n)&&n>=0))throw Error();
 for(const x of [...c.log,...(c.active?[c.active.info]:[])]){
  if(!stable[x.ride]||!Array.isArray(x.races)||!Array.isArray(x.streak)||!Array.isArray(x.trinkets)||!Array.isArray(x.top)||!Array.isArray(x.upgrades)||!['Safe','Caught','Retired','Racing'].includes(x.outcome))throw Error()
 }
 if(c.active){
  const s=tripCodec().unpack(c.active.data);
  if(!['play','route','shop','done'].includes(s.where)||s.trip.ride!==c.active.info.ride||!Array.isArray(s.collection)||!Array.isArray(s.stages)||!Array.isArray(c.active.ids))throw Error()
 }
 return save
}
function downloadCareer(doc,label='save'){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'}));
 a.download='Backseat-Buddies-Rescue-Mission-'+label+'-'+new Date().toISOString().slice(0,10)+'.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function installCareer(doc){
 if(readCareer().rev!==profileRev)throw Error('Another tab changed your save.');
 profileStore.replace(doc,profileRev+1)
}
