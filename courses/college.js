'use strict';
// Original self-directed program. No institutional affiliation or academic credit.
// Foundations should not require advanced courses. Replace inherited, unnecessarily
// specific prerequisite links with the underlying concepts actually needed.
Object.assign(PREREQ,{49:[46,45],57:[42],58:[42],61:[26,27],64:[26,27],65:[41,42],66:[31,55],69:[31,35],78:[4,39]});
for(let id=323;id<=342;id++)PREREQ[id]=[20,21];
for(let id=463;id<=472;id++)PREREQ[id]=[57];
for(let id=103;id<=122;id++)PREREQ[id]=[26];
for(let id=163;id<=182;id++)PREREQ[id]=[63];
for(let id=223;id<=242;id++)PREREQ[id]=[35];
for(let id=243;id<=262;id++)PREREQ[id]=[1487];
for(let id=283;id<=302;id++)PREREQ[id]=[15];
for(let id=403;id<=422;id++)PREREQ[id]=[47];
for(let id=443;id<=447;id++)PREREQ[id]=[32];
for(let id=448;id<=449;id++)PREREQ[id]=[64];
PREREQ[461]=[58];
for(let id=883;id<=902;id++)PREREQ[id]=[27];
for(let id=1443;id<=1462;id++)PREREQ[id]=[58];
Object.assign(PREREQ,{3:[43],4:[1,7],6:[0],7:[1,3],8:[1],12:[3],13:[2,12,22],14:[5],15:[5,14],16:[4],17:[5],18:[5,22],22:[20,21],47:[26,45],48:[22,47],51:[0,2],77:[47],79:[39,58],80:[36,1483]});
for(let id=323;id<=342;id++)PREREQ[id]=[20];
for(let id=723;id<=742;id++)PREREQ[id]=[3];
sorted.length=0;visiting.clear();for(const id of LEARNING_ORDER)visit(id);LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...sorted);
const SEMESTERS=[
 {name:'Start here',summary:'Use a computer, a network, Linux and user accounts safely. No experience needed.'},
 {name:'First IT job skills',summary:'Helpdesk tickets, Windows and Microsoft accounts, scripting basics and campus networks.'},
 {name:'Microsoft 365 and network services',summary:'Email and collaboration, diagnosing network services, and defensive operations.'},
 {name:'Servers and automation',summary:'Windows and Linux servers, repeatable automation, and databases.'},
 {name:'Data, storage and reliability',summary:'Storage, backups, advanced routing, monitoring and reliability.'},
 {name:'Cloud and containers',summary:'Cloud networks and workloads, containers and orchestration.'},
 {name:'Capstone and career',summary:'One documented enterprise lab project, portfolio and interview practice.'}
];
const COURSES=[];
// Early job-skill lessons (appended IDs keep saved progress stable).
function jobLesson(track,level,title,mins,summary,concepts,nodes,steps,onJob,mistake,goal,quiz,prereqs){
 const l=L(track,level,title,mins,summary,concepts,steps,onJob,mistake,
  {title:'powershell',prompt:'Run these read-only commands in the simulated terminal and read the output.',goal,hint:'Start with the command in the guide above the terminal.'},quiz);
 l.nodes=nodes;l.source={'Tickets in practice: priority, updates and escalation':'https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1','Helping users safely: password resets, MFA and remote support':'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sspr-howitworks','Microsoft Entra ID basics: users, groups and sign-in protection':'https://learn.microsoft.com/en-us/entra/fundamentals/whatis','Intune basics: enrol devices, apps, updates and Autopilot':'https://learn.microsoft.com/en-us/mem/intune/fundamentals/what-is-intune','Microsoft 365 admin basics: licences, mail, Teams, SharePoint and OneDrive':'https://learn.microsoft.com/en-us/microsoft-365/admin/admin-overview/about-the-admin-center','Defender basics: antivirus, firewall and attack surface rules':'https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint','macOS, phones and tablets at work':'https://learn.microsoft.com/en-us/mem/intune/enrollment/device-enrollment'}[title]||'https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1';l.id=LESSONS.length;LESSONS.push(l);if(!LEARNING_ORDER.includes(l.id))LEARNING_ORDER.push(l.id);PREREQ[l.id]=prereqs;return l;
}
jobLesson('workflow','Beginner','Tickets in practice: priority, updates and escalation',10,
 'Turn a user report into a clear ticket, set a fair priority, and escalate with evidence.',
 ['Impact means how many people or services are affected. Urgency means how quickly it must be fixed. Priority comes from both.',
  'A good ticket note says: symptom, scope, what you tested, the result, and the next step with an owner.',
  'An SLA is the promised response or fix time. The clock keeps running while the ticket waits, so update the user before it runs out.',
  'Escalate with evidence: what fails, who is affected, what you already ruled out, and what you need from the next team.'],
 N('User|report','Ticket|priority + SLA','You|tests + updates','Next team|escalation'),
 [S(0,1,'Record the ticket','Write the symptom in the user\u2019s words, plus scope: one person, one team, or everyone?'),
  S(1,2,'Set priority','Combine impact and urgency. A whole office offline outranks one slow laptop.'),
  S(2,2,'Test and update','Run one read-only test at a time and add each result to the ticket. Update the user even if the update is "still investigating".'),
  S(2,3,'Escalate with evidence','Send the next team your tests and results, not just "it does not work".')],
 'Clear tickets get fixed faster because nobody has to re-ask the same questions.',
 'Closing a ticket before the user confirms the fix.',
 ['hostname','whoami','Get-Service'],
 Q('One user cannot print, but the whole floor also cannot reach the file server. Which is higher priority?',
  ['The printer, it was reported first','The file server, because impact is much bigger','Both are equal','Neither, wait until tomorrow'],1,
  'Priority combines impact and urgency. A floor-wide outage affects far more people.'),[36]);
