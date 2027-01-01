/* Sysadmin Academy — Pro practice studio (dev preview).
   Original code/content only, free, local-only, simulated. No voice. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* Phone header minimize: collapse topbar to one slim row, remembered */
function installHeaderMin(){
 var bar=$('.topbar');if(!bar||$('#hdrMinBtn'))return;
 var btn=document.createElement('button');btn.type='button';btn.id='hdrMinBtn';btn.className='chip-btn hdr-min-btn';
 function apply(min){document.body.classList.toggle('hdr-min',min);btn.textContent=min?'▾ Show':'▴ Minimize header';btn.title=min?'Show full header':'Minimize header';btn.setAttribute('aria-expanded',String(!min));try{localStorage.setItem('sysadmin-academy-hdrMin',JSON.stringify(min))}catch(e){}}
 btn.onclick=function(){apply(!document.body.classList.contains('hdr-min'))};
 var acts=bar.querySelector('.top-actions');if(acts)acts.insertBefore(btn,acts.firstChild);else bar.appendChild(btn);
 var saved=false;try{saved=JSON.parse(localStorage.getItem('sysadmin-academy-hdrMin')||'false')}catch(e){}
 apply(!!saved);
}

/* 1. Packet capture viewer (Wireshark-style, simulated) */
var PKTS=[
 {n:1,t:'0.000',src:'192.168.1.42',dst:'192.168.1.1',proto:'ARP',info:'Who has 192.168.1.1? Tell 192.168.1.42',layers:'Ethernet II → ARP request (broadcast ff:ff:ff:ff:ff:ff)'},
 {n:2,t:'0.001',src:'192.168.1.1',dst:'192.168.1.42',proto:'ARP',info:'192.168.1.1 is at aa:bb:cc:00:11:22',layers:'Ethernet II → ARP reply (unicast)'},
 {n:3,t:'0.004',src:'192.168.1.42',dst:'192.168.1.10',proto:'DHCP',info:'Discover — looking for an address',layers:'Ethernet → IPv4 0.0.0.0 → UDP 68→67 → DHCP Discover'},
 {n:4,t:'0.009',src:'192.168.1.10',dst:'192.168.1.42',proto:'DHCP',info:'Offer 192.168.1.42, gateway 192.168.1.1, DNS 192.168.1.10',layers:'Ethernet → IPv4 → UDP 67→68 → DHCP Offer'},
 {n:5,t:'0.020',src:'192.168.1.42',dst:'8.8.8.8',proto:'DNS',info:'Query A example.com',layers:'Ethernet → IPv4 → UDP →53 → DNS query (recursion desired)'},
 {n:6,t:'0.045',src:'8.8.8.8',dst:'192.168.1.42',proto:'DNS',info:'Answer A 203.0.113.10 (example address)',layers:'Ethernet → IPv4 → UDP 53→ → DNS response'},
 {n:7,t:'0.050',src:'192.168.1.42',dst:'203.0.113.10',proto:'TCP',info:'SYN seq=1000 — start connection',layers:'Ethernet → IPv4 → TCP 49152→443 [SYN]'},
 {n:8,t:'0.075',src:'203.0.113.10',dst:'192.168.1.42',proto:'TCP',info:'SYN-ACK seq=5000 ack=1001',layers:'Ethernet → IPv4 → TCP 443→49152 [SYN, ACK]'},
 {n:9,t:'0.076',src:'192.168.1.42',dst:'203.0.113.10',proto:'TCP',info:'ACK ack=5001 — handshake complete',layers:'Ethernet → IPv4 → TCP [ACK]'},
 {n:10,t:'0.090',src:'192.168.1.42',dst:'203.0.113.10',proto:'TLS',info:'ClientHello — TLS 1.3, SNI example.com',layers:'Ethernet → IPv4 → TCP → TLS handshake'},
 {n:11,t:'0.120',src:'203.0.113.10',dst:'192.168.1.42',proto:'TLS',info:'ServerHello + certificate',layers:'Ethernet → IPv4 → TCP → TLS handshake'},
 {n:12,t:'0.160',src:'192.168.1.42',dst:'203.0.113.10',proto:'HTTPS',info:'Encrypted application data (GET / inside TLS)',layers:'Ethernet → IPv4 → TCP → TLS app data — content not visible'}];
/* 9 more simulated sessions (varied client/host/server) = 120 packets total.
   All addresses are private or documentation ranges; labelled simulated in UI. */
