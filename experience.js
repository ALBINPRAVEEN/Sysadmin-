'use strict';
const commands={
 'ping gateway':'ping 192.168.1.1','tracert':'tracert 203.0.113.10','traceroute':'traceroute 203.0.113.10',
 'test-netconnection':'Test-NetConnection server01 -Port 443','netstat':'netstat -ano','arp':'ip neigh','ss':'ss -tuln',
 'eventlog':'Get-WinEvent -LogName System -MaxEvents 5','get-eventlog':'Get-WinEvent -LogName System -MaxEvents 5',
 'dsregcmd':'dsregcmd /status','curl':'curl -I https://example.com','openssl':'openssl s_client -connect example.com:443 -servername example.com',
 'systemctl status':'systemctl status app.service','journalctl':'journalctl -u app.service -n 20','get-aduser':'Get-ADUser -Identity learner','gpresult':'gpresult /r','get-service':'Get-Service','get-process':'Get-Process','get-windowsfeature':'Get-WindowsFeature','get-hotfix':'Get-HotFix','get-mpcomputerstatus':'Get-MpComputerStatus',
 'top':'top -b -n 1'
};
for(const [old,cmd] of Object.entries(commands)){TERM_OUTPUT[cmd.toLowerCase()]=TERM_OUTPUT[old];CMD_TEACH[cmd.toLowerCase()]=CMD_TEACH[old];}
Object.assign(TERM_OUTPUT,{'lsblk':'NAME   SIZE TYPE MOUNTPOINTS\nsda     80G disk\nsda1    80G part /','sha256sum backup.tar':'a274c58347e13bbf886aa0eaf7ab4ab5bd077d789e23f4b6469b2d65fd5dcf00  backup.tar','docker ps':'CONTAINER ID  IMAGE       STATUS       PORTS\n2a1b          nginx:alpine Up 2 hours  127.0.0.1:8080->80/tcp','docker images':'REPOSITORY  TAG     SIZE\nnginx       alpine  48MB','docker logs web':'[notice] worker processes started\nGET / 200','nslookup -type=mx example.com':'example.com  MX preference = 0, mail exchanger = . (null MX: no mail accepted)','git log --oneline -5':'6b2a11c Add health check\n3a21dc1 Initial configuration','git diff':'(no unstaged changes)'});
Object.assign(CMD_TEACH,{'lsblk':'List block devices, partitions and mount points.','sha256sum backup.tar':'Calculate the file hash; compare it to a trusted recorded hash.','docker ps':'List running containers and published ports.','docker images':'List locally stored images.','docker logs web':'Read the simulated web container log.','nslookup -type=mx example.com':'Look up the domain mail exchanger. The example domain publishes a null MX.','git log --oneline -5':'Review recent commit history.','git diff':'Inspect unstaged changes.'});
for(const l of LESSONS){l.lab.goal=l.lab.goal.map(c=>commands[c]||c);if(l.lab.title==='bash')l.lab.goal=l.lab.goal.map(c=>c==='ping 192.168.1.1'||c==='ping 8.8.8.8'||c==='ping 1.1.1.1'||c==='ping example.com'?c.replace('ping ','ping -c 4 '):c);l.lab.hint='Start with: '+l.lab.goal[0];}
for(const c of ['192.168.1.1','8.8.8.8','1.1.1.1','example.com']){TERM_OUTPUT['ping -c 4 '+c]=TERM_OUTPUT['ping '+c];CMD_TEACH['ping -c 4 '+c]='Send four ICMP echo requests; a reply is evidence of IP reachability.';}
TERM_OUTPUT['ping example.com']='Pinging example.com [203.0.113.10]\nReply: time=18ms (illustrative lab address and latency)';
TERM_OUTPUT['ping -c 4 example.com']=TERM_OUTPUT['ping example.com'];
TERM_OUTPUT['nslookup example.com']='Server: 192.168.1.1\nName: example.com\nAddress: 203.0.113.10 (illustrative lab address)';
LESSONS[36].lab.title='powershell';LESSONS[36].lab.goal[0]='ping 192.168.1.1';
TERM_OUTPUT['help']='This is a browser-only simulation, not a real shell. Run the commands listed in this lesson, in order. clear clears the output.';
for(const [cmd,data] of Object.entries(EXTRA_COMMANDS)){TERM_OUTPUT[cmd]=data.output;CMD_TEACH[cmd]=data.explanation;}
const originalOpen=openLesson;const originalProgress=renderProgress;
const home=$('#home');const shell=$('.shell');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const goto=(id)=>{if(!lessonById(id))return;location.hash='lesson/'+id;if(location.hash==='#lesson/'+id)showLesson(id);};
function showLesson(id){if(!lessonById(id))return;document.body.classList.remove('home-mode');home.hidden=true;shell.hidden=false;state.track=lessonById(id).track;renderTabs();$('#visualArea').hidden=false;originalOpen(id);const network=lessonById(id).track==='networking';$('#visualToggleRow').hidden=network;$('#visualArea').hidden=!network;$('#visualToggle').setAttribute('aria-expanded','false');$('#visualToggle').textContent='Show optional visual walkthrough';renderConceptDiagram(lessonById(id));renderConnections();closeSidebar();window.scrollTo(0,0);}
function renderConnections(){let l=lessonById(state.lesson),i=LEARNING_ORDER.indexOf(l.id),next=lessonById(LEARNING_ORDER[i+1]),prev=lessonById(LEARNING_ORDER[i-1]);
 $('#connections').innerHTML='<div class="eyebrow">YOUR LEARNING JOURNEY · '+(i+1)+' / '+LESSONS.length+'</div><div class="connect-grid">'+(prev?'<button data-go="'+prev.id+'">← Previous: '+esc(prev.title)+'</button>':'<span>Start here — no prior knowledge needed.</span>')+(next?'<button data-go="'+next.id+'">Next: '+esc(next.title)+' →</button>':'<span>Journey complete! Practice the capstone.</span>')+'</div><p><b>Builds on:</b> '+(PREREQ[l.id]||[]).map(id=>'<button class="link-btn" data-go="'+id+'">'+(state.done.has(id)?'✓ ':'')+esc(lessonById(id).title)+'</button>').join(' · ')+((PREREQ[l.id]||[]).length?'':'No required prerequisite.')+'</p><div class="jump-links"><a href="#watch" data-jump="watch">Visual guide</a><a href="#concepts" data-jump="ideas">Key ideas</a><a href="#lab" data-jump="lab">Practice</a><a href="#quiz" data-jump="quiz">Quick check</a></div>';
 $('#connections').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goto(+b.dataset.go));$('#connections').querySelectorAll('[data-jump]').forEach(b=>b.onclick=e=>{e.preventDefault();const targets={watch:$('#conceptVisual').hidden?'.stage-card':'#conceptVisual',ideas:'#learnFirst',lab:'.terminal',quiz:'.quiz-card'};if(b.dataset.jump==='watch'&&$('#conceptVisual').hidden&&$('#visualArea').hidden)$('#visualToggle').click();$(targets[b.dataset.jump]).scrollIntoView({behavior:'smooth',block:'start'})});
 $('#prevLessonBtn').disabled=!prev;$('#prevLessonBtn').onclick=()=>prev&&goto(prev.id);$('#nextLessonBtn').textContent=next?'Next lesson →':'Back to journey';$('#nextLessonBtn').onclick=()=>next?goto(next.id):showHome();
}
function showHome(){stopPlay();home.hidden=false;shell.hidden=true;document.body.classList.add('home-mode');closeSidebar();document.title='Sysadmin Academy • Learn IT from the ground up';if(location.hash&&location.hash!=='#home')history.replaceState(null,'','#home');renderHome();window.scrollTo(0,0)}
const phases=[
 ['Start from zero','Computers, operating systems, commands and troubleshooting.','foundations'],
 ['Build a network','Understand packets, addressing, routing and services.','networking'],
 ['Secure the systems','Identity, encryption, firewalls and incident response.','security'],
 ['Administer Linux','Shell, access, services, logs and processes.','linux'],
 ['Administer Windows','Active Directory, PowerShell and device management.','windows'],
 ['Run infrastructure','Virtual machines, cloud, containers, backups and availability.','infrastructure'],
 ['Work like a sysadmin','Ticket handling, monitoring, changes and automation.','workflow']
];
function renderHome(){const next=LEARNING_ORDER.map(lessonById).find(l=>!state.done.has(l.id))||lessonById(LEARNING_ORDER[0]);$('#homeStats').innerHTML='<div><strong>'+LESSONS.length+'</strong><span>lessons</span></div><div><strong>'+TRACKS.length+'</strong><span>learning paths</span></div><div><strong>'+state.done.size+'/'+LESSONS.length+'</strong><span>completed</span></div>';$('#continueBtn').textContent=state.done.size?'Continue: '+next.title:'Start learning from zero';$('#continueBtn').onclick=()=>goto(next.id);
 $('#pathGrid').innerHTML=phases.map(([name,description,track],i)=>{let list=LEARNING_ORDER.map(lessonById).filter(l=>l.track===track);return '<article class="path-card"><div class="path-number">'+(i+1)+'</div><div><h3>'+name+'</h3><p>'+description+'</p><div class="path-meta">'+list.filter(l=>state.done.has(l.id)).length+'/'+list.length+' complete · '+list.reduce((n,l)=>n+l.mins,0)+' min</div><div class="bar"><i style="width:'+Math.round(100*list.filter(l=>state.done.has(l.id)).length/list.length)+'%"></i></div><button data-track-start="'+track+'" class="chip-btn">Explore path →</button></div></article>'}).join('');
 $('#pathGrid').querySelectorAll('[data-track-start]').forEach(b=>b.onclick=()=>{let track=b.dataset.trackStart;let lessons=LEARNING_ORDER.map(lessonById).filter(l=>l.track===track);goto((lessons.find(l=>!state.done.has(l.id))||lessons[0]).id)});
 const filter=$('#catalogFilter').value;let q=$('#catalogSearch').value.toLowerCase().trim();let list=LEARNING_ORDER.map(lessonById).filter(l=>(filter==='all'||filter==='saved'&&state.bookmarks.has(l.id)||filter===l.track)&&(!q||(l.title+' '+l.summary+' '+l.level).toLowerCase().includes(q)));
 $('#catalog').innerHTML=list.map(l=>'<button class="catalog-item" data-go="'+l.id+'"><span>'+esc(l.level)+' · '+l.mins+' min '+(state.done.has(l.id)?'· ✓':'')+'</span><strong>'+esc(l.title)+'</strong><small>'+esc(l.summary)+'</small></button>').join('')||'<p>No matching lessons.</p>';
 $('#catalog').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goto(+b.dataset.go));
}
$('#visualToggle').onclick=()=>{const area=$('#visualArea');area.hidden=!area.hidden;$('#visualToggle').setAttribute('aria-expanded',String(!area.hidden));$('#visualToggle').textContent=area.hidden?'Show optional visual walkthrough':'Hide visual walkthrough';if(area.hidden)stopPlay();else{renderStage(lessonById(state.lesson));setStep(-1);}};
$('#speedSel').value=store.get('pace','6500');$('#speedSel').addEventListener('change',()=>store.set('pace',$('#speedSel').value));
$('#catalogFilter').innerHTML='<option value="all">All tracks</option><option value="saved">Bookmarked</option>'+TRACKS.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');
$('#catalogFilter').onchange=renderHome;$('#catalogSearch').oninput=renderHome;
$('#brandHome').onclick=e=>{e.preventDefault();location.hash='home';showHome()};
$('#homeBtn').onclick=()=>{location.hash='home';showHome()};
$('#browseBtn').onclick=()=>$('#catalogSection').scrollIntoView({behavior:'smooth'});
$('#capstoneBtn').onclick=()=>$('#practiceSection').scrollIntoView({behavior:'smooth'});
$('#searchInput').addEventListener('input',()=>{if(document.body.classList.contains('home-mode')){$('#catalogSearch').value=$('#searchInput').value;renderHome();$('#catalogSection').scrollIntoView({behavior:'smooth'})}});
$('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){let item=document.body.classList.contains('home-mode')?$('#catalog [data-go]'):$('#lessonList [data-id]');if(item)goto(+(item.dataset.go||item.dataset.id));}});
$('#lessonList').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)goto(+b.dataset.id)});
$('#roadmapBody').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)goto(+b.dataset.id)});
$('#resetBtn').addEventListener('click',()=>{renderConnections();if(document.body.classList.contains('home-mode'))renderHome()});
window.addEventListener('hashchange',()=>{let m=location.hash.match(/^#lesson\/(\d+)$/);if(m&&lessonById(m[1])){if(home.hidden&&state.lesson===+m[1])return;showLesson(+m[1])}else showHome()});
const route=location.hash.match(/^#lesson\/(\d+)$/);if(route&&lessonById(route[1]))showLesson(+route[1]);else showHome();
// Scenario-based diagnostic lab. Commands produce different evidence for each selected fault.
const cases=[
 {title:'DNS outage',brief:'The user can access an IP address but web names fail. Run tests and choose the root cause.',fault:'DNS resolver unavailable',results:['Reply from 192.168.1.1: time=1ms','Reply from 203.0.113.10: time=15ms','DNS request timed out','TcpTestSucceeded: True']},
 {title:'Gateway failure',brief:'The workstation cannot reach any external site. Determine which path fails first.',fault:'Local gateway unreachable',results:['Destination host unreachable','Request timed out','DNS request timed out','TcpTestSucceeded: False']},
 {title:'HTTPS service down',brief:'DNS succeeds and the host responds, but the application fails.',fault:'HTTPS port/service unavailable',results:['Reply from 192.168.1.1: time=1ms','Reply from 203.0.113.10: time=15ms','Name: app.example.test → 203.0.113.10','TcpTestSucceeded: False']}
];
const tests=['ping 192.168.1.1','ping 203.0.113.10','nslookup app.example.test','Test-NetConnection 203.0.113.10 -Port 443'];
let caseId=0,checked=new Set();$('#scenarioSelect').innerHTML=cases.map((c,i)=>'<option value="'+i+'">'+c.title+'</option>').join('');
function newCase(){checked=new Set();let c=cases[caseId];$('#scenarioBrief').textContent=c.brief;$('#scenarioLog').textContent='Practice VM — fictional addresses and simulated outputs.\n';$('#diagnosis').value='';$('#scenarioFeedback').textContent='';$('#scenarioTests').innerHTML=tests.map((x,i)=>'<button class="chip-btn" data-test="'+i+'">'+esc(x)+'</button>').join('');$('#scenarioTests').querySelectorAll('button').forEach(b=>b.onclick=()=>{let i=+b.dataset.test;checked.add(i);$('#scenarioLog').textContent+='PS> '+tests[i]+'\n'+c.results[i]+'\n\n';b.classList.add('tested');$('#scenarioLog').scrollTop=$('#scenarioLog').scrollHeight})}
$('#diagnosis').innerHTML='<option value="">Select diagnosis</option>'+cases.map(c=>'<option>'+c.fault+'</option>').join('');
$('#scenarioSelect').onchange=e=>{caseId=+e.target.value;newCase()};$('#caseReset').onclick=newCase;$('#checkDiagnosis').onclick=()=>{let c=cases[caseId];$('#scenarioFeedback').textContent=checked.size<2?'Gather at least two pieces of evidence before diagnosing.':$('#diagnosis').value===c.fault?'Correct. Your observations support this cause; investigate the relevant service/configuration and verify after a fix.':'Not quite. Compare IP reachability, DNS and TCP results before deciding.'};newCase();
