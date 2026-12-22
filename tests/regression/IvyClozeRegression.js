/* tests/regression/IvyClozeRegression.js — 2026-12-09 常春藤克漏字.

   - js/data/IvyClozeData.js: 日期不重複、每篇文章的 {n} 與 blanks 一一對應、
     每個空格四個不重複選項且答案在選項內、有中文解析；每天的每個單字／片語
     都至少考到一次；
   - ivy-cloze.html 依序載入資料、元件、頁面；nav 與 ROUTES 都有 ivycloze；
   - AHS.IvyCloze：預設顯示最新一天，「全部」顯示所有日期；沒答完不能對答案；
     答完後顯示對錯、解析與分數；重新作答會清空。

   Run: node tests/regression/IvyClozeRegression.js */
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

const dom = new JSDOM("<!doctype html><html><body></body></html>");
global.window = dom.window;
global.document = dom.window.document;
window.AHS = {};
global.AHS = window.AHS;
require(path.join(REPO, "js/core/UI.js"));
require(path.join(REPO, "js/data/IvyClozeData.js"));
require(path.join(REPO, "js/components/IvyCloze.js"));
const D = AHS.IvyClozeData;

console.log("IvyCloze Regression — 常春藤克漏字");

console.log("\n[1] 資料");
{
  check("至少 14 天（11/1～11/4、12/7～12/11、12/14～12/18）", D.days.length >= 14);
  check("日期 id 不重複且遞增", new Set(D.days.map((d) => d.id)).size === D.days.length &&
    D.days.every((d, i) => i === 0 || d.id > D.days[i - 1].id));
  const tokens = (s) => s.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  D.days.forEach((day) => {
    const L = day.label;
    check(L + "：有單字、片語、文章", day.words.length > 0 && Array.isArray(day.phrases) && day.passages.length > 0); /* 講義當天沒有片語時 phrases 為空陣列 */
    check(L + "：單字都有音標、詞性、中文", day.words.every((w) => w.en && w.kk && w.pos && w.zh));
    check(L + "：片語都有中文與例句", day.phrases.every((p) => p.en && p.zh && p.example && p.exampleZh));
    const targets = [];
    day.passages.forEach((p) => {
      const marks = (p.text.match(/\{\d+\}/g) || []).map((m) => +m.slice(1, -1));
      const nos = p.blanks.map((b) => b.no);
      check(L + " " + p.title + "：文章空格與 blanks 一一對應", marks.length === nos.length && marks.every((m, i) => m === nos[i]) && nos.every((n, i) => n === i + 1));
      check(L + " " + p.title + "：每題四個不重複選項、答案在選項內", p.blanks.every((b) =>
        b.options.length === 4 && new Set(b.options).size === 4 && b.options.indexOf(b.answer) !== -1));
      check(L + " " + p.title + "：每題有中文解析與考點", p.blanks.every((b) => b.why && /[一-鿿]/.test(b.why) && b.target));
      p.blanks.forEach((b) => targets.push(b.target));
    });
    const covered = (en) => targets.some((t) => t === en || tokens(t).indexOf(en.toLowerCase()) !== -1);
    const missing = day.words.map((w) => w.en).concat(day.phrases.map((p) => p.en)).filter((en) => !covered(en));
    check(L + "：每個單字與片語都考到（缺：" + (missing.join("、") || "無") + "）", missing.length === 0);
  });
  const ids = D.days.reduce((a, d) => a.concat(d.passages.map((p) => p.id)), []);
  check("文章 id 全部不重複", new Set(ids).size === ids.length);
}