(function(){
 var hosts=['portal.company.example','mail.company.example','files.company.example','vpn.company.example','wiki.company.example','crm.company.example','backup.company.example','print.company.example','learn.company.example'];
 hosts.forEach(function(host,s){
  var cli='192.168.1.'+(43+s),srv='203.0.113.'+(11+s),base=1+s,n=PKTS.length;
  var rows=[
   [cli,'192.168.1.1','ARP','Who has 192.168.1.1? Tell '+cli,'Ethernet II → ARP request (broadcast)'],
   ['192.168.1.1',cli,'ARP','192.168.1.1 is at aa:bb:cc:00:11:22','Ethernet II → ARP reply (unicast)'],
   [cli,'192.168.1.10','DHCP','Request '+cli+' (renewing lease)','Ethernet → IPv4 → UDP 68→67 → DHCP Request'],
   ['192.168.1.10',cli,'DHCP','ACK '+cli+', gateway 192.168.1.1, DNS 192.168.1.10','Ethernet → IPv4 → UDP 67→68 → DHCP ACK'],
   [cli,'192.168.1.10','DNS','Query A '+host,'Ethernet → IPv4 → UDP →53 → DNS query'],
   ['192.168.1.10',cli,'DNS','Answer A '+srv+' (documentation example)','Ethernet → IPv4 → UDP 53→ → DNS response'],
   [cli,srv,'TCP','SYN seq='+(2000+s*100)+' — start connection','Ethernet → IPv4 → TCP →443 [SYN]'],
   [srv,cli,'TCP','SYN-ACK ack='+(2001+s*100),'Ethernet → IPv4 → TCP 443→ [SYN, ACK]'],
   [cli,srv,'TCP','ACK — handshake complete','Ethernet → IPv4 → TCP [ACK]'],
   [cli,srv,'TLS','ClientHello — TLS 1.3, SNI '+host,'Ethernet → IPv4 → TCP → TLS handshake'],
   [srv,cli,'TLS','ServerHello + certificate for '+host,'Ethernet → IPv4 → TCP → TLS handshake'],
   [cli,srv,'HTTPS','Encrypted application data (inside TLS)','Ethernet → IPv4 → TCP → TLS app data — content not visible']];
  rows.forEach(function(r,i){PKTS.push({n:n+i+1,t:(base+i*0.02).toFixed(3),src:r[0],dst:r[1],proto:r[2],info:r[3],layers:r[4]})});
 });
})();
function renderPkts(){
 var f=($('#pro-pkt-filter').value||'').toLowerCase().trim();
 var rows=PKTS.filter(function(p){return !f||(p.proto+' '+p.src+' '+p.dst+' '+p.info).toLowerCase().indexOf(f)>-1});
 $('#pro-pkt-body').innerHTML=rows.map(function(p){return '<tr tabindex="0" data-n="'+p.n+'"><td>'+p.n+'</td><td>'+p.t+'</td><td>'+p.src+'</td><td>'+p.dst+'</td><td><b>'+p.proto+'</b></td><td>'+esc(p.info)+'</td></tr>'}).join('')||'<tr><td colspan="6">No packets match. Try: dns, tcp, 8.8.8.8, tls</td></tr>';
 Array.prototype.forEach.call($('#pro-pkt-body').querySelectorAll('tr[data-n]'),function(tr){
  function show(){var p=PKTS[+tr.dataset.n-1];$('#pro-pkt-detail').innerHTML='<b>Packet '+p.n+' · '+p.proto+'</b><br>'+esc(p.layers)+'<br><span class="muted">Simulated teaching capture — not a real network trace.</span>'}
  tr.onclick=show;tr.onkeydown=function(e){if(e.key==='Enter')show()}});
}

/* 2. AD / Entra simulator */
var AD_SCENARIOS=[];
(function(){
 var users=['alice@company.example','bob@company.example','disabled'],devs=['managed','unmanaged'],locs=['office','home','risky'];
 for(var i=0;i<120;i++){var k=(i*37)%288;
  AD_SCENARIOS.push({user:users[k%3],device:devs[Math.floor(k/3)%2],loc:locs[Math.floor(k/6)%3],
   mfa:Math.floor(k/18)%2===0,ca:Math.floor(k/36)%2===0,
   app:Math.floor(k/72)%2===0?'standard':'sensitive',risk:Math.floor(k/144)%2===0?'low':'high'});}
})();
function loadAdScenario(){
 var s=AD_SCENARIOS[+$('#pro-ad-preset').value];if(!s)return;
 $('#pro-ad-user').value=s.user;$('#pro-ad-device').value=s.device;$('#pro-ad-loc').value=s.loc;
 $('#pro-ad-mfa').checked=s.mfa;$('#pro-ad-ca').checked=s.ca;
 $('#pro-ad-app').value=s.app;$('#pro-ad-risk').value=s.risk;evalSignIn();
}
function evalSignIn(){
 var user=$('#pro-ad-user').value,mfa=$('#pro-ad-mfa').checked,ca=$('#pro-ad-ca').checked,dev=$('#pro-ad-device').value,loc=$('#pro-ad-loc').value;
 var app=$('#pro-ad-app')?$('#pro-ad-app').value:'standard',risk=$('#pro-ad-risk')?$('#pro-ad-risk').value:'low';
 var out=[];
 if(user==='disabled'){out.push('❌ Blocked: account is disabled in the directory. No policy can allow it.')}
 else{
  if(ca&&dev==='unmanaged')out.push('❌ Blocked by Conditional Access: policy requires a compliant/managed device.');
  if(risk==='high')out.push('❌ Blocked / step-up: high sign-in risk — require secure password change + MFA, review sign-in logs before allowing.');
  if(app==='sensitive'&&dev==='unmanaged')out.push('❌ Sensitive app on an unmanaged device — block or limit to browser-only with no download.');
  if(loc==='risky')out.push('⚠ Risky sign-in flagged: require password change + MFA, review sign-in logs.');
  if(mfa)out.push('🔐 MFA required and completed — second factor verified.');
  else if(ca)out.push('🔐 Conditional Access requires MFA — user is prompted to register/complete it.');
  else out.push('⚠ Allowed with password only — weak. Turn on MFA / Conditional Access.');
  if(!out.some(function(s){return s.indexOf('❌')===0}))out.push('✅ Sign-in allowed for '+user+' from '+loc+' location on a '+dev+' device.');
 }
 out.push('Check evidence: Entra sign-in logs → user, result, policy applied, device state.');
 $('#pro-ad-out').innerHTML=out.map(esc).join('<br>');
}

/* 3. Log analyzer */
var LOG_RULES=[
 [/4625|failed logon|authentication failure/i,'🔐 Failed sign-ins — check source IP, account lockout (4740), password spray pattern.'],
 [/disk.*(full|9[0-9]%|100%)|no space left/i,'💾 Disk nearly full — find largest folders, clear temp/logs safely, check backups.'],
 [/dns.*(fail|timeout|nxdomain|servfail)/i,'🌐 DNS problem — test resolver, record exists?, split-brain/internal zone.'],
 [/certificate.*(expired|expiry|not trusted)/i,'📜 Certificate issue — check expiry, chain, hostname match, clock skew.'],
 [/service.*(failed|stopped|crash)|systemd.*failed/i,'⚙ Service failure — read journal/Event Viewer around the timestamp, check dependencies.'],
 [/timeout|timed out|connection refused/i,'⏱ Connection timeout/refused — service listening? firewall? route? port open?'],
 [/permission denied|access denied|403/i,'🚫 Permission denied — identity, group membership, ACL/share vs NTFS, least privilege.'],
 [/4740|account.*locked|lockout/i,'🔒 Account lockout — find the caller computer (event 4740), fix saved credentials there.'],
 [/malware|defender.*(detect|quarantine)|virus/i,'🦠 Malware detection — isolate if needed, check Defender history, hunt for the source.'],
 [/backup.*(fail|error|missed)/i,'🗄 Backup failed — check target space, credentials, last successful restore test.'],
 [/update.*(fail|error)|patch.*fail|0x800/i,'🔄 Update failure — note the error code, check disk space, servicing stack, reboot pending.'],
 [/dhcp.*(fail|no.*lease|scope.*full)|169\.254/i,'📡 DHCP problem — scope full? relay/helper address? APIPA 169.254 means no lease.'],
 [/clock|time.*(skew|drift)|ntp.*(fail|unreachable)/i,'🕐 Clock/NTP issue — Kerberos and certificates break when time drifts; fix NTP source.'],
 [/smb|share.*(unavailable|denied)|\\server/i,'🗂 File share issue — name resolution, SMB service, share + NTFS permissions both matter.'],
 [/vpn.*(fail|disconnect|no route)/i,'🔐 VPN issue — tunnel up is not enough: check routes, DNS suffix, split-tunnel policy.'],
 [/spooler|print.*(fail|stuck|queue)/i,'🖨 Print problem — spooler service, driver, queue stuck job, printer IP reachable?'],
 [/cpu.*(9[0-9]|100)%|memory.*(full|pressure)|out of memory/i,'📈 Resource pressure — find the top process, check for leaks/runaway jobs before adding RAM.'],
 [/error|exception|fatal/i,'❗ Errors present — read the first error, not the last; later lines are often fallout.']];
