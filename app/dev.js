/* Sysadmin Academy dev preview — original code/content, free, local-only.
   Approved learning tools. No accounts, tracking, copied content or fake backend. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function read(k,d){try{var v=localStorage.getItem('sysadmin-academy-'+k);return v?JSON.parse(v):d}catch(e){return d}}
function lessons(){try{return typeof LESSONS!=='undefined'?LESSONS:[]}catch(e){return[]}}
function currentLesson(){var id=read('lesson',0);return lessons()[id]||lessons()[0]||null}

/* 1. Explain like a beginner — on every lesson */
var ANALOGY={networking:'Think of it like posting a parcel: every device on the route reads the address, then hands it to the next stop. This example uses a specific route; real networks may have different devices and paths.',
security:'Think of it like a building: prove who you are, only open the doors you need, and keep a camera log of what happened.',
linux:'Think of it like a workshop: the shell is your hands, services are machines running in the background, and files are the labelled drawers.',
windows:'Think of it like an office: identity says who you are, policy is the rule book, servers provide the shared services, and logs are the sign-in book.',
workflow:'Think of it like a repair job: understand the problem, prove the cause, fix safely, test it, then write down what you did.'};
function explainHTML(l){
 if(!l)return '<p>Open a lesson first.</p>';
 var lvl=String(l.level||'Beginner');
 var nodes=(l.nodes||[]).map(function(n){return n[0]});
 var steps=(l.steps||[]).map(function(s,i){return '<li><b>Step '+(i+1)+' — '+esc(s.label)+':</b> '+esc(s.detail)+'</li>'}).join('');
 var ideas=(l.concepts||[]).slice(0,4).map(function(c){return '<li>'+esc(c)+'</li>'}).join('');
 /* Topic-specific picture from THIS lesson's own parts — never a generic track analogy. */
 var picture=nodes.length>=2
  ? 'Picture these parts in a line: <b>'+nodes.map(esc).join(' → ')+'</b>. The animation moves through them in that order. Nothing jumps over a part, and each part only does its own job.'
  : 'Picture the job from start to finish: '+(l.steps&&l.steps[0]?esc(l.steps[0].label):'start')+' first, then each step below in order, until '+(l.steps&&l.steps.length?esc(l.steps[l.steps.length-1].label):'the result')+'.';
 var head,extra='';
 if(/advanced/i.test(lvl)){
  head='Full explanation (Advanced — precise words, failure modes, verification)';
  extra='<p><b>How it can fail:</b> '+(l.mistake?esc(l.mistake):'a step is skipped or assumed.')+' Prove each step with evidence before changing anything, and verify the result from the user side, not only from the server side.</p>';
 }else if(/intermediate/i.test(lvl)){
  head='Clear explanation (Intermediate — mechanism and evidence)';
  extra='<p><b>Why the order matters:</b> each step produces the evidence the next step needs. If a result looks wrong, go back one step and check what it actually proved — do not guess ahead.</p>'+(l.mistake?'<p><b>Common trap:</b> '+esc(l.mistake)+'</p>':'');
 }else{
  head='Simple explanation (Beginner — straightforward words)';
  extra=(l.mistake?'<p><b>Beginner trap:</b> '+esc(l.mistake)+'</p>':'')+'<p><b>Now do this:</b> watch the animation slowly, say each step out loud in your own words, read the commands, then try the lab and quiz.</p>';
 }
 return '<p><b>'+head+':</b> '+esc(l.summary)+'</p> <p>'+picture+'</p> '+
  (ideas?'<p><b>Remember these:</b></p><ul>'+ideas+'</ul> ':'')+
  (steps?'<p><b>What happens, in order:</b></p><ol>'+steps+'</ol> ':'')+extra;
}
function installExplain(){
 var meta=$('.hero-meta');if(!meta||$('#dev-explain-btn'))return;
 var btn=document.createElement('button');btn.type='button';btn.className='chip-btn';btn.id='dev-explain-btn';
 btn.textContent='🧒 Explain like a beginner';btn.setAttribute('aria-expanded','false');
 meta.appendChild(btn);
 var panel=document.createElement('section');panel.id='dev-explain';panel.className='dev-explain';panel.hidden=true;
 panel.setAttribute('aria-live','polite');
 var hero=$('#hero');if(hero)hero.appendChild(panel);
 btn.onclick=function(){
  var open=panel.hidden;panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));
  if(open){var l=currentLesson();panel.innerHTML='<h3>🧒 '+(l?esc(l.title):'This lesson')+' — simple explanation</h3>'+explainHTML(l);panel.scrollIntoView({block:'nearest',behavior:'smooth'})}
 };
 var title=$('#lessonTitle');
 if(title&&window.MutationObserver)new MutationObserver(function(){if(!panel.hidden){var l=currentLesson();panel.innerHTML='<h3>🧒 '+(l?esc(l.title):'This lesson')+' — simple explanation</h3>'+explainHTML(l)}}).observe(title,{childList:true});
}

