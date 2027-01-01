'use strict';
let programTerm=Number(store.get('programTerm',1));
if(!Number.isInteger(programTerm)||programTerm<1||programTerm>SEMESTERS.length)programTerm=1;
let selectedCourse=store.get('selectedCourse','SA101'),activeAssessment=null;
let assessmentRecords=store.get('courseAssessment',{}),capstoneChecks=new Set(store.get('capstoneChecks',[]));
const courseOf=id=>COURSES.find(c=>c.code===id);
const doneCount=ids=>ids.filter(id=>state.done.has(id)).length;
const checkedCount=ids=>ids.filter(id=>state.quizDone.has(id)).length;
const programEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function courseGrade(c){const g=assessmentRecords[c.code];return g?g.correct+'/'+g.total+' · '+Math.round(100*g.correct/g.total)+'%':''}
function passed(c){const g=assessmentRecords[c.code];return !!g&&g.correct*100>=80*g.total;}
function renderProgram(){
 const E=programEscape;const checked=COURSES.filter(passed).length;
 $('#programOverview').textContent=COURSES.length+' courses · '+SEMESTERS.length+' levels · '+checked+'/21 graded course assessments passed · '+capstoneChecks.size+'/'+CAPSTONE_TASKS.length+' capstone deliverables checked';
 $('#termNav').innerHTML=SEMESTERS.map((t,i)=>'<button class="term-tab '+(programTerm===i+1?'on':'')+'" type="button" data-term="'+(i+1)+'" aria-pressed="'+(programTerm===i+1)+'"><strong>Level '+(i+1)+'</strong><span>'+E(t.name)+'</span></button>').join('');
 $('#termNav').querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>{programTerm=+b.dataset.term;selectedCourse=COURSES.find(c=>c.term===programTerm).code;store.set('programTerm',programTerm);store.set('selectedCourse',selectedCourse);activeAssessment=null;renderProgram()});
 const term=SEMESTERS[programTerm-1];$('#termHeading').textContent='Level '+programTerm+' · '+term.name;$('#termSummary').textContent=term.summary+' · 20 weeks / 700 planned hours.';
 const current=COURSES.filter(c=>c.term===programTerm);
 if(!current.some(c=>c.code===selectedCourse))selectedCourse=current[0].code;
 $('#courseGrid').innerHTML=current.map(c=>{const total=c.ids.length,done=doneCount(c.ids);return '<button class="course-card '+(c.code===selectedCourse?'on':'')+'" data-course="'+c.code+'" aria-pressed="'+(c.code===selectedCourse)+'"><span class="course-code">'+c.code+'</span><strong>'+E(c.title)+'</strong><small>'+E(c.summary)+'</small><span class="course-meta">'+done+' / '+total+' completed · '+coursePlanHours(c.code)+'h planned · '+(c.code==='SA701'?capstoneChecks.size+'/'+CAPSTONE_TASKS.length+' deliverables checked':passed(c)?'Assessment passed':'Assessment '+(courseGrade(c)||'not taken'))+'</span><span class="bar"><i style="width:'+100*done/total+'%"></i></span></button>'}).join('');
 $('#courseGrid').querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{selectedCourse=b.dataset.course;store.set('selectedCourse',selectedCourse);activeAssessment=null;renderProgram()});
 renderCourse(courseOf(selectedCourse));
}
function renderCourse(c){
 const E=programEscape,units=courseUnits(c),done=doneCount(c.ids),checked=checkedCount(c.ids),minutes=c.ids.reduce((sum,id)=>sum+lessonById(id).mins,0);
 const prereqs=c.prereqs.map(code=>{const p=courseOf(code);return '<button class="link-btn" data-open-course="'+code+'">'+E(p.code+' '+p.title)+(passed(p)?' ✓':'')+'</button>'}).join(' · ')||'No prerequisite courses.';
 const completed=done===c.ids.length;
 $('#courseDetail').innerHTML='<div class="course-detail-head"><div><p class="eyebrow">'+E(c.code)+' · COURSE OUTLINE</p><h3>'+E(c.title)+'</h3><p>'+E(c.summary)+'</p></div><button class="play-btn" id="courseContinue">'+(completed?'Review course':'Continue course')+' →</button></div>'+
 '<div class="course-facts"><div><strong>'+c.ids.length+'</strong><span>Lessons</span></div><div><strong>'+Math.round(minutes/60*10)/10+'h</strong><span>Academy lesson time</span></div><div><strong>'+coursePlanHours(c.code)+'h</strong><span>Full-time plan · '+courseWeeks(c.code).length+' weeks</span></div><div><strong>'+checked+'/'+c.ids.length+'</strong><span>Knowledge checks</span></div><div><strong>'+E(courseGrade(c)||'Not taken')+'</strong><span>Assessment</span></div></div>'+
 '<p class="muted">Full-time hours include course readings, independent labs, projects, review and assessment; lesson time is part of that total, not additional. Course assessment: '+E(courseAssessmentTime(c))+'.</p>'+'<p class="course-prereq"><b>Recommended prerequisites:</b> '+prereqs+'</p>'+
 '<div class="course-syllabus"><section><h4>Learning outcomes</h4><ul>'+c.outcomes.map(o=>'<li>'+E(o)+'</li>').join('')+'</ul></section><section><h4>Suggested study sequence</h4><ol><li>Study the core or specialist concepts.</li><li>Work through applied cases and check your reasoning.</li><li>Complete the course project using a fictional or disposable environment.</li><li>Take the course assessment and review mistakes.</li></ol></section></div>'+
 '<h4>Course units</h4><div class="unit-list">'+units.map((u,i)=>{const n=doneCount(u.ids);return '<div class="unit-row"><div><strong>Unit '+(i+1)+' · '+E(u.name)+'</strong><small>'+n+'/'+u.ids.length+' complete · '+u.ids.reduce((t,id)=>t+lessonById(id).mins,0)+' min</small></div><button class="chip-btn" data-unit="'+i+'">'+(n===u.ids.length?'Review':'Study')+' →</button></div>'}).join('')+'</div>'+
 '<div class="course-assignment"><h4>Applied assignment</h4><p class="muted">Suggested time: 7h in the final course week (larger projects span multiple weeks).</p><p>'+E(c.project)+'</p><p class="muted">Self-assess: technical correctness, evidence, safety/rollback, clear documentation. Use fictional data and isolated systems.</p></div>'+
 '<div class="course-actions"><button class="chip-btn" id="courseMedia">Video and walkthroughs</button><button class="chip-btn" id="courseHandsOn">Hands-on exercises</button><button class="chip-btn" id="courseLabGuides">Real lab setup guides</button><button class="chip-btn" id="courseBrowse">Browse all course lessons</button><button class="play-btn" id="courseExamStart">'+(c.code==='SA701'?'Open capstone checklist':courseGrade(c)?'Retake course assessment':'Take course assessment')+'</button></div>'+
 '<p class="muted">Knowledge assessment: 80% to pass. Results stay on this device. This is independent self-study, not accredited college credit.</p>';
 $('#courseContinue').onclick=()=>goto(c.ids.find(id=>!state.done.has(id))??c.ids[0]);
 $('#courseDetail').querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{const u=units[+b.dataset.unit];goto(u.ids.find(id=>!state.done.has(id))??u.ids[0])});
 $('#courseDetail').querySelectorAll('[data-open-course]').forEach(b=>b.onclick=()=>{const p=courseOf(b.dataset.openCourse);programTerm=p.term;selectedCourse=p.code;store.set('programTerm',programTerm);store.set('selectedCourse',selectedCourse);activeAssessment=null;renderProgram()});
 $('#courseMedia').onclick=()=>$('#mediaSection').scrollIntoView({block:'start'});
 $('#courseHandsOn').onclick=()=>{handsOnCourse=c.code;renderHandsOn();$('#handsOnSection').scrollIntoView({block:'start'})};
 $('#courseLabGuides').onclick=()=>{const index=['SA102','SA201','SA301'].includes(c.code)?3:c.code==='SA502'?4:c.code==='SA601'?1:c.code==='SA603'?2:5;const guide=$$('#cloudGuides details')[index];if(guide){guide.open=true;guide.scrollIntoView({block:'start'})}else $('#cloudSetup').scrollIntoView({block:'start'})};
 $('#courseBrowse').onclick=()=>{$('#courseFilter').value=c.code;$('#catalogFilter').value='all';$('#moduleFilter').value='all';$('#catalogLevel').value='all';$('#catalogSearch').value='';refreshCatalog();$('#catalogSection').scrollIntoView({block:'start'})};
 $('#courseExamStart').onclick=()=>c.code==='SA701'?renderCapstone():beginAssessment(c);
 if(activeAssessment&&activeAssessment.code===c.code)renderAssessment();else{$('#assessmentPanel').hidden=true;$('#assessmentPanel').innerHTML=''}
}
function shuffled(a){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function beginAssessment(c){
 const nonPractice=shuffled(c.ids.filter(id=>!lessonById(id).practiceOnly));
 const practical=shuffled(c.ids.filter(id=>lessonById(id).practiceOnly));
 const picked=shuffled([...nonPractice.slice(0,Math.min(6,nonPractice.length)),...practical.slice(0,Math.min(6,practical.length))]);
 for(const id of shuffled(c.ids))if(picked.length<Math.min(12,c.ids.length)&&!picked.includes(id))picked.push(id);
 const questions=shuffled(picked).map(id=>{let l=lessonById(id);return {id,question:l.quiz.q,options:shuffled(l.quiz.opts.map((o,i)=>({text:o,right:i===l.quiz.a}))),explanation:l.quiz.why};});
 activeAssessment={code:c.code,questions,answers:Array(questions.length).fill(-1),submitted:false};renderAssessment();$('#assessmentPanel').scrollIntoView({block:'start'});
}
function renderAssessment(){
 const E=programEscape,p=$('#assessmentPanel'),a=activeAssessment,c=courseOf(a.code);p.hidden=false;
 const score=a.submitted?a.questions.filter((q,i)=>q.options[a.answers[i]]?.right).length:0;
 p.innerHTML='<div class="course-detail-head"><div><h3>'+E(c.title)+' · Assessment</h3><p>'+a.questions.length+' questions · '+E(courseAssessmentTime(c))+' suggested · Choose one answer per question. Results shown on submission.</p></div><button class="chip-btn" id="assessmentClose">Close</button></div>'+
 (a.submitted?'<p class="assessment-result '+(score*100>=80*a.questions.length?'pass':'')+'" role="status"><strong>'+Math.round(score/a.questions.length*100)+'%</strong> · '+score+'/'+a.questions.length+' correct · '+(score*100>=80*a.questions.length?'Passed':'Review and retake')+'</p>':'<p class="muted" id="assessmentStatus" role="status">0 answered</p>')+
 a.questions.map((q,i)=>'<fieldset class="exam-question"><legend>'+String(i+1)+'. '+E(q.question)+'</legend>'+q.options.map((o,j)=>'<label class="exam-option '+(a.submitted&&o.right?'correct':'')+'"><input type="radio" name="exam-'+i+'" value="'+j+'" '+(a.answers[i]===j?'checked':'')+(a.submitted?' disabled':'')+'><span>'+E(o.text)+'</span></label>').join('')+(a.submitted?'<p class="exam-feedback">'+(q.options[a.answers[i]]?.right?'Correct. ':'Review: ')+E(q.explanation)+' <button class="link-btn" data-review="'+q.id+'">Review lesson</button></p>':'')+'</fieldset>').join('')+
 (a.submitted?'<button class="play-btn" id="assessmentRetake">New attempt</button>':'<button class="play-btn" id="assessmentSubmit">Submit assessment</button>');
 $('#assessmentClose').onclick=()=>{activeAssessment=null;p.hidden=true;p.innerHTML=''};
 if(a.submitted){$('#assessmentRetake').onclick=()=>beginAssessment(c);p.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>goto(+b.dataset.review));return;}
 const update=()=>{$('#assessmentStatus').textContent=a.answers.filter(x=>x>=0).length+'/'+a.questions.length+' answered';$('#assessmentSubmit').disabled=a.answers.some(x=>x<0)};
 p.querySelectorAll('input[type=radio]').forEach(input=>input.onchange=()=>{a.answers[+input.name.split('-')[1]]=+input.value;update()});update();
 $('#assessmentSubmit').onclick=()=>{if(a.answers.some(x=>x<0))return;a.submitted=true;const correct=a.questions.filter((q,i)=>q.options[a.answers[i]]?.right).length;const prior=assessmentRecords[c.code];if(!prior||correct/a.questions.length>=prior.correct/prior.total)assessmentRecords[c.code]={correct,total:a.questions.length};store.set('courseAssessment',assessmentRecords);renderProgram();$('#assessmentPanel').scrollIntoView({block:'start'})};
}
function renderCapstone(){
 const E=programEscape,p=$('#assessmentPanel');p.hidden=false;
 p.innerHTML='<div class="course-detail-head"><div><h3>Enterprise capstone deliverables</h3><p>20 weeks · 700 planned hours across capstone activities. Work through the portfolio checklist. These are self-reported deliverables, not automatically graded projects.</p></div><button class="chip-btn" id="capstoneClose">Close</button></div><p id="capstoneProgress"></p>'+CAPSTONE_TASKS.map(([name,detail],i)=>'<label class="capstone-task"><input type="checkbox" data-capstone="'+i+'" '+(capstoneChecks.has(i)?'checked':'')+'><span><strong>'+E(name)+'</strong><small>'+E(detail)+'</small></span></label>').join('')+'<div class="course-assignment"><h4>Project rubric (self-review)</h4><ul><li>40% technical correctness and architecture</li><li>25% testing and evidence</li><li>20% security, recovery and operational safeguards</li><li>15% documentation and communication</li></ul><p class="muted">Do not treat checklist completion as instructor-verified skill or a credential.</p></div>';
 const update=()=>$('#capstoneProgress').textContent=capstoneChecks.size+'/'+CAPSTONE_TASKS.length+' deliverables checked';
 p.querySelectorAll('[data-capstone]').forEach(b=>b.onchange=()=>{const i=+b.dataset.capstone;b.checked?capstoneChecks.add(i):capstoneChecks.delete(i);store.set('capstoneChecks',[...capstoneChecks]);update()});
 $('#capstoneClose').onclick=()=>{p.hidden=true;p.innerHTML=''};update();p.scrollIntoView({block:'start'});
}
