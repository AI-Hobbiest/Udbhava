"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const branding=fs.readFileSync("css/branding.css","utf8");
const roleTheme=fs.readFileSync("css/theme-roles-v2.css","utf8");
const softSpectrum=fs.readFileSync("css/theme-soft-spectrum.css","utf8");
const udbhavaSignature=fs.readFileSync("css/udbhava-signature.css","utf8");
const campusSignature=fs.readFileSync("css/udbhava-signature-campus.css","utf8");
const aiSignature=fs.readFileSync("css/udbhava-signature-ai.css","utf8");
const studioSignature=fs.readFileSync("css/udbhava-signature-studio.css","utf8");
const adminSignature=fs.readFileSync("css/udbhava-signature-admin.css","utf8");
const dashboardSignature=fs.readFileSync("css/udbhava-signature-dashboard.css","utf8");
const canonicalSignature=fs.readFileSync("css/udbhava-signature-system.css","utf8");
const nav=fs.readFileSync("js/app-shell.js","utf8");
const studentSubjectCatalog=fs.readFileSync("js/student-subject-catalog.js","utf8");
const teacherWorkspace=fs.readFileSync("js/teacher-workspace.js","utf8");
const adminManager=fs.readFileSync("js/admin-manager.js","utf8");
const institutionPage=fs.readFileSync("institution-operations.html","utf8");
const institutionCss=fs.readFileSync("css/institution-operations.css","utf8");
const studentAuth=fs.readFileSync("js/student-auth.js","utf8");
const css=fs.readFileSync("css/app-shell.css","utf8");
const dashboard=fs.readFileSync("dashboard.html","utf8");
const homepage=fs.readFileSync("index.html","utf8");
const clatLogin=fs.readFileSync("clat-login.html","utf8");
const clatPage=fs.readFileSync("clat.html","utf8");
const clatPracticeScript=fs.readFileSync("js/clat-practice.js","utf8");
const clatDashboard=fs.readFileSync("clat-dashboard.html","utf8");
const clatDashboardModel=fs.readFileSync("js/clat-dashboard-model.js","utf8");
const clatDashboardScript=fs.readFileSync("js/clat-dashboard.js","utf8");
const practice=fs.readFileSync("practice.html","utf8");
const profile=fs.readFileSync("profile.html","utf8");
const learning=fs.readFileSync("learning.html","utf8");
const study=fs.readFileSync("study.html","utf8");
const admin=fs.readFileSync("admin.html","utf8");
const science=fs.readFileSync("science.html","utf8");
const parentPage=fs.readFileSync("parent.html","utf8");
const examPractice=fs.readFileSync("exam-practice.html","utf8");
const examPracticeScript=fs.readFileSync("js/exam-paper-self-study.js","utf8");
const parentDashboard=fs.readFileSync("js/parent-dashboard.js","utf8");
const parentAssessments=fs.readFileSync("js/parent-assessments.js","utf8");
const quizEngineSource=fs.readFileSync("js/quiz-engine.js","utf8");
const pageAccess=fs.readFileSync("js/page-access.js","utf8");
assert.ok(studioSignature.includes("#qPrompt")&&studioSignature.includes('font-family:"Aptos","Segoe UI",Inter,system-ui,-apple-system,sans-serif!important')&&studioSignature.includes("line-height:1.65!important"),"MCQ question and explanation fields use the Signature typography scale");
assert.ok(studioSignature.includes(".admin-bank-metrics,")&&studioSignature.includes(".lms-admin-metrics")&&studioSignature.includes("repeat(auto-fit,minmax(min(100%,180px),1fr))"),"MCQ and admin metric cards use a responsive shared grid instead of fixed legacy columns");
assert.ok(studioSignature.includes("body.eg-theme-dark.udbhava-studio-page .admin-bank-metric")&&studioSignature.includes("body.eg-theme-dark.udbhava-studio-page .admin-field #qPrompt"),"MCQ editor question fields and metric cards have explicit dark-theme surfaces and contrast");
assert.ok(parentPage.includes("./js/parent-dashboard.js")&&parentPage.includes("./js/student-auth.js"),"parent workspace loads family identity and dashboard code");
assert.ok(parentDashboard.includes("getLinkedChildren")&&parentDashboard.includes("studentId"),"parent dashboard reads only linked children using student-specific IDs");
assert.ok(parentPage.includes('id="childDetail"')&&parentDashboard.includes("showDetail"),"parent Level 2 provides an individual child progress view");
assert.ok(parentDashboard.includes("Subject performance")&&parentDashboard.includes("Chapter progress")&&parentDashboard.includes("Learning insights"),"parent Level 2 includes subject, chapter and insight sections");
assert.ok(!parentDashboard.includes("MCQs ·")&&!parentDashboard.includes("chapter sets"),
  "parent dashboard does not disclose question-bank size or chapter inventory");
assert.ok(parentDashboard.includes("openReport")&&parentDashboard.includes("C10ReportPrint.open")&&parentDashboard.includes("chartSvg"),"parent Level 3 uses the shared report print flow with charts");
assert.ok(parentPage.includes("./js/report-print.js")&&profile.includes("./js/report-print.js"),"Parent and student profile pages load the shared report print helper");
assert.ok(!parentDashboard.includes("noopener,noreferrer"),"parent report popup does not use a noopener feature that would null the window reference");
assert.ok(parentAssessments.includes("Question bank:")&&parentAssessments.includes("typeCounts")&&parentAssessments.includes("Diagram-based"),"Parent/Teacher paper setup exposes the complete question-bank count by question type");
assert.ok(practice.includes("<span>MCQs in practice bank</span>")&&quizEngineSource.includes('setText("questionTotal",total)'),"students retain only the MCQ practice-bank count");
assert.ok(!examPracticeScript.includes("approved pool records")&&!examPracticeScript.includes("typeSummary")&&!examPracticeScript.includes("bank.questions.length.toLocaleString()"),"student exam setup does not reveal full question-bank inventory");
assert.ok(parentPage.includes("Progress reports"),"parent workspace explains report availability");
assert.ok(pageAccess.includes('session.role==="parent"')&&pageAccess.includes('"./parent.html"'),"student-only routes redirect parent accounts to family workspace");
assert.ok(pageAccess.includes("isStudentPreview")&&pageAccess.includes('sessionStorage.getItem("examguru_rbac_test_role_v1")==="student"'),"Admin Student Preview is recognised as a scoped local preview session");
assert.ok(pageAccess.includes("if(isStudentPreview){")&&pageAccess.includes("window.C10ProfilePreviewMode=true")&&pageAccess.includes("authorises this read-only role preview"),"Platform Admin Student Preview bypasses student-account restore on every student-facing page, including Profile");
assert.ok(nav.includes('if(preview==="student"){const savedStudent=(()=>{try{return JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null")')&&nav.includes("demoUserId=sessionStorage.getItem(\"examguru_demo_preview_user_id\""),"Student Preview works without requiring a pre-existing IAM student enrolment and isolates generated demo learners");
assert.ok(admin.includes("<title>Udbhava Admin | Platform Control Centre</title>")&&admin.includes("<h1>Udbhava Administration</h1>")&&admin.includes("lms-admin-launch-grid")&&!admin.includes("Open Exam Paper Studio</a>"),"Admin login landing is a full LMS administration dashboard, not a single Exam Studio launch page");
assert.ok(pageAccess.includes('window.C10StudyViewerRole="student"')&&pageAccess.includes('if(page==="study.html"){')&&pageAccess.includes("if(isAdminSession()){")&&pageAccess.includes("window.C10ProfilePreviewMode=true"),"Student Preview is scoped to the active admin session and bypasses student login across student routes");


