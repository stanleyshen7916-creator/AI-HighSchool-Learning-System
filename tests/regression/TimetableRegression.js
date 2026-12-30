/* tests/regression/TimetableRegression.js — 首頁「今日學習」課表。
   Run: node tests/regression/TimetableRegression.js */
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

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://ahs.test/" }); /* sessionStorage 需要正常網址 */
global.window = dom.window;
global.document = dom.window.document;
window.AHS = {};
global.AHS = window.AHS;
["js/core/UI.js", "js/core/Icons.js", "js/data/TimetableData.js", "js/core/PersistenceAdapter.js", "js/runtime/StudyCheckinRuntime.js", "js/runtime/StudyPlanRuntime.js", "js/components/TodayTimetable.js"]
  .forEach((f) => require(path.join(REPO, f)));

let workspace = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] };
AHS.WorkspaceRuntime = { getCurrent: () => workspace };

console.log("Timetable Regression — 今日學習");

const D = AHS.TimetableData;
const all = [1, 2, 3, 4, 5].reduce((a, d) => a.concat(D.days[d]), []);
const count = (name) => all.filter((c) => c.name === name).length;
check("週一到週五各 8 節", [1, 2, 3, 4, 5].every((d) => D.days[d].length === 8) && D.periods.length === 8);
/* 課表左側「授課教師」欄的每週時數，用來核對轉錄。 */
const hours = { "國語文": 4, "英語文": 4, "數學A": 4, "公民與社會": 2, "歷史": 2, "化學－探究A": 2, "選修化學－物質與能量": 2,
  "選修物理－力學一": 2, "資訊科技": 2, "體育": 2, "彈性學習時間": 3, "團體活動時間": 2, "SDGs 議題探究與實作": 2,
  "選修生物－細胞與遺傳": 1, "選修地球科學－地質與環境": 1, "國文（輔）": 1, "英文（輔）": 1, "數學（輔）": 1, "物理（輔）": 1, "化學（輔）": 1 };
check("每科每週節數與課表時數欄相符", Object.keys(hours).every((n) => count(n) === hours[n]) &&
  all.length === Object.values(hours).reduce((a, b) => a + b, 0));
check("科目代碼都存在", all.every((c) => !c.subject || !!AHS.Subjects[c.subject]));

/* 2026-12-28 是星期一 */
const mon = AHS.TodayTimetable.create(new Date(2026, 11, 28, 9, 0));
check("星期一顯示星期一課表", mon.querySelector(".timetable__day").textContent === "星期一課表");
check("連堂合併（國語文第1–2節 08:10–10:00）", /08:10–10:00國語文第1–2節/.test(mon.querySelector(".timetable__row").textContent));
check("複習清單不重複且不含非考科", [...mon.querySelectorAll(".timetable__check")].map((b) => b.textContent).join("、") === "國文 0/10 題、英文 0/10 題、生物 0/10 題、數學 0/10 題、物理 0/10 題、常春藤英文 0/1 篇" &&
  mon.querySelector(".timetable__summary").textContent === "今天要完成（已完成 0/6）");
const sat = AHS.TodayTimetable.create(new Date(2027, 0, 2, 9, 0));
check("週末顯示星期一預習", sat.querySelector(".timetable__day").textContent === "星期一課表" && /今天沒有新任務/.test(sat.textContent));
workspace = { studentId: "student_c", schoolId: "zwsh", semesterIds: ["g2s1"] };
check("其他學校的帳號不顯示", AHS.TodayTimetable.create() === null);
workspace = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g1s2"] };
check("其他學期不顯示", AHS.TodayTimetable.create() === null);

workspace = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] };
const R = AHS.StudyCheckinRuntime;
const card = AHS.TodayTimetable.create(new Date(2026, 11, 28, 20, 0));
document.body.appendChild(card);
check("任務不能手動點選（沒有按鈕，只有練習連結）", !card.querySelector("button[data-subject]:not([data-subject=review])") &&
  card.querySelector('a[data-subject="ivy"]').getAttribute("href") === "ivy-cloze.html");
