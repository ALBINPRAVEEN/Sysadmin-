'use strict';
// Shared pure calculations and versioned progress operations. No network calls.
const AcademyQuality=(()=>{
 const PREFIX='sysadmin-academy-', VERSION=21;
 const preferences=['theme','pace','packetMotion','simple','hdrMin','zeroMode'];
 const progress=['done','bookmarks','quiz','lab','rooms','lesson','room','programTerm','selectedCourse','courseAssessment','capstoneChecks','caseProgress','interviewPractice','interviewScores','fulltimeWeekV2','fulltimeEvidenceV2','certChecks','review','goal','paceMinutes','placement','handsOnCourse','checklists','builderSolved','builderChallenge'];
 const keys=[...progress,...preferences], legacy=['fulltimeEvidence'];
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 const safeKey=k=>!['__proto__','constructor','prototype'].includes(k);
 function check(v,ok){if(!ok)throw new Error('Invalid progress value');return v}
 function arr(v,min,max){check(v,Array.isArray(v)&&v.length<=10000&&v.every(n=>int(n,min,max)));return [...new Set(v)]}
 function obj(v,keyCheck,valCheck){check(v,plain(v)&&Object.keys(v).length<=10000);for(const [k,x] of Object.entries(v))check(x,safeKey(k)&&keyCheck(k)&&valCheck(x));return v}
 const score=v=>plain(v)&&int(v.total,1,100)&&int(v.correct,0,v.total);
 const courseCode=v=>typeof v==='string'&&/^SA\d{3}$/.test(v);
 const assessmentKey=v=>courseCode(v)||(typeof v==='string'&&v.startsWith('CERT:')&&v.length<=200);
 function validate(k,v){
  if(['done','bookmarks','quiz','lab'].includes(k))return arr(v,0,99999);
  if(k==='rooms')return check(v,Array.isArray(v)&&v.length<=5000&&v.every(x=>typeof x==='string'&&/^[a-z0-9-]+:\d+$/.test(x)));
  if(k==='capstoneChecks')return arr(v,0,13);
  if(k==='caseProgress')return arr(v,0,14);
  if(k==='interviewPractice')return arr(v,0,59);
  if(k==='fulltimeEvidenceV2')return arr(v,1,140);
  if(k==='builderSolved')return arr(v,0,99);
  if(k==='builderChallenge')return check(v,v===null||int(v,0,99));
  if(k==='lesson')return check(v,int(v,0,99999));
  if(k==='programTerm')return check(v,int(v,1,7));
  if(k==='fulltimeWeekV2')return check(v,int(v,1,140));
  if(k==='paceMinutes')return check(v,[15,30,45,60,90].includes(v));
  if(k==='theme')return check(v,['light','dark'].includes(v));
  if(['packetMotion','simple','hdrMin','zeroMode'].includes(k))return check(v,typeof v==='boolean');
  if(k==='pace')return check(v,typeof v==='string'&&/^\d+$/.test(v)&&Number(v)>=100&&Number(v)<=60000);
  if(k==='selectedCourse')return check(v,courseCode(v));
  if(k==='handsOnCourse')return check(v,v==='all'||courseCode(v));
  if(['goal','room'].includes(k))return check(v,typeof v==='string'&&v.length<=100&&/^[\w-]*$/.test(v));
  if(k==='placement')return check(v,v===null||(plain(v)&&int(v.score,0,10)&&courseCode(v.start)&&Number.isFinite(v.at)));
  if(k==='checklists')return obj(v,k=>/^\d+-\d+$/.test(k),x=>typeof x==='boolean');
  if(k==='interviewScores')return obj(v,k=>/^\d+$/.test(k),x=>typeof x==='string'&&x.length<=30);
  if(k==='certChecks')return obj(v,k=>k.length<=200,x=>Array.isArray(x)&&x.length<=100&&x.every(n=>int(n,0,99)));
  if(k==='review')return obj(v,k=>/^\d+$/.test(k),x=>plain(x)&&int(x.stage,0,4)&&Number.isFinite(x.due));
  if(k==='courseAssessment')return obj(v,assessmentKey,x=>score(x)&&(!x.best||score(x.best))&&(!('attempts' in x)||int(x.attempts,1,100000))&&(!('lastAt' in x)||Number.isFinite(x.lastAt))&&(!('lastIds' in x)||(Array.isArray(x.lastIds)&&x.lastIds.every(n=>int(n,0,99999)))));
  throw new Error('Unknown progress key');
 }
 function snapshot(storage){const values={};for(const k of keys){const raw=storage.getItem(PREFIX+k);if(raw!==null)values[k]=validate(k,JSON.parse(raw))}return {app:'sysadmin-academy',version:VERSION,exportedAt:new Date().toISOString(),values}}
 function parseBackup(data){check(data,plain(data)&&data.app==='sysadmin-academy'&&[20,VERSION].includes(data.version)&&plain(data.values));const values={};for(const [k,v] of Object.entries(data.values)){if(keys.includes(k))values[k]=validate(k,v)}check(values,Object.keys(values).length>0);return values}
 // Validate before writing; roll back touched keys if storage fails (e.g. quota).
 function replace(storage,values,selected=keys){const before=new Map(selected.map(k=>[k,storage.getItem(PREFIX+k)]));try{for(const k of selected){if(Object.hasOwn(values,k))storage.setItem(PREFIX+k,JSON.stringify(values[k]));else storage.removeItem(PREFIX+k)}}catch(e){let rollbackFailed=false;for(const [k,v] of before){try{if(v===null)storage.removeItem(PREFIX+k);else storage.setItem(PREFIX+k,v)}catch{rollbackFailed=true}}if(rollbackFailed)throw new Error('Storage write and rollback failed; check your backup before continuing.');throw e}}
 function reset(storage){replace(storage,{},[...progress,...legacy])}
 function subnet(ip,rawPrefix){
  const s=String(rawPrefix).trim(),p=String(ip).trim().split('.');
  if(!/^\d{1,2}$/.test(s)||!int(Number(s),0,32)||p.length!==4||p.some(x=>!/^\d{1,3}$/.test(x)||!int(Number(x),0,255)))return null;
  const prefix=Number(s),n=p.reduce((a,x)=>a*256+Number(x),0)>>>0,mask=prefix===0?0:(0xffffffff<<(32-prefix))>>>0;
  const network=(n&mask)>>>0,last=(network|(~mask>>>0))>>>0,total=2**(32-prefix);
  const fmt=n=>[24,16,8,0].map(s=>(n>>>s)&255).join('.');
  return {prefix,network:fmt(network),mask:fmt(mask),broadcast:prefix>=31?null:fmt(last),first:fmt(prefix>=31?network:network+1),last:fmt(prefix>=31?last:last-1),total,usable:prefix>=31?total:total-2};
 }
 const normalizeCommand=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ').replace(/;$/,'').replace(/^sudo (?=[^-])/,'');
 function commandOutput(outputs,raw,goal){const exact=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ');for(const cmd of [raw,goal].filter(Boolean)){const norm=normalizeCommand(cmd);for(const key of [exact(cmd),norm,norm+';'])if(Object.hasOwn(outputs,key)&&outputs[key])return outputs[key]}return null}
 function ipv4Mask(mask){
  const parts=String(mask).split('.');if(parts.length!==4||parts.some(x=>!/^\d{1,3}$/.test(x)||!int(Number(x),0,255)))return null;
  const bits=parts.map(x=>Number(x).toString(2).padStart(8,'0')).join('');return /^1*0*$/.test(bits)?bits.indexOf('0')===-1?32:bits.indexOf('0'):null;
 }
 function signIn({user,device,location,app,risk,ca,registered,completed}){
  const blocked=[],pending=[],facts=[];
  if(user==='disabled')blocked.push('Account is disabled.');
  if(ca&&device!=='managed')blocked.push('Example Conditional Access policy requires a compliant device.');
  if(app==='sensitive'&&device!=='managed')blocked.push('Example sensitive-app policy blocks devices not marked compliant.');
  if(risk==='high'||location==='risky')pending.push('Risk review and any required remediation must finish before access.');
  if(ca){if(!registered)pending.push('MFA registration and verification required.');else if(!completed)pending.push('MFA challenge not yet satisfied.');else facts.push('MFA requirement satisfied in this example.')}
  else if(registered&&completed)facts.push('MFA completed; this example policy does not require it.');
  else facts.push('MFA not required by this example policy; use stronger authentication where appropriate.');
  return {state:blocked.length?'blocked':pending.length?'pending':'allowed',blocked,pending,facts};
 }
 const percent=(done,total)=>total?Math.min(100,Math.round(done/total*1000)/10):0;
 return {PREFIX,VERSION,keys,progress,preferences,validate,snapshot,parseBackup,replace,reset,subnet,ipv4Mask,normalizeCommand,commandOutput,signIn,percent};
})();
