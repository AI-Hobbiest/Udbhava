"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=path=>fs.readFileSync(path,"utf8");

const shell=read("js/app-shell.js");
const workflow=read(".github/workflows/pages.yml");
const studio=read("css/udbhava-signature-studio.css");
const admin=read("css/udbhava-signature-admin.css");

assert.ok(shell.includes('const studioSignatureRoutes=["admin.html","competitive-exams-admin.html"]'));
assert.ok(shell.includes('const adminSignatureRoutes=["admin.html","user-management.html","platform-entitlements.html","platform-demo-management.html"]'));
assert.ok(shell.includes('document.body.classList.add("udbhava-studio-page")'));
assert.ok(shell.includes('document.body.classList.add("udbhava-admin-page")'));
assert.ok(shell.includes('udbhava-signature-studio.css?v=20261219-mcq-theme-fix-v1'));
assert.ok(shell.includes('udbhava-signature-admin.css?v=20261208-people-directory-v1'));
assert.ok(shell.indexOf('loadSignatureRouteStyle("udbhavaSignatureStudioTheme"')<shell.indexOf('loadSignatureRouteStyle("udbhavaSignatureAdminTheme"'));

for(const file of ["admin.html","competitive-exams-admin.html","user-management.html","platform-entitlements.html","platform-demo-management.html"]){
  const html=read(file);
  assert.ok(html.includes("./js/app-shell.js"),file+" loads the shared route-aware shell");
}
assert.ok(studio.includes(".admin-panel[id^=\"tab-\"]"));
assert.ok(studio.includes('.admin-tab-button[data-tab="banks"]'));
assert.ok(studio.includes(".cbse-review-source")&&studio.includes(".admin-bank-selection"));
assert.ok(studio.includes("body.eg-theme-dark.udbhava-studio-page"));
assert.ok(studio.includes("@media(max-width:760px)"));
assert.ok(admin.includes(".admin-hero")&&admin.includes(".lms-admin-launch-card"));
assert.ok(admin.includes(".io-wrap")&&admin.includes(".wrap:not(.io-wrap)"));
assert.ok(admin.includes("body.eg-theme-dark.udbhava-admin-page"));
assert.ok(admin.includes("@media(max-width:700px)"));

for(const asset of [
  "css/udbhava-signature-studio.css",
  "css/udbhava-signature-admin.css"
]){
  assert.ok(workflow.includes("cp "+asset+" _site/"+asset),"Pages copies "+asset);
  assert.ok(workflow.includes("'"+asset+"'"),"Pages validates "+asset);
  assert.ok(workflow.includes("test -s _site/"+asset),"Pages checks non-empty "+asset);
}
assert.ok(workflow.includes("node tests/udbhava-studio-admin-signature.test.js"));
console.log("Udbhava Studio/Admin Signature tests passed: route isolation, light/dark styling, responsive coverage and Pages assets.");