/* 2. Troubleshooting simulator — real tickets, step by step */
var TICKETS=[
 {title:'Ticket 1 · “The internet is down”',brief:'One user cannot open websites. Everyone else is fine. What do you check first?',
  steps:[
   {q:'First check?',opts:['Restart the core switch','Ask: one user or everyone? Check the cable/Wi-Fi and IP address','Reinstall Windows'],a:1,why:'Scope first. One user = local problem until proven otherwise. Never restart shared kit for one user.'},
   {q:'IP address is 169.254.x.x. Meaning?',opts:['Normal private address','APIPA — DHCP failed, no lease received','Public internet address'],a:1,why:'169.254.0.0/16 is link-local APIPA. The device asked DHCP and got no answer.'},
   {q:'Best next evidence?',opts:['Check DHCP scope/relay and switch port, then renew the lease','Change the DNS server for the whole company','Disable the firewall'],a:0,why:'Prove DHCP path: scope free addresses, relay/helper, port/VLAN — then renew and verify gateway + DNS.'}]},
 {title:'Ticket 2 · Account keeps locking out',brief:'A user unlocks, then locks again 10 minutes later. Password was changed yesterday.',
  steps:[
   {q:'Most likely cause?',opts:['The keyboard is broken','An old saved password on phone/mapped drive/service keeps retrying','Too many group policies'],a:1,why:'Repeated lockout after a password change is usually a stale credential somewhere retrying.'},
   {q:'Best evidence?',opts:['Event 4740 on the DC + caller computer name','Delete the user account','Turn off lockout policy'],a:0,why:'4740 tells you the caller machine. Fix the source, do not weaken the policy.'},
   {q:'Safe fix?',opts:['Update/remove the saved credential, then unlock and monitor','Give the user Domain Admin','Set password to never expire'],a:0,why:'Remove stale credential at source, unlock, verify no new 4740/4625 events.'}]},
 {title:'Ticket 3 · Website works by IP, not by name',brief:'ping 203.0.113.10 works. ping example.com fails. (203.0.113.0/24 is a documentation example range.)',
  steps:[
   {q:'What layer is broken?',opts:['Cable/switch','Name resolution (DNS)','The monitor'],a:1,why:'IP works, name fails = DNS path, not basic connectivity.'},
   {q:'Best command evidence?',opts:['nslookup example.com and check configured DNS server','format the disk','Restart every server'],a:0,why:'nslookup shows which server answered (or timed out) and what it returned.'},
   {q:'Likely fixes?',opts:['Correct DNS server/record, flush cache, retest name + IP','Change the user’s password','Replace the switch'],a:0,why:'Fix resolver/record, ipconfig /flushdns, then prove name and IP both work.'}]},
 {title:'Ticket 4 · New starter cannot sign in to email',brief:'Account created today. Webmail says licence or mailbox not ready. Manager wants it fixed now.',
  steps:[
   {q:'First checks?',opts:['Licence assigned? Mailbox provisioned? Correct UPN/domain?','Delete and recreate everything immediately','Share another user’s mailbox password'],a:0,why:'Joiner issues are usually licence, provisioning delay, or wrong sign-in name. Never share passwords.'},
   {q:'Evidence to gather?',opts:['Admin centre user + licence + mailbox status, sign-in logs','The user’s personal password','Random screenshots'],a:0,why:'Check identity, licence, mailbox and sign-in logs before changing anything.'},
   {q:'Close the ticket when?',opts:['User signs in, sends/receives a test mail, MFA enrolled, documented','As soon as you clicked save','Never document joiners'],a:0,why:'Verify with the user, enrol MFA, document what was missing for the next joiner.'}]}
 ,{title:'Ticket 5 · Printer prints gibberish',brief:'One printer outputs pages of symbols. Others print fine to it.',
  steps:[{q:'First check?',opts:['Replace the printer','Print a test page from another PC; check driver type (PCL vs PostScript)','Reinstall Windows'],a:1,why:'Scope + driver mismatch is the classic gibberish cause. Prove whether it follows user, PC or printer.'},
   {q:'Evidence?',opts:['Printer model, driver name/version, test page result','User password','Random event logs'],a:0,why:'Exact model + driver proves mismatch vs hardware fault.'},
   {q:'Safe fix?',opts:['Install correct manufacturer driver, clear stuck queue, retest','Disable print spooler forever','Give everyone admin'],a:0,why:'Correct driver, clear queue safely, verify a real document prints cleanly.'}]}
 ,{title:'Ticket 6 · Wi-Fi slow in one room',brief:'Meetings freeze in one meeting room. Wired desks are fine.',
  steps:[{q:'First checks?',opts:['Buy faster internet','Signal strength, band (2.4 vs 5 GHz), AP load, interference','Restart all APs at noon'],a:1,why:'One room = coverage/interference/capacity until proven otherwise.'},
   {q:'Evidence?',opts:['RSSI/SNR, channel use, client count on that AP','ISP invoice','Laptop colour'],a:0,why:'Weak signal or crowded channel explains freezes; measure before moving kit.'},
   {q:'Fix?',opts:['Reposition/add AP, fix channel plan, retest in room','Tell users to shout louder','Disable 5 GHz'],a:0,why:'Fix coverage/channel, then verify a real meeting in that room.'}]}
 ,{title:'Ticket 7 · Outlook stuck in Outbox',brief:'One user: mail sits in Outbox, receives fine.',
  steps:[{q:'First checks?',opts:['Work Offline? Large attachment? Mailbox full?','Delete the mailbox','Change MX records'],a:0,why:'Send-only failure: offline mode, oversized mail, quota or stuck item.'},
   {q:'Evidence?',opts:['Outbox item size, connection status, quota, send error','DNS of the building','Printer queue'],a:0,why:'Connection status + error text points to the real blocker.'},
   {q:'Safe fix?',opts:['Remove/resize stuck mail, reconnect, send test both ways','Share another mailbox','Turn off MFA'],a:0,why:'Clear the blocker, prove send + receive, document cause.'}]}
 ,{title:'Ticket 8 · MFA prompt loop',brief:'User approves MFA, immediately asked again, never gets in.',
  steps:[{q:'Likely causes?',opts:['Clock skew, stale token/cookie, Conditional Access loop','Monitor brightness','Too many emails'],a:0,why:'Loops are usually token, clock or policy conditions re-triggering.'},
   {q:'Evidence?',opts:['Sign-in logs: result, policy applied, device compliance','User home address','Wi-Fi name only'],a:0,why:'Sign-in log shows which policy/condition keeps failing.'},
   {q:'Safe fix?',opts:['Fix device compliance/clock, clear stale session, retest sign-in','Disable MFA for everyone','Approve unknown prompts'],a:0,why:'Never disable MFA broadly; fix the condition and verify one clean sign-in.'}]}
 ,{title:'Ticket 9 · VPN connects, nothing loads',brief:'VPN shows connected. Internal sites and drives fail.',
  steps:[{q:'First checks?',opts:['IP, routes, DNS given by VPN; can you ping gateway by IP?','Reinstall the OS','Change office Wi-Fi password'],a:0,why:'Connected ≠ routed. Prove address, route and DNS inside tunnel.'},
   {q:'Name fails, IP works means?',opts:['DNS inside VPN is wrong/unreachable','Cable fault','Expired password'],a:0,why:'Same rule as office: IP ok + name fail = DNS.'},
   {q:'Fix + verify?',opts:['Correct split-tunnel/DNS, reconnect, test internal name + drive','Tell user to use personal email for files','Open firewall to all'],a:0,why:'Fix tunnel config, verify real resources, never bypass with personal accounts.'}]}
 ,{title:'Ticket 10 · Blue screen after update',brief:'PC blue-screens on boot since last night’s update.',
  steps:[{q:'First evidence?',opts:['Stop code, recent updates/drivers, Safe Mode boot?','Format immediately','Remove RAM randomly'],a:0,why:'Stop code + what changed points to driver/update vs hardware.'},
   {q:'Safe recovery?',opts:['Safe Mode / recovery: uninstall faulty update or driver, then test','Delete System32','Disable updates forever'],a:0,why:'Roll back the change safely, keep updates managed after.'},
   {q:'Close when?',opts:['Normal boot, user signs in, update ring paused/fixed, documented','It booted once','Never tell anyone'],a:0,why:'Verify stability and stop the bad update hitting others.'}]}
 ,{title:'Ticket 11 · Disk full on server',brief:'File server C: drive 0 bytes free. Services failing.',
  steps:[{q:'First move?',opts:['Delete random folders','Find largest folders/logs; check what is safe to archive','Add users'],a:1,why:'Measure first. Logs, dumps, shadow copies and profiles are usual culprits.'},
   {q:'Never delete blindly?',opts:['Databases, transaction logs, system files','Old temp files after checking','Recycle bin contents'],a:0,why:'Deleting live data/logs can corrupt services. Archive with owner approval.'},
   {q:'Prevent repeat?',opts:['Alert at 80/90%, log rotation, expand or move data','Hope','Disable monitoring'],a:0,why:'Free space, alert early, fix growth cause.'}]}
 ,{title:'Ticket 12 · Teams call no audio',brief:'User hears others, nobody hears them. Headset worked yesterday.',
  steps:[{q:'First checks?',opts:['Mute, correct mic selected, OS privacy permission, test call','Replace the laptop','Reset the tenant'],a:0,why:'Device selection + mute + permission solve most audio tickets.'},
   {q:'Evidence?',opts:['Teams device settings + Windows sound input meter','Email headers','Switch logs'],a:0,why:'Prove mic signal reaches OS, then Teams.'},
   {q:'Verify?',opts:['Real test call both ways with a colleague','Assume fixed','Close without user'],a:0,why:'Audio is only fixed when both sides hear each other.'}]}
 ,{title:'Ticket 13 · Shared drive Access Denied',brief:'New team member cannot open the team folder. Team can.',
  steps:[{q:'First checks?',opts:['Group membership, share + NTFS permissions, correct path','Give Domain Admin','Make folder Everyone Full Control'],a:0,why:'Least privilege: check group-based access, both share and NTFS.'},
   {q:'User added to group, still denied?',opts:['Sign out/in for new token; check nested groups + deny entries','Delete folder','Disable ACLs'],a:0,why:'Tokens refresh at sign-in; explicit deny beats allow.'},
   {q:'Close when?',opts:['User opens, edits, saves a test file; access documented','You can open it as admin','Manager said so'],a:0,why:'Test as the user, not as admin.'}]}
 ,{title:'Ticket 14 · PC suddenly very slow',brief:'One PC slow since Monday. Fan loud, disk light solid.',
  steps:[{q:'First evidence?',opts:['Task Manager: CPU/RAM/disk top process; recent changes','Buy new PC immediately','Delete user profile'],a:0,why:'Measure the bottleneck before guessing.'},
   {q:'Disk 100%, unknown process?',opts:['Identify process/path, scan with Defender, check updates/indexing','Kill everything','Disable antivirus'],a:0,why:'Unknown heavy process = possible malware or stuck update; identify safely.'},
   {q:'Fix + verify?',opts:['Fix cause, reboot if needed, user confirms normal apps fast','Close after 1 minute','Add more desktop icons'],a:0,why:'Verify with the user’s real workload.'}]}
 ,{title:'Ticket 15 · Phishing email clicked',brief:'User clicked a link and entered their password. Now worried.',
  steps:[{q:'Immediate action?',opts:['Wait and see','Reset password, revoke sessions, check MFA, report to security','Reply to the sender'],a:1,why:'Speed matters: contain account first, then investigate.'},
   {q:'Evidence?',opts:['Sign-in logs, mailbox rules, forwarding, sent items','Delete all mail','User’s personal photos'],a:0,why:'Attackers add forwarding/rules; check for persistence.'},
   {q:'Close when?',opts:['Password reset, sessions revoked, rules clean, user coached, incident logged','Password changed only','User feels better'],a:0,why:'Contain, hunt persistence, coach without blame, document.'}]}
 ,{title:'Ticket 16 · Backup failed overnight',brief:'Backup job failed. Last good backup was 3 days ago.',
  steps:[{q:'First checks?',opts:['Error code, destination space, credentials, source availability','Delete old backups','Ignore, it may work tomorrow'],a:0,why:'Read the actual error; space/credential/source cover most failures.'},
   {q:'Biggest risk?',opts:['No restorable copy if disaster hits now','Backup report colour','Job name'],a:0,why:'3 days without good backup = data-loss exposure; escalate urgency.'},
   {q:'Close when?',opts:['Successful backup + test restore of a sample file','Job started','Green icon only'],a:0,why:'A backup is only real when a restore works.'}]}
 ,{title:'Ticket 17 · Service down on server',brief:'Line-of-business app service stopped. Users cannot work.',
  steps:[{q:'First evidence?',opts:['Service status, event log error, dependencies, recent change','Reboot the whole datacentre','Delete the app'],a:0,why:'Error + dependency + change history before restarting blindly.'},
   {q:'Service starts then stops?',opts:['Check account password expiry, port conflict, config/file permission','Keep clicking start','Disable logging'],a:0,why:'Crash-loop causes are usually identity, port, config or permissions.'},
   {q:'Verify?',opts:['App works for a real user, monitor, document root cause','Service shows Running only','Close silently'],a:0,why:'Running service ≠ working app; test end to end.'}]}
 ,{title:'Ticket 18 · DHCP scope full',brief:'New devices get 169.254 addresses. Existing users fine.',
  steps:[{q:'Likely cause?',opts:['Scope exhausted or many stale leases','DNS record missing','Monitor cable'],a:0,why:'Existing leases work, new ones fail = pool empty until proven otherwise.'},
   {q:'Evidence?',opts:['Scope utilisation, lease list, rogue/duplicate DHCP check','User passwords','Printer toner'],a:0,why:'Count free addresses and look for stale/rogue leases.'},
   {q:'Safe fix?',opts:['Reclaim stale leases, shorten lease time if suitable, expand scope with network plan','Give everyone static IPs randomly','Disable DHCP'],a:0,why:'Free/expand properly; random statics cause conflicts.'}]}
 ,{title:'Ticket 19 · Wrong VLAN after desk move',brief:'Moved PC gets guest network address, no internal access.',
  steps:[{q:'First checks?',opts:['Switch port VLAN, wall port mapping, 802.1X result','Reinstall Office','Change user password'],a:0,why:'Desk move + wrong subnet = port/VLAN/auth until proven otherwise.'},
   {q:'Evidence?',opts:['IP/subnet received vs expected, switch port config','Email size','Browser history'],a:0,why:'Address received tells you which VLAN answered.'},
   {q:'Fix + verify?',opts:['Correct port VLAN/auth, renew IP, test internal resources','Static IP on guest VLAN','Plug into any port'],a:0,why:'Fix the port properly and prove internal access.'}]}
 ,{title:'Ticket 20 · Certificate expired warning',brief:'Internal website shows certificate expired. Business stops trusting it.',
  steps:[{q:'First checks?',opts:['Expiry date, correct hostname/SAN, chain, server time','Tell users to click through forever','Disable HTTPS'],a:0,why:'Confirm expiry vs name/chain/clock before replacing.'},
   {q:'Safe fix?',opts:['Renew/replace cert with correct SAN, bind, test from client','Self-sign random cert','Turn off browser warnings'],a:0,why:'Proper cert, correct name, verified chain.'},
   {q:'Prevent repeat?',opts:['Expiry alerting 30/14/7 days + owner + renewal runbook','Hope','Sticky note only'],a:0,why:'Certificates must be monitored like backups.'}]}
 ,{title:'Ticket 21 · Linux service will not start',brief:'systemctl shows failed. App team waiting.',
  steps:[{q:'First commands?',opts:['systemctl status <svc> and journalctl -u <svc>','rm -rf /var','chmod 777 everything'],a:0,why:'Status + journal gives the real error. Never chmod 777 as a fix.'},
   {q:'Permission denied in journal?',opts:['Check file owner/permissions, SELinux/AppArmor, service user','Run as root forever','Disable security module'],a:0,why:'Fix ownership/policy for the service account, least privilege.'},
   {q:'Verify?',opts:['Service active, app responds, logs clean, document','Process exists only','Close fast'],a:0,why:'Active + responding + clean logs.'}]}
 ,{title:'Ticket 22 · Group Policy not applying',brief:'New policy should map a drive. Some PCs get it, some do not.',
  steps:[{q:'First evidence?',opts:['gpresult /r on a failing PC: applied/denied + reason','Delete all GPOs','Reimage everyone'],a:0,why:'gpresult tells you filtering, link, WMI or replication issues.'},
   {q:'Common causes?',opts:['Wrong OU/link, security filtering, replication delay, loopback','Too much RAM','Printer driver'],a:0,why:'Scope and replication explain “some PCs” patterns.'},
   {q:'Verify?',opts:['gpupdate, sign in as user, drive appears, gpresult clean','Policy saved in editor only','Admin PC works'],a:0,why:'Prove on a previously failing PC as the user.'}]}
 ,{title:'Ticket 23 · Device non-compliant in Intune',brief:'User blocked from email: device not compliant. BitLocker on, they say.',
  steps:[{q:'First checks?',opts:['Compliance policy results per setting, last sync time, OS version','Wipe the device immediately','Disable compliance'],a:0,why:'See exactly which setting fails and whether device checked in.'},
   {q:'Evidence?',opts:['Intune device compliance detail + Company Portal status','User opinion only','Wi-Fi password'],a:0,why:'Per-setting result beats guessing.'},
   {q:'Fix + verify?',opts:['Remediate failing setting, sync, compliance green, email flows','Exclude user forever','Share another device'],a:0,why:'Fix the setting, prove compliant + access restored.'}]}
 ,{title:'Ticket 24 · Internal DNS name fails',brief:'intranet.corp fails in office. Public websites fine.',
  steps:[{q:'First checks?',opts:['Which DNS server is the client using? nslookup intranet.corp','Replace switch','Change public DNS for company'],a:0,why:'Internal names need internal DNS; public resolver will not know them.'},
   {q:'Client using 8.8.8.8?',opts:['That explains it — fix DHCP DNS to internal servers','Normal for corp names','Delete intranet'],a:0,why:'Public DNS cannot resolve private corp zone.'},
   {q:'Verify?',opts:['Flush cache, nslookup internal + public, open intranet','Ping only','Close without test'],a:0,why:'Prove both internal and public resolution.'}]}
 ,{title:'Ticket 25 · Password reset request',brief:'Caller asks to reset the CEO password urgently by phone.',
  steps:[{q:'First step?',opts:['Reset immediately, CEO is busy','Verify identity by approved process + manager/HR callback','Ask for current password'],a:1,why:'Social engineering targets urgency + authority. Verify identity first, never ask current password.'},
   {q:'Red flags?',opts:['Urgency, secrecy, bypass process, unusual number','Polite caller','Ticket number given'],a:0,why:'Pressure to skip process is the attack.'},
   {q:'Safe completion?',opts:['Verified reset, temporary password, MFA check, audit logged','Text password to personal phone','Share with assistant'],a:0,why:'Approved verification, secure delivery, audit trail.'}]}
 ,{title:'Ticket 26 · USB drive blocked',brief:'User needs files from USB. Policy blocks removable storage.',
  steps:[{q:'First checks?',opts:['Policy intent, approved encrypted drive process, malware scan','Disable endpoint security','Plug into server instead'],a:0,why:'Do not bypass security policy; use approved transfer route.'},
   {q:'Safe options?',opts:['Approved encrypted USB, managed file transfer, scan before use','Personal cloud upload','Email to personal account'],a:0,why:'Keep data inside managed, scanned channels.'},
   {q:'Close when?',opts:['Files transferred via approved route, scanned, documented exception if any','USB worked once','Policy deleted'],a:0,why:'Business need met without weakening policy silently.'}]}
 ,{title:'Ticket 27 · Update reboot loop',brief:'PC reboots, tries update, rolls back, repeats.',
  steps:[{q:'First evidence?',opts:['Update error code, disk space, driver/firmware, Safe Mode','Keep forcing restart','Delete Windows folder'],a:0,why:'Error code + space + driver state guide recovery.'},
   {q:'Safe recovery?',opts:['Recovery environment: uninstall latest update, repair, then controlled retry','Format without backup','Disable security updates forever'],a:0,why:'Recover first, protect data, then patch in a controlled ring.'},
   {q:'Verify?',opts:['Stable boot, user data intact, updates managed, documented','Booted once','Close silently'],a:0,why:'Stability + data + future patch plan.'}]}
 ,{title:'Ticket 28 · Deleted file restore',brief:'User deleted a shared file yesterday. Needs it back for audit.',
  steps:[{q:'First checks?',opts:['Recycle bin/version history/shadow copy/backup, exact path + time','Restore whole server over live data','Tell user it is gone'],a:0,why:'Smallest restore first: versions/shadow copy before full backup.'},
   {q:'Before restoring?',opts:['Confirm owner, version/time, restore to safe location, scan','Overwrite current folder blindly','Restore to personal drive'],a:0,why:'Avoid overwriting newer work; restore aside and compare.'},
   {q:'Close when?',opts:['User verifies correct file/version, audit note documented','File exists somewhere','Admin opened it'],a:0,why:'User verification + audit trail.'}]}

];

