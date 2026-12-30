/* tests/regression/SectionScopeRegression.js — 第三次月考「節」進度與可練習範圍。
   Run: node tests/regression/SectionScopeRegression.js */
"use strict";
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const REPO = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name); }
}

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://ahs.test/" });
global.window = dom.window;
global.document = dom.window.document;
window.AHS = {};
global.AHS = window.AHS;
["js/core/UI.js", "js/core/Icons.js", "js/data/TimetableData.js", "js/data/SectionData.js", "js/core/PersistenceAdapter.js",
  "js/runtime/StudyCheckinRuntime.js", "js/runtime/StudyPlanRuntime.js", "js/runtime/QuestionBankRuntime.js", "js/components/TodayTimetable.js"]
  .forEach((f) => require(path.join(REPO, f)));

console.log("Section Scope Regression — 節進度與可練習範圍");

const P = AHS.StudyPlanRuntime;
const data = AHS.SectionData;

function questionsOf(id) {
  const box = { AHS: {} };
  box.window = box;
  vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(REPO, "js/data/materials-content/" + id + ".js"), "utf8"), box);
  const out = [];
  (function walk(o) {
    if (!o || typeof o !== "object") { return; }
    if (o.question && o.options !== undefined && o.id) { out.push(o); return; }
    Object.values(o).forEach(walk);
  })(box.AHS);
  return out;
}

const sectionIds = [];
Object.keys(data.materials).forEach((mid) => {
  const info = data.materials[mid];
  (info.sections ? info.sections.map((s) => mid + ":" + s[0]) : [mid]).forEach((id) => sectionIds.push(id));
});

const mapped = [...new Set(Object.keys(data.materials).concat(Object.keys(data.questions)))];
const unmapped = [];
mapped.forEach((mid) => questionsOf(mid).forEach((q) => {
  const id = P.sectionOf(q.id);
  if (!id || sectionIds.indexOf(id) === -1) { unmapped.push(q.id); }
}));
check("對照表裡每份教材的每一題都有節（缺 " + unmapped.slice(0, 5).join() + "）", unmapped.length === 0);
check("每一節都有題目", sectionIds.every((id) => P.sourcesOf(id).some((mid) => questionsOf(mid).some((q) => P.sectionOf(q.id) === id))));
check("生物分成 4-2、4-3、4-4 三節", data.materials.tm_163.sections.map((s) => s[0]).join() === "4-2,4-3,4-4");
check("補題併入主教材的節", P.sectionOf("tm_178_q10") === "tm_163:4-3" && P.sectionOf("tm_185_q1") === "tm_152");

/* 第三次月考單元清單用真正的索引 */
const index = { AHS: {} };
index.window = index;
vm.createContext(index);
vm.runInContext(fs.readFileSync(path.join(REPO, "js/data/TeachingMaterialIndex.js"), "utf8"), index);
AHS.TeachingMaterialIndex = index.AHS.TeachingMaterialIndex;
["js/data/ExamPeriodConfig.js", "js/utils/ExamPeriod.js"].forEach((f) => require(path.join(REPO, f)));
AHS.WorkspaceRuntime = { getCurrent: () => ({ studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] }) };
AHS.ExamPeriod.workspaceCurrent = () => ({ id: "m3" });

const groups = P.units();
const listed = [].concat(...groups.map((g) => g.units.map((u) => u.id)));
check("首頁清單涵蓋所有節（" + listed.length + "）", sectionIds.every((id) => listed.indexOf(id) !== -1) && listed.length === sectionIds.length);
const bio = groups.filter((g) => g.subject === "生物")[0];

const pool = questionsOf("tm_163").concat(questionsOf("tm_168"));
check("沒回報時不限範圍", P.scope(pool).length === pool.length);

