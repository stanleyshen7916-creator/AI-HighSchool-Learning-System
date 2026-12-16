/* js/utils/PassageText.js — 2026-12-16 英文長文：從題組第一題的題幹切出短文與問句，
   再把短文切成句子（翻譯以「幾句一段」對應，見 js/data/EnglishLookupData.js）。純函式、無 DOM。 */
window.AHS = window.AHS || {};
AHS.PassageText = (function () {
  "use strict";

  var HEAD = /^(?:【[^】]*】)*[^：（A-Za-z]{2,10}(?:（字庫：[^）]*）)?：/;
  var BLANK_ASK = /\s*第\s*\(\d+\)\s*格應填入？$/;

  /* sentences(text) -> 句子陣列；Mr. / Mrs. / Dr. 的句點不當句尾。 */
  function sentences(text) {
    return String(text || "")
      .replace(/\b(Mr|Mrs|Ms|Dr)\.\s/g, "$1.\u0002")
      .replace(/([.!?]["”]?)\s+/g, "$1\u0001")
      .replace(/\u0002/g, " ")
      .split("\u0001");
  }

  /* split(stem) -> { head, passage, ask }；不是英文長文回傳 null。 */
  function split(stem) {
    var text = String(stem || "");
    var head = HEAD.exec(text);
    if (!head) { return null; }
    var body = text.slice(head[0].length);
    var ask = BLANK_ASK.exec(body);
    if (ask) { return { head: head[0], passage: body.slice(0, ask.index), ask: ask[0].trim() }; }
    var all = sentences(body);
    if (all.length < 4) { return null; }
    var last = all.pop();
    return { head: head[0], passage: all.join(" "), ask: last };
  }

  return { sentences: sentences, split: split };
})();
