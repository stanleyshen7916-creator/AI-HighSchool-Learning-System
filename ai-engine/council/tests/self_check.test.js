'use strict';
const { parseQuestions, crossSolve, parseChoice, solvePrompt } = require('../services/selfCheck');

const item = (k, n, key) => [`**${k}${n}.** 題幹 ${n}`, '(A) 甲　(B) 乙　(C) 丙　(D) 丁', `答案：${key}`, '詳解：因為。'].join('\n');
const draft = [item('Q', 1, 'A'), item('Q', 2, 'B'), item('Q', 3, 'C')].join('\n\n');

test('parseQuestions：抓出題幹、選項、出題者的答案', () => {
  const qs = parseQuestions(draft, 'Q');
  expect(qs.map((q) => q.n)).toEqual([1, 2, 3]);
  expect(qs[1].key).toBe('B');
  expect(qs[0].options).toEqual({ A: '甲', B: '乙', C: '丙', D: '丁' });
  expect(qs[0].stem).toBe('題幹 1');
});

test('solvePrompt 不含出題者的答案與詳解', () => {
  const p = solvePrompt(parseQuestions(draft, 'Q')[0]);
  expect(p).not.toMatch(/詳解/);
  expect(p).toMatch(/\(A\) 甲/);
  expect(p).not.toMatch(/答案：A\n/);
});

test('parseChoice：容忍多種回覆格式', () => {
  expect(parseChoice('答案：C')).toBe('C');
  expect(parseChoice('推理…\n答案：（B）')).toBe('B');
  expect(parseChoice('先算……\nD')).toBe('D');
  expect(parseChoice('我不知道')).toBe(null);
});

test('crossSolve：一致算通過、不一致列入人工複審、答不出來另列', async () => {
  const answers = { 1: 'A', 2: 'D', 3: null };
  const solve = async (prompt) => {
    const n = /題幹 (\d)/.exec(prompt)[1];
    return { text: answers[n] ? `答案：${answers[n]}` : '無法判斷' };
  };
  const r = await crossSolve(parseQuestions(draft, 'Q'), solve);
  expect(r).toEqual({ checked: 3, agree: 1, disagree: [{ id: 'Q2', key: 'B', solver: 'D' }], unsolved: ['Q3'], noKey: [] });
});

test('crossSolve：模型呼叫丟錯誤時記為答不出來，不中斷', async () => {
  const r = await crossSolve(parseQuestions(draft, 'Q'), async () => { throw new Error('boom'); });
  expect(r.unsolved).toEqual(['Q1', 'Q2', 'Q3']);
});

test('findDuplicates：改幾個字的重複題要抓出來', () => {
  const { findDuplicates } = require('../services/selfCheck');
  const mk = (n, stem) => ({ kind: 'Q', n, key: 'A', stem, options: { A: '平行', B: '垂直', C: '相交', D: '歪斜' } });
  const qs = [
    mk(1, '空間中兩條不共面的直線稱為什麼關係'),
    mk(2, '若直線與平面的夾角為某個角度，則投影線與原直線的夾角範圍為何'),
    mk(3, '空間中兩條不共面的直線稱為什麼關係呢'),
  ];
  expect(findDuplicates(qs)).toEqual([{ id: 'Q3', sameAs: 'Q1' }]);
  expect(findDuplicates(qs.slice(0, 2))).toEqual([]);
});

test('findRedFlags：詳解自稱設計錯誤或湊「最接近」的題目要抓出來', () => {
  const { findRedFlags } = require('../services/selfCheck');
  const bad = ['**Q2.** 題幹 2', '(A) 甲　(B) 乙　(C) 丙　(D) 丁', '答案：B', '詳解：此題設計錯誤，故選最接近的。'].join('\n');
  expect(findRedFlags([item('Q', 1, 'A'), bad].join('\n\n'), 'Q')).toEqual([{ id: 'Q2', phrase: '設計錯誤' }]);
});

test('parseQuestions：選項內含括號不可被截斷（√(70)）', () => {
  const qs = parseQuestions(['**Q1.** 求長度', '(A) √(70)　(B) √(68)', '(C) √(AB² + 1)', '(D) 2（公分）', '答案：A'].join('\n'), 'Q');
  expect(qs[0].options).toEqual({ A: '√(70)', B: '√(68)', C: '√(AB² + 1)', D: '2（公分）' });
});
