/* tests/regression/QiaoqiaoCompanionRegression.js — 互動式巧巧老師（js/ui/QiaoqiaoCompanion.js）
   與 3D 恐龍模型（js/ui/PetModel3D.js）。jsdom 沒有 WebGL，這裡同時驗證退回插畫的路徑。

   Run: node tests/regression/QiaoqiaoCompanionRegression.js */
"use strict";
const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const path = require("path");

const REPO = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name); }
}

function loadPage(file, session, loggedOut) {
  const errors = [];
  const vconsole = new VirtualConsole();
  vconsole.on("error", (m) => errors.push(String(m)));
  vconsole.on("jsdomError", (e) => { if (!/Could not load|Could not parse CSS|not implemented/i.test(String(e.message || e))) { errors.push(String(e.message || e)); } });
  const { window } = new JSDOM(fs.readFileSync(path.join(REPO, file), "utf8"),
    { url: "https://ahs.test/" + file, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vconsole });
  window.fetch = () => Promise.reject(new Error("offline"));
  if (!loggedOut) { window.sessionStorage.setItem("ahs:workspace", JSON.stringify({ studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] })); }
  Object.entries(session || {}).forEach(([k, v]) => window.sessionStorage.setItem(k, v));
  [...window.document.querySelectorAll("script[src]")].forEach((s) => {
    const p = path.join(REPO, s.getAttribute("src"));
    if (fs.existsSync(p)) { window.eval(fs.readFileSync(p, "utf8")); require("./SplitDataHarness.js")(window, p); }
  });
  window.document.dispatchEvent(new window.Event("DOMContentLoaded", { bubbles: true }));
  return { window, doc: window.document, errors };
}
function sessionOf(window) {
  const out = {};
  for (let i = 0; i < window.sessionStorage.length; i++) { const k = window.sessionStorage.key(i); out[k] = window.sessionStorage.getItem(k); }
  return out;
}
const bubbleOf = (doc) => { const b = doc.querySelector(".qq__bubble"); return b && !b.hidden ? b.textContent : ""; };
function ask(doc, text) {
  doc.querySelector(".qq-input").value = text;
  doc.querySelector(".qq-form").dispatchEvent(new doc.defaultView.Event("submit", { bubbles: true, cancelable: true }));
  const all = doc.querySelectorAll(".qq-msg");
  return all[all.length - 1];
}

console.log("Qiaoqiao Companion Regression");

console.log("\n[1] 登入後每一頁自動出現，且只有一個");
["index", "materials", "quiz", "monthexam", "exam-archive", "ivy-cloze", "wrongbook", "summary", "review", "learning", "tutor", "dashboard", "upload"].forEach((name) => {
  const { window, doc, errors } = loadPage(name + ".html");
  window.dispatchEvent(new window.CustomEvent("ahs:repository-pulled"));
  check(name + "：有一個巧巧老師、主動打招呼、無錯誤", doc.querySelectorAll(".qq").length === 1 && /巧巧老師|今天/.test(bubbleOf(doc)) && errors.length === 0);
  window.close();
});
{
  const { doc, window } = loadPage("index.html", {}, true);
  check("未登入不出現", !doc.querySelector(".qq"));
  window.close();
}

console.log("\n[2] 招呼只在進平台時一次；換頁說明那一頁");
let carried;
{
  const { window, doc } = loadPage("index.html");
  carried = sessionOf(window);
  doc.querySelector(".qq__bubble").dispatchEvent(new window.Event("animationend"));
  check("說完後泡泡收起", bubbleOf(doc) === "");
  const next = loadPage("wrongbook.html", carried);
  check("第一次進知識弱點頁說明這一頁", bubbleOf(next.doc).indexOf("錯過的題目") !== -1);
  const again = loadPage("wrongbook.html", sessionOf(next.window));
  check("第二次進同一頁不再打擾", bubbleOf(again.doc) === "");
  [window, next.window, again.window].forEach((w) => w.close());
}

