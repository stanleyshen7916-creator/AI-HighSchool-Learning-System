/* tests/regression/MonthExamNoRepeatRegression.js — 2026-12-08 模擬月考連考不重複（AHS-OPS-3）。

   題庫夠大時，連續出好幾份卷不應重複出題：
   [1] 題組多的科目（英文克漏字一組 8 題）：連考第 2 份起題組優先、單題補零頭，第 3 份仍湊得滿且不重複。
   [2] m3 出題方式（附圖題配比＋主題平衡）：配比只用沒出過的題，附圖題用完就停，不再重抽出過的附圖題。
   [3] 第一份卷（沒有作答紀錄）維持原本的隨機挑法：題組比例不因本次修改而升高。
   純 Node：以假資料載入 js/runtime/MonthExamRuntime.js。
   Run: node tests/regression/MonthExamNoRepeatRegression.js */
"use strict";
const path = require("path");
const REPO = path.resolve(__dirname, "../..");
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; console.log("  PASS  " + name); } else { fail++; console.log("  FAIL  " + name); } }

const mem = {};
let period = "m2";
global.window = global;
global.AHS = {
  PersistenceAdapter: { save: (k, v) => { mem[k] = JSON.parse(JSON.stringify(v)); }, load: (k) => (k in mem ? JSON.parse(JSON.stringify(mem[k])) : null) },
  WorkspaceRuntime: { getCurrent: () => ({ studentId: "s", schoolId: "cjsh", semesterIds: ["g2s1"] }) },
  ExamPeriod: { workspaceCurrent: () => ({ id: period, label: period }), ofMaterialId: () => null },
  WrongBookRuntime: { sync: () => {} }
};
require(path.join(REPO, "js/data/MonthExamBlueprint.js"));
require(path.join(REPO, "js/runtime/MonthExamRuntime.js"));
const RT = AHS.MonthExamRuntime;

function q(mid, n, extra) {
  return Object.assign({ id: mid + "_q" + n, questionNumber: String(n), type: "single_choice",
    question: "Q" + n, options: ["(A)a" + n, "(B)b" + n, "(C)c" + n, "(D)d" + n], answer: "(A)a" + n, explanation: "E" + n }, extra || {});
}
/* 英文：18 組克漏字（每組 8 題）＋56 題單題＝200 題，每份 50 題（30＋20），理論上可出 4 份不重複。 */
const engQs = [];
for (let g = 1; g <= 18; g++) { for (let i = 1; i <= 8; i++) { engQs.push(q("tm_98", g * 100 + i, { groupId: "C" + g })); } }
for (let i = 1; i <= 56; i++) { engQs.push(q("tm_98", 5000 + i)); }
/* 地科：主題 12～14 各 80 題，其中每主題只有 10 題附圖；m3 每份 50 題、附圖配比 45%。 */
const earthQs = [];
for (let t = 12; t <= 14; t++) {
  for (let i = 1; i <= 80; i++) {
    earthQs.push(q("tm_17", t * 1000 + i, Object.assign({ section: "主題 " + t + " 練習" }, i <= 10 ? { figureSvg: "<svg></svg>" } : {})));
  }
}
AHS.TeachingMaterialData = [
  { materialId: "tm_98", material: { subject: "英文", school: "cjsh", semester: "g2s1", chapter: "L4" }, questions: engQs },
  { materialId: "tm_17", material: { subject: "地球科學", school: "cjsh", semester: "g2s1", chapter: "地科" }, questions: earthQs }
];
AHS.MonthExamTopics = { topics: { "cjsh|g2s1|m3": {} } };
const rngOf = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* 連續出 n 份卷，每份交卷後寫入作答紀錄；回傳 { papers, full, repeated }。 */
function consecutive(subject, mids, n, seed) {
  mem["monthexam:history"] = [];
  const rng = rngOf(seed);
  const seen = new Set();
  let full = true, repeated = false;
  const papers = [];
  for (let k = 0; k < n; k++) {
    const p = RT.buildPaper(subject, mids, rng);
    if (!p.sections.every((s) => s.count >= s.want)) { full = false; }
    if (p.questions.some((x) => seen.has(x.id))) { repeated = true; }
    p.questions.forEach((x) => seen.add(x.id));
    mem["monthexam:history"].push({ subject: subject, rows: p.questions.map((x) => ({ qid: x.id })) });
    papers.push(p);
  }
  return { papers, full, repeated };
}

console.log("\n[1] 題組多的科目：連考 3 份不重複");
{
  period = "m2";
  let ok = 0;
  for (let s = 1; s <= 20; s++) { const r = consecutive("英文", ["tm_98"], 3, s * 7919); if (r.full && !r.repeated) { ok++; } }
  check("英文 20 組亂數都能連考 3 份、份份湊滿 50 題且不重複（實得 " + ok + "/20）", ok === 20);
  const r4 = consecutive("英文", ["tm_98"], 4, 12345);
  check("題庫剛好夠 4 份時，第 4 份仍湊滿且不重複", r4.full && !r4.repeated);
}

console.log("\n[2] m3 附圖配比不再重抽出過的附圖題");
{
  period = "m3";
  let ok = 0;
  for (let s = 1; s <= 10; s++) { const r = consecutive("地球科學", ["tm_17"], 3, s * 104729); if (r.full && !r.repeated) { ok++; } }
  check("地科 m3 連考 3 份都不重複（實得 " + ok + "/10）", ok === 10);
  const r = consecutive("地球科學", ["tm_17"], 2, 99991);
  const fig = r.papers.map((p) => p.questions.filter((x) => x.figureSvg).length);
  check("第 1 份附圖題達配比（≥ 22 題，實得 " + fig[0] + "）", fig[0] >= 22);
  check("第 2 份附圖題只用剩下沒出過的（≤ 8 題，實得 " + fig[1] + "）", fig[1] <= 8);
}

console.log("\n[3] 第一份卷維持隨機挑法");
{
  period = "m2";
  let g = 0, t = 0;
  for (let s = 1; s <= 20; s++) {
    mem["monthexam:history"] = [];
    const p = RT.buildPaper("英文", ["tm_98"], rngOf(s * 31));
    t += p.questions.length; g += p.questions.filter((x) => x.groupId).length;
  }
  const share = g / t;
  check("沒有作答紀錄時題組題比例接近題庫比例 72%，未被拉到幾乎全題組（實得 " + Math.round(share * 100) + "%）", share < 0.9);
}

console.log("\n[4] 只有 3、4、10 題題組時，首卷仍湊滿 30＋20");
{
  period = "m3";
  const qs = [];
  const sizes = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 4, 4, 4, 3, 3, 3, 3, 3, 3];
  sizes.forEach((size, g) => { for (let i = 1; i <= size; i++) { qs.push(q("tm_152", g * 100 + i, { groupId: "G" + g })); } });
  AHS.TeachingMaterialData.push({ materialId: "tm_152", material: { subject: "英文", school: "cjsh", semester: "g2s1", chapter: "L4-6" }, questions: qs });
  let ok = 0;
  for (let s = 1; s <= 200; s++) {
    mem["monthexam:history"] = [];
    if (RT.buildPaper("英文", ["tm_152"], rngOf(s * 48271)).sections.every((x) => x.count === x.want)) { ok++; }
  }
  check("200 組亂數首卷都湊滿（實得 " + ok + "/200）", ok === 200);
}

console.log("\nMonthExamNoRepeatRegression: " + pass + " PASS / " + fail + " FAIL");
if (fail) { process.exit(1); }
