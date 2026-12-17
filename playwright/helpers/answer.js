/* playwright/helpers/answer.js — 回答目前畫面上的題目。
   題組（2026-12-16）一次顯示多個小題：外層 .qcard-group 加上每個小題各一張
   .qcard，所以要逐張作答。第一張 .qcard 之外的寫法會遇到 strict mode。 */
"use strict";

async function answerCurrent(page) {
  const cards = page.locator(".qcard:not(.qcard-group)");
  const total = await cards.count();
  for (let n = 0; n < total; n++) {
    const card = cards.nth(n);
    if (await card.locator(".qcard-option").count()) {
      await card.locator(".qcard-option").first().click();
    } else {
      // 2026-10-27: 計算／填充題改為輸入作答（js/ui/QuestionCard.js）。
      for (const inp of await card.locator(".qcard-self__input").all()) { await inp.fill("0"); }
      await card.locator(".qcard-self__save").click();
    }
  }
}

module.exports = { answerCurrent };