console.log("\n[3] 對話：教材原文、找不到就說找不到、考我一題會記錄");
{
  const { window, doc, errors } = loadPage("index.html");
  doc.querySelector(".qq__actor").click();
  check("點她打開對話", !doc.querySelector(".qq__panel").hidden);
  const found = ask(doc, "板塊");
  check("查觀念：附教材原文與來源", found.querySelectorAll(".qq-source").length > 0);
  check("教材沒有的內容不編答案", ask(doc, "外星人入侵阿拉斯加").textContent.indexOf("不會自己編答案") !== -1);
  const question = ask(doc, "考我一題");
  const options = [...question.querySelectorAll(".qq-option")];
  check("考我一題：有選項", options.length >= 2);
  options[0].click();
  check("作答後標出正解並鎖定", question.querySelectorAll(".qq-option.is-right").length === 1 && options.every((o) => o.disabled));
  const correct = options[0].classList.contains("is-right");
  check("答錯加入知識弱點，答對不加", window.AHS.WrongBookRuntime.list().length === (correct ? 0 : 1));
  const raw = {};
  window.AHS.TeachingMaterialSource.entries().forEach((e) => (e.questions || []).forEach((q) => { raw[q.question] = q; }));
  let bad = 0;
  for (let i = 0; i < 12; i++) {
    const lines = [...ask(doc, "考我一題").querySelectorAll(".qq-line")].map((n) => n.textContent);
    const q = raw[lines[0]];
    if (q && (q.groupId || q.figureSvg)) { bad++; }
  }
  check("不出題組與有圖的題目", bad === 0);
  check("無錯誤", errors.length === 0);
  window.close();
}

console.log("\n[4] 沒有教材的頁面把問題帶到學習助教");
{
  const { window, doc } = loadPage("dashboard.html");
  doc.querySelector(".qq__actor").click();
  ask(doc, "板塊");
  const tutor = loadPage("tutor.html", sessionOf(window));
  check("學習助教直接回答帶過來的問題", [...tutor.doc.querySelectorAll(".tutor-msg--user")].some((n) => n.textContent === "板塊") && !!tutor.doc.querySelector(".tutor-results"));
  check("問題只用一次", tutor.window.AHS.QiaoqiaoCompanion.takeAsk() === "");
  window.close(); tutor.window.close();
}

