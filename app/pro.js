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
function renderPkts(){
 var f=($('#pro-pkt-filter').value||'').toLowerCase().trim();
 var rows=PKTS.filter(function(p){return !f||(p.proto+' '+p.src+' '+p.dst+' '+p.info).toLowerCase().indexOf(f)>-1});
 $('#pro-pkt-body').innerHTML=rows.map(function(p){return '<tr tabindex="0" data-n="'+p.n+'"><td>'+p.n+'</td><td>'+p.t+'</td><td>'+p.src+'</td><td>'+p.dst+'</td><td><b>'+p.proto+'</b></td><td>'+esc(p.info)+'</td></tr>'}).join('')||'<tr><td colspan="6">No packets match. Try: dns, tcp, 8.8.8.8, tls</td></tr>';
 Array.prototype.forEach.call($('#pro-pkt-body').querySelectorAll('tr[data-n]'),function(tr){
  function show(){var p=PKTS[+tr.dataset.n-1];$('#pro-pkt-detail').innerHTML='<b>Packet '+p.n+' · '+p.proto+'</b><br>'+esc(p.layers)+'<br><span class="muted">Simulated teaching capture — not a real network trace.</span>'}
  tr.onclick=show;tr.onkeydown=function(e){if(e.key==='Enter')show()}});
}

