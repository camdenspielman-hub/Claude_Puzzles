/* Claude's Quest — board renderer.
   Draws one engine state on a 2D canvas, in the style of whichever version of the game is running:
   1 ASCII · 2 flat tiles · 3 sprites · 4 neon rules · 5 nested rooms · 6 everything · 7 line art.
   Rooms are drawn recursively (a crate that contains a room shows that room, live), and the camera
   follows whichever room the player is in. */
(function (root) {
'use strict';
const E = root.CQEngine, TAU = Math.PI * 2, PAD = 0.13, FRAME = 0.42;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3), easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace', UI = '"Chakra Petch", "Trebuchet MS", Verdana, sans-serif';
const WORD = { CLAUDE: '#ff8a5c', CRATE: '#f2c14e', WALL: '#9db0e6', DISK: '#5ed7c5', QUEST: '#ffe08a', IS: '#f4f1e8', YOU: '#ff6fb1', PUSH: '#86e38a', STOP: '#ff6b5e', KEEP: '#5ed7c5', "'S": '#f4f1e8' };
const GOAL_LABEL = { 4: 'OUTBOX', 0: 'SEAT' };

const THEMES = {
  1: { kind: 'ascii', bg: '#0a0a0b', fg: '#cfcdc4', dim: '#5b5a55', hi: '#ffffff' },
  2: { kind: 'flat', bg: '#10131c', rock: '#262d42', rockHi: '#262d42', floor: '#181d2b', floorB: '#181d2b', line: '#232a40', wall: '#5a6990', wallHi: '#5a6990', wallLo: '#5a6990', crate: '#d8a23e', crateD: '#8f681c', crateHi: '#d8a23e', ok: '#f6dc8c', goal: '#d8a23e', disk: '#58cdbd', diskD: '#2c8478', claude: '#e2674a', claudeD: '#a8452f', eye: '#10131c', fg: '#e8e3d3', bgfx: 'none', shadow: 0, glow: 0 },
  3: { kind: 'sprite', bg: '#1b2231', bg2: '#0e121b', rock: '#39445f', rockHi: '#55648a', floor: '#252e42', floorB: '#2a344b', wall: '#7183b0', wallHi: '#9eaeda', wallLo: '#4c5a80', crate: '#e2aa4c', crateD: '#a06c22', crateHi: '#f6d38c', ok: '#ffe9a8', goal: '#f0c060', disk: '#5ed7c5', diskD: '#2a8a7d', claude: '#ea7150', claudeD: '#b34c32', eye: '#1a1420', fg: '#f1ecdf', bgfx: 'dots', shadow: 0.3, glow: 0 },
  4: { kind: 'sprite', bg: '#140f22', bg2: '#06040c', rock: '#2a2146', rockHi: '#4b3f86', floor: '#191330', floorB: '#1d1737', wall: '#6d5bd0', wallHi: '#a79bf5', wallLo: '#43368f', crate: '#f2b84b', crateD: '#9a6a1c', crateHi: '#ffe09a', ok: '#fff2c0', goal: '#f2b84b', disk: '#5ed7c5', diskD: '#2a8a7d', claude: '#ff7a55', claudeD: '#b84a2c', eye: '#150d1f', fg: '#efeaff', bgfx: 'grid', shadow: 0.4, glow: 1 },
  5: { kind: 'sprite', bg: '#0b1c26', bg2: '#03090d', rock: '#16404f', rockHi: '#2a7488', floor: '#0e2731', floorB: '#112e3a', wall: '#3fa3b5', wallHi: '#8fe0ec', wallLo: '#22697a', crate: '#f0b455', crateD: '#9c6a22', crateHi: '#ffdf9c', ok: '#fff2c0', goal: '#f0b455', disk: '#7de3d2', diskD: '#2a8a7d', claude: '#ff7d58', claudeD: '#b84a2c', eye: '#06141b', fg: '#e6fbff', bgfx: 'droste', shadow: 0.42, glow: 1 },
  6: { kind: 'sprite', bg: '#2a0a2e', bg2: '#0b0211', rock: '#5a1a5c', rockHi: '#c23a94', floor: '#2a0e38', floorB: '#331244', wall: '#ff5fa8', wallHi: '#ffb1da', wallLo: '#a82a6e', crate: '#ffc24a', crateD: '#b06c0c', crateHi: '#fff0a8', ok: '#ffffff', goal: '#ffd86a', disk: '#6ff5e0', diskD: '#17907c', claude: '#ff7a45', claudeD: '#c2431c', eye: '#1c0520', fg: '#fff3fb', bgfx: 'plasma', shadow: 0.45, glow: 1.5 },
  7: { kind: 'line', bg: '#06070b', bg2: '#06070b', rock: '#0c0e15', rockHi: '#3a3f52', floor: '#090b11', floorB: '#090b11', wall: '#8d93a8', wallHi: '#8d93a8', wallLo: '#8d93a8', crate: '#e9e6dd', crateD: '#8a8c98', crateHi: '#ffffff', ok: '#ffffff', goal: '#e9e6dd', disk: '#e9e6dd', diskD: '#8a8c98', claude: '#ff7d58', claudeD: '#b84a2c', eye: '#06070b', fg: '#e9e6dd', bgfx: 'stars', shadow: 0, glow: 0.7 },
};

function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// text at any scale (canvas fonts below ~1px are unreliable, so draw at 64px and scale)
function txt(ctx, s, x, y, size, font, col, weight) { ctx.save(); ctx.translate(x, y); ctx.scale(size / 64, size / 64); ctx.font = (weight || 600) + ' 64px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, 0, 4); ctx.restore(); }

function Renderer(canvas) {
  this.cv = canvas; this.ctx = canvas.getContext('2d');
  this.W = 300; this.H = 150; this.dpr = 1; this.safe = { x: 0, y: 0, w: 300, h: 150 };
  this.L = null; this.s = null; this.props = null; this.th = THEMES[1]; this.thB = null; this.wipe = 0; this.wipeDir = 0;
  this.anim = null; this.k = 1; this.ek = 1; this.cam = { x: 0, y: 0, s: 40 }; this.camSnap = true; this.focus = 0;
  this.parts = []; this.pop = {}; this.bump = null; this.face = 'd'; this.shake = 0; this.time = 0; this.last = 0; this.still = false;
  this.poses = []; this.byRoom = []; this.active = new Set(); this.sent = []; this.sat = []; this.winT = -1; this.stars = null;
}
Renderer.THEMES = THEMES; Renderer.WORD = WORD;

Renderer.prototype.resize = function (w, h, dpr, safe) {
  this.dpr = dpr; this.W = Math.max(2, Math.round(w * dpr)); this.H = Math.max(2, Math.round(h * dpr));
  if (this.cv.width !== this.W || this.cv.height !== this.H) { this.cv.width = this.W; this.cv.height = this.H; }
  this.safe = { x: safe.x * dpr, y: safe.y * dpr, w: Math.max(40, safe.w * dpr), h: Math.max(40, safe.h * dpr) };
};
Renderer.prototype.setTheme = function (n, wipe) {
  const T = THEMES[n] || THEMES[1];
  if (wipe && T !== this.th) { this.thB = T; this.wipe = 0; this.wipeT0 = performance.now(); this.wipeDur = wipe; }
  else { this.th = T; this.thB = null; }
};
Renderer.prototype.setStage = function (L, s) {
  this.L = L; this.anim = null; this.k = 1; this.parts = []; this.pop = {}; this.bump = null; this.face = 'd'; this.winT = -1; this.camSnap = true;
  this.setState(s);
};
Renderer.prototype.setState = function (s) {
  const L = this.L; this.s = s; this.props = E.propsOf(L, s);
  this.sent = E.sentences(L, s); this.active = new Set(); this.sent.forEach(z => z.ids.forEach(i => this.active.add(i)));
  this.sent.forEach(z => { const c = s[z.ids[0]]; if (L.cx[c] < 2 || L.cx[s[z.ids[1]]] !== L.cx[c] + 1) return; let g = -1, n = -1; for (let i = 0; i < L.n; i++) { const e = L.ents[i]; if (e.kind !== 'tok') continue; if (s[i] === c - 1 && e.text === "'S") g = i; if (s[i] === c - 2 && e.tt === 'noun') n = i; } if (g >= 0 && n >= 0) { this.active.add(g); this.active.add(n); z.lead = n; } });
  this.sat = L.goals.map(g => { for (let i = 0; i < L.n; i++) if (s[i] === g.cell && (g.want < 0 ? L.ents[i].box : L.ents[i].noun === g.want)) return true; return false; });
  // which room the camera should frame: the room every YOU shares, else the outermost
  let f = -1, any = false;
  for (let i = 0; i < L.n; i++) if (this.props[L.ents[i].noun] & E.YOU) { const r = L.cr[s[i]]; any = true; if (f === -1) f = r; else if (f !== r) f = 0; }
  if (any) this.focus = f;
};
/* Animate from `prev` to `s`. ev is the engine's event record; kind is 'move' | 'reset' | 'undo'. */
Renderer.prototype.update = function (s, prev, ev, dir, dur, kind) {
  const L = this.L, items = {}; let n = 0;
  const add = (i, from, to) => {
    if (from === to) return; n++;
    const fr = L.cr[from], tr = L.cr[to], fx = L.cx[from], fy = L.cy[from], tx = L.cx[to], ty = L.cy[to];
    const near = fr === tr && Math.abs(fx - tx) + Math.abs(fy - ty) === 1;
    items[i] = { fr, tr, fx, fy, tx, ty, dx: kind === 'move' ? E.DX[dir] : 0, dy: kind === 'move' ? E.DY[dir] : 0, kind: near ? 'slide' : fr === tr ? 'fly' : 'portal' };
  };
  if (kind === 'move' && ev) ev.moves.forEach(m => add(m.i, m.from, m.to)); else for (let i = 0; i < L.n; i++) add(i, prev[i], s[i]);
  const before = new Set(this.active);
  this.setState(s);
  if (kind === 'move') this.face = dir;
  this.anim = n && dur > 0 ? { t0: performance.now(), dur: kind === 'reset' ? dur * 3 : dur, items } : null; this.k = this.anim ? 0 : 1;
  this.active.forEach(i => { if (!before.has(i)) this.pop[i] = performance.now(); });
};
Renderer.prototype.nudge = function (dir) { this.bump = { dir, t0: performance.now() }; this.face = dir; };
Renderer.prototype.celebrate = function () { this.winT = performance.now(); };

Renderer.prototype.pose = function (i) {
  const L = this.L, a = this.anim && this.anim.items[i], k = this.k;
  if (!a || k >= 1) { const c = this.s[i]; return { room: L.cr[c], x: L.cx[c], y: L.cy[c], sc: 1, al: 1 }; }
  if (a.kind === 'slide') return { room: a.tr, x: lerp(a.fx, a.tx, this.ek), y: lerp(a.fy, a.ty, this.ek), sc: 1, al: 1 };
  if (a.kind === 'fly') { const e = easeIO(k); return { room: a.tr, x: lerp(a.fx, a.tx, e), y: lerp(a.fy, a.ty, e), sc: 1 + 0.2 * Math.sin(Math.PI * k), al: 1 }; }
  if (k < 0.5) { const q = k * 2; return { room: a.fr, x: a.fx + a.dx * q * 0.6, y: a.fy + a.dy * q * 0.6, sc: 1 - q * 0.8, al: 1 - q * 0.5 }; }
  const q = (k - 0.5) * 2; return { room: a.tr, x: a.tx - a.dx * (1 - q) * 0.6, y: a.ty - a.dy * (1 - q) * 0.6, sc: 0.2 + q * 0.8, al: 0.5 + q * 0.5 };
};
/* where room r sits in the outermost room's coordinates: origin and cell size */
Renderer.prototype.roomRect = function (r, guard) {
  if (r === 0 || (guard | 0) > 6) return { x: 0, y: 0, s: 1 };
  const R = this.L.rooms[r], p = this.poses[R.parent], P = this.roomRect(p.room, (guard | 0) + 1);
  const side = P.s * (1 - 2 * PAD), s = side / Math.max(R.w, R.h);
  return { x: P.x + (p.x + PAD) * P.s + (side - R.w * s) / 2, y: P.y + (p.y + PAD) * P.s + (side - R.h * s) / 2, s };
};
Renderer.prototype.toScreen = function (room, x, y) { const R = this.roomRect(room); return { x: (R.x + x * R.s) * this.cam.s + this.cam.x, y: (R.y + y * R.s) * this.cam.s + this.cam.y, s: R.s * this.cam.s }; };
Renderer.prototype.cellScreen = function (cell) { const L = this.L; return this.toScreen(L.cr[cell], L.cx[cell] + 0.5, L.cy[cell] + 0.5); };

Renderer.prototype.emit = function (cell, n, col, speed, life, grav) {
  if (this.still) return; const p = this.cellScreen(cell), s = p.s;
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.3 + Math.random()) * (speed || 1) * s; this.parts.push({ x: p.x + (Math.random() - .5) * s * .5, y: p.y + (Math.random() - .5) * s * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: (life || 0.6) * (0.6 + Math.random() * 0.8), col, r: s * (0.04 + Math.random() * 0.06), g: grav || 0 }); }
  if (this.parts.length > 900) this.parts.splice(0, this.parts.length - 900);
};
Renderer.prototype.ring = function (cell, col) { if (this.still) return; const p = this.cellScreen(cell); this.parts.push({ ring: true, x: p.x, y: p.y, r: p.s * 0.3, t: 0, life: 0.6, col }); };
Renderer.prototype.confetti = function (n) {
  if (this.still) return; const cols = ['#ff8a5c', '#f2c14e', '#5ed7c5', '#ff6fb1', '#86e38a', '#9db0e6'];
  for (let i = 0; i < n; i++) this.parts.push({ x: Math.random() * this.W, y: -20 - Math.random() * this.H * 0.3, vx: (Math.random() - .5) * 200 * this.dpr, vy: (100 + Math.random() * 300) * this.dpr, t: 0, life: 2.2 + Math.random(), col: cols[i % cols.length], r: (3 + Math.random() * 4) * this.dpr, g: 300 * this.dpr, sq: true });
};

