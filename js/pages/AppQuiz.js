/* js/app-quiz.js — bootstraps 測驗中心 inside the shared AppShell.

   Sprint 6.8 EO-S6.8-001 (Task 001/002, AI Learning Flow): reads
   optional ?mode=practice&materialId=... query params so a real link
   from Summary Detail's "開始 AI 練習" lands directly on Practice Mode
   for that material, instead of always defaulting to Exam Mode. With
   no query params (every existing entry point, e.g. Sidebar/Bottom Nav),
   behavior is unchanged — Exam Mode tab active, as before. */
window.AHS = window.AHS || {};
(function () {
  "use strict";

  function init() {
    var app = document.getElementById("app");
    if (!app) { return; }

    /* Sprint v1.4 Module C: (re-)import any real Teaching Material
       Repository questions into QuestionRuntime before Quiz Center reads
       it — QuestionRuntime is memory-only (Sprint 4 design), so this
       must run on quiz.html itself, not just materials.html. No-ops
       when the Repository is empty. See
       js/runtime/TeachingMaterialLoader.js. */
    if (AHS.TeachingMaterialLoader && typeof AHS.TeachingMaterialLoader.initialize === "function") {
      AHS.TeachingMaterialLoader.initialize();
    }

    var shell = AHS.AppShell.create(AHS.AppConfig, {
      active: "quiz",
      onNavigate: function () { /* Mock navigation — prototype. */ }
    });

    if (!shell) { return; } /* Sprint AI-119: not logged in — AppShell already redirected to login.html */
    AHS.UI.mount(app, shell.root);

    /* Sprint AI-124 AI-124-02: the one shared AHS.PlatformContext.resolve()
       instead of this page's own separate URLSearchParams parsing —
       same real mode/materialId/examId either way (resolve() also
       derives materialId from examId when only the latter is present,
       so QuizCenter.js's own downstream practiceMaterialId derivation
       stays consistent no matter which one link actually carried). */
    var ctx = AHS.PlatformContext.resolve();
    var mode = ctx.mode || undefined;
    var materialId = ctx.materialId || undefined;
    var examId = ctx.examId || undefined;

    /* Platform Refactor Master (PAT 8/9/10), extended Sprint AI-113
       AI-808: same real Tutor Context 首頁/AI Tutor already share
       (Sprint AI-111), now also given this page's real materialId/examId
       when present. Renders nothing when there is no real data yet. */
    var tip = AHS.TutorContextTip && AHS.TutorContextTip.create({ page: "quiz", materialId: materialId, examId: examId });
    if (tip) { shell.main.appendChild(tip); }

    if (AHS.QuizLookupPractice) { shell.main.appendChild(AHS.QuizLookupPractice.create()); }

    shell.main.appendChild(AHS.QuizCenter.create(undefined, mode, materialId, examId));
  }

  function coreReady() {
    return !!(window.AHS && AHS.UI && typeof AHS.UI.el === "function" &&
              AHS.AppShell && typeof AHS.AppShell.create === "function");
  }

  /* EO-S7.0-HOTFIX-001 · Initialization Order gate: Browser -> window.AHS
     -> Core Runtime -> AppShell -> Page Runtime -> Component -> Render.
     Components are never created before AppShell's dependencies exist.
     On core-load failure (e.g. a 404'd script), show a diagnostic
     instead of a white page. */
  function guardedInit() {
    if (coreReady()) {
      /* queue 9.4 T5: the page's teaching-material content first (synchronous no-op while the full data file is on the page). */
      if (AHS.TeachingMaterialSource) { AHS.TeachingMaterialSource.ready(AHS.TeachingMaterialSource.union(AHS.TeachingMaterialSource.workspaceIds(), AHS.TeachingMaterialSource.wrongBookIds()), init); } else { init(); }
      return;
    }
    var app = document.getElementById("app");
    if (app) {
      app.textContent = "系統資源載入失敗（js/core/UI.js 或 AppShell 未載入）。請重新整理；若持續發生，請回報 PMO 檢查部署檔案。";
    }
    if (window.console && console.warn) {
      console.warn("AHS core not ready — component mount aborted (EO-S7.0-HOTFIX-001 gate).");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", guardedInit);
  } else {
    guardedInit();
  }

  /* AI Supabase Persistence Root Cause Fix (Root Cause B): re-run the same,
     unmodified guardedInit() whenever a background Repository pull just
     merged fresh rows into a Runtime's Memory Cache (js/repository/
     RepositorySync.js's own header explains why this is necessary — the
     first render almost always happens before a real network pull
     resolves). guardedInit()/init() is idempotent (AHS.UI.mount() clears
     and rebuilds #app every call), so simply calling it again is enough —
     no Runtime Public API change, no UI file needs a Promise. */
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("ahs:repository-pulled", guardedInit);
  }
})();
