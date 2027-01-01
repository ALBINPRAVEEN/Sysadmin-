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


L('networking','Beginner','OSI model & encapsulation byte-by-byte',12,'Data gains a header at every layer on the way down and loses one at every layer on the way up. That wrapping is encapsulation.',
 ['L7 data → L4 segment/datagram → L3 packet → L2 frame → L1 bits','Ethernet header 14 bytes, IPv4 header 20 bytes minimum, TCP header 20 bytes minimum, UDP header 8 bytes','MTU 1500 bytes on standard Ethernet limits the IP packet inside one frame'],
 [S(0,1,'L7: HTTP request created','Browser builds an HTTP request. At this point it is just application data, no addresses yet.'),
  S(0,1,'L4: TCP header added','Source port (ephemeral, e.g. 51514), destination port 443, sequence number, flags. Now it is a TCP segment.'),
  S(0,2,'L3: IP header added','Source IP 192.168.1.42, destination IP of the server, TTL 64, protocol 6 (TCP). Now it is an IP packet.'),
  S(1,2,'L2: Ethernet frame','Destination MAC is the gateway (not the server), source MAC is your NIC, EtherType 0x0800 = IPv4, plus 4-byte FCS trailer.'),
  S(2,3,'L1: bits on the wire','The frame becomes electrical/optical/radio signals. Switches read L2, routers strip L2 and re-frame at every hop.'),
  S(4,0,'Decapsulation at server','Server strips Ethernet, then IP, then TCP, and hands clean HTTP data to the web service on port 443.')],
 'Wireshark colouring by layer instantly tells you whether a fault is cabling, switching, routing or the app.',
 'Thinking the destination MAC is the remote server. On your LAN it is always the next hop: usually the gateway.',
 {title:'bash',prompt:'See encapsulation in real commands.',goal:['ip addr','arp','ss'],hint:'Start with: ip addr'},
 {q:'A standard Ethernet frame carrying IPv4: which header is outermost?',opts:['TCP','IP','Ethernet','HTTP'],a:2,why:'L2 Ethernet wraps L3 IP, which wraps L4 TCP, which wraps L7 data.'}),

L('networking','Beginner','Ethernet, MAC addresses, ARP & switch learning',12,'Switches forward by MAC address. ARP maps an IP to a MAC inside one subnet — broadcast to ask, unicast to answer.',
 ['MAC = 48 bits, written aa:bb:cc:dd:ee:ff; broadcast MAC is ff:ff:ff:ff:ff:ff','Switch learns source MAC → port in its CAM table; unknown destinations flood','ARP request is broadcast; ARP reply is unicast; entries cache for minutes'],
 [S(0,1,'Need gateway MAC','PC knows gateway IP 192.168.1.1 but not its MAC, so it cannot build the Ethernet frame yet.'),
  S(0,1,'ARP request broadcast','“Who has 192.168.1.1? Tell 192.168.1.42” sent to ff:ff:ff:ff:ff:ff. Switch floods it to all ports in the VLAN.'),
  S(2,1,'ARP reply unicast','Gateway replies directly: “192.168.1.1 is at aa:bb:cc:dd:ee:ff”. Switch learns both MAC→port mappings.'),
  S(0,1,'Frame sent to gateway MAC','Now the real packet leaves inside a frame addressed to the gateway MAC, IP destination still the remote server.'),
  S(1,2,'Switch forwards by CAM table','Known destination MAC = forward to one port only. No flooding, no other device sees it.'),
  S(2,0,'Cache expires later','ARP entries age out. Next packet after expiry triggers a fresh ARP exchange.')],
 'Duplicate IP and ARP-spoofing faults show up as MAC addresses flapping in switch tables and arp -a output.',
 'Broadcast storms from a switching loop — that is why STP exists.',
 {title:'bash',prompt:'Inspect ARP and neighbours.',goal:['arp','ip addr','ping gateway'],hint:'Start with: arp'},
 {q:'ARP request destination MAC is…',opts:['Gateway MAC','ff:ff:ff:ff:ff:ff broadcast','Server MAC','00:00:00:00:00:00'],a:1,why:'The sender does not know the MAC yet, so it broadcasts to everyone in the subnet.'}),

L('networking','Intermediate','IPv4 subnetting & VLSM, calculated properly',14,'Subnetting is binary arithmetic: borrow host bits to make networks. Use the calculator below this lesson on real addresses.',
 ['/24 = 255.255.255.0, 254 usable; /26 = 62 usable; /30 = 2 usable for point-to-point links','Network address = IP AND mask; broadcast = network with host bits all 1','VLSM: carve biggest subnet first so blocks never overlap'],
 [S(0,1,'Start 192.168.1.0/24','256 addresses, 254 usable. One broadcast domain for everything is wasteful and noisy.'),
  S(0,1,'Borrow 2 bits → /26','Four subnets of 64: .0, .64, .128, .192. Each has 62 usable hosts, network and broadcast reserved.'),
  S(1,2,'Assign by size (VLSM)','60 users → /26. 25 users → /27 (30 usable). 10 users → /28 (14 usable). Router link → /30 (2 usable).'),
  S(2,3,'Gateway = first usable','Convention: .1 in each subnet is the gateway interface on the router/firewall.'),
  S(3,4,'Routes summarise','Four /26s inside 192.168.1.0/24 still advertise upstream as one /24 route.'),
  S(4,0,'Verify with calculator','Network, broadcast, first/last usable and host count must match your plan before you configure anything.')],
 'Designing office VLAN subnets and spotting an overlapping range before a VPN build.',
 'Using /24 everywhere, then running out of private ranges across sites.',
 {title:'powershell',prompt:'Check your own subnet maths.',goal:['ipconfig','ipconfig /all','ping gateway'],hint:'Start with: ipconfig'},
 {q:'How many usable hosts in a /26?',opts:['64','62','30','254'],a:1,why:'2^6=64 addresses minus network and broadcast = 62 usable.'}),

L('networking','Intermediate','IPv6, SLAAC & Neighbour Discovery',12,'IPv6 is 128 bits, no NAT needed, no broadcast. Devices auto-configure with SLAAC and find neighbours with ICMPv6 NDP.',
 ['Link-local fe80::/10 on every interface; global addresses from prefix + interface ID','NDP replaces ARP: Neighbour Solicitation multicast, Neighbour Advertisement unicast','Router Advertisements tell hosts the prefix, gateway and DNS (RDNSS)'],
 [S(0,1,'Link-local first','Interface creates fe80:: address and runs Duplicate Address Detection with a multicast solicitation.'),
  S(1,2,'Router Advertisement','Router multicasts prefix 2001:db8:1::/64, its own link-local as gateway, and DNS servers.'),
  S(2,0,'SLAAC builds global address','Host combines /64 prefix + interface identifier, checks uniqueness, address is live — no DHCP server needed.'),
  S(0,2,'NDP finds gateway MAC','Neighbour Solicitation to solicited-node multicast ff02::1:ffxx:xxxx replaces the old ARP broadcast.'),
  S(0,4,'Packet to server','40-byte fixed IPv6 header, hop limit instead of TTL, no header checksum, extension headers only when needed.'),
  S(4,0,'Reply returns','Globally routable end to end; firewall policy, not NAT, provides the protection.')],
 'Dual-stack offices and ISPs handing out /56 prefixes to homes.',
 'Blocking all ICMPv6 — it breaks NDP, SLAAC and Path MTU Discovery.',
 {title:'bash',prompt:'Inspect IPv6 state.',goal:['ip addr','ip route','ping gateway'],hint:'Start with: ip addr'},
 {q:'What replaces ARP in IPv6?',opts:['DHCP','NDP (ICMPv6)','Broadcast','NAT'],a:1,why:'Neighbour Discovery Protocol uses ICMPv6 multicast instead of broadcast ARP.'}),

