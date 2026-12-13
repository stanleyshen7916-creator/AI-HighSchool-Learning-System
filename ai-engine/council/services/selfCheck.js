'use strict';
/* services/selfCheck.js — 2026-12-05 AHS 自主檢測：兩個不同家族的本機模型互相獨立作答，作答不一致的題目才需要人工看。
   A 寫的題目由 B 在「看不到答案」的情況下獨立解題，B 寫的題目由 A 解題；解出的選項與出題者的答案不同，
   就列入 disagree（人工複審清單）。一致的題目視為通過自主檢測，不再需要人工逐題看。
   solve(prompt) 由呼叫端注入（localWriter.answer），方便測試。 */
const { blocksOf } = require('./draftFormat');

// 選項內容可含括號（例如 √(70)），只在下一個 (A)～(E) 標記或換行處結束。
const OPTION_RE = /[（(]\s*([A-E])\s*[)）][ \t]*([^\n]*?)(?=[ \t　]*[（(]\s*[A-E]\s*[)）]|\n|$)/g;

function parseQuestions(text, kind = 'Q') {
  return blocksOf(text, kind).map((b) => {
    const body = b.lines.join('\n');
    const key = /答案\s*[:：]\s*[（(]?\s*([A-E])/.exec(body);
    const stemEnd = body.search(/[（(]\s*A\s*[)）]/);
    const options = {};
    let m;
    OPTION_RE.lastIndex = 0;
    while ((m = OPTION_RE.exec(body)) !== null) { if (!options[m[1]]) options[m[1]] = m[2].trim(); }
    return {
      kind, n: b.n, key: key ? key[1] : null,
      stem: (stemEnd > 0 ? body.slice(0, stemEnd) : body).replace(/^\s*\**[QV]\d+\s*[.．、:：]\**\s*/, '').trim(),
      options,
    };
  }).filter((q) => q.stem && Object.keys(q.options).length >= 2);
}

function solvePrompt(q) {
  const opts = Object.keys(q.options).sort().map((k) => `(${k}) ${q.options[k]}`).join('\n');
  return [
    '請獨立解出下面這題單選題。先在心裡完整計算或推理，最後只輸出一行：答案：X（X 是 A、B、C、D 其中一個字母）。不要輸出其他文字。',
    '',
    q.stem,
    opts,
  ].join('\n');
}

function parseChoice(text) {
  const m = /答案\s*[:：]\s*[（(]?\s*([A-E])/.exec(String(text || ''));
  if (m) return m[1];
  const tail = /(?:^|\n)\s*[（(]?([A-E])[)）]?\s*$/.exec(String(text || '').trim());
  return tail ? tail[1] : null;
}

async function crossSolve(questions, solve, onProgress = () => {}) {
  const disagree = [];
  const unsolved = [];
  const noKey = [];
  let agree = 0;
  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i];
    onProgress(i + 1, questions.length);
    if (!q.key) { noKey.push(`${q.kind}${q.n}`); continue; }
    let got = null;
    try {
      // eslint-disable-next-line no-await-in-loop
      const out = await solve(solvePrompt(q));
      got = parseChoice(out && out.text);
    } catch (error) { got = null; }
    if (!got) unsolved.push(`${q.kind}${q.n}`);
    else if (got === q.key) agree += 1;
    else disagree.push({ id: `${q.kind}${q.n}`, key: q.key, solver: got });
  }
  return { checked: questions.length, agree, disagree, unsolved, noKey };
}

/* 題幹重複偵測：1-1 實測 qwen3 一份稿 30 題只有 15 種題幹。用字元二連字的相似度，≥ 0.8 視為重複。 */
function bigrams(s) {
  const t = String(s || '').replace(/[\s\d。，、？?（）()：:；;「」*_.]/g, '');
  const set = new Set();
  for (let i = 0; i < t.length - 1; i += 1) set.add(t.slice(i, i + 2));
  return set;
}
function findDuplicates(questions, threshold = 0.8) {
  const grams = questions.map((q) => bigrams(q.stem + Object.keys(q.options).sort().map((k) => q.options[k]).join('')));
  const dup = [];
  for (let i = 0; i < questions.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const a = grams[i];
      const b = grams[j];
      if (!a.size || !b.size) continue; // eslint-disable-line no-continue
      let inter = 0;
      a.forEach((g) => { if (b.has(g)) inter += 1; });
      if (inter / (a.size + b.size - inter) >= threshold) { dup.push({ id: `${questions[i].kind}${questions[i].n}`, sameAs: `${questions[j].kind}${questions[j].n}` }); break; }
    }
  }
  return dup;
}

/* 紅旗詞：詳解裡出現「此題設計錯誤」「最接近」這類湊答案或自我否定的說法，等於模型自己承認題目有問題。 */
const RED_FLAG_RE = /(設計錯誤|題目有誤|題目錯誤|選項有誤|最接近|無正確答案|沒有正確答案|重新計算|計算有誤|應為.{0,12}但)/;
function findRedFlags(text, kind = 'Q') {
  return blocksOf(text, kind).map((b) => {
    const m = RED_FLAG_RE.exec(b.lines.join(' '));
    return m ? { id: `${kind}${b.n}`, phrase: m[1] } : null;
  }).filter(Boolean);
}

module.exports = { parseQuestions, crossSolve, solvePrompt, parseChoice, findDuplicates, findRedFlags };
