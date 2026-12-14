"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("js/demo-environment.js", "utf8");
const shell = fs.readFileSync("js/app-shell.js", "utf8");
const iamSource = fs.readFileSync("js/iam-local-store.js", "utf8");
const dataSource = fs.readFileSync("js/institution-data-store.js", "utf8");
const contentSource = fs.readFileSync("js/institution-content-store.js", "utf8");
const parentPage = fs.readFileSync("js/parent-dashboard.js", "utf8");
const demoPage = fs.readFileSync("platform-demo-management.html", "utf8");
const local = new Map(), session = new Map(), storeRows = new Map();
const localStorage = {
  getItem:key=>local.has(key)?local.get(key):null,
  setItem:(key,value)=>local.set(key,String(value)),
  removeItem:key=>local.delete(key)
};
const sessionStorage = {
  getItem:key=>session.has(key)?session.get(key):null,
  setItem:(key,value)=>session.set(key,String(value)),
  removeItem:key=>session.delete(key)
};
localStorage.setItem("examguru_m7_local_demos_v1",JSON.stringify([{demoId:"OLD-GENERIC-DEMO"}]));
localStorage.setItem("examguru_m7_local_demo_audit_v1",JSON.stringify([{demoId:"OLD-GENERIC-DEMO",action:"created"}]));
const clone = value => JSON.parse(JSON.stringify(value));
const state = {institutions:[{institutionId:"INST-CLIENT-01",name:"Client School",institutionType:"school",status:"active"}],users:[{userId:"USR-CLIENT-01",username:"client.admin@school.test",displayName:"Client Admin",status:"active",roles:[{role:"school_admin",institutionId:"INST-CLIENT-01",membershipId:"CLIENT-MEMBER-01"}]}]};
const institutionData = {};
let currentInstitution = "";
let sequence = 0;
const iam = {
  key:"examguru_iam_local_v1",
  allUsers:()=>clone(state.users),
  findInstitution:id=>state.institutions.find(x=>x.institutionId===id)||null,
  findUser:id=>state.users.find(x=>x.userId===id||x.username.toLowerCase()===String(id||"").toLowerCase())||null,
  assignRole(userId,role,institutionId){const user=state.users.find(x=>x.userId===userId);user.roles.push({role,institutionId,membershipId:"MEM-"+(++sequence)});persistIam();return clone(user);},
  institutions:()=>state.institutions.filter(x=>x.status==="active"),
  createInstitution({name,institutionType}) {
    const item={institutionId:"INST-DEMO-"+(++sequence),name,institutionType,status:"active"};
    state.institutions.push(item);persistIam();return item;
  },
  markDemoEnvironment(institutionId,environmentId){const item=state.institutions.find(x=>x.institutionId===institutionId);item.demoEnvironmentId=environmentId;persistIam();return item;},
  removeDemoEnvironment(institutionId,environmentId,userIds=[]){const item=state.institutions.find(x=>x.institutionId===institutionId);if(!item||item.demoEnvironmentId!==environmentId)return false;state.institutions=state.institutions.filter(x=>x.institutionId!==institutionId);const ids=new Set(userIds);state.users=state.users.filter(x=>!ids.has(x.userId));persistIam();return true;},
  createUser({username,displayName,roles,classId,branchId}) {
    const clean=String(username||"").trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)&&!/^[a-z0-9._-]{3,32}$/i.test(clean))throw Error("Invalid username");
    if(state.users.some(x=>x.username===clean))throw Error("Duplicate username");
    const normalized=roles.map(r=>{
      if(r.branchId&&!institutionData[currentInstitution]?.branches?.some(x=>x.branchId===r.branchId))throw Error("Account branch must belong to its institution");
      if(r.role==="student"&&(!classId||!institutionData[currentInstitution]?.classes?.some(x=>x.classId===classId)))throw Error("Student account needs an existing class");
      return {...r,membershipId:"MEM-"+(++sequence),classId:r.role==="student"?classId:null,branchId:branchId||null};
    });
    const user={userId:"USR-"+(++sequence),username:clean,displayName,status:"active",roles:normalized};
    state.users.push(user);persistIam();return clone(user);
  }
};
function persistIam(){localStorage.setItem(iam.key,JSON.stringify(state));}
const data = {
  key:"examguru_institution_data_v1",
  setInstitution(id){currentInstitution=id;sessionStorage.setItem("examguru_active_institution_v1",id);institutionData[id] ||= {branches:[],grades:[],subjects:[],classes:[],departments:[],assignments:[],enrolments:[],guardianLinks:[],studentProfiles:[],staffProfiles:[]};persistData();},
  createBranch(name,code){const x={branchId:"BR-"+(++sequence),name,code};institutionData[currentInstitution].branches.push(x);persistData();return x;},
  createGrade(name,code){const x={gradeId:"GR-"+(++sequence),name,code};institutionData[currentInstitution].grades.push(x);persistData();return x;},
  createSubject(name,code){const x={subjectId:"SUB-"+(++sequence),name,code};institutionData[currentInstitution].subjects.push(x);persistData();return x;},
  createClass(args){const x={...args,classId:"CLS-"+(++sequence),status:"active"};institutionData[currentInstitution].classes.push(x);persistData();return x;},
  createDepartment(name,code){const x={departmentId:"DEP-"+(++sequence),name,code,memberIds:[],classIds:[],status:"active"};institutionData[currentInstitution].departments.push(x);persistData();return x;},
  addDepartmentMember(id,membershipId){institutionData[currentInstitution].departments.find(x=>x.departmentId===id).memberIds.push(membershipId);persistData();},
  setDepartmentClasses(id,classIds){institutionData[currentInstitution].departments.find(x=>x.departmentId===id).classIds=classIds;persistData();},
  appointHod(id,membershipId){institutionData[currentInstitution].departments.find(x=>x.departmentId===id).hodMembershipId=membershipId;persistData();},
  enrolStudent(args){institutionData[currentInstitution].enrolments.push(args);persistData();},
  assignTeacher(args){institutionData[currentInstitution].assignments.push(args);persistData();},
  linkGuardian(args){institutionData[currentInstitution].guardianLinks.push(args);persistData();},
  saveStudentProfile(args){institutionData[currentInstitution].studentProfiles.push(args);persistData();return args;},
  saveStaffProfile(args){institutionData[currentInstitution].staffProfiles.push(args);persistData();return args;},
  getStateFor(id){return clone(institutionData[id]||{});},
  removeDemoEnvironment(id,environmentId){if(state.institutions.find(x=>x.institutionId===id)?.demoEnvironmentId!==environmentId)return false;delete institutionData[id];persistData();return true;}
};
function persistData(){localStorage.setItem(data.key,JSON.stringify({schemaVersion:1,institutions:clone(institutionData)}));}
const content = {
  saveBank:()=>({bankId:"BANK-"+(++sequence)}),
  publish:()=>{if(sessionStorage.getItem("examguru_rbac_test_role_v1")!=="school_admin")throw Error("Institution Admin context required to publish demo content");return true;},
  savePapers:rows=>rows.map(row=>({...row})),
  removeDemoEnvironment:(id,environmentId)=>{if(state.institutions.find(x=>x.institutionId===id)?.demoEnvironmentId!==environmentId)return false;const store=storage.createLocalStore({kind:"institution-content",recordId:"all",studentId:"",defaults:()=>({schemaVersion:1,institutions:{}})});const root=store.load();delete root.institutions[id];store.save(root);return true;}
};
const storage = {
  createLocalStore(options) {
    const key=[options.kind,options.studentId||"",options.recordId].join(":");
    if(!storeRows.has(key))storeRows.set(key,clone(typeof options.defaults==="function"?options.defaults():options.defaults||{}));
    return {
      load:()=>clone(storeRows.get(key)),
      save:value=>{storeRows.set(key,clone(value));return {persisted:true};},
      clear:()=>storeRows.delete(key),
      storageKey:key
    };
  }
};
const window = {ExamGuruLocalIAM:iam,ExamGuruInstitutionData:data,ExamGuruInstitutionContent:content,C10Storage:storage,UdbhavaInstitutionDemoSeeder:{seedAcademicDemoData({institution}){const tenant=institutionData[institution.institutionId];tenant.timetable=Array.from({length:45},(_,index)=>({slotId:"DEMO-TT-"+index,status:"active"}));tenant.workloadLimits=Array.from({length:25},(_,index)=>({teacherMembershipId:"DEMO-WL-"+index}));tenant.leaveRequests=[{requestId:"DEMO-LEAVE-1",status:"pending"},{requestId:"DEMO-LEAVE-2",status:"approved"}];persistData();return {timetableSessions:45,facultyWithWorkload:25,leaveRequests:2};}}};
const document = {readyState:"loading",addEventListener(){}};
const location = {pathname:"/admin.html"};
sessionStorage.setItem("examguru_mvp_admin_session_v1",JSON.stringify({role:"admin",username:"demo.admin",demoAccount:true,rbacTestMode:"local-platform-admin"}));
vm.runInNewContext(source,{window,document,localStorage,sessionStorage,location,Date,Math,JSON,Set,Array,String,Number,Error});
assert.ok(shell.includes("examguru_demo_preview_user_id")&&shell.includes("cleanupOnLogout"),"role previews and sign-out cleanup are connected to the shared shell");
assert.ok(shell.includes("demo-student6@")&&shell.includes("demo-hod@")&&shell.includes("demo-viewer@"),"all institution demo roles are exposed in the workspace switcher");
assert.ok(shell.includes('auth.localTestMode&&auth.role!=="admin"?workspaceOptions.filter(w=>w.institutionId===auth.institutionId):workspaceOptions'),"institution role preview is restricted to its own institution");
assert.ok(parentPage.includes("examguru_demo_environments_v2"),"Parent preview uses its linked synthetic learners");
assert.ok(demoPage.includes("same username, institution, branch and student class-assignment checks"),"demo account creation explains standard account validation");
const api=window.ExamGuruDemoEnvironment;
assert.ok(api,"Demo environment service is registered");
assert.equal(api.isPlatformAdmin(),true,"synthetic public demo administrator is recognized as Platform Admin");
state.institutions.push({institutionId:"INST-LOCAL-OLD-DEMO-01",name:"Old Academy · Demo",institutionType:"school",status:"active"});
state.users.push({userId:"USR-OLD-DEMO-PRINCIPAL",username:"demo.principal.old@examguru.demo",displayName:"Old Demo Principal",status:"active",roles:[{role:"principal",institutionId:"INST-LOCAL-OLD-DEMO-01",membershipId:"OLD-MEMBERSHIP"}]});
institutionData["INST-LOCAL-OLD-DEMO-01"]={branches:[],classes:[],departments:[]};
const orphanRows=api.orphanDemoInstitutions();
assert.equal(orphanRows.length,1,"only clearly marked local demo institutions with demo-only accounts are eligible for orphan cleanup");
assert.equal(orphanRows[0].principalCount,1);
assert.equal(api.cleanupOrphanDemoInstitutions(["INST-LOCAL-OLD-DEMO-01"]).principals,1,"orphan cleanup reports the Principal account removed");
assert.equal(state.institutions.some(x=>x.institutionId==="INST-LOCAL-OLD-DEMO-01"),false,"verified orphan demo institution is removed");
assert.equal(state.users.some(x=>x.userId==="USR-OLD-DEMO-PRINCIPAL"),false,"orphan demo Principal account is removed");
assert.equal(state.institutions.some(x=>x.institutionId==="INST-CLIENT-01"),true,"real client institution is protected during orphan cleanup");
assert.equal(state.users.some(x=>x.userId==="USR-CLIENT-01"),true,"real client account is protected during orphan cleanup");

