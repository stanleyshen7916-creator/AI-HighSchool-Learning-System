// PLAT-M3-02 job_runs 寫入模組（2026-11-30）：寫入平台的營運紀錄表 job_runs（本機 Supabase）。
// 與桌機 plat-infra\job-runs\JobRuns.js 內容相同；無外部依賴，使用 Node 18+ 的全域 fetch。
// 規則：寫入失敗絕不讓主工作失敗——所有錯誤只交給 logger.warn。
//
//   const { createJobRuns } = require("./JobRuns");
//   const jobRuns = createJobRuns();             // 讀環境變數 JOB_RUNS_URL／JOB_RUNS_TOKEN（或 JOB_RUNS_TOKEN_FILE）
//   const run = await jobRuns.start({ jobType: "ahs_upload", project: "AHS", jobKey: "tm_120", itemsTotal: 5 });
//   await run.progress({ itemsDone: 1 });
//   await run.finish({ status: "succeeded" });   // 或 { status: "failed", errorSummary: "..." }
//
// 沒設定 URL 或 token 時整個模組是 no-op。
"use strict";
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");

const STATUSES = new Set(["succeeded", "failed", "cancelled"]);

function oneLine(text, max) {
  if (text == null) { return null; }
  const s = String(text).replace(/\s+/g, " ").trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

function readToken(opts) {
  if (opts.token) { return String(opts.token).trim(); }
  const file = opts.tokenFile;
  if (!file) { return ""; }
  try { return fs.readFileSync(file, "utf8").trim(); } catch (e) { return ""; }
}

function createJobRuns(options) {
  const opts = Object.assign({
    url: process.env.JOB_RUNS_URL,
    token: process.env.JOB_RUNS_TOKEN,
    tokenFile: process.env.JOB_RUNS_TOKEN_FILE,
    host: process.env.JOB_RUNS_HOST || os.hostname(),
    fetchImpl: typeof fetch === "function" ? fetch : null,
    logger: console,
    timeoutMs: 5000,
    heartbeatMs: 60000,
    minProgressIntervalMs: 5000
  }, options || {});
  const token = readToken(opts);
  const base = opts.url ? String(opts.url).replace(/\/+$/, "") + "/rest/v1/job_runs" : "";
  const enabled = Boolean(base && token && opts.fetchImpl);
  const warn = (msg) => { try { (opts.logger && opts.logger.warn ? opts.logger.warn : () => {})("[job_runs] " + msg); } catch (e) { /* ignore */ } };

  async function send(method, query, body) {
    if (!enabled) { return false; }
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), opts.timeoutMs) : null;
    try {
      const res = await opts.fetchImpl(base + query, {
        method,
        headers: { apikey: token, Authorization: "Bearer " + token, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(body),
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) { warn(method + " 失敗 HTTP " + res.status); return false; }
      return true;
    } catch (e) {
      warn(method + " 失敗：" + oneLine(e && e.message, 120));
      return false;
    } finally {
      if (timer) { clearTimeout(timer); }
    }
  }

  async function start(params) {
    const p = params || {};
    const runId = crypto.randomUUID();
    const now = new Date().toISOString();
    const state = { done: 0, failed: 0, lastSent: 0, finished: false, timer: null };
    const ok = await send("POST", "", {
      run_id: runId,
      job_type: p.jobType,
      project: p.project,
      job_key: p.jobKey || null,
      status: "running",
      started_at: now,
      heartbeat_at: now,
      items_total: Number.isFinite(p.itemsTotal) ? p.itemsTotal : null,
      host: opts.host,
      log_ref: p.logRef || null
    });
    const patch = (body) => send("PATCH", "?run_id=eq." + runId, body);

    const handle = {
      runId: ok ? runId : null,
      async progress(update) {
        if (!ok || state.finished) { return false; }
        const u = update || {};
        if (Number.isFinite(u.itemsDone)) { state.done = u.itemsDone; }
        if (Number.isFinite(u.itemsFailed)) { state.failed = u.itemsFailed; }
        const body = { items_done: state.done, items_failed: state.failed, heartbeat_at: new Date().toISOString() };
        if (Number.isFinite(u.itemsTotal)) { body.items_total = u.itemsTotal; }
        if (!u.force && Date.now() - state.lastSent < opts.minProgressIntervalMs) { return false; }
        state.lastSent = Date.now();
        return patch(body);
      },
      async finish(result) {
        if (!ok || state.finished) { return false; }
        state.finished = true;
        if (state.timer) { clearInterval(state.timer); }
        const r = result || {};
        const status = STATUSES.has(r.status) ? r.status : "failed";
        const body = { status, finished_at: new Date().toISOString(), heartbeat_at: new Date().toISOString(), items_done: state.done, items_failed: state.failed };
        if (Number.isFinite(r.itemsDone)) { body.items_done = r.itemsDone; }
        if (Number.isFinite(r.itemsFailed)) { body.items_failed = r.itemsFailed; }
        if (r.errorSummary) { body.error_summary = oneLine(r.errorSummary, 300); }
        return patch(body);
      }
    };
    if (ok && opts.heartbeatMs > 0) {
      state.timer = setInterval(() => { patch({ heartbeat_at: new Date().toISOString() }); }, opts.heartbeatMs);
      if (state.timer.unref) { state.timer.unref(); }
    }
    return handle;
  }

  // 便利包裝：自動 start／finish，主工作的例外照常拋出。
  async function track(params, work) {
    const run = await start(params);
    try {
      const value = await work(run);
      await run.finish({ status: "succeeded" });
      return value;
    } catch (e) {
      await run.finish({ status: "failed", errorSummary: e && e.message });
      throw e;
    }
  }

  return { enabled, start, track };
}

module.exports = { createJobRuns, oneLine };
