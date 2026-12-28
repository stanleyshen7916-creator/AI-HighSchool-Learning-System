/* js/core/PetArt.js — 首頁電子恐龍的圖案。
   assets/pets/dinosaur-010.png ~ dinosaur-100.png 是 PO 提供的 10 張成長階段插畫
   （做法同 js/core/Qiaoqiao.js：純 <img> 引用，file:// 與 GitHub Pages 都能顯示）。
   AHS.PetArt.render(stageIndex) -> <img> string，stageIndex 0~9 來自 AHS.PetRuntime.status()。 */
window.AHS = window.AHS || {};
AHS.PetArt = (function () {
  "use strict";

  var PET_BASE = "assets/pets/";

  function render(stageIndex) {
    var i = Math.max(0, Math.min(9, Math.floor(Number(stageIndex) || 0)));
    var name = i < 9 ? "0" + (i + 1) + "0" : "100";
    return '<img class="pet-art" src="' + PET_BASE + "dinosaur-" + name + '.png" alt="恐龍" draggable="false">';
  }

  return { render: render };
})();
