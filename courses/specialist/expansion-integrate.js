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
  const id=LESSONS.length,command='inspect case-'+String(id+1).padStart(3,'0');
  const options=id%2?[misconception,answer]:[answer,misconception];
  const l=L(g.track,g.level,title,5,principle,
   [principle,'Example evidence: '+evidence,'How to interpret it: '+answer],
   [],'In a real support or change ticket, record the observation before recommending action. '+answer,misconception,
   {title:'evidence review',prompt:'Open the fictional case evidence with the academy-only inspect command. This is not an operating-system command. Read the evidence and answer the knowledge check.',goal:[command],hint:'Inspect the supplied evidence: '+command},
   Q('Given this evidence: '+evidence+' — which interpretation is best?',options,id%2,answer+' '+principle));
  Object.assign(l,{id,module:g.name,source:learningReference(g,i,title),conceptOnly:true,evidence,principle,interpretation:answer,nodes:[['Concept',title],['Evidence','Fictional case']]});
  LESSONS.push(l);LEARNING_ORDER.push(id);PREREQ[id]=[g.prereq];
  EXTRA_COMMANDS[command]={output:'FICTIONAL CASE EVIDENCE\n'+evidence+'\n\nReview the observed facts, then answer the knowledge check.',explanation:'Academy-only case reader. Displays the supplied practice evidence without executing a command.'};
 }
}
sorted.length=0;visiting.clear();for(const id of LEARNING_ORDER)visit(id);LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...sorted);