check("沒有雲端時誠實顯示只在分頁", R.syncState() === "local" && /只保留在這個分頁/.test(card.textContent));
check("開始記錄日之前不算未完成", AHS.StudyPlanRuntime.backlog(new Date(2026, 11, 29, 9, 0)).length === 0);

/* 每日任務、補做、每週檢討、老師教到哪。12/29 是星期二 */
const P = AHS.StudyPlanRuntime;
const tue = P.tasks(new Date(2026, 11, 29));
check("每日任務含常春藤英文", tue[tue.length - 1] === "ivy" && tue.length === 6);
check("週末與 1/1 放假沒有新任務", P.tasks(new Date(2027, 0, 2)).length === 0 && P.tasks(new Date(2027, 0, 1)).length === 0);
R.set("2026-12-29", "english", true);
const saturday = new Date(2027, 0, 2, 9, 0);
const thursdayTasks = P.tasks(new Date(2026, 11, 30)).length + P.tasks(new Date(2026, 11, 31)).length;
check("沒完成的項目累積到週末", P.backlog(saturday).length === tue.length - 1 + thursdayTasks);
const satCard = AHS.TodayTimetable.create(saturday);
document.body.appendChild(satCard);
check("週末列出補做項目", new RegExp("今天要補做 " + P.backlog(saturday).length + " 項").test(satCard.textContent));
/* 自動完成：用固定時間寫入練習紀錄 */
AHS.TeachingMaterialIndex = [["tm_900", "數學"], ["tm_910", "英文"]].map(([id, subject]) => ({ materialId: id, material: { subject } }));
const realNow = Date.now;
function on(y, m, d, fn) { Date.now = () => new Date(y, m, d, 20, 0).getTime(); fn(); Date.now = realNow; }
const answer = (mid, from, to) => { for (let n = from; n <= to; n++) { R.answered(mid + "_q" + n, n % 2 === 0); } };
const state = (d, code) => P.progress(d).filter((t) => t.code === code)[0];
const wed = new Date(2026, 11, 30, 21, 0), thu = new Date(2026, 11, 31, 21, 0);
const beforeCount = P.backlog(saturday).length;
R.set("2026-12-30", "math", true);
check("autoFrom 起手動勾選不算完成", !state(wed, "math").done && P.backlog(saturday).length === beforeCount);
on(2026, 11, 30, () => answer("tm_900", 1, 9));
check("9 題還沒完成並顯示進度", !state(wed, "math").done && /數學 9\/10 題/.test(AHS.TodayTimetable.create(wed).textContent));
on(2026, 11, 30, () => answer("tm_900", 1, 5));
check("重做同一題不重複計算", state(wed, "math").count === 9 && !state(wed, "math").done);
on(2026, 11, 30, () => answer("tm_900", 10, 10));
check("滿 10 題自動完成，不會連帶補到前一天", state(wed, "math").done && P.backlog(saturday).length === beforeCount - 1 &&
  P.backlog(wed).some((b) => b.day === "2026-12-29" && b.code === "math"));
check("完成的項目不是連結也不是按鈕", AHS.TodayTimetable.create(wed).querySelector('[data-subject="math"].is-done').tagName === "SPAN");
on(2026, 11, 31, () => answer("tm_900", 11, 30));
check("多做 10 題補上最早沒完成的一項", state(thu, "math").done && !P.backlog(saturday).some((b) => b.code === "math"));
on(2026, 11, 30, () => R.record({ kind: "word", title: "單字闖關", right: 1, total: 1, wrong: [] }));
check("單字闖關不算克漏字", !state(wed, "ivy").done);
on(2026, 11, 30, () => { for (let i = 0; i < 2; i++) { R.record({ kind: "cloze", title: "同一篇", right: 0, total: 10, wrong: [] }); } });
check("克漏字完成一篇就完成，同一篇重做不重複算", state(wed, "ivy").done && state(wed, "ivy").count === 1);
check("放假日的練習拿來補做", (() => {
  const n = P.backlog(saturday).filter((b) => b.code === "english").length;
  on(2027, 0, 2, () => answer("tm_910", 1, 10));
  return P.backlog(saturday).filter((b) => b.code === "english").length === n - 1;
})());
const week = P.weeks(saturday)[0];
check("週檢討統計應完成與未完成", week.total === tue.length + thursdayTasks && week.onTime + week.late === 6 && week.late >= 2 && week.missed === week.total - 6 && !week.reviewed);
satCard.querySelector('[data-subject="review"]').click();
check("本週可標記已檢討", P.weeks(saturday)[0].reviewed);

