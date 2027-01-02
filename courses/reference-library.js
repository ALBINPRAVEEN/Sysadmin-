'use strict';
// Original, plain-language explanations. Third field contains searchable names/abbreviations.
const REFERENCE_GROUPS=[
['Computer basics',`
Computer|A device that follows instructions to process information. A phone is a computer too.
Hardware|The physical parts you can touch, such as memory, a keyboard and a motherboard.
Software|Programs and instructions that tell hardware what to do.
CPU|Central processing unit: the main processor that carries out instructions.|processor
Core|An independent processing unit inside a CPU; multiple cores can work on different tasks.
Thread|A sequence of instructions that can run as part of a process. Hardware threads are not the same as full CPU cores.
RAM|Random access memory: temporary working space for running programs. Its normal contents disappear when power is removed.|memory
SSD|Solid-state drive: storage using flash memory, with no moving disk.|solid state drive
HDD|Hard disk drive: storage using spinning magnetic platters.|hard drive
Motherboard|The main circuit board connecting the processor, memory and other components.
GPU|Graphics processing unit: a processor especially useful for graphics and parallel calculations.|graphics card
Firmware|Software stored inside a device that controls its basic hardware behavior.
BIOS|Basic Input/Output System: older firmware used to initialize a PC and start its operating system.
UEFI|Unified Extensible Firmware Interface: modern PC firmware that initializes hardware and loads a boot program.
Secure Boot|A firmware feature that checks trusted signatures on boot software; it is not disk encryption.
TPM|Trusted Platform Module: a hardware or firmware security component that protects keys and measures system state.
POST|Power-on self-test: checks performed by firmware when a computer starts.
Driver|Software that lets the operating system communicate with a hardware device.
PCIe|Peripheral Component Interconnect Express: a high-speed link used by devices such as GPUs and NVMe drives.
USB|Universal Serial Bus: a family of connectors and standards for data and sometimes power.
NVMe|Non-Volatile Memory Express: a protocol for accessing fast storage, commonly over PCIe.
SMART|Self-Monitoring, Analysis and Reporting Technology: drive health information; a healthy status cannot guarantee no failure.
Thermal throttling|A device deliberately slows down to reduce heat or power use.
PSU|Power supply unit: converts electricity into the voltages a computer needs.
Architecture|The design of a system, including the instruction set a CPU understands, such as x86-64 or ARM64.
Operating system|The main software that manages hardware, files, programs and users.|OS
Kernel|The central part of an operating system that manages memory, hardware and running tasks.
Process|A running instance of a program with its own state and resources.
PID|Process identifier: a number used to identify a running process.
Service|A program that performs a function in the background; it may keep running without a user window.
Daemon|A background service, especially on Linux or Unix.
Application|A program that helps a user or system perform a task.|app
File|A named collection of stored data, such as a photo, configuration or document.
Directory|A place in a filesystem that organizes files and other directories.|folder
Filesystem|The rules and structures an operating system uses to organize stored files.
Path|An address describing where a file or folder is located.
Extension|The suffix of a filename, such as .txt; it suggests a file type but does not prove its contents.
Metadata|Information about data, such as a file's size, owner and modification date.
Account|An identity with which a person or program accesses a computer or service.
Username|The name or identifier used to select an account.
Password|A secret used to authenticate an account. Never reveal it to support staff.
Permission|A rule that says which identity can read, change or execute something.
Administrator|An account or role with elevated permissions to manage a system; use only when needed.
Root|On Unix-like systems, the account with user ID 0 and extensive privileges; also the top directory /.
Terminal|An interface for typing commands and reading their output.|command line
Shell|A program that interprets commands, such as Bash, PowerShell or Command Prompt.
CLI|Command-line interface: interact with software by typing commands rather than clicking.|command line interface
GUI|Graphical user interface: interact with software using windows, menus and controls.
Command|An instruction passed to a shell or program; check the arguments before executing it.
Argument|A value passed to a command, such as a filename or host.
Flag|An option that changes how a command behaves, such as -h; meanings vary by program.
Clipboard|Temporary storage used when you copy, cut or paste information.
Browser|Software used to open web pages, such as Chrome, Edge or Firefox.
URL|Uniform Resource Locator: an address for a resource, such as https://example.com/page.
Cache|A stored copy used to speed up repeated work; it can become out of date.
Cookie|A small piece of browser-stored information associated with a website and sent under cookie rules.
Local storage|Browser storage kept for a website on that device; academy progress uses local browser storage.
Download|Transfer data from another system onto your device.
Upload|Transfer data from your device to another system.
`],
['Networking and web',`
LAN|Local area network: a network within a limited place such as a home or office.
WAN|Wide area network: connects networks over larger distances.
Internet|The global collection of connected networks that use Internet protocols.
Wi-Fi|Wireless local networking; a working Wi-Fi connection alone does not mean the Internet works.
Ethernet|A family of wired networking standards for local links.
NIC|Network interface controller: hardware or a virtual adapter that connects a device to a network.
MAC address|A local-link identifier used to deliver Ethernet or Wi-Fi frames. It is not necessarily permanent.
IP address|An address assigned to a network interface so IP packets can be directed to it.
IPv4|Internet Protocol version 4 uses 32-bit addresses, such as 192.0.2.1.
IPv6|Internet Protocol version 6 uses 128-bit addresses, such as 2001:db8::1.
Public IP|An address intended to be routable globally, although filtering may still prevent access.
Private IP|An IPv4 address from ranges reserved for private networks, reused in different organizations.
Loopback|A local-only network path used to test services on the same device, such as 127.0.0.1.
Link-local|An address usable on the local link, not normally forwarded by routers.
Subnet|A block of addresses defined by a shared prefix; devices use it to decide whether a destination is local.
Subnet mask|An IPv4 bit pattern identifying the network portion of an address.
CIDR|Classless Inter-Domain Routing: writes an address and prefix length, such as 192.0.2.0/24.
Prefix|The first set of bits shared by addresses in a network range; /24 means the first 24 bits.
Gateway|The next router used to reach destinations beyond a device's local network.
Default route|The route used when no more specific route matches the destination.
Router|A device or software that forwards IP packets between networks.
Switch|A device that forwards Ethernet frames between local ports using MAC information.
Access point|A device that lets wireless clients connect to a network.
VLAN|Virtual LAN: a logical Layer 2 network that separates broadcast traffic.
Trunk|A link that carries traffic for multiple VLANs, typically using tags.
Access port|A switch port normally assigned to a single VLAN for an end device.
Native VLAN|The VLAN handled as untagged on a configured 802.1Q trunk; both ends must agree.
Broadcast domain|The set of devices that receive a Layer 2 broadcast.
Frame|A unit of data transmitted on a local link, with link-layer addressing.
Packet|A unit of network-layer data, such as an IP packet.
Segment|A unit of TCP data, with header information like ports and sequence numbers.
Encapsulation|Adding headers (and sometimes trailers) as information moves down a protocol stack.
OSI model|A seven-layer conceptual model for describing network functions; real protocols do not always fit one layer perfectly.
TCP|Transmission Control Protocol: reliable, ordered byte-stream transport between endpoints.
UDP|User Datagram Protocol: sends independent messages without built-in delivery or ordering guarantees.
ICMP|Internet Control Message Protocol: carries network error and diagnostic messages, including ping.
ARP|Address Resolution Protocol: finds a local link-layer address for an IPv4 address.
Neighbor Discovery|IPv6 mechanisms for finding nearby routers and devices, including address resolution.|NDP
DNS|Domain Name System: converts names into records, such as addresses and mail-server information.
Resolver|A DNS component that looks up answers on behalf of an application or user.
DNS A record|Maps a name to an IPv4 address.
DNS AAAA record|Maps a name to an IPv6 address.
CNAME|Canonical name record: gives an alias for another DNS name.
MX record|Mail exchange record: indicates which mail servers receive mail for a domain.
TXT record|A DNS record containing text, often used to publish verification or mail policy.
PTR record|Pointer record: commonly used to look up a hostname from an IP address.
TTL|Time to live: in DNS, a caching duration; in IP, a hop limit-related field. Context matters.
NXDOMAIN|A DNS response indicating the queried name does not exist.
DHCP|Dynamic Host Configuration Protocol: automatically supplies network addresses and other settings.
DHCP lease|The time-limited assignment of an address to a client.
DHCP reservation|An administrator's rule to give a known client a particular address.
Port|A transport-layer number that helps identify a service or connection; TCP and UDP have separate port spaces.
Socket|A software endpoint for communication. An IP socket uses address and transport information.
NAT|Network Address Translation: rewrites addresses in network traffic.
PAT|Port Address Translation: allows multiple connections to use translated addresses distinguished by ports.
Firewall|A control that permits or blocks traffic according to configured rules.
ACL|Access control list: a collection of rules defining permitted access or traffic.
Stateful firewall|A firewall that remembers connection state to make filtering decisions.
Proxy|A service that handles requests on behalf of another client or server.
Reverse proxy|A service placed in front of servers to receive and forward client requests.
Load balancer|Distributes requests or connections among multiple backends according to policies and health.
VPN|Virtual private network: a protected connection over another network; access still depends on policy.
Split tunneling|Routes selected traffic through a VPN and other traffic through normal network routes.
Full tunnel|Routes traffic through a VPN by default, subject to configured exceptions.
WireGuard|A VPN protocol that uses cryptographic keys to establish protected IP connections.
Tailscale|A product that connects authorized devices using a WireGuard-based overlay network.
Tailnet|A Tailscale network of approved devices and identities governed by access policy.
Subnet router|A Tailscale device that advertises access to another IP network.
Exit node|A Tailscale device that can route a client's default internet traffic when selected.
Cloudflare Tunnel|An outbound connector from a private origin to Cloudflare; access controls must be configured separately.
Zero Trust|A security approach that verifies identities, devices and access rather than automatically trusting network location.
MTU|Maximum transmission unit: the largest packet or frame payload supported on a link without fragmentation as applicable.
Latency|Time taken for a request or signal to travel; specify whether one-way or round trip.
Bandwidth|The capacity of a link to carry data per unit of time.
Throughput|The amount of useful data transferred per unit of time under actual conditions.
Jitter|Variation in delay between packets or measurements.
Packet loss|Packets that do not arrive at their expected destination.
Ping|A diagnostic tool that usually uses ICMP echo to test reachability and round-trip delay.
Traceroute|A diagnostic tool that uses changing hop limits to reveal router responses along a path.
STP|Spanning Tree Protocol: prevents Layer 2 switching loops by controlling redundant paths.
BPDU|Bridge Protocol Data Unit: messages switches exchange for spanning-tree decisions.
LACP|Link Aggregation Control Protocol: negotiates bundling links into a logical interface.
PoE|Power over Ethernet: delivers electrical power over supported Ethernet cabling.
OSPF|Open Shortest Path First: a link-state routing protocol used within a routing domain.
BGP|Border Gateway Protocol: exchanges reachability and routing policy between autonomous systems and within them.
ASN|Autonomous System Number: identifies a routing domain in BGP.
ECMP|Equal-cost multipath: uses multiple eligible routes of the same cost.
VRF|Virtual Routing and Forwarding: separates routing tables on one device.
VRRP|Virtual Router Redundancy Protocol: presents a shared gateway IP with a router election mechanism.
NTP|Network Time Protocol: synchronizes clocks across a network.
SNMP|Simple Network Management Protocol: reads or reports device management data depending on configuration.
HTTP|Hypertext Transfer Protocol: application protocol used to exchange web requests and responses.
HTTPS|HTTP over TLS, normally providing encrypted, authenticated transport to the verified server.
TLS|Transport Layer Security: protects transmitted data and supports peer authentication.
Certificate|A signed document linking identity information to a public key.
CA|Certificate authority: issues or signs certificates under a trust policy.
DNSSEC|DNS Security Extensions: signs DNS records so resolvers can verify authenticity; it does not encrypt DNS.
HTTP status code|A numeric result of an HTTP request. 2xx means success, 4xx client-side error, 5xx server-side error.
REST|An architectural style commonly used by web APIs; not every HTTP API is REST.
API|Application programming interface: agreed rules for software to request data or actions.
`],
['Linux and scripting',`
Bash|Bourne Again Shell: a common command interpreter on Linux.
PowerShell|A shell and scripting language that generally passes structured objects through pipelines.
Cmdlet|A PowerShell command, commonly named Verb-Noun, such as Get-Service.
Pipeline|Passes output from one command to another; Unix shells often pass text, PowerShell often passes objects.
Standard input|The default input stream read by a program, often from a keyboard or pipe.|stdin
Standard output|A program's normal output stream.|stdout
Standard error|A separate stream for diagnostics and error messages.|stderr
Redirection|Sending a program's input or output to another destination, such as a file.
Exit status|A numeric result returned by a program; zero commonly means success in Unix-like systems.
Variable|A named value used by a program or shell.
Environment variable|A value provided to a process by its environment; may contain sensitive information.
Quoting|Using quotes to control how the shell interprets spaces, variables and special characters.
Absolute path|A path starting from the filesystem root, such as /etc/hosts.
Relative path|A path interpreted from the current directory, such as ./notes.txt.
Symbolic link|A filesystem entry pointing to another path; it can break if the target disappears.|symlink
Hard link|Another directory entry referring to the same underlying file, on a compatible filesystem.
Inode|A filesystem record describing a file's metadata and stored data locations.
Ownership|The user and group associated with a file or other resource.
File mode|Unix permission bits specifying read, write and execute rights and special modes.
Octal|Base-eight number notation, often used for Unix permissions such as 640.
umask|A mask restricting permissions requested when new files or directories are created.
Setgid|A special Unix permission bit; on a directory it commonly makes new entries inherit the group.
Sticky bit|On a shared Unix directory, limits who may delete or rename another person's entries.
sudo|Runs an authorized command as another user, often root, according to policy.
PAM|Pluggable Authentication Modules: a Linux authentication and session framework.
SELinux|Security-Enhanced Linux: mandatory access controls based on policy and labels.
AppArmor|A Linux security system that restricts programs using profiles.
Package manager|Software that installs, updates and removes packages with dependency information.
Repository|A source of packages or versioned code, depending on context.
APT|A package-management tool for Debian-family Linux distributions.
RPM|A package format and package-management tool used by RPM-based distributions.
DNF|A package manager used by Fedora and related Linux distributions.
systemd|A Linux system and service manager used by many distributions.
Unit|A systemd resource such as a service, timer, mount or socket.
Journal|The structured log service used with systemd.
Cron|A traditional Unix system for running commands on specified schedules.
Timer|A scheduled trigger, such as a systemd timer that activates a service.
Log rotation|Moving or deleting old logs according to retention rules to control storage use.
Signal|A message sent to a process to request an action, such as termination.
SIGTERM|A signal requesting termination; a program may handle it to cleanly shut down.
SIGKILL|A signal that forcibly terminates a process; it cannot be handled for graceful cleanup.
Zombie process|A terminated process whose parent has not yet collected its exit status.
Load average|Linux measure of runnable and certain waiting tasks averaged over time; not a CPU percentage.
RSS|Resident set size: a process's memory pages currently in RAM; shared pages complicate totals.
Swap|Disk-backed or other configured memory space used to move less-active memory pages out of RAM.
OOM killer|An operating-system mechanism that may terminate processes during out-of-memory conditions.
File descriptor|A process's numbered handle for an open file, socket or similar resource.
SSH|Secure Shell: authenticated, encrypted remote command-line access and related services.
SSH key|A cryptographic key pair used for authentication; private keys must remain secret.
Host key|An SSH server key that clients verify to identify the server.
SSH agent|A local program that manages keys and performs signing operations for SSH authentication.
SFTP|SSH File Transfer Protocol: file transfer over an SSH connection.
Checksum|A value calculated from data to detect changes; cryptographic hashes can provide stronger integrity checks.
Archive|A collection of files stored as a single object; it may or may not be compressed.
Compression|Encoding data using fewer bytes; lossless compression can restore the original exactly.
JSON|JavaScript Object Notation: structured text for exchanging or storing data.
YAML|A human-readable structured data format used in many configuration files.
CSV|Comma-separated values: a text format for tabular records; quoting rules matter.
UTF-8|A widely used variable-length text encoding for Unicode characters.
Regex|Regular expression: a pattern describing matching text.
Python|A general-purpose programming language used for scripting and automation.
Virtual environment|An isolated Python package environment for a project.|venv
Exception|A reported error or unusual condition that program code can handle.
Function|A reusable named or anonymous block of program logic.
Loop|A program structure that repeats instructions until a condition or collection is exhausted.
Idempotent|Running an operation again with unchanged desired inputs leaves the system in the same intended state.
Dry run|A preview or simulated execution; not all tools preview every possible side effect.
`],
['Windows and Microsoft 365',`
Active Directory|Windows domain directory service for centrally managing identities, computers and authentication.|AD DS
Domain|An administrative and identity boundary in Windows Active Directory; also a DNS naming concept.
Forest|One or more Active Directory domains sharing directory schema and trust structure.
Domain controller|A server hosting Active Directory Domain Services and participating in authentication and directory replication.|DC
Organizational unit|A container inside an AD domain used to organize objects and delegate administration or apply policy.|OU
Group Policy|Centralized settings applied to Windows users or computers according to scope.
GPO|Group Policy Object: a collection of Group Policy settings.
SID|Security identifier: a unique identifier for a Windows security principal, such as an account or group.
UPN|User principal name: an account sign-in name often written user@example.com.
Kerberos|A ticket-based network authentication protocol used by Active Directory and other services.
KDC|Key Distribution Center: issues Kerberos tickets.
SPN|Service principal name: a Kerberos identifier for a service instance.
LDAP|Lightweight Directory Access Protocol: queries or modifies directory information when authorized.
LDAPS|LDAP over a TLS-protected connection, typically TCP port 636.
Global catalog|An AD service containing searchable information about objects across the forest.
FSMO|Flexible Single Master Operations: five AD roles coordinating specific directory changes.
SYSVOL|A replicated AD folder containing Group Policy and other domain-wide files.
DFSR|Distributed File System Replication: a Windows service that replicates selected folders.
RODC|Read-only domain controller: a DC with a read-only directory replica and controlled credential caching.
Trust relationship|An arrangement permitting authentication or access decisions across domains or forests; permissions still apply.
Service account|An identity used by software or a service rather than an ordinary interactive user.
gMSA|Group managed service account: an AD service identity with automatically managed credentials.
SMB|Server Message Block: a protocol commonly used for Windows file and printer sharing.
NTFS|New Technology File System: a Windows filesystem supporting access permissions and other features.
Effective permission|The access actually allowed after combining applicable permissions and conditions.
RDP|Remote Desktop Protocol: graphical remote access to a Windows session or compatible server.
WinRM|Windows Remote Management: a remote management service used by some PowerShell remoting configurations.
BitLocker|Windows volume encryption that protects data at rest when appropriately configured.
Recovery key|A secret used to regain access to protected data or accounts; keep it secure and accessible to authorized owners.
Event Viewer|A Windows tool for inspecting event logs.
Device Manager|A Windows tool for inspecting hardware and drivers.
SFC|System File Checker: checks protected Windows system files and can repair them depending on the option.
DISM|Deployment Image Servicing and Management: a tool for maintaining Windows images and the component store.
WSUS|Windows Server Update Services: a server role for managing approved Microsoft updates in supported environments.
IIS|Internet Information Services: Microsoft's web server platform.
Microsoft 365|Cloud productivity and administrative services such as Exchange Online, Teams and SharePoint; features depend on licensing.
Tenant|An organization's logical identity and service boundary in a cloud platform.
License|A purchased or assigned entitlement to use a feature or service, subject to provider terms.
Service plan|An individual service entitlement included in a larger subscription or license.
Entra ID|Microsoft's cloud identity and access management service, formerly Azure Active Directory.
Hybrid identity|Identity management that integrates local directory infrastructure with a cloud identity system.
Conditional Access|Entra rules that evaluate conditions and controls before granting or blocking access.
Report-only|A policy evaluation mode that records expected results without enforcing most controls; some interactions may still occur.
Emergency access|A separately protected account or method reserved for recovering administrative access.|break glass
Intune|Microsoft cloud management of devices and applications.
MDM|Mobile device management: controls device configuration, compliance and lifecycle.
MAM|Mobile application management: controls supported work-app data and behavior, sometimes without full device enrollment.
Compliance policy|Rules defining whether a device meets required standards, such as encryption or OS version.
Configuration profile|A package of settings assigned to managed devices or users.
Enrollment|Registering a device with a management or identity service for configured management.
Autopilot|Microsoft's approach to preparing and configuring supported Windows devices during deployment.
Update ring|A group of devices receiving updates on a planned schedule or policy.
Company Portal|An Intune application through which users can access managed apps and device status.
Device wipe|A remote action that can erase or reset device data; behavior varies with platform and selected options.
Retire device|An Intune action intended to remove managed organizational data and management while retaining personal content; platform behavior varies.
Exchange Online|Microsoft's cloud-hosted email and calendar service.
Mailbox|A storage and delivery location for messages and related data.
Shared mailbox|A mailbox accessed by multiple authorized users under assigned permission and licensing rules.
Message trace|Mail transport evidence showing what happened to a message in a mail system; not proof someone read it.
Mail flow rule|A rule evaluating messages during mail transport and taking configured actions.|transport rule
Connector|A configured connection controlling how mail or another service communicates with an external system.
SPF|Sender Policy Framework: DNS rules identifying permitted senders for an envelope domain.
DKIM|DomainKeys Identified Mail: digitally signs selected mail content so a receiver can verify it.
DMARC|Domain-based Message Authentication, Reporting and Conformance: checks aligned SPF or DKIM for the displayed From domain and publishes policy and reporting preferences.
Quarantine|A controlled holding area for messages or files flagged by a security policy.
Retention|Rules defining how long information is kept or deleted, sometimes for legal or organizational reasons.
Teams|Microsoft collaboration platform for chat, meetings and connected workspace services.
SharePoint|Microsoft platform for document libraries, sites and collaboration.
OneDrive|Microsoft file-storage and synchronization service, with personal and work variants.
Microsoft Graph|Microsoft's API for accessing supported cloud service data and actions under authorized permissions.
Delegated permission|API access performed on behalf of a signed-in user, subject to consent and effective permissions.
Application permission|API access for an application acting without a signed-in user, subject to authorization and scope.
`],
['Security and identity',`
Authentication|Checking who or what an identity is, such as verifying a passkey.
Authorization|Checking what an authenticated identity is allowed to do.
MFA|Multi-factor authentication: verifies at least two different types of factor, not merely two passwords.
Passkey|A FIDO-based public-key credential that can authenticate without sending a reusable password.
FIDO2|A set of standards for public-key authentication, including WebAuthn and authenticator communication.
TOTP|Time-based one-time password: a short code computed from a shared secret and current time.
Recovery code|A secret backup credential used when normal authentication is unavailable.
SSO|Single sign-on: one authentication session can provide access to multiple participating services.
OAuth|An authorization framework allowing an application to access resources with granted tokens.
OIDC|OpenID Connect: an identity layer built on OAuth 2.0 that adds authentication and identity claims.
SAML|Security Assertion Markup Language: a standard for exchanging identity and authentication assertions.
Token|A credential or data structure representing authorization or identity information; treat bearer tokens as secrets.
Scope|A defined set of requested or granted actions, often in an API.
RBAC|Role-based access control: assign permissions through roles.
ABAC|Attribute-based access control: evaluate attributes of identities, resources and conditions.
Least privilege|Grant only the access needed for the task and only for as long as necessary.
PIM|Privileged Identity Management: controls eligible and activated elevated roles in supported Microsoft services.
JIT access|Just-in-time access: grants elevated access temporarily when authorized.
Service principal|An application identity in a specific tenant that can be assigned authorized access.
Managed identity|A cloud-managed identity for resources or workloads, reducing the need for stored credentials.
Secret rotation|Replacing a key, password or token and safely revoking its previous value.
Encryption|Transforms information so it can be read only using the appropriate cryptographic key.
Hash|A fixed-size value calculated from input; hashing is not reversible encryption.
Salt|A unique value added to password hashing so identical passwords need not produce identical stored hashes.
Public key|A cryptographic key that can be shared; its corresponding private key must be protected.
Private key|A secret cryptographic key used for operations like signing or decryption.
Vulnerability|A weakness that could be exploited or cause harm.
Threat|A potential cause of harm, such as a malicious actor or damaging event.
Risk|Potential impact and likelihood of harm, considered with exposure and controls.
CVE|Common Vulnerabilities and Exposures: a standardized identifier for a disclosed vulnerability.
CVSS|Common Vulnerability Scoring System: scores technical severity; it is not the whole business risk.
KEV|Known Exploited Vulnerabilities: CISA-maintained catalogue of vulnerabilities known to have been exploited.
Patch|A change to software intended to fix defects or improve security.
Baseline|An approved reference configuration used to assess changes or compliance.
Hardening|Reducing unnecessary exposure and strengthening protective settings.
EDR|Endpoint detection and response: tools collecting endpoint security evidence and supporting detection and response.
Antivirus|Software designed to detect and prevent certain malicious programs.
Malware|Software designed to harm, disrupt or misuse systems or information.
Ransomware|Malware that restricts access or encrypts data to demand payment; data theft may also occur.
Phishing|Deceptive communication intended to trick someone into revealing information or taking harmful actions.
DLP|Data loss prevention: policies and tools limiting unauthorized movement or disclosure of sensitive information.
SIEM|Security information and event management: collects and analyzes security events for investigation and detection.
SOC|Security operations center: a team or function monitoring and responding to security events.
IOC|Indicator of compromise: an observation suggesting potential malicious activity; context matters.
False positive|A detection where the suspected condition is not actually present.
Segmentation|Separating networks or system areas and enforcing permitted communication between them.
Attack surface|All exposed ways someone could interact with or attempt to compromise a system.
Containment|Limiting an incident's spread or harm while preserving necessary evidence.
Eradication|Removing or correcting the cause of a security incident.
Forensics|Preserving and examining evidence to understand what happened.
Audit log|A recorded history of specified actions, access or changes.
Data classification|Labeling information based on sensitivity and handling requirements.
`],
['Storage, virtualization and recovery',`
Block storage|Storage exposed as numbered blocks, commonly used by filesystems and virtual disks.
File storage|Storage presented through named files and directories, sometimes shared over a network.
Object storage|Stores objects with names and metadata, usually accessed through an API.
RAID|Redundant array of independent disks: combines drives for availability or performance depending on level; not a backup.
RAID 0|Striping without redundancy; losing one member can destroy the array.
RAID 1|Mirrors data across drives to survive designated member failures.
RAID 5|Uses distributed parity to tolerate one drive failure, within the array's design.
RAID 6|Uses two parity calculations to tolerate two drive failures, within the array's design.
RAID 10|Combines mirrored pairs and striping; fault tolerance depends on failed-drive placement.
NAS|Network-attached storage: presents shared files over a network.
SAN|Storage area network: a network primarily providing storage access, often block storage.
iSCSI|Internet Small Computer Systems Interface: transports SCSI block-storage commands over IP.
Multipath|Uses multiple paths to storage for availability or throughput where supported.
Thin provisioning|Allocates backing storage as data is written; monitor actual capacity to avoid running out.
ZFS|A filesystem and storage management system with checksums, pools, datasets and snapshots.
Storage pool|A collection of storage devices or capacity managed together.
Dataset|A managed storage collection, for example a ZFS filesystem or volume.
Copy-on-write|Writes changed data to new locations rather than immediately overwriting old blocks.
Snapshot|A view of data at a point in time; dependence on original storage means it is not automatically an independent backup.
Backup|A recoverable copy kept separate enough to survive the intended failure scenario.
Full backup|Copies all data selected for the backup.
Incremental backup|Copies data changed since the relevant previous backup.
Differential backup|Copies changes since a specified full backup.
Immutable backup|A protected backup that cannot be changed or removed during a configured retention period under defined controls.
Offsite backup|A recovery copy stored at a separate location from the primary system.
Restore|Recovering data or configuration from a backup or another recovery source.
Recovery point objective|Target maximum acceptable data-loss age, expressed as a duration.|RPO
Recovery time objective|Target time to restore a service or function after disruption.|RTO
Disaster recovery|Plans and procedures for restoring critical services after major disruption.|DR
High availability|Designing a service to minimize downtime through redundancy and tested recovery mechanisms.|HA
Replication|Keeping another system or copy updated from a source; corruption or deletion can also replicate.
Synchronous replication|A write waits for specified remote confirmation before it is acknowledged, according to the protocol.
Asynchronous replication|The writer can acknowledge before another copy catches up; recently acknowledged changes may be lost on failure.
Replication lag|The amount of time or work the replica is behind its source.
Primary|The current authoritative writer or leader in a particular replicated system.
Standby|A node prepared to take over from an active node under defined conditions.
Failover|Moving service ownership to an alternative system when required.
Failback|Returning service ownership to the repaired or preferred system through a safe handoff.
Active-passive|One system serves the workload while another is prepared to take over.
Active-active|Multiple systems serve workload concurrently, with coordination appropriate to the application.
Split-brain|Two separated components incorrectly believe each is authoritative, risking conflicting writes.
Quorum|A defined minimum set of participants required to make an authorized cluster decision.
Fencing|Preventing a failed or untrusted node from using shared resources or accepting conflicting writes.
Hypervisor|Software that creates and runs virtual machines with isolated virtual hardware.
Virtual machine|A software-defined computer running an operating system and applications on physical hardware.|VM
Host|The physical or virtual system providing resources to guests or applications.
Guest|An operating system or machine running inside a virtualization host.
vCPU|Virtual CPU: a virtual processing resource scheduled onto physical compute capacity.
Memory ballooning|A virtualization technique that can reclaim or return guest RAM with a cooperating driver.
Virtual switch|A software-based network switch connecting virtual and sometimes physical network interfaces.
Proxmox VE|A virtualization platform managing KVM virtual machines and LXC system containers.
VMware ESXi|VMware hypervisor designed to run virtual machines directly on server hardware.
Hyper-V|Microsoft virtualization technology supporting virtual machines.
Live migration|Moving a running VM to another host, aiming for minimal interruption; prerequisites and brief pauses may apply.
Template|A prepared reusable base for creating systems with consistent settings.
Clone|A new copy of a VM or other object; linked clones may depend on their parent.
`],
['Cloud, containers and automation',`
Cloud computing|On-demand computing services delivered from managed infrastructure, typically over a network.
IaaS|Infrastructure as a service: rented compute, storage and networking with customer-managed workloads.
PaaS|Platform as a service: a managed runtime or platform for customer applications.
SaaS|Software as a service: an application delivered and operated by a provider.
Region|A geographic area of a cloud provider's infrastructure.
Availability zone|A provider-defined isolated failure domain within a region.
Resource group|An Azure logical container for managing related resources.
VNet|Azure Virtual Network: a logically isolated Azure network.
VPC|Virtual private cloud: a logically isolated network in cloud platforms such as AWS.
NSG|Network security group: Azure rules permitting or denying traffic to associated resources.
Security group|A virtual network traffic policy for cloud resources; exact behavior is provider-specific.
NACL|Network access control list: AWS subnet-level stateless traffic rules in VPC.
Private endpoint|A private IP interface providing access to a supported cloud service, with configuration and DNS requirements.
EC2|Amazon Elastic Compute Cloud: AWS virtual compute instances.
EBS|Elastic Block Store: AWS block storage for supported EC2 instances.
S3|Amazon Simple Storage Service: AWS object-storage service.
Azure Blob Storage|Microsoft Azure cloud object storage.
Key Vault|Azure service that manages secrets, keys and certificates under configured access controls.
IAM|Identity and access management: accounts, roles, authentication and permissions.|identity access management
CloudTrail|AWS service recording supported account and API activity under configured logging.
CloudWatch|AWS monitoring service including metrics, logs and alarms.
Azure Monitor|Microsoft Azure monitoring platform for metrics, logs and related analysis.
Quota|A service's configured limit on resource use, different from a budget.
Budget|A planned cost amount or alert threshold; it is not necessarily a hard spending limit.
Container|An isolated runtime for an application and its dependencies, usually sharing the host kernel for Linux containers.
Image|A packaged filesystem and settings used to create containers or deploy systems.
Image tag|A mutable name pointing to an image version unless immutability is enforced.
Digest|A content-derived image identifier used to pin the exact referenced content.
Registry|A service storing and distributing container images.
Docker|A platform and tools for building, distributing and running containers.
Docker Compose|A tool that defines and manages multi-container applications using a configuration file.
Volume|Persistent storage managed for a container or workload.
Bind mount|Maps a specific host path into a container, subject to permissions.
Port publishing|Maps a host network port to a container service; exposure depends on binding and network policy.
Rootless container|Runs containers without a root-privileged daemon or user where supported; not complete isolation.
Kubernetes|A system coordinating containerized workloads across a cluster.
Cluster|A group of systems managed together to provide a service.
Node|A participating machine or component in a cluster.
Pod|The smallest deployable Kubernetes workload unit, containing one or more closely related containers.
Control plane|Components responsible for desired-state management and cluster coordination.
Kubelet|The Kubernetes agent on a node that manages assigned pods with the runtime.
Deployment|A Kubernetes resource managing replicated, typically stateless pods and rollout.
ReplicaSet|A Kubernetes controller maintaining a specified number of matching pods.
StatefulSet|A Kubernetes controller for workloads needing stable identities or storage relationships.
DaemonSet|A Kubernetes controller scheduling a pod on each eligible node.
Job|A Kubernetes workload controller that runs tasks to completion.
CronJob|Schedules Kubernetes Jobs at specified times.
Namespace|A way of grouping and naming Kubernetes resources; not automatically a security boundary.
Readiness probe|A Kubernetes check used to determine whether a container should receive service traffic.
Liveness probe|A Kubernetes check that can trigger restart of an unhealthy container.
Ingress|Kubernetes rules for external HTTP/HTTPS traffic, requiring a compatible controller.
Persistent volume|A Kubernetes storage resource representing backed storage.|PV
Persistent volume claim|A Kubernetes request for storage with requested attributes.|PVC
Network policy|Kubernetes rules restricting supported pod traffic, requiring enforcement by the networking implementation.
Infrastructure as code|Defining infrastructure through versioned configuration rather than only manual changes.|IaC
Configuration management|Maintaining systems in an intended configuration using repeatable procedures or tools.
Ansible|An automation tool using inventory, modules and playbooks to manage systems.
Inventory|A list of systems or resources and associated variables, such as Ansible target hosts.
Playbook|An Ansible file describing automation tasks for selected hosts.
Role|A reusable Ansible organization of tasks, variables and supporting files; in access control, a permission grouping.
Terraform|An infrastructure-as-code tool that plans and manages infrastructure through providers.
Provider|A Terraform plugin that communicates with a particular platform or service API.
State|Terraform's record of managed resource bindings and attributes; it can contain sensitive information.
Plan|Terraform's proposed changes based on configuration and available state or provider information.
Module|A reusable grouping of Terraform configuration, or a reusable code component in other contexts.
Git|A distributed version control system for tracking file changes.
Commit|A recorded Git snapshot with associated history and metadata.
Branch|A movable name identifying a sequence of Git commits.
Merge|Combines changes from different histories.
Pull request|A platform workflow proposing changes for review and integration.
CI|Continuous integration: regularly integrates and automatically checks changes.
CD|Continuous delivery or deployment: automates preparation or delivery of tested releases.
Pipeline stage|A defined step in an automated build, test or deployment workflow.
Rollback|Returning to a safe known state where possible; destructive changes may need different recovery.
Drift|A difference between the intended configuration and the actual system state.
`],
['Databases, monitoring and support',`
Database|An organized collection of data managed for retrieval and updates.
DBMS|Database management system: software used to store, query and manage databases.
SQL|Structured Query Language: a language for querying and managing relational databases.
Table|A relational database collection of rows with defined columns.
Row|A single record in a database table.
Column|A named field describing a type of information in a table.
Primary key|A key uniquely identifying a row under database constraints.
Foreign key|A constraint referencing an eligible key in another or the same table.
Index|A structure that can speed up data retrieval but consumes resources and affects writes.
Query|A request to retrieve or modify database data.
JOIN|Combines rows from related data sources according to a condition.
NULL|A marker for missing or unknown SQL information; not the same as zero or an empty string.
Transaction|A group of database operations treated as a unit under database transaction guarantees.
Atomicity|A transaction property meaning its changes succeed as a whole or are undone.
Isolation|Controls how concurrently running transactions can observe each other's changes.
Database lock|A mechanism controlling concurrent access to data or other resources.
Connection pool|A reusable collection of connections that helps avoid repeatedly opening new ones.
Parameterized query|Separates SQL instructions from value parameters to avoid treating input as SQL code.
WAL|Write-ahead log: records changes before required data-file writes for recovery; used by PostgreSQL and other systems.
VACUUM|PostgreSQL maintenance that reclaims or makes reusable space from old row versions and performs related work; normal VACUUM does not necessarily shrink the file.
Point-in-time recovery|Restoring a database to a chosen recoverable point using a backup and required logs.|PITR
Monitoring|Collecting and checking system information to detect changes or problems.
Observability|Understanding system behavior from signals such as metrics, logs and traces.
Metric|A numerical measurement of a system over time.
Counter|A cumulative metric that normally increases and may reset, for example after restart.
Gauge|A metric that can rise or fall, such as current active connections.
Histogram|A metric describing a distribution of measured values, such as request duration.
Percentile|A threshold at or below which a stated proportion of observations falls.
p95|95th percentile: approximately 95% of measured observations are at or below that value.
Rate|A change per unit of time, such as requests per second.
Log|Recorded events that provide evidence about system behavior.
Trace|A sequence of recorded operations associated with a request across instrumented services.
Span|A single timed operation within a distributed trace.
Correlation ID|An identifier used to relate events belonging to the same request or activity.
Prometheus|A monitoring system that collects time-series metrics and supports queries and alert rules.
PromQL|Prometheus Query Language: queries time-series measurements.
Grafana|A visualization and monitoring interface for data from configured sources.
Alert|A notification that a configured condition has been met.
Alertmanager|Prometheus ecosystem component that manages alert grouping, routing and notifications.
Alert fatigue|Reduced attention when excessive or low-value notifications overwhelm responders.
SLI|Service level indicator: a measured signal of service behavior, such as successful requests.
SLO|Service level objective: a target for a defined SLI over a stated time window.
SLA|Service level agreement: an agreed commitment about service behavior and relevant terms.
Error budget|The allowed shortfall from a service objective over its defined window.
Availability|How often an agreed service is usable according to a specific measurement.
Uptime|Time a system reports running; not necessarily proof the service is usable.
Capacity planning|Estimating future resource needs and planning changes before capacity becomes insufficient.
ITSM|IT service management: practices for delivering and supporting useful IT services.
ITIL|A framework of guidance for IT service management practices.
ServiceNow|A platform often used for configurable service management, records and workflows.
Help desk|A team or support channel helping users resolve problems and fulfill requests.
Ticket|A recorded request, interruption or work item with tracking details.
Incident|An unplanned interruption or reduction in service quality.
Service request|A request for an agreed service action, such as new equipment or access.
Problem|The cause or possible cause of one or more incidents.
Known error|A problem that has been analyzed but not resolved according to ITIL terminology.
Workaround|A temporary way to reduce impact when the permanent solution is not yet available.
Impact|How many people, operations or services are affected and how seriously.
Urgency|How quickly action is needed to avoid unacceptable consequences.
Priority|An order of attention based on agreed policy, often combining impact and urgency.
Severity|A classification of how serious an event is under a defined policy.
Escalation|Routing work to an appropriate team or authority with evidence and context.
Change enablement|Managing the risk, authorization and coordination of service changes.
Change record|A documented proposal and history of an approved or proposed change.
Maintenance window|A scheduled period in which approved work can occur.
CAB|Change advisory board: a group sometimes used to advise on changes; approval arrangements vary.
Configuration item|A component managed to deliver an IT service, such as a system, software or service relationship.|CI
CMDB|Configuration management database: records configuration items and relationships.
Runbook|A repeatable procedure with prerequisites, steps, expected results and recovery or abort guidance.
Playbook (incident)|A planned sequence of actions and decisions for handling a type of incident.
Knowledge base|A maintained collection of documentation, solutions and explanations.
Root cause|An underlying contributing cause supported by investigation; incidents can have multiple causes.
Postincident review|A review of what happened, contributing factors, response and improvements, not merely blame.
Acceptance criteria|Measurable conditions used to determine whether a change, task or project succeeds.
Evidence|Recorded observations that support a claim; a guess is not evidence.
Handover|Transfer of service information, current state, responsibility and next steps to another operator.
Verification|Checking that an expected result actually occurred.
`]
];
const REFERENCE_TERMS=REFERENCE_GROUPS.flatMap(([group,body])=>body.trim().split('\n').map(line=>{const [term,definition,aliases='']=line.split('|');return {term,definition,aliases,group}}));
// Additional topic summaries are linked to existing specialist lessons, and are distinguished from plain-language terms.
const REFERENCE_SHEETS=[
['🔎 Everyday helpdesk evidence',[
['hostname','Windows/Linux: identifies the current device, not its owner.','command'],
['whoami','Windows/Linux: shows the current identity. Never request the user’s password.','command'],
['uptime','Linux: uptime and load; does not prove user-facing health.','command'],
['Get-WinEvent -LogName System -MaxEvents 20','PowerShell: read recent System events; permissions may be required.','command'],
['Test-NetConnection example.com -Port 443','Windows PowerShell: check TCP reachability; success does not prove application login.','command'],
['Scope → evidence → verify','Identify one user or many, record exact time and error, verify the user’s task after an approved fix.','note']]],
['🔑 Entra and Microsoft 365 troubleshooting',[
['Get-MgAuditLogSignIn -Top 5','Graph PowerShell: recent sign-ins; requires authorized session and permission. Filter to relevant event.','command'],
['dsregcmd /status','Windows: examine join and sign-in details; not proof of device compliance.','command'],
['Get-MgDeviceManagementManagedDevice -Top 5','Graph PowerShell: read managed-device records with authorized permission.','command'],
['Get-EXOMailbox -ResultSize 5','Exchange Online PowerShell: read a small mailbox sample after authorized connection.','command'],
['Get-MessageTraceV2 -RecipientAddress learner@example.test','Exchange Online V3 PowerShell: fictional address; replace only with authorized target. Review message events, not whether someone read it.','command'],
['Report-only → pilot → verify','Inspect sign-in impact, preserve emergency access, test allowed and denied cases before enforcing an approved policy.','note']]],
['🧩 Ansible and Terraform safe previews',[
['ansible-inventory -i inventory.yml --graph','Ansible: inspect grouping from an authorized lab inventory.','command'],
['ansible-playbook -i inventory.yml site.yml --syntax-check','Ansible: check playbook syntax; does not validate all runtime behavior.','command'],
['ansible-playbook -i inventory.yml site.yml --check --diff','Ansible: supported tasks preview changes; diff may reveal secrets, not proof of zero side effects. Lab only.','command'],
['terraform version','Terraform: identify installed version.','command'],
['terraform validate','Terraform: check initialized configuration for validity; not remote behavior.','command'],
['terraform plan','Terraform: review proposed changes against an authorized test environment; may access provider APIs.','command'],
['terraform state list','Terraform: list recorded resource addresses; use only approved state access.','command']]],
['🖥️ Virtual machine and hypervisor checks',[
['qm list','Proxmox host shell: list QEMU virtual machines with authorized permissions.','command'],
['pvesm status','Proxmox host shell: show configured storage status; not a restore test.','command'],
['esxcli system version get','VMware ESXi shell: inspect version in an authorized environment.','command'],
['Get-VM','Hyper-V PowerShell module: inspect VM inventory on permitted host.','command'],
['Get-VMSwitch','Hyper-V PowerShell module: list configured virtual switches.','command'],
['Snapshot ≠ backup','Maintain independent recovery copies, test restore and verify application data.','note']]],
['🌐 Private access and tunnels',[
['tailscale status','Tailscale CLI: inspect known peers and status. Does not prove every resource is accessible.','command'],
['tailscale netcheck','Tailscale CLI: diagnose network connectivity characteristics; creates diagnostic traffic.','command'],
['tailscale ping lab-node','Tailscale CLI: replace sample node with an authorized peer; tests Tailscale reachability.','command'],
['cloudflared --version','Cloudflare connector: show installed version.','command'],
['cloudflared tunnel list','Cloudflare connector: list tunnels when permitted by account credentials.','command'],
['Verify protected access','Test authorized access, rejected unauthorized access and origin isolation from relevant networks.','note']]],
['💾 High availability and recovery checks',[
['restic snapshots','Restic: lists available repository recovery points with configured access; not proof of restore.','command'],
['pg_isready','PostgreSQL: tests server connection status, not query correctness or replication lag.','command'],
['sha256sum restored.txt','Linux: compare a disposable recovery file against an independently trusted checksum.','command'],
['RPO / RTO','Define acceptable data age and restore duration separately; record actual results in a recovery exercise.','note'],
['One writer first','Before failover or failback, establish authoritative data and prevent conflicting writes; preserve newer data.','note'],
['Restore → validate → reopen','Test a protected backup in isolation, verify application/data integrity and reopen only after approval.','note']]],
['📊 Linux service monitoring and logs',[
['systemctl --failed','Linux systemd: show failed units; a successful unit does not guarantee service quality.','command'],
['journalctl -u nginx --since today','Linux systemd: inspect service events where nginx exists and access is allowed.','command'],
['free -h','Linux: review memory and available RAM; avoid assuming cached memory is wasted.','command'],
['df -h','Linux: filesystem usage; compare inode use and growth rate too.','command'],
['ss -lnt','Linux: listening TCP sockets; remote access still depends on routing and filters.','command'],
['curl -I http://localhost:8080','Check local HTTP response headers from an authorized service; HEAD may be unsupported.','command']]],
['📈 Prometheus and incident signals',[
['rate(http_requests_total[5m])','PromQL: estimate per-second counter change over 5 minutes; metric name is an example.','note'],
['sum(rate(http_requests_total[5m]))','PromQL: calculate per-series rates before aggregating to handle resets properly.','note'],
['histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))','PromQL: estimate p95 for example classic histogram; bucket quality matters.','note'],
['SLI / SLO','Define valid requests, success criteria and window before selecting a target.','note'],
['Metric → log → trace','Correlate time, scope and request IDs; distinguish observed evidence from hypothesis.','note'],
['Actionable alert','Page for user-visible impact with owner, duration and runbook; group related notifications.','note']]],
['🎫 ITIL and ServiceNow ticket workflow',[
['Incident','Restore interrupted service; record affected service, symptoms, scope, time and owner.','note'],
['Request','Follow the approved catalogue and fulfillment workflow.','note'],
['Problem','Investigate contributing causes and connect related incidents; document workaround and permanent change.','note'],
['Impact + urgency','Use the organization’s priority matrix, not personal guesswork.','note'],
['Internal vs public notes','Check configured audience before writing evidence or customer updates. Never put secrets into tickets.','note'],
['Resolution evidence','Describe what changed, how it was verified, remaining limitations and next review.','note']]],
['🛡️ Least privilege and hardening review',[
['id','Linux: identify current user and groups. Does not enumerate every privilege source.','command'],
['getent group sudo','Linux: inspect sudo group via configured name service; other sudo policy may apply.','command'],
['sudo -l','Linux: list authorized sudo actions for current user; may require credentials.','command'],
['Get-MpComputerStatus','Windows PowerShell: inspect Microsoft Defender status where supported.','command'],
['Get-NetFirewallProfile','Windows PowerShell: read profile-level firewall settings; individual rules also matter.','command'],
['Allow and deny tests','Validate the permitted path and rejected path from appropriate sources; preserve recovery access.','note']]],
['📝 Operational runbooks and change records',[
['git diff --stat','Git: review which tracked files have changes relative to the comparison; not a security review.','command'],
['git diff --check','Git: check unstaged patch for whitespace problems and conflict markers.','command'],
['sha256sum runbook.md','Linux: fingerprint a reviewed local document; not proof of quality.','command'],
['Runbook essentials','Scope, owner, prerequisites, safe steps, expected output, abort, rollback and verification.','note'],
['Change record','Purpose, impact, risk, authority, test evidence, window, communication, success and backout.','note'],
['Handover','Record service owners, dependencies, desired versus observed configuration, recovery targets and review date.','note']]],
['🧪 Containers and database checks',[
['docker compose ps','Docker Compose: inspect services in the current authorized project.','command'],
['docker stats --no-stream','Docker: sample runtime resource use; elevated Docker access is highly privileged.','command'],
['kubectl get pods -A','Kubernetes: list pods allowed by your current context and permissions. Verify context first.','command'],
['kubectl config current-context','Kubernetes: identify which cluster/context commands would target.','command'],
['kubectl rollout status deployment/lab-app','Kubernetes: inspect rollout for an authorized deployment; sample name.','command'],
['SELECT 1;','SQL: basic query execution; not proof of data integrity or real workloads.','note'],
['pg_isready','PostgreSQL: check server connection status with configured connection settings.','command']]]
];
