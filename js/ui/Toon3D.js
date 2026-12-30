/* js/ui/Toon3D.js — 2026-12-30 小型卡通 3D 引擎（WebGL，無外部程式庫），
   AHS.PetModel3D（小恐龍）與 AHS.QiaoqiaoModel3D（巧巧老師）共用。
   矩陣為 column-major；網格每個頂點綁 9 根骨頭；頂點顏色 r > 1.5 代表發光，顏色由 draw 的 glow 決定。
   renderer(canvas) 在不支援 WebGL 時回傳 null。 */
window.AHS = window.AHS || {};
AHS.Toon3D = (function () {
  "use strict";

  /* ---- 4x4 矩陣（column-major）------------------------------------------- */
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c += 1) {
      for (var r = 0; r < 4; r += 1) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }
  function move(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  function scale(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function rotZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function chain() { return Array.prototype.reduce.call(arguments, mul); }
  function about(p, m) { return chain(move(p[0], p[1], p[2]), m, move(-p[0], -p[1], -p[2])); }
  function perspective(fov, near, far) {
    var f = 1 / Math.tan(fov / 2);
    return new Float32Array([f, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
  }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  /* ---- 網格工具：頂點 = 位置3 法線3 顏色3 骨頭權重9 ----------------------------- */
  function Mesh() { this.v = []; this.i = []; this.n = 0; }
  Mesh.prototype.vertex = function (p, nrm, col, weights) {
    this.v.push(p[0], p[1], p[2], nrm[0], nrm[1], nrm[2], col[0], col[1], col[2]);
    for (var k = 0; k < 9; k += 1) { this.v.push(typeof weights === "number" ? (k === weights ? 1 : 0) : weights[k]); }
    this.n += 1;
    return this.n - 1;
  };
  /* 橢圓體；m 為擺放矩陣，paint(單位球上的點) 可改顏色 */
  Mesh.prototype.ball = function (m, col, bone, seg, paint) {
    var base = this.n, S = seg || 14;
    for (var a = 0; a <= S; a += 1) {
      for (var b = 0; b <= S; b += 1) {
        var th = Math.PI * a / S, ph = 2 * Math.PI * b / S;
        this.place(m, [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], null, paint || col, bone);
      }
    }
    for (a = 0; a < S; a += 1) {
      for (b = 0; b < S; b += 1) {
        var q = base + a * (S + 1) + b;
        this.i.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1);
      }
    }
  };
  /* 尖錐：底在原點、尖端朝 +y */
  Mesh.prototype.cone = function (m, col, bone) {
    var base = this.n, S = 8;
    for (var b = 0; b <= S; b += 1) {
      var ph = 2 * Math.PI * b / S, x = Math.cos(ph), z = Math.sin(ph);
      this.place(m, [x, 0, z], [x, 0.4, z], col, bone);
      this.place(m, [0, 1, 0], [x, 0.4, z], col, bone);
    }
    for (b = 0; b < S; b += 1) { this.i.push(base + b * 2, base + b * 2 + 1, base + b * 2 + 2); }
  };
  Mesh.prototype.place = function (m, p, nrm, col, bone) {
    var n = nrm || p;
    /* 法線用逆轉置：欄向量除以各欄長度平方 */
    var l = [0, 4, 8].map(function (c) { return m[c] * m[c] + m[c + 1] * m[c + 1] + m[c + 2] * m[c + 2]; });
    var w = [0, 1, 2].map(function (r) { return m[r] * n[0] / l[0] + m[4 + r] * n[1] / l[1] + m[8 + r] * n[2] / l[2]; });
    var len = Math.sqrt(w[0] * w[0] + w[1] * w[1] + w[2] * w[2]) || 1;
    var q = [0, 1, 2].map(function (r) { return m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]; });
    this.vertex(q, w.map(function (v) { return v / len; }), typeof col === "function" ? col(p, q) : col, bone);
  };

  /* ---- 身體：平滑融合的隱函數 → surface nets 網格 ------------------------------- */
  var BLEND = 17;
  function blobDistance(b, x, y, z) {
    var dx = (x - b[0][0]) / b[1][0], dy = (y - b[0][1]) / b[1][1], dz = (z - b[0][2]) / b[1][2];
    var k0 = Math.sqrt(dx * dx + dy * dy + dz * dz);
    dx /= b[1][0]; dy /= b[1][1]; dz /= b[1][2];
    var k1 = Math.sqrt(dx * dx + dy * dy + dz * dz);
    return k1 < 1e-6 ? -Math.min(b[1][0], b[1][1], b[1][2]) : k0 * (k0 - 1) / k1;
  }

  function fieldOf(blobs, blend) {
    var k = blend || BLEND;
    return function (x, y, z) {
      var sum = 0;
      for (var i = 0; i < blobs.length; i += 1) { sum += Math.exp(-k * blobDistance(blobs[i], x, y, z)); }
      return -Math.log(sum + 1e-30) / k;
    };
  }

  /* 隱函數 → 網格（surface nets）；vertex(位置) 要加入頂點並回傳編號 */
  function surface(mesh, field, lo, hi, step, vertex) {
    var N = [0, 1, 2].map(function (a) { return Math.ceil((hi[a] - lo[a]) / step) + 1; });
    var F = new Float32Array(N[0] * N[1] * N[2]);
    var x, y, z;
    function at(i, j, k) { return i + N[0] * (j + N[1] * k); }
    for (z = 0; z < N[2]; z += 1) {
      for (y = 0; y < N[1]; y += 1) {
        for (x = 0; x < N[0]; x += 1) { F[at(x, y, z)] = field(lo[0] + x * step, lo[1] + y * step, lo[2] + z * step); }
      }
    }
    var ids = new Int32Array(F.length).fill(-1);
    for (z = 0; z < N[2] - 1; z += 1) {
      for (y = 0; y < N[1] - 1; y += 1) {
        for (x = 0; x < N[0] - 1; x += 1) {
          var p = [0, 0, 0], hits = 0;
          for (var e = 0; e < 12; e += 1) {
            var axis = e >> 2, u = e & 1, w = (e >> 1) & 1;
            var c0 = axis === 0 ? [0, u, w] : axis === 1 ? [u, 0, w] : [u, w, 0];
            var c1 = c0.slice(); c1[axis] = 1;
            var f0 = F[at(x + c0[0], y + c0[1], z + c0[2])], f1 = F[at(x + c1[0], y + c1[1], z + c1[2])];
            if ((f0 < 0) === (f1 < 0)) { continue; }
            var t = f0 / (f0 - f1);
            for (var a = 0; a < 3; a += 1) { p[a] += c0[a] + (c1[a] - c0[a]) * t; }
            hits += 1;
          }
          if (!hits) { continue; }
          var q = [lo[0] + (x + p[0] / hits) * step, lo[1] + (y + p[1] / hits) * step, lo[2] + (z + p[2] / hits) * step];
          ids[at(x, y, z)] = vertex(q);
        }
      }
    }
    for (z = 1; z < N[2] - 1; z += 1) {
      for (y = 1; y < N[1] - 1; y += 1) {
        for (x = 1; x < N[0] - 1; x += 1) {
          var here = F[at(x, y, z)] < 0;
          [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (d, ax) { /* jshint loopfunc: true */
            if (here === (F[at(x + d[0], y + d[1], z + d[2])] < 0)) { return; }
            var A = [0, 0, 0], C = [0, 0, 0];
            A[(ax + 1) % 3] = 1; C[(ax + 2) % 3] = 1;
            var v0 = ids[at(x, y, z)], v1 = ids[at(x - A[0], y - A[1], z - A[2])],
              v2 = ids[at(x - A[0] - C[0], y - A[1] - C[1], z - A[2] - C[2])], v3 = ids[at(x - C[0], y - C[1], z - C[2])];
            if (here) { mesh.i.push(v0, v1, v2, v0, v2, v3); } else { mesh.i.push(v0, v2, v1, v0, v3, v2); }
          });
        }
      }
    }
  }

  function normal(field, q) {
    var h = 0.02;
    var n = [field(q[0] + h, q[1], q[2]) - field(q[0] - h, q[1], q[2]),
      field(q[0], q[1] + h, q[2]) - field(q[0], q[1] - h, q[2]),
      field(q[0], q[1], q[2] + h) - field(q[0], q[1], q[2] - h)];
    var len = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
    return n.map(function (v) { return v / len; });
  }

  /* ---- 著色器：輪廓線 + 卡通光影 ----------------------------------------------- */
  var VERT = [
    "attribute vec3 pos; attribute vec3 nrm; attribute vec3 col; attribute vec4 w0; attribute vec4 w1;",
    "uniform mat4 bones[9]; uniform mat4 view; uniform mat4 proj; uniform mediump float outline; uniform vec2 squash;",
    "varying vec3 vN; varying vec3 vC; varying vec3 vP; varying vec3 vO;",
    "void main(){",
    "  vec4 p = vec4(pos, 1.0); p.y = squash.x + (p.y - squash.x) * squash.y; vec4 n = vec4(nrm, 0.0);",
    "  float w8 = 1.0 - dot(w0, vec4(1.0)) - dot(w1, vec4(1.0));",
    "  mat4 m = bones[0]*w0.x + bones[1]*w0.y + bones[2]*w0.z + bones[3]*w0.w + bones[4]*w1.x + bones[5]*w1.y + bones[6]*w1.z + bones[7]*w1.w + bones[8]*w8;",
    "  vec4 q = view * m * p; vec3 N = normalize((view * m * n).xyz);",
    "  q.xyz += N * outline; vN = N; vC = col; vP = q.xyz; vO = pos;",
    "  gl_Position = proj * q;",
    "}"
  ].join("\n");
  var FRAG = [
    "precision mediump float;",
    "varying vec3 vN; varying vec3 vC; varying vec3 vP; varying vec3 vO;",
    "uniform sampler2D face; uniform vec4 faceBox; uniform vec3 glow; uniform float outline; uniform float dirt; uniform float alpha;",
    "void main(){",
    "  if (outline > 0.0) { gl_FragColor = vec4(0.17, 0.07, 0.04, 1.0) * alpha; return; }",
    "  if (vC.r > 1.5) { gl_FragColor = vec4(glow * alpha, alpha * 0.85); return; }",
    "  vec3 N = normalize(vN); vec3 V = normalize(-vP); if (dot(N, V) < 0.0) { N = -N; }",
    "  vec3 L = normalize(vec3(-0.45, 0.85, 0.75));",
    "  float d = dot(N, L) * 0.5 + 0.5; float lit = 0.52 + 0.30 * smoothstep(0.38, 0.52, d) + 0.24 * smoothstep(0.62, 0.98, d);",
    "  vec3 c = vC;",
    "  if (faceBox.z > 0.0 && vO.z > 0.0) {",
    "    vec4 f = texture2D(face, vec2(0.5, 0.5) + (vO.xy - faceBox.xy) / faceBox.zw * vec2(1.0, -1.0));",
    "    float soft = mix(lit, 1.0, 0.55);",
    "    gl_FragColor = vec4(mix(c * soft, f.rgb / max(f.a, 0.01), f.a), 1.0); return;",
    "  }",
    "  float mud = sin(vO.x * 9.0 + 2.0) * sin(vO.y * 8.0 + 1.0) * sin(vO.z * 10.0);",
    "  c = mix(c, vec3(0.36, 0.27, 0.16), dirt * smoothstep(0.12, 0.3, mud) * 0.8);",
    "  float spec = pow(max(0.0, dot(reflect(-L, N), V)), 26.0) * 0.32;",
    "  float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.22;",
    "  gl_FragColor = vec4(c * lit + spec + rim * vec3(1.0, 0.8, 0.6), 1.0) * alpha;",
    "}"
  ].join("\n");

  var FLOATS = [[3, 0], [3, 12], [3, 24], [4, 36], [4, 52]];

  /* 有硬體加速但仍畫不動的裝置：連續 24 格平均每格超過 0.12 秒就回報太慢。
     傳入每一格的時間；切分頁等長時間停頓不算 */
  function slowGuard() {
    var before = 0, sum = 0, count = 0;
    return function (now) {
      var gap = now - before;
      before = now;
      if (gap > 900) { sum = count = 0; return false; }
      sum += gap;
      count += 1;
      if (count < 24) { return false; }
      var slow = sum / count > 120;
      sum = count = 0;
      return slow;
    };
  }

  /* 沒有硬體加速（改由 CPU 畫）時不建立：會拖慢整頁，按鈕都按不動。呼叫端改顯示插畫 */
  function renderer(canvas) {
    var gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
    if (!gl) { return null; }
    /* 有些瀏覽器即使用 CPU 畫也不回報，再看一次繪圖裝置名稱 */
    var info = gl.getExtension("WEBGL_debug_renderer_info");
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) {
      var lose = gl.getExtension("WEBGL_lose_context");
      if (lose) { lose.loseContext(); }
      return null;
    }
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (x) {
      var sh = gl.createShader(x[0]);
      gl.shaderSource(sh, x[1]);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    });
    ["pos", "nrm", "col", "w0", "w1"].forEach(function (n, i) { gl.bindAttribLocation(prog, i, n); });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { return null; }
    gl.useProgram(prog);
    var U = {};
    ["bones", "view", "proj", "outline", "squash", "dirt", "alpha", "faceBox", "glow"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (var a = 0; a < 5; a += 1) { gl.enableVertexAttribArray(a); }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

    function upload(mesh) {
      if (!mesh.n) { return null; }
      var vb = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.i), gl.STATIC_DRAW);
      return { vb: vb, ib: ib, count: mesh.i.length };
    }
    function release(b) { if (b) { gl.deleteBuffer(b.vb); gl.deleteBuffer(b.ib); } }

    function bind(b, bones, opts) {
      var all = new Float32Array(16 * 9);
      for (var i = 0; i < 9; i += 1) { all.set(Array.isArray(bones) ? bones[i] : bones, i * 16); }
      gl.uniformMatrix4fv(U.bones, false, all);
      gl.uniform2fv(U.squash, opts.squash || [0, 1]);
      gl.uniform1f(U.alpha, opts.alpha || 1);
      gl.uniform1f(U.dirt, opts.dirt || 0);
      gl.uniform4fv(U.faceBox, opts.faceBox || [0, 0, 0, 0]);
      gl.uniform3fv(U.glow, opts.glow || [1, 1, 1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vb);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
      FLOATS.forEach(function (p, k) { gl.vertexAttribPointer(k, p[0], gl.FLOAT, false, 72, p[1]); });
    }
    function triangles(b, outline, culled) {
      gl.uniform1f(U.outline, outline);
      if (culled) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); }
      gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
      if (culled) { gl.disable(gl.CULL_FACE); }
    }

    return {
      gl: gl, upload: upload, release: release,
      begin: function (fov, view) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        var proj = perspective(fov, 0.1, 30);
        proj[0] *= canvas.height / canvas.width;
        gl.uniformMatrix4fv(U.proj, false, proj);
        gl.uniformMatrix4fv(U.view, false, view);
      },
      /* bones：單一矩陣或 9 個；opts：squash、alpha、dirt、plain（不畫輪廓）、outline（粗細）、glow、faceBox */
      draw: function (b, bones, opts) {
        if (!b) { return; }
        opts = opts || {};
        bind(b, bones, opts);
        if (!opts.plain) { triangles(b, opts.outline || 0.022, true); }
        triangles(b, 0, false);
      },
      /* 影子：把球壓扁成深色半透明圓片 */
      shadow: function (ball, m) {
        gl.depthMask(false);
        bind(ball, m, { alpha: 0.16 });
        triangles(ball, 0.0001, true);
        gl.depthMask(true);
      },
      /* 臉部貼圖：source 為 2D canvas（邊長 2 的次方） */
      face: function (source) {
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    };
  }

  return {
    mul: mul, move: move, scale: scale, rotX: rotX, rotY: rotY, rotZ: rotZ, chain: chain, about: about, mix: mix, smooth: smooth,
    Mesh: Mesh, blobDistance: blobDistance, fieldOf: fieldOf, surface: surface, normal: normal, renderer: renderer, slowGuard: slowGuard
  };
})();
