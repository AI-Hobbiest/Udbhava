/* Student dashboard panel for parent-assigned assessments. */
(() => {
  "use strict";
  const root=document.getElementById("assignedTestList");
  if(!root)return;
  if(!window.C10AssessmentService||!window.C10StudentAuth){
    root.textContent="Assigned tests are temporarily unavailable. Please refresh the page.";
    return;
  }
  async function resolveDashboardStudent(){
    try{
      const student=await window.C10StudentAuth.restoreSession();
      if(student&&student.role==="student")return student;
    }catch(_){}
    // Admin → Student Preview is a read-only page context. page-access.js
    // deliberately clears any real student session, so use its scoped preview
    // identity rather than leaving the initial loading message on screen.
    if(window.C10StudyViewerRole==="student"){
      return{
        role:"student",studentId:"admin-preview-student",
        classId:String(window.C10StudyViewerClassId||""),
        displayName:"Local Student Preview",preview:true
      };
    }
    return null;
  }
  async function render(){
    const student=await resolveDashboardStudent();
    if(!student||student.role!=="student"){
      root.textContent="Sign in as a student to view assigned tests.";
      return;
    }
    root.replaceChildren();
    const prepared=(()=>{
      try{
        const memory=window.ExamGuruBrowserMemory;
        const raw=memory?memory.getItem("eg_exam_paper_delivery_v1"):localStorage.getItem("eg_exam_paper_delivery_v1");
        return JSON.parse(raw||"null");
      }catch(_){return null;}
    })();
    if(prepared&&String(prepared.classId)===String(student.classId)){
      const card=document.createElement("article");card.className="assigned-test-card";
      const title=document.createElement("strong");title.textContent=prepared.title||"Prepared examination paper";
      const meta=document.createElement("p");meta.textContent="CBSE Class "+prepared.classId+" · "+prepared.totalQuestions+" questions · "+prepared.totalMarks+" marks · Prepared for this browser";
      const state=document.createElement("span");state.className="assigned-test-state";state.textContent="Ready to attempt";
      const link=document.createElement("a");link.className="btn";link.href="./exam-practice.html?delivery=latest";link.textContent="Start prepared paper";
      card.append(title,meta,state,link);root.appendChild(card);
    }
    const rows=window.C10AssessmentService.listForStudent(student.studentId)||[];
    if(!rows.length&&!prepared){
      root.textContent=student.preview
        ?"No tests are assigned in this read-only Student Preview."
        :"No tests have been assigned yet. Your Parent/Teacher can create a test from your recent study topics.";
      return;
    }
    rows.forEach(item=>{
      const card=document.createElement("article");card.className="assigned-test-card";
      const title=document.createElement("strong");title.textContent=item.title;
      const latest=(item.attempts||[]).filter(x=>x.status==="submitted").slice(-1)[0];
      const isPaper=item.kind==="paper-assessment";
      const meta=document.createElement("p");meta.textContent=item.subjectTitle+" · "+item.questionCount+(isPaper?" questions · "+item.totalMarks+" marks":" MCQs")+" · "+(item.durationMinutes?item.durationMinutes+" min":"Untimed")+" · "+(item.deadlineAt?"Due "+new Date(item.deadlineAt).toLocaleDateString():"No deadline");
      const state=document.createElement("span");state.className="assigned-test-state";state.textContent=latest?(isPaper?(latest.evaluationStatus==="evaluated"?"Evaluated · "+latest.manualScore+"/"+latest.maxScore+" marks":"Submitted · pending evaluation"):"Completed · "+latest.scorePercent+"%"):item.status==="in-progress"?"In progress":"Assigned";
      const link=document.createElement("a");link.className="btn";link.href=(isPaper?"./assigned-paper.html?id=":"./assigned-test.html?id=")+encodeURIComponent(item.assignmentId);link.textContent=latest&&(item.attempts||[]).filter(x=>x.status==="submitted").length>=item.attemptsAllowed?"View status":isPaper?"Open paper":"Open test";
      card.append(title,meta,state,link);root.appendChild(card);
    });
  }
  const renderSafely=()=>render().catch(()=>{
    root.textContent="Assigned tests could not be loaded. Please refresh the page.";
  });
  renderSafely();
  window.addEventListener("examguru-demo-assessment-data-ready",renderSafely);
  // The shared shell resolves the active workspace after this page module runs.
  window.addEventListener("examguru-auth-state-ready",renderSafely);
})();
