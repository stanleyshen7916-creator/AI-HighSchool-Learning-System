// 2026-11-21 MinerU 漏圖補查：切塊、回覆解析、比對、單頁／多頁流程（視覺模型以 fetchImpl 注入，不需要真的 Ollama）。
const { createCanvas } = require('@napi-rs/canvas');
const figureRecheck = require('../services/figureRecheck');

function pagePng(width = 400, height = 600) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  return canvas.toBuffer('image/png');
}

function okReply(content) {
  return { ok: true, status: 200, json: async () => ({ message: { content } }) };
}

describe('tilesFor', () => {
  test('預設切成 2 欄×3 列、不重疊且剛好蓋滿', () => {
    const tiles = figureRecheck.tilesFor(401, 601);
    expect(tiles).toHaveLength(6);
    expect(tiles.reduce((sum, t) => sum + t.w * t.h, 0)).toBe(401 * 601);
  });

  test('可指定欄列數', () => {
    expect(figureRecheck.tilesFor(400, 600, 2, 2)).toHaveLength(4);
  });

  test('太小的圖不切，整張當一塊', () => {
    expect(figureRecheck.tilesFor(40, 600)).toEqual([{ x: 0, y: 0, w: 40, h: 600 }]);
  });
});

describe('parseFigureReply', () => {
  test('容忍 ```json 圍欄與前後說明', () => {
    const text = '以下是結果：\n```json\n[{"bbox_2d":[1,2,3,4],"label":"半圓"}]\n```';
    expect(figureRecheck.parseFigureReply(text)).toEqual([{ label: '半圓', box: [1, 2, 3, 4] }]);
  });

  test('座標缺漏、不是數字或面積為 0 時不帶 box', () => {
    const text = '[{"label":"a"},{"bbox_2d":[1,2,3],"label":"b"},{"bbox_2d":["1",2,3,4],"label":"c"},{"bbox_2d":[5,5,5,9],"label":"d"}]';
    expect(figureRecheck.parseFigureReply(text)).toEqual([{ label: 'a' }, { label: 'b' }, { label: 'c' }, { label: 'd' }]);
  });

  test('濾掉文字、算式、空白等不是圖形的項目；kind 漏填時看 label', () => {
    const text = '[{"label":"整頁題目","kind":"文字"},{"label":"頁碼"},{"label":"x","kind":"QR Code"},{"label":"扇形","kind":"幾何圖"},{"label":"半圓"}]';
    const whole = (reply) => figureRecheck.wholeFigures(figureRecheck.parseFigureReply(reply));
    expect(whole(text)).toEqual([{ label: '扇形' }, { label: '半圓' }]);
    expect(whole('[{"label":"空白頁面","kind":"空白"}]')).toEqual([]);
  });

  test('空陣列是合法的「沒有圖形」', () => {
    expect(figureRecheck.parseFigureReply('[]')).toEqual([]);
  });

  test('不是 JSON 陣列時回 null，不能當成 0 張圖', () => {
    expect(figureRecheck.parseFigureReply('我看不到圖')).toBeNull();
    expect(figureRecheck.parseFigureReply('[{broken')).toBeNull();
    expect(figureRecheck.parseFigureReply('')).toBeNull();
  });
});

describe('mergeParts', () => {
  const fig = (label, ...box) => ({ label, box });

  test('同一張圖的零件（重疊、包含或緊貼）合成一個，描述取最大的框', () => {
    // 滑輪圖：猴子—繩子—滑輪—繩子—香蕉，頭尾不相連但逐段相接
    expect(figureRecheck.mergeParts([
      fig('猴子', 35, 408, 397, 967), fig('繩子', 317, 215, 372, 967), fig('滑輪', 340, 80, 640, 300),
      fig('繩子', 645, 215, 700, 590), fig('香蕉', 680, 470, 775, 590),
    ])).toEqual([{ label: '猴子' }]);
    expect(figureRecheck.mergeParts([fig('文字', 104, 47, 144, 107), fig('兩人拉繩', 36, 40, 978, 958)])).toEqual([{ label: '兩人拉繩' }]);
  });

  test('後來的框把兩組接起來時，合成同一組', () => {
    expect(figureRecheck.mergeParts([fig('左', 0, 0, 100, 100), fig('右', 200, 0, 300, 100), fig('連桿', 90, 40, 210, 60)])).toHaveLength(1);
  });

  test('彼此分開的圖、沒有座標的項目各算一個', () => {
    expect(figureRecheck.mergeParts([fig('扇形一', 0, 0, 100, 100), fig('扇形二', 0, 130, 100, 230)])).toHaveLength(2);
    expect(figureRecheck.mergeParts([{ label: 'a' }, { label: 'b' }, fig('c', 0, 0, 9, 9)])).toHaveLength(3);
  });
});

