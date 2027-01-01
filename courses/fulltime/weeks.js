'use strict';
// Original weekly practicum briefs. Each row: focus | applied work | evidence / acceptance.
const WEEK_BLOCKS=[
['SA101',`Lab safety and setup|Draw an isolated lab network, inventory available equipment, create a disposable VM and clean snapshot; use the browser alternatives if hardware is limited.|A lab diagram, resource budget and successful snapshot rollback.
Hardware and firmware|Inventory CPU, RAM, storage, interfaces and firmware modes; compare two fictional workstation specifications against workloads.|An inventory and justified upgrade choice with compatibility checks.
Windows workstation deployment|Install a legally obtained evaluation or licensed OS in a VM, select drivers and create a standard test account; record restore steps.|Bootable VM, driver status and successful non-admin sign-in.
Desktop support and accessibility|Reproduce a safe application failure, inspect Event Viewer and device status, test an accessibility setting, then restore the baseline.|A reproducible ticket with before/after evidence and a user-friendly explanation.
Workstation maintenance project|Build a patch, disk health, encryption/recovery and asset handover checklist; compare two failure hypotheses without guessing.|A support runbook and a verified recovery drill using disposable data.`],
['SA102',`Network devices and cabling|Draw a LAN with two clients, switch and router; inspect link state and identify copper/fiber/wireless media; simulate the LAN.|Device-labelled diagram, port map and successful same-subnet test.
Ethernet and ARP|Clear only lab-client neighbor state, capture ARP and ICMP, compare switch MAC-learning state before and after.|A trace with source/destination MACs and correct broadcast scope.
IPv4 addressing|Make a private office IP plan, configure two clients and a gateway, introduce one wrong mask then diagnose it.|Address table and corrected connectivity with test results.
Subnetting and VLSM|Allocate private subnets to departments with different host counts; compute ranges and test boundaries using independent calculations.|Non-overlapping subnet plan, usable ranges and justification.
DNS, web and ping checks|Compare IPv4/IPv6 address notation, loopback and link-local scope; inspect dual-stack addresses without assuming Internet connectivity.|Address classification and a short packet/neighbor comparison.
Transport and application services|Run a local HTTP service and compare TCP port checks with ICMP; examine DNS query/answer and UDP behavior in a controlled trace.|A protocol stack explanation and evidence for two fault cases.
Network foundations practical|Build an office network in a simulator; assign IPs, verify links, test gateway and name resolution; diagnose a deliberately wrong setting.|Working topology, addressing plan, verification matrix and troubleshooting log.`],
['SA103',`Linux shell orientation|Create a disposable Linux account, navigate paths and use man/help, identify shell versus kernel and OS distribution.|Command transcript explaining absolute/relative paths and exit status.
Files, streams and search|Create sample files; use pipes, grep, sort, find and redirection without overwriting valuable files.|Reproducible commands and annotated output with the expected counts.
Ownership and permissions|Create test users/groups and directories, exercise numeric and symbolic mode changes, compare umask and effective access.|Permission matrix confirmed from ordinary test accounts.
Packages and safe archives|Inspect installed packages, verify source trust, create a tar archive of fictional files and restore to a new directory.|Package inventory, archive listing and hash comparison of recovered content.
Linux foundation practical|Produce a shell-based read-only inventory and solve a permissions or file-location ticket; review failed commands and cleanup.|Inventory, minimum-permission design, troubleshooting evidence and rollback.`],
['SA104',`Database design and data types|Create a small SQLite ticket and asset schema with keys, foreign keys and sample records; sketch relationships.|ER diagram, schema and examples of rejected invalid data.
Queries and aggregation|Practise filtering, joining, grouping and NULL behavior with fictional records; independently compute expected totals.|SQL file and expected-versus-actual query results.
Data foundation project|Use transactions in a disposable database, demonstrate rollback, export/import test data and verify integrity.|A reproducible schema, query report and successful restore verification.`],
['SA201',`DHCP and DNS infrastructure|Build a local DHCP scope and DNS zone in a simulator or isolated network; capture discovery and verify address leases and records.|Lease table and correct forward resolution, with an explained DORA trace.
IPv6 addressing and discovery|Configure dual-stack lab clients, observe router advertisements and neighbor discovery; compare SLAAC and DHCPv6 roles.|Address plan, packet observations and verified IPv6 connectivity.
VLAN and trunk design|Create two access VLANs and an 802.1Q trunk, observe broadcast isolation and an intentionally mismatched port.|Port/VLAN table and expected permitted/blocked tests.
Loop prevention and aggregation|Use a virtual redundant switch topology; inspect STP root/port roles and compare an aggregated link configuration.|Topology plus failure recovery observations; no loops on a real shared network.
Inter-VLAN routing and wireless|Configure lab routed interfaces, gateway routes and access policy; map WLAN channels and client access without transmitting interference.|Routed reachability matrix and reasoned wireless channel plan.
Campus network project|Build a segmented redundant campus with DHCP, DNS and dual-stack where supported; inspect spanning tree and test link failure.|Saved simulator topology, configurations, documented limitations and a recovery test.`],
['SA203',`Trust, TLS and PKI|Inspect a local test certificate chain and hostname validation; demonstrate expiry or mismatched name with disposable certificates.|Certificate diagram, validity evidence and a verified correction without disabling validation.
Identity and authorization|Build a role matrix, contrast authentication, authorization and accounting; test ordinary and privileged access in an isolated app.|Expected-versus-observed permissions and an MFA/recovery design.
Firewall and hardening|Write an allowlist of required lab flows; test blocked/allowed connections, review service exposure and patch priorities.|Firewall matrix, least-privilege justification and rollback plan.
Security foundation project|Apply a documented baseline to disposable systems, review logs and a benign vulnerability finding, prioritize corrections.|Before/after inventory, risk register and retest evidence.`],
['SA202',`AD DS architecture|Design a fictional domain, OUs, sites and DNS naming; provision an isolated evaluation domain controller if possible.|Directory topology, DNS records and role rationale.
Domain join, users, groups and Entra ID|Join a test workstation to the lab domain; create users, global/domain local groups and delegated resource access.|Domain join proof and role-to-group matrix.
Group Policy, Intune, Defender and devices|Create a scoped GPO in a test OU, use gpresult to verify application, diagnose a security-filter issue.|Policy precedence explanation and resultant policy evidence.
Windows network services|Configure an isolated DHCP scope, DNS A/PTR records and forwarding; verify lease and name lookup.|Service configuration, scope exclusions and lookup evidence.
File services and troubleshooting|Create a fictional SMB share; compare share/NTFS effective access and inspect DNS/Kerberos failures in the lab.|Access matrix, client test and documented rollback.
Directory services project|Deliver a small fictional office directory with join, groups, policy, secure shares, support runbook and rollback.|Tested identity workflow, policy output and user-access acceptance tests.`],
['SA204',`Bash scripting and scheduling|Build a read-only inventory script with arguments, exit codes, logging and quoting; test empty inputs.|Script plus repeatable success/failure test transcript.
PowerShell objects and remoting|Use Get-Help and pipeline objects; export test inventory CSV; compare remoting authentication and safe read-only execution.|Script input/output, object-property explanation and error checks.
Python automation fundamentals|Parse a synthetic inventory CSV or JSON, validate inputs, handle exceptions and write unit tests.|Small tested utility with README and meaningful errors.
Version control and automation project|Use Git branches and diffs for a lab script; implement dry-run and review, document scheduler and rollback.|Repository history, automated tests and safe change demonstration.`],
['SA301',`DNS troubleshooting|Reproduce a missing record and stale cache in an isolated DNS service; compare authoritative and recursive results.|Query output, TTL reasoning and targeted resolution.
Mail protocol troubleshooting|Trace fictional SMTP delivery and IMAP retrieval; compare local mail log results and DNS MX records without unsolicited mail.|Mail flow diagram and evidence of the failed hop.
TCP reliability|Capture a local TCP exchange, identify handshake, sequence/ACK and retransmission concepts; compare with simulator cases.|Annotated trace with sequence arithmetic.
HTTPS and HTTP diagnosis|Run a disposable local web service, compare status codes, TLS checks and connectivity; introduce one backend fault.|Layered diagnosis with status, ports and certificate evidence.
NAT and PAT|Configure a simulator edge router, observe translation entries and test inbound/outbound flows; document NAT versus firewall.|Translation table and test cases for allowed and denied traffic.
VPN and remote access|Design two isolated sites with a tunnel; compare routing and encapsulation, test a lab-only WireGuard or simulated VPN.|Tunnel diagram, route tables and verified permitted flows.
SSH, SFTP and SMB|Use local disposable hosts, compare secure transfer and authentication methods, restrict access and test failure.|File hash comparison and access logs without publishing keys.
Wireshark analysis|Capture only authorized lab traffic, apply display filters, identify handshake and name-resolution failures.|Sanitized annotated capture and evidence-based root cause.
NTP and SNMP|Inspect time synchronization and synthetic monitoring data; compare SNMPv3 security, polling versus notifications.|Time offset interpretation and monitoring design.
Network services practical|Repair three intentionally broken services in the isolated lab, test end-to-end and document escalation criteria.|Three validated fixes and a reproducible troubleshooting report.`],
['SA302',`Service desk triage|Create a queue of fictional incidents and requests; assign severity from impact and urgency and write escalation notes.|Prioritized ticket queue with customer updates.
Asset and configuration records|Create a small CMDB-style inventory with owners, service dependencies and lifecycle dates; reconcile discrepancies.|Inventory and discrepancy resolution log.
Communication and knowledge base|Write three support articles with prerequisites, safe steps, verification and escalation; practise explaining a fault to a beginner.|Reviewed knowledge articles and a plain-language handover.
Change and release control|Write a maintenance request with risk, dependencies, approval, test and backout; rehearse in the lab.|Change record and rollback evidence.
Service desk simulation|Handle multiple fictional tickets, produce shift handover and measure sample response/resolution performance.|Ticket evidence, prioritization reasoning and a retrospective.`],
['SA303',`Security event and log triage|Use synthetic login and service logs, correlate timestamps and distinguish anomaly from confirmed incident.|Timeline and uncertainty-labelled findings.
Defensive monitoring|Build a small lab log collection workflow; define an alert for benign failed sign-in events and test false positives.|Alert evidence and tuning rationale.
Incident containment and recovery|Plan containment for a fictional compromised host; isolate only a disposable VM and demonstrate clean restoration.|Incident timeline, containment decision and restore proof.
Governance and privacy|Assess a fictional data inventory, risk register, retention, access review and evidence handling; map controls to organizational goals.|Risk treatment matrix and policy recommendations.
Blue-team practical|Respond to a fictional incident with log triage, evidence preservation, stakeholder updates, recovery and lessons learned.|Incident report and a validated defensive improvement.`],
['SA401',`Windows Server deployment|Prepare two isolated server VMs or use a diagram-only fallback, configure management, patch baseline and secure access.|Inventory, service status and configuration baseline.
AD replication and sites|Design multiple lab sites and subnets; inspect repadmin and dcdiag when available; distinguish DNS versus replication failures.|Replication topology and health evidence with a recovery plan.
Server DNS, DHCP and storage|Build or simulate service redundancy, compare DNS zones/forwarders, DHCP failover for IPv4 and Windows storage roles.|Service diagram, health checks and documented failover limits.
Group policy, delegation and service accounts|Configure scoped delegation and GPOs in the lab; compare conventional service accounts and gMSAs where supported.|Least-privilege matrix, verification and cleanup.
Hybrid identity design|Map AD DS, Entra ID and synchronization boundaries, compare identities and conditional access; use a fictional tenant if ineligible.|Identity flow and protected emergency access plan.
Windows recovery project|Practise restoring disposable files or VM state, document system-state recovery and test identity/service recovery dependencies.|Recovery runbook, tested restoration evidence and limitations.`],
['SA402',`Boot and process lifecycle|Inspect boot logs, targets, processes and signals; test a disposable intentionally failing service.|Boot timeline and diagnosis supported by journal output.
Service management and observability|Create a harmless local service and systemd unit, configure dependencies and verify enable versus start behavior.|Unit file, service status and restart/failure evidence.
Linux identity and privilege|Build users/groups, ACLs and restricted sudo policy in a disposable VM, verify effective access.|Permission evidence and secure rollback.
Packages, storage and LVM|Use a disposable attached virtual disk, create partitions/filesystem and optionally LVM, verify mount and usage; never target host disks.|Storage map and successful mount/restore checks.
Network services and hardening|Inspect sockets, DNS, routes and logs; configure SSH only on isolated lab hosts, test access controls.|Baseline and permitted/blocked connection evidence.
Linux administration project|Deploy a local service, document patching, storage, permissions, logs and service recovery; troubleshoot a fault.|Reproducible runbook and independently verified recovery.`],
['SA403',`Configuration management concepts|Build a two-host inventory and compare manual configuration with desired state; define idempotent changes.|Inventory and testable desired-state specification.
Ansible local automation|Write a minimal playbook against disposable hosts, run check mode, apply safe changes, rerun and inspect idempotence.|Playbook, dry-run and second-run output.
Terraform planning|Create a local-only example or disposable provider configuration; validate and review plan without deploying charged resources.|Versioned configuration and plan explanation.
CI/CD and secrets|Build a simple CI test/lint pipeline using a local runner or public free repository; use dummy secrets and least privilege.|Pipeline logs, branch policy and no exposed credentials.
Infrastructure automation project|Provision or model two lab systems using versioned automation, test drift detection and documented rollback.|Repository, repeatable setup instructions and tests.`],
['SA404',`Database administration and constraints|Use a disposable SQLite or PostgreSQL instance; inspect schema, roles, indexes and query plans with sample data.|Schema, role matrix and query evidence.
Concurrent access and performance|Reproduce safe transactions, locking and query plan changes in a test database; compare indexes and workload metrics.|Measured baseline and justified changes without generalizing sample timing.
Database recovery project|Back up a disposable database, restore to a separate instance and test key records and constraints; document retention.|Restore proof and an operational maintenance checklist.`],
['SA501',`Hypervisor and compute sizing|Plan virtual CPU, memory, disks and network; compare hosted versus bare-metal virtualization and oversubscription risk.|Resource budget and verified local VM or simulator deployment.
Virtual networks and storage|Build an isolated virtual switch/network and attach a disposable storage disk; compare bridged versus NAT and thin allocation.|Topology, storage usage and verified isolation.
RAID and storage capacity|Calculate RAID 0/1/5/6/10 capacities and fault tolerance; inspect virtual storage examples and discuss rebuild-risk limits.|Capacity worksheet with independently checked answers.
NAS, SAN and access|Map SMB/NFS and block storage use cases, provision a local share if available, test access permissions and latency observations.|Storage decision matrix and test results.
Backup and retention|Create independent versioned backups of fictional data, calculate RPO/RTO and restore to a separate location.|Backup inventory, hashes and timed restore drill.
Resilience and replication|Simulate primary/standby failure on isolated disposable services; define writer fencing, replication lag and recovery validation.|Failure matrix with measured/reasoned recovery bounds.
Disaster recovery project|Design and rehearse a fictional outage plan including ransomware-safe copies, storage failures and service restore dependencies.|Tested restore and failover evidence, RPO/RTO report and improvement backlog.`],
['SA502',`Static routing and longest prefix|Build a small multirouter simulator lab, inspect forwarding table and deliberately introduce a wrong static route.|Route table and successful correction with longest-match reasoning.
OSPF single area|Build three routers, form adjacencies and inspect costs/LSDB where supported; verify loopback reachability.|Neighbor and route outputs and documented chosen path.
OSPF multi-area and redistribution design|Extend topology with another area where tooling permits; compare summarization, external routes and loop-prevention safeguards.|Topology, route evidence and redistribution risk review.
BGP policy foundations|Create isolated mock autonomous systems, compare advertised and received prefixes, local preference and path selection.|Prefix-policy table and route-selection evidence.
VRF and route isolation|Model independent routing tables with overlapping private networks, test segmentation and reason about explicit route leaking.|Routing isolation matrix and documented permitted exception.
Resilience, QoS and programmability|Compare first-hop redundancy and link failure, model traffic classes and queue behavior; inspect a fictional network API response.|Failover measurements and reasoned QoS plan.
Advanced routing project|Build a multi-site network with dynamic routing, backup paths and documented boundaries; test link outage and recovery.|Saved topology, configurations, policy review and evidence-backed failover report.`],
['SA503',`Service metrics and baselines|Collect sample CPU, memory, disk and latency metrics from a disposable service; distinguish counters, gauges and histograms.|Baseline charts and explained units.
Logs and traces|Generate local application logs and a request ID; correlate synthetic traces without capturing private data.|Annotated event timeline and dependency diagram.
SLIs, SLOs and error budgets|Define availability and latency objectives for a fictional service; calculate error budget and burn rate using sample observations.|Independently computed SLO report and alert thresholds.
Alert operations and capacity|Design actionable alerts, deduplication and escalation; forecast capacity from synthetic growth and document uncertainty.|Alert runbook, capacity forecast and false-positive analysis.
Incident reliability|Rehearse an isolated failure, record detection, mitigation, recovery and contributing factors; write a blameless review.|Timeline, verification and prioritized preventive tasks.
Reliability engineering project|Integrate lab monitoring, service checks and on-call procedures; run a failure drill and prove alert-to-recovery flow.|Dashboard evidence, SLO summary, runbook and post-incident review.`],
['SA601',`Cloud accounts and cost safety|Compare official Azure student/free options and AWS/GCP eligibility; design budgets, tagging and cleanup, and use local mock resources if unsuitable.|Account boundary and cost-control checklist; no purchase required.
Cloud identity and governance|Model tenant/account, subscriptions/projects and scoped roles; design least privilege and protected administrator recovery.|Role matrix and governance policy explanation.
Virtual network architecture|Design cloud CIDRs, subnets, routing and security rules; account for provider-specific address reservations.|Address plan, route/NSG matrix and private-service diagram.
Compute and lifecycle|Compare VM sizes, disk types, availability and scaling; optionally deploy only preapproved free resources or use a local VM.|Sizing rationale and tested service lifecycle/cleanup.
Cloud storage and access|Compare objects, files and block volumes; model private endpoints, encryption, lifecycle and recovery.|Storage design and evidence of scoped access in local or authorized cloud lab.
Hybrid connectivity and DNS|Design site-to-site connectivity, private DNS resolution and routes; mock failure of a private service.|Connectivity diagram and diagnostic route/DNS evidence.
Monitoring, backup and cost operations|Design alerts, recovery plans and cost reports; compare actual or synthetic consumption with budget limits.|Monitor/backup checklist and documented teardown.
Cloud architecture project|Deliver a secure, cost-aware fictional cloud environment with identities, network, compute, storage, telemetry and recovery.|Architecture, cost estimate, deployment or mock evidence and teardown checklist.`],
['SA602',`Containers and images|Build a small local container from an official base image, inspect layers and compare containers with VMs.|Dockerfile, build log and image metadata.
Networking and persistent data|Connect two local disposable containers on a private network, bind only local ports and test persistent volume recovery.|Compose configuration and verified data persistence.
Reverse proxies and certificates|Deploy a local reverse proxy and backend, test routes, health checks and a disposable TLS setup; diagnose a 502.|Request flow diagram and successful repair.
Kubernetes foundations|Use a suitable local cluster or diagram model; inspect nodes, Pods, Deployments and Services.|Manifest set and resource/status evidence.
Deployment and configuration|Use ConfigMaps and dummy Secret values, set requests/limits, readiness and controlled rollout; test rollback.|Manifest diff, rollout status and rollback proof.
Cluster operations and security|Review RBAC, namespace boundaries, storage and network policies where supported; diagnose a missing selector or readiness fault.|Access tests and evidence-based incident fix.
Container platform project|Build or model a two-tier service with reverse proxy, persistence, health checks, least privilege and recovery.|Versioned manifests, tested service and operational runbook.`],
['SA603',`Microsoft 365 tenant foundations|Review eligibility for a developer sandbox, map licenses and roles, model tenant architecture if no access.|Tenant boundary and least-privilege matrix.
Exchange and mail flow|Trace fictional mail, compare mailbox permissions, connectors, SPF/DKIM/DMARC and message tracing.|Mail flow diagram and diagnosis of a synthetic failed delivery.
Collaboration and data permissions|Model Teams, SharePoint and OneDrive access, guest lifecycle and file-sharing restrictions using fictional users.|Access review report and documented sharing decisions.
Intune, Conditional Access and device checks (review)|Review Intune enrollment, compliance, conditional access and recovery flows in a lab or mock tenant.|Policy design, test matrix and rollback considerations.
Collaboration project|Prepare a tenant onboarding/offboarding runbook, emergency access, mail troubleshooting and data recovery checklist.|Service handover with simulated or authorized evidence.`],
['SA701',`Capstone kickoff and requirements|Choose a fictional organization, define users, services, performance, security and budget constraints; inventory lab resources.|Project charter and measurable acceptance criteria.
Architecture and threat model|Draw network, systems, trust boundaries, clients, services and external dependencies; identify assets and threats.|Architecture diagrams and risk register.
Network implementation|Build or simulate a multi-segment campus with routing, VLANs and gateway resilience; retain configs.|Network configuration and connectivity acceptance tests.
Network services implementation|Implement or model DNS, DHCP and time synchronization; test expected client behavior and introduce safe faults.|Service inventory and protocol troubleshooting evidence.
Windows identity implementation|Build or model directory domains, groups, policy and delegation; verify standard account access.|Directory and permissions acceptance report.
Linux systems implementation|Deploy disposable Linux services, define accounts, packages, storage and systemd configuration.|Versioned runbook and healthy service evidence.
Storage and backup architecture|Set storage sizing and backup targets across systems, implement independent copies of fictional data.|Capacity plan, recovery points and tested restore.
Cloud integration|Design cloud private networking and scoped identities; implement only authorized no-cost resources or use detailed mock architecture.|Cloud diagram, cost estimate and teardown plan.
Containerized application|Deploy a local two-tier application with persistence, proxy and health checks, or model deployment in constrained environments.|Versioned build and configuration plus functional tests.
Automation and configuration control|Write safe repeatable scripts for inventory, monitoring or deployment; review changes in Git.|Tests, automation logs and rollback instructions.
Monitoring and service objectives|Build dashboards or evidence sheets for availability, errors and capacity; define alerts and on-call escalation.|SLI/SLO calculations and actionable alert runbook.
Hardening and access review|Review patching, firewall exposure, roles, secret handling, certificate validation and backup protections.|Prioritized risk findings and retest evidence.
Failure drill: network and DNS|Introduce a controlled lab-only route or record fault, troubleshoot from client to service and restore baseline.|Incident ticket, timeline and validation tests.
Failure drill: Windows and Linux|Introduce benign policy or service fault in isolated systems; use logs, evidence and rollback.|Two documented recoveries and prevention actions.
Failure drill: application and storage|Simulate proxy failure or constrained disk in disposable environment; diagnose and recover without deleting valuable data.|Recovered service and safe capacity response.
Disaster recovery exercise|Restore independent copies, rehearse primary failure and fenced standby promotion, verify data integrity and RPO/RTO.|Timed recovery report and proof of consistent data.
Operational readiness review|Produce inventory, change management, patch schedule, service desk escalation, backup and security runbooks.|Complete operational handover binder.
Portfolio and career preparation|Sanitize artifacts, write an architecture summary and explain decisions; map skills against current official certification blueprints.|Portfolio README, skill gap list and study plan.
Mock interviews and timed practical|Complete the interview bank below, run a timed read-only diagnosis or disposable repair, explain reasoning aloud.|Answers, scored practical evidence and improvement notes.
Final defence and review|Demonstrate the environment, show proof of each acceptance criterion, present tradeoffs and limitations; tear down optional cloud resources.|Final portfolio, self-assessment rubric, cleanup and continued development plan.`]
];
// Each week starts at a named lesson; reading is the journey slice from that
// lesson to the next week's starting lesson, so cards/drills land in the week
// that teaches them.
const WEEK_ANCHORS={SA101:[41,50,42,65,36],SA102:[43,7,1,8,2,3,3],SA103:[26,26,27,27,27],
 SA203:[20,21,22,23],SA302:[1483,1484,37,80,38],SA202:[31,1485,33,34,66,67],SA204:[32,64,64,58],
 SA201:[4,16,17,9,10,11],SA603:[1487,1487,1487,53,53],SA301:[12,13,5,18,54,19,74,75,75,75],
 SA303:[24,25,71,71,71],SA401:[35,35,35,35,35,69],SA402:[60,28,29,62,63,30],SA403:[39,39,79,79,79],
 SA104:[57,82,82],SA404:[463,466,469],SA501:[45,45,46,46,73,49,49],SA502:[15,287,291,295,299,603,623],
 SA503:[78,78,81,81,81,81],SA601:[56,56,76,76,76,76,76,76],SA602:[47,47,48,77,77,77,77],
 SA701:[40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,59,59,59]};
