/* 第三次月考改寫：desktop 盲解答案與草稿答案比對（2026-12-13）。
 *
 *   node scripts/maintenance/CompareM3Blind.js <草稿 tm_N.md> <盲解答案.txt>
 *
 * 盲解答案每行「題號 字母」，例如「3 B」「7 AC」。只輸出不一致的題號，不印題目與答案。
 */
"use strict";
const fs = require("fs");

const [draft, answers] = process.argv.slice(2);
if (!draft || !answers) {
  console.log("用法：node scripts/maintenance/CompareM3Blind.js <草稿.md> <盲解答案.txt>");
  process.exit(2);
}
const key = new Map();
let number = 0;
fs.readFileSync(draft, "utf8").split(/\r?\n/).forEach((line) => {
  const q = /^Q(\d+)\./.exec(line);
  if (q) number = Number(q[1]);
  const a = /^答案：\s*(.*)$/.exec(line);
  if (a && number) key.set(number, (a[1].match(/[A-E]/g) || []).join(""));
});
const mine = new Map();
fs.readFileSync(answers, "utf8").split(/\r?\n/).forEach((line) => {
  const m = /^\s*(\d+)\s+([A-E]+)\s*$/.exec(line);
  if (m) mine.set(Number(m[1]), m[2].split("").sort().join(""));
});
const diff = [...key.keys()].filter((n) => mine.get(n) !== key.get(n));
console.log(`題數 ${key.size}　盲解不一致：${diff.length}${diff.length ? "　題號 " + diff.join("、") : ""}`);
process.exit(key.size && !diff.length ? 0 : 1);
