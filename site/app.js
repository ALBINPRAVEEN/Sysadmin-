'use strict';
/* Sysadmin Academy — original content, 100% free, no APIs, no tracking. */
const TRACKS=[
 {id:'networking',name:'🌐 Networking',nodes:[['You','laptop'],['Switch','LAN'],['Router','gateway'],['Internet','ISP'],['Server','destination']]},
 {id:'security',name:'🛡️ Security',nodes:[['User','you'],['Firewall','filter'],['Identity','MFA / SSO'],['Server','protected'],['Logs','SIEM']]},
 {id:'linux',name:'🐧 Linux',nodes:[['Shell','terminal'],['Kernel','core'],['Service','systemd'],['Files','/etc /var'],['Network','sockets']]},
 {id:'windows',name:'🪟 Windows',nodes:[['User','desktop'],['AD / Entra','identity'],['GPO / Intune','policy'],['Server','roles'],['Event Logs','evidence']]},
 {id:'workflow',name:'🧭 Workflow',nodes:[['Ticket','request'],['Triage','impact'],['Fix','change'],['Verify','test'],['Document','close']]}
];
const L=(track,level,title,mins,summary,concepts,steps,onJob,mistake,lab,quiz)=>({track,level,title,mins,summary,concepts,steps,onJob,mistake,lab,quiz});
const S=(from,to,label,detail)=>({from,to,label,detail});
const LESSONS=[
L('networking','Beginner','How the internet actually works',8,'Every click becomes packets that hop from your device, through your router and ISP, to a server — and back, in milliseconds.',
 ['Data is chopped into packets, each with source and destination addresses','Routers forward packets hop by hop; no single path is guaranteed','Protocols are agreed rules so different vendors can talk'],
 [S(0,1,'You send a request','Your browser creates packets addressed to a server IP. Your switch delivers them inside your local network.'),
  S(1,2,'Router takes over','The router (default gateway) sees the destination is outside your LAN and forwards the packet toward your ISP.'),
  S(2,3,'Across the internet','ISP and backbone routers each pick the next hop using routing tables. Packets may take different routes.'),
  S(3,4,'Server replies','The server sends response packets back. Your router delivers them to your device using its NAT table.'),
  S(4,0,'Page renders','Your browser reassembles packets in order, checks for loss, and renders the page.')],
 'When a user says “the internet is down”, you test each hop: device → switch → gateway → ISP → server.',
 'Assuming one cable or one server explains every outage. Always isolate the failing hop.',
 {title:'bash',prompt:'Check your path to the internet. Try the commands in order.',goal:['ping gateway','ping 8.8.8.8','tracert'],hint:'Start with: ping gateway'},
 {q:'What does a router do with a packet for another network?',opts:['Stores it forever','Forwards it toward the destination','Converts it to Wi-Fi','Deletes duplicates only'],a:1,why:'Routers forward packets hop by hop toward the destination network.'}),

L('networking','Beginner','IP addresses, subnets & DHCP',10,'IP is the address, subnet mask is the neighbourhood, gateway is the exit, and DHCP hands it all out automatically.',
 ['IPv4 = 32 bits, written as four numbers 0–255','/24 means first 24 bits are network, 254 usable hosts','DHCP: Discover → Offer → Request → Acknowledge (DORA)'],
 [S(0,1,'DHCP Discover','A new device broadcasts: “Is there a DHCP server?” because it has no address yet.'),
  S(1,2,'Offer','The DHCP server offers an IP, mask, gateway and DNS servers.'),
  S(2,0,'Request & Ack','The device requests that exact offer; the server acknowledges and records the lease.'),
  S(0,2,'Same subnet? Direct','If the target is in the same subnet, traffic goes directly via the switch.'),
  S(0,4,'Different subnet? Gateway','If not, packets go to the default gateway to be routed onward.')],
 '“No internet” with a 169.254.x.x address means DHCP failed — check the server, scope and VLAN.',
 'Setting a static IP inside the DHCP pool, causing a duplicate-address conflict later.',
 {title:'powershell',prompt:'Inspect addressing like a sysadmin.',goal:['ipconfig','ipconfig /all','ping gateway'],hint:'Start with: ipconfig'},
 {q:'A PC has 169.254.10.5. What happened?',opts:['It got a public IP','DHCP failed, APIPA self-assigned','DNS is down','The gateway is full'],a:1,why:'169.254.0.0/16 is APIPA — the device could not reach DHCP.'}),

L('networking','Beginner','DNS: the internet phonebook',8,'Names are for humans, IPs are for machines. DNS translates, caches, and quietly breaks everything when it fails.',
 ['A records = IPv4, AAAA = IPv6, CNAME = alias, MX = mail','Resolvers cache answers for the TTL','Internal DNS must resolve internal names — never send them to 8.8.8.8'],
 [S(0,1,'Browser asks','You type a name. The OS checks its cache and hosts file first.'),
  S(1,2,'Resolver queries','Your DNS resolver asks root, then TLD, then the authoritative server if it has no cached answer.'),
  S(2,0,'Answer + TTL','The IP returns with a time-to-live. Your device caches it until the TTL expires.'),
  S(0,4,'Connect by IP','Only now does the browser open a connection to the server IP.'),
  S(4,0,'Response','The server replies; the name never travels in the data packets.')],
 'Half of “the site is down” tickets are DNS. Test name vs IP to prove it in seconds.',
 'Pointing domain-joined PCs at public DNS, breaking AD logons and internal apps.',
 {title:'bash',prompt:'Prove whether DNS is the problem.',goal:['nslookup example.com','ping example.com','ping 1.1.1.1'],hint:'Start with: nslookup example.com'},
 {q:'Ping by IP works, ping by name fails. Culprit?',opts:['Gateway','DNS','Switch','Power supply'],a:1,why:'Connectivity is fine; name resolution is broken.'}),

L('networking','Intermediate','TCP vs UDP & ports',9,'TCP is a tracked delivery with receipts. UDP is postcards — fast, no guarantees. Ports tell the OS which app gets the data.',
 ['TCP: handshake, ordering, retransmission, flow control','UDP: no handshake, low overhead — DNS, voice, games','Well-known ports: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3389 RDP'],
 [S(0,4,'SYN','TCP starts with SYN: “I want to talk, my sequence starts here.”'),
  S(4,0,'SYN-ACK','Server replies SYN-ACK, agreeing and sending its own sequence number.'),
  S(0,4,'ACK + data','Client ACKs. The connection is open; data flows with acknowledgements.'),
  S(4,0,'Retransmit if lost','Missing segments are resent. The app sees a clean, ordered stream.'),
  S(0,4,'FIN close','Either side closes gracefully with FIN/ACK so nothing is cut off mid-write.')],
 '“Port closed” vs “filtered” vs “open” tells you if a service, firewall or host is at fault.',
 'Opening RDP 3389 to the whole internet instead of using VPN or a gateway.',
 {title:'powershell',prompt:'Check listening ports and a connection.',goal:['netstat','test-netconnection','ping gateway'],hint:'Start with: netstat'},
 {q:'Which protocol does a live voice call prefer?',opts:['TCP','UDP','ICMP','ARP'],a:1,why:'UDP avoids retransmission delay; a lost packet is better than a late one.'}),

L('networking','Intermediate','VLANs, switching & Wi-Fi',10,'VLANs split one switch into many isolated networks. Trunks carry them, access ports serve devices, Wi-Fi shares airtime.',
 ['Access port = one VLAN; trunk = many VLANs tagged 802.1Q','Inter-VLAN routing happens on a router or Layer-3 switch','Wi-Fi is half-duplex shared medium — channel reuse matters'],
 [S(0,1,'Frame enters access port','The switch tags the frame internally with the port’s VLAN.'),
  S(1,2,'Trunk carries tags','Uplinks carry many VLANs, each frame tagged so the next switch keeps them apart.'),
  S(2,3,'Routing between VLANs','Traffic for another VLAN must pass a router/firewall where policy can allow or deny it.'),
  S(3,4,'Delivered in target VLAN','The frame exits untagged on the destination access port.'),
  S(4,0,'Isolation holds','Broadcasts never leak between VLANs — that is the point.')],
 'Guest Wi-Fi, phones, servers and IoT each get a VLAN with firewall rules between them.',
 'Putting everything on VLAN 1 and calling it a network design.',
 {title:'bash',prompt:'Inspect interfaces and neighbours.',goal:['ip addr','ip route','arp'],hint:'Start with: ip addr'},
 {q:'What carries multiple VLANs between switches?',opts:['Access port','Trunk port','Console port','Loopback'],a:1,why:'Trunks tag frames with 802.1Q VLAN IDs.'}),

L('networking','Advanced','Routing, NAT & VPN',12,'Routing picks paths, NAT shares one public IP, and VPNs build encrypted tunnels across untrusted networks.',
 ['Static routes are manual; OSPF/BGP learn paths dynamically','NAT/PAT rewrites source IP+port and tracks sessions','Site-to-site VPN joins offices; remote-access VPN joins people'],
 [S(0,2,'Private packet leaves','Your PC sends from a private 192.168 address toward a public server.'),
  S(2,3,'NAT rewrite','The router rewrites source to its public IP with a unique port and records the mapping.'),
  S(3,4,'Server sees public IP','The server replies to the public address, unaware of your LAN.'),
  S(4,2,'Reply translated back','The router matches the port mapping and delivers to the right internal device.'),
  S(2,0,'VPN alternative','With a VPN, packets are encrypted inside a tunnel so the ISP sees only ciphertext.')],
 'Designing branch offices: VPN tunnels, split vs full tunnel, and route summarisation.',
 'Overlapping subnets at two sites — the classic VPN that connects but passes no traffic.',
 {title:'bash',prompt:'Read the routing table.',goal:['ip route','traceroute','ping gateway'],hint:'Start with: ip route'},
 {q:'Why do two sites need different subnets for a VPN?',opts:['Speed','Routing ambiguity','Licensing','Wi-Fi channels'],a:1,why:'Identical networks make destinations ambiguous; traffic never leaves.'}),

L('security','Beginner','Passwords, MFA & identity',8,'Identity is the new perimeter. Strong unique passwords plus MFA stop most account takeovers cold.',
 ['Password managers beat memory and reuse','MFA: something you know + have + are','Phishing steals sessions too — hardware keys resist it best'],
 [S(0,1,'Sign-in attempt','User enters credentials. The firewall/IdP checks risk signals like location and device.'),
  S(1,2,'Password verified','The identity provider verifies the password hash — it never stores the plain password.'),
  S(2,0,'MFA challenge','A push, code or security key proves the second factor.'),
  S(2,3,'Token issued','Short-lived access token + refresh token are issued to the app.'),
  S(3,4,'Everything logged','Success, failure and risk events land in logs for detection.')],
 'Enforcing MFA and conditional access in Entra ID is a core sysadmin skill.',
 'SMS MFA everywhere and no number-matching — push fatigue attacks win.',
 {title:'powershell',prompt:'Check account lockout clues.',goal:['whoami','net user','eventlog'],hint:'Start with: whoami'},
 {q:'Best defence against credential stuffing?',opts:['Longer usernames','Unique passwords + MFA','Hiding the login page','Weekly password changes'],a:1,why:'Uniqueness kills reuse; MFA blocks the rest.'}),

L('security','Beginner','Firewalls & least privilege',9,'A firewall decides what may pass. Least privilege decides what anyone may touch. Together they shrink the blast radius.',
 ['Default deny, then allow only what is needed','Stateful firewalls track connections, not just packets','Admin rights are borrowed, never owned all day'],
 [S(0,1,'Packet hits firewall','Source, destination, port and state are checked against rules top to bottom.'),
  S(1,3,'Allowed flow','Matching allow rule: packet passes and the session is tracked for replies.'),
  S(1,4,'Denied + logged','No match means drop and log — your evidence for investigations.'),
  S(0,2,'Admin just-in-time','Elevation is requested, approved, time-boxed, then removed.'),
  S(2,3,'Work with minimum rights','Daily work runs as a standard user; malware inherits only those rights.')],
 'Reviewing firewall rules and removing stale any-any rules is real security work.',
 '“Temporary” allow-any rules that live for years.',
 {title:'bash',prompt:'Review host firewall state.',goal:['ufw status','ss','journalctl'],hint:'Start with: ufw status'},
 {q:'Default firewall posture should be…',opts:['Allow all, block bad','Deny all, allow needed','Log only','Off on LAN'],a:1,why:'Default deny with explicit allows is least privilege.'}),

L('security','Intermediate','TLS, certificates & HTTPS',10,'TLS encrypts, authenticates the server, and proves data was not altered. Certificates chain trust to a root CA.',
 ['Handshake negotiates keys; symmetric crypto carries data','Certificate = identity + public key + CA signature','Expiry monitoring prevents the classic Monday outage'],
 [S(0,1,'Client hello','Browser offers TLS versions and cipher suites, with randomness.'),
  S(1,3,'Server certificate','Server sends its certificate chain for validation.'),
  S(0,2,'Verify chain','Browser checks signatures up to a trusted root, name match and expiry.'),
  S(0,3,'Keys agreed','Ephemeral key exchange creates session keys; forward secrecy protects past traffic.'),
  S(3,0,'Encrypted app data','HTTP flows inside TLS. Attackers see metadata, not content.')],
 'Renewing certs before expiry and fixing chain/order mistakes on servers.',
 'Clicking through certificate warnings on admin portals.',
 {title:'bash',prompt:'Inspect a TLS handshake.',goal:['curl','openssl','ping gateway'],hint:'Start with: curl'},
 {q:'What does a certificate prove?',opts:['The site is honest','Identity bound to a public key by a CA','No malware','Fast hosting'],a:1,why:'It authenticates identity and key ownership — not intentions.'}),

L('security','Intermediate','Patching, EDR & backups',10,'Patch fast, watch endpoints with EDR, and keep backups attackers cannot delete. Recovery is a security control.',
 ['Critical internet-facing patches go first','EDR sees behaviour, not just known signatures','3-2-1 backups: 3 copies, 2 media, 1 offline/immutable'],
 [S(0,1,'Vulnerability disclosed','A flaw is published; exploitation often starts within days.'),
  S(1,3,'Patch deployed','Test, ring-deploy to pilot group, then fleet-wide with reboot windows.'),
  S(3,4,'EDR watches','Endpoint agent flags suspicious behaviour even if something slips through.'),
  S(0,4,'Backup verified','Restore tests prove backups work before ransomware day.'),
  S(4,3,'Recover clean','Immutable copies let you rebuild without paying anyone.')],
 'Patch rings, maintenance windows and restore drills are weekly sysadmin life.',
 'Backups connected and writable by the same admin account ransomware steals.',
 {title:'powershell',prompt:'Check patch and protection status.',goal:['get-hotfix','get-mpcomputerstatus','eventlog'],hint:'Start with: get-hotfix'},
 {q:'A backup you never tested is…',opts:['Insurance','A hope, not a backup','Immutable','Offline'],a:1,why:'Untested restores fail when it matters most.'}),

L('security','Advanced','Zero Trust & conditional access',12,'Never trust, always verify: identity, device health, location and risk decide every single access.',
 ['Verify explicitly, use least privilege, assume breach','Device compliance gates access to data','Micro-segmentation limits lateral movement'],
 [S(0,2,'Access request','User and device present identity and health signals.'),
  S(2,1,'Policy evaluation','Conditional access weighs risk, location, app sensitivity and compliance.'),
  S(1,3,'Step-up or block','Risky sign-ins get MFA, password reset, or a hard block.'),
  S(3,4,'Session monitored','Tokens can be revoked mid-session when risk spikes.'),
  S(4,0,'Continuous verification','Trust is re-earned, not granted once at the VPN gate.')],
 'Designing Entra conditional access and Intune compliance for a hybrid fleet.',
 'A flat network where one phished laptop can reach every server.',
 {title:'powershell',prompt:'Review identity signals.',goal:['whoami','dsregcmd','eventlog'],hint:'Start with: dsregcmd'},
 {q:'Zero Trust core principle?',opts:['Trust the LAN','Verify every request','Bigger firewall','Hide servers'],a:1,why:'No implicit trust by network location.'}),

L('security','Advanced','Incident response workflow',12,'Contain first, eradicate second, recover third — and write everything down while it happens.',
 ['Preparation beats improvisation','Isolate hosts without destroying evidence','Communicate early: users, leadership, legal'],
 [S(4,0,'Alert fires','EDR or SIEM flags malicious behaviour on an endpoint.'),
  S(0,1,'Contain','Isolate the host from the network; disable compromised accounts.'),
  S(1,3,'Eradicate','Remove malware, close the entry point, rotate secrets.'),
  S(3,2,'Recover','Rebuild from known-good media, restore data, monitor closely.'),
  S(2,4,'Lessons learned','Timeline, root cause and fixes become tickets, not folklore.')],
 'Running the first hour of an incident calmly is a career-defining skill.',
 'Wiping the machine immediately and destroying the evidence of how they got in.',
 {title:'bash',prompt:'Start triage commands.',goal:['journalctl','ss','last'],hint:'Start with: journalctl'},
 {q:'First move on a compromised host?',opts:['Reimage instantly','Isolate and preserve evidence','Email everyone','Ignore alerts'],a:1,why:'Containment plus evidence enables real eradication.'}),

L('linux','Beginner','Linux from scratch: files & shell',8,'Everything is a file. The shell is your remote control: navigate, inspect, and automate with small sharp tools.',
 ['/etc config, /var logs/data, /home users, /usr programs','Permissions: owner/group/other × read/write/execute','Pipes chain tools: output of one feeds the next'],
 [S(0,3,'ls /etc','The shell lists configuration files. Tab completion saves typing and typos.'),
  S(0,1,'Kernel mediates','Every command asks the kernel for files, memory and devices.'),
  S(3,0,'cat a config','Reading config before editing it is a professional habit.'),
  S(0,2,'Pipe to grep','ls | grep conf filters output — small tools, composed.'),
  S(2,0,'History & man','man pages and shell history make you self-sufficient.')],
 'SSH into a server and orient yourself in 60 seconds: whoami, pwd, ls, df, free.',
 'Running everything as root because permissions feel inconvenient.',
 {title:'bash',prompt:'Explore the filesystem.',goal:['pwd','ls','cat /etc/os-release'],hint:'Start with: pwd'},
 {q:'Where do system config files live?',opts:['/home','/etc','/tmp','/boot only'],a:1,why:'/etc holds host configuration.'}),

L('linux','Beginner','Users, sudo & permissions',9,'Linux security starts with who you are and what files allow. sudo grants audited, temporary power.',
 ['chmod numbers: r=4 w=2 x=1','chown changes owner; groups share access','sudo logs every elevated command'],
 [S(0,3,'Check permissions','ls -l shows owner, group and rwx bits for each file.'),
  S(0,1,'Access denied','Kernel enforces bits on every open — no exceptions for convenience.'),
  S(0,2,'sudo command','sudo checks sudoers, asks your password, logs the action.'),
  S(2,3,'Fix ownership','chown/chgrp grant the service account exactly what it needs.'),
  S(3,0,'Verify least privilege','Service runs, files stay protected from everyone else.')],
 'Fixing “permission denied” properly instead of chmod 777.',
 'chmod 777 on web roots — world-writable code is an incident waiting.',
 {title:'bash',prompt:'Inspect identity and permissions.',goal:['whoami','id','ls -l'],hint:'Start with: id'},
 {q:'chmod 640 means…',opts:['Everyone writes','Owner rw, group r, others none','Owner executes','Public read'],a:1,why:'6=rw, 4=r, 0=none.'}),

L('linux','Intermediate','systemd services & logs',10,'systemd starts, supervises and restarts services. journalctl is where the truth about failures lives.',
 ['Units: service, timer, socket, target','systemctl status shows state + recent logs','Enable = start at boot; start = run now'],
 [S(0,2,'systemctl start app','systemd reads the unit file and launches the process as its service user.'),
  S(2,1,'Kernel supervises','Cgroups limit resources; systemd watches for crashes.'),
  S(2,3,'Logs to journal','stdout/stderr flow into the journal with timestamps and unit tags.'),
  S(0,3,'journalctl -u app','You read the exact failure instead of guessing.'),
  S(2,4,'Restart policy','Restart=on-failure brings the service back automatically.')],
 'Debugging a dead service in minutes with status + journal.',
 'Editing unit files without daemon-reload, then wondering why nothing changed.',
 {title:'bash',prompt:'Diagnose a service.',goal:['systemctl status','journalctl','ss'],hint:'Start with: systemctl status'},
 {q:'First command for a failed service?',opts:['reboot','systemctl status + journalctl','rm logs','chmod 777'],a:1,why:'Status and journal show the real error.'}),

L('linux','Intermediate','Packages, disks & processes',10,'Package managers keep software patched. df, du, top and ps explain where space and CPU went.',
 ['apt/dnf resolve dependencies and verify signatures','df = filesystem space; du = directory usage','Load average vs CPU count tells real saturation'],
 [S(0,3,'apt update','Package lists refresh from signed repositories.'),
  S(0,2,'apt upgrade','Security updates install; services restart as needed.'),
  S(0,1,'df -h','A full disk explains half of “service randomly died”.'),
  S(1,0,'top / ps','Find the process eating CPU or memory, then decide: fix, limit, kill.'),
  S(0,4,'ss -tulpn','See which process listens on which port.')],
 'Monthly patching and disk cleanup before alerts fire.',
 'Deleting random files in /var to free space instead of rotating logs.',
 {title:'bash',prompt:'Health-check the box.',goal:['df -h','free -h','top'],hint:'Start with: df -h'},
 {q:'Disk full, which command finds big directories?',opts:['ping','du','chmod','man'],a:1,why:'du summarises directory usage.'}),

L('linux','Advanced','SSH hardening & automation',12,'SSH is the front door to every Linux server. Keys, no root login, fail2ban, and scripts that do the boring work.',
 ['Key auth beats passwords; protect private keys','Disable root + password login after keys work','Cron/systemd timers automate; Ansible scales it'],
 [S(0,4,'Key pair created','Private key stays on your device; public key goes to authorized_keys.'),
  S(4,2,'Challenge-response','Server proves you hold the private key without it ever travelling.'),
  S(2,3,'Hardened config','PermitRootLogin no, PasswordAuthentication no, allow-list users.'),
  S(3,1,'fail2ban watches','Repeated failures get the source IP banned automatically.'),
  S(0,2,'Automate with Ansible','One playbook configures fifty servers identically.')],
 'Managing a fleet without snowflake servers.',
 'Locking yourself out: always keep a second session open while editing sshd_config.',
 {title:'bash',prompt:'Audit SSH exposure.',goal:['ss','last','journalctl'],hint:'Start with: last'},
 {q:'Safest SSH login method?',opts:['Root password','Key auth, root disabled','Telnet','Shared account'],a:1,why:'Keys plus no direct root is the baseline.'}),

L('windows','Beginner','Windows & Active Directory basics',9,'AD is the directory: users, computers, groups and policies. Entra ID extends it to the cloud.',
 ['Domain controllers authenticate and replicate','Groups grant access; never assign rights per-user','OUs organise; GPOs configure'],
 [S(0,1,'Logon request','Workstation contacts a domain controller to validate credentials.'),
  S(1,0,'Kerberos ticket','You receive tickets proving identity to services without re-typing passwords.'),
  S(1,2,'Group policy applies','Policies for security, drives and settings apply at logon.'),
  S(2,3,'Access by group','File and app access follows group membership — auditable and clean.'),
  S(3,4,'Events recorded','Logons and changes land in event logs on DCs and servers.')],
 'Creating users, resetting passwords, and group-based access done right.',
 'Domain Admin for daily work and helpdesk tasks.',
 {title:'powershell',prompt:'Explore identity from PowerShell.',goal:['whoami','get-aduser','gpresult'],hint:'Start with: whoami'},
 {q:'Access should be granted to…',opts:['Individual users','Groups','Everyone','Local admin'],a:1,why:'Groups scale and audit cleanly.'}),

L('windows','Beginner','PowerShell for sysadmins',10,'PowerShell is object-based automation: Get, Set, New, Remove — and pipelines that filter real data.',
 ['Verb-Noun naming makes commands discoverable','Objects, not text: Where-Object, Select-Object','-WhatIf previews destructive changes'],
 [S(0,3,'Get-Service','Returns objects with properties you can filter and sort.'),
  S(3,0,'Pipe to Where','Where-Object Status -eq Stopped finds what needs attention.'),
  S(0,2,'Export report','Export-Csv turns any query into a shareable report.'),
  S(0,1,'Remote session','Invoke-Command runs the same script on many servers.'),
  S(1,4,'Log the result','Transcripts and event logs prove what changed.')],
 'One script audits 200 machines before your coffee cools.',
 'Running Remove-* without -WhatIf or a filter you tested.',
 {title:'powershell',prompt:'Query the system like a pro.',goal:['get-service','get-process','get-eventlog'],hint:'Start with: get-service'},
 {q:'PowerShell pipelines pass…',opts:['Plain text only','Objects','Images','Packets'],a:1,why:'Objects with properties are the superpower.'}),

L('windows','Intermediate','Group Policy & Intune',10,'GPO configures domain machines; Intune manages cloud and BYOD. Modern fleets use both, deliberately.',
 ['GPO order: Local → Site → Domain → OU','Intune compliance gates conditional access','Test policies on a pilot ring first'],
 [S(0,1,'Device checks in','Domain machine refreshes policy; Intune device syncs profiles.'),
  S(1,2,'Policy evaluated','Conflicts resolve by precedence — closest OU wins for GPO.'),
  S(2,0,'Settings applied','Security baseline, BitLocker, firewall and apps configure themselves.'),
  S(0,3,'Compliance reported','Non-compliant devices lose access to email and files.'),
  S(3,4,'Evidence in logs','Policy results are queryable with gpresult and Intune reports.')],
 'Rolling a security baseline to 500 laptops without touching each one.',
 'One giant GPO for everything — impossible to troubleshoot.',
 {title:'powershell',prompt:'Check applied policy.',goal:['gpresult','dsregcmd','whoami'],hint:'Start with: gpresult'},
 {q:'GPO precedence winner?',opts:['Local','Site','Closest OU','First created'],a:2,why:'LSDOU: last applied (closest OU) wins.'}),

L('windows','Intermediate','Windows Server roles & DNS/DHCP',11,'Servers provide roles: AD DS, DNS, DHCP, file, print, IIS. Each role needs monitoring, backup and patching.',
 ['AD-integrated DNS replicates with the domain','DHCP failover prevents address outages','File shares: share + NTFS permissions, most restrictive wins'],
 [S(0,1,'Client needs address','DHCP role leases IP, gateway, DNS and domain suffix.'),
  S(1,3,'DNS registers','The client registers its name so others can find it.'),
  S(0,3,'File access','Kerberos ticket + group membership open the share.'),
  S(3,4,'Audit events','Access and changes are logged for accountability.'),
  S(2,3,'Policy keeps order','Drive maps and restrictions apply consistently.')],
 'Standing up a branch server that survives a DC outage.',
 'Single DHCP server, no failover, whole office down.',
 {title:'powershell',prompt:'Inspect server roles.',goal:['get-windowsfeature','ipconfig /all','get-service'],hint:'Start with: get-windowsfeature'},
 {q:'Share vs NTFS permission result?',opts:['Most permissive','Most restrictive','Share only','NTFS only'],a:1,why:'Effective access is the more restrictive of the two.'}),

L('windows','Advanced','Hybrid identity: AD + Entra ID',12,'Sync identities to Entra ID, federate or use cloud auth, and let conditional access guard everything.',
 ['Entra Connect syncs users/groups; passwords hash-sync or federate','SSO via SAML/OIDC to SaaS apps','Lifecycle: joiner-mover-leaver automation'],
 [S(1,2,'Sync to cloud','Identities replicate from AD to Entra ID on a schedule.'),
  S(0,2,'Cloud sign-in','User authenticates with MFA and conditional access.'),
  S(2,3,'SSO token to app','SAML/OIDC token grants app access without another password.'),
  S(3,4,'Risk signals','Impossible travel and leaked credentials trigger response.'),
  S(4,1,'Writeback & lifecycle','Password writeback and HR-driven provisioning keep both sides true.')],
 'The exact stack behind most Canadian enterprise IT jobs.',
 'Syncing service accounts and Domain Admins to the cloud unnecessarily.',
 {title:'powershell',prompt:'Check hybrid join state.',goal:['dsregcmd','whoami','gpresult'],hint:'Start with: dsregcmd'},
 {q:'SSO protocols for SaaS apps?',opts:['FTP/Telnet','SAML / OIDC','SNMP','POP3'],a:1,why:'SAML and OpenID Connect carry federated identity.'}),

L('workflow','Beginner','Helpdesk workflow that works',7,'Great support is a system: capture, triage, communicate, fix, verify, document. Users remember communication most.',
 ['Impact × urgency sets priority','Reproduce before you fix','Close with cause and prevention, not just “done”'],
 [S(0,1,'Ticket captured','Who, what, where, since when, error text — captured once, correctly.'),
  S(1,2,'Triage','One user or everyone? Workaround available? Priority follows impact.'),
  S(2,0,'Communicate','Set expectation: what you are doing and when you will update.'),
  S(2,3,'Verify with user','The user confirms the fix in their real workflow.'),
  S(3,4,'Document','Root cause and steps become searchable knowledge.')],
 'The workflow behind every good Tier 1/2 support team.',
 'Fixing silently for hours while the user assumes you forgot them.',
 {title:'bash',prompt:'Practice triage checks.',goal:['ping gateway','ipconfig','whoami'],hint:'Start with: ping gateway'},
 {q:'Priority is mainly…',opts:['Who shouts loudest','Impact × urgency','Ticket age only','Alphabetical'],a:1,why:'Impact and urgency drive sane queues.'}),

L('workflow','Intermediate','Change management & maintenance windows',9,'Changes are planned, tested, reversible and communicated — or they are incidents with extra steps.',
 ['Every change needs a rollback plan','Pilot ring first, fleet second','Freeze periods protect critical business days'],
 [S(0,1,'Change requested','What, why, risk, affected systems, window, rollback.'),
  S(1,2,'Approved & scheduled','Stakeholders agree timing; users are notified.'),
  S(2,3,'Pilot deployment','Small group validates before wide release.'),
  S(3,0,'Verify & monitor','Health checks and user confirmation after change.'),
  S(0,4,'Review','Success or rollback documented for next time.')],
 'Patch Tuesday without breaking payroll Friday.',
 'Friday-evening production changes with no rollback.',
 {title:'powershell',prompt:'Pre-change checks.',goal:['get-hotfix','get-service','eventlog'],hint:'Start with: get-hotfix'},
 {q:'Every change plan must include…',opts:['Hope','Rollback plan','New hardware','Overtime'],a:1,why:'Reversibility is non-negotiable.'}),

L('workflow','Intermediate','Monitoring, alerts & on-call',10,'Monitor what users feel: availability, latency, errors, saturation. Alert on symptoms, dashboard the causes.',
 ['Golden signals: latency, traffic, errors, saturation','Alerts must be actionable or they become noise','Runbooks turn 3am panic into checklists'],
 [S(3,4,'Metrics collected','Servers, network and apps stream health data.'),
  S(4,1,'Threshold crossed','Alert fires with context: what, where, since when, dashboard link.'),
  S(1,2,'Runbook followed','Known failure, known steps, known escalation path.'),
  S(2,0,'Users informed','Status update before tickets flood in.'),
  S(0,4,'Tune afterwards','False positives fixed; missing signals added.')],
 'Building dashboards leadership actually trusts.',
 'Alerting on every CPU spike until everyone ignores alerts.',
 {title:'bash',prompt:'Check system saturation.',goal:['top','df -h','ss'],hint:'Start with: top'},
 {q:'Best alert design?',opts:['Alert on everything','Actionable symptom alerts','Email only','No alerts'],a:1,why:'Actionable alerts get acted on.'}),

L('workflow','Advanced','Automation & infrastructure as code',12,'If you did it twice, script it. If it is infrastructure, declare it in code, review it, version it.',
 ['Idempotent automation is safe to re-run','Git reviews changes before production','Secrets live in vaults, never in scripts'],
 [S(0,1,'Task identified','Repetitive manual work becomes a script with logging.'),
  S(1,2,'Code reviewed','Pull request catches mistakes and shares knowledge.'),
  S(2,3,'Applied by pipeline','CI/CD deploys identical config to every environment.'),
  S(3,4,'Drift detected','Desired vs actual state compared continuously.'),
  S(4,0,'Improve loop','Incidents become new automation and tests.')],
 'Ansible, Terraform, PowerShell DSC and Git — the modern sysadmin toolkit.',
 'Hard-coded passwords in scripts committed to Git.',
 {title:'bash',prompt:'Version-control mindset.',goal:['git status','ls','cat /etc/os-release'],hint:'Start with: git status'},
 {q:'Idempotent means…',opts:['Runs once only','Safe to re-run, same result','Needs root','Deletes data'],a:1,why:'Re-running converges to the same state.'}),

L('workflow','Advanced','Career roadmap: certs & homelab',8,'Certs open doors, homelabs prove skill, and a portfolio shows both. Build in public, document everything.',
 ['Start: IT fundamentals → networking → cloud/identity','Homelab: hypervisor, AD, Linux, firewall, monitoring','Portfolio projects beat certificate lists alone'],
 [S(0,1,'Pick a track','Networking, Microsoft, Linux or security — depth first.'),
  S(1,2,'Build the lab','Virtual machines replicate enterprise patterns safely.'),
  S(2,3,'Break and fix','Deliberate failures teach troubleshooting faster than videos.'),
  S(3,4,'Document publicly','Write-ups and GitHub repos become interview evidence.'),
  S(4,0,'Apply and iterate','Each interview reveals the next skill to build.')],
 'Exactly how working sysadmins in Canada got hired.',
 'Collecting certs with zero hands-on practice.',
 {title:'bash',prompt:'Check your lab readiness.',goal:['hostname','ip addr','df -h'],hint:'Start with: hostname'},
 {q:'Strongest interview evidence?',opts:['Cert list only','Working homelab + write-ups','Buzzwords','Long resume'],a:1,why:'Demonstrated, documented skill wins.'})
];
LESSONS.length=2;LESSONS.forEach((l,i)=>l.id=i); /* SAMPLE: 2 interactive lessons */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sysadmin-academy-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sysadmin-academy-'+k,JSON.stringify(v))}catch{}}};
let state={track:'all',level:'All',lesson:store.get('lesson',0),done:new Set(store.get('done',[])),bookmarks:new Set(store.get('bookmarks',[])),quizDone:new Set(store.get('quiz',[])),labDone:new Set(store.get('lab',[])),step:-1,playing:false,timer:null,labIndex:0};
if(!LESSONS[state.lesson])state.lesson=0;
const trackOf=l=>TRACKS.find(t=>t.id===l.track);
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}
function save(){store.set('done',[...state.done]);store.set('bookmarks',[...state.bookmarks]);store.set('quiz',[...state.quizDone]);store.set('lab',[...state.labDone]);store.set('lesson',state.lesson)}
function xp(){return state.done.size*50+state.quizDone.size*20+state.labDone.size*30}
function renderProgress(){const pct=Math.round(state.done.size/LESSONS.length*100);$('#progressPct').textContent=pct+'%';$('#progressBar').style.width=pct+'%';$('#progressText').textContent=`${state.done.size} of ${LESSONS.length} lessons complete`;const x=xp();$('#xpText').textContent=x+' XP';$('#levelText').textContent='Level '+(1+Math.floor(x/200))+' · '+['Beginner','Explorer','Operator','Administrator','Architect'][Math.min(4,Math.floor(x/300))]}
function renderTabs(){
 $('#trackTabs').innerHTML=[{id:'all',name:'✨ All tracks'},...TRACKS].map(t=>`<button data-track="${t.id}" class="${state.track===t.id?'on':''}">${t.name}</button>`).join('');
 $$('#trackTabs button').forEach(b=>b.onclick=()=>{state.track=b.dataset.track;renderTabs();renderList()});
 $('#levelFilter').innerHTML=['All','Beginner','Intermediate','Advanced'].map(l=>`<button data-level="${l}" class="${state.level===l?'on':''}">${l}</button>`).join('');
 $$('#levelFilter button').forEach(b=>b.onclick=()=>{state.level=b.dataset.level;renderTabs();renderList()});
}
function filtered(){const q=$('#searchInput').value.trim().toLowerCase();return LESSONS.filter(l=>(state.track==='all'||l.track===state.track)&&(state.level==='All'||l.level===state.level)&&(!q||(l.title+' '+l.summary+' '+l.track).toLowerCase().includes(q)))}
function renderList(){const list=filtered();$('#lessonList').innerHTML=list.length?list.map(l=>`<button class="lesson-item ${l.id===state.lesson?'on':''}" data-id="${l.id}"><small>${trackOf(l).name} · ${l.level} · ${l.mins} min ${state.bookmarks.has(l.id)?'· ★':''}</small><b>${state.done.has(l.id)?'<span class="done">✓</span> ':''}${l.title}</b></button>`).join(''):'<p class="empty">No lessons match. Clear search or filters.</p>';
 $$('.lesson-item').forEach(b=>b.onclick=()=>{openLesson(+b.dataset.id);closeSidebar()})}