/* Generated practice variations: 59 original incident families x 8 contexts = 472,
   plus the 28 curated tickets above = 500 scenarios. Labelled honestly in the UI. */
var TICKET_FAMILIES=[["Network", "Internal DNS fails", "internal names fail while public websites open", "Check which DNS server the client uses and test nslookup for the internal name", "Client DNS settings, nslookup result, internal zone record", "Point clients to internal DNS via DHCP, fix the record if needed, flush cache and retest internal + public names"], ["Network", "APIPA address", "device has a 169.254 address and no gateway", "Confirm scope: one device or many, then check link, VLAN and DHCP reachability", "IP config, switch port/VLAN, DHCP scope free leases and relay/helper", "Restore DHCP path or free leases, renew the address and verify gateway, DNS and a real resource"], ["Network", "Wi-Fi roaming drops", "calls drop when walking between rooms", "Check signal, band, roaming behaviour and AP load in the affected area", "RSSI/SNR, channel use, AP client count and roam logs", "Fix coverage/channel/AP placement, then walk-test a real call through the area"], ["Network", "VPN DNS broken", "VPN connects but internal names do not resolve", "Check tunnel IP, routes and DNS servers pushed by VPN; test by IP then name", "VPN config, route table, nslookup through tunnel", "Correct split-tunnel/DNS settings, reconnect and verify internal name and drive access"], ["Network", "Wrong VLAN", "PC receives a guest subnet after a desk move", "Check wall port, switch port VLAN and 802.1X result", "Address received vs expected, switch port configuration", "Correct port VLAN/authentication, renew IP and test internal resources"], ["Network", "Switch port down", "desk port shows no link light", "Swap patch lead, test another device, check switch port status", "Link state, error counters, cable/port test results", "Replace faulty lead/port or re-enable safely, verify link speed and user access"], ["Network", "Speed/duplex mismatch", "link is up but transfers are painfully slow with errors", "Check negotiated speed/duplex on both ends and interface errors", "Interface counters for CRC/collisions, negotiated settings", "Set both ends to auto (or matching settings), clear counters and retest throughput"], ["Network", "MTU black hole", "small pages load, large transfers stall over VPN/WAN", "Test with different packet sizes and check tunnel MTU/MSS settings", "Ping with DF and size sweep, tunnel configuration", "Adjust MTU/MSS clamping correctly and verify large file transfer end to end"], ["Network", "NAT port forward fails", "published service unreachable from outside", "Check public IP, NAT rule, firewall rule and service listening inside", "NAT/firewall logs, listening port check, external test result", "Fix rule to the correct internal host/port, restrict source if possible, verify from outside"], ["Network", "Firewall rule blocking", "new app cannot reach its server after a network change", "Identify exact source, destination, port/protocol and test path hop by hop", "Firewall deny logs, route, listening service check", "Add a least-privilege allow rule for the exact flow, verify app and log the change"], ["Network", "Certificate expired", "browser warns the internal site certificate expired", "Check expiry, hostname/SAN, chain and server clock", "Certificate details, binding, client error text", "Renew with correct SAN, bind it, test from a client and set expiry alerts"], ["Network", "Proxy breaks app", "web works in browser but one app cannot connect", "Check proxy/PAC settings and whether the app supports proxy authentication", "Proxy logs, app error, direct vs proxied test", "Fix PAC/bypass for the app destination, verify without disabling security controls"], ["Network", "IPv6 confusion", "some sites fail while IPv4 sites work", "Check IPv6 address, gateway, DNS AAAA answers and whether IPv6 is intended", "ipconfig/ip addr, route, DNS answers, dual-stack test", "Fix RA/DHCPv6/DNS properly; do not randomly disable IPv6 as a permanent fix"], ["Network", "Gateway unreachable", "device has an IP but cannot ping its gateway", "Check subnet mask, VLAN, ARP/neighbour entry and switch port", "IP/mask/gateway values, ARP table, port state", "Correct addressing/VLAN, clear stale ARP if needed, verify gateway then DNS then app"], ["Network", "Packet loss", "calls break up and ping shows loss to the server", "Ping gateway, then WAN, then server to isolate where loss starts", "Loss/latency at each hop, interface errors, link utilisation", "Fix the lossy hop (cable, duplex, congestion, ISP), retest with sustained ping and a call"], ["Network", "High latency", "app is slow only from the branch office", "Measure latency to gateway, firewall, server and compare with head office", "Traceroute/path, WAN utilisation, QoS markings", "Fix congestion/QoS/routing cause, verify app response from the branch"], ["Network", "Network printer offline", "printer shows offline for everyone", "Check printer power/IP, ping it, then print queue and driver", "Printer status page, IP reachability, spooler/queue state", "Restore printer network/queue, clear stuck jobs safely, print a real test document"], ["Network", "VoIP jitter", "voice is choppy but data apps seem fine", "Check latency, jitter, loss and QoS priority for voice VLAN", "Call stats, switch/WAN utilisation, QoS config", "Fix QoS/congestion/cabling cause, verify a real call both ways"], ["Network", "RDP cannot connect", "remote desktop fails to a server that pings fine", "Check RDP service/port 3389, firewall, NLA and user rights", "Port test, event logs, group membership, certificate prompt", "Fix service/firewall/rights least-privilege, verify sign-in as the user"], ["Windows", "Account lockout", "account locks again minutes after unlock", "Find the caller machine before unlocking again", "Event 4740/4625, saved credentials, mapped drives, phone mail", "Remove stale credential at source, unlock, monitor for repeat events"], ["Windows", "GPO not applying", "policy applies to some PCs but not others", "Run gpresult on a failing PC and read applied/denied reasons", "OU/link, security filtering, WMI filter, replication status", "Fix scope/filtering/replication, gpupdate and verify as the user on a failing PC"], ["Windows", "Domain trust broken", "workstation says trust relationship failed", "Check computer account, time sync and secure channel before rejoining", "nltest/Test-ComputerSecureChannel result, event logs, DC reachability", "Repair secure channel or reset computer account properly, verify domain sign-in"], ["Windows", "AD replication error", "new user exists on one DC but not another", "Check replication status and errors between DCs; do not force blindly", "repadmin showrepl, DNS SRV records, time sync, network ports", "Fix DNS/time/connectivity cause, replicate, verify object on all DCs"], ["Windows", "Clock skew Kerberos", "sign-in fails with time difference error", "Compare client, DC and time source clocks", "w32tm status, event logs, time zone/NTP config", "Fix time hierarchy/NTP, resync, verify Kerberos sign-in"], ["Windows", "Corrupt user profile", "user signs in to a temporary profile", "Check profile service events, disk space and profile path permissions", "Event 1511/1515, profile list, free space", "Repair or migrate profile safely with data backup, verify desktop/files return"], ["Windows", "Print spooler crashes", "printing stops for everyone on the print server", "Check spooler service, stuck jobs and recent driver changes", "Event logs, queue contents, driver versions", "Clear stuck job, fix/replace faulty driver, restart spooler and test print"], ["Windows", "BitLocker recovery prompt", "PC asks for recovery key after firmware update", "Verify device identity, retrieve key from escrow, check PCR/firmware change", "Recovery key ID match, TPM/UEFI change history", "Enter correct key, suspend/resume BitLocker properly around firmware work, verify reboot"], ["Windows", "Update fails", "Windows Update repeatedly fails with an error code", "Record exact error, disk space, service state and recent changes", "Update logs, CBS/DISM health, free space", "Repair component store/services, retry in controlled ring, verify installed state"], ["Windows", "Blue screen", "PC blue-screens after a driver update", "Record stop code, recent drivers/updates, test Safe Mode", "Minidump/stop code, driver dates, memory/disk health", "Roll back faulty driver/update, test stability, pause bad rollout to others"], ["Windows", "Disk full", "server drive has zero bytes free", "Find largest folders/logs before deleting anything", "Folder sizes, log growth, shadow copies, owner approval", "Archive/rotate safely, expand if needed, add 80/90% alerts and verify services"], ["Windows", "Service will not start", "business app service stops immediately", "Read service error, dependencies, account and recent config change", "Event log, service account password, port/file permissions", "Fix identity/config/permission cause, start service and test the app as a user"], ["Windows", "Access denied folder", "team member cannot open the team folder", "Check group membership plus share and NTFS permissions", "Effective access, nested groups, deny entries, token refresh", "Grant via group least-privilege, sign out/in, test open/edit/save as user"], ["Windows", "Mapped drive missing", "drive letter disappeared after sign-in", "Check GPO/script mapping, network reachability and credential prompts", "gpresult, path test by UNC, event logs", "Fix mapping policy/path, verify drive persists after sign-out/in"], ["Security", "Phishing clicked", "user entered password on a fake sign-in page", "Contain first: reset password, revoke sessions, check MFA", "Sign-in logs, mailbox rules/forwarding, sent items", "Reset/revoke, remove persistence, coach user, log incident and monitor"], ["Security", "Backup failed", "backup job failed and last good copy is days old", "Read exact job error: space, credentials, source or network", "Job log, destination capacity, last successful restore point", "Fix cause, run backup, test-restore a sample file before closing"], ["Cloud", "Cloud VM unreachable", "cloud VM pings fail and RDP times out", "Check VM state, NSG/security group, public IP and OS firewall", "Cloud console metrics, NSG rules, boot diagnostics", "Fix rule/OS cause least-privilege, verify access and document exposure"], ["Cloud", "NSG blocks app", "cloud app cannot reach its database tier", "Map exact source, destination, port and check NSG/flow logs", "Flow logs, route tables, listening port on DB tier", "Allow exact flow only, verify app-to-DB and remove broad rules"], ["M365", "MFA loop", "user approves MFA and is prompted again endlessly", "Check sign-in logs, Conditional Access result and device compliance", "Policy applied, clock skew, stale session/token", "Fix compliance/clock/session cause, verify one clean sign-in; never disable MFA broadly"], ["M365", "Mailbox full", "user cannot send or receive mail", "Check mailbox quota, archive policy and largest folders", "Mailbox size, licence limits, retention/archive status", "Archive/clean with user agreement, verify send/receive, set quota alerts"], ["M365", "Shared mailbox access", "new starter cannot open the shared mailbox", "Check permissions, automapping, licence and correct mailbox address", "Full Access/Send As rights, Outlook profile state", "Grant least-privilege rights, allow replication time, test open/send as user"], ["M365", "Teams audio fails", "nobody hears the user in Teams calls", "Check mute, selected mic, OS privacy permission and test call", "Device settings, input meter, headset test", "Fix device/permission, verify real call both ways"], ["M365", "OneDrive sync stuck", "files show sync pending for hours", "Check sync client errors, file name/path length and account state", "Sync status per file, quota, locked/conflicting files", "Fix blocker file/account, verify files appear in web and on another device"], ["M365", "SharePoint permission", "user gets access denied to a site library", "Check site/library/item permissions and group membership", "Permission inheritance, sharing links, guest/external state", "Grant via group least-privilege, test as user, avoid broad Everyone access"], ["M365", "Licence missing", "new starter has no mailbox or apps", "Check licence assignment, provisioning state and UPN domain", "Admin centre user/licence/mailbox status, sign-in logs", "Assign correct licence, wait provisioning, verify sign-in, mail and MFA enrolment"], ["M365", "Mail flow SPF fail", "outbound mail lands in spam / fails authentication", "Check SPF, DKIM, DMARC alignment for the sending domain", "Message headers, DNS records, sending service list", "Fix DNS records for authorised senders only, retest headers pass alignment"], ["M365", "Mail quarantined", "legitimate mail is held in quarantine", "Check quarantine reason, sender authentication and policy", "Message trace, SPF/DKIM/DMARC result, policy match", "Release if safe, tune policy narrowly, verify future mail flows"], ["M365", "Intune non-compliant", "device blocked from email as non-compliant", "Read per-setting compliance results and last sync time", "Compliance detail, OS version, encryption/firewall state", "Remediate failing setting, sync, verify compliant and email access restored"], ["M365", "Autopilot enrolment fails", "new laptop fails during Autopilot setup", "Check hardware hash/profile assignment, network and error code", "Autopilot diagnostics, profile assignment, TPM/attestation state", "Fix profile/network/registration cause, reset and verify enrolment to desktop"], ["Linux", "Linux service failed", "systemctl shows the app service failed", "Read systemctl status and journalctl for the exact error", "Journal errors, config test, file ownership, service user", "Fix config/permission cause least-privilege, start service and test the app"], ["Linux", "Disk full / inodes", "server cannot write files though space looks available", "Check df -h and df -i; find largest dirs and inode consumers", "Filesystem usage, inode usage, log growth", "Rotate/archive safely, fix growth cause, alert on space and inodes"], ["Linux", "Permission denied", "app cannot read its config file", "Check owner, mode, parent directory execute and ACLs/SELinux", "ls -l, namei path, audit logs", "Fix ownership/mode for service account only; never chmod 777 as the fix"], ["Linux", "SSH key rejected", "SSH login fails with permission denied (publickey)", "Check username, key pair, authorized_keys permissions and server logs", "ssh -v output, auth log, home/.ssh permissions", "Fix key/permissions, verify login, keep password auth policy as designed"], ["Linux", "DNS resolver wrong", "Linux host resolves public names but not internal ones", "Check /etc/resolv.conf and systemd-resolved status", "Resolver list, dig internal vs public, DHCP options", "Point to internal DNS, verify internal and public resolution"], ["Linux", "Cron job not running", "scheduled job never runs", "Check cron service, crontab syntax, paths and environment", "Cron logs, script permissions, absolute paths, exit output", "Fix schedule/path/permissions, run once manually, verify next scheduled run"], ["Linux", "Package install fails", "apt/dnf install fails with dependency or repo errors", "Read exact error, repo reachability, disk space and lock state", "Package manager logs, repo config, free space", "Fix repo/lock/space cause, update indexes, install and verify service"], ["Linux", "Out of memory", "processes are killed and app restarts", "Check free memory, top consumers and OOM killer logs", "free, top, dmesg/journal OOM entries, swap use", "Fix leak/limit or resize properly, monitor memory after change"], ["Linux", "High load average", "server is slow with high load but low CPU", "Check iowait, blocked processes, disk and network waits", "top/vmstat, iostat, process states (D state)", "Fix storage/process cause, verify load and app response normalise"], ["Security", "Suspicious sign-in alert", "impossible-travel sign-in alert for a user account", "Check sign-in logs, location, device and whether user recognises it; contain if unsure", "Sign-in risk, MFA result, mailbox rules, recent password changes", "Reset password/revoke sessions if suspicious, verify MFA, hunt persistence and document incident"], ["Cloud", "Unexpected cloud cost spike", "cloud bill jumped sharply this week", "Find which service/resource/region drove the increase before deleting anything", "Cost breakdown by resource, new/orphaned resources, egress and logs", "Stop/remove only confirmed waste with owner approval, set budget alerts and verify spend trend"]];
var TICKET_CONTEXTS=["One user reports", "A whole team reports", "It started after a weekend change", "A new starter reports on day one", "A branch office reports", "It is intermittent — comes and goes", "Manager says urgent, deadline today", "An executive is affected"];
function ticketStep(q,correct,wrongs,why,seed){
 var opts=wrongs.slice();var a=seed%3;opts.splice(a,0,correct);
 return {q:q,opts:opts,a:a,why:why};
}
(function(){
 var n=TICKETS.length;
 TICKET_FAMILIES.forEach(function(f,fi){
  TICKET_CONTEXTS.forEach(function(ctx,ci){
   n++;
   TICKETS.push({cat:f[0],title:'Ticket '+n+' · '+f[0]+' · '+f[1]+' — '+ctx.toLowerCase(),
    brief:ctx+': '+f[2]+'. Evidence first, safe fix, verify with the user, document.',
    steps:[
     ticketStep('First check?',f[3],['Restart shared equipment for everyone immediately','Reinstall the operating system before gathering evidence'],'Scope and evidence first. The safe first check is: '+f[3]+'.',fi+ci),
     ticketStep('Best evidence to gather?',f[4],['Guess the cause and change settings until it works','Delete logs so the error goes away'],'Prove the cause with: '+f[4]+'.',fi+ci+1),
     ticketStep('Safe fix and close?',f[5],['Give broad admin rights / disable the security control','Close the ticket as soon as you clicked save, without testing'],'Fix the cause, verify end to end, document: '+f[5]+'.',fi+ci+2)
    ]});
  });
 });
})();
var TICKET_TARGET=500;

