/* js/runtime/QuestionBankRuntime.js — Sprint AI-121 (Learning Knowledge
   Engine) AI-121-03: the persisted, per-material QuestionBank the rest of
   this Sprint's Learning Engine is built on.

   "固定建立題庫（例如 50 題）...QuestionBank 建立一次永久保存，不因重新
   進入教材而重新產生" is read literally, but honestly: this repository's
   real shipped Repository materials (tm_1~4 etc.) do not have 50 real
   questions each — some have 6, some have fewer. Padding a bank to a
   fixed 50 with fabricated content would violate this project's absolute
   "never fabricate to hit a number" rule. So MAX_BANK_SIZE below is a
   CEILING (never generate/store more than this many), never a floor —
   a bank built from N real questions (N < 50) stays N questions forever,
   honestly small.

   Source of "real questions" is whatever the caller already assembled
   through 100% existing, unmodified real pipelines — this Runtime never
   calls QuestionBank.generate()/QuestionGenerationRuntime itself and
   never invents a single question; it only decides ONCE, per examId,
   which of the caller's already-real questions become the permanent bank,
   and remembers that decision so a later call with a different (or empty)
   `questions` array can never regenerate/shrink/grow it.

   2027-01-02: only the draw cycles are persisted; the bank itself is
   rebuilt on every page load (see persist()).
   Persisted via AHS.PersistenceAdapter (same Workspace-namespaced,
   sessionStorage-backed pattern every other Runtime in this repo already
   uses — not a new persistence mechanism, "not localStorage"). Public API
   is additive only; no existing Runtime's API is touched by this file. */
