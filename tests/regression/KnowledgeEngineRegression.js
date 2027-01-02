/* tests/regression/KnowledgeEngineRegression.js — Sprint AI-121 (Learning
   Knowledge Engine). Real, end-to-end regression for every new Runtime
   this Sprint added — AHS.QuestionBankRuntime (AI-121-03, build-once real
   QuestionBank) / AHS.KnowledgeMasteryRuntime (AI-121-09/10/17, real
   per-knowledge-point Mastery/Trend/Growth) / AHS.MaterialLearningStateRuntime
   (AI-121-02, the 5-state machine) — plus every existing Runtime this
   Sprint extended: AHS.WrongBookRuntime's real archive()/weaknessState()
   (AI-121-08), AHS.StatisticsRuntime's homeKpis()/knowledgeAnalytics()
   rewrite/priority-sorted dueForReview() (AI-121-13/17/19),
   AHS.ReviewRuntime.startSession(count) (AI-121-06), AHS.TutorMessage's
   real Knowledge-only priority branch (AI-121-15/16), and QuizCenter's
   mode=retest real random-draw entry point (AI-121-07 — mode=daily／
   每日 AI 練習 removed in Sprint AI-143, see §8's own comment).

   Run: node tests/regression/KnowledgeEngineRegression.js */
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

const DEFAULT_WORKSPACE = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g1s2"] };
const AHS_TEST_NS = "student_a__cjsh__g1s2";

/* namespacedKey(k) — this file's own seedSession keys (e.g.
   "ahs:materialRuntime") are bare/legacy-shaped, but every real Runtime
   here persists through AHS.PersistenceAdapter's Workspace-namespaced
   effectiveKey() once DEFAULT_WORKSPACE is active (seeded below) — so a
   raw "ahs:xxx" seed would silently miss the real namespaced key the
   Runtime actually reads from. Same idempotent rewrite
   tests/jsdom/BehaviorSuite.js's own loadPage() already established. */
