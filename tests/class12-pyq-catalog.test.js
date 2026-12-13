"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const p=JSON.parse(fs.readFileSync(path.join(root,"data/cbse-class12-pyq.json"),"utf8")),s=JSON.parse(fs.readFileSync(path.join(root,"data/cbse-class12-model-papers.json"),"utf8"));
assert.equal(p.kind,"cbse-class12-pyq-catalog");assert.equal(p.classId,"12");assert.equal(p.records.length,25);assert.equal(new Set(p.records.map(x=>x.id)).size,25);assert.equal(p.subjects.length,5);
for(const r of p.records){assert.ok(p.subjects.some(x=>x.id===r.subjectId));const u=new URL(r.paperUrl);assert.equal(u.protocol,"https:");assert.equal(u.hostname,"www.cbse.gov.in");assert.ok(/\.(zip|pdf)$/i.test(u.pathname));}
assert.equal(s.kind,"cbse-class12-official-sqp-reference-catalog");assert.equal(s.subjects.length,5);assert.equal(s.generationTarget.totalPapers,125);assert.equal(s.generationTarget.generatedCount,0);
for(const r of s.subjects)for(const v of [r.sampleQuestionPaperUrl,r.markingSchemeUrl]){const u=new URL(v);assert.equal(u.protocol,"https:");assert.equal(u.hostname,"cbseacademic.nic.in");assert.ok(u.pathname.endsWith(".pdf"));}
const page=fs.readFileSync(path.join(root,"class12-assessment-library.html"),"utf8");assert.match(page,/class12-assessment-library\.js/);assert.match(page,/c12PyqList/);
console.log("Class 12 PYQ/SQP production catalogue checks passed.");