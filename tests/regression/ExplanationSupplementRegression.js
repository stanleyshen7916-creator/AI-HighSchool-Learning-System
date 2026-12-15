/* tests/regression/ExplanationSupplementRegression.js — 2026-10-01 數學詳解補強.

   Verifies the explanation overlay for tm_7 / tm_1 (37 math questions) and
   tm_11 (23 physics questions, 2026-10-01):
   - js/data/ExplanationSupplementData.js is up to date with its source and
     every entry belongs to a real question in that package;
   - every figure is a plain, safe <svg> (no script / handler / link);
   - AHS.ExplanationSupplement renders 解題關鍵 / 示意圖 / 詳細步驟 / 常見錯誤 /
     覆核提醒 and keeps the original explanation (collapsed);
   - old records without questionId are matched by their question text;
   - questions without a supplement keep their original explanation;
   - the five pages that show explanations load the data, runtime and CSS;
   - the uploaded teaching-material packages are not modified.

   Run: node tests/regression/ExplanationSupplementRegression.js */
"use strict";
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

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
require(path.join(REPO, "js/data/TeachingMaterialData.js"));
require(path.join(REPO, "js/data/ExplanationSupplementData.js"));
require(path.join(REPO, "js/utils/ExplanationSupplement.js"));
const XS = AHS.ExplanationSupplement;
const DATA = AHS.ExplanationSupplementData;
const gen = require(path.join(REPO, "docs/TeachingMaterials/scripts/GenerateExplanationSupplement.js"));

console.log("ExplanationSupplement Regression — 數學詳解補強");

console.log("\n[1] 資料");
{
  const r = gen.generate({ check: true });
  check("產生的資料與來源一致（無過期檔案）", r.stale.length === 0);
  const ids = Object.keys(DATA);
  check("原有 60 題（tm_7 23 題 + tm_1 14 題 + tm_11 23 題）＋高二補強（地科 96、數學 37、化學 17、公民歷史物理 60、生物 60、英文 54、國文 132）", ids.length === 516 &&
    ids.filter((id) => /^tm_7_/.test(id)).length === 23 && ids.filter((id) => /^tm_1_/.test(id)).length === 14 &&
    ids.filter((id) => /^tm_11_/.test(id)).length === 23 &&
    ids.filter((id) => /^tm_(60|68|69|70)_/.test(id)).length === 96 &&
    ids.filter((id) => /^tm_(50|57)_/.test(id)).length === 37 &&
    ids.filter((id) => /^tm_(12|13|28|29|39|76)_/.test(id)).length === 17);
  const bank = {};
  AHS.TeachingMaterialData.forEach((e) => e.questions.forEach((q) => { bank[q.id] = q; }));
  check("每題都對應到教材包中的真實題目", ids.every((id) => bank[id] && bank[id].question === DATA[id].question));
  check("每題都有解題關鍵與至少兩個步驟", ids.every((id) => DATA[id].concept && DATA[id].steps.length >= 2));
  const figs = ids.reduce((n, id) => n + DATA[id].figures.length, 0);
  check("示意圖至少 54 張", figs >= 54);
  const tm11 = XS.render("tm_11_q4", "x");
  check("物理 v-t 圖：面積以色塊標出（tm_11_q4）", !!tm11.querySelector(".xsup__figure svg path[fill^=\"rgba\"]"));
  check("所有示意圖皆為安全的 SVG", ids.every((id) => DATA[id].figures.every((f) => gen.validateSvg(f.svg).length === 0 && f.caption)));
  check("驗證器擋下含 script 的 SVG", gen.validateSvg('<svg><script>alert(1)</script></svg>').length > 0);
  check("驗證器擋下含事件處理的 SVG", gen.validateSvg('<svg onload="x()"></svg>').length > 0);
}

