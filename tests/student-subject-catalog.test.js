"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");

const classes = JSON.parse(fs.readFileSync("data/classes.json", "utf8"));
const subjectCatalog = fs.readFileSync("js/student-subject-catalog.js", "utf8");
const dashboard = fs.readFileSync("dashboard.html", "utf8");
const dashboardManager = fs.readFileSync("js/dashboard-manager.js", "utf8");
const appShell = fs.readFileSync("js/app-shell.js", "utf8");
const quizEngine = fs.readFileSync("js/quiz-engine.js", "utf8");
const pagesWorkflow = fs.readFileSync(".github/workflows/pages.yml", "utf8");

const active = id => classes.classes.find(row => String(row.classId) === String(id));
const class12 = active("12");
assert.ok(class12 && class12.active !== false, "Class 12 remains active.");
assert.deepEqual(
  class12.subjects,
  ["physics", "chemistry", "mathematics", "biology", "computer-science"],
  "Class 12 activation list contains only its five curriculum subjects."
);
assert.ok(!class12.subjects.includes("science"), "Generic Science is not a Class 12 subject.");
assert.ok(!class12.subjects.some(id => /-sof$/.test(id)), "SOF primary-school subjects are not assigned to Class 12.");

const expectedClass12Banks = {
  physics: "data/class-12-physics.json",
  chemistry: "data/class-12-chemistry.json",
  mathematics: "data/class-12-mathematics.json",
  biology: "data/class-12-biology.json",
  "computer-science": "data/class-12-computer-science.json"
};
for (const [subjectId, path] of Object.entries(expectedClass12Banks)) {
  const bank = JSON.parse(fs.readFileSync(path, "utf8"));
  assert.ok(Array.isArray(bank), subjectId + " learner bank is an array.");
  const count = bank.reduce((total, chapter) =>
    total + (Array.isArray(chapter.questions) ? chapter.questions.length : 0), 0);
  assert.ok(count > 0, subjectId + " has a non-empty published learner bank.");
}

for (const row of classes.classes.filter(item => item.active !== false)) {
  for (const subjectId of row.subjects || []) {
    const path = String(row.classId) === "10"
      ? "data/" + subjectId + ".json"
      : "data/class-" + row.classId + "-" + subjectId + ".json";
    if (String(row.classId) === "10" && subjectId === "science") {
      assert.ok(
        pagesWorkflow.includes("fs.writeFileSync('_site/data/science.json'") ||
        pagesWorkflow.includes("fs.writeFileSync(\"_site/data/science.json\""),
        "Class 10 Science is generated into the deployable site payload by the Pages build."
      );
      continue;
    }
    const bank = JSON.parse(fs.readFileSync(path, "utf8"));
    assert.ok(Array.isArray(bank), path + " exists and contains a learner bank.");
    assert.ok(bank.some(chapter => Array.isArray(chapter.questions) && chapter.questions.length > 0),
      path + " contains published practice questions.");
  }
}

assert.ok(subjectCatalog.includes('fetch("./data/classes.json"'), "Subject catalogue reads the current class activation catalogue.");
assert.ok(subjectCatalog.includes('if (!questionCount) return null;'), "A subject without a non-empty published bank is not learner-visible.");
assert.ok(subjectCatalog.includes('const bankId = id === "10" ? subjectId : "class-" + id + "-" + subjectId;'),
  "Class-specific question-bank paths are resolved consistently with the shared practice engine.");
assert.ok(dashboard.includes('id="subjectLaunchCards"') && dashboard.includes("student-subject-catalog.js"),
  "Dashboard loads the shared subject catalogue before it builds launch cards.");
assert.ok(!dashboard.includes('data-subject-id="science"') && !dashboard.includes('data-subject-id="physics"'),
  "Dashboard no longer hard-codes a mixed, cross-class subject list.");
assert.ok(dashboardManager.includes("C10StudentSubjectCatalog") && dashboardManager.includes("catalogue.load(classId)") &&
  dashboardManager.includes("subject.questionCount.toLocaleString()"),
  "Dashboard cards are built from the verified subject catalogue and show MCQ counts.");
assert.ok(dashboardManager.includes("let activeSubjects=[];") && dashboardManager.includes("return activeSubjects.map(subject=>") && dashboardManager.includes("subjectTitle:subject.label"),
  "Dashboard analytics use the same class-enabled, published subject list as the practice launch cards.");
assert.ok(!dashboardManager.includes('classId==="12" ? ["physics","chemistry","mathematics","biology","computer-science"]') && !dashboardManager.includes('classId==="6"'),
  "Dashboard analytics do not maintain separate hard-coded subject arrays for individual classes.");
assert.ok(appShell.includes("await loadStudentSubjectCatalog()") && appShell.includes("subjectConfig.items.map") &&
  appShell.includes("subject:item.id"),
  "Sidebar MCQ links are generated from the same verified subject catalogue.");
assert.ok(!appShell.includes('label:"Science",group:"MCQ Practice"') &&
  !appShell.includes('label:"Physics",group:"MCQ Practice"'),
  "Sidebar no longer maintains a separate static subject list.");
assert.ok(quizEngine.includes('"12":["physics","chemistry","mathematics","biology","computer-science"]'),
  "The shared practice engine accepts exactly the Class 12 subject set.");

console.log("Activated student subject catalogue passed: Class 12 shows Physics, Chemistry, Mathematics, Biology and Computer Science only; every subject must have a real published bank before appearing in dashboards or navigation.");