const today = new Date(2026, 11, 29, 20, 0);
const card = AHS.TodayTimetable.create(today);
document.body.appendChild(card);
const input = card.querySelector('[data-page="生物"]');
input.value = "141";
input.closest("form").dispatchEvent(new window.Event("submit", { cancelable: true }));
check("輸入頁次 141 → 4-2、4-3 算教到、4-4 還沒", P.isTaught("tm_163:4-2") && P.isTaught("tm_163:4-3") && !P.isTaught("tm_163:4-4"));
const scoped = P.scope(pool);
check("生物只出已教的節，沒回報的化學不受限",
  scoped.every((q) => P.sectionOf(q.id) !== "tm_163:4-4") &&
  scoped.filter((q) => P.sectionOf(q.id) === "tm_168").length === questionsOf("tm_168").length &&
  scoped.length < pool.length);
check("每節的練習連結帶節代號", card.querySelector("a[href*='mode=section']").getAttribute("href").indexOf("section=") > 0);

AHS.QuestionBankRuntime.ensureBank("teaching_material_x", questionsOf("tm_163"));
const inTaught = (q) => P.sectionOf(q.id) !== "tm_163:4-4";
check("抽題袋只抽已教的節", AHS.QuestionBankRuntime.drawCycle("teaching_material_x", 47).every(inTaught) &&
  AHS.QuestionBankRuntime.drawRandom("teaching_material_x", 47).every(inTaught));

P.setTaughtByPage(bio.units, 1, today);
check("頁次改小可以收回（全部收回後又不限範圍）", !P.isTaught("tm_163:4-2") && P.scope(pool).length === pool.length);

const t0 = Date.now();
while (Date.now() === t0) { /* 時間戳要比前面的紀錄新 */ }
AHS.StudyCheckinRuntime.set("2026-12-29", "taught:tm_163", true);
check("舊的整份教材回報仍算數", bio.units.every((u) => P.isTaught(u.id)));

/* 常春藤練習成績 */
const R = AHS.StudyCheckinRuntime;
check("還沒練習時誠實顯示沒有紀錄", /常春藤練習結果（0 次）/.test(AHS.TodayTimetable.create(today).textContent));
R.record({ kind: "cloze", title: "12/29 克漏字「A」", right: 7, total: 10, wrong: ["adore"] });
R.record({ kind: "word", title: "單字闖關第 1 關（過關）", right: 9, total: 10, wrong: [] });
check("每次成績各留一筆", R.results().length === 2);
const resultText = AHS.TodayTimetable.create(today).textContent;
check("首頁列出成績與錯字", /常春藤練習結果（2 次）/.test(resultText) && /答對 7\/10；錯：adore/.test(resultText));

Object.assign(AHS, { IvyClozeData: { days: [{ id: "2026-12-29", label: "12/29", words: [], phrases: [], passages: [
  { title: "T", text: "x {1}", blanks: [{ no: 1, options: ["a", "b"], answer: "a", why: "w", target: "t" }] }] }] } });
require(path.join(REPO, "js/components/IvyCloze.js"));
const cloze = AHS.IvyCloze.create();
[...cloze.querySelectorAll(".ic-opt")].filter((b) => / b$/.test(b.textContent))[0].click();
cloze.querySelector(".ic-btn--primary").click();
const last = R.results()[0].result;
check("克漏字對答案後自動記成績", R.results().length === 3 && last.right === 0 && last.total === 1 && last.wrong.join() === "a");

check("ivy-cloze.html 有載入紀錄模組", fs.readFileSync(path.join(REPO, "ivy-cloze.html"), "utf8").indexOf('src="js/runtime/StudyCheckinRuntime.js"') !== -1);

/* 各科 60 分達標統計 */
const SD = AHS.SectionData;
const Plan = AHS.StudyPlanRuntime;
const fromBank = {};
mapped.forEach((mid) => {
  const q = JSON.parse(fs.readFileSync(path.join(REPO, "docs/TeachingMaterials/materials", mid, "questionbank.json"), "utf8"));
  fromBank[mid] = (Array.isArray(q) ? q : q.questions).length;
});
const allIds = new Set();
Object.keys(SD.materials).forEach((mid) => {
  const info = SD.materials[mid];
  (info.sections ? info.sections.map((x) => mid + ":" + x[0]) : [mid]).forEach((id) => Plan.questionIdsOf(id).forEach((q) => allIds.add(q)));
});
check("各節題號合計等於題庫題數", allIds.size === Object.values(fromBank).reduce((a, b) => a + b, 0));
check("每一節都算得出應做題數", sectionIds.every((id) => Plan.questionIdsOf(id).length > 0));
check("九科門檻都有設定", Object.values(SD.materials).every((m) => SD.thresholds[m.subject] >= 60));

