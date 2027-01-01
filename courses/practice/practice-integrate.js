'use strict';
for(const s of PRACTICE_SERIES){
 for(let k=0;k<s.cases.length;k++){
  const c=s.cases[k],id=LESSONS.length;
  const command='inspect exercise-'+String(id+1).padStart(4,'0');
  const wrong=[...new Set(c.choices)].filter(v=>v!==c.answer);
  if(wrong.length<2)wrong.push('Not enough information in the stated model');
  const options=wrong.slice(0,3);const correct=(id*7+k)% (options.length+1);
  options.splice(correct,0,c.answer);
  const l=L(s.track,s.level,s.title+' — '+c.label,6,s.rule,
   [s.rule,'Given: '+c.evidence,'Goal: '+c.question],[],
   'Show your calculations or decision rule in the ticket, and check the stated assumptions before applying this in production.',
   'Do not apply a simplified model outside its assumptions, or confuse nominal estimates with measured results.',
   {title:'worked practice',prompt:'Inspect the provided hypothetical evidence, solve the question independently, then submit your answer. The worked solution appears after the knowledge check.',goal:[command],hint:'Load the exercise: '+command},
   Q(c.question,options,correct,c.worked));
  Object.assign(l,{id,module:s.module,source:s.source,conceptOnly:true,practiceOnly:true,evidence:c.evidence,principle:s.rule,interpretation:c.answer,practiceKey:s.key,practiceIndex:k,practiceArgs:c.args,nodes:[['Input','Fictional scenario'],['Rule','Model']]});
  LESSONS.push(l);LEARNING_ORDER.push(id);PREREQ[id]=[s.prereq];
  EXTRA_COMMANDS[command]={output:'EXERCISE INPUTS\n'+c.evidence+'\n\nQuestion: '+c.question,explanation:'Academy-only evidence reader. No operating-system command is executed.'};
 }
}
sorted.length=0;visiting.clear();for(const id of LEARNING_ORDER)visit(id);LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...sorted);