function namespacedKey(k) {
  if (k === "ahs:workspace") { return k; }
  const nsPrefix = "ahs:" + AHS_TEST_NS + ":";
  if (k.indexOf(nsPrefix) === 0) { return k; }
  if (k.indexOf("ahs:") === 0) { return "ahs:" + AHS_TEST_NS + ":" + k.slice(4); }
  return k;
}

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
  Object.entries(seed).forEach(([k, v]) => window.sessionStorage.setItem(namespacedKey(k), JSON.stringify(v)));
  const scripts = [...dom.window.document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
  scripts.forEach((src) => {
    var p = path.join(REPO, src);
    if (!fs.existsSync(p)) { return; } /* optional, git-ignored local-only script (e.g. SupabaseConfig.local.js) */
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

function gradeQuestions(window, examId, questions, answers) {
  const AHS = window.AHS;
  AHS.QuestionRuntime.importQuestions(examId, questions);
  const session = AHS.ExamRuntime.startFromExam(examId, { subject: "math", title: "測試教材" });
  questions.forEach((q) => AHS.AnswerRuntime.saveAnswer(session.examId, q.id, answers[q.id]));
  const finished = AHS.ExamRuntime.finish(session.examId);
  const graded = AHS.AutoGrader.grade(finished);
  AHS.WrongBookRuntime.sync(graded);
  AHS.HistoryRuntime.record(graded);
  if (AHS.KnowledgeMasteryRuntime) { AHS.KnowledgeMasteryRuntime.recordGraded(graded); }
  return graded;
}

console.log("Knowledge Engine Regression — Sprint AI-121 (Learning Knowledge Engine)");

/* ---- 1. QuestionBankRuntime — build-once, capped, never fabricated --- */
console.log("\n[1] QuestionBankRuntime — 建立一次永久保存，capped 於 50，從不假造");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  const real6 = [1, 2, 3, 4, 5, 6].map((i) => ({ id: "q" + i, index: i, text: "t" + i }));
  const bank1 = A.QuestionBankRuntime.ensureBank("exam_bank_test", real6);
  check("首次 ensureBank() 真實建立（6 題真實內容，非補到 50）", bank1.length === 6);
  const bank2 = A.QuestionBankRuntime.ensureBank("exam_bank_test", [{ id: "extra", index: 99, text: "x" }]);
  check("第二次 ensureBank() 不重新產生（仍是原本 6 題，不因再次傳入而改變）", bank2.length === 6 && bank2[0].id === "q1");
  check("hasBank() 反映真實已建立狀態", A.QuestionBankRuntime.hasBank("exam_bank_test") === true);
  check("bankSize() 正確", A.QuestionBankRuntime.bankSize("exam_bank_test") === 6);
  const many = [];
  for (let i = 0; i < 320; i++) { many.push({ id: "m" + i, index: i, text: "t" }); }
  const bankBig = A.QuestionBankRuntime.ensureBank("exam_bank_big", many);
  check("MAX_BANK_SIZE 上限生效（320 題真實內容被 cap 在 300，never 補到更多）", bankBig.length === 300 && A.QuestionBankRuntime.MAX_BANK_SIZE === 300);
  const sixty = [];
  for (let i = 0; i < 60; i++) { sixty.push({ id: "s" + i, index: i, text: "t" }); }
  check("60 題的教材（如 tm_4）全部進入題庫，不再被截掉", A.QuestionBankRuntime.ensureBank("exam_bank_60", sixty).length === 60);
  const drawn = A.QuestionBankRuntime.drawRandom("exam_bank_test", 10);
  check("drawRandom() 對僅 6 題的真實 Bank 誠實只回傳 6 題（不假造湊滿 10）", drawn.length === 6);
  const drawnBig = A.QuestionBankRuntime.drawRandom("exam_bank_big", 10);
  check("drawRandom() 對 50 題 Bank 正確回傳 10 題", drawnBig.length === 10);
}

/* ---- 2. KnowledgeMasteryRuntime — real Mastery/Trend/Growth ---------- */
console.log("\n[2] KnowledgeMasteryRuntime — 真實 Mastery／Trend／Growth（含跨日 Growth 模擬）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  const kmr = A.KnowledgeMasteryRuntime;
  kmr.recordAttempt("三角函數", true, "math", "mat_1");
  kmr.recordAttempt("三角函數", false, "math", "mat_1");
  kmr.recordAttempt("三角函數", true, "math", "mat_1");
  const kp = kmr.get("三角函數");
  check("real attemptCount/correctCount 正確（3 次真實作答，2 次答對）", kp.attemptCount === 3 && kp.correctCount === 2);
  check("Mastery 為真實比例（2/3 -> 67%）", kp.mastery === 67);
  check("materialId 真實記錄最近一次的來源教材（never fabricated）", kp.materialId === "mat_1");
  check("空白 knowledgePoint 被誠實跳過（不建立假的空字串桶）", (() => {
    kmr.recordAttempt("", true, "math");
    return kmr.get("") === null;
  })());

  /* Simulate a real "yesterday" attempt by seeding the persisted store
     directly (legitimate fixture data — this file's own scope, not the
     app fabricating content) so growth()/trend() can be verified without
     an actual multi-day wait. */
  const { window: w2 } = loadPage("quiz.html", {
    seedSession: {
      "ahs:knowledgeMasteryRuntime": {
        points: {
          "餘弦定理": {
            subject: "math", materialId: "mat_2",
            attempts: [
              { correct: false, day: "2020/01/01", ts: "2020-01-01T00:00:00.000Z" },
              { correct: false, day: "2020/01/01", ts: "2020-01-01T00:00:01.000Z" }
            ]
          }
        }
      }
    }
  });
  const A2 = w2.AHS;
  A2.KnowledgeMasteryRuntime.recordAttempt("餘弦定理", true, "math", "mat_2");
  A2.KnowledgeMasteryRuntime.recordAttempt("餘弦定理", true, "math", "mat_2");
  const growth = A2.KnowledgeMasteryRuntime.growth("餘弦定理");
  check("growth() 真實計算今日與前一個真實有資料日的差值（0% -> 100%，+100）",
    growth.today === 100 && growth.previous === 0 && growth.delta === 100);
  const topGrowth = A2.StatisticsRuntime.knowledgeGrowthToday(1);
  check("StatisticsRuntime.knowledgeGrowthToday() 正確反映最大進步知識點",
    topGrowth.length === 1 && topGrowth[0].knowledgePoint === "餘弦定理");
}

/* ---- 3. WrongBookRuntime — 知識弱點 real archive/weaknessState -------- */
console.log("\n[3] WrongBookRuntime — 知識弱點狀態機（NEW/LEARNING/MASTERED/ARCHIVED），永不真的刪除");
{
  const { window } = loadPage("quiz.html");
  const graded = gradeQuestions(window, "exam_wb_test", [
    { id: "wq1", index: 1, subject: "math", text: "t", type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "圓的方程式", materialId: "mat_3" }
  ], { wq1: "B" });
  const A = window.AHS;
  const item = A.WrongBookRuntime.list()[0];
  check("新錯題 weaknessState 為 NEW", item.weaknessState === "NEW");
  check("firstError 真實記錄建立當下日期", !!item.firstError);
  check("masteredAt 初始為 null（尚未精熟）", item.masteredAt === null);

  A.WrongBookRuntime.recordRetry(item.id, true);
  check("答對一次後 weaknessState 變為 LEARNING", A.WrongBookRuntime.getById(item.id).weaknessState === "LEARNING");
  A.WrongBookRuntime.recordRetry(item.id, true);
  A.WrongBookRuntime.recordRetry(item.id, true);
  const mastered = A.WrongBookRuntime.getById(item.id);
  check("三次連續答對後 weaknessState 為 MASTERED", mastered.weaknessState === "MASTERED");
  check("masteredAt 真實記錄精熟當下日期（僅設定一次）", !!mastered.masteredAt);

  const archived = A.WrongBookRuntime.archive(item.id);
  check("archive() 真實設定 archived=true，weaknessState 變為 ARCHIVED", archived.archived === true && archived.weaknessState === "ARCHIVED");
  check("archive 後記錄仍存在於 list()（永不真的刪除）", A.WrongBookRuntime.list().some((i) => i.id === item.id));
  check("dueForReview() 誠實排除已封存項目", !A.StatisticsRuntime.dueForReview().some((i) => i.id === item.id));

  const unarchived = A.WrongBookRuntime.unarchive(item.id);
  check("unarchive() 真實還原", unarchived.archived === false);
}

/* ---- 4. StatisticsRuntime — homeKpis()／dueForReview() priority sort -- */
console.log("\n[4] StatisticsRuntime — homeKpis() 真實 KPI ／ dueForReview() 依優先序排序（非隨機）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  gradeQuestions(window, "exam_prio_1", [
    { id: "pq1", index: 1, subject: "math", text: "t1", type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "低優先", materialId: "mat_p1" }
  ], { pq1: "B" });
  // Grade this same low-priority knowledge point correctly 3x elsewhere to
  // give it a real, high Mastery — genuinely LOW urgency despite errorCount=1.
  ["c1", "c2", "c3"].forEach((qid, i) => {
    gradeQuestions(window, "exam_prio_boost_" + i, [
      { id: qid, index: 1, subject: "math", text: "t", type: "single_choice",
        options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
        knowledgePoint: "低優先", materialId: "mat_p1" }
    ], { [qid]: "A" });
  });
  gradeQuestions(window, "exam_prio_2", [
    { id: "pq2", index: 1, subject: "math", text: "t2", type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "高優先", materialId: "mat_p2" }
  ], { pq2: "B" });
  const due = A.StatisticsRuntime.dueForReview();
  const highIdx = due.findIndex((i) => i.knowledgePoint === "高優先");
  const lowIdx = due.findIndex((i) => i.knowledgePoint === "低優先");
  check("dueForReview() 真實依優先序排序（低 Mastery／低正確率的「高優先」排在高 Mastery 的「低優先」之前）",
    highIdx !== -1 && lowIdx !== -1 && highIdx < lowIdx);

  const kpis = A.StatisticsRuntime.homeKpis();
  check("homeKpis() 回傳完整 8 個真實欄位", [
    "outstandingTasks", "accuracyToday", "accuracyThisWeek", "knowledgeMasteryAvg",
    "knowledgeGrowthToday", "topGrowthPoint", "newWeaknessesToday", "resolvedWeaknessesToday"
  ].every((k) => k in kpis));
  check("newWeaknessesToday 真實 > 0（剛才建立了 2 個新知識弱點）", kpis.newWeaknessesToday >= 2);
  check("accuracyToday 為真實計算的百分比（非 null，因為今天已有真實作答）", typeof kpis.accuracyToday === "number");

  const { window: wEmpty } = loadPage("quiz.html");
  const emptyKpis = wEmpty.AHS.StatisticsRuntime.homeKpis();
  check("無任何資料時 accuracyToday／knowledgeMasteryAvg 誠實回傳 null（非假造 0）",
    emptyKpis.accuracyToday === null && emptyKpis.knowledgeMasteryAvg === null);
}