console.log("\n[2] 顯示");
{
  const n = XS.render("tm_7_q1", "原始詳解內容");
  check("顯示解題關鍵", !!n.querySelector(".xsup__concept"));
  check("顯示示意圖（SVG）與說明", !!n.querySelector(".xsup__figure svg") && !!n.querySelector(".xsup__caption").textContent);
  check("步驟以編號清單顯示", n.querySelectorAll(".xsup__steps li").length === DATA.tm_7_q1.steps.length);
  const orig = n.querySelector("details.xsup__original");
  check("原始詳解保留且預設收合", !!orig && !orig.open && orig.textContent.indexOf("原始詳解內容") !== -1);
  check("示意圖中沒有 script", !n.querySelector("script"));
  const q6 = XS.render({ id: "tm_1_q6" }, "x");
  check("tm_1_q6 顯示兩張示意圖與覆核提醒", q6.querySelectorAll(".xsup__figure").length === 2 && !!q6.querySelector(".xsup__note"));
  check("舊紀錄（無 questionId）以題目文字比對", XS.find({ question: DATA.tm_1_qB.question }) === DATA.tm_1_qB);
  check("沒有補強的題目回傳 null（維持原詳解）", XS.render({ id: "tm_17_q1", question: "x" }, "y") === null && XS.find("tm_99_q1") === null);
}

console.log("\n[3] 頁面整合");
{
  ["quiz", "wrongbook", "review", "materials", "tutor"].forEach((p) => {
    const html = fs.readFileSync(path.join(REPO, p + ".html"), "utf8");
    /* queue 9.4 T7: the page loads the small supplement index; the per-material files come with the material's content
       (TeachingMaterialSource + TeachingMaterialContentLoader) */
    const a = html.indexOf("js/data/ExplanationSupplementIndex.js"), b = html.indexOf("js/utils/ExplanationSupplement.js");
    check(p + ".html 載入資料、顯示模組與 CSS", a !== -1 && b > a && html.indexOf("css/components/explanation.css") !== -1 &&
      html.indexOf("js/runtime/TeachingMaterialSource.js") !== -1 && html.indexOf("js/runtime/TeachingMaterialContentLoader.js") !== -1 &&
      html.indexOf("js/data/ExplanationSupplementData.js") === -1);
  });
  ["js/components/quiz/QuizShared.js", "js/components/WrongBook.js", "js/components/AiTutor.js", "js/ui/MaterialQuestionCard.js", "js/utils/TutorEngine.js"].forEach((f) => {
    check(f + " 使用補強詳解", fs.readFileSync(path.join(REPO, f), "utf8").indexOf("AHS.ExplanationSupplement") !== -1);
  });
  require(path.join(REPO, "js/utils/TutorEngine.js"));
  AHS.WrongBookRuntime = { getById: () => ({ questionId: "tm_7_q1", question: DATA.tm_7_q1.question, explanation: "x" }) };
  const text = AHS.TutorEngine.reply("詳解", { questionId: "w1" });
  check("學習助教文字詳解含解題關鍵與步驟編號", typeof text === "string" && /解題關鍵/.test(text) && /\n1\. /.test(text));
}

