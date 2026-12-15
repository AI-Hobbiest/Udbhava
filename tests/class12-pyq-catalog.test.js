"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const p=JSON.parse(fs.readFileSync(path.join(root,"data/cbse-class12-pyq.json"),"utf8"));
const s=JSON.parse(fs.readFileSync(path.join(root,"data/cbse-class12-model-papers.json"),"utf8"));
const registry=JSON.parse(fs.readFileSync(path.join(root,"data/exam-papers/published-model-paper-catalogues.json"),"utf8"));
assert.equal(p.kind,"cbse-class12-pyq-catalog");assert.equal(p.classId,"12");assert.equal(p.records.length,25);assert.equal(new Set(p.records.map(x=>x.id)).size,25);assert.equal(p.subjects.length,5);
for(const r of p.records){assert.ok(p.subjects.some(x=>x.id===r.subjectId));const u=new URL(r.paperUrl);assert.equal(u.protocol,"https:");assert.equal(u.hostname,"www.cbse.gov.in");assert.ok(/\.(zip|pdf)$/i.test(u.pathname));}
assert.equal(s.kind,"cbse-class12-official-sqp-reference-catalog");assert.equal(s.subjects.length,5);assert.equal(s.generationTarget.totalPapers,125);assert.equal(s.generationTarget.generatedCount,0);
for(const r of s.subjects)for(const v of [r.sampleQuestionPaperUrl,r.markingSchemeUrl]){const u=new URL(v);assert.equal(u.protocol,"https:");assert.equal(u.hostname,"cbseacademic.nic.in");assert.ok(u.pathname.endsWith(".pdf"));}
assert.equal(registry.kind,"published-model-paper-catalogue-registry");
const entries=registry.catalogues.filter(x=>x.classId==="12");assert.equal(entries.length,3);
for(const entry of entries){
 const c=JSON.parse(fs.readFileSync(path.join(root,entry.catalogueUrl.replace(/^\.\//,"")),"utf8"));assert.equal(c.classId,"12");
 if(entry.catalogueType==="official-sqp"){assert.equal(c.subjects.length,5);for(const subject of c.subjects){for(const url of [subject.sampleQuestionPaperUrl,subject.markingSchemeUrl]){const u=new URL(url);assert.equal(u.hostname,"cbseacademic.nic.in");assert.ok(u.pathname.endsWith(".pdf"));}}}
 else{assert.equal(c.paperCount,25);assert.equal(c.papers.length,25);for(const paper of c.papers)assert.ok(paper.pdfUrl.startsWith(entry.pdfRoot)&&paper.pdfUrl.endsWith(".pdf")&&!paper.pdfUrl.includes(".."));}
}
const page=fs.readFileSync(path.join(root,"pyq-library.html"),"utf8"),script=fs.readFileSync(path.join(root,"js/pyq-library.js"),"utf8");
const pyqRegistry=JSON.parse(fs.readFileSync(path.join(root,"data/exam-papers/pyq-catalogue-registry.json"),"utf8"));
assert.equal(pyqRegistry.kind,"cbse-pyq-catalogue-registry");assert.ok(pyqRegistry.catalogues.some(x=>x.classId==="10"&&x.pdfManifestUrl));assert.ok(pyqRegistry.catalogues.some(x=>x.classId==="12"&&!x.pdfManifestUrl));
assert.ok(page.includes('id="pyqSubject"')&&page.includes('id="pyqYear"')&&page.includes('id="pyqExam"')&&page.includes('id="pyqList"'));
assert.ok(page.includes("./js/pyq-library.js")&&!page.includes("class12-assessment-library.js"));
assert.ok(script.includes('cbse-class"+encodeURIComponent(activeClass)+"-pyq.json')&&script.includes("safeOfficialUrl")&&script.includes("safeLocalPdf")&&script.includes("pyq-catalogue-registry.json")&&script.includes("entry.pdfManifestUrl")&&!script.includes('activeClass==="10"'));
const practice=fs.readFileSync(path.join(root,"js/exam-paper-self-study.js"),"utf8");
assert.ok(practice.includes("renderPublishedModelPaperHub")&&!practice.includes("renderClass12ExamHub"));
assert.ok(practice.includes("published-model-paper-catalogues.json")&&practice.includes('entry.catalogueType==="official-sqp"'));
assert.ok(!fs.existsSync(path.join(root,"class12-assessment-library.html"))&&!fs.existsSync(path.join(root,"js/class12-assessment-library.js")));
console.log("Shared assessment checks passed: one PYQ renderer, registry-driven published model papers, 25 Mathematics + 25 Physics PDFs, no Class 12-specific UI module.");
