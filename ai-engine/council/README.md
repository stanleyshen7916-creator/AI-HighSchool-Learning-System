# 教材上傳引擎（ai-engine/council）

原 [AI-Study-Council](https://github.com/stanleyshen7916-creator/AI-Study-Council) 的上傳與審議引擎，2026-09-29 併入學習平台。原 repo 保留不動。

在管理者自己的電腦以 Docker 執行（需要 GPU 跑 Ollama、CPU 跑 MinerU OCR），學習平台的 `upload.html`（僅 Admin 可見）透過它完成整條上架流程：

1. **上傳原始檔**：PDF、掃描／拍照的課本頁、MinerU 的 .md/.txt。OCR 用 MinerU，沒啟動時退回 Tesseract。原始檔會保留下來。
2. **本機初稿**（2026-11-26 AHS-A3）：引擎用兩個不同的本機模型（A＝`qwen3:30b-a3b-instruct-2507-q4_K_M`〔2026-12-05 起，原 `qwen3:8b`〕、B＝`gpt-oss:20b`，環境變數 `LOCAL_WRITER_MODEL_A`／`_B` 可改）依同一份 Prompt 各寫一份初稿（`services/localWriter.js`，`POST /api/local-ai/jobs`）。不使用 ChatGPT／Gemini，Claude 也不寫初稿。
3. **本機交叉審議**：本地 Qwen2.5 逐條對照教材本文裁決兩份初稿，產出 `Final.md`；無法判定的練習題與陳述列為「待 Claude 判定」。
   - **Claude 最後檢核**（`services/draftReview.js`）：程式先逐句對照教材本文（不耗 token）並標記，Claude 網頁版只逐句判定、指出錯誤，不重寫全文；需修正時由本機模型只改被指出的句子，最多 2 輪，仍不通過就標記需人工處理。
   - 原文辨識協助包（OCR 看不清楚的照片）改由本機視覺模型轉錄（模型設定見「圖卡」一節）。
4. **建立教材包草稿**：`platform/PackageBuilder.js` 把 Final.md 轉成新的 `docs/TeachingMaterials/materials/tm_N/`。草稿的 `manifest.status` 為 `draft`，學生看不到。原始檔放進 `source/`。
5. **預覽 → 發布**：發布時走 repo 既有的 `RepositoryManager.prepare()` + `ImportManager.importAll()`。
   - 平台上已有同校、同年級、同科目、同一章的教材時，會先跳確認框，避免選錯學校或重複上傳。
   - 發布成功後自動送上 GitHub（2026-10-05），GitHub Pages 部署後學生就看得到。
   - main 受 GitHub ruleset「保護 Main」保護：只能經 PR，且自動測試「Verify + Test + Playwright」須通過。因此推送程式的流程為：commit → 推到 `publish/<tm_N>-…` 分支 → 開 PR → 等自動測試 → squash 合併。全程約 5 分鐘，上傳頁會顯示目前步驟。
   - 自動測試沒過就不合併，PR 會留著，上傳頁會顯示原因與 PR 連結。
   - 引擎在 Docker 裡沒有 git 與 GitHub 憑證，所以只在 `<資料目錄>/git_queue` 排入推送請求（`platform/GitPublishQueue.js`）。由主機上的 `tools/git-publisher.ps1` 用主機已登入的 git 與 gh 執行，它由啟動器一併開啟，是一個最小化視窗。
   - 推送程式只提交該教材的檔案，不會帶到工作目錄裡其他未提交的變更。repo 不在 main 分支時不推送。
   - 推送失敗時，上傳頁會顯示原因，並保留手動指令。

## 為既有教材加題（2026-10-01）

上傳頁的「為既有教材加題」分頁，用來為已上架的教材補出新的練習題（`platform/SupplementBuilder.js`）。2026-11-26 AHS-A3 起出題與作答核對改由本機模型執行，Claude 只做最後檢核，不使用 ChatGPT／Gemini：

1. **選教材與題數**：引擎依該教材的 `summary.json`（核心概念、定義、重點、易錯）與既有題目，產生出題 Prompt，由本機模型 A 出題。
2. **擷取題目**：出題結果可先檢視、修改。引擎擷取每題的題幹、選項、答案、詳解、知識點、難度，再產生只有題目、沒有答案的作答 Prompt。
3. **獨立作答**：本機模型 B 自動作答；另把作答 Prompt 貼到**新的** Claude 對話（最後檢核），再把作答結果貼回。
4. **核對**：
   - 作答答案和出題答案不一致、作答者認為題目有問題、缺詳解、選項不足或重複、與既有題目相似 → **需人工確認**，預設不勾選。
   - 與既有題目或本批其他題重複 → **不能加入**。
5. **建立補充題庫草稿**：新增一份 `tm_N`，內容如下。之後的預覽、發布、刪除與上面相同。
   - `metadata.source = "補充題庫"`
   - `related.json` 指向原教材
   - `source/` 保留出題結果、作答結果與 `check-report.json`
6. **併入原教材題庫**：產生平台資料時（`GenerateTeachingMaterialData.js` 的 `mergeSupplements()`），補充題目會併入原教材的題庫。補充題庫本身不會成為一份教材，原教材的檔案完全不修改。

## 已上架資料的保護

- 引擎只會新增 `tm_<目前最大編號+1>`，資料夾若已存在就停止，不會覆寫。
- 發布與刪除只接受引擎自己建立、登記在 `<資料目錄>/platform-drafts.json` 的草稿。既有教材（tm_1…）一律拒絕操作。
- 已發布的教材包不能再透過引擎刪除。
- 如果還有其他教材包在等待匯入，發布會先停下來，避免順便把它們一起上架。
- `summary.json` 與 `questionbank.json` 只擷取 Final.md 裡實際寫出的內容，不自動補寫：
  - 題目必須同時有題號、(A)(B)… 選項和答案才會收錄，缺任何一項會列在警告裡。
  - 題目一律標示為 `AI_GENERATED`。
- 測試（`tests/platform.test.js`）在學習平台的暫存副本上執行，並比對既有教材包每個檔案的雜湊，確認前後完全一致。

## 啟動

雙擊 `啟動教材上傳引擎.bat`，完成後會自動開啟 http://localhost:3000/upload.html，請以 Admin 登入。
啟動器也會開啟一個最小化的「教材發布推送 - 請勿關閉」視窗，即上面的自動推送程式。這個視窗沒開時，推送請求會留在佇列裡，下次啟動時補推。

三個容器（引擎、Ollama、MinerU）設定為 `restart: unless-stopped`（2026-10-06），只要 Docker 啟動就會自動跟著啟動，手動 stop 的除外。不會加入 Windows 開機自動執行。推送視窗是主機上的程式，不在 Docker 裡：重開機後要發布教材時，仍需執行一次啟動器來開啟它。

- 啟動器會先停止（stop，不刪除資料）舊的 AI-Study-Council Runtime，避免 port 3000 衝突。
- 執行期資料放在 `COUNCIL_DATA_DIR`，裡面包含 Final.md、上傳原始檔、MinerU 佇列、Ollama 模型與 MinerU 模型快取。
  - 未設定時，如果 `..\..\..\AI-Study-Council` 存在，會直接沿用舊資料夾（模型不必重新下載，既有的 Final.md 可以在上傳頁「使用既有的 Final.md」選到）。
  - 否則使用 `ai-engine/council/data/`（已列入 .gitignore）。
- 手動啟動：`docker compose -f ai-engine/council/docker-compose.yml up -d --build`。
- 引擎沒有登入機制，只綁在 `127.0.0.1`。來自其他網站的瀏覽器請求一律回 403。允許的來源是 localhost 和 GitHub Pages 正式站，可用 `COUNCIL_ALLOWED_ORIGINS` 追加。

## 開發與測試

```bash
npm ci --prefix ai-engine/council
npm run test:engine          # Jest：原 Council 的 109 項 + 平台整合 20 項（Ollama 以 mock 取代）
```

`server.js` 可以不經 Docker 直接執行：

```bash
COUNCIL_DATA_DIR=... PLATFORM_ROOT=... node server.js
```

`PLATFORM_ROOT` 預設是 repo 根目錄。

## 知識弱點「重點整理」自動產生（2026-11-06）

> **2026-11-12 起停用（不再花 AI 用量）**：知識弱點頁改成直接把錯題本身的詳解整理成「詳解」卡（作答分析、逐點說明、課本出處），頁面上的「產生重點整理」按鈕已移除，`啟動教材上傳引擎.bat` 也不再自動啟動這支程式。已經產生的重點整理照常顯示。下面的工具仍在，只有手動執行 `啟動錯題重點整理.bat`（或開機捷徑還在）時才會執行並使用 AI。

新錯題的重點整理與類題（`js/data/WrongBookNotesData.js`）由本機 AI 撰寫，自動開 PR 上線：

- **撰寫**：預設本機 Ollama 模型（`scripts/maintenance/WrongBookNotesLocalWriter.js`，模型 `LOCAL_WRITER_MODEL_A`）；本機模型不能上網，延伸閱讀留空、`basis` 一律標【推論】，由 Claude Code（預設 Sonnet，`AHS_NOTES_CLAUDE_MODEL` 可改）複核與備援。`AHS_NOTES_WRITER=claude` 可改由 Claude 全部撰寫。Gemini／agy／codex 寫手已於 2026-12-03（AHS-QB0）移除。
- **省 token**：AI 只把新筆記寫進 `ai-engine/council/data/wrongbook_notes/new-notes.json`（格式範例：`tools/wrongbook-notes-example.json`），不讀整個 `WrongBookNotesData.js`；由 `scripts/maintenance/WrongBookNotesMerge.js` 併入（一題一行）。
- **教學設計**：每個錯誤選項標示錯誤類型（觀念／計算／審題／記憶）；3 題類題的作答前提示逐題遞減（骨架 → 第一步 → 無）。
- **把關**：撰寫 AI 沒標【確認】的題目（重算答案與標準答案不一致或沒把握）交給 Claude Code 獨立重寫。
- **備援**：撰寫 AI 沒安裝、額度用完、逾時或格式檢查失敗時，整批改由 Claude Code 撰寫。

- **安裝一次**：雙擊 `安裝錯題重點整理開機自動執行.bat`。它會檢查 `claude`、`git`、`gh`、`node`，請你貼上 Supabase secret（service_role）金鑰（存到 `%USERPROFILE%\.ahs\supabase-service-role.key`，只在這台電腦），並在「啟動」資料夾建立捷徑。
- **開機時**：登入約 1 分鐘後自動跑一次（`tools/wrongbook-notes.ps1`），之後在背景等待。
- 一次執行會把所有待整理的錯題寫完（每批 15 題、錯最多的優先，一次上限 300 題），最後合成一個 PR 上線；中途某一批失敗時，前面寫好的批次仍會上線，剩下的再按一次即可。Claude 只能改 `js/data/WrongBookNotesData.js`，改到其他檔案或格式檢查失敗就不上線。
- 撰寫規則：`tools/wrongbook-notes-prompt.md`；待整理清單：`scripts/maintenance/WrongBookNotesPending.js`。

## 圖卡（A13，2026-11-17）

`POST /api/materials/:id/figure-cards` 只把該教材的 MinerU 切圖（`mineru_outputs/<id>/images/`）逐張送給本機視覺模型，結果存 `mineru_outputs/<id>/figure_cards.json`；`GET` 讀回。已完成的圖不重做（`{"force":true}` 才重做）；單張失敗只標記該張。

- 視覺模型網址：`OLLAMA_VISION_URL`（本機 GPU，例如 `http://host.docker.internal:11435`），未設定退回 `OLLAMA_URL`；模型 `OLLAMA_VISION_MODEL`，程式預設 `qwen2.5vl:7b`；套用 `docker-compose.host-ollama.yml` 時為 `qwen3.5:9b-q4_K_M`。圖卡、圖片複查、課本頁面轉錄共用這個設定。
- 參數：temperature 0.1、repeat_penalty 1.15、num_predict 800；Prompt 要求看不清寫「無法辨識」、不推測。
