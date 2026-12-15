/* Role-aware access for student, parent and Admin Study Library previews. */
(() => {
  "use strict";
  const key="c10playground_static_student_v1";
  const page=location.pathname.split("/").filter(Boolean).pop()||"index.html";
  const clatRoute=page==="clat.html"||page==="clat-dashboard.html";
  const cbsePyqRoute=page==="pyq-library.html";
  const class12AssessmentRoute=page==="class12-assessment-library.html";
  const signInTarget=clatRoute?"./clat-login.html":"./index.html";
  const isAdminSession=()=>{
    try{
      const s=JSON.parse(sessionStorage.getItem("examguru_mvp_admin_session_v1")||"null");
      return !!(s&&s.role==="admin"&&s.username==="Jayaprakashganathe@gmail.com")||!!sessionStorage.getItem("c10playground_api_session");
    }catch(_){return false;}
  };
  const isStudentPreview=(()=>{
    try{
      const admin=JSON.parse(sessionStorage.getItem("examguru_mvp_admin_session_v1")||"null");
      return !!(admin&&admin.role==="admin"&&admin.username==="Jayaprakashganathe@gmail.com"&&admin.rbacTestMode==="local-platform-admin"&&sessionStorage.getItem("examguru_rbac_test_role_v1")==="student");
    }catch(_){return false;}
  })();
  let session=null;
  try{
    session=JSON.parse(sessionStorage.getItem(key)||"null");
    if(!session){
      const demo=JSON.parse(sessionStorage.getItem("udbhava_demo_account_session_v1")||"null");
      if(demo&&demo.demoAccount===true&&demo.role==="parent"){
        session={username:demo.username,role:"parent",parentId:demo.parentId,displayName:demo.displayName,demoAccount:true};
      }
    }
  }catch(_){}
  /* Admin role preview is authoritative over any previous real student/parent browser session. */
  const previewAdmin=(()=>{try{const value=JSON.parse(sessionStorage.getItem("examguru_mvp_admin_session_v1")||"null");return !!(value&&value.role==="admin"&&value.username==="Jayaprakashganathe@gmail.com"&&value.rbacTestMode==="local-platform-admin");}catch(_){return false;}})();
  const previewWorkspaceKey=previewAdmin?(sessionStorage.getItem("examguru_active_demo_workspace_v1")||""):"";
  const previewWorkspacePrefix=previewWorkspaceKey.split("@")[0];
  const previewWorkspaceRoleMap={"platform_admin":"platform_admin","demo-admin":"school_admin","demo-principal":"principal","demo-hod":"hod","demo-teacher":"teacher","demo-viewer":"institution_viewer","demo-parent":"parent","demo-student6":"student","demo-student10":"student"};
  const previewWorkspaceRole=previewWorkspaceRoleMap[previewWorkspacePrefix]||(previewWorkspacePrefix&&["school_admin","principal","teacher","hod","institution_viewer","parent","student"].includes(previewWorkspacePrefix)?previewWorkspacePrefix:"");
  const previewRole=previewAdmin?(previewWorkspaceRole||sessionStorage.getItem("examguru_rbac_test_role_v1")||"platform_admin"):"";
  if(previewAdmin&&previewWorkspaceRole&&previewWorkspaceRole!==sessionStorage.getItem("examguru_rbac_test_role_v1")){try{sessionStorage.setItem("examguru_rbac_test_role_v1",previewWorkspaceRole);}catch(_){}}

  const previewLanding={"platform_admin":"./admin.html#tab-overview","school_admin":"./institution-operations.html","principal":"./institution-operations.html","hod":"./institution-operations.html","institution_viewer":"./institution-operations.html","teacher":"./teacher-workspace.html","parent":"./parent.html","student":"./dashboard.html"};
  if(previewAdmin){
    const studentPages=new Set(["dashboard.html","practice.html","learning.html","exam-practice.html","profile.html","pyq-library.html","class12-assessment-library.html","clat.html","clat-dashboard.html","assigned-test.html","assigned-paper.html","institution-learning.html"]);
    const institutionAdminPages=new Set(["institution-branches.html","institution-academics.html","institution-departments.html","institution-assignments.html","institution-enrolments.html","institution-content.html","institution-competitive-exams.html","user-management.html"]);
    if(page==="parent.html"){
      if(previewRole!=="parent"){location.replace(previewLanding[previewRole]||"./admin.html#tab-overview");return;}
      window.C10ParentPreviewMode=true;
      try{window.C10StudentAuth?.logout?.();}catch(_){}
      return;
    }
    if(studentPages.has(page)&&previewRole!=="student"){location.replace(previewLanding[previewRole]||"./admin.html#tab-overview");return;}
    if(page==="study.html"&&previewRole==="parent"){
      const childId=new URLSearchParams(location.search).get("childId")||"";
      let allowed=false,childClass="10";
      try{
        const institutionId=sessionStorage.getItem("examguru_active_institution_v1")||"TEST-INSTITUTION-001";
        if(childId==="LOCAL-CHILD-PREVIEW"&&institutionId==="TEST-INSTITUTION-001")allowed=true;
        const environments=JSON.parse(localStorage.getItem("examguru_demo_environments_v2")||"[]");
        const environment=(Array.isArray(environments)?environments:[]).find(x=>x.institutionId===institutionId);
        const accounts=environment?.accounts||{};
        const parentUserId=sessionStorage.getItem("examguru_demo_preview_user_id")||"";
        if(accounts.parent&&(!parentUserId||accounts.parent.userId===parentUserId)){
          for(const child of [accounts.student6,accounts.student10].filter(Boolean)){if(String(child.studentId)===String(childId)){allowed=true;childClass=String(child.classId||"10");}}
        }
      }catch(_){}
      if(!allowed){location.replace("./parent.html");return;}
      window.C10StudyViewerRole="parent";window.C10StudyChildId=childId;window.C10StudyViewerClassId=childClass;window.C10StudyAccessReady=Promise.resolve();return;
    }
    if(page==="teacher-workspace.html"&&!["teacher","hod"].includes(previewRole)){location.replace(previewLanding[previewRole]||"./admin.html#tab-overview");return;}
    if(page==="institution-operations.html"&&!["platform_admin","school_admin","principal","hod","institution_viewer"].includes(previewRole)){location.replace(previewLanding[previewRole]||"./admin.html#tab-overview");return;}
    if(institutionAdminPages.has(page)&&!["platform_admin","school_admin"].includes(previewRole)){location.replace(previewLanding[previewRole]||"./admin.html#tab-overview");return;}
    if(["admin.html","competitive-exams-admin.html","platform-entitlements.html","platform-demo-management.html","demo-local-preview.html"].includes(page)&&previewRole!=="platform_admin"){location.replace(previewLanding[previewRole]||"./admin.html#tab-overview");return;}
  }

  if(isStudentPreview){
    const classId=sessionStorage.getItem("examguru_preview_content_class_v1")||"10";
    session={username:"Local Student Preview",role:"student",studentId:"local-student-preview",classId};
    window.C10StudyViewerRole="student";
    window.C10StudyViewerClassId=String(classId);
    window.C10StudyAccessReady=Promise.resolve();
    window.C10ProfilePreviewMode=true;
    try{window.C10StudentAuth?.logout?.();}catch(_){}
    if(cbsePyqRoute&&!["10","12"].includes(String(classId))){location.replace("./dashboard.html");return;}
    if(class12AssessmentRoute&&String(classId)!=="12"){location.replace("./dashboard.html");return;}
    // The authenticated Platform Admin session authorises this read-only role preview.
    // Do not require a second student login on any student-facing route.
    return;
  }

  if(page==="parent.html"){
    if(session&&session.role==="parent")return;
    location.replace(signInTarget);return;
  }

  if(page==="study.html"){
    if(isAdminSession()){
      window.C10StudyViewerRole="admin";
      window.C10StudyViewerClassId=new URLSearchParams(location.search).get("classId")||"10";
      return;
    }
    if(!session||typeof session.username!=="string"){location.replace(signInTarget);return;}
    if(!window.C10StudentAuth||!window.C10StudentAuth.restoreSession){location.replace(signInTarget);return;}
    window.C10StudyAccessReady=window.C10StudentAuth.restoreSession().then(async account=>{
      if(!account){location.replace(signInTarget);return;}
      if(account.role==="student"){window.C10StudyViewerRole="student";window.C10StudyViewerClassId=String(account.classId||"");return;}
      if(account.role==="parent"){
        const childId=new URLSearchParams(location.search).get("childId");
        const children=await window.C10StudentAuth.getLinkedChildren();
        const child=children.find(item=>String(item.studentId)===String(childId));
        if(!child){location.replace("./parent.html");return;}
        window.C10StudyViewerRole="parent";
        window.C10StudyChildId=child.studentId;
        window.C10StudyViewerClassId=String(child.classId||"");
        return;
      }
      location.replace(signInTarget);
    }).catch(()=>location.replace(signInTarget));
    return;
  }

  if(!session||typeof session.username!=="string"){location.replace(signInTarget);return;}
  if(session.role==="parent"){location.replace("./parent.html");return;}
  if(cbsePyqRoute&&!["10","12"].includes(String(session.classId||""))){location.replace("./dashboard.html");return;}
  if(class12AssessmentRoute&&String(session.classId||"")!=="12"){location.replace("./dashboard.html");return;}
  if(window.C10StudentAuth&&window.C10StudentAuth.restoreSession){
    window.C10StudentAuth.restoreSession().then(account=>{
      if(!account||account.role!=="student")location.replace(account&&account.role==="parent"?"./parent.html":signInTarget);
      else if(clatRoute&&String(account.classId||"").toUpperCase()!=="CLAT")location.replace("./dashboard.html");
      else if(cbsePyqRoute&&!["10","12"].includes(String(account.classId||"")))location.replace("./dashboard.html");
      else if(class12AssessmentRoute&&String(account.classId||"")!=="12")location.replace("./dashboard.html");
    }).catch(()=>location.replace(signInTarget));
  }
})();
