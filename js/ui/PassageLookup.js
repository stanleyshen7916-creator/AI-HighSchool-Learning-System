/* js/ui/PassageLookup.js — 2026-12-16 平時練習的英文長文：點單字看意思、每段「看翻譯」。
   查過的記進 AHS.LookupRuntime。模擬月考不使用本元件。 */
window.AHS = window.AHS || {};
AHS.PassageLookup = (function () {
  "use strict";

  var el = AHS.UI.el;
  var opened = {}; /* 作答會重畫卡片，已展開的翻譯要保持展開 */

  function meaning(word) {
    var words = AHS.EnglishLookupData.words;
    var w = word.toLowerCase();
    return Object.prototype.hasOwnProperty.call(words, w) ? words[w] : null;
  }

  function paragraph(question, text, zh, n) {
    var key = question.id + "#" + n;
    var hit = el("p", { class: "plk__meaning", "aria-live": "polite", hidden: "hidden" });
    var body = el("p", { class: "plk__text" });
    text.split(/([A-Za-zé]+(?:'[A-Za-z]+)?)/).forEach(function (part, i) {
      var zhWord = i % 2 ? meaning(part) : null;
      if (!zhWord) { body.appendChild(document.createTextNode(part)); return; }
      var btn = el("button", { type: "button", class: "plk__word", text: part });
      btn.addEventListener("click", function () {
        var w = part.toLowerCase();
        hit.textContent = w + "　" + zhWord;
        hit.removeAttribute("hidden");
        AHS.LookupRuntime.record({ key: "w:" + w, type: "word", en: w, zh: zhWord, materialId: question.materialId });
      });
      body.appendChild(btn);
    });
    var zhNode = el("p", { class: "plk__zh", text: zh });
    var toggle = el("button", { type: "button", class: "plk__toggle" });
    function show(open) {
      opened[key] = open;
      zhNode.hidden = !open;
      toggle.textContent = open ? "收起翻譯" : "看翻譯";
    }
    show(!!opened[key]);
    toggle.addEventListener("click", function () {
      var open = !opened[key];
      show(open);
      if (open) { AHS.LookupRuntime.record({ key: "p:" + key, type: "para", en: text, zh: zh, materialId: question.materialId }); }
    });
    return el("div", { class: "plk__para" }, [body, hit, toggle, zhNode]);
  }

  /* attach(node, question) — node 是顯示題組第一題題幹的元素；有翻譯資料才換成可查詢的版本。 */
  function attach(node, question) {
    var data = AHS.EnglishLookupData;
    var segments = data && data.passages[question.id];
    var parts = segments && AHS.PassageText.split(question.text);
    if (!node || !parts) { return; }
    var list = AHS.PassageText.sentences(parts.passage);
    var at = 0;
    var paragraphs = segments.map(function (seg, n) {
      var text = list.slice(at, at + seg[0]).join(" ");
      at += seg[0];
      return paragraph(question, text, seg[1], n);
    });
    node.parentNode.replaceChild(el("div", { class: node.className + " plk" }, [
      el("p", { class: "plk__head", text: parts.head }),
      el("p", { class: "plk__tip", text: "點有虛線底線的單字看意思；查過的會放進「我查過的」練習。" })
    ].concat(paragraphs, [el("p", { class: "plk__ask", text: parts.ask })])), node);
  }

  return { attach: attach };
})();
