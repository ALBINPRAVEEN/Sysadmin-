/* Build public, static study pages from the actual curriculum. No separate content
   DB, paid API, generated practice-page spam, or changes to the SPA routes. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const check=process.argv.includes('--check');
const root='https://sysadmin.albinpraveen.com';
const sources=['courses/core/lessons.js','courses/core/curriculum.js','courses/core/accuracy.js','courses/specialist/expansion.js','courses/specialist/pack-foundations.js','courses/specialist/pack-windows.js','courses/specialist/pack-network.js','courses/specialist/pack-security.js','courses/specialist/pack-platforms.js','courses/specialist/expansion-integrate.js','courses/practice/practice.js','courses/practice/practice-integrate.js','courses/college.js','app/v20-data.js','app/v23.js','courses/enterprise.js'];
const ctx=vm.createContext({});
vm.runInContext(sources.map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\nglobalThis.data={LESSONS,COURSES};',ctx);
const {LESSONS,COURSES}=ctx.data, byId=new Map(LESSONS.map(l=>[l.id,l])), byCourse=new Map(COURSES.map(c=>[c.code,c]));
const selected=[
 [41,'computer-basics','Computer basics: CPU, RAM, storage and operating systems'],
 [2,'dns-explained','DNS explained: how domain names become IP addresses'],
 [7,'ipv4-subnetting','IPv4 subnetting and VLSM for beginners'],
 [9,'dhcp-dora','DHCP DORA explained: Discover, Offer, Request, Acknowledge'],
 [4,'tcp-vs-udp','TCP vs UDP: connections, reliability and ports'],
 [6,'osi-model','OSI model and network encapsulation explained'],
 [17,'vlans','VLANs, 802.1Q trunks and switch loops'],
 [20,'mfa-and-passwords','Passwords and multi-factor authentication explained'],
 [26,'linux-commands','Linux commands for beginners: files and the shell'],
 [27,'linux-permissions','Linux permissions, users and sudo explained'],
 [28,'systemd-and-logs','Linux systemd services and journal logs'],
 [31,'active-directory','Active Directory explained for beginners'],
 [32,'powershell','PowerShell for system administrators'],
 [36,'helpdesk-workflow','IT helpdesk troubleshooting and ticket workflow'],
 [45,'virtualization','Virtual machines and hypervisors explained'],
 [46,'backup-and-recovery','Storage, backups and disaster recovery'],
 [47,'docker','Docker images, containers and volumes explained'],
 [49,'high-availability','High availability, replication and failover explained'],
 [77,'kubernetes','Kubernetes pods, services and deployments explained'],
 [79,'infrastructure-as-code','Infrastructure as code and configuration management'],
 [82,'sql-basics','SQL basics for system administrators'],
 [1485,'microsoft-entra-id','Microsoft Entra ID fundamentals'],
 [1486,'microsoft-intune','Microsoft Intune administration fundamentals'],
 [1487,'microsoft-365','Microsoft 365 administration fundamentals']
];
const guides=new Map(selected.map(([id,slug,title])=>[id,{url:'/guides/'+slug+'/',title,l:byId.get(id)}]));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
const link=(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>';
const courseUrl=c=>'/learn/'+c.code.toLowerCase()+'/';
const lessonUrl=l=>'/#lesson/'+l.id;
const list=(items,tag='ul')=>'<'+tag+'>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</'+tag+'>';
const nav='<header class="public-top"><nav aria-label="Study navigation">'+link('/','>_ Sysadmin Academy')+'<span>'+link('/learn/','Courses')+' '+link('/guides/','Study guides')+' '+link('/interview-questions/','Interviews')+'</span></nav></header>';
const footer='<footer><p>Independent free educational project by '+link('https://albinpraveen.com/','Albin Praveen')+'. Not an accredited qualification or a substitute for real-world practice. Interactive progress is stored on your device.</p>'+link('/','Interactive academy')+' · '+link('/learn/','Course catalog')+' · '+link('/guides/','Study guides')+' · '+link('https://github.com/ALBINPRAVEEN/Sysadmin-','Source and corrections')+'</footer>';
const outputs=new Map();
function page(url,title,desc,content,crumb,structured=[]){
 const full=title+' | Sysadmin Academy';
 const crumbs=[['Home','/'],...crumb];
 const schema=[{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map(([name,u],i)=>({'@type':'ListItem',position:i+1,name,item:root+u}))},...structured];
 const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="author" content="Albin Praveen"><meta name="theme-color" content="#12131a"><title>'+esc(full)+'</title><link rel="canonical" href="'+root+url+'"><link rel="icon" href="/assets/icon.svg"><link rel="stylesheet" href="/assets/seo.css"><meta property="og:type" content="website"><meta property="og:site_name" content="Sysadmin Academy"><meta property="og:title" content="'+esc(full)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+root+url+'"><meta property="og:image" content="'+root+'/assets/og-image.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(full)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+root+'/assets/og-image.png"><script type="application/ld+json">'+json(schema)+'</script></head><body><a class="skip" href="#content">Skip to content</a>'+nav+'<main id="content" tabindex="-1"><nav class="breadcrumbs" aria-label="Breadcrumb">'+crumbs.map(([name,u],i)=>i===crumbs.length-1?'<span aria-current="page">'+esc(name)+'</span>':link(u,name)).join(' <span aria-hidden="true">/</span> ')+'</nav>'+content+'</main>'+footer+'</body></html>\n';
 outputs.set(url.slice(1)+'index.html',html);
}
const guideCards=[...guides.values()].map(g=>'<article class="card"><h2>'+link(g.url,g.title)+'</h2><p>'+esc(g.l.summary)+'</p><p class="muted">'+esc(g.l.level)+' · '+g.l.mins+' min interactive lesson</p></article>').join('');
page('/guides/','Free IT and sysadmin study guides','Learn networking, Linux, Microsoft 365, Docker, security and system administration with free plain-English guides and interactive practice.','<h1>Free IT and sysadmin study guides</h1><p class="lead">Read an explanation, then open the linked interactive lesson to explore the diagrams, safe browser lab and quiz. Each guide comes from the academy curriculum.</p><div class="grid">'+guideCards+'</div>',[['Study guides','/guides/']]);
const courseCards=COURSES.map(c=>{const core=c.ids.filter(id=>!byId.get(id).practiceOnly).length;return '<article class="card"><p class="muted">'+c.code+' · Level '+c.term+'</p><h2>'+link(courseUrl(c),c.title)+'</h2><p>'+esc(c.summary)+'</p><p>'+core+' core learning items</p></article>'}).join('');
page('/learn/','Free system administration course catalog','Explore 22 free IT courses, starting with computer basics and progressing to networking, Linux, Windows, security, cloud and enterprise administration.','<h1>Free system administration courses</h1><p class="lead">Build your IT skills in order with 22 courses. Start with the computer systems course if you are new. Read course outlines here, then use the interactive lessons and labs at your own pace.</p><a class="cta" href="/#lesson/41">Start Lesson 1</a><div class="grid">'+courseCards+'</div>',[['Courses','/learn/']]);
for(const c of COURSES){
 const core=c.ids.map(id=>byId.get(id)).filter(l=>!l.practiceOnly), optional=c.ids.length-core.length;
 const rows=core.map(l=>{const g=guides.get(l.id);return '<li><h3>'+link(g?g.url:lessonUrl(l),l.title)+'</h3><p>'+esc(l.summary)+'</p><p class="muted">'+(l.conceptOnly?'Evidence card':'Interactive lesson')+' · '+esc(l.level)+' · '+l.mins+' min'+(g?' · '+link(lessonUrl(l),'Open interactive lesson'):'')+'</p></li>'}).join('');
 const pre=c.prereqs.length?'<ul>'+c.prereqs.map(code=>'<li>'+link(courseUrl(byCourse.get(code)),byCourse.get(code).title)+'</li>').join('')+'</ul>':'<p>No required prerequisite. Start here if you are new to IT.</p>';
 const idx=COURSES.indexOf(c),next=COURSES[idx+1];
 const title=c.title+' — free course';
 const desc=c.summary+' Study '+core.length+' core learning items with explanations, safe practice and a course project.';
 page(courseUrl(c),title,desc,'<p class="muted">'+c.code+' · Level '+c.term+'</p><h1>'+esc(c.title)+'</h1><p class="lead">'+esc(c.summary)+'</p><p>'+core.length+' core items'+(optional?' · '+optional+' optional practice drills':'')+' · Free, no account</p><a class="cta" href="'+lessonUrl(core[0])+'">Start this course</a><h2>What you will learn</h2>'+list(c.outcomes)+'<h2>Before you start</h2>'+pre+'<h2>Core learning sequence</h2><ol class="lesson-list">'+rows+'</ol><h2>Practical project</h2><p>'+esc(c.project)+'</p><p>Practice labs in the web app are simulations. Use an isolated, authorized lab for real infrastructure.</p>'+(next?'<p>Next course: '+link(courseUrl(next),next.title)+'</p>':''),[['Courses','/learn/'],[c.code,courseUrl(c)]],[{'@context':'https://schema.org','@type':'Course',name:c.title,description:c.summary,url:root+courseUrl(c),inLanguage:'en',isAccessibleForFree:true,provider:{'@type':'Organization',name:'Sysadmin Academy',url:root+'/'}}]);
}
for(const g of guides.values()){
 const l=g.l,c=byCourse.get(l.course), steps=l.steps.map(s=>'<li><strong>'+esc(s.label)+'</strong><p>'+esc(s.detail)+'</p></li>').join('');
 const other=[...guides.values()].filter(x=>x.l.id!==l.id&&(x.l.course===l.course||x.l.track===l.track)).slice(0,4);
 const prompt=l.lab.prompt||'Explore the simulated lab.';
 page(g.url,g.title,l.summary+' Read the key concepts, follow the workflow and try the free interactive lesson.','<p class="muted">'+esc(l.level)+' · From '+link(courseUrl(c),c.title)+'</p><h1>'+esc(g.title)+'</h1><p class="lead">'+esc(l.summary)+'</p><a class="cta" href="'+lessonUrl(l)+'">Open interactive lesson · '+l.mins+' min</a><h2>Key concepts</h2>'+list(l.concepts)+'<h2>How it works, step by step</h2><ol class="steps">'+steps+'</ol><h2>What this looks like on the job</h2><p>'+esc(l.onJob)+'</p><h2>Common mistake</h2><p>'+esc(l.mistake)+'</p><h2>Practice in the browser</h2><p>'+esc(prompt)+'</p><ul class="commands">'+l.lab.goal.map(cmd=>'<li><code>'+esc(cmd)+'</code></li>').join('')+'</ul><p>These are examples used in the simulated lab. Do not run changes on production systems without permission, a reviewed plan and a recovery path.</p><p>'+link(lessonUrl(l),'Try the guided lab and quiz')+'</p><h2>Check your understanding</h2><p>'+esc(l.quiz.q)+'</p><details><summary>Show explanation</summary><p>'+esc(l.quiz.opts[l.quiz.a])+'</p><p>'+esc(l.quiz.why)+'</p></details><h2>Further reading</h2><p>'+link(l.source,'Official reference for this lesson')+'</p>'+ (other.length?'<h2>Related study guides</h2><ul>'+other.map(x=>'<li>'+link(x.url,x.title)+'</li>').join('')+'</ul>':'')+'<p>'+link(courseUrl(c),'See the complete course outline')+'</p>',[['Study guides','/guides/'],[g.title,g.url]]);
}
const old=['/','/networking/','/linux/','/windows/','/security/','/workflow/','/interview-questions/'];
const urls=[...old,...[...outputs.keys()].map(f=>'/'+f.replace(/index\.html$/,''))];
outputs.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+root+u+'</loc></url>').join('\n')+'\n</urlset>\n');
assert.equal(new Set(urls).size,urls.length);
assert.equal(guides.size,selected.length);
for(const [f,body] of outputs){if(check)assert.equal(fs.readFileSync(f,'utf8'),body,'Stale generated file: '+f);else{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,body)}}
for(const url of urls){const f=url==='/'?'index.html':url.slice(1)+'index.html';assert.ok(fs.existsSync(f),url);const html=fs.readFileSync(f,'utf8');assert.ok(html.includes('<link rel="canonical" href="'+root+url+'"'),url+' canonical');assert.match(html,/<h1[\s>]/,url+' main heading');for(const m of html.matchAll(/href="(\/(?!\/)[^"#?]*)"/g)){const target=m[1];assert.ok(fs.existsSync(target.endsWith('/')?target.slice(1)+'index.html':target.slice(1)),'Broken internal link '+target+' in '+f)}}
console.log('PASS: '+urls.length+' public canonical URLs; '+COURSES.length+' course outlines, '+guides.size+' source-linked guides, no generated drill pages, deterministic outputs and valid local links.');