var sim={ticket:0,step:0,score:0,done:false,q:'',cat:'all'};
function ticketCat(t){return t.cat||'Core'}
function filteredTickets(){var q=sim.q.toLowerCase();return TICKETS.map(function(t,i){return i}).filter(function(i){var t=TICKETS[i];return (sim.cat==='all'||ticketCat(t)===sim.cat)&&(!q||(t.title+' '+t.brief+' '+ticketCat(t)).toLowerCase().indexOf(q)>=0)})}
function ticketOptions(list){return list.slice(0,100).map(function(i){return '<option value="'+i+'"'+(i===sim.ticket?' selected':'')+'>'+esc(TICKETS[i].title)+'</option>'}).join('')}
function renderSim(){
 var host=$('#dev-sim');if(!host)return;var t=TICKETS[sim.ticket];
 var cats=['all','Core','Network','Windows','Security','Cloud','M365','Linux'];
 var list=filteredTickets();
 var picker='<p><b>'+TICKETS.length+' scenarios</b> (28 curated + 472 generated practice variations). Search, filter, pick or go random.</p>'+
  '<p><label>Search tickets <input id="dev-sim-search" type="search" placeholder="DNS, MFA, printer, Linux…" value="'+esc(sim.q)+'"></label> '+
  '<label>Category <select id="dev-sim-cat">'+cats.map(function(c){return '<option value="'+c+'"'+(c===sim.cat?' selected':'')+'>'+(c==='all'?'All categories':c)+'</option>'}).join('')+'</select></label></p>'+
  '<p><label>Choose a ticket <select id="dev-sim-pick">'+ticketOptions(list)+'</select></label> <button data-sim="random">🎲 Random ticket</button> <span id="dev-sim-count">'+list.length+' matching'+(list.length>100?' (showing first 100 — search to narrow)':'')+'</span></p>';
 if(sim.done){host.innerHTML=picker+'<p><b>✔ Ticket solved.</b> Score '+sim.score+'/'+t.steps.length+'. '+(sim.score===t.steps.length?'Perfect evidence-first work.':'Review the explanations, then try again.')+'</p><button data-sim="next">Next ticket →</button> <button data-sim="retry">Retry this ticket</button>';}
 else{var s=t.steps[sim.step];
  host.innerHTML=picker+'<p><b>'+esc(t.title)+'</b></p><p>'+esc(t.brief)+'</p><p><b>Step '+(sim.step+1)+' of '+t.steps.length+': '+esc(s.q)+'</b></p>'+
   s.opts.map(function(o,i){return '<button class="dev-opt" data-opt="'+i+'">'+esc(o)+'</button>'}).join('')+'<p class="dev-feedback" aria-live="polite"></p>';}
 $$('[data-opt]',host).forEach(function(b){b.onclick=function(){
  var s=TICKETS[sim.ticket].steps[sim.step],ok=+b.dataset.opt===s.a;
  if(ok)sim.score++;
  $('.dev-feedback',host).innerHTML=(ok?'✅ Correct. ':'❌ Not safe/best. ')+esc(s.why)+' <button data-sim="cont">Continue →</button>';
  $$('[data-opt]',host).forEach(function(x){x.disabled=true});
  $('[data-sim="cont"]',host).onclick=function(){sim.step++;if(sim.step>=TICKETS[sim.ticket].steps.length)sim.done=true;renderSim()};
 }});
 var pick=$('#dev-sim-pick',host);if(pick)pick.onchange=function(){sim.ticket=+pick.value;sim.step=0;sim.score=0;sim.done=false;renderSim()};
 var search=$('#dev-sim-search',host);
 function refreshPicker(){var l=filteredTickets();var pk=$('#dev-sim-pick',host);if(pk)pk.innerHTML=ticketOptions(l);var c=$('#dev-sim-count',host);if(c)c.textContent=l.length+' matching'+(l.length>100?' (showing first 100 — search to narrow)':'');if(pk)pk.onchange=function(){sim.ticket=+pk.value;sim.step=0;sim.score=0;sim.done=false;renderSim()}}
 if(search)search.oninput=function(){sim.q=search.value;refreshPicker()};
 var catSel=$('#dev-sim-cat',host);if(catSel)catSel.onchange=function(){sim.cat=catSel.value;refreshPicker()};
 $$('[data-sim="random"]',host).forEach(function(b){b.onclick=function(){var l=filteredTickets();if(!l.length)return;sim.ticket=l[Math.floor(Math.random()*l.length)];sim.step=0;sim.score=0;sim.done=false;renderSim()}});
 $$('[data-sim="next"]',host).forEach(function(b){b.onclick=function(){sim.ticket=(sim.ticket+1)%TICKETS.length;sim.step=0;sim.score=0;sim.done=false;renderSim()}});
 $$('[data-sim="retry"]',host).forEach(function(b){b.onclick=function(){sim.step=0;sim.score=0;sim.done=false;renderSim()}});
}

