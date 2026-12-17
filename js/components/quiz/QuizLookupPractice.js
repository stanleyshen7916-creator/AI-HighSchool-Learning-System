/* js/components/quiz/QuizLookupPractice.js — 2026-12-16 測驗中心「我查過的」練習：
   單字先選意思、再看中文拼英文；段落先自己讀、再對照翻譯。全部做對（或標記懂了）就不再出現。 */
window.AHS = window.AHS || {};
AHS.QuizLookupPractice = (function () {
  "use strict";

  var el = AHS.UI.el;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function button(cls, text, onClick) {
    var b = el("button", { type: "button", class: cls, text: text });
    b.addEventListener("click", onClick);
    return b;
  }

  function wordStep(item, next) {
    var words = AHS.EnglishLookupData.words;
    var others = shuffle(Object.keys(words).map(function (k) { return words[k]; })
      .filter(function (z) { return z !== item.zh; })).slice(0, 3);
    var box = el("div", { class: "lkp__item" });
    function spell() {
      var input = el("input", { type: "text", class: "lkp__input", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "拼出英文" });
      var result = el("p", { class: "lkp__result", "aria-live": "polite" });
      var done = false;
      function check() {
        if (done || !input.value.trim()) { return; }
        done = true;
        var ok = input.value.trim().toLowerCase() === item.en;
        if (ok) { AHS.LookupRuntime.setKnown(item.key, true); }
        result.textContent = ok ? "拼對了！" : "正確拼法：" + item.en;
        result.className = "lkp__result " + (ok ? "is-correct" : "is-wrong");
        box.appendChild(button("lkp__next", "下一個", next));
      }
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") { check(); } });
      AHS.UI.mount(box, el("div", {}, [
        el("p", { class: "lkp__prompt", text: "拼出英文：" + item.zh }),
        input, button("lkp__next", "確認", check), result
      ]));
      input.focus();
    }
    var choices = shuffle(others.concat([item.zh])).map(function (z) {
      return button("lkp__choice", z, function () {
        if (z === item.zh) { spell(); return; }
        this.classList.add("is-wrong");
      });
    });
    AHS.UI.mount(box, el("div", {}, [el("p", { class: "lkp__prompt", text: item.en + " 是什麼意思？" })].concat(choices)));
    return box;
  }

  function paraStep(item, next) {
    var zh = el("p", { class: "plk__zh", text: item.zh, hidden: "hidden" });
    var actions = el("div", {});
    actions.appendChild(button("lkp__next", "我讀完了，對照翻譯", function () {
      zh.hidden = false;
      AHS.UI.mount(actions, el("div", {}, [
        button("lkp__next", "讀懂了", function () { AHS.LookupRuntime.setKnown(item.key, true); next(); }),
        button("lkp__choice", "還不懂，下次再練", next)
      ]));
    }));
    return el("div", { class: "lkp__item" }, [el("p", { class: "plk__text", text: item.en }), zh, actions]);
  }

  function create() {
    var root = el("section", { class: "card lkp", "aria-label": "我查過的" });
    var running = false;
    function pending() { return AHS.LookupRuntime.list().filter(function (x) { return !x.known; }); }
    function home() {
      running = false;
      var rest = pending();
      var words = rest.filter(function (x) { return x.type === "word"; });
      var paras = rest.filter(function (x) { return x.type === "para"; });
      root.hidden = !AHS.LookupRuntime.list().length;
      AHS.UI.mount(root, el("div", {}, [
        el("h2", { class: "lkp__title", text: "我查過的" }),
        el("p", { class: "lkp__count", text: rest.length ? "待練習：單字 " + words.length + " 個、段落 " + paras.length + " 段" : "查過的都練會了。" }),
        words.length ? button("lkp__next", "練單字", function () { run(words); }) : null,
        paras.length ? button("lkp__next", "練段落", function () { run(paras); }) : null
      ].filter(Boolean)));
    }
    function run(items) {
      running = true;
      var queue = shuffle(items.slice());
      var i = 0;
      function show() {
        if (i >= queue.length) { home(); return; }
        var item = queue[i];
        var next = function () { i += 1; show(); };
        AHS.UI.mount(root, el("div", {}, [
          el("p", { class: "lkp__count", text: (i + 1) + " / " + queue.length }),
          item.type === "word" ? wordStep(item, next) : paraStep(item, next),
          button("lkp__choice", "結束練習", home)
        ]));
      }
      show();
    }
    AHS.LookupRuntime.onChange(function () { if (!running) { home(); } });
    home();
    AHS.LookupRuntime.sync();
    return root;
  }

  return { create: create };
})();
