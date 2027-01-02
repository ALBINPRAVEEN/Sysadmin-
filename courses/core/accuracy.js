'use strict';
// Accuracy pass: qualify simplified teaching statements; keep stable lesson IDs.
function revise(id,changes){Object.assign(LESSONS[id],changes);}
function idea(id,i,text){LESSONS[id].concepts[i]=text;}
function stepText(id,i,text){LESSONS[id].steps[i].detail=text;}
function correctQuiz(id,q,correct,why){const quiz=LESSONS[id].quiz;quiz.q=q;quiz.opts[quiz.a]=correct;quiz.why=why;}
revise(0,{summary:'A web request travels through local network devices and routers to a server. Paths, delays and protocols vary.'});
stepText(0,3,'The server sends packets back. In this IPv4 NAT example the gateway reverses the mapping; a routed public address needs no NAT.');
revise(1,{onJob:'A Windows client with a self-assigned 169.254.x.x address may not have obtained a DHCP lease. Check the intended address mode, DHCP scope, relay and VLAN before diagnosing the fault.'});
correctQuiz(1,'A Windows PC configured for DHCP has self-assigned 169.254.10.5. What is a likely explanation?','No DHCP lease was obtained; IPv4 link-local address assigned','169.254.0.0/16 is IPv4 link-local. On Windows, APIPA commonly occurs when a DHCP-configured client cannot obtain a lease; the address alone is not proof of a server outage.');
revise(2,{summary:'DNS maps domain names to records. Recursive resolvers find answers and cache them according to DNS rules.'});
correctQuiz(2,'An IP test succeeds but name resolution fails. What should you investigate first?','DNS/name resolution','A successful IP test shows some connectivity; test the configured resolver and the specific DNS query before concluding the cause.');
idea(3,1,'Switches learn source MAC addresses per VLAN; unknown unicast is normally flooded to eligible forwarding ports in that VLAN.');
idea(3,2,'A normal IPv4 ARP request is broadcast and the reply usually unicast; cache behavior varies.');
idea(5,0,'An access port typically maps untagged data into one VLAN. An 802.1Q trunk carries allowed VLANs; its native VLAN may be untagged.');
stepText(5,1,'Trunks carry permitted VLANs, using tags except where native-VLAN configuration allows untagged frames.');
stepText(5,4,'Normal Layer 2 broadcasts stay within their VLAN. Relays and misconfiguration can create other paths.');
revise(6,{summary:'Protocols encapsulate data with headers and sometimes trailers; the receiver processes the corresponding layers. Not every OSI layer adds a separate header.'});
stepText(6,1,'TCP adds ports, sequence numbers and flags; UDP adds ports, length and checksum instead.');
stepText(7,0,'A conventional /24 has 256 addresses and 254 ordinary usable host addresses. Choose broadcast-domain size based on design needs.');
stepText(7,3,'A gateway uses a valid host address in each subnet; choosing the first usable address is a common convention, not a requirement.');
stepText(7,4,'Four aligned, contiguous /26 prefixes can be advertised as one /24 when the aggregate accurately represents reachable networks.');
revise(8,{summary:'IPv6 uses 128-bit addresses, no broadcast, and does not require NAT for ordinary end-to-end addressing. SLAAC and NDP support local configuration and discovery.'});
idea(8,0,'IPv6-enabled interfaces normally form a link-local address; SLAAC can form additional addresses from advertised autonomous prefixes.');
idea(8,1,'NDP uses ICMPv6. Neighbor solicitations may be multicast or unicast; solicited advertisements are usually unicast, with multicast in some cases.');
idea(8,2,'Router Advertisements provide default-router lifetime, prefix information and flags; DNS servers may be included through RDNSS.');
idea(9,0,'Initial Discover and selecting-state Request usually broadcast from client UDP 68 to server UDP 67. Lease renewal can use unicast.');
idea(9,1,'Offers can carry address, subnet mask, default router, DNS and lease duration; delivery can be broadcast or unicast.');
revise(10,{summary:'A recursive resolver can query root, TLD and authoritative servers when its cache cannot answer. DNS uses both UDP and TCP port 53.'});
idea(11,0,'For common 20 MHz 2.4 GHz US/Canada deployments, channels 1, 6 and 11 are a conventional non-overlapping plan. Allowed channels depend on region.');
stepText(11,0,'A client discovers available APs and chooses an association using its own roaming and security criteria, not necessarily the strongest signal alone.');
stepText(11,1,'Depending on security mode, authentication uses a passphrase-derived mechanism or enterprise EAP; per-session traffic keys are established.');
stepText(11,2,'Stations contend for shared airtime with carrier sensing and backoff; overlapping transmissions and modern multi-user scheduling are possible.');
stepText(11,4,'802.11r can reduce transition latency when supported and configured, but cannot guarantee uninterrupted calls.');
correctQuiz(11,'What is a common non-overlapping 20 MHz channel plan in the 2.4 GHz band in Canada/US?','1, 6, 11','For conventional 20 MHz planning these channels are spaced 25 MHz apart. Other regulatory domains and designs differ.');
stepText(12,4,'A correctly configured encrypted tunnel protects the inner traffic; the ISP can still observe outer endpoints, timing and traffic volume.');
LESSONS[12].quiz.why='Overlapping subnets can make ordinary routing ambiguous. Renumbering is usually simplest; translation or separate routing contexts may be alternatives.';
idea(13,1,'The advertised receive window limits outstanding data for flow control. The congestion window also constrains TCP transmission.');
revise(14,{summary:'In this fresh HTTPS-over-TCP example, DNS, TCP and TLS precede the HTTP request. Cached DNS, reused connections and HTTP/3 change the sequence.'});
idea(14,0,'A full TLS 1.3 handshake normally needs one round trip after the transport connection; authentication messages after ServerHello are encrypted.');
idea(14,1,'SNI normally identifies the hostname unless protected by ECH. ALPN negotiates the application protocol, such as h2 or http/1.1.');
correctQuiz(14,'For a new HTTPS-over-TCP connection with no cached DNS result, what is the illustrative order?','DNS → TCP → TLS → HTTP','This is a fresh TCP example; HTTP/3 uses QUIC and TLS together, and existing connections can be reused.');
idea(15,1,'In this NAT/PAT example, replies match the stored translation tuple; firewall policy is a separate control. Unsolicited traffic generally needs an allowed mapping.');
stepText(15,2,'The response is addressed to the translated public socket; private IPs are not exposed by the IP header in this example.');
stepText(15,5,'Without a matching translation or inbound mapping, this illustrative device cannot forward the request to a private host. Actual logging/drop behavior depends on policy.');
LESSONS[15].quiz.why='PAT mappings distinguish sessions by protocol and relevant address/port tuples; translated source ports can be distinct in this example.';
idea(16,0,'For the same prefix, Cisco IOS defaults include connected 0, static 1, OSPF 110 and eBGP 20. Administrative distance selects a route source; the forwarding plane then uses longest prefix match among installed routes.');
stepText(16,1,'Among these installed matching prefixes, /24 is most specific. Actual forwarding also requires a usable next hop and policy.');
stepText(16,2,'OSPF neighbors exchange link-state information. Routers within an area build a consistent topology database and calculate shortest paths.');
idea(17,2,'LACP can aggregate compatible links; hashing commonly keeps a given flow on one member, while different flows can share aggregate capacity.');
stepText(17,5,'A failure can trigger STP reconvergence or remove an aggregation member. Interruption and recovery depend on topology and configuration.');
idea(18,0,'IKEv2 negotiates IPsec security associations; ESP protects traffic as configured. NAT traversal typically encapsulates ESP in UDP 4500.');
idea(18,2,'Encapsulation overhead varies with protocol, outer IP version, padding and options. Calculate effective MTU; TCP MSS adjustment only helps TCP.');
stepText(18,2,'The ISP sees outer endpoint addresses and traffic metadata: WireGuard uses UDP, IPsec may use native ESP or UDP for NAT traversal.');
stepText(19,1,'Use a literal address, for example ip.addr == 203.0.113.10 && tcp.port == 443, to isolate conversations involving that address and port.');
stepText(19,2,'No SYN-ACK is a symptom, not proof of filtering; a reset indicates active rejection or termination. TLS alerts can have several causes.');
stepText(19,3,'Repeated segments or duplicate ACKs may indicate loss or reordering; zero receive window indicates the receiver advertised no buffer space.');
stepText(19,4,'Compare capture points with synchronized clocks and account for capture loss, offload, routing asymmetry and policy before assigning root cause.');
revise(20,{summary:'Unique passwords, phishing-resistant MFA and secure session handling reduce account takeover risk. No one control prevents every attack.'});
idea(20,1,'MFA combines at least two different factor types: knowledge, possession or inherence. Two passwords are not MFA.');
idea(20,2,'Phishing can steal sessions. Properly implemented FIDO2/passkeys resist verifier impersonation, but session theft still requires controls.');
LESSONS[20].quiz.why='Unique passwords reduce credential reuse; MFA reduces takeover risk but does not prevent every attack.';
stepText(20,1,'The identity system verifies credentials using a secure mechanism, such as a salted password hash or public-key authentication.');
stepText(20,3,'A successful login may establish a session or issue tokens depending on the application and protocol.');
stepText(21,2,'With a default-deny policy, unmatched traffic is denied. Logging is configurable.');
revise(22,{summary:'TLS protects confidentiality and integrity in transit; a properly verified server certificate authenticates the endpoint.'});
idea(23,0,'Prioritize patching using verified exploitability, exposure, business impact and operational risk.');
idea(23,2,'3-2-1 backups: three copies including production, two storage media/types, one offsite. Offline or immutable copies can further improve resilience.');
stepText(23,4,'Protected recovery copies improve recovery options; verify restore integrity, credentials, retention and isolation.');
LESSONS[23].quiz.why='An untested backup may still be valid, but recoverability and restore time remain unproven.';
stepText(24,3,'Some identity systems support revocation or continuous access evaluation; actual enforcement depends on token, app and configuration.');
idea(27,2,'sudo can log attempts and approved command executions depending on configuration; command output and nested actions are not automatically captured.');
stepText(27,1,'Kernel checks effective credentials, mode bits, ACLs and other applicable controls. Privileged capabilities can alter ordinary access decisions.');
stepText(27,2,'sudo evaluates policy and may require authentication; logging depends on configuration.');
idea(28,2,'Enable creates install links for future activation where supported; start activates a unit now. A unit may also be activated by dependencies, sockets or timers.');
stepText(28,1,'systemd can apply cgroup resource controls when configured and supervise service processes.');
stepText(28,2,'Service output may go to journald depending on unit configuration; inspect the configured logging destination.');
revise(29,{summary:'Package managers support updates; df, du, top and ps provide different resource evidence. Correlate these signals before changing systems.'});
idea(29,2,'Load average includes runnable and some blocked tasks on Linux; compare CPU use, I/O waits and workload context.');
stepText(29,2,'A full filesystem may prevent services from writing logs or data; verify space and inode usage.');
revise(30,{summary:'SSH can provide secure remote access. Verify host keys, protect private keys and test access before hardening login policy.'});
stepText(30,1,'The client signs authentication data with its private key; the server verifies the signature. The private key is not sent.');
stepText(30,2,'After confirming key authentication and a recovery path, review effective sshd policy; some configurations also need keyboard-interactive controls.');
stepText(30,3,'Where installed and configured, Fail2ban can apply temporary bans after matching failures; avoid locking out authorized users.');
idea(31,1,'Use appropriate security groups for scalable access. Individual grants are possible when justified and reviewed.');
stepText(31,2,'Group Policy applies during relevant startup, sign-in and background refresh events, subject to scope and settings.');
idea(32,2,'-WhatIf previews changes for commands that implement ShouldProcess; it is not universal and cannot substitute for review.');
idea(33,0,'Default Group Policy order is Local → Site → Domain → OU (parent before child). Enforced links, inheritance, filtering and loopback can change the result.');
idea(33,1,'Device compliance can inform Conditional Access when supported and configured; compliance alone does not automatically block all resources.');
stepText(33,1,'Later applicable settings normally take precedence, subject to policy inheritance, enforced links, scope, filtering and processing extensions.');
stepText(33,3,'Configured Conditional Access policies can restrict access to selected resources when device compliance requirements are not met.');
correctQuiz(33,'In ordinary LSDOU processing, with conflicting applicable settings and no enforcement, inheritance or filtering exceptions, which OU generally wins?','Closest OU','Default ordering applies parent OUs before child OUs. Enforced links and other policy rules can change the actual result; verify with gpresult.');
idea(34,0,'AD-integrated DNS replicates through its configured directory partition and replication scope.');
idea(34,1,'Windows DHCP failover supports IPv4 scopes with two partners; clients must reach the relevant servers directly or through a relay. It improves availability but does not guarantee service.');
idea(34,2,'SMB access must satisfy both share and NTFS permissions; each permission check evaluates applicable groups, grants, denies and other access rules.');
idea(35,0,'Microsoft Entra Connect Sync or Cloud Sync can synchronize supported AD identities. Password hash synchronization, pass-through authentication and federation are distinct choices with different requirements.');
stepText(35,4,'Password writeback and HR-driven provisioning are optional capabilities with separate configuration, licensing and supported scope.');
revise(37,{summary:'Build a documented homelab and develop practical expertise. Choose certification paths aligned with your role and current vendor exam objectives.'});
idea(40,0,'Idempotent tasks converge to the intended state without additional changes on repeated runs; even idempotent changes require review for safety.');
LESSONS[40].quiz.why='An idempotent operation converges to the same intended state. That does not make initial execution inherently safe.';
idea(46,1,'RPO is the maximum tolerable loss measured in time; RTO is the target elapsed time to restore a service.');
idea(49,0,'Replication can reduce potential data loss depending on lag, acknowledgement behavior and failure conditions; it does not replace independent backups.');
idea(49,1,'A correctly implemented quorum/fencing design prevents conflicting writers. Quorum alone is not a guarantee if writers are not properly fenced.');
stepText(49,2,'Promote only an eligible standby after confirming the former writer cannot continue conflicting writes, using the supported quorum/fencing and recovery procedure.');
idea(47,0,'An image packages filesystem layers and metadata; a container is an instance that can be created, running, stopped or otherwise managed.');
idea(75,2,'A validating resolver distinguishes secure, insecure and bogus DNSSEC results. Unsigned zones are not automatically bogus.');
// Core technical reference reading (the 400 specialist cases and 1,000 exercises have their own links).
const CORE_REFERENCE={
 0:'https://www.rfc-editor.org/rfc/rfc1122',1:'https://www.rfc-editor.org/rfc/rfc2131',2:'https://www.rfc-editor.org/rfc/rfc1034',3:'https://www.rfc-editor.org/rfc/rfc826',4:'https://www.rfc-editor.org/rfc/rfc9293',5:'https://learningnetwork.cisco.com/s/ccna-exam-topics',6:'https://www.rfc-editor.org/rfc/rfc1122',7:'https://www.rfc-editor.org/rfc/rfc4632',8:'https://www.rfc-editor.org/rfc/rfc4861',9:'https://www.rfc-editor.org/rfc/rfc2131',10:'https://www.rfc-editor.org/rfc/rfc1035',11:'https://learningnetwork.cisco.com/s/ccna-exam-topics',12:'https://www.rfc-editor.org/rfc/rfc3022',13:'https://www.rfc-editor.org/rfc/rfc9293',14:'https://www.rfc-editor.org/rfc/rfc8446',15:'https://www.rfc-editor.org/rfc/rfc4787',16:'https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html',17:'https://learningnetwork.cisco.com/s/ccna-exam-topics',18:'https://www.rfc-editor.org/rfc/rfc4301',19:'https://www.wireshark.org/docs/wsug_html_chunked/ChapterCapture.html',20:'https://pages.nist.gov/800-63-4/',21:'https://csrc.nist.gov/pubs/sp/800/41/r1/final',22:'https://www.rfc-editor.org/rfc/rfc8446',23:'https://www.cisa.gov/stopransomware',24:'https://csrc.nist.gov/pubs/sp/800/207/final',25:'https://csrc.nist.gov/pubs/sp/800/61/r3/final',26:'https://www.gnu.org/software/coreutils/manual/html_node/ls-invocation.html',27:'https://www.sudo.ws/docs/man/sudoers.man/',28:'https://www.freedesktop.org/software/systemd/man/latest/systemctl.html',29:'https://documentation.ubuntu.com/server/how-to/software/package-management/',30:'https://man.openbsd.org/sshd_config',31:'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview',32:'https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/01-getting-started',33:'https://learn.microsoft.com/windows-server/identity/ad-ds/manage/group-policy/group-policy-processing',34:'https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/dhcp-top',35:'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/whatis-azure-ad-connect',36:'https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1',37:'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',38:'https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1',39:'https://sre.google/sre-book/monitoring-distributed-systems/',40:'https://developer.hashicorp.com/terraform/intro',
 41:'https://www.comptia.org/certifications/a',42:'https://www.gnu.org/software/coreutils/manual/html_node/File-name-manipulation.html',43:'https://learningnetwork.cisco.com/s/ccna-exam-topics',44:'https://www.comptia.org/certifications/a',45:'https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/overview',46:'https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final',47:'https://docs.docker.com/engine/storage/volumes/',48:'https://nginx.org/en/docs/http/ngx_http_proxy_module.html',49:'https://learn.microsoft.com/en-us/windows-server/failover-clustering/failover-clustering-overview',50:'https://learn.microsoft.com/en-us/windows-hardware/drivers/install/using-device-manager',51:'https://www.rfc-editor.org/rfc/rfc9110',52:'https://www.rfc-editor.org/rfc/rfc792',53:'https://www.rfc-editor.org/rfc/rfc5321',54:'https://man.openbsd.org/sftp',55:'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',56:'https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/',57:'https://www.postgresql.org/docs/current/tutorial-transactions.html',58:'https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell',59:'https://nginx.org/en/docs/debugging_log.html',60:'https://www.freedesktop.org/software/systemd/man/latest/bootup.html',61:'https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_and_managing_logical_volumes/index',62:'https://man7.org/linux/man-pages/man8/ip.8.html',63:'https://www.sudo.ws/docs/man/sudoers.man/',64:'https://www.gnu.org/software/bash/manual/html_node/Shell-Scripts.html',65:'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil',66:'https://learn.microsoft.com/en-us/windows-server/storage/file-server/file-server-smb-overview',67:'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview',68:'https://learn.microsoft.com/en-us/intune/device-security/compliance/overview',69:'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wbadmin',70:'https://www.rfc-editor.org/rfc/rfc5280',71:'https://csrc.nist.gov/pubs/sp/800/92/final',72:'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',73:'https://www.cisa.gov/stopransomware',74:'https://www.rfc-editor.org/rfc/rfc5905',75:'https://www.rfc-editor.org/rfc/rfc4033',76:'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview',77:'https://kubernetes.io/docs/concepts/workloads/pods/',78:'https://opentelemetry.io/docs/concepts/signals/',79:'https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_intro.html',80:'https://www.cisa.gov/resources/programs/continuous-diagnostics-and-mitigation-cdm-program',81:'https://sre.google/workbook/implementing-slos/',82:'https://www.postgresql.org/docs/current/tutorial-sql.html'};