/* ---------- the frame ---------- */
Renderer.prototype.frame = function (now) {
  if (!this.L) return;
  const L = this.L, dt = Math.min(0.05, (now - this.last) / 1000 || 0.016); this.last = now; this.time = this.still ? 0 : now / 1000; this.dt = dt;
  if (this.anim) { this.k = clamp((now - this.anim.t0) / this.anim.dur, 0, 1); this.ek = easeOut(this.k); if (this.k >= 1) this.anim = null; } else this.k = 1;
  // poses
  this.poses.length = L.n; this.byRoom.length = L.rooms.length; for (let r = 0; r < L.rooms.length; r++) this.byRoom[r] = [];
  for (let i = 0; i < L.n; i++) { const p = this.pose(i); p.i = i; this.poses[i] = p; }
  if (this.bump) { const q = (now - this.bump.t0) / 130; if (q >= 1) this.bump = null; else { const o = Math.sin(Math.PI * q) * 0.14, dx = E.DX[this.bump.dir] * o, dy = E.DY[this.bump.dir] * o; for (let i = 0; i < L.n; i++) if (this.props[L.ents[i].noun] & E.YOU) { this.poses[i].x += dx; this.poses[i].y += dy; } } }
  for (let i = 0; i < L.n; i++) this.byRoom[this.poses[i].room].push(this.poses[i]);
  this.camera(dt);
  // draw, once per theme while a new one is wiping in
  this.scene(this.th);
  if (this.thB) {
    const q = clamp((now - this.wipeT0) / this.wipeDur, 0, 1), ctx = this.ctx; this.wipe = q;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const y = easeIO(q) * this.H;
    ctx.beginPath(); ctx.rect(0, 0, this.W, y); ctx.clip(); this.scene(this.thB); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.9 * (1 - q); ctx.fillRect(0, y - 2 * this.dpr, this.W, 3 * this.dpr); ctx.globalAlpha = 1;
    if (q >= 1) { this.th = this.thB; this.thB = null; }
  }
  this.drawParts(dt);
};

