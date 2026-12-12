/* scripts/maintenance/BuildExamReview.js — 月考資料的複習重點。

   讀 docs/QA/m2-review/<科目>.json（cloud-A 解題與判讀的結果），檢查後產生
   js/data/ExamReviewM2.js。同型題的題目文字由題庫帶入，不需要手抄。
   用法：node scripts/maintenance/BuildExamReview.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..", "..");
const SOURCE = path.join(ROOT, "docs", "QA", "m2-review");
const EXAM = "115-1-m2";
const LEVELS = ["A", "B", "C"]; /* A 同型、B 同考點、C 未命中 */
const FIELDS = ["answer", "basis", "confidence", "explanation", "topic", "page", "calc", "level"];

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), ctx);
load("js/data/TeachingMaterialIndex.js");
load("js/data/ExamArchiveData.js");
fs.readdirSync(path.join(ROOT, "js", "data"))
  .filter((f) => /^ExamArchive.+\.js$/.test(f) && f !== "ExamArchiveData.js")
  .forEach((f) => load("js/data/" + f));

const bank = {};
ctx.AHS.TeachingMaterialIndex.forEach((m) => {
  load(m.content.file);
  (ctx.AHS.TeachingMaterialContentStore[m.materialId].questions || []).forEach((q) => { bank[q.id] = q; });
});

const problems = [];
const out = {};
const files = fs.existsSync(SOURCE) ? fs.readdirSync(SOURCE).filter((f) => f.endsWith(".json")).sort() : [];
files.forEach((f) => {
  const id = f.replace(/\.json$/, "");
  const subject = ctx.AHS.ExamArchiveData.subjects.find((s) => s.examId === EXAM && s.id === id);
  if (!subject) { problems.push(f + "：第二次段考沒有科目 " + id); return; }
  const questions = {};
  subject.sections.forEach((sec) => sec.questions.forEach((q) => { questions[String(q.no)] = q; }));
  const review = JSON.parse(fs.readFileSync(path.join(SOURCE, f), "utf8"));
  out[id] = {};
  Object.keys(review).forEach((no) => {
    const where = f + " 第 " + no + " 題";
    const r = review[no];
    if (!questions[no]) { problems.push(where + "：考卷沒有這一題"); return; }
    if (!LEVELS.includes(r.level)) { problems.push(where + "：level 必須是 " + LEVELS.join("／")); }
    if (!r.page) { problems.push(where + "：缺 page（查不到就寫「教材未涵蓋」）"); }
    const answer = questions[no].answer || r.answer;
    if (!answer) { problems.push(where + "：沒有答案"); }
    if (r.answer && !["確認", "推論"].includes(r.basis)) { problems.push(where + "：basis 必須是【確認】或【推論】"); }
    if (r.calc && !(r.explanation || questions[no].explanation)) { problems.push(where + "：計算題沒有詳解"); }
    const similar = (r.similar || []).map((sid) => {
      const q = bank[sid];
      if (!q) { problems.push(where + "：題庫沒有 " + sid); return null; }
      const text = String(q.question).replace(/\s+/g, " ");
      return { id: sid, kp: q.knowledgePoint || "", text: text.length > 60 ? text.slice(0, 60) + "…" : text };
    }).filter(Boolean);
    if (r.level !== "C" && !similar.length) { problems.push(where + "：level 是 A、B 就要列出 similar"); }
    const entry = { similar: similar };
    FIELDS.forEach((k) => { if (r[k] !== undefined) { entry[k] = r[k]; } });
    out[id][no] = entry;
  });
});

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const data = {};
if (files.length) { data[EXAM] = out; }
fs.writeFileSync(path.join(ROOT, "js", "data", "ExamReviewM2.js"),
  "/* GENERATED FILE, do not hand-edit — scripts/maintenance/BuildExamReview.js\n" +
  "   月考資料的複習重點：答案、詳解、課本頁碼、測驗中心同型題。 */\n" +
  "window.AHS = window.AHS || {};\n" +
  "AHS.ExamReviewData = " + JSON.stringify(data) + ";\n");
console.log("ExamReviewM2.js：" + Object.keys(out).map((k) => k + " " + Object.keys(out[k]).length + " 題").join("、"));
