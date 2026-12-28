/* tests/regression/PetGameRegression.js — 首頁電子恐龍（js/runtime/PetRuntime.js、js/components/PetWidget.js）。
   - 狀態隨時間下降；餵食／玩耍／洗澡／睡覺；飼料與成長值靠測驗答對取得。
   - 雲端（pet_state）：本分頁沒讀過雲端時以雲端為準，讀不到時照常可玩。

   Run: node tests/regression/PetGameRegression.js */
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

/* g3s1（高三上學期）刻意選用 — docs/TeachingMaterials Repository 匯入
   管線目前只有 g1s2（公民）與 g2s1（國文）兩個學期有真實教材，g3s1 沒
   有任何 Repository 內容會被 TeachingMaterialLoader 自動載入，測試才能
   精準控制教材集合、驗證平均值計算，不被真實 Repository 教材干擾（與
   tests/regression/CombinedReviewRegression.js 刻意選用 g2s1 隔離
   tm_1-4（g1s2）同一種做法，方向相反、目的相同）。 */
const STUDENT_WORKSPACE = { studentId: "admin", schoolId: "cjsh", semesterIds: ["g3s1"] };

function loadPage(htmlFile, opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(REPO, htmlFile), "utf8");
  const vconsole = new (require("jsdom").VirtualConsole)();
  const consoleErrors = [];
  vconsole.on("error", (m) => consoleErrors.push(String(m)));
  vconsole.on("jsdomError", (e) => {
    const s = String((e && e.message) || e);
    if (/Could not load link|Could not parse CSS|not implemented/i.test(s)) { return; }
    consoleErrors.push(s);
  });
  const dom = new JSDOM(html, {
    url: "https://ahs.test/" + htmlFile,
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole: vconsole
  });
  const { window } = dom;
  /* Sprint AI-142: jsdom has no window.fetch — now that real Supabase
     config is committed (js/data/SupabaseConfig.js), any code path that
     reaches AHS.SupabaseClient would otherwise throw a synchronous
     ReferenceError instead of the graceful network-failure rejection
     the real code already handles via .catch(). Stub it to fail
     immediately so every test stays offline/deterministic (this sandbox
     has no real outbound access to Supabase anyway) without touching
     any Supabase source file. */
  window.fetch = function () { return Promise.reject(new Error("fetch disabled in test environment")); };
  window.sessionStorage.setItem("ahs:workspace", JSON.stringify(opts.workspace || STUDENT_WORKSPACE));
  if (opts.seedSession) {
    Object.entries(opts.seedSession).forEach(([k, v]) => window.sessionStorage.setItem(k, JSON.stringify(v)));
  }
  const scripts = [...dom.window.document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
  scripts.forEach((src) => {
    var p = path.join(REPO, src);
    if (!fs.existsSync(p)) { return; }
    window.eval(fs.readFileSync(p, "utf8")); require("./SplitDataHarness.js")(window, p);
  });
  window.document.dispatchEvent(new window.Event("DOMContentLoaded", { bubbles: true }));
  return { window, consoleErrors };
}

function click(node) {
  node.dispatchEvent(new node.ownerDocument.defaultView.MouseEvent("click", { bubbles: true, cancelable: true }));
}

function carriedSession(win) {
  const carried = {};
  for (let i = 0; i < win.sessionStorage.length; i++) {
    const k = win.sessionStorage.key(i);
    carried[k] = JSON.parse(win.sessionStorage.getItem(k));
  }
  return carried;
}

console.log("Pet Game Regression — 首頁電子恐龍");

const HOUR = 3600000;
function patchState(window, patch) {
  const a = window.AHS.PersistenceAdapter;
  a.save("pet", Object.assign(a.load("pet"), patch));
}

console.log("\n[1] 首頁只有恐龍，餵食／睡覺可操作，提醒泡泡同步");
{
  const { window, consoleErrors } = loadPage("index.html");
  const doc = window.document;
  const stat = (k) => window.AHS.PetRuntime.status()[k];
  const btn = (a) => doc.querySelector('.pet-widget__action[data-action="' + a + '"]');
  const message = () => doc.querySelector(".pet-widget__message").textContent;

  check("只有一隻恐龍，沒有選擇／換寵物畫面", doc.querySelectorAll(".pet-widget__art img").length === 1 &&
    doc.querySelector(".pet-widget__art img").getAttribute("src") === "assets/pets/dinosaur-010.png" &&
    !doc.querySelector(".pet-widget__option") && !doc.querySelector(".pet-widget__change"));
  check("四個照顧按鈕", doc.querySelectorAll(".pet-widget__action").length === 4);
  check("第一天送 3 份飼料", stat("kibble") === 3);

  click(btn("feed"));
  check("餵食：飼料 -1、飽食 70 → 95、成長值 +2", stat("kibble") === 2 && stat("food") === 95 && stat("exp") === 2);
  click(btn("feed"));
  check("吃飽了不再扣飼料", stat("kibble") === 2 && message().indexOf("很飽") !== -1);

  click(btn("sleep"));
  check("睡覺後按鈕變叫醒", stat("sleeping") === true && btn("sleep").textContent === "叫醒");
  click(btn("play"));
  check("睡覺中不能玩", message().indexOf("睡覺") !== -1 && stat("mood") === 70);
  check("提醒泡泡同步", doc.querySelector(".hero-card__bubble-text").textContent === "恐龍正在睡覺補充體力。" &&
    doc.querySelector(".hero-card__bubble-title").textContent === "巧巧老師的每日飼養提醒");
  check("Console errors = 0", consoleErrors.length === 0);
}

