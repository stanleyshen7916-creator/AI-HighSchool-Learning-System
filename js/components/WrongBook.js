/* components/WrongBook.js — 知識弱點 (Wrong Book) page.
   Master-detail layout: banner + filter bar + wrong-question list (with
   pagination) on the left, question detail panel on the right. Selecting a
   row updates the detail panel. All Mock. PascalCase under window.AHS. */
window.AHS = window.AHS || {};
AHS.WrongBook = (function () {
  "use strict";
  var el = (window.AHS && AHS.UI) ? AHS.UI.el : undefined; /* EO-S7.0-HOTFIX-001: never throw at load time */

  var DIFF_TONE = { "簡單": "#22b573", "中等": "#f59e0b", "困難": "#ef4444" };

  /* WB-012: WrongBookRuntime records carry no `difficulty` field. Rather
     than inventing a stored value (a schema change, forbidden), Difficulty
     is derived at display/filter time from the existing errorCount field —
     stateless, read-only, no Runtime change. Documented as an
     interpretation in REPORT.md. */
  function deriveDifficulty(item) {
    var count = item.errorCount || 0;
    if (count >= 3) { return "困難"; }
    if (count === 2) { return "中等"; }
    return "簡單";
  }

  /* findMaterialQuestion(item) — Sprint AI-153 hotfix: resolveFigureSvg()/
     resolveOptions() below both need to look this record's real question
     back up in js/data/TeachingMaterialData.js. Matching by item.questionId
     is the precise, preferred path — but wrong_book.question_id is a UUID
     foreign key that can never hold a Package-track question's own local
     id ("tm_1_q1"), so pushRecord() only started actually sending that id
     through a NEW local_question_id text column this same Sprint
     (js/runtime/WrongBookRuntime.js). Any record that was already sitting
     in Supabase BEFORE this Sprint shipped has local_question_id == null
     forever — there is no migration that can retroactively invent it. For
     exactly those already-broken remote rows, item.question (the real
     question text, faithfully stored since day one via
     WrongBookRuntime's own question_text column) is itself already a
     precise enough match: falls back to an exact string match against
     TeachingMaterialData.js's own question text only when the id lookup
     comes up empty — never a fuzzy/partial match, so it never risks
     resolving to the WRONG question. */
  function findMaterialQuestion(item) {
    var all = (AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialData || []));
    var found = null;
    if (item.questionId) {
      all.forEach(function (entry) {
        if (found || !entry || !Array.isArray(entry.questions)) { return; }
        var match = entry.questions.filter(function (q) { return q.id === item.questionId; })[0];
        if (match) { found = match; }
      });
      if (found) { return found; }
    }
    if (item.question) {
      all.forEach(function (entry) {
        if (found || !entry || !Array.isArray(entry.questions)) { return; }
        var match = entry.questions.filter(function (q) { return q.question === item.question; })[0];
        if (match) { found = match; }
      });
    }
    return found;
  }

  /* resolveFigureSvg(item) — Sprint AI-148（使用者需求：舊有錯題紀錄的
     「依附圖」詳解看不到圖）: item.figureSvg already covers every wrong
     answer recorded AFTER Sprint AI-147 shipped (WrongBookRuntime.sync()
     writes it straight from the real graded question). A record created
     BEFORE that never gets this field retroactively — sync()'s own
     "existing record" update path intentionally never rewrites
     question/options/explanation either, same discipline, so this isn't
     a gap unique to figures. Rather than mutate old stored records (which
     would also require rewriting question/explanation to stay honest, out
     of scope here) or wire the full TeachingMaterialLoader/QuestionRuntime
     chain onto wrongbook.html/review.html just for this, this resolves
     the SAME real, already-generated figureSvg at render time straight
     from js/data/TeachingMaterialData.js (plain static data, no Runtime,
     no dependency — see those two pages' own script tags) via
     findMaterialQuestion() above. Returns "" (never fabricated) when no
     match exists — most questions genuinely have no figure at all. */
  /* 2026-11-15 題組：承上題等題組題，重做或看詳解時先列出同組前面的情境題，
     否則無法作答。內容取自 js/data/TeachingMaterialData.js（不修改紀錄）。 */
  function groupContextBlock(item) {
    if (!window.AHS || !AHS.QuestionGroups) { return null; }
    var match = findMaterialQuestion(item);
    /* 短文式克漏字：題幹已含整篇短文，不再列出同組其他題。 */
    if (match && window.AHS.ClozeGroup && AHS.ClozeGroup.isCloze(match)) { return null; }
    var ctx = AHS.QuestionGroups.contextFor(match ? match.id : item.questionId);
    if (!ctx.length) { return null; }
    return el("div", { class: "wb-detail__group-context" }, [
      el("p", { class: "wb-detail__group-context-label", text: "題組情境（前面的題目）" })
    ].concat(ctx.map(function (q) {
      return el("div", { class: "wb-detail__group-context-item" }, [
        el("p", { class: "wb-detail__group-context-text", text: q.question }),
        q.figureSvg ? el("div", { class: "wb-detail__figure", html: q.figureSvg }) : null
      ]);
    })));
  }

  function resolveFigureSvg(item) {
    if (item.figureSvg) { return item.figureSvg; }
    var match = findMaterialQuestion(item);
    return (match && match.figureSvg) || "";
  }

  /* resolveOptions(item) — Sprint AI-152（同 resolveFigureSvg() 的根因/
     precedent，使用者 QA 回報：「全部重新練習」複習彈窗，題目下面完全
     沒有選項可以選，無法提交答案）: item.options already covers every
     wrong-book record synced/pulled AFTER Sprint AI-152 shipped
     (WrongBookRuntime 現在真的把 options 存進雲端、下載回來)。這筆紀錄
     若是在那之前就已經存在（本地或雲端任一邊當時都還沒有 options 欄
     位），就永遠補不回真正的選項——這裡改成跟 resolveFigureSvg() 一樣，
     在畫面渲染當下，從 js/data/TeachingMaterialData.js 這個真實、已核
     實過的靜態資料，透過 findMaterialQuestion() 直接找回真正的原始選項
     （Package 格式是純字串陣列，換成跟 AHS.QuestionRuntime 一致的
     {key,text} 形狀，對應規則與 TeachingMaterialLoader.js 的
     buildExamCompatibleQuestions() 完全一致，不是另外發明一套）。找不到
     （非 Package 教材題目、或這筆紀錄本身就不是真的考卷題目）就誠實回
     傳空陣列，不是憑空造選項。 */
  var WB_OPTION_KEYS = ["A", "B", "C", "D", "E", "F"];
  function resolveOptions(item) {
    if (Array.isArray(item.options) && item.options.length) { return item.options; }
    var match = findMaterialQuestion(item);
    if (match && Array.isArray(match.options) && match.options.length) {
      return match.options.map(function (text, i) { return { key: WB_OPTION_KEYS[i] || String(i), text: text }; });
    }
    /* 2026-10-08: 是非題 are answered with 正確／錯誤 (TeachingMaterialLoader.js). */
    if (match && match.type === "true_false") { return [{ key: "A", text: "正確" }, { key: "B", text: "錯誤" }]; }
    return [];
  }

  /* 2026-10-08 題型支援（js/utils/QuestionKind.js）. */
  function kindOfItem(item) { return AHS.QuestionKind ? AHS.QuestionKind.kindOf(item) : "choice"; }
  function isCorrectKey(item, key) {
    if (kindOfItem(item) === "multi") { return AHS.QuestionKind.multiKeys(item.correctAnswer).indexOf(key) !== -1; }
    return key === item.correctAnswer;
  }
  function isPickedKey(item, key) {
    if (kindOfItem(item) === "multi") { return AHS.QuestionKind.multiKeys(item.yourAnswer).indexOf(key) !== -1; }
    return key === item.yourAnswer;
  }
  function correctLabel(item) {
    if (kindOfItem(item) === "self") { return AHS.QuestionKind.answerText(item) || "（見詳解）"; }
    return answerLabel(item, item.correctAnswer);
  }

  /* displayOptions(item) — 2026-09-30: resolveOptions() in the fixed
     per-question display order (AHS.OptionOrder), each with its display
     `label`; `key` stays the ORIGINAL key the record stores. */
  function displayOptions(item) {
    var opts = resolveOptions(item);
    if (AHS.OptionOrder) { return AHS.OptionOrder.order({ questionId: item.questionId, options: opts }); }
    return opts.map(function (o) { return { key: o.key, text: o.text, label: o.key }; });
  }

  function answerLabel(item, key) {
    if (!key) { return "未作答"; }
    if (AHS.QuestionKind) {
      var special = AHS.QuestionKind.describe(item, key, function (k) {
        var hit = displayOptions(item).filter(function (o) { return o.key === k; })[0];
        return hit ? hit.label : k;
      });
      if (special !== null) { return special; }
    }
    var found = displayOptions(item).filter(function (o) { return o.key === key; })[0];
    return found ? found.label : key;
  }

  /* answerBadges(item, key, isCorrectSide, isCorrectNow) — 2026-11-09（使用者回報：
     多選題「你的答案／正確答案」只有一個 30px 的方塊，(C)(D) 擠在一起被截掉）。
     多選題每個選項一個徽章：「正確答案」全部綠色；「你的答案」選對的綠色、
     選錯的紅色。單選與填充題維持一個徽章（寬度隨文字）。 */
  function answerBadges(item, key, isCorrectSide, isCorrectNow) {
    var wrap = el("span", { class: "wb-detail__answer-badges" });
    var badge = function (text, ok) {
      return el("span", { class: "wb-detail__answer-badge " + (ok ? "is-correct" : "is-wrong"), text: text });
    };
    if (kindOfItem(item) === "multi") {
      var keys = AHS.QuestionKind.multiKeys(key);
      if (!keys.length) { wrap.appendChild(badge("未作答", false)); return wrap; }
      keys.map(function (k) {
        var hit = displayOptions(item).filter(function (o) { return o.key === k; })[0];
        return { key: k, label: hit ? hit.label : k };
      }).sort(function (a, b) { return a.label < b.label ? -1 : a.label > b.label ? 1 : 0; }).forEach(function (o) {
        wrap.appendChild(badge(o.label, isCorrectSide || isCorrectKey(item, o.key)));
      });
      return wrap;
    }
    wrap.appendChild(badge(isCorrectSide ? correctLabel(item) : answerLabel(item, key), isCorrectNow));
    return wrap;
  }

  /* WS-001: Mastered Rule — three consecutive correct reviews -> 已精熟.
     Sprint AI-111 AI-610: now backed by WrongBookRuntime's own real,
     persisted `correctStreak` field (see that file's recordRetry(),
     additive) instead of a session-scoped, in-memory-only local tracker —
     the previous version was invisible to any other page/Runtime and
     lost on reload, so a real "答對" never actually reached
     WrongBookRuntime/Review/Statistics as this Sprint requires. Pure
     derivation, no local state of its own anymore. */
  function getMasteryStatus(correctStreak) {
    var count = correctStreak || 0;
    if (count >= 3) { return "已精熟"; }
    if (count > 0) { return "複習中"; }
    return "待複習";
  }

  var STATUS_TONE = { "待複習": "#6b7280", "複習中": "#f59e0b", "已精熟": "#22b573" };
  function statusTag(status) {
    var tone = STATUS_TONE[status] || "#6b7280";
    return el("span", {
      class: "wb-tag",
      style: "color:" + tone + ";background-color:" + tone + "1a",
      text: status
    });
  }

  /* WS-004: Review Center — a deduplicated collection of Knowledge Points
     added via 加入重點整理 (WB-003), for future review. Same reasoning as
     the mastery tracker above: no Runtime field exists for this, adding
     one is forbidden, localStorage is forbidden, so this is session-
     scoped in-memory state (an object used as a Set). "Same Knowledge
     Point cannot be duplicated" is guaranteed structurally — a Set has no
     concept of duplicate membership. */
  var reviewCenter = {};
  function isInReviewCenter(kp) { return !!reviewCenter[kp]; }
  function toggleReviewCenter(kp) {
    if (reviewCenter[kp]) { delete reviewCenter[kp]; } else { reviewCenter[kp] = true; }
    return !!reviewCenter[kp];
  }
  function reviewCenterList() { return Object.keys(reviewCenter); }

  function reviewCenterPanel() {
    var countEl = el("span", { class: "wb-review-center__count", text: "(0)" });
    var listEl = el("div", { class: "wb-review-center__list" });
    var wrap = el("section", {
      class: "card wb-review-center", hidden: "hidden", "aria-label": "重點整理"
    }, [
      el("div", { class: "wb-review-center__head" }, [
        el("h2", { class: "wb-review-center__title", text: "重點整理" }),
        countEl
      ]),
      listEl
    ]);
    function refresh() {
      var kps = reviewCenterList();
      listEl.innerHTML = "";
      countEl.textContent = "(" + kps.length + ")";
      if (kps.length === 0) { wrap.setAttribute("hidden", "hidden"); return; }
      wrap.removeAttribute("hidden");
      kps.forEach(function (kp) {
        listEl.appendChild(el("span", { class: "wb-tag wb-review-center__chip", text: kp }));
      });
    }
    refresh();
    return { el: wrap, refresh: refresh };
  }

  /* AI-127 hotfix: a wrong-book record pulled fresh from Supabase can
     legitimately have subject "" (WrongBookRuntime.pullFromRepository()'s
     own `local.subject = local.subject || "";`, same non-canonical
     placeholder class already fixed once for TodayMission.js) — reuse
     AHS.Subjects with the same safe fallback rather than assuming every
     item.subject is always a real key, so the row/detail chip never
     throws and silently blanks the whole list. */
  function chip(subjectKey) {
    var subj = AHS.Subjects[subjectKey] || { name: subjectKey || "科目", hex: "#7c5cff" };
    return el("span", {
      class: "chip",
      style: "color:" + subj.hex + ";background-color:" + subj.hex + "1a"
    }, [el("span", { text: subj.name })]);
  }

  function diffTag(difficulty) {
    if (!difficulty) {
      return el("span", { class: "wb-tag wb-tag--muted", text: "—" });
    }
    var tone = DIFF_TONE[difficulty] || "#6b7280";
    return el("span", {
      class: "wb-tag",
      style: "color:" + tone + ";background-color:" + tone + "1a",
      text: difficulty
    });
  }

  /* ---- Banner + actions ------------------------------------------------ */
  function headerBlock(data, status, handlers) {
    handlers = handlers || {};

    function actionBtn(cls, icon, label, onClick) {
      var b = el("button", { type: "button", class: "wb-action " + cls }, [
        el("span", { html: AHS.Icons[icon]() }),
        el("span", { text: label })
      ]);
      b.addEventListener("click", function () { onClick(b); });
      return b;
    }

    /* Sprint AI-118 AI-118-07: 全部重新複習/我的最愛 relabeled 全部重新練習/
       收藏 — matches the spec's own wording exactly; behavior unchanged. */
    var reviewBtn = actionBtn("wb-action--primary", "refresh", "全部重新練習", function () {
      if (handlers.onReviewAll) { handlers.onReviewAll(); }
    });
    var favBtn = actionBtn("wb-action--ghost", "heart", "收藏", function (btnEl) {
      if (handlers.onToggleFavoriteMode) { handlers.onToggleFavoriteMode(btnEl); }
    });
    var exportBtn = actionBtn("wb-action--ghost", "download", "錯題匯出", function () {
      if (handlers.onExport) { handlers.onExport(); }
    });

    var headerEl = el("div", { class: "wb-header" }, [
      el("div", { class: "wb-header__intro" }, [
        el("div", { class: "wb-header__titles" }, [
          el("h1", { class: "wb-header__title", text: data.title }),
          el("p", { class: "wb-header__subtitle", text: data.subtitle })
        ]),
        el("div", { class: "wb-banner" }, [
          el("span", {
            class: "wb-banner__avatar qiaoqiao-bust qiaoqiao-bust--md",
            html: AHS.Qiaoqiao.randomBust()
          }),
          el("p", { class: "wb-banner__tip", text: data.bannerTip })
        ])
      ]),
      el("div", { class: "wb-header__actions" }, [reviewBtn, favBtn, exportBtn])
    ]);

    return { el: headerEl, favBtn: favBtn };
  }

  /* 2026-11-02 錯題的章節標籤（使用者需求：「知識弱點的題目需標示章節內容」），
     例如「第3章：平面向量 · 3-2 平面向量的內積」。章節取自教材的 chapter
     （括號裡的細目省略），小節取自題目自己的 section（只收 3-1、第2節、
     主題12、Lesson 4 這類真正的章節名稱，「選擇題」「練習題」等不算）。
     錯題紀錄本身沒有章節時（例如模擬月考），從 js/data/TeachingMaterialData.js
     依題目編號找回；都找不到就回傳 ""，不顯示。 */
  var SECTION_RE = /^(\d+-\d|第.{1,4}[章節課]|主題\s*\d|單元\s*\d|Lesson)/i;

  function materialEntryOf(item) {
    var all = (AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialData || []));
    var m = /^(tm_\d+)_q/.exec(String(item.questionId || ""));
    var id = m ? m[1] : item.materialId;
    for (var i = 0; i < all.length; i += 1) {
      if (all[i] && all[i].materialId === id) { return all[i]; }
    }
    return null;
  }

  function shortChapter(chapter) {
    return String(chapter || "").split(/[（(]/)[0].replace(/[：:，,\s]+$/, "").trim();
  }

  var chapterCache = {};
  function chapterLabel(item) {
    var key = (item.questionId || "") + "|" + (item.materialId || "") + "|" + (item.chapter || "") + "|" + (item.question || "");
    if (!Object.prototype.hasOwnProperty.call(chapterCache, key)) { chapterCache[key] = computeChapterLabel(item); }
    return chapterCache[key];
  }

  function computeChapterLabel(item) {
    var entry = materialEntryOf(item);
    var chapter = shortChapter((entry && entry.material && entry.material.chapter) || item.chapter);
    var q = findMaterialQuestion(item);
    var section = String((q && q.section) || "").trim();
    if (!SECTION_RE.test(section) || chapter.indexOf(section) !== -1) { section = ""; }
    return [chapter, section].filter(function (v) { return v; }).join(" · ");
  }

  /* 2026-11-01 錯題列的月考範圍前綴，例如「第二次月考｜知識點」 */
  function periodPrefix(item) {
    var pe = AHS.ExamPeriod ? AHS.ExamPeriod.ofWrongItem(item) : null;
    return pe ? pe.label + "｜" : "";
  }

  /* ---- Export (WB-010) ---------------------------------------------------
     Browser-only download (Blob + object URL + temporary <a download>) —
     no backend. Exports the currently visible (filtered) Wrong Book set as
     both JSON and CSV, using only fields already on the Runtime record. */
  var EXPORT_FIELDS = [
    "subject", "title", "chapter", "knowledgePoint", "question",
    "yourAnswer", "correctAnswer", "explanation", "errorCount", "lastError", "bookmarked"
  ];

  function csvEscape(value) {
    var s = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(s)) { s = "\"" + s.replace(/"/g, "\"\"") + "\""; }
    return s;
  }

  function buildExportPayload(items) {
    var json = JSON.stringify(items, null, 2);
    var lines = [EXPORT_FIELDS.join(",")];
    items.forEach(function (it) {
      lines.push(EXPORT_FIELDS.map(function (f) { return csvEscape(it[f]); }).join(","));
    });
    return { json: json, csv: lines.join("\r\n") };
  }

  function downloadFile(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 0);
    } catch (e) {
      /* Browser download APIs unavailable — no-op rather than a thrown
         console error (this only matters in non-browser test harnesses;
         every supported browser implements Blob/URL/<a download>). */
    }
  }

  function exportWrongBook(items) {
    var payload = buildExportPayload(items);
    downloadFile("wrongbook_export.json", payload.json, "application/json");
    // WB-011: UTF-8 BOM prefix — without it, Excel (and some locale
    // configurations of other spreadsheet apps) misreads UTF-8 CSV as the
    // system default codepage, garbling Traditional Chinese characters.
    downloadFile("wrongbook_export.csv", "\uFEFF" + payload.csv, "text/csv;charset=utf-8;");
  }

  /* ---- Summary Card (W001-1, updated WS-001/AI-902, reworked Sprint
     AI-118 AI-118-07) --------------------------------------------------
     複習中心's Navigation entry is gone this Sprint (AI-118-03: "所有入口
     整併：知識弱點") — 知識弱點 is now the single place "今日待複習" is
     reachable from, so AI-902's old "不得混入今日複習" separation no
     longer applies (there is no second page left to conflict with).
     "移除所有重複統計。所有統計：StatisticsRuntime" — the 4-stat block
     (全部錯題/尚未精熟/已精熟/我的收藏) is replaced with the one real
     stat AI-118-07 actually asks WrongBook to show, computed via
     AHS.StatisticsRuntime.dueForReview() (LOCKed this Sprint — read
     only, same single Source every other page already uses) rather than
     a second local computation; falls back to the exact same real rule
     (correctStreak < 3) only when StatisticsRuntime genuinely isn't
     loaded on a given page, matching this file's own defensive
     convention elsewhere. 全部重新練習/收藏 are the Header's own real
     action buttons (headerBlock, above) — not a second stat tile here. */
  var SUMMARY_DEFS = [
    { key: "dueToday", icon: "clock", label: "今日待複習" }
  ];

  function summaryCounts(items) {
    var dueToday = (AHS.StatisticsRuntime && typeof AHS.StatisticsRuntime.dueForReview === "function")
      ? AHS.StatisticsRuntime.dueForReview().length
      : items.filter(function (i) { return (i.correctStreak || 0) < 3; }).length;
    return { dueToday: dueToday };
  }

  function summaryCard(items) {
    var valueEls = {};
    var wrap = el("section", { class: "card wb-summary", "aria-label": "知識弱點統計" },
      SUMMARY_DEFS.map(function (d) {
        var valueEl = el("strong", { class: "wb-summary__value", text: "0" });
        valueEls[d.key] = valueEl;
        return el("div", { class: "wb-summary__item" }, [
          el("span", { class: "wb-summary__icon", html: AHS.Icons[d.icon]() }),
          el("div", { class: "wb-summary__meta" }, [
            valueEl,
            el("span", { class: "wb-summary__label", text: d.label })
          ])
        ]);
      }));

    function refresh(list) {
      var counts = summaryCounts(list);
      Object.keys(valueEls).forEach(function (key) {
        valueEls[key].textContent = String(counts[key]);
      });
    }
    refresh(items);

    return { el: wrap, refresh: refresh };
  }

  /* ---- Empty State (W001-2) ---------------------------------------------
     Shown only when AHS.WrongBookRuntime.isEmpty(). No seed data, no Mock
     fallback — reuses the existing Qiaoqiao illustration asset and the
     page's own .wb-action--primary button style (no new visual token). */
  function emptyState() {
    var btn = el("a", {
      class: "wb-action wb-action--primary wb-empty__btn",
      href: "quiz.html"
    }, [
      el("span", { html: AHS.Icons.arrowRight() }),
      el("span", { text: "前往測驗中心" })
    ]);
    return el("div", { class: "card wb-empty", role: "status" }, [
      el("div", {
        class: "wb-empty__illustration qiaoqiao-full qiaoqiao-full--sm",
        html: AHS.Qiaoqiao.full("reading")
      }),
      el("h3", { class: "wb-empty__title", text: "目前沒有錯題紀錄。" }) /* EO-S7.0-002 mandated Empty State copy */,
      el("p", {
        class: "wb-empty__description",
        text: "完成測驗後，答錯的題目會自動整理在這裡，方便你複習。"
      }),
      btn
    ]);
  }

  /* ---- Filter bar ------------------------------------------------------ */
  /* 2026-11-01（使用者需求「依照時間進行排序」）: 預設改為依時間排序（最近答錯的在最前面），
     並可改成最早答錯的在前；原本依紀錄先後的「預設」選項移除。 */
  var SORT_OPTIONS = ["最新錯誤", "最早錯誤", "錯誤次數", "我的收藏"];

  function filterBar(data, knowledgeOptions, handlers) {
    handlers = handlers || {};
    var searchInput = el("input", {
      class: "wb-search__input", type: "search",
      placeholder: "搜尋標題、章節或知識點…", "aria-label": "搜尋錯題"
    });
    if (handlers.onSearch) {
      searchInput.addEventListener("input", function () { handlers.onSearch(searchInput.value); });
    }
    var search = el("div", { class: "wb-search" }, [
      el("span", { class: "wb-search__icon", html: AHS.Icons.search() }),
      searchInput
    ]);

    function select(label, options, onChange, value) {
      var sel = el("select", { class: "wb-select__control", "aria-label": label },
        options.map(function (o) { return el("option", { text: o }); }));
      if (value && options.indexOf(value) !== -1) { sel.value = value; }
      if (onChange) { sel.addEventListener("change", function () { onChange(sel.value); }); }
      return el("label", { class: "wb-select" }, [
        el("span", { class: "wb-select__label", text: label }),
        sel
      ]);
    }

    var favToggle = el("button", {
      type: "button", class: "wb-fav-filter", "aria-pressed": "false", "aria-label": "只看收藏錯題"
    }, [
      el("span", { class: "wb-fav-filter__icon", html: AHS.Icons.heart() }),
      el("span", { text: "只看收藏" }),
      el("span", { class: "wb-fav-filter__count", text: "(0)" })
    ]);
    favToggle.addEventListener("click", function () {
      var isOn = favToggle.getAttribute("aria-pressed") === "true";
      if (handlers.onFavoriteToggle) { handlers.onFavoriteToggle(!isOn); }
    });

    var clearBtn = el("button", { type: "button", class: "wb-clear" }, [
      el("span", { html: AHS.Icons.filterX() }),
      el("span", { text: "清除篩選" })
    ]);
    clearBtn.addEventListener("click", handlers.onClear);

    var periodLabels = (AHS.ExamPeriod ? AHS.ExamPeriod.workspaceOptions() : []).map(function (o) { return o.label; });

    return el("section", { class: "card wb-filter", "aria-label": "篩選錯題" }, [
      search,
      el("div", { class: "wb-filter__row" }, [
        select("科目", data.subjectOptions, handlers.onSubject),
        select("知識點", knowledgeOptions, handlers.onKnowledge),
        select("難易度", data.difficultyOptions, handlers.onDifficulty),
        select("狀態", data.statusOptions, handlers.onStatus),
        /* 2026-11-01 月考範圍（第一次／第二次月考）：只有目前學校／學期有設定時才出現 */
        periodLabels.length > 1 ? select("月考範圍", ["全部月考範圍"].concat(periodLabels), handlers.onPeriod,
          AHS.ExamPeriod.scopeOption() ? AHS.ExamPeriod.scopeOption().label : null) : null,
        select("排序", SORT_OPTIONS, handlers.onSort),
        favToggle,
        clearBtn
      ])
    ]);
  }

  /* ---- More Menu (HOTFIX-003) --------------------------------------------
     Exactly ONE .wb-row__menu DOM node exists for the whole page — it is
     reparented into whichever row's .wb-row__menu-wrap is currently active
     (tracked via activeMenuId), never duplicated per row. Closing means
     detaching it from the DOM entirely (not just hiding it), so there is
     no possibility of "every row shows an opened menu". */
  function createMoreMenuController() {
    var activeMenuId = null;
    var onViewHandler = null;
    var onReviewHandler = null;

    var viewBtn = el("button", {
      type: "button", class: "wb-row__menu-item", role: "menuitem", text: "查看詳情"
    });
    var reviewBtn = el("button", {
      type: "button", class: "wb-row__menu-item", role: "menuitem", text: "開始複習"
    });
    /* AI-121-08: 知識弱點 Archive — real, persisted, never-delete state
       change (AHS.WrongBookRuntime.archive()/unarchive()). Label toggles
       per-row (set by toggle() below, since this one DOM node is shared
       across every row). */
    var archiveBtn = el("button", {
      type: "button", class: "wb-row__menu-item", role: "menuitem", text: "封存"
    });
    var panel = el("div", { class: "wb-row__menu", role: "menu", hidden: "hidden" },
      [viewBtn, reviewBtn, archiveBtn]);
    var onArchiveHandler = null;

    function close() {
      panel.setAttribute("hidden", "hidden");
      if (panel.parentNode) { panel.parentNode.removeChild(panel); }
      activeMenuId = null;
      onViewHandler = null;
      onReviewHandler = null;
      onArchiveHandler = null;
    }

    viewBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var handler = onViewHandler;
      close();
      if (handler) { handler(); }
    });
    reviewBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var handler = onReviewHandler;
      close();
      if (handler) { handler(); }
    });
    archiveBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var handler = onArchiveHandler;
      close();
      if (handler) { handler(); }
    });
    document.addEventListener("click", close);

    /* toggle(wrapEl, id, onView, onReview, archived, onArchive) — called
       by the row whose (...) button was clicked. Same id clicked again ->
       toggle closed. A different id -> close whichever row currently owns
       the menu, then reparent + open it on this row. archived (real,
       current AHS.WrongBookRuntime state for this row) drives the
       archiveBtn's own label — 封存 / 取消封存. */
    function toggle(wrapEl, id, onView, onReview, archived, onArchive) {
      var wasOpenHere = activeMenuId === id;
      close();
      if (wasOpenHere) { return; }
      onViewHandler = onView;
      onReviewHandler = onReview;
      onArchiveHandler = onArchive;
      archiveBtn.textContent = archived ? "取消封存" : "封存";
      wrapEl.appendChild(panel);
      panel.removeAttribute("hidden");
      activeMenuId = id;
    }

    return { toggle: toggle, close: close };
  }

  /* ---- Question row ---------------------------------------------------- */
  function questionRow(item, index, onSelect, status, toggleFavorite, moreMenuController, startReviewSession, toggleArchive) {
    /* 短文式克漏字：列表只列含本題空格的那一句，整篇短文留在詳細頁。 */
    var rowText = window.AHS.ClozeGroup && AHS.ClozeGroup.isCloze(item) ? AHS.ClozeGroup.snippet(item) : item.question;
    var favBadge = el("span", {
      class: "wb-row__favbadge" + (item.bookmarked ? "" : " is-hidden")
    }, [
      el("span", { html: AHS.Icons.heart() }),
      el("span", { text: "收藏" })
    ]);

    var bm = el("button", {
      type: "button", class: "wb-row__bookmark" + (item.bookmarked ? " is-on" : ""),
      "aria-label": item.bookmarked ? "取消收藏" : "收藏",
      "aria-pressed": item.bookmarked ? "true" : "false",
      html: item.bookmarked ? AHS.Icons.bookmarkFill() : AHS.Icons.bookmark()
    });
    bm.addEventListener("click", function (ev) {
      ev.stopPropagation();
      toggleFavorite(item.id);
    });

    var moreToggleBtn = el("button", {
      type: "button", class: "wb-row__more",
      "aria-label": "更多選項", "aria-haspopup": "true",
      html: AHS.Icons.more()
    });
    var menuWrap = el("div", { class: "wb-row__menu-wrap" }, [moreToggleBtn]);
    moreToggleBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      moreMenuController.toggle(menuWrap, item.id, function () {
        onSelect(item, row); // WB-006: 查看詳情 selects only, no review
      }, function () {
        startReviewSession([item]); // WB-007/WS-003: distinct Review Session, single-item queue
      }, item.archived, function () {
        toggleArchive(item.id); // AI-121-08: 封存／取消封存，真實持久化，永不刪除
      });
    });

    /* Sprint AI-122 AI-122-04: 左側列表改為真正的「題目列表」— 題號→題目
       （第一行）→Knowledge Point→難度→錯誤次數→最近錯誤日期，不得再重複
       教材名稱（item.title，教材/測驗標題，改僅保留於右側 Detail Panel
       Header，見 renderDetail 的 wb-detail__tags）。這樣才知道「錯哪一
       題」，而非只看到一堆同名的教材列。 */
    var row = el("article", {
      class: "wb-row",
      "data-subject": item.subject, "tabindex": "0", "role": "button",
      "aria-label": "第 " + (index + 1) + " 題：" + rowText
    }, [
      chip(item.subject),
      el("div", { class: "wb-row__info" }, [
        el("h3", { class: "wb-row__title" }, [
          el("span", { class: "wb-row__index", text: "第 " + (index + 1) + " 題" }),
          el("span", { class: "wb-row__question", text: rowText })
        ]),
        chapterLabel(item) ? el("p", { class: "wb-row__chapter", text: "章節：" + chapterLabel(item) }) : null,
        el("p", { class: "wb-row__meta", text: periodPrefix(item) + (item.knowledgePoint || "") }),
        el("div", { class: "wb-row__stats" }, [
          el("span", { class: "wb-row__col wb-row__col--diff" }, [diffTag(deriveDifficulty(item))]),
          /* AI-128: 錯誤次數／正確次數 both shown side by side (was
             錯誤次數 only) — item.correctCount is the new real, cumulative
             field WrongBookRuntime.recordRetry() maintains (see that
             file's own comment on why it's distinct from correctStreak). */
          el("span", { class: "wb-row__col wb-row__col--counts" }, [
            el("span", { class: "wb-row__count wb-row__count--wrong", text: "錯 " + item.errorCount + " 次" }),
            el("span", { class: "wb-row__count wb-row__count--correct", text: "對 " + (item.correctCount || 0) + " 次" })
          ]),
          el("span", { class: "wb-row__col wb-row__col--date" }, [
            el("span", { class: "wb-row__date", text: item.lastError })
          ])
        ]),
        el("div", { class: "wb-row__status" }, [statusTag(getMasteryStatus(item.correctStreak))]),
        favBadge
      ]),
      bm,
      menuWrap
    ]);
    /* 2026-09-08（PO 回報）: clicking the row itself now opens straight
       into 立即重做（autoStartReview=true）instead of 查看詳情（answer
       revealed immediately）— the student should attempt the question
       before seeing the correct answer. The explicit 更多選項 -> 查看詳情
       menu item above (line ~543, same onSelect but WITHOUT this third
       arg) is untouched: a user who deliberately picks a menu item
       labelled "查看詳情" still gets the literal answer-revealed view. */
    /* 2026-11-08（使用者需求：點開錯題直接看錯題說明，不要先重做一次）: 取代
       2026-09-08 的「點列先進入立即重做」。重點整理改版後，類題練習有自己的
       「做一題類題」按鈕，點列改為直接打開題目詳解＋重點整理。 */
    row.addEventListener("click", function () { onSelect(item, row, false); });
    row.addEventListener("keydown", function (ev) {
      /* Keyboard activation must match the click above (立即重做, answer
         hidden) — it used to open 查看詳情 and reveal the answer. */
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onSelect(item, row, false); }
    });
    return row;
  }

  /* WB-013: real, functional pagination control (was static Mock chrome
     before). onGoToPage(n) is called for Previous/Next/page-number clicks;
     render(page, totalPages) is called by applyView() whenever the
     filtered/sorted result set changes, keeping the control in sync. */
  function paginationControl(perPage, onGoToPage) {
    var prev = el("button", { type: "button", class: "wb-pagination__nav",
      "aria-label": "上一頁", html: AHS.Icons.chevronRight('style="transform:rotate(180deg)"') });
    var next = el("button", { type: "button", class: "wb-pagination__nav",
      "aria-label": "下一頁", html: AHS.Icons.chevronRight() });
    var pagesWrap = el("div", { class: "wb-pagination__pages" });
    var current = 1;
    var total = 1;

    prev.addEventListener("click", function () { if (current > 1) { onGoToPage(current - 1); } });
    next.addEventListener("click", function () { if (current < total) { onGoToPage(current + 1); } });

    function render(page, totalPages) {
      current = page;
      total = totalPages;
      prev.disabled = page <= 1;
      next.disabled = page >= totalPages;
      pagesWrap.innerHTML = "";
      for (var i = 1; i <= totalPages; i++) {
        (function (num) {
          var b = el("button", {
            type: "button", class: "wb-pagination__btn" + (num === page ? " is-active" : ""),
            text: String(num)
          });
          b.addEventListener("click", function () { onGoToPage(num); });
          pagesWrap.appendChild(b);
        })(i);
      }
      if (totalPages <= 1) { wrap.setAttribute("hidden", "hidden"); }
      else { wrap.removeAttribute("hidden"); }
    }

    var wrap = el("div", { class: "wb-list__foot" }, [
      el("div", { class: "wb-pagination" }, [prev, pagesWrap, next]),
      el("span", { class: "wb-list__perpage", text: "每頁顯示 " + perPage + " 筆" })
    ]);
    render(1, 1);
    return { el: wrap, render: render };
  }

  /* ---- Detail panel ---------------------------------------------------- */
  /* WB-004: interactive re-answer UI used by the Detail Panel's 立即重做
     (single question, inline, no Review Session/Result screen) and by
     startReviewSession()'s per-question steps (WB-007/WB-008, which DO
     wrap it in a Review Session + Result screen — see WS-003). */
  function buildReviewInteraction(item, onSubmit) {
    var selectedKey = null;
    var kind = kindOfItem(item);
    /* 2026-10-08: 計算／填充題 — reveal the answer, then self-grade. */
    if (kind === "self") {
      var QK = AHS.QuestionKind;
      var answerBox = el("div", { class: "wb-detail__self-answer is-hidden" }, [
        el("p", { class: "wb-detail__review-prompt", text: "答案：" + (QK.answerText(item) || "（見詳解）") })
      ]);
      var okBtn = el("button", { type: "button", class: "wb-detail__btn wb-detail__btn--primary is-hidden" }, [el("span", { text: "我答對了" })]);
      var badBtn = el("button", { type: "button", class: "wb-detail__btn is-hidden" }, [el("span", { text: "我答錯了" })]);
      okBtn.addEventListener("click", function () { onSubmit(true, QK.SELF_CORRECT); });
      badBtn.addEventListener("click", function () { onSubmit(false, QK.SELF_WRONG); });
      var revealBtn = el("button", { type: "button", class: "wb-detail__btn wb-detail__btn--primary" }, [el("span", { text: "看答案" })]);
      revealBtn.addEventListener("click", function () {
        [answerBox, okBtn, badBtn].forEach(function (n) { n.classList.remove("is-hidden"); });
        revealBtn.classList.add("is-hidden");
      });
      return el("div", { class: "wb-detail__review" }, [
        el("p", { class: "wb-detail__review-prompt", text: "重新作答：先在紙上算出答案，再按「看答案」自評。" }),
        revealBtn, answerBox, okBtn, badBtn
      ]);
    }
    /* AI-127/AI-152: resolveOptions() falls back to js/data/TeachingMaterialData.js
       for a record whose own options were never captured (see that
       function's own header). */
    var optionEls = displayOptions(item).map(function (o) {
      var li = el("li", { class: "wb-detail__option", role: "button", tabindex: "0" }, [
        el("span", { class: "wb-detail__option-key", text: o.label }),
        el("span", { class: "wb-detail__option-text", text: o.text })
      ]);
      function pick() {
        if (kind === "multi") {
          var keys = AHS.QuestionKind.multiKeys(selectedKey);
          keys = keys.indexOf(o.key) === -1 ? keys.concat([o.key]) : keys.filter(function (k) { return k !== o.key; });
          selectedKey = keys.length ? AHS.QuestionKind.joinKeys(keys) : null;
          li.classList.toggle("is-selected", keys.indexOf(o.key) !== -1);
          if (selectedKey) { submitBtn.removeAttribute("disabled"); } else { submitBtn.setAttribute("disabled", "disabled"); }
          return;
        }
        selectedKey = o.key;
        Array.prototype.forEach.call(list.querySelectorAll(".wb-detail__option"), function (n) {
          n.classList.remove("is-selected");
        });
        li.classList.add("is-selected");
        submitBtn.removeAttribute("disabled");
      }
      li.addEventListener("click", pick);
      li.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); }
      });
      return li;
    });
    var list = el("ol", { class: "wb-detail__options wb-detail__options--interactive" }, optionEls);
    var submitBtn = el("button", {
      type: "button", class: "wb-detail__btn wb-detail__btn--primary", disabled: "disabled"
    }, [el("span", { text: "提交答案" })]);
    submitBtn.addEventListener("click", function () {
      if (!selectedKey) { return; }
      onSubmit(selectedKey === item.correctAnswer, selectedKey);
    });
    return el("div", { class: "wb-detail__review" }, [
      el("p", { class: "wb-detail__review-prompt", text: kind === "multi" ? "重新作答，選出所有正確的選項（可複選）：" : "重新作答，選出正確答案：" }),
      list,
      submitBtn
    ]);
  }

  function statBlock(label, value) {
    return el("div", { class: "wb-review-result__stat" }, [
      el("strong", { class: "wb-review-result__value", text: String(value) }),
      el("span", { class: "wb-review-result__label", text: label })
    ]);
  }

  /* 2026-11-06 知識弱點改版「重點整理」: 有整理筆記（AHS.WrongBookNotesData，
     以 local question id 對應）的錯題，在題目詳解最上方顯示重點整理卡：
     一句話重點 → 你選的選項錯在哪 → 公式 → 逐步詳解 → 易錯提醒 → 延伸閱讀
     （網路資源，另開分頁）。沒有筆記就回傳 null，畫面維持原樣。 */
  function noteOf(item) {
    var notes = window.AHS && AHS.WrongBookNotesData;
    return (notes && item.questionId && notes[item.questionId]) || null;
  }

  /* 逐步詳解（2026-11-06 使用者回饋：用方程式呈現，把算式一行一行列出來）:
     步驟是 { title, lines, note } 時，lines 交給 AHS.MathText.equations()
     排成關係符號對齊的算式；舊格式「動作｜結果」字串照舊一行顯示。 */
  function mathInline(src) {
    return (AHS.MathText ? AHS.MathText.inline(src) : el("span", { text: src }));
  }
  function stepList(steps) {
    return el("ol", { class: "wb-note__steps" }, steps.map(function (t) {
      if (t && typeof t === "object") {
        return el("li", { class: "wb-note__step wb-note__step--eq" }, [
          el("strong", { class: "wb-note__step-do", text: t.title || "" }),
          el("div", { class: "wb-note__step-body" }, [
            AHS.MathText ? AHS.MathText.equations(t.lines || []) : el("p", { text: (t.lines || []).join("\n") })
          ]),
          t.note ? el("p", { class: "wb-note__step-note" }, [mathInline(t.note)]) : null
        ]);
      }
      var parts = String(t).split("｜");
      return el("li", { class: "wb-note__step" }, parts.length > 1 ? [
        el("strong", { class: "wb-note__step-do", text: parts[0] }),
        el("span", { class: "wb-note__step-result", text: parts.slice(1).join("｜") })
      ] : [el("span", { class: "wb-note__step-result", text: t })]);
    }));
  }

  /* 2026-11-06（使用者回饋：立即重做應該做題型相似的題目，不是同一題再做一
     次，避免背答案）: 有類題（note.variants）時，「立即重做」／全部重新練習
     改出類題；依這題已作答次數輪替，每次盡量不同。類題的對錯計入原題的複習
     進度，但不改寫原題的「你的答案」。沒有類題的錯題維持原題重做。 */
  /* 2026-11-15（使用者回饋：沒有類題的錯題「立即重做」仍是同一題）: 沒有
     note.variants 時，改從題庫挑「同一份教材、同一知識點、同題型」的另一題當
     類似題（依作答次數輪替）。排除題組題（拆開無法作答）、需看圖的題目與原題。
     都找不到才維持原題重做。 */
  var FIGURE_RE = /如圖|下圖|附圖|上圖|右圖|左圖|圖中|圖示|見圖/;
  function bankVariantFor(item) {
    var data = (AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialData || []));
    if (!Array.isArray(data)) { return null; }
    var src = findMaterialQuestion(item);
    var kp = (src && src.knowledgePoint) || item.knowledgePoint;
    var materialId = (src && src.materialId) || "";
    if (!src || !kp || !materialId) { return null; }
    var pkg = data.filter(function (e) { return e && e.materialId === materialId; })[0];
    if (!pkg || !Array.isArray(pkg.questions)) { return null; }
    /* 2026-11-17 B2 變式題: 教材包有專屬變式題（pkg.variants，variantOf＝原題 id）時優先使用，
       這是上傳時 AI 針對這一題出的類題（同知識點、換情境／數值），比「同知識點的另一題」更貼近。
       變式題不在 pkg.questions，一般練習／測驗／月考抽不到。 */
    var own = (Array.isArray(pkg.variants) ? pkg.variants : []).filter(function (v) {
      return v.variantOf === src.id && Array.isArray(v.options) && v.options.length >= 2 &&
        v.answer && v.options.indexOf(v.answer) !== -1;
    });
    if (own.length) {
      var oi = ((item.errorCount || 0) + (item.correctCount || 0)) % own.length;
      var ov = own[oi];
      var okeys = ["A", "B", "C", "D", "E", "F", "G"];
      return {
        id: item.id, questionId: ov.id, subject: item.subject,
        question: ov.question,
        options: ov.options.map(function (t, k) { return { key: okeys[k], text: String(t) }; }),
        correctAnswer: okeys[ov.options.indexOf(ov.answer)],
        steps: ov.explanation ? [String(ov.explanation)] : [], hints: [], isVariant: true,
        fromBank: false, fading: false
      };
    }
    var pool = pkg.questions.filter(function (q) {
      return q.id !== src.id && q.knowledgePoint === kp && q.type === src.type &&
        Array.isArray(q.options) && q.options.length >= 2 && q.answer &&
        q.options.indexOf(q.answer) !== -1 && !q.groupId && !q.figureSvg &&
        !FIGURE_RE.test(q.question || "");
    });
    if (!pool.length) { return null; }
    var i = ((item.errorCount || 0) + (item.correctCount || 0)) % pool.length;
    var q = pool[i];
    var keys = ["A", "B", "C", "D", "E", "F", "G"];
    var options = q.options.map(function (t, k) { return { key: keys[k], text: String(t) }; });
    return {
      id: item.id, questionId: q.id, subject: item.subject,
      question: q.question, options: options, correctAnswer: keys[q.options.indexOf(q.answer)],
      steps: q.explanation ? [String(q.explanation)] : [], hints: [], isVariant: true,
      fromBank: true, fading: false
    };
  }

  function variantFor(item) {
    var note = noteOf(item);
    var list = note && note.variants;
    if (!list || !list.length) { return bankVariantFor(item); }
    var i = ((item.errorCount || 0) + (item.correctCount || 0)) % list.length;
    var v = list[i];
    return {
      id: item.id, questionId: item.questionId + "__v" + (i + 1), subject: item.subject,
      question: v.question, options: v.options, correctAnswer: v.correctAnswer,
      steps: v.steps || [], hints: v.hints || [], isVariant: true,
      fading: list.some(function (x) { return x.hints && x.hints.length; })
    };
  }

  /* 2026-11-08 漸進撤除鷹架：類題作答前可展開的提示（第 1 題骨架、第 2 題第一步、
     第 3 題沒有）。預設收合，想先自己算的學生不會被提示干擾。 */
  function hintBlock(variant) {
    if (!variant || !variant.hints || !variant.hints.length) {
      return variant && variant.fading ? el("p", { class: "wb-variant__no-hint", text: "這題沒有提示，試著自己完整算一次。" }) : null;
    }
    return el("details", { class: "wb-variant__hints" }, [
      el("summary", { text: "需要提示嗎？（" + variant.hints.length + " 行）" }),
      el("ul", {}, variant.hints.map(function (h) { return el("li", {}, [mathInline(h)]); }))
    ]);
  }

  /* 類題作答後的結果卡（顯示在題目詳解最上方）。 */
  function variantResultBlock(practice, onAgain) {
    var v = practice.variant;
    var again = el("button", { type: "button", class: "wb-detail__btn wb-detail__btn--ghost" }, [
      el("span", { html: AHS.Icons.refresh() }), el("span", { text: "再做一題類題" })
    ]);
    again.addEventListener("click", onAgain);
    return el("div", { class: "wb-variant-result " + (practice.wasCorrect ? "is-correct" : "is-wrong") }, [
      el("p", { class: "wb-variant-result__verdict", text: practice.wasCorrect ? "類題答對了！" : "類題答錯了，再看一次重點整理。" }),
      el("p", { class: "wb-variant-result__q", text: "類題：" + v.question }),
      el("p", { class: "wb-variant-result__ans", text: "你的答案 " + answerLabel(v, practice.selectedKey) + "｜正確答案 " + answerLabel(v, v.correctAnswer) +
        "（" + ((v.options.filter(function (o) { return o.key === v.correctAnswer; })[0] || {}).text || "") + "）" }),
      v.steps.length ? stepList(v.steps) : null,
      el("div", { class: "wb-detail__actions" }, [again])
    ]);
  }

  /* 2026-11-08 錯誤類型：觀念／計算／審題／記憶。多選題取第一個有標示的選項。 */
  var ERROR_TYPES = { "觀念": 1, "計算": 1, "審題": 1, "記憶": 1 };
  function errorTypeOf(note, picked) {
    var map = note && note.errorType;
    if (!map) { return ""; }
    var keys = picked.length > 1 ? picked.split("") : [picked];
    for (var i = 0; i < keys.length; i++) {
      if (ERROR_TYPES[map[keys[i]]]) { return map[keys[i]]; }
    }
    return "";
  }

  function noteSection(title, mod, children) {
    return el("section", { class: "wb-note__section wb-note__section--" + mod }, [
      el("h3", { class: "wb-note__heading", text: title })
    ].concat(children));
  }

  /* 2026-11-12（使用者需求：不再用 AI 產生重點整理，直接用錯題本身的詳解，並呈現得
     更詳盡）: 沒有重點整理筆記、也沒有詳解補強（AHS.ExplanationSupplement）的錯題，
     把這一題自己的資料整理成一張「詳解」卡：作答分析（選了什麼、正確是什麼；多選題
     列出選對／多選／漏選）→ 詳解逐點列出 → 課本出處與命題說明。內容全部取自這一題
     的選項與 explanation，不呼叫 AI、不新增任何文字；原文仍可在下方「原始詳解」看到。 */
  function splitExplanation(text) {
    var src = String(text || "").trim();
    var out = { remark: "", source: "", points: [] };
    var m = src.match(/^[（(]([^（）()]*命題[^（）()]*)[）)]\s*/);
    if (m) { out.remark = m[1]; src = src.slice(m[0].length); }
    m = src.match(/^(課本\s*p\.[^：:。]{0,40})[：:]\s*/);
    if (m) { out.source = m[1].trim(); src = src.slice(m[0].length); }
    /* 一句一點：在括號外的句號、分號、換行處分開（括號裡的補充說明不拆）。 */
    var depth = 0, buf = "";
    function flush() { if (buf.trim()) { out.points.push(buf.trim()); } buf = ""; }
    src.split("").forEach(function (c) {
      if (depth === 0 && (c === "。" || c === "；" || c === "\n")) { flush(); return; }
      if (c === "（" || c === "(") { depth++; }
      if (c === "）" || c === ")") { depth = Math.max(0, depth - 1); }
      buf += c;
    });
    flush();
    return out;
  }

  function answerAnalysis(item) {
    var opts = displayOptions(item);
    var kind = kindOfItem(item);
    if (!opts.length || kind === "self") { return []; }
    function names(test) {
      return opts.filter(test).map(function (o) { return o.label + "「" + o.text + "」"; }).join("、");
    }
    function line(title, text) { return text ? title + text : null; }
    var correct = function (o) { return isCorrectKey(item, o.key); };
    var picked = function (o) { return isPickedKey(item, o.key); };
    if (!item.yourAnswer) { return ["這一題當時沒有作答", line("正確答案：", names(correct))].filter(Boolean); }
    if (kind === "multi") {
      return [
        line("選對了：", names(function (o) { return correct(o) && picked(o); })),
        line("多選了：", names(function (o) { return picked(o) && !correct(o); })),
        line("漏選了：", names(function (o) { return correct(o) && !picked(o); }))
      ].filter(Boolean);
    }
    return [
      line("你選了：", names(function (o) { return picked(o) && !correct(o); })),
      line("正確答案：", names(correct))
    ].filter(Boolean);
  }

  function explainBlock(item) {
    if (window.AHS && AHS.ExplanationSupplement && AHS.ExplanationSupplement.find(item)) { return null; }
    var analysis = answerAnalysis(item);
    var parts = splitExplanation(item.explanation);
    if (!analysis.length && !parts.points.length) { return null; }
    return el("div", { class: "wb-note wb-note--explain", "aria-label": "詳解" }, [
      el("div", { class: "wb-note__head" }, [
        el("h2", { class: "wb-note__title", text: "詳解" }),
        parts.source ? el("span", { class: "wb-note__basis", text: "出處：" + parts.source }) : null
      ]),
      analysis.length ? noteSection("作答分析", "why", [
        el("ul", { class: "wb-note__traps" }, analysis.map(function (t) { return el("li", { text: t }); }))
      ]) : null,
      parts.points.length ? noteSection("重點說明", "steps", [
        el("ol", { class: "wb-note__steps" }, parts.points.map(function (t) {
          return el("li", { class: "wb-note__step" }, [el("span", { class: "wb-note__step-result", text: t })]);
        }))
      ]) : null,
      parts.remark ? el("p", { class: "wb-note__step-note", text: parts.remark }) : null
    ]);
  }

  function noteBlock(item) {
    var note = noteOf(item);
    if (!note) { return null; }
    var section = noteSection;
    function list(tag, items, cls) {
      return el(tag, { class: cls }, (items || []).map(function (t) { return el("li", { text: t }); }));
    }
    var picked = String(item.yourAnswer || "").replace(/[()（）\s]/g, "");
    var whyText = note.whyWrong && (note.whyWrong[picked] ||
      (picked.length > 1 ? picked.split("").map(function (k) { return note.whyWrong[k]; }).filter(Boolean).join("　") : ""));
    var refs = (note.references || []).map(function (r) {
      return el("li", { class: "wb-note__ref" }, [
        el("span", { class: "wb-note__ref-kind", text: r.kind || "資料" }),
        el("a", { class: "wb-note__ref-link", href: r.url, target: "_blank", rel: "noopener noreferrer", text: r.title }),
        el("span", { class: "wb-note__ref-source", text: r.source || "" })
      ]);
    });
    return el("div", { class: "wb-note", "aria-label": "重點整理" }, [
      el("div", { class: "wb-note__head" }, [
        el("h2", { class: "wb-note__title", text: "重點整理" }),
        note.basis ? el("span", { class: "wb-note__basis", text: note.basis }) : null
      ]),
      el("p", { class: "wb-note__key", text: note.keyPoint }),
      whyText ? section("你選 " + answerLabel(item, item.yourAnswer) + "，錯在哪", "why", [
        errorTypeOf(note, picked) ? el("span", { class: "wb-note__errtype", text: errorTypeOf(note, picked) + "錯誤" }) : null,
        el("p", { class: "wb-note__text", text: whyText })
      ]) : null,
      note.formulas && note.formulas.length ? section("要記的公式", "formula", [
        el("ul", { class: "wb-note__formulas" }, note.formulas.map(function (f) { return el("li", {}, [mathInline(f)]); }))
      ]) : null,
      note.steps && note.steps.length ? section("逐步詳解", "steps", [stepList(note.steps)]) : null,
      note.traps && note.traps.length ? section("易錯提醒", "traps", [list("ul", note.traps, "wb-note__traps")]) : null,
      refs.length ? section("延伸閱讀（網路資源）", "refs", [el("ul", { class: "wb-note__refs" }, refs)]) : null
    ]);
  }

  function renderDetail(item, status, toggleFavorite, onReviewSubmit, autoStartReview, onReviewCenterChange, onDelete, practice) {
    var subj = AHS.Subjects[item.subject];
    var isCorrectNow = item.yourAnswer === item.correctAnswer;

    /* AI-127: wrong_book didn't originally have an `options` column at
       all — AI-152 added one (supabase/migrations/20260819000002_wrong_
       book_options.sql), so pullFromRepository() now really carries it
       for a record synced/pulled since. resolveOptions() covers the
       remaining gap for a record from before that (see its own header),
       falling back to [] (never fabricated) only when genuinely
       unresolvable — an empty option list renders honestly empty instead
       of crashing (which previously aborted the whole Detail Panel +
       Question List render before either could mount). */
    var itemOptions = displayOptions(item);
    var options = itemOptions.length ? el("ol", { class: "wb-detail__options" },
      itemOptions.map(function (o) {
        var mods = "";
        if (isCorrectKey(item, o.key)) { mods += " is-correct"; }
        if (isPickedKey(item, o.key) && !isCorrectKey(item, o.key)) { mods += " is-wrong"; }
        return el("li", { class: "wb-detail__option" + mods }, [
          el("span", { class: "wb-detail__option-key", text: o.label }),
          el("span", { class: "wb-detail__option-text", text: o.text })
        ]);
      })) : null;

    /* WB-003 (renamed from 標記知識點): 加入重點整理 — adds/removes this
       question's Knowledge Point from the session-scoped Review Center
       collection (WS-004). No Runtime field exists for this; see the
       Review Center comment above for why it's session-scoped. */
    var kpInCenter = isInReviewCenter(item.knowledgePoint);
    var kpTagBtn = el("button", {
      type: "button", class: "wb-detail__tag-btn" + (kpInCenter ? " is-on" : ""),
      "aria-pressed": kpInCenter ? "true" : "false"
    }, [
      el("span", { html: AHS.Icons.bookmark() }),
      el("span", { class: "wb-detail__tag-btn-label", text: kpInCenter ? "已加入重點整理" : "加入重點整理" })
    ]);
    kpTagBtn.addEventListener("click", function () {
      var nowOn = toggleReviewCenter(item.knowledgePoint);
      kpTagBtn.setAttribute("aria-pressed", nowOn ? "true" : "false");
      kpTagBtn.classList.toggle("is-on", nowOn);
      kpTagBtn.querySelector(".wb-detail__tag-btn-label").textContent = nowOn ? "已加入重點整理" : "加入重點整理";
      if (onReviewCenterChange) { onReviewCenterChange(); }
    });

    /* WB-004: 重新練習 — Current Question -> Answer Again -> Auto Grade ->
       Update Wrong Count -> Refresh Detail -> Return Wrong Book, entirely
       in place (no page navigation). WB-007: the row's More Menu 開始複習
       triggers the exact same flow via autoStartReview below. */
    /* AI-127 hotfix: 立即重做 needs real option choices to be interactive
       at all (buildReviewInteraction() above) — a record pulled from
       Supabase (no options persisted) has none, so honestly disable the
       button with a real reason rather than opening an interaction with
       nothing to click. */
    var reviewBtn = el("button", {
      type: "button", class: "wb-detail__btn wb-detail__btn--primary",
      disabled: itemOptions.length || variantFor(item) ? null : "disabled",
      title: itemOptions.length || variantFor(item) ? (variantFor(item) ? "出一題同觀念的類題" : null) : "此題無選項資料，暫不支援立即重做"
    }, [
      el("span", { html: AHS.Icons.refresh() }),
      el("span", { text: variantFor(item) ? "做一題類題" : "立即重做" })
    ]);
    /* Sprint AI-122 AI-122-01: 立即重做 must be a real, honest reset — the
       previous attempt's own 你的答案／正確答案／詳解 (still showing the
       real correct answer and full explanation from BEFORE this re-do)
       stayed visible directly under the fresh interactive option list,
       defeating the entire point of "重做" (the student could just read
       the answer right below it). Hiding `.wb-detail__answers` and
       `.wb-detail__explain` for the duration of the interactive attempt
       — not deleting them, so they honestly return once
       onReviewSubmit()'s selectItem() re-render supplies this attempt's
       own real new answer/explanation — is the real, minimal fix. */
    function startReview() {
      var variant = variantFor(item);
      var interaction = buildReviewInteraction(variant || item, function (wasCorrect, selectedKey) {
        if (onReviewSubmit) { onReviewSubmit(item.id, wasCorrect, selectedKey, variant); }
      });
      if (variant) {
        interaction = el("div", { class: "wb-variant" }, [
          el("p", { class: "wb-variant__label", text: variant.fromBank ? "類似題練習（題庫中同觀念的另一題，不是原題）" : "類題練習（同觀念、不同數字，不是原題）" }),
          el("p", { class: "wb-detail__question", text: "題目：" + variant.question }),
          hintBlock(variant),
          interaction
        ]);
        ["wb-detail__question", "wb-detail__figure", "qref", "wb-variant-result"].forEach(function (cls) {
          var n = body.querySelector(":scope > ." + cls);
          if (n) { n.setAttribute("hidden", "hidden"); }
        });
      }
      var optionsEl = body.querySelector(".wb-detail__options");
      if (optionsEl) { optionsEl.parentNode.replaceChild(interaction, optionsEl); }
      else { body.insertBefore(interaction, body.querySelector(".wb-detail__answers")); }
      var answersEl = body.querySelector(".wb-detail__answers");
      if (answersEl) { answersEl.setAttribute("hidden", "hidden"); }
      var explainEl = body.querySelector(".wb-detail__explain");
      if (explainEl) { explainEl.setAttribute("hidden", "hidden"); }
      /* 2026-11-06: 重點整理也含答案，重做時一併隱藏，交卷後的重新渲染會帶回來。 */
      var noteEl = body.querySelector(".wb-note");
      if (noteEl) { noteEl.setAttribute("hidden", "hidden"); }
      reviewBtn.setAttribute("disabled", "disabled");
    }
    reviewBtn.addEventListener("click", startReview);

    /* WB-005: 加入最愛 — now calls the real toggleFavorite(id), the same
       shared function the row's own bookmark button uses, so Favorite
       Counter / Summary / Favorite Filter all refresh immediately. */
    var favBtn = el("button", {
      type: "button", class: "wb-detail__btn wb-detail__btn--ghost" + (item.bookmarked ? " is-on" : ""),
      "aria-pressed": item.bookmarked ? "true" : "false"
    }, [
      el("span", { html: AHS.Icons.heart() }),
      el("span", { class: "wb-detail__btn-label", text: item.bookmarked ? "已加入最愛" : "加入最愛" })
    ]);
    favBtn.addEventListener("click", function () {
      var nowOn = toggleFavorite(item.id);
      favBtn.classList.toggle("is-on", nowOn);
      favBtn.setAttribute("aria-pressed", nowOn ? "true" : "false");
      favBtn.querySelector(".wb-detail__btn-label").textContent = nowOn ? "已加入最愛" : "加入最愛";
    });

    /* AI Tutor Rule-Based Engine Phase 1: real entry point carrying this
       question's own real, local id (item.id — the only stable way
       AHS.TutorEngine can resolve back to this exact WrongBookRuntime
       record on tutor.html) via AHS.PlatformContext.toQuery(), the same
       shared Context every other cross-page link already uses (never a
       second, ad-hoc query-string builder).
       Sprint AI-138: gated behind the same real showTutorSuggestions
       toggle AiTutorHomeCard/TutorContextTip already honor (now default
       false — AI Tutor has no real API connected yet) — null here, then
       filtered out of wb-detail__actions below, instead of a second,
       ad-hoc "hidden" flag. */
    var askTutorLink = (AHS.SettingsRuntime && typeof AHS.SettingsRuntime.get === "function" &&
        AHS.SettingsRuntime.get().showTutorSuggestions === false) ? null : el("a", {
      class: "wb-detail__btn wb-detail__btn--ghost",
      href: "tutor.html" + (AHS.PlatformContext ? AHS.PlatformContext.toQuery({ questionId: item.id }) : "")
    }, [
      el("span", { html: AHS.Icons.tutor() }),
      el("span", { text: "問學習助教" })
    ]);

    /* AI-128（知識弱點排版重新設計）: 錯誤次數／正確次數獨立成一列明顯的
       統計區塊，取代過去混在「你的答案／正確答案／錯誤次數」三欄裡、不易
       一眼看出的舊排版 — 直接對應使用者需求「秀出本題目一共錯誤幾次，
       正確幾次」。correctCount 是 WrongBookRuntime 這次新增的真實累計
       欄位（見該檔 recordRetry() 的註解），不是借用 correctStreak。 */
    var statsBlock = el("div", { class: "wb-detail__stats" }, [
      el("div", { class: "wb-detail__stat wb-detail__stat--wrong" }, [
        el("strong", { class: "wb-detail__stat-value", text: String(item.errorCount || 0) }),
        el("span", { class: "wb-detail__stat-label", text: "錯誤次數" })
      ]),
      el("div", { class: "wb-detail__stat wb-detail__stat--correct" }, [
        el("strong", { class: "wb-detail__stat-value", text: String(item.correctCount || 0) }),
        el("span", { class: "wb-detail__stat-label", text: "正確次數" })
      ])
    ]);

    /* AI-128: 詳解預設收合，「當點選本題目時，才展開詳解」— 點擊本題目
       只展開題目本身的作答資訊（題目／選項／你的答案），詳解本身要再點一次
       這顆按鈕才會展開，避免右側一開始就是一整片文字牆。 */
    var explainToggle = el("button", {
      type: "button", class: "wb-detail__explain-toggle", "aria-expanded": "false"
    }, [
      el("span", { class: "wb-detail__explain-toggle-label", text: "詳解" }),
      el("span", { class: "wb-detail__explain-chevron", html: AHS.Icons.chevronRight() })
    ]);
    /* 2026-10-01 數學詳解補強: richer worked solution with figures when one
       exists (AHS.ExplanationSupplement, matched by questionId or, for old
       records, the question text), else the original text as before. */
    var richExplain = (window.AHS && AHS.ExplanationSupplement) ? AHS.ExplanationSupplement.render(item, item.explanation) : null;
    var explainText = richExplain
      ? el("div", { class: "wb-detail__explain-text wb-detail__explain-text--rich", hidden: "hidden" }, [richExplain])
      : el("p", { class: "wb-detail__explain-text", text: item.explanation, hidden: "hidden" });
    explainToggle.addEventListener("click", function () {
      var isOpen = explainToggle.getAttribute("aria-expanded") === "true";
      explainToggle.setAttribute("aria-expanded", isOpen ? "false" : "true");
      explainToggle.classList.toggle("is-open", !isOpen);
      if (isOpen) { explainText.setAttribute("hidden", "hidden"); }
      else { explainText.removeAttribute("hidden"); }
    });

    /* 2026-11-06: 複習完成 → 刪除這一題的重點（軟刪除，見
       WrongBookRuntime.remove()）。之後再答錯會自動回到知識弱點。 */
    var deleteBtn = onDelete ? el("button", {
      type: "button", class: "wb-detail__btn wb-detail__btn--danger"
    }, [
      el("span", { html: AHS.Icons.check ? AHS.Icons.check() : "" }),
      el("span", { text: "複習完成，刪除" })
    ]) : null;
    if (deleteBtn) {
      deleteBtn.addEventListener("click", function () {
        if (!window.confirm("確定複習完成、要從知識弱點刪除這一題嗎？\n之後若再答錯，這一題會自動回到知識弱點。")) { return; }
        onDelete(item.id);
      });
    }

    var note = noteBlock(item) || explainBlock(item);
    if (note) { explainToggle.querySelector(".wb-detail__explain-toggle-label").textContent = "原始詳解"; }

    var body = el("div", { class: "wb-detail__body" + (note ? " has-note" : "") }, [
      el("div", { class: "wb-detail__head" }, [
        el("h2", { class: "wb-detail__title", text: "題目詳解" }),
        kpTagBtn
      ]),
      /* Sprint AI-122 AI-122-04: 教材資訊（item.title／item.chapter）不再
         顯示於左側題目列表（避免重複，見 questionRow），改保留於此
         Detail Panel 自己的 Header 區塊 — 唯一顯示教材資訊的位置。 */
      el("div", { class: "wb-detail__tags" }, [
        chip(item.subject),
        el("span", { class: "wb-detail__material", text: item.title }),
        el("span", { class: "wb-detail__chapter", text: chapterLabel(item) || item.chapter }),
        diffTag(deriveDifficulty(item)),
        el("span", { class: "wb-detail__status" }, [statusTag(getMasteryStatus(item.correctStreak))])
      ]),
      statsBlock,
      groupContextBlock(item),
      el("p", { class: "wb-detail__question", text: "題目：" + item.question }),
      (window.AHS && AHS.QuestionReference ? AHS.QuestionReference.node(item) : null),
      /* Sprint AI-147/AI-148（使用者需求：題目附圖，含舊紀錄補圖）:
         resolveFigureSvg() falls back to js/data/TeachingMaterialData.js
         when this record predates figureSvg — see its own header above. */
      resolveFigureSvg(item) ? el("div", { class: "wb-detail__figure", html: resolveFigureSvg(item) }) : null,
      options,
      el("div", { class: "wb-detail__answers" }, [
        el("div", { class: "wb-detail__answer" }, [
          el("span", { class: "wb-detail__answer-label", text: "你的答案" }),
          answerBadges(item, item.yourAnswer, false, isCorrectNow)
        ]),
        el("div", { class: "wb-detail__answer" }, [
          el("span", { class: "wb-detail__answer-label", text: "正確答案" }),
          answerBadges(item, item.correctAnswer, true, true)
        ])
      ]),
      el("div", { class: "wb-detail__kp" }, [
        el("span", { class: "wb-detail__kp-label", text: "知識點" }),
        el("span", { class: "wb-detail__kp-chip", text: item.knowledgePoint })
      ]),
      note,
      el("div", { class: "wb-detail__explain" }, [explainToggle, explainText]),
      el("div", { class: "wb-detail__actions" }, [reviewBtn, favBtn, askTutorLink, deleteBtn].filter(Boolean))
    ]);
    if (practice && practice.variant) {
      body.insertBefore(variantResultBlock(practice, startReview), body.querySelector(".wb-detail__stats"));
    }

    if (autoStartReview && (itemOptions.length || variantFor(item))) { startReview(); }
    return { el: body, favBtn: favBtn };
  }

  /* AI-129（知識弱點排版重新設計）: 題目詳解改為點擊題目後才彈出的 Modal
     （取代原本常駐右側 30/70 的 Detail Panel），呼應使用者需求「點選題目
     後，再彈出『題目詳解』視窗」。沿用 js/ui/MaterialPreview.js 已建立的
     overlay/panel/close 慣例（同一個 role="dialog" aria-modal="true"、
     背景點擊關閉、右上角 X 關閉），不是重新發明一套彈窗機制。
     openDetailModal(bodyEl, ariaLabel, onClose) — onClose 在「任何」關閉
     途徑（X／背景點擊／Escape）都會真實觸發一次，呼叫端用它同步清空自己
     的選取狀態，永遠不會有「面板顯示過期資料」的問題。 */
  function openDetailModal(bodyEl, ariaLabel, onClose) {
    var overlay = el("div", {
      class: "wb-modal__overlay", role: "dialog", "aria-modal": "true",
      "aria-label": ariaLabel || "題目詳解"
    });
    var bodyWrap = el("div", { class: "wb-modal__body" }, [bodyEl]);
    function close() {
      if (overlay.parentNode) { overlay.parentNode.removeChild(overlay); }
      document.removeEventListener("keydown", onKeydown);
      if (onClose) { onClose(); }
    }
    function onKeydown(ev) { if (ev.key === "Escape") { close(); } }
    document.addEventListener("keydown", onKeydown);
    overlay.addEventListener("click", function (ev) { if (ev.target === overlay) { close(); } });
    var closeX = el("button", {
      type: "button", class: "wb-modal__close", "aria-label": "關閉", html: AHS.Icons.filterX()
    });
    closeX.addEventListener("click", close);
    var panel = el("div", { class: "card wb-modal__panel" }, [closeX, bodyWrap]);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    return {
      close: close,
      setBody: function (nextBodyEl) {
        bodyWrap.innerHTML = "";
        bodyWrap.appendChild(nextBodyEl);
      }
    };
  }

  /* Master-detail body (filter bar + row list + detail modal) — sourced
     from AHS.WrongBookRuntime.list() instead of AHS.AppConfig.wrongBook.
     `data` still supplies page copy (title/subtitle/bannerTip) and filter
     dropdown option labels only.
     onFavoriteOnlyChange(isOn) — optional callback so a caller outside this
     function (the Header's 我的最愛 button, built separately in create())
     can stay visually in sync with the Favorite Filter chip. */
  /* ---- 各科弱點總覽（2026-12-15 Stanley：「每次錯誤除了要有複習內容之外，也必須
     以月考範圍來加以彙整，讓孩子知道各科弱點在哪，加強練習」「需以月考範圍來加以分類」）。
     依月考範圍（第一／二／三次月考，取自 AHS.ExamPeriod）分頁，每個範圍內再依科目、
     單元（章節標籤）彙整：未精熟題數最多的單元排最前面、標「最弱」，每個單元都有
     「看詳解」與「重做」兩個動作。「做完要看詳解、錯題重做」是 Stanley 指定要放進
     知識弱點的學習規則，固定顯示在最上方。全部由現有錯題紀錄即時計算，不新增儲存欄位。 */
  var LEARNING_RULE = "做完要看詳解、錯題重做：先看詳解弄懂為什麼錯，再把錯題重做，連續答對 3 次才算精熟。";
  var OTHER_UNIT = "其他單元";

  function weakOverview(h) {
    var options = AHS.ExamPeriod ? AHS.ExamPeriod.workspaceOptions() : [];
    var scopeNow = AHS.ExamPeriod && AHS.ExamPeriod.scopeOption ? AHS.ExamPeriod.scopeOption() : null;
    var tabId = scopeNow ? scopeNow.id : (options[0] ? options[0].id : "all");
    var subjectOrder = Object.keys(AHS.Subjects || {});

    var tabsEl = el("div", { class: "wb-weak__tabs", role: "group", "aria-label": "月考範圍" });
    var bodyEl = el("div", { class: "wb-weak__body" });
    var topEl = el("p", { class: "wb-weak__top", hidden: "hidden" });
    var wrap = el("section", { class: "card wb-weak", "aria-label": "各科弱點（依月考範圍）" }, [
      el("div", { class: "wb-weak__head" }, [
        el("h2", { class: "wb-weak__title", text: "各科弱點" }),
        el("span", { class: "wb-weak__hint", text: "依月考範圍彙整，未精熟最多的單元排最前面" })
      ]),
      el("p", { class: "wb-weak__rule", role: "note" }, [
        el("strong", { text: "學習規則：" }),
        el("span", { text: LEARNING_RULE })
      ]),
      tabsEl,
      topEl,
      bodyEl
    ]);

    function periodOf(item) { return AHS.ExamPeriod ? AHS.ExamPeriod.ofWrongItem(item) : null; }
    function activePairs() { return h.getPairs().filter(function (p) { return !p.item.archived; }); }
    function inTab(p, id) {
      if (id === "all") { return true; }
      var pe = periodOf(p.item);
      return id === "none" ? !pe : (!!pe && pe.id === id);
    }

    function tabList(pairs) {
      var tabs = options.map(function (o) { return { id: o.id, label: o.label }; });
      if (pairs.some(function (p) { return !periodOf(p.item); }) && tabs.length) {
        tabs.push({ id: "none", label: "未歸類月考" });
      }
      tabs.push({ id: "all", label: "全部" });
      return tabs;
    }

    /* 回傳 [{ subject, weak, total, units: [{ label, weak, total, weakItems }] }] */
    function aggregate(pairs) {
      var bySubject = {};
      pairs.filter(function (p) { return inTab(p, tabId); }).forEach(function (p) {
        var k = p.item.subject || "";
        var unit = chapterLabel(p.item) || OTHER_UNIT;
        var sub = bySubject[k] || (bySubject[k] = { subject: k, weak: 0, total: 0, units: {} });
        var u = sub.units[unit] || (sub.units[unit] = { label: unit, weak: 0, total: 0, weakPairs: [] });
        u.total += 1; sub.total += 1;
        if (getMasteryStatus(p.item.correctStreak) !== "已精熟") { u.weak += 1; sub.weak += 1; u.weakPairs.push(p); }
      });
      return Object.keys(bySubject).map(function (k) {
        var sub = bySubject[k];
        sub.units = Object.keys(sub.units).map(function (n) { return sub.units[n]; })
          .sort(function (a, b) { return (b.weak - a.weak) || (b.total - a.total) || a.label.localeCompare(b.label); });
        sub.units.forEach(function (u) {
          u.weakPairs.sort(function (a, b) { return (b.item.errorCount || 0) - (a.item.errorCount || 0); });
        });
        return sub;
      }).sort(function (a, b) {
        var ra = subjectOrder.indexOf(a.subject), rb = subjectOrder.indexOf(b.subject);
        return ((ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb));
      });
    }

    function unitRow(u, isWorst) {
      var pct = u.total ? Math.round(u.weak / u.total * 100) : 0;
      var actions = [];
      if (u.weak > 0) {
        var look = el("button", { type: "button", class: "wb-weak__btn", "data-act": "look" }, [el("span", { text: "看詳解" })]);
        look.addEventListener("click", function () { h.onDetail(u.weakPairs[0]); });
        var redo = el("button", { type: "button", class: "wb-weak__btn wb-weak__btn--primary", "data-act": "redo" }, [el("span", { text: "重做 " + u.weak + " 題" })]);
        redo.addEventListener("click", function () { h.onReview(u.weakPairs.map(function (p) { return p.item; })); });
        actions = [look, redo];
      } else {
        actions = [el("span", { class: "wb-weak__done", text: "已全部精熟" })];
      }
      return el("li", { class: "wb-weak__unit" + (isWorst ? " is-worst" : ""), "data-weak": String(u.weak) }, [
        el("div", { class: "wb-weak__unit-main" }, [
          el("span", { class: "wb-weak__unit-name", text: u.label }),
          isWorst ? el("span", { class: "wb-weak__flag", text: "最弱" }) : null,
          el("span", { class: "wb-weak__unit-count", text: "未精熟 " + u.weak + "／共 " + u.total + " 題" })
        ].filter(Boolean)),
        el("div", { class: "wb-weak__bar", "aria-hidden": "true" }, [el("span", { style: "width:" + pct + "%" })]),
        el("div", { class: "wb-weak__unit-actions" }, actions)
      ]);
    }

    function render() {
      var pairs = activePairs();
      /* 分頁 */
      tabsEl.innerHTML = "";
      tabList(pairs).forEach(function (t) {
        var n = pairs.filter(function (p) { return inTab(p, t.id); }).length;
        var b = el("button", {
          type: "button", class: "wb-weak__tab" + (t.id === tabId ? " is-on" : ""),
          "aria-pressed": t.id === tabId ? "true" : "false", "data-period": t.id
        }, [el("span", { text: t.label }), el("span", { class: "wb-weak__tab-n", text: String(n) })]);
        b.addEventListener("click", function () {
          tabId = t.id;
          h.onPeriod(t.id === "all" ? "全部月考範圍" : (t.id === "none" ? "全部月考範圍" : t.label));
          render();
        });
        tabsEl.appendChild(b);
      });
      /* 內容 */
      bodyEl.innerHTML = "";
      var groups = aggregate(pairs);
      var worst = [];
      groups.forEach(function (g) { g.units.forEach(function (u) { if (u.weak > 0) { worst.push({ g: g, u: u }); } }); });
      worst.sort(function (a, b) { return b.u.weak - a.u.weak; });
      if (worst.length) {
        topEl.removeAttribute("hidden");
        topEl.textContent = "最需要加強：" + worst.slice(0, 3).map(function (w) {
          var subj = (AHS.Subjects || {})[w.g.subject];
          return (subj ? subj.name : "未分類") + "・" + w.u.label + "（未精熟 " + w.u.weak + " 題）";
        }).join("；");
      } else {
        topEl.setAttribute("hidden", "hidden");
      }
      if (!groups.length) {
        bodyEl.appendChild(el("p", { class: "wb-weak__empty", text: "這個月考範圍目前沒有錯題。" }));
        return;
      }
      groups.forEach(function (g) {
        var subj = (AHS.Subjects || {})[g.subject] || { name: "未分類", hex: "#6b7280" };
        var worstUnit = g.units[0] && g.units[0].weak > 0 && g.units.length > 1 ? g.units[0] : null;
        bodyEl.appendChild(el("div", { class: "wb-weak__subject", "data-subject": g.subject || "", style: "--wb-group-color:" + subj.hex }, [
          el("div", { class: "wb-weak__subject-head" }, [
            el("span", { class: "wb-list__group-dot", "aria-hidden": "true" }),
            el("span", { class: "wb-weak__subject-name", text: subj.name }),
            el("span", { class: "wb-weak__subject-count", text: "未精熟 " + g.weak + "／共 " + g.total + " 題" })
          ]),
          el("ul", { class: "wb-weak__units" }, g.units.map(function (u) { return unitRow(u, u === worstUnit); }))
        ]));
      });
    }

    render();
    return { el: wrap, refresh: render };
  }

  function buildMasterDetail(data, runtimeItems, runtime, status, summary, onFavoriteOnlyChange, onReviewCenterChange) {
    var currentModal = null;
    var currentRow = null;
    var currentDetailItemId = null;
    var currentDetailFavBtn = null;

    /* showDetailBody(bodyEl) — AI-129: opens the 題目詳解 Modal on the
       first call, then re-uses the SAME modal (setBody) for every
       subsequent call while it's still open (e.g. onReviewSubmit()'s own
       re-render after answering, or the multi-step Review Session's
       renderStep()/renderResult() below) — never stacks a second modal
       on top of an already-open one. */
    function showDetailBody(bodyEl) {
      if (currentModal) { currentModal.setBody(bodyEl); return; }
      currentModal = openDetailModal(bodyEl, "題目詳解", function () {
        currentModal = null;
        if (currentRow) { currentRow.classList.remove("is-active"); currentRow = null; }
        currentDetailItemId = null;
        currentDetailFavBtn = null;
      });
    }

    function selectItem(item, row, autoStartReview, practice) {
      if (currentRow) { currentRow.classList.remove("is-active"); }
      if (row) { row.classList.add("is-active"); currentRow = row; }
      currentDetailItemId = item.id;
      var detail = renderDetail(item, status, toggleFavorite, onReviewSubmit, autoStartReview, onReviewCenterChange, runtime.readOnly ? null : deleteItem, practice);
      currentDetailFavBtn = detail.favBtn;
      showDetailBody(detail.el);
    }

    function getPairById(id) {
      return pairs.filter(function (p) { return p.item.id === id; })[0];
    }

    /* Refreshes a row's own difficulty / wrong-count / last-error / status
       chips in place after a review result — used by both the single-
       question flow (WB-004) and the batch Review Mode (WB-008). */
    function refreshRowChips(pair) {
      var diffCol = pair.row.querySelector(".wb-row__col--diff");
      if (diffCol) {
        diffCol.innerHTML = "";
        diffCol.appendChild(diffTag(deriveDifficulty(pair.item)));
      }
      var wrongCountEl = pair.row.querySelector(".wb-row__count--wrong");
      if (wrongCountEl) { wrongCountEl.textContent = "錯 " + pair.item.errorCount + " 次"; }
      var correctCountEl = pair.row.querySelector(".wb-row__count--correct");
      if (correctCountEl) { correctCountEl.textContent = "對 " + (pair.item.correctCount || 0) + " 次"; }
      var dateEl = pair.row.querySelector(".wb-row__date");
      if (dateEl) { dateEl.textContent = pair.item.lastError; }
      var statusSlot = pair.row.querySelector(".wb-row__status");
      if (statusSlot) {
        statusSlot.innerHTML = "";
        statusSlot.appendChild(statusTag(getMasteryStatus(pair.item.correctStreak)));
      }
    }

    /* WB-004 core: Answer Again -> Auto Grade -> Update Wrong Count ->
       real mastery tracking (AI-610) -> row chips refresh -> Summary
       refresh. Wrong re-answers use runtime.sync() (existing API) with
       the SAME questionId, which bumps errorCount/lastError in place
       rather than creating a duplicate record. Correct re-answers now
       call runtime.recordRetry() (Sprint AI-111 AI-610, additive) so
       progress toward 已精熟 is real and persisted, not session-local —
       AHS.StatisticsRuntime and 複習中心 read this same real field.
       Shared by both the single-question flow and the batch Review Mode
       (WB-008). */
    /* isVariant: 作答的是類題（見 variantFor()）——對錯照樣計入，但原題的
       「你的答案」維持學生當初的作答，不被類題的選項代號覆蓋。 */
    function applyReviewResult(itemId, wasCorrect, selectedKey, isVariant) {
      var pair = getPairById(itemId);
      if (!pair) { return null; }
      if (isVariant) { selectedKey = pair.item.yourAnswer; }
      if (!wasCorrect) {
        var touched = runtime.sync({
          subject: pair.item.subject, title: pair.item.title, chapter: pair.item.chapter,
          wrong: [{
            questionId: pair.item.questionId, knowledgePoint: pair.item.knowledgePoint,
            text: pair.item.question, options: resolveOptions(pair.item),
            yourAnswer: selectedKey, correctAnswer: pair.item.correctAnswer,
            explanation: pair.item.explanation
          }]
        });
        if (touched && touched[0]) {
          var updated = touched[0];
          Object.keys(updated).forEach(function (k) { pair.item[k] = updated[k]; });
        }
      } else if (!isVariant) {
        pair.item.yourAnswer = selectedKey;
      }
      if (typeof runtime.recordRetry === "function") {
        var retried = runtime.recordRetry(itemId, wasCorrect);
        if (retried) { Object.keys(retried).forEach(function (k) { pair.item[k] = retried[k]; }); }
      }
      /* Sprint AI-121: same real correct/wrong knowledge-point signal
         AHS.ReviewRuntime.answerCurrent() records — this file has its
         own, separate WrongBook-page retry flow (WB-004/WB-008), not a
         call through ReviewRuntime, so it must feed
         AHS.KnowledgeMasteryRuntime itself too. */
      if (AHS.KnowledgeMasteryRuntime && typeof AHS.KnowledgeMasteryRuntime.recordAttempt === "function") {
        AHS.KnowledgeMasteryRuntime.recordAttempt(pair.item.knowledgePoint, wasCorrect, pair.item.subject, pair.item.materialId, pair.item.questionId);
      }
      refreshRowChips(pair);
      if (summary && summary.refresh) { summary.refresh(runtime.list()); }
      if (weakPanel) { weakPanel.refresh(); }
      return pair;
    }

    /* WB-004: single-question review, triggered from the Detail Panel's
       重新練習 (and, via autoStartReview, the row's More Menu 開始複習,
       WB-007). Refreshes the Detail Panel in place — "Return Wrong Book"
       is automatic since we never navigated away. */
    function onReviewSubmit(itemId, wasCorrect, selectedKey, variant) {
      var pair = applyReviewResult(itemId, wasCorrect, selectedKey, !!variant);
      if (pair) {
        selectItem(pair.item, pair.row, false, variant ? { variant: variant, wasCorrect: wasCorrect, selectedKey: selectedKey } : null);
        applyView();
      }
    }

    /* WS-003: three distinct behaviors, no duplicated functionality —
       - 查看詳情: selectItem() only, no review at all.
       - 立即重做 (WB-004): single question, inline re-answer, refreshes
         the Detail Panel directly, NO Review Session / Result screen.
       - 開始複習 (WB-007) and 全部重新複習 (WB-008/WS-004) both create a
         Review SESSION (progress indicator -> ... -> Review Result
         screen) via this same startReviewSession(); they differ only in
         queue size: 開始複習 = [this one question], 全部重新複習 = the
         current filtered Question List. Filter state (WS-003) is never
         touched by this flow. */
    function startReviewSession(queue) {
      /* Sprint AI-114 AI-902: 全部重新複習 (no explicit queue passed) only
         reviews 尚未精熟 items — a specific row's own 開始複習/立即重做
         (explicit single-item queue) is a deliberate per-item choice and
         stays untouched. */
      queue = queue || getVisibleItems().filter(function (it) { return getMasteryStatus(it.correctStreak) !== "已精熟"; });
      if (queue.length === 0) { return; }
      var index = 0;
      var results = { total: queue.length, correct: 0, wrong: 0, newlyMastered: 0 };

      /* EO-S7.0-003 · Review → Submit → WrongBook 更新（單一路徑）：
         複習作答結果同步回 v1.0 WrongBookSession —— 一律經
         WrongBookGenerator Interface，絕不直接操作 Session。
         規則（決定性，非 AI）：
           答對 → masteryLevel 沿固定階梯升一級
                  new → learning → reviewing → mastered
           答錯 → Generator.add()（同一 Duplicate Rule：wrongCount+1、
                  降回 new、firstWrongAt 不覆蓋）
         兩者皆同步更新 Review Queue（priority = wrongCount；
         nextReviewAt 維持既值/null —— 本 Sprint 不排程）。
         查無對應 v1.0 記錄（legacy 資料）則安靜略過。 */
      function syncV1OnReviewResult(item, wasCorrect, selectedKey) {
        var session = AHS.WrongBookSession, gen = AHS.WrongBookGenerator, rq = AHS.ReviewQueue;
        if (!session || !gen) { return; }
        var rec = session.getByQuestionId(item.questionId);
        if (!rec) { return; }
        var updated = null;
        if (wasCorrect) {
          var ladder = gen.MASTERY_LEVELS;
          var next = ladder[Math.min(ladder.indexOf(rec.masteryLevel) + 1, ladder.length - 1)];
          updated = gen.update(rec.id, { masteryLevel: next });
        } else {
          updated = gen.add({ questionId: item.questionId, userAnswer: selectedKey || "（複習答錯）" });
        }
        if (updated && rq && typeof rq.enqueue === "function") {
          rq.enqueue({
            questionId: updated.questionId,
            masteryLevel: updated.masteryLevel,
            priority: updated.wrongCount,
            nextReviewAt: updated.nextReviewAt || null
          });
        }
      }

      function renderStep() {
        var item = queue[index];
        var variant = variantFor(item);
        var interaction = buildReviewInteraction(variant || item, function (wasCorrect, selectedKey) {
          var wasMasteredBefore = getMasteryStatus(item.correctStreak) === "已精熟";
          applyReviewResult(item.id, wasCorrect, selectedKey, !!variant);
          syncV1OnReviewResult(item, wasCorrect, variant ? item.yourAnswer : selectedKey);
          if (wasCorrect) { results.correct += 1; } else { results.wrong += 1; }
          if (!wasMasteredBefore && getMasteryStatus(item.correctStreak) === "已精熟") { results.newlyMastered += 1; }
          index += 1;
          if (index < queue.length) { renderStep(); } else { renderResult(); }
        });
        showDetailBody(el("div", { class: "wb-detail__body wb-review-session" }, [
          el("p", { class: "wb-review-session__progress", text: "複習進度：" + (index + 1) + " / " + queue.length }),
          el("h2", { class: "wb-detail__title", text: item.title }),
          variant ? el("p", { class: "wb-variant__label", text: "類題練習（同觀念、不同數字，不是原題）" }) : null,
          variant ? null : groupContextBlock(item),
          el("p", { class: "wb-detail__question", text: "題目：" + (variant ? variant.question : item.question) }),
          hintBlock(variant),
          (!variant && window.AHS && AHS.QuestionReference ? AHS.QuestionReference.node(item) : null),
          /* Sprint AI-147/AI-148: resolveFigureSvg() also covers records
             created before figureSvg existed — see its own header above. */
          !variant && resolveFigureSvg(item) ? el("div", { class: "wb-detail__figure", html: resolveFigureSvg(item) }) : null,
          interaction
        ]));
      }

      function renderResult() {
        var accuracy = results.total > 0 ? Math.round((results.correct / results.total) * 100) : 0;
        var returnBtn = el("button", { type: "button", class: "wb-detail__btn wb-detail__btn--primary" }, [
          el("span", { text: "返回知識弱點" })
        ]);
        /* AI-129: 題目詳解已改為彈出視窗 — 沒有常駐面板可「返回」，這裡的
           返回動作就是關掉視窗，回到題目列表（filter 狀態全程未被觸碰，
           所以列表本來就維持原樣）。 */
        returnBtn.addEventListener("click", function () {
          applyView();
          if (currentModal) { currentModal.close(); }
        });
        showDetailBody(el("div", { class: "wb-detail__body wb-review-result" }, [
          el("h2", { class: "wb-detail__title", text: "複習結果" }),
          el("div", { class: "wb-review-result__stats" }, [
            statBlock("總題數", results.total),
            statBlock("答對", results.correct),
            statBlock("答錯", results.wrong),
            statBlock("正確率", accuracy + "%"),
            statBlock("新精熟", results.newlyMastered)
          ]),
          returnBtn
        ]));
      }

      renderStep();
    }

    /* WB-005: single shared entry point for toggling Favorite, used by
       both the row's own bookmark button AND the Detail Panel's 加入最愛
       button — keeps every surface (row icon/badge, Detail Panel button,
       Summary Card, Favorite Counter, Favorite Filter view) in sync no
       matter which one triggered the change. Real Runtime API only. */
    function toggleFavorite(id) {
      var nowOn = runtime.toggleBookmark(id);
      var pair = pairs.filter(function (p) { return p.item.id === id; })[0];
      if (pair) {
        pair.item.bookmarked = nowOn;
        var bmBtn = pair.row.querySelector(".wb-row__bookmark");
        var badge = pair.row.querySelector(".wb-row__favbadge");
        if (bmBtn) {
          bmBtn.setAttribute("aria-pressed", nowOn ? "true" : "false");
          bmBtn.classList.toggle("is-on", nowOn);
          bmBtn.innerHTML = nowOn ? AHS.Icons.bookmarkFill() : AHS.Icons.bookmark();
          bmBtn.setAttribute("aria-label", nowOn ? "取消收藏" : "收藏");
        }
        if (badge) { badge.classList.toggle("is-hidden", !nowOn); }
      }
      if (currentDetailItemId === id && currentDetailFavBtn) {
        currentDetailFavBtn.classList.toggle("is-on", nowOn);
        currentDetailFavBtn.setAttribute("aria-pressed", nowOn ? "true" : "false");
        var label = currentDetailFavBtn.querySelector(".wb-detail__btn-label");
        if (label) { label.textContent = nowOn ? "已加入最愛" : "加入最愛"; }
      }
      onFavoriteChange();
      return nowOn;
    }

    /* AI-121-08: 封存／取消封存 — real, persisted Runtime call, never a
       delete. Re-renders this row's status tag + re-applies the current
       view (封存 by default drops out of every non-已封存 filter, same
       as toggleFavorite() above keeps every other real surface in sync). */
    function toggleArchive(id) {
      var current = runtime.getById(id);
      if (!current) { return; }
      var updated = current.archived ? runtime.unarchive(id) : runtime.archive(id);
      if (!updated) { return; }
      var pair = pairs.filter(function (p) { return p.item.id === id; })[0];
      if (pair) {
        pair.item.archived = updated.archived;
        pair.item.weaknessState = updated.weaknessState;
        var statusSlot = pair.row.querySelector(".wb-row__status");
        if (statusSlot) {
          statusSlot.innerHTML = "";
          statusSlot.appendChild(statusTag(getMasteryStatus(pair.item.correctStreak)));
        }
      }
      applyView();
    }

    /* 2026-11-06: 複習完成刪除 — Runtime 軟刪除後，把這一列從清單拿掉、
       關閉詳解視窗、更新統計。 */
    function deleteItem(id) {
      if (!runtime.remove || !runtime.remove(id)) { return; }
      var pair = getPairById(id);
      if (pair) {
        pairs.splice(pairs.indexOf(pair), 1);
        if (pair.row.parentNode) { pair.row.parentNode.removeChild(pair.row); }
      }
      if (currentModal) { currentModal.close(); }
      if (summary && summary.refresh) { summary.refresh(runtime.list()); }
      if (weakPanel) { weakPanel.refresh(); }
      applyView();
    }

    var moreMenuController = createMoreMenuController();

    var weakPanel = null; /* 各科弱點總覽（下方建立） */
    var pairs = runtimeItems.map(function (it, i) {
      return {
        item: it,
        order: i,
        row: questionRow(it, i, selectItem, status, toggleFavorite, moreMenuController, startReviewSession, toggleArchive)
      };
    });
    var rows = pairs.map(function (p) { return p.row; });

    /* ---- Filter + Search + Sort (combined) ------------------------------- */
    var SORT_COMPARATORS = {
      /* lastError 只記到日期（YYYY/MM/DD）：同一天的錯題，後新增的排前面。 */
      "最新錯誤": function (a, b) { return (b.item.lastError || "").localeCompare(a.item.lastError || "") || (b.order - a.order); },
      "最早錯誤": function (a, b) { return (a.item.lastError || "").localeCompare(b.item.lastError || "") || (a.order - b.order); },
      "錯誤次數": function (a, b) { return (b.item.errorCount || 0) - (a.item.errorCount || 0); },
      "我的收藏": function (a, b) { return (b.item.bookmarked ? 1 : 0) - (a.item.bookmarked ? 1 : 0); }
    };
    var subjectFilterId = "all";
    var knowledgeFilter = "all";
    var difficultyFilter = "all";
    var statusFilter = "all";
    var scoped = AHS.ExamPeriod ? AHS.ExamPeriod.scopeOption() : null;
    var periodFilter = scoped ? scoped.label : "all"; /* 2026-11-01 月考範圍：all 或「第二次月考」等標籤 */
    var searchText = "";
    var sortKey = "最新錯誤";
    var favoriteOnly = false;

    /* WB-002: Knowledge Point options built from the real Runtime data
       (unique knowledgePoint values actually present), not static Mock
       labels — a static list would rarely match real seeded/synced
       records and the filter would silently never match anything. */
    function knowledgeOptionsFor(subjectId) {
      var relevant = subjectId === "all" ? runtimeItems
        : runtimeItems.filter(function (it) { return it.subject === subjectId; });
      var unique = relevant.reduce(function (acc, it) {
        if (it.knowledgePoint && acc.indexOf(it.knowledgePoint) === -1) { acc.push(it.knowledgePoint); }
        return acc;
      }, []).sort();
      return ["全部知識點"].concat(unique);
    }
    var knowledgeOptions = knowledgeOptionsFor("all");

    /* WS-002: Cascade Filter — selecting Subject refreshes the Knowledge
       Point dropdown to show only knowledge points that actually belong
       to that subject (instead of the full unfiltered list). */
    function refreshKnowledgeSelect(subjectId) {
      var sel = mainCol.querySelector('select[aria-label="知識點"]');
      if (!sel) { return; }
      sel.innerHTML = "";
      knowledgeOptionsFor(subjectId).forEach(function (label) {
        sel.appendChild(el("option", { text: label }));
      });
      sel.selectedIndex = 0;
      knowledgeFilter = "all";
    }

    function searchable(item) {
      return [item.title, item.chapter, chapterLabel(item), item.knowledgePoint]
        .filter(function (v) { return v; }).join(" ").toLowerCase();
    }

    var noMatch = el("div", { class: "wb-list__no-match", hidden: "hidden" }, [
      el("p", { class: "wb-list__no-match-text", text: "找不到符合條件的錯題，試著調整篩選或搜尋。" })
    ]);
    var noMatchReset = el("button", { type: "button", class: "wb-clear wb-list__no-match-btn" }, [
      el("span", { html: AHS.Icons.filterX() }),
      el("span", { text: "清除篩選" })
    ]);
    noMatch.appendChild(noMatchReset);

    var currentPage = 1;

    /* 2026-11-09（使用者需求：錯題內容必須依照科目分類）: 列表先依科目
       分組（順序同 AHS.Subjects），組內再套用使用者選的排序；每組前面加
       一個科目標題與該科目符合條件的題數。分頁照常切，跨頁的同一科目在
       新的一頁開頭會再出現一次標題。沒有科目的紀錄放最後，標為「未分類」。 */
    var SUBJECT_ORDER = Object.keys(AHS.Subjects || {});
    function subjectRank(key) {
      var i = SUBJECT_ORDER.indexOf(key);
      return i === -1 ? SUBJECT_ORDER.length : i;
    }
    function groupBySubject(sorted) {
      return sorted.map(function (p, i) { return { p: p, i: i }; })
        .sort(function (a, b) { return (subjectRank(a.p.item.subject) - subjectRank(b.p.item.subject)) || (a.i - b.i); })
        .map(function (x) { return x.p; });
    }
    var groupHeads = [];
    function groupHead(subjectKey, count) {
      var subj = (AHS.Subjects || {})[subjectKey] || { name: "未分類", hex: "#6b7280" };
      return el("div", {
        class: "wb-list__group", role: "heading", "aria-level": "3",
        "data-subject": subjectKey || "",
        style: "--wb-group-color:" + subj.hex
      }, [
        el("span", { class: "wb-list__group-dot", "aria-hidden": "true" }),
        el("span", { class: "wb-list__group-name", text: subj.name }),
        el("span", { class: "wb-list__group-count", text: count + " 題" })
      ]);
    }

    function applyView() {
      var ordered = groupBySubject(pairs.slice().sort(SORT_COMPARATORS[sortKey] || SORT_COMPARATORS["最新錯誤"]));
      var matching = ordered.filter(function (p) {
        var subjectMatch = subjectFilterId === "all" || p.item.subject === subjectFilterId;
        var knowledgeMatch = knowledgeFilter === "all" || p.item.knowledgePoint === knowledgeFilter;
        // WB-012 / WS-001: Difficulty and Status are derived (not stored on
        // the Runtime record — see deriveDifficulty()/getMasteryStatus()
        // above), so these compare against the derived value, not a
        // nonexistent item.difficulty/item.status field.
        var difficultyMatch = difficultyFilter === "all" || deriveDifficulty(p.item) === difficultyFilter;
        /* AI-121-08: 已封存 is its own explicit filter value — selecting
           it shows ONLY archived items (real History, never deleted);
           every other 狀態 value (including 全部狀態) honestly excludes
           archived items by default, since 封存 means "dismissed from
           the active Knowledge Weakness view", not "gone". */
        var isArchivedFilter = statusFilter === "已封存";
        var archivedMatch = isArchivedFilter ? !!p.item.archived : !p.item.archived;
        var statusMatch = isArchivedFilter || statusFilter === "all" || getMasteryStatus(p.item.correctStreak) === statusFilter;
        var searchMatch = !searchText || searchable(p.item).indexOf(searchText) !== -1;
        var favoriteMatch = !favoriteOnly || p.item.bookmarked;
        var periodOf = periodFilter === "all" || !AHS.ExamPeriod ? null : AHS.ExamPeriod.ofWrongItem(p.item);
        var periodMatch = periodFilter === "all" || (!!periodOf && periodFilter.indexOf(periodOf.label) === 0);
        return subjectMatch && knowledgeMatch && difficultyMatch && statusMatch && archivedMatch && searchMatch && favoriteMatch && periodMatch;
      });

      // WB-013: Pagination — slice the matching set to the current page.
      var perPage = data.perPage || matching.length || 1;
      var totalPages = Math.max(1, Math.ceil(matching.length / perPage));
      if (currentPage > totalPages) { currentPage = totalPages; }
      if (currentPage < 1) { currentPage = 1; }
      var pageStart = (currentPage - 1) * perPage;
      var pageIds = matching.slice(pageStart, pageStart + perPage)
        .map(function (p) { return p.item.id; });

      ordered.forEach(function (p) { rowsWrap.insertBefore(p.row, noMatch); });
      ordered.forEach(function (p) {
        p.row.style.display = pageIds.indexOf(p.item.id) !== -1 ? "" : "none";
      });

      groupHeads.forEach(function (h) { if (h.parentNode) { h.parentNode.removeChild(h); } });
      groupHeads = [];
      var countBySubject = {};
      matching.forEach(function (p) {
        var k = p.item.subject || "";
        countBySubject[k] = (countBySubject[k] || 0) + 1;
      });
      var lastSubject = null;
      ordered.forEach(function (p) {
        if (pageIds.indexOf(p.item.id) === -1) { return; }
        var k = p.item.subject || "";
        if (k !== lastSubject) {
          var head = groupHead(k, countBySubject[k] || 0);
          rowsWrap.insertBefore(head, p.row);
          groupHeads.push(head);
          lastSubject = k;
        }
      });

      if (matching.length === 0) { noMatch.removeAttribute("hidden"); }
      else { noMatch.setAttribute("hidden", "hidden"); }

      if (paginationCtrl) { paginationCtrl.render(currentPage, totalPages); }
      /* AI-129: 題目詳解已是使用者自己點開的獨立 Modal（非常駐面板），與
         左側列表的篩選/分頁狀態脫鉤 — 篩選變更不再需要「回退到第一筆符合
         項目」或「清空過期 Detail」，Modal 若已開啟就維持原樣，關閉與否
         完全由使用者自己決定。 */
    }

    function goToPage(page) {
      currentPage = page;
      applyView();
    }

    /* Live 我的收藏 count shown on the Favorite Filter chip itself,
       independent from (but refreshed alongside) the Summary Card. */
    function refreshFavoriteCount() {
      var countEl = mainCol.querySelector(".wb-fav-filter__count");
      if (countEl) {
        var count = runtime.list().filter(function (i) { return i.bookmarked; }).length;
        countEl.textContent = "(" + count + ")";
      }
    }

    /* Single entry point for any Favorite state change — refreshes the
       Summary Card, the Favorite Filter's own counter, and re-applies the
       current view (so Favorite Filter / 我的收藏 sort immediately reflect
       the change). */
    function onFavoriteChange() {
      var list = runtime.list();
      if (summary && summary.refresh) { summary.refresh(list); }
      if (weakPanel) { weakPanel.refresh(); }
      refreshFavoriteCount();
      applyView();
    }

    function onSubjectFilter(label) {
      subjectFilterId = "all";
      if (label !== "全部科目") {
        Object.keys(AHS.Subjects).forEach(function (k) {
          if (AHS.Subjects[k].name === label) { subjectFilterId = k; }
        });
      }
      refreshKnowledgeSelect(subjectFilterId);
      currentPage = 1;
      applyView();
    }
    function onKnowledgeFilter(label) {
      knowledgeFilter = label === "全部知識點" ? "all" : label;
      currentPage = 1;
      applyView();
    }
    function onDifficultyFilter(label) {
      difficultyFilter = label === "全部難易度" ? "all" : label;
      currentPage = 1;
      applyView();
    }
    function onPeriodFilter(label) {
      periodFilter = label === "全部月考範圍" ? "all" : label;
      currentPage = 1;
      applyView();
    }
    function onStatusFilter(label) {
      statusFilter = label === "全部狀態" ? "all" : label;
      currentPage = 1;
      applyView();
    }
    function onSearchInput(value) {
      searchText = (value || "").trim().toLowerCase();
      currentPage = 1;
      applyView();
    }
    function onSortChange(label) {
      sortKey = label;
      currentPage = 1;
      applyView();
    }

    /* WB-009: single source of truth for Favorite Mode, shared by the
       Favorite Filter chip (filter bar) AND the Header's 我的最愛 button —
       whichever triggers it, both stay visually in sync via
       onFavoriteOnlyChange. */
    function setFavoriteOnly(isOn) {
      favoriteOnly = isOn;
      var favToggleEl = mainCol.querySelector(".wb-fav-filter");
      if (favToggleEl) {
        favToggleEl.setAttribute("aria-pressed", isOn ? "true" : "false");
        favToggleEl.classList.toggle("is-on", isOn);
      }
      currentPage = 1;
      applyView();
      if (typeof onFavoriteOnlyChange === "function") { onFavoriteOnlyChange(isOn); }
    }
    function isFavoriteOnly() { return favoriteOnly; }

    function getVisibleItems() {
      return pairs.filter(function (p) { return p.row.style.display !== "none"; })
        .map(function (p) { return p.item; });
    }

    function clearFilters() {
      /* AI-129 bugfix: this used to query `list` (the 題目列表 section) —
         but the actual <select> controls live in the filter bar, a
         SIBLING of `list`, never a descendant of it, so selectedIndex was
         never really reset here (only the underlying filter STATE
         variables were, via the assignments below) — the dropdowns kept
         showing their old label even though filtering behaved as "全部".
         mainCol wraps both, so querying from there actually reaches
         them. */
      Array.prototype.forEach.call(mainCol.querySelectorAll(".wb-select__control"),
        function (s) { s.selectedIndex = 0; });
      var searchInput = mainCol.querySelector(".wb-search__input");
      if (searchInput) { searchInput.value = ""; }
      subjectFilterId = "all";
      knowledgeFilter = "all";
      difficultyFilter = "all";
      statusFilter = "all";
      periodFilter = "all";
      searchText = "";
      sortKey = "最新錯誤";
      currentPage = 1;
      refreshKnowledgeSelect("all");
      setFavoriteOnly(false);
    }
    noMatchReset.addEventListener("click", clearFilters);

    var rowsWrap = el("div", { class: "wb-list__rows" }, rows.concat([noMatch]));
    var paginationCtrl = paginationControl(data.perPage, goToPage);
    applyView();

    /* Sprint AI-122 AI-122-04: the old .wb-list__cols header (難易度/
       錯誤次數/最後錯誤 as right-aligned table headers) assumed each row
       was one horizontal table line — no longer true now that a row is a
       stacked 題號/題目/Knowledge Point/難度/錯誤次數/最近錯誤 block, so
       those floating column labels no longer align to anything real. */
    var listChildren = [
      el("div", { class: "wb-list__head" }, [
        el("h2", { class: "wb-list__title", text: "錯題列表" }),
        el("span", { class: "wb-list__count", text: "共 " + runtimeItems.length + " 題" })
      ]),
      rowsWrap,
      paginationCtrl.el
    ];
    var list = el("section", { class: "card wb-list", "aria-label": "錯題列表" }, listChildren);

    /* AI-129: 篩選區與「今日待複習」統計卡並排（wb-top-row），取代原本
       篩選區獨立一列、統計卡另外顯示在頁面最上方的排版；題目列表本身則
       改為單欄全寬（取代原本 30%/70% 的左右兩欄），呼應「左邊題目改到
       中間『題目詳解』位置」— 題目列表現在佔用的正是過去 Detail Panel
       所在的主要閱讀區域。 */
    var filterBarEl = filterBar(data, knowledgeOptions, {
      onSubject: onSubjectFilter,
      onKnowledge: onKnowledgeFilter,
      onDifficulty: onDifficultyFilter,
      onStatus: onStatusFilter,
      onPeriod: onPeriodFilter,
      onSearch: onSearchInput,
      onSort: onSortChange,
      onFavoriteToggle: setFavoriteOnly,
      onClear: clearFilters
    });
    weakPanel = weakOverview({
      getPairs: function () { return pairs; },
      onPeriod: function (label) {
        var sel = mainCol.querySelector('select[aria-label="月考範圍"]');
        if (sel) { sel.value = label; if (sel.value !== label) { sel.selectedIndex = 0; } }
        onPeriodFilter(label);
      },
      onDetail: function (pair) { if (pair) { selectItem(pair.item, pair.row, false); } },
      onReview: function (queue) { startReviewSession(queue); }
    });
    var topRow = el("div", { class: "wb-top-row" }, [summary.el, filterBarEl]);
    var mainCol = el("div", { class: "wb-main" }, [
      topRow,
      weakPanel.el,
      list,
      status
    ]);
    refreshFavoriteCount();

    return {
      el: mainCol,
      setFavoriteOnly: setFavoriteOnly,
      isFavoriteOnly: isFavoriteOnly,
      getVisibleItems: getVisibleItems,
      startReviewSession: startReviewSession
    };
  }

  /* create(model?) — model defaults to AHS.AppConfig.wrongBook (page copy +
     filter option labels only; wrong-question records always come from
     AHS.WrongBookRuntime, per PMO ruling — Runtime is Source of Truth,
     no Mock fallback for records, no seed injection). */
  function create(model, opts) {
    var data = model || AHS.AppConfig.wrongBook;
    /* 2026-11-08: Admin 檢視學生錯題時傳入唯讀 runtime（WrongBookRuntime.readOnlyView） */
    var runtime = (opts && opts.runtime) || AHS.WrongBookRuntime;
    var readOnly = !!(runtime && runtime.readOnly);
    var runtimeItems = runtime ? runtime.list() : [];
    var isEmpty = runtime ? runtime.isEmpty() : runtimeItems.length === 0;

    var status = el("p", {
      class: "wb-status", "aria-live": "polite", hidden: "hidden"
    });

    var summary = summaryCard(runtimeItems);
    var reviewCenterPanelCtrl = reviewCenterPanel();

    // WB-009: keeps the Header's 我的最愛 button visually in sync whenever
    // Favorite Mode changes, regardless of whether it was triggered by the
    // Header button itself or the filter bar's 只看收藏 chip.
    var headerFavBtn = null;
    /* AI-129: summary.el (今日待複習) is now paired side-by-side with the
       filter bar INSIDE buildMasterDetail's own wb-top-row — only the
       true-empty branch (no filter bar exists to pair it with) still
       renders it here as its own standalone row. */
    var body = isEmpty
      ? { el: el("div", { class: "wb-empty-wrap" }, [summary.el, emptyState()]), setFavoriteOnly: null, isFavoriteOnly: function () { return false; }, getVisibleItems: function () { return []; }, startReviewSession: function () {} }
      : buildMasterDetail(data, runtimeItems, runtime, status, summary, function (isOn) {
        if (headerFavBtn) {
          headerFavBtn.setAttribute("aria-pressed", isOn ? "true" : "false");
          headerFavBtn.classList.toggle("is-on", isOn);
        }
      }, reviewCenterPanelCtrl.refresh);

    var viewingBanner = readOnly ? el("p", { class: "wb-viewing", role: "note",
      text: "正在檢視「" + ((opts && opts.viewingLabel) || "學生") + "」的錯題（唯讀）：可以查看題目詳解與重點整理，作答與收藏不會記錄，也不能刪除。" }) : null;

    var header = headerBlock(data, status, {
      // WB-008/WS-004: Header 重新練習 — reviews the CURRENT filtered
      // Question List (not a single question), then shows a Review Result
      // screen before returning to the normal Wrong Book view.
      onReviewAll: function () {
        if (body.startReviewSession) { body.startReviewSession(); }
      },
      // WB-009: Header 我的最愛 toggles the same Favorite Mode as the
      // filter bar's 只看收藏 chip (single shared state).
      onToggleFavoriteMode: function () {
        if (!body.setFavoriteOnly) { return; }
        body.setFavoriteOnly(!body.isFavoriteOnly());
      },
      // WB-010: real browser-only JSON+CSV download of the current
      // (filtered/visible) Wrong Book set. No backend.
      onExport: function () {
        var items = body.getVisibleItems ? body.getVisibleItems() : runtimeItems;
        exportWrongBook(items);
        status.textContent = "已匯出 " + items.length + " 筆錯題（JSON / CSV）";
        status.removeAttribute("hidden");
      }
    });
    headerFavBtn = header.favBtn;

    return el("div", { class: "wb-page" }, [
      viewingBanner,
      header.el,
      reviewCenterPanelCtrl.el,
      body.el
    ].filter(Boolean));
  }

  /* Sprint AI-114 AI-901/902: buildReviewInteraction is a pure function
     (item, onSubmit) -> DOM node — no dependency on this module's own
     closure state (pairs/currentModal/etc.). Exposed so js/components/
     ReviewSession.js (複習中心's own real Review Session, AI-901) can
     reuse the exact same real question-interaction UI instead of
     building a second one — same rendering, same "選了才能提交" behavior,
     one definition. */
  return { create: create, buildReviewInteraction: buildReviewInteraction };
})();
