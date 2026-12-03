// 2026-12-03 AHS-QB0：知識弱點筆記的本機寫手（不連 Ollama，fetch 換成假的）。
const writer = require('../../../scripts/maintenance/WrongBookNotesLocalWriter');

const reply = (obj) => async () => ({ ok: true, json: async () => ({ response: typeof obj === 'string' ? obj : JSON.stringify(obj) }) });

describe('WrongBookNotesLocalWriter', () => {
  test('只打到指定的本機網址，references 清空、basis 一律【推論】', async () => {
    const urls = [];
    const fetchImpl = async (url, init) => { urls.push(url); return reply({ keyPoint: 'k', references: [{ title: 'x' }], basis: '【確認】自己算過' })(url, init); };
    const { notes, skipped } = await writer.writeNotes([{ questionId: 'tm_1_q1' }], { url: 'http://127.0.0.1:11435', rules: 'R', example: 'E', fetchImpl });
    expect(urls).toEqual(['http://127.0.0.1:11435/api/generate']);
    expect(skipped).toEqual([]);
    expect(notes.tm_1_q1.references).toEqual([]);
    expect(notes.tm_1_q1.basis).toBe('【推論】自己算過');
  });

  test('單題輸出不是 JSON 時略過該題、不中斷整批', async () => {
    let n = 0;
    const fetchImpl = async () => reply(n++ === 0 ? '抱歉我不會' : { keyPoint: 'k', basis: '算過' })();
    const { notes, skipped } = await writer.writeNotes([{ questionId: 'a' }, { questionId: 'b' }], { rules: 'R', example: 'E', fetchImpl });
    expect(Object.keys(notes)).toEqual(['b']);
    expect(skipped.map((s) => s.id)).toEqual(['a']);
  });
});
