/* js/runtime/PetRuntime.js — 首頁電子恐龍。
   2026-12-28（PO 要求）：原本的寵物只是隨教材完成度換圖（完成度只存在分頁暫存，重開就歸零），
   沒有作用。改為可照顧的電子寵物：
   - 飽食／心情／清潔／體力隨真實時間下降，用餵食／玩耍／洗澡／睡覺照顧，不會死亡。
   - 飼料與成長值靠學習取得：測驗中心、模擬月考每答對 1 題＝飼料 1、成長值 2；每天另送 3 份飼料。
   - 存 sessionStorage（PersistenceAdapter）＋ Supabase pet_state（一位學生一列），換天、換裝置不歸零。
     合併規則：savedAt（最後一次照顧／得獎時間）新的為準；本分頁還沒讀過雲端時一律以雲端為準，
     期間得到的獎勵（unsynced）加回去。 */
window.AHS = window.AHS || {};
AHS.PetRuntime = (function () {
  "use strict";

  var STORAGE_KEY = "pet";
  var TABLE = "pet_state";
  var DAILY_KIBBLE = 3;
  var HOUR = 3600000;

  /* 成長值門檻，一格對應 assets/pets/dinosaur-010..100 一張圖。 */
  var STAGE_EXP = [0, 10, 30, 60, 100, 160, 240, 340, 460, 600];
  var STAGE_LABELS = ["蛋・1", "蛋・2", "幼年・1", "幼年・2", "幼年・3",
    "成長・1", "成長・2", "成長・3", "成熟・1", "成熟・2"];

  function defaultState() {
    return { food: 70, mood: 70, clean: 80, energy: 80, kibble: 0, exp: 0, sleeping: false,
      at: Date.now(), giftDay: "", savedAt: 0, synced: false, unsynced: 0 };
  }

  function clamp(n) { return Math.max(0, Math.min(100, n)); }

  /* 外來資料（暫存、雲端）逐欄檢查，壞值用預設。 */
  function sanitize(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== "object") { return s; }
    Object.keys(s).forEach(function (k) {
      if (typeof raw[k] === typeof s[k]) { s[k] = raw[k]; }
    });
    return s;
  }

  function load() {
    var adapter = AHS.PersistenceAdapter;
    return sanitize(adapter && typeof adapter.load === "function" ? adapter.load(STORAGE_KEY) : null);
  }

  function save(s) {
    if (AHS.PersistenceAdapter && typeof AHS.PersistenceAdapter.save === "function") {
      AHS.PersistenceAdapter.save(STORAGE_KEY, s);
    }
  }

  function dayOf(time) {
    var d = new Date(time);
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  /* 依經過時間扣狀態，跨日發每日飼料。 */
  function tick(s) {
    var now = Date.now();
    var hours = Math.max(0, now - s.at) / HOUR;
    s.food = clamp(s.food - 4 * hours);
    s.mood = clamp(s.mood - 3 * hours);
    s.clean = clamp(s.clean - 2 * hours);
    s.energy = clamp(s.energy + (s.sleeping ? 20 : -3) * hours);
    s.at = now;
    if (s.giftDay !== dayOf(now)) {
      s.giftDay = dayOf(now);
      s.kibble += DAILY_KIBBLE;
    }
    return s;
  }

  function current() {
    var s = tick(load());
    save(s);
    return s;
  }

  function stageIndex(exp) {
    var i = STAGE_EXP.length - 1;
    while (i > 0 && exp < STAGE_EXP[i]) { i -= 1; }
    return i;
  }

  function status() {
    var s = current();
    var i = stageIndex(s.exp);
    return {
      food: Math.round(s.food), mood: Math.round(s.mood), clean: Math.round(s.clean), energy: Math.round(s.energy),
      kibble: s.kibble, exp: s.exp, sleeping: s.sleeping,
      stageIndex: i, stageLabel: STAGE_LABELS[i],
      nextExp: i + 1 < STAGE_EXP.length ? STAGE_EXP[i + 1] : null
    };
  }

  function need(s) {
    if (s.sleeping) { return "恐龍正在睡覺補充體力。"; }
    if (s.food < 40) { return s.kibble > 0 ? "恐龍肚子餓了，快餵牠吃飼料！" : "恐龍肚子餓了，去做測驗答對題目換飼料吧！"; }
    if (s.energy < 25) { return "恐龍很累了，讓牠睡一下。"; }
    if (s.clean < 40) { return "恐龍身上髒髒的，幫牠洗個澡。"; }
    if (s.mood < 40) { return "恐龍有點無聊，陪牠玩一下。"; }
    return "恐龍狀態很好，繼續用功讓牠長大！";
  }

  function tipMessage() {
    var s = current();
    return { title: "巧巧老師的每日飼養提醒", text: need(s) };
  }

  /* 每個動作：refuse() 回傳不能做的原因（null＝可以做），apply() 改狀態並回傳結果文字。 */
  var ACTIONS = {
    feed: {
      refuse: function (s) {
        if (s.sleeping) { return "恐龍在睡覺，先叫醒牠。"; }
        if (Math.round(s.food) >= 95) { return "恐龍吃得很飽了。"; }
        return s.kibble < 1 ? "沒有飼料了，測驗答對 1 題可得 1 份。" : null;
      },
      apply: function (s) { s.kibble -= 1; s.food = clamp(s.food + 25); s.exp += 2; return "恐龍大口吃掉了飼料！"; }
    },
    play: {
      refuse: function (s) {
        if (s.sleeping) { return "恐龍在睡覺，先叫醒牠。"; }
        if (s.food < 10) { return "恐龍餓到玩不動，先餵牠。"; }
        if (s.energy < 15) { return "恐龍太累了，讓牠睡一下。"; }
        return Math.round(s.mood) >= 95 ? "恐龍已經玩得很開心了。" : null;
      },
      apply: function (s) {
        s.mood = clamp(s.mood + 25); s.energy = clamp(s.energy - 15); s.food = clamp(s.food - 5); s.exp += 2;
        return "恐龍開心地跳來跳去！";
      }
    },
    bath: {
      refuse: function (s) {
        if (s.sleeping) { return "恐龍在睡覺，先叫醒牠。"; }
        return Math.round(s.clean) >= 80 ? "恐龍現在很乾淨。" : null;
      },
      apply: function (s) { s.clean = 100; s.exp += 1; return "洗得香噴噴！"; }
    },
    sleep: {
      refuse: function () { return null; },
      apply: function (s) { s.sleeping = !s.sleeping; return s.sleeping ? "恐龍睡著了。" : "恐龍醒來了！"; }
    }
  };

  function act(name) {
    var action = ACTIONS[name];
    if (!action) { return { ok: false, message: "" }; }
    var s = current();
    var reason = action.refuse(s);
    if (reason) { return { ok: false, message: reason }; }
    var message = action.apply(s);
    s.savedAt = Date.now();
    save(s);
    push();
    return { ok: true, message: message };
  }

  function addReward(s, correct) {
    s.kibble += correct;
    s.exp += correct * 2;
  }

  /* reward(correct) — 交卷後依答對題數發飼料與成長值。 */
  function reward(correct) {
    var n = Math.floor(Number(correct) || 0);
    if (n < 1) { return; }
    var s = current();
    addReward(s, n);
    if (!s.synced) { s.unsynced += n; }
    s.savedAt = Date.now();
    save(s);
    push();
  }

  function cloud() {
    if (!AHS.SyncBridge || typeof AHS.SyncBridge.isConfigured !== "function" || !AHS.SyncBridge.isConfigured()) { return null; }
    var identity = AHS.SyncBridge.identity();
    if (!identity || !AHS.RepositoryFactory) { return null; }
    return { identity: identity, repo: AHS.RepositoryFactory.create() };
  }

  function rowQuery(c) { return "student_profile_id=eq." + c.identity.studentProfileId; }

  function cloudState(s) {
    var copy = sanitize(s);
    delete copy.synced;
    delete copy.unsynced;
    return copy;
  }

  /* 寫入排隊執行，避免連點時同時新增兩列。雲端那列較新就不覆蓋；失敗不影響遊戲。 */
  var queue = Promise.resolve();
  function push() {
    var c = cloud();
    if (!c || !load().synced) { return queue; }
    queue = queue.then(function () {
      return c.repo.read(TABLE, rowQuery(c)).then(function (r) {
        if (r.error) { return r; }
        var row = r.data && r.data[0];
        var state = cloudState(load());
        if (row && row.state && row.state.savedAt > state.savedAt) { return r; }
        if (row) { return c.repo.update(TABLE, rowQuery(c), { state: state }); }
        return c.repo.insert(TABLE, { user_id: c.identity.userId,
          student_profile_id: c.identity.studentProfileId, state: state });
      });
    }).catch(function (err) {
      if (window.console && console.warn) { console.warn("PetRuntime: 雲端儲存失敗 —", err); }
    });
    return queue;
  }

  /* 頁面載入時（RepositorySync）：併入雲端紀錄。 */
  function pullFromRepository() {
    var c = cloud();
    if (!c) { return Promise.resolve({ pulled: 0 }); }
    return c.repo.read(TABLE, rowQuery(c)).then(function (r) {
      if (r.error || !Array.isArray(r.data)) { return { pulled: 0, error: r.error }; }
      var local = load();
      var remote = r.data[0] && r.data[0].state ? sanitize(r.data[0].state) : null;
      if (remote && (!local.synced || remote.savedAt > local.savedAt)) {
        if (!local.synced && local.unsynced) {
          addReward(remote, local.unsynced);
          remote.savedAt = Date.now();
        }
        local = remote;
      }
      local.synced = true;
      local.unsynced = 0;
      save(tick(local));
      if (local.savedAt) { push(); }
      return { pulled: r.data.length };
    });
  }

  return {
    status: status,
    act: act,
    reward: reward,
    tipMessage: tipMessage,
    pullFromRepository: pullFromRepository
  };
})();
