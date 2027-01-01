'use strict';
(() => {
 const dialog=document.querySelector('#privacyDialog');
 document.querySelectorAll('[data-privacy]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
 document.querySelector('#privacyClose').addEventListener('click',()=>dialog.close());
 const status=document.querySelector('#exportStatus');
 document.querySelector('#exportBtn').addEventListener('click',()=>{
  try{
   const data=AcademyQuality.snapshot(localStorage),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sysadmin-academy-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
   status.textContent='Progress exported. Keep the file somewhere safe.';
  }catch{status.textContent='Unable to export progress. Browser storage is inaccessible or contains invalid data. Do not clear it before making a backup.'}
 });
 document.querySelector('#importFile').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>2000000)throw new Error('Backup is too large.');
   const data=JSON.parse(await file.text()),values=AcademyQuality.parseBackup(data);
   if(!confirm('Import progress from '+file.name+'? This replaces all Academy progress and preferences in this browser. Older backups may not contain newer checklists or challenges. Export your current progress first if needed.'))return;
   AcademyQuality.replace(localStorage,values);
   status.textContent='Imported. Reloading…';location.reload();
  }catch(err){status.textContent='Import failed: '+(String(err.message).includes('rollback failed')?err.message:'Invalid backup or browser storage could not be updated.')}
  finally{e.target.value=''}
 });
})();
