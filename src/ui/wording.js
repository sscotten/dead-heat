'use strict';
// Display overrides never change item IDs, save data, or scoring.
 const wordingTokens=s=>s.match(/\{[1-9]\}/g)||[];
 function validateStampedeText(rows){
  if(!Array.isArray(rows))throw Error('Expected a wording list.');
  const seen=new Set();
  for(const pair of rows){
   if(!pair||[pair.from,pair.to].some(s=>typeof s!=='string'||!s.trim()||s.length>2000))throw Error('Each phrase needs 1–2,000 characters.');
   if(!/[a-zA-Z]/.test(pair.from))throw Error('Include a word from the original text.');
   if(seen.has(pair.from))throw Error('This original phrase is listed twice.');
   const a=wordingTokens(pair.from),b=wordingTokens(pair.to);
   if(new Set(a).size!==a.length||a.sort().join()!==b.sort().join())throw Error('Keep each numbered placeholder once in the new text.');
   seen.add(pair.from)
  }
  return rows
 }
if(typeof module!=='undefined'&&module.exports)module.exports=validateStampedeText;
function createStampedeText(){
 const key='stampede:wording:1',tokens=wordingTokens,validate=validateStampedeText;
 const official=validate(JSON.parse(document.getElementById('wordingData').textContent).entries);
 let changes=[];
 try{
  const local=JSON.parse(localStorage.getItem(key));
  if(local?.version===1)changes=validate(local.entries).filter(e=>e.to!==(official.find(x=>x.from===e.from)?.to??e.from))
 }catch{}
 // Once a local revision is live, retire it so the next update can replace it.
 try{
  const file=JSON.parse(localStorage.getItem(key));
  if(file?.version===1&&Array.isArray(file.entries)&&changes.length!==file.entries.length){
   validate(file.entries);
   if(changes.length)localStorage.setItem(key,JSON.stringify({version:1,entries:changes}));else localStorage.removeItem(key)
  }
 }catch{}
 const table=new Map(official.map(e=>[e.from,e.to]));
 for(const e of changes)if(e.from===e.to)table.delete(e.from);else table.set(e.from,e.to);
 const rows=Array.from(table,([from,to])=>({from,to}));
 const original=new WeakMap();
 const escape=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
 function compile(entries){
  const rules=entries.slice().sort((a,b)=>b.from.replace(/\{\d\}/g,'0').length-a.from.replace(/\{\d\}/g,'0').length)
   .map(({from,to})=>{
    const ids=tokens(from),src=from.split(/\{[1-9]\}/g).map(escape).join('(\\d+(?:[.]\\d+)?)');
    const re=new RegExp((/^\w|^\{/.test(from)?'(?<![\\p{L}\\p{N}_])':'')+src+(/[\w}]$/.test(from)?'(?![\\p{L}\\p{N}_])':''),'gu');
    return {re,anchor:from.split(/\{[1-9]\}/).sort((a,b)=>b.length-a.length)[0],replace:m=>to.replace(/\{[1-9]\}/g,x=>m[ids.indexOf(x)+1])}
   });
  return s=>{
   if(!s||!rules.length)return s;
   const hits=[];
   for(const rule of rules){
    if(!s.includes(rule.anchor))continue;
    rule.re.lastIndex=0;
    let m;while((m=rule.re.exec(s)))hits.push({i:m.index,end:m.index+m[0].length,rule,m})
   }
   if(!hits.length)return s;
   let out='',pos=0;
   for(const h of hits.sort((a,b)=>a.i-b.i||b.end-a.end)){
    if(pos>h.i)continue;
    out+=s.slice(pos,h.i)+h.rule.replace(h.m);pos=h.end
   }
   return out+s.slice(pos)
  }
 }
 const format=compile(rows);
 function watch(root){
  if(!rows.length)return;
  const skip='script,style,textarea,input,svg,canvas,[contenteditable],#tuning,#wording,.editNumbers,.editLinks,[data-no-wording]';
  function update(el){
   if(!el||el.closest(skip))return;
   for(const node of el.childNodes){
    if(node.nodeType!==3)continue;
    const s=node.data;if(original.get(node)?.after===s||!/[a-zA-Z]/.test(s))continue;
    const after=format(s);
    if(after!==s){original.set(node,{before:s,after});node.data=after}
    else original.delete(node)
   }
   for(const attr of ['title','aria-label','placeholder']){
    const s=el.getAttribute(attr);if(!s)continue;
    const state=original.get(el)||{};
    if(state[attr]===s)continue;
    const after=format(s);
    if(after!==s){state[attr]=after;original.set(el,state);el.setAttribute(attr,after)}
    else delete state[attr]
   }
  }
  function visit(el){
   if(!el||el.nodeType!==1||el.matches(skip))return;
   update(el);
   for(let child=el.firstElementChild;child;child=child.nextElementSibling)visit(child)
  }
  visit(root);
  new MutationObserver(records=>{
   const seen=new Set();
   for(const r of records){
    const el=r.target.nodeType===3?r.target.parentElement:r.target;
    if(!el||!el.isConnected||el.namespaceURI==='http://www.w3.org/2000/svg'||el.closest(skip))continue;
    if(r.type==='childList'&&!r.addedNodes.length)continue;
    if(!seen.has(el)){update(el);seen.add(el)}
    if(r.type==='childList')for(const n of r.addedNodes)if(n.nodeType===1&&n.isConnected)visit(n)
   }
  }).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']})
 }
 return {format,watch,official,rows,changes,key,validate,compile,source:n=>original.get(n)?.before??n.data}
}
// End of display overrides
// The wiki picker runs a disposable copy. Never write to a real run from the frame.
if(parent!==window&&new URLSearchParams(location.search).has('pick-text')){
 const memory=new Map();
 for(const k of ['stampede:balance:1','stampede:wording:1','stampede:career:1','stampede:sanctuary:1']){
  try{const v=window.localStorage.getItem(k);if(v!=null)memory.set(k,v)}catch{}
 }
 for(const [k,v] of Object.entries({username:'Preview','guided-race:1':'1',reports:'off',music:'off',effects:'off'}))memory.set('stampede:'+k,v);
 Object.defineProperty(window,'localStorage',{value:{
  getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k),
  get length(){return memory.size},key:i=>[...memory.keys()][i]??null,clear:()=>memory.clear()
 }})
}
const displayText=createStampedeText();
if(!new URLSearchParams(location.search).has('wiki-panel'))displayText.watch(document.body);
if(new URLSearchParams(location.search).has('pick-text'))window.stampedeSource=displayText.source;
// Settings are keyed independently of the wiki's order and display titles.
// Only numbers declared by the game can be overridden.
