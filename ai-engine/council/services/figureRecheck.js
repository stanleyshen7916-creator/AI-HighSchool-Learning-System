// ai-engine/council/services/figureRecheck.js — 2026-11-21 MinerU 漏圖補查。
//
// 背景：MinerU 對「題目內嵌的小圖」偶爾沒切到（實測 50.pdf：9 張圖找到 7 張，漏的是題幹裡的扇形圖與半圓圖）。
// 做法：每一頁渲染成高解析圖、切成 2×3 小塊，逐塊問本機視覺模型「這塊有幾個圖形」，
// 再與 MinerU content_list 該頁的 image 數量比對；視覺模型看到的比較多 → 標示「這頁可能有圖沒抽到」。
//
// 限制（實測得知）：
//   - 整頁縮圖（約 600px）視覺模型常回空陣列；必須放大並切塊才可用。
//   - 視覺模型回傳的座標不可靠，只用來合併同一張圖的零件（mergeParts），不用座標裁圖。
//   - 這是提示，不是判決：切塊邊界的圖可能被重複計數，最後由管理者看頁面決定。
// 全部在本機視覺模型執行，不使用任何雲端 token。fetchImpl 可注入，測試不需要真的 Ollama。
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { thinkOption } = require('./ollamaThink');

const DEFAULT_MODEL = 'qwen2.5vl:7b';
const DEFAULT_TIMEOUT_MS = 180000;
const OPTIONS = { temperature: 0.1, num_predict: 600 };

const PROMPT = [
  '這是一頁高中教材的局部照片。請找出畫面上所有「圖形」（幾何圖、函數圖、統計圖表、照片、示意圖、實驗裝置）。',
  '不要包含純文字、數學算式、題號、頁碼、標題色塊。',
  '只輸出 JSON 陣列，每個元素 {"bbox_2d":[x1,y1,x2,y2],"label":"圖形的簡短描述"}。沒有圖形就輸出 []。',
].join('\n');

// Qwen3 系列專用：用上面的 PROMPT 時，它會把一張圖拆成零件，沒有圖的小塊也硬列一筆「教材頁面」「數學算式」，
// 所以要求整張圖算一個、用 kind 標明類型，再由 wholeFigures 濾掉不是圖的項目並合併零件。
// qwen2.5vl 不可改用這份：實測會漏圖，或逐行列出文字而超過字數上限（2027-01-02）。
const NOT_FIGURE = new Set(['文字', '算式', '表格', '手寫', '裝飾圖案', '頁碼', 'QRCode', '空白']);

const WHOLE_FIGURE_PROMPT = [
  '請找出這張圖片裡所有的「圖形」：幾何圖、函數圖、統計圖、地圖、照片、示意圖、實驗裝置。',
  '以「整張圖」為單位：同一張圖裡的物體、線條、座標軸、箭頭與標示文字合起來只算一個圖形，框住整張圖，不要把圖中的零件分開列。彼此分開、各自獨立的圖才分別列出。',
  '只輸出 JSON 陣列，每個元素 {"bbox_2d":[x1,y1,x2,y2],"label":"圖形的簡短描述","kind":"類型"}。',
  'kind 只能從這些選一個：幾何圖、函數圖、統計圖、地圖、照片、示意圖、實驗裝置、文字、算式、表格、手寫、裝飾圖案、頁碼、QR Code、空白。',
  '不要逐行列出文字或算式。圖片裡沒有圖形時，只輸出一個元素，kind 填「文字」或「空白」。',
].join('\n');

function visionUrl() {
  return process.env.OLLAMA_VISION_URL || process.env.OLLAMA_URL || 'http://ollama:11434';
}

function visionModel() {
  return process.env.OLLAMA_VISION_MODEL || DEFAULT_MODEL;
}

// cols×rows 切塊（預設 2×3，不重疊）。太小的圖（任一邊 < 64px）不切，整張當一塊。
// 實測（50.pdf）2×2 對第 7 頁的兩個扇形圖會漏看，改 2×3 讓每塊更小、視覺模型較容易注意到小圖。
function tilesFor(width, height, cols = 2, rows = 3) {
  if (!(width >= 64 && height >= 64)) return [{ x: 0, y: 0, w: Math.max(width, 1), h: Math.max(height, 1) }];
  const tiles = [];
  for (let r = 0; r < rows; r += 1) {
    const y0 = Math.floor((height * r) / rows);
    const y1 = Math.floor((height * (r + 1)) / rows);
    for (let c = 0; c < cols; c += 1) {
      const x0 = Math.floor((width * c) / cols);
      const x1 = Math.floor((width * (c + 1)) / cols);
      tiles.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
  }
  return tiles;
}

// 從模型回覆取出 JSON 陣列（容忍 ```json 圍欄與前後說明）；解析失敗回 null（不能當成「0 張圖」）。
function parseFigureReply(text) {
  const raw = String(text || '');
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1] : raw).trim();
  const start = body.indexOf('[');
  const end = body.lastIndexOf(']');
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(body.slice(start, end + 1));
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter((item) => item && typeof item === 'object')
      .map((item) => {
        const figure = { label: String(item.label || '').trim() };
        if (item.kind) figure.kind = String(item.kind).trim();
        const box = item.bbox_2d;
        if (Array.isArray(box) && box.length === 4 && box.every(Number.isFinite) && box[2] > box[0] && box[3] > box[1]) figure.box = box;
        return figure;
      });
  } catch {
    return null;
  }
}

