'use strict';
// Keep one classic script for file://, the embedded wiki and existing saves.
// Every source unit must parse independently. Only the assembled page is shipped.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),target=path.join(root,'index.html');
const read=file=>fs.readFileSync(path.join(root,'src',file),'utf8').replace(/\r\n/g,'\n');
function assemble(check=false){
 const order=JSON.parse(read('order.json'));
 if(order.length!==new Set(order).size)throw Error('Duplicate script in src/order.json');
 const template=read('index.template.html');
 const linked=new Set([...order,...Array.from(template.matchAll(/\{\{([\w.\/-]+)\}\}/g),m=>m[1])]);
 const base=path.join(root,'src');
 for(const file of fs.readdirSync(base,{recursive:true})){
  if(/\.(js|css)$/.test(file)&&!linked.has(file.split(path.sep).join('/')))throw Error('Unreferenced source file: '+file)
 }
 const game=order.map(file=>{
  const code=read(file);
  new vm.Script("'use strict';\n"+code,{filename:file});
  return code.endsWith('\n')?code:code+'\n'
 }).join('');
 new vm.Script(game,{filename:'Stampede'});
 const html=template.replace(/\{\{([\w.\/-]+)\}\}/g,(_,token)=>token==='game'?game:read(token));
 if(!fs.existsSync(target)||fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==html){
  if(check)throw Error('Rebuild index.html using node tools/library/assemble.cjs');
  fs.writeFileSync(target,html)
 }
}
module.exports=assemble;
if(require.main===module)assemble(process.argv.includes('--check'));
