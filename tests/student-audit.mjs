import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import axe from 'axe-core';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const base='http://127.0.0.1:8766';
const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{stdio:'ignore'});
const summary=[],groups=new Map();
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const page=await context.newPage();
 await page.goto(base);await page.locator('#continueBtn').waitFor();
 const first=await page.evaluate(()=>COURSES[0].ids[0]);
 const samples=await page.evaluate(()=>Array.from(new Set(COURSES.flatMap(c=>[c.ids[0],c.ids.find(id=>lessonById(id).module),c.ids.find(id=>lessonById(id).practiceOnly)].filter(id=>id!==undefined)))));
 const routes=['home','courses','lessons','practice','pro','cheat','labs','interviews'];
 async function scan(name){
  if(!await page.evaluate(()=>typeof window.axe!=='undefined'))await page.evaluate(axe.source);
  const a=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}));
  const violations=a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,examples:v.nodes.slice(0,4).map(n=>({target:n.target,summary:n.failureSummary?.slice(0,350)}))}));
  summary.push({name,violations,passes:a.passes.length,incomplete:a.incomplete.length});
  for(const v of violations){const e=groups.get(v.id)||{id:v.id,impact:v.impact,screens:0,nodes:0,examples:[]};e.screens++;e.nodes+=v.nodes;if(e.examples.length<5)e.examples.push({screen:name,examples:v.examples});groups.set(v.id,e)}
  console.log('AXE SCREEN:',JSON.stringify({name,violations:violations.map(v=>[v.id,v.nodes]),passes:a.passes.length,incomplete:a.incomplete.length}));
 }
 assert.equal(await page.locator('#zeroModeBtn').count(),0);
 for(const theme of ['dark','light']){
  await page.goto(base+'/#page/home');
  const isLight=await page.locator('body').evaluate(b=>b.classList.contains('light'));
  if(isLight!==(theme==='light'))await page.locator('#themeBtn').click();
  for(const route of routes){await page.goto(base+'/#page/'+route);await page.waitForFunction(r=>document.body.dataset.page===r,route);await scan(theme+':'+route)}
  for(const id of [...samples,...await page.evaluate(()=>ENTERPRISE_PACKS.map(p=>p.ids[0]))]){await page.goto(base+'/#lesson/'+id);await page.locator('#deepDive h3').waitFor();if(id>=1527){await page.locator('#lessonWords summary').click();await page.locator('#studyToolsLesson summary').click();await page.locator('#enterpriseProject summary').click()}await scan(theme+':lesson-'+id)}
 }
 await page.setViewportSize({width:390,height:844});
 for(const theme of ['light','dark']){
 await page.goto(base+'/#page/home');const light=await page.locator('body').evaluate(b=>b.classList.contains('light'));if(light!==(theme==='light'))await page.locator('#themeBtn').click();
 for(const route of routes){await page.goto(base+'/#page/'+route);await page.waitForFunction(r=>document.body.dataset.page===r,route);await scan('phone:'+theme+':'+route)}
 for(const id of [first,...samples.slice(1,3)]){await page.goto(base+'/#lesson/'+id);await scan('phone:'+theme+':lesson-'+id)}
 }
 // Test a fresh student on a phone with the full interface.
 await page.goto(base+'/#page/home');
 for(const theme of ['dark','light']){
  await page.goto(base+'/#page/home');
  if(await page.locator('body').evaluate(b=>b.classList.contains('light'))!==(theme==='light'))await page.locator('#themeBtn').click();
  await scan('fresh-phone:'+theme+':home');
  await page.locator('#continueBtn').click();await scan('fresh-phone:'+theme+':first-lesson');
 }
 // Keyboard-only journey: from home, skip link lands on content, open first lesson,
 // navigate its stepper, and ensure the interactive controls are named and reachable.
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/#page/home');
 await page.locator('#skipLink').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement?.id),'home');console.log('KEYBOARD SKIP: focused visible home main without changing route.');
 await page.locator('#continueBtn').focus();await page.keyboard.press('Enter');
 assert.match(await page.locator('#lessonTitle').textContent(),/Computers, operating systems/);
 await page.locator('#skipLink').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement?.id),'main');assert.match(page.url(),/#lesson\//);
 const target=page.locator('#termInput');await target.focus();assert.equal(await target.evaluate(e=>document.activeElement===e),true);
 await target.fill('hostname');await target.press('Enter');assert.match(await page.locator('#termOut').textContent(),/Step 1\//);
 console.log('KEYBOARD STUDENT JOURNEY: lesson opens with Enter; simulated terminal accepts input and Enter.');
 // Public course and guide surfaces use automatic system colour preference.
 for(const theme of ['light','dark']){
  await page.emulateMedia({colorScheme:theme});
  for(const route of ['/learn/','/learn/sa101/','/guides/','/guides/dns-explained/']){
   await page.setViewportSize({width:390,height:844});await page.goto(base+route);await scan('public-phone:'+theme+':'+route);
   await page.setViewportSize({width:1440,height:1000});await page.goto(base+route);await scan('public-desktop:'+theme+':'+route);
  }
 }
 console.log('AXE TOTALS:',JSON.stringify({screens:summary.length,violations:[...groups.values()]}));
 const {writeFile}=await import('node:fs/promises');await writeFile('/tmp/academy-axe-audit.json',JSON.stringify(summary,null,2));
 if(process.env.AUDIT_STRICT==='1')assert.equal(groups.size,0,'Automated accessibility findings');
 await context.close();
}finally{await browser?.close();server.kill()}
