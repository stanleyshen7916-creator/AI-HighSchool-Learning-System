/* js/runtime/TeachingMaterialLoader.js — Sprint v1.4 "First Real Material
   Workflow" · Module B (Repository Loader).

   Coordinator only, same pattern as js/runtime/ImportRuntime.js: holds no
   material-content store of its own (no title/summary/question data
   lives here), calls only existing, LOCK Runtime write APIs
   (AHS.MaterialRuntime.add / AHS.SummaryRuntime.add /
   AHS.QuestionRuntime.importQuestions — none modified, none extended),
   and never fetches/requires/reads a file itself. Its only input is
   AHS.TeachingMaterialData — the static array js/data/
   TeachingMaterialData.js already loaded via <script> tag, produced
   offline by GenerateTeachingMaterialData.js through the unmodified
   TeachingMaterialAdapter.

   Idempotency (judgment call, flagged — required for correctness, not
   spelled out by the Sprint): MaterialRuntime/SummaryRuntime are
   sessionStorage-persisted (js/core/PersistenceAdapter.js) and REHYDRATE
   on every page load in this multi-page app, so calling initialize()
   again on a later page visit must not re-add the same Package and
   create a duplicate record. This file persists a small
   { packageMaterialId -> MaterialRuntime record id } map of its own,
   through the same already-LOCK PersistenceAdapter every Runtime in this
   repo already uses, purely so it can recognize "already loaded this
   session" — it holds no title/summary/question content, only ids
   already assigned elsewhere, so this is bookkeeping, not a second data
   store ("Loader 不得保存資料" is read as: must not retain material
   DATA — satisfied).

   AHS.QuestionRuntime, by contrast, is intentionally memory-only (see
   docs/PMO/PROJECT_STATUS.json's runtimePersistence.notCovered list) and
   is not even <script>-tagged on every page (e.g. absent from
   materials.html, present on quiz.html) — so importQuestions() is
   re-run on every page load where AHS.QuestionRuntime actually exists,
   using whichever real MaterialRuntime id was already resolved (either
   on this same page, or carried over via the persisted id map from an
   earlier page that did load MaterialRuntime.js). hasExam() guards
   against double-importing within one page load.

   entry.related is intentionally never touched here: a repo-wide search
   found no "related materials" concept in any existing Runtime (see
   TeachingMaterialAdapter.js's own header, judgment call 9) — there is
   nothing to load it into.

   Sprint v1.6 addition — Exam-Mode shape reconciliation (flagged, real
   finding, not spelled out by any Sprint): AHS.QuestionRuntime itself
   accepts any object shape (no gate), but every DOWNSTREAM consumer of
   QuestionRuntime.getSet() hard-codes AHS.QuestionBank's own native
   field names — AHS.AutoGrader.grade() reads q.text/q.correctAnswer/
   q.index/q.knowledgePoint, and js/ui/QuestionCard.js reads
   question.text/question.options[i].key/.text and looks up
   AHS.Subjects[question.subject] with NO fallback (would throw on an
   unknown key). TeachingMaterialAdapter.convertQuestions()'s own output
   (question/answer/plain-string options, no subject/index/knowledgePoint
   at all — by design, matching Sprint AI-103's ImportRuntime.js
   precedent) is therefore NOT directly renderable/gradable as-is. Fixing
   this in the Adapter would violate this Sprint's "不得修改
   TeachingMaterialAdapter API"; fixing it in AutoGrader/QuestionCard
   would violate "不得重寫 Wrong Book" 's spirit and touch LOCK Sprint-4
   files. So the reshaping happens here, in the Loader — this IS
   "Wiring" (Module E's own allowance: "若需最小修改：僅可修改
   Wiring"), not a rewrite of anything downstream.

   Consequence, honestly disclosed: only `single_choice` questions whose
   `answer` matches one of their own `options` verbatim, on a material
   whose `subject` matches one of AHS.Subjects' 9 known Chinese names,
   can flow into this Exam-Mode-compatible shape. true_false/fill_blank/
   calculation/essay questions, and any unmappable subject, are skipped
   here (not fabricated into fake multiple-choice content) — the
   Question Bank record still exists in full inside the Repository/
   TeachingMaterialData.js; only what QuestionRuntime.importQuestions()
   is fed for THIS Exam-Mode path is filtered.

   ---------------------------------------------------------------------
   HOTFIX-002 (post-PAT-FAIL) — bridging a second, independently-built
   Repository that merged into main in parallel with this one.

   Evidence: `git log` shows `data/materials/MaterialRepositoryIndex.js`
   (defines AHS.MaterialRepository, a completely separate store —
   register()/getById()/list()/findBySubject()/findByChapter()/
   findByKeyword() — from a different branch's own EO) and
   `data/materials/CivicsG10Ch5to6Exam20260730.js` (one real, self-
   registering material) were merged via PR #3/#4/#5, alongside a
   "HOTFIX-001" commit that tried to add its OWN
   js/runtime/TeachingMaterialLoader.js exposing `load()` — colliding at
   the exact same file path as this one. The merge conflict resolution
   kept this file's content (initialize()/resolveExamMeta()); the other
   branch's actual bridging logic was lost, while its call sites
   (js/pages/AppHome.js, AppSummary.js, AppLearning.js — each guarded by
   `typeof AHS.TeachingMaterialLoader.load === "function"`) survived and
   silently no-op today, matching the reported PAT-FAIL exactly:
   AHS.MaterialRepository has real data, but nothing reads it.

   Resolution: rather than removing either Repository or rewriting the
   other branch's already-merged, real, non-fabricated content, this
   file now bridges BOTH — `load()` is added as a full synonym of
   initialize() (same guard, same idempotency), and both now also walk
   AHS.MaterialRepository.list() when that global exists, converting
   each record via a second, parallel set of functions below (kept
   fully separate from the Package-shaped functions above — different
   source schema, different origin vocabulary — see judgment calls in
   loadMaterialRepositoryEntry()'s own comment). TeachingMaterialAdapter.js
   is untouched: it remains scoped to this file's OWN docs/TeachingMaterials/
   Package format only, per its own "不得修改 TeachingMaterialAdapter API"
   constraint — this bridge is Loader-local Wiring, the same category of
   change Sprint v1.6 already established as in-scope here. */