for(const [id,url] of Object.entries(CORE_REFERENCE))LESSONS[id].source=url;

/* Every quick check has four options; yes/no questions gain real distractors. */
const QUIZ_FIX={45:{opts:['No — a VM shares the host operating system like a container','Yes — a VM normally runs its own guest operating system','Only if it has a dedicated physical CPU','Only on Windows hosts'],a:1},
52:{opts:['No — ICMP may be filtered while TCP 443 works','Yes — ping failure always means the service is down','Only if DNS also fails','Yes, unless the host is on Wi-Fi'],a:0},
72:{opts:['No — prioritise by verified risk, exposure and operational constraints','Yes — patch strictly in the order reported','Yes — always patch the oldest first','No — only patch after an incident'],a:0},
75:{opts:['Yes — DNSSEC encrypts every query','No — DNSSEC proves answers are authentic; it does not hide the names queried','Yes — but only for A records','No — DNSSEC hides names but not answers'],a:1},
76:{opts:['No — private applications should reach it privately, without a public IP','Yes — every database needs a public IP','Only if it uses TLS','Yes — otherwise backups cannot run'],a:0}};
for(const [id,fix] of Object.entries(QUIZ_FIX)){LESSONS[id].quiz.opts=fix.opts;LESSONS[id].quiz.a=fix.a}