/* 3. Command playground — simulated, safe, instant feedback */
var CMDS={
 'help':['Commands to try: hostname · whoami · ipconfig · ip addr · ping 192.168.1.1 · nslookup example.com · tracert 192.168.1.1 · traceroute 192.168.1.1 · get-service · systemctl status · clear','Start with help, then prove identity, address, gateway, DNS — in that order.'],
 'hostname':['academy-lab-01','Which machine am I on? Always confirm before changing anything.'],
 'whoami':['academy\\learner','Which account am I using? Check before admin work.'],
 'ipconfig':['IPv4 Address. . . : 192.168.1.42\nSubnet Mask . . . : 255.255.255.0\nDefault Gateway . : 192.168.1.1','Windows address check. 169.254.x.x would mean DHCP failed (APIPA).'],
 'ip addr':['2: eth0: inet 192.168.1.42/24 brd 192.168.1.255 scope global eth0','Linux address check. /24 = 255.255.255.0.'],
 'ipconfig /all':['DHCP Server . . . : 192.168.1.10\nDNS Servers . . . : 192.168.1.10','Full Windows detail: who gave the lease and who resolves names.'],
 'ping 192.168.1.1':['Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64','Gateway reachable = local network path works. Next test DNS by name.'],
 'ping example.com':['Pinging example.com [203.0.113.10] with 32 bytes of data:\nReply from 203.0.113.10: bytes=32 time=18ms TTL=56','Name resolved and host replied. 203.0.113.10 is a documentation example IP, labelled as such.'],
 'nslookup example.com':['Server: 192.168.1.10\nName: example.com\nAddress: 203.0.113.10 (documentation example)','DNS proof: which server answered and what address it returned.'],
 'dig example.com':['example.com. 300 IN A 203.0.113.10 ;; Query time: 12 msec','Linux DNS proof with TTL. Compare with nslookup output.'],
 'tracert 192.168.1.1':['1  1 ms  192.168.1.1','Windows path check. First hop should be your gateway.'],
 'traceroute 192.168.1.1':['1  192.168.1.1  0.8 ms','Linux path check. Stars (* * *) can mean filtering, not always failure.'],
 'get-service':['Status   Name\nRunning  Dhcp\nRunning  Dnscache','PowerShell service check. Teach first: Get-Service lists services and state.'],
 'systemctl status':['● academy-lab-01\n   State: running\n   Jobs: 0 queued','Linux service/system state. Use systemctl status <service> for one service.'],
 'ip route':['default via 192.168.1.1 dev eth0','Linux gateway check: where packets for other networks go.'],
 'route print':['0.0.0.0  0.0.0.0  192.168.1.1  192.168.1.42','Windows routing table: default route via the gateway.']
};
/* Generated command variations: hosts, services and tools — total 100+ commands */
(function(){
 var hosts=['192.168.1.1','192.168.1.10','8.8.8.8','1.1.1.1','example.com','portal.company.example','mail.company.example','files.company.example','vpn.company.example','wiki.company.example'];
 hosts.forEach(function(h){
  CMDS['ping '+h]=['Reply from '+h+': time=2ms (simulated)','Ping proves reachability to '+h+'. No reply can mean filtering, not always down.'];
  CMDS['nslookup '+h]=['Server: 192.168.1.10\nName: '+h+'\nAddress: 203.0.113.10 (documentation example)','DNS proof for '+h+': which server answered.'];
  CMDS['dig '+h]=[h+'. 300 IN A 203.0.113.10 ;; Query time: 9 msec (simulated)','Linux DNS proof with TTL for '+h+'.'];
  CMDS['tracert '+h]=['1  1 ms  192.168.1.1\n2  4 ms  (simulated path to '+h+')','Windows path check toward '+h+'. First hop = gateway.'];
  CMDS['traceroute '+h]=['1  192.168.1.1  0.8 ms\n2  (simulated path to '+h+')','Linux path check toward '+h+'. Stars can mean filtering.'];
 });
 ['ssh','nginx','docker','cron','rsyslog','NetworkManager','systemd-resolved','cups','smbd','winbind'].forEach(function(s){
  CMDS['systemctl status '+s]=['● '+s+'.service — active (running) since boot (simulated)','Service state for '+s+'. Failed? journalctl -u '+s+' next.'];
  CMDS['journalctl -u '+s]=['-- Logs for '+s+' (simulated) --\nStarted '+s+'.service successfully','Read the first error after the last change, not the last line.'];
 });
 ['Spooler','Dhcp','Dnscache','WinRM','BITS','W32Time','LanmanServer','TermService'].forEach(function(s){
  CMDS['get-service '+s.toLowerCase()]=['Status  Name\nRunning '+s+' (simulated)','PowerShell: is '+s+' running? Stopped + Automatic = investigate.'];
 });
 var extra={
 'arp -a':['192.168.1.1  aa-bb-cc-00-11-22  dynamic','Local IP-to-MAC table. Wrong MAC for gateway = possible spoofing/conflict.'],
 'netstat -ano':['TCP 192.168.1.42:49152  203.0.113.10:443  ESTABLISHED (simulated)','Windows connections + owning PID.'],
 'ss -tlnp':['LISTEN 0 128 0.0.0.0:22 (simulated)','Linux listening ports. Unexpected listener = investigate.'],
 'df -h':['/dev/sda1  50G  31G  17G  65% / (simulated)','Disk space first check. 100% breaks logs, updates, logins.'],
 'free -h':['Mem: 7.8Gi total, 3.1Gi used, 4.0Gi available (simulated)','Memory pressure check before blaming the app.'],
 'ps aux':['USER PID %CPU %MEM COMMAND (simulated snapshot)','Find runaway processes; note PID before killing anything.'],
 'uname -a':['Linux academy-lab-01 6.x x86_64 (simulated)','Kernel + architecture. Needed for drivers/packages.'],
 'cat /etc/os-release':['NAME="Ubuntu" VERSION_ID="24.04" (simulated)','Exact distro/version before following a guide.'],
 'id':['uid=1000(learner) gid=1000(learner) groups=1000(learner),27(sudo) (simulated)','Who am I and what groups — check before permission work.'],
 'groups':['learner sudo (simulated)','Group membership drives most access decisions.'],
 'pwd':['/home/learner','Where am I? Confirm before rm/mv.'],
 'ls -la':['drwxr-xr-x learner learner . (simulated listing)','Hidden files + permissions in one view.'],
 'get-netipaddress':['IPAddress 192.168.1.42 PrefixLength 24 (simulated)','PowerShell address check, scriptable.'],
 'get-netroute':['0.0.0.0/0 via 192.168.1.1 (simulated)','PowerShell default route check.'],
 'resolve-dnsname example.com':['Name example.com Type A IPAddress 203.0.113.10 (simulated)','PowerShell DNS proof.'],
 'test-netconnection example.com -port 443':['TcpTestSucceeded : True (simulated)','Port reachability, better than ping for services.'],
 'curl -i https://example.com':['HTTP/2 200 (simulated headers)','HTTP status + headers without a browser.'],
 'ipconfig /release':['(simulated) IPv4 released — in real life you would lose connectivity','Teach first: release drops your lease. Lab only.'],
 'ipconfig /renew':['IPv4 Address. . . : 192.168.1.42 (simulated)','Ask DHCP for a lease again after fixing the cause.'],
 'ipconfig /flushdns':['Successfully flushed the DNS Resolver Cache (simulated)','Clear stale DNS after record changes.'],
 'gpresult /r':['Applied Group Policy Objects: Default Domain Policy (simulated)','Which GPOs actually applied to this user/computer.'],
 'gpupdate /force':['Computer Policy update has completed successfully (simulated)','Force policy refresh, then verify with gpresult.'],
 'whoami /groups':['BUILTIN\\Users, DOMAIN\\IT-Helpdesk (simulated)','Windows group membership for access checks.'],
 'systeminfo':['Host Name: ACADEMY-LAB-01 OS: Windows 11 (simulated)','OS, patch level, boot time in one screen.'],
 'dcdiag':['Testing server: DC01 — passed (simulated)','Domain controller health: replication, DNS, services.'],
 'repadmin /replsummary':['Replication summary: 0 failures (simulated)','AD replication failures cause stale passwords/GPO.'],
 'nltest /dsgetdc:company.example':['DC: \\\\DC01.company.example (simulated)','Which DC authenticated this machine.'],
 'klist':['Cached Tickets: krbtgt/COMPANY.EXAMPLE (simulated)','Kerberos tickets; stale tickets = access weirdness.'],
 'mount':['/dev/sda1 on / type ext4 (simulated)','What is mounted where; check before disk work.'],
 'lsblk':['sda 50G disk, sda1 49G part / (simulated)','Block devices before partitioning — destructive area, verify twice.'],
 'ip link':['2: eth0: <UP,LOWER_UP> mtu 1500 (simulated)','Link state first: DOWN = cable/port/driver.'],
 'resolvectl status':['DNS Servers: 192.168.1.10 (simulated)','Which resolver Linux actually uses.'],
 'timedatectl':['System clock synchronized: yes (simulated)','Clock drift breaks Kerberos and certificates.'],
 'uptime':['up 6 days, load average: 0.42 (simulated)','How long up + load trend context.'],
 'history':['(simulated) last commands for this shell','What did I/they run? Evidence before guessing.'],
 'clear':['','Clear the playground.'],
 'help commands':['Type help for starter commands. 100+ simulated commands are loaded — try ping, dig, systemctl status ssh, df -h.','Explore safely: nothing here touches your real machine.']};
 Object.keys(extra).forEach(function(k){CMDS[k]=extra[k]});
})();
function runPlayground(raw){
 var out=$('#dev-term-out');if(!out)return;
 var cmd=String(raw||'').trim().replace(/\s+/g,' ');
 if(!cmd)return;
 if(cmd.toLowerCase()==='clear'){out.textContent='';return}
 var hit=CMDS[cmd.toLowerCase()];
 out.textContent+='\n> '+cmd+'\n'+(hit?hit[0]+'\n💡 '+hit[1]:'Not in this safe playground yet. Type help — real commands belong in an authorized lab, never copy-paste blindly.')+'\n';
 out.scrollTop=out.scrollHeight;
}

