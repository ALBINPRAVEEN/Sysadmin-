'use strict';
// Applied practice lessons. Each series contains 20 independent input scenarios.
// Calculations are fictional and deterministic, never executed against a live system.
const PRACTICE_SERIES=[];
const PRACTICE_GROUPS=[];
const ipv4n=s=>s.split('.').reduce((n,x)=>n*256+Number(x),0);
const ipv4s=n=>[24,16,8,0].map(b=>Math.floor(n/2**b)%256).join('.');
const ipbase=(s,p)=>Math.floor(ipv4n(s)/2**(32-p))*2**(32-p);
const fmt=n=>Number.isInteger(n)?String(n):String(Number(n.toFixed(4)));
const unit=(n,u)=>fmt(n)+' '+u;
const perm=n=>[4,2,1].map((b,i)=>n&b?'rwx'[i]:'-').join('');
const mode=s=>String(s).padStart(3,'0');
const num=(p)=>parseInt(p,8);
const hms=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const R=(label,evidence,question,answer,choices,worked,args)=>({label,evidence,question,answer:String(answer),choices:choices.map(String),worked,args});
function series(key,module,track,level,prereq,source,title,rule,generate){
 const cases=Array.from({length:20},(_,i)=>generate(i));
 PRACTICE_SERIES.push({key,module,track,level,prereq,source,title,rule,cases});
 if(!PRACTICE_GROUPS.some(g=>g.name===module))PRACTICE_GROUPS.push({name:module,track});
}
const CIDR='https://www.rfc-editor.org/info/rfc4632/';
const TCP='https://www.rfc-editor.org/rfc/rfc9293';
const DNS='https://www.rfc-editor.org/rfc/rfc1035';
const IPV6='https://www.rfc-editor.org/info/rfc4291/';
const LINUX='https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html';
const MODE='https://www.gnu.org/software/coreutils/manual/html_node/Numeric-Modes.html';
const AWS='https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html';
const AZURE='https://learn.microsoft.com/azure/networking/design-guide/ip-planning';
const K8='https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/';
const KROLL='https://kubernetes.io/docs/concepts/workloads/controllers/deployment/';
const RAID='https://pve.proxmox.com/pve-docs/pve-admin-guide.html';
const DR='https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final';
const SRE='https://sre.google/workbook/implementing-slos/';
const PROM='https://prometheus.io/docs/concepts/metric_types/';
const PG='https://www.postgresql.org/docs/current/functions-aggregate.html';
const PY='https://docs.python.org/3/library/stdtypes.html';
const MOD_NET='Practice: IPv4 and routing';
const MOD_PROTO='Practice: network protocols';
const MOD_LINUX='Practice: Linux permissions and administration';
const MOD_STORAGE='Practice: storage and virtualization';
const MOD_CLOUD='Practice: cloud and container sizing';
const MOD_RECOVERY='Practice: backup and recovery';
const MOD_METRICS='Practice: observability and reliability';
const MOD_SQL='Practice: SQL data analysis';
const MOD_AUTO='Practice: automation logic';
const MOD_SEC='Practice: security and access controls';