L('networking','Intermediate','DHCP DORA deep dive: ports, broadcast, relay',11,'DORA over UDP 67/68. The client has no IP, so everything starts as broadcast — and relays carry it across subnets.',
 ['Client UDP 68 → server UDP 67; Discover and Request are broadcast 255.255.255.255','Offer includes IP, mask, gateway, DNS, lease time; server may unicast or broadcast it','DHCP relay (ip helper-address) forwards broadcasts to a central server as unicast'],
 [S(0,1,'Discover broadcast','Source 0.0.0.0:68 → 255.255.255.255:67, transaction ID (xid) chosen by client, chaddr = client MAC.'),
  S(1,2,'Relay if needed','Router on another subnet relays to the DHCP server, stamping giaddr with the client subnet so the right scope is chosen.'),
  S(2,0,'Offer','Server offers 192.168.1.42/24, gateway .1, DNS, lease 8 days. Client may receive several offers.'),
  S(0,1,'Request broadcast','Client broadcasts acceptance of one offer, implicitly declining the rest so other servers release their offers.'),
  S(2,0,'ACK + lease recorded','Server confirms. Client ARPs for the address to check nobody else uses it, then configures the interface.'),
  S(0,2,'Renew at 50% lease','Renewal is unicast to the leasing server; at 87.5% it rebinding-broadcasts to any server.')],
 'One central DHCP server serving every VLAN through relays, with failover scopes.',
 'Rogue DHCP server on a desk port handing out wrong gateways — enable DHCP snooping.',
 {title:'powershell',prompt:'Watch a lease happen.',goal:['ipconfig /all','ipconfig','ping gateway'],hint:'Start with: ipconfig /all'},
 {q:'DHCP Discover source IP is…',opts:['192.168.1.42','0.0.0.0','255.255.255.255','Gateway IP'],a:1,why:'The client has no address yet, so source is 0.0.0.0 and destination is broadcast.'}),

L('networking','Intermediate','DNS resolution deep dive: recursion, TTL, records',12,'Your resolver does the walking: root → TLD → authoritative. UDP 53 for queries, TCP 53 for large answers and zone transfers.',
 ['A/AAAA address, CNAME alias, MX mail, TXT verification/SPF, PTR reverse','TTL controls caching; negative answers cache too (NXDOMAIN)','DNSSEC signs records so resolvers can validate authenticity'],
 [S(0,1,'Stub resolver asks','OS sends recursive query to configured resolver, UDP source ephemeral → port 53, RD bit set.'),
  S(1,2,'Cache miss: ask root','Resolver queries a root server: “who handles .com?” Root replies with TLD server names, not the final IP.'),
  S(2,3,'Ask TLD, then authoritative','TLD points to the domain authoritative servers; they return the A record plus TTL, e.g. 300 seconds.'),
  S(3,0,'Answer cached + returned','Resolver caches for the TTL and replies to you. Next query within 300s is answered instantly from cache.'),
  S(0,4,'Connect to IP:443','Browser opens TCP/TLS to the resolved IP. SNI in TLS still carries the hostname for virtual hosting.'),
  S(4,0,'TTL expiry refreshes','After TTL, the next lookup re-walks the chain — why DNS changes take time to propagate.')],
 'Split-horizon DNS: internal names resolve inside, public names outside, never leaking AD records.',
 'Lowering TTL after the change instead of before it.',
 {title:'bash',prompt:'Trace resolution yourself.',goal:['nslookup example.com','ping example.com','ping 1.1.1.1'],hint:'Start with: nslookup example.com'},
 {q:'Who does the root→TLD→authoritative walking?',opts:['Browser','Recursive resolver','Web server','Switch'],a:1,why:'Your stub asks once; the recursive resolver iterates on your behalf.'}),

L('networking','Advanced','TCP flags, sequence numbers & retransmission',14,'TCP reliability is arithmetic: every byte has a sequence number, ACKs name the next byte expected, timers trigger resends.',
 ['Flags: SYN, ACK, FIN, RST, PSH, URG; header minimum 20 bytes','Window = how many unacked bytes the receiver can buffer (flow control)','MSS negotiates segment size, typically 1460 bytes on 1500 MTU Ethernet'],
 [S(0,4,'SYN seq=1000','Client SYN, ISN 1000, MSS 1460, window 64240. SYN consumes one sequence number.'),
  S(4,0,'SYN-ACK seq=5000 ack=1001','Server agrees, ACK = client ISN+1, sends its own ISN 5000 and MSS.'),
  S(0,4,'ACK ack=5001 + data','Handshake complete. Client sends 1460 bytes: seq 1001–2460.'),
  S(4,0,'ACK ack=2461','Server ACKs next expected byte. Cumulative ACK also covers everything before it.'),
  S(0,4,'Loss → duplicate ACKs','A lost segment causes duplicate ACKs; 3 dup-ACKs trigger fast retransmit without waiting for timeout.'),
  S(0,4,'FIN / ACK close','FIN consumes a sequence number; both sides FIN+ACK for a clean close. RST aborts instantly.')],
 'Reading a Wireshark TCP stream: retransmissions, zero window and RSTs each point at a different culprit.',
 'Blaming “the network” for zero-window stalls caused by a slow application not reading its socket.',
 {title:'powershell',prompt:'Inspect live TCP state.',goal:['netstat','test-netconnection','ping gateway'],hint:'Start with: netstat'},
 {q:'ACK number 2461 means…',opts:['2461 bytes lost','Next expected byte is 2461, all before received','Window is 2461','Connection closed'],a:1,why:'Cumulative ACK names the next byte expected.'}),

L('networking','Advanced','One HTTPS click, packet by packet',13,'DNS, TCP, TLS, HTTP — four protocols stack before the first byte of page. Each stage can fail independently.',
 ['TLS 1.3 handshake = 1 round trip; certificate + key share in ServerHello flight','SNI sends hostname in ClientHello; ALPN negotiates h2 vs http/1.1','HTTP/2 multiplexes streams over one TCP connection'],
 [S(0,1,'DNS first','Name → IP via resolver, cached by TTL. No IP, no connection.'),
  S(0,4,'TCP SYN → SYN-ACK → ACK','Three-way handshake to port 443, MSS and window negotiated.'),
  S(0,4,'TLS ClientHello','Versions, ciphers, key share, SNI hostname, ALPN h2. Sent inside TCP segments.'),
  S(4,0,'ServerHello + certificate','Server picks TLS 1.3, sends certificate chain and Finished. Client validates chain, name, expiry.'),
  S(0,4,'Encrypted HTTP request','GET / with headers, encrypted with session keys. Middleboxes see IPs, port, SNI — not content.'),
  S(4,0,'Response streams back','HTML, then CSS/JS/images over multiplexed HTTP/2 streams on the same connection.')],
 'Troubleshooting “site slow”: time DNS, TCP, TLS and TTFB separately with curl -w.',
 'Treating every web failure as one thing instead of four stacked stages.',
 {title:'bash',prompt:'Time each stage.',goal:['curl','openssl','nslookup example.com'],hint:'Start with: curl'},
 {q:'Correct order for an HTTPS page load?',opts:['TLS → DNS → TCP','DNS → TCP → TLS → HTTP','HTTP → TCP → DNS','TCP → DNS → HTTP'],a:1,why:'Resolve, connect, encrypt, then request.'}),

