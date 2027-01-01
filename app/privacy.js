'use strict';
(() => {
 const dialog=document.querySelector('#privacyDialog');
 document.querySelectorAll('[data-privacy]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
 document.querySelector('#privacyClose').addEventListener('click',()=>dialog.close());
 const KEYS=['done','bookmarks','quiz','lab','rooms','lesson','theme','pace','room','programTerm','selectedCourse','courseAssessment','capstoneChecks','caseProgress','interviewPractice','interviewScores','fulltimeWeekV2','fulltimeEvidenceV2','certChecks','review','goal','paceMinutes','placement','handsOnCourse','packetMotion'];
 const status=document.querySelector('#exportStatus');
 document.querySelector('#exportBtn').addEventListener('click',()=>{
  const data={app:'sysadmin-academy',version:20,exportedAt:new Date().toISOString(),values:{}};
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
   const idArrays=['done','bookmarks','quiz','lab','capstoneChecks','caseProgress','interviewPractice','fulltimeEvidenceV2'];
   for(const k of keys){const v=data.values[k];
    if(idArrays.includes(k)){if(!Array.isArray(v))throw new Error('bad '+k);data.values[k]=[...new Set(v.filter(x=>Number.isInteger(x)&&x>=0&&x<10000))].slice(0,5000)}
    else if(k==='rooms'){if(!Array.isArray(v))throw new Error('bad rooms');data.values[k]=[...new Set(v.filter(x=>typeof x==='string'&&/^[a-z0-9-]+:\d+$/.test(x)))].slice(0,5000)}
    else if(k==='paceMinutes'){data.values[k]=[15,30,45,60,90].includes(v)?v:30}
    else if(k==='theme'){data.values[k]=v==='light'?'light':'dark'}
    else if(['courseAssessment','certChecks','review','interviewScores'].includes(k)){if(typeof v!=='object'||!v||Array.isArray(v))throw new Error('bad '+k)}
    else if(typeof v==='string'&&v.length>500)throw new Error('bad '+k)}
   if(!keys.length)throw new Error('empty');
   if(!confirm('Import progress from '+file.name+'? This replaces the progress stored in this browser.'))return;
   for(const k of keys)localStorage.setItem('sysadmin-academy-'+k,JSON.stringify(data.values[k]));
   status.textContent='Imported. Reloading…';setTimeout(()=>location.reload(),600);
  }catch{status.textContent='That file is not a Sysadmin Academy progress export. Nothing was changed.'}
  e.target.value='';
 });
})();
