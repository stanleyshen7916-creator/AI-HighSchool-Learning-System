/* js/data/MonthExamBlueprint.js — 模擬月考的試卷結構（2026-10-27）。

   依實際段考的題型、題數與配分出題，讓模擬月考更貼近月考：
   blueprints["<學校>|<學期>"]["<科目>"] = { source, sections: [section…] }
     section = { title, kind, count, points, scoring }
       kind：single（單選）、multi（多選）、fill（選填：輸入答案，全部格子答對才給分）
       scoring（多選）：
         all    全部選對才給分
         n2k    答錯 k 個選項得 (n − 2k)/n 題分（n 為選項數），最低 0 分
         8520   全對 8 分、錯 1 個選項 5 分、錯 2 個 2 分、其餘 0 分（依配分等比例）
         fifth  每答錯 1 個選項倒扣 1/5 題分，最低 0 分
   沒有結構的學校、科目（例如第一次段考沒有考卷的物理、歷史、公民）照原本方式出題。
   結構依 docs/QA/QA_115-1_M1_Exam_Coverage.md（長榮 115-1 第一次段考）。

   2026-12-02：key 也可以加考次，"<學校>|<學期>|<考次>"（考次是 ExamPeriodConfig 的 current，例如 m3）。
   目前考次有該科的結構就用它，否則用 "<學校>|<學期>"。這樣目前進行中的第二次月考不受影響，
   管理者把 current 改成 m3 之後，各科改用依第二次段考考卷（化學、地科 2026-12-02 拍攝，見 docs/QA/QA_115-1_M2_Exam_Style.md；
   國文、英文、生物、物理、歷史、公民 2026-12-09，見 docs/QA/QA_115-1_M2_Coverage.md）調整過的結構與出題方式；數學沒有第二次段考考卷，沿用原結構。

   subject 層可以有 style（出題方式，runtime/MonthExamRuntime.js 的 buildBlueprintPaper 說明）：
     ordered       整份卷依章節（主題）順序排列，題組連續
     topicBalance  各主題輪流抽題，每個主題都出到
     mix           軟性配比 { figure 附圖題, group 題組題, calc 計算題 }：佔該部分題數的比例
     countHint     多選題題幹加註「應選 N 項」 */