jobLesson('workflow','Beginner','Helping users safely: password resets, MFA and remote support',10,
 'Reset accounts and help remotely without ever asking for a password or a code.',
 ['Verify identity before any reset, using your organisation\u2019s process. Never ask a user for their password or MFA code — no real IT team needs it.',
  'MFA re-registration means the user proves identity, then enrols a new authenticator. Remove the old method afterwards.',
  'Remote support needs the user\u2019s consent on screen. Explain what you will do, and end the session when finished.',
  'Repeated lockouts usually mean a saved old password somewhere: a phone, a mapped drive, or a scheduled task.'],
 N('User|locked out','Identity check|verify first','Account|reset + MFA','User|signs in'),
 [S(0,1,'Verify identity','Follow the approved process before touching the account.'),
  S(1,2,'Reset safely','Set a temporary password that must be changed at next sign-in.'),
  S(2,2,'Re-register MFA','Remove the lost method, enrol the new one with the user present.'),
  S(2,3,'Confirm sign-in','Watch the user sign in successfully before closing the ticket.')],
 'Most helpdesk security incidents start with a rushed reset. Slow down and verify.',
 'Asking a user to read out their MFA code "to speed things up".',
 ['whoami','Get-Service','hostname'],
 Q('A caller asks you to reset their password but cannot verify their identity. What do you do?',
  ['Reset it anyway, they sound genuine','Ask for their current password to check','Follow the identity process; do not reset until verified','Ask for their MFA code instead'],2,
  'Identity verification comes first. Never ask for passwords or MFA codes.'),[1483]);