assert.ok(shell.includes('admin.username==="demo.admin"&&admin.demoAccount===true'),"shared shell recognizes the synthetic demo administrator");
assert.ok(iamSource.includes('session.username==="demo.admin"&&session.demoAccount===true'),"IAM lifecycle accepts only the marked synthetic demo administrator");
assert.ok(dataSource.includes('session.username==="demo.admin"&&session.demoAccount===true'),"academic-data cleanup accepts the marked synthetic demo administrator");
assert.ok(contentSource.includes('session.username==="demo.admin"&&session.demoAccount===true'),"learning-content cleanup accepts the marked synthetic demo administrator");
assert.throws(()=>api.create({source:"demo-account"}),error=>/standard account-creation rules/.test(error.message),"demo-account creation requires explicit account-rule confirmation");
const created=api.create({source:"platform-admin",institutionName:"Northstar Academy · Demo",includeStudentActivity:true});
const institutionCountAfterFirstCreate=state.institutions.length;
const secondCreate=api.create({source:"platform-admin",institutionName:"A second accidental demo",includeStudentActivity:true});
assert.equal(secondCreate.environmentId,created.environmentId,"a second create request reuses the existing browser demo instead of creating another institution");
assert.equal(state.institutions.length,institutionCountAfterFirstCreate,"repeated demo creation does not add another institution");
assert.equal(created.counts.branches,5);
assert.equal(created.counts.classes,10);
assert.equal(created.counts.departments,10);
assert.equal(created.counts.students,200);
assert.equal(created.counts.teachers,30);
assert.equal(created.counts.hods,10);
assert.equal(created.counts.nonTeachingStaff,10);
assert.equal(created.counts.staff,50);
assert.equal(created.counts.parents,5);
assert.equal(created.counts.studentAttempts,2200);
assert.equal(created.accountRulesValidated,true);
assert.equal(sessionStorage.getItem("examguru_rbac_test_role_v1"),"platform_admin","Platform Admin context is restored after publishing sample content");
assert.equal(created.userIds.length,258,"Principal, all staff, parent and 200 student accounts are created through the institution account service");
assert.equal(created.accounts.students.length,200,"two hundred student profiles are created");
assert.equal(created.accounts.principal.role,"principal","Demo includes an explicitly assigned Principal membership");
assert.ok(created.userIds.includes(created.accounts.principal.userId),"Principal demo account is included in lifecycle cleanup");
assert.ok(api.previewOptions().some(option=>option.institutionRole==="principal"&&option.demoUserId===created.accounts.principal.userId),"Principal appears in the role preview switcher");
const legacy=api.readManifest().find(row=>row.environmentId===created.environmentId);
delete legacy.accounts.principal;
legacy.userIds=legacy.userIds.filter(id=>id!==created.accounts.principal.userId);
localStorage.setItem("examguru_demo_environments_v2",JSON.stringify([legacy]));
state.users=state.users.filter(user=>user.userId!==created.accounts.principal.userId);persistIam();
assert.equal(api.ensurePrincipalAccounts(),1,"Platform Admin upgrades an older demo environment to include Principal");
const upgraded=api.readManifest().find(row=>row.environmentId===created.environmentId);
assert.equal(upgraded.accounts.principal.role,"principal","Existing demo manifest is backfilled with the Principal membership");
assert.ok(upgraded.userIds.includes(upgraded.accounts.principal.userId),"Backfilled Principal is tracked for demo cleanup");
assert.equal(created.accounts.branches.length,5,"five branch profiles are created");
assert.equal(api.previewOptions().length,56,"Institution Admin, Principal, campus-scoped HODs and teachers, non-teaching staff, Viewer, Parent and Student previews are available");
assert.equal(data.getStateFor(created.institutionId).guardianLinks.length,200,"each demo learner is linked to a branch parent");
assert.equal(data.getStateFor(created.institutionId).studentProfiles.length,200,"every demo student has an editable master profile");
assert.equal(data.getStateFor(created.institutionId).staffProfiles.length,50,"every demo HOD, teacher and non-teaching staff member has an editable profile");
assert.equal(data.getStateFor(created.institutionId).departments.length,10,"each campus receives its own Science and Mathematics departments");
assert.ok(data.getStateFor(created.institutionId).departments.every(department=>department.memberIds.length===4&&department.hodMembershipId&&department.classIds.length===1),"each campus department has three teachers plus one HOD and its own class cohort");
assert.equal(data.getStateFor(created.institutionId).assignments.length,40,"each campus HOD and its three teachers are assigned within that campus");
assert.equal(created.accounts.nonTeachingStaff.length,10,"one non-teaching staff account exists per department and campus");
assert.equal(created.accounts.students.filter(student=>student.department==="Science").length,100,"Science cohorts contain 100 unique students");
assert.equal(created.counts.timetableSessions,45,"academic demo engine seeds timetable sessions");
assert.equal(created.counts.workloadProfiles,25,"academic demo engine seeds faculty workload profiles");
assert.equal(created.counts.leaveRequests,2,"academic demo engine seeds leave workflow examples");
assert.equal(created.accounts.students.filter(student=>student.department==="Mathematics").length,100,"Mathematics cohorts contain 100 unique students");
assert.ok([...storeRows.keys()].some(key=>key.includes(created.accounts.student6.studentId)),"student exam activity is stored under the demo learner scope");
const result=api.cleanupOnLogout();
assert.equal(result.removed,0,"Platform Admin sign-out preserves the one-time demo suite");
assert.equal(result.preserved,1);
assert.equal(api.readManifest().length,1,"the demo manifest survives sign-out");
assert.equal(state.institutions.some(x=>x.institutionId===created.institutionId),true,"the demo institution remains available on the next login");
assert.equal(api.create({source:"platform-admin"}).environmentId,created.environmentId,"the next login reuses the existing demo suite");
const removed=api.cleanup();
assert.equal(removed.removed,1,"explicit demo cleanup remains available to remove the suite");
assert.equal(api.readManifest().length,0);
assert.equal(localStorage.getItem("examguru_m7_local_demos_v1"),null,"explicit cleanup removes temporary demo account records");
assert.equal(localStorage.getItem("examguru_m7_local_demo_audit_v1"),null,"explicit cleanup removes temporary demo audit entries");
assert.equal(state.institutions.some(x=>x.institutionId===created.institutionId),false,"explicit cleanup removes the demo institution");
assert.equal(state.institutions.some(x=>x.institutionId==="INST-CLIENT-01"),true,"real client institution is preserved");
assert.equal(state.users.some(x=>created.userIds.includes(x.userId)),false,"explicit cleanup removes generated demo accounts");
assert.equal(state.users.some(x=>x.userId==="USR-CLIENT-01"),true,"real client accounts are preserved");
assert.equal([...storeRows.keys()].some(key=>key.includes("DEMO-STUDENT6-")||key.includes("DEMO-STUDENT10-")),false,"explicit cleanup clears demo learner exam and progress records");
console.log("Demo environment tests passed: Platform Admin setup, demo-account confirmation, seven valid role profiles, scoped student exam activity and sign-out cleanup.");
