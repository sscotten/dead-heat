const shopNumber=(key,label,n,min=0)=>gameNumber(key,'Rest Stop',label,n,min,999);
const charmPrices=[5,6,10]; // Common, Rare, Legendary before per-charm tweaks.

// Shop rolls are independent of pack grades. If a stale local override leaves
// a partial distribution, use the published set until the editor corrects it.
const shopOdds=(()=>{
 const defaults=[60,32,8],keys=defaults.map((_,i)=>'shopOdds.'+i);
 const local=keys.map((id,i)=>setting(id,'shop','Mod rarity per slot',rarities[i]+' (%)',defaults[i],0,100));
 const published=keys.map(id=>balanceFields.get(id).official);
 const complete=a=>a.reduce((sum,n)=>sum+n,0)===100;
 return complete(local)?local:complete(published)?published:defaults
})();

const prices={win:shopNumber('win','Base cash per win',6,6),card:2,charm:charmPrices[0],bossWin:shopNumber('bossWin','Base cash per boss win',8,6),reroll:shopNumber('reroll','First reroll',1),rerollStep:shopNumber('rerollStep','Reroll price increase',2)};
// Shared with the Library and in-game descriptions.
const tuning={
 shieldLead:gameNumber('shield','Reading the road','Shield lead (%)',10,1,100),
 spareLead:setting('charm.spare.lead','charms','Spare Tire','Lead after a save (%)',25,1,100),
 surgeGrowth:gameNumber('growth','Reading the road','Speed growth per turn (%)',48,0,200),
 editSample:gameNumber('sample','Deck building','Cards offered in Training',8,2,30),
 packEnhancement:[25,45,70].map((v,k)=>setting('pack.enhance.'+k,'packs','Animal Pack',['Common','Rare','Legendary'][k]+' Imprint chance (%)',v,0,100)),
};
const baseCharmLimit=gameNumber('charmLimit','Rest Stop','Mod slots',5,1,8);
let charmLimit=baseCharmLimit;
const coin=svg('0 0 16 16','<path fill="#173447" d="M0 2h16v12H0z"/><path fill="#54d899" d="M0 2h16v10H0z"/><path fill="#148261" d="M1 4h2V3h10v1h2v6h-2v1H3v-1H1z"/><path fill="#96f6bb" d="M6 3h4v1h1v6h-1v1H6v-1H5V4h1zM2 6h2v2H2zm10 0h2v2h-2z"/><path fill="#126651" d="M8 4h1v6H8zM7 5h1v1H7z"/>');
let coins,inventory,rerollCost;
// The phone HUD hides the run panel on the road. Use the same cash readout on the road header.
const roadCash=document.createElement('span');
roadCash.id='roadCash';
$('#courseHead').append(roadCash);
function paintCash(el,amount){
 const digits=String(amount);
 if(el.dataset.amount===digits)return;
 el.dataset.amount=digits;
 el.dataset.digits=digits.length;
 el.setAttribute('aria-label','Cash: $'+digits);
 el.setAttribute('role','img');
 el.innerHTML=coin+'<b></b>';
 el.lastChild.textContent=digits;
}
function showRunCash(amount){
 paintCash($('#cash'),amount);paintCash(roadCash,amount);paintCash($('#routeCash'),amount)
}
// Stable IDs stay with the art when the sheet is sorted or names are changed.
const allSites=[...starterSites,...wildSites,honey,trap,harbor,...Object.values(bossSites)];
const guideUrl='https://docs.google.com/spreadsheets/d/10mW4pIyLlaLXHaBG00db2Gl8gyYAqbNxB37ocqTxG9U';
const guideTabs=[
 ['Animals',166142335,'B5:P'],['Charms',1683041366,'B5:I'],
 ['Locations',1709486450,'B5:I'],['Bosses',1333224359,'B5:I20']
];
// Preserve the original assets even when two cards trade abilities.
const charmArt=pool.map(([, ,icon,bg])=>[icon,bg]);
const siteRules=allSites.map(({art,hue,action})=>({art,hue,action}));
// Keys refer to mechanics, independently of which row owns the effect.
const abilityLabels={
 "Rabbit": "None",
 "Fox": "Steal X spaces",
 "Bear": "Break shield for +X",
 "Draw": "Gain X redraws",
 "Penguin": "+X if tied",
 "Snake": "Rival’s next move −X",
 "Turtle": "Block one setback",
 "Gecko": "Match rival’s last move (min X)",
 "Salmon": "Next Mammal +X",
 "Koi": "+X if behind",
 "Shark": "Add the gap if behind",
 "Bee": "Insects +X this race",
 "Moth": "+X while gates remain"
};
const bonusLabels={
 "0": "Gain X redraws",
 "1": "Push rival back X on a color repeat",
 "2": "Next card of this type +X",
 "3": "+X if behind",
 "-1": "None"
};
// Signature charm templates are shared by built-ins and editable guide rows.
function additionalTimes(n){return n+' additional '+(n===1?'time':'times')}
function playCount(n){return n+' '+(n===1?'play':'plays')}
function signatureText(line,n,target){
 return line.replace('X additional times',additionalTimes(n)).replace('X',String(n)).replaceAll('[type]',target==null?'':typeName(target))
}
const signatures=[["1★ cards play as X★, even on Echoes.",5,1],
 ["After a setback or enemy debuff, your next animal plays X additional times. Once per turn.",2,1],
 ["If you start the hand behind, ×X Frenzy at hand end.",2,1],
 ["Rival openers lose X per color in your last hand.",1,1],
 ["On your first animal match each hand, +X Frenzy per cleared stop.",1,2],
 ["Your last card gains +X per unspent redraw.",1,1],
 ["A [type] always matches the family of the animal to its left.",null,2,"Bird"],
 ["Three different families? Your last card adds the first card’s distance.",null,0],
 ["Three different star ranks give ×X Frenzy at hand end.",2,1],
 ["On the first Echo of each card and every other Echo after that, push the threat back X.",1,2],
 ["Each animal drawn with a redraw plays X additional times.",1,1],
 ["[type] Echoes multiply base Power by ×2, ×3, ×4 and so on. Restarts each card.",null,2,"Reptile"],
 ["Each [type] adds +X Power to every later [type] this route.",1,0,"Fish"],
 ["Every third [type] you play this route plays X additional times.",3,0,"Insect"],
 ["Steal X Power from each rival [type] for your next card.",1,0,"Mammal"]];
