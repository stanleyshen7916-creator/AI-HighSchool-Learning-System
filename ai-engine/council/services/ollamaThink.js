'use strict';
/* services/ollamaThink.js — 2027-01-02：各模型的「思考」參數（Ollama 請求的 think 欄位）。
   qwen3 系列（含 qwen3.5 視覺模型）預設會先思考，把 num_predict 用完而回空內容，一律關閉；
   gpt-oss 不能關，用 low。其他模型不支援思考，不送這個欄位。 */
function thinkOption(model) {
  if (/qwen3/i.test(model)) return { think: false };
  if (/gpt-oss/i.test(model)) return { think: 'low' };
  return {};
}

module.exports = { thinkOption };