AHS.ExamPeriod = { workspaceCurrent: () => ({ id: "m3" }), of: () => ({ id: "m3" }) };
AHS.TeachingMaterialIndex = [
  { materialId: "tm_900", material: { school: "cjsh", semester: "g2s1", subject: "數學", chapter: "2-1 平面方程式（改寫題）" } },
  { materialId: "tm_901", material: { school: "cjsh", semester: "g2s1", subject: "數學", chapter: "2-1（補題）" } }
];
AHS.KnowledgeMasteryRuntime = { attempts: () => [{ materialId: "tm_900", questionId: "tm_900_q1" }, { materialId: "tm_900", questionId: "tm_900_q1" }] };
check("單元清單不列補題", P.units()[0].units.length === 1 && P.units()[0].units[0].title === "2-1 平面方程式");
const unitCard = AHS.TodayTimetable.create(saturday);
document.body.appendChild(unitCard);
unitCard.querySelector('[data-unit="tm_900"]').click();
check("回報老師已教", P.isTaught("tm_900") && /已教 1\/1 節/.test(unitCard.textContent));
check("顯示已練題數（同一題只算一次）", /已練 1 題/.test(unitCard.textContent));
unitCard.querySelector('[data-unit="tm_900"]').click();
check("可以取消", !P.isTaught("tm_900"));

/* 假雲端：確認寫入、合併與失敗補送。 */
const rows = [{ student_profile_id: "p1", day: "2026-12-28", subjects: { english: { done: true, at: 5 } } }];
let broken = true;
const match = (r, q) => q.split("&").every((part) => { const [k, v] = part.split("=eq."); return v === undefined || r[k] === v; });
function write(fn) {
  if (broken) { return Promise.resolve({ error: new Error("down") }); }
  fn();
  return Promise.resolve({ error: null });
}
async function cloudChecks() {
  AHS.SyncBridge = { isConfigured: () => true, identity: () => ({ userId: "u1", studentProfileId: "p1" }) };
  AHS.RepositoryFactory = { create: () => ({
    read: (t, q) => Promise.resolve({ data: rows.filter((r) => match(r, q)), error: null }),
    insert: (t, row) => write(() => rows.push(row)),
    update: (t, q, patch) => write(() => rows.filter((r) => match(r, q)).forEach((r) => Object.assign(r, patch)))
  }) };
  const warn = console.warn; console.warn = () => {};
  await R.set("2026-12-28", "math", true);
  console.warn = warn;
  check("寫入失敗時標記為尚未存到雲端", R.syncState() === "pending");
  broken = false;
  await R.pullFromRepository();
  await R.set("2026-12-28", "chinese", true);
  const s = rows[0].subjects;
  check("恢復後補送且保留其他裝置的紀錄", rows.filter((r) => r.day === "2026-12-28").length === 1 && s.english.done && s.math.done && s.chinese.done && R.syncState() === "saved");
  check("雲端紀錄併回本機", R.doneCodes("2026-12-28").indexOf("english") !== -1);
}

const html = fs.readFileSync(path.join(REPO, "index.html"), "utf8");
const order = ["js/data/TimetableData.js", "js/runtime/StudyPlanRuntime.js", "js/components/TodayTimetable.js", "js/pages/AppHome.js"].map((f) => html.indexOf('src="' + f + '"'));
check("index.html 依序載入", order.every((i, k) => i !== -1 && (k === 0 || i > order[k - 1])));

cloudChecks().then(() => {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});
