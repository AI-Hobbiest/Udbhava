/* Subject-neutral student/parent-facing timed exam practice. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
let profile=null,profileId="",defaultProfileId="",blueprint=null,bank=null,paper=null,answers={},remaining=0,tick=null,submitted=false,paperHistory=[],assignedPaper=null,currentStudent=null,resumeAttempt=null,savedSelfStudyPaper=null,class12PracticeContext=null;
async function resolveStudentSession(){
 if(window.C10StudyViewerRole==="student"&&String(window.C10StudyViewerClassId||""))return{role:"student",classId:String(window.C10StudyViewerClassId),studentId:"admin-preview-student"};
 if(window.C10StudentAuth&&typeof window.C10StudentAuth.restoreSession==="function"){
  try{
   const restored=await window.C10StudentAuth.restoreSession();
   return restored&&restored.role==="student"?restored:null;
  }catch(_){return null;}
 }
 try{
  const saved=JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null");
  if(saved&&typeof saved.username==="string"&&saved.role!=="parent"){
   return{...saved,role:"student",classId:String(saved.classId||"")};
  }
 }catch(_){}
 return null;
}

const HISTORY_KEY="eg_exam_paper_history_v1",HISTORY_LIMIT=50,PROFILE_REGISTRY_URL="./data/exam-papers/profile-registry.json";
function storageKey(base){
 if(!profileId||profileId===defaultProfileId)return base;
 return base+"_"+profileId.replace(/[^a-z0-9_-]/gi,"_");
}
/* Large recovery snapshots use the resilient same-tab adapter. The 50-paper
   repeat history below intentionally remains localStorage-only and durable. */
let recoveryUsingSession=false;
function readRecoveryRecord(base){
 try{
  const memory=window.ExamGuruBrowserMemory;
  return memory?memory.getItem(storageKey(base)):localStorage.getItem(storageKey(base));
 }catch(_){return null;}
}
function saveRecoveryRecord(base,value){
 try{
  const key=storageKey(base),raw=JSON.stringify(value),memory=window.ExamGuruBrowserMemory;
  if(memory){
   const saved=memory.setItem(key,raw);
   return{saved:!!saved,mode:memory.getMode?memory.getMode():"unknown"};
  }
  localStorage.setItem(key,raw);
  return{saved:true,mode:"localStorage"};
 }catch(_){return{saved:false,mode:"unavailable"};}
}
function removeRecoveryRecord(base){
 try{
  const key=storageKey(base),memory=window.ExamGuruBrowserMemory;
  if(memory)memory.removeItem(key);else localStorage.removeItem(key);
 }catch(_){}
}
function subjectTitle(){
 return String(profile&&profile.subjectTitle||blueprint&&(blueprint.subjectTitle||blueprint.subjectName)||blueprint&&blueprint.subjectId||"");
}
function paperDisplayTitle(){
 return String(profile&&profile.title||("Class "+blueprint.classId+" · "+subjectTitle()+(blueprint.subjectCode?" ("+blueprint.subjectCode+")":"")));
}
function readPaperHistory(){
 try{
  const parsed=JSON.parse(localStorage.getItem(storageKey(HISTORY_KEY))||"[]");
  if(!Array.isArray(parsed))return[];
  return parsed.map(item=>{
   const questionIds=Array.isArray(item&&item.questionIds)?item.questionIds.map(String).filter(Boolean):[];
   const mcqQuestionIds=Array.isArray(item&&item.mcqQuestionIds)?item.mcqQuestionIds.map(String).filter(Boolean):[];
   return{paperId:String(item&&item.paperId||""),generatedAt:String(item&&item.generatedAt||""),questionIds,mcqQuestionIds,fingerprint:String(item&&item.fingerprint||JSON.stringify(questionIds))};
  }).filter(item=>item.questionIds.length&&item.fingerprint!=="[]").slice(-HISTORY_LIMIT);
 }catch(_){return[];}
}
function savePaperHistory(){try{localStorage.setItem(storageKey(HISTORY_KEY),JSON.stringify(paperHistory));return true;}catch(_){return false;}}
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function status(s){$("loadStatus").textContent=s;}
function populateProfileSelector(profiles){
 const wrap=$("profileSelectWrap"),select=$("profileSelect");
 if(!wrap||!select)return;
 const available=profiles.filter(item=>item&&item.enabled!==false);
 if(available.length<2){wrap.hidden=true;return;}
 select.innerHTML="";
 available.forEach(item=>{
  const option=document.createElement("option");
  option.value=String(item.profileId);
  option.textContent=String(item.title||("Class "+item.classId+" · "+(item.subjectTitle||item.subjectId)));
  select.appendChild(option);
 });
 select.value=profileId;
 wrap.hidden=false;
 select.addEventListener("change",()=>{
  const next=new URL(window.location.href);
  next.searchParams.set("profile",select.value);
  window.location.href=next.toString();
 },{once:true});
}