assert.ok(nav.includes('href:"./dashboard.html"'));
assert.ok(nav.includes('group:"MCQ Practice"')&&nav.includes('label:"All MCQs"'),"student question-bank navigation is labelled as MCQ Practice");
assert.ok(nav.includes('["CLAT UG 2027","Dashboard","Assessment Test","FAQ & Guide","My profile","Test history","Levels & rewards","Backup & restore"]'),"CLAT student navigation excludes CBSE Study Library and My Learning links");
assert.ok(nav.includes('href:"./dashboard.html#rewards"'));
assert.ok(nav.includes('auth:"guest"'),"guest navigation is separated from student navigation");
assert.ok(nav.includes('auth:"admin"'),"admin-only navigation is role gated");
assert.ok(nav.includes('auth:"institution"')&&nav.includes('identityV2()')&&nav.includes('role:"institution"'),"institution memberships resolve into a separate navigation role without conflating them with platform Admin");
assert.ok(nav.includes('institutionRole:isHod?"hod":membership.role')&&nav.includes('label:"Institution Operations"'),"institution memberships derive HOD status from active appointments while preserving institution navigation");
assert.ok(teacherWorkspace.includes("auth?.teacherMembershipId||auth?.membershipId")&&teacherWorkspace.includes("teacherMembershipId===teacherMembershipId")&&!teacherWorkspace.includes("Jayaprakashganathe@gmail.com"),"Teacher workspace uses the signed-in teacher membership rather than a hard-coded demo administrator");
assert.ok(teacherWorkspace.includes('el("table","academic-matrix")')&&teacherWorkspace.includes('"Hour / period"')&&teacherWorkspace.includes('"academic-matrix-wrap"'),"My Timetable uses the shared subject-coloured Day × Hour matrix");
assert.ok(nav.includes('auth.institutionRole==="hod"&&item.institutionRoles.includes("teacher")')&&nav.includes('label:"HOD workspace"')&&nav.includes('label:"My Space"'),"HOD members receive both their HOD workspace and their own My Space; non-HOD Teachers receive only personal workspace links");
assert.ok(nav.includes('label:"Exam Paper Studio"')&&nav.includes('href:"./admin.html#tab-exam-papers"')&&nav.includes('group:"Assessments & authoring"'),"admin navigation exposes Exam Paper Studio in a grouped submenu");
assert.ok(nav.includes('label:"CBSE question review"')&&nav.includes('href:"./admin.html#tab-cbse-review"')&&nav.includes('hash:"#tab-cbse-review"'),"Admin sidebar exposes the CBSE review section as a real tab route");
assert.ok(institutionPage.includes("./institution-departments.html")&&nav.includes('href:"./institution-departments.html"'),"Departments & HOD is routed through the Institution Operations module, not the platform Admin tabs");
for(const tab of ["overview","banks","cbse-review","classes","exam-papers","knowledge","students","leaderboard","access","operations"]){
  assert.ok(nav.includes('href:"./admin.html#tab-'+tab+'"'),"Admin sidebar route exists for "+tab);
  assert.ok(adminManager.includes('"'+tab+'"'),"Admin tab controller recognises "+tab);
}
assert.ok(nav.includes('label:"Institution Operations"')&&nav.includes('href:"./institution-operations.html"'),"Admin sidebar opens the dedicated Institution Operations page");
assert.ok(adminManager.includes('location.hash=nextHash')&&adminManager.includes('hash.match(/^#tab-([a-z0-9-]+)$/i)')&&adminManager.includes('activePanel.scrollIntoView'),"Admin section navigation supports direct links, browser history and visible section scrolling");
assert.ok(adminManager.includes('setAttribute("aria-selected",String(active))')&&adminManager.includes('setAttribute("aria-hidden",String(!active))'),"Admin tab state is exposed accessibly to assistive technology");
assert.ok(institutionPage.includes("./institution-branches.html")&&institutionPage.includes("./institution-academics.html")&&institutionPage.includes("./institution-departments.html")&&institutionPage.includes("./institution-enrolments.html"),"Institution Operations is a module hub with separate pages for setup and academic administration");
const academicOpsHub=fs.readFileSync("institution-academic-operations.html","utf8");
const timetablePage=fs.readFileSync("institution-timetable.html","utf8");
const workloadPage=fs.readFileSync("institution-workload.html","utf8");
const leavePage=fs.readFileSync("institution-leave.html","utf8");
assert.ok(institutionPage.includes("./institution-academic-operations.html")&&academicOpsHub.includes("./institution-timetable.html")&&academicOpsHub.includes("./institution-workload.html")&&academicOpsHub.includes("./institution-leave.html"),"Institution Operations links to three separate Phase 2 workspaces");
assert.ok(timetablePage.includes("Weekly timetable matrix")&&timetablePage.includes('id="matrixView"')&&timetablePage.includes('id="timetableMatrix"')&&timetablePage.includes("Institution-wide timetable structure"),"Timetable page exposes the day/period matrix and institution structure configuration");
assert.ok(!timetablePage.includes('id="academicInstitutionField"')&&!workloadPage.includes('id="academicInstitutionField"')&&!leavePage.includes('id="academicInstitutionField"')&&["js/academic-timetable.js","js/academic-workload.js","js/academic-leave.js"].every(file=>fs.readFileSync(file,"utf8").includes('sessionStorage.getItem("examguru_active_institution_v1")')),"Academic Operations derives institution context from the authenticated membership or the Institution Overview selection, without a redundant page-level selector");
assert.ok(workloadPage.includes("Faculty workload matrix")&&workloadPage.includes("Subject & laboratory hours against norms")&&workloadPage.includes('id="subjectNormMatrix"'),"Workload page provides teacher hour matrix and theory/lab norms compliance");
assert.ok(workloadPage.includes('id="subjectNormTotals"')&&workloadPage.includes("Institution-wide subject totals")&&workloadPage.includes("weekly hours"),"Workload & Norms provides institution-wide subject and lab totals in hours");
assert.ok(leavePage.includes("Configure leave categories & approval rules")&&leavePage.includes("Approval inbox")&&leavePage.includes("Substitution planner"),"Leave page supports configurable approval workflow and substitutions");
assert.ok(nav.includes('label:"Timetable & structure"')&&nav.includes('label:"Workload & norms"')&&nav.includes('label:"Leave & substitution"'),"Institution Admin receives separate timetable, workload and leave navigation entries");
assert.ok(nav.includes('current.file==="institution-academic-operations.html"')&&nav.includes('["institution-timetable.html","institution-workload.html"].includes(current.file)')&&nav.includes('current.file==="institution-leave.html"'),"Institution staff entry guard covers the Academic Operations hub, timetable/workload views and leave workflow");
assert.ok(nav.includes('institutionRoles:["principal"]')&&nav.includes('label:"Leave approvals & substitution"')&&nav.includes('institutionRoles:["hod","teacher"]'),"Principal and teaching roles receive their distinct academic operations navigation");
assert.ok(nav.includes('label:"Institution overview"')&&nav.includes('label:"Student & Staff Directory"')&&nav.includes('institutionRoles:["principal"]'),"Principal has read-only institution overview and directory navigation");
const userManagementPage=fs.readFileSync("user-management.html","utf8"),iamUserManagement=fs.readFileSync("js/iam-user-management.js","utf8");
assert.ok(userManagementPage.includes('<option value="principal">Principal</option>')&&iamUserManagement.includes('principal:"Principal"'),"Principal is an assignable institution role through Platform Admin User Management");
assert.ok(institutionCss.includes('box-sizing:border-box')&&institutionCss.includes('min-width:0')&&institutionCss.includes('@media(max-width:700px)'),"Institution Operations styles prevent input overflow and adapt to mobile widths");
assert.ok(nav.includes('auth:"parent"')&&nav.includes('href:"./parent.html"')&&nav.includes('group:"Family"'),"parent navigation is isolated to the Family submenu");
assert.ok(nav.includes('label:"Model Papers & Exam Practice"')&&nav.includes('href:"./exam-practice.html"'),"students use the shared Model Papers and Exam Practice module");
assert.ok(nav.includes('classIds:["6","10","12"]')&&nav.includes('if(item.classIds&&!item.classIds.includes(String(auth.classId||"")))return false;'),
  "Classes 6, 10 and 12 use the same class-aware Model Papers and Exam Practice entry");
assert.ok(nav.includes('href:"./parent.html#exam-paper-practice"')&&parentPage.includes('id="exam-paper-practice"'),
  "parents have a dedicated Exam Paper Practice guide destination");
assert.ok(examPracticeScript.includes("renderClass6OlympiadHub")&&examPracticeScript.includes("mathematics-sof")&&examPracticeScript.includes("english-sof"),
  "Class 6 Exam Paper Practice opens the three available SOF full-mock subject routes");

assert.ok(parentAssessments.includes("Class 6 · Exam Paper Practice")&&parentAssessments.includes("CBSE full-paper profiles are not published yet"),
  "Class 6 parent child detail explains available SOF mock routes without hiding the section");
assert.ok(nav.includes("await window.C10StudentAuth.restoreSession()"),"navigation resolves the authoritative account class before rendering class-gated links");
assert.ok(!nav.includes('classId||"10"'),"navigation never silently defaults an unknown student class to Class 10");
assert.ok(studentAuth.includes('classId:String(row.classId||"")')&&studentAuth.includes('classId:String(value.classId||"")'),"student identity preserves an explicit class and leaves missing class unknown");
assert.ok(studentAuth.includes("}catch(_){return null;}"),"failed account verification cannot reuse a stale cached student class");
assert.ok(examPracticeScript.includes("return restored&&restored.role===\"student\"?restored:null;")&&!examPracticeScript.includes("currentUser&&window.C10StudentAuth.currentUser()"),"exam page refuses to fall back to an unverified cached class identity");

