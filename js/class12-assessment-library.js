(()=>{"use strict";
const $=id=>document.getElementById(id);
const PYQ_URL="./data/cbse-class12-pyq.json";
const SQP_URL="./data/cbse-class12-model-papers.json";
const MATH_MODEL_URL="./data/class12-mathematics-model-papers-2026-27.json";
const PHYSICS_MODEL_URL="./data/class12-physics-model-papers-2026-27.json";
let pyq=null,sqp=null,mathModels=null,physicsModels=null;
function option(select,value,label){const o=document.createElement("option");o.value=value;o.textContent=label;select.appendChild(o);}
function archiveUrl(url){try{const u=new URL(url);return u.protocol==="https:"&&u.hostname==="www.cbse.gov.in"&&u.pathname.startsWith("/cbsenew/question-paper/")&&/\.(zip|pdf)$/i.test(u.pathname);}catch(_){return false;}}
function sampleUrl(url){try{const u=new URL(url);return u.protocol==="https:"&&u.hostname==="cbseacademic.nic.in"&&u.pathname.startsWith("/web_material/SQP/ClassXII_2026_27/")&&u.pathname.toLowerCase().endsWith(".pdf");}catch(_){return false;}}
function modelUrl(url){return typeof url==="string"&&url.startsWith("./assets/class12-model-papers/mathematics/")&&url.toLowerCase().endsWith(".pdf")&&!url.includes("..");}
function physicsModelUrl(url){return typeof url==="string"&&url.startsWith("./assets/class12-model-papers/physics/")&&url.toLowerCase().endsWith(".pdf")&&!url.includes("..");}
function link(url,label,secondary=false){if(!url)return null;const a=document.createElement("a");a.className="assess-link"+(secondary?" secondary":"");a.href=url;a.textContent=label;a.target="_blank";a.rel="noopener noreferrer";return a;}
function renderPyq(){
 const subject=$("c12Subject").value,year=$("c12Year").value,exam=$("c12Exam").value;
 const rows=pyq.records.filter(r=>(subject==="all"||r.subjectId===subject)&&(year==="all"||r.year===year)&&(exam==="all"||r.examType===exam));
 const list=$("c12PyqList");list.replaceChildren();
 $("c12PyqCount").textContent=rows.length+" official archive packages · source: CBSE";
 rows.slice().sort((a,b)=>Number(b.year)-Number(a.year)||a.subjectName.localeCompare(b.subjectName)).forEach(r=>{
  const card=document.createElement("article");card.className="assess-item";
  const meta=document.createElement("div");meta.className="assess-meta";meta.textContent=r.year+" · "+r.examType+" · Subject code "+r.subjectCode;
  const title=document.createElement("h3");title.textContent=r.subjectName;
  const note=document.createElement("p");note.textContent=r.paperFormat==="PDF"?"Original CBSE Class XII question paper supplied as a direct PDF by CBSE.":"Original CBSE Class XII question-paper ZIP package containing the available PDF paper sets.";
  const actions=document.createElement("div");actions.className="assess-actions";
  if(archiveUrl(r.paperUrl))actions.appendChild(link(r.paperUrl,r.paperFormat==="PDF"?"Open CBSE question paper PDF":"Open CBSE question paper ZIP"));
  card.append(meta,title,note,actions);list.appendChild(card);
 });
}
function renderSqp(){
 const list=$("c12SqpList");list.replaceChildren();
 sqp.subjects.forEach(s=>{
  const card=document.createElement("article");card.className="assess-item";
  const meta=document.createElement("div");meta.className="assess-meta";meta.textContent=s.academicYear+" · Subject code "+s.subjectCode+" · "+s.format.totalMarks+" marks";
  const title=document.createElement("h3");title.textContent=s.subjectName;
  const note=document.createElement("p");note.textContent=s.format.totalQuestions+" questions · "+s.format.durationMinutes/60+" hours · "+s.format.questionFormat;
  const actions=document.createElement("div");actions.className="assess-actions";
  if(sampleUrl(s.sampleQuestionPaperUrl))actions.appendChild(link(s.sampleQuestionPaperUrl,"CBSE sample paper PDF"));
  if(sampleUrl(s.markingSchemeUrl))actions.appendChild(link(s.markingSchemeUrl,"Marking scheme PDF",true));
  card.append(meta,title,note,actions);list.appendChild(card);
 });
}
function renderGeneratedMath(){
 const list=$("c12GeneratedMathList");list.replaceChildren();
 const papers=mathModels.papers.slice().sort((a,b)=>a.paperNumber-b.paperNumber);
 papers.forEach(p=>{
  const card=document.createElement("article");card.className="assess-item";
  const meta=document.createElement("div");meta.className="assess-meta";meta.textContent="Paper "+String(p.paperNumber).padStart(2,"0")+" · 38 questions · 80 marks · 3 hours";
  const title=document.createElement("h3");title.textContent=p.title;
  const note=document.createElement("p");note.textContent="Original ExamGuru practice set · Sections A–E · internal choices follow the 2026–27 blueprint.";
  const actions=document.createElement("div");actions.className="assess-actions";
  if(modelUrl(p.pdfUrl))actions.appendChild(link(p.pdfUrl,"Open student paper PDF"));
  card.append(meta,title,note,actions);list.appendChild(card);
 });
}
function renderGeneratedPhysics(){
 const list=$("c12GeneratedPhysicsList");list.replaceChildren();
 const papers=physicsModels.papers.slice().sort((a,b)=>a.paperNumber-b.paperNumber);
 papers.forEach(p=>{
  const card=document.createElement("article");card.className="assess-item";
  const meta=document.createElement("div");meta.className="assess-meta";meta.textContent="Paper "+String(p.paperNumber).padStart(2,"0")+" · 33 questions · 70 marks · 3 hours";
  const title=document.createElement("h3");title.textContent=p.title;
  const note=document.createElement("p");note.textContent="Original ExamGuru Physics practice set · Sections A–E · six internal choices follow the CBSE 2026–27 structure.";
  const actions=document.createElement("div");actions.className="assess-actions";
  if(physicsModelUrl(p.pdfUrl))actions.appendChild(link(p.pdfUrl,"Open student paper PDF"));
  card.append(meta,title,note,actions);list.appendChild(card);
 });
}
async function init(){
 try{
  const session=window.C10StudentAuth&&typeof window.C10StudentAuth.restoreSession==="function"?await window.C10StudentAuth.restoreSession():null;
  const activeClass=String(window.C10StudyViewerClassId||session&&session.classId||"");
  if(activeClass!=="12")return;
  const c10=document.getElementById("class10PyqContent"),c12=document.getElementById("class12PyqContent");
  if(c10)c10.style.display="none";if(c12){c12.classList.remove("class12-only");c12.style.display="grid";}

  const [a,b,c,d]=await Promise.all([
   fetch(PYQ_URL,{cache:"no-store"}),
   fetch(SQP_URL,{cache:"no-store"}),
   fetch(MATH_MODEL_URL,{cache:"no-store"}),
   fetch(PHYSICS_MODEL_URL,{cache:"no-store"})
  ]);
  if(!a.ok||!b.ok||!c.ok||!d.ok)throw Error("One or more assessment catalogue files are unavailable");
  pyq=await a.json();sqp=await b.json();mathModels=await c.json();physicsModels=await d.json();
  if(pyq.kind!=="cbse-class12-pyq-catalog"||pyq.classId!=="12"||!Array.isArray(pyq.records))throw Error("Class XII PYQ catalog is invalid");
  if(sqp.kind!=="cbse-class12-official-sqp-reference-catalog"||!Array.isArray(sqp.subjects))throw Error("Class XII sample-paper catalog is invalid");
  if(mathModels.kind!=="examguru-class12-mathematics-model-paper-catalog"||mathModels.paperCount!==25||!Array.isArray(mathModels.papers)||mathModels.papers.length!==25)throw Error("ExamGuru Mathematics paper catalogue is invalid");
  if(physicsModels.kind!=="examguru-class12-physics-model-paper-catalog"||physicsModels.paperCount!==25||!Array.isArray(physicsModels.papers)||physicsModels.papers.length!==25)throw Error("ExamGuru Physics paper catalogue is invalid");
  pyq.subjects.forEach(s=>option($("c12Subject"),s.id,s.name));
  [...new Set(pyq.records.map(r=>r.year))].sort((a,b)=>Number(b)-Number(a)).forEach(y=>option($("c12Year"),y,y));
  [...new Set(pyq.records.map(r=>r.examType))].forEach(e=>option($("c12Exam"),e,e));
  ["c12Subject","c12Year","c12Exam"].forEach(id=>$(id).addEventListener("change",renderPyq));
  renderPyq();renderSqp();renderGeneratedMath();renderGeneratedPhysics();
 }catch(e){
  $("c12PyqList").textContent="Unable to load the Class XII archive catalogue.";
  $("c12SqpList").textContent="Unable to load the Class XII sample-paper catalogue.";
  const generated=$("c12GeneratedMathList");if(generated)generated.textContent="Unable to load the ExamGuru Mathematics paper catalogue.";
  const physics=$("c12GeneratedPhysicsList");if(physics)physics.textContent="Unable to load the ExamGuru Physics paper catalogue.";
  $("c12PyqCount").textContent="Catalogue error: "+e.message;
  console.error(e);
 }
}
init();
})();