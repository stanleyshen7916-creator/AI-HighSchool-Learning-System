/* tests/regression/MonthExamRegression.js — 模擬月考專區（2026-10-05）出題與計時規則。
   純 Node：以假資料載入 js/runtime/MonthExamRuntime.js。 */
"use strict";
const path = require("path");
const REPO = path.resolve(__dirname, "../..");
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; console.log("  PASS  " + name); } else { fail++; console.log("  FAIL  " + name); } }

const mem = {};
global.window = global;
global.AHS = {
  PersistenceAdapter: { save: (k, v) => { mem[k] = JSON.parse(JSON.stringify(v)); }, load: (k) => (k in mem ? mem[k] : null) },
  WorkspaceRuntime: { getCurrent: () => ({ studentId: "s", schoolId: "zwsh", semesterIds: ["g2s1"] }) }
};
const synced = [];
AHS.WrongBookRuntime = { sync: (g) => synced.push(g) };

function q(mid, n, extra) {
  return Object.assign({ id: mid + "_q" + n, questionNumber: String(n), type: "single_choice",
    question: "Q" + n, options: ["A" + n, "B" + n, "C" + n, "D" + n], answer: "A" + n, explanation: "E" + n }, extra || {});
}
const mathQs = [];
for (let i = 1; i <= 40; i++) mathQs.push(q("tm_90", i));
for (let g = 0; g < 3; g++) for (let k = 0; k < 4; k++) {
  const n = 100 + g * 10 + k;
  mathQs.push(q("tm_90", n, { section: "單元練習（" + (100 + g * 10) + "-" + (103 + g * 10) + "題組）" }));
}
const chemQs = []; for (let i = 1; i <= 70; i++) chemQs.push(q("tm_91", i));
const smallQs = []; for (let i = 1; i <= 7; i++) smallQs.push(q("tm_92", i));
smallQs.push(Object.assign(q("tm_92", 8), { type: "short_answer" }));
AHS.TeachingMaterialData = [
  { materialId: "tm_90", material: { subject: "數學", school: "zwsh", semester: "g2s1", chapter: "第一章" }, questions: mathQs },
  { materialId: "tm_91", material: { subject: "化學", school: "zwsh", semester: "g2s1", chapter: "第三章" }, questions: chemQs },
  { materialId: "tm_92", material: { subject: "歷史", school: "zwsh", semester: "g2s1", chapter: "第一章" }, questions: smallQs },
  { materialId: "tm_93", material: { subject: "化學", school: "cjsh", semester: "g2s1", chapter: "別校" }, questions: chemQs }
];
AHS.MonthExamConfig = { ranges: { "zwsh|g2s1": { "化學": ["tm_91"] } } };
require(path.join(REPO, "js/runtime/MonthExamRuntime.js"));
const RT = AHS.MonthExamRuntime;

console.log("\n[1] 科目與範圍");
const subjects = RT.listSubjects().map((s) => s.subject).sort();
check("只列出目前學校／學期的科目", JSON.stringify(subjects) === JSON.stringify(["化學", "數學", "歷史"]));
check("有管理者預設時用預設範圍", RT.getRange("化學").source === "admin");
RT.setRange("歷史", ["tm_92"]);
check("學生自行調整的範圍優先", RT.getRange("歷史").source === "student");
check("都沒有時為全部教材", RT.getRange("數學").source === "all");

console.log("\n[2] 出題規則");
for (let t = 0; t < 30; t++) {
  const paper = RT.buildPaper("數學", ["tm_90"]);
  const singles = paper.questions.filter((x) => !RT.groupKeyOf(x)).length;
  const groupIds = paper.questions.filter((x) => RT.groupKeyOf(x)).map((x) => RT.groupKeyOf(x));
  const contiguous = groupIds.every((k) => {
    const idx = paper.questions.map((x, i) => (RT.groupKeyOf(x) === k ? i : -1)).filter((i) => i >= 0);
    return idx.length === 4 && idx[3] - idx[0] === 3;
  });
  if (!(singles <= 30 && paper.questions.length <= 50 && contiguous && singles === 30)) {
    check("數學：單題 30 題、題組整組連續、總數 ≤ 50（第 " + t + " 次）", false); break;
  }
  if (t === 29) check("數學：單題 30 題、題組整組連續、總數 ≤ 50（30 次隨機）", true);
}
const chem = RT.buildPaper("化學", ["tm_91"]);
check("其他科：50 題", chem.questions.length === 50);
const a = RT.buildPaper("化學", ["tm_91"]).questions.map((x) => x.id).join();
const b = RT.buildPaper("化學", ["tm_91"]).questions.map((x) => x.id).join();
check("每次重新隨機出題", a !== b);
const small = RT.buildPaper("歷史", ["tm_92"]);
check("題庫不足時全部出題、只收選擇題", small.questions.length === 7 && small.poolSize === 7);

