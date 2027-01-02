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
 // Scenario-based knowledge checks: each advanced practical/capstone tests
 // a decision, not recognition of the lesson title. Stable IDs and balanced answers.
 const advancedChecks={
  1490:['A laptop is slow, hot and losing Wi-Fi. What evidence would best distinguish thermal throttling from a network driver issue?','Record CPU temperature/clock under load and correlate Wi-Fi disconnect events and driver state.','Compare only installed RAM capacity.','Reinstall the Wi-Fi driver and update firmware simultaneously.','Use only Get-PhysicalDisk health status.','Thermal behaviour and network event evidence test different hypotheses. Compare timestamps and baseline before changes.'],
  1491:['A directory contains old application logs and the volume is nearly full. What should you verify before removing files?','Measure filesystem and directory usage; check open files, retention requirements and a safe rotation/archive plan.','Delete every log older than 30 days based only on its age.','Assume file modification time is the same as last access time.','Increase log level to debug before checking free space.','Age alone does not establish safe deletion; open deleted files can still consume disk space.'],
  1492:['systemctl reports app.service active, but requests fail. What does active status prove?','Only that the unit is active according to systemd; verify listener, requests, logs and dependencies.','That the application is responding successfully.','That its upstream database is reachable.','That the firewall allows clients to reach it.','Process supervision is not end-to-end service health.'],
  1493:['A server has its expected IP address and SSH listens on port 22, but a remote subnet cannot connect. What next?','Check routes in both directions and relevant firewall policy; compare a client connection attempt with server-side evidence.','Replace the address even though it is correct.','Disable SSH encryption because the port is open.','Assume DNS caused the failure even using the literal IP.','Address and listener checks narrow scope; they do not establish end-to-end reachability.'],
  1494:['You see repeated failed SSH logins. Before restricting authentication, what should you verify?','Test a second authorized key login, recovery access and effective sshd configuration.','Close every existing session before testing changes.','Allow password login for root so users cannot be locked out.','Assume every failed attempt came from one attacker.','Avoid self-lockout while recording and addressing unauthorized attempts.'],
  1495:['Compliance falls after an update ring. Which evidence best narrows the cause?','Compare enrollment, assigned policy and reported compliance reasons for affected and unaffected devices.','Count all laptops with Defender installed and declare them compliant.','Move every device into the same update ring immediately.','Treat dsregcmd join state as proof that all compliance checks passed.','Enrollment, security health and compliance are different signals.'],
  1496:['A user belongs to the expected AD security group but still cannot open a share. What should you inspect?','Check effective token membership, share and NTFS permissions, applicable denies and the actual resource path.','Add the user to Domain Admins.','Change the OU without verifying group membership.','Assume gpresult lists every file permission.','Group membership is only one part of effective access; recent changes may require a refreshed logon token.'],
  1497:['A role stopped working after patching. What supports an approved rollback decision?','Correlate the installed update, service errors, dependencies and a tested recovery procedure.','Uninstall every recent update at once.','Confirm only that Windows started.','Use Get-HotFix alone as a complete inventory of every servicing change.','Evidence must tie the change to the impact and rollback must be verified.'],
  1498:['A department cannot access Teams. Which evidence distinguishes an access policy problem from service outage?','Check service health, affected users’ sign-in/error details, license and applied access policy.','Look only at the first five tenant users.','Remove Conditional Access for the whole tenant.','Treat device registration as proof of an active license.','Scope and relevant sign-in and service-health data provide distinct evidence.'],
  1499:['VLAN 20 works on one switch but not across the trunk. What is the best next check?','Inspect the VLAN, operational trunk allowed list and forwarding state on both ends.','Change all access ports to trunk mode.','Disable STP on the trunk to force forwarding.','Change the gateway address first.','The Layer 2 path must carry VLAN 20 and be in an appropriate forwarding state.'],
  1500:['A branch route disappears while OSPF neighbors remain Full. What should you check next?','Inspect advertised prefixes, routing table and policy, then test the actual forwarding path.','Assume a Full neighbor proves every prefix is installed.','Restart OSPF on every router.','Prefer the default route over a matching longer prefix.','Adjacency is not proof that a route was learned, selected or forwarded correctly.'],
  1501:['One capture shows retransmissions during a slow request. What is the most defensible next step?','Compare synchronized captures along the path and application timing; account for capture loss and offload.','Declare the server NIC defective.','Assume every duplicate ACK proves congestion.','Capture only unrelated broadcast traffic.','Retransmissions are evidence of transport behavior, not a unique diagnosis.'],
  1502:['A sign-in is flagged for impossible travel. Which next action uses the alert responsibly?','Review the actual sign-ins, VPN/proxy context, risk signals and account activity; follow the incident playbook.','Treat travel speed alone as proof of a compromised account.','Delete the account before preserving logs.','Disable MFA because the alert might be a false positive.','Risk alerts can have legitimate explanations; investigate and contain verified risk.'],
  1503:['An EDR alert is associated with a finance workstation. Which response is most appropriate?','Follow the incident playbook for risk-based containment, evidence preservation, scoping and escalation.','Delete the flagged file before recording evidence.','Reimage every workstation without assessing scope.','Ignore it because Defender is running.','Response requires evidence and controlled containment, not unverified destructive action.'],
  1504:['A VM datastore is almost full and snapshots are growing. What should happen before reclaiming space?','Inspect snapshot dependencies, workload/storage usage and a verified consolidation or recovery plan.','Delete snapshot files manually from the datastore.','Create more snapshots to replace backups.','Assume free space on an unrelated guest filesystem solves it.','Snapshot chains and datastore capacity require platform-aware management.'],
  1505:['A backup repository passes an integrity check. What demonstrates recovery is meeting business requirements?','Restore a representative workload in isolation and measure recovery time and restored data age.','The repository check alone.','RAID status shows all disks available.','The timestamp of the backup job alone.','Integrity checks are useful but do not demonstrate application recoverability, RTO or RPO.'],
  1506:['Pods are Pending and a deployment rollout is stalled. Which evidence is most useful first?','Inspect affected pod conditions and events, scheduler/resource constraints, image-pull status and node state.','Restart all production nodes at once.','Change the readiness probe before checking scheduling.','Assume the deployment replica count proves healthy pods.','Pending pods may not be scheduled or may be waiting for setup; their conditions and events identify the branch to investigate.'],
  1507:['A cloud VM is unreachable and spending rises. Which method avoids conflating the problems?','Check scoped network and identity evidence for reachability, and separately inspect cost attribution and usage.','Delete the VM to test whether the bill decreases.','Make every security group allow all inbound traffic.','Assume running status proves its service is accessible.','Reachability and cost are separate hypotheses; investigate both with scoped evidence.'],
  1508:['A Terraform plan proposes replacing a production database. What is the correct next action?','Stop before apply; review replacement cause, state, dependencies, data protection and change approval.','Apply automatically because the plan was generated successfully.','Remove the resource from state to hide the replacement.','Run parallel applies to shorten downtime.','A plan is evidence of proposed changes, including destructive replacement; investigate before approving.'],
  1509:['Prometheus reports up=1 for an application target. Does that establish the user-facing SLO is met?','No; check the defined user-facing SLI, measurement window and error-budget burn.','Yes, because every application request succeeded.','Yes, if the database contains any rows.','No, but restarting the target is always required.','up=1 indicates successful scraping, not user-facing availability or latency.'],
  1524:['Two sites use overlapping private IPv4 ranges and must route to one another. What design issue should you resolve before deployment?','Create non-overlapping address plans or an explicitly tested translation/separate routing design.','Enable encryption and assume it resolves duplicate routes.','Use the same default gateway at both sites to avoid ambiguity.','Increase every route metric equally.','VPN encryption does not resolve overlapping routing prefixes. Record routing, firewall, identity and recovery requirements.'],
  1525:['An isolated application restore finishes but clients cannot sign in. Should the recovery exercise be marked successful?','No; validate application dependencies and user-facing workflows, record data age/time and investigate the failure.','Yes; the restore tool ended without errors.','Yes; the VM powers on.','No; erase the remaining backups and start over.','A recovery exercise is successful only against its defined validation objectives, including dependencies and user-visible operation.'],
  1526:['Before handing an automated service to another administrator, which evidence supports operational readiness?','Reviewed versioned configuration, repeatable tests, alert and recovery runbooks, ownership and documented access.','A working demo on the author’s laptop only.','Credentials stored directly in the deployment script.','An undocumented scheduled task that cannot be reproduced.','Handover means another authorized operator can deploy, observe, diagnose and recover the service safely.']
 };
 for(const [id,check] of Object.entries(advancedChecks)){
  const l=LESSONS.find(l=>l.id===Number(id));if(!l)continue;
  const [q,correct,...rest]=check;const why=rest.pop();const opts=[correct,...rest];
  const target=l.id%4;[opts[0],opts[target]]=[opts[target],opts[0]];
  l.quiz={q,opts,a:target,why};
 }
 /* Technical review: corrections keep stable lesson IDs and progress keys. */
 const lesson=id=>LESSONS.find(l=>l.id===id);
 const revise=(id,fn)=>fn(lesson(id));
 const correct=(l,answer,why)=>{l.quiz.opts[l.quiz.a]=answer;l.quiz.why=why;};
 const exampleLab=(l,title,goal,teach,outputs)=>{
  Object.assign(l.lab,{title,goal,teach,outputs:outputs.map(o=>'Illustrative simulator output — not live execution.\n'+o),hint:'Start with: '+goal[0],prompt:'Practise the commands in this simulator. The displayed examples are fictional; real results depend on your system and prerequisites.'});
  l.lab.output=l.lab.outputs[0];
 };
 const tcpGoal=['Get-NetTCPConnection -State Listen','Test-NetConnection server01 -Port 443','ping 192.168.1.1'];
 for(const id of [4,13])revise(id,l=>exampleLab(l,'powershell',tcpGoal,['List local TCP listeners; this does not establish external reachability.','Test a TCP connection to the example server and port; it does not test HTTP or TLS.','Check whether the gateway answers ICMP Echo; a blocked reply is not proof of failure.'],['LocalAddress LocalPort State\n------------ --------- -----\n0.0.0.0      443       Listen\n127.0.0.1    8080      Listen','ComputerName: server01\nRemotePort: 443\nTcpTestSucceeded: True','Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nAn ICMP Echo Reply was received.']));
 revise(3,l=>{l.summary='Switches forward Ethernet frames by MAC address and VLAN. ARP resolves an on-link IPv4 address to a link-layer address; ordinary requests are broadcast and replies usually unicast.';l.quiz.why='A normal ARP request uses the Ethernet broadcast MAC within the local Layer 2 broadcast domain.';});
 revise(4,l=>{l.summary='TCP provides a reliable, ordered byte stream. UDP sends datagrams without transport-level delivery, ordering or latency guarantees. Ports help identify transport endpoints.';l.concepts[1]='UDP has no TCP-style handshake or retransmission; applications may implement their own reliability. Lower overhead does not guarantee lower latency.';l.quiz.q='Which transport is commonly used for real-time voice media (for example RTP) when timeliness matters more than retransmitting every lost packet?';l.quiz.why='UDP does not impose TCP retransmission and in-order delivery; applications handle loss and timing. Some systems use other transports or fallbacks.';});
 revise(8,l=>{
  l.steps[3].detail='If the advertisement contains a suitable autonomous prefix with a nonzero valid lifetime, the client can form an address and perform Duplicate Address Detection.';
  exampleLab(l,'bash',['ip -6 addr show dev eth0','ip -6 route show','ping -6 -c 4 fe80::1%eth0'],['Show IPv6 addresses on eth0. The interface name varies on real hosts.','Show IPv6 routes; a default route may have a link-local next hop.','Test ICMPv6 Echo to the link-local gateway using the interface scope.'],['2: eth0: <UP,LOWER_UP> mtu 1500\n    inet6 2001:db8:1::42/64 scope global\n    inet6 fe80::42/64 scope link\n2001:db8::/32 is reserved for documentation.','2001:db8:1::/64 dev eth0 proto ra metric 100\ndefault via fe80::1 dev eth0 proto ra metric 100','PING fe80::1%eth0(fe80::1%eth0) 56 data bytes\n64 bytes from fe80::1%eth0: icmp_seq=1 ttl=64 time=0.8 ms\n--- fe80::1%eth0 ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss']);
 });
 revise(16,l=>{l.steps[0].detail='Destination 10.20.5.9. Installed routes include 10.20.5.8/32 (does not match), 10.20.5.0/24, 10.20.0.0/16 and 0.0.0.0/0.';l.steps[1].detail='The /24 is the longest matching installed prefix. A /32 matching 10.20.5.9 would win instead; forwarding also requires a usable next hop.';});
 revise(18,l=>{l.concepts[1]='WireGuard AllowedIPs selects the peer by outgoing destination and checks authorized incoming source addresses. The host must also have appropriate OS routes.';correct(l,'Outgoing destination-to-peer selection and authorized incoming source ranges','AllowedIPs is WireGuard cryptokey routing and inbound source authorization; OS routing must also send traffic to the interface.');});
 revise(46,l=>{l.concepts[0]='Redundant RAID levels can improve availability for specified disk failures; RAID 0 provides no redundancy. RAID is not a backup.';});
 revise(75,l=>correct(l,'No — DNSSEC authenticates signed DNS data; it does not hide queried names','DNSSEC validates origin and integrity for correctly signed data; insecure unsigned zones are not automatically bogus. DoH/DoT protect DNS transport between their endpoints.'));
 revise(21,l=>{l.concepts[0]='Use a default-deny policy with explicitly approved access where practical. Rule evaluation and priority depend on the firewall platform.';l.concepts[2]='Use least privilege and time-limited privileged access where supported; persistent emergency access is tightly controlled.';});
 revise(27,l=>{l.summary='Linux access depends on identity, groups and permission rules. sudo can authorize selected elevated commands; logging and limits depend on configuration.';});
 revise(34,l=>{l.quiz.q='When accessing a file over SMB, how do share and NTFS access checks combine?';correct(l,'The request must pass both share and NTFS access checks','The effective permission is constrained by both checks. Group memberships and applicable deny rules must be evaluated within each access check.');});
 revise(47,l=>{l.concepts[2]='Volumes can retain data after container removal until explicitly removed or pruned; a volume is not an independent backup.';});
 revise(57,l=>{l.concepts[1]='Transactions group changes with commit or rollback. Atomicity and durability depend on the database engine, configuration and supported failure model.';});
 revise(60,l=>{l.concepts[0]='Firmware (UEFI or legacy BIOS) starts a configured boot path, commonly a bootloader that loads a kernel and optional initramfs.';l.concepts[1]='The kernel initializes hardware and starts early userspace if configured; the final root filesystem normally runs PID 1, commonly systemd.';});
 // Specialty principles are repeated in the card, explanation and diagram.
 const principle=(id,next)=>revise(id,l=>{
  const old=l.principle;l.principle=next;
  for(const k of ['summary','onJob','mistake'])if(typeof l[k]==='string')l[k]=l[k].replaceAll(old,next);
  l.concepts=l.concepts.map(x=>x.replaceAll(old,next));
  for(const s of l.steps)s.detail=s.detail.replaceAll(old,next);
  l.quiz.why=l.quiz.why.replaceAll(old,next);
 });
 principle(119,'Without an inherited default ACL, umask clears permission bits from the requested creation mode. A directory default ACL can change the calculation; mode 0666 with mask 0027 gives 0640 in the ordinary case.');
 principle(210,'Universal groups can combine accounts and appropriate groups across domains in the same forest. Universal group membership is replicated to global catalog servers; consider membership churn and replication.');
 principle(267,'An unknown-destination unicast frame is normally flooded to eligible forwarding ports in the same VLAN, unless platform controls such as unknown-unicast suppression restrict it.');
 principle(298,'Valid IPv6 Router Advertisements may provide on-link/autonomous prefixes and configuration flags; a nonzero router lifetime can establish a default router.');
 principle(320,'UDP does not provide reliable ordered delivery. QUIC implements reliability for stream data above UDP by sending lost information in new frames/packets, rather than retransmitting an identical QUIC packet.');
 principle(342,'Password verification should use salted, adaptive password hashing with an appropriate work factor, not plaintext or reversible encryption.');
 principle(345,'CVE Numbering Authorities assign CVE IDs to vulnerabilities. A record can be reserved before it is published; an ID alone does not establish applicability or severity.');
 principle(407,'Publishing maps host ports to container endpoints; binding affects exposure. Docker Engine releases before 28.0.0 had a same-L2-network exception for ports published to localhost; check versions, network mode and firewall rules.');
 principle(420,'Failed readiness normally removes a pod from ready Service endpoints (configuration can differ). Repeated liveness failures restart the affected container according to kubelet behavior; readiness alone does not restart it.');
 principle(463,'A primary key uniquely identifies rows and ordinarily requires non-null key values. SQLite legacy ordinary rowid tables can allow NULL in non-INTEGER primary keys unless NOT NULL, STRICT or WITHOUT ROWID applies.');
 principle(464,'Foreign keys enforce referenced relationship rules when enforcement is enabled; SQLite requires checking PRAGMA foreign_keys for each connection. Deferred constraints can be checked at transaction commit.');
 principle(477,'Spans represent timed operations and relationships in a trace. A long child span suggests where to investigate; timing alone does not establish root cause. Account for instrumentation and overlap.');
 revise(1485,l=>{l.concepts[2]='Conditional Access evaluates configured user, application and other conditions, then enforces grant/session controls or blocks access. Risk-based policies require appropriate licensing.';l.concepts[3]='Maintain protected, monitored emergency access accounts with independent authentication and carefully reviewed exclusions; test access regularly.';correct(l,'Applies configured access policies, such as requiring MFA or a compliant device or blocking access','Policies evaluate configured assignment and conditions, not just risky sign-ins. Test policy impact and preserve emergency access.');});
 revise(1486,l=>{correct(l,'Retire is intended to remove managed organizational settings/data; wipe is a reset or data-removal action whose behavior depends on platform and selected options','Check device ownership, enrollment type, platform, selected wipe options, data backups and approval. Neither action has identical behavior on every device.');});
 revise(1487,l=>{l.concepts[2]='OneDrive stores personal work files; standard Teams channel files use the team SharePoint site, private/shared channels have their own SharePoint sites, and chat uploads usually reside in the uploader’s OneDrive.';l.quiz.q='Where do files uploaded to a standard Teams channel live?';correct(l,'In the team’s SharePoint site','Standard channels use the team site. Private and shared channels have separate SharePoint sites; chat uploads generally use OneDrive.');});
 revise(1488,l=>{correct(l,'Check application reachability and relevant firewall rules/logs; if approved, use the narrowest required rule','A failed connection is not proof the firewall blocked it. Diagnose first and make only an authorized, scoped change if necessary; never disable protection wholesale.');});
 revise(1512,l=>{l.lab.title='powershell';l.concepts[3]='Prefer phishing-resistant MFA for all users where feasible, with stronger requirements for privileged roles, staged deployment, monitored emergency access and appropriate licensing.';l.quiz.why='Report-only logs the estimated effect on observed sign-ins; review coverage and pilot before enforcement. It does not guarantee no lockouts.';});
 revise(1513,l=>{l.lab.title='powershell';l.concepts[3]='Retire and wipe effects vary by platform, enrollment and options. Confirm ownership, backup needs, scope and authorization before either action.';l.quiz.why='Check compliance and whether the applicable access policy actually requires it; investigate sign-in errors and mail configuration as needed.';});
 revise(1514,l=>{l.concepts[1]='DMARC passes when at least one aligned authentication mechanism passes: SPF with an aligned envelope sender domain, or DKIM with an aligned signing domain. It does not prove a message is safe.';l.lab.goal[1]='Resolve-DnsName -Name example.com -Type MX';l.lab.outputs[1]='Illustrative simulator output — not live execution.\nName: example.com\nType: MX\nNameExchange: .\nPreference: 0\nA null MX indicates this example domain does not accept mail; it does not diagnose delivery to another domain.';l.lab.teach[1]='PowerShell DNS lookup for MX records. This checks published mail exchanger records, not delivery or message trace.';});
 revise(1517,l=>{l.concepts[1]='Assess severity and scope, then coordinate risk-based containment: approved device isolation, account restrictions or session revocation as needed. Preserve evidence and follow the response plan.';l.concepts[3]='Hunt relevant indicators and behavior across the affected environment; scope based on available telemetry and document gaps.';});
 revise(1515,l=>{l.concepts.push('Get-HotFix reports updates supplied by the CBS Quick Fix Engineering provider; it is not a complete inventory of all installed updates. Cross-check servicing history and management reports.');});
 // Prevent the generic Kubernetes module note from implying PDBs prevent node loss.
 for(const l of LESSONS)l.concepts=l.concepts.map(c=>c.replace('requests/limits, probes, PodDisruptionBudgets, network policies and image provenance decide whether a cluster survives a node loss.','resource requests, probes, topology and replica placement support resilience. PodDisruptionBudgets constrain voluntary evictions, not unexpected node failures. Network policy and image provenance address separate security concerns.'));
 // Focused scripting quizzes and command-specific illustrative examples.
 const scriptChecks={
  1518:{q:['What does Where-Object do in Get-Service | Where-Object Status -eq Running?','Filters the service objects to those with Running status','Starts all stopped services','Exports the service list to CSV','Sorts by process CPU','Where-Object selects matching objects without starting services.'],concept:'PowerShell pipelines pass objects. Where-Object filters, Sort-Object orders, Select-Object selects properties or a subset, and Export-Csv writes a file.',title:'powershell',g:['Get-Service | Where-Object Status -eq Running','Get-Process | Sort-Object CPU -Descending | Select-Object -First 5'],t:['Filter services by current status without changing them.','Sort processes by accumulated CPU time (seconds), not instantaneous CPU percentage, and select the first five.'],o:['Status   Name       DisplayName\nRunning  Spooler    Print Spooler\nRunning  WinDefend  Microsoft Defender Antivirus Service','Handles  CPU(s)  Id    ProcessName\n250      80.25   3200  explorer\n180      45.10   4200  msedge\n120      20.50   5120  pwsh\n90       15.20   6000  notepad\n80       8.70    7000  taskmgr']},
  1519:{q:['When does PowerShell -WhatIf preview a change?','When the command supports ShouldProcess and implements it correctly','On every external program automatically','Only after the change is committed','It guarantees a full rollback','WhatIf is supported by certain cmdlets/functions; it cannot guarantee that arbitrary code is side-effect-free.'],concept:'Use -WhatIf on commands that support ShouldProcess. Use -ErrorAction Stop for catchable terminating errors where appropriate. Transcripts write session logs, may contain secrets, and are not complete audit trails.',title:'powershell',g:['New-Item -ItemType File -Path .\\academy-demo.txt -WhatIf','try { Get-Item .\\missing.txt -ErrorAction Stop } catch { Write-Output "File lookup failed" }'],t:['Preview creation of a file without creating it. Check support before relying on WhatIf.','Convert the lookup error to a terminating error and handle it; the example assumes missing.txt is absent.'],o:['What if: Performing the operation "Create File" on target "academy-demo.txt".\nNo file was created in this example.','File lookup failed\nExample assumes the file does not exist.']},
  1520:{q:['Which function serializes a Python dictionary to a JSON string?','json.dumps','json.load','csv.reader','pathlib.Path','json.dumps returns JSON text; json.dump writes it to a file-like object.'],concept:'csv.reader parses CSV rows; json.dumps serializes objects to JSON text; context managers close files when done. Use explicit encoding and avoid logging secrets.',title:'bash',g:['python3 -c "import csv;print(list(csv.reader([\'host,status\',\'lab01,ok\'])))"','python3 -c "import json;print(json.dumps({\'host\':\'lab01\',\'status\':\'ok\'}))"'],t:['Parse two in-memory CSV lines into rows. No file is written.','Serialize a dictionary to JSON text. No file is written.'],o:["[['host', 'status'], ['lab01', 'ok']]",'{"host": "lab01", "status": "ok"}']},
  1521:{q:['What does bash -n script.sh verify?','Bash syntax without executing the ordinary script commands','Every command is available and works','The script is safe to run in production','The script completed successfully on every input','A zero syntax-check exit code is not a runtime, dependency or safety test.'],concept:'Quote expansions, check exit codes immediately and test scripts with representative inputs. bash -n checks syntax without ordinary execution; set -e has exceptions and is not a substitute for error handling.',title:'bash',g:['bash -n script.sh','echo $?'],t:['Syntax-check the supplied script file; this does not execute its ordinary commands or test dependencies.','Immediately display the preceding command’s exit status. 0 is success for this syntax check.'],o:['(No stdout for a syntactically valid script.)','0\nThe syntax check succeeded; runtime behavior remains untested.']},
  1522:{q:['Does git status showing a clean working tree prove a change has been reviewed?','No; it describes local working-tree/index state, not review or CI status','Yes; clean means merged into main','Yes; no secrets can have been committed','Yes; all remote branches are synchronized','Review the diff, CI and approval separately; local status alone does not establish those facts.'],concept:'git status describes local state; git log shows reachable commit history. Branch small changes, review diffs, test, and never commit secrets. A clean tree is not a passing review.',title:'bash',g:['git status --short --branch','git log --oneline -5'],t:['Show branch and short working-tree status.','Show up to five reachable commits in abbreviated one-line form.'],o:['## feature/report...origin/feature/report','a1b2c3d Add CSV report test\n928abcd Handle empty input\n1f23abc Initial report script']},
  1523:{q:['A scheduled job ran at the expected time. What still needs checking?','Its exit status, useful output, downstream result and alerting','Nothing; scheduler execution proves success','Whether all users have administrator access','Whether all logging has been disabled','A schedule triggers execution; it does not prove the task completed successfully.'],concept:'Cron and Windows Task Scheduler are distinct platforms. Configure identity, time zone, overlap controls, logs, exit-status alerts and validation of results.',title:'mixed (Linux / Windows)',g:['crontab -l','schtasks /query /tn "AcademyLab"'],t:['Linux shell: list the current user’s crontab; a missing crontab may return an error.','Windows Command Prompt or PowerShell: query the named Windows task. This is a separate platform example, not a Bash command.'],o:['15 2 * * * /home/learner/bin/report.sh','Folder: \\\nTaskName      Next Run Time          Status\nAcademyLab    1/2/2027 2:15:00 AM    Ready']}
 };
 for(const [id,c] of Object.entries(scriptChecks))revise(Number(id),l=>{
  const [q,answer,...rest]=c.q,why=rest.pop(),opts=[answer,...rest];const a=l.id%4;[opts[0],opts[a]]=[opts[a],opts[0]];l.quiz={q,opts,a,why};
  l.concepts[0]=c.concept;exampleLab(l,c.title,c.g,c.t,c.o);
 });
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
  ['MTU','Largest IP packet size a link can carry without fragmentation, typically 1500 bytes on standard Ethernet.'],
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
  ['Socket','A software communication endpoint. An Internet socket commonly uses an IP address, port and transport protocol.'],
  ['Broadcast','One message sent to every device in the local network segment.'],
  ['Unicast','One message sent to exactly one device.'],
  ['Hop','One step a packet takes from one device/router to the next.'],
  ['Latency','How long data takes to travel; lower is faster to respond.'],
  ['Bandwidth','How much data can move per second; different from latency.'],
  ['Throughput','How much data actually moved per second in practice.'],
  ['Snapshot','Saved point-in-time state you can roll back to; not a separate backup copy.'],
  ['Rollback','Returning to the previous known-good version after a change.'],
  ['Idempotent','Repeating an operation leaves the intended state unchanged after the first successful run; it does not guarantee the operation is safe.'],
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
   <p class="muted">You do not need to learn everything at once. Pick where you are. Start with the short foundation lessons. Read the key ideas, then follow the illustrated workflow and practise.</p></div></div>
   <div class="start-grid">
    <button type="button" class="start-card" data-start="zero"><strong>🌱 I know nothing yet</strong><span>Computers, files, internet basics. No experience needed.</span><em>Start from zero →</em></button>
    <button type="button" class="start-card" data-start="helpdesk"><strong>🎧 I want a helpdesk job</strong><span>Tickets, users, passwords, Windows and troubleshooting.</span><em>Helpdesk path →</em></button>
    <button type="button" class="start-card" data-start="network"><strong>🌐 I want networking</strong><span>IP, DNS, DHCP, switches, routers — packet by packet.</span><em>Networking path →</em></button>
    <button type="button" class="start-card" data-start="advanced"><strong>🚀 I already work in IT</strong><span>Servers, cloud, automation, security and enterprise labs.</span><em>Advanced path →</em></button>
   </div>
   <div class="learn-loop" aria-label="How learning works here">
    <span><b>1</b> Read the explanation</span><span><b>2</b> Watch it work</span>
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
   if(t)navigateToSection(t,{behavior:'smooth',block:'start'});
  };
  sec.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{
   const k=b.dataset.start;
   if(k==='zero'){const c=document.querySelector('#continueBtn');if(c)c.click()}
   else if(k==='helpdesk')go('helpdesk');
   else if(k==='network')go('DNS');
   else go('',' #programSection'.trim());
  });
  sec.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();
   const t=document.querySelector(a.dataset.jump);if(t)navigateToSection(t,{behavior:'smooth'})});

  const cheat=document.createElement('section');
  cheat.className='home-section';cheat.id='cheatSection';
  const sheets=[["🌐 Networking first checks", [["ipconfig /all", "Windows: IP, gateway, DNS, DHCP"], ["ping 192.168.1.1", "Reach gateway?"], ["ping example.com", "Name + reachability"], ["nslookup example.com", "DNS answer + server"], ["tracert example.com", "Windows path hops"], ["traceroute example.com", "Linux path hops"], ["arp -a", "Windows ARP cache"], ["ip neigh", "Linux neighbour/ARP table"], ["ip addr", "Linux interfaces/IPs"], ["ip route", "Linux default gateway"], ["ss -tuln", "Linux listening ports"], ["netstat -ano", "Windows connections + PID"]]], ["🧭 Troubleshooting order", [["1. What changed?", "Most faults follow a change"], ["2. One user or everyone?", "Scope first"], ["3. IP or name?", "IP ok + name fail = DNS"], ["4. Gateway reachable?", "LAN vs internet"], ["5. Evidence, then fix", "One change at a time"], ["6. Verify with user", "Real task, not just green icon"], ["7. Document", "Cause, fix, prevention"]]], ["📡 DNS & DHCP", [["nslookup -type=MX example.com", "Mail servers"], ["nslookup -type=TXT example.com", "SPF/verification records"], ["dig example.com A", "Linux A record"], ["dig +short example.com", "Short answer only"], ["dig @8.8.8.8 example.com", "Ask a specific resolver"], ["ipconfig /flushdns", "⚠ Clear Windows DNS cache"], ["ipconfig /release", "⚠ Release DHCP lease"], ["ipconfig /renew", "⚠ Renew DHCP lease"], ["Get-DhcpServerv4Scope", "Windows DHCP scopes (server)"], ["Get-DhcpServerv4Lease -ScopeId <scope>", "Leases in a scope"]]], ["🔢 Subnetting quick maths", [["/24 = 255.255.255.0", "254 usable hosts"], ["/25 = 255.255.255.128", "126 usable"], ["/26 = 255.255.255.192", "62 usable"], ["/27 = 255.255.255.224", "30 usable"], ["/28 = 255.255.255.240", "14 usable"], ["/29 = 255.255.255.248", "6 usable"], ["/30 = 255.255.255.252", "2 usable (point-to-point)"], ["/31", "RFC 3021 point-to-point, both usable"], ["/32", "Single host route"], ["Hosts = 2^(32-prefix) - 2", "Usable hosts formula (normal subnets)"], ["Network = IP AND mask", "First address"], ["Broadcast = last address", "All host bits 1"]]], ["🔌 Common ports", [["22 TCP", "SSH / SFTP"], ["25 TCP", "SMTP relay"], ["53 UDP/TCP", "DNS"], ["67/68 UDP", "DHCP server/client"], ["80 TCP", "HTTP"], ["88 TCP/UDP", "Kerberos"], ["110 / 995 TCP", "POP3 / POP3S"], ["123 UDP", "NTP time"], ["135 TCP", "RPC endpoint mapper"], ["137-139", "NetBIOS"], ["143 / 993 TCP", "IMAP / IMAPS"], ["389 / 636 TCP", "LDAP / LDAPS"], ["443 TCP", "HTTPS"], ["445 TCP", "SMB file sharing"], ["465 / 587 TCP", "SMTP submission"], ["1433 TCP", "SQL Server"], ["3268/3269 TCP", "AD Global Catalog"], ["3389 TCP", "RDP"], ["5985/5986 TCP", "WinRM HTTP/HTTPS"]]], ["🧱 OSI model", [["7 Application", "HTTP, DNS, SMTP — user apps"], ["6 Presentation", "TLS, encoding, compression"], ["5 Session", "Sessions, RPC"], ["4 Transport", "TCP/UDP, ports"], ["3 Network", "IP, routers, ICMP"], ["2 Data Link", "Ethernet, MAC, switches, VLANs"], ["1 Physical", "Cables, signals, Wi-Fi radio"], ["Mnemonic", "Please Do Not Throw Sausage Pizza Away (1→7)"], ["Encapsulation", "Data→Segment→Packet→Frame→Bits"]]], ["🪟 Windows first checks", [["hostname", "Machine name"], ["whoami /all", "User + groups + privileges"], ["systeminfo", "OS, model, uptime info"], ["Get-ComputerInfo", "Model + Windows version"], ["winver", "Windows version dialog"], ["dsregcmd /status", "Domain/Entra join state"], ["gpresult /r", "Applied policies"], ["gpupdate /force", "⚠ Force policy refresh"], ["sfc /scannow", "⚠ Repair system files (admin)"], ["DISM /Online /Cleanup-Image /RestoreHealth", "⚠ Repair Windows image (admin)"], ["chkdsk C:", "Check disk (read-only scan)"], ["eventvwr.msc", "Event Viewer"], ["services.msc", "Services console"], ["devmgmt.msc", "Device Manager"], ["diskmgmt.msc", "Disk Management"]]], ["⚡ PowerShell essentials", [["Get-Service", "Services + state"], ["Get-Process | Sort CPU -Descending", "Top CPU processes"], ["Get-WinEvent -LogName System -MaxEvents 20", "Latest system events"], ["Get-ChildItem -Recurse -Filter *.log", "Find files"], ["Select-String -Path *.log -Pattern error", "Search text in files"], ["Test-NetConnection example.com -Port 443", "TCP port test"], ["Resolve-DnsName example.com", "DNS lookup"], ["Get-NetIPConfiguration", "IP/gateway/DNS"], ["Get-ADUser <user> -Properties MemberOf", "AD user + groups"], ["Export-Csv report.csv -NoTypeInformation", "Save results to CSV"], ["Get-Help <cmd> -Examples", "Help with examples"], ["$_", "Current pipeline object"]]], ["🏢 Active Directory", [["Get-ADUser -Filter *", "List users (scope it in prod)"], ["Get-ADGroupMember <group>", "Group members"], ["Add-ADGroupMember <group> <user>", "⚠ Add member"], ["Unlock-ADAccount <user>", "⚠ Unlock account"], ["Search-ADAccount -LockedOut", "Locked accounts"], ["repadmin /showrepl", "Replication status"], ["repadmin /replsummary", "Replication summary"], ["dcdiag /v", "DC health checks"], ["nltest /dsgetdc:<domain>", "Find a domain controller"], ["Get-ADDomainController -Filter *", "All DCs"], ["klist", "Kerberos tickets"], ["w32tm /query /status", "Time sync status"]]], ["☁️ Entra ID & identity", [["dsregcmd /status", "Join + PRT state"], ["Connect-MgGraph", "⚠ Sign in to Microsoft Graph PowerShell"], ["Get-MgUser -UserId <upn>", "User details via Graph"], ["Get-MgUserAuthenticationMethod -UserId <upn>", "MFA methods"], ["Revoke-MgUserSignInSession -UserId <upn>", "⚠ Revoke sessions (incident)"], ["Conditional Access", "Policy: who + device + risk → allow/block/MFA"], ["PIM", "Just-in-time admin elevation"], ["SSPR", "Self-service password reset"], ["MFA fatigue", "Never approve prompts you did not start"]]], ["📧 Microsoft 365 & Exchange", [["Get-Mailbox <user>", "Mailbox details"], ["Get-MailboxStatistics <user>", "Mailbox size/items"], ["Get-MessageTrace -RecipientAddress <addr>", "Trace mail flow"], ["Get-MailboxPermission <mailbox>", "Who can open it"], ["Add-MailboxPermission <mb> -User <u> -AccessRights FullAccess", "⚠ Grant mailbox access"], ["Get-TransportRule", "Mail flow rules"], ["SPF", "Which servers may send for domain"], ["DKIM", "Cryptographic mail signature"], ["DMARC", "Policy if SPF/DKIM fail + reporting"], ["MX record", "Where inbound mail goes"]]], ["📱 Intune & devices", [["Company Portal", "User app: compliance + apps"], ["Sync device", "Force check-in from Intune/Portal"], ["Compliance policy", "Rules: encryption, OS, firewall"], ["Configuration profile", "Settings pushed to devices"], ["Autopilot", "Zero-touch Windows enrolment"], ["BitLocker escrow", "Recovery key stored in Entra/AD"], ["Wipe vs Retire", "Wipe = erase all; Retire = remove company data"], ["Win32 app", "Packaged app deployment (.intunewin)"]]], ["🐧 Linux first checks", [["hostname", "Machine name"], ["whoami; id", "User + groups"], ["uname -a", "Kernel/system"], ["df -h", "Disk space"], ["df -i", "Inodes"], ["free -h", "Memory/swap"], ["uptime", "Load averages"], ["top / htop", "Live processes"], ["ps aux", "All processes"], ["lsblk -f", "Disks/filesystems"], ["ip a", "Interfaces/IPs"], ["ss -tuln", "Listening ports"], ["cat /etc/os-release", "Distro version"]]], ["🐚 Bash essentials", [["ls -la", "List all, long format"], ["cd -", "Back to previous directory"], ["pwd", "Where am I"], ["grep -R \"error\" /var/log", "Search recursively"], ["find /etc -name \"*.conf\"", "Find files by name"], ["tail -f /var/log/syslog", "Follow log live"], ["chmod 640 file", "Owner rw, group r, others none"], ["chown user:group file", "⚠ Change owner"], ["sudo -l", "What sudo may I run"], ["history", "Command history"], ["Ctrl+R", "Search history"], ["| pipe", "Send output to next command"], ["> file", "⚠ Overwrite file with output"], [">> file", "Append to file"]]], ["⚙️ systemd & logs", [["systemctl status <svc>", "Service state + recent log"], ["systemctl start|stop|restart <svc>", "⚠ Control service"], ["systemctl enable <svc>", "Start at boot"], ["systemctl --failed", "Failed units"], ["journalctl -u <svc> -n 50 --no-pager", "Service logs"], ["journalctl -f", "Follow all logs"], ["journalctl --since \"1 hour ago\"", "Recent logs"], ["journalctl -p err -b", "Errors this boot"], ["systemd-analyze blame", "Slow boot services"]]], ["🌐 Cisco IOS basics", [["enable", "Privileged mode"], ["configure terminal", "⚠ Config mode"], ["show ip interface brief", "Interfaces + IPs"], ["show vlan brief", "VLANs + ports"], ["show mac address-table", "MAC → port"], ["show ip route", "Routing table"], ["show running-config", "Current config"], ["copy running-config startup-config", "⚠ Save config"], ["interface GigabitEthernet0/1", "⚠ Select interface"], ["switchport mode access", "⚠ Access port"], ["switchport access vlan 10", "⚠ Assign VLAN"], ["show spanning-tree", "STP state"], ["show etherchannel summary", "LACP bundles"]]], ["🛡️ Firewall & VPN", [["Least privilege rule", "Exact source→dest→port only"], ["Deny by default", "Block unless explicitly allowed"], ["Stateful", "Replies to allowed flows pass"], ["NAT", "Private ↔ public translation"], ["PAT", "Many private → one public + ports"], ["Site-to-site VPN", "Office ↔ office tunnel"], ["Remote-access VPN", "User → office tunnel"], ["Split tunnel", "Only corp traffic in VPN"], ["Full tunnel", "All traffic in VPN"], ["IPsec phases", "IKE (control) + ESP (data)"], ["WireGuard", "Simple modern VPN, UDP"], ["Check deny logs first", "Prove what firewall blocked"]]], ["🔐 Security & Defender", [["Get-MpComputerStatus", "Defender state"], ["Update-MpSignature", "⚠ Update Defender definitions"], ["Start-MpScan -ScanType QuickScan", "⚠ Quick scan"], ["Event 4624", "Successful sign-in (Security log)"], ["Event 4625", "Failed sign-in"], ["Event 4740", "Account locked out"], ["Event 4720", "User account created"], ["Event 7045", "Service installed (System)"], ["Least privilege", "Only access needed for job"], ["MFA everywhere", "Especially admins + remote"], ["Patch pilot ring", "Test small, then broad"]]], ["☁️ Azure basics", [["az login", "⚠ Sign in Azure CLI"], ["az account show", "Current subscription"], ["az vm list -o table", "List VMs"], ["az vm show -g <rg> -n <vm>", "VM details"], ["az network nsg list -o table", "Network security groups"], ["Resource group", "Container for related resources"], ["NSG", "Allow/deny network rules"], ["Managed identity", "Azure-managed app identity, no secret"], ["Azure Policy", "Governance rules"], ["Cost alerts", "Budget + anomaly alerts"]]], ["☁️ AWS basics", [["aws sts get-caller-identity", "Who am I in AWS"], ["aws ec2 describe-instances", "List EC2 instances"], ["aws s3 ls", "List buckets"], ["Security group", "Stateful instance firewall"], ["IAM role", "Temporary permissions, no keys"], ["VPC", "Private network in AWS"], ["CloudWatch", "Metrics/logs/alarms"], ["Snapshot before change", "Rollback point"]]], ["🐳 Docker", [["docker ps", "Running containers"], ["docker ps -a", "All containers"], ["docker images", "Local images"], ["docker logs <container>", "Container logs"], ["docker exec -it <c> sh", "⚠ Shell inside container"], ["docker compose up -d", "⚠ Start compose stack"], ["docker compose down", "⚠ Stop compose stack"], ["docker system df", "Disk used by Docker"], ["Volume", "Persistent data outside container"], ["Image vs container", "Recipe vs running instance"]]], ["☸️ Kubernetes", [["kubectl get pods -A", "Pods all namespaces"], ["kubectl describe pod <pod>", "Pod events/details"], ["kubectl logs <pod>", "Pod logs"], ["kubectl get svc", "Services"], ["kubectl get nodes", "Cluster nodes"], ["kubectl apply -f file.yaml", "⚠ Apply manifest"], ["kubectl rollout status deploy/<name>", "Deployment rollout"], ["Namespace", "Logical separation"], ["Ingress", "HTTP routing into cluster"]]], ["🔀 Git essentials", [["git status", "What changed"], ["git add .", "⚠ Stage changes"], ["git commit -m \"msg\"", "⚠ Commit staged"], ["git pull", "⚠ Fetch + merge remote"], ["git push", "⚠ Publish commits"], ["git branch", "List branches"], ["git switch <branch>", "Switch branch"], ["git log --oneline -10", "Recent history"], ["git diff", "Unstaged changes"], ["git stash", "⚠ Shelve changes temporarily"], ["Never commit secrets", "Keys/passwords stay out"]]], ["🗄️ SQL basics", [["SELECT * FROM users;", "Read rows (limit in prod)"], ["SELECT name FROM users WHERE active=1;", "Filter rows"], ["INSERT INTO t (a) VALUES (1);", "⚠ Add row"], ["UPDATE t SET a=1 WHERE id=2;", "⚠ Change rows — always WHERE"], ["DELETE FROM t WHERE id=2;", "⚠ Delete rows — always WHERE"], ["JOIN", "Combine tables on key"], ["GROUP BY", "Aggregate per group"], ["INDEX", "Faster lookups, slower writes"], ["Backup before migration", "Rollback point"], ["EXPLAIN <query>", "Query plan"]]], ["🌍 HTTP & web", [["200 OK", "Success"], ["301 / 302", "Permanent / temporary redirect"], ["400 Bad Request", "Client sent invalid request"], ["401 Unauthorized", "Not authenticated"], ["403 Forbidden", "Authenticated, not allowed"], ["404 Not Found", "Resource missing"], ["500 Server Error", "Server-side fault"], ["502 Bad Gateway", "Upstream invalid response"], ["503 Unavailable", "Overloaded/maintenance"], ["curl -I https://example.com", "Headers only"], ["curl -v https://example.com", "Verbose request/debug"], ["DNS → TCP → TLS → HTTP", "Web request order"]]], ["🔒 Certificates & OpenSSL", [["openssl x509 -in cert.pem -noout -dates", "Expiry dates"], ["openssl x509 -in cert.pem -noout -subject -issuer", "Who + issuer"], ["openssl s_client -connect host:443 -servername host", "Live TLS check"], ["SAN", "Hostnames cert is valid for"], ["Chain", "Leaf → intermediate → root"], ["Private key", "Never share/commit"], ["Renewal alerts", "30/14/7 days before expiry"], ["ACME / Let's Encrypt", "Automated free certs"]]], ["✉️ Email authentication", [["SPF TXT", "v=spf1 include:... -all"], ["DKIM selector", "Public key in DNS, sign outbound"], ["DMARC TXT", "v=DMARC1; p=none/quarantine/reject"], ["Alignment", "From domain matches SPF/DKIM domain"], ["MX", "Inbound mail servers + priority"], ["PTR / rDNS", "IP → hostname, helps reputation"], ["Check headers", "Authentication-Results line"]]], ["🤖 Ansible & Terraform", [["ansible all -m ping", "Check hosts reachable"], ["ansible-playbook site.yml --check", "Dry run"], ["Idempotent", "Run twice = same result"], ["Inventory", "Hosts + groups"], ["Terraform plan", "Preview changes"], ["Terraform apply", "⚠ Make changes"], ["Terraform state", "Record of managed infra"], ["Never edit state by hand", "Use terraform commands"]]], ["🐍 Python for sysadmins", [["python3 --version", "Version"], ["pip list", "Installed packages"], ["import os, subprocess", "System tasks"], ["pathlib.Path", "File paths"], ["requests.get(url)", "HTTP request"], ["csv module", "Read/write CSV"], ["json module", "Parse JSON"], ["venv", "Isolated environment"], ["print(f\"{name}\")", "f-string formatting"]]], ["📊 Monitoring & backup", [["CPU / RAM / disk / network", "Four golden resources"], ["Alert 80/90% disk", "Before it fills"], ["RPO", "Max data loss time"], ["RTO", "Max restore time"], ["3-2-1 backup", "3 copies, 2 media, 1 offsite"], ["Test restore", "Backup is real only if restore works"], ["Uptime ≠ health", "Test the real user task"], ["Log retention", "Keep enough to investigate"]]], ["🖥️ Virtualization", [["Hypervisor", "Runs VMs on host"], ["Type 1", "Bare-metal (ESXi, Hyper-V host)"], ["Type 2", "On OS (VirtualBox, Workstation)"], ["Snapshot", "Point-in-time, not a backup"], ["vCPU / vRAM", "Allocated, can overcommit carefully"], ["Thin vs thick disk", "Grow as used vs pre-allocated"], ["VMotion / live migration", "Move VM without downtime"]]], ["🔎 Regex quick reference", [[".", "Any character"], ["*", "0 or more"], ["+", "1 or more"], ["?", "0 or 1 / optional"], ["^ / $", "Start / end of line"], ["[0-9]", "Any digit"], ["\\d \\w \\s", "Digit / word / space"], ["a|b", "a or b"], ["(group)", "Capture group"], ["grep -E \"error|fail\" log", "Extended regex search"]]], ["⌨️ Vim survival", [[":q!", "Quit without saving"], [":wq", "Save and quit"], ["i", "Insert mode"], ["Esc", "Normal mode"], ["dd", "Delete line"], ["yy / p", "Copy line / paste"], ["/text", "Search"], ["u", "Undo"], ["gg / G", "Top / bottom of file"]]], ["🧰 Hardware & helpdesk", [["POST beeps / lights", "Hardware self-test clues"], ["Reseat RAM/cables", "Power off first, ESD care"], ["SMART status", "Disk health prediction"], ["Thermal paste / fans", "Overheating checks"], ["Known-good swap", "Prove part vs system"], ["Ticket notes", "Impact, evidence, fix, verify"], ["Set expectations", "Next update time, honestly"], ["Never ask password", "Verify identity by process"]]]];
  const totalRows=sheets.reduce((n,x)=>n+x[1].length,0);
  cheat.innerHTML='<div class="section-heading"><div><p class="eyebrow">CHEAT SHEETS</p><h2>Commands you will use every week</h2><p class="muted">'+sheets.length+' cheat sheets · '+totalRows+' entries. Search anything, tap Copy, paste into the lesson terminal or your own lab. Read-only checks first — ⚠ means it changes something, understand before running.</p><p><label>Search cheat sheets <input id="cheatSearch" type="search" placeholder="DNS, port, linux, MFA, git…"></label> <button type="button" class="chip-btn" id="cheatDownload">⬇ Download all (.md)</button> <button type="button" class="chip-btn" id="cheatPrint">🖨 Print</button> <span id="cheatCount" aria-live="polite"></span></p></div></div>'+
   '<div class="cheat-grid">'+sheets.map(([t,rows])=>'<article class="cheat-card" data-cheat="'+esc((t+' '+rows.flat().join(' ')).toLowerCase())+'"><h3>'+esc(t)+'</h3>'+
    rows.map(([c,d])=>'<div class="cheat-row"><code>'+esc(c)+'</code><span>'+esc(d)+'</span><button type="button" class="chip-btn" data-copy="'+esc(c)+'">Copy</button></div>').join('')+'</article>').join('')+'</div>';
  const catalog=document.querySelector('#catalogSection');
  if(catalog)catalog.before(cheat);else home.append(cheat);
  cheat.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
   try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied ✓'}
   catch{b.textContent='Copy failed'}
   setTimeout(()=>b.textContent='Copy',1600);
  });
  const cheatSearch=cheat.querySelector('#cheatSearch'),cheatCount=cheat.querySelector('#cheatCount');
  if(cheatSearch)cheatSearch.oninput=()=>{const q=cheatSearch.value.trim().toLowerCase();let shown=0;
   cheat.querySelectorAll('.cheat-card').forEach(card=>{const hit=!q||q.split(/\s+/).every(w=>card.dataset.cheat.includes(w));card.hidden=!hit;if(hit)shown++});
   if(cheatCount)cheatCount.textContent=q?(shown?shown+' of '+sheets.length+' sheets match':'No cheat sheets match “'+cheatSearch.value.trim()+'” — try a shorter word like dns, port or linux.'):'';};
  const dl=cheat.querySelector('#cheatDownload');
  if(dl)dl.onclick=()=>{const md='# Sysadmin Academy cheat sheets\n\nOriginal reference. ⚠ = changes something; understand before running.\n\n'+sheets.map(([t,rows])=>'## '+t+'\n\n'+rows.map(([c,d])=>'- `'+c+'` — '+d).join('\n')).join('\n\n')+'\n';
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));a.download='sysadmin-cheat-sheets.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
  const pr=cheat.querySelector('#cheatPrint');if(pr)pr.onclick=()=>window.print();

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
    store.set('checklists',saved)};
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
   '<div class="cheat-grid">'+official.map(([t,d,u,src])=>'<article class="cheat-card official-card"><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p><p class="muted">Official source: '+esc(src)+'</p><a class="chip-btn" href="'+u+'" target="_blank" rel="noopener noreferrer">Open official lab ↗</a></article>').join('')+'</div>';
  const interview=document.querySelector('#interviewSection');
  if(interview)interview.before(labs);else home.append(labs);

  /* Simple / All view toggle: beginners see less, nothing is removed. */
  const nav=document.querySelector('#quickNav');
  if(nav&&!document.querySelector('#simpleToggle')){
   const b=document.createElement('button');b.type='button';b.id='simpleToggle';b.className='chip-btn';
   const apply=simple=>{
    document.body.classList.toggle('simple-home',simple);
    b.textContent=simple?'Simple view: ON — tap to show everything':'Showing everything — tap for Simple view';
    b.setAttribute('aria-label',simple?'Simple view is on. Tap to show everything.':'Showing everything. Tap for Simple view.');
    b.setAttribute('aria-pressed',String(simple));
    store.set('simple',simple)
   };
   let simple=true;try{const v=localStorage.getItem('sysadmin-academy-simple');if(v!==null)simple=JSON.parse(v)}catch{}
   b.onclick=()=>apply(!document.body.classList.contains('simple-home'));
   nav.append(b);apply(simple);
   const links=[['#startHere','🌱 Start here'],['#cheatSection','⌨️ Cheat sheets'],['#checklistSection','✅ Checklists'],['#officialLabs','🧪 Official labs']];
   for(const [h,t] of links.reverse()){
    const a=document.createElement('a');a.href=h;a.textContent=t;
    a.onclick=e=>{e.preventDefault();const el=document.querySelector(h);
     if(el)navigateToSection(el,{behavior:'smooth',block:'start'})};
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

