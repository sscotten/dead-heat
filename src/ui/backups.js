function backupDesk(back){
 sheet(`<section class="accessMenu"><header>${menuReturn('archiveBack')}<h2>Save backups</h2></header>
 <p>Take your run, history, unlocks, trophies and Sanctuary with you. Keep a copy before restoring another device’s progress.</p>
 <button class="action" id="backupWrite">Download save</button>
 <button class="key" id="backupOpen">Restore from file</button><input hidden type="file" accept=".json,application/json" id="restoreFile"><div role="status" id="archiveNote"></div></section>`,true);
 $('#archiveBack').onclick=back;
 $('#backupWrite').onclick=()=>downloadCareer(saveDocument());
 $('#backupOpen').onclick=()=>$('#restoreFile').click();
 $('#restoreFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const info=$('#archiveNote');
  try{
   if(f.size>16*1024*1024)throw Error();
   const save=parseSave(await f.text()),c=save.career,r=save.refuge;
   if(!info.isConnected)return;
   info.innerHTML=`<p>${c.log.length} past runs · ${r.residents.length} animal${r.residents.length===1?'':'s'}${c.active?' · One active run':''}</p><p>Only restore your own files. This replaces progress on this device.</p><button class="action" id="archiveApply">Replace progress</button>`;
   $('#archiveApply').onclick=()=>{
    try{
     installCareer(save);
     localStorage.removeItem('stampede:cloud:v1');
     location.reload()
    }catch{info.textContent='Could not restore. Check storage and close other game tabs.'}
   }
  }catch{info.textContent='This file could not be read as a Backseat Buddies save.'}
 }
}
