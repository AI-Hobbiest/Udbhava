"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const database = JSON.parse(fs.readFileSync("data/student-accounts.json", "utf8"));
const family = JSON.parse(fs.readFileSync("data/family-access.json", "utf8"));
const auth = fs.readFileSync("js/student-auth.js", "utf8");
const demoAuth = fs.readFileSync("js/demo-institution-accounts.js", "utf8");
const shell = fs.readFileSync("js/app-shell.js", "utf8");
const pageAccess = fs.readFileSync("js/page-access.js", "utf8");
const loginFlow = fs.readFileSync("js/login-page.js", "utf8");
const authorization = fs.readFileSync("js/domain/authorization.js", "utf8");
const adminTool = fs.readFileSync("js/static-account-admin.js", "utf8");
const profile = fs.readFileSync("profile.html", "utf8");
const loginPage = fs.readFileSync("index.html", "utf8");
const admin = fs.readFileSync("admin.html", "utf8");
const workflow = fs.readFileSync(".github/workflows/pages.yml", "utf8");
const manager = fs.readFileSync("js/profile-manager.js", "utf8");
assert.equal(database.kind, "c10-student-accounts");
assert.equal(database.schemaVersion, 1);
assert.equal(database.kdf, "PBKDF2-SHA-256");
// Preserve the original pilot accounts, CLAT practice account and newly enrolled Class 12 learner.
assert.equal(database.accounts.length, 7, "preserve all existing student accounts");
const expectedAccounts = [
  ["hamsini", "3"],
  ["jp10", "10"],
  ["c6pilot", "6"],
  ["srivatsav", "6"],
  ["sonaakshi", "10"],
  ["akshaya", "CLAT"],
  ["yashc12-jai", "12"]
];
for (const [username, classId] of expectedAccounts) {
  const testAccount = database.accounts.find(account => account.username === username);
  assert.ok(testAccount, "Expected pilot account should remain available: " + username);
  assert.equal(String(testAccount.classId), classId, "Class assignment should match for " + username);
  assert.equal(testAccount.active, true);
  assert.equal(testAccount.validUntil, "2027-05-31", "all actual student accounts must have an enforced validity date");
  assert.ok(testAccount.studentId && testAccount.studentId.startsWith("student-"), "student account must have a stable local-data owner ID");
  assert.ok(testAccount.salt && testAccount.passwordHash && Number(testAccount.iterations) >= 10000,
    "test account must use a salted password hash");
}
assert.ok(auth.includes('name: "PBKDF2"') && auth.includes('hash: "SHA-256"'));
assert.ok(auth.includes("window.C10StudentAuth"));
assert.ok(auth.includes("function validityError") && auth.includes("Your account validity expired on"), "actual student login must show a specific expiry message");
assert.ok(auth.includes("scheduleValidityExpiry") && auth.includes("window.location.replace(\"./index.html\")"), "active actual student sessions must be ended when validity expires");
assert.ok(auth.includes("udbhava_actual_expired_notice_v1"), "expired actual sessions must be logged out and shown an expiry notice");
assert.ok(loginFlow.includes("udbhava_actual_expired_notice_v1"), "login page must display the specific actual account expiry notice");
assert.ok(loginFlow.includes("noExpiry:isLegacyAdmin"), "the personal Platform Admin account is explicitly non-expiring while the synthetic demo admin is not exempt");
assert.ok(auth.includes("loadFamilyDatabase") && auth.includes("getLinkedChildren"));
assert.ok(auth.includes('demo.role==="parent"') && auth.includes("demoLinkedChildren(current)"),
  "demo Parent sessions restore through the same family dashboard and resolve institution guardian links");
assert.ok(demoAuth.includes('school_admin:"school_admin"') &&
  demoAuth.includes('teacher_hod:"teacher"') && demoAuth.includes('teacher:"teacher"') &&
  demoAuth.includes('student:"student"') && demoAuth.includes('parent:"parent"') &&
  demoAuth.includes('principal:"principal"') && demoAuth.includes('institution_viewer:"institution_viewer"'),
  "all seven institution demo personas are mapped to their supported IAM roles");
assert.ok(demoAuth.includes("tenant.data.linkGuardian") && demoAuth.includes("linkedStudentUsername"),
  "Parent demo memberships are linked to an existing student, with an optional explicit student username");
