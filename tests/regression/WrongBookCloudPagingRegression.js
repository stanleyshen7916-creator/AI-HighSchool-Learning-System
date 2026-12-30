/* tests/regression/WrongBookCloudPagingRegression.js — 2026-12-30：雲端單次最多回 1000 列，
   錯題本讀不全，月考回填因此每次重複新增。用會照 PostgREST 規則回應的假雲端驗證。
   Run: node tests/regression/WrongBookCloudPagingRegression.js */
"use strict";
const path = require("path");
const REPO = path.join(__dirname, "..", "..");
const memory = {};
global.window = global;
window.sessionStorage = {
  getItem: (k) => (k in memory ? memory[k] : null),
  setItem: (k, v) => { memory[k] = String(v); },
  removeItem: (k) => { delete memory[k]; }
};
["js/core/PersistenceAdapter.js", "js/repository/Repository.js", "js/runtime/WrongBookRuntime.js"].forEach((f) => require(path.join(REPO, f)));

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name); }
}

const uuid = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const T = (d) => "2026-" + d + "T00:00:00+00:00";
let seq = 0;
function row(qid, over) {
  seq += 1;
  return Object.assign({ id: uuid(seq), local_question_id: qid, question_id: null, material_id: null, subject_id: "s1",
    knowledge_point: "kp", question_text: "Q " + qid, your_answer: "B", correct_answer: "A", explanation: "e",
    options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], error_count: 1, correct_streak: 0, correct_count: 0,
    mastered_at: null, bookmarked: false, archived: false, deleted_at: null,
    first_error_at: T("12-01"), last_error_at: T("12-01"), updated_at: T("12-01") }, over);
}

const cloud = [];
/* 學生刪除過、之後被回填重複新增的題 */
cloud.push(row("tm_2_q1", { deleted_at: T("11-06"), updated_at: T("11-06"), error_count: 2 }));
/* 有學習進度、之後被重複新增的題 */
cloud.push(row("tm_2_q2", { correct_streak: 1, correct_count: 3, error_count: 2, updated_at: T("12-02") }));
for (let i = 0; i < 1200; i++) {
  cloud.push(row("tm_2_q" + (1 + (i % 2)), { first_error_at: T("12-20"), last_error_at: T("12-20"), updated_at: T("12-20") }));
}
/* 今天的化學錯題排在 1000 列之後 */
for (let i = 1; i <= 10; i++) { cloud.push(row("tm_168_q" + i, { last_error_at: T("12-30") })); }
const exam = { subject_code: "math", rows: [1, 2].map((n) => ({ qid: "tm_2_q" + n, correct: false, answer: "A", given: "B", options: ["a", "b"] })) };

const inserts = [];
let reads = [];
let failPage = false;
function FakeRepo() {}
FakeRepo.prototype = Object.create(AHS.Repository.prototype);
FakeRepo.prototype.read = function (table, query) {
  reads.push(query);
  if (table !== "wrong_book") { return Promise.resolve({ data: [exam], error: null }); }
  const p = new URLSearchParams(query);
  if (failPage && /^gt\./.test(p.get("id") || "")) { return Promise.resolve({ data: null, error: { status: 500, message: "x" } }); }
  let out = cloud.slice();
  const id = p.get("id");
  if (id && id.startsWith("gt.")) { out = out.filter((r) => r.id > id.slice(3)); }
  if (id && id.startsWith("in.")) { const ids = id.slice(4, -1).split(","); out = out.filter((r) => ids.includes(r.id)); }
  out = out.slice(0, Math.min(1000, +(p.get("limit") || 1000)));
  if (p.get("select")) { const cols = p.get("select").split(","); out = out.map((r) => Object.fromEntries(cols.map((c) => [c, r[c]]))); }
  return Promise.resolve({ data: out, error: null });
};
FakeRepo.prototype.insert = function (t, r) { inserts.push(r); return Promise.resolve({ data: [Object.assign({ id: uuid(999999) }, r)], error: null }); };
FakeRepo.prototype.update = function (t, q, r) { return Promise.resolve({ data: [r], error: null }); };

AHS.Subjects = { math: { name: "數學" }, chemistry: { name: "化學" } };
let codeLookups = 0;
AHS.SyncBridge = {
  isConfigured: () => true, identity: () => ({ userId: "u", studentProfileId: "p" }),
  subjectIdFor: () => Promise.resolve("s1"),
  subjectCodeFor: () => { codeLookups += 1; return Promise.resolve("chemistry"); },
  pushFireAndForget: (f) => { f(); }
};
AHS.RepositoryFactory = { create: () => new FakeRepo() };

(async function () {
  console.log("WrongBook Cloud Paging Regression");
  const W = AHS.WrongBookRuntime;
  const before = JSON.stringify(cloud);

  failPage = true;
  const failed = await W.pullFromRepository();
  check("中途讀取失敗時不採用不完整的清單、也不回填", !!failed.error && inserts.length === 0 && W.isEmpty());
  failPage = false;

  await W.pullFromRepository();
  await new Promise((r) => setTimeout(r, 20));
  const by = {};
  W.list().forEach((i) => { (by[i.questionId] = by[i.questionId] || []).push(i); });
  check("1000 列之後的化學錯題讀得到，內容完整", [...Array(10)].every((_, i) => (by["tm_168_q" + (i + 1)] || []).length === 1) &&
    by.tm_168_q3[0].question === "Q tm_168_q3" && by.tm_168_q3[0].options.length === 2);
  check("重複的題只留一筆，學習進度保留", by.tm_2_q2.length === 1 && by.tm_2_q2[0].correctCount === 3);
  check("刪除過的題不會被重複列帶回來", !by.tm_2_q1);
  check("月考回填不再重複新增", inserts.length === 0);
  check("科目只查一次", codeLookups === 1);

  reads = [];
  await W.pullFromRepository();
  check("第二次載入不重新下載題目內容", !reads.some((q) => /id=in\./.test(q)) && W.getById(by.tm_168_q3[0].id).question === "Q tm_168_q3");

  const view = await W.readOnlyView("p", "g2s1");
  check("家長檢視同樣完整、不重複、不含已刪除", view.list().length === 11);
  check("雲端資料沒有被改動", JSON.stringify(cloud) === before);

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
