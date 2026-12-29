/* js/runtime/StudyPlanRuntime.js — 2026-12-29 每日任務、週末補做、每週檢討、老師教到哪。
   只做計算；勾選紀錄一律交給 AHS.StudyCheckinRuntime（study_checkins），鍵值：
     科目代碼／"ivy"（常春藤英文）  記在任務當天
     "review"                       記在該週星期日（本週已檢討）
     "taught:tm_N"                  記在回報當天（老師教到這個單元），跨日取最新一筆 */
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
    var codes = [];
    data().days[date.getDay()].forEach(function (course) {
      var code = course.subject;
      if (code && AHS.Subjects && AHS.Subjects[code] && codes.indexOf(code) === -1) { codes.push(code); }
    });
    codes.push(IVY);
    return codes;
  }

  /* 從開始記錄日到昨天，所有還沒完成的項目。 */
  function backlog(today) {
    var out = [];
    var end = key(today);
    for (var d = fromKey(data().startDate); key(d) < end; d = addDays(d, 1)) {
      var done = checkins().doneCodes(key(d));
      /* jshint loopfunc: true */
      tasks(d).forEach(function (code) {
        if (done.indexOf(code) === -1) { out.push({ day: key(d), date: d, code: code }); }
      });
    }
    return out;
  }

  /* 某一週（星期一起）到 today 為止：應完成、準時、補做、未完成、今天還沒做。 */
  function weekStats(monday, today) {
    var s = { monday: monday, sunday: addDays(monday, 6), total: 0, onTime: 0, late: 0, missed: 0, open: 0, missedBy: {} };
    for (var i = 0; i < 7; i += 1) {
      var d = addDays(monday, i);
      var day = key(d);
      if (day < data().startDate || day > key(today)) { continue; }
      var entry = checkins().entry(day);
      tasks(d).forEach(function (code) {
        s.total += 1;
        var v = entry[code];
        if (v && v.done) {
          if (key(new Date(v.at)) > day) { s.late += 1; } else { s.onTime += 1; }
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
    for (var m = mondayOf(today); m >= first; m = addDays(m, -7)) { out.push(weekStats(m, today)); }
    return out;
  }

  /* 第三次月考（目前考次）的單元，依科目分組；補題併在原單元，不另列。 */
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
      /* 化學、物理同一章拆成多個單元，章名相同；完整名稱＝章名＋小節。 */
      var full = String(m.title || "");
      var part = full.indexOf(title) === 0 ? full.slice(title.length).trim() : "";
      if (!period || period.id !== current.id || /補題|小測驗/.test(title + full)) { return; }
      var group = groups.filter(function (g) { return g.subject === m.subject; })[0];
      if (!group) { group = { subject: m.subject, units: [] }; groups.push(group); }
      group.units.push({ id: rec.materialId, title: title.replace(/（改寫題）/g, ""), part: part });
    });
    groups.forEach(function (g) {
      var seen = {};
      g.units.forEach(function (u) { seen[u.title] = (seen[u.title] || 0) + 1; });
      g.units.forEach(function (u) { if (seen[u.title] > 1 && u.part) { u.title = u.part; } });
      g.units.sort(function (a, b) { return a.title.localeCompare(b.title, "zh-Hant", { numeric: true }); });
    });
    return groups;
  }

  function isTaught(id) { return !!latest("taught:" + id); }

  function latest(code) {
    var best = null;
    var days = checkins().allDays();
    days.forEach(function (day) {
      var v = checkins().entry(day)[code];
      if (v && (!best || v.at > best.at)) { best = v; }
    });
    return !!(best && best.done);
  }

  function setTaught(id, taught, today) { return checkins().set(key(today), "taught:" + id, taught); }

  /* 每個單元練過幾個不同的題目（這台裝置上的作答紀錄）。 */
  function practiced() {
    var seen = {};
    var K = AHS.KnowledgeMasteryRuntime;
    var S = AHS.TeachingMaterialSource;
    (K && typeof K.attempts === "function" ? K.attempts() : []).forEach(function (a) {
      var id = (S && S.materialIdOfQuestion(a.questionId)) || a.materialId;
      if (!id || !a.questionId) { return; }
      (seen[id] = seen[id] || {})[a.questionId] = true;
    });
    var out = {};
    Object.keys(seen).forEach(function (id) { out[id] = Object.keys(seen[id]).length; });
    return out;
  }

  function practiceHref(id) {
    var L = AHS.TeachingMaterialLoader;
    var rid = L && L.runtimeIdFor(id);
    return rid ? "quiz.html?examId=" + encodeURIComponent("teaching_material_" + rid) : "quiz.html";
  }

  return {
    IVY: IVY, label: label, tasks: tasks, backlog: backlog, weeks: weeks, mondayOf: mondayOf, addDays: addDays,
    isSchoolDay: isSchoolDay, units: units, isTaught: isTaught, setTaught: setTaught, practiced: practiced,
    practiceHref: practiceHref
  };
})();
