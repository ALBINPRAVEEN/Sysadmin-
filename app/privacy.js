'use strict';
(() => {
 const dialog=document.querySelector('#privacyDialog');
 document.querySelectorAll('[data-privacy]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
 document.querySelector('#privacyClose').addEventListener('click',()=>dialog.close());
 const KEYS=['done','bookmarks','quiz','lab','rooms','lesson','theme','pace','room','programTerm','selectedCourse','courseAssessment','capstoneChecks','caseProgress','interviewPractice','interviewScores','fulltimeWeekV2','fulltimeEvidenceV2','certChecks','review','goal','paceMinutes','placement','handsOnCourse'];
 const status=document.querySelector('#exportStatus');
 document.querySelector('#exportBtn').addEventListener('click',()=>{
  const data={app:'sysadmin-academy',version:19,exportedAt:new Date().toISOString(),values:{}};
  for(const k of KEYS){const v=localStorage.getItem('sysadmin-academy-'+k);if(v!==null){try{data.values[k]=JSON.parse(v)}catch{}}}
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sysadmin-academy-progress.json';a.click();URL.revokeObjectURL(a.href);
  status.textContent='Progress exported. Keep the file somewhere safe.';
 });
 document.querySelector('#importFile').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   const data=JSON.parse(await file.text());
   if(data.app!=='sysadmin-academy'||typeof data.values!=='object'||!data.values)throw new Error('bad file');
   const keys=Object.keys(data.values).filter(k=>KEYS.includes(k));
   if(!keys.length)throw new Error('empty');
   if(!confirm('Import progress from '+file.name+'? This replaces the progress stored in this browser.'))return;
   for(const k of keys)localStorage.setItem('sysadmin-academy-'+k,JSON.stringify(data.values[k]));
   status.textContent='Imported. Reloading…';setTimeout(()=>location.reload(),600);
  }catch{status.textContent='That file is not a Sysadmin Academy progress export. Nothing was changed.'}
  e.target.value='';
 });
})();
