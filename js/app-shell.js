/* Responsive, session-aware navigation for ExamGuru Quest. */
(() => {
  "use strict";
const nativeStorage=(()=>{try{return window.localStorage||localStorage;}catch(_){return null;}})();
  const browserStorage=window.ExamGuruBrowserMemory||{
    getItem:key=>{try{return nativeStorage?nativeStorage.getItem(key):null;}catch(_){return null;}},
    setItem:(key,value)=>{try{if(!nativeStorage)return false;nativeStorage.setItem(key,value);return true;}catch(_){return false;}},
    removeItem:key=>{try{nativeStorage&&nativeStorage.removeItem(key);}catch(_){}}
  };
  /* Keep role-specific content hidden until identity and direct-route access are resolved. */
  if(document.body)document.body.style.visibility="hidden";
  /* Resolve assistant assets beside this shell script, not against document.baseURI.
     A page-level <base> element or nested route must not redirect these requests. */
  const appShellScript=document.currentScript;
  const assistantAssetBase=appShellScript&&appShellScript.src
    ?new URL("../",appShellScript.src)
    :new URL("./",location.href);
  /* Cache-bust shared shell CSS so workspace-switcher styles reach every portal page. */
  const shellCss=document.querySelector('link[href*="css/app-shell.css"]');
  if(shellCss)shellCss.href="./css/app-shell.css?v=20261209-approval-inbox-v1";
  else{const shellLink=document.createElement("link");shellLink.rel="stylesheet";shellLink.href="./css/app-shell.css?v=20261209-approval-inbox-v1";document.head.appendChild(shellLink);}
  /* Retire the old lavender theme layers from static page heads. */
  document.querySelectorAll('link[rel="stylesheet"]').forEach(link=>{
    const href=link.getAttribute("href")||"";
    if(/(?:^|\/)theme-(?:roles(?:-v2)?|soft-spectrum)\.css(?:\?|$)/i.test(href))link.remove();
  });
  /* Udbhava Signature is layered after legacy page styles and the shared base theme. */
  const signatureThemeId="udbhavaSignatureTheme";
  if(!document.getElementById(signatureThemeId)){
    const signatureLink=document.createElement("link");
    signatureLink.id=signatureThemeId;signatureLink.rel="stylesheet";
    signatureLink.href="./css/udbhava-signature.css?v=20261206-signature-polish-v1";
    document.head.appendChild(signatureLink);
  }
  /* Phase 3 Campus presentation layer, after the shared Signature foundation. */
  const campusThemeId="udbhavaSignatureCampusTheme";
  if(!document.getElementById(campusThemeId)){
    const campusThemeLink=document.createElement("link");
    campusThemeLink.id=campusThemeId;campusThemeLink.rel="stylesheet";
    campusThemeLink.href="./css/udbhava-signature-campus.css?v=20261206-signature-polish-v1";
    document.head.appendChild(campusThemeLink);
  }
  /* Route-scoped Udbhava Signature layers for Studio and Platform Admin only. */
  const signatureRouteFile=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  const learnerDashboardRoutes=["dashboard.html"];
  const studioSignatureRoutes=["admin.html","competitive-exams-admin.html"];
  const adminSignatureRoutes=["admin.html","user-management.html","platform-entitlements.html","platform-demo-management.html"];
  if(document.body&&studioSignatureRoutes.includes(signatureRouteFile))document.body.classList.add("udbhava-studio-page");
  if(document.body&&adminSignatureRoutes.includes(signatureRouteFile))document.body.classList.add("udbhava-admin-page");
  const loadSignatureRouteStyle=(id,path)=>{
    if(document.getElementById(id))return;
    const link=document.createElement("link");link.id=id;link.rel="stylesheet";link.href=path;
    document.head.appendChild(link);
  };
  if(studioSignatureRoutes.includes(signatureRouteFile)){
    loadSignatureRouteStyle("udbhavaSignatureStudioTheme","./css/udbhava-signature-studio.css?v=20261219-mcq-theme-fix-v1");
  }
  if(adminSignatureRoutes.includes(signatureRouteFile)){
    loadSignatureRouteStyle("udbhavaSignatureAdminTheme","./css/udbhava-signature-admin.css?v=20261208-people-directory-v1");
  }
  if(learnerDashboardRoutes.includes(signatureRouteFile)){
    loadSignatureRouteStyle("udbhavaSignatureDashboardTheme","./css/udbhava-signature-dashboard.css?v=20261206-dashboard-signature-v1");
  }
  /* Canonical final layer across Learn, Campus, AI, Studio and Admin. */
  const signatureSystemId="udbhavaSignatureSystem";
  const ensureSignatureSystemStyle=()=>{
    let link=document.getElementById(signatureSystemId);
    if(!link){
      link=document.createElement("link");link.id=signatureSystemId;link.rel="stylesheet";
      link.href="./css/udbhava-signature-system.css?v=20261220-practice-secondary-final-v4";
      document.head.appendChild(link);
    }
    return link;
  };
  ensureSignatureSystemStyle();
  const p1FormsStyleId="udbhavaP1FormsTheme";
  const ensureP1FormsStyle=()=>{
    let link=document.getElementById(p1FormsStyleId);
    if(!link){
      link=document.createElement("link");link.id=p1FormsStyleId;link.rel="stylesheet";
      link.href="./css/udbhava-p1-forms.css?v=20261215-p1-accessibility-v1";
      document.head.appendChild(link);
    }
    return link;
  };
  ensureP1FormsStyle();
  const p2PageThemeStyleId="udbhavaP2PageTheme";
  const ensureP2PageThemeStyle=()=>{
    let link=document.getElementById(p2PageThemeStyleId);
    if(!link){link=document.createElement("link");link.id=p2PageThemeStyleId;link.rel="stylesheet";
      link.href="./css/udbhava-p2-page-theme.css?v=20261215-p2-page-theme-v1";
      document.head.appendChild(link);}
    return link;
  };
  ensureP2PageThemeStyle();
  const p3GlobalThemeStyleId="udbhavaP3GlobalTheme";
  const ensureP3GlobalThemeStyle=()=>{
    let link=document.getElementById(p3GlobalThemeStyleId);
    if(!link){link=document.createElement("link");link.id=p3GlobalThemeStyleId;link.rel="stylesheet";
      link.href="./css/udbhava-p3-global-theme.css?v=20261217-p3-global-theme-v1";
      document.head.appendChild(link);}
    return link;
  };
  ensureP3GlobalThemeStyle();
  /* Action contrast must be the final stylesheet, not merely last in static HTML.
     Route-specific Signature layers and the AI assistant can append styles later;
     keep this shared action contract after every dynamically-added theme sheet. */
  const actionContrastStyleId="udbhavaActionContrastTheme";
  const ensureActionContrastStyle=()=>{
    let link=document.getElementById(actionContrastStyleId)||
      document.querySelector('link[rel="stylesheet"][href*="udbhava-action-contrast.css"]');
    if(!link){
      link=document.createElement("link");link.rel="stylesheet";
      link.href="./css/udbhava-action-contrast.css?v=20261220-practice-secondary-final-v4";
    }
    link.id=actionContrastStyleId;
    const styles=[...document.head.querySelectorAll('link[rel="stylesheet"]')];
    if(styles[styles.length-1]!==link)document.head.appendChild(link);
    return link;
  };
  ensureActionContrastStyle();
  if(typeof window.MutationObserver==="function"){
    const actionContrastObserver=new MutationObserver(()=>{
      ensureActionContrastStyle();
    });
    actionContrastObserver.observe(document.head,{childList:true});
  }
  const themeColor=document.querySelector('meta[name="theme-color"]');
  const themeStorageKey="examguru_theme_preference_v1";
  function readThemePreference(){
    try{return browserStorage.getItem(themeStorageKey)==="dark"?"dark":"light";}catch(_){return "light";}
  }
  function updateThemeButton(button,dark){
    button.textContent=dark?"☀":"☾";
    button.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme");
    button.setAttribute("aria-pressed",String(dark));
    button.title=dark?"Switch to light theme":"Switch to dark theme";
  }
  function applyTheme(mode,persist=true){
    const dark=mode==="dark";
    document.documentElement.classList.toggle("eg-theme-dark",dark);
    if(document.body)document.body.classList.toggle("eg-theme-dark",dark);
    if(themeColor)themeColor.setAttribute("content",dark?"#202237":"#F7F5ED");
    if(persist){try{browserStorage.setItem(themeStorageKey,dark?"dark":"light");}catch(_){}}
    const button=document.getElementById("c10ThemeToggle");
    if(button)updateThemeButton(button,dark);
  }
  applyTheme(readThemePreference(),false);
  const links=[
    {label:"Sign in",icon:"🔐",href:"./index.html",page:"index.html",auth:"guest"},

    {label:"Family dashboard",group:"Family",icon:"👨‍👩‍👧‍👦",href:"./parent.html",page:"parent.html",auth:"parent"},
    {label:"Create & assign tests",group:"Family",icon:"📝",href:"./parent.html#assessments",page:"parent.html",hash:"#assessments",auth:"parent"},
    {label:"Exam Paper Practice",icon:"📝",href:"./parent.html#exam-paper-practice",page:"parent.html",hash:"#exam-paper-practice",auth:"parent"},
    {label:"FAQ & Guide",icon:"❔",href:"./help.html#parent-guide",page:"help.html",auth:"parent"},

    {label:"Dashboard",icon:"🏡",href:"./dashboard.html",page:"dashboard.html",clatHref:"./clat-dashboard.html",clatPage:"clat-dashboard.html",clatHash:"",auth:"student"},
    {label:"All MCQs",group:"MCQ Practice",icon:"📚",href:"./dashboard.html#subjects",page:"dashboard.html",hash:"#subjects",auth:"student"},


    {label:"Study Library",group:"Learning Hub",icon:"📖",href:"./study.html",page:"study.html",auth:"student"},
    {label:"Institution content",group:"Learning Hub",icon:"🏢",href:"./institution-learning.html",page:"institution-learning.html",institutionOnly:true,auth:"student"},
    {label:"My Learning",group:"Learning Hub",icon:"🧠",href:"./learning.html",page:"learning.html",auth:"student"},

    {label:"Assessment Test",group:"Assessments",icon:"📋",href:"./dashboard.html#assigned-tests",page:"dashboard.html",hash:"#assigned-tests",clatHref:"./clat.html#library",clatPage:"clat.html",clatHash:"#library",auth:"student"},
    {label:"My examination results",group:"Assessments",icon:"📊",href:"./student-results.html",page:"student-results.html",auth:"student"},
    {label:"Career development",group:"Learning Hub",icon:"🌱",href:"./institution-career.html",page:"institution-career.html",institutionOnly:true,auth:"student"},
    {label:"My institution hub",group:"Learning Hub",icon:"🏫",href:"./student-campus.html",page:"student-campus.html",institutionOnly:true,auth:"student"},
    {label:"Model Papers & Exam Practice",icon:"📝",href:"./exam-practice.html",page:"exam-practice.html",classIds:["6","10","12"],auth:"student"},
    {label:"CBSE Previous Year Papers",group:"Assessments",icon:"📚",href:"./pyq-library.html",page:"pyq-library.html",classIds:["10","12"],auth:"student"},
    {label:"CLAT UG 2027",group:"Entrance Exams",icon:"⚖️",href:"./clat.html#library",page:"clat.html",clatHref:"./clat.html#library",clatPage:"clat.html",clatHash:"#library",classIds:["CLAT"],entitlement:"competitiveExams:CLAT",auth:"student"},
    {label:"JEE Main & Advanced",group:"Entrance Exams",icon:"📐",disabled:true,status:"Coming soon",classIds:["10"],entitlement:"competitiveExams:JEE_MAIN",auth:"student"},
    {label:"NEET UG",group:"Entrance Exams",icon:"🧬",disabled:true,status:"Coming soon",classIds:["10"],auth:"student"},
    {label:"CUET UG",group:"Entrance Exams",icon:"🎓",disabled:true,status:"Coming soon",classIds:["10"],entitlement:"competitiveExams:CUET_UG",auth:"student"},
    {label:"NDA (10+2)",group:"Entrance Exams",icon:"🛡️",disabled:true,status:"Coming soon",classIds:["10"],entitlement:"competitiveExams:NDA",auth:"student"},
    {label:"IPMAT",group:"Entrance Exams",icon:"📊",disabled:true,status:"Coming soon",classIds:["10"],entitlement:"competitiveExams:IPMAT",auth:"student"},
    {label:"My profile",group:"My Account",icon:"👤",href:"./profile.html#profile",page:"profile.html",hash:"#profile",auth:"student"},
    {label:"Test history",group:"My Account",icon:"📈",href:"./profile.html#history",page:"profile.html",hash:"#history",auth:"student"},
    {label:"Levels & rewards",group:"My Account",icon:"🏆",href:"./dashboard.html#rewards",page:"dashboard.html",hash:"#rewards",auth:"student"},
    {label:"Backup & restore",group:"My Account",icon:"💾",href:"./profile.html#backup",page:"profile.html",hash:"#backup",auth:"student"},
    {label:"FAQ & Guide",icon:"❔",href:"./help.html#student-guide",page:"help.html",auth:"student"},

    {label:"Overview",group:"Workspace",icon:"🏠",href:"./admin.html#tab-overview",page:"admin.html",hash:"#tab-overview",auth:"admin"},
    {label:"Question banks",group:"Workspace",icon:"🧩",href:"./admin.html#tab-banks",page:"admin.html",hash:"#tab-banks",auth:"admin"},
    {label:"CBSE question review",group:"Assessments & authoring",icon:"📄",href:"./admin.html#tab-cbse-review",page:"admin.html",hash:"#tab-cbse-review",auth:"admin"},
    
    {label:"Platform curriculum catalogue",group:"Workspace",icon:"🏫",href:"./admin.html#tab-classes",page:"admin.html",hash:"#tab-classes",auth:"admin"},
    {label:"Exam Paper Studio",group:"Assessments & authoring",icon:"📝",href:"./admin.html#tab-exam-papers",page:"admin.html",hash:"#tab-exam-papers",auth:"admin"},
    {label:"Knowledge base",group:"Workspace",icon:"📚",href:"./admin.html#tab-knowledge",page:"admin.html",hash:"#tab-knowledge",auth:"admin"},
    {label:"Students & reports",group:"People & insights",icon:"👩‍🎓",href:"./admin.html#tab-students",page:"admin.html",hash:"#tab-students",auth:"admin"},
    {label:"Leaderboards",group:"People & insights",icon:"🏆",href:"./admin.html#tab-leaderboard",page:"admin.html",hash:"#tab-leaderboard",auth:"admin"},
    {label:"User Management",group:"Institutions",icon:"👥",href:"./user-management.html",page:"user-management.html",auth:"admin"},
    {label:"Admin access",group:"System",icon:"🔐",href:"./admin.html#tab-access",page:"admin.html",hash:"#tab-access",auth:"admin"},
    {label:"Institution Operations",group:"Institutions",icon:"🏢",href:"./institution-operations.html",page:"institution-operations.html",auth:"admin"},
    {label:"Student & Staff Directory",group:"Institutions",icon:"🗂️",href:"./institution-people.html",page:"institution-people.html",auth:"admin"},
    {label:"Timetable & structure",group:"Institutions",icon:"🗓️",href:"./institution-timetable.html",page:"institution-timetable.html",auth:"admin"},
    {label:"Workload & norms",group:"Institutions",icon:"📊",href:"./institution-workload.html",page:"institution-workload.html",auth:"admin"},
    {label:"Leave & substitution",group:"Institutions",icon:"📝",href:"./institution-leave.html",page:"institution-leave.html",auth:"admin"},
    {label:"Attendance",group:"Institutions",icon:"📅",href:"./institution-evaluation.html",page:"institution-evaluation.html",auth:"admin"},
    {label:"Assessments",group:"Institutions",icon:"📝",href:"./institution-assessments.html",page:"institution-assessments.html",auth:"admin"},
    {label:"Career Development",group:"Institutions",icon:"🌱",href:"./institution-career.html",page:"institution-career.html",auth:"admin"},
    {label:"Institutional Excellence",group:"Institutions",icon:"🏛️",href:"./institution-excellence.html",page:"institution-excellence.html",auth:"admin"},
    {label:"Demo Management",group:"Platform operations",icon:"🧪",href:"./platform-demo-management.html",page:"platform-demo-management.html",auth:"admin"},
    {label:"Competitive Exams",group:"Workspace",icon:"⚖️",href:"./competitive-exams-admin.html",page:"competitive-exams-admin.html",auth:"admin"},
    {label:"Institution entitlements",group:"Institutions",icon:"🎟️",href:"./platform-entitlements.html",page:"platform-entitlements.html",auth:"admin"},
    {label:"Operations overview",group:"Institution",icon:"🏢",href:"./institution-operations.html",page:"institution-operations.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"HOD workspace",group:"Department",icon:"🏛️",href:"./institution-operations.html",page:"institution-operations.html",auth:"institution",institutionRoles:["hod"]},
    {label:"Branches & campuses",group:"Institution setup",icon:"🏫",href:"./institution-branches.html",page:"institution-branches.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Academic structure",group:"Institution setup",icon:"📚",href:"./institution-academics.html",page:"institution-academics.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Departments & HOD",group:"Academic administration",icon:"🏛️",href:"./institution-departments.html",page:"institution-departments.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Teaching assignments",group:"Academic administration",icon:"🧑‍🏫",href:"./institution-assignments.html",page:"institution-assignments.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Timetable & structure",group:"Academic administration",icon:"🗓️",href:"./institution-timetable.html",page:"institution-timetable.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Workload & norms",group:"Academic administration",icon:"📊",href:"./institution-workload.html",page:"institution-workload.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Leave & substitution",group:"Academic administration",icon:"📝",href:"./institution-leave.html",page:"institution-leave.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Timetable & structure",group:"Academic administration",icon:"🗓️",href:"./institution-timetable.html",page:"institution-timetable.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Workload & norms",group:"Academic administration",icon:"📊",href:"./institution-workload.html",page:"institution-workload.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Leave approvals",group:"Academic administration",icon:"📝",href:"./institution-leave.html",page:"institution-leave.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Institution overview",group:"Institution",icon:"🏢",href:"./institution-operations.html",page:"institution-operations.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Student & Staff Directory",group:"People & enrolments",icon:"🗂️",href:"./institution-people.html",page:"institution-people.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Attendance",group:"Academic administration",icon:"📅",href:"./institution-evaluation.html",page:"institution-evaluation.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Assessments",group:"Academic administration",icon:"📝",href:"./institution-assessments.html",page:"institution-assessments.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Career Development",group:"People & insights",icon:"🌱",href:"./institution-career.html",page:"institution-career.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Institutional Excellence",group:"Institution",icon:"🏛️",href:"./institution-excellence.html",page:"institution-excellence.html",auth:"institution",institutionRoles:["principal"]},
    {label:"Staff & family administration",group:"People & enrolments",icon:"👥",href:"./institution-enrolments.html",page:"institution-enrolments.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Student & Staff Directory",group:"People & enrolments",icon:"🗂️",href:"./institution-people.html",page:"institution-people.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"User Management",group:"Institution",icon:"👥",href:"./user-management.html",page:"user-management.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Institution content",group:"Institution",icon:"📥",href:"./institution-content.html",page:"institution-content.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Attendance",group:"Academic administration",icon:"📅",href:"./institution-evaluation.html",page:"institution-evaluation.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Assessments",group:"Academic administration",icon:"📝",href:"./institution-assessments.html",page:"institution-assessments.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Career Development",group:"People & insights",icon:"🌱",href:"./institution-career.html",page:"institution-career.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"Institutional Excellence",group:"Institution",icon:"🏛️",href:"./institution-excellence.html",page:"institution-excellence.html",auth:"institution",institutionRoles:["school_admin"]},
    {label:"My Space",group:"Personal",icon:"🏠",href:"./teacher-workspace.html",page:"teacher-workspace.html",auth:"institution",institutionRoles:["teacher","hod"]},
    {label:"Timetable & structure",group:"Academic administration",icon:"🗓️",href:"./institution-timetable.html",page:"institution-timetable.html",auth:"institution",institutionRoles:["hod","teacher"]},
    {label:"Workload & norms",group:"Academic administration",icon:"📊",href:"./institution-workload.html",page:"institution-workload.html",auth:"institution",institutionRoles:["hod"]},
    {label:"Leave approvals & substitution",group:"Academic administration",icon:"📝",href:"./institution-leave.html",page:"institution-leave.html",auth:"institution",institutionRoles:["hod"]},
    {label:"Attendance",group:"Academic administration",icon:"📅",href:"./institution-evaluation.html",page:"institution-evaluation.html",auth:"institution",institutionRoles:["hod","teacher"]},
    {label:"Assessments",group:"Academic administration",icon:"📝",href:"./institution-assessments.html",page:"institution-assessments.html",auth:"institution",institutionRoles:["hod","teacher"]},
    {label:"Career Development",group:"People & insights",icon:"🌱",href:"./institution-career.html",page:"institution-career.html",auth:"institution",institutionRoles:["hod","teacher"]},
    {label:"Institutional Excellence",group:"Institution",icon:"🏛️",href:"./institution-excellence.html",page:"institution-excellence.html",auth:"institution",institutionRoles:["hod","teacher"]},
    {label:"Timetable & structure",group:"Institution",icon:"🗓️",href:"./institution-timetable.html",page:"institution-timetable.html",auth:"institution",institutionRoles:["institution_viewer"]},
    {label:"Workload & norms",group:"Institution",icon:"📊",href:"./institution-workload.html",page:"institution-workload.html",auth:"institution",institutionRoles:["institution_viewer"]},
    {label:"Student & Staff Directory",group:"People & enrolments",icon:"🗂️",href:"./institution-people.html",page:"institution-people.html",auth:"institution",institutionRoles:["hod","teacher","institution_viewer"]},
    {label:"Institution overview (read only)",group:"Institution",icon:"👁️",href:"./institution-operations.html",page:"institution-operations.html",auth:"institution",institutionRoles:["institution_viewer"]},
    {label:"Institutional Excellence",group:"Institution",icon:"🏛️",href:"./institution-excellence.html",page:"institution-excellence.html",auth:"institution",institutionRoles:["institution_viewer"]},
    {label:"Release & maintenance",group:"Platform operations",icon:"⚙️",href:"./admin.html#tab-operations",page:"admin.html",hash:"#tab-operations",auth:"admin"}
  ];

  async function loadInstitutionCompetitiveExamLinks(auth){
    const fallback=[
      {examId:"CLAT",name:"CLAT UG",category:"law",status:"active"},
      {examId:"JEE_MAIN",name:"JEE Main",category:"national",status:"planned"},
      {examId:"JEE_ADVANCED",name:"JEE Advanced",category:"national",status:"planned"},
      {examId:"NEET_UG",name:"NEET UG",category:"national",status:"planned"},
      {examId:"CUET_UG",name:"CUET UG",category:"national",status:"planned"},
      {examId:"NDA",name:"NDA (10+2)",category:"defence",status:"planned"},
      {examId:"IPMAT",name:"IPMAT",category:"management",status:"planned"}
    ];
    let exams=fallback;
    try{const response=await fetch("./data/competitive-exams/catalog.json",{cache:"no-store"});if(response.ok){const catalogue=await response.json();if(Array.isArray(catalogue.exams)&&catalogue.exams.length)exams=catalogue.exams;}}catch(_){}
    let subscribed=new Set();
    try{const grants=window.ExamGuruLocalIAM?.getEntitlements(auth.institutionId)?.competitiveExams;if(grants?.enabled&&Array.isArray(grants.examIds))subscribed=new Set(grants.examIds.map(x=>String(x).toUpperCase()));}catch(_){}
    const icons={law:"⚖️",national:"🎓",defence:"🛡️",management:"📊"};
    return exams.filter(exam=>exam&&exam.examId&&exam.name&&exam.status!=="inactive").map(exam=>{
      const examId=String(exam.examId).toUpperCase(),hasSubscription=subscribed.has(examId),isLive=exam.status==="active";
      return {label:exam.name,group:"Competitive Exams",icon:icons[exam.category]||"🏅",href:"./institution-competitive-exams.html?exam="+encodeURIComponent(examId),page:"institution-competitive-exams.html",examId,auth:"institution",institutionRoles:["school_admin","hod"],disabled:!hasSubscription||!isLive,status:!hasSubscription?"Not subscribed":!isLive?"Coming soon":"Subscribed"};
    });
  }

  function node(tag,className,text){const element=document.createElement(tag);if(className)element.className=className;if(text!==undefined)element.textContent=text;return element;}
  function getLocation(){const last=location.pathname.split("/").filter(Boolean).pop()||"index.html";const file=last.includes(".")?last:"index.html";const params=new URLSearchParams(location.search);return {file,subject:params.get("subject")||"",exam:params.get("exam")||"",hash:location.hash||""};}
  function loadRouteAccess(){
    if(window.UdbhavaRouteAccess)return Promise.resolve(window.UdbhavaRouteAccess);
    return new Promise((resolve,reject)=>{
      const existing=document.querySelector('script[data-udbhava-route-access]');
      if(existing){existing.addEventListener("load",()=>resolve(window.UdbhavaRouteAccess),{once:true});existing.addEventListener("error",()=>reject(new Error("Route policy failed to load.")),{once:true});return;}
      const script=document.createElement("script");script.async=true;script.dataset.udbhavaRouteAccess="true";
      script.src=new URL("./js/route-access.js?v=20261210-phases-3-5-v1",assistantAssetBase).href;
      script.onload=()=>window.UdbhavaRouteAccess?resolve(window.UdbhavaRouteAccess):reject(new Error("Route policy API is unavailable."));
      script.onerror=()=>reject(new Error("Route policy failed to load."));
      document.head.appendChild(script);
    });
  }
  function isActive(item,current){if(item.page!==current.file)return false;if(item.examId)return item.examId===current.exam;if(item.subject)return item.subject===current.subject;if(item.hash)return current.hash===item.hash||(current.file==="profile.html"&&!current.hash&&item.hash==="#profile");if(item.page==="dashboard.html")return current.hash!=="#rewards"&&current.hash!=="#subjects";if(item.page==="profile.html")return !["#profile","#history","#rewards","#backup"].includes(current.hash);return item.page!=="practice.html"&&!item.hash;}
  function readStaticStudent(){
    try{
      if(window.C10StudentAuth&&window.C10StudentAuth.currentUser)return window.C10StudentAuth.currentUser();
      const value=JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null");
      return value&&typeof value.username==="string"?{...value,username:value.username,role:value.role==="parent"?"parent":"student",classId:String(value.contentClassId||value.classId||"")}:null;
    }catch(_){return null;}
  }
  function countPendingAcademicApprovals(auth){
    if(!auth||auth.role!=="institution"||!["school_admin","principal","hod"].includes(auth.institutionRole))return 0;
    try{
      const institutionId=String(auth.institutionId||sessionStorage.getItem("examguru_active_institution_v1")||"");
      const data=JSON.parse(browserStorage.getItem("examguru_institution_data_v1")||"null"),state=data?.institutions?.[institutionId];
      if(!state)return 0;
      const iam=JSON.parse(browserStorage.getItem("examguru_iam_local_v1")||"null"),users=iam?.users||[];
      const membershipId=String(auth.teacherMembershipId||auth.membershipId||""),user=users.find(x=>x.userId===auth.userId||String(x.username||"").toLowerCase()===String(auth.username||"").toLowerCase());
      const departments=state.departments||[],requests=state.leaveRequests||[];
      return requests.filter(request=>{
        if(request.status!=="pending")return false;
        const step=(request.approvalSteps||[]).find(x=>Number(x.step)===Number(request.currentApprovalStep)&&x.status==="pending");
        if(!step)return false;
        const requester=users.find(x=>(x.roles||[]).some(r=>r.role==="teacher"&&r.institutionId===institutionId&&r.membershipId===request.teacherMembershipId));
        const self=request.teacherMembershipId===membershipId||(user&&requester&&user.userId===requester.userId);
        if(self)return false;
        if(auth.institutionRole==="school_admin")return true;
        if(auth.institutionRole==="principal")return step.role==="principal";
        return step.role==="hod"&&departments.some(d=>d.status!=="inactive"&&d.departmentId===request.departmentId&&d.hodMembershipId===membershipId);
      }).length;
    }catch(_){return 0;}
  }
  async function authState(){
    try{
      const demo=JSON.parse(sessionStorage.getItem("udbhava_demo_account_session_v1")||"null");
      if(demo&&demo.demoAccount===true){
        const expiry=Date.parse(demo.expiresAt);
        if(demo.noExpiry!==true&&(!Number.isFinite(expiry)||Date.now()>=expiry)){
          sessionStorage.removeItem("udbhava_demo_account_session_v1");
          const savedStudent=(()=>{try{return JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null");}catch(_){return null;}})();
          if(savedStudent&&savedStudent.demoAccount===true)sessionStorage.removeItem("c10playground_static_student_v1");
          sessionStorage.removeItem("examguru_active_institution_v1");
          sessionStorage.removeItem("examguru_active_role_v1");
          sessionStorage.removeItem("examguru_rbac_test_role_v1");
          sessionStorage.setItem("udbhava_demo_expired_notice_v1","true");
        }else if(demo.role==="parent"){
          return {role:"parent",username:demo.username,displayName:demo.displayName,parentId:demo.parentId,
            linkedChildren:demo.linkedChildren||[],institutionId:demo.institutionId,membershipId:demo.membershipId,
            localTestMode:true,demoAccountSession:true,demoExpiresAt:demo.expiresAt,noExpiry:demo.noExpiry===true};
        }else if(demo.role==="student"){
          return {role:"student",username:demo.username,displayName:demo.displayName,studentId:demo.studentId||"GAYA-DEMO-STUDENT-001",classId:"10",institutionId:demo.institutionId,curriculumEnabled:true,localTestMode:true,demoAccountSession:true,demoExpiresAt:demo.expiresAt};
        }else if(demo.role==="institution"&&["school_admin","principal","hod","institution_viewer"].includes(demo.institutionRole)){
          return {role:"institution",institutionRole:demo.institutionRole,institutionId:demo.institutionId,membershipId:demo.membershipId,departmentIds:demo.departmentIds||[],teacherMembershipId:demo.teacherMembershipId||null,username:demo.username,displayName:demo.displayName,localTestMode:true,demoAccountSession:true,demoExpiresAt:demo.expiresAt};
        }
      }
      const admin=JSON.parse(sessionStorage.getItem("examguru_mvp_admin_session_v1")||"null");
      if(admin&&admin.role==="admin"&&(admin.username==="Jayaprakashganathe@gmail.com"||(admin.username==="demo.admin"&&admin.demoAccount===true))){
        if(admin.rbacTestMode==="local-platform-admin"){
          const workspaceKey=sessionStorage.getItem("examguru_active_demo_workspace_v1")||"";
          const workspacePrefix=workspaceKey.split("@")[0];
          const workspaceRoleMap={"platform_admin":"platform_admin","demo-admin":"school_admin","demo-principal":"principal","demo-hod":"hod","demo-teacher":"teacher","demo-viewer":"institution_viewer","demo-parent":"parent","demo-student6":"student","demo-student10":"student"};
          const workspaceRole=workspaceRoleMap[workspacePrefix]||(workspacePrefix&&["school_admin","principal","teacher","hod","institution_viewer","parent","student"].includes(workspacePrefix)?workspacePrefix:"");
          const preview=workspaceRole||sessionStorage.getItem("examguru_rbac_test_role_v1")||"platform_admin";
          if(workspaceRole){try{sessionStorage.setItem("examguru_rbac_test_role_v1",preview);}catch(_){}}

          if(preview==="platform_admin")return {role:"admin",username:admin.username,localTestMode:true};
          if(["school_admin","principal","teacher","institution_viewer","hod"].includes(preview)){let membership=null;try{const directory=JSON.parse(browserStorage.getItem("examguru_iam_local_v1")||"null"),previewUserId=sessionStorage.getItem("examguru_demo_preview_user_id"),user=(directory?.users||[]).find(x=>previewUserId&&x.userId===previewUserId)||(directory?.users||[]).find(x=>String(x.username||"").toLowerCase()===String(admin.username||"").toLowerCase());membership=(user?.roles||[]).find(r=>r.role===(preview==="hod"?"teacher":preview)&&r.institutionId&&r.institutionId===(sessionStorage.getItem("examguru_active_institution_v1")||"TEST-INSTITUTION-001"));}catch(_){}const institutionId=sessionStorage.getItem("examguru_active_institution_v1")||membership?.institutionId||"TEST-INSTITUTION-001";let hodDepartments=[];if((preview==="teacher"||preview==="hod")&&membership?.membershipId){try{window.ExamGuruInstitutionData?.getStateFor(institutionId);}catch(_){}try{const directory=JSON.parse(browserStorage.getItem("examguru_institution_data_v1")||"null"),tenant=directory?.institutions?.[institutionId]||{};hodDepartments=(tenant.departments||[]).filter(d=>d.status!=="inactive"&&d.hodMembershipId===membership.membershipId);}catch(_){}}const isHodPreview=preview==="hod";try{sessionStorage.setItem("examguru_active_institution_v1",institutionId);}catch(_){}return {role:"institution",institutionRole:isHodPreview?"hod":preview,institutionId,membershipId:membership?.membershipId||("LOCAL-PREVIEW-"+institutionId),departmentIds:isHodPreview?hodDepartments.map(d=>d.departmentId):[],teacherMembershipId:isHodPreview?(membership?.membershipId||null):null,username:admin.username,localTestMode:true};}
          if(preview==="parent"){let membership=null;try{const directory=JSON.parse(browserStorage.getItem("examguru_iam_local_v1")||"null"),previewUserId=sessionStorage.getItem("examguru_demo_preview_user_id"),user=(directory?.users||[]).find(x=>previewUserId&&x.userId===previewUserId)||(directory?.users||[]).find(x=>String(x.username||"").toLowerCase()===String(admin.username||"").toLowerCase());membership=(user?.roles||[]).find(r=>r.role==="parent"&&r.institutionId===(sessionStorage.getItem("examguru_active_institution_v1")||"TEST-INSTITUTION-001"));}catch(_){}return {role:"parent",username:admin.username,displayName:"Local Parent Preview",membershipId:membership?.membershipId||"LOCAL-PARENT-PREVIEW",institutionId:membership?.institutionId||"TEST-INSTITUTION-001",localTestMode:true};}
          if(preview==="student"){const savedStudent=(()=>{try{return JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null");}catch(_){return null;}})(),demoUserId=sessionStorage.getItem("examguru_demo_preview_user_id"),demoStudent=demoUserId||savedStudent?.studentId==="local-student-preview"?savedStudent:null,previewClass=String(demoStudent?.classId||sessionStorage.getItem("examguru_preview_content_class_v1")||"10");return {role:"student",username:demoStudent?.username||"Local Student Preview",displayName:demoStudent?.displayName||"Local Student Preview",studentId:demoStudent?.studentId||"local-student-preview",classId:previewClass,institutionId:demoStudent?.institutionId||"TEST-INSTITUTION-001",curriculumEnabled:true,localTestMode:true};}
        }
        return {role:"admin",username:admin.username};
      }
    }catch(_){}
    if(window.C10Api&&window.C10Api.isConfigured&&window.C10Api.isConfigured()&&window.C10Api.isAuthenticated()){
      try{
        const result=await window.C10Api.currentUser();
        if(result&&result.user){
          let identity={},memberships=[],platformRoles=[];
          try{const v2=await window.C10Api.identityV2();identity=v2.identity||{};memberships=identity.memberships||[];platformRoles=identity.platformRoles||identity.platform_roles||[];}catch(_){}
          const hodDepartmentsFor=membership=>{try{const state=window.ExamGuruInstitutionData?.getStateFor(membership.institutionId);return (state?.departments||[]).filter(d=>d.status!=="inactive"&&d.hodMembershipId===membership.membershipId);}catch(_){return [];}};
          const eligible=memberships.filter(m=>["school_admin","principal","teacher","institution_viewer"].includes(m.role));
          const active=eligible.find(m=>m.membershipId===identity.context?.membershipId&&m.institutionId===identity.context?.institutionId);
          const platformAllowed=result.user.role==="admin"||platformRoles.includes("platform_admin");
          const workspaces=[];if(platformAllowed)workspaces.push({key:"platform_admin",role:"admin",label:"Platform Admin"});
          eligible.forEach(m=>{const hodDepartments=m.role==="teacher"?hodDepartmentsFor(m):[];const institutionRole=hodDepartments.length?"hod":m.role;workspaces.push({key:"institution:"+m.membershipId,role:"institution",institutionRole,institutionId:m.institutionId,membershipId:m.membershipId,departmentIds:hodDepartments.length?hodDepartments.map(d=>d.departmentId):(m.departmentIds||[]),teacherMembershipId:hodDepartments.length?m.membershipId:(m.teacherMembershipId||null),label:(m.institutionName||m.institutionId)+" · "+(hodDepartments.length?"HOD + Teacher":m.role)});});
          const requested=sessionStorage.getItem("examguru_active_workspace_v1");
          const requestedMembership=requested?.startsWith("institution:")?eligible.find(m=>"institution:"+m.membershipId===requested):null;
          if((requested==="platform_admin"||!requested)&&platformAllowed)return {role:"admin",username:identity.user?.displayName||identity.user?.username||result.user.githubLogin||result.user.username||"",availableWorkspaces:workspaces};
          const membership=requestedMembership||active;
          if(membership){const hodDepartments=membership.role==="teacher"?hodDepartmentsFor(membership):[];const isHod=hodDepartments.length>0;return {role:"institution",institutionRole:isHod?"hod":membership.role,institutionId:membership.institutionId,membershipId:membership.membershipId,departmentIds:isHod?hodDepartments.map(d=>d.departmentId):(membership.departmentIds||[]),teacherMembershipId:isHod?membership.membershipId:(membership.teacherMembershipId||null),username:identity.user?.displayName||identity.user?.username||result.user.username||"",availableWorkspaces:workspaces};}
          if(platformAllowed)return {role:"admin",username:identity.user?.displayName||identity.user?.username||result.user.githubLogin||result.user.username||"",availableWorkspaces:workspaces};
          if(eligible[0]){const membership=eligible[0],hodDepartments=membership.role==="teacher"?hodDepartmentsFor(membership):[],isHod=hodDepartments.length>0;return {role:"institution",institutionRole:isHod?"hod":membership.role,institutionId:membership.institutionId,membershipId:membership.membershipId,departmentIds:isHod?hodDepartments.map(d=>d.departmentId):(membership.departmentIds||[]),teacherMembershipId:isHod?membership.membershipId:(membership.teacherMembershipId||null),username:identity.user?.displayName||identity.user?.username||result.user.username||"",availableWorkspaces:workspaces};}
          if(result.user.role==="student")return {role:"student",username:result.user.username||"",classId:String(result.user.contentClassId||result.user.classId||"")};
          if(result.user.role==="parent")return {role:"parent",username:result.user.username||"",displayName:result.user.displayName||result.user.username||""};
        }
      }catch(_){}
    }
    const student=readStaticStudent();
    if(!student)return {role:"guest",username:""};
    if(window.C10StudentAuth&&typeof window.C10StudentAuth.restoreSession==="function"){
      try{
        const verified=await window.C10StudentAuth.restoreSession();
        if(!verified)return {role:"guest",username:""};
        if(verified.role==="parent")return {role:"parent",username:verified.username,displayName:verified.displayName||verified.username};
        return {role:"student",username:verified.username,classId:String(verified.classId||"")};
      }catch(_){return {role:"guest",username:""};}
    }
    if(student.role==="parent")return {role:"parent",username:student.username,displayName:student.displayName||student.username};
    return {role:"student",username:student.username,classId:String(student.classId||"")};
  }
  let studentSubjectCatalogPromise=null;
  function loadStudentSubjectCatalog(){
    if(window.C10StudentSubjectCatalog)return Promise.resolve(window.C10StudentSubjectCatalog);
    if(studentSubjectCatalogPromise)return studentSubjectCatalogPromise;
    studentSubjectCatalogPromise=new Promise((resolve,reject)=>{
      const existing=document.querySelector('script[data-student-subject-catalog]');
      if(existing){
        existing.addEventListener("load",()=>window.C10StudentSubjectCatalog?resolve(window.C10StudentSubjectCatalog):reject(new Error("Subject catalogue API is unavailable.")),{once:true});
        existing.addEventListener("error",()=>reject(new Error("Subject catalogue failed to load.")),{once:true});
        return;
      }
      const script=document.createElement("script");
      script.async=true;script.dataset.studentSubjectCatalog="true";
      script.src=new URL("./js/student-subject-catalog.js?v=20261214-activated-subjects-v1",location.href).href;
      script.onload=()=>window.C10StudentSubjectCatalog?resolve(window.C10StudentSubjectCatalog):reject(new Error("Subject catalogue API is unavailable."));
      script.onerror=()=>reject(new Error("Subject catalogue failed to load."));
      document.head.appendChild(script);
    }).catch(error=>{studentSubjectCatalogPromise=null;throw error;});
    return studentSubjectCatalogPromise;
  }
  async function configuredSubjects(classId){
    const id=String(classId||"").trim();
    if(/^(CLS|COHORT)-/i.test(id))return {configured:true,subjects:[],items:[],label:"Institution curriculum not mapped"};
    try{
      const catalogue=await loadStudentSubjectCatalog();
      const items=await catalogue.load(id);
      return {configured:true,subjects:items.map(item=>item.id),items,label:"Class "+id};
    }catch(_){
      return {configured:true,subjects:[],items:[],label:id?"Class "+id:"your class"};
    }
  }
  function applySectionFocus(){
    const current=getLocation();
    if(current.file==="dashboard.html"){
      const main=document.getElementById("dashboard");
      if(main){
        const target=current.hash==="#subjects"?"subjects":current.hash==="#rewards"?"rewards":"";
        Array.from(main.children).forEach(child=>{child.hidden=!!target&&child.id!==target&&child.tagName!=="FOOTER";});
      }
      return;
    }
    if(current.file==="profile.html"){
      const target=["#profile","#history","#backup"].includes(current.hash)?current.hash.slice(1):"";
      ["profile","history","backup"].forEach(id=>{
        const section=document.getElementById(id);
        if(section)section.hidden=!!target&&id!==target;
      });
      const grid=document.querySelector(".profile-grid");
      if(grid&&target)grid.style.gridTemplateColumns="minmax(0,1fr)";
      else if(grid)grid.style.gridTemplateColumns="";
    }
  }
  function applyConfiguredSubjectVisibility(config){
    if(!config||getLocation().file!=="dashboard.html")return;
    const cards=Array.from(document.querySelectorAll(".subject-launch-card[href*='subject=']"));
    cards.forEach(card=>{const url=new URL(card.href,location.href);card.hidden=!config.subjects.includes(url.searchParams.get("subject"));});
    let notice=document.getElementById("configuredSubjectsNotice");
    if(!notice&&cards.length){notice=node("p","c10-subjects-notice");notice.id="configuredSubjectsNotice";notice.setAttribute("role","status");cards[0].parentElement.insertBefore(notice,cards[0]);}
    if(notice){notice.hidden=config.subjects.length>0;notice.textContent="No subjects have been configured for "+config.label+" yet. Please ask your administrator to configure the class subjects.";}

  }
  function applyHelpRoleVisibility(auth){
    if(getLocation().file!=="help.html"||!auth)return;
    if(auth.role==="student"){
      const parentLink=document.querySelector('.help-nav a[href="#parent-guide"]');
      const parentSection=document.getElementById("parent-guide");
      if(parentLink)parentLink.hidden=true;
      if(parentSection)parentSection.hidden=true;
    }
  }
  function applyClatAttribution(){
    document.querySelectorAll(".brand-signature,.site-credit,.study-footer,.learning-footer").forEach(element=>{
      element.innerHTML=element.innerHTML.replace(/\bJP Ganathe\b/g,"AI-Enthusiast");
    });
    const author=document.querySelector('meta[name="author"]');
    if(author)author.setAttribute("content","AI-Enthusiast");
  }
  function loadKnowledgeAssistant(auth){
    if(window.__egKnowledgeAssistantLoadPromise)return window.__egKnowledgeAssistantLoadPromise;
    window.__egKnowledgeAssistantLoadPromise=(async()=>{
      const fallback=(stage,error)=>{
        let link=document.getElementById("egKnowledgeAssistantFallback");
        if(!link){link=document.createElement("a");link.id="egKnowledgeAssistantFallback";link.className="eg-ka-fallback";document.body.appendChild(link);}
        const detail=error&&error.message?String(error.message).slice(0,140):"";
        link.href=auth.role==="student"?"./study.html":"./help.html";
        link.textContent="Ask Udbhava AI unavailable · "+stage;
        link.title="Udbhava AI could not start at "+stage+(detail?" ("+detail+")":"");
        link.setAttribute("aria-label",link.title+". Open Knowledge and Help.");
        link.dataset.egAssistantFailure=stage;
        window.__egKnowledgeAssistantDiagnostic={stage,message:detail||null,role:auth.role||"unknown"};
        if(error&&window.console&&typeof console.error==="function")console.error("[Udbhava] AI assistant failed at "+stage,error);
      };
      const addCss=()=>{
        if(!document.querySelector('link[data-eg-knowledge-assistant-css]')){
          const css=document.createElement("link");css.rel="stylesheet";css.dataset.egKnowledgeAssistantCss="true";
          css.href=new URL("./css/knowledge-assistant.css?v=20261208-role-aware-retrieval-v1",assistantAssetBase).href;document.head.appendChild(css);
        }
        /* Phase 4 assistant skin loads after its base component CSS. */
        if(!document.querySelector("[data-eg-knowledge-assistant-signature-css]")){
          const aiTheme=document.createElement("link");aiTheme.rel="stylesheet";
          aiTheme.dataset.egKnowledgeAssistantSignatureCss="true";
          aiTheme.href=new URL("./css/udbhava-signature-ai.css?v=20261208-indigo-ai-v1",assistantAssetBase).href;
          document.head.appendChild(aiTheme);
        }
        /* Keep the canonical system after the assistant skin, which loads later. */
        const signatureSystem=document.getElementById(signatureSystemId);
        if(signatureSystem)document.head.appendChild(signatureSystem);
        const p1FormsStyle=document.getElementById(p1FormsStyleId);
        if(p1FormsStyle)document.head.appendChild(p1FormsStyle);
      };
      const loadScript=(id,path)=>{
        const existing=document.getElementById(id);
        if(existing&&existing.dataset.egLoaded==="true")return Promise.resolve(existing);
        if(existing)existing.remove();
        return new Promise((resolve,reject)=>{
          const script=document.createElement("script");script.id=id;script.async=false;
          script.src=new URL(path,assistantAssetBase).href;
          script.onload=()=>{script.dataset.egLoaded="true";resolve(script);};
          script.onerror=()=>{script.remove();reject(new Error("Unable to load "+path));};
          document.head.appendChild(script);
        });
      };
      try{
        addCss();
        if(!window.ExamGuruKnowledgeAssistantModel){try{await loadScript("egKnowledgeAssistantModelScript","./js/knowledge-assistant-model.js?v=20261208-role-aware-retrieval-v1");}catch(error){fallback("model script loading",error);return;}}
        if(!window.ExamGuruKnowledgeAssistantModel)throw new Error("model API missing after script load");
        if(!window.ExamGuruKnowledgeAssistant){try{await loadScript("egKnowledgeAssistantScript","./js/knowledge-assistant.js?v=20261208-role-aware-retrieval-v1");}catch(error){fallback("assistant script loading",error);return;}}
        if(!window.ExamGuruKnowledgeAssistant||typeof window.ExamGuruKnowledgeAssistant.mount!=="function")throw new Error("assistant mount API missing after script load");
        let mounted=false;
        try{mounted=window.ExamGuruKnowledgeAssistant.mount(auth);}catch(error){fallback("launcher initialisation",error);return;}
        if(!mounted&&!document.getElementById("egKnowledgeAssistant"))fallback("role profile or launcher initialisation");
        else{const link=document.getElementById("egKnowledgeAssistantFallback");if(link)link.remove();window.__egKnowledgeAssistantDiagnostic={stage:"mounted",role:auth.role||"unknown"};}
      }catch(error){fallback("script loading",error);}
    })().finally(()=>{window.__egKnowledgeAssistantLoadPromise=null;});
    return window.__egKnowledgeAssistantLoadPromise;
  }
  async function createNav(){
    if(document.getElementById("c10Sidebar"))return;
    /* Reserve the shell columns before auth/config reads to avoid first-paint overlap. */
    document.body.classList.add("c10-shell-ready");
    applyTheme(readThemePreference(),false);
    const current=getLocation(),auth=await authState();
    let routeAccess;
    try{routeAccess=await loadRouteAccess();}catch(error){location.replace("./index.html?access=policy-unavailable");return;}
    const decision=routeAccess.evaluate(current.file,auth,location.search);
    if(!decision.allowed){location.replace(decision.redirect||routeAccess.landingFor(auth));return;}
    document.title=document.title.replace(/ExamGuru(?: Quest)?/gi,"Udbhava");
    window.ExamGuruAuthState=auth;
    if(auth.localTestMode&&auth.role==="admin"&&window.ExamGuruDemoEnvironment?.ensurePrincipalAccounts){try{window.ExamGuruDemoEnvironment.ensurePrincipalAccounts();}catch(error){console.warn("Demo Principal upgrade could not be completed.",error);}}
    if(!["guest","student_pending"].includes(auth.role))loadKnowledgeAssistant(auth);
    if(!auth.localTestMode&&auth.role==="institution"){try{sessionStorage.setItem("examguru_active_role_v1",auth.institutionRole||"institution_viewer");sessionStorage.setItem("examguru_active_institution_v1",auth.institutionId||"");}catch(_){}}
    if(!auth.localTestMode&&auth.role==="admin"){try{sessionStorage.setItem("examguru_active_role_v1","platform_admin");}catch(_){}}
    if(auth.localTestMode&&current.file==="admin.html"&&auth.role!=="admin"){location.replace(auth.role==="institution"?"./institution-operations.html":auth.role==="parent"?"./parent.html":"./dashboard.html");return;}
    if(auth.role==="student_pending"){try{sessionStorage.setItem("examguru_student_access_notice_v1","Student access is not ready: this account has no class or learning cohort assigned. Ask the Institution Admin to assign an existing class/cohort, then sign in again.");sessionStorage.setItem("examguru_rbac_test_role_v1","platform_admin");}catch(_){}location.replace("./admin.html#tab-overview");return;}
    if(current.file.startsWith("institution-")&&current.file!=="institution-operations.html"&&!(auth.role==="admin"||(auth.role==="institution"&&auth.institutionRole==="school_admin")||(current.file==="institution-people.html"&&auth.role==="institution"&&["principal","hod","teacher","institution_viewer"].includes(auth.institutionRole))||(current.file==="institution-academic-operations.html"&&auth.role==="institution"&&["principal","hod","teacher","institution_viewer"].includes(auth.institutionRole))||(current.file==="institution-competitive-exams.html"&&auth.role==="institution"&&auth.institutionRole==="hod")||(current.file==="institution-learning.html"&&auth.role==="student")||(current.file==="institution-career.html"&&auth.role==="student")||(["institution-evaluation.html","institution-assessments.html","institution-career.html","institution-excellence.html"].includes(current.file)&&auth.role==="institution"&&["principal","hod","teacher","institution_viewer"].includes(auth.institutionRole))||(["institution-timetable.html","institution-workload.html"].includes(current.file)&&auth.role==="institution"&&["principal","hod","teacher","institution_viewer"].includes(auth.institutionRole))||(current.file==="institution-leave.html"&&auth.role==="institution"&&["principal","hod","teacher"].includes(auth.institutionRole)))){location.replace(routeAccess.landingFor(auth));return;}
    if(current.file==="user-management.html"&&!(auth.role==="admin"||(auth.role==="institution"&&auth.institutionRole==="school_admin"))){location.replace(auth.role==="institution"?"./assigned-test.html":auth.role==="parent"?"./parent.html":"./dashboard.html");return;}
    const isClatStudent=auth.role==="student"&&String(auth.classId||"").toUpperCase()==="CLAT";
    const clatExperience=current.file==="clat.html"||current.file==="clat-login.html"||isClatStudent;
    if(isClatStudent)applyClatAttribution();
    applyHelpRoleVisibility(auth);
    const subjectConfig=auth.role==="student"?await configuredSubjects(auth.classId):null;
    const sidebar=node("aside","c10-sidebar");sidebar.id="c10Sidebar";sidebar.setAttribute("aria-label","Main navigation");
    const sidebarTop=node("div","c10-sidebar-top");
    const brand=node("div","c10-brand");const mark=node("div","c10-brand-mark");const logo=node("img");logo.src="./assets/examguru-saraswati.svg";logo.alt="Udbhava wisdom emblem";logo.width=38;logo.height=38;mark.appendChild(logo);brand.appendChild(mark);
    const brandCopy=node("div","c10-brand-copy");brandCopy.append(node("div","c10-brand-title","Udbhava"),node("div","c10-brand-sub",clatExperience?"AI-Enthusiast":"Learn · Grow · Evolve"));brand.appendChild(brandCopy);sidebarTop.appendChild(brand);
    const identity=node("div","c10-user-card");
    identity.append(node("div","c10-user-name",auth.localTestMode&&auth.role==="institution"?"Local preview · "+(auth.institutionRole==="principal"?"Principal":auth.institutionRole==="hod"?"Head of Department":(auth.institutionRole||"Institution Admin").replace(/_/g," ")):auth.role==="guest"?"Welcome, learner":(auth.username||"Student")));
    identity.append(node("div","c10-user-class",auth.role==="admin"?"Administrator":auth.role==="student"?(String(auth.classId||"").toUpperCase()==="CLAT"?"CLAT UG 2027":"Class "+String(auth.classId||"not assigned")):auth.role==="parent"?"Parent / Guardian":auth.role==="institution"?(auth.institutionRole==="hod"?"Head of Department":(auth.institutionRole||"Institution member").replace(/_/g," ")):"Sign in to begin"));
    sidebarTop.appendChild(identity);sidebar.appendChild(sidebarTop);
    const list=node("nav","c10-nav-list");list.setAttribute("aria-label","Learning and account");
    const institutionExamLinks=auth.role==="institution"&&["school_admin","hod"].includes(auth.institutionRole)?await loadInstitutionCompetitiveExamLinks(auth):[];
    const dynamicSubjectLinks=auth.role==="student"&&subjectConfig?.items?.length
      ?subjectConfig.items.map(item=>({
        label:item.label,group:"MCQ Practice",icon:item.icon,href:item.href,
        page:"practice.html",subject:item.id,auth:"student"
      }))
      :[];
    const visibleLinks=[...links,...dynamicSubjectLinks].filter(item=>{
      if(item.auth!==auth.role)return false;
      if(item.institutionOnly&&!auth.institutionId)return false;
      if(item.institutionRoles&&!item.institutionRoles.includes(auth.institutionRole)&&!(auth.institutionRole==="hod"&&item.institutionRoles.includes("teacher")))return false;
      if(isClatStudent&&!["CLAT UG 2027","Dashboard","Assessment Test","FAQ & Guide","My profile","Test history","Levels & rewards","Backup & restore"].includes(item.label))return false;
      if(item.subject&&subjectConfig&&!subjectConfig.subjects.includes(item.subject))return false;
      if(auth.role==="student"&&auth.institutionId&&item.entitlement){const parts=item.entitlement.split(":");if(!window.ExamGuruLocalIAM?.hasEntitlement(auth.institutionId,parts[0],parts[1]))return false;}
      if(auth.role==="student"&&auth.institutionId&&!auth.curriculumEnabled&&["MCQ Practice","Learning Hub"].includes(item.group))return false;
      if(item.classIds&&!item.classIds.includes(String(auth.classId||"")))return false;
      return true;
    });
    visibleLinks.push(...institutionExamLinks);
    if(!["guest","student_pending"].includes(auth.role))visibleLinks.push({label:"Ask Udbhava AI",icon:"✦",action:"open-ai"});
    const moduleDefinitions={
      learn:{name:"Udbhava Learn",description:"Learning & practice",icon:"🎓"},
      campus:{name:"Udbhava Campus",description:"Institution workspace",icon:"🏫"},
      ai:{name:"Udbhava AI",description:"Intelligent assistance",icon:"✦"},
      studio:{name:"Udbhava Studio",description:"Content & assessments",icon:"📚"},
      admin:{name:"Udbhava Admin",description:"Platform administration",icon:"⚙️"}
    };
    const availableModules=auth.role==="admin"?["admin","campus","studio","ai"]:auth.role==="institution"?["campus","ai"]:auth.role==="student"||auth.role==="parent"?["learn","ai"]:[];
    const moduleForItem=item=>{
      if(item.action==="open-ai")return "ai";
      if(auth.role==="student"||auth.role==="parent")return "learn";
      if(auth.role==="institution")return "campus";
      if(auth.role==="admin"){
        const href=String(item.href||"");
        if(item.label==="Institution Operations"||href.includes("institution-"))return "campus";
        if(["Question banks","CBSE question review","Platform curriculum catalogue","Exam Paper Studio","Knowledge base"].includes(item.label)||href.includes("competitive-exams-admin"))return "studio";
        return "admin";
      }
      return "learn";
    };
    let activeModule=auth.role==="admin"
      ?(current.file.startsWith("institution-")?"campus":
        (current.file==="competitive-exams-admin.html"||
          (current.file==="admin.html"&&["#tab-banks","#tab-classes","#tab-knowledge","#tab-exam-papers","#tab-cbse-review"].includes(current.hash)))?"studio":"admin")
      :auth.role==="institution"?"campus":"learn";
    if(availableModules.length&&!availableModules.includes(activeModule))activeModule=availableModules[0];
    const moduleSwitcher=node("section","c10-module-switcher");
    moduleSwitcher.setAttribute("aria-label","Udbhava modules");
    moduleSwitcher.appendChild(node("div","c10-module-switcher-title","YOUR MODULES"));
    const moduleButtons=node("div","c10-module-tabs");
    const moduleButtonMap=new Map();
    availableModules.forEach(key=>{
      const definition=moduleDefinitions[key],button=node("button","c10-module-tab");
      button.type="button";button.dataset.module=key;
      button.setAttribute("aria-pressed",String(key===activeModule));
      button.setAttribute("aria-label",definition.name+" — "+definition.description);
      button.append(node("span","c10-module-tab-icon",definition.icon),node("span","c10-module-tab-name",definition.name));
      button.addEventListener("click",()=>activateModule(key));
      moduleButtonMap.set(key,button);moduleButtons.appendChild(button);
    });
    moduleSwitcher.appendChild(moduleButtons);
    if(auth.role!=="guest"&&availableModules.length)sidebar.appendChild(moduleSwitcher);
    const renderLink=item=>{
      if(item.action==="open-ai"){
        const button=node("button","c10-nav-link c10-nav-action");
        button.type="button";button.append(node("span","c10-nav-icon",item.icon),node("span","c10-nav-link-label",item.label));
        button.addEventListener("click",async()=>{
          closeMenu();
          await loadKnowledgeAssistant(auth);
          const launcher=document.querySelector(".eg-ka-launcher");
          if(launcher)launcher.click();
          else {const fallback=document.getElementById("egKnowledgeAssistantFallback");if(fallback)fallback.click();}
        });
        return button;
      }
      if(item.disabled){
        const link=node("div","c10-nav-link is-disabled");
        link.setAttribute("aria-disabled","true");
        link.append(node("span","c10-nav-icon",item.icon),node("span","c10-nav-link-label",item.label));
        if(item.status)link.appendChild(node("span","c10-nav-link-status",item.status));
        return link;
      }
      const useClatTarget=!!(clatExperience&&item.clatHref);
      const link=node("a","c10-nav-link");
      link.href=auth.role==="guest"&&current.file==="clat-login.html"&&item.label==="Sign in"?"./clat-login.html":useClatTarget?item.clatHref:item.href;
      const active=useClatTarget?current.file===item.clatPage&&current.hash===item.clatHash:isActive(item,current);
      if(active){link.classList.add("active");link.setAttribute("aria-current","page");}
      link.append(node("span","c10-nav-icon",item.icon),node("span","c10-nav-link-label",item.label));
      link.addEventListener("click",()=>closeMenu());return link;
    };
    const renderModuleLinks=moduleKey=>{
      list.replaceChildren();
      const moduleLinks=visibleLinks.filter(item=>moduleForItem(item)===moduleKey);
      if(!moduleLinks.length){list.appendChild(node("div","c10-nav-empty","More "+moduleDefinitions[moduleKey].name.replace("Udbhava ","")+" tools will appear here as they become available."));return;}
      const groups=new Map();
      moduleLinks.forEach(item=>{if(item.group){if(!groups.has(item.group))groups.set(item.group,[]);groups.get(item.group).push(item);}});
      const renderedGroups=new Set();
      moduleLinks.forEach(item=>{
        if(!item.group){list.appendChild(renderLink(item));return;}
        if(renderedGroups.has(item.group))return;
        renderedGroups.add(item.group);
        const groupItems=groups.get(item.group);
        const groupId="c10-nav-submenu-"+moduleKey+"-"+item.group.toLowerCase().replace(/[^a-z0-9]+/g,"-");
        const active=groupItems.some(entry=>entry.clatHref&&clatExperience?current.file===entry.clatPage&&current.hash===entry.clatHash:isActive(entry,current));
        const wrapper=node("section","c10-nav-group"+(active?" is-active":""));
        const trigger=node("button","c10-nav-group-trigger");
        trigger.type="button";trigger.setAttribute("aria-expanded",String(active));trigger.setAttribute("aria-controls",groupId);
        trigger.append(node("span","c10-nav-icon",groupItems[0].icon||"▸"),node("span","c10-nav-group-label",item.group),node("span","c10-nav-chevron","⌄"));
        const submenu=node("div","c10-nav-submenu");submenu.id=groupId;submenu.hidden=!active;
        groupItems.forEach(entry=>submenu.appendChild(renderLink(entry)));
        trigger.addEventListener("click",()=>{
          const expanded=trigger.getAttribute("aria-expanded")==="true";
          trigger.setAttribute("aria-expanded",String(!expanded));submenu.hidden=expanded;
          wrapper.classList.toggle("is-expanded",!expanded);
        });
        wrapper.append(trigger,submenu);list.appendChild(wrapper);
      });
    };
    function activateModule(moduleKey){
      if(!availableModules.includes(moduleKey))return;
      activeModule=moduleKey;
      moduleButtonMap.forEach((button,key)=>{
        const active=key===moduleKey;
        button.classList.toggle("active",active);
        button.setAttribute("aria-pressed",String(active));
      });
      renderModuleLinks(moduleKey);
    }
    if(availableModules.length)activateModule(activeModule);
    else visibleLinks.forEach(item=>list.appendChild(renderLink(item)));
    sidebar.appendChild(list);
    const bottom=node("div","c10-sidebar-bottom");
    bottom.append(node("div","",auth.role==="guest"?"Sign in to open your learning dashboard.":"Signed in"+(auth.username?" as "+auth.username:"")+"."));
    sidebar.appendChild(bottom);
    const mobileBar=node("div","c10-mobilebar");mobileBar.setAttribute("role","banner");
    const toggle=node("button","c10-menu-toggle","☰");
    toggle.type="button";toggle.setAttribute("aria-label","Open navigation menu");toggle.setAttribute("aria-controls","c10Sidebar");toggle.setAttribute("aria-expanded","false");
    toggle.addEventListener("click",()=>sidebar.classList.contains("open")?closeMenu():openMenu());
    const mobileBrand=node("span","c10-topbar-brand"),mobileLogo=node("img");mobileLogo.src="./assets/examguru-saraswati.svg";mobileLogo.alt="Udbhava wisdom emblem";mobileLogo.width=32;mobileLogo.height=32;mobileBrand.appendChild(mobileLogo);
    const mobileCopy=node("div","c10-topbar-copy");
    mobileCopy.append(node("div","c10-mobile-title","Udbhava"),node("div","c10-mobile-sub",auth.localTestMode?"Local role preview · "+(auth.role==="admin"?"Platform Admin":auth.role==="institution"?(auth.institutionRole||"Institution Admin").replace(/_/g," "):auth.role):clatExperience?"AI-Enthusiast · CLAT UG 2027":auth.role==="guest"?"Sign in to continue":(auth.username||"Student")+" · "+(auth.role==="admin"?"Administrator":auth.role==="parent"?"Parent":auth.role==="institution"?(auth.institutionRole||"Institution").replace(/_/g," "):"Class "+String(auth.classId||"not assigned"))));
    const localRoles=auth.localTestMode?(()=>{try{const directory=JSON.parse(browserStorage.getItem("examguru_iam_local_v1")||"null");const u=(directory?.users||[]).find(x=>String(x.username||"").toLowerCase()===String(auth.username||"").toLowerCase());const roles=[...new Set((u?.roles||[]).filter(x=>x.role!=="student"||x.classId).map(x=>x.role))];return roles.length?roles:["platform_admin","school_admin","principal","teacher","parent","institution_viewer"];}catch(_){return ["platform_admin","school_admin","principal","teacher","parent","student","institution_viewer"];}})():[];
    const demoWorkspaceOptions=auth.localTestMode?(()=>{try{const envs=JSON.parse(browserStorage.getItem("examguru_demo_environments_v2")||"[]");return (Array.isArray(envs)?envs:[]).flatMap(env=>{const a=env.accounts||{},inst=env.institutionId,name=env.displayName||"Demo Institution",rows=[];if(a.institutionAdmin)rows.push({key:"demo-admin@"+inst,role:"institution",institutionRole:"school_admin",institutionId:inst,demoUserId:a.institutionAdmin.userId,label:"Institution Admin · "+name});if(a.principal)rows.push({key:"demo-principal@"+inst,role:"institution",institutionRole:"principal",institutionId:inst,demoUserId:a.principal.userId,label:"Principal · "+name});if(a.hod)rows.push({key:"demo-hod@"+inst,role:"institution",institutionRole:"hod",institutionId:inst,demoUserId:a.hod.userId,label:"HOD · "+name});if(a.teacher)rows.push({key:"demo-teacher@"+inst,role:"institution",institutionRole:"teacher",institutionId:inst,demoUserId:a.teacher.userId,label:"Teacher · "+name});if(a.institutionViewer)rows.push({key:"demo-viewer@"+inst,role:"institution",institutionRole:"institution_viewer",institutionId:inst,demoUserId:a.institutionViewer.userId,label:"Institution Viewer · "+name});if(a.parent)rows.push({key:"demo-parent@"+inst,role:"parent",institutionRole:"parent",institutionId:inst,demoUserId:a.parent.userId,label:"Parent · "+name});if(a.student6)rows.push({key:"demo-student6@"+inst,role:"student",institutionRole:"student",institutionId:inst,demoUserId:a.student6.userId,studentId:a.student6.studentId,classId:"6",contentClassId:"6",username:a.student6.username,displayName:a.student6.displayName,label:"Student · Class 6 · "+name});if(a.student10)rows.push({key:"demo-student10@"+inst,role:"student",institutionRole:"student",institutionId:inst,demoUserId:a.student10.userId,studentId:a.student10.studentId,classId:"10",contentClassId:"10",username:a.student10.username,displayName:a.student10.displayName,label:"Student · Class 10 · "+name});return rows;}).flat();}catch(_){return [];}})():[];const workspaceOptions=auth.localTestMode?[{key:"platform_admin",role:"admin",label:"Platform Admin"},...(()=>{try{const d=JSON.parse(browserStorage.getItem("examguru_iam_local_v1")||"null"),u=(d?.users||[]).find(x=>String(x.username||"").toLowerCase()===String(auth.username||"").toLowerCase()),roles=[...new Map((u?.roles||[]).filter(r=>r.role!=="platform_admin"&&(r.role!=="student"||r.classId)).map(r=>{const institution=(d?.institutions||[]).find(i=>i.institutionId===r.institutionId),base=({school_admin:"Institution Admin",principal:"Principal",teacher:"Teacher",parent:"Parent",student:"Student",institution_viewer:"Institution Viewer"})[r.role]||r.role;return [r.role+"@"+(r.institutionId||""),{key:r.role+"@"+(r.institutionId||""),role:["school_admin","principal","institution_viewer","teacher"].includes(r.role)?"institution":r.role,institutionRole:r.role,institutionId:r.institutionId,label:base+(institution?.name||r.institutionId?" · "+(institution?.name||r.institutionId):"")}];}))].map(entry=>entry[1]);roles.filter(x=>x.institutionRole==="teacher").slice().forEach(x=>roles.push({key:"hod@"+x.institutionId,role:"institution",institutionRole:"hod",institutionId:x.institutionId,label:"HOD + Teacher · "+((d?.institutions||[]).find(i=>i.institutionId===x.institutionId)?.name||"Institution")+" (preview)"}));const known=new Set(roles.filter(x=>x.institutionId).map(x=>x.institutionId));(d?.institutions||[]).filter(i=>i.status==="active"&&!known.has(i.institutionId)).forEach(i=>roles.push({key:"school_admin@"+i.institutionId,role:"institution",institutionRole:"school_admin",institutionId:i.institutionId,label:"Institution Admin · "+i.name+" (preview)"}));{const studentOptions=["3","6","10","CLAT"].map(cls=>({key:"student@"+cls,role:"student",institutionRole:"student",institutionId:"TEST-INSTITUTION-001",label:"Student · "+(cls==="CLAT"?"CLAT UG 2027":"Class "+cls),contentClassId:cls}));const idx=roles.findIndex(x=>x.key.startsWith("student@"));if(idx>=0)roles.splice(idx,1,...studentOptions);else roles.push(...studentOptions);}return roles.concat(demoWorkspaceOptions);}catch(_){return [];}})()]:(auth.availableWorkspaces||[]);
    const visibleWorkspaceOptions=auth.localTestMode&&auth.role!=="admin"?workspaceOptions.filter(w=>w.institutionId===auth.institutionId):workspaceOptions;
    const dedupeWorkspaceOptions=options=>{
      const unique=new Map();
      options.forEach(item=>{
        const identity=item.institutionRole&&item.institutionId
          ?(item.institutionRole==="student"?"student@"+item.institutionId+":"+(item.contentClassId||item.classId||"") : item.institutionRole+"@"+item.institutionId)
          :item.key;
        const existing=unique.get(identity);
        if(!existing)unique.set(identity,item);
        else if(item.demoUserId&&!existing.demoUserId)unique.set(identity,item);

      });
      return [...unique.values()];
    };
    visibleWorkspaceOptions.splice(0,visibleWorkspaceOptions.length,...dedupeWorkspaceOptions(visibleWorkspaceOptions));
    if(auth.localTestMode||visibleWorkspaceOptions.length>1){
      const switcher=node("select","c10-role-switcher");switcher.id="c10RoleSwitcher";switcher.setAttribute("aria-label","Switch active workspace");
      visibleWorkspaceOptions.forEach(w=>{const option=node("option","",w.label);option.value=w.key;switcher.append(option);});
      const localRole=sessionStorage.getItem("examguru_rbac_test_role_v1")||"platform_admin",localInstitution=sessionStorage.getItem("examguru_active_institution_v1")||"TEST-INSTITUTION-001",previewClass=sessionStorage.getItem("examguru_preview_content_class_v1")||"10",demoWorkspace=sessionStorage.getItem("examguru_active_demo_workspace_v1")||"";const currentKey=auth.localTestMode?(demoWorkspace|| (localRole==="platform_admin"?"platform_admin":localRole==="student"?"student@"+previewClass:localRole+"@"+localInstitution)):(sessionStorage.getItem("examguru_active_workspace_v1")||(auth.role==="admin"?"platform_admin":"institution:"+String(auth.membershipId||"")));
      switcher.value=visibleWorkspaceOptions.some(w=>w.key===currentKey)?currentKey:(visibleWorkspaceOptions[0]?.key||"");
      /* Platform Admin student previews follow the published class catalogue, not a hand-maintained list. */
      if(auth.localTestMode&&auth.role==="admin"){
        const classCatalogueUrl=new URL("data/classes.json",assistantAssetBase).href;
        fetch(classCatalogueUrl,{cache:"no-store"}).then(response=>{
          if(!response.ok)throw new Error("Class catalogue could not be loaded for role preview.");
          return response.json();
        }).then(catalog=>{
          const classes=(catalog.classes||[]).filter(item=>item&&item.active!==false&&String(item.classId||"").trim())
            .sort((a,b)=>Number(a.classId)-Number(b.classId));
          const studentOptions=classes.map(item=>{
            const classId=String(item.classId);
            return {key:"student@"+classId,role:"student",institutionRole:"student",institutionId:"TEST-INSTITUTION-001",
              label:"Student · "+(item.label||("Class "+classId)),contentClassId:classId};
          });
          studentOptions.push({key:"student@CLAT",role:"student",institutionRole:"student",institutionId:"TEST-INSTITUTION-001",
            label:"Student · CLAT UG 2027",contentClassId:"CLAT"});
          const selectedKey=switcher.value,firstStudent=visibleWorkspaceOptions.findIndex(item=>item.key.startsWith("student@"));
          const before=firstStudent<0?visibleWorkspaceOptions.slice():visibleWorkspaceOptions.slice(0,firstStudent);
          const after=firstStudent<0?[]:visibleWorkspaceOptions.slice(firstStudent).filter(item=>!item.key.startsWith("student@"));
          visibleWorkspaceOptions.splice(0,visibleWorkspaceOptions.length,...dedupeWorkspaceOptions([...before,...studentOptions,...after]));
          switcher.replaceChildren();
          visibleWorkspaceOptions.forEach(item=>{const option=node("option","",item.label);option.value=item.key;switcher.append(option);});
          switcher.value=visibleWorkspaceOptions.some(item=>item.key===selectedKey)?selectedKey:(visibleWorkspaceOptions[0]?.key||"");
        }).catch(error=>console.warn("Dynamic student role previews could not be refreshed from the class catalogue.",error));
      }
      switcher.addEventListener("change",async()=>{const selected=visibleWorkspaceOptions.find(w=>w.key===switcher.value);if(!selected)return;
        if(auth.localTestMode){try{const role=selected.institutionRole||selected.key;sessionStorage.setItem("examguru_rbac_test_role_v1",role);sessionStorage.setItem("examguru_active_demo_workspace_v1",selected.key==="platform_admin"?"":selected.key);if(selected.institutionId)sessionStorage.setItem("examguru_active_institution_v1",selected.institutionId);if(selected.demoUserId)sessionStorage.setItem("examguru_demo_preview_user_id",selected.demoUserId);else sessionStorage.removeItem("examguru_demo_preview_user_id");if(selected.contentClassId)sessionStorage.setItem("examguru_preview_content_class_v1",selected.contentClassId);if(selected.studentId){sessionStorage.setItem("c10playground_static_student_v1",JSON.stringify({username:selected.username,role:"student",studentId:selected.studentId,classId:selected.classId,displayName:selected.displayName,institutionId:selected.institutionId}));}else if(selected.role==="student"){sessionStorage.setItem("c10playground_static_student_v1",JSON.stringify({username:"local.student.preview",role:"student",studentId:"local-student-preview",classId:selected.contentClassId||"10",displayName:"Local Student Preview",institutionId:selected.institutionId||"TEST-INSTITUTION-001"}));}else{try{const existing=JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null"),envs=JSON.parse(browserStorage.getItem("examguru_demo_environments_v2")||"[]"),demoIds=(Array.isArray(envs)?envs:[]).flatMap(env=>env.studentIds||[]);if(existing&&(existing.studentId==="local-student-preview"||demoIds.includes(existing.studentId)))sessionStorage.removeItem("c10playground_static_student_v1");}catch(_){}}if(selected.key==="platform_admin"){sessionStorage.removeItem("examguru_demo_preview_user_id");}}catch(_){}}
        else {try{sessionStorage.setItem("examguru_active_workspace_v1",selected.key);sessionStorage.setItem("examguru_active_role_v1",selected.institutionRole||"platform_admin");if(selected.institutionId)sessionStorage.setItem("examguru_active_institution_v1",selected.institutionId);if(selected.membershipId&&window.C10Api?.selectInstitutionContext)await window.C10Api.selectInstitutionContext({institutionId:selected.institutionId,membershipId:selected.membershipId,branchId:null});}catch(e){return;}}
        const role=auth.localTestMode?(selected.institutionRole||selected.key):selected.role==="admin"?"platform_admin":selected.institutionRole;
        if(auth.localTestMode&&selected.institutionId){try{sessionStorage.setItem("examguru_active_institution_v1",selected.institutionId);}catch(_){}}
        const hodPreview=auth.localTestMode&&selected.institutionRole==="teacher"&&(()=>{try{const d=JSON.parse(browserStorage.getItem("examguru_iam_local_v1")||"null"),u=(d?.users||[]).find(x=>String(x.username||"").toLowerCase()===String(auth.username||"").toLowerCase()),m=(u?.roles||[]).find(x=>x.role==="teacher"&&x.institutionId===selected.institutionId);const org=JSON.parse(browserStorage.getItem("examguru_institution_data_v1")||"null"),departments=org?.institutions?.[selected.institutionId]?.departments||[];return !!m&&departments.some(x=>x.status!=="inactive"&&x.hodMembershipId===m.membershipId);}catch(_){return false;}})();const target=role==="hod"||hodPreview?"./institution-operations.html":role==="platform_admin"?"./admin.html#tab-overview":role==="school_admin"||role==="principal"||role==="institution_viewer"?"./institution-operations.html":role==="teacher"?"./teacher-workspace.html":role==="parent"?"./parent.html":"./dashboard.html";location.href=target;
      });
      mobileBar._workspaceSwitcher=switcher;
    }
    const themeToggle=node("button","c10-theme-toggle",document.body.classList.contains("eg-theme-dark")?"☀":"☾");
    themeToggle.id="c10ThemeToggle";themeToggle.type="button";
    updateThemeButton(themeToggle,document.body.classList.contains("eg-theme-dark"));
    themeToggle.addEventListener("click",()=>applyTheme(document.body.classList.contains("eg-theme-dark")?"light":"dark"));
    mobileBar.append(toggle,mobileBrand,mobileCopy);if(mobileBar._workspaceSwitcher){mobileBar.appendChild(mobileBar._workspaceSwitcher);mobileBar.classList.add("has-workspace-switcher");}const approvalCount=countPendingAcademicApprovals(auth);if(approvalCount>0||auth.role==="institution"&&["school_admin","principal","hod"].includes(auth.institutionRole)){const approvalButton=node("button","c10-approval-action","🔔");approvalButton.type="button";approvalButton.id="c10ApprovalInbox";const approvalNumber=node("span","c10-approval-count",String(approvalCount));approvalNumber.hidden=approvalCount===0;approvalButton.append(approvalNumber);approvalButton.setAttribute("aria-label",approvalCount+" pending approvals");approvalButton.title=approvalCount+" pending approvals";approvalButton.addEventListener("click",()=>{location.href="./institution-leave.html#approvalPanel";});mobileBar.appendChild(approvalButton);mobileBar.classList.add("has-approval-action");window.addEventListener("udbhava-approvals-updated",()=>{const next=countPendingAcademicApprovals(auth),countNode=approvalButton.querySelector(".c10-approval-count");countNode.textContent=String(next);countNode.hidden=next===0;approvalButton.setAttribute("aria-label",next+" pending approvals");approvalButton.title=next+" pending approvals";});}mobileBar.append(themeToggle);
    if(auth.role!=="guest"){
      const isPreviewSession=auth.localTestMode&&auth.role!=="admin";
      const logout=node("button","c10-header-signout",isPreviewSession?"↩ Exit preview":"↪ Sign out");
      logout.id="c10HeaderSignout";logout.type="button";logout.setAttribute("aria-label",isPreviewSession?"Exit role preview":"Sign out of Udbhava");
      logout.addEventListener("click",async()=>{
        logout.disabled=true;
        if(auth.demoAccountSession){try{sessionStorage.removeItem("udbhava_demo_account_session_v1");sessionStorage.removeItem("c10playground_static_student_v1");sessionStorage.removeItem("examguru_active_institution_v1");sessionStorage.removeItem("examguru_active_role_v1");sessionStorage.removeItem("examguru_rbac_test_role_v1");sessionStorage.removeItem("udbhava_demo_expired_notice_v1");sessionStorage.removeItem("udbhava_gaya_demo_wizard_dismissed_v1");}catch(_){}location.replace("./index.html");return;}
        if(isPreviewSession){try{sessionStorage.setItem("examguru_rbac_test_role_v1","platform_admin");sessionStorage.removeItem("examguru_active_demo_workspace_v1");sessionStorage.removeItem("examguru_demo_preview_user_id");const student=JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null"),envs=JSON.parse(browserStorage.getItem("examguru_demo_environments_v2")||"[]"),demoIds=(Array.isArray(envs)?envs:[]).flatMap(env=>env.studentIds||[]);if(student&&(student.studentId==="local-student-preview"||demoIds.includes(student.studentId)))sessionStorage.removeItem("c10playground_static_student_v1");sessionStorage.removeItem("examguru_student_access_notice_v1");}catch(_){}location.replace("./admin.html#tab-overview");return;}
        if(auth.localTestMode&&!window.ExamGuruDemoEnvironment){let hasDemo=false;try{const environments=JSON.parse(browserStorage.getItem("examguru_demo_environments_v2")||"[]"),accounts=JSON.parse(browserStorage.getItem("examguru_m7_local_demos_v1")||"[]");hasDemo=(Array.isArray(environments)&&environments.length>0)||(Array.isArray(accounts)&&accounts.length>0);}catch(_){}if(hasDemo){location.replace("./admin.html#tab-overview");return;}}
        if(auth.localTestMode&&window.ExamGuruDemoEnvironment){try{window.ExamGuruDemoEnvironment.cleanupOnLogout();}catch(error){window.alert(error.message||"Demo data could not be fully cleared. Please retry sign-out.");return;}}
        try{if(window.C10Api&&window.C10Api.isAuthenticated())await window.C10Api.logout();}catch(_){}
        if(window.C10StudentAuth&&window.C10StudentAuth.logout)window.C10StudentAuth.logout();
        try{sessionStorage.removeItem("c10playground_static_student_v1");sessionStorage.removeItem("c10playground_api_session");sessionStorage.removeItem("examguru_mvp_admin_session_v1");}catch(_){}
        location.replace(clatExperience?"./clat-login.html":"./index.html");
      });
      mobileBar.appendChild(logout);
    }
    const scrim=node("button","c10-nav-scrim");scrim.type="button";scrim.setAttribute("aria-label","Close navigation menu");scrim.addEventListener("click",closeMenu);
    document.body.prepend(sidebar);document.body.prepend(mobileBar);document.body.prepend(scrim);document.body.classList.add("c10-shell-ready");
    if(auth.role==="student"&&subjectConfig?.configured&&!subjectConfig.subjects.length&&current.file==="dashboard.html"){const banner=node("div","c10-access-notice","Your institution has assigned a class/cohort, but it has not yet mapped a platform learning-content profile. Ask your Institution Admin to complete the mapping in Academic Structure.");banner.setAttribute("role","status");banner.style.cssText="position:relative;margin:18px auto;width:min(900px,calc(100% - 28px));padding:14px 18px;border:1px solid #d5a54a;border-radius:12px;background:#fff4d8;color:#654600;font-weight:700";document.body.appendChild(banner);}
    try{const notice=sessionStorage.getItem("examguru_student_access_notice_v1");if(notice&&current.file==="admin.html"){const banner=node("div","c10-access-notice",notice);banner.setAttribute("role","status");banner.style.cssText="position:fixed;z-index:10020;top:76px;left:50%;transform:translateX(-50%);width:min(760px,calc(100% - 28px));padding:14px 18px;border:1px solid #d5a54a;border-radius:12px;background:#fff4d8;color:#654600;box-shadow:0 10px 30px rgba(0,0,0,.14);font-weight:700";document.body.appendChild(banner);sessionStorage.removeItem("examguru_student_access_notice_v1");}}catch(_){}

    if(subjectConfig)applyConfiguredSubjectVisibility(subjectConfig);
    /* Reveal the workspace only after its role shell is mounted; page modules then hydrate as one first paint. */
    window.dispatchEvent(new CustomEvent("examguru-auth-state-ready",{detail:auth}));
    document.body.style.visibility="";
    window.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
    window.addEventListener("hashchange",()=>{if(sidebar.classList.contains("open"))closeMenu();applySectionFocus();});
  }
  function openMenu(){const sidebar=document.getElementById("c10Sidebar"),toggle=document.querySelector(".c10-menu-toggle"),scrim=document.querySelector(".c10-nav-scrim");if(!sidebar)return;sidebar.classList.add("open");if(scrim)scrim.classList.add("visible");document.body.classList.add("c10-menu-open");toggle.setAttribute("aria-expanded","true");toggle.setAttribute("aria-label","Close navigation menu");toggle.textContent="×";}
  function closeMenu(){const sidebar=document.getElementById("c10Sidebar"),toggle=document.querySelector(".c10-menu-toggle"),scrim=document.querySelector(".c10-nav-scrim");if(!sidebar)return;sidebar.classList.remove("open");if(scrim)scrim.classList.remove("visible");document.body.classList.remove("c10-menu-open");if(toggle){toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Open navigation menu");toggle.textContent="☰";}}
  window.addEventListener("c10-auth-changed",()=>{
    ["c10Sidebar",".c10-mobilebar",".c10-nav-scrim"].forEach(selector=>{
      const element=selector.startsWith(".")?document.querySelector(selector):document.getElementById(selector);
      if(element)element.remove();
    });
    document.body.classList.remove("c10-shell-ready","c10-menu-open");
    createNav();
  });
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",createNav,{once:true});else createNav();
})();
