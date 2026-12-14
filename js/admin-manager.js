/* C10 Playground Admin Workspace.
 * This is a local authoring/reporting workbench. It does not authenticate users,
 * publish files, store credentials, or send student backups to a server.
 */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const SUBJECTS={science:"Science",mathematics:"Mathematics",english:"English","social-science":"Social Science",hindi:"Hindi",physics:"Physics",chemistry:"Chemistry",biology:"Biology","computer-science":"Computer Science","science-sof":"Science · SOF","mathematics-sof":"Mathematics · SOF","english-sof":"English · SOF"};
  const REPORT_BANKS_BY_CLASS={
    "3":[{id:"class-3-mathematics",subjectId:"mathematics",title:"Mathematics"},{id:"class-3-mathematics-sof",subjectId:"mathematics-sof",title:"Mathematics · SOF"},{id:"class-3-english",subjectId:"english",title:"English"}],
    "6":[{id:"class-6-science",subjectId:"science",title:"Science"},{id:"class-6-mathematics",subjectId:"mathematics",title:"Mathematics"},{id:"class-6-english",subjectId:"english",title:"English"},{id:"class-6-social-science",subjectId:"social-science",title:"Social Science"},{id:"class-6-science-sof",subjectId:"science-sof",title:"Science · SOF"},{id:"class-6-mathematics-sof",subjectId:"mathematics-sof",title:"Mathematics · SOF"},{id:"class-6-english-sof",subjectId:"english-sof",title:"English · SOF"}],
    "10":[{id:"science",subjectId:"science",title:"Science"},{id:"mathematics",subjectId:"mathematics",title:"Mathematics"},{id:"english",subjectId:"english",title:"English"},{id:"social-science",subjectId:"social-science",title:"Social Science"},{id:"hindi",subjectId:"hindi",title:"Hindi"}],
    "12":[{id:"class-12-physics",subjectId:"physics",title:"Physics"},{id:"class-12-chemistry",subjectId:"chemistry",title:"Chemistry"},{id:"class-12-mathematics",subjectId:"mathematics",title:"Mathematics"},{id:"class-12-biology",subjectId:"biology",title:"Biology"},{id:"class-12-computer-science",subjectId:"computer-science",title:"Computer Science"}]
  };
  const reportBanksForClass=id=>REPORT_BANKS_BY_CLASS[String(id)]||REPORT_BANKS_BY_CLASS["10"];
  const EMPTY_CLASSES={schemaVersion:1,kind:"class-catalog",classes:[]};
  const EMPTY_MANIFEST={schemaVersion:1,kind:"knowledge-base-manifest",resources:[]};
  let classCatalog=structuredCloneSafe(EMPTY_CLASSES);
  let knowledgeManifest=structuredCloneSafe(EMPTY_MANIFEST);
  let bankClassId="10",bankSubject="science",bank=[],selectedChapter=0,selectedQuestion=-1,selectedImages=[];
  let bankDirty=false,bankLoaded=false,classesDirty=false,manifestDirty=false;
  let pendingAssets=[],selectedImageFile=null,selectedImageUrl="";
  let pendingResources=[],selectedResourceFile=null,selectedResourceUrl="";
  let studentBackups=[],editingStudentProfileId=null;
  let adminIdentity=null,centralStudents=[],centralProgressRows=[],centralLeaderboardRows=[],editingCentralStudentId=null;
  const pendingAssetByPath=new Map();
  let publishedQuestionTotal=null;
  let publishedBankInventory=[];

  // The Admin editor is keyed by class + subject, not by subject alone.
  // Paths are explicit because Class 10 uses legacy filenames while Classes 3 and 6 use class-prefixed files.
  const PUBLISHED_QUESTION_BANKS=[
    {classId:"10",classLabel:"Class 10",subject:"science",path:"science.json",label:"Class 10 · Science"},
    {classId:"10",classLabel:"Class 10",subject:"mathematics",path:"mathematics.json",label:"Class 10 · Mathematics"},
    {classId:"10",classLabel:"Class 10",subject:"english",path:"english.json",label:"Class 10 · English"},
    {classId:"10",classLabel:"Class 10",subject:"social-science",path:"social-science.json",label:"Class 10 · Social Science"},
    {classId:"10",classLabel:"Class 10",subject:"hindi",path:"hindi.json",label:"Class 10 · Hindi"},
    {classId:"3",classLabel:"Class 3",subject:"mathematics",path:"class-3-mathematics.json",label:"Class 3 · Mathematics"},
    {classId:"3",classLabel:"Class 3",subject:"english",path:"class-3-english.json",label:"Class 3 · English"},
    {classId:"3",classLabel:"Class 3",subject:"mathematics-sof",path:"class-3-mathematics-sof.json",label:"Class 3 · Mathematics SOF"},
    {classId:"6",classLabel:"Class 6",subject:"science",path:"class-6-science.json",label:"Class 6 · Science"},
    {classId:"6",classLabel:"Class 6",subject:"mathematics",path:"class-6-mathematics.json",label:"Class 6 · Mathematics"},
    {classId:"6",classLabel:"Class 6",subject:"english",path:"class-6-english.json",label:"Class 6 · English"},
    {classId:"6",classLabel:"Class 6",subject:"social-science",path:"class-6-social-science.json",label:"Class 6 · Social Science"},
    {classId:"6",classLabel:"Class 6",subject:"science-sof",path:"class-6-science-sof.json",label:"Class 6 · Science SOF"},
    {classId:"6",classLabel:"Class 6",subject:"mathematics-sof",path:"class-6-mathematics-sof.json",label:"Class 6 · Mathematics SOF"},
    {classId:"6",classLabel:"Class 6",subject:"english-sof",path:"class-6-english-sof.json",label:"Class 6 · English SOF"},
    {classId:"12",classLabel:"Class 12",subject:"physics",path:"class-12-physics.json",label:"Class 12 · Physics"},
    {classId:"12",classLabel:"Class 12",subject:"chemistry",path:"class-12-chemistry.json",label:"Class 12 · Chemistry"},
    {classId:"12",classLabel:"Class 12",subject:"mathematics",path:"class-12-mathematics.json",label:"Class 12 · Mathematics"},
    {classId:"12",classLabel:"Class 12",subject:"biology",path:"class-12-biology.json",label:"Class 12 · Biology"},
    {classId:"12",classLabel:"Class 12",subject:"computer-science",path:"class-12-computer-science.json",label:"Class 12 · Computer Science"}
  ];

  function structuredCloneSafe(value){return JSON.parse(JSON.stringify(value));}
  function slug(value){return String(value||"file").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"file";}
  function setStatus(id,message,type=""){
    const el=$(id);if(!el)return;
    el.textContent=message;el.className="admin-status"+(type?" "+type:"");
  }
  function make(tag,cls,text){
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(text!==undefined)el.textContent=String(text);return el;
  }
  function button(label,cls,onClick){
    const el=make("button","admin-btn"+(cls?" "+cls:""),label);el.type="button";el.addEventListener("click",onClick);return el;
  }
  function downloadBlob(blob,filename){
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download=filename;a.style.display="none";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function downloadJson(value,filename){
    downloadBlob(new Blob([JSON.stringify(value,null,2)+"\n"],{type:"application/json"}),filename);
  }
  function csvEscape(value){
    const s=value==null?"":String(value);
    return '"'+s.replace(/"/g,'""')+'"';
  }
  function downloadCsv(rows,filename){
    const text=rows.map(row=>row.map(csvEscape).join(",")).join("\r\n");
    downloadBlob(new Blob(["\ufeff",text],{type:"text/csv;charset=utf-8"}),filename);
  }
  async function parseJsonFile(file){
    let value;try{value=JSON.parse(await file.text());}catch(_){throw new Error(file.name+" is not valid JSON.");}
    return value;
  }
  function activeClasses(){
    return classCatalog.classes.filter(item=>item.active!==false).sort((a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)||String(a.label).localeCompare(String(b.label)));
  }
  function renderStudyLibraryPreviewClassOptions(preferredClassId){
    const select=$("studyLibraryPreviewClass"),link=$("openStudyLibraryPreview");
    if(!select)return;
    const previous=String(preferredClassId||select.value||"");
    const rows=activeClasses();
    select.replaceChildren();
    rows.forEach(item=>{
      const option=make("option","",item.label);
      option.value=String(item.classId);
      select.appendChild(option);
    });
    if(!rows.length){
      const option=make("option","","No active classes available");
      option.value="";
      select.appendChild(option);
    }
    const selected=rows.some(item=>String(item.classId)===previous)
      ?previous
      :(rows.some(item=>String(item.classId)==="10")?"10":String(rows[0]?.classId||""));
    select.value=selected;
    select.disabled=!rows.length;
    if(link)link.href="./study.html?classId="+encodeURIComponent(selected);
  }
  function classLabel(id){
    const found=classCatalog.classes.find(item=>String(item.classId)===String(id));
    return found?found.label:(id?"Class "+id:"—");
  }
  function bankDefinition(classId,subject){
    return PUBLISHED_QUESTION_BANKS.find(item=>String(item.classId)===String(classId)&&item.subject===subject)||null;
  }
  function selectedBankDefinition(){
    return bankDefinition($("bankClass")&&$("bankClass").value||bankClassId,$("bankSubject")&&$("bankSubject").value||bankSubject);
  }
  function renderBankTargetSummary(){
    const definition=selectedBankDefinition();
    if(!definition)return;
    const loaded=bankLoaded&&bankClassId===definition.classId&&bankSubject===definition.subject;
    const inventory=publishedBankInventory.find(item=>item.path===definition.path);
    $("bankTargetTitle").textContent=definition.label;
    $("bankTargetPath").textContent="Published file: data/"+definition.path;
    $("bankTargetStatus").textContent=loaded?"This bank is open in the editor. Changes are local until exported.":"Select “Load selected bank” to open this published bank.";
    $("bankChapterTotal").textContent=loaded?bank.length.toLocaleString():(inventory&&inventory.chapters!==null?inventory.chapters.toLocaleString():"—");
    $("bankQuestionTotal").textContent=loaded?questionCount().toLocaleString():(inventory&&inventory.questions!==null?inventory.questions.toLocaleString():"—");
    $("bankDraftState").textContent=loaded?(bankDirty?"Draft edits":"Loaded"):(inventory&&!inventory.error?"Published":"Not loaded");
  }
  function renderBankSelectors(preferredClassId){
    const classSelect=$("bankClass"),subjectSelect=$("bankSubject");
    if(!classSelect||!subjectSelect)return;
    const classIds=[...new Set(PUBLISHED_QUESTION_BANKS.map(item=>String(item.classId)))].sort((a,b)=>Number(a)-Number(b));
    const requested=String(preferredClassId||classSelect.value||bankClassId||"10");
    classSelect.innerHTML="";
    classIds.forEach(id=>{const item=PUBLISHED_QUESTION_BANKS.find(entry=>String(entry.classId)===id);const option=make("option","",item.classLabel||classLabel(id));option.value=id;classSelect.appendChild(option);});
    const classId=classIds.includes(requested)?requested:(classIds.includes("10")?"10":classIds[0]);
    classSelect.value=classId;
    const oldSubject=subjectSelect.value||bankSubject;
    const options=PUBLISHED_QUESTION_BANKS.filter(item=>String(item.classId)===classId);
    const subject=options.some(item=>item.subject===oldSubject)?oldSubject:options[0].subject;
    subjectSelect.innerHTML="";
    options.forEach(item=>{const option=make("option","",SUBJECTS[item.subject]||item.subject);option.value=item.subject;subjectSelect.appendChild(option);});
    subjectSelect.value=subject;
    renderBankTargetSummary();
  }
  function restoreLoadedBankSelection(){
    $("bankClass").value=bankClassId;
    $("bankSubject").value=bankSubject;
    renderBankSelectors(bankClassId);
    $("bankSubject").value=bankSubject;
    renderBankTargetSummary();
  }

  function setTab(name,options={}){
    const validTabs=new Set(["overview","banks","cbse-review","departments","classes","knowledge","students","leaderboard","access","operations","exam-papers","institution-operations"]);
    if(!validTabs.has(name))name="overview";
    const protectedTabs=new Set(["banks","cbse-review","classes","knowledge","students","leaderboard","operations","exam-papers","institution-operations","departments"]);
    const apiReady=!!(window.C10Api&&window.C10Api.isConfigured());
    if(apiReady&&protectedTabs.has(name)&&!isAdminAuthenticated()){
      setAccountStatus("This section is locked. Sign in with an approved GitHub administrator to continue.","error");
      name="access";
    }
    document.querySelectorAll(".admin-tab-button").forEach(item=>{
      const active=item.dataset.tab===name;
      item.classList.toggle("active",active);
      item.setAttribute("aria-selected",String(active));
      item.tabIndex=active?0:-1;
    });
    let activePanel=null;
    document.querySelectorAll(".admin-panel[id^='tab-']").forEach(item=>{
      const active=item.id==="tab-"+name;
      item.classList.toggle("active",active);
      item.setAttribute("aria-hidden",String(!active));
      if(active)activePanel=item;
    });
    if(options.updateHash&&typeof location!=="undefined"){
      const nextHash="#tab-"+name;
      if(location.hash!==nextHash)location.hash=nextHash;
    }
    if(options.scroll&&activePanel)activePanel.scrollIntoView({block:"start",behavior:"auto"});
    if(name==="leaderboard")renderLeaderboard();
    if(name==="students")renderStudents();
    if(document.documentElement&&document.documentElement.dataset)document.documentElement.dataset.adminTab=name;
  }
  function initTabs(){
    const buttons=Array.from(document.querySelectorAll(".admin-tab-button"));
    buttons.forEach(item=>item.addEventListener("click",()=>setTab(item.dataset.tab,{updateHash:true,scroll:true})));
    const validTabs=new Set(["overview","banks","cbse-review","departments","classes","knowledge","students","leaderboard","access","operations","exam-papers","institution-operations"]);
    const syncTabFromHash=()=>{
      const match=typeof location!=="undefined"?location.hash.match(/^#tab-([a-z0-9-]+)$/i):null;
      const name=match&&validTabs.has(match[1])?match[1]:"overview";
      setTab(name,{scroll:!!match});
    };
    if(typeof window.addEventListener==="function"){
      window.addEventListener("hashchange",syncTabFromHash);
      window.addEventListener("popstate",syncTabFromHash);
    }
    syncTabFromHash();
  }

  // QUESTION BANKS
  function normalizeImportedBank(data,subject){
    if(Array.isArray(data)){
      return data.map((chapter,i)=>({
        chapter_no:Number(chapter.chapter_no||chapter.chapterNo||i+1),
        title:String(chapter.title||"").trim(),
        key:String(chapter.key||chapter.chapterKey||("chapter-"+String(Number(chapter.chapter_no||chapter.chapterNo||i+1)).padStart(2,"0"))),
        section:chapter.section||"",
        questions:(chapter.questions||[]).map((q,j)=>window.C10CompetencyTagger.tagQuestion({
          ...q,id:q.id??q.questionId??("q-"+(j+1)),
          question:String(q.question||q.prompt||""),
          options:Array.isArray(q.options)?q.options.map(o=>typeof o==="string"?o:String(o.text||"")):[],
          answer:Number(q.answer),explanation:String(q.explanation||""),
          difficulty:q.difficulty||"Medium",images:Array.isArray(q.images)?q.images:[]
        },{subjectId:subject,section:chapter.section,chapterTitle:chapter.title,chapterId:chapter.key}))
      }));
    }
    if(data&&data.kind==="question-bank"&&data.schemaVersion===1){
      return window.C10QuestionBank.normalize(data,subject).map((chapter,i)=>({
        chapter_no:chapter.chapter_no||i+1,title:chapter.title,key:chapter.chapterKey,
        section:chapter.section||"",
        questions:chapter.questions.map(q=>window.C10CompetencyTagger.tagQuestion({
          id:q.id,question:q.question,options:q.options,answer:q.answer,
          explanation:q.explanation,difficulty:q.difficulty,images:q.images||[],
          competency:q.competency,competencyTagStatus:q.competencyTagStatus,
          competencyTagReason:q.competencyTagReason,competencyTaggerVersion:q.competencyTaggerVersion,source:q.source&&typeof q.source==="object"?structuredCloneSafe(q.source):null
        },{subjectId:subject,section:chapter.section,chapterTitle:chapter.title,chapterId:chapter.chapterKey}))
      }));
    }
    throw new Error("Unsupported bank format. Import a legacy chapter-array JSON or a C10 Playground v1 question-bank JSON.");
  }
  function validateBank(data){
    if(!Array.isArray(data)||!data.length)throw new Error("A bank must contain at least one chapter.");
    const chapterIds=new Set();
    data.forEach((chapter,ci)=>{
      if(!chapter.title||!Array.isArray(chapter.questions))throw new Error("Chapter "+(ci+1)+" needs a title and questions array.");
      const chapterKey=String(chapter.key||slug(chapter.title));
      if(chapterIds.has(chapterKey))throw new Error("Duplicate chapter key: "+chapterKey);
      chapterIds.add(chapterKey);
      chapter.questions.forEach((q,qi)=>{
        const label="Chapter "+chapter.title+", question "+(qi+1);
        if(!String(q.id??"").trim())throw new Error(label+" needs an ID.");
        if(!String(q.question||"").trim())throw new Error(label+" needs question text.");
        if(!Array.isArray(q.options)||q.options.length<2||q.options.some(o=>!String(o||"").trim()))throw new Error(label+" needs at least two non-empty options.");
        if(!Number.isInteger(Number(q.answer))||Number(q.answer)<0||Number(q.answer)>=q.options.length)throw new Error(label+" has an invalid correct-answer index.");
        if(!String(q.explanation||"").trim())throw new Error(label+" needs an explanation.");
        const competencyProblem=window.C10CompetencyTagger.validate(q);if(competencyProblem)throw new Error(label+": "+competencyProblem);
        if(q.source&&String(q.source.type||"").toUpperCase()==="CBSE_PYQ"){
          const source=q.source;
          for(const field of ["year","examType","paperId","questionNumber","subjectCode","reference"]){
            if(source[field]==null||!String(source[field]).trim())throw new Error(label+" is missing CBSE provenance: "+field+".");
          }
          const year=Number(source.year);
          if(String(source.year).length!==4||!Number.isInteger(year)||year<2000||year>2099)throw new Error(label+" has an invalid CBSE source year.");
        }
        q.images=window.C10QuestionBank.normalizeImages(q.images||[]);
      });
    });
    return true;
  }
  function questionCount(){return bank.reduce((n,c)=>n+c.questions.length,0);}
  function setBankDirty(message){
    bankDirty=true;
    setStatus("bankStatus",(message||"Question bank has draft changes.")+" Export the bank JSON before leaving this workspace.");
    updateSummary();renderBankTargetSummary();
  }
  async function loadBank(){
    const definition=selectedBankDefinition();
    if(!definition){setStatus("bankStatus","Choose a supported class and subject first.","error");return;}
    if(bankDirty&&!confirm("Discard unexported question-bank drafts and load another bank?")){
      restoreLoadedBankSelection();return;
    }
    bankClassId=String(definition.classId);bankSubject=definition.subject;
    setStatus("bankStatus","Loading "+definition.label+"…");
    try{
      const response=await fetch("./data/"+definition.path,{cache:"no-store"});
      if(!response.ok)throw new Error("Could not load "+definition.label+" (HTTP "+response.status+").");
      const data=await response.json();
      bank=normalizeImportedBank(data,bankSubject);validateBank(bank);
      bankLoaded=true;bankDirty=false;selectedChapter=0;selectedQuestion=-1;
      renderChapters();renderQuestions();clearQuestionEditor();updateSummary();renderBankTargetSummary();
      setStatus("bankStatus","Loaded "+definition.label+": "+bank.length+" chapters and "+questionCount()+" questions.","success");
    }catch(error){
      bank=[];bankLoaded=false;renderChapters();renderQuestions();clearQuestionEditor();
      setStatus("bankStatus",error.message||"Unable to load bank.","error");updateSummary();renderBankTargetSummary();
    }
  }
  function renderChapters(){
    const select=$("bankChapter");select.innerHTML="";
    bank.forEach((chapter,i)=>{const opt=make("option","",String(chapter.chapter_no).padStart(2,"0")+" · "+chapter.title+" ("+chapter.questions.length+")");opt.value=String(i);select.appendChild(opt);});
    if(bank.length){selectedChapter=Math.max(0,Math.min(selectedChapter,bank.length-1));select.value=String(selectedChapter);}
    else {const opt=make("option","","Load a bank first");opt.value="";select.appendChild(opt);}
    const chosen=bank[selectedChapter];
    $("newChapterTitle").value="";
    $("renameChapterBtn").disabled=!chosen;$("deleteChapterBtn").disabled=!chosen;
  }
  function renderQuestions(){
    const list=$("questionList");list.innerHTML="";
    const chapter=bank[selectedChapter];
    if(!chapter){list.appendChild(make("div","admin-empty","Load a question bank first."));return;}
    if(!chapter.questions.length){list.appendChild(make("div","admin-empty","No questions yet. Create the first question before exporting this chapter."));return;}
    chapter.questions.forEach((q,i)=>{
      const item=make("button","admin-list-item"+(i===selectedQuestion?" active":""));
      item.type="button";
      const title=make("strong","",String(q.id)+" · "+(q.question||"Untitled question"));
      const meta=make("small","",q.options.length+" options"+(q.images&&q.images.length?" · "+q.images.length+" image(s)":""));
      item.append(title,meta);item.addEventListener("click",()=>selectQuestion(i));list.appendChild(item);
    });
  }
  function clearQuestionEditor(){
    selectedQuestion=-1;selectedImages=[];
    $("questionEditorTitle").textContent="Question editor · new question";
    $("qId").value="";$("qPrompt").value="";
    for(let i=0;i<4;i++)$("qOption"+i).value="";
    $("qAnswer").value="0";$("qExplanation").value="";$("qDifficulty").value="Medium";$("qCompetency").value="";$("qCompetencyStatus").textContent="Required for every new MCQ. Choose the thinking skill being tested.";
    $("qCompetencyStatus").className="admin-inline-help";
    $("saveQuestionBtn").textContent="Add question to chapter draft";$("deleteQuestionBtn").disabled=true;
    renderQuestionImages();
  }
  function selectQuestion(index){
    const q=bank[selectedChapter]&&bank[selectedChapter].questions[index];if(!q)return;
    selectedQuestion=index;selectedImages=structuredCloneSafe(q.images||[]);
    $("questionEditorTitle").textContent="Editing question "+q.id;
    $("qId").value=String(q.id);$("qPrompt").value=q.question||"";
    for(let i=0;i<4;i++)$("qOption"+i).value=q.options[i]||"";
    $("qAnswer").value=String(q.answer);$("qExplanation").value=q.explanation||"";
    $("qDifficulty").value=["Easy","Medium","Hard","Challenge","Unspecified"].includes(q.difficulty)?q.difficulty:"Medium";
    const tagged=window.C10CompetencyTagger.tagQuestion(q,{subjectId:bankSubject,section:bank[selectedChapter].section,chapterTitle:bank[selectedChapter].title});
    $("qCompetency").value=tagged.competency;
    $("qCompetencyStatus").textContent=tagged.competencyTagStatus==="author-confirmed"?"Author-confirmed competency.":tagged.competencyTagStatus==="inferred"?"Automatically inferred from question wording. Please verify before changing or exporting.":"Provisional label — educator review required before using this tag for advanced paper selection.";
    $("qCompetencyStatus").className="admin-inline-help"+(tagged.competencyTagStatus==="needs-review"?" warning":"");
    $("saveQuestionBtn").textContent="Save question draft";$("deleteQuestionBtn").disabled=false;
    renderQuestions();renderQuestionImages();
  }
  function selectNewQuestion(){
    if(!bankLoaded){setStatus("bankStatus","Load a question bank before adding a question.","error");return;}
    if(!bank[selectedChapter]){setStatus("bankStatus","Choose a chapter first.","error");return;}
    clearQuestionEditor();
    $("qId").value=nextQuestionId();
  }
  function nextQuestionId(){
    const ids=bank.flatMap(c=>c.questions.map(q=>String(q.id)));
    const n=ids.reduce((m,id)=>Math.max(m,Number(id)||0),0)+1;
    return ids.includes("q-"+n)?"q-"+Date.now().toString(36):n;
  }
  function saveQuestion(){
    if(!bankLoaded||!bank[selectedChapter]){setStatus("bankStatus","Load a bank and choose a chapter first.","error");return;}
    const id=$("qId").value.trim(),prompt=$("qPrompt").value.trim();
    const options=[0,1,2,3].map(i=>$("qOption"+i).value.trim());
    const answer=Number($("qAnswer").value),explanation=$("qExplanation").value.trim(),competency=$("qCompetency").value;
    if(!id||!prompt||options.some(v=>!v)||!explanation){setStatus("bankStatus","Complete the ID, question, all four options and explanation.","error");return;}
    if(!window.C10CompetencyTagger.isValid(competency)){setStatus("bankStatus","Choose a competency before saving. Difficulty and competency describe different things.","error");$("qCompetency").focus();return;}
    if(!Number.isInteger(answer)||answer<0||answer>3){setStatus("bankStatus","Choose a valid correct answer.","error");return;}
    if(bank.some((chapter,ci)=>chapter.questions.some((q,qi)=>String(q.id)===id&&!(ci===selectedChapter&&qi===selectedQuestion)))){
      setStatus("bankStatus","Question IDs must be unique across this subject bank.","error");return;
    }
    let images;
    try{images=window.C10QuestionBank.normalizeImages(selectedImages);}catch(error){setStatus("bankStatus",error.message,"error");return;}
    const existing=selectedQuestion>=0?bank[selectedChapter].questions[selectedQuestion]:null;
    const question={...(existing||{}),id,question:prompt,options,answer,explanation,difficulty:$("qDifficulty").value,images,competency,competencyTagStatus:"author-confirmed",competencyTagReason:"Selected by the author in the Admin Question Bank Editor.",competencyTaggerVersion:window.C10CompetencyTagger.version};
    if(selectedQuestion>=0)bank[selectedChapter].questions[selectedQuestion]=question;
    else {bank[selectedChapter].questions.push(question);selectedQuestion=bank[selectedChapter].questions.length-1;}
    validateBank(bank);renderChapters();renderQuestions();selectQuestion(selectedQuestion);
    setBankDirty("Saved question "+id+" in the local draft.");
  }
  function deleteQuestion(){
    const chapter=bank[selectedChapter],q=chapter&&chapter.questions[selectedQuestion];if(!q)return;
    if(!confirm("Remove question "+q.id+" from this local draft? Export the bank to keep the change."))return;
    chapter.questions.splice(selectedQuestion,1);selectedQuestion=-1;
    renderChapters();renderQuestions();clearQuestionEditor();setBankDirty("Question removed from draft.");
  }
  function addChapter(){
    if(!bankLoaded){setStatus("bankStatus","Load a bank before adding a chapter.","error");return;}
    const title=$("newChapterTitle").value.trim();
    if(!title){setStatus("bankStatus","Enter a chapter title.","error");$("newChapterTitle").focus();return;}
    if(bank.some(c=>c.title.toLowerCase()===title.toLowerCase())){setStatus("bankStatus","A chapter with that title already exists.","error");return;}
    const number=bank.reduce((m,c)=>Math.max(m,Number(c.chapter_no)||0),0)+1;
    let key=slug(title),used=new Set(bank.map(c=>String(c.key)));
    if(used.has(key))key+="-"+number;
    bank.push({chapter_no:number,title,key,questions:[]});selectedChapter=bank.length-1;
    renderChapters();renderQuestions();selectNewQuestion();setBankDirty("Added chapter. Add at least one question before publishing.");
  }
  function renameChapter(){
    const chapter=bank[selectedChapter];if(!chapter)return;
    const title=$("newChapterTitle").value.trim();
    if(!title){setStatus("bankStatus","Enter the new chapter title in the field first.","error");return;}
    if(bank.some((c,i)=>i!==selectedChapter&&c.title.toLowerCase()===title.toLowerCase())){setStatus("bankStatus","That chapter title is already used.","error");return;}
    chapter.title=title;renderChapters();renderQuestions();setBankDirty("Chapter renamed. Its stable chapter key was preserved.");
  }
  function deleteChapter(){
    const chapter=bank[selectedChapter];if(!chapter)return;
    if(!confirm("Remove chapter '"+chapter.title+"' and all "+chapter.questions.length+" question(s) from this local draft?"))return;
    bank.splice(selectedChapter,1);selectedChapter=Math.max(0,selectedChapter-1);selectedQuestion=-1;
    if(!bank.length){setStatus("bankStatus","The bank is empty. Add a new chapter before exporting.");}
    renderChapters();renderQuestions();clearQuestionEditor();setBankDirty("Chapter removed from draft.");
  }
  function exportBank(){
    if(!bankLoaded){setStatus("bankStatus","Load a bank first.","error");return;}
    try{validateBank(bank);}catch(error){setStatus("bankStatus","Cannot export: "+error.message,"error");return;}
    const definition=bankDefinition(bankClassId,bankSubject);
    const filename=definition?definition.path.split("/").pop():bankSubject+".json";
    downloadJson(bank,filename);bankDirty=false;
    setStatus("bankStatus","Exported "+filename+". Review and upload it to data/"+filename+" in GitHub. Download all new image assets and place them at their referenced paths.","success");
    updateSummary();renderBankTargetSummary();
  }
  async function importBank(event){
    const file=event.target.files&&event.target.files[0];event.target.value="";if(!file)return;
    try{
      if(bankDirty&&!confirm("Discard unexported changes to the current bank?"))return;
      const data=await parseJsonFile(file);bank=normalizeImportedBank(data,bankSubject);validateBank(bank);
      bankLoaded=true;bankDirty=true;selectedChapter=0;selectedQuestion=-1;
      renderChapters();renderQuestions();clearQuestionEditor();
      setStatus("bankStatus","Imported "+file.name+" as a local draft. Export it after any edits.","success");updateSummary();
    }catch(error){setStatus("bankStatus",error.message||"Unable to import bank.","error");}
  }
  function onImageFileChanged(){
    if(selectedImageUrl)URL.revokeObjectURL(selectedImageUrl);
    selectedImageFile=$("imageFile").files&&$("imageFile").files[0]||null;
    selectedImageUrl="";
    if(!selectedImageFile)return;
    if(!/^image\/(png|jpeg|webp|gif)$/.test(selectedImageFile.type)){
      selectedImageFile=null;$("imageFile").value="";setStatus("bankStatus","Use PNG, JPEG, WebP or GIF for question diagrams.","error");return;
    }
    selectedImageUrl=URL.createObjectURL(selectedImageFile);
    const ext=selectedImageFile.name.includes(".")?selectedImageFile.name.split(".").pop().toLowerCase():"png";
    const stem=slug(selectedImageFile.name.replace(/\.[^.]+$/,""));
    $("imagePath").value="./assets/questions/class-"+bankClassId+"/"+bankSubject+"/"+stem+"."+ext;
    if(!$("imageAlt").value.trim())$("imageAlt").value=selectedImageFile.name.replace(/\.[^.]+$/,"").replace(/[-_]+/g," ");
    setStatus("bankStatus","Selected "+selectedImageFile.name+". Add alt text, then attach it to the question.");
  }
  function addImageToQuestion(){
    const path=$("imagePath").value.trim(),alt=$("imageAlt").value.trim(),caption=$("imageCaption").value.trim();
    if(!path||!alt){setStatus("bankStatus","A repository path and meaningful alternative text are required.","error");return;}
    try{window.C10QuestionBank.normalizeImages([{src:path,alt,caption}]);}catch(error){setStatus("bankStatus",error.message,"error");return;}
    if(selectedImageFile){
      const previous=pendingAssetByPath.get(path);
      if(previous&&previous.file!==selectedImageFile){setStatus("bankStatus","That asset path is already used by another pending file. Choose a different path.","error");return;}
      const asset={path,file:selectedImageFile,previewUrl:selectedImageUrl};
      if(!previous){pendingAssets.push(asset);pendingAssetByPath.set(path,asset);}
    }
    selectedImages.push({src:path,alt,caption});
    selectedImageFile=null;selectedImageUrl="";$("imageFile").value="";$("imagePath").value="";$("imageAlt").value="";$("imageCaption").value="";
    renderQuestionImages();renderPendingAssets();setBankDirty("Attached image metadata to the current editor. Save the question to keep it in the bank draft.");
  }
  function renderQuestionImages(){
    const container=$("questionImageList");container.innerHTML="";
    if(!selectedImages.length){container.appendChild(make("div","admin-empty",selectedQuestion<0?"No images attached to the new question.":"No images attached to this question."));return;}
    selectedImages.forEach((image,index)=>{
      const row=make("div","admin-image-row"),preview=make("img");
      const pending=pendingAssetByPath.get(image.src);
      preview.src=pending?pending.previewUrl:image.src;preview.alt=image.alt;
      const text=make("div");text.append(make("strong","",image.alt),make("small","",image.src+(image.caption?" · "+image.caption:"")));
      const actions=make("div","admin-image-actions");
      actions.appendChild(button("Remove","danger",()=>{selectedImages.splice(index,1);renderQuestionImages();setBankDirty("Removed image metadata.");}));
      row.append(preview,text,actions);container.appendChild(row);
    });
  }
  function renderPendingAssets(){
    const list=$("pendingAssets");list.innerHTML="";
    if(!pendingAssets.length){list.appendChild(make("div","admin-empty","No new image assets. Existing repository paths can be referenced directly."));return;}
    pendingAssets.forEach(asset=>{
      const row=make("div","admin-image-row"),img=make("img");img.src=asset.previewUrl;img.alt=asset.file.name;
      const info=make("div");info.append(make("strong","",asset.file.name),make("small","",asset.path+" · "+Math.round(asset.file.size/1024)+" KB"));
      const actions=make("div","admin-image-actions");
      actions.appendChild(button("Download file","secondary",()=>{downloadBlob(asset.file,asset.path.split("/").pop());asset.downloaded=true;}));
      row.append(img,info,actions);list.appendChild(row);
    });
  }

  // CLASSES
  async function loadClasses(){
    try{
      const response=await fetch("./data/classes.json",{cache:"no-store"});
      if(!response.ok)throw new Error("Could not load classes.json.");
      const data=await response.json();
      if(!data||data.kind!=="class-catalog"||!Array.isArray(data.classes))throw new Error("Published class catalogue has an invalid shape.");
      classCatalog=data;classesDirty=false;renderClasses();renderLeaderClassOptions();renderBankSelectors(bankClassId);updateSummary();setStatus("classesStatus","Loaded "+activeClasses().length+" active classes.","success");
      setStatus("overviewStatus","Class catalogue and knowledge-base manifest loaded. This workspace prepares local drafts; it does not publish files.");
    }catch(error){setStatus("classesStatus",error.message||"Class catalogue failed to load.","error");}
  }
  function renderClasses(){
    renderStudyLibraryPreviewClassOptions();
    const container=$("classesTable");container.innerHTML="";
    const table=make("table","admin-table"),thead=make("thead"),hr=make("tr");
    ["Class ID","Display label","Subjects","Status","Actions"].forEach(x=>hr.appendChild(make("th","",x)));thead.appendChild(hr);table.appendChild(thead);
    const body=make("tbody");
    classCatalog.classes.slice().sort((a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)).forEach(item=>{
      const tr=make("tr");tr.append(make("td","",item.classId),make("td","",item.label),make("td","",(item.subjects||[]).map(id=>SUBJECTS[id]||id).join(", ")||"None mapped"),make("td","",item.active===false?"Inactive":"Active"));
      const td=make("td");td.appendChild(button(item.active===false?"Activate":"Deactivate","secondary",()=>{
        item.active=item.active===false;classesDirty=true;renderClasses();renderLeaderClassOptions();setStatus("classesStatus","Class change is a local draft. Export classes.json to keep it.","success");updateSummary();
      }));
      td.appendChild(button("Edit subjects","secondary",()=>{
        const current=(item.subjects||[]).join(",");
        const value=prompt("Enter subject IDs separated by commas: science, mathematics, english, social-science, hindi",current);
        if(value===null)return;
        const chosen=[...new Set(value.split(",").map(x=>x.trim()).filter(x=>Object.prototype.hasOwnProperty.call(SUBJECTS,x)))];
        item.subjects=chosen;classesDirty=true;renderClasses();setStatus("classesStatus","Subject mapping updated in this local draft. Export classes.json and publish it to make the change live.","success");
      }));
      td.appendChild(button("Rename","secondary",()=>{
        const label=prompt("Display label for "+item.classId,item.label);
        if(label&&label.trim()){item.label=label.trim();classesDirty=true;renderClasses();renderLeaderClassOptions();setStatus("classesStatus","Class label updated in this draft. Export classes.json.","success");}
      }));
      td.appendChild(button("Remove","danger",()=>{
        if(!confirm("Remove "+item.label+" from the published class catalogue draft? Existing historic backups are not deleted."))return;
        classCatalog.classes=classCatalog.classes.filter(x=>x!==item);classesDirty=true;renderClasses();renderLeaderClassOptions();setStatus("classesStatus","Class removed from this draft. Export classes.json.","success");updateSummary();
      }));
      tr.appendChild(td);body.appendChild(tr);
    });
    table.appendChild(body);container.appendChild(table);
    if(!classCatalog.classes.length)container.appendChild(make("div","admin-empty","No classes defined. Add a class."));
  }
  function addClass(){
    const id=$("classId").value.trim(),label=$("classLabel").value.trim();
    if(!/^[A-Za-z0-9_-]{1,20}$/.test(id)){setStatus("classesStatus","Class ID must use 1–20 letters, numbers, hyphens or underscores.","error");return;}
    if(!label){setStatus("classesStatus","Enter a display label.","error");return;}
    if(classCatalog.classes.some(x=>String(x.classId).toLowerCase()===id.toLowerCase())){setStatus("classesStatus","That class ID already exists.","error");return;}
    const subjectSelect=$("classSubjects");
    const subjects=subjectSelect?Array.from(subjectSelect.options||[]).filter(option=>option.selected).map(option=>option.value).filter(id=>Object.prototype.hasOwnProperty.call(SUBJECTS,id)):[];
    classCatalog.classes.push({classId:id,label,sortOrder:classCatalog.classes.length+1,active:true,subjects});classesDirty=true;
    $("classId").value="";$("classLabel").value="";if($("classSubjects"))[...$("classSubjects").options].forEach(option=>option.selected=false);
    renderClasses();renderLeaderClassOptions();updateSummary();setStatus("classesStatus","Added class to local draft. Export classes.json and publish it via GitHub.","success");
  }
  function exportClasses(){downloadJson(classCatalog,"classes.json");classesDirty=false;setStatus("classesStatus","Exported classes.json. Upload it to data/classes.json to publish the class catalogue.","success");}
  function renderLeaderClassOptions(){
    const select=$("leaderClass"),previous=select.value;select.innerHTML="";
    const first=make("option","","All imported classes");first.value="";select.appendChild(first);
    const ids=new Set(studentBackups.map(item=>String(item.backup.profile.classLevel||"")));
    [...ids].filter(Boolean).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).forEach(id=>{
      const opt=make("option","",classLabel(id));opt.value=id;select.appendChild(opt);
    });
    if([...select.options].some(option=>option.value===previous))select.value=previous;
  }

  // KNOWLEDGE BASE INVENTORY
  async function loadManifest(){
    try{
      const response=await fetch("./data/knowledge-base.json",{cache:"no-store"});
      if(!response.ok)throw new Error("Could not load knowledge-base.json.");
      const data=await response.json();
      if(!data||data.kind!=="knowledge-base-manifest"||!Array.isArray(data.resources))throw new Error("Knowledge-base manifest has an invalid shape.");
      knowledgeManifest=data;renderKnowledgeTable();setStatus("knowledgeStatus","Loaded "+knowledgeManifest.resources.length+" resource manifest record(s).");
    }catch(error){setStatus("knowledgeStatus",error.message||"Could not load resource manifest.","error");}
  }
  function selectedResourceChanged(){
    if(selectedResourceUrl)URL.revokeObjectURL(selectedResourceUrl);
    selectedResourceFile=$("resourceFile").files&&$("resourceFile").files[0]||null;
    selectedResourceUrl="";
    if(!selectedResourceFile)return;
    selectedResourceUrl=URL.createObjectURL(selectedResourceFile);
    if(!$("resourceTitle").value.trim())$("resourceTitle").value=selectedResourceFile.name.replace(/\.[^.]+$/,"");
    if(!$("resourcePath").value.trim())$("resourcePath").value="knowledge/"+slug($("resourceSubject").value||"general")+"/"+slug(selectedResourceFile.name.replace(/\.[^.]+$/,""))+(selectedResourceFile.name.includes(".")?"."+selectedResourceFile.name.split(".").pop().toLowerCase():"");
    const fileType=selectedResourceFile.type==="application/pdf"?" PDF":selectedResourceFile.type.startsWith("image/")?" image":" file";
    setStatus("knowledgeStatus","Selected "+selectedResourceFile.name+" ("+Math.round(selectedResourceFile.size/1024)+" KB). It will be downloaded separately for manual repository upload.");
  }
  function addResource(){
    if(!selectedResourceFile){setStatus("knowledgeStatus","Choose a resource file first.","error");return;}
    const title=$("resourceTitle").value.trim(),path=$("resourcePath").value.trim();
    if(!title||!path){setStatus("knowledgeStatus","A resource title and repository path are required.","error");return;}
    if(!/^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9._~!%()-]+(?:\/[A-Za-z0-9._~!%()-]+)*$/.test(path)){setStatus("knowledgeStatus","Use a safe repository-relative path such as knowledge/science/chapter.pdf.","error");return;}
    if(knowledgeManifest.resources.some(r=>r.path===path)){setStatus("knowledgeStatus","That repository path already exists in the manifest.","error");return;}
    const rawClasses=$("resourceClassIds").value.trim();
    const classIds=rawClasses?rawClasses.split(",").map(value=>value.trim()).filter(Boolean):[];
    if(classIds.some(id=>!/^[A-Za-z0-9_-]{1,20}$/.test(id))){setStatus("knowledgeStatus","Enter class IDs separated by commas, for example 6, 10. Leave blank for all classes.","error");return;}
    const resource={resourceId:"resource-"+Date.now().toString(36),title,type:$("resourceType").value,
      subject:$("resourceSubject").value,chapter:$("resourceChapter").value.trim(),summary:$("resourceSummary").value.trim(),
      classIds,path,rightsNote:$("resourceRights").value.trim(),mimeType:selectedResourceFile.type||"application/octet-stream",
      sizeBytes:selectedResourceFile.size,status:"draft"};
    knowledgeManifest.resources.push(resource);manifestDirty=true;
    pendingResources.push({resource,file:selectedResourceFile,previewUrl:selectedResourceUrl});
    selectedResourceFile=null;selectedResourceUrl="";$("resourceFile").value="";
    $("resourceTitle").value="";$("resourceChapter").value="";$("resourceClassIds").value="";$("resourceSummary").value="";$("resourcePath").value="";$("resourceRights").value="";
    renderPendingResources();renderKnowledgeTable();setStatus("knowledgeStatus","Added resource metadata to the local manifest. Download the file and manifest, then upload the file to the exact path shown.","success");
  }
  function renderPendingResources(){
    const list=$("pendingResources");list.innerHTML="";
    if(!pendingResources.length){list.appendChild(make("div","admin-empty","No resource files selected in this session."));return;}
    pendingResources.forEach(record=>{
      const row=make("div","admin-image-row");
      const icon=make("div","","📄");icon.style.fontSize="1.7rem";icon.style.textAlign="center";
      const meta=make("div");meta.append(make("strong","",record.file.name),make("small","",record.resource.path+" · "+Math.round(record.file.size/1024)+" KB"));
      const actions=make("div","admin-image-actions");
      actions.appendChild(button("Download file","secondary",()=>{downloadBlob(record.file,record.resource.path.split("/").pop());record.downloaded=true;}));
      row.append(icon,meta,actions);list.appendChild(row);
    });
  }
  function renderKnowledgeTable(){
    const container=$("knowledgeTable");container.innerHTML="";
    if(!knowledgeManifest.resources.length){container.appendChild(make("div","admin-empty","No knowledge resources are registered yet."));return;}
    const table=make("table","admin-table"),thead=make("thead"),hr=make("tr");
    ["Title","Type","Subject","Classes","Repository path","Status","Actions"].forEach(x=>hr.appendChild(make("th","",x)));thead.appendChild(hr);table.appendChild(thead);
    const body=make("tbody");
    knowledgeManifest.resources.forEach(resource=>{
      const tr=make("tr");
      const classLabel=Array.isArray(resource.classIds)&&resource.classIds.length?resource.classIds.join(", "):"All classes";
      const status=resource.status||"draft";
      tr.append(make("td","",resource.title),make("td","",resource.type),make("td","",resource.subject||"—"),make("td","",classLabel),make("td","",resource.path),make("td","",status));
      const actions=make("td");
      actions.appendChild(button(status==="published"?"Unpublish":"Publish",status==="published"?"secondary":"",()=>{
        if(status==="published"){
          if(!confirm("Hide this resource from the student Study Library? The repository file will not be deleted."))return;
          resource.status="draft";
        }else{
          if(!String(resource.rightsNote||"").trim()){setStatus("knowledgeStatus","Add a rights/source note before publishing this resource.","error");return;}
          if(!confirm("Confirm the file has been committed to the exact repository path and you have permission to share it publicly with learners: "+resource.path+"?"))return;
          resource.status="published";
        }
        manifestDirty=true;renderKnowledgeTable();setStatus("knowledgeStatus","Resource marked "+resource.status+". Export knowledge-base.json and publish it to make the change live.","success");
      }));
      actions.appendChild(button("Remove","danger",()=>{
        if(!confirm("Remove this resource entry from the local manifest? This does not delete any file already published in GitHub."))return;
        knowledgeManifest.resources=knowledgeManifest.resources.filter(x=>x.resourceId!==resource.resourceId);manifestDirty=true;
        pendingResources=pendingResources.filter(x=>x.resource.resourceId!==resource.resourceId);
        renderKnowledgeTable();renderPendingResources();
      }));tr.appendChild(actions);body.appendChild(tr);
    });
    table.appendChild(body);container.appendChild(table);
  }
  function exportManifest(){downloadJson(knowledgeManifest,"knowledge-base.json");manifestDirty=false;setStatus("knowledgeStatus","Exported knowledge-base.json. Upload it to data/knowledge-base.json. Upload resource files separately and ensure rights permit public redistribution.","success");}
  $("importManifestBtn").addEventListener("click",()=>$("manifestFile").click());
  async function importManifest(event){
    const file=event.target.files&&event.target.files[0];event.target.value="";if(!file)return;
    try{
      const data=await parseJsonFile(file);
      if(!data||data.kind!=="knowledge-base-manifest"||!Array.isArray(data.resources))throw new Error("Unsupported knowledge-base manifest.");
      const invalidResource=data.resources.some(r=>{
        const path=String(r&&r.path||"").trim();
        const parts=path.split("/");
        const safePath=!!path&&!path.startsWith("/")&&!path.includes(":")&&parts.every(part=>part&&part!=="."&&part!==".."&&/^[A-Za-z0-9._~!%()-]+$/.test(part));
        const validClasses=r.classIds===undefined||(Array.isArray(r.classIds)&&r.classIds.every(id=>/^[A-Za-z0-9_-]{1,20}$/.test(String(id))));
        const validStatus=r.status===undefined||["draft","published"].includes(r.status);
        const hasRights=r.status!=="published"||String(r.rightsNote||"").trim().length>0;
        return !r.resourceId||!r.title||!r.type||!safePath||!validClasses||!validStatus||!hasRights;
      });
      if(invalidResource)throw new Error("Every resource needs an ID, title, type and safe repository path. Class IDs, publication status and rights notes must also be valid.");
      knowledgeManifest=data;manifestDirty=true;renderKnowledgeTable();setStatus("knowledgeStatus","Imported resource manifest as a local draft.","success");
    }catch(error){setStatus("knowledgeStatus",error.message||"Unable to import manifest.","error");}
  }

  // STUDENTS, REPORTS AND LEADERBOARDS (uploaded backups only)
  function completedAttempts(record,subject=""){
    const entries=reportBanksForClass(record.backup.profile.classLevel).filter(entry=>!subject||entry.subjectId===subject),rows=[];
    entries.forEach(entry=>{
      const data=record.backup.subjectData[entry.id]||record.backup.subjectData[entry.subjectId],ledger=data&&data.ledger;
      (ledger&&Array.isArray(ledger.attempts)?ledger.attempts:[]).forEach(attempt=>{
        if(!["submitted","timed-out"].includes(attempt.status)||Number(attempt.maxScore)<=0)return;
        const score=Number(attempt.score??attempt.correctCount),max=Number(attempt.maxScore);if(!Number.isFinite(score)||!Number.isFinite(max)||max<=0)return;
        rows.push({...attempt,subjectId:entry.subjectId,subjectTitle:entry.title,percentage:Math.round(score/max*100)});
      });
    });
    return rows.sort((a,b)=>String(b.submittedAt||b.startedAt).localeCompare(String(a.submittedAt||a.startedAt)));
  }
  function studentStats(record,subject=""){
    const attempts=completedAttempts(record,subject),avg=attempts.length?Math.round(attempts.reduce((s,a)=>s+a.percentage,0)/attempts.length):null;
    const last=attempts[0]&&(attempts[0].submittedAt||attempts[0].startedAt);
    return {attempts,attemptCount:attempts.length,average:avg,last};
  }
  function readableDate(value){
    if(!value)return "—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":d.toLocaleDateString();
  }
  function renderStudents(){
    $("statStudents").textContent=String(studentBackups.length);
    const container=$("studentsTable");container.innerHTML="";
    if(!studentBackups.length){container.appendChild(make("div","admin-empty","Import one or more private student backup JSON files to view profile data and progress reports."));setStatus("studentStatus","No student backups loaded.");renderLeaderClassOptions();updateSummary();return;}
    const table=make("table","admin-table"),thead=make("thead"),hr=make("tr");
    ["Student ID","Display name","School","Class","Tests","Avg. score","Last activity","Actions"].forEach(x=>hr.appendChild(make("th","",x)));thead.appendChild(hr);table.appendChild(thead);
    const body=make("tbody");
    studentBackups.forEach(record=>{
      const p=record.backup.profile,stats=studentStats(record);
      const tr=make("tr");
      tr.append(make("td","",p.studentId),make("td","",p.displayName),make("td","",p.school),make("td","",classLabel(p.classLevel)),make("td","",stats.attemptCount),make("td","",stats.average==null?"—":stats.average+"%"),make("td","",readableDate(stats.last)));
      const actions=make("td"),edit=button("Edit","secondary",()=>openProfileEditor(record));
      actions.append(edit,button("Download backup","secondary",()=>downloadStudentBackup(record)),button("Remove","danger",()=>removeStudent(record)));
      tr.appendChild(actions);body.appendChild(tr);
    });
    table.appendChild(body);container.appendChild(table);
    setStatus("studentStatus",studentBackups.length+" student backup(s) loaded in memory. "+studentBackups.reduce((n,r)=>n+studentStats(r).attemptCount,0)+" completed test record(s) found.","success");
    renderLeaderClassOptions();updateSummary();
  }
  async function importStudentBackups(event){
    const files=Array.from(event.target.files||[]);event.target.value="";
    if(!files.length)return;
    let imported=0,errors=[];
    for(const file of files){
      try{
        const backup=await parseJsonFile(file);
        if(!window.C10ProfileModel.isValidBackup(backup))throw new Error("not a valid C10 Playground v1 backup");
        const key=String(backup.profile.profileId);
        const record={backup,sourceFilename:file.name,importedAt:new Date().toISOString()};
        const existing=studentBackups.findIndex(item=>String(item.backup.profile.profileId)===key);
        if(existing>=0)studentBackups[existing]=record;else studentBackups.push(record);
        imported++;
      }catch(error){errors.push(file.name+": "+(error.message||"invalid backup"));}
    }
    renderStudents();
    setStatus("studentStatus",imported+" backup(s) imported."+(errors.length?" Rejected: "+errors.join(" · "):"")+" Data remains in this tab's memory only.",errors.length?"error":"success");
  }
  function removeStudent(record){
    if(!confirm("Remove "+record.backup.profile.displayName+" from the imported workbench list? This does not erase data from the student's device."))return;
    studentBackups=studentBackups.filter(item=>item!==record);renderStudents();renderLeaderboard();
  }
  function openProfileEditor(record){
    editingStudentProfileId=String(record.backup.profile.profileId);
    const p=record.backup.profile;
    $("editStudentName").value=p.displayName||"";$("editStudentSchool").value=p.school||"";
    $("editStudentCity").value=p.city||"";$("editStudentState").value=p.state||"";
    const select=$("editStudentClass");select.innerHTML="";
    classCatalog.classes.forEach(item=>{const opt=make("option","",item.label);opt.value=String(item.classId);select.appendChild(opt);});
    if(!classCatalog.classes.some(item=>String(item.classId)===String(p.classLevel))){const opt=make("option","",classLabel(p.classLevel)+" (not in catalogue)");opt.value=String(p.classLevel);select.appendChild(opt);}
    select.value=String(p.classLevel);
    $("studentEditStatus").textContent="Editing imported backup: "+p.studentId;
    $("profileEditorModal").classList.remove("hide");$("editStudentName").focus();
  }
  function closeProfileEditor(){
    $("profileEditorModal").classList.add("hide");editingStudentProfileId=null;
  }
  function getEditingStudent(){return studentBackups.find(item=>String(item.backup.profile.profileId)===editingStudentProfileId)||null;}
  function saveEditedStudent(){
    const record=getEditingStudent();if(!record){setStatus("studentEditStatus","Student backup is no longer loaded.","error");return;}
    const profile=record.backup.profile;
    const proposed={...profile,displayName:$("editStudentName").value.trim(),school:$("editStudentSchool").value.trim(),
      classLevel:$("editStudentClass").value,city:$("editStudentCity").value.trim(),state:$("editStudentState").value.trim(),updatedAt:new Date().toISOString()};
    if(!window.C10ProfileModel.validateProfile(proposed)){setStatus("studentEditStatus","Profile is not valid. Complete all required fields and use a recognised Indian State/UT.","error");return;}
    record.backup.profile=proposed;
    $("studentEditStatus").textContent="Profile updated inside the imported backup only. Download the revised backup if needed.";
    renderStudents();renderLeaderboard();
  }
  function downloadStudentBackup(record){
    const file="c10-playground-backup-"+slug(record.backup.profile.studentId)+"-"+new Date().toISOString().slice(0,10)+".json";
    downloadJson(record.backup,file);
    setStatus("studentStatus","Downloaded revised/private backup for "+record.backup.profile.studentId+". The student must import it on their device for the change to take effect.","success");
  }
  function clearImportedStudents(){
    if(!studentBackups.length)return;
    if(!confirm("Clear all imported student backups from this workbench session? Original files and student devices are not changed."))return;
    studentBackups=[];renderStudents();renderLeaderboard();
  }
  function progressReportRows(){
    const rows=[["Student ID","Display name","School","Class","City","State / UT","Subject","Mode","Started at","Submitted at","Score","Max score","Percentage","Duration seconds","Status"]];
    studentBackups.forEach(record=>{
      const p=record.backup.profile,attempts=completedAttempts(record);
      if(!attempts.length){rows.push([p.studentId,p.displayName,p.school,classLabel(p.classLevel),p.city,p.state,"","","","","","","","","No completed tests"]);return;}
      attempts.forEach(a=>rows.push([p.studentId,p.displayName,p.school,classLabel(p.classLevel),p.city,p.state,a.subjectTitle,a.mode||"",a.startedAt||"",a.submittedAt||"",a.score??a.correctCount??"",a.maxScore??"",a.percentage,a.durationSeconds??"",a.status||""]));
    });
    return rows;
  }
  function exportProgressReport(){
    if(!studentBackups.length){setStatus("studentStatus","Import student backups before exporting a progress report.","error");return;}
    downloadCsv(progressReportRows(),"c10-progress-report-"+new Date().toISOString().slice(0,10)+".csv");
    setStatus("studentStatus","Progress report downloaded. Keep it private; it contains student profile details.","success");
  }
  function renderLeaderboard(){
    const container=$("leaderboardTable");container.innerHTML="";
    const subject=$("leaderSubject").value,classId=$("leaderClass").value;
    const ranked=studentBackups.filter(record=>!classId||String(record.backup.profile.classLevel)===classId)
      .map(record=>({record,stats:studentStats(record,subject)}))
      .filter(item=>item.stats.attemptCount)
      .sort((a,b)=>b.stats.average-a.stats.average||b.stats.attemptCount-a.stats.attemptCount||String(a.record.backup.profile.displayName).localeCompare(String(b.record.backup.profile.displayName)));
    if(!ranked.length){container.appendChild(make("div","admin-empty","No completed tests match these filters. Import student backups and/or change the filters."));setStatus("leaderboardStatus","No ranked students for the selected filters.");return;}
    const table=make("table","admin-table"),thead=make("thead"),hr=make("tr");
    ["Rank","Student","Class","Subject scope","Tests","Average score","Best score","Last activity"].forEach(x=>hr.appendChild(make("th","",x)));thead.appendChild(hr);table.appendChild(thead);
    const body=make("tbody");
    ranked.forEach((item,i)=>{
      const p=item.record.backup.profile,attempts=item.stats.attempts;
      const best=Math.max(...attempts.map(a=>a.percentage));
      const tr=make("tr");
      tr.append(make("td","",i+1),make("td","",p.displayName+" · "+p.studentId),make("td","",classLabel(p.classLevel)),make("td","",subject?SUBJECTS[subject]:"All subjects"),make("td","",item.stats.attemptCount),make("td","",item.stats.average+"%"),make("td","",best+"%"),make("td","",readableDate(item.stats.last)));
      body.appendChild(tr);
    });
    table.appendChild(body);container.appendChild(table);
    setStatus("leaderboardStatus","Ranking "+ranked.length+" student(s) by average completed-test percentage. Based only on imported backups.","success");
  }
  function exportLeaderboard(){
    const subject=$("leaderSubject").value,classId=$("leaderClass").value;
    const ranked=studentBackups.filter(record=>!classId||String(record.backup.profile.classLevel)===classId)
      .map(record=>({record,stats:studentStats(record,subject)})).filter(item=>item.stats.attemptCount)
      .sort((a,b)=>b.stats.average-a.stats.average||b.stats.attemptCount-a.stats.attemptCount);
    const rows=[["Rank","Student ID","Display name","School","Class","Subject","Completed tests","Average score","Best score","Last activity"]];
    ranked.forEach((item,i)=>rows.push([i+1,item.record.backup.profile.studentId,item.record.backup.profile.displayName,item.record.backup.profile.school,classLabel(item.record.backup.profile.classLevel),subject?SUBJECTS[subject]:"All subjects",item.stats.attemptCount,item.stats.average,Math.max(...item.stats.attempts.map(a=>a.percentage)),item.stats.last||""]));
    downloadCsv(rows,"c10-leaderboard-"+new Date().toISOString().slice(0,10)+".csv");
  }
  function updateSummary(){
    $("statQuestions").textContent=publishedQuestionTotal===null?"…":publishedQuestionTotal.toLocaleString();
    $("statClasses").textContent=String(activeClasses().length);
    $("statStudents").textContent=String(studentBackups.length);
    renderBankTargetSummary();
  }

  function countBankQuestions(data){
    const chapters=Array.isArray(data)?data:(data&&Array.isArray(data.chapters)?data.chapters:null);
    if(!chapters)throw new Error("JSON is not a supported chapter/question bank.");
    return {chapters:chapters.length,questions:chapters.reduce((total,chapter)=>total+(Array.isArray(chapter.questions)?chapter.questions.length:0),0)};
  }

  function renderQuestionBankInventory(){
    const container=$("questionBankInventory");
    if(!container)return;
    container.innerHTML="";
    const table=make("table","admin-table"),thead=make("thead"),head=make("tr");
    ["Published bank","Chapters","Questions","Status"].forEach(label=>head.appendChild(make("th","",label)));
    thead.appendChild(head);table.appendChild(thead);
    const body=make("tbody");
    publishedBankInventory.forEach(record=>{
      const tr=make("tr");
      tr.append(make("td","",record.label),make("td","",record.chapters===null?"—":record.chapters.toLocaleString()),
        make("td","",record.questions===null?"—":record.questions.toLocaleString()),
        make("td","",record.error?"Unavailable":"Loaded"));
      body.appendChild(tr);
    });
    const totalRow=make("tr");
    totalRow.append(make("td","","Total across available primary banks"),make("td","","—"),
      make("td","",publishedQuestionTotal===null?"…":publishedQuestionTotal.toLocaleString()),make("td","","Calculated from JSON"));
    body.appendChild(totalRow);table.appendChild(body);container.appendChild(table);
  }

  async function loadPublishedQuestionSummary(){
    publishedBankInventory=await Promise.all(PUBLISHED_QUESTION_BANKS.map(async definition=>{
      try{
        const response=await fetch("./data/"+definition.path,{cache:"no-store"});
        if(!response.ok)throw new Error("HTTP "+response.status);
        const counts=countBankQuestions(await response.json());
        return {...definition,...counts,error:""};
      }catch(error){
        return {...definition,chapters:null,questions:null,error:error&&error.message?error.message:"Could not load"};
      }
    }));
    publishedQuestionTotal=publishedBankInventory.reduce((total,record)=>total+(Number.isFinite(record.questions)?record.questions:0),0);
    renderQuestionBankInventory();renderBankTargetSummary();
    updateSummary();
    const available=publishedBankInventory.filter(record=>!record.error).length;
    const missing=publishedBankInventory.filter(record=>record.error);
    const message=publishedQuestionTotal.toLocaleString()+" questions counted across "+available+" available primary banks."+
      (missing.length?" Unavailable bank file(s): "+missing.map(record=>record.path+" ("+record.error+")").join(", ")+".":"");
    const status=$("questionBankInventoryStatus");
    if(status){status.textContent=message;status.className="admin-status"+(missing.length?"":" success");}
  }
  function setAccountStatus(message,type=""){setStatus("adminAuthStatus",message,type);}
  function isAdminAuthenticated(){return !!adminIdentity&&adminIdentity.role==="admin"&&window.C10Api&&window.C10Api.isAuthenticated();}
  function guardAdmin(action){if(!isAdminAuthenticated()){setAccountStatus("Sign in with an authorised GitHub administrator after configuring the API service.","error");return false;}return true;}
  function populateAdminStateSelect(select){
    if(!select)return;const current=select.value;select.innerHTML="";
    const first=make("option","","Choose State / UT");first.value="";select.appendChild(first);
    (window.C10ProfileModel.statesAndUTs||[]).forEach(item=>{const opt=make("option","",item.name);opt.value=item.name;select.appendChild(opt);});
    if(current)select.value=current;
  }
  async function populateCentralClassSelects(){
    if(!isAdminAuthenticated())return;
    try{
      const response=await window.C10Api.adminClasses(),classes=response.classes||[];
      const targets=["centralStudentClass","editCentralStudentClass","editStudentClass"];
      targets.forEach(id=>{
        const select=$(id);if(!select)return;const current=select.value;select.innerHTML="";
        classes.filter(item=>Number(item.active)===1||item.active===true).forEach(item=>{const opt=make("option","",item.label);opt.value=String(item.classId);select.appendChild(opt);});
        if(current&&[...select.options].some(option=>option.value===current))select.value=current;
      });
      ["liveProgressClass","liveLeaderClass"].forEach(id=>{
        const select=$(id);if(!select)return;const current=select.value;select.innerHTML="";
        const all=make("option","","All classes");all.value="";select.appendChild(all);
        classes.filter(item=>Number(item.active)===1||item.active===true).forEach(item=>{const opt=make("option","",item.label);opt.value=String(item.classId);select.appendChild(opt);});
        if([...select.options].some(option=>option.value===current))select.value=current;
      });
    }catch(error){setStatus("centralStudentStatus","Could not load central classes: "+error.message,"error");}
  }
  async function initAdminAuth(){
    const login=$("adminLoginBtn"),logoutBtn=$("adminLogoutBtn");
    (window.C10ProfileModel.statesAndUTs||[]).forEach(()=>{});
    populateAdminStateSelect($("centralStudentState"));populateAdminStateSelect($("editCentralStudentState"));
    if(!window.C10Api||!window.C10Api.isConfigured()){
      if(login)login.disabled=true;
      setAccountStatus("Student account creation uses the GitHub JSON flat-file database for this phase. Create an account in the Student Accounts panel, export the JSON, and publish it to data/student-accounts.json in GitHub so the account becomes available to all students. Cloudflare is deferred.","");
      setStatus("centralStudentStatus","GitHub JSON mode is active for this phase. Create an account in the Student Accounts panel and publish the exported JSON to data/student-accounts.json. Static GitHub Pages cannot write to the repository directly.","");
      return;
    }
    if(login)login.hidden=false;
    try{
      const exchanged=await window.C10Api.completeGithubCallback();
      const current=await window.C10Api.currentUser();
      if(current&&current.user&&current.user.role==="admin"){
        adminIdentity=current.user;
        window.dispatchEvent(new Event("c10-auth-changed"));
        if(login)login.hidden=true;if(logoutBtn)logoutBtn.hidden=false;
        $("adminIdentity").hidden=false;$("adminIdentity").textContent="Signed in: "+(adminIdentity.githubLogin||adminIdentity.username);
        setAccountStatus("GitHub identity verified. Central account actions are enabled.","success");
        await populateCentralClassSelects();
        await refreshCentralStudents();
      }else if(current&&current.user&&current.user.role==="student"){
        await window.C10Api.logout();
        setAccountStatus("This is a student account, not an authorised administrator.","error");
      }else{
        setAccountStatus("API is configured. Sign in with an approved GitHub account to use central account management.","");
      }
    }catch(error){setAccountStatus(error.message||"Unable to verify the GitHub session.","error");}
    if(login)login.disabled=false;
    if(login)login.addEventListener("click",async()=>{try{await window.C10Api.githubLogin();}catch(error){setAccountStatus(error.message,"error");}});
    if(logoutBtn)logoutBtn.addEventListener("click",async()=>{try{await window.C10Api.logout();}catch(_){}adminIdentity=null;window.dispatchEvent(new Event("c10-auth-changed"));login.hidden=false;logoutBtn.hidden=true;$("adminIdentity").hidden=true;setAccountStatus("Signed out. Local drafts remain in this tab; central operations require sign-in.");centralStudents=[];renderCentralStudents();});
  }
  function showTemporaryPassword(password,message){
    $("centralTempPasswordBox").hidden=false;$("centralTempPassword").value=password||"";
    setStatus("centralStudentStatus",message||"Temporary password created. Copy and share privately; it will not be shown again.","success");
  }
  async function createCentralStudent(){
    if(!guardAdmin())return;
    const payload={
      username:$("centralStudentUsername").value.trim().toLowerCase(),
      studentId:$("centralStudentId").value.trim(),
      displayName:$("centralStudentName").value.trim(),
      school:$("centralStudentSchool").value.trim(),classId:$("centralStudentClass").value,
      city:$("centralStudentCity").value.trim(),state:$("centralStudentState").value
    };
    try{
      const result=await window.C10Api.createStudent(payload);
      $("centralStudentUsername").value=result.student.username||payload.username;
      $("centralStudentId").value=result.student.studentId||"";
      showTemporaryPassword(result.temporaryPassword,"Student account "+result.student.username+" created (Student ID "+result.student.studentId+"). Copy the temporary password now; the student must change it at first sign-in.");
      await refreshCentralStudents();
    }catch(error){setStatus("centralStudentStatus",error.message,"error");}
  }
  function renderCentralStudents(){
    const container=$("centralStudentsTable");if(!container)return;container.innerHTML="";
    if(!isAdminAuthenticated()){container.appendChild(make("div","admin-empty","Sign in with an authorised GitHub account to view centrally managed student accounts."));return;}
    if(!centralStudents.length){container.appendChild(make("div","admin-empty","No central student accounts yet. Create the first account above."));return;}
    const table=make("table","admin-table"),thead=make("thead"),head=make("tr");
    ["Username","Student ID","Student","Class","Status","Tests","Avg. score","Actions"].forEach(label=>head.appendChild(make("th","",label)));
    thead.appendChild(head);table.appendChild(thead);const body=make("tbody");
    centralStudents.forEach(student=>{
      const tr=make("tr");
      tr.append(make("td","",student.username||"—"),make("td","",student.studentId),make("td","",student.displayName+" · "+student.school),make("td","",student.classId),make("td","",student.status==="active"&&Number(student.enabled)===1?"Active":"Suspended"),make("td","",student.attemptCount||0),make("td","",student.averageScore==null?"—":student.averageScore+"%"));
      const actions=make("td");
      actions.appendChild(button("Edit","secondary",()=>openCentralStudentEditor(student)));
      actions.appendChild(button("Reset password","secondary",()=>resetCentralStudentPassword(student)));
      actions.appendChild(button(student.status==="active"?"Suspend":"Activate","secondary",()=>toggleCentralStudent(student)));
      actions.appendChild(button("Remove","danger",()=>removeCentralStudent(student)));
      tr.appendChild(actions);body.appendChild(tr);
    });
    table.appendChild(body);container.appendChild(table);
  }
  async function refreshCentralStudents(){
    if(!guardAdmin())return;
    try{
      const result=await window.C10Api.adminStudents();centralStudents=result.students||[];
      renderCentralStudents();updateSummary();
      setStatus("centralStudentStatus",centralStudents.length+" central account(s) loaded from the database.","success");
      await refreshLiveProgress();await refreshLiveLeaderboard();
    }catch(error){setStatus("centralStudentStatus",error.message,"error");}
  }
  function openCentralStudentEditor(student){
    editingCentralStudentId=student.studentId;
    $("editCentralStudentName").value=student.displayName||"";
    $("editCentralStudentSchool").value=student.school||"";
    $("editCentralStudentClass").value=String(student.classId||"");
    $("editCentralStudentCity").value=student.city||"";
    $("editCentralStudentState").value=student.state||"";
    $("editCentralStudentStatus").value=student.status==="suspended"||Number(student.enabled)===0?"suspended":"active";
    $("centralStudentEditStatus").textContent="Editing central account "+student.studentId+".";
    $("centralStudentEditorModal").classList.remove("hide");
  }
  function closeCentralStudentEditor(){ $("centralStudentEditorModal").classList.add("hide");editingCentralStudentId=null; }
  async function saveCentralStudent(){
    if(!guardAdmin()||!editingCentralStudentId)return;
    const payload={displayName:$("editCentralStudentName").value.trim(),school:$("editCentralStudentSchool").value.trim(),
      classId:$("editCentralStudentClass").value,city:$("editCentralStudentCity").value.trim(),
      state:$("editCentralStudentState").value,status:$("editCentralStudentStatus").value};
    try{
      await window.C10Api.updateStudent(editingCentralStudentId,payload);
      setStatus("centralStudentEditStatus","Central profile saved.","success");closeCentralStudentEditor();await refreshCentralStudents();
    }catch(error){setStatus("centralStudentEditStatus",error.message,"error");}
  }
  async function resetCentralStudentPassword(student){
    if(!guardAdmin()||!confirm("Reset the password for "+student.studentId+"? Their existing sessions will be revoked."))return;
    try{
      const result=await window.C10Api.resetStudentPassword(student.studentId);
      showTemporaryPassword(result.temporaryPassword,"Password reset for "+student.studentId+". Share this temporary password privately; they must change it after signing in.");
      await refreshCentralStudents();
    }catch(error){setStatus("centralStudentStatus",error.message,"error");}
  }
  async function toggleCentralStudent(student){
    if(!guardAdmin())return;
    const status=student.status==="active"&&Number(student.enabled)===1?"suspended":"active";
    try{await window.C10Api.updateStudent(student.studentId,{status});await refreshCentralStudents();}
    catch(error){setStatus("centralStudentStatus",error.message,"error");}
  }
  async function removeCentralStudent(student){
    if(!guardAdmin()||!confirm("Disable login and remove "+student.studentId+" from active reports? Historical test results are retained for audit."))return;
    try{await window.C10Api.removeStudent(student.studentId);await refreshCentralStudents();}
    catch(error){setStatus("centralStudentStatus",error.message,"error");}
  }
  async function syncClassesToCentral(){
    if(!guardAdmin())return;
    try{
      const result=await window.C10Api.adminClasses(),remote=result.classes||[],byId=new Map(remote.map(item=>[String(item.classId),item]));
      let updated=0,created=0;
      for(const item of classCatalog.classes){
        const previous=byId.get(String(item.classId));
        if(!previous){await window.C10Api.createClass({classId:String(item.classId),label:item.label,sortOrder:item.sortOrder||0});created++;}
        else{await window.C10Api.updateClass(item.classId,{label:item.label,sortOrder:item.sortOrder||0,active:item.active!==false});updated++;}
      }
      await populateCentralClassSelects();
      setStatus("classesStatus","Synced class catalogue to central accounts ("+created+" created, "+updated+" updated).","success");
    }catch(error){setStatus("classesStatus",error.message,"error");}
  }
  function drawRemoteTable(id,headers,rows,emptyText){
    const container=$(id);container.innerHTML="";
    if(!rows.length){container.appendChild(make("div","admin-empty",emptyText));return;}
    const table=make("table","admin-table"),thead=make("thead"),head=make("tr");
    headers.forEach(x=>head.appendChild(make("th","",x)));thead.appendChild(head);table.appendChild(thead);
    const body=make("tbody");
    rows.forEach(row=>{const tr=make("tr");row.forEach(value=>tr.appendChild(make("td","",value==null||value===""?"—":value)));body.appendChild(tr);});
    table.appendChild(body);container.appendChild(table);
  }
  async function refreshLiveProgress(){
    if(!guardAdmin())return;
    try{
      const result=await window.C10Api.progressReport($("liveProgressClass").value,$("liveProgressSubject").value);
      centralProgressRows=result.rows||[];
      drawRemoteTable("liveProgressTable",["Student","Class","Subject","Mode","Score","Submitted"],centralProgressRows.map(row=>[
        row.displayName+" · "+row.studentId,row.classId,row.subjectId,row.mode,
        row.attemptId==null?"No attempts":String(row.score)+"/"+String(row.maxScore)+" ("+row.percentage+"%)",
        row.submittedAt?new Date(row.submittedAt).toLocaleString():"—"
      ]),"No central progress records match these filters.");
      setStatus("liveProgressStatus",centralProgressRows.filter(row=>row.attemptId).length+" completed attempt row(s) returned from the central database.","success");
    }catch(error){setStatus("liveProgressStatus",error.message,"error");}
  }
  function exportLiveProgress(){
    if(!guardAdmin())return;
    downloadCsv([["Student ID","Display name","Class","Subject","Mode","Attempt ID","Status","Score","Max score","Percentage","Started at","Submitted at","Duration seconds"],
      ...centralProgressRows.map(row=>[row.studentId,row.displayName,row.classId,row.subjectId,row.mode,row.attemptId,row.status,row.score,row.maxScore,row.percentage,row.startedAt,row.submittedAt,row.durationSeconds])],
      "c10-live-progress-"+new Date().toISOString().slice(0,10)+".csv");
  }
  async function refreshLiveLeaderboard(){
    if(!guardAdmin())return;
    try{
      const result=await window.C10Api.leaderboard($("liveLeaderClass").value,$("liveLeaderSubject").value);
      centralLeaderboardRows=result.leaderboard||[];
      drawRemoteTable("liveLeaderboardTable",["Rank","Student","Class","Tests","Average","Best","Last activity"],centralLeaderboardRows.map(row=>[
        row.rank,row.displayName+" · "+row.studentId,row.classId,row.testsCompleted,
        row.averageScore==null?"—":row.averageScore+"%",row.bestScore==null?"—":row.bestScore+"%",
        row.lastActivity?new Date(row.lastActivity).toLocaleDateString():"—"
      ]),"No centrally stored attempts match these filters.");
      setStatus("liveLeaderboardStatus",centralLeaderboardRows.length+" student(s) ranked using central attempt records.","success");
    }catch(error){setStatus("liveLeaderboardStatus",error.message,"error");}
  }
  function exportLiveLeaderboard(){
    if(!guardAdmin())return;
    downloadCsv([["Rank","Student ID","Display name","School","Class","Completed tests","Average score","Best score","Last activity"],
      ...centralLeaderboardRows.map(row=>[row.rank,row.studentId,row.displayName,row.school,row.classId,row.testsCompleted,row.averageScore,row.bestScore,row.lastActivity])],
      "c10-live-leaderboard-"+new Date().toISOString().slice(0,10)+".csv");
  }


  function cbseBankSubject(subjectId){
    const value=String(subjectId||"").trim().toLowerCase();
    if(value==="mathematics-basic"||value==="mathematics-standard")return "mathematics";
    if(value==="hindi-a"||value==="hindi-b")return "hindi";
    return value;
  }
  function adminQuestionFingerprint(prompt,options){
    const norm=value=>String(value==null?"":value).normalize("NFKC").toLocaleLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu," ").trim();
    return norm(prompt)+"::"+(Array.isArray(options)?options.map(norm).filter(Boolean).sort().join("|"):"");
  }
  function getAdminQuestionBankState(){
    return {loaded:bankLoaded,dirty:bankDirty,classId:String(bankClassId),subjectId:bankSubject,
      questionCount:bankLoaded?questionCount():0,
      chapters:bankLoaded?bank.map(chapter=>({key:String(chapter.key||slug(chapter.title)),title:chapter.title,
        chapterNo:chapter.chapter_no,questionCount:(chapter.questions||[]).length})):[]};
  }
  async function loadCbseReviewBank(subjectId){
    const targetSubject=cbseBankSubject(subjectId),definition=bankDefinition("10",targetSubject);
    if(!definition)throw new Error("No Class 10 question bank is configured for CBSE subject "+subjectId+".");
    if(bankLoaded&&String(bankClassId)==="10"&&bankSubject===targetSubject)return getAdminQuestionBankState();
    if(bankDirty)throw new Error("Export the current bank draft before switching to another subject. Your unexported edits are protected.");
    renderBankSelectors("10");$("bankClass").value="10";$("bankSubject").value=targetSubject;
    await loadBank();
    if(!bankLoaded||String(bankClassId)!=="10"||bankSubject!==targetSubject)
      throw new Error($("bankStatus").textContent||"The selected Class 10 bank could not be loaded.");
    return getAdminQuestionBankState();
  }
  function addReviewedCbseCandidate(candidate,fields){
    if(!bankLoaded||String(bankClassId)!=="10")throw new Error("Load the matching Class 10 bank before approving a CBSE question.");
    if(!candidate||String(candidate.classId)!=="10"||!candidate.source||String(candidate.source.type||"").toUpperCase()!=="CBSE_PYQ")
      throw new Error("This is not a valid Class 10 CBSE PYQ candidate.");
    if(cbseBankSubject(candidate.subjectId)!==bankSubject)throw new Error("The loaded subject bank does not match this CBSE question.");
    if(candidate.reviewStatus!=="pending-human-review")throw new Error("Only pending CBSE candidates can be approved.");
    if(!fields||fields.confirmed!==true)throw new Error("Confirm that the original paper and marking scheme have been checked.");
    const prompt=String(candidate.prompt||"").trim();
    const options=Array.isArray(candidate.options)?candidate.options.map(option=>({
      optionId:String(option&&option.optionId||"").trim(),text:String(option&&option.text||"").trim()
    })):[];
    if(!prompt||options.length!==4||options.some(option=>!option.optionId||!option.text)||
       new Set(options.map(option=>option.optionId)).size!==4)throw new Error("The candidate must contain a complete question and four labelled options.");
    const answer=options.findIndex(option=>option.optionId===String(fields.correctOptionId||""));
    if(answer<0)throw new Error("Choose the correct option after checking the official marking scheme.");
    const explanation=String(fields.explanation||"").trim();
    if(!explanation)throw new Error("Add an explanation before approving this question.");
    const difficulty=String(fields.difficulty||"");
    if(!["Easy","Medium","Hard","Challenge","Unspecified"].includes(difficulty))throw new Error("Choose a valid difficulty.");
    const competency=String(fields.competency||"");
    if(!window.C10CompetencyTagger.isValid(competency))throw new Error("Choose a valid cognitive competency.");
    const chapterIndex=bank.findIndex(chapter=>String(chapter.key||slug(chapter.title))===String(fields.chapterKey||""));
    if(chapterIndex<0)throw new Error("Choose a chapter in the loaded question bank.");
    const source=candidate.source;
    for(const field of ["year","examType","paperId","questionNumber","subjectCode","reference"])
      if(source[field]==null||!String(source[field]).trim())throw new Error("CBSE provenance is incomplete: "+field+".");
    const year=Number(source.year);
    if(String(source.year).length!==4||!Number.isInteger(year)||year<2000||year>2099)throw new Error("CBSE source year is invalid.");
    const id=String(candidate.candidateId||"").trim();
    if(!id||bank.some(chapter=>(chapter.questions||[]).some(question=>String(question.id)===id)))
      throw new Error("Candidate ID is missing or already exists in this bank.");
    const fingerprint=adminQuestionFingerprint(prompt,options.map(option=>option.text));
    if(bank.some(chapter=>(chapter.questions||[]).some(question=>
      adminQuestionFingerprint(question.question||question.prompt,question.options)===fingerprint)))
      throw new Error("This question already exists in the selected bank. Similar source material must not be added twice.");
    const question={
      id,question:prompt,options:options.map(option=>option.text),answer,explanation,difficulty,images:[],
      source:structuredCloneSafe(source),competency,competencyTagStatus:"author-confirmed",
      competencyTagReason:"Educator verified the original CBSE paper and corresponding official marking scheme in the ExamGuru review workflow.",
      competencyTaggerVersion:window.C10CompetencyTagger.version
    };
    bank[chapterIndex].questions.push(question);
    try{validateBank(bank);}catch(error){bank[chapterIndex].questions.pop();throw error;}
    selectedChapter=chapterIndex;selectedQuestion=bank[chapterIndex].questions.length-1;
    renderChapters();renderQuestions();selectQuestion(selectedQuestion);
    setBankDirty("Added "+id+" as a CBSE-sourced question in the local bank draft. Export the bank JSON before publishing.");
    return {questionId:id,chapterKey:bank[chapterIndex].key,chapterTitle:bank[chapterIndex].title,
      questionCount:questionCount(),source:structuredCloneSafe(source)};
  }

  function init(){
    initTabs();
    initAdminAuth();
    renderBankSelectors(bankClassId);
    $("createCentralStudentBtn").addEventListener("click",createCentralStudent);
    $("refreshCentralStudentsBtn").addEventListener("click",refreshCentralStudents);
    $("copyCentralTempPasswordBtn").addEventListener("click",async()=>{
      const text=$("centralTempPassword").value;if(!text)return;
      try{await navigator.clipboard.writeText(text);setStatus("centralStudentStatus","Temporary password copied. Store/share it privately and securely.","success");}
      catch(_){$("centralTempPassword").focus();$("centralTempPassword").select();setStatus("centralStudentStatus","Copying was blocked by the browser. The temporary password is selected; copy it manually and keep it private.");}
    });
    $("closeCentralStudentEditor").addEventListener("click",closeCentralStudentEditor);
    $("centralStudentEditorModal").addEventListener("click",event=>{if(event.target===$("centralStudentEditorModal"))closeCentralStudentEditor();});
    $("saveCentralStudentBtn").addEventListener("click",saveCentralStudent);
    $("syncClassesBtn").addEventListener("click",syncClassesToCentral);
    $("refreshLiveProgressBtn").addEventListener("click",refreshLiveProgress);
    $("exportLiveProgressBtn").addEventListener("click",exportLiveProgress);
    $("liveProgressClass").addEventListener("change",refreshLiveProgress);
    $("liveProgressSubject").addEventListener("change",refreshLiveProgress);
    $("refreshLiveLeaderboardBtn").addEventListener("click",refreshLiveLeaderboard);
    $("exportLiveLeaderboardBtn").addEventListener("click",exportLiveLeaderboard);
    $("liveLeaderClass").addEventListener("change",refreshLiveLeaderboard);
    $("liveLeaderSubject").addEventListener("change",refreshLiveLeaderboard);

    $("bankClass").addEventListener("change",()=>{
      renderBankSelectors($("bankClass").value);
      loadBank();
    });
    $("bankSubject").addEventListener("change",loadBank);
    $("loadBankBtn").addEventListener("click",loadBank);
    $("chooseBankBtn").addEventListener("click",()=>$("bankFile").click());
    $("bankFile").addEventListener("change",importBank);
    $("bankChapter").addEventListener("change",()=>{selectedChapter=Number($("bankChapter").value)||0;selectedQuestion=-1;renderQuestions();clearQuestionEditor();});
    $("addChapterBtn").addEventListener("click",addChapter);
    $("renameChapterBtn").addEventListener("click",renameChapter);
    $("deleteChapterBtn").addEventListener("click",deleteChapter);
    $("newQuestionBtn").addEventListener("click",selectNewQuestion);
    $("saveQuestionBtn").addEventListener("click",saveQuestion);
    $("deleteQuestionBtn").addEventListener("click",deleteQuestion);
    $("exportBankBtn").addEventListener("click",exportBank);
    $("imageFile").addEventListener("change",onImageFileChanged);
    $("addImageBtn").addEventListener("click",addImageToQuestion);
    $("addClassBtn").addEventListener("click",addClass);
    $("exportClassesBtn").addEventListener("click",exportClasses);
    $("reloadClassesBtn").addEventListener("click",()=>loadClasses());
    $("resourceFile").addEventListener("change",selectedResourceChanged);
    $("addResourceBtn").addEventListener("click",addResource);
    $("exportManifestBtn").addEventListener("click",exportManifest);
    $("manifestFile").addEventListener("change",importManifest);
    $("studentBackups").addEventListener("change",importStudentBackups);
    $("clearStudentsBtn").addEventListener("click",clearImportedStudents);
    $("exportReportBtn").addEventListener("click",exportProgressReport);
    $("leaderClass").addEventListener("change",renderLeaderboard);
    $("leaderSubject").addEventListener("change",renderLeaderboard);
    $("exportLeaderboardBtn").addEventListener("click",exportLeaderboard);
    $("closeProfileEditor").addEventListener("click",closeProfileEditor);
    $("profileEditorModal").addEventListener("click",event=>{if(event.target===$("profileEditorModal"))closeProfileEditor();});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("profileEditorModal").classList.contains("hide"))closeProfileEditor();});
    $("saveStudentProfileBtn").addEventListener("click",saveEditedStudent);
    $("downloadStudentBackupBtn").addEventListener("click",()=>{const record=getEditingStudent();if(record)downloadStudentBackup(record);});
    if(window.addEventListener)window.addEventListener("beforeunload",event=>{
      if(bankDirty||classesDirty||manifestDirty||pendingAssets.some(asset=>!asset.downloaded)||pendingResources.some(record=>!record.downloaded)||studentBackups.length){
        event.preventDefault();event.returnValue="";
      }
    });
    loadClasses();loadManifest();loadBank();loadPublishedQuestionSummary();renderStudents();renderKnowledgeTable();renderPendingResources();renderPendingAssets();updateSummary();
  }
  window.C10AdminQuestionBanks=Object.freeze({
    getState:getAdminQuestionBankState,mapCbseSubject:cbseBankSubject,
    loadForCbseSubject:loadCbseReviewBank,approveCbseCandidate:addReviewedCbseCandidate,
    exportCurrentBank:exportBank,questionFingerprint:adminQuestionFingerprint
  });
  init();
})();