/* 4. Network builder — packet travels only through hops you place */
var NODES=['Client','Switch','Router','Firewall','Internet','Server'];
var built={Client:true,Switch:true,Router:true,Firewall:true,Internet:true,Server:true};
var activeChallenge=null, builderTimer=null;
function cancelBuilder(){if(builderTimer!==null)clearInterval(builderTimer);builderTimer=null}
function builderStatus(){return Object.keys(buildSolved).length}

function renderBuilder(){
 var host=$('#dev-builder');if(!host)return;
 cancelBuilder();
 host.innerHTML='<div class="dev-nodes">'+NODES.map(function(n,i){
  return '<button type="button" class="dev-node'+(built[n]?' on':'')+'" data-node="'+n+'" aria-pressed="'+!!built[n]+'"><b>'+(i+1)+'</b> '+n+'<small>'+(built[n]?'placed':'missing')+'</small></button>'+(i<NODES.length-1?'<span class="dev-link'+(built[n]&&built[NODES[i+1]]?' on':'')+'">—</span>':'');
 }).join('')+'</div><div class="dev-track"><span id="dev-packet">📦 PACKET</span></div>'+
 '<p id="dev-builder-msg" aria-live="polite">This is one example topology: Client → Switch → Router → Firewall → Internet → Server. Load a challenge, restore missing devices, then send the packet. Real paths can differ.</p>'+
 '<button id="dev-send">▶ Send packet</button> <button id="dev-reset-build">Reset full path</button>'+
 '<p><b>100 builder challenges</b> (generated missing-hop patterns). Solved: <b id="dev-build-count">'+builderStatus()+'</b> / 100</p>'+
 '<label>Challenge <select id="dev-build-picker"><option value="">Free practice — select a challenge</option>'+BUILD_CHALLENGES.map(function(c,i){return '<option value="'+i+'">'+esc(c.title)+'</option>'}).join('')+'</select></label>'+
 '<button id="dev-build-load">Load challenge</button> <button id="dev-build-random">🎲 Random challenge</button>';
 $$('[data-node]',host).forEach(function(b){b.onclick=function(){built[b.dataset.node]=!built[b.dataset.node];renderBuilder()}});
 var picker=$('#dev-build-picker',host);picker.value=activeChallenge===null?'':String(activeChallenge);
 var bl=$('#dev-build-load',host);if(bl)bl.onclick=function(){if(picker.value!=='')loadChallenge(Number(picker.value))};
 var br=$('#dev-build-random',host);if(br)br.onclick=function(){loadChallenge(Math.floor(Math.random()*BUILD_CHALLENGES.length))};
 $('#dev-reset-build',host).onclick=function(){activeChallenge=null;store.set('builderChallenge',null);NODES.forEach(function(n){built[n]=true});renderBuilder()};
 $('#dev-send',host).onclick=function(){
  cancelBuilder();
  var missing=NODES.filter(function(n){return !built[n];});
  var msg=$('#dev-builder-msg',host),packet=$('#dev-packet',host),challenge=activeChallenge;
  if(missing.length){msg.textContent='Packet stopped in this example. Missing: '+missing.join(', ')+'. Restore each required device.';packet.style.left='0';return}
  function finish(){
   cancelBuilder();
   if(challenge!==null&&challenge===activeChallenge){buildSolved[challenge]=true;store.set('builderSolved',Object.keys(buildSolved).map(Number));$('#dev-build-count',host).textContent=builderStatus();}
   msg.textContent='Arrived at Server. This example reply uses the reverse path; real networks can use different return routes.';
  }
  if(!packetMotionOn()){packet.style.left='92%';finish();return}
  msg.textContent='Packet travelling through the illustrated topology…';
  var stops=[0,18,38,58,78,92],i=0;packet.style.left='0';
  builderTimer=setInterval(function(){i++;if(i>=stops.length){finish();return}
   packet.style.left=stops[i]+'%';msg.textContent='Packet travelling… now at '+NODES[i]+' ('+(i+1)+' of 6 example hops)';},900);
 };

}