/* 120 fictional sample logs: 10 incident families x 12 contexts */
var LOG_SAMPLES=[];
(function(){
 var fams=[
  'Event 4625 failed logon user={u} source=203.0.113.9\nEvent 4740 account locked user={u} caller=WS-{n}',
  'Disk C: 98% full — no space left for logs on {h}\nService update failed: 0x80070070 disk full',
  'DNS timeout resolving mail.company.example from {h}\nNXDOMAIN for intranet-old.company.example',
  'Certificate expired for vpn.company.example\nTLS handshake failed: certificate not trusted',
  'Service spooler failed to start on {h}\nPrint queue stuck: 14 jobs waiting',
  'Backup failed: target \\\\backup\\{h} unreachable\nLast successful backup 3 days ago',
  'DHCP scope full on VLAN {n} — no lease offered\nClient self-assigned 169.254.10.{n}',
  'Defender detection: Trojan quarantined on {h} user={u}\nMalware source: email attachment',
  'VPN connected but no route to 10.10.0.0/16 for {u}\nDNS suffix missing on tunnel adapter',
  'CPU 99% on {h} — process runaway-job\nMemory pressure: out of memory warnings'];
 var ctx=['WS','SRV','LT','DC','FS','APP','DB','WEB','VPN-GW','PRINT','LAB','KIOSK'];
 fams.forEach(function(f,fi){ctx.forEach(function(c,ci){
  LOG_SAMPLES.push({label:'Sample '+(LOG_SAMPLES.length+1)+' · '+c+'-'+(fi+1),
   text:f.replace(/\{h\}/g,c+'-'+(10+fi)).replace(/\{u\}/g,'user'+(ci+1)).replace(/\{n\}/g,String(20+ci))});});});
})();
function analyzeLog(){
 var txt=$('#pro-log-in').value;if(!txt.trim()){$('#pro-log-out').textContent='Paste a log or load the sample first.';return}
 var hits=[];LOG_RULES.forEach(function(r){if(r[0].test(txt))hits.push(r[1])});
 var lines=txt.split(/\n/).filter(Boolean).length;
 $('#pro-log-out').innerHTML='<b>'+lines+' lines analysed locally (nothing uploaded).</b><br>'+(hits.length?hits.map(esc).join('<br>'):'No known pattern matched — read timestamps in order and find the first change.')+'<br><span class="muted">Never paste real secrets, tokens or personal data into any tool.</span>';
}

