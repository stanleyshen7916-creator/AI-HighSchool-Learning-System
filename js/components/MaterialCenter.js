/* components/MaterialCenter.js — 教材中心 (Material Center) page.
   Subject filter panel + toolbar (categories / grade / sort / format /
   grid-list toggle) + material card grid + upload dropzone + recent files.
   Beta: all material data (list / upload / delete / favorite / search /
   filter / sort / recent) is driven by AHS.MaterialRuntime (in-memory,
   starts empty). AHS.AppConfig.materials is used ONLY as Developer Seed Data
   for static config/labels (e.g. filter option lists), never as the
   material list. PascalCase component under window.AHS.
   File-type colors for recent files. */
window.AHS = window.AHS || {};
AHS.MaterialCenter = (function () {
  "use strict";
  var el = (window.AHS && AHS.UI) ? AHS.UI.el : undefined; /* EO-S7.0-HOTFIX-001: never throw at load time */

  var FILE_TONE = {
    PDF: "#ef4444", PPT: "#f59e0b", DOCX: "#3b82f6",
    XLSX: "#22b573", MP4: "#7c5cff"
  };

  /* ---- Header ---------------------------------------------------------- */
  function header(data, searchBar) {
    /* M001: Title/Subtitle delegated to AHS.MaterialHeader.
       M002/M013: Search Bar instance is created by the integrator
       (create() below) so its callback + clear() are wired into the
       unified filter pipeline. Same combined layout — no visual change. */
    return el("div", { class: "mat-header" }, [
      AHS.MaterialHeader.create(data),
      searchBar
    ]);
  }

  /* ---- Subject filter panel ------------------------------------------- */
  /* initialSubject (HOTFIX-009-1): the sidebar's own "is-active" state
     must reflect whichever subject the page actually opened with (e.g.
     arriving from a Home card click), not always hardcode "全部科目" as
     active while a specific subject's items are already the ones shown. */
  function subjectPanel(data, onPick, initialSubject) {
    var buttons = [];
    function makeBtn(id, label, count, isAll) {
      var subj = isAll ? null : AHS.Subjects[id];
      var isActive = initialSubject ? id === initialSubject : isAll;
      var row = el("button", {
        type: "button",
        class: "subj-filter__item" + (isActive ? " is-active" : ""),
        "data-id": id
      }, [
        subj
          ? el("span", { class: "subj-filter__dot", "aria-hidden": "true",
              style: "background-color:" + subj.hex })
          : el("span", { class: "subj-filter__dot subj-filter__dot--all",
              "aria-hidden": "true" }),
        el("span", { class: "subj-filter__name", text: label }),
        count != null
          ? el("span", { class: "subj-filter__count", text: String(count) })
          : null
      ]);
      row.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.remove("is-active"); });
        row.classList.add("is-active");
        onPick(id);
      });
      buttons.push(row);
      return row;
    }

    var list = el("div", { class: "subj-filter__list" }, [
      makeBtn("all", "全部科目", null, true)
    ]);
    data.subjectCounts.forEach(function (s) {
      list.appendChild(makeBtn(s.subject, AHS.Subjects[s.subject].name, s.count, false));
    });

    return el("aside", { class: "subj-filter card", "aria-label": "科目篩選" }, [
      el("h2", { class: "subj-filter__title", text: "科目" }),
      list
    ]);
  }

  /* ---- Toolbar --------------------------------------------------------- */
  function toolbar(data, onView, onGrade, onFormat) {
    function select(label, options, onChange) {
      var sel = el("select", { class: "mat-select__control", "aria-label": label },
        options.map(function (o) { return el("option", { text: o }); }));
      if (typeof onChange === "function") {
        sel.addEventListener("change", function () { onChange(sel.value); });
      }
      return el("label", { class: "mat-select" }, [
        el("span", { class: "mat-select__label", text: label }),
        sel
      ]);
    }

    var gridBtn = el("button", {
      type: "button", class: "mat-toolbar__view is-active",
      "aria-label": "格狀檢視", "aria-pressed": "true", html: AHS.Icons.dashboard()
    });
    var listBtn = el("button", {
      type: "button", class: "mat-toolbar__view",
      "aria-label": "列表檢視", "aria-pressed": "false", html: AHS.Icons.summary()
    });
    gridBtn.addEventListener("click", function () {
      gridBtn.classList.add("is-active"); gridBtn.setAttribute("aria-pressed", "true");
      listBtn.classList.remove("is-active"); listBtn.setAttribute("aria-pressed", "false");
      onView("grid");
    });
    listBtn.addEventListener("click", function () {
      listBtn.classList.add("is-active"); listBtn.setAttribute("aria-pressed", "true");
      gridBtn.classList.remove("is-active"); gridBtn.setAttribute("aria-pressed", "false");
      onView("list");
    });

    return el("div", { class: "mat-toolbar" }, [
      el("div", { class: "mat-toolbar__selects" }, [
        select("年級", ["全部年級"].concat(data.grades), onGrade),
        select("排序", data.sorts),
        select("格式", data.formats, onFormat),
        el("div", { class: "mat-toolbar__views" }, [gridBtn, listBtn])
      ])
    ]);
  }

  /* ---- Material grid (M005/M006 delegated to AHS.MaterialGrid / AHS.MaterialCard) */

  /* ---- Chapter filter panel (MAT-F003) --------------------------------- */
  /* Chapters shown depend on the currently selected subject; "全部章節"
     resets to showing every chapter under that subject scope. */
  /* Returns [{ chapter, subject }], deduped by the raw chapter text
     (first matching item's subject wins — matches this function's
     pre-existing dedup behavior, only the return shape changed). */
  function chaptersForSubject(data, subjectId) {
    var chapters = [];
    var seen = {};
    data.items.forEach(function (item) {
      var inScope = subjectId === "all" || item.subject === subjectId;
      if (inScope && !seen[item.chapter]) {
        seen[item.chapter] = true;
        chapters.push({ chapter: item.chapter, subject: item.subject });
      }
    });
    return chapters;
  }

  /* HOTFIX-009-4: raw chapter text is often a full descriptive sentence
     (e.g. "第二冊 第4章 4-1~4-3（三角函數的性質：正弦定理、餘弦定理、
     三角形面積公式）") — unreadable as a sidebar filter label, and with
     "全部科目" selected, multiple subjects' chapters were listed with no
     indication which subject each belonged to. shortenChapterLabel()
     only extracts real substrings already present in the chapter text
     (head before the first parenthesis + the first "："/"、"-delimited
     phrase inside it) — never invents wording — and callers keep the
     full raw text as a title tooltip so nothing is actually lost. */
  function shortenChapterLabel(raw) {
    var text = String(raw || "");
    var match = text.match(/^([^（(]*)[（(]([^）)]*)\)?）?/);
    if (!match) { return cap(text, 18); }
    var head = cap(match[1].trim(), 16);
    var keyword = match[2].split(/[：:、]/)[0].trim();
    return keyword ? head + "・" + cap(keyword, 12) : head;
  }
  function cap(s, max) { return s.length > max ? s.slice(0, max) + "…" : s; }

  function chapterPanel(data, subjectId, onPick) {
    var buttons = [];
    function makeBtn(id, label, isAll, fullText) {
      var btn = el("button", {
        type: "button",
        class: "chapter-filter__item" + (isAll ? " is-active" : ""),
        "data-chapter-id": id
      }, [el("span", { text: label })]);
      if (fullText && fullText !== label) { btn.setAttribute("title", fullText); }
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        onPick(id);
      });
      buttons.push(btn);
      return btn;
    }

    var list = el("div", { class: "chapter-filter__list" }, [makeBtn("all", "全部章節", true)]);
    chaptersForSubject(data, subjectId).forEach(function (c) {
      /* Subject prefix only makes sense in the mixed "全部科目" view —
         once a single subject is already selected, every chapter shown
         already belongs to it, so the prefix would be redundant. */
      var short = shortenChapterLabel(c.chapter);
      var label = subjectId === "all" && AHS.Subjects[c.subject]
        ? AHS.Subjects[c.subject].name + "｜" + short
        : short;
      list.appendChild(makeBtn(c.chapter, label, false, c.chapter));
    });

    return el("div", { class: "chapter-filter", "aria-label": "章節篩選" }, [
      el("h3", { class: "chapter-filter__title", text: "章節" }),
      list
    ]);
  }

  /* ---- Upload panel + recent files ------------------------------------
     Runtime Migration: real <input type="file"> + File Picker; picked
     files are handed to onFilesPicked (which writes to runtime). No
     server, memory only. */
  function uploadPanel(status, onFilesPicked) {
    var fileInput = el("input", {
      type: "file",
      class: "upload__input",
      multiple: "multiple",
      "aria-hidden": "true",
      tabindex: "-1"
    });
    fileInput.style.display = "none";
    fileInput.addEventListener("change", function () {
      if (typeof onFilesPicked === "function") { onFilesPicked(fileInput.files); }
      /* Reset so picking the same file again re-triggers change. */
      fileInput.value = "";
    });

    function openPicker() { fileInput.click(); }

    var pick = el("button", { type: "button", class: "upload__pick", text: "選擇檔案" });
    pick.addEventListener("click", openPicker);

    var drop = el("div", { class: "upload__drop" }, [
      el("span", { class: "upload__drop-icon", html: AHS.Icons.download() }),
      el("p", { class: "upload__drop-text", text: "拖曳檔案到此處，或點擊上傳" }),
      el("p", { class: "upload__drop-hint", text: "支援 PDF、PPT、DOCX、MP4 等格式" }),
      pick,
      fileInput
    ]);

    /* Drag & drop also feeds the same runtime path. */
    drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("is-dragover"); });
    drop.addEventListener("dragleave", function () { drop.classList.remove("is-dragover"); });
    drop.addEventListener("drop", function (e) {
      e.preventDefault();
      drop.classList.remove("is-dragover");
      if (e.dataTransfer && typeof onFilesPicked === "function") {
        onFilesPicked(e.dataTransfer.files);
      }
    });

    var root = el("section", { class: "card upload", "aria-label": "上傳教材" }, [
      el("h2", { class: "card__title", text: "上傳教材" }),
      drop
    ]);

    /* The Upload Panel is now the single upload entry (BUG-011); the
       panel's own "選擇檔案" button drives openPicker internally. */
    return { root: root };
  }

  /* recentFilesFromRuntime — mirrors uploaded materials (newest first),
     replacing the old AHS.AppConfig.recentFiles seed list. onOpen(id) opens
     the material (Bug 002). */
  function recentFilesFromRuntime(status, onOpen) {
    var recent = AHS.MaterialRuntime.recentByCreatedOrder();
    var body;
    if (recent.length === 0) {
      body = el("p", { class: "today-card__empty", text: "尚無檔案" });
    } else {
      body = el("div", { class: "recent-files__list" }, recent.map(function (m) {
        var tone = FILE_TONE[m.fileType] || "#6b7280";
        var row = el("button", { type: "button", class: "recent-file" }, [
          el("span", {
            class: "recent-file__badge",
            style: "color:" + tone + ";background-color:" + tone + "1a",
            text: m.fileType
          }),
          el("span", { class: "recent-file__meta" }, [
            el("span", { class: "recent-file__name", text: m.fileName || m.title }),
            el("span", { class: "recent-file__sub", text: m.fileType + (m.fileSize ? " · " + m.fileSize : "") + " · " + m.date })
          ]),
          el("span", { class: "recent-file__dl", html: AHS.Icons.download() })
        ]);
        row.addEventListener("click", function () {
          if (typeof onOpen === "function") { onOpen(m.id); }
        });
        return row;
      }));
    }

    return el("section", { class: "card recent-files", "aria-label": "最近檔案" }, [
      el("div", { class: "card__head" }, [
        el("h2", { class: "card__title", text: "最近檔案" })
      ]),
      body
    ]);
  }

  function fileExt(name) {
    var m = /\.([a-zA-Z0-9]+)$/.exec(name || "");
    return m ? m[1].toUpperCase() : "FILE";
  }

  function formatSize(bytes) {
    if (typeof bytes !== "number" || isNaN(bytes) || bytes <= 0) { return ""; }
    if (bytes < 1024) { return bytes + " B"; }
    if (bytes < 1024 * 1024) { return Math.round(bytes / 1024) + " KB"; }
    return (Math.round(bytes / (1024 * 1024) * 10) / 10) + " MB";
  }

  /* create() — Runtime Migration: Material Center now reads/writes
     AHS.MaterialRuntime (starts empty), NOT AHS.AppConfig.materials. Mock is
     kept only as Developer Seed Data for other modules. `data` below is
     used ONLY for static config still sourced from seed (title/subtitle,
     subjectCounts labels, grades, sorts) — never for the item list. */
  /* opts.initialSubject (HOTFIX-009-1): pre-select a subject on open —
     e.g. arriving here via a Home material card so the page lands on
     that subject instead of forcing a manual reselect. Only honored
     when it's a real, known subject key; anything else falls back to
     "all", same as before this option existed. */
  function create(opts) {
    opts = opts || {};
    var initialSubject = (opts.initialSubject && AHS.Subjects[opts.initialSubject]) ? opts.initialSubject : "all";
    var seed = AHS.AppConfig.materials; /* 正式 UI config：標籤/選項，零模擬資料。 */
    /* EO-S7.0-003: per-subject counts are REAL — derived live from
       MaterialRuntime, never faked (the old Mock 128/156… numbers are
       gone). */
    if (AHS.MaterialRuntime && typeof AHS.MaterialRuntime.list === "function") {
      var realCounts = {};
      (AHS.ExamPeriod ? AHS.ExamPeriod.inScope(AHS.MaterialRuntime.list(), AHS.ExamPeriod.ofRuntimeMaterial) : AHS.MaterialRuntime.list()).forEach(function (m) {
        realCounts[m.subject] = (realCounts[m.subject] || 0) + 1;
      });
      seed = Object.assign({}, seed, {
        subjectCounts: seed.subjectCounts.map(function (c) {
          return { subject: c.subject, count: realCounts[c.subject] || 0 };
        })
      });
    }
    var status = el("p", {
      class: "mat-status", "aria-live": "polite", hidden: "hidden"
    });

    /* isAdmin() — Sprint AI-132（使用者需求 A）：審核佇列只給管理者看得
       到、用得到，判斷方式沿用 login.html「選擇學生」畫面已經在用的同一
       個真實角色欄位（AHS.WorkspaceData.students[].role），不新增第二套
       權限概念。目前登入的 Workspace 沒有對應 role 時，安全預設為
       非管理者（false）。 */
    function isAdmin() {
      var current = AHS.WorkspaceRuntime && AHS.WorkspaceRuntime.getCurrent();
      if (!current) { return false; }
      var student = AHS.WorkspaceRuntime.findStudent(current.studentId);
      return !!(student && student.role === "ADMIN");
    }

    function runtimeItems() { return AHS.MaterialRuntime.list(); }

    /* Recent Learning — Runtime-driven (created-order). Rendered into a
       slot so it can refresh / hide on every runtime change. */
    var recentLearningSlot = el("div", { class: "mat-recent-learning-slot" });

    /* Grid starts empty (runtime is empty on first open); renderGrid()
       rebuilds it as a grouped layout on every change. */
    var theGrid = AHS.MaterialGrid.create([], status, {});
    var emptyState = el("div", { class: "mat-grid__empty-slot", hidden: "hidden" });

    var currentSubject = initialSubject;
    var currentChapter = "all";
    var currentFilter = { subject: "all", grade: "all", status: "all", period: AHS.ExamPeriod ? AHS.ExamPeriod.scope() : "all" };
    var currentSort = "newest";
    var currentSearch = "";
    var currentCategory = "all";
    var currentFolder = "all"; /* "all" | null (未分類) | folderId */
    var currentFavoriteOnly = false;
    var currentToolbarGrade = "all"; /* RC-003-001 toolbar 年級 */
    var currentFormat = "all";       /* RC-003-001 toolbar 格式 */
    var searchLoadingTimer = null;

    /* computeVisibleItems() — returns the filtered list (NOT sorted here;
       RC-006 sorts per-group inside the grid). Applies: left-sidebar
       subject/chapter, Filter Panel (subject/grade/status), top category
       tab (RC-002), folder filter (BUG-010-006), favorite-only, and
       keyword search (which also matches a material's folder name). */
    function computeVisibleItems() {
      var keyword = currentSearch.trim().toLowerCase();

      return runtimeItems().filter(function (item) {
        var subjMatch = currentSubject === "all" || item.subject === currentSubject;
        var chapMatch = currentChapter === "all" || item.chapter === currentChapter;
        var filterSubjMatch = currentFilter.subject === "all" || item.subject === currentFilter.subject;
        var filterGradeMatch = currentFilter.grade === "all" || item.grade === currentFilter.grade;
        var filterStatusMatch = currentFilter.status === "all" ||
          AHS.MaterialFilter.statusOf(item.progress) === currentFilter.status;
        /* 2026-11-01 月考範圍（第一次／第二次月考） */
        var periodOf = AHS.ExamPeriod && currentFilter.period && currentFilter.period !== "all"
          ? AHS.ExamPeriod.ofRuntimeMaterial(item) : null;
        var filterPeriodMatch = !currentFilter.period || currentFilter.period === "all" ||
          (!!periodOf && periodOf.id === currentFilter.period);
        /* RC-002: top category tab controls which Group(s) show. */
        var categoryMatch = currentCategory === "all" || item.category === currentCategory;
        /* BUG-010-006: folder filter. "all" = 不限；null = 未分類。 */
        var folderMatch = currentFolder === "all" || (item.folderId || null) === currentFolder;
        /* RC-003-001: toolbar 年級 / 格式.
           Sprint 6.6 Runtime QA Round 3 (WO-012, Issue #023): "其他"
           genuinely filters now — matches any fileType NOT in the named
           list below, instead of being a decorative option with no
           real effect on the list. */
        var toolbarGradeMatch = currentToolbarGrade === "all" || currentToolbarGrade === "全部年級" ||
          item.grade === currentToolbarGrade;
        var KNOWN_FORMATS = ["PDF", "PPT", "PPTX", "DOC", "DOCX", "XLS", "XLSX", "TXT", "MP4", "MP3", "JPG", "JPEG", "PNG", "GIF", "WEBP"];
        var fmt = String(currentFormat || "").toLowerCase();
        var itemFmt = String(item.fileType || "").toUpperCase();
        var formatMatch = currentFormat === "all" || currentFormat === "全部格式" || !fmt ||
          (currentFormat === "其他" ? KNOWN_FORMATS.indexOf(itemFmt) === -1 : itemFmt.toLowerCase() === fmt);
        var favMatch = !currentFavoriteOnly || item.favorite === true;
        var folderName = "";
        if (item.folderId) {
          var fd = AHS.MaterialRuntime.getFolderById(item.folderId);
          folderName = fd ? fd.name : "";
        }
        var searchMatch = !keyword ||
          String(item.title).toLowerCase().indexOf(keyword) !== -1 ||
          String(item.chapter).toLowerCase().indexOf(keyword) !== -1 ||
          String(item.fileName || "").toLowerCase().indexOf(keyword) !== -1 ||
          String(item.content || "").toLowerCase().indexOf(keyword) !== -1 ||
          String(item.id || "").toLowerCase().indexOf(keyword) !== -1 ||
          String(folderName).toLowerCase().indexOf(keyword) !== -1;
        return subjMatch && chapMatch && filterSubjMatch && filterGradeMatch &&
          filterStatusMatch && filterPeriodMatch && categoryMatch && folderMatch && toolbarGradeMatch &&
          formatMatch && favMatch && searchMatch;
      });
    }

    /* Per-group sort function passed to the grid (RC-006). */
    function sortWithin(list) {
      return AHS.MaterialSort.apply(list, currentSort);
    }

    function resetAllFilters() {
      currentSubject = "all";
      currentChapter = "all";
      currentFilter = { subject: "all", grade: "all", status: "all", period: "all" };
      currentSearch = "";
      currentCategory = "all";
      currentFolder = "all";
      currentFavoriteOnly = false;
      currentToolbarGrade = "all";
      currentFormat = "all";
      var subjButtons = subjPanelEl.querySelectorAll(".subj-filter__item");
      Array.prototype.forEach.call(subjButtons, function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-id") === "all");
      });
      var filterSelects = filterUI.panel.querySelectorAll(".mat-filter__control");
      Array.prototype.forEach.call(filterSelects, function (s) { s.value = "all"; });
      searchBar.clear();
      tabsEl.resetToAll();
      renderChapterPanel();
      renderAll();
    }

    function emptyVariant() {
      if (currentFavoriteOnly) { return "favorite"; }
      if (currentSearch.trim()) { return "search"; }
      return "filter";
    }

    function renderGrid() {
      var list = computeVisibleItems();
      var newGrid = AHS.MaterialGrid.create(list, status, {
        onPreview: previewMaterial,
        onLearn: startLearningSession,
        onDownload: downloadMaterial,
        onDelete: confirmDeleteMaterial,
        canDelete: canDeleteMaterial,
        onToggleFavorite: onToggleFavorite
      }, sortWithin);
      newGrid.setAttribute("data-view", theGrid.getAttribute("data-view") || "grid");
      theGrid.parentNode.replaceChild(newGrid, theGrid);
      theGrid = newGrid;

      if (list.length === 0) {
        emptyState.innerHTML = "";
        var variant = AHS.MaterialRuntime.isEmpty() ? "empty" : emptyVariant();
        emptyState.appendChild(AHS.MaterialEmptyState.create(variant, resetAllFilters));
        emptyState.removeAttribute("hidden");
      } else {
        emptyState.innerHTML = "";
        emptyState.setAttribute("hidden", "hidden");
      }
    }

    /* Recent Learning: hide entirely if runtime empty (no fake data). */
    function renderRecentLearning() {
      recentLearningSlot.innerHTML = "";
      var recent = AHS.MaterialRuntime.recentByCreatedOrder();
      if (recent.length === 0) { return; }
      recentLearningSlot.appendChild(
        AHS.MaterialRecentLearning.createFromRuntime(recent, startLearningSession)
      );
    }

    /* Recent Files: mirror runtime uploads (newest first). */
    var recentFilesSlot = el("div", { class: "mat-recent-files-slot" });
    function renderRecentFiles() {
      recentFilesSlot.innerHTML = "";
      recentFilesSlot.appendChild(recentFilesFromRuntime(status, previewMaterial));
    }

    /* Folder list slot (BUG-010): left sidebar folder container list. */
    var folderSlot = el("div", { class: "mat-folder-slot" });
    function renderFolders() {
      folderSlot.innerHTML = "";
      folderSlot.appendChild(AHS.MaterialFolder.renderList(
        AHS.MaterialRuntime.listFolders(),
        {
          activeId: currentFolder,
          countOf: function (fid) { return AHS.MaterialRuntime.folderMaterialCount(fid); },
          onPick: function (id) {
            currentFolder = id;
            renderFolders();
            renderGrid();
          },
          onDelete: function (id) { confirmDeleteFolder(id); }
        }
      ));
    }

    /* Full refresh after any runtime mutation. */
    function renderAll() {
      renderGrid();
      renderRecentLearning();
      renderRecentFiles();
      renderFolders();
    }

    function renderGridWithLoading() {
      if (searchLoadingTimer) { clearTimeout(searchLoadingTimer); }
      var skeleton = AHS.MaterialLoadingState.skeletonGrid(computeVisibleItems().length || 3);
      skeleton.setAttribute("data-view", theGrid.getAttribute("data-view") || "grid");
      theGrid.parentNode.replaceChild(skeleton, theGrid);
      theGrid = skeleton;
      emptyState.setAttribute("hidden", "hidden");
      searchLoadingTimer = setTimeout(function () {
        searchLoadingTimer = null;
        renderGrid();
      }, 250);
    }

    /* ---- Upload Flow (with metadata dialog) ---------------------------
       Single file -> existing AHS.MaterialUploadDialog (unchanged).
       Multiple files -> AHS.BulkUploadDialog (WO-006): shared metadata
       step, 套用全部, then per-file override, then one 開始匯入 that
       creates every material and runs the Learning Pipeline for each. */
    function onFilesPicked(fileList) {
      if (!fileList || fileList.length === 0) { return; }
      var files = Array.prototype.slice.call(fileList);

      if (files.length > 1 && AHS.BulkUploadDialog) {
        var bulkDialog = AHS.BulkUploadDialog.open(files, function (items) {
          /* HF-8.2.003: every file is stored under its OWN key, and the
             per-file outcome is collected so the user is told exactly
             which images could not be kept for later sessions — batch
             upload never fails silently or partially in the dark. */
          var pending = items.length;
          var notStored = [];
          function report() {
            if (!notStored.length) { return; }
            var msg = "已新增 " + items.length + " 個教材；其中 " + notStored.length +
              " 個檔案超出瀏覽器暫存空間（" + notStored.join("、") +
              "），僅能於本次瀏覽階段預覽與下載。";
            status.textContent = msg;
            status.removeAttribute("hidden");
            /* runLearningPipeline() writes its own staged progress into
               this same shared status line on a 260ms timer chain (≤5
               stages), which finishes after the FileReader results do and
               would otherwise bury this warning. Re-assert it once the
               chain is certainly over. The authoritative, always-correct
               feedback remains at the point of action: download / preview
               report the precise per-file state on demand. */
            setTimeout(function () {
              status.textContent = msg;
              status.removeAttribute("hidden");
            }, 5 * 260 + 400);
          }
          items.forEach(function (item) {
            /* EO-S8.3.005: capture the file's readable text through the
               unified Text Pipeline BEFORE creating the record, so the
               downstream chain has real content. MaterialRuntime never
               parses — the pipeline does, and only for text-type files. */
            function createWithText(text) {
              var record = AHS.MaterialRuntime.add({
                title: item.title, subject: item.subject, grade: item.grade,
                category: item.category, folderId: item.folderId,
                fileName: item.file.name, fileType: fileExt(item.file.name),
                fileSize: formatSize(item.file.size), file: item.file,
                content: text || "",
                /* Sprint AI-132（使用者需求 A）：學生上傳面板送出的教材，
                   在管理者於審核佇列核准前，保持完全不可見（approved:
                   false — 見 MaterialRuntime.js 的 visibleMaterials()）。 */
                approved: false
              });
              rememberFileBytes(record.id, item.file, function (result) {
                if (!result || result.state !== "stored") {
                  notStored.push(item.file.name || record.title);
                }
                pending -= 1;
                if (pending === 0) { report(); }
              });
              runLearningPipeline(record.id);
            }
            if (AHS.MaterialTextPipeline) {
              AHS.MaterialTextPipeline.readFile(item.file, createWithText);
            } else {
              createWithText("");
            }
          });
          /* Immediate feedback; refined once every read settles. */
          status.textContent = "已新增 " + items.length + " 個教材";
          status.removeAttribute("hidden");
          renderAll();
        }, function () { /* cancelled — nothing to do */ }, AHS.MaterialRuntime.listFolders());
        document.body.appendChild(bulkDialog);
        return;
      }

      function next() {
        if (files.length === 0) { return; }
        var f = files.shift();
        var dialog = AHS.MaterialUploadDialog.open(f, function (meta) {
          /* EO-S8.3.005: capture readable text via the unified Text
             Pipeline before creating the record (text-type files only;
             MaterialRuntime never parses). */
          function createWithText(text) {
            var record = AHS.MaterialRuntime.add({
              title: meta.title,
              subject: meta.subject,
              grade: meta.grade,
              category: meta.category,
              folderId: meta.folderId || null,
              fileName: f.name,
              fileType: fileExt(f.name),
              fileSize: formatSize(f.size),
              file: f,
              content: text || "",
              /* Sprint AI-132（使用者需求 A）：同上，單筆上傳同樣預設未審核。 */
              approved: false
            });
            /* HF-8.2.003: bytes under this material's own unique key. */
            rememberFileBytes(record.id, f, function (result) {
              if (result && result.state !== "stored") {
                status.textContent = "已新增教材：" + meta.title +
                  "（檔案超出瀏覽器暫存空間，僅能於本次瀏覽階段預覽與下載）";
                status.removeAttribute("hidden");
              }
            });
            status.textContent = "已新增教材：" + meta.title;
            status.removeAttribute("hidden");
            renderAll();
            runLearningPipeline(record.id);
            next();
          }
          if (AHS.MaterialTextPipeline) {
            AHS.MaterialTextPipeline.readFile(f, createWithText);
          } else {
            createWithText("");
          }
        }, function () {
          /* cancelled — continue with remaining files if any */
          next();
        }, AHS.MaterialRuntime.listFolders());
        document.body.appendChild(dialog);
      }
      next();
    }

    /* ---- Learning Pipeline progress (EO-S6-006) -------------------------
       Runs the existing AHS.LearningPipeline.process() (untouched Public
       API, not re-implemented here) and narrates it stage-by-stage via
       AHS.LearningPipeline.getProgress(). process() itself is
       synchronous, so the staged reveal below is a paced UI narration of
       the REAL final outcome (which stage was actually reached, and
       whether it errored) — never a fabricated animation of stages that
       didn't happen. */
    function runLearningPipeline(materialId) {
      if (!AHS.LearningPipeline || typeof AHS.LearningPipeline.process !== "function") { return; }

      var STAGE_LABELS = {
        material: "解析教材", knowledge: "建立知識結構",
        summary: "生成摘要", questions: "生成練習題", done: "完成"
      };
      var STAGE_ORDER = ["material", "knowledge", "summary", "questions", "done"];

      AHS.LearningPipeline.process(materialId);
      var result = AHS.LearningPipeline.getProgress();
      var reachedIndex = STAGE_ORDER.indexOf(result.stage);

      var i = 0;
      function step() {
        var stage = STAGE_ORDER[i];
        var label = STAGE_LABELS[stage] || stage;
        if (i === reachedIndex && result.status === "error") {
          status.textContent = "學習內容建立失敗（" + label + "）：" + (result.errors[0] || "");
          status.removeAttribute("hidden");
          return;
        }
        if (stage === "done") {
          status.textContent = "學習內容已建立完成（知識結構／摘要／練習題）";
        } else {
          status.textContent = "處理中：" + label + " …";
        }
        status.removeAttribute("hidden");
        i += 1;
        if (i <= reachedIndex) { setTimeout(step, 260); }
      }
      step();
    }

    /* ---- Preview (RC-003-006) ----------------------------------------
       Opens the preview overlay (view only). Records lastOpenedAt via
       markPreviewed but NEVER changes progress / learning stats. */
    function previewMaterial(id) {
      var item = AHS.MaterialRuntime.getById(id);
      if (!item) {
        status.textContent = "教材不存在";
        status.removeAttribute("hidden");
        return;
      }
      AHS.MaterialRuntime.markPreviewed(id);
      var overlay = AHS.MaterialPreview.open(item, function (it) {
        doDownload(it);
      });
      document.body.appendChild(overlay);
    }

    /* ---- Learning Session (RC-003-005/006/008) -----------------------
       Starts/continues learning: advances progress and updates learning
       statistics + Recent Learning + Recent Files. Opens the material
       for viewing too (same overlay), but the key difference from
       preview is that progress/learning ARE updated here. */
    function startLearningSession(id) {
      var item = AHS.MaterialRuntime.getById(id);
      if (!item) {
        status.textContent = "教材不存在";
        status.removeAttribute("hidden");
        return;
      }
      AHS.MaterialRuntime.startLearning(id);
      status.textContent = "開始學習：" + item.title + "（進度 " + item.progress + "%）";
      status.removeAttribute("hidden");
      var overlay = AHS.MaterialPreview.open(item, function (it) { doDownload(it); });
      document.body.appendChild(overlay);
      renderAll();
    }

    /* ---- Download / Preview Flow · file bytes (HF-8.2.003) -------------
       Delegated to AHS.MaterialFileStore, which keeps each material's
       bytes under its OWN unique storage key.

       HF-8.2.003 root cause of "批次上傳圖片 → 預覽 → 下載失效":
       HF-8.2.001's store kept every file inside ONE key, so each save
       rewrote the whole collection — with a batch of images the second
       write already had to fit image 1 + image 2 into a single value and
       sessionStorage's ~5 MB quota rejected it, silently degrading every
       file after the first. Single upload passed, batch upload failed.
       One key per material removes the cross-file interference entirely:
       a per-file quota failure can no longer affect any other file, and
       two uploads can never overwrite each other.

       Legacy note: HF-8.2.001's single "materialFileStore" key is read
       as a fallback below, so a session started before this hotfix keeps
       working instead of losing its bytes. */
    var LEGACY_STORE_KEY = "materialFileStore";

    function legacyEntry(materialId) {
      var loaded = (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.load === "function")
        ? AHS.PersistenceAdapter.load(LEGACY_STORE_KEY) : null;
      if (loaded && loaded.files && loaded.files[materialId]) { return loaded.files[materialId]; }
      return null;
    }

    /* rememberFileBytes(materialId, file, done) — called right after a
       real upload; done(result) lets the batch path report honestly. */
    function rememberFileBytes(materialId, file, done) {
      if (!AHS.MaterialFileStore) { if (typeof done === "function") { done(null); } return; }
      AHS.MaterialFileStore.put(materialId, file, done);
    }

    function forgetFileBytes(materialId) {
      if (AHS.MaterialFileStore) { AHS.MaterialFileStore.remove(materialId); }
    }

    /* downloadSourceFor(item) — { blob?, dataUrl?, state } describing the
       best available real source for this material. */
    function downloadSourceFor(item) {
      if (item.file) { return { blob: item.file, state: "live" }; }
      var store = AHS.MaterialFileStore;
      if (store) {
        var blob = store.blobFor(item.id);
        if (blob) { return { blob: blob, dataUrl: store.dataUrlFor(item.id), state: "stored" }; }
        var st = store.state(item.id);
        if (st === "oversize") { return { state: "oversize" }; }
        /* Bytes exist but cannot be decoded (corrupt / hand-edited
           value): report it as unrecoverable rather than pretending the
           material simply never had a file. */
        if (st === "stored" || st === "failed") { return { state: "failed" }; }
      }
      /* Pre-HF-8.2.003 session (single-key store): still honoured so an
         in-flight session doesn't lose its bytes. The data URL itself is
         a valid href, and a Blob is not required for it to download. */
      var legacy = legacyEntry(item.id);
      if (legacy && legacy.oversize) { return { state: "oversize" }; }
      if (legacy && legacy.dataUrl) { return { dataUrl: legacy.dataUrl, state: "stored" }; }
      return { state: "none" };
    }

    /* HOTFIX-005 AI-502: when a material genuinely has no original file
       (state === "none" — every Repository-sourced material, since it
       was synthesized directly into MaterialRuntime, never uploaded as
       bytes; see js/runtime/TeachingMaterialLoader.js), a real .docx is
       generated on the spot from data this Runtime chain already has —
       never a fabricated file, never the old "沒有原始檔案" dead end.
       Reuses the exact same resolved content Material Detail's own
       sections already show (js/ui/MaterialDetailRepositorySource.js,
       HOTFIX-003/004; falls back to AHS.AITutorService's already-computed
       AI Summary/Question output for a regular material that has real AI
       content but never had an original file either — e.g. text pasted
       directly). A material with real uploaded bytes is completely
       unaffected — this path only runs when no bytes ever existed. */
    function materialExportBlocks(item) {
      var subj = AHS.Subjects[item.subject] || { name: item.subject || "未分類" };
      var blocks = [{ heading: item.title || "教材", kind: "title" }];
      blocks.push({
        heading: "教材資訊",
        lines: [
          "科目：" + subj.name,
          "年級：" + (item.grade || "—"),
          "章節：" + (item.chapter || "—"),
          "產生日期：" + new Date().toLocaleDateString("zh-TW")
        ]
      });

      var repo = (AHS.MaterialDetailRepositorySource && typeof AHS.MaterialDetailRepositorySource.resolve === "function")
        ? AHS.MaterialDetailRepositorySource.resolve(item.id) : null;

      var contentLines = [];
      if (typeof item.content === "string" && item.content.trim()) {
        contentLines = item.content.trim().split(/\r?\n/).filter(function (l) { return l.trim(); });
      } else if (repo && Array.isArray(repo.sections) && repo.sections.length) {
        contentLines = repo.sections;
      }
      blocks.push({ heading: "教材內容", lines: contentLines });

      var summaryData = repo && repo.summary && repo.summary.summary;
      if (!summaryData && AHS.AITutorService && typeof AHS.AITutorService.getLearningSummary === "function") {
        var existingSummary = AHS.AITutorService.getLearningSummary(item.id);
        if (existingSummary && existingSummary.summary) { summaryData = existingSummary.summary; }
      }
      var summaryLines = [];
      if (summaryData) {
        ["coreConcepts", "definitions", "importantPoints", "formulas", "keywords"].forEach(function (key) {
          (summaryData[key] || []).forEach(function (t) {
            var text = (t && typeof t === "object") ? t.text : t;
            if (text) { summaryLines.push(String(text)); }
          });
        });
      }
      blocks.push({ heading: "AI 重點整理", lines: summaryLines });

      var questions = repo && repo.quiz && Array.isArray(repo.quiz.questions) ? repo.quiz.questions : null;
      if (!questions && AHS.AITutorService && typeof AHS.AITutorService.getPracticeQuestions === "function") {
        questions = AHS.AITutorService.getPracticeQuestions(item.id);
      }
      var quizLines = [];
      (questions || []).forEach(function (q, i) {
        quizLines.push("第 " + (i + 1) + " 題：" + (q.question || ""));
        (q.options || []).forEach(function (opt, oi) {
          quizLines.push("　" + String.fromCharCode(65 + oi) + ". " + opt);
        });
        if (q.answer) { quizLines.push("正確答案：" + q.answer); }
      });
      blocks.push({ heading: "AI 練習題", lines: quizLines });

      return blocks;
    }

    /* Low-level download (explicit user action only). */
    /* Sprint 6.7 Hotfix-002 (PAT-003, Issue 001/002): root cause of
       "點擊下載無反應" — revokeObjectURL() was called synchronously
       immediately after a.click(). In many browsers the actual download
       read of the blob URL hasn't started yet at that point in the same
       call stack; revoking it that early can silently cancel the
       download before it begins. Deferring the revoke via setTimeout
       gives the browser time to actually start reading the blob first.
       This is the only change to the download mechanism itself — no
       Runtime, no new Storage, no Parser Interface change. */
    function doDownload(item) {
      /* HF-8.2.003: the live File when this session uploaded it,
         otherwise the material's OWN stored bytes rebuilt into a real
         Blob — one unique storage key per material, so a batch upload's
         files can neither overwrite nor starve one another. */
      var src = downloadSourceFor(item);
      if (!src.blob && !src.dataUrl) {
        /* HOTFIX-005 AI-502: state "none" means this material never had
           original bytes at all (real upload failures — "oversize" /
           "failed" — are a different, genuine problem and keep their own
           honest messages below, unchanged). Generate a real .docx from
           whatever this Runtime chain already has instead of a dead end. */
        if (src.state === "none" && AHS.DocumentExport && typeof AHS.DocumentExport.buildDocxBlob === "function") {
          var blocks = materialExportBlocks(item);
          var docxBlob = AHS.DocumentExport.buildDocxBlob(item.title || "教材", blocks);
          AHS.DocumentExport.downloadBlob(docxBlob, (item.title || "教材") + ".docx");
          status.textContent = "已下載教材（依現有 Repository／AI 資料產生 .docx）：" + (item.title || "教材");
          status.removeAttribute("hidden");
          return;
        }
        /* Never a silent fail — each cause gets its own precise message. */
        if (src.state === "oversize") {
          status.textContent = "此教材檔案過大，超出瀏覽器暫存空間，僅能於上傳的同一次瀏覽階段下載。";
        } else if (src.state === "failed") {
          status.textContent = "此教材的檔案內容已無法還原，請重新上傳後再下載。";
        } else {
          status.textContent = "此教材沒有可下載的原始檔案，此檔案來源不支援直接下載。";
        }
        status.removeAttribute("hidden");
        return;
      }

      var hasObjectUrl = (typeof window.URL !== "undefined" && !!window.URL.createObjectURL && !!src.blob);
      /* Blob URL is preferred; where createObjectURL is unavailable the
         stored data URL is used directly as the anchor href, so the
         download still works (both are same-origin and need no server —
         identical behaviour on GitHub Pages). */
      if (!hasObjectUrl && !src.dataUrl) {
        status.textContent = "此瀏覽器不支援直接下載檔案，請改用其他瀏覽器。";
        status.removeAttribute("hidden");
        return;
      }
      var url = hasObjectUrl ? window.URL.createObjectURL(src.blob) : src.dataUrl;
      var a = document.createElement("a");
      a.href = url;
      /* Issue 005: always the original fileName (set verbatim from the
         real File.name at upload time — see onFilesPicked below), so
         the browser saves it with its real name and extension, never
         "download.bin" / "unknown.file". Falls back to title only in
         the defensive case fileName itself is somehow missing. */
      a.download = item.fileName || item.title || "教材";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      /* Only an ObjectURL may be revoked — a data URL must not be, and
         the revoke stays deferred (Sprint 6.7 Hotfix-002 root cause:
         revoking synchronously after click() can cancel the download). */
      if (hasObjectUrl && window.URL.revokeObjectURL) {
        setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
      }
      status.textContent = "已下載教材：" + (item.fileName || item.title);
      status.removeAttribute("hidden");
    }

    function downloadMaterial(id) {
      var item = AHS.MaterialRuntime.getById(id);
      if (item) { doDownload(item); }
    }

    /* WO-008-004: custom confirm modal (replaces native window.confirm).
       "是否確定刪除此教材？" with【取消】【刪除】. Reuses .mat-dialog
       styles. Deletes only on explicit 刪除. */
    /* 2026-10-06：雲端教材（教材包 tm_N，所有學生共用）過去「刪除」只刪掉這個瀏覽器裡的
       副本，重新載入或登入又從平台資料出現。現在只有管理者能刪，經本機教材上傳引擎從平台
       資料永久移除（連同其補充題庫）並自動 PR 上架；誤刪只能重新上傳。 */
    function cloudMaterialId(item) {
      var key = item && item.originKey;
      return /^tm_\d+$/.test(String(key || "")) ? key : null;
    }
    function canDeleteMaterial(item) {
      return !cloudMaterialId(item) || isAdmin();
    }

    function confirmDeleteMaterial(id) {
      var item = AHS.MaterialRuntime.getById(id);
      var name = item ? (item.title || "此教材") : "此教材";
      var cloudId = cloudMaterialId(item);

      var overlay = el("div", {
        class: "mat-dialog__overlay", role: "dialog", "aria-modal": "true", "aria-label": "刪除教材"
      });
      function close() { if (overlay.parentNode) { overlay.parentNode.removeChild(overlay); } }

      var cancelBtn = el("button", { type: "button", class: "mat-dialog__btn mat-dialog__btn--ghost", text: "取消" });
      cancelBtn.addEventListener("click", close);

      var confirmBtn = el("button", { type: "button", class: "mat-dialog__btn mat-dialog__btn--danger", text: "刪除" });
      confirmBtn.addEventListener("click", function () {
        close();
        if (cloudId) { onDeleteCloudMaterial(id, cloudId); } else { onDeleteMaterial(id); }
      });

      overlay.addEventListener("click", function (e) { if (e.target === overlay) { close(); } });
      function onKey(e) {
        if (e.key === "Escape" || e.keyCode === 27) { close(); document.removeEventListener("keydown", onKey); }
      }
      document.addEventListener("keydown", onKey);

      overlay.appendChild(el("div", { class: "mat-dialog mat-dialog--confirm" }, [
        el("div", { class: "mat-dialog__head" }, [
          el("h2", { class: "mat-dialog__title", text: "刪除教材" })
        ]),
        el("div", { class: "mat-dialog__body" }, [
          el("p", { class: "mat-dialog__confirm-text", text: cloudId ? "是否確定從平台永久刪除此教材？" : "是否確定刪除此教材？" }),
          el("p", { class: "mat-dialog__confirm-sub", text: "《" + name + "》" }),
          cloudId ? el("p", { class: "mat-dialog__confirm-sub", text: "所有學生都將看不到這份教材（含其補充題庫），刪除後無法復原；誤刪只能重新上傳。需要本機的教材上傳引擎。" }) : null
        ]),
        el("div", { class: "mat-dialog__foot" }, [cancelBtn, confirmBtn])
      ]));
      document.body.appendChild(overlay);
    }

    function onDeleteCloudMaterial(id, cloudId) {
      status.removeAttribute("hidden");
      if (!AHS.CouncilEngineClient) { status.textContent = "此頁面沒有載入教材上傳引擎連線，無法刪除雲端教材。"; return; }
      status.textContent = "刪除中…（需要本機的教材上傳引擎）";
      AHS.CouncilEngineClient.deleteMaterial(cloudId).then(function (r) {
        if (r.error) { status.textContent = "刪除失敗：" + r.error.message; return; }
        /* 立即在這個瀏覽器隱藏，不必等 GitHub Pages 部署 */
        if (AHS.TeachingMaterialLoader && typeof AHS.TeachingMaterialLoader.markDeleted === "function") {
          (r.data.removed || [cloudId]).forEach(function (mid) { AHS.TeachingMaterialLoader.markDeleted(mid); });
        } else {
          AHS.MaterialRuntime.remove(id);
        }
        forgetFileBytes(id);
        status.textContent = "已從平台刪除 " + (r.data.removed || [cloudId]).join("、") +
          (r.data.gitJobId ? "，正在送上 GitHub（約 5 分鐘，請勿關閉推送視窗），部署後所有學生都看不到。" : "，但無法排入自動上架：" + (r.data.gitQueueError || "未知原因"));
        renderAll();
      });
    }

    /* Delete: MaterialRuntime.remove() -> renderAll (grid + empty state
       + recent all update; empty state auto-shows when none left). */
    function onDeleteMaterial(id) {
      if (AHS.MaterialRuntime.remove(id)) {
        /* HF-8.2.001 · HF-002: release the companion bytes too, so the
           store never accumulates entries for deleted materials. */
        forgetFileBytes(id);
        status.textContent = "已刪除教材";
        status.removeAttribute("hidden");
        renderAll();
      }
    }

    /* BUG-010-007: delete folder. Empty folder -> delete directly.
       Non-empty -> confirm; on 確定, folder is removed and its materials
       are detached (folderId = null → 未分類), never deleted. */
    function confirmDeleteFolder(id) {
      var folder = AHS.MaterialRuntime.getFolderById(id);
      if (!folder) { return; }
      var count = AHS.MaterialRuntime.folderMaterialCount(id);

      if (count === 0) {
        doDeleteFolder(id);
        return;
      }

      var overlay = el("div", {
        class: "mat-dialog__overlay", role: "dialog", "aria-modal": "true", "aria-label": "刪除資料夾"
      });
      function close() { if (overlay.parentNode) { overlay.parentNode.removeChild(overlay); } }

      var cancelBtn = el("button", { type: "button", class: "mat-dialog__btn mat-dialog__btn--ghost", text: "取消" });
      cancelBtn.addEventListener("click", close);
      var confirmBtn = el("button", { type: "button", class: "mat-dialog__btn mat-dialog__btn--danger", text: "確定" });
      confirmBtn.addEventListener("click", function () { close(); doDeleteFolder(id); });

      overlay.addEventListener("click", function (e) { if (e.target === overlay) { close(); } });
      function onKey(e) {
        if (e.key === "Escape" || e.keyCode === 27) { close(); document.removeEventListener("keydown", onKey); }
      }
      document.addEventListener("keydown", onKey);

      overlay.appendChild(el("div", { class: "mat-dialog mat-dialog--confirm" }, [
        el("div", { class: "mat-dialog__head" }, [
          el("h2", { class: "mat-dialog__title", text: "刪除資料夾" })
        ]),
        el("div", { class: "mat-dialog__body" }, [
          el("p", { class: "mat-dialog__confirm-text", text: "資料夾內仍有教材，是否刪除資料夾？" }),
          el("p", { class: "mat-dialog__confirm-sub", text: "教材將移至【未分類】，不會被刪除。" })
        ]),
        el("div", { class: "mat-dialog__foot" }, [cancelBtn, confirmBtn])
      ]));
      document.body.appendChild(overlay);
    }

    function doDeleteFolder(id) {
      if (AHS.MaterialRuntime.removeFolder(id)) {
        if (currentFolder === id) { currentFolder = "all"; }
        status.textContent = "已刪除資料夾（教材已移至未分類）";
        status.removeAttribute("hidden");
        renderAll();
      }
    }

    /* Favorite: MaterialRuntime.toggleFavorite() is the single source of
       truth; the card reflects the returned state. Grid is NOT fully
       re-rendered here (the card updates its own icon in place), except
       when the favorite-only view is active, where the set changes. */
    function onToggleFavorite(id) {
      var nowFav = AHS.MaterialRuntime.toggleFavorite(id);
      if (currentFavoriteOnly) { renderGrid(); }
      return nowFav;
    }

    var chapterSlot = el("div", { class: "chapter-filter-slot" });
    function renderChapterPanel() {
      chapterSlot.innerHTML = "";
      chapterSlot.appendChild(chapterPanel(
        { items: runtimeItems() }, currentSubject, function (chapterId) {
          currentChapter = chapterId;
          renderGrid();
        }
      ));
    }

    function onSubjectPick(id) {
      currentSubject = id;
      currentChapter = "all";
      renderChapterPanel();
      renderGrid();
    }

    function setView(mode) { theGrid.setAttribute("data-view", mode); }

    var subjPanelEl = subjectPanel(seed, onSubjectPick, currentSubject);
    renderChapterPanel();
    subjPanelEl.appendChild(chapterSlot);
    renderFolders();
    subjPanelEl.appendChild(folderSlot);

    var filterUI = AHS.MaterialFilter.create(seed, function (state) {
      currentFilter = state;
      renderGrid();
    });
    var sortEl = AHS.MaterialSort.create(function (sortId) {
      currentSort = sortId;
      renderGrid();
    });
    /* Filter button + Sort sit in the controls row; the Filter PANEL is a
       separate full-width in-flow block placed BELOW the row and ABOVE
       the grid, so opening it reserves layout space and pushes the grid
       down instead of overlaying cards (WO-008-001). */
    var filterSortRow = el("div", { class: "mat-filter-sort-row" }, [filterUI.button, sortEl]);

    var searchBar = AHS.MaterialSearchBar.create(function (keyword) {
      currentSearch = keyword;
      renderGridWithLoading();
    });
    var tabsEl = AHS.MaterialCategoryTabs.create(function (categoryId) {
      currentCategory = categoryId;
      renderGrid();
    });

    var main = el("div", { class: "mat-main" }, [
      subjPanelEl,
      el("div", { class: "mat-content" }, [
        toolbar(seed, setView, function (g) {
          currentToolbarGrade = g;
          renderGrid();
        }, function (fmt) {
          currentFormat = fmt;
          renderGrid();
        }),
        filterSortRow,
        filterUI.panel,
        theGrid,
        emptyState,
        status
      ])
    ]);

    var uploadUI = uploadPanel(status, onFilesPicked);

    var newFolderBtn = el("button", { type: "button", class: "mat-rail__btn mat-rail__btn--primary" }, [
      el("span", { html: AHS.Icons.plus() }),
      el("span", { text: "新增資料夾" })
    ]);
    newFolderBtn.addEventListener("click", function () {
      var dialog = AHS.MaterialFolder.openDialog(function (meta) {
        var folder = AHS.MaterialRuntime.addFolder(meta);
        status.textContent = "已新增資料夾：" + folder.name;
        status.removeAttribute("hidden");
        renderFolders();
      });
      document.body.appendChild(dialog);
    });

    var rail = el("div", { class: "mat-rail" }, [
      el("div", { class: "mat-rail__actions" }, [
        newFolderBtn
      ]),
      uploadUI.root,
      recentFilesSlot
    ]);

    /* ---- Initial paint ---------------------------------------------------
       HF-8.2.001 · HF-001 root cause: `theGrid` is created empty at the
       top of create() (AHS.MaterialGrid.create([], …)) and this initial
       paint previously rendered ONLY the two recent slots — renderGrid()
       and renderFolders() were never called. The grid therefore stayed
       empty until the first user event (subject tab, filter, search…),
       which is exactly the reported "第二次切換才正常顯示".

       Fix: paint the full page once, here, through the same renderAll()
       every mutation already uses — grid + recent learning + recent
       files + folders. renderGrid() itself owns the Empty State
       (choosing the "empty" variant when the runtime is empty and the
       filter/search/favorite variant otherwise), so the previous manual
       empty-state block is removed as redundant — it could only ever
       produce the same or a less accurate result.

       Timing is safe: `main` (line ~817) is composed before this point,
       so theGrid.parentNode exists for renderGrid()'s replaceChild.
       No Runtime, no lifecycle rewrite, no new render path. */
    renderAll();

    /* AI-129 hotfix: 新增資料夾／上傳教材／最近檔案 (rail) 目前不對外提供，
       先隱藏（不掛進頁面樹），版面改為單欄全寬、簡單明瞭 —
       rail/uploadUI/newFolderBtn/recentFilesSlot 本身仍是真實、完整運作
       的程式碼（只是先不顯示），保留完整可隨時恢復，並非死碼移除。 */
    /* Sprint AI-132（使用者需求 A）：審核佇列入口，僅管理者可見——完全
       不影響學生視角的既有版面。AHS.MaterialReviewQueue 是獨立元件
       （見該檔案自身標頭），這裡只負責「是否掛載」的判斷。 */
    var reviewQueueBtn = (isAdmin() && AHS.MaterialReviewQueue && typeof AHS.MaterialReviewQueue.create === "function")
      ? AHS.MaterialReviewQueue.create()
      : null;

    var page = el("div", { class: "mat-page" }, [
      header(seed, searchBar),
      reviewQueueBtn ? el("div", { class: "mat-review-entry" }, [reviewQueueBtn]) : null,
      tabsEl,
      recentLearningSlot,
      el("div", { class: "mat-layout" }, [main])
    ].filter(Boolean));

    /* Sprint 6.6 Runtime QA Round 3 (WO-011, Issue #022): the shared
       AppShell Header search bar lives OUTSIDE this component (it's a
       sibling in the page shell, not a descendant), so it can't reach
       MaterialCenter's internal currentSearch closure directly. This
       hook lets the page bootstrap (js/pages/app-materials.js) forward
       keystrokes from that Header input into the exact same, already-
       working search pipeline this page's own search bar uses — same
       matching logic (title/chapter/fileName/content/folder name), same
       real-time re-render, same Empty State on no matches. Attached to
       the DOM node itself (same pattern MaterialSearchBar.js already
       uses for its own .clear() helper) rather than changing this
       function's return type, so every existing caller is unaffected. */
    page.setKeyword = function (keyword) {
      currentSearch = keyword || "";
      var inPageInput = searchBar.querySelector(".mat-search__input");
      if (inPageInput) { inPageInput.value = currentSearch; }
      renderGridWithLoading();
    };

    return page;
  }

  return { create: create };
})();
