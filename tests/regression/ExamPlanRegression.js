/* tests/regression/ExamPlanRegression.js — 2027-01-02 第三次月考衝刺（目標 70 分）。
   Run: node tests/regression/ExamPlanRegression.js */
"use strict";
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const REPO = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; console.log("  PASS  " + name); } else { fail++; console.log("  FAIL  " + name); } }

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://ahs.test/" });
global.window = dom.window; global.document = dom.window.document;
window.AHS = {}; global.AHS = window.AHS;
["js/core/UI.js", "js/core/Icons.js", "js/data/TimetableData.js", "js/data/SectionData.js", "js/core/PersistenceAdapter.js",
  "js/runtime/StudyCheckinRuntime.js", "js/runtime/StudyPlanRuntime.js", "js/components/TodayTimetable.js"].forEach((f) => require(path.join(REPO, f)));
AHS.WorkspaceRuntime = { getCurrent: () => ({ studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] }) };

const P = AHS.StudyPlanRuntime, R = AHS.StudyCheckinRuntime, S = AHS.SectionData;
const at = (m, d, h) => new Date(2027, m - 1, d, h || 9);
const realNow = Date.now;
const on = (date, fn) => { Date.now = () => date.getTime(); try { fn(); } finally { Date.now = realNow; } };
const plan = (date) => P.examPlan(date);
const row = (date, code) => plan(date).rows.filter((r) => r.code === code)[0];
const sum = (date, f) => plan(date).rows.reduce((n, r) => n + r[f], 0);
const ids = (subject) => Object.keys(S.materials).filter((m) => S.materials[m].subject === subject)
  .reduce((a, m) => a.concat((S.materials[m].sections || [[""]]).reduce((b, s) => b.concat(P.questionIdsOf(s[0] ? m + ":" + s[0] : m)), [])), []);

console.log("Exam Plan Regression — 月考衝刺");
check("九科都有命中率，門檻與公式相符", Object.keys(S.hitRates).length === 9 && Object.keys(S.hitRates).every((n) =>
  S.thresholds[n] === Math.min(100, Math.ceil((S.goal - 25 * (1 - S.hitRates[n])) / S.hitRates[n] - 1e-9))));
check("題數由分數反推：物理 72/120、英文要整個題庫並標示達不到", row(at(1, 2), "physics").need === 72 && row(at(1, 2), "physics").total === 120 &&
  row(at(1, 2), "english").need === 390 && row(at(1, 2), "english").capped && row(at(1, 2), "english").estimate === 62);
check("沒封頂的科目，做完推估都到 70 分", plan(at(1, 2)).rows.every((r) => r.capped || r.estimate >= 70));
check("開始前不算欠，8 個上課日", !plan(at(1, 2)).started && plan(at(1, 2)).days === 8 && sum(at(1, 2), "late") === 0);

const phy = ids("物理");
on(at(1, 2), () => { phy.slice(0, 16).forEach((q) => R.answered(q, true)); R.answered(phy[16], false); });
check("開始前（含今天）答對的都計入，答錯不算", row(at(1, 2), "physics").correct === 16);
check("剩下的平均分到 8 天：(72-16)/8 = 7", row(at(1, 4), "physics").quota === 7 && row(at(1, 4), "physics").left === 7);
const daily = [4, 5, 6, 7, 8, 11, 12, 13].map((d) => at(1, d));
check("八天的分配加起來等於需要的題數", plan(at(1, 4)).rows.every((r) => daily.reduce((n, d) => n + row(d, r.code).quota, 0) === r.need - r.correct));

on(at(1, 4, 20), () => phy.slice(16, 20).forEach((q) => R.answered(q, true)));
check("做 4 題後今天還差 3", row(at(1, 4, 21), "physics").left === 3 && row(at(1, 4, 21), "physics").late === 0);
check("隔天：今天 7 題，另欠 3 題", row(at(1, 5), "physics").left === 7 && row(at(1, 5), "physics").late === 3);
check("週六不排新題，只列補做（5 天 35 題減 4）", row(at(1, 9), "physics").quota === 0 && row(at(1, 9), "physics").left === 0 && row(at(1, 9), "physics").late === 31);
on(at(1, 9, 10), () => phy.slice(20, 51).forEach((q) => R.answered(q, true)));
check("週六補完就沒有欠", row(at(1, 9, 12), "physics").late === 0);
on(at(1, 9, 13), () => R.answered(phy[20], false));
check("重做答錯會扣回，要再補", row(at(1, 9, 14), "physics").late === 1);
on(at(1, 9, 15), () => phy.slice(50, 60).forEach((q) => R.answered(q, true)));
check("超前的題數抵掉下一天", row(at(1, 11), "physics").left < 7 && row(at(1, 11), "physics").late === 0);

R.set("2027-01-02", "credit:history", true);
const days = AHS.PersistenceAdapter.load("studyCheckins");
days.days["2027-01-02"]["credit:history"].n = 16;
AHS.PersistenceAdapter.save("studyCheckins", days);
check("補登的答對數計入該科", row(at(1, 3), "history").correct === 16);

const taughtLast = "tm_173:6-3";
P.setTaught(taughtLast, true, at(1, 4));
check("練習連結先到已教且還沒做完的節", /section=tm_173%3A6-3/.test(row(at(1, 4), "physics").href));
check("衝刺期間舊的每科 10 題不再重複要求，只留常春藤", P.tasks(at(1, 4)).join() === "ivy" && P.tasks(at(1, 14)).length === 0 &&
  P.backlog(at(1, 5)).every((b) => b.code === "ivy"));

const card = (d) => AHS.TodayTimetable.create(d);
check("平日畫面列出九科與今天題數", card(at(1, 4)).querySelectorAll("[data-plan]").length === 9 && /今天還要答對 \d+ 題/.test(card(at(1, 4)).textContent));
check("週末畫面顯示要補做", /要補做 \d+ 題/.test(card(at(1, 10)).textContent));
check("1/14～1/17 九科各一次模擬月考", plan(at(1, 14)).mocks.length === 4 && new Set(plan(at(1, 14)).mocks.reduce((a, m) => a.concat(m.items.map((i) => i.code)), [])).size === 9);
on(at(1, 13), () => R.record({ kind: "monthexam", title: "數學", right: 1, total: 2, wrong: [], score: 50 }));
check("1/14 之前的模擬不算", !card(at(1, 15)).querySelector('[data-mock="math"]').classList.contains("is-done"));
on(at(1, 15), () => R.record({ kind: "monthexam", title: "數學", right: 15, total: 20, wrong: [], score: 72.5 }));
const mock = card(at(1, 15)).querySelector('[data-mock="math"]');
check("交卷後打勾並顯示分數", mock.classList.contains("is-done") && /72\.5 分/.test(mock.textContent));
check("模擬月考不混進常春藤成績", /常春藤練習結果（0 次）/.test(card(at(1, 15)).textContent));
check("月考當天起不再顯示", plan(at(1, 18)) === null && !card(at(1, 18)).querySelector('[data-block="exam"]'));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
