/* js/components/WordQuest.js — 單字闖關小遊戲（2026-12-22）。

   單字直接取自 AHS.IvyClozeData（常春藤講義的單字，含音標、詞性、中文），
   只收「今天以前」的日期，依日期順序每 10 個字一關；之後每天新增的字會自動
   變成新關卡。每關 3 顆愛心，答錯扣一顆，剩幾顆就得幾顆星。
   星等只存在本次分頁（PersistenceAdapter／sessionStorage），不寫入學習紀錄。
   每一局結束把答對題數與錯字記到 AHS.StudyCheckinRuntime。 */
window.AHS = window.AHS || {};
AHS.WordQuest = (function () {
  "use strict";
  var el = AHS.UI.el;
  var PER_LEVEL = 10;
  var LIVES = 3;
  var KEY = "wordQuestStars";

  function todayId() {
    var now = new Date();
    return now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
  }

  /* 今天以前的單字，同一個字只收一次 */
  function wordPool() {
    var days = (AHS.IvyClozeData || { days: [] }).days;
    var today = todayId();
    var seen = {};
    var pool = [];
    days.forEach(function (day) {
      if (day.id > today) { return; }
      day.words.forEach(function (w) {
        var k = w.en.toLowerCase();
        if (!seen[k]) { seen[k] = true; pool.push(w); }
      });
    });
    return pool;
  }

  /* 最後不足 5 個字就併入前一關 */
  function levelsOf(pool) {
    var levels = [];
    for (var i = 0; i < pool.length; i += PER_LEVEL) { levels.push(pool.slice(i, i + PER_LEVEL)); }
    if (levels.length > 1 && levels[levels.length - 1].length < 5) {
      var tail = levels.pop();
      levels[levels.length - 1] = levels[levels.length - 1].concat(tail);
    }
    return levels;
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function meanings(w) {
    return w.zh.split(/[；;，,、／\/]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* 干擾項：中文意思不能與正解重疊；優先同詞性 */
  function distractors(word, pool) {
    var mine = meanings(word);
    var usable = shuffle(pool).filter(function (w) {
      return w.en.toLowerCase() !== word.en.toLowerCase() &&
        meanings(w).every(function (m) { return mine.indexOf(m) === -1; });
    });
    var same = usable.filter(function (w) { return w.pos === word.pos; });
    var rest = usable.filter(function (w) { return w.pos !== word.pos; });
    return same.concat(rest).slice(0, 3);
  }

  function loadStars() {
    return (AHS.PersistenceAdapter && AHS.PersistenceAdapter.load(KEY)) || {};
  }

  function saveStars(level, stars) {
    var all = loadStars();
    if (!all[level] || all[level] < stars) {
      all[level] = stars;
      if (AHS.PersistenceAdapter) { AHS.PersistenceAdapter.save(KEY, all); }
    }
  }

  function starText(n) { return n ? "★★★☆☆☆".slice(3 - n, 6 - n) : "☆☆☆"; }

  function create() {
    var pool = wordPool();
    var levels = levelsOf(pool);
    var root = el("details", { class: "wq card" });
    root.appendChild(el("summary", { class: "wq-summary", text: "🎮 單字闖關（" + pool.length + " 個單字、" + levels.length + " 關）" }));
    var stage = el("div", { class: "wq-stage" });
    root.appendChild(stage);

    function button(cls, text, onClick) {
      var b = el("button", { type: "button", class: cls, text: text });
      b.addEventListener("click", onClick);
      return b;
    }

    function showMap() {
      var stars = loadStars();
      stage.textContent = "";
      if (!levels.length || pool.length < 4) {
        stage.appendChild(el("p", { class: "wq-hint", text: "目前單字不足，還不能闖關。" }));
        return;
      }
      stage.appendChild(el("p", { class: "wq-hint", text: "選一關開始。每關 3 顆愛心，全部答完還有愛心就過關。關閉分頁後星星會重新計算。" }));
      stage.appendChild(el("div", { class: "wq-map" }, levels.map(function (words, i) {
        var b = button("wq-level", "", function () { play(i, words); });
        b.appendChild(el("span", { class: "wq-level__name", text: "第 " + (i + 1) + " 關" }));
        b.appendChild(el("span", { class: "wq-level__stars", text: starText(stars[i]) }));
        b.setAttribute("aria-label", "第 " + (i + 1) + " 關，" + words.length + " 題，已得 " + (stars[i] || 0) + " 顆星");
        return b;
      })));
    }

    function play(level, words) {
      var queue = shuffle(words);
      var at = 0;
      var lives = LIVES;
      var missed = [];

      function question() {
        var word = queue[at];
        var toZh = at % 2 === 0; /* 輪流考「看英文選中文」與「看中文選英文」 */
        var options = shuffle([word].concat(distractors(word, pool)));
        var answered = false;
        var feedback = el("p", { class: "wq-feedback", "aria-live": "polite" });
        var next = button("wq-btn wq-btn--primary", "下一題", function () {
          at += 1;
          if (lives === 0 || at === queue.length) { finish(); } else { question(); }
        });
        next.hidden = true;
        var status = el("p", { class: "wq-status" });
        function paint() {
          status.textContent = "第 " + (level + 1) + " 關　" + (at + 1) + " / " + queue.length + "　" +
            "♥".repeat(lives) + "♡".repeat(LIVES - lives);
        }
        var opts = options.map(function (o) {
          var b = button("wq-opt", toZh ? o.zh : o.en, function () {
            if (answered) { return; }
            answered = true;
            var right = o === word;
            if (!right) { lives -= 1; missed.push(word); b.classList.add("is-wrong"); }
            opts.forEach(function (other, i) {
              other.disabled = true;
              if (options[i] === word) { other.classList.add("is-answer"); }
            });
            if (AHS.QiaoqiaoCompanion) { AHS.QiaoqiaoCompanion.react(right); }
            feedback.textContent = (right ? "答對了！" : "答錯了。") + word.en + " [" + word.kk + "] " + word.pos + " " + word.zh;
            feedback.className = "wq-feedback " + (right ? "is-ok" : "is-bad");
            if (lives === 0 || at === queue.length - 1) { next.textContent = "看結果"; }
            next.hidden = false;
            paint();
          });
          return b;
        });
        paint();
        stage.textContent = "";
        stage.appendChild(status);
        stage.appendChild(el("p", { class: "wq-prompt", text: toZh ? word.en : word.zh }));
        stage.appendChild(el("p", { class: "wq-hint", text: toZh ? "[" + word.kk + "] " + word.pos + "　選出中文意思" : word.pos + "　選出英文單字" }));
        stage.appendChild(el("div", { class: "wq-opts" }, opts));
        stage.appendChild(feedback);
        stage.appendChild(el("div", { class: "wq-actions" }, [next, button("wq-btn", "回關卡列表", showMap)]));
      }

      function finish() {
        var passed = lives > 0;
        if (passed) { saveStars(level, lives); }
        if (AHS.StudyCheckinRuntime) {
          AHS.StudyCheckinRuntime.record({ kind: "word", title: "單字闖關第 " + (level + 1) + " 關" + (passed ? "（過關）" : "（未過關）"),
            right: at - missed.length, total: at, wrong: missed.map(function (w) { return w.en; }) });
        }
        stage.textContent = "";
        stage.appendChild(el("p", { class: "wq-prompt", text: passed ? "過關！" + starText(lives) : "愛心用完了，再試一次" }));
        if (missed.length) {
          stage.appendChild(el("p", { class: "wq-hint", text: "這次答錯的單字：" }));
          stage.appendChild(el("ul", { class: "wq-missed" }, missed.map(function (w) {
            return el("li", { text: w.en + " [" + w.kk + "] " + w.zh });
          })));
        }
        var actions = [button("wq-btn", "再玩一次", function () { play(level, words); }), button("wq-btn", "回關卡列表", showMap)];
        if (passed && level + 1 < levels.length) {
          actions.unshift(button("wq-btn wq-btn--primary", "下一關", function () { play(level + 1, levels[level + 1]); }));
        }
        stage.appendChild(el("div", { class: "wq-actions" }, actions));
      }

      question();
    }

    showMap();
    return root;
  }

  return { create: create, levelsOf: levelsOf, wordPool: wordPool, distractors: distractors };
})();
