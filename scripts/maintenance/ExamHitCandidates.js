/* scripts/maintenance/ExamHitCandidates.js — 月考題 vs 考前題庫的同型題候選（第二次段考）。

   以字詞重疊（中文雙字組、英文單字、數字）的 TF-IDF 相似度，為每一題找出考前
   題庫中最像的 3 題，寫到 docs/QA/m2-review/candidates/<科目>.md。相似度只用來
   找候選，是否命中由人或 AI 判讀。題庫取 2026-11-30 為止的版本。
   用法：node scripts/maintenance/ExamHitCandidates.js */
"use strict";
const fs = require('fs'), vm = require('vm'), path = require('path'), cp = require('child_process');
const repo = path.resolve(__dirname, '..', '..');
const out = path.join(repo, 'docs', 'QA', 'm2-review', 'candidates');
const git = (a) => cp.execFileSync('git', ['-C', repo].concat(a), { encoding: 'utf8', maxBuffer: 1 << 28 });
const snap = git(['rev-list', '-1', '--before=2026-12-01T00:00:00+08:00', 'origin/main']).trim();
const ctx = { window: null }; ctx.window = ctx; vm.createContext(ctx);
const run = (code) => vm.runInContext(code, ctx);
run(git(['show', snap + ':js/data/TeachingMaterialIndex.js']));
run(fs.readFileSync(path.join(repo, 'js/data/ExamPeriodConfig.js'), 'utf8'));
const range = ctx.AHS.ExamPeriodConfig.ranges['cjsh|g2s1'];
const periodOf = (m) => range.materials[m.materialId] || range.periods.filter((p) => !p.from || String(m.material.date).slice(0, 10) >= p.from).pop().id;
const bank = [];
for (const m of ctx.AHS.TeachingMaterialIndex) {
  if (m.material.semester !== 'g2s1' || (periodOf(m) !== 'm2' && m.materialId !== 'tm_17')) continue;
  run(git(['show', snap + ':' + m.content.file]));
  for (const q of ctx.AHS.TeachingMaterialContentStore[m.materialId].questions || [])
    bank.push({ id: q.id, subject: m.material.subject, kp: q.knowledgePoint || '', text: [q.question].concat(q.options || []).join(' ') });
}
run(fs.readFileSync(path.join(repo, 'js/data/ExamArchiveData.js'), 'utf8'));
for (const f of fs.readdirSync(path.join(repo, 'js/data')).filter((f) => /^ExamArchive.+\.js$/.test(f) && f !== 'ExamArchiveData.js'))
  run(fs.readFileSync(path.join(repo, 'js/data', f), 'utf8'));
const subjects = ctx.AHS.ExamArchiveData.subjects.filter((s) => s.examId === '115-1-m2');
const SUBJ = { chinese: '國文', english: '英文', math: '數學', physics: '物理', chemistry: '化學', biology: '生物', earth: '地球科學', history: '歷史', civics: '公民' };
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const tokens = (text) => {
  const t = String(text).toLowerCase();
  const all = t.match(/[a-z]{3,}|\d+(?:\.\d+)?/g) || [];
  (t.match(/[\u4e00-\u9fff]+/g) || []).forEach((run) => { for (let i = 0; i < run.length - 1; i++) all.push(run.slice(i, i + 2)); });
  return all;
};
const df = {};
let docs = 0;
const count = (text) => { docs++; new Set(tokens(text)).forEach((k) => { df[k] = (df[k] || 0) + 1; }); };
const vector = (text) => {
  const v = new Map();
  tokens(text).forEach((k) => v.set(k, (v.get(k) || 0) + Math.log(1 + docs / (df[k] || 1))));
  const len = Math.sqrt([...v.values()].reduce((n, x) => n + x * x, 0)) || 1;
  v.forEach((x, k) => v.set(k, x / len));
  return v;
};
const dot = (a, b) => { let n = 0; a.forEach((x, k) => { n += x * (b.get(k) || 0); }); return n; };
(() => {
  fs.mkdirSync(out, { recursive: true });
  bank.forEach((q) => count(q.text));
  const bankVec = bank.map((q) => vector(q.text));
  const summary = [];
  for (const s of subjects) {
    const key = Object.keys(SUBJ).find((k) => s.id === k) || s.id;
    const name = SUBJ[key] || s.name;
    const pool = bank.map((q, i) => ({ q, v: bankVec[i] })).filter((x) => x.q.subject.indexOf(name.slice(0, 2)) === 0);
    const qs = [];
    for (const sec of s.sections) for (const q of sec.questions) {
      const p = q.passageRef && (s.passages || sec.passages || {})[q.passageRef];
      const passage = p ? clean([p.title, p.text, (p.lines || []).join(' ')].join(' ')).slice(0, 300) : '';
      qs.push({ no: q.no, text: clean([q.stem].concat(q.options || []).join(' ')), passage, ref: q.passageRef });
    }
    const vec = qs.map((q) => vector(q.passage + ' ' + q.text));
    const tops = [];
    const lines = ['# 115-1 第二次段考｜' + s.name + '：月考題 vs 考前題庫候選（字詞重疊比對，只用來找候選，不代表命中）', '',
      '題庫快照：' + snap.slice(0, 7) + '（2026-11-30 為止）；本科第二次段考範圍題庫 ' + pool.length + ' 題。', ''];
    qs.forEach((q, i) => {
      const top = pool.map((x) => ({ q: x.q, s: dot(vec[i], x.v) })).sort((a, b) => b.s - a.s).slice(0, 3);
      tops.push(top.length ? top[0].s : 0);
      lines.push('## ' + q.no + '　' + q.text.slice(0, 110) + (q.ref ? '（題組 ' + q.ref + '）' : ''));
      top.forEach((t) => lines.push('- ' + t.s.toFixed(2) + ' ' + t.q.id + '〔' + t.q.kp + '〕' + clean(t.q.text).slice(0, 90)));
      lines.push('');
    });
    const kps = {}; pool.forEach((x) => { kps[x.q.kp] = (kps[x.q.kp] || 0) + 1; });
    lines.push('## 附：本科題庫考點（題數）', Object.keys(kps).sort().map((k) => k + '×' + kps[k]).join('、'));
    fs.writeFileSync(path.join(out, s.id + '.md'), lines.join('\n') + '\n');
    summary.push({ id: s.id, exam: qs.length, bank: pool.length });
  }
  console.log('snapshot', snap.slice(0, 7), 'bank', bank.length, 'subjects', [...new Set(bank.map((q) => q.subject))].join(','));
  console.table(summary);
})();
