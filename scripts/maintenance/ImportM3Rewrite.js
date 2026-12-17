/* 第三次月考改寫：定稿的格式驗證＋匯入（2026-12-13）。
 *
 *   node scripts/maintenance/ImportM3Rewrite.js "<定稿資料夾>"            只驗證
 *   node scripts/maintenance/ImportM3Rewrite.js "<定稿資料夾>" --import   驗證後，把 PASS 的科目建成新教材包
 *   加 --only 生物（等科目名）：只處理這一科
 *
 * 只輸出每科 PASS／FAIL 與錯誤清單（檔名、題號、原因），不印任何題目內容。
 * 匯入建立新的 tm_* 教材包；匯入成功的科目，舊包標記 archived 下架（內容不動、不刪檔）；要在乾淨的分支／worktree 上跑。
 */
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const { parseFinal } = require(path.join(ROOT, "ai-engine/council/platform/FinalParser.js"));
const MATERIALS = path.join(ROOT, "docs/TeachingMaterials/materials");

/* 科目 → 原教材包。cloud-A 改寫、desktop 盲解交叉檢查（Stanley 2026-12-13）。 */
const SUBJECTS = [
  { name: "數學", ids: [144, 145, 146, 147] },
  { name: "國文", ids: [140, 141, 142, 143] },
  { name: "生物", ids: [120] },
  { name: "英文", ids: [137, 138, 139] },
  { name: "地科", ids: [84, 136] },
  { name: "歷史", ids: [134, 135] },
  { name: "公民", ids: [148, 149] },
  /* 新科目（沒有舊教材包）：定稿檔名是「<科目>_<節>.md」，教材資訊寫在這裡，不下架任何舊包。 */
  { name: "化學", fresh: { chapter: "第3章：溶液的性質", units: {
    "3-1": "3-1 物質的狀態", "3-2": "3-2 溶液中的溶解特性", "3-3": "3-3 物質的蒸氣壓", "3-4": "3-4 溶液的依數性質" } } },
  { name: "物理", fresh: { chapter: "第5～6章：週期運動、萬有引力", units: {
    "ch5": "第5章 週期運動", "ch6": "第6章 萬有引力" } } },
  /* 補題（2026-12-15，卡 92）：新增題、與既有教材包並存（不下架）。prefix＝定稿檔名前綴、subject＝教材包的科目名。 */
  { name: "歷史補", prefix: "歷史", subject: "歷史", fresh: { chapter: "第5～6章：冷戰期間、冷戰後的世界局勢（補題）", units: {
    "補ch5": "第5章 冷戰期間的世界局勢（課本第136～153頁・補題）", "補ch6": "第6章 冷戰後的世界局勢（課本第154～174頁・補題）" } } },
  { name: "地科補", prefix: "地科", subject: "地球科學", fresh: { chapter: "單元3 地質、單元4 大氣（補題）", units: {
    "補U3": "單元3 地質（講義主題12～14・補題）", "補U4": "單元4 大氣（講義主題15～17・補題）" } } },
  { name: "生物補", prefix: "生物", subject: "生物", fresh: { chapter: "第4章：植物的生殖、生長與發育（4-2～4-4，補題）", units: {
    "補": "4-2～4-4（課本第135～165頁・補題）" } } },
  { name: "公民補", prefix: "公民", subject: "公民與社會", fresh: { chapter: "第5～6章：國民所得與永續、國際貿易（補題）", units: {
    "補ch5": "第5章 國民所得與永續（課本第110～133頁・補題）", "補ch6": "第6章 國際貿易（課本第134～157頁・補題）" } } },
  { name: "國文補", prefix: "國文", subject: "國文", fresh: { chapter: "第九～十二課（補題）", units: {
    "補1": "第九課 虬髯客傳（唐傳奇・補題）", "補2": "第十課 現代詩選：坤伶、愛的辯證（補題）",
    "補3": "第十一課 散戲（洪醒夫・補題）", "補4": "墨韓選讀：兼愛、猛狗社鼠、鄭人買履（補題）" } } },
  { name: "英文補", prefix: "英文", subject: "英文", fresh: { chapter: "Lesson 7～9（補題）", units: {
    "補L7": "Lesson 7 Bodies Speak Louder Than Words（補題）", "補L8": "Lesson 8 Elephant Abuse（補題）", "補L9": "Lesson 9 Mazu Mania（補題）" } } },
  /* 數學新增範圍（2026-12-16，卡 94）：第三次月考改為 1-3～3-2；一節一個章名，弱點彙整才分得開。 */
  { name: "數學1-3", prefix: "數學", subject: "數學", fresh: { chapter: "第二冊 4B 第1章 1-3 空間向量的內積", units: { "1-3": "1-3 空間向量的內積" } } },
  { name: "數學1-4", prefix: "數學", subject: "數學", fresh: { chapter: "第二冊 4B 第1章 1-4 外積、體積與行列式", units: { "1-4": "1-4 外積、體積與行列式" } } },
];
const REVIEWER = "desktop|cloud-B";  /* cloud-B 只在 desktop 額度不足時代打 */
const LETTERS = "ABCDE";
const MAX_LONGEST_RATIO = 0.4;  /* 單選：正解是「唯一最長選項」的比例上限 */
const MAX_LETTER_RATIO = 0.4;   /* 單選：正解集中在同一個代號的比例上限 */

