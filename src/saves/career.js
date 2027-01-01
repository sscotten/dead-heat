let pendingPick=null,writingLater=false,storageIssue='',hydrating=false,profileRev=0;
function readCareer(){
 try{
  const x=profileStore.readCareer();
  if(x&&Array.isArray(x.log)&&x.clears){x.rev??=0;return x}
 }catch{storageIssue='Storage unavailable. This session may be temporary.'}
 return {log:[],clears:{},rev:0}
}
let career=readCareer();
career.log.forEach(renameReport);renameReport(career.active?.info);
profileRev=career.rev;
function writeCareer(){
 if(practice)return false;
 try{
  const disk=readCareer();
  if(disk.rev!==profileRev)throw Error('This run changed in another tab. Reload to use that save.');
  const awards=pendingAchievements();
  const next=awards.length?{...career,achievements:{...career.achievements,...Object.fromEntries(awards.map(id=>[id,1]))}}:career;
  profileStore.writeCareer(next,profileRev+1);
  if(awards.length)career.achievements=next.achievements;
  career.rev=++profileRev;
  publishAchievements(awards);
  storageIssue='';window.dispatchEvent(new Event('stampede-save'));return true
 }catch(e){
  storageIssue=e.message?.includes('another tab')?e.message:'Could not save. Check device storage or private browsing.';
  let note=$('#saveNotice');
  if(!note){note=document.createElement('div');note.id='saveNotice';document.body.append(note)}
  note.textContent=storageIssue;return false
 }
}