console.log("\n[3] 計時與批改");
const t0 = 1_000_000;
const s = RT.start("化學", ["tm_91"], { now: t0 });
check("開始作答：50 題、60 分鐘", s.items.length === 50 && s.durationMs === 60 * 60 * 1000);
const first = RT.findQuestion(s.items[0].qid);
check("時間內可以作答", RT.answer(first.id, first.answer, t0 + 1000));
check("時間到不得再作答", RT.answer(first.id, "x", t0 + 60 * 60 * 1000) === false);
check("時間未到不會自動交卷", RT.settleExpired(t0 + 10) === null && RT.active() !== null);
const r = RT.settleExpired(t0 + 60 * 60 * 1000 + 1);
check("時間到自動交卷，未作答視為答錯", r && r.timedOut && r.correct === 1 && r.unanswered === 49 && r.total === 50);
check("分數以題數平分（1/50 = 2 分）", r.score === 2);
check("交卷後清除進行中的考卷並留下紀錄", RT.active() === null && RT.history().length === 1);
check("錯題（含未作答）加入知識弱點", synced.length === 1 && synced[0].wrong.length === 49 && synced[0].wrong[0].yourAnswer === "（未作答）");

console.log("\n[4] 2026-10-09 只收單選與多選題（不收是非題），多選全對才得分");
{
  const tf = { id: "tm_94_q1", type: "true_false", question: "TF", options: ["正確", "錯誤"], answer: "正確" };
  const multi = { id: "tm_94_q2", type: "single_choice", question: "【多選題】M", options: ["(A) a", "(B) b", "(C) c", "(D) d"], answer: "(B)(D)" };
  const letter = { id: "tm_94_q3", type: "single_choice", question: "L", options: ["(A) a", "(B) b", "(C) c"], answer: "(C)" };
  const broken = { id: "tm_94_q4", type: "single_choice", question: "X", options: ["(A) a", "(B) b"], answer: "(B)(E)" };
  check("不收是非題", RT.usable(tf) === false);
  check("收多選題、答案只寫代號的單選題", RT.usable(multi) && RT.usable(letter));
  check("答案對不上選項的題目不收", RT.usable(broken) === false);
  AHS.TeachingMaterialData.push({ materialId: "tm_94", material: { subject: "生物", school: "zwsh", semester: "g2s1", chapter: "x" }, questions: [tf, multi, letter, broken] });
  const t1 = 9000000;
  const s2 = RT.start("生物", ["tm_94"], { now: t1 });
  check("試卷只有 2 題（多選＋單選），選項自帶代號不打亂", s2.items.length === 2 &&
    s2.items.every((it) => it.order.join() === RT.findQuestion(it.qid).options.map((_, i) => i).join()));
  RT.answer("tm_94_q2", "(B) b", t1 + 1); RT.answer("tm_94_q2", "(A) a", t1 + 2); RT.answer("tm_94_q2", "(A) a", t1 + 3); RT.answer("tm_94_q2", "(D) d", t1 + 4);
  check("多選題可複選、再點一次取消", JSON.stringify(RT.active().answers.tm_94_q2) === JSON.stringify(["(B) b", "(D) d"]));
  RT.answer("tm_94_q3", "(C) c", t1 + 5);
  const r2 = RT.submit({ now: t1 + 10 });
  const rm = r2.rows.find((x) => x.qid === "tm_94_q2");
  check("多選全對得分；答案以 (B)(D) 呈現", r2.correct === 2 && rm.correct && rm.answer === "(B)(D)" && rm.given === "(B)(D)");
  delete mem["monthexam:history"]; delete mem["monthexam:seen"]; /* 做過的題不再出，重考同一份前清紀錄 */
  RT.start("生物", ["tm_94"], { now: t1 + 100 });
  RT.answer("tm_94_q2", "(B) b", t1 + 101);
  const r3 = RT.submit({ now: t1 + 110 });
  const wm = r3.rows.find((x) => x.qid === "tm_94_q2");
  check("少選一個算錯；知識弱點紀錄代號 B／BD（重做時可比對）", !wm.correct && wm.given === "(B)" && wm.answer === "(B)(D)" &&
    synced[synced.length - 1].wrong.some((w) => w.questionId === "tm_94_q2" && w.correctAnswer === "BD" && w.yourAnswer === "B"));
}