// 模型有時仍把一張圖拆成零件（滑輪、繩子、物體各一筆）。同一張圖的零件框會重疊或緊貼，
// 合併成一筆，描述取最大的框；沒有可用座標的項目照原樣各算一個。
const JOIN_GAP = 8; // qwen3.5 的座標是 0～1000，約 1%
function mergeParts(figures) {
  const area = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  const touches = (a, b) => a[0] <= b[2] + JOIN_GAP && b[0] <= a[2] + JOIN_GAP && a[1] <= b[3] + JOIN_GAP && b[1] <= a[3] + JOIN_GAP;
  const groups = [];
  figures.forEach((figure) => {
    let merged = { boxes: figure.box ? [figure.box] : [], main: figure };
    for (let i = groups.length - 1; i >= 0; i -= 1) {
      const group = groups[i];
      if (group.boxes.some((a) => merged.boxes.some((b) => touches(a, b)))) {
        const main = area(merged.main.box) > area(group.main.box) ? merged.main : group.main;
        merged = { boxes: [...group.boxes, ...merged.boxes], main };
        groups.splice(i, 1);
      }
    }
    groups.push(merged);
  });
  return groups.map((group) => ({ label: group.main.label }));
}

// 模型偶爾漏填 kind、把類型寫在 label，所以沒有 kind 時看 label。
function wholeFigures(figures) {
  return mergeParts(figures.filter((f) => !NOT_FIGURE.has((f.kind || f.label).replace(/\s/g, ''))));
}

async function askTile(pngBuffer, options = {}) {
  const fetchImpl = options.fetchImpl || fetch;
  const model = options.model || visionModel();
  const wholeFigure = /qwen3/i.test(model);
  const response = await fetchImpl(`${options.url || visionUrl()}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      options: OPTIONS,
      ...thinkOption(model),
      messages: [{ role: 'user', content: wholeFigure ? WHOLE_FIGURE_PROMPT : PROMPT, images: [pngBuffer.toString('base64')] }],
    }),
    signal: AbortSignal.timeout(options.timeoutMs || DEFAULT_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const data = await response.json();
  const figures = parseFigureReply(data && data.message && data.message.content);
  if (figures === null) throw new Error('視覺模型回覆不是可解析的 JSON');
  return wholeFigure ? wholeFigures(figures) : figures.map(({ label }) => ({ label }));
}

// 一頁：切塊 → 逐塊詢問 → 合計。任一塊失敗就整頁記錄 error（不猜測成 0 張）。
async function recheckPage(pageBuffer, options = {}) {
  const image = await loadImage(pageBuffer);
  const labels = [];
  for (const tile of tilesFor(image.width, image.height)) {
    const canvas = createCanvas(tile.w, tile.h);
    canvas.getContext('2d').drawImage(image, tile.x, tile.y, tile.w, tile.h, 0, 0, tile.w, tile.h);
    // eslint-disable-next-line no-await-in-loop
    const figures = await askTile(canvas.toBuffer('image/png'), options);
    figures.forEach((f) => labels.push(f.label));
  }
  return { vlmCount: labels.length, labels };
}

// 比對 MinerU 與視覺模型：視覺模型看到的比 MinerU 抽到的多 → suspect。
function compareCounts(mineruCount, vlmCount) {
  return { mineruCount, vlmCount, suspect: vlmCount > mineruCount };
}

// pages：[{ page, mineruCount, buffer }]（buffer 是該頁的高解析圖）。依序處理，單頁失敗只標記該頁。
async function recheckPages(pages, options = {}) {
  const results = [];
  for (let i = 0; i < pages.length; i += 1) {
    const { page, mineruCount, buffer } = pages[i];
    const entry = { page, mineruCount };
    try {
      // eslint-disable-next-line no-await-in-loop
      const found = await recheckPage(buffer, options);
      Object.assign(entry, compareCounts(mineruCount, found.vlmCount), { labels: found.labels });
    } catch (error) {
      entry.error = String((error && error.message) || error);
    }
    results.push(entry);
    if (typeof options.onProgress === 'function') options.onProgress({ current: i + 1, total: pages.length });
  }
  return results;
}

module.exports = {
  tilesFor,
  parseFigureReply,
  mergeParts,
  wholeFigures,
  askTile,
  recheckPage,
  recheckPages,
  compareCounts,
  PROMPT,
  WHOLE_FIGURE_PROMPT,
  OPTIONS,
  DEFAULT_MODEL,
  visionUrl,
  visionModel,
  fetchImpl: undefined,
};