console.log("\n[5] 答題反應、考試中離開");
(async function () {
  const { window, doc } = loadPage("quiz.html");
  window.AHS.QiaoqiaoCompanion.react(true);
  check("答對：歡呼動作", !!doc.querySelector('.qq__figure img[src$="pose-thumbs-up.png"]') && bubbleOf(doc) !== "");
  /* 等離線的雲端讀取結束、頁面重畫完，再放入模擬的考卷 */
  await new Promise((r) => window.setTimeout(r, 300));
  const clock = doc.createElement("div");
  clock.className = "qexam__head";
  doc.getElementById("app").appendChild(clock);
  await new Promise((r) => window.setTimeout(r, 20));
  check("考試作答中隱藏", doc.querySelector(".qq").classList.contains("is-away"));
  window.AHS.QiaoqiaoCompanion.react(true);
  check("考試中不說話", bubbleOf(doc) === "");
  clock.remove();
  await new Promise((r) => window.setTimeout(r, 20));
  check("交卷後回來", !doc.querySelector(".qq").classList.contains("is-away"));
  window.close();

  console.log("\n[6] 3D 模型：恐龍十個階段與巧巧老師的網格都完整");
  const home = loadPage("index.html").window;
  check("造型重做期間：頁面不載入 3D，首頁顯示插畫", !home.AHS.Toon3D && !home.AHS.QiaoqiaoModel3D && !home.AHS.PetModel3D &&
    !!home.document.querySelector(".qq__figure img") && !!home.document.querySelector(".pet-widget__art img"));
  /* 3D 程式先保留，等新模型接上；這裡單獨載入，確保仍可用 */
  ["Toon3D", "QiaoqiaoModel3D", "PetModel3D"].forEach((n) => home.eval(fs.readFileSync(path.join(REPO, "js/ui", n + ".js"), "utf8")));
  let ok = 0;
  for (let i = 0; i < 10; i++) {
    const m = home.AHS.PetModel3D.build(i);
    const good = [m.skin, m.eyes, m.still].every((k) => k.n <= 65535 && k.v.length === k.n * 18 &&
      k.i.every((x) => x >= 0 && x < k.n) && k.v.every((x) => Number.isFinite(x)));
    if (good && m.skin.n > 1000) { ok++; }
  }
  check("索引、數值都有效", ok === 10);
  const teacher = home.AHS.QiaoqiaoModel3D.build();
  const meshes = Object.keys(teacher);
  check("巧巧老師：每個部位的網格都有效", meshes.length >= 20 && meshes.every((k) => { const m = teacher[k];
    return m.n > 0 && m.n <= 65535 && m.v.length === m.n * 18 && m.i.every((x) => x >= 0 && x < m.n) && m.v.every((x) => Number.isFinite(x)); }));
  check("巧巧老師：頭髮綁到頭與兩節髮絲，合計為 1", (() => { const h = teacher.hair; let good = true, low = 0;
    for (let i = 0; i < h.n; i++) { const w = h.v.slice(i * 18 + 9, i * 18 + 18); if (Math.abs(w[2] + w[7] + w[8] - 1) > 1e-6) { good = false; } if (w[8] > 0.9) { low++; } }
    return good && low > 50; })());
  check("巧巧老師：沒有 WebGL 時保留插畫", home.AHS.QiaoqiaoModel3D.create({}) === null && !!home.document.querySelector(".qq__figure img") && !home.document.querySelector(".qq.is-live"));
  const run = (gaps) => { const g = home.AHS.Toon3D.slowGuard(); let t = 5000; return gaps.some((d) => { t += d; return g(t); }); };
  check("畫得動的裝置不會退回插畫（含偶發卡頓與切分頁）", !run(Array(200).fill(17)) && !run(Array(200).fill(50)) &&
    !run(Array.from({ length: 200 }, (_, i) => (i % 24 ? 17 : 800))) && !run(Array(60).fill(1000)));
  check("持續畫不動時回報太慢，退回插畫", run(Array(60).fill(200)));
  check("沒有 WebGL 時保留插畫", home.AHS.PetModel3D.get() === null && !!home.document.querySelector(".pet-widget__art img"));
  home.close();

  console.log("\n[7] 平面動態版：拆層圖完整、會畫、失敗時保留插畫");
  const flat = loadPage("index.html").window;
  const P = flat.AHS.QiaoqiaoPuppet2D, layers = ["body", "arm-l", "arm-r", "eye-l", "eye-r", "mouth"];
  check("拆層圖都存在", layers.every((n) => fs.existsSync(path.join(REPO, flat.AHS.Qiaoqiao.layer(n)))));
  check("沒有 canvas 時保留插畫", P.create({}) === null && !flat.document.querySelector(".qq.is-live"));
  const drawn = [], images = [];
  let badNumber = 0, steps = [];
  const ctx = new Proxy({}, { get: (_, k) => (...a) => { if (a.some((x) => typeof x === "number" && !Number.isFinite(x))) { badNumber++; } if (k === "drawImage") { drawn.push(a[0].src); } }, set: () => true });
  flat.HTMLCanvasElement.prototype.getContext = () => ctx;
  flat.CanvasRenderingContext2D = function () {};
  flat.Image = function () { this.width = 100; this.height = 100; images.push(this); };
  flat.requestAnimationFrame = (f) => { steps.push(f); return 1; };
  let ready = 0, failed = 0;
  const doll = P.create({ onReady: () => ready++, onFail: () => failed++ });
  images.slice(0, 5).forEach((i) => i.onload());
  check("圖沒載完不開始畫", ready === 0 && steps.length === 0);
  images[5].onload();
  let clock2 = 1000;
  const run2 = (n) => { for (let i = 0; i < n; i++) { const f = steps; steps = []; clock2 += 40; f.forEach((g) => g(clock2)); } };
  run2(3);
  check("看不見時不畫", ready === 1 && drawn.length === 0);
  Object.defineProperty(doll.canvas, "clientWidth", { value: 180 });
  Object.defineProperty(doll.canvas, "clientHeight", { value: 300 });
  ["standing", "wave", "pointing", "reading", "thumbsUp", "comfort", "沒有的姿勢"].forEach((k) => { doll.setPose(k); run2(20); });
  ["listen", "think", ""].forEach((k) => { doll.setMode(k); run2(20); });
  doll.lookAt(1, -1); doll.carry(true); run2(20); doll.carry(false); run2(120);
  check("各姿勢、眨眼、拖曳都能畫，數值有效", badNumber === 0 && layers.every((n) => drawn.some((s) => s === flat.AHS.Qiaoqiao.layer(n))));
  P.create({ onReady: () => ready++, onFail: () => failed++ });
  images[6].onerror();
  check("圖載入失敗會通知，退回插畫", failed === 1 && ready === 1);
  flat.close();

  console.log("\nQiaoqiaoCompanionRegression: " + pass + " PASS / " + fail + " FAIL");
  process.exit(fail > 0 ? 1 : 0);
})();