Renderer.prototype.camera = function (dt) {
  const L = this.L, R = L.rooms[this.focus], rect = this.roomRect(this.focus), S = this.safe;
  const ascii = this.th.kind === 'ascii' && !this.thB, m = (ascii ? 1.5 : 0.75) * rect.s;
  const fw = R.w * rect.s + 2 * m, fh = R.h * rect.s + 2 * m;
  const maxCell = (ascii ? 46 : clamp(760 / Math.max(L.rooms[0].w, L.rooms[0].h), 104, 150)) * this.dpr;
  const s = Math.min(S.w / fw, S.h / fh, maxCell / rect.s);
  const wcx = rect.x + R.w * rect.s / 2, wcy = rect.y + R.h * rect.s / 2, scx = S.x + S.w / 2, scy = S.y + S.h / 2;
  const c = this.cam;
  if (this.camSnap || this.still) { c.s = s; c.x = scx - wcx * s; c.y = scy - wcy * s; this.camSnap = false; return; }
  const a = 1 - Math.exp(-dt * 6.5);
  // move the world point under the screen centre, and the zoom in log space
  let cx = (scx - c.x) / c.s, cy = (scy - c.y) / c.s;
  const ns = Math.exp(lerp(Math.log(c.s), Math.log(s), a));
  // while zooming, converge the centre at the same rate in screen terms
  cx = lerp(cx, wcx, a); cy = lerp(cy, wcy, a);
  c.s = ns; c.x = scx - cx * ns; c.y = scy - cy * ns;
};

Renderer.prototype.scene = function (T) {
  const ctx = this.ctx, c = this.cam;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  this.backdrop(T);
  let sx = 0, sy = 0; if (this.shake > 0.01 && !this.still) { sx = (Math.random() - .5) * this.shake * this.dpr; sy = (Math.random() - .5) * this.shake * this.dpr; }
  ctx.setTransform(c.s, 0, 0, c.s, c.x + sx, c.y + sy);
  this.room(0, 0, c.s, T, true);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};