const NODE_POS=[[110,170],[290,80],[470,250],[650,80],[800,190]];
function renderStage(l){
 const nodes=trackOf(l).nodes;
 $('#stageSvg').innerHTML=nodes.slice(0,-1).map((_,i)=>`<line class="edge" data-edge="${i}" x1="${NODE_POS[i][0]}" y1="${NODE_POS[i][1]}" x2="${NODE_POS[i+1][0]}" y2="${NODE_POS[i+1][1]}"/>`).join('')
 +nodes.map((n,i)=>`<g class="node" data-node="${i}"><rect x="${NODE_POS[i][0]-78}" y="${NODE_POS[i][1]-42}" width="156" height="84" rx="18"/><text x="${NODE_POS[i][0]}" y="${NODE_POS[i][1]-2}" text-anchor="middle">${n[0]}</text><text class="sub" x="${NODE_POS[i][0]}" y="${NODE_POS[i][1]+22}" text-anchor="middle">${n[1]}</text></g>`).join('');
 $('#stepList').innerHTML=l.steps.map((s,i)=>`<li data-step="${i}"><b>${s.label}</b> — ${s.detail}</li>`).join('');
 $$('#stepList li').forEach(li=>li.onclick=()=>setStep(+li.dataset.step));
 $('#stepDots').innerHTML=l.steps.map((_,i)=>`<button data-step="${i}" aria-label="Go to step ${i+1}"></button>`).join('');
 $$('#stepDots button').forEach(b=>b.onclick=()=>setStep(+b.dataset.step));
}
function movePacket(from,to){const stage=$('#stage'),p=$('#packet');const sx=stage.clientWidth/900,sy=stage.clientHeight/340;
 p.style.transition='none';p.style.left=NODE_POS[from][0]*sx+'px';p.style.top=NODE_POS[from][1]*sy+'px';p.style.opacity=1;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.transition='';p.style.left=NODE_POS[to][0]*sx+'px';p.style.top=NODE_POS[to][1]*sy+'px'}))}
