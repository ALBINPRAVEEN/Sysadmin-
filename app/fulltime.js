'use strict';
(() => {
 const E=programEscape, section=document.querySelector('#fullTimeSection');
 let selected=Math.min(140,Math.max(1,Number(store.get('fulltimeWeek',1))||1));
 let checked=new Set(store.get('fulltimeEvidence',[])), interviewDone=new Set(store.get('interviewPractice',[]));
 const schedule=document.querySelector('#fullTimeWeek'),term=document.querySelector('#fullTimeTerm'),detail=document.querySelector('#fullTimeDetail');
 const progress=()=>document.querySelector('#fullTimeProgress').textContent=checked.size+'/140 weekly evidence checklists self-reported · '+FULLTIME_WEEKS.filter(w=>w.ids.length&&w.ids.every(id=>state.done.has(id))).length+' reading groups completed';
 term.innerHTML=SEMESTERS.map((s,i)=>'<option value="'+(i+1)+'">Level '+(i+1)+' · '+E(s.name)+'</option>').join('');
 function options(){const w=FULLTIME_WEEKS[selected-1];term.value=w.term;schedule.innerHTML=FULLTIME_WEEKS.filter(x=>x.term===w.term).map(x=>'<option value="'+x.week+'">Week '+x.week+' — '+E(x.title)+'</option>').join('');schedule.value=selected}
 function render(){options();const w=FULLTIME_WEEKS[selected-1],c=courseOf(w.course),references=[...new Set([...w.ids.map(id=>lessonById(id).source),...HANDS_ON.filter(l=>l[0]===w.course).map(l=>l[3])].filter(Boolean))];detail.innerHTML='<div class="course-detail-head"><div><p class="eyebrow">WEEK '+w.week+' OF 140 · '+E(w.course)+'</p><h3>'+E(w.title)+'</h3><p>'+E(c.title)+'</p></div><span class="week-hours">35 hours planned</span></div>'+
 '<div class="week-work"><div><h4>Applied lab / project</h4><p>'+E(w.lab)+'</p></div><div><h4>Evidence to submit to your own portfolio</h4><p>'+E(w.evidence)+'</p></div></div>'+
 '<h4>Suggested weekly timetable</h4><div class="week-time">'+[['Study and research',6],['Hands-on lab',16],['Project and documentation',7],['Troubleshooting and review',4],['Knowledge checks',2]].map(([t,h])=>'<div><span>'+E(t)+'</span><strong>'+h+'h</strong></div>').join('')+'</div>'+
 '<h4>Assigned Academy reading ('+w.ids.length+')</h4><p class="muted">Read in the listed order and complete the checks. Supplement with the linked official references and lab exercises. Topic briefs may require additional research beyond the assigned reading.</p>'+
 (w.ids.length?'<div class="week-reading">'+w.ids.map(id=>'<button type="button" class="chip-btn" data-week-lesson="'+id+'">'+(state.done.has(id)?'✓ ':'')+E(lessonById(id).title)+'</button>').join('')+'</div>':'<p class="muted">Practical focus week — revisit earlier relevant lessons, vendor documentation and your project evidence.</p>')+
 (references.length?'<details class="week-refs"><summary>Official technical references and related lab guides</summary><ul>'+references.map(url=>'<li><a target="_blank" rel="noopener noreferrer" href="'+E(url)+'">'+E(url)+'</a></li>').join('')+'</ul></details>':'')+
 '<div class="course-actions"><button type="button" class="chip-btn" id="weekCourse">Course outline & assessment</button><button type="button" class="chip-btn" id="weekLabs">View related lab guides</button><button type="button" class="chip-btn" id="weekMedia">Video and walkthroughs</button>'+(w.final?'<span class="muted">End-of-course checkpoint: complete the course assignment and assessment before progressing.</span>':'')+'</div>'+
 '<label class="capstone-task"><input id="weekEvidence" type="checkbox" '+(checked.has(w.week)?'checked':'')+'><span>I have completed the practical work, checked the acceptance evidence and recorded limitations. <small>Self-reported; not instructor graded.</small></span></label>'+
 '<div class="feedback-actions"><button type="button" class="chip-btn" id="weekPrev" '+(selected===1?'disabled':'')+'>← Previous week</button><button type="button" class="play-btn" id="weekNext" '+(selected===140?'disabled':'')+'>Next week →</button></div>';
 detail.querySelectorAll('[data-week-lesson]').forEach(b=>b.onclick=()=>goto(+b.dataset.weekLesson));
 if(w.week>=139){const a=document.createElement('a');a.href='#interviewSection';a.textContent='Open practical interview bank';a.className='chip-btn';a.addEventListener('click',e=>{e.preventDefault();document.querySelector('#interviewSection').scrollIntoView({block:'start'})});detail.querySelector('.course-actions').append(a)}
 detail.querySelector('#weekCourse').onclick=()=>{programTerm=c.term;selectedCourse=c.code;activeAssessment=null;store.set('programTerm',programTerm);store.set('selectedCourse',selectedCourse);renderProgram();document.querySelector('#programSection').scrollIntoView({block:'start'})};
 detail.querySelector('#weekLabs').onclick=()=>{handsOnCourse=c.code;renderHandsOn();document.querySelector('#handsOnSection').scrollIntoView({block:'start'})};
 detail.querySelector('#weekMedia').onclick=()=>document.querySelector('#mediaSection').scrollIntoView({block:'start'});
 detail.querySelector('#weekEvidence').onchange=e=>{e.target.checked?checked.add(w.week):checked.delete(w.week);store.set('fulltimeEvidence',[...checked]);progress()};
 for(const [id,delta] of [['weekPrev',-1],['weekNext',1]])detail.querySelector('#'+id).onclick=()=>{selected+=delta;store.set('fulltimeWeek',selected);render();section.scrollIntoView({block:'start'})};
 progress();
 }
 term.onchange=()=>{selected=FULLTIME_WEEKS.find(w=>w.term===+term.value).week;store.set('fulltimeWeek',selected);render()};
 schedule.onchange=()=>{selected=+schedule.value;store.set('fulltimeWeek',selected);render()};
 document.querySelector('#fullTimeStart').onclick=()=>{selected=FULLTIME_WEEKS.find(w=>!checked.has(w.week))?.week||140;store.set('fulltimeWeek',selected);render();section.scrollIntoView({block:'start'})};
 const bank=document.querySelector('#interviewBank');
 function interviewRender(){document.querySelector('#interviewProgress').textContent=interviewDone.size+'/'+INTERVIEW_CASES.length+' cases practised (self-reported)';bank.innerHTML=INTERVIEW_CASES.map(([topic,q,a,p],i)=>'<details class="interview-case"><summary><strong>'+E(topic)+'</strong> · '+E(q)+'</summary><p><b>Practical task:</b> '+E(p)+'</p><details><summary>Reveal answer and reasoning</summary><p>'+E(a)+'</p></details><label class="capstone-task"><input data-interview="'+i+'" type="checkbox" '+(interviewDone.has(i)?'checked':'')+'><span>I can explain the answer and demonstrate the practical task.</span></label></details>').join('');bank.querySelectorAll('[data-interview]').forEach(b=>b.onchange=()=>{b.checked?interviewDone.add(+b.dataset.interview):interviewDone.delete(+b.dataset.interview);store.set('interviewPractice',[...interviewDone]);document.querySelector('#interviewProgress').textContent=interviewDone.size+'/'+INTERVIEW_CASES.length+' cases practised (self-reported)'})}
 render();interviewRender();
 const previousRender=renderHome;
 renderHome=function(){previousRender();render()};
})();