assert.ok(!nav.includes("36 starter MCQs · 12 chapters"),"student navigation does not disclose Class 6 bank inventory");
const dashboardManager=fs.readFileSync("js/dashboard-manager.js","utf8");
assert.ok(studentSubjectCatalog.includes("const questionCount = bank.reduce")&&dashboardManager.includes('subject.questionCount.toLocaleString()+" MCQs available"'),"student dashboard shows the MCQ-only count for each content-verified activated subject");
assert.ok(dashboardManager.includes('window.C10StudyViewerRole==="student"')&&dashboardManager.includes("window.C10StudyViewerClassId"),"dashboard subject cards and Class 12 entry points use the class explicitly supplied by Admin Student Preview");
assert.ok(dashboard.includes("./js/dashboard-manager.js?v=20261219-preview-class-context-v1")&&dashboard.includes("./js/assigned-tests-dashboard.js?v=20261219-preview-state-v1"),"dashboard publishes the updated class-context and assigned-tests modules with fresh cache keys");
assert.ok(examPractice.includes("./js/exam-paper-self-study.js?v=20261219-exam-storage-recovery-v1"),"Exam Practice publishes the recovery-aware self-study module with a fresh cache key");
assert.ok(!dashboardManager.includes("typeCounts")&&!dashboardManager.includes("Assertion–Reason"),"student dashboard never exposes non-MCQ question-bank inventory");
assert.ok(!dashboardManager.includes('toLocaleString()+" MCQs · "+bank.length+" chapter sets"'),
  "student dashboard never displays question-bank inventory");
assert.ok(!dashboard.includes("Loading bank details…"),"student dashboard does not expose bank inventory loading text");
assert.ok(!examPracticeScript.includes("integrated.stats.appended")&&!examPracticeScript.includes("coverage.slotCount"),
  "student exam setup does not disclose appended bank size or eligible slot inventory");
const profileRegistry=JSON.parse(fs.readFileSync("data/exam-papers/profile-registry.json","utf8"));
assert.ok(profileRegistry.profiles.every(item=>!/([0-9]+ ?(?:candidates|questions)|MCQ bank integrated|paper generation|repeat protection|slot depth)/i.test(item.description||"")),
  "student-visible exam profile descriptions must not disclose bank size or internal pool-readiness metrics");
assert.ok(examPracticeScript.includes('String(item.classId)===studentClassId'),
  "exam practice profiles are filtered to the authenticated student's class");
assert.ok(nav.includes('label:"Exam Paper Studio"')&&nav.includes('href:"./admin.html#tab-exam-papers"'),"admin navigation exposes the authoring studio");
assert.ok(nav.includes('role==="parent"'),"parent sessions are recognised by the shared navigation shell");
assert.ok(nav.includes('c10playground_static_student_v1'),"navigation detects the current student session");
assert.ok(nav.includes('Sign out'),"authenticated navigation provides sign-out");
assert.ok(nav.includes('href:"./profile.html#profile"'));
assert.ok(nav.includes('href:"./profile.html#history"'));
assert.ok(nav.includes('href:"./profile.html#backup"')&&nav.includes('group:"My Account"'));
assert.ok(nav.includes('href:"./study.html"'),"student navigation exposes the Study Library");
assert.ok(nav.includes('href:"./learning.html"'),"student navigation exposes the Learning Hub");
assert.ok(['Institution content','Career development','My institution hub'].every(label=>new RegExp('label:"'+label+'"[^\\n]*institutionOnly:true').test(nav))&&nav.includes('if(item.institutionOnly&&!auth.institutionId)return false;'),"Institution-linked student links are hidden from direct student accounts without an institution membership");
assert.ok(nav.includes("subjectConfig.items.map")&&nav.includes('group:"MCQ Practice"')&&nav.includes("subject:item.id"),"student subject navigation is generated from the authenticated class content catalogue");
assert.ok(homepage.includes('id="studentLoginForm"'),"landing page is the student login screen");
assert.ok(homepage.includes("JP Ganathe"),"the general ExamGuru login retains its original attribution");
assert.ok(clatLogin.includes("AI-Enthusiast")&&!/JP Ganathe|Conceptualised by/i.test(clatLogin),"the dedicated CLAT login uses only AI-Enthusiast attribution");
assert.ok(clatLogin.includes('id="studentLoginForm"')&&clatLogin.includes("login-page.js"),"the CLAT login reuses the existing student authentication flow");
assert.ok(clatPage.includes("AI-Enthusiast")&&!/JP Ganathe|Conceptualised by/i.test(clatPage),"the CLAT practice page contains no personal attribution");
assert.ok(clatPage.includes('id="actual-papers"')&&clatPage.includes('id="model-papers"'),"CLAT actual and model paper sections have dedicated navigation anchors");
assert.ok(clatPage.includes('id="actualPapersTab"')&&clatPage.includes('id="modelPapersTab"')&&clatPage.includes('role="tablist"')&&clatPage.includes('role="tabpanel"'),"CLAT paper libraries are presented as accessible tabs at the top of the page");
assert.ok(clatPracticeScript.includes('const actual=which==="actual"')&&clatPracticeScript.includes('wireLibraryTab("actualPapersTab","actual")')&&clatPracticeScript.includes('wireLibraryTab("modelPapersTab","model")')&&clatPracticeScript.includes('$("modelPaperCount").textContent=String(availablePapers().length)')&&clatPracticeScript.includes('$("actualPaperCount").textContent=String(catalog.papers.length)'),"paper tabs switch libraries and display live paper counts");
assert.ok(clatPage.includes(".clat-pyq-open{color:#fff!important")&&clatPracticeScript.includes('paperLink.textContent="Open Question Paper (PDF)"')&&clatPracticeScript.includes('paperLink.className="clat-btn clat-pyq-open"'),"previous-year PDF action has a readable high-contrast label");
assert.ok(nav.includes('current.file==="clat-login.html"')&&nav.includes('location.replace(clatExperience?"./clat-login.html":"./index.html")'),"CLAT guests and sign-outs remain within the separate CLAT entry route");
assert.ok(nav.includes('clatExperience?"AI-Enthusiast":"Learn · Grow · Evolve"')&&nav.includes('clatExperience?"AI-Enthusiast · CLAT UG 2027"'),"desktop and mobile navigation preserve CLAT attribution and use the Udbhava brand tagline elsewhere");
assert.ok(pageAccess.includes('const clatRoute=page==="clat.html"||page==="clat-dashboard.html"')&&pageAccess.includes('const signInTarget=clatRoute?"./clat-login.html":"./index.html"'),"unauthenticated CLAT visitors are routed to the CLAT-specific login page");
assert.ok(homepage.includes('id="adminLoginForm"'),"landing page offers the temporary admin username/password form");
assert.ok(homepage.includes('login-page.js'),"landing page loads the login flow");
assert.ok(homepage.includes('Sign in as administrator'),"admin sign-in has a clear submit action");
assert.ok(dashboard.includes('id="subjects"')&&dashboard.includes('id="subjectLaunchCards"')&&dashboard.includes("student-subject-catalog.js")&&dashboardManager.includes("C10StudentSubjectCatalog")&&dashboardManager.includes("catalogue.load(classId)"),"dashboard builds subject launch cards dynamically from the activated subject catalogue");
assert.ok(nav.includes("aria-expanded")&&nav.includes("c10-nav-group-trigger")&&nav.includes("c10-nav-submenu"),"sidebar groups use accessible expandable submenu controls");
assert.ok(nav.includes('event.key==="Escape"'));
assert.ok(nav.includes('const file=last.includes(".")?last:"index.html"'),"GitHub Pages project root resolves as index");
assert.ok(css.includes("@media(max-width:700px)")&&css.includes("@media(min-width:701px)")&&css.includes(".c10-sidebar{inset:0 auto 0 0;width:var(--c10-sidebar-width);transform:none!important}")&&css.includes(".c10-menu-toggle{display:none!important}"),"desktop and iPad keep a fixed visible sidebar; only narrow phone widths use the slide-in drawer");
const deployWorkflow=fs.readFileSync(".github/workflows/pages.yml","utf8");
assert.ok(deployWorkflow.includes("cp clat-login.html _site/clat-login.html"),"Pages packaging includes the dedicated CLAT login page");
assert.ok(deployWorkflow.includes("cp css/theme-roles-v2.css _site/css/theme-roles-v2.css"),"Pages packaging includes the role stylesheet");
assert.ok(deployWorkflow.includes("'css/theme-roles-v2.css'"),"deployed asset validation includes the role stylesheet");
assert.ok(deployWorkflow.includes("app-shell.css?v=20261210-persistent-sidebar-v1")&&deployWorkflow.includes("theme-soft-spectrum.css?v=20261210-persistent-sidebar-v1")&&deployWorkflow.includes("udbhava-signature-system.css?v=20261220-sidebar-active-contrast-v1"),"Pages deployment refreshes all shared shell CSS cache keys for the persistent-sidebar release");
assert.ok(softSpectrum.includes("@media(max-width:700px)")&&softSpectrum.includes("padding-left:0!important"),"the themed shell switches to a slide-in sidebar only at narrow phone widths");
assert.ok(roleTheme.includes("body.c10-theme-quest"),"student-facing pages have a dedicated Quest theme");
assert.ok(roleTheme.includes("body.c10-theme-admin"),"Admin Workspace has a dedicated Lavender theme");
assert.ok(roleTheme.includes("#f0a82e"),"Quest quiz primary action uses the yellow-orange accent");
assert.ok(roleTheme.includes("#e4f4e7")&&roleTheme.includes("#eee9ff")&&roleTheme.includes("#fff0c8"),"Quest palette includes green, lavender and yellow");
assert.ok(!nav.includes('themeLink.href="./css/theme-soft-spectrum.css?v=udbhava-modules-v1"')&&nav.includes('signatureLink.href="./css/udbhava-signature.css?v=20261206-signature-polish-v1"')&&nav.includes('campusThemeLink.href="./css/udbhava-signature-campus.css?v=20261206-signature-polish-v1"')&&nav.includes('udbhava-signature-system.css?v=20261220-sidebar-active-contrast-v1')&&nav.indexOf("document.head.appendChild(signatureLink)")<nav.indexOf("document.head.appendChild(campusThemeLink)")&&nav.includes('if(signatureSystem)document.head.appendChild(signatureSystem)')&&nav.includes('themeColor.setAttribute("content",dark?"#202237":"#F7F5ED")'),"shared app shell retires the old lavender injection and leaves the canonical forest-green system last, including after AI styling");
assert.ok(nav.includes('ensureSignatureSystemStyle()')&&nav.includes('document.querySelectorAll(\'link[rel="stylesheet"]\')')&&nav.indexOf('document.body.classList.add("c10-shell-ready")')<nav.indexOf("const current=getLocation(),auth=await authState();"),"shell retires legacy role theme links and reserves layout before asynchronous authentication/config reads");
assert.ok(nav.includes('const actionContrastStyleId="udbhavaActionContrastTheme"')&&nav.includes('udbhava-action-contrast.css?v=20261220-sidebar-active-contrast-v1')&&nav.includes("actionContrastObserver.observe(document.head,{childList:true})")&&nav.includes("if(styles[styles.length-1]!==link)document.head.appendChild(link)"),
  "the shared action contrast stylesheet is kept as the final runtime stylesheet even when route or assistant themes are injected later");