const goalGroups = [{ subject: "生物", units: [{ id: "tm_163:4-2" }, { id: "tm_163:4-3" }] }];
const stat = () => Plan.subjectStats(goalGroups)[0];
const ids = () => ["tm_163:4-2", "tm_163:4-3"].filter((id) => Plan.isTaught(id)).reduce((a, id) => a.concat(Plan.questionIdsOf(id)), []);
const goalIds = ids();
check("已教範圍才算應做題", goalIds.length > 0 && stat().total === goalIds.length && stat().done === 0 && !stat().met);
goalIds.forEach((q, i) => R.answered(q, i % 2 === 0));
check("全部做過但正確率不足不算達標", stat().done === goalIds.length && stat().rate < 61 && !stat().met);
goalIds.forEach((q) => R.answered(q, true));
check("重做答對後達標，次數累計", stat().met && stat().rate === 100 && stat().times === goalIds.length * 2);
R.answered("tm_1_q1", true);
check("其他考次的題也記，但不影響達標統計", !!R.latestByPrefix("q:")["tm_1_q1"] && stat().total === goalIds.length);

/* 2026-12-30 各科練習結果：化學練了首頁卻看不到 */
R.answered("tm_168_q1", true);
R.answered("tm_168_q2", false);
R.answered("tm_168_q2", false);
const chem = Plan.practiceLog().filter((r) => r.subject === "化學")[0];
check("各科練習依科目合計（對 1/2、作答 3 次）", chem && chem.right === 1 && chem.total === 2 && chem.times === 3);
check("其他考次的練習也列出", Plan.practiceLog().some((r) => r.subject === "數學" && r.total === 1));
const practiceText = AHS.TodayTimetable.create(today).querySelector('[data-block="practice"]').textContent;
console.log("        " + practiceText);
check("首頁列出化學成績", /化學：答對 1\/2 題（50%）/.test(practiceText));
check("已練題數讀得到同步的紀錄（本機沒有作答檔時）", !AHS.KnowledgeMasteryRuntime && Plan.practiced().tm_168 === 2);
require(path.join(REPO, "js/runtime/KnowledgeMasteryRuntime.js"));
AHS.KnowledgeMasteryRuntime.recordAttempt("k", false, "bio", "", "tm_163_q1", true);
check("沒作答的題不算做過", R.latestByPrefix("q:")["tm_163_q1"] === undefined || R.latestByPrefix("q:")["tm_163_q1"].done);
AHS.KnowledgeMasteryRuntime.recordAttempt("k", true, "bio", "", "tm_166_q1");
check("作答經由熟練度紀錄自動記下", !!R.latestByPrefix("q:")["tm_166_q1"]);

fs.readdirSync(REPO).filter((f) => /\.html$/.test(f)).forEach((f) => {
  const html = fs.readFileSync(path.join(REPO, f), "utf8");
  if (html.indexOf("js/runtime/KnowledgeMasteryRuntime.js") === -1) { return; }
  check(f + " 有載入作答紀錄", html.indexOf("js/runtime/StudyCheckinRuntime.js") !== -1 && html.indexOf("js/data/SectionData.js") !== -1);
});

["index.html", "quiz.html"].forEach((page) => {
  const html = fs.readFileSync(path.join(REPO, page), "utf8");
  const at = ["js/data/SectionData.js", "js/runtime/StudyPlanRuntime.js"].map((f) => html.indexOf('src="' + f + '"'));
  check(page + " 依序載入對照表", at[0] !== -1 && at[1] > at[0]);
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