// Student editorial review: distinguish examples, guarantees and observations.
idea(7,1,'For ordinary IPv4 subnets (/30 or shorter), the network address has host bits zero; the directed broadcast has host bits one. /31 point-to-point links and /32 host routes are exceptions.');
idea(7,2,'VLSM: allocate the largest needs first, using aligned blocks. Explicitly check each range for overlap and reserve space for growth.');
LESSONS[7].source='https://www.rfc-editor.org/rfc/rfc3021';
revise(12,{summary:'Routing picks paths. NAT translates addresses; PAT can let several clients share a public IPv4 address. An encrypted VPN can protect traffic over an untrusted network.'});
idea(12,1,'NAT translates IP addresses. PAT (also called NAPT) can translate transport ports and tracks mappings.');
stepText(12,1,'In this PAT example the router translates the source to a public address and records a transport-port mapping.');
idea(13,2,'TCP endpoints advertise their own maximum segment size (MSS) during connection setup. 1460 bytes is a common IPv4 example for a 1500-byte MTU and 20-byte IP and TCP headers.');
revise(15,{summary:'PAT lets multiple internal connections share a public IPv4 address by tracking transport mappings. Inspect the actual translation table before drawing conclusions.'});
correctQuiz(15,'How does PAT match replies to internal sessions?','By tracking protocol and the relevant address/port tuples','A translated port can be shared across different destinations on some NATs. The mapping must distinguish replies unambiguously.');
LESSONS[15].source='https://www.rfc-editor.org/rfc/rfc7857';
stepText(15,3,'The router matches the response to the recorded protocol and address/port mapping and rewrites the destination to 192.168.1.42:51514.');
idea(17,1,'STP elects a root bridge and selects loop-free forwarding paths. Other ports may be blocking or discarding, depending on port role and protocol.');
stepText(17,2,'A redundant Layer 2 path could create a loop. STP selects a loop-free topology; the alternate port in this example is discarding.');
stepText(17,3,'Two 1 Gbit/s members can provide up to 2 Gbit/s aggregate capacity in one direction across multiple flows; an individual flow is generally limited to one member.');
correctQuiz(19,'A capture shows repeated SYNs but no SYN-ACK or RST. What can you conclude?','The handshake is not completing; compare capture points and reachability','Filtering, packet loss, host availability and an asymmetric or failed return path are possible. These packets alone do not establish the cause.');
stepText(19,5,'Repeat the same test after the fix; compare handshake success, retransmissions, latency and application behaviour. Attach the relevant evidence to the ticket.');
idea(22,1,'A certificate binds a subject identity to a public key through an issuer signature. The TLS handshake demonstrates possession of the corresponding private key; the client must verify trust and identity.');
correctQuiz(22,'What does a valid TLS server certificate provide when verified against a trusted issuer and expected name?','A trusted binding between the server identity and public key','The certificate binds identity to a key. CertificateVerify in TLS 1.3 demonstrates possession of the associated private key; neither proves a website is harmless.');
stepText(22,4,'The handshake authenticates the server with proof of key possession and derives session keys; HTTP application data is then protected by TLS.');
idea(23,1,'EDR monitors endpoint activity and may use behaviour, signatures and other telemetry. Detection and response depend on configuration and coverage.');
correctQuiz(23,'What is still unknown if a backup has never been test-restored?','Whether it can be restored successfully within recovery objectives','A successful backup job is useful evidence, but only a representative restore can verify recoverability and elapsed recovery time.');
revise(24,{summary:'Zero Trust means no implicit trust based on location. Access decisions use identity, device state, resource and risk signals according to the configured policy.'});
idea(24,1,'Configured Conditional Access can use device compliance as a requirement for selected resources; enforcement is policy dependent.');
correctQuiz(24,'What is a core Zero Trust principle?','Grant resource access explicitly based on evaluated policy and context','Trust is not inherited simply from network location. Evaluate access for the relevant session/resource and reassess when supported and appropriate.');
revise(25,{summary:'Investigate suspected incidents using the response plan. Coordinate containment, evidence preservation, eradication and verified recovery according to impact and safety.'});
correctQuiz(25,'A confirmed compromised endpoint poses an active risk. What should the response team prioritize?','Coordinate containment and preserve evidence using the response plan','Containment must account for safety, critical services, scope and evidence. Do not reimage or destroy volatile evidence prematurely.');
revise(26,{summary:'Linux represents files, devices and many resources through a filesystem interface. Use a shell to navigate, inspect and automate tasks locally or remotely.'});
revise(28,{summary:'systemd manages units on many Linux distributions. Inspect status, service logs and dependencies to investigate failures.'});
stepText(28,3,'Use available logs and status as evidence; investigate dependencies or additional logs if the root cause is not yet clear.');
stepText(28,4,'Restart=on-failure can restart eligible failed processes, subject to restart limits and unit configuration.');
correctQuiz(28,'Which read-only checks are useful first for a failed systemd service?','systemctl status + journalctl','These show unit state and available journal messages. Additional logs or dependency checks may be needed.');
idea(29,0,'apt and dnf resolve dependencies and verify repository or package integrity according to their configured trust and signature policies.');
idea(30,0,'Use protected SSH keys and verify server host keys. MFA or hardware-backed keys can add protection where supported.');
idea(30,1,'Confirm a second working login and documented recovery access before changing root, password or keyboard-interactive authentication policy.');
correctQuiz(30,'What is a strong starting point when hardening SSH on a managed server?','Use protected keys and restrict direct root access after testing recovery','Requirements differ. Test key-based access, host-key verification, effective policy and a recovery path before disabling other login methods; consider MFA.');
revise(35,{summary:'Synchronize supported identities to Microsoft Entra ID, choose an appropriate sign-in method, and configure Conditional Access for the resources and identities it should protect.'});
stepText(47,1,'Ordinary Linux containers share a kernel with their Linux host or VM. Other isolation modes, such as Hyper-V isolation on Windows, may use a separate kernel.');
LESSONS[49].quiz.why='Verified fencing or an equivalent single-writer mechanism is required. Quorum can help determine which node may operate, but does not alone guarantee the old writer is stopped.';
