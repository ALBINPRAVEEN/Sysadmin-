modulePack('Microsoft 365 and collaboration administration','windows','Intermediate',35,'https://learn.microsoft.com/en-us/microsoft-365/admin/admin-overview/about-the-admin-center',`
Microsoft 365 tenants|A tenant is an organizational cloud identity and service boundary.|Two firms each have their own tenant|They administer separate identities and subscriptions.|Their administrators automatically control both tenants.
Licenses and service plans|Licenses grant eligible product services; individual plans can be configured.|User assigned license but Exchange plan disabled|Check entitlement and service plan assignment.|Mailbox access must be available.
Service health dashboard|Service health reports provider-side incidents and advisories.|Many users affected and relevant service incident listed|Correlate provider incident and communicate status.|Troubleshoot each PC independently first.
Microsoft 365 admin roles|Admin roles scope privileges by function.|Helpdesk needs password reset for ordinary users|Use an appropriate scoped role.|Grant Global Administrator to every support user.
Exchange Online mailbox|Cloud mailboxes store messages, calendar items and related content.|Licensed user mailbox exists but client fails|Distinguish mailbox from client connectivity.|Recreate the tenant.
Shared mailboxes|Shared mailboxes allow authorized users to access a common mailbox; licensing conditions vary.|Team needs shared support inbox|Grant approved shared mailbox access.|Share one user's password.
Send As versus Send on Behalf|Send As makes mail appear from mailbox; Send on Behalf identifies delegate.|Recipient should see assistant on behalf of manager|Use approved Send on Behalf delegation.|Use Full Access alone to grant sending.
Mail-enabled groups|Distribution groups send messages to members; Microsoft 365 groups also support collaboration.|Team wants shared files and group calendar|Consider Microsoft 365 group capabilities.|A distribution-only group necessarily creates a site.
Exchange message trace|Message trace tracks mail processing within Exchange Online.|Trace shows message delivered to tenant mailbox|Investigate mailbox rules/client next.|Delivery proves the recipient read it.
Mail transport rules|Mail flow rules evaluate conditions and apply configured actions.|Trace indicates rule redirected message|Review rule scope and intended policy.|Change DNS resolver.
Exchange connectors|Connectors control specified partner or hybrid mail routes and security settings.|Partner relay rejects mail due to connector certificate|Inspect connector trust and routing.|Disable TLS for all email.
SPF sender authorization|SPF checks whether a sending host is authorized for the checked SMTP MAIL FROM or HELO identity.|Sender IP absent from a domain's SPF authorization|SPF may fail for that identity.|SPF encrypts message contents.
DKIM signing|DKIM validates a domain's cryptographic signature on selected message data.|DKIM signature validates for signing domain|Signed portions passed signature verification.|The email content is necessarily safe.
DMARC alignment|DMARC requires aligned passing SPF or DKIM relative to visible From domain.|SPF passes for unrelated envelope domain; no aligned DKIM|DMARC fails if neither SPF nor DKIM passes with required alignment.|Any SPF pass guarantees DMARC pass.
Quarantine review|Quarantine holds messages based on configured security policy.|Legitimate invoice quarantined as suspected phishing|Review evidence and approved release policy.|Allowlist the entire sender domain immediately.
Mailbox retention|Retention and deletion behavior depend on configured policies and legal holds.|Mailbox item deleted but retained by policy|Check authorized recovery/retention procedures.|Deleted mail is always instantly unrecoverable.
Teams membership and channels|Teams membership and channel types govern collaboration scope.|Private channel access missing for team member|Check private channel membership.|All team members necessarily access every private channel.
SharePoint permission inheritance|Sites, libraries and items may inherit or have unique permissions.|Document library has broken inheritance|Review its unique permissions.|Parent permissions always apply unchanged.
OneDrive synchronization|Sync client state differs from cloud file availability.|Web file current but desktop sync paused|Investigate client synchronization.|Cloud data has necessarily disappeared.
Microsoft Graph permissions|Graph uses delegated or application permissions with consent and scope.|Background service has application permission|It acts as the application without a signed-in user in this flow.|Delegated and application permissions are identical.
`);
modulePack('Enterprise switching and wireless','networking','Intermediate',17,'https://www.cisco.com/c/en/us/support/docs/lan-switching/vlan/10023-3.html',`
Access ports|An access port normally maps untagged end-host traffic to one VLAN.|PC untagged on access VLAN 20|Frames belong to VLAN 20 on that switchport.|PC belongs to every VLAN.
Trunk allowed VLAN lists|Trunks carry configured VLANs; allowed lists constrain them.|VLAN 30 absent from trunk allowed list|That trunk cannot carry VLAN 30 as configured.|VLAN 30 traffic passes regardless.
Native VLAN consistency|An 802.1Q trunk may send native VLAN traffic untagged; peers need consistent configuration.|One end native VLAN 10, other VLAN 20|Investigate mismatch and unintended traffic mapping.|Mismatch is always harmless.
MAC address table aging|Dynamic learned MAC entries expire after configured inactivity.|Host moved ports and old entry ages out|Switch can relearn source MAC on new port.|MAC table entries never change.
Unknown unicast flooding|Unknown-destination unicast may flood eligible ports in the same VLAN.|Destination MAC not in table|Switch floods within forwarding VLAN scope.|Switch sends it to every routed subnet.
Broadcast domains|VLANs normally separate Layer 2 broadcast domains.|ARP request from VLAN 10|Ordinary broadcast stays within VLAN 10.|It crosses all routers automatically.
STP root bridge|STP elects root using bridge identifiers; path selection follows the tree.|Bridge has lower priority than peers for instance|It is a stronger root candidate.|Highest IP always wins.
STP alternate ports|Redundant paths may remain non-forwarding until needed.|Alternate port is discarding|It prevents loop while retaining alternate path.|Link must be physically defective.
BPDU Guard|BPDU Guard can protect edge ports from unexpected spanning-tree participation.|Edge port receives BPDU and is disabled by policy|Investigate connected device and approved recovery.|Disable guard across all ports.
Root Guard|Root Guard helps prevent an undesired superior root through a protected port.|Superior BPDU causes root-inconsistent state|Review topology and intended root.|Replace switch power supply.
LACP negotiation|LACP coordinates link aggregation between compatible ports.|One bundle member not selected due to mismatch|Check both ends' aggregation parameters.|All physical ports always join bundles.
Link aggregation hashing|Flows are distributed using hashing; one flow may stay on one member.|Two 1 Gbps members, one TCP flow|Single flow may be limited to one member.|One flow always obtains exactly 2 Gbps.
Port security|Port security limits learned/allowed MAC behavior per configuration.|Violation counter rises after device swap|Review configured MAC restrictions.|Increase all allowed MACs without review.
DHCP snooping|DHCP snooping distinguishes trusted server-facing and untrusted interfaces.|Offer arrives from an untrusted access port|Policy may drop rogue offer.|All DHCP offers must be permitted.
Dynamic ARP Inspection|DAI validates ARP using bindings or configured ACLs on supported switches.|ARP fails because static host lacks valid binding|Review trusted binding or appropriate ARP ACL.|Disable all Layer 2 protections.
Storm control|Storm control can constrain excessive traffic classes.|Broadcast rate exceeds configured threshold|Switch may suppress excess broadcast traffic.|Every frame must be forwarded without limit.
Power over Ethernet budgets|PoE allocation is limited by switch and port capabilities.|New AP requires more power than remaining budget|Review power budget and device requirements.|VLAN change increases electrical power.
Wireless channel planning|Co-channel contention and interference affect airtime.|Adjacent APs use same channel with high utilization|Review channel reuse and power.|Raise every AP to maximum power.
Wireless roaming|Clients generally choose when to roam, assisted by supported infrastructure features.|Client sticks to weak AP near stronger AP|Inspect client roaming behavior and RF design.|APs control every client roam unconditionally.
Enterprise Wi-Fi authentication|WPA enterprise uses 802.1X/EAP with authentication infrastructure.|EAP-TLS fails certificate validation|Inspect trusted certificates and identity policy.|Share a common administrator password.
`);
modulePack('Enterprise routing and IP design','networking','Advanced',16,'https://www.rfc-editor.org/rfc/rfc2328',`
Connected and static routes|Connected routes follow configured interfaces; static routes are administrator-defined.|Route table has connected /24 plus static default|Local subnet uses connected route.|Default route always overrides connected route.
Longest-prefix matching|Forwarding prefers most specific matching prefix.|10.0.0.0/8 and 10.1.2.0/24 match 10.1.2.8|Use /24 route.|Use /8 because it encompasses more addresses.
Route preference|Routing control planes select eligible routes using protocol preference and metrics before forwarding.|Two protocols advertise same prefix|Platform routing preference can affect installed route.|Longest prefix decides between equal prefixes alone.
Equal-cost multipath|ECMP distributes traffic across eligible equal-cost next hops.|Two equal routes installed|Flows may be distributed across both.|Every packet always takes the same path.
OSPF areas|OSPF areas constrain link-state topology; area 0 is backbone in typical multi-area design.|ABR connects area 10 to area 0|ABR participates in both areas.|Each area's routers need separate physical LANs.
OSPF adjacency|Neighbors require compatible parameters to form full adjacency where expected.|Hello/dead timer mismatch observed|Check compatibility.|Change DNS MX record.
OSPF cost|OSPF selects paths by accumulated cost.|Path A cost 20, B cost 30 to same destination|A is preferred if other selection rules equal.|Higher cost is always preferred.
OSPF passive interfaces|Passive configuration suppresses neighbor exchanges on interface while routes may still be advertised.|User LAN passive in OSPF|No OSPF neighbor formation on LAN.|LAN route cannot ever be advertised.
BGP autonomous systems|BGP exchanges reachability and attributes between autonomous systems.|AS 64512 peers with AS 64513|This is an inter-AS relationship.|AS numbers are TCP ports.
BGP AS path|AS_PATH contributes to loop prevention and path selection.|Received path already contains local AS|Normally reject due to loop prevention.|Prefer because local AS is present.
BGP local preference|Local preference influences outbound path selection within an AS.|Eligible route A local-pref 200; B 100|A is preferred at this decision stage.|Lower local preference always wins.
BGP prefix filtering|Policies restrict accepted/advertised prefixes to intended routes.|Peer sends unexpected default route|Review and enforce agreed route policy.|Accept all routes blindly.
Route summarization|Aggregating prefixes reduces route entries but requires valid forwarding design.|Four contiguous /24s beginning 10.0.0.0|10.0.0.0/22 covers them.|10.0.0.0/25 covers all four.
IPv4 point-to-point slash 31|RFC 3021 supports both addresses on configured point-to-point /31 links.|192.0.2.0/31 point-to-point|Both addresses can be endpoints.|Neither address is usable.
IPv6 global unicast and ULA|ULA is intended for local routing; global unicast supports global scope subject to routing.|Host uses fd00::1 only|This is ULA, not ordinary public global addressing.|It is automatically Internet-routable.
IPv6 router advertisements|RAs advertise prefixes, router lifetime and configuration flags.|Client receives RA with nonzero router lifetime|It can learn a default router.|DHCPv6 must provide default gateway in every deployment.
IPv6 duplicate address detection|DAD checks whether tentative address appears already in use.|DAD fails for configured address|Investigate duplicate/conflicting neighbor behavior.|Assign same address to all hosts.
IPv6 neighbor discovery|NDP uses ICMPv6 to discover neighbors and routers.|Firewall blocks all ICMPv6|Essential neighbor and path functions may break.|ICMPv6 can always be disabled without impact.
VRFs|VRFs isolate routing tables on supported platforms.|Same prefix exists in separate VRFs|Overlapping addresses can be isolated by routing context.|Routes are automatically shared among VRFs.
First-hop redundancy|Protocols such as VRRP present a shared virtual gateway with role election.|Active gateway fails; backup takes virtual address|Clients can continue through new active gateway if path works.|Both devices must use different client gateway IPs.
`);
modulePack('Network services and packet analysis','networking','Intermediate',19,'https://www.rfc-editor.org/rfc/rfc1035',`
DNS A and AAAA records|A maps a name to IPv4; AAAA maps to IPv6.|Host has AAAA but no A|IPv6 lookup can return address; IPv4 record absent.|AAAA maps to IPv4.
DNS CNAME records|CNAME aliases a name to another canonical name with restrictions on coexisting data.|www aliases app.example.test|Resolve target to address records.|CNAME stores a port number.
DNS TXT records|TXT holds text used by various protocols and verification systems.|Domain publishes SPF text|TXT is used for that policy.|TXT encrypts DNS queries.
DNS reverse PTR|PTR commonly maps reverse lookup names to hostnames.|Reverse lookup for a mail IP returns mail.example.test|PTR provides reverse DNS name.|PTR sets the network default gateway.
DNS negative caching|Negative responses may be cached per DNS rules and SOA-derived TTL.|New record created after recent NXDOMAIN|Some resolvers may retain negative cache temporarily.|Record creation flushes every resolver instantly.
DNS split horizon|Different resolvers/views can provide different answers for same name.|Internal app resolves to private IP; external to public IP|This can be intended split DNS.|One answer must always be malicious.
DNS zone delegation|Parent zone delegates authority using NS records and necessary glue.|Child nameservers are under child domain|In-domain nameserver addresses generally need parent glue to bootstrap lookup.|Parent must host every child record.
DNS TCP transport|DNS can use TCP, including when truncated UDP responses require retry.|UDP response TC flag set|Client generally retries using TCP or suitable transport.|Drop response and disable DNS.
DHCP lease renewal|Clients typically renew toward lease server before rebinding.|Client still has valid IP while renewal first fails|Lease may remain valid until expiry.|Address is instantly unusable on one lost renewal.
DHCP options|DHCP options communicate settings such as gateway and DNS servers.|Client receives address but wrong option 6|Investigate DNS server option.|Option 6 is the subnet mask.
NTP stratum|Stratum indicates distance from a reference source, not guaranteed accuracy.|Two peers stratum 2; one has high delay|Evaluate quality metrics beyond stratum.|Both are necessarily equally accurate.
SNMP polling and traps|Polling queries devices; traps or informs report events asynchronously.|Monitoring misses event between polls|Consider configured notifications plus polling.|All SNMP messages are poll responses.
Syslog transport|Syslog message format and transport choices affect delivery and confidentiality.|UDP syslog during congestion|Some messages may be lost.|UDP guarantees delivery.
HTTP redirect codes|3xx responses direct clients to another target or cache behavior.|HTTP 301 with Location header|Client can follow permanent redirect.|It is an HTTP authentication error.
HTTP client versus server errors|4xx typically describes client/request issues; 5xx server-side failures.|API returns 503|Service unavailable condition is indicated.|503 means invalid DNS name.
TCP receive window|Receiver advertises space for additional data; congestion window is distinct.|Advertised receive window zero|Sender must respect receive flow control.|Network has no Ethernet bandwidth.
TCP reset versus timeout|RST actively rejects/terminates connection; timeout indicates no timely expected response.|SYN receives RST|Peer or intermediary actively rejected/reset attempt.|No packet response was received.
UDP application reliability|UDP does not supply TCP reliability; applications can implement mechanisms.|QUIC over UDP retransmits lost application data|Reliability can be implemented above UDP.|UDP itself guarantees ordered delivery.
Wireshark capture versus display filters|Capture filters decide what is collected; display filters select already captured records.|Display filter hides unrelated traffic|Capture data remains present.|Displayed filter permanently deletes other packets.
Packet capture privacy|Captures can contain sensitive metadata and plaintext application data.|Trace includes session token in HTTP data|Restrict access and sanitize before sharing.|Upload raw trace publicly.
`);
