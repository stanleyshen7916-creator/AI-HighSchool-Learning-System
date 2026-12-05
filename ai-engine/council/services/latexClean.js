'use strict';
/* services/latexClean.js — 2026-12-05 AHS 自主檢測：把初稿裡殘留的 LaTeX 轉成一般文字與 Unicode。
   學習平台無法顯示 LaTeX；本機模型（尤其 qwen）常忽略「不得使用 LaTeX」。確定性轉換，不靠模型。
   轉不掉的指令保留原樣並由 remaining() 回報，交給人工。 */
const SYMBOLS = {
  theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', phi: 'φ', pi: 'π', lambda: 'λ', mu: 'μ', sigma: 'σ', omega: 'ω',
  angle: '∠', triangle: '△', perp: '⊥', parallel: '∥', times: '×', div: '÷', pm: '±', cdot: '·', circ: '°',
  leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', approx: '≈', infty: '∞', in: '∈', cap: '∩', cup: '∪',
  rightarrow: '→', Rightarrow: '⇒', leftrightarrow: '↔', Leftrightarrow: '⇔', to: '→', therefore: '∴', because: '∵',
  ldots: '…', cdots: '⋯', degree: '°',
};
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };

const wrap = (s) => (/^(\d+(\.\d+)?[°²³]?|[A-Za-z][\w°²³]*)$|^√\([^()]*\)$/.test(s) ? s : `(${s})`);
const mapAll = (s, table) => (s.split('').every((ch) => table[ch]) ? s.split('').map((ch) => table[ch]).join('') : null);

function convertMath(src) {
  let s = src;
  for (let i = 0; i < 6; i += 1) { // 巢狀大括號：由內往外多輪
    s = s
      .replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, a, b) => `${wrap(a)}/${wrap(b)}`)
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, (_, a) => `√(${a})`)
      .replace(/\\(?:overline|overrightarrow|vec|bar|widehat)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\(?:text|mathrm|mathbf|operatorname|textbf)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\left|\\right/g, '');
  }
  s = s.replace(/\\sqrt\s*(\w)/g, '√$1');
  s = s.replace(/\^\s*\{([^{}]*)\}/g, (m, a) => (mapAll(a, SUP) || `^(${a})`))
    .replace(/\^\s*(\\circ|[0-9+-])/g, (m, a) => (a === '\\circ' ? '°' : (SUP[a] || `^${a}`)));
  s = s.replace(/_\s*\{([^{}]*)\}/g, (m, a) => (mapAll(a, SUB) || `_${a}`)).replace(/_\s*([0-9])/g, (m, a) => SUB[a]);
  s = s.replace(/\\(sin|cos|tan|cot|sec|csc|log|ln|lim|max|min|gcd)\b/g, '$1');
  s = s.replace(/\\([A-Za-z]+)/g, (m, name) => (SYMBOLS[name] !== undefined ? SYMBOLS[name] : m));
  s = s.replace(/\\[,;: !]/g, ' ').replace(/\\\\/g, ' ');
  s = s.replace(/(?<!\\[A-Za-z]+)\{([^{}\\]*)\}/g, '$1').replace(/([∠△])\s+/g, '$1');
  return s.replace(/°{2,}/g, '°').replace(/\s{2,}/g, ' ').trim();
}

/* 只轉換 $...$、$$...$$、\(...\)、\[...\] 內的內容；其餘文字不動。 */
function stripLatex(text) {
  return String(text || '')
    .replace(/\$\$([\s\S]+?)\$\$/g, (m, a) => convertMath(a))
    .replace(/\$([^$\n]+?)\$/g, (m, a) => convertMath(a))
    .replace(/\\\(([\s\S]+?)\\\)/g, (m, a) => convertMath(a))
    .replace(/\\\[([\s\S]+?)\\\]/g, (m, a) => convertMath(a));
}

/* 轉換後仍殘留的 LaTeX 痕跡（人工處理用）。 */
function remaining(text) {
  const t = String(text || '');
  return [...t.matchAll(/\$|\\[A-Za-z]+/g)].map((m) => m[0]).filter((x, i, a) => a.indexOf(x) === i);
}

module.exports = { stripLatex, remaining, convertMath };