/* ---- 5. ReviewRuntime.startSession(count) — Review Mode 選題數 -------- */
console.log("\n[5] ReviewRuntime.startSession(count) — AI-121-06 Review Mode 真實選題數（不足則誠實回傳全部）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  for (let i = 0; i < 3; i++) {
    gradeQuestions(window, "exam_review_mode_" + i, [
      { id: "rq" + i, index: 1, subject: "math", text: "t", type: "single_choice",
        options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
        knowledgePoint: "kp" + i, materialId: "m" }
    ], { ["rq" + i]: "B" });
  }
  const full = A.ReviewRuntime.startSession();
  check("不傳 count 時維持既有全部題數行為（3 題）", full.total === 3);
  const capped = A.ReviewRuntime.startSession(2);
  check("count=2 時真實只取 2 題（優先序最前的 2 題，非隨機）", capped.total === 2);
  const overCapped = A.ReviewRuntime.startSession(50);
  check("count 超過真實可複習題數時誠實回傳全部（不假造湊滿 50）", overCapped.total === 3);
}

/* ---- 6. MaterialLearningStateRuntime — 5-state machine --------------- */
console.log("\n[6] MaterialLearningStateRuntime — NOT_STARTED/READING/READY_FOR_PRACTICE/READY_FOR_RETEST/MASTERED");
{
  const materialSeed = {
    materials: [{
      id: "rt_1", order: 1, subject: "math", title: "測試教材", chapter: "第一章",
      grade: "高一", category: "課本", date: "2026/08/01", views: "1", content: "",
      progress: 0, lastOpenedAt: "", lastLearningAt: "", learningTime: 0, learningCount: 0,
      favorite: false, fileName: "", fileType: "FILE", fileSize: "", folderId: null
    }],
    folders: [], seq: 1, folderSeq: 0
  };
  const { window } = loadPage("quiz.html", { seedSession: { "ahs:materialRuntime": materialSeed } });
  const A = window.AHS;
  check("progress=0／無測驗紀錄 -> NOT_STARTED", A.MaterialLearningStateRuntime.state("rt_1").state === "NOT_STARTED");

  const { window: w2 } = loadPage("quiz.html", {
    seedSession: {
      "ahs:materialRuntime": Object.assign({}, materialSeed, {
        materials: [Object.assign({}, materialSeed.materials[0], { progress: 50 })]
      })
    }
  });
  check("0 < progress < 100 -> READING", w2.AHS.MaterialLearningStateRuntime.state("rt_1").state === "READING");

  const { window: w3 } = loadPage("quiz.html", {
    seedSession: {
      "ahs:materialRuntime": Object.assign({}, materialSeed, {
        materials: [Object.assign({}, materialSeed.materials[0], { progress: 100 })]
      })
    }
  });
  check("progress=100／尚未測驗 -> READY_FOR_PRACTICE", w3.AHS.MaterialLearningStateRuntime.state("rt_1").state === "READY_FOR_PRACTICE");

  const graded4 = gradeQuestions(w3, "exam_state_test", [
    { id: "sq1", index: 1, subject: "math", text: "t", type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "kp", materialId: "rt_1" }
  ], { sq1: "B" });
  check("已讀完且有真實未精熟錯題 -> READY_FOR_RETEST", w3.AHS.MaterialLearningStateRuntime.state("rt_1").state === "READY_FOR_RETEST");

  const wbItem = w3.AHS.WrongBookRuntime.list().find((i) => i.materialId === "rt_1");
  w3.AHS.WrongBookRuntime.recordRetry(wbItem.id, true);
  w3.AHS.WrongBookRuntime.recordRetry(wbItem.id, true);
  w3.AHS.WrongBookRuntime.recordRetry(wbItem.id, true);
  check("全部相關錯題精熟後 -> MASTERED", w3.AHS.MaterialLearningStateRuntime.state("rt_1").state === "MASTERED");
}

