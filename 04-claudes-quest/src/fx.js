/* Claude's Quest — screen effects. The board is drawn on a 2D canvas; from version 2 on, that canvas is
   run through a small WebGL pipeline: bright-pass → two rounds of separable blur at quarter size (bloom) →
   one composite shader (colour fringing, scanlines, glitch, ripples, forks, picture-in-picture, fades).
   If WebGL is not available the 2D canvas is simply shown as it is. */
(function (root) {
'use strict';
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS_BRIGHT = `precision mediump float; uniform sampler2D T; uniform vec2 px; varying vec2 v;
void main(){ vec3 c = (texture2D(T, v + px * vec2(-1., -1.)).rgb + texture2D(T, v + px * vec2(1., -1.)).rgb + texture2D(T, v + px * vec2(-1., 1.)).rgb + texture2D(T, v + px * vec2(1., 1.)).rgb) * .25;
  float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.45, .9, l), 1.); }`;
const FS_BLUR = `precision mediump float; uniform sampler2D T; uniform vec2 dir; varying vec2 v;
void main(){ vec3 c = texture2D(T, v).rgb * .227027;
  c += (texture2D(T, v + dir * 1.3846).rgb + texture2D(T, v - dir * 1.3846).rgb) * .316216;
  c += (texture2D(T, v + dir * 3.2308).rgb + texture2D(T, v - dir * 3.2308).rgb) * .070270;
  gl_FragColor = vec4(c, 1.); }`;
const FS = `precision mediump float;
uniform sampler2D T, B; uniform vec2 R; uniform float time, bloom, ca, scan, vig, curve, glitch, tiles, inset, hue, flash, wt, fade; uniform vec2 wc;
varying vec2 v;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 pix(vec2 u){ return texture2D(T, clamp(u, 0., 1.)).rgb; }
vec3 look(vec2 u, float a){ vec3 c = vec3(pix(u + vec2(a, 0.)).r, pix(u).g, pix(u - vec2(a, 0.)).b); return c + texture2D(B, clamp(u, 0., 1.)).rgb * bloom; }
void main(){
  vec2 u = v;
  if (tiles > 1.001) { vec2 q = (u - .5) * tiles + .5; u = fract(q); }
  vec2 c = u - .5; float r2 = dot(c, c);
  u = .5 + c * (1. + curve * r2);
  if (wt > 0.) { vec2 d = u - wc; d.x *= R.x / R.y; float dist = length(d), a = dist - wt * 1.3; u += normalize(d + 1e-5) * exp(-a * a * 80.) * (1. - wt) * .035; }
  if (glitch > 0.) { float band = floor(u.y * 26. + time * 9.); float n = rnd(vec2(band, floor(time * 20.))); if (n > 1. - glitch * .55) u.x += (rnd(vec2(band, 3.1 + floor(time * 20.))) - .5) * .16 * glitch; }
  float a = ca * (.5 + 3. * r2);
  vec3 col = look(u, a);
  if (inset > 0.) {                    // the screen inside the screen (inside the screen)
    float s = inset; vec2 q = (u - .5) / s + .5;
    for (int i = 0; i < 3; i++) { if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec2 e = min(q, 1. - q); float edge = smoothstep(0., .012, min(e.x, e.y)); col = mix(vec3(.9, .7, .35), look(q, a), edge); q = (q - .5) / s + .5; } }
  }
  col *= 1. - scan * (.5 + .5 * sin(v.y * R.y * 3.14159));
  col *= 1. - vig * r2 * 1.7;
  if (hue != 0.) { float h = hue * 6.2832; vec3 k = vec3(.57735); float cs = cos(h), sn = sin(h); col = col * cs + cross(k, col) * sn + k * dot(k, col) * (1. - cs); }
  if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) col = vec3(0.);
  col = mix(col, vec3(1.), clamp(flash, 0., 1.));
  col *= 1. - clamp(fade, 0., 1.);
  gl_FragColor = vec4(col, 1.);
}`;
const NAMES = ['time', 'bloom', 'ca', 'scan', 'vig', 'curve', 'glitch', 'tiles', 'inset', 'hue', 'flash', 'wt', 'fade'];
// resting values per era
const BASE = {                                        // keyed by board theme (render.js THEMES)
  0: { bloom: 0.45, vig: 0.9 }, 1: {}, 2: {},
  3: { bloom: 0.35, vig: 0.5 },
  4: { bloom: 0.8, vig: 0.8, ca: 0.0010, scan: 0.06 },
  5: { bloom: 0.7, vig: 1.0, ca: 0.0014 },
  6: { bloom: 0.55, vig: 0.7, scan: 0.05 },
  7: { bloom: 0.5, vig: 0.75 },
  8: { bloom: 0.6, vig: 1.0, ca: 0.0018, scan: 0.08 },
  9: { bloom: 0.95, vig: 1.35, scan: 0.12 },
  10: { bloom: 0.7, vig: 1.0, ca: 0.0022 },
  11: { bloom: 0.8, vig: 0.9, curve: 0.08 },
  12: { bloom: 1.0, vig: 0.9, ca: 0.0026, scan: 0.09, curve: 0.04 },
  13: { bloom: 0.75, vig: 1.1 },
  14: { bloom: 0.2, vig: 0.2 },
  15: { bloom: 0.5, vig: 0.75, ca: 0.0008 },
};

function FX(glCanvas, src) {
  this.cv = glCanvas; this.src = src; this.ok = false; this.on = true; this.level = 1; this.bw = 0; this.bh = 0;
  this.p = {}; this.kick = {}; NAMES.forEach(n => { this.p[n] = 0; this.kick[n] = 0; }); this.p.tiles = 1; this.wave = { x: .5, y: .5, t0: -1 };
  try {
    const gl = this.gl = glCanvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }) || glCanvas.getContext('experimental-webgl');
    if (!gl) return;
    const sh = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const vs = sh(gl.VERTEX_SHADER, VS);
    const prog = (fs, names) => { const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); const u = {}; names.forEach(n => { u[n] = gl.getUniformLocation(pr, n); }); return { pr, u }; };
    this.pBright = prog(FS_BRIGHT, ['T', 'px']); this.pBlur = prog(FS_BLUR, ['T', 'dir']); this.pMain = prog(FS, NAMES.concat(['R', 'wc', 'T', 'B']));
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    this.tSrc = tex(); this.tA = tex(); this.tB = tex(); this.fA = gl.createFramebuffer(); this.fB = gl.createFramebuffer();
    glCanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; if (this.onLost) this.onLost(); });
    this.ok = true;
  } catch (e) { this.ok = false; }
}
FX.prototype.active = function () { return this.ok && this.on; };
FX.prototype.setLevel = function (n) { this.level = n; };
// a transient: value decays to zero over `dur` seconds
FX.prototype.hit = function (name, amount, dur) { this.kick[name] = { a: amount, t0: performance.now() / 1000, d: dur || 0.5 }; };
FX.prototype.ripple = function (x, y) { this.wave = { x, y: 1 - y, t0: performance.now() / 1000 }; };
FX.prototype.frame = function (now) {
  if (!this.active()) return;
  const gl = this.gl, t = now / 1000, base = BASE[this.level] || {}, w = this.src.width, h = this.src.height;
  if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
  const bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2);
  if (bw !== this.bw || bh !== this.bh) {
    this.bw = bw; this.bh = bh;
    [[this.tA, this.fA], [this.tB, this.fB]].forEach(q => { gl.bindTexture(gl.TEXTURE_2D, q[0]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, q[1]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q[0], 0); });
  }
  const val = {};
  for (const n of NAMES) {
    const target = n === 'tiles' ? 1 : (base[n] || 0);
    this.p[n] += (target - this.p[n]) * 0.08;
    let x = this.p[n]; const k = this.kick[n];
    if (k) { const q = (t - k.t0) / k.d; if (q >= 1) this.kick[n] = 0; else x += k.a * (n === 'tiles' || n === 'inset' ? Math.sin(Math.PI * q) : (1 - q) * (1 - q)); }
    if (n === 'time') x = t % 1000;
    if (n === 'wt') { const q = (t - this.wave.t0) / 0.9; x = q > 0 && q < 1 ? q : 0; }
    if (n === 'hue' && this.level === 12) x += 0.04 * Math.sin(t * 0.7);
    if (n === 'glitch' && this.level === 10 && Math.sin(t * 0.9) > 0.995) x += 0.35;
    val[n] = x;
  }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tSrc); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.src); } catch (e) { this.ok = false; if (this.onLost) this.onLost(); return; }
  if (val.bloom > 0.01) {
    gl.viewport(0, 0, bw, bh);
    gl.useProgram(this.pBright.pr); gl.uniform1i(this.pBright.u.T, 0); gl.uniform2f(this.pBright.u.px, 1 / w, 1 / h); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(this.pBlur.pr); gl.uniform1i(this.pBlur.u.T, 0);
    for (let i = 0; i < 2; i++) { const r = i ? 2.2 : 1;
      gl.bindTexture(gl.TEXTURE_2D, this.tA); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fB); gl.uniform2f(this.pBlur.u.dir, r / bw, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindTexture(gl.TEXTURE_2D, this.tB); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA); gl.uniform2f(this.pBlur.u.dir, 0, r / bh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(this.pMain.pr);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tSrc);
  const u = this.pMain.u; for (const n of NAMES) gl.uniform1f(u[n], n === 'bloom' && val.bloom <= 0.01 ? 0 : val[n]);
  gl.uniform2f(u.R, w, h); gl.uniform2f(u.wc, this.wave.x, this.wave.y); gl.uniform1i(u.T, 0); gl.uniform1i(u.B, 1);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};
root.CQFX = FX;
})(typeof self !== 'undefined' ? self : this);
