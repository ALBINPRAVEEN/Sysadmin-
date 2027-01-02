'use strict';
// Original schematic device illustrations. Not vendor-specific product drawings.
const xml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function deviceKind(name){
 const s=name.toLowerCase();
 if(/switch|bridge/.test(s))return 'switch';
 if(/router|gateway|relay/.test(s))return 'router';
 if(/firewall|security group|nsg|acl/.test(s))return 'firewall';
 if(/access point|wi-fi|wireless|wlan/.test(s))return 'ap';
 if(/database|sql|datastore/.test(s))return 'database';
 if(/storage|disk|volume|backup|raid|nas|drive/.test(s))return 'storage';
 if(/server|resolver|authoritative|domain controller|\bdc\b|hypervisor|host|proxy|backend|directory/.test(s))return 'server';
 if(/client|laptop|workstation|browser|local peer|endpoint|desktop|pc\b|sender|recipient|computer/.test(s))return 'laptop';
 if(/internet|cloud/.test(s))return 'cloud';
 if(/terminal|shell|command|powershell|script|code/.test(s))return 'terminal';
 if(/user|identity|account|person|requester|group/.test(s))return 'user';
 if(/lock|certificate|credential|secret|mfa|authentication/.test(s))return 'lock';
 if(/kernel|cpu|processor|memory|ram|service|container|process/.test(s))return 'chip';
 if(/log|ticket|policy|file|document|record|evidence|input|given|rule|result|output|model|check|report/.test(s))return 'document';
 return 'concept';
}
function deviceSvg(kind,x,y,scale=1){
 const rect=(x,y,w,h,rx=3,cls='device-body')=>'<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'"/>';
 const path=(d,cls='device-line')=>'<path class="'+cls+'" d="'+d+'"/>';
 const circ=(x,y,r,cls='device-led')=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const ports=(n,x,y)=>Array.from({length:n},(_,i)=>rect(x+i*12,y,9,8,1,'device-port')+path('M '+(x+i*12+2)+' '+(y+5)+' h 5')).join('');
 let d;
 switch(kind){
 case 'laptop':d=rect(-48,-38,96,63,5)+rect(-41,-31,82,48,2,'device-screen')+path('M -16 -14 l -8 7 8 7 M 1 0 h 19')+path('M -48 25 H 48 L 64 42 H -64 Z','device-body')+rect(-19,31,38,6,2,'device-port');break;
 case 'switch':d=path('M -58 -15 L -45 -29 H 45 L 58 -15 V 25 H -58 Z','device-body')+path('M -58 -15 H 58')+ports(8,-47,-3)+ports(8,-47,9)+circ(48,-22,2);break;
 case 'router':d=rect(-54,-29,108,58,8)+path('M -18 -7 H 18 M 12 -13 l 6 6 -6 6 M 10 9 H -18 M -12 3 l -6 6 6 6')+ports(4,-23,17)+circ(43,-17,3);break;
 case 'server':d=rect(-35,-49,70,98,6)+[-37,-9,19].map(v=>rect(-29,v,58,22,3,'device-screen')+path('M -22 '+(v+7)+' h 23 M -22 '+(v+12)+' h 23')+circ(21,v+11,3)).join('');break;
 case 'firewall':d=rect(-49,-37,98,74,5)+[-19,0,19].map(v=>path('M -48 '+v+' H 48')).join('')+path('M -25 -36 V -19 M 24 -36 V -19 M 0 -19 V 0 M -25 0 V 19 M 24 0 V 19 M 0 19 V 36')+path('M 0 -24 L 23 -14 V 7 Q 19 23 0 33 Q -19 23 -23 7 V -14 Z','device-screen')+path('M -10 2 l 7 7 14 -16');break;
 case 'ap':d=rect(-38,-6,76,32,13)+circ(0,14,3)+path('M -37 -17 Q 0 -49 37 -17 M -24 -8 Q 0 -29 24 -8 M -11 0 Q 0 -10 11 0');break;
 case 'database':d=path('M -38 -28 C -38 -49 38 -49 38 -28 V 29 C 38 50 -38 50 -38 29 Z','device-body')+path('M -38 -28 C -38 -7 38 -7 38 -28 M -38 -9 C -38 12 38 12 38 -9 M -38 10 C -38 31 38 31 38 10');break;
 case 'storage':d=rect(-45,-42,90,84,5)+[-34,-8,18].map(v=>rect(-36,v,72,20,2,'device-screen')+path('M -29 '+(v+10)+' h 39')+circ(28,v+10,3)).join('');break;
 case 'cloud':d=path('M -41 31 C -73 31 -72 -11 -45 -16 C -40 -40 -9 -47 8 -26 C 32 -38 58 -20 52 0 C 74 20 56 31 42 31 Z','device-body')+path('M -23 6 H 23 M 17 0 l 6 6 -6 6');break;
 case 'terminal':d=rect(-48,-35,96,70,6)+path('M -48 -22 H 48 M -31 -8 l 12 10 -12 10 M -9 12 H 24')+circ(-37,-28,2)+circ(-29,-28,2);break;
 case 'user':d=circ(0,-18,19,'device-body')+path('M -38 37 V 27 Q -38 5 0 5 Q 38 5 38 27 V 37 Z','device-body');break;
 case 'lock':d=path('M -24 -8 V -24 A 24 24 0 0 1 24 -24 V -8')+rect(-35,-8,70,54,8)+circ(0,12,6,'device-port')+path('M 0 17 V 28');break;
 case 'chip':d=rect(-34,-34,68,68,8)+rect(-20,-20,40,40,4,'device-screen')+[-24,-8,8,24].map(v=>path('M '+v+' -45 V -34 M '+v+' 34 V 45 M -45 '+v+' H -34 M 34 '+v+' H 45')).join('');break;
 case 'document':d=path('M -34 -45 H 12 L 35 -22 V 45 H -34 Z','device-body')+path('M 12 -45 V -22 H 35 M -21 -7 H 22 M -21 8 H 22 M -21 23 H 10');break;
 default:d=circ(0,0,38,'device-body')+path('M -18 -11 H 18 M -18 0 H 18 M -18 11 H 8')+circ(-25,-11,2)+circ(-25,0,2)+circ(-25,11,2);
 }
 return '<g class="device-art" transform="translate('+x+' '+y+') scale('+scale+')">'+d+'</g>';
}
const pairKey=(a,b)=>[Math.min(a,b),Math.max(a,b)].join(':');
function diagramEdges(l,n){return l.topology||(!l.nodes?Array.from({length:n-1},(_,i)=>[i,i+1]):[...new Set(l.steps.filter(s=>s.from!==s.to).map(s=>pairKey(s.from,s.to)))].map(v=>v.split(':').map(Number)));}
function diagramRoute(l,from,to,n){if(from===to)return [from,to];if(l.nodes&&!l.topology)return [from,to];const edges=diagramEdges(l,n),queue=[[from]],seen=new Set([from]);while(queue.length){const p=queue.shift(),a=p.at(-1);for(const [x,y] of edges){const b=x===a?y:y===a?x:null;if(b===null||seen.has(b))continue;const next=[...p,b];if(b===to)return next;seen.add(b);queue.push(next)}}return []}
function diagramLayout(count,phone){
 const cols=phone?Math.min(count,2):Math.min(count,3),rows=Math.ceil(count/cols),w=phone?560:900,h=rows*205+35;
 const positions=Array.from({length:count},(_,i)=>{const row=Math.floor(i/cols),num=Math.min(cols,count-row*cols),col=i%cols;return [w*(col+.5)/num,125+row*205]});
 return {w,h,positions,phone};
}
function diagramText(label,x,y,max,cls=''){const words=String(label??'').split(/\s+/),lines=[];let line='';for(const word of words){if(line&&line.length+word.length+1>max){lines.push(line);line=word}else line+=(line?' ':'')+word}if(line)lines.push(line);return '<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="middle">'+lines.slice(0,3).map((v,i)=>'<tspan x="'+x+'" dy="'+(i?19:0)+'">'+xml(v)+'</tspan>').join('')+'</text>'}
LESSONS[1].topology=[[0,1],[1,2],[1,3]];
LESSONS[1].diagramNote='One LAN / broadcast domain. The switch floods eligible ports for broadcast; one packet copy is animated toward the server. DHCP server and default gateway are separate roles.';
LESSONS[3].topology=[[0,1],[1,2]];
LESSONS[1].nodes[2][1]='192.168.1.10';
LESSONS[1].steps[0].detail+=' The LAN switch floods the broadcast within its VLAN; the local peer also receives a copy.';
LESSONS[1].steps[2].detail+=' The broadcast reaches other ports in the VLAN.';
LESSONS[1].steps[3].detail+=' Example lease: 192.168.1.42/24, gateway 192.168.1.1 (not pictured).';
LESSONS[9].nodes.push(['LAN switch','client VLAN']);
LESSONS[9].topology=[[0,3],[3,1],[1,2]];
LESSONS[9].diagramNote='The client and switch share a VLAN. The relay forwards DHCP to a server on another network; intermediate routing devices are omitted.';
LESSONS[43].topology=[[0,1],[1,2],[2,3]];
LESSONS[43].diagramNote='Simplified route: the gateway-to-server connection represents a routed WAN path; intermediate routers are omitted.';
// Explicit models for lessons that previously reused the generic Internet path.
LESSONS[5].nodes=[['Laptop','VLAN 10'],['Access switch','access VLAN 10'],['Distribution switch','802.1Q trunk'],['Layer 3 router','gateway interfaces'],['Access switch','VLAN 20'],['Destination laptop','VLAN 20']];
LESSONS[5].topology=[[0,1],[1,2],[2,3],[3,4],[4,5]];
LESSONS[5].steps[4]={from:1,to:1,label:'Verify VLAN isolation',detail:'An ordinary Layer 2 broadcast from VLAN 10 stays in that VLAN; traffic between VLANs requires routing.'};
LESSONS[5].diagramNote='Example routed campus topology. Trunks carry allowed VLANs; router links may be routed or VLAN-tagged depending on design.';
LESSONS[7].staticDiagram=true;
LESSONS[11].nodes=[['Laptop','wireless client'],['Access point A','SSID / radio'],['LAN switch','wired uplinks'],['Access point B','same network'],['Local server','wired LAN']];
LESSONS[11].topology=[[0,1],[1,2],[2,3],[0,3],[2,4]];
LESSONS[11].wirelessTopology=[[0,1],[0,3]];
LESSONS[11].steps[4].from=0;LESSONS[11].steps[4].to=3;
LESSONS[11].steps[5].from=0;LESSONS[11].steps[5].to=0;
LESSONS[11].diagramNote='Dotted laptop-to-AP links represent wireless association candidates, not two simultaneous active connections. Solid links are wired uplinks.';
LESSONS[12].nodes=[['Laptop','private address'],['LAN switch','Layer 2'],['NAT router','translation gateway'],['ISP router','routed network'],['Internet','intermediate hops'],['Web server','public endpoint']];
LESSONS[12].topology=[[0,1],[1,2],[2,3],[3,4],[4,5]];
LESSONS[12].diagramNote='Simplified IPv4 NAT example. NAT and firewall policy are separate functions; the VPN alternative represents another configuration.';
LESSONS[15].nodes=LESSONS[12].nodes.map(n=>[...n]);LESSONS[15].topology=LESSONS[12].topology.map(n=>[...n]);LESSONS[15].diagramNote='Example IPv4 PAT path; translation occurs at the NAT router. Internet routers are abstracted.';
LESSONS[16].nodes=[['Laptop','destination 10.20.5.9'],['OSPF router A','area 0'],['OSPF router B','area 0'],['Edge router','enterprise AS'],['Internet router','remote AS'],['Remote router','destination route']];
LESSONS[16].topology=[[0,1],[1,2],[2,3],[3,4],[4,5]];
LESSONS[16].steps[4].from=3;LESSONS[16].steps[4].to=4;
LESSONS[16].diagramNote='Simplified routed example. OSPF exchanges information within an area; BGP exchanges reachability between autonomous systems. The return path can differ.';
LESSONS[17].nodes=[['Laptop','VLAN 20'],['Switch A','access + trunk'],['Switch B','trunk + access'],['Router','inter-VLAN gateway'],['Destination laptop','VLAN 30']];
LESSONS[17].topology=[[0,1],[1,2],[2,3],[3,4]];
LESSONS[17].steps[4].from=2;LESSONS[17].steps[4].to=4;
LESSONS[17].steps[5].from=1;LESSONS[17].steps[5].to=2;
LESSONS[17].diagramNote='The switch-to-switch line represents a logical trunk. Redundant physical links and aggregation members are abstracted; STP and LACP operate differently.';
LESSONS[18].nodes=[['Client laptop','site A'],['LAN switch A','local Ethernet'],['VPN gateway A','encrypts'],['Internet','outer packet'],['VPN gateway B','authenticates / decrypts'],['File server','site B']];
LESSONS[18].topology=[[0,1],[1,2],[2,3],[3,4],[4,5]];
LESSONS[18].steps=[
 S(0,2,'Inner packet created','The client addresses the private file server; local Ethernet carries the packet toward its VPN gateway.'),
 S(2,3,'Encapsulate and encrypt','Gateway A encapsulates the inner IP packet. Outer IP addresses identify the VPN endpoints.'),
 S(3,4,'Encrypted tunnel','Intermediate routers forward the outer packet. Traffic metadata remains observable.'),
 S(4,5,'Authenticate, decrypt and deliver','Gateway B verifies the tunnel packet and forwards the inner packet toward the destination LAN.'),
 S(5,0,'Return through the tunnel','The file server replies; both gateways handle the reverse direction using the configured tunnel and routes.'),
 S(0,0,'Split versus full tunnel','Split tunneling protects selected destinations; full-tunnel policy normally sends broader traffic through the VPN. Actual routing is configuration dependent.')
];
LESSONS[18].diagramNote='Two separate private LANs connected through encrypted tunnel endpoints. The destination-site LAN switch and intermediate Internet routers are omitted.';
LESSONS[19].staticDiagram=true;

