// This is the only owner of browser progression storage. Keep the two legacy
// keys for installed players. A desktop host can persist snapshot() as one
// per-user file and use parseSave + installCareer to restore it before play.
const profileStore=(()=>{
 const careerKey='stampede:career:1',refugeKey='stampede:sanctuary:1';
 const read=key=>JSON.parse(localStorage.getItem(key));
 function readCareer(){return read(careerKey)}
 function readSanctuary(){return read(refugeKey)}
 function writeCareer(c,rev){localStorage.setItem(careerKey,JSON.stringify({...c,rev}))}
 function writeSanctuary(r){localStorage.setItem(refugeKey,JSON.stringify(r))}
 function replace(doc,rev){
  const old=localStorage.getItem(refugeKey);
  writeSanctuary(doc.refuge);
  try{writeCareer(doc.career,rev)}
  catch(err){old===null?localStorage.removeItem(refugeKey):localStorage.setItem(refugeKey,old);throw err}
 }
 function snapshot(){
  return JSON.stringify(saveDocument(readCareer()||{log:[],clears:{}},readSanctuary()||{residents:[],wins:0}))
 }
 return Object.freeze({readCareer,readSanctuary,writeCareer,writeSanctuary,replace,snapshot})
})();
