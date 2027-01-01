'use strict';
/* v20 UI fixes: easy navigation, glossary search, roadmap close, cert objective
   labs (original), link contrast handled in CSS, feedback copy, quick nav. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* Roadmap: close dialog before navigating (was a dead end). */
const rb=$('#roadmapBody');
if(rb)rb.addEventListener('click',e=>{if(e.target.closest('[data-id]')){const d=$('#roadmapDialog');if(d&&d.open)d.close()}},true);
/* Glossary: live search + more terms + count. */
if(typeof GLOSSARY!=='undefined'){
 const extra=[['WSUS','Windows Server Update Services: central approval and reporting for Windows updates.'],
 ['Update ring','A group that gets updates at a set stage: pilot first, then everyone.'],
 ['Conditional Access','Entra ID policy that allows, blocks or requires MFA based on risk and device.'],
 ['Break-glass account','Emergency admin account excluded from policies, monitored, used only when locked out.'],
 ['RPO','Recovery Point Objective: how much data loss (time) is acceptable.'],
 ['RTO','Recovery Time Objective: how long recovery may take.'],
 ['SLO','Service Level Objective: the reliability target you promise, e.g. 99.9% monthly.'],
 ['Error budget','Allowed unreliability before the SLO is missed; spending it pauses risky changes.'],
 ['Idempotent','Safe to run again: second run changes nothing if already correct.'],
 ['Fencing','Stopping an old primary from writing after failover, preventing split-brain.'],
 ['Split-brain','Two nodes both think they are primary and write conflicting data.'],
 ['Least privilege','Only the access needed for the job, nothing more.'],
 ['Jump host','A hardened server you connect through to reach protected systems.'],
 ['Golden image','A standard, tested OS image used to build machines consistently.'],
 ['Autopilot','Windows first-sign-in automatic setup: join, apps and settings without imaging.'],
 ['Compliance policy','Intune rules for device health: encryption, OS version, jailbreak state.'],
 ['Message trace','Microsoft 365 record of a message path: accepted, filtered, delivered or rejected.'],
 ['Known error','A problem with a documented cause and workaround, so teams stop re-diagnosing it.'],
 ['Change freeze','Period where non-emergency changes stop, e.g. during a major incident.'],
 ['Runbook','Step-by-step operating procedure with checks, rollback and escalation.']];
 for(const e of extra)if(!GLOSSARY.some(g=>g[0]===e[0]))GLOSSARY.push(e);
 const gs=$('#glossarySearch');
 if(gs){gs.addEventListener('input',()=>renderGlossary());}
}
/* Easy navigation: sticky quick-find bar on home. */
const home=$('#home');
if(home&&!$('#quickNav')){
 const nav=document.createElement('nav');nav.id='quickNav';nav.className='quick-nav';nav.setAttribute('aria-label','Quick navigation');
 nav.innerHTML=[['#fullTimeSection','📅 140-week plan'],['#programSection','🎓 Courses'],['#certSection','🏅 Certifications'],['#catalogSection','🔎 Find a lesson'],['#practiceSection','🧪 Troubleshooting'],['#glossarySection','📖 Glossary'],['#interviewSection','💼 Interviews']]
  .map(([h,t])=>'<a href="'+h+'" data-qnav="'+h+'">'+t+'</a>').join('');
 home.prepend(nav);
 nav.querySelectorAll('[data-qnav]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=$(a.dataset.qnav);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}));
}
/* Mobile Home button handler (button added in index.html). */
$$('.mobile-nav button').forEach(b=>{if(b.dataset.nav==='home')b.onclick=()=>{const hb=$('#homeBtn');if(hb)hb.click()}});
/* Cert objective labs: original practical labs mapped to official objective
   AREAS for every cert path. Not copied exam content; check official blueprint. */
const CERT_LABS={
 'CCNA 200-301':['Build a 2-VLAN LAN with trunk + inter-VLAN routing; prove with show vlan/trunk/route','Subnet a /24 for 4 departments (VLSM); verify gateway/DNS from each VLAN','Configure OSPF between two routers; break a link and prove reconvergence','Apply an ACL + port security; prove allowed/denied traffic with pings'],
 'CCNP Enterprise':['Design dual-homed branch with route summarisation and filtering; prove failover','Implement VRF-lite segmentation; prove isolation between VRFs','Tune OSPF/BGP policy; capture convergence time and evidence','Automate config backup + compliance check with a script; review diff'],
 'AZ-802':['Promote a DC, verify replication and FSMO roles; simulate DC loss','Configure DHCP failover + DNS scavenging; prove lease behaviour','Hyper-V VM with checkpoints vs backup: restore both ways and compare','Hybrid join a device; prove Entra + AD state with dsregcmd'],
 'AZ-800 / AZ-801':['Install AD DS/DNS/DHCP roles; document dependencies','Configure file services with ABE + quotas; prove effective access','Perform a system-state backup and isolated restore','Harden a server: firewall, audit policy, patch ring, verify'],
 'MCSA / MCSE':['Build a small domain: OUs, groups, GPO, drive maps; prove with gpresult','DNS/DHCP design with reservations and failover','PowerShell inventory script exported to CSV with error handling','File/print services with least-privilege shares; test as three users'],
 'AZ-900':['Map shared responsibility for IaaS/PaaS/SaaS in a table with examples','Create resource groups + tags + budget alert in a sandbox; prove cost view','Compare regions/AZs: design for one AZ failure','Governance: policy that denies public storage; prove denial'],
 'AZ-104':['VNet with subnets, NSG, route table; prove allowed/denied flows','VM backup + restore to a new VM; measure time','RBAC: custom role with least privilege; prove denied actions','Monitor: alert on CPU + log query; prove alert fired'],
 'SC-300':['Conditional Access in report-only, then enforce for a pilot group','MFA registration campaign + break-glass account test','Access review for a privileged group; document decisions','Workload identity with scoped permissions; prove denied scope'],
 'MD-102':['Autopilot-style enrolment checklist; compliance policy proof','Update ring pilot→broad with reporting','Deploy an app with detection rule; prove install state','Retire vs wipe decision table tested on a spare device'],
 'CompTIA A+':['Diagnose no-boot, no-network, slow-PC cases with a written method','Replace/upgrade RAM+SSD in a disposable machine or simulator; verify','Windows account, permissions and recovery options lab','Ticket documentation: symptom, evidence, fix, user confirmation'],
 'CompTIA Network+':['Cable/switch/router LAN build with IP plan and verification matrix','DNS/DHCP failure diagnosis with dig/ipconfig evidence','Wireless survey: channels, roaming, WPA3 settings','Packet capture: identify DNS, TCP handshake, TLS in Wireshark'],
 'CompTIA Security+':['Phishing triage: headers, URL, attachment verdict with evidence','Harden a VM: patch, firewall, least privilege, audit logs','Incident tabletop: isolate, preserve, communicate, recover','Backup + restore drill with ransomware assumptions'],
 'CompTIA Server+':['RAID capacity + failure simulation; rebuild decision','Server patch window with rollback and service verification','Storage performance diagnosis: queue, latency, capacity separately','HA failover with fencing; prove no split-brain'],
 'RHCSA EX200':['Users/groups/permissions/ACL lab with verification as each user','systemd service create, enable, journal diagnosis','LVM extend filesystem online; prove with df/lsblk','SELinux/firewalld: allow a service port correctly, prove denial otherwise'],
 'LFCS':['Shell file operations, links, archives with hash verification','Process/service management and log analysis','Network config + troubleshooting from CLI only','Storage: partitions, LVM, mount persistence across reboot'],
 'CKA':['Deploy app with probes, requests/limits; break and fix readiness','Service + ingress routing proof with curl from another pod','Node drain + reschedule; prove PodDisruptionBudget behaviour','RBAC least-privilege service account; prove denied verbs'],
 'AWS Cloud Practitioner / SysOps':['IAM user/group/policy least-privilege lab with denied-action proof','VPC subnets, route tables, security groups; flow proof','CloudWatch alarm + log insight query; prove alert','Backup plan + restore drill; cost budget alert proof'],
 'ITIL':['Write incident, problem, change and request records for one scenario','Priority matrix + SLA clock exercise with escalation','Emergency change record with retrospective approval','Continual improvement register: measure, action, owner, date']
};
function injectCertLabs(){
 const detail=$('#certDetail');if(!detail||detail.querySelector('.cert-labs'))return;
 const title=(detail.querySelector('h3')||{}).textContent||'';
 const name=Object.keys(CERT_LABS).find(k=>title.startsWith(k));if(!name)return;
 const div=document.createElement('div');div.className='cert-labs';
 div.innerHTML='<h4>Hands-on labs for the official objective areas (original Academy labs)</h4>'+
  '<p class="muted">Built to practise the objective areas in the official blueprint linked above — original scenarios, not exam questions. Always check the current official objectives before booking.</p>'+
  '<ol>'+CERT_LABS[name].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 const exam=$('#certExam');if(exam&&exam.parentElement)exam.parentElement.before(div);else detail.append(div);
}
const certDetail=$('#certDetail');
if(certDetail){new MutationObserver(()=>injectCertLabs()).observe(certDetail,{childList:true});injectCertLabs()}
/* Feedback: copy instead of leaving to GitHub. */
const form=$('#feedbackForm');
if(form&&!$('#feedbackCopy')){
 const b=document.createElement('button');b.type='button';b.id='feedbackCopy';b.className='chip-btn';b.textContent='Copy feedback instead';
 b.onclick=async()=>{const d=($('#feedbackDetails')||{}).value||'';try{await navigator.clipboard.writeText(d);b.textContent='Copied ✓'}catch{b.textContent='Select and copy the text above'}};
 form.append(b);
}
/* Term outputs/teach for new enterprise commands. */
if(typeof TERM_OUTPUT!=='undefined'){
 Object.assign(TERM_OUTPUT,{
  'get-mgauditlogsignin -top 5':'CreatedDateTime  UserPrincipalName     Status\nToday            learner@example.com   Success\n(Simulated tenant data.)',
  'get-mgdevicemanagementmanageddevice -top 5':'DeviceName    ComplianceState  OperatingSystem\nLAPTOP-01     compliant        Windows\n(Simulated tenant data.)',
  'get-windowsupdatelog':'WindowsUpdate.log generated on Desktop (simulated).',
  'schtasks /query /tn "academylab"':'TaskName: AcademyLab\nStatus: Ready\nNext Run Time: tomorrow 02:00 (simulated)',
  'bash -n script.sh':'(no output: syntax OK, simulated)',
  'echo $?':'0',
  'start-transcript -path .\\lab-transcript.txt':'Transcript started (simulated).',
  'python3 -c "import csv,json;print(csv,json)"':'<module csv> <module json> (simulated)',
  'get-process | sort-object cpu -descending | select-object -first 5':'CPU  ProcessName\n 42  Code\n 18  chrome',
  'get-service | where-object status -eq running':'Status  Name\nRunning Spooler\nRunning WinDefend',
  'get-physicaldisk | select-object friendlyname,healthstatus':'FriendlyName  HealthStatus\nSSD-01        Healthy',
  'get-pnpdevice -presentonly | where-object status -ne ok':'(no problem devices, simulated)',
  'get-windowsfeature | where-object installed':'[X] AD-Domain-Services\n[X] DNS\n[X] DHCP'
 });
}

/* Concept maps: a marker travels smoothly node to node (never jumps),
   pausing on each box so the workflow direction is clear. */
(function(){
 const region=document.querySelector('#conceptVisual');if(!region)return;
 let raf=null,token=0;
 const reduced=()=>{try{return JSON.parse(localStorage.getItem('sysadmin-academy-packetMotion'))===false}catch{return false}}; // same Motion toggle as packet; OS reduced-motion no longer hides travel
 function travel(){
  const my=++token;cancelAnimationFrame(raf);
  region.querySelectorAll('.concept-dot').forEach(d=>d.remove());
  const nodes=[...region.querySelectorAll('.concept-node')];
  if(reduced()||nodes.length<2||region.hidden)return;
  const dot=document.createElement('div');dot.className='concept-dot';dot.setAttribute('aria-hidden','true');
  region.appendChild(dot);
  const centre=el=>{const r=el.getBoundingClientRect(),c=region.getBoundingClientRect();
   return[r.left-c.left+r.width/2,Math.max(24,r.top-c.top-6)]};
  let i=0;const dirs=['▶','↘','▼','↙','◀','↖','▲','↗'];
  function leg(){
   if(my!==token||!dot.isConnected)return;
   const a=centre(nodes[i]),b=centre(nodes[i+1]);
   nodes.forEach((n,j)=>n.classList.toggle('travelling',j===i));
   const dist=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const travelMs=Math.max(1500,Math.min(3400,dist*6)); // slow and clear
   const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
   dot.style.opacity='1';dot.textContent='● MOVING '+dirs[Math.round(((ang*180/Math.PI)+360)%360/45)%8];
   const t0=performance.now();
   const frame=now=>{
    if(my!==token||!dot.isConnected)return;
    const raw=Math.min(1,(now-t0)/travelMs),e=raw*raw*(3-2*raw);
    dot.style.left=(a[0]+(b[0]-a[0])*e)+'px';dot.style.top=(a[1]+(b[1]-a[1])*e)+'px';
    if(raw<1)raf=requestAnimationFrame(frame);
    else{i++;nodes.forEach((n,j)=>n.classList.toggle('travelling',j===i));dot.textContent='⏸ PAUSED';
     if(i<nodes.length-1)setTimeout(leg,1100);else{dot.textContent='✔ DONE';setTimeout(()=>{if(my===token)dot.remove()},1800)}}
   };
   raf=requestAnimationFrame(frame);
  }
  dot.style.opacity='0';const [x,y]=centre(nodes[0]);dot.style.left=x+'px';dot.style.top=y+'px';
  setTimeout(leg,700);
 }
 new MutationObserver(()=>{clearTimeout(travel._t);travel._t=setTimeout(travel,350)})
  .observe(region,{childList:true,attributes:true,attributeFilter:['hidden']});
})();
})();