/* Full path rule: Client -> Switch -> Router -> Firewall -> Internet -> Server,
   This is one illustrative path; real routes and device placement vary. */
const FULL_PATH_NODES=[['Client','192.168.1.42'],['Switch','Layer 2 · MAC table'],['Router','gateway 192.168.1.1'],['Firewall','policy check'],['Internet','ISP + backbone hops'],['Server','203.0.113.10 (example)']];
const FULL_PATH_TOPOLOGY=[[0,1],[1,2],[2,3],[3,4],[4,5]];
function fullPath(id,steps,note){LESSONS[id].nodes=FULL_PATH_NODES.map(n=>[...n]);LESSONS[id].topology=FULL_PATH_TOPOLOGY.map(n=>[...n]);LESSONS[id].steps=steps;LESSONS[id].diagramNote=note}
fullPath(0,[
 S(0,1,'1 · Client sends','Your device builds the packet. Destination IP is the server; the Ethernet frame is addressed to the gateway MAC, because the server is on another network.'),
 S(1,2,'2 · Switch forwards','A Layer 2 switch forwards a known unicast frame to the learned destination port; an unknown destination may be flooded within the VLAN.'),
 S(2,3,'3 · Router forwards','The router reads the destination IP, picks the best route (longest prefix match), decrements TTL, and builds a new frame toward the firewall.'),
 S(3,4,'4 · Firewall checks','The firewall checks policy: is this traffic allowed out? A stateful firewall can allow matching return traffic according to policy.'),
 S(4,5,'5 · Internet carries it','ISP and backbone routers forward the packet hop by hop. Each router only needs the next hop, not the whole path.'),
 S(5,4,'6 · Server replies','The server replies to the source address it observed. In an IPv4 PAT setup this is a translated public address; a routed public client needs no NAT.'),
 S(4,3,'7 · Reply crosses the Internet','Back through the backbone toward your network. The return route can differ from the outward route.'),
 S(3,2,'8 · Firewall allows the reply','The firewall checks the reply against session state and policy. Unsolicited inbound connections require their own allowed policy.'),
 S(2,1,'9 · Router delivers locally','The router frames the packet for your device MAC and hands it to the switch.'),
 S(1,0,'10 · Switch delivers to client','The switch forwards to your port. TCP reassembles the ordered byte stream; TLS decrypts; the browser renders.')],
 'Every packet follows Client → Switch → Router → Firewall → Internet → Server, and the reply returns in reverse. 203.0.113.10 is a documentation example address, not a real host.');