series('ipv4-hosts',MOD_NET,'networking','Beginner',7,CIDR,'IPv4 usable host capacity','For conventional IPv4 subnets /30 or larger (prefix length at most 30), reserve network and broadcast addresses; /31 and /32 have special rules.',i=>{
 const p=11+i,all=2**(32-p),a=all-2;
 return R('/'+p+' network','Conventional IPv4 LAN: /'+p,'How many usable host addresses are available?',a,[all,all-1,Math.floor(all/2)],'2^(32−'+p+') − 2 = '+all+' − 2 = '+a+'.',{p});
});
series('ipv4-network',MOD_NET,'networking','Intermediate',7,CIDR,'Find IPv4 network address','The network address is the address with all host bits cleared, using the given prefix.',i=>{
 const p=17+i%14,ip='10.'+(20+i)+'.'+(11+i*7)+'.'+(3+i*9),n=ipbase(ip,p),a=ipv4s(n);
 return R(ip+'/'+p,ip+'/'+p+' on an interface','What is its network address?',a,[ipv4s(n+2**(32-p)-1),ipv4s(n+1),ipv4s(n+2**(32-p))],'Clear the '+(32-p)+' host bits to get '+a+'.',{ip,p});
});
series('ipv4-broadcast',MOD_NET,'networking','Intermediate',7,CIDR,'Find IPv4 broadcast address','A conventional IPv4 subnet broadcast address has every host bit set.',i=>{
 const p=18+i%13,ip='172.'+(16+i%16)+'.'+(21+i*5)+'.'+(7+i*11),n=ipbase(ip,p),end=n+2**(32-p)-1,a=ipv4s(end);
 return R(ip+'/'+p,ip+'/'+p+' on a conventional LAN','Which is the directed broadcast address?',a,[ipv4s(n),ipv4s(end-1),ipv4s(end+1)],'Network '+ipv4s(n)+' plus '+(2**(32-p)-1)+' = '+a+'.',{ip,p});
});
series('ipv4-host-range',MOD_NET,'networking','Intermediate',7,CIDR,'Find last assignable IPv4 host','For conventional subnet sizes with at least four addresses, last host = broadcast − 1.',i=>{
 const p=19+i%12,ip='192.168.'+(5+i*11)+'.'+(15+i*7),base=ipbase(ip,p),end=base+2**(32-p)-1,a=ipv4s(end-1);
 return R(ip+'/'+p,ip+'/'+p+'; no additional reservations','What is the last ordinary usable host?',a,[ipv4s(end),ipv4s(base),ipv4s(end+1)],'Broadcast '+ipv4s(end)+' is reserved; the preceding address is '+a+'.',{ip,p});
});
series('prefix-fit',MOD_NET,'networking','Intermediate',7,CIDR,'Select a subnet for required hosts','Choose the longest conventional prefix whose address count minus two meets demand.',i=>{
 const demand=3+i*i+3*i,p=32-Math.ceil(Math.log2(demand+2)),a='/'+p;
 return R(demand+' hosts','A new conventional IPv4 subnet must fit '+demand+' hosts.','What is the smallest suitable subnet by address count?',a,['/'+(p-1),'/'+(p+1),'/'+(p-2)],'Required total is '+(demand+2)+'. The next power of two is '+2**(32-p)+', giving /'+p+'.',{demand});
});
series('equal-subnets',MOD_NET,'networking','Intermediate',7,CIDR,'Count equal-sized subnets','Splitting a parent /p into /q, where q is greater, creates 2^(q−p) subnets.',i=>{
 const p=12+i%9,q=p+1+Math.floor(i/2),a=2**(q-p);
 return R('/'+p+' into /'+q,'One aligned /'+p+' IPv4 block split into /'+q+' networks.','How many equal subnets fit?',a,[a-1,a*2,a/2],'Borrow '+(q-p)+((q-p)===1?' bit':' bits')+'; 2^'+(q-p)+' = '+a+'.',{p,q});
});
series('longest-prefix',MOD_NET,'networking','Advanced',16,CIDR,'Select longest matching route','Among installed matching prefixes, longest prefix wins; route preference is not compared across different prefix lengths.',i=>{
 const oct=30+i,ip='10.'+oct+'.'+(i+10)+'.'+(i+20),routes=['0.0.0.0/0','10.0.0.0/8','10.'+oct+'.0.0/16','10.'+oct+'.'+(i+10)+'.0/24','10.'+(oct+1)+'.0.0/16'];
 const a=routes[3];
 return R(ip,'Destination '+ip+'; installed routes: '+routes.join(', ')+'.','Which route is the most specific match?',a,[routes[0],routes[2],routes[4]],'The matching /24 has the greatest prefix length. The neighboring /16 does not match.',{ip,routes});
});
series('route-summary',MOD_NET,'networking','Advanced',16,CIDR,'Summarize contiguous routes','Equal-sized, contiguous, correctly aligned prefixes can be summarized into a larger CIDR block.',i=>{
 const count=2**(1+i%4),start=count*Math.floor((i*9)%256/count),oct=10+i,base='10.'+oct+'.'+start+'.0',p=24-Math.log2(count),a=base+'/'+p;
 return R(count+' /24s at '+base,'Contiguous /24 routes start at '+base+'; count '+count+'; all covered addresses reachable.','What is the exact single aggregate?',a,[base+'/24',base+'/'+(p-1),base+'/'+(p+1)],'Combine '+Math.log2(count)+' adjacent prefix '+(Math.log2(count)===1?'bit':'bits')+': /24 − '+Math.log2(count)+' = /'+p+'.',{base,count});
});
series('ipv6-subnets',MOD_PROTO,'networking','Intermediate',8,IPV6,'Count IPv6 /64 networks','A parent /p IPv6 prefix contains 2^(64−p) aligned /64 subnets when p ≤ 64.',i=>{
 const p=45+i,a=2**(64-p);
 return R('/'+p+' allocation','IPv6 delegated parent /'+p+'; allocate /64 LANs.','How many distinct /64 LAN prefixes fit?',a,[a*2,a/2,a+1],'2^(64−'+p+') = '+a+' /64 subnets.',{p});
});
series('tcp-ack',MOD_PROTO,'networking','Intermediate',13,TCP,'Calculate TCP cumulative ACK','A TCP ACK number identifies the next sequence number expected. Data bytes, SYN and FIN consume sequence space; pure ACK does not.',i=>{
 const seq=1000+i*103,payload=200+i*37,a=seq+payload;
 return R('seq '+seq+', '+payload+' bytes','In-order TCP data begins at SEQ '+seq+'; '+payload+' payload bytes; no SYN/FIN; no wrap.','What ACK number acknowledges these bytes?',a,[a-1,a+1,seq],'After receiving '+payload+' data bytes, next expected sequence = '+seq+' + '+payload+' = '+a+'.',{seq,payload});
});
series('tcp-wrap',MOD_PROTO,'networking','Advanced',13,TCP,'TCP sequence-number wraparound','TCP sequences use 32-bit unsigned arithmetic modulo 2^32.',i=>{
 const seq=4294967296-(80+i*11),payload=200+i*19,a=(seq+payload)%4294967296;
 return R('SEQ '+seq+', '+payload+' bytes','An established TCP segment starts at '+seq+', carries '+payload+' in-order bytes and has no SYN/FIN.','What is the next expected ACK after wrap?',a,[a-1,a+1,seq+payload],'('+seq+' + '+payload+') modulo 4294967296 = '+a+'.',{seq,payload});
});
series('dns-ttl',MOD_PROTO,'networking','Intermediate',10,DNS,'Compute remaining DNS cache TTL','For a normal fresh cached RR, remaining TTL decreases with elapsed seconds; stale-serving policies are excluded.',i=>{
 const ttl=300+i*60,elapsed=25+i*13,a=ttl-elapsed;
 return R(ttl+' s TTL after '+elapsed+' s','Cached positive DNS record: original TTL '+ttl+' seconds, elapsed '+elapsed+' seconds; no refresh or stale serving.','What TTL remains?',unit(a,'s'),[unit(ttl,'s'),unit(elapsed,'s'),unit(ttl+elapsed,'s')],ttl+' − '+elapsed+' = '+a+' seconds.',{ttl,elapsed});
});
series('wire-speed',MOD_PROTO,'networking','Beginner',4,'https://www.rfc-editor.org/rfc/rfc6349','Estimate ideal transfer time','For decimal MB and Mbps, ideal seconds = MB × 8 / Mbps. Real transfers include overhead and delays.',i=>{
 const rate=[10,20,50,100,200][i%5],size=rate*(i+2)*5,a=size*8/rate;
 return R(size+' MB at '+rate+' Mbps','Decimal payload '+size+' MB; effective constant payload rate '+rate+' Mbps, overhead excluded.','Ideal transfer duration?',unit(a,'s'),[unit(size/rate,'s'),unit(a*8,'s'),unit(a+1,'s')],size+' MB × 8 = '+size*8+' Mb; divide by '+rate+' = '+a+' s.',{rate,size});
});
series('packet-loss',MOD_PROTO,'networking','Beginner',52,'https://www.rfc-editor.org/rfc/rfc7680','Measure packet loss percentage','Loss ratio is missing packets divided by sent packets over a defined measurement window.',i=>{
 const sent=1000*(i+1),lost=(i+1)*(i+2),a=100*lost/sent;
 return R(lost+' lost of '+sent,'Sent '+sent+' probes; '+lost+' not received by cutoff.','What percentage was lost?',unit(a,'%'),[unit(100-a,'%'),unit(a*10,'%'),unit(a+1,'%')],lost+' ÷ '+sent+' × 100 = '+fmt(a)+'%.',{sent,lost});
});
series('mode-decode',MOD_LINUX,'linux','Beginner',27,MODE,'Decode octal permission bits','Each owner/group/other octal digit combines read=4, write=2, execute=1; only ordinary mode bits are considered.',i=>{
 const digits=[4+i%4,Math.floor(i/4),(i*5+1)%8],m=digits.join(''),a=digits.map(perm).join('');
 return R('chmod '+m,'Regular file mode '+m+'; no ACL or special bits.','What is the nine-character permission string?',a,[perm(digits[1])+perm(digits[0])+perm(digits[2]),digits.map(n=>perm(n^1)).join(''),digits.map(n=>perm(n^2)).join('')],'Owner '+perm(digits[0])+', group '+perm(digits[1])+', others '+perm(digits[2])+'.',{m});
});
series('umask-file',MOD_LINUX,'linux','Intermediate',27,'https://man7.org/linux/man-pages/man2/umask.2.html','Calculate file creation mode','Without default ACLs, effective creation mode is requested bits AND NOT umask; ordinary files commonly request 0666.',i=>{
 const masks=['002','007','022','027','077','026','037','066','012','017','042','047','057','062','067','003','005','032','052','072'],mask=masks[i],req='666',a=mode((num(req)&~num(mask)).toString(8));
 return R('umask '+mask,'Process creates a file requesting 0666; umask 0'+mask+'; no inherited ACL.','What is the resulting three-digit octal mode?',a,[req,mask,mode((num(req)|num(mask)).toString(8))],'0666 & ~0'+mask+' = 0'+a+'. Umask clears bits rather than performing decimal subtraction.',{req,mask});
});
series('umask-dir',MOD_LINUX,'linux','Intermediate',27,'https://man7.org/linux/man-pages/man2/umask.2.html','Calculate directory creation mode','A directory commonly requests 0777, then umask clears selected bits if no default ACL applies.',i=>{
 const digits=[Math.floor(i/8),(i%8),(i*5+2)%8],mask=digits.join(''),req='777',a=mode((num(req)&~num(mask)).toString(8));
 return R('mkdir with '+mask,'Directory requested mode 0777; umask 0'+mask+'; no default ACL.','Effective mode?',a,[req,mask,mode((num('666')&~num(mask)).toString(8))],'0777 & ~0'+mask+' = 0'+a+'.',{req,mask});
});
series('acl-mask',MOD_LINUX,'linux','Advanced',63,'https://man7.org/linux/man-pages/man5/acl.5.html','Interpret effective named-user ACL','For a matching named user other than the file owner, the POSIX ACL mask limits effective permission bits.',i=>{
 const entry=1+i%7,mask=(3+i*3)%8,a=perm(entry&mask);
 return R('entry '+perm(entry)+', mask '+perm(mask)+' #'+(i+1),'Named-user ACL '+perm(entry)+'; ACL mask '+perm(mask)+'; no owner match.','What effective permissions does that entry grant?',a,[perm(entry),perm(mask),perm(entry|mask),perm((entry&mask)^1)],'Intersect the bits: '+perm(entry)+' AND '+perm(mask)+' = '+a+'.',{entry,mask});
});
series('disk-percent',MOD_LINUX,'linux','Beginner',29,LINUX,'Calculate filesystem utilization','For this simplified capacity model, utilization is used / total × 100; real df can account for reserved blocks.',i=>{
 const total=100*(i+2),used=(i+2)*(25+i*3),a=100*used/total;
 return R(used+' of '+total+' GiB','Lab volume has '+total+' GiB usable capacity, '+used+' GiB used; no reserved-block adjustment.','What percentage is used?',unit(a,'%'),[unit(100-a,'%'),unit(a/10,'%'),unit(a+1,'%')],used+' ÷ '+total+' × 100 = '+fmt(a)+'%.',{total,used});
});
series('inode-exhaustion',MOD_LINUX,'linux','Intermediate',61,LINUX,'Compute free inodes','In a filesystem with a fixed inode count, available inode entries = total − allocated; free data blocks do not guarantee free inodes.',i=>{
 const total=10000*(i+1),used=total-(i+2)*100,a=total-used;
 return R(total+' inodes, '+used+' allocated','Inode total '+total+'; allocated '+used+'.','How many inode entries remain?',a,[used,total,a*2],total+' − '+used+' = '+a+'.',{total,used});
});
series('cron-daily',MOD_LINUX,'linux','Beginner',64,'https://man7.org/linux/man-pages/man5/crontab.5.html','Read daily cron schedule','Five-field cron uses minute, hour, day of month, month and day of week. * in the last three fields here means every day.',i=>{
 const hour=(i*3+1)%24,minute=(i*7+5)%60,a=hms(hour*60+minute);
 return R(minute+' '+hour+' * * *',minute+' '+hour+' * * * /opt/lab/health-check (cron timezone UTC).','At what UTC time is the scheduled daily run?',a,[hms((hour*60+minute+60)%1440),hms(hour*60),hms((minute*60+hour)%1440),hms((hour*60+minute+1)%1440)],'Minute '+minute+', hour '+hour+', every date → '+a+' UTC.',{hour,minute});
});
series('journal-retention',MOD_LINUX,'linux','Intermediate',28,'https://www.freedesktop.org/software/systemd/man/latest/journald.conf.html','Estimate log storage retention','At constant generated log volume, an ideal retention window is capacity divided by daily size; actual rotation and overhead vary.',i=>{
 const daily=2+i,days=5+i%7,capacity=daily*days,a=days;
 return R(capacity+' GiB at '+daily+' GiB/day','A hypothetical log budget '+capacity+' GiB; constant '+daily+' GiB/day; no compression or overhead.','How many complete days fit?',unit(a,'days'),[unit(a+1,'days'),unit(a-1,'days'),unit(capacity,'days')],capacity+' ÷ '+daily+' = '+a+' days.',{capacity,daily});
});
series('raid5-capacity',MOD_STORAGE,'infrastructure','Intermediate',46,RAID,'Estimate RAID 5 capacity','Ideal RAID 5 usable capacity with n equal disks is (n−1) times disk size, before overhead; it tolerates one member failure.',i=>{
 const n=3+i%10,disk=1+Math.floor(i/4),a=(n-1)*disk;
 return R(n+' × '+disk+' TB, RAID 5 #'+(i+1),n+' equal '+disk+' TB disks in one RAID 5 group.','Nominal usable capacity before filesystem overhead?',unit(a,'TB'),[unit(n*disk,'TB'),unit((n-2)*disk,'TB'),unit(a+1,'TB')],'('+n+' − 1) × '+disk+' = '+a+' TB. This is not backup.',{n,disk});
});
series('raid6-capacity',MOD_STORAGE,'infrastructure','Intermediate',46,RAID,'Estimate RAID 6 capacity','Ideal RAID 6 capacity is (n−2) equal disks; dual parity allows two member failures under normal healthy-array assumptions.',i=>{
 const n=4+i%10,disk=2+Math.floor(i/4),a=(n-2)*disk;
 return R(n+' × '+disk+' TB, RAID 6 #'+(i+1),n+' equal '+disk+' TB disks in RAID 6.','Nominal usable capacity?',unit(a,'TB'),[unit(n*disk,'TB'),unit((n-1)*disk,'TB'),unit(a+1,'TB')],'('+n+' − 2) × '+disk+' = '+a+' TB before overhead.',{n,disk});
});
series('raid10-capacity',MOD_STORAGE,'infrastructure','Intermediate',46,RAID,'Estimate RAID 10 capacity','For conventional RAID 10 with two-way mirrors and an even number of equal disks, half of nominal raw capacity remains usable.',i=>{
 const n=4+2*(i%10),disk=1+Math.floor(i/3),a=n*disk/2;
 return R(n+' × '+disk+' TB, RAID 10 #'+(i+1),n+' equal '+disk+' TB disks in a two-way-mirror RAID 10.','Nominal usable capacity?',unit(a,'TB'),[unit(n*disk,'TB'),unit((n-1)*disk,'TB'),unit(a+1,'TB')],n+' × '+disk+' ÷ 2 = '+a+' TB. Failure tolerance depends on which drives fail.',{n,disk});
});
series('vm-fit',MOD_STORAGE,'infrastructure','Intermediate',45,RAID,'Size a VM host by CPU and RAM','Under this strict no-overcommit model, the number of identical VMs is the smaller of CPU and RAM slot counts.',i=>{
 const cpu=12+i*2,ram=64+i*8,vcpu=2+i%4,vmram=4+2*(i%5),a=Math.min(Math.floor(cpu/vcpu),Math.floor(ram/vmram));
 return R(cpu+' cores, '+ram+' GiB host',cpu+' allocatable cores, '+ram+' GiB allocatable RAM; each VM requires '+vcpu+' cores and '+vmram+' GiB. No overcommit/other constraints.','Maximum identical VMs that fit?',a,[a+1,Math.max(Math.floor(cpu/vcpu),Math.floor(ram/vmram)),a-1,Math.floor(cpu/vcpu)+Math.floor(ram/vmram)],'CPU slots '+Math.floor(cpu/vcpu)+', RAM slots '+Math.floor(ram/vmram)+'; choose smaller = '+a+'.',{cpu,ram,vcpu,vmram});
});
series('thin-headroom',MOD_STORAGE,'infrastructure','Advanced',61,RAID,'Calculate thin pool headroom','Allocated logical volume sizes are not the same as physical used space; use actual pool accounting to estimate headroom.',i=>{
 const total=1000+100*i,used=total-(100+i*10),a=total-used;
 return R(total+' GiB pool, '+used+' GiB used','Physical pool allocatable capacity '+total+' GiB; actual allocated extents '+used+' GiB; logical volumes may overcommit.','Remaining modeled physical headroom?',unit(a,'GiB'),[unit(total,'GiB'),unit(used,'GiB'),unit(a*2,'GiB')],total+' − '+used+' = '+a+' GiB; check data and metadata watermarks in real pools.',{total,used});
});
series('aws-subnet',MOD_CLOUD,'infrastructure','Intermediate',76,AWS,'Size an AWS IPv4 subnet','Standard AWS VPC IPv4 subnets from /16 to /28 reserve the first four and final address; special BYOIP behavior is excluded.',i=>{
 const p=16+i%13,total=2**(32-p),allocated=Math.min(total-6,i<13?1+i:3+i%8),a=total-5-allocated;
 return R('/'+p+' with '+allocated+' assigned','Standard AWS subnet /'+p+' with '+allocated+' assigned usable '+(allocated===1?'address':'addresses')+'; no other reservations.','Remaining assignable IPv4 addresses?',a,[total-allocated,total-2-allocated,total-5],'2^(32−'+p+') − 5 − '+allocated+' = '+a+'.',{p,allocated});
});
series('azure-subnet',MOD_CLOUD,'infrastructure','Intermediate',76,AZURE,'Size an Azure IPv4 subnet','Azure reserves five addresses in each supported IPv4 subnet; subtract assigned addresses from usable capacity.',i=>{
 const p=19+i%11,total=2**(32-p),allocated=Math.min(total-6,1+i%7),a=total-5-allocated;
 return R('/'+p+' with '+allocated+' assigned #'+(i+1),'Azure VNet subnet /'+p+'; '+allocated+' assigned usable addresses; no other reservations.','Remaining assignable IPv4 addresses?',a,[total-allocated,total-2-allocated,total-5],total+' total − 5 reserved − '+allocated+' assigned = '+a+'.',{p,allocated});
});
series('k8-cpu',MOD_CLOUD,'infrastructure','Intermediate',77,K8,'Calculate Kubernetes CPU requests','1000 millicores (m) is one CPU unit; sum ordinary app-container requests and multiply by replicas in this simplified pod model.',i=>{
 const replicas=2+i,main=100+i*25,side=50+i*5,a=replicas*(main+side);
 return R(replicas+' pods at '+main+'m + '+side+'m',replicas+' identical pods; app '+main+'m and sidecar '+side+'m CPU requests; no init/overhead.','Aggregate requested CPU?',unit(a,'m'),[unit(replicas*main,'m'),unit(main+side,'m'),unit(a+1000,'m')],replicas+' × ('+main+' + '+side+') = '+a+'m = '+fmt(a/1000)+' CPU units.',{replicas,main,side});
});
series('k8-memory',MOD_CLOUD,'infrastructure','Intermediate',77,K8,'Calculate Kubernetes memory requests','Aggregate memory request is sum of ordinary app container requests times replica count; 1 GiB = 1024 MiB.',i=>{
 const replicas=2+i,main=128+i*32,side=64+i*16,a=replicas*(main+side);
 return R(replicas+' pods, '+main+' + '+side+' MiB',replicas+' pods, app '+main+' MiB, sidecar '+side+' MiB requested; no other request/overhead.','Total requested memory?',unit(a,'MiB'),[unit(replicas*main,'MiB'),unit(main+side,'MiB'),unit(a*2,'MiB')],replicas+' × ('+main+' + '+side+') = '+a+' MiB.',{replicas,main,side});
});
series('k8-fit',MOD_CLOUD,'infrastructure','Advanced',77,K8,'Calculate pod count by allocatable resources','For identical pods on one node, take the smaller of CPU and memory fit using allocatable remaining resources; other scheduling constraints excluded.',i=>{
 const cpu=2000+i*200,mem=4096+i*256,pcpu=100+i*25,pmem=256+i*32,a=Math.min(Math.floor(cpu/pcpu),Math.floor(mem/pmem));
 return R(cpu+'m and '+mem+' MiB node',cpu+'m and '+mem+' MiB remain; each pod requests '+pcpu+'m and '+pmem+' MiB. Ignore pod limits/affinity/other overhead.','Maximum pods fitting both requests?',a,[a+1,a-1,Math.max(Math.floor(cpu/pcpu),Math.floor(mem/pmem)),Math.floor(cpu/pcpu)+Math.floor(mem/pmem)],'CPU allows '+Math.floor(cpu/pcpu)+'; memory allows '+Math.floor(mem/pmem)+'; minimum '+a+'.',{cpu,mem,pcpu,pmem});
});
series('k8-surge',MOD_CLOUD,'infrastructure','Advanced',77,KROLL,'Calculate Kubernetes rollout surge','Percentage maxSurge rounds up and is added to desired replicas. This models the rollout target, excluding terminating pods.',i=>{
 const replicas=3+i,percent=[10,20,25,30,40][i%5],surge=Math.ceil(replicas*percent/100),a=replicas+surge;
 return R(replicas+' replicas, '+percent+'% surge',replicas+' desired replicas; maxSurge '+percent+'%; ignore terminating pods.','Maximum desired nonterminating old/new replicas during rollout?',a,[replicas+Math.floor(replicas*percent/100),replicas,replicas+surge+1],replicas+' + ceil('+replicas+' × '+percent+'/100) = '+a+'.',{replicas,percent});
});
series('k8-unavailable',MOD_CLOUD,'infrastructure','Advanced',77,KROLL,'Calculate Kubernetes rollout availability','Percentage maxUnavailable rounds down. Desired replicas minus that allowance is the rollout availability target under healthy rollout assumptions.',i=>{
 const replicas=4+i,percent=[10,20,25,30,40][i%5],down=Math.floor(replicas*percent/100),a=replicas-down;
 return R(replicas+' replicas, '+percent+'% unavailable',replicas+' desired, maxUnavailable '+percent+'%, maxSurge 1; assume no external failures.','Minimum available replicas targeted by rolling strategy?',a,[replicas-Math.ceil(replicas*percent/100),replicas+down,a-1,a+1],replicas+' − floor('+replicas+' × '+percent+'/100) = '+a+'.',{replicas,percent});
});
series('terraform-subnet',MOD_CLOUD,'workflow','Advanced',79,'https://developer.hashicorp.com/terraform/language/functions/cidrsubnet','Compute Terraform cidrsubnet output','cidrsubnet adds newbits to a parent prefix and selects the indexed aligned subnet; index is zero-based.',i=>{
 const parent='10.'+(i+1)+'.0.0',p=16,bits=3+i%5,index=(i*3+1)%2**bits,q=p+bits,a=ipv4s(ipv4n(parent)+index*2**(32-q))+'/'+q;
 return R(parent+'/16, '+bits+' bits, index '+index,'cidrsubnet("'+parent+'/16", '+bits+', '+index+')','What IPv4 CIDR is returned?',a,[parent+'/'+q,ipv4s(ipv4n(parent)+((index+1)%2**bits)*2**(32-q))+'/'+q,parent+'/16'],'New length /'+q+'; offset '+index+' × '+2**(32-q)+' addresses; result '+a+'.',{parent,p,bits,index});
});
series('backup-duration',MOD_RECOVERY,'infrastructure','Intermediate',46,DR,'Estimate backup transfer duration','With constant effective payload throughput, duration is payload size divided by rate. This model uses GiB and MiB/s.',i=>{
 const size=10+i*10,rate=64*(1+i%4),a=size*1024/rate;
 return R(size+' GiB at '+rate+' MiB/s','Backup payload '+size+' GiB; constant '+rate+' MiB/s; no setup/verification overhead.','Ideal time in seconds?',unit(a,'s'),[unit(size/rate,'s'),unit(a/60,'s'),unit(a*2,'s')],size+' × 1024 ÷ '+rate+' = '+fmt(a)+' seconds.',{size,rate});
});
series('rpo-gap',MOD_RECOVERY,'infrastructure','Intermediate',73,DR,'Evaluate recovery point gap','Actual potentially lost time is incident time minus most recent usable recovery point; compare with the RPO target.',i=>{
 const last=60+i*25,gap=3+i*3,incident=last+gap,target=10+i%4*10,a=gap<=target?'Meets RPO':'Exceeds RPO';
 return R(hms(last)+' to '+hms(incident)+', '+target+'m RPO','Last recoverable point '+hms(last)+' UTC; loss at '+hms(incident)+'; target '+target+' min; same day.','Does the observed recovery gap meet the target?',a+' — gap '+gap+' min vs '+target+' min target',[(a==='Meets RPO'?'Exceeds RPO':'Meets RPO')+' — gap '+gap+' min vs '+target+' min target','Meets RPO — the backup job reported success, so the gap does not matter','Exceeds RPO — any data loss at all breaks every RPO'],'Gap '+gap+' minutes; compare with '+target+' minutes: '+a+'.',{last,incident,target});
});
series('rto-restore',MOD_RECOVERY,'infrastructure','Intermediate',73,DR,'Evaluate recovery time objective','Compare the measured end-to-end recovery time against the agreed RTO, including verification if required by the defined service objective.',i=>{
 const detect=5+i,restore=20+i*4,verify=5+i%6,target=45+i%5*15,total=detect+restore+verify,a=total<=target?'Meets RTO':'Exceeds RTO';
 return R(total+' minute recovery vs '+target+' minute target','Incident to recovery start '+detect+' min; restoration '+restore+' min; required verification '+verify+' min; RTO '+target+' min.','Does elapsed recovery meet the target?',a+' — total '+total+' min vs '+target+' min target',[(a==='Meets RTO'?'Exceeds RTO':'Meets RTO')+' — total '+total+' min vs '+target+' min target','Meets RTO — only the restore step counts, detection and verification are free','Exceeds RTO — verification must be added twice to the total'],'Total '+detect+' + '+restore+' + '+verify+' = '+total+' minutes. '+a+'.',{detect,restore,verify,target});
});
series('backup-retention',MOD_RECOVERY,'infrastructure','Intermediate',73,DR,'Estimate full-plus-incremental retention','In this simplified weekly chain, storage is one full copy plus all required incrementals, with no deduplication or compression.',i=>{
 const full=100+i*20,inc=5+i*2,count=2+i%5,a=full+inc*count;
 return R(full+' GiB full + '+count+' incrementals','One '+full+' GiB full backup; '+count+' incremental copies of '+inc+' GiB each; all retained.','Nominal storage required?',unit(a,'GiB'),[unit(full,'GiB'),unit(inc*count,'GiB'),unit(full*count+inc,'GiB')],full+' + '+count+' × '+inc+' = '+a+' GiB.',{full,inc,count});
});
series('availability',MOD_METRICS,'workflow','Intermediate',81,SRE,'Compute time-based availability','For a defined window, time-based availability = (window − unavailable time)/window × 100.',i=>{
 const window=1000*(i+1),down=(i+1)*(i+2),a=100*(window-down)/window;
 return R(down+' minutes unavailable of '+window,'Service measurement window '+window+' minutes; '+down+' minutes unavailable; no exclusions.','Availability percentage?',unit(a,'%'),[unit(100-a,'%'),unit(100,'%'),unit(a-1,'%')],'('+window+' − '+down+') / '+window+' × 100 = '+fmt(a)+'%.',{window,down});
});
series('error-budget',MOD_METRICS,'workflow','Intermediate',81,SRE,'Compute request-based error budget','For a request-success SLO, allowed failed requests = eligible requests × (1 − target success fraction), rounded down for whole requests.',i=>{
 const requests=100000*(i+1),success=[990,995,999,998,997][i%5],a=requests*(1000-success)/1000;
 return R(requests+' requests, '+fmt(success/10)+'% SLO',requests+' eligible requests in window; success SLO '+fmt(success/10)+'%.','Maximum failures within budget?',a,[requests-a,a*2,a+1],'Budget fraction '+(1000-success)+'/1000; '+requests+' × that fraction = '+a+'.',{requests,success});
});
series('burn-rate',MOD_METRICS,'workflow','Advanced',81,SRE,'Calculate error budget burn rate','Burn rate is observed error fraction divided by allowed error fraction for the SLO; use matching denominators.',i=>{
 const allowed=[1,2,5,10][i%4],observed=allowed*(2+i),a=observed/allowed;
 return R(observed+' errors per 1000 vs '+allowed,'Allowed error rate '+allowed+' per 1000; observed '+observed+' per 1000 over monitored interval.','Observed burn rate multiplier?',unit(a,'×'),[unit(observed,'×'),unit(a+1,'×'),unit(allowed/observed,'×')],observed+' ÷ '+allowed+' = '+a+'× the allowed rate.',{allowed,observed});
});
series('counter-rate',MOD_METRICS,'workflow','Intermediate',78,PROM,'Calculate counter rate','For two monotonically increasing counter samples without reset, average rate is counter change divided by elapsed time.',i=>{
 const start=10000+i*1000,elapsed=10+i*5,rate=30+i*7,end=start+elapsed*rate,a=rate;
 return R(start+' → '+end+' in '+elapsed+' s','Counter rises from '+start+' to '+end+' over '+elapsed+' seconds, no reset.','Average events per second?',unit(a,'events/s'),[unit(end-start,'events/s'),unit(end/elapsed,'events/s'),unit(a+1,'events/s')],'('+end+' − '+start+') ÷ '+elapsed+' = '+a+' events/s.',{start,end,elapsed});
});
series('capacity-days',MOD_METRICS,'workflow','Intermediate',81,SRE,'Forecast capacity exhaustion','With constant modeled growth and no cleanup, free capacity divided by growth per day gives days until exhaustion; plan ahead.',i=>{
 const growth=2+i,days=10+i%8,free=growth*days,a=days;
 return R(free+' GiB free, '+growth+' GiB/day','Free storage '+free+' GiB; grows '+growth+' GiB/day at constant rate.','When will modeled capacity run out?',unit(a,'days'),[unit(a+1,'days'),unit(free,'days'),unit(a-1,'days')],free+' ÷ '+growth+' = '+a+' days. Production forecasts need headroom.',{free,growth});
});
series('sql-count',MOD_SQL,'infrastructure','Beginner',82,PG,'Distinguish COUNT(*) from COUNT(column)','COUNT(*) counts rows; COUNT(column) counts rows with non-NULL values in the expression.',i=>{
 const rows=20+i*7,missing=1+i%11,a=rows-missing;
 return R(rows+' rows, '+missing+(missing===1?' NULL':' NULLs'),'Table inventory has '+rows+' rows; serial_number is NULL in '+missing+(missing===1?' row':' rows')+'.','Result of SELECT COUNT(serial_number) FROM inventory?',a,[rows,missing,rows+missing],rows+' − '+missing+' = '+a+' non-NULL rows.',{rows,missing});
});
series('sql-sum',MOD_SQL,'infrastructure','Beginner',82,PG,'Calculate SQL SUM ignoring NULL','SUM sums non-NULL values; in this case the set has at least one non-NULL value.',i=>{
 const values=[i+1,null,i+4,2*i+8,null],a=values.reduce((n,v)=>n+(v??0),0);
 return R('values '+values.map(v=>v??'NULL').join(', '),'Column values: '+values.map(v=>v??'NULL').join(', ')+'.','What does SELECT SUM(size_gib) return?',a,[a+1,a-values[0],a+2],'Sum non-NULL values: '+values.filter(v=>v!==null).join(' + ')+' = '+a+'.',{values});
});
series('sql-average',MOD_SQL,'infrastructure','Intermediate',82,PG,'Calculate SQL AVG excluding NULL','AVG computes sum of non-NULL values divided by count of non-NULL values; round only as requested.',i=>{
 const values=[i+2,null,i+4,i+6,null],a=i+4;
 return R(values.map(v=>v??'NULL').join(', '),'Numeric column values: '+values.map(v=>v??'NULL').join(', ')+'.','What is the exact AVG(value)?',a,[a-1,a+1,3*a/5], '('+values.filter(v=>v!==null).join(' + ')+') ÷ 3 = '+a+'.',{values});
});
series('sql-join',MOD_SQL,'infrastructure','Intermediate',82,'https://www.postgresql.org/docs/current/tutorial-join.html','Predict INNER JOIN row count','An inner equality join emits one matching pair for every combination of rows with a matching non-NULL key.',i=>{
 const left=1+i%5,right=2+i,other=1+i%4,a=left*right;
 return R(left+' × '+right+' matching keys, '+other+' unmatched','Left table has '+left+(left===1?' row':' rows')+' with key 7 and '+other+(other===1?' row':' rows')+' with key 8. Right table has '+right+(right===1?' row':' rows')+' with key 7 only. Join on key.','How many INNER JOIN result rows?',a,[left+right,a+other,left*right+right,left+other],left+(left===1?' matching left row':' matching left rows')+' × '+right+(right===1?' right row':' right rows')+' = '+a+' pairs; key 8 unmatched.',{left,right,other});
});
series('python-range',MOD_AUTO,'workflow','Beginner',64,PY,'Predict Python range length','range(start, stop, step) excludes stop. For positive step and start below stop, count = ceil((stop−start)/step).',i=>{
 const start=i,step=2+i%5,stop=start+(i+3)*step-1,a=Math.ceil((stop-start)/step);
 return R('range('+start+', '+stop+', '+step+')','Python 3 expression len(range('+start+', '+stop+', '+step+')).','What is the result?',a,[a-1,a+1,stop-start],'The stop is exclusive. ceil(('+stop+' − '+start+')/'+step+') = '+a+'.',{start,stop,step});
});
series('access-intersection',MOD_SEC,'security','Intermediate',66,'https://learn.microsoft.com/en-us/windows-server/storage/file-server/file-server-smb-overview', 'Compare allowed share and NTFS operations','For this simple network-share case with only explicit allow bits and no other grants, effective allowed operations are the intersection of share and filesystem grants. Real Windows ACL evaluation has additional rules.',i=>{
 const share=1+i%7,ntfs=1+Math.floor(i/7)*2,flags=['read','write','delete'],show=n=>flags.filter((_,k)=>n&(1<<k)).join(' + ')||'none',a=show(share&ntfs);
 return R('share '+show(share)+', file '+show(ntfs)+' #'+(i+1),'Simplified mapped operation sets: share allows '+show(share)+'; NTFS allows '+show(ntfs)+'. No denies, extra permissions, privileges or local access.','Which requested operations pass both checks?',a,[show(share),show(ntfs),show(share|ntfs),show((share&ntfs)^1)],'Only operations present in BOTH allow sets survive: '+a+'.',{share,ntfs});
});