Renderer.prototype.tickShake = function () { this.shake *= 0.86; };

/* ---------- backdrops (screen space) ---------- */
Renderer.prototype.backdrop = function (T) {
  const ctx = this.ctx, W = this.W, H = this.H, t = this.time, d = this.dpr;
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  if (T.kind === 'ascii' || T.bgfx === 'none') return;
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.1, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, T.bg); g.addColorStop(1, T.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (T.bgfx === 'dots') {
    const sp = 34 * d, ox = (t * 6 * d) % sp, oy = (t * 4 * d) % sp; ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = -sp + oy; y < H; y += sp) for (let x = -sp + ox; x < W; x += sp) ctx.fillRect(x, y, 2 * d, 2 * d);
  } else if (T.bgfx === 'grid') {
    const sp = 46 * d, oy = (t * 10 * d) % sp; ctx.lineWidth = d; ctx.strokeStyle = 'rgba(140,120,255,0.09)'; ctx.beginPath();
    for (let x = (W / 2) % sp; x < W; x += sp) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = oy; y < H; y += sp) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    const sw = ((t * 0.12) % 1.4 - 0.2) * H; const lg = ctx.createLinearGradient(0, sw - 60 * d, 0, sw + 60 * d); lg.addColorStop(0, 'rgba(160,140,255,0)'); lg.addColorStop(.5, 'rgba(160,140,255,0.07)'); lg.addColorStop(1, 'rgba(160,140,255,0)'); ctx.fillStyle = lg; ctx.fillRect(0, sw - 60 * d, W, 120 * d);
  } else if (T.bgfx === 'droste') {
    const ph = (t * 0.16) % 1, base = Math.max(W, H) * 0.9; ctx.lineWidth = 1.5 * d;
    for (let k = 0; k < 11; k++) { const q = k + ph, sz = base * Math.pow(0.68, q); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(q * 0.21 + Math.sin(t * 0.2) * 0.1); ctx.strokeStyle = 'rgba(127,214,227,' + (0.03 + 0.09 * Math.min(1, q / 3)) + ')'; rr(ctx, -sz / 2, -sz / 2, sz, sz, sz * 0.06); ctx.stroke(); ctx.restore(); }
  } else if (T.bgfx === 'plasma') {
    ctx.globalCompositeOperation = 'lighter';
    const cols = ['255,95,168', '255,140,60', '120,80,255', '60,220,200'];
    for (let k = 0; k < 4; k++) { const x = W * (0.5 + 0.42 * Math.sin(t * (0.21 + k * 0.07) + k * 2)), y = H * (0.5 + 0.42 * Math.cos(t * (0.17 + k * 0.05) + k)), r = Math.max(W, H) * (0.35 + 0.1 * Math.sin(t * 0.5 + k)); const pg = ctx.createRadialGradient(x, y, 0, x, y, r); pg.addColorStop(0, 'rgba(' + cols[k] + ',0.22)'); pg.addColorStop(1, 'rgba(' + cols[k] + ',0)'); ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H); }
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.05); const far = Math.max(W, H);
    for (let k = 0; k < 14; k++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,200,120,0.025)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(far, -far * 0.06); ctx.lineTo(far, far * 0.06); ctx.fill(); }
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 40; k++) { const sp = 0.15 + (k % 7) * 0.05, x = ((k * 97.3 + t * 300 * sp * d) % (W + 200)) - 100, y = (k * 53.7 * d * 3) % H; ctx.globalAlpha = 0.08 + (k % 5) * 0.03; ctx.fillRect(x, y, 40 * sp * d * 3, d); } ctx.globalAlpha = 1;
  } else if (T.bgfx === 'stars') {
    if (!this.stars) { this.stars = []; for (let k = 0; k < 90; k++) this.stars.push([Math.random(), Math.random(), Math.random()]); }
    for (const s of this.stars) { ctx.globalAlpha = 0.12 + 0.25 * (0.5 + 0.5 * Math.sin(t * (0.4 + s[2]) + s[2] * 40)); ctx.fillStyle = '#e9e6dd'; ctx.fillRect(s[0] * W, ((s[1] + t * 0.004 * (0.3 + s[2])) % 1) * H, (1 + s[2]) * d, (1 + s[2]) * d); } ctx.globalAlpha = 1;
  }
};

/* ---------- rooms ---------- */
Renderer.prototype.room = function (r, depth, px, T, isRoot) {
  const R = this.L.rooms[r];
  const RT = (R.style === 'ascii' || T.kind === 'ascii') ? THEMES[1] : T;
  if (RT.kind === 'ascii') this.asciiRoom(R, depth, px, RT, isRoot); else this.vecRoom(R, depth, px, RT, isRoot);
};
Renderer.prototype.frameOf = function (R, isRoot) { const m = Math.max(R.w, R.h); return isRoot ? { bx: FRAME, by: FRAME } : { bx: PAD * m / (1 - 2 * PAD) + (m - R.w) / 2, by: PAD * m / (1 - 2 * PAD) + (m - R.h) / 2 }; };

