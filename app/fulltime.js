'use strict';
(() => {
 const E=programEscape, section=document.querySelector('#fullTimeSection');
 let selected=Math.min(140,Math.max(1,Number(store.get('fulltimeWeekV2',1))||1));
 let checked=new Set(store.get('fulltimeEvidenceV2',[])), interviewDone=new Set(store.get('interviewPractice',[]));
 const schedule=document.querySelector('#fullTimeWeek'),term=document.querySelector('#fullTimeTerm'),detail=document.querySelector('#fullTimeDetail');
 const progress=()=>document.querySelector('#fullTimeProgress').textContent=checked.size+'/140 weekly evidence checklists self-reported · '+FULLTIME_WEEKS.filter(w=>w.ids.length&&w.ids.every(id=>state.done.has(id))).length+' reading groups completed';
 const total=programBudget(),totalText='≈'+Math.round(total.lo/60)+'–'+Math.round(total.hi/60)+'h';
 document.querySelector('#totalStudyTime').innerHTML='<div class="week-time">'+[['Animated lessons',KIND_COUNTS.animated],['Evidence cards',KIND_COUNTS.cards],['Practice drills',KIND_COUNTS.drills],['Item time',durationLabel(readingMinutes(LESSONS.map(l=>l.id)))],['Guided total',totalText],['Pace','varies by week']].map(([t,h])=>'<div><span>'+E(t)+'</span><strong>'+E(h)+'</strong></div>').join('')+'</div><p class="muted">140 weeks; weekly load varies (light reading weeks to heavy project weeks) — each week shows its own item time plus guided lab. The guided total adds weekly labs and projects to the item time. Studying full-time (35h a week) the same work takes roughly '+Math.ceil(total.lo/(35*60))+'–'+Math.ceil(total.hi/(35*60))+' weeks. These are beginner estimates, not a promise — slower is normal.</p>';
 term.innerHTML=SEMESTERS.map((s,i)=>'<option value="'+(i+1)+'">Level '+(i+1)+' · '+E(s.name)+' · '+FULLTIME_WEEKS.filter(w=>w.term===i+1).length+' weeks</option>').join('');
 function options(){const w=FULLTIME_WEEKS[selected-1];term.value=w.term;schedule.innerHTML=FULLTIME_WEEKS.filter(x=>x.term===w.term).map(x=>'<option value="'+x.week+'">Week '+x.week+' — '+E(x.title)+'</option>').join('');schedule.value=selected}
 function render(){options();const w=FULLTIME_WEEKS[selected-1],c=courseOf(w.course),budget=weeklyBudget(w),references=[...new Set([...w.ids.map(id=>lessonById(id).source),...HANDS_ON.filter(l=>l[0]===w.course).map(l=>l[3])].filter(Boolean))];detail.innerHTML='<div class="course-detail-head"><div><p class="eyebrow">WEEK '+w.week+' OF 140 · '+E(w.course)+'</p><h3>'+E(w.title)+'</h3><p>'+E(c.title)+'</p></div><span class="week-hours">'+durationLabel(budget.item)+' items + '+durationLabel(budget.lo)+'–'+durationLabel(budget.hi)+' practical work = '+durationLabel(budget.totalLo)+'–'+durationLabel(budget.totalHi)+' total</span></div>'+
 '<div class="week-work"><div><h4>Applied lab / project</h4><p>'+E(w.lab)+'</p></div><div><h4>Evidence to submit to your own portfolio</h4><p>'+E(w.evidence)+'</p></div></div>'+
 '<h4>Suggested weekly timetable</h4><div class="week-time">'+[['Study the items',durationLabel(budget.item)],['Lab, project, notes and review',durationLabel(budget.lo)+'–'+durationLabel(budget.hi)],['Total study time',durationLabel(budget.totalLo)+'–'+durationLabel(budget.totalHi)]].map(([t,h])=>'<div><span>'+E(t)+'</span><strong>'+h+'</strong></div>').join('')+'</div>'+
 '<h4>Assigned Academy reading ('+w.ids.length+' · '+durationLabel(readingMinutes(w.ids))+')</h4><p class="muted">Read in the listed order and complete the checks. Supplement with the linked official references and lab exercises. Topic briefs may require additional research beyond the assigned reading.</p>'+
 (w.ids.length?'<div class="week-reading">'+w.ids.map(id=>'<button type="button" class="chip-btn" data-week-lesson="'+id+'">'+(state.done.has(id)?'✓ ':'')+E(lessonById(id).title)+' · '+lessonById(id).mins+' min</button>').join('')+'</div>':'<p class="muted">Practical focus week — revisit earlier relevant lessons, vendor documentation and your project evidence.</p>')+
 (references.length?'<details class="week-refs"><summary>Official technical references and related lab guides</summary><ul>'+references.map(url=>'<li><a target="_blank" rel="noopener noreferrer" href="'+E(url)+'">'+E(url)+'</a></li>').join('')+'</ul></details>':'')+
 '<div class="course-actions"><button type="button" class="chip-btn" id="weekCourse">Course outline & assessment</button><button type="button" class="chip-btn" id="weekLabs">View related lab guides</button><button type="button" class="chip-btn" id="weekMedia">Video and walkthroughs</button>'+(w.final?'<span class="muted">End-of-course checkpoint: complete the course assignment and assessment before progressing.</span>':'')+'</div>'+
 '<label class="capstone-task"><input id="weekEvidence" type="checkbox" '+(checked.has(w.week)?'checked':'')+'><span>I have completed the practical work, checked the acceptance evidence and recorded limitations. <small>Self-reported; not instructor graded.</small></span></label>'+
 '<div class="feedback-actions"><button type="button" class="chip-btn" id="weekPrev" '+(selected===1?'disabled':'')+'>← Previous week</button><button type="button" class="play-btn" id="weekNext" '+(selected===140?'disabled':'')+'>Next week →</button></div>';
 detail.querySelectorAll('[data-week-lesson]').forEach(b=>b.onclick=()=>goto(+b.dataset.weekLesson));
 if(w.week>=139){const a=document.createElement('a');a.href='#interviewSection';a.textContent='Open practical interview bank (filter by topic)';a.className='chip-btn';a.addEventListener('click',e=>{e.preventDefault();navigateToSection(document.querySelector('#interviewSection'),{block:'start'})});detail.querySelector('.course-actions').append(a)}
 detail.querySelector('#weekCourse').onclick=()=>{programTerm=c.term;selectedCourse=c.code;activeAssessment=null;store.set('programTerm',programTerm);store.set('selectedCourse',selectedCourse);renderProgram();navigateToSection(document.querySelector('#programSection'),{block:'start'})};
 detail.querySelector('#weekLabs').onclick=()=>{handsOnCourse=c.code;renderHandsOn();navigateToSection(document.querySelector('#handsOnSection'),{block:'start'})};
 detail.querySelector('#weekMedia').onclick=()=>navigateToSection(document.querySelector('#mediaSection'),{block:'start'});
 detail.querySelector('#weekEvidence').onchange=e=>{e.target.checked?checked.add(w.week):checked.delete(w.week);store.set('fulltimeEvidenceV2',[...checked]);progress()};
 for(const [id,delta] of [['weekPrev',-1],['weekNext',1]])detail.querySelector('#'+id).onclick=()=>{selected+=delta;store.set('fulltimeWeekV2',selected);render();navigateToSection(section,{block:'start'})};
 progress();
 }
 term.onchange=()=>{selected=FULLTIME_WEEKS.find(w=>w.term===+term.value).week;store.set('fulltimeWeekV2',selected);render()};
 schedule.onchange=()=>{selected=+schedule.value;store.set('fulltimeWeekV2',selected);render()};
 document.querySelector('#fullTimeStart').onclick=()=>{selected=FULLTIME_WEEKS.find(w=>!checked.has(w.week))?.week||140;store.set('fulltimeWeekV2',selected);render();navigateToSection(section,{block:'start'})};
 const bank=document.querySelector('#interviewBank');
 const interviewScores=store.get('interviewScores',{});
 function interviewRender(){const filter=document.querySelector('#interviewFilter');const topic=filter?filter.value:'all';
  document.querySelector('#interviewProgress').textContent=interviewDone.size+'/'+INTERVIEW_CASES.length+' curated cases answered on my own (self-reported)';
  bank.innerHTML=INTERVIEW_CASES.map(([t,q,a,p],i)=>({t,q,a,p,i})).filter(x=>topic==='all'||x.t===topic).map(({t,q,a,p,i})=>'<details class="interview-case"><summary><strong>Curated · '+E(t)+'</strong> · '+E(q)+' · 15–30 min</summary><p><b>Practical task:</b> '+E(p)+'</p><p class="muted">Say your answer out loud first. Then reveal and score honestly — only “On my own” counts as practised.</p><details><summary>Reveal answer and reasoning</summary><p>'+E(a)+'</p></details><div class="feedback-actions">'+[['not','Not yet'],['hints','With hints'],['own','On my own']].map(([v,label])=>'<button type="button" class="chip-btn" data-interview-score="'+i+':'+v+'" aria-pressed="'+(interviewScores[i]===v)+'">'+label+'</button>').join('')+'</div></details>').join('');
  bank.querySelectorAll('[data-interview-score]').forEach(b=>b.onclick=()=>{const [i,v]=b.dataset.interviewScore.split(':');interviewScores[i]=v;store.set('interviewScores',interviewScores);if(v==='own')interviewDone.add(+i);else interviewDone.delete(+i);store.set('interviewPractice',[...interviewDone]);interviewRender()})}
 const interviewFilter=document.querySelector('#interviewFilter');
 if(interviewFilter){interviewFilter.innerHTML='<option value="all">All topics</option>'+[...new Set(INTERVIEW_CASES.map(c=>c[0]))].map(t=>'<option>'+E(t)+'</option>').join('');interviewFilter.onchange=interviewRender}

 /* Generated practice variations: lazily built per page from curated
    topic banks (see courses/fulltime/interview-bank.js). Only the
    20 questions on the current page are generated/rendered. */
 const genBank=document.querySelector('#interviewGenBank');
 if(genBank&&typeof INTERVIEW_BANK_ROLES!=='undefined'){
  const roleSel=document.querySelector('#interviewRole'),diffSel=document.querySelector('#interviewDifficulty'),searchBox=document.querySelector('#interviewSearch'),genCount=document.querySelector('#interviewGenCount'),genPage=document.querySelector('#interviewGenPage'),genPrev=document.querySelector('#interviewGenPrev'),genNext=document.querySelector('#interviewGenNext');
  const PAGE=20;let genPageNo=0;
  roleSel.innerHTML='<option value="all">All roles ('+(INTERVIEW_BANK_ROLES.length*interviewBankCount(INTERVIEW_BANK_ROLES[0])).toLocaleString()+')</option>'+INTERVIEW_BANK_ROLES.map((r,i)=>'<option value="'+i+'">'+E(r.name)+' ('+interviewBankCount(r).toLocaleString()+')</option>').join('');
  function genMatches(){const role=roleSel.value,diff=diffSel.value,q=searchBox.value.trim().toLowerCase(),out=[];
   INTERVIEW_BANK_ROLES.forEach((r,ri)=>{if(role!=='all'&&+role!==ri)return;
    r.topics.forEach((topic,ti)=>{const hay=(r.name+' '+topic[0]+' '+topic[1]+' '+topic[2]).toLowerCase();
     INTERVIEW_FRAMES.forEach((frame,fi)=>{if(diff!=='all'&&frame[0]!==diff)return;if(q&&!hay.includes(q)&&!frame[0].toLowerCase().includes(q))return;out.push([ri,ti,fi])})})});
   return out}
  function genRender(){const matches=genMatches(),pages=Math.max(1,Math.ceil(matches.length/PAGE));
   genPageNo=Math.min(genPageNo,pages-1);
   const slice=matches.slice(genPageNo*PAGE,genPageNo*PAGE+PAGE);
   genCount.textContent=matches.length.toLocaleString()+' matching generated practice variations · '+interviewBankCount(INTERVIEW_BANK_ROLES[0]).toLocaleString()+' per role · generated on demand, 20 per page';
   genBank.innerHTML=slice.length?slice.map(([ri,ti,fi])=>{const item=interviewBankQuestion(ri,ti,fi);
    return '<details class="interview-case"><summary><strong>'+E(item.role)+'</strong> · '+E(item.difficulty)+' · '+E(item.topic)+'<br>'+E(item.question)+'</summary><p class="muted">Say your answer out loud first, then reveal and compare with the suggested reasoning.</p><details><summary>Reveal answer and reasoning</summary><p>'+E(item.answer)+'</p></details></details>'}).join('')
    :'<p class="muted">No generated questions match that search. Try a shorter keyword or clear the filters.</p>';
   genPage.textContent='Page '+(genPageNo+1)+' of '+pages.toLocaleString();
   genPrev.disabled=genPageNo===0;genNext.disabled=genPageNo>=pages-1}
  const genReset=()=>{genPageNo=0;genRender()};
  roleSel.onchange=genReset;diffSel.onchange=genReset;searchBox.oninput=genReset;
  genPrev.onclick=()=>{if(genPageNo>0){genPageNo--;genRender()}};
  genNext.onclick=()=>{genPageNo++;genRender()};
  genRender();
 }
 render();interviewRender();
 const previousRender=renderHome;
 renderHome=function(){previousRender();render()};
})();