const CLASS12_SUBJECTS=[
 {id:"mathematics",title:"Mathematics",code:"041",marks:80,enabled:true,detail:"38 questions · 80 marks · 3 hours"},
 {id:"physics",title:"Physics",code:"042",marks:70,enabled:true,detail:"33 questions · 70 marks · 3 hours"},
 {id:"chemistry",title:"Chemistry",code:"043",marks:70,enabled:false,detail:"Question pool is being prepared"},
 {id:"biology",title:"Biology",code:"044",marks:70,enabled:false,detail:"Question pool is being prepared"},
 {id:"computer-science",title:"Computer Science",code:"083",marks:70,enabled:false,detail:"Question pool is being prepared"}
];
function class12SlotId(question){
 return String(question.slotId||String(question.sectionId||"")+"-"+String(question.paperQuestionNumber||"").padStart(2,"0"));
}
function class12QuestionSignature(question){
 return JSON.stringify([
  String(question.prompt||"").trim(),
  (Array.isArray(question.options)?question.options.map(option=>String(option&&option.text||"").trim()):[]),
  String(question.stimulus||"").trim(),
  (Array.isArray(question.parts)?question.parts.map(part=>String(part&&part.prompt||"").trim()):[]),
  (Array.isArray(question.alternatives)?question.alternatives.map(item=>String(item&&item.prompt||"").trim()):[])
 ]);
}
function class12QuestionIdentity(question){
 return String(question.questionId||"")+"::"+class12QuestionSignature(question);
}
function class12PaperFingerprint(questions){
 return questions.map(question=>String(question.questionId||"")).sort().join("|");
}
function buildClass12PhysicsBlueprint(catalogue,firstQuestions){
 const sectionIds=[...new Set(firstQuestions.map(question=>String(question.sectionId)))].sort();
 const sections=sectionIds.map(sectionId=>{
  const items=firstQuestions.filter(question=>String(question.sectionId)===sectionId);
  const numbers=items.map(question=>Number(question.paperQuestionNumber)).filter(Number.isInteger);
  return{
   sectionId,
   title:"Section "+sectionId,
   questionNumberRange:{start:Math.min(...numbers),end:Math.max(...numbers)},
   questionCount:items.length,
   totalMarks:items.reduce((sum,question)=>sum+Number(question.marks||0),0)
  };
 });
 const slotPlan=firstQuestions.map(question=>({
  slotId:class12SlotId(question),
  questionNumber:Number(question.paperQuestionNumber),
  sectionId:String(question.sectionId),
  marks:Number(question.marks),
  allowedTypes:[String(question.type)],
  chapterIds:[String(question.chapterId)],
  unitId:question.unitId||undefined,
  competency:question.competency||undefined,
  requiresInternalChoice:!!(question.alternatives&&question.alternatives.length)||(Array.isArray(question.parts)&&question.parts.some(part=>part.alternatives&&part.alternatives.length))
 }));
 return{
  schemaVersion:1,kind:"exam-paper-blueprint",
  blueprintId:String(catalogue.blueprintId||"class12-physics-2026-27"),
  title:String(catalogue.title||"CBSE Class XII Physics"),
  board:"CBSE",academicYear:String(catalogue.academicYear||"2026-27"),
  classId:"12",subjectId:"physics",subjectCode:String(catalogue.subjectCode||"042"),
  status:"ready",durationMinutes:Number(catalogue.durationMinutes),
  totalQuestions:firstQuestions.length,totalMarks:Number(catalogue.totalMarks),
  sections,slotPlan
 };
}
function renderClass12SubjectHub(){
 $("profileTitle").textContent="Class 12 · Exam Paper Practice";
 $("profileDescription").textContent="Choose a subject to generate a fresh, timed CBSE-style practice paper. The same examination workspace is used for Mathematics and Physics.";
 $("profileMeta").replaceChildren();
 $("profileSelectWrap").hidden=true;
 $("startBtn").hidden=true;$("startBtn").disabled=true;
 $("loadStatus").textContent="Select Mathematics or Physics to begin. Other subject generators will appear when their question pools are ready.";
 let hub=$("class12SubjectHub");
 if(!hub){hub=document.createElement("div");hub.id="class12SubjectHub";hub.className="class12-exam-hub";$("loadStatus").insertAdjacentElement("afterend",hub);}
 hub.replaceChildren();
 const grid=document.createElement("div");grid.className="class12-subject-grid";
 CLASS12_SUBJECTS.forEach(subject=>{
  const card=document.createElement("article");card.className="class12-subject-card";
  const title=document.createElement("h3");title.textContent=subject.title+" ("+subject.code+")";
  const meta=document.createElement("p");meta.className="exam-muted";meta.textContent=subject.detail;
  const action=subject.enabled?document.createElement("a"):document.createElement("button");
  action.className="exam-btn class12-subject-action"+(subject.enabled?"":" secondary");
  action.textContent=subject.enabled?"GENERATE":"COMING SOON";
  if(subject.enabled){action.href="./exam-practice.html?subject="+encodeURIComponent(subject.id);action.setAttribute("aria-label","Generate a Class 12 "+subject.title+" paper");}
  else{action.disabled=true;action.type="button";}
  card.append(title,meta,action);grid.appendChild(card);
 });
 hub.appendChild(grid);
 const footer=document.createElement("div");footer.className="class12-library-link";
 const library=document.createElement("a");library.href="./exam-practice.html?library=class12";library.className="exam-btn secondary";library.textContent="Download / Reference Papers";
 footer.appendChild(library);hub.appendChild(footer);
}
function class12LibraryLink(){
 let link=$("class12LibraryLink");
 if(link)return link;
 link=document.createElement("a");link.id="class12LibraryLink";link.className="exam-btn secondary";
 link.href="./exam-practice.html?library=class12";link.textContent="Download / Reference Papers";
 $("startBtn").parentElement.appendChild(link);
 return link;
}
function makeClass12PracticePaper(){
 const context=class12PracticeContext;
 if(!context)throw Error("The Class 12 subject question pool is not loaded.");
 const historyFingerprints=new Set(paperHistory.map(item=>String(item.fingerprint||"")));
 const historySets=paperHistory.slice(-5).map(item=>Array.isArray(item.questionIds)?item.questionIds.map(String):[]);
 let lastError="No valid candidate was found for every paper slot.";
 const maxWindow=Math.min(5,historySets.length);
 for(let windowSize=maxWindow;windowSize>=0;windowSize--){
  const excluded=new Set(windowSize?historySets.slice(-windowSize).flat():[]);
  for(let attempt=0;attempt<150;attempt++){
   const used=new Set(),questions=[];let incomplete=false;
   for(const slot of context.slots){
    const candidates=context.candidatesBySlot[slot.slotId]||[];
    const pool=candidates.filter(candidate=>{
     const identity=class12QuestionIdentity(candidate);
     return !used.has(String(candidate.questionId))&&!excluded.has(identity);
    });
    const fallback=pool.length?pool:candidates.filter(candidate=>!used.has(String(candidate.questionId)));
    if(!fallback.length){incomplete=true;lastError="The question pool cannot fill slot "+slot.slotId+" without duplicating a question.";break;}
    const selected=fallback[Math.floor(Math.random()*fallback.length)];
    const question=JSON.parse(JSON.stringify(selected));
    question.sectionId=slot.sectionId;
    question.paperQuestionNumber=slot.questionNumber;
    question.slotId=slot.slotId;
    question.marks=slot.marks;
    if(!question.unitId&&slot.unitId)question.unitId=slot.unitId;
    questions.push(question);
    used.add(String(question.questionId));
   }
   if(incomplete)continue;
   questions.sort((a,b)=>Number(a.paperQuestionNumber)-Number(b.paperQuestionNumber));
   const fingerprint=class12PaperFingerprint(questions);
   if(historyFingerprints.has(fingerprint))continue;
   return{
    kind:"exam-paper-snapshot",class12Mode:true,
    paperId:"class12-"+context.subjectId+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),
    title:"Class XII "+context.subjectTitle+" · Generated Practice Paper",
    classId:"12",subjectId:context.subjectId,subjectCode:context.subjectCode,
    blueprintId:context.blueprint.blueprintId,academicYear:context.academicYear,
    durationMinutes:context.durationMinutes,totalQuestions:questions.length,totalMarks:context.totalMarks,
    questions,generatedAt:new Date().toISOString(),paperFingerprint:fingerprint,
    repeatProtection:{requestedWindow:5,appliedWindow:windowSize}
   };
  }
 }
 throw Error("A fresh paper combination could not be assembled. "+lastError);
}
async function loadClass12PracticeProfile(subjectId){
 const subject=CLASS12_SUBJECTS.find(item=>item.id===subjectId&&item.enabled);
 if(!subject)throw Error("The Class 12 "+subjectId+" generator is not enabled yet.");
 const catalogueUrl="./data/class12-"+subjectId+"-model-papers-2026-27.json";
 const bankUrl="./data/class-12-"+subjectId+".json";
 const [catalogueResponse,bankResponse,blueprintResponse]=await Promise.all([
  fetch(catalogueUrl,{cache:"no-store"}),
  fetch(bankUrl,{cache:"no-store"}),
  subjectId==="mathematics"?fetch("./data/class12-mathematics-blueprint.json",{cache:"no-store"}):Promise.resolve(null)
 ]);
 if(!catalogueResponse.ok||!bankResponse.ok||(blueprintResponse&&!blueprintResponse.ok))throw Error("The published Class 12 question pool or paper blueprint is unavailable.");
 const catalogue=await catalogueResponse.json(),chapterData=await bankResponse.json();
 if(!catalogue||catalogue.schemaVersion!==1||catalogue.classId!=="12"||catalogue.subjectId!==subjectId||!Array.isArray(catalogue.papers)||catalogue.paperCount!==catalogue.papers.length||catalogue.papers.length!==25)throw Error("The published Class 12 model-paper catalogue failed validation.");
 if(!Array.isArray(chapterData)||!chapterData.length)throw Error("The Class 12 chapter-wise MCQ bank is invalid.");
 const firstQuestions=catalogue.papers[0].questions;
 if(!Array.isArray(firstQuestions)||!firstQuestions.length||firstQuestions.length!==Number(catalogue.paperCount?catalogue.papers[0].questions.length:0))throw Error("The published paper has an invalid question list.");
 if(subjectId==="mathematics"){
  blueprint=await blueprintResponse.json();
  if(!blueprint||blueprint.schemaVersion!==1||blueprint.kind!=="exam-paper-blueprint"||String(blueprint.classId)!=="12"||blueprint.subjectId!=="mathematics"||blueprint.slotPlan?.length!==firstQuestions.length||Number(blueprint.totalMarks)!==Number(catalogue.totalMarks))throw Error("The Mathematics blueprint does not match the published model-paper format.");
 }else{
  blueprint=buildClass12PhysicsBlueprint(catalogue,firstQuestions);
 }
 const sourceById=new Map();
 chapterData.forEach(chapter=>(chapter.questions||[]).forEach(question=>{if(question&&question.id)sourceById.set(String(question.id),question);}));
 const candidatesBySlot={},slotDefinitions=new Map();
 if(subjectId==="mathematics"){
  blueprint.slotPlan.forEach(slot=>{
   if(!slot||!slot.slotId||!Number.isInteger(Number(slot.questionNumber))||!Array.isArray(slot.allowedTypes)||!slot.allowedTypes.length||!Number.isInteger(Number(slot.marks)))throw Error("The Mathematics blueprint contains an invalid paper slot.");
   slotDefinitions.set(String(slot.slotId),{
    slotId:String(slot.slotId),questionNumber:Number(slot.questionNumber),sectionId:String(slot.sectionId),
    marks:Number(slot.marks),allowedTypes:slot.allowedTypes.map(String),
    chapterIds:Array.isArray(slot.chapterIds)?slot.chapterIds.map(String):[],unitId:slot.unitId||null
   });
  });
 }else{
  firstQuestions.forEach(question=>{
   const slotId=class12SlotId(question);
   if(slotDefinitions.has(slotId))throw Error("The Physics model paper contains a duplicate slot.");
   slotDefinitions.set(slotId,{
    slotId,questionNumber:Number(question.paperQuestionNumber),sectionId:String(question.sectionId),
    marks:Number(question.marks),allowedTypes:[String(question.type)],chapterIds:[],unitId:question.unitId||null
   });
  });
 }
 for(const slot of slotDefinitions.values())candidatesBySlot[slot.slotId]=[];
 const seenBySlot={};
 Object.keys(candidatesBySlot).forEach(slotId=>seenBySlot[slotId]=new Set());
 for(const modelPaper of catalogue.papers){
  if(!modelPaper||!Array.isArray(modelPaper.questions)||modelPaper.questions.length!==slotDefinitions.size)throw Error("A published model paper has an inconsistent question count.");
  const inPaper=new Set();
  for(const sourceQuestion of modelPaper.questions){
   const slotId=class12SlotId(sourceQuestion),slot=slotDefinitions.get(slotId);
   if(!slot||inPaper.has(slotId)||!sourceQuestion.questionId||!sourceQuestion.prompt)throw Error("A published model paper has a missing or duplicate slot.");
   inPaper.add(slotId);
   if(Number(sourceQuestion.paperQuestionNumber)!==slot.questionNumber||String(sourceQuestion.sectionId)!==slot.sectionId||Number(sourceQuestion.marks)!==slot.marks||!slot.allowedTypes.includes(String(sourceQuestion.type)))throw Error("The published Class 12 papers do not share one consistent CBSE paper structure.");
   if(subjectId==="mathematics"&&slot.chapterIds.length&&!slot.chapterIds.includes(String(sourceQuestion.chapterId)))throw Error("A Mathematics question is outside its blueprint chapter allocation.");
   const question=JSON.parse(JSON.stringify(sourceQuestion));
   if(question.type==="mcq"){
    const match=String(question.questionId).match(/(c12(?:mat|phy)\d+q\d+)$/i);
    const source=match?sourceById.get(match[1]):null;
    if(source&&Array.isArray(question.options)){
     const correctText=String(source.options[Number(source.answer)]||"").trim();
     const correctOption=question.options.find(option=>String(option.text||"").trim()===correctText);
     if(correctOption){question.correctOptionId=String(correctOption.optionId);question.answerKey={modelAnswer:source.explanation||correctText};}
    }
   }
   const signature=class12QuestionSignature(question);
   if(!seenBySlot[slotId].has(signature)){seenBySlot[slotId].add(signature);candidatesBySlot[slotId].push(question);}
   if(subjectId==="physics"&&question.chapterId&&!slot.chapterIds.includes(String(question.chapterId)))slot.chapterIds.push(String(question.chapterId));
  }
  if(inPaper.size!==slotDefinitions.size)throw Error("A published model paper is missing one or more required slots.");
 }
 const chapterQuestionsById=new Map();
 chapterData.forEach(chapter=>{
  const chapterId=String(chapter.key||"").trim();
  if(!chapterId||!Array.isArray(chapter.questions))throw Error("A chapter in the Class 12 MCQ bank is malformed.");
  const list=[];
  chapter.questions.forEach(source=>{
   if(!source||!source.id||!Array.isArray(source.options)||source.options.length<2||!Number.isInteger(Number(source.answer))||Number(source.answer)<0||Number(source.answer)>=source.options.length)throw Error("A chapter-wise MCQ has an invalid answer mapping.");
   const normalized={
    questionId:"eg12-bank-"+subjectId+"-"+String(source.id),
    chapterId,
    type:"mcq",marks:1,prompt:String(source.question||""),
    options:source.options.map((option,index)=>({optionId:String.fromCharCode(65+index),text:String(option)})),
    correctOptionId:String.fromCharCode(65+Number(source.answer)),
    answerKey:{modelAnswer:String(source.explanation||source.options[Number(source.answer)])},
    difficulty:String(source.difficulty||"Medium").toLowerCase()==="easy"?"easy":String(source.difficulty||"").toLowerCase()==="hard"?"hard":"medium"
   };
   if(!normalized.prompt)throw Error("A chapter-wise MCQ is missing its question text.");
   list.push(normalized);
  });
  chapterQuestionsById.set(chapterId,list);
 });
 const slots=[...slotDefinitions.values()].sort((a,b)=>a.questionNumber-b.questionNumber);
 slots.forEach(slot=>{
  if(slot.allowedTypes.includes("mcq")){
   const chapters=slot.chapterIds.length?slot.chapterIds:[...new Set(candidatesBySlot[slot.slotId].map(question=>String(question.chapterId||"")).filter(Boolean))];
   chapters.forEach(chapterId=>{
    (chapterQuestionsById.get(chapterId)||[]).forEach(candidate=>{
     const signature=class12QuestionSignature(candidate);
     if(!seenBySlot[slot.slotId].has(signature)){seenBySlot[slot.slotId].add(signature);candidatesBySlot[slot.slotId].push(candidate);}
    });
   });
  }
  if(!candidatesBySlot[slot.slotId].length)throw Error("No approved questions are available for paper slot "+slot.slotId+".");
 });
 const totalMarks=slots.reduce((sum,slot)=>sum+slot.marks,0);
 if(totalMarks!==Number(catalogue.totalMarks)||slots.length!==Number(firstQuestions.length))throw Error("The generated paper structure does not match the published Class 12 marks and question totals.");
 class12PracticeContext={
  subjectId,subjectTitle:subject.title,subjectCode:subject.code,
  academicYear:String(catalogue.academicYear||"2026-27"),
  durationMinutes:Number(catalogue.durationMinutes),totalMarks:Number(catalogue.totalMarks),
  blueprint,slots,candidatesBySlot,
  lowestVariantCount:Math.min(...slots.map(slot=>candidatesBySlot[slot.slotId].length))
 };
 profile={
  profileId:"class-12-"+subjectId+"-2026-27",classId:"12",subjectId,subjectCode:subject.code,
  subjectTitle:subject.title,academicYear:class12PracticeContext.academicYear,
  title:"Class 12 · "+subject.title+" ("+subject.code+")",
  description:"Generate a fresh, mixed-format CBSE-style examination paper from the published Class 12 question pool."
 };
 profileId=profile.profileId;
 bank=null;
 $("profileSelectWrap").hidden=true;
 $("startBtn").hidden=false;$("startBtn").disabled=false;$("startBtn").textContent="GENERATE PAPER";
 renderProfileMeta();
 paperHistory=readPaperHistory();
 savedSelfStudyPaper=null;resumeAttempt=null;
 try{
  const savedPaper=JSON.parse(readRecoveryRecord("eg_exam_active_paper_v1")||"null");
  const savedState=JSON.parse(readRecoveryRecord("eg_exam_attempt_v1")||"null");
  const validSaved=savedPaper&&savedPaper.class12Mode===true&&savedPaper.subjectId===subjectId&&Array.isArray(savedPaper.questions)&&savedPaper.questions.length===blueprint.totalQuestions&&Number(savedPaper.totalMarks)===Number(blueprint.totalMarks);
  if(validSaved&&savedState&&savedPaper.paperId===savedState.paperId){savedSelfStudyPaper=savedPaper;resumeAttempt=savedState;}
 }catch(_){savedSelfStudyPaper=null;resumeAttempt=null;}
 if(savedSelfStudyPaper){
  $("startBtn").textContent="RESUME PAPER";
  status("An unfinished Class 12 attempt was found in this browser. Resume it or generate another paper after submission.");
 }else{
  const limited=subjectId==="physics"&&class12PracticeContext.lowestVariantCount<3;
  status("Ready: "+blueprint.totalQuestions+" questions · "+blueprint.totalMarks+" marks. "+(limited?"Some Physics long-answer slots currently have limited question variation. ":"")+"MCQs use the chapter-wise answer key; written responses are self-reviewed.");
 }
 class12LibraryLink();
}

