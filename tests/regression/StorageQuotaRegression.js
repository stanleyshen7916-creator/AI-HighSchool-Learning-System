/* tests/regression/StorageQuotaRegression.js — 2027-01-02 iPad 作答紀錄遺失。
   題庫佔滿分頁暫存時，逐題紀錄與做過的題存不進去，也就沒有上傳。另驗證交卷前的未作答提醒。
   Run: node tests/regression/StorageQuotaRegression.js */
"use strict";
const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const path = require("path");
const REPO = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; console.log("  PASS  " + name); } else { fail++; console.log("  FAIL  " + name); } }

const BANK_KEY = "ahs:student_a__cjsh__g2s1:questionBankRuntime";
function loadQuiz(seed) {
  const dom = new JSDOM(fs.readFileSync(path.join(REPO, "quiz.html"), "utf8"),
    { url: "https://ahs.test/quiz.html", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const { window } = dom;
  window.fetch = () => Promise.reject(new Error("fetch disabled in test environment"));
  window.scrollTo = () => {};
  const S = window.sessionStorage;
  S.setItem("ahs:workspace", JSON.stringify({ studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] }));
  if (seed) { S.setItem(BANK_KEY, JSON.stringify(seed)); }
  [...window.document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src")).forEach((src) => {
    const p = path.join(REPO, src);
    if (!fs.existsSync(p)) { return; }
    window.eval(fs.readFileSync(p, "utf8")); require("./SplitDataHarness.js")(window, p);
  });
  window.document.dispatchEvent(new window.Event("DOMContentLoaded", { bubbles: true }));
  return window;
}
const questions = (n) => Array.from({ length: n }, (_, i) => ({ id: "tm_900_q" + (i + 1), index: i + 1, subject: "history", text: "第" + (i + 1) + "題",
  options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A", knowledgePoint: "kp", explanation: "" }));
const click = (w, sel) => { const n = w.document.querySelector(sel); n.dispatchEvent(new w.Event("click", { bubbles: true })); };

(async () => {
  console.log("\n[1] 題庫不佔用暫存");
  let w = loadQuiz({ banks: { old: questions(50) }, cycles: { old: { remaining: ["tm_900_q1"] } } });
  const raw = JSON.parse(w.sessionStorage.getItem(BANK_KEY));
  check("載入後暫存裡沒有題庫內容（含舊版留下的）", Object.keys(raw.banks).length === 0);
  check("抽題袋保留", raw.cycles.old.remaining[0] === "tm_900_q1");
  check("教材題庫照常建立在記憶體", w.AHS.QuestionBankRuntime.hasBank("teaching_material_" + w.AHS.TeachingMaterialLoader.runtimeIdFor("tm_164")));

  console.log("\n[2] 暫存寫不進去時，紀錄仍完整上傳");
  const A = w.AHS;
  const cloud = { study_checkins: null, quiz_done: null };
  const copy = (v) => JSON.parse(JSON.stringify(v));
  A.SyncBridge.isConfigured = () => true;
  A.SyncBridge.identity = () => ({ userId: "u", studentProfileId: "s" });
  A.SyncBridge.pushFireAndForget = (f) => f();
  A.RepositoryFactory.create = () => ({
    read: (t) => Promise.resolve({ data: cloud[t] ? [copy(cloud[t])] : [], error: null }),
    insert: (t, row) => { cloud[t] = copy(row); return Promise.resolve({ data: [row], error: null }); },
    update: (t, q, patch) => { cloud[t] = Object.assign(cloud[t] || {}, copy(patch)); return Promise.resolve({ data: [patch], error: null }); }
  });
  const real = w.Storage.prototype.setItem;
  w.Storage.prototype.setItem = function () { throw new Error("QuotaExceededError"); };
  const saved = A.PersistenceAdapter.save("probe", { a: 1 });
  check("save() 誠實回傳 false，但本頁讀得到", saved === false && A.PersistenceAdapter.load("probe").a === 1);
  A.PersistenceAdapter.remove("probe");
  check("remove() 一併清掉", A.PersistenceAdapter.load("probe") === null);
  const ids = questions(40).map((q) => q.id);
  A.QuestionBankRuntime.recordDone(ids.slice(0, 20));
  ids.slice(0, 20).forEach((id) => A.StudyCheckinRuntime.answered(id, true));
  await new Promise((r) => setTimeout(r, 100));
  A.QuestionBankRuntime.recordDone(ids.slice(20));
  ids.slice(20).forEach((id) => A.StudyCheckinRuntime.answered(id, false));
  await new Promise((r) => setTimeout(r, 100));
  check("兩回合 40 題逐題紀錄都上傳", Object.keys(cloud.study_checkins.subjects).filter((k) => /^q:tm_900/.test(k)).length === 40);
  check("做過的題 40 題都上傳", cloud.quiz_done.question_ids.length === 40);
  check("上傳後狀態為已儲存", A.StudyCheckinRuntime.syncState() === "saved");
  w.Storage.prototype.setItem = real;
  A.PersistenceAdapter.save("probe", { a: 2 });
  check("空間恢復後寫回暫存", A.PersistenceAdapter.load("probe").a === 2 && /"a":2/.test(w.sessionStorage.getItem("ahs:student_a__cjsh__g2s1:probe")));

  console.log("\n[3] 交卷前提醒未作答題數");
  w = loadQuiz();
  const B = w.AHS;
  const asked = [];
  let answer = false;
  w.confirm = (m) => { asked.push(m); return answer; };
  const setId = "teaching_material_rt_quota";
  B.QuestionRuntime.importQuestions(setId, questions(5));
  B.QuestionBankRuntime.ensureBank(setId, questions(5));
  w.document.body.appendChild(B.QuizCenter.create(undefined, undefined, undefined, setId));
  const exam = B.ExamRuntime.getCurrent().examId;
  const order = B.QuestionRuntime.getSet(exam).map((q) => q.id);
  [0, 2, 4].forEach((i) => B.AnswerRuntime.saveAnswer(exam, order[i], "A"));
  for (let i = 0; i < 4; i++) { click(w, ".qnav__next"); }
  click(w, ".qnav__finish");
  check("列出未作答題數與題號", asked.length === 1 && /還有 2 題未作答（第 2、4 題）/.test(asked[0]));
  check("按取消：不交卷、回到第一題未作答", B.ExamRuntime.isRunning() && B.ExamRuntime.getCurrent().currentIndex === 1 &&
    !w.document.querySelector(".qreview") && B.HistoryRuntime.count() === 0);
  for (let i = 0; i < 3; i++) { click(w, ".qnav__next"); }
  answer = true;
  click(w, ".qnav__finish");
  check("按確定：照常交卷，未作答算答錯", !!w.document.querySelector(".qreview") && B.HistoryRuntime.list()[0].correctCount === 3 && B.HistoryRuntime.list()[0].totalCount === 5);

  w = loadQuiz();
  const C = w.AHS;
  let count = 0;
  w.confirm = () => { count++; return true; };
  C.QuestionRuntime.importQuestions(setId, questions(3));
  C.QuestionBankRuntime.ensureBank(setId, questions(3));
  w.document.body.appendChild(C.QuizCenter.create(undefined, undefined, undefined, setId));
  const e2 = C.ExamRuntime.getCurrent().examId;
  C.QuestionRuntime.getSet(e2).forEach((q) => C.AnswerRuntime.saveAnswer(e2, q.id, "A"));
  click(w, ".qnav__next"); click(w, ".qnav__next"); click(w, ".qnav__finish");
  check("全部作答就不提醒", count === 0 && !!w.document.querySelector(".qreview"));

  console.log("\nStorageQuotaRegression: " + pass + " PASS / " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
