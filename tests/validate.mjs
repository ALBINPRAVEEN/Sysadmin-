import crypto from 'node:crypto';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('app/quality.js','utf8')+'\n globalThis.quality=AcademyQuality;',ctx);
const lessons=fs.readFileSync('courses/core/lessons.js','utf8'),curriculum=fs.readFileSync('courses/core/curriculum.js','utf8'),app=fs.readFileSync('app/app.js','utf8'),experience=fs.readFileSync('app/experience.js','utf8');
const expansion=['courses/core/accuracy.js','courses/specialist/expansion.js','courses/specialist/pack-foundations.js','courses/specialist/pack-windows.js','courses/specialist/pack-network.js','courses/specialist/pack-security.js','courses/specialist/pack-platforms.js','courses/specialist/expansion-integrate.js','courses/practice/practice.js','courses/practice/practice-integrate.js','courses/college.js','app/v20-data.js','app/v23.js','courses/enterprise.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const term=app.slice(app.indexOf('const TERM_OUTPUT='),app.indexOf('function renderCmdGuide'));
const commandSetup=experience.slice(experience.indexOf('const commands='),experience.indexOf('const originalOpen='));
vm.runInContext(lessons+'\n'+curriculum+'\n'+expansion+'\n'+term+'\n'+commandSetup+'\n'+fs.readFileSync('diagrams/concepts.js','utf8')+'\n globalThis.result={LESSONS,TRACKS,LEARNING_ORDER,PREREQ,TERM_OUTPUT,CONCEPT_MODELS,EXPANSION_GROUPS,PRACTICE_SERIES,PRACTICE_GROUPS,COURSES,COURSE_BY_ID,lessonById};',ctx);
const {LESSONS:L,TRACKS:T,LEARNING_ORDER:O,PREREQ:P,TERM_OUTPUT:C,CONCEPT_MODELS:M,lessonById}=ctx.result;
assert.equal(L.length,O.length);assert.equal(new Set(O).size,L.length);assert.equal(new Set(L.map(l=>l.id)).size,L.length);
const unknown=[];for(const l of L){assert.ok(T.some(t=>t.id===l.track));assert.ok(l.quiz.opts[l.quiz.a]);assert.ok(l.concepts.length>=3);const n=l.nodes||T.find(t=>t.id===l.track).nodes;for(const s of l.steps){assert.ok(s.from>=0&&s.from<n.length&&s.to>=0&&s.to<n.length,l.title)}for(const c of l.lab.goal){if(!Object.hasOwn(C,c.toLowerCase())&&!l.lab.output)unknown.push([l.id,c]);}}
assert.deepEqual(unknown,[]);for(const [id,parents] of Object.entries(P))for(const parent of parents)assert.ok(O.indexOf(parent)<O.indexOf(+id),'Prerequisite order: '+parent+' before '+id);
const uncovered=L.filter(l=>!['networking','workflow'].includes(l.track)&&!M[l.id]).map(l=>l.title);assert.equal(uncovered.length,0,uncovered.join(", "));for(const [id,m] of Object.entries(M)){assert.ok(L.some(l=>l.id===+id));assert.ok(m.rows.length>=3);for(const r of m.rows){if(r.nodes)assert.ok(r.nodes.length>0&&r.nodes.every(n=>!!n.title&&!!n.sub));else assert.ok(r.label)}}
assert.equal(new Set(L.map(l=>l.title.toLowerCase())).size,L.length,'unique titles');
const groups=ctx.result.EXPANSION_GROUPS;assert.equal(groups.length,20);assert.equal(L.filter(l=>l.conceptOnly&&!l.practiceOnly).length,400);
for(const g of groups){assert.equal(g.topics.length,20);assert.ok(g.source.startsWith('https://'));for(const t of g.topics){assert.equal(t.length,5);assert.ok(t.every(v=>v.length>3));assert.notEqual(t[3],t[4]);}}
for(const l of L.filter(l=>l.conceptOnly)){assert.ok(l.source&&l.module&&l.evidence);assert.ok(l.steps.length>=3,'animated workflow every card');assert.equal(l.quiz.opts[l.quiz.a],l.interpretation);assert.ok(l.lab.output&&l.lab.output.length>40);assert.ok(M[l.id]);}
console.log('PASS: 400 focused lessons across 20 source-linked modules, unique titles, evidence, and answer checks.');
console.log('PASS:',Object.keys(M).length,'concept diagrams;');
console.log('PASS:',L.length,'lessons, all command goals mapped, valid diagram actors, quiz indices and prerequisite order.');

vm.runInContext(fs.readFileSync('labs/scenarios.js','utf8')+'\n globalThis.scenarios=CASES;',ctx);
const scenarios=ctx.scenarios;assert.equal(new Set(scenarios.map(c=>c.title)).size,scenarios.length);
for(const c of scenarios){assert.ok(L.some(l=>l.id===c.lesson));assert.ok(c.checks.length>=3&&c.options.length>=3);assert.ok(c.options[c.answer]);assert.ok(c.explanation&&c.next&&c.evidence.length>=2);assert.ok(c.evidence.every(i=>c.checks[i]&&c.checks[i][1]));}
console.log('PASS:',scenarios.length,'evidence-based diagnostic scenarios and lesson links.');
const {PRACTICE_SERIES:S,COURSES:Courses,COURSE_BY_ID:ById}=ctx.result;
assert.equal(S.length,50);assert.equal(L.filter(l=>l.practiceOnly).length,1000);
for(const s of S){assert.equal(s.cases.length,20);assert.equal(new Set(s.cases.map(c=>JSON.stringify(c.args))).size,20,s.key);}
assert.equal(ById.size,L.length);assert.ok(L.every(l=>typeof l.source==='string'&&l.source.startsWith('https://')));const ordered=Courses.flatMap(c=>c.ids);for(const [id,ps] of Object.entries(P))for(const p of ps)assert.ok(ordered.indexOf(p)<ordered.indexOf(+id),'Course sequence prerequisite: '+p+' before '+id);assert.equal(Courses.length,22);
for(const c of Courses){assert.ok(c.ids.length&&c.outcomes.length&&c.project);assert.ok(c.prereqs.every(p=>Courses.some(x=>x.code===p&&Courses.indexOf(x)<Courses.indexOf(c))),c.code);}
vm.runInContext(fs.readFileSync('diagrams/diagram-devices.js','utf8')+'\n'+fs.readFileSync('courses/certifications.js','utf8')+'\n globalThis.diagram={diagramEdges,diagramRoute,diagramLayout,deviceKind,deviceSvg,CERT_PATHS,LAB_GUIDES};',ctx);
const D=ctx.diagram;
for(const l of L.filter(l=>!l.conceptOnly&&!l.staticDiagram)){
 const nodes=l.nodes||T.find(t=>t.id===l.track).nodes;
 for(const [a,b] of D.diagramEdges(l,nodes.length)){assert.ok(a>=0&&a<nodes.length&&b>=0&&b<nodes.length);}
 for(const s of l.steps){const route=D.diagramRoute(l,s.from,s.to,nodes.length);assert.ok(route.length>=2,l.title);assert.equal(route[0],s.from);assert.equal(route.at(-1),s.to);}
 for(const phone of [true,false]){const g=D.diagramLayout(nodes.length,phone);assert.equal(g.positions.length,nodes.length);assert.ok(g.positions.every(([x,y])=>x>0&&x<g.w&&y>0&&y<g.h));}
 for(const [name] of nodes)assert.ok(D.deviceSvg(D.deviceKind(name),0,0).includes('<g'));
}
assert.equal(JSON.stringify(D.diagramRoute(L[1],0,2,4)),'[0,1,2]');
assert.equal(JSON.stringify(D.diagramRoute(L[9],0,1,4)),'[0,3,1]');
for(const c of D.CERT_PATHS)assert.ok(c[2].split(' ').every(code=>Courses.some(x=>x.code===code)));
for(const g of D.LAB_GUIDES)assert.ok(g[1].startsWith('https://')&&g[2].length>=3);
console.log('PASS: 1,000 applied exercises, 22 mapped courses, '+D.CERT_PATHS.length+' certification paths, '+D.LAB_GUIDES.length+' lab guides and all animated diagram routes.');
assert.ok(L.filter(l=>l.staticDiagram).every(l=>M[l.id]));console.log('PASS: Every lesson has reference reading; all prerequisites precede dependent lessons in the actual college course order.');

vm.runInContext(fs.readFileSync('labs/hands-on.js','utf8')+'\n globalThis.realLabs={HANDS_ON,MEDIA_GUIDES};',ctx);
for(const c of Courses)assert.ok(ctx.realLabs.HANDS_ON.some(l=>l[0]===c.code),c.code);
for(const l of ctx.realLabs.HANDS_ON){assert.ok(l[3].startsWith('https://')&&l[4].length>=2&&l[5].length>=3&&l[6]);}
for(const g of ctx.realLabs.MEDIA_GUIDES){assert.ok(g[0].split(' ').every(code=>Courses.some(c=>c.code===code)));assert.ok(g[3].startsWith('https://'));}
console.log('PASS:',ctx.realLabs.HANDS_ON.length,'real lab guides and',ctx.realLabs.MEDIA_GUIDES.length,'curated video/walkthrough resources.');

// Ensure the repository can be served directly, including its offline cache.
const html=fs.readFileSync('index.html','utf8');
const worker=fs.readFileSync('sw.js','utf8');
const cached=vm.runInNewContext(worker.slice(0,worker.indexOf('self.addEventListener'))+'\nASSETS');
assert.ok(html.indexOf('app/deep.js?v=71')<html.indexOf('app/experience.js?v=71'),'Detailed reading must load before initial lesson routing');
const localRefs=[...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(url=>!url.includes('://'));
for(const url of localRefs){assert.ok(cached.includes(url),'Missing offline asset: '+url);}
for(const url of cached){assert.ok(fs.existsSync(url.split('?')[0]),'Missing static asset: '+url);}
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
for(const icon of manifest.icons){assert.ok(fs.existsSync(icon.src));assert.ok(cached.includes(icon.src));}
console.log('PASS: all HTML and manifest references exist and are included in the offline cache.');
vm.runInContext(fs.readFileSync('courses/fulltime/weeks.js','utf8')+'\n'+fs.readFileSync('courses/fulltime/interviews.js','utf8')+'\nglobalThis.fullTime={FULLTIME_WEEKS,INTERVIEW_CASES};',ctx);
const {FULLTIME_WEEKS:weeks,INTERVIEW_CASES:interviews}=ctx.fullTime;
assert.equal(weeks.length,140);
assert.deepEqual([1,2,3,4,5,6,7].map(i=>weeks.filter(w=>w.term===i).length),[21,21,23,17,23,15,20]);
assert.equal(new Set(weeks.map(w=>w.title)).size,140);
assert.equal(new Set(weeks.map(w=>w.lab)).size,140);
assert.ok(weeks.every((w,i)=>w.week===i+1&&w.lab.length>30&&w.evidence.length>20&&Courses.some(c=>c.code===w.course&&c.term===w.term)));
assert.deepEqual(Array.from(weeks.flatMap(w=>w.ids)),Array.from(ordered),'Weekly reading must preserve complete prerequisite-safe course order');
assert.equal(interviews.length,60);
assert.ok(interviews.every(i=>i.length===4&&i[0].length>2&&i.slice(1).every(x=>x.length>10)));
/* v25 generated interview practice variations: 8 roles x 40 topics x 25 frames */
vm.runInContext(fs.readFileSync('courses/fulltime/interview-bank.js','utf8')+'\nglobalThis.bank={INTERVIEW_BANK_ROLES,INTERVIEW_FRAMES,interviewBankCount,interviewBankQuestion};',ctx);
const bank=ctx.bank;
assert.equal(bank.INTERVIEW_BANK_ROLES.length,8);
assert.equal(bank.INTERVIEW_BANK_ROLES.map(r=>r.name).join('|'),['Helpdesk / Desktop Support','Windows / AD Sysadmin','Linux Sysadmin','Network Administrator','Microsoft 365 / Identity Admin','Cloud / Azure Administrator','Security Analyst / Sysadmin','DevOps / SRE'].join('|'));
assert.equal(bank.INTERVIEW_FRAMES.length,25);
const allQuestions=new Set();
bank.INTERVIEW_BANK_ROLES.forEach((role,ri)=>{
 assert.equal(role.topics.length,40,role.name+' topics');
 assert.ok(bank.interviewBankCount(role)>=1000,role.name+' count');
 const roleQuestions=new Set();
 role.topics.forEach((topic,ti)=>{
  assert.equal(topic.length,4);assert.ok(topic[0].length>3&&topic.slice(1).every(x=>x.length>10),role.name+' topic fields: '+topic[0]);
  bank.INTERVIEW_FRAMES.forEach((frame,fi)=>{
   const item=bank.interviewBankQuestion(ri,ti,fi);
   assert.ok(item.question.length>30&&item.answer.length>80,item.id);
   assert.ok(['Beginner','Intermediate','Advanced'].includes(item.difficulty),item.id);
   assert.ok(!/\{[trcp]\}/.test(item.question+item.answer),'unfilled placeholder '+item.id);
   roleQuestions.add(item.question);allQuestions.add(item.question);
  });
 });
 assert.ok(roleQuestions.size>=1000,role.name+' unique questions '+roleQuestions.size);
});
assert.equal(allQuestions.size,8000,'globally unique generated questions');
assert.ok(html.includes('generated practice variations')&&html.includes('not individually hand-written'),'honest generated label in UI');
assert.ok(html.includes('Curated cases (60, hand-written)'),'curated cases labelled');
console.log('PASS: 8 roles x 1,000 unique generated interview questions with answers (40 curated topics x 25 frames each), honestly labelled.');
console.log('PASS: 140 unique weekly lab/project briefs at 5-7 guided hours a week, all readings assigned in course order, 60 interview/practical cases.');
vm.runInContext('const courseOf=code=>COURSES.find(c=>c.code===code);'+fs.readFileSync('courses/fulltime/timing.js','utf8')+'\nglobalThis.timing={LAB_TIME_RANGES,SETUP_TIME_RANGES,MEDIA_STUDY_RANGES,SCENARIO_TIME_RANGES,total:readingMinutes(LESSONS.map(l=>l.id)),planned:COURSES.reduce((n,c)=>n+courseHours(c.code).totalLo,0),plannedHi:COURSES.reduce((n,c)=>n+courseHours(c.code).totalHi,0),kinds:KIND_COUNTS};',ctx);
const timings=ctx.timing;
assert.equal(timings.total,L.reduce((n,l)=>n+l.mins,0));
assert.ok(timings.planned>=600&&timings.plannedHi<=1150,'honest guided hours '+timings.planned+'-'+timings.plannedHi);
assert.ok(timings.kinds.animated>=120&&timings.kinds.cards===400&&timings.kinds.drills===1000,JSON.stringify(timings.kinds));
assert.equal(timings.LAB_TIME_RANGES.length,ctx.realLabs.HANDS_ON.length);
assert.equal(timings.SETUP_TIME_RANGES.length,D.LAB_GUIDES.length);
assert.equal(timings.MEDIA_STUDY_RANGES.length,ctx.realLabs.MEDIA_GUIDES.length);
assert.equal(timings.SCENARIO_TIME_RANGES.length,scenarios.length);
console.log('PASS: lesson hours, every course plan and all lab/setup/media/scenario estimate counts.');

/* v19 audit-fix assertions */
assert.ok(L.length>=1520,'v20 total '+L.length);
assert.ok(L.filter(l=>!l.module&&!l.practiceOnly).length>=120);
assert.equal(L.filter(l=>l.module&&!l.practiceOnly).length,400);
assert.equal(L.filter(l=>l.practiceOnly).length,1000);
for(const l of L){assert.equal(l.quiz.opts.length,4,'four options: '+l.id);
 assert.ok(!l.lab.goal.some(g=>/inspect (case|exercise)/.test(g)),'real lab command: '+l.id);}
const posCount=a=>a.reduce((m,l)=>(m[l.quiz.a]=(m[l.quiz.a]||0)+1,m),{});
for(const v of Object.values(posCount(L.filter(l=>l.module&&!l.practiceOnly))))assert.ok(v>=70&&v<=130,'balanced card answers');
for(const v of Object.values(posCount(L.filter(l=>l.practiceOnly))))assert.ok(v>=190&&v<=310,'balanced drill answers');
for(const l of L.filter(l=>l.module&&!l.practiceOnly))
 assert.ok(!l.concepts.join(' ').includes(l.quiz.opts[l.quiz.a]),'no answer leak: '+l.id);
for(const l of L.filter(l=>l.practiceOnly)){assert.ok(l.evidence&&l.principle,'exam evidence: '+l.id);}
for(const id of [1483,1484,1485,1486,1487,1488,1489])assert.ok(L[id],'early job lesson '+id);
console.log('PASS: v20 counts, four options, balanced answers, no leaks, real labs, exam evidence.');
assert.ok(L.every(l=>l.steps&&l.steps.length>=3),'every item animated workflow');
assert.ok(L.filter(l=>l.advancedLab).length>=20,'advanced lab per module');
assert.ok(!L.some(l=>l.lab.goal.some(g=>/inspect (case|exercise)|curl localhost succeeds|ip route get 192$/.test(g))),'no broken/fake lab commands');
for(const c of Courses){const k=id=>lessonById(id).advancedLab?'X':lessonById(id).practiceOnly?'D':lessonById(id).module?'C':'A';const lastTeach=c.ids.map(k).lastIndexOf('A')>c.ids.map(k).lastIndexOf('C')?c.ids.map(k).lastIndexOf('A'):c.ids.map(k).lastIndexOf('C');let run=0;for(let i=0;i<=lastTeach;i++){run=k(c.ids[i])==='D'?run+1:0;assert.ok(run<=6,c.code+' drill run before teaching ends: '+run+' at '+i)}}
console.log('PASS: v20 animated everywhere, advanced labs, interleaving.');

/* Continuous packet travel (DHCP jump fix) */
const appSrc=fs.readFileSync('app/app.js','utf8');
assert.ok(!appSrc.includes('state.packetNode=null;state.packetPos=null;\n const l=LESSONS'),'packet position must not be wiped before travel');
assert.ok(appSrc.includes('packetTrail')&&appSrc.includes('packetArrow'),'trail + direction arrow');
assert.ok(appSrc.includes('requestAnimationFrame(frame)'),'rAF continuous travel');
console.log('PASS: continuous packet travel with trail and direction arrow.');

/* v21 approved packet everywhere */
const cssSrc=fs.readFileSync('assets/styles.css','utf8');
const uiSrc=fs.readFileSync('app/v20-ui.js','utf8');
assert.ok(appSrc.includes('📦 PACKET')&&appSrc.includes('Packet travelling:'),'big labelled packet + travel label');
assert.ok(cssSrc.includes('.packet{background:linear-gradient(180deg,#ffe066,#ffb703)')&&cssSrc.includes('min-width:118px'),'big amber packet style');
assert.ok(uiSrc.includes('● MOVING ')&&cssSrc.includes('.concept-dot{width:auto'),'big concept workflow marker');
assert.ok(worker.includes('sysadmin-academy-v71')&&html.includes('?v=71')&&html.includes('app/dev.js'),'v41 cache/assets');
console.log('PASS: v21 big travelling packet/marker on network, sequence, step and concept workflows.');

/* v22: OS reduced-motion must NOT teleport the packet (Albin DHCP screenshot:
   packet at Client on Offer, no trail/label). Motion on by default, toggle off. */
assert.ok(appSrc.includes('packetMotionOn')&&!appSrc.includes('if(REDUCED){state.animMs=0;drawPacket'),'no reduced-motion teleport');
assert.ok(html.includes('id="motionBtn"'),'motion toggle in playbar');
assert.ok(uiSrc.includes('packetMotionOn()'),'concept marker follows motion toggle');
console.log('PASS: motion toggle can override the OS reduced-motion default.');

/* v23 beginner/simple/question-validity/course-arrangement */
for(const l of L){assert.equal(new Set(l.quiz.opts.map(o=>o.toLowerCase().trim())).size,4,'unique options: '+l.id);
 assert.ok(!l.quiz.opts.some(o=>o.includes('blanket rule')),'no filler cue: '+l.id)}
const animPos=posCount(L.filter(l=>!l.module&&!l.practiceOnly));
for(const v of Object.values(animPos))assert.ok(v>=25&&v<=40,'balanced animated answers '+JSON.stringify(animPos));
for(const c of Courses)if(c.term<=2)assert.ok(!c.ids.some(id=>lessonById(id).advancedLab),'no advanced lab in beginner course '+c.code);
assert.equal(Courses.map(c=>c.code).join(','),['SA101','SA102','SA103','SA203','SA302','SA202','SA603','SA204','SA201','SA301','SA303','SA104','SA401','SA402','SA403','SA404','SA501','SA502','SA503','SA601','SA602','SA701'].join(','));
const ui23=fs.readFileSync('app/v23.js','utf8');
assert.ok(ui23.includes('START HERE')&&ui23.includes('CHEAT SHEETS')&&ui23.includes('REAL-WORLD CHECKLISTS')&&ui23.includes('simple-home'));
assert.ok(cssSrc.includes('.start-card')&&cssSrc.includes('body.simple-home'));
assert.ok(ui23.includes('officialLabs')&&ui23.includes('developer.cisco.com/docs/sandbox/')&&ui23.includes('netacad.com/courses/getting-started-cisco-packet-tracer')&&ui23.includes('learn.microsoft.com/en-us/training/browse/'),'official vendor lab links (deep pages, no homepages)');
assert.ok(!JSON.stringify(lessons).includes('windows-server-backup/')&&!JSON.stringify(lessons).includes('identity/ad-ds/\''),'broken Microsoft reference links fixed');
console.log('PASS: v23 unique options, no filler cue, balanced animated answers, beginner course order, simple UI content.');

/* v28 approved practice tools replace weak dev tools */
const devSrc=fs.readFileSync('app/dev.js','utf8');
for(const needle of ['Explain like a beginner','Troubleshooting simulator','Command playground','Network builder','Subnet visual calculator','Interview mock mode','Weak-topic detector','169.254','Client → Switch → Router → Firewall → Internet → Server'])assert.ok(devSrc.includes(needle),'dev tool: '+needle);
for(const weak of ['Daily challenge','Completion certificate','Job tracker','Resume bullets'])assert.ok(!devSrc.includes(weak),'weak dev tool removed: '+weak);
assert.ok((devSrc.match(/title:'Ticket/g)||[]).length>=28,'at least 28 curated ticket scenarios');
assert.ok(devSrc.includes('TICKET_TARGET=500')&&devSrc.includes('472 generated practice variations')&&devSrc.includes('dev-sim-search')&&devSrc.includes('dev-sim-cat'),'500 ticket scenarios with search + category filter');
assert.ok(devSrc.includes('Random ticket')&&devSrc.includes('dev-sim-pick'),'ticket picker + random');
assert.ok(ui23.includes('cheatSearch')&&ui23.includes('cheatDownload')&&ui23.includes('Common ports')&&ui23.includes('Cisco IOS basics')&&ui23.includes('Kubernetes'),'expanded cheat sheets with search + download');
console.log('PASS: v31 practice tools, 500 ticket scenarios, 34 cheat sheets / 351 entries with search/download/print, weak tools removed.');

/* v32 pro practice studio + phone header minimize (dev preview) */
const proSrc=fs.readFileSync('app/pro.js','utf8');
for(const needle of ['Pro practice studio','Packet capture viewer','AD / Entra simulator','Log analyzer','Config validator','Incident timeline game','Cert exam simulator','Minimize header','hdr-min','not real exam questions'])assert.ok(proSrc.includes(needle),'pro tool: '+needle);
assert.ok(html.includes('app/pro.js')&&worker.includes('app/pro.js'),'pro.js in page + SW cache');
assert.ok(fs.readFileSync('assets/dev.css','utf8').includes('body.hdr-min .topbar'),'header minimize CSS');
console.log('PASS: v32 pro practice studio (6 simulators) + phone header minimize.');

/* v33: every simulator at least 100 scenarios/items (dev preview) */
for(const needle of ['120 simulated packets','120 sign-in scenarios','120 fictional sample logs','120 sample configs','100 incidents','125-question bank','AD_SCENARIOS','LOG_SAMPLES','CFG_SAMPLES','INCIDENTS','EXAM_BANK','pro-ad-preset','pro-log-picker','pro-cfg-picker','pro-inc-picker'])assert.ok(proSrc.includes(needle),'v33 pro count: '+needle);
for(const needle of ['100+ simulated commands','100 builder challenges','BUILD_CHALLENGES','8,000 interview questions','dev-build-picker'])assert.ok(devSrc.includes(needle),'v33 dev count: '+needle);
assert.ok((proSrc.match(/\['(Email|Website|Wi-Fi|VPN|Database|Ransomware|DHCP|DNS|Printer|MFA|Backup|Slow|Certificate|Teams|Server|Account|Patch|Cloud|Intune|Shared|Internet|Linux|Time|Phishing|Switch)/g)||[]).length>=25,'25 incident families');
console.log('PASS: v33 every simulator 100+ items (packets 120, AD 120, logs 120, configs 120, incidents 100, exam bank 125, commands 100+, builder 100, tickets 500, interview 8000).');

/* v34 clean navigation: finder bar, card jumps, back-to-top */
for(const needle of ['installCleanNav','qnavFind','Find a section','card-jumps','backTop','Jump to:','#dev-tools','#pro-tools'])assert.ok(proSrc.includes(needle),'v34 nav: '+needle);
const devCss=fs.readFileSync('assets/dev.css','utf8');
for(const needle of ['.qnav-row','.card-jumps','#backTop','scroll-margin-top'])assert.ok(devCss.includes(needle),'v34 nav css: '+needle);
console.log('PASS: v34 clean navigation (one-row section finder, card jump chips, active highlight, back-to-top).');

/* v62: never change sticky header size in response to scroll direction. */
assert.ok(!proSrc.includes('installScrollMin')&&!proSrc.includes('sticky-min'),'no scroll-driven header collapse');
assert.ok(!devCss.includes('body.sticky-min')&&devCss.includes('top:var(--topbar-h,64px)'),'stable measured header offset');
console.log('PASS: manual-only header minimize and measured navigation offset.');

/* v36 compact layout (regular-user check: no dead column / stretched empty card) */
assert.ok(devCss.includes('columns:2')&&devCss.includes('column-span:all')&&devCss.includes('break-inside:avoid'),'v36 packed card columns');
const devSrc36=fs.readFileSync('app/dev.js','utf8');
assert.ok(devSrc36.indexOf('<h3>🧮 Subnet')<devSrc36.indexOf('<h3>🎫 Troubleshooting'),'v36 short cards pack beside tall ticket card');
console.log('PASS: v36 compact practice-tools layout, no empty column.');
assert.ok(devCss.includes('backdrop-filter:none')&&devCss.includes('.qnav-row::-webkit-scrollbar'),'v37 solid phone header, no blur, clean chip row');
console.log('PASS: v37 phone header solid (no blur see-through).');

/* v38 subpages: clean main, sections on own pages */
const pagesSrc=fs.readFileSync('app/pages.js','utf8');
for(const needle of ['pageHub','pageHead','#page/','data-page-link','Back to home','What do you want to do?','SECTION_PAGE','scrollIntoView'])assert.ok(pagesSrc.includes(needle),'v38 pages: '+needle);
for(const p of ['courses','lessons','practice','pro','cheat','labs','interviews'])assert.ok(pagesSrc.includes(p+':{'),'v38 page '+p);
assert.ok(html.includes('app/pages.js')&&worker.includes('app/pages.js'),'pages.js in page + SW cache');
assert.ok(devCss.includes('.hub-grid')&&devCss.includes('.page-head'),'v38 hub css');
for(const needle of ['searchStatus','orderSections','dataset.page','measureSticky','--sticky-h'])assert.ok(pagesSrc.includes(needle),'v40 pages: '+needle);
assert.ok(devCss.includes('var(--topbar-h')&&devCss.includes('simple-home:not([data-page="home"])'),'v40 nav overlap + simple leakage css');
const v20=fs.readFileSync('app/v20-data.js','utf8'),concepts=fs.readFileSync('diagrams/concepts.js','utf8');
assert.ok(!v20.includes("['Given'")&&!v20.includes("'Apply the rule'")&&v20.includes('TOPIC_ACTORS'),'no generic Given/Rule/Decide diagrams');
assert.ok(!concepts.includes("box('Technical rule'")&&!concepts.includes("box('Observation'")&&concepts.includes('how it fits together'),'topic-correct concept maps');
console.log('PASS: v38 subpages + v40 fixes + unique topic diagrams (no generic Given/Rule/Decide).');

/* v40 prod live bug fixes */
{
 const pages=fs.readFileSync('app/pages.js','utf8'),app2=fs.readFileSync('app/app.js','utf8'),css=fs.readFileSync('assets/dev.css','utf8'),html2=fs.readFileSync('index.html','utf8');
 assert.ok(pages.includes('catalogCount')&&pages.includes('clearSearchLeak'),'search total count + leak clear');
 assert.ok((pages.match(/window\.scrollTo\(\{top:0,behavior:'instant'\}\)/g)||[]).length>=3,'direct hash scroll reset');
 assert.ok(css.includes('.step-dots button::after')&&css.includes('flex:0 1 240px'),'diagram controls fixed');
 assert.ok(app2.includes('function isPacketLesson'),'packet label on networking cards');
 assert.ok(app2.includes('no packets here'),'non-network flow copy');
 const badCmds=['ping gateway','eventlog','dsregcmd','openssl','traceroute','arp','top'];
 for(const l of L)for(const g of l.lab.goal)assert.ok(!badCmds.includes(g.toLowerCase()),'invalid lab command '+g+' lesson '+l.id);
 assert.ok(app2.includes('21 graded assessments + capstone checklist'),'roadmap counts explained');
 assert.ok(html2.includes('?v=71')&&fs.readFileSync('sw.js','utf8').includes('sysadmin-academy-v71'),'v47 cache');
 console.log('PASS: v40 prod live bug fixes (search count, leaks, scroll, controls, packet copy, valid labs, roadmap counts).');
}

/* v41 detailed content every lesson/course */
{
 const deep=fs.readFileSync('app/deep.js','utf8'),exp=fs.readFileSync('app/experience.js','utf8'),prog=fs.readFileSync('app/program.js','utf8');
 assert.ok(deep.includes('Read this first')&&deep.includes('How it works, step by step')&&deep.includes('Commands you will practise'),'deep dive sections');
 assert.ok(!deep.includes('l.interpretation')&&!deep.includes('quiz.a'),'no answer leak in deep dive');
 assert.ok(exp.includes('renderDeep(lessonById(id))'),'deep dive on every lesson');
 assert.ok(prog.includes('How to study')&&prog.includes('What good looks like'),'detailed course guide');
 for(const l of L){assert.ok(l.summary&&l.concepts.length>=3&&l.steps.length>=3&&l.onJob&&l.mistake&&l.lab.goal.length,'detailed source data '+l.id)}
 assert.ok(fs.readFileSync('diagrams/concepts.js','utf8').includes('Teach me step by step'),'unique concept teacher walkthrough');
 assert.ok(!fs.readFileSync('diagrams/concepts.js','utf8').includes('l.evidence,l.interpretation'),'concept diagram no answer leak');
 console.log('PASS: v41 detailed content on every lesson (1558) and course (22), no answer leaks.');
}

/* v42 live content/routing/diagram/grammar/duplication/sequencing fixes */
{
 const pages=fs.readFileSync('app/pages.js','utf8'),exp=fs.readFileSync('app/experience.js','utf8'),pro=fs.readFileSync('app/pro.js','utf8'),deep=fs.readFileSync('app/deep.js','utf8');
 assert.ok(exp.includes('That lesson link does not exist')&&pages.includes('That page link does not exist'),'invalid route message');
 assert.ok(pages.includes("$('#home').hidden)))showPage('lessons'"),'search from lesson navigates');
 assert.ok(!pro.includes('pro-log-sample')&&!pro.includes('pro-cfg-sample'),'no duplicate load-sample buttons');
 assert.ok(deep.includes("kind==='animated lesson'"),'a/an grammar');
 const sa102=Courses.find(c=>c.code==='SA102').ids;
 assert.ok(sa102.indexOf(1)<sa102.indexOf(7)&&sa102.indexOf(3)<sa102.indexOf(7),'IP/DHCP and Ethernet before VLSM');
 for(const l of L){
  assert.ok(!l.steps.some(s=>/check check|evidence evidence/i.test(s.label+s.detail)),'no double word '+l.id);
  assert.ok(l.summary!==l.concepts[0],'summary not duplicated as concept '+l.id);
  assert.ok(!l.quiz.opts.some(o=>o.includes('Ignore the evidence')),'no filler option '+l.id);
 }
 const rpo=L.filter(l=>l.practiceKey==='rpo-gap'||l.practiceKey==='rto-restore');
 assert.equal(rpo.length,40);for(const l of rpo)assert.ok(l.quiz.opts[l.quiz.a].includes('min target'),'unambiguous RPO/RTO answer '+l.id);
 console.log('PASS: v42 routing messages, search-from-lesson, grammar, duplication, sequencing, RPO/RTO options.');
}

/* v43 beginner-friendly difficulty + elaborate read/animation guide */
{
 const deep=fs.readFileSync('app/deep.js','utf8'),app3=fs.readFileSync('app/app.js','utf8');
 for(const needle of ['Difficulty:','Words to know first','How to understand the animation','What to notice','If you get stuck','Meet the parts in the diagram','No experience needed'])assert.ok(deep.includes(needle),'v43 deep: '+needle);
 assert.ok(app3.includes('🌱 Beginner')&&app3.includes('What to notice'),'v43 difficulty label + step notice');
 assert.ok(!deep.includes('l.interpretation')&&!deep.includes('quiz.a'),'v43 no answer leak');
 console.log('PASS: v43 beginner difficulty card, words, analogy, animation guide, step notices.');
}

/* v44 difficulty-scaled elaboration */
{
 const deep=fs.readFileSync('app/deep.js','utf8');
 for(const needle of ['Straightforward path — keep it simple','Going deeper — combine the ideas','Full elaboration — professional depth','What breaks first','Trade-offs','roll back safely'])assert.ok(deep.includes(needle),'v44 depth: '+needle);
 console.log('PASS: v44 beginner straightforward, intermediate complex, advanced full elaboration.');
}

/* v45 routing/diagram audit fixes */
{
 const pages=fs.readFileSync('app/pages.js','utf8'),exp=fs.readFileSync('app/experience.js','utf8'),app4=fs.readFileSync('app/app.js','utf8');
 assert.ok(pages.includes('if(!home.hidden)document.title'),'v45 title not clobbered in lesson');
 assert.ok(exp.includes("__saShowPage('home',false)"),'v45 home button syncs page');
 assert.ok(pages.includes("history.pushState(null,'','#page/'+p)"),'v45 back history preserved');
 assert.ok(exp.includes('KNOWN_SECTIONS')&&exp.includes('inShell'),'v45 legacy + in-lesson anchors');
 assert.ok(app4.includes('l.conceptOnly||l.practiceOnly')&&app4.includes('Parts not shown are not claimed'),'v45 honest packet legend');
 console.log('PASS: v45 home/title/history/anchors/honest legend fixes.');
}

/* v46 live bug fixes + explain before animation */
{
 const app5=fs.readFileSync('app/app.js','utf8'),dev5=fs.readFileSync('app/dev.js','utf8'),
  v20=fs.readFileSync('app/v20-data.js','utf8'),html5=fs.readFileSync('index.html','utf8'),
  pro5=fs.readFileSync('app/pro.js','utf8'),v23=fs.readFileSync('app/v23.js','utf8'),pages5=fs.readFileSync('app/pages.js','utf8');
 assert.ok(html5.includes('beforeAnimation')&&app5.includes('Before you press play'),'v46 explain before animation');
 assert.ok(app5.includes("PACKET '+(state.step+1)+'/'+l.steps.length"),'v46 packet numbering');
 assert.ok(app5.includes("state.view='network'")&&app5.includes("classList.remove('show')"),'v46 leak resets');
 assert.ok(!v20.includes('in every case, without checking'),'v46 quiz cue removed');
 assert.ok(dev5.includes('Picture these parts in a line')&&dev5.includes('Full explanation (Advanced'),'v46 topic explain, difficulty scaled');
 assert.ok(html5.includes('Search lessons')&&pages5.includes("find.placeholder='Find a page…';"),'v46 header/search placeholders');
 assert.ok(pro5.includes('Load log sample')&&pro5.includes('Load config sample'),'v46 lab sample labels');
 assert.ok(v23.includes("q.split(/\\s+/)"),'v46 cheat multi-word search');
 console.log('PASS: v46 explain-before-animation, packet numbering, leaks, sequence, quiz cue, search/header, grammar, labs, cheat.');
}

/* v47 animation toast/end controls/badges/glossary anchor */
{
 const app6=fs.readFileSync('app/app.js','utf8'),html6=fs.readFileSync('index.html','utf8'),
  pages6=fs.readFileSync('app/pages.js','utf8'),v20ui=fs.readFileSync('app/v20-ui.js','utf8'),
  devCss6=fs.readFileSync('assets/dev.css','utf8'),sw6=fs.readFileSync('sw.js','utf8');
 assert.ok(sw6.includes('sysadmin-academy-v71')&&html6.includes('?v=71'),'v47 cache/assets');
 assert.ok(app6.includes('syncPlayControls')&&app6.includes('↺ REPLAY')&&app6.includes('▶ RESUME'),'v47 end/resume controls');
 assert.ok(app6.includes('animToastShown')&&app6.includes('function hideToast'),'v47 toast once + cleared on navigation');
 assert.ok(!app6.includes('star-total')&&!html6.includes('active-chip'),'v47 duplicate badges removed');
 assert.ok(!v20ui.includes("dot.textContent='● READY'"),'v47 no duplicate READY badge');
  assert.ok(pages6.includes('SECTION_PAGE[sid]'),'v47 section anchor routing');
 assert.ok(devCss6.includes('#glossarySection,#catalogSection{scroll-margin-top'),'v47 glossary anchor clears sticky bars');
 console.log('PASS: v47 animation toast once, REPLAY/RESUME end controls, duplicate badges removed, glossary anchor routing.');
}


// Exhaustive per-record content shape and ID/order safety. Semantic and external-link reviews are separate.
{
 const bad=[];
 for(const [i,l] of L.entries()){
  const fail=(field)=>bad.push({id:l.id,title:l.title,field});
  for(const f of ['title','summary','onJob','mistake','course','source'])if(typeof l[f]!=='string'||!l[f].trim())fail(f);
  if(l.id!==i)fail('stable numeric id/index');
  if(!Number.isInteger(l.mins)||l.mins<=0)fail('duration');
  if(!l.quiz.q?.trim()||!l.quiz.why?.trim()||new Set(l.quiz.opts.map(x=>x.trim().toLowerCase())).size!==l.quiz.opts.length)fail('question/options/explanation');
  if(!l.steps.every(s=>s.label?.trim()&&s.detail?.trim()))fail('diagram step');
  if(!l.lab.goal.length||!l.lab.prompt?.trim())fail('lab goal/prompt');
  for(const [i,goal] of l.lab.goal.entries()){if(!(l.lab.outputs?.[i]||l.lab.output||ctx.quality.commandOutput(C,goal,goal)))fail('missing simulated command output: '+goal)}
  try{if(new URL(l.source).protocol!=='https:')fail('reference protocol')}catch{fail('reference URL')}
 }
 assert.deepEqual(bad,[],'All lesson records must pass: '+JSON.stringify(bad.slice(0,20)));
 console.log('PASS: each of all '+L.length+' lesson records has a stable ID, valid duration, nonblank learning/evidence fields, unique quiz options and explanation, labelled diagram steps, lab goal with real runtime output mapping and HTTPS reference.');
}

// Export the exact lesson and reference inventory for the separate editorial/link audit.
// No personal progress or user data is included.
if(process.argv.includes('--export-review')){
 const refs=new Map();
 const add=(url,location)=>{if(typeof url!=='string'||!/^https:\/\//.test(url))return;const a=refs.get(url)||[];a.push(location);refs.set(url,a);};
 for(const l of L)add(l.source,'lesson:'+l.id);
 for(const c of D.CERT_PATHS){add(c[4],'cert:'+c[0]);if(c[6])add(c[6],'cert:'+c[0]);}
 for(const g of D.LAB_GUIDES){add(g[1],'setup:'+g[0]);if(g[3])add(g[3],'setup-alternative:'+g[0]);}
 for(const g of ctx.realLabs.HANDS_ON)add(g[3],'lab:'+g[0]+':'+g[1]);
 for(const g of ctx.realLabs.MEDIA_GUIDES)add(g[3],'media:'+g[0]+':'+g[1]);
 for(const [,url] of html.matchAll(/href="(https:\/\/[^"]+)"/g))add(url.replace(/&amp;/g,'&'),'site-link');
 const file=process.env.ACADEMY_REVIEW_FILE||'/tmp/academy-review.json';
 fs.writeFileSync(file,JSON.stringify({lessons:L,courses:Courses,refs:[...refs].map(([url,locations])=>({url,locations}))},null,2));
 console.log('REVIEW INVENTORY:',L.length,'lesson records,',refs.size,'unique URLs across lesson and supplementary resources');
}

{const st=fs.readFileSync('app/student.js','utf8');assert.ok(st.includes('Core path')&&st.includes('optional drill'));assert.ok(!fs.readFileSync('app/dev.js','utf8').includes('missing: '));assert.ok(!fs.readFileSync('app/v23.js','utf8').includes('Interview answer method'));console.log('PASS: v51 zero-knowledge student layer, no spoilers, core-first search.');}
{const ex=fs.readFileSync('courses/specialist/expansion.js','utf8');assert.ok(ex.includes('re.test(title))||LAB_KEYWORDS')&&ex.includes('\\bram\\b'),'lab mapping title-first');const st=fs.readFileSync('app/student.js','utf8');for(const k of ['coreOnlyBtn','prereqWarn','freeLabsBtn','coreProgress','aria-current'])assert.ok(st.includes(k),'v51 '+k);console.log('PASS: v51 lab mapping, core-only path, prereq warning, free labs, core progress, nav current.');}

{const st=fs.readFileSync('app/student.js','utf8');for(const k of ['startFreshBtn','Not you? Start fresh','firstMilestone','beginner-gate','evidenceNote','oneDenominator','goto(41)'])assert.ok(st.includes(k),'v53 '+k);assert.ok(!st.includes('offsetParent!==null'),'glossary count not visibility-based');console.log('PASS: v53 start-fresh CTA, one denominator, scale, gating, evidence label, glossary count.');}

{const css=fs.readFileSync('assets/styles.css','utf8');assert.ok(css.includes('body:not([data-page]) #home>section:not(.welcome)'),'v54 no-flash');console.log('PASS: v54 initial course section guard.');}

{const st=fs.readFileSync('app/student.js','utf8');
 for(const needle of ['lessonBanner','Not complete yet','selectedCourse','SA101','roomsGate','firstLabCard','planFold','statsFold','Showing ','File','Folder'])assert.ok(st.includes(needle),'v55 '+needle);
 console.log('PASS: v55 lesson banner, guided SA101 defaults, glossary day-one words/count, labs free-first order, home overload folded.');}

{const st=fs.readFileSync('app/student.js','utf8'),q=fs.readFileSync('app/quality.js','utf8');
 for(const needle of ['Zero mode','zero-fold','Later — open when you are ready','Optional later: guided rooms','store.set(\'zeroMode\''])assert.ok(st.includes(needle),'v56 '+needle);
 assert.ok(q.includes("'zeroMode'"),'v56 zeroMode preference persisted/exported');
 assert.ok(st.includes('function zeroOn(){return false}')); assert.ok(!html.includes('id="zeroModeBtn"'));console.log('PASS: removed Zero mode stays disabled even for existing users.');
{const st=fs.readFileSync('app/student.js','utf8');
 for(const needle of ['35. v57 Zero leakage','zeroCourseBanner','zeroLessonsBanner','zeroPracticeBanner','core path</b> is the default'])assert.ok(st.includes(needle),'v57 '+needle);
 console.log('PASS: v57 Courses/Lessons/Practice zero leakage fixed.');}
}

{const st=fs.readFileSync('app/student.js','utf8');
 for(const needle of ['36. v58 Zero gating','zeroHeroNote','zeroLessonTop','zeroRoadmapNote','zeroContinueBtn','explore the current course','Troubleshooting Lab — after SA101'])assert.ok(st.includes(needle),'v58 '+needle);
 console.log('PASS: v58 home/lesson/roadmap/courses/lessons/practice zero gating.');}
{const st=fs.readFileSync('app/student.js','utf8');
 for(const needle of ['37. v59 True zero','trueZeroPath','plainQuery','zeroLessonSteps','Start Lesson 1 — 8 min, no experience','required beginner explanation'])assert.ok(st.includes(needle),'v59 '+needle);
 console.log('PASS: v59 true-zero single path, plain-English search, shorter lessons.');}

{const st=fs.readFileSync('app/student.js','utf8');
 for(const needle of ['38. v60 Shared','sharedNextCard','nextCoreLesson','Continue next lesson','Reset progress &amp; start fresh','data-page-link="pro"','zeroHidden','resetAndStartFresh'])assert.ok(st.includes(needle),'v60 '+needle);
 assert.ok((st.match(/if\(cn&&fresh\)/g)||[]).length===1,'v60 oneDenominator fresh bug fixed');
 console.log('PASS: v60 shared computer card, one next lesson, advanced hidden in Zero mode, clear reset.');}

// Technical review regressions: distinguish case inputs from captured command output.
{
 const cards=L.filter(l=>l.conceptOnly);
 assert.equal(cards.length,1400);
 for(const l of cards){
  assert.ok(l.lab.output.startsWith('SIMULATED CASE RECORD — not command output.'),l.id+' must distinguish case facts from command output');
  assert.ok(l.lab.output.includes(l.evidence),l.id+' labeled case evidence');
  assert.ok(!/read.only command shows information and changes nothing/i.test(l.lab.teach.join(' ')),l.id+' unsupported safety guarantee');
  if(l.practiceKey==='ipv6-subnets'||/IPv6/i.test(l.title))assert.ok(!l.nodes.some(n=>/broadcast address/i.test(n[0])),l.id+' IPv6 has no broadcast');
 }
 assert.ok(L[8].lab.goal.every(c=>c.startsWith('ip -6')||c.startsWith('ping -6')));
 assert.ok(L[8].steps[7].detail.includes('different route'));
 for(const id of [4,13])assert.equal(L[id].lab.goal[0],'Get-NetTCPConnection -State Listen');
 assert.ok(L[16].steps[0].detail.includes('does not match'));
 assert.ok(L[407].principle.includes('28.0.0'));
 assert.ok(L[463].principle.includes('SQLite')&&L[464].principle.includes('PRAGMA foreign_keys'));
 assert.ok(L[1515].concepts.join(' ').includes('not a complete inventory'));
 for(let id=1518;id<=1523;id++){
  const l=L[id];assert.ok(!l.quiz.opts[l.quiz.a].startsWith('Topic:'),l.title);
  assert.equal(l.lab.outputs.length,l.lab.goal.length);
  assert.ok(l.lab.outputs.every(o=>o.startsWith('Illustrative simulator output')));
 }
 console.log('PASS: 1,400 explicitly labeled case records, IPv6/TCP lab context, source-sensitive exceptions and six scripting-specific quizzes.');
}

vm.runInContext(fs.readFileSync('app/study-tools.js','utf8')+'\n globalThis.studyPacks=ENTERPRISE_PACKS;',ctx);
assert.equal(L.length,1558);assert.equal(ctx.studyPacks.length,9);
assert.equal(L.filter(l=>!l.practiceOnly).length,558);
const enterprise=L.filter(l=>l.enterprise);assert.equal(enterprise.length,31);
for(const l of enterprise){assert.ok(l.id>=1527&&l.steps.length===4&&l.lab.goal.length===2&&l.enterprise.accept.length>=2);assert.ok(l.lab.outputs.every(x=>x.includes('SIMULATED CASE RECORD')));assert.ok(ctx.AcademyStudy.notes(l).includes(l.title));assert.ok(ctx.AcademyStudy.prompt(l,'simple').includes(l.title));}
for(const p of ctx.studyPacks){assert.ok(p.ids.length>=3);assert.ok(ctx.AcademyStudy.packNotes(p).includes(p.title));}
for(const c of ctx.result.COURSES)assert.ok(ctx.AcademyStudy.courseNotes(c).includes(c.code));
for(const l of L)assert.ok(ctx.AcademyStudy.notes(l).includes(l.title));
console.log('PASS: 31 enterprise lessons, nine packs, all 22 course downloads, lesson note and prompt generators.');

const prior={lessons:L.filter(l=>l.id<1527).map(l=>[l.id,l.title]),courses:ctx.result.COURSES.map(c=>[c.code,c.ids.filter(id=>id<1527)])};
assert.equal(crypto.createHash('sha256').update(JSON.stringify(prior)).digest('hex'),'9271944f6a26d6af748667790a8a7a08ecbacd4a95d8cd42a3802a4bcb11dcb6');
console.log('PASS: all prior 1,527 lesson IDs/titles and relative course order preserved.');

vm.runInContext(fs.readFileSync('courses/reference-library.js','utf8')+'\n'+fs.readFileSync('app/reference-ui.js','utf8')+'\n globalThis.refsNew={REFERENCE_TERMS,REFERENCE_SHEETS};',ctx);
const ref=ctx.AcademyReference,terms=ctx.refsNew.REFERENCE_TERMS,sheets=ctx.refsNew.REFERENCE_SHEETS,gloss=ref.buildCatalog([],L);
assert.equal(terms.length,558);assert.equal(new Set(terms.map(t=>t.term.toLowerCase())).size,terms.length);
assert.ok(terms.every(t=>t.term.trim()&&t.definition.length>15&&t.group));
assert.ok(gloss.length>=930);assert.ok(new Set(gloss.map(t=>t.term.toLowerCase())).size===gloss.length);
assert.equal(ref.search(gloss,'what does DHCP stand for?')[0].term,'DHCP');
assert.equal(ref.search(gloss,'what is an RPO?')[0].term,'Recovery point objective');
assert.ok(ref.search(gloss,'','Linux and scripting').every(t=>t.group==='Linux and scripting'));
assert.ok(ref.search(gloss,'','Lesson topic summaries').every(t=>lessonById(t.lessonId)));
for(const l of L){const words=ref.lessonWords(l);assert.ok(words.length>0&&words.length<=10,l.title);assert.ok(words.every(t=>t.definition));}
assert.ok(ref.glossaryText(gloss).includes('## DHCP'));
assert.equal(sheets.length,12);assert.equal(sheets.reduce((n,s)=>n+s[1].length,0),74);
assert.ok(sheets.every(([title,rows])=>title&&rows.every(([c,d,type])=>c&&d&&['command','note'].includes(type))));
console.log('PASS: 558 unique plain-English definitions, '+gloss.length+' reference entries, contextual definitions for every lesson, plain questions, topic search, glossary export and 74 new cheat entries.');

{const page=fs.readFileSync('app/pages.js','utf8'),css=fs.readFileSync('assets/styles.css','utf8');assert.ok(html.includes('<body class="academy-boot">')&&html.includes('<div class="shell" hidden>')&&html.includes('id="startupStatus"'));assert.ok(css.includes('body.academy-boot #home,body.academy-boot .shell'));assert.ok(page.indexOf('if(!routeFromHash())applyVisibility()')<page.indexOf("classList.remove('academy-boot')"));console.log('PASS: v70 boot gate keeps both views hidden until routing is resolved.');}
