'use strict';
// Focused evidence-reading lessons. Each item is authored as a distinct decision,
// not a fabricated shell transcript. Source links are recommended official reading.
const EXPANSION_GROUPS=[];
function modulePack(name,track,level,prereq,source,rows){
 const topics=rows.trim().split('\n').filter(Boolean).map(line=>line.split('|').map(s=>s.trim()));
 EXPANSION_GROUPS.push({name,track,level,prereq,source,topics});
}
