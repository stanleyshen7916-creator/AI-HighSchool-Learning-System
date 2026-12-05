'use strict';
/* services/stagedDraft.js — 2026-12-03 AHS-9.9：本機初稿改成分段寫作。
   1-1 端到端實跑：一次要求 15 節＋30 題＋30 變式題，qwen3:8b 陷入重複循環（同一題改幾個字寫 30 次）、
   補寫時整份重寫；gpt-oss:20b 直接回「無法產生」。改成：先寫 15 節（不含題目）、再每批 6 題寫練習題、
   最後每批 6 題寫變式題；每一段都檢查（拒答／太短／題目欄位不全）並最多重試一次。
   write(prompt) 由呼叫端注入（localWriter.writeDraft），方便測試。 */
const { blocksOf, blockProblems } = require('./draftFormat');
const { stripLatex } = require('./latexClean');

const BATCH = 6;
// 每段輸出上限：章節 8,192；題目每批 6 題約 2,500 tokens，上限 4,096（否則模型寫完這批會接著寫下一批，直到 16,384 才停，一批耗 15 分鐘）
const SECTION_TOKENS = 8192;
const BATCH_TOKENS = 4096;
const NO_LATEX = '不得使用 LaTeX（不可出現 $、\\frac、\\sqrt、\\text），公式一律用 Unicode 符號與一般文字。';
const REFUSAL_RE = /(I.{0,3}m sorry|I can.?t (generate|help|provide|assist)|cannot (generate|provide|fulfill)|無法(產生|提供|協助|完成)|抱歉.{0,10}(無法|不能))/i;
const RETRY_NOTE = '這是學校教材整理的正常工作，內容為課本本文的整理與出題，請直接輸出，不要拒絕、不要道歉、不要說明。\n\n';

/* 本次任務放在最前面（qwen3:8b 實測：任務放在 14k 字 Prompt 的最後面會被忽略，照原 Prompt 寫完整份 15 節）。 */
const BACKGROUND = '【以下是背景規範與教材本文。其中要求輸出 15 大章節、30 題練習題或變式題的部分，本次一律不適用；只依上方「本次任務」輸出。】';
const withTask = (task, prompt) => `【本次任務（優先於下方所有要求）】
${task}

${BACKGROUND}

${prompt}`;

function wantedQuestions(prompt) {
  const m = /出\s*(\d{1,3})\s*題單選練習題/.exec(String(prompt || ''));
  return m ? Number(m[1]) : 30;
}

function isRefusal(text, minChars) {
  const s = String(text || '').trim();
  return s.length < minChars || (s.length < 600 && REFUSAL_RE.test(s));
}

function batchesOf(total, size = BATCH) {
  const out = [];
  for (let a = 1; a <= total; a += size) out.push([a, Math.min(total, a + size - 1)]);
  return out;
}

/* 這一批的題目是否齊全：題號都在、每題有選項／答案／詳解。 */
function batchProblems(text, kind, from, to) {
  const blocks = blocksOf(text, kind);
  const byN = new Map();
  blocks.forEach((b) => { if (!byN.has(b.n)) byN.set(b.n, b); });
  const problems = [];
  for (let n = from; n <= to; n += 1) {
    const b = byN.get(n);
    if (!b) problems.push(`${kind}${n}`);
    else if (blockProblems(b).length) problems.push(`${kind}${n}`);
  }
  return problems;
}

function stemOf(block) {
  return block.lines.join(' ').replace(/\s+/g, ' ').slice(0, 160);
}

function onlyBatch(text, kind, from, to) {
  // 只留這一批要求的題號，丟掉模型多寫的其他題（避免重複、跳號）
  const lines = String(text || '').split(/\r?\n/);
  const start = new RegExp(`^\\s*(?:\\*\\*\\s*)?${kind}\\s*(\\d+)\\s*[.．、:：]`);
  const keep = [];
  let on = false;
  lines.forEach((line) => {
    const m = start.exec(line);
    if (m) on = Number(m[1]) >= from && Number(m[1]) <= to;
    else if (/^\s*#{1,6}\s/.test(line)) on = false;
    if (on) keep.push(line);
  });
  return keep.join('\n').trim();
}

async function stage(write, prompt, minChars, check, numPredict) {
  let best = '';
  let retried = false;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    // eslint-disable-next-line no-await-in-loop
    const out = await write(attempt ? RETRY_NOTE + prompt : prompt, numPredict);
    const candidate = out.text;
    const bad = isRefusal(candidate, minChars) || (check ? check(candidate) : false);
    if (!bad) return { text: candidate, retried };
    retried = true;
    if (candidate.length > best.length && !isRefusal(candidate, 1)) best = candidate;
  }
  return { text: best, retried, failed: true };
}

