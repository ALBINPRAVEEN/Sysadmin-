/* Sysadmin Academy dev preview — original code, free, local-only. No accounts, no tracking, no copied content. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function load(k,d){try{var v=localStorage.getItem('sysadmin-academy-dev-'+k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem('sysadmin-academy-dev-'+k,JSON.stringify(v))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function seed(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
function lessons(){try{return (typeof LESSONS!=='undefined'&&LESSONS.length)?LESSONS:[]}catch(e){return[]}}
function completedCount(){var n=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('sysadmin-academy-')===0){var v=localStorage.getItem(k)||'';var m=v.match(/"done"|"complete"|true/g);if(m)n+=0}}}catch(e){}return load('certCount',0)}

var CHALLENGES=[
 'Explain DHCP DORA out loud in 60 seconds, naming every hop.',
 'Write the exact path Client → Switch → Router → Firewall → Internet → Server from memory.',
 'Subnet 192.168.10.0/26: network, broadcast, usable range — no calculator first.',
 'List 5 checks when a user says “the internet is down”, in order.',
 'Explain DNS vs DHCP to a non-technical person in 3 sentences.',
 'Write a safe password-reset checklist with identity verification.',
 'Name the OSI layer for: switch, router, TLS, HTTP, cable.',
 'Draft a ticket update: impact, what you checked, next step, ETA.',
 'Explain MFA fatigue and how you would stop it.',
 'List your backup rule: copies, media, offsite, and a restore test.'
];

function daily(){
 var t=today(),list=lessons();
 var lesson=list.length?list[seed(t)%list.length]:null;
 var chal=CHALLENGES[seed('c'+t)%CHALLENGES.length];
 var done=load('dailyDone',{}),streak=load('streak',{count:0,last:''});
 return {t:t,lesson:lesson,chal:chal,done:!!done[t],streak:streak};
}
function markDaily(){
 var t=today(),done=load('dailyDone',{});if(done[t])return;
 done[t]=true;save('dailyDone',done);
 var s=load('streak',{count:0,last:''});
 var y=new Date();y.setDate(y.getDate()-1);
 var yk=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
 s.count=(s.last===yk)?s.count+1:1;s.last=t;save('streak',s);render();
}

function jobs(){return load('jobs',[])}
function renderJobs(el){
 var list=jobs();
 el.innerHTML=list.length?list.map(function(j,i){
  return '<li><b>'+esc(j.role)+'</b> @ '+esc(j.company)+' — '+esc(j.status)+' <button data-del="'+i+'" aria-label="Delete job">✕</button></li>';
 }).join(''):'<li>No jobs tracked yet. Add your first application below.</li>';
 el.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){var l=jobs();l.splice(+b.dataset.del,1);save('jobs',l);render()}});
}

function bullets(skills){
 return skills.split(',').map(function(s){return s.trim()}).filter(Boolean).map(function(s){
  return '• Built hands-on '+s+' skills through guided labs, troubleshooting scenarios and documented practice projects.';
 }).join('\n');
}

function render(){
 var host=$('#dev-tools');if(!host)return;
 var d=daily();
 host.innerHTML=
 '<h2>🚀 Dev preview — new free tools</h2><p class="dev-note">Testing build on the <b>dev</b> branch. Everything below is original, free and stored only in your browser.</p>'+
 '<div class="dev-grid">'+
  '<section class="dev-card"><h3>📅 Daily challenge</h3><p>'+esc(d.chal)+'</p>'+
   (d.lesson?'<p>Lesson of the day: <b>'+esc(d.lesson.title)+'</b></p>':'')+
   '<p>🔥 Streak: <b>'+d.streak.count+' day(s)</b></p>'+
   '<button id="dev-daily" '+(d.done?'disabled':'')+'>'+(d.done?'✔ Done today':'Mark today done')+'</button></section>'+
  '<section class="dev-card"><h3>🎓 Completion certificate</h3>'+
   '<label>Your name <input id="dev-name" placeholder="Full name" value="'+esc(load('name',''))+'"></label>'+
   '<label>Items completed <input id="dev-count" type="number" min="0" value="'+esc(load('certCount',0))+'"></label>'+
   '<button id="dev-cert">Print / save certificate</button>'+
   '<p class="dev-note">Personal completion record only — not an accredited qualification.</p></section>'+
  '<section class="dev-card"><h3>💼 Job tracker</h3><ul id="dev-jobs"></ul>'+
   '<label>Role <input id="dev-role" placeholder="Helpdesk Analyst"></label>'+
   '<label>Company <input id="dev-company" placeholder="Company"></label>'+
   '<label>Status <select id="dev-status"><option>Applied</option><option>Interview</option><option>Offer</option><option>Rejected</option></select></label>'+
   '<button id="dev-addjob">Add job</button></section>'+
  '<section class="dev-card"><h3>📄 Resume bullets</h3>'+
   '<label>Skills (comma separated) <input id="dev-skills" placeholder="Active Directory, Intune, DNS, PowerShell"></label>'+
   '<button id="dev-bullets">Generate bullets</button><pre id="dev-out" aria-live="polite"></pre></section>'+
  '<section class="dev-card"><h3>🛠 Corrections &amp; ideas</h3>'+
   '<p>Found a mistake? Community corrections keep every lesson accurate.</p>'+
   '<a class="dev-btn" target="_blank" rel="noopener" href="https://github.com/ALBINPRAVEEN/Sysadmin-/issues/new?title='+encodeURIComponent('Correction: ')+'&body='+encodeURIComponent('Lesson/page:\nWhat is wrong:\nCorrect information + official source link:\n')+'">Report a correction on GitHub</a></section>'+
  '<section class="dev-card"><h3>🧭 Study buddy</h3><p>Stuck? Use this order every time:</p><ol>'+
   '<li>Watch the packet/workflow slowly.</li><li>Say each hop out loud.</li><li>Read the commands before the lab.</li>'+
   '<li>Do the lab, then the quiz.</li><li>Write one sentence: what breaks, and how do I prove it?</li></ol></section>'+
 '</div>';
 $('#dev-daily').onclick=markDaily;
 renderJobs($('#dev-jobs'));
 $('#dev-addjob').onclick=function(){
  var role=$('#dev-role').value.trim(),company=$('#dev-company').value.trim();
  if(!role||!company){alert('Add role and company first.');return}
  var l=jobs();l.push({role:role,company:company,status:$('#dev-status').value});save('jobs',l);render();
 };
 $('#dev-bullets').onclick=function(){$('#dev-out').textContent=bullets($('#dev-skills').value)||'Type at least one skill.'};
 $('#dev-cert').onclick=function(){
  var name=$('#dev-name').value.trim()||'Learner',count=+$('#dev-count').value||0;
  save('name',name);save('certCount',count);
  var w=window.open('','_blank');if(!w){alert('Allow pop-ups to print the certificate.');return}
  w.document.write('<!doctype html><title>Certificate</title><style>body{font-family:Georgia,serif;text-align:center;padding:60px;color:#12131a} .box{border:6px double #6d5cff;padding:50px} h1{font-size:42px} .name{font-size:34px;color:#6d5cff}</style><div class="box"><h1>Certificate of Completion</h1><p>This is to certify that</p><p class="name">'+esc(name)+'</p><p>completed '+count+' learning items on <b>Sysadmin Academy</b></p><p>'+esc(today())+'</p><p><small>Independent educational project. Personal completion record only — not an accredited qualification.</small></p></div><script>window.print()<\/script>');
  w.document.close();
 };
}

function init(){
 if($('#dev-tools'))return;
 var host=document.createElement('section');
 host.id='dev-tools';host.className='dev-tools';
 var main=$('main')||document.body;
 main.appendChild(host);render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
