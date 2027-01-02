/* js/ui/QiaoqiaoCompanion.js — 2026-12-30 互動式巧巧老師。
   登入後每一頁右下角都在，由 AHS.AppShell.create() 啟動（掛在 body，不隨頁面重畫消失）。
   - 進平台時打招呼並說今天要做什麼；每頁第一次進入說明這頁能做什麼；之後不主動打擾。
   - 點她開對話：今天讀什麼／我哪裡弱／考我一題／直接打字。回答全部來自 AHS.StudyAssistant
     （教材原文與自己的作答紀錄），沒有接 AI 模型。沒載入教材的頁面把問題帶到 tutor.html。
   - react(correct)：練習作答後的反應。考試作答中整個隱藏。
   - 可拖曳、可縮小、可開啟朗讀（瀏覽器內建語音）；狀態存 PersistenceAdapter，關瀏覽器後重來。
   角色是 AHS.QiaoqiaoPuppet2D（2026-12-31，平面圖拆層做動作，不用 WebGL）：你打字時她側耳聽、
   找答案時思考、回答時對嘴比手勢，拖曳時會被拎起來；圖載不到時顯示原本的插畫。
   頁面若載入 AHS.QiaoqiaoModel3D（同介面）則優先用 3D 模型，目前各頁都不載入。
   不用計時器：泡泡消失與待機換動作都靠 CSS 動畫事件，分頁在背景時自然停下。 */
