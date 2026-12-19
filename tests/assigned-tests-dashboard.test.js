"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

class FakeNode{
  constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.className="";this.href="";this._text="";this._html="";}
  set textContent(value){this._text=String(value??"");this.children=[];}
  get textContent(){return this.children.length?this.children.map(child=>child.textContent).join(" "):this._text;}
  set innerHTML(value){this._html=String(value);if(value==="")this.children=[];}
  get innerHTML(){return this._html;}
  append(...nodes){this.children.push(...nodes);}
  appendChild(node){this.children.push(node);return node;}
  replaceChildren(...nodes){this.children=[...nodes];this._text="";}
  setAttribute(name,value){this.attributes[name]=String(value);}
}
function createPage({student=null,preview=false,assignments=[]}={}){
  const root=new FakeNode("div");root.textContent="Checking for assigned tests…";
  const events={};
  const lookups=[];
  const window={
    C10AssessmentService:{listForStudent(id){lookups.push(id);return assignments;}},
    C10StudentAuth:{restoreSession:async()=>student},
    C10StudyViewerRole:preview?"student":"",
    C10StudyViewerClassId:preview?"12":"",
    ExamGuruBrowserMemory:null,
    addEventListener(name,handler){(events[name]||(events[name]=[])).push(handler);}
  };
  const context={
    window,
    document:{getElementById:id=>id==="assignedTestList"?root:null,createElement:tag=>new FakeNode(tag)},
    localStorage:{getItem:()=>null},
    encodeURIComponent,Date,Promise,JSON,String,Array,Object,Number,Math,
    setTimeout,clearTimeout,console
  };
  context.globalThis=context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("js/assigned-tests-dashboard.js","utf8"),context,{filename:"assigned-tests-dashboard.js"});
  return{root,window,events,lookups};
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
(async()=>{
  const preview=createPage({preview:true});
  await tick();
  assert.equal(preview.root.textContent,"No tests are assigned in this read-only Student Preview.",
    "Admin Student Preview must render an explicit empty state instead of leaving the loading placeholder");
  assert.deepEqual(preview.lookups,["admin-preview-student"],
    "Student Preview must query assignments using the same scoped preview identity as Exam Paper Practice");

  const guest=createPage();
  await tick();
  assert.equal(guest.root.textContent,"Sign in as a student to view assigned tests.",
    "guest dashboard must replace the initial loading text with a sign-in message");

  const assignment={
    assignmentId:"assignment-42",kind:"paper-assessment",title:"Science mock",
    subjectTitle:"Science",questionCount:39,totalMarks:80,durationMinutes:180,
    deadlineAt:null,status:"assigned",attempts:[],attemptsAllowed:2
  };
  const student={role:"student",studentId:"student-42",classId:"10"};
  const signedIn=createPage({student,assignments:[assignment]});
  await tick();
  assert.equal(signedIn.lookups[0],"student-42");
  assert.equal(signedIn.root.children.length,1,"signed-in students should see assigned assessment cards");
  assert.match(signedIn.root.textContent,/Science mock/);
  assert.equal(signedIn.root.children[0].children[3].href,"./assigned-paper.html?id=assignment-42");

  let current=null;
  const arriving=createPage({student:null});
  // A later app-shell auth-ready event must re-render when the workspace resolves.
  arriving.window.C10StudentAuth.restoreSession=async()=>current;
  for(const handler of arriving.events["examguru-auth-state-ready"]||[])handler({detail:{role:"student"}});
  current=student;
  for(const handler of arriving.events["examguru-auth-state-ready"]||[])handler({detail:{role:"student"}});
  await tick();
  assert.match(arriving.root.textContent,/Science mock|assigned/);
  console.log("Assigned-tests dashboard regression checks passed: preview empty state, guest message, signed-in assignment rendering and late auth-ready refresh.");
})().catch(error=>{console.error(error);process.exitCode=1;});