const signatureKeys=["1★ becomes X★","Setback grants X Echoes","Closer ×X when behind","Opener −X per color","Gate adds X to mult","Closer +X per redraw","[type] links all types","3 types copy opener","3 star ranks ×X","Echo pushes rival X","Redraw adds X Echo","[type] Echo doubles","[type] grows by X","Third [type] +X Echoes","Steal X per [type]"];
const signatureIds=(side,index)=>matchingCharms(side,100+index);
const charmTier=id=>pool[id].rarity??0;
const charmLabels=[
 "Rabbits +X",
 "Next move +X after a setback",
 "+X when behind",
 "Rival’s first move −X",
 "Gain X redraws per gate",
 "Start with X extra redraws",
 "Birds +X",
 "Advance X on rival’s gate setback",
 "First move +X",
 "Rival’s gate setbacks cost X extra",
 "Redrawn cards +X",
 "Rival Reptiles −X",
 "Fish +X",
 "Every third Insect +X",
 "Rival Mammals −X"
];
const locationLabels={
 "0": "Leader moves back X",
 "1": "Trailing horse advances X",
 "2": "Both racers replace their hands",
 "3": "Both gain X redraws",
 "4": "Both advance X",
 "5": "Both racers’ next Fish −X",
 "6": "Both racers’ next Bird +X",
 "7": "Both racers’ next Reptile +X",
 "8": "Both racers’ next Mammal +X",
 "9": "You advance X",
 "10": "Rival moves back X",
 "13": "Both racers’ next Fish +X",
 "14": "Both racers’ next Insect +X",
 "16": "Swap positions",
 "17": "Catch up if behind",
 "18": "Gain a shield and a redraw",
 "21": "All Insects +X this race",
 "22": "Both racers’ next Mammal −X",
 "23": "Both gain a shield",
 "24": "Return to start unless shielded",
 "25": "Trailing horse jumps X ahead",
 "26": "Both reverse their next move"
};
// The same rule handles every family. Older dropdown labels and offline
// defaults above still identify their original targets.
const targetRules=new Map([
 [abilityLabels,{'Next [type] +X':'Salmon','[type] +X this race':'Bee','Next [color] card +X':'Salmon','[color] cards +X this race':'Bee'}],
 [bonusLabels,{'Next [type] +X':2,'Next [color] card +X':2}],
 [charmLabels,{'[type] +X':6,'Rival [type] −X':11,'Every third [type] +X':13,
 '[color] cards +X':6,'Rival [color] cards −X':11,'Every third [color] card +X':13}],
 [locationLabels,{'Both racers’ next [type] −X':5,'Both racers’ next [type] +X':6,'All [type] +X this race':21,
 'Both racers’ next [color] card −X':5,'Both racers’ next [color] card +X':6,'All [color] cards +X this race':21}]
]);
// Every type-based dropdown also supports a required color match.
for(const rules of targetRules.values()){
 for(const [choice,key] of Object.entries(rules)){
 if(choice.includes('[type]'))rules[choice.replace('[type]','[color] [type]')]=key
 }
}
function guideRow(title,values){
 // Keep the target with its effect when loading, caching and sorting cards.
 const row=values.slice();
 function group(i,width){
 const fields=row.splice(i,width);
 const choice=fields[0],amount=fields.at(-1),target=width>=3?fields[1]:'',color=width===4?fields[2]:'';
 row.splice(i,0,choice?{choice,amount,target,color}:'')
 }
 if(title==='Animals'){
 const width=(row.length-7)/2;
 group(4+width,width);group(4,width)
 }
 if(title==='Charms'||title==='Locations')group(title==='Charms'?1:3,row.length-4);
 return row
}
const withIds=(prefix,rows)=>rows.map((r,i)=>[...r,prefix+String(i+1).padStart(2,'0')]);
const defaults=[
 animals.filter(a=>starterMoves.has(a.name)||wildMoves.has(a.name)).flatMap(a=>names.map(color=>{
 const rank=wildMoves.get(a.name);
 return [typeName(a.type),a.name,color,rank||starterMoves.get(a.name),'None','None',rank?'Shop':'Starter',prices.card,a.name+'-'+color]
 })),




 withIds('C',pool.map(([name,text],i)=>[name,text,prices.charm,rivals.find(r=>r.power===i)?.name||''])),
 withIds('L',allSites.map(site=>[site.name,starterSites.includes(site)?'Starter':wildSites.includes(site)?'Free shop pick':site===honey||site===trap||site===harbor?'Rival':'Boss',
 rivals.find(r=>r.site===site)?.name||bosses.find(b=>bossSites[b.key]===site)?.name||'',site.desc])),
 withIds('B',bosses.map((b,i)=>[i+1,b.name,typeName(b.type),b.curse,b.effect,bossSites[b.key].name,bossSites[b.key].desc]))
];
// Earlier guide snapshots may still contain the retired shop lineup.
const retired=new Set(["Fox-Blue","Fox-Red","Fox-Green","Fox-Orange","Bear-Blue","Bear-Red","Bear-Green","Bear-Orange","Owl-Blue","Owl-Red","Owl-Green","Owl-Orange","Penguin-Blue","Penguin-Red","Penguin-Green","Penguin-Orange","Snake-Blue","Snake-Red","Snake-Green","Snake-Orange","Gecko-Blue","Gecko-Red","Gecko-Green","Gecko-Orange","Salmon-Blue","Salmon-Red","Salmon-Green","Salmon-Orange","Shark-Blue","Shark-Red","Shark-Green","Shark-Orange","Bee-Blue","Bee-Red","Bee-Green","Bee-Orange","Moth-Blue","Moth-Red","Moth-Green","Moth-Orange","Chameleon-Blue","Chameleon-Red","Chameleon-Green","Chameleon-Orange","Macaw-Blue","Macaw-Red","Macaw-Green","Macaw-Orange","Otter-Blue","Otter-Red","Otter-Green","Otter-Orange"]);