jobLesson('windows','Beginner','Microsoft Entra ID basics: users, groups and sign-in protection',11,
 'Cloud accounts, groups and extra sign-in checks, in plain words.',
 ['Entra ID is Microsoft\u2019s cloud identity service. It holds users, groups and sign-in rules for Microsoft 365 and many apps.',
  'Put people in groups and give the group access. Adding people one by one is how access gets forgotten.',
  'Conditional Access means extra checks when a sign-in looks risky: require MFA, a managed device, or block it.',
  'Keep a break-glass emergency admin account, protected and monitored, so a policy mistake cannot lock everyone out.'],
 N('User|signs in','Entra ID|checks','MFA|second proof','App|access granted'),
 [S(0,1,'Sign-in starts','The user enters their account name and password.'),
  S(1,1,'Risk checks','Entra ID checks location, device and sign-in risk against policy.'),
  S(1,2,'MFA challenge','If policy requires it, the user approves with their authenticator app.'),
  S(1,3,'Access granted','Only after the checks pass does the app open.')],
 'Review the Entra sign-in event, error code and Conditional Access details when a user cannot sign in. Correlate available evidence with the reported symptom.',
 'Giving every user permanent global admin "to save time".',
 ['whoami','dsregcmd /status','hostname'],
 Q('What does Conditional Access do?',
  ['Deletes old accounts','Applies extra checks, like MFA, when a sign-in looks risky','Backs up mailboxes','Installs Windows updates'],1,
  'Conditional Access evaluates each sign-in and can require MFA or a managed device, or block it.'),[31]);
jobLesson('windows','Beginner','Intune basics: enrol devices, apps, updates and Autopilot',11,
 'Manage phones and laptops centrally: enrol, check health, deploy apps and updates.',
 ['Enrolment registers a device with Intune so it can receive settings, apps and updates.',
  'Compliance means "is this device healthy enough?" — encryption on, OS current, no jailbreak. Non-compliant devices can be blocked from email.',
  'Update rings roll Windows updates to a small test group first, then everyone else.',
  'Autopilot sets up a brand-new Windows PC automatically at first sign-in: join, apps and settings without manual imaging.',
  'Retire removes company data and management. Wipe erases the whole device. Know which one you are clicking.'],
 N('New laptop|first sign-in','Autopilot|automatic setup','Intune|apps + updates','User|ready to work'),
 [S(0,1,'Autopilot starts','The new PC recognises its organisation and begins setup.'),
  S(1,2,'Enrols in Intune','The device registers and receives compliance and security settings.'),
  S(2,2,'Apps and updates','Required apps install; update rings keep Windows current.'),
  S(2,3,'Ready','The user signs in to a configured, compliant device.')],
 'If mobile mail is blocked by Conditional Access, check Intune compliance and the related sign-in event. Also investigate service health, account state and the client when appropriate.',
 'Wiping a personal phone when you meant to retire only the company data.',
 ['dsregcmd /status','hostname','whoami'],
 Q('What is the difference between retire and wipe?',
  ['They are the same','Retire removes company data and management; wipe erases the whole device','Wipe only removes email','Retire deletes the user account'],1,
  'Retire is the safe choice for personal devices; wipe is for lost or company-owned devices.'),[1485]);
jobLesson('windows','Beginner','Microsoft 365 admin basics: licences, mail, Teams, SharePoint and OneDrive',11,
 'The tenant, licences and where files actually live.',
 ['A tenant is your organisation\u2019s Microsoft 365 space. A licence gives one user the right to use apps like Outlook, Teams and OneDrive.',
  'A shared mailbox is for a team address like support@ — people open it through their own account, nobody signs in as the mailbox.',
  'OneDrive is personal work files. SharePoint is team sites and libraries. Teams files actually live in SharePoint (channels) or OneDrive (private chats).',
  'Guest access lets outside people into a team or file. Review guests regularly; access should end when the project ends.',
  'Check the Microsoft 365 service health page before deep troubleshooting — sometimes the service, not the user, is down.'],
 N('Admin|licence','User|Outlook + Teams','SharePoint|team files','OneDrive|personal files'),
 [S(0,1,'Assign a licence','Without a licence the user cannot open mail or files.'),
  S(1,2,'Work in Teams','Channel files are stored in the team\u2019s SharePoint site.'),
  S(1,3,'Personal files','Private chat files and personal documents live in OneDrive.'),
  S(0,1,'Check service health','If many users report the same fault, check service health first.')],
 'When a user "lost" a Teams file, look in the channel\u2019s SharePoint library, not in Teams itself.',
 'Sharing a file with "anyone with the link" when it should be named people only.',
 ['Get-MgUser -Top 5','hostname','whoami'],
 Q('Where do files shared in a Teams channel actually live?',
  ['Inside the Teams app only','In the team\u2019s SharePoint site','On the admin\u2019s PC','In the user\u2019s mailbox'],1,
  'Channel files live in SharePoint; private chat files live in the sender\u2019s OneDrive.'),[1485]);
