'use strict';
/* Sysadmin Academy app logic — data in lessons.js */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function navigateToSection(target,options){if(window.__saGoSection)window.__saGoSection(target,options);else target?.scrollIntoView(options)}
let storageWarning=false;
const store={get(k,d){try{const raw=localStorage.getItem(AcademyQuality.PREFIX+k);return raw===null?d:AcademyQuality.validate(k,JSON.parse(raw))??d}catch{storageWarning=true;return d}},set(k,v){try{localStorage.setItem(AcademyQuality.PREFIX+k,JSON.stringify(v));return true}catch{storageWarning=true;const status=document.querySelector('#storageWarning');if(status)status.hidden=false;return false}}};
let state={track:'all',level:'All',lesson:store.get('lesson',0),done:new Set(store.get('done',[])),bookmarks:new Set(store.get('bookmarks',[])),quizDone:new Set(store.get('quiz',[])),labDone:new Set(store.get('lab',[])),roomDone:new Set(store.get('rooms',[])),step:-1,playing:false,timer:null,labIndex:0,view:'network',packetNode:null,packetPos:null,packetRaf:null};
if(!LESSONS[state.lesson])state.lesson=0;
const trackOf=l=>TRACKS.find(t=>t.id===l.track);
const lessonNodes=l=>l.nodes||trackOf(l).nodes;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}
function hideToast(){const t=$('#toast');if(t){clearTimeout(t._h);t.classList.remove('show')}}
function syncPlayControls(){const l=LESSONS[state.lesson],btn=$('#playBtn');if(!btn||!l||!l.steps)return;const end=state.step>=l.steps.length-1;btn.textContent=state.playing?'⏸ PAUSE':end?'↺ REPLAY':state.step>=0?'▶ RESUME':'▶ PLAY';btn.setAttribute('aria-pressed',String(!!state.playing));btn.setAttribute('aria-label',state.playing?'Pause animation':end?'Replay animation from the start':state.step>=0?'Resume animation':'Play animation');const nx=$('#nextStepBtn');if(nx){nx.disabled=end;nx.setAttribute('aria-label',end?'End of animation':'Next step')}const pv=$('#prevStepBtn');if(pv)pv.disabled=state.step<0;const rs=$('#restartBtn');if(rs)rs.disabled=state.step<0&&!state.playing}
function save(){store.set('done',[...state.done]);store.set('bookmarks',[...state.bookmarks]);store.set('quiz',[...state.quizDone]);store.set('lab',[...state.labDone]);store.set('rooms',[...state.roomDone]);store.set('lesson',state.lesson)}
function xp(){return state.quizDone.size*20+state.labDone.size*30+state.roomDone.size*15}
const REDUCED=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Motion is optional. Respect the system preference unless the learner opts in. */
const packetMotionOn=()=>store.get('packetMotion',!window.matchMedia('(prefers-reduced-motion: reduce)').matches)!==false;
const scrollBehavior=()=>REDUCED?'auto':'smooth';
let reviewQueue=store.get('review',{});const REVIEW_DAYS=[1,3,7,14,30];
function scheduleReview(id,correct){const now=Date.now(),cur=reviewQueue[id];if(correct&&cur&&cur.stage>=REVIEW_DAYS.length-1){delete reviewQueue[id];store.set('review',reviewQueue);toast('Review graduated 🎓 you remembered it at the longest gap');return}const stage=correct?Math.min(REVIEW_DAYS.length-1,(cur?.stage||0)+1):0;reviewQueue[id]={stage,due:now+REVIEW_DAYS[stage]*86400000};store.set('review',reviewQueue)}
const reviewDue=id=>reviewQueue[id]&&reviewQueue[id].due<=Date.now();
function syncComplete(id){if(state.quizDone.has(id)&&state.labDone.has(id)&&!state.done.has(id)){state.done.add(id);save();toast('Lesson complete 🎉 quiz + lab done')}if(id===state.lesson&&typeof openLessonRefreshButtons==='function')openLessonRefreshButtons(LESSONS[id]);renderStars()}
function lessonStars(id){return (state.done.has(id)?1:0)+(state.quizDone.has(id)?1:0)+(state.labDone.has(id)?1:0)}
function renderStars(){const id=state.lesson;const parts=[['Complete',state.done.has(id)],['Quiz',state.quizDone.has(id)],['Lab',state.labDone.has(id)]];
 $('#lessonStars').innerHTML=parts.map(([n,on])=>`<span class="star-chip ${on?'on':''}">${on?'★':'☆'} ${n}</span>`).join('')}
function renderProgress(){const pct=AcademyQuality.percent(state.done.size,LESSONS.length);$('#progressPct').textContent=pct+'%';const bar=$('#progressBar');bar.style.width=pct+'%';bar.parentElement.setAttribute('role','progressbar');bar.parentElement.setAttribute('aria-valuenow',pct);bar.parentElement.setAttribute('aria-valuemin','0');bar.parentElement.setAttribute('aria-valuemax','100');bar.parentElement.setAttribute('aria-label','Overall curriculum progress');const kindDone=k=>LESSONS.filter(l=>itemKind(l)===k&&state.done.has(l.id)).length;$('#progressText').textContent=`${state.done.size} of ${LESSONS.length} items reviewed/completed — ${kindDone('animated lesson')} animated lesson${kindDone('animated lesson')===1?'':'s'}, ${kindDone('evidence card')} evidence cards, ${kindDone('practice drill')} practice drills`;const x=xp();const lvl=1+Math.floor(Math.sqrt(x/200));const titles=['Beginner','Explorer','Operator','Administrator','Senior Administrator','Architect','Principal Architect','Master Sysadmin'];$('#xpText').textContent=x+' XP';$('#levelText').textContent='Level '+lvl+' · '+titles[Math.min(titles.length-1,Math.floor((lvl-1)/3))];$('#xpPill').textContent=window.matchMedia('(max-width:680px)').matches?`⭐ ${x} XP · ${pct}%`:`⭐ ${x} XP · Lv ${lvl} · ${pct}%`;if($('#lessonStars'))renderStars();if(window.academyCourseProgress)window.academyCourseProgress()}
function renderTabs(){
 $('#trackTabs').innerHTML=[{id:'all',name:'✨ All tracks'},...TRACKS].map(t=>`<button data-track="${t.id}" class="${state.track===t.id?'on':''}">${t.name}</button>`).join('');
 $$('#trackTabs button').forEach(b=>{b.setAttribute('aria-pressed',b.classList.contains('on'));b.onclick=()=>{state.track=b.dataset.track;listCap=60;renderTabs();renderList()}});
 $('#levelFilter').innerHTML=['All','Beginner','Intermediate','Advanced'].map(l=>`<button data-level="${l}" class="${state.level===l?'on':''}">${l}</button>`).join('');
 $$('#levelFilter button').forEach(b=>{b.setAttribute('aria-pressed',b.classList.contains('on'));b.onclick=()=>{state.level=b.dataset.level;listCap=60;renderTabs();renderList()}});
}
function filtered(){const q=$('#searchInput').value.trim().toLowerCase();return LEARNING_ORDER.map(lessonById).filter(l=>(q||state.track==='all'||l.track===state.track)&&(q||state.level==='All'||l.level===state.level)&&(!q||(l.title+' '+l.summary+' '+l.track+' '+l.concepts.join(' ')+' '+l.steps.map(s=>s.label).join(' ')).toLowerCase().includes(q)))}
let listCap=60;
function renderList(){const list=filtered();const cur=list.findIndex(l=>l.id===state.lesson);let start=0;if(list.length>listCap&&cur>=0)start=Math.max(0,Math.min(cur-10,list.length-listCap));const shown=list.slice(start,start+listCap);$('#lessonList').innerHTML=list.length?((list.length>listCap?`<p class="empty">Showing ${shown.length} of ${list.length} items</p>`:'')+shown.map(l=>`<button class="lesson-item ${l.id===state.lesson?'on':''}" data-id="${l.id}" ${l.id===state.lesson?'aria-current="true"':''}><small>${trackOf(l).name} · ${itemKind(l)} · ${l.level} · ${l.mins} min ${state.bookmarks.has(l.id)?'· ★':''}</small><b>${state.done.has(l.id)?'<span class="done">✓</span> ':''}${l.title} <span class="list-stars">${'★'.repeat(lessonStars(l.id))}${'☆'.repeat(3-lessonStars(l.id))}</span></b></button>`).join('')+(start+listCap<list.length?`<button class="chip-btn" id="listMore">Show 60 more</button>`:'')):'<p class="empty">No items match. Clear search or filters.</p>';
 $$('.lesson-item').forEach(b=>b.onclick=()=>{openLesson(+b.dataset.id);closeSidebar()});const more=$('#listMore');if(more)more.onclick=()=>{listCap+=60;renderList()}}
const isPhoneStage=()=>window.matchMedia('(max-width:680px)').matches;
function stageGeom(){const phone=isPhoneStage(),l=LESSONS[state.lesson],count=lessonNodes(l).length;
 if(state.view==='sequence')return phone?{w:560,h:Math.max(620,l.steps.length*68+175),phone}:{w:900,h:Math.max(460,l.steps.length*54+175),phone};
 if(l.id===1)return phone?{w:560,h:590,phone,positions:[[140,120],[280,300],[140,485],[420,485]]}:{w:900,h:435,phone,positions:[[150,130],[450,130],[750,130],[450,335]]};
 return diagramLayout(count,phone);}
function nodePos(i){return stageGeom().positions[i]}
function seqXs(count){const g=stageGeom();const pad=g.phone?52:90;const span=g.w-pad*2;
 return Array.from({length:count},(_,i)=>pad+i*(span/Math.max(1,count-1)))}