async function renderPublishedModelPaperHub(classId){
 const response=await fetch("./data/exam-papers/published-model-paper-catalogues.json",{cache:"no-store"});
 if(!response.ok)return false;
 const registry=await response.json();
 if(!registry||registry.kind!=="published-model-paper-catalogue-registry"||!Array.isArray(registry.catalogues))return false;
 const entries=registry.catalogues.filter(item=>String(item.classId)===String(classId)&&item.enabled!==false);
 if(!entries.length)return false;
 $("profileTitle").textContent="CBSE · Model Papers";
 $("profileDescription").textContent="Published model-paper sets available for your class. Subject catalogues are rendered through the shared paper-library component.";
 $("profileMeta").replaceChildren();$("loadStatus").textContent="Published model papers are listed below.";
 $("profileSelectWrap").hidden=true;$("startBtn").hidden=true;$("startBtn").disabled=true;
 let hub=$("publishedModelPaperHub");
 if(!hub){hub=document.createElement("div");hub.id="publishedModelPaperHub";hub.className="class6-exam-hub";$("loadStatus").insertAdjacentElement("afterend",hub);}
 hub.replaceChildren();
 for(const entry of entries){
  const result=await fetch(entry.catalogueUrl,{cache:"no-store"});if(!result.ok)throw Error("A published model-paper catalogue is unavailable.");
  const catalog=await result.json();
  if(!catalog||String(catalog.classId)!==String(classId))throw Error("A published model-paper catalogue failed validation.");
  const section=document.createElement("section");section.className="exam-card";
  const heading=document.createElement("h3");heading.textContent=entry.subjectTitle||entry.subjectId;
  const detail=document.createElement("p");detail.className="exam-muted";
  const grid=document.createElement("div");grid.className="class6-exam-hub-grid";
  if(entry.catalogueType==="official-sqp"){
   if(!Array.isArray(catalog.subjects)||!catalog.subjects.length)throw Error("The official sample-paper catalogue is invalid.");
   detail.textContent=catalog.academicSession+" · Official CBSE sample papers and marking schemes";
   catalog.subjects.forEach(subject=>{
    const card=document.createElement("article");card.className="class6-exam-hub-card";
    const title=document.createElement("strong");title.textContent=subject.subjectName||subject.subjectId;
    const meta=document.createElement("span");meta.textContent=(subject.academicYear||catalog.academicSession)+" · Subject code "+subject.subjectCode+" · "+(subject.format?.totalMarks||"")+" marks";
    const actions=document.createElement("span");actions.style.display="flex";actions.style.gap="8px";actions.style.flexWrap="wrap";
    for(const item of [{url:subject.sampleQuestionPaperUrl,label:"Sample paper PDF"},{url:subject.markingSchemeUrl,label:"Marking scheme PDF"}]){
     let valid=false;try{const u=new URL(item.url);valid=u.protocol==="https:"&&u.hostname==="cbseacademic.nic.in"&&u.pathname.startsWith("/web_material/SQP/")&&u.pathname.endsWith(".pdf");}catch(_){}
     if(!valid)throw Error("An official sample-paper link failed validation.");
     const a=document.createElement("a");a.className="class6-exam-hub-action";a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=item.label;actions.appendChild(a);
    }
    card.append(title,meta,actions);grid.appendChild(card);
   });
  }else{
   if(!Array.isArray(catalog.papers)||!catalog.papers.length||Number(catalog.paperCount)!==catalog.papers.length)throw Error("A published model-paper catalogue failed validation.");
   detail.textContent=catalog.paperCount+" published papers · "+(entry.totalMarks||catalog.totalMarks||"")+" marks · "+(entry.durationMinutes||catalog.durationMinutes||"")+" minutes";
   catalog.papers.slice().sort((a,b)=>Number(a.paperNumber)-Number(b.paperNumber)).forEach(paper=>{
    const url=String(paper.pdfUrl||"");if(!url.startsWith(entry.pdfRoot)||!url.endsWith(".pdf")||url.includes(".."))throw Error("A published model-paper PDF path failed validation.");
    const card=document.createElement("article");card.className="class6-exam-hub-card";
    const title=document.createElement("strong");title.textContent=paper.title||("Model Paper "+paper.paperNumber);
    const meta=document.createElement("span");meta.textContent=(paper.totalQuestions||"")+" questions · "+(paper.totalMarks||catalog.totalMarks||entry.totalMarks||"")+" marks · "+(paper.durationMinutes||catalog.durationMinutes||entry.durationMinutes||"")+" minutes";
    const action=document.createElement("a");action.className="class6-exam-hub-action";action.href=url;action.target="_blank";action.rel="noopener noreferrer";action.textContent="Open student paper PDF";
    card.append(title,meta,action);grid.appendChild(card);
   });
  }
  section.append(heading,detail,grid);hub.appendChild(section);
 }
 return true;
}
function renderClass6OlympiadHub(){
 const setup=$("setup");
 $("profileTitle").textContent="Class 6 · SOF Olympiad Exam Practice";
 $("profileDescription").textContent="Choose a subject to open its SOF Level 1 full mock. The timed paper starts under the student account on the subject practice page.";
 $("profileMeta").innerHTML="";
 $("loadStatus").textContent="Available Class 6 Olympiad mock subjects are listed below.";
 $("profileSelectWrap").hidden=true;
 $("startBtn").hidden=true;
 $("startBtn").disabled=true;
 let hub=$("class6ExamHub");
 if(!hub){hub=document.createElement("div");hub.id="class6ExamHub";hub.className="class6-exam-hub";$("loadStatus").insertAdjacentElement("afterend",hub);}
 hub.innerHTML="";
 const intro=document.createElement("p");intro.className="exam-muted";intro.textContent="Open a subject, then choose “SOF full mock” in Practice mode.";
 hub.appendChild(intro);
 const cards=[
  {subject:"science-sof",title:"Science Olympiad (ISO)",detail:"SOF International Science Olympiad · Level 1"},
  {subject:"mathematics-sof",title:"Mathematics Olympiad (IMO)",detail:"SOF International Mathematics Olympiad · Level 1"},
  {subject:"english-sof",title:"English Olympiad (IEO)",detail:"SOF International English Olympiad · Level 1"}
 ];
 const grid=document.createElement("div");grid.className="class6-exam-hub-grid";
 cards.forEach(item=>{
  const card=document.createElement("a");card.className="class6-exam-hub-card";card.href="./practice.html?subject="+encodeURIComponent(item.subject);
  const title=document.createElement("strong");title.textContent=item.title;
  const detail=document.createElement("span");detail.textContent=item.detail;
  const action=document.createElement("span");action.className="class6-exam-hub-action";action.textContent="Open subject practice →";
  card.append(title,detail,action);grid.appendChild(card);
 });
 hub.appendChild(grid);
 const note=document.createElement("p");note.className="exam-muted";note.textContent="Class 6 CBSE full-paper profiles are not published in the exam registry yet. This hub shows the available Class 6 SOF mock routes only.";
 hub.appendChild(note);
}
function renderProfileMeta(){
 $("profileTitle").textContent=paperDisplayTitle();
 $("profileDescription").textContent=String(profile.description||"Timed CBSE-style examination practice with a profile-specific blueprint and approved question pool.");
 const meta=$("profileMeta");meta.innerHTML="";
 const hours=blueprint.durationMinutes/60;
 const duration=Number.isInteger(hours)?hours+" hour"+(hours===1?"":"s"):blueprint.durationMinutes+" minutes";
 [blueprint.totalMarks+" marks",duration,blueprint.totalQuestions+" questions",blueprint.academicYear].forEach(value=>{
  const span=document.createElement("span");span.textContent=value;meta.appendChild(span);
 });
 $("progress").textContent="0 / "+blueprint.totalQuestions+" answered";
 const totalSeconds=blueprint.durationMinutes*60,h=String(Math.floor(totalSeconds/3600)).padStart(2,"0"),m=String(Math.floor(totalSeconds%3600/60)).padStart(2,"0"),s=String(totalSeconds%60).padStart(2,"0");
 $("timer").textContent=h+":"+m+":"+s;
}
async function load(){
 try{
  currentStudent=await resolveStudentSession();
  if(!currentStudent||currentStudent.role!=="student")throw Error("Sign in with your student account to open exam practice.");
  const studentClassId=String(currentStudent.classId||"").trim();
  if(!studentClassId)throw Error("Your student profile is missing its class. Sign out and sign in again, or ask your Parent/Teacher to correct the account.");
  const registryResponse=await fetch(PROFILE_REGISTRY_URL,{cache:"no-store"});
  if(!registryResponse.ok)throw Error("The exam profile registry is unavailable.");
  const registry=await registryResponse.json();
  if(!registry||registry.schemaVersion!==1||registry.kind!=="exam-paper-profile-registry"||!Array.isArray(registry.profiles))throw Error("The exam profile registry is invalid.");
  defaultProfileId=String(registry.defaultProfileId||"");
  const available=registry.profiles.filter(item=>item&&item.enabled!==false&&String(item.classId)===studentClassId);
  if(!available.length){
   if(studentClassId==="6"){renderClass6OlympiadHub();return;}
   if(studentClassId==="12"){
    const params=new URLSearchParams(location.search);
    if(params.get("library")==="class12"){
     if(await renderPublishedModelPaperHub(studentClassId))return;
    }
    const selectedSubject=params.get("subject");
    if(selectedSubject){await loadClass12PracticeProfile(selectedSubject);return;}
    renderClass12SubjectHub();return;
   }
   if(await renderPublishedModelPaperHub(studentClassId))return;
   throw Error("Full-paper exam mode is not configured for Class "+studentClassId+". Open a subject from your student dashboard and choose the exam mode available for that subject.");
  }
  const requested=new URLSearchParams(location.search).get("profile");
  profile=requested
   ?available.find(item=>String(item.profileId)===requested)
   :(available.find(item=>String(item.profileId)===defaultProfileId)||available[0]);
  if(!profile)throw Error("The requested exam profile does not belong to your Class "+studentClassId+" account.");
  profileId=String(profile.profileId);
  populateProfileSelector(available);
  const safePath=value=>typeof value==="string"&&value.startsWith("./data/")&&!value.split("/").includes("..");
  if(!safePath(profile.blueprintUrl)||!safePath(profile.questionBankUrl)||(profile.practiceBankUrl&&!safePath(profile.practiceBankUrl)))throw Error("The selected profile contains an unsafe data path.");
  const [b,q,practice]=await Promise.all([
   fetch(profile.blueprintUrl,{cache:"no-store"}),
   fetch(profile.questionBankUrl,{cache:"no-store"}),
   profile.practiceBankUrl?fetch(profile.practiceBankUrl,{cache:"no-store"}):Promise.resolve(null)
  ]);
  if(!b.ok||!q.ok||(practice&&!practice.ok))throw Error("The selected profile's blueprint or question bank is unavailable.");
  blueprint=await b.json();
  blueprint.subjectTitle=blueprint.subjectTitle||profile.subjectTitle||blueprint.subjectName||blueprint.subjectId;
  const baseBank=await q.json(),practiceChapters=practice?await practice.json():null;
  if(String(blueprint.classId)!==String(profile.classId)||String(blueprint.subjectId)!==String(profile.subjectId))throw Error("The selected profile does not match its blueprint class and subject.");
  if(profile.subjectCode&&String(blueprint.subjectCode||"")!==String(profile.subjectCode))throw Error("The selected profile subject code does not match its blueprint.");
  if(profile.academicYear&&String(blueprint.academicYear)!==String(profile.academicYear))throw Error("The selected profile academic year does not match its blueprint.");
  const bc=ExamPaperGenerator.validateBlueprint(blueprint),qc=ExamPaperGenerator.validateQuestionBank(baseBank,{classId:blueprint.classId,subjectId:blueprint.subjectId,academicYear:blueprint.academicYear});
  if(!bc.valid||!bc.readyForGeneration)throw Error("The exam blueprint is not approved for generation: "+bc.errors.slice(0,4).join(" "));
  if(!qc.valid)throw Error(qc.errors.slice(0,4).join(" "));
  const minimum=Number.isInteger(profile.minimumCandidatesPerSlot)?profile.minimumCandidatesPerSlot:20;
  const integrated=ExamPaperGenerator.mergeQuestionBanks(baseBank,practiceChapters,blueprint,{minimumCandidatesPerSlot:minimum});
  bank=integrated.bank;
  const coverage=integrated.stats.coverage;
  if(!coverage.valid)throw Error("The selected question pool is not ready: "+coverage.errors.slice(0,5).join(" "));
  renderProfileMeta();
  paperHistory=readPaperHistory();
  const assignmentId=new URLSearchParams(location.search).get("assignment");
  if(assignmentId){
   if(!currentStudent||currentStudent.role!=="student")throw Error("Sign in with the assigned student account to open this examination.");
   assignedPaper=window.C10AssessmentService.get(assignmentId);
   if(!assignedPaper||assignedPaper.kind!=="paper-assessment"||assignedPaper.studentId!==currentStudent.studentId)throw Error("This paper is not assigned to the signed-in student.");
   if(assignedPaper.deliveryMode==="printable")throw Error("This assignment is for handwritten completion. Open it from Assigned Tests to print the paper and answer booklet.");
   const frozen=ExamPaperGenerator.validatePaper(assignedPaper.paperSnapshot,blueprint);
   if(!frozen.valid)throw Error("Assigned paper validation failed: "+frozen.errors.slice(0,3).join(" "));
   try{const saved=JSON.parse(readRecoveryRecord("eg_exam_attempt_v1")||"null");if(saved&&saved.paperId===assignedPaper.paperSnapshot.paperId)resumeAttempt=saved;}catch(_){}
   $("startBtn").textContent="Start assigned examination";
  }
  const assignment=!!assignmentId,preparedDelivery=new URLSearchParams(location.search).get("delivery")==="latest";
  if(!assignment&&!preparedDelivery){
   try{
    const savedPaper=JSON.parse(readRecoveryRecord("eg_exam_active_paper_v1")||"null");
    const savedState=JSON.parse(readRecoveryRecord("eg_exam_attempt_v1")||"null");
    const savedValid=class12PracticeContext
     ?savedPaper&&savedPaper.class12Mode===true&&savedPaper.subjectId===profile.subjectId&&Array.isArray(savedPaper.questions)&&savedPaper.questions.length===blueprint.totalQuestions&&Number(savedPaper.totalMarks)===Number(blueprint.totalMarks)
     :savedPaper&&ExamPaperGenerator.validatePaper(savedPaper,blueprint).valid;
    if(savedPaper&&savedState&&savedPaper.paperId===savedState.paperId&&savedValid){savedSelfStudyPaper=savedPaper;resumeAttempt=savedState;}
   }catch(_){savedSelfStudyPaper=null;resumeAttempt=null;}
  }
  if(assignment){$("startBtn").textContent="Start assigned examination";$("startBtn").disabled=false;status("Assigned to you by your Parent/Teacher. The paper snapshot is frozen; the timer starts when you begin.");}
  else if(preparedDelivery){$("startBtn").textContent="Start prepared paper";$("startBtn").disabled=false;status("Prepared paper loaded. Start when ready.");}
  else if(savedSelfStudyPaper){$("startBtn").textContent="Resume saved attempt";$("startBtn").disabled=false;status("An unfinished exam attempt was found in this browser. Resume to restore your saved answers and remaining time.");}
  else{
   $("startBtn").textContent=class12PracticeContext?"GENERATE PAPER":"Generate & start paper";
   $("startBtn").disabled=false;
   status("Ready: "+blueprint.totalQuestions+" questions · "+blueprint.totalMarks+" marks. Your paper is ready when you are.");
  }
 }catch(e){status("Unable to prepare the paper: "+e.message);}
}
function makePaper(){
 const previousHistory=paperHistory;
 const wantsDelivered=new URLSearchParams(location.search).get("delivery")==="latest";
 const resumingSelfStudy=!assignedPaper&&!wantsDelivered&&!!savedSelfStudyPaper&&!!resumeAttempt;
 let delivered=false;
 if(resumingSelfStudy){paper=savedSelfStudyPaper;remaining=Math.max(0,Number(resumeAttempt.remaining)||paper.durationMinutes*60);}
 if(assignedPaper){
  if(assignedPaper.deadlineAt&&new Date(assignedPaper.deadlineAt).getTime()<Date.now())throw Error("The deadline for this examination has passed.");
  assignedPaper=window.C10AssessmentService.startPaper(assignedPaper.assignmentId,currentStudent.studentId);
  paper=assignedPaper.paperSnapshot;
  const active=assignedPaper.attempts.find(item=>item.attemptId===assignedPaper.activeAttemptId);
  if(active&&active.startedAt){const deadline=new Date(active.startedAt).getTime()+paper.durationMinutes*60000;remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));}
  if(resumeAttempt&&Number.isFinite(Number(resumeAttempt.remaining)))remaining=Math.min(remaining,Number(resumeAttempt.remaining));
  delivered=true;
 }
 if(!assignedPaper&&wantsDelivered){
  try{
   const saved=JSON.parse(readRecoveryRecord("eg_exam_paper_delivery_v1")||"null");
   const check=saved&&ExamPaperGenerator.validatePaper(saved,blueprint);
   if(!saved||!check||!check.valid)throw Error("The prepared paper is missing or no longer matches the selected approved blueprint. Ask the Parent/Teacher to prepare it again.");
   paper=saved;delivered=true;
  }catch(e){throw new Error(e.message||"Unable to load the prepared paper.");}
 }
 if(!delivered&&!resumingSelfStudy){
  const recentPaperFingerprints=paperHistory.map(item=>item.fingerprint||JSON.stringify(item.questionIds||[]));
  const recentQuestionIdSets=paperHistory.slice(-5).map(item=>item.questionIds||[]);
  const seed="self-study-"+profileId+"-"+Date.now()+"-"+Math.random().toString(36).slice(2);
  paper=class12PracticeContext?makeClass12PracticePaper():ExamPaperGenerator.generateUniquePaper(blueprint,bank,{seed,title:"CBSE "+paperDisplayTitle()+" · Self-study Paper",recentPaperFingerprints,recentQuestionIdSets,uniqueSearchAttempts:500});
 }
 const assignedRemaining=assignedPaper||resumingSelfStudy?remaining:paper.durationMinutes*60;
 answers=resumeAttempt&&resumeAttempt.paperId===paper.paperId?JSON.parse(JSON.stringify(resumeAttempt.answers||{})):{};
 submitted=false;remaining=assignedRemaining;
 const questionIds=class12PracticeContext?paper.questions.map(q=>class12QuestionIdentity(q)):paper.questions.flatMap(q=>ExamPaperGenerator.questionContentIds(q));
 const fingerprint=class12PracticeContext?(paper.paperFingerprint||class12PaperFingerprint(paper.questions)):(paper.paperFingerprint||ExamPaperGenerator.paperFingerprint(paper));
 const alreadyRecorded=paperHistory.some(item=>item.paperId===paper.paperId||item.fingerprint===fingerprint);
 if(!alreadyRecorded)paperHistory=[...paperHistory,{paperId:paper.paperId,generatedAt:paper.generatedAt,questionIds,fingerprint,mcqQuestionIds:paper.questions.filter(q=>q.type==="mcq").map(q=>String(q.questionId))}].slice(-HISTORY_LIMIT);
 let activeRecovery={saved:true,mode:""};
 if(!assignedPaper&&!delivered){
  activeRecovery=saveRecoveryRecord("eg_exam_active_paper_v1",paper);
  if(!activeRecovery.saved)throw Error("This browser could not save the active paper for reload recovery. Enable site storage and try again.");
 }
 recoveryUsingSession=activeRecovery.mode==="sessionStorage";
 if(!savePaperHistory()){
  if(!assignedPaper&&!delivered)removeRecoveryRecord("eg_exam_active_paper_v1");
  paperHistory=previousHistory;
  throw Error("This browser could not save the 50-paper repeat history for this profile. Enable site storage and try again; no paper was started.");
 }
 render();$("setup").classList.add("exam-hidden");$("review").classList.add("exam-hidden");$("attempt").classList.remove("exam-hidden");
 $("historyStatus").textContent=class12PracticeContext
  ?(resumingSelfStudy?"Resuming your saved Class 12 attempt. ":"Fresh Class 12 paper generated. ")+"Paper combinations are stored on this browser; questions are held out from the latest five attempts wherever alternative questions exist in that slot."+(class12PracticeContext.subjectId==="physics"&&class12PracticeContext.lowestVariantCount<3?" Some Physics long-answer slots have limited published variation.":"")+" History does not sync to other devices."
  :(delivered?"This is the frozen paper prepared by your Parent/Teacher. ":resumingSelfStudy?"Resuming your saved attempt. ":"")+"50-paper repeat protection is active for this profile on this browser. This exact "+paper.totalQuestions+"-question combination will not repeat within the latest 50 generated papers; All question formats from the previous five papers are held out wherever the eligible pool supports it. History is profile-specific and does not sync to other devices.";
 saveAnswers();
 if(recoveryUsingSession)$("historyStatus").textContent+=" This tab is using session storage for reload recovery; keep this tab open until you submit.";
 startTimer();window.scrollTo(0,0);
}
function responseContent(item,i){
 let html="";
 if(item.stimulus)html+='<p>'+esc(item.stimulus)+'</p>';
 (item.images||[]).forEach(im=>{const src=esc(im.src);html+='<img src="./'+(src.startsWith("./")?src.slice(2):src)+'" alt="'+esc(im.alt)+'">';});
 if(Array.isArray(item.parts)&&item.parts.length){
  if(Number.isInteger(item.attemptAny))html+='<p class="attempt-any-note"><strong>Attempt any '+item.attemptAny+' of the '+item.parts.length+' items.</strong> Select the items you will answer; you may change your selection while the exam is open.</p>';
  item.parts.forEach((part,j)=>{
   const selectedByDefault=!Number.isInteger(item.attemptAny)||j<item.attemptAny;
   const heading='<p><strong>('+String.fromCharCode(97+j)+')</strong> '+esc(part.prompt)+' ('+part.marks+' marks)</p>';
   const alt=Array.isArray(part.alternatives)&&part.alternatives.length?part.alternatives[0]:null;
   html+='<div class="exam-subquestion">';
   if(Number.isInteger(item.attemptAny))html+='<label class="exam-option attempt-any-select"><input type="checkbox" data-part-attempt="'+j+'" '+(selectedByDefault?'checked':'')+'><span>Attempt this item</span></label>';
   html+='<div data-attempt-part-panel="'+j+'">'+heading;
   if(Array.isArray(part.options)&&part.options.length){
    html+='<div class="exam-options">'+part.options.map(o=>'<label class="exam-option"><input type="radio" name="part-option-'+i+'-'+j+'" data-part-option="'+j+'" value="'+esc(o.optionId)+'"><span>'+esc(o.text)+'</span></label>').join("")+'</div>';
   }else if(alt){
    html+='<fieldset class="exam-choice"><legend>Choose one version of this subpart</legend>'+
     '<label class="exam-option"><input type="radio" name="subpart-choice-'+i+'-'+j+'" data-subpart-choice="'+j+'" value="main" checked><span>Answer the main subpart</span></label>'+
     '<label class="exam-option"><input type="radio" name="subpart-choice-'+i+'-'+j+'" data-subpart-choice="'+j+'" value="alternative"><span>Answer the alternative subpart</span></label></fieldset>'+
     '<div class="exam-choice-panel" data-subpart-panel="'+j+'" data-subpart-variant="main"><textarea data-part="'+j+'" data-subpart-answer="'+j+'" aria-label="Answer for question '+(i+1)+' part '+(j+1)+'" placeholder="Your answer here…"></textarea></div>'+
     '<div class="exam-choice-panel" data-subpart-panel="'+j+'" data-subpart-variant="alternative" hidden><h4>'+esc(alt.prompt)+'</h4><textarea data-part="'+j+'" data-subpart-answer="'+j+'" aria-label="Answer for question '+(i+1)+' part '+(j+1)+' alternative" placeholder="Your answer here…"></textarea></div>';
   }else html+='<textarea aria-label="Answer for question '+(i+1)+' part '+(j+1)+'" data-part="'+j+'" placeholder="Your answer here…"></textarea>';
   html+='</div></div>';
  });
 }else{
  html+='<textarea aria-label="Answer for question '+(i+1)+'" placeholder="Write your answer here…"></textarea>';
 }
 return html;
}
function questionMarkup(q,i){
 const source=q.source&&String(q.source.type||"").toUpperCase()==="CBSE_PYQ"?q.source:null;
 const sourceLabel=source&&/^20\d{2}$/.test(String(source.year||""))?"CBSE-"+esc(source.year)+" Question":"";
 const questionNumber=String(source&&source.questionNumber||"").trim();
 const questionLabel=questionNumber?(/^q/i.test(questionNumber)?questionNumber:"Q"+questionNumber):"";
 const sourceMeta=source?[source.examType,source.subjectCode?"Subject "+source.subjectCode:"",questionLabel].filter(Boolean).map(esc).join(" · "):"";
 const sourceTag=sourceLabel?'<div class="question-source-wrap"><span class="cbse-question-source-tag">'+sourceLabel+'</span><span class="cbse-question-source-meta">'+sourceMeta+'</span></div>':"";
 let html='<article class="exam-question" data-q="'+i+'">'+sourceTag+'<h3>Q'+(q.paperQuestionNumber||i+1)+'. '+esc(q.prompt)+' <span class="exam-muted">['+q.marks+' marks]</span></h3>';
 if(q.type==="mcq"||q.type==="assertion-reason"){
  html+='<div class="exam-options">'+(q.options||[]).map(o=>'<label class="exam-option"><input type="radio" name="q'+i+'" value="'+esc(o.optionId)+'"><span>'+esc(o.text)+'</span></label>').join("")+'</div>';
 }else if(q.alternatives?.length){
  const alternative=q.alternatives[0];
  html+='<fieldset class="exam-choice"><legend>Choose one question to answer</legend>'+
   '<label class="exam-option"><input type="radio" name="choice'+i+'" data-choice value="main" checked><span>Answer the main question</span></label>'+
   '<label class="exam-option"><input type="radio" name="choice'+i+'" data-choice value="alternative"><span>Answer the internal-choice question</span></label></fieldset>'+
   '<div class="exam-choice-panel" data-choice-panel="main">'+responseContent(q,i)+'</div>'+
   '<div class="exam-choice-panel" data-choice-panel="alternative" hidden><h4>'+esc(alternative.prompt)+'</h4>'+responseContent(alternative,i)+'</div>';
 }else{
  html+=responseContent(q,i);
 }
 return html+'</article>';
}
function syncChoicePanels(article){
 const selected=article.querySelector('input[data-choice]:checked')?.value||"main";
 article.querySelectorAll("[data-choice-panel]").forEach(panel=>{panel.hidden=panel.dataset.choicePanel!==selected;});
 const active=article.querySelector('[data-choice-panel="'+selected+'"]')||article;
 active.querySelectorAll("input[data-part-attempt]").forEach(box=>{const part=box.getAttribute("data-part-attempt");active.querySelectorAll('[data-attempt-part-panel="'+part+'"]').forEach(panel=>{panel.hidden=!box.checked;});});
 active.querySelectorAll("input[data-subpart-choice]:checked").forEach(radio=>{
  const part=radio.getAttribute("data-subpart-choice");
  active.querySelectorAll('[data-subpart-panel="'+part+'"]').forEach(panel=>{panel.hidden=panel.getAttribute("data-subpart-variant")!==radio.value;});
 });
}