window.AHS = window.AHS || {};
AHS.TeachingMaterialLoader = (function () {
  "use strict";

  var STORAGE_KEY = "teachingMaterialLoaderIdMap";
  var OPTION_KEYS = ["A", "B", "C", "D", "E", "F"];
  var initialized = false;

  function loadIdMap() {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.load === "function") {
      var loaded = AHS.PersistenceAdapter.load(STORAGE_KEY);
      if (loaded && typeof loaded === "object") { return loaded; }
    }
    return {};
  }

  function saveIdMap(map) {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.save === "function") {
      AHS.PersistenceAdapter.save(STORAGE_KEY, map);
    }
  }

  function shallowClone(obj) {
    var copy = {};
    Object.keys(obj || {}).forEach(function (key) { copy[key] = obj[key]; });
    return copy;
  }

  /* HOTFIX-002 fix: gated on "does a Summary already exist for this
     MaterialRuntime id" (via findByMaterialId()), not "did THIS call just
     create the MaterialRuntime record" — the two are NOT equivalent.
     learning.html (one of the 3 pages HOTFIX-001 wired to call load())
     does not <script>-tag SummaryRuntime.js at all; if a user's
     session-first page happened to be one lacking SummaryRuntime.js
     (materials.html always has it, but a bare AHS.MaterialRuntime.add()
     call elsewhere would not), the old "only on first id-resolution"
     gate would have permanently skipped the Summary for that session,
     even after navigating to a page that DOES have SummaryRuntime.js.
     Checking real downstream state instead of a proxy is a general
     fix — applies to every page/entry, not just the one that surfaced
     it in testing. */
  function loadSummary(entry, runtimeMaterialId) {
    if (!entry.summary || !AHS.SummaryRuntime ||
        typeof AHS.SummaryRuntime.add !== "function" ||
        typeof AHS.SummaryRuntime.findByMaterialId !== "function") { return; }
    if (AHS.SummaryRuntime.findByMaterialId(runtimeMaterialId).length) { return; }
    var summary = shallowClone(entry.summary);
    summary.materialId = runtimeMaterialId;
    AHS.SummaryRuntime.add(summary);
  }

  function resolveMaterialId(entry, idMap) {
    if (idMap[entry.materialId]) {
      loadSummary(entry, idMap[entry.materialId]);
      return idMap[entry.materialId];
    }
    if (!AHS.MaterialRuntime || typeof AHS.MaterialRuntime.add !== "function") { return null; }
    /* Bug fix (first real Package-track material, tm_1): Package metadata's
       subject is a Chinese display name ("數學"), but MaterialCard.js/
       WrongBook.js/etc. all do AHS.Subjects[record.subject] expecting a real
       key ("math") — some with no fallback, which throws. Remap through the
       same subjectKeyFromChineseName() already used by
       buildExamCompatibleQuestions() below, on a clone so entry.material
       itself (read elsewhere by its own Chinese-name convention) is untouched. */
    var materialForRuntime = shallowClone(entry.material || {});
    var runtimeSubjectKey = subjectKeyFromChineseName(materialForRuntime.subject);
    if (runtimeSubjectKey) { materialForRuntime.subject = runtimeSubjectKey; }
    /* Sprint AI-126B Part 2 v1.1, Task 1/3: originKey carries this
       Package entry's own stable external id ("tm_1", ...) onto the
       MaterialRuntime record — the only way MaterialRuntime.pushProgress()
       can later resolve this record's real Supabase materials.id. */
    materialForRuntime.originKey = entry.materialId;
    var record = AHS.MaterialRuntime.add(materialForRuntime);
    if (!record || !record.id) { return null; }
    idMap[entry.materialId] = record.id;
    saveIdMap(idMap);
    loadSummary(entry, record.id);
    pushMaterial(entry.materialId, materialForRuntime, "PACKAGE");
    return record.id;
  }

  /* isCurrentUserAdmin() — real PO report (DevTools Network showed 11
     `materials` requests failing with 403 on every single Student page
     load): materials is genuinely Admin Only per RLS
     (20260807000005_rls_policies.sql), so pushMaterial() below was
     already expected/documented to fail for every mock student session
     — but it still fired the real network request first and let RLS
     reject it, on every one of this Loader's ~10 Package materials, on
     every page load, for every non-admin student. The current mock
     student's role is already known locally (AHS.WorkspaceRuntime — the
     same Single Source js/pages/AppLogin.js itself reads to label a
     picker row "管理者" vs "學生"), so a non-admin session can now skip
     the doomed request entirely instead of sending it just to watch RLS
     turn it down. Admin sessions are completely unaffected — same
     push/read-then-upsert path as before this fix, byte for byte. */
  function isCurrentUserAdmin() {
    if (!AHS.WorkspaceRuntime || typeof AHS.WorkspaceRuntime.getCurrent !== "function") { return false; }
    var current = AHS.WorkspaceRuntime.getCurrent();
    var student = current && typeof AHS.WorkspaceRuntime.findStudent === "function"
      ? AHS.WorkspaceRuntime.findStudent(current.studentId) : null;
    return !!(student && student.role === "ADMIN");
  }

  /* pushMaterial(originKey, materialForRuntime, sourceTrack) — Sprint
     AI-126B Part 2 v1.1, Task 1 (Material Repository). Fire-and-forget
     read-then-upsert to public.materials, keyed by this material's own
     real, stable origin_key — same pattern every other domain's push
     glue already uses (WrongBook/KnowledgeMastery/Settings). Only ever
     called with a real Package/Repository-track entry (never an
     ordinary Mock/demo Material Center upload — see this file's own
     header on why only real content flows through this Loader at all).
     Honest limitation, not a bug: materials is an Admin Only write per
     RLS (20260807000005_rls_policies.sql) — a non-admin session skips
     this via isCurrentUserAdmin() above (real PO report: 11 doomed
     403s per page load) rather than sending a request RLS was always
     going to reject. Task 2's real Material Migration
     (supabase/seed/0002_materials.sql, applied via elevated --linked
     access) is the actual mechanism that populates materials with real
     rows. This client-side path exists so the capability is genuinely
     wired (Task 1's own "Read/Insert/Update/Delete" ask) and so a real
     admin session can maintain materials without a separate code
     path. */
  function pushMaterial(originKey, materialForRuntime, sourceTrack) {
    if (!AHS.SyncBridge || !AHS.SyncBridge.isConfigured()) { return; }
    var identity = AHS.SyncBridge.identity();
    if (!identity) { return; }
    if (!isCurrentUserAdmin()) { return; }
    AHS.SyncBridge.subjectIdFor(materialForRuntime.subject).then(function (subjectId) {
      if (!subjectId) { return; }
      var repo = AHS.RepositoryFactory.create();
      var row = {
        origin_key: originKey,
        subject_id: subjectId,
        title: materialForRuntime.title || "",
        chapter: materialForRuntime.chapter || "",
        grade: materialForRuntime.grade || "",
        category: materialForRuntime.category || "",
        source_track: sourceTrack,
        created_by: identity.userId
      };
      AHS.SyncBridge.pushFireAndForget(function () {
        return repo.read("materials", "origin_key=eq." + encodeURIComponent(originKey)).then(function (readResult) {
          if (readResult.error) { return readResult; }
          if (readResult.data && readResult.data.length) {
            return repo.update("materials", "id=eq." + readResult.data[0].id, row);
          }
          return repo.insert("materials", row);
        });
      });
    });
  }

  /* pullFromRepository() — additive, new async method (Task 1's Read +
     Task 8 verification). Reads every real materials row this
     authenticated session can see (RLS: select is open to any
     authenticated user, unlike Insert/Update/Delete). Does NOT merge
     into MaterialRuntime's local store — the Package/Repository JS
     content already loaded by load() remains the single, authoritative
     rendering source (no UI/rendering-pipeline change, per this round's
     restrictions); this is a read/verification capability, the same
     honest scope every other domain's pullFromRepository() documents
     for itself. */
  function pullFromRepository() {
    if (!AHS.SyncBridge || !AHS.SyncBridge.isConfigured()) { return Promise.resolve({ pulled: 0 }); }
    var repo = AHS.RepositoryFactory.create();
    return repo.read("materials", "select=origin_key,title,chapter,grade,category,source_track").then(function (result) {
      if (result.error || !Array.isArray(result.data)) { return { pulled: 0, error: result.error }; }
      return { pulled: result.data.length, materials: result.data };
    }).catch(function (err) {
      return { pulled: 0, error: { message: String(err && err.message || err) } };
    });
  }

  function examIdFor(runtimeMaterialId) {
    return "teaching_material_" + runtimeMaterialId;
  }

  /* Reverse-looks-up AHS.Subjects' own real Chinese display names — no
     separate, hand-maintained list, always derived from the same source
     of truth QuestionCard.js itself reads. Returns null (not a guessed
     fallback) when the Package's subject string doesn't match any of
     the 9 known names, e.g. "地球科學" — nothing in this app can safely
     render an unknown subject key today. */
  function subjectKeyFromChineseName(name) {
    if (!AHS.Subjects || !name) { return null; }
    var found = null;
    Object.keys(AHS.Subjects).forEach(function (key) {
      if (AHS.Subjects[key] && AHS.Subjects[key].name === name) { found = key; }
    });
    return found;
  }

  /* Reshapes Package questions into the shape AHS.AutoGrader.grade() and
     js/ui/QuestionCard.js actually require (see the file header for
     why). Only single_choice questions with a resolvable answer, on a
     material with a mappable subject, are included — everything else is
     honestly skipped, never fabricated into fake options. */
  function buildExamCompatibleQuestions(entry, runtimeMaterialId) {
    var subjectKey = subjectKeyFromChineseName(entry.material && entry.material.subject);
    if (!subjectKey) { return []; }
    var chapter = (entry.material && entry.material.chapter) || "";
    var compatible = [];
    (entry.questions || []).forEach(function (q) {
      if (!q) { return; }
      /* 2026-11-23 AHS-BUG：引用圖卻沒有附圖的題目無法作答，暫不出題。 */
      if (q.figureMissing && !q.figureSvg) { return; }
      /* 2026-10-08 題型支援（js/utils/QuestionKind.js）：是非題以「正確／錯誤」
         兩個選項作答；多選題的答案為排序後相連的原 key（"BCD"）；計算／
         填充題看答案後自評，答案 key 固定為 SELF_CORRECT。答案仍是一個
         字串，AutoGrader 以下各 Runtime 的比對方式不變。 */
      var mode = AHS.QuestionKind ? AHS.QuestionKind.modeOfPackage(q) : "choice";
      var options;
      var correctAnswer;
      var answerText = "";
      if (q.type === "true_false") {
        if (q.answer !== "正確" && q.answer !== "錯誤") { return; }
        options = [{ key: "A", text: "正確" }, { key: "B", text: "錯誤" }];
        correctAnswer = q.answer === "正確" ? "A" : "B";
      } else if (mode === "self") {
        if (!AHS.QuestionKind || !String(q.answer || "").trim()) { return; }
        /* 2026-10-27: 改為輸入作答自動批改，答案無法自動比對的（長篇作答、問答題）不出題。 */
        if (!AHS.QuestionKind.gradable(q)) { return; }
        options = [];
        correctAnswer = AHS.QuestionKind.SELF_CORRECT;
        answerText = String(q.answer);
      } else if (q.type === "single_choice") {
        if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > OPTION_KEYS.length) { return; }
        options = q.options.map(function (text, i) { return { key: OPTION_KEYS[i] || String(i), text: text }; });
        if (mode === "multi") {
          var keys = (String(q.answer).match(/\(([A-G])\)/g) || []).map(function (m) { return m.charAt(1); });
          var allKnown = keys.length > 0 && keys.every(function (k) {
            return options.some(function (o) { return o.key === k && o.text.indexOf("(" + k + ")") === 0; });
          });
          if (!allKnown) { return; }
          correctAnswer = AHS.QuestionKind.joinKeys(keys);
        } else {
          var answerIndex = q.options.indexOf(q.answer);
          /* an answer recorded as just its letter, e.g. "(C)" */
          var letter = /^\(([A-F])\)$/.exec(String(q.answer).trim());
          if (answerIndex === -1 && letter) { answerIndex = OPTION_KEYS.indexOf(letter[1]); }
          if (answerIndex === -1 || answerIndex >= options.length) { return; }
          correctAnswer = OPTION_KEYS[answerIndex];
        }
      } else {
        return;
      }
      compatible.push({
        id: q.id,
        index: compatible.length + 1,
        subject: subjectKey,
        text: q.question,
        type: mode === "multi" ? "multiple_choice" : q.type,
        answerMode: mode,
        answerText: answerText,
        options: options,
        correctAnswer: correctAnswer,
        /* Sprint AI-121 AI-121-09 fix: Package-track questions already
           carry a real, richer per-question knowledgePoint string (see
           js/data/TeachingMaterialData.js) — prefer it over the
           chapter-level fallback so Knowledge Analytics operates on the
           real per-question signal, matching repoExamCompatibleQuestions()
           below which never had this collapse bug. chapter remains the
           fallback for the rare question with no real knowledgePoint. */
        knowledgePoint: q.knowledgePoint || chapter,
        explanation: q.explanation || "",
        materialId: runtimeMaterialId,
        questionSource: q.questionSource,
        origin: q.origin,
        page: q.page,
        /* Sprint AI-147（使用者需求：題目附圖）: real passthrough only —
           js/data/TeachingMaterialData.js already carries figureSvg for
           the questions that genuinely have one (see
           TeachingMaterialAdapter.js's own identical passthrough). */
        figureSvg: q.figureSvg || "",
        /* 2026-10-01 出處 (past exam / supplement questions); "" when none. */
        reference: q.reference || "",
        /* 2026-10-02 對應課程 (PAST_EXAM); null when none. */
        mapping: q.mapping || null,
        /* 2026-11-15 題組（承上題等）；"" when none. */
        groupId: q.groupId || ""
      });
    });
    return compatible;
  }

  /* 2026-10-27: 原始試卷與 AI／補充題不再分成 __original／__ai 兩份
     （使用者要求合併）— 每份教材只有一份題庫 examId，平時練習從整份
     題庫抽題，考前總複習列出整份題庫。 */
  /* Re-run on every page load where AHS.QuestionRuntime is present —
     that Runtime is intentionally memory-only, so its store is always
     empty on a fresh page load regardless of what an earlier page
     already did. hasExam() guards a same-page double-call. Calling
     importQuestions() with an empty array is a harmless no-op — hasExam()
     stays false, exactly reflecting "nothing here is Exam-Mode-eligible". */
  function loadQuestions(entry, runtimeMaterialId) {
    if (!AHS.QuestionRuntime || typeof AHS.QuestionRuntime.importQuestions !== "function") { return; }
    var examId = examIdFor(runtimeMaterialId);
    if (typeof AHS.QuestionRuntime.hasExam === "function" && AHS.QuestionRuntime.hasExam(examId)) { return; }
    var questions = buildExamCompatibleQuestions(entry, runtimeMaterialId);
    if (!questions.length) { return; }
    AHS.QuestionRuntime.importQuestions(examId, questions);
    /* Sprint AI-121 AI-121-03: build-once QuestionBank, real content
       only. hasExam() already guarded this call site to "first time
       this examId's questions are known this session" above, so this
       is exactly the one real moment ensureBank() should be offered
       this material's real questions — ensureBank() itself is still
       the one enforcing "never regenerate" across sessions/reloads. */
    if (AHS.QuestionBankRuntime && typeof AHS.QuestionBankRuntime.ensureBank === "function") {
      AHS.QuestionBankRuntime.ensureBank(examId, questions);
    }
  }

  /* resolveExamMeta(examId) — Sprint v1.6 Module C: quiz.html's direct
     entry needs real subject/title/chapter/grade to pass into
     ExamRuntime.startFromExam() (never fabricated). Reverses examId ->
     runtimeMaterialId -> (via the persisted id map) sourceId -> the real
     material's own fields. HOTFIX-002: sourceId may belong to either
     source — AHS.TeachingMaterialData (this file's own Package track) or
     AHS.MaterialRepository (the other, already-merged track) — tried in
     that order. Returns null if any step fails — the caller falls back
     to the normal Exam Mode list, never a fabricated session. */
  function resolveExamMeta(examId) {
    var match = /^teaching_material_(.+)$/.exec(examId || "");
    if (!match) { return null; }
    var runtimeMaterialId = match[1];
    var idMap = loadIdMap();
    var sourceId = null;
    Object.keys(idMap).forEach(function (id) {
      if (idMap[id] === runtimeMaterialId) { sourceId = id; }
    });
    if (!sourceId) { return null; }

    var entries = sourceEntries();
    var entry = null;
    entries.forEach(function (e) { if (e && e.materialId === sourceId) { entry = e; } });
    if (entry && entry.material) {
      return {
        /* Same fix as resolveMaterialId() above: ExamRuntime.startFromExam()
           stores this straight into the exam session's own `subject` field,
           which flows into AutoGrader.grade()/WrongBookRuntime.sync() and
           eventually WrongBook.js's chip() (no fallback) — must be a real
           AHS.Subjects key, not the Package's Chinese display name. Falls
           back to the raw name only if unmappable (pre-existing gap for an
           unknown subject, not newly introduced here). */
        subject: subjectKeyFromChineseName(entry.material.subject) || entry.material.subject,
        title: entry.material.title,
        chapter: entry.material.chapter,
        grade: entry.material.grade
      };
    }

    if (AHS.MaterialRepository && typeof AHS.MaterialRepository.getById === "function") {
      var record = AHS.MaterialRepository.getById(sourceId);
      if (record) {
        var meta = record.metadata || {};
        var summary = record.summary || {};
        return { subject: meta.subject, title: summary.title, chapter: meta.chapter, grade: meta.grade };
      }
    }
    return null;
  }

  /* workspaceAllows(school, semester) — Sprint AI-120 (Workspace
     Repository Integration) AI-120-01: a Repository entry tagged with a
     real school/semester (Sprint AI-119 §9's migration + this Sprint's
     own generator passthrough) only bridges into MaterialRuntime for a
     Workspace whose own School matches AND whose selected Semester(s)
     intersect it — "Student A → 長榮中學 → 高二上 只能看到高二上教材,
     不得出現高一下". An entry with NEITHER field set (not yet migrated)
     stays visible everywhere, unchanged from pre-Sprint-AI-120 behavior
     — never silently disappears for content nobody has classified yet.
     No active Workspace (AHS.WorkspaceRuntime not loaded, or every
     pre-Sprint-AI-119 test that never establishes one) also stays
     unfiltered — same backward-compatibility discipline as
     PersistenceAdapter's own namespace() fallback. */
  function workspaceAllows(school, semester) {
    if (!school && !semester) { return true; }
    if (!AHS.WorkspaceRuntime || typeof AHS.WorkspaceRuntime.getCurrent !== "function") { return true; }
    var ws = AHS.WorkspaceRuntime.getCurrent();
    if (!ws) { return true; }
    if (school && ws.schoolId !== school) { return false; }
    if (semester && ws.semesterIds.indexOf(semester) === -1) { return false; }
    return true;
  }

  function loadEntry(entry, idMap) {
    if (!entry || !entry.materialId || !entry.material) { return; }
    if (!workspaceAllows(entry.material.school, entry.material.semester)) { return; }
    var runtimeMaterialId = resolveMaterialId(entry, idMap);
    if (!runtimeMaterialId) { return; }
    loadQuestions(entry, runtimeMaterialId);
  }

  /* ---------------------------------------------------------------------
     HOTFIX-002: AHS.MaterialRepository bridge (data/materials/*.js's own
     record shape — real field names confirmed by reading
     data/materials/CivicsG10Ch5to6Exam20260730.js, not guessed). Kept
     fully separate from the Package-shaped functions above. */

  /* Sprint AI-143（PO 回報）: 教材分類 must be one of Material Center's
     own real category values (js/ui/MaterialUploadDialog.js's
     CATEGORIES: 課本/講義/考卷/筆記/補充資料/影片/其他) — this used to
     read meta.unit (a chapter/exam-period description like "114學年度
     第二學期第三次段考"), which never matched any of those, so every
     category filter tab silently showed zero Repository-track
     materials. Every real data/materials/*.js record already carries a
     real meta.materialType (課本 for the Chinese/English lesson
     materials, 考卷 for the Civics exam-paper one) — this just never
     read it. Falls back to leaving category unset, never to meta.unit,
     when materialType is missing/invalid — an honest gap beats a
     wrong-but-present one. */
  var REPO_VALID_CATEGORIES = ["課本", "講義", "考卷", "筆記", "補充資料", "影片", "其他"];
  function repoMaterialPartial(record) {
    var meta = record.metadata || {};
    var summary = record.summary || {};
    var partial = { folderId: null };
    if (meta.subject) { partial.subject = meta.subject; } /* already an AHS.Subjects key, e.g. "civics" — this Repository's own convention, unlike the Package track's Chinese-name convention */
    if (meta.grade) { partial.grade = meta.grade; }
    if (meta.chapter) { partial.chapter = meta.chapter; }
    if (meta.materialType && REPO_VALID_CATEGORIES.indexOf(meta.materialType) !== -1) { partial.category = meta.materialType; }
    /* Sprint AI-122 AI-122-06: meta.createdAt was only ever copied into
       partial.date (display-only field, js/ui/MaterialCard.js etc.) —
       never into MaterialRuntime's own real partial.createdAt, so
       js/runtime/MaterialRuntime.js's add() silently defaulted every
       Repository material's createdAt to "right now" (js/runtime/
       MaterialRuntime.js:179's own formatDate(now) fallback), on every
       fresh session. That made 首頁「近三日新增教材」meaningless — a
       Repository material authored months ago would always look
       brand-new. Reading the SAME real meta.createdAt this record
       already carries (data/materials/*.js's own real per-material
       field) into the real createdAt too is additive — partial.date is
       untouched for its own existing display callers. */
    if (meta.createdAt) { partial.date = meta.createdAt; partial.createdAt = meta.createdAt; }
    if (summary.title) { partial.title = summary.title; } /* this record shape HAS a real title field, unlike Package metadata — no derivation judgment call needed here */
    partial.originKey = record.id; /* Sprint AI-126B Part 2 v1.1, Task 1/3 — see resolveMaterialId()'s identical comment above */
    return partial;
  }

  /* Judgment calls (flagged, not specified by either branch's own EO):
     coreConcepts (array of {term,definition}) flattened to "term：definition"
     strings — SummaryRuntime.coreConcepts expects plain strings, and this
     is the only lossless flattening of two real fields, no invention.
     summary.definitions passes straight through (already plain strings).
     summary.keyPoints -> memorize, reusing Sprint AI-103 ImportRuntime.js's
     own precedent for the identical "重點" concept. commonMistakes
     (concept/misconception/...) -> pitfalls as "concept：misconception",
     the closest real match to "易錯重點". reviewSuggestions left unset
     (no equivalent field exists) — SummaryRuntime defaults it to []. */
  function repoSummaryRecord(record, runtimeMaterialId) {
    var meta = record.metadata || {};
    var summary = record.summary || {};
    var out = {
      materialId: runtimeMaterialId,
      coreConcepts: Array.isArray(record.coreConcepts)
        ? record.coreConcepts.map(function (c) { return (c && c.term ? c.term + "：" : "") + ((c && c.definition) || ""); })
        : [],
      definitions: Array.isArray(summary.definitions) ? summary.definitions.slice() : [],
      pitfalls: Array.isArray(record.commonMistakes)
        ? record.commonMistakes.map(function (m) { return (m && m.concept ? m.concept + "：" : "") + ((m && m.misconception) || ""); })
        : [],
      memorize: Array.isArray(summary.keyPoints) ? summary.keyPoints.slice() : []
    };
    if (meta.subject) { out.subject = meta.subject; }
    if (meta.grade) { out.grade = meta.grade; }
    if (meta.chapter) { out.chapter = meta.chapter; }
    if (meta.unit) { out.section = meta.unit; }
    if (summary.title) { out.title = summary.title; }
    return out;
  }

  /* This Repository's own questionBank.singleChoice entries already carry
     options as {key,text} and correctAnswer as a key — the exact shape
     AutoGrader.grade()/QuestionCard.js need, no reshaping required (this
     branch's own EO apparently built directly against that shape).
     fillIn/trueFalse are excluded here for the same honest reason as the
     Package track: js/ui/QuestionCard.js only renders multiple-choice —
     not fabricated into fake options. subject still validated against
     AHS.Subjects defensively (never trust an upstream file blindly, even
     a real, human-reviewed one) — QuestionCard.js has no fallback and
     would throw on an unmapped key. */
  function repoExamCompatibleQuestions(record, runtimeMaterialId) {
    var meta = record.metadata || {};
    var subjectKey = (AHS.Subjects && meta.subject && AHS.Subjects[meta.subject]) ? meta.subject : null;
    if (!subjectKey) { return []; }
    var bank = record.questionBank || {};
    var singleChoice = Array.isArray(bank.singleChoice) ? bank.singleChoice : [];
    var compatible = [];
    singleChoice.forEach(function (q) {
      if (!q || !Array.isArray(q.options) || !q.options.length || !q.correctAnswer) { return; }
      compatible.push({
        id: q.id,
        index: compatible.length + 1,
        subject: subjectKey,
        text: q.text,
        type: "single_choice",
        options: q.options,
        correctAnswer: q.correctAnswer,
        knowledgePoint: q.knowledgePoint || meta.chapter || "",
        explanation: q.explanation || "",
        materialId: runtimeMaterialId,
        questionSource: q.origin === "exam-transcript-verified" ? "ORIGINAL" : "AI_GENERATED",
        origin: q.origin === "exam-transcript-verified" ? "Uploaded Material" : "AI"
      });
    });
    return compatible;
  }

  /* Same fix as loadSummary() above: gated on real downstream state
     (findByMaterialId()), not on "did this call just create the
     MaterialRuntime record" — index.html/summary.html/learning.html
     each independently call load(), and not all of them ship
     SummaryRuntime.js (learning.html doesn't). */
  function loadRepoSummary(record, runtimeMaterialId) {
    if (!AHS.SummaryRuntime || typeof AHS.SummaryRuntime.add !== "function" ||
        typeof AHS.SummaryRuntime.findByMaterialId !== "function") { return; }
    if (AHS.SummaryRuntime.findByMaterialId(runtimeMaterialId).length) { return; }
    AHS.SummaryRuntime.add(repoSummaryRecord(record, runtimeMaterialId));
  }

  function loadMaterialRepositoryEntry(record, idMap) {
    if (!record || !record.id) { return; }
    var meta = record.metadata || {};
    /* workspaceSchool/workspaceSemester, not meta.school/meta.semester —
       this Repository track's own metadata already has an unrelated,
       pre-existing display-string `semester` field (e.g. "第二學期");
       see data/materials/CivicsG10Ch5to6Exam20260730.js's own comment. */
    if (!workspaceAllows(meta.workspaceSchool, meta.workspaceSemester)) { return; }
    var runtimeMaterialId = idMap[record.id];
    if (!runtimeMaterialId) {
      if (!AHS.MaterialRuntime || typeof AHS.MaterialRuntime.add !== "function") { return; }
      var materialPartial = repoMaterialPartial(record);
      var added = AHS.MaterialRuntime.add(materialPartial);
      if (!added || !added.id) { return; }
      runtimeMaterialId = added.id;
      idMap[record.id] = runtimeMaterialId;
      saveIdMap(idMap);
      pushMaterial(record.id, materialPartial, "REPOSITORY");
    }
    loadRepoSummary(record, runtimeMaterialId);
    if (!AHS.QuestionRuntime || typeof AHS.QuestionRuntime.importQuestions !== "function") { return; }
    var examId = examIdFor(runtimeMaterialId);
    if (typeof AHS.QuestionRuntime.hasExam === "function" && AHS.QuestionRuntime.hasExam(examId)) { return; }
    var questions = repoExamCompatibleQuestions(record, runtimeMaterialId);
    if (!questions.length) { return; }
    AHS.QuestionRuntime.importQuestions(examId, questions);
    if (AHS.QuestionBankRuntime && typeof AHS.QuestionBankRuntime.ensureBank === "function") {
      AHS.QuestionBankRuntime.ensureBank(examId, questions);
    }
  }

  function loadMaterialRepository(idMap) {
    if (!AHS.MaterialRepository || typeof AHS.MaterialRepository.list !== "function") { return; }
    AHS.MaterialRepository.list().forEach(function (record) { loadMaterialRepositoryEntry(record, idMap); });
  }

  /* load() / initialize() — safe to call on every page, safe to call
     more than once per page (both HOTFIX-001's call sites and this
     file's own use `load`/`initialize` respectively — both names now do
     the same full work). No-ops entirely when neither
     AHS.TeachingMaterialData nor AHS.MaterialRepository has anything —
     the existing Empty State is untouched either way. */
  /* 2026-10-06 刪除雲端教材：
     - pendingDeleted：管理者剛從平台刪除、GitHub Pages 尚未部署的教材包（tm_N），先在這個
       瀏覽器隱藏；部署後平台資料已沒有它，就從清單移除（之後重新上傳拿到相同編號也能顯示）。
     - 過去「刪除」只刪本機副本、重新載入又出現；反過來，平台資料已移除的教材也一直留在
       每個人的本機資料裡。載入時一併清掉平台資料已不存在的教材包。 */
  var DELETED_KEY = "teachingMaterial:pendingDeleted";
  function pendingDeleted() {
    var list = AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.loadGlobal === "function"
      ? AHS.PersistenceAdapter.loadGlobal(DELETED_KEY) : null;
    return Array.isArray(list) ? list : [];
  }
  function savePendingDeleted(list) {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.saveGlobal === "function") {
      AHS.PersistenceAdapter.saveGlobal(DELETED_KEY, list.length ? list : null);
    }
  }
  function dropRuntimeMaterial(sourceId, idMap) {
    if (!idMap[sourceId]) { return false; }
    if (AHS.MaterialRuntime && typeof AHS.MaterialRuntime.remove === "function") { AHS.MaterialRuntime.remove(idMap[sourceId]); }
    delete idMap[sourceId];
    return true;
  }
  function markDeleted(materialId) {
    var list = pendingDeleted();
    if (list.indexOf(materialId) === -1) { list.push(materialId); savePendingDeleted(list); }
    var idMap = loadIdMap();
    if (dropRuntimeMaterial(materialId, idMap)) { saveIdMap(idMap); }
  }

  /* queue 9.4 (T4) — where the entries come from.
     Until now only AHS.TeachingMaterialData (the one 4.7 MB array). A page may instead load the small
     AHS.TeachingMaterialIndex (js/data/TeachingMaterialIndex.js) and fetch a material's summary / questions on demand
     (TeachingMaterialContentLoader): every material still gets its MaterialRuntime record from the index alone;
     its Summary and Exam-Mode questions are imported when its content is there (already loaded, or via loadContent()).
     With TeachingMaterialData present — every page today — behavior is exactly what it was. */
  function entryFromIndex(rec, content) {
    var e = { materialId: rec.materialId, material: rec.material, related: rec.related };
    if (content) {
      e.summary = content.summary;
      e.questions = content.questions || [];
      if (content.variants) { e.variants = content.variants; }
    } else {
      e.questions = [];
    }
    return e;
  }
  /* T5: the same entries every other reader gets (AHS.TeachingMaterialSource); the fallback keeps pages and tests that
     do not load that file working exactly as before. */
  function sourceEntries() {
    if (AHS.TeachingMaterialSource) { return AHS.TeachingMaterialSource.entries(); }
    if (Array.isArray(AHS.TeachingMaterialData)) { return AHS.TeachingMaterialData; }
    if (!Array.isArray(AHS.TeachingMaterialIndex)) { return []; }
    var store = AHS.TeachingMaterialContentStore || {};
    return AHS.TeachingMaterialIndex.map(function (rec) { return entryFromIndex(rec, store[rec.materialId]); });
  }

  /* loadContent(sourceId) — make sure one material's summary and questions are in their Runtimes. Resolves with the
     MaterialRuntime id (null when the material is not for this Workspace / cannot be added). */
  function loadContent(sourceId) {
    var rec = (Array.isArray(AHS.TeachingMaterialIndex) ? AHS.TeachingMaterialIndex : []).filter(function (r) { return r && r.materialId === sourceId; })[0];
    if (Array.isArray(AHS.TeachingMaterialData) || !rec) {
      // the full array is already here (or the material is unknown to the index): nothing to fetch
      return Promise.resolve(runtimeIdFor(sourceId));
    }
    if (!AHS.TeachingMaterialContentLoader) { return Promise.reject(new Error("TeachingMaterialContentLoader is not loaded")); }
    return AHS.TeachingMaterialContentLoader.ensure(sourceId).then(function (content) {
      var entry = entryFromIndex(rec, content);
      if (!entry.material || !workspaceAllows(entry.material.school, entry.material.semester)) { return null; }
      var idMap = loadIdMap();
      var runtimeMaterialId = resolveMaterialId(entry, idMap);
      if (!runtimeMaterialId) { return null; }
      loadQuestions(entry, runtimeMaterialId);
      return runtimeMaterialId;
    });
  }

  function load() {
    if (initialized) { return; }
    initialized = true;
    var idMap = loadIdMap();
    var entries = sourceEntries();
    var present = {};
    entries.forEach(function (entry) { if (entry && entry.materialId) { present[entry.materialId] = true; } });
    var deleted = pendingDeleted().filter(function (id) { return present[id]; });
    savePendingDeleted(deleted);
    if (entries.length) {
      var pruned = false;
      Object.keys(idMap).forEach(function (sourceId) {
        if (/^tm_\d+$/.test(sourceId) && (!present[sourceId] || deleted.indexOf(sourceId) !== -1)) {
          pruned = dropRuntimeMaterial(sourceId, idMap) || pruned;
        }
      });
      if (pruned) { saveIdMap(idMap); }
    }
    entries.forEach(function (entry) {
      if (deleted.indexOf(entry.materialId) !== -1) { return; }
      loadEntry(entry, idMap);
    });
    loadMaterialRepository(idMap);
  }

  /* importContent() — 2026-12-29: for a page that rendered before its content files arrived (首頁). load() already
     made the material records from the index; this imports the Exam-Mode questions / QuestionBank of whatever content
     is there now. Safe to call again: loadQuestions() skips an exam that is already imported. */
  function importContent() {
    var idMap = loadIdMap();
    var deleted = pendingDeleted();
    sourceEntries().forEach(function (entry) {
      if (entry && deleted.indexOf(entry.materialId) === -1) { loadEntry(entry, idMap); }
    });
  }

  /* reset() — test helper only; mirrors every Runtime's own reset(),
     never called anywhere in the running app. */
  function reset() {
    initialized = false;
  }

  /* runtimeIdFor(sourceId) — 2026-09-30 學習助教: the MaterialRuntime id a
     source material (tm_N / repository id) was loaded as, for linking to
     materials.html?id=… ; null when it hasn't been loaded. */
  function runtimeIdFor(sourceId) {
    return loadIdMap()[sourceId] || null;
  }

  /* sourceIdFor(runtimeId) — 2026-11-27 AHS-FEAT: the reverse of
     runtimeIdFor(); null when that runtime id isn't a loaded source. */
  function sourceIdFor(runtimeId) {
    var idMap = loadIdMap();
    var keys = Object.keys(idMap);
    for (var i = 0; i < keys.length; i++) {
      if (idMap[keys[i]] === runtimeId) { return keys[i]; }
    }
    return null;
  }

  return {
    initialize: load,
    load: load,
    loadContent: loadContent,
    markDeleted: markDeleted,
    resolveExamMeta: resolveExamMeta,
    runtimeIdFor: runtimeIdFor,
    sourceIdFor: sourceIdFor,
    reset: reset,
    /* Sprint AI-117 AI-117-08: exposed so
       tests/regression/AnalyticsRegression.js can exercise the real
       Assessment Mode split directly (same function loadQuestions()/
       loadMaterialRepositoryEntry() already call internally above — not
       a second implementation for tests to drift from). */
    pullFromRepository: pullFromRepository,
    importContent: importContent
  };
})();