// Parse only known templates. Never turn a cell into code or insert arbitrary HTML.
function customSpecies(type,name){return 'new:'+type+':'+name.toLowerCase()}
function prepareGuide(tables){
 let cell='';
 function check(ok,msg){if(!ok)throw Error(cell+' · '+msg)}
 function number(value){
 check(/^\d{1,2}$/.test(value),'Use a whole number from 0 to 99.');
 return Number(value)
 }
 function label(value){
 check(typeof value==='string'&&/^[\p{L}\d][\p{L}\d ’'!?+.-]{0,29}$/u.test(value),'Check the name.');
 return value
 }
 function option(value,list){
 const index=list.indexOf(value);
 check(index>=0,'Choose '+list.join(', ')+'.');
 return index
 }
 const family=value=>option(value,families.map((_,i)=>typeName(i)));
 function parseRows(i,parse){
 const tab=guideTabs[i][0],originals=defaults[i],idCol=originals[0].length-1;
 const byId=new Map();
 for(const row of tables[i]){
 if(!row.some(v=>v!==''&&v!=null))continue;
 const title=i===0?[row[1],row[2]].join('-'):row[0];
 cell=tab+' · '+(title||'new row');
 // A blank ID follows the animal name and color, or the charm/location name.
 const id=String(row[idCol]??'').trim()||'auto:'+String(title).toLowerCase();
 check(!byId.has(id),'Duplicate ID. Clear the copied ID or give the new card a unique one.');
 if(i!==0||!retired.has(id))byId.set(id,row)
 }
 // Keep built-in indices stable for art, rival powers and boss locations.
 const result=originals.map((original,j)=>{
 const id=original[idCol],row=byId.get(id);
 cell=tab+' · '+id;
 if(!row&&i===0&&wildMoves.has(original[1]))return parse(original,j,original,id);
 check(row,'Restore the original Card ID.');
 byId.delete(id);
 return parse(row,j,original,id)
 });
 for(const [id,row] of byId){
 cell=tab+' · '+(row[i===0?1:0]||id);
 check(i!==3,'Only the three original bosses use this sheet.');
 result.push({...parse(row,-1,null,id),custom:true})
 }
 return result
 }
 // Match the wording around the first tunable number. Accept both singular and plural.
 function effect(text,choices,labels,self,ownColor){
 if(labels&&text&&typeof text==='object'){
  // Accept old saved tables as well as the current shop and gate wording.
  if(labels===locationLabels&&text.choice==='Both get +X on their next card')text={...text,choice:'Both gain X redraws'};
  if(labels===locationLabels&&text.choice==='Gain a shield')text={...text,choice:'Gain a shield and a redraw'};
 const rules=targetRules.get(labels);
 if(rules&&Object.hasOwn(rules,text.choice)){
 const key=rules[text.choice];
 const n=number(text.amount===''||text.amount==null?1:text.amount);
 const sameType=self!=null&&(!text.target||text.target==='Same type');
 const type=text.choice.includes('[type]')?(sameType?self:family(text.target)):null;
 if(!text.choice.includes('[color]'))return [key,n,'',type];
 const same=ownColor!=null&&(!text.color||text.color==='Same color');
 const color=same?ownColor:option(text.color,names);
 return [key,n,'',colorSlot(color,type),same]
 }
 const match=choices.find(([key])=>labels[key]===text.choice);
 check(match,'Pick an effect from the dropdown.');
 const [key,template]=match;
 if(!text.choice.includes('X'))return [key,0,template];
 const n=number(text.amount===''||text.amount==null?1:text.amount);
 const description=template.replace(/\d+/,String(n)).replace(/\b\d+ (space|redraw)s?\b/g,(_,unit)=>n+' '+unit+(n===1?'':'s'));
 return [key,n,description]
 }
 const normal=s=>s.toLowerCase().replace(/\b(?:movement|move)\b/g,'power').replace(/\bgate(s?)\b/g,'roadblock$1').replace(/[’]/g,"'").replace(/\b(spaces|redraws)\b/g,m=>m.slice(0,-1)).replace(/\.$/,'').replace(/\d+/,'#');
 check(typeof text==='string'&&/^[\p{L}\d ’',.+-]+$/u.test(text),'Check the effect text.');
 const match=choices.find(([,value])=>normal(value)===normal(text));
 check(match,'Use an existing effect and change its number.');
 return [match[0],number(text.match(/\d+/)?.[0]??0),text.replace(/\bGate/g,'Roadblock').replace(/\bgate/g,'roadblock')]
 }
 const abilities=Object.entries(moves).map(([key,[,text]])=>[key==='Owl'||key==='Duck'?'Draw':key,text]);
 const deck=parseRows(0,([kind,name,color,base,text,bonus,source,cost],i,original,id)=>{
 const type=family(kind),s=option(color,names);
 label(name);
 if(cost===''||cost==null)cost=prices.card;
 let animal=original?animals.findIndex(a=>a.name===original[1]):-1;
 if(original)name=speciesName(animal,name);
 if(!original){
 
 animal=animals.findIndex(a=>a.type===type&&a.name.toLowerCase()===name.toLowerCase());
 if(animal<0)animal=animals.length+type;
 if(!source)source='Shop';
 
 if(!bonus&&source!=='Starter')bonus=paintRules[s]
 }
 const [key,n,abilityText,target=key==='Salmon'?0:key==='Bee'?4:null,sameColor=false]=!text||/^none\.?$/i.test(text)?['Rabbit',0]:effect(text,abilities,abilityLabels,type,s);
 const [paint,amount,bonusText,bonusTarget=type]=!bonus||/^none\.?$/i.test(bonus)?[-1,0]:effect(bonus,[[-1,'No color bonus.'],...paintRules.map((rule,s)=>[s,rule])],bonusLabels,type,s);
 const plain=key==='Rabbit'||key==='Beetle';
 const colorEffect=paint===3?'+'+amount+' within one base advance.':paint===0?openerText(amount):paint===2?nextBoost(bonusTarget,amount):paint===1?'Two '+color+'s in a row push your rival back '+amount+'.':bonusText;
 const summary={Fox:'Steal '+n+(n===1?' space':' spaces'),Rabbit:'Steady steps',Bear:'+'+n+' within one base advance',
 Draw:'Last in hand +'+n,Penguin:'+'+n+' within one base advance',Snake:'Slow the surge by '+Math.round(100*(1-.9**n))+'%',Turtle:'Block one catch',
 Gecko:'Match last surge · min '+n,Koi:'+'+n+' within one base advance',Shark:'Gain the base advance minus your lead, if positive',Moth:'+'+n+' while stops remain'};
 return {id,animal,name,type,s,base:number(base),species:original?'art:'+animal:customSpecies(type,name),
 shop:option(source,['Starter','Shop'])===1,cost:number(cost),key,n,summary:summary[key]||abilityText,
 text:plain?'No extra ability.':key==='Draw'?closerText(n):summary[key]||abilityText,target,sameColor,...(target!=null?targetedAbility(key,target,n):{}),
 paint,amount,bonusTarget,bonus:colorEffect||'No color bonus.'}
 });
 cell='Animals';
 check(deck.filter(c=>!c.shop).length>=minDeck&&deck.filter(c=>c.shop).length>=3,'Keep at least '+minDeck+' starters and three shop cards.');
 const trinkets=parseRows(1,([name,text,cost,rival],i,row,id)=>{
 check((rival||'')===(row?.[3]||''),'Leave rival assignments unchanged or blank for new mods.');
 const special=typeof text==='string'&&text===row?.[1]?i:signatureKeys.indexOf(text?.choice);
 if(special>=0){
 const [line,amount,rarity,kind]=signatures[special];
 const n=amount==null?0:number(text.amount==null||text.amount===''?amount:text.amount);
 const target=kind?family(text.target||kind):null;
 const desc=signatureText(line,n,target);
 return {id,rule:100+special,art:special,rarity:special===2||special===8?(n>=3?2:1):rarity,target,0:label(name),1:desc,cost:number(cost==null||cost===''?prices.charm:cost),n}
 }
 const [rule,n,description,target=({6:1,11:2,12:3,13:4,14:0})[rule]]=effect(text,defaults[1].map((r,k)=>[k,r[1]]),charmLabels);
 const desc=rule===4?'Each drop or Roadblock adds +'+n+' Power to your next card.':rule===5?'The last card of your first hand gets +'+n+' Power.':rule===13?'Every third '+targetName(target)+' you play gains +'+n+' Power.':
 target==null?description:([11,14].includes(rule)?'Rival '+targets[target]+' lose '+n:'Your '+targets[target]+' gain +'+n)+' Power.';
 if(!row&&(cost===''||cost==null))cost=prices.charm;
 return {id,rule:rule===12?6:rule===14?11:rule,target,0:label(name),1:desc,cost:number(cost),n}
 });
 const sites=parseRows(2,([name,source,racer,desc],i,row,id)=>{
 if(source==='Room reward'||source==='Route reward')source='Free shop pick';
  if(row)check(source===row[1]&&racer===row[2],'Location sources and racers are fixed.');
 else{
 check(!racer,'Leave Signature racer blank.');
 source=source||'Free shop pick';
 option(source,['Starter','Free shop pick'])
 }
 const [rule,n,description,target=({5:3,6:1,7:2,8:0,11:0,12:2,13:3,14:4,15:1,21:4,22:0})[rule]]=effect(desc,defaults[2].map((r,k)=>[k,r[3]]),locationLabels);
 // Legacy Avalanche rows have a draw count of three. A refill now uses handSize.
 const siteText=rule===2?'Discard your hand and draw '+handSize+'.':rule===3?'Both racers get +'+n+' Power on their next card.':rule===18?'Gain a shield against the next setback.':target==null?description:rule===21?'All '+targets[target]+' gain +'+n+' for the rest of the route.':
 'Both racers get '+effectName([target,rule===5||rule===22?-n:n])+' on their next matching card.';
 return {id,rule,target,source,name:label(name),desc:siteText,n}
 });
 const chiefs=parseRows(3,([stage,name,type,curse,desc,first,location],i,row)=>{
 check(+stage===row[0],'Keep the original stage number.');
 const site=sites[defaults[2].length-bosses.length+i];
 check((first===row[5]||first===site.name)&&(location===row[6]||location===site.desc),'Edit this roadblock on Locations.');
 const [,n]=effect(desc,[[i,row[4]]]);
 return {name:label(name),type:family(type),curse:label(curse),effect:desc,n}
 });
 return {deck,trinkets,sites,chiefs}
}
// These additions sit outside numbered sheet slots so existing custom cards keep their IDs.