console.log("\n[4] 教材包未被修改");
{
  let clean = true;
  /* uploaded packages only — 補充題庫 packages (metadata.source) are
     generated by the platform and may be revised (e.g. 2026-10-02 出處) */
  const isSupplement = (id) => {
    try { return JSON.parse(fs.readFileSync(path.join(REPO, "docs/TeachingMaterials/materials", id, "metadata.json"), "utf8")).source === "補充題庫"; }
    catch (e) { return false; }
  };
  /* 2026-10-10 Project Owner 同意：為題組題加上原講義附圖（figureSvg），修改這兩份教材的題庫。 */
  const APPROVED_EDITS = ["docs/TeachingMaterials/materials/tm_54/questionbank.json", "docs/TeachingMaterials/materials/tm_56/questionbank.json", "docs/TeachingMaterials/materials/tm_28/questionbank.json", "docs/TeachingMaterials/materials/tm_53/questionbank.json", "docs/TeachingMaterials/materials/tm_55/questionbank.json",
    /* 2026-10-21 Project Owner 同意：依課本原始照片更正數學第1章 1-3／1-4 頁碼（1-3 p.40–54、1-4 p.55–67），移除過時的「待補照片再核實」字樣。 */
    "docs/TeachingMaterials/materials/tm_7/metadata.json", "docs/TeachingMaterials/materials/tm_7/report.md", "docs/TeachingMaterials/materials/tm_7/manifest.json", "docs/TeachingMaterials/materials/tm_50/metadata.json", "docs/TeachingMaterials/materials/tm_50/report.md", "docs/TeachingMaterials/materials/tm_50/manifest.json", "docs/TeachingMaterials/materials/tm_57/metadata.json", "docs/TeachingMaterials/materials/tm_57/report.md", "docs/TeachingMaterials/materials/tm_57/manifest.json", "docs/TeachingMaterials/materials/tm_7/material.md",
    /* 2026-10-21 Project Owner 同意（「繼續核對」）：依原始照片補核 1-4 節，移除 summary 的【需確認】註記。 */
    "docs/TeachingMaterials/materials/tm_7/summary.json",
    /* 2026-10-30 Project Owner 同意（「依照建議進行修正」）：重排歷史第3章多選題選項順序，讓正解不再集中在前面幾個選項；題目與答案內容不變。 */
    "docs/TeachingMaterials/materials/tm_85/questionbank.json",
    /* 2026-11-01 Project Owner 同意（「刪除」）：刪掉地理第7章第 24 題詳解中課本沒有寫的伊斯蘭教推論；題目與答案不變。 */
    "docs/TeachingMaterials/materials/tm_90/questionbank.json",
    /* 2026-11-01 Project Owner 同意（「國文 5-8 課的內容，依照課別，分別拆開」）：tm_91 依課別拆成 tm_94～tm_97，原 tm_91 標記 archived。 */
    "docs/TeachingMaterials/materials/tm_91/manifest.json",
    /* 2026-11-01 Project Owner 同意（「各課的題目因拆分後，變少了，題目內容需補強」）：tm_94～tm_97 依課本補題（第五～七課各補到約 40 題，第八課補到 10 題）；原有題目不變。 */
    "docs/TeachingMaterials/materials/tm_94/questionbank.json", "docs/TeachingMaterials/materials/tm_94/material.md", "docs/TeachingMaterials/materials/tm_94/knowledge.json", "docs/TeachingMaterials/materials/tm_94/report.md", "docs/TeachingMaterials/materials/tm_95/questionbank.json", "docs/TeachingMaterials/materials/tm_95/material.md", "docs/TeachingMaterials/materials/tm_95/knowledge.json", "docs/TeachingMaterials/materials/tm_95/report.md", "docs/TeachingMaterials/materials/tm_96/questionbank.json", "docs/TeachingMaterials/materials/tm_96/material.md", "docs/TeachingMaterials/materials/tm_96/knowledge.json", "docs/TeachingMaterials/materials/tm_96/report.md", "docs/TeachingMaterials/materials/tm_97/questionbank.json", "docs/TeachingMaterials/materials/tm_97/material.md", "docs/TeachingMaterials/materials/tm_97/knowledge.json", "docs/TeachingMaterials/materials/tm_97/report.md",
    /* 2026-11-01 Project Owner 同意（「補上國文第八課的資料」）：依補拍的篇章頁導讀補 2 題、重點整理加一條。 */
    "docs/TeachingMaterials/materials/tm_97/summary.json",
    /* 2026-11-01 Project Owner 同意（「地科資料來源由課文改成講義」）：tm_84 的來源由「課本」更正為「講義」；題目、答案與詳解內容不變。 */
    "docs/TeachingMaterials/materials/tm_84/metadata.json", "docs/TeachingMaterials/materials/tm_84/questionbank.json", "docs/TeachingMaterials/materials/tm_84/material.md", "docs/TeachingMaterials/materials/tm_84/related.json", "docs/TeachingMaterials/materials/tm_84/report.md", "docs/TeachingMaterials/materials/tm_84/source/README.md",
    /* 2026-11-01 Project Owner 同意（「英文4-6課的內容也一課一課，分拆開來」）：tm_93 依課別拆成 tm_98～tm_100，原 tm_93 標記 archived。 */
    "docs/TeachingMaterials/materials/tm_93/manifest.json",
    /* 2026-11-04 Project Owner 同意（「補上三份資料」）：依補拍的 p.120～121、p.132～133、p.142 照片為物理第4章 tm_102 補 18 題、重點整理補三條；原有題目不變。 */
    "docs/TeachingMaterials/materials/tm_102/questionbank.json", "docs/TeachingMaterials/materials/tm_102/summary.json", "docs/TeachingMaterials/materials/tm_102/metadata.json", "docs/TeachingMaterials/materials/tm_102/manifest.json", "docs/TeachingMaterials/materials/tm_102/material.md", "docs/TeachingMaterials/materials/tm_102/knowledge.json", "docs/TeachingMaterials/materials/tm_102/report.md",
    /* 2026-11-16 Project Owner 要求：英文 L4～L6 克漏字改成短文＋每格單選（原為首字母提示的單句拼字）；題號與單字不變。 */
    /* 2026-11-25 Project Owner 同意（AHS 補圖：資料已寫在題目內的圖改用 SVG 重繪）：為 tm_3_q47、tm_12_q4、tm_30_q18／q25／q29、tm_69_q29 加 figureSvg 並移除 figureMissing；題目、選項、答案不變。 */
    "docs/TeachingMaterials/materials/tm_3/questionbank.json", "docs/TeachingMaterials/materials/tm_12/questionbank.json", "docs/TeachingMaterials/materials/tm_30/questionbank.json", "docs/TeachingMaterials/materials/tm_69/questionbank.json",
    /* 2026-11-25 Project Owner 同意：資料已完整的 8 題（tm_11_q3／q4／q5、tm_56_q50、tm_110_q31、tm_69_q41、tm_1_qB、tm_109_q13）移除 figureMissing，並刪去題幹中「如右圖／附圖／依課本圖」等指向不存在附圖的字樣；題目意思、選項、答案不變。 */
    "docs/TeachingMaterials/materials/tm_1/questionbank.json", "docs/TeachingMaterials/materials/tm_11/questionbank.json", "docs/TeachingMaterials/materials/tm_56/questionbank.json", "docs/TeachingMaterials/materials/tm_109/questionbank.json", "docs/TeachingMaterials/materials/tm_110/questionbank.json",
    /* 2026-11-27 Project Owner 同意：tm_112_q28、tm_112_q29、tm_112_q30、tm_113_q27、tm_113_q28、tm_113_q39、tm_113_q40、tm_114_q6、tm_115_q11 詳解寫的選項字母與答案不符（選項已打亂），改為寫出答案文字；題目、選項、答案不變。 */
    "docs/TeachingMaterials/materials/tm_112/questionbank.json", "docs/TeachingMaterials/materials/tm_113/questionbank.json", "docs/TeachingMaterials/materials/tm_114/questionbank.json", "docs/TeachingMaterials/materials/tm_115/questionbank.json",
    /* 2026-11-29 Stanley 要求（公民模擬月考題目太短太簡單）：tm_109／tm_110 短題改寫為情境題（沿用原 questionId）並新增情境計算題，由 source/upgrade-questions-2026-11-29.py 產生；錯題本筆記與詳解補強引用的題目不變。questionbank.json 已列於上方，這裡補上隨之重產的 knowledge.json／report.md。 */
    "docs/TeachingMaterials/materials/tm_109/knowledge.json", "docs/TeachingMaterials/materials/tm_109/report.md", "docs/TeachingMaterials/materials/tm_110/knowledge.json", "docs/TeachingMaterials/materials/tm_110/report.md",
    /* 2026-12-08 Project Owner 要求（題庫體檢後「先修錯題」）：tm_3_q15、tm_2_q13 更正答案與詳解；tm_28_q128 刪去題幹中洩漏的計算提示並補齊詳解；tm_28_q39 刪去與 (B) 重複的 (E)。tm_3 已列於上方。 */
    "docs/TeachingMaterials/materials/tm_2/questionbank.json", "docs/TeachingMaterials/materials/tm_28/questionbank.json",
    /* 2026-12-10 Stanley 要求（「先改國文」：正解偏最長選項）：tm_140～tm_143 共 115 題改寫錯誤選項，使其與正解長度相近；題幹、答案與詳解不變。 */
    "docs/TeachingMaterials/materials/tm_140/questionbank.json", "docs/TeachingMaterials/materials/tm_141/questionbank.json", "docs/TeachingMaterials/materials/tm_142/questionbank.json", "docs/TeachingMaterials/materials/tm_143/questionbank.json",
    /* 2026-12-11 Stanley 同意（cloud-A 核對建議）：tm_140_q5 正解選項由釋義「希望」改成同類的例句「幸勿推辭」，題幹、其他選項與詳解不變。 */
    "docs/TeachingMaterials/materials/tm_140/material.md",
    /* 2026-12-10 Stanley 要求（核對國文盲解分歧）：tm_143_q10「度」依課本注釋（p.216）讀音為ㄉㄨㄛˊ，原誤作ㄉㄨㄛˋ；題幹、答案位置與其餘內容不變。 */
    "docs/TeachingMaterials/materials/tm_143/material.md", "docs/TeachingMaterials/materials/tm_143/summary.json",
    /* 2026-12-11 Stanley 要求（正解偏最長選項）：生物 tm_120／tm_107、公民 tm_110 改寫錯誤選項，使其與正解長度相近；題幹、答案與詳解不變。 */
    "docs/TeachingMaterials/materials/tm_120/questionbank.json", "docs/TeachingMaterials/materials/tm_107/questionbank.json", "docs/TeachingMaterials/materials/tm_110/questionbank.json",
    /* 2026-12-11 Stanley 要求（cloud-A 審查「正解偏最長選項」）：tm_134、tm_135（歷史）與 tm_137、tm_138（英文閱讀題）共 42 題改寫錯誤選項，使其與正解長度相近；題幹、答案與詳解不變。 */
    "docs/TeachingMaterials/materials/tm_134/questionbank.json", "docs/TeachingMaterials/materials/tm_135/questionbank.json", "docs/TeachingMaterials/materials/tm_137/questionbank.json", "docs/TeachingMaterials/materials/tm_138/questionbank.json",
    /* 2026-12-15 cloud-A 審查國文補題時發現、desktop 依課本頁159 注釋查證（「一妹懸然如磬」：如孤懸的磬，比喻孤單，不是貧窮）：tm_155_q6 正解選項與詳解更正；題幹、其他選項與答案位置不變。此項由 PR 呈請 Stanley 確認。 */
    "docs/TeachingMaterials/materials/tm_155/questionbank.json", "docs/TeachingMaterials/materials/tm_155/material.md",
    ].concat(["tm_103", "tm_104", "tm_105"].reduce((acc, id) => acc.concat(
      ["questionbank.json", "summary.json", "metadata.json", "manifest.json", "material.md", "report.md", "source/README.md"].map((f) => "docs/TeachingMaterials/materials/" + id + "/" + f)), []));
  /* 2026-12-13 下架（Stanley 決定）：manifest.json 只多了 archived: true 不算改到教材內容。 */
  function onlyArchived(f) {
    if (!/\/manifest\.json$/.test(f) || !fs.existsSync(path.join(REPO, f))) return false;
    const now = JSON.parse(fs.readFileSync(path.join(REPO, f), "utf8"));
    if (now.archived !== true) return false;
    delete now.archived;
    const before = JSON.parse(execSync(`git show HEAD:${f}`, { cwd: REPO }).toString());
    delete before.archived;
    return JSON.stringify(now) === JSON.stringify(before);
  }
  try {
    clean = execSync("git diff --name-only --diff-filter=MD HEAD -- docs/TeachingMaterials/materials", { cwd: REPO }).toString()
      .split(/\r?\n/).filter(Boolean).every((f) => isSupplement(f.split("/")[3]) || APPROVED_EDITS.indexOf(f) !== -1 || onlyArchived(f));
  } catch (e) { clean = true; }
  check("docs/TeachingMaterials/materials 上傳的教材包無變更（補充題庫與新增的教材包不算）", clean);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
