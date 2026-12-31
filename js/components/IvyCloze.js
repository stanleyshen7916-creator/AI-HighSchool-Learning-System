/* js/components/IvyCloze.js — 常春藤英文克漏字（2026-12-09）。

   依日期瀏覽 AHS.IvyClozeData 的單字／片語，並練習由 AI 依當天單字事先出好的
   克漏字：每篇的空格四選一，按「對答案」後逐題顯示對錯與中文解析。
   選項順序每次作答都會重新洗牌（「重新作答」可再練一次）。
   每次對答案把成績記到 AHS.StudyCheckinRuntime（首頁「今日學習」看得到）。 */
window.AHS = window.AHS || {};
AHS.IvyCloze = (function () {
  "use strict";
  var el = AHS.UI.el;
  var LETTERS = ["A", "B", "C", "D"];

  function data() { return AHS.IvyClozeData || { days: [] }; }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---- 單字與片語 ---- */
  function wordItem(w) {
    return el("li", { class: "ic-word" }, [
      el("strong", { class: "ic-word__en", text: w.en }),
      el("span", { class: "ic-word__kk", text: "[" + w.kk + "]" }),
      el("span", { class: "ic-word__pos", text: w.pos }),
      el("span", { class: "ic-word__zh", text: w.zh })
    ]);
  }

  function phraseItem(ph) {
    var ex = [el("p", { class: "ic-ex", text: ph.example }), el("p", { class: "ic-ex ic-ex--zh", text: ph.exampleZh })];
    if (ph.example2) {
      ex.push(el("p", { class: "ic-ex", text: ph.example2 }));
      ex.push(el("p", { class: "ic-ex ic-ex--zh", text: ph.example2Zh }));
    }
    if (ph.example3) {
      ex.push(el("p", { class: "ic-ex", text: ph.example3 }));
      ex.push(el("p", { class: "ic-ex ic-ex--zh", text: ph.example3Zh }));
    }
    return el("li", { class: "ic-phrase" }, [
      el("p", { class: "ic-phrase__head" }, [
        el("strong", { class: "ic-word__en", text: ph.en }),
        el("span", { class: "ic-word__zh", text: ph.zh })
      ])
    ].concat(ex));
  }

  function vocabSection(day) {
    var main = day.words.filter(function (w) { return !w.extra; });
    var extra = day.words.filter(function (w) { return w.extra; });
    return el("details", { class: "ic-vocab card" }, [
      el("summary", { text: day.label + " 單字與片語（" + day.words.length + " 個單字" + (day.phrases.length ? "、" + day.phrases.length + " 個片語" : "") + "）" }),
      el("div", { class: "ic-vocab__body" }, [
        el("h3", { class: "ic-h3", text: "Words in Use" }),
        el("ul", { class: "ic-words" }, main.map(wordItem)),
        extra.length ? el("h3", { class: "ic-h3", text: "Extra Words" }) : null,
        extra.length ? el("ul", { class: "ic-words" }, extra.map(wordItem)) : null,
        day.phrases.length ? el("h3", { class: "ic-h3", text: "Practical Phrases" }) : null,
        day.phrases.length ? el("ul", { class: "ic-words" }, day.phrases.map(phraseItem)) : null
      ])
    ]);
  }

  /* ---- 全文逐句翻譯（對答案後才顯示；沒有翻譯的篇章不顯示） ---- */
  function translationBlock(p) {
    if (!p.sentences || !p.sentences.length) { return null; }
    var box = el("section", { class: "ic-trans", "aria-label": "全文翻譯" }, [
      el("h4", { class: "ic-trans__title", text: "全文翻譯（已填入正確答案）" })
    ]);
    p.sentences.forEach(function (s) {
      box.appendChild(el("p", { class: "ic-trans__en", lang: "en", text: s.en }));
      box.appendChild(el("p", { class: "ic-trans__zh", text: s.zh }));
    });
    box.hidden = true;
    return box;
  }

  /* ---- 一篇克漏字 ---- */
  function passageCard(p, dayLabel) {
    var card = el("article", { class: "ic-passage card", "aria-label": p.title });
    var picks, done, chips, rows, note, score, submitBtn, trans;

    function answered() { return p.blanks.filter(function (b) { return picks[b.no] != null; }).length; }

    function refresh() {
      p.blanks.forEach(function (b) {
        var pick = picks[b.no];
        var chip = chips[b.no];
        chip.textContent = "(" + b.no + ") " + (pick != null ? pick : "______");
        chip.className = "ic-blank" + (pick != null ? " is-filled" : "") +
          (done ? (pick === b.answer ? " is-right" : " is-wrong") : "");
        var row = rows[b.no];
        row.btns.forEach(function (x) {
          var isPick = pick === x.text;
          x.node.setAttribute("aria-pressed", isPick ? "true" : "false");
          x.node.disabled = done;
          x.node.className = "ic-opt" + (isPick ? " is-picked" : "") +
            (done && x.text === b.answer ? " is-answer" : "") +
            (done && isPick && pick !== b.answer ? " is-wrong" : "");
        });
        row.result.hidden = !done;
      });
      submitBtn.disabled = done;
    }

    function fillResults() {
      var right = 0;
      p.blanks.forEach(function (b) {
        var ok = picks[b.no] === b.answer;
        if (ok) { right++; }
        var r = rows[b.no].result;
        r.textContent = "";
        r.appendChild(el("p", { class: "ic-verdict " + (ok ? "is-ok" : "is-bad"),
          text: ok ? "✓ 答對了：" + b.answer : "✗ 你選了 " + picks[b.no] + "，正確答案是 " + b.answer }));
        r.appendChild(el("p", { class: "ic-why", text: b.why }));
        r.appendChild(el("p", { class: "ic-target", text: "考點：" + b.target }));
      });
      score.textContent = "答對 " + right + " / " + p.blanks.length + " 題";
      score.hidden = false;
      if (trans) { trans.hidden = false; }
    }

    function save() {
      var R = AHS.StudyCheckinRuntime;
      if (!R) { return; }
      var wrong = p.blanks.filter(function (b) { return picks[b.no] !== b.answer; }).map(function (b) { return b.answer; });
      R.record({ kind: "cloze", title: dayLabel + " 克漏字「" + p.title + "」",
        right: p.blanks.length - wrong.length, total: p.blanks.length, wrong: wrong });
      note.textContent = "成績已記下，首頁「今日學習」看得到。";
    }

    function submit() {
      var left = p.blanks.length - answered();
      if (left > 0) {
        note.textContent = "還有 " + left + " 題沒作答，答完才能對答案。";
        return;
      }
      done = true;
      note.textContent = "";
      fillResults();
      refresh();
      save();
    }

    function build() {
      picks = {}; done = false; chips = {}; rows = {};
      var text = el("p", { class: "ic-text" });
      p.text.split(/(\{\d+\})/).forEach(function (part) {
        var m = /^\{(\d+)\}$/.exec(part);
        if (m) {
          var chip = el("span", { class: "ic-blank" });
          chips[m[1]] = chip;
          text.appendChild(chip);
        } else if (part) {
          text.appendChild(document.createTextNode(part));
        }
      });

      var list = el("ol", { class: "ic-qs" });
      p.blanks.forEach(function (b) {
        var btns = shuffle(b.options).map(function (opt, i) {
          var node = el("button", { type: "button", class: "ic-opt", "aria-pressed": "false" }, [
            el("span", { class: "ic-opt__l", text: "(" + LETTERS[i] + ")" }),
            " " + opt
          ]);
          node.addEventListener("click", function () {
            if (done) { return; }
            picks[b.no] = opt;
            note.textContent = "";
            refresh();
          });
          return { text: opt, node: node };
        });
        var result = el("div", { class: "ic-result" });
        result.hidden = true;
        rows[b.no] = { btns: btns, result: result };
        list.appendChild(el("li", { class: "ic-q" }, [
          el("span", { class: "ic-q__no", text: "(" + b.no + ")" }),
          el("div", { class: "ic-q__body" }, [
            el("div", { class: "ic-opts", role: "group", "aria-label": "第 " + b.no + " 題選項" },
              btns.map(function (x) { return x.node; })),
            result
          ])
        ]));
      });

      note = el("p", { class: "ic-note", role: "status" });
      score = el("p", { class: "ic-score" });
      score.hidden = true;
      submitBtn = el("button", { type: "button", class: "ic-btn ic-btn--primary", text: "對答案" });
      submitBtn.addEventListener("click", submit);
      var resetBtn = el("button", { type: "button", class: "ic-btn", text: "重新作答" });
      resetBtn.addEventListener("click", build);

      card.textContent = "";
      card.appendChild(el("h3", { class: "ic-passage__title", text: p.title }));
      card.appendChild(text);
      card.appendChild(list);
      card.appendChild(el("div", { class: "ic-actions" }, [submitBtn, resetBtn, score]));
      card.appendChild(note);
      trans = translationBlock(p);
      if (trans) { card.appendChild(trans); }
      refresh();
    }

    build();
    return card;
  }

  function daySection(day) {
    var blanks = day.passages.reduce(function (n, p) { return n + p.blanks.length; }, 0);
    return el("section", { class: "ic-day", "aria-label": day.label }, [
      el("h2", { class: "ic-day__title", text: day.label + " 克漏字練習（" + day.passages.length + " 篇、" + blanks + " 題）" }),
      vocabSection(day)
    ].concat(day.passages.map(function (p) { return passageCard(p, day.label); })));
  }

  /* 題庫可能先放好未來日期：取 id <= 今天（本地時間）的最後一天；全在未來則取第一天 */
  function todayIndex(days) {
    var now = new Date();
    var today = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
    var index = 0;
    days.forEach(function (day, i) { if (day.id <= today) { index = i; } });
    return index;
  }

  function create() {
    var d = data();
    var root = el("section", { class: "ic", "aria-label": "常春藤克漏字" });
    var head = el("header", { class: "ic-head" }, [
      el("h1", { class: "ic-title", text: "常春藤克漏字" }),
      el("p", { class: "ic-sub", text: "依每天的單字與片語出的克漏字。先選日期、讀完文章再作答，按「對答案」後會顯示解析；每次作答選項順序都會重新排列。" })
    ]);
    if (!d.days.length) {
      AHS.UI.mount(root, el("div", { class: "ic-list" }, [head, el("p", { class: "ic-empty", text: "目前還沒有克漏字內容。" })]));
      return root;
    }
    var tabs = el("div", { class: "ic-tabs", role: "tablist", "aria-label": "日期" });
    var panel = el("div", { class: "ic-panel", role: "tabpanel" });
    var buttons = [];

    function show(sel) {
      buttons.forEach(function (b) {
        var on = b.sel === sel;
        b.node.classList.toggle("is-active", on);
        b.node.setAttribute("aria-selected", on ? "true" : "false");
      });
      var days = sel === "all" ? d.days : [d.days[sel]];
      panel.textContent = "";
      days.forEach(function (day) { panel.appendChild(daySection(day)); });
    }

    function addTab(label, sel) {
      var node = el("button", { type: "button", class: "ic-tab", role: "tab", text: label });
      node.addEventListener("click", function () { show(sel); });
      tabs.appendChild(node);
      buttons.push({ node: node, sel: sel });
    }

    d.days.forEach(function (day, i) { addTab(day.label, i); });
    if (d.days.length > 1) { addTab("全部", "all"); }

    AHS.UI.mount(root, el("div", { class: "ic-list" }, [head, tabs, panel]));
    show(todayIndex(d.days)); /* 預設顯示今天（或之前最近一天） */
    return root;
  }

  return { create: create };
})();