/* ---- 7. TutorMessage — Knowledge-only 優先建議（AI-121-15/16） -------- */
console.log("\n[7] TutorMessage — 真實、可追溯、Knowledge-only 建議（非模糊文字）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  gradeQuestions(window, "exam_tutor_kp", [
    { id: "tq1", index: 1, subject: "biology", text: "t", type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "DNA 聚合酶", materialId: "mat_bio" }
  ], { tq1: "B" });
  const ctx = A.StatisticsRuntime.learningContext();
  check("learningContext() 提供真實 weakestKnowledgePoint", !!ctx.weakestKnowledgePoint && ctx.weakestKnowledgePoint.knowledgePoint === "DNA 聚合酶");
  const built = A.TutorMessage.build(ctx, { page: "home" });
  check("Tutor 訊息包含真實知識點名稱與真實 Mastery 百分比（可追溯，非模糊建議）",
    built.message.includes("DNA 聚合酶") && built.message.includes("Mastery " + ctx.weakestKnowledgePoint.mastery + "%"));
  check("Tutor 提供真實「重新閱讀摘要」動作，連向真實 materialId", built.actions.some((a) =>
    a.label === "重新閱讀摘要" && a.href === "summary.html?materialId=mat_bio"));
}

/* ---- 8. QuizCenter — mode=retest 真實隨機抽題入口 --------- */
console.log("\n[8] QuizCenter — mode=retest 從真實 QuestionBank 隨機抽 10 題（AI-121-07）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  const bankQuestions = [];
  for (let i = 1; i <= 20; i++) {
    bankQuestions.push({
      id: "bq" + i, index: i, subject: "math", text: "t" + i, type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "kp", materialId: "rt_daily"
    });
  }
  A.QuestionRuntime.importQuestions("teaching_material_rt_daily", bankQuestions);
  A.QuestionBankRuntime.ensureBank("teaching_material_rt_daily", bankQuestions);
  const carry = dumpSession(window);
  /* 2027-01-02：題庫內容不再跨頁留在暫存（真實教材每頁由 TeachingMaterialLoader 重建），測試題庫直接放進去。 */
  carry[namespacedKey("ahs:questionBankRuntime")] = { banks: { "teaching_material_rt_daily": bankQuestions } };

  const { window: wRetest } = loadPage("quiz.html", {
    url: "quiz.html?mode=retest&examId=" + encodeURIComponent("teaching_material_rt_daily"),
    seedSession: carry
  });
  const retestSession = wRetest.AHS.ExamRuntime.getCurrent();
  check("mode=retest 真實啟動一個獨立 Exam Session", !!retestSession && retestSession.status === "running");
  check("再次測試真實抽 10 題（Bank 有 20 題，10 題上限生效）", retestSession && retestSession.totalQuestions === 10);
}

/* ---- 9. QuizCenter — 平時練習「再次出題」，當日可重複進行且非同一組題目
   （Sprint AI-145，使用者需求）--------------------------------------- */
