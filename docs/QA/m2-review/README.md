# QA｜115-1 第二次段考：複習資料作業（cloud-A 產出，desktop 合併）

成品顯示在「月考資料」頁，每題：答案與解析、課本頁碼、計算題詳解、測驗中心同型題。

## 分工（避免單一帳號耗用過多）

| 誰 | 做什麼 |
|---|---|
| desktop | 轉錄考卷、本機字詞比對出候選（不耗 token）、合併上架、抽查 |
| cloud-A | 解題、查課本頁、寫詳解、判讀命中等級。一張卡一次做完，下一張另開對話 |

## 輸入（每科）

- 題目：`js/data/ExamArchive<科目>M2.js`（附圖在 `assets/exam-archive/115-1-m2/<科目>/`）
- 同型題候選：`docs/QA/m2-review/candidates/<科目>.md`（每題最像的 3 題；候選只是參考，都不像時看檔尾的考點清單再查題庫）
- 題庫全文：`js/data/materials-content/tm_*.js`，只開候選用到的檔
- 課本頁碼：題庫的 `page` 欄位，或雲端硬碟「仔功課」的課本照片

## 交件（每科一個 JSON）

檔名：`docs/QA/m2-review/<科目代號>.json`（chinese、english、math、biology、history、civics、chemistry、earth；physics 已完成，可當範例）。

```json
{
 "01": {
  "answer": "(A)",
  "basis": "推論",
  "level": "A",
  "page": "課本 p.93（3-3 水平拋射）",
  "similar": ["tm_101_q21"],
  "calc": true,
  "explanation": "1. 步驟一\n2. 步驟二",
  "topic": "水平拋射"
 }
}
```

規則：

- 題號鍵照考卷資料的 `no`（有些是 `"01"`，照抄）。
- `level`：A 同型（換個數字就是段考題）、B 同考點（多一層變化或不同情境）、C 題庫沒有。A、B 必須列 `similar`。
- `page` 必填；查不到寫「教材未涵蓋」，頁面照片看不清楚要註明未核對。不得猜頁碼。
- 需要計算的題目 `calc: true`，`explanation` 逐步寫出算式。
- 化學、地科考卷資料已有答案與解析：只需 `level`、`page`、`similar`，計算題再加 `calc` 與逐步 `explanation`；不填 `answer`。
- 拿不準的題目加 `"confidence": "low"`。圖或字看不清楚就說明，不要猜。
- 公開儲存庫：不寫任何學生作答、分數、姓名；不貼課本整段原文。

推得動就推分支開 PR（不合併）；推送被拒就把 JSON 全文貼在佇列卡的子頁，desktop 代存。

## 驗收（desktop）

`node scripts/maintenance/BuildExamReview.js`（檢查題號、等級、題庫編號、詳解）→ `npm run verify`、`npm test` → 抽查答案與頁碼 → 合併。