fullPath(14,[
 S(0,1,'1 · DNS query leaves','Before HTTPS, the browser asks DNS for the server address. That query also travels Client → Switch → Router → Firewall → Internet.'),
 S(1,2,'2 · Switch to router','Frame addressed to the gateway MAC; IP destination is the DNS resolver.'),
 S(2,3,'3 · Router forwards','Longest-prefix route toward the resolver; TTL decremented.'),
 S(3,4,'4 · Firewall allows DNS out','Outbound UDP/TCP 53 allowed by policy; the reply will match this connection.'),
 S(4,5,'5 · Resolver answers','The resolver returns the address and TTL. (The web server node stands for the remote endpoint in this simplified path.)'),
 S(5,0,'6 · Answer returns','The DNS answer travels back Internet → Firewall → Router → Switch → Client.'),
 S(0,5,'7 · TCP SYN','Now the browser opens TCP to the server on port 443 — again through switch, router, firewall and Internet, hop by hop.'),
 S(5,0,'8 · SYN-ACK returns','The server acknowledges and supplies its initial sequence number; the reply may follow a different route.'),
 S(0,5,'9 · ACK + TLS ClientHello','TCP established. TLS offers versions, cipher suites, SNI hostname and a key share.'),
 S(5,0,'10 · Certificate + Finished','Server sends its certificate chain; the browser verifies name, expiry and trust to a root CA.'),
 S(0,5,'11 · Encrypted HTTP request','After Finished, the HTTP request travels inside TLS encryption.'),
 S(5,0,'12 · Encrypted response','The page returns encrypted; the browser decrypts and renders. The illustrated path is one possibility; actual return routing may differ.')],
 'Illustrative fresh HTTPS over TCP/TLS without cached DNS or session resumption: DNS, then TCP, then TLS, then HTTP; routing may differ in each direction.');
