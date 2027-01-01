
import fs from 'node:fs';
const root=new URL('..',import.meta.url).pathname;
const lessonsSrc=fs.readFileSync(root+'site/lessons.js','utf8');
const appSrc=fs.readFileSync(root+'site/app.js','utf8');
const {TRACKS,LESSONS}=new Function(lessonsSrc+';return {TRACKS,LESSONS}')();
let fail=0;const bad=m=>{console.log('AUDIT FAIL '+m);fail++};
// every workflow path: valid nodes, expanded route adjacent hops only, networking order exact
const net=TRACKS.find(t=>t.id==='networking');
if(net.nodes.map(n=>n[0]).join('>')!=='Client>Switch>Router>Firewall>Internet>Server')bad('networking node order');
let steps=0;
for(const l of LESSONS){
 const nodes=TRACKS.find(t=>t.id===l.track).nodes;
 if(!l.steps.length)bad(l.title+' no steps');
 for(const s of l.steps){steps++;
  if(!(s.from>=0&&s.from<nodes.length&&s.to>=0&&s.to<nodes.length))bad(`${l.title}: bad node ${s.from}->${s.to}`);
  // expanded animation route must pass every intermediate device, adjacent only
  const hops=[];const d=s.to>s.from?1:-1;
  if(s.from===s.to)hops.push(s.from);else for(let n=s.from;;n+=d){hops.push(n);if(n===s.to)break}
  for(let i=1;i<hops.length;i++)if(Math.abs(hops[i]-hops[i-1])!==1)bad(`${l.title}: skipped device in ${s.label}`);
  if(l.track==='networking'&&Math.min(s.from,s.to)<=2&&Math.max(s.from,s.to)>=4&&!hops.includes(3))bad(`${l.title}: firewall skipped in ${s.label}`);
 }
 if(!l.lab.goal.length)bad(l.title+' no lab goal');
 if(l.quiz.opts.length!==4)bad(l.title+' quiz opts');
}
// commands taught before lab: every goal command has a CMD_TEACH entry
const teachBlock=appSrc.slice(appSrc.indexOf('const CMD_TEACH='),appSrc.indexOf('function renderCmdGuide'));
const taught=new Set([...teachBlock.matchAll(/^\s*'([^']+)':/gm)].map(m=>m[1].toLowerCase()));
let cmds=0;
for(const l of LESSONS)for(const c of l.lab.goal){cmds++;if(!taught.has(c.toLowerCase()))bad(`${l.title}: command not taught: ${c}`)}
// stars/XP interconnected wiring present
for(const needle of ['lessonStars','renderStars','xpPill','star-chip','list-stars'])if(!appSrc.includes(needle)&&!fs.readFileSync(root+'site/index.html','utf8').includes(needle))bad('missing '+needle);
// beginner -> advanced ordering, no Advanced label on easy/short lessons
const RANK={Beginner:0,Intermediate:1,Advanced:2};
for(const t of TRACKS){const ls=LESSONS.filter(l=>l.track===t.id);
 for(let i=1;i<ls.length;i++)if(RANK[ls[i].level]<RANK[ls[i-1].level])bad(t.id+' level order breaks at '+ls[i].title);
 for(const l of ls)if(l.level==='Advanced'&&l.mins<=8)bad(l.title+' easy but Advanced');}
// topic diagrams: PowerShell must not use packet/network nodes
const ps=LESSONS.find(l=>l.title==='PowerShell for sysadmins');
if(!ps.nodes||ps.nodes.some(n=>/firewall|packet|router|switch/i.test(n[0])))bad('PowerShell diagram not topic-appropriate');
if(!ps.nodes.some(n=>/pipeline/i.test(n[0])))bad('PowerShell diagram missing pipeline');
// slow learning pace default + hop pauses + rooms present
for(const needle of ['6500','PACE','showHop','Paused at this hop','ROOMS','roomDone','ALBY{'])if(!appSrc.includes(needle))bad('missing '+needle);
const html=fs.readFileSync(root+'site/index.html','utf8');
if(!html.includes('value="6500" selected'))bad('learning pace not default');
if(!html.includes('roomsCard'))bad('rooms section missing');
console.log(`AUDIT ${LESSONS.length} lessons, ${steps} steps, ${cmds} lab commands taught, ${fail} failures`);
process.exit(fail?1:0);
