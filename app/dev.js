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
var ANALOGY={networking:'Think of it like posting a parcel: every device on the route reads the address, then hands it to the next stop. Nothing skips a stop.',
security:'Think of it like a building: prove who you are, only open the doors you need, and keep a camera log of what happened.',
linux:'Think of it like a workshop: the shell is your hands, services are machines running in the background, and files are the labelled drawers.',
windows:'Think of it like an office: identity says who you are, policy is the rule book, servers provide the shared services, and logs are the sign-in book.',
workflow:'Think of it like a repair job: understand the problem, prove the cause, fix safely, test it, then write down what you did.'};
function explainHTML(l){
 if(!l)return '<p>Open a lesson first.</p>';
 var steps=(l.steps||[]).slice(0,6).map(function(s,i){return '<li><b>Step '+(i+1)+' — '+esc(s.label)+':</b> '+esc(s.detail)+'</li>'}).join('');
 var ideas=(l.concepts||[]).slice(0,3).map(function(c){return '<li>'+esc(c)+'</li>'}).join('');
 return '<p><b>In simple words:</b> '+esc(l.summary)+'</p><p>'+esc(ANALOGY[l.track]||ANALOGY.workflow)+'</p>'+
  (ideas?'<p><b>Remember these 3 things:</b></p><ul>'+ideas+'</ul>':'')+
  (steps?'<p><b>What happens, in order:</b></p><ol>'+steps+'</ol>':'')+
  (l.mistake?'<p><b>Beginner trap:</b> '+esc(l.mistake)+'</p>':'')+
  '<p><b>Now do this:</b> watch the animation slowly, say each step out loud, read the commands, then try the lab and quiz.</p>';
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
];
var sim={ticket:0,step:0,score:0,done:false};
function renderSim(){
 var host=$('#dev-sim');if(!host)return;var t=TICKETS[sim.ticket];
 if(sim.done){host.innerHTML='<p><b>✔ Ticket solved.</b> Score '+sim.score+'/'+t.steps.length+'. '+(sim.score===t.steps.length?'Perfect evidence-first work.':'Review the explanations, then try again.')+'</p><button data-sim="next">Next ticket →</button> <button data-sim="retry">Retry this ticket</button>';}
 else{var s=t.steps[sim.step];
  host.innerHTML='<p><b>'+esc(t.title)+'</b></p><p>'+esc(t.brief)+'</p><p><b>Step '+(sim.step+1)+' of '+t.steps.length+': '+esc(s.q)+'</b></p>'+
   s.opts.map(function(o,i){return '<button class="dev-opt" data-opt="'+i+'">'+esc(o)+'</button>'}).join('')+'<p class="dev-feedback" aria-live="polite"></p>';}
 $$('[data-opt]',host).forEach(function(b){b.onclick=function(){
  var s=TICKETS[sim.ticket].steps[sim.step],ok=+b.dataset.opt===s.a;
  if(ok)sim.score++;
  $('.dev-feedback',host).innerHTML=(ok?'✅ Correct. ':'❌ Not safe/best. ')+esc(s.why)+' <button data-sim="cont">Continue →</button>';
  $$('[data-opt]',host).forEach(function(x){x.disabled=true});
  $('[data-sim="cont"]',host).onclick=function(){sim.step++;if(sim.step>=TICKETS[sim.ticket].steps.length)sim.done=true;renderSim()};
 }});
 $$('[data-sim="next"]',host).forEach(function(b){b.onclick=function(){sim={ticket:(sim.ticket+1)%TICKETS.length,step:0,score:0,done:false};renderSim()}});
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
function renderBuilder(){
 var host=$('#dev-builder');if(!host)return;
 host.innerHTML='<div class="dev-nodes">'+NODES.map(function(n,i){
  return '<button type="button" class="dev-node'+(built[n]?' on':'')+'" data-node="'+n+'" aria-pressed="'+!!built[n]+'"><b>'+(i+1)+'</b> '+n+'<small>'+(built[n]?'placed':'missing')+'</small></button>'+(i<NODES.length-1?'<span class="dev-link'+(built[n]&&built[NODES[i+1]]?' on':'')+'">—</span>':'');
 }).join('')+'</div><div class="dev-track"><span id="dev-packet">📦 PACKET</span></div>'+
 '<p id="dev-builder-msg" aria-live="polite">Tap a device to remove/add it. Then send the packet — it must travel Client → Switch → Router → Firewall → Internet → Server, no skipped hops.</p>'+
 '<button id="dev-send">▶ Send packet</button> <button id="dev-reset-build">Reset full path</button>';
 $$('[data-node]',host).forEach(function(b){b.onclick=function(){built[b.dataset.node]=!built[b.dataset.node];renderBuilder()}});
 $('#dev-reset-build',host).onclick=function(){NODES.forEach(function(n){built[n]=true});renderBuilder()};
 $('#dev-send',host).onclick=function(){
  var missing=NODES.filter(function(n){return !built[n]});
  var msg=$('#dev-builder-msg',host),packet=$('#dev-packet',host);
  if(missing.length){msg.innerHTML='❌ Packet stopped. Missing hop: <b>'+esc(missing.join(', '))+'</b>. In a real network the packet cannot skip it — add it back and send again.';packet.style.left='0';return}
  msg.textContent='📦 Packet travelling: Client → Switch → Router → Firewall → Internet → Server…';
  var stops=[0,18,38,58,78,92],i=0;packet.style.left='0';
  var timer=setInterval(function(){i++;if(i>=stops.length){clearInterval(timer);msg.innerHTML='✔ Arrived at Server. Reply travels back in reverse: Server → Internet → Firewall → Router → Switch → Client.';return}
   packet.style.left=stops[i]+'%';msg.textContent='📦 Packet travelling… now at '+NODES[i]+' ('+(i+1)+' of 6 hops)';},900);
 };
}

/* 5. Subnet visual calculator */
function ipToInt(ip){var p=ip.split('.');if(p.length!==4)return null;var n=0;for(var i=0;i<4;i++){if(!/^\d+$/.test(p[i]))return null;var v=+p[i];if(v<0||v>255)return null;n=n*256+v}return n>>>0}
function intToIp(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
function calcSubnet(){
 var ipEl=$('#dev-ip'),pfEl=$('#dev-prefix'),out=$('#dev-subnet-out');if(!out)return;
 var ip=ipToInt(ipEl.value.trim()),prefix=+pfEl.value;
 if(ip===null||!(prefix>=0&&prefix<=32)){out.innerHTML='❌ Enter a valid IPv4 address and prefix 0–32. Example: 192.168.10.130 and 26.';return}
 var mask=prefix===0?0:(0xffffffff<<(32-prefix))>>>0;
 var network=(ip&mask)>>>0,broadcast=(network|(~mask>>>0))>>>0;
 var total=Math.pow(2,32-prefix);
 var usable=prefix>=31?total:total-2;
 var first=prefix>=31?network:network+1,last=prefix>=31?broadcast:broadcast-1;
 var pct=Math.max(2,Math.min(100,total/256*100));
 out.innerHTML='<div class="dev-subnet-bar" role="img" aria-label="Subnet size visual"><i style="width:'+pct+'%"></i></div>'+
  '<ul><li><b>Network:</b> '+intToIp(network)+'/'+prefix+'</li><li><b>Broadcast:</b> '+intToIp(broadcast)+'</li>'+
  '<li><b>Usable range:</b> '+intToIp(first)+' – '+intToIp(last)+'</li><li><b>Usable hosts:</b> '+usable.toLocaleString()+' (total addresses '+total.toLocaleString()+')</li>'+
  '<li><b>Mask:</b> '+intToIp(mask)+'</li></ul>'+
  '<p>💡 Beginner rule: network = first address, broadcast = last address, devices use the middle. '+(prefix===31?'/31 is a special point-to-point link (RFC 3021): both addresses usable.':prefix===32?'/32 is a single host route.':'')+'</p>';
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
 if(!mock.q){host.innerHTML='<p>One question, <b>90 seconds</b> to answer out loud. Then reveal the model answer and score yourself honestly.</p><p>Score so far: <b>'+mock.score+'</b> from '+mock.asked+' question(s).</p><button id="dev-mock-start">▶ Start mock question</button>';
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
 if(!w.started){host.innerHTML='<p>No progress yet — that is fine. Start with lesson 1, do the quiz + lab, then come back. This detector will show your weakest topics and a review plan automatically.</p>';return}
 host.innerHTML='<p><b>'+w.due+' review(s) due now.</b> Weakest first:</p>'+w.rows.map(function(r){
  return '<div class="dev-weak-row"><span><b>'+esc(r.t)+'</b> · '+r.pct+'% complete · quiz '+r.b.quiz+' · lab '+r.b.lab+' · review queue '+r.b.review+'</span>'+
   (r.b.next?'<button data-open="'+r.b.next.id+'">Next: '+esc(r.b.next.title)+'</button>':'<span>✔ complete</span>')+'</div>';
 }).join('')+'<p>💡 Plan: clear due reviews first, then the weakest topic, one lesson + quiz + lab per session.</p>';
 $$('[data-open]',host).forEach(function(b){b.onclick=function(){try{if(typeof goto==='function')goto(+b.dataset.open);else if(typeof openLesson==='function')openLesson(+b.dataset.open)}catch(e){}}});
}

function render(){
 var host=$('#dev-tools');if(!host)return;
 host.innerHTML='<h2>🧭 Practice tools — learn by doing</h2><p class="dev-note">Dev preview on the <b>dev</b> branch. Original, free, simulated safely in your browser. Nothing touches your real machine.</p><div class="dev-grid">'+
 '<section class="dev-card"><h3>🧒 Explain like a beginner</h3><p>Every lesson now has an <b>Explain like a beginner</b> button beside Bookmark — simple words, real-life analogy, steps in order, beginner trap.</p><button id="dev-explain-jump">Try it on the current lesson</button></section>'+
 '<section class="dev-card"><h3>🎫 Troubleshooting simulator</h3><div id="dev-sim"></div></section>'+
 '<section class="dev-card dev-wide"><h3>⌨️ Command playground</h3><p>Type a command. Safe simulation with instant feedback — try <code>help</code>.</p><pre id="dev-term-out" aria-live="polite">Sysadmin Academy playground — type help</pre><form id="dev-term-form"><label>Command <input id="dev-term-in" autocomplete="off" placeholder="ping 192.168.1.1"></label><button>Run</button></form></section>'+
 '<section class="dev-card dev-wide"><h3>🧱 Network builder</h3><div id="dev-builder"></div></section>'+
 '<section class="dev-card"><h3>🧮 Subnet visual calculator</h3><label>IP address <input id="dev-ip" value="192.168.10.130"></label><label>Prefix / <input id="dev-prefix" type="number" min="0" max="32" value="26"></label><button id="dev-subnet">Calculate + show visually</button><div id="dev-subnet-out" aria-live="polite"></div></section>'+
 '<section class="dev-card"><h3>🎤 Interview mock mode</h3><div id="dev-mock"></div></section>'+
 '<section class="dev-card dev-wide"><h3>🎯 Weak-topic detector</h3><div id="dev-weak"></div><button id="dev-weak-refresh">Refresh my plan</button></section>'+
 '</div>';
 renderSim();renderBuilder();renderMock();renderWeak();calcSubnet();
 $('#dev-term-form').onsubmit=function(e){e.preventDefault();runPlayground($('#dev-term-in').value);$('#dev-term-in').value='';$('#dev-term-in').focus()};
 $('#dev-subnet').onclick=calcSubnet;
 $('#dev-weak-refresh').onclick=renderWeak;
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
