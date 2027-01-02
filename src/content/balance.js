const balanceKey='stampede:balance:1',balanceFields=new Map();
const publishedBalance=JSON.parse(document.getElementById('balanceData').textContent).values;
let privateBalance={};
try{const draft=JSON.parse(localStorage.getItem(balanceKey));if(draft?.version===1 && draft.values)privateBalance=draft.values}catch{}
// Scoring amounts can use tenths. Supply Drop odds specify their own half-point step.
const overdriveSettings=new Set([
 'power.C03','power.C09','charm.frenzy-2','charm.frenzy-3','charm.tiny','charm.chain',
 'charm.ecosystem','charm.desperate','charm.team','charm.natural','charm.honk',
 'work.9.0','work.17.0','work.30.0','work.112.0','work.113.0','skill.Overload'
]);
const frenzySettings=new Set([
 'power.C05','charm.frenzy-0','charm.frenzy-1','charm.blue','charm.red','charm.green','charm.orange',
 'charm.mono','charm.shoal','charm.lastFish','charm.ark','charm.small','charm.heavy','charm.rainbow',
 'charm.bio','charm.chance','charm.duck','charm.lightLoad','work.23.1',
 ...[1,19,21,40,46,49,50,72,78,83,88,95,98].map(k=>'work.'+k+'.0'),
 'trait.fierce','trait.prism','trait.end','drop.rhythm','drop.howl','ride.Ice',
 'skill.Howl','skill.All In','skill.Sacrifice','streak.9'
]);
function tenth(n){return Math.round(n*100)/100}
function setting(id,cat,entry,label,base,min=1,max=99,step=1){
 if(overdriveSettings.has(id)){
  min=1.1;step=0.1;
  label=id==='charm.natural'?'Starting Overdrive':id==='charm.honk'?'Goose Overdrive':'Overdrive multiplier'
 }else if(frenzySettings.has(id)){min=0.1;step=0.1}
 if(id==='work.72.0'||id==='work.50.0'){min=.05;step=.05}
 const valid=v=>Number.isFinite(v)&&v>=min&&v<=max&&Math.abs(v/step-Math.round(v/step))<1e-7;
 const official=valid(publishedBalance[id])?publishedBalance[id]:base;
 const value=valid(privateBalance[id])?privateBalance[id]:official;
 balanceFields.set(id,{id,cat,entry,label,base,min,max,step,official,value});
 return value
}
const rarities=['Common','Rare','Legendary'];
function choiceSetting(id,cat,entry,label,base,choices){
 const value=setting(id,cat,entry,label,base,0,choices.length-1);
 balanceFields.get(id).choices=choices;
 return value
}
const fixedTier=(cat,key,name,base)=>choiceSetting('rarity.'+cat+'.'+key,cat,name,'Rarity',base,rarities);
// For items that normally roll a tier, reserve zero for the original behavior.
function optionalTier(cat,key,name,normal='Auto',tiers=rarities,label='Rarity'){
 const value=choiceSetting('rarity.'+cat+'.'+key,cat,name,label,0,[normal,...tiers]);
 return value?value-1:null
}
const gameNumber=(key,entry,label,n,min,max,step)=>setting('game.'+key,'guide',entry,label,n,min,max,step);
const headStartPercent=gameNumber('lead','Reading the road','Starting lead (%)',14,1,100);
const startingCoins=gameNumber('coins','Rest Stop','Starting cash',0,0,999);
// Keep save, artwork and tuning keys independent of the vehicle names.
const rideNames={Scout:'School Bus',Neon:'Race Car',Grove:'Safari Jeep',Solar:'Armored Truck',Blaze:'Fire Truck',
 Taxi:'Taxi',Medic:'Ambulance',Parcel:'Delivery Truck',Trash:'Garbage Truck',Tow:'Tow Truck',Patrol:'Police Car',
 Bike:'Motorcycle',Semi:'Semi Truck',Rocket:'Rocket Ship',Sleigh:'Santa’s Sleigh',Limo:'Limousine',Monster:'Monster Truck',
 Ice:"Ice Cream Truck",Party:"Party Bus",Tank:"Tank",Clown:"Clown Car",Food:"Food Truck",Chariot:"Chariot",Mixer:"Cement Mixer"};
const riding=id=>mount?.id===id;

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const letters={
A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','!':'04040404040004','?':'0e110102040004','-':'0000001f000000','+':'0004041f040400'};
function svg(v,content,attrs=''){return '<svg viewBox="'+v+'" xmlns="http://www.w3.org/2000/svg" '+attrs+'>'+content+'</svg>'}
const pixelLabels=new Map();