assert.ok(canonicalSignature.includes(":not(.pyq-link)")&&canonicalSignature.includes(":not(:is(.pyq-actions,.pyq-file-actions,.pyq-model-actions,.study-actions,.learning-actions,.chapter-picker-actions,.admin-actions,.io-actions) a)"),
  "the default text-link colour rule excludes CTA link classes and button-action groups so they retain their explicit action palette");
assert.ok(softSpectrum.includes(".c10-sidebar{\n  box-sizing:border-box!important;\n  width:var(--c10-sidebar-width)!important;")&&softSpectrum.includes(".c10-mobilebar{\n  box-sizing:border-box!important;\n  left:var(--c10-sidebar-width)!important;"),"desktop sidebar and top bar share a border-box column boundary without overlap");
assert.ok(softSpectrum.includes("width:min(290px,86vw)!important")&&softSpectrum.includes("width:100%!important"),"compact viewport drawer and top bar remain within the viewport");
assert.ok(nav.includes('const themeStorageKey="examguru_theme_preference_v1"')&&nav.includes('browserStorage.setItem(themeStorageKey,dark?"dark":"light")')&&nav.includes('id="c10ThemeToggle"')&&nav.includes('button.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme")')&&nav.includes('themeColor.setAttribute("content",dark?"#202237":"#F7F5ED")'),"theme control persists the user's choice with accessible labels and the new system browser theme colours");
assert.ok(canonicalSignature.includes("--ud-primary:#3C416F")&&canonicalSignature.includes("--ud-page:#F7F5ED")&&canonicalSignature.includes("--ud-sage:#7B927C")&&!canonicalSignature.includes("--ud-primary:#24685D"),"canonical Udbhava system uses forest green and warm neutral surfaces instead of lavender/indigo");
assert.ok(softSpectrum.includes("--ss-page:#FFFFFF")&&softSpectrum.includes("background:#FFFFFF!important"),"Soft Spectrum default canvas is white");
assert.ok(softSpectrum.includes("body.c10-shell-ready .c10-mobilebar{\n  display:flex!important;"),"persistent top bar remains visible on desktop as well as compact layouts");
assert.ok(softSpectrum.includes("scrollbar-width:none!important")&&softSpectrum.includes("::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}")&&softSpectrum.includes("overflow-y:auto!important"),"sidebar scrollbar is visually hidden without disabling scrolling");
assert.ok(softSpectrum.includes("Evening Spectrum — optional dark appearance")&&softSpectrum.includes("body.eg-theme-dark")&&softSpectrum.includes("--ss-page:#263442")&&softSpectrum.includes("--ss-surface:#2F3E4D"),"optional dark theme uses soft blue-grey surfaces rather than black");
assert.ok(softSpectrum.includes("Evening Spectrum completion pass")&&softSpectrum.includes("--bg:var(--ss-page)")&&softSpectrum.includes(".chapter-picker-panel")&&softSpectrum.includes(".learning-header"),"dark theme completes the page-level controls and learning surfaces");
assert.ok(softSpectrum.includes(".admin-bank-selection")&&softSpectrum.includes(".class6-exam-hub-card")&&softSpectrum.includes(".clat-palette button.current"),"dark theme includes admin, exam practice and CLAT inner states");
assert.ok(softSpectrum.includes(".exam-question")&&softSpectrum.includes(".test-option:has(input:checked)")&&softSpectrum.includes(".clat-review-item"),"dark theme includes dynamically rendered assessment questions and CLAT review states");
assert.ok(softSpectrum.includes("input[type=\"checkbox\"]")&&softSpectrum.includes("table td")&&softSpectrum.includes("select option"),"dark theme styles native controls and table contents");
assert.ok(softSpectrum.includes("Focused page-level fixes")&&softSpectrum.includes("c10-theme-quest > header")&&softSpectrum.includes(".topstats .stat strong"),"dark theme styles the inner page header and practice bank metric cards");
assert.ok(study.includes('class="study-summary eg-metric-grid"')&&study.includes('class="study-stat eg-metric-card')&&practice.includes('class="topstats eg-metric-grid"')&&practice.includes('class="stat eg-metric-card')&&dashboard.includes('class="dash-stat-grid eg-metric-grid"')&&dashboard.includes('class="dash-stat eg-metric-card'),"Study Library, practice and dashboard use the same reusable metric grid and card components");
assert.ok(!dashboard.includes('class="dash-stat-grid eg-metric-grid eg-surface"')&&!dashboard.includes('class="dash-stat-icon eg-surface"'),"layout grids and decorative icons must not be styled as surface cards");
assert.ok(softSpectrum.includes("body.c10-shell-ready .eg-metric-card")&&softSpectrum.includes("body.eg-theme-dark.c10-shell-ready .eg-metric-card")&&softSpectrum.includes("background:linear-gradient(145deg,#354657 0%,#2F3E4D 100%)"),"shared metric component uses Soft Spectrum light tokens and slate Evening Spectrum surfaces");
assert.ok(softSpectrum.includes(".c10-mobilebar .c10-header-signout{\n  position:static!important")&&softSpectrum.includes(".c10-mobilebar .c10-theme-toggle"),"mobile app bar keeps theme and sign-out controls in separate flex slots");
assert.ok(softSpectrum.includes("html.eg-theme-dark{\n  min-height:100%!important;background:#263442!important")&&softSpectrum.includes("body.eg-theme-dark.c10-shell-ready{\n  box-sizing:border-box!important;min-height:100vh!important"),"dark document root and body share the slate canvas without light gutters");
assert.ok(softSpectrum.includes(".xp-block #levelTitle")&&softSpectrum.includes(".achievement.earned")&&softSpectrum.includes(".achievement.locked"),"dark theme styles dashboard level, XP and achieved/locked rewards");
assert.ok(profile.includes("<header>")&&profile.includes("My profile &amp; test history"),"profile page includes the content header covered by the dark theme");
assert.ok(practice.includes('id="chapterTotal"')&&practice.includes('id="questionTotal"'),"practice page exposes chapter/topic and question-bank metrics covered by the dark theme");
assert.ok(dashboard.includes("class=\"level-orb\"")&&dashboard.includes('id="badgeGrid"')&&softSpectrum.includes(".achievement.earned")&&softSpectrum.includes(".achievement.locked"),"dashboard exposes the level badge and runtime achievement mount point covered by earned/locked dark styles");
assert.ok(softSpectrum.includes("--ss-blue:#2F78B7")&&softSpectrum.includes("--ss-lavender:#F1ECFC")&&softSpectrum.includes("--ss-coral-soft:#FFF0ED")&&softSpectrum.includes("--ss-mint:#E8F6EF"),"Soft Spectrum defines the approved light pastel palette");
assert.ok(softSpectrum.includes("body.c10-shell-ready .c10-sidebar")&&softSpectrum.includes("body.c10-theme-admin .admin-hero")&&softSpectrum.includes("body.c10-theme-quest :is(.clat-hero,.clat-dash-hero)"),"Soft Spectrum covers shared navigation and role-specific parent/admin/CLAT surfaces");
assert.ok(softSpectrum.includes(".opt.selected:not(.correct):not(.wrong)")&&softSpectrum.includes(".opt.correct")&&softSpectrum.includes(".opt.wrong"),"Soft Spectrum retains distinct selected, correct and incorrect quiz answer states");
assert.ok(deployWorkflow.includes("cp css/theme-soft-spectrum.css _site/css/theme-soft-spectrum.css")&&deployWorkflow.includes("'css/theme-soft-spectrum.css'"),"Pages deployment copies and verifies the Soft Spectrum stylesheet");
assert.ok(deployWorkflow.includes("cp css/udbhava-signature.css _site/css/udbhava-signature.css")&&deployWorkflow.includes("'css/udbhava-signature.css'"),"Pages deployment copies and verifies the Udbhava Signature stylesheet");
assert.ok(deployWorkflow.includes("cp css/udbhava-signature-dashboard.css _site/css/udbhava-signature-dashboard.css")&&deployWorkflow.includes("'css/udbhava-signature-dashboard.css'"),"Pages deployment packages and verifies the dedicated learner dashboard Signature stylesheet");
assert.ok(deployWorkflow.includes("cp css/udbhava-signature-campus.css _site/css/udbhava-signature-campus.css")&&deployWorkflow.includes("'css/udbhava-signature-campus.css'")&&deployWorkflow.includes("cp css/udbhava-signature-ai.css _site/css/udbhava-signature-ai.css")&&deployWorkflow.includes("'css/udbhava-signature-ai.css'"),"Pages deployment packages and verifies both Phase 3 Campus and Phase 4 AI presentation layers");
assert.ok(deployWorkflow.includes("app-shell.js?v=20261220-sidebar-active-contrast-v1"),"Pages build refreshes the shared-shell cache on every published route");
assert.ok(deployWorkflow.includes("cp css/udbhava-signature-studio.css _site/css/udbhava-signature-studio.css")&&deployWorkflow.includes("'css/udbhava-signature-studio.css'")&&deployWorkflow.includes("cp css/udbhava-signature-admin.css _site/css/udbhava-signature-admin.css")&&deployWorkflow.includes("'css/udbhava-signature-admin.css'"),"Pages deployment packages and verifies Phase 5 Studio and Phase 6 Admin stylesheets");
for(const [name,html,theme] of [["homepage",homepage,"c10-theme-quest"],["practice",practice,"c10-theme-quest"],["profile",profile,"c10-theme-quest"],["dashboard",dashboard,"c10-theme-quest"],["learning",learning,"c10-theme-quest"],["study",study,"c10-theme-quest"],["admin",admin,"c10-theme-admin"]]){
 if(name==="admin"){
  assert.ok(!html.includes("theme-roles-v2.css"),"Admin does not load the retired lavender role theme");
 }else{
  assert.ok(/\.\/css\/theme-roles-v2\.css\?v=quest\d+/.test(html),name+" loads a versioned role-specific compatibility theme");
 }
 assert.ok(html.includes('class="'+theme)||html.includes('class="eg-quiz-page '+theme),name+" is assigned the correct theme");
}
assert.ok(css.includes(".c10-sidebar a.c10-nav-link:visited"),"sidebar link color overrides the global anchor theme");
assert.ok(css.includes(".c10-sidebar a.c10-nav-link.active:visited"),"active link retains a dedicated state in the shared sidebar");
assert.ok(css.includes(".c10-sidebar.open"));
assert.ok(css.includes("Persistent ExamGuru top bar")&&css.includes("position:fixed;inset:0 0 auto var(--c10-sidebar-width)")&&css.includes(".c10-mobilebar{left:0"),"branded top bar remains fixed across desktop, tablet and mobile");
assert.ok(css.includes("body:not(.c10-shell-ready){visibility:hidden}")&&nav.indexOf("document.body.prepend(sidebar)")<nav.indexOf('window.dispatchEvent(new CustomEvent("examguru-auth-state-ready"')&&nav.indexOf('window.dispatchEvent(new CustomEvent("examguru-auth-state-ready"')<nav.indexOf('document.body.style.visibility=""'),"the first page reveal waits until navigation shell and page workspace hydration are ready");
assert.ok(nav.includes("c10-topbar-brand")&&nav.includes("c10HeaderSignout")&&nav.includes("mobileBar.appendChild(logout)"),"persistent top bar includes branding and role-aware sign-out");
assert.ok(nav.includes('logo.src="./assets/examguru-saraswati.svg"')&&nav.includes('mobileLogo.src="./assets/examguru-saraswati.svg"')&&canonicalSignature.includes(".c10-mobilebar.has-workspace-switcher"),"approved Saraswathi artwork is restored and the header has separate responsive layouts with and without a workspace selector");
assert.ok(canonicalSignature.includes("@media(max-width:700px)")&&canonicalSignature.includes("width:28px!important")&&canonicalSignature.includes("display:inline-flex!important"),"original wisdom emblem stays visible on standard phone widths");
assert.ok(canonicalSignature.includes("@media(max-width:360px)")&&canonicalSignature.includes(".c10-topbar-brand{display:none!important}"),"only very narrow phone widths collapse the logo to preserve control alignment");