assert.ok(demoAuth.includes('institution_viewer:"institution_viewer"') &&
  demoAuth.includes('principal:"principal"') && demoAuth.includes('linkedChildren:isParent?'),
  "Principal, Parent and Institution Viewer receive role-specific demo sessions");
assert.ok(shell.includes('demo.role==="parent"') &&
  shell.includes('"institution_viewer"].includes(demo.institutionRole)') &&
  shell.includes("demo.noExpiry!==true"),
  "shared app shell restores Parent and Institution Viewer sessions, including no-expiry sessions");
assert.ok(loginFlow.includes('activeDemoSession.role==="parent"?"./parent.html"'),
  "returning Parent demo sessions reopen the Parent dashboard");
assert.ok(pageAccess.includes('demo.role==="parent"') &&
  pageAccess.includes('"principal","teacher","hod","institution_viewer","parent","student"'),
  "Parent sign-in and Principal preview routes pass page access");
assert.ok(authorization.includes('principal: new Set(['),
  "Principal has explicit read-only authorization permissions");
assert.ok(loginPage.includes('<h2 id="loginTitle">Sign in to Udbhava</h2>'), "shared sign-in page must use a role-neutral Udbhava title");
assert.ok(loginPage.includes("Udbhava will identify your account and open the right workspace automatically."), "shared sign-in page must explain automatic role-based routing");
assert.ok(loginPage.includes("Students, parents and administrators all use this same sign-in page."), "all account types must share one login page");
assert.ok(!loginPage.includes("Student &amp; Parent sign in"), "login page must not be role-specific");
assert.ok(!loginPage.includes("Temporary MVP admin sign-in only"), "admin-only warning must not appear on shared login");
assert.equal(family.kind, "c10-family-access");
assert.ok(Array.isArray(family.parents) && Array.isArray(family.parentStudentLinks));
assert.ok(adminTool.includes("passwordHash: await hashPassword(password, salt)"));
assert.ok(adminTool.includes("validUntil") && adminTool.includes("updateStudentValidity"), "actual account creation and renewal must carry validity dates");
assert.ok(admin.includes('id="staticAccountExpiry"') && admin.includes('id="manageStaticAccountExpiry"') && admin.includes('id="updateStaticAccountExpiryBtn"'), "Admin UI must collect and renew actual account validity");
assert.ok(adminTool.includes('anchor.download = "student-accounts.json"'));
assert.ok(profile.includes('./js/student-auth.js'));
assert.ok(!profile.includes('./js/api-config.js') && !profile.includes('./js/api-client.js'));
assert.ok(profile.includes('id="studentLoginUsername"') && profile.includes('id="studentLoginPassword"'));
assert.ok(manager.includes("Progress stays in this browser"));
for (const id of ["createStaticAccountBtn","resetStaticAccountBtn","staticAccountTempPassword","staticAccountsTable"]) {
  assert.ok(admin.includes('id="' + id + '"'), "Admin account tool missing " + id);
}
assert.ok(admin.includes("not secure authentication"));
assert.ok(admin.includes('id="familyAccessPanel"'));
assert.ok(admin.includes('id="familyParentSelect"') && admin.includes('id="familyChildrenSelect"'));
assert.ok(admin.includes("./js/family-access-admin.js"));
assert.ok(workflow.includes("cp js/student-auth.js _site/js/student-auth.js"));
assert.ok(workflow.includes("cp js/static-account-admin.js _site/js/static-account-admin.js"));
assert.ok(workflow.includes("cp js/family-access-admin.js _site/js/family-access-admin.js"));
assert.ok(workflow.includes("cp js/parent-dashboard.js _site/js/parent-dashboard.js"));
assert.ok(workflow.includes("parent.html _site/parent.html"));
assert.ok(!workflow.includes("prepare_public_demo.py --site-root _site"),
  "production artifact must never be replaced with synthetic demo accounts");
assert.ok(workflow.includes("prepare_public_demo.py --site-root _staging"),
  "only the staging copy may be sanitised to synthetic demo accounts");
assert.ok(workflow.includes("Production account artifact validated"),
  "production deployment must validate canonical student/family accounts and admin verifier");
assert.ok(workflow.includes("Staging account artifact validated"),
  "staging deployment must validate synthetic-only accounts and disabled legacy admin");
console.log("Static account and Family Mode contract tests passed: seven student accounts including the CLAT pilot, stable student IDs, salted PBKDF2 hashes, parent relationship file, Admin mapping controls, local-only login and Pages assets.");
