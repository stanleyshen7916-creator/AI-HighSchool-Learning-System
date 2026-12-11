/* tests/regression/MonthExamStyleRegression.js — 2026-12-02 模擬月考「下一次月考」的出題方式。

   依長榮 115-1 第二次段考（化學、地科）考卷調整：試卷結構依考次區分（目前進行中的第二次月考不變，
   current 改成 m3 才換）、依章節順序排列、各主題輪流抽題、附圖／題組／計算題軟性配比、
   多選題題幹加註「應選 N 項」。純 Node：以假資料載入 js/runtime/MonthExamRuntime.js。
   Run: node tests/regression/MonthExamStyleRegression.js */
"use strict";
const path = require("path");
const REPO = path.resolve(__dirname, "../..");
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; console.log("  PASS  " + name); } else { fail++; console.log("  FAIL  " + name); } }

const mem = {};
let period = "m2";
global.window = global;
global.AHS = {
  PersistenceAdapter: { save: (k, v) => { mem[k] = JSON.parse(JSON.stringify(v)); }, load: (k) => (k in mem ? mem[k] : null) },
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

/* 地科：主題 6～11 各 40 題（其中 14 題附圖、8 題組成兩個 4 題的題組），故意用不同的題庫順序。 */
const earthQs = [];
for (let t = 11; t >= 6; t--) {
  for (let i = 1; i <= 40; i++) {
    const extra = { section: "主題 " + t + " 練習" };
    if (i <= 14) { extra.figureSvg = "<svg></svg>"; }
    if (i >= 33) { extra.groupId = "T" + t + "G" + (i < 37 ? 1 : 2); }
    earthQs.push(q("tm_17", t * 100 + i, extra));
  }
}
/* 化學：單選 60 題（一半是計算題）、多選 14 題。 */
const chemQs = [];
for (let i = 1; i <= 60; i++) {
  chemQs.push(i % 2 ? q("tm_28", i, { question: "壓力 " + i + " atm 的氣體，體積 " + (i + 1) + " L，求莫耳數", options: ["(A)" + i, "(B)" + (i + 1), "(C)" + (i + 2), "(D)" + (i + 3)], answer: "(A)" + i })
    : q("tm_28", i, { question: "下列敘述何者正確？" }));
}
for (let i = 1; i <= 14; i++) {
  chemQs.push(q("tm_28", 100 + i, { question: "下列哪些正確？", options: ["(A)甲", "(B)乙", "(C)丙", "(D)丁", "(E)戊"], answer: "(A)(C)(E)" }));
}
AHS.TeachingMaterialData = [
  { materialId: "tm_17", material: { subject: "地球科學", school: "cjsh", semester: "g2s1", chapter: "地科" }, questions: earthQs },
  { materialId: "tm_28", material: { subject: "化學", school: "cjsh", semester: "g2s1", chapter: "氣體" }, questions: chemQs }
];
AHS.MonthExamTopics = { topics: { "cjsh|g2s1": { "地球科學": { from: 6, to: 11, label: "主題 6–11" } } } };
const topicOf = (x) => RT.topicOf(x);
const rngOf = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

console.log("\n[1] 試卷結構依考次區分");
{
  period = "m2";
  const e2 = RT.blueprintFor("地球科學");
  check("目前考次 m2：地科仍是第一次段考結構（40 題 × 2.5 分，沒有出題方式設定）", e2.sections[0].count === 40 && e2.sections[0].points === 2.5 && !e2.style);
  check("目前考次 m2：化學沒有出題方式設定", !RT.blueprintFor("化學").style);
  period = "m3";
  const e3 = RT.blueprintFor("地球科學");
  check("m3：地科 50 題 × 2 分 = 100 分", e3.sections[0].count === 50 && e3.sections[0].points === 2 && RT.blueprintTotal(e3) === 100);
  check("m3：地科依章節排列、各主題輪流、附圖與題組配比", e3.style.ordered === true && e3.style.topicBalance === true && e3.style.mix.figure > 0 && e3.style.mix.group > 0);
  const c3 = RT.blueprintFor("化學");
  check("m3：化學單選 24×3 + 多選 7×4 = 100 分，多選註明應選幾項", RT.blueprintTotal(c3) === 100 && c3.style.countHint === true && c3.style.mix.calc > 0);
  check("m3：沒有新結構的科目沿用原結構（數學）", RT.blueprintFor("數學").sections[0].count === 4);
  const tot = (n) => RT.blueprintTotal(RT.blueprintFor(n));
  check("m3：物理 12×5＋8×5＝100、多選註明應選幾項", tot("物理") === 100 && RT.blueprintFor("物理").style.countHint === true);
  check("m3：公民 43×2＋7×2＝100、歷史 50×2＝100", tot("公民與社會") === 100 && tot("歷史") === 100);
  check("m3：國文 27×2（多選暫缺）、英文 30＋20×2、生物 32×2＋11×2.4", tot("國文") === 54 && tot("英文") === 70 && Math.abs(tot("生物") - 90.4) < 1e-9);
  period = "m4";
  check("沒有該考次的結構時沿用原結構", RT.blueprintFor("地球科學").sections[0].count === 40);
}

console.log("\n[1b] 主題篩選依考次");
{
  period = "m2";
  check("m2：地科仍只出主題 6–11", !!RT.topicRule("地球科學") && RT.topicRule("地球科學").to === 11);
  AHS.MonthExamTopics.topics["cjsh|g2s1|m3"] = {};
  period = "m3";
  check("m3 設為空物件：不篩主題（不沿用 m2 的 6–11）", RT.topicRule("地球科學") === null);
  AHS.MonthExamTopics.topics["cjsh|g2s1|m3"] = { "地球科學": { from: 12, to: 14, label: "主題 12–14" } };
  check("m3 有自己的主題範圍時用它", RT.topicRule("地球科學").from === 12);
  period = "m4";
  check("沒有該考次的 key 時沿用原設定", RT.topicRule("地球科學").to === 11);
  delete AHS.MonthExamTopics.topics["cjsh|g2s1|m3"];
  period = "m3";
}

console.log("\n[2] 地科：50 題、各主題都出到、依主題順序、題組連續、附圖配比");
{
  period = "m3";
  for (let t = 1; t <= 12; t++) {
    const paper = RT.buildPaper("地球科學", ["tm_17"], rngOf(t * 7 + 3));
    const qs = paper.questions;
    const topics = qs.map(topicOf);
    const sorted = topics.every((x, i) => i === 0 || x >= topics[i - 1]);
    const eachTopic = [6, 7, 8, 9, 10, 11].every((k) => topics.filter((x) => x === k).length >= 6);
    const groupKeys = [...new Set(qs.filter((x) => RT.groupKeyOf(x)).map((x) => RT.groupKeyOf(x)))];
    const contiguous = groupKeys.every((k) => {
      const idx = qs.map((x, i) => (RT.groupKeyOf(x) === k ? i : -1)).filter((i) => i >= 0);
      return idx.length === 4 && idx[3] - idx[0] === 3;
    });
    const figures = qs.filter((x) => x.figureSvg).length;
    const grouped = qs.filter((x) => RT.groupKeyOf(x)).length;
    if (!(qs.length === 50 && sorted && eachTopic && contiguous && figures >= 22 && grouped >= 24)) {
      check("第 " + t + " 次：50 題 " + qs.length + "、主題遞增 " + sorted + "、主題都出到 " + eachTopic + "、題組連續 " + contiguous + "、附圖 " + figures + "、題組題 " + grouped, false);
      break;
    }
    if (t === 12) { check("12 份：50 題、依主題順序、6 個主題各 ≥ 6 題、題組連續、附圖 ≥ 22、題組題 ≥ 24", true); }
  }
  const p = RT.buildPaper("地球科學", ["tm_17"], rngOf(5));
  check("回報實際的附圖與題組題數", p.sections[0].mixActual.figure >= 22 && p.sections[0].mixActual.group >= 24);
  period = "m2";
  const old = RT.buildPaper("地球科學", ["tm_17"], rngOf(5));
  const oldTopics = old.questions.map(topicOf);
  check("目前考次 m2：仍是原本的出題方式（40 題、隨機順序）", old.questions.length === 40 && !oldTopics.every((x, i) => i === 0 || x >= oldTopics[i - 1]));
}

console.log("\n[3] 化學：計算題配比與多選題註明應選幾項");
{
  period = "m3";
  const paper = RT.buildPaper("化學", ["tm_28"], rngOf(11));
  const single = paper.sections[0], multi = paper.sections[1];
  check("單選 24 題、多選 7 題", single.count === 24 && multi.count === 7);
  check("計算題至少 14 題（約三分之二）", single.mixActual.calc >= 14);
  check("多選部分標記要加註應選幾項，單選不加", multi.countHint === true && single.countHint === false);
  const mq = paper.questions.filter((x) => RT.kindOf(x) === "multi")[0];
  check("多選題的應選項數＝正確選項數", RT.multiCount(mq) === 3);
  check("單選題不是多選", RT.multiCount(paper.questions[0]) === 0);
}

console.log("\nMonthExamStyleRegression: " + pass + " PASS / " + fail + " FAIL");
process.exit(fail ? 1 : 0);