assert.ok(css.includes(".c10-nav-scrim.visible"));
assert.ok(css.includes("prefers-reduced-motion"));
assert.ok(udbhavaSignature.includes("--ud-indigo:#3C416F")&&udbhavaSignature.includes("--ud-sage:#7B927C")&&udbhavaSignature.includes("body.eg-theme-dark")&&udbhavaSignature.includes("@media(max-width:760px)"),"Udbhava Signature defines the light/dark palettes and responsive layouts");
assert.ok(udbhavaSignature.includes(".dash-wrap")&&udbhavaSignature.includes(".eg-quiz-page .quiz")&&udbhavaSignature.includes(".study-wrap")&&udbhavaSignature.includes(".parent-page")&&udbhavaSignature.includes(".profile-wrap"),"Udbhava Signature covers Learn dashboard, practice, Study Library, Parent and Profile screens");
assert.ok(campusSignature.includes(".io-wrap")&&campusSignature.includes(".io-dash-metric")&&campusSignature.includes("body.eg-theme-dark.c10-shell-ready")&&campusSignature.includes("@media(max-width:700px)"),"Phase 3 styles Campus operations, academic administration, teacher views and responsive dark/light dashboards");
assert.ok(aiSignature.includes(".eg-ka-launcher")&&aiSignature.includes(".eg-ka-panel")&&aiSignature.includes("body.eg-theme-dark.c10-shell-ready .eg-ka-panel")&&aiSignature.includes("env(safe-area-inset-bottom)"),"Phase 4 styles the contextual Udbhava AI assistant for light/dark and mobile safe areas");
assert.ok(studioSignature.includes('.admin-panel[id^="tab-"]')&&studioSignature.includes(".cbse-review-source")&&studioSignature.includes("body.eg-theme-dark.udbhava-studio-page")&&studioSignature.includes("@media(max-width:760px)"),"Phase 5 styles Studio tabs, authoring controls, dark mode and responsive layouts");
assert.ok(adminSignature.includes(".admin-hero")&&adminSignature.includes(".lms-admin-launch-card")&&adminSignature.includes("body.eg-theme-dark.udbhava-admin-page")&&adminSignature.includes("@media(max-width:700px)"),"Phase 6 styles platform governance and Admin pages for dark mode and mobile layouts");
assert.ok(dashboardSignature.includes(".dash-hero")&&dashboardSignature.includes(".dash-links .btn.secondary")&&dashboardSignature.includes("env(safe-area-inset-bottom)")&&dashboardSignature.includes(".eg-ka-launcher::before"),"Learner dashboard Signature styles XP cards, readable secondary actions and a compact mobile AI launcher");
assert.ok(nav.includes('const studioSignatureRoutes=["admin.html","competitive-exams-admin.html"]')&&nav.includes('const adminSignatureRoutes=["admin.html","user-management.html","platform-entitlements.html","platform-demo-management.html"]'),"Studio and Admin themes are restricted to their intended routes");
assert.ok(nav.includes('const learnerDashboardRoutes=["dashboard.html"]')&&nav.includes('udbhava-signature-dashboard.css?v=20261206-dashboard-signature-v1'),"Learner dashboard loads its dedicated Signature layer only on the dashboard route");
assert.ok(!dashboard.includes('class="dash-panel-head eg-surface"'),"Dashboard panel headings must not render as nested bordered surfaces");
for(const [name,html] of [["homepage",homepage],["dashboard",dashboard],["practice",practice],["study",study],["learning",learning],["parent",parentPage],["profile",profile],["exam practice",examPractice]]){
 assert.ok(html.includes("app-shell.js?v=20261215-shared-assessment-refactor-v1"),name+" loads the refreshed shared shell");
 assert.ok(html.includes('content="#F8F6EF"'),name+" uses the Udbhava light browser theme colour");
}
assert.ok(homepage.includes("<title>Sign in | Udbhava</title>")&&dashboard.includes("Udbhava")&&practice.includes("Udbhava"),"Phase 1 and 2 entry screens retain Udbhava product naming");
for(const [name,html] of [["homepage",homepage],["practice",practice],["profile",profile],["learning",learning],["study",study]]) {
 assert.ok(html.includes("./css/app-shell.css"),name+" links shared navigation styles");
 assert.ok(html.includes("./js/app-shell.js"),name+" loads shared navigation behavior");
}
assert.ok(science.includes("practice.html?subject=science"),"Science compatibility page routes to the shared practice engine");
assert.ok(science.includes("window.location.replace"),"Science redirects promptly instead of loading the retired standalone module");
assert.ok(dashboard.includes("./css/app-shell.css"));
assert.ok(dashboard.includes("./js/app-shell.js"));
assert.ok(dashboard.includes("level-orb")&&dashboard.includes("transform:none"),"dashboard level badge square uses a centred, unrotated layout");
assert.ok(dashboard.includes("./js/page-access.js"),"dashboard loads the sign-in guard");
assert.ok(dashboard.includes("./js/student-auth.js"),"dashboard can validate the published student account");
for(const section of ["dashboard","rewards"])assert.ok(dashboard.includes('id="'+section+'"'));
for(const field of ["profile","history","backup"])assert.ok(profile.includes('id="'+field+'"'));
assert.ok(learning.includes('id="mistakes"')&&learning.includes('id="bookmarkList"')&&learning.includes('id="topicMasteryList"'),"Learning Hub exposes the Mistake Book, bookmarks and topic mastery");
assert.ok(learning.includes("./js/learning-model.js")&&learning.includes("./js/learning-center.js"),"Learning Hub loads its data model and rendering controller");
assert.ok(study.includes('id="studyResourceList"')&&study.includes("./js/study-model.js")&&study.includes("./js/study-library.js"),"Study Library displays published learning resources");
assert.ok(dashboard.includes('href="./study.html"'),"dashboard links to the Study Library");
assert.ok(nav.includes('label:"Study Library",group:"Learning Hub"')&&nav.includes('label:"My Learning",group:"Learning Hub"'),"Study Library and My Learning are grouped under the unified Learning Hub navigation");
const loginScript=fs.readFileSync("js/login-page.js","utf8");
const accessScript=fs.readFileSync("js/page-access.js","utf8");
assert.ok(loginScript.includes("C10StudentAuth.login"),"login form authenticates student accounts");
assert.ok(loginScript.includes("ADMIN_PASSWORD_SHA256") && loginScript.includes("crypto.subtle.digest"),"temporary admin login checks the configured password hash");
assert.ok(accessScript.includes("signInTarget")&&accessScript.includes("clat-login.html")&&accessScript.includes("./index.html"),"unsigned routes use the correct sign-in page");

