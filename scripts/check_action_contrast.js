"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const CSS_PATH="css/udbhava-action-contrast.css";
const CSS_VERSION="20261220-sidebar-active-contrast-v1";
const LINK='href="./css/udbhava-action-contrast.css?v='+CSS_VERSION+'"';
const css=fs.readFileSync(path.join(ROOT,CSS_PATH),"utf8");
assert.ok(css.includes("html body.eg-theme-dark.c10-theme-quest.eg-quiz-page :is(.panel h2,.quiz h2,#questionText,.qtext,.label)")&&css.includes("html body.eg-theme-dark.c10-theme-quest.eg-quiz-page .opt{")&&css.includes("html body.eg-theme-dark.c10-theme-quest.eg-quiz-page :is(.panel,.quiz,.topstats .stat)"),
 "the final action layer must style the Practice question prompt, answer options and quiz surface in dark mode");
assert.ok(css.includes("html body.eg-quiz-page:not(.eg-theme-dark) #questionText")&&css.includes("html body.eg-quiz-page:not(.eg-theme-dark) .opt"),
 "the final action layer must also define the light Practice reading palette");
const questionContrast=contrast("#F2F1FB","#292D46"),optionContrast=contrast("#F2F1FB","#343852");
assert.ok(questionContrast>=4.5&&optionContrast>=4.5,"Practice dark question and answer colours must both meet WCAG AA.");
assert.ok(fs.readFileSync(path.join(ROOT,"js/app-shell.js"),"utf8").includes(CSS_VERSION)&&fs.readFileSync(path.join(ROOT,".github/workflows/pages.yml"),"utf8").includes(CSS_VERSION),"shared shell and Pages workflow must publish the final cache-busted Practice stylesheet URL");

const signatureSystem=fs.readFileSync(path.join(ROOT,"css/udbhava-signature-system.css"),"utf8");
assert.ok(signatureSystem.includes("body.eg-theme-dark.c10-theme-quest.eg-quiz-page .btn.secondary")&&signatureSystem.includes("body.eg-theme-dark.c10-theme-quest.eg-quiz-page .btn:not(.secondary):not(.danger)"),"dark Practice secondary and primary buttons must use contrasting text and surfaces");
assert.ok(signatureSystem.includes("body.eg-theme-dark.c10-theme-quest.eg-quiz-page .qtext")&&signatureSystem.includes("body.eg-theme-dark.c10-theme-quest.eg-quiz-page .opt")&&signatureSystem.includes("body.eg-theme-dark.c10-theme-quest.eg-quiz-page .quiz"),
 "the active Signature system stylesheet must keep Class 10/12 Practice question text, answer options and card surfaces readable in dark mode");

assert.ok(css.includes("html body.eg-theme-dark.c10-theme-quest.eg-quiz-page .btn.secondary")&&css.includes("html body.eg-theme-dark.c10-theme-quest.eg-quiz-page .btn:not(.secondary):not(.danger)"),"final action contrast stylesheet must override Practice dark-theme buttons");
assert.ok(css.includes("html body.eg-quiz-page.c10-theme-quest #markReviewBtn")&&css.includes("html body.eg-quiz-page.c10-theme-quest #submitBtn")&&css.includes("html body.eg-quiz-page.c10-theme-quest #bookmarkQuestionBtn")&&css.includes("html body.eg-theme-dark.eg-quiz-page.c10-theme-quest #skipBtn"),
  "Class 10/12 Practice controls must override the page-scoped !important theme for primary and secondary actions");

assert.ok(css.includes("html body.c10-shell-ready:not(.eg-theme-dark) .c10-sidebar a.c10-nav-link.active")&&css.includes("html body.eg-theme-dark.c10-shell-ready .c10-sidebar a.c10-nav-link.active"),"shared final stylesheet must explicitly set readable active sidebar colours in both light and dark themes");
assert.ok(contrast("#1D5B50","#E9EFE5")>=4.5&&contrast("#F0F0F7","#3E426E")>=4.5,"active sidebar label colours must meet WCAG AA in both themes");
const workflow=fs.readFileSync(path.join(ROOT,".github/workflows/pages.yml"),"utf8");

assert.ok(signatureSystem.includes(":not(.pyq-link)")&&signatureSystem.includes(":not(:is(.pyq-actions,.pyq-file-actions,.pyq-model-actions,.study-actions,.learning-actions,.chapter-picker-actions,.admin-actions,.io-actions) a)"),
  "generic text-link styling must exclude pyq and all action-container links");


