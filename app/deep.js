'use strict';
/* Detailed beginner-friendly reading for every lesson, built from that
   lesson's own summary, diagram actors, steps, concepts, evidence and
   lab commands. Original wording. Deliberately does NOT show quiz answers.
   Order for a beginner: difficulty -> words -> plain explanation ->
   analogy -> animation guide -> step walkthrough -> lab -> self-check. */
function renderDeep(l){
  const host=document.querySelector('#learnFirst');if(!host||!l)return;
  let box=document.querySelector('#deepDive');
  if(!box){box=document.createElement('div');box.id='deepDive';box.className='deep-dive';
    const concepts=document.querySelector('#concepts');
    if(concepts)host.insertBefore(box,concepts);else host.appendChild(box);}
  const esc=s=>String(s==null?'':s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nodeList=l.nodes||[];
  const nodes=nodeList.map(n=>n[0]+(n[1]?' ('+n[1]+')':''));
  const kind=l.practiceOnly?'practice drill':l.conceptOnly?'evidence card':'animated lesson';
  const DIFF={
   Beginner:{icon:'🌱',means:'No experience needed for this level. Key terms are explained, and you can change animation pace.',who:'Start here even if you have never worked in IT.',tip:'If a word is new, check “Words to know” below, then replay the animation at Learning pace.'},
   Intermediate:{icon:'🌿',means:'Builds on the beginner lessons before it. You will combine a few ideas you already met.',who:'Best after the earlier lessons in this course — check “Builds on” at the top.',tip:'If it feels fast, open the prerequisite lesson first, then come back. That is normal, not failure.'},
   Advanced:{icon:'🌳',means:'Professional depth: trade-offs, failure modes and evidence you would use on a real system.',who:'For when the foundations feel easy and you want enterprise-level judgement.',tip:'Read slowly, pause the animation at every step, and write the evidence you would collect before changing anything.'}
  };
  const d=DIFF[l.level]||DIFF.Beginner;
  const WORDS=[['CPU','The processor executes instructions.'],['RAM','Volatile working memory used while programs run.'],['storage','Persistent disk or SSD space for files; not the same as RAM.'],['operating system','Software that manages hardware, processes and files.'],['application','A program designed for a task, such as a browser.'],['process','A running instance of a program.'],['packet','A small chunk of data with source and destination addresses, like one envelope in a long letter.'],['subnet','A range of IP addresses defined by a prefix; on-link communication depends on the local link.'],['gateway','The router your device sends packets to when the destination is on another network.'],['DNS','Returns records for domain names, such as IP addresses, aliases and mail servers.'],['DHCP','Automatically gives a device its IP address and settings.'],['MAC address','A link-layer address used on a local network; it can be hardware-assigned, software-assigned or randomized.'],['switch','Connects devices in one local network and forwards frames by MAC address.'],['router','Forwards packets between different networks using IP addresses.'],['firewall','Checks traffic against rules and allows or blocks it.'],['VLAN','A logical Layer 2 broadcast domain that can span switches via trunks.'],['NAT','Translates network addresses, and sometimes ports. Many-to-one sharing is a common example of port address translation (PAT).'],['TLS','Protects data in transit with confidentiality, integrity and authentication when configured correctly.'],['MFA','Multi-factor authentication uses two or more different factor types. A password and an authenticator app code is one example; passwordless MFA is possible.'],['Active Directory','Active Directory Domain Services (AD DS) is the Windows domain directory and authentication service. Group Policy applies centrally managed settings.'],['Entra ID','Microsoft cloud identity service for users and sign-in protection.'],['Intune','Microsoft service to enrol, configure and update devices.'],['Group Policy','Windows settings pushed centrally to users and computers.'],['PowerShell','An automation shell and scripting language with object pipelines; PowerShell 7 runs on Windows, Linux and macOS.'],['bash','The common Linux command shell.'],['kernel','Core of the operating system; controls hardware and processes.'],['service','A background program, managed by systemd on Linux or Services on Windows.'],['snapshot','A point-in-time view of a disk, VM or filesystem. It can depend on original storage and is not automatically an independent backup.'],['backup','A separate copy kept so you can restore after loss; always test restores.'],['ticket','A recorded request or incident with priority, updates and a resolution.'],['escalation','Handing a ticket to a senior team with clear notes and evidence.'],['patch','An update that fixes bugs or security holes.'],['endpoint','A device or system at the end of a network connection, such as a laptop, phone or server.'],['Conditional Access','Microsoft Entra policies that evaluate configured signals and grant, restrict or block access to selected resources.'],['container','An isolated instance of an image; typical Linux containers share a Linux kernel, while some isolation modes use a separate kernel.'],['evidence','What you actually observed — logs, output, test results — not a guess.'],['prerequisite','A lesson to finish first so this one makes sense.']];
  const hay=(l.title+' '+l.summary+' '+(l.concepts||[]).join(' ')).toLowerCase();
  const words=WORDS.filter(w=>hay.match(new RegExp('(?:^|[^a-z0-9])'+w[0].toLowerCase()+'(?:s|es)?(?:$|[^a-z0-9])'))).slice(0,l.track==='foundations'?8:6);
  const ANALOGY={networking:'Think of posting a parcel: your device writes the address, the switch is your local sorting office, the router sends it to the next town, the firewall is the security gate, and the server is the house that replies. This example follows a specific path; actual network topologies and return routes vary.',
   security:'Think of a building: identity is your ID badge, MFA is the second check at the door, the firewall is the guard, and logs are the camera recording.',
   linux:'Think of a workshop: the shell is your hands, the kernel is the workshop manager, services are machines running in the background, and files are labelled drawers.',
   windows:'Think of an office: identity says who you are, policy is the rule book, servers provide shared services, and event logs are the sign-in book.',
   workflow:'Think of a repair job: understand the problem, prove the cause, fix safely, test with the user, then write down what you did.',
   foundations:'Think of learning a new kitchen: first learn what each tool does, then follow one simple recipe slowly before cooking for a crowd.',
   infrastructure:'Think of a building you run: hosts are floors, virtual machines are rooms, storage is the filing archive, and backups are copies kept in another building.'};
  const steps=(l.steps||[]).map((s,i)=>{
    const from=nodeList[s.from]?nodeList[s.from][0]:'',to=nodeList[s.to]?nodeList[s.to][0]:'';
    const notice=from&&to&&from!==to?('Watch the marker travel from <strong>'+esc(from)+'</strong> to <strong>'+esc(to)+'</strong>. Ask: what changed, and what stayed the same?')
      :from?('The action happens at <strong>'+esc(from)+'</strong>. Ask: what is being checked or decided here?'):'';
    return '<li><strong>Step '+(i+1)+' — '+esc(s.label)+'.</strong> '+esc(s.detail)+(notice?'<br><span class="muted">👀 What to notice: '+notice+'</span>':'')+'</li>'}).join('');
  const concepts=(l.concepts||[]).map(c=>'<li>'+esc(c)+'</li>').join('');
  const goals=(l.lab&&l.lab.goal)||[];
  const teach=(l.lab&&l.lab.teach)||[];
  const lab=goals.map((g,i)=>'<li><code>'+esc(g)+'</code>'+(teach[i]?' — '+esc(teach[i]):' — run it in the simulated terminal below and read every line of output before deciding.')+'</li>').join('');
  const DEPTH={
   Beginner:{title:'🌱 Straightforward path — keep it simple',body:'<ol><li><strong>One idea only:</strong> '+esc(l.summary)+'</li><li><strong>Watch it happen:</strong> follow the marker step by step; do not memorise yet.</li><li><strong>Try one command</strong> in the lab and read its output out loud.</li></ol><p>That is enough for today. If you can say the one-sentence summary in your own words, you understood this lesson. Advanced detail comes later, in order.</p>'},
   Intermediate:{title:'🌿 Going deeper — combine the ideas',body:'<p>Now combine this with what came before. Ask three harder questions:</p><ol><li><strong>What breaks first?</strong> If one part in the diagram fails, what symptom would the user see?</li><li><strong>What evidence separates causes?</strong> Which log, command output or test proves it is this layer and not the one before or after?</li><li><strong>What is the safe order?</strong> Observe → prove → change one thing → verify with the user → document.</li></ol><p>'+(l.principle?esc(l.principle)+' ':'')+'On the job this is where tickets stop being “it does not work” and become a provable cause.</p>'},
   Advanced:{title:'🌳 Full elaboration — professional depth',body:'<p>Work this like a senior engineer. <strong>Design:</strong> where does this sit in an enterprise, what scale and failure modes matter, and what would you monitor? <strong>Evidence:</strong> name the exact logs, counters and captures you would collect before any change, and what each one rules in or out. <strong>Trade-offs:</strong> security vs usability, availability vs cost, automation vs blast radius — state your choice and why. <strong>Recovery:</strong> how do you roll back safely, and how do you prove recovery to the business?</p><p>'+(l.principle?esc(l.principle)+' ':'')+esc(l.onJob)+' Document the decision, the evidence and the verification — that record is what makes it professional work, not just a fix.</p>'}
  };
  const depth=DEPTH[l.level]||DEPTH.Beginner;
  const readMins=Math.max(1,Math.round(l.mins*0.4)),watchMins=Math.max(1,Math.round(l.mins*0.3)),labMins=Math.max(0,l.mins-readMins-watchMins);
  box.innerHTML=
   '<h3>📖 Read this first — '+esc(l.title)+' in plain words</h3>'+
   '<div class="difficulty-card"><p><strong>'+d.icon+' Difficulty: '+esc(l.level)+'</strong> · about '+l.mins+' minutes total (read ~'+readMins+' · watch ~'+watchMins+' · lab + quiz ~'+labMins+')</p>'+
   '<p>'+esc(d.means)+' '+esc(d.who)+'</p><p class="muted">💡 '+esc(d.tip)+'</p></div>'+
   '<p><strong>In one sentence:</strong> '+esc(l.summary)+'</p>'+
   '<p>This is '+(kind==='animated lesson'||kind==='evidence card'?'an ':'a ')+kind+'. '+(ANALOGY[l.track]||ANALOGY.workflow)+'</p>'+
   (words.length?'<h4>Words to know first</h4><ul>'+words.map(w=>'<li><strong>'+esc(w[0])+'</strong> — '+esc(w[1])+'</li>').join('')+'</ul>':'')+
   (nodes.length?'<h4>Meet the parts in the diagram</h4><p>The diagram has '+nodes.length+' labelled parts: <strong>'+esc(nodes.join('; '))+'</strong>. Follow the steps in this example; real systems may include additional components or paths. Before you press play, guess what each part does — then check yourself as the marker pauses there.</p>':'')+
   '<details class="lesson-extra"><summary>More explanation, workflow and study tips</summary><h4>How to understand the animation</h4><ol>'+
   '<li><strong>Before play:</strong> read the step list below once, slowly.</li>'+
   '<li><strong>Press play</strong> at Learning pace. With motion enabled, follow the marker along the illustrated route. With reduced motion, follow the highlighted step instead.</li>'+
   '<li><strong>At every pause,</strong> read the explanation box. Say out loud: where is it now, and why did it go there?</li>'+
   '<li><strong>If you miss a step,</strong> press STEP to move one step at a time, or restart. Replaying is learning, not cheating.</li>'+
   '<li><strong>After it finishes,</strong> explain the whole journey in your own words before doing the lab.</li></ol>'+
   (l.evidence?'<h4>What you are given (the evidence)</h4><p>'+esc(l.evidence)+'</p><p class="muted">Evidence means what was actually observed. Your job is to decide what it proves — and what it does not prove.</p>':'')+
   (l.principle?'<h4>The rule behind it</h4><p>'+esc(l.principle)+'</p>':'')+
   '<h4>How it works, step by step</h4><ol>'+steps+'</ol>'+
   '<h4>Key ideas explained</h4><ul>'+concepts+'</ul>'+
   '<h4>'+depth.title+'</h4>'+depth.body+
   '<h4>Why this matters on the job</h4><p>'+esc(l.onJob)+'</p>'+
   '<h4>Common mistake — and the safe check</h4><p>'+esc(l.mistake)+' Safe professional habit: state what you observed, what it proves, what it does <em>not</em> prove, and the safest next check — before changing anything. One change at a time, then verify.</p>'+
   '<h4>Commands you will practise</h4><p class="muted">Read what each command does first. Then type it yourself in the simulated terminal — typing it is how it sticks. Nothing runs on your real machine.</p><ul>'+lab+'</ul>'+
   '<h4>If you get stuck</h4><ol><li>Re-read “Words to know” and the one-sentence summary.</li><li>Replay the animation one STEP at a time.</li><li>Use the 🧒 Explain like a beginner button at the top of the lesson.</li><li>Check the prerequisite lesson in “Builds on”, then return.</li></ol>'+
   '<p class="muted">Self-check before the quiz: can you explain “'+esc(l.title)+'” out loud in 60 seconds, name each diagram part in order, and say which command proves it? If not, replay the animation at Learning pace.</p></details>';
}