jobLesson('windows','Beginner','Defender basics: antivirus, firewall and attack surface rules',10,
 'Check protection status and read an alert without disabling the protection.',
 ['Microsoft Defender Antivirus scans files and behaviour in real time. Tamper protection stops malware (and frustrated users) turning it off.',
  'The Windows firewall controls which network connections are allowed in and out, per network profile.',
  'Attack surface reduction rules block common malware tricks, like Office macros starting PowerShell.',
  'An alert means "look here", not always "infection confirmed". Read the evidence: file, process, device, and whether it was blocked.'],
 N('File|downloaded','Defender|scans','Alert|evidence','You|investigate'),
 [S(0,1,'File arrives','A download or attachment lands on the device.'),
  S(1,1,'Real-time scan','Defender checks the file and its behaviour before it runs.'),
  S(1,2,'Alert raised','Suspicious behaviour creates an alert with evidence.'),
  S(2,3,'Investigate','You check whether it was blocked, and whether other devices saw it.')],
 'Get-MpComputerStatus is the fastest honest answer to "is antivirus actually on?"',
 'Disabling Defender or the firewall to make an app work, then forgetting to turn it back on.',
 ['Get-MpComputerStatus','Get-Service','hostname'],
 Q('An app will not connect. What is the safe first step?',
  ['Turn off the firewall permanently','Disable Defender','Check which port/rule blocks it and allow only that','Give the user local admin'],2,
  'Allow the specific traffic the app needs. Never remove protection wholesale.'),[1486]);
jobLesson('windows','Beginner','macOS, phones and tablets at work',10,
 'Enrol and support Apple and mobile devices without mixing personal and company data.',
 ['MDM (mobile device management) enrols a phone, tablet or Mac so IT can push Wi-Fi, email and security settings.',
  'Managed apps and data can be removed by IT. Personal photos and messages on a personal device stay personal.',
  'A configuration profile carries settings like Wi-Fi and certificates. Removing the profile removes that access.',
  'Lost device steps: lock it remotely, remove company data, then wipe only if it is company-owned or the policy says so.'],
 N('Phone|personal + work','MDM|enrolment','Profiles|Wi-Fi + email','Company data|removable'),
 [S(0,1,'Enrol','The user signs in and the device registers with management.'),
  S(1,2,'Profiles arrive','Wi-Fi, email and security settings install automatically.'),
  S(2,0,'Work separated','Managed apps hold company data apart from personal apps.'),
  S(1,3,'Leaver or lost','IT removes managed data without touching personal content.')],
 'Most mobile tickets are enrolment, compliance or a removed profile — check management state first.',
 'Wiping a personal phone to remove one work mailbox.',
 ['hostname','whoami','dsregcmd /status'],
 Q('An employee leaves and used their personal phone for work email. What should IT remove?',
  ['Everything on the phone','Only the managed company data and profiles','Their personal photos','Nothing, ever'],1,
  'Remove managed data and access; personal content on a personal device is not IT\u2019s to erase.'),[1486]);


