'use strict';
// Original self-directed program. Broad curricular domains informed by public college
// program descriptions; no official credit, affiliation, or borrowed syllabus wording.
// Foundations should not require advanced courses. Replace inherited, unnecessarily
// specific prerequisite links with the underlying concepts actually needed.
Object.assign(PREREQ,{49:[46,45],57:[42],58:[42],61:[26,27],64:[26,27],65:[41,42],66:[31,55],69:[31,35],78:[4,39]});
for(let id=323;id<=342;id++)PREREQ[id]=[20,21];
for(let id=463;id<=472;id++)PREREQ[id]=[57];
sorted.length=0;visiting.clear();for(const id of LEARNING_ORDER)visit(id);LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...sorted);
const PROGRAM_REFERENCE='https://www.fanshawec.ca/programs/cty2-computer-systems-technology-co-op/current';
const SEMESTERS=[
 {name:'Foundations',summary:'Understand computers, networks, files and relational data before managing services.'},
 {name:'Core systems',summary:'Build LANs, administer identity, practise secure access and write automation.'},
 {name:'Enterprise support',summary:'Diagnose service faults, secure operations and communicate clearly.'},
 {name:'System administration',summary:'Operate advanced Windows, Linux, data services and repeatable deployments.'},
 {name:'Resilience and networking',summary:'Design routable, monitored and recoverable infrastructure.'},
 {name:'Cloud and distributed infrastructure',summary:'Manage cloud networks, workloads, access and orchestration.'},
 {name:'Professional practice and capstone',summary:'Integrate everything into a documented enterprise lab project.'}
];
const COURSES=[];
function course(code,term,title,summary,outcomes,prereqs,core,modules,series,project,extra=[]){
 const ids=[...core,...LESSONS.filter(l=>modules.includes(l.module)&&!l.practiceOnly).map(l=>l.id),...LESSONS.filter(l=>series.includes(l.practiceKey)).map(l=>l.id),...extra];
 const wanted=new Set(ids);const ordered=LEARNING_ORDER.filter(id=>wanted.has(id));
 COURSES.push({code,term,title,summary,outcomes,prereqs,ids:ordered,project});
}
const DBOPS=LESSONS.filter(l=>l.module==='Databases observability and operational practice'&&!l.practiceOnly).map(l=>l.id);
course('SA101',1,'Computer systems and desktop support','Hardware, Windows clients and safe diagnostic habits.',
 ['Explain CPU, RAM, storage, boot and device roles.','Use a systematic diagnosis and document meaningful evidence.','Recognize safe recovery and hardware replacement decisions.'],[],[41,42,44,50,65],['Computer hardware and desktop diagnostics','Windows desktop and support'],[],
 'Inventory a disposable workstation: document OS, CPU, storage, drivers and three read-only health checks; write a one-page support ticket with symptoms, evidence and verification.');
course('SA102',1,'Network foundations and addressing','From local Ethernet frames to routable IPv4 networks.',
 ['Explain Ethernet, IP, transport and application layers.','Calculate subnet ranges, host capacity and prefix sizes.','Interpret reachability and transfer measurements without overclaiming.'],[],[43,0,1,2,3,4,6,7,52,51],[],['ipv4-hosts','ipv4-network','ipv4-broadcast','ipv4-host-range','prefix-fit','equal-subnets','wire-speed','packet-loss'],
 'Design a two-subnet fictional office. Record network, host range, gateway, DNS and allowed services; test representative reachability in the browser lab.');
course('SA103',1,'Linux shell and file access','Learn shell navigation and foundational Unix authorization.',
 ['Navigate files and inspect metadata without changing data.','Interpret ordinary file permissions and creation masks.','Explain safe privilege use and archive integrity.'],['SA101'],[26,27],['Linux files and shell tools'],['mode-decode','umask-file','umask-dir'],
 'In a disposable Linux VM or mocked filesystem, create a directory plan; document owner/group permissions and show why a restrictive mask is appropriate.');
course('SA104',1,'Relational data and SQL','Learn how structured data, relationships and read queries work.',
 ['Explain tables, keys and transactions.','Read SQL queries and distinguish NULL from zero.','Interpret aggregate and join results.'],['SA101'],[57,82],[],['sql-count','sql-sum','sql-average','sql-join'],
 'Create or sketch a small inventory and ticket database. Include primary/foreign keys and three read-only queries; verify expected results.');
course('SA201',2,'Campus networking','Switches, VLANs, routing and wireless design.',
 ['Reason about access, trunk and isolation boundaries.','Explain redundancy, loop prevention and link aggregation.','Interpret IPv6 prefix allocation and WLAN behavior.'],['SA102'],[5,8,9,10,11,12,17],['Enterprise switching and wireless'],['ipv6-subnets'],
 'Design a small campus LAN with two VLANs, an uplink and redundant paths. Identify root bridge intent, trunk rules and safe verification.');