console.log("\n[5] 2026-10-09 也收舊版教材庫（國文、英文）的單選題");
{
  AHS.Subjects = { chinese: { name: "國文" } };
  const recs = [{ id: "chinese-l1", metadata: { subject: "chinese", workspaceSchool: "zwsh", workspaceSemester: "g2s1", chapter: "第一課", unit: "勞山道士" },
    questionBank: { singleChoice: [
      { id: "chinese-l1-q1", text: "C1", options: [{ key: "A", text: "甲" }, { key: "B", text: "乙" }], correctAnswer: "B", explanation: "e" },
      { id: "chinese-l1-q2", text: "C2", options: [{ key: "A", text: "甲" }], correctAnswer: "Z" }] } },
    { id: "other-school", metadata: { subject: "chinese", workspaceSchool: "cjsh", workspaceSemester: "g2s1", chapter: "x" },
      questionBank: { singleChoice: [{ id: "o1", text: "O", options: [{ key: "A", text: "a" }, { key: "B", text: "b" }], correctAnswer: "A" }] } }];
  AHS.MaterialRepository = { list: () => JSON.parse(JSON.stringify(recs)) };
  const zh = RT.listSubjects().filter((x) => x.subject === "國文")[0];
  check("國文出現在科目清單（只算目前學校、答案對得上的題目）", zh && zh.materials.length === 1 && zh.materials[0].materialId === "repo:chinese-l1" && zh.materials[0].count === 1);
  const t2 = 20000000;
  const s3 = RT.start("國文", ["repo:chinese-l1"], { now: t2 });
  const fq = RT.findQuestion("chinese-l1-q1");
  check("選項轉成文字、正確答案轉成選項文字", s3.items.length === 1 && fq && fq.answer === "乙" && fq.options.join() === "甲,乙");
  RT.answer("chinese-l1-q1", "乙", t2 + 1);
  const r4 = RT.submit({ now: t2 + 2 });
  check("可作答與批改", r4.correct === 1 && r4.total === 1);
}