/* 100 builder challenges: generated missing-hop patterns x contexts */
var BUILD_CHALLENGES=[];
(function(){
 var ctx=['office','branch','home lab','school','clinic','warehouse','retail store','remote site','data closet','training room'];
 for(var i=0;i<100;i++){
  var missing=[];NODES.forEach(function(n,j){if(((i>>j)&1)&&j>0&&j<5)missing.push(n)});
  if(!missing.length)missing=[NODES[1+(i%4)]];
  BUILD_CHALLENGES.push({title:'Challenge '+(i+1)+' · '+ctx[i%10]+' — find what is missing',missing:missing});
 }
})();
var buildSolved=Object.fromEntries(store.get('builderSolved',[]).map(id=>[id,true]));
function loadChallenge(idx){
 var c=BUILD_CHALLENGES[idx];if(!c)return;
 activeChallenge=idx;store.set('builderChallenge',idx);
 NODES.forEach(function(n){built[n]=c.missing.indexOf(n)<0});
 renderBuilder();
 var msg=$('#dev-builder-msg');if(msg)msg.innerHTML='🧩 <b>'+esc(c.title)+'</b><br>Restore every missing device in this example, then send the packet.';
 var sel=$('#dev-build-picker');if(sel)sel.value=idx;
}

/* 5. Subnet visual calculator */
function calcSubnet(){
 var out=$('#dev-subnet-out');if(!out)return;
 var r=AcademyQuality.subnet($('#dev-ip').value,$('#dev-prefix').value);
 if(!r){out.textContent='Enter a valid IPv4 address and a whole-number prefix 0–32. Example: 192.168.10.130 and 26.';return}
 var pct=Math.max(2,Math.min(100,r.total/256*100));
 out.innerHTML='<div class="dev-subnet-bar" role="img" aria-label="Subnet size visual"><i style="width:'+pct+'%"></i></div>'+
  '<ul><li><b>Network:</b> '+r.network+'/'+r.prefix+'</li><li><b>Broadcast:</b> '+(r.broadcast||'Not applicable')+'</li>'+
  '<li><b>Usable range:</b> '+r.first+' – '+r.last+'</li><li><b>Usable hosts:</b> '+r.usable.toLocaleString()+' (total addresses '+r.total.toLocaleString()+')</li>'+
  '<li><b>Mask:</b> '+r.mask+'</li></ul>'+
  '<p>'+(r.prefix===31?'/31 is for point-to-point links (RFC 3021): both addresses are usable and there is no directed broadcast.':r.prefix===32?'/32 represents a single host route; there is no subnet broadcast.':'For ordinary IPv4 subnets (/0–/30), the first and last addresses are reserved as network and broadcast; usable host addresses are between them. Special-use addresses and actual allocation policies still apply.')+'</p>';
}

