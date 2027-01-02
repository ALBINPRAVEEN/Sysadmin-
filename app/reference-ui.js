'use strict';
(function(){
 const fold=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const query=s=>fold(s).replace(/^(what is|what are|what does|what do|meaning of|define|explain)\s+(a\s+|an\s+|the\s+)?/,'').replace(/\s+(mean|means|stand for|stands for)$/,'').trim();
 const categories=REFERENCE_GROUPS.map(g=>g[0]);
 function buildCatalog(legacy,lessons){
  const out=new Map();
  const put=e=>{const k=fold(e.term);if(k&&!out.has(k))out.set(k,{...e,searchKey:fold([e.term,e.definition,e.aliases,e.group].join(' '))})};
  REFERENCE_TERMS.forEach(put);
  legacy.forEach(([term,definition])=>put({term,definition,aliases:'',group:'Other fundamentals'}));
  lessons.filter(l=>l.module&&!l.practiceOnly).forEach(l=>put({term:l.title,definition:l.summary,aliases:l.module,group:'Lesson topic summaries',lessonId:l.id}));
  return Array.from(out.values()).sort((a,b)=>a.term.localeCompare(b.term,'en',{sensitivity:'base'}));
 }
 const searchable=entry=>entry.searchKey||fold([entry.term,entry.definition,entry.aliases,entry.group].join(' '));
 function search(entries,raw,group=''){const q=query(raw),words=q.split(' ').filter(Boolean);const found=entries.filter(e=>(!group||e.group===group)&&words.every(w=>searchable(e).includes(w)));if(q){const rank=e=>fold(e.term)===q?0:fold(e.term).includes(q)||fold(e.aliases).split(' ').includes(q)?1:2;found.sort((a,b)=>rank(a)-rank(b)||a.term.localeCompare(b.term))}return found}
 const wordsCatalog=REFERENCE_TERMS.map(e=>{const names=[e.term,...e.aliases.split(/[,;]/)].map(fold).filter(n=>n.length>=2);return {e,names}});
 const has=(s,term)=>(' '+s+' ').includes(' '+term+' ');
 function lessonWords(l){
  const title=fold(l.title),description=fold([l.summary,...l.concepts].join(' '));
  return wordsCatalog.map(({e,names})=>({e,score:Math.max(0,...names.map(n=>has(title,n)?100+n.length:has(description,n)?10+n.length:0))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.e.term.localeCompare(b.e.term)).slice(0,10).map(x=>x.e);
 }
 function glossaryText(entries){return '# Sysadmin Academy — glossary\n\nOriginal plain-English definitions and linked lesson-topic summaries.\n\n'+entries.map(e=>'## '+e.term+'\n'+e.group+'\n'+e.definition+(e.aliases?'\nAlso search: '+e.aliases:'')+(e.lessonId!==undefined?'\nLesson: https://sysadmin.albinpraveen.com/#lesson/'+e.lessonId:'')).join('\n\n')}
 globalThis.AcademyReference={buildCatalog,search,lessonWords,glossaryText};
 if(typeof document==='undefined')return;
 const $=id=>document.getElementById(id),list=$('glossaryList'),q=$('glossarySearch'),cat=$('glossaryCategory'),count=$('glossaryCount'),back=$('glossaryPrev'),next=$('glossaryNext'),pageSize=48;
 const entries=buildCatalog(GLOSSARY,LESSONS);let page=0,key='';
 ['Other fundamentals','Lesson topic summaries'].forEach(c=>{if(entries.some(e=>e.group===c))categories.push(c)});
 for(const c of categories)cat.append(new Option(c,c));
 function card(e,withLink){
  const el=document.createElement('div');el.className='glossary-item';
  const title=document.createElement('b');title.textContent=e.term;
  const def=document.createElement('p');def.textContent=e.definition;
  el.append(title,def);
  if(withLink){const info=document.createElement('small');info.className='muted';info.textContent=e.group+(e.aliases&&e.lessonId===undefined?' · '+e.aliases:'');el.append(info);
   if(e.lessonId!==undefined){const a=document.createElement('a');a.className='reference-lesson-link';a.href='#lesson/'+e.lessonId;a.textContent='Open related lesson';el.append(a);}}
  return el;
 }
 function render(){
  const k=q.value+'|'+cat.value+'|'+page;if(k===key)return;
  const found=search(entries,q.value,cat.value),pages=Math.max(1,Math.ceil(found.length/pageSize));page=Math.max(0,Math.min(page,pages-1));key=q.value+'|'+cat.value+'|'+page;
  const start=page*pageSize;list.replaceChildren(...found.slice(start,start+pageSize).map(e=>card(e,true)));
  if(!found.length){const p=document.createElement('p');p.textContent='No matching terms. Try a shorter word, or choose All topics.';list.append(p);}
  count.textContent=found.length?'Showing '+(start+1)+'–'+Math.min(start+pageSize,found.length)+' of '+found.length+' matching terms ('+entries.length+' total).':'No matching terms ('+entries.length+' total).';
  back.disabled=page===0;next.disabled=page+1>=pages;
 }
 const reset=()=>{page=0;key='';render()};
 q.addEventListener('input',reset);cat.addEventListener('change',reset);
 back.onclick=()=>{page--;key='';render()};next.onclick=()=>{page++;key='';render()};
 $('glossaryDownload').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([glossaryText(entries)],{type:'text/markdown;charset=utf-8'}));a.href=url;a.download='sysadmin-glossary.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 function openLesson(id){const l=lessonById(id),panel=$('lessonWords');if(!l)return;const terms=lessonWords(l);panel.hidden=!terms.length;panel.open=false;$('lessonWordList').replaceChildren(...terms.map(e=>card(e,false)))}
 globalThis.AcademyReferenceUI={renderGlossary:render,openLesson,entries};
 render();
 if(!document.querySelector('.shell').hidden)openLesson(state.lesson);
})();