Renderer.prototype.asciiRoom = function (R, depth, px, T, isRoot) {
  const ctx = this.ctx, L = this.L, w = R.w, h = R.h, s = this.s, f = this.frameOf(R, isRoot);
  ctx.fillStyle = T.bg; ctx.fillRect(isRoot ? -1.2 : 0, isRoot ? -1.2 : 0, w + (isRoot ? 2.4 : 0), h + (isRoot ? 2.4 : 0));
  if (!isRoot) for (const d of 'udlr') { const k = R.doors[d]; if (k < 0) continue; if (d === 'l') ctx.fillRect(-f.bx, k, f.bx, 1); else if (d === 'r') ctx.fillRect(w, k, f.bx, 1); else if (d === 'u') ctx.fillRect(k, -f.by, 1, f.by); else ctx.fillRect(k, h, 1, f.by); }
  if (px < 3) return;
  const g = (ch, x, y, col) => txt(ctx, ch, x + 0.5, y + 0.5, 0.95, MONO, col, 600);
  if (isRoot) { for (let x = -1; x <= w; x++) { g('#', x, -1, T.dim); g('#', x, h, T.dim); } for (let y = 0; y < h; y++) { g('#', -1, y, T.dim); g('#', w, y, T.dim); } }
  const ch = new Array(w * h).fill(''), col = new Array(w * h).fill(T.fg), goalAt = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = R.off + y * w + x; if (L.stat[c]) { ch[y * w + x] = '#'; col[y * w + x] = L.wallc[c] === 2 ? T.dim : T.fg; } }
  L.goals.forEach(G => { if (L.cr[G.cell] !== R.i) return; const k = G.cell - R.off; goalAt[k] = G.want === E.NOUN.DISK ? 2 : 1; ch[k] = G.want === E.NOUN.DISK ? 'o' : '.'; col[k] = T.fg; });
  const order = { tok: 0, wall: 1, disk: 2, crate: 3, room: 3, claude: 4 };
  const list = this.byRoom[R.i].slice().sort((a, b) => order[L.ents[a.i].kind] - order[L.ents[b.i].kind]);
  for (const p of list) {
    const e = L.ents[p.i], x = Math.round(p.x), y = Math.round(p.y); if (x < 0 || y < 0 || x >= w || y >= h) continue; const k = y * w + x, ga = goalAt[k];
    const ghost = !(this.props[e.noun] & E.SOLID);
    ch[k] = e.kind === 'claude' ? (ga === 1 ? '+' : '@') : e.kind === 'crate' ? (ga === 1 ? '*' : '$') : e.kind === 'disk' ? (ga === 2 ? '%' : '&') : e.kind === 'wall' ? '#' : e.kind === 'room' ? '0' : e.text[0];
    col[k] = ghost ? T.dim : e.kind === 'claude' ? T.hi : T.fg;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ch[y * w + x]) g(ch[y * w + x], x, y, col[y * w + x]);
};

Renderer.prototype.vecRoom = function (R, depth, px, T, isRoot) {
  const ctx = this.ctx, L = this.L, w = R.w, h = R.h, t = this.time, f = this.frameOf(R, isRoot), line = T.kind === 'line', flat = T.kind === 'flat';
  if (isRoot) {
    if (T.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; rr(ctx, -FRAME + 0.1, -FRAME + 0.16, w + 2 * FRAME, h + 2 * FRAME, 0.3); ctx.fill(); }
    ctx.fillStyle = T.rock; rr(ctx, -FRAME, -FRAME, w + 2 * FRAME, h + 2 * FRAME, flat ? 0.02 : 0.3); ctx.fill();
    if (!flat) { ctx.strokeStyle = T.rockHi; ctx.lineWidth = line ? 0.03 : 0.05; rr(ctx, -FRAME + 0.03, -FRAME + 0.03, w + 2 * FRAME - 0.06, h + 2 * FRAME - 0.06, 0.28); ctx.stroke(); }
  }
  ctx.fillStyle = T.floor; ctx.fillRect(0, 0, w, h);
  // doorways through the frame
  for (const d of 'udlr') {
    const k = R.doors[d]; if (k < 0) continue; ctx.fillStyle = T.floorB;
    if (d === 'l') ctx.fillRect(-f.bx, k, f.bx + 0.01, 1); else if (d === 'r') ctx.fillRect(w - 0.01, k, f.bx + 0.01, 1); else if (d === 'u') ctx.fillRect(k, -f.by, 1, f.by + 0.01); else ctx.fillRect(k, h - 0.01, 1, f.by + 0.01);
    if (px > 9) { // chevrons, pulsing outward
      const ph = (t * 1.2) % 1, cx = d === 'l' ? -f.bx * 0.5 : d === 'r' ? w + f.bx * 0.5 : k + 0.5, cy = d === 'u' ? -f.by * 0.5 : d === 'd' ? h + f.by * 0.5 : k + 0.5, sz = Math.min(0.2, (d === 'l' || d === 'r' ? f.bx : f.by) * 0.3);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(d === 'r' ? 0 : d === 'd' ? Math.PI / 2 : d === 'l' ? Math.PI : -Math.PI / 2); ctx.strokeStyle = T.goal; ctx.globalAlpha *= 0.35 + 0.5 * (1 - ph); ctx.lineWidth = sz * 0.35; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-sz * .5, -sz); ctx.lineTo(sz * .5, 0); ctx.lineTo(-sz * .5, sz); ctx.stroke(); ctx.restore();
    }
  }
  // cells
  const detail = px > 6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = R.off + y * w + x;
    if (L.stat[c]) {
      if (L.wallc[c] === 2) { ctx.fillStyle = T.rock; ctx.fillRect(x - 0.01, y - 0.01, 1.02, 1.02); }
      else this.wall(T, x, y, px, 1);
    } else if (detail) {
      if (flat) { ctx.strokeStyle = T.line; ctx.lineWidth = 0.03; ctx.strokeRect(x + 0.015, y + 0.015, 0.97, 0.97); }
      else if (!line && ((x + y) & 1)) { ctx.fillStyle = T.floorB; ctx.fillRect(x, y, 1, 1); }
      else if (line) { ctx.fillStyle = 'rgba(233,230,221,0.10)'; ctx.fillRect(x + 0.47, y + 0.47, 0.06, 0.06); }
    }
  }
  // the lip where bedrock meets floor
  if (detail && !flat) {
    ctx.strokeStyle = T.rockHi; ctx.lineWidth = line ? 0.035 : 0.05; ctx.beginPath();
    const rock = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? !this.isDoor(R, x, y) : (L.stat[R.off + y * w + x] && L.wallc[R.off + y * w + x] === 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (rock(x, y)) continue; if (rock(x - 1, y)) { ctx.moveTo(x, y); ctx.lineTo(x, y + 1); } if (rock(x + 1, y)) { ctx.moveTo(x + 1, y); ctx.lineTo(x + 1, y + 1); } if (rock(x, y - 1)) { ctx.moveTo(x, y); ctx.lineTo(x + 1, y); } if (rock(x, y + 1)) { ctx.moveTo(x, y + 1); ctx.lineTo(x + 1, y + 1); } }
    ctx.stroke();
  }
  // targets
  for (let gi = 0; gi < L.goals.length; gi++) { const G = L.goals[gi]; if (L.cr[G.cell] !== R.i) continue; this.goal(T, L.cx[G.cell], L.cy[G.cell], G.want, this.sat[gi], px); }
  // sentence underlines
  if (px > 5) for (const z of this.sent) {
    const a = this.poses[z.lead !== undefined ? z.lead : z.ids[0]], b = this.poses[z.ids[2]]; if (a.room !== R.i || b.room !== R.i) continue;
    ctx.save(); ctx.strokeStyle = WORD[z.prop] || '#fff'; ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.globalAlpha *= 0.55 + 0.25 * Math.sin(t * 4);
    if (T.glow && px > 12) { ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = px * 0.5; }
    ctx.beginPath(); ctx.moveTo(a.x + 0.5, a.y + 0.5); ctx.lineTo(b.x + 0.5, b.y + 0.5); ctx.stroke(); ctx.restore();
  }
  // things
  const layer = p => { const e = L.ents[p.i]; return !(this.props[e.noun] & E.SOLID) ? 0 : e.kind === 'tok' ? 1 : e.kind === 'claude' ? 3 : 2; };
  const list = this.byRoom[R.i].slice().sort((a, b) => layer(a) - layer(b) || a.y - b.y);
  for (const p of list) {
    const e = L.ents[p.i], pr = this.props[e.noun], ghost = !(pr & E.SOLID), you = !!(pr & E.YOU);
    ctx.save(); ctx.translate(p.x + 0.5, p.y + 0.5); if (p.sc !== 1) ctx.scale(p.sc, p.sc); ctx.globalAlpha *= p.al * (ghost && e.kind !== 'room' ? 0.3 : 1);
    if (e.kind === 'claude') this.claude(T, px, p.i, you, ghost);
    else if (e.kind === 'crate') this.crate(T, px, this.onGoal(p.i), you, ghost);
    else if (e.kind === 'disk') this.disk(T, px, this.onGoal(p.i));
    else if (e.kind === 'wall') { ctx.translate(-0.5, -0.5); this.wall(T, 0, 0, px, ghost ? 0 : 1); }
    else if (e.kind === 'tok') this.token(T, px, e.text, this.active.has(p.i), p.i);
    else if (e.kind === 'room') this.roomCrate(T, px * p.sc, e, depth, you, this.onGoal(p.i), ghost);
    ctx.restore();
  }
};
Renderer.prototype.isDoor = function (R, x, y) { return (x < 0 && R.doors.l === y) || (x >= R.w && R.doors.r === y) || (y < 0 && R.doors.u === x) || (y >= R.h && R.doors.d === x); };
Renderer.prototype.onGoal = function (i) { const L = this.L, c = this.s[i]; for (let g = 0; g < L.goals.length; g++) if (L.goals[g].cell === c && this.sat[g]) { const G = L.goals[g]; if (G.want < 0 ? L.ents[i].box : L.ents[i].noun === G.want) return true; } return false; };

