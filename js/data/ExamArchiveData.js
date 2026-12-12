/* js/data/ExamArchiveData.js — 月考資料（2026-10-27）：歷次段考的考卷題目與解析。

   只放題目本身（逐字轉錄的題幹、閱讀文本、選項、表格，以及裁切或重繪的附圖），
   不放整份考卷照片，也不放任何學生的作答或得分。各科題目在
   js/data/ExamArchive<科目>.js，載入時 push 到 subjects；本檔必須先載入。

   每題欄位：no、type（single／multi／fill／essay）、stem、passageRef（共用文本，
   見該科 passages）、options、figure、table、answer、basis（確認＝原卷紅筆或可直接
   驗證；推論＝無官方解答，由解題推得）、confidence（"low"＝需人工確認）、
   explanation、topic、lessonRef（"<圖解教材 lessonId>#<卡片 id>" 或 "gap:<缺口 id>"）。
   科目標 pending:true 表示只上了題目：這些題目沒有答案、解析與考點欄位。 */
window.AHS = window.AHS || {};
AHS.ExamArchiveData = {
  /* 新的考試放前面，月考資料頁預設顯示第一筆。 */
  exams: [
    {
      id: "115-1-m2",
      title: "115 學年度第一學期 高二第二次段考",
      school: "長榮中學",
      note: "考試當天拍攝的考卷，九科都已上架。化學（高二獨招）、地球科學有答案與解析：沒有官方解答卷，答案由解題推得，標【推論】；圖看不清楚、或要靠圖判斷方位的題目標「信心較低，需向老師確認」。國文、英文、數學A、物理、生物、歷史、公民與社會目前只有題目，答案整理中。題目逐字照錄，附圖為裁切或重繪的單題附圖；考卷上的手寫字跡一律不採用。"
    },
    {
      id: "115-1-m1",
      title: "115 學年度第一學期 高二第一次段考",
      school: "長榮中學",
      note: "題目依考卷逐字照錄，原卷錯漏不修正，加註「原卷如此」。沒有官方解答卷：國文依紅筆批改標【確認】，其他科由解題推得，標【推論】。物理、公民、歷史沒有考卷；生物第 35 題以後、英文非選擇題未拍攝。"
    }
  ],
  /* 平台教材尚未涵蓋的範圍（lessonRef 為 "gap:<id>" 的題目） */
  gaps: {
    "math-exp": "數學第 2 章 指數（平台尚無教材）",
    "math-log": "數學第 2 章 對數（平台尚無教材）",
    "chi-phonetics": "國文 字音字形・詞義（尚無圖解教材卡片）",
    "chi-shuizhengju": "國文〈水證據——給河流〉（平台尚無此課）",
    "chi-reading": "國文 課外閱讀題組（平台尚無專門練習）",
    "bio-nutrients": "生物 植物必需元素（平台教材未涵蓋）",
    "eng-grammar": "英文 Book3 綜合測驗字彙與片語（平台尚無長榮題庫）",
    "eng-structure": "英文 篇章結構（平台尚無專門練習）"
  },
  subjects: []
};