/* 6. Interview mock — timer + scoring */
var mock={q:null,left:90,timer:null,score:0,asked:0};
function mockQuestion(){
 try{
  if(typeof INTERVIEW_BANK_ROLES!=='undefined'&&typeof interviewBankQuestion==='function'){
   var r=Math.floor(Math.random()*INTERVIEW_BANK_ROLES.length);
   var t=Math.floor(Math.random()*INTERVIEW_BANK_ROLES[r].topics.length);
   var f=Math.floor(Math.random()*25);
   return interviewBankQuestion(r,t,f);
  }
 }catch(e){}
 return {role:'Helpdesk',difficulty:'Beginner',question:'A user says the internet is down. Walk me through your first checks.',answer:'Scope first (one user or everyone), check link/IP/gateway/DNS in order, gather evidence, fix safely, verify with the user, document.'};
}
function renderMock(){
 var host=$('#dev-mock');if(!host)return;
 if(!mock.q){host.innerHTML='<p><b>8,000 interview questions</b> in the bank. One question, <b>90 seconds</b> to answer out loud. Then reveal the model answer and score yourself honestly.</p><p>Score so far: <b>'+mock.score+'</b> from '+mock.asked+' question(s).</p><button id="dev-mock-start">▶ Start mock question</button>';
  $('#dev-mock-start',host).onclick=function(){mock.q=mockQuestion();mock.left=90;renderMock();
   clearInterval(mock.timer);mock.timer=setInterval(function(){mock.left--;var el=$('#dev-mock-time');if(el)el.textContent=mock.left+'s';if(mock.left<=0){clearInterval(mock.timer);var m=$('#dev-mock-msg');if(m)m.textContent='⏰ Time. Reveal the answer and score yourself.'}},1000)};
  return}
 host.innerHTML='<p><b>'+esc(mock.q.role||'Interview')+' · '+esc(mock.q.difficulty||'')+'</b> · ⏱ <b id="dev-mock-time">'+mock.left+'s</b></p><p class="dev-question">'+esc(mock.q.question)+'</p><p id="dev-mock-msg" aria-live="polite">Answer out loud: impact → evidence → safe fix → verify → document.</p><button id="dev-mock-reveal">Reveal model answer</button><div id="dev-mock-answer"></div>';
 $('#dev-mock-reveal',host).onclick=function(){clearInterval(mock.timer);
  $('#dev-mock-answer',host).innerHTML='<p><b>Model answer:</b> '+esc(mock.q.answer)+'</p><p>Score yourself:</p><button data-score="0">Not yet (0)</button> <button data-score="1">With hints (1)</button> <button data-score="2">On my own (2)</button>';
  $$('[data-score]',host).forEach(function(b){b.onclick=function(){mock.score+=+b.dataset.score;mock.asked++;mock.q=null;renderMock()}})};
}

/* 7. Weak-topic detector + review plan */
function weakPlan(){
 var list=lessons(),done=new Set(read('done',[])),quiz=new Set(read('quiz',[])),lab=new Set(read('lab',[])),review=read('review',{});
 var byTrack={};
 list.forEach(function(l){
  var t=l.track||'workflow';byTrack[t]=byTrack[t]||{total:0,done:0,quiz:0,lab:0,review:0,next:null};
  var b=byTrack[t];b.total++;if(done.has(l.id))b.done++;if(quiz.has(l.id))b.quiz++;if(lab.has(l.id))b.lab++;
  if(review[l.id])b.review++;
  if(!b.next&&!done.has(l.id))b.next=l;
 });
 var rows=Object.keys(byTrack).map(function(t){var b=byTrack[t];return {t:t,b:b,pct:b.total?Math.round(b.done/b.total*100):0}})
  .sort(function(a,c){return (c.b.review-a.b.review)||(a.pct-c.pct)});
 var due=Object.keys(review).filter(function(id){return review[id]&&review[id].due<=Date.now()}).length;
 return {rows:rows,due:due,started:done.size+quiz.size+lab.size};
}
function renderWeak(){
 var host=$('#dev-weak');if(!host)return;var w=weakPlan();
 if(new Set([...read('done',[]),...read('quiz',[]),...read('lab',[])]).size<5){host.innerHTML='<p>Not enough lessons yet — finish a few lessons, then return for a review plan. Progress alone is not proof of mastery.</p>';return}
 host.innerHTML='<p><b>'+w.due+' review(s) due now.</b> Topics to review first:</p>'+w.rows.map(function(r){
  return '<div class="dev-weak-row"><span><b>'+esc(r.t)+'</b> · '+r.pct+'% complete · quiz '+r.b.quiz+' · lab '+r.b.lab+' · review queue '+r.b.review+'</span>'+
   (r.b.next?'<button data-open="'+r.b.next.id+'">Next: '+esc(r.b.next.title)+'</button>':'<span>✔ complete</span>')+'</div>';
 }).join('')+'<p>💡 Plan: clear due reviews first, then a topic with outstanding review or unfinished material, one lesson + quiz + lab per session.</p>';
 $$('[data-open]',host).forEach(function(b){b.onclick=function(){try{if(typeof goto==='function')goto(+b.dataset.open);else if(typeof openLesson==='function')openLesson(+b.dataset.open)}catch(e){}}});
}

function render(){
 var host=$('#dev-tools');if(!host)return;
 host.innerHTML='<h2>🧭 Practice tools — learn by doing</h2><p class="dev-note">Original, free, simulated safely in your browser. Nothing touches your real machine.</p><div class="dev-grid">'+
 '<section class="dev-card"><h3>🧒 Explain like a beginner</h3><p>Every lesson now has an <b>Explain like a beginner</b> button beside Bookmark — simple words, real-life analogy, steps in order, beginner trap.</p><button id="dev-explain-jump">Try it on the current lesson</button></section>'+
 '<section class="dev-card"><h3>🧮 Subnet visual calculator</h3><label>IP address <input id="dev-ip" value="192.168.10.130"></label><label>Prefix / <input id="dev-prefix" type="number" min="0" max="32" value="26"></label><button id="dev-subnet">Calculate + show visually</button><div id="dev-subnet-out" aria-live="polite"></div></section>'+
 '<section class="dev-card"><h3>🎫 Troubleshooting simulator</h3><div id="dev-sim"></div></section>'+
 '<section class="dev-card dev-wide"><h3>⌨️ Command playground</h3><p><b>100+ simulated commands</b> loaded. Type a command — safe simulation with instant feedback, try <code>help</code>.</p><pre id="dev-term-out" aria-live="polite">Sysadmin Academy playground — type help</pre><form id="dev-term-form"><label>Command <input id="dev-term-in" autocomplete="off" placeholder="ping 192.168.1.1"></label><button>Run</button></form></section>'+
 '<section class="dev-card dev-wide"><h3>🧱 Network builder</h3><div id="dev-builder"></div></section>'+
 '<section class="dev-card"><h3>🎤 Interview mock mode</h3><div id="dev-mock"></div></section>'+
 '<section class="dev-card"><h3>🎯 Weak-topic detector</h3><div id="dev-weak"></div><button id="dev-weak-refresh">Refresh my plan</button></section>'+
 '</div>';
 renderSim();renderBuilder();var savedChallenge=store.get('builderChallenge',null);if(savedChallenge!==null)loadChallenge(savedChallenge);renderMock();renderWeak();calcSubnet();
 $('#dev-term-form').onsubmit=function(e){e.preventDefault();runPlayground($('#dev-term-in').value);$('#dev-term-in').value='';$('#dev-term-in').focus()};
 $('#dev-subnet').onclick=calcSubnet;
 $('#dev-weak-refresh').onclick=renderWeak;window.addEventListener('hashchange',renderWeak);document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-page-link="practice"]'))setTimeout(renderWeak,80)});
 $('#dev-explain-jump').onclick=function(){installExplain();var b=$('#dev-explain-btn');if(b){b.scrollIntoView({block:'center',behavior:'smooth'});if($('#dev-explain').hidden)b.click()}};
}
function init(){
 installExplain();
 if($('#dev-tools'))return;
 var host=document.createElement('section');host.id='dev-tools';host.className='dev-tools home-section';
 var home=$('#home')||$('main')||document.body;
 var footer=home.querySelector('footer');
 if(footer)home.insertBefore(host,footer);else home.appendChild(host);
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

