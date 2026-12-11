/* js/data/AppConfig.js — Sprint 7.0 · EO-S7.0-003 Production Cleanup.

   This file REPLACES js/data/MockData.js. It contains ONLY legitimate
   static UI configuration and copy — navigation labels, page titles,
   filter vocabularies, Qiaoqiao's spoken lines, button text. Per
   Repository Structure v2.1 §js/data ("未來所有 Static Data / Metadata /
   Config 皆放此資料夾") this is its designated home.

   What was deliberately NOT carried over from MockData.js (removed for
   good, per the Production Cleanup order):
     - 預設教材 items / recentFiles        (Material Runtime is the source)
     - 預設題庫 quiz.items                 (Exam list starts EMPTY)
     - 假統計 quiz.stats / accuracyByStudy / history / dashboard /
       studyPlan / achievements / myLearning
     - 預設錯題 wrongBook.items            (WrongBookSession is the source)
     - 假通知 notifications、假使用者 陳同學/email、lastReading seed、
       假對話 aiTutorPage.messages / history / resources、
       假科目數量 subjectCounts (now computed live from MaterialRuntime)
   Every module that consumed those now renders its 正式 Empty State or
   derives real values from the Runtimes. */
window.AHS = window.AHS || {};
AHS.AppConfig = {
  teacher: { name: "AI 巧巧老師" },
  student: { name: "同學", grade: "高中生" },

  hero: {
    greeting: "早安，同學！",
    headline: "今天也是充實學習的一天！",
    recommendation: "持續學習，你會看到更好的自己！",
    tipTitle: "巧巧老師的小提醒",
    tip: "學習就像累積小小的進步，每天一點點，未來會很不一樣！",
    startLabel: "開始今日學習",
    continueLabel: "繼續昨天進度",
    startFeedback: "從上傳教材開始今天的學習吧！",
    continueFeedback: "回到教材中心繼續你的閱讀進度。"
  },

  materials: {
    title: "教材中心",
    subtitle: "探索、學習與下載各科教材資源",
    categories: ["全部分類", "課本", "講義", "考卷", "筆記", "補充資料", "影片", "其他"],
    grades: ["高一", "高二", "高三"],
    sorts: ["最新上傳", "最多觀看", "閱讀進度"],
    formats: ["全部格式", "PDF", "PPT", "PPTX", "DOC", "DOCX", "XLS", "XLSX", "TXT", "MP4", "MP3", "JPG", "JPEG", "PNG", "GIF", "WEBP", "其他"],
    /* subjectCounts is a template of the ten fixed subjects; the REAL
       per-subject counts are computed from AHS.MaterialRuntime at page
       init (MaterialCenter) — never faked here. */
    subjectCounts: [
      { subject: "chinese", count: 0 }, { subject: "english", count: 0 },
      { subject: "math", count: 0 }, { subject: "physics", count: 0 },
      { subject: "chemistry", count: 0 }, { subject: "biology", count: 0 },
      { subject: "history", count: 0 }, { subject: "geography", count: 0 },
      { subject: "civics", count: 0 }, { subject: "earthscience", count: 0 }
    ]
  },

  quiz: {
    title: "測驗中心",
    titleEn: "Quiz Center",
    subtitle: "上傳教材後，AI 會為你建立專屬練習！",
    subjects: ["all", "math", "english", "physics", "chemistry", "biology"],
    grades: ["高一", "高二", "高三"],
    chapters: ["全部章節"],
    difficulties: ["全部難度", "易", "中等", "難"],
    types: ["全部題型", "選擇題", "填充題", "問答題"],
    sorts: ["最新排序", "正確率", "完成度"],
    items: [],          /* 預設題庫已移除 — 正式 Empty State */
    stats: [],
    accuracyByStudy: [],
    history: []
  },

  wrongBook: {
    title: "知識弱點",
    subtitle: "整理錯題，釐清觀念，強化弱點！",
    bannerTip: "每一次錯誤，都是進步的線索！再試一次，你一定可以更好！",
    subjectOptions: ["全部科目", "國文", "英文", "數學", "物理", "化學", "生物", "歷史", "地理", "公民與社會", "地球科學"],
    knowledgeOptions: ["全部知識點"],
    difficultyOptions: ["全部難易度", "簡單", "中等", "困難"],
    statusOptions: ["全部狀態", "待複習", "複習中", "已精熟", "已封存"],
    /* 2026-11-01 使用者需求：錯題列表一頁 20 筆。 */
    perPage: 20
  },

  /* 2026-09-30：「AI Tutor」改為「學習助教」——不使用任何 AI API，只根據
     目前學期的教材回答（js/runtime/StudyAssistant.js）。示範用的對話紀錄
     與檔案清單已移除。suggestions 只在從知識弱點的某一題進來時顯示
     （js/utils/TutorEngine.js 針對那一題的兩個意圖）。 */
  aiTutorPage: {
    title: "巧巧老師・學習助教",
    tagline: "查觀念、出題考你，答案全部來自你這學期的教材；找不到就老實說。",
    badge: "只根據教材回答，不使用 AI",
    messages: [],
    suggestions: [
      { icon: "summary", label: "解題步驟詳解", desc: "這一題的詳解" },
      { icon: "chat", label: "概念解釋", desc: "這一題的知識點" }
    ]
  },

  /* Sprint AI-118 AI-118-01/AI-118-09 · Learning Experience (LX) Refactor:
     Navigation reordered to match the real Learning Loop —
     首頁→教材中心→學習總結→測驗中心→知識弱點→首頁 — with AI Tutor/設定/登出
     after it (設定/登出 are rendered as separate Sidebar buttons in
     AppShell.js's sidebar(), not part of this items array — this list
     only covers the Loop + AI Tutor).
     "複習中心"/"我的學習" removed from Navigation per AI-118-02/AI-118-03:
     - review.html itself, its Runtime, and its Review Session flow are
       all still fully intact and reachable by direct URL — only the Nav
       entry is gone, and every entry point into "review" now goes
       through 知識弱點 instead (AI-118-03's "所有入口整併：知識弱點").
     - learning.html (我的學習) is also still intact and reachable by
       direct URL; its real, non-duplicate content (科目進度／教材完成度)
       was folded into Home (AI-118-02/AI-118-10) instead of deleting the
       page outright — a conservative choice flagged in the Sprint AI-118
       report, since the spec's own explicit "Page 保留" carve-out is
       stated only for 複習中心 (AI-118-03), not learning.html. */
  nav: {
    active: "home",
    /* Sprint AI-138：AI Tutor 尚未串接真實 API（僅本地規則引擎/罐頭回覆），
       PO 決定暫時隱藏此入口，故從 Sidebar 移除 "tutor" 項目——tutor.html
       本身與 js/pages/AppTutor.js／js/components/AiTutor.js 皆保留、仍可
       直接以網址造訪，之後真的串接 API 時只要把這一行加回來即可，不是
       刪除功能。ROUTES.tutor（AppShell.js）也保持不變，因為它只在真的有
       對應 nav item 時才會被用到。 */
    items: [
      { id: "home", label: "首頁", icon: "home" },
      { id: "materials", label: "教材中心", icon: "book" },
      { id: "summary", label: "學習總結", icon: "summary" },
      { id: "quiz", label: "測驗中心", icon: "quiz" },
      /* 2026-10-05：模擬月考專區（js/components/MonthExam.js） */
      { id: "monthexam", label: "模擬月考", icon: "monthexam" },
      /* 2026-10-27：月考資料（js/components/ExamArchive.js）——歷次段考題目與解析 */
      { id: "examarchive", label: "月考資料", icon: "examarchive" },
      /* 2026-12-09：常春藤克漏字（js/components/IvyCloze.js）——依日期的單字與克漏字練習 */
      { id: "ivycloze", label: "常春藤英文", icon: "ivycloze" },
      { id: "wrongbook", label: "知識弱點", icon: "wrong" },
      /* 2026-09-30：Sprint AI-138 因「尚未串接真實 AI」而隱藏此入口；改為
         只根據教材回答的「學習助教」後恢復（PO 同意）。 */
      { id: "tutor", label: "學習助教", icon: "tutor" }
    ],
    /* 2026-09-29 教材上傳：只有 ADMIN 角色會在 Sidebar 看到（AppShell.js
       sidebar() 依 AHS.WorkspaceData.students[].role 判斷），不佔底部導覽。 */
    adminItems: [
      { id: "upload", label: "教材上傳", icon: "upload" }
    ],
    /* Bottom Navigation stays capped at 5 slots (this repo's own existing
       mobile-nav convention, unchanged by this Sprint) — AI Tutor is
       reachable from the Sidebar/every page's own real entry points
       (TutorContextTip) even though it doesn't get one of the 5 bottom
       slots; a judgment call, flagged rather than silently decided. */
    bottomItems: [
      { id: "home", label: "首頁", icon: "home" },
      { id: "materials", label: "教材", icon: "book" },
      { id: "summary", label: "總結", icon: "summary" },
      { id: "quiz", label: "測驗", icon: "quiz" },
      { id: "monthexam", label: "模擬月考", icon: "monthexam" },
      { id: "examarchive", label: "月考資料", icon: "examarchive" },
      /* 2026-12-10：手機／平板（≤1024px）側欄隱藏，常春藤英文只有側欄入口會找不到，底部導覽加為一格（模擬月考、月考資料同樣補上；共 8 格，底部導覽改為可左右滑動） */
      { id: "ivycloze", label: "常春藤英文", icon: "ivycloze" },
      { id: "wrongbook", label: "知識弱點", icon: "wrong" }
    ]
  },

  notifications: [],    /* 假通知已移除 — AppShell 既有通知 Empty State */
  user: { name: "同學", avatar: "", email: "" },

  /* Sprint AI-101C · Frontend AI Integration — configurable AI Gateway
     endpoint (Scope item 3). endpoint is intentionally EMPTY by default:
     this project's standing rule is "never guess or fabricate a URL",
     so no placeholder/workers.dev guess is written here. A deployer
     sets this to their real, deployed AI-HighSchool-AI-Gateway
     instance's base URL (see that repository's README) once one
     exists; until then AHS.AIEngine.AIGateway.isConfigured() stays
     false and every AI Gateway call path in this app is inert —
     existing pages behave exactly as before this Sprint. `model` is
     advisory only (the Gateway pins its own server-side default
     regardless, per AIGatewayOpenAIIntegrationSpecification.md §3). */
  aiGateway: {
    endpoint: "",
    provider: "cloudflare-ai-gateway",
    model: "",
    timeoutMs: 30000
  }
};