L('networking','Advanced','NAT/PAT & port forwarding, table by table',12,'PAT multiplexes thousands of internal sessions onto one public IP using unique source ports. The table is the truth.',
 ['Inside local 192.168.1.42:51514 ↔ inside global 203.0.113.7:62001','Replies match the translated port; unsolicited inbound has no entry and is dropped','Port forwarding is a static inbound mapping — expose only with firewall rules and patching'],
 [S(0,2,'Outbound packet','192.168.1.42:51514 → server:443 arrives at router inside interface.'),
  S(2,3,'PAT rewrite + table entry','Source becomes 203.0.113.7:62001. Table stores both tuples plus protocol and timeout.'),
  S(3,4,'Server replies','Reply addressed 203.0.113.7:62001 — server never learns the private address.'),
  S(4,2,'Reverse translation','Router matches port 62001 in table, rewrites destination back to 192.168.1.42:51514.'),
  S(2,0,'Delivered on LAN','Frame to PC MAC, TCP segment to browser socket. Session continues until idle timeout clears the entry.'),
  S(3,2,'Unsolicited inbound dropped','Internet scan to a random port finds no table entry and no forwarding rule: dropped silently.')],
 'Double NAT diagnosis and why games/VoIP complain about NAT type.',
 'Port-forwarding RDP or SMB to the internet instead of VPN.',
 {title:'bash',prompt:'Read routes and sessions.',goal:['ip route','ss','traceroute'],hint:'Start with: ip route'},
 {q:'PAT distinguishes many internal sessions by…',opts:['MAC address','Unique translated source ports','VLAN tags','TTL'],a:1,why:'Each session gets a unique public source port in the NAT table.'}),

L('networking','Advanced','Routing tables, OSPF & BGP essentials',14,'Longest-prefix match decides every packet. OSPF builds a map inside your network; BGP trades routes between networks.',
 ['Connected, static, OSPF (AD 110), BGP (eBGP AD 20) — lowest administrative distance wins ties','OSPF: hellos, LSAs, Dijkstra SPF, areas with backbone Area 0','BGP: AS numbers, path attributes, policy over pure shortest path'],
 [S(0,2,'Packet needs a route','Destination 10.20.5.9. Router checks table: /32 host, /24 subnet, /16 summary, default 0.0.0.0/0.'),
  S(2,3,'Longest prefix wins','10.20.5.0/24 beats 10.20.0.0/16 beats default. Most specific route always forwards the packet.'),
  S(1,2,'OSPF neighbours sync','Hellos form adjacency, LSAs flood link states, every router runs SPF on the same map.'),
  S(2,3,'Next hop + TTL-1','Frame re-built to next-hop MAC, IP TTL decremented. TTL 0 = ICMP Time Exceeded, loop protection.'),
  S(3,4,'BGP between ASes','At the edge, eBGP peers exchange prefixes with AS-path; policy picks exit points, not just distance.'),
  S(4,0,'Return path may differ','Asymmetric routing is normal on the internet; stateful firewalls must see both directions.')],
 'Branch routing design and reading show ip route under pressure.',
 'Redistributing everything everywhere and creating routing loops.',
 {title:'bash',prompt:'Read a routing table.',goal:['ip route','traceroute','ping 8.8.8.8'],hint:'Start with: ip route'},
 {q:'Routes /16, /24 and default all match. Winner?',opts:['Default','/16','/24 longest prefix','Lowest IP'],a:2,why:'Longest-prefix match is the first routing rule.'}),

L('networking','Advanced','VLAN tagging 802.1Q, STP & EtherChannel',13,'Tags keep VLANs apart on trunks, STP blocks loops, EtherChannel bundles links for bandwidth and resilience.',
 ['802.1Q tag = 4 bytes inserted after source MAC: TPID 0x8100, priority, VLAN ID 1–4094','STP elects a root bridge; redundant ports block until a failure','LACP EtherChannel hashes flows across member links — one flow, one link'],
 [S(0,1,'Access port ingress','Untagged frame from PC; switch assigns port VLAN 20 internally.'),
  S(1,2,'Trunk egress tagged','4-byte 802.1Q tag inserted, VLAN 20, FCS recalculated. Native VLAN frames may go untagged — match both ends.'),
  S(2,1,'Loop detected by STP','Redundant link would loop broadcasts forever; STP blocks one port, keeps it as standby.'),
  S(1,2,'EtherChannel bundle','Two 1G links act as one 2G logical link; LACP negotiates, hashing spreads different flows.'),
  S(2,3,'Inter-VLAN via router','VLAN 20 → VLAN 30 traffic routes through gateway/firewall where ACLs apply.'),
  S(3,0,'Failure converges','Link dies, STP unblocks standby or EtherChannel member drops — traffic continues, seconds not hours.')],
 'Campus switching that survives a pulled cable without a broadcast storm.',
 'Native VLAN mismatch and trunk allowed-lists forgotten on one side.',
 {title:'bash',prompt:'Inspect interfaces and neighbours.',goal:['ip addr','arp','ip route'],hint:'Start with: ip addr'},
 {q:'802.1Q tag size?',opts:['2 bytes','4 bytes','14 bytes','20 bytes'],a:1,why:'TPID + TCI (priority, DEI, 12-bit VLAN ID) = 4 bytes.'}),

L('networking','Intermediate','Wi-Fi 802.11: channels, roaming & airtime',11,'Wi-Fi is shared, half-duplex airtime. Design is channel reuse, cell size and roaming — not maximum transmit power.',
 ['2.4 GHz channels 1/6/11 do not overlap; 5/6 GHz offer many more, wider channels','Client decides roaming; 802.11k/v/r help it choose faster','WPA3-SAE resists offline password guessing better than WPA2-PSK'],
 [S(0,1,'Probe & authenticate','Client scans channels, probes SSIDs, authenticates to the AP with strongest usable signal.'),
  S(1,0,'Association + 4-way handshake','Keys derived from passphrase/802.1X; each client gets unique session keys.'),
  S(0,1,'CSMA/CA airtime','Listen before talk, back off randomly on collision risk. One talker per channel at a time.'),
  S(1,2,'AP bridges to LAN','Frames convert 802.11 → Ethernet onto the wired VLAN for that SSID.'),
  S(0,1,'Roam to better AP','Signal fades, client roams; 802.11r fast transition avoids full re-authentication drops on calls.'),
  S(2,0,'Interference reality','Neighbours, microwaves and Bluetooth share spectrum — survey before blaming the AP.')],
 'Office WLAN surveys, channel plans and sticky-client fixes.',
 'Cranking AP power to max so clients cling to a far AP at low rates.',
 {title:'bash',prompt:'Check your wireless link.',goal:['ip addr','ping gateway','arp'],hint:'Start with: ping gateway'},
 {q:'Non-overlapping 2.4 GHz channels?',opts:['1,2,3','1,6,11','2,7,12','All channels'],a:1,why:'20 MHz channels spaced 5 MHz apart: only 1, 6, 11 avoid overlap.'}),

