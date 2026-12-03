'use strict';
const { writeStagedDraft, isRefusal, batchesOf, onlyBatch, insertQuestions, wantedQuestions } = require('../services/stagedDraft');
const draftFormat = require('../services/draftFormat');

const item = (k, n) => `**${k}${n}.** 第${n}題題幹${k}\n(A) 甲　(B) 乙　(C) 丙　(D) 丁\n答案：B\n詳解：(1)先求甲 (2)再求乙 (3)得到乙${'。'.repeat(40)}`;
const sections = ['①核心概念', '②章節摘要', '⑪常考題型', '⑫易錯陷阱'].map((h) => `## ${h}\n內容內容內容`).join('\n') + 'x'.repeat(1600);

function fakeWriter(log) {
  return async (prompt) => {
    log.push(prompt);
    const q = /練習題 Q(\d+)～Q(\d+)/.exec(prompt);
    const v = /變式題 V(\d+)～V(\d+)/.exec(prompt);
    if (q) return { text: Array.from({ length: q[2] - q[1] + 1 }, (_, i) => item('Q', Number(q[1]) + i)).join('\n\n') };
    if (v) return { text: Array.from({ length: v[2] - v[1] + 1 }, (_, i) => item('V', Number(v[1]) + i)).join('\n\n') };
    return { text: sections };
  };
}

test('分段寫完整份：30 題＋30 變式題齊全、題目接在 ⑪ 之後', async () => {
  const log = [];
  const steps = [];
  const r = await writeStagedDraft('請出 30 題單選練習題', fakeWriter(log), (s) => steps.push(s));
  const report = draftFormat.checkDraft(r.text);
  expect(report.questions.absent).toEqual([]);
  expect(report.variants.absent).toEqual([]);
  expect(report.questions.incomplete).toEqual([]);
  expect(r.text.indexOf('**Q30.**')).toBeLessThan(r.text.indexOf('## ⑫'));
  expect(steps[0]).toBe('章節');
  expect(steps).toContain('V25-30');
  expect(log.length).toBe(1 + 5 + 5);
});

test('拒答時重試一次，第二次成功就採用', async () => {
  let calls = 0;
  const write = async (prompt) => {
    calls += 1;
    if (calls === 1) return { text: "I'm sorry, but I can't generate that content." };
    return fakeWriter([])(prompt);
  };
  const r = await writeStagedDraft('出 6 題單選練習題', write);
  expect(r.retried).toBe(true);
  expect(r.text).toContain('核心概念');
});

test('連續拒答回報章節失敗，不丟錯', async () => {
  const write = async () => ({ text: "I'm sorry, but I can't generate that content." });
  const r = await writeStagedDraft('出 6 題單選練習題', write);
  expect(r.issues.join()).toContain('章節段落生成失敗');
});

test('輔助函式', () => {
  expect(isRefusal('短', 10)).toBe(true);
  expect(isRefusal('x'.repeat(2000), 1500)).toBe(false);
  expect(batchesOf(30)).toHaveLength(5);
  expect(batchesOf(7)).toEqual([[1, 6], [7, 7]]);
  expect(wantedQuestions('另外出 12 題單選練習題')).toBe(12);
  expect(onlyBatch(`${item('Q', 1)}\n${item('Q', 2)}\n${item('Q', 9)}`, 'Q', 1, 2)).not.toContain('Q9');
  expect(insertQuestions('## ⑪a\n\n## ⑫b', 'QQ')).toBe('## ⑪a\n\nQQ\n\n## ⑫b');
});