describe('compareCounts', () => {
  test('視覺模型看到的比 MinerU 多才 suspect', () => {
    expect(figureRecheck.compareCounts(1, 2)).toEqual({ mineruCount: 1, vlmCount: 2, suspect: true });
    expect(figureRecheck.compareCounts(2, 2).suspect).toBe(false);
    expect(figureRecheck.compareCounts(3, 1).suspect).toBe(false);
  });
});

describe('recheckPage / recheckPages', () => {
  test('qwen3.5 關閉思考；預設的 qwen2.5vl 不送 think', async () => {
    const fetchImpl = jest.fn(async () => okReply('[]'));
    await figureRecheck.askTile(Buffer.from('x'), { fetchImpl, model: 'qwen3.5:9b-q4_K_M' });
    await figureRecheck.askTile(Buffer.from('x'), { fetchImpl });
    const bodies = fetchImpl.mock.calls.map((c) => JSON.parse(c[1].body));
    expect(bodies[0].think).toBe(false);
    expect(bodies[1]).not.toHaveProperty('think');
  });

  test('Qwen3 系列：提示要求整張圖算一個，濾掉非圖形並合併零件；其他模型維持原提示與原計數', async () => {
    const reply = '[{"bbox_2d":[10,10,200,200],"label":"斜面"},{"bbox_2d":[190,20,240,60],"label":"滑輪"},{"bbox_2d":[500,10,700,200],"label":"扇形"},{"label":"題目","kind":"文字"}]';
    const fetchImpl = jest.fn(async () => okReply(reply));
    const sent = (i) => JSON.parse(fetchImpl.mock.calls[i][1].body).messages[0].content;
    expect(await figureRecheck.askTile(Buffer.from('x'), { fetchImpl, model: 'qwen3.5:9b-q4_K_M' })).toEqual([{ label: '斜面' }, { label: '扇形' }]);
    expect(sent(0)).toBe(figureRecheck.WHOLE_FIGURE_PROMPT);
    expect(await figureRecheck.askTile(Buffer.from('x'), { fetchImpl, model: 'qwen2.5vl:7b' }))
      .toEqual([{ label: '斜面' }, { label: '滑輪' }, { label: '扇形' }, { label: '題目' }]);
    expect(sent(1)).toBe(figureRecheck.PROMPT);
  });

  test('逐塊詢問 6 次並合計數量與描述', async () => {
    const replies = ['[]', '[{"bbox_2d":[0,0,1,1],"label":"扇形"}]', '[]', '[{"label":"半圓"}]', '[]', '[]'];
    const fetchImpl = jest.fn(async () => okReply(replies.shift()));
    const result = await figureRecheck.recheckPage(pagePng(), { fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(6);
    expect(result).toEqual({ vlmCount: 2, labels: ['扇形', '半圓'] });
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.messages[0].images).toHaveLength(1);
    expect(body.stream).toBe(false);
  });

  test('recheckPages：MinerU 少抽 → suspect；單頁失敗只標記該頁並繼續', async () => {
    let call = 0;
    const fetchImpl = jest.fn(async () => {
      call += 1;
      // 第 1 頁（前 6 次）每塊都回 1 個圖；第 2 頁第一次呼叫就失敗
      if (call <= 6) return okReply('[{"label":"圖"}]');
      return { ok: false, status: 500, json: async () => ({}) };
    });
    const progress = [];
    const results = await figureRecheck.recheckPages(
      [{ page: 1, mineruCount: 1, buffer: pagePng() }, { page: 2, mineruCount: 0, buffer: pagePng() }],
      { fetchImpl, onProgress: (p) => progress.push(p) },
    );
    expect(results[0]).toMatchObject({ page: 1, mineruCount: 1, vlmCount: 6, suspect: true });
    expect(results[1].page).toBe(2);
    expect(results[1].error).toContain('Ollama HTTP 500');
    expect(progress).toEqual([{ current: 1, total: 2 }, { current: 2, total: 2 }]);
  });

  test('視覺模型回覆無法解析：記錄 error，不假裝成 0 張', async () => {
    const fetchImpl = jest.fn(async () => okReply('看不清楚'));
    const [result] = await figureRecheck.recheckPages([{ page: 1, mineruCount: 0, buffer: pagePng() }], { fetchImpl });
    expect(result.error).toContain('JSON');
    expect(result.suspect).toBeUndefined();
  });
});
