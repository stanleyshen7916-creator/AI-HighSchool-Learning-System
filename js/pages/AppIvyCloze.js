/* js/pages/AppIvyCloze.js — bootstraps 常春藤克漏字 inside the shared AppShell
   (2026-12-09). Same initialization gate as the other pages. */
window.AHS = window.AHS || {};
(function () {
  "use strict";

  function init() {
    var app = document.getElementById("app");
    if (!app) { return; }
    var shell = AHS.AppShell.create(AHS.AppConfig, { active: "ivycloze", onNavigate: function () {} });
    if (!shell) { return; } /* not logged in — AppShell already redirected to login.html */
    AHS.UI.mount(app, shell.root);
    shell.main.appendChild(AHS.WordQuest.create()); /* 單字闖關（2026-12-22） */
    shell.main.appendChild(AHS.IvyCloze.create());
  }

  function coreReady() {
    return !!(window.AHS && AHS.UI && typeof AHS.UI.el === "function" &&
              AHS.AppShell && typeof AHS.AppShell.create === "function" && AHS.IvyCloze && AHS.WordQuest);
  }

  function guardedInit() {
    if (coreReady()) { init(); return; }
    var app = document.getElementById("app");
    if (app) { app.textContent = "系統資源載入失敗，請重新整理。"; }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", guardedInit);
  } else {
    guardedInit();
  }
})();
