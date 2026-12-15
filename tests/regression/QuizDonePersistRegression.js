/* tests/regression/QuizDonePersistRegression.js — 2026-12-14 測驗中心做過的題跨天不重抽。
   以假的分頁暫存與假的雲端載入 js/runtime/QuestionBankRuntime.js；「關掉瀏覽器」＝清空暫存後重新載入。
   Run: node tests/regression/QuizDonePersistRegression.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const SRC = fs.readFileSync(path.resolve(__dirname, "../../js/runtime/QuestionBankRuntime.js"), "utf8");
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; console.log("  PASS  " + name); } else { fail++; console.log("  FAIL  " + name); } }

const table = [];   /* 雲端 quiz_done */
const match = (row, query) => query.split("&").every((part) => {
  const m = /^(\w+)=eq\.(.*)$/.exec(part);
  return !m || String(row[m[1]]) === decodeURIComponent(m[2]);
});
const repo = {
  read: (t, query) => Promise.resolve({ data: table.filter((r) => match(r, query)).map((r) => JSON.parse(JSON.stringify(r))), error: null }),
  insert: (t, row) => { table.push(JSON.parse(JSON.stringify(row))); return Promise.resolve({ data: [row], error: null }); },
  update: (t, query, patch) => { table.filter((r) => match(r, query)).forEach((r) => Object.assign(r, JSON.parse(JSON.stringify(patch)))); return Promise.resolve({ data: null, error: null }); }
};
let pending = [];
function openBrowser(configured) {
  const mem = {};
  const ctx = { Math, JSON, Promise, Date };
  ctx.window = ctx;
  ctx.AHS = {
    PersistenceAdapter: { save: (k, v) => { mem[k] = JSON.parse(JSON.stringify(v)); }, load: (k) => (k in mem ? JSON.parse(JSON.stringify(mem[k])) : null) },
    SyncBridge: { isConfigured: () => configured !== false, identity: () => ({ userId: "u", studentProfileId: "s" }), pushFireAndForget: (f) => { pending.push(f()); } },
    RepositoryFactory: { create: () => repo }
  };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  return ctx.AHS.QuestionBankRuntime;
}
const flush = async () => { while (pending.length) { const p = pending; pending = []; await Promise.all(p); } };
const bank = Array.from({ length: 50 }, (_, i) => ({ id: "tm_900_q" + (i + 1), text: "Q" + (i + 1) }));
const session = async (examId, submit) => {
  const rt = openBrowser();
  rt.ensureBank(examId, bank);
  await rt.pullFromRepository();
  const ids = rt.drawCycle(examId, 20).map((q) => q.id);
  if (submit) { rt.recordDone(ids); }
  await flush();
  return ids;
};

(async () => {
  console.log("\n[1] 關掉瀏覽器、換教材編號後不重抽做過的題");
  const day1 = await session("teaching_material_a", true);
  const day2 = await session("teaching_material_b", true);
  check("第二天的 20 題和第一天不重複", day2.every((id) => !day1.includes(id)));
  const day3 = await session("teaching_material_c", true);
  const first = new Set(day1.concat(day2));
  check("第三天先出剩下的 10 題", day3.filter((id) => !first.has(id)).length === 10 && new Set(day3).size === 20);
  check("三天做完整份 50 題", new Set(day1.concat(day2, day3)).size === 50);

  console.log("\n[2] 整份做完開新的一輪");
  const day4 = await session("teaching_material_d", true);
  check("第四天仍抽得到 20 題", day4.length === 20);
  check("雲端輪次前進、只記本輪題號", table.length === 1 && table[0].round === 1 && table[0].question_ids.length === 20);

  console.log("\n[3] 沒交卷的題之後還會出");
  table.length = 0;
  await session("teaching_material_e", false);
  check("沒交卷不寫雲端", table.length === 0);

  console.log("\n[4] 未連雲端時照常抽題");
  const rt = openBrowser(false);
  rt.ensureBank("x", bank);
  const a = rt.drawCycle("x", 20).map((q) => q.id);
  rt.recordDone(a);
  const b = rt.drawCycle("x", 20).map((q) => q.id);
  check("同一分頁兩次不重複", a.length === 20 && b.length === 20 && b.every((id) => !a.includes(id)));
  check("綜合隨機練習的未抽清單不含做過的題", rt.undrawnIds("x").every((id) => !a.includes(id)));

  console.log("\nQuizDonePersistRegression: " + pass + " PASS / " + fail + " FAIL");
  if (fail) { process.exit(1); }
})();