fullPath(8,[
 S(0,0,'1 · Link-local + DAD','The client creates a link-local fe80:: address and checks nobody else uses it (Duplicate Address Detection).'),
 S(0,1,'2 · Router solicitation','The client asks local routers to advertise prefixes. The switch forwards this multicast inside the LAN.'),
 S(1,0,'3 · Router advertisement','The router advertises the prefix and default-router lifetime back through the switch.'),
 S(0,0,'4 · SLAAC','If a suitable autonomous prefix with nonzero valid lifetime is advertised, the client can form an address and perform Duplicate Address Detection.'),
 S(0,1,'5 · Neighbour solicitation','To reach the gateway, ICMPv6 asks: who has the gateway address? (IPv6 replacement for ARP.)'),
 S(1,0,'6 · Neighbour advertisement','The gateway replies with its link-layer address.'),
 S(0,5,'7 · IPv6 traffic to server','Off-link traffic goes Client → Switch → Router → Firewall → Internet → Server, exactly like IPv4. No NAT is needed for ordinary IPv6.'),
 S(5,0,'8 · Reply returns','The reply may return by a different route. Permit required ICMPv6 control messages according to policy.')],
 'IPv6 setup happens on the local link (switch + router), then traffic follows the full path Client → Switch → Router → Firewall → Internet → Server.');
fullPath(52,[
 S(0,1,'1 · Echo request leaves','Ping sends an ICMP echo request. It travels Client → Switch → Router → Firewall → Internet → Server.'),
 S(1,2,'2 · Switch forwards','Frame to the gateway MAC; ICMP type 8 inside the IP packet.'),
 S(2,3,'3 · Router forwards','Each router decrements TTL. If TTL hits zero, that router returns ICMP Time Exceeded — that is how traceroute maps hops.'),
 S(3,4,'4 · Firewall policy','ICMP may be allowed, rate-limited or blocked by policy. A blocked ping does not prove the server is down.'),
 S(4,5,'5 · Server receives','The server kernel answers ICMP echo automatically if allowed.'),
 S(5,0,'6 · Echo reply returns','ICMP type 0 retraces Internet → Firewall → Router → Switch → Client. Round-trip time is measured here.')],
 'ICMP ping follows the full path both ways. No reply can mean filtering, not only a dead host.');
