// 2026-11-30 PLAT-M3-02：job_runs 寫入模組與 /api/upload 接點。
// 重點：寫入失敗（連不上、回 500）時上傳照常成功。
const request = require('supertest');
const { createJobRuns, oneLine } = require('../services/jobRuns');

const quiet = { warn: () => {} };

function fakeFetch(behavior) {
  const fn = jest.fn(async (url, init) => {
    if (behavior === 'throw') throw new Error('connect ECONNREFUSED');
    if (behavior === '500') return { ok: false, status: 500 };
    return { ok: true, status: 201, url, init };
  });
  return fn;
}
const bodies = (f) => f.mock.calls.map(([, init]) => JSON.parse(init.body));

describe('services/jobRuns', () => {
  test('沒設定 URL／token 時為 no-op', async () => {
    const f = fakeFetch();
    const jr = createJobRuns({ url: '', token: '', fetchImpl: f, logger: quiet });
    expect(jr.enabled).toBe(false);
    const run = await jr.start({ jobType: 't', project: 'AHS' });
    expect(run.runId).toBeNull();
    expect(await run.finish({ status: 'succeeded' })).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });

  test('start→progress→finish 送出 running→succeeded', async () => {
    const f = fakeFetch();
    const jr = createJobRuns({ url: 'http://x/', token: 'tok', fetchImpl: f, logger: quiet, heartbeatMs: 0, minProgressIntervalMs: 0 });
    const run = await jr.start({ jobType: 'ahs_upload', project: 'AHS', itemsTotal: 2 });
    await run.progress({ itemsDone: 1 });
    await run.finish({ status: 'succeeded', itemsDone: 2 });
    const b = bodies(f);
    expect(f.mock.calls[0][0]).toBe('http://x/rest/v1/job_runs');
    expect(b[0]).toMatchObject({ status: 'running', job_type: 'ahs_upload', items_total: 2 });
    expect(f.mock.calls[2][0]).toBe(`http://x/rest/v1/job_runs?run_id=eq.${run.runId}`);
    expect(b[2]).toMatchObject({ status: 'succeeded', items_done: 2 });
  });

  test('連不上時不拋例外，只記警告', async () => {
    const warn = jest.fn();
    const jr = createJobRuns({ url: 'http://x', token: 'tok', fetchImpl: fakeFetch('throw'), logger: { warn }, heartbeatMs: 0 });
    await expect(jr.track({ jobType: 't', project: 'AHS' }, async () => 'ok')).resolves.toBe('ok');
    expect(warn).toHaveBeenCalled();
  });

  test('錯誤摘要壓成一行並截斷', () => {
    expect(oneLine('a\nb', 300)).toBe('a b');
    expect(oneLine('x'.repeat(400), 300)).toHaveLength(300);
  });
});

describe('POST /api/upload 寫入 job_runs', () => {
  const saved = { url: process.env.JOB_RUNS_URL, token: process.env.JOB_RUNS_TOKEN, fetch: global.fetch };
  afterEach(() => {
    process.env.JOB_RUNS_URL = saved.url || '';
    process.env.JOB_RUNS_TOKEN = saved.token || '';
    global.fetch = saved.fetch;
  });

  function loadApp(fetchImpl) {
    process.env.JOB_RUNS_URL = 'http://job-runs.test';
    process.env.JOB_RUNS_TOKEN = 'test-token';
    global.fetch = fetchImpl;
    let app;
    jest.isolateModules(() => { ({ app } = require('../server')); });
    return app;
  }

  test('上傳成功：記錄 running→succeeded，job_key 是檔名', async () => {
    const f = fakeFetch();
    const app = loadApp(f);
    const res = await request(app).post('/api/upload').attach('files', Buffer.from('內容', 'utf8'), '講義.txt');
    expect(res.status).toBe(200);
    const b = bodies(f);
    expect(b[0]).toMatchObject({ status: 'running', job_type: 'ahs_upload', project: 'AHS', job_key: '講義.txt', items_total: 1 });
    expect(b[b.length - 1]).toMatchObject({ status: 'succeeded', items_done: 1 });
  });

  test('job_runs 連不上時上傳照常成功', async () => {
    const app = loadApp(fakeFetch('throw'));
    const res = await request(app).post('/api/upload').attach('files', Buffer.from('內容', 'utf8'), 'a.txt');
    expect(res.status).toBe(200);
    expect(res.body.text).toBe('內容');
  });
});