console.log("\n[9] QuizCenter — 平時練習完成後「再次出題」真實再抽一組不同題目（AI-145）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  const examId = "teaching_material_rt_retry";
  const bankQuestions = [];
  for (let i = 1; i <= 50; i++) {
    bankQuestions.push({
      id: "rq" + i, index: i, subject: "math", text: "t" + i, type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "kp", materialId: "rt_retry"
    });
  }
  A.QuestionRuntime.importQuestions(examId, bankQuestions);
  A.QuestionBankRuntime.ensureBank(examId, bankQuestions);

  const doc = window.document;
  const mount = A.QuizCenter.create(undefined, undefined, undefined, examId);
  doc.body.appendChild(mount);

  const firstSession = A.ExamRuntime.getCurrent();
  check("進入即真實抽出一組 Exam Session（非清單）", !!firstSession && firstSession.status === "running");
  check("每次固定抽 FORMAL_EXAM_QUESTION_COUNT（20）題（Bank 有 50 題）",
    firstSession && firstSession.totalQuestions === 20);
  const firstExamId = firstSession.examId;
  const firstIds = A.QuestionRuntime.getSet(firstExamId).map((q) => q.id).sort();

  /* Real click-through, same as a student would: save each answer via
     the exact same AnswerRuntime call QuestionCard's own onSelect uses
     (this file's own gradeQuestions() helper does the same, above),
     then click 下一題 until the last question's 完成測驗 button appears,
     then click it — the one real path that reaches finishExam()'s own
     onFinish handler and mounts the real 檢討 (Review) screen. */
  for (let guard = 0; guard < 60; guard++) {
    const current = A.ExamRuntime.getCurrent();
    if (!current) { break; }
    const q = A.QuestionRuntime.getSet(firstExamId)[current.currentIndex];
    A.AnswerRuntime.saveAnswer(firstExamId, q.id, "A");
    const finishBtn = doc.querySelector(".qnav__finish");
    if (finishBtn) { finishBtn.click(); break; }
    const nextBtn = doc.querySelector(".qnav__next");
    if (!nextBtn) { break; }
    nextBtn.click();
  }

  const quizDone = A.PersistenceAdapter.load("quizDone") || {};
  check("頁面上交卷的題記入跨天不重抽紀錄", Object.keys(quizDone).some((k) => quizDone[k].ids.length > 0));
  const retryBtn = doc.querySelector(".qreview__retry");
  check("完成後的檢討畫面真實提供「再次出題」按鈕", !!retryBtn);
  check("同時仍保留「返回測驗中心」按鈕（非取代，AI-145 僅是新增選項）",
    !!doc.querySelector(".qreview__back"));

  if (retryBtn) {
    retryBtn.click();
    const secondSession = A.ExamRuntime.getCurrent();
    check("點擊「再次出題」真實再啟動一個新的 Exam Session", !!secondSession && secondSession.status === "running");
    check("新 Session 的 examId 與第一次不同（同一天可重複進行，非同一組再顯示一次）",
      secondSession && secondSession.examId !== firstExamId);
    const secondIds = secondSession ? A.QuestionRuntime.getSet(secondSession.examId).map((q) => q.id).sort() : [];
    check("Bank 50 題遠大於每次抽 20 題，「再次出題」真實抽到不同題目組合（非同一組題目重複做）",
      JSON.stringify(secondIds) !== JSON.stringify(firstIds));
    check("兩次都誠實只抽 20 題（drawCycle 上限不變）", secondIds.length === 20);
  }
}

console.log("\n[9b] QuizCenter — 原始試卷與補充題庫合併：平時練習從整份題庫抽 20 題（2026-10-27）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  const base = "teaching_material_rt_mixed";
  const mk = (p, n, src) => Array.from({ length: n }, (_, i) => ({
    id: p + (i + 1), index: i + 1, subject: "math", text: "t" + i, type: "single_choice", questionSource: src,
    options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A", knowledgePoint: "kp", materialId: "rt_mixed"
  }));
  const all = mk("o", 60, "ORIGINAL").concat(mk("a", 17, "AI_GENERATED"));
  A.QuestionRuntime.importQuestions(base, all);
  A.QuestionBankRuntime.ensureBank(base, all);
  const mount = A.QuizCenter.create(undefined, undefined, undefined, base);
  window.document.body.appendChild(mount);
  const s1 = A.ExamRuntime.getCurrent();
  check("混合教材的平時練習只抽 20 題（不是整份 77 題）", !!s1 && s1.totalQuestions === 20);
  check("沒有「原始試卷／AI 練習」切換", !window.document.querySelector(".qexam__mode-btn"));
  const seen = {};
  for (let k = 0; k < 4; k++) { A.QuestionBankRuntime.drawCycle(base, 20).forEach((q) => { seen[q.id[0]] = true; }); }
  check("抽題來源為合併後的整份題庫（原始題與補充題都會出現）", !!seen.o && !!seen.a);
}

/* ---- 10. QuizCenter — 背景 Repository Pull 重新渲染時不得蓋掉正在跑的
   Exam Session（Sprint AI-146，PO 回報：點「開始測驗」畫面又跳回列表，
   之後永久卡住，重新整理才恢復）------------------------------------- */
