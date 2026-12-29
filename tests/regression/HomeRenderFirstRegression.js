/* tests/regression/HomeRenderFirstRegression.js — 2026-12-29 首頁先顯示。
   首頁不等教材內容檔：內容還沒下載到也要畫出畫面，下載完再匯入題庫。
   Run: node tests/regression/HomeRenderFirstRegression.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const REPO = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name); }
}

const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => errors.push(String(e.message || e)));
const dom = new JSDOM(fs.readFileSync(path.join(REPO, "index.html"), "utf8"),
  { url: "https://ahs.test/index.html", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole });
const window = dom.window;
window.sessionStorage.setItem("ahs:workspace", JSON.stringify({ studentId: "student_a", schoolId: "cjsh", semesterIds: ["g2s1"] }));
/* jsdom "outside-only" 不會執行動態 <script>，等於內容檔一直還沒下載到。 */
for (const s of window.document.querySelectorAll("script[src]")) {
  const p = path.join(REPO, s.getAttribute("src"));
  if (fs.existsSync(p)) { window.eval(fs.readFileSync(p, "utf8")); }
}
window.document.dispatchEvent(new window.Event("DOMContentLoaded", { bubbles: true }));

const doc = window.document;
const pending = [...doc.querySelectorAll('script[src*="materials-content/"]')];
check("內容檔有在背景要求下載", pending.length > 0);
check("內容還沒到，首頁已經畫出來", !!doc.querySelector(".home"));
check("教材資料夾已列出教材", doc.querySelectorAll(".workspace-folder__link").length > 0);

const hasExam = () => window.AHS.MaterialRuntime.list().filter((m) => window.AHS.QuestionRuntime.hasExam("teaching_material_" + m.id)).length;
const before = hasExam();
pending.forEach((s) => {
  window.eval(fs.readFileSync(path.join(REPO, s.getAttribute("src")), "utf8"));
  s.onload();
});

setTimeout(() => {
  check("內容到齊後匯入題庫", hasExam() > before);
  check("Console errors = 0", errors.length === 0);
  console.log("\nHomeRenderFirst: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 50);