console.log("\n[2] 時間流逝、成長、重新載入後保留");
{
  const { window } = loadPage("index.html");
  const rt = window.AHS.PetRuntime;
  rt.status();
  patchState(window, { at: Date.now() - 10 * HOUR });
  const s = rt.status();
  check("10 小時後飽食 30、心情 40、清潔 60、體力 50", s.food === 30 && s.mood === 40 && s.clean === 60 && s.energy === 50);
  check("餓了的提醒", rt.tipMessage().text.indexOf("肚子餓") !== -1);
  patchState(window, { at: Date.now() - 1000 * HOUR, giftDay: "2000-1-1", kibble: 0 });
  check("久沒照顧停在 0，不會死亡", rt.status().food === 0 && rt.status().kibble === 3);

  rt.reward(20);
  check("答對 20 題：飼料 +20、成長值 +40、升到幼年・1", rt.status().kibble === 23 && rt.status().exp === 40 && rt.status().stageLabel === "幼年・1");
  const { window: win2 } = loadPage("index.html", { seedSession: carriedSession(window) });
  check("重新載入後保留", win2.AHS.PetRuntime.status().exp === 40);
}

console.log("\n[3] 模擬月考與測驗頁有載入 PetRuntime");
["quiz.html", "monthexam.html"].forEach((page) => {
  const { window } = loadPage(page);
  check(page + " 可發獎勵", !!window.AHS.PetRuntime);
});

/* ---- 雲端：直接載入 PetRuntime.js，配假的暫存與資料表 ---- */
const SRC = fs.readFileSync(path.join(REPO, "js/runtime/PetRuntime.js"), "utf8");
const table = [];
let readFails = false;
const repo = {
  read: () => Promise.resolve(readFails ? { data: null, error: { message: "x" } } : { data: JSON.parse(JSON.stringify(table)), error: null }),
  insert: (t, row) => { table.push(JSON.parse(JSON.stringify(row))); return Promise.resolve({ error: null }); },
  update: (t, q, patch) => { Object.assign(table[0], JSON.parse(JSON.stringify(patch))); return Promise.resolve({ error: null }); }
};
function openBrowser() {
  const mem = {};
  const ctx = { Math, JSON, Promise, Date, Number, Object };
  ctx.window = ctx;
  ctx.AHS = {
    PersistenceAdapter: { save: (k, v) => { mem[k] = JSON.parse(JSON.stringify(v)); }, load: (k) => (k in mem ? JSON.parse(JSON.stringify(mem[k])) : null) },
    SyncBridge: { isConfigured: () => true, identity: () => ({ userId: "u", studentProfileId: "s" }) },
    RepositoryFactory: { create: () => repo }
  };
  require("vm").createContext(ctx);
  require("vm").runInContext(SRC, ctx);
  return ctx.AHS.PetRuntime;
}
const flush = () => new Promise((r) => setTimeout(r, 10));

(async () => {
  console.log("\n[4] 雲端保存：換裝置接得回來");
  const a = openBrowser();
  await a.pullFromRepository();
  a.reward(20);
  await flush();
  check("寫入一列", table.length === 1 && table[0].state.exp === 40);

  const b = openBrowser();
  b.act("feed"); /* 還沒讀到雲端就按 */
  b.reward(5);
  await b.pullFromRepository();
  await flush();
  check("以雲端進度為準並加回剛得到的獎勵，不被新分頁蓋掉", b.status().exp === 50 && table.length === 1 && table[0].state.exp === 50);

  readFails = true;
  const c = openBrowser();
  await c.pullFromRepository();
  check("讀不到雲端仍可玩", c.act("feed").ok === true);
  await flush();
  check("讀不到雲端時不覆寫", table[0].state.exp === 50);

  console.log("\nPetGameRegression: " + pass + " PASS / " + fail + " FAIL");
  if (fail > 0) { process.exit(1); }
  process.exit(0);
})();
