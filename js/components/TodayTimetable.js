/* js/components/TodayTimetable.js — 首頁「今日學習」：依星期顯示當天課表（AHS.TimetableData）。
   週末顯示下一個上課日（星期一）供預習。
   各科可勾選「已完成」，紀錄交給 AHS.StudyCheckinRuntime，下方列出近 7 天。目前 Workspace 不是課表所屬的學校／學期時回傳 null。 */
window.AHS = window.AHS || {};
AHS.TodayTimetable = (function () {
  "use strict";
  var el = (window.AHS && AHS.UI) ? AHS.UI.el : undefined;
  var WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

  function applies(data) {
    var ws = AHS.WorkspaceRuntime && typeof AHS.WorkspaceRuntime.getCurrent === "function"
      ? AHS.WorkspaceRuntime.getCurrent() : null;
    return !!ws && ws.schoolId === data.schoolId && (ws.semesterIds || []).indexOf(data.semesterId) !== -1;
  }

  /* 連堂合併成一列。 */
  function blocks(data, day) {
    var list = [];
    (data.days[day] || []).forEach(function (course, i) {
      var last = list[list.length - 1];
      if (last && last.course === course) { last.to = i; return; }
      list.push({ course: course, from: i, to: i });
    });
    return list;
  }

  function row(data, block) {
    var course = block.course;
    var subj = course.subject && AHS.Subjects ? AHS.Subjects[course.subject] : null;
    var period = block.from === block.to ? "第" + (block.from + 1) + "節"
      : "第" + (block.from + 1) + "–" + (block.to + 1) + "節";
    return el("li", { class: "timetable__row" + (subj ? "" : " timetable__row--other") }, [
      el("span", { class: "timetable__time", text: data.periods[block.from][0] + "–" + data.periods[block.to][1] }),
      el("span", { class: "timetable__name", style: subj ? "border-color:" + subj.hex : "", text: course.name }),
      el("span", { class: "timetable__period", text: period })
    ]);
  }

  function subjectCodes(list) {
    var codes = [];
    list.forEach(function (b) {
      var code = b.course.subject;
      if (code && AHS.Subjects && AHS.Subjects[code] && codes.indexOf(code) === -1) { codes.push(code); }
    });
    return codes;
  }

  function dayPlan(data, date) {
    var weekday = date.getDay();
    var isSchoolDay = !!data.days[weekday];
    var day = isSchoolDay ? weekday : 1;
    var list = blocks(data, day);
    return { isSchoolDay: isSchoolDay, day: day, list: list, codes: subjectCodes(list) };
  }

  function doneCount(runtime, date, codes) {
    var done = runtime.doneCodes(runtime.dayKey(date));
    return codes.filter(function (c) { return done.indexOf(c) !== -1; }).length;
  }

  /* 近 7 天（不含今天）有勾選紀錄的日子。 */
  function history(data, runtime, today) {
    var items = [];
    for (var i = 1; i <= 7; i += 1) {
      var date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      var codes = dayPlan(data, date).codes;
      var n = doneCount(runtime, date, codes);
      if (n) { items.push((date.getMonth() + 1) + "/" + date.getDate() + "（" + WEEKDAYS[date.getDay()] + "）" + n + "/" + codes.length); }
    }
    return items.length ? "近 7 天紀錄：" + items.join("、") : "近 7 天還沒有完成紀錄。";
  }

  var SYNC_TEXT = { saved: "紀錄已儲存到雲端。", pending: "紀錄尚未存到雲端，關掉分頁會消失。", local: "目前無法連雲端，紀錄只保留在這個分頁。" };

  function create(now) {
    var data = AHS.TimetableData;
    var runtime = AHS.StudyCheckinRuntime;
    if (!data || !runtime || !applies(data)) { return null; }
    var card = el("section", { class: "card timetable", "aria-label": "今日學習" }, []);

    function render() {
      var today = now || new Date();
      var plan = dayPlan(data, today);
      var key = runtime.dayKey(today);
      var done = runtime.doneCodes(key);
      var count = doneCount(runtime, today, plan.codes);
      var summary = (plan.isSchoolDay ? "今天要複習" : "今天沒有課。下次上課是星期一，可以先預習") +
        "（已完成 " + count + "/" + plan.codes.length + "）";

      var toggles = plan.codes.map(function (code) {
        var isDone = done.indexOf(code) !== -1;
        var button = el("button", {
          type: "button",
          class: "timetable__check" + (isDone ? " is-done" : ""),
          "data-subject": code,
          "aria-pressed": isDone ? "true" : "false",
          text: (isDone ? "✓ " : "") + AHS.Subjects[code].name
        });
        button.addEventListener("click", function () {
          runtime.set(key, code, !isDone);
          render();
          var same = card.querySelector('[data-subject="' + code + '"]');
          if (same) { same.focus(); }
        });
        return button;
      });

      card.textContent = "";
      [
        el("div", { class: "card__head" }, [
          el("h2", { class: "card__title", text: "今日學習" }),
          el("span", { class: "timetable__day", text: "星期" + WEEKDAYS[plan.day] + "課表" })
        ]),
        el("p", { class: "timetable__summary", text: summary }),
        el("div", { class: "timetable__checks" }, toggles),
        el("p", { class: "timetable__note", text: "念完一科就點一下。" + SYNC_TEXT[runtime.syncState()] }),
        el("ul", { class: "timetable__list" }, plan.list.map(function (b) { return row(data, b); })),
        el("p", { class: "timetable__note", text: history(data, runtime, today) })
      ].forEach(function (node) { card.appendChild(node); });
    }

    render();
    /* 雲端寫入完成後更新狀態文字；卡片已被重畫換掉就解除監聽。 */
    window.addEventListener("ahs:study-checkin-synced", function onSynced() {
      if (!card.isConnected) { window.removeEventListener("ahs:study-checkin-synced", onSynced); return; }
      render();
    });
    return card;
  }

  return { create: create };
})();