function course(code,term,title,summary,outcomes,prereqs,core,modules,series,project,extra=[],exclude=[]){
 const ids=[...core,...LESSONS.filter(l=>modules.includes(l.module)&&!l.practiceOnly).map(l=>l.id),...LESSONS.filter(l=>series.includes(l.practiceKey)).map(l=>l.id),...extra].filter(id=>!exclude.includes(id));
 const wanted=new Set(ids);const ordered=[...new Set(LEARNING_ORDER.filter(id=>wanted.has(id)))];
 COURSES.push({code,term,title,summary,outcomes,prereqs,ids:ordered,project});
}
const DBOPS=LESSONS.filter(l=>l.module==='Databases observability and operational practice'&&!l.practiceOnly).map(l=>l.id);
course('SA101',1,'Computer systems and desktop support','Hardware, Windows clients and safe diagnostic habits.',
 ['Explain CPU, RAM, storage, boot and device roles.','Use a systematic diagnosis and document meaningful evidence.','Recognize safe recovery and hardware replacement decisions.'],[],[41,50,42,44,65,36],['Computer hardware and desktop diagnostics','Windows desktop and support'],[],
 'Inventory a disposable workstation: document OS, CPU, storage, drivers and three read-only health checks; write a one-page support ticket with symptoms, evidence and verification.');
course('SA102',1,'Network foundations and addressing','From local Ethernet frames to routable IPv4 networks.',
 ['Explain Ethernet, IP, transport and application layers.','Calculate subnet ranges, host capacity and prefix sizes.','Interpret reachability and transfer measurements without overclaiming.'],[],[43,0,1,3,6,2,51,52,7,8],[],['ipv4-hosts','ipv4-network','ipv4-broadcast','ipv4-host-range','prefix-fit','equal-subnets','wire-speed','packet-loss'],
 'Design a two-subnet fictional office. Record network, host range, gateway, DNS and allowed services; test representative reachability in the browser lab.');
course('SA103',1,'Linux shell and file access','Learn shell navigation and foundational Unix authorization.',
 ['Navigate files and inspect metadata without changing data.','Interpret ordinary file permissions and creation masks.','Explain safe privilege use and archive integrity.'],['SA101'],[26,27],['Linux files and shell tools'],['mode-decode','umask-file','umask-dir'],
 'In a disposable Linux VM or mocked filesystem, create a directory plan; document owner/group permissions and show why a restrictive mask is appropriate.');
course('SA104',3,'Relational data and SQL','Learn how structured data, relationships and read queries work.',
 ['Explain tables, keys and transactions.','Read SQL queries and distinguish NULL from zero.','Interpret aggregate and join results.'],['SA103'],[57,82],[],['sql-count','sql-sum','sql-average','sql-join'],
 'Create or sketch a small inventory and ticket database. Include primary/foreign keys and three read-only queries; verify expected results.',DBOPS.slice(0,4));
course('SA201',2,'Campus networking','Switches, VLANs, routing and wireless design.',
 ['Reason about access, trunk and isolation boundaries.','Explain redundancy, loop prevention and link aggregation.','Interpret IPv6 prefix allocation and WLAN behavior.'],['SA102'],[4,5,17,9,10,11,16],['Enterprise switching and wireless'],['ipv6-subnets'],
 'Design a small campus LAN with two VLANs, an uplink and redundant paths. Identify root bridge intent, trunk rules and safe verification.');
course('SA202',2,'Directory and endpoint administration','Windows identity, endpoint policy and network service foundations.',
 ['Distinguish directory identities from device and resource permissions.','Explain domains, OUs, group scopes and policy assignment.','Diagnose directory discovery, DNS and share access.'],['SA101','SA102','SA203'],[31,1485,33,68,1486,1488,1489,34,66,67],['Active Directory identity administration'],['access-intersection'],
 'Draw a fictional directory domain with OUs, groups and role delegation; define DNS requirements and effective share/file permissions; record a verification plan.');
