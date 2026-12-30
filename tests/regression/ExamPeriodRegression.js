/* tests/regression/ExamPeriodRegression.js — 2026-11-01 使用者需求：「第一次月考已結束，
   目前上傳均為第二次月考的範圍，在所有內容中均須加以區分出來，便於複習」；
   第二次月考範圍：國文 5–8 課、歷史 3–4 章、地球科學單元3 地質（另含數學第3章、英文 L4–6）。
   Verifies with the real 長榮高二上 workspace (cjsh / g2s1):
   - AHS.ExamPeriod classifies real packages (tm_94 第二次、tm_7 第一次、竹圍 tm_90 無設定)
     and question ids / wrong-book records;
   - 平時練習 shows a 月考範圍 filter and per-row tags, and the filter really narrows the list;
   - 教材中心 cards carry the 月考範圍 badge;
   - 模擬月考 defaults to the current exam (第二次月考) materials when no range is set.
   Run: node tests/regression/ExamPeriodRegression.js */
"use strict";
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");

const REPO = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name); }
}

const DEFAULT_WORKSPACE = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] };

function loadPage(htmlFile, { seedSession, url } = {}) {
  const html = fs.readFileSync(path.join(REPO, htmlFile), "utf8");
  const vconsole = new (require("jsdom").VirtualConsole)();
  const consoleErrors = [];
  vconsole.on("error", (m) => consoleErrors.push(String(m)));
  vconsole.on("jsdomError", (e) => {
    const s = String((e && e.message) || e);
    if (/Could not load link|Could not parse CSS|not implemented/i.test(s)) { return; }
    consoleErrors.push(s);
  });
  const dom = new JSDOM(html, {
    url: "https://ahs.test/" + (url || htmlFile),
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole: vconsole
  });
  const { window } = dom;
  /* Sprint AI-142: jsdom has no window.fetch — now that real Supabase
     config is committed (js/data/SupabaseConfig.js), any code path that
     reaches AHS.SupabaseClient would otherwise throw a synchronous
     ReferenceError instead of the graceful network-failure rejection
     the real code already handles via .catch(). Stub it to fail
     immediately so every test stays offline/deterministic (this sandbox
     has no real outbound access to Supabase anyway) without touching
     any Supabase source file. */
  window.fetch = function () { return Promise.reject(new Error("fetch disabled in test environment")); };
  const seed = Object.assign({ "ahs:workspace": DEFAULT_WORKSPACE }, seedSession || {});
  Object.entries(seed).forEach(([k, v]) => window.sessionStorage.setItem(k, JSON.stringify(v)));
  const scripts = [...dom.window.document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
  scripts.forEach((src) => {
    var p = path.join(REPO, src);
    if (!fs.existsSync(p)) { return; }
    window.eval(fs.readFileSync(p, "utf8")); require("./SplitDataHarness.js")(window, p);
  });
  window.document.dispatchEvent(new window.Event("DOMContentLoaded", { bubbles: true }));
  return { window, consoleErrors };
}

function dumpSession(window) {
  const dump = {};
  for (let i = 0; i < window.sessionStorage.length; i++) {
    const k = window.sessionStorage.key(i);
    dump[k] = JSON.parse(window.sessionStorage.getItem(k));
  }
  return dump;
}


console.log("ExamPeriod Regression — 第一次／第二次月考範圍");

console.log("\n[1] AHS.ExamPeriod 分類");
{
  const { window } = loadPage("quiz.html");
  const E = window.AHS.ExamPeriod;
  const m = (id) => (E.ofMaterialId(id) || {}).label || null;
  ["tm_85", "tm_86", "tm_92", "tm_98", "tm_99", "tm_100", "tm_94", "tm_95", "tm_96", "tm_97"].forEach((id) =>
    check(id + " 是第二次月考", m(id) === "第二次月考"));
  check("tm_84（地科主題12～14）是第三次月考", m("tm_166") === "第三次月考");
  check("tm_120（生物4-2～4-4）是第三次月考", m("tm_163") === "第三次月考");
  ["tm_7", "tm_12", "tm_17", "tm_15", "tm_16", "tm_62", "tm_83"].forEach((id) =>
    check(id + " 是第一次月考", m(id) === "第一次月考"));
  check("舊版教材庫的國文第一課（chinese-g11-laoshan-daoshi）是第一次月考", m("chinese-g11-laoshan-daoshi") === "第一次月考");
  check("竹圍 tm_90 沒有設定月考範圍（不顯示標籤）", E.ofMaterialId("tm_90") === null);
  check("題目編號 tm_95_q3 → 第二次月考", (E.ofQuestionId("tm_95_q3") || {}).label === "第二次月考");
  check("錯題紀錄依題目編號判斷", (E.ofWrongItem({ questionId: "tm_7_q1" }) || {}).label === "第一次月考");
  const q = (id) => (E.ofQuestionId(id) || {}).label || null;
  check("已下架教材的舊錯題仍歸在原本的月考", q("tm_84_q1") === "第三次月考" && q("tm_140_q1") === "第三次月考" && q("tm_134_q1") === "第三次月考");
  check("併入主教材的題組跟著主教材", q("tm_57_q1") === "第一次月考" && q("tm_76_q1") === "第二次月考" && q("tm_60_q1") === "第一次月考");
  check("完全不認得的編號不猜", q("tm_99999_q1") === null);
  const opts = E.workspaceOptions().map((o) => o.label);
  check("篩選選項：目前的第三次月考排第一，第一、二次標示已結束", JSON.stringify(opts) === JSON.stringify(["第三次月考", "第一次月考（已結束）", "第二次月考（已結束）"]));
}

console.log("\n[2] 平時練習：月考範圍篩選與標籤");
{
  const { window, consoleErrors } = loadPage("quiz.html");
  const doc = window.document;
  const sel = [...doc.querySelectorAll(".quiz-select")].find((l) => l.querySelector(".quiz-select__label").textContent === "月考範圍");
  check("有「月考範圍」篩選", !!sel);
  const rows = () => [...doc.querySelectorAll(".quiz-row")];
  const tagOf = (r) => { const t = r.querySelector(".quiz-row__tag--period"); return t ? t.textContent : null; };
  const all = rows();
  const m2 = all.filter((r) => tagOf(r) === "第二次月考");
  const m1 = all.filter((r) => tagOf(r) === "第一次月考");
  check("清單同時有第一次與第二次月考的教材", m2.length > 0 && m1.length > 0);
  const m3 = all.filter((r) => tagOf(r) === "第三次月考");
  check("第三次月考的標籤醒目（is-current）", m3.length > 0 && m3.every((r) => r.querySelector(".quiz-row__tag--period").classList.contains("is-current")));
  if (sel) {
    const s = sel.querySelector("select");
    s.value = "第二次月考（已結束）"; s.dispatchEvent(new window.Event("change", { bubbles: true }));
    const after = rows();
    check("選「第二次月考」後只剩第二次月考的教材", after.length === m2.length && after.every((r) => tagOf(r) === "第二次月考"));
    s.value = "第一次月考（已結束）"; s.dispatchEvent(new window.Event("change", { bubbles: true }));
    const after1 = rows();
    check("選「第一次月考」後只剩第一次月考的教材", after1.length === m1.length && after1.every((r) => tagOf(r) === "第一次月考"));
  }
  check("Console errors = 0（quiz.html）", consoleErrors.length === 0);
}

console.log("\n[3] 教材中心：卡片顯示月考範圍");
{
  const { window, consoleErrors } = loadPage("materials.html");
  const badges = [...window.document.querySelectorAll(".mat-card__period")].map((b) => b.textContent);
  check("卡片上有「第三次月考」標籤", badges.includes("第三次月考"));
  check("卡片上有「第二次月考（已結束）」標籤", badges.includes("第二次月考（已結束）"));
  check("卡片上有「第一次月考（已結束）」標籤", badges.includes("第一次月考（已結束）"));
  check("Console errors = 0（materials.html）", consoleErrors.length === 0);
}

console.log("\n[4] 模擬月考：預設範圍為第三次月考");
{
  const { window } = loadPage("monthexam.html");
  window.AHS.MonthExamConfig = { ranges: {} };   // 這一節驗證「沒有管理者設定時」的月考預設；管理者設定另在下一節驗證
  const RT = window.AHS.MonthExamRuntime;
  const r = RT.getRange("國文");
  check("國文預設範圍來源是「目前月考」", r.source === "period" && r.periodLabel === "第三次月考");
  check("國文預設範圍是第三次月考四份加四份補題（tm_155～tm_158、tm_181～tm_184）", JSON.stringify(r.materialIds.slice().sort()) === JSON.stringify(["tm_155", "tm_156", "tm_157", "tm_158", "tm_181", "tm_182", "tm_183", "tm_184"]));
  const h = RT.getRange("歷史");
  check("歷史預設範圍是第5、6章（tm_164、tm_165）與補題（tm_174、tm_175）", JSON.stringify(h.materialIds.slice().sort()) === JSON.stringify(["tm_164", "tm_165", "tm_174", "tm_175"]));
}

console.log("\n[4b] 模擬月考：管理者設定的預設範圍（js/data/MonthExamConfig.js，長榮高二上）");
{
  const { window } = loadPage("monthexam.html");
  const RT = window.AHS.MonthExamRuntime;
  const want = {
    "國文": ["tm_155", "tm_156", "tm_157", "tm_158", "tm_181", "tm_182", "tm_183", "tm_184"],
    "英文": ["tm_152", "tm_153", "tm_154", "tm_185", "tm_186", "tm_187"],
    "數學": ["tm_159", "tm_160", "tm_161", "tm_162", "tm_188", "tm_189"],
    "歷史": ["tm_164", "tm_165", "tm_174", "tm_175"],
    "公民與社會": ["tm_150", "tm_151", "tm_179", "tm_180"],
    "物理": ["tm_172", "tm_173"],
    "化學": ["tm_168", "tm_169", "tm_170", "tm_171"],
    "生物": ["tm_107", "tm_163", "tm_178"],
    "地球科學": ["tm_166", "tm_167", "tm_176", "tm_177"]
  };
  Object.keys(want).forEach((subject) => {
    const r = RT.getRange(subject);
    check(subject + "預設範圍來自管理者設定", r.source === "admin" && JSON.stringify(r.materialIds.slice().sort()) === JSON.stringify(want[subject].slice().sort()));
  });
}

console.log("\n[5] 知識弱點：月考範圍篩選與錯題標籤");
{
  /* 在 quiz.html 用真實的 Exam -> AutoGrader -> WrongBookRuntime 產生兩筆錯題：
     一題來自第二次月考（tm_94），一題來自第一次月考（tm_7）。 */
  const quiz = loadPage("quiz.html");
  const A = quiz.window.AHS;
  A.QuestionRuntime.importQuestions("exam_period_test", [
    { id: "tm_94_q1", index: 1, text: "第二次月考的題目", options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A", knowledgePoint: "燭之武的說服策略", explanation: "詳解" },
    { id: "tm_7_q1", index: 2, text: "第一次月考的題目", options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A", knowledgePoint: "弧度量", explanation: "詳解" }
  ]);
  const ses = A.ExamRuntime.startFromExam("exam_period_test", { subject: "chinese", title: "測試" });
  A.AnswerRuntime.saveAnswer(ses.examId, "tm_94_q1", "B");
  A.AnswerRuntime.saveAnswer(ses.examId, "tm_7_q1", "B");
  A.WrongBookRuntime.sync(A.AutoGrader.grade(A.ExamRuntime.finish(ses.examId)));
  const { window, consoleErrors } = loadPage("wrongbook.html", { seedSession: dumpSession(quiz.window) });
  const doc = window.document;
  const sel = [...doc.querySelectorAll(".wb-select")].find((l) => l.querySelector(".wb-select__label").textContent === "月考範圍");
  check("知識弱點有「月考範圍」篩選", !!sel);
  const visibleMeta = () => [...doc.querySelectorAll(".wb-row")].filter((r) => r.style.display !== "none").map((r) => r.querySelector(".wb-row__meta").textContent);
  const metas = visibleMeta();
  check("錯題列標示月考範圍（第二次月考｜燭之武的說服策略）", metas.includes("第二次月考｜燭之武的說服策略"));
  check("錯題列標示月考範圍（第一次月考｜弧度量）", metas.includes("第一次月考｜弧度量"));
  if (sel) {
    const s = sel.querySelector("select");
    s.value = "第二次月考（已結束）"; s.dispatchEvent(new window.Event("change", { bubbles: true }));
    check("選「第二次月考」只剩第二次月考的錯題", JSON.stringify(visibleMeta()) === JSON.stringify(["第二次月考｜燭之武的說服策略"]));
  }
  check("Console errors = 0（wrongbook.html）", consoleErrors.length === 0);
}

console.log("\n[6] 全站月考範圍（頂列選單）");
{
  const { window, consoleErrors } = loadPage("materials.html");
  const sel = window.document.querySelector(".topbar__scope-select");
  check("頂列有月考範圍選單，含「全部月考」與第三次月考", !!sel && [...sel.options].map((o) => o.textContent).join().includes("第三次月考") && sel.value === "all");
  check("Console errors = 0（月考範圍選單）", consoleErrors.length === 0);
  const E = window.AHS.ExamPeriod;
  E.setScope("m3");
  const dump = { seedSession: {} };
  for (let i = 0; i < window.sessionStorage.length; i++) { const k = window.sessionStorage.key(i); dump.seedSession[k] = JSON.parse(window.sessionStorage.getItem(k)); }
  const ids = (list) => E.inScope(list, (id) => E.ofMaterialId(id));
  check("選第三次月考後只留該次教材", JSON.stringify(ids(["tm_85", "tm_164", "tm_163", "tm_7"])) === JSON.stringify(["tm_164", "tm_163"]));
  ["materials.html", "quiz.html", "wrongbook.html", "summary.html", "monthexam.html", "review.html", "learning.html", "index.html"].forEach((page) => {
    const r = loadPage(page, dump);
    const s = r.window.document.querySelector(".topbar__scope-select");
    check(page + "：沿用第三次月考且沒有錯誤", !!s && s.value === "m3" && r.consoleErrors.length === 0);
  });
  const m = loadPage("monthexam.html", dump).window.AHS.MonthExamRuntime.getRange("歷史");
  check("模擬月考範圍跟著選的月考（歷史 tm_164、tm_165、tm_174、tm_175）", JSON.stringify(m.materialIds.slice().sort()) === JSON.stringify(["tm_164", "tm_165", "tm_174", "tm_175"]));
  const q = loadPage("quiz.html", dump).window.document.querySelector('select[aria-label="月考範圍"]');
  check("練習頁的篩選預設為第三次月考", !q || q.value === "第三次月考");
  const w = loadPage("wrongbook.html", dump).window.document.querySelector('select[aria-label="月考範圍"]');
  check("知識弱點頁的篩選顯示第三次月考", !w || w.value === "第三次月考");
  const R = loadPage("monthexam.html", dump).window.AHS.MonthExamRuntime;
  R.setRange("歷史", ["tm_164", "tm_7"].filter((id) => R.listSubjects().some((x) => x.materials.some((mm) => mm.materialId === id))));
  check("選了月考後自行調整的範圍會保留", R.getRange("歷史").source === "student");
}

console.log("\nExamPeriodRegression: " + pass + " PASS / " + fail + " FAIL");
process.exit(fail ? 1 : 0);
