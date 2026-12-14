"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const css=fs.readFileSync(path.join(root,"css/udbhava-p2-page-theme.css"),"utf8");
const shell=fs.readFileSync(path.join(root,"js/app-shell.js"),"utf8");
const required=[
  "body.eg-theme-dark .learning-header",
  "body.eg-theme-dark.c10-shell-ready .io-wrap .panel",
  "body.eg-theme-dark.udbhava-studio-page .admin-panel",
  "body.eg-theme-dark.udbhava-admin-page .admin-panel",
  "body.c10-shell-ready .admin-form-grid",
  "@media(max-width:640px)"
];
for(const selector of required) assert.ok(css.includes(selector),"Missing P2 theme coverage: "+selector);
assert.ok(css.includes("box-sizing:border-box"),"Page controls must use border-box sizing");
assert.ok(css.includes("grid-template-columns:minmax(0,1fr)"),"Mobile form grids must collapse to one safe column");
const p1=shell.indexOf("ensureP1FormsStyle();");
const p2=shell.indexOf("ensureP2PageThemeStyle();");
assert.ok(p1>=0&&p2>p1,"P2 page reconciliation must load after P1 shared form accessibility");
assert.match(shell,/udbhava-p2-page-theme\.css\?v=20261215-p2-page-theme-v1/);
console.log("P2 page theme and responsive form regression checks passed.");
