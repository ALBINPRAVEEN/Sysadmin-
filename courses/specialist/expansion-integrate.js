'use strict';
function learningReference(g,i,title){
 if(g.name==='Containers and Kubernetes operations'&&i<10)return 'https://docs.docker.com/engine/';
 if(g.name==='Azure AWS and Google Cloud operations'){
  if(title.startsWith('AWS'))return 'https://docs.aws.amazon.com/';
  if(title.startsWith('Google Cloud'))return 'https://docs.cloud.google.com/';
 }
 if(g.name==='Automation and infrastructure as code'){
  if(title.startsWith('PowerShell'))return 'https://learn.microsoft.com/powershell/';
  if(title.startsWith('Python'))return 'https://docs.python.org/3/tutorial/';
  if(title.startsWith('Terraform'))return 'https://developer.hashicorp.com/terraform/language';
  if(title.startsWith('Git'))return 'https://git-scm.com/docs';
  if(title.startsWith('CI/CD'))return 'https://docs.github.com/actions';
  if(title.startsWith('API'))return 'https://developer.mozilla.org/en-US/docs/Web/HTTP';
  if(title.startsWith('JSON'))return 'https://yaml.org/spec/';
 }
 if(g.name==='Databases observability and operational practice'&&i>=10){
  if(i<=12)return 'https://prometheus.io/docs/concepts/metric_types/';
  if(i<=14)return 'https://opentelemetry.io/docs/concepts/signals/';
  return 'https://sre.google/books/';
 }
 if(g.name==='Microsoft 365 and collaboration administration'&&i>=4&&i<=14)return 'https://learn.microsoft.com/exchange/';
 if(g.name==='Identity and defensive security engineering'&&i>=11&&i<=14)return 'https://learn.microsoft.com/entra/identity-platform/';
 return g.source;
}
// Stable IDs: the initial 83 remain unchanged. Each pack is an ordered module.
for(const g of EXPANSION_GROUPS){
 for(let i=0;i<g.topics.length;i++){
  const [title,principle,evidence,answer,misconception]=g.topics[i];
  const id=LESSONS.length;
  const lab=realLabFor({title,principle,evidence,track:g.track,module:g.name});
  const distractors=[misconception];
  for(let s=1;distractors.length<3&&s<g.topics.length;s++){const other=g.topics[(i+s*7)%g.topics.length][3];if(other!==answer&&!distractors.includes(other))distractors.push(other);}
  const options=distractors.slice(0,3);const correct=id%4;options.splice(correct,0,answer);
  const l=L(g.track,g.level,title,5,principle,
   [principle,'Example evidence: '+evidence,'Think first: what does this evidence prove, and what does it not prove? Answer the quick check below before reading the explanation.'],
   [],'In a real support or change ticket, record what you observed, what you think it means, and what you will check next — before recommending a fix.','Jumping to a fix before checking what the evidence actually proves.',
   {title:lab.shell,prompt:'First read the command guide below — it explains the command in plain words. Then type the command yourself in the simulated terminal, read the output, and answer the quick check. Nothing runs on your real machine.',goal:[lab.command],teach:[lab.teach],output:lab.output,hint:'Start with the command in the guide above the terminal.'},
   Q('Given this evidence: '+evidence+' — which interpretation is best?',options,correct,answer+' '+principle+' A common wrong turn: '+misconception));
  Object.assign(l,{id,module:g.name,source:learningReference(g,i,title),conceptOnly:true,evidence,principle,interpretation:answer,nodes:[['Concept',title],['Evidence','Fictional case']]});
  LESSONS.push(l);LEARNING_ORDER.push(id);PREREQ[id]=[g.prereq];
 }
}
sorted.length=0;visiting.clear();for(const id of LEARNING_ORDER)visit(id);LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...sorted);
