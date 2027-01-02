/* js/runtime/MonthExamRuntime.js — 模擬月考專區的出題、計時與批改（2026-10-05）。

   出題（決定：題池＋原題庫隨機抽題，之後再加數值變化題）：
     - 題目來源是範圍內各教材在 AHS.TeachingMaterialData 的題庫。管理者用上傳頁
       「為既有教材加題」補的題目在產生平台資料時已併入原教材題庫，所以補題就是
       擴充月考題池，不需要另一套資料。
     - 每次應考重新隨機抽題、打亂題目與選項順序。2026-10-09：只收單選與多選題
       （不收是非題，Project Owner 決定）；多選題全部選對才算答對。選項本身帶
       「(A)」等代號的題目（多選題一律如此）不打亂選項，以免代號錯亂。
     - 題組（「（7-8題組）」「第18–20題題組」等標記）整組一起抽、連續排列。
     - 數學：單題最多 30 題，題組另計，含題組總數最多 50 題。其他科：50 題。
       範圍內題目不夠時，整份題庫都出，並如實回報題數。
     - 2026-10-09：也收舊版教材庫（AHS.MaterialRepository，data/materials/*.js，
       國文第一～三課、英文第一課等）的單選題。這些紀錄不在 TeachingMaterialData
       裡，在此轉成相同格式（選項 {key,text} 轉成文字、正確答案轉成選項文字），
       materialId 以「repo:」開頭。原始紀錄不修改。
   2026-10-09（雲端保存）：錯題與知識點熟練度改傳科目代號（"math"），才能
   像平常練習一樣上傳到雲端（原本傳「數學」，雲端查不到科目而沒有上傳）。
   交卷結果另存到 Supabase 的 month_exam_results（每位學生、每份考卷一列），
   pullFromRepository() 在頁面載入時撈回，換裝置也看得到歷次成績；本機還沒
   上傳成功的紀錄（synced 不是 true）也在這時補傳。
   計時：開始作答即記錄開始時間，以開始時間為準（重新整理或離開頁面不暫停），
   時間到自動交卷，未作答視為答錯。作答與進行中的考卷存在 PersistenceAdapter
   （依 Workspace 分開），重新整理後可接續。2026-11-28：進行中的考卷另備份到
   Supabase month_exam_active，分頁暫存被清掉（iPad Safari）或換裝置也能接回。 */
