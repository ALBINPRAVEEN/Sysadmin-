'use strict';
(function(){
 const bullet=items=>items.map(x=>'- '+x).join('\n');
 const notes=l=>['# '+l.title,l.summary,'## Key concepts',bullet(l.concepts),'## Workflow',bullet(l.steps.map(s=>s.label+': '+s.detail)),'## Command practice (simulation)',bullet(l.lab.goal.map((g,i)=>g+(l.lab.teach?.[i]?' — '+l.lab.teach[i]:''))),l.enterprise?'## Optional project\n'+l.enterprise.task+'\n'+bullet(l.enterprise.accept):'',l.source?'## Reference\n'+l.source:''].filter(Boolean).join('\n\n');
 const packNotes=p=>['# '+p.title,p.description,'## Terms',bullet(p.terms.map(x=>x.join(': '))),'## Commands and context',bullet(p.commands.map(x=>x.join(' — '))),...p.ids.map(id=>notes(lessonById(id)))].join('\n\n');
 const courseNotes=c=>['# '+c.code+' '+c.title,'Core revision and optional practice drills.',...c.ids.map(id=>notes(lessonById(id)))].join('\n\n');
 const modes={simple:'Explain the key concepts in beginner-friendly language.',workflow:'Explain the sequence of steps and why they matter.',practice:'Suggest a safe fictional practice scenario and questions without answers.'};
 const prompt=(l,mode)=>'You are a study tutor. '+(modes[mode]||modes.simple)+' Use this lesson as your source. Do not reveal quiz answers, invent commands or claim that fictional evidence is live. Clearly mark uncertainty. Do not ask for private data. Keep under 300 words.\n\n'+[l.title,l.summary,bullet(l.concepts),bullet(l.steps.map(s=>s.label+': '+s.detail))].join('\n').slice(0,10000);
 globalThis.AcademyStudy={notes,packNotes,courseNotes,prompt};
 if(typeof document==='undefined')return;
 const $=id=>document.getElementById(id),lessonPanel=$('studyToolsLesson'),status=$('studyStatus'),result=$('studyResult'),ai=$('studyAI');
 const opts={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
 let id=null,serial=0,controller=null,session=null;
 function cancel(){serial++;controller?.abort();controller=null;try{session?.destroy()}catch{}session=null;ai.disabled=true;result.textContent='';status.textContent='';}
 function openLesson(next){window.AcademyReferenceUI?.openLesson(next);cancel();id=next;lessonPanel.open=false;const project=$('enterpriseProject'),l=lessonById(id);project.hidden=!l?.enterprise;project.open=false;if(l?.enterprise){$('enterpriseScenario').textContent=l.enterprise.scenario;$('enterpriseTask').textContent=l.enterprise.task;$('enterpriseCriteria').replaceChildren(...l.enterprise.accept.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));}}
 async function available(){const token=serial;ai.disabled=true;try{const m=globalThis.LanguageModel;if(!m||typeof m.availability!=='function'||typeof m.create!=='function')throw Error();const a=await m.availability(opts);if(token!==serial||!lessonPanel.open)return;if(['available','downloadable','downloading'].includes(a)){ai.disabled=false;status.textContent=a==='available'?'On-device model available.':'Your browser may need to download its local model first.';return;}}catch{}if(token===serial&&lessonPanel.open)status.textContent='Local AI unavailable on this device. Use the offline guide or copy a prompt.';}
 function download(name,body){const url=URL.createObjectURL(new Blob([body],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const option=(value,text)=>new Option(text,value);
 $('revisionCourse').append(...COURSES.map(c=>option(c.code,c.code+' — '+c.title)));
 $('revisionPack').append(...ENTERPRISE_PACKS.map(p=>option(p.key,p.title)));
 $('downloadCourse').onclick=()=>{const c=COURSES.find(c=>c.code===$('revisionCourse').value);if(c)download(c.code+'-revision.md',courseNotes(c))};
 $('downloadPack').onclick=()=>{const p=ENTERPRISE_PACKS.find(p=>p.key===$('revisionPack').value);if(p)download(p.key+'-cheat-sheet.md',packNotes(p))};
 $('studyDownload').onclick=()=>{const l=lessonById(id);if(l)download('lesson-'+id+'-revision.md',notes(l))};
 $('studyGuide').onclick=()=>{const l=lessonById(id);if(!l)return;cancel();result.textContent='Offline study guide (not AI)\n\n'+( $('studyMode').value==='workflow'?bullet(l.steps.map(s=>s.label+': '+s.detail)):$('studyMode').value==='practice'?(l.enterprise?.task||'Explain the workflow in your own words, then practise the lesson commands in the browser simulation.') :l.summary+'\n\n'+bullet(l.concepts));available()};
 $('studyCopy').onclick=async()=>{try{await navigator.clipboard.writeText(prompt(lessonById(id),$('studyMode').value));status.textContent='Copied. Pasting into another service is your choice; its privacy policy applies.'}catch{result.textContent=prompt(lessonById(id),$('studyMode').value);status.textContent='Select and copy the displayed prompt manually.'}};
 ai.onclick=async()=>{const l=lessonById(id);if(!l)return;cancel();const token=serial,abort=new AbortController();controller=abort;status.textContent='Preparing local model…';let local=null;try{local=await globalThis.LanguageModel.create({...opts,signal:abort.signal});if(token!==serial)return;session=local;const answer=await local.prompt(prompt(l,$('studyMode').value),{signal:abort.signal});if(token!==serial)return;result.textContent='AI-generated explanation — verify against the lesson and official reference.\n\n'+String(answer);status.textContent='Local explanation complete.';}catch{if(token===serial)status.textContent='Local model could not complete the request. The offline guide remains available.';}finally{try{local?.destroy()}catch{}if(token===serial){session=null;controller=null;ai.disabled=false;}}};
 $('studyMode').onchange=()=>{cancel();available()};
 $('studyCancel').onclick=()=>{cancel();status.textContent='Cancelled.';available()};
 lessonPanel.addEventListener('toggle',()=>{if(lessonPanel.open)available();else cancel()});
 globalThis.AcademyStudyUI={openLesson,close:()=>{cancel();lessonPanel.open=false;}};
 if(!document.querySelector('.shell').hidden)openLesson(state.lesson);
})();
