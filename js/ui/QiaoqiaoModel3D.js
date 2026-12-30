/* js/ui/QiaoqiaoModel3D.js — 2026-12-30 巧巧老師的 3D 全身模型（WebGL，無外部程式庫）。
   造型依 assets/avatars/ 的核定插畫：棕色長捲髮、深色西裝外套、白上衣、項鍊、棕色窄裙；
   另加 AI 助理的元素：會發光的耳機、腳下的光環、全像平板。
   動作不是播放固定影片：手臂、頭、身體都用彈簧追目標，頭髮跟著慣性擺動；
   臉是每格重畫的貼圖（眼神、眨眼、眉毛、嘴型）。
   create({ onReady, onFail }) -> { canvas, setPose, setMode, lookAt, talk, hush, carry }，
   不支援 WebGL 或減少動態效果時回傳 null，由 AHS.QiaoqiaoCompanion 顯示原本的插畫。 */
window.AHS = window.AHS || {};
AHS.QiaoqiaoModel3D = (function () {
  "use strict";

  var T = AHS.Toon3D;
  var mul = T.mul, move = T.move, scale = T.scale, rotX = T.rotX, rotY = T.rotY, rotZ = T.rotZ,
    chain = T.chain, about = T.about, mix = T.mix, smooth = T.smooth, Mesh = T.Mesh;

  var SKIN = [1.0, 0.84, 0.72], HAIR = [0.40, 0.21, 0.11], HAIR_LIGHT = [0.66, 0.39, 0.21], HAIR_DARK = [0.25, 0.12, 0.07];
  var JACKET = [0.25, 0.19, 0.19], SHIRT = [1.0, 0.98, 0.94], SKIRT = [0.43, 0.27, 0.19], SHOE = [0.20, 0.13, 0.12];
  var WHITE = [0.95, 0.97, 1.0], GOLD = [0.96, 0.76, 0.36], GLOW = [2, 2, 2];

  var B = { hip: 0, chest: 1, head: 2, upperL: 3, foreL: 4, upperR: 5, foreR: 6, hair1: 7, hair2: 8 };
  var SIDES = [-1, 1]; /* -1＝畫面左手，1＝畫面右手 */
  var UPPER = 0.26, FORE = 0.25;
  var SHOULDER = [0.225, 1.34, 0], ARM = [0.76, -0.65, 0];
  var NECK = [0, 1.47, 0], WAIST = [0, 1.0, 0], HAIR1 = [0, 1.80, -0.1], HAIR2 = [0, 1.32, -0.05];

  /* ---- 向量 -------------------------------------------------------------- */
  function unit(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function flip(v, side) { return [v[0] * side, v[1], v[2]]; }
  /* 把方向 a 轉到方向 b 的最短旋轉 */
  function swing(a, b) {
    var v = cross(a, b), c = dot(a, b), k = 1 / Math.max(0.02, 1 + c);
    return new Float32Array([
      v[0] * v[0] * k + c, v[0] * v[1] * k + v[2], v[0] * v[2] * k - v[1], 0,
      v[1] * v[0] * k - v[2], v[1] * v[1] * k + c, v[1] * v[2] * k + v[0], 0,
      v[2] * v[0] * k + v[1], v[2] * v[1] * k - v[0], v[2] * v[2] * k + c, 0, 0, 0, 0, 1]);
  }
  /* y 軸朝 up、z 軸盡量朝 front 的座標系，放在 p */
  function frame(p, up, front) {
    var y = unit(up), x = unit(cross(y, front)), z = cross(x, y);
    return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]);
  }

  /* ---- 建模 -------------------------------------------------------------- */
  function weigh(blobs, q) {
    var w = [0, 0, 0, 0, 0, 0, 0, 0, 0], total = 0;
    blobs.forEach(function (b) { var e = Math.exp(-26 * T.blobDistance(b, q[0], q[1], q[2])); w[b[2]] += e; total += e; });
    return w.map(function (v) { return v / total; });
  }
  /* blobs：[中心, 半徑, 骨頭]；carve(x,y,z) < 0 的地方挖掉 */
  function sculpt(mesh, blobs, step, color, carve, weights) {
    var solid = T.fieldOf(blobs, 30);
    var field = carve ? function (x, y, z) { return Math.max(solid(x, y, z), -carve(x, y, z)); } : solid;
    var lo = [9, 9, 9], hi = [-9, -9, -9];
    blobs.forEach(function (b) {
      for (var a = 0; a < 3; a += 1) { lo[a] = Math.min(lo[a], b[0][a] - b[1][a] - 0.09); hi[a] = Math.max(hi[a], b[0][a] + b[1][a] + 0.09); }
    });
    T.surface(mesh, field, lo, hi, step, function (q) {
      return mesh.vertex(q, T.normal(field, q), typeof color === "function" ? color(q) : color, weights ? weights(q) : weigh(blobs, q));
    });
  }
  function ball(mesh, p, r, col, bone, seg) { mesh.ball(chain(move(p[0], p[1], p[2]), scale(r[0], r[1], r[2])), col, bone, seg || 12); }

  /* 沿路徑 path(0~1) 的圓管 */
  function tube(mesh, path, radius, seg, col, bone) {
    var base = mesh.n, S = 8;
    for (var i = 0; i <= seg; i += 1) {
      var p = path(i / seg), d = unit(add(path(Math.min(1, (i + 0.5) / seg)), path(Math.max(0, (i - 0.5) / seg)), -1));
      var u = unit(cross(d, [0, 0.1, 1])), v = cross(d, u);
      for (var k = 0; k <= S; k += 1) {
        var a = 2 * Math.PI * k / S, n = add(u.map(function (x) { return x * Math.cos(a); }), v, Math.sin(a));
        mesh.vertex(add(p, n, radius), n, col, bone);
        if (i < seg && k < S) { var q = base + i * (S + 1) + k; mesh.i.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1); }
      }
    }
  }

  function armBlobs(from, to, r0, r1, grow) {
    var out = [];
    SIDES.forEach(function (s) {
      var a = flip(ARM, s), p = flip(SHOULDER, s), bones = s < 0 ? [B.upperL, B.foreL] : [B.upperR, B.foreR];
      for (var i = 0; i <= 8; i += 1) {
        var d = from + (to - from) * i / 8, r = r0 + (r1 - r0) * i / 8 + grow;
        out.push([add(p, a, d), [r, r, r], bones[d < UPPER ? 0 : 1]]);
      }
    });
    return out;
  }

  /* 頭與脖子；臉用貼圖 */
  function buildHead() {
    var m = new Mesh();
    sculpt(m, [
      [[0, 1.89, 0], [0.395, 0.40, 0.37], B.head],
      [[0, 1.71, 0.075], [0.275, 0.215, 0.27], B.head],
      [[-0.385, 1.80, 0], [0.06, 0.09, 0.05], B.head], [[0.385, 1.80, 0], [0.06, 0.09, 0.05], B.head]
    ], 0.034, SKIN, null, function () { return B.head; });
    return m;
  }

  /* 瀏海邊緣：旁分在偏右，往兩側垂下 */
  function hairline(x) { return 2.13 - 0.85 * Math.pow(Math.abs(x - 0.09), 1.35); }
  function buildHair() {
    var m = new Mesh(), blobs = [
      [[0, 1.965, -0.045], [0.475, 0.455, 0.45], B.head],
      [[0, 1.70, -0.24], [0.45, 0.42, 0.24], B.head],
      [[0, 1.36, -0.26], [0.40, 0.34, 0.15], B.head]
    ];
    /* 披到胸前與背後的長捲髮：一節一節左右彎，髮尾變細 */
    [[-0.39, 0.10, 0.105, 1.02, 0], [-0.42, -0.10, 0.12, 0.92, 1.3], [-0.22, -0.30, 0.13, 0.86, 2.1], [0.02, -0.32, 0.13, 0.84, 0.4],
      [0.24, -0.30, 0.13, 0.87, 3.0], [0.42, -0.10, 0.12, 0.92, 4.2], [0.39, 0.10, 0.105, 1.02, 3.1]].forEach(function (k) {
      for (var i = 0; i <= 11; i += 1) {
        var t = i / 11, y = 1.90 + (k[3] - 1.90) * t, r = k[2] * (0.72 + 0.35 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * (1 - 0.72 * smooth(0.72, 1, t));
        var curl = 0.062 * Math.sin(t * 11 + k[4]) * smooth(0.25, 0.7, t);
        blobs.push([[k[0] * (1 - 0.20 * t) + curl, y, k[1] + (k[1] > 0 ? 0.10 * smooth(0.3, 0.75, t) : 0) + curl * 0.6], [r, 0.085, r * 0.8], B.head]);
      }
    });
    function face(x, y, z) {
      var side = Math.abs(x) - (0.335 - 0.10 * smooth(1.75, 1.45, y));
      return Math.max(y - hairline(x), side, 0.06 - z, 1.36 - y);
    }
    function color(q) {
      var a = Math.atan2(q[0], q[2] + 0.1);
      var strand = Math.sin(a * 17 + Math.sin(q[1] * 7) * 1.4) * 0.5 + 0.5;
      var c = mix(HAIR, HAIR_DARK, smooth(0.62, 0.95, strand) * 0.75);
      var ring = smooth(0.11, 0.0, Math.abs(q[1] - 2.17 + 0.05 * Math.sin(a * 9)));
      c = mix(c, HAIR_LIGHT, ring * 0.75 * smooth(0.0, 0.25, q[2]));
      return mix(c, HAIR_LIGHT, 0.45 * smooth(1.5, 0.95, q[1]) * (1 - strand));
    }
    sculpt(m, blobs, 0.034, color, face, function (q) {
      var low = smooth(1.62, 1.36, q[1]), tip = smooth(1.30, 1.02, q[1]);
      return [0, 0, 1 - low, 0, 0, 0, 0, low * (1 - tip), low * tip];
    });
    /* 額前兩撮翹起的髮絲 */
    m.ball(chain(move(0.16, 2.40, 0.02), rotZ(-1.0), scale(0.022, 0.10, 0.03)), HAIR, B.head, 8);
    m.ball(chain(move(0.04, 2.42, -0.03), rotZ(0.7), scale(0.018, 0.08, 0.025)), HAIR, B.head, 8);
    return m;
  }

  function buildBody() {
    var m = new Mesh();
    var torso = [
      [[0, 1.27, 0], [0.205, 0.15, 0.125], B.chest], [[0, 1.12, 0.005], [0.165, 0.16, 0.115], B.chest],
      [[0, 1.19, 0.055], [0.15, 0.09, 0.10], B.chest], [[0, 0.97, 0], [0.20, 0.12, 0.145], B.hip]
    ];
    /* 皮膚與白上衣 */
    sculpt(m, torso.concat([[[0, 1.46, 0.0], [0.072, 0.14, 0.072], B.chest]], armBlobs(0.0, UPPER + FORE, 0.062, 0.044, 0)), 0.032, function (q) {
      return Math.abs(q[0]) < 0.2 && q[1] < 1.335 + 0.9 * q[0] * q[0] ? SHIRT : SKIN;
    });
    /* 西裝外套：比身體大一圈，前面敞開 */
    var coat = torso.slice(0, 3).map(function (b) { return [b[0], [b[1][0] + 0.03, b[1][1] + 0.02, b[1][2] + 0.03], b[2]]; });
    coat.push([[0, 0.96, 0], [0.245, 0.12, 0.185], B.hip]);
    sculpt(m, coat.concat(armBlobs(0.01, UPPER + 0.13, 0.070, 0.066, 0.012)), 0.03, JACKET, function (x, y, z) {
      var open = 0.045 + 0.30 * Math.max(0, y - 1.02) + 0.5 * Math.max(0, 0.98 - y);
      return Math.min(Math.max(Math.abs(x) - open, 0.02 - z), Math.max(1.39 - y, Math.abs(x) - 0.12), y - 0.885);
    });
    /* 窄裙 */
    sculpt(m, [[[0, 0.92, 0], [0.225, 0.10, 0.17], B.hip], [[0, 0.78, 0], [0.245, 0.14, 0.18], B.hip], [[0, 0.64, 0], [0.225, 0.13, 0.165], B.hip]],
      0.034, function (q) { return mix(SKIRT, [0.30, 0.18, 0.13], smooth(0.86, 0.93, q[1])); }, function (x, y) { return y - 0.575; });
    SIDES.forEach(function (s) {
      /* 翻領、袖口反摺 */
      m.ball(chain(move(s * 0.108, 1.225, 0.158), rotZ(-s * 0.30), rotX(-0.12), scale(0.030, 0.125, 0.010)), mix(JACKET, [1, 1, 1], 0.13), B.chest, 12);
      var cuff = add(flip(SHOULDER, s), flip(ARM, s), UPPER + 0.135);
      m.ball(chain(move(cuff[0], cuff[1], cuff[2]), rotZ(s * 0.863), scale(0.079, 0.024, 0.079)), mix(JACKET, [1, 1, 1], 0.14), s < 0 ? B.foreL : B.foreR, 14);
    });
    ball(m, [0, 1.005, 0.178], [0.018, 0.018, 0.012], GOLD, B.hip, 8);
    for (var i = -7; i <= 7; i += 1) { ball(m, [i * 0.0135, 1.325 + i * i * 0.0014, 0.128 - i * i * 0.0011], [0.0085, 0.0085, 0.0085], GOLD, B.chest, 6); }
    ball(m, [0, 1.30, 0.142], [0.017, 0.02, 0.012], GOLD, B.chest, 8);
    return m;
  }

  /* 腿：左腿綁 upperL、右腿綁 upperR（借用骨頭編號，另外給矩陣） */
  function buildLegs() {
    var m = new Mesh();
    SIDES.forEach(function (s) {
      var bone = s < 0 ? B.upperL : B.upperR, x = s * 0.105;
      ball(m, [x, 0.50, 0], [0.082, 0.24, 0.085], SKIN, bone, 14);
      ball(m, [x, 0.27, -0.005], [0.066, 0.20, 0.070], SKIN, bone, 14);
      ball(m, [x, 0.085, 0.045], [0.070, 0.060, 0.125], SHOE, bone, 14);
      ball(m, [x, 0.045, -0.055], [0.030, 0.050, 0.030], SHOE, bone, 8);
    });
    return m;
  }

  /* 手：原點在手腕、手指朝 +y、掌心朝 +z、拇指在 -side 那一側 */
  var FINGERS = {
    relax: [[0.09, 0.4], [0.03, 0.4], [-0.03, 0.45], [-0.09, 0.5]],
    open: [[0.42, 0], [0.13, 0], [-0.13, 0], [-0.42, 0]],
    point: [[0.03, 0], [0.0, 2.5], [-0.0, 2.5], [-0.0, 2.5]],
    thumb: [[0, 2.5], [0, 2.5], [0, 2.5], [0, 2.5]]
  };
  function buildHand(shape, side) {
    var m = new Mesh(), t = -side;
    m.ball(chain(move(0, 0.052, 0), scale(0.050, 0.062, 0.028)), SKIN, 0, 12);
    FINGERS[shape].forEach(function (f, i) {
      var curled = f[1] > 1, len = curled ? 0.030 : (i === 3 ? 0.038 : 0.046);
      m.ball(chain(move(t * (0.033 - i * 0.022), 0.098, 0), rotZ(-t * f[0]), rotX(f[1]), move(0, len * 0.8, 0), scale(0.0145, len, 0.0145)), SKIN, 0, 8);
    });
    m.ball(chain(move(t * 0.040, 0.040, 0.008), rotZ(-t * (shape === "thumb" ? 1.45 : shape === "open" ? 0.95 : 0.5)), move(0, 0.036, 0), scale(0.017, 0.046, 0.017)), SKIN, 0, 8);
    return m;
  }

  /* 耳機：細頭帶、耳罩、麥克風；發光的部分另一組 */
  function buildHeadset(lights) {
    var m = new Mesh();
    tube(m, function (t) { var a = Math.PI * t; return [Math.cos(a) * 0.500, 1.89 + Math.sin(a) * 0.548, -0.03]; }, 0.024, 36, WHITE, B.head);
    SIDES.forEach(function (s) {
      ball(m, [s * 0.505, 1.86, 0.0], [0.052, 0.115, 0.115], WHITE, B.head, 16);
      var disc = chain(move(s * 0.558, 1.86, 0), rotZ(-s * Math.PI / 2));
      ringMesh(lights, disc, 0.055, 0.085, 28, B.head);
      lights.ball(chain(disc, scale(0.028, 0.012, 0.028)), GLOW, B.head, 10);
      /* 耳環 */
      ball(m, [s * 0.40, 1.655, 0.10], [0.022, 0.030, 0.022], GOLD, B.head, 8);
    });
    tube(m, function (t) { return [-0.52 + 0.20 * t * t, 1.79 - 0.15 * t, 0.08 + 0.33 * t]; }, 0.011, 12, WHITE, B.head);
    ball(lights, [-0.31, 1.637, 0.42], [0.024, 0.020, 0.024], GLOW, B.head, 8);
    return m;
  }

  /* 平放的圓環（局部座標 y 為法線）；gap 為缺口數 */
  function ringMesh(m, at, r0, r1, seg, bone, gap) {
    for (var i = 0; i < seg; i += 1) {
      if (gap && i % gap === 0) { continue; }
      var base = m.n;
      [[r0, i], [r1, i], [r0, i + 1], [r1, i + 1]].forEach(function (k) {
        var a = 2 * Math.PI * k[1] / seg;
        m.place(at, [Math.cos(a) * k[0], 0, Math.sin(a) * k[0]], [0, 1, 0], GLOW, bone);
      });
      m.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  function slab(m, w, h, y0, z, col) {
    var base = m.n;
    [[-w, y0], [w, y0], [-w, y0 + h], [w, y0 + h]].forEach(function (p) { m.vertex([p[0], p[1], z], [0, 0, 1], col, 0); });
    m.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }

  /* ---- 臉（256×256，每格重畫）---------------------------------------------- */
  var FACE = [0, 1.83, 0.86, 0.86];
  var MOUTHS = { rest: [16, 0], a: [18, 23], i: [21, 10], u: [9, 13], e: [18, 15], o: [13, 20], grin: [24, 21], small: [7, 0], oh: [8, 12] };

  function paintFace(c, f) {
    c.clearRect(0, 0, 256, 256);
    c.lineCap = "round";
    c.lineJoin = "round";
    SIDES.forEach(function (s) {
      var x = 128 + s * 50, y = 134;
      c.fillStyle = "rgba(255,120,110," + (0.16 + f.blush * 0.34) + ")";
      c.beginPath(); c.ellipse(128 + s * 74, 167, 17, 10, 0, 0, 7); c.fill();
      c.strokeStyle = "#4a2715";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x - s * 22, y - 45 - f.brow * 8 - f.sad * 9);
      c.quadraticCurveTo(x + s * 2, y - 53 - f.brow * 9, x + s * 24, y - 42 - f.brow * 6 + f.sad * 5);
      c.stroke();
      var open = s === 1 && f.wink ? 0 : f.open;
      c.strokeStyle = "#2b130b";
      if (f.joy > 0.5 || open < 0.12) {
        /* 笑瞇的眼睛往上彎，眨眼往下彎 */
        var up = f.joy > 0.5 || f.wink ? -15 : 6;
        c.lineWidth = 7;
        c.beginPath(); c.moveTo(x - 23, y + 4); c.quadraticCurveTo(x, y + 4 + up * 1.6, x + 23, y + 4); c.stroke();
        return;
      }
      var h = 31 * open;
      c.save();
      c.beginPath(); c.ellipse(x, y, 25, h, 0, 0, 7); c.fillStyle = "#fffdfa"; c.fill(); c.clip();
      var ix = x + f.look[0] * 8, iy = y + 1 + f.look[1] * 7, g = c.createLinearGradient(0, iy - 27, 0, iy + 28);
      g.addColorStop(0, "#2a0f07"); g.addColorStop(0.55, "#6b3417"); g.addColorStop(1, "#c5793b");
      c.fillStyle = g;
      c.beginPath(); c.ellipse(ix, iy, 22, 28, 0, 0, 7); c.fill();
      c.fillStyle = "#1a0804";
      c.beginPath(); c.ellipse(ix, iy, 9 * f.pupil, 12 * f.pupil, 0, 0, 7); c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath(); c.ellipse(ix - 7, iy - 11, 8, 9.5, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(ix + 8, iy + 11, 4.5, 5, 0, 0, 7); c.fill();
      c.fillStyle = "rgba(43,19,11,0.22)";
      c.fillRect(x - 26, y - h - 2, 52, 9);
      c.restore();
      c.lineWidth = 7;
      c.beginPath(); c.ellipse(x, y, 24, h, 0, Math.PI * 1.04, Math.PI * 1.96); c.stroke();
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(x + s * 23, y - h * 0.35); c.lineTo(x + s * 32, y - h * 0.62); c.stroke();
      c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, y, 22, h, 0, Math.PI * 0.25, Math.PI * 0.75); c.stroke();
    });
    c.strokeStyle = "rgba(190,105,75,0.75)";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(126, 164); c.quadraticCurveTo(129, 167, 132, 164); c.stroke();
    var w = f.mouth[0], m = f.mouth[1], my = 184;
    c.strokeStyle = "#8c3a2c";
    c.lineWidth = 4;
    if (m < 2.5) {
      c.beginPath(); c.moveTo(128 - w, my); c.quadraticCurveTo(128, my + 9 - f.sad * 13, 128 + w, my); c.stroke();
      return;
    }
    c.beginPath();
    c.moveTo(128 - w, my - 2);
    c.quadraticCurveTo(128, my + 2 - (w < 13 ? m * 0.6 : 0), 128 + w, my - 2);
    c.quadraticCurveTo(128 + w * 0.85, my + m, 128, my + m);
    c.quadraticCurveTo(128 - w * 0.85, my + m, 128 - w, my - 2);
    c.closePath();
    c.fillStyle = "#8f2d2b"; c.fill();
    c.save(); c.clip();
    c.fillStyle = "#f28b84"; c.beginPath(); c.ellipse(128, my + m + 2, w * 0.7, m * 0.5, 0, 0, 7); c.fill();
    if (w > 14) { c.fillStyle = "#ffffff"; c.fillRect(128 - w, my - 6, w * 2, 8 + m * 0.12); }
    c.restore();
    c.stroke();
  }

  /* ---- 動作庫：畫面右手的方向；左手自動鏡射。[上臂, 前臂, 掌心, 手勢] --------------- */
  var ARMS = {
    rest: [[0.34, -0.93, 0.06], [0.16, -0.95, 0.24], [-1, 0, 0.3], "relax"],
    hip: [[0.80, -0.56, -0.22], [-0.68, -0.62, 0.40], [-0.4, 0.5, -0.8], "relax"],
    wave: [[0.86, -0.18, 0.55], [0.42, 0.86, 0.30], [0, 0, 1], "open"],
    raise: [[0.78, -0.36, 0.62], [0.34, 0.84, 0.44], [0, 0, 1], "point"],
    thumb: [[0.62, -0.50, 0.70], [0.06, 0.46, 0.86], [-1, 0, 0], "thumb"],
    chin: [[0.42, -0.62, 0.66], [-0.62, 0.72, 0.30], [-0.3, 0, -1], "point"],
    ear: [[0.93, 0.02, 0.45], [0.16, 0.97, 0.06], [-0.75, 0, 0.6], "open"],
    hold: [[0.42, -0.80, 0.44], [-0.36, 0.18, 0.92], [-0.6, 0.8, 0], "relax"],
    offer: [[0.62, -0.68, 0.40], [0.52, 0.30, 0.80], [0, 0.95, -0.3], "open"],
    offerUp: [[0.74, -0.42, 0.62], [0.44, 0.72, 0.54], [-0.3, 0.3, 0.9], "open"],
    tap: [[0.46, -0.74, 0.50], [-0.05, 0.46, 0.88], [-0.2, -0.9, 0.3], "point"],
    cheer: [[0.90, 0.42, 0.35], [0.22, 0.97, 0.12], [0, 0, 1], "open"],
    clasp: [[0.36, -0.86, 0.38], [-0.70, 0.30, 0.64], [-0.8, 0, -0.5], "relax"],
    behind: [[0.52, -0.80, -0.32], [-0.36, -0.86, -0.36], [0, 0, 1], "relax"],
    float: [[0.93, 0.18, 0.05], [0.88, 0.42, 0.10], [0, -1, 0.2], "open"]
  };
  /* [左手, 右手, 身體側傾, 頭側傾] */
  var POSES = {
    standing: ["hip", "rest", 0.03, -0.05], wave: ["wave", "rest", -0.05, 0.10], pointing: ["raise", "hip", -0.03, 0.06],
    reading: ["hold", "hold", 0, 0.05], thumbsUp: ["thumb", "hip", 0.04, -0.10], think: ["chin", "clasp", 0.05, 0.14],
    listen: ["ear", "rest", 0.08, 0.17], cheer: ["cheer", "cheer", 0, 0], carried: ["float", "float", 0, 0.08],
    clasp: ["clasp", "clasp", 0, 0.08], comfort: ["clasp", "offer", 0.05, 0.14], stretch: ["cheer", "cheer", 0.10, 0.12], behind: ["behind", "behind", 0.03, -0.12], fix: ["rest", "ear", -0.05, -0.12]
  };
  var TALKING = [["offer", "rest"], ["offer", "offer"], ["raise", "rest"], ["rest", "offerUp"], ["offerUp", "offer"], ["tap", "hip"], ["hip", "offer"]];
  var IDLE = ["standing", "behind", "clasp", "fix", "stretch", "standing"];
  var LIGHTS = { idle: [0.25, 0.70, 1.0], listen: [0.20, 0.92, 0.58], think: [0.72, 0.45, 1.0], talk: [0.10, 0.85, 1.0], joy: [1.0, 0.72, 0.18] };

  /* 所有網格；測試也用這個檢查 */
  function build() {
    var lights = new Mesh(), holo = new Mesh(), text = new Mesh(), disc = new Mesh(), ticks = new Mesh(), orb = new Mesh(), bars = [new Mesh(), new Mesh(), new Mesh()];
    var out = { head: buildHead(), hair: buildHair(), body: buildBody(), legs: buildLegs(), headset: buildHeadset(lights), lights: lights };
    Object.keys(FINGERS).forEach(function (k) { out[k + "L"] = buildHand(k, -1); out[k + "R"] = buildHand(k, 1); });
    slab(holo, 0.21, 0.27, 0, 0, GLOW);
    [0.215, 0.17, 0.125, 0.08, 0.035].forEach(function (y, i) { slab(text, 0.165 - (i % 3) * 0.03, 0.018, y, 0.004, WHITE); });
    ringMesh(disc, move(0, 0, 0), 0.47, 0.50, 64, 0);
    ringMesh(disc, move(0, 0, 0), 0.0, 0.30, 40, 0);
    ringMesh(ticks, move(0, 0, 0), 0.54, 0.59, 48, 0, 4);
    for (var i = 0; i < 36; i += 1) {
      var a = 2 * Math.PI * i / 36;
      bars[(i * 2) % 3 === 0 ? 0 : i % 2 + 1].ball(chain(move(Math.cos(a) * 0.60, 0.5, Math.sin(a) * 0.60), scale(0.012, 0.5, 0.012)), GLOW, 0, 6);
    }
    orb.ball(scale(1, 1, 1), GLOW, 0, 14);
    out.holo = holo; out.text = text; out.disc = disc; out.ticks = ticks; out.orb = orb;
    bars.forEach(function (b, k) { out["bar" + k] = b; });
    return out;
  }

  /* ---- 執行 -------------------------------------------------------------- */
  function Spring(v) { this.x = v; this.v = 0; }
  Spring.prototype.to = function (goal, dt, k, d) {
    /* 切成小步計算：畫面掉格時彈簧才不會發散 */
    var n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (var i = 0; i < n; i += 1) {
      this.v += ((goal - this.x) * k - this.v * d) * h;
      this.x += this.v * h;
    }
    return this.x;
  };

  function create(opts) {
    if (typeof window.WebGLRenderingContext === "undefined" || !T) { return null; }
    if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return null; }
    var canvas = document.createElement("canvas");
    canvas.className = "qq__canvas";
    canvas.width = 320;
    canvas.height = 420;
    canvas.setAttribute("aria-hidden", "true");
    var pen = T.renderer(canvas);
    if (!pen) { return null; }

    var sheet = document.createElement("canvas");
    sheet.width = sheet.height = 256;
    var ink = sheet.getContext("2d");

    var parts = null, dead = false, last = 0, tooSlow = T.slowGuard();
    var pose = "standing", poseAt = 0, mode = "", carried = false, idle = "standing", nextIdle = 6000;
    var aim = [0, 0], talkFrom = 0, talkUntil = 0, words = "", spinAt = -9999, hopAt = -9999;
    var blinkAt = -1000, nextBlink = 1200, glanceUntil = 0, glance = [0, 0], nextGlance = 2500;
    var light = LIGHTS.idle.slice(), mouth = [15, 0], face = { open: 1, brow: 0, sad: 0, joy: 0, blush: 0, pupil: 1 };
    var S = {};
    function spring(name, goal, dt, k, d) {
      if (!S[name]) { S[name] = new Spring(goal); }
      return S[name].to(goal, dt, k || 90, d || 13);
    }
    function vec(name, goal, dt, k, d) { return unit(goal.map(function (g, i) { return spring(name + i, g, dt, k, d); })); }

    /* 目前要擺的姿勢 */
    function posture(now, talking) {
      if (carried) { return POSES.carried; }
      if (mode === "think" || mode === "listen") { return POSES[mode]; }
      if (now - hopAt < 1300) { return POSES.cheer; }
      if (pose === "wave" && now - poseAt < 2600) { return POSES.wave; }
      if (talking && pose !== "reading" && pose !== "thumbsUp") {
        var beat = TALKING[Math.floor((now - talkFrom) / 1150) % TALKING.length];
        return [beat[0], beat[1], Math.sin(now / 620) * 0.04, Math.sin(now / 480) * 0.09];
      }
      if (pose === "standing" || pose === "wave") {
        if (now > nextIdle) { idle = IDLE[Math.floor(Math.random() * IDLE.length)]; nextIdle = now + (idle === "standing" ? 5000 : 2600) + Math.random() * 2500; }
        return POSES[idle];
      }
      /* 說完話後手不要一直舉著 */
      if (now - Math.max(poseAt, talkUntil) > (pose === "reading" ? 9000 : 2500)) { pose = "standing"; }
      return POSES[pose];
    }

    function expression(now, dt, talking, dizzy) {
      var joy = now - hopAt < 1300 || (pose === "thumbsUp" && now - poseAt < 2200 && !talking);
      var want = { open: 1, brow: 0, sad: 0, joy: joy ? 1 : 0, blush: joy || pose === "wave" ? 1 : 0.2, pupil: 1 };
      var shape = MOUTHS.rest;
      if (joy) { shape = MOUTHS.grin; want.brow = 0.6; }
      else if (dizzy) { want.brow = 1; want.open = 1.1; want.pupil = 0.65; shape = MOUTHS.oh; }
      else if (mode === "think") { want.brow = 0.7; shape = MOUTHS.small; }
      else if (mode === "listen") { want.brow = 0.8; want.pupil = 1.15; }
      else if (pose === "comfort") { want.sad = 0.7; }
      if (talking) {
        /* 依文字逐字換嘴型，標點停頓 */
        var ch = words.charAt(Math.floor((now - talkFrom) / 135) % Math.max(1, words.length));
        shape = /[，。！？、：；\s]/.test(ch) ? MOUTHS.rest : [MOUTHS.a, MOUTHS.i, MOUTHS.u, MOUTHS.e, MOUTHS.o][(ch.charCodeAt(0) || 0) % 5];
        want.brow += 0.35 + 0.35 * Math.sin(now / 420);
      }
      var ease = Math.min(1, dt * 12);
      Object.keys(want).forEach(function (k) { face[k] += (want[k] - face[k]) * ease; });
      mouth = mouth.map(function (v, i) { return v + (shape[i] - v) * Math.min(1, dt * 24); });
      if (now > nextBlink) { blinkAt = now; nextBlink = now + (Math.random() < 0.2 ? 260 : 1700 + Math.random() * 2800); }
      if (now > nextGlance) { glance = [Math.random() * 1.6 - 0.8, Math.random() * 0.8 - 0.4]; glanceUntil = now + 900; nextGlance = now + 3500 + Math.random() * 4000; }
      var eye = now < glanceUntil && !talking ? glance : aim;
      if (mode === "think") { eye = [0.7 * Math.sin(now / 900), -0.85]; }
      if (pose === "reading" && !talking) { eye = [Math.sin(now / 380) * 0.6, 0.8]; }
      var look = [spring("eyeX", eye[0], dt, 260, 26), spring("eyeY", eye[1], dt, 260, 26)];
      paintFace(ink, {
        open: face.open * Math.min(1, Math.abs(now - blinkAt - 80) / 80), brow: face.brow, sad: face.sad, joy: face.joy, blush: face.blush, pupil: face.pupil,
        wink: pose === "thumbsUp" && !joy && now - poseAt < 3400, look: [Math.max(-1, Math.min(1, look[0])), Math.max(-1, Math.min(1, look[1]))], mouth: mouth
      });
      pen.face(sheet);
      return eye;
    }

    function paint(now, dt) {
      var t = now / 1000, talking = now < talkUntil;
      var P = posture(now, talking);
      var spin = Math.min(1, Math.max(0, (now - spinAt) / 850)), hopT = (now - hopAt) / 1300;
      var hop = hopT >= 0 && hopT < 1 ? Math.abs(Math.sin(hopT * Math.PI * 2)) : 0;
      var eye = expression(now, dt, talking, carried);

      var name = mode || (hop ? "joy" : talking ? "talk" : "idle");
      light = mix(light, LIGHTS[name], Math.min(1, dt * 6));
      var pulse = 0.82 + 0.18 * Math.sin(t * (mode === "think" ? 7 : talking ? 11 : 2.2));
      var glow = light.map(function (v) { return v * pulse; });

      /* 身體 */
      var turnTo = aim[0] * 0.38 + Math.sin(t * 0.6) * 0.07;
      var bodyYaw = spring("bodyYaw", turnTo, dt, 40, 10);
      var lean = spring("lean", P[2] + Math.sin(t * 1.15) * 0.018, dt, 60, 11);
      var bow = spring("bow", (pose === "wave" && now - poseAt > 1500 && now - poseAt < 2300 ? 0.20 : 0) + (mode === "listen" ? 0.10 : 0) + (talking ? 0.03 * Math.sin(t * 5.2) : 0), dt, 90, 13);
      var lift = spring("lift", carried ? 0.08 : hop * 0.24, dt, carried ? 60 : 900, carried ? 9 : 50);
      var breath = Math.sin(t * 2.1);
      var ease = spin * spin * (3 - 2 * spin);
      var root = chain(move(0, 0.045 + lift, 0), rotY(bodyYaw + ease * Math.PI * 2), rotZ(carried ? Math.sin(t * 5) * 0.09 : 0));
      var hip = chain(root, about([0, 0.6, 0], rotZ(-lean * 0.8)), move(Math.sin(t * 1.15) * 0.008, 0, 0));
      var chest = mul(hip, about(WAIST, chain(rotZ(lean * 1.7), rotX(bow), scale(1, 1 + breath * 0.006, 1 + breath * 0.02))));

      /* 頭：比身體更快看向目標，說話時點頭 */
      var nods = talking ? Math.sin(t * 6.1) * 0.05 + Math.sin(t * 3.7) * 0.04 : mode === "listen" ? Math.max(0, Math.sin(t * 2.6)) * 0.10 : 0;
      var headYaw = spring("headYaw", aim[0] * 0.42 + eye[0] * 0.10 + (pose === "pointing" && !talking ? -0.15 : 0), dt, 75, 12);
      var headPitch = spring("headPitch", aim[1] * 0.28 + nods + (mode === "think" ? -0.14 : 0) + (pose === "reading" && !talking ? 0.20 : 0) - hop * 0.10, dt, 90, 13);
      var headRoll = spring("headRoll", P[3] + Math.sin(t * 0.9) * 0.025, dt, 60, 11);
      var head = mul(chest, about(NECK, chain(rotY(headYaw), rotX(headPitch), rotZ(headRoll))));

      /* 頭髮：兩節鐘擺，轉頭與跳躍時慢半拍 */
      var pullX = -(S.bodyYaw.v + S.headYaw.v) * 0.06 - (spin < 1 ? 0.16 : 0), pullZ = S.headPitch.v * 0.12 + S.lift.v * 0.10;
      var sway1 = spring("hair1", pullX - headRoll * 0.6 + Math.sin(t * 1.3) * 0.018, dt, 55, 6), sway2 = spring("hair2", pullX * 1.5 + Math.sin(t * 1.3 - 0.9) * 0.035, dt, 38, 5);
      var toss = spring("toss", pullZ - headPitch * 0.75, dt, 55, 6);
      var hair1 = mul(head, about(HAIR1, chain(rotZ(Math.max(-0.2, Math.min(0.2, sway1))), rotX(Math.max(-0.35, Math.min(0.12, toss))))));
      var hair2 = mul(hair1, about(HAIR2, chain(rotZ(Math.max(-0.16, Math.min(0.16, sway2))), rotX(Math.max(-0.3, Math.min(0.15, toss * 0.8))))));

      var bones = [hip, chest, head, null, null, null, null, hair1, hair2], hands = [];
      SIDES.forEach(function (s, i) {
        var key = P[i], A = ARMS[key], fore = A[1].slice();
        if (key === "wave") { fore[0] += Math.sin(t * 9) * 0.42; }
        if (key === "cheer" && P !== POSES.stretch) { fore[0] += Math.sin(t * 15) * 0.25; }
        if (key === "tap") { fore[1] += Math.sin(t * 9) * 0.16; }
        if (key === "chin") { fore[1] += Math.sin(t * 5) * 0.04; }
        if (key === "float") { fore[1] += Math.sin(t * 13 + s) * 0.35; }
        if (talking && /^offer/.test(key)) { fore[1] += Math.sin(t * 5.2 + s) * 0.14; }
        var up = vec("up" + s, flip(A[0], s), dt, 85, 12), fr = vec("fr" + s, flip(fore, s), dt, 110, 13), palm = vec("pm" + s, flip(A[2], s), dt, 90, 14);
        var rest = flip(ARM, s), sh = flip(SHOULDER, s), elbow = add(sh, rest, UPPER);
        var bent = add(sh, up, UPPER), wrist = add(bent, fr, FORE);
        bones[s < 0 ? B.upperL : B.upperR] = chain(chest, move(sh[0], sh[1], sh[2]), swing(rest, up), move(-sh[0], -sh[1], -sh[2]));
        bones[s < 0 ? B.foreL : B.foreR] = chain(chest, move(bent[0], bent[1], bent[2]), swing(rest, fr), move(-elbow[0], -elbow[1], -elbow[2]));
        hands.push([parts[A[3] + (s < 0 ? "L" : "R")], mul(chest, frame(add(wrist, fr, -0.012), fr, palm))]);
      });
      /* 腿：重心左右換、跳起來往後勾、被拎起來會踢 */
      var legs = bones.slice(), shift = Math.sin(t * 1.15) * 0.012;
      SIDES.forEach(function (s) {
        var kick = carried ? Math.sin(t * 9 + s * 1.5) * 0.35 : hop * (s < 0 ? 0.55 : 0.15);
        legs[s < 0 ? B.upperL : B.upperR] = mul(root, about([s * 0.105, 0.66, 0], chain(rotX(kick), rotZ(-shift))));
      });

      pen.begin(0.40, chain(move(0, 0, -6.95), rotX(0.10), move(0, -1.22, 0)));
      var base = rotY(t * 0.5);
      pen.shadow(parts.orb, chain(move(0, 0.03, 0), scale(0.30 - lift * 0.3, 0.002, 0.24 - lift * 0.3)));
      var line = { outline: 0.011 };
      pen.draw(parts.legs, legs, line);
      pen.draw(parts.body, bones, line);
      hands.forEach(function (h) { pen.draw(h[0], h[1], { outline: 0.009 }); });
      pen.draw(parts.head, bones, { outline: 0.010, faceBox: FACE });
      pen.draw(parts.hair, bones, line);
      pen.draw(parts.headset, bones, { outline: 0.008 });
      pen.draw(parts.lights, bones, { plain: true, glow: glow });

      pen.draw(parts.disc, base, { plain: true, glow: glow, alpha: 0.55 });
      pen.draw(parts.ticks, rotY(-t * (mode === "think" ? 3 : 0.9)), { plain: true, glow: glow, alpha: 0.9 });
      if (talking || mode === "listen") {
        for (var k = 0; k < 3; k += 1) {
          pen.draw(parts["bar" + k], chain(base, scale(1, 0.05 + (talking ? 0.20 : 0.10) * Math.abs(Math.sin(t * (7 + k * 2.3) + k)), 1)), { plain: true, glow: glow, alpha: 0.8 });
        }
      }
      if (mode === "think") {
        for (k = 0; k < 3; k += 1) {
          var a = t * 3.4 + k * 2.094;
          pen.draw(parts.orb, chain(move(Math.cos(a) * 0.62, 2.30 + Math.sin(a * 1.0) * 0.05, Math.sin(a) * 0.45), scale(0.045, 0.045, 0.045)), { plain: true, glow: glow });
        }
      }
      var show = spring("holo", pose === "reading" && !mode && !carried ? 1 : 0, dt, 120, 16);
      if (show > 0.03) {
        var pad = chain(chest, move(0, 1.12, 0.50), rotX(-0.55), scale(show, show, 1));
        pen.draw(parts.text, pad, { plain: true });
        pen.draw(parts.holo, pad, { plain: true, glow: glow, alpha: 0.55 });
      }
    }

    function fail() {
      if (dead) { return; }
      dead = true;
      if (opts.onFail) { opts.onFail(); }
    }
    canvas.addEventListener("webglcontextlost", fail);

    function tick(now) {
      if (dead) { return; }
      if (tooSlow(now)) { fail(); return; }
      window.requestAnimationFrame(tick);
      if (now - last < 24 || (last && !canvas.offsetParent)) { return; }
      /* 分頁切回來時不要一次補太多時間，彈簧才不會爆開 */
      var dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      paint(Math.max(now, talkFrom, poseAt), dt); /* 影格時間可能略早於剛設定的動作起點 */
    }

    /* 建模約需 0.1～0.4 秒：等頁面先畫出來再做 */
    window.requestAnimationFrame(function () {
      window.setTimeout(function () {
        if (dead) { return; }
        var meshes = build();
        parts = {};
        Object.keys(meshes).forEach(function (k) { parts[k] = pen.upload(meshes[k]); });
        opts.onReady();
        window.requestAnimationFrame(tick);
      }, 30);
    });

    return {
      canvas: canvas,
      setPose: function (key) {
        pose = key;
        poseAt = window.performance.now();
        if (key === "thumbsUp") { hopAt = spinAt = poseAt; }
      },
      /* "listen"＝正在聽你打字、"think"＝找答案、""＝一般 */
      setMode: function (m) { mode = m || ""; },
      /* x、y：-1～1，畫面上要看的方向 */
      lookAt: function (x, y) { aim = [x, y]; },
      talk: function (ms, text) { talkFrom = window.performance.now(); talkUntil = talkFrom + ms; words = text || "啊"; },
      hush: function () { talkUntil = 0; },
      carry: function (on) { carried = on; }
    };
  }

  return { create: create, build: build, poses: Object.keys(POSES) };
})();
