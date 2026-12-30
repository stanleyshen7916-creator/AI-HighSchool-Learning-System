/* js/runtime/WrongBookRuntime.js — Sprint 4 · Quiz Runtime Foundation.
   WrongBookRuntime is the Quiz-Runtime-driven 錯題 store, following the
   same pattern already locked by AHS.MaterialRuntime: a store under
   window.AHS, starting EMPTY (no seed). It grows only via
   sync(gradedResult) — called after AutoGrader.grade() — never by
   reading AHS.Mock.wrongBook. AHS.Mock.wrongBook is left untouched as
   Developer Seed Data / static UI reference for the existing
   WrongBook.js page and is not read by this Runtime.

   Sprint AI-109 AI-601 (Runtime Integration, root cause fix): this store
   was plain in-memory only, with no AHS.PersistenceAdapter hydrate/
   persist calls anywhere in this file — every other page-navigation in
   this multi-page app re-evaluates this IIFE from scratch, so a real
   wrong answer recorded via sync() on quiz.html was silently lost the
   moment the user navigated to wrongbook.html (a genuine "Runtime
   island" at the page-navigation boundary, not just a same-page
   nice-to-have). Fixed with the exact same hydrate()/persist() pattern
   AHS.MaterialRuntime/AHS.SummaryRuntime already use — same Public API
   (list/isEmpty/getById/sync/toggleBookmark/reset), same field shape,
   nothing renamed or removed; only real state now survives navigation
   within the same browser session, exactly like every other Runtime
   this app already trusts sessionStorage for. */