function setStep(i){const l=LESSONS[state.lesson];state.step=Math.max(-1,Math.min(l.steps.length-1,i));
 $$('#stepList li').forEach((li,j)=>li.classList.toggle('on',j===state.step));
 $$('#stepDots button').forEach((b,j)=>b.classList.toggle('on',j===state.step));
 $$('#stageSvg .node').forEach(n=>n.classList.remove('active'));$$('#stageSvg .edge').forEach(e=>e.classList.remove('active'));
 if(state.step<0){$('#stepCount').textContent=`Step 0 / ${l.steps.length}`;$('#stepDetail').innerHTML='<h3>Ready when you are</h3><p>Press play, or tap any step below.</p>';$('#packet').style.opacity=0;return}
 const s=l.steps[state.step];
 $('#stepCount').textContent=`Step ${state.step+1} / ${l.steps.length}`;
 $('#stepDetail').innerHTML=`<h3>${s.label}</h3><p>${s.detail}</p>`;
 $$('#stageSvg .node').forEach(n=>{if(+n.dataset.node===s.from||+n.dataset.node===s.to)n.classList.add('active')});
 const lo=Math.min(s.from,s.to),hi=Math.max(s.from,s.to);
 $$('#stageSvg .edge').forEach(e=>{const i=+e.dataset.edge;if(i>=lo&&i<hi)e.classList.add('active')});
 movePacket(s.from,s.to);
}
function stopPlay(){state.playing=false;clearTimeout(state.timer);$('#playBtn').textContent='▶ Play'}
function play(){const l=LESSONS[state.lesson];if(state.playing){stopPlay();return}
 if(state.step>=l.steps.length-1)setStep(-1);
 state.playing=true;$('#playBtn').textContent='⏸ Pause';
 const tick=()=>{if(!state.playing)return;if(state.step>=l.steps.length-1){stopPlay();toast('Animation complete — try the lab below 🧪');return}setStep(state.step+1);state.timer=setTimeout(tick,+$('#speedSel').value)};
 tick()}
