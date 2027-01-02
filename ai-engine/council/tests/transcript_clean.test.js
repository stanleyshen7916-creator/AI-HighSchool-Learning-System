'use strict';
// 2027-01-02：視覺模型轉錄的標點／LaTeX 整理，以及各模型的思考參數。
const { cleanTranscript, widenPunctuation } = require('../services/transcriptClean');
const { thinkOption } = require('../services/ollamaThink');

describe('transcriptClean', () => {
  test('中文旁的半形標點改全形，句點改句號', () => {
    expect(widenPunctuation('接下來, 我們介紹兩條直線的關係.右圖是長方體,可以輔以觀察.'))
      .toBe('接下來，我們介紹兩條直線的關係。右圖是長方體，可以輔以觀察。');
    expect(widenPunctuation('道: 「在池子裡船上呢!」')).toBe('道：「在池子裡船上呢！」');
    expect(widenPunctuation('任取一點M,則DE⊥DM.我們正式寫成定義.')).toBe('任取一點M，則DE⊥DM。我們正式寫成定義。');
  });

  test('英文句子、數字、編號與縮寫不動', () => {
    for (const s of [
      'Pigs are often transported to Taipei, so the meat will be fresh. Yes?',
      '1.氣體通性', 'A.閉口式壓力計', '體積約為22.4 L', '人口 1,000 人', '12:30 集合', 'beneficial adj.有利的', '直線L₁,L₂,L₃',
    ]) expect(widenPunctuation(s)).toBe(s);
  });

  test('LaTeX 轉成一般文字', () => {
    expect(cleanTranscript('此時以$L_1 \\perp L_2$表示.')).toBe('此時以L₁ ⊥ L₂表示。');
    expect(cleanTranscript('即 $\\frac{V}{T}=$ 定值。')).toBe('即 V/T= 定值。');
  });
});

test('thinkOption：qwen3 系列關閉、gpt-oss 用 low、其他不送', () => {
  expect(thinkOption('qwen3.5:9b-q4_K_M')).toEqual({ think: false });
  expect(thinkOption('qwen3:8b')).toEqual({ think: false });
  expect(thinkOption('gpt-oss:20b')).toEqual({ think: 'low' });
  expect(thinkOption('qwen2.5vl:7b')).toEqual({});
});
