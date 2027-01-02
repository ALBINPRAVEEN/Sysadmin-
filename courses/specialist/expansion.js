'use strict';
// Focused evidence-reading lessons. Each item is authored as a distinct decision,
// not a fabricated shell transcript. Source links are recommended official reading.
const EXPANSION_GROUPS=[];
function modulePack(name,track,level,prereq,source,rows){
 const topics=rows.trim().split('\n').filter(Boolean).map(line=>line.split('|').map(s=>s.trim()));
 EXPANSION_GROUPS.push({name,track,level,prereq,source,topics});
}

// Real read-only lab command for every evidence card / practice drill.
// Output shows the evidence/inputs only — never the answer.
const TOOL_TEACH={
 stat:'stat shows a file\u2019s details — size, owner and times — without opening the file.',
 ls:'ls lists files. -l shows details, -a also shows hidden files (names starting with a dot).',
 find:'find searches folders for files that match, for example by name.',
 grep:'grep searches inside files and prints only the lines that match.',
 systemctl:'systemctl checks and controls Linux services. status shows whether one is running.',
 journalctl:'journalctl reads the Linux system log. -u picks one service, -n limits the lines.',
 ip:'ip shows Linux network settings: addresses (ip addr), routes (ip route), neighbours (ip neigh).',
 ss:'ss lists network sockets — which ports this machine is listening on.',
 ping:'ping sends small test packets and reports replies and round-trip time.',
 dig:'dig asks DNS directly and shows the answer and its TTL (cache lifetime).',
 nslookup:'nslookup asks DNS what address a name resolves to.',
 curl:'curl fetches a web address from the terminal and shows the response.',
 openssl:'openssl inspects TLS certificates: who issued them and when they expire.',
 docker:'docker lists and inspects containers on this machine.',
 kubectl:'kubectl inspects a Kubernetes cluster: pods, services and deployments.',
 terraform:'terraform previews infrastructure changes before anything is applied.',
 ansible:'ansible checks or configures many machines the same way, over SSH.',
 git:'git shows the state and history of a version-controlled project.',
 show:'show commands on a switch/router display current state without changing anything.',
 'get-service':'Get-Service lists Windows services and whether each is running.',
 'get-winevent':'Get-WinEvent reads a Windows event log. Logon events (4624/4625) live in the Security log.',
 'get-aduser':'Get-ADUser looks up a domain user. MemberOf only appears with -Properties MemberOf.',
 'get-ciminstance':'Get-CimInstance asks Windows about hardware and system details.',
 'get-computerinfo':'Get-ComputerInfo shows this PC\u2019s model, Windows version and hardware summary.',
 'get-mguser':'Get-MgUser lists Microsoft 365 / Entra ID users from PowerShell.',
 'get-windowsfeature':'Get-WindowsFeature lists Windows Server roles and which are installed.',
 restic:'restic lists backup snapshots so you can see what recovery points exist.',
 virsh:'virsh lists virtual machines on a Linux hypervisor.',
 lsblk:'lsblk lists disks and partitions and where each is mounted.',
 psql:'psql runs SQL against a PostgreSQL database.',
 python3:'python3 runs a small Python command. print() shows the result.',
 az:'az is the Azure command line. list/show commands only read information.',
 aws:'aws is the AWS command line. describe/list commands only read information.',
 gcloud:'gcloud is the Google Cloud command line. list/describe commands only read information.',
 select:'SELECT reads rows from a database table without changing anything.',
 cat:'cat prints a file. /proc/mdstat shows RAID array state.',
 free:'free shows memory and swap use.',
 df:'df shows filesystem space. -h is human-readable, -i shows inodes.',
 umask:'umask shows the mask that removes permissions from new files and folders.',
 getfacl:'getfacl shows the access control list (extra per-user/group permissions) of a file.',
 crontab:'crontab -l lists your scheduled jobs. It changes nothing.',
 lvs:'lvs lists LVM logical volumes and how full thin pools are.',
 tshark:'tshark captures packets in the terminal, like Wireshark without the window.',
 ssh:'ssh opens an encrypted session to another machine (TCP 22).',
 'get-smbshareaccess':'Get-SmbShareAccess shows who may use a Windows network share, and at what level.'
};
const LAB_KEYWORDS=[
 [/local account/i,'powershell','Get-LocalUser | Select-Object Name,Enabled,LastLogon'],
 [/local group/i,'powershell','Get-LocalGroup | Select-Object Name,Description'],
 [/printer|print spooler/i,'powershell','Get-Printer | Select-Object Name,DriverName,PortName'],
 [/bitlocker|encryption/i,'powershell','Get-BitLockerVolume | Select-Object MountPoint,ProtectionStatus'],
 [/windows update|patch/i,'powershell','Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5'],
 [/dhcp/i,'powershell','Get-DhcpServerv4Scope'],
 [/dns/i,'powershell','Resolve-DnsName app.example.test'],
 [/\bsmb\b|\bshare\b/i,'powershell','Get-SmbShareAccess -Name Data'],
 [/entra|conditional access|mfa/i,'powershell','Get-MgUser -Top 5 | Select-Object DisplayName,UserPrincipalName'],
 [/intune|compliance|autopilot/i,'powershell','Get-MgDeviceManagementManagedDevice -Top 5'],
 [/group policy|gpo/i,'powershell','gpresult /r'],
 [/\bcpu\b|\bcores?\b|\bthreads?\b/i,'powershell','Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors'],
 [/\bram\b|memory pressure|physical memory/i,'powershell','Get-CimInstance Win32_PhysicalMemory | Select-Object Capacity,Speed'],
 [/smart|ssd|hdd|disk health/i,'powershell','Get-PhysicalDisk | Select-Object FriendlyName,HealthStatus,Size'],
 [/driver|device manager/i,'powershell','Get-PnpDevice -PresentOnly | Select-Object Status,Class,FriendlyName'],
 [/vlan/i,'cisco','show vlan brief'],[/trunk/i,'cisco','show interfaces trunk'],
 [/spanning|stp/i,'cisco','show spanning-tree'],[/mac address/i,'cisco','show mac address-table'],
 [/ospf/i,'cisco','show ip ospf neighbor'],[/bgp/i,'cisco','show ip bgp summary'],
 [/route|routing/i,'cisco','show ip route'],
 [/wireshark|packet capture|tshark/i,'bash','tshark -i eth0 -c 5'],
 [/kubernetes|pod|deployment/i,'bash','kubectl get pods -n lab'],
 [/container|docker|image/i,'bash','docker ps'],
 [/^aws/i,'bash','aws ec2 describe-instances --max-results 5'],
 [/^google cloud|^gcp/i,'bash','gcloud compute instances list'],
 [/azure/i,'bash','az vm list -o table'],
 [/ansible/i,'bash','ansible all -m ping'],
 [/terraform/i,'bash','terraform plan'],
 [/git|commit|branch/i,'bash','git status'],
 [/python/i,'bash','python3 --version'],
 [/\bsql\b|relational|postgres|mysql|transaction isolation/i,'sql','SELECT id, name FROM devices;'],
 [/prometheus|metric|alert/i,'bash','curl -s "http://localhost:9090/api/v1/query?query=up"'],
 [/mailbox|exchange|teams|sharepoint|onedrive|microsoft 365/i,'powershell','Get-MgUser -Top 5'],
 [/active directory|domain user|group membership/i,'powershell','Get-ADUser -Identity learner -Properties MemberOf'],
 [/certificate|tls|pki/i,'bash','openssl s_client -connect app.example.test:443 -servername app.example.test'],
 [/backup|restore|snapshot/i,'bash','restic snapshots --latest 5'],
 [/virtual machine|hypervisor|vm\b/i,'bash','virsh list --all'],
 [/storage|raid|volume|disk/i,'bash','lsblk -f'],
 [/firewall/i,'bash','sudo nft list ruleset'],
 [/ssh/i,'bash','ssh learner@lab01.example.test'],
 [/log|event|detection|siem/i,'powershell','Get-WinEvent -LogName Security -MaxEvents 5']
];
const LAB_MODULE_FALLBACK={
 'Computer hardware and desktop diagnostics':['powershell','Get-ComputerInfo | Select-Object CsModel,WindowsProductName,OsVersion'],
 'Enterprise switching and wireless':['cisco','show interfaces status'],
 'Enterprise routing and IP design':['cisco','show ip route'],
 'Network services and packet analysis':['bash','ss -tuln'],
 'Containers and Kubernetes operations':['bash','kubectl get pods -n lab'],
 'Azure AWS and Google Cloud operations':['bash','az vm list -o table'],
 'Automation and infrastructure as code':['bash','git status'],
 'Databases observability and operational practice':['sql','SELECT id, name FROM devices;'],
 'Identity and defensive security engineering':['powershell','Get-WinEvent -LogName Security -MaxEvents 5'],
 'Security operations and governance':['powershell','Get-WinEvent -LogName Security -MaxEvents 5'],
 'Storage and virtualization administration':['bash','lsblk -f'],
 'Backup recovery and high availability':['bash','restic snapshots --latest 5'],
 'Microsoft 365 and collaboration administration':['powershell','Get-MgUser -Top 5'],
 'Active Directory identity administration':['powershell','Get-ADUser -Identity learner -Properties MemberOf'],
 'Windows Server and AD infrastructure':['powershell','Get-WindowsFeature | Where-Object Installed'],
 'Windows desktop and support':['powershell','Get-ComputerInfo | Select-Object CsModel,WindowsProductName,OsVersion']
};
function extractLabCommand(text){
 const m=String(text).match(/\b(stat|ls|find|grep|head|tail|sort|uniq|ps|jobs|systemctl|journalctl|ip|ss|nmcli|ssh-add|nft|curl|dig|nslookup|ping|traceroute|docker|kubectl|terraform|ansible(?:-inventory|-playbook)?|git|python3|openssl|df|du|free|lsblk|crontab|timedatectl|resolvectl|ufw|Get-[A-Za-z]+|Test-[A-Za-z]+|show)\b([^\|.;]*?)(?=\s+(?:shows|lists|returns|reports|displays|is|are|has|piped)\b|[.;]|$)/);
 if(!m)return null;
 const cmd=(m[1]+(m[2]||'')).trim().replace(/\s+(the|a|an)$/,'');
 return cmd.length>2?cmd:null;
}
function realLabFor({title,principle,evidence,track,module}){
 let shell=null,command=extractLabCommand(evidence)||extractLabCommand(title);
 if(command)shell=/^Get-|^Test-/.test(command)?'powershell':/^show /.test(command)?'cisco':'bash';
 if(!command){const hit=LAB_KEYWORDS.find(([re])=>re.test(title))||LAB_KEYWORDS.find(([re])=>re.test(principle));
  if(hit)[,shell,command]=hit;}
 if(!command){[shell,command]=LAB_MODULE_FALLBACK[module]||
  (track==='windows'||track==='foundations'?['powershell','Get-Service']:['bash','systemctl status app.service']);}
 const tool=command.split(' ')[0].toLowerCase();
 return {shell,command,
  teach:TOOL_TEACH[tool]||'This command reads information only — it changes nothing. Run it and read every line of the output.',
  output:'Simulated output (fictional lab machine):\n'+evidence+'\n\nFind the value the lesson asks about in the output above. Then answer the quick check.'};
}