course('SA203',1,'Security principles and identity','Access, encryption, least privilege and mitigation.',
 ['Separate authentication from authorization.','Explain layered security, trust and certificate validation.','Recognize vulnerability and patch priorities.'],['SA101','SA102'],[20,55,21,22,23,72,70],['Identity and defensive security engineering'],[],
 'Build an access matrix for an imaginary business, explain MFA and emergency access, and identify scoped mitigation for three exposures.');
course('SA204',2,'Scripting and task automation','Repeatable tasks, safe scheduling and version history.',
 ['Read simple programming logic and schedules.','Use PowerShell object and shell concepts safely.','Plan repeatable changes with version control.'],['SA103'],[32,64,58],[],[],
 'Write pseudocode or a small read-only inventory script in a disposable environment. Include error handling, a schedule, sample output and change history.',[443,444,445,446,447,448,449,461]);
course('SA301',3,'Network services and diagnostic analysis','Investigate protocol behavior and service failures.',
 ['Interpret TCP sequence and acknowledgement arithmetic.','Explain DNS TTL, service tests and secure remote access.','Determine where evidence supports escalation rather than speculation.'],['SA201','SA203'],[12,13,14,18,54,19,74,75],['Network services and packet analysis'],['tcp-ack','tcp-wrap','dns-ttl'],
 'Complete the DNS, gateway and HTTPS scenarios. Submit a short root-cause report and note which tests cannot establish root cause alone.');
course('SA302',2,'Enterprise support and change control','Operational discipline, prioritization and communications.',
 ['Distinguish incident, request and change.','Document impact, ownership, rollback and verification.','Communicate status and escalation professionally.'],['SA101','SA203'],[1483,1484,37,80,38],[],[],
 'Create tickets for five hypothetical issues, prioritize them, draft a maintenance change, and write a status update with escalation criteria.');
course('SA303',3,'Defensive operations','Security event interpretation and incident response.',
 ['Use evidence to assess security events and affected scope.','Explain containment, recovery and governance.','Plan detection improvement and incident communications.'],['SA203','SA301'],[24,25,71],['Security operations and governance'],[],
 'Review a fictional security incident: preserve evidence, identify containment choices, set communication cadence, and create a recovery checklist.');
course('SA401',4,'Windows server and hybrid identity','Service roles, directory resilience, backups and cloud identity integration.',
 ['Explain AD replication, sites, service identities and trust boundaries.','Plan Windows recovery with validated backups.','Distinguish hybrid identity components and appropriate controls.'],['SA202','SA203'],[35,69],['Windows Server and AD infrastructure'],[],
 'Map two fictional domain controllers, DNS/DHCP services and a cloud identity boundary. Explain DC discovery, replication validation, and authorized recovery steps.');
course('SA402',4,'Linux systems administration','Boot, services, logs, storage and defensive administration.',
 ['Interpret systemd runtime, unit dependencies and journal evidence.','Diagnose networking and filesystem capacity problems.','Apply least privilege and safe maintenance principles.'],['SA103','SA204','SA301'],[60,28,29,61,62,63,30],['Linux process and service operations','Linux networking and access operations','Linux security and maintenance'],['acl-mask','disk-percent','inode-exhaustion','journal-retention','cron-daily'],
 'Complete simulated disk-full and service-failure cases. In an isolated VM if available, capture read-only storage, process, socket and journal evidence.');
course('SA403',4,'Infrastructure automation','Declarative configuration, controlled deployments and review.',
 ['Distinguish desired state, plan and actual state.','Explain inventories, idempotence and state confidentiality.','Evaluate infrastructure changes before applying them.'],['SA204','SA402'],[39,79],['Automation and infrastructure as code'],['terraform-subnet','python-range'],
 'Draft a versioned inventory and declarative deployment configuration for two lab hosts. Review planned changes, secrets handling and rollback.',[],[443,444,445,446,447,448,449,461]);
