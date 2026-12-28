/* js/components/PetWidget.js — 首頁電子恐龍（插在 Hero Card 的 .hero-card__figure，
   巧巧老師左邊，見 js/pages/AppHome.js）。狀態與規則全在 AHS.PetRuntime，本檔只畫畫面。
   每次重畫順便把 Hero Card 的巧巧老師提醒泡泡更新成同一份 tipMessage()。 */
window.AHS = window.AHS || {};
AHS.PetWidget = (function () {
  "use strict";
  var el = (window.AHS && AHS.UI) ? AHS.UI.el : undefined; /* EO-S7.0-HOTFIX-001: never throw at load time */

  var BARS = [["food", "飽食"], ["mood", "心情"], ["clean", "清潔"], ["energy", "體力"]];

  function syncHeroBubble() {
    var msg = AHS.PetRuntime.tipMessage();
    var titleEl = document.querySelector(".hero-card__bubble-title");
    var textEl = document.querySelector(".hero-card__bubble-text");
    if (titleEl) { titleEl.textContent = msg.title; }
    if (textEl) { textEl.textContent = msg.text; }
  }

  function bar(status, key, label) {
    var fill = el("span", { class: "pet-widget__fill" + (status[key] < 40 ? " pet-widget__fill--low" : "") });
    fill.style.width = status[key] + "%";
    return el("div", { class: "pet-widget__bar", "data-stat": key, "aria-label": label + " " + status[key] }, [
      el("span", { class: "pet-widget__bar-label", text: label }),
      el("span", { class: "pet-widget__track" }, [fill])
    ]);
  }

  function actionButton(body, action, text) {
    var btn = el("button", { type: "button", class: "pet-widget__action", "data-action": action, text: text });
    btn.addEventListener("click", function () {
      var result = AHS.PetRuntime.act(action);
      render(body, result.message, result.ok);
      syncHeroBubble();
      var again = body.querySelector('[data-action="' + action + '"]');
      if (again) { again.focus(); }
    });
    return btn;
  }

  function render(body, message, happy) {
    var s = AHS.PetRuntime.status();
    var growth = s.nextExp === null ? "成長值 " + s.exp + "（已成熟）" : "成長值 " + s.exp + " / " + s.nextExp;
    var stageClass = "pet-widget__art" + (s.sleeping ? " pet-widget__art--sleeping" : (happy ? " pet-widget__art--happy" : ""));
    body.innerHTML = "";
    [
      el("div", { class: "pet-widget__head" }, [
        el("strong", { class: "pet-widget__name", text: "恐龍 " + s.stageLabel }),
        el("span", { class: "pet-widget__kibble", text: "飼料 " + s.kibble })
      ]),
      el("div", { class: "pet-widget__scene" }, [
        el("span", { class: stageClass, html: AHS.PetArt.render(s.stageIndex) }),
        s.sleeping ? el("span", { class: "pet-widget__zzz", text: "Zzz" }) : null
      ].filter(Boolean)),
      el("p", { class: "pet-widget__message", role: "status", text: message || growth }),
      el("div", { class: "pet-widget__bars" }, BARS.map(function (b) { return bar(s, b[0], b[1]); })),
      el("div", { class: "pet-widget__actions" }, [
        actionButton(body, "feed", "餵食"),
        actionButton(body, "play", "玩耍"),
        actionButton(body, "bath", "洗澡"),
        actionButton(body, "sleep", s.sleeping ? "叫醒" : "睡覺")
      ]),
      el("p", { class: "pet-widget__rule", text: "測驗每答對 1 題＝飼料 1 份" })
    ].forEach(function (node) { body.appendChild(node); });
  }

  function create() {
    var body = el("div", { class: "pet-widget__body" });
    render(body);
    return el("div", { class: "hero-card__pet-mini pet-widget", "aria-label": "電子恐龍" }, [body]);
  }

  return { create: create };
})();