course('SA202',2,'Directory and endpoint administration','Windows identity, endpoint policy and network service foundations.',
 ['Distinguish directory identities from device and resource permissions.','Explain domains, OUs, group scopes and policy assignment.','Diagnose directory discovery, DNS and share access.'],['SA101','SA102'],[31,33,34,66,67,68],['Active Directory identity administration'],['access-intersection'],
 'Draw a fictional directory domain with OUs, groups and role delegation; define DNS requirements and effective share/file permissions; record a verification plan.');
course('SA203',2,'Security principles and identity','Access, encryption, least privilege and mitigation.',
 ['Separate authentication from authorization.','Explain layered security, trust and certificate validation.','Recognize vulnerability and patch priorities.'],['SA102','SA103'],[20,21,22,23,55,70,72],['Identity and defensive security engineering'],[],
 'Build an access matrix for an imaginary business, explain MFA and emergency access, and identify scoped mitigation for three exposures.');
course('SA204',2,'Scripting and task automation','Repeatable tasks, safe scheduling and version history.',
 ['Read simple programming logic and schedules.','Use PowerShell object and shell concepts safely.','Plan repeatable changes with version control.'],['SA103'],[32,64,58],[],['python-range','cron-daily'],
 'Write pseudocode or a small read-only inventory script in a disposable environment. Include error handling, a schedule, sample output and change history.');
course('SA301',3,'Network services and diagnostic analysis','Investigate protocol behavior and service failures.',
 ['Interpret TCP sequence and acknowledgement arithmetic.','Explain DNS TTL, service tests and secure remote access.','Determine where evidence supports escalation rather than speculation.'],['SA201','SA203'],[13,14,15,18,19,53,54,74,75],['Network services and packet analysis'],['tcp-ack','tcp-wrap','dns-ttl'],
 'Complete the DNS, gateway and HTTPS scenarios. Submit a short root-cause report and note which tests cannot establish root cause alone.');
course('SA302',3,'Enterprise support and change control','Operational discipline, prioritization and communications.',
 ['Distinguish incident, request and change.','Document impact, ownership, rollback and verification.','Communicate status and escalation professionally.'],['SA101','SA202'],[36,37,38,80],[],[],
 'Create tickets for five hypothetical issues, prioritize them, draft a maintenance change, and write a status update with escalation criteria.');
course('SA303',3,'Defensive operations','Security event interpretation and incident response.',
 ['Use evidence to assess security events and affected scope.','Explain containment, recovery and governance.','Plan detection improvement and incident communications.'],['SA203','SA301'],[24,25,71],['Security operations and governance'],[],
 'Review a fictional security incident: preserve evidence, identify containment choices, set communication cadence, and create a recovery checklist.');
course('SA401',4,'Windows server and hybrid identity','Service roles, directory resilience, backups and cloud identity integration.',
 ['Explain AD replication, sites, service identities and trust boundaries.','Plan Windows recovery with validated backups.','Distinguish hybrid identity components and appropriate controls.'],['SA202','SA203'],[35,69],['Windows Server and AD infrastructure'],[],
 'Map two fictional domain controllers, DNS/DHCP services and a cloud identity boundary. Explain DC discovery, replication validation, and authorized recovery steps.');
course('SA402',4,'Linux systems administration','Boot, services, logs, storage and defensive administration.',
 ['Interpret systemd runtime, unit dependencies and journal evidence.','Diagnose networking and filesystem capacity problems.','Apply least privilege and safe maintenance principles.'],['SA103','SA204','SA301'],[28,29,30,60,61,62,63],['Linux process and service operations','Linux networking and access operations','Linux security and maintenance'],['acl-mask','disk-percent','inode-exhaustion','journal-retention'],
 'Complete simulated disk-full and service-failure cases. In an isolated VM if available, capture read-only storage, process, socket and journal evidence.');
course('SA403',4,'Infrastructure automation','Declarative configuration, controlled deployments and review.',
 ['Distinguish desired state, plan and actual state.','Explain inventories, idempotence and state confidentiality.','Evaluate infrastructure changes before applying them.'],['SA204','SA402'],[40,79],['Automation and infrastructure as code'],['terraform-subnet'],
 'Draft a versioned inventory and declarative deployment configuration for two lab hosts. Review planned changes, secrets handling and rollback.');
