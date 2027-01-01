'use strict';
/* Detailed reading for every lesson, built from that lesson's own
   summary, diagram actors, steps, concepts, evidence and lab commands.
   Original wording. Deliberately does NOT show quiz answers. */
function renderDeep(l){
  const host=document.querySelector('#learnFirst');if(!host||!l)return;
  let box=document.querySelector('#deepDive');
  if(!box){box=document.createElement('div');box.id='deepDive';box.className='deep-dive';
    const src=document.querySelector('#lessonSource');
    if(src)host.insertBefore(box,src);else host.appendChild(box);}
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nodes=(l.nodes||[]).map(n=>n[0]+(n[1]?' ('+n[1]+')':''));
  const steps=(l.steps||[]).map((s,i)=>'<li><strong>Step '+(i+1)+' — '+esc(s.label)+'.</strong> '+esc(s.detail)+'</li>').join('');
  const concepts=(l.concepts||[]).map(c=>'<li>'+esc(c)+'</li>').join('');
  const goals=(l.lab&&l.lab.goal)||[];
  const teach=(l.lab&&l.lab.teach)||[];
  const lab=goals.map((g,i)=>'<li><code>'+esc(g)+'</code>'+(teach[i]?' — '+esc(teach[i]):' — run it in the simulated terminal below and read every line of output before deciding.')+'</li>').join('');
  const kind=l.practiceOnly?'practice drill':l.conceptOnly?'evidence card':'animated lesson';
  box.innerHTML=
   '<h3>📖 Read this first — '+esc(l.title)+' in plain words</h3>'+
   '<p>'+esc(l.summary)+' This is '+(kind==='animated lesson'||kind==='evidence card'?'an ':'a ')+kind+' at '+esc(l.level)+' level, about '+l.mins+' minutes. '+
   (nodes.length?'The diagram has '+nodes.length+' parts: <strong>'+esc(nodes.join(' → '))+'</strong>. Follow them in that order; nothing is skipped. ':'')+
   'Read this section slowly, then watch the animation, then do the lab. That order — understand, watch, practise — is how it sticks.</p>'+
   (l.evidence?'<h4>What you are given (the evidence)</h4><p>'+esc(l.evidence)+'</p>':'')+
   (l.principle?'<h4>The rule behind it</h4><p>'+esc(l.principle)+'</p>':'')+
   '<h4>How it works, step by step</h4><ol>'+steps+'</ol>'+
   '<h4>Key ideas explained</h4><ul>'+concepts+'</ul>'+
   '<h4>On the job</h4><p>'+esc(l.onJob)+'</p>'+
   '<h4>Common mistake — and the safe check</h4><p>'+esc(l.mistake)+' Safe professional habit: state what you observed, what it proves, what it does <em>not</em> prove, and the safest next check — before changing anything. One change at a time, then verify.</p>'+
   '<h4>Commands you will practise</h4><ul>'+lab+'</ul>'+
   '<p class="muted">Self-check before the quiz: can you explain “'+esc(l.title)+'” out loud in 60 seconds, name each diagram part in order, and say which command proves it? If not, replay the animation at Learning pace.</p>';
}