console.log("\n[6] 2026-10-27 依段考結構出題、配分與選填題");
{
  require(path.join(REPO, "js/utils/QuestionKind.js"));
  AHS.MaterialRepository = null;
  AHS.MonthExamBlueprint = { blueprints: { "zwsh|g2s1": { "數學": { source: "測試結構。", sections: [
    { title: "一、單選題", kind: "single", count: 3, points: 4 },
    { title: "二、多選題", kind: "multi", count: 2, points: 8, scoring: "8520" },
    { title: "三、選填題", kind: "fill", count: 2, points: 6 }] } } } };
  const opts5 = ["(A) a", "(B) b", "(C) c", "(D) d", "(E) e"];
  const bpQs = [];
  for (let i = 1; i <= 6; i++) bpQs.push(q("tm_95", i));
  bpQs.push(Object.assign(q("tm_95", 7), { options: opts5, answer: "(A)(C)" }), Object.assign(q("tm_95", 8), { options: opts5, answer: "(B)(D)(E)" }),
    Object.assign(q("tm_95", 9), { options: opts5, answer: "(A)(B)" }));
  bpQs.push({ id: "tm_95_q10", questionNumber: "10", type: "fill_blank", question: "F1", answer: "2/3", explanation: "e" },
    { id: "tm_95_q11", questionNumber: "11", type: "calculation", question: "F2", answer: "(1) 3√2；(2) π/4", explanation: "e" },
    { id: "tm_95_q12", questionNumber: "12", type: "calculation", question: "F3", answer: "y ＝ sin(x − π/2)", explanation: "e" },
    { id: "tm_95_q13", questionNumber: "13", type: "fill_blank", question: "F4", answer: "5", explanation: "e" });
  AHS.TeachingMaterialData.push({ materialId: "tm_95", material: { subject: "數學", school: "zwsh", semester: "g2s1", chapter: "第二章" }, questions: bpQs });
  check("要寫式子的計算題不當選填（只收數值答案）", RT.kindOf(bpQs[11]) === null && RT.kindOf(bpQs[9]) === "fill" && RT.kindOf(bpQs[10]) === "fill");
  const paper = RT.buildPaper("數學", ["tm_95"]);
  const bySec = [0, 1, 2].map((si) => paper.questions.filter((x) => x.sectionIndex === si));
  check("依結構抽題：單選 3、多選 2、選填 2，各部分題型正確",
    bySec[0].length === 3 && bySec[1].length === 2 && bySec[2].length === 2 &&
    bySec[0].every((x) => RT.kindOf(x) === "single") && bySec[1].every((x) => RT.kindOf(x) === "multi") && bySec[2].every((x) => RT.kindOf(x) === "fill"));
  check("計分規則：8-5-2-0、(n−2k)/n、倒扣 1/5、未作答 0 分",
    RT.multiPoints("8520", 8, 5, 0, true) === 8 && RT.multiPoints("8520", 8, 5, 1, true) === 5 && RT.multiPoints("8520", 8, 5, 2, true) === 2 &&
    RT.multiPoints("8520", 8, 5, 3, true) === 0 && RT.multiPoints("n2k", 4, 5, 1, true) === 2.4 && RT.multiPoints("fifth", 2.4, 5, 2, true) === 1.44 &&
    RT.multiPoints("n2k", 4, 5, 0, false) === 0);
  const t3 = 30000000;
  const s4 = RT.start("數學", ["tm_95"], { now: t3, rng: () => 0.1 });
  check("試卷記錄各部分與配分", s4.sections.length === 3 && s4.sections[2].points === 6 && s4.items.filter((x) => x.fill).length === 2);
  s4.items.forEach((it) => {
    const fq = RT.findQuestion(it.qid);
    if (it.fill) { RT.answer(it.qid, AHS.QuestionKind.parts(fq.answer), t3 + 1); }
    else if (it.multi) { RT.answer(it.qid, fq.options[0], t3 + 1); }
    else { RT.answer(it.qid, fq.answer, t3 + 1); }
  });
  const r5 = RT.submit({ now: t3 + 2 });
  const fills = r5.rows.filter((x) => x.fill);
  check("選填題輸入正確答案得滿分（分數、√、π）", fills.length === 2 && fills.every((x) => x.correct && x.earned === 6));
  check("總分依配分計算，滿分 = 3×4 + 2×8 + 2×6 = 40", r5.maxScore === 40 && r5.rawScore === 12 + 12 + r5.rows.filter((x) => x.multi).reduce((n, x) => n + x.earned, 0) &&
    r5.score === Math.round(r5.rawScore / 40 * 1000) / 10);
  const s5 = RT.start("數學", ["tm_95"], { now: t3 + 10 });
  const fillIt = s5.items.find((x) => x.fill);
  RT.answer(fillIt.qid, ["999", "999"].slice(0, fillIt.parts), t3 + 11);
  const r6 = RT.submit({ now: t3 + 12 });
  const wf = r6.rows.find((x) => x.qid === fillIt.qid);
  check("選填答錯 0 分，錯題以計算題（SELF_CORRECT）加入知識弱點", !wf.correct && wf.earned === 0 &&
    synced[synced.length - 1].wrong.some((w) => w.questionId === fillIt.qid && w.correctAnswer === AHS.QuestionKind.SELF_CORRECT));
  AHS.MonthExamBlueprint = null;
}