course('SA404',4,'Database service administration','Constraint behavior, maintenance, backups and performance.',
 ['Reason about keys, indexes and concurrent access.','Explain maintenance, WAL retention and connection pooling.','Design scoped database access and safe query habits.'],['SA104','SA402'],[],[],[],
 'Design a database maintenance checklist, explain how to detect blocking or excessive WAL growth, and plan a tested recovery; avoid modifying production.',DBOPS.slice(0,10));
course('SA501',5,'Storage and disaster recovery','Capacity, redundancy, recovery and data consistency.',
 ['Calculate nominal RAID and pool capacity.','Evaluate recovery time and recovery point targets.','Explain why replication and snapshots do not replace independent backups.'],['SA402','SA404'],[45,46,49,73],['Storage and virtualization administration','Backup recovery and high availability'],['raid5-capacity','raid6-capacity','raid10-capacity','vm-fit','thin-headroom','backup-duration','rpo-gap','rto-restore','backup-retention'],
 'Design a protected storage and backup plan for a fictional organization. Calculate capacity, define RPO/RTO, describe restore drill and failover safeguards.');
course('SA502',5,'Advanced routing and resilient topology','Prefix aggregation, route selection and routing isolation.',
 ['Select the most specific matching route.','Aggregate aligned prefixes accurately.','Explain OSPF, BGP, VRFs and first-hop resilience.'],['SA201','SA301'],[16],['Enterprise routing and IP design'],['longest-prefix','route-summary'],
 'Build a fictional multi-site address plan with route summaries and backup paths. Explain routing policy and verify longest-prefix selection.');
course('SA503',5,'Observability and reliability engineering','Measure service health and make evidence-based reliability decisions.',
 ['Calculate service availability, failure budgets and counter rates.','Explain logs, metrics and traces.','Forecast capacity and prioritize actionable alerts.'],['SA302','SA402','SA404'],[39,78,81],[],['availability','error-budget','burn-rate','counter-rate','capacity-days'],
 'Define an SLI and SLO for a sample web service. Calculate error budget consumption and design an alert and escalation plan.',DBOPS.slice(10));
course('SA601',6,'Cloud systems and network architecture','Azure, AWS and Google Cloud operational concepts.',
 ['Explain account boundaries, identities and shared responsibility.','Calculate subnet capacity with provider reservations.','Plan private connectivity, storage and telemetry.'],['SA501','SA502','SA203'],[56,76],['Azure AWS and Google Cloud operations'],['aws-subnet','azure-subnet'],
 'Draw a cloud network with private service subnets and scoped identity. Calculate assignable addresses and identify monitoring, backup and cost guardrails.');
course('SA602',6,'Containers and orchestration','Deploy application components with safe resource planning.',
 ['Explain images, containers, service discovery and persistent data.','Calculate CPU and memory requests and rollout bounds.','Diagnose readiness, selectors and configuration failures.'],['SA403','SA501','SA601'],[47,48,77],['Containers and Kubernetes operations'],['k8-cpu','k8-memory','k8-fit','k8-surge','k8-unavailable'],
 'Design a two-tier containerized service with private database, persistent storage and readiness probes. Calculate resource requests and describe rollback.');
course('SA603',6,'Enterprise messaging and collaboration','Operate tenant services, mail identity, permissions and mail flow.',
 ['Explain tenant, licensing and mailbox boundaries.','Differentiate SPF, DKIM and DMARC.','Trace mail and reason about collaboration permissions.'],['SA401','SA301'],[],['Microsoft 365 and collaboration administration'],[],
 'Create a fictional mail-flow and delegation design. Use sample messages and policy evidence to explain delivery failures and protected shared access.');
course('SA701',7,'Integrated enterprise capstone','Apply the program to a realistic but isolated infrastructure project.',
 ['Combine network, identity, server, cloud, security and recovery design.','Defend operational tradeoffs with evidence.','Produce a professional handover and verification checklist.'],['SA501','SA502','SA503','SA601','SA602','SA603','SA303'],[59],[],[],
 'Build or document a small isolated enterprise lab. Complete the six capstone deliverables and all relevant scenarios. A real lab is encouraged but not required; never expose real secrets.');
// Identity/security fundamentals precede directory administration within level 2.
const securityCourse=COURSES.find(c=>c.code==='SA203'),directoryCourse=COURSES.find(c=>c.code==='SA202');
COURSES.splice(COURSES.indexOf(securityCourse),1);COURSES.splice(COURSES.indexOf(directoryCourse),0,securityCourse);directoryCourse.prereqs.push('SA203');
const COURSE_BY_ID=new Map();
for(const c of COURSES)for(const id of c.ids){if(COURSE_BY_ID.has(id))throw Error('Lesson assigned twice: '+id);COURSE_BY_ID.set(id,c.code);lessonById(id).course=c.code;}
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