window.AHS = window.AHS || {};
AHS.QuestionBankRuntime = (function () {
  "use strict";

  var STORAGE_KEY = "questionBankRuntime";
  /* 2026-10-01: was 50, which silently dropped real questions that were
     never drawn (tm_12 has 57, tm_4 60, and 補充題庫 grows banks further)
     — against drawCycle()'s own "每一題均必須要出到". 300 is still only a
     safety ceiling. */
  var MAX_BANK_SIZE = 300;

  function hydrate() {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.load === "function") {
      var loaded = AHS.PersistenceAdapter.load(STORAGE_KEY);
      if (loaded && loaded.banks && typeof loaded.banks === "object") {
        /* cycles (additive field): older persisted stores predate
           drawCycle() and won't have it — default to {} rather than
           treating the whole store as invalid. */
        if (!loaded.cycles || typeof loaded.cycles !== "object") { loaded.cycles = {}; }
        return loaded;
      }
    }
    return null;
  }

  /* 2027-01-02：只存抽題袋（題號），不存題庫內容。整份題庫約 6MB，會塞滿 iPad Safari
     約 5MB 的分頁暫存，作答紀錄因此存不進去。題庫每頁由 TeachingMaterialLoader 重新建立。 */
  function persist() {
    if (!AHS.PersistenceAdapter || typeof AHS.PersistenceAdapter.save !== "function") { return; }
    AHS.PersistenceAdapter.save(STORAGE_KEY, { banks: {}, cycles: store.cycles });
  }

  var store = hydrate() || { banks: {}, cycles: {} };
  /* 舊版留在暫存裡的題庫內容立刻清掉，騰出空間。 */
  if (Object.keys(store.banks).length) { persist(); }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function hasBank(examId) {
    return !!(examId && store.banks[examId] && store.banks[examId].length);
  }

  /* ensureBank(examId, questions) — build-once. First real call for this
     examId permanently captures whatever real questions exist right now
     (capped at MAX_BANK_SIZE, never padded to reach it — an honestly
     small real set of e.g. 6 questions stays a 6-question bank forever).
     Every subsequent call for the same examId is a no-op read: it returns
     the already-built bank unchanged, even if `questions` this time
     differs — "不因重新進入教材而重新產生". */
  function ensureBank(examId, questions) {
    if (!examId) { return []; }
    if (hasBank(examId)) { return clone(store.banks[examId]); }
    var real = Array.isArray(questions) ? questions : [];
    if (!real.length) { return []; }
    store.banks[examId] = clone(real).slice(0, MAX_BANK_SIZE);
    return clone(store.banks[examId]);
  }

  function getBank(examId) {
    return hasBank(examId) ? clone(store.banks[examId]) : [];
  }

  function bankSize(examId) {
    return hasBank(examId) ? store.banks[examId].length : 0;
  }

  /* drawRandom(examId, n) — a real random redraw of up to n questions
     from the already-built, permanent bank (Fisher-Yates on a clone; the
     stored bank's own order is never mutated). This is the "再次測試
     隨機抽 10 題" mechanism (AI-121-07) — never more questions than the
     bank honestly has (a 6-question bank asked for 10 returns all 6,
     not padded). */
  /* 可練習範圍（老師教到哪）：沒載入 StudyPlanRuntime 的頁面不受限。 */
  function inScope(bank) {
    var plan = window.AHS && AHS.StudyPlanRuntime;
    return plan && typeof plan.scope === "function" ? plan.scope(bank) : bank;
  }

  function drawRandom(examId, n) {
    var bank = inScope(getBank(examId));
    /* 2026-11-15 題組：整組一起抽、連續排列（可略超過 n，不拆組）。 */
    if (window.AHS && AHS.QuestionGroups) {
      var grouped = AHS.QuestionGroups.shuffle(bank);
      return typeof n === "number" ? AHS.QuestionGroups.take(grouped, n) : grouped;
    }
    for (var i = bank.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = bank[i]; bank[i] = bank[j]; bank[j] = tmp;
    }
    return typeof n === "number" ? bank.slice(0, n) : bank;
  }

  function shuffledIds(bank) {
    /* 2026-11-15 題組：抽題袋內同組題目相鄰且依原順序。 */
    if (window.AHS && AHS.QuestionGroups) {
      return AHS.QuestionGroups.shuffle(bank).map(function (q) { return q.id; });
    }
    var ids = bank.map(function (q) { return q.id; });
    for (var i = ids.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = ids[i]; ids[i] = ids[j]; ids[j] = tmp;
    }
    return ids;
  }

  function findById(bank, id) {
    for (var i = 0; i < bank.length; i++) { if (bank[i].id === id) { return bank[i]; } }
    return null;
  }

  /* ---- 2026-12-14 跨天不重抽（PO 要求）----
     抽題袋只活在這個瀏覽器分頁，關掉就歸零、會再抽到做過的題。交卷作答過的題號另外按
     教材記下（題號固定，例 tm_164_q3 → tm_164），並存到 Supabase quiz_done，換天、換裝置
     都不重抽；一份題庫全部做過一輪後，round 加 1、清空重新開始。 */
  var DONE_KEY = "quizDone";
  var DONE_TABLE = "quiz_done";

  function materialKey(qid) { return String(qid).replace(/_q[^_]*$/, ""); }
  function loadDone() {
    var adapter = AHS.PersistenceAdapter;
    var loaded = adapter && typeof adapter.load === "function" ? adapter.load(DONE_KEY) : null;
    return loaded && typeof loaded === "object" ? loaded : {};
  }
  function saveDone(done) {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.save === "function") { AHS.PersistenceAdapter.save(DONE_KEY, done); }
  }
  function doneLookup() {
    var done = loadDone();
    var hit = {};
    Object.keys(done).forEach(function (key) { (done[key].ids || []).forEach(function (id) { hit[id] = true; }); });
    return hit;
  }

  /* 這份題庫全部做過了：相關教材開新的一輪。回傳目前做過的題號。 */
  function doneForBank(bank) {
    var hit = doneLookup();
    if (!bank.length || bank.some(function (q) { return !hit[q.id]; })) { return hit; }
    var done = loadDone();
    var keys = {};
    bank.forEach(function (q) { keys[materialKey(q.id)] = true; });
    Object.keys(keys).forEach(function (key) { done[key] = { round: (done[key] ? done[key].round : 0) + 1, ids: [] }; });
    saveDone(done);
    pushDone(Object.keys(keys));
    return doneLookup();
  }

  /* recordDone(ids) — 交卷時呼叫：這些題目本輪不再抽。 */
  function recordDone(ids) {
    var done = loadDone();
    var touched = {};
    (ids || []).forEach(function (id) {
      if (!id) { return; }
      var key = materialKey(id);
      var entry = done[key] || (done[key] = { round: 0, ids: [] });
      if (entry.ids.indexOf(id) === -1) { entry.ids.push(id); touched[key] = true; }
    });
    saveDone(done);
    pushDone(Object.keys(touched));
  }

  /* 兩邊紀錄合併：輪次新的為準，同一輪取聯集。 */
  function mergeEntry(a, b) {
    if (!a) { return b; }
    if (!b || a.round > b.round) { return a; }
    if (b.round > a.round) { return b; }
    var ids = a.ids.slice();
    b.ids.forEach(function (id) { if (ids.indexOf(id) === -1) { ids.push(id); } });
    return { round: a.round, ids: ids };
  }
  function fromRow(row) { return { round: Number(row.round) || 0, ids: Array.isArray(row.question_ids) ? row.question_ids : [] }; }

  function cloud() {
    if (!AHS.SyncBridge || typeof AHS.SyncBridge.isConfigured !== "function" || !AHS.SyncBridge.isConfigured()) { return null; }
    var identity = AHS.SyncBridge.identity();
    if (!identity || !AHS.RepositoryFactory) { return null; }
    return { identity: identity, repo: AHS.RepositoryFactory.create() };
  }

  /* 先讀再寫（合併雲端那一列），兩台裝置交錯作答不會互相蓋掉。失敗不影響作答。 */
  function pushDone(keys) {
    var c = cloud();
    if (!c || !keys.length) { return; }
    keys.forEach(function (key) {
      var send = function () {
        var query = "student_profile_id=eq." + c.identity.studentProfileId + "&material_key=eq." + encodeURIComponent(key);
        return c.repo.read(DONE_TABLE, query).then(function (r) {
          if (r.error) { return r; }
          var row = r.data && r.data[0];
          var merged = mergeEntry(loadDone()[key], row ? fromRow(row) : null);
          if (!merged) { return r; }
          var patch = { round: merged.round, question_ids: merged.ids };
          if (row) { return c.repo.update(DONE_TABLE, query, patch); }
          return c.repo.insert(DONE_TABLE, Object.assign({ user_id: c.identity.userId,
            student_profile_id: c.identity.studentProfileId, material_key: key }, patch));
        });
      };
      if (typeof AHS.SyncBridge.pushFireAndForget === "function") { AHS.SyncBridge.pushFireAndForget(send); } else { send(); }
    });
  }

  /* 頁面載入時（RepositorySync）：併入雲端紀錄，並補傳本機較多的部分。 */
  function pullFromRepository() {
    var c = cloud();
    if (!c) { return Promise.resolve({ pulled: 0 }); }
    return c.repo.read(DONE_TABLE, "student_profile_id=eq." + c.identity.studentProfileId + "&limit=1000").then(function (r) {
      if (r.error || !Array.isArray(r.data)) { return { pulled: 0, error: r.error }; }
      var done = loadDone();
      var remote = {};
      r.data.forEach(function (row) {
        remote[row.material_key] = fromRow(row);
        done[row.material_key] = mergeEntry(done[row.material_key], remote[row.material_key]);
      });
      saveDone(done);
      pushDone(Object.keys(done).filter(function (key) {
        var there = remote[key];
        return !there || there.round < done[key].round || there.ids.length < done[key].ids.length;
      }));
      return { pulled: r.data.length };
    });
  }

  /* drawCycle(examId, n) — "可重複，但每一題均必須要出到": unlike
     drawRandom() (an independent reshuffle every call, so the same
     question can come back on the very next draw), this draws from a
     persisted, real "shuffled bag" per examId — store.cycles[examId].
     remaining — that never hands out a question a SECOND time until
     every question in the bank has been drawn once. When the bag runs
     dry mid-draw, a fresh bag is shuffled and drawing continues from it
     (so 平時練習/正式測驗's own real re-entry across separate sessions
     is what "可重複" refers to — never within the same single draw,
     which is capped at the bank's own real size so one exam can never
     contain the same question twice). Persists via the same
     AHS.PersistenceAdapter store this file already uses, so the bag
     survives page reloads exactly like the bank itself does. Returns
     real question objects (not just ids), honestly fewer than n when
     the bank itself is smaller than n (same "never padded" rule
     drawRandom() already documents). */
  function drawCycle(examId, n) {
    var bank = inScope(getBank(examId));
    if (!bank.length) { return []; }
    var count = Math.min(typeof n === "number" ? n : bank.length, bank.length);
    var done = doneForBank(bank);
    var notDone = function (id) { return !done[id]; };
    var cycle = store.cycles[examId];
    var usable = {};
    bank.forEach(function (q) { usable[q.id] = true; });
    if (cycle && Array.isArray(cycle.remaining)) {
      cycle.remaining = cycle.remaining.filter(function (id) { return usable[id] && notDone(id); });
    }
    if (!cycle || !Array.isArray(cycle.remaining) || !cycle.remaining.length) {
      cycle = { remaining: shuffledIds(bank).filter(notDone) };
      store.cycles[examId] = cycle;
    }
    var drawn = [];
    var drawnThisCall = {};
    for (var i = 0; i < count; i++) {
      if (!cycle.remaining.length) {
        /* Fresh cycle mid-draw (n >= bank size, or a small leftover):
           must exclude ids already picked THIS call, or a reshuffle of
           the full bank could hand back a question already in `drawn`,
           putting the same question twice in one exam — count is
           already capped to bank.length, so bank.length - drawn.length
           unused ids always exist to fill the rest of this draw. */
        var rest = shuffledIds(bank).filter(function (id) { return !drawnThisCall[id]; });
        /* 還沒做過的排前面；不夠一次的量才用做過的題補。 */
        cycle.remaining = rest.filter(notDone).concat(rest.filter(function (id) { return done[id]; }));
      }
      var id = cycle.remaining.shift();
      drawnThisCall[id] = true;
      var q = findById(bank, id);
      if (q) { drawn.push(clone(q)); }
    }
    /* 2026-11-15 題組：抽到一半的題組，從袋中補齊同組其餘題目，不拆組。 */
    if (window.AHS && AHS.QuestionGroups && drawn.length) {
      var full = AHS.QuestionGroups.regroup(drawn, bank);
      if (full.length > drawn.length) {
        var had = {};
        drawn.forEach(function (d) { had[d.id] = true; });
        var added = {};
        full.forEach(function (f) { if (!had[f.id]) { added[f.id] = true; } });
        cycle.remaining = cycle.remaining.filter(function (rid) { return !added[rid]; });
        drawn = full.map(function (f) { return had[f.id] ? f : clone(f); });
      }
    }
    persist();
    return drawn;
  }

  /* undrawnIds(examId) — 2026-10-01 綜合隨機練習: ids still waiting in the
     current drawCycle() bag (the whole bank when no cycle has started);
     null when no bank exists yet for this examId. */
  function undrawnIds(examId) {
    if (!hasBank(examId)) { return null; }
    var done = doneForBank(store.banks[examId]);
    var notDone = function (id) { return !done[id]; };
    var cycle = store.cycles[examId];
    var left = cycle && Array.isArray(cycle.remaining) ? cycle.remaining.filter(notDone) : [];
    return left.length ? left : store.banks[examId].map(function (q) { return q.id; }).filter(notDone);
  }

  /* markDrawn(examId, ids) — 綜合隨機練習 drew these questions outside
     drawCycle(): take them out of the current bag so that material's own
     平時練習 doesn't hand them straight back. No-op without a bank. */
  function markDrawn(examId, ids) {
    if (!hasBank(examId) || !Array.isArray(ids) || !ids.length) { return; }
    var cycle = store.cycles[examId];
    if (!cycle || !Array.isArray(cycle.remaining) || !cycle.remaining.length) {
      cycle = { remaining: shuffledIds(store.banks[examId]) };
      store.cycles[examId] = cycle;
    }
    var drop = {};
    ids.forEach(function (id) { drop[id] = true; });
    cycle.remaining = cycle.remaining.filter(function (id) { return !drop[id]; });
    persist();
  }

  /* reset() — test helper; clears every built bank back to first-open
     state, same convention every other Runtime's reset() already uses. */
  function reset() {
    store = { banks: {}, cycles: {} };
    persist();
    saveDone({});
  }

  return {
    ensureBank: ensureBank,
    hasBank: hasBank,
    getBank: getBank,
    bankSize: bankSize,
    drawRandom: drawRandom,
    drawCycle: drawCycle,
    undrawnIds: undrawnIds,
    markDrawn: markDrawn,
    recordDone: recordDone,
    pullFromRepository: pullFromRepository,
    reset: reset,
    MAX_BANK_SIZE: MAX_BANK_SIZE
  };
})();