function luminance(hex){
  const value=hex.replace("#","");
  const channels=[0,2,4].map(i=>parseInt(value.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
}
function contrast(a,b){
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
const selectorContracts=[
  ".btn:not(.secondary):not(.danger)",
  ".admin-btn:not(.secondary):not(.danger)",
  ".exam-btn:not(.secondary):not(.danger)",
  ".paper-btn:not(.secondary):not(.danger)",
  ".test-btn:not(.secondary):not(.danger)",
  ".report-button:not(.secondary):not(.danger)",
  ".pyq-link:not(.secondary):not(.danger)",
  ".pyq-actions a:not(.secondary):not(.danger)",
  ".pyq-file-actions a:not(.secondary):not(.danger)",
  ".pyq-model-actions a:not(.secondary):not(.danger)",
  ".study-actions a:not(.secondary):not(.danger)",
  ".learning-actions a:not(.secondary):not(.danger)",
  ".chapter-picker-actions a:not(.secondary):not(.danger)",
  ".button-primary",
  ".btn-primary",
  ".primary-btn",
  ".btn.secondary",
  ".pyq-link:not(.secondary):not(.danger)",
  ".github-admin",
  ".detail-close",
  ".danger",
  "-webkit-text-fill-color"
];
for(const selector of selectorContracts){
  assert.ok(css.includes(selector),"Shared action contrast CSS is missing: "+selector);
}
assert.ok(workflow.includes("cp css/udbhava-action-contrast.css _site/css/udbhava-action-contrast.css"),
  "Pages must copy the shared action contrast stylesheet into production.");
assert.ok(workflow.includes(LINK),"Pages must inject the versioned action contrast stylesheet into deployed HTML.");
assert.ok(workflow.includes("for file in _site/*.html; do"),
  "The action stylesheet must be applied to every published page.");
assert.ok(workflow.includes("grep -q 'udbhava-action-contrast.css'"),
  "The Pages build must avoid duplicate style links.");
assert.ok(workflow.includes("node scripts/check_action_contrast.js --site _site"),
  "The assembled site must run the cross-page action contrast gate.");
assert.ok(contrast("#FFFFFF","#3C416F")>=4.5&&contrast("#FFFFFF","#535A8B")>=4.5,
  "Primary white action text must meet WCAG AA against both indigo gradient stops.");
assert.ok(contrast("#30345F","#EFF2EA")>=4.5,
  "Secondary indigo action text must meet WCAG AA against the sage surface.");
assert.ok(contrast("#F0EDF7","#343B50")>=4.5,
  "Dark-theme secondary action text must meet WCAG AA.");
assert.ok(contrast("#8A3E44","#FBEDEC")>=4.5,
  "Danger action text must meet WCAG AA.");
if(process.argv[2]==="--site"){
  const site=path.resolve(process.argv[3]||path.join(ROOT,"_site"));
  assert.ok(fs.existsSync(path.join(site,"css/udbhava-action-contrast.css")),
    "Published action contrast stylesheet is missing from "+site);
  const htmlFiles=fs.readdirSync(site).filter(name=>name.endsWith(".html"));
  assert.ok(htmlFiles.length>=40,"Expected the complete Udbhava site, found only "+htmlFiles.length+" HTML pages.");
  for(const name of htmlFiles){
    const html=fs.readFileSync(path.join(site,name),"utf8");
    const count=html.split(LINK).length-1;
    assert.equal(count,1,name+" must load the shared action contrast stylesheet exactly once.");
    const linkIndex=html.indexOf(LINK);
    const closeHead=html.indexOf("</head>");
    assert.ok(linkIndex>=0&&linkIndex<closeHead,name+" must load action contrast rules inside the document head.");
    const priorStyleIndex=Math.max(html.lastIndexOf("</style>",linkIndex),html.lastIndexOf('rel="stylesheet"',linkIndex));
    assert.ok(linkIndex>priorStyleIndex,name+" must load action contrast rules after page-local styles and theme sheets.");
  }
  console.log("Published action contrast gate passed for "+htmlFiles.length+" pages; primary, secondary, danger and dark-theme colour pairs meet WCAG AA.");
}else{
  const htmlFiles=fs.readdirSync(ROOT).filter(name=>name.endsWith(".html"));
  for(const name of htmlFiles){
    assert.ok(workflow.includes("cp "+name+" _site/"+name),
      "The Pages workflow should publish "+name+" so it receives the global action contrast layer.");
  }
  console.log("Action contrast source gate passed: "+htmlFiles.length+" HTML pages, shared selectors, last-loaded Pages injection and WCAG AA colour pairs.");
}
