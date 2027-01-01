// Reachability check, not proof of source accuracy. Run only on the public reference inventory.
import {readFile,writeFile} from 'node:fs/promises';
const inventory=JSON.parse(await readFile(process.env.ACADEMY_REVIEW_FILE||'/tmp/academy-review.json','utf8'));
const queue=inventory.refs.slice(),active=new Map(),results=[];
async function check(entry){
 const url=entry.url;let status=0,finalUrl='',error='';
 try{
  const parsed=new URL(url);
  if(parsed.protocol!=='https:'||parsed.username||parsed.password)throw Error('Non-public URL format');
  const response=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(18000),headers:{'User-Agent':'SysadminAcademyReferenceCheck/1.0 (public documentation reachability audit)','Accept':'text/html,application/pdf,*/*','Range':'bytes=0-4095'}});
  status=response.status;finalUrl=response.url;
  await response.body?.cancel();
 }catch(e){error=e.cause?.code||e.name+': '+e.message;}
 const category=status>=200&&status<300?'reachable':status===404||status===410?'not-found':status===401||status===403||status===429?'access-limited':status>=500?'server-error':status?'other-http':'network-error';
 const item={url,category,status,finalUrl,error,locations:entry.locations};
 results.push(item);
 console.log(JSON.stringify({url,category,status,finalUrl,error,count:entry.locations.length,examples:entry.locations.slice(0,2)}));
}
async function worker(){
 while(queue.length){
  const i=queue.findIndex(e=>(active.get(new URL(e.url).hostname)||0)<2);
  if(i<0){await new Promise(r=>setTimeout(r,150));continue;}
  const [entry]=queue.splice(i,1),host=new URL(entry.url).hostname;
  active.set(host,(active.get(host)||0)+1);
  try{await check(entry)}finally{active.set(host,active.get(host)-1)}
  await new Promise(r=>setTimeout(r,200));
 }
}
await Promise.all(Array.from({length:8},worker));
results.sort((a,b)=>a.url.localeCompare(b.url));
const counts={};for(const r of results)counts[r.category]=(counts[r.category]||0)+1;
const lessonResults=results.filter(r=>r.locations.some(x=>x.startsWith('lesson:'))),lessonCounts={};for(const r of lessonResults)lessonCounts[r.category]=(lessonCounts[r.category]||0)+1;
console.log('REFERENCE SUMMARY:',JSON.stringify({total:results.length,counts,lessonReferences:lessonResults.length,lessonCounts}));
await writeFile('/tmp/academy-reference-audit.json',JSON.stringify(results,null,2));
// Transient network denials are explicitly not treated as broken pages and do not block releases.