window.AHS = window.AHS || {};
AHS.MonthExamBlueprint = {
  blueprints: {
    "cjsh|g2s1": {
      "國文": {
        source: "長榮 115-1 第一次段考：單選 21 題（每題 2 分）、多選 8 題（每題 4 分，答錯 k 個選項得 (n−2k)/n）。混合題的非選擇題不出題。",
        sections: [
          { title: "一、單一選擇題（每題 2 分）", kind: "single", count: 21, points: 2 },
          { title: "二、多重選擇題（每題 4 分，答錯 k 個選項得 (n−2k)/n 題分）", kind: "multi", count: 8, points: 4, scoring: "n2k" }
        ]
      },
      "英文": {
        source: "長榮 115-1 第一次段考：綜合測驗 30 題（每題 1 分）、文意選填／篇章結構／閱讀測驗 20 題（每題 2 分）。非選擇題不出題。",
        sections: [
          { title: "一、綜合測驗（每題 1 分）", kind: "single", count: 30, points: 1 },
          { title: "二、文意選填、篇章結構與閱讀測驗（每題 2 分）", kind: "single", count: 20, points: 2 }
        ]
      },
      "數學": {
        source: "長榮 115-1 第一次段考數學 A：單選 4 題（每題 4 分）、多選 3 題（每題 8 分，8-5-2-0 計分）、選填 10 格（每格 6 分，全對才給分）。",
        sections: [
          { title: "一、單選題（每題 4 分）", kind: "single", count: 4, points: 4 },
          { title: "二、多選題（每題 8 分，依 8-5-2-0 計分）", kind: "multi", count: 3, points: 8, scoring: "8520" },
          { title: "三、選填題（每題 6 分，全對才給分）", kind: "fill", count: 10, points: 6 }
        ]
      },
      "化學": {
        source: "長榮 115-1 第一次段考：單選 24 題（每題 3 分）、多選 7 題（每題 4 分）。",
        sections: [
          { title: "第一部份：單選題（每題 3 分）", kind: "single", count: 24, points: 3 },
          { title: "第二部份：多選題（每題 4 分，答錯 k 個選項得 (n−2k)/n 題分）", kind: "multi", count: 7, points: 4, scoring: "n2k" }
        ]
      },
      "生物": {
        source: "長榮 115-1 第一次段考：單選題每題 3 分；多選題每題 2.4 分，答錯倒扣 1/5 題分（考卷第 3 頁未拍攝，多選題數依配分推估）。",
        sections: [
          { title: "一、單選題（每題 3 分）", kind: "single", count: 23, points: 3 },
          { title: "二、多選題（每題 2.4 分，每答錯 1 個選項倒扣 1/5 題分）", kind: "multi", count: 13, points: 2.4, scoring: "fifth" }
        ]
      },
      "地球科學": {
        source: "長榮 115-1 第一次段考：單選 40 題（每題 2.5 分）。",
        sections: [
          { title: "一、單選題（每題 2.5 分）", kind: "single", count: 40, points: 2.5 }
        ]
      }
    },
    /* 下一次月考（m3）：依長榮 115-1 第二次段考（2026-12-02 考卷）的出題方式。 */
    "cjsh|g2s1|m3": {
      "化學": {
        source: "長榮 115-1 第二次段考：單選 24 題（每題 3 分）、多選 7 題（每題 4 分，題幹註明「應選 N 項」）。約三分之二是計算題，約三分之一附圖或圖表（壓力計、氣體定律圖、連通容器、等溫線）；題目依章節順序排列。",
        style: { ordered: true, mix: { calc: 0.6, figure: 0.3 }, countHint: true },
        sections: [
          { title: "第一部份：單選題（每題 3 分）", kind: "single", count: 24, points: 3 },
          { title: "第二部份：多選題（每題 4 分，答錯 k 個選項得 (n−2k)/n 題分）", kind: "multi", count: 7, points: 4, scoring: "n2k" }
        ]
      },
      "地球科學": {
        source: "長榮 115-1 第二次段考：單選 50 題（每題 2 分）。約一半的題目要判讀圖表（天球示意圖、恆星軌跡、星跡照片、黑體輻射曲線），超過一半是「承上題」的題組；範圍的各個主題都出到，並依主題順序排列。",
        style: { ordered: true, topicBalance: true, mix: { figure: 0.45, group: 0.5 } },
        sections: [
          { title: "單選題（每題 2 分）", kind: "single", count: 50, points: 2 }
        ]
      },
      "國文": {
        source: "長榮 115-1 第二次段考（翰林第三冊 L5–L8＋課外閱讀）：單選 20 題（每題 2 分）、多選 7 題（每題 4 分，5 個選項，答錯 k 個選項得 (n−2k)/n）；約四分之一是題組閱讀（甲乙兩文對讀）。混合題的非選擇題不出題。依課次順序排列。",
        style: { ordered: true, mix: { group: 0.25 } },
        sections: [
          { title: "一、單一選擇題（每題 2 分）", kind: "single", count: 20, points: 2 },
          { title: "二、多重選擇題（每題 4 分，答錯 k 個選項得 (n−2k)/n 題分）", kind: "multi", count: 7, points: 4, scoring: "n2k" }
        ]
      },
      "英文": {
        source: "長榮 115-1 第二次段考（Book3 L4–L6）：綜合測驗 30 題（3 篇各 10 題克漏字，每題 1 分）、文意選填 10＋篇章結構 4＋閱讀測驗 6 共 20 題（每題 2 分）。幾乎全是題組；非選擇題不出題。",
        style: { ordered: true, mix: { group: 0.8 } },
        sections: [
          { title: "一、綜合測驗（每題 1 分）", kind: "single", count: 30, points: 1 },
          { title: "二、文意選填、篇章結構與閱讀測驗（每題 2 分）", kind: "single", count: 20, points: 2 }
        ]
      },
      "生物": {
        source: "長榮 115-1 第二次段考（選修 II ch3～ch4-1）：單選 32 題（每題 2 分，含 1 組題組）、多選 11 題（每題 2.4 分，答錯倒扣 1/5 題分）。約三分之一附圖或表格（根的構造、保衛細胞、種子剖面、壓力流模型）；依章節順序排列。",
        style: { ordered: true, mix: { figure: 0.3 } },
        sections: [
          { title: "一、單選題（每題 2 分）", kind: "single", count: 32, points: 2 },
          { title: "二、多選題（每題 2.4 分，每答錯 1 個選項倒扣 1/5 題分）", kind: "multi", count: 11, points: 2.4, scoring: "fifth" }
        ]
      },
      "物理": {
        source: "長榮 115-1 第二次段考（物(I) Ch3–4）：單選 12 題（每題 5 分）、多選 8 題（每題 5 分，題幹註明「應選 N 項」，學測方式計分）。幾乎全是計算題，約一半附圖（拋體軌跡、滑輪、連接體）；依章節順序排列。",
        style: { ordered: true, mix: { calc: 0.6, figure: 0.4 }, countHint: true },
        sections: [
          { title: "一、單選題（每題 5 分）", kind: "single", count: 12, points: 5 },
          { title: "二、多選題（每題 5 分，學測方式計分）", kind: "multi", count: 8, points: 5, scoring: "n2k" }
        ]
      },
      "歷史": {
        source: "長榮 115-1 第二次段考（第三冊 L3–L4）：單選 50 題（每題配分依題數推估為 2 分；只拍到第 1–7、45–50 題）。多是圖片、地圖、錢幣、史料的判讀與題組（資料一、二）；依章節順序排列。",
        style: { ordered: true, mix: { figure: 0.3, group: 0.15 } },
        sections: [
          { title: "壹、單一選擇題（每題 2 分）", kind: "single", count: 50, points: 2 }
        ]
      },
      "公民與社會": {
        source: "長榮 115-1 第二次段考（第三冊 Ch3–4）：單選 43 題（每題 2 分）、題組 3 組共 7 題（每題 2 分）。情境新聞題為主，附供需表與供需圖；依章節順序排列。",
        style: { ordered: true, mix: { figure: 0.1 } },
        sections: [
          { title: "一、單選題（每題 2 分）", kind: "single", count: 43, points: 2 },
          { title: "二、題組題（每題 2 分）", kind: "single", count: 7, points: 2 }
        ]
      }
    }
  }
};