console.log("\n[QB3] 做過的題目不再出（2026-12-13）");
{
  delete mem["monthexam:history"]; delete mem["monthexam:seen"]; delete mem["monthexam:active"];
  const tq = 1e12;
  const p1 = RT.start("化學", ["tm_91"], { now: tq });
  const r1 = RT.submit({ now: tq + 1 });
  const first = new Set(r1.rows.map((x) => x.qid));
  const p2 = RT.buildPaper("化學", ["tm_91"]);
  check("第二份只出沒做過的 20 題，不補做過的題", p1.items.length === 50 && p2.questions.length === 20 && p2.questions.every((x) => !first.has(x.id)));
  const ids = new Set(p2.questions.map((x) => x.id));
  check("同一份考卷內沒有重複題目", ids.size === p2.questions.length);
  delete mem["monthexam:history"];
  check("成績紀錄清掉（只留最近 20 份）後，做過的題仍不再出", RT.buildPaper("化學", ["tm_91"]).questions.length === 20);
  const left = p2.questions.map((x) => x.id);
  AHS.WrongBookRuntime.list = () => [{ questionId: left[0] }];
  const p3 = RT.buildPaper("化學", ["tm_91"]).questions.map((x) => x.id);
  check("錯題本裡的題（含測驗中心答錯的）也不再出", p3.length === 19 && p3.indexOf(left[0]) === -1);
  AHS.WrongBookRuntime.list = () => left.map((id) => ({ questionId: id }));
  let msg = "";
  try { RT.start("化學", ["tm_91"], { now: tq + 9 }); } catch (e) { msg = e.message; }
  check("全部做過時不開考卷，說明新題已做完", /新題已做完/.test(msg));
  delete AHS.WrongBookRuntime.list;
  const other = RT.buildPaper("數學", ["tm_90"]);
  check("別科的交卷紀錄不影響本科抽題", other.questions.length > 0 && other.questions.every((x) => !first.has(x.id)));
  delete mem["monthexam:history"]; delete mem["monthexam:seen"];
  const a1 = RT.buildPaper("化學", ["tm_91"]).questions.map((x) => x.id).join();
  const a2 = RT.buildPaper("化學", ["tm_91"]).questions.map((x) => x.id).join();
  check("沒有交卷紀錄時維持原本的隨機抽題", a1 !== a2);
}
{
  AHS.MonthExamBlueprint = { blueprints: { "zwsh|g2s1": { "化學": { source: "t", sections: [
    { title: "單選題", kind: "single", count: 4, points: 5 },
    { title: "選填題", kind: "fill", count: 10, points: 5 } ] } } } };
  const bp = RT.buildPaper("化學", ["tm_91"]);
  const fillSec = bp.sections[1];
  check("選填題不足時以單選題補足（B 方案）", bp.questions.length === 14 && fillSec.count === 10 && fillSec.topUp === 10 &&
    /以單選題補 10 題/.test(fillSec.title));
  const ids = new Set(bp.questions.map((x) => x.id));
  check("補題不與單選部分重複", ids.size === 14);
  AHS.MonthExamBlueprint = null;
}

console.log("\n[AHS-EXAM-TOPIC] 依主題篩題（2026-11-25）");
{
  delete mem["monthexam:history"]; delete mem["monthexam:seen"];
  const tq = [];
  for (let i = 1; i <= 12; i++) tq.push(q("tm_96", i, { section: "主題" + ((i % 6) + 5) + " 小試身手" }));
  tq.push(q("tm_96", 50, { section: "單元2 歷屆試題" }));
  tq.push(q("tm_96", 51, { knowledgePoint: "主題７ 星等" }));
  AHS.TeachingMaterialData.push({ materialId: "tm_96", material: { subject: "地球科學", school: "zwsh", semester: "g2s1", chapter: "講義" }, questions: tq });
  const all = RT.buildPaper("地球科學", ["tm_96"]).questions.length;
  AHS.MonthExamTopics = { topics: { "zwsh|g2s1": { "地球科學": { from: 6, to: 8, label: "主題 6–8" } } } };
  const p = RT.buildPaper("地球科學", ["tm_96"]);
  const topics = p.questions.map((x) => RT.topicOf(x));
  check("沒設定主題時全部出題（14 題）", all === 14);
  check("設定主題 6–8 後只出該範圍、沒有主題標記的不出", p.questions.length === 7 && topics.every((t) => t >= 6 && t <= 8));
  check("全形數字的主題標記也能判斷", topics.indexOf(7) !== -1 && p.questions.some((x) => x.id === "tm_96_q51"));
  check("別科不受主題設定影響", RT.buildPaper("化學", ["tm_91"]).questions.length === 50);
  AHS.MonthExamTopics = null;
  AHS.TeachingMaterialData.pop();
}

console.log("\nMonthExamRegression: " + pass + " PASS / " + fail + " FAIL");
process.exit(fail ? 1 : 0);