console.log("\n[10] QuizCenter — create() 被迫重新呼叫時（模擬 ahs:repository-pulled 觸發的 guardedInit() 重新渲染），真實 Running Session 必須被接續顯示，不得被 showList() 蓋掉（AI-146）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  const examId = "teaching_material_rt_resume146";
  const bankQuestions = [];
  for (let i = 1; i <= 5; i++) {
    bankQuestions.push({
      id: "rs" + i, index: i, subject: "math", text: "t" + i, type: "single_choice",
      options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A",
      knowledgePoint: "kp", materialId: "rt_resume146"
    });
  }
  A.QuestionRuntime.importQuestions(examId, bankQuestions);
  A.QuestionBankRuntime.ensureBank(examId, bankQuestions);

  const doc = window.document;
  // 第一次 create()：真實透過 examId 進入 Exam Session（等同使用者剛點了
  // 「開始測驗」）。
  const mount1 = A.QuizCenter.create(undefined, undefined, undefined, examId);
  doc.body.appendChild(mount1);
  const sessionAfterFirstCreate = A.ExamRuntime.getCurrent();
  check("第一次 create() 真實啟動一個 Running Exam Session", !!sessionAfterFirstCreate && sessionAfterFirstCreate.status === "running");

  // 第二次 create()：AppQuiz.js 的 ahs:repository-pulled 監聽器會在背景
  // pull() resolve 後，用完全相同的參數（URL 從未改變）再呼叫一次
  // AHS.QuizCenter.create()，並用 AHS.UI.mount(app, ...) 整個換掉
  // #app —— 這裡直接重現同樣的呼叫，換掉 DOM，模擬那個時機點。
  doc.body.innerHTML = "";
  const mount2 = A.QuizCenter.create(undefined, undefined, undefined, examId);
  doc.body.appendChild(mount2);

  check("重新呼叫 create() 後，Running Session 真實被接續顯示（.qcard 仍在），不是掉回列表",
    !!doc.querySelector(".qcard"));
  check("重新呼叫 create() 後，不再誠實顯示未篩選的教材列表（.quiz-row 不存在）",
    !doc.querySelector(".quiz-row"));
  const sessionAfterSecondCreate = A.ExamRuntime.getCurrent();
  check("同一個 Session 被接續（examId 不變，不是重新抽了一次新的）",
    !!sessionAfterSecondCreate && sessionAfterSecondCreate.examId === sessionAfterFirstCreate.examId);

  // 真實答完並完成測驗後，Session 正常結束（activeExamId 被清空）——證明
  // 這個修正只在「真的有 Session 在跑」時才接續顯示，不是無論如何都鎖死
  // 在同一個畫面。
  const questions = A.QuestionRuntime.getSet(sessionAfterSecondCreate.examId);
  questions.forEach((q) => A.AnswerRuntime.saveAnswer(sessionAfterSecondCreate.examId, q.id, "A"));
  A.ExamRuntime.finish(sessionAfterSecondCreate.examId);
  check("測驗完成後，ExamRuntime 誠實回報已無 Running Session", !A.ExamRuntime.getCurrent());

  // 這正是 PO 回報的「永久卡住」症狀本身：完成一次之後，再次點「開始
  // 測驗」（等同再呼叫一次 create()，帶同一個 examId）必須真實成功開始
  // 一個新的 Session，而不是被卡住的舊 Session 擋下、掉回列表。
  doc.body.innerHTML = "";
  const mount3 = A.QuizCenter.create(undefined, undefined, undefined, examId);
  doc.body.appendChild(mount3);
  check("完成測驗後再次進入同一教材：真實成功開始新的 Exam Session（.qcard 顯示），不是永久卡住掉回列表",
    !!doc.querySelector(".qcard"));
  const sessionAfterThirdCreate = A.ExamRuntime.getCurrent();
  check("這是一個全新的 Session（examId 與剛完成的那次不同，非同一組題目重複顯示）",
    !!sessionAfterThirdCreate && sessionAfterThirdCreate.examId !== sessionAfterSecondCreate.examId);
}

/* ---- 11. 題目附圖（Sprint AI-147，使用者需求：詳解裡「依附圖」卻沒有
   圖可看，能否提供圖片詳解）------------------------------------------ */
