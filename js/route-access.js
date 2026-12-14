/* Central route policy for Udbhava. This is client-side UX/RBAC routing; data mutations retain their own scope checks. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.UdbhavaRouteAccess=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const ALL=["guest","platform_admin","school_admin","principal","hod","teacher","parent","student","institution_viewer"];
  const routeRules=Object.freeze({
    "index.html":ALL,
    "help.html":ALL,
    "clat-login.html":ALL,
    "rbac-role-matrix.html":ALL,
    "demo-login.html":ALL,
    "demo-preview.html":ALL,
    "science.html":ALL,
    "admin.html":["platform_admin"],
    "competitive-exams-admin.html":["platform_admin"],
    "platform-entitlements.html":["platform_admin"],
    "platform-demo-management.html":["platform_admin"],
    "demo-local-preview.html":["platform_admin"],
    "user-management.html":["platform_admin","school_admin"],
    "institution-operations.html":["platform_admin","school_admin","principal","hod","institution_viewer"],
    "institution-branches.html":["platform_admin","school_admin"],
    "institution-academics.html":["platform_admin","school_admin"],
    "institution-departments.html":["platform_admin","school_admin"],
    "institution-assignments.html":["platform_admin","school_admin"],
    "institution-academic-operations.html":["platform_admin","school_admin","principal","hod","teacher","institution_viewer"],
    "institution-timetable.html":["platform_admin","school_admin","principal","hod","teacher","institution_viewer"],
    "institution-workload.html":["platform_admin","school_admin","principal","hod","teacher","institution_viewer"],
    "institution-leave.html":["platform_admin","school_admin","principal","hod"],
    "institution-enrolments.html":["platform_admin","school_admin"],
    "institution-people.html":["platform_admin","school_admin","principal","hod","teacher","institution_viewer"],
    "institution-content.html":["platform_admin","school_admin"],
    "institution-evaluation.html":["platform_admin","school_admin","principal","hod","teacher"],
    "institution-assessments.html":["platform_admin","school_admin","principal","hod","teacher"],
    "institution-career.html":["platform_admin","school_admin","principal","hod","teacher","student"],
    "institution-excellence.html":["platform_admin","school_admin","principal","hod","teacher","institution_viewer"],
    "student-results.html":["student"],
    "student-campus.html":["student"],
    "institution-competitive-exams.html":["platform_admin","school_admin","hod"],
    "teacher-workspace.html":["teacher","hod"],
    "parent.html":["parent"],
    "institution-learning.html":["student"],
    "dashboard.html":["student"],
    "practice.html":["student"],
    "learning.html":["student"],
    "exam-practice.html":["student"],
    "profile.html":["student"],
    "pyq-library.html":["student"],
    "class12-assessment-library.html":["student"],
    "clat.html":["student"],
    "clat-dashboard.html":["student"],
    "assigned-test.html":["student"],
    "assigned-paper.html":["student"],
    "study.html":["platform_admin","student","parent"]
  });
  function roleFor(auth){
    if(!auth||typeof auth!=="object")return "guest";
    if(auth.role==="admin")return "platform_admin";
    if(auth.role==="institution"){
      const role=String(auth.institutionRole||"");
      return ["school_admin","principal","hod","teacher","institution_viewer"].includes(role)?role:null;
    }
    return ["guest","parent","student"].includes(auth.role)?auth.role:null;
  }
  function landingFor(auth){
    const role=roleFor(auth);
    if(role==="platform_admin")return "./admin.html#tab-overview";
    if(role==="school_admin"||role==="principal"||role==="hod"||role==="institution_viewer")return "./institution-operations.html";
    if(role==="teacher")return "./teacher-workspace.html";
    if(role==="parent")return "./parent.html";
    if(role==="student")return String(auth.classId||"").toUpperCase()==="CLAT"?"./clat-dashboard.html":"./dashboard.html";
    return "./index.html";
  }
  function evaluate(path,auth,search){
    const file=String(path||"index.html").split("/").pop()||"index.html";
    const role=roleFor(auth);
    const allowed=!!role&&!!routeRules[file]&&routeRules[file].includes(role);
    if(allowed&&auth?.localTestMode===true&&role==="student"&&["assigned-test.html","assigned-paper.html"].includes(file))
      return {allowed:false,role,reason:"local-preview-has-no-student-assessment-session",redirect:"./dashboard.html"};
    if(allowed&&file==="study.html"&&role==="parent"){
      const params=new URLSearchParams(String(search||""));
      if(!params.get("childId"))return {allowed:false,role,reason:"parent-child-required",redirect:"./parent.html"};
    }
    return allowed?{allowed:true,role,reason:"allowed"}:{allowed:false,role,reason:!routeRules[file]?"unknown-route":"role-not-authorised",redirect:landingFor(auth)};
  }
  return Object.freeze({routeRules,roleFor,landingFor,evaluate});
});