function render(){
 $("paperTitle").textContent=paper.title;
 $("questions").innerHTML=paper.questions.map(questionMarkup).join("");
 $("questions").querySelectorAll(".exam-question").forEach(article=>{
  const index=Number(article.dataset.q),saved=answers[index];
  if(saved){
   if(saved.optionId){const option=[...article.querySelectorAll('input[type="radio"]:not([data-choice]):not([data-subpart-choice]):not([data-part-option])')].find(el=>el.value===saved.optionId);if(option)option.checked=true;}
   if(saved.choice==="alternative"){const alternative=article.querySelector('input[data-choice][value="alternative"]');if(alternative)alternative.checked=true;}
   syncChoicePanels(article);
   const activePanel=article.querySelector('[data-choice-panel="'+(saved.choice==="alternative"?"alternative":"main")+'"]')||article;
   if(Array.isArray(saved.parts))saved.parts.forEach((part,j)=>{
    const attempt=activePanel.querySelector('input[data-part-attempt="'+j+'"]');if(attempt)attempt.checked=part.attempted!==false;
    if(part.optionId){const option=activePanel.querySelector('input[data-part-option="'+j+'"][value="'+part.optionId+'"]');if(option)option.checked=true;}
    const choice=part.choice||"main";
    const radio=activePanel.querySelector('input[data-subpart-choice="'+j+'"][value="'+choice+'"]');if(radio)radio.checked=true;
   });
   syncChoicePanels(article);
   if(Array.isArray(saved.parts))saved.parts.forEach((part,j)=>{
    const choice=part.choice||"main";
    const panel=activePanel.querySelector('[data-subpart-panel="'+j+'"][data-subpart-variant="'+choice+'"]');
    const textarea=panel?.querySelector("textarea")||activePanel.querySelector('textarea[data-part="'+j+'"]');
    if(textarea)textarea.value=part.text||"";
   });
   else [...activePanel.querySelectorAll("textarea")].forEach((el,i)=>{el.value=(saved.text||[])[i]||"";});
  }
  syncChoicePanels(article);
  article.querySelectorAll("input,textarea").forEach(el=>{
   el.addEventListener("change",()=>{
    if(el.matches("input[data-part-attempt]")&&el.checked){const group=article.querySelectorAll("input[data-part-attempt]"),max=Number((paper.questions[index]||{}).attemptAny)||group.length;if([...group].filter(node=>node.checked).length>max)el.checked=false;}
    if(el.matches("input[data-choice],input[data-subpart-choice],input[data-part-attempt]"))syncChoicePanels(article);saveAnswers();
   });
   el.addEventListener("input",saveAnswers);
  });
 });
 updateProgress();
}
function saveAnswers(){
 paper.questions.forEach((q,i)=>{
  const article=$("questions").querySelector('[data-q="'+i+'"]');if(!article)return;
  const radio=article.querySelector('input[type=radio]:checked:not([data-choice]):not([data-subpart-choice]):not([data-part-option])');
  const choice=article.querySelector("input[data-choice]:checked")?.value||"main";
  const panel=article.querySelector('[data-choice-panel="'+choice+'"]')||article;
  const selectedQuestion=choice==="alternative"&&q.alternatives?.length?q.alternatives[0]:q;
  const partAnswers=Array.isArray(selectedQuestion.parts)?selectedQuestion.parts.map((part,j)=>{
   const partChoice=panel.querySelector('input[data-subpart-choice="'+j+'"]:checked')?.value||"main";
   const partPanel=panel.querySelector('[data-subpart-panel="'+j+'"][data-subpart-variant="'+partChoice+'"]');
   const textarea=partPanel?.querySelector("textarea")||panel.querySelector('textarea[data-part="'+j+'"]');
   const attempt=panel.querySelector('input[data-part-attempt="'+j+'"]');
    const partOption=panel.querySelector('input[data-part-option="'+j+'"]:checked');
    return{choice:partChoice,text:textarea?.value||"",attempted:attempt?attempt.checked:true,optionId:partOption?.value||null};
  }):null;
  const textareas=partAnswers?partAnswers.map(part=>part.text):[...panel.querySelectorAll("textarea")].map(x=>x.value);
  answers[i]={optionId:radio?.value||null,text:textareas,choice,alternative:choice==="alternative"?0:null,parts:partAnswers};
 });
 updateProgress();
 const saved=saveRecoveryRecord("eg_exam_attempt_v1",{paperId:paper.paperId,answers,remaining});if(saved.saved&&saved.mode==="sessionStorage")recoveryUsingSession=true;
}
function updateProgress(){const count=Object.values(answers).filter(a=>a&&(a.optionId||a.parts?.some(p=>p.attempted!==false&&(p.optionId||p.text?.trim()))||a.text?.some(t=>t.trim()))).length;$("progress").textContent=count+" / "+paper.questions.length+" answered";}
function startTimer(){clearInterval(tick);tick=setInterval(()=>{remaining--;const h=String(Math.floor(remaining/3600)).padStart(2,"0"),m=String(Math.floor(remaining%3600/60)).padStart(2,"0"),s=String(remaining%60).padStart(2,"0");$("timer").textContent=h+":"+m+":"+s;try{const saved=JSON.parse(readRecoveryRecord("eg_exam_attempt_v1")||"null");if(saved&&saved.paperId===paper.paperId){saved.remaining=remaining;const result=saveRecoveryRecord("eg_exam_attempt_v1",saved);if(result.saved&&result.mode==="sessionStorage")recoveryUsingSession=true;}}catch(_){}if(remaining<=0){clearInterval(tick);submit(true);}},1000);}
function submit(auto=false){if(submitted)return;saveAnswers();submitted=true;clearInterval(tick);let mcq=0,correct=0,answered=0,ungradedObjective=0;paper.questions.forEach((q,i)=>{const a=answers[i];if(a&&(a.optionId||a.parts?.some(p=>p.attempted!==false&&(p.optionId||p.text?.trim()))||a.text?.some(t=>t.trim())))answered++;if(q.type==="mcq"||q.type==="assertion-reason"){if(q.correctOptionId){mcq++;if(a?.optionId===q.correctOptionId)correct++;}else ungradedObjective++;}if(Array.isArray(q.parts))q.parts.forEach((part,j)=>{const response=a?.parts?.[j];if(Array.isArray(part.options)){if(part.correctOptionId){mcq++;if(response?.optionId===part.correctOptionId)correct++;}else ungradedObjective++;}});});$("attempt").classList.add("exam-hidden");$("review").classList.remove("exam-hidden");$("score").textContent=(auto?"Time is up. ":"")+"Submitted "+answered+" of "+paper.questions.length+" questions. MCQ score: "+correct+" / "+mcq+"."+(ungradedObjective?" "+ungradedObjective+" objective item(s) were left ungraded because their answer keys are not in the student question bank.":"")+" Written answers require self-review.";const box=$("reviewAnswers");box.innerHTML="";paper.questions.forEach((q,i)=>{const d=document.createElement("div");d.className="exam-question";const selected=answers[i]?.choice==="alternative"&&q.alternatives?.length?q.alternatives[0]:q;const partReview=Array.isArray(selected.parts)?selected.parts.map((part,j)=>{const response=answers[i]?.parts?.[j]||{},chosen=response.choice==="alternative"&&part.alternatives?.length?part.alternatives[0]:part;const user=response.optionId||response.text||"Not attempted";const key=chosen.answerKey?.modelAnswer||chosen.answerKey||(class12PracticeContext?"The public student pack does not include a model answer or marking scheme for this written part.":"Refer to the marking points.");const optionKey=chosen.options&&response.optionId?String(chosen.correctOptionId||"")+" — "+(chosen.options.find(o=>o.optionId===chosen.correctOptionId)?.text||""):"";return"("+String.fromCharCode(97+j)+(response.attempted===false?" · not selected":response.choice==="alternative"?" · alternative":"")+") "+(chosen.prompt||part.prompt)+"\nYour answer: "+user+"\nModel answer: "+(optionKey||key);}).join("\n\n"):"";const correctOption=selected.correctOptionId&&Array.isArray(selected.options)?("Correct option: "+selected.correctOptionId+" — "+(selected.options.find(option=>option.optionId===selected.correctOptionId)?.text||"")):"";const key=partReview||correctOption||selected.answerKey?.modelAnswer||selected.answerKey?.answer||selected.answerKey?.correctAnswer||(class12PracticeContext?"The public student pack does not include a model answer or marking scheme for this written question.":"Refer to your textbook and marking points.");const userResponse=Array.isArray(selected.parts)?"See selected response for each case-study subpart.":(answers[i]?.optionId||answers[i]?.text?.join(" / ")||"Not attempted");d.innerHTML='<h3>Q'+(i+1)+': '+esc(selected.prompt||q.prompt)+'</h3><p><strong>Your answer:</strong> '+esc(userResponse)+'</p><p><strong>Model answer / review:</strong><br>'+esc(key).replace(/\n/g,"<br>")+'</p>';box.appendChild(d);});try{saveRecoveryRecord("eg_exam_last_result_v1",{paperId:paper.paperId,answers,submittedAt:new Date().toISOString(),mcqCorrect:correct,mcqTotal:mcq});removeRecoveryRecord("eg_exam_attempt_v1");removeRecoveryRecord("eg_exam_active_paper_v1");savedSelfStudyPaper=null;resumeAttempt=null;const queued=JSON.parse(readRecoveryRecord("eg_exam_paper_delivery_v1")||"null");if(queued&&queued.paperId===paper.paperId)removeRecoveryRecord("eg_exam_paper_delivery_v1");if(assignedPaper&&currentStudent)window.C10AssessmentService.submitPaper(assignedPaper.assignmentId,currentStudent.studentId,answers);}catch(e){status(e.message||"Answers were saved, but assignment submission needs attention.");}window.scrollTo(0,0);}
$("startBtn").addEventListener("click",()=>{try{makePaper();}catch(e){status("Cannot generate this paper: "+e.message);}});
$("submitBtn").addEventListener("click",()=>{if(confirm("Submit your paper now? You cannot change answers after submission."))submit(false);});
$("printBtn").addEventListener("click",()=>window.print());
$("newBtn").addEventListener("click",()=>{$("review").classList.add("exam-hidden");$("setup").classList.remove("exam-hidden");status("Ready for another attempt.");window.scrollTo(0,0);});
load();
})();