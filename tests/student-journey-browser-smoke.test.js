"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const http=require("node:http");
const path=require("node:path");
const {chromium}=require("playwright");
const ROOT=process.cwd();
const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".png":"image/png",".svg":"image/svg+xml",".ico":"image/x-icon"};
function startServer(){
 const server=http.createServer((req,res)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);}catch{res.writeHead(400).end("Bad request");return;}
  const relative=pathname==="/ "||pathname==="/"? "index.html":pathname.replace(/^\/+/, "");
  const sourceFile=path.resolve(ROOT,relative);
  const builtFile=path.resolve(ROOT,"_site",relative);
  if(sourceFile!==ROOT&&!sourceFile.startsWith(ROOT+path.sep)){res.writeHead(403).end("Forbidden");return;}
  const file=fs.existsSync(builtFile)?builtFile:sourceFile;
  fs.readFile(file,(error,data)=>{
   if(error){console.error("Student journey smoke server missing file:",relative,error.code);res.writeHead(404).end("Not found: "+relative);return;}
   let payload=data;
   if(path.extname(file).toLowerCase()===".html"){
    let html=data.toString("utf8");
    const actionTheme='<link rel="stylesheet" href="./css/udbhava-action-contrast.css?v=20261220-practice-secondary-final-v4">';
    if(!html.includes("udbhava-action-contrast.css"))html=html.split("</head>").join(actionTheme+"</head>");
    payload=Buffer.from(html,"utf8");
   }
   res.writeHead(200,{"Content-Type":MIME[path.extname(file).toLowerCase()]||"application/octet-stream","Cache-Control":"no-store"});
   res.end(payload);
  });
 });
 return new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",()=>resolve(server));});
}
async function prepareStudentPreview(context,classId){
 const script=`(()=>{
  const classId=${JSON.stringify(String(classId))};
  sessionStorage.setItem("examguru_mvp_admin_session_v1",JSON.stringify({
   role:"admin",username:"Jayaprakashganathe@gmail.com",rbacTestMode:"local-platform-admin"
  }));
  sessionStorage.setItem("examguru_rbac_test_role_v1","student");
  sessionStorage.setItem("examguru_preview_content_class_v1",classId);
 })();`;
 await context.addInitScript(script);
}
async function dashboardSmoke(browser,baseUrl){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await prepareStudentPreview(context,"10");
 const page=await context.newPage();page.setDefaultTimeout(60000);
 const errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.goto(baseUrl+"/dashboard.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.body.classList.contains("c10-shell-ready"));
 await page.waitForFunction(()=>{
  const el=document.querySelector("#assignedTestList");
  return !!el&&el.textContent.trim()!=="Checking for assigned tests…";
 });
 const summary=await page.evaluate(()=>{
  const grid=document.querySelector(".dash-stat-grid");
  const boxes=[...document.querySelectorAll(".dash-stat")].map(el=>{
   const rect=el.getBoundingClientRect();
   return{left:rect.left,right:rect.right,width:rect.width};
  });
  return{
   viewport:window.innerWidth,documentWidth:document.documentElement.scrollWidth,
   metricCount:boxes.length,metricColumns:getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length,
   metricBoxes:boxes,assignedText:document.querySelector("#assignedTestList").textContent.trim()
  };
 });
 assert.equal(summary.metricCount,4,"the dashboard must render all four learning metric cards");
 assert.equal(summary.metricColumns,2,"the 390px mobile dashboard must place metrics in two balanced columns");
 assert.ok(summary.documentWidth<=summary.viewport+2,"the learner dashboard must not overflow horizontally on mobile: "+JSON.stringify(summary));
 assert.ok(summary.metricBoxes.every(box=>box.width>0&&box.left>=-1&&box.right<=summary.viewport+1),"metric cards must remain inside the mobile viewport");
 assert.match(summary.assignedText,/No tests are assigned|assigned/i,"Student Preview must resolve the Assigned tests panel instead of leaving a spinner");
 await page.waitForFunction(()=>document.querySelectorAll("#subjectLaunchCards a").length>0||
  (document.querySelector("#subjectLaunchStatus")?.textContent||"").length>0);
 assert.ok(await page.locator("#subjectLaunchCards a").count()>0,"Class 10 Student Preview must render activated subject cards");
 await page.locator("#c10ThemeToggle").click();
 await page.waitForFunction(()=>document.body.classList.contains("eg-theme-dark"));
 const darkWidth=await page.evaluate(()=>document.documentElement.scrollWidth);
 assert.ok(darkWidth<=390+2,"dark theme must retain the same mobile width without horizontal overflow");
 assert.equal(errors.length,0,"dashboard browser errors: "+errors.join(" | "));
 await context.close();
 return{dashboard:"passed",mobileViewport:"390x844",metrics:summary.metricCount,assignedTests:summary.assignedText,darkTheme:"passed"};
}
async function pyqNavigationSmoke(browser,baseUrl){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await prepareStudentPreview(context,"12");
 const page=await context.newPage();page.setDefaultTimeout(60000);
 const errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.goto(baseUrl+"/dashboard.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.body.classList.contains("c10-shell-ready"));
 const pyqLink=page.locator("#class12PyqLaunch");
 await page.waitForFunction(()=>{const link=document.querySelector("#class12PyqLaunch");return !!link&&!link.hidden&&getComputedStyle(link).display!=="none";});
 assert.equal(await pyqLink.getAttribute("href"),"./pyq-library.html",
  "Class 12 dashboard PYQ shortcut must point to the shared supported PYQ library page");
 await pyqLink.click();
 await page.waitForFunction(()=>location.pathname.endsWith("/pyq-library.html"));
 await page.waitForFunction(()=>document.querySelector("#pyqCount")?.textContent.includes("Class 12"));
 const result=await page.evaluate(()=>({
  count:document.querySelector("#pyqCount")?.textContent||"",
  items:document.querySelectorAll("#pyqList .pyq-item").length,
  listText:document.querySelector("#pyqList")?.textContent||"",
  title:document.title
 }));
 assert.ok(result.items>0,"Class 12 PYQ page must render paper records after following the dashboard shortcut: "+JSON.stringify(result));
 assert.match(result.count,/Class 12/);
 assert.equal(errors.length,0,"PYQ navigation browser errors: "+errors.join(" | "));
 await context.close();
 return{dashboardPYQ:"passed",destination:"pyq-library.html",class12Records:result.items};
}
async function class10PyqPackageLinksSmoke(browser,baseUrl){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await prepareStudentPreview(context,"10");
 const page=await context.newPage();page.setDefaultTimeout(60000);
 const errors=[],manifestRequests=[];
 page.on("pageerror",error=>errors.push(error.message));
 page.on("request",request=>{if(request.url().includes("cbse-class10-pyq-files.json"))manifestRequests.push(request.url());});
 await page.goto(baseUrl+"/pyq-library.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.body.classList.contains("c10-shell-ready"));
 await page.waitForFunction(()=>document.querySelector("#pyqCount")?.textContent.includes("Class 10"));
 await page.locator("#pyqSubject").selectOption("english");
 await page.locator("#pyqYear").selectOption("2026");
 await page.locator("#pyqExam").selectOption("Main Board");
 const expected=JSON.parse(fs.readFileSync(path.join(ROOT,"data/cbse-class10-pyq.json"),"utf8"))
  .records.find(item=>item.id==="2026-main-board-english");
 assert.ok(expected,"the Class 10 English 2026 Main Board catalogue record must exist");
 const card=page.locator("#pyqList .pyq-item").filter({hasText:"English Language & Literature"}).filter({hasText:"2026 · Main Board"});
 assert.equal(await card.count(),1,"the Class 10 English Main Board record must render exactly once");
 const actions=await card.locator("a.pyq-link").evaluateAll(links=>links.map(link=>({
  label:link.textContent.trim(),href:link.href,target:link.target,rel:link.rel
 })));
 const actionPaint=await card.locator("a.pyq-link").evaluateAll(links=>links.map(link=>{
  const style=getComputedStyle(link),matches=[];
  function scan(rules,source){
   for(const rule of rules){
    if(rule.selectorText){
     try{
      if(link.matches(rule.selectorText)){
       const properties=["color","-webkit-text-fill-color","background-image"];
       const values={};for(const property of properties){const value=rule.style.getPropertyValue(property);if(value)values[property]=value+(rule.style.getPropertyPriority(property)?" !important":"");}
       if(Object.keys(values).length)matches.push({source,selector:rule.selectorText,values});
      }
     }catch(_){}
    }
    if(rule.cssRules)try{scan(rule.cssRules,source);}catch(_){}
   }
  }
  const sheets=[...document.styleSheets].map((sheet,index)=>{
   const source=sheet.href||"inline-style-"+index;
   try{scan(sheet.cssRules,source);}catch(error){matches.push({source,error:String(error)});}
   return{index,source,ownerId:sheet.ownerNode?.id||"",disabled:sheet.disabled};
  });
  return{color:style.color,textFill:style.webkitTextFillColor,backgroundImage:style.backgroundImage,sheets,matches};
 }));
 assert.ok(actionPaint.every(style=>style.color==="rgb(255, 255, 255)"&&style.textFill==="rgb(255, 255, 255)"&&style.backgroundImage.includes("linear-gradient")),
  "PYQ primary links must use white text and WebKit text fill on the shared indigo button gradient: "+JSON.stringify(actionPaint));
 assert.equal(await page.locator('link[href="./css/udbhava-action-contrast.css?v=20261220-practice-secondary-final-v4"]').count(),1,
  "the global action contrast layer must load exactly once on the PYQ page");
 assert.deepEqual(actions.map(item=>item.label),[
  "Question paper package (CBSE ZIP)",
  "Official marking scheme (CBSE ZIP)"
 ],"Class 10 question-paper and marking-scheme actions must both be visible");
 assert.equal(actions[0].href,expected.paperUrl,"question paper action must point to the official CBSE archive package");
 assert.equal(actions[1].href,expected.markingSchemeUrl,"marking scheme action must point to the official CBSE archive package");
 assert.ok(actions.every(item=>item.target==="_blank"&&item.rel.includes("noopener")&&item.rel.includes("noreferrer")),
  "official CBSE packages must open safely in a new tab");
 assert.ok(actions.every(item=>!item.href.includes("/cbse-papers/files/")),
  "the published page must never link to extracted PDFs excluded from GitHub Pages");
 assert.equal(manifestRequests.length,0,"the student page must not request the metadata manifest for unpublished PDF payloads");
 assert.equal(await card.locator("text=Open PDF").count(),0);
 assert.equal(await card.locator("text=Download PDF").count(),0);
 await page.locator("#c10ThemeToggle").click();
 await page.waitForFunction(()=>document.body.classList.contains("eg-theme-dark"));
 const darkActionPaint=await card.locator("a.pyq-link").evaluateAll(links=>links.map(link=>{
  const style=getComputedStyle(link);
  return{color:style.color,textFill:style.webkitTextFillColor,backgroundImage:style.backgroundImage};
 }));
 assert.ok(darkActionPaint.every(style=>style.color==="rgb(255, 255, 255)"&&style.textFill==="rgb(255, 255, 255)"&&style.backgroundImage.includes("linear-gradient")),
  "PYQ primary links must keep white readable text in dark theme: "+JSON.stringify(darkActionPaint));
 assert.equal(errors.length,0,"Class 10 PYQ browser errors: "+errors.join(" | "));
 await context.close();
 return{class10PYQ:"passed",record:expected.id,questionPackage:"official CBSE ZIP",markingScheme:"official CBSE ZIP",unpublishedPdfLinks:0};
}
async function class10PracticeActionContrastSmoke(browser,baseUrl){
 const context=await browser.newContext({viewport:{width:1365,height:900}});
 await prepareStudentPreview(context,"10");
 const page=await context.newPage();page.setDefaultTimeout(60000);
 const errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.goto(baseUrl+"/practice.html?subject=science",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelector("#startBtn")&&!document.querySelector("#startBtn").disabled);
 await page.locator("#startBtn").click();
 await page.locator("#skipBtn").waitFor({state:"visible"});
 assert.equal(await page.locator('link[href="./css/udbhava-action-contrast.css?v=20261220-practice-secondary-final-v4"]').count(),1,
  "Class 10 Practice must load the newly versioned final theme stylesheet");
 const stylesheetOrder=await page.locator("head link[rel=stylesheet]").evaluateAll(links=>links.map(link=>link.href));
 assert.ok(stylesheetOrder.length&&stylesheetOrder[stylesheetOrder.length-1].includes("udbhava-action-contrast.css?v=20261220-practice-secondary-final-v4"),
  "the final theme stylesheet must remain last after the shared app shell mounts");

 const readPaint=async selector=>page.locator(selector).evaluate(el=>{
  const style=getComputedStyle(el);
  const rgb=value=>{const parts=(value.match(/[0-9.]+/g)||[]).slice(0,3).map(Number);if(parts.length!==3)throw new Error("Cannot parse action colour: "+value);return parts;};
  const lum=value=>rgb(value).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const stops=[...style.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map(match=>"rgb("+match[1]+")");
  const surfaces=style.backgroundImage!=="none"&&stops.length?stops:[style.backgroundColor];
  const fg=lum(style.color),ratios=surfaces.map(value=>{const bg=lum(value);return(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);});
  return{label:el.textContent.trim(),className:el.className,color:style.color,textFill:style.webkitTextFillColor,background:style.backgroundColor,backgroundImage:style.backgroundImage,contrast:Math.min(...ratios)};
 });
 await page.locator("#questionText").waitFor({state:"visible"});
 await page.mouse.move(0,0); // Clear the Start-button pointer position after the quiz layout reflows.
 const readOption=()=>page.locator(".opt").first().evaluate(el=>{
  const style=getComputedStyle(el);
  const rgb=value=>{const parts=(value.match(/[0-9.]+/g)||[]).slice(0,3).map(Number);if(parts.length!==3)throw new Error("Cannot parse option colour: "+value);return parts;};
  const lum=value=>rgb(value).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const fg=lum(style.color),bg=lum(style.backgroundColor);
  return{text:el.textContent.trim(),color:style.color,textFill:style.webkitTextFillColor,background:style.backgroundColor,contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};
 });
 const readQuestion=()=>page.locator("#questionText").evaluate(el=>{
  const style=getComputedStyle(el),panel=getComputedStyle(el.closest(".quiz"));
  const rgb=value=>{const parts=(value.match(/[0-9.]+/g)||[]).slice(0,3).map(Number);if(parts.length!==3)throw new Error("Cannot parse computed colour: "+value);return parts;};
  const lum=value=>rgb(value).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  let backgrounds=[panel.backgroundColor];
  if(panel.backgroundColor==="rgba(0, 0, 0, 0)"||panel.backgroundColor==="transparent"){
   const stops=[...panel.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map(match=>"rgb("+match[1]+")");
   if(stops.length)backgrounds=stops;
  }
  const fg=lum(style.color),ratios=backgrounds.map(value=>{const bg=lum(value);return(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);});
  return{text:el.textContent.trim(),color:style.color,textFill:style.webkitTextFillColor,panelBackground:panel.backgroundColor,panelBackgroundImage:panel.backgroundImage,contrast:Math.min(...ratios),backgroundStops:backgrounds};
 });
 const selectors=["#navigatorInlineBtn","#markReviewBtn","#bookmarkQuestionBtn","#skipBtn","#submitBtn","#nextBtn"];
 const light={};for(const selector of selectors)light[selector]=await readPaint(selector);
 const lightQuestion=await readQuestion();
 const lightOption=await readOption();
 assert.ok(lightQuestion.text.length>0,"Class 10 Science question prompt must be rendered");
 assert.ok(lightQuestion.contrast>=4.5,"Class 10 Practice question prompt must meet WCAG AA in light theme: "+JSON.stringify(lightQuestion));
 assert.equal(lightQuestion.textFill,lightQuestion.color,"Class 10 light question text must use explicit WebKit text fill");
 assert.ok(lightOption.contrast>=4.5,"Class 10 Practice answer options must meet WCAG AA in light theme: "+JSON.stringify(lightOption));
 assert.equal(lightOption.textFill,lightOption.color,"Class 10 light answer text must use explicit WebKit text fill");
 const lightSecondary=["#navigatorInlineBtn","#markReviewBtn","#bookmarkQuestionBtn","#skipBtn","#submitBtn"];
 for(const selector of lightSecondary){
  const paint=light[selector];
  assert.equal(paint.color,"rgb(48, 52, 95)",selector+" must use indigo text in light theme: "+JSON.stringify(paint));
  assert.equal(paint.textFill,paint.color,selector+" WebKit text fill must match standard text colour");
  assert.ok(["rgb(239, 242, 234)","rgb(228, 235, 221)"].includes(paint.background),selector+" must use an approved pale sage resting/hover surface in light theme: "+JSON.stringify(paint));
  assert.equal(paint.backgroundImage,"none",selector+" must not inherit the dark primary gradient in light theme");
  assert.ok(paint.contrast>=4.5,selector+" must meet WCAG AA against its actual light button background: "+JSON.stringify(paint));
 }
 assert.equal(light["#nextBtn"].color,"rgb(255, 255, 255)","Class 10 Practice Next must use white text in light theme");
 assert.ok(light["#nextBtn"].contrast>=4.5,"Class 10 Practice Next must meet WCAG AA against its actual gradient: "+JSON.stringify(light["#nextBtn"]));
 await page.locator("#c10ThemeToggle").click();
 await page.waitForFunction(()=>document.body.classList.contains("eg-theme-dark"));
 await page.waitForFunction(()=>{
  const skip=document.querySelector("#skipBtn");if(!skip)return false;
  const style=getComputedStyle(skip);
  return style.color==="rgb(240, 237, 255)"&&["rgb(52, 56, 82)","rgb(65, 72, 103)"].includes(style.backgroundColor)&&style.backgroundImage==="none";
 });
 const dark={};for(const selector of selectors)dark[selector]=await readPaint(selector);
 const darkQuestion=await readQuestion();
 const darkOption=await readOption();
 assert.ok(darkQuestion.contrast>=4.5,"Class 10 Practice question prompt must meet WCAG AA in dark theme: "+JSON.stringify(darkQuestion));
 assert.equal(darkQuestion.textFill,darkQuestion.color,"Class 10 dark question text must use explicit WebKit text fill");
 assert.ok(darkQuestion.color==="rgb(242, 241, 251)","Class 10 Practice question prompt must use the light-on-dark text colour: "+JSON.stringify(darkQuestion));
 assert.ok(darkQuestion.panelBackground==="rgb(41, 45, 70)","Class 10 Practice question card must use the dark slate surface: "+JSON.stringify(darkQuestion));
 assert.ok(darkOption.contrast>=4.5,"Class 10 Practice answer options must meet WCAG AA in dark theme: "+JSON.stringify(darkOption));
 assert.equal(darkOption.textFill,darkOption.color,"Class 10 dark answer text must use explicit WebKit text fill");
 assert.ok(darkOption.color==="rgb(242, 241, 251)"&&darkOption.background==="rgb(52, 56, 82)","Class 10 Practice answers must use readable light text on dark slate: "+JSON.stringify(darkOption));
 const darkSecondary=["#navigatorInlineBtn","#markReviewBtn","#bookmarkQuestionBtn","#skipBtn","#submitBtn"];
 for(const selector of darkSecondary){
  const paint=dark[selector];
  assert.equal(paint.color,"rgb(240, 237, 255)",selector+" must use readable light text in dark theme: "+JSON.stringify(paint));
  assert.equal(paint.textFill,paint.color,selector+" dark WebKit text fill must match standard text colour");
  assert.ok(["rgb(52, 56, 82)","rgb(65, 72, 103)"].includes(paint.background),selector+" must use an approved dark slate resting/hover surface in dark theme: "+JSON.stringify(paint));
  assert.equal(paint.backgroundImage,"none",selector+" must not inherit a primary gradient in dark theme");
  assert.ok(paint.contrast>=4.5,selector+" must meet WCAG AA against its actual dark button background: "+JSON.stringify(paint));
 }
 assert.equal(dark["#nextBtn"].color,"rgb(255, 255, 255)","Class 10 Practice Next must use white text in dark theme");
 assert.ok(dark["#nextBtn"].contrast>=4.5,"Class 10 Practice Next must meet WCAG AA against its actual gradient: "+JSON.stringify(dark["#nextBtn"]));
 for(const paint of [...Object.values(light),...Object.values(dark)]){
  assert.ok(paint.textFill===paint.color,"Class 10 Practice buttons must keep WebKit text fill in sync with their text colour: "+JSON.stringify(paint));
 }
 assert.equal(errors.length,0,"Class 10 Practice browser errors: "+errors.join(" | "));
 await context.close();
 return{class10PracticeActions:"passed",questionContrast:{light:lightQuestion,dark:darkQuestion},answerContrast:{light:lightOption,dark:darkOption},lightTheme:light,darkTheme:dark};
}
async function examRecoverySmoke(browser,baseUrl){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 await prepareStudentPreview(context,"10");
 await context.addInitScript(()=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){
   if(this===window.localStorage&&String(key).startsWith("eg_exam_active_paper_v1")){
    throw new DOMException("Simulated localStorage quota failure","QuotaExceededError");
   }
   return original.call(this,key,value);
  };
 });
 const page=await context.newPage();page.setDefaultTimeout(60000);
 const errors=[],assetResponses=[];page.on("pageerror",error=>errors.push(error.message));
 page.on("response",response=>{const url=new URL(response.url());if(url.pathname.startsWith("/data/exam-papers/"))assetResponses.push({path:url.pathname,status:response.status()});});
 for(const asset of ["data/exam-papers/profile-registry.json","data/exam-papers/blueprints/class-10-science-2026-27.json","data/exam-papers/question-banks/class-10-science-2026-27-v1.json"]){
  assert.ok(fs.existsSync(path.join(ROOT,asset)),"checkout must contain the exam profile asset: "+asset);
 }
 assert.ok(fs.existsSync(path.join(ROOT,"_site/data/science.json")),
  "the published-site fixture must build the Science practice bank into _site/data/science.json");
 const url=baseUrl+"/exam-practice.html?profile=class-10-science-2026-27";
 await page.goto(url,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>{
  const text=document.querySelector("#loadStatus")?.textContent||"";
  return text.includes("Ready:")||text.includes("Unable to prepare");
 });
 const loadState=await page.evaluate(()=>({
  status:document.querySelector("#loadStatus")?.textContent||"missing",
  title:document.querySelector("#profileTitle")?.textContent||"missing",
  startDisabled:document.querySelector("#startBtn")?.disabled??null,
  previewRole:window.C10StudyViewerRole||"",
  previewClass:window.C10StudyViewerClassId||""
 }));
 assert.match(loadState.status,/Ready:/,"Class 10 Science profile did not load in Student Preview: "+JSON.stringify({loadState,pageErrors:errors,assetResponses}));
 assert.equal(loadState.title,"Class 10 · Science (086)");
 const start=page.locator("#startBtn");
 assert.equal(await start.isEnabled(),true);
 const startPaint=await start.evaluate(el=>{const style=getComputedStyle(el);return{color:style.color,textFill:style.webkitTextFillColor,backgroundImage:style.backgroundImage};});
 assert.equal(startPaint.color,"rgb(255, 255, 255)","Exam primary action text must be white in the shared Signature theme");
 assert.equal(startPaint.textFill,"rgb(255, 255, 255)","Exam primary action must set Safari/WebKit text fill explicitly");
 assert.ok(startPaint.backgroundImage.includes("linear-gradient"),"Exam primary action must use the shared indigo background");
 await start.click();
 await page.locator("#attempt").waitFor({state:"visible"});
 assert.equal(await page.locator("#questions .exam-question").count(),39,"the generated paper must contain all 39 approved question slots");
 const firstAnswer=page.locator('input[type="radio"][name="q0"]').first();
 assert.ok(await firstAnswer.count()>0,"the first MCQ slot must expose an answer option");
 const chosenAnswer=await firstAnswer.getAttribute("value");
 await firstAnswer.check();
 await page.waitForFunction(()=>document.querySelector("#historyStatus")?.textContent.includes("session storage for reload recovery"));
 const stored=await page.evaluate(()=>{
  const keys=Object.keys(localStorage);
  const historyKey=keys.find(key=>key.startsWith("eg_exam_paper_history_v1"));
  const activeKey=Object.keys(sessionStorage).find(key=>key.startsWith("eg_exam_active_paper_v1"));
  return{
   durableHistory:!!historyKey,
   historyBackend:historyKey?"localStorage":"missing",
   activeSnapshotInSession:!!activeKey,
   activeSnapshotInLocal:keys.some(key=>key.startsWith("eg_exam_active_paper_v1"))
  };
 });
 assert.equal(stored.durableHistory,true,"the rolling 50-paper repeat history must remain in durable localStorage");
 assert.equal(stored.activeSnapshotInSession,true,"the active paper snapshot must fall back to same-tab sessionStorage when localStorage quota is hit");
 assert.equal(stored.activeSnapshotInLocal,false,"the simulated quota-failed active snapshot must not be reported as saved in localStorage");
 const title=await page.locator("#paperTitle").innerText();
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelector("#startBtn")?.textContent.includes("Resume saved attempt"));
 await page.locator("#startBtn").click();
 await page.locator("#attempt").waitFor({state:"visible"});
 assert.equal(await page.locator("#paperTitle").innerText(),title,"same-tab reload must restore the exact active paper");
 assert.equal(await page.locator('input[type="radio"][name="q0"]:checked').getAttribute("value"),chosenAnswer,
  "the student's selected answer must survive same-tab reload and resume");
 await page.locator("#questions .exam-question").first().scrollIntoViewIfNeeded();
 const horizontal=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:window.innerWidth}));
 assert.ok(horizontal.width<=horizontal.viewport+2,"the timed exam page must not overflow horizontally on mobile");
 assert.equal(errors.length,0,"exam browser errors: "+errors.join(" | "));
 await context.close();
 return{examPractice:"passed",paper:"Class 10 Science · 39 questions",storageFallback:"sessionStorage after simulated localStorage quota failure",durableHistory:"localStorage",reloadRecovery:"passed"};
}
(async()=>{
 const server=await startServer(),baseUrl="http://127.0.0.1:"+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const dashboard=await dashboardSmoke(browser,baseUrl);
  const dashboardPYQ=await pyqNavigationSmoke(browser,baseUrl);
  const class10PYQ=await class10PyqPackageLinksSmoke(browser,baseUrl);
  const class10Practice=await class10PracticeActionContrastSmoke(browser,baseUrl);
  const exam=await examRecoverySmoke(browser,baseUrl);
  console.log("Student journey browser regression passed: "+JSON.stringify({dashboard,dashboardPYQ,class10PYQ,class10Practice,exam}));
 }finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
