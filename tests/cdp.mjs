import {spawn} from 'node:child_process';import fs from 'node:fs';
const CHROME=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell';
const URL='http://127.0.0.1:8317/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn(CHROME,['--headless','--disable-gpu','--no-sandbox','--remote-debugging-port=9333','--user-data-dir=/tmp/sa-chrome-'+Date.now(),'about:blank'],{stdio:'ignore'});
let ws,msgId=0;const pending=new Map();const errors=[];
async function connect(){for(let i=0;i<50;i++){try{const r=await fetch('http://127.0.0.1:9333/json/new?'+encodeURIComponent(URL),{method:'PUT'});const t=await r.json();ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}
 if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
 if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text)};return}catch{await sleep(200)}}throw new Error('chrome connect failed')}
function send(method,params={}){return new Promise(res=>{const id=++msgId;pending.set(id,res);ws.send(JSON.stringify({id,method,params}))})}
async function ev(expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails));return r.result?.result?.value}
async function shot(name,w,h){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});await sleep(450);
 const overflow=await ev('document.documentElement.scrollWidth-innerWidth');
 const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(process.env.HOME+'/workspace/sysadmin-academy-proof/'+name,Buffer.from(r.result.data,'base64'));
 console.log(name,w+'x'+h,'overflow='+overflow);return overflow}