const TERM_OUTPUT={
 'help':'Available: help, clear, and the lab commands for this lesson. Goal commands are checked in order.',
 'ping gateway':'Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64\nGateway reachable ✓',
 'ping 8.8.8.8':'Reply from 8.8.8.8: bytes=32 time=14ms TTL=117\nInternet reachable ✓',
 'ping 1.1.1.1':'Reply from 1.1.1.1: bytes=32 time=12ms TTL=58\nInternet reachable ✓',
 'ping example.com':'Pinging example.com [93.184.215.14]\nReply: time=18ms — DNS + connectivity OK ✓',
 'tracert':'1  192.168.1.1   1ms\n2  10.24.0.1     8ms\n3  isp-core      14ms\n4  destination   19ms\nPath healthy ✓',
 'traceroute':'1 gateway 1ms\n2 isp 9ms\n3 backbone 15ms\n4 destination 19ms ✓',
 'ipconfig':'IPv4 Address. . . : 192.168.1.42\nSubnet Mask . . . : 255.255.255.0\nDefault Gateway . : 192.168.1.1',
 'ipconfig /all':'DHCP Enabled. . . : Yes\nIPv4. . . . . . . : 192.168.1.42\nDNS Servers . . . : 192.168.1.1, 1.1.1.1\nLease Obtained. . : today',
 'nslookup example.com':'Server: 192.168.1.1\nName: example.com\nAddress: 93.184.215.14\nDNS resolution OK ✓',
 'netstat':'TCP  0.0.0.0:22    LISTENING\nTCP  0.0.0.0:443   LISTENING\nTCP  192.168.1.42:51514  ESTABLISHED',
 'test-netconnection':'ComputerName: server01\nRemotePort: 443\nTcpTestSucceeded: True ✓',
 'ip addr':'2: eth0: inet 192.168.1.42/24 brd 192.168.1.255 scope global',
 'ip route':'default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0 proto kernel',
 'arp':'192.168.1.1  ether  aa:bb:cc:dd:ee:ff  C eth0',
 'whoami':'albin\\albin.praveen  (or: albin on Linux)',
 'net user':'User accounts: Administrator, albin, Guest(disabled)',
 'eventlog':'Recent: 4624 logon success · 4625 failed logon ×2 · 4740 lockout none',
 'get-eventlog':'4624 logon success · 7036 service started · no critical errors',
 'ufw status':'Status: active\n22/tcp ALLOW · 443/tcp ALLOW · default deny incoming',
 'ss':'LISTEN 0 4096 0.0.0.0:22\nLISTEN 0 511 0.0.0.0:443',
 'journalctl':'-- Boot --\nsshd: Accepted publickey for albin\napp.service: Started successfully\nNo errors in last hour ✓',
 'curl':'HTTP/2 200\nserver: nginx\nstrict-transport-security: max-age=31536000\nTLS handshake OK ✓',
 'openssl':'Protocol: TLSv1.3\nCipher: TLS_AES_256_GCM_SHA384\nVerify return code: 0 (ok) ✓',
 'get-hotfix':'KB5034441  Security Update  installed\nKB5034123  Security Update  installed\nSystem patched ✓',
 'get-mpcomputerstatus':'AntivirusEnabled: True\nRealTimeProtectionEnabled: True\nSignatureAge: 0 days ✓',
 'dsregcmd':'AzureAdJoined: YES\nDomainJoined: YES\nDeviceId present · WorkplaceJoined: NO\nHybrid join healthy ✓',
 'pwd':'/home/albin',
 'ls':'Documents  Downloads  projects  notes.txt',
 'ls -l':'drwxr-x--- 2 albin albin 4096 projects\n-rw-r----- 1 albin albin  512 notes.txt',
 'cat /etc/os-release':'PRETTY_NAME="Ubuntu 24.04 LTS"\nID=ubuntu\nVERSION_ID="24.04"',
 'id':'uid=1000(albin) gid=1000(albin) groups=1000(albin),27(sudo)',
 'systemctl status':'● app.service - Academy App\n   Active: active (running)\n   Main PID: 1234',
 'df -h':'Filesystem  Size  Used Avail Use%\n/dev/sda1    80G   42G   35G  55%',
 'free -h':'Mem: 16Gi total · 6.2Gi used · 8.1Gi available',
 'top':'top - load average: 0.42, 0.38, 0.31\nCPU: 12% used · Memory healthy ✓',
 'last':'albin  pts/0  today  still logged in\nalbin  pts/0  yesterday  (02:14)',
 'get-aduser':'Name: Albin Praveen\nEnabled: True\nMemberOf: IT-Admins, VPN-Users',
 'gpresult':'Applied GPOs: Default Domain Policy, Security Baseline, Drive Maps\nNo policy errors ✓',
 'get-service':'Status  Name\nRunning Spooler\nRunning WinDefend\nStopped Fax',
 'get-process':'CPU  ProcessName\n 42  Code\n 18  chrome\n  6  System',
 'get-windowsfeature':'[X] AD-Domain-Services\n[X] DNS\n[X] DHCP\n[ ] Fax',
 'hostname':'albin-lab-01',
 'git status':'On branch main\nnothing to commit, working tree clean ✓'
};
function termPrint(text){const out=$('#termOut');out.textContent+=text+'\n';out.scrollTop=out.scrollHeight}
function resetLab(){const l=LESSONS[state.lesson];state.labIndex=state.labDone.has(l.id)?l.lab.goal.length:0;
 $('#termTitle').textContent=l.lab.title;$('#termPrompt').textContent=l.lab.title==='powershell'?'PS>':'$';
 $('#termOut').textContent=`Sysadmin Academy lab — safe simulation, nothing runs on your machine.\nGoal: ${l.lab.goal.join('  →  ')}\nType "help" anytime.\n`;
 $('#labStatus').textContent=state.labDone.has(l.id)?'Lab complete ✓ +30 XP':''}