window.AHS = window.AHS || {};
AHS.MonthExamRuntime = (function () {
  "use strict";

  var DURATION_MS = 60 * 60 * 1000;
  var MATH_SUBJECT = "數學";
  var MATH_SINGLE_LIMIT = 30;
  var TOTAL_LIMIT = 50;
  var KEY_ACTIVE = "monthexam:active";
  var KEY_HISTORY = "monthexam:history";
  var KEY_RANGE = "monthexam:range";
  var KEY_SEEN = "monthexam:seen";
  var HISTORY_LIMIT = 20;
  var SEEN_PULL_LIMIT = 500;

  function store() { return AHS.PersistenceAdapter || null; }
  function load(key, fallback) {
    var s = store();
    var v = s && typeof s.load === "function" ? s.load(key) : null;
    return v == null ? fallback : v;
  }
  function save(key, value) {
    var s = store();
    if (s && typeof s.save === "function") { s.save(key, value); }
  }

  function workspace() {
    var ws = AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.getCurrent === "function"
      ? AHS.WorkspaceRuntime.getCurrent() : null;
    return ws || null;
  }

  /* 舊版教材庫紀錄 -> 與 TeachingMaterialData 相同的 { materialId, material, questions }。 */
  var repoCache = null;
  function repoEntries() {
    var R = AHS.MaterialRepository;
    if (!R || typeof R.list !== "function") { return []; }
    var records = R.list();
    if (repoCache && repoCache.n === records.length) { return repoCache.entries; }
    var out = records.map(function (r) {
      var m = r.metadata || {};
      var subj = AHS.Subjects && AHS.Subjects[m.subject] ? AHS.Subjects[m.subject].name : m.subject;
      var questions = ((r.questionBank || {}).singleChoice || []).map(function (q) {
        var opts = (q.options || []).map(function (o) { return o && typeof o === "object" ? String(o.text) : String(o); });
        var hit = (q.options || []).filter(function (o) { return o && o.key === q.correctAnswer; })[0];
        return { id: q.id, type: "single_choice", question: q.text, options: opts,
          answer: hit ? String(hit.text) : null, explanation: q.explanation || "", knowledgePoint: q.knowledgePoint || "" };
      }).filter(function (q) { return q.id && q.answer != null; });
      return { materialId: "repo:" + r.id,
        material: { subject: subj, school: m.workspaceSchool, semester: m.workspaceSemester,
          chapter: [m.chapter, m.unit].filter(Boolean).join(" ") || r.id },
        questions: questions };
    }).filter(function (e) { return e.material.subject && e.questions.length; });
    repoCache = { n: records.length, entries: out };
    return out;
  }

  function allEntries() {
    return (AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialData || [])).concat(repoEntries());
  }

  /* 目前 Workspace（學校＋學期）可用的教材，依科目分組。 */
  function entries() {
    var data = allEntries().filter(function (e) { return e && e.material; });
    var ws = workspace();
    if (!ws) { return data; }
    return data.filter(function (e) {
      var m = e.material;
      if (m.school && m.school !== ws.schoolId) { return false; }
      if (m.semester && (ws.semesterIds || []).indexOf(m.semester) === -1) { return false; }
      return true;
    });
  }

  /* 選填題只收「答案是數值」的題目（數字、分數、√、π、度與常見單位），
     像 y = sin(x − π/2) 這種要寫式子的題目不出。 */
  var NUMERIC_PART = /^[\s\d.,，、\-−+＋×*/÷√π()（）°′≤≥<>＜＞=＝或約≈]*(?:[a-zA-Zμ°℃%²³⁻¹/\s]*|弳|度|公分|公尺|公里|秒|克|莫耳)$/;
  function numericAnswer(answer) {
    var QK = AHS.QuestionKind;
    return QK.parts(answer).every(function (p) { return /\d|π|√/.test(p) && NUMERIC_PART.test(String(p).replace(/^[a-zA-Zθαβ]\s*[=＝]\s*/, "")); });
  }

  var MULTI_ANSWER = /^(\([A-G]\)){2,}$/;
  var LETTER_ANSWER = /^\(([A-G])\)$/;
  var SELF_LABEL = /^\s*[(（]\s*[A-Ga-g]\s*[)）]/;

  /* spec(q) -> { multi: bool, correct: [option text...] } or null when the
     question can't be asked here (not single-choice, or its answer doesn't
     match its options). */
  function spec(q) {
    /* 2026-10-27 選填：可自動批改的計算／填充題，輸入答案作答（AHS.QuestionKind）。 */
    var QK = AHS.QuestionKind;
    if (q && QK && QK.modeOfPackage(q) === "self") {
      return QK.gradable(q) && numericAnswer(q.answer) ? { multi: false, fill: true, parts: QK.parts(q.answer), correct: [] } : null;
    }
    if (!q || String(q.type || q.questionType || "") !== "single_choice") { return null; }
    var opts = Array.isArray(q.options) ? q.options : [];
    if (opts.length < 2) { return null; }
    var ans = String(q.answer == null ? "" : q.answer).trim();
    if (!ans) { return null; }
    var byLetter = function (L) { return opts.filter(function (o) { return String(o).trim().indexOf("(" + L + ")") === 0; })[0]; };
    if (opts.indexOf(q.answer) !== -1) { return { multi: false, correct: [q.answer] }; }
    var one = LETTER_ANSWER.exec(ans);
    if (one) { var o1 = byLetter(one[1]); return o1 ? { multi: false, correct: [o1] } : null; }
    if (MULTI_ANSWER.test(ans)) {
      var picked = (ans.match(/\(([A-G])\)/g) || []).map(function (m) { return byLetter(m.charAt(1)); });
      return picked.every(Boolean) ? { multi: true, correct: picked } : null;
    }
    return null;
  }

  /* 2026-11-23 AHS-BUG：引用圖卻沒有附圖的題目暫不出題。 */
  function usable(q) { return !(q && q.figureMissing && !q.figureSvg) && !!spec(q); }

  /* 題目的作答方式：single、multi、fill；不能出題時為 null。 */
  function kindOf(q) {
    var sp = spec(q);
    return !sp ? null : sp.fill ? "fill" : sp.multi ? "multi" : "single";
  }

  /* 多選題的正確選項數（供題幹加註「應選 N 項」）；不是多選題時為 0。 */
  function multiCount(q) {
    var sp = spec(q);
    return sp && sp.multi ? sp.correct.length : 0;
  }

  /* 目前學校／學期、該科的段考結構（js/data/MonthExamBlueprint.js）；沒有時為 null。
     2026-12-02：先找「<學校>|<學期>|<考次>」（例如 cjsh|g2s1|m3＝下一次月考，依第二次段考考卷
     改過的結構），這科沒有該考次的結構時，才用「<學校>|<學期>」（第一次段考的結構）。
     目前考次由 AHS.ExamPeriod（js/data/ExamPeriodConfig.js 的 current）決定，所以目前進行中的
     第二次月考仍用原本的結構，管理者把 current 改成 m3 之後才換成新的出題方式。 */
  function blueprintFor(subject) {
    var all = (AHS.MonthExamBlueprint && AHS.MonthExamBlueprint.blueprints) || {};
    var ws = workspace();
    if (!ws) { return null; }
    var cur = AHS.ExamPeriod && AHS.ExamPeriod.workspaceCurrent ? AHS.ExamPeriod.workspaceCurrent() : null;
    var hit = null;
    (ws.semesterIds || []).forEach(function (sem) {
      var base = ws.schoolId + "|" + sem;
      var b = (cur && all[base + "|" + cur.id] && all[base + "|" + cur.id][subject]) || (all[base] && all[base][subject]) || null;
      if (!hit && b) { hit = b; }
    });
    return hit;
  }

  function blueprintTotal(bp) {
    return Math.round(bp.sections.reduce(function (n, sec) { return n + sec.count * sec.points; }, 0) * 10) / 10;
  }

  /* 多選題得分：n 個選項、答錯（多選或漏選）k 個。未作答 0 分。 */
  function multiPoints(rule, points, n, k, answered) {
    if (!answered) { return 0; }
    var r;
    if (rule === "n2k") { r = Math.max(0, (n - 2 * k) / n); }
    else if (rule === "8520") { r = [8, 5, 2][k] != null ? [8, 5, 2][k] / 8 : 0; }
    else if (rule === "fifth") { r = Math.max(0, 1 - k / 5); }
    else { r = k === 0 ? 1 : 0; }
    return Math.round(points * r * 100) / 100;
  }

  function selfLabeled(q) {
    return (q.options || []).some(function (o) { return SELF_LABEL.test(String(o)); });
  }

  /* 中文科目名稱（「數學」）-> 平台的科目代號（"math"）。 */
  function subjectCode(name) {
    var S = AHS.Subjects || {};
    if (S[name]) { return name; }
    var keys = Object.keys(S);
    for (var i = 0; i < keys.length; i++) { if (S[keys[i]] && S[keys[i]].name === name) { return keys[i]; } }
    return name;
  }

  function sameSet(a, b) {
    if (a.length !== b.length) { return false; }
    return a.every(function (x) { return b.indexOf(x) !== -1; });
  }

  function materialLabel(e) {
    var m = e.material;
    return m.chapter || m.title || e.materialId;
  }

  /* tm_N 依數字排序，舊版教材庫（repo:）排在後面。 */
  function orderOf(id) {
    var n = /^tm_(\d+)$/.exec(id);
    return n ? Number(n[1]) : 1e9;
  }

  function listSubjects() {
    var bySubject = {};
    entries().forEach(function (e) {
      var s = e.material.subject;
      if (!s) { return; }
      bySubject[s] = bySubject[s] || [];
      bySubject[s].push({
        materialId: e.materialId,
        label: materialLabel(e),
        count: (e.questions || []).filter(usable).length
      });
    });
    return Object.keys(bySubject).map(function (s) {
      return { subject: s, materials: bySubject[s].sort(function (a, b) { return orderOf(a.materialId) - orderOf(b.materialId) || (a.materialId < b.materialId ? -1 : 1); }) };
    });
  }

  function rangeKey() {
    var ws = workspace();
    return ws ? ws.schoolId + "|" + (ws.semesterIds || []).join(",") : "";
  }

  /* 範圍：學生自己調整過的優先，其次管理者設定的預設（js/data/MonthExamConfig.js），
     都沒有時為該科全部教材。只保留目前仍存在的教材。 */
  function getRange(subject) {
    var available = (listSubjects().filter(function (s) { return s.subject === subject; })[0] || { materials: [] })
      .materials.map(function (m) { return m.materialId; });
    var keep = function (ids) { return (ids || []).filter(function (id) { return available.indexOf(id) !== -1; }); };
    var own = (load(KEY_RANGE, {}) || {})[rangeSlot(subject)];
    var picked = AHS.ExamPeriod && AHS.ExamPeriod.scopeOption ? AHS.ExamPeriod.scopeOption() : null;
    if (picked && !(own && keep(own).length)) {
      var chosen = available.filter(function (id) { var p = AHS.ExamPeriod.ofMaterialId(id); return !!p && p.id === picked.id; });
      if (chosen.length) { return { materialIds: chosen, source: "period", periodLabel: picked.label }; }
    }
    if (own && keep(own).length) { return { materialIds: keep(own), source: "student" }; }
    var cfg = (AHS.MonthExamConfig && AHS.MonthExamConfig.ranges) || {};
    var ws = workspace();
    var preset = null;
    if (ws) {
      (ws.semesterIds || []).forEach(function (sem) {
        var r = cfg[ws.schoolId + "|" + sem];
        if (!preset && r && r[subject] && keep(r[subject]).length) { preset = keep(r[subject]); }
      });
    }
    if (preset) { return { materialIds: preset, source: "admin" }; }
    /* 2026-11-01 月考範圍：沒有設定時，預設為目前要準備的那次月考的教材（例如第二次月考）；
       這一科還沒有該次月考的教材時才用全部課次。 */
    var current = AHS.ExamPeriod ? AHS.ExamPeriod.workspaceCurrent() : null;
    if (current) {
      var inPeriod = available.filter(function (id) {
        var p = AHS.ExamPeriod.ofMaterialId(id);
        return !!p && p.id === current.id;
      });
      if (inPeriod.length) { return { materialIds: inPeriod, source: "period", periodLabel: current.label }; }
    }
    return { materialIds: available, source: "all" };
  }

  /* 2026-12-09 頂列選了某次月考時，學生自訂範圍依該次分開存 */
  function rangeSlot(subject) {
    var id = AHS.ExamPeriod && AHS.ExamPeriod.scope ? AHS.ExamPeriod.scope() : "all";
    return id === "all" ? subject : subject + "|" + id;
  }

  function setRange(subject, materialIds) {
    var all = load(KEY_RANGE, {}) || {};
    var slot = rangeSlot(subject);
    if (materialIds && materialIds.length) { all[slot] = materialIds.slice(); } else { delete all[slot]; }
    save(KEY_RANGE, all);
  }

  /* 題組辨識：同一教材、同一段「a–b 題組」標記的題目為一組。 */
  function groupKeyOf(q) {
    /* 2026-11-15：教材包題目的 groupId（承上題等題組）優先。 */
    if (q.groupId) { return q.materialId + "|G" + q.groupId; }
    var text = String(q.question || "") + " " + String(q.reference || "");
    var m = /第\s*(\d+)\s*[–—~～-]\s*(\d+)\s*題\s*(?:為)?\s*題組/.exec(text);
    if (m) { return q.materialId + "|R" + m[1] + "-" + m[2] + "|" + String(q.reference || "").replace(/第\s*\d+\s*題/g, ""); }
    var s = /(\d+)\s*[–—~～-]\s*(\d+)\s*題組/.exec(String(q.section || ""));
    if (s) { return q.materialId + "|S" + q.section; }
    return null;
  }

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i -= 1) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* AHS-EXAM-TOPIC（2026-11-25）：依 js/data/MonthExamTopics.js 只出指定主題的題目。 */
  var TOPIC_RE = /主題\s*([0-9０-９]+)/;
  /* 2026-12-02：key 可加考次 "<學校>|<學期>|<考次>"（與 MonthExamBlueprint 相同）。目前考次有這個 key 時只看它
     （空物件 {} ＝這一次不篩主題），沒有時才用 "<學校>|<學期>"。這樣切到下一次月考時，
     上一次的主題範圍（例如地科 6–11）不會繼續篩掉新範圍的題目。 */
  function topicRule(subject) {
    var all = (AHS.MonthExamTopics && AHS.MonthExamTopics.topics) || {};
    var ws = workspace();
    if (!ws) { return null; }
    var cur = AHS.ExamPeriod && AHS.ExamPeriod.workspaceCurrent ? AHS.ExamPeriod.workspaceCurrent() : null;
    var hit = null;
    var decided = false;
    (ws.semesterIds || []).forEach(function (sem) {
      var base = ws.schoolId + "|" + sem;
      var byPeriod = cur ? all[base + "|" + cur.id] : null;
      var bySubject = byPeriod || all[base];
      if (!decided && bySubject) {
        hit = bySubject[subject] || null;
        decided = !!byPeriod || !!hit;
      }
    });
    return hit;
  }
  function topicOf(q) {
    var src = [q.section, q.knowledgePoint, q.question];
    for (var i = 0; i < src.length; i += 1) {
      var m = TOPIC_RE.exec(String(src[i] || ""));
      if (m) { return Number(m[1].replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })); }
    }
    return null;
  }
  function inTopic(q, rule) {
    if (!rule) { return true; }
    var t = topicOf(q);
    return t != null && t >= rule.from && t <= rule.to;
  }
  function questionsFor(materialIds) {
    var byId = {};
    entries().forEach(function (e) { byId[e.materialId] = e; });
    var out = [];
    materialIds.forEach(function (id) {
      var e = byId[id];
      if (!e) { return; }
      var rule = topicRule(e.material && e.material.subject);
      (e.questions || []).forEach(function (q, seq) {
        if (usable(q) && inTopic(q, rule)) { out.push(Object.assign({ materialId: id, _seq: seq }, q)); }
      });
    });
    return out;
  }

  function unitsOf(pool) {
    var groups = {};
    var units = [];
    pool.forEach(function (q) {
      var k = groupKeyOf(q);
      if (!k) { units.push([q]); return; }
      if (!groups[k]) { groups[k] = []; units.push(groups[k]); }
      groups[k].push(q);
    });
    units.forEach(function (u) {
      u.sort(function (a, b) { return Number(a.questionNumber || 0) - Number(b.questionNumber || 0); });
    });
    return units;
  }

  /* 依段考結構出題：每一部分從同題型的題目抽，題組整組一起抽、不超過該部分題數；
     範圍內題目不夠時如實回報（sections[i].count < want）。 */
  /* 2026-12-13（PO 要求：重複就沒有意義）：做過的題目一律不再出，題組只要有一題做過就整組不出。
     新題不夠時照實少出，不補做過的題。「做過」＝模擬月考交卷出現過的題（本機紀錄、雲端全部歷次考卷）
     ＋錯題本的題（含測驗中心答錯的）。測驗中心答對的題目沒有逐題紀錄，無法排除。 */
  function seenIds(subject) {
    var seen = {};
    var stored = (load(KEY_SEEN, {}) || {})[subject] || [];
    stored.forEach(function (id) { seen[id] = true; });
    (load(KEY_HISTORY, []) || []).forEach(function (h) {
      if (!h || h.subject !== subject) { return; }
      (h.rows || []).forEach(function (r) { if (r && r.qid) { seen[r.qid] = true; } });
    });
    var wrong = AHS.WrongBookRuntime && typeof AHS.WrongBookRuntime.list === "function" ? AHS.WrongBookRuntime.list() : [];
    wrong.forEach(function (w) { if (w && w.questionId) { seen[w.questionId] = true; } });
    return seen;
  }
  /* 交卷紀錄只保留最近 HISTORY_LIMIT 份，做過的題號另外累積。 */
  function remember(papers) {
    var all = load(KEY_SEEN, {}) || {};
    papers.forEach(function (p) {
      if (!p || !p.subject) { return; }
      var list = all[p.subject] || [];
      var has = {};
      list.forEach(function (id) { has[id] = true; });
      (p.rows || []).forEach(function (r) { if (r && r.qid && !has[r.qid]) { has[r.qid] = true; list.push(r.qid); } });
      all[p.subject] = list;
    });
    save(KEY_SEEN, all);
  }
  /* 範圍內還沒做過、可以出的題目。 */
  function freshQuestions(materialIds, seen) {
    var pool = questionsFor(materialIds);
    var blocked = {};
    unitsOf(pool).forEach(function (u) {
      if (u.some(function (q) { return seen[q.id]; })) { u.forEach(function (q) { blocked[q.id] = true; }); }
    });
    return pool.filter(function (q) { return !blocked[q.id]; });
  }

  /* 2026-12-02（第二次段考考卷分析）：依段考老師的出題方式挑題。bp.style（見 MonthExamBlueprint.js）：
       ordered       整份卷依章節（主題）順序排列，不再隨機打亂，題組仍連續、題號照原順序
       topicBalance  各主題輪流抽題，每個主題都出到（有主題標記時；沒有標記的題目算同一組）
       mix           軟性配比 { figure: 附圖題, group: 題組題, calc: 計算題 } 佔該部分題數的比例；
                     題庫裡這類題目不夠時照實出、不補假題
       countHint     多選題題幹註明「應選 N 項」（真實考卷都有） */
  var QUOTA_TESTS = {
    figure: function (q) { return !!q.figureSvg; },
    group: function (q) { return !!groupKeyOf(q); },
    calc: function (q) {
      var opts = (q.options || []).map(function (o) { return String(o).replace(/^\s*\([A-G]\)/, ""); });
      return opts.filter(function (o) { return /\d/.test(o); }).length >= 3 && /\d/.test(String(q.question || ""));
    }
  };

  function topicKey(u) { var t = topicOf(u[0]); return t == null ? 0 : t; }

  /* 挑題：先滿足軟性配比（附圖、題組、計算題），再補滿題數。topicBalance 時每次都從「目前已選題數最少的主題」
     挑下一個單位，所以各主題的題數最多差一個單位；同一主題內維持傳入順序（沒出過的在前）。
     2026-12-08（AHS-OPS-3 連考不重複）：比較順序改為
       ① 沒出過的單位優先（seen 有傳入時）── 原本配比與主題平衡會蓋掉 preferUnseen 的順序，題庫夠大仍提前重複；
       ② 主題題數較少者優先（topicBalance）；
       軟性配比只拿沒出過的單位湊，用完就停（原本會為了附圖題配比重抽出過的附圖題）；
       ③ 已有作答紀錄（連考第 2 份起）時，補滿題數改由題數較多的單位（題組）優先 ── 先放題組、再用單題補零頭，
          單題留給之後的卷湊滿題數（例：英文克漏字一組 8 題，原本前兩份把單題用完，第三份湊不滿而重複）。
          第一份卷（沒有紀錄）維持原本的隨機挑法，題組比例不變。
     同條件時維持傳入的隨機順序。 */
  function pickUnits(units, count, style, seen) {
    var picked = [];
    var chosen = [];
    var perTopic = {};
    var n = 0;
    var key = function (u) { return style.topicBalance ? topicKey(u) : 0; };
    var take = function (i) {
      chosen[i] = true; picked.push(units[i]); n += units[i].length;
      perTopic[key(units[i])] = (perTopic[key(units[i])] || 0) + units[i].length;
    };
    var old = function (u) { return seen ? (u.some(function (q) { return seen[q.id]; }) ? 1 : 0) : 0; };
    var next = function (ok, biggerFirst) {
      var best = -1;
      units.forEach(function (u, i) {
        if (chosen[i] || n + u.length > count || !ok(u)) { return; }
        if (best < 0) { best = i; return; }
        var b = units[best];
        var d = old(u) - old(b);
        if (d) { if (d < 0) { best = i; } return; }
        d = (perTopic[key(u)] || 0) - (perTopic[key(b)] || 0);
        if (d) { if (d < 0) { best = i; } return; }
        if (biggerFirst && u.length > b.length) { best = i; }
      });
      return best;
    };
    var matching = function (test) {
      return picked.reduce(function (m, u) { return m + u.filter(test).length; }, 0);
    };
    Object.keys(style.mix || {}).forEach(function (name) {
      var test = QUOTA_TESTS[name];
      if (!test) { return; }
      var want = Math.round(style.mix[name] * count);
      /* 配比只用沒出過的單位湊；沒出過的配比題用完就停，不為了配比重複出題。 */
      var hit = function (u) { return u.some(test) && !old(u); };
      while (matching(test) < want) {
        var i = next(hit);
        if (i < 0) { break; }
        take(i);
      }
    });
    var any = function () { return true; };
    var bigFirst = !!seen && Object.keys(seen).length > 0;
    for (var i = next(any, bigFirst); i >= 0; i = next(any, bigFirst)) { take(i); }
    return picked;
  }

  /* 依章節順序排列：主題（有標記時）→ 教材順序 → 教材內原本的題序；題組本來就在同一個單位裡。 */
  function sortUnits(units) {
    return units.slice().sort(function (a, b) {
      var ta = topicKey(a) || 999, tb = topicKey(b) || 999;
      return ta - tb || orderOf(a[0].materialId) - orderOf(b[0].materialId) || Number(a[0]._seq || 0) - Number(b[0]._seq || 0);
    });
  }

  /* 2026-12-14（第三次月考組卷檢查）：題組有 3、4、10 題一組時，隨機挑法常剩 1、2 題的缺口、沒有單題可補
     （英文首卷約 37% 少 1～4 題）。題數不足就換一個亂數順序重挑，取題數最多的一次；題庫真的不夠時照實少出。 */
  var FILL_TRIES = 60;
  function buildBlueprintPaper(bp, materialIds, rng, seen) {
    var pool = freshQuestions(materialIds, seen);
    var best = null;
    for (var t = 0; t < FILL_TRIES; t += 1) {
      var paper = assemblePaper(bp, pool, rng, seen);
      if (!best || paper.questions.length > best.questions.length) { best = paper; }
      if (paper.sections.every(function (x) { return x.count >= x.want; })) { break; }
    }
    return best;
  }

  function assemblePaper(bp, pool, rng, seen) {
    var style = bp.style || {};
    var used = {};
    var questions = [];
    var sections = bp.sections.map(function (sec, si) {
      var units = unitsOf(pool.filter(function (q) { return !used[q.id] && kindOf(q) === sec.kind; }));
      var pickedUnits = pickUnits(shuffle(units, rng), sec.count, style, seen || {});
      var n = pickedUnits.reduce(function (m, u) { return m + u.length; }, 0);
      var secQuestions = [];
      (style.ordered ? sortUnits(pickedUnits) : pickedUnits).forEach(function (u) {
        u.forEach(function (q) { used[q.id] = true; secQuestions.push(Object.assign({}, q, { sectionIndex: si })); });
      });
      /* 2026-11-25（Stanley 決定 B）：選填題不夠時，用範圍內沒用到的單選題補足題數
         （例：數學題庫全部附選項，沒有選填題可出，原本每份只有 7 題）。補上的題目依單選題作答、
         以該部分配分計分，標題註明補了幾題。 */
      var topUp = 0;
      if (sec.kind === "fill" && n < sec.count) {
        var singles = unitsOf(pool.filter(function (q) { return !used[q.id] && kindOf(q) === "single"; }));
        shuffle(singles, rng).forEach(function (u) {
          if (n + u.length > sec.count) { return; }
          u.forEach(function (q) { used[q.id] = true; secQuestions.push(Object.assign({}, q, { sectionIndex: si })); });
          n += u.length; topUp += u.length;
        });
      }
      questions = questions.concat(secQuestions);
      var mixActual = {};
      Object.keys(style.mix || {}).forEach(function (name) {
        if (QUOTA_TESTS[name]) { mixActual[name] = secQuestions.filter(QUOTA_TESTS[name]).length; }
      });
      return { title: sec.title + (topUp ? "（選填題不足，以單選題補 " + topUp + " 題）" : ""), kind: sec.kind, want: sec.count, count: n,
        points: sec.points, scoring: sec.scoring || "", topUp: topUp, mixActual: mixActual,
        countHint: !!style.countHint && sec.kind === "multi" };
    });
    var kinds = {};
    pool.forEach(function (q) { var k = kindOf(q); kinds[k] = (kinds[k] || 0) + 1; });
    return { questions: questions, poolSize: pool.length, poolByKind: kinds, sections: sections, source: bp.source,
      limit: sections.map(function (x) { return x.title.replace(/（.*$/, "") + " " + x.want + " 題"; }).join("、") };
  }

  /* 範圍內各題型的題數：{ single, multi, fill }。 */
  /* 有傳 subject 時只算還沒做過的題目。 */
  function poolCounts(materialIds, subject) {
    var out = { single: 0, multi: 0, fill: 0 };
    (subject ? freshQuestions(materialIds, seenIds(subject)) : questionsFor(materialIds)).forEach(function (q) { var k = kindOf(q); if (k) { out[k] += 1; } });
    return out;
  }

  /* buildPaper(subject, materialIds, rng) -> { questions, poolSize, limit[, sections] } */
  function buildPaper(subject, materialIds, rng) {
    rng = rng || Math.random;
    var bp = blueprintFor(subject);
    var seen = seenIds(subject);
    if (bp) { return buildBlueprintPaper(bp, materialIds, rng, seen); }
    /* 沒有段考結構：原本的出題方式（單選＋多選，不出選填）。 */
    var pool = freshQuestions(materialIds, seen).filter(function (q) { return kindOf(q) !== "fill"; });
    var groups = {};
    var units = [];
    pool.forEach(function (q) {
      var k = groupKeyOf(q);
      if (!k) { units.push([q]); return; }
      if (!groups[k]) { groups[k] = []; units.push(groups[k]); }
      groups[k].push(q);
    });
    units.forEach(function (u) {
      u.sort(function (a, b) { return Number(a.questionNumber || 0) - Number(b.questionNumber || 0); });
    });
    var isMath = subject === MATH_SUBJECT;
    var picked = [];
    var singles = 0;
    var total = 0;
    shuffle(units, rng).forEach(function (u) {
      var isGroup = u.length > 1 || !!groupKeyOf(u[0]);
      if (total + u.length > TOTAL_LIMIT) { return; }
      if (isMath && !isGroup && singles >= MATH_SINGLE_LIMIT) { return; }
      if (!isMath && total >= TOTAL_LIMIT) { return; }
      picked.push(u);
      total += u.length;
      if (!isGroup) { singles += 1; }
    });
    var questions = [];
    picked.forEach(function (u) { u.forEach(function (q) { questions.push(q); }); });
    return {
      questions: questions,
      poolSize: pool.length,
      limit: isMath ? "單題 " + MATH_SINGLE_LIMIT + " 題（題組另計，含題組最多 " + TOTAL_LIMIT + " 題）" : TOTAL_LIMIT + " 題"
    };
  }

  function findQuestion(qid) {
    var all = allEntries();
    for (var i = 0; i < all.length; i += 1) {
      var qs = all[i].questions || [];
      for (var j = 0; j < qs.length; j += 1) {
        if (qs[j].id === qid) { return Object.assign({ materialId: all[i].materialId }, qs[j]); }
      }
    }
    return null;
  }

  function start(subject, materialIds, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var paper = buildPaper(subject, materialIds, rng);
    if (!paper.questions.length) {
      throw new Error(questionsFor(materialIds).length
        ? "範圍內的題目都做過了，新題已做完。答錯的題目請到錯題本複習。" : "範圍內沒有可出題的題目");
    }
    var session = {
      id: "me_" + (opts.now || Date.now()),
      subject: subject,
      materialIds: materialIds.slice(),
      startedAt: opts.now || Date.now(),
      durationMs: DURATION_MS,
      poolSize: paper.poolSize,
      sections: paper.sections || null,
      source: paper.source || "",
      items: paper.questions.map(function (q) {
        var sp = spec(q);
        var idx = (q.options || []).map(function (_, i) { return i; });
        var item = { qid: q.id, multi: sp.multi, order: sp.fill || selfLabeled(q) ? idx : shuffle(idx, rng) };
        if (sp.fill) { item.fill = true; item.parts = sp.parts.length; }
        if (q.sectionIndex != null) { item.section = q.sectionIndex; }
        return item;
      }),
      answers: {}
    };
    save(KEY_ACTIVE, session);
    backupActive(true);
    return session;
  }

  function active() { return load(KEY_ACTIVE, null); }

  function remainingMs(session, now) {
    return Math.max(0, session.startedAt + session.durationMs - (now || Date.now()));
  }

  /* 單選：存選項文字。多選：切換該選項，存選項文字陣列；全部取消時視為未作答。 */
  function answer(qid, optionText, now) {
    var s = active();
    if (!s || remainingMs(s, now) <= 0) { return false; } /* 時間到不得再作答 */
    var item = s.items.filter(function (it) { return it.qid === qid; })[0];
    if (item && item.fill) {
      /* 選填：optionText 為各格輸入的文字陣列；全部清空時視為未作答。 */
      var typed = (Array.isArray(optionText) ? optionText : [optionText]).map(function (x) { return String(x == null ? "" : x); });
      if (typed.some(function (x) { return x.trim(); })) { s.answers[qid] = typed; } else { delete s.answers[qid]; }
    } else if (item && item.multi) {
      var cur = Array.isArray(s.answers[qid]) ? s.answers[qid].slice() : [];
      var at = cur.indexOf(optionText);
      if (at === -1) { cur.push(optionText); } else { cur.splice(at, 1); }
      if (cur.length) { s.answers[qid] = cur; } else { delete s.answers[qid]; }
    } else {
      s.answers[qid] = optionText;
    }
    save(KEY_ACTIVE, s);
    backupActive(false);
    return true;
  }

  /* 交卷：未作答視為答錯。timedOut：時間到自動交卷。 */
  function submit(opts) {
    opts = opts || {};
    var s = active();
    if (!s) { return null; }
    var rows = s.items.map(function (it) {
      var q = findQuestion(it.qid) || { id: it.qid, question: "（題目已不存在）", options: [], answer: null };
      var given = Object.prototype.hasOwnProperty.call(s.answers, it.qid) ? s.answers[it.qid] : null;
      var sec = s.sections && it.section != null ? s.sections[it.section] : null;
      if (it.fill) {
        var typed = Array.isArray(given) ? given : [];
        var filled = typed.some(function (x) { return String(x).trim(); });
        var ok = filled && AHS.QuestionKind && AHS.QuestionKind.keyForInput({ answerText: q.answer }, typed) === AHS.QuestionKind.SELF_CORRECT;
        return {
          qid: it.qid, materialId: q.materialId, question: q.question, options: [], fill: true, section: it.section,
          answer: String(q.answer == null ? "" : q.answer), given: filled ? typed.join("；") : null,
          correct: !!ok, points: sec ? sec.points : 1, earned: ok ? (sec ? sec.points : 1) : 0,
          explanation: q.explanation || "", knowledgePoint: q.knowledgePoint || ""
        };
      }
      var sp = spec(q) || { multi: false, correct: [] };
      var givenList = given == null ? [] : (Array.isArray(given) ? given : [given]);
      var letters = function (list) {
        return list.map(function (o) { return SELF_LABEL.test(String(o)) ? String(o).trim().charAt(1) : ""; })
          .filter(Boolean).sort().map(function (L) { return "(" + L + ")"; }).join("");
      };
      return {
        qid: it.qid, materialId: q.materialId, question: q.question,
        options: it.order.map(function (i) { return q.options[i]; }).filter(function (o) { return o != null; }),
        multi: sp.multi, correctOptions: sp.correct, givenOptions: givenList,
        answer: sp.multi ? letters(sp.correct) : (sp.correct[0] != null ? sp.correct[0] : q.answer),
        given: given == null ? null : (sp.multi ? letters(givenList) : given),
        correct: givenList.length > 0 && sameSet(givenList, sp.correct),
        explanation: q.explanation || "", knowledgePoint: q.knowledgePoint || "",
        section: it.section, points: sec ? sec.points : 1,
        earned: (function () {
          var pts = sec ? sec.points : 1;
          var allRight = givenList.length > 0 && sameSet(givenList, sp.correct);
          if (!sp.multi) { return allRight ? pts : 0; }
          var k = (q.options || []).filter(function (o) { return (sp.correct.indexOf(o) !== -1) !== (givenList.indexOf(o) !== -1); }).length;
          return multiPoints(sec ? sec.scoring : "all", pts, (q.options || []).length, k, givenList.length > 0);
        })()
      };
    });
    var correct = rows.filter(function (r) { return r.correct; }).length;
    var maxScore = s.sections ? Math.round(s.sections.reduce(function (n, x) { return n + x.count * x.points; }, 0) * 100) / 100 : rows.length;
    var rawScore = Math.round(rows.reduce(function (n, r) { return n + (r.earned || 0); }, 0) * 100) / 100;
    var result = {
      id: s.id, subject: s.subject, materialIds: s.materialIds,
      startedAt: s.startedAt, submittedAt: opts.now || Date.now(),
      timedOut: !!opts.timedOut, total: rows.length, correct: correct,
      unanswered: rows.filter(function (r) { return r.given == null; }).length,
      /* score：換算成百分制（有段考結構時依配分，否則依答對題數）。 */
      score: maxScore ? Math.round(rawScore / maxScore * 1000) / 10 : 0,
      rawScore: rawScore, maxScore: maxScore, sections: s.sections || null,
      rows: rows
    };
    var history = load(KEY_HISTORY, []) || [];
    history.unshift(result);
    remember(history);
    save(KEY_HISTORY, history.slice(0, HISTORY_LIMIT));
    save(KEY_ACTIVE, null);
    cancelBackup();
    syncWrong(result);
    pushResult(result);
    /* 首頁「月考衝刺」依這筆判斷當天的模擬月考做了沒；整份空白不算。 */
    if (AHS.StudyCheckinRuntime && result.unanswered < result.total) {
      AHS.StudyCheckinRuntime.record({ kind: "monthexam", title: result.subject, right: result.correct, total: result.total, wrong: [], score: result.score });
    }
    if (AHS.PetRuntime) { AHS.PetRuntime.reward(result.correct); }
    return result;
  }

  /* ---- 雲端保存（Supabase month_exam_results）---- */
  function cloud() {
    if (!AHS.SyncBridge || typeof AHS.SyncBridge.isConfigured !== "function" || !AHS.SyncBridge.isConfigured()) { return null; }
    var identity = AHS.SyncBridge.identity();
    if (!identity || !AHS.RepositoryFactory) { return null; }
    var ws = workspace();
    var scope = ws && ws.schoolId && ws.semesterIds && ws.semesterIds.length === 1
      ? { school: ws.schoolId, semester: ws.semesterIds[0] } : null;
    return { identity: identity, repo: AHS.RepositoryFactory.create(), scope: scope };
  }

  function toRow(result, c) {
    return {
      user_id: c.identity.userId,
      student_profile_id: c.identity.studentProfileId,
      school_code: c.scope ? c.scope.school : null,
      semester_code: c.scope ? c.scope.semester : null,
      local_id: result.id,
      subject_code: subjectCode(result.subject),
      subject_name: result.subject,
      material_ids: result.materialIds || [],
      started_at: new Date(result.startedAt).toISOString(),
      submitted_at: new Date(result.submittedAt).toISOString(),
      timed_out: !!result.timedOut,
      total: result.total,
      correct_count: result.correct,
      unanswered: result.unanswered,
      score: result.score,
      rows: result.rows
    };
  }

  function markSynced(id) {
    var history = load(KEY_HISTORY, []) || [];
    var hit = history.filter(function (h) { return h.id === id; })[0];
    if (hit && !hit.synced) { hit.synced = true; save(KEY_HISTORY, history); }
  }

  function pushResult(result) {
    var c = cloud();
    if (!c) { return; }
    var send = function () {
      return c.repo.insert("month_exam_results", toRow(result, c)).then(function (r) {
        /* 23505 = 已經有同一份考卷（重送）——視為已上傳。 */
        if (!r.error || isDuplicate(r)) {
          markSynced(result.id);
          /* 成績已在雲端：作答中的備份可以刪了。 */
          return removeActive(c, result.id).then(function () { return r; });
        }
        return r;
      });
    };
    if (typeof AHS.SyncBridge.pushFireAndForget === "function") { AHS.SyncBridge.pushFireAndForget(send); } else { send(); }
  }

  function isDuplicate(r) {
    return !!(r && r.error && (String(r.error.code || "") === "23505" || /duplicate/i.test(String(r.error.message || ""))));
  }

  /* ---- 2026-11-28 作答中的考卷備份到雲端（Supabase month_exam_active）----
     PO 回報：iPad 考國文模擬月考時，Safari 分頁的 sessionStorage 被清掉（被要求重新
     登入），作答與成績一起消失、沒有上傳，電腦版查不到。現在開始作答與每次作答後
     （1.5 秒內合併成一次）把進行中的考卷寫到雲端；交卷且成績上傳成功後刪除。頁面
     載入（pullFromRepository）時本機沒有進行中的考卷，就從雲端接回來。 */
  var ACTIVE_TABLE = "month_exam_active";
  var BACKUP_DELAY_MS = 1500;
  var backupTimer = null;
  var activeRowIds = {}; /* local_id -> 雲端已有這一列（之後用 update） */

  function activeQuery(c, localId) {
    return "student_profile_id=eq." + c.identity.studentProfileId + "&local_id=eq." + encodeURIComponent(localId);
  }

  function cancelBackup() {
    if (backupTimer) { clearTimeout(backupTimer); backupTimer = null; }
  }

  function backupActive(immediate) {
    cancelBackup();
    if (immediate) { pushActive(); return; }
    backupTimer = setTimeout(function () { backupTimer = null; pushActive(); }, BACKUP_DELAY_MS);
  }

  function flushBackup() {
    if (backupTimer) { cancelBackup(); pushActive(); }
  }

  function pushActive() {
    var c = cloud();
    var s0 = active();
    if (!c || !s0) { return; }
    var localId = s0.id;
    var send = function () {
      /* 送出時才讀最新的作答；已交卷（或換了一份）就不再寫，避免把已刪除的備份寫回來。 */
      var s = active();
      if (!s || s.id !== localId) { return Promise.resolve({ data: null, error: null }); }
      var patch = { session: s };
      if (activeRowIds[localId]) { return c.repo.update(ACTIVE_TABLE, activeQuery(c, localId), patch); }
      return c.repo.insert(ACTIVE_TABLE, {
        user_id: c.identity.userId,
        student_profile_id: c.identity.studentProfileId,
        school_code: c.scope ? c.scope.school : null,
        semester_code: c.scope ? c.scope.semester : null,
        local_id: localId,
        subject_name: s.subject,
        started_at: new Date(s.startedAt).toISOString(),
        session: s
      }).then(function (r) {
        if (!r.error) { activeRowIds[localId] = true; return r; }
        if (isDuplicate(r)) {
          activeRowIds[localId] = true;
          return c.repo.update(ACTIVE_TABLE, activeQuery(c, localId), patch);
        }
        return r;
      });
    };
    if (typeof AHS.SyncBridge.pushFireAndForget === "function") { AHS.SyncBridge.pushFireAndForget(send); } else { send(); }
  }

  function removeActive(c, localId) {
    delete activeRowIds[localId];
    if (!c.repo || typeof c.repo.delete !== "function") { return Promise.resolve(null); }
    return c.repo.delete(ACTIVE_TABLE, activeQuery(c, localId)).catch(function () { return null; });
  }

  /* 本機沒有進行中的考卷時，從雲端接回最近一份（只看目前學校／學期）。已經交卷的
     （本機或雲端成績已有同一份）只刪掉備份。回傳接回的考卷 id 或 null。 */
  function restoreActive(c, knownIds) {
    if (active()) { return Promise.resolve(null); }
    var query = "student_profile_id=eq." + c.identity.studentProfileId + "&order=updated_at.desc&limit=5";
    if (c.scope) {
      query += "&school_code=eq." + encodeURIComponent(c.scope.school) + "&semester_code=eq." + encodeURIComponent(c.scope.semester);
    }
    return c.repo.read(ACTIVE_TABLE, query).then(function (r) {
      if (r.error || !Array.isArray(r.data)) { return null; }
      var restored = null;
      var cleanups = [];
      r.data.forEach(function (row) {
        var s = row.session;
        if (!s || !s.id || !Array.isArray(s.items)) { return; }
        if (knownIds[s.id] || restored || active()) {
          if (knownIds[s.id]) { cleanups.push(removeActive(c, s.id)); }
          return;
        }
        s.answers = s.answers || {};
        save(KEY_ACTIVE, s);
        activeRowIds[s.id] = true;
        restored = s.id;
      });
      return Promise.all(cleanups).then(function () { return restored; });
    });
  }

  /* 切到背景或離開頁面前，把還在等待合併的作答立刻送出（iPad 切換 App 時常見）。 */
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("pagehide", flushBackup);
    if (typeof document !== "undefined" && document && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { flushBackup(); } });
    }
  }

  function fromRow(row) {
    return {
      id: row.local_id, subject: row.subject_name, materialIds: row.material_ids || [],
      startedAt: Date.parse(row.started_at), submittedAt: Date.parse(row.submitted_at),
      timedOut: !!row.timed_out, total: row.total, correct: row.correct_count,
      unanswered: row.unanswered, score: Number(row.score), rows: row.rows || [], synced: true
    };
  }

  /* 頁面載入時（RepositorySync）：撈回雲端的歷次成績併入本機紀錄，並補傳本機
     還沒上傳成功的紀錄。只撈目前學校／學期（單一學期 Workspace 時）。 */
  function pullFromRepository() {
    var c = cloud();
    if (!c) { return Promise.resolve({ pulled: 0 }); }
    var query = "student_profile_id=eq." + c.identity.studentProfileId + "&order=submitted_at.desc&limit=" + SEEN_PULL_LIMIT;
    if (c.scope) {
      query += "&school_code=eq." + encodeURIComponent(c.scope.school) + "&semester_code=eq." + encodeURIComponent(c.scope.semester);
    }
    return c.repo.read("month_exam_results", query).then(function (r) {
      if (r.error || !Array.isArray(r.data)) { return { pulled: 0, error: r.error }; }
      var history = load(KEY_HISTORY, []) || [];
      var byId = {};
      history.forEach(function (h) { byId[h.id] = h; });
      var pulled = 0;
      /* 全部歷次考卷都記下做過的題號；成績紀錄仍只保留最近 HISTORY_LIMIT 份。 */
      remember(r.data.map(fromRow).concat(history));
      r.data.forEach(function (row, i) {
        if (byId[row.local_id]) { byId[row.local_id].synced = true; return; }
        if (i >= HISTORY_LIMIT) { return; }
        history.push(fromRow(row));
        pulled += 1;
      });
      history.sort(function (a, b) { return (b.submittedAt || 0) - (a.submittedAt || 0); });
      var kept = history.slice(0, HISTORY_LIMIT);
      save(KEY_HISTORY, kept);
      var pending = kept.filter(function (h) { return !h.synced; });
      pending.forEach(pushResult);
      var summary = { pulled: pulled, repushed: pending.length, restored: null };
      /* 本機有進行中的考卷：補一次雲端備份；沒有：從雲端接回。 */
      if (active()) { backupActive(true); return summary; }
      var known = {};
      history.forEach(function (h) { known[h.id] = true; });
      r.data.forEach(function (row) { known[row.local_id] = true; });
      return restoreActive(c, known).then(function (id) { summary.restored = id; return summary; });
    }).catch(function (err) {
      return { pulled: 0, error: { message: String(err && err.message || err) } };
    });
  }

  /* 錯題（含未作答）加入知識弱點，與平常練習相同。 */
  function syncWrong(result) {
    var wrong = result.rows.filter(function (r) { return !r.correct && r.answer != null; });
    if (wrong.length && AHS.WrongBookRuntime && typeof AHS.WrongBookRuntime.sync === "function") {
      AHS.WrongBookRuntime.sync({
        subject: subjectCode(result.subject), title: "模擬月考", chapter: "",
        wrong: wrong.map(function (r) {
          return {
            questionId: r.qid, knowledgePoint: r.knowledgePoint, text: r.question, options: r.options,
            /* 多選題存成知識弱點通用的代號字串（"BD"），重做時才能正確比對。 */
            yourAnswer: r.given == null ? "（未作答）" : (r.multi ? r.given.replace(/[()]/g, "") : r.given),
            /* 選填題在知識弱點以計算題（輸入作答）重做：答案 key 為 SELF_CORRECT。 */
            correctAnswer: r.fill && AHS.QuestionKind ? AHS.QuestionKind.SELF_CORRECT : r.multi ? r.answer.replace(/[()]/g, "") : r.answer,
            explanation: r.explanation, materialId: r.materialId
          };
        })
      });
    }
    if (AHS.KnowledgeMasteryRuntime && typeof AHS.KnowledgeMasteryRuntime.recordAttempt === "function") {
      result.rows.forEach(function (r) {
        if (r.knowledgePoint) { AHS.KnowledgeMasteryRuntime.recordAttempt(r.knowledgePoint, r.correct, subjectCode(result.subject), r.materialId, r.qid, r.given == null); }
      });
    }
  }

  /* 頁面載入時：進行中的考卷若已超時，用已存的作答自動交卷。 */
  function settleExpired(now) {
    var s = active();
    if (s && remainingMs(s, now) <= 0) { return submit({ timedOut: true, now: s.startedAt + s.durationMs }); }
    return null;
  }

  function history() { return load(KEY_HISTORY, []) || []; }

  return { topicRule: topicRule, topicOf: topicOf,
    DURATION_MS: DURATION_MS,
    pullFromRepository: pullFromRepository,
    subjectCode: subjectCode,
    usable: usable,
    selfLabeled: selfLabeled,
    listSubjects: listSubjects,
    getRange: getRange,
    setRange: setRange,
    rangeKey: rangeKey,
    buildPaper: buildPaper,
    kindOf: kindOf,
    poolCounts: poolCounts,
    blueprintFor: blueprintFor,
    blueprintTotal: blueprintTotal,
    multiPoints: multiPoints,
    multiCount: multiCount,
    groupKeyOf: groupKeyOf,
    start: start,
    active: active,
    remainingMs: remainingMs,
    answer: answer,
    submit: submit,
    settleExpired: settleExpired,
    history: history,
    findQuestion: findQuestion
  };
})();
