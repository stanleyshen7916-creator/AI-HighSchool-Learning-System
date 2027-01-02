'use strict';
/* services/transcriptClean.js — 2027-01-02：整理本機視覺模型的頁面轉錄（localWriter.transcribe）。
   視覺模型常用半形標點、把公式寫成 LaTeX；平台無法顯示 LaTeX，ocrHelp.js 也要靠句末標點斷句。
   只換標點寬度與公式寫法，不增刪文字。模型沒寫出來的標點不會補（由轉錄 Prompt 要求保留）。 */
const { stripLatex } = require('./latexClean');

const CJK = '\\u3400-\\u9fff\\uf900-\\ufaff\\u3001-\\u3011\\uff01-\\uff1f「」『』';
const WIDE = { ',': '，', ';': '；', ':': '：', '?': '？', '!': '！' };
const AFTER_CJK = new RegExp(`(?<=[${CJK}])[ \\t]*([,;:?!])[ \\t]*`, 'g');
const BEFORE_CJK = new RegExp(`([,;:?!])[ \\t]*(?=[${CJK}])`, 'g');
// 句點：中文後面一律是句號；英數或括號後面只有緊接中文時才是（「DM.我們」），
// 排除編號（「1.氣體」、行首「A.選項」）與小寫縮寫（「adj.有利的」）。英文句子與小數不動。
const DOT_AFTER_CJK = new RegExp(`(?<=[${CJK}])\\.(?![.\\w])`, 'g');
const DOT_BEFORE_CJK = new RegExp(`(?<=[A-Z₀-₉°)）])(?<!(?:^|[\\s(（])[A-Za-z])\\.(?=[${CJK}])`, 'gm');

function widenPunctuation(text) {
  return String(text || '')
    .replace(AFTER_CJK, (m, p) => WIDE[p])
    .replace(BEFORE_CJK, (m, p) => WIDE[p])
    .replace(DOT_AFTER_CJK, '。')
    .replace(DOT_BEFORE_CJK, '。');
}

function cleanTranscript(text) {
  return widenPunctuation(stripLatex(text));
}

module.exports = { cleanTranscript, widenPunctuation };