function runCommand(raw){const l=LESSONS[state.lesson];const cmd=raw.trim().toLowerCase().replace(/\s+/g,' ');if(!cmd)return;
 termPrint(($('#termPrompt').textContent)+' '+raw.trim());
 if(cmd==='clear'){$('#termOut').textContent='';return}
 const known=TERM_OUTPUT[cmd];
 termPrint(known||`'${cmd}' is not part of this lab. Try: help — or the hint button.`);
 const goal=l.lab.goal[state.labIndex];
 if(goal&&cmd===goal.toLowerCase()){state.labIndex++;termPrint(`✓ Step ${state.labIndex}/${l.lab.goal.length} done`);
  if(state.labIndex>=l.lab.goal.length&&!state.labDone.has(l.id)){state.labDone.add(l.id);save();renderProgress();$('#labStatus').textContent='Lab complete ✓ +30 XP';toast('Lab complete 🧪 +30 XP')}}
}
function openLesson(id){stopPlay();state.lesson=id;const l=LESSONS[id];save();
 $('#heroEyebrow').textContent=`${trackOf(l).name.replace(/^\S+\s/,'').toUpperCase()} · ${l.level.toUpperCase()} · LESSON ${id+1}/${LESSONS.length}`;
 $('#lessonTitle').textContent=l.title;$('#lessonSummary').textContent=l.summary;
 $('#lessonMins').textContent='⏱ '+l.mins+' min';$('#lessonLevel').textContent='📈 '+l.level;
 $('#bookmarkBtn').textContent=state.bookmarks.has(id)?'★ Bookmarked':'☆ Bookmark';
 $('#completeBtn').textContent=state.done.has(id)?'✓ Completed':'Mark complete';
 $('#concepts').innerHTML=l.concepts.map(c=>`<li>${c}</li>`).join('');
 $('#onJob').textContent=l.onJob;$('#mistake').textContent=l.mistake;
 $('#labPrompt').textContent=l.lab.prompt;
 $('#quizQ').textContent=l.quiz.q;$('#quizFeedback').textContent=state.quizDone.has(id)?'Already answered correctly ✓':'';
 $('#quizOpts').innerHTML=l.quiz.opts.map((o,i)=>`<button data-i="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join('');
 $$('#quizOpts button').forEach(b=>b.onclick=()=>answerQuiz(+b.dataset.i,b));
 renderStage(l);setStep(-1);resetLab();renderList();renderProgress();
 $('#prevLessonBtn').disabled=id===0;$('#nextLessonBtn').textContent=id===LESSONS.length-1?'🎓 Finish course':'Next lesson →';
 document.title=l.title+' · Sysadmin Academy';
}
function answerQuiz(i,btn){const l=LESSONS[state.lesson];const right=i===l.quiz.a;
 $$('#quizOpts button').forEach((b,j)=>{b.classList.toggle('right',j===l.quiz.a);b.classList.toggle('wrong',j===i&&!right)});
 $('#quizFeedback').textContent=(right?'✅ Correct! ':'❌ Not quite. ')+l.quiz.why;
 if(right&&!state.quizDone.has(l.id)){state.quizDone.add(l.id);save();renderProgress();toast('Quiz correct ✅ +20 XP')}}
function completeLesson(){const id=state.lesson;if(state.done.has(id)){state.done.delete(id)}else{state.done.add(id);toast('Lesson complete 🎉 +50 XP')}save();openLesson(id)}
function closeSidebar(){$('#sidebar').classList.remove('open');$('#scrim').hidden=true}
function renderRoadmap(){$('#roadmapBody').innerHTML=TRACKS.map(t=>`<div class="road-track"><h3>${t.name}</h3><div class="road-items">${LESSONS.filter(l=>l.track===t.id).map(l=>`<button data-id="${l.id}" class="${state.done.has(l.id)?'done':''}">${state.done.has(l.id)?'✓ ':''}${l.level[0]} · ${l.title}</button>`).join('')}</div></div>`).join('');
 $$('#roadmapBody button').forEach(b=>b.onclick=()=>{$('#roadmapDialog').close();openLesson(+b.dataset.id);window.scrollTo({top:0,behavior:'smooth'})})}
/* wiring — every control */
$('#playBtn').onclick=play;
$('#restartBtn').onclick=()=>{stopPlay();setStep(-1);play()};
$('#prevStepBtn').onclick=()=>{stopPlay();setStep(state.step-1)};
$('#nextStepBtn').onclick=()=>{stopPlay();setStep(state.step+1)};
$('#speedSel').onchange=()=>toast('Speed set');
$('#completeBtn').onclick=completeLesson;
$('#bookmarkBtn').onclick=()=>{const id=state.lesson;state.bookmarks.has(id)?state.bookmarks.delete(id):state.bookmarks.add(id);save();openLesson(id);toast(state.bookmarks.has(id)?'Bookmarked ★':'Bookmark removed')};
$('#prevLessonBtn').onclick=()=>{if(state.lesson>0){openLesson(state.lesson-1);window.scrollTo({top:0,behavior:'smooth'})}};
$('#nextLessonBtn').onclick=()=>{if(state.lesson<LESSONS.length-1){openLesson(state.lesson+1);window.scrollTo({top:0,behavior:'smooth'})}else toast('🎓 Course complete — revisit any track from the Roadmap')};
$('#searchInput').addEventListener('input',renderList);
$('#menuBtn').onclick=()=>{$('#sidebar').classList.add('open');$('#scrim').hidden=false};
$('#scrim').onclick=closeSidebar;
$('#brandHome').onclick=e=>{e.preventDefault();state.track='all';state.level='All';$('#searchInput').value='';renderTabs();openLesson(0);window.scrollTo({top:0,behavior:'smooth'})};
$('#resetBtn').onclick=()=>{if(confirm('Reset all progress, XP, bookmarks and labs?')){state.done.clear();state.bookmarks.clear();state.quizDone.clear();state.labDone.clear();save();openLesson(state.lesson);toast('Progress reset')}};
$('#themeBtn').onclick=()=>{const light=document.body.classList.toggle('light');store.set('theme',light?'light':'dark');$('#themeBtn').textContent=light?'🌙 Dark':'☀ Light'};
$('#roadmapBtn').onclick=()=>{renderRoadmap();$('#roadmapDialog').showModal()};
$('#roadmapClose').onclick=()=>$('#roadmapDialog').close();
$('#hintBtn').onclick=()=>{const l=LESSONS[state.lesson];toast(state.labIndex<l.lab.goal.length?'Next command: '+l.lab.goal[state.labIndex]:'Lab already complete ✓');$('#termInput').focus()};
$('#labResetBtn').onclick=()=>{state.labDone.delete(state.lesson);save();resetLab();renderProgress()};
$('#termForm').onsubmit=e=>{e.preventDefault();runCommand($('#termInput').value);$('#termInput').value=''};
$$('.mobile-nav button').forEach(b=>b.onclick=()=>{const n=b.dataset.nav;
 if(n==='lessons'){$('#sidebar').classList.add('open');$('#scrim').hidden=false}
 if(n==='watch')$('.stage-card').scrollIntoView({behavior:'smooth'});
 if(n==='lab'){$('.terminal').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('#termInput').focus(),450)}
 if(n==='quiz')$('.quiz-card').scrollIntoView({behavior:'smooth'})});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;
 if(e.key==='/'){e.preventDefault();$('#searchInput').focus()}
 if(e.key===' '){e.preventDefault();play()}
 if(e.key==='ArrowRight'){stopPlay();setStep(state.step+1)}
 if(e.key==='ArrowLeft'){stopPlay();setStep(state.step-1)}
 if(e.key.toLowerCase()==='t')$('#themeBtn').click()});
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('#installBtn').hidden=false});
$('#installBtn').onclick=async()=>{if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('#installBtn').hidden=true}};
if(store.get('theme','dark')==='light'){document.body.classList.add('light');$('#themeBtn').textContent='🌙 Dark'}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
renderTabs();openLesson(state.lesson);