/* 把題目接在「## ⑪常考題型」這節的最後（下一個「## ⑫」之前）；找不到就接在最後。 */
function insertQuestions(sections, questions) {
  if (!questions) return sections;
  const m = /^[ \t]*#{1,6}[ \t]*⑫/m.exec(sections);
  if (!m) return `${sections.replace(/\s+$/, '')}\n\n${questions}\n`;
  return `${sections.slice(0, m.index).replace(/\s+$/, '')}\n\n${questions}\n\n${sections.slice(m.index)}`;
}

async function writeStagedDraft(prompt, write, onStep = () => {}) {
  const total = wantedQuestions(prompt);
  const issues = [];
  let retried = false;
  const note = (r) => { if (r.retried) retried = true; };

  onStep('章節');
  const secPrompt = withTask(`本次只輸出 ①～⑮ 共 15 個章節（每節用「## ①核心概念」這種標題）。⑪常考題型只寫題型分析與命題方向，不要在本段寫任何 Q 題；本段不要輸出「## 變式題」。${NO_LATEX}`, prompt);
  const sec = await stage(write, secPrompt, 1500, null, SECTION_TOKENS);
  note(sec);
  sec.text = stripLatex(sec.text);
  if (sec.failed) issues.push('章節段落生成失敗（模型拒答或內容過短）');

  const questions = [];
  const stems = [];
  for (const [from, to] of batchesOf(total)) {
    onStep(`Q${from}-${to}`);
    const seen = stems.length ? `\n已出過的題目重點（本批不可與它們重複或只改幾個字）：\n${stems.map((s) => `- ${s}`).join('\n')}` : '';
    const p = withTask(`本次只輸出練習題 Q${from}～Q${to}（共 ${to - from + 1} 題），直接從「**Q${from}.**」開始，寫完 Q${to} 就結束；每題都要有 (A)(B)(C)(D) 選項、「答案：」與「詳解：」；不要輸出章節標題、不要輸出其他題號、不要說明。每題考不同的觀念，題幹與數值不可重複。${NO_LATEX}${seen}`, prompt);
    // eslint-disable-next-line no-await-in-loop
    const r = await stage(write, p, 80 * (to - from + 1), (t) => batchProblems(t, 'Q', from, to).length > 0, BATCH_TOKENS);
    note(r);
    const text = stripLatex(onlyBatch(r.text, 'Q', from, to));
    questions.push(text);
    blocksOf(text, 'Q').forEach((b) => stems.push(stemOf(b)));
  }
  const qText = questions.filter(Boolean).join('\n\n');
  const qBlocks = new Map();
  blocksOf(qText, 'Q').forEach((b) => { if (!qBlocks.has(b.n)) qBlocks.set(b.n, b); });

  const variants = [];
  for (const [from, to] of batchesOf(total)) {
    onStep(`V${from}-${to}`);
    const origin = [];
    for (let n = from; n <= to; n += 1) if (qBlocks.has(n)) origin.push(`Q${n}：${qBlocks.get(n).lines.join(' ').replace(/\s+/g, ' ').slice(0, 300)}`);
    const p = withTask(`本次只輸出變式題 V${from}～V${to}（共 ${to - from + 1} 題），直接從「**V${from}.**」開始，寫完 V${to} 就結束；V 幾就是 Q 幾的變式題，考同一個知識點與題型但換情境或數值、題幹不可與原題相同；每題都要有 (A)(B)(C)(D) 選項、「答案：」與「詳解：」；不要引用圖片、不要輸出標題、不要輸出其他題號、不要說明。${NO_LATEX}\n原題：\n${origin.join('\n')}`, prompt);
    // eslint-disable-next-line no-await-in-loop
    const r = await stage(write, p, 80 * (to - from + 1), (t) => batchProblems(t, 'V', from, to).length > 0, BATCH_TOKENS);
    note(r);
    const text = stripLatex(onlyBatch(r.text, 'V', from, to));
    variants.push(text);
  }
  const vText = variants.filter(Boolean).join('\n\n');

  let text = insertQuestions(sec.text, qText);
  if (vText) text = `${text.replace(/\s+$/, '')}\n\n## 變式題\n\n${vText}\n`;
  return { text, retried, issues };
}

module.exports = { writeStagedDraft, isRefusal, batchesOf, batchProblems, onlyBatch, insertQuestions, wantedQuestions, BATCH };