window.AHS = window.AHS || {};
AHS.QiaoqiaoCompanion = (function () {
  "use strict";
  var el = (window.AHS && AHS.UI) ? AHS.UI.el : undefined;
  var STORAGE_KEY = "companion";
  var ASK_KEY = "tutorAsk";
  var EXAM_SELECTOR = ".qexam__head, .mx-clock";
  var IDLE_POSES = ["standing", "reading", "standing", "pointing"];

  var PAGE_TIPS = {
    materials: "想先看哪一份教材？有看不懂的觀念，點我就能問。",
    quiz: "選好範圍就開始練習吧，答完我會陪你看結果。",
    monthexam: "模擬月考開始後我會先離開，讓你專心作答。",
    examarchive: "這裡是段考考卷，可以先看看老師怎麼出題。",
    ivycloze: "先把整段讀完再選答案，會比較容易抓到線索。",
    wrongbook: "錯過的題目再做一次，進步最快。",
    summary: "看完重點以後，點我考你一題試試看。",
    review: "複習時遇到忘記的觀念，隨時點我。",
    learning: "這裡可以看到你的學習紀錄。",
    dashboard: "這裡是你的學習成果，看看哪一科還可以加強。",
    tutor: "直接在這裡問我就可以了！",
    upload: "教材上傳完成後，記得先檢查草稿再發布。"
  };
  var PRAISE = ["答對了，很棒！", "沒錯，就是這樣！", "觀念很清楚，繼續！"];
  var COMFORT = ["沒關係，看一下詳解再往前。", "這題記下來，等一下再試一次。", "差一點，想想看是哪一步不一樣。"];

  var page = "home";
  var root = null;
  var ui = {};
  var actor3d = null;
  var kind = "";
  var idleTicks = 0;
  var contentReady = false;

  /* ---- 狀態 ------------------------------------------------------------- */
  function load() {
    var a = AHS.PersistenceAdapter;
    return (a && a.load(STORAGE_KEY)) || {};
  }
  function patch(p) {
    var s = load();
    Object.keys(p).forEach(function (k) { s[k] = p[k]; });
    if (AHS.PersistenceAdapter) { AHS.PersistenceAdapter.save(STORAGE_KEY, s); }
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function narrow() { return !!window.matchMedia && window.matchMedia("(max-width: 640px)").matches; }

  /* ---- 說的話 ----------------------------------------------------------- */
  function hello(date) {
    var h = date.getHours();
    var word = h >= 5 && h < 11 ? "早安" : h >= 11 && h < 17 ? "午安" : h >= 17 && h < 23 ? "晚安" : "夜深了";
    var S = AHS.SettingsRuntime;
    var name = S && !S.isProfileUnconfirmed() ? S.get().profile.name : "";
    return word + (name ? "，" + name : "") + "！";
  }

  /* 課表任務只適用於課表所屬的學校與學期（同 AHS.TodayTimetable）。 */
  function todayLine(date) {
    var plan = AHS.StudyPlanRuntime, data = AHS.TimetableData, checkins = AHS.StudyCheckinRuntime;
    var ws = AHS.WorkspaceRuntime && AHS.WorkspaceRuntime.getCurrent();
    if (!plan || !data || !checkins || !ws || ws.schoolId !== data.schoolId ||
        (ws.semesterIds || []).indexOf(data.semesterId) === -1) { return "我是巧巧老師，有問題隨時點我。"; }
    var exam = plan.examPlan ? plan.examPlan(date) : null;
    if (exam && exam.started) {
      var due = exam.rows.reduce(function (n, r) { return n + (exam.working ? r.left : r.late); }, 0);
      if (due) { return "月考衝刺：" + (exam.working ? "今天還要答對 " : "今天要補做 ") + due + " 題。"; }
    }
    var tasks = plan.progress(date);
    var left = tasks.filter(function (t) { return !t.done; }).map(function (t) { return t.code; });
    if (left.length) { return "今天還有 " + left.length + " 項要完成：" + left.map(plan.label).join("、") + "。"; }
    if (tasks.length) { return "今天的任務都完成了，做得很好！"; }
    var backlog = plan.backlog(date).length;
    return backlog ? "今天沒有新任務，之前還有 " + backlog + " 項可以補做。" : "今天沒有新任務，可以好好休息。";
  }

  function greeting() {
    var now = new Date();
    return hello(now) + todayLine(now);
  }

  function speak(text) {
    var synth = window.speechSynthesis;
    if (actor3d) { actor3d.talk(Math.min(9000, 300 + text.length * 135), text); }
    if (!load().voice || !synth || !window.SpeechSynthesisUtterance) { return; }
    synth.cancel();
    var u = new window.SpeechSynthesisUtterance(text);
    u.lang = "zh-TW";
    var voices = synth.getVoices().filter(function (v) { return /^zh[-_]TW/i.test(v.lang); });
    if (voices[0]) { u.voice = voices[0]; }
    /* 朗讀時嘴型跟著真正的聲音開始與結束 */
    u.onstart = function () { if (actor3d) { actor3d.talk(120000, text); } };
    u.onend = u.onerror = function () { if (actor3d) { actor3d.hush(); } };
    synth.speak(u);
  }

  /* 插畫沒有的姿勢（comfort）退回站姿圖 */
  function pose(key) {
    idleTicks = 0;
    ui.figure.innerHTML = "";
    ui.figure.insertAdjacentHTML("beforeend", AHS.Qiaoqiao.full(key === "comfort" ? "standing" : key));
    if (actor3d) { ui.figure.appendChild(actor3d.canvas); actor3d.setPose(key); }
  }

  function replay(node, name) {
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
  }

  function say(text, opts) {
    opts = opts || {};
    kind = opts.kind || "";
    ui.bubble.textContent = text;
    ui.bubble.hidden = false;
    ui.bubble.classList.remove("is-long", "is-brief");
    replay(ui.bubble, opts.brief ? "is-brief" : "is-long");
    pose(opts.pose || "pointing");
    speak(text);
  }

  function endBubble() {
    var was = kind;
    kind = "";
    ui.bubble.hidden = true;
    root.classList.remove("is-reacting");
    pose("standing");
    /* 手機畫面小：說完話就縮成頭像，不擋內容。 */
    if (narrow() && was !== "react" && ui.panel.hidden) { setMini(true, true); }
  }

  /* ---- 對話 ------------------------------------------------------------- */
  function push(node) {
    ui.thread.appendChild(node);
    ui.thread.scrollTop = node.offsetTop - 10; /* 從這則訊息的開頭看起 */
    return node;
  }
  function mine(text) { push(el("p", { class: "qq-msg qq-msg--me", text: text })); }
  function hers(children, spoken, poseKey) {
    var node = push(el("div", { class: "qq-msg" }, children.filter(Boolean)));
    pose(poseKey || "pointing");
    if (spoken) { speak(spoken); }
    return node;
  }
  function line(text) { return el("p", { class: "qq-line", text: text }); }
  function chip(text, onClick) {
    return el("button", { type: "button", class: "qq-chip", text: text, onclick: onClick });
  }
  function chips(list) { return el("div", { class: "qq-chips" }, list); }
  function clip(text, max) { return text.length > max ? text.slice(0, max) + "…" : text; }

  function smallTalk(text) {
    if (/^(你好|妳好|嗨|哈囉|早安|午安|晚安|hi|hello)[！!。~～\s]*$/i.test(text)) { return [hello(new Date()) + "今天想從哪裡開始？", "wave"]; }
    if (/^(謝謝|感謝|謝啦|thanks?|thank you)/i.test(text)) { return ["不客氣，有問題再來找我！", "wave"]; }
    if (/^(我)?(好|很)?(累|想睡|不想讀)/.test(text)) { return ["辛苦了。先休息五分鐘、喝口水，回來從一題開始就好。", "standing"]; }
    if (/^(你|妳)是誰/.test(text)) { return ["我是巧巧老師。我會從你的教材和作答紀錄裡找答案，教材裡沒有的我會直接告訴你。", "wave"]; }
    return null;
  }

  /* 考我一題：題組與有圖的題目不在小視窗出，避免缺少題幹或圖。 */
  function standalone() {
    var ok = {};
    AHS.TeachingMaterialSource.entries().forEach(function (e) {
      (e.questions || []).forEach(function (q) { if (!q.groupId && !q.figureSvg) { ok[q.id] = true; } });
    });
    return ok;
  }

  function quiz(opts) {
    var SA = AHS.StudyAssistant;
    var pool = SA.pickQuiz({ count: 40, weakFirst: true, knowledgePoint: opts && opts.knowledgePoint }).questions;
    if (AHS.StudyPlanRuntime) { pool = AHS.StudyPlanRuntime.scope(pool); }
    var ok = standalone();
    var q = pool.filter(function (x) { return ok[x.id]; })[0];
    if (!q) { hers([line("這個範圍目前沒有適合在這裡出的題目，可以到測驗中心練習。"),
      chips([el("a", { class: "qq-chip", href: "quiz.html", text: "前往測驗中心" })])], "", "standing"); return; }
    var box = el("div", { class: "qq-options" }, q.displayOptions.map(function (o, i) {
      var b = el("button", { type: "button", class: "qq-option", "data-key": o.key, text: "ABCDEF".charAt(i) + ". " + o.text });
      b.addEventListener("click", function () {
        var r = SA.answer(q, o.key);
        Array.prototype.forEach.call(box.children, function (c) {
          c.disabled = true;
          if (c.getAttribute("data-key") === q.correctAnswer) { c.classList.add("is-right"); }
          else if (c === b) { c.classList.add("is-wrong"); }
        });
        var word = pick(r.correct ? PRAISE : COMFORT);
        hers([line(word), r.explanation ? line("詳解：" + r.explanation) : null,
          r.correct ? null : line("這題已加入「知識弱點」。"),
          chips([chip("再考我一題", function () { ask("考我一題"); })])], word, r.correct ? "thumbsUp" : "comfort");
        if (r.correct) { replay(ui.figure, "is-hop"); }
      });
      return b;
    }));
    hers([el("p", { class: "qq-meta", text: (AHS.Subjects[q.subject] || {}).name + "・" + (q.knowledgePoint || "") }),
      line(q.text), AHS.QuestionReference ? AHS.QuestionReference.node(q) : null, box], "請聽題。" + q.text, "pointing");
  }

  function respond(text) {
    var r = AHS.StudyAssistant.reply(text, {});
    if (r.type === "quiz") { quiz(); return; }
    if (r.type === "plan") {
      hers([line(r.plan.empty ? "你還沒有作答紀錄，今天先從這一步開始：" : "依你目前的知識弱點，今天建議這樣讀："),
        el("ol", { class: "qq-list" }, r.plan.steps.map(function (s) { return el("li", { text: s.text }); })),
        chips([chip("考我一題", function () { ask("考我一題"); }), el("a", { class: "qq-chip", href: "wrongbook.html", text: "看知識弱點" })])],
      "我幫你排好今天的複習順序了。", "reading");
      return;
    }
    if (r.type === "weak") {
      if (!r.weakness.total) { hers([line("目前沒有未精熟的知識弱點。先讓我考你一題吧。"), chips([chip("考我一題", function () { ask("考我一題"); })])], "目前沒有未精熟的知識弱點。"); return; }
      hers([line("還有 " + r.weakness.total + " 題沒精熟，錯最多的是："),
        el("ol", { class: "qq-list" }, r.weakness.points.slice(0, 3).map(function (p) {
          return el("li", { text: p.knowledgePoint + "（" + p.subjectName + "，錯 " + p.errors + " 次）" });
        })),
        chips(r.weakness.points.slice(0, 3).filter(function (p) { return p.practicable; }).map(function (p) {
          return chip("練「" + p.knowledgePoint + "」", function () { mine("練「" + p.knowledgePoint + "」"); quiz({ knowledgePoint: p.knowledgePoint }); });
        }))], "還有 " + r.weakness.total + " 題沒精熟，我們一起把它補起來。", "reading");
      return;
    }
    if (r.type === "search") {
      hers([line("教材裡和「" + r.query + "」有關的內容：")].concat(r.results.slice(0, 3).map(function (x) {
        return el("div", { class: "qq-source" }, [el("p", { text: clip(x.text, 180) }),
          el("small", { text: x.subjectName + "・" + clip(x.title, 30) + " " }, x.runtimeId
            ? [el("a", { href: "materials.html?id=" + encodeURIComponent(x.runtimeId), text: "看教材" })] : [])]);
      })), "我在教材裡找到了，請看這裡。", "reading");
      return;
    }
    hers([line(r.message), chips((r.topics || []).map(function (t) { return chip(t, function () { ask(t); }); }))], "教材裡找不到這個內容，換個關鍵字試試。", "standing");
  }

  function canAnswerHere() {
    return !!(AHS.StudyAssistant && AHS.TeachingMaterialSource && AHS.TeachingMaterialContentLoader && AHS.WrongBookRuntime);
  }

  function ask(text) {
    text = String(text || "").trim();
    if (!text) { return; }
    mine(text);
    var talk = smallTalk(text);
    if (talk) { hers([line(talk[0])], talk[0], talk[1]); return; }
    if (!canAnswerHere()) {
      AHS.PersistenceAdapter.save(ASK_KEY, text);
      window.location.assign("tutor.html");
      return;
    }
    if (contentReady) { think(function () { respond(text); }); return; }
    var wait = hers([line("我翻一下教材，等我一下…")], "", "reading");
    if (actor3d) { actor3d.setMode("think"); }
    var S = AHS.TeachingMaterialSource;
    S.ready(S.workspaceIds(), function () {
      wait.remove();
      if (actor3d) { actor3d.setMode(""); }
      contentReady = !S.lastErrors().length;
      AHS.StudyAssistant.reset();
      respond(text);
    });
  }

  /* 先想一下再回答；只有靜態插畫時直接回答。用 CSS 動畫結束當作計時。 */
  function think(done) {
    if (!actor3d) { done(); return; }
    var dots = push(el("p", { class: "qq-msg qq-thinking", text: "巧巧老師想一下…" }));
    actor3d.setMode("think");
    dots.addEventListener("animationend", function () {
      dots.remove();
      if (actor3d) { actor3d.setMode(""); }
      done();
    });
  }

  /* takeAsk() — tutor.html 取走從其他頁帶來的問題（只取一次）。 */
  function takeAsk() {
    var a = AHS.PersistenceAdapter;
    var text = a ? a.load(ASK_KEY) : null;
    if (text) { a.remove(ASK_KEY); }
    return typeof text === "string" ? text : "";
  }

  /* ---- 面板、縮小、拖曳 -------------------------------------------------- */
  function setMini(on, keep) {
    root.classList.toggle("is-mini", on);
    if (!keep) { patch({ mini: on }); }
  }

  function closePanel() {
    ui.panel.hidden = true;
    ui.actor.setAttribute("aria-expanded", "false");
    if (actor3d) { actor3d.setMode(""); actor3d.hush(); }
    if (window.speechSynthesis) { window.speechSynthesis.cancel(); }
    ui.actor.focus();
  }

  function toggle() {
    if (root.classList.contains("is-mini")) { setMini(false); }
    var field = page === "tutor" && document.querySelector(".tutor-input__field");
    if (field) { say(PAGE_TIPS.tutor, { pose: "wave", brief: true }); field.focus(); return; }
    if (!ui.panel.hidden) { closePanel(); return; }
    ui.bubble.hidden = true;
    kind = "";
    place();
    ui.panel.hidden = false;
    ui.actor.setAttribute("aria-expanded", "true");
    if (!ui.thread.children.length) { var g = greeting(); hers([line(g), line("想做什麼？可以點下面的按鈕，或直接打字問我。")], g, "wave"); }
    replay(ui.figure, "is-hop");
    if (!narrow()) { ui.input.focus(); }
  }

  /* 面板開向畫面有空間的那一側 */
  function place() {
    var r = root.getBoundingClientRect();
    root.classList.toggle("is-left", r.left + r.width / 2 < window.innerWidth / 2);
    root.classList.toggle("is-top", r.top + r.height / 2 < window.innerHeight / 2);
  }

  function moveTo(right, bottom) {
    var w = root.offsetWidth, h = root.offsetHeight;
    right = Math.max(4, Math.min(window.innerWidth - w - 4, right));
    bottom = Math.max(4, Math.min(window.innerHeight - h - 4, bottom));
    root.style.right = right + "px";
    root.style.bottom = bottom + "px";
    place();
    return { right: right, bottom: bottom };
  }

  function enableDrag() {
    var from = null, moved = false;
    ui.actor.addEventListener("pointerdown", function (e) {
      if (e.button) { return; }
      var r = root.getBoundingClientRect();
      from = { x: e.clientX, y: e.clientY, right: window.innerWidth - r.right, bottom: window.innerHeight - r.bottom };
      moved = false;
      if (ui.actor.setPointerCapture) { ui.actor.setPointerCapture(e.pointerId); }
    });
    ui.actor.addEventListener("pointermove", function (e) {
      if (!from) { return; }
      var dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 8) { return; }
      moved = true;
      root.classList.add("is-dragging");
      if (actor3d) { actor3d.carry(true); }
      from.at = moveTo(from.right - dx, from.bottom - dy);
    });
    function drop() {
      if (from && from.at) { patch({ at: from.at }); }
      from = null;
      if (actor3d) { actor3d.carry(false); }
      root.classList.remove("is-dragging");
    }
    ui.actor.addEventListener("pointerup", drop);
    ui.actor.addEventListener("pointercancel", drop);
    ui.actor.addEventListener("click", function () {
      if (moved) { moved = false; return; }
      toggle();
    });
  }

  function voiceButton() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { return null; }
    var b = el("button", { type: "button", class: "qq-tool" });
    function paint() {
      var on = !!load().voice;
      b.textContent = on ? "朗讀：開" : "朗讀：關";
      b.setAttribute("aria-pressed", on ? "true" : "false");
    }
    b.addEventListener("click", function () {
      var on = !load().voice;
      patch({ voice: on });
      paint();
      if (on) { speak("好，我會把重點念給你聽。"); } else { window.speechSynthesis.cancel(); }
    });
    paint();
    return b;
  }

  /* 輸入框有字時她側耳聽 */
  function listen() {
    if (actor3d) { actor3d.setMode(document.activeElement === ui.input && ui.input.value.trim() ? "listen" : ""); }
  }

  function build() {
    ui.bubble = el("div", { class: "qq__bubble", role: "status", hidden: "hidden" });
    ui.figure = el("span", { class: "qq__figure" });
    ui.actor = el("button", { type: "button", class: "qq__actor", "aria-label": "巧巧老師，點我對話", "aria-expanded": "false" }, [
      ui.figure, el("span", { class: "qq__head qiaoqiao-bust", html: AHS.Qiaoqiao.bust("greeting") })
    ]);
    ui.thread = el("div", { class: "qq-thread", "aria-live": "polite" });
    ui.input = el("input", { type: "text", class: "qq-input", placeholder: "輸入想問的觀念…", "aria-label": "問巧巧老師" });
    var form = el("form", { class: "qq-form" }, [ui.input, el("button", { type: "submit", class: "qq-send", text: "送出" })]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = ui.input.value;
      ui.input.value = "";
      listen();
      ask(text);
    });
    ["input", "focus", "blur"].forEach(function (n) { ui.input.addEventListener(n, listen); });
    ui.panel = el("section", { class: "qq__panel", role: "dialog", "aria-label": "和巧巧老師對話", hidden: "hidden" }, [
      el("header", { class: "qq-head" }, [
        el("strong", { text: "巧巧老師" }),
        voiceButton(),
        el("button", { type: "button", class: "qq-tool", text: "縮小", onclick: function () { closePanel(); setMini(true); } }),
        el("button", { type: "button", class: "qq-tool", text: "關閉", onclick: closePanel })
      ]),
      ui.thread,
      el("div", { class: "qq-chips qq-quick" }, ["今天讀什麼", "我哪裡弱", "考我一題"].map(function (t) { return chip(t, function () { ask(t); }); })),
      form
    ]);
    ui.panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { closePanel(); } });
    root = el("div", { class: "qq", "data-companion": "qiaoqiao" }, [ui.panel, ui.bubble, ui.actor]);

    ui.bubble.addEventListener("animationend", endBubble);
    ui.figure.addEventListener("animationend", function (e) { if (/^qq-hop/.test(e.animationName)) { ui.figure.classList.remove("is-hop"); } });
    /* 只有插畫時：每 5 次呼吸（約 20 秒）換一個動作；會動的角色自己有待機動作 */
    ui.figure.addEventListener("animationiteration", function (e) {
      if (e.animationName !== "qq-breathe" || !ui.bubble.hidden || !ui.panel.hidden) { return; }
      idleTicks += 1;
      if (idleTicks >= 5) { pose(pick(IDLE_POSES)); }
    });
    enableDrag();
    document.body.appendChild(root);

    var Actor = AHS.QiaoqiaoModel3D || AHS.QiaoqiaoPuppet2D;
    actor3d = Actor ? Actor.create({
      onReady: function () { root.classList.add("is-live"); },
      onFail: function () { root.classList.remove("is-live"); actor3d = null; }
    }) : null;
    if (actor3d) {
      document.addEventListener("pointermove", function (e) {
        if (!actor3d || e.pointerType === "touch") { return; }
        var r = ui.actor.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.25);
        actor3d.lookAt(Math.max(-1, Math.min(1, dx / 360)), Math.max(-1, Math.min(1, dy / 320)));
      });
    }
    window.addEventListener("resize", function () {
      if (root.style.right) { moveTo(parseFloat(root.style.right), parseFloat(root.style.bottom)); }
    });
    /* 雲端紀錄讀回來後，還在畫面上的招呼改用最新的任務 */
    window.addEventListener("ahs:repository-pulled", function () {
      if (kind === "greet" && !ui.bubble.hidden) { ui.bubble.textContent = greeting(); }
    });
  }

  /* 考試作答中不出現 */
  function syncExam() {
    var exam = !!document.querySelector(EXAM_SELECTOR);
    if (exam === root.classList.contains("is-away")) { return; }
    root.classList.toggle("is-away", exam);
    if (exam) {
      ui.panel.hidden = true;
      ui.bubble.hidden = true;
      if (window.speechSynthesis) { window.speechSynthesis.cancel(); }
    }
  }

  /* start(active) — AppShell 每次建立都會呼叫；只建立一次。 */
  function start(active) {
    if (!el || root || !document.body || !AHS.Qiaoqiao) { return; }
    page = active || "home";
    document.body.classList.add("has-companion");
    build();
    pose("standing");
    var s = load();
    if (s.mini) { setMini(true, true); }
    if (s.at) { moveTo(s.at.right, s.at.bottom); }
    if (window.MutationObserver) {
      new window.MutationObserver(syncExam).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
    }
    var seen = s.seen || [];
    if (!s.greeted) {
      patch({ greeted: true, seen: seen.concat(page) });
      say(greeting(), { kind: "greet", pose: "wave" });
    } else if (seen.indexOf(page) === -1 && PAGE_TIPS[page]) {
      patch({ seen: seen.concat(page) });
      if (!s.mini) { say(PAGE_TIPS[page], { kind: "tip" }); }
    } else if (narrow()) { setMini(true, true); }
  }

  /* react(correct) — 練習作答後的反應 */
  function react(correct) {
    if (!root || root.classList.contains("is-away") || !ui.panel.hidden) { return; }
    root.classList.add("is-reacting");
    say(pick(correct ? PRAISE : COMFORT), { kind: "react", brief: true, pose: correct ? "thumbsUp" : "comfort" });
    if (correct) { replay(ui.figure, "is-hop"); }
  }

  return { start: start, react: react, takeAsk: takeAsk };
})();
