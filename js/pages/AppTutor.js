/* js/app-tutor.js — bootstraps AI Tutor inside the shared AppShell.

   Sprint AI-111 AI-612: AHS.AiTutor.create() previously always ran on
   the raw AHS.AppConfig.aiTutorPage Mock config with no real message
   appended anywhere. This now appends ONE real, Runtime-derived message
   (今日弱點/建議教材/建議重新測驗/推薦錯題/建議複習章節, via the shared
   AHS.TutorMessage.build() — the same real derivation 首頁's
   AiTutorHomeCard uses) to the END of the existing chat thread, reusing
   AiTutor.js's own unmodified bubble() rendering — no new UI, no new
   entry point ("不得重新設計 UI"/"不得新增功能入口"). The rest of the
   page (canned welcome messages, suggestion tiles, history, resources)
   is untouched; when there is genuinely no real learning data yet,
   nothing is appended and the page renders exactly as before. */
window.AHS = window.AHS || {};
(function () {
  "use strict";

  /* Sprint AI-113 AI-808: optional real ?materialId=/?examId= — no
     existing page links here with these params yet (disclosed, not
     hidden — same "build the real capability, UI consumer follows
     later" precedent as Sprint AI-103's ImportRuntime.js), but any
     future "問 AI 巧巧老師" link from a specific material/quiz can reach
     tutor.html?materialId=... and immediately get a context-specific
     message via the same shared AHS.TutorMessage.build() every other
     page already uses — never a second definition. */
  function buildRealTutorMessage() {
    if (!AHS.StatisticsRuntime || typeof AHS.StatisticsRuntime.learningContext !== "function" ||
        !AHS.TutorMessage || typeof AHS.TutorMessage.build !== "function") { return null; }
    /* Sprint AI-124 AI-124-02/07: the one shared AHS.PlatformContext.
       resolve() instead of this page's own separate URLSearchParams
       parsing — this is also the real fix that finally lets a materialId
       actually reach tutor.html (see the AI-124-07 note further down):
       previously nothing ever linked here with these params (this
       file's own prior header literally said so), now
       AHS.WorkspaceFolder.js/summary.html's own AI Tutor entry points
       carry materialId= through, and this same resolve() picks it up. */
    var ctx = AHS.PlatformContext.resolve();
    var pageContext = {
      page: "tutor",
      materialId: ctx.materialId || undefined,
      examId: ctx.examId || undefined
    };
    var built = AHS.TutorMessage.build(AHS.StatisticsRuntime.learningContext(), pageContext);
    return built ? { role: "assistant", time: "剛剛", text: built.message } : null;
  }

  /* Sprint AI-154（使用者回報：從知識弱點點擊「問 AI 巧巧老師」後，內容
     沒有學習助教的資訊連貫）: the real ?questionId= this page already
     resolves for AiTutor.js's own "針對這一題" rail card (tutorPageContext
     below) and for sendMessage() grounding, now ALSO seeds the first
     message the student sees in the chat thread itself — so the
     continuity doesn't depend on the student noticing a side-panel card
     first. Returns null (nothing appended) whenever there is no real
     question to reference. */
  function buildQuestionContextMessage() {
    if (!AHS.TutorEngine || typeof AHS.TutorEngine.greetForQuestion !== "function" || !AHS.PlatformContext) { return null; }
    var questionId = AHS.PlatformContext.resolve().questionId;
    if (!questionId) { return null; }
    var greeting = AHS.TutorEngine.greetForQuestion({ questionId: questionId });
    return greeting ? { role: "assistant", time: "剛剛", text: greeting.message, actions: greeting.actions } : null;
  }

  function buildModel() {
    var base = AHS.AppConfig.aiTutorPage;
    if (!base) { return undefined; }
    /* 問題的開場訊息比通用的 learningContext() 建議更直接相關（學生是帶著
       一題具體問題過來的），所以放在最後——後面的訊息是學生不用捲動就能
       看到的那一則。兩者互不取代，純粹疊加在既有歡迎詞之後。 */
    var extraMessages = [buildRealTutorMessage(), buildQuestionContextMessage()].filter(Boolean);
    if (!extraMessages.length) { return base; }
    var model = {};
    Object.keys(base).forEach(function (k) { model[k] = base[k]; });
    model.messages = (base.messages || []).concat(extraMessages);
    return model;
  }

  /* 只取一次；雲端資料回來重畫本頁時要用同一個問題，所以留在這裡。 */
  var carriedAsk = null;

  function init() {
    var app = document.getElementById("app");
    if (!app) { return; }

    /* Bootstrap Repository content on a cold tutor.html-first visit too,
       same as index.html/quiz.html — so a real learningContext() can
       exist even without visiting materials.html first this session. */
    if (AHS.TeachingMaterialLoader && typeof AHS.TeachingMaterialLoader.load === "function") {
      AHS.TeachingMaterialLoader.load();
    }

    var shell = AHS.AppShell.create(AHS.AppConfig, {
      active: "tutor",
      onNavigate: function () { /* Mock navigation — prototype. */ }
    });
    if (!shell) { return; } /* Sprint AI-119: not logged in — AppShell already redirected to login.html */
    AHS.UI.mount(app, shell.root);
    /* Phase 1 Rule-Based Tutor Engine: the same real ?questionId= this
       page already reads via AHS.PlatformContext.resolve() (see
       buildRealTutorMessage() above), passed through so AiTutor.js's
       sendMessage() can ground a real answer via AHS.TutorEngine when
       the student arrived here from a specific real question. */
    if (carriedAsk === null) { carriedAsk = AHS.QiaoqiaoCompanion ? AHS.QiaoqiaoCompanion.takeAsk() : ""; }
    var tutorPageContext = {
      ask: carriedAsk,
      questionId: AHS.PlatformContext ? AHS.PlatformContext.resolve().questionId : null };
    shell.main.appendChild(AHS.AiTutor.create(buildModel(), tutorPageContext));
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
  /* 2026-09-30 學習助教: a re-render would wipe an ongoing conversation or
     quiz, so it only happens until the student first interacts with the
     page (the pull usually resolves within the first second anyway). */
  var interacted = false;
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    ["click", "keydown"].forEach(function (type) {
      document.addEventListener(type, function () { interacted = true; }, true);
    });
  }
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("ahs:repository-pulled", function () {
      if (!interacted) { guardedInit(); }
    });
  }
})();
