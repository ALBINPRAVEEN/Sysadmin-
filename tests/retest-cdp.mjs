// Headless retest via CDP (chromium headless shell). Usage: node tests/retest-cdp.mjs
import {spawn} from 'node:child_process';
import fs from 'node:fs';
const CHROME=process.env.CHROME||`${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell`;
const PORT=9333, BASE='http://127.0.0.1:8765';
const profile=fs.mkdtempSync('/tmp/v20-profile-');
const chrome=spawn(CHROME,[`--remote-debugging-port=${PORT}`,'--no-sandbox','--disable-gpu',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pending=new Map(),errors=[];
async function connect(){
 for(let i=0;i<50;i++){try{const r=await fetch(`http://127.0.0.1:${PORT}/json/list`);const t=await r.json();
  if(t[0]){ws=new WebSocket(t[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
   ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails?.exception?.description||'exception');
    if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '))};
   return}}catch{}await sleep(200)}
 throw new Error('chrome did not start')}
const send=(method,params={})=>new Promise(r=>{const i=++id;pending.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
async function ev(expr){const m=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
 if(m.result?.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails).slice(0,400));
 return m.result?.result?.value}
async function shot(name){const m=await send('Page.captureScreenshot',{format:'png'});
 fs.mkdirSync('/tmp/v20-proof',{recursive:true});fs.writeFileSync('/tmp/v20-proof/'+name,Buffer.from(m.result.data,'base64'))}
const results=[];const check=(name,ok,detail='')=>{results.push([ok?'PASS':'FAIL',name,detail]);console.log((ok?'PASS':'FAIL'),name,detail)};
try{
 await connect();
 await send('Page.enable');await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:BASE+'/index.html#lesson/1'});await sleep(2500);await ev('openLesson(1)');await sleep(800);
 const title=await ev(`document.querySelector('#lessonTitle')?.textContent`);check('DHCP lesson loads',/DHCP/.test(title||''),String(title));
 // Packet continuity: play and sample positions every 120ms
 await ev(`document.querySelector('#playBtn').click()`);
 const samples=[];
 for(let i=0;i<55;i++){await sleep(120);
  const s=await ev(`(()=>{const p=document.querySelector('#packet');return p?{x:+p.dataset.x||0,y:+p.dataset.y||0,dir:p.dataset.dir||'',op:p.style.opacity}:null})()`);
  if(s)samples.push(s)}
 let maxJump=0;for(let i=1;i<samples.length;i++)maxJump=Math.max(maxJump,Math.hypot(samples[i].x-samples[i-1].x,samples[i].y-samples[i-1].y));
 check('packet travels continuously (no jumps)',maxJump<90,'max jump='+Math.round(maxJump)+'px first='+JSON.stringify(samples[0])+' last='+JSON.stringify(samples.at(-1)));
 check('packet visible during travel',samples.some(s=>+s.op>0.5));
 check('direction indicator shown',samples.some(s=>/[▶↘▼↙◀↖▲↗]/.test(s.dir)),[...new Set(samples.map(s=>s.dir))].join(' '));
 check('trail + arrow in SVG',await ev(`!!document.querySelector('#packetTrail')&&!!document.querySelector('#packetArrow')`));
 check('packet BIG + labelled PACKET',await ev(`(()=>{const p=document.querySelector('#packet');return p.offsetWidth>=110&&p.offsetHeight>=44&&/PACKET/.test(p.textContent)})()`),
  await ev(`(()=>{const p=document.querySelector('#packet');return p.offsetWidth+'x'+p.offsetHeight+' '+p.textContent})()`));
 check('travel label shows route',await ev(`/travelling|Paused|Arrived/.test(document.querySelector('#travelLabel')?.textContent||'')`),
  await ev(`document.querySelector('#travelLabel')?.textContent`));
 await ev(`document.querySelector('#stage').scrollIntoView({block:'center'})`);await sleep(300);await shot('01-dhcp-packet-travel-1440.png');
 // Step through remaining steps, ensure packet ends each step without teleport at step start
 await ev(`document.querySelector('#playBtn').click()`); // pause
 const stepInfo=await ev(`(()=>{const b=document.querySelector('#nextStepBtn');return{disabled:b.disabled,count:document.querySelector('#stepCount').textContent}})()`);
 check('step controls present',!!stepInfo,JSON.stringify(stepInfo));
 // Link contrast on dark
 const link=await ev(`(()=>{const a=document.querySelector('a');if(!a)return null;const c=getComputedStyle(a).color;return c})()`);
 check('links high-contrast (not blue/purple)',!!link&&!/rgb\(0, 0, 238\)|rgb\(85, 26, 139\)/.test(link),String(link));
 // Glossary search
 await ev(`location.hash='#home'`);await sleep(1200);
 const gloss=await ev(`(()=>{const i=document.querySelector('#glossarySearch,[data-glossary-search],input[placeholder*="lossary" i]');return i?i.id||i.placeholder:null})()`);
 check('glossary search exists',!!gloss,String(gloss));
 if(gloss){const n=await ev(`(()=>{const i=document.querySelector('#glossarySearch,[data-glossary-search],input[placeholder*="lossary" i]');
   i.value='dhcp';i.dispatchEvent(new Event('input',{bubbles:true}));
   return document.querySelector('#glossaryList').innerText.includes('automatically gives')})()`);
  check('glossary search filters to DHCP',!!n)}
 // Mobile 390 + 320 overflow
 for(const w of [390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:800,deviceScaleFactor:2,mobile:true});
  await send('Page.navigate',{url:BASE+'/index.html?phone='+w+'#lesson/1'});await sleep(2600);await ev('openLesson(1)');await sleep(600);
  const ov=await ev(`document.documentElement.scrollWidth-innerWidth`);
  check(`no horizontal overflow at ${w}px`,ov<=1,'overflow='+ov);
  for(let i=0;i<20;i++){const t=await ev(`document.querySelector('#lessonTitle')?.textContent`);if(/DHCP/.test(t||''))break;await sleep(300)}
  await ev(`document.querySelector('#playBtn')?.click()`);await sleep(900);
  if(await ev(`document.querySelector('#stepCount').textContent.startsWith('Step 0')`)){await ev(`document.querySelector('#playBtn')?.click()`);await sleep(900)}
  await ev(`document.querySelector('#stage').scrollIntoView({block:'center'})`);await sleep(300);await shot(`02-dhcp-phone-${w}.png`);
  let moved=false,last=null;
  for(let i=0;i<40&&!moved;i++){await sleep(250);
   const cur=await ev(`(()=>{const p=document.querySelector('#packet');return p?{x:+p.dataset.x,y:+p.dataset.y,dir:p.dataset.dir,step:document.querySelector('#stepCount').textContent,play:document.querySelector('#playBtn').textContent}:null})()`);
   if(last&&cur&&(Math.abs(cur.x-last.x)>2||Math.abs(cur.y-last.y)>2))moved=true;last=cur}
  check(`packet moving on phone ${w}px`,moved,JSON.stringify(last));
 }
 check('no console errors',errors.length===0,errors.slice(0,3).join(' | '));
}catch(e){console.error('RETEST ERROR',e.message);results.push(['FAIL','retest harness',e.message])}
finally{chrome.kill()}
const fails=results.filter(r=>r[0]==='FAIL');
console.log(`\n${results.length-fails.length}/${results.length} checks passed`);
process.exit(fails.length?1:0);
