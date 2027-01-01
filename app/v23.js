'use strict';
/* v23: simpler beginner journey, question validity fixes, more content.
   Loaded after v20-data (all lessons exist) and before weeks/app. */
(function(){
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 /* --- Question validity --- */
 for(const l of LESSONS){
  // Remove the filler cue phrase (it only ever marked wrong answers).
  l.quiz.opts=l.quiz.opts.map(o=>o.replace(/\s*— as a blanket rule, without checking the evidence first\.?$/,''));
  // Duplicate options (RPO/RTO drills): replace repeats with distinct,
  // plausible distractors so there really are four choices.
  const seen=new Set();
  l.quiz.opts=l.quiz.opts.map((o,i)=>{
   const k=o.toLowerCase().trim();
   if(!seen.has(k)){seen.add(k);return o}
   const repl=/rpo/i.test(l.title+' '+l.quiz.q)
    ?'It meets RPO because the backup job reported success, even though the newest usable copy is older than the objective.'
    :'It meets RTO because recovery eventually finished, even though it took longer than the objective allows.';
   seen.add(repl.toLowerCase());return repl;
  });
 }
 // Animated quizzes: balance correct-answer position (was A46 B42 C21 D18)
 // by swapping the correct option to a rotating target position.
 for(const l of LESSONS){
  if(l.module||l.practiceOnly)continue;
  const target=l.id%4,from=l.quiz.a;
  if(target!==from){[l.quiz.opts[target],l.quiz.opts[from]]=[l.quiz.opts[from],l.quiz.opts[target]];l.quiz.a=target}
 }
 // Identical templated quizzes (advanced labs / scripting / capstone):
 // replace with a topic-specific question built from the lesson itself.
 const templated=LESSONS.filter(l=>!l.module&&!l.practiceOnly&&
  /evidence first|safe.*change|before.*production/i.test(l.quiz.q)&&l.id>=1490);
 const seenQ=new Map();
 for(const l of LESSONS){if(l.module||l.practiceOnly)continue;
  const k=l.quiz.q.toLowerCase().trim();seenQ.set(k,[...(seenQ.get(k)||[]),l])}
 for(const group of seenQ.values()){
  if(group.length<3)continue;
  for(const l of group){
   const correct=l.concepts[0];
   const others=group.filter(x=>x!==l).map(x=>x.concepts[0]).filter(Boolean);
   const opts=[correct,...others.slice(0,3)];
   while(opts.length<4)opts.push('Skip verification and close the ticket immediately.');
   const target=l.id%4;[opts[0],opts[target]]=[opts[target],opts[0]];
   l.quiz={q:'In “'+l.title+'”, which statement is correct?',opts:opts.slice(0,4),a:target,
    why:correct};
  }
 }
 /* --- Beginner order: advanced practical labs belong in the capstone,
        not at the end of beginner courses. --- */
 if(typeof COURSES!=='undefined'){
  const cap=COURSES.find(c=>c.code==='SA701');
  if(cap)for(const c of COURSES){
   if(c.term>2)continue;
   const moved=c.ids.filter(id=>lessonById(id).advancedLab);
   if(!moved.length)continue;
   c.ids=c.ids.filter(id=>!moved.includes(id));
   for(const id of moved){cap.ids.push(id);lessonById(id).course='SA701';
    if(typeof COURSE_BY_ID!=='undefined')COURSE_BY_ID.set(id,'SA701')}
  }
  // Database keys/transactions are beginner concepts, not advanced:
  // relabel the first database cards so SA104 reads beginner-first.
  LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...COURSES.flatMap(c=>c.ids));
  for(const l of LESSONS)if(/^(Database primary keys|Foreign keys|Database indexes|Transactions and atomicity)$/.test(l.title))l.level='Beginner';
 }
 /* --- More glossary, plain English --- */
 function addGlossary(){if(typeof GLOSSARY==='undefined')return;
  const extra=[['ARP','Asks “who has this IP?” inside one local network to learn a MAC address.'],
  ['TTL','Time to live: how long a DNS answer may be cached, or how many router hops a packet may take.'],
  ['MTU','Largest packet size a link can carry without splitting it, usually 1500 bytes on Ethernet.'],
  ['OSPF','Routing protocol where routers share a map of the network and each calculates best paths.'],
  ['BGP','Routing protocol between large networks (autonomous systems) on the internet.'],
  ['Kerberos','Ticket-based sign-in used by Active Directory; you prove identity once, then use tickets.'],
  ['LDAP','Protocol for querying a directory such as Active Directory.'],
  ['RAID','Combining disks for speed and/or surviving a disk failure. RAID is not a backup.'],
  ['Inode','Linux record holding a file’s metadata; running out of inodes stops new files.'],
  ['Umask','Default permission bits removed when Linux creates files and folders.'],
  ['ACL','Access control list: extra per-user/group permission entries beyond owner/group/other.'],
  ['SLI','Service level indicator: the measured number, e.g. successful requests ÷ total.'],
  ['Port','Number that tells a computer which app should receive network data, e.g. 443 for HTTPS.'],
  ['Socket','One end of a network connection: IP address plus port.'],
  ['Broadcast','One message sent to every device in the local network segment.'],
  ['Unicast','One message sent to exactly one device.'],
  ['Hop','One step a packet takes from one device/router to the next.'],
  ['Latency','How long data takes to travel; lower is faster to respond.'],
  ['Bandwidth','How much data can move per second; different from latency.'],
  ['Throughput','How much data actually moved per second in practice.'],
  ['Snapshot','Saved point-in-time state you can roll back to; not a separate backup copy.'],
  ['Rollback','Returning to the previous known-good version after a change.'],
  ['Idempotent','Safe to run again: running twice gives the same result as once.'],
  ['Least privilege','Only the access needed for the job, nothing extra.'],
  ['Runbook','Step-by-step procedure with checks, rollback and escalation.'],
  ['Ticket','Recorded request or incident with priority, updates and resolution.'],
  ['Escalation','Handing work to a more senior team with clear notes and evidence.'],
  ['Golden image','Standard tested OS image used to build machines consistently.'],
  ['Jump host','Hardened server you connect through to reach protected systems.'],
  ['Fencing','Stopping an old primary from writing after failover, preventing split-brain.']];
  for(const e of extra)if(!GLOSSARY.some(g=>g[0]===e[0]))GLOSSARY.push(e);
 }
 addGlossary();
 /* --- Beginner home content: start here, cheat sheets, checklists --- */
 function buildHome(){
  addGlossary();
  const home=document.querySelector('#home');if(!home||document.querySelector('#startHere'))return;
  const sec=document.createElement('section');
  sec.className='home-section start-here';sec.id='startHere';
  sec.innerHTML=`
   <div class="section-heading"><div><p class="eyebrow">START HERE · SIMPLE</p>
   <h2>New to IT? Start with one small step.</h2>
   <p class="muted">You do not need to learn everything at once. Pick where you are. Every lesson is short, in plain English, and shows the workflow moving step by step.</p></div></div>
   <div class="start-grid">
    <button type="button" class="start-card" data-start="zero"><strong>🌱 I know nothing yet</strong><span>Computers, files, internet basics. No experience needed.</span><em>Start from zero →</em></button>
    <button type="button" class="start-card" data-start="helpdesk"><strong>🎧 I want a helpdesk job</strong><span>Tickets, users, passwords, Windows and troubleshooting.</span><em>Helpdesk path →</em></button>
    <button type="button" class="start-card" data-start="network"><strong>🌐 I want networking</strong><span>IP, DNS, DHCP, switches, routers — packet by packet.</span><em>Networking path →</em></button>
    <button type="button" class="start-card" data-start="advanced"><strong>🚀 I already work in IT</strong><span>Servers, cloud, automation, security and enterprise labs.</span><em>Advanced path →</em></button>
   </div>
   <div class="learn-loop" aria-label="How learning works here">
    <span><b>1</b> Watch it move</span><span><b>2</b> Read simple words</span>
    <span><b>3</b> Type the command</span><span><b>4</b> Answer one question</span>
    <span><b>5</b> Earn stars ⭐</span>
   </div>
   <p class="muted simple-note">Stuck on a word? Search the <a href="#glossarySection" data-jump="#glossarySection">plain-English glossary</a>. Lost? Press <b>Home</b> any time. Your progress saves on this device automatically.</p>`;
  const welcome=home.querySelector('.welcome');
  if(welcome)welcome.after(sec);else home.prepend(sec);
  const go=(search,section)=>{
   const input=document.querySelector('#catalogSearch');
   if(input&&search){input.value=search;input.dispatchEvent(new Event('input',{bubbles:true}))}
   const t=document.querySelector(section||'#catalogSection');
   if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
  };
  sec.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{
   const k=b.dataset.start;
   if(k==='zero'){const c=document.querySelector('#continueBtn');if(c)c.click()}
   else if(k==='helpdesk')go('helpdesk');
   else if(k==='network')go('DNS');
   else go('',' #programSection'.trim());
  });
  sec.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();
   const t=document.querySelector(a.dataset.jump);if(t)t.scrollIntoView({behavior:'smooth'})});

  const cheat=document.createElement('section');
  cheat.className='home-section';cheat.id='cheatSection';
  const sheets=[
   ['🌐 Networking first checks',[['ipconfig /all','Windows: IP, gateway, DNS, DHCP'],['ping 192.168.1.1','Can I reach my gateway?'],['nslookup example.com','Does DNS answer?'],['tracert example.com','Where does the path stop?'],['ip addr','Linux: interfaces and IPs'],['ip route','Linux: default gateway'],['ss -tuln','Linux: listening ports']]],
   ['🪟 Windows & PowerShell',[['Get-ComputerInfo','Model and Windows version'],['Get-Service','Services and their state'],['Get-WinEvent -LogName System -MaxEvents 5','Latest system events'],['dsregcmd /status','Domain / Entra join state'],['gpresult /r','Which policies applied'],['Get-MpComputerStatus','Defender protection state']]],
   ['🐧 Linux first checks',[['hostname','Machine name'],['whoami','Who am I signed in as?'],['df -h','Disk space'],['free -h','Memory'],['systemctl status sshd','Is a service running?'],['journalctl -u sshd -n 30 --no-pager','Recent service logs'],['lsblk -f','Disks and filesystems']]],
   ['🧭 Troubleshooting order',[['1. What changed?','Most faults follow a change'],['2. One user or everyone?','Scope tells you where to look'],['3. IP or name?','Ping IP works + name fails = DNS'],['4. Gateway reachable?','Separates LAN from internet'],['5. Evidence, then fix','Change one thing, then verify']]]
  ];
  cheat.innerHTML='<div class="section-heading"><div><p class="eyebrow">CHEAT SHEETS</p><h2>Commands you will use every week</h2><p class="muted">Tap Copy, paste into the lesson terminal or your own lab. Read-only checks first — they change nothing.</p></div></div>'+
   '<div class="cheat-grid">'+sheets.map(([t,rows])=>'<article class="cheat-card"><h3>'+esc(t)+'</h3>'+
    rows.map(([c,d])=>'<div class="cheat-row"><code>'+esc(c)+'</code><span>'+esc(d)+'</span><button type="button" class="chip-btn" data-copy="'+esc(c)+'">Copy</button></div>').join('')+'</article>').join('')+'</div>';
  const catalog=document.querySelector('#catalogSection');
  if(catalog)catalog.before(cheat);else home.append(cheat);
  cheat.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
   try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied ✓'}
   catch{b.textContent='Copy failed'}
   setTimeout(()=>b.textContent='Copy',1600);
  });

  const checks=document.createElement('section');
  checks.className='home-section';checks.id='checklistSection';
  const lists=[
   ['👋 New starter',['Account created with least privilege','MFA registered and tested','Device enrolled and compliant','Apps and mailbox verified with the user','Ticket updated and closed with evidence']],
   ['🚪 Leaver',['Disable sign-in immediately','Revoke sessions and tokens','Transfer mailbox/files per policy','Recover devices and access cards','Remove guests, groups and app access']],
   ['🔥 Major incident',['Confirm impact: who, what, since when','Communicate status and next update time','Preserve evidence before fixing','Change one thing at a time','Verify with users, then write the review']],
   ['🩹 Patching',['Pilot ring first, then broad','Check backup/restore before patching','Reboot window agreed with owners','Verify services after reboot','Record versions and exceptions']],
   ['💾 Backup restore',['Restore into isolation, not production','Verify data integrity and timestamps','Measure real restore time (RTO)','Check newest usable copy age (RPO)','Document gaps and fix the schedule']],
   ['📝 Safe change',['What, why, risk and rollback written','Approval from the service owner','Test in lab or pilot first','Monitor after the change','Close with evidence, not opinion']]
  ];
  checks.innerHTML='<div class="section-heading"><div><p class="eyebrow">REAL-WORLD CHECKLISTS</p><h2>Do the job in the right order</h2><p class="muted">Tick items as you practise. Ticks save on this device.</p></div></div><div class="cheat-grid">'+
   lists.map(([t,items],li)=>'<article class="cheat-card"><h3>'+esc(t)+'</h3>'+
    items.map((x,i)=>'<label class="check-row"><input type="checkbox" data-check="'+li+'-'+i+'"><span>'+esc(x)+'</span></label>').join('')+'</article>').join('')+'</div>';
  if(catalog)catalog.before(checks);else home.append(checks);
  let saved={};try{saved=JSON.parse(localStorage.getItem('sysadmin-academy-checklists')||'{}')}catch{}
  checks.querySelectorAll('[data-check]').forEach(box=>{
   box.checked=!!saved[box.dataset.check];
   box.onchange=()=>{saved[box.dataset.check]=box.checked;
    try{localStorage.setItem('sysadmin-academy-checklists',JSON.stringify(saved))}catch{}};
  });


  /* Official vendor labs + interview method (real external labs, clearly labelled). */
  const labs=document.createElement('section');
  labs.className='home-section';labs.id='officialLabs';
  const official=[
   ['🔵 Cisco Packet Tracer','Free official network simulator. Build switches, routers, VLANs and OSPF safely — no hardware needed. Account required by Cisco.','https://www.netacad.com/courses/getting-started-cisco-packet-tracer?courseLang=en-US','Cisco NetAcad'],
   ['🔵 Cisco DevNet Sandbox','Free real Cisco environments in the browser: always-on and reservable labs for APIs and automation.','https://developer.cisco.com/docs/sandbox/','Cisco DevNet'],
   ['🔵 Cisco Modeling Labs','Cisco’s own network modelling tool for real IOS/IOS-XE topologies; free and personal editions exist — check current terms.','https://developer.cisco.com/docs/modeling-labs/cml-free/','Cisco DevNet'],
   ['🔵 Cisco CCNA exam topics','The official blueprint. Use it to check exactly what CCNA expects, topic by topic.','https://learningnetwork.cisco.com/s/ccna-exam-topics','Cisco Learning Network'],
   ['🪟 Microsoft Learn labs','Microsoft’s guided technical labs and Applied Skills for Azure, Windows Server and Microsoft 365. Some labs need a subscription — check cost first.','https://learn.microsoft.com/en-us/training/browse/','Microsoft Learn'],
   ['🪟 Microsoft Learn training','Official learning paths for Windows Server, Entra ID, Intune and Azure, mapped to exams.','https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/','Microsoft Learn'],
   ['☁️ AWS Skill Builder','AWS official training and Builder Labs. Free tier exists; full lab catalogue needs subscription — check before paying.','https://skillbuilder.aws/learn','Amazon AWS'],
   ['☁️ Google Cloud training','Google official cloud training and hands-on labs. Free and credit-based options change — check current terms.','https://www.cloudskillsboost.google/catalog','Google Cloud'],
   ['🐧 Red Hat training','Official RHEL training and certification paths from Red Hat. Mostly paid — use the free docs and a home VM first.','https://www.redhat.com/en/services/training/rh124-red-hat-system-administration-i','Red Hat'],
   ['🐳 Docker get started','Official Docker learning path: build, run and share containers step by step.','https://docs.docker.com/get-started/workshop/','Docker'],
   ['☸️ Kubernetes tutorials','Official Kubernetes tutorials, from first Pod to Services and deployments.','https://kubernetes.io/docs/tutorials/kubernetes-basics/','Kubernetes.io'],
   ['🎓 CompTIA A+','Official A+ certification page: current exam versions and objectives for helpdesk roles.','https://www.comptia.org/certifications/a','CompTIA']
  ];
  labs.innerHTML='<div class="section-heading"><div><p class="eyebrow">OFFICIAL REAL-WORLD LABS</p><h2>Practise on the real vendor tools</h2><p class="muted">These links go to the vendor’s own site (Cisco, Microsoft, AWS, Google, Red Hat, Docker, Kubernetes, CompTIA) — not copies. Free where the vendor offers it; anything paid or account-based says so on the card. Links verified 2027-01-01; vendors can change terms, so check before paying.</p></div></div>'+
   '<div class="cheat-grid">'+official.map(([t,d,u,src])=>'<article class="cheat-card official-card"><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p><p class="muted">Official source: '+esc(src)+'</p><a class="chip-btn" href="'+u+'" target="_blank" rel="noopener noreferrer">Open official lab ↗</a></article>').join('')+'</div>'+
   '<div class="learn-loop" aria-label="Interview answer method"><span><b>1</b> Scope: one user or everyone?</span><span><b>2</b> What changed?</span><span><b>3</b> Evidence before fix</span><span><b>4</b> One change, then verify</span><span><b>5</b> Ticket notes + escalate with proof</span></div>'+
   '<p class="muted simple-note">Interview method: answer in 60–90 seconds — scope, likely layers, first checks, evidence, safe fix, verification. For “tell me about a time…” use STAR (Situation, Task, Action, Result) with a true lab or work story. Never invent experience; say how you would find out safely.</p>';
  const interview=document.querySelector('#interviewSection');
  if(interview)interview.before(labs);else home.append(labs);

  /* Simple / All view toggle: beginners see less, nothing is removed. */
  const nav=document.querySelector('#quickNav');
  if(nav&&!document.querySelector('#simpleToggle')){
   const b=document.createElement('button');b.type='button';b.id='simpleToggle';b.className='chip-btn';
   const apply=simple=>{
    document.body.classList.toggle('simple-home',simple);
    b.textContent=simple?'Show everything':'Simple view';
    b.setAttribute('aria-pressed',String(simple));
    try{localStorage.setItem('sysadmin-academy-simple',JSON.stringify(simple))}catch{}
   };
   let simple=true;try{const v=localStorage.getItem('sysadmin-academy-simple');if(v!==null)simple=JSON.parse(v)}catch{}
   b.onclick=()=>apply(!document.body.classList.contains('simple-home'));
   nav.append(b);apply(simple);
   const links=[['#startHere','🌱 Start here'],['#cheatSection','⌨️ Cheat sheets'],['#checklistSection','✅ Checklists'],['#officialLabs','🧪 Official labs']];
   for(const [h,t] of links.reverse()){
    const a=document.createElement('a');a.href=h;a.textContent=t;
    a.onclick=e=>{e.preventDefault();const el=document.querySelector(h);
     if(el)el.scrollIntoView({behavior:'smooth',block:'start'})};
    nav.prepend(a);
   }
  }
 }
 if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildHome);else buildHome()}
 /* Concept maps: same big amber packet + dotted trail as network diagrams. */
 function conceptTrail(){
  const region=document.querySelector('#conceptVisual');if(!region)return;
  const dot=region.querySelector('.concept-dot');
  if(dot&&!/PACKET|MOVING|PAUSED|DONE|READY/.test(dot.textContent))dot.textContent='📦 MOVING';
  if(dot&&dot.textContent.includes('MOVING')&&!dot.textContent.includes('📦'))
   dot.textContent='📦 '+dot.textContent;
 }
 if(typeof document!=='undefined'&&typeof MutationObserver!=='undefined')
  new MutationObserver(()=>setTimeout(conceptTrail,60)).observe(document.body,{childList:true,subtree:true});
})();
