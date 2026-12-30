/* components/AppShell.js — shared application frame used by every page:
   top bar (logo + search + notifications + student), left sidebar (desktop),
   a main content slot, and the bottom navigation (mobile). PascalCase
   component under window.AHS. Depends on AHS.Icons + AHS.AppConfig.nav. */
window.AHS = window.AHS || {};
AHS.AppShell = (function () {
  "use strict";
  var el = (window.AHS && AHS.UI) ? AHS.UI.el : undefined; /* EO-S7.0-HOTFIX-001: never throw at load time */

  /* Pages that actually exist as standalone files. Nav items pointing here
     render as real links; the rest stay mock (single-page prototype). */
  var ROUTES = {
    home: "index.html",
    materials: "materials.html",
    quiz: "quiz.html",
    monthexam: "monthexam.html",
    examarchive: "exam-archive.html",
    ivycloze: "ivy-cloze.html",
    wrongbook: "wrongbook.html",
    summary: "summary.html",
    review: "review.html",
    learning: "learning.html",
    tutor: "tutor.html",
    dashboard: "dashboard.html",
    upload: "upload.html"
  };

  /* 2026-11-28：GitHub Pages（https）上的 upload.html 連不到這台電腦的教材上傳引擎
     ——Chrome 的「本機網路存取」會擋公開網站呼叫 localhost，頁面只會顯示「無法連線」。
     線上版的「教材上傳」直接開引擎自己提供的那一頁（同網域，不受限制；需在該頁重新登入）。 */
  if (window.location && window.location.protocol === "https:") {
    ROUTES.upload = "http://localhost:3000/upload.html";
  }

  /* ---- Notification menu (HOME-F009) ------------------------------------
     Extends the existing bell icon-button (already in topbar) with a
     real dropdown driven by AHS.AppConfig.notifications. Empty state reuses
     the project's existing shared empty-state style (.today-card__empty)
     — no new Empty UI is designed. */
  function notificationItem(n, onToggleRead) {
    var item = el("li", {
      class: "notif-menu__item" + (n.unread ? " is-unread" : ""),
      role: "menuitem"
    }, [
      el("p", { class: "notif-menu__title", text: n.title }),
      el("p", { class: "notif-menu__message", text: n.message }),
      el("span", { class: "notif-menu__time", text: n.time })
    ]);
    item.addEventListener("click", function () { onToggleRead(n.id, item); });
    return item;
  }

  function notificationPanel(notifications, onToggleRead) {
    var body = notifications.length
      ? el("ul", { class: "notif-menu__list" },
          notifications.map(function (n) { return notificationItem(n, onToggleRead); }))
      : el("p", { class: "today-card__empty", text: "尚無通知" });

    return el("div", { class: "notif-menu", role: "menu", "aria-label": "通知", hidden: "hidden" }, [
      el("div", { class: "notif-menu__head" }, [el("strong", { text: "通知" })]),
      body
    ]);
  }

  /* Sprint AI-119 (Platform Core Baseline) §1/§2: logout now clears only
     the active Workspace pointer (AHS.WorkspaceRuntime.logout()) and
     returns to login.html — NOT AHS.PersistenceAdapter.clear(). Each
     Workspace's Learning State is already isolated by its own storage
     namespace (§11), so wiping every Workspace's data on logout would
     destroy other Workspaces' real progress for no reason; this is a
     deliberate behavior change from Sprint AI-113 AI-805's original
     "logout = full sessionStorage wipe" (documented in the Sprint AI-119
     EO Report). Falls back to the pre-Sprint-AI-119 behavior only if
     AHS.WorkspaceRuntime somehow isn't loaded on a given page. */
  function doLogout() {
    if (AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.logout === "function") {
      AHS.WorkspaceRuntime.logout();
      window.location.assign("login.html");
      return;
    }
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.clear === "function") {
      AHS.PersistenceAdapter.clear();
    }
    window.location.assign("index.html");
  }

  /* ---- Current Workspace indicator + quick-switch (Sprint AI-119 §7) ---
     §7 "登入完成後，右上角固定顯示 Student／School／Semester...點擊：快速
     切換。不得重新登入。" Quick-switch here means picking a DIFFERENT
     single already-authorized Semester for the same Student/School —
     multi-select ("複選") itself only happens once, explicitly, in the
     Login flow's own Step 3; this topbar control is a fast one-tap
     switch between already-authorized semesters, not a second place to
     build a multi-select set. Switching calls
     AHS.WorkspaceRuntime.setCurrent (no Login flow, no re-auth) then
     reloads the current page so it re-hydrates every Runtime under the
     newly-active storage namespace. */
  function workspaceSwitchPanel(currentWs, onPick) {
    var options = (AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.semestersFor === "function")
      ? AHS.WorkspaceRuntime.semestersFor(currentWs.studentId) : [];
    var list = el("ul", { class: "workspace-menu__list" });
    options.forEach(function (sem) {
      var isActive = currentWs.semesterIds.indexOf(sem.id) !== -1;
      var btn = el("button", {
        type: "button",
        class: "workspace-menu__item" + (isActive ? " is-active" : ""),
        role: "menuitem",
        text: sem.name
      });
      btn.addEventListener("click", function () { onPick(sem.id); });
      list.appendChild(el("li", {}, [btn]));
    });
    return el("div", { class: "workspace-menu", role: "menu", "aria-label": "切換學期", hidden: "hidden" }, [
      el("div", { class: "workspace-menu__head" }, [el("strong", { text: "切換學期" })]),
      list
    ]);
  }

  /* ---- Profile menu (HOME-F010) ------------------------------------------
     Extends the existing .topbar__user block with a dropdown. Guest
     fallback when AHS.AppConfig.user is missing — never throws. */
  function profilePanel(onAction) {
    var actions = [
      { id: "profile", label: "Profile" },
      { id: "settings", label: "Settings" },
      { id: "logout", label: "Logout" }
    ];
    var list = el("ul", { class: "profile-menu__list" });
    actions.forEach(function (a) {
      var btn = el("button", {
        type: "button", class: "profile-menu__item", role: "menuitem", text: a.label
      });
      btn.addEventListener("click", function () { onAction(a.id); });
      list.appendChild(el("li", {}, [btn]));
    });
    return el("div", { class: "profile-menu", role: "menu", "aria-label": "使用者選單", hidden: "hidden" }, [list]);
  }

  /* 2026-12-09 月考範圍選單：只放在內容會跟著挑選的頁面 */
  var SCOPE_PAGES = ["home", "materials", "quiz", "wrongbook", "monthexam", "summary", "review", "learning"];

  function examScopeSelect(active) {
    var ep = AHS.ExamPeriod;
    if (!ep || SCOPE_PAGES.indexOf(active) === -1) { return null; }
    var options = ep.workspaceOptions();
    if (options.length < 2) { return null; }
    var current = ep.scope();
    var sel = el("select", { class: "topbar__scope-select", "aria-label": "複習的月考範圍" },
      [{ id: "all", label: "全部月考" }].concat(options).map(function (o) {
        return el("option", { value: o.id, text: o.label });
      }));
    sel.value = current;
    sel.addEventListener("change", function () {
      ep.setScope(sel.value);
      window.location.reload();
    });
    return el("label", { class: "topbar__scope" + (current === "all" ? "" : " is-active") }, [sel]);
  }

  function topbar(model, onGlobalSearch, openSettings, active) {
    var searchInput = el("input", {
      class: "topbar__search-input",
      type: "search",
      placeholder: "搜尋教材、課程、題目…",
      "aria-label": "搜尋"
    });
    if (typeof onGlobalSearch === "function") {
      searchInput.addEventListener("input", function () {
        onGlobalSearch(searchInput.value);
      });
    }
    var search = el("div", { class: "topbar__search" }, [
      el("span", { class: "topbar__search-icon", html: AHS.Icons.search() }),
      searchInput,
      el("kbd", { class: "topbar__search-kbd", text: "⌘K" })
    ]);

    var notifications = (model && model.notifications) || [];
    var user = (model && model.user) || null; // Guest fallback below.

    /* HOTFIX-008: AHS.SettingsRuntime (persisted, real) is the actual
       Single Source for the display name/grade a user sets via the
       Settings panel's Profile section — AHS.AppConfig.user/student are
       only the first-run mock defaults. Reading AppConfig directly here
       (as before) meant a saved name only ever showed on the page it was
       saved on (SettingsPanel.js patches the live DOM node at save time)
       and reverted to "同學"/"高中生" on every other page and on reload,
       since this function always rebuilt from AppConfig. */
    var profile = (AHS.SettingsRuntime && typeof AHS.SettingsRuntime.get === "function")
      ? AHS.SettingsRuntime.get().profile : null;

    /* AI-130 hotfix (real PO report): the Workspace chip's displayed name
       used to read wsLabel.studentName (AHS.WorkspaceData's static demo
       seed, e.g. "Student A") while the user menu next to it read
       AHS.SettingsRuntime's own real, user-editable profile.name (e.g.
       "愛因斯坦" once the user renames themselves in Settings) — same
       logged-in person, two different names shown side by side in the
       same topbar. profile.name IS already seeded from wsLabel.studentName
       on first run (see SettingsRuntime.js's defaultProfileName()), so
       before any customization the two already agree; this only matters
       once the user actually renames themselves, at which point the
       user's own chosen name should win everywhere, not just in the user
       menu. wsLabel.studentId/schoolName/semesterNames (the real
       Workspace-scoping identity) are completely untouched — only the
       display label changes. */
    var userName = (profile && profile.name) || (user && user.name) || "Guest";

    /* profileUnconfirmed — real PO report (screen recording + DevTools
       Network): right after a real rename, the first page load of a
       fresh browser session showed the OLD seed default name for about
       a second before the real name (already saved to student_profiles)
       came back from the background pull and replaced it — a real,
       if brief and self-correcting, wrong-name flash. AHS.SettingsRuntime.
       isProfileUnconfirmed() is true only in that exact narrow window
       (a real pull is genuinely in flight AND the name about to be shown
       is still the unconfirmed seed default, never for an already-known
       real name) — nameMeta() below renders a lightweight loading
       placeholder instead of momentarily showing a name that might not
       be this student's real one. Every other page load (Supabase not
       configured, no identity yet, or a real name already cached from
       an earlier pull/save this session — the overwhelmingly common
       case) is completely unaffected. */
    var profileUnconfirmed = !!(AHS.SettingsRuntime && typeof AHS.SettingsRuntime.isProfileUnconfirmed === "function" &&
      AHS.SettingsRuntime.isProfileUnconfirmed());

    function nameMeta(nameText, subText) {
      if (!profileUnconfirmed) {
        return [el("strong", { text: nameText }), el("small", { text: subText })];
      }
      return [
        el("strong", { class: "topbar__skeleton topbar__skeleton--name", "aria-hidden": "true" }),
        el("small", { class: "topbar__skeleton topbar__skeleton--sub", "aria-hidden": "true" })
      ];
    }

    var badge = el("span", { class: "topbar__badge" });
    function unreadCount() {
      var n = 0;
      notifications.forEach(function (item) { if (item.unread) { n += 1; } });
      return n;
    }
    function syncBadge() {
      var count = unreadCount();
      if (count > 0) {
        badge.textContent = String(count);
        badge.removeAttribute("hidden");
      } else {
        badge.setAttribute("hidden", "hidden");
      }
    }
    syncBadge();

    function closeMenus() {
      notifPanel.setAttribute("hidden", "hidden");
      profMenu.setAttribute("hidden", "hidden");
      if (wsPanel) { wsPanel.setAttribute("hidden", "hidden"); }
    }

    /* Sprint AI-119 §7: Current Workspace chip + quick-switch panel.
       Built before notifPanel/profMenu only so `closeMenus` above (which
       captures it by closure) already has a real value by the time any
       click handler actually runs — declaration order doesn't matter for
       `var` + closures, but this keeps the read path obvious. */
    var wsLabel = (AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.label === "function")
      ? AHS.WorkspaceRuntime.label() : null;
    var wsPanel = null;
    var wsChip = null;
    if (wsLabel) {
      wsPanel = workspaceSwitchPanel(wsLabel, function (semesterId) {
        AHS.WorkspaceRuntime.setCurrent({
          studentId: wsLabel.studentId, schoolId: wsLabel.schoolId, semesterIds: [semesterId]
        });
        window.location.reload();
      });
      wsChip = el("button", {
        type: "button", class: "topbar__workspace-chip", "aria-haspopup": "true",
        "aria-label": "目前 Workspace：" + userName + "・" + wsLabel.schoolName + "・" + wsLabel.semesterNames.join("、")
      }, [
        el("span", { class: "topbar__workspace-chip-icon", html: AHS.Icons.book ? AHS.Icons.book() : "" }),
        el("span", { class: "topbar__workspace-chip-text" },
          nameMeta(userName, wsLabel.schoolName + "・" + wsLabel.semesterNames.join("、")))
      ]);
      wsChip.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = wsPanel.hasAttribute("hidden");
        closeMenus();
        if (willOpen) { wsPanel.removeAttribute("hidden"); }
      });
    }

    var notifPanel = notificationPanel(notifications, function (id, itemEl) {
      var target = notifications.filter(function (n) { return n.id === id; })[0];
      if (target && target.unread) {
        target.unread = false;
        itemEl.classList.remove("is-unread");
        syncBadge();
      }
    });

    var bellBtn = el("button", {
      type: "button", class: "topbar__icon-btn",
      "aria-label": "通知", "aria-haspopup": "true", html: AHS.Icons.bell()
    }, [badge]);
    bellBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = notifPanel.hasAttribute("hidden");
      closeMenus();
      if (willOpen) { notifPanel.removeAttribute("hidden"); }
    });

    var profMenu = profilePanel(function (actionId) {
      /* Sprint AI-113 AI-805: Profile/Settings both open the real
         Settings panel (Profile section is its first section); Logout
         performs the real logout above. Previously (Sprint AI-107
         RC-01) these were Mock/no-op — this is the fix, not a redesign
         of the menu itself. */
      closeMenus();
      if (actionId === "logout") { doLogout(); return; }
      if (typeof openSettings === "function") { openSettings(); }
    });

    var userGrade = (profile && profile.grade) || (model && model.student && model.student.grade) || "";
    var userBtn = el("div", {
      class: "topbar__user", role: "button", tabindex: "0", "aria-haspopup": "true",
      "aria-label": userName
    }, [
      el("span", {
        class: "topbar__avatar qiaoqiao-bust qiaoqiao-bust--sm",
        html: AHS.Qiaoqiao.bust("gentle")
      }),
      el("span", { class: "topbar__user-meta" }, nameMeta(userName, userGrade))
    ]);
    function toggleProfileMenu() {
      var willOpen = profMenu.hasAttribute("hidden");
      closeMenus();
      if (willOpen) { profMenu.removeAttribute("hidden"); }
    }
    userBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleProfileMenu();
    });
    userBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleProfileMenu();
      }
    });

    document.addEventListener("click", closeMenus);

    return el("header", { class: "topbar" }, [
      el("a", { class: "topbar__brand", href: "index.html" }, [
        el("span", { class: "topbar__logo", html: AHS.Icons.book() }),
        el("span", { class: "topbar__brand-text" }, [
          el("strong", { text: "AI 高中學習系統" }),
          el("small", { text: "AI High School Learning System" })
        ])
      ]),
      search,
      el("div", { class: "topbar__tools" }, [
        wsChip ? el("div", { class: "topbar__menu-slot" }, [wsChip, wsPanel]) : null,
        examScopeSelect(active),
        el("div", { class: "topbar__menu-slot" }, [bellBtn, notifPanel]),
        el("div", { class: "topbar__menu-slot" }, [userBtn, profMenu])
      ].filter(Boolean))
    ]);
  }

  /* 2026-09-29: nav.adminItems (教材上傳) are appended only for the ADMIN
     role — the same role field MaterialCenter's review queue uses. */
  function currentIsAdmin() {
    var ws = AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.getCurrent === "function"
      ? AHS.WorkspaceRuntime.getCurrent() : null;
    var student = ws && typeof AHS.WorkspaceRuntime.findStudent === "function"
      ? AHS.WorkspaceRuntime.findStudent(ws.studentId) : null;
    return !!(student && student.role === "ADMIN");
  }

  function sidebar(nav, active, onNavigate, openSettings) {
    var list = el("ul", { class: "sidebar__list" });
    var items = nav.items.concat(currentIsAdmin() ? (nav.adminItems || []) : []);
    items.forEach(function (item) {
      var isActive = item.id === active;
      var route = ROUTES[item.id];
      var inner = [
        el("span", { class: "sidebar__icon", html: AHS.Icons[item.icon]() }),
        el("span", { class: "sidebar__label", text: item.label })
      ];
      var node;
      if (route && !isActive) {
        node = el("a", {
          class: "sidebar__item", href: route, "data-id": item.id
        }, inner);
      } else {
        node = el("button", {
          type: "button",
          class: "sidebar__item" + (isActive ? " is-active" : ""),
          "data-id": item.id,
          "aria-current": isActive ? "page" : null
        }, inner);
        node.addEventListener("click", function () { onNavigate(item); });
      }
      list.appendChild(el("li", {}, [node]));
    });

    /* Sprint AI-113 AI-804/AI-805: both real now (previously no click
       handler at all — a true Stub, not just Mock-labeled). */
    var settingsBtn = el("button", { type: "button", class: "sidebar__item" }, [
      el("span", { class: "sidebar__icon", html: AHS.Icons.settings() }),
      el("span", { class: "sidebar__label", text: "設定" })
    ]);
    settingsBtn.addEventListener("click", function () {
      if (typeof openSettings === "function") { openSettings(); }
    });
    var logoutBtn = el("button", { type: "button", class: "sidebar__item" }, [
      el("span", { class: "sidebar__icon", html: AHS.Icons.logout() }),
      el("span", { class: "sidebar__label", text: "登出" })
    ]);
    logoutBtn.addEventListener("click", doLogout);

    return el("aside", { class: "sidebar", "aria-label": "主要導覽" }, [
      list,
      el("div", { class: "sidebar__foot" }, [
        settingsBtn,
        logoutBtn
      ])
    ]);
  }

  function bottomNav(nav, active, onNavigate) {
    var inner = el("div", { class: "bottom-nav__inner" });
    nav.bottomItems.forEach(function (item) {
      var isActive = item.id === active;
      var route = ROUTES[item.id];
      var content = [
        el("span", { class: "bottom-nav__icon", html: AHS.Icons[item.icon]() }),
        el("span", { class: "bottom-nav__label", text: item.label })
      ];
      var node;
      if (route && !isActive) {
        node = el("a", {
          class: "bottom-nav__item", href: route, "data-id": item.id
        }, content);
      } else {
        node = el("button", {
          type: "button",
          class: "bottom-nav__item" + (isActive ? " is-active" : ""),
          "data-id": item.id,
          "aria-current": isActive ? "page" : null
        }, content);
        node.addEventListener("click", function () { onNavigate(item); });
      }
      inner.appendChild(node);
    });
    var activeNode = inner.querySelector(".is-active");
    if (activeNode && typeof activeNode.scrollIntoView === "function") {
      /* 項目超過螢幕寬度時，把目前所在頁的那格捲到可見（等掛上 DOM 後再捲） */
      setTimeout(function () { activeNode.scrollIntoView({ block: "nearest", inline: "center" }); }, 0);
    }
    return el("nav", {
      class: "bottom-nav", role: "navigation", "aria-label": "底部導覽"
    }, [inner]);
  }

  /* create(model, options)
     options.active — active nav id (defaults to model.nav.active).
     options.onNavigate(item) — mock navigation callback (optional).
     options.onGlobalSearch(keyword) — Sprint 6.6 Runtime QA Round 3
       (WO-011): fires on every keystroke in the topbar search input.
       Optional; every page that doesn't pass it keeps the exact same
       (previously non-functional) input, unaffected by this change.
     Returns { root, main } — caller mounts page content into `main`. */
  function create(model, options) {
    options = options || {};

    /* Sprint AI-119 §1/§2: single Login gate. Every page already calls
       AHS.AppShell.create() as its first shell-mounting step, so this is
       the one place a redirect-if-not-logged-in check needs to live,
       not one gate copy-pasted into 9 separate page bootstrap files.
       Returns null so each page's own init() can bail out before
       building any page-specific content against a Workspace that
       doesn't exist yet (see js/pages/App*.js's guardedInit()).
       login.html itself never calls AppShell.create (it has no shared
       shell) — this can never loop back into itself. */
    if (AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.isLoggedIn === "function" &&
        !AHS.WorkspaceRuntime.isLoggedIn()) {
      window.location.assign("login.html");
      return null;
    }

    var onNavigate = options.onNavigate || function () {};
    var active = options.active || model.nav.active;
    var nav = model.nav;

    var main = el("main", { class: "shell__main", id: "shell-main" });

    /* Sprint AI-113 AI-804: one real Settings panel per page, same
       instance the Sidebar's 設定 button and the Profile menu's
       Settings/Profile items both open — single source, not two
       separately-built panels. Degrades to a no-op opener if
       AHS.SettingsRuntime/AHS.SettingsPanel aren't loaded on a given
       page (defensive, same "never throw at load time" discipline as
       the rest of this file). */
    var settingsPanel = (AHS.SettingsPanel && typeof AHS.SettingsPanel.create === "function" &&
      AHS.SettingsRuntime) ? AHS.SettingsPanel.create() : null;
    var openSettings = settingsPanel ? settingsPanel.open : function () {};

    var root = el("div", { class: "shell" }, [
      topbar(model, options.onGlobalSearch, openSettings, active),
      el("div", { class: "shell__body" }, [
        sidebar(nav, active, onNavigate, openSettings),
        main
      ]),
      bottomNav(nav, active, onNavigate),
      settingsPanel ? settingsPanel.root : null
    ].filter(Boolean));

    /* 2026-12-30 互動式巧巧老師：登入後每頁自動出現 */
    if (AHS.QiaoqiaoCompanion) { AHS.QiaoqiaoCompanion.start(active); }

    return { root: root, main: main };
  }

  return { create: create };
})();