console.log("\n[11] 題目附圖 — 真實 figureSvg 從 Package 一路傳到考試畫面／檢討畫面／知識弱點（AI-147）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  A.TeachingMaterialLoader.initialize();

  /* 真實資料：docs/TeachingMaterials/materials/tm_2/questionbank.json 的
     tm_2_q3（顳窩與羊膜動物親緣關係）本來就有 figureSvg；同一份題庫裡
     其他大多數題目沒有，用來確認「沒有附圖的題目誠實不顯示附圖區塊」。 */
  const materials = A.MaterialRuntime.list();
  const figMaterial = materials.find((m) =>
    A.QuestionRuntime.hasExam("teaching_material_" + m.id) &&
    A.QuestionRuntime.getSet("teaching_material_" + m.id).some((q) => q.id === "tm_2_q3"));
  check("真實找到含 tm_2_q3（顳窩附圖題）的教材", !!figMaterial);

  if (figMaterial) {
    const doc = window.document;
    var fullExamId = "teaching_material_" + figMaterial.id;
    var fullSet = A.QuestionRuntime.getSet(fullExamId);

    /* tryDirectExamEntry()/drawCycle() only ever shows FORMAL_EXAM_QUESTION_
       COUNT（10）questions drawn at random from this real material's full
       bank (currently 32+ real questions) — a genuinely random 10-question
       subset that may or may not include tm_2_q3 on any given draw. To
       keep this check deterministic without touching that real drawCycle()
       mechanism at all, this test instead imports the SAME real question
       objects (tm_2_q3's own real figureSvg included, verbatim, nothing
       fabricated) under a fresh, controlled examId and starts a normal
       ExamRuntime session directly — the exact same rendering path
       (QuestionCard.js/buildReviewView()/WrongBookRuntime.sync()) a real
       drawn session would use, just with a guaranteed, real question set. */
    var qDirect = fullSet.find((q) => q.id === "tm_2_q3");
    var qPlain = fullSet.find((q) => q.id !== "tm_2_q3" && !q.figureSvg);
    check("真實題庫中同時找得到附圖題與一般題（供對照）", !!qDirect && !!qPlain);

    var controlledExamId = "teaching_material_fig147_controlled";
    var controlledSet = [qDirect, qPlain].filter(Boolean);
    A.QuestionRuntime.importQuestions(controlledExamId, controlledSet);
    /* ensureBank() so tryDirectExamEntry() takes its normal drawCycle()
       path (real subject "biology" on both real questions carries
       through drawCycle's own real fallback — see js/components/
       QuizCenter.js's Sprint AI-145 comment) — the exact same path real
       materials go through, not a second/parallel one. */
    A.QuestionBankRuntime.ensureBank(controlledExamId, controlledSet);
    const mount = A.QuizCenter.create(undefined, undefined, undefined, controlledExamId);
    doc.body.appendChild(mount);

    var sawFigureOnFigureQuestion = false;
    var sawNoFigureOnPlainQuestion = false;
    var sawSvgCircleOrPath = false;
    for (var i = 0; i < 5; i++) {
      var session = A.ExamRuntime.getCurrent();
      var currentQ = A.QuestionRuntime.getSet(session.examId)[session.currentIndex];
      var figureBox = doc.querySelector(".qcard__figure");
      if (currentQ.id === "tm_2_q3") {
        sawFigureOnFigureQuestion = !!figureBox;
        sawSvgCircleOrPath = !!(figureBox && figureBox.querySelector("svg"));
      } else if (!currentQ.figureSvg) {
        sawNoFigureOnPlainQuestion = !figureBox;
      }
      var next = doc.querySelector(".qnav__next");
      if (!next) { break; }
      next.click();
    }
    check("考試作答畫面：tm_2_q3 真實顯示附圖區塊（.qcard__figure）", sawFigureOnFigureQuestion);
    check("附圖區塊內真實含有 SVG 內容", sawSvgCircleOrPath);
    check("沒有附圖的題目誠實不顯示附圖區塊（非空框）", sawNoFigureOnPlainQuestion);

    // 故意在附圖題答錯，完成測驗，確認檢討畫面／錯題本都真的接住了 figureSvg。
    var finalSession = A.ExamRuntime.getCurrent();
    var qs = A.QuestionRuntime.getSet(finalSession.examId);
    qs.forEach((q) => {
      var wrongKey = q.options[0].key === q.correctAnswer ? (q.options[1] || q.options[0]).key : q.options[0].key;
      A.AnswerRuntime.saveAnswer(finalSession.examId, q.id, q.id === "tm_2_q3" ? wrongKey : q.correctAnswer);
    });
    const finishBtn = doc.querySelector(".qnav__finish");
    if (finishBtn) { finishBtn.click(); }

    var figureReviewItems = [...doc.querySelectorAll(".qreview__item")]
      .filter((el) => el.textContent.indexOf("顳窩") !== -1);
    check("檢討畫面（.qreview）中，顳窩附圖題真實顯示附圖", figureReviewItems.length > 0 &&
      !!figureReviewItems[0].querySelector(".qreview__item-figure svg"));

    var wbItem = A.WrongBookRuntime.list().find((it) => it.questionId === "tm_2_q3");
    check("答錯後，AHS.WrongBookRuntime 的真實錯題紀錄也帶有 figureSvg", !!wbItem && !!wbItem.figureSvg);
  }
}

/* ---- 12. 題組題（Sprint AI-151，使用者需求：題組題應歸為一類，單獨
   出題時看不到共用的題幹資料，導致無法作答）----------------------------
   真實情境：tm_2/tm_3 的原始考卷裡，部分題目是「題組」——一段共用的題幹
   資料（如非洲豬瘟病原體檔案、阿誠與小錦的財產清冊）只出現在題組第一題
   自己的文字裡，後面的題目只用「資料見第26題」這種文字指回去。平時練習
   每次固定隨機抽 10 題（AHS.QuestionBankRuntime.drawCycle()），完全可能
   抽到依賴題卻沒抽到它依賴的那一題——畫面上的問題就會「看不懂在問什
   麼」。修法：把真實、已核實的共用題幹資料，直接複製進每一題依賴題自己
   的文字裡，讓每一題無論被單獨抽到哪一題，都能誠實地自己回答，不需要
   另一題才能作答。tm_3_q45/q46（【題組一】）本身是 fill_blank 類型，
   TeachingMaterialLoader.js 的既有規則本來就只把 single_choice 題目餵進
   Exam Mode（見該檔案自己的說明），從未真正進入平時練習，所以不在這裡
   驗證範圍內。另外也真實發現 tm_3_q49/q50 原本標示「情境見第48題」/
   「情境見第48-49題」，但第48題內容其實與49/50題完全無關（48題是勞動
   參與率政策，49/50題是阿誠與小錦的財產清冊）——這是原始考卷數位化時的
   標籤錯誤，已一併修正標籤，不是憑空改動。 */
