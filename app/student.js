'use strict';
/* v51 zero-knowledge student layer: no blockers, core path first, clear rules. */
(function(){
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 /* 1. Glossary A-Z */
 if(typeof GLOSSARY!=='undefined')GLOSSARY.sort((a,b)=>a[0].localeCompare(b[0]));
 if(typeof renderGlossary==='function')renderGlossary();
 /* 2. Course dropdowns numeric order (SA101, SA102, ... SA701) */
 function sortOptions(sel){if(!sel)return;const v=sel.value;const opts=[...sel.options];const first=opts.filter(o=>o.value==='all');const rest=opts.filter(o=>o.value!=='all').sort((a,b)=>a.value.localeCompare(b.value,undefined,{numeric:true}));sel.innerHTML='';[...first,...rest].forEach(o=>sel.append(o));sel.value=v}
 sortOptions($('#courseFilter'));sortOptions($('#handsOnFilter'));
 /* 3. Catalog: core lessons first, drills labelled optional; explain counts */
 const cat=$('#catalogSection');
 if(cat&&!$('#coreFirstNote')){
  const note=document.createElement('p');note.id='coreFirstNote';note.className='muted';
  note.innerHTML='<b>New here?</b> Follow the <b>Core path</b> first (animated lessons + evidence cards = 527 concepts). <b>Practice drills</b> (1,000) are optional repetition — do them after the core lesson, not instead of it. Search results show core lessons first.';
  const controls=cat.querySelector('.catalog-controls');if(controls)controls.before(note);else cat.append(note);
 }
 /* Re-rank catalog DOM: core before drills, keep order inside each group */
 function rerank(){
  const box=$('#catalog');if(!box)return;
  const items=$$('#catalog .catalog-item');if(items.length<2)return;
  const rank=el=>/practice drill/i.test(el.textContent)?1:0;
  const sorted=[...items].sort((a,b)=>rank(a)-rank(b));
  if(sorted.some((el,i)=>el!==items[i]))sorted.forEach(el=>box.append(el));
  items.forEach(el=>{if(/practice drill/i.test(el.textContent)&&!el.dataset.optional){el.dataset.optional='1';const s=el.querySelector('span');if(s)s.textContent+=' · optional drill'}});
 }
 new MutationObserver(()=>rerank()).observe(document.body,{childList:true,subtree:true});
 rerank();
 /* 4. Search: never lose first character, never leave stale banner */
 const si=$('#searchInput');
 if(si){
  si.addEventListener('input',()=>{
   const q=si.value;
   requestAnimationFrame(()=>{if(q&&si.value!==q){si.value=q;si.focus();try{si.setSelectionRange(q.length,q.length)}catch{}}});
  },true);
 }
 setInterval(()=>{
  const st=$('#searchStatus'),cs=$('#catalogSearch');
  if(st&&cs&&!cs.value.trim()&&!(si&&si.value.trim()))st.textContent='';
 },800);
 /* 5. Toast auto-expires and clears on navigation */
 window.addEventListener('hashchange',()=>{if(window.hideToast)hideToast()});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-page-link],a[href^="#page/"]')){if(window.hideToast)hideToast()}},true);
 /* 6. Theme button says current state clearly */
 function syncTheme(){const b=$('#themeBtn');if(!b)return;const light=document.body.classList.contains('light');b.textContent=light?'🌙 Switch to dark':'☀ Switch to light';b.setAttribute('aria-pressed',String(light));b.title='Current theme: '+(light?'light':'dark')}
 const tb=$('#themeBtn');if(tb){tb.addEventListener('click',()=>setTimeout(syncTheme,0));syncTheme()}
 /* 7. Completion rule explained wherever progress shows */
 const stats=$('#homeStats');
 if(stats&&!$('#completeRule')){
  const p=document.createElement('p');p.id='completeRule';p.className='muted';
  p.textContent='How completion works: a lesson counts complete when you pass its quick check AND finish its lab. XP is earned for each part, so XP can rise before the lesson counts complete.';
  stats.after(p);
 }
 /* 8. Guided rooms: label as optional, topic-matched hint */
 const rooms=$('#roomsSection')||$$('section').find(s=>/Guided practice rooms/i.test(s.textContent||''));
 if(rooms&&!rooms.dataset.studentLabel){rooms.dataset.studentLabel='1';
  const p=document.createElement('p');p.className='muted';
  p.textContent='Optional extra practice. Finish the core lesson first, then pick the room closest to its topic (for example PowerShell room after a Windows lesson).';
  const h=rooms.querySelector('h2,h3');if(h)h.after(p);
 }
 /* 9. Quiz lock feedback */
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.quiz-opt,.quiz-option,[data-quiz-opt]');
  if(b&&(b.disabled||b.classList.contains('locked'))){if(window.toast)toast('Answer locked — read the explanation, then continue.')}
 },true);
 /* 10. Scroll margin for all headings under sticky bars */
 const style=document.createElement('style');
 style.textContent='section[id],h1[id],h2[id],.home-section,.dev-card,.stage-card,.quiz-card,.terminal{scroll-margin-top:calc(var(--sticky-h,160px) + 10px)}';
 document.head.append(style);

 /* 11. Path overload: one-tap Core-path-only catalog (drills are optional) */
 const catControls=$('#catalogSection .catalog-controls');
 if(catControls&&!$('#coreOnlyBtn')){
  const b=document.createElement('button');b.id='coreOnlyBtn';b.className='chip-btn';b.type='button';
  b.textContent='🌱 Core path only (hide optional drills)';b.setAttribute('aria-pressed','false');
  b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));
   b.textContent=on?'Show optional drills too':'🌱 Core path only (hide optional drills)';
   $$('#catalog .catalog-item').forEach(el=>{if(/practice drill/i.test(el.textContent))el.style.display=on?'none':''});};
  catControls.append(b);
 }
 /* 12. Prerequisites: warn clearly before a lesson whose prerequisite is unfinished */
 function prereqNote(){
  const box=$('#connections');if(!box||box.querySelector('#prereqWarn'))return;
  const m=box.textContent.match(/Builds on:\s*(.+)/);if(!m)return;
  const links=[...box.querySelectorAll('button[data-go]')].filter(x=>!/Previous:|Next:/.test(x.textContent));
  const undone=links.filter(x=>!x.textContent.trim().startsWith('✓'));
  if(links.length&&undone.length){
   const p=document.createElement('p');p.id='prereqWarn';p.className='muted';p.setAttribute('role','note');
   p.textContent='⚠️ New to this? Finish the “Builds on” lesson above first — it teaches the words this lesson uses. You can still read this one; nothing is locked.';
   box.append(p);
  }
 }
 new MutationObserver(()=>prereqNote()).observe(document.body,{childList:true,subtree:true});
 /* 13. Labs: clear Free / account / paid badge + Free-only filter */
 function labBadges(){
  const sec=$('#officialLabs');if(!sec||sec.dataset.freeBadges)return;sec.dataset.freeBadges='1';
  const cards=$$('#officialLabs .official-card');
  const seen=new Set();
  cards.forEach(card=>{const host=card;if(seen.has(host))return;seen.add(host);
   const t=host.textContent.toLowerCase();
   const kind=/mostly paid|subscription|check before paying|paid/.test(t)?'💳 Paid / check terms':/account required|registration|sign up/.test(t)?'🆓 Free · account needed':'🆓 Free';
   host.dataset.labCost=kind.startsWith('💳')?'paid':'free';
   const badge=document.createElement('span');badge.className='chip-btn';badge.textContent=kind;host.append(badge);});
  const h=sec.querySelector('h2');
  if(h){const b=document.createElement('button');b.className='chip-btn';b.type='button';b.id='freeLabsBtn';
   b.textContent='Show free labs only';b.setAttribute('aria-pressed','false');
   b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));
    b.textContent=on?'Show all labs':'Show free labs only';
    seen.forEach(host=>{host.style.display=(on&&host.dataset.labCost!=='free')?'none':''});};
   h.after(b);}
 }
 labBadges();new MutationObserver(()=>labBadges()).observe(document.body,{childList:true,subtree:true});
 /* 14. Progress that motivates: core path first, drills optional */
 function coreProgress(){
  const stats=$('#homeStats');if(!stats||typeof LESSONS==='undefined'||typeof state==='undefined')return;
  let el=$('#coreProgress');
  if(!el){el=document.createElement('p');el.id='coreProgress';el.className='muted';stats.after(el);}
  const core=LESSONS.filter(l=>!l.practiceOnly),drills=LESSONS.filter(l=>l.practiceOnly);
  const cd=core.filter(l=>state.done.has(l.id)).length,dd=drills.filter(l=>state.done.has(l.id)).length;
  const pct=core.length?Math.round(1000*cd/core.length)/10:0;
  el.textContent='🌱 Core path: '+cd+' / '+core.length+' concepts complete ('+pct+'%). Optional practice drills: '+dd+' / '+drills.length+' — repetition only, never required to move on.';
 }
 coreProgress();setInterval(coreProgress,3000);
 /* 15. Nav: mark the page you are on */
 function navCurrent(){
  const page=document.body.dataset.page||'home';
  $$('[data-page-link],a[href^="#page/"]').forEach(a=>{
   const target=(a.getAttribute('href')||'').replace('#page/','')||a.dataset.pageLink;
   if(target===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 }
 navCurrent();window.addEventListener('hashchange',()=>setTimeout(navCurrent,50));
})();