const NODE_ADDR={networking:['192.168.1.42','192.168.1.2','192.168.1.1','192.168.1.254','ISP transit','203.0.113.10'],security:['10.0.0.42','10.0.0.1','idp.example','10.0.2.10','siem.local'],linux:['shell','kernel','systemd','/etc · /var','sockets'],windows:['10.0.0.42','dc01.local','policy','srv01.local','event log'],workflow:['requester','triage','change','verify','knowledge base']};
function isPacketLesson(l){if(!l||l.conceptOnly||l.practiceOnly)return false;if(l.track==='networking'||l.topology)return true;const nodes=(l.nodes||[]).map(n=>n[0]).join(' ');return /\b(dhcp|dns|switch|router|firewall|gateway|vlan|subnet|arp|tcp|udp|packet|ethernet|wi-?fi)\b/i.test(l.title+' '+nodes)}
function renderStage(l){
 const nodes=lessonNodes(l),addr=l.nodes?nodes.map(n=>n[1]):(NODE_ADDR[l.track]||[]);const g=stageGeom();
 $('#stageSvg').setAttribute('viewBox',`0 0 ${g.w} ${g.h}`);
 if(state.view==='sequence'){
  const xs=seqXs(nodes.length);const gap=nodes.length>1?xs[1]-xs[0]:g.w;const boxW=Math.max(56,Math.min(g.phone?88:144,gap-10)),boxH=g.phone?66:62;
  let svg=nodes.map((n,i)=>`<g class="seq-actor" data-node="${i}"><rect x="${xs[i]-boxW/2}" y="18" width="${boxW}" height="${boxH}" rx="12"/>${diagramText(n[0],xs[i],38,g.phone||nodes.length>5?10:17,'seq-label')}<line class="lifeline" x1="${xs[i]}" y1="${18+boxH}" x2="${xs[i]}" y2="${g.h-22}"/></g>`).join('');
  svg+=l.steps.map((st,i)=>{const y=(g.phone?140:128)+i*Math.min(g.phone?86:54,(g.h-(g.phone?190:160))/Math.max(1,l.steps.length));const x1=xs[st.from],x2=xs[st.to];const dir=x2>=x1?1:-1;
   const self=st.from===st.to;
   const route=isPacketLesson(l)?diagramRoute(l,st.from,st.to,nodes.length):[st.from,st.to];
   const path=self?`M ${x1} ${y} h 44 v 16 h -44`:'M '+route.map((n,k)=>`${xs[n]-(k===route.length-1?dir*8:0)} ${y}`).join(' L ');
   const hopDots=self?'':route.slice(1,-1).map(n=>`<circle class="seq-hop" cx="${xs[n]}" cy="${y}" r="4"/>`).join('');
   const head=self?`${x1+8},${y+16} ${x1},${y+11} ${x1},${y+21}`:`${x2},${y} ${x2-dir*10},${y-5} ${x2-dir*10},${y+5}`;
   const _lx=Math.max(80,Math.min(g.w-80,self?x1+52:(x1+x2)/2));return `<g class="seq-msg" data-seq="${i}"><path d="${path}"/>${hopDots}<polygon points="${head}"/><text x="${_lx}" y="${y-7}" text-anchor="middle">${i+1}. ${xml(st.label)}</text></g>`}).join('');
  $('#stageSvg').innerHTML=svg;
 }else{
  const physical=!!l.topology||(!l.nodes&&l.track==='networking');
  let svg=diagramEdges(l,nodes.length).map(([a,b])=>{const [x1,y1]=nodePos(a),[x2,y2]=nodePos(b);return `<line class="edge ${l.wirelessTopology?.some(([x,y])=>pairKey(x,y)===pairKey(a,b))?'logical':physical?'physical':'logical'}" data-pair="${pairKey(a,b)}" x1="${x1}" y1="${y1-32}" x2="${x2}" y2="${y2-32}"/>`}).join('');
  svg+=nodes.map((n,i)=>{const[x,y]=nodePos(i);return `<g class="node" data-node="${i}">${deviceSvg(deviceKind(n[0]),x,y-32,1.12)}<circle class="node-num" cx="${x-67}" cy="${y-79}" r="14"/><text class="node-num-text" x="${x-67}" y="${y-74}" text-anchor="middle">${i+1}</text>${diagramText(n[0],x,y+43,22,'device-label')}${diagramText(addr[i]||n[1],x,y+87,28,'sub')}</g>`}).join('');
  $('#stageSvg').innerHTML=svg;
 }
 const _names=nodes.map(n=>n[0].toLowerCase()).join(' ');const _fullPath=/switch/.test(_names)&&/router|gateway/.test(_names)&&/firewall/.test(_names);$('#diagramLegend').textContent=state.view==='sequence'?isPacketLesson(l)&&_fullPath?'Sequence view: arrows pass through every hop on the path — dots mark the switch, router and firewall in between.':isPacketLesson(l)?'Sequence view: arrows show the order between the parts in this diagram. Parts not shown are not claimed.':'Sequence shows logical message order, not physical cabling.':l.diagramNote||(l.topology?'Solid lines show a simplified physical topology.':!l.nodes&&l.track==='networking'?'Illustrative network path; not every step represents a real packet.':'Dashed lines show logical relationships; intermediate devices are omitted.');
 $('#stage').classList.toggle('sequence',state.view==='sequence');
 $('#viewNetworkBtn').classList.toggle('on',state.view==='network');$('#viewSequenceBtn').classList.toggle('on',state.view==='sequence');
 $('#viewNetworkBtn').setAttribute('aria-pressed',state.view==='network');$('#viewSequenceBtn').setAttribute('aria-pressed',state.view==='sequence');
 $('#stepList').innerHTML=l.steps.map((st,i)=>`<li data-step="${i}"><b>${st.label}</b> — ${st.detail}</li>`).join('');
 $$('#stepList li').forEach(li=>li.onclick=()=>{stopPlay();setStep(+li.dataset.step)});
 $('#stepDots').innerHTML=l.steps.map((_,i)=>`<button data-step="${i}" aria-label="Go to step ${i+1}"></button>`).join('');
 $$('#stepDots button').forEach(b=>b.onclick=()=>{stopPlay();setStep(+b.dataset.step)});$$('#stepDots button').forEach((b,j)=>b.setAttribute('aria-current',j===state.step?'step':'false'));
 renderOverview(l);renderFlow(l);
}
/* Protocol overview metadata — original wording, standard facts */
const OVERVIEW=[
 [/HTTPS click/i,'HTTPS','Hypertext Transfer Protocol Secure','Application (Layer 7)','443','TCP + TLS; QUIC/UDP for HTTP/3','Encrypted HTTP inside TLS records','RFC 9110, RFC 9112; TLS 1.3 RFC 8446'],
 [/DNS/i,'DNS','Domain Name System','Application (Layer 7)','53','UDP, TCP for large answers','Binary query/response with records + TTL','RFC 1034, RFC 1035'],
 [/DHCP/i,'DHCP','Dynamic Host Configuration Protocol','Application (Layer 7)','67 server / 68 client','UDP; broadcast or unicast depending on state','BOOTP-based messages + options','RFC 2131, RFC 2132'],
 [/TCP flags/i,'TCP','Transmission Control Protocol','Transport (Layer 4)','— (ports identify apps)','—','Segments: 20 B min header, seq/ACK/flags','RFC 9293'],
 [/TCP vs UDP/i,'TCP / UDP','Transmission Control / User Datagram Protocol','Transport (Layer 4)','22 SSH · 53 DNS · 443 HTTPS','—','TCP segments / UDP datagrams (8 B header)','RFC 9293; RFC 768'],
 [/IPv6/i,'IPv6','Internet Protocol version 6','Network (Layer 3)','—','ICMPv6 for NDP','40 B fixed header, 128-bit addresses','RFC 8200; NDP RFC 4861'],
 [/subnet|VLSM|IP addresses/i,'IPv4','Internet Protocol version 4','Network (Layer 3)','—','—','20 B min header, 32-bit addresses, CIDR prefixes','RFC 791; CIDR RFC 4632'],
 [/ARP|Ethernet/i,'Ethernet / ARP','IEEE 802.3 framing + Address Resolution Protocol','Data Link (Layer 2)','EtherType 0x0806 (ARP)','—','Frames: dst/src MAC, EtherType, payload, FCS','IEEE 802.3; RFC 826'],
 [/OSI/i,'OSI / TCP-IP','Layered model + encapsulation','Layers 1–7','—','—','Data → segment → packet → frame → bits','ISO/IEC 7498-1; RFC 1122'],
 [/VLAN tagging/i,'802.1Q / STP','VLAN tagging + Spanning Tree Protocol','Data Link (Layer 2)','TPID 0x8100','—','4 B tag: priority + 12-bit VLAN ID','IEEE 802.1Q; IEEE 802.1D/w'],
 [/VLANs, switching/i,'VLAN / Wi-Fi','Virtual LANs + IEEE 802.11 wireless','Data Link (Layer 2)','—','—','Tagged trunks, untagged access, shared airtime','IEEE 802.1Q; IEEE 802.11'],
 [/Wi-Fi/i,'802.11','IEEE wireless LAN','Data Link / Physical (L2/L1)','Common 20 MHz plan: 1/6/11 (North America)','—','Half-duplex frames, CSMA/CA, WPA3 encryption','IEEE 802.11'],
 [/VPN|IPsec|WireGuard/i,'IPsec / WireGuard','Encrypted IP tunnels','Network (Layer 3)','UDP 500/4500 · WG 51820 default','UDP encapsulation','Inner packet encrypted inside outer packet','RFC 4301; WireGuard protocol paper'],
 [/NAT/i,'NAT / PAT','Network / Port Address Translation','Network (Layer 3)','Rewritten source ports','—','Private socket ↔ public socket table','RFC 3022'],
 [/Routing tables|OSPF|BGP/i,'OSPF / BGP','Interior + exterior routing protocols','Network (Layer 3)','OSPF proto 89 · BGP TCP 179','IP / TCP','Link-state database / path-vector updates','RFC 2328; RFC 4271'],
 [/Routing, NAT/i,'Routing / NAT / VPN','Forwarding, translation, tunnels','Network (Layer 3)','—','—','Longest-prefix match, TTL decrement per hop','RFC 791; RFC 3022'],
 [/Wireshark/i,'Packet capture','Frame-by-frame traffic analysis','Layers 1–7','—','—','Timestamped frames with decoded headers','libpcap / pcapng format'],
 [/internet actually/i,'IP / TCP / HTTP','End-to-end packet delivery','Layers 3–7','443 HTTPS','TCP','Packets hop router to router, reassembled in order','RFC 791; RFC 9293; RFC 9110']
];
function renderOverview(l){
 const m=l.track==='networking'?OVERVIEW.find(o=>o[0].test(l.title)):null;
 const name=m?m[1]:trackOf(l).name.replace(/^\S+\s/,''),full=m?m[2]:l.level+' lesson';
 $('#overviewName').textContent=name;$('#overviewFull').textContent=full;$('#overviewDesc').textContent=l.summary;
 const rows=m?[['Layer',m[3]],['Default port',m[4]],['Transport',m[5]],['Data format',m[6]],['Defined in',m[7]]]
  :[['Track',trackOf(l).name.replace(/^\S+\s/,'')],['Level',l.level],['Time','≈ '+l.mins+' minutes'],['Format','Animated steps + lab + quiz'],['Defined in','Original Sysadmin Academy lesson']];
 $('#overviewTable').innerHTML=rows.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('');
}
const FLOW_KIND=(s,l)=>(l&&!isPacketLesson(l))?['Step','#38bdf8']:/dns|name/i.test(s.label)?['DNS','#4f8cff']:/(syn|ack|tcp|handshake|retransmit|fin|rst)/i.test(s.label)?['TCP','#2fbf71']:/(repl|response|answer|return|deliver|render|complete)/i.test(s.label)?['Response','#9b7cff']:/(request|ask|send|discover|query|hello)/i.test(s.label)?['Request','#f5b83d']:['Flow','#38bdf8'];
function renderFlow(l){
 const nodes=lessonNodes(l),addr=l.nodes?nodes.map(n=>n[1]):(NODE_ADDR[l.track]||[]);let t=0;const kinds=new Map();
 $('#flowBody').innerHTML=l.steps.map((st,i)=>{t+=i===0?0:0.011+((i*7)%5)*0.006;const[k,c]=FLOW_KIND(st,l);kinds.set(k,c);
  const address=n=>l.id===1&&n===0?(i===4?'192.168.1.42':'initially unassigned'):addr[n];
  const src=nodes[st.from][0]+(address(st.from)?' · '+address(st.from):''),dst=nodes[st.to][0]+(address(st.to)?' · '+address(st.to):'');
  const hops=isPacketLesson(l)?diagramRoute(l,st.from,st.to,nodes.length).map(n=>nodes[n][0]):[nodes[st.from][0],nodes[st.to][0]];
  const specific=l.id===13?TCP_EXAMPLE[i]:null;return `<tr data-step="${i}" tabindex="0"><td><span class="flow-no" style="background:${c}">${i+1}</span></td><td class="mono">${isPacketLesson(l)?t.toFixed(3)+'s':'Step '+(i+1)}</td><td class="mono">${src}</td><td class="mono">${dst}</td><td>${st.label}${specific?' · '+specific[0]+' · '+specific[1]+' B*':''}<small class="flow-path">${src} → ${dst}<br>${hops.join(' → ')}</small></td></tr>`}).join('');
 $('#flowLegend').innerHTML=[...kinds].map(([k,c])=>`<span><i style="background:${c}"></i>${k}</span>`).join('');
 $$('#flowBody tr').forEach(r=>{const go=()=>{stopPlay();setStep(+r.dataset.step)};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}
function packetXY(i,step){const g=stageGeom();const l=LESSONS[state.lesson];
 if(state.view==='sequence'){const xs=seqXs(lessonNodes(l).length);
  return[xs[i],(g.phone?140:128)+(step??state.step)*Math.min(g.phone?86:54,(g.h-(g.phone?190:160))/Math.max(1,l.steps.length))+30]}
 return[nodePos(i)[0],nodePos(i)[1]-32]}
function drawPacket(pos){const stage=$('#stage'),p=$('#packet');if(!pos)return;const g=stageGeom();
 p.style.transition='none';p.style.left=pos[0]*stage.clientWidth/g.w+'px';p.style.top=pos[1]*stage.clientHeight/g.h+'px';p.style.opacity=1;
 p.dataset.x=Math.round(pos[0]);p.dataset.y=Math.round(pos[1]);state.packetPos=[...pos]}
/* Slow learning pace by default. Values = ms of reading pause after a step. */
const PACE={9000:{travel:3800,dwell:1800,read:5200,label:'Very slow'},3000:{travel:900,dwell:450,read:1250,label:'Quick'},6500:{travel:2600,dwell:1400,read:3600,label:'Learning'},4000:{travel:1150,dwell:700,read:2200,label:'Normal'},2000:{travel:480,dwell:220,read:800,label:'Fast'}};
const HOP_WHY={networking:['Client: your device creates the packet.','Switch: delivers inside your local network by MAC address.','Router: your gateway — sends packets to other networks.','Firewall: checks policy before anything leaves or enters.','Internet: ISP and backbone routers carry it hop by hop.','Server: the destination answers, then the reply travels back.'],
 security:['User: the person asking for access.','Firewall: filters what may pass.','Identity: proves who you are (authentication factors, including MFA where required).','Server: the protected system.','Logs: evidence recorded for detection.'],
 linux:['Shell: where you type commands.','Kernel: core of Linux, enforces rules.','Service: background program managed by systemd.','Files: config and data on disk.','Network: sockets and connections.'],
 windows:['User: signed-in person.','AD / Entra: identity directory.','GPO / Intune: policy that configures devices.','Server: provides roles and apps.','Event Logs: evidence of what happened.'],
 workflow:['Ticket: the request, captured clearly.','Triage: impact and urgency set priority.','Fix: the change itself.','Verify: user confirms it works.','Document: root cause saved for next time.']};
function showHop(node,final){const el=$('#hopLine');if(!el)return;const l=LESSONS[state.lesson];
 const nodes=lessonNodes(l);const name=nodes[node]?nodes[node][0]:'';
 const why=l.nodes?('Now at: '+name+' — '+(nodes[node][1]||'')):((HOP_WHY[l.track]||[])[node]||('Now at: '+name));
 const net=isPacketLesson(l);el.textContent=(final?(net?'✔ Arrived — ':'✔ Step complete — '):(net?'⏸ Paused at this hop — ':'⏸ Paused here — '))+why;el.hidden=false}
function lHasCustom(){return !!LESSONS[state.lesson].nodes}
function setTravelLabel(text){const el=$('#travelLabel');if(!el)return;el.textContent=text;el.hidden=!text}
function movePacket(from,to){
 cancelAnimationFrame(state.packetRaf);
 const l=LESSONS[state.lesson];
 const route=isPacketLesson(l)?diagramRoute(l,from,to,lessonNodes(l).length):[from,to];
 if(!route.length)return;
 /* Continuous travel: NEVER teleport. Start exactly where the packet is now
    (end of the previous step) and travel along the drawn lines, hop by hop,
    pausing at every intermediate device. Direction arrow + trail show where
    it is going and where it has been. */
 let pts=route.map(n=>packetXY(n));
 let ptsNodes=[...route]; // node index at each point (null = join point)
 const cur=state.packetPos?[...state.packetPos]:null;
 const selfStep=from===to;
 if(selfStep){const [x,y]=pts[0];pts=[[x,y],[x+52,y-44],[x,y-58],[x-52,y-44],[x,y]];ptsNodes=[from,null,null,null,to]}
 else if(cur&&Math.hypot(cur[0]-pts[0][0],cur[1]-pts[0][1])>2){
   // Join smoothly from current position to this step's start.
   // Sequence view: travel down the lifeline first, then across the arrow.
   if(state.view==='sequence'){pts=[cur,[cur[0],pts[0][1]],...pts];ptsNodes=[state.packetNode,null,...ptsNodes]}
   else{pts=[cur,...pts];ptsNodes=[state.packetNode,...ptsNodes]}
 }
 const routeEdges=new Set();for(let i=0;i<route.length-1;i++)routeEdges.add(pairKey(route[i],route[i+1]));
 $$('#stageSvg .edge').forEach(e=>e.classList.toggle('route',routeEdges.has(e.dataset.pair)));
 const pace=PACE[+$('#speedSel').value]||PACE[6500];
 const nodeNames0=lessonNodes(l).map(n=>n[0]);
 if(!packetMotionOn()){state.animMs=0;drawPacket(pts[pts.length-1]);state.packetNode=to;$('#packet').dataset.dir='✔';
  const svg0=$('#stageSvg'),NS0='http://www.w3.org/2000/svg';let tr0=svg0.querySelector('#packetTrail');
  if(!tr0){tr0=document.createElementNS(NS0,'path');tr0.id='packetTrail';tr0.setAttribute('class','packet-trail');svg0.appendChild(tr0)}
  tr0.setAttribute('d','M '+pts.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L '));
  showHop(to,true);setTravelLabel('✔ Arrived at '+nodeNames0[to]+' (motion off — dotted trail shows the path)');return}
 // Segments: travel time scales with distance (slow, readable), dwell at hops.
 const segs=[];let duration=0;
 for(let i=0;i<pts.length-1;i++){
   const len=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);
   if(len<1)continue;
   const travel=Math.max(1500,Math.min(pace.travel*1.7,pace.travel*(0.6+len/380)));
   const isLast=i===pts.length-2;
   const dwell=isLast?0:pace.dwell;
   segs.push({a:pts[i],b:pts[i+1],len,travel,dwell,start:duration,
     nodeFrom:ptsNodes[i]??null,nodeAfter:selfStep?null:(ptsNodes[i+1]??null),
     edge:(ptsNodes[i]!=null&&ptsNodes[i+1]!=null&&ptsNodes[i]!==ptsNodes[i+1])?pairKey(ptsNodes[i],ptsNodes[i+1]):null});
   duration+=travel+dwell;
 }
 if(!segs.length){state.animMs=0;drawPacket(pts[pts.length-1]);state.packetNode=to;return}
 state.animMs=duration;state.packetNode=null;
 const nodeNames=lessonNodes(l).map(n=>n[0]);
 const netStep=isPacketLesson(l);
 setTravelLabel((netStep?'📦 Packet travelling: ':'● Moving: ')+route.map(n=>nodeNames[n]).join(' → '));
 // Trail + direction arrow inside the SVG, above the lines.
 const svg=$('#stageSvg');const NS='http://www.w3.org/2000/svg';
 let trail=svg.querySelector('#packetTrail'),arrow=svg.querySelector('#packetArrow');
 if(!trail){trail=document.createElementNS(NS,'path');trail.id='packetTrail';trail.setAttribute('class','packet-trail');svg.appendChild(trail)}
 if(!arrow){arrow=document.createElementNS(NS,'polygon');arrow.id='packetArrow';arrow.setAttribute('class','packet-arrow');svg.appendChild(arrow)}
 const dirs=['▶','↘','▼','↙','◀','↖','▲','↗'];
 const t0=performance.now();let lastHop=-1,lastSeg=-1;
 const frame=now=>{
  const elapsed=Math.min(now-t0,duration);
  let seg=segs[segs.length-1],local=seg.travel;
  for(const sg of segs){if(elapsed<=sg.start+sg.travel+sg.dwell){seg=sg;local=elapsed-sg.start;break}}
  const inDwell=local>seg.travel;
  const raw=inDwell?1:Math.max(0,Math.min(1,local/seg.travel));
  const eased=raw*raw*(3-2*raw); // smoothstep: gentle start/stop, no jumps
  const pos=[seg.a[0]+(seg.b[0]-seg.a[0])*eased,seg.a[1]+(seg.b[1]-seg.a[1])*eased];
  drawPacket(pos);
  // direction: arrowhead ahead of packet + chevron in the label
  const ang=Math.atan2(seg.b[1]-seg.a[1],seg.b[0]-seg.a[0]);
  const ahead=inDwell?0:66;
  const ax=pos[0]+Math.cos(ang)*ahead,ay=pos[1]+Math.sin(ang)*ahead;
  const px=Math.cos(ang+Math.PI/2)*14,py=Math.sin(ang+Math.PI/2)*14;
  arrow.setAttribute('points',`${ax+Math.cos(ang)*22},${ay+Math.sin(ang)*22} ${ax+px},${ay+py} ${ax-px},${ay-py}`);
  arrow.style.opacity=inDwell?0:1;
  $('#packet').dataset.dir=inDwell?'⏸':dirs[Math.round(((ang*180/Math.PI)+360)%360/45)%8];
  // trail: every point already travelled this step
  const done=segs.filter(sg=>sg.start<seg.start).map(sg=>sg.a);
  trail.setAttribute('d','M '+[...done,seg.a,pos].map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L '));
  $$('#stageSvg .edge').forEach(e=>e.classList.toggle('active',!!seg.edge&&e.dataset.pair===seg.edge&&!inDwell));
  const segIdx=segs.indexOf(seg);
  if(segIdx!==lastSeg){lastSeg=segIdx;
   const aName=seg.nodeFrom!=null?nodeNames[seg.nodeFrom]:null,bName=seg.nodeAfter!=null?nodeNames[seg.nodeAfter]:null;
   if(aName&&bName)setTravelLabel((netStep?'📦 Packet travelling: ':'● Moving: ')+aName+' → '+bName);
   else if(bName)setTravelLabel((netStep?'📦 Packet travelling → ':'● Moving → ')+bName)}
  if(inDwell&&seg.nodeAfter!=null&&seg.nodeAfter!==lastHop){lastHop=seg.nodeAfter;showHop(seg.nodeAfter);
   setTravelLabel('⏸ Paused at '+nodeNames[seg.nodeAfter]+' — read what happens here')}
  if(elapsed<duration)state.packetRaf=requestAnimationFrame(frame);
  else{state.packetNode=to;drawPacket(pts[pts.length-1]);$('#packet').dataset.dir='✔';arrow.style.opacity=0;showHop(to,true);setTravelLabel('✔ Arrived at '+nodeNames[to]+' — pausing so you can read')}
 };
 state.packetRaf=requestAnimationFrame(frame);
}
function setStep(i){const l=LESSONS[state.lesson];if(!l.steps||!l.steps.length){state.step=-1;$('#stepCount').textContent='';return}state.step=Math.max(-1,Math.min(l.steps.length-1,i));$('#prevStepBtn').disabled=state.step<0;$('#nextStepBtn').disabled=state.step>=l.steps.length-1;syncPlayControls();$$('#stepDots button').forEach((b,j)=>b.setAttribute('aria-current',j===state.step?'step':'false'));
 if(l.id===1&&state.view==='network'){const sub=$('#stageSvg .node[data-node="0"] .sub tspan');if(sub)sub.textContent=state.step>=4?'192.168.1.42/24':'initially unassigned';}
 $$('#stepList li').forEach((li,j)=>li.classList.toggle('on',j===state.step));
 $$('#stepDots button').forEach((b,j)=>b.classList.toggle('on',j===state.step));
 $$('#flowBody tr').forEach((r,j)=>r.classList.toggle('on',j===state.step));
 $('#flowProgress').style.width=((state.step+1)/l.steps.length*100)+'%';
 $$('#stageSvg .node,#stageSvg .seq-actor').forEach(n=>n.classList.remove('active'));$$('#stageSvg .edge').forEach(e=>e.classList.remove('active','route'));$$('#stageSvg .seq-msg').forEach(e=>e.classList.remove('active'));
 if(state.step<0){renderPacketInspector(l,-1);$('#stepCount').textContent=`Step 0 / ${l.steps.length}`;const net=isPacketLesson(l);$('#stepDetail').innerHTML='<h3>Ready when you are</h3><p>'+(net?'Press play. It moves slowly and pauses at every hop so you can read what happens there.':'Press play. It moves slowly, one step at a time, so you can read each explanation.')+'</p>';state.packetNode=null;state.packetPos=packetXY(l.steps[0].from,0);drawPacket(state.packetPos);$('#packet').style.opacity=.9;$('#packet').textContent=isPacketLesson(l)?'📦 PACKET':'● READY';setTravelLabel('');return}
 const s=l.steps[state.step];
 $('#stepCount').textContent=`Step ${state.step+1} / ${l.steps.length}`;
 const _nodes=lessonNodes(l);const _from=_nodes[s.from]?_nodes[s.from][0]:'',_to=_nodes[s.to]?_nodes[s.to][0]:'';$('#stepDetail').innerHTML=`<h3>${state.step+1}. ${s.label}</h3><p>${s.detail}</p><p class="muted">👀 What to notice: ${_from&&_to&&_from!==_to?`the marker travelled from <strong>${_from}</strong> to <strong>${_to}</strong> — what changed, and what stayed the same?`:`the action happens at <strong>${_from||'this step'}</strong> — what is being checked or decided here?`} Say it in your own words before pressing STEP again.</p><p class="hop-line" id="hopLine" hidden></p>`;
 $$('#stageSvg .node,#stageSvg .seq-actor').forEach(n=>{if(+n.dataset.node===s.from||+n.dataset.node===s.to)n.classList.add('active')});
 $$('#stageSvg .seq-msg').forEach(e=>{if(+e.dataset.seq===state.step)e.classList.add('active')});
 const row=$(`#flowBody tr[data-step="${state.step}"]`);if(row){const box=row.closest('.flow-scroll');if(box.scrollHeight>box.clientHeight)box.scrollTo({top:row.offsetTop-box.clientHeight/2+40,behavior:scrollBehavior()})}
 const isNetStep=isPacketLesson(l);$('#packet').textContent=isNetStep?'📦 PACKET '+(state.step+1)+'/'+l.steps.length:'● STEP '+(state.step+1)+'/'+l.steps.length;$('#packet').classList.toggle('step-marker',!isNetStep);movePacket(s.from,s.to);renderPacketInspector(l,state.step);
}
function stopPlay(){state.playing=false;clearTimeout(state.timer);cancelAnimationFrame(state.packetRaf);syncPlayControls()}
function play(){const l=LESSONS[state.lesson];if(!l.steps||!l.steps.length)return;if(state.playing){stopPlay();return}
 hideToast();
 const replay=state.step>=l.steps.length-1,resume=state.step>=0&&!replay;
 if(replay){state.animToastShown=false;setStep(-1)}
 state.playing=true;syncPlayControls();
 const tick=()=>{if(!state.playing)return;if(state.step>=l.steps.length-1){state.playing=false;syncPlayControls();if(!state.animToastShown){state.animToastShown=true;toast('Animation complete — try the lab below 🧪')}return}setStep(state.step+1);const pace=PACE[+$('#speedSel').value]||PACE[6500];state.timer=setTimeout(tick,(state.animMs||pace.travel)+pace.read)};
 if(resume){const pace=PACE[+$('#speedSel').value]||PACE[6500];state.timer=setTimeout(tick,Math.min(900,pace.read))}else tick()}
const TERM_OUTPUT={
 'help':'Available: help, clear, and the lab commands for this lesson. Goal commands are checked in order.',
 'ping gateway':'Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64\nGateway reachable ✓',
 'ping 8.8.8.8':'Reply from 8.8.8.8: bytes=32 time=14ms TTL=117\nICMP Echo Reply received from this destination; other services may differ.',
 'ping 1.1.1.1':'Reply from 1.1.1.1: bytes=32 time=12ms TTL=58\nICMP Echo Reply received from this destination; other services may differ.',
 'ping example.com':'Pinging example.com [93.184.215.14]\nReply: time=18ms — Name resolved and this destination replied to ICMP Echo.',
 'tracert':'1  192.168.1.1   1ms\n2  10.24.0.1     8ms\n3  isp-core      14ms\n4  destination   19ms\nTrace reached the example destination; other traffic may follow different paths.',
 'traceroute':'1 gateway 1ms\n2 isp 9ms\n3 backbone 15ms\n4 destination 19ms ✓',
 'ipconfig':'IPv4 Address. . . : 192.168.1.42\nSubnet Mask . . . : 255.255.255.0\nDefault Gateway . : 192.168.1.1',
 'ipconfig /all':'DHCP Enabled. . . : Yes\nIPv4. . . . . . . : 192.168.1.42\nDNS Servers . . . : 192.168.1.1, 1.1.1.1\nLease Obtained. . : today',
 'nslookup example.com':'Server: 192.168.1.1\nName: example.com\nAddress: 93.184.215.14\nDNS resolution OK ✓',
 'netstat':'TCP  0.0.0.0:22    LISTENING\nTCP  0.0.0.0:443   LISTENING\nTCP  192.168.1.42:51514  ESTABLISHED',
 'test-netconnection':'ComputerName: server01\nRemotePort: 443\nTcpTestSucceeded: True ✓',
 'ip addr':'2: eth0: inet 192.168.1.42/24 brd 192.168.1.255 scope global',
 'ip route':'default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0 proto kernel',
 'arp':'192.168.1.1  ether  aa:bb:cc:dd:ee:ff  C eth0',
 'whoami':'learner\\learner.user  (or: learner on Linux)',
 'net user':'User accounts: Administrator, learner, Guest(disabled)',
 'eventlog':'Recent: 4624 logon success · 4625 failed logon ×2 · 4740 lockout none',
 'get-eventlog':'4624 logon success · 7036 service started · no critical errors',
 'ufw status':'Status: active\n22/tcp ALLOW · 443/tcp ALLOW · default deny incoming',
 'ss':'LISTEN 0 4096 0.0.0.0:22\nLISTEN 0 511 0.0.0.0:443',
 'journalctl':'-- Boot --\nsshd: Accepted publickey for learner\napp.service: Started successfully\nOnly the illustrated events are shown; check the actual selected time range and logs.',
 'curl':'HTTP/2 200\nserver: nginx\nstrict-transport-security: max-age=31536000\nTLS handshake OK ✓',
 'openssl':'Protocol: TLSv1.3\nCipher: TLS_AES_256_GCM_SHA384\nVerify return code: 0 (ok) ✓',
 'get-hotfix':'KB5034441  Security Update  installed\nKB5034123  Security Update  installed\nListed CBS/QFE updates only; not proof of complete patch compliance.',
 'get-mpcomputerstatus':'AntivirusEnabled: True\nRealTimeProtectionEnabled: True\nSignatureAge: 0 days ✓',
 'dsregcmd':'AzureAdJoined: YES\nDomainJoined: YES\nDeviceId present · WorkplaceJoined: NO\nHybrid join indicated; this is not a compliance or health verdict.',
 'pwd':'/home/learner',
 'ls':'Documents  Downloads  projects  notes.txt',
 'ls -l':'drwxr-x--- 2 learner learner 4096 projects\n-rw-r----- 1 learner learner  512 notes.txt',
 'cat /etc/os-release':'PRETTY_NAME="Ubuntu 24.04 LTS"\nID=ubuntu\nVERSION_ID="24.04"',
 'id':'uid=1000(learner) gid=1000(learner) groups=1000(learner),27(sudo)',
 'systemctl status':'● app.service - Academy App\n   Active: active (running)\n   Main PID: 1234',
 'df -h':'Filesystem  Size  Used Avail Use%\n/dev/sda1    80G   42G   35G  55%',
 'free -h':'Mem: 16Gi total · 6.2Gi used · 8.1Gi available',
 'top':'top - load average: 0.42, 0.38, 0.31\nCPU: 12% used · Sample memory statistics; assess pressure over time.',
 'last':'learner  pts/0  today  still logged in\nlearner  pts/0  yesterday  (02:14)',
 'get-aduser':'Name: Lab User\nEnabled: True\nMemberOf: IT-Admins, VPN-Users',
 'gpresult':'Applied GPOs: Default Domain Policy, Security Baseline, Drive Maps\nSample applied GPOs; verify policy results and relevant event logs separately.',
 'get-service':'Status  Name\nRunning Spooler\nRunning WinDefend\nStopped Fax',
 'get-process':'CPU  ProcessName\n 42  Code\n 18  chrome\n  6  System',
 'get-windowsfeature':'[X] AD-Domain-Services\n[X] DNS\n[X] DHCP\n[ ] Fax',
 'hostname':'academy-lab-01',
 'arp -a':'192.168.1.1  aa-bb-cc-dd-ee-ff  dynamic',
 'ipconfig /release':'IP address released. Adapter now 0.0.0.0',
 'ipconfig /renew':'IPv4 192.168.1.42 lease renewed or acquired; the exchange depends on lease state.',
 'git status':'On branch main\nnothing to commit, working tree clean ✓',
 'ping 192.168.1.1':'Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nGateway reachable ✓',
 'get-winevent -logname security -maxevents 5':'TimeCreated  Id  Message\nToday        4624  An account was successfully logged on.\nToday        4625  An account failed to log on (×2, then success).',
 'dsregcmd /status':'AzureAdJoined: YES\nDomainJoined: YES\nDeviceId present · WorkplaceJoined: NO\nHybrid join indicated; this is not a compliance or health verdict.',
 'openssl s_client -connect app.example.test:443 -servername app.example.test':'Protocol: TLSv1.3\nCipher: TLS_AES_256_GCM_SHA384\nVerify return code: 0 (ok) ✓ (simulated lab certificate)',
 'traceroute 1.1.1.1':'1 gateway 1ms\n2 isp 9ms\n3 backbone 15ms\n4 1.1.1.1 19ms ✓',
 'ip neigh':'192.168.1.1 dev eth0 lladdr aa:bb:cc:dd:ee:ff REACHABLE',
 'ps aux --sort=-%cpu':'USER  PID %CPU %MEM STAT COMMAND\nlearner 1234  2.1  1.0 S    app\nSample process utilization; one sample cannot establish CPU health.',
 'get-hotfix':'KB5034441  Security Update  installed\nListed CBS/QFE updates only; not proof of complete patch compliance.',
 'get-windowsfeature | where-object installed':'[X] AD-Domain-Services\n[X] DNS\n[X] DHCP\n[ ] Fax',
 'test-netconnection server01 -port 443':'ComputerName: server01\nRemotePort: 443\nTcpTestSucceeded: True ✓',
 'curl -i https://example.com':'HTTP/2 200\nserver: nginx\nTLS handshake OK ✓',
 'ss -tuln':'LISTEN 0 4096 0.0.0.0:22\nLISTEN 0 511 0.0.0.0:443',
 'gpresult /r':'Applied GPOs: Default Domain Policy, Security Baseline, Drive Maps\nSample applied GPOs; verify policy results and relevant event logs separately.'
};

/* Teach commands before the lab: plain-English purpose for every goal command */
const CMD_TEACH={
 'ping gateway':'Tests if your router/gateway answers — a reply shows this ICMP exchange worked; a missing reply is not conclusive.',
 'ping 8.8.8.8':'Tests ICMP reachability to one external IP, without DNS. It does not establish general Internet or application access.',
 'ping 1.1.1.1':'Tests ICMP to one external IP without using DNS; compare with a real name-resolution test.',
 'ping example.com':'Tests DNS + connectivity together: name must resolve, then replies must return.',
 'tracert':'Windows: sends probes with increasing TTL; some routers do not answer. Missing hops do not necessarily indicate faults.',
 'traceroute':'Linux/macOS: uses probes with increasing TTL or hop limit. Responses can be filtered or rate-limited; paths can vary.',
 'ipconfig':'Shows your IPv4 address, subnet mask and default gateway (Windows).',
 'ipconfig /all':'Full Windows network detail: DHCP, DNS servers, MAC address, lease times.',
 'ipconfig /release':'Releases DHCP configuration on selected or all eligible adapters; may disrupt connectivity. Use only in an authorized lab.',
 'ipconfig /renew':'Renews or acquires DHCP configuration. A normal renewal can use DHCPREQUEST/DHCPACK rather than the full initial DORA exchange.',
 'nslookup example.com':'Asks DNS directly what IP a name resolves to, and which server answered.',
 'netstat':'Lists local sockets and connections; reachability also depends on bind address, routing and firewall policy.',
 'test-netconnection':'PowerShell test: can this PC open a TCP connection to a host/port?',
 'ip addr':'Shows Linux interfaces and IP addresses (modern replacement for ifconfig).',
 'ip route':'Shows the Linux routing table — default gateway and local routes.',
 'arp':'Shows cached on-link IPv4-to-link-layer address mappings.',
 'arp -a':'Windows view of on-link IPv4-to-MAC cache entries.',
 'whoami':'Prints the account you are currently logged in as.',
 'net user':'Lists local Windows user accounts.',
 'eventlog':'Reviews recent Windows security events: logons, failures, lockouts.',
 'get-eventlog':'PowerShell: reads Windows event logs for errors and logon activity.',
 'ufw status':'Shows Linux firewall (UFW) state and allowed ports.',
 'ss':'Lists Linux listening sockets and connections (modern netstat).',
 'journalctl':'Reads systemd journal logs — service starts, errors, logins.',
 'curl':'Fetches a URL from terminal: status code, headers, TLS result.',
 'openssl':'Inspects TLS negotiation and certificate information. SNI (-servername) is not hostname verification; specify -verify_hostname and -verify_return_error as appropriate.',
 'get-hotfix':'Lists CBS/QFE updates reported by Windows; compare with servicing and management reports for complete patch assessment.',
 'get-mpcomputerstatus':'Shows Defender antivirus/real-time protection status.',
 'dsregcmd':'Shows device registration and join state; compliance and sign-in health require separate checks.',
 'pwd':'Prints your current folder path (Linux).',
 'ls':'Lists files in the current folder.',
 'ls -l':'Long listing: permissions, owner, size, dates.',
 'cat /etc/os-release':'Shows Linux distribution and version.',
 'id':'Shows your user ID, group ID and group memberships (incl. sudo).',
 'systemctl status':'Shows whether a systemd service is running, failed, or stopped.',
 'df -h':'Disk free space per filesystem, human-readable sizes.',
 'free -h':'Memory (RAM) total, used and available.',
 'top':'Live CPU/memory/process view — finds what is eating resources.',
 'last':'Shows recent logins and session history.',
 'get-aduser':'PowerShell/AD: looks up a domain user account and group memberships.',
 'gpresult':'Shows which Group Policies applied to this PC/user and any errors.',
 'get-service':'Lists Windows services and whether each is running.',
 'get-process':'Lists running Windows processes with CPU use.',
 'get-windowsfeature':'Shows installed Windows Server roles/features (AD, DNS, DHCP…).',
 'hostname':'Prints this machine\u2019s name.',
 'git status':'Shows Git working-tree state: branch, changed files, clean or not.'
};
function renderCmdGuide(l){
 const teach=l.lab.teach||[];
 $('#cmdGuide').innerHTML=l.lab.goal.map((c,i)=>`<li><button class="cmd-chip" data-cmd="${xml(c)}"><code>${xml(c)}</code></button><span>${xml(teach[i]||CMD_TEACH[c.toLowerCase()]||'Run this step of the lab and read the output carefully.')}</span></li>`).join('');
 $$('#cmdGuide .cmd-chip').forEach(b=>b.onclick=()=>{$('#termInput').focus();toast('Type it yourself to learn it: '+b.dataset.cmd)});
}
function termPrint(text){const out=$('#termOut');out.textContent+=text+'\n';out.scrollTop=out.scrollHeight}
function resetLab(force){const l=LESSONS[state.lesson];state.labIndex=force?0:(state.labDone.has(l.id)?l.lab.goal.length:0);state.labHint=0;$('#labResetBtn').textContent=state.labDone.has(l.id)?'Practise again':'Reset lab';
 $('#termTitle').textContent=l.lab.title;$('#termPrompt').textContent=l.lab.title==='powershell'?'PS>':l.lab.title==='sql'?'sql>':l.lab.title==='cisco'?'Switch>':l.lab.title==='terraform'?'terraform>':'$';
 $('#termOut').textContent=`Sysadmin Academy lab — safe simulation, nothing runs on your machine.\nGoal: run the ${l.lab.goal.length} command${l.lab.goal.length>1?'s':''} from “Commands you'll use” above, in order.\nPrompt ($ or PS>) = type here, press Enter. Spelling matters; output is simulated. Type "help" anytime.\n`;
 $('#labStatus').textContent=state.labDone.has(l.id)?'Lab complete ✓ +30 XP (star kept if you practise again)':''}
const normCmd=AcademyQuality.normalizeCommand;
function cmdMatches(typed,goal){const t=normCmd(typed),g=normCmd(goal);if(t===g)return true;
 if(g.startsWith('ping -c 4 ')&&t==='ping '+g.slice(10))return true;
 if(g==='ls -l'&&(t==='ls -la'||t==='ls -al'))return true;
 if((g==='ip neigh'||g==='arp -a')&&(t==='ip neighbor'||t==='ip neigh show'||t==='arp -a'||t==='ip neigh'))return true;
 return false}
function runCommand(raw){const l=LESSONS[state.lesson];const cmd=normCmd(raw);if(!cmd)return;
 termPrint(($('#termPrompt').textContent)+' '+raw.trim());
 if(cmd==='clear'){$('#termOut').textContent='';return}
 const goal=l.lab.goal[state.labIndex];
 const isGoal=goal&&cmdMatches(cmd,goal);
 const known=(isGoal&&(l.lab.outputs?.[state.labIndex]||l.lab.output))||AcademyQuality.commandOutput(TERM_OUTPUT,raw,isGoal?goal:null);
 termPrint(known||`'${cmd}' is not part of this lab. Try: help — or the hint button.`);
 if(isGoal&&known){state.labIndex++;state.labHint=0;termPrint(`✓ Step ${state.labIndex}/${l.lab.goal.length} done`);
  if(state.labIndex>=l.lab.goal.length){if(!state.labDone.has(l.id)){state.labDone.add(l.id);save();toast('Lab complete 🧪 +30 XP')}else toast('Practise complete ✓ star kept');syncComplete(l.id);renderProgress();renderList();$('#labStatus').textContent='Lab complete ✓ +30 XP';$('#labResetBtn').textContent='Practise again'}}
}
function openLesson(id){stopPlay();state.view='network';state.animToastShown=false;hideToast();const _ex=$('#dev-explain');if(_ex&&state.lesson!==id)_ex.hidden=true;state.lesson=id;const l=LESSONS[id];save();
 $('#heroEyebrow').textContent=`${trackOf(l).name.replace(/^\S+\s/,'').toUpperCase()} · ITEM ${LEARNING_ORDER.indexOf(id)+1}/${LESSONS.length}`;
 $('#lessonTitle').textContent=l.title;$('#lessonSummary').textContent=l.summary;
 $('#lessonMins').textContent='⏱ '+l.mins+' min';$('#lessonLevel').textContent=({Beginner:'🌱 Beginner',Intermediate:'🌿 Intermediate',Advanced:'🌳 Advanced'}[l.level]||'📈 '+l.level);$('#lessonLevel').title='Difficulty: '+l.level+'. Read the difficulty card in “Read this first” below.';
 $('#bookmarkBtn').textContent=state.bookmarks.has(id)?'★ Bookmarked':'☆ Bookmark';$('#bookmarkBtn').setAttribute('aria-pressed',state.bookmarks.has(id));
 const gated=!state.done.has(id)&&!state.quizDone.has(id)&&!state.labDone.has(id);$('#completeBtn').textContent=state.done.has(id)?'✓ Completed':gated?'Mark reviewed (quiz or lab first)':'Mark reviewed';$('#completeBtn').setAttribute('aria-pressed',state.done.has(id));
 $('#concepts').innerHTML=l.concepts.map(c=>`<li>${xml(c)}</li>`).join('');
 $('#onJob').textContent=l.onJob;$('#mistake').textContent=l.mistake;
 $('#labPrompt').textContent=l.lab.prompt;renderCmdGuide(l);
 $('#quizQ').textContent=l.quiz.q;$('#quizFeedback').textContent=state.quizDone.has(id)?(reviewDue(id)?'Review due — answer again to check you still remember it.':'Already answered correctly ✓'):'';
 $('#quizOpts').innerHTML=l.quiz.opts.map((o,i)=>`<button data-i="${i}" aria-pressed="false">${String.fromCharCode(65+i)}. ${xml(o)}</button>`).join('');
 $$('#quizOpts button').forEach(b=>b.onclick=()=>answerQuiz(+b.dataset.i,b));
 const isNet=isPacketLesson(l);
 const _ba=$('#beforeAnimation');if(_ba){const _nodes=lessonNodes(l).map(n=>n[0]);
  const _lvl=l.level==='Advanced'?'Precise words: name the mechanism, the evidence, and how you would verify it.'
   :l.level==='Intermediate'?'Watch how each step creates the evidence the next step needs.'
   :'Straightforward words: just follow who does what, in order. Follow the illustrated steps; the diagram may simplify real operations.';
  const _sim=(()=>{const s=(l.title+' '+_nodes.join(' ')).toLowerCase();
   const M=[[/dns|name resolution/,'Like your phone contacts: you tap a name, the phone finds the number, then calls the number — you never dial from memory.'],
   [/dhcp/,'Like a hotel front desk: you arrive with no room, ask, get offered a room, accept it, and the desk confirms it is yours for a set time.'],
   [/subnet|ip address|vlan/,'Like streets in a town: the street name says which neighbourhood, the house number says which home. A gateway is the road out of the neighbourhood.'],
   [/firewall|conditional access|mfa|identity|password/,'Like a building door with a guard: show ID, prove it is really you, and only the doors your job needs will open.'],
   [/backup|restore|snapshot/,'Like photocopying important papers and storing the copy in another building — a copy in the same drawer does not help in a fire.'],
   [/ticket|triage|incident|troubleshoot/,'Like a doctor: ask what changed, check the obvious first, prove the cause with tests, treat, then confirm the patient feels better.'],
   [/linux|shell|bash|powershell|script/,'Like a workshop: you give short, exact instructions, the tools do one job each, and the result of one tool can feed the next.'],
   [/switch|router|gateway|packet|tcp|udp/,'Like a parcel journey: each stop reads the address and hands it to the next stop. This example follows a chosen route; real routes and return paths can differ.'],
   [/certificate|tls|https|encryption/,'Like a sealed, signed letter: anyone can see the envelope travelled, but only the real recipient can open it, and tampering shows.'],
   [/group policy|intune|policy|compliance/,'Like a school rule book applied to every classroom at once: change the rule once, every room follows it, and you can check who has not yet.']];
   const hit=M.find(m=>m[0].test(s));return hit?hit[1]:
    'Like a relay team for “'+l.title+'”: '+(_nodes.length?_nodes.join(' hands over to '):'each step hands over to the next')+' — every handover must happen in order, and you can check each one.'})();
  _ba.innerHTML='<details class="lesson-extra"><summary>Before you press play — optional context</summary>'
   +'<p><b>Full concept brief:</b> '+xml(l.summary)+' '+(l.concepts||[]).map(c=>xml(c)).join(' ')+'</p>'
   +'<p><b>Real-life similarity:</b> '+xml(_sim)+'</p>'
   +'<p><b>What this animation shows:</b> the exact order below, one step at a time, with a pause to read at every step.</p>'
   +(_nodes.length?'<p><b>The parts, in order:</b> '+_nodes.map((n,i)=>(i+1)+'. '+xml(n)).join(' → ')+'</p>':'')
   +'<p><b>What will happen:</b> '+(l.steps||[]).map((s,i)=>(i+1)+') '+xml(s.label)).join(' · ')+'</p>'
   +'<p><b>Watch for:</b> '+xml((l.concepts&&l.concepts[0])||l.mistake||'each pause explains one hop.')+' '+_lvl+'</p>'
   +'<p>Then press <b>▶ PLAY</b>. It moves slowly and pauses at every step so you can read. Use <b>STEP</b> to move one step at a time.</p></details>'}
 $('#viewNetworkBtn').textContent=isNet?'▦ Network':'▦ Diagram';$('#overviewCard')?.setAttribute('aria-label',isNet?'Protocol overview':'Lesson overview');
 $('#stageCaption').textContent=isNet?'Press play and follow the packet — slowly, pausing at every hop.':'Press play and follow each step — slowly, pausing to read.';
 $('#flowTitle').textContent=isNet?'Packet flow':'Step flow';const fn=$('#flowNote');if(fn)fn.textContent=isNet?'Illustrative teaching sequence, not real captured timestamps. A row may represent multiple real messages, except where individual packet fields are shown.':'Steps in order for this topic — no packets here. Each row is one action or decision, explained in the step list below.';
 $('#overviewEyebrow').textContent=isNet?'PROTOCOL OVERVIEW':'LESSON OVERVIEW';
 $('#packet').classList.toggle('concept',!isNet);
 state.packetNode=null;state.packetPos=null;cancelAnimationFrame(state.packetRaf);if(l.steps&&l.steps.length){renderStage(l);renderPacketInspector(l,-1);setStep(-1)}else{state.step=-1;$('#stepCount').textContent='';$('#stepDots').innerHTML='';$('#stepList').innerHTML='';$('#flowBody').innerHTML='';$('#flowProgress').style.width='0%';$('#packet').style.opacity=0;$('#stepDetail').innerHTML='<h3>Concept lesson</h3><p>Read the key ideas, then do the lab and quick check below.</p>';renderPacketInspector(l,-1)}resetLab();renderList();renderProgress();
 $('#prevLessonBtn').disabled=true;$('#nextLessonBtn').disabled=true;
 document.title=l.title+' · Sysadmin Academy';
}
function answerQuiz(i,btn){const l=LESSONS[state.lesson];const right=i===l.quiz.a;
 if(state.quizDone.has(l.id)&&!reviewDue(l.id)&&!(window.__quizRetry&&window.__quizRetry.has(l.id)))return;
 window.__quizAttempts=window.__quizAttempts||{};window.__quizAttempts[l.id]=(window.__quizAttempts[l.id]||0)+1;
 $$('#quizOpts button').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('right',right&&j===i);b.classList.toggle('wrong',!right&&j===i)});
 if(right){if(window.__quizRetry)window.__quizRetry.delete(l.id);if(window.__quizAttempts)delete window.__quizAttempts[l.id];$('#quizFeedback').textContent='✅ Correct! '+l.quiz.why;scheduleReview(l.id,true);
  if(!state.quizDone.has(l.id)){state.quizDone.add(l.id);save();toast('Quiz correct ✅ +20 XP')}syncComplete(l.id);renderProgress();renderList();openLessonRefreshButtons(l)}
 else{window.__quizRetry=window.__quizRetry||new Set();window.__quizRetry.add(l.id);$('#quizFeedback').textContent=(window.__quizAttempts[l.id]>=3?'❌ Three tries used. Re-read the key ideas above, then try again — guessing earns no XP.':'❌ Not quite. Re-read the key ideas above and try again — this question was added to your review queue.');scheduleReview(l.id,false)}}
function openLessonRefreshButtons(l){const gated=!state.done.has(l.id)&&!state.quizDone.has(l.id)&&!state.labDone.has(l.id);$('#completeBtn').textContent=state.done.has(l.id)?(state.quizDone.has(l.id)&&state.labDone.has(l.id)?'✓ Mastered':'✓ Reviewed'):gated?'Mark reviewed (quiz or lab first)':'Mark reviewed';$('#completeBtn').setAttribute('aria-pressed',state.done.has(l.id))}
function completeLesson(){const id=state.lesson;if(state.done.has(id)){if(!confirm('Mark this lesson as not complete? Quiz/lab stars and XP stay earned.'))return;state.done.delete(id);toast('Marked not complete — stars and XP kept')}else if(!state.quizDone.has(id)&&!state.labDone.has(id)){toast('Do the quick check or the lab first — then this can be marked complete.');return}else{state.done.add(id);toast('Marked reviewed — complete both quiz and lab for mastery.')}save();openLessonRefreshButtons(LESSONS[id]);renderProgress();renderList()}
function openSidebar(){$('#sidebar').classList.add('open');$('#scrim').hidden=false;$('#menuBtn').setAttribute('aria-expanded','true');const c=$('#sidebarClose');if(c)c.focus()}
function closeSidebar(){$('#sidebar').classList.remove('open');$('#scrim').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false')}
function renderRoadmap(){const cur=lessonById(state.lesson);const ordered=[...COURSES].sort((a,b)=>a.term-b.term||a.code.localeCompare(b.code));$('#roadmapBody').innerHTML='<p class="muted">'+COURSES.length+' courses · '+COURSES.reduce((n,c)=>n+c.ids.length,0)+' items · 21 graded assessments + capstone checklist, in level order.</p>'+ordered.map(c=>`<details class="road-track" data-course="${c.code}" ${cur&&cur.course===c.code?'open':''}><summary>Level ${c.term} · ${c.code} · ${c.title} (${c.ids.filter(id=>state.done.has(id)).length}/${c.ids.length})</summary><div class="road-items"></div></details>`).join('');
 $$('#roadmapBody details').forEach(d=>{const fill=()=>{const c=COURSES.find(x=>x.code===d.dataset.course);d.querySelector('.road-items').innerHTML=c.ids.map(id=>{const l=lessonById(id);return `<button data-id="${l.id}" class="${state.done.has(l.id)?'done':''}">${state.done.has(l.id)?'✓ ':''}${itemKind(l)} · ${l.title}</button>`}).join('')};if(d.open)fill();d.addEventListener('toggle',()=>{if(d.open&&!d.querySelector('.road-items').children.length)fill()})})}

/* Packet inspector: accurate header sizes for networking lessons */
const PACKET_STACKS=[
 {match:/OSI|internet actually/i,proto:'Ethernet / IP / TCP / HTTP',rows:[['Ethernet II','14 B','Dst MAC = gateway · Src MAC = your NIC · EtherType 0x0800'],['IPv4','20 B min','Src 192.168.1.42 · Dst server · TTL 64 · Protocol 6'],['TCP','20 B min','Src 51514 · Dst 443 · Seq · ACK · Flags · Window'],['HTTP data','variable','Request line + headers (encrypted inside TLS for HTTPS)'],['FCS trailer','4 B','CRC checksum over the whole frame']],note:'Standard Ethernet MTU 1500 B = max IP packet. TCP MSS usually 1460 B (1500 − 20 IP − 20 TCP).'},
 {match:/\bARP\b|Ethernet|MAC address/i,proto:'ARP over Ethernet',rows:[['Ethernet II','14 B','Dst ff:ff:ff:ff:ff:ff broadcast · EtherType 0x0806'],['ARP request','28 B','Opcode 1 · Sender IP/MAC · Target IP · Target MAC 00:00…'],['ARP reply','28 B','Opcode 2 · unicast back with the real MAC']],note:'ARP only works inside one subnet/VLAN. Routers never forward ARP broadcasts.'},
 {match:/subnet|VLSM|IP addresses/i,proto:'IPv4 addressing',rows:[['Network bits','/24 = 24 bits','255.255.255.0 — identifies the subnet'],['Host bits','8 bits','254 usable hosts (.1–.254), .0 network, .255 broadcast'],['/26','62 usable','255.255.255.192 — 4 subnets per /24'],['/30','2 usable','255.255.255.252 — point-to-point router links']],note:'Try the subnet calculator below with your own IP and prefix.'},
 {match:/IPv6/i,proto:'IPv6 / ICMPv6 NDP',rows:[['IPv6 header','40 B fixed','Src/Dst 128-bit · Hop Limit · Next Header'],['ICMPv6 NDP','variable','NS type 135 · NA type 136 · RA type 134'],['Link-local','fe80::/10','IPv6-enabled interfaces normally have one; link-local is not routed'],['Multicast','ff02::/16','Replaces broadcast; solicited-node ff02::1:ff00:0/104']],note:'IPv6 does not require NAT for ordinary addressing and has no broadcast or base-header checksum. Do not block ICMPv6.'},
 {match:/DHCP/i,proto:'DHCP / UDP 67-68',rows:[['Ethernet','14 B','Dst broadcast ff:ff:ff:ff:ff:ff'],['IPv4','20 B','Src 0.0.0.0 · Dst 255.255.255.255'],['UDP','8 B','Src port 68 · Dst port 67'],['BOOTP/DHCP','236 B + options','xid · chaddr (client MAC) · options: mask, gateway, DNS, lease']],note:'DORA: Discover → Offer → Request → ACK. Relay adds giaddr so the server picks the right scope.'},
 {match:/DNS/i,proto:'DNS / UDP+TCP 53',rows:[['UDP header','8 B','Ephemeral src → dst 53 (TCP 53 for large/zone transfer)'],['DNS header','12 B','Transaction ID · flags (RD/RA) · question/answer counts'],['Question','variable','QNAME labels · QTYPE A/AAAA/MX · QCLASS IN'],['Answer','variable','Name · type · TTL · RDATA (the IP)']],note:'TTL is cache lifetime in seconds. Lower it before a planned change, not after.'},
 {match:/TCP flags|TCP vs UDP/i,proto:'TCP segment',rows:[['Src/Dst ports','4 B','51514 → 443'],['Sequence number','4 B','Byte number of first data byte; SYN/FIN consume one'],['ACK number','4 B','Next byte expected from peer'],['Flags + window','4 B','SYN ACK FIN RST PSH · receive window'],['Options','variable','MSS 1460 · window scale · SACK · timestamps']],note:'Minimum TCP header 20 B. UDP header is only 8 B: ports, length, checksum.'},
 {match:/HTTPS click|TLS/i,proto:'TLS 1.3 over TCP 443',rows:[['TCP','20 B','Handshake first: SYN, SYN-ACK, ACK'],['TLS record','5 B header','Content type · version · length'],['ClientHello','variable','Key share · SNI hostname · ALPN h2'],['Certificate','variable','Chain to trusted root CA · name · expiry'],['App data','encrypted','HTTP inside AEAD encryption (AES-GCM/ChaCha20)']],note:'Fresh TCP example: DNS → TCP → TLS → HTTP. TLS 1.3 usually adds one round trip; HTTP/3 and reused connections differ.'},
 {match:/NAT|Routing, NAT/i,proto:'NAT/PAT translation',rows:[['Inside local','192.168.1.42:51514','Private socket on your PC'],['Inside global','203.0.113.7:62001','Public socket after PAT rewrite'],['Outside','server:443','Unchanged destination'],['Table entry','protocol + tuples','Timeout clears idle mappings']],note:'This PAT example needs a matching translation or inbound mapping; firewall filtering is separate.'},
 {match:/Routing tables|OSPF|BGP/i,proto:'IP forwarding',rows:[['Dst IP lookup','longest prefix','/24 beats /16 beats default 0.0.0.0/0'],['TTL / Hop Limit','−1 per hop','0 → ICMP Time Exceeded'],['New Ethernet header','14 B','Src = router egress MAC · Dst = next-hop MAC'],['IP header','mostly unchanged','Src/dst IP stay end-to-end (except NAT)']],note:'MAC addresses change every hop. IP addresses generally remain unchanged except when translated or encapsulated.'},
 {match:/VLAN|802.1Q/i,proto:'802.1Q tagged frame',rows:[['Dst/Src MAC','12 B','Standard Ethernet addresses'],['802.1Q tag','4 B','TPID 0x8100 · priority 3 bits · VLAN ID 12 bits'],['EtherType','2 B','0x0800 IPv4 / 0x86DD IPv6'],['Payload + FCS','variable + 4 B','FCS recalculated after tag insertion']],note:'Access ports untagged, trunks tagged. Native VLAN must match both ends.'},
 {match:/Wi-Fi|802.11/i,proto:'802.11 Wi-Fi frame',rows:[['802.11 header','24–30 B','Receiver, transmitter, BSSID addresses'],['QoS/HT control','variable','WMM priority for voice/video'],['Encrypted payload','variable','WPA2 CCMP / WPA3 GCMP'],['FCS','4 B','Frame check sequence']],note:'Shared airtime uses contention and scheduling. 1/6/11 is a common 20 MHz plan in North America.'},
 {match:/VPN|IPsec|WireGuard/i,proto:'VPN encapsulation',rows:[['Outer IP','20–40 B','Public endpoint → public endpoint'],['UDP (WG/NAT-T)','8 B','WireGuard uses a configurable UDP port; IPsec NAT-T uses UDP 4500'],['Crypto header','variable','ESP SPI + sequence, or WireGuard type + key index'],['Inner packet','encrypted','Original private IP packet, hidden inside']],note:'Overhead depends on protocol and outer address family. Calculate effective MTU; MSS adjustment applies to TCP.'},
 {match:/Wireshark/i,proto:'Capture analysis',rows:[['Frame','on-wire bytes','What the NIC actually saw, with timestamp'],['IP','src/dst/TTL','Who talked to whom, which path length'],['TCP','flags/seq/ACK','SYN, RST, retransmission, zero window'],['Application','DNS/TLS/HTTP','The actual request and response']],note:'Filters: tcp.flags.reset==1 · tcp.analysis.retransmission · dns · ip.addr==x'}
];
function packetStackFor(l){return PACKET_STACKS.find(p=>p.match.test(l.title))||null}
function renderPacketInspector(l,step){
 const card=$('#packetCard');if(!card)return;
 if(l.id===13&&step>=0){const f=TCP_EXAMPLE[step];card.hidden=false;$('#packetProto').textContent='TCP · illustrative frame';$('#packetStack').innerHTML=`<div class="pkt-row"><b>Ethernet II</b><span>14 B</span><small>Local next-hop MAC, EtherType IPv4</small></div><div class="pkt-row"><b>IPv4</b><span>20 B</span><small>Source and destination IP; protocol 6; no options in this example</small></div><div class="pkt-row"><b>TCP</b><span>20 B</span><small>${f[2]}</small></div><div class="pkt-row"><b>Payload</b><span>${f[1]-54} B</span><small>Only data segments carry example application bytes.</small></div>`;$('#packetNote').textContent='* Example header + payload size ('+f[1]+' B), excluding FCS, Ethernet padding, preamble and options. This is not a live capture.';return}
 const p=(l.track==='networking'&&!l.conceptOnly&&!l.staticDiagram)?packetStackFor(l):null;if(!p){card.hidden=true;$('#packetStack').innerHTML='';$('#packetProto').textContent='';return}
 card.hidden=!p;if(!p)return;
 $('#packetProto').textContent=p.proto;
 $('#packetStack').innerHTML=p.rows.map((r,i)=>`<div class="pkt-row ${step>=0&&false?'on':''}"><b>${r[0]}</b><span>${r[1]}</span><small>${r[2]}</small></div>`).join('');
 $('#packetNote').textContent=p.note;
}
/* Subnet calculator */
function calcSubnet(){
 const out=$('#subnetOut'),r=AcademyQuality.subnet($('#subnetIp').value,$('#subnetPrefix').value);
 if(!r){out.textContent='Enter a valid IPv4 address and whole-number prefix 0–32. Example: 192.168.1.42 / 26';return}
 out.innerHTML=`<b>Network:</b> ${r.network}/${r.prefix} &nbsp; <b>Mask:</b> ${r.mask}<br><b>Broadcast:</b> ${r.broadcast||'Not applicable'} &nbsp; <b>Usable:</b> ${r.first} – ${r.last}<br><b>Addresses:</b> ${r.total.toLocaleString()} total · ${r.usable.toLocaleString()} usable${r.prefix===31?' (point-to-point only)':r.prefix===32?' (single host route)':''}`;
}


/* Guided rooms: tasks, hints, flags, points. Original content. */
const ROOMS=[
 {id:'net-detective',icon:'🕵️',name:'Network Detective',level:'Beginner',mins:10,flag:'ACADEMY{packet_path_master}',
  intro:'A user says "the internet is down". Trace this example topology and use evidence to find the fault.',
  tasks:[
   {q:'Type the path in this illustrated topology, in order, separated by > (example: A > B > C).',a:['client>switch>router>firewall>internet>server'],hint:'Six stops. Use the six devices in this illustrative topology; real network paths vary.',why:'Client > Switch > Router > Firewall > Internet > Server.'},
   {q:'Which device forwards packets between different networks?',a:['router','the router','default gateway','gateway'],hint:'It is also called the default gateway.',why:'Routers forward between networks; switches stay inside one LAN.'},
   {q:'DNS is broken but ping 8.8.8.8 works. Which port does DNS normally use?',a:['53','port 53','udp 53'],hint:'Two digits, UDP and TCP.',why:'DNS uses port 53 (UDP, TCP for large answers).'}]},
 {id:'linux-basics',icon:'🐧',name:'Linux Basics Room',level:'Beginner',mins:10,flag:'ACADEMY{shell_explorer}',
  intro:'You just SSHed into a fresh Linux server. Orient yourself like a sysadmin.',
  tasks:[
   {q:'Which command prints the folder you are currently in?',a:['pwd'],hint:'Three letters: print working directory.',why:'pwd shows your current path.'},
   {q:'Which folder holds system configuration files? (include the slash)',a:['/etc','etc'],hint:'Think: editable text configuration.',why:'/etc holds host configuration.'},
   {q:'chmod 640 — who can write to the file?',a:['owner','the owner','file owner'],hint:'6 = read+write, and it is the first digit.',why:'Owner rw, group r, others none.'}]},
 {id:'powershell-room',icon:'🪟',name:'PowerShell Room',level:'Beginner',mins:10,flag:'ACADEMY{object_pipeline_pro}',
  intro:'No packets here — PowerShell runs on the machine and passes objects through a pipeline.',
  tasks:[
   {q:'Which cmdlet lists Windows services?',a:['get-service','get service'],hint:'Verb-Noun: Get + the thing you want.',why:'Get-Service returns service objects.'},
   {q:'PowerShell pipelines pass what — text or objects?',a:['objects','object'],hint:'That is its superpower over old shells.',why:'Objects with properties you can filter and sort.'},
   {q:'Which switch previews changes in a PowerShell cmdlet that supports ShouldProcess? (include the dash)',a:['-whatif','whatif'],hint:'It asks: what if I ran this?',why:'-WhatIf previews changes safely.'}]},
 {id:'incident-room',icon:'🚨',name:'Incident Response Room',level:'Intermediate',mins:12,flag:'ACADEMY{calm_under_fire}',
  intro:'EDR just flagged malware on a finance PC. First hour, done properly.',
  tasks:[
   {q:'First move: reimage instantly, or isolate and preserve evidence?',a:['isolate','isolate and preserve evidence','contain','isolate and preserve'],hint:'Contain first — evidence tells you how they got in.',why:'Isolate the host, disable accounts, preserve evidence.'},
   {q:'What does MFA stand for?',a:['multi-factor authentication','multifactor authentication','multi factor authentication'],hint:'Something you know + something you have.',why:'Multi-factor authentication.'},
   {q:'The backup rule with 3 copies, 2 media, 1 offline is called…?',a:['3-2-1','321','3 2 1'],hint:'Three numbers, in that order.',why:'3-2-1 is a recovery design guideline, not a guarantee against ransomware.'}]}
];
let activeRoom=store.get('room','net-detective');
function roomProgress(r){return r.tasks.filter((_,i)=>state.roomDone.has(r.id+':'+i)).length}
function renderRooms(){
 const list=$('#roomList');if(!list)return;
 list.innerHTML=ROOMS.map(r=>{const done=roomProgress(r);return `<button class="room-chip ${r.id===activeRoom?'on':''}" data-room="${r.id}" aria-pressed="${r.id===activeRoom}">${r.icon} ${r.name}<small>${r.level} · ${r.mins} min · ${done}/${r.tasks.length} tasks${done===r.tasks.length?' · 🚩 flag captured':''}</small></button>`}).join('');
 $$('#roomList .room-chip').forEach(b=>b.onclick=()=>{activeRoom=b.dataset.room;store.set('room',activeRoom);renderRooms()});
 const r=ROOMS.find(x=>x.id===activeRoom)||ROOMS[0];const done=roomProgress(r);
 $('#roomBody').innerHTML=`<h3>${r.icon} ${r.name}</h3><p>${r.intro}</p>
  <div class="bar" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${r.tasks.length}" aria-label="Room tasks complete"><i style="width:${done/r.tasks.length*100}%"></i></div>
  <p class="room-meta">${done}/${r.tasks.length} tasks · ${done*15} XP earned in this room</p>`+
  r.tasks.map((t,i)=>{const id=r.id+':'+i,solved=state.roomDone.has(id);
   return `<div class="room-task ${solved?'solved':''}"><b>Task ${i+1}</b><p>${t.q}</p>
   ${solved?`<p class="room-solved">✅ Solved — ${t.why}</p>`:
   `<form class="room-form" data-task="${i}"><input aria-label="Answer for task ${i+1}" placeholder="Type your answer…" autocomplete="off"><button class="chip-btn accent">Check</button><button type="button" class="chip-btn room-hint-btn">Hint</button></form>
    <p class="room-hint" hidden>💡 ${t.hint}</p><p class="room-feedback" aria-live="polite"></p>`}</div>`}).join('')+
  (done===r.tasks.length?`<div class="room-flag">🚩 Room complete! Your flag: <code>${r.flag}</code></div>`:'');
 $$('#roomBody .room-form').forEach(f=>{f.onsubmit=e=>{e.preventDefault();checkRoomAnswer(r,+f.dataset.task,f)}});
 $$('#roomBody .room-hint-btn').forEach(b=>b.onclick=()=>{b.closest('.room-task').querySelector('.room-hint').hidden=false});
}
function checkRoomAnswer(r,i,form){
 const input=form.querySelector('input'),fb=form.closest('.room-task').querySelector('.room-feedback');
 const norm=v=>v.trim().toLowerCase().replace(/\s+/g,' ').replace(/\s*>\s*/g,'>');
 const val=norm(input.value);
 if(r.tasks[i].a.some(a=>norm(a)===val)){
  state.roomDone.add(r.id+':'+i);save();renderProgress();renderRooms();
  toast(roomProgress(r)===r.tasks.length?'🚩 Room complete — flag captured! +15 XP':'✅ Task solved +15 XP');
 }else{fb.textContent='❌ Not quite — re-read the task or use the hint. No penalty, keep trying.';input.focus()}
}

/* wiring — every control */
$('#playBtn').onclick=play;
$('#viewNetworkBtn').onclick=()=>{state.view='network';renderStage(LESSONS[state.lesson]);setStep(state.step)};
$('#viewSequenceBtn').onclick=()=>{state.view='sequence';renderStage(LESSONS[state.lesson]);setStep(state.step)};
$('#restartBtn').onclick=()=>{stopPlay();state.animToastShown=false;hideToast();setStep(-1)};
$('#prevStepBtn').onclick=()=>{stopPlay();hideToast();setStep(state.step-1)};
$('#nextStepBtn').onclick=()=>{stopPlay();hideToast();setStep(state.step+1)};
const motionBtn=$('#motionBtn');
function syncMotionBtn(){if(!motionBtn)return;const on=packetMotionOn();motionBtn.textContent='Motion: '+(on?'On':'Off');motionBtn.setAttribute('aria-pressed',String(on))}
if(motionBtn){syncMotionBtn();motionBtn.onclick=()=>{store.set('packetMotion',!packetMotionOn());syncMotionBtn();toast(packetMotionOn()?'Packet motion on — it travels along the line':'Packet motion off — dotted trail shows the path');setStep(state.step)}}
$('#speedSel').onchange=e=>toast('Pace: '+((PACE[+e.target.value]||{}).label||'Learning')+' — pauses at every hop');
$('#completeBtn').onclick=completeLesson;
$('#bookmarkBtn').onclick=()=>{const id=state.lesson;state.bookmarks.has(id)?state.bookmarks.delete(id):state.bookmarks.add(id);save();$('#bookmarkBtn').textContent=state.bookmarks.has(id)?'★ Bookmarked':'☆ Bookmark';$('#bookmarkBtn').setAttribute('aria-pressed',state.bookmarks.has(id));renderList();toast(state.bookmarks.has(id)?'Bookmarked ★':'Bookmark removed')};
$('#prevLessonBtn').onclick=()=>{if(state.lesson>0){openLesson(state.lesson-1);window.scrollTo({top:0,behavior:'smooth'})}};
$('#nextLessonBtn').onclick=()=>{if(state.lesson<LESSONS.length-1){openLesson(state.lesson+1);window.scrollTo({top:0,behavior:'smooth'})}else toast('🎓 Course complete — revisit any track from the Roadmap')};
$('#searchInput').addEventListener('input',()=>{listCap=60;renderList()});
$('#menuBtn').onclick=openSidebar;const sbClose=$('#sidebarClose');if(sbClose)sbClose.onclick=()=>{closeSidebar();$('#menuBtn').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sidebar').classList.contains('open')){closeSidebar();$('#menuBtn').focus()}});
$('#scrim').onclick=closeSidebar;
$('#brandHome').onclick=e=>{e.preventDefault();state.track='networking';state.level='All';$('#searchInput').value='';renderTabs();openLesson(0);window.scrollTo({top:0,behavior:scrollBehavior()})};
$('#resetBtn').onclick=()=>{if(confirm('Reset all learning progress, XP, bookmarks, labs, assessments, reviews and checklists? Your theme and display preferences stay. Export a backup first if needed.')){try{AcademyQuality.reset(localStorage);location.reload()}catch{toast('Could not reset browser storage. Export a backup before retrying.')}}};
$('#themeBtn').onclick=()=>{const light=document.body.classList.toggle('light');store.set('theme',light?'light':'dark');$('#themeBtn').textContent=light?'🌙 Dark':'☀ Light';$('#themeBtn').setAttribute('aria-pressed',light)};
$('#roadmapBtn').onclick=()=>{renderRoadmap();$('#roadmapDialog').showModal()};
$('#roadmapClose').onclick=()=>$('#roadmapDialog').close();
$('#hintBtn').onclick=()=>{const l=LESSONS[state.lesson];if(state.labIndex>=l.lab.goal.length){toast('Lab already complete ✓');return}state.labHint=(state.labHint||0)+1;const goal=l.lab.goal[state.labIndex];const teach=(l.lab.teach||[])[state.labIndex]||CMD_TEACH[goal.toLowerCase()]||'';termPrint(state.labHint===1?'💡 What it does: '+teach:state.labHint===2?'💡 It starts with: '+goal.split(' ')[0]+' …':'💡 Full command: '+goal);$('#termInput').focus()};
$('#labResetBtn').onclick=()=>{if(state.labDone.has(state.lesson)&&!confirm('Practise this lab again? Your star and XP stay earned.'))return;state.labIndex=0;resetLab(true);$('#termInput').focus()};
$('#subnetBtn').onclick=calcSubnet;$('#subnetIp').addEventListener('keydown',e=>{if(e.key==='Enter')calcSubnet()});$('#subnetPrefix').addEventListener('keydown',e=>{if(e.key==='Enter')calcSubnet()});
$('#termForm').onsubmit=e=>{e.preventDefault();runCommand($('#termInput').value);$('#termInput').value=''};
$$('.mobile-nav button').forEach(b=>b.onclick=()=>{const n=b.dataset.nav;
 if(n!=='home'&&document.body.classList.contains('home-mode')){location.hash='#lesson/'+state.lesson}
 if(n==='lessons')openSidebar()
 if(n==='watch')($('.stage-card')).scrollIntoView({behavior:scrollBehavior()});
 if(n==='lab'){$('.terminal').scrollIntoView({behavior:scrollBehavior()});setTimeout(()=>$('#termInput').focus(),REDUCED?0:450)}
 if(n==='quiz')$('.quiz-card').scrollIntoView({behavior:scrollBehavior()})});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select,button,a,[tabindex]')||$('#roadmapDialog').open||document.body.classList.contains('home-mode'))return;
 if(e.key==='/'){e.preventDefault();$('#searchInput').focus()}
 if(e.key===' '&&LESSONS[state.lesson].steps&&LESSONS[state.lesson].steps.length){e.preventDefault();play()}
 if(e.key==='ArrowRight'&&LESSONS[state.lesson].steps&&LESSONS[state.lesson].steps.length){stopPlay();setStep(state.step+1)}
 if(e.key==='ArrowLeft'&&LESSONS[state.lesson].steps&&LESSONS[state.lesson].steps.length){stopPlay();setStep(state.step-1)}
 if(e.key.toLowerCase()==='t')$('#themeBtn').click()});
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('#installBtn').hidden=false});
$('#installBtn').onclick=async()=>{if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('#installBtn').hidden=true}};
if(store.get('theme','dark')==='light'){document.body.classList.add('light');$('#themeBtn').textContent='🌙 Dark';$('#themeBtn').setAttribute('aria-pressed','true')}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
let lastPhoneStage=isPhoneStage(),resizeTimer=null;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
 const now=isPhoneStage();
 if(now!==lastPhoneStage){lastPhoneStage=now;if(!LESSONS[state.lesson].steps||!LESSONS[state.lesson].steps.length)return;state.packetNode=null;state.packetPos=null;renderStage(LESSONS[state.lesson]);setStep(state.step)}
 else if(state.packetPos)drawPacket(state.packetPos);renderProgress()},160)});
renderTabs();openLesson(state.lesson);renderRooms();

