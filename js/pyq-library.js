/* Shared CBSE previous-year paper library. Class-specific differences live only in catalogues. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
let catalogue=null;
function addOption(select,value,label){const option=document.createElement("option");option.value=value;option.textContent=label;select.appendChild(option);}
function safeOfficialUrl(value){
 try{const u=new URL(value);return u.protocol==="https:"&&u.hostname==="www.cbse.gov.in"&&/^\/cbsenew\/(question-paper|marking-scheme)\//i.test(u.pathname)&&/\.(zip|pdf)$/i.test(u.pathname);}
 catch(_){return false;}
}
function link(url,label){
 const a=document.createElement("a");a.className="pyq-link";a.href=url;a.textContent=label;
 a.target="_blank";a.rel="noopener noreferrer";return a;
}
function isOfficialPdf(url){
 try{return new URL(url).pathname.toLowerCase().endsWith(".pdf");}catch(_){return false;}
}
function safeModelPdf(value,root){
 return typeof value==="string"&&typeof root==="string"&&value.startsWith(root)&&value.endsWith(".pdf")&&!value.includes("..")&&!/[\\\\]/.test(value)&&!value.startsWith("/");
}
function modelLink(url,label){
 const a=document.createElement("a");a.href=url;a.textContent=label;a.target="_blank";a.rel="noopener noreferrer";return a;
}
async function renderPublishedModelPapers(activeClass){
 const section=$("pyqModelPapersSection"),list=$("pyqModelPapersList"),status=$("pyqModelPapersStatus");
 if(!section||!list||!status)return;
 try{
  const response=await fetch("./data/exam-papers/published-model-paper-catalogues.json",{cache:"no-store"});
  if(!response.ok)throw Error("Published model-paper registry is unavailable.");
  const registry=await response.json();
  if(!registry||registry.kind!=="published-model-paper-catalogue-registry"||!Array.isArray(registry.catalogues))throw Error("Published model-paper registry failed validation.");
  const entries=registry.catalogues.filter(item=>String(item.classId)===String(activeClass)&&item.enabled!==false);
  if(!entries.length){section.hidden=true;return;}
  list.replaceChildren();let total=0;
  for(const entry of entries){
   if(typeof entry.catalogueUrl!=="string"||!entry.catalogueUrl.startsWith("./data/")||entry.catalogueUrl.includes(".."))throw Error("A model-paper catalogue path is invalid.");
   const catalogueResponse=await fetch(entry.catalogueUrl,{cache:"no-store"});
   if(!catalogueResponse.ok)throw Error("A published model-paper catalogue is unavailable.");
   const data=await catalogueResponse.json();
   if(String(data.classId)!==String(activeClass))throw Error("A model-paper catalogue belongs to a different class.");
   const group=document.createElement("section");group.className="pyq-model-group";
   const heading=document.createElement("h3");heading.textContent=entry.subjectTitle||entry.subjectId;
   const grid=document.createElement("div");grid.className="pyq-model-grid";
   if(entry.catalogueType==="official-sqp"){
    if(!Array.isArray(data.subjects)||!data.subjects.length)throw Error("The official sample-paper catalogue is invalid.");
    data.subjects.forEach(subject=>{
     const card=document.createElement("article");card.className="pyq-model-card";
     const title=document.createElement("strong");title.textContent=subject.subjectName||subject.subjectId;
     const meta=document.createElement("small");meta.textContent=(subject.academicYear||data.academicSession||"")+(subject.format?.totalMarks?" · "+subject.format.totalMarks+" marks":"");
     const actions=document.createElement("div");actions.className="pyq-model-actions";
     for(const item of [{url:subject.sampleQuestionPaperUrl,label:"Sample paper PDF"},{url:subject.markingSchemeUrl,label:"Marking scheme PDF"}]){
      let valid=false;try{const u=new URL(item.url);valid=u.protocol==="https:"&&u.hostname==="cbseacademic.nic.in"&&u.pathname.startsWith("/web_material/SQP/")&&u.pathname.endsWith(".pdf");}catch(_){}
      if(valid)actions.appendChild(modelLink(item.url,item.label));
     }
     card.append(title,meta,actions);grid.appendChild(card);total++;
    });
   }else{
    if(!Array.isArray(data.papers)||!data.papers.length||Number(data.paperCount)!==data.papers.length||!safeModelPdf(data.papers[0].pdfUrl,entry.pdfRoot))throw Error("A model-paper catalogue failed validation.");
    data.papers.slice().sort((a,b)=>Number(a.paperNumber)-Number(b.paperNumber)).forEach(paper=>{
     if(!safeModelPdf(paper.pdfUrl,entry.pdfRoot))throw Error("A model-paper PDF path failed validation.");
     const card=document.createElement("article");card.className="pyq-model-card";
     const title=document.createElement("strong");title.textContent=paper.title||("Model Paper "+paper.paperNumber);
     const meta=document.createElement("small");meta.textContent=(paper.totalQuestions||"")+" questions · "+(paper.totalMarks||data.totalMarks||entry.totalMarks||"")+" marks · "+(paper.durationMinutes||data.durationMinutes||entry.durationMinutes||"")+" minutes";
     const actions=document.createElement("div");actions.className="pyq-model-actions";actions.appendChild(modelLink(paper.pdfUrl,"Open paper PDF"));
     card.append(title,meta,actions);grid.appendChild(card);total++;
    });
   }
   group.append(heading,grid);list.appendChild(group);
  }
  section.hidden=total===0;status.textContent=total+" published model-paper documents available for Class "+activeClass+".";
 }catch(error){section.hidden=false;list.replaceChildren();status.textContent=error.message||"Unable to load published model papers.";}
}
function render(){
 if(!catalogue)return;
 const subject=$("pyqSubject").value,year=$("pyqYear").value,exam=$("pyqExam").value;
 const rows=catalogue.records.filter(r=>(subject==="all"||r.subjectId===subject)&&(year==="all"||String(r.year)===year)&&(exam==="all"||r.examType===exam));
 const list=$("pyqList");list.replaceChildren();
 $("pyqCount").textContent=rows.length+" paper records · official CBSE archive packages linked directly · Class "+catalogue.classId;
 if(!rows.length){const empty=document.createElement("p");empty.className="pyq-empty";empty.textContent="No verified papers match these filters.";list.appendChild(empty);return;}
 rows.slice().sort((a,b)=>Number(b.year)-Number(a.year)||String(a.subjectName).localeCompare(String(b.subjectName))).forEach(item=>{
  const card=document.createElement("article");card.className="pyq-item";
  const meta=document.createElement("div");meta.className="pyq-meta";meta.textContent=item.year+" · "+(item.examType||"Board examination")+" · Subject code "+(item.subjectCode||"—");
  const title=document.createElement("h3");title.textContent=item.subjectName||catalogue.subjects.find(s=>s.id===item.subjectId)?.name||item.subjectId;
  const format=document.createElement("span");format.className="pyq-format";format.textContent="OFFICIAL CBSE SOURCE";
  const note=document.createElement("p");
  note.textContent=item.paperNote||item.importNote||(item.paperFormat==="PDF"?"Official CBSE question paper supplied as a direct PDF.":"Open the original question-paper package from the official CBSE archive.");
  const actions=document.createElement("div");actions.className="pyq-actions";
  if(safeOfficialUrl(item.paperUrl)){
   actions.appendChild(link(item.paperUrl,isOfficialPdf(item.paperUrl)?"Open official CBSE question paper PDF":"Question paper package (CBSE ZIP)"));
  }
  if(safeOfficialUrl(item.markingSchemeUrl)){
   actions.appendChild(link(item.markingSchemeUrl,isOfficialPdf(item.markingSchemeUrl)?"Open official marking scheme PDF":"Official marking scheme (CBSE ZIP)"));
  }
  if(!actions.children.length){
   const unavailable=document.createElement("p");unavailable.className="pyq-review-note";
   unavailable.textContent="Official CBSE package links are not available for this catalogue record.";
   card.appendChild(unavailable);
  }
  card.append(meta,title,format,note,actions);
  if(item.schemeNote){const scheme=document.createElement("p");scheme.className="pyq-note";scheme.textContent=item.schemeNote;card.appendChild(scheme);}
  const sourceNote=document.createElement("p");sourceNote.className="pyq-source-note";
  sourceNote.textContent="Source: "+(catalogue.source||"Central Board of Secondary Education (CBSE)")+" · Class "+catalogue.classId+" · "+item.year+" "+(item.examType||"");
  card.appendChild(sourceNote);
  list.appendChild(card);
 });
}
async function init(){
 try{
  const session=window.C10StudentAuth&&typeof window.C10StudentAuth.restoreSession==="function"?await window.C10StudentAuth.restoreSession():null;
  const activeClass=String(window.C10StudyViewerClassId||session&&session.classId||"");
  renderPublishedModelPapers(activeClass);
  if(!["10","12"].includes(activeClass))throw Error("The shared CBSE paper library is available for supported CBSE classes only.");
  const registryResponse=await fetch("./data/exam-papers/pyq-catalogue-registry.json",{cache:"no-store"});
  if(!registryResponse.ok)throw Error("The CBSE paper catalogue registry is unavailable.");
  const registry=await registryResponse.json();
  if(!registry||registry.kind!=="cbse-pyq-catalogue-registry"||!Array.isArray(registry.catalogues))throw Error("The CBSE paper catalogue registry failed validation.");
  const entry=registry.catalogues.find(item=>String(item.classId)===activeClass&&item.enabled!==false);
  if(!entry||typeof entry.catalogueUrl!=="string"||!entry.catalogueUrl.startsWith("./data/")||entry.catalogueUrl.includes(".."))throw Error("No CBSE paper catalogue is configured for this class.");
  const response=await fetch(entry.catalogueUrl,{cache:"no-store"});
  if(!response.ok)throw Error("The CBSE paper catalogue is unavailable.");
  catalogue=await response.json();
  if(!catalogue||!/^cbse-class\d+-pyq-catalog$/.test(String(catalogue.kind||""))||String(catalogue.classId)!==activeClass||!Array.isArray(catalogue.subjects)||!Array.isArray(catalogue.records)||!catalogue.records.length)throw Error("The CBSE paper catalogue failed validation.");
  const seen=new Set();
  for(const item of catalogue.records){if(!item.id||seen.has(item.id)||!catalogue.subjects.some(s=>s.id===item.subjectId)||!safeOfficialUrl(item.paperUrl)||(item.markingSchemeUrl&&!safeOfficialUrl(item.markingSchemeUrl)))throw Error("A paper catalogue record failed validation.");seen.add(item.id);}
  catalogue.subjects.forEach(s=>addOption($("pyqSubject"),s.id,s.name));
  [...new Set(catalogue.records.map(r=>String(r.year)))].sort((a,b)=>Number(b)-Number(a)).forEach(y=>addOption($("pyqYear"),y,y));
  [...new Set(catalogue.records.map(r=>r.examType).filter(Boolean))].forEach(e=>addOption($("pyqExam"),e,e));
  ["pyqSubject","pyqYear","pyqExam"].forEach(id=>$(id).addEventListener("change",render));render();
 }catch(error){$("pyqList").textContent=error.message||"Unable to load CBSE papers."; $("pyqCount").textContent="Paper library unavailable.";console.error(error);}
}
init();
})();