L('networking','Advanced','VPN encapsulation: IPsec & WireGuard',13,'A VPN wraps your packet inside another packet. Overhead shrinks usable MTU; keys and routes decide what enters the tunnel.',
 ['IPsec IKEv2 negotiates, ESP encrypts; NAT-T wraps in UDP 4500','WireGuard: UDP, Curve25519 keys, AllowedIPs = crypto routing table','Tunnel overhead ~60–80 bytes: clamp MSS or lower MTU to avoid fragmentation black holes'],
 [S(0,2,'Inner packet created','PC → file server 10.10.5.20, private addresses both ends, as if on one LAN.'),
  S(2,3,'Encapsulated + encrypted','Gateway wraps inner packet in ESP/WireGuard, encrypts, adds outer IP header between public endpoints.'),
  S(3,4,'Across the internet','ISP sees UDP packets between two public IPs. Inner addresses and content stay hidden.'),
  S(4,2,'Decapsulated at far end','Far gateway authenticates, decrypts, checks AllowedIPs/policy, forwards inner packet onto its LAN.'),
  S(2,0,'Reply re-enters tunnel','Return traffic matching tunnel routes is wrapped the same way back.'),
  S(0,3,'Split vs full tunnel','Split: only office subnets in tunnel. Full: everything, including internet, exits via HQ.')],
 'Site-to-site and remote-access design for hybrid offices.',
 'Overlapping subnets and MTU black holes: tunnel up, big packets vanish.',
 {title:'bash',prompt:'Check tunnel routing.',goal:['ip route','ping gateway','traceroute'],hint:'Start with: ip route'},
 {q:'WireGuard AllowedIPs controls…',opts:['Wi-Fi channels','Which inner IPs route into the tunnel','DNS only','MTU'],a:1,why:'AllowedIPs is both ACL and routing table for the peer.'}),

L('networking','Advanced','Wireshark troubleshooting workflow',12,'Capture at the right point, filter by conversation, follow the stream, read flags and timing. Evidence beats opinions.',
 ['Display filters: ip.addr, tcp.port, dns, tcp.flags.reset==1, tcp.analysis.retransmission','Follow TCP Stream reassembles application data in order','Capture on client, server and middle to localise where packets die'],
 [S(0,1,'Reproduce + capture','Start capture, reproduce once, note exact time and IPs. Stop capture — small files, clear signal.'),
  S(1,2,'Filter the conversation','ip.addr==server && tcp.port==443 isolates one flow from thousands of packets.'),
  S(2,3,'Read the handshake','SYN with no SYN-ACK = filtered/down. RST = refused. Handshake OK but TLS alert = certificate/config.'),
  S(3,4,'Check retransmissions','Repeated segments + dup ACKs = loss/congestion. Zero window = receiver app not reading.'),
  S(4,0,'Compare both ends','Packet leaves client, never arrives server → middlebox. Arrives, no reply → server/service.'),
  S(0,2,'Fix, re-capture, prove','Same filter after fix: clean handshake, no retransmissions, normal RTT. Attach evidence to the ticket.')],
 'The skill that ends “network vs server” arguments with data.',
 'Capturing everything for an hour with no filter, time or reproduction plan.',
 {title:'bash',prompt:'Pre-capture checks.',goal:['ss','ping gateway','traceroute'],hint:'Start with: ss'},
 {q:'SYN sent, nothing returns. Likely?',opts:['DNS cache','Firewall drop or host down','TLS expiry','Full disk'],a:1,why:'No SYN-ACK and no RST usually means filtering or unreachable host.'}),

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
LESSONS.forEach((l,i)=>l.id=i);
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sysadmin-academy-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sysadmin-academy-'+k,JSON.stringify(v))}catch{}}};
let state={track:'networking',level:'All',lesson:store.get('lesson',0),done:new Set(store.get('done',[])),bookmarks:new Set(store.get('bookmarks',[])),quizDone:new Set(store.get('quiz',[])),labDone:new Set(store.get('lab',[])),step:-1,playing:false,timer:null,labIndex:0,view:'network',packetNode:null,packetPos:null,packetRaf:null};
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
const NODE_POS=[[118,325],[308,205],[498,335],[672,190],[800,310]];
const NODE_ADDR={networking:['192.168.1.42','192.168.1.2','192.168.1.1','ISP transit','203.0.113.10'],security:['10.0.0.42','10.0.0.1','idp.example','10.0.2.10','siem.local'],linux:['shell','kernel','systemd','/etc · /var','sockets'],windows:['10.0.0.42','dc01.local','policy','srv01.local','event log'],workflow:['requester','triage','change','verify','knowledge base']};
const NODE_ICON=['💻','🔀','📡','☁️','🖥️'];
function isoCube(x,y,w,h,d,cls){const t=`${x},${y-h} ${x+w/2},${y-h-d/2} ${x+w},${y-h} ${x+w/2},${y-h+d/2}`;
 const l=`${x},${y-h} ${x+w/2},${y-h+d/2} ${x+w/2},${y+d/2} ${x},${y}`;
 const r=`${x+w/2},${y-h+d/2} ${x+w},${y-h} ${x+w},${y} ${x+w/2},${y+d/2}`;
 return `<polygon class="iso-top ${cls}" points="${t}"/><polygon class="iso-left ${cls}" points="${l}"/><polygon class="iso-right ${cls}" points="${r}"/>`}