const norm = (t) => String(t).replace(/\s+/g, "");  /* 只去空白：數學的 -1 與 1 不可視為相同 */
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));

function blocksOf(text) {
  const blocks = [];
  let current = null;
  let inPractice = false;
  text.split(/\r?\n/).forEach((line) => {
    if (/^##\s/.test(line)) { inPractice = /練習題/.test(line); current = null; return; }
    if (!inPractice) return;
    if (/^###\s/.test(line)) { current = null; return; }
    const m = /^Q(\d+)\.\s*(.*)$/.exec(line);
    if (m) { current = { number: Number(m[1]), stem: m[2], options: [], answers: [], explanation: "" }; blocks.push(current); return; }
    if (!current) return;
    const o = /^\(([A-Z])\)\s*(.*)$/.exec(line);
    const a = /^答案：\s*(.*)$/.exec(line);
    const e = /^詳解：\s*(.*)$/.exec(line);
    if (o) current.options.push({ key: o[1], text: o[2].trim() });
    else if (a) current.answers.push(a[1].trim());
    else if (e) current.explanation = e[1].trim();
  });
  return blocks;
}

/* 驗證一份定稿，回傳 { errors, multi: Map<題號, "(A)(C)"> } */
function checkFile(file, id, seenStems) {
  const errors = [];
  const multi = new Map();
  const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  const err = (q, message) => errors.push(`${path.basename(file)}${q ? " Q" + q : ""}：${message}`);

  const source = /^來源：\s*(\S+)/m.exec(text);
  if (id !== null && (!source || source[1] !== "tm_" + id)) err(0, `缺少「來源：tm_${id}」`);
  if (!new RegExp(`^交叉檢查：\\s*(${REVIEWER})\\s+PASS\\s*$`, "m").test(text)) err(0, `缺少「交叉檢查：desktop PASS」（額度不足由 cloud-B 代查時寫 cloud-B）`);
  if (!/^盲解不一致：\s*\d+\s*$/m.test(text)) err(0, "缺少「盲解不一致：N」（交叉檢查先盲解、再對答案的紀錄）");
  const declared = /^題數：\s*(\d+)/m.exec(text);

  const blocks = blocksOf(text);
  if (!blocks.length) { err(0, "「## 練習題」底下沒有任何題目"); return { errors, multi }; }
  if (!declared || Number(declared[1]) !== blocks.length) err(0, `「題數：」與實際題數 ${blocks.length} 不符`);

  let single = 0, longest = 0;
  const letters = {};
  blocks.forEach((b, i) => {
    const q = b.number;
    if (q !== i + 1) err(q, `題號不連續（應為 Q${i + 1}）`);
    if (!b.stem) err(q, "題幹要和題號寫在同一行");
    const stemKey = norm(b.stem);
    if (seenStems.has(stemKey)) err(q, `題幹與 ${seenStems.get(stemKey)} 相同`);
    else seenStems.set(stemKey, `${path.basename(file)} Q${q}`);
    if (/〔原題有附圖〕|附圖|如圖|下圖|上圖|【圖/.test(b.stem)) err(q, "題幹引用圖片（改寫稿不支援附圖）");

    const keys = b.options.map((o) => o.key).join("");
    if (b.options.length < 4 || b.options.length > 5 || !LETTERS.startsWith(keys)) err(q, "選項要是 (A)～(D) 或 (A)～(E)，各佔一行");
    if (b.options.some((o) => !o.text)) err(q, "有空白選項");
    if (b.options.some((o) => /[（(]\s*[A-E]\s*[)）]/.test(o.text))) err(q, "選項文字不可含 (A)～(E) 字樣");
    if (/[（(]\s*[A-E]\s*[)）]/.test(b.stem)) err(q, "題幹不可含 (A)～(E) 字樣");
    if (new Set(b.options.map((o) => norm(o.text))).size !== b.options.length) err(q, "選項重複");
    if (!b.explanation) err(q, "缺少同一行的「詳解：…」");

    if (b.answers.length !== 1 || !/^(\([A-E]\))+$/.test(b.answers[0])) { err(q, "「答案：」要剛好一行，寫成 (B) 或 (A)(C)"); return; }
    const picked = b.answers[0].match(/[A-E]/g);
    if (picked.some((k) => keys.indexOf(k) === -1)) err(q, "答案不在選項中");
    if (picked.join("") !== Array.from(new Set(picked)).sort().join("")) err(q, "多選答案要依 A→E 排列且不重複");
    if (picked.length > 1) { multi.set(q, b.answers[0]); return; }

    single += 1;
    letters[picked[0]] = (letters[picked[0]] || 0) + 1;
    const right = b.options.find((o) => o.key === picked[0]);
    if (right && b.options.every((o) => o === right || o.text.length < right.text.length)) longest += 1;
  });

  if (single >= 20) {
    if (longest / single > MAX_LONGEST_RATIO) err(0, `正解是唯一最長選項的比例 ${Math.round(100 * longest / single)}%，上限 ${MAX_LONGEST_RATIO * 100}%`);
    Object.keys(letters).forEach((k) => {
      if (letters[k] / single > MAX_LETTER_RATIO) err(0, `正解集中在 (${k}) ${Math.round(100 * letters[k] / single)}%，上限 ${MAX_LETTER_RATIO * 100}%`);
    });
  }

  const parsed = parseFinal(text);
  if (parsed.questions.length !== blocks.length) {
    err(0, `引擎只解析得出 ${parsed.questions.length}／${blocks.length} 題`);
    parsed.warnings.filter((w) => /^Q\d+/.test(w)).forEach((w) => err(0, w));
  }
  return { errors, multi };
}

function checkSubject(dir, subject) {
  const errors = [];
  const files = [];
  const seenStems = new Map();
  const items = subject.fresh
    ? Object.keys(subject.fresh.units).map((section) => ({ id: null, name: `${subject.prefix || subject.name}_${section}.md`, section }))
    : subject.ids.map((id) => ({ id, name: `tm_${id}.md` }));
  items.forEach(({ id, name, section }) => {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) { errors.push(`${name}：定稿資料夾裡沒有這個檔`); return; }
    const result = checkFile(file, id, seenStems);
    errors.push(...result.errors);
    files.push({ id, section, file, multi: result.multi });
  });
  return { errors, files };
}

/* 一份定稿 → 新教材包（草稿 → 補上摘要與多選 → 發布），沿用引擎自己的 PackageBuilder。 */
function importFile(builder, item, subject) {
  const from = item.id === null ? null : path.join(MATERIALS, "tm_" + item.id);
  const meta = from ? readJson(path.join(from, "metadata.json")) : null;
  const draft = builder.createDraft({
    finalFilename: from ? `M3Rewrite_tm_${item.id}_Final.md` : `M3_${path.basename(item.file, ".md")}_Final.md`,
    finalMarkdown: fs.readFileSync(item.file, "utf8"),
    metadata: meta ? {
      school: meta.school, semester: meta.semester, subject: meta.subject, grade: meta.grade,
      chapter: `${meta.chapter}（改寫題）`, unit: meta.unit, materialType: meta.materialType,
    } : {
      school: "cjsh", semester: "g2s1", subject: subject.subject || subject.name, grade: "高二",
      chapter: subject.fresh.chapter, unit: subject.fresh.units[item.section], materialType: "TEXTBOOK",
    },
  });
  const newId = draft.materialId;
  const to = path.join(MATERIALS, newId);
  const write = (name, data) => fs.writeFileSync(path.join(to, name), JSON.stringify(data, null, 2) + "\n", "utf8");

  if (from) write("summary.json", Object.assign(readJson(path.join(from, "summary.json")), { materialId: newId }));
  if (item.multi.size) {
    const bank = readJson(path.join(to, "questionbank.json"));
    bank.questions.forEach((q) => {
      const answer = item.multi.get(Number(q.questionNumber));
      if (!answer) return;
      q.options = q.options.map((t, i) => `(${LETTERS[i]}) ${t}`);
      q.answer = answer;
    });
    write("questionbank.json", bank);
  }
  builder.publish(newId, { confirmExisting: true });
  return newId;
}

/* 下架舊包（Stanley 2026-12-13 決定）：只下架改寫版已匯入成功的科目。
   用 manifest.archived 旗標（可還原：拿掉旗標重跑產生器），教材包檔案不刪。
   模擬月考預設組合與圖解教材改指向新編號。 */
function retire(pairs) {
  pairs.forEach(({ oldId }) => {
    const file = path.join(MATERIALS, oldId, "manifest.json");
    fs.writeFileSync(file, JSON.stringify(Object.assign(readJson(file), { archived: true }), null, 2) + "\n", "utf8");
  });
  const lessonSrc = path.join(ROOT, "docs/TeachingMaterials/lessons/src");
  const refs = ["js/data/MonthExamConfig.js", "js/data/VisualLessonData.js"].map((f) => path.join(ROOT, f))
    .concat(fs.readdirSync(lessonSrc).map((f) => path.join(lessonSrc, f)))
    .concat(path.join(ROOT, "tests/regression/ExamPeriodRegression.js"));  /* 寫死了教材編號 */
  refs.forEach((file) => {
    const before = fs.readFileSync(file, "utf8");
    const after = pairs.reduce((text, { oldId, newId }) => text.replace(new RegExp(`(["'])${oldId}\\1`, "g"), `$1${newId}$1`), before);
    if (after !== before) fs.writeFileSync(file, after, "utf8");
  });
  require(path.join(ROOT, "docs/TeachingMaterials/scripts/GenerateTeachingMaterialData.js")).generate();
}

function main() {
  const dir = process.argv[2];
  if (!dir || !fs.existsSync(dir)) {
    console.log('FAIL  用法：node scripts/maintenance/ImportM3Rewrite.js "<定稿資料夾>" [--only <科目>] [--import]');
    process.exit(1);
  }
  /* --only <科目>：一次只驗證／匯入一科（分科上架）。 */
  const at = process.argv.indexOf("--only");
  const only = at === -1 ? null : process.argv[at + 1];
  const wanted = SUBJECTS.filter((s) => !only || s.name === only);
  if (!wanted.length) {
    console.log(`FAIL  沒有這一科：${only}（可用：${SUBJECTS.map((s) => s.name).join("、")}）`);
    process.exit(1);
  }
  const results = wanted.map((s) => Object.assign({ subject: s }, checkSubject(dir, s)));
  results.forEach((r) => {
    console.log(`${r.errors.length ? "FAIL" : "PASS"}  ${r.subject.name}`);
    r.errors.forEach((e) => console.log("  - " + e));
  });
  let failed = results.filter((r) => r.errors.length).length;

  if (process.argv.includes("--import")) {
    const { createPackageBuilder } = require(path.join(ROOT, "ai-engine/council/platform/PackageBuilder.js"));
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "m3rewrite-"));
    const builder = createPackageBuilder({ platformRoot: ROOT, dataDir });
    results.filter((r) => !r.errors.length).forEach((r) => {
      try {
        if (r.subject.fresh) {
          const ids = r.files.map((item) => importFile(builder, item, r.subject));
          require(path.join(ROOT, "docs/TeachingMaterials/scripts/GenerateTeachingMaterialData.js")).generate();
          console.log(`匯入 PASS  ${r.subject.name}（新教材包，請手動更新 MonthExamConfig）：${ids.join("、")}`);
          return;
        }
        const pairs = r.files.map((item) => ({ oldId: `tm_${item.id}`, newId: importFile(builder, item, r.subject) }));
        retire(pairs);
        console.log(`匯入 PASS  ${r.subject.name}（舊包已下架）：${pairs.map((p) => `${p.oldId}→${p.newId}`).join("、")}`);
      } catch (error) {
        failed += 1;
        console.log(`匯入 FAIL  ${r.subject.name}：${error.message}`);
      }
    });
  }
  process.exit(failed ? 1 : 0);
}

main();
