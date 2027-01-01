import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const ctx=vm.createContext({});
const lessons=fs.readFileSync('lessons.js','utf8'),curriculum=fs.readFileSync('curriculum.js','utf8'),app=fs.readFileSync('app.js','utf8'),experience=fs.readFileSync('experience.js','utf8');
const term=app.slice(app.indexOf('const TERM_OUTPUT='),app.indexOf('function renderCmdGuide'));
const commandSetup=experience.slice(experience.indexOf('const commands='),experience.indexOf('const originalOpen='));
vm.runInContext(lessons+'\n'+curriculum+'\n'+term+'\n'+commandSetup+'\n globalThis.result={LESSONS,TRACKS,LEARNING_ORDER,PREREQ,TERM_OUTPUT};',ctx);
const {LESSONS:L,TRACKS:T,LEARNING_ORDER:O,PREREQ:P,TERM_OUTPUT:C}=ctx.result;
assert.equal(L.length,O.length);assert.equal(new Set(O).size,L.length);assert.equal(new Set(L.map(l=>l.id)).size,L.length);
const unknown=[];for(const l of L){assert.ok(T.some(t=>t.id===l.track));assert.ok(l.quiz.opts[l.quiz.a]);assert.ok(l.concepts.length>=3);const n=l.nodes||T.find(t=>t.id===l.track).nodes;for(const s of l.steps){assert.ok(s.from>=0&&s.from<n.length&&s.to>=0&&s.to<n.length,l.title)}for(const c of l.lab.goal){if(!Object.hasOwn(C,c.toLowerCase()))unknown.push([l.id,c]);}}
assert.deepEqual(unknown,[]);for(const [id,parents] of Object.entries(P))for(const parent of parents)assert.ok(O.indexOf(parent)<O.indexOf(+id),'Prerequisite order: '+parent+' before '+id);
console.log('PASS:',L.length,'lessons, all command goals mapped, valid diagram actors, quiz indices and prerequisite order.');
