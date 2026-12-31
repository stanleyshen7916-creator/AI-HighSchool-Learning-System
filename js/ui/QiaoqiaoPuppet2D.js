/* js/ui/QiaoqiaoPuppet2D.js — 2026-12-31 平面動態版巧巧老師（不用 3D／WebGL）。
   把設定圖拆成身體、兩隻前臂、眼睛、嘴（assets/avatars/live/），用 2D canvas 逐格組合：
   呼吸、擺頭、眨眼、視線、對嘴、揮手、答對時舉雙手、側耳聽、思考、被拎起來。
   介面與 AHS.QiaoqiaoModel3D 相同：create({onReady,onFail}) -> {canvas,setPose,setMode,talk,hush,lookAt,carry}
   座標一律用原圖 887×1774。 */
window.AHS = window.AHS || {};
AHS.QiaoqiaoPuppet2D = (function () {
  "use strict";
  var W = 887, H = 1774;
  var VIEW_W = 960, VIEW_H = 1190; /* 只取到裙子：同樣大小的位置，臉大得多 */
  var ARM = {
    l: { file: "arm-l", x: 0, y: 640, w: 262, h: 330, px: 212, py: 655, side: 1 },
    r: { file: "arm-r", x: 625, y: 640, w: 262, h: 330, px: 668, py: 655, side: -1 }
  };
  var EYES = [{ file: "eye-l", cx: 398, cy: 204 }, { file: "eye-r", cx: 490, cy: 196 }];
  var MOUTH = { file: "mouth", cx: 448, cy: 263 };
  var HEAD_END = 420, NECK = 330;
  /* 各動作的目標：l／r 前臂角度（度，正值＝往外往上抬）、tilt 擺頭、nod 低頭 */
  var POSES = {
    standing: { l: 0, r: 0, tilt: 0, nod: 0 },
    wave: { l: 0, r: 128, tilt: -5, nod: 0, wave: 1 },
    pointing: { l: 0, r: 104, tilt: 4, nod: 0 },
    reading: { l: 26, r: 26, tilt: 3, nod: 7 },
    thumbsUp: { l: 118, r: 118, tilt: 0, nod: -4, wave: 0.5 },
    comfort: { l: 20, r: 20, tilt: 8, nod: 5 },
    listen: { l: 0, r: 0, tilt: 10, nod: 3 },
    think: { l: 0, r: 118, tilt: -9, nod: -5 },
    carry: { l: 95, r: 95, tilt: 0, nod: -6, wave: 1.4 }
  };

  function create(opts) {
    var canvas = document.createElement("canvas");
    canvas.className = "qq__canvas";
    canvas.setAttribute("aria-hidden", "true");
    if (!window.CanvasRenderingContext2D || !window.requestAnimationFrame) { return null; }
    var ctx = canvas.getContext("2d");
    if (!ctx) { return null; }
    var still = !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var img = {}, left = 0;
    var pose = "standing", mode = "", held = false;
    var now = { l: 0, r: 0, tilt: 0, nod: 0, gx: 0, gy: 0, mouth: 0 };
    var look = { x: 0, y: 0 }, talkUntil = 0, blinkAt = 1500, last = 0;

    ["body", ARM.l.file, ARM.r.file, EYES[0].file, EYES[1].file, MOUTH.file].forEach(function (name) {
      var im = new Image();
      left += 1;
      im.onload = function () { left -= 1; if (!left) { opts.onReady(); window.requestAnimationFrame(frame); } };
      im.onerror = function () { opts.onFail(); };
      im.src = AHS.Qiaoqiao.layer(name);
      img[name] = im;
    });

    /* 頭部以上往旁邊彎：越高位移越大，頭髮與脖子保持相連 */
    function bend(y) { var k = Math.max(0, (HEAD_END - y) / HEAD_END); return now.tilt * 5.2 * k * k * (3 - 2 * k); }
    function sink(y) { return now.nod * Math.max(0, Math.min(1, (HEAD_END - y) / (HEAD_END - NECK + 60))); }

    function drawBody() {
      var im = img.body, s = im.width / W, step = 4, y;
      for (y = 0; y < HEAD_END; y += step) {
        ctx.drawImage(im, 0, y * s, im.width, (step + 1.5) * s, bend(y), y + sink(y), W, step + 1.5);
      }
      ctx.drawImage(im, 0, HEAD_END * s, im.width, im.height - HEAD_END * s, 0, HEAD_END, W, H - HEAD_END);
    }

    function drawArm(a, deg) {
      ctx.save();
      ctx.translate(a.px, a.py);
      ctx.rotate(a.side * deg * Math.PI / 180);
      ctx.drawImage(img[a.file], a.x - a.px, a.y - a.py, a.w, a.h);
      ctx.restore();
    }

    /* 袖口內側：手舉起來時看到的是深色袖口，不是破洞 */
    function drawCuff(a) {
      ctx.save();
      ctx.translate(a.px - a.side * 10, a.py + 19);
      ctx.rotate(a.side * 34 * Math.PI / 180);
      ctx.fillStyle = "#211a18";
      ctx.beginPath(); ctx.ellipse(0, 0, 33, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    /* 手放下時從袖口伸出；舉高時手肘在袖子後面 */
    function drawSide(a, deg) {
      if (deg > 75) { drawArm(a, deg); drawCuff(a); } else { drawCuff(a); drawArm(a, deg); }
    }

    function drawFace(t) {
      var closing = t - blinkAt, open = 1;
      if (closing > 0) { open = Math.max(0.08, Math.abs(closing - 80) / 80); if (closing > 160) { open = 1; blinkAt = t + 1800 + Math.random() * 3200; } }
      if (still) { open = 1; }
      EYES.forEach(function (e) {
        var im = img[e.file], x = e.cx + bend(e.cy) + now.gx * 6, y = e.cy + sink(e.cy) + now.gy * 4;
        ctx.save(); ctx.translate(x, y + 8); ctx.scale(1, open);
        ctx.drawImage(im, -im.width / 2, -im.height / 2 - 8, im.width, im.height);
        ctx.restore();
      });
      var m = img[MOUTH.file], mx = MOUTH.cx + bend(MOUTH.cy) + now.gx * 6, my = MOUTH.cy + sink(MOUTH.cy) + now.gy * 4;
      if (now.mouth < 0.12) { ctx.drawImage(m, mx - m.width / 2, my - m.height / 2); return; }
      var w = 21 - now.mouth * 4, h = 4 + now.mouth * 13;
      ctx.beginPath();
      ctx.moveTo(mx - w, my - 1);
      ctx.quadraticCurveTo(mx, my + 3, mx + w, my - 1);
      ctx.quadraticCurveTo(mx + w * 0.7, my + h, mx, my + h);
      ctx.quadraticCurveTo(mx - w * 0.7, my + h, mx - w, my - 1);
      ctx.fillStyle = "#8c3b36"; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "#e88a80"; ctx.beginPath(); ctx.ellipse(mx, my + h, w * 0.65, h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "#c9706a"; ctx.lineWidth = 2; ctx.stroke();
    }

    function frame(t) {
      window.requestAnimationFrame(frame);
      if (!canvas.clientWidth || t - last < 30) { return; } /* 約 30 fps，看不見時不畫 */
      var dt = Math.min(0.1, (t - last) / 1000); last = t;
      var p = POSES[held ? "carry" : mode || pose] || POSES.standing, k = still ? 1 : 1 - Math.exp(-dt * 7);
      var talking = t < talkUntil, idle = still ? 0 : 1;
      var beat = Math.sin(t / 95), slow = Math.sin(t / 1500);
      var swing = idle * (p.wave ? beat * 17 * p.wave : slow * 2);
      var gesture = idle * (talking && !p.wave ? 10 + Math.sin(t / 330) * 12 : 0);
      var goal = {
        l: p.l + (p.l > 40 ? swing : slow * 2 * idle) + gesture * 0.7,
        r: p.r + (p.r > 40 ? swing : slow * 2 * idle) + gesture,
        tilt: p.tilt + idle * (slow * 1.6 + (talking ? Math.sin(t / 420) * 2.5 : 0)) + look.x * 5,
        nod: p.nod + idle * (talking ? Math.sin(t / 260) * 3 : 0) + look.y * 4,
        gx: mode === "think" ? 0.9 : look.x, gy: mode === "think" ? -1 : look.y,
        mouth: talking ? Math.abs(Math.sin(t / 88) * 0.7 + Math.sin(t / 53) * 0.4) : 0
      };
      Object.keys(goal).forEach(function (n) { now[n] += (goal[n] - now[n]) * (n === "mouth" ? Math.min(1, k * 2.5) : k); });

      var dpr = Math.min(2, window.devicePixelRatio || 1), cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (canvas.width !== Math.round(cw * dpr)) { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
      var s = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H), breathe = 1 + idle * Math.sin(t / 640) * 0.004;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(s, 0, 0, s * breathe, canvas.width / 2 - W / 2 * s, canvas.height - VIEW_H * s * breathe);
      drawSide(ARM.l, now.l);
      drawSide(ARM.r, now.r);
      drawBody();
      drawFace(t);
    }

    return {
      canvas: canvas,
      setPose: function (key) { pose = key; },
      setMode: function (m) { mode = m; },
      talk: function (ms) { talkUntil = window.performance.now() + ms; },
      hush: function () { talkUntil = 0; },
      lookAt: function (x, y) { look.x = x; look.y = y; },
      carry: function (on) { held = on; }
    };
  }

  return { create: create };
})();