console.log("\n[12] 題組題 — 依賴題真實內含共用題幹資料，單獨抽到也能作答（AI-151）");
{
  const { window } = loadPage("quiz.html");
  const A = window.AHS;
  A.TeachingMaterialLoader.initialize();

  function realSetFor(materialTitleContains) {
    const materials = A.MaterialRuntime.list();
    const m = materials.find((mm) => mm.title.indexOf(materialTitleContains) !== -1 &&
      A.QuestionRuntime.hasExam("teaching_material_" + mm.id));
    return m ? A.QuestionRuntime.getSet("teaching_material_" + m.id) : [];
  }

  const bioSet = realSetFor("生物全ch3");
  const q25 = bioSet.find((q) => q.id === "tm_2_q25");
  const q27 = bioSet.find((q) => q.id === "tm_2_q27");
  check("真實找到生物教材的題組依賴題 tm_2_q25／tm_2_q27", !!q25 && !!q27);
  if (q25) {
    check("tm_2_q25 不再指向「見第24題」，題幹資料已真實內含在自己的文字裡", q25.text.indexOf("見第") === -1);
    check("tm_2_q25 真的包含單系群的定義（真實複製自 tm_2_q24，非憑空杜撰）", q25.text.indexOf("單系群") !== -1 && q25.text.indexOf("並系群") !== -1);
  }
  if (q27) {
    check("tm_2_q27 不再指向「資料見第26題」，題幹資料已真實內含在自己的文字裡", q27.text.indexOf("見第") === -1);
    check("tm_2_q27 真的包含非洲豬瘟病原體檔案（真實複製自 tm_2_q26，非憑空杜撰）", q27.text.indexOf("非洲豬瘟") !== -1 && q27.text.indexOf("宿主") !== -1);
  }

  const civicsSet = realSetFor("所有權與物權");
  const q49 = civicsSet.find((q) => q.id === "tm_3_q49");
  const q50 = civicsSet.find((q) => q.id === "tm_3_q50");
  check("真實找到公民教材的題組依賴題 tm_3_q49／tm_3_q50", !!q49 && !!q50);
  if (q49) {
    check("tm_3_q49 原本錯誤指向「情境見第48題」（第48題其實與此題無關）已修正，不再誤導", q49.text.indexOf("見第48題") === -1);
  }
  if (q50) {
    check("tm_3_q50 不再只指向「情境見第48-49題」，真的內含阿誠與小錦的財產清冊資料", q50.text.indexOf("見第") === -1 && q50.text.indexOf("財產清冊") !== -1);
  }
}

/* ---- 13. 練習題章節標籤（PO 回報 2026-09-07：歷史課本練習題中沒有呈現
   章節內容）——tm_15（世界史第1章，2026-09-07 由 tm_6 依章節拆分而來）
   的每一題已在 questionbank.json 補上真實的 section 欄位（第1/2/3節）；
   TeachingMaterialAdapter.js 的 convertQuestions() 原本會把這個欄位直接
   丟棄（difficulty/knowledgePoint 也曾有過同樣的缺口，AI-112 AI-702/706
   已修過），已比照同一方式把 section 也真實傳遞出來，並在
   js/ui/QuestionCard.js（考試作答畫面）／js/ui/MaterialQuestionCard.js
   （教材詳情內的 AI 練習題列表）補上「章節：」的顯示——這裡直接驗證考試
   作答畫面（真實使用者看到的畫面）確實顯示得出來，不是只有資料存在而已。 ---- */
console.log("\n[13] 練習題章節標籤 — tm_15 的真實 section 從 Package 一路傳到考試作答畫面（PO 回報 2026-09-07）");
{
  /* tm_15 標記 semester=g2s1（高二上），DEFAULT_WORKSPACE 是 g1s2（高一
     下）——必須換成 g2s1 的 Workspace，否則 tm_15 會被誠實過濾掉，不是
     bug。 */
  const { window } = loadPage("quiz.html", {
    seedSession: { "ahs:workspace": { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] } }
  });
  const A = window.AHS;
  A.TeachingMaterialLoader.initialize();

  const idMap = A.PersistenceAdapter.load("teachingMaterialLoaderIdMap") || {};
  const runtimeId = idMap.tm_15;
  check("真實找到 tm_15（世界史第1章）對應的 Runtime 教材 id", !!runtimeId);

  if (runtimeId) {
    const fullExamId = "teaching_material_" + runtimeId;
    check("tm_15 真實已匯入題庫", A.QuestionRuntime.hasExam(fullExamId));
    const fullSet = A.QuestionRuntime.getSet(fullExamId);

    /* 直接用真實題目建立一個受控 examId（同 [11] 節做法），確保這裡看到
       的一定是「達文西《最後的晚餐》」這一題（原 tm_6 第27題／拆分後
       tm_15 第27題，section＝「第1章第3節：復古與創新兼具的文藝復興」），
       不依賴 drawCycle() 隨機抽題。 */
    const qDaVinci = fullSet.find((q) => q.text && q.text.indexOf("最後的晚餐") !== -1);
    check("真實題庫中找得到「達文西《最後的晚餐》」這一題（PO 截圖的原題）", !!qDaVinci);

    if (qDaVinci) {
      const controlledExamId = "teaching_material_section_controlled";
      A.QuestionRuntime.importQuestions(controlledExamId, [qDaVinci]);
      A.QuestionBankRuntime.ensureBank(controlledExamId, [qDaVinci]);
      const doc = window.document;
      const mount = A.QuizCenter.create(undefined, undefined, undefined, controlledExamId);
      doc.body.appendChild(mount);

      const metaText = (doc.querySelector(".qcard__meta") || {}).textContent || "";
      check("考試作答畫面（.qcard__meta）真實顯示「章節：」，不再只有難度/考點", metaText.indexOf("章節：") !== -1);
      check("顯示的章節內容真實是「第1章第3節：復古與創新兼具的文藝復興」（非捏造）",
        metaText.indexOf("第1章第3節：復古與創新兼具的文藝復興") !== -1);
      check("難度／考點仍然照常一起顯示（新增章節沒有擠掉既有欄位）",
        metaText.indexOf("難度：") !== -1 && metaText.indexOf("考點：") !== -1);
    }
  }
}

console.log("\n==============================");
console.log("KnowledgeEngineRegression: " + pass + " PASS / " + fail + " FAIL");
process.exit(fail === 0 ? 0 : 1);
