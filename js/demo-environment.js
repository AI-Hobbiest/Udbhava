/* ExamGuru Quest · temporary demo environment factory.
 * Uses the existing local institution services and their normal validation rules.
 * Demo records are isolated by a generated institution ID and are removed on Platform Admin sign-out.
 */
(() => {
  "use strict";
const nativeStorage=(()=>{try{return window.localStorage||localStorage;}catch(_){return null;}})();
  const browserStorage=window.ExamGuruBrowserMemory||{
    getItem:key=>{try{return nativeStorage?nativeStorage.getItem(key):null;}catch(_){return null;}},
    setItem:(key,value)=>{try{if(!nativeStorage)return false;nativeStorage.setItem(key,value);return true;}catch(_){return false;}},
    removeItem:key=>{try{nativeStorage&&nativeStorage.removeItem(key);}catch(_){}}
  };
  const MANIFEST_KEY = "examguru_demo_environments_v2";
  const ADMIN_KEY = "examguru_mvp_admin_session_v1";
  const STUDENT_SESSION_KEY = "c10playground_static_student_v1";
  const text = value => String(value == null ? "" : value).trim();
  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const labels = { school_admin:"Institution Admin", institution_viewer:"Institution Viewer", teacher:"Teacher", parent:"Parent", student:"Student" };
  const now = () => new Date().toISOString();
  const uid = prefix => prefix + "-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2,8).toUpperCase();
  function readManifest() {
    try { const value = JSON.parse(browserStorage.getItem(MANIFEST_KEY) || "[]"); return Array.isArray(value) ? value : []; }
    catch (_) { return []; }
  }
  function writeManifest(rows) { if (browserStorage.setItem(MANIFEST_KEY, JSON.stringify(rows)) !== true) throw new Error("Browser storage unavailable; demo workspace manifest could not be saved."); }
  function isPlatformAdmin() {
    try {
      const session = JSON.parse(sessionStorage.getItem(ADMIN_KEY) || "null");
      return !!session && session.role === "admin" && (session.username === "Jayaprakashganathe@gmail.com" || (session.username === "demo.admin" && session.demoAccount === true)) && session.rbacTestMode === "local-platform-admin";
    } catch (_) { return false; }
  }
  function services() {
    const iam = window.ExamGuruLocalIAM, data = window.ExamGuruInstitutionData, content = window.ExamGuruInstitutionContent;
    if (!iam || !data || !window.C10Storage) throw new Error("The demo workspace services are still loading. Refresh and try again.");
    return { iam, data, content, storage: window.C10Storage };
  }
  function removeEnvironment(env) {
    if (!env) return;
    const api = services(), errors = [];
    (env.stores || []).forEach(item => {
      try {
        api.storage.createLocalStore({
          kind:item.kind, recordId:item.recordId, studentId:item.studentId || "",
          defaults:item.kind === "test-attempt-ledger" ? () => ({attempts:[],activeAttempt:null,answerRecords:[]}) : () => ({missed:[],answered:0,correct:0,attempts:[]}),
          validate:() => true
        }).clear();
      } catch (error) { errors.push(error); }
    });
    try {
      if (!api.content || typeof api.content.removeDemoEnvironment !== "function" || api.content.removeDemoEnvironment(env.institutionId,env.environmentId) === false) throw new Error("Demo learning content could not be cleared.");
    } catch (error) { errors.push(error); }
    try {
      if (!api.data || typeof api.data.removeDemoEnvironment !== "function" || api.data.removeDemoEnvironment(env.institutionId,env.environmentId) === false) throw new Error("Demo institution data could not be cleared.");
    } catch (error) { errors.push(error); }
    if (errors.length) throw new Error("Some demo data could not be cleared. Your demo environment is still available for a retry. " + errors.map(error=>error.message).join(" "));
    if (!api.iam || typeof api.iam.removeDemoEnvironment !== "function" || api.iam.removeDemoEnvironment(env.institutionId,env.environmentId,env.userIds||[]) === false) throw new Error("Demo accounts could not be cleared. Please retry sign-out.");
    try {
      const active = sessionStorage.getItem("examguru_active_institution_v1");
      if (active === env.institutionId) sessionStorage.removeItem("examguru_active_institution_v1");
      const previewId = sessionStorage.getItem("examguru_demo_preview_user_id");
      if ((env.userIds || []).includes(previewId)) sessionStorage.removeItem("examguru_demo_preview_user_id");
      const student = JSON.parse(sessionStorage.getItem(STUDENT_SESSION_KEY) || "null");
      if (student && env.studentIds && env.studentIds.includes(student.studentId)) sessionStorage.removeItem(STUDENT_SESSION_KEY);
      if (active === env.institutionId) {
        sessionStorage.setItem("examguru_rbac_test_role_v1", "platform_admin");
        sessionStorage.removeItem("examguru_active_demo_workspace_v1");
      }
    } catch (_) {}
  }
  function makeQuestions(prefix) {
    return [
      {questionId:prefix+"-Q1",question:"Which process do green plants use to prepare their food?",options:["Respiration","Photosynthesis","Transpiration","Digestion"],answer:1,explanation:"Plants use sunlight, water and carbon dioxide during photosynthesis.",difficulty:"Easy"},
      {questionId:prefix+"-Q2",question:"Which of these is a good conductor of electricity?",options:["Rubber","Wood","Copper","Plastic"],answer:2,explanation:"Copper allows electric current to pass through it easily.",difficulty:"Medium"},
      {questionId:prefix+"-Q3",question:"What is the SI unit of force?",options:["Joule","Newton","Watt","Pascal"],answer:1,explanation:"Force is measured in newtons.",difficulty:"Medium"},
      {questionId:prefix+"-Q4",question:"Which part of a plant absorbs most water from the soil?",options:["Flower","Leaf","Root hair","Stem"],answer:2,explanation:"Root hairs provide a large surface area for water absorption.",difficulty:"Hard"},
      {questionId:prefix+"-Q5",question:"Which material is generally transparent?",options:["Frosted glass","Clear glass","Cardboard","Wood"],answer:1,explanation:"Clear glass allows most light to pass through.",difficulty:"Easy"}
    ];
  }
  function seedStudentActivity(storage, studentId, classId, suffix) {
    const subjects = classId === "6"
      ? ["science","mathematics","english","social-science"]
      : ["science","mathematics","english","social-science","hindi"];
    const stores = [], daysAgo = [3,2,1,0];
    subjects.forEach((subject,index) => {
      const bankId = classId === "10" ? subject : "class-" + classId + "-" + subject;
      const ledger = storage.createLocalStore({
        kind:"test-attempt-ledger", recordId:bankId, studentId,
        defaults:() => ({attempts:[],activeAttempt:null,answerRecords:[]}),
        validate:value => !!value && Array.isArray(value.attempts) && Array.isArray(value.answerRecords) && (value.activeAttempt === null || typeof value.activeAttempt === "object")
      });
      const attempts = daysAgo.slice(0, index === 0 ? 4 : 2).map((days,position) => {
        const date = new Date(Date.now() - days * 86400000);
        date.setHours(10 + index, 15 + position * 5, 0, 0);
        const submittedAt = date.toISOString(), startedAt = new Date(date.getTime() - 12 * 60000).toISOString();
        const score = Math.min(10, 7 + ((index + position) % 4));
        return {
          attemptId:"DEMO-ATT-" + suffix + "-" + classId + "-" + subject + "-" + position,
          profileId:"",studentId,subjectId:subject,mode:"test",examType:"practice",
          examTitle:(subject.charAt(0).toUpperCase()+subject.slice(1).replace(/-/g," "))+" Skills Check",
          assessmentTitle:"Weekly Learning Check",status:"submitted",startedAt,submittedAt,
          score,maxScore:10,correctCount:score,questionCount:10,answeredCount:10,
          skippedCount:0,unansweredCount:0,durationSeconds:720,timeLimitSeconds:900,
          accuracyCount:score,accuracyTotal:10,marksEarned:score,maxMarks:10,marksAccuracy:score*10
        };
      });
      if (ledger.save({attempts,activeAttempt:null,answerRecords:[]}).persisted !== true) throw new Error("Browser storage unavailable; student activity could not be saved.");
      stores.push({kind:"test-attempt-ledger",recordId:bankId,studentId});
      const progress = storage.createLocalStore({
        kind:"subject-progress",recordId:bankId,studentId,
        defaults:() => ({missed:[],answered:0,correct:0,attempts:[]}),
        validate:value => !!value && Array.isArray(value.missed) && Number.isFinite(value.answered) && Number.isFinite(value.correct) && Array.isArray(value.attempts)
      });
      const answered = attempts.length * 10, correct = attempts.reduce((sum,row)=>sum+row.score,0);
      if (progress.save({missed:[],answered,correct,attempts:attempts.map(row=>({attemptId:row.attemptId,score:row.score,submittedAt:row.submittedAt}))}).persisted !== true) throw new Error("Browser storage unavailable; student progress could not be saved.");
      stores.push({kind:"subject-progress",recordId:bankId,studentId});
    });
    return stores;
  }
  function create(input) {
    const options = input || {};
    if (!isPlatformAdmin()) throw new Error("Sign in as Platform Admin to prepare a demo workspace.");
    const existing = readManifest();
    if (existing.length) return clone(existing[0]);
    const orphan = services().iam.institutions().find(item => item.demoEnvironmentId);
    if (orphan) throw new Error("A demo institution already exists in this browser, but its manifest is missing. Restore or clean up that demo before creating another one.");
    if (window.ExamGuruBrowserMemory && !window.ExamGuruBrowserMemory.persistentBackend()) throw new Error("BROWSER MEMORY UNAVAILABLE: Safari or this browser is blocking both website storage and session storage. Enable website data for this site, then reload Udbhava and create the demo again.");
    if (options.source === "demo-account" && options.accountRulesConfirmed !== true) throw new Error("Please confirm that demo profiles should follow the standard account-creation rules.");
    const api = services(), iam = api.iam, data = api.data, storage = api.storage;
    const suffix = Date.now().toString(36).toLowerCase() + Math.random().toString(36).slice(2,5);
    const previousInstitution = sessionStorage.getItem("examguru_active_institution_v1") || "";
    const previousRole = sessionStorage.getItem("examguru_rbac_test_role_v1") || "platform_admin";
    const previousAdminSession = sessionStorage.getItem("examguru_mvp_admin_session_v1") || "";
    const previousAuthState = window.ExamGuruAuthState || null;
    const env = {environmentId:uid("DEMO"),institutionId:"",displayName:text(options.institutionName)||"Northstar Academy · Demo",createdAt:now(),cleanupOnLogout:true,userIds:[],studentIds:[],stores:[],accounts:{},classes:{},includeStudentActivity:options.includeStudentActivity !== false,source:options.source||"platform-admin"};
    try {
      const institution = iam.createInstitution({name:env.displayName,institutionType:"school"});
      env.institutionId = institution.institutionId;
      iam.markDemoEnvironment(env.institutionId,env.environmentId);
      data.setInstitution(env.institutionId);
      const adminSession=(()=>{try{return JSON.parse(previousAdminSession||"null");}catch(_){return null;}})();
      window.ExamGuruAuthState={role:"admin",username:adminSession?.username||"platform-admin",userId:adminSession?.userId||"",institutionId:env.institutionId,rbacTestMode:"local-platform-admin"};
      const branches = Array.from({length:5},(_,index)=>data.createBranch(["Main Campus","North Campus","South Campus","East Campus","West Campus"][index],["MAIN","NORTH","SOUTH","EAST","WEST"][index]));
      const grade6 = data.createGrade("Class 6","G06"), grade10 = data.createGrade("Class 10","G10");
      const subjects = ["Science","Mathematics","English","Social Science","Hindi"].map((name,index)=>data.createSubject(name,["SCI","MAT","ENG","SST","HIN"][index]));
      const classesByBranch = branches.map((branch,index)=>({
        branch,
        class6:data.createClass({name:"Class 6 · "+String.fromCharCode(65+index),branchId:branch.branchId,gradeId:grade6.gradeId,subjectIds:subjects.slice(0,4).map(x=>x.subjectId),academicYear:"2026–27",contentClassId:"6"}),
        class10:data.createClass({name:"Class 10 · "+String.fromCharCode(65+index),branchId:branch.branchId,gradeId:grade10.gradeId,subjectIds:subjects.map(x=>x.subjectId),academicYear:"2026–27",contentClassId:"10"})
      }));
      const class6 = classesByBranch[0].class6, class10 = classesByBranch[0].class10;
      env.classes = {class6:class6.classId,class10:class10.classId,byBranch:classesByBranch.map(row=>({branchId:row.branch.branchId,class6:row.class6.classId,class10:row.class10.classId}))};
      const username = text(options.accountUsername);
      if (username && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username) && !/^[a-z0-9._-]{3,32}$/i.test(username)) throw new Error("Enter a valid demo-account username using the normal account format.");
      const adminUser = iam.createUser({
        username:username||("demo.admin."+suffix+"@examguru.demo"),
        displayName:"Demo Institution Admin",
        roles:[{role:"school_admin",institutionId:env.institutionId,branchId:branches[0].branchId}],
        branchId:branches[0].branchId
      });
      const principalUser = iam.createUser({
        username:"demo.principal."+suffix+"@examguru.demo",
        displayName:"Principal · "+env.displayName,
        roles:[{role:"principal",institutionId:env.institutionId,branchId:branches[0].branchId}],
        branchId:branches[0].branchId
      });
      const hodUsers = [], teacherUsers = [], nonTeachingUsers = [], parentUsers = [], studentUsers = [], departments = [];
      const departmentNames=["Science","Mathematics"];
      const teacherNames=["Faculty One","Faculty Two","Faculty Three"];
      branches.forEach((branch,branchIndex)=>{
        teacherUsers[branchIndex]=[];
        departmentNames.forEach((departmentName,departmentIndex)=>{
          const code=(departmentIndex===0?"SCI":"MAT")+"-"+branch.code;
          const hod=iam.createUser({
            username:"demo.hod"+(branchIndex+1)+"."+(departmentIndex+1)+"."+suffix+"@examguru.demo",
            displayName:"HOD · "+departmentName+" · "+branch.name,
            roles:[{role:"teacher",institutionId:env.institutionId,branchId:branch.branchId}],
            branchId:branch.branchId
          });
          hodUsers.push(hod);
          const faculty=teacherNames.map((name,staffIndex)=>iam.createUser({
            username:"demo.teacher"+(branchIndex+1)+"."+(departmentIndex+1)+"."+(staffIndex+1)+"."+suffix+"@examguru.demo",
            displayName:name+" · "+departmentName+" · "+branch.name,
            roles:[{role:"teacher",institutionId:env.institutionId,branchId:branch.branchId}],
            branchId:branch.branchId
          }));
          teacherUsers[branchIndex][departmentIndex]=faculty;
          const nonTeaching=iam.createUser({
            username:"demo.nonteaching"+(branchIndex+1)+"."+(departmentIndex+1)+"."+suffix+"@examguru.demo",
            displayName:"Campus Support · "+departmentName+" · "+branch.name,
            roles:[{role:"institution_viewer",institutionId:env.institutionId,branchId:branch.branchId}],
            branchId:branch.branchId
          });
          nonTeachingUsers.push(nonTeaching);
          const department=data.createDepartment(departmentName+" · "+branch.name,code);
          departments.push(department);
          const hodMembership=hod.roles.find(role=>role.role==="teacher").membershipId;
          const teacherMemberships=faculty.map(user=>user.roles.find(role=>role.role==="teacher").membershipId);
          const members=[hodMembership,...teacherMemberships];
          members.forEach(membershipId=>data.addDepartmentMember(department.departmentId,membershipId));
          data.appointHod(department.departmentId,hodMembership);
          const classRow=departmentIndex===0?classesByBranch[branchIndex].class6:classesByBranch[branchIndex].class10;
          data.setDepartmentClasses(department.departmentId,[classRow.classId]);
          data.assignTeacher({teacherMembershipId:hodMembership,classId:classRow.classId,subjectId:subjects[departmentIndex].subjectId});
          faculty.forEach(user=>data.assignTeacher({
            teacherMembershipId:user.roles.find(role=>role.role==="teacher").membershipId,
            classId:classRow.classId,subjectId:subjects[departmentIndex].subjectId
          }));
        });
        parentUsers.push(iam.createUser({
          username:"demo.parent"+(branchIndex+1)+"."+suffix+"@examguru.demo",
          displayName:"Parent / Guardian · "+branch.name,
          roles:[{role:"parent",institutionId:env.institutionId,branchId:branch.branchId}],
          branchId:branch.branchId
        }));
        for(let localIndex=0;localIndex<40;localIndex++){
          const classId=localIndex<20?classesByBranch[branchIndex].class6.classId:classesByBranch[branchIndex].class10.classId;
          const classLabel=localIndex<20?"6":"10", number=branchIndex*40+localIndex+1;
          studentUsers.push(iam.createUser({
            username:"demo.student"+String(number).padStart(3,"0")+"."+suffix+"@examguru.demo",
            displayName:"Learner "+String(number).padStart(3,"0"),
            roles:[{role:"student",institutionId:env.institutionId,branchId:branch.branchId}],
            classId,branchId:branch.branchId,category:"school",contentClassId:classLabel
          }));
        }
      });
      const viewerUser=iam.createUser({
        username:"demo.viewer."+suffix+"@examguru.demo",displayName:"Institution Viewer",
        roles:[{role:"institution_viewer",institutionId:env.institutionId,branchId:branches[0].branchId}],
        branchId:branches[0].branchId
      });
      const adminMembership=adminUser.roles.find(role=>role.role==="school_admin").membershipId;
      const principalMembership=principalUser.roles.find(role=>role.role==="principal").membershipId;
      const hodMemberships=hodUsers.map(user=>user.roles.find(role=>role.role==="teacher").membershipId);
      const teacherMemberships=teacherUsers.map(branch=>branch.map(department=>department.map(user=>user.roles.find(role=>role.role==="teacher").membershipId)));
      const nonTeachingMemberships=nonTeachingUsers.map(user=>user.roles.find(role=>role.role==="institution_viewer").membershipId);
      const parentMemberships=parentUsers.map(user=>user.roles.find(role=>role.role==="parent").membershipId);
      const studentMemberships=studentUsers.map(user=>user.roles.find(role=>role.role==="student").membershipId);
      [adminUser,principalUser,viewerUser,...hodUsers,...teacherUsers.flat(2),...nonTeachingUsers,...parentUsers,...studentUsers].forEach(user=>env.userIds.push(user.userId));
      studentUsers.forEach((student,index)=>{
        const branchIndex=Math.floor(index/40),localIndex=index%40,classId=localIndex<20?classesByBranch[branchIndex].class6.classId:classesByBranch[branchIndex].class10.classId;
        const departmentIndex=localIndex<20?0:1,department=departments[branchIndex*2+departmentIndex],parent=parentUsers[branchIndex];
        data.enrolStudent({studentMembershipId:studentMemberships[index],classId,academicYear:"2026–27"});
        data.linkGuardian({parentMembershipId:parentMemberships[branchIndex],studentMembershipId:studentMemberships[index],relationship:"Parent/guardian"});
        data.saveStudentProfile({
          membershipId:studentMemberships[index],admissionNo:"DEMO-"+String(index+1).padStart(3,"0"),
          admissionDate:"2026-04-01",dateOfBirth:(localIndex<20?"2015-":"2011-")+String((index%12)+1).padStart(2,"0")+"-"+String((index%26)+1).padStart(2,"0"),
          studentPhone:"+91 8000 "+String(index+1).padStart(4,"0"),guardianName:parent.displayName,
          guardianRelationship:"Parent / guardian",guardianPhone:"+91 9000 "+String(branchIndex+1).padStart(4,"0"),
          guardianEmail:parent.username,address:branches[branchIndex].name+" · Demo Residential Area",
          programme:"CBSE",studyYear:localIndex<20?"Class 6":"Class 10",departmentId:department.departmentId,status:"active"
        });
      });
      hodUsers.forEach((user,index)=>{
        const branchIndex=Math.floor(index/2),departmentIndex=index%2,department=departments[index];
        data.saveStaffProfile({employeeCode:"DEMO-HOD-"+(branchIndex+1)+"-"+(departmentIndex+1),membershipId:user.roles.find(role=>role.role==="teacher").membershipId,staffCategory:"teaching",branchId:branches[branchIndex].branchId,departmentId:department.departmentId,designation:"Head of Department",employmentType:"full_time",qualification:"M.Ed.",expertise:departmentNames[departmentIndex],joinedDate:"2022-06-01",workEmail:user.username,workPhone:"+91 6000 "+String(index+1).padStart(4,"0"),status:"active"});
      });
      teacherUsers.forEach((branchRows,branchIndex)=>branchRows.forEach((faculty,departmentIndex)=>faculty.forEach((user,staffIndex)=>{
        data.saveStaffProfile({employeeCode:"DEMO-FAC-"+(branchIndex+1)+"-"+(departmentIndex+1)+"-"+(staffIndex+1),membershipId:user.roles.find(role=>role.role==="teacher").membershipId,staffCategory:"teaching",branchId:branches[branchIndex].branchId,departmentId:departments[branchIndex*2+departmentIndex].departmentId,designation:"Teacher",employmentType:"full_time",qualification:"B.Ed.",expertise:departmentNames[departmentIndex],joinedDate:"2023-06-01",workEmail:user.username,workPhone:"+91 6100 "+String(branchIndex*10+departmentIndex*3+staffIndex+1).padStart(4,"0"),status:"active"});
      })));
      nonTeachingUsers.forEach((user,index)=>{
        const branchIndex=Math.floor(index/2),departmentIndex=index%2;
        data.saveStaffProfile({employeeCode:"DEMO-OPS-"+(branchIndex+1)+"-"+(departmentIndex+1),membershipId:user.roles.find(role=>role.role==="institution_viewer").membershipId,staffCategory:"non_teaching",branchId:branches[branchIndex].branchId,departmentId:departments[index].departmentId,designation:"Administrative Support",employmentType:"full_time",qualification:"Diploma",expertise:"Campus Administration",joinedDate:"2023-06-01",workEmail:user.username,workPhone:"+91 6200 "+String(index+1).padStart(4,"0"),status:"active"});
      });
      const student6Index=0,student10Index=20;
      env.accounts = {
        institutionAdmin:{userId:adminUser.userId,username:adminUser.username,displayName:adminUser.displayName,membershipId:adminMembership,role:"school_admin"},
        principal:{userId:principalUser.userId,username:principalUser.username,displayName:principalUser.displayName,membershipId:principalMembership,role:"principal"},
        hod:{userId:hodUsers[0].userId,username:hodUsers[0].username,displayName:hodUsers[0].displayName,membershipId:hodMemberships[0],role:"teacher"},
        teacher:{userId:teacherUsers[0][0][0].userId,username:teacherUsers[0][0][0].username,displayName:teacherUsers[0][0][0].displayName,membershipId:teacherMemberships[0][0][0],role:"teacher"},
        teachers:teacherUsers.flat(2).map((user,index)=>({userId:user.userId,username:user.username,displayName:user.displayName,membershipId:user.roles.find(role=>role.role==="teacher").membershipId,department:departmentNames[Math.floor(index%6/3)],branchId:branches[Math.floor(index/6)].branchId,role:"teacher"})),
        hods:hodUsers.map((user,index)=>({userId:user.userId,username:user.username,displayName:user.displayName,membershipId:hodMemberships[index],department:departmentNames[index%2],branchId:branches[Math.floor(index/2)].branchId,role:"teacher"})),
        nonTeachingStaff:nonTeachingUsers.map((user,index)=>({userId:user.userId,username:user.username,displayName:user.displayName,membershipId:nonTeachingMemberships[index],department:departmentNames[index%2],branchId:branches[Math.floor(index/2)].branchId,role:"institution_viewer"})),
        institutionViewer:{userId:viewerUser.userId,username:viewerUser.username,displayName:viewerUser.displayName,membershipId:viewerUser.roles.find(role=>role.role==="institution_viewer").membershipId,role:"institution_viewer"},
        parent:{userId:parentUsers[0].userId,username:parentUsers[0].username,displayName:parentUsers[0].displayName,membershipId:parentMemberships[0],role:"parent"},
        student6:{userId:studentUsers[student6Index].userId,username:studentUsers[student6Index].username,displayName:studentUsers[student6Index].displayName,studentId:"DEMO-STUDENT-001-"+suffix,classId:"6",membershipId:studentMemberships[student6Index],role:"student"},
        student10:{userId:studentUsers[student10Index].userId,username:studentUsers[student10Index].username,displayName:studentUsers[student10Index].displayName,studentId:"DEMO-STUDENT-021-"+suffix,classId:"10",membershipId:studentMemberships[student10Index],role:"student"},
        students:studentUsers.map((user,index)=>({userId:user.userId,username:user.username,displayName:user.displayName,membershipId:studentMemberships[index],studentId:"DEMO-STUDENT-"+String(index+1).padStart(3,"0")+"-"+suffix,classId:index%40<20?"6":"10",branchId:branches[Math.floor(index/40)].branchId,department:index%40<20?"Science":"Mathematics",role:"student"})),
        branches:branches.map(branch=>({branchId:branch.branchId,name:branch.name,code:branch.code})),
        parents:parentUsers.map((user,index)=>({userId:user.userId,username:user.username,displayName:user.displayName,membershipId:parentMemberships[index],branchId:branches[index].branchId,role:"parent"}))
      };
      env.studentIds=env.accounts.students.map(student=>student.studentId);
      if (api.content) {
        const questions6 = makeQuestions("DEMO6");
        sessionStorage.setItem("examguru_rbac_test_role_v1","school_admin");
        const bank = api.content.saveBank({name:"Class 6 · Science · Demo Practice",contentClassId:"6",subject:"science",rows:questions6});
        api.content.publish("bank",bank.bankId);
        const paperRows = api.content.savePapers([{paperId:"DEMO-PAPER-"+suffix,title:"Class 6 Science · Sample Assessment",contentClassId:"6",subjectId:"science",subjectTitle:"Science",classId:"6",totalQuestions:questions6.length,totalMarks:questions6.length,durationMinutes:20,questions:questions6.map(q=>({questionId:q.questionId,question:q.question,options:q.options,answer:q.answer,explanation:q.explanation}))}]);
        if (paperRows[0]) api.content.publish("paper",paperRows[0].paperId);
        sessionStorage.setItem("examguru_rbac_test_role_v1",previousRole);
      }
      const academicSeeder=window.UdbhavaInstitutionDemoSeeder;
      if(!academicSeeder||typeof academicSeeder.seedAcademicDemoData!=="function")throw new Error("The shared institution academic demo engine did not load. Reload Admin and retry demo creation.");
      const beforeAcademicSeed=new Set(iam.allUsers().map(user=>user.userId));
      const academicDemo=academicSeeder.seedAcademicDemoData({iam,data,institution,authState:window.ExamGuruAuthState||null});
      iam.allUsers().filter(user=>!beforeAcademicSeed.has(user.userId)).forEach(user=>{if(!env.userIds.includes(user.userId))env.userIds.push(user.userId);});
      if (env.includeStudentActivity) {
        env.accounts.students.forEach((student,index)=>env.stores.push(...seedStudentActivity(storage,student.studentId,student.classId,suffix+"-"+String(index+1))));
      }
      const record = {
        environmentId:env.environmentId,institutionId:env.institutionId,displayName:env.displayName,
        createdAt:env.createdAt,cleanupOnLogout:true,source:env.source,
        accountRulesValidated:true,includeStudentActivity:env.includeStudentActivity,
        userIds:env.userIds,studentIds:env.studentIds,stores:env.stores,accounts:env.accounts,classes:env.classes,academicDemo,
        counts:{timetableSessions:academicDemo.timetableSessions,workloadProfiles:academicDemo.facultyWithWorkload,leaveRequests:academicDemo.leaveRequests,branches:branches.length,classes:classesByBranch.length*2,subjects:5,departments:(data.getStateFor(env.institutionId).departments||[]).filter(row=>row.status!=="inactive").length,teachers:teacherUsers.flat(2).length,hods:hodUsers.length,nonTeachingStaff:nonTeachingUsers.length,staff:teacherUsers.flat(2).length+hodUsers.length+nonTeachingUsers.length,students:studentUsers.length,parents:parentUsers.length,assessments:api.content?2:0,studentAttempts:env.includeStudentActivity?env.stores.filter(item=>item.kind==="test-attempt-ledger").reduce((sum,item)=>sum+storage.createLocalStore({kind:item.kind,recordId:item.recordId,studentId:item.studentId,defaults:()=>({attempts:[]})}).load().attempts.length,0):0}
      };
      const all = readManifest(); all.push(record); writeManifest(all);
      try { if (previousInstitution) sessionStorage.setItem("examguru_active_institution_v1",previousInstitution); else sessionStorage.removeItem("examguru_active_institution_v1"); sessionStorage.setItem("examguru_rbac_test_role_v1",previousRole); } catch (_) {}
      window.ExamGuruAuthState=previousAuthState;
      return clone(record);
    } catch (error) {
      try { if(previousAdminSession)sessionStorage.setItem("examguru_mvp_admin_session_v1",previousAdminSession); } catch (_) {}
      window.ExamGuruAuthState=previousAuthState;
      try { removeEnvironment(env); } catch (cleanupError) { error.cleanupError=cleanupError?.message||String(cleanupError); }
      try { if (previousInstitution) sessionStorage.setItem("examguru_active_institution_v1",previousInstitution); else sessionStorage.removeItem("examguru_active_institution_v1"); sessionStorage.setItem("examguru_rbac_test_role_v1",previousRole); } catch (_) {}
      throw error;
    }
  }
  function cleanup(environmentId) {
    if (!isPlatformAdmin()) throw new Error("Only Platform Admin can reset or remove a demo workspace.");
    let remaining = readManifest();
    const targets = environmentId ? remaining.filter(x=>x.environmentId===environmentId) : remaining.slice();
    const removedIds = new Set();
    targets.forEach(env => {
      removeEnvironment(env);
      removedIds.add(env.environmentId);
      remaining = remaining.filter(x=>x.environmentId!==env.environmentId);
      writeManifest(remaining);
    });
    try {
      if (!environmentId) {
        browserStorage.removeItem("examguru_m7_local_demos_v1");
        browserStorage.removeItem("examguru_m7_local_demo_audit_v1");
      } else {
        const demos=JSON.parse(browserStorage.getItem("examguru_m7_local_demos_v1")||"[]"),removedDemoIds=new Set(demos.filter(x=>removedIds.has(x.environmentId)).map(x=>x.demoId));
        browserStorage.setItem("examguru_m7_local_demos_v1",JSON.stringify(demos.filter(x=>!removedIds.has(x.environmentId))));
        const events=JSON.parse(browserStorage.getItem("examguru_m7_local_demo_audit_v1")||"[]");
        browserStorage.setItem("examguru_m7_local_demo_audit_v1",JSON.stringify(events.filter(x=>!removedDemoIds.has(x.demoId))));
      }
    } catch (_) {}
    return {removed:targets.length};
  }
  function orphanDemoInstitutions() {
    if (!isPlatformAdmin()) throw new Error("Only Platform Admin can inspect orphaned demo institutions.");
    const {iam}=services(), users=iam.allUsers();
    const protectedIds=new Set([iam.institutionId,iam.directInstitutionId,"TEST-INSTITUTION-001","INST-DIRECT-001"]);
    return iam.institutions().filter(inst=>{
      if (!inst || protectedIds.has(inst.institutionId) || !String(inst.institutionId||"").startsWith("INST-LOCAL-") || !/demo/i.test(String(inst.name||""))) return false;
      const members=users.filter(user=>(user.roles||[]).some(role=>role.institutionId===inst.institutionId));
      if (!members.length || !members.some(user=>(user.roles||[]).some(role=>role.institutionId===inst.institutionId&&role.role==="principal"))) return false;
      return members.every(user=>/@examguru\.demo$/i.test(String(user.username||"")) && (user.roles||[]).every(role=>role.institutionId===inst.institutionId));
    }).map(inst=>{
      const members=users.filter(user=>(user.roles||[]).some(role=>role.institutionId===inst.institutionId));
      return {institutionId:inst.institutionId,name:inst.name,principalCount:members.filter(user=>(user.roles||[]).some(role=>role.role==="principal"&&role.institutionId===inst.institutionId)).length,accountCount:members.length};
    });
  }
  function cleanupOrphanDemoInstitutions(institutionIds) {
    if (!isPlatformAdmin()) throw new Error("Only Platform Admin can remove orphaned demo institutions.");
    if (!Array.isArray(institutionIds) || !institutionIds.length) throw new Error("Select at least one verified orphaned demo institution.");
    const selected=[...new Set(institutionIds.map(String))],candidates=orphanDemoInstitutions(),removed=[];
    selected.forEach(institutionId=>{
      const candidate=candidates.find(row=>row.institutionId===institutionId);
      if (!candidate) throw new Error("Cleanup stopped: "+institutionId+" is not a verified orphaned demo institution. No unverified institution was removed.");
      const environmentId="ORPHAN-CLEANUP-"+institutionId;
      const {iam,data,content}=services();
      iam.markDemoEnvironment(institutionId,environmentId);
      if (!content || typeof content.removeDemoEnvironment!=="function" || content.removeDemoEnvironment(institutionId,environmentId)===false) throw new Error("Could not clear demo learning content for "+institutionId+".");
      if (!data || typeof data.removeDemoEnvironment!=="function" || data.removeDemoEnvironment(institutionId,environmentId)===false) throw new Error("Could not clear demo academic data for "+institutionId+".");
      const userIds=iam.allUsers().filter(user=>(user.roles||[]).some(role=>role.institutionId===institutionId)).map(user=>user.userId);
      if (iam.removeDemoEnvironment(institutionId,environmentId,userIds)!==true) throw new Error("Could not remove demo accounts for "+institutionId+".");
      removed.push({institutionId,principalCount:candidate.principalCount,accountCount:candidate.accountCount});
    });
    return {removed:removed.length,principals:removed.reduce((sum,row)=>sum+row.principalCount,0),accounts:removed.reduce((sum,row)=>sum+row.accountCount,0),institutions:removed};
  }
  function cleanupOnLogout() {
    if (!isPlatformAdmin()) return {removed:0,preserved:0};
    /* Keep the one-time demo suite in this browser profile. Incognito has its own isolated storage. */
    return {removed:0,preserved:readManifest().length};
  }
  /* Upgrade demo workspaces created before the Principal persona was introduced. */
  function ensurePrincipalAccounts() {
    if (!isPlatformAdmin()) return 0;
    const {iam}=services(),rows=readManifest();
    let changed=0;
    rows.forEach(env=>{
      if(!env||!env.institutionId||env.accounts?.principal||!iam.findInstitution(env.institutionId))return;
      const seed=String(env.environmentId||env.institutionId).toLowerCase().replace(/[^a-z0-9._-]/g,"-");
      const username="demo.principal."+seed+"@examguru.demo";
      let user=iam.findUser(username);
      if(!user)user=iam.createUser({username,displayName:"Principal · "+(env.displayName||"Demo Institution"),roles:[{role:"principal",institutionId:env.institutionId}]});
      let membership=(user.roles||[]).find(role=>role.role==="principal"&&role.institutionId===env.institutionId);
      if(!membership){iam.assignRole(user.userId,"principal",env.institutionId);user=iam.findUser(user.userId);membership=(user?.roles||[]).find(role=>role.role==="principal"&&role.institutionId===env.institutionId);}
      if(!membership?.membershipId)throw new Error("The demo Principal membership could not be prepared for "+env.displayName+".");
      env.accounts={...(env.accounts||{}),principal:{userId:user.userId,username:user.username,displayName:user.displayName,membershipId:membership.membershipId,role:"principal"}};
      env.userIds=[...new Set([...(env.userIds||[]),user.userId])];
      changed++;
    });
    if(changed)writeManifest(rows);
    return changed;
  }
  function previewOptions() {
    return readManifest().map(env => {
      const name = env.displayName || "Demo Institution";
      const inst = env.institutionId;
      const a = env.accounts || {};
      const rows = [];
      if (a.institutionAdmin) rows.push({key:"demo-admin@"+inst,role:"institution",institutionRole:"school_admin",institutionId:inst,demoUserId:a.institutionAdmin.userId,label:"Institution Admin · "+name});
      if (a.principal) rows.push({key:"demo-principal@"+inst,role:"institution",institutionRole:"principal",institutionId:inst,demoUserId:a.principal.userId,label:"Principal · "+name});
      if (a.hod) rows.push({key:"demo-hod@"+inst,role:"institution",institutionRole:"hod",institutionId:inst,demoUserId:a.hod.userId,label:"HOD · "+name});
      (a.hods||[]).slice(1).forEach((user,index)=>rows.push({key:"demo-hod-"+(index+2)+"@"+inst,role:"institution",institutionRole:"hod",institutionId:inst,demoUserId:user.userId,label:"HOD · "+user.department+" · "+name}));
      if (a.teacher) rows.push({key:"demo-teacher@"+inst,role:"institution",institutionRole:"teacher",institutionId:inst,demoUserId:a.teacher.userId,label:"Teacher · "+name});
      (a.teachers||[]).slice(1).forEach((user,index)=>rows.push({key:"demo-teacher-"+(index+2)+"@"+inst,role:"institution",institutionRole:"teacher",institutionId:inst,demoUserId:user.userId,label:"Teacher · "+user.department+" · "+name}));
      (a.nonTeachingStaff||[]).forEach((user,index)=>rows.push({key:"demo-non-teaching-"+(index+1)+"@"+inst,role:"institution",institutionRole:"institution_viewer",institutionId:inst,demoUserId:user.userId,label:"Non-teaching Staff · "+user.department+" · "+name}));
      if (a.institutionViewer) rows.push({key:"demo-viewer@"+inst,role:"institution",institutionRole:"institution_viewer",institutionId:inst,demoUserId:a.institutionViewer.userId,label:"Institution Viewer · "+name});
      if (a.parent) rows.push({key:"demo-parent@"+inst,role:"parent",institutionRole:"parent",institutionId:inst,demoUserId:a.parent.userId,label:"Parent · "+name});
      if (a.student6) rows.push({key:"demo-student6@"+inst,role:"student",institutionRole:"student",institutionId:inst,demoUserId:a.student6.userId,studentId:a.student6.studentId,classId:"6",username:a.student6.username,displayName:a.student6.displayName,label:"Student · Class 6 · "+name});
      if (a.student10) rows.push({key:"demo-student10@"+inst,role:"student",institutionRole:"student",institutionId:inst,demoUserId:a.student10.userId,studentId:a.student10.studentId,classId:"10",username:a.student10.username,displayName:a.student10.displayName,label:"Student · Class 10 · "+name});
      return rows;
    }).flat();
  }
  function mountWizard() {
    if (!document.body || !/admin\.html$/i.test(location.pathname) || !isPlatformAdmin()) return;
    const available = services(), real = available.iam.institutions().filter(row=>!["TEST-INSTITUTION-001","INST-DIRECT-001"].includes(row.institutionId));
    const hasRealData = real.some(institution=>{const tenant=available.data.getStateFor(institution.institutionId)||{},hasUsers=available.iam.allUsers().some(user=>(user.roles||[]).some(role=>role.institutionId===institution.institutionId));return (tenant.classes||[]).length>0||(tenant.departments||[]).length>0||hasUsers;});
    if (readManifest().length || hasRealData || sessionStorage.getItem("examguru_demo_wizard_skipped_v2")) return;
    const style = document.createElement("style");
    style.textContent = ".eg-demo-wizard-backdrop{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;background:rgba(25,23,52,.54);backdrop-filter:blur(8px)}.eg-demo-wizard{width:min(700px,100%);max-height:92vh;overflow:auto;border:1px solid #e5e0f5;border-radius:26px;background:linear-gradient(145deg,#fff 0%,#fbfaff 62%,#f1f8f2 100%);box-shadow:0 30px 100px rgba(20,16,54,.28);padding:clamp(22px,4vw,36px);color:#29294c;font-family:Aptos,Inter,system-ui,sans-serif}.eg-demo-wizard .kicker{display:inline-flex;gap:8px;align-items:center;padding:7px 11px;border-radius:999px;background:#efedff;color:#5143ad;font-size:11px;font-weight:850;letter-spacing:.12em;text-transform:uppercase}.eg-demo-wizard h2{font-size:clamp(26px,4vw,36px);line-height:1.08;letter-spacing:-.035em;margin:16px 0 10px;color:#27264f}.eg-demo-wizard p{color:#6d6b84;line-height:1.6}.eg-demo-wizard .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0}.eg-demo-wizard .tile{padding:14px;border:1px solid #e5e1f0;border-radius:15px;background:#fff}.eg-demo-wizard .tile b{display:block;font-size:18px;color:#39336f}.eg-demo-wizard .tile span{display:block;font-size:12px;color:#77738c;margin-top:4px}.eg-demo-wizard .field{display:grid;gap:7px;margin:14px 0}.eg-demo-wizard label{font-size:13px;font-weight:750;color:#383653}.eg-demo-wizard input[type=text]{width:100%;box-sizing:border-box;border:1px solid #dcd7ec;border-radius:12px;padding:13px;font:inherit}.eg-demo-wizard .check{display:flex;align-items:flex-start;gap:10px;padding:13px;border:1px solid #e4e0ee;background:#fff;border-radius:13px;margin:12px 0}.eg-demo-wizard .check input{margin-top:3px;accent-color:#5c4cc2}.eg-demo-wizard .actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.eg-demo-wizard button{border:0;border-radius:12px;padding:12px 17px;font:inherit;font-weight:800;cursor:pointer}.eg-demo-wizard .primary{background:#5143ad;color:#fff;box-shadow:0 8px 18px #5143ad2e}.eg-demo-wizard .secondary{background:#f0eef8;color:#5143ad}.eg-demo-wizard .status{padding:12px 14px;border-radius:12px;background:#f1f0fa;color:#49436f;font-size:13px;margin-top:12px}.eg-demo-wizard .status.ok{background:#eef8f0;color:#28623b}.eg-demo-wizard .status.error{background:#fff0f0;color:#982a36}@media(max-width:560px){.eg-demo-wizard .tiles{grid-template-columns:1fr}.eg-demo-wizard .actions button{width:100%}}";
    document.head.appendChild(style);
    const backdrop = document.createElement("div"); backdrop.className = "eg-demo-wizard-backdrop";
    backdrop.innerHTML = '<section class="eg-demo-wizard" role="dialog" aria-modal="true" aria-labelledby="egDemoWizardTitle"><div class="kicker">✦ Platform Admin · Demo setup</div><h2 id="egDemoWizardTitle">Let’s make your first institution demo feel alive.</h2><p>Prepare a complete sample school with realistic academic structure, staff, learners, department leadership and sample assessments. You can explore each role from the workspace switcher. All roles are previewed from your Platform Admin session.</p><div class="tiles"><div class="tile"><b>5 branches</b><span>One connected school network</span></div><div class="tile"><b>200 students</b><span>20 per department in each branch</span></div><div class="tile"><b>Role-based demo</b><span>Staff, parents and learner activity</span></div></div><div class="field"><label for="egDemoInstitutionName">Institution name</label><input id="egDemoInstitutionName" type="text" maxlength="80" value="Northstar Academy · Demo"></div><label class="check"><input id="egDemoActivity" type="checkbox" checked><span><b>Include student exam activity</b><br><small>Show completed tests, scores and learning progress in the Student experience.</small></span></label><p><small>We’re creating temporary demo data for this Platform Admin session. It will be cleared when you sign out. No existing institution or learner data will be changed.</small></p><div id="egDemoWizardStatus" class="status" role="status">Ready when you are.</div><div class="actions"><button class="primary" id="egDemoCreate">Create demo workspace</button><button class="secondary" id="egDemoSkip">Not now</button></div></section>';
    document.body.appendChild(backdrop);
    const status = backdrop.querySelector("#egDemoWizardStatus"), createButton = backdrop.querySelector("#egDemoCreate");
    let ready = false;
    backdrop.querySelector("#egDemoSkip").addEventListener("click",()=>{if(ready){sessionStorage.removeItem("examguru_demo_wizard_skipped_v2");location.reload();return;}sessionStorage.setItem("examguru_demo_wizard_skipped_v2","1");backdrop.remove();});
    createButton.addEventListener("click",()=>{
      if(ready){sessionStorage.removeItem("examguru_demo_wizard_skipped_v2");location.reload();return;}
      createButton.disabled = true; status.className = "status"; status.textContent = "Creating your demo data and preparing the role workspaces…";
      try {
        const result = create({source:"platform-admin",institutionName:backdrop.querySelector("#egDemoInstitutionName").value,includeStudentActivity:backdrop.querySelector("#egDemoActivity").checked});
        status.className = "status ok";
        status.textContent = "Your demo workspace is ready: "+result.counts.branches+" campuses, "+result.counts.students+" students, "+result.counts.teachers+" teaching staff, "+result.counts.hods+" HODs, "+result.counts.nonTeachingStaff+" non-teaching staff, "+result.counts.timetableSessions+" timetable sessions, "+result.counts.workloadProfiles+" workload profiles, "+result.counts.leaveRequests+" leave requests and "+result.counts.studentAttempts+" completed student tests.";
        ready = true;
        createButton.textContent = "Open demo workspaces";
        createButton.disabled = false;
        backdrop.querySelector("#egDemoSkip").textContent = "Continue to Platform Admin";
      } catch (error) {
        createButton.disabled = false; status.className = "status error"; status.textContent = error.message || "We could not prepare the demo workspace. Please retry.";
      }
    });
  }
  const api = Object.freeze({create,cleanup,cleanupOnLogout,ensurePrincipalAccounts,previewOptions,readManifest,isPlatformAdmin,orphanDemoInstitutions,cleanupOrphanDemoInstitutions});
  window.ExamGuruDemoEnvironment = api;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",mountWizard,{once:true});
  else mountWizard();
})();
