/* js/runtime/StudyPlanRuntime.js — 2026-12-29 每日任務、週末補做、每週檢討、老師教到哪。
   任務是否完成由練習紀錄算出（見 completions()），不能手動勾選。
   紀錄都在 AHS.StudyCheckinRuntime（study_checkins），鍵值：
     "q:題號"、"result:…"           每題作答、克漏字成績
     科目代碼／"ivy"                舊的手動勾選，只有 autoFrom 之前的日期還算數
     "credit:科目代碼"              補登：答對 n 題但題號沒留下（2027-01-02 iPad 漏記）
     "review"                       記在該週星期日（本週已檢討）
     "taught:tm_N"、"taught:tm_N:節" 記在回報當天（老師教到這一節），跨日取最新一筆
   節與頁次、題目屬於哪一節見 AHS.SectionData。首頁與練習頁都載入本檔。 */
window.AHS = window.AHS || {};
AHS.StudyPlanRuntime = (function () {
  "use strict";

  var IVY = "ivy";

  function data() { return AHS.TimetableData; }
  function checkins() { return AHS.StudyCheckinRuntime; }
  function key(date) { return checkins().dayKey(date); }
  function addDays(date, n) { return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n); }
  function fromKey(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mondayOf(date) { return addDays(date, -((date.getDay() + 6) % 7)); }

  function isSchoolDay(date) {
    return !!data().days[date.getDay()] && (data().holidays || []).indexOf(key(date)) === -1;
  }

  function label(code) {
    if (code === IVY) { return "常春藤英文"; }
    var subj = AHS.Subjects && AHS.Subjects[code];
    return subj ? subj.name : code;
  }

  /* 當天要完成的項目：課表上的考科＋常春藤英文；假日沒有新任務。 */
  function tasks(date) {
    if (!isSchoolDay(date)) { return []; }
    var plan = data().examPlan;
    /* 月考衝刺期間考科改由 examPlan() 分配，這裡只留常春藤；模擬月考到考試當天都不排。 */
    if (plan && key(date) >= plan.from && key(date) <= plan.examDate) { return key(date) <= plan.to ? [IVY] : []; }
    var codes = [];
    data().days[date.getDay()].forEach(function (course) {
      var code = course.subject;
      if (code && AHS.Subjects && AHS.Subjects[code] && codes.indexOf(code) === -1) { codes.push(code); }
    });
    codes.push(IVY);
    return codes;
  }

  /* 每天每個項目的練習量：{ "YYYY-MM-DD": { 科目代碼: { count, at } } }。
     考科是當天作答的不重複題數，常春藤英文是當天完成的克漏字篇數。 */
  function dailyWork() {
    var codeOf = {};
    Object.keys(AHS.Subjects || {}).forEach(function (c) { codeOf[AHS.Subjects[c].name] = c; });
    var work = {};
    function slot(day, code) {
      work[day] = work[day] || {};
      return (work[day][code] = work[day][code] || { count: 0, at: 0 });
    }
    practiceLog().forEach(function (r) {
      var code = codeOf[r.subject];
      if (!code) { return; }
      var s = slot(r.day, code);
      s.count = r.total;
      s.at = r.at;
    });
    var seen = {};
    checkins().results().forEach(function (r) {
      var id = r.day + "|" + r.result.title;
      if (r.result.kind !== "cloze" || seen[id]) { return; }
      seen[id] = true;
      var s = slot(r.day, IVY);
      s.count += 1;
      s.at = Math.max(s.at, r.at);
    });
    return work;
  }

  /* 一個項目完成一次需要的量。 */
  function needOf(code) { return code === IVY ? 1 : data().taskQuestions; }

  /* 哪些任務完成了：{ "日期|代碼": 完成時間 }。當天的練習先算當天的任務，
     每多滿一份就補上同一科最早沒完成的一項。 */
  function completions(today) {
    var work = dailyWork();
    var done = {};
    var open = {};
    for (var d = fromKey(data().startDate); key(d) <= key(today); d = addDays(d, 1)) {
      var day = key(d);
      var todays = tasks(d);
      var made = work[day] || {};
      var entry = checkins().entry(day);
      /* jshint loopfunc: true */
      Object.keys(made).forEach(function (code) {
        var credit = Math.floor(made[code].count / needOf(code));
        if (credit && todays.indexOf(code) !== -1) { done[day + "|" + code] = made[code].at; credit -= 1; }
        while (credit > 0 && open[code] && open[code].length) {
          done[open[code].shift() + "|" + code] = made[code].at;
          credit -= 1;
        }
      });
      todays.forEach(function (code) {
        var id = day + "|" + code;
        if (id in done) { return; }
        if (day < data().autoFrom && entry[code] && entry[code].done) { done[id] = entry[code].at; return; }
        (open[code] = open[code] || []).push(day);
      });
    }
    return done;
  }

  /* 某一天的任務與進度：[{ code, done, count, need }]。 */
  function progress(date) {
    var done = completions(date);
    var made = dailyWork()[key(date)] || {};
    return tasks(date).map(function (code) {
      return { code: code, done: (key(date) + "|" + code) in done, count: made[code] ? made[code].count : 0, need: needOf(code) };
    });
  }

  /* 從開始記錄日到昨天，所有還沒完成的項目。 */
  function backlog(today) {
    var out = [];
    var end = key(today);
    var done = completions(today);
    var plan = data().examPlan;
    var planning = !!plan && end >= plan.from; /* 衝刺開始後，考科的舊缺額已併入 examPlan() 的題數 */
    for (var d = fromKey(data().startDate); key(d) < end; d = addDays(d, 1)) {
      /* jshint loopfunc: true */
      tasks(d).forEach(function (code) {
        if (planning && code !== IVY) { return; }
        if (!((key(d) + "|" + code) in done)) { out.push({ day: key(d), date: d, code: code }); }
      });
    }
    return out;
  }

  /* 某一週（星期一起）到 today 為止：應完成、準時、補做、未完成、今天還沒做。 */
  function weekStats(monday, today, done) {
    var s = { monday: monday, sunday: addDays(monday, 6), total: 0, onTime: 0, late: 0, missed: 0, open: 0, missedBy: {} };
    for (var i = 0; i < 7; i += 1) {
      var d = addDays(monday, i);
      var day = key(d);
      if (day < data().startDate || day > key(today)) { continue; }
      tasks(d).forEach(function (code) {
        s.total += 1;
        var at = done[day + "|" + code];
        if (at) {
          if (key(new Date(at)) > day) { s.late += 1; } else { s.onTime += 1; }
        } else if (day < key(today)) {
          s.missed += 1;
          s.missedBy[code] = (s.missedBy[code] || 0) + 1;
        } else {
          s.open += 1;
        }
      });
    }
    var review = checkins().entry(key(s.sunday)).review;
    s.reviewed = !!(review && review.done);
    return s;
  }

  /* 開始記錄那一週到本週，新的在前。 */
  function weeks(today) {
    var out = [];
    var first = mondayOf(fromKey(data().startDate));
    var done = completions(today);
    for (var m = mondayOf(today); m >= first; m = addDays(m, -7)) { out.push(weekStats(m, today, done)); }
    return out;
  }

  function sectionData() { return AHS.SectionData || { materials: {}, questions: {} }; }

  /* 第三次月考（目前考次）的節，依科目分組、照頁次排；補題併在原本的節，不另列。 */
  function units() {
    var ws = AHS.WorkspaceRuntime && AHS.WorkspaceRuntime.getCurrent();
    var P = AHS.ExamPeriod;
    var current = P && P.workspaceCurrent();
    if (!ws || !current) { return []; }
    var groups = [];
    var source = AHS.TeachingMaterialSource ? AHS.TeachingMaterialSource.entries() : (AHS.TeachingMaterialIndex || []);
    source.forEach(function (rec) {
      var m = rec.material || {};
      if (m.school !== ws.schoolId || (ws.semesterIds || []).indexOf(m.semester) === -1) { return; }
      var period = P.of(m, rec.materialId);
      var title = String(m.chapter || m.title || rec.materialId);
      var full = String(m.title || "");
      var part = full.indexOf(title) === 0 ? full.slice(title.length).trim() : "";
      if (!period || period.id !== current.id || /補題|小測驗/.test(title + full)) { return; }
      var group = groups.filter(function (g) { return g.subject === m.subject; })[0];
      if (!group) { group = { subject: m.subject, units: [] }; groups.push(group); }
      var id = rec.materialId;
      var info = sectionData().materials[id];
      if (info && info.sections) {
        info.sections.forEach(function (s) {
          group.units.push({ id: id + ":" + s[0], materialId: id, title: s[1], part: "", page: s[2] });
        });
        return;
      }
      group.units.push({ id: id, materialId: id, title: title.replace(/（改寫題）/g, ""), part: part, page: info ? info.page : null });
    });
    groups.forEach(function (g) {
      var seen = {};
      g.units.forEach(function (u) { seen[u.title] = (seen[u.title] || 0) + 1; });
      /* 化學同一章拆成多個教材，章名相同；改用小節名稱。 */
      g.units.forEach(function (u) { if (seen[u.title] > 1 && u.part) { u.title = u.part; } });
      g.units.sort(function (a, b) {
        return ((a.page || 0) - (b.page || 0)) || a.title.localeCompare(b.title, "zh-Hant", { numeric: true });
      });
    });
    return groups;
  }

  /* 題號落在 "1-7,35-37" 這種範圍裡嗎。 */
  function inRange(n, ranges) {
    return ranges === "*" || ranges.split(",").some(function (r) {
      var p = r.split("-");
      return n >= +p[0] && n <= +(p[1] || p[0]);
    });
  }

  /* 這一題屬於哪一節；不在第三次月考對照表裡回 null。 */
  function sectionOf(questionId) {
    var m = /^(tm_\d+)_q(\d+)/.exec(String(questionId || ""));
    if (!m) { return null; }
    var map = sectionData().questions[m[1]];
    if (map) {
      return Object.keys(map).filter(function (id) { return inRange(+m[2], map[id]); })[0] || null;
    }
    var info = sectionData().materials[m[1]];
    return info && !info.sections ? m[1] : null;
  }

  function subjectOfSection(id) {
    var info = sectionData().materials[String(id).split(":")[0]];
    return info ? info.subject : "";
  }

  /* 有這一節的題目的教材（主教材＋補題）。 */
  function sourcesOf(sectionId) {
    var data = sectionData();
    var ids = Object.keys(data.questions).filter(function (mid) { return !!data.questions[mid][sectionId]; });
    if (data.materials[sectionId] && !data.materials[sectionId].sections && ids.indexOf(sectionId) === -1) { ids.unshift(sectionId); }
    return ids;
  }

  function latest(code) {
    var best = null;
    checkins().allDays().forEach(function (day) {
      var v = checkins().entry(day)[code];
      if (v && (!best || v.at > best.at)) { best = v; }
    });
    return best;
  }

  /* 改成按節回報以前記的是整份教材（taught:tm_N），兩者取較新的一筆。 */
  function isTaught(id) {
    var own = latest("taught:" + id);
    var whole = id.indexOf(":") === -1 ? null : latest("taught:" + id.split(":")[0]);
    var best = whole && (!own || whole.at > own.at) ? whole : own;
    return !!(best && best.done);
  }

  function setTaught(id, taught, today) { return checkins().set(key(today), "taught:" + id, taught); }

  /* 老師教到第 page 頁：起始頁在這之前的節算教到了，之後的算還沒。回傳教到的節數。 */
  function setTaughtByPage(list, page, today) {
    var count = 0;
    list.forEach(function (u) {
      if (!u.page) { return; }
      var want = u.page <= page;
      if (want) { count += 1; }
      if (isTaught(u.id) !== want) { setTaught(u.id, want, today); }
    });
    return count;
  }

  /* 可練習範圍：某科回報過教到哪之後，該科第三次月考的題目只出已教的節；
     沒回報過的科目、其他考次的題目都不受限。 */
  function scope(questions) {
    if (!checkins() || !AHS.SectionData) { return questions || []; }
    var taught = {};
    var reported = {};
    var data = sectionData();
    Object.keys(data.materials).forEach(function (mid) {
      var info = data.materials[mid];
      (info.sections ? info.sections.map(function (s) { return mid + ":" + s[0]; }) : [mid]).forEach(function (id) {
        if (isTaught(id)) { taught[id] = true; reported[info.subject] = true; }
      });
    });
    return (questions || []).filter(function (q) {
      var id = q && sectionOf(q.id);
      return !id || !reported[subjectOfSection(id)] || !!taught[id];
    });
  }

  /* 一節裡所有的題號。 */
  function questionIdsOf(sectionId) {
    var d = sectionData();
    var out = [];
    sourcesOf(sectionId).forEach(function (mid) {
      var map = d.questions[mid];
      var ranges = map ? map[sectionId] : "*";
      if (!ranges) { return; }
      if (ranges === "*") { ranges = d.counts && d.counts[mid] ? "1-" + d.counts[mid] : ""; }
      ranges.split(",").forEach(function (r) {
        var p = r.split("-");
        for (var n = +p[0]; r && n <= +(p[1] || p[0]); n += 1) { out.push(mid + "_q" + n); }
      });
    });
    return out;
  }

  /* 各科達標統計：已教範圍的題目都做過，且每題最近一次作答的正確率達門檻。 */
  function subjectStats(groups) {
    var answers = checkins().latestByPrefix("q:");
    return groups.map(function (g) {
      var s = { subject: g.subject, total: 0, done: 0, correct: 0, times: 0, next: null,
        threshold: (sectionData().thresholds || {})[g.subject] || 60 };
      g.units.forEach(function (u) {
        if (!isTaught(u.id)) { return; }
        questionIdsOf(u.id).forEach(function (qid) {
          var a = answers[qid];
          s.total += 1;
          if (!a) { s.next = s.next || u.id; return; }
          s.done += 1;
          s.times += a.times;
          if (a.done) { s.correct += 1; }
        });
      });
      s.rate = s.done ? Math.floor(s.correct * 100 / s.done) : 0;
      s.met = s.total > 0 && s.done === s.total && s.rate >= s.threshold;
      return s;
    });
  }

  /* 某科第三次月考的所有節：已教的在前，再照頁次。 */
  function sectionsOf(subject) {
    var mats = sectionData().materials;
    var list = [];
    Object.keys(mats).forEach(function (mid) {
      if (mats[mid].subject !== subject) { return; }
      (mats[mid].sections || [["", "", mats[mid].page]]).forEach(function (s) {
        var id = s[0] ? mid + ":" + s[0] : mid;
        list.push({ id: id, page: s[2] || 0, taught: isTaught(id) });
      });
    });
    return list.sort(function (a, b) { return (b.taught - a.taught) || (a.page - b.page); });
  }

  /* 到 limit（不含）為止每題最近一次的對錯：{ 題號: { at, done } }；credit 是沒有題號的補登答對數。 */
  function answersBefore(limit) {
    var out = { q: {}, credit: {} };
    checkins().allDays().forEach(function (day) {
      if (limit && day >= limit) { return; }
      var entry = checkins().entry(day);
      Object.keys(entry).forEach(function (code) {
        var v = entry[code];
        if (code.indexOf("credit:") === 0) {
          var c = code.slice(7);
          out.credit[c] = (out.credit[c] || 0) + (v.n || 0);
        } else if (code.indexOf("q:") === 0) {
          var id = code.slice(2);
          if (!out.q[id] || v.at > out.q[id].at) { out.q[id] = v; }
        }
      });
    });
    return out;
  }

  /* 月考衝刺：依目標分數反推各科要答對的題數，平均分到 from～to 的上課日。
     推估分數 = h ×（答對比例 ×100 ＋ 其餘 ×25）＋（1-h）×25，h 是命中率；
     所以要答對的比例 = (目標 - 25) ÷ (75h)，超過 100% 就是整個題庫（capped）。
     進度以「最近一次答對」的不同題數計，答錯的要重做；衝刺開始前答對的都算。
     每科：need 要答對、correct 已答對、quota 今天分配、left 今天還差、late 之前欠的、estimate 全部完成後的推估分數。
     沒有計畫或已過月考日回傳 null。 */
  function examPlan(today) {
    var plan = data().examPlan;
    var S = sectionData();
    var day = key(today);
    if (!plan || !S.hitRates || day >= plan.examDate) { return null; }
    var total = 0, passed = 0;
    for (var d = fromKey(plan.from); key(d) <= plan.to; d = addDays(d, 1)) {
      if (isSchoolDay(d)) { total += 1; if (key(d) <= day) { passed += 1; } }
    }
    var working = day >= plan.from && day <= plan.to && isSchoolDay(today);
    var atStart = answersBefore(plan.from), beforeToday = answersBefore(day), current = answersBefore(null);
    var rows = Object.keys(AHS.Subjects || {}).filter(function (c) { return S.hitRates[AHS.Subjects[c].name]; }).map(function (code) {
      var name = AHS.Subjects[code].name;
      var h = S.hitRates[name];
      var sections = sectionsOf(name);
      var ids = [];
      sections.forEach(function (s) { ids = ids.concat(questionIdsOf(s.id)); });
      function right(a) {
        return Math.min(ids.length, ids.filter(function (id) { return a.q[id] && a.q[id].done; }).length + (a.credit[code] || 0));
      }
      var raw = Math.ceil(ids.length * (S.goal - 25) / (75 * h) - 1e-9);
      var need = Math.min(ids.length, raw);
      var base = Math.min(need, right(atStart));
      function target(k) { return total ? base + Math.ceil((need - base) * k / total) : need; }
      var correct = right(current);
      var quota = working ? target(passed) - target(passed - 1) : 0;
      var due = Math.max(0, target(passed) - correct);
      var left = Math.min(due, Math.max(0, quota - Math.max(0, correct - right(beforeToday))));
      var open = sections.filter(function (s) { return questionIdsOf(s.id).some(function (id) { return !current.q[id]; }); })[0] ||
        sections.filter(function (s) { return questionIdsOf(s.id).some(function (id) { return !current.q[id].done; }); })[0];
      return { code: code, total: ids.length, need: need, correct: correct, quota: quota, left: left, late: due - left,
        perDay: total ? Math.ceil((need - base) / total) : 0, capped: raw > ids.length,
        estimate: Math.floor(h * (need * 100 + (ids.length - need) * 25) / ids.length + (1 - h) * 25),
        href: open ? practiceHref(open.id) : "quiz.html" };
    });
    var firstMock = Object.keys(plan.mocks).sort()[0];
    var scores = {};
    checkins().results().forEach(function (r) { /* 新的在前，取最近一次 */
      if (r.result.kind === "monthexam" && r.day >= firstMock && !(r.result.title in scores)) { scores[r.result.title] = r.result.score; }
    });
    var mocks = Object.keys(plan.mocks).sort().map(function (k) {
      return { day: k, date: fromKey(k), items: plan.mocks[k].map(function (code) {
        var name = AHS.Subjects[code].name;
        return { code: code, done: name in scores, score: scores[name] };
      }) };
    });
    return { goal: S.goal, rows: rows, mocks: mocks, started: day >= plan.from, working: working, mocking: day >= firstMock,
      from: fromKey(plan.from), to: fromKey(plan.to), examDate: fromKey(plan.examDate), days: total };
  }

  /* 題目所屬科目與範圍名稱：第三次月考用節名，其他教材用章名；查不到科目回 null。 */
  function sourceOf(questionId) {
    var section = sectionOf(questionId);
    var mid = section ? section.split(":")[0] : (/^(tm_\d+)_/.exec(questionId) || [])[1];
    var info = sectionData().materials[mid];
    var named = section && info && info.sections
      ? info.sections.filter(function (s) { return mid + ":" + s[0] === section; })[0] : null;
    var S = AHS.TeachingMaterialSource;
    var rec = (S ? S.entries() : (AHS.TeachingMaterialIndex || [])).filter(function (r) { return r && r.materialId === mid; })[0];
    var m = (rec && rec.material) || {};
    var subject = (info && info.subject) || m.subject;
    return subject ? { subject: subject, title: named ? named[1] : String(m.title || m.chapter || "").replace(/（改寫題）/g, "") } : null;
  }

  /* 各科練習結果：一天一科一筆，新的在前。由每題作答紀錄算出，同一天重做的題以最後一次為準。 */
  function practiceLog() {
    var out = [];
    var known = {};
    checkins().allDays().forEach(function (day) {
      var entry = checkins().entry(day);
      var bySubject = {};
      Object.keys(entry).forEach(function (code) {
        if (code.indexOf("q:") !== 0) { return; }
        var qid = code.slice(2);
        if (!(qid in known)) { known[qid] = sourceOf(qid); }
        var src = known[qid];
        if (!src) { return; }
        var g = bySubject[src.subject];
        if (!g) {
          g = bySubject[src.subject] = { day: day, at: 0, subject: src.subject, total: 0, right: 0, times: 0, titles: [] };
          out.push(g);
        }
        var v = entry[code];
        g.total += 1;
        g.times += v.n || 1;
        if (v.done) { g.right += 1; }
        g.at = Math.max(g.at, v.at);
        if (src.title && g.titles.indexOf(src.title) === -1) { g.titles.push(src.title); }
      });
    });
    return out.sort(function (a, b) { return a.day === b.day ? b.at - a.at : (a.day < b.day ? 1 : -1); });
  }

  /* 每一節練過幾個不同的題目：本機作答紀錄＋雲端同步的每題紀錄（換裝置也看得到）。 */
  function practiced() {
    var seen = {};
    var K = AHS.KnowledgeMasteryRuntime;
    var S = AHS.TeachingMaterialSource;
    (K && typeof K.attempts === "function" ? K.attempts() : []).forEach(function (a) {
      var id = sectionOf(a.questionId) || (S && S.materialIdOfQuestion(a.questionId)) || a.materialId;
      if (!id || !a.questionId) { return; }
      (seen[id] = seen[id] || {})[String(a.questionId).split("__v")[0]] = true;
    });
    Object.keys(checkins().latestByPrefix("q:")).forEach(function (qid) {
      var id = sectionOf(qid);
      if (id) { (seen[id] = seen[id] || {})[qid] = true; }
    });
    var out = {};
    Object.keys(seen).forEach(function (id) { out[id] = Object.keys(seen[id]).length; });
    return out;
  }

  function practiceHref(id) {
    if (sectionData().materials[id.split(":")[0]]) { return "quiz.html?mode=section&section=" + encodeURIComponent(id); }
    var L = AHS.TeachingMaterialLoader;
    var rid = L && L.runtimeIdFor(id);
    return rid ? "quiz.html?examId=" + encodeURIComponent("teaching_material_" + rid) : "quiz.html";
  }

  /* 任務的練習連結：已教範圍裡還有題沒做的節 → 最後教到的節 → 測驗中心。 */
  function taskHref(code, groups) {
    if (code === IVY) { return "ivy-cloze.html"; }
    var group = groups.filter(function (g) { return g.subject === label(code); })[0];
    if (!group) { return "quiz.html"; }
    var taught = group.units.filter(function (u) { return isTaught(u.id); });
    var id = subjectStats([group])[0].next || (taught.length ? taught[taught.length - 1].id : "");
    return id ? practiceHref(id) : "quiz.html";
  }

  return {
    progress: progress, taskHref: taskHref, examPlan: examPlan,
    IVY: IVY, label: label, tasks: tasks, backlog: backlog, weeks: weeks, mondayOf: mondayOf, addDays: addDays,
    isSchoolDay: isSchoolDay, units: units, isTaught: isTaught, setTaught: setTaught, practiced: practiced, practiceLog: practiceLog,
    setTaughtByPage: setTaughtByPage, questionIdsOf: questionIdsOf, subjectStats: subjectStats, sectionOf: sectionOf, sourcesOf: sourcesOf, scope: scope,
    practiceHref: practiceHref
  };
})();