assert.equal((nav.match(/label:"Assessment Test"/g)||[]).length,1,"student navigation defines the Assessment Test submenu only once");
assert.ok(nav.includes('clatHref:"./clat.html#library"')&&nav.includes('clatPage:"clat.html"'),"the single Assessment Test entry routes CLAT students to their model-paper library");
assert.ok(nav.includes('label:"CLAT UG 2027",group:"Entrance Exams"')&&nav.includes('clatHref:"./clat.html#library"')&&nav.includes('classIds:["CLAT"]'),"CLAT UG 2027 remains in its original Entrance Exams submenu and opens the paper library");
assert.ok(!nav.includes('label:"Actual Papers",group:"CLAT EXAM"')&&!nav.includes('label:"Model Papers",group:"CLAT EXAM"'),"Actual and Model Papers are no longer separate sidebar entries");
assert.ok(nav.includes('disabled:true,status:"Coming soon",classIds:["10"]'),"Class 10 entrance-exam items are disabled placeholders without sample-paper links");
for(const exam of ["JEE Main & Advanced","NEET UG","CUET UG","NDA (10+2)","IPMAT"])assert.ok(nav.includes('label:"'+exam+'"'),"Class 10 Entrance Exams includes "+exam);
assert.ok(nav.includes('isClatStudent&&!["CLAT UG 2027","Dashboard","Assessment Test","FAQ & Guide","My profile","Test history","Levels & rewards","Backup & restore"].includes(item.label)'),"CLAT students receive the original CLAT submenu plus Assessment, Study Pack and Learning Hub navigation");
assert.ok(nav.includes("applyClatAttribution")&&nav.includes("AI-Enthusiast"),"shared learning pages replace the personal attribution for CLAT students");
assert.ok(css.includes(".c10-nav-link.is-disabled")&&css.includes(".c10-nav-link-status"),"Coming soon entrance-exam entries are visibly non-interactive");
assert.ok(nav.includes('clatHref:"./clat-dashboard.html"')&&nav.includes('clatPage:"clat-dashboard.html"'),"CLAT students have a dedicated dashboard destination");
assert.ok(nav.includes('["CLAT UG 2027","Dashboard","Assessment Test","FAQ & Guide","My profile","Test history","Levels & rewards","Backup & restore"]'),"CLAT navigation exposes CLAT UG 2027, dashboard, assessment, study pack and learning hub");
assert.ok(loginScript.includes("./clat-dashboard.html"),"CLAT sign-in and restored sessions land on the CLAT dashboard");
assert.ok(loginScript.includes('String(result.account&&result.account.classId||"").toUpperCase()==="CLAT"?"./clat-dashboard.html":"./dashboard.html"'),"newly authenticated CLAT students land on the CLAT dashboard");
assert.ok(accessScript.includes('page==="clat-dashboard.html"')&&accessScript.includes('toUpperCase()!=="CLAT"'),"CLAT dashboard route is restricted to verified CLAT students");
assert.ok(clatDashboard.includes('name="author" content="AI-Enthusiast"')&&!/JP Ganathe|Conceptualised by/i.test(clatDashboard),"CLAT dashboard uses abstracted AI-Enthusiast branding");
for(const field of ["totalXp","levelValue","papersCompleted","streakValue","bestAccuracy","scoreTrend","sectionStrength","recentAttemptList","badgeList"])assert.ok(clatDashboard.includes('id="'+field+'"'),"CLAT dashboard includes "+field);
assert.ok(clatDashboard.includes("./js/clat-dashboard-model.js")&&clatDashboard.includes("./js/clat-dashboard.js"),"CLAT dashboard loads its progress model and renderer");
assert.ok(clatDashboardModel.includes("function xpFor")&&clatDashboardModel.includes("function levelFor")&&clatDashboardModel.includes("sectionStats"),"CLAT XP, levels and section performance are derived from submitted CLAT attempts");
new Function(nav);new Function(loginScript);new Function(accessScript);new Function(clatDashboardModel);new Function(clatDashboardScript);
console.log("Navigation/login tests passed: responsive sidebar, role-aware links, login form, temporary admin login, dashboard guard, subject launch cards, Science redirect, keyboard closing and profile anchors.");

assert.ok(examPractice.includes("./js/exam-paper-generator.js")&&examPractice.includes("./js/exam-paper-self-study.js"),"self-study exam page loads generator and attempt controller");
assert.ok(examPracticeScript.includes("startTimer")&&examPracticeScript.includes("submit")&&examPracticeScript.includes("eg_exam_last_result_v1"),"self-study exam supports timed attempts, submission and local result storage");

