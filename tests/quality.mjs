import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const Q=vm.runInNewContext(fs.readFileSync('app/quality.js','utf8')+'\nAcademyQuality');
const normal=Q.subnet('192.168.10.130','26');
assert.equal(normal.network,'192.168.10.128');assert.equal(normal.broadcast,'192.168.10.191');assert.equal(normal.first,'192.168.10.129');assert.equal(normal.last,'192.168.10.190');assert.equal(normal.usable,62);
for(const input of ['', '24.5','-1','33','NaN','1e1','Infinity','  '])assert.equal(Q.subnet('192.168.10.130',input),null,input);
for(const input of ['','256.1.1.1','1.2.3','1.2.3.4.5','1.2.-3.4','1.2.3.4x'])assert.equal(Q.subnet(input,'24'),null,input);
for(let p=0;p<=32;p++){
 const r=Q.subnet('192.168.10.130',String(p));assert.equal(r.total,2**(32-p));assert.equal(r.usable,p>=31?r.total:r.total-2);
 assert.equal(r.broadcast===null,p>=31);
}
assert.equal(Q.subnet('192.168.10.130','31').last,'192.168.10.131');
assert.equal(Q.subnet('192.168.10.130','32').first,'192.168.10.130');
assert.equal(Q.subnet('203.0.113.1','0').network,'0.0.0.0');
assert.equal(Q.percent(1,1527),0.1);assert.equal(Q.percent(1527,1527),100);
for(let p=0;p<=32;p++)assert.equal(Q.ipv4Mask(Q.subnet('192.0.2.5',p).mask),p);
for(const bad of ['255.0.255.0','255.255.255.256','255.254.255.0','255.255.254.2','255.255.0'])assert.equal(Q.ipv4Mask(bad),null);
assert.equal(Q.normalizeCommand('sudo -l'),'sudo -l');
assert.equal(Q.normalizeCommand('sudo apt update'),'apt update');
assert.equal(Q.commandOutput({'select id from devices;':'rows'},'SELECT id FROM devices'),'rows');
assert.equal(Q.commandOutput({'sudo -l':'permitted commands'},'sudo -l'),'permitted commands');
console.log('PASS: both IPv4 calculators share strict validation, every prefix /0–/32, RFC 3021 and progress rounding.');
const baseline={user:'alice',device:'managed',location:'office',app:'standard',risk:'low',ca:true,registered:true,completed:true};
assert.equal(Q.signIn(baseline).state,'allowed');
for(const patch of [{registered:false},{completed:false},{risk:'high'},{location:'risky'}])assert.equal(Q.signIn({...baseline,...patch}).state,'pending');
for(const patch of [{user:'disabled'},{device:'unmanaged'},{device:'noncompliant'},{device:'unmanaged',app:'sensitive',ca:false}])assert.equal(Q.signIn({...baseline,...patch}).state,'blocked');
assert.equal(Q.signIn({...baseline,ca:false,registered:false,completed:false}).state,'allowed');
let n=0;
for(const user of ['alice','disabled'])for(const device of ['managed','noncompliant','unmanaged'])for(const location of ['office','home','risky'])for(const app of ['standard','sensitive'])for(const risk of ['low','high'])for(const ca of [false,true])for(const registered of [false,true])for(const completed of [false,true]){
 const r=Q.signIn({user,device,location,app,risk,ca,registered,completed});
 if(r.state==='allowed')assert.ok(user!=='disabled'&&risk==='low'&&location!=='risky'&&(!ca||(device==='managed'&&registered&&completed))&&(app!=='sensitive'||device==='managed'));
 n++;
}
console.log('PASS:',n,'identity policy combinations; no premature allowed state.');
class Storage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
const old=new Storage(),fresh=new Storage(),values={done:[41],quiz:[41],lab:[41],rooms:['net-detective:1'],bookmarks:[3],checklists:{'1-2':true},simple:false,hdrMin:true,packetMotion:false,theme:'light',builderSolved:[1,8],builderChallenge:8,fulltimeWeekV2:3,fulltimeEvidenceV2:[1,2],courseAssessment:{'CERT:CCNA 200-301':{correct:10,total:12},SA101:{correct:9,total:10,best:{correct:9,total:10},attempts:1,lastAt:12345,lastIds:[41]}},certChecks:{'CCNA 200-301':[0]},review:{41:{stage:1,due:12345}},interviewScores:{0:'own'},interviewPractice:[0]};
for(const [k,v] of Object.entries(values))old.setItem(Q.PREFIX+k,JSON.stringify(v));
old.setItem('unrelated-key','keep');
const backup=Q.snapshot(old),v=Q.parseBackup(JSON.parse(JSON.stringify(backup)));
assert.deepEqual(JSON.parse(JSON.stringify(v)),values);
fresh.setItem(Q.PREFIX+'done','[999]');fresh.setItem(Q.PREFIX+'caseProgress','[1]');fresh.setItem('unrelated-key','keep');
Q.replace(fresh,v);assert.equal(fresh.getItem(Q.PREFIX+'caseProgress'),null);assert.equal(fresh.getItem('unrelated-key'),'keep');assert.equal(fresh.getItem(Q.PREFIX+'checklists'),'{"1-2":true}');
Q.reset(fresh);assert.equal(fresh.getItem(Q.PREFIX+'checklists'),null);assert.equal(fresh.getItem(Q.PREFIX+'builderSolved'),null);assert.equal(fresh.getItem(Q.PREFIX+'theme'),'"light"');assert.equal(fresh.getItem('unrelated-key'),'keep');
assert.deepEqual(JSON.parse(JSON.stringify(Q.parseBackup({app:'sysadmin-academy',version:20,values:{done:[2],theme:'dark'}}))),{done:[2],theme:'dark'});
for(const bad of [{app:'other',version:20,values:{}},{app:'sysadmin-academy',version:99,values:{done:[1]}},{app:'sysadmin-academy',version:21,values:{done:['1']}},{app:'sysadmin-academy',version:21,values:{review:{1:{stage:99,due:0}}}},{app:'sysadmin-academy',version:21,values:{checklists:{'bad':true}}},{app:'sysadmin-academy',version:21,values:{courseAssessment:{'CERT:CCNA 200-301':{correct:10,total:12},SA101:{correct:12,total:10}}}}])assert.throws(()=>Q.parseBackup(bad));
class FailingStorage extends Storage{setItem(k,v){if(this.fail&&k===Q.PREFIX+'quiz'){this.fail=false;throw Error('quota')};super.setItem(k,v)}}
const failing=new FailingStorage();failing.setItem(Q.PREFIX+'done','[2]');failing.fail=true;assert.throws(()=>Q.replace(failing,{done:[99],quiz:[99]}));assert.equal(failing.getItem(Q.PREFIX+'done'),'[2]');assert.equal(failing.getItem(Q.PREFIX+'quiz'),null);
console.log('PASS: backup/export/import/replace/reset, legacy v20, invalid nested values, unrelated storage and rollback on write failure.');