/* 4. Config validator */
function validateCfg(){
 var type=$('#pro-cfg-type').value,txt=$('#pro-cfg-in').value,out=[];
 if(!txt.trim()){$('#pro-cfg-out').textContent='Paste a config or load the sample.';return}
 if(type==='cisco'){
  if(!/hostname\s+\S+/.test(txt))out.push('⚠ No hostname set.');
  if(/enable password/.test(txt)&&!/enable secret/.test(txt))out.push('⚠ Use enable secret, not enable password (weak/reversible).');
  if(!/service password-encryption/.test(txt))out.push('ℹ Consider service password-encryption for line passwords.');
  if(/ip address (\d+\.\d+\.\d+\.\d+) (\d+\.\d+\.\d+\.\d+)/.test(txt))out.push('✅ Interface IP + mask found — verify it matches the VLAN plan.');
  if(!/no shutdown/.test(txt))out.push('⚠ No “no shutdown” — interfaces stay admin-down by default.');
 }
 if(type==='powershell'){
  if(/ConvertTo-SecureString.*-AsPlainText/.test(txt))out.push('❌ Plain-text password in script — use a credential prompt / secret store.');
  if(/-ExecutionPolicy Bypass/.test(txt))out.push('⚠ ExecutionPolicy Bypass — scope it narrowly and document why.');
  if(!/try\s*\{/.test(txt))out.push('ℹ Add try/catch + logging so failures are visible.');
  if(/Remove-Item.*-Recurse.*-Force/.test(txt))out.push('⚠ Destructive Remove-Item -Recurse -Force — add -WhatIf first, confirm path.');
 }
 if(type==='yaml'){
  if(/\t/.test(txt))out.push('❌ Tabs found — YAML forbids tabs for indentation.');
  txt.split(/\n/).forEach(function(l,i){if(/^\s+-\s/.test(l)&&l.indexOf(':')<0&&l.trim().length>2)return;if(l.trim()&&!/^\s*#/.test(l)&&l.indexOf(':')<0&&!/^\s*-/.test(l))out.push('⚠ Line '+(i+1)+' has no key: value — check indentation.')});
  if(/password:\s*\S+/.test(txt))out.push('❌ Password in plain YAML — use a secret manager / sealed secret.');
 }
 if(!out.length)out.push('✅ No common problems found. Still test in a lab before production.');
 $('#pro-cfg-out').innerHTML=out.map(esc).join('<br>');
}

/* 120 sample configs: 40 per type, rotating known-good / known-issue patterns */
var CFG_SAMPLES=[];
(function(){
 for(var i=0;i<40;i++){
  CFG_SAMPLES.push({type:'cisco',label:'Cisco sample '+(i+1),text:'hostname SW'+(i+1)+'\n'+(i%3===0?'enable password weak'+i:'enable secret 9 $9$examplehash')+'\nservice password-encryption\ninterface Vlan'+(10+i)+'\n ip address 192.168.'+(i%50)+'.2 255.255.255.0'+(i%4===0?'':'\n no shutdown')});
  CFG_SAMPLES.push({type:'powershell',label:'PowerShell sample '+(i+1),text:(i%3===0?'$pw = ConvertTo-SecureString "Example'+i+'" -AsPlainText -Force\n':'try { Get-Service Spooler -ErrorAction Stop } catch { Write-Warning $_ }\n')+(i%4===0?'Remove-Item C:\\Old'+i+' -Recurse -Force':'Get-ChildItem C:\\Reports'+i)});
  CFG_SAMPLES.push({type:'yaml',label:'YAML sample '+(i+1),text:'apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: app-'+i+'\ndata:\n'+(i%3===0?'\tpassword: example'+i:'  setting: value'+i)});
 }
})();

/* 5. Incident timeline game */
/* 100 incidents: 25 original incident families x 4 contexts, 4 stages each.
   Generated practice variations, labelled honestly in the UI. */
var INC_FAMILIES=[
 ['Email queue growing','Outlook stuck in Outbox','service health, queue depth, last change','free space safely per policy and watch the queue drain','one department still cannot send','log rotation failed after an update','fix rotation, alert disk at 80%, write post-incident notes'],
 ['Website down for customers','site returns 502 errors','load balancer health, backend service, recent deploy','restart the failed backend pool member and watch health checks','one region still failing','expired backend certificate','renew cert, add 30/14/7-day expiry alerts, document owner'],
 ['Wi-Fi dead in one wing','no SSID visible on floor 3','controller AP status, switch PoE, recent cabling work','restore PoE to the AP switch port and verify clients roam','one classroom still weak','AP mounted behind metal ducting','survey coverage, relocate AP, record heatmap'],
 ['VPN users cannot reach file server','tunnel connects, share times out','routes pushed, DNS suffix, firewall rules','fix the missing route in the VPN profile and retest','split-tunnel users still fail DNS','internal DNS not pushed to tunnel','push internal DNS + suffix, test from home network'],
 ['Database very slow','app timeouts at peak','top queries, locks, disk latency, recent index change','kill the blocking session safely with DBA approval','reports still slow','missing index after schema change','add index in change window, monitor query plan'],
 ['Ransomware note on a file share','files renamed with new extension','scope: which shares/hosts, isolate affected host first','isolate host, disable compromised account, preserve evidence','backups show same encrypted files','backup job copied encrypted data','restore from older clean snapshot, test restore, segment backups'],
 ['DHCP scope exhausted','new laptops get 169.254 addresses','scope usage, lease time, rogue devices','shorten lease time and expand scope in change control','one VLAN still failing','IP helper missing on new SVI','add helper address, document VLAN checklist'],
 ['DNS records wrong after migration','internal names resolve to old IP','which server answers, zone records, TTL','correct the A record and lower TTL before next change','some clients cached old answer','long TTL from before migration','plan TTL reduction before future migrations'],
 ['Printer fleet offline','all printers on floor 2 greyed out','print server service, switch VLAN, printer IPs','restart spooler after clearing stuck job, verify test page','one printer still offline','static IP conflict with a laptop','reserve printer IPs in DHCP, label devices'],
 ['MFA push bombing reports','users getting unexpected prompts','sign-in logs, source IPs, password spray pattern','force password reset + revoke sessions for targeted users','one user approved a prompt','user fatigue / social engineering','number matching MFA, user training, alert on repeated prompts'],
 ['Backup job failing nightly','backup console red for 3 days','target space, credentials, error code','fix expired backup service account password properly via vault','restore test fails','backup files corrupted on target','weekly restore tests, immutable copy, alert on first failure'],
 ['Slow logons every morning','20-minute logons at 9am','GPO processing, profile size, DC replication','fix the GPO drive mapping to a dead server','one OU still slow','huge roaming profile','redirect folders, quota, profile cleanup policy'],
 ['Certificate warning on intranet','browser says not trusted','expiry, chain, hostname, clock','renew and bind the correct certificate','mobile devices still warn','missing intermediate CA on server','install full chain, monitor expiry centrally'],
 ['Teams calls dropping','audio cuts every few minutes','packet loss, Wi-Fi roaming, QoS, ISP link','fix duplex mismatch on the uplink port','one meeting room still bad','USB headset driver','standardise headsets, test room weekly'],
 ['Server disk filling fast','C: drive 99% full','largest folders, log growth, update cache','archive logs per policy, expand volume in window','growth returns in a week','debug logging left on','turn off debug, alert at 80%, log rotation'],
 ['Account lockouts spreading','many users locked out hourly','4740 caller computers, saved credentials','find and fix the stale service credential','one executive still locked','phone with old password','update mobile mail password, teach password-change checklist'],
 ['Patch reboot loop','servers rebooting repeatedly','update history, pending reboot flags, event logs','pause rollout, remove the faulty update in test ring','one server stuck at configuring','corrupted component store','DISM/SFC repair, staged rings with health gates'],
 ['Cloud costs spiking','bill doubled this month','cost explorer by service/tag, idle resources','stop idle dev VMs and snapshot before delete','storage still growing','unattached disks and old snapshots','tagging policy, lifecycle rules, budget alerts'],
 ['Intune devices non-compliant','fleet shows non-compliant overnight','policy change, OS version, encryption state','fix the policy setting that no device can meet','one model still failing','TPM firmware old','firmware update campaign, compliance grace period'],
 ['Shared drive permissions wrong','everyone can see HR folder','share vs NTFS, group nesting, inheritance','remove broad group, grant HR group only, verify','one manager still denied','deny entry inherited','audit ACLs quarterly, least privilege reviews'],
 ['Internet slow for whole office','speed tests at 5% of plan','ISP link, firewall throughput, top talkers','stop the backup job saturating uplink in business hours','uploads still slow','QoS policy misconfigured','schedule backups off-hours, QoS for voice first'],
 ['Linux service crash-looping','app restarts every minute','journalctl, config change, disk/memory','fix the bad config value from last deploy','memory grows until OOM','memory leak in new version','rollback, alert on restart count, staging tests'],
 ['Time drift breaking logons','Kerberos errors on several PCs','NTP source, DC time, VM host time','point clients to domain hierarchy NTP','one VM still drifting','host time sync fighting guest','disable host sync for DCs, monitor offset'],
 ['Phishing wave in inboxes','many users received fake invoice','message trace, sender domain, clicks reported','purge message tenant-wide, block sender domain','one user entered credentials','credential harvest page','reset + revoke sessions, mailbox rule check, training'],
 ['Switch stack member down','half the floor offline','stack status, power, uplink state','reseat/replace failed member with spare, verify stack','some ports still err-disabled','port-security violation','review port-security, label patching, spare hardware']];
var INC_CONTEXTS=['head office','branch office','remote team','Monday morning'];
var INCIDENTS=[];
INC_FAMILIES.forEach(function(f,fi){INC_CONTEXTS.forEach(function(ctx,ci){
 INCIDENTS.push({title:'Incident '+(INCIDENTS.length+1)+' · '+f[0]+' ('+ctx+')',stages:[
  {t:'Stage 1 — '+f[0]+' at '+ctx+': users report '+f[1]+'.',opts:[['Check '+f[2]+' first',1],['Reboot everything immediately',0],['Tell users to wait until tomorrow',0]],why:'Evidence first: scope, '+f[2]+'.'},
  {t:'Stage 2 — Evidence points to the cause. Safest fix?',opts:[['Make a broad untested change for everyone',0],['Apply the safe fix: '+f[3],1],['Give users admin rights as a workaround',0]],why:'Safe, reversible fix, then verify: '+f[3]+'.'},
  {t:'Stage 3 — Mostly recovered, but '+f[4]+'.',opts:[['Close the incident as resolved',0],['Narrow the remaining scope and check that group specifically',1],['Reinstall everything for everyone',0]],why:'Partial recovery is not resolved — narrow the remaining scope.'},
  {t:'Stage 4 — Root cause: '+f[5]+'. Prevent recurrence?',opts:[[f[6].charAt(0).toUpperCase()+f[6].slice(1),1],['Blame the vendor and close',0],['Disable monitoring alerts',0]],why:'Fix the cause, add early warning, document: '+f[6]+'.'}]});
});});
var INC=INCIDENTS[0].stages;
var incStep=0,incScore=0,incIdx=0;
function renderInc(){
 var box=$('#pro-inc');if(!box)return;
 INC=INCIDENTS[incIdx].stages;
 if(incStep>=INC.length){box.innerHTML='<p class="dev-question">🏁 Incident complete — score '+incScore+' / '+INC.length+'</p><p>Good incident work: evidence → safe fix → verify → prevent recurrence.</p><button id="pro-inc-reset">Play again</button> <button id="pro-inc-random2">🎲 Random incident</button>';$('#pro-inc-reset').onclick=function(){incStep=0;incScore=0;renderInc()};$('#pro-inc-random2').onclick=function(){incIdx=Math.floor(Math.random()*INCIDENTS.length);incStep=0;incScore=0;var p=$('#pro-inc-picker');if(p)p.value=incIdx;renderInc()};return}
 var s=INC[incStep];
 box.innerHTML='<p class="muted">'+esc(INCIDENTS[incIdx].title)+'</p><p class="dev-question">'+esc(s.t)+'</p>'+s.opts.map(function(o,i){return '<button class="dev-opt" data-i="'+i+'">'+esc(o[0])+'</button>'}).join('')+'<p class="dev-feedback" id="pro-inc-fb" aria-live="polite"></p>';
 Array.prototype.forEach.call(box.querySelectorAll('.dev-opt'),function(b){b.onclick=function(){
  var ok=s.opts[+b.dataset.i][1]===1;if(ok)incScore++;
  $('#pro-inc-fb').innerHTML=(ok?'✅ ':'❌ ')+esc(s.why)+' <button id="pro-inc-next">Next →</button>';
  Array.prototype.forEach.call(box.querySelectorAll('.dev-opt'),function(x){x.disabled=true});
  $('#pro-inc-next').onclick=function(){incStep++;renderInc()};}});
}

/* 6. Cert exam simulator (original questions) */
/* 125-question bank: 25 original topics x 5 question frames (generated
   practice variations, labelled in UI). Sessions draw 20 questions. */
var EXAM_TOPICS=[
 ['Networking','A PC has 169.254.x.x. What does that tell you?','DHCP failed — APIPA self-assigned address',['It has a public IP','DNS is working','The gateway is 169.254.0.1']],
 ['Networking','Which device forwards between different IP networks?','Router',['Hub','Repeater','Patch panel']],
 ['Networking','First test when one PC cannot reach the gateway?','Check link, IP address and mask on that PC',['Replace the core switch','Change DNS for everyone','Reboot the server']],
 ['Networking','What does a /26 prefix give you?','64 addresses, 62 usable hosts',['26 usable hosts','256 usable hosts','2 usable hosts']],
 ['Networking','ARP does what?','Maps an IPv4 address to a MAC address on the local network',['Encrypts traffic','Assigns IP addresses','Resolves domain names']],
 ['Identity','Locked-out user reports a password they did not change. Best first step?','Reset password, revoke sessions, check sign-in logs',['Unlock and ignore','Disable MFA','Delete the account']],
 ['Identity','Conditional Access can require…','MFA and a compliant device',['Only a password','A faster PC','Local admin rights']],
 ['Identity','Event 4740 on a domain controller tells you…','The caller computer that caused the lockout',['The user password','The Wi-Fi channel','Disk health']],
 ['Identity','Least privilege means…','Only the permissions needed for the job',['Everyone is admin','No passwords','Public storage by default']],
 ['Windows','Which tool shows failed logons on a Windows server?','Event Viewer Security log, event 4625',['Disk Cleanup','Notepad','Paint']],
 ['Windows','GPO not applying — first checks?','gpupdate, gpresult, OU link and security filtering',['Reinstall Windows','Disable the firewall','Change the wallpaper']],
 ['Windows','A service keeps stopping. First evidence?','Event Viewer around the stop time + service dependencies',['Delete the service','Format the disk','Disable antivirus']],
 ['Windows','Share permission allows but NTFS denies. Result over the network?','Access denied — most restrictive wins',['Full access','Read only always','Admin access']],
 ['Linux','Which command shows one service log?','journalctl -u servicename',['ls -la /','ping localhost','cat /etc/hosts']],
 ['Linux','chmod 640 means…','Owner read/write, group read, others none',['Everyone full access','Owner execute only','No permissions']],
 ['Linux','Disk full on Linux — first commands?','df -h then du to find the largest folders',['rm -rf /','chmod 777 /','reboot immediately']],
 ['Linux','Which file shows local name mappings?','/etc/hosts',['/etc/passwd','/var/log/syslog','/boot/grub.cfg']],
 ['Security','User entered their password on a phishing page. First actions?','Reset password, revoke sessions, check mailbox rules and sign-ins',['Wait and see','Reply to the phisher','Turn off antivirus']],
 ['Security','SPF, DKIM and DMARC help prevent…','Email spoofing of your domain',['Disk failure','Slow Wi-Fi','Printer jams']],
 ['Security','Best backup rule?','3-2-1 with tested restores, one copy offline/immutable',['One USB drive in the server','Backups never tested','Sync folder only']],
 ['Security','Unknown USB stick found in car park. Correct action?','Do not plug it in; hand to IT/security',['Plug in to see owner','Use it for backups','Give it to a user']],
 ['Cloud','Before deleting a cloud resource, you should…','Check dependencies, owner/tags and backup or snapshot',['Delete first, ask later','Disable billing alerts','Share admin keys']],
 ['Cloud','A public storage bucket with company files is…','A data exposure risk — make private, use signed access',['Fine if unnamed','Required for backups','Faster and safe']],
 ['M365','Shared mailbox needs…','Delegated access, not a shared password',['Everyone knows the password','MFA disabled','A personal account']],
 ['M365','Mail flow broken after DNS change. Check first?','MX, SPF, DKIM, DMARC records and message trace',['Printer settings','Monitor cables','User wallpaper']]];
var EXAM_FRAMES=['','Exam scenario: ','A junior asks you: ','Best practice check: ','During troubleshooting: '];
var EXAM_BANK=[];
EXAM_TOPICS.forEach(function(t){EXAM_FRAMES.forEach(function(fr,fi){
 var opts=[t[2]].concat(t[3]);var rot=fi%4;opts=opts.slice(rot).concat(opts.slice(0,rot));
 EXAM_BANK.push({d:t[0],q:fr+t[1],o:opts,a:opts.indexOf(t[2])});});});
var EXAM=EXAM_BANK.slice(0,20);
var examIdx=0,examAns=[],examTimer=null,examLeft=0;
function renderExam(){
 var box=$('#pro-exam');if(!box)return;
 if(examIdx>=EXAM.length){
  clearInterval(examTimer);
  var byDom={},score=0;
  EXAM.forEach(function(q,i){byDom[q.d]=byDom[q.d]||{ok:0,n:0};byDom[q.d].n++;if(examAns[i]===q.a){byDom[q.d].ok++;score++}});
  box.innerHTML='<p class="dev-question">🏁 Score '+score+' / '+EXAM.length+' ('+Math.round(score/EXAM.length*100)+'%)</p>'+
   Object.keys(byDom).map(function(d){return '<div class="dev-weak-row"><span>'+esc(d)+'</span><b>'+byDom[d].ok+'/'+byDom[d].n+'</b></div>'}).join('')+
   '<p class="muted">Original practice questions — not real exam questions, not a pass guarantee. Study your weakest domain next.</p><button id="pro-exam-reset">Retake</button>';
  $('#pro-exam-reset').onclick=function(){examIdx=0;examAns=[];startExam()};return;
 }
 var q=EXAM[examIdx];
 box.innerHTML='<p class="muted">Question '+(examIdx+1)+' / '+EXAM.length+' · '+esc(q.d)+' · ⏱ <span id="pro-exam-clock">'+examLeft+'s</span></p><p class="dev-question">'+esc(q.q)+'</p>'+
  q.o.map(function(o,i){return '<button class="dev-opt" data-i="'+i+'">'+esc(o)+'</button>'}).join('');
 Array.prototype.forEach.call(box.querySelectorAll('.dev-opt'),function(b){b.onclick=function(){examAns[examIdx]=+b.dataset.i;examIdx++;renderExam()}});
}
function startExam(){
 var pool=EXAM_BANK.slice();
 for(var i=pool.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var tmp=pool[i];pool[i]=pool[j];pool[j]=tmp}
 EXAM=pool.slice(0,20);
 examIdx=0;examAns=[];examLeft=EXAM.length*45;clearInterval(examTimer);
 examTimer=setInterval(function(){examLeft--;var c=$('#pro-exam-clock');if(c)c.textContent=examLeft+'s';if(examLeft<=0){examIdx=EXAM.length;renderExam()}},1000);
 renderExam();
}

function render(){
 var host=document.createElement('section');host.id='pro-tools';host.className='dev-tools home-section';
 host.innerHTML='<p class="eyebrow">PRO PRACTICE STUDIO</p><h2>🛠 Pro practice studio</h2>'+
 '<p class="dev-note">Six hands-on simulators: read packets, test identity policies, analyse logs, validate configs, run an incident, and sit a timed exam. Everything is simulated and original — nothing touches your real machine or network.</p>'+
 '<div class="dev-grid">'+
 '<section class="dev-card dev-wide"><h3>🦈 Packet capture viewer</h3><p><b>120 simulated packets</b> (10 sessions). Filter like Wireshark, click a packet to see its layers.</p><label>Display filter <input id="pro-pkt-filter" placeholder="dns, tcp, tls, 8.8.8.8…"></label><div class="pro-table-wrap"><table class="pro-table"><thead><tr><th>No.</th><th>Time</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Info</th></tr></thead><tbody id="pro-pkt-body"></tbody></table></div><p class="dev-feedback" id="pro-pkt-detail" aria-live="polite">Click a packet row.</p></section>'+
 '<section class="dev-card"><h3>🪪 AD / Entra simulator</h3><p><b>120 sign-in scenarios</b> — load one or set the controls yourself.</p><label>Scenario <select id="pro-ad-preset"></select></label><button id="pro-ad-load">Load scenario</button><label>User <select id="pro-ad-user"><option>alice@company.example</option><option>bob@company.example</option><option value="disabled">disabled-user@company.example</option></select></label><label>Device <select id="pro-ad-device"><option value="managed">Managed / compliant</option><option value="unmanaged">Unmanaged personal</option></select></label><label>Location <select id="pro-ad-loc"><option value="office">Office</option><option value="home">Home</option><option value="risky">Risky / unusual country</option></select></label><label><input type="checkbox" id="pro-ad-mfa" checked> MFA registered</label><label>App <select id="pro-ad-app"><option value="standard">Standard app</option><option value="sensitive">Sensitive app (HR/finance)</option></select></label><label>Sign-in risk <select id="pro-ad-risk"><option value="low">Low</option><option value="high">High</option></select></label><label><input type="checkbox" id="pro-ad-ca" checked> Conditional Access: require MFA + compliant device</label><button id="pro-ad-go">Evaluate sign-in</button><p class="dev-feedback" id="pro-ad-out" aria-live="polite"></p></section>'+
 '<section class="dev-card"><h3>📜 Log analyzer</h3><p><b>120 fictional sample logs</b> or paste your own. Analysis stays in your browser.</p><label>Sample <select id="pro-log-picker"></select></label><button id="pro-log-load">Load sample</button><textarea id="pro-log-in" rows="6" aria-label="Log text"></textarea><button id="pro-log-sample">Load sample log</button><button id="pro-log-go">Analyse</button><p class="dev-feedback" id="pro-log-out" aria-live="polite"></p></section>'+
 '<section class="dev-card"><h3>✅ Config validator</h3><p><b>120 sample configs</b> (40 Cisco / 40 PowerShell / 40 YAML) or paste your own.</p><label>Sample <select id="pro-cfg-picker"></select></label><button id="pro-cfg-load">Load sample</button><label>Type <select id="pro-cfg-type"><option value="cisco">Cisco IOS</option><option value="powershell">PowerShell</option><option value="yaml">YAML</option></select></label><textarea id="pro-cfg-in" rows="6" aria-label="Config text"></textarea><button id="pro-cfg-sample">Load sample</button><button id="pro-cfg-go">Validate</button><p class="dev-feedback" id="pro-cfg-out" aria-live="polite"></p></section>'+
 '<section class="dev-card"><h3>🚨 Incident timeline game</h3><p><b>100 incidents</b> (25 families × 4 contexts, generated practice variations).</p><label>Incident <select id="pro-inc-picker"></select></label><button id="pro-inc-random">🎲 Random</button><div id="pro-inc"></div></section>'+
 '<section class="dev-card"><h3>🎓 Cert exam simulator</h3><p><b>125-question bank</b> (25 topics × 5 frames, generated practice variations). Each session draws 20 original questions, 45 seconds each, domain scores at the end.</p><div id="pro-exam"><button id="pro-exam-start">Start timed exam</button></div></section>'+
 '</div>';
 var dev=$('#dev-tools'),home=$('#home')||document.body;
 if(dev&&dev.parentNode)dev.parentNode.insertBefore(host,dev.nextSibling);
 else{var f=home.querySelector('footer');if(f)home.insertBefore(host,f);else home.appendChild(host)}
 renderPkts();
 $('#pro-pkt-filter').oninput=renderPkts;
 $('#pro-ad-preset').innerHTML=AD_SCENARIOS.map(function(s,i){return '<option value="'+i+'">Scenario '+(i+1)+' · '+esc(s.user)+' · '+s.device+' · '+s.loc+' · '+s.app+' app · '+s.risk+' risk</option>'}).join('');
 $('#pro-ad-load').onclick=loadAdScenario;
 $('#pro-log-picker').innerHTML=LOG_SAMPLES.map(function(s,i){return '<option value="'+i+'">'+esc(s.label)+'</option>'}).join('');
 $('#pro-log-load').onclick=function(){$('#pro-log-in').value=LOG_SAMPLES[+$('#pro-log-picker').value].text;analyzeLog()};
 $('#pro-cfg-picker').innerHTML=CFG_SAMPLES.map(function(s,i){return '<option value="'+i+'">'+esc(s.label)+'</option>'}).join('');
 $('#pro-cfg-load').onclick=function(){var s=CFG_SAMPLES[+$('#pro-cfg-picker').value];$('#pro-cfg-type').value=s.type;$('#pro-cfg-in').value=s.text;validateCfg()};
 $('#pro-inc-picker').innerHTML=INCIDENTS.map(function(s,i){return '<option value="'+i+'">'+esc(s.title)+'</option>'}).join('');
 $('#pro-inc-picker').onchange=function(){incIdx=+this.value;incStep=0;incScore=0;renderInc()};
 $('#pro-inc-random').onclick=function(){incIdx=Math.floor(Math.random()*INCIDENTS.length);$('#pro-inc-picker').value=incIdx;incStep=0;incScore=0;renderInc()};
 $('#pro-ad-go').onclick=evalSignIn;
 $('#pro-log-sample').onclick=function(){$('#pro-log-in').value='09:01 Event 4625 failed logon user=alice source=203.0.113.9\n09:02 Event 4625 failed logon user=alice source=203.0.113.9\n09:03 Disk C: 98% full — no space left for logs\n09:04 DNS timeout resolving mail.company.example\n09:05 Service spooler failed to start'};
 $('#pro-log-go').onclick=analyzeLog;
 $('#pro-cfg-sample').onclick=function(){var t=$('#pro-cfg-type').value;$('#pro-cfg-in').value=t==='cisco'?'hostname SW1\nenable password cisco123\ninterface Vlan10\n ip address 192.168.10.2 255.255.255.0':t==='powershell'?'$pw = ConvertTo-SecureString "P@ssw0rd" -AsPlainText -Force\nRemove-Item C:\\Old -Recurse -Force':'apiVersion: v1\nkind: ConfigMap\ndata:\n\tpassword: hunter2'};
 $('#pro-cfg-go').onclick=validateCfg;
 renderInc();
 $('#pro-exam-start').onclick=startExam;
}


/* Phone: minimize ALL sticky top bars while scrolling down, restore on scroll up */
function installScrollMin(){
 if(document.body.dataset.scrollMin)return;document.body.dataset.scrollMin='1';
 var lastY=window.scrollY,ticking=false;
 function update(){
  ticking=false;
  var y=window.scrollY,dy=y-lastY;
  if(window.innerWidth<=760){
   if(y>140&&dy>6)document.body.classList.add('sticky-min');
   else if(y<80||dy<-6)document.body.classList.remove('sticky-min');
  }else document.body.classList.remove('sticky-min');
  lastY=y;
 }
 window.addEventListener('scroll',function(){
  if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
 window.addEventListener('resize',update);
}

/* Clean navigation: one-row sticky finder for every section + card jumps */
function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function goTo(el){
 if(!el)return;
 if(el.offsetParent===null&&document.body.classList.contains('simple-home')){
  var t=$('#simpleToggle');if(t)t.click();
 }
 setTimeout(function(){var far=Math.abs(el.getBoundingClientRect().top)>1500;
  el.scrollIntoView({behavior:far?'instant':'smooth',block:'start'});
  el.classList.add('nav-flash');setTimeout(function(){el.classList.remove('nav-flash')},1600);},30);
}
function installCleanNav(){
 var nav=$('#quickNav');if(!nav||nav.dataset.clean)return;
 nav.dataset.clean='1';
 var toggle=$('#simpleToggle');
 var links=[
  ['#startHere','🌱 Start here','beginner new first'],
  ['#programSection','🎓 Courses','program levels'],
  ['#catalogSection','🔎 Find a lesson','search library topics'],
  ['#dev-tools','🧭 Practice tools','ticket simulator command playground network builder subnet interview mock weak topics explain beginner'],
  ['#pro-tools','🛠 Pro studio','packet capture wireshark ad entra log analyzer config validator incident exam simulator'],
  ['#cheatSection','⌨️ Cheat sheets','commands ports copy download'],
  ['#checklistSection','✅ Checklists','real world steps'],
  ['#officialLabs','🧪 Official labs','cisco microsoft vendor'],
  ['#practiceSection','🧪 Troubleshooting lab','diagnostic scenario'],
  ['#handsOnSection','🖥 Hands-on labs','lab library'],
  ['#certSection','🏅 Certifications','exam paths ccna az'],
  ['#fullTimeSection','📅 140-week plan','pathway schedule'],
  ['#glossarySection','📖 Glossary','words terms meaning'],
  ['#interviewSection','💼 Interviews','jobs questions 8000']];
 nav.innerHTML='<label class="qnav-find"><span aria-hidden="true">⌕</span><input id="qnavFind" type="search" placeholder="Find a section… packet, ticket, cheat" aria-label="Find a section"></label>'+
  '<div class="qnav-row" role="list">'+links.map(function(l){
   return '<a role="listitem" href="'+l[0]+'" data-qnav="'+l[0]+'" data-find="'+esc((l[1]+' '+l[2]).toLowerCase())+'">'+l[1]+'</a>'}).join('')+'</div>';
 if(toggle)nav.appendChild(toggle);
 Array.prototype.forEach.call(nav.querySelectorAll('[data-qnav]'),function(a){
  a.onclick=function(e){e.preventDefault();goTo($(a.dataset.qnav))};});
 var find=$('#qnavFind');
 find.oninput=function(){var q=find.value.trim().toLowerCase();
  Array.prototype.forEach.call(nav.querySelectorAll('[data-qnav]'),function(a){
   a.hidden=!!q&&a.dataset.find.indexOf(q)<0;});};
 find.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();
  var first=nav.querySelector('[data-qnav]:not([hidden])');if(first)first.click();}};
 /* active section highlight */
 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){entries.forEach(function(en){
   if(en.isIntersecting){Array.prototype.forEach.call(nav.querySelectorAll('[data-qnav]'),function(a){
    a.classList.toggle('active',a.dataset.qnav==='#'+en.target.id);});}});},
   {rootMargin:'-30% 0px -60% 0px'});
  links.forEach(function(l){var el=$(l[0]);if(el)io.observe(el)});
 }
 /* jump chips inside Practice tools + Pro studio */
 ['#dev-tools','#pro-tools'].forEach(function(sel){
  var sec=$(sel);if(!sec||sec.querySelector('.card-jumps'))return;
  var cards=sec.querySelectorAll('.dev-card');if(!cards.length)return;
  var row=document.createElement('nav');row.className='card-jumps';
  row.setAttribute('aria-label','Jump to a tool in this section');
  row.innerHTML='<span>Jump to:</span>'+Array.prototype.map.call(cards,function(c){
   var h=c.querySelector('h3');var name=h?h.textContent.trim():'Tool';
   if(!c.id)c.id=sel.slice(1)+'-'+slug(name);
   return '<button type="button" data-jump="#'+c.id+'">'+esc(name)+'</button>'}).join('');
  var grid=sec.querySelector('.dev-grid');sec.insertBefore(row,grid);
  Array.prototype.forEach.call(row.querySelectorAll('[data-jump]'),function(b){
   b.onclick=function(){goTo($(b.dataset.jump))};});
 });
 /* back to top */
 if(!$('#backTop')){
  var bt=document.createElement('button');bt.id='backTop';bt.type='button';
  bt.textContent='↑ Top';bt.setAttribute('aria-label','Back to top');bt.hidden=true;
  bt.onclick=function(){window.scrollTo({top:0,behavior:window.scrollY>1500?'instant':'smooth'})};
  document.body.appendChild(bt);
  window.addEventListener('scroll',function(){bt.hidden=window.scrollY<600},{passive:true});
 }
}

function init(){installHeaderMin();installScrollMin();if(!$('#pro-tools'))render();installCleanNav();setTimeout(installCleanNav,400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,50)});else setTimeout(init,50);
})();
