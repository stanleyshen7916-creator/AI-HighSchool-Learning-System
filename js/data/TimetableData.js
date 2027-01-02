/* js/data/TimetableData.js — 班級課表（115 學年度上學期，2026-08-31 生效）。
   首頁「今日學習」依星期顯示。只記科目與節次時間；網站是公開的，不放教師姓名與班級。
   換學期時改這個檔案即可。days 的鍵是 Date.getDay()（1＝星期一），每天依第 1～8 節排列。 */
window.AHS = window.AHS || {};
AHS.TimetableData = (function () {
  "use strict";
  function c(name, subject) { return { name: name, subject: subject || null }; }
  var CHINESE = c("國語文", "chinese"), ENGLISH = c("英語文", "english"), MATH = c("數學A", "math"),
    CIVICS = c("公民與社會", "civics"), HISTORY = c("歷史", "history"), CHEM_LAB = c("化學－探究A", "chemistry"),
    CHEM = c("選修化學－物質與能量", "chemistry"), PHYSICS = c("選修物理－力學一", "physics"),
    BIO = c("選修生物－細胞與遺傳", "biology"), EARTH = c("選修地球科學－地質與環境", "earthscience"),
    FLEX = c("彈性學習時間"), GROUP = c("團體活動時間"), PE = c("體育"), IT = c("資訊科技"), SDGS = c("SDGs 議題探究與實作");
  return {
    schoolId: "cjsh",
    semesterId: "g2s1",
    startDate: "2026-12-29", /* 每日任務與未完成紀錄從這天起算 */
    taskQuestions: 10, /* 一科當天作答滿這麼多題（不重複）就算完成；單節練習一組是 10 題 */
    autoFrom: "2026-12-30", /* 這天起每題作答才有紀錄；更早的日期沿用當時的手動勾選 */
    holidays: ["2027-01-01"], /* 放假日不產生任務 */
    /* 2027-01-02 第三次月考衝刺：from～to 的上課日分配各科題數（目標分數見 SectionData.goal），
       六、日只補沒完成的；mocks 是每天要做的模擬月考。月考科目順序確定後改 mocks 即可。 */
    examPlan: {
      from: "2027-01-04", to: "2027-01-13", examDate: "2027-01-18",
      mocks: {
        "2027-01-14": ["chinese", "english"],
        "2027-01-15": ["math", "physics"],
        "2027-01-16": ["chemistry", "biology", "history"],
        "2027-01-17": ["civics", "earthscience"]
      }
    },
    periods: [
      ["08:10", "09:00"], ["09:10", "10:00"], ["10:10", "11:00"], ["11:10", "12:00"],
      ["13:20", "14:05"], ["14:15", "15:00"], ["15:20", "16:05"], ["16:15", "17:00"]
    ],
    days: {
      1: [CHINESE, CHINESE, FLEX, ENGLISH, BIO, PE, MATH, c("物理（輔）", "physics")],
      2: [ENGLISH, ENGLISH, MATH, CIVICS, CHINESE, CHINESE, CHEM, c("化學（輔）", "chemistry")],
      3: [MATH, MATH, CHEM_LAB, CHEM_LAB, PE, CIVICS, ENGLISH, c("英文（輔）", "english")],
      4: [PHYSICS, PHYSICS, FLEX, FLEX, IT, IT, CHEM, c("數學（輔）", "math")],
      5: [SDGS, SDGS, GROUP, GROUP, HISTORY, HISTORY, EARTH, c("國文（輔）", "chinese")]
    }
  };
})();
