/* js/runtime/StudyCheckinRuntime.js — 「今日學習」各科完成紀錄（自己勾選）。
   一天一筆：{ 科目代碼: { done: true/false, at: 毫秒 } }。
   練習成績也記在同一筆，一次一個鍵 "result:…"：{ done: true, at, result: { kind, title, right, total, wrong } }。
   每一題的作答另記 "q:tm_N_qM"：{ done: 最近一次是否答對, at, n: 當天作答次數 }。
   存 sessionStorage（PersistenceAdapter）＋ Supabase study_checkins（一位學生一天一列）。
   合併規則：逐科比 at，新的為準，所以取消勾選與換裝置都不會互相蓋掉。 */
window.AHS = window.AHS || {};
AHS.StudyCheckinRuntime = (function () {
  "use strict";

  var STORAGE_KEY = "studyCheckins";
  var TABLE = "study_checkins";
  var HISTORY_DAYS = 14;

  function dayKey(date) {
    var d = date || new Date();
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  /* 外來資料（暫存、雲端）逐欄檢查。 */
  function sanitize(raw) {
    var out = {};
    if (!raw || typeof raw !== "object") { return out; }
    Object.keys(raw).forEach(function (code) {
      var v = raw[code];
      if (v && typeof v.done === "boolean" && typeof v.at === "number") {
        out[code] = { done: v.done, at: v.at };
        if (typeof v.n === "number") { out[code].n = v.n; }
        var r = v.result;
        if (r && typeof r.title === "string" && typeof r.right === "number" && typeof r.total === "number") {
          out[code].result = { kind: String(r.kind || ""), title: r.title, right: r.right, total: r.total,
            wrong: Array.isArray(r.wrong) ? r.wrong.map(String) : [] };
        }
      }
    });
    return out;
  }

  function merge(a, b) {
    var out = sanitize(a);
    var other = sanitize(b);
    Object.keys(other).forEach(function (code) {
      if (!out[code] || other[code].at > out[code].at) { out[code] = other[code]; }
    });
    return out;
  }

  /* { days: { "YYYY-MM-DD": entry }, pending: { "YYYY-MM-DD": true } } — pending 是還沒寫進雲端的日期。 */
  function load() {
    var adapter = AHS.PersistenceAdapter;
    var raw = adapter && typeof adapter.load === "function" ? adapter.load(STORAGE_KEY) : null;
    return { days: (raw && raw.days) || {}, pending: (raw && raw.pending) || {} };
  }

  function save(store) {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.save === "function") {
      AHS.PersistenceAdapter.save(STORAGE_KEY, store);
    }
  }

  function doneCodes(day) {
    var entry = sanitize(load().days[day]);
    return Object.keys(entry).filter(function (code) { return entry[code].done; });
  }

  function entry(day) { return sanitize(load().days[day]); }
  function allDays() { return Object.keys(load().days); }

  function cloud() {
    if (!AHS.SyncBridge || typeof AHS.SyncBridge.isConfigured !== "function" || !AHS.SyncBridge.isConfigured()) { return null; }
    var identity = AHS.SyncBridge.identity();
    if (!identity || !AHS.RepositoryFactory) { return null; }
    return { identity: identity, repo: AHS.RepositoryFactory.create() };
  }

  function announce() {
    if (typeof window.dispatchEvent === "function" && typeof window.CustomEvent === "function") {
      window.dispatchEvent(new window.CustomEvent("ahs:study-checkin-synced"));
    }
  }

  function rowQuery(c, day) { return "student_profile_id=eq." + c.identity.studentProfileId + "&day=eq." + day; }

  function pushDay(c, day) {
    var sent;
    return c.repo.read(TABLE, rowQuery(c, day)).then(function (r) {
      if (r.error) { return r; }
      var row = r.data && r.data[0];
      sent = JSON.stringify(load().days[day]);
      var subjects = merge(row && row.subjects, load().days[day]);
      if (row) { return c.repo.update(TABLE, rowQuery(c, day), { subjects: subjects }); }
      return c.repo.insert(TABLE, { user_id: c.identity.userId,
        student_profile_id: c.identity.studentProfileId, day: day, subjects: subjects });
    }).then(function (r) {
      if (r && r.error) { throw r.error; }
      var store = load();
      /* 上傳途中又有新紀錄就保留 pending，排隊的下一步會再送。 */
      if (JSON.stringify(store.days[day]) === sent) { delete store.pending[day]; }
      save(store);
    });
  }

  /* 寫入排隊執行，避免連點時同時新增兩列。失敗的日期留在 pending，下次再送。 */
  var queue = Promise.resolve();
  function push() {
    var c = cloud();
    if (!c) { return queue; }
    queue = queue.then(function () {
      return Object.keys(load().pending).reduce(function (chain, day) {
        return chain.then(function () { return pushDay(c, day); });
      }, Promise.resolve());
    }).then(announce, function (err) {
      if (window.console && console.warn) { console.warn("StudyCheckinRuntime: 雲端儲存失敗 —", err); }
      announce();
    });
    return queue;
  }

  function write(day, code, value) {
    var store = load();
    var entry = sanitize(store.days[day]);
    entry[code] = value;
    store.days[day] = entry;
    store.pending[day] = true;
    save(store);
    return push();
  }

  function set(day, code, done) { return write(day, code, { done: !!done, at: Date.now() }); }

  /* 一次練習的成績；鍵值帶時間與亂數，同一天做幾次就有幾筆。 */
  function record(result) {
    var at = Date.now();
    var code = "result:" + at + "-" + Math.floor(Math.random() * 10000);
    return write(dayKey(new Date(at)), code, { done: true, at: at, result: result });
  }

  /* 第三次月考對照表裡的題目才記（AHS.SectionData），其他考次不佔空間。 */
  function answered(questionId, correct) {
    var m = /^(tm_\d+)_q\d+/.exec(String(questionId || ""));
    var map = AHS.SectionData;
    if (!m || !map || !(map.questions[m[1]] || (map.materials[m[1]] && !map.materials[m[1]].sections))) { return; }
    var at = Date.now();
    var day = dayKey(new Date(at));
    var code = "q:" + m[0];
    var before = entry(day)[code];
    write(day, code, { done: !!correct, at: at, n: ((before && before.n) || 0) + 1 });
  }

  /* 只讀一次暫存：每個鍵值最新的一筆，times 是各天作答次數合計。 */
  function latestByPrefix(prefix) {
    var days = load().days;
    var out = {};
    Object.keys(days).forEach(function (day) {
      var e = sanitize(days[day]);
      Object.keys(e).forEach(function (code) {
        if (code.indexOf(prefix) !== 0) { return; }
        var key = code.slice(prefix.length);
        var v = e[code];
        var seen = out[key] || { at: 0, done: false, times: 0 };
        seen.times += v.n || 1;
        if (v.at > seen.at) { seen.at = v.at; seen.done = v.done; }
        out[key] = seen;
      });
    });
    return out;
  }

  /* 所有練習成績，新的在前。 */
  function results() {
    var out = [];
    allDays().forEach(function (day) {
      var e = entry(day);
      Object.keys(e).forEach(function (code) {
        if (e[code].result) { out.push({ day: day, at: e[code].at, result: e[code].result }); }
      });
    });
    return out.sort(function (a, b) { return b.at - a.at; });
  }

  /* 頁面載入時（RepositorySync）：併入最近的雲端紀錄，再補送沒寫成功的。 */
  function pullFromRepository() {
    var c = cloud();
    if (!c) { return Promise.resolve({ pulled: 0 }); }
    var since = dayKey(new Date(Date.now() - HISTORY_DAYS * 86400000));
    /* 2026-12-29 補做清單與每週檢討要看到開始記錄日起的全部紀錄。 */
    var start = AHS.TimetableData && AHS.TimetableData.startDate;
    if (start && start < since) { since = start; }
    return c.repo.read(TABLE, "student_profile_id=eq." + c.identity.studentProfileId + "&day=gte." + since).then(function (r) {
      if (r.error || !Array.isArray(r.data)) { return { pulled: 0, error: r.error }; }
      var store = load();
      r.data.forEach(function (row) { store.days[row.day] = merge(store.days[row.day], row.subjects); });
      save(store);
      push();
      return { pulled: r.data.length };
    });
  }

  return {
    dayKey: dayKey,
    doneCodes: doneCodes,
    entry: entry,
    allDays: allDays,
    set: set,
    record: record,
    answered: answered,
    latestByPrefix: latestByPrefix,
    results: results,
    /* "saved" 已在雲端／"pending" 只在這個分頁／"local" 沒有雲端可存。 */
    syncState: function () {
      if (!cloud()) { return "local"; }
      return Object.keys(load().pending).length ? "pending" : "saved";
    },
    pullFromRepository: pullFromRepository
  };
})();
