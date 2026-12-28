/* js/components/TodayTimetable.js — 首頁「今日學習」：依星期顯示當天課表（AHS.TimetableData）。
   週末顯示下一個上課日（星期一）供預習。目前 Workspace 不是課表所屬的學校／學期時回傳 null。 */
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

  function reviewList(list) {
    var names = [];
    list.forEach(function (b) {
      var subj = b.course.subject && AHS.Subjects ? AHS.Subjects[b.course.subject] : null;
      if (subj && names.indexOf(subj.name) === -1) { names.push(subj.name); }
    });
    return names.join("、");
  }

  function create(now) {
    var data = AHS.TimetableData;
    if (!data || !applies(data)) { return null; }
    var today = (now || new Date()).getDay();
    var isSchoolDay = !!data.days[today];
    var day = isSchoolDay ? today : 1;
    var list = blocks(data, day);
    var summary = isSchoolDay
      ? "今天要複習：" + reviewList(list)
      : "今天沒有課。下次上課是星期一，可以先預習：" + reviewList(list);

    return el("section", { class: "card timetable", "aria-label": "今日學習" }, [
      el("div", { class: "card__head" }, [
        el("h2", { class: "card__title", text: "今日學習" }),
        el("span", { class: "timetable__day", text: "星期" + WEEKDAYS[day] + "課表" })
      ]),
      el("p", { class: "timetable__summary", text: summary }),
      el("ul", { class: "timetable__list" }, list.map(function (b) { return row(data, b); }))
    ]);
  }

  return { create: create };
})();