course('SA404',5,'Database service administration','Constraint behavior, maintenance, backups and performance.',
 ['Reason about keys, indexes and concurrent access.','Explain maintenance, WAL retention and connection pooling.','Design scoped database access and safe query habits.'],['SA104','SA402'],[],[],[],
 'Design a database maintenance checklist, explain how to detect blocking or excessive WAL growth, and plan a tested recovery; avoid modifying production.',DBOPS.slice(4,10));
course('SA501',5,'Storage and disaster recovery','Capacity, redundancy, recovery and data consistency.',
 ['Calculate nominal RAID and pool capacity.','Evaluate recovery time and recovery point targets.','Explain why replication and snapshots do not replace independent backups.'],['SA402','SA404'],[45,46,73,49],['Storage and virtualization administration','Backup recovery and high availability'],['raid5-capacity','raid6-capacity','raid10-capacity','vm-fit','thin-headroom','backup-duration','rpo-gap','rto-restore','backup-retention'],
 'Design a protected storage and backup plan for a fictional organization. Calculate capacity, define RPO/RTO, describe restore drill and failover safeguards.');
course('SA502',5,'Advanced routing and resilient topology','Prefix aggregation, route selection and routing isolation.',
 ['Select the most specific matching route.','Aggregate aligned prefixes accurately.','Explain OSPF, BGP, VRFs and first-hop resilience.'],['SA201','SA301'],[15],['Enterprise routing and IP design'],['longest-prefix','route-summary'],
 'Build a fictional multi-site address plan with route summaries and backup paths. Explain routing policy and verify longest-prefix selection.');
course('SA503',5,'Observability and reliability engineering','Measure service health and make evidence-based reliability decisions.',
 ['Calculate service availability, failure budgets and counter rates.','Explain logs, metrics and traces.','Forecast capacity and prioritize actionable alerts.'],['SA302','SA402','SA404'],[78,81],[],['availability','error-budget','burn-rate','counter-rate','capacity-days'],
 'Define an SLI and SLO for a sample web service. Calculate error budget consumption and design an alert and escalation plan.',DBOPS.slice(10));
course('SA601',6,'Cloud systems and network architecture','Azure, AWS and Google Cloud operational concepts.',
 ['Explain account boundaries, identities and shared responsibility.','Calculate subnet capacity with provider reservations.','Plan private connectivity, storage and telemetry.'],['SA501','SA502','SA203'],[56,76],['Azure AWS and Google Cloud operations'],['aws-subnet','azure-subnet'],
 'Draw a cloud network with private service subnets and scoped identity. Calculate assignable addresses and identify monitoring, backup and cost guardrails.');
course('SA602',6,'Containers and orchestration','Deploy application components with safe resource planning.',
 ['Explain images, containers, service discovery and persistent data.','Calculate CPU and memory requests and rollout bounds.','Diagnose readiness, selectors and configuration failures.'],['SA403','SA501','SA601'],[47,48,77],['Containers and Kubernetes operations'],['k8-cpu','k8-memory','k8-fit','k8-surge','k8-unavailable'],
 'Design a two-tier containerized service with private database, persistent storage and readiness probes. Calculate resource requests and describe rollback.');
course('SA603',3,'Enterprise messaging and collaboration','Operate tenant services, mail identity, permissions and mail flow.',
 ['Explain tenant, licensing and mailbox boundaries.','Differentiate SPF, DKIM and DMARC.','Trace mail and reason about collaboration permissions.'],['SA202','SA203'],[1487,53],['Microsoft 365 and collaboration administration'],[],
 'Create a fictional mail-flow and delegation design. Use sample messages and policy evidence to explain delivery failures and protected shared access.');
