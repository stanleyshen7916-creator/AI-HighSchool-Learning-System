/* js/components/TodayTimetable.js — 首頁「今日學習」：依星期顯示當天課表（AHS.TimetableData）。
   每天的任務（考科＋常春藤英文）依練習紀錄自動完成；沒完成的累積到週末補做，並有每週檢討與「老師教到哪」
   （AHS.StudyPlanRuntime 計算，紀錄交給 AHS.StudyCheckinRuntime）。目前 Workspace 不是課表所屬的學校／學期時回傳 null。 */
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

  function dayPlan(data, date) {
    var plan = AHS.StudyPlanRuntime;
    var isSchoolDay = plan.isSchoolDay(date);
    /* 放假日下方課表顯示下一個上課日（星期一）供預習。 */
    var day = isSchoolDay ? date.getDay() : 1;
    return { isSchoolDay: isSchoolDay, day: day, list: blocks(data, day), tasks: plan.progress(date) };
  }

  function md(date) { return (date.getMonth() + 1) + "/" + date.getDate() + "（" + WEEKDAYS[date.getDay()] + "）"; }

  function checkButton(day, code, isDone, text, rerender) {
    var button = el("button", {
      type: "button",
      class: "timetable__check" + (isDone ? " is-done" : ""),
      "data-subject": code,
      "data-day": day,
      "aria-pressed": isDone ? "true" : "false",
      text: (isDone ? "✓ " : "") + text
    });
    button.addEventListener("click", function () {
      AHS.StudyCheckinRuntime.set(day, code, !isDone);
      rerender('[data-subject="' + code + '"][data-day="' + day + '"]');
    });
    return button;
  }

  /* 任務狀態只供顯示：完成的打勾，沒完成的是前往練習的連結。 */
  function taskChip(plan, groups, code, isDone, amount) {
    if (isDone) { return el("span", { class: "timetable__check timetable__check--auto is-done", "data-subject": code, text: "✓ " + plan.label(code) }); }
    return el("a", { class: "timetable__check timetable__check--auto", "data-subject": code, href: plan.taskHref(code, groups),
      text: plan.label(code) + (amount || "") });
  }

  /* 之前沒完成的項目：平日提醒，週末（放假日）集中補做。 */
  function backlogBlock(plan, today, isSchoolDay, groups) {
    var items = plan.backlog(today);
    if (!items.length) { return el("p", { class: "timetable__note", text: "目前沒有要補做的項目。" }); }
    var byDay = [];
    items.forEach(function (item) {
      var last = byDay[byDay.length - 1];
      if (!last || last.day !== item.day) { last = { day: item.day, date: item.date, items: [] }; byDay.push(last); }
      last.items.push(item);
    });
    return el("div", { class: "timetable__backlog" }, [
      el("p", { class: "timetable__summary", text: isSchoolDay
        ? "還沒完成 " + items.length + " 項，請在週六、日補做"
        : "今天要補做 " + items.length + " 項" })
    ].concat(byDay.map(function (g) {
      return el("div", { class: "timetable__checks timetable__checks--backlog" }, [
        el("span", { class: "timetable__backday", text: md(g.date) })
      ].concat(g.items.map(function (item) {
        return taskChip(plan, groups, item.code, false);
      })));
    })));
  }

  function weekText(plan, w) {
    var missed = Object.keys(w.missedBy).map(function (c) { return plan.label(c) + " " + w.missedBy[c]; });
    return md(w.monday) + "～" + md(w.sunday) + "：應完成 " + w.total + "，準時 " + w.onTime + "，補做 " + w.late +
      "，未完成 " + w.missed + (w.open ? "，今天待做 " + w.open : "") + (missed.length ? "（" + missed.join("、") + "）" : "");
  }

  function reviewBlock(plan, today, open, rerender) {
    var weekend = today.getDay() === 0 || today.getDay() === 6;
    var thisMonday = plan.mondayOf(today).getTime();
    var pendingReview = 0;
    var rows = plan.weeks(today).map(function (w) {
      var isThisWeek = w.monday.getTime() === thisMonday;
      /* 本週到週末才能檢討；過去的週隨時可以。 */
      var canReview = w.total > 0 && (!isThisWeek || weekend);
      if (canReview && !w.reviewed) { pendingReview += 1; }
      var day = AHS.StudyCheckinRuntime.dayKey(w.sunday);
      return el("li", { class: "timetable__week" }, [
        el("span", { class: "timetable__weektext", text: weekText(plan, w) }),
        canReview ? checkButton(day, "review", w.reviewed, w.reviewed ? "已檢討" : "我檢討過了", rerender) : null
      ]);
    });
    return details(open, "review", "每週檢討" + (pendingReview ? "（" + pendingReview + " 週還沒檢討）" : ""),
      [el("ul", { class: "timetable__weeks" }, rows)]);
  }

  /* 只知道頁次時：輸入老師教到第幾頁，自動勾選到那一節。 */
  function pageForm(plan, group, today, rerender) {
    if (!group.units.some(function (u) { return u.page; })) { return null; }
    var input = el("input", { type: "number", min: "1", max: "999", inputmode: "numeric",
      class: "timetable__page", "data-page": group.subject, "aria-label": group.subject + "老師教到第幾頁" });
    var form = el("form", { class: "timetable__pageform" }, [
      el("span", { text: "老師教到第" }), input, el("span", { text: "頁" }),
      el("button", { type: "submit", class: "timetable__check timetable__check--unit", text: "照頁次勾選" })
    ]);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var page = Math.floor(Number(input.value));
      if (!(page >= 1)) { input.focus(); return; }
      plan.setTaughtByPage(group.units, page, today);
      rerender('[data-page="' + group.subject + '"]');
    });
    return form;
  }

  function progressBlock(plan, today, open, rerender) {
    var groups = plan.units();
    if (!groups.length) { return null; }
    var counts = plan.practiced();
    var all = 0, taught = 0, taughtPracticed = 0;
    var blocksList = groups.map(function (g) {
      return el("div", { class: "timetable__subject" }, [
        el("h3", { class: "timetable__subjectname", text: g.subject }),
        pageForm(plan, g, today, rerender),
        el("ul", { class: "timetable__units" }, g.units.map(function (u) {
          var isTaught = plan.isTaught(u.id);
          var n = counts[u.id] || 0;
          all += 1;
          if (isTaught) { taught += 1; if (n) { taughtPracticed += 1; } }
          var toggle = el("button", {
            type: "button", class: "timetable__check timetable__check--unit" + (isTaught ? " is-done" : ""),
            "data-unit": u.id, "aria-pressed": isTaught ? "true" : "false",
            text: isTaught ? "✓ 已教" : "還沒教"
          });
          toggle.addEventListener("click", function () {
            plan.setTaught(u.id, !isTaught, today);
            rerender('[data-unit="' + u.id + '"]');
          });
          return el("li", { class: "timetable__unit" }, [
            toggle,
            el("span", { class: "timetable__unittitle", text: u.title + (u.page ? "（第 " + u.page + " 頁起）" : "") }),
            isTaught ? el("a", { class: "timetable__practice", href: plan.practiceHref(u.id),
              text: n ? "已練 " + n + " 題，再練習" : "還沒練習，去練習" }) : null
          ]);
        }))
      ]);
    });
    return details(open, "progress", "第三次月考進度：老師教到哪（已教 " + taught + "/" + all +
      " 節，其中已練習 " + taughtPracticed + "）", blocksList);
  }

  /* 月考衝刺：各科今天要答對的題數、週末補做、模擬月考（AHS.StudyPlanRuntime.examPlan）。 */
  function examBlock(plan, exam, today) {
    function sum(field) { return exam.rows.reduce(function (n, r) { return n + r[field]; }, 0); }
    var weekend = exam.started && !exam.working;
    var head = !exam.started ? md(exam.from) + "開始，" + exam.days + " 個上課日每天約要答對 " + sum("perDay") + " 題；六、日補沒完成的"
      : exam.working ? "今天還要答對 " + sum("left") + " 題（分配 " + sum("quota") + " 題）" + (sum("late") ? "；之前欠 " + sum("late") + " 題，請在六、日補做" : "")
        : sum("late") ? "要補做 " + sum("late") + " 題" : "練習進度都補齊了";
    var days = Math.round((exam.examDate - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
    var rows = exam.rows.map(function (r) {
      var todo = !exam.started ? "每天 " + r.perDay + " 題" : weekend ? (r.late ? "補做 " + r.late + " 題" : "✓ 補齊")
        : r.left ? "今天還差 " + r.left + " 題" : "✓ 今天完成";
      return el("li", { class: "timetable__week", "data-plan": r.code }, [
        el("a", { class: "timetable__check timetable__check--auto" + (todo.charAt(0) === "✓" ? " is-done" : ""), href: r.href, text: plan.label(r.code) + "　" + todo }),
        el("span", { class: "timetable__weektext", text: "已答對 " + r.correct + "/" + r.need + " 題（題庫 " + r.total + " 題）" +
          (exam.working && r.late ? "，之前欠 " + r.late + " 題" : "") +
          (r.capped ? "；題庫全對也只推估約 " + r.estimate + " 分，要另外加強" : "") })
      ]);
    });
    var mocks = exam.mocks.map(function (m) {
      return el("div", { class: "timetable__checks timetable__checks--backlog" }, [
        el("span", { class: "timetable__backday", text: md(m.date) })
      ].concat(m.items.map(function (i) {
        return el("a", { class: "timetable__check timetable__check--auto" + (i.done ? " is-done" : ""), "data-mock": i.code, href: "monthexam.html",
          text: (i.done ? "✓ " : "") + plan.label(i.code) + (typeof i.score === "number" ? " " + i.score + " 分" : "") });
      })));
    });
    return el("div", { class: "timetable__exam", "data-block": "exam" }, [
      el("h3", { class: "timetable__subjectname", text: "第三次月考衝刺：目標 " + exam.goal + " 分，還有 " + days + " 天" }),
      el("p", { class: "timetable__summary", text: head }),
      el("ul", { class: "timetable__weeks" }, rows),
      el("p", { class: "timetable__note", text: "題數依目標分數與第二次月考命中率推估，不保證實際分數。最近一次答對才算，答錯的要重做；之前答對的都已計入。還沒教的範圍排在已教的後面。" }),
      el("p", { class: "timetable__summary", text: "模擬月考" })
    ].concat(mocks));
  }

  /* 各科達標：目標分數見 AHS.SectionData.goal，門檻見 AHS.SectionData.thresholds。 */
  function goalBlock(plan, open) {
    var stats = plan.subjectStats(plan.units());
    if (!stats.length) { return null; }
    var met = stats.filter(function (s) { return s.met; }).length;
    return details(open, "goal", "月考 " + ((AHS.SectionData || {}).goal || 60) + " 分達標統計（" + met + " / " + stats.length + " 科達標）", [
      el("p", { class: "timetable__note", text: "達標＝已教範圍的題目都做過，且每題最近一次作答的正確率達門檻。2026/12/30 起記錄。" }),
      el("ul", { class: "timetable__weeks timetable__goals" }, stats.map(function (s) {
        var text = s.subject + "（門檻 " + s.threshold + "%）：";
        if (!s.total) {
          text += "還沒回報老師教到哪";
        } else {
          text += "做過 " + s.done + "/" + s.total + " 題，作答 " + s.times + " 次，正確率 " +
            (s.done ? s.rate + "%" : "－") + "　" + (s.met ? "✓ 達標"
              : "未達標：" + (s.done < s.total ? "還有 " + (s.total - s.done) + " 題沒做" : "正確率不足，重做錯的題"));
        }
        return el("li", { class: "timetable__week" }, [
          el("span", { class: "timetable__weektext", text: text }),
          s.next ? el("a", { class: "timetable__practice", href: plan.practiceHref(s.next), text: "去做還沒做的" }) : null
        ].filter(Boolean));
      }))
    ]);
  }

  /* 測驗中心等處的各科作答，一天一科一列。 */
  function practiceBlock(plan, open) {
    var list = plan.practiceLog();
    return details(open, "practice", "各科練習結果（" + list.length + " 筆）", list.length
      ? [el("ul", { class: "timetable__weeks timetable__results" }, list.slice(0, 30).map(function (r) {
        var p = r.day.split("-");
        return el("li", { class: "timetable__week" }, [
          el("span", { class: "timetable__weektext", text: md(new Date(+p[0], +p[1] - 1, +p[2])) + " " + r.subject +
            "：答對 " + r.right + "/" + r.total + " 題（" + Math.floor(r.right * 100 / r.total) + "%）" +
            (r.times > r.total ? "，含重做共作答 " + r.times + " 次" : "") +
            (r.titles.length ? "；範圍：" + r.titles.join("、") : "") })
        ]);
      }))]
      : [el("p", { class: "timetable__note", text: "還沒有紀錄。到測驗中心練習並交卷後就會出現。" })]);
  }

  /* 常春藤克漏字與單字闖關的每次成績。 */
  function resultBlock(open) {
    var list = AHS.StudyCheckinRuntime.results().filter(function (r) { return r.result.kind !== "monthexam"; });
    return details(open, "results", "常春藤練習結果（" + list.length + " 次）", list.length
      ? [el("ul", { class: "timetable__weeks timetable__results" }, list.slice(0, 30).map(function (r) {
        var x = r.result;
        var p = r.day.split("-");
        return el("li", { class: "timetable__week" }, [
          el("span", { class: "timetable__weektext", text: md(new Date(+p[0], +p[1] - 1, +p[2])) + " " + x.title +
            "：答對 " + x.right + "/" + x.total + (x.wrong.length ? "；錯：" + x.wrong.join("、") : "") })
        ]);
      }))]
      : [el("p", { class: "timetable__note", text: "還沒有紀錄。做完一篇克漏字按「對答案」，或玩完一局單字闖關就會出現。" })]);
  }

  function details(open, name, title, children) {
    var node = el("details", { class: "timetable__details", "data-block": name },
      [el("summary", { text: title })].concat(children));
    node.open = !!open[name];
    node.addEventListener("toggle", function () { open[name] = node.open; });
    return node;
  }

  var SYNC_TEXT = { saved: "紀錄已儲存到雲端。", pending: "紀錄尚未存到雲端，關掉分頁會消失。", local: "目前無法連雲端，紀錄只保留在這個分頁。" };

  function create(now) {
    var data = AHS.TimetableData;
    var runtime = AHS.StudyCheckinRuntime;
    var plan = AHS.StudyPlanRuntime;
    if (!data || !runtime || !plan || !applies(data)) { return null; }
    var card = el("section", { class: "card timetable", "aria-label": "今日學習" }, []);
    var open = {};

    function rerender(focusSelector) {
      render();
      var same = focusSelector && card.querySelector(focusSelector);
      if (same) { same.focus(); }
    }

    function render() {
      var today = now || new Date();
      var view = dayPlan(data, today);
      var groups = plan.units();
      var count = view.tasks.filter(function (t) { return t.done; }).length;
      var exam = plan.examPlan(today);
      var summary = exam && exam.started ? (view.tasks.length ? "另外要完成" : "")
        : view.isSchoolDay
        ? "今天要完成（已完成 " + count + "/" + view.tasks.length + "）"
        : "今天沒有新任務，先把沒完成的補齊";

      var chips = view.tasks.map(function (t) {
        return taskChip(plan, groups, t.code, t.done, " " + t.count + "/" + t.need + (t.code === plan.IVY ? " 篇" : " 題"));
      });

      card.textContent = "";
      [
        el("div", { class: "card__head" }, [
          el("h2", { class: "card__title", text: "今日學習" }),
          el("span", { class: "timetable__day", text: "星期" + WEEKDAYS[view.day] + "課表" })
        ]),
        exam ? examBlock(plan, exam, today) : null,
        summary ? el("p", { class: "timetable__summary", text: summary }) : null,
        chips.length ? el("div", { class: "timetable__checks" }, chips) : null,
        el("p", { class: "timetable__note", text: "練習後自動更新，點科目可前往練習：" + (exam && exam.started ? "" : "每科作答滿 " + data.taskQuestions +
          " 題、") + "常春藤完成一篇克漏字就算完成；多做的會補上之前沒完成的。" + SYNC_TEXT[runtime.syncState()] }),
        backlogBlock(plan, today, view.isSchoolDay, groups),
        el("ul", { class: "timetable__list" }, view.list.map(function (b) { return row(data, b); })),
        progressBlock(plan, today, open, rerender),
        goalBlock(plan, open),
        practiceBlock(plan, open),
        resultBlock(open),
        reviewBlock(plan, today, open, rerender)
      ].forEach(function (node) { if (node) { card.appendChild(node); } });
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