window.AHS = window.AHS || {};
AHS.WrongBookRuntime = (function () {
  "use strict";

  var STORAGE_KEY = "wrongBookRuntime";

  function hydrate() {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.load === "function") {
      var loaded = AHS.PersistenceAdapter.load(STORAGE_KEY);
      if (loaded && Array.isArray(loaded.items)) { return loaded; }
    }
    return null;
  }

  function persist() {
    if (!AHS.PersistenceAdapter || typeof AHS.PersistenceAdapter.save !== "function") { return; }
    AHS.PersistenceAdapter.save(STORAGE_KEY, store);
  }

  /* isUuid(value) — AI-127 hotfix: distinguishes a real Supabase-issued
     UUID from this app's own local, non-UUID ids (e.g. "rt_1", "tm_1_q1")
     before ever sending it to a `uuid`-typed column. */
  function isUuid(value) {
    return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  var store = hydrate() || { items: [], seq: 0 };

  /* 2026-10-09（模擬月考錯題沒有上雲端）: 科目一律存代號（"math"），
     不是中文名稱（「數學」）。模擬月考原本傳中文名稱，subjectIdFor() 用
     code 查 subjects 表查不到，pushRecord() 因此默默跳過，錯題只留在
     sessionStorage；科目篩選比對代號也找不到它們。subjectKeyOf() 把中文
     名稱轉回代號；normalizeSubjects() 修正已存在本機的舊紀錄，並把從沒
     上傳過的標記 pendingPush，等下一次 pullFromRepository() 補傳。 */
  function subjectKeyOf(subject) {
    var S = AHS.Subjects;
    if (!S || !subject || S[subject]) { return subject; }
    var keys = Object.keys(S);
    for (var i = 0; i < keys.length; i++) {
      if (S[keys[i]] && S[keys[i]].name === subject) { return keys[i]; }
    }
    return subject;
  }

  /* 2026-11-09（使用者需求：錯題內容必須依照科目分類）: 從雲端撈回的紀錄
     只帶 subject_id，subjectCodeFor() 查不到（沒有 subject_id、subjects 表
     讀取失敗、或 Admin 唯讀檢視）時科目停在 ""，列表只顯示「科目」佔位字，
     科目篩選也比對不到。題目本身屬於哪一份教材是確定的資料：用題號前綴
     （tm_12_q3 → tm_12）或 materialId 找到教材，取它的科目。找不到就回傳
     ""，不猜。 */
  function subjectFromSource(item) {
    if (!item) { return ""; }
    var qid = String(item.questionId || "").split("__v")[0];
    var m = /^(tm_\d+)_q/.exec(qid);
    var materialId = m ? m[1] : item.materialId;
    var data = (AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialData || []));
    if (materialId && Array.isArray(data)) {
      for (var i = 0; i < data.length; i++) {
        if (data[i] && data[i].materialId === materialId && data[i].material && data[i].material.subject) {
          var key = subjectKeyOf(data[i].material.subject);
          if (AHS.Subjects && AHS.Subjects[key]) { return key; }
        }
      }
    }
    var repo = AHS.MaterialRepository;
    if (repo && typeof repo.list === "function") {
      var found = "";
      repo.list().forEach(function (r) {
        if (found || !r) { return; }
        var meta = r.metadata || {};
        var own = r.id && (r.id === item.materialId);
        if (!own && qid) {
          ((r.questionBank || {}).singleChoice || []).forEach(function (q) { if (q && q.id === qid) { own = true; } });
        }
        if (own) { found = subjectKeyOf(meta.subject || meta.subjectLabel || ""); }
      });
      if (found && AHS.Subjects && AHS.Subjects[found]) { return found; }
    }
    return "";
  }

  function normalizeSubjects() {
    var changed = false;
    store.items.forEach(function (item) {
      if (!item.subject || !(AHS.Subjects && AHS.Subjects[subjectKeyOf(item.subject)])) {
        var derived = subjectFromSource(item);
        if (derived) {
          item.subject = derived;
          if (!item.supabaseId) { item.pendingPush = true; }
          changed = true;
          return;
        }
      }
      var key = subjectKeyOf(item.subject);
      if (key !== item.subject) {
        item.subject = key;
        if (!item.supabaseId) { item.pendingPush = true; }
        changed = true;
      }
    });
    if (changed) { persist(); }
    return changed;
  }

  normalizeSubjects();

  /* 2026-10-10（知識弱點詳解：你的答案顯示 B、正確答案卻顯示「5 s」）：
     平常練習的紀錄以選項代號存答案、選項為 [{key,text}]；模擬月考（與從雲端
     考卷補回的紀錄）原本存的是選項文字、選項為打亂後的純字串。畫面只會把代號
     換成標籤，文字就原樣顯示；重新練習時拿代號跟文字比對，永遠判錯。
     canonicalize() 統一成同一種格式：選項依原題順序編為 A、B、C…，你的答案與
     正確答案都換成代號。找得到原題（教材資料）時用原題的選項順序，找不到時用
     紀錄本身的順序。多選題的「BD」、未作答等其他值不變。 */
  var KEYS = ["A", "B", "C", "D", "E", "F", "G"];
  function originalQuestion(questionId) {
    if (!questionId) { return null; }
    var data = (AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialData || []));
    if (Array.isArray(data)) {
      for (var i = 0; i < data.length; i++) {
        var qs = (data[i] && data[i].questions) || [];
        for (var j = 0; j < qs.length; j++) { if (qs[j].id === questionId) { return qs[j]; } }
      }
    }
    var repo = AHS.MaterialRepository;
    if (repo && typeof repo.list === "function") {
      var hit = null;
      repo.list().forEach(function (r) {
        ((r.questionBank || {}).singleChoice || []).forEach(function (q) { if (!hit && q.id === questionId) { hit = q; } });
      });
      if (hit) { return { options: hit.options }; }
    }
    return null;
  }
  function optionText(o) { return o && typeof o === "object" ? String(o.text) : String(o); }
  function canonicalize(item) {
    if (!item) { return false; }
    /* T5 (queue 9.4): a page that loads materials on demand runs this before the material's content is here; leave
       such an item alone until it is (TeachingMaterialSource.onContent below runs the pass again). */
    if (AHS.TeachingMaterialSource && AHS.TeachingMaterialSource.isPending(item.questionId)) { return false; }
    var stored = Array.isArray(item.options) ? item.options : [];
    var orig = originalQuestion(item.questionId);
    var source = orig && Array.isArray(orig.options) && orig.options.length ? orig.options : stored;
    if (!source.length) { return false; }
    var keyed = source.map(function (o, i) {
      return o && typeof o === "object" && o.key ? { key: String(o.key), text: optionText(o) } : { key: KEYS[i] || String(i), text: optionText(o) };
    });
    var changed = false;
    var storedIsKeyed = stored.length && stored.every(function (o) { return o && typeof o === "object" && o.key; });
    if (!storedIsKeyed || stored.length !== keyed.length) { item.options = keyed; changed = true; }
    var toKey = function (value) {
      if (value == null) { return value; }
      var v = String(value);
      if (keyed.some(function (o) { return o.key === v; })) { return v; }
      var hit = keyed.filter(function (o) { return o.text === v; })[0];
      return hit ? hit.key : value;
    };
    var ya = toKey(item.yourAnswer);
    var ca = toKey(item.correctAnswer);
    if (ya !== item.yourAnswer) { item.yourAnswer = ya; changed = true; }
    if (ca !== item.correctAnswer) { item.correctAnswer = ca; changed = true; }
    return changed;
  }
  function canonicalizeAll() {
    var changed = [];
    store.items.forEach(function (item) { if (canonicalize(item)) { changed.push(item); } });
    if (changed.length) { persist(); }
    return changed;
  }
  var canonicalizedOnLoad = canonicalizeAll();
  if (AHS.TeachingMaterialSource) {
    AHS.TeachingMaterialSource.onContent(function () { canonicalizedOnLoad = canonicalizedOnLoad.concat(canonicalizeAll()); });
  }

  /* --- Sprint AI-126B Part 2, Task 4: Supabase sync (additive only) ---
     Every existing write path below still returns exactly what it did
     before; pushRecord() is a fire-and-forget background write appended
     AFTER persist() in each one, via AHS.SyncBridge (never blocks, never
     changes a return value). record.supabaseId (new field, set once a
     push first succeeds) is this record's real wrong_book.id — the only
     way to target an UPDATE at the same remote row on a later edit,
     since Supabase assigns that id, not this Runtime. Silently a no-op
     wherever AHS.SyncBridge isn't loaded (e.g. a page that doesn't
     include the Repository Layer scripts) or Supabase isn't configured. */
  function pushRecord(record) {
    if (!AHS.SyncBridge || !AHS.SyncBridge.isConfigured()) { return; }
    var identity = AHS.SyncBridge.identity();
    if (!identity) { return; }
    AHS.SyncBridge.subjectIdFor(record.subject).then(function (subjectId) {
      if (!subjectId) { return; }
      var repo = AHS.RepositoryFactory.create();
      var row = {
        user_id: identity.userId,
        student_profile_id: identity.studentProfileId,
        subject_id: subjectId,
        knowledge_point: record.knowledgePoint || "",
        question_text: record.question || "",
        your_answer: record.yourAnswer || null,
        correct_answer: record.correctAnswer || null,
        explanation: record.explanation || "",
        /* Sprint AI-152（使用者QA回報：知識弱點「全部重新練習」彈窗，題目
           下面完全沒有選項可以選，卡住無法往下作答）: wrong_book 這張表
           的資料庫設計，從一開始就沒有 options 欄位——record.options 本
           來就只存在本地（sync() 當下由 AutoGrader 真實傳遞），從未真的
           送上雲端，也就從未真的被下載回來過。任何「這個瀏覽器分頁本身
           沒有這筆紀錄的原始作答記憶」的情況（跨裝置、清過 sessionStorage
           後的全新 session）—— pullFromRepository() 建立的本地紀錄就會是
           空的 options，複習作答互動（buildReviewInteraction()）因此渲染
           出零個選項，使用者完全卡住。真實傳遞，不是憑空造的選項。 */
        options: Array.isArray(record.options) ? record.options : [],
        error_count: record.errorCount,
        correct_streak: record.correctStreak || 0,
        /* 2026-09-29（PO 回報：知識弱點「對 0 次」有誤）: correctCount 原本
           只存在本地 sessionStorage，換裝置／重新登入從雲端撈回來一律變 0，
           與「複習中」（correctStreak ≥ 1）互相矛盾。現在隨每次寫入一起同步
           （需 20260929000001_wrong_book_correct_count.sql；欄位尚未建立時
           writeRow() 會自動略過此欄，不影響其他欄位的同步）。 */
        correct_count: record.correctCount || 0,
        mastered_at: record.masteredAt || null,
        bookmarked: !!record.bookmarked,
        archived: !!record.archived,
        /* 2026-11-06 重點整理改版：「複習完成，刪除」是軟刪除——雲端保留這
           一列（deleted_at 有值），所以月考回填（backfillFromMonthExams）
           看得到這一題、不會又把它補回來；之後真的又答錯，sync() 會清掉
           deletedAt 讓它重新出現。 */
        deleted_at: record.deletedAt || null
      };
      /* Sprint AI-150（使用者需求：知識弱點的內容必須依照學年加以分開，
         目前於高二年級卻看到高一的知識弱點——根因追查到底：wrong_book
         這張表的資料庫設計原本完全沒有學期/學校欄位，student_profile_id
         是「同一個學生、橫跨所有學期共用一筆」，pullFromRepository() 只
         能用這個唯一 id 去撈，等於把該學生「所有學期」的錯題全部撈回
         來，混進目前正在看的這個學期畫面）: school_code/semester_code
         隨每一筆真實寫入時的目前 Workspace 一起送出（此 Runtime 的 store
         本身就是依 Workspace 命名空間隔離的，所以寫入當下的 Workspace 一
         定就是這筆紀錄真正發生的那個學期，不是猜的）。需要
         supabase/migrations/ 裡新增的 school_code/semester_code 欄位存在
         才會真的寫入；欄位不存在時 Supabase 會拒絕未知欄位，所以只在真
         的能拿到目前 Workspace 時才加這兩個欄位，拿不到就完全不送（維持
         Migration 套用前的既有行為，不破壞既有寫入）。 */
      /* Only when EXACTLY ONE semester is active: a multi-select combined
         Workspace (§5 支援複選) has no single真正歸屬的學期可以誠實歸類
         這筆紀錄屬於複選中的哪一個學期，寧可留白（維持既有行為）也不亂
         猜一個。 */
      var currentWs = (AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.getCurrent === "function")
        ? AHS.WorkspaceRuntime.getCurrent() : null;
      if (currentWs && currentWs.schoolId && currentWs.semesterIds && currentWs.semesterIds.length === 1) {
        row.school_code = currentWs.schoolId;
        row.semester_code = currentWs.semesterIds[0];
      }
      /* AI-126C persistence hotfix: wrong_book.question_id and
         wrong_book.material_id are nullable UUID foreign keys, but the
         Runtime previously omitted both fields. That severed the real
         question/material relationship and made a Supabase-backed wrong
         answer impossible to round-trip faithfully. Only send them when
         the local record actually has a real UUID; never fabricate one
         and never clear an existing remote link during an unrelated
         update.

         AI-127 hotfix: record.questionId/record.materialId are sourced
         from AutoGrader's passthrough of the question's own local
         identifiers (js/data/TeachingMaterialData.js question ids like
         "tm_1_q1", and MaterialRuntime's own "rt_" + seq local id) — not
         Supabase's real questions.id/materials.id. Sending either
         straight through fails Postgres's uuid type check (22P02) on
         every push. Only forward a value that is actually UUID-shaped;
         a local, non-UUID id is silently omitted, same as "no real link
         known yet" rather than a fabricated/wrong one. */
      if (record.questionId && isUuid(record.questionId)) { row.question_id = record.questionId; }
      if (record.materialId && isUuid(record.materialId)) { row.material_id = record.materialId; }
      /* Sprint AI-152 hotfix（使用者 QA 回報：無痕視窗/清過 sessionStorage
         的全新 session，「全部重新練習」複習彈窗仍舊完全沒有選項可選）:
         row.question_id 上面那行只在 questionId 是真正的 UUID 時才送出
         （因為那欄位是 UUID 外鍵），教材題目的 questionId（如
         "tm_1_q1"）從來就不是 UUID，於是從未真的送上雲端——任何本地端
         沒有這筆紀錄原始記憶的情況，pullFromRepository() 撈回來的
         questionId 就一定是空字串，resolveOptions()/resolveFigureSvg()
         （js/components/WrongBook.js）兩者都是靠這個 questionId 去
         TeachingMaterialData.js 反查真實選項/附圖，因此雙雙失效——不是
         options 欄位本身的問題，是這個字串 id 從一開始就沒有真正的管道
         能完整往返雲端。local_question_id 是純文字欄位（不受 UUID 外鍵
         限制），直接把這個字串原封不動送出去，讓下一次從任何裝置/全新
         session 撈回來時，resolveOptions()/resolveFigureSvg() 真的能重新
         找到題目。 */
      if (record.questionId) { row.local_question_id = record.questionId; }
      /* 2026-09-29: last_error_at was never sent, so the cloud kept the
         first-mistake time forever (the column's insert default) and a
         fresh session showed a stale 最近答錯日期. Local dates are
         "YYYY/MM/DD" (formatDate); send them as ISO dates. */
      if (record.lastError) { row.last_error_at = toIsoDate(record.lastError); }
      if (record.supabaseId) {
        AHS.SyncBridge.pushFireAndForget(function () {
          return writeRow(row, function (r) { return repo.update("wrong_book", "id=eq." + record.supabaseId, r); });
        });
        return;
      }
      AHS.SyncBridge.pushFireAndForget(function () {
        return writeRow(row, function (r) { return repo.insert("wrong_book", r); }).then(function (result) {
          if (!result.error && result.data && result.data[0]) {
            record.supabaseId = result.data[0].id;
            persist();
          }
          return result;
        });
      });
    });
  }

  /* 2026-12-30（化學錯題換裝置看不到、同一題在雲端重複數十列）：雲端一次最多回
     1000 列，以前只讀到第一批。現在先分頁讀完所有列的狀態欄位，同一題只取一列，
     本機還沒有內容的才下載題目文字。 */
  var STATE_COLUMNS = "id,local_question_id,question_id,material_id,subject_id,your_answer,error_count,correct_streak,correct_count,mastered_at,bookmarked,archived,deleted_at,first_error_at,last_error_at,updated_at";
  var CONTENT_BATCH = 100;

  function readAll(repo, table, query) {
    return typeof repo.readAll === "function" ? repo.readAll(table, query) : repo.read(table, query);
  }

  /* 月考回填誤建的重複列一律是初始狀態；學生動過（刪除、答對、再次答錯…）的才算數。 */
  function hasProgress(row) {
    return !!(row.deleted_at || row.archived || row.bookmarked || row.mastered_at ||
      row.error_count > 1 || row.correct_count > 0 || row.correct_streak > 0);
  }

  /* 同一題的多列挑一列：有學習狀態的優先取最近更新的；都沒有就取最早答錯的。 */
  function latestPerQuestion(rows) {
    var byKey = {};
    rows.forEach(function (row) {
      var key = row.local_question_id || row.id;
      var best = byKey[key];
      if (!best) { byKey[key] = row; return; }
      var a = hasProgress(row), b = hasProgress(best);
      if (a !== b) { if (a) { byKey[key] = row; } return; }
      var field = a ? "updated_at" : "first_error_at";
      var x = String(row[field] || ""), y = String(best[field] || "");
      if (a ? x > y : x < y) { byKey[key] = row; }
    });
    return Object.keys(byKey).map(function (key) { return byKey[key]; });
  }

  /* skip(row) 為真的列不下載題目內容。任何一段失敗就整個回傳 error，
     不能拿不完整的清單去做月考回填。 */
  function fetchRows(repo, query, skip) {
    return readAll(repo, "wrong_book", query + "&select=" + STATE_COLUMNS).then(function (result) {
      if (result.error || !Array.isArray(result.data)) { return result; }
      var rows = latestPerQuestion(result.data);
      var ids = rows.filter(function (row) { return !skip(row); }).map(function (row) { return row.id; });
      var jobs = [];
      for (var i = 0; i < ids.length; i += CONTENT_BATCH) {
        jobs.push(repo.read("wrong_book", "id=in.(" + ids.slice(i, i + CONTENT_BATCH).join(",") + ")"));
      }
      return Promise.all(jobs).then(function (parts) {
        var full = {};
        var failed = null;
        parts.forEach(function (part) {
          if (part.error || !Array.isArray(part.data)) { failed = failed || part; return; }
          part.data.forEach(function (row) { full[row.id] = row; });
        });
        if (failed) { return { data: null, error: failed.error || { message: "讀取失敗" } }; }
        return { data: rows.map(function (row) { return full[row.id] || row; }), all: result.data, error: null };
      });
    });
  }

  /* pullFromRepository() — additive, new async method (not part of the
     existing synchronous list()/sync()/... contract those callers keep
     using unchanged). Merges each real remote row into the local store
     by supabaseId, so a fresh device/session picks up real prior
     history instead of starting empty (Task 8's "不得使用 sessionStorage
     作為資料來源"). Never removes a local-only record that hasn't pushed
     yet. */
  function pullFromRepository() {
    if (!AHS.SyncBridge || !AHS.SyncBridge.isConfigured()) { return Promise.resolve({ pulled: 0 }); }
    var identity = AHS.SyncBridge.identity();
    if (!identity) { return Promise.resolve({ pulled: 0 }); }
    var repo = AHS.RepositoryFactory.create();
    /* Sprint AI-150（根因修正）: student_profile_id 是同一個學生橫跨所有
       學期共用的唯一一筆，光靠它去撈只會把這個學生「所有學期」的錯題全
       部撈回來，不管目前 Workspace 是哪個學期。只在真的有一個明確、單一
       學期的 Workspace（見 pushRecord() 同一段判斷）時，才加上
       school_code／semester_code 篩選，把「不屬於目前這個學期」的真實
       雲端資料真的擋在下載這一步，而不是下載回來又顯示出來。沒有明確單
       一學期（例如複選 Workspace，或這個頁面根本沒有 WorkspaceRuntime）
       時維持既有查詢，不誤篩掉東西。 */
    var currentWs = (AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.getCurrent === "function")
      ? AHS.WorkspaceRuntime.getCurrent() : null;
    var query = "student_profile_id=eq." + identity.studentProfileId;
    if (currentWs && currentWs.schoolId && currentWs.semesterIds && currentWs.semesterIds.length === 1) {
      query += "&school_code=eq." + encodeURIComponent(currentWs.schoolId) +
        "&semester_code=eq." + encodeURIComponent(currentWs.semesterIds[0]);
    }
    normalizeSubjects();
    var loaded = {};
    store.items.forEach(function (item) { if (item.supabaseId && item.question) { loaded[item.supabaseId] = true; } });
    return fetchRows(repo, query, function (row) { return !!loaded[row.id]; }).then(function (result) {
      if (result.error || !Array.isArray(result.data)) { return { pulled: 0, error: result.error }; }
      /* 本機先前撈進來的重複列：只留選中的那一列（雲端資料不動）。 */
      var chosen = {};
      result.data.forEach(function (row) { chosen[row.id] = true; });
      var dropped = {};
      result.all.forEach(function (row) { if (!chosen[row.id]) { dropped[row.id] = true; } });
      store.items = store.items.filter(function (item) { return !item.supabaseId || !dropped[item.supabaseId]; });
      var bySupabaseId = {};
      var subjectCodes = {};
      store.items.forEach(function (item) { if (item.supabaseId) { bySupabaseId[item.supabaseId] = item; } });
      var pulled = 0;
      var subjectLookups = [];
      result.data.forEach(function (row) {
        var local = bySupabaseId[row.id];
        /* 2026-10-09: 本機已有同一題、但還沒拿到 supabaseId 的紀錄（例如上
           傳的回應還沒回來就換頁），就認領這筆遠端資料，不再另建一筆重複的。 */
        if (!local && row.local_question_id) {
          local = store.items.filter(function (item) { return !item.supabaseId && item.questionId === row.local_question_id; })[0] || null;
          if (local) { local.pendingPush = false; }
        }
        if (!local) {
          store.seq += 1;
          local = { id: "wb_" + store.seq, questionId: row.local_question_id || row.question_id || "", materialId: row.material_id || "" };
          store.items.push(local);
        }
        local.supabaseId = row.id;
        /* Sprint AI-152 hotfix: local_question_id (plain text) is the
           authoritative round-trip for a Package-track question's own
           real local id ("tm_1_q1", ...) — see pushRecord()'s own
           comment above. row.question_id (the UUID FK) is kept only as a
           secondary fallback for a genuinely UUID-linked record. */
        local.questionId = row.local_question_id || row.question_id || local.questionId || "";
        local.materialId = row.material_id || local.materialId || "";
        local.subject = local.subject || "";
        /* Sprint AI-149（使用者需求：知識弱點畫面的科目一直顯示空白「科目」
           佔位字，選擇科目篩選時資料時有時無）: row.subject_id 是真實存在
           的 Supabase FK（pushRecord() 早就送出去了），但這裡從沒把它解回
           本地的 subject code（"math"／"biology"…）——local.subject 因此
           永遠停在剛建立時的 ""，且 sync() 只在真正新建本地紀錄時寫入一次
           subject，不會回頭補救舊紀錄。只在目前本地值真的是空的時候才去查
           （避免每次 pull 都重複打 API），查得到才覆寫；查不到（沒有
           subject_id、或 subjects 表暫時讀不到）就保留原樣，不覆寫成假
           資料。 */
        if (!local.subject && row.subject_id && AHS.SyncBridge && typeof AHS.SyncBridge.subjectCodeFor === "function") {
          subjectCodes[row.subject_id] = subjectCodes[row.subject_id] || AHS.SyncBridge.subjectCodeFor(row.subject_id);
          subjectLookups.push(subjectCodes[row.subject_id].then(function (code) {
            if (code) { local.subject = code; }
          }));
        }
        /* Sprint AI-152（同上 pushRecord() 的根因修正）: 只在本地目前真的
           沒有選項時才用遠端資料補上，查不到（欄位還不存在、或這筆紀錄
           是 migration 套用前寫入的舊資料）就保持原樣，不覆寫成空陣列。 */
        if ((!Array.isArray(local.options) || !local.options.length) && Array.isArray(row.options) && row.options.length) {
          local.options = row.options;
        }
        local.yourAnswer = row.your_answer;
        /* 只讀了狀態欄位的列，題目內容沿用本機的。 */
        if (row.question_text !== undefined) {
          local.knowledgePoint = row.knowledge_point;
          local.question = row.question_text;
          local.correctAnswer = row.correct_answer;
          local.explanation = row.explanation;
        }
        local.errorCount = row.error_count;
        local.correctStreak = row.correct_streak;
        /* 2026-09-29: remote timestamps ("2026-09-06T02:06:43.775+00:00")
           were stored verbatim — shown raw on 知識弱點, and never equal to
           StatisticsRuntime's "YYYY/MM/DD" today, so 今日新增／解除弱點
           miscounted. Normalize to this Runtime's own local date format. */
        local.masteredAt = toLocalDate(row.mastered_at);
        local.bookmarked = row.bookmarked;
        local.archived = row.archived;
        local.deletedAt = row.deleted_at || null;
        local.firstError = toLocalDate(local.firstError || row.first_error_at);
        local.lastError = toLocalDate(row.last_error_at);
        /* 2026-09-29: correct_count now round-trips (see pushRecord()).
           Keep the larger of local and remote (a push may still be in
           flight), and never below correct_streak — a cumulative count
           can't be smaller than the current consecutive run; this also
           repairs rows written before the column existed. */
        local.correctCount = Math.max(local.correctCount || 0, row.correct_count || 0, row.correct_streak || 0);
        pulled += 1;
      });
      return Promise.all(subjectLookups).then(function () {
        normalizeSubjects();
        /* 2026-10-10：答案統一成代號（見 canonicalize()）；雲端版本是舊格式的，
           改好後回寫雲端。包含載入時就已在本機改好、但還沒回寫的紀錄。 */
        var fixed = canonicalizeAll().concat(canonicalizedOnLoad.filter(function (item) { return item.supabaseId; }));
        canonicalizedOnLoad = [];
        fixed.forEach(function (item) { if (item.supabaseId) { pushRecord(item); } });
        /* 2026-10-10：補傳所有從沒上傳成功的紀錄（不只科目名稱被修正過的）。例如
           雲端科目表當時缺「地球科學」，那些紀錄的科目已是代號 earthscience，
           上傳失敗後就再也沒有重送。只補有題目編號（local_question_id）的紀錄：
           萬一上一次上傳其實已寫入，下一次撈回時會依題目編號認領，不會重複。 */
        var pending = store.items.filter(function (item) { return !item.supabaseId && item.questionId && item.subject; });
        pending.forEach(function (item) { item.pendingPush = false; pushRecord(item); });
        persist();
        return backfillFromMonthExams(repo, query).then(function (backfilled) {
          return { pulled: pulled, repushed: pending.length, backfilled: backfilled };
        });
      });
    }).catch(function (err) {
      return { pulled: 0, error: { message: String(err && err.message || err) } };
    });
  }

  /* backfillFromMonthExams(repo, query) — 2026-10-10（長榮模擬月考實測：物理、
     公民、地科的錯題沒有進知識弱點）。模擬月考的每份考卷都存在雲端
     month_exam_results，rows 裡有每一題的作答。這裡把「考卷上答錯（含未作答）、
     但知識弱點裡沒有這一題」的題目補建成知識弱點紀錄並上傳；已存在的題目不動
     （不會重複累加錯誤次數），所以每次載入都可以安全地再跑一次。換裝置、關過
     瀏覽器也能補回，不需要當初那個分頁的本機資料。 */
  function backfillFromMonthExams(repo, query) {
    if (!repo || typeof repo.read !== "function") { return Promise.resolve(0); }
    return repo.read("month_exam_results", query + "&order=submitted_at.desc&limit=50").then(function (result) {
      if (result.error || !Array.isArray(result.data)) { return 0; }
      var have = {};
      store.items.forEach(function (item) { if (item.questionId) { have[item.questionId] = true; } });
      var added = 0;
      result.data.forEach(function (paper) {
        var subject = subjectKeyOf(paper.subject_code || paper.subject_name || "");
        if (!subject || !AHS.Subjects || !AHS.Subjects[subject]) { return; }
        var strip = function (v) { return String(v).replace(/[()]/g, ""); };
        var wrong = (Array.isArray(paper.rows) ? paper.rows : []).filter(function (r) {
          return r && r.qid && !r.correct && r.answer != null && !have[r.qid];
        }).map(function (r) {
          have[r.qid] = true;
          return {
            questionId: r.qid, materialId: r.materialId || "", knowledgePoint: r.knowledgePoint || "",
            text: r.question || "", options: Array.isArray(r.options) ? r.options : [],
            yourAnswer: r.given == null ? "（未作答）" : (r.multi ? strip(r.given) : r.given),
            correctAnswer: r.multi ? strip(r.answer) : r.answer,
            explanation: r.explanation || ""
          };
        });
        if (!wrong.length) { return; }
        sync({ subject: subject, title: "模擬月考", chapter: "", wrong: wrong });
        added += wrong.length;
      });
      return added;
    }).catch(function () { return 0; });
  }

  /* weaknessState(item) — Sprint AI-121 (Learning Knowledge Engine)
     AI-121-08: 錯題本 page renamed 知識弱點 (Knowledge Weakness) with a
     real state — NEW -> LEARNING -> MASTERED -> ARCHIVED, "不得真的刪除，
     History 永久保留". Purely derived from this record's own already-real
     fields (errorCount/correctStreak/archived) — no second store, no
     drift: archived is the only NEW persisted bit this Sprint adds
     (below); the other three states are exactly the same real
     correctStreak-based rule js/components/WrongBook.js's own
     getMasteryStatus() and every existing Statistics function already
     use (never a second, conflicting mastery definition). */
  function weaknessState(item) {
    if (item.archived) { return "ARCHIVED"; }
    if ((item.correctStreak || 0) >= 3) { return "MASTERED"; }
    if ((item.correctStreak || 0) > 0) { return "LEARNING"; }
    return "NEW";
  }

  function withWeaknessState(item) {
    var copy = clone(item);
    copy.weaknessState = weaknessState(item);
    return copy;
  }

  /* 2026-11-06: 已刪除（複習完成）的重點不出現在任何畫面或統計裡，
     紀錄本身仍保留在 store（見 remove()）。 */
  function visible(item) { return !item.deletedAt; }

  function list() {
    normalizeSubjects();
    return store.items.filter(visible).map(withWeaknessState);
  }

  function isEmpty() {
    return store.items.filter(visible).length === 0;
  }

  function getById(id) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id && visible(store.items[i])) { return withWeaknessState(store.items[i]); }
    }
    return null;
  }

  function findExisting(questionId) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].questionId === questionId) { return store.items[i]; }
    }
    return null;
  }

  /* sync(gradedResult) — gradedResult is an AutoGrader result. Every
     wrong answer becomes (or updates) a wrong-book entry: a repeated
     miss on the same question bumps errorCount instead of duplicating.
     Returns the list of entries touched by this sync (clone). */
  function sync(gradedResult) {
    if (!gradedResult || !gradedResult.wrong) { return []; }
    var touched = [];
    gradedResult.wrong.forEach(function (w) {
      var existing = findExisting(w.questionId);
      var now = new Date();
      if (existing) {
        existing.errorCount += 1;
        existing.lastError = formatDate(now);
        existing.yourAnswer = w.yourAnswer;
        /* AI-610 (Sprint AI-111): missing it again for real resets real
           progress toward 已精熟 — same rule recordRetry() applies below,
           kept consistent here so sync() and recordRetry() never disagree
           on what "wrong again" means. */
        existing.correctStreak = 0;
        /* AI-121-12/19: a real wrong answer un-resolves a previously
           已精熟 item — its old masteredAt date would otherwise keep
           counting toward a stale, no-longer-true "resolved" day. */
        existing.masteredAt = null;
        /* AI-121-08 judgment call: a genuinely new real wrong answer on
           an already-archived item is real evidence the weakness is
           active again — auto-unarchiving keeps `archived` an honest
           reflection of "currently a resolved/dismissed weakness", never
           a stale label that hides a recurring real mistake. The
           record itself was never deleted either way — History (every
           past errorCount/lastError) is untouched. */
        existing.archived = false;
        /* 2026-11-06: 刪除後又答錯 → 重新回到知識弱點。 */
        existing.deletedAt = null;
        touched.push(existing);
      } else {
        store.seq += 1;
        var record = {
          id: "wb_" + store.seq,
          questionId: w.questionId,
          subject: subjectKeyOf(gradedResult.subject),
          /* see canonicalize() — applied right after this object is built */
          /* 2026-10-01: the question's own lesson when the exam spanned
             several materials (see AutoGrader.js sourceTitle). */
          title: w.sourceTitle || gradedResult.title,
          chapter: w.sourceChapter || gradedResult.chapter,
          /* AI-601: real material-source link — w.materialId comes
             straight from the question record's own, already-real
             materialId field (see AutoGrader.js's own additive change),
             never fabricated; "" when the source question genuinely has
             none (e.g. a Mock/QuestionBank-generated Exam Mode question
             with no material behind it). */
          materialId: w.materialId || "",
          knowledgePoint: w.knowledgePoint,
          question: w.text,
          options: w.options,
          yourAnswer: w.yourAnswer,
          correctAnswer: w.correctAnswer,
          explanation: w.explanation,
          /* Sprint AI-147（使用者需求：題目附圖）: real passthrough only,
             same discipline as materialId above — "" when the source
             question genuinely has no figure. */
          figureSvg: w.figureSvg || "",
          errorCount: 1,
          lastError: formatDate(now),
          /* AI-121-12/19: real, immutable creation date — never updated
             by later mistakes (lastError already covers "most recent"),
             the honest source for Home's real "今日新增弱點" KPI. */
          firstError: formatDate(now),
          /* AI-121-12/19: real, set once by recordRetry() below the
             moment correctStreak first reaches 3 — the honest source for
             Home's real "今日解除弱點" KPI. null until then. */
          masteredAt: null,
          bookmarked: false,
          /* AI-121-08: real, persisted, explicit-action-only flag —
             never set true except via archive() below. */
          archived: false,
          /* AI-610: real, persisted retry progress — see recordRetry()
             below. 0 = never retried correctly since the last miss. */
          correctStreak: 0,
          /* AI-128 (知識弱點排版重新設計): real, persisted, CUMULATIVE
             correct-retry count — never reset by a later wrong answer,
             unlike correctStreak (which tracks only the current
             consecutive run and resets to 0 on a miss). Added so the
             Detail Panel can honestly show "正確幾次" as a real total,
             not a proxy for something else. Synced as wrong_book.
             correct_count since 2026-09-29 (it used to be local-only and
             reset to 0 on every fresh session — see pushRecord()). */
          correctCount: 0
        };
        canonicalize(record);
        store.items.push(record);
        touched.push(record);
      }
    });
    persist();
    touched.forEach(pushRecord);
    return clone(touched);
  }

  /* recordRetry(id, wasCorrect) — Sprint AI-111 AI-610: real, persisted
     retry lifecycle. WrongBook.js's 立即重做 (re-answer) flow previously
     only advanced a session-scoped, in-memory-only `masteryTracker` local
     to that one file — invisible to any other page/Runtime and lost on
     reload, so "答對 → 更新 WrongBookRuntime → 同步 Review/Statistics"
     never actually happened. A correct retry now advances the record's
     own real correctStreak (persisted); a wrong retry (sync() already
     bumped errorCount/lastError above) resets it to 0 here too, so both
     entry points agree. AHS.StatisticsRuntime derives 已完成複習/今日待
     複習 straight from this real field — no second, parallel "mastery"
     store anywhere. Additive function; sync/toggleBookmark/reset/etc. are
     unchanged. */
  function recordRetry(id, wasCorrect) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id) {
        var wasMasteredBefore = (store.items[i].correctStreak || 0) >= 3;
        store.items[i].correctStreak = wasCorrect ? (store.items[i].correctStreak || 0) + 1 : 0;
        /* AI-128: cumulative, never reset by a wrong retry — distinct
           from correctStreak above (which wasCorrect ? +1 : RESET TO 0
           on the very same line). A record created before this field
           existed (already-persisted sessionStorage from an older
           session) has correctCount === undefined; `|| 0` covers it the
           same way correctStreak already guards itself above. */
        if (wasCorrect) {
          store.items[i].correctCount = (store.items[i].correctCount || 0) + 1;
        }
        /* AI-121-12/19: real, set exactly once — the calendar day this
           item FIRST reached 已精熟 (3 consecutive correct). A retry that
           keeps an already-mastered item mastered doesn't touch it again
           (never overwritten to "today" on every later correct retry). */
        if (!wasMasteredBefore && store.items[i].correctStreak >= 3) {
          store.items[i].masteredAt = formatDate(new Date());
        } else if (!wasCorrect) {
          store.items[i].masteredAt = null;
        }
        persist();
        pushRecord(store.items[i]);
        return clone(store.items[i]);
      }
    }
    return null;
  }

  /* archive(id) / unarchive(id) — AI-121-08: the ONLY way `archived`
     ever changes by explicit student action (sync() above may also
     auto-unarchive on a real recurring mistake). Never removes the
     record from store.items — "不得真的刪除" holds structurally: list()/
     getById() still return it (with weaknessState "ARCHIVED"), only a
     caller's own UI filter decides whether to hide it by default. */
  function archive(id) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id) {
        store.items[i].archived = true;
        persist();
        pushRecord(store.items[i]);
        return withWeaknessState(store.items[i]);
      }
    }
    return null;
  }

  function unarchive(id) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id) {
        store.items[i].archived = false;
        persist();
        pushRecord(store.items[i]);
        return withWeaknessState(store.items[i]);
      }
    }
    return null;
  }

  /* remove(id) — 2026-11-06（使用者需求：複習完成後可以刪除知識弱點中的
     重點）。軟刪除：設定 deletedAt 並同步到雲端 wrong_book.deleted_at，
     list()/getById()/統計從此不再看到它。回傳是否真的刪除。 */
  function remove(id) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id && visible(store.items[i])) {
        store.items[i].deletedAt = new Date().toISOString();
        persist();
        pushRecord(store.items[i]);
        return true;
      }
    }
    return false;
  }

  /* 2026-11-08（使用者需求：Admin 檢視學生錯題）: 讀出指定學生的錯題，做成
     一個「唯讀」的 runtime（list/getById/isEmpty 等介面與本 Runtime 相同），
     不碰本機 store、不寫回雲端。需要 supabase/migrations/20261108000001 的
     Admin 唯讀 RLS。 */
  function listStudents() {
    if (!AHS.SyncBridge || !AHS.SyncBridge.isConfigured()) { return Promise.resolve([]); }
    return AHS.RepositoryFactory.create().read("student_profiles", "role=eq.STUDENT&deleted_at=is.null&select=id,display_name,mock_student_key&order=display_name")
      .then(function (r) { return (r && Array.isArray(r.data)) ? r.data : []; }, function () { return []; });
  }

  function readOnlyView(studentProfileId, semesterCode) {
    var query = "student_profile_id=eq." + encodeURIComponent(studentProfileId);
    if (semesterCode) { query += "&semester_code=eq." + encodeURIComponent(semesterCode); }
    /* 先挑出每題的代表列再排除已刪除的，否則刪掉的題會被重複列帶回來。 */
    return fetchRows(AHS.RepositoryFactory.create(), query, function (row) { return !!row.deleted_at; }).then(function (result) {
      if (result.error || !Array.isArray(result.data)) { throw new Error((result.error && result.error.message) || "讀取失敗"); }
      var lookups = [];
      var items = result.data.filter(function (row) { return !row.deleted_at; }).map(function (row, i) {
        var item = {
          id: "view_" + (i + 1), supabaseId: row.id,
          questionId: row.local_question_id || row.question_id || "", materialId: row.material_id || "",
          subject: "", options: Array.isArray(row.options) ? row.options : [],
          knowledgePoint: row.knowledge_point, question: row.question_text,
          yourAnswer: row.your_answer, correctAnswer: row.correct_answer, explanation: row.explanation,
          errorCount: row.error_count, correctStreak: row.correct_streak,
          correctCount: Math.max(row.correct_count || 0, row.correct_streak || 0),
          masteredAt: toLocalDate(row.mastered_at), bookmarked: row.bookmarked, archived: row.archived,
          firstError: toLocalDate(row.first_error_at), lastError: toLocalDate(row.last_error_at)
        };
        if (row.subject_id && AHS.SyncBridge && typeof AHS.SyncBridge.subjectCodeFor === "function") {
          lookups.push(AHS.SyncBridge.subjectCodeFor(row.subject_id).then(function (code) { if (code) { item.subject = code; } }));
        }
        return item;
      });
      return Promise.all(lookups).then(function () {
        items.forEach(function (item) {
          if (!item.subject) { item.subject = subjectFromSource(item); }
          canonicalize(item);
        });
        function find(id) { return items.filter(function (it) { return it.id === id; })[0] || null; }
        function none() { return false; }
        return {
          readOnly: true,
          list: function () { return items.map(withWeaknessState); },
          isEmpty: function () { return items.length === 0; },
          getById: function (id) { var it = find(id); return it ? withWeaknessState(it) : null; },
          sync: function () { return []; }, recordRetry: none, toggleBookmark: none,
          archive: none, unarchive: none, remove: none
        };
      });
    });
  }

  function toggleBookmark(id) {
    for (var i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id) {
        store.items[i].bookmarked = !store.items[i].bookmarked;
        persist();
        pushRecord(store.items[i]);
        return store.items[i].bookmarked;
      }
    }
    return false;
  }

  function formatDate(d) {
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    return d.getFullYear() + "/" + pad(d.getMonth() + 1) + "/" + pad(d.getDate());
  }

  /* toLocalDate(value) — a remote timestamptz (or an older raw value
     already persisted locally) -> "YYYY/MM/DD" in the student's own time
     zone; an already-local date passes through unchanged. */
  function toLocalDate(value) {
    if (!value) { return value || null; }
    if (/^\d{4}\/\d{2}\/\d{2}$/.test(value)) { return value; }
    var d = new Date(value);
    return isNaN(d.getTime()) ? value : formatDate(d);
  }

  /* toIsoDate("YYYY/MM/DD") -> "YYYY-MM-DD" for a timestamptz column. */
  function toIsoDate(value) {
    return String(value).replace(/\//g, "-");
  }

  /* writeRow(row, write) — write(row) with a one-time retry without
     correct_count when the column doesn't exist yet (PostgREST PGRST204
     "Could not find the 'correct_count' column"), so deploying this
     code before the migration runs never breaks the rest of the sync. */
  function writeRow(row, write) {
    return write(row).then(function (result) {
      var e = result && result.error;
      var text = e ? String(e.message || "") + " " + JSON.stringify(e.raw || "") : "";
      if (!e || text.indexOf("correct_count") === -1) { return result; }
      var fallback = {};
      Object.keys(row).forEach(function (k) { if (k !== "correct_count") { fallback[k] = row[k]; } });
      return write(fallback);
    });
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /* reset() — test helper; clears back to first-open state. */
  function reset() {
    store = { items: [], seq: 0 };
    persist();
  }

  /* importRecords(records) — Sprint AI-113 AI-804 (Settings: Export/
     Import 學習紀錄). Real, additive merge: appends each valid record
     (must have a questionId — same minimal shape sync() already
     produces) with a freshly assigned id so imported records never
     collide with existing ones. Never replaces/clears existing data —
     Restore (full-session replace) is a separate, explicit action in
     Settings; this is always a merge. Returns the count actually
     imported. */
  function importRecords(records) {
    if (!Array.isArray(records)) { return 0; }
    var count = 0;
    records.forEach(function (r) {
      if (!r || !r.questionId) { return; }
      store.seq += 1;
      var copy = {};
      for (var k in r) { if (Object.prototype.hasOwnProperty.call(r, k)) { copy[k] = r[k]; } }
      copy.id = "wb_" + store.seq;
      store.items.push(copy);
      count += 1;
    });
    if (count) { persist(); }
    return count;
  }

  return {
    list: list,
    isEmpty: isEmpty,
    getById: getById,
    sync: sync,
    recordRetry: recordRetry,
    toggleBookmark: toggleBookmark,
    archive: archive,
    unarchive: unarchive,
    remove: remove,
    weaknessState: weaknessState,
    reset: reset,
    importRecords: importRecords,
    pullFromRepository: pullFromRepository,
    listStudents: listStudents,
    readOnlyView: readOnlyView,
    subjectKeyOf: subjectKeyOf,
    subjectFromSource: subjectFromSource,
    canonicalize: canonicalize
  };
})();
