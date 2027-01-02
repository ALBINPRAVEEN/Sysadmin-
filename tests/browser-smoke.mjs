// Local static site browser integration tests. No accounts, uploads, or live production changes.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const base='http://127.0.0.1:8765',server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
 // Public SEO pages render all content without JavaScript, including on a phone.
 const publicContext=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false,serviceWorkers:'block'});
 const publicPage=await publicContext.newPage();
 const sitemap=await readFile('sitemap.xml','utf8');
 const publicUrls=[...sitemap.matchAll(/<loc>https:\/\/sysadmin\.albinpraveen\.com(\/(?:learn|guides)\/[^<]*)<\/loc>/g)].map(m=>m[1]);
 assert.equal(publicUrls.length,48);
 for(const route of publicUrls){
  const resp=await publicPage.goto(base+route);
  assert.equal(resp.status(),200,route);assert.equal(await publicPage.locator('h1').count(),1,route);
  assert.equal(await publicPage.locator('h1').isVisible(),true,route);
  assert.equal(await publicPage.locator('link[rel=canonical]').getAttribute('href'),'https://sysadmin.albinpraveen.com'+route);
  assert.ok(await publicPage.locator('main').evaluate(el=>el.innerText.length>200),route);
  assert.ok(await publicPage.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1),route+' horizontal overflow');
 }
 await publicPage.goto(base+'/guides/computer-basics/');
 assert.equal(await publicPage.locator('a.cta').getAttribute('href'),'/#lesson/41');
 await publicContext.close();
 console.log('PASS: all 48 new public pages render without JavaScript on mobile, with correct canonicals and valid lesson links.');
 // Slow first-load regression: hold the app and final routing scripts before their execution.
 for(const [hash,destination] of [['','home'],['#page/courses','courses'],['#lesson/41','lesson']]){
  const fresh=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const boot=await fresh.newPage();let resume;
  await boot.route('**/app/pages.js?*',async route=>{await new Promise(resolve=>{resume=resolve});await route.continue()});
  try{
   const pending=boot.goto(base+'/'+hash,{waitUntil:'load'});
   // The markup arrives before scripts finish. Both page surfaces must remain invisible.
   await boot.locator('#startupStatus').waitFor({state:'visible'});
   await boot.waitForFunction(()=>document.body.classList.contains('academy-boot'));
   assert.equal(await boot.locator('#home').isVisible(),false);
   assert.equal(await boot.locator('.shell').isVisible(),false);
   for(let i=0;!resume&&i<100;i++)await new Promise(r=>setTimeout(r,25));
   assert.ok(resume,'routing script interception');
   resume();await pending;
   await boot.locator('#startupStatus').waitFor({state:'hidden'});
   assert.equal(await boot.locator('#home').isVisible(),destination!=='lesson');
   assert.equal(await boot.locator('.shell').isVisible(),destination==='lesson');
   if(destination!=='lesson'){
    assert.equal(await boot.locator('body').getAttribute('data-page'),destination);
    assert.equal(await boot.locator('#programSection').isVisible(),destination==='courses');
    assert.equal(await boot.locator('.welcome').isVisible(),destination==='home');
   }else assert.match(await boot.locator('#lessonTitle').textContent(),/Computers, operating systems/);
  }finally{if(resume)resume();await fresh.close()}
 }
 console.log('PASS: slow first visit, direct courses, and deep lesson links reveal only the intended surface.');
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/#lesson/82');
 assert.match(await page.locator('#deepDive').textContent(),/Read this first — SQL basics/);
 await page.goto(base+'/#page/home');await page.locator('#continueBtn').waitFor();
 assert.equal(await page.evaluate(()=>LESSONS.length),1558);
 // Fresh student: native choices must survive prior timer intervals and reloads.
 assert.equal(await page.locator('#zeroModeBtn').count(),0);assert.equal(await page.evaluate(()=>document.body.classList.contains('zero-mode')),false);
 await page.locator('[data-page-link=courses]').first().click();
 await page.locator('[data-course=SA102]').click();
 await page.waitForTimeout(2800);
 assert.equal(await page.locator('[data-course=SA102]').getAttribute('aria-pressed'),'true');
 assert.match(await page.locator('#courseDetail').textContent(),/SA102/);
 await page.locator('#courseLabGuides').click();
 await page.waitForFunction(()=>document.body.dataset.page==='labs');
 await page.locator('#cloudGuides details[open]').waitFor({state:'visible'});
 await page.locator('#quickNav [data-page-link=courses]').click();
 assert.equal(await page.locator('[data-course=SA102]').getAttribute('aria-pressed'),'true');
 await page.locator('#termNav [data-term="2"]').click();
 await page.waitForTimeout(2800);
 assert.equal(await page.locator('#termNav [data-term="2"]').getAttribute('aria-pressed'),'true');
 await page.reload();
 assert.equal(await page.locator('#termNav [data-term="2"]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-page-link=lessons]').first().click();
 assert.match(await page.locator('#catalogCount').textContent(),/1558 items/);
 await page.locator('#coreOnlyBtn').click();
 await page.waitForTimeout(2800);
 assert.equal(await page.locator('#coreOnlyBtn').getAttribute('aria-pressed'),'true');
 assert.match(await page.locator('#catalogCount').textContent(),/558 core items/);
 await page.locator('#catalogNext').click();
 assert.match(await page.locator('#catalogCount').textContent(),/25–48 of 558/);
 await page.locator('#coreOnlyBtn').click();
 assert.match(await page.locator('#catalogCount').textContent(),/1–24 of 1558 items/);
 await page.locator('#searchInput').fill('what is a file');
 await page.waitForFunction(()=>document.querySelector('#catalog').textContent.includes('Files, paths'));
 assert.equal(await page.locator('#searchInput').inputValue(),'what is a file');
 await page.locator('#searchInput').fill('');
 await page.locator('#homeBtn').click();
 await page.locator('#startCheckShortcut').click();
 await page.waitForFunction(()=>document.querySelectorAll('#placementOut input[value="-1"]').length===10);
 for(const input of await page.locator('#placementOut input[value="-1"]').all())await input.check();
 await page.locator('#placementScore').click();
 assert.match(await page.locator('#placementOut').textContent(),/0\/10.*SA101/);
 assert.equal(await page.evaluate(()=>state.done.size),0);
 await page.locator('#continueBtn').click();
 assert.match(await page.locator('#lessonTitle').textContent(),/Computers, operating systems/);
 assert.equal(await page.locator('#deepDive').isVisible(),true);
 assert.equal(await page.locator('#connections').isVisible(),true);
 await page.locator('#conceptNextBtn').click();
 console.log('PASS: fresh student, course selection persists, level persists, optional drills filter and pagination, natural-language search, first lesson explanation and concept map.');
 assert.equal(await page.locator('#motionBtn').getAttribute('aria-pressed'),'false');
 for(const cmd of ['hostname','free -h','df -h']){await page.locator('#termInput').fill(cmd);await page.locator('#termInput').press('Enter')}
 // Manually reviewed is not mastery until both parts are done.
 await page.locator('#completeBtn').click();
 await page.waitForFunction(()=>document.querySelector('#lessonBanner').textContent.includes('Reviewed — still needed for mastery'));
 assert.match(await page.locator('#completeBtn').textContent(),/Reviewed/);
 await page.locator('#quizOpts button').nth(1).click();
 await page.waitForFunction(()=>document.querySelector('#lessonBanner').textContent.includes('Lesson mastered'));
 assert.match(await page.locator('#xpPill').textContent(),/50 XP/);
 assert.match(await page.locator('#progressPct').textContent(),/0.1%/);
 await page.locator('[data-feedback=lesson]').click();
 await page.locator('#feedbackDetails').fill('Example correction for the first lesson.');
 assert.match(await page.locator('#feedbackPreview').textContent(),/Lesson 41.*Computers/);
 assert.match(await page.locator('#feedbackPreview').textContent(),/Example correction/);
 await page.locator('#feedbackDetails').fill('é'.repeat(500));
 assert.equal(await page.locator('#feedbackSubmit').isDisabled(),true);
 await page.locator('#feedbackClose').click();
 await page.locator('#bookmarkBtn').click();
 await page.locator('#themeBtn').click();await page.reload();
 assert.equal(await page.locator('body').evaluate(b=>b.classList.contains('light')),true);
 assert.match(await page.locator('#xpPill').textContent(),/50 XP/);
 // Require a successfully installed service worker, then reload offline.
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);await page.reload();
 assert.match(await page.locator('#lessonTitle').textContent(),/Computers, operating systems/);
 await context.setOffline(false);
 // Resume points to the next required item and never overwrites the learner's progress.
 await page.goto(base+'/#page/home');
 assert.match(await page.locator('#continueBtn').textContent(),/Hardware/);
 await page.locator('[data-page-link=lessons]').first().click();
 await page.goto(base+'/#lesson/50');
 await page.waitForFunction(()=>state.lesson===50&&!document.body.classList.contains('home-mode'));
 assert.match(await page.locator('#lessonTitle').textContent(),/Hardware, peripherals/);
 await page.goto(base+'/#page/home');
 // Toggle explicitly before testing advanced tools, rather than filling hidden controls.
 assert.equal(await page.locator('#zeroModeBtn').count(),0);
 await page.locator('#quickNav [data-page-link=pro]').waitFor({state:'visible'});
 console.log('PASS: reviewed vs mastery, resume, full interface available.');
 // Download and on-device AI contract, with a mock model (no vendor download).
 await page.goto(base+'/#lesson/1527');
 await page.locator('#studyToolsLesson summary').click();
 const dl=page.waitForEvent('download');await page.locator('#studyDownload').click();const file=await dl;
 assert.equal(file.suggestedFilename(),'lesson-1527-revision.md');assert.match(await readFile(await file.path(),'utf8'),/Entra ID/);
 await page.evaluate(()=>{Object.defineProperty(window,'LanguageModel',{configurable:true,value:{availability:async()=> 'available',create:async()=>({prompt:async text=>{window.lastStudyPrompt=text;return 'Mock local explanation';},destroy(){}})}})});
 await page.locator('#studyToolsLesson summary').click();await page.locator('#studyToolsLesson summary').click();
 await page.locator('#studyAI').click();await page.waitForFunction(()=>document.querySelector('#studyResult').textContent.includes('Mock local explanation'));
 assert.match(await page.evaluate(()=>window.lastStudyPrompt),/Entra ID/);
 await page.goto(base+'/#lesson/1528');assert.equal(await page.locator('#studyResult').textContent(),'');
 await page.goto(base+'/#page/cheat');const pdl=page.waitForEvent('download');await page.locator('#downloadPack').click();const packFile=await pdl;assert.match(await readFile(await packFile.path(),'utf8'),/Microsoft 365/);
 console.log('PASS: lesson and topic notes downloads, mocked local AI and navigation reset.');
 // Reference library: plain-English questions, topic filters and pagination.
 await page.goto(base+'/#page/lessons');
 const g=page.locator('#glossarySearch');
 await g.fill('what does DHCP stand for?');
 assert.match(await page.locator('#glossaryList .glossary-item').first().textContent(),/DHCP.*Dynamic Host Configuration Protocol/s);
 await g.fill('');
 await page.locator('#glossaryCategory').selectOption('Linux and scripting');
 assert.match(await page.locator('#glossaryCount').textContent(),/Showing 1–48 of/);
 await page.locator('#glossaryNext').click();
 assert.match(await page.locator('#glossaryCount').textContent(),/Showing 49–/);
 await page.locator('#glossaryPrev').click();
 assert.match(await page.locator('#glossaryCount').textContent(),/Showing 1–48 of/);
 await page.locator('#glossaryCategory').selectOption('');
 const gdl=page.waitForEvent('download');await page.locator('#glossaryDownload').click();const gf=await gdl;
 assert.equal(gf.suggestedFilename(),'sysadmin-glossary.md');assert.match(await readFile(await gf.path(),'utf8'),/Recovery point objective/);
 await page.goto(base+'/#lesson/1527');await page.locator('#lessonWords summary').click();
 assert.ok(await page.locator('#lessonWordList .glossary-item').count()>0);
 assert.match(await page.locator('#lessonWordList').textContent(),/Entra ID/);
 await page.goto(base+'/#page/cheat');
 assert.equal(await page.locator('#cheatSection .cheat-card').count(),46);
 assert.equal(await page.locator('#cheatSection .cheat-row').count(),425);
 await page.locator('#cheatSearch').fill('prometheus rate');
 assert.ok(await page.locator('#cheatSection .cheat-card:visible').count()>0);
 assert.match(await page.locator('#cheatCount').textContent(),/matching entries/);
 await page.locator('#cheatSearch').fill('');
 const cdl=page.waitForEvent('download');await page.locator('#cheatDownload').click();const cf=await cdl;
 assert.match(await readFile(await cf.path(),'utf8'),/Get-MessageTraceV2/);
 console.log('PASS: plain-language glossary lookup, categories, pagination, contextual definitions, and expanded searchable downloadable cheat sheets.');

 // Deep links and all pages, search, curriculum links.
 for(const route of ['home','courses','lessons','practice','pro','cheat','labs','interviews']){
  await page.goto(base+'/#page/'+route);await page.waitForFunction(r=>document.body.dataset.page===r,route);
  assert.equal(await page.locator('#home').isVisible(),true,route);
 }
 await page.locator('#searchInput').fill('DHCP');await page.waitForFunction(()=>document.body.dataset.page==='lessons');
 assert.match(await page.locator('#catalog').textContent(),/DHCP/i);
 await page.locator('#quickNav [data-page-link=practice]').click();
 for(const prefix of ['24.5','','33']){await page.locator('#dev-prefix').fill(prefix);await page.locator('#dev-subnet').click();assert.match(await page.locator('#dev-subnet-out').textContent(),/whole-number/)}
 await page.locator('#dev-prefix').fill('31');await page.locator('#dev-subnet').click();assert.match(await page.locator('#dev-subnet-out').textContent(),/Broadcast: Not applicable/);
 await page.locator('#dev-build-picker').selectOption('1');await page.locator('#dev-build-load').click();
 await page.locator('[data-node=Router]').click();assert.equal(await page.locator('#dev-build-picker').inputValue(),'1');
 await page.locator('#dev-send').click();await page.waitForFunction(()=>document.querySelector('#dev-build-count').textContent==='1');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('sysadmin-academy-builderSolved'))),[1]);
 await page.reload();await page.locator('#dev-build-count').waitFor();assert.equal(await page.locator('#dev-build-count').textContent(),'1');
 await page.locator('#quickNav [data-page-link=pro]').click();
 await page.locator('#pro-ad-user').selectOption('alice@company.example');
 await page.locator('#pro-ad-device').selectOption('managed');await page.locator('#pro-ad-loc').selectOption('office');await page.locator('#pro-ad-app').selectOption('standard');await page.locator('#pro-ad-risk').selectOption('low');
 await page.locator('#pro-ad-ca').check();await page.locator('#pro-ad-mfa').uncheck();await page.locator('#pro-ad-go').click();
 assert.match(await page.locator('#pro-ad-out').textContent(),/Pending/);assert.doesNotMatch(await page.locator('#pro-ad-out').textContent(),/Sign-in allowed/);
 await page.locator('#pro-ad-mfa').check();await page.locator('#pro-ad-mfa-completed').check();await page.locator('#pro-ad-go').click();assert.match(await page.locator('#pro-ad-out').textContent(),/Sign-in allowed/);
 // Practice simulator, progress migration, route and viewport checks.
 await page.locator('#quickNav [data-page-link=cheat]').click();
 await page.locator('[data-check]').first().check();
 assert.equal(await page.evaluate(()=>AcademyQuality.snapshot(localStorage).values.checklists['0-0']),true);
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  await page.goto(base+'/#page/home');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);
  await page.locator('#continueBtn').click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'lesson overflow '+width);
 }
 // Mobile header regression: normal motion, scroll down/up, and manual
 // collapse/expand without layout feedback or navigation overlap.
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 const phone=await mobile.newPage();
 phone.on('pageerror',e=>errors.push(e.message));
 await phone.goto(base+'/#page/home');
 await phone.locator('#hdrMinBtn').waitFor();
 for(const width of [320,390,680,720]){
  await phone.setViewportSize({width,height:844});
  await phone.goto(base+'/#page/lessons');
  await phone.waitForFunction(()=>document.body.dataset.page==='lessons');
  for(const minimized of [false,true]){
   if((await phone.locator('#hdrMinBtn').getAttribute('aria-expanded'))===String(minimized))await phone.locator('#hdrMinBtn').click();
   await phone.waitForFunction(min=>document.body.classList.contains('hdr-min')===min,minimized);
   await phone.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await phone.waitForTimeout(100);
   const h=await phone.locator('.topbar').evaluate(el=>el.offsetHeight);
   for(const y of [180,400,780,760,900,450,250,40,0]){
    await phone.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);
    await phone.waitForTimeout(70);
    const result=await phone.evaluate(()=>{
     const bar=document.querySelector('.topbar'),nav=document.querySelector('#quickNav');
     return {height:bar.offsetHeight,old:document.body.classList.contains('sticky-min'),min:document.body.classList.contains('hdr-min'),gap:nav.getBoundingClientRect().top-bar.getBoundingClientRect().bottom,y:scrollY};
    });
    assert.equal(result.height,h,'header height changed during scroll at '+width+'px');
    assert.equal(result.old,false,'scroll triggered old automatic collapse');
    assert.equal(result.min,minimized,'manual preference changed on scroll');
    if(result.y>180)assert.ok(Math.abs(result.gap)<=2,'sticky navigation overlap/gap: '+JSON.stringify(result));
   }
  }
 }
 await phone.reload();
 assert.equal(await phone.locator('#hdrMinBtn').getAttribute('aria-expanded'),'false','manual compact preference persists');
 await phone.locator('#hdrMinBtn').click();
 assert.equal(await phone.locator('#hdrMinBtn').getAttribute('aria-expanded'),'true');
 await phone.goto(base+'/#lesson/41');
 const lessonHeaderHeight=await phone.locator('.topbar').evaluate(el=>el.offsetHeight);
 for(const y of [220,500,800,400,100,0]){
  await phone.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);
  await phone.waitForTimeout(70);
  assert.equal(await phone.locator('.topbar').evaluate(el=>el.offsetHeight),lessonHeaderHeight,'lesson header changed on scroll');
 }
 await mobile.close();
 console.log('PASS: mobile sticky header does not change height on scroll at 320/390/680/720px; manual toggle, persistence, lesson scroll and navigation alignment.');
 // Exercise the actual download/import UI, including the version 21 storage schema.
 await page.locator('[data-privacy]:visible').first().click();
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#exportBtn').click();
 const download=await downloadPromise;
 const backup=JSON.parse(await readFile(await download.path(),'utf8'));
 assert.equal(backup.version,21);
 assert.equal(backup.values.checklists['0-0'],true);
 assert.deepEqual(backup.values.builderSolved,[1]);
 page.on('dialog',d=>d.accept());
 await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('#importFile').setInputFiles({name:'academy-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))})]);
 await page.waitForFunction(()=>typeof AcademyQuality!=='undefined'&&!document.querySelector('#privacyDialog').open);
 assert.equal(await page.evaluate(()=>AcademyQuality.snapshot(localStorage).values.theme),'light');
 // Reload after a real reset clears already-initialized in-memory progress.
 await page.setViewportSize({width:1440,height:1000});
 await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('#resetBtn').click()]);
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sysadmin-academy-done')||'[]').length===0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('sysadmin-academy-checklists')),null);
 assert.equal(await page.evaluate(()=>localStorage.getItem('sysadmin-academy-builderSolved')),null);
 // Every lesson, including each drill and evidence card, runs its real
 // simulation commands and quiz handlers in a fresh progress state.
 const lessonIds=await page.evaluate(()=>LEARNING_ORDER.slice());
 let visited=0,commands=0,steps=0;
 for(let i=0;i<lessonIds.length;i+=25){
  const batch=lessonIds.slice(i,i+25);
  const result=await page.evaluate(ids=>ids.map(id=>{
   const l=lessonById(id);showLesson(id);
   const title=document.querySelector('#lessonTitle').textContent;
   const q=document.querySelector('#quizQ').textContent;
   const opts=[...document.querySelectorAll('#quizOpts button')];
   const goals=document.querySelectorAll('#cmdGuide li').length;
   const rendered=title===l.title&&q===l.quiz.q&&opts.length===l.quiz.opts.length&&goals===l.lab.goal.length&&document.querySelector('#deepDive h3')?.textContent.includes(l.title);
   // Step through the real visual controls without waiting on animations.
   let visual=true;
   for(let n=0;n<l.steps.length;n++){setStep(n);visual&&=state.step===n;}
   // An incorrect answer must not earn credit; a correct answer must.
   opts[(l.quiz.a+1)%opts.length].click();
   const rejected=!state.quizDone.has(id)&&document.querySelector('#quizFeedback').textContent.includes('❌');
   opts[l.quiz.a].click();
   const accepted=state.quizDone.has(id)&&document.querySelector('#quizFeedback').textContent.includes('✅');
   for(const command of l.lab.goal)runCommand(command);
   const lab=state.labDone.has(id)&&state.done.has(id)&&state.labIndex===l.lab.goal.length&&!document.querySelector('#termOut').textContent.includes('is not part of this lab');
   return {id,rendered,visual,rejected,accepted,lab,commands:l.lab.goal.length,steps:l.steps.length};
  }),batch);
  assert.ok(result.every(r=>r.rendered&&r.visual&&r.rejected&&r.accepted&&r.lab),JSON.stringify(result.filter(r=>!r.rendered||!r.visual||!r.rejected||!r.accepted||!r.lab)));
  visited+=result.length;commands+=result.reduce((n,r)=>n+r.commands,0);steps+=result.reduce((n,r)=>n+r.steps,0);
 }
 assert.equal(visited,1558);
 assert.deepEqual(await page.evaluate(()=>[state.done.size,state.quizDone.size,state.labDone.size,xp()]),[1558,1558,1558,77900]);
 assert.equal(await page.locator('#progressPct').textContent(),'100%');
 assert.equal(await page.evaluate(()=>AcademyQuality.snapshot(localStorage).values.done.length),1558);
 console.log('PASS: all',visited,'lessons,',steps,'diagram steps,',commands,'lab commands; wrong and right quiz answers, progress and XP.');
 assert.deepEqual(errors,[],'browser exceptions');
 console.log('PASS: onboarding, all major routes, search, subnet, builder persistence, identity policy, backup, reset, theme, and responsive layouts.');
 await context.close();
}finally{await browser?.close();server.kill()}
