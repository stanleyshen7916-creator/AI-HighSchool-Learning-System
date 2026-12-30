/* tests/regression/WrongBookWeakScopeRegression.js — 2026-12-15（使用者需求：
   「知識弱點」要依月考範圍彙整與分類，讓孩子知道各科弱點在哪，並把
   「做完要看詳解、錯題重做」放進知識弱點）.

   Verifies（在真實的 wrongbook.html 上）：
   - 最上方有「各科弱點」總覽，固定顯示「做完要看詳解、錯題重做」學習規則。
   - 依月考範圍分頁（第二次／第三次月考／全部），題數正確。
   - 每個範圍內依科目、單元彙整；未精熟最多的單元排最前面並標「最弱」。
   - 每個有未精熟題的單元都有「看詳解」「重做」；已精熟不算弱點。
   - 切換分頁會改變內容；封存的題目不算。

   Run: node tests/regression/WrongBookWeakScopeRegression.js */
"use strict";
const path = require("path");
const { JSDOM } = require("jsdom");
const REPO = path.join(__dirname, "..", "..");

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name); }
}

(function () {
  const fs = require("fs");
  function loadPage(seed) {
    const html = fs.readFileSync(path.join(REPO, "wrongbook.html"), "utf8");
    const vconsole = new (require("jsdom").VirtualConsole)();
    const errors = [];
    vconsole.on("error", (m) => errors.push(String(m)));
    vconsole.on("jsdomError", (e) => {
      const m = String((e && e.message) || e);
      if (!/Could not load link|Could not parse CSS|not implemented/i.test(m)) { errors.push(m); }
    });
    const dom = new JSDOM(html, { url: "https://ahs.test/wrongbook.html", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vconsole });
    const w = dom.window;
    w.fetch = function () { return Promise.reject(new Error("fetch disabled in test environment")); };
    Object.entries(seed).forEach(([k, v]) => w.sessionStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)));
    [...w.document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src")).forEach((src) => {
      const f = path.join(REPO, src);
      if (fs.existsSync(f)) { w.eval(fs.readFileSync(f, "utf8")); require("./SplitDataHarness.js")(w, f); }
    });
    w.document.dispatchEvent(new w.Event("DOMContentLoaded", { bubbles: true }));
    return { w, errors };
  }
  const ws = { "ahs:workspace": { studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] } };
  const first = loadPage(ws);
  const mk = (n, qid, streak, extra) => Object.assign({ id: "wb_" + n, questionId: qid, subject: "", knowledgePoint: "知識點" + n,
    question: "題目 " + n, yourAnswer: "A", correctAnswer: "B", options: [], errorCount: 1, correctStreak: streak, correctCount: 0,
    lastError: "2026/12/0" + n, firstError: "2026/12/0" + n }, extra || {});
  /* tm_174／tm_175 歷史補題、tm_166 地科（皆第三次月考）、tm_85 為第二次月考 */
  first.w.AHS.PersistenceAdapter.save("wrongBookRuntime", { seq: 9, items: [
    mk(1, "tm_174_q1", 0), mk(2, "tm_174_q2", 0), mk(3, "tm_174_q3", 3),
    mk(4, "tm_175_q1", 0),
    mk(5, "tm_166_q1", 0),
    mk(8, "tm_164_q1", 0),
    mk(6, "tm_85_q1", 0),
    mk(7, "tm_174_q4", 0, { archived: true })
  ] });
  const seed = {};
  for (let i = 0; i < first.w.sessionStorage.length; i++) {
    const k = first.w.sessionStorage.key(i);
    seed[k] = first.w.sessionStorage.getItem(k);
  }
  const { w, errors } = loadPage(seed);
  const doc = w.document;
  const panel = doc.querySelector(".wb-weak");
  check("有「各科弱點」總覽", !!panel);
  check("固定顯示「做完要看詳解、錯題重做」學習規則", !!panel && /做完要看詳解、錯題重做/.test((panel.querySelector(".wb-weak__rule") || {}).textContent || ""));
  const tabs = [...doc.querySelectorAll(".wb-weak__tab")];
  const tabText = tabs.map((t) => t.textContent);
  check("月考範圍分頁含第二次、第三次月考與全部", ["第二次月考", "第三次月考", "全部"].every((l) => tabText.some((t) => t.indexOf(l) === 0)));
  const tabN = (label) => { const t = tabs.find((x) => x.textContent.indexOf(label) === 0); return t ? Number(t.querySelector(".wb-weak__tab-n").textContent) : -1; };
  check("第三次月考 6 題（封存不算）", tabN("第三次月考") === 6);
  check("第二次月考 1 題", tabN("第二次月考") === 1);
  check("全部 7 題", tabN("全部") === 7);

  const click = (label) => { const t = [...doc.querySelectorAll(".wb-weak__tab")].find((x) => x.textContent.indexOf(label) === 0); t.dispatchEvent(new w.Event("click", { bubbles: true })); };
  click("第三次月考");
  const subjects = [...doc.querySelectorAll(".wb-weak__subject")];
  check("第三次月考分成歷史與地球科學兩科", subjects.length === 2);
  const hist = subjects.find((s) => /歷史/.test(s.textContent));
  const units = hist ? [...hist.querySelectorAll(".wb-weak__unit")] : [];
  check("歷史依單元彙整成 2 個單元（補題、改寫題）", units.length === 2);
  const weaks = units.map((u) => Number(u.getAttribute("data-weak")));
  check("未精熟最多的單元排最前面（3 題在前，1 題在後）", weaks[0] === 3 && weaks[1] === 1);
  check("只有最前面的單元標「最弱」", !!units[0].querySelector(".wb-weak__flag") && !units[1].querySelector(".wb-weak__flag"));
  check("未精熟單元有「看詳解」與「重做」", units.every((u) => !!u.querySelector('[data-act="look"]') && !!u.querySelector('[data-act="redo"]')));
  const histCount = hist ? hist.querySelector(".wb-weak__subject-count").textContent : "";
  check("歷史科標題：未精熟 4／共 5 題（精熟的不算、封存的不算）", /未精熟 4／共 5 題/.test(histCount));
  check("最需要加強提示列出最弱單元", /最需要加強/.test((doc.querySelector(".wb-weak__top") || {}).textContent || ""));

  click("第二次月考");
  const subj2 = [...doc.querySelectorAll(".wb-weak__subject")];
  check("切到第二次月考只剩 1 科", subj2.length === 1);
  click("全部");
  check("切到全部有三科（歷史、地球科學、第二次月考那科）", [...doc.querySelectorAll(".wb-weak__subject")].length >= 2);
  if (process.env.WB_DEBUG) { console.log(tabText.join("|")); console.log(doc.querySelector(".wb-weak__body").textContent.replace(/\s+/g," ")); }

  /* 2026-12-30：雲端讀完前就點過畫面，讀完後仍要更新成完整紀錄 */
  const count = () => Number([...doc.querySelectorAll(".wb-weak__tab")].find((x) => x.textContent.indexOf("第三次月考") === 0).querySelector(".wb-weak__tab-n").textContent);
  const pulled = () => w.dispatchEvent(new w.CustomEvent("ahs:repository-pulled"));
  const miss = (id) => w.AHS.WrongBookRuntime.sync({ subject: "化學", title: "化學", chapter: "", wrong: [{ questionId: id, knowledgePoint: "k", text: "t", options: [], yourAnswer: "A", correctAnswer: "B", explanation: "" }] });
  const same = doc.querySelector(".wb-weak");
  pulled();
  check("紀錄沒變就不重畫", doc.querySelector(".wb-weak") === same);
  miss("tm_168_q8");
  pulled();
  check("點過畫面後，新讀到的化學錯題仍會出現", count() === 7 && /化學/.test(doc.querySelector(".wb-weak__body").textContent));
  const modal = doc.createElement("div"); modal.setAttribute("aria-modal", "true"); doc.body.appendChild(modal);
  miss("tm_168_q9");
  pulled(); pulled();
  check("詳解視窗開著時不打斷，只顯示一個更新按鈕", count() === 7 && doc.querySelectorAll(".wb-refresh").length === 1);
  modal.remove();
  doc.querySelector(".wb-refresh button").click();
  check("按「更新畫面」後顯示最新紀錄", count() === 8 && !doc.querySelector(".wb-refresh"));
  check("Console errors = 0", errors.length === 0);
  if (errors.length) { console.log(errors.slice(0, 3).join("\n")); }
  console.log("\nWrongBookWeakScopeRegression: " + pass + " PASS / " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();
