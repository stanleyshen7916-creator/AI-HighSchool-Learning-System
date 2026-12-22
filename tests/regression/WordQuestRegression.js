/* tests/regression/WordQuestRegression.js — 單字闖關（2026-12-22）。 */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const REPO = path.resolve(__dirname, "..", "..");

const dom = new JSDOM("<!DOCTYPE html><body></body>", { url: "http://localhost/", runScripts: "outside-only" });
const { window } = dom;
["js/core/UI.js", "js/core/PersistenceAdapter.js", "js/data/IvyClozeData.js", "js/components/WordQuest.js"]
  .forEach((f) => window.eval(fs.readFileSync(path.join(REPO, f), "utf8")));
const Q = window.AHS.WordQuest;
let fail = 0;
const check = (name, ok) => { console.log((ok ? "  PASS " : "  FAIL ") + name); if (!ok) { fail++; } };

const pool = Q.wordPool();
const levels = Q.levelsOf(pool);
check("單字池不重複且足夠闖關", pool.length >= 40 && new Set(pool.map((w) => w.en.toLowerCase())).size === pool.length);
check("每關至少 5 題，加總等於單字數", levels.every((l) => l.length >= 5) && levels.reduce((a, l) => a + l.length, 0) === pool.length);
const split = (w) => w.zh.split(/[；;，,、／\/]/).map((s) => s.trim()).filter(Boolean);
check("每個單字都有 3 個中文意思不重疊的干擾項", pool.every((w) => {
  const d = Q.distractors(w, pool);
  return d.length === 3 && d.every((x) => x.en !== w.en && split(x).every((m) => split(w).indexOf(m) === -1));
}));

const root = Q.create();
window.document.body.appendChild(root);
const click = (sel, text) => [...root.querySelectorAll(sel)].find((b) => !text || b.textContent === text).click();
check("關卡列表數量正確", root.querySelectorAll(".wq-level").length === levels.length);

/* 全部答對 → 三顆星 */
const answerFor = () => {
  const prompt = root.querySelector(".wq-prompt").textContent;
  return pool.filter((w) => w.en === prompt || w.zh === prompt);
};
const run = (right) => {
  click(".wq-level");
  for (let i = 0; i < 20 && root.querySelector(".wq-opts"); i++) {
    const words = answerFor();
    const opts = [...root.querySelectorAll(".wq-opt")];
    const isAnswer = (b) => words.some((w) => b.textContent === w.zh || b.textContent === w.en);
    opts.find((b) => isAnswer(b) === right).click();
    click(".wq-actions .wq-btn--primary");
  }
};
run(true);
check("全對過關並得三顆星", root.querySelector(".wq-prompt").textContent === "過關！★★★");
click(".wq-btn", "回關卡列表");
check("星星顯示在關卡列表", root.querySelector(".wq-level__stars").textContent === "★★★");
run(false);
check("答錯三題就結束並列出錯字", /愛心用完/.test(root.querySelector(".wq-prompt").textContent) && root.querySelectorAll(".wq-missed li").length === 3);

console.log(fail ? "WordQuest: " + fail + " FAIL" : "WordQuest: all PASS");
process.exit(fail ? 1 : 0);