course('SA701',7,'Integrated enterprise capstone','Apply the program to a realistic but isolated infrastructure project.',
 ['Combine network, identity, server, cloud, security and recovery design.','Defend operational tradeoffs with evidence.','Produce a professional handover and verification checklist.'],['SA501','SA502','SA503','SA601','SA602','SA603','SA303'],[40,59],[],[],
 'Build or document a small isolated enterprise lab. Complete the six capstone deliverables and all relevant scenarios. A real lab is encouraged but not required; never expose real secrets.');
// Identity/security fundamentals precede directory administration within level 2.
const COURSE_ORDER=['SA101','SA102','SA103','SA203','SA302','SA202','SA603','SA204','SA201','SA301','SA303','SA104','SA401','SA402','SA403','SA404','SA501','SA502','SA503','SA601','SA602','SA701'];
COURSES.sort((a,b)=>COURSE_ORDER.indexOf(a.code)-COURSE_ORDER.indexOf(b.code));
const COURSE_BY_ID=new Map();
for(const c of COURSES)for(const id of c.ids){if(COURSE_BY_ID.has(id))throw Error('Lesson assigned twice: '+id);COURSE_BY_ID.set(id,c.code);lessonById(id).course=c.code;}
// One beginner journey: course order, each card/drill after the lesson that teaches it.
const CORE_ORDER=[41,50,42,44,65,36,43,0,1,3,6,2,51,52,7,8,26,27,20,55,21,22,23,72,70,1483,1484,37,80,38,31,1485,33,68,1486,1488,1489,34,66,67,32,64,58,4,5,17,9,10,11,16,1487,53,12,13,14,18,54,19,74,75,24,25,71,35,69,60,28,29,61,62,63,30,39,79,57,82,45,46,73,49,15,78,81,56,76,47,48,77,40,59];
const corePos=new Map(CORE_ORDER.map((id,i)=>[id,i]));
const anchorOf=id=>corePos.has(id)?id:(PREREQ[id]||[]).find(p=>corePos.has(p))??id;
const kindRank=id=>lessonById(id).practiceOnly?2:lessonById(id).module?1:0;
for(const c of COURSES){const coreInCourse=new Set(c.ids.filter(id=>corePos.has(id)));const sortKey=id=>corePos.has(id)?corePos.get(id):(coreInCourse.has(anchorOf(id))?corePos.get(anchorOf(id))+0.5:999);c.ids.sort((a,b)=>sortKey(a)-sortKey(b)||kindRank(a)-kindRank(b)||a-b)}
const JOURNEY=COURSES.flatMap(c=>c.ids);
if(JOURNEY.length!==LESSONS.length||new Set(JOURNEY).size!==LESSONS.length)throw Error('Journey must contain every item exactly once: '+JOURNEY.length+'/'+LESSONS.length);
LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...JOURNEY);
const CAPSTONE_TASKS=[
 ['Architecture and address plan','Draw client, switch/router, service, identity and backup boundaries; include subnets and trust zones.'],
 ['Directory and access design','Document users, groups, delegated access, MFA policy, protected secrets and recovery access.'],
 ['Service deployment','Document a Linux and Windows or equivalent service; include dependencies, storage, DNS and monitoring.'],
 ['Troubleshooting evidence','Resolve three simulated faults or isolated-lab incidents; record symptoms, tests, root cause and verification.'],
 ['Recovery and change plan','Define RPO/RTO, backup restoration, safe rollback, and how to avoid conflicting writers.'],
 ['Technical handover','Create an inventory, runbook, risk register and concise presentation describing decisions and limitations.']
];
function courseUnits(c){
 const units=new Map();
 for(const id of c.ids){const l=lessonById(id);const name=l.practiceOnly?('Applied problems · '+PRACTICE_SERIES.find(s=>s.key===l.practiceKey).title):(l.module||'Core concepts and guided labs');
  if(!units.has(name))units.set(name,[]);units.get(name).push(id);
 }return [...units].map(([name,ids])=>({name,ids}));
}