const pyqPage=fs.readFileSync("pyq-library.html","utf8");
const pyqScript=fs.readFileSync("js/pyq-library.js","utf8");
const pyqData=JSON.parse(fs.readFileSync("data/cbse-class10-pyq.json","utf8"));
assert.ok(nav.includes('label:"CBSE Previous Year Papers"')&&nav.includes('href:"./pyq-library.html"')&&nav.includes('classIds:["10","12"]')&&!nav.includes('label:"Class 12 PYQs, Sample & Model Papers"'),"Classes 10 and 12 share one CBSE Previous Year Papers library entry");
assert.ok(pyqPage.includes('id="pyqSubject"')&&pyqPage.includes('id="pyqYear"')&&pyqPage.includes('id="pyqExam"')&&pyqPage.includes('id="pyqList"'),"Class 10 PYQ library exposes subject/year/exam filters and paper cards");
assert.ok(pyqPage.includes("./js/pyq-library.js")&&pyqPage.includes("./js/page-access.js"),"PYQ library loads its catalogue and student route guard");
assert.equal(pyqData.schemaVersion,2,"PYQ catalogue uses the verified record schema");
assert.deepEqual(pyqData.subjects.map(item=>item.id),["science","mathematics-standard","mathematics-basic","social-science","english","hindi-a","hindi-b"],"PYQ catalogue contains only ExamGuru-supported Class 10 subjects");
assert.equal(pyqData.records.length,42,"PYQ catalogue includes five years of Main Board papers plus seven 2026 Second Board records");
assert.equal(pyqData.records.filter(item=>item.year==="2026"&&item.examType==="Second Board").length,7,"all seven supported subjects include the 2026 Second Board papers");
assert.ok(pyqData.records.some(item=>item.year==="2022"&&item.examType==="Term II"),"2022 papers are explicitly labelled Term II");
assert.ok(pyqData.records.every(item=>item.paperUrl.startsWith("https://www.cbse.gov.in/")&&item.paperUrl.endsWith(".zip")),"Every paper link points to a CBSE-hosted ZIP package");
assert.ok(pyqData.records.every(item=>!item.markingSchemeUrl||(item.markingSchemeUrl.startsWith("https://www.cbse.gov.in/")&&item.markingSchemeUrl.endsWith(".zip"))),"Every marking-scheme link points to a CBSE-hosted ZIP package");
assert.ok(pyqData.records.every(item=>item.subjectName&&item.subjectCode&&item.examType),"Every record identifies subject, code and examination type");
assert.ok(pyqData.archives.questionPapers.includes("cbse.gov.in")&&pyqData.archives.markingSchemes.includes("cbse.gov.in"),"PYQ and marking-scheme source notes link to the official CBSE archives");
assert.ok(pyqPage.includes("Original PDFs and ZIP packages are linked directly from CBSE")&&pyqPage.includes("does not publish extracted copies"),"The shared portal explains official CBSE ZIP handling without publishing extracted copies");
assert.ok(pyqScript.includes("Question paper package (CBSE ZIP)")&&pyqScript.includes("Official marking scheme (CBSE ZIP)")&&!pyqScript.includes("safeLocalPdf")&&!pyqScript.includes("cbse-papers/files/")&&pyqScript.includes("pyq-catalogue-registry.json")&&pyqScript.includes("entry.catalogueUrl"),"one shared PYQ renderer uses published official package links and class-selected catalogues");
assert.ok(pyqScript.includes("safeOfficialUrl")&&pyqScript.includes("noopener noreferrer")&&pyqScript.includes("Official CBSE package links are not available"),"PYQ links are restricted to validated official CBSE URLs and fail closed when unavailable");
assert.ok(accessScript.includes('page==="pyq-library.html"')&&accessScript.includes('cbsePyqRoute&&!["10","12"].includes(String(session.classId||""))'),"Shared CBSE PYQ library route is restricted to Class 10 and Class 12 students");
new Function(pyqScript);

const iamStore=fs.readFileSync("js/iam-local-store.js","utf8");
const iamManager=fs.readFileSync("js/iam-user-management.js","utf8");
const iamPage=fs.readFileSync("user-management.html","utf8");
const institutionModule=fs.readFileSync("js/institution-module.js","utf8");
const institutionData=fs.readFileSync("js/institution-data-store.js","utf8");
const branchesPage=fs.readFileSync("institution-branches.html","utf8");
const academicsPage=fs.readFileSync("institution-academics.html","utf8");
const departmentsPage=fs.readFileSync("institution-departments.html","utf8");
const assignmentsPage=fs.readFileSync("institution-assignments.html","utf8");
const enrolmentsPage=fs.readFileSync("institution-enrolments.html","utf8");
assert.ok(nav.includes('label:"User Management"')&&nav.includes('href:"./user-management.html"'),"Platform and Institution Admin navigation exposes the IAM module");
assert.ok(nav.includes("c10RoleSwitcher")&&nav.includes("examguru_rbac_test_role_v1")&&nav.includes("examguru_active_workspace_v1"),"Multi-role users can switch workspaces from the persistent shared top bar");
assert.ok(nav.includes('current.file==="user-management.html"'),"User Management route is guarded to Platform Admin and Institution Admin");
assert.ok(admin.includes("Release &amp; maintenance")&&!admin.includes("Institution operations (M4)</strong>"),"Release operations are separated from Institution Operations and Exam Paper Studio");
assert.ok(iamStore.includes("examguru_iam_local_v1")&&iamStore.includes("localStorage")&&iamStore.includes("createUser")&&iamStore.includes("assignRole"),"Local IAM directory persists user identities and role assignments in the browser");
assert.ok(iamStore.includes("ensurePlatformAdminIdentity")&&iamStore.includes("platformAdminUsername:ADMIN"),"legacy local IAM snapshots restore the configured Platform Admin identity for demo-role assignment");
assert.ok(iamManager.includes("iam.createUser")&&iamManager.includes("iam.assignRole")&&iamManager.includes("iam.setStatus")&&iamManager.includes("iamInitialRole")&&iamManager.includes("iamImportBulk")&&iamManager.includes("XLSX.read")&&iamManager.includes("parseCsv"),"IAM UI supports institution-linked accounts, class validation and CSV/XLSX bulk onboarding");
assert.ok(iamPage.includes("./js/iam-local-store.js")&&iamPage.includes("./js/iam-user-management.js")&&iamPage.includes('value="platform_admin"'),"User Management page loads local IAM and exposes both platform and institution roles");
assert.ok(branchesPage.includes('id="branchName"')&&academicsPage.includes('id="gradeName"')&&academicsPage.includes('id="subjectName"')&&academicsPage.includes('id="classType"'),"Institution setup modules manage institution-owned branches, grades, subjects and cohorts");
assert.ok(departmentsPage.includes('id="appointHod"')&&assignmentsPage.includes('id="assignTeacher"')&&!enrolmentsPage.includes('id="enrolStudent"')&&enrolmentsPage.includes('id="enrolStaff"')&&enrolmentsPage.includes('id="linkGuardian"'),"Departments/HOD, teaching assignments and staff/family administration each have their own module; student admission is handled in User Management");
assert.ok(institutionModule.includes("db.createGrade")&&institutionModule.includes("db.createSubject")&&institutionModule.includes("db.createClass")&&institutionModule.includes("db.appointHod"),"Institution modules create academic structures and HOD assignments through tenant-owned records");
assert.ok(institutionData.includes("examguru_institution_data_v1")&&institutionData.includes("institutions[id]")&&!institutionData.includes("data/classes.json"),"Institution academic structures are stored per institution and do not inherit the platform class catalogue");
assert.ok(iamStore.includes("membershipId:memberId")&&iamStore.includes("memberId(u.userId,r.role,r.institutionId)")&&iamStore.includes("Math.random")&&iamStore.includes("Student account not created")&&iamStore.includes("existing institution"),"Local IAM enforces institution membership and class/cohort requirements for new accounts");
assert.ok(institutionCss.includes("body.eg-theme-dark .io-hero")&&css.includes(".c10-role-switcher"),"Institution workspace and global role switcher follow shared day/night themes");
new Function(iamStore);
new Function(iamManager);
new Function(institutionModule);
new Function(institutionData);

