import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const ctx=vm.createContext({});
const lessons=fs.readFileSync('lessons.js','utf8'),curriculum=fs.readFileSync('curriculum.js','utf8'),app=fs.readFileSync('app.js','utf8'),experience=fs.readFileSync('experience.js','utf8');
const expansion=['expansion.js','pack-foundations.js','pack-windows.js','pack-network.js','pack-security.js','pack-platforms.js','expansion-integrate.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const term=app.slice(app.indexOf('const TERM_OUTPUT='),app.indexOf('function renderCmdGuide'));
const commandSetup=experience.slice(experience.indexOf('const commands='),experience.indexOf('const originalOpen='));
vm.runInContext(lessons+'\n'+curriculum+'\n'+expansion+'\n'+term+'\n'+commandSetup+'\n'+fs.readFileSync('concepts.js','utf8')+'\n globalThis.result={LESSONS,TRACKS,LEARNING_ORDER,PREREQ,TERM_OUTPUT,CONCEPT_MODELS,EXPANSION_GROUPS};',ctx);
const {LESSONS:L,TRACKS:T,LEARNING_ORDER:O,PREREQ:P,TERM_OUTPUT:C,CONCEPT_MODELS:M}=ctx.result;
assert.equal(L.length,O.length);assert.equal(new Set(O).size,L.length);assert.equal(new Set(L.map(l=>l.id)).size,L.length);
const unknown=[];for(const l of L){assert.ok(T.some(t=>t.id===l.track));assert.ok(l.quiz.opts[l.quiz.a]);assert.ok(l.concepts.length>=3);const n=l.nodes||T.find(t=>t.id===l.track).nodes;for(const s of l.steps){assert.ok(s.from>=0&&s.from<n.length&&s.to>=0&&s.to<n.length,l.title)}for(const c of l.lab.goal){if(!Object.hasOwn(C,c.toLowerCase()))unknown.push([l.id,c]);}}
assert.deepEqual(unknown,[]);for(const [id,parents] of Object.entries(P))for(const parent of parents)assert.ok(O.indexOf(parent)<O.indexOf(+id),'Prerequisite order: '+parent+' before '+id);
const uncovered=L.filter(l=>!['networking','workflow'].includes(l.track)&&!M[l.id]).map(l=>l.title);assert.equal(uncovered.length,0,uncovered.join(", "));for(const [id,m] of Object.entries(M)){assert.ok(L.some(l=>l.id===+id));assert.ok(m.rows.length>=3);for(const r of m.rows){if(r.nodes)assert.ok(r.nodes.length>0&&r.nodes.every(n=>!!n.title&&!!n.sub));else assert.ok(r.label)}}
assert.equal(new Set(L.map(l=>l.title.toLowerCase())).size,L.length,'unique titles');
const groups=ctx.result.EXPANSION_GROUPS;assert.equal(groups.length,20);assert.equal(L.filter(l=>l.conceptOnly).length,400);
for(const g of groups){assert.equal(g.topics.length,20);assert.ok(g.source.startsWith('https://'));for(const t of g.topics){assert.equal(t.length,5);assert.ok(t.every(v=>v.length>3));assert.notEqual(t[3],t[4]);}}
for(const l of L.filter(l=>l.conceptOnly)){assert.ok(l.source&&l.module&&l.evidence);assert.equal(l.steps.length,0);assert.equal(l.quiz.opts[l.quiz.a],l.interpretation);assert.ok(C[l.lab.goal[0]].includes(l.evidence));assert.ok(M[l.id]);}
console.log('PASS: 400 focused lessons across 20 source-linked modules, unique titles, evidence, and answer checks.');
console.log('PASS:',Object.keys(M).length,'concept diagrams;');
console.log('PASS:',L.length,'lessons, all command goals mapped, valid diagram actors, quiz indices and prerequisite order.');

vm.runInContext(fs.readFileSync('scenarios.js','utf8')+'\n globalThis.scenarios=CASES;',ctx);
const scenarios=ctx.scenarios;assert.equal(new Set(scenarios.map(c=>c.title)).size,scenarios.length);
for(const c of scenarios){assert.ok(L.some(l=>l.id===c.lesson));assert.ok(c.checks.length>=3&&c.options.length>=3);assert.ok(c.options[c.answer]);assert.ok(c.explanation&&c.next&&c.evidence.length>=2);assert.ok(c.evidence.every(i=>c.checks[i]&&c.checks[i][1]));}
console.log('PASS:',scenarios.length,'evidence-based diagnostic scenarios and lesson links.');