/* 2. AD / Entra simulator */
function evalSignIn(){
 var user=$('#pro-ad-user').value,mfa=$('#pro-ad-mfa').checked,ca=$('#pro-ad-ca').checked,dev=$('#pro-ad-device').value,loc=$('#pro-ad-loc').value;
 var out=[];
 if(user==='disabled'){out.push('❌ Blocked: account is disabled in the directory. No policy can allow it.')}
 else{
  if(ca&&dev==='unmanaged')out.push('❌ Blocked by Conditional Access: policy requires a compliant/managed device.');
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
 [/error|exception|fatal/i,'❗ Errors present — read the first error, not the last; later lines are often fallout.']];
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

/* 5. Incident timeline game */
var INC=[
 {t:'09:02 — Monitoring: email queue growing, users report Outlook stuck in Outbox.',opts:[['Check service health + queue + recent changes first',1],['Reboot the mail server immediately',0],['Tell users to wait until tomorrow',0]],why:'Evidence first: scope, service health, queue depth, last change.'},
 {t:'09:10 — Queue is on one server; disk 98% full with old logs.',opts:[['Delete random files to free space fast',0],['Free space safely (archive logs per policy), watch queue drain',1],['Add users to local admins',0]],why:'Safe, reversible fix + verify the queue actually drains.'},
 {t:'09:25 — Queue draining, but one department still cannot send.',opts:[['Close the incident as resolved',0],['Check that department: permissions, connector, DNS records',1],['Reinstall Outlook for everyone',0]],why:'Partial recovery is not resolved — narrow the remaining scope.'},
 {t:'09:45 — Root cause: log rotation job failed after an update.',opts:[['Fix rotation, add disk alert at 80%, write post-incident notes',1],['Blame the update vendor and close',0],['Disable monitoring alerts',0]],why:'Fix the cause, add early warning, document for the next person.'}];
var incStep=0,incScore=0;
function renderInc(){
 var box=$('#pro-inc');if(!box)return;
 if(incStep>=INC.length){box.innerHTML='<p class="dev-question">🏁 Incident complete — score '+incScore+' / '+INC.length+'</p><p>Good incident work: evidence → safe fix → verify → prevent recurrence.</p><button id="pro-inc-reset">Play again</button>';$('#pro-inc-reset').onclick=function(){incStep=0;incScore=0;renderInc()};return}
 var s=INC[incStep];
 box.innerHTML='<p class="dev-question">'+esc(s.t)+'</p>'+s.opts.map(function(o,i){return '<button class="dev-opt" data-i="'+i+'">'+esc(o[0])+'</button>'}).join('')+'<p class="dev-feedback" id="pro-inc-fb" aria-live="polite"></p>';
 Array.prototype.forEach.call(box.querySelectorAll('.dev-opt'),function(b){b.onclick=function(){
  var ok=s.opts[+b.dataset.i][1]===1;if(ok)incScore++;
  $('#pro-inc-fb').innerHTML=(ok?'✅ ':'❌ ')+esc(s.why)+' <button id="pro-inc-next">Next →</button>';
  Array.prototype.forEach.call(box.querySelectorAll('.dev-opt'),function(x){x.disabled=true});
  $('#pro-inc-next').onclick=function(){incStep++;renderInc()};}});
}

/* 6. Cert exam simulator (original questions) */
var EXAM=[
 {d:'Networking',q:'A PC has 169.254.x.x. What does that tell you?',o:['DHCP failed — APIPA self-assigned address','It has a public IP','DNS is working','The gateway is 169.254.0.1'],a:0},
 {d:'Networking',q:'Which device forwards between different IP networks?',o:['Hub','Router','Repeater','Patch panel'],a:1},
 {d:'Identity',q:'Best first step for a locked-out user reporting a password they did not change?',o:['Unlock and ignore','Reset password, revoke sessions, check sign-in logs','Disable MFA','Delete the account'],a:1},
 {d:'Identity',q:'Conditional Access can require…',o:['Only a password','MFA and a compliant device','A faster PC','Local admin rights'],a:1},
 {d:'Windows',q:'Which tool shows failed logons on a Windows server?',o:['Event Viewer (Security log, 4625)','Disk Cleanup','Notepad','Paint'],a:0},
 {d:'Windows',q:'GPO not applying — first checks?',o:['gpupdate /force, gpresult, OU link + security filtering','Reinstall Windows','Disable the firewall','Change the wallpaper'],a:0},
 {d:'Linux',q:'Which command shows a failed systemd service log?',o:['journalctl -u servicename','ls -la /','ping localhost','cat /etc/hosts'],a:0},
 {d:'Linux',q:'chmod 640 means…',o:['Everyone full access','Owner read/write, group read, others none','Owner execute only','No permissions'],a:1},
 {d:'Security',q:'User clicked a phishing link and entered their password. First actions?',o:['Wait and see','Reset password, revoke sessions, check mailbox rules + sign-ins','Reply to the phisher','Turn off antivirus'],a:1},
 {d:'Security',q:'SPF, DKIM and DMARC help prevent…',o:['Disk failure','Email spoofing of your domain','Slow Wi-Fi','Printer jams'],a:1},
 {d:'Cloud',q:'Before deleting a cloud resource, you should…',o:['Check dependencies, tags/owner and backup/snapshot','Delete first, ask later','Disable billing alerts','Share admin keys'],a:0},
 {d:'Cloud',q:'Least privilege means…',o:['Everyone is admin','Only the permissions needed for the job','No passwords','Public storage by default'],a:1}];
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
 examIdx=0;examAns=[];examLeft=EXAM.length*45;clearInterval(examTimer);
 examTimer=setInterval(function(){examLeft--;var c=$('#pro-exam-clock');if(c)c.textContent=examLeft+'s';if(examLeft<=0){examIdx=EXAM.length;renderExam()}},1000);
 renderExam();
}

