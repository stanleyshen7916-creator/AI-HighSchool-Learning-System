/* js/runtime/LookupRuntime.js — 2026-12-16 查詢紀錄：平時練習查過的英文單字與段落。
   先存本分頁（PersistenceAdapter），雲端有 lookup_log 資料表時跨天、跨裝置保留；
   雲端讀寫失敗不影響作答。 */
window.AHS = window.AHS || {};
AHS.LookupRuntime = (function () {
  "use strict";

  var KEY = "lookupLog";
  var TABLE = "lookup_log";
  var listeners = [];

  function load() {
    var saved = AHS.PersistenceAdapter ? AHS.PersistenceAdapter.load(KEY) : null;
    return saved && typeof saved === "object" ? saved : {};
  }
  function store(all) {
    if (AHS.PersistenceAdapter) { AHS.PersistenceAdapter.save(KEY, all); }
    listeners.forEach(function (fn) { fn(); });
  }

  function cloud() {
    if (!AHS.SyncBridge || !AHS.SyncBridge.isConfigured() || !AHS.RepositoryFactory) { return null; }
    var identity = AHS.SyncBridge.identity();
    return identity ? { identity: identity, repo: AHS.RepositoryFactory.create() } : null;
  }

  function push(item) {
    var c = cloud();
    if (!c) { return; }
    var query = "student_profile_id=eq." + c.identity.studentProfileId + "&item_key=eq." + encodeURIComponent(item.key);
    var patch = { item_type: item.type, english: item.en, chinese: item.zh,
      material_key: item.materialId || "", times: item.times, known: item.known };
    c.repo.read(TABLE, query).then(function (r) {
      if (r.error) { return r; }
      if (r.data && r.data[0]) { return c.repo.update(TABLE, query, patch); }
      return c.repo.insert(TABLE, Object.assign({ user_id: c.identity.userId,
        student_profile_id: c.identity.studentProfileId, item_key: item.key }, patch));
    }).catch(function () {});
  }

  /* 雲端紀錄併入本分頁（同一項以本分頁較新的為準）。 */
  function sync() {
    var c = cloud();
    if (!c) { return; }
    c.repo.read(TABLE, "student_profile_id=eq." + c.identity.studentProfileId + "&limit=2000").then(function (r) {
      if (r.error || !r.data) { return; }
      var all = load();
      r.data.forEach(function (row) {
        if (all[row.item_key]) { return; }
        all[row.item_key] = { key: row.item_key, type: row.item_type, en: row.english, zh: row.chinese,
          materialId: row.material_key, times: row.times, known: !!row.known };
      });
      store(all);
    }).catch(function () {});
  }

  /* record({ key, type: "word"|"para", en, zh, materialId }) — 查一次記一次；
     再查代表還不熟，回到「要練習」。 */
  function record(entry) {
    var all = load();
    var old = all[entry.key];
    all[entry.key] = { key: entry.key, type: entry.type, en: entry.en, zh: entry.zh,
      materialId: entry.materialId || "", times: (old ? old.times : 0) + 1, known: false };
    store(all);
    push(all[entry.key]);
  }

  function setKnown(key, known) {
    var all = load();
    if (!all[key]) { return; }
    all[key].known = !!known;
    store(all);
    push(all[key]);
  }

  function list(type) {
    var all = load();
    return Object.keys(all).map(function (k) { return all[k]; })
      .filter(function (x) { return !type || x.type === type; });
  }

  return { record: record, setKnown: setKnown, list: list, sync: sync,
    onChange: function (fn) { listeners.push(fn); } };
})();
