/* Renders levels, XP, streaks, badges and learning graphs from local test history. */
(() => {
  "use strict";
  const SUBJECTS={
    science:"Science",mathematics:"Mathematics",english:"English","social-science":"Social Science",hindi:"Hindi",
    "science-sof":"Science · SOF","mathematics-sof":"Mathematics · SOF","english-sof":"English · SOF",physics:"Physics",chemistry:"Chemistry",biology:"Biology","computer-science":"Computer Science"
  };
  const $=id=>document.getElementById(id);
  let activeSubjects=[];
  const profileStore=window.C10Storage.createLocalStore({
    kind:"local-profile-identity",recordId:"default",defaults:()=>({profileId:""}),
    validate:value=>!!value&&typeof value.profileId==="string"
  });
  const profile=window.C10ProfileModel.normalizeProfile(profileStore.load(),"");
  function loadLedger(recordId){
    return window.C10Storage.createLocalStore({
      kind:"test-attempt-ledger",recordId,
      defaults:()=>({attempts:[],activeAttempt:null,answerRecords:[]}),
      validate:value=>!!value&&Array.isArray(value.attempts)&&Array.isArray(value.answerRecords)&&
        (value.activeAttempt===null||typeof value.activeAttempt==="object")
    }).load();
  }
  function currentClassId(){
    // A signed-in student's account is authoritative. Viewer/preview globals can
    // outlive a role switch and must never override the actual learner's class.
    try{
      const account=window.C10StudentAuth&&window.C10StudentAuth.currentUser
        ?window.C10StudentAuth.currentUser():null;
      if(account&&account.role==="student")return String(account.classId||"");
      if(account&&account.role==="parent")return "";
    }catch(_){}
    if(window.C10StudyViewerRole==="student"&&window.C10StudyViewerClassId){
      return String(window.C10StudyViewerClassId);
    }
    try{
      const saved=JSON.parse(sessionStorage.getItem("c10playground_static_student_v1")||"null");
      if(saved&&saved.role==="student"&&saved.classId)return String(saved.classId);
    }catch(_){}
    return "";
  }
  function ledgerEntries(){
    const classId=currentClassId();
    if(!classId)return [];
    return activeSubjects.map(subject=>({
      subject:subject.id,
      subjectTitle:subject.label,
      recordId:classId==="10"?subject.id:"class-"+classId+"-"+subject.id
    }));
  }
  function getAttempts(){
    const result=[];
    for(const entry of ledgerEntries()){
      const ledger=loadLedger(entry.recordId);
      for(const attempt of ledger.attempts||[]){
        if(attempt.profileId&&profile.profileId&&attempt.profileId!==profile.profileId)continue;
        result.push({...attempt,subjectId:attempt.subjectId||entry.subject,subjectTitle:entry.subjectTitle});
      }
    }
    try{
      const student=window.C10StudentAuth&&window.C10StudentAuth.currentUser
        ?window.C10StudentAuth.currentUser():null;
      if(student&&student.role==="student"&&student.studentId&&
         window.C10AssessmentService&&window.C10AssessmentService.analyticsAttemptsForStudent){
        result.push(...window.C10AssessmentService.analyticsAttemptsForStudent(student.studentId));
      }
    }catch(_){}
    return result.sort((a,b)=>String(a.submittedAt||a.startedAt).localeCompare(String(b.submittedAt||b.startedAt)));
  }
  function el(tag,className,text){
    const element=document.createElement(tag);
    if(className)element.className=className;
    if(text!==undefined)element.textContent=String(text);
    return element;
  }
  function showEmpty(container,message){
    container.innerHTML="";
    const empty=el("div","empty-chart",message);
    container.appendChild(empty);
  }
  function renderTrend(items){
    const container=$("scoreTrendChart");container.innerHTML="";
    if(!items.length){showEmpty(container,"Complete a test to start your score graph.");return;}
    items.forEach((item,index)=>{
      const column=el("div","trend-item");
      column.setAttribute("title",item.label+" · "+item.accuracy+"% · "+item.score+"/"+item.maxScore);
      const value=el("div","trend-value",item.accuracy+"%");
      const track=el("div","trend-track");
      const bar=el("div","trend-bar");
      bar.style.height=Math.max(3,112*item.accuracy/100)+"px";
      bar.setAttribute("aria-hidden","true");track.appendChild(bar);
      const label=el("div","trend-label",item.shortLabel+" "+(index+1));
      column.append(value,track,label);container.appendChild(column);
    });
  }
  function renderSubjects(items){
    const container=$("subjectAccuracyChart");container.innerHTML="";
    if(!items.length){showEmpty(container,"Subject results will appear here after practice.");return;}
    items.forEach(subject=>{
      const row=el("div","subject-bar-row");
      const label=el("div","subject-bar-label",subject.emoji+" "+subject.title);
      const track=el("div","subject-track");
      const fill=el("div","subject-fill");
      fill.style.width=subject.accuracy+"%";
      track.appendChild(fill);
      const value=el("div","subject-percent",subject.accuracy+"%");
      row.append(label,track,value);container.appendChild(row);
    });
  }
  function renderWeek(days){
    const container=$("weeklyActivityChart");container.innerHTML="";
    const maximum=Math.max(1,...days.map(day=>day.count));
    days.forEach(day=>{
      const column=el("div","week-day");
      column.setAttribute("title",day.date+" · "+day.count+" completed tests");
      const count=el("div","week-count",day.count);
      const track=el("div","week-track");
      const bar=el("div","week-fill");
      bar.style.height=day.count?Math.max(5,82*day.count/maximum)+"px":"0px";
      track.appendChild(bar);
      column.append(count,track,el("div","week-label",day.label));container.appendChild(column);
    });
  }
  function renderBadges(badges,earned){
    const container=$("badgeGrid");container.innerHTML="";
    $("badgeCountLabel").textContent=earned+" unlocked";
    badges.forEach(badge=>{
      const card=el("article","achievement "+(badge.earned?"earned":"locked"));
      card.setAttribute("aria-label",badge.title+(badge.earned?" earned":" locked"));
      card.append(
        el("div","achievement-emoji",badge.emoji),
        el("strong","",badge.title),
        el("span","",badge.description),
        el("span","",badge.earned?"✓ Unlocked":"🔒 Not yet")
      );
      container.appendChild(card);
    });
  }
  async function renderSubjectLaunches(){
    const container=$("subjectLaunchCards");
    if(!container)return;
    const classId=currentClassId();
    const class12PyqLaunch=$("class12PyqLaunch");
    if(class12PyqLaunch){
      const isClass12=classId==="12";
      class12PyqLaunch.hidden=!isClass12;
      class12PyqLaunch.setAttribute("aria-hidden",String(!isClass12));
      if(isClass12)class12PyqLaunch.style.removeProperty("display");
      else class12PyqLaunch.style.setProperty("display","none","important");
    }
    container.replaceChildren();
    const setStatus=message=>{
      let note=$("subjectLaunchStatus");
      if(!note){note=document.createElement("p");note.id="subjectLaunchStatus";note.className="dash-help";container.insertAdjacentElement("afterend",note);}
      note.textContent=message;note.hidden=!message;
    };
    if(!classId){activeSubjects=[];setStatus("Your class is not assigned. Please contact your administrator.");render();return;}
    try{
      const catalogue=window.C10StudentSubjectCatalog;
      if(!catalogue||typeof catalogue.load!=="function")throw new Error("Activated subject catalogue is unavailable.");
      const subjects=await catalogue.load(classId);
      activeSubjects=subjects;
      subjects.forEach(subject=>{
        const card=document.createElement("a");
        card.className="subject-launch-card eg-surface";
        card.dataset.subjectId=subject.id;
        card.href=subject.href;
        const icon=document.createElement("span");
        icon.className="subject-launch-icon";icon.textContent=subject.icon;
        const title=document.createElement("strong");title.textContent=subject.label;
        const meta=document.createElement("span");meta.dataset.bankMeta=true;
        meta.textContent=subject.questionCount.toLocaleString()+" MCQs available";
        card.append(icon,title,meta);container.appendChild(card);
      });
      setStatus(subjects.length?"":"No activated subjects with published practice content are available for this class yet.");
      render();
    }catch(error){
      activeSubjects=[];
      setStatus("Activated subjects could not be loaded. Please refresh the page.");
      render();
      console.error(error);
    }
  }
  function render(){
    const attempts=getAttempts();
    const summary=window.C10Gamification.calculate(attempts);
    const level=summary.level;
    $("dashboardTitle").textContent=profile.displayName?"Keep going, "+profile.displayName+"!":"Ready to level up?";
    $("dashboardIntro").textContent=summary.attempts
      ? "You're building your skills one session at a time. Keep practising to unlock the next level."
      : "Every question you tackle helps build your skills. Finish a test to earn your first XP and unlock achievements.";
    $("levelNumber").textContent=level.level;
    $("levelTitle").textContent=level.emoji+" "+level.title;
    $("xpTotalLabel").textContent=summary.xp+" XP earned";
    $("dashXpStat").textContent=summary.xp.toLocaleString();
    $("dashTestsStat").textContent=summary.attempts;
    $("dashStreakStat").textContent=summary.streak.current+" day"+(summary.streak.current===1?"":"s");
    $("dashBadgesStat").textContent=summary.earnedBadges+" / "+summary.badges.length;
    const bar=$("levelProgressFill");
    bar.style.width=level.progressPercent+"%";
    $("levelProgress").setAttribute("aria-valuenow",String(level.progressPercent));
    if(level.maxLevel){
      $("xpProgressLabel").textContent="Maximum level reached";
      $("levelNextHint").textContent="All levels unlocked — keep learning!";
    }else{
      $("xpProgressLabel").textContent=summary.xp+" / "+level.nextXp+" XP";
      $("levelNextHint").textContent=level.xpToNext+" XP to Level "+level.nextLevel+" · "+level.nextTitle;
    }
    renderTrend(summary.last10);
    renderSubjects(summary.subjectStats.filter(subject=>subject.tests>0));
    renderWeek(summary.streak.last7);
    renderBadges(summary.badges,summary.earnedBadges);
  }
  renderSubjectLaunches();
  window.addEventListener("examguru-demo-assessment-data-ready", render);
})();