function renderStage(l){
 const nodes=trackOf(l).nodes,addr=NODE_ADDR[l.track]||[];
 if(state.view==='sequence'){
  const xs=nodes.map((_,i)=>110+i*170);
  let svg=nodes.map((n,i)=>`<g class="seq-actor" data-node="${i}"><rect x="${xs[i]-72}" y="18" width="144" height="62" rx="12"/><text x="${xs[i]}" y="45" text-anchor="middle">${n[0]}</text><text class="sub" x="${xs[i]}" y="65" text-anchor="middle">${addr[i]||n[1]}</text><line class="lifeline" x1="${xs[i]}" y1="80" x2="${xs[i]}" y2="438"/></g>`).join('');
  svg+=l.steps.map((st,i)=>{const y=128+i*Math.min(54,300/Math.max(1,l.steps.length));const x1=xs[st.from],x2=xs[st.to];const dir=x2>=x1?1:-1;
   const self=st.from===st.to;
   const path=self?`M ${x1} ${y} h 44 v 16 h -44`:`M ${x1} ${y} L ${x2-dir*8} ${y}`;
   const head=self?`${x1+8},${y+16} ${x1},${y+11} ${x1},${y+21}`:`${x2},${y} ${x2-dir*10},${y-5} ${x2-dir*10},${y+5}`;
   return `<g class="seq-msg" data-seq="${i}"><path d="${path}"/><polygon points="${head}"/><text x="${self?x1+52:(x1+x2)/2}" y="${y-7}" text-anchor="${self?'start':'middle'}">${i+1}. ${st.label}</text></g>`}).join('');
  $('#stageSvg').innerHTML=svg;
 }else{
  let grid='';
  for(let i=-6;i<14;i++){grid+=`<line class="iso-grid" x1="${i*90}" y1="380" x2="${i*90+260}" y2="120"/><line class="iso-grid" x1="${i*90}" y1="120" x2="${i*90+260}" y2="380"/>`}
  let svg=grid+nodes.slice(0,-1).map((_,i)=>`<line class="edge" data-edge="${i}" x1="${NODE_POS[i][0]}" y1="${NODE_POS[i][1]-62}" x2="${NODE_POS[i+1][0]}" y2="${NODE_POS[i+1][1]-62}"/>`).join('');
  // long links for non-adjacent steps drawn faint
  svg+=nodes.map((n,i)=>{const[x,y]=NODE_POS[i];const big=i===4||i===2;
   return `<g class="node" data-node="${i}"><ellipse class="iso-shadow" cx="${x}" cy="${y+16}" rx="66" ry="15"/>${isoCube(x-58,y,116,big?84:60,56,'')}
   <text class="node-icon" x="${x}" y="${y-(big?92:68)}" text-anchor="middle">${NODE_ICON[i]}</text>
   <text x="${x}" y="${y+44}" text-anchor="middle">${n[0]}</text><text class="sub" x="${x}" y="${y+66}" text-anchor="middle">${addr[i]||n[1]}</text></g>`}).join('');
  $('#stageSvg').innerHTML=svg;
 }
 $('#stage').classList.toggle('sequence',state.view==='sequence');
 $('#viewNetworkBtn').classList.toggle('on',state.view==='network');$('#viewSequenceBtn').classList.toggle('on',state.view==='sequence');
 $('#viewNetworkBtn').setAttribute('aria-selected',state.view==='network');$('#viewSequenceBtn').setAttribute('aria-selected',state.view==='sequence');
 $('#stepList').innerHTML=l.steps.map((st,i)=>`<li data-step="${i}"><b>${st.label}</b> — ${st.detail}</li>`).join('');
 $$('#stepList li').forEach(li=>li.onclick=()=>{stopPlay();setStep(+li.dataset.step)});
 $('#stepDots').innerHTML=l.steps.map((_,i)=>`<button data-step="${i}" aria-label="Go to step ${i+1}"></button>`).join('');
 $$('#stepDots button').forEach(b=>b.onclick=()=>{stopPlay();setStep(+b.dataset.step)});
 renderOverview(l);renderFlow(l);
}
/* Protocol overview metadata — original wording, standard facts */
const OVERVIEW=[
 [/HTTPS click/i,'HTTPS','Hypertext Transfer Protocol Secure','Application (Layer 7)','443','TCP (QUIC/UDP for HTTP/3)','Encrypted HTTP inside TLS records','RFC 9110, RFC 9112; TLS 1.3 RFC 8446'],
 [/DNS/i,'DNS','Domain Name System','Application (Layer 7)','53','UDP, TCP for large answers','Binary query/response with records + TTL','RFC 1034, RFC 1035'],
 [/DHCP/i,'DHCP','Dynamic Host Configuration Protocol','Application (Layer 7)','67 server / 68 client','UDP broadcast, then unicast','BOOTP-based messages + options','RFC 2131, RFC 2132'],
 [/TCP flags/i,'TCP','Transmission Control Protocol','Transport (Layer 4)','— (ports identify apps)','—','Segments: 20 B min header, seq/ACK/flags','RFC 9293'],
 [/TCP vs UDP/i,'TCP / UDP','Transmission Control / User Datagram Protocol','Transport (Layer 4)','22 SSH · 53 DNS · 443 HTTPS','—','TCP segments / UDP datagrams (8 B header)','RFC 9293; RFC 768'],
 [/IPv6/i,'IPv6','Internet Protocol version 6','Network (Layer 3)','—','ICMPv6 for NDP','40 B fixed header, 128-bit addresses','RFC 8200; NDP RFC 4861'],
 [/subnet|VLSM|IP addresses/i,'IPv4','Internet Protocol version 4','Network (Layer 3)','—','—','20 B min header, 32-bit addresses, CIDR prefixes','RFC 791; CIDR RFC 4632'],
 [/ARP|Ethernet/i,'Ethernet / ARP','IEEE 802.3 framing + Address Resolution Protocol','Data Link (Layer 2)','EtherType 0x0806 (ARP)','—','Frames: dst/src MAC, EtherType, payload, FCS','IEEE 802.3; RFC 826'],
 [/OSI|encapsulation/i,'OSI / TCP-IP','Layered model + encapsulation','Layers 1–7','—','—','Data → segment → packet → frame → bits','ISO/IEC 7498-1; RFC 1122'],
 [/VLAN tagging/i,'802.1Q / STP','VLAN tagging + Spanning Tree Protocol','Data Link (Layer 2)','TPID 0x8100','—','4 B tag: priority + 12-bit VLAN ID','IEEE 802.1Q; IEEE 802.1D/w'],
 [/VLANs, switching/i,'VLAN / Wi-Fi','Virtual LANs + IEEE 802.11 wireless','Data Link (Layer 2)','—','—','Tagged trunks, untagged access, shared airtime','IEEE 802.1Q; IEEE 802.11'],
 [/Wi-Fi/i,'802.11','IEEE wireless LAN','Data Link / Physical (L2/L1)','Channels 1/6/11 (2.4 GHz)','—','Half-duplex frames, CSMA/CA, WPA3 encryption','IEEE 802.11'],
 [/VPN|IPsec|WireGuard/i,'IPsec / WireGuard','Encrypted IP tunnels','Network (Layer 3)','UDP 500/4500 · WG 51820 default','UDP encapsulation','Inner packet encrypted inside outer packet','RFC 4301; WireGuard protocol paper'],
 [/NAT/i,'NAT / PAT','Network / Port Address Translation','Network (Layer 3)','Rewritten source ports','—','Private socket ↔ public socket table','RFC 3022'],
 [/Routing tables|OSPF|BGP/i,'OSPF / BGP','Interior + exterior routing protocols','Network (Layer 3)','OSPF proto 89 · BGP TCP 179','IP / TCP','Link-state database / path-vector updates','RFC 2328; RFC 4271'],
 [/Routing, NAT/i,'Routing / NAT / VPN','Forwarding, translation, tunnels','Network (Layer 3)','—','—','Longest-prefix match, TTL decrement per hop','RFC 791; RFC 3022'],
 [/Wireshark/i,'Packet capture','Frame-by-frame traffic analysis','Layers 1–7','—','—','Timestamped frames with decoded headers','libpcap / pcapng format'],
 [/internet actually/i,'IP / TCP / HTTP','End-to-end packet delivery','Layers 3–7','443 HTTPS','TCP','Packets hop router to router, reassembled in order','RFC 791; RFC 9293; RFC 9110']
];
function renderOverview(l){
 const m=OVERVIEW.find(o=>o[0].test(l.title));
 const name=m?m[1]:trackOf(l).name.replace(/^\S+\s/,''),full=m?m[2]:l.level+' lesson';
 $('#overviewName').textContent=name;$('#overviewFull').textContent=full;$('#overviewDesc').textContent=l.summary;
 const rows=m?[['Layer',m[3]],['Default port',m[4]],['Transport',m[5]],['Data format',m[6]],['Defined in',m[7]]]
  :[['Track',trackOf(l).name.replace(/^\S+\s/,'')],['Level',l.level],['Time','≈ '+l.mins+' minutes'],['Format','Animated steps + lab + quiz'],['Defined in','Original Sysadmin Academy lesson']];
 $('#overviewTable').innerHTML=rows.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('');
}
const FLOW_KIND=s=>/dns|name/i.test(s.label)?['DNS','#4f8cff']:/(syn|ack|tcp|handshake|retransmit|fin|rst)/i.test(s.label)?['TCP','#2fbf71']:/(repl|response|answer|return|deliver|render|complete)/i.test(s.label)?['Response','#9b7cff']:/(request|ask|send|discover|query|hello)/i.test(s.label)?['Request','#f5b83d']:['Flow','#38bdf8'];
function renderFlow(l){
 const nodes=trackOf(l).nodes,addr=NODE_ADDR[l.track]||[];let t=0;const kinds=new Map();
 $('#flowBody').innerHTML=l.steps.map((st,i)=>{t+=i===0?0:0.011+((i*7)%5)*0.006;const[k,c]=FLOW_KIND(st);kinds.set(k,c);
  const src=`${nodes[st.from][0]}${addr[st.from]?' · '+addr[st.from]:''}`,dst=`${nodes[st.to][0]}${addr[st.to]?' · '+addr[st.to]:''}`;
  return `<tr data-step="${i}" tabindex="0"><td><span class="flow-no" style="background:${c}">${i+1}</span></td><td class="mono">${t.toFixed(3)}s</td><td class="mono">${src}</td><td class="mono">${dst}</td><td>${st.label}</td></tr>`}).join('');
 $('#flowLegend').innerHTML=[...kinds].map(([k,c])=>`<span><i style="background:${c}"></i>${k}</span>`).join('');
 $$('#flowBody tr').forEach(r=>{const go=()=>{stopPlay();setStep(+r.dataset.step)};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}
function packetXY(i,step){return state.view==='sequence'?[110+i*170,128+(step??state.step)*Math.min(54,300/Math.max(1,LESSONS[state.lesson].steps.length))]:[NODE_POS[i][0],NODE_POS[i][1]-68]}
function drawPacket(pos){const stage=$('#stage'),p=$('#packet');if(!pos)return;
 p.style.transition='none';p.style.left=pos[0]*stage.clientWidth/900+'px';p.style.top=pos[1]*stage.clientHeight/460+'px';p.style.opacity=1;
 p.dataset.x=Math.round(pos[0]);p.dataset.y=Math.round(pos[1]);state.packetPos=[...pos]}
function movePacket(from,to){
 cancelAnimationFrame(state.packetRaf);
 // Continuous route: start where packet actually is, travel node-to-node to target.
 const startNode=state.packetNode==null?from:state.packetNode;
 let route=[];
 if(state.view==='sequence'||startNode===to)route=[startNode,to];
 else{const dir=to>startNode?1:-1;for(let n=startNode;;n+=dir){route.push(n);if(n===to)break}}
 // If a step begins elsewhere (e.g. request starts at client), route passes through its origin naturally when on the way;
 // otherwise travel current -> origin -> destination so request/return path is always visible, never a jump.
 if(state.packetNode!=null&&from!==startNode&&!route.includes(from)){
   const leg1=[];const d1=from>startNode?1:-1;for(let n=startNode;;n+=d1){leg1.push(n);if(n===from)break}
   const leg2=[];const d2=to>from?1:-1;if(from===to)leg2.push(to);else for(let n=from+d2;;n+=d2){leg2.push(n);if(n===to)break}
   route=[...leg1,...leg2];
 }
 const pts=route.map(n=>packetXY(n));
 if(state.packetPos&&state.packetNode!=null)pts[0]=[...state.packetPos];
 // Highlight full route, brighter as packet traverses each segment
 const routeEdges=new Set();for(let i=0;i<route.length-1;i++)routeEdges.add(Math.min(route[i],route[i+1]));
 $$('#stageSvg .edge').forEach(e=>{const j=+e.dataset.edge;e.classList.toggle('route',routeEdges.has(j))});
 const segs=[];let total=0;
 for(let i=0;i<pts.length-1;i++){const len=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);segs.push(len);total+=len}
 if(total<1){drawPacket(pts[pts.length-1]);state.packetNode=to;return}
 const base=+$('#speedSel').value;const duration=Math.max(420,Math.min(base*1.15,base*(0.45+total/520)));
 const t0=performance.now();
 const frame=now=>{const raw=Math.min(1,(now-t0)/duration);
  const eased=raw<.5?2*raw*raw:1-Math.pow(-2*raw+2,2)/2; // smooth accel/decel, no jumps
  let dist=eased*total,i=0;
  while(i<segs.length-1&&dist>segs[i]){dist-=segs[i];i++}
  const f=segs[i]?dist/segs[i]:1;
  drawPacket([pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]);
  // segment being traversed glows strongest
  const segEdge=Math.min(route[i],route[i+1]);
  $$('#stageSvg .edge').forEach(e=>e.classList.toggle('active',+e.dataset.edge===segEdge&&raw<1));
  if(raw<1)state.packetRaf=requestAnimationFrame(frame);
  else{state.packetNode=to;drawPacket(pts[pts.length-1])}};
 state.packetRaf=requestAnimationFrame(frame);
}
function setStep(i){const l=LESSONS[state.lesson];state.step=Math.max(-1,Math.min(l.steps.length-1,i));
 $$('#stepList li').forEach((li,j)=>li.classList.toggle('on',j===state.step));
 $$('#stepDots button').forEach((b,j)=>b.classList.toggle('on',j===state.step));
 $$('#flowBody tr').forEach((r,j)=>r.classList.toggle('on',j===state.step));
 $('#flowProgress').style.width=((state.step+1)/l.steps.length*100)+'%';
 $$('#stageSvg .node,#stageSvg .seq-actor').forEach(n=>n.classList.remove('active'));$$('#stageSvg .edge').forEach(e=>e.classList.remove('active','route'));$$('#stageSvg .seq-msg').forEach(e=>e.classList.remove('active'));
 if(state.step<0){renderPacketInspector(l,-1);$('#stepCount').textContent=`Step 0 / ${l.steps.length}`;$('#stepDetail').innerHTML='<h3>Ready when you are</h3><p>Press play, or tap any step or packet-flow row.</p>';state.packetNode=null;state.packetPos=packetXY(l.steps[0].from,0);drawPacket(state.packetPos);$('#packet').style.opacity=.55;return}
 const s=l.steps[state.step];
 $('#stepCount').textContent=`Step ${state.step+1} / ${l.steps.length}`;
 $('#stepDetail').innerHTML=`<h3>${state.step+1}. ${s.label}</h3><p>${s.detail}</p>`;
 $$('#stageSvg .node,#stageSvg .seq-actor').forEach(n=>{if(+n.dataset.node===s.from||+n.dataset.node===s.to)n.classList.add('active')});
 $$('#stageSvg .seq-msg').forEach(e=>{if(+e.dataset.seq===state.step)e.classList.add('active')});
 const row=$(`#flowBody tr[data-step="${state.step}"]`);if(row){const box=row.closest('.flow-scroll');box.scrollTo({top:row.offsetTop-box.clientHeight/2+40,behavior:'smooth'})}
 $('#packet').textContent=s.label.split(':')[0].split(' ')[0];movePacket(s.from,s.to);renderPacketInspector(l,state.step);
}
function stopPlay(){state.playing=false;clearTimeout(state.timer);$('#playBtn').textContent='▶ PLAY'}
function play(){const l=LESSONS[state.lesson];if(state.playing){stopPlay();return}
 if(state.step>=l.steps.length-1)setStep(-1);
 state.playing=true;$('#playBtn').textContent='⏸ PAUSE';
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
 'arp -a':'192.168.1.1  aa-bb-cc-dd-ee-ff  dynamic',
 'ipconfig /release':'IP address released. Adapter now 0.0.0.0',
 'ipconfig /renew':'DHCP DORA complete. IPv4 192.168.1.42 leased ✓',
 'git status':'On branch main\nnothing to commit, working tree clean ✓'
};

/* Teach commands before the lab: plain-English purpose for every goal command */
const CMD_TEACH={
 'ping gateway':'Tests if your router/gateway answers — proves local network + gateway are alive.',
 'ping 8.8.8.8':'Tests internet reachability by IP, skipping DNS. Works = connection fine.',
 'ping 1.1.1.1':'Same IP test to Cloudflare DNS — separates connection faults from DNS faults.',
 'ping example.com':'Tests DNS + connectivity together: name must resolve, then replies must return.',
 'tracert':'Shows every router hop to the destination (Windows). Finds where the path breaks.',
 'traceroute':'Shows every router hop to the destination (Linux/macOS).',
 'ipconfig':'Shows your IPv4 address, subnet mask and default gateway (Windows).',
 'ipconfig /all':'Full Windows network detail: DHCP, DNS servers, MAC address, lease times.',
 'ipconfig /release':'Gives up your DHCP address (Windows). You will be offline until renew.',
 'ipconfig /renew':'Asks DHCP for a fresh address — runs the full DORA exchange again.',
 'nslookup example.com':'Asks DNS directly what IP a name resolves to, and which server answered.',
 'netstat':'Lists listening ports and active connections — which services are exposed.',
 'test-netconnection':'PowerShell test: can this PC open a TCP connection to a host/port?',
 'ip addr':'Shows Linux interfaces and IP addresses (modern replacement for ifconfig).',
 'ip route':'Shows the Linux routing table — default gateway and local routes.',
 'arp':'Shows the ARP cache: IP → MAC mappings your device has learned.',
 'arp -a':'Windows view of the ARP cache (IP → MAC).',
 'whoami':'Prints the account you are currently logged in as.',
 'net user':'Lists local Windows user accounts.',
 'eventlog':'Reviews recent Windows security events: logons, failures, lockouts.',
 'get-eventlog':'PowerShell: reads Windows event logs for errors and logon activity.',
 'ufw status':'Shows Linux firewall (UFW) state and allowed ports.',
 'ss':'Lists Linux listening sockets and connections (modern netstat).',
 'journalctl':'Reads systemd journal logs — service starts, errors, logins.',
 'curl':'Fetches a URL from terminal: status code, headers, TLS result.',
 'openssl':'Inspects a TLS certificate: protocol, cipher, expiry, trust.',
 'get-hotfix':'Lists installed Windows updates — proves patch level.',
 'get-mpcomputerstatus':'Shows Defender antivirus/real-time protection status.',
 'dsregcmd':'Shows device join state: Entra ID joined, domain joined, hybrid health.',
 'pwd':'Prints your current folder path (Linux).',
 'ls':'Lists files in the current folder.',
 'ls -l':'Long listing: permissions, owner, size, dates.',
 'cat /etc/os-release':'Shows Linux distribution and version.',
 'id':'Shows your user ID, group ID and group memberships (incl. sudo).',
 'systemctl status':'Shows whether a systemd service is running, failed, or stopped.',
 'df -h':'Disk free space per filesystem, human-readable sizes.',
 'free -h':'Memory (RAM) total, used and available.',
 'top':'Live CPU/memory/process view — finds what is eating resources.',
 'last':'Shows recent logins and session history.',
 'get-aduser':'PowerShell/AD: looks up a domain user account and group memberships.',
 'gpresult':'Shows which Group Policies applied to this PC/user and any errors.',
 'get-service':'Lists Windows services and whether each is running.',
 'get-process':'Lists running Windows processes with CPU use.',
 'get-windowsfeature':'Shows installed Windows Server roles/features (AD, DNS, DHCP…).',
 'hostname':'Prints this machine\u2019s name.',
 'git status':'Shows Git working-tree state: branch, changed files, clean or not.'
};
function renderCmdGuide(l){
 $('#cmdGuide').innerHTML=l.lab.goal.map((c,i)=>`<li><button class="cmd-chip" data-cmd="${c}"><code>${c}</code></button><span>${CMD_TEACH[c.toLowerCase()]||'Run this step of the lab and read the output carefully.'}</span></li>`).join('');
 $$('#cmdGuide .cmd-chip').forEach(b=>b.onclick=()=>{const i=$('#termInput');i.value=b.dataset.cmd;i.focus();toast('Command filled — press Enter to run ▶')});
}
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
 $('#labPrompt').textContent=l.lab.prompt;renderCmdGuide(l);
 $('#quizQ').textContent=l.quiz.q;$('#quizFeedback').textContent=state.quizDone.has(id)?'Already answered correctly ✓':'';
 $('#quizOpts').innerHTML=l.quiz.opts.map((o,i)=>`<button data-i="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join('');
 $$('#quizOpts button').forEach(b=>b.onclick=()=>answerQuiz(+b.dataset.i,b));
 state.packetNode=null;state.packetPos=null;cancelAnimationFrame(state.packetRaf);renderStage(l);renderPacketInspector(l,-1);setStep(-1);resetLab();renderList();renderProgress();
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

/* Packet inspector: accurate header sizes for networking lessons */
const PACKET_STACKS=[
 {match:/OSI|encapsulation|internet actually/i,proto:'Ethernet / IP / TCP / HTTP',rows:[['Ethernet II','14 B','Dst MAC = gateway · Src MAC = your NIC · EtherType 0x0800'],['IPv4','20 B min','Src 192.168.1.42 · Dst server · TTL 64 · Protocol 6'],['TCP','20 B min','Src 51514 · Dst 443 · Seq · ACK · Flags · Window'],['HTTP data','variable','Request line + headers (encrypted inside TLS for HTTPS)'],['FCS trailer','4 B','CRC checksum over the whole frame']],note:'Standard Ethernet MTU 1500 B = max IP packet. TCP MSS usually 1460 B (1500 − 20 IP − 20 TCP).'},
 {match:/ARP|Ethernet|MAC/i,proto:'ARP over Ethernet',rows:[['Ethernet II','14 B','Dst ff:ff:ff:ff:ff:ff broadcast · EtherType 0x0806'],['ARP request','28 B','Opcode 1 · Sender IP/MAC · Target IP · Target MAC 00:00…'],['ARP reply','28 B','Opcode 2 · unicast back with the real MAC']],note:'ARP only works inside one subnet/VLAN. Routers never forward ARP broadcasts.'},
 {match:/subnet|VLSM|IP addresses/i,proto:'IPv4 addressing',rows:[['Network bits','/24 = 24 bits','255.255.255.0 — identifies the subnet'],['Host bits','8 bits','254 usable hosts (.1–.254), .0 network, .255 broadcast'],['/26','62 usable','255.255.255.192 — 4 subnets per /24'],['/30','2 usable','255.255.255.252 — point-to-point router links']],note:'Try the subnet calculator below with your own IP and prefix.'},
 {match:/IPv6/i,proto:'IPv6 / ICMPv6 NDP',rows:[['IPv6 header','40 B fixed','Src/Dst 128-bit · Hop Limit · Next Header'],['ICMPv6 NDP','variable','NS type 135 · NA type 136 · RA type 134'],['Link-local','fe80::/10','Every interface, never routed'],['Multicast','ff02::/10','Replaces broadcast; solicited-node ff02::1:ff00:0/104']],note:'No NAT, no broadcast, no header checksum in IPv6. Do not block ICMPv6.'},
 {match:/DHCP/i,proto:'DHCP / UDP 67-68',rows:[['Ethernet','14 B','Dst broadcast ff:ff:ff:ff:ff:ff'],['IPv4','20 B','Src 0.0.0.0 · Dst 255.255.255.255'],['UDP','8 B','Src port 68 · Dst port 67'],['BOOTP/DHCP','236 B + options','xid · chaddr (client MAC) · options: mask, gateway, DNS, lease']],note:'DORA: Discover → Offer → Request → ACK. Relay adds giaddr so the server picks the right scope.'},
 {match:/DNS/i,proto:'DNS / UDP+TCP 53',rows:[['UDP header','8 B','Ephemeral src → dst 53 (TCP 53 for large/zone transfer)'],['DNS header','12 B','Transaction ID · flags (RD/RA) · question/answer counts'],['Question','variable','QNAME labels · QTYPE A/AAAA/MX · QCLASS IN'],['Answer','variable','Name · type · TTL · RDATA (the IP)']],note:'TTL is cache lifetime in seconds. Lower it before a planned change, not after.'},
 {match:/TCP flags|TCP vs UDP/i,proto:'TCP segment',rows:[['Src/Dst ports','4 B','51514 → 443'],['Sequence number','4 B','Byte number of first data byte; SYN/FIN consume one'],['ACK number','4 B','Next byte expected from peer'],['Flags + window','4 B','SYN ACK FIN RST PSH · receive window'],['Options','variable','MSS 1460 · window scale · SACK · timestamps']],note:'Minimum TCP header 20 B. UDP header is only 8 B: ports, length, checksum.'},
 {match:/HTTPS click|TLS/i,proto:'TLS 1.3 over TCP 443',rows:[['TCP','20 B','Handshake first: SYN, SYN-ACK, ACK'],['TLS record','5 B header','Content type · version · length'],['ClientHello','variable','Key share · SNI hostname · ALPN h2'],['Certificate','variable','Chain to trusted root CA · name · expiry'],['App data','encrypted','HTTP inside AEAD encryption (AES-GCM/ChaCha20)']],note:'TLS 1.3 = 1 round trip. Order: DNS → TCP → TLS → HTTP.'},
 {match:/NAT|Routing, NAT/i,proto:'NAT/PAT translation',rows:[['Inside local','192.168.1.42:51514','Private socket on your PC'],['Inside global','203.0.113.7:62001','Public socket after PAT rewrite'],['Outside','server:443','Unchanged destination'],['Table entry','protocol + tuples','Timeout clears idle mappings']],note:'Unsolicited inbound traffic has no table entry and is dropped unless port-forwarded.'},
 {match:/Routing tables|OSPF|BGP/i,proto:'IP forwarding',rows:[['Dst IP lookup','longest prefix','/24 beats /16 beats default 0.0.0.0/0'],['TTL / Hop Limit','−1 per hop','0 → ICMP Time Exceeded'],['New Ethernet header','14 B','Src = router egress MAC · Dst = next-hop MAC'],['IP header','mostly unchanged','Src/dst IP stay end-to-end (except NAT)']],note:'MAC addresses change every hop. IP addresses stay the same end to end.'},
 {match:/VLAN|802.1Q/i,proto:'802.1Q tagged frame',rows:[['Dst/Src MAC','12 B','Standard Ethernet addresses'],['802.1Q tag','4 B','TPID 0x8100 · priority 3 bits · VLAN ID 12 bits'],['EtherType','2 B','0x0800 IPv4 / 0x86DD IPv6'],['Payload + FCS','variable + 4 B','FCS recalculated after tag insertion']],note:'Access ports untagged, trunks tagged. Native VLAN must match both ends.'},
 {match:/Wi-Fi|802.11/i,proto:'802.11 Wi-Fi frame',rows:[['802.11 header','24–30 B','Receiver, transmitter, BSSID addresses'],['QoS/HT control','variable','WMM priority for voice/video'],['Encrypted payload','variable','WPA2 CCMP / WPA3 GCMP'],['FCS','4 B','Frame check sequence']],note:'Half-duplex shared airtime: one talker per channel. 2.4 GHz use 1/6/11.'},
 {match:/VPN|IPsec|WireGuard/i,proto:'VPN encapsulation',rows:[['Outer IP','20–40 B','Public endpoint → public endpoint'],['UDP (WG/NAT-T)','8 B','WireGuard / IPsec NAT-T port 4500'],['Crypto header','variable','ESP SPI + sequence, or WireGuard type + key index'],['Inner packet','encrypted','Original private IP packet, hidden inside']],note:'Overhead ~60–80 B. Lower MTU / clamp MSS to avoid fragmentation black holes.'},
 {match:/Wireshark/i,proto:'Capture analysis',rows:[['Frame','on-wire bytes','What the NIC actually saw, with timestamp'],['IP','src/dst/TTL','Who talked to whom, which path length'],['TCP','flags/seq/ACK','SYN, RST, retransmission, zero window'],['Application','DNS/TLS/HTTP','The actual request and response']],note:'Filters: tcp.flags.reset==1 · tcp.analysis.retransmission · dns · ip.addr==x'}
];
function packetStackFor(l){return PACKET_STACKS.find(p=>p.match.test(l.title))||null}
function renderPacketInspector(l,step){
 const card=$('#packetCard');if(!card)return;
 const p=l.track==='networking'?packetStackFor(l):null;
 card.hidden=!p;if(!p)return;
 $('#packetProto').textContent=p.proto;
 $('#packetStack').innerHTML=p.rows.map((r,i)=>`<div class="pkt-row ${step>=0&&i===step%p.rows.length?'on':''}"><b>${r[0]}</b><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
 $('#packetNote').textContent=p.note;
}
/* Subnet calculator */
function calcSubnet(){
 const ip=$('#subnetIp').value.trim(),prefix=parseInt($('#subnetPrefix').value,10),out=$('#subnetOut');
 const parts=ip.split('.').map(Number);
 if(parts.length!==4||parts.some(n=>!Number.isInteger(n)||n<0||n>255)||!(prefix>=0&&prefix<=32)){out.textContent='Enter a valid IPv4 address and prefix 0–32. Example: 192.168.1.42 / 26';return}
 const ipNum=parts.reduce((a,n)=>a*256+n,0)>>>0;
 const mask=prefix===0?0:(0xffffffff<<(32-prefix))>>>0;
 const net=(ipNum&mask)>>>0,bcast=(net|(~mask>>>0))>>>0;
 const fmt=n=>[24,16,8,0].map(s=>(n>>>s)&255).join('.');
 const total=Math.pow(2,32-prefix),usable=prefix>=31?total:total-2;
 out.innerHTML=`<b>Network:</b> ${fmt(net)}/${prefix} &nbsp; <b>Mask:</b> ${fmt(mask)}<br><b>Broadcast:</b> ${fmt(bcast)} &nbsp; <b>Usable:</b> ${prefix>=31?fmt(net)+' – '+fmt(bcast):fmt(net+1)+' – '+fmt(bcast-1)}<br><b>Addresses:</b> ${total.toLocaleString()} total · ${usable.toLocaleString()} usable`;
}

/* wiring — every control */
$('#playBtn').onclick=play;
$('#viewNetworkBtn').onclick=()=>{state.view='network';renderStage(LESSONS[state.lesson]);setStep(state.step)};
$('#viewSequenceBtn').onclick=()=>{state.view='sequence';renderStage(LESSONS[state.lesson]);setStep(state.step)};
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
$('#brandHome').onclick=e=>{e.preventDefault();state.track='networking';state.level='All';$('#searchInput').value='';renderTabs();openLesson(0);window.scrollTo({top:0,behavior:'smooth'})};
$('#resetBtn').onclick=()=>{if(confirm('Reset all progress, XP, bookmarks and labs?')){state.done.clear();state.bookmarks.clear();state.quizDone.clear();state.labDone.clear();save();openLesson(state.lesson);toast('Progress reset')}};
$('#themeBtn').onclick=()=>{const light=document.body.classList.toggle('light');store.set('theme',light?'light':'dark');$('#themeBtn').textContent=light?'🌙 Dark':'☀ Light'};
$('#roadmapBtn').onclick=()=>{renderRoadmap();$('#roadmapDialog').showModal()};
$('#roadmapClose').onclick=()=>$('#roadmapDialog').close();
$('#hintBtn').onclick=()=>{const l=LESSONS[state.lesson];toast(state.labIndex<l.lab.goal.length?'Next command: '+l.lab.goal[state.labIndex]:'Lab already complete ✓');$('#termInput').focus()};
$('#labResetBtn').onclick=()=>{state.labDone.delete(state.lesson);save();resetLab();renderProgress()};
$('#subnetBtn').onclick=calcSubnet;$('#subnetIp').addEventListener('keydown',e=>{if(e.key==='Enter')calcSubnet()});$('#subnetPrefix').addEventListener('keydown',e=>{if(e.key==='Enter')calcSubnet()});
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