WEEK_BLOCKS.sort((a,b)=>COURSE_ORDER.indexOf(a[0])-COURSE_ORDER.indexOf(b[0]));
const FULLTIME_WEEKS=[];
for(const [code,rows] of WEEK_BLOCKS){
 const c=COURSES.find(c=>c.code===code),entries=rows.trim().split('\n').map(x=>x.split('|'));
 const n=c.ids.length,weeks=entries.length,bounds=[0];
 for(let i=1;i<weeks;i++){const ideal=Math.round(i*n/weeks);let bound=ideal;
  // Snap the boundary to the nearest animated lesson so a week starts with
  // teaching, not mid-drill, when one is reasonably close.
  for(let d=0;d<=Math.max(4,Math.round(n/weeks*0.6));d++){
   if(ideal+d<n&&lessonById(c.ids[ideal+d])&&kindRank(c.ids[ideal+d])===0){bound=ideal+d;break}
   if(ideal-d>bounds[i-1]&&ideal-d<n&&lessonById(c.ids[ideal-d])&&kindRank(c.ids[ideal-d])===0){bound=ideal-d;break}}
  bounds.push(Math.max(bounds[i-1],Math.min(n,bound)));}
 bounds.push(n);
 for(let i=0;i<weeks;i++){const [title,lab,evidence]=entries[i];
  FULLTIME_WEEKS.push({week:FULLTIME_WEEKS.length+1,term:c.term,course:code,title,lab,evidence,ids:c.ids.slice(bounds[i],bounds[i+1]),final:i===weeks-1});}
}