function render(){
 var host=document.createElement('section');host.id='pro-tools';host.className='dev-tools home-section';
 host.innerHTML='<p class="eyebrow">PRO PRACTICE STUDIO</p><h2>🛠 Pro practice studio</h2>'+
 '<p class="dev-note">Six hands-on simulators: read packets, test identity policies, analyse logs, validate configs, run an incident, and sit a timed exam. Everything is simulated and original — nothing touches your real machine or network.</p>'+
 '<div class="dev-grid">'+
 '<section class="dev-card dev-wide"><h3>🦈 Packet capture viewer</h3><p>Filter like Wireshark, click a packet to see its layers.</p><label>Display filter <input id="pro-pkt-filter" placeholder="dns, tcp, tls, 8.8.8.8…"></label><div class="pro-table-wrap"><table class="pro-table"><thead><tr><th>No.</th><th>Time</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Info</th></tr></thead><tbody id="pro-pkt-body"></tbody></table></div><p class="dev-feedback" id="pro-pkt-detail" aria-live="polite">Click a packet row.</p></section>'+
 '<section class="dev-card"><h3>🪪 AD / Entra simulator</h3><label>User <select id="pro-ad-user"><option>alice@company.example</option><option>bob@company.example</option><option value="disabled">disabled-user@company.example</option></select></label><label>Device <select id="pro-ad-device"><option value="managed">Managed / compliant</option><option value="unmanaged">Unmanaged personal</option></select></label><label>Location <select id="pro-ad-loc"><option value="office">Office</option><option value="home">Home</option><option value="risky">Risky / unusual country</option></select></label><label><input type="checkbox" id="pro-ad-mfa" checked> MFA registered</label><label><input type="checkbox" id="pro-ad-ca" checked> Conditional Access: require MFA + compliant device</label><button id="pro-ad-go">Evaluate sign-in</button><p class="dev-feedback" id="pro-ad-out" aria-live="polite"></p></section>'+
 '<section class="dev-card"><h3>📜 Log analyzer</h3><p>Paste a log (sample is fictional). Analysis stays in your browser.</p><textarea id="pro-log-in" rows="6" aria-label="Log text"></textarea><button id="pro-log-sample">Load sample log</button><button id="pro-log-go">Analyse</button><p class="dev-feedback" id="pro-log-out" aria-live="polite"></p></section>'+
 '<section class="dev-card"><h3>✅ Config validator</h3><label>Type <select id="pro-cfg-type"><option value="cisco">Cisco IOS</option><option value="powershell">PowerShell</option><option value="yaml">YAML</option></select></label><textarea id="pro-cfg-in" rows="6" aria-label="Config text"></textarea><button id="pro-cfg-sample">Load sample</button><button id="pro-cfg-go">Validate</button><p class="dev-feedback" id="pro-cfg-out" aria-live="polite"></p></section>'+
 '<section class="dev-card"><h3>🚨 Incident timeline game</h3><div id="pro-inc"></div></section>'+
 '<section class="dev-card"><h3>🎓 Cert exam simulator</h3><p>12 original questions, 45 seconds each, domain scores at the end.</p><div id="pro-exam"><button id="pro-exam-start">Start timed exam</button></div></section>'+
 '</div>';
 var dev=$('#dev-tools'),home=$('#home')||document.body;
 if(dev&&dev.parentNode)dev.parentNode.insertBefore(host,dev.nextSibling);
 else{var f=home.querySelector('footer');if(f)home.insertBefore(host,f);else home.appendChild(host)}
 renderPkts();
 $('#pro-pkt-filter').oninput=renderPkts;
 $('#pro-ad-go').onclick=evalSignIn;
 $('#pro-log-sample').onclick=function(){$('#pro-log-in').value='09:01 Event 4625 failed logon user=alice source=203.0.113.9\n09:02 Event 4625 failed logon user=alice source=203.0.113.9\n09:03 Disk C: 98% full — no space left for logs\n09:04 DNS timeout resolving mail.company.example\n09:05 Service spooler failed to start'};
 $('#pro-log-go').onclick=analyzeLog;
 $('#pro-cfg-sample').onclick=function(){var t=$('#pro-cfg-type').value;$('#pro-cfg-in').value=t==='cisco'?'hostname SW1\nenable password cisco123\ninterface Vlan10\n ip address 192.168.10.2 255.255.255.0':t==='powershell'?'$pw = ConvertTo-SecureString "P@ssw0rd" -AsPlainText -Force\nRemove-Item C:\\Old -Recurse -Force':'apiVersion: v1\nkind: ConfigMap\ndata:\n\tpassword: hunter2'};
 $('#pro-cfg-go').onclick=validateCfg;
 renderInc();
 $('#pro-exam-start').onclick=startExam;
}
function init(){installHeaderMin();if(!$('#pro-tools'))render()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,50)});else setTimeout(init,50);
})();
