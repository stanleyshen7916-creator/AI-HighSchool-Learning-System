/* scripts/maintenance/WrongBookNotesLocalWriter.js — 2026-12-03 AHS-QB0：知識弱點「重點整理」的預設寫手改為本機模型。

   取代 Gemini／agy／codex 寫手（已移除）。用法（由 ai-engine/council/tools/wrongbook-notes.ps1 呼叫）：
     node scripts/maintenance/WrongBookNotesLocalWriter.js --list <待補清單.json> --out <new-notes.json>
   逐題呼叫本機 Ollama（LOCAL_WRITER_MODEL_A，預設 qwen3:8b；網址 LOCAL_WRITER_URL，預設 http://127.0.0.1:11435），
   依 tools/wrongbook-notes-prompt.md 的格式寫筆記，合併成 { "<questionId>": {…} } 寫入 --out。
   本機模型不能上網，所以 references 一律 []；basis 一律改成【推論】，讓 wrongbook-notes.ps1 把筆記交給 Claude 複核
   （本機寫、Claude 把關）。單題失敗不中斷整批，印出 "SKIP <questionId> <原因>"。
   最後一行輸出 "DONE <寫入筆數>"。 */
"use strict";
const fs = require("fs");
const path = require("path");
const localWriter = require("../../ai-engine/council/services/localWriter.js");

const REPO = path.join(__dirname, "..", "..");
const PROMPT_FILE = path.join(REPO, "ai-engine", "council", "tools", "wrongbook-notes-prompt.md");
const EXAMPLE_FILE = path.join(REPO, "ai-engine", "council", "tools", "wrongbook-notes-example.json");
const DEFAULT_URL = "http://127.0.0.1:11435";
const ITEM_TIMEOUT_MS = 15 * 60 * 1000;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
}

function buildPrompt(rules, example, item) {
  return [
    "你是高中老師，依下列規則為一題學生答錯的題目寫「重點整理」筆記。",
    "只輸出一個合法 JSON 物件（那一題的筆記本身，不要外層的題目代號、不要 markdown、不要說明）。",
    "你不能上網與執行指令：references 一律寫 []；basis 一律以【推論】開頭並說明你如何驗算。",
    "", "=== 規則 ===", rules, "", "=== 格式範例（一筆完整筆記，內容只供參考格式）===", example,
    "", "=== 這一題 ===", JSON.stringify(item), "",
  ].join("\n");
}

function parseNote(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("沒有 JSON");
  return JSON.parse(text.slice(start, end + 1));
}

function normalize(note) {
  note.references = [];
  const basis = String(note.basis || "").replace(/^【確認】/, "");
  note.basis = /^【推論】/.test(basis) ? basis : "【推論】" + basis;
  return note;
}

async function writeNotes(items, options = {}) {
  const rules = options.rules || fs.readFileSync(PROMPT_FILE, "utf8");
  const example = options.example || fs.readFileSync(EXAMPLE_FILE, "utf8");
  const out = {};
  const skipped = [];
  for (const item of items) {
    const id = item.questionId || item.id;
    try {
      // eslint-disable-next-line no-await-in-loop
      const { text } = await localWriter.generate({
        prompt: buildPrompt(rules, example, item),
        model: options.model || localWriter.textModel("A"),
        url: options.url || process.env.LOCAL_WRITER_URL || DEFAULT_URL,
        numPredict: 6144, temperature: 0.2, timeoutMs: ITEM_TIMEOUT_MS, fetchImpl: options.fetchImpl,
      });
      out[id] = normalize(parseNote(text));
    } catch (error) {
      skipped.push({ id, reason: error.message });
    }
  }
  return { notes: out, skipped };
}

async function main(argv) {
  const get = (flag) => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : null; };
  const list = get("--list");
  const outFile = get("--out");
  if (!list || !outFile) { console.error("usage: --list <pending.json> --out <new-notes.json>"); return 2; }
  const data = readJson(list);
  const { notes, skipped } = await writeNotes(Array.isArray(data) ? data : data.items || []);
  fs.writeFileSync(outFile, JSON.stringify(notes), "utf8");
  skipped.forEach((s) => console.log("SKIP " + s.id + " " + s.reason));
  console.log("DONE " + Object.keys(notes).length);
  return 0;
}

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (error) => { console.error(error.message); process.exit(1); });
}

module.exports = { writeNotes, buildPrompt, parseNote, normalize };
