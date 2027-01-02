'use strict';
/* v52 zero-knowledge student layer: no blockers, core path first, clear rules. */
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
 /* Catalog sorting and filtering happen before pagination in renderHome. */
 /* 4. Search: never lose first character, never leave stale banner */
 const si=$('#searchInput');
 if(si){
  si.addEventListener('input',()=>{
   const q=si.value;
   /* v52: never overwrite newer typing */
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
  p.textContent='How progress works: a lesson is mastered when both the quick check and lab are done. After either one, you can mark it reviewed and continue. Reviewed items count toward course progress; missing quiz or lab stars remain visible. XP is earned for each part.';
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
  const b=e.target.closest&&e.target.closest('#quizOpts button,.quiz-opt,.quiz-option,[data-quiz-opt]');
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
  const sync=()=>{b.setAttribute('aria-pressed',String(catalogCoreOnly));b.textContent=catalogCoreOnly?'Show optional drills too':'🌱 Core path only (hide optional drills)';};
  sync();
  b.onclick=()=>{catalogCoreOnly=!catalogCoreOnly;sync();refreshCatalog();};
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
  const txt='Core items reviewed/completed: '+cd+'/'+core.length+'. Optional drills done: '+dd+' — repetition only, never required to move on.';if(el.textContent!==txt)el.textContent=txt;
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
 /* 16. v52 Home CTA: one clear start, others labelled honestly */
 const pb=$('#programBtn'),bb=$('#browseBtn'),fb=$('#fullTimeStart');
 if(pb)pb.textContent='Courses & roadmap';
 if(bb)bb.textContent='Find a lesson';
 if(fb)fb.textContent='140-week plan (optional pace)';
 const actions=$('.welcome-actions');
 if(actions&&!$('#ctaNote')){const p=document.createElement('p');p.id='ctaNote';p.className='muted';
  p.textContent='New to IT? Use the big button above — Lesson 1 needs no experience and no test. The other buttons are just different ways to browse.';
  actions.after(p);
  const sc=document.createElement('button');sc.type='button';sc.className='chip-btn';sc.id='startCheckShortcut';
  sc.textContent='Not sure where to start? 10-question start check';
  sc.onclick=()=>{const b=$('#placementBtn'),fold=$('#planFold');if(fold)fold.open=true;if(b){b.scrollIntoView({block:'center'});b.click()}};
  p.after(sc);}
 /* 17. v52 Progress visible: move core progress + rule out of collapsed details */
 setInterval(()=>{const focus=$('#todayFocus');if(!focus)return;
  ['coreProgress','completeRule'].forEach(id=>{const el=document.getElementById(id);
   if(el&&el.closest('details'))focus.after(el)});},1200);
 /* 18. v52 Start check: explicit Don't know, blanks are honest */
 new MutationObserver(()=>{$$('#placementOut fieldset').forEach((fs,i)=>{
   if(fs.dataset.dontKnow)return;fs.dataset.dontKnow='1';
   const lab=document.createElement('label');
   lab.innerHTML='<input type="radio" name="place'+i+'" value="-1"> I don’t know yet (that is fine)';
   fs.append(lab);});}).observe(document.body,{childList:true,subtree:true});
 /* 19. v52 Terminal: preface, tap-to-insert chips, wrong-order feedback */
 const term=document.querySelector('.terminal');
 if(term&&!$('#termPreface')){const p=document.createElement('p');p.id='termPreface';p.className='muted';
  p.textContent='🧪 Safe simulated terminal — nothing runs on your real computer. Tap a command above to put it in the box (or type it), then press Enter. Do the steps in order: 1, then 2, then 3.';
  term.before(p);}
 document.addEventListener('click',e=>{const chip=e.target.closest&&e.target.closest('#cmdGuide .cmd-chip');
  if(chip){e.preventDefault();e.stopPropagation();const inp=$('#termInput');
   if(inp){inp.value=chip.dataset.cmd||chip.textContent.trim();inp.focus();
    if(window.toast)toast('Command put in the box — press Enter to run it.')}}},true);
 document.addEventListener('submit',e=>{if(e.target.id!=='termForm')return;
  try{const inp=$('#termInput'),typed=(inp.value||'').trim().toLowerCase();
   const l=LESSONS[state.lesson];if(!l||!typed)return;
   const goals=l.lab.goal.map(g=>g.toLowerCase());
   const later=goals.findIndex((g,i)=>i>state.labIndex&&g===typed);
   if(later>state.labIndex)setTimeout(()=>{const out=$('#termOut'),st=$('#labStatus');
    const msg='↩️ That is step '+(later+1)+' — correct command, wrong order. Do step '+(state.labIndex+1)+' first: '+l.lab.goal[state.labIndex];
    if(out)out.textContent+=msg+'\n';if(st)st.textContent=msg;},60);}catch{}},true);
 /* 20. v52 Week 1: browser-only path, no VM needed */
 setInterval(()=>{const d=$('#fullTimeDetail');
  if(d&&/WEEK 1 OF 140/.test(d.textContent)&&!$('#week1BrowserPath')){
   const p=document.createElement('p');p.id='week1BrowserPath';p.className='muted';
   p.innerHTML='<b>Week 1 with only a browser/phone:</b> you do <b>not</b> need a virtual machine yet. 1) Open each reading item below in order. 2) Watch the animation. 3) Type the lab commands in the safe in-browser terminal. 4) Answer the quick check. 5) Tick the evidence box only after you did those steps. VM setup is taught later — skip it for now.';
   d.prepend(p);}},1200);
 /* 21. v52 Glossary: first-week words + count */
 if(typeof GLOSSARY!=='undefined'){
  const extra=[['Packet','One small piece of data travelling across a network, like one envelope in a long letter.'],
  ['Port','A numbered door on a computer for one service, e.g. 443 for secure web (HTTPS).'],
  ['Protocol','Agreed rules for how two computers talk, e.g. DNS or HTTPS.'],
  ['Client','The device or app asking for something, e.g. your browser.'],
  ['Server','A computer or program that answers requests, e.g. a website host.'],
  ['Operating system','The main software that runs a device: Windows, Linux, macOS, Android.'],
  ['CPU','The processor — the part that does the thinking/calculations.'],
  ['RAM','Short-term memory programs use while running; cleared when power is off.'],
  ['Storage','Long-term place for files: SSD or hard disk; keeps data when power is off.'],
  ['URL','A web address, e.g. https://example.com/page.'],
  ['Browser','App for opening websites: Chrome, Edge, Firefox, Safari.'],
  ['SSH','Secure way to control another computer by typing commands remotely.'],
  ['Virtual machine','A pretend computer running inside a real computer.'],
  ['Cloud','Someone else’s computers you use over the internet, e.g. Microsoft 365.'],
  ['API','A defined way for programs to ask each other for data or actions.'],
  ['Encryption','Scrambling data so only the right key can read it.'],
  ['Log','A written record of events, used as evidence when troubleshooting.'],
  ['Permission','A rule saying who may read, change or run something.'],
  ['Terminal','A text box where you type commands instead of clicking. Also called command line.'],
  ['Command','One typed instruction, e.g. hostname. Press Enter to run it.']];
  extra.forEach(e=>{if(!GLOSSARY.some(g=>g[0].toLowerCase()===e[0].toLowerCase()))GLOSSARY.push(e)});
  GLOSSARY.sort((a,b)=>a[0].localeCompare(b[0]));
  if(typeof renderGlossary==='function')renderGlossary();
  const gs=$('#glossarySearch');
  if(gs&&!$('#glossaryCount')){const c=document.createElement('p');c.id='glossaryCount';c.className='muted';c.setAttribute('aria-live','polite');gs.after(c);
   const upd=()=>{const items=$$('#glossaryList > *');const vis=items.filter(el=>!el.hidden&&el.style.display!=='none').length;
    c.textContent=items.length?('Showing '+vis+' words, A–Z. No match? Try a shorter word, like dns or ip.'):''};
   gs.addEventListener('input',()=>setTimeout(upd,60));setInterval(upd,2000);upd();}}
 /* 22. v52 Cheat sheets: row-level search, honest copy buttons */
 setInterval(()=>{const cs=$('#cheatSearch');if(!cs||cs.dataset.v52)return;cs.dataset.v52='1';
  $$('#cheatSection .cheat-row').forEach(row=>{const code=row.querySelector('code');const btn=row.querySelector('[data-copy]');
   if(btn&&code){btn.setAttribute('aria-label','Copy: '+code.textContent);
    if(/^\d+\.|<[^>]+>|\s\/\s|Ctrl\+/.test(code.textContent))btn.hidden=true;}});
  cs.addEventListener('input',()=>{const q=cs.value.trim().toLowerCase().replace(/[-']/g,' ');
   const words=q.split(/\s+/).filter(Boolean);let shownRows=0;
   $$('#cheatSection .cheat-card').forEach(card=>{let any=false;
    card.querySelectorAll('.cheat-row').forEach(row=>{
     const hay=row.textContent.toLowerCase().replace(/[-']/g,' ');
     const hit=!words.length||words.every(w=>hay.includes(w));
     row.hidden=!hit;if(hit){any=true;shownRows++}});
    card.hidden=!any;});
   const cc=$('#cheatCount');if(cc&&words.length)cc.textContent=shownRows?shownRows+' matching entries':'No entries match — try a shorter word like dns, port or linux.';});
 },1000);

 /* 23. v53 Start fresh: inherited progress never traps a new student */
 function hasProgress(){try{return typeof state!=='undefined'&&(state.done.size||state.quizDone.size||state.labDone.size)}catch{return false}}
 function startFreshUI(){
  const actions=$('.welcome-actions');if(!actions)return;
  const cb=$('#continueBtn');
  if(cb&&!hasProgress()&&!/Lesson 1/.test(cb.textContent))cb.textContent='▶ Start Lesson 1 — 8 min, no experience';
  if(hasProgress()&&!$('#startFreshBtn')){
   const b=document.createElement('button');b.type='button';b.className='chip-btn';b.id='startFreshBtn';
   b.textContent='Not you? Start fresh (clear saved progress)';
   b.onclick=resetAndStartFresh;
   actions.append(b);
   const note=$('#ctaNote');if(note)note.textContent='Welcome back — Continue opens the next unfinished core item. On a shared computer, use the reset option only if you intend to clear saved progress.';
  }
 }
 startFreshUI();setInterval(startFreshUI,2000);
 /* “I know nothing yet” always opens Lesson 1, never resumes mid-course */
 document.addEventListener('click',e=>{
  const card=e.target.closest&&e.target.closest('[data-start="zero"]');
  if(card){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   if(typeof goto==='function')goto(41);else location.hash='#lesson/41';}
 },true);
 /* 24. v53 One denominator: course progress first, no hopeless global % */
 function oneDenominator(){
  if(!zeroOn())return;
  const l=document.body.classList.contains('home-mode')?(document.body.dataset.page==='courses'?null:nextCoreLesson()):LESSONS[state.lesson];
  const c=courseOf(l?.course||selectedCourse)||COURSES[0];
  if(!c)return;
  const done=c.ids.filter(id=>state.done.has(id)).length;
  const x=xp(),lvl=1+Math.floor(Math.sqrt(x/200)),pill=$('#xpPill');
  const txt=window.matchMedia('(max-width:680px)').matches?'⭐ '+x+' XP · '+c.code+' '+done+'/'+c.ids.length:'⭐ '+x+' XP · Lv '+lvl+' · '+c.code+' '+done+'/'+c.ids.length;
  if(pill&&pill.textContent!==txt)pill.textContent=txt;
  if(pill)pill.title='XP = points. '+c.code+' '+done+'/'+c.ids.length+' items reviewed or completed in this course.';
 }
 window.academyCourseProgress=oneDenominator;oneDenominator();setInterval(oneDenominator,500);
 /* 25. v53 Scale reframed: first milestone, totals are a library not homework */
 const cta=$('#ctaNote');
 if(cta&&!$('#firstMilestone')){
  const p=document.createElement('p');p.id='firstMilestone';p.className='muted';
  p.innerHTML='<b>Your first milestone is small:</b> Lesson 1 today, then SA101 one lesson at a time. The big totals you may see (full catalog, 140-week pace, interview variations) are a library for later — <b>not</b> homework due now. Ignore them until SA101 is done.';
  cta.after(p);
 }
 /* 26. v53 Beginner gating banners on later-stage pages */
 const gates={
  practiceSection:'🧭 Practice is for after a lesson: do Lesson 1 first, then come back. New here? ',
  'dev-tools':'🧭 Practice tools assume you have done the matching lesson. New here? ',
  'pro-tools':'🛠 Advanced practice — come back after SA101. Curious is fine, confused is not your fault. New here? ',
  cheatSection:'⌨️ Cheat sheets are a reference, not a first lesson. Copy only commands you understand; ⚠ changes something. New here? ',
  interviewSection:'💼 Interview prep is for later — you do not need this before Lesson 1. New here? ',
  officialLabs:'🧪 Start with the free in-browser lesson labs. External labs below are tagged Free / account / paid. New here? ',
  handsOnSection:'🧪 Hands-on labs need setup taught later. Week 1 needs only a browser. New here? '};
 function gateBanners(){
  Object.entries(gates).forEach(([id,text])=>{
   const sec=document.getElementById(id);if(!sec||sec.querySelector(':scope > .beginner-gate'))return;
   const p=document.createElement('p');p.className='muted beginner-gate';p.setAttribute('role','note');
   p.innerHTML=esc(text)+'<a href="#lesson/41">Start Lesson 1 →</a>';
   sec.prepend(p);});
 }
 gateBanners();new MutationObserver(()=>gateBanners()).observe(document.body,{childList:true,subtree:true});
 /* 27. v53 Evidence cards: labelled, skippable, no packet-flow on non-network */
 function evidenceLabel(){
  try{
   const l=LESSONS[state.lesson];if(!l||!l.conceptOnly||l.practiceOnly){$('#evidenceNote')?.remove();return;}
   const hero=$('#hero');if(hero&&!$('#evidenceNote')){
    const p=document.createElement('p');p.id='evidenceNote';p.className='muted';
    p.textContent='📇 Evidence card: a short judgement check, not a full lesson. Read it, answer the quick check, do the lab — or skip it and continue the animated lessons; you can return any time. New words are defined in the glossary.';
    hero.append(p);}
   const ft=$('#flowTitle');
   if(ft&&/packet/i.test(ft.textContent)&&l.track!=='networking')ft.textContent='Step flow';
  }catch{}
 }
 new MutationObserver(()=>evidenceLabel()).observe(document.body,{childList:true,subtree:true});
 /* 28. v53 Week 1 VM project is explicitly optional */
 setInterval(()=>{const d=$('#fullTimeDetail');if(!d)return;
  d.querySelectorAll('p,li,h3,h4').forEach(el=>{
   if(/disposable VM|isolated lab network|snapshot/i.test(el.textContent)&&!/optional/i.test(el.textContent)&&/WEEK 1 OF 140/.test(d.textContent))
    el.textContent+=' (Optional later — skip in Week 1; browser-only path above is enough.)';});},1500);

 /* 29. v55 Lesson banner: exactly what is left to complete THIS lesson */
 function lessonBanner(){
  try{
   const hero=$('#hero');if(!hero||typeof LESSONS==='undefined'||typeof state==='undefined')return;
   const l=LESSONS[state.lesson];if(!l)return;
   let b=$('#lessonBanner');
   if(!b){b=document.createElement('p');b.id='lessonBanner';b.className='muted';b.setAttribute('role','status');const meta=hero.querySelector('.hero-meta');if(meta)meta.after(b);else hero.append(b);}
   const quiz=state.quizDone.has(l.id),lab=state.labDone.has(l.id),done=state.done.has(l.id);
   const txt=done&&quiz&&lab?'✅ Lesson mastered — quick check and lab both done. Use Next below to continue in order.'
    :done?'✓ Reviewed — still needed for mastery: '+[!quiz&&'quick check',!lab&&'safe lab'].filter(Boolean).join(' and ')+'. You can return any time.'
    :'⏳ Not complete yet — still need: '+[!quiz&&'the quick check (1 question)',!lab&&'the safe in-browser lab'].filter(Boolean).join(' and ')+'. XP already earned stays yours.';
   if(b.textContent!==txt)b.textContent=txt;
  }catch{}
 }
 lessonBanner();setInterval(lessonBanner,1200);
 /* 30. Course defaults are initialized by program.js and preserved on navigation. */
 /* Guided rooms: beginner room first, advanced labelled, none pre-opened as homework */
 const roomsCard=$('#roomsCard');
 if(roomsCard&&!$('#roomsGate')){
  const p=document.createElement('p');p.id='roomsGate';p.className='muted';
  p.textContent='Optional extra practice — not part of completing this lesson. Beginners: finish SA101 first, then start with the Beginner room. Intermediate rooms can wait.';
  const h=roomsCard.querySelector('h2');if(h)h.after(p);
 }
 /* 31. v55 Glossary: day-one words, correct count, plain-English search */
 if(typeof GLOSSARY!=='undefined'){
  const day1=[['File','One saved thing on a computer: a document, photo, song or program.'],
  ['Folder','A container that holds files, like a drawer. Also called a directory.'],
  ['Download','Copy something from the internet onto your device.'],
  ['Upload','Send something from your device to the internet or another computer.'],
  ['Account','Your personal sign-in for a service, usually a username or email plus a password.'],
  ['Password','A secret word or phrase that proves an account is yours. Never share it.'],
  ['App','A program you open to do a task, e.g. a browser or email app.'],
  ['Wi-Fi','Wireless way for devices to join a local network without a cable.'],
  ['Internet','The worldwide network connecting many smaller networks together.'],
  ['Website','Pages you open in a browser at an address like example.com.']];
  day1.forEach(e=>{if(!GLOSSARY.some(g=>g[0].toLowerCase()===e[0].toLowerCase()))GLOSSARY.push(e)});
  const seenTerms=new Set();for(let i=GLOSSARY.length-1;i>=0;i--){const k=GLOSSARY[i][0].toLowerCase();if(seenTerms.has(k))GLOSSARY.splice(i,1);else seenTerms.add(k)}
  GLOSSARY.sort((a,b)=>a[0].localeCompare(b[0]));
  if(typeof renderGlossary==='function')renderGlossary();
  const gs=$('#glossarySearch');
  if(gs&&!gs.dataset.v55){gs.dataset.v55='1';
   gs.addEventListener('input',()=>{const raw=gs.value.trim().toLowerCase();
    const plain=raw.replace(/^(what is|what does|meaning of|define)\s+(a\s+|an\s+|the\s+)?/,'').replace(/\?$/,'');
    if(plain&&plain!==raw&&typeof renderGlossary==='function')renderGlossary();});}
  setInterval(()=>{const c=$('#glossaryCount');if(!c)return;
   const items=$$('#glossaryList .glossary-item');
   const q=($('#glossarySearch')?.value||'').trim();
   if(!q&&items.length!==GLOSSARY.length&&typeof renderGlossary==='function'){renderGlossary();return;}
   const txt=items.length?('Showing '+items.length+' of '+GLOSSARY.length+' words, A–Z.'+(q?' Clear the search to see all words.':' Search a word, like file, dns or ip.')):'No words match — try a shorter word, like file, dns or ip.';
   if(c.textContent!==txt)c.textContent=txt;},800);
 }
 /* 32. v55 Labs order: free in-browser first, then free, account, paid last */
 function labsOrder(){
  const sec=$('#officialLabs');if(!sec||sec.dataset.v55order)return;
  const cards=$$('#officialLabs .official-card');if(!cards.length)return;
  sec.dataset.v55order='1';
  const rank=c=>{const t=c.textContent.toLowerCase();
   return /paid|subscription|check before paying/.test(t)?3:/account required|registration|sign up/.test(t)?2:1};
  const parent=cards[0].parentElement;
  [...cards].sort((a,b)=>rank(a)-rank(b)).forEach(c=>parent.append(c));
  if(!$('#firstLabCard')){
   const d=document.createElement('div');d.id='firstLabCard';d.className='official-card';
   d.innerHTML='<h3>▶ Start here: your first lab (free, in this browser)</h3><p>No account, no download, nothing runs on your real computer. Lesson 1 has a safe simulated terminal with hints — about 8 minutes.</p><a href="#lesson/41">Open Lesson 1 and its lab →</a> <span class="chip-btn">🆓 Free · in-browser</span>';
   const h=sec.querySelector('h2');if(h)h.after(d);else sec.prepend(d);}
 }
 labsOrder();new MutationObserver(()=>labsOrder()).observe(document.body,{childList:true,subtree:true});
 /* 33. v55 Overload: secondary home choices folded until wanted */
 const plan=$('#planBox');
 if(plan&&!plan.closest('details')&&!$('#planFold')){
  const d=document.createElement('details');d.id='planFold';
  const sum=document.createElement('summary');sum.textContent='Optional: build a study plan (goal + minutes per day) — skip this if you are new, Lesson 1 is enough today';
  plan.before(d);d.append(sum);d.append(plan);
 }
 const statsBox=$('#homeStats');
 if(statsBox&&!$('#statsFold')){
  const d=document.createElement('details');d.id='statsFold';
  const sum=document.createElement('summary');sum.textContent='Your numbers in detail (optional)';
  statsBox.before(d);d.append(sum);d.append(statsBox);
 }

 /* 34. v56 Zero mode: persistent, one path, advanced collapsed not locked */
 function zeroOn(){return store.get('zeroMode',state.done.size<5)===true}
 function foldSection(sec,label){
  if(!sec||sec.querySelector(':scope > details.zero-fold'))return;
  const keep=[...sec.children].filter(el=>el.classList.contains('beginner-gate')||el.id==='firstLabCard'||/^H[12]$/.test(el.tagName)||el.classList.contains('section-heading'));
  const rest=[...sec.children].filter(el=>!keep.includes(el));
  if(!rest.length)return;
  const d=document.createElement('details');d.className='zero-fold';
  const sum=document.createElement('summary');sum.textContent=label;d.append(sum);
  sec.append(d);rest.forEach(el=>d.append(el));
 }
 function applyZero(){
  const on=zeroOn();document.body.classList.toggle('zero-mode',on);
  const btn=$('#zeroModeBtn');
  if(btn){btn.textContent=on?'Tap to show everything':'Tap for 🌱 Zero mode (simpler view)';
   btn.setAttribute('aria-pressed',String(on));
   btn.setAttribute('aria-label',on?'Zero mode is on. Tap to show everything.':'Show everything is on. Tap to turn on Zero mode, the simpler view.');}
  const desc=$('#zeroModeDesc');
  if(desc)desc.innerHTML=on?'<b>🌱 Zero mode is ON:</b> one clear next step (your next core lesson + glossary + safe lab), with advanced tools folded away until you want them. ':'<b>Show everything is ON:</b> all lessons, tools and advanced pages are visible. 🌱 Zero mode would fold advanced tools away and keep one clear next step. ';
  if(!on)return;
  const later='🌱 Later — open when you are ready (after SA101). Nothing is locked; tap to look.';
  ['pro-tools','interviewSection','practiceSection','dev-tools','cheatSection','checklistSection','handsOnSection','cloudSetup','mediaSection','certSection'].forEach(id=>foldSection(document.getElementById(id),later));
  foldSection($('#officialLabs'),'🌱 External labs are for later — your first lab above is free and in this browser. Tap to see external labs.');
  foldSection($('#roomsCard'),'✅ Done with the core lesson? Optional later: guided rooms (not required)');
  foldSection($('#packetCard'),'Optional later: packet inspector detail (not required for this lesson)');
  /* Hub: later pages labelled later */
  $$('#pageHub .hub-card').forEach(a=>{const t=a.getAttribute('href')||'';
   if(/pro|interviews/.test(t)&&!/Later/.test(a.textContent)){const em=a.querySelector('em');if(em)em.textContent='Later, after SA101 →';}});
 }
 const welcomeCopy=$('.welcome-copy');
 if(welcomeCopy&&!$('#zeroModeBtn')){
  const wrap=document.createElement('p');wrap.id='zeroModeWrap';wrap.className='muted';
  const desc=document.createElement('span');desc.id='zeroModeDesc';wrap.append(desc);
  const b=document.createElement('button');b.type='button';b.className='chip-btn';b.id='zeroModeBtn';
  b.onclick=()=>{store.set('zeroMode',!zeroOn());location.reload();};
  wrap.append(b);
  const actions=$('.welcome-actions');if(actions)actions.before(wrap);else welcomeCopy.prepend(wrap);
 }
 if(store.get('zeroMode',null)===null)store.set('zeroMode',zeroOn());
 applyZero();
 window.addEventListener('hashchange',()=>setTimeout(applyZero,150));
 /* 35. v57 Zero leakage: Courses / Lessons / Practice stay beginner-safe */
 function zeroLeakage(){
  if(!zeroOn())return;
  /* Courses: 140-week scale + roadmap folded; SA101 is the one path */
  foldSection($('#fullTimeSection'),'🌱 Later (optional): the 140-week pace plan — ignore the big numbers for now. SA101 below is your path.');
  foldSection($('#roadmapSection'),'🌱 Later: the full roadmap map — one course at a time is enough.');
  const prog=$('#programSection');
  if(prog&&!$('#zeroCourseBanner')){
   const p=document.createElement('p');p.id='zeroCourseBanner';p.className='muted beginner-gate';
   p.innerHTML='🌱 <b>Zero mode:</b> SA101 is the recommended starting course. You can explore any course or level below; nothing is locked.';
   const h=prog.querySelector('.section-heading');if(h)h.after(p);else prog.prepend(p);
  }
  /* Lessons: core-only is the default view, count says so, filters folded */
  const catSec=$('#catalogSection');
  if(catSec&&!$('#zeroLessonsBanner')){
   const p=document.createElement('p');p.id='zeroLessonsBanner';p.className='muted beginner-gate';
   p.innerHTML='🌱 <b>Zero mode:</b> the <b>core path</b> is the default. Use the filter below to include optional drills; search any word (try “file” or “dns”).';
   const note=$('#coreFirstNote');if(note)note.before(p);else catSec.prepend(p);
  }
  const dev=$('#dev-tools');
  if(dev&&!$('#zeroPracticeBanner')){
   const p=document.createElement('p');p.id='zeroPracticeBanner';p.className='muted beginner-gate';
   p.innerHTML='🌱 <b>Zero mode:</b> practice follows lessons, never replaces them. Open the practice tools when you are ready — nothing is locked.';
   dev.prepend(p);
  }
 }
 zeroLeakage();
 window.addEventListener('hashchange',()=>setTimeout(zeroLeakage,200));


 /* 36. v58 Zero gating: home, lesson top, roadmap, courses, lessons, practice */
 function zeroGating(){
  if(!zeroOn())return;
  /* Home: no unexplained terminal jargon beside the beginner pitch; one dominant action */
  const term=$('.hero-terminal');
  if(term&&!$('#zeroHeroNote')){
   term.style.display='none';
   const d=document.createElement('div');d.id='zeroHeroNote';d.className='hero-terminal';
   d.innerHTML='<p><b>🌱 How to study each lesson</b></p><p>1. Read the explanation.<br>2. Watch the diagram.<br>3. Practise in the simulated terminal.<br>4. Answer the quick check.</p><p class="muted">In-browser simulations need no installation or account.</p>';
   term.after(d);
  }
  ['fullTimeStart'].forEach(id=>{const b=document.getElementById(id);if(b)b.style.display='none';});
  const progBtn=$('#programBtn');if(progBtn&&!/later/i.test(progBtn.textContent))progBtn.textContent='Courses (later)';
  const browseBtn=$('#browseBtn');if(browseBtn&&!/later/i.test(browseBtn.textContent))browseBtn.textContent='Find a lesson (later)';
  /* Lesson top: one clear job, optional stuff is later */
  const lessonTitle=$('#lessonTitle');
  if(lessonTitle&&!$('#zeroLessonTop')){
   const p=document.createElement('p');p.id='zeroLessonTop';p.className='muted beginner-gate';
   p.innerHTML='🌱 <b>Zero mode:</b> only this lesson matters now — read, watch, safe lab, 1 quick check. Anything marked optional/later can be skipped.';
   lessonTitle.after(p);
  }
  /* Roadmap overlay: you-are-here framing, rest collapsed */
  const rb=$('#roadmapBody');
  if(rb&&rb.children.length&&!$('#zeroRoadmapNote')){
   const p=document.createElement('p');p.id='zeroRoadmapNote';p.className='muted beginner-gate';
   p.innerHTML='🌱 <b>Roadmap:</b> explore the current course or any other course when you are ready.';
   rb.prepend(p);

  }
  const catSec=$('#catalogSection');
  if(catSec&&!$('#zeroContinueBtn')){
   const a=document.createElement('a');a.id='zeroContinueBtn';a.className='play-btn';a.href='#lesson/41';
   a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();const n=nextCoreLesson();if(n.complete){goHome();navigateToSection($('#programSection'),{block:'start'});}else goto(n.id);};
   a.textContent='▶ Continue core path';
   const banner=$('#zeroLessonsBanner');if(banner)banner.after(a);else catSec.prepend(a);
  }
  /* Practice: Troubleshooting Lab folded like every other later tool */
  foldSection($('#practiceSection'),'🌱 Later: Troubleshooting Lab — after SA101. Nothing is locked; tap to look.');
 }
 zeroGating();
 window.addEventListener('hashchange',()=>setTimeout(zeroGating,200));
 const rBtn=$('#roadmapBtn');if(rBtn)rBtn.addEventListener('click',()=>setTimeout(zeroGating,100));


 /* 37. v59 True zero: one single path, plain-English search, shorter lessons */
 function foldWhole(el,label){
  if(!el||el.closest('details.zero-fold-whole'))return;
  const d=document.createElement('details');d.className='zero-fold zero-fold-whole';
  const sum=document.createElement('summary');sum.textContent=label;d.append(sum);
  el.before(d);d.append(el);
 }
 function trueZeroPath(){
  if(!zeroOn())return;
  const fresh=!hasProgress();
  /* Home: ONE dominant action. Everything else is later, folded or hidden. */
  ['programBtn','browseBtn'].forEach(id=>{
   const el=document.getElementById(id);if(el)el.style.display='none';});
  const cb=$('#continueBtn');
  if(cb&&fresh&&cb.textContent!=='▶ Start Lesson 1 — 8 min, no experience')
   cb.textContent='▶ Start Lesson 1 — 8 min, no experience';
  const lede=document.querySelector('.welcome-copy > p:not(.eyebrow)');
  if(lede&&fresh&&!/Lesson 1/.test(lede.textContent))
   lede.textContent='Start with Lesson 1: what a computer is, in plain English. One small lesson, a slow animation, a safe pretend terminal, one question. That is the whole job today.';
  const cn=$('#ctaNote');if(cn&&fresh)cn.textContent='That is the only button you need today. Everything else is folded away for later — nothing is locked.';
  const pill=$('#xpPill');

  /* Start-here: only the zero card; other personas are later choices */
  $$('#startHere [data-start]').forEach(b=>{if(b.dataset.start!=='zero')b.style.display='none';});
  foldSection($('#pageHub'),'🌱 Explore other sections when ready.');
  /* Lesson shorten: core only — read, watch, lab, check. Extras folded. */

  foldWhole($('#overviewCard'),'Optional later: lesson overview table (not required)');
  foldWhole(document.querySelector('.flow-card'),'Optional later: step-by-step flow table (not required)');
  /* The deep dive contains the required beginner explanation; keep it visible. */
  const lt=$('#lessonTitle');
  if(lt&&!$('#zeroLessonSteps')){
   const nav=document.createElement('p');nav.id='zeroLessonSteps';nav.className='muted beginner-gate';
   nav.innerHTML='<b>This lesson, 4 steps:</b> 1 Read · 2 Watch · 3 Safe lab · 4 Quick check. Everything marked optional can wait.';
   const top=$('#zeroLessonTop');if(top)top.after(nav);else lt.after(nav);
  }
 }
 trueZeroPath();setInterval(trueZeroPath,2500);
 window.addEventListener('hashchange',()=>{
  setTimeout(trueZeroPath,200);
  /* A lesson always opens at its title, never halfway down */
  if(/^#lesson\//.test(location.hash)&&zeroOn())setTimeout(()=>window.scrollTo({top:0,behavior:'instant'}),80);
 });
 /* Plain-English search: "what is a file" -> file, "glossary" -> glossary */
 function plainQuery(raw){
  let q=String(raw||'').trim().toLowerCase().replace(/\?+$/,'');
  q=q.replace(/^(what is|what does|what are|how does|how do|how to|meaning of|define|explain|tell me about)\s+/,'');
  const stop=new Set(['a','an','the','is','are','does','do','work','works','working','please','me','about','in','it','to']);
  const words=q.split(/\s+/).filter(w=>w&&!stop.has(w));
  q=words.join(' ');
  const syn={'wifi':'wi-fi','pc':'computer','laptop':'computer','words':'glossary','word':'glossary','terms':'glossary'};
  return syn[q]||q;
 }
 window.academyPlainQuery=plainQuery;
 function wirePlainSearch(input){
  if(!input)return;
  let timer;
  input.addEventListener('input',()=>{
   clearTimeout(timer);
   const raw=input.value;
   if(plainQuery(raw)!=='glossary')return;
   timer=setTimeout(()=>{
    if(input.value!==raw)return;
    input.value='';const other=input.id==='searchInput'?$('#catalogSearch'):$('#searchInput');if(other)other.value='';
    refreshCatalog();location.hash='#glossarySection';
    setTimeout(()=>$('#glossarySearch')?.focus(),450);
   },300);
  });
 }
 wirePlainSearch($('#searchInput'));wirePlainSearch($('#catalogSearch'));
 /* 38. v60 Shared computer, one next lesson, advanced hidden, clear reset */
 function nextCoreLesson(){
  const core=COURSES.flatMap(c=>c.ids.map(lessonById)).filter(l=>!l.practiceOnly);
  const l=core.find(l=>!state.done.has(l.id))||core[core.length-1];
  const c=courseOf(l.course),done=c.ids.filter(id=>state.done.has(id)).length;
  return{id:l.id,title:l.title,course:c.code,done,total:c.ids.length,complete:core.every(l=>state.done.has(l.id))};
 }
 function resetAndStartFresh(){
  if(!confirm('Reset and start fresh? This clears progress saved in this browser (someone else may have used this computer). Theme stays. Export a backup first if this progress is yours.'))return;
  try{AcademyQuality.reset(localStorage);try{store.set('zeroMode',true)}catch{} location.hash='';location.reload();}
  catch{if(window.toast)toast('Could not clear storage — use Reset progress in the lesson menu.')}
 }
 function sharedNext(){
  const on=zeroOn();
  /* Advanced pages hidden (not just folded) in Zero mode; Show everything restores them */
  $$('[data-page-link="pro"],[data-page-link="interviews"]').forEach(a=>{
   if(on){a.dataset.zeroHidden='1';a.style.display='none';}
   else if(a.dataset.zeroHidden){delete a.dataset.zeroHidden;a.style.display='';}
  });
  if(!on)return;
  const n=nextCoreLesson();
  const milestone=$('#firstMilestone');if(milestone&&hasProgress()){const txt='Your next milestone: '+n.course+' — take one core item at a time. The full curriculum and optional drills are available when you need them.';if(milestone.textContent!==txt)milestone.textContent=txt;}
  const reset=$('#startFreshBtn');if(reset)reset.hidden=true;
  /* Lessons Continue always points at the real next lesson */
  const zc=$('#zeroContinueBtn');
  if(zc){zc.href=n.complete?'#page/courses':'#lesson/'+n.id;zc.textContent=n.complete?'✅ Core path reviewed — explore courses':'▶ Continue next: '+n.title+' ('+n.course+' '+n.done+'/'+n.total+')';}
  /* Shared computer: saved progress is named, next step and reset are obvious */
  const actions=$('.welcome-actions');if(!actions)return;
  let card=$('#sharedNextCard');
  if(!hasProgress()){if(card)card.remove();return;}
  if(!card){
   card=document.createElement('div');card.id='sharedNextCard';card.className='muted beginner-gate';card.setAttribute('role','note');
   actions.after(card);
  }
  const html='👥 <b>Shared computer?</b> This browser has saved progress: '+n.course+' '+n.done+' of '+n.total+' items reviewed/completed. '+
   (n.complete?'<b>Next:</b> The core path is reviewed. ':'<b>Your next lesson:</b> '+esc(n.title)+'. ')+
   '<a href="'+(n.complete?'#page/courses':'#lesson/'+n.id)+'">▶ Continue next lesson</a> · <a href="#lesson/41">Open Lesson 1 without clearing</a> · '+
   '<button type="button" class="chip-btn" id="sharedResetBtn">Not you? Reset progress &amp; start fresh</button>';
  if(card.innerHTML!==html){card.innerHTML=html;
   const rb=$('#sharedResetBtn');if(rb)rb.onclick=resetAndStartFresh;}
 }
 window.academyStudentLayout=()=>{applyZero();zeroLeakage();zeroGating();trueZeroPath();sharedNext();};
 sharedNext();setInterval(sharedNext,2000);
 window.addEventListener('hashchange',()=>setTimeout(sharedNext,200));
})();