/* ---------- sprites (drawn in a unit cell) ---------- */
Renderer.prototype.wall = function (T, x, y, px, solid) {
  const ctx = this.ctx;
  if (!solid) { ctx.strokeStyle = T.wall; ctx.lineWidth = 0.05; ctx.setLineDash([0.12, 0.1]); ctx.strokeRect(x + 0.08, y + 0.08, 0.84, 0.84); ctx.setLineDash([]); return; }
  if (T.kind === 'line') { ctx.strokeStyle = T.wall; ctx.lineWidth = 0.05; ctx.strokeRect(x + 0.06, y + 0.06, 0.88, 0.88); ctx.beginPath(); ctx.moveTo(x + 0.06, y + 0.06); ctx.lineTo(x + 0.94, y + 0.94); ctx.stroke(); return; }
  ctx.fillStyle = T.wall; ctx.fillRect(x, y, 1.005, 1.005);
  if (T.kind === 'sprite' && px > 6) { ctx.fillStyle = T.wallHi; ctx.fillRect(x, y, 1, 0.14); ctx.fillStyle = T.wallLo; ctx.fillRect(x, y + 0.84, 1, 0.16); if (px > 14) { ctx.fillStyle = T.wallLo; ctx.fillRect(x + 0.48, y + 0.14, 0.04, 0.35); ctx.fillRect(x, y + 0.49, 1, 0.04); ctx.fillRect(x + 0.22, y + 0.53, 0.04, 0.31); ctx.fillRect(x + 0.74, y + 0.53, 0.04, 0.31); } }
  else if (T.kind === 'flat' && px > 6) { ctx.strokeStyle = T.bg; ctx.lineWidth = 0.05; ctx.strokeRect(x + 0.025, y + 0.025, 0.95, 0.95); }
};
Renderer.prototype.goal = function (T, x, y, want, sat, px) {
  const ctx = this.ctx, t = this.time, N = E.NOUN, cx = x + 0.5, cy = y + 0.5, pulse = 0.5 + 0.5 * Math.sin(t * 3 + x + y);
  ctx.save(); ctx.translate(cx, cy);
  const col = want === N.DISK ? T.disk : want === N.CLAUDE ? T.claude : want === N.QUEST ? WORD.QUEST : T.goal;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 0.055;
  if (want === N.CRATE || want < 0) {
    if (T.kind === 'flat') { ctx.fillRect(-0.12, -0.12, 0.24, 0.24); }
    else { ctx.globalAlpha *= sat ? 0.9 : 0.55 + 0.3 * pulse; ctx.rotate(Math.PI / 4); ctx.strokeRect(-0.17, -0.17, 0.34, 0.34); ctx.fillRect(-0.06, -0.06, 0.12, 0.12); }
  } else if (want === N.DISK) {
    ctx.globalAlpha *= sat ? 0.9 : 0.6 + 0.3 * pulse; ctx.setLineDash([0.1, 0.08]); ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillRect(-0.14, -0.03, 0.28, 0.06);
  } else {
    ctx.globalAlpha *= sat ? 1 : 0.6 + 0.3 * pulse; ctx.setLineDash([0.14, 0.1]); ctx.lineDashOffset = -t * 0.3; rr(ctx, -0.42, -0.42, 0.84, 0.84, want === N.CLAUDE ? 0.3 : 0.08); ctx.stroke(); ctx.setLineDash([]);
    if (px > 22 && GOAL_LABEL[want]) txt(ctx, GOAL_LABEL[want], 0, 0, 0.17, UI, col, 700);
  }
  ctx.restore();
};
Renderer.prototype.eyes = function (cx, cy, sep, sz, col, closed) {
  const ctx = this.ctx, d = this.face, ex = E.DX[d] * sz * 0.9, ey = E.DY[d] * sz * 0.7, t = this.time;
  const blink = closed || ((t * 0.37 + cx) % 1) > 0.965;
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = sz * 0.45; ctx.lineCap = 'round';
  for (const sgn of [-1, 1]) { const x = cx + sgn * sep + ex, y = cy + ey; if (blink) { ctx.beginPath(); ctx.moveTo(x - sz * 0.8, y); ctx.lineTo(x + sz * 0.8, y); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(x, y, sz * 0.72, sz, 0, 0, TAU); ctx.fill(); } }
};
Renderer.prototype.claude = function (T, px, i, you, ghost) {
  const ctx = this.ctx, t = this.time, flat = T.kind === 'flat';
  const bob = you && !flat ? Math.sin(t * 4.2 + i * 1.7) * 0.022 : 0, win = this.winT > 0 ? Math.max(0, 1 - (performance.now() - this.winT) / 900) : 0, hop = win ? -Math.abs(Math.sin(win * Math.PI * 3)) * 0.18 : 0;
  if (T.shadow && !ghost) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; ctx.beginPath(); ctx.ellipse(0, 0.36, 0.3, 0.08, 0, 0, TAU); ctx.fill(); }
  ctx.translate(0, bob + hop);
  if (px > 9 && !flat) { ctx.strokeStyle = T.claude; ctx.lineWidth = 0.07; ctx.lineCap = 'round'; ctx.beginPath(); for (const a of [-0.5, 0, 0.5]) { ctx.moveTo(Math.sin(a) * 0.3, -0.3); ctx.lineTo(Math.sin(a) * 0.46, -0.3 - Math.cos(a) * 0.16); } ctx.stroke(); }
  if (T.glow && px > 14 && you) { ctx.shadowColor = T.claude; ctx.shadowBlur = px * 0.35 * T.glow; }
  ctx.fillStyle = T.claude; rr(ctx, -0.36, -0.33, 0.72, 0.68, flat ? 0.1 : 0.27); ctx.fill(); ctx.shadowBlur = 0;
  if (px > 9) {
    if (!flat) { ctx.fillStyle = T.claudeD; rr(ctx, -0.27, 0.27, 0.19, 0.12, 0.05); ctx.fill(); rr(ctx, 0.08, 0.27, 0.19, 0.12, 0.05); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, -0.27, -0.27, 0.54, 0.14, 0.07); ctx.fill(); }
    this.eyes(0, -0.02, 0.135, flat ? 0.06 : 0.085, T.eye, !you);
    if (!you && px > 20) txt(ctx, 'z', 0.33, -0.36 + Math.sin(t * 2) * 0.03, 0.2, UI, T.fg, 700);
  }
};
Renderer.prototype.crate = function (T, px, ok, you, ghost) {
  const ctx = this.ctx, s = 0.4, line = T.kind === 'line';
  if (T.shadow && !ghost) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; rr(ctx, -s + 0.05, -s + 0.1, 2 * s, 2 * s, 0.08); ctx.fill(); }
  if (line) { ctx.strokeStyle = ok ? T.ok : T.crate; ctx.lineWidth = 0.055; ctx.fillStyle = ok ? 'rgba(255,255,255,0.14)' : T.floor; rr(ctx, -s, -s, 2 * s, 2 * s, 0.06); ctx.fill(); ctx.stroke(); if (px > 9) { ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.globalAlpha *= 0.4; ctx.stroke(); } return; }
  if (ok && T.glow && px > 14) { ctx.shadowColor = T.ok; ctx.shadowBlur = px * 0.4 * T.glow; }
  ctx.fillStyle = ok ? T.ok : T.crate; rr(ctx, -s, -s, 2 * s, 2 * s, T.kind === 'flat' ? 0.03 : 0.08); ctx.fill(); ctx.shadowBlur = 0;
  if (px > 7) {
    ctx.strokeStyle = T.crateD; ctx.lineWidth = 0.06; ctx.lineCap = 'butt';
    if (T.kind === 'flat') ctx.strokeRect(-s + 0.1, -s + 0.1, 2 * s - 0.2, 2 * s - 0.2);
    else { rr(ctx, -s + 0.08, -s + 0.08, 2 * s - 0.16, 2 * s - 0.16, 0.04); ctx.stroke(); if (!you) { ctx.beginPath(); ctx.moveTo(-s + 0.1, -s + 0.1); ctx.lineTo(s - 0.1, s - 0.1); ctx.moveTo(s - 0.1, -s + 0.1); ctx.lineTo(-s + 0.1, s - 0.1); ctx.stroke(); } ctx.fillStyle = T.crateHi; ctx.globalAlpha *= 0.5; ctx.fillRect(-s + 0.04, -s + 0.03, 2 * s - 0.08, 0.05); ctx.globalAlpha /= 0.5; }
    if (you) this.eyes(0, -0.02, 0.13, 0.08, T.eye, false);
  }
};
Renderer.prototype.disk = function (T, px, ok) {
  const ctx = this.ctx, s = 0.34;
  if (T.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; ctx.fillRect(-s + 0.05, -s + 0.1, 2 * s, 2 * s); }
  if (ok && T.glow && px > 14) { ctx.shadowColor = T.disk; ctx.shadowBlur = px * 0.4; }
  ctx.fillStyle = T.disk; ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s - 0.13, -s); ctx.lineTo(s, -s + 0.13); ctx.lineTo(s, s); ctx.lineTo(-s, s); ctx.closePath();
  if (T.kind === 'line') { ctx.strokeStyle = T.disk; ctx.lineWidth = 0.055; ctx.fillStyle = T.floor; ctx.fill(); ctx.stroke(); } else ctx.fill(); ctx.shadowBlur = 0;
  if (px > 8) { ctx.fillStyle = T.diskD; ctx.fillRect(-0.17, -s, 0.3, 0.2); ctx.fillStyle = T.kind === 'line' ? T.floor : '#f4f1e8'; ctx.fillRect(0.02, -s + 0.04, 0.07, 0.12); ctx.fillRect(-0.22, 0.04, 0.44, 0.24); if (ok) { ctx.fillStyle = T.diskD; ctx.fillRect(-0.16, 0.1, 0.32, 0.03); ctx.fillRect(-0.16, 0.18, 0.2, 0.03); } }
};
Renderer.prototype.token = function (T, px, text, active, i) {
  const ctx = this.ctx, col = WORD[text] || '#ffffff', s = 0.44;
  const pt = this.pop[i] ? (performance.now() - this.pop[i]) / 380 : 1; if (pt < 1) { const k = 1 + 0.28 * Math.sin(Math.PI * pt) * (1 - pt); ctx.scale(k, k); } else if (this.pop[i]) delete this.pop[i];
  if (active) { if (T.glow && px > 12) { ctx.shadowColor = col; ctx.shadowBlur = px * 0.45 * T.glow; } ctx.fillStyle = col; rr(ctx, -s, -s, 2 * s, 2 * s, 0.1); ctx.fill(); ctx.shadowBlur = 0; }
  else { ctx.fillStyle = 'rgba(8,6,14,0.86)'; rr(ctx, -s, -s, 2 * s, 2 * s, 0.1); ctx.fill(); ctx.strokeStyle = col; ctx.globalAlpha *= 0.75; ctx.lineWidth = 0.045; ctx.stroke(); }
  if (px < 7) return;
  const ink = active ? '#16101c' : col;
  if (text.length <= 4) txt(ctx, text, 0, 0, text.length <= 2 ? 0.48 : text.length === 3 ? 0.38 : 0.3, UI, ink, 700);
  else { const a = text.slice(0, 3), b = text.slice(3); txt(ctx, a, 0, -0.17, 0.33, UI, ink, 700); txt(ctx, b, 0, 0.17, 0.33, UI, ink, 700); }
};
Renderer.prototype.roomCrate = function (T, px, e, depth, you, ok, ghost) {
  const ctx = this.ctx, L = this.L, q = e.inner, Rq = L.rooms[q], s = 0.47, line = T.kind === 'line', t = this.time;
  const side = 1 - 2 * PAD, sc = side / Math.max(Rq.w, Rq.h), ox = -0.5 + PAD + (side - Rq.w * sc) / 2, oy = -0.5 + PAD + (side - Rq.h * sc) / 2;
  if (ghost) { // a room nobody has made solid yet: the shell is only an outline
    ctx.save(); ctx.strokeStyle = line ? T.crate : T.crateHi; ctx.globalAlpha *= 0.55; ctx.lineWidth = 0.03; ctx.setLineDash([0.09, 0.07]); ctx.lineDashOffset = -t * 0.25; rr(ctx, -s, -s, 2 * s, 2 * s, 0.07); ctx.stroke(); ctx.restore();
  } else {
    if (T.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; rr(ctx, -s + 0.05, -s + 0.1, 2 * s, 2 * s, 0.07); ctx.fill(); }
    if ((ok || you) && T.glow && px > 14) { ctx.shadowColor = you ? WORD.YOU : T.ok; ctx.shadowBlur = px * 0.3 * T.glow; }
    ctx.fillStyle = line ? T.rock : T.crate; rr(ctx, -s, -s, 2 * s, 2 * s, 0.07); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = line ? (ok ? T.ok : T.crate) : ok ? T.ok : T.crateD; ctx.lineWidth = ok ? 0.05 : 0.035; ctx.stroke();
    if (!line && px > 16) { ctx.fillStyle = T.crateD; for (const cx of [-s + 0.045, s - 0.045]) for (const cy of [-s + 0.045, s - 0.045]) { ctx.beginPath(); ctx.arc(cx, cy, 0.018, 0, TAU); ctx.fill(); } }
  }
  ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc);
  if (px * sc >= 1.6 && depth < 7) this.room(q, depth + 1, px * sc, T, false); else { ctx.fillStyle = T.floor; ctx.fillRect(0, 0, Rq.w, Rq.h); }
  ctx.restore();
  if (!ghost) { ctx.strokeStyle = line ? T.rockHi : T.crateD; ctx.lineWidth = 0.02; ctx.strokeRect(ox, oy, Rq.w * sc, Rq.h * sc); }
  if (Rq.label && px > 44 && px < 300) { const wd = 0.085 * Rq.label.length + 0.1; ctx.fillStyle = line ? T.crate : T.crateD; rr(ctx, -s, -s - 0.04, wd, 0.15, 0.04); ctx.fill(); txt(ctx, Rq.label, -s + wd / 2, -s + 0.035, 0.11, MONO, line ? T.bg : T.crateHi, 600); }
  if (you && px > 20 && px < 300) this.eyes(0, -s + 0.02, 0.1, 0.05, line ? T.crate : T.eye, false);
};

/* ---------- particles (screen space) ---------- */
Renderer.prototype.drawParts = function (dt) {
  const ctx = this.ctx, ps = this.parts; if (!ps.length) return; ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.t += dt; const q = p.t / p.life; if (q >= 1) { ps.splice(i, 1); continue; }
    if (p.ring) { ctx.globalAlpha = (1 - q) * 0.8; ctx.strokeStyle = p.col; ctx.lineWidth = 3 * this.dpr * (1 - q); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + q * 3), 0, TAU); ctx.stroke(); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.sq) { p.vx *= 0.94; p.vy *= 0.94; }
    ctx.globalAlpha = 1 - q * q; ctx.fillStyle = p.col;
    if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 6 + i); ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); } else ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  }
  ctx.globalAlpha = 1;
};

root.CQRenderer = Renderer;
})(typeof self !== 'undefined' ? self : this);
