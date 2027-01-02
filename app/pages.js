/* Subpages: clean main page, everything else on its own page (hash routes).
   Original code. Sections keep working; only visibility changes. */
(function(){
'use strict';
var PAGES={
 home:{label:'🏠 Home',title:'Home',desc:'Start here, see your progress, then choose where to go next.',sections:['startHere']},
 courses:{label:'🎓 Courses',title:'Courses & roadmap',desc:'Structured paths from zero to sysadmin: 140-week plan, program levels, certifications and the seven learning paths.',sections:['fullTimeSection','programSection','certSection','roadmapSection']},
 lessons:{label:'🔎 Lessons',title:'Find a lesson',desc:'Search all 1,558 items and look up plain-English words in the glossary.',sections:['catalogSection','glossarySection']},
 practice:{label:'🧭 Practice',title:'Practice tools',desc:'Ticket simulator, command playground, network builder, subnet calculator, interview mock and weak-topic review.',sections:['dev-tools','practiceSection']},
 pro:{label:'🛠 Advanced practice',title:'Advanced practice studio',desc:'Packet capture, AD/Entra, log analyzer, config validator, incident game and cert exam simulator.',sections:['pro-tools']},
 cheat:{label:'⌨️ Cheat sheets',title:'Cheat sheets & checklists',desc:'Commands you will use every week, plus real-world checklists. Search, copy, download or print.',sections:['revisionSection','cheatSection','checklistSection']},
 labs:{label:'🧪 Labs',title:'Labs',desc:'Official vendor labs, real lab setup guides, hands-on exercises and walkthroughs.',sections:['officialLabs','cloudSetup','handsOnSection','mediaSection']},
 interviews:{label:'💼 Interviews',title:'Interview preparation',desc:'60 curated cases plus 1,000 generated practice variations for each of 8 job roles.',sections:['interviewSection']}
};
var GUIDES={
 home:{learn:['How IT works, from your first command to running production services','158 animated lessons, 400 evidence cards and 1,000 practice drills','A clear order: foundations first, then networking, systems, cloud and security'],order:['Take the 10-question start check below','Open Courses and follow your level in order','Use Practice tools after each course, not instead of it'],outcome:'You always know what to learn next, and why.'},
 courses:{learn:['22 courses in levels, from computer basics to enterprise design','The 140-week plan if you want a steady weekly pace','18 certification paths mapped to the lessons that prepare you'],order:['Start at your level — do not skip foundations','Finish a course assessment before moving up','Use the roadmap paths to specialise after the core'],outcome:'A structured foundation for system administration.'},
 lessons:{learn:['Every one of the 1,558 items, searchable by topic','Plain-English glossary for words you meet in lessons','Animated diagrams that travel slowly, hop by hop'],order:['Search a topic, open the animated lesson first','Read the evidence cards for judgement','Finish with drills until the calculation is automatic'],outcome:'Find and understand any single topic in minutes.'},
 practice:{learn:['500 ticket scenarios: diagnose like a real support desk','Command playground and an example network topology builder','Subnet calculator, interview mock and weak-topic review'],order:['Explain like a beginner on any lesson you found hard','Do 5 tickets a day, evidence before fixing','Review weak topics weekly until they turn green'],outcome:'Hands-on confidence, not just reading.'},
 pro:{learn:['Packet capture reading, AD/Entra sign-in decisions','Log analysis and config validation with real patterns','Incident game and timed cert exam simulator, 100+ items each'],order:['Packet viewer first: see what really travelled','Then identity and logs: who, what, when','Finish with the exam simulator under time'],outcome:'Professional troubleshooting under pressure.'},
 cheat:{learn:['46 cheat sheets, 425 commands and facts you will reuse weekly','Checklists for real jobs: joiners, backups, incidents','Search, copy, download or print any sheet'],order:['Keep this page open while you do labs','Copy a command only when you understand it','Print the sheets for your desk'],outcome:'Fast, correct recall on the job.'},
 labs:{learn:['12 official vendor labs (Cisco, Microsoft and more)','Real lab setup guides for home and cloud','Hands-on exercises and walkthroughs in order'],order:['Set up one small lab first, not five','Break it on purpose, then fix it','Write down what you did — that is your portfolio'],outcome:'Real systems you built and can explain.'},
 interviews:{learn:['60 curated interview cases with model answers','1,000 generated variations for each of 8 job roles','Beginner, intermediate and advanced levels with filters'],order:['Pick your target role and filter to Beginner','Say answers out loud in 60–90 seconds','Use the mock mode timer before real interviews'],outcome:'Calm, structured answers with evidence.'}
};
var SECTION_PAGE={};
Object.keys(PAGES).forEach(function(p){PAGES[p].sections.forEach(function(id){SECTION_PAGE[id]=p})});
var current='home';
function $(s){return document.querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pageOf(el){
 while(el&&el!==document.body){if(el.id&&SECTION_PAGE[el.id])return SECTION_PAGE[el.id];el=el.parentElement}
 return null;
}
function ensureIds(){
 /* roadmap section has no id in index.html */
 var pg=$('#pathGrid');if(pg){var s=pg.closest('section');if(s&&!s.id)s.id='roadmapSection'}
}
function buildHub(){
 var home=$('#home');if(!home||$('#pageHub'))return;
 var hub=document.createElement('section');
 hub.id='pageHub';hub.className='home-section page-hub';
 hub.innerHTML='<div class="section-heading"><div><p class="eyebrow">CHOOSE YOUR NEXT STEP</p><h2>What do you want to do?</h2><p class="muted">Choose an activity or continue your current course.</p></div></div><div class="hub-grid">'+
  Object.keys(PAGES).filter(function(p){return p!=='home'}).map(function(p){
   return '<a class="hub-card" href="#page/'+p+'" data-page-link="'+p+'"><strong>'+esc(PAGES[p].label)+'</strong><span>'+esc(PAGES[p].desc)+'</span><em>Open page →</em></a>';
  }).join('')+'</div>';
 var start=$('#startHere');
 if(start)start.after(hub);else{var w=home.querySelector('.welcome');if(w)w.after(hub);else home.prepend(hub)}
 /* page header shown on subpages */
 var head=document.createElement('section');
 head.id='pageHead';head.className='page-head';head.hidden=true;
 head.innerHTML='<button type="button" class="chip-btn" id="pageBack">← Back to home</button><h1 id="pageTitle" tabindex="-1"></h1><p class="muted" id="pageDesc"></p><p id="searchStatus" class="search-status" role="status" aria-live="polite"></p><div id="pageGuide" class="page-guide"></div>';
 var nav=$('#quickNav');
 if(nav)nav.after(head);else home.prepend(head);
 $('#pageBack').onclick=function(){showPage('home',true)};
}
function orderSections(home){
 var footer=home.querySelector(':scope > footer');
 Object.keys(PAGES).filter(function(pg){return pg!=='home'}).forEach(function(pg){PAGES[pg].sections.forEach(function(id){
  var sec=document.getElementById(id);
  if(sec&&sec.parentElement===home&&footer)home.insertBefore(sec,footer);
 })});
}
function applyVisibility(){
 var home=$('#home');if(!home)return;
 ensureIds();orderSections(home);
 document.body.dataset.page=current;
 Array.prototype.forEach.call(home.querySelectorAll(':scope > section'),function(sec){
  if(sec.classList.contains('welcome')||sec.id==='pageHub'){sec.hidden=current!=='home';return}
  if(sec.id==='pageHead'){sec.hidden=current==='home';return}
  var p=SECTION_PAGE[sec.id];
  if(p)sec.hidden=p!==current;
  else if(sec.id!=='startHere')sec.hidden=current!=='home'; /* unknown injected section: home only, never leak onto subpages */
 });
 var head=$('#pageHead');
 if(head&&current!=='home'){
  $('#pageTitle').textContent=PAGES[current].label.replace(/^\S+\s/,'');
  $('#pageDesc').textContent=PAGES[current].desc;var ss=$('#searchStatus');if(ss)ss.hidden=current!=='lessons';
  var g=GUIDES[current],gd=$('#pageGuide');
  if(g&&gd)gd.innerHTML='<details class="page-guide-more"><summary>How to use this section</summary><div class="page-guide-grid"><div class="guide-col"><h2>What you will learn here</h2><ul>'+g.learn.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div><div class="guide-col"><h2>Best order</h2><ol>'+g.order.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol><p class="guide-outcome">🎯 '+esc(g.outcome)+'</p></div></div></details>'+ (PAGES[current].sections.length>1?'<nav class="jump-links" aria-label="Page sections">'+PAGES[current].sections.map(function(id){var t=document.getElementById(id);var h=t&&t.querySelector('h2');return h?'<a href="#'+id+'">'+esc(h.textContent)+'</a>':''}).join('')+'</nav>':'');
 }
 if(!home.hidden)document.title=current==='home'?'Sysadmin Academy • Learn IT from the ground up':PAGES[current].title+' • Sysadmin Academy';
 /* quick nav active state */
 Array.prototype.forEach.call(document.querySelectorAll('#quickNav [data-qnav],#quickNav [data-page-link]'),function(a){
  var id=(a.dataset.qnav||a.dataset.pageLink||'').replace('#','');
  var on=SECTION_PAGE[id]===current||id===current;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
}
function clearSearchLeak(){
 var si=$('#searchInput'),cs=$('#catalogSearch'),st=$('#searchStatus'),f=$('#qnavFind');
 if(si)si.value='';if(cs&&cs.value){cs.value='';cs.dispatchEvent(new Event('input',{bubbles:true}))}
 if(st)st.textContent='';
 if(f&&f.value){f.value='';Array.prototype.forEach.call(document.querySelectorAll('.qnav-row a'),function(x){x.hidden=false})}
}
function showPage(p,push){
 if(window.hideToast)hideToast();
 if(!PAGES[p])p='home';
 if(p!=='lessons')clearSearchLeak();
 current=p;
 var home=$('#home');var fromLesson=home&&home.hidden;
 if(fromLesson){ /* coming from a lesson */
  var hb=$('#homeBtn');if(hb)hb.click();
 }
 applyVisibility();
 if(push&&location.hash!=='#page/'+p){if(fromLesson)history.replaceState(null,'','#page/'+p);else history.pushState(null,'','#page/'+p)}
 window.scrollTo({top:0,behavior:'instant'});
}
// Explicit section/guide links should reveal their target, even in Zero mode.
function revealTarget(target){
 if(!target)return;
 for(var el=target;el&&el!==document.body;el=el.parentElement){if(el.tagName==='DETAILS')el.open=true}
 var fold=target.querySelector(':scope > details.zero-fold');if(fold)fold.open=true;
}
function routeFromHash(){
 var m=location.hash.match(/^#page\/([A-Za-z]+)\/?$/);if(m)m[1]=m[1].toLowerCase();
 if(m&&PAGES[m[1]]){if(m[1]!=='lessons')clearSearchLeak();current=m[1];applyVisibility();window.scrollTo({top:0,behavior:'instant'});return true}
 if(location.hash.indexOf('#page/')===0){clearSearchLeak();current='home';history.replaceState(null,'','#page/home');applyVisibility();window.scrollTo({top:0,behavior:'instant'});var t=$('#toast');if(t){t.textContent='That page link does not exist — showing home instead.';t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},3200)}return true}
 var id=location.hash.replace('#','');
 if(SECTION_PAGE[id]){current=SECTION_PAGE[id];applyVisibility();
  var t=document.getElementById(id);if(t){var go=function(){if(location.hash==='#'+id){revealTarget(t);t.scrollIntoView({block:'start',behavior:'instant'})}};setTimeout(go,60);setTimeout(go,420)}return true}
 if(location.hash==='#home'||location.hash===''||location.hash==='#'){current='home';applyVisibility();return true}
 return false;
}
/* Explicit section navigation keeps native scrollIntoView behavior intact. */
window.__saGoSection=function(target,opts){
 if(!target)return;
 var p=pageOf(target);
 if(p&&p!==current&&$('#home')&&!$('#home').hidden){
  current=p;applyVisibility();
  if(location.hash.indexOf('#lesson/')!==0&&location.hash!=='#page/'+p)history.pushState(null,'','#page/'+p);
 }
 revealTarget(target);target.scrollIntoView(opts);
};
document.addEventListener('click',function(e){
 var a=e.target.closest?e.target.closest('[data-page-link]'):null;
 if(a){e.preventDefault();var f=$('#qnavFind');if(f&&f.value){f.value='';Array.prototype.forEach.call(document.querySelectorAll('.qnav-row a'),function(x){x.hidden=false})}showPage(a.dataset.pageLink,true);return}
 var sec=e.target.closest?e.target.closest('a[href^="#"]'):null;
 if(sec&&!sec.dataset.pageLink){var sid=(sec.getAttribute('href')||'').slice(1);
  if(SECTION_PAGE[sid]){e.preventDefault();if(window.hideToast)hideToast();current=SECTION_PAGE[sid];
   var homeEl=$('#home');if(homeEl&&homeEl.hidden){var hb=$('#homeBtn');if(hb)hb.click();current=SECTION_PAGE[sid]}
   applyVisibility();if(location.hash!=='#'+sid)history.pushState(null,'','#'+sid);
   var target=document.getElementById(sid);if(target)setTimeout(function(){revealTarget(target);target.scrollIntoView({block:'start',behavior:'instant'})},60);return}}
 var q=e.target.closest?e.target.closest('#quickNav [data-qnav]'):null;
 if(q){var id=(q.dataset.qnav||'').replace('#','');
  if(SECTION_PAGE[id]){current=SECTION_PAGE[id];applyVisibility();
   if(location.hash!=='#page/'+current)history.pushState(null,'','#page/'+current);}}
},true);
window.addEventListener('hashchange',function(){
 if(location.hash.indexOf('#lesson/')===0)return;
 routeFromHash();
});
function installPageNav(){
 var row=document.querySelector('.qnav-row');if(!row||row.dataset.pages)return;
 row.dataset.pages='1';
 var kw={home:'start beginner home',courses:'program roadmap 140 week certification ccna az levels',lessons:'find lesson search catalog glossary words',practice:'ticket simulator command playground network builder subnet interview mock weak explain',pro:'packet capture wireshark ad entra log config incident exam',cheat:'cheat sheets commands ports checklist copy download',labs:'official labs hands-on cisco microsoft vendor setup video',interviews:'interview jobs questions 8000'};
 row.innerHTML=Object.keys(PAGES).map(function(p){
  return '<a href="#page/'+p+'" data-page-link="'+p+'" data-find="'+esc((PAGES[p].label+' '+kw[p]).toLowerCase())+'">'+esc(PAGES[p].label)+'</a>'}).join('');
 var find=$('#qnavFind');
 if(find){find.placeholder='Find a page…';
  find.oninput=function(){var toks=find.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
   Array.prototype.forEach.call(row.querySelectorAll('a'),function(a){a.hidden=toks.length&&!toks.every(function(t){return a.dataset.find.indexOf(t)>=0})})};
  find.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();
   var f=row.querySelector('a:not([hidden])');if(f)f.click()}};}
}
function measureSticky(){
 var tb=document.querySelector('.topbar'),qn=$('#quickNav');
 if(tb)document.documentElement.style.setProperty('--topbar-h',tb.offsetHeight+'px');
 var total=(tb?tb.offsetHeight:0)+(qn&&!$('#home').hidden?qn.offsetHeight:0);
 document.documentElement.style.setProperty('--sticky-h',(total+12)+'px');
}
function init(){
 measureSticky();
 if(window.ResizeObserver){var ro=new ResizeObserver(measureSticky);
  ['.topbar','#quickNav'].forEach(function(sel){var el=document.querySelector(sel);if(el)ro.observe(el)});}
 window.addEventListener('resize',measureSticky);
 ensureIds();buildHub();installPageNav();if(window.academyStudentLayout)window.academyStudentLayout();
 var skip=$('#skipLink');if(skip)skip.addEventListener('click',function(e){
  e.preventDefault();var target=$('#home').hidden?$('#main'):$('#home');if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'})}
 });
 var si=$('#searchInput');
 if(si&&!si.dataset.pages){si.dataset.pages='1';
  si.addEventListener('input',function(){
   var q=si.value.trim();
   if(q&&(current!=='lessons'||($('#home')&&$('#home').hidden)))showPage('lessons',true);
   setTimeout(function(){var st=$('#searchStatus');if(!st||si.value.trim()!==q)return;
    if(!q){st.textContent='';return}
    var cc=($('#catalogCount')||{}).textContent||'';var mm=cc.match(/of\s+([\d,]+)\s+(?:core\s+)?items/);var n=mm?parseInt(mm[1].replace(/,/g,''),10):document.querySelectorAll('#catalog [data-go]').length;
    st.textContent=n?('🔎 '+n+' result'+(n===1?'':'s')+' for \u201c'+q+'\u201d below. Press Enter to jump to them.') : ('No lessons match \u201c'+q+'\u201d. Try a shorter word, like dns or linux.');
   },120);
  });
  si.addEventListener('keydown',function(e){
   if(e.key==='Enter'&&si.value.trim()){e.preventDefault();e.stopPropagation();
    if(current!=='lessons'||($('#home')&&$('#home').hidden))showPage('lessons',true);
    var c=$('#catalogSection');if(c)setTimeout(function(){c.scrollIntoView({block:'start'})},60);}
  },true);}
 if(!routeFromHash())applyVisibility();
 /* Never reveal either surface before the initial route has resolved. */
 var loading=$('#startupStatus');if(loading)loading.hidden=true;
 document.body.classList.remove('academy-boot');measureSticky();
 /* sections are injected by other scripts; re-apply a few times */
 [300,900,2000].forEach(function(ms){setTimeout(function(){ensureIds();buildHub();installPageNav();applyVisibility()},ms)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,80)});
else setTimeout(init,80);
window.__saShowPage=showPage;
})();