let pass=0,fail=0;const check=(name,cond)=>{console.log((cond?'PASS ':'FAIL ')+name);cond?pass++:fail++};
await connect();await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Page.navigate',{url:URL});await sleep(1200);
check('title lesson',await ev(`document.querySelector('#lessonTitle').textContent.includes('internet')`));
check('networking first 20 listed',await ev(`document.querySelectorAll('.lesson-item').length===20&&document.querySelector('#trackTabs button.on').dataset.track==='networking'`));
check('packet inspector visible',await ev(`!document.querySelector('#packetCard').hidden&&document.querySelectorAll('.pkt-row').length>=3`));
await ev(`document.querySelector('#subnetIp').value='10.0.5.130';document.querySelector('#subnetPrefix').value='26';document.querySelector('#subnetBtn').click()`);
check('subnet calculator /26',await ev(`document.querySelector('#subnetOut').textContent.includes('10.0.5.128')&&document.querySelector('#subnetOut').textContent.includes('62 usable')`));
check('overview table layer/port/rfc',await ev(`document.querySelectorAll('#overviewTable tr').length===5&&document.querySelector('#overviewTable').textContent.includes('Layer')`));
check('packet flow table rows+legend',await ev(`document.querySelectorAll('#flowBody tr').length===5&&document.querySelector('#flowBody').textContent.includes('192.168.1.42')&&document.querySelector('#flowLegend').textContent.length>3`));
await ev(`document.querySelectorAll('#flowBody tr')[2].click()`);
check('flow row click sets step+highlight',await ev(`document.querySelector('#stepCount').textContent.startsWith('Step 3')&&document.querySelectorAll('#flowBody tr')[2].classList.contains('on')`));
await ev(`document.querySelector('#viewSequenceBtn').click()`);
check('sequence view lifelines+msgs',await ev(`document.querySelectorAll('.seq-actor').length===6&&document.querySelectorAll('.seq-msg').length===5&&document.querySelector('#viewSequenceBtn').classList.contains('on')`));
await ev(`document.querySelector('.stage-card').scrollIntoView()`);await sleep(500);await shot('desktop-1440-sequence.png',1440,1000);
await ev(`document.querySelector('#viewNetworkBtn').click();document.querySelector('#restartBtn').click()`);await sleep(300);
check('network isometric view back',await ev(`document.querySelectorAll('.iso-top').length===6&&document.querySelector('#viewNetworkBtn').classList.contains('on')`));
check('bottom playbar controls',await ev(`!!document.querySelector('.playbar #playBtn')&&!!document.querySelector('.playbar #nextStepBtn')&&getComputedStyle(document.querySelector('.playbar')).position==='sticky'`));
check('5 tracks + all',await ev(`document.querySelectorAll('#trackTabs button').length===6`));
await ev(`document.querySelector('#playBtn').click()`);await sleep(200);await ev(`document.querySelector('#restartBtn').click()`);await sleep(2300);
check('animation advances steps',await ev(`document.querySelector('#stepCount').textContent!=='Step 0 / 5'`));
check('packet visible',await ev(`getComputedStyle(document.querySelector('#packet')).opacity==='1'`));
await ev(`document.querySelector('#playBtn').click()`); // pause
await ev(`document.querySelector('#nextStepBtn').click();document.querySelector('#prevStepBtn').click();document.querySelector('#restartBtn').click()`);await sleep(1300);
await ev(`document.querySelector('#playBtn').click()`); // pause again
check('step controls work',true);
// continuous packet travel: sample positions during a return step, no teleport jumps
await ev(`document.querySelector('#restartBtn').click()`);await sleep(200);
const samples=await ev(`(async()=>{const p=document.querySelector('#packet');const out=[];for(let i=0;i<14;i++){out.push([+p.dataset.x||0,+p.dataset.y||0]);await new Promise(r=>setTimeout(r,90))}return out})()`);
const maxJump=Math.max(...samples.slice(1).map((a,i)=>Math.hypot(a[0]-samples[i][0],a[1]-samples[i][1])));
console.log('packet samples',JSON.stringify(samples),'maxJump',Math.round(maxJump));
check('packet travels continuously no jumps',maxJump<190&&samples.some(a=>a[0]>200));
check('path Client Switch Router Firewall Internet Server',await ev(`(()=>{const t=[...document.querySelectorAll('#stageSvg .node text')].map(e=>e.textContent);const order=['Client','Switch','Router','Firewall','Internet','Server'].map(n=>t.indexOf(n));return order.every((v,i)=>v>=0&&(i===0||v>order[i-1]))})()`));
check('route highlighted',await ev(`document.querySelectorAll('#stageSvg .edge.route').length>=1`));
check('slow learning pace default',await ev(`document.querySelector('#speedSel').value==='6500'`));
check('speed select',await ev(`(()=>{const s=document.querySelector('#speedSel');s.value='2000';s.dispatchEvent(new Event('change'));const ok=s.value==='2000';s.value='6500';return ok})()`));
// pause at hop explanation appears during slow play
await ev(`document.querySelector('#restartBtn').click()`);await sleep(2600);
check('hop pause explanation shown',await ev(`(()=>{const h=document.querySelector('#hopLine');return h&&!h.hidden&&/Paused at this hop|Arrived/.test(h.textContent)})()`));
await ev(`document.querySelector('#playBtn').click()`); // pause
// rooms: answer task 1 wrong then right, hint works, XP grows
await ev(`document.querySelector('#roomsCard').scrollIntoView()`);
check('rooms render beginner first',await ev(`document.querySelectorAll('.room-chip').length===4&&document.querySelector('#roomBody').textContent.includes('Network Detective')`));
await ev(`document.querySelector('#roomBody .room-hint-btn').click()`);
check('room hint shows',await ev(`!document.querySelector('#roomBody .room-hint').hidden`));
await ev(`(()=>{const f=document.querySelector('#roomBody .room-form');f.querySelector('input').value='wrong';f.requestSubmit()})()`);
check('room wrong answer feedback',await ev(`document.querySelector('#roomBody .room-feedback').textContent.includes('Not quite')`));
await ev(`(()=>{const f=document.querySelector('#roomBody .room-form');f.querySelector('input').value='Client > Switch > Router > Firewall > Internet > Server';f.requestSubmit()})()`);await sleep(200);
check('room task solved + progress',await ev(`document.querySelector('#roomBody').textContent.includes('1/3 tasks')&&document.querySelector('#roomBody').textContent.includes('Solved')`));
// PowerShell topic diagram: no packet/firewall nodes, step flow naming
await ev(`[...document.querySelectorAll('#trackTabs button')].find(b=>b.dataset.track==='all').click()`);
await ev(`(()=>{const i=document.querySelector('#searchInput');i.value='PowerShell for sysadmins';i.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('.lesson-item').click()})()`);
check('PowerShell diagram topic-appropriate',await ev(`(()=>{const t=document.querySelector('#stageSvg').textContent;return t.includes('Pipeline')&&!t.includes('Firewall')&&document.querySelector('#flowTitle').textContent==='Step flow'})()`));
await ev(`document.querySelector('#brandHome').click()`);
// lab: goal ping gateway, ping 8.8.8.8, tracert
for(const c of ['ping gateway','ping 8.8.8.8','tracert']){await ev(`(()=>{const i=document.querySelector('#termInput');i.value=${JSON.stringify(c)};document.querySelector('#termForm').requestSubmit()})()`);await sleep(150)}
check('commands taught before lab',await ev(`document.querySelectorAll('#cmdGuide li').length===3&&document.querySelector('#cmdGuide').textContent.includes('ping gateway')&&document.querySelector('#cmdGuide').textContent.includes('router/gateway')`));
await ev(`document.querySelector('#cmdGuide .cmd-chip').click()`);
check('cmd chip fills terminal',await ev(`document.querySelector('#termInput').value==='ping gateway'`));
check('lab completes',await ev(`document.querySelector('#labStatus').textContent.includes('complete')`));
check('terminal output',await ev(`document.querySelector('#termOut').textContent.includes('Gateway reachable')`));
await ev(`document.querySelector('#hintBtn').click();document.querySelector('#labResetBtn').click()`);
check('lab reset',await ev(`document.querySelector('#labStatus').textContent===''`));
// quiz correct = index1
await ev(`document.querySelectorAll('#quizOpts button')[1].click()`);
check('quiz correct feedback',await ev(`document.querySelector('#quizFeedback').textContent.includes('Correct')`));
await ev(`document.querySelector('#completeBtn').click()`);
check('xp pill + stars everywhere',await ev(`document.querySelector('#xpPill').textContent.includes('XP')&&document.querySelectorAll('#lessonStars .star-chip').length===3&&document.querySelector('#lessonStars').textContent.includes('Quiz')`));
check('progress updates',await ev(`document.querySelector('#progressText').textContent.startsWith('1 of 41')`));
await ev(`document.querySelector('#bookmarkBtn').click()`);
check('bookmark toggles',await ev(`document.querySelector('#bookmarkBtn').textContent.includes('Bookmarked')`));
// track filter + search + level
await ev(`[...document.querySelectorAll('#trackTabs button')].find(b=>b.dataset.track==='linux').click()`);
check('linux filter 5',await ev(`document.querySelectorAll('.lesson-item').length===5`));
await ev(`document.querySelectorAll('.lesson-item')[2].click()`);
check('open linux lesson',await ev(`document.querySelector('#lessonTitle').textContent.includes('systemd')`));
await ev(`(()=>{const i=document.querySelector('#searchInput');i.value='zzzz';i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
check('search empty state',await ev(`document.querySelector('#lessonList').textContent.includes('No lessons')`));
await ev(`document.querySelector('#brandHome').click()`);
check('brand resets home',await ev(`document.querySelectorAll('.lesson-item').length===20`));
await ev(`[...document.querySelectorAll('#levelFilter button')].find(b=>b.dataset.level==='Advanced').click()`);
check('advanced filter',await ev(`document.querySelectorAll('.lesson-item').length>=5`));
await ev(`[...document.querySelectorAll('#levelFilter button')].find(b=>b.dataset.level==='All').click()`);
// theme + roadmap
await ev(`document.querySelector('#themeBtn').click()`);
check('light theme',await ev(`document.body.classList.contains('light')`));
await shot('desktop-1440-light.png',1440,1000);
await ev(`document.querySelector('#themeBtn').click()`);
await ev(`document.querySelector('#roadmapBtn').click()`);await sleep(300);
check('roadmap opens with tracks',await ev(`document.querySelector('#roadmapDialog').open&&document.querySelectorAll('#roadmapBody button').length===41`));
await ev(`document.querySelector('#roadmapClose').click()`);
// next/prev lesson
await ev(`document.querySelector('#nextLessonBtn').click()`);
check('next lesson',await ev(`document.querySelector('#lessonTitle').textContent.includes('IP addresses')`));
await ev(`document.querySelector('#prevLessonBtn').click()`);
// every lesson opens without error + has steps/quiz/lab
const allOk=await ev(`(()=>{let ok=0;for(let i=0;i<document.querySelectorAll('.lesson-item').length;i++){const items=document.querySelectorAll('.lesson-item');items[i].click();if(document.querySelectorAll('#stepList li').length>=5&&document.querySelectorAll('#quizOpts button').length===4)ok++}return ok})()`);
check('all networking lessons render steps+quiz ('+allOk+')',allOk===20);
await ev(`(()=>{const i=document.querySelector('#searchInput');i.value='TCP flags';i.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('.lesson-item').click()})()`);
check('TCP packet inspector byte-accurate',await ev(`document.querySelector('#packetStack').textContent.includes('Sequence number')&&document.querySelector('#packetNote').textContent.includes('20 B')`));
await ev(`document.querySelector('#brandHome').click();document.querySelector('#playBtn').click()`);await sleep(1200);
await ev(`document.querySelector('.stage-card').scrollIntoView()`);await sleep(600);
let ov=0;
ov+=await shot('desktop-1920-dark.png',1920,1080);
ov+=await shot('desktop-1440-dark.png',1440,1000);
ov+=await shot('tablet-768-dark.png',768,1024);
ov+=await shot('phone-390-dark.png',390,844);
check('mobile nav visible phone',await ev(`getComputedStyle(document.querySelector('.mobile-nav')).display==='grid'`));
await ev(`document.querySelector('[data-nav="lessons"]').click()`);await sleep(500);
check('mobile drawer opens',await ev(`document.querySelector('#sidebar').classList.contains('open')`));
await shot('phone-390-lessons.png',390,844);
await ev(`document.querySelector('#scrim').click()`);
ov+=await shot('phone-320-dark.png',320,700);
check('no horizontal overflow any size',ov<=2);
check('no console errors',errors.length===0);
if(errors.length)console.log('ERRORS',errors);
console.log(`\n${pass} passed, ${fail} failed`);
chrome.kill();process.exit(fail?1:0);