console.log("\n[2] 頁面");
{
  const html = fs.readFileSync(path.join(REPO, "ivy-cloze.html"), "utf8");
  const order = ["js/data/AppConfig.js", "js/data/IvyClozeData.js", "js/ui/AppShell.js", "js/components/IvyCloze.js", "js/pages/AppIvyCloze.js"]
    .map((f) => html.indexOf('src="' + f + '"'));
  check("ivy-cloze.html 依序載入設定、資料、AppShell、元件、頁面", order.every((i, k) => i !== -1 && (k === 0 || i > order[k - 1])));
  check("載入 ivy-cloze.css", html.indexOf('href="css/pages/ivy-cloze.css"') !== -1 && fs.existsSync(path.join(REPO, "css/pages/ivy-cloze.css")));
  const cfg = fs.readFileSync(path.join(REPO, "js/data/AppConfig.js"), "utf8");
  const shell = fs.readFileSync(path.join(REPO, "js/ui/AppShell.js"), "utf8");
  const icons = fs.readFileSync(path.join(REPO, "js/core/Icons.js"), "utf8");
  check("AppConfig nav、AppShell ROUTES、Icons 都有 ivycloze",
    /id: "ivycloze", label: "常春藤英文", icon: "ivycloze"/.test(cfg) && /ivycloze: "ivy-cloze\.html"/.test(shell) && /ivycloze: '/.test(icons));
  check("手機底部導覽也有 ivycloze、monthexam、examarchive（側欄在 ≤1024px 隱藏）", ["ivycloze", "monthexam", "examarchive"].every((id) => cfg.slice(cfg.indexOf("bottomItems:")).split("]")[0].indexOf('id: "' + id + '"') !== -1));
}

console.log("\n[3] 元件");
{
  const root = AHS.IvyCloze.create();
  document.body.appendChild(root);
  const tabs = [...root.querySelectorAll(".ic-tab")];
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  const shown = Math.max(0, D.days.filter((d) => d.id <= today).length - 1);
  const last = D.days[shown]; /* 預設顯示的那一天 */
  check("日期分頁＝每天一個＋「全部」", tabs.length === D.days.length + 1 && tabs[tabs.length - 1].textContent === "全部");
  check("預設顯示今天或之前最近一天", tabs[shown].classList.contains("is-active") &&
    root.querySelectorAll(".ic-day").length === 1 && root.querySelector(".ic-day__title").textContent.indexOf(last.label) === 0);
  check("單字與片語預設收合", root.querySelector(".ic-vocab") && !root.querySelector(".ic-vocab").open);
  check("單字與片語數量正確", root.querySelectorAll("li.ic-word").length === last.words.length && root.querySelectorAll("li.ic-phrase").length === last.phrases.length);
  check("每篇的空格與題目數相符", [...root.querySelectorAll(".ic-passage")].every((card, i) =>
    card.querySelectorAll(".ic-blank").length === last.passages[i].blanks.length &&
    card.querySelectorAll(".ic-q").length === last.passages[i].blanks.length));
  check("答案不出現在對答案之前", root.querySelectorAll(".ic-result:not([hidden])").length === 0);

  const card = root.querySelector(".ic-passage");
  const pass0 = last.passages[0];
  const submit = card.querySelector(".ic-btn--primary");
  submit.click();
  check("沒答完不能對答案", /還有 \d+ 題沒作答/.test(card.querySelector(".ic-note").textContent) && !submit.disabled &&
    card.querySelectorAll(".ic-result:not([hidden])").length === 0);

  /* 全部答對，但第 1 題故意選錯 */
  const pickByText = (qi, text) => [...card.querySelectorAll(".ic-q")[qi].querySelectorAll(".ic-opt")].find((b) => b.textContent.replace(/^\([A-D]\)\s*/, "") === text);
  pass0.blanks.forEach((b, i) => {
    const wrong = b.options.find((o) => o !== b.answer);
    pickByText(i, i === 0 ? wrong : b.answer).click();
  });
  check("選取後空格顯示所選字詞", card.querySelector(".ic-blank").textContent.indexOf("(1) ") === 0 && card.querySelector(".ic-blank").classList.contains("is-filled"));
  submit.click();
  check("對答案：顯示分數", card.querySelector(".ic-score").textContent === "答對 " + (pass0.blanks.length - 1) + " / " + pass0.blanks.length + " 題");
  check("對答案：每題顯示解析", card.querySelectorAll(".ic-result:not([hidden]) .ic-why").length === pass0.blanks.length);
  check("對答案：錯題標示、正確選項標示", card.querySelectorAll(".ic-blank.is-wrong").length === 1 &&
    card.querySelectorAll(".ic-blank.is-right").length === pass0.blanks.length - 1 &&
    card.querySelectorAll(".ic-opt.is-answer").length === pass0.blanks.length && card.querySelectorAll(".ic-opt.is-wrong").length === 1);
  check("對答案後不能再改選", [...card.querySelectorAll(".ic-opt")].every((b) => b.disabled) && submit.disabled);

  card.querySelectorAll(".ic-btn")[1].click();
  const card2 = root.querySelector(".ic-passage");
  check("重新作答：清空作答與結果", card2.querySelectorAll(".ic-opt.is-picked").length === 0 && card2.querySelector(".ic-score").hidden &&
    card2.querySelectorAll(".ic-result:not([hidden])").length === 0 && !card2.querySelector(".ic-btn--primary").disabled);

  tabs[0].click();
  check("切換日期：只顯示該天", root.querySelectorAll(".ic-day").length === 1 && root.querySelector(".ic-day__title").textContent.indexOf(D.days[0].label) === 0);
  tabs[tabs.length - 1].click();
  check("「全部」顯示所有日期", root.querySelectorAll(".ic-day").length === D.days.length);
}

/* ---- 全文逐句翻譯 ---- */
{
  const filled = (p) => p.blanks.reduce((t, b) => t.replace("{" + b.no + "}", b.answer), p.text);
  const withTrans = D.days.reduce((a, d) => a.concat(d.passages), []).filter((p) => p.sentences);
  check("翻譯資料：有翻譯的篇章，逐句 en 接回後等於填入正解的原文，且 zh 皆有內容",
    withTrans.every((p) => p.sentences.length > 0 && p.sentences.map((x) => x.en).join(" ") === filled(p) &&
      p.sentences.every((x) => typeof x.zh === "string" && /[\u4e00-\u9fff]/.test(x.zh))));

  const p0 = D.days[0].passages[0];
  const saved = p0.sentences;
  p0.sentences = filled(p0).split(/(?<=[.!?])\s+/).map((en) => ({ en, zh: "譯文" }));
  const root2 = AHS.IvyCloze.create();
  document.body.appendChild(root2);
  const tabs2 = root2.querySelectorAll(".ic-tab");
  tabs2[0].click();
  const c = root2.querySelector(".ic-passage");
  const tr = c.querySelector(".ic-trans");
  check("翻譯：作答前不顯示", !!tr && tr.hidden);
  p0.blanks.forEach((b, i) => {
    [...c.querySelectorAll(".ic-q")[i].querySelectorAll(".ic-opt")][0].click();
  });
  c.querySelector(".ic-btn--primary").click();
  check("翻譯：對答案後顯示，逐句英中對照", !tr.hidden && tr.querySelectorAll(".ic-trans__en").length === p0.sentences.length &&
    tr.querySelectorAll(".ic-trans__zh").length === p0.sentences.length);
  c.querySelectorAll(".ic-btn")[1].click();
  check("翻譯：重新作答後再度隱藏", root2.querySelector(".ic-passage .ic-trans").hidden);
  p0.sentences = saved;
  if (saved === undefined) { delete p0.sentences; }
  document.body.removeChild(root2);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
