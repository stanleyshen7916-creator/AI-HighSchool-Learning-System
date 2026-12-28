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
["js/core/UI.js", "js/core/Icons.js", "js/data/TimetableData.js", "js/core/PersistenceAdapter.js", "js/runtime/StudyCheckinRuntime.js", "js/components/TodayTimetable.js"]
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
check("複習清單不重複且不含非考科", [...mon.querySelectorAll(".timetable__check")].map((b) => b.textContent).join("、") === "國文、英文、生物、數學、物理" &&
  mon.querySelector(".timetable__summary").textContent === "今天要複習（已完成 0/5）");
const sat = AHS.TodayTimetable.create(new Date(2027, 0, 2, 9, 0));
check("週末顯示星期一預習", sat.querySelector(".timetable__day").textContent === "星期一課表" && /今天沒有課/.test(sat.textContent));
workspace = { studentId: "student_c", schoolId: "zwsh", semesterIds: ["g2s1"] };
check("其他學校的帳號不顯示", AHS.TodayTimetable.create() === null);
workspace = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g1s2"] };
check("其他學期不顯示", AHS.TodayTimetable.create() === null);

workspace = { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] };
const R = AHS.StudyCheckinRuntime;
const card = AHS.TodayTimetable.create(new Date(2026, 11, 28, 20, 0));
document.body.appendChild(card);
card.querySelector('[data-subject="math"]').click();
check("勾選後記錄當天科目", R.doneCodes("2026-12-28").join() === "math" && /已完成 1\/5/.test(card.textContent));
check("沒有雲端時誠實顯示只在分頁", R.syncState() === "local" && /只保留在這個分頁/.test(card.textContent));
check("隔天看得到紀錄", /12\/28（一）1\/5/.test(AHS.TodayTimetable.create(new Date(2026, 11, 29, 9, 0)).textContent));
card.querySelector('[data-subject="math"]').click();
check("再點一次取消", R.doneCodes("2026-12-28").length === 0);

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
  check("恢復後補送且保留其他裝置的紀錄", rows.length === 1 && s.english.done && s.math.done && s.chinese.done && R.syncState() === "saved");
  check("雲端紀錄併回本機", R.doneCodes("2026-12-28").indexOf("english") !== -1);
}

const html = fs.readFileSync(path.join(REPO, "index.html"), "utf8");
const order = ["js/data/TimetableData.js", "js/components/TodayTimetable.js", "js/pages/AppHome.js"].map((f) => html.indexOf('src="' + f + '"'));
check("index.html 依序載入", order.every((i, k) => i !== -1 && (k === 0 || i > order[k - 1])));

cloudChecks().then(() => {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});
