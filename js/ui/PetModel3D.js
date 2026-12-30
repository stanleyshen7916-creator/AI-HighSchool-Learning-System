/* js/ui/PetModel3D.js — 2026-12-30 首頁電子恐龍的 3D 模型（WebGL，無外部程式庫）。
   造型依 assets/pets/dinosaur-010..100 十個成長階段：蛋、破殼、幼年、成長、成熟。
   做法：身體用多個橢圓體定義成平滑融合的隱函數，載入時算成一張網格（surface nets），
   依距離綁到骨架；眼睛、牙齒、爪子、背棘是各自的小網格，跟著骨頭動。
   get() -> { canvas, update(stageIndex, mood), play(action) }；不支援 WebGL 時回傳 null，
   AHS.PetWidget 會維持顯示原本的插畫。拖曳可轉動，點一下會跳起來。 */
window.AHS = window.AHS || {};
AHS.PetModel3D = (function () {
  "use strict";

  /* 矩陣、網格與繪圖在 AHS.Toon3D（和巧巧老師共用） */
  var T = AHS.Toon3D;
  var mul = T.mul, move = T.move, scale = T.scale, rotX = T.rotX, rotY = T.rotY, rotZ = T.rotZ, chain = T.chain,
    about = T.about, mix = T.mix, smooth = T.smooth, Mesh = T.Mesh, blobDistance = T.blobDistance, fieldOf = T.fieldOf;

  var ORANGE = [0.95, 0.36, 0.12], CREAM = [0.98, 0.86, 0.66], DARK = [0.55, 0.10, 0.10];
  var BONES = ["body", "head", "jaw", "tail1", "tail2", "armL", "armR", "legL", "legR"];
  var B = {};
  BONES.forEach(function (n, i) { B[n] = i; });

  /* ---- 造型：每個成長階段的比例 -------------------------------------------- */
  function shape(stage) {
    var g = Math.max(0, Math.min(1, (stage - 2) / 7)); /* 0＝剛孵化，1＝成熟 */
    return {
      grown: g,
      head: 0.60 - g * 0.13, snout: 0.20 + g * 0.30, body: 0.44 + g * 0.10,
      leg: 0.30 + g * 0.24, tail: 0.75 + g * 0.45, eye: 0.17 - g * 0.075,
      spikes: stage < 4 ? 0 : stage - 1, brow: Math.max(0, g - 0.35) * 0.9, stripes: g
    };
  }

  /* 朝 +z 看；回傳 { blobs: [中心, 半徑, 骨頭], joints } */
  function skeleton(s) {
    var hip = s.leg + s.body * 0.55;
    var chest = hip + s.body * 0.35;
    var headY = chest + s.body * 0.62 + s.head * 0.62;
    var headZ = 0.16 + s.grown * 0.22;
    var legX = s.body * 0.74, armX = s.body * 0.86;
    var tailY = hip - 0.02;
    var blobs = [
      [[0, hip, -0.02], [s.body * 0.86, s.body * 0.92, s.body * 0.88], B.body],
      [[0, chest + 0.06, 0.06], [s.body * 0.60, s.body * 0.74, s.body * 0.56], B.body],
      [[0, (chest + headY) / 2 + 0.02, headZ * 0.6], [s.head * 0.40, s.head * 0.6, s.head * 0.40], B.body],
      [[0, headY, headZ], [s.head * 0.88, s.head * 0.80, s.head * 0.82], B.head],
      [[0, headY - s.head * 0.10, headZ + s.head * 0.52 + s.snout * 0.45], [s.head * 0.62, s.head * 0.36, s.snout + 0.22], B.head]
    ];
    var n = 9;
    for (var i = 0; i < n; i += 1) {
      var t = i / (n - 1);
      var r = s.body * 0.58 * (1 - t) + 0.06;
      blobs.push([[0, tailY + 0.55 * t * t, -s.body * 0.55 - s.tail * t], [r, r, r + 0.10], t < 0.45 ? B.tail1 : B.tail2]);
    }
    [[-1, B.legL, B.armL], [1, B.legR, B.armR]].forEach(function (k) {
      var x = k[0];
      blobs.push([[x * legX, hip - s.leg * 0.32, 0.02], [s.body * 0.40, s.leg * 0.62 + 0.08, s.body * 0.48], k[1]]);
      blobs.push([[x * legX * 1.05, s.leg * 0.36, 0.0], [0.13 + s.grown * 0.03, s.leg * 0.42, 0.14 + s.grown * 0.02], k[1]]);
      blobs.push([[x * legX * 1.05, 0.09, 0.12], [0.17 + s.grown * 0.03, 0.09, 0.25], k[1]]);
      blobs.push([[x * armX, chest + 0.02, 0.20], [0.115, 0.14, 0.17], k[2]]);
      blobs.push([[x * armX * 1.04, chest - 0.06, 0.42], [0.08, 0.08, 0.17], k[2]]);
    });
    return {
      blobs: blobs, hip: hip, chest: chest, headY: headY, headZ: headZ, legX: legX, armX: armX,
      joints: {
        head: [0, headY - s.head * 0.65, headZ * 0.7], jaw: [0, headY - s.head * 0.34, headZ + s.head * 0.18],
        tail1: [0, tailY, -s.body * 0.5], tail2: [0, tailY + 0.16, -s.body * 0.55 - s.tail * 0.45],
        armL: [-armX, chest + 0.06, 0.1], armR: [armX, chest + 0.06, 0.1],
        legL: [-legX, hip - 0.05, 0], legR: [legX, hip - 0.05, 0]
      }
    };
  }

  function buildSkin(mesh, sk, s) {
    var blobs = sk.blobs, field = fieldOf(blobs);
    var lo = [9, 9, 9], hi = [-9, -9, -9];
    blobs.forEach(function (b) {
      for (var a = 0; a < 3; a += 1) { lo[a] = Math.min(lo[a], b[0][a] - b[1][a] - 0.12); hi[a] = Math.max(hi[a], b[0][a] + b[1][a] + 0.12); }
    });
    T.surface(mesh, field, lo, hi, 0.052, function (q) { return skinVertex(mesh, blobs, field, q, sk, s); });
  }

  function skinVertex(mesh, blobs, field, q, sk, s) {
    var n = T.normal(field, q);
    var w = [0, 0, 0, 0, 0, 0, 0, 0, 0], total = 0;
    blobs.forEach(function (b) {
      var e = Math.exp(-16 * blobDistance(b, q[0], q[1], q[2]));
      w[b[2]] += e; total += e;
    });
    w = w.map(function (v) { return v / total; });
    return mesh.vertex(q, n, skinColor(q, n, w, sk, s), w);
  }

  function skinColor(q, n, w, sk, s) {
    var belly = smooth(0.25, 0.7, n[2]) * smooth(sk.hip - s.body * 0.95, sk.hip - s.body * 0.4, q[1]) *
      (1 - smooth(s.body * 0.35, s.body * 0.62, Math.abs(q[0]))) * (w[B.body] + w[B.head] * (1 - smooth(sk.headY - s.head * 0.62, sk.headY - s.head * 0.45, q[1])));
    var under = smooth(0.35, 0.8, -n[1]) * (w[B.tail1] + w[B.tail2]);
    var c = mix(ORANGE, [1, 0.62, 0.22], 0.55 * w[B.head] * smooth(0.3, 0.9, n[2]));
    var spot = Math.sin(q[0] * 13 + 1.3) * Math.sin(q[1] * 12 + 0.4) * Math.sin(q[2] * 11 + 2.1);
    var back = smooth(-0.1, 0.6, n[1] - n[2] * 0.7) * (1 - w[B.legL] - w[B.legR]);
    c = mix(c, DARK, smooth(0.30, 0.42, spot) * back * (0.55 + s.stripes * 0.35));
    if (s.stripes > 0.7) { c = mix(c, [0.32, 0.12, 0.08], smooth(0.55, 0.85, Math.sin(q[2] * 17)) * back * 0.7); }
    c = mix(c, [0.86, 0.26, 0.10], 0.5 * s.stripes);
    c = mix(c, CREAM, Math.max(belly, under));
    /* 上顎下緣＝嘴巴內側 */
    var inMouth = w[B.head] * smooth(0.45, 0.75, -n[1]) * smooth(sk.headZ + s.head * 0.35, sk.headZ + s.head * 0.55, q[2]);
    return mix(c, [0.42, 0.06, 0.08], inMouth);
  }

  function buildParts(mesh, eyes, sk, s) {
    var h = s.head, hy = sk.headY, hz = sk.headZ, tip = hz + h * 0.52 + s.snout * 0.45;
    var reach = s.snout + 0.22;
    /* 下顎：上面是口腔與舌頭 */
    var jawY = hy - h * 0.42;
    mesh.ball(chain(move(0, jawY, tip - 0.05), scale(h * 0.54, h * 0.17, reach * 0.94)), null, B.jaw, 18, function (p) {
      return p[1] > 0.45 ? [0.42, 0.06, 0.08] : mix(CREAM, ORANGE, smooth(-0.2, 0.35, p[1]) * 0.75);
    });
    mesh.ball(chain(move(0, jawY + h * 0.13, tip), scale(h * 0.28, h * 0.08, reach * 0.66)), [0.98, 0.50, 0.52], B.jaw, 12);
    /* 牙齒 */
    var teeth = 3 + Math.round(s.grown * 3), long = 0.05 + s.grown * 0.06;
    for (var i = 0; i < teeth; i += 1) {
      [-1, 1].forEach(function (side) { /* jshint loopfunc: true */
        var a = (i + 0.5) / teeth * 1.35;
        var x = side * Math.sin(a) * h * 0.50, z = tip + Math.cos(a) * reach * 0.80;
        mesh.cone(chain(move(x, hy - h * 0.27, z), rotX(Math.PI), scale(0.028, long, 0.028)), [1, 0.98, 0.9], B.head);
        if (i % 2 === 0) { mesh.cone(chain(move(x * 0.9, jawY + h * 0.08, z - 0.05), scale(0.024, long * 0.9, 0.024)), [1, 0.98, 0.9], B.jaw); }
      });
    }
    [-1, 1].forEach(function (side) {
      /* 鼻孔 */
      mesh.ball(chain(move(side * h * 0.2, hy + h * 0.13, tip + reach * 0.72), scale(0.03, 0.022, 0.03)), DARK, B.head, 8);
      /* 眉骨：越成熟越兇 */
      if (s.brow > 0) {
        mesh.ball(chain(move(side * h * 0.52, hy + h * 0.30 + s.eye * 0.95, hz + h * 0.62), rotZ(side * 0.45), scale(s.eye * 1.35, 0.045, 0.1)), mix(ORANGE, DARK, 0.5), B.head, 10);
      }
      /* 手指與腳爪 */
      for (var c = -1; c <= 1; c += 1) {
        if (c) { mesh.cone(chain(move(side * sk.armX * 1.04 + c * 0.035, sk.chest - 0.07, 0.56), rotX(1.9), scale(0.024, 0.08, 0.024)), [0.98, 0.93, 0.82], side < 0 ? B.armL : B.armR); }
        mesh.cone(chain(move(side * sk.legX * 1.05 + c * 0.1, 0.06, 0.32 - Math.abs(c) * 0.03), rotX(1.75), scale(0.045, 0.12, 0.045)), mix([0.98, 0.93, 0.82], [0.25, 0.2, 0.2], s.grown), side < 0 ? B.legL : B.legR);
      }
      /* 眼睛另外一組，眨眼時壓扁 */
      var ex = side * h * 0.54, ey = hy + h * 0.24, ez = hz + h * 0.56, r = s.eye;
      var face = chain(move(ex, ey, ez), rotY(side * 0.5));
      eyes.ball(chain(face, scale(r, r * 1.1, r * 0.62)), [1, 1, 1], B.head, 14);
      eyes.ball(chain(face, move(-side * r * 0.12, 0, r * 0.40), scale(r * 0.68, r * 0.76, r * 0.34)), [0.80, 0.42, 0.06], B.head, 14);
      eyes.ball(chain(face, move(-side * r * 0.12, 0, r * 0.56), scale(r * 0.44, r * 0.54, r * 0.26)), [0.05, 0.03, 0.03], B.head, 12);
      eyes.ball(chain(face, move(-side * r * 0.30, r * 0.26, r * 0.76), scale(r * 0.17, r * 0.19, r * 0.1)), [1, 1, 1], B.head, 8);
    });
    /* 背棘：從身體內部沿背後方向找到表面，種在表面上 */
    var field = fieldOf(sk.blobs);
    var tailZ = -s.body * 0.55;
    for (var k = 0; k < s.spikes; k += 1) {
      var t = k / (s.spikes - 1);
      var size = (0.11 + s.grown * 0.08) * (1 - 0.6 * Math.abs(t - 0.35));
      var from = t < 0.35 ? [hy, hz, 0.35 + t * 2.6, B.head]
        : t < 0.6 ? [sk.chest - (t - 0.35) * s.body, 0, 1.15, B.body]
          : [sk.hip, tailZ - (t - 0.6) * s.tail * 1.5, 0.25, B.tail1];
      var up = Math.cos(from[2]), rear = -Math.sin(from[2]), y = from[0], z0 = from[1];
      for (var guard = 0; guard < 120 && field(0, y, z0) < 0; guard += 1) { y += up * 0.015; z0 += rear * 0.015; }
      mesh.cone(chain(move(0, y - up * 0.03, z0 - rear * 0.03), rotX(-from[2]), scale(0.045, size * 1.7, size * 0.75)), [0.34, 0.16, 0.10], from[3]);
    }
  }

  /* ---- 蛋、巢、葉子 --------------------------------------------------------- */
  function eggColor(p) {
    var a = Math.atan2(p[2], p[0]);
    var v = Math.sin(a * 3 + p[1] * 2.2) * Math.sin(p[1] * 6.5 + a) + 0.35 * Math.sin(a * 5 - p[1] * 4);
    return mix([0.99, 0.91, 0.78], [0.93, 0.33, 0.14], smooth(0.42, 0.52, v));
  }
  function buildNest(mesh) {
    var i;
    for (i = 0; i < 74; i += 1) {
      var a = i * 2.399, r = 0.62 + 0.16 * Math.sin(i * 1.7), y = 0.07 + 0.09 * Math.abs(Math.sin(i * 2.3));
      mesh.ball(chain(rotY(a), move(r, y, 0), rotY(0.35 * Math.sin(i * 3.1)), rotX(0.3 * Math.sin(i)), scale(0.05, 0.045, 0.26)),
        mix([0.62, 0.38, 0.16], [0.42, 0.24, 0.10], (i % 5) / 4), B.body, 6);
    }
    [[-0.75, -0.2, 0.9], [-0.62, -0.5, 0.5], [0.75, -0.2, -0.9], [0.62, -0.5, -0.5]].forEach(function (l) {
      mesh.ball(chain(move(l[0], 0.32, l[1]), rotZ(l[2]), scale(0.10, 0.28, 0.03)), [0.30, 0.62, 0.16], B.body, 10);
    });
  }
  /* 蛋殼：cut 為鋸齒裂口高度（單位球座標），part 1＝下半、-1＝上半、0＝整顆 */
  function buildShell(mesh, part, bone, lift) {
    var S = 80, base = mesh.n;
    var m = chain(move(0, 0.72 + lift, 0), scale(0.52, 0.66, 0.52));
    for (var a = 0; a <= S; a += 1) {
      for (var b = 0; b <= S; b += 1) {
        var ph = 2 * Math.PI * b / S, rim = 0.12 + 0.11 * (b % 8 < 4 ? b % 8 : 8 - b % 8) / 2 - 0.1;
        var top = part === 1 ? Math.acos(rim) : 0, bottom = part === -1 ? Math.acos(rim) : Math.PI;
        var th = top + (bottom - top) * a / S;
        var p = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
        var fat = 1 - 0.13 * p[1];
        mesh.place(m, [p[0] * fat, p[1], p[2] * fat], p, eggColor(p), bone);
      }
    }
    for (a = 0; a < S; a += 1) {
      for (b = 0; b < S; b += 1) {
        var q = base + a * (S + 1) + b;
        mesh.i.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1);
      }
    }
  }

  /* 一個成長階段的所有網格與關節 */
  function build(stage) {
    var skin = new Mesh(), eyes = new Mesh(), still = new Mesh();
    var s = shape(Math.max(2, stage)), sk = null;
    if (stage >= 2) {
      sk = skeleton(s);
      buildSkin(skin, sk, s);
      buildParts(skin, eyes, sk, s);
    } else {
      buildNest(still);
      if (stage === 0) { buildShell(skin, 0, B.body, 0); }
      else {
        /* 破殼：只露出縮小的頭與手，頭上頂著半片蛋殼（跟著 jaw 以外的頭骨頭動） */
        buildShell(still, 1, B.body, 0);
        s = shape(2); s.head = 0.46; s.eye = 0.14; s.snout = 0.06; s.body = 0.3; s.leg = 0.24;
        sk = skeleton(s);
        var dy = 0.98 - sk.headY;
        sk.blobs = sk.blobs.filter(function (b) { return b[2] === B.head || b[2] === B.body; });
        sk.blobs.forEach(function (b) { b[0][1] += dy; b[0][2] -= 0.12; });
        sk.headY += dy; sk.headZ -= 0.12; sk.hip += dy; sk.chest += dy;
        Object.keys(sk.joints).forEach(function (k) { sk.joints[k][1] += dy; sk.joints[k][2] -= 0.12; });
        buildSkin(skin, sk, s);
        [-1, 1].forEach(function (x) { skin.ball(chain(move(x * 0.24, 0.84, 0.44), scale(0.09, 0.08, 0.09)), CREAM, B.armL, 10); });
        var face = new Mesh();
        buildParts(face, eyes, sk, s);
        /* 只留下顎與舌頭（前兩顆球），其餘部位在殼內看不到 */
        var keep = 19 * 19 + 13 * 13, offset = skin.n;
        skin.v = skin.v.concat(face.v.slice(0, keep * 18));
        skin.n += keep;
        face.i.forEach(function (v, i) { if (i < (18 * 18 + 12 * 12) * 6) { skin.i.push(v + offset); } });
        buildShell(skin, -1, B.tail1, 0.30);
        sk.joints.tail1 = [0, 0.9, 0];
      }
    }
    return { stage: stage, joints: sk ? sk.joints : null, skin: skin, eyes: eyes, still: still,
      eyeY: sk ? sk.headY + s.head * 0.24 : 0, mouth: sk ? [0, sk.headY - s.head * 0.35, sk.headZ + s.head + s.snout] : [0, 1, 0.5],
      height: stage < 2 ? 1.75 : sk.headY + s.head * 1.0, depth: s.tail };
  }

  /* ---- 執行 ---------------------------------------------------------------- */
  var DURATION = { feed: 2200, play: 2600, bath: 2600, jump: 800, wake: 900 };
  var instance;

  function create() {
    if (typeof window.WebGLRenderingContext === "undefined") { return null; }
    var canvas = document.createElement("canvas");
    canvas.className = "pet-model";
    canvas.width = 400;
    canvas.height = 340;
    canvas.setAttribute("role", "img");
    var pen = T.renderer(canvas);
    if (!pen) { return null; }
    var upload = pen.upload, release = pen.release, drawMesh = pen.draw;

    var still = !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var model = null, buffers = null, mood = {}, action = null, startedAt = 0;
    var yaw = -0.55, spin = 0, look = [0, 0], aim = [0, 0], nap = 0, blinkAt = 0, nextBlink = 1500, last = 0, dead = false, tooSlow = T.slowGuard();

    var extra = new Mesh();
    extra.ball(scale(1, 1, 1), [1, 1, 1], B.body, 28);
    var bubble = upload(extra);
    extra = new Mesh();
    extra.ball(chain(move(0, 0.05, 0), scale(0.16, 0.13, 0.13)), [0.62, 0.24, 0.14], B.body, 12);
    extra.ball(chain(move(0.2, -0.03, 0), scale(0.12, 0.035, 0.035)), [1, 0.96, 0.86], B.body, 10);
    var meat = upload(extra);

    /* 各動作的進度 0～1；沒有這個動作時 -1 */
    function progress(name, now) { return action === name ? (now - startedAt) / DURATION[name] : -1; }

    function paint(now) {
      var t = still ? 0 : now / 1000, J = model.joints, isEgg = model.stage === 0, inShell = model.stage === 1;
      if (action && now - startedAt > DURATION[action]) { action = null; }
      var eat = progress("feed", now), playing = progress("play", now), bath = progress("bath", now), jump = progress("jump", now);
      if (playing >= 0) { jump = (playing * 3) % 1; }
      nap += ((mood.sleeping ? 1 : 0) - nap) * (still ? 1 : 0.08);
      look[0] += (aim[0] - look[0]) * 0.1;
      look[1] += (aim[1] - look[1]) * 0.1;
      if (now > nextBlink) { blinkAt = now; nextBlink = now + 1800 + Math.random() * 3000; }

      var hop = jump >= 0 ? Math.sin(jump * Math.PI) : 0;
      var low = mood.sad ? 1 : 0;
      var breathe = Math.sin(t * (nap > 0.5 ? 1.3 : 2.4));
      var wag = Math.sin(t * (low ? 1.4 : playing >= 0 ? 11 : 3.2)) * (0.28 - low * 0.16) * (1 - nap * 0.85);
      var chew = eat > 0.4 ? Math.abs(Math.sin((eat - 0.4) * 32)) : 0;
      var open = nap > 0.5 ? 0 : eat >= 0 && eat <= 0.4 ? 0.62 : eat > 0.4 ? chew * 0.35 : (hop ? 0.5 : 0.2 + 0.08 * Math.sin(t * 1.9)) * (low ? 0.3 : 1);

      var root = chain(move(0, hop * 0.26 - nap * 0.02, 0), rotY(yaw + (playing >= 0 ? playing * Math.PI * 2 : 0) + (bath >= 0 ? Math.sin(bath * 40) * 0.08 : 0)),
        scale(1 + breathe * 0.008 - hop * 0.03, 1 + breathe * 0.014 + hop * 0.05, 1));
      var bones = [];
      if (isEgg) {
        var rock = Math.sin(t * 1.4) > 0.75 || hop ? Math.sin(t * 17) * 0.07 : Math.sin(t * 1.5) * 0.015;
        root = chain(move(0, hop * 0.25, 0), rotY(yaw));
        for (var e = 0; e < 9; e += 1) { bones.push(mul(root, about([0, 0.1, 0], rotZ(rock)))); }
      } else {
        var sink = inShell ? move(0, -nap * 0.28 + breathe * 0.02 + hop * 0.12, 0) : chain(move(0, -nap * 0.12, 0), about(J.legL, rotX(nap * 0.12)));
        var body = mul(root, sink);
        var head = mul(body, about(J.head, chain(rotY(look[0] * 0.55), rotX(look[1] * 0.3 + nap * 0.45 + low * 0.28 + breathe * 0.025 - (eat >= 0 && eat < 0.4 ? 0.15 : 0)), rotZ(Math.sin(t * 0.8) * 0.05))));
        var tail1 = inShell ? mul(head, about(J.tail1, rotZ(0.12 + Math.sin(t * 2) * 0.03))) : mul(body, about(J.tail1, rotY(wag)));
        var step = playing >= 0 ? Math.sin(t * 14) * 0.5 : 0;
        bones[B.body] = body;
        bones[B.head] = head;
        bones[B.jaw] = mul(head, about(J.jaw, rotX(open)));
        bones[B.tail1] = tail1;
        bones[B.tail2] = mul(tail1, about(J.tail2, rotY(wag * 1.3)));
        bones[B.armL] = inShell ? root : mul(body, about(J.armL, rotX(-hop * 1.3 + Math.sin(t * 2.4) * 0.12)));
        bones[B.armR] = mul(body, about(J.armR, rotX(-hop * 1.3 - Math.sin(t * 2.4) * 0.12)));
        /* 腳貼地：睡覺蹲低時不跟著身體沉到地下 */
        bones[B.legL] = mul(root, about(J.legL, rotX(step)));
        bones[B.legR] = mul(root, about(J.legR, rotX(-step)));
      }

      var size = Math.max(model.height, 1.55), dist = size * 2.5 + 0.45;
      pen.begin(0.48, chain(move(0, size * 0.01, -dist), rotX(0.16), move(0, -size * 0.5, 0)));

      var ground = mul(root, move(0, 0, 0));
      ground[13] = 0;
      var shade = 0.9 - hop * 0.2;
      pen.shadow(bubble, chain(rotY(yaw), move(0, 0.002, -0.05), scale(shade * 0.8, 0.002, shade)));

      drawMesh(buffers.still, inShell || isEgg ? rotY(yaw) : ground);
      drawMesh(buffers.skin, bones, { dirt: mood.dirty && bath < 0.5 ? 1 : 0 });
      var blink = Math.max(nap, Math.max(0, 1 - Math.abs(now - blinkAt - 80) / 80), low * 0.35);
      drawMesh(buffers.eyes, bones, { squash: [model.eyeY, Math.max(0.07, 1 - blink)] });

      if (eat >= 0 && eat < 0.55) {
        var k = Math.min(1, eat / 0.4), m = model.mouth;
        drawMesh(meat, chain(rotY(yaw), move(m[0], m[1] + (1 - k) * (0.5 + 1.2 * k), m[2] - 0.12 + (1 - k) * 0.9), rotZ(eat * 9), scale(1.15 - Math.max(0, eat - 0.4) * 7, 1.15 - Math.max(0, eat - 0.4) * 7, 1)));
      }
      if (bath >= 0) {
        for (var i = 0; i < 26; i += 1) {
          var life = (bath * 1.7 + i * 0.137) % 1, ang = i * 2.399;
          var r = (0.05 + 0.05 * ((i * 7) % 5) / 4) * Math.sin(life * Math.PI) * Math.min(1, (1 - bath) * 5);
          drawMesh(bubble, chain(move(Math.cos(ang) * 0.62, life * size * 1.05, Math.sin(ang) * 0.62), scale(r, r, r)), { alpha: 0.62, plain: true });
        }
      }
    }

    function visible() {
      if (!canvas.offsetParent) { return false; }
      var r = canvas.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    }
    function loop(now) {
      if (dead) { return; }
      if (tooSlow(now)) { fail(); return; }
      window.requestAnimationFrame(loop);
      if (now - last < 30 || !model || !visible()) { return; }
      last = now;
      if (!drag) { yaw += (spin + -0.55 - yaw) * 0.03; }
      paint(now);
    }

    /* 拖曳轉動、點一下跳 */
    var drag = null;
    canvas.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, yaw: yaw, moved: false };
      if (canvas.setPointerCapture) { canvas.setPointerCapture(e.pointerId); }
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag) { return; }
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5) { drag.moved = true; }
      yaw = drag.yaw + dx * 0.02;
      if (still) { paint(0); }
    });
    canvas.addEventListener("pointerup", function () {
      if (drag && !drag.moved && !mood.sleeping) { play("jump"); }
      drag = null;
    });
    canvas.addEventListener("pointercancel", function () { drag = null; });
    document.addEventListener("pointermove", function (e) {
      if (still || !canvas.offsetParent || e.pointerType === "touch") { return; }
      var r = canvas.getBoundingClientRect();
      aim = [Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 320)), Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 320))];
    });
    function fail() {
      dead = true;
      instance = null;
      if (canvas.parentNode) { canvas.parentNode.classList.remove("is-3d"); }
    }
    canvas.addEventListener("webglcontextlost", fail);

    function play(name) {
      if (still || !DURATION[name]) { return; }
      action = name;
      startedAt = window.performance.now();
    }

    if (!still) { window.requestAnimationFrame(loop); }
    return {
      canvas: canvas,
      play: play,
      /* state：{ sleeping, dirty, sad }；label 給螢幕閱讀器 */
      update: function (stage, state, label) {
        mood = state;
        canvas.setAttribute("aria-label", label);
        if (!model || model.stage !== stage) {
          var next = build(stage);
          if (buffers) { release(buffers.skin); release(buffers.eyes); release(buffers.still); }
          buffers = { skin: upload(next.skin), eyes: upload(next.eyes), still: upload(next.still) };
          model = { stage: stage, joints: next.joints, eyeY: next.eyeY, mouth: next.mouth, height: next.height };
        }
        if (still) { paint(0); }
      }
    };
  }

  function get() {
    if (instance === undefined) { instance = create(); }
    return instance;
  }

  return { get: get, build: build };
})();
