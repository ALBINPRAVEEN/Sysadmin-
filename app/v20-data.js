'use strict';
/* v20 data fixes: same-topic distractors, real varied lab commands/output,
   interleaving, deeper teaching, advanced practical labs per module,
   enterprise job lessons, real scripting, hard solo capstone.
   Original content. Loaded after college.js, before weeks.js. */
(function(){
const hash=(id,salt=0)=>{let h=(id+1)*2654435761^(salt*40503);h^=h>>>13;h=Math.imul(h,1274126177);return (h^(h>>>16))>>>0};
const posFor=(id,n=4)=>hash(id,7)%n;
function setOptions(l,distractors){
 const answer=l.quiz.opts[l.quiz.a];
 const clean=[...new Set(distractors)].filter(d=>d&&d!==answer).slice(0,3);
 const FILLERS=['The evidence given does not support that conclusion.','That conclusion needs evidence that is not in this case.','That reverses what the evidence actually shows.'];while(clean.length<3)clean.push(FILLERS[clean.length]);
 const opts=clean.slice();const p=posFor(l.id);opts.splice(p,0,answer);
 l.quiz.opts=opts;l.quiz.a=p;
}
/* ---- 1. Same-topic distractors ---- */
const topicByTitle=new Map();
for(const g of EXPANSION_GROUPS)for(const t of g.topics)topicByTitle.set(g.name+'|'+t[0],{g,t});
for(const l of LESSONS.filter(x=>x.module&&!x.practiceOnly)){
 const hit=topicByTitle.get(l.module+'|'+l.title);
 if(hit){
  const {g,t}=hit;const i=g.topics.indexOf(t);
  // Wrong-turn statements from the SAME module: plausible, on-topic, wrong.
  const ds=[t[4],g.topics[(i+3)%g.topics.length][4],g.topics[(i+11)%g.topics.length][4]];
  setOptions(l,ds);
 }
}
for(const s of PRACTICE_SERIES){
 const answers=s.cases.map(c=>String(c.answer));
 s.cases.forEach((c,k)=>{
  const id=LESSONS.findIndex(l=>l.practiceKey===s.key&&l.practiceIndex===k);
  if(id<0)return;const l=LESSONS[id];
  // Distractors are real answers to other cases in the same series (same skill).
  const ds=[];for(let step=1;ds.length<3&&step<20;step++){const v=answers[(k+step*7)%20];if(v!==String(c.answer)&&!ds.includes(v))ds.push(v)}
  setOptions(l,ds);
 });
}
/* Animated lessons: seeded shuffle (no id%4 pattern), length-balance options. */
for(const l of LESSONS.filter(x=>!x.module&&!x.practiceOnly)){
 const answer=l.quiz.opts[l.quiz.a];
 let ds=l.quiz.opts.filter((_,i)=>i!==l.quiz.a);
 /* No length padding: padded distractors leaked the answer (only the correct option was plain). */
 setOptions(l,ds);
}
/* ---- 2. Lab commands: fix broken, diversify, topic-match ---- */
const FIX_CMD={
 'ip route get 192':'ip route get 192.168.1.1',
 'curl localhost succeeds':'curl -I http://localhost:8080/',
 'grep app':'grep -n "ERROR" /var/log/app.log',
 "find -name '*":"find /srv -name '*.log' -mtime +30",
 'find -name *':"find /srv -name '*.log' -mtime +30",
 'stat':'stat notes.txt','uniq':'sort access.log | uniq -c','systemctl':'systemctl status app.service',
 'ps state Z':'ps aux | awk \'$8 ~ /Z/\'',
 'curl localhost':'curl -I http://localhost:8080/',
 'ping gateway':'ping 192.168.1.1',
 'eventlog':'Get-WinEvent -LogName Security -MaxEvents 5',
 'get-eventlog':'Get-WinEvent -LogName Security -MaxEvents 5',
 'dsregcmd':'dsregcmd /status',
 'openssl':'openssl s_client -connect app.example.test:443 -servername app.example.test',
 'traceroute':'traceroute 1.1.1.1',
 'arp':'ip neigh',
 'top':'ps aux --sort=-%cpu',
 'gpresult':'gpresult /r',
 'get-windowsfeature':'Get-WindowsFeature | Where-Object Installed',
 'test-netconnection':'Test-NetConnection server01 -Port 443',
 'curl':'curl -I https://example.com',
 'netstat':'ss -tuln'
};
const TOPIC_CMD=[
 [/cpu|core|thread|processor/i,'powershell','Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors'],
 [/ram|memory module|dimm/i,'powershell','Get-CimInstance Win32_PhysicalMemory | Select-Object Capacity,Speed'],
 [/tpm|secure boot|uefi|firmware/i,'powershell','Get-Tpm | Select-Object TpmPresent,TpmReady'],
 [/kubernetes|pod|deployment/i,'bash','kubectl get pods -n lab -o wide'],
 [/ssh|key pair|known_hosts/i,'bash','ssh -v learner@lab01.example.test'],
 [/ipv6|ndp|slaac/i,'bash','ping6 -c 4 fe80::1%eth0'],
 [/mail|mx|spf|dkim|dmarc|smtp/i,'bash','dig example.com MX +short'],
 [/entra|conditional access|mfa|sign-in/i,'powershell','Get-MgAuditLogSignIn -Top 5'],
 [/intune|autopilot|compliance|enrol/i,'powershell','Get-MgDeviceManagementManagedDevice -Top 5'],
 [/defender|antivirus|edr/i,'powershell','Get-MpComputerStatus'],
 [/wsus|patch|update ring/i,'powershell','Get-WindowsUpdateLog'],
 [/dns/i,'bash','dig example.com A +short'],
 [/dhcp/i,'bash','journalctl -u dhcpd -n 20 --no-pager'],
 [/vlan|trunk/i,'cisco','show vlan brief'],
 [/ospf/i,'cisco','show ip ospf neighbor'],
 [/bgp/i,'cisco','show ip bgp summary'],
 [/spanning|stp/i,'cisco','show spanning-tree'],
 [/wireless|wi-fi|802\.11/i,'bash','iw dev wlan0 link'],
 [/firewall|nft|ufw/i,'bash','sudo nft list ruleset'],
 [/certificate|tls|pki/i,'bash','openssl s_client -connect app.example.test:443 -servername app.example.test'],
 [/backup|restore|snapshot|retention/i,'bash','restic snapshots --latest 5'],
 [/raid|storage|disk|volume/i,'bash','lsblk -f'],
 [/docker|container|image/i,'bash','docker ps -a'],
 [/terraform/i,'bash','terraform plan'],
 [/ansible/i,'bash','ansible all -m ping'],
 [/git|branch|commit/i,'bash','git status --short --branch'],
 [/python/i,'bash','python3 --version'],
 [/powershell|pipeline|cmdlet/i,'powershell','Get-Service | Where-Object Status -eq Running'],
 [/active directory|domain|group policy|gpo/i,'powershell','Get-ADUser -Identity learner -Properties MemberOf'],
 [/sql|database|query|table/i,'sql','SELECT id, name FROM devices;'],
 [/prometheus|metric|alert|slo|error budget/i,'bash','curl -s "http://localhost:9090/api/v1/query?query=up"'],
 [/log|event|siem|detection/i,'powershell','Get-WinEvent -LogName Security -MaxEvents 5'],
 [/process|cpu|memory/i,'bash','ps aux --sort=-%cpu | head'],
 [/permission|acl|umask|mode/i,'bash','stat -c "%a %A %n" notes.txt'],
 [/cron|schedule/i,'bash','crontab -l'],
 [/service|systemd/i,'bash','systemctl status app.service'],
 [/route|routing|gateway/i,'bash','ip route show'],
 [/subnet|ipv4|address/i,'bash','ip -brief addr show eth0']
];
function outputFor(l,cmd){
 const ev=l.evidence||'';
 const tool=cmd.split(' ')[0].toLowerCase();
 const head={
  ip:'2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n    inet 192.168.1.42/24 brd 192.168.1.255 scope global dynamic eth0',
  ss:'Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port\ntcp   LISTEN 0      4096       0.0.0.0:22          0.0.0.0:*',
  dig:';; ANSWER SECTION:\nexample.com.  300  IN  A  203.0.113.10\n;; (203.0.113.10 is a documentation example address)',
  ping:'64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=0.8 ms\n64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=0.9 ms',
  ping6:'64 bytes from fe80::1: icmp_seq=1 ttl=64 time=0.7 ms',
  curl:'HTTP/1.1 200 OK\nContent-Type: text/html\n(simulated lab service)',
  kubectl:'NAME        READY   STATUS    RESTARTS   AGE\nweb-7d9f    1/1     Running   0          2h',
  docker:'CONTAINER ID  IMAGE         STATUS       PORTS\n2a1b          nginx:alpine  Up 2 hours   127.0.0.1:8080->80/tcp',
  restic:'ID        Time                 Host        Tags        Paths\n9f3a21c4  2027-01-01 02:00:00  academy-lab             /srv/data',
  systemctl:'● app.service - Academy App\n   Active: active (running)\n   Main PID: 1234 (app)',
  journalctl:'Jan 01 09:00:01 academy-lab app[1234]: started\nJan 01 09:00:02 academy-lab app[1234]: listening on 8080',
  'get-winevent':'TimeCreated  Id  Message\n-----------  --  -------\nToday        4624  An account was successfully logged on.',
  'get-service':'Status  Name\nRunning Spooler\nRunning WinDefend',
  'get-mguser':'DisplayName  UserPrincipalName      AccountEnabled\nLab User     learner@example.com    True',
  show:'VLAN Name        Status    Ports\n1    default     active    Gi0/1, Gi0/2\n10   users       active    Gi0/3',
  select:'id | name\n---+--------\n 1 | laptop-01\n(1 row, simulated)',
  stat:'  File: notes.txt\n  Size: 512        Blocks: 8\nAccess: (0640/-rw-r-----)  Uid: (1000/learner)  Gid: (1000/learner)',
  lsblk:'NAME   FSTYPE SIZE MOUNTPOINTS\nsda    ext4    80G /\nsdb    ext4   200G /srv',
  df:'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        80G   42G   35G  55% /',
  free:'               total        used        free      available\nMem:            15Gi       6.2Gi       2.1Gi        8.1Gi',
  ps:'USER  PID %CPU %MEM STAT COMMAND\nlearner 1234  2.1  1.0 S    app',
  git:'## main...origin/main\n(nothing to commit, working tree clean)',
  terraform:'Plan: 0 to add, 0 to change, 0 to destroy. (simulated)',
  ansible:'lab01 | SUCCESS => { "ping": "pong" } (simulated)',
  openssl:'Protocol: TLSv1.3\nVerify return code: 0 (ok) (simulated lab certificate)',
  ssh:'debug1: Connecting to lab01.example.test port 22\ndebug1: Connection established. (simulated — no real connection)'
 }[tool]||'Simulated read-only output from the fictional lab machine.';
 return head+(ev?'\n\nEvidence to interpret: '+ev:'')+'\n\nRead the output, decide what it proves, then answer the quick check.';
}
const cmdCount={};
for(const l of LESSONS){
 l.lab.goal=l.lab.goal.map(g=>FIX_CMD[g]||FIX_CMD[g.toLowerCase()]||g);
 if(l.conceptOnly){
  let cmd=l.lab.goal[0];
  const generic=['ip addr show eth0','Get-WinEvent -LogName Security -MaxEvents 5','systemctl status app.service','git status','python3 --version','hostname','whoami','Get-Service','restic snapshots --latest 5','curl -s "http://localhost:9090/api/v1/query?query=up"','kubectl get pods -n lab -o wide','cat /proc/mdstat'];
  if(generic.includes(cmd)||cmdCount[cmd]>14){
   const hit=TOPIC_CMD.find(([re])=>re.test(l.title+' '+(l.principle||'')));
   if(hit){l.lab.title=hit[1];cmd=hit[2]}
  }
  // Diversify repeated drill commands with the case's own numbers.
  if(l.practiceOnly&&l.practiceArgs){
   const a=l.practiceArgs;
   if(cmd==='ip addr show eth0'&&a.ip)cmd='ip addr show eth0 # '+a.ip+'/'+(a.p||24);
   if(cmd.startsWith('restic'))cmd='restic snapshots --latest '+(3+(l.practiceIndex%5));
   if(cmd.includes('9090'))cmd='curl -s "http://localhost:9090/api/v1/query?query='+['up','rate(http_requests_total[5m])','node_filesystem_avail_bytes','process_resident_memory_bytes'][l.practiceIndex%4]+'"';
   if(cmd.startsWith('kubectl get pods'))cmd='kubectl get pods -n lab -o wide # case '+(l.practiceIndex+1);
   if(cmd==='cat /proc/mdstat')cmd='cat /proc/mdstat # array md'+(l.practiceIndex%3);
  }
  cmdCount[cmd]=(cmdCount[cmd]||0)+1;
  l.lab.goal=[cmd];
  l.lab.output=outputFor(l,cmd);
  const toolKey=cmd.split(' ')[0].toLowerCase();const teachText=(typeof TOOL_TEACH!=='undefined'&&TOOL_TEACH[toolKey])||'This read-only command shows information and changes nothing. Read every line before answering.';l.lab.teach=[teachText];
 }
}
/* SSH / IPv6 / email / Entra lab-skill alignment for core lessons */
for(const l of LESSONS){
 if(/ssh/i.test(l.title)&&!l.lab.goal.some(g=>/^ssh/.test(g))){l.lab.goal=['ssh -v learner@lab01.example.test',...l.lab.goal].slice(0,3);l.lab.output=outputFor(l,l.lab.goal[0])}
 if(/ipv6/i.test(l.title))l.lab.goal=l.lab.goal.map(g=>g.replace('ping 8.8.8.8','ping6 -c 4 fe80::1%eth0').replace('ping -c 4 8.8.8.8','ping6 -c 4 fe80::1%eth0'));
}
/* ---- 3. Deeper teaching on every card/drill (enterprise depth) ---- */
const DEEP={
 'Computer hardware and desktop diagnostics':'Enterprise depth: fleet decisions use warranty, failure-rate and total-cost data, not one machine. Standardise models, keep spares, and record asset, serial and encryption recovery state before repair.',
 'Linux files and shell tools':'Enterprise depth: the same tools run in scripts and CI. Quote variables, check exit codes, and prefer read-only inspection before any change on a production host.',
 'Linux process and service operations':'Enterprise depth: service health is proven by logs, dependencies and a synthetic check, not by "active (running)" alone. Know the rollback before the restart.',
 'Linux networking and access operations':'Enterprise depth: change one variable at a time, capture before/after evidence, and remember management access can be lost by a bad network change — keep a console path.',
 'Enterprise switching and wireless':'Enterprise depth: design for failure — redundant uplinks, storm control, DHCP snooping/dynamic ARP inspection where supported, and a documented VLAN/IP plan.',
 'Enterprise routing and IP design':'Enterprise depth: summarise where topology allows, filter redistribution, authenticate routing adjacencies, and test convergence, not just steady state.',
 'Network services and packet analysis':'Enterprise depth: capture at two points to prove where traffic dies. Time-sync captures and logs (NTP) or correlation is guesswork.',
 'Microsoft 365 and collaboration administration':'Enterprise depth: licence, retention, eDiscovery hold and guest lifecycle are governance, not just admin clicks. Changes need owner, scope and review date.',
 'Identity and defensive security engineering':'Enterprise depth: phishing-resistant MFA, tiered admin, just-in-time elevation and monitored break-glass accounts are the baseline, not extras.',
 'Security operations and governance':'Enterprise depth: every alert needs severity, owner, evidence and a closure reason. Tune detections with false-positive data; never silently ignore.',
 'Storage and virtualization administration':'Enterprise depth: capacity, performance and failure domains are separate budgets. A full datastore and a dead host are different incidents with different runbooks.',
 'Backup recovery and high availability':'Enterprise depth: HA without fencing can split-brain. Backups are proven by timed restores into isolation, with credentials an attacker cannot delete.',
 'Active Directory identity administration':'Enterprise depth: protect Tier 0, monitor replication and FSMO health, and treat DC backup/restore as a forest-recovery procedure, not a VM snapshot revert.',
 'Windows Server and AD infrastructure':'Enterprise depth: patch rings, maintenance windows, service dependencies and verified backups decide whether an update is routine or an outage.',
 'Windows desktop and support':'Enterprise depth: standard images/Autopilot, compliance gates and measured update rings beat per-machine heroics at fleet scale.',
 'Linux security and maintenance':'Enterprise depth: patch cadence, CIS-style hardening, audit logging and least-privilege sudo are continuous controls with evidence, not one-time setup.',
 'Containers and Kubernetes operations':'Enterprise depth: requests/limits, probes, PodDisruptionBudgets, network policies and image provenance decide whether a cluster survives a node loss.',
 'Azure AWS and Google Cloud operations':'Enterprise depth: landing zones, policy guardrails, private networking, cost budgets and break-glass access come before workloads.',
 'Automation and infrastructure as code':'Enterprise depth: code review, plan output, state locking, secrets management and drift detection make automation safe; unreviewed apply is just faster breakage.',
 'Databases observability and operational practice':'Enterprise depth: SLOs, error budgets, runbooks and blameless post-incident reviews turn monitoring into reliability instead of noise.'
};
for(const l of LESSONS){
 if(l.module&&!l.practiceOnly&&DEEP[l.module]&&!l.concepts.some(c=>c.startsWith('Enterprise depth')))
  l.concepts.push(DEEP[l.module],'Verify like a professional: state what you observed, what it proves, what it does not prove, and the safest next check — before changing anything.');
 if(l.practiceOnly&&!l.concepts.some(c=>c.startsWith('Assumption check')))
  l.concepts.push('Assumption check: name the model assumptions first. In production, verify with real measurements — a correct calculation on wrong inputs is still a wrong decision.');
}
/* ---- 4. New enterprise lessons ---- */
const NN=(...a)=>a.map(s=>s.split('|'));
const SS=(from,to,label,detail)=>({from,to,label,detail});
const QQ=(q,opts,a,why)=>({q,opts,a,why});
let nextId=LESSONS.length;
function addLesson(course,track,level,title,mins,summary,concepts,nodes,steps,onJob,mistake,goal,teach,outputs,quiz,prereq,source,advanced){
 const l=L(track,level,title,mins,summary,concepts,steps,onJob,mistake,
  {title:/^Get-|^Test-|^Connect-/.test(goal[0])?'powershell':/^show /.test(goal[0])?'cisco':'bash',
   prompt:'Advanced practical lab (simulated, safe): read the command guide first, run each command in order, and use the output as evidence. In a real lab, do the same steps on disposable systems and record before/after state.',
   goal,teach,outputs,output:outputs[0],hint:'Start with the first command in the guide above the terminal.'},quiz);
 l.id=nextId++;l.nodes=nodes;l.source=source;l.course=course;if(advanced)l.advancedLab=true;
 LESSONS.push(l);PREREQ[l.id]=prereq;
 const c=COURSES.find(x=>x.code===course);if(c&&!c.ids.includes(l.id))c.ids.push(l.id);
 COURSE_BY_ID.set(l.id,course);
 return l;
}
/* Advanced practical lab for EVERY specialist module */
const ADV={
 'Computer hardware and desktop diagnostics':['SA101','powershell',['Get-ComputerInfo | Select-Object CsModel,OsVersion','Get-PhysicalDisk | Select-Object FriendlyName,HealthStatus','Get-PnpDevice -PresentOnly | Where-Object Status -ne OK'],'A fleet laptop is slow, hot and drops Wi-Fi. Prove which subsystem is at fault before replacing parts.'],
 'Linux files and shell tools':['SA103','bash',['find /srv -name "*.log" -mtime +30 -ls','grep -rn "ERROR" /var/log/app.log | head','stat -c "%a %U %G %n" /srv/app'],'Disk is filling with logs. Find, measure and safely plan cleanup with evidence, not rm -rf.'],
 'Linux process and service operations':['SA402','bash',['systemctl status app.service','journalctl -u app.service -n 50 --no-pager','ss -tlnp | grep 8080'],'Service shows active but users get errors. Prove process, port, logs and dependency health.'],
 'Linux networking and access operations':['SA402','bash',['ip -brief addr show eth0','ip route show','ss -tuln'],'A Linux server lost management access after a change. Diagnose address, route and listening services in order.'],
 'Enterprise switching and wireless':['SA201','cisco',['show vlan brief','show interfaces trunk','show spanning-tree'],'Two VLANs cannot reach their gateway. Prove VLAN, trunk allowed list and STP state hop by hop.'],
 'Enterprise routing and IP design':['SA502','cisco',['show ip route','show ip ospf neighbor','show ip bgp summary'],'A branch prefix vanished. Prove adjacency, route selection and longest-prefix behaviour.'],
 'Network services and packet analysis':['SA301','bash',['dig app.example.test A','tshark -i eth0 -c 5','ss -tin dst 192.168.1.10'],'App is slow only sometimes. Capture evidence at client and server and compare.'],
 'Microsoft 365 and collaboration administration':['SA603','powershell',['Get-MgUser -Top 5','Get-MgAuditLogSignIn -Top 5','Get-MgDeviceManagementManagedDevice -Top 5'],'Mail and Teams fail for one department. Separate licence, identity, device compliance and service health.'],
 'Identity and defensive security engineering':['SA203','powershell',['Get-MgAuditLogSignIn -Top 5','Get-WinEvent -LogName Security -MaxEvents 10','dsregcmd /status'],'Impossible-travel sign-ins for an executive. Contain, preserve evidence, then harden policy.'],
 'Security operations and governance':['SA303','powershell',['Get-WinEvent -LogName Security -MaxEvents 10','Get-MpComputerStatus','Get-Service | Where-Object Status -eq Running'],'EDR alert on a finance PC at 02:00. Run the first hour properly: isolate, evidence, scope, communicate.'],
 'Storage and virtualization administration':['SA501','bash',['lsblk -f','df -h','virsh list --all'],'Datastore at 92% and a VM snapshot chain growing. Prove capacity, performance and failure domain separately.'],
 'Backup recovery and high availability':['SA501','bash',['restic snapshots --latest 5','restic check','cat /proc/mdstat'],'Primary failed during backup. Restore into isolation, prove integrity, measure real RTO.'],
 'Active Directory identity administration':['SA202','powershell',['Get-ADUser -Identity learner -Properties MemberOf','gpresult /r','Get-WinEvent -LogName Security -MaxEvents 5'],'New starter has wrong access on day one. Trace group, OU, policy and effective permission.'],
 'Windows Server and AD infrastructure':['SA401','powershell',['Get-WindowsFeature | Where-Object Installed','Get-Service | Where-Object Status -eq Running','Get-HotFix'],'Patch night broke a server role. Prove role, service, update and rollback path.'],
 'Windows desktop and support':['SA101','powershell',['Get-ComputerInfo | Select-Object CsModel,OsVersion','Get-MpComputerStatus','dsregcmd /status'],'Laptop fleet compliance dropped after an update ring. Prove enrolment, compliance and protection state.'],
 'Linux security and maintenance':['SA402','bash',['systemctl status sshd','journalctl -u sshd -n 30 --no-pager','ss -tlnp | grep 22'],'SSH brute-force noise in logs. Harden without locking yourself out: keys, allow-list, fail2ban-style controls, verify.'],
 'Containers and Kubernetes operations':['SA602','bash',['kubectl get pods -n lab -o wide','kubectl describe deployment web -n lab','kubectl get deployment web -n lab'],'Rollout stuck, pods Pending. Prove scheduling, resources, probes and image pull in that order.'],
 'Azure AWS and Google Cloud operations':['SA601','bash',['az vm list -o table','az network vnet list -o table','aws ec2 describe-instances --max-results 5'],'Cloud bill spiked and a VM is unreachable. Prove identity, network, cost and guardrails.'],
 'Automation and infrastructure as code':['SA403','bash',['git status --short --branch','terraform plan','ansible all -m ping'],'A plan wants to replace production. Review diff, state, secrets and rollback before apply.'],
 'Databases observability and operational practice':['SA503','sql',['SELECT id, name FROM devices;','SELECT count(*) FROM devices;','curl -s "http://localhost:9090/api/v1/query?query=up"'],'SLO burning fast. Prove SLI, error budget, saturation and the safest mitigation.']
};
for(const g of EXPANSION_GROUPS){
 const spec=ADV[g.name];if(!spec)continue;
 const [course,,goal,scenario]=spec;
 const lastCard=LESSONS.filter(l=>l.module===g.name&&!l.practiceOnly).at(-1);
 addLesson(course,g.track,'Advanced','Advanced practical lab: '+g.name,25,
  scenario+' Enterprise standard: evidence first, one change at a time, verified rollback.',
  ['Scenario: '+scenario,
   'Method: baseline → hypothesis → read-only evidence → smallest safe change → verify → document. Never skip the baseline.',
   DEEP[g.name]||'Enterprise depth: prove impact, scope and rollback before changing production.',
   'Deliverable: a ticket-grade record with symptom, scope, evidence, root cause, fix, verification and prevention.'],
  NN('Symptom|reported','Evidence|read-only checks','Decision|smallest safe change','Verify|prove + document'),
  [SS(0,1,'Baseline','Record current state and scope: who is affected, since when, what changed recently.'),
   SS(1,1,'Gather evidence','Run the lab commands in order. Each output must prove or rule out one hypothesis.'),
   SS(1,2,'Decide','Choose the smallest reversible change that fits the evidence. State the rollback first.'),
   SS(2,3,'Verify and document','Prove the fix from the user side, watch for side effects, then write the record.')],
  'This is the difference between a technician and an engineer: reproducible evidence and a safe change.',
  'Changing three things at once, then not knowing which one fixed (or broke) it.',
  goal,goal.map(c=>'Read-only evidence command: '+c+' — run it, read every line, note what it proves.'),
  goal.map(c=>outputFor({evidence:scenario},c)),
  QQ('In this lab, what must exist before you make any change?',
   ['A baseline, a hypothesis, and a rollback plan','A reboot scheduled first','Admin rights for every user','A replacement device on order'],0,
   'Baseline + hypothesis + rollback is the enterprise change discipline.'),
  lastCard?[lastCard.id]:[g.prereq],g.source,true);
}
/* Deeper job / enterprise lessons */
const JOB=[
 ['SA302','workflow','Major incident: command, comms and post-incident review',14,'Run a multi-team outage like a professional: roles, cadence, evidence, honest updates.',
  ['Declare severity by impact. Assign incident lead, technical lead and communications owner as incident scale permits.',
   'Update on a fixed cadence even when the update is "still investigating, next update in 30 minutes". Silence destroys trust.',
   'Freeze unrelated changes during a major incident. Every action is logged with time and owner.',
   'Post-incident review is blameless and specific: timeline, root cause, contributing factors, actions with owners and dates.'],
  ['hostname','whoami'],QQ('During a major incident, what builds the most trust with users?',
   ['Promising a fix time you do not know','Regular honest updates on a fixed cadence','Silence until it is fixed','Blaming the vendor immediately'],1,
   'Predictable honest communication beats optimistic guesses.'),[1483],'https://www.atlassian.com/incident-management/incident-response'],
 ['SA302','workflow','Onboarding and offboarding: joiner, mover, leaver',12,'Access done right on day one and removed completely on the last day.',
  ['Joiner: account, groups by role, device enrolment, MFA, licences — ready before start time, verified with the user.',
   'Mover: when role changes, remove old access first, then add new. Access creep is a security finding waiting to happen.',
   'Leaver: disable sign-in immediately, revoke sessions/tokens, transfer mailbox/files per policy, recover devices, remove guests and app access.',
   'Shared accounts destroy accountability. Every action must trace to a person.'],
  ['whoami','Get-Service'],QQ('An employee leaves today. What is the first access action?',
   ['Delete their files','Disable sign-in and revoke sessions immediately','Wait a week in case they return','Change the shared admin password only'],1,
   'Disable and revoke first; data transfer follows policy afterwards.'),[1484],'https://learn.microsoft.com/en-us/entra/id-governance/what-are-lifecycle-workflows'],
 ['SA202','windows','Entra Conditional Access and MFA in depth',14,'Policy design that protects without locking everyone out.',
  ['Conditional Access evaluates user, device, location and sign-in risk, then allows, blocks, or requires MFA/compliant device.',
   'Report-only mode first: see who would be blocked before enforcing. Exclusions are documented and time-limited.',
   'Maintain at least two protected cloud-only emergency access accounts, use independent phishing-resistant authentication, exclude them from lockout-prone policies as appropriate, monitor all use and test regularly.',
   'Phishing-resistant MFA (passkeys/FIDO2) for admins; number-matching push for everyone else.'],
  ['dsregcmd /status','Get-MgAuditLogSignIn -Top 5'],QQ('Before enforcing a new Conditional Access policy, you should…',
   ['Enforce immediately for all users','Run it in report-only and review who would be blocked','Exclude all executives forever','Disable MFA to avoid complaints'],1,
   'Report-only proves impact before enforcement.'),[1485],'https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview'],
 ['SA202','windows','Intune compliance, update rings and app deployment',14,'Fleet health proven by compliance data, not hope.',
  ['Compliance policies check encryption, OS version and jailbreak state; Conditional Access can block non-compliant devices.',
   'Update rings: pilot group first, then broad, with deadlines and restart rules users can predict.',
   'App deployment: required vs available, detection rules prove install success, supersedence replaces old versions cleanly.',
   'Retire removes company data; wipe erases the device. Confirm ownership before choosing.'],
  ['dsregcmd /status','Get-MgDeviceManagementManagedDevice -Top 5'],QQ('A phone cannot get email after enrolment. First check?',
   ['Compliance state in Intune','The user password length','Wi-Fi channel','Mailbox size'],0,
   'Non-compliant devices are commonly blocked from mail by policy.'),[1486],'https://learn.microsoft.com/en-us/mem/intune/protect/device-compliance-get-started'],
 ['SA603','windows','Microsoft 365 mail flow and message trace',13,'Prove where a message went: accepted, filtered, delivered, or rejected — with evidence.',
  ['Message trace shows the path and final status. Start there before changing rules.',
   'SPF checks authorized sending hosts, DKIM verifies signed message data, and DMARC evaluates alignment to the visible From domain. Receiver policy determines handling; passing checks does not prove a message is safe.',
   'Transport rules and connectors change flow tenant-wide — scope narrowly, test, and document owner and expiry.',
   'Shared mailboxes are opened via delegation; nobody signs in as the mailbox.'],
  ['Get-MgUser -Top 5','dig example.com MX +short'],QQ('A user says an external email never arrived. First evidence step?',
   ['Recreate the mailbox','Run a message trace for sender, recipient and time','Disable spam filtering','Ask sender to use personal email'],1,
   'Message trace proves acceptance, filtering or rejection.'),[1487],'https://learn.microsoft.com/en-us/Exchange/monitoring/trace-an-email-message/message-trace-modern-eac'],
 ['SA401','windows','Patch management: WSUS, update rings and maintenance windows',13,'Patch fast enough for security, controlled enough for uptime.',
  ['Rings: test group → pilot → broad, with health checks between rings and a stop rule.',
   'WSUS/Intune/Windows Update for Business all need reporting: compliant, failed, pending restart, unknown.',
   'Maintenance windows, user communication and rollback (uninstall/VM snapshot where appropriate) are part of the patch, not extras.',
   'Zero-day exploited flaws jump the queue: expedite with risk acceptance documented.'],
  ['Get-HotFix','Get-Service | Where-Object Status -eq Running'],QQ('Why patch in rings instead of everyone at once?',
   ['It is slower for no reason','A bad update breaks a pilot group, not the whole company','Microsoft requires it','Users prefer delays'],1,
   'Rings limit blast radius while keeping cadence.'),[35],'https://learn.microsoft.com/en-us/windows/deployment/update/windows-update-overview'],
 ['SA302','workflow','ITIL in practice: incident, problem, change, request',12,'The service-management words every enterprise ticket system uses.',
  ['Incident = unplanned interruption. Problem = underlying cause of incidents. Change = controlled modification. Request = standard service ask.',
   'Emergency changes use an expedited authorization process defined by policy; record the decision, review outcomes and document any permitted exception.',
   'Known-error records stop teams re-diagnosing the same fault every month.',
   'SLA clocks, priority matrices and escalation paths must be visible to the user, not tribal knowledge.'],
  ['hostname','whoami'],QQ('The same printer fault returns monthly. After fixing it again, you should raise…',
   ['Another incident only','A problem record to find the underlying cause','A purchase order immediately','Nothing, it is fixed'],1,
   'Recurring incidents need problem management.'),[1483],'https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1'],
 ['SA303','security','Defender investigation: alert to verdict',14,'Read an endpoint alert like an analyst: process tree, scope, containment, verdict.',
  ['Start with the process tree: parent process, command line, file hash, network connections, other devices with the same hash.',
   'Contain first when active: isolate device, disable account, revoke sessions — while preserving evidence.',
   'Verdict must state true/false positive, scope, root cause and prevention. "Reimaged" alone is not a verdict.',
   'Hunt the same indicator across the fleet before closing. One device is rarely the whole story.'],
  ['Get-MpComputerStatus','Get-WinEvent -LogName Security -MaxEvents 10'],QQ('Defender alerts on one PC. Before closing, you must check…',
   ['Only that PC','Whether the same hash/process appears on other devices','The user wallpaper','Printer status'],1,
   'Scope check across the fleet is mandatory.'),[1488],'https://learn.microsoft.com/en-us/defender-endpoint/investigate-alerts']
];
for(const [course,track,title,mins,summary,concepts,goal,quiz,prereq,source] of JOB){
 addLesson(course,track,'Intermediate',title,mins,summary,concepts,
  NN('Request|user or alert','Check|evidence first','Act|smallest safe step','Verify|prove + record'),
  [SS(0,1,'Understand','Restate the goal and scope in plain words.'),SS(1,1,'Evidence','Run the read-only checks; note what each proves.'),SS(1,2,'Act','Smallest safe, reversible step.'),SS(2,3,'Verify','Prove from the user side and record it.')],
  'Enterprise work is judged on evidence, safety and communication — not speed alone.',
  'Skipping verification and closing on hope.',goal,goal.map(c=>'Read-only check: '+c),
  goal.map(c=>outputFor({evidence:summary},c)),quiz,prereq,source,false);
}
/* Real scripting course content for SA204 */
const SCRIPT=[
 ['PowerShell pipeline: filter, sort, export evidence',['Get-Service | Where-Object Status -eq Running','Get-Process | Sort-Object CPU -Descending | Select-Object -First 5'],'Objects flow through the pipeline; Where-Object filters, Sort-Object orders, Select-Object picks properties. Export-Csv writes evidence you can attach to a ticket.'],
 ['PowerShell safety: -WhatIf, errors and transcripts',['Get-Service -Name Spooler','Start-Transcript -Path .\\lab-transcript.txt'],'Cmdlets supporting ShouldProcess preview with -WhatIf. $ErrorActionPreference and try/catch decide failure behaviour. Transcripts record session input/output within their limitations; treat logs as evidence, not exhaustive proof, and protect sensitive content.'],
 ['Python for sysadmins: files, CSV and JSON',['python3 --version','python3 -c "import csv,json;print(csv,json)"'],'Python reads logs and CSV/JSON exports, transforms them, and writes reports. Use pathlib, context managers and explicit encoding.'],
 ['Bash scripting: loops, tests and exit codes',['bash -n script.sh','echo $?'],'Quote variables, test before acting ([ -f file ]), check exit codes, and use set -euo pipefail carefully in real scripts.'],
 ['Git workflow: branch, commit, review, merge',['git status --short --branch','git log --oneline -5'],'Branch per change, small commits with clear messages, review the diff, merge only after checks pass. Never commit secrets.'],
 ['Scheduling safely: cron and Task Scheduler',['crontab -l','schtasks /query /tn "AcademyLab"'],'Schedules need an owner, logging, overlap protection and a failure alert. A silent scheduled job is a future incident.']
];
for(const [title,goal,concept] of SCRIPT){
 addLesson('SA204','workflow','Intermediate',title,12,concept,
  [concept,'Teach first: read the command guide, predict the output, then run it. Prediction is where learning happens.',
   'Enterprise rule: scripts are code — versioned, reviewed, logged, least-privilege, and safe to re-run (idempotent) where possible.'],
  NN('You|write + predict','Shell|runs safely','Output|evidence','Ticket|attach + explain'),
  [SS(0,1,'Predict','Say what you expect before running anything.'),SS(1,1,'Run read-only','Run the lab commands; compare with your prediction.'),SS(1,2,'Explain','Explain every difference between prediction and output.'),SS(2,3,'Record','Save output as ticket evidence.')],
  'Automation multiplies both skill and mistakes. Preview, log and verify.',
  'Running an untested script against production because it worked once on your PC.',
  goal,goal.map(c=>'Command: '+c+' — predict first, then run.'),goal.map(c=>outputFor({evidence:concept},c)),
  QQ('Before running a new script on production, the professional step is…',
   ['Run it as admin immediately','Preview/dry-run, review, and have rollback + logging','Disable antivirus first','Email it to all users'],1,
   'Preview, review, rollback and logging make automation safe.'),
  [32],{'PowerShell pipeline: filter, sort, export evidence':'https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/04-pipelines','PowerShell safety: -WhatIf, errors and transcripts':'https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters','Python for sysadmins: files, CSV and JSON':'https://docs.python.org/3/library/csv.html','Bash scripting: loops, tests and exit codes':'https://www.gnu.org/software/bash/manual/html_node/Looping-Constructs.html','Git workflow: branch, commit, review, merge':'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging','Scheduling safely: cron and Task Scheduler':'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks'}[title]||'https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/01-getting-started',false);
}
/* Super-hard solo enterprise capstone lessons */
const CAP=[
 ['Capstone I: design a two-site enterprise (solo)',30,'Design HQ + branch: addressing, VLANs, routing, firewall policy, identity, DNS/DHCP, Wi-Fi, guest isolation. Defend every choice.',
  ['Deliverables: topology diagram, IP plan with growth headroom, VLAN/trunk plan, firewall rule matrix (default deny), identity design (groups, MFA, break-glass), backup design with RPO/RTO.',
   'Constraints: no single point of failure for identity or DNS; branch must survive WAN loss for local services; guest traffic never reaches servers.',
   'Grading rubric: correctness 40%, security 25%, resilience 20%, documentation 15%. A design you cannot explain fails.'],
  ['ip route show','show vlan brief']],
 ['Capstone II: build, break and recover (solo)',30,'Build it in isolated VMs/simulator, then survive injected failures: DC loss, disk full, bad patch, ransomware tabletop, WAN cut.',
  ['Prove: AD replication health, DNS/DHCP failover, timed restore from backup into isolation, firewall change with rollback, monitoring alert firing.',
   'Every failure gets a timeline: detection, triage, containment, recovery, verification, prevention.',
   'No production data, no real secrets, snapshots before destructive tests.'],
  ['systemctl status app.service','restic snapshots --latest 5']],
 ['Capstone III: automate, observe, hand over (solo)',30,'Automate the build (IaC/scripts), add SLO dashboards and alerts, then hand over like you are leaving the company.',
  ['Deliverables: versioned automation with review history, runbooks, asset inventory, risk register, cost estimate, handover presentation.',
   'Final defence: explain tradeoffs, limitations and what you would do with double the budget.',
   'Pass standard: another sysadmin could run this environment from your documentation alone.'],
  ['git status --short --branch','terraform plan']]
];
for(const [title,mins,summary,concepts,goal] of CAP){
 addLesson('SA701','workflow','Advanced',title,mins,summary,concepts,
  NN('Design|enterprise','Build|isolated lab','Break|inject failures','Defend|evidence + handover'),
  [SS(0,1,'Design','Write the design and acceptance tests before building.'),SS(1,2,'Build and break','Build, then inject failures one at a time.'),SS(2,2,'Recover','Recover using only your documentation.'),SS(2,3,'Defend','Present evidence, tradeoffs and limitations.')],
  'This is a solo enterprise project: hard on purpose. Finish it and you can prove job-ready skill.',
  'Building without acceptance tests, then declaring success by vibes.',
  goal,goal.map(c=>'Evidence command: '+c),goal.map(c=>outputFor({evidence:summary},c)),
  QQ('What makes this capstone pass?',
   ['It looks impressive in screenshots','Another sysadmin could run it from your documentation, with proven recovery','It uses the most expensive tools','It was finished quickly'],1,
   'Documentation + proven recovery is the professional standard.'),
  [40],{'Capstone I: design a two-site enterprise (solo)':'https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/','Capstone II: build, break and recover (solo)':'https://learn.microsoft.com/en-us/azure/architecture/framework/resiliency/overview','Capstone III: automate, observe, hand over (solo)':'https://developer.hashicorp.com/terraform/tutorials/automation/automate-terraform'}[title]||'https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/',true);
}
CAPSTONE_TASKS.push(
 ['Two-site network design','HQ + branch topology, IP/VLAN plan, routing, firewall matrix, guest isolation, WAN-loss behaviour.'],
 ['Identity hardening proof','MFA/Conditional Access report-only evidence, break-glass test, leaver process timed end-to-end.'],
 ['Failure injection log','DC loss, disk full, bad patch, WAN cut: detection, recovery time, verification for each.'],
 ['Timed restore drill','Restore a service from backup into isolation; record real RTO vs target and data-loss window.'],
 ['Automation with review','Versioned scripts/IaC, plan/diff evidence, secrets handling, rollback demonstration.'],
 ['Observability and SLO','Dashboard + alert that actually fired in a test, error-budget calculation, runbook link.'],
 ['Security incident tabletop','Ransomware scenario: isolate, preserve evidence, communicate, recover, prevent — timed.'],
 ['Handover defence','Inventory, runbooks, risk register, costs, limitations; defend tradeoffs out loud.']
);
/* ---- 4b. Topic-specific diagram on EVERY card/drill (no generic Given/Rule/Decide) ---- */
const TOPIC_ACTORS=[
 [/local account/i,[['This PC','sign-in screen'],['Local account database','SAM on this computer'],['.\\labuser','local account'],['Local groups','rights on this PC only']]],
 [/domain account|active directory|domain controller|kerberos/i,[['Workstation','domain-joined PC'],['Domain controller','AD DS + Kerberos'],['Domain account','one identity, many PCs'],['Group Policy','settings from the domain']]],
 [/entra|conditional access|mfa|multi-factor|password/i,[['User','signs in'],['Entra ID','identity + MFA'],['Conditional Access','allow / block / step-up'],['Cloud app','least-privilege access']]],
 [/intune|autopilot|compliance|enrol/i,[['Device','Windows / macOS / phone'],['Intune','policies + apps + updates'],['Compliance check','encryption + OS version'],['Access decision','compliant or blocked']]],
 [/group policy|gpo/i,[['AD / Intune','policy source'],['OU / device group','who it targets'],['Windows device','applies settings'],['gpresult','proof of what applied']]],
 [/exchange|mailbox|outlook|spf|dkim|dmarc|mail flow/i,[['Sender','composes mail'],['Exchange Online','mailbox + transport'],['SPF / DKIM / DMARC','sender authentication'],['Recipient mailbox','delivered or quarantined']]],
 [/teams|sharepoint|onedrive/i,[['User','opens the app'],['Microsoft 365','identity + licence'],['Team / site','shared files + chat'],['Permissions','who can see what']]],
 [/cpu|core|thread|processor/i,[['Physical cores','execute instructions'],['Threads (SMT)','share core resources'],['Scheduler','assigns runnable work'],['Task Manager','cores vs logical CPUs']]],
 [/ram|memory|pagefile|swap/i,[['Applications','working sets'],['Physical RAM','fast, volatile'],['Pagefile / swap','disk-backed overflow'],['Performance counters','pressure evidence']]],
 [/disk|ssd|nvme|raid|storage|volume|partition/i,[['Disk','physical device'],['Partition / volume','carved space'],['Filesystem','files + folders'],['Health + space','SMART / free-space evidence']]],
 [/printer|print/i,[['Application','print job'],['Print spooler','queue on the PC'],['Printer','renders the page'],['Driver','translates for the model']]],
 [/dns|name resolution/i,[['Client','asks for a name'],['DNS resolver','cache + forwarding'],['Authoritative zone','the record owner'],['IP address','answer used to connect']]],
 [/dhcp|lease|scope|relay|helper/i,[['Client','broadcasts Discover'],['Switch / relay','forwards to server'],['DHCP server','scope of leases'],['Lease','IP + gateway + DNS']]],
 [/vlan|trunk|802\.1q|switch/i,[['Access port','one VLAN, untagged'],['Switch','forwards by MAC + VLAN'],['Trunk port','tagged VLANs'],['Router / SVI','between VLANs']]],
 [/wi-?fi|wireless|ssid|roaming|channel/i,[['Client radio','associates to SSID'],['Access point','airtime + channel'],['Controller / LAN','wired side'],['Roaming','move AP without dropping']]],
 [/firewall|acl|security group|nsg/i,[['Source','who is connecting'],['Firewall rules','allow / deny by port'],['Destination service','the protected app'],['Logs','what was blocked']]],
 [/vpn|ipsec|wireguard|tunnel/i,[['Remote client','outside the office'],['Encrypted tunnel','IPsec / WireGuard'],['VPN gateway','authenticates + routes'],['Internal resources','only allowed subnets']]],
 [/routing|ospf|bgp|gateway|route table/i,[['Router','compares routes'],['Routing table','best next hop'],['Neighbour router','advertised networks'],['Destination network','packet delivered']]],
 [/nat|pat|port forwarding/i,[['Private client','192.168.x.x'],['NAT router','rewrites source + port'],['Translation table','maps replies back'],['Public server','sees public IP']]],
 [/subnet|ipv4|ipv6|cidr|prefix|host capacity|broadcast address/i,[['Network address','first address'],['Usable hosts','assignable range'],['Broadcast address','last address'],['Prefix length','where the split is']]],
 [/certificate|tls|ssl|pki|https/i,[['Browser','validates the chain'],['Server certificate','name + public key'],['Certificate authority','signs identity'],['Encrypted session','TLS keys protect data']]],
 [/backup|restore|rpo|rto|snapshot/i,[['Production data','live state'],['Backup copy','versioned + separate'],['Retention','how far back'],['Test restore','proof it works']]],
 [/permission|acl|chmod|sudo|privilege/i,[['User + groups','who is asking'],['Permission bits / ACL','rwx for owner/group/other'],['File / folder','the protected object'],['Effective access','allow or deny']]],
 [/systemd|service|daemon|journal/i,[['Unit file','how to run it'],['systemd (PID 1)','starts + supervises'],['Daemon process','the running service'],['journalctl','logs + status']]],
 [/ssh|remote shell/i,[['SSH client','private key stays here'],['Host key check','is this the right server?'],['SSH server','authorized public keys'],['Encrypted shell','commands + SFTP']]],
 [/linux|bash|shell|kernel|package/i,[['Shell','your commands'],['Kernel','hardware + processes'],['Filesystem','/etc /home /var'],['Services + logs','systemd + journal']]],
 [/sql|database|query|table/i,[['Application','parameterized query'],['Tables','rows + keys'],['Database engine','join + transaction'],['Result set','only requested rows']]],
 [/docker|container|image/i,[['Image','packaged template'],['Container','running instance'],['Volume','persistent data'],['Host kernel','shared, isolated']]],
 [/kubernetes|pod|deployment/i,[['Deployment','desired replicas'],['Pods','running containers'],['Service','stable access point'],['Worker nodes','run the pods']]],
 [/azure|aws|cloud|virtual machine|hypervisor|vm\b/i,[['Cloud portal / IaC','desired state'],['Virtual network','subnets + rules'],['Virtual machine','guest OS + apps'],['Monitoring + cost','health and spend']]],
 [/git|version control|branch|commit/i,[['Working tree','your edits'],['Commit','recorded snapshot'],['Branch / review','proposed change'],['Main','approved history']]],
 [/powershell|script|automation|ansible|terraform/i,[['Script / config','reviewed desired state'],['Shell / engine','runs each step'],['Target systems','changed safely'],['Output + logs','verify the result']]],
 [/log|monitor|alert|siem|event/i,[['Systems','emit events'],['Log collection','central + timestamped'],['Detection rule','pattern that matters'],['Analyst','investigates the alert']]],
 [/malware|phishing|ransomware|threat|attack/i,[['Attacker','lure or exploit'],['Endpoint protection','block + alert'],['User report','early warning'],['Response','contain + recover']]],
 [/ticket|helpdesk|incident|escalat|triage/i,[['User report','symptom + impact'],['Ticket','priority + owner'],['Diagnosis','evidence first'],['Fix + verify','user confirms']]],
 [/update|patch/i,[['Update source','vendor release'],['Pilot ring','test on a few'],['Fleet','staged rollout'],['Reports','installed or failed']]],
];
function topicActors(l){
 const hay=(l.title+' '+(l.module||'')+' '+l.track);
 for(const [re,nodes] of TOPIC_ACTORS)if(re.test(hay))return nodes.map(n=>[n[0],n[1]]);
 const short=l.title.replace(/\s*[—–-]\s*.*/,'').slice(0,42);
 return [[short,(l.module||l.track)+' topic'],['Evidence in this case','what was observed'],['How '+short+' works','the mechanism'],['Check on the job','verify before changing']];
}
for(const l of LESSONS){
 if(l.conceptOnly&&(!l.steps||!l.steps.length)){
  const a=topicActors(l);
  a[2]=[a[2][0],l.title.slice(0,46)];
  a[3]=[a[3][0],String(l.evidence||l.module||'').slice(0,46)];
  l.nodes=a;
  const ev=String(l.evidence||l.summary||'').slice(0,110);
  l.steps=[
   {from:0,to:1,label:'Look at the evidence: '+ev.slice(0,64),detail:ev+' — what exactly does this show about “'+l.title+'”?'},
   {from:1,to:2,label:'How it works: '+a[1][0]+' → '+a[2][0],detail:(l.principle||l.summary)},
   {from:2,to:3,label:l.practiceOnly?'Work it out, then verify your answer':'Decide what the evidence proves, then verify',detail:l.practiceOnly?('Use the “'+l.title+'” model on these inputs, then answer the quick check and run the lab command to verify.'):('Choose the interpretation this evidence supports, rule out the common wrong turn, then run the lab command and answer the quick check.')}
  ];
 }
}
/* ---- 5. Interleave: no run >5 of same kind/series, prereq-safe ---- */
function interleave(ids){
 const out=[];const pool=[...ids];
 const kind=id=>{const l=lessonById(id);return l.advancedLab?'X':l.practiceOnly?'D':l.module?'C':'A'};
 const series=id=>lessonById(id).practiceKey||lessonById(id).module||'core';
 while(pool.length){
  let pick=pool.findIndex(id=>(PREREQ[id]||[]).every(q=>!pool.includes(q)||out.includes(q)));if(pick<0)pick=0;
  const tail=out.slice(-3);
  const runKind=tail.length===3&&kind(tail[0])!=='A'&&tail.every(id=>kind(id)===kind(tail[0]))?kind(tail[0]):null;
  const tail3=out.slice(-2);
  const runSeries=tail3.length===2&&series(tail3[0])!=='core'&&tail3.every(id=>series(id)===series(tail3[0]))?series(tail3[0]):null;
  if(runKind||runSeries){
   const idx=pool.findIndex(id=>{
    if(runKind&&kind(id)===runKind)return false;
    if(runSeries&&series(id)===runSeries)return false;
    return (PREREQ[id]||[]).every(p=>!pool.includes(p)||out.includes(p));
   });
   if(idx>0)pick=idx;
   else if(idx<0){
    // No ready item breaks the run: pull the prerequisite that unlocks one.
    let best=null;
    for(const id of pool){
     if(runKind&&kind(id)===runKind)continue;
     if(runSeries&&series(id)===runSeries)continue;
     const unmet=(PREREQ[id]||[]).filter(q=>pool.includes(q));
     if(unmet.length&&(!best||unmet.length<best.unmet.length))best={id,unmet};
    }
    if(best){const pi=pool.indexOf(best.unmet[0]);if(pi>0)pick=pi}
   }
  }
  out.push(pool.splice(pick,1)[0]);
 }
 // Advanced labs stay at the end of their course.
 const adv=out.filter(id=>lessonById(id).advancedLab&&lessonById(id).course!=='SA701');
 const rest=out.filter(id=>!adv.includes(id));
 return [...rest,...adv];
}
for(const l of LESSONS)if(l.summary===l.concepts[0])l.concepts[0]='Topic: '+l.title+'.';
for(const c of COURSES)c.ids=interleave(c.ids);
const JOURNEY2=COURSES.flatMap(c=>c.ids);
LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...JOURNEY2);
if(typeof window!=='undefined')window.__V20={total:LESSONS.length};
})();