assert.ok(nav.includes("student_pending")&&nav.includes("Student access is not ready")&&nav.includes("Exit preview"),"Unassigned Student role is blocked with an explicit class/cohort requirement and a clear exit-preview action");
assert.ok(nav.includes('const isPreviewSession=auth.localTestMode&&auth.role!=="admin"')&&nav.includes('isPreviewSession?"↩ Exit preview":"↪ Sign out"'),"Platform Admin sees Sign out while non-admin local role previews retain Exit preview");
assert.ok(nav.includes("if(isPreviewSession){")&&nav.includes('sessionStorage.removeItem("examguru_mvp_admin_session_v1")')&&nav.includes('location.replace(clatExperience?"./clat-login.html":"./index.html")'),"Admin sign-out clears the admin/API session and returns to the shared login page instead of merely exiting preview");
assert.ok(nav.includes('label:"Institution Admin · "+i.name+" (preview)"')&&nav.includes("examguru_active_institution_v1"),"Platform Admin can preview Institution Admin workspace separately for each institution");
assert.ok(iamPage.includes("iamDownloadCsv")&&iamPage.includes("iamDownloadXlsx")&&iamPage.includes("iamBulkFile")&&iamPage.includes("ExamGuru Direct Learning"),"User Management provides CSV/XLSX templates and a direct-learning institution");
assert.ok(iamStore.includes("institutionType")&&iamStore.includes("direct")&&iamStore.includes("entrance")&&iamStore.includes("coaching"),"Institution directory supports school, direct, entrance and coaching tenant categories");
assert.ok(institutionData.includes("createClass")&&institutionData.includes("classType")&&institutionData.includes("cohort")&&institutionData.includes("contentClassId")&&institutionData.includes("createDepartment")&&institutionData.includes("appointHod"),"Institution academic data supports local cohorts, explicit content mapping, departments and HOD appointments");
assert.ok(nav.includes("contentClassId||result.user.classId")&&nav.includes("Institution curriculum not mapped"),"Student routing uses an explicit content profile and warns when the institution has not mapped one");
for(const file of ["institution-branches.html","institution-academics.html","institution-departments.html","institution-assignments.html","institution-enrolments.html"]){
  assert.ok(fs.existsSync(file),"Dedicated institution module exists: "+file);
}


assert.ok(nav.includes('name:"Udbhava Learn"')&&nav.includes('name:"Udbhava Campus"')&&nav.includes('name:"Udbhava AI"')&&nav.includes('name:"Udbhava Studio"')&&nav.includes('name:"Udbhava Admin"'),"shared navigation exposes the five Udbhava product modules");
assert.ok(nav.includes('const availableModules=auth.role==="admin"?["admin","campus","studio","ai"]')&&nav.includes('auth.role==="institution"?["campus","ai"]')&&nav.includes('auth.role==="student"||auth.role==="parent"?["learn","ai"]'),"module availability follows the existing authenticated role without granting permissions");
assert.ok(nav.includes('if(auth.role==="institution")return "campus"')&&nav.includes('if(auth.role==="student"||auth.role==="parent")return "learn"')&&nav.includes('href.includes("competitive-exams-admin")'),"existing routes are classified into Learn, Campus and Studio while preserving role boundaries");
assert.ok(nav.includes('action:"open-ai"')&&nav.includes('loadKnowledgeAssistant(auth)')&&nav.includes('launcher.click()'),"Udbhava AI opens the existing contextual assistant rather than creating a separate AI backend");
assert.ok(softSpectrum.includes("--udbhava-indigo:#39346f")&&softSpectrum.includes(".c10-module-switcher")&&softSpectrum.includes(".c10-module-tab.active"),"Udbhava heritage-modern design tokens and module selector styles are present");
assert.ok(homepage.includes("Sign in | Udbhava")&&homepage.includes("Welcome to Udbhava"),"shared sign-in experience is branded Udbhava");
assert.ok(admin.includes("Welcome to Udbhava Admin"),"platform administration home uses the Udbhava Admin name");
assert.ok(fs.readFileSync("docs/udbhava-product-architecture.md","utf8").includes("Udbhava Studio"),"Udbhava product architecture is documented alongside the application source");

assert.ok(!admin.includes("theme-roles-v2.css")&&!admin.includes("ExamGuru Quest")&&!admin.includes("LMS Administration"),"Udbhava Admin no longer loads the legacy role theme or shows retired product branding");
assert.ok(nav.includes('mobileBar.classList.add("has-workspace-switcher")'),"shared header applies the workspace grid only when the selector exists");
assert.ok(nav.includes('mobileBar.classList.add("has-approval-action")'),"institution approval controls opt into a dedicated responsive header layout");
assert.ok(nav.includes("ensurePrincipalAccounts()")&&nav.includes("demo-principal"),"existing demo workspaces are upgraded with a Principal persona before role previews are built");
assert.ok(pageAccess.includes('"demo-principal":"principal"')&&pageAccess.includes('"principal":"./institution-operations.html"')&&pageAccess.includes('"platform_admin","school_admin","principal","hod","institution_viewer"'),"Principal demo previews have an explicit role mapping, landing page and institution overview access");
assert.ok(canonicalSignature.includes(".c10-mobilebar.has-approval-action")&&canonicalSignature.includes(".c10-mobilebar.has-workspace-switcher.has-approval-action"),"approval bell has explicit grid columns alongside optional workspace selector and sign-out");
assert.ok(canonicalSignature.includes(".c10-mobilebar > .c10-approval-action{\n position:relative!important;")&&!canonicalSignature.includes(".c10-mobilebar > .c10-approval-action{\n position:static!important;"),"pending approval count remains positioned relative to its own bell button");
assert.ok(canonicalSignature.includes("@media(min-width:701px)")&&canonicalSignature.includes("grid-template-columns:36px minmax(90px,1fr) 44px max-content!important")&&canonicalSignature.includes("@media(max-width:700px)")&&canonicalSignature.includes("@media(max-width:390px)")&&canonicalSignature.includes("@media(max-width:360px)")&&canonicalSignature.includes(".c10-mobilebar > .c10-approval-action"),"persistent-sidebar desktop and iPad headers omit the menu button while phone headers retain compact controls");
assert.ok(canonicalSignature.includes(".c10-mobilebar > .c10-header-signout")&&canonicalSignature.includes("position:static!important;inset:auto!important;top:auto!important;right:auto!important;")&&canonicalSignature.includes("justify-self:end!important"),"shared top-bar sign-out is reset from branding.css absolute page-header positioning");
assert.ok(canonicalSignature.includes(".c10-mobilebar > .c10-theme-toggle")&&canonicalSignature.includes(".c10-mobilebar > .c10-role-switcher")&&canonicalSignature.includes("justify-self:stretch!important"),"demo workspace dropdown, theme toggle and sign-out remain distinct top-bar grid items");
assert.ok(canonicalSignature.includes("@media(min-width:701px) and (max-width:1280px)")&&canonicalSignature.includes("left:var(--c10-sidebar-width)!important;")&&canonicalSignature.includes("right:0!important;")&&canonicalSignature.includes("width:auto!important;"),"laptop/tablet top bar fills only the remaining viewport beside the persistent sidebar, keeping theme and sign-out actions on-screen");
assert.ok(canonicalSignature.includes("@media(max-width:700px)")&&canonicalSignature.includes("grid-template-columns:40px 28px minmax(0,1fr) 38px max-content!important"),"phone header keeps its compact mobile layout while laptop header width is corrected");
assert.ok(canonicalSignature.includes("grid-template-columns:repeat(2,minmax(0,1fr))!important")&&!canonicalSignature.includes("@container (max-width:239px)"),"module launcher keeps two columns at every supported sidebar width");
assert.ok(canonicalSignature.includes(".c10-module-tabs > .c10-module-tab")&&canonicalSignature.includes("width:100%!important;min-width:0!important;max-width:none!important"),"module buttons fill equal grid cells and cannot create uneven wrapped rows");
assert.ok(canonicalSignature.includes("container-type:inline-size!important")&&canonicalSignature.includes("min-height:58px!important"),"module layout responds to sidebar width and uses compact consistent tile heights");


assert.ok(canonicalSignature.includes("grid-template-columns:44px 34px minmax(170px,1fr) minmax(160px,240px) 44px max-content!important"),"desktop workspace dropdown uses a bounded grid column and cannot displace theme/sign-out controls");
assert.ok(canonicalSignature.includes("max-width:240px!important")&&canonicalSignature.includes("width:max-content!important"),"desktop dropdown and sign-out have independent width constraints");




const actionContrast=fs.readFileSync("css/udbhava-action-contrast.css","utf8");
assert.ok(actionContrast.includes("html body.c10-shell-ready:not(.eg-theme-dark) .c10-sidebar a.c10-nav-link.active")&&actionContrast.includes("html body.eg-theme-dark.c10-shell-ready .c10-sidebar a.c10-nav-link.active")&&actionContrast.includes("color:#1D5B50!important")&&actionContrast.includes("color:#F0F0F7!important"),"the final shared stylesheet keeps the active sidebar label readable in light and dark themes");
