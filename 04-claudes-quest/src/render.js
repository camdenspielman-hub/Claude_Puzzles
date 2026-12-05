/* Claude's Quest — board renderer.
   Draws one engine state of the whole world on a 2D canvas. Every room is drawn in the style of the version it
   belongs to (1 ASCII · 2 flat · 3 sprites · 4 neon · 5 nested · 6 test suite · 7 ice · 8 rate limits · 9 night shift
   · 10 garbage collection · 11 torus · 12 takeoff · 13 line art · 14 the other side), and rooms are drawn inside the
   things that hold them: a crate shows its room, a stage marker shows its stage, live. The camera frames one room
   and draws from the deepest room around it that still fills the screen, so any depth of nesting stays sharp. */
(function (root) {
'use strict';
const E = root.CQEngine, TAU = Math.PI * 2, PAD = 0.13, FRAME = 0.42;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3), easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace', UI = '"Chakra Petch", "Trebuchet MS", Verdana, sans-serif';
const WORD = { CLAUDE: '#ff8a5c', CRATE: '#f2c14e', WALL: '#9db0e6', DISK: '#5ed7c5', QUEST: '#ffe08a', TEXT: '#f4f1e8', BOT: '#7fd4ff', VOID: '#c58bff', LEVEL: '#f2c14e',
  IS: '#f4f1e8', "'S": '#f4f1e8', YOU: '#ff6fb1', PUSH: '#86e38a', STOP: '#ff6b5e', KEEP: '#5ed7c5', SLIP: '#9fe7ff', AUTO: '#7fd4ff', ERASE: '#c58bff', ANTI: '#ff4d6d' };
const GROUP = [null, '#f2c14e', '#5ed7c5', '#ff6fb1'];
const GOAL_LABEL = { 0: 'SEAT', 4: 'OUTBOX', 6: 'DOCK' };
const N = E.NOUN;

const BASE_T = { kind: 'sprite', bg: '#1b2231', bg2: '#0e121b', rock: '#39445f', rockHi: '#55648a', floor: '#252e42', floorB: '#2a344b', line: '#232a40',
  wall: '#7183b0', wallHi: '#9eaeda', wallLo: '#4c5a80', crate: '#e2aa4c', crateD: '#a06c22', crateHi: '#f6d38c', ok: '#ffe9a8', goal: '#f0c060',
  disk: '#5ed7c5', diskD: '#2a8a7d', claude: '#ea7150', claudeD: '#b34c32', eye: '#1a1420', fg: '#f1ecdf', dim: '#7c7a72', hi: '#ffffff',
  bot: '#7fd4ff', botD: '#2b6f93', hole: '#05030a', holeHi: '#c58bff', bgfx: 'dots', shadow: 0.3, glow: 0 };
const TH = o => Object.assign({}, BASE_T, o);
const THEMES = {
  0: TH({ name: 'title', bg: '#06070b', bg2: '#020205', rock: '#10131c', rockHi: '#3a3f52', floor: '#0c0e16', floorB: '#0e111a', wall: '#3a3f52', wallHi: '#5b6178', wallLo: '#262a38', fg: '#e9e6dd', bgfx: 'stars', shadow: 0.2, glow: 0.8 }),
  1: TH({ name: 'ascii', kind: 'ascii', bg: '#0a0a0b', fg: '#cfcdc4', dim: '#5b5a55', hi: '#ffffff', floor: '#0a0a0b', floorB: '#0a0a0b', rock: '#0a0a0b', bgfx: 'none', shadow: 0 }),
  2: TH({ name: 'flat', kind: 'flat', bg: '#10131c', rock: '#262d42', rockHi: '#262d42', floor: '#181d2b', floorB: '#181d2b', line: '#232a40', wall: '#5a6990', wallHi: '#5a6990', wallLo: '#5a6990', crate: '#d8a23e', crateD: '#8f681c', crateHi: '#d8a23e', ok: '#f6dc8c', goal: '#d8a23e', disk: '#58cdbd', diskD: '#2c8478', claude: '#e2674a', claudeD: '#a8452f', eye: '#10131c', fg: '#e8e3d3', bot: '#6fb9e0', botD: '#2c5f7c', bgfx: 'none', shadow: 0, glow: 0 }),
  3: TH({ name: 'sprites', bgfx: 'dots' }),
  4: TH({ name: 'neon', bg: '#140f22', bg2: '#06040c', rock: '#2a2146', rockHi: '#4b3f86', floor: '#191330', floorB: '#1d1737', wall: '#6d5bd0', wallHi: '#a79bf5', wallLo: '#43368f', crate: '#f2b84b', crateD: '#9a6a1c', crateHi: '#ffe09a', ok: '#fff2c0', goal: '#f2b84b', claude: '#ff7a55', claudeD: '#b84a2c', eye: '#150d1f', fg: '#efeaff', bgfx: 'grid', shadow: 0.4, glow: 1 }),
  5: TH({ name: 'nested', bg: '#0b1c26', bg2: '#03090d', rock: '#16404f', rockHi: '#2a7488', floor: '#0e2731', floorB: '#112e3a', wall: '#3fa3b5', wallHi: '#8fe0ec', wallLo: '#22697a', crate: '#f0b455', crateD: '#9c6a22', crateHi: '#ffdf9c', ok: '#fff2c0', goal: '#f0b455', disk: '#7de3d2', claude: '#ff7d58', claudeD: '#b84a2c', eye: '#06141b', fg: '#e6fbff', bgfx: 'droste', shadow: 0.42, glow: 1 }),
  6: TH({ name: 'evals', bg: '#08140d', bg2: '#020704', rock: '#16301f', rockHi: '#2f7a4a', floor: '#0f2016', floorB: '#12261a', wall: '#2f5a40', wallHi: '#5fbf84', wallLo: '#1d3a28', crate: '#ecc35a', crateD: '#94701c', crateHi: '#fff0b0', ok: '#c6ffd8', goal: '#7cf0a2', disk: '#7de3d2', claude: '#ff7d58', claudeD: '#b84a2c', eye: '#071009', fg: '#dfffe9', bgfx: 'ci', shadow: 0.38, glow: 1 }),
  7: TH({ name: 'ice', bg: '#0b1a2a', bg2: '#030912', rock: '#173251', rockHi: '#6fb6dd', floor: '#7aa9c6', floorB: '#86b4cf', wall: '#4f84ad', wallHi: '#a5d6f2', wallLo: '#2f5f86', crate: '#ff9f4a', crateD: '#b2551a', crateHi: '#ffd2a0', ok: '#fff4d0', goal: '#ff7a3d', disk: '#2aa596', diskD: '#14645a', claude: '#ff6a4d', claudeD: '#b23a24', eye: '#0f1c2a', fg: '#eaf6ff', bot: '#2f7fc0', botD: '#173f66', bgfx: 'snow', shadow: 0.22, glow: 0.6, ice: 1 }),
  8: TH({ name: 'quota', bg: '#15110a', bg2: '#070502', rock: '#2e2410', rockHi: '#8a6418', floor: '#1e180d', floorB: '#231c0f', wall: '#3b3020', wallHi: '#e0a52a', wallLo: '#241c10', crate: '#ffcf5a', crateD: '#9a7410', crateHi: '#fff0b8', ok: '#ffffff', goal: '#ffcf5a', claude: '#ff7a45', claudeD: '#b8461f', eye: '#120d05', fg: '#fff3d6', bgfx: 'meter', shadow: 0.4, glow: 1, hazard: 1 }),
  9: TH({ name: 'night', bg: '#04070e', bg2: '#010205', rock: '#0f1a2c', rockHi: '#28456f', floor: '#0a111d', floorB: '#0c1422', wall: '#1f3150', wallHi: '#4c6fa6', wallLo: '#132036', crate: '#d9a84a', crateD: '#86601a', crateHi: '#ffe2a2', ok: '#fff2c0', goal: '#d9a84a', claude: '#ff7a55', claudeD: '#b84a2c', eye: '#060a12', fg: '#dbe8ff', bot: '#7fd4ff', botD: '#245c80', bgfx: 'radar', shadow: 0.45, glow: 1.2 }),
  10: TH({ name: 'gc', bg: '#0a0612', bg2: '#030107', rock: '#1f1236', rockHi: '#6b3fa8', floor: '#130b21', floorB: '#170e28', wall: '#4b2f78', wallHi: '#9c74e0', wallLo: '#2e1c4c', crate: '#ebb24a', crateD: '#8d6218', crateHi: '#ffe0a0', ok: '#fff2c0', goal: '#ebb24a', claude: '#ff7a55', claudeD: '#b84a2c', eye: '#0c0616', fg: '#efe4ff', holeHi: '#d78bff', bgfx: 'heap', shadow: 0.45, glow: 1.2 }),
  11: TH({ name: 'torus', bg: '#061214', bg2: '#010607', rock: '#123034', rockHi: '#3fb8b0', floor: '#0c1d20', floorB: '#0f2326', wall: '#2a7d79', wallHi: '#7fe8e0', wallLo: '#174a48', crate: '#f0b455', crateD: '#99661e', crateHi: '#ffdf9c', ok: '#fff2c0', goal: '#f0b455', claude: '#ff7d58', claudeD: '#b84a2c', eye: '#051012', fg: '#e2fffb', bgfx: 'torus', shadow: 0.4, glow: 1.2 }),
  12: TH({ name: 'takeoff', bg: '#2a0a2e', bg2: '#0b0211', rock: '#5a1a5c', rockHi: '#c23a94', floor: '#2a0e38', floorB: '#331244', wall: '#ff5fa8', wallHi: '#ffb1da', wallLo: '#a82a6e', crate: '#ffc24a', crateD: '#b06c0c', crateHi: '#fff0a8', ok: '#ffffff', goal: '#ffd86a', disk: '#6ff5e0', diskD: '#17907c', claude: '#ff7a45', claudeD: '#c2431c', eye: '#1c0520', fg: '#fff3fb', bot: '#6ff5e0', botD: '#17907c', bgfx: 'takeoff', shadow: 0.45, glow: 1.6 }),
  13: TH({ name: 'line', kind: 'line', bg: '#06070b', bg2: '#06070b', rock: '#0c0e15', rockHi: '#3a3f52', floor: '#090b11', floorB: '#090b11', wall: '#8d93a8', wallHi: '#8d93a8', wallLo: '#8d93a8', crate: '#e9e6dd', crateD: '#8a8c98', crateHi: '#ffffff', ok: '#ffffff', goal: '#e9e6dd', disk: '#e9e6dd', diskD: '#8a8c98', claude: '#ff7d58', claudeD: '#b84a2c', eye: '#06070b', fg: '#e9e6dd', bot: '#e9e6dd', botD: '#8a8c98', bgfx: 'stars', shadow: 0, glow: 0.7 }),
  14: TH({ name: 'other side', bg: '#efece3', bg2: '#d6d0c0', rock: '#cfc8b6', rockHi: '#9d9684', floor: '#f8f6f0', floorB: '#f1eee5', line: '#d8d2c2', wall: '#2a2830', wallHi: '#4a4852', wallLo: '#121116', crate: '#2b2a33', crateD: '#0c0b10', crateHi: '#5a5864', ok: '#e2674a', goal: '#e2674a', disk: '#1f8f80', diskD: '#0f5a50', claude: '#e2674a', claudeD: '#a8452f', eye: '#f8f6f0', fg: '#16151a', dim: '#7a7668', bot: '#2f6fd6', botD: '#173d7a', hole: '#16151a', holeHi: '#e2674a', bgfx: 'paper', shadow: 0.12, glow: 0 }),
  15: TH({ name: 'lobby', bg: '#0f1318', bg2: '#05070a', rock: '#1b222b', rockHi: '#3c4a5c', floor: '#151b22', floorB: '#181f27', wall: '#3c4a5c', wallHi: '#6f8299', wallLo: '#262f3b', fg: '#e8edf3', bgfx: 'dots', shadow: 0.35, glow: 0.6 }),
};
// the version a theme belongs to (13 is v∞, 14 is v0); the title screen and the lobby have none of their own
for (let n = 1; n <= 14; n++) THEMES[n].v = n === 14 ? 0 : n;

function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// text at any scale (canvas fonts below ~1px are unreliable, so draw at 64px and scale)
function txt(ctx, s, x, y, size, font, col, weight, align) { ctx.save(); ctx.translate(x, y); ctx.scale(size / 64, size / 64); ctx.font = (weight || 600) + ' 64px ' + font; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, 0, 4); ctx.restore(); }
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

function Renderer(canvas) {
  this.cv = canvas; this.ctx = canvas.getContext('2d');
  this.W = 300; this.H = 150; this.dpr = 1; this.safe = { x: 0, y: 0, w: 300, h: 150 };
  this.L = null; this.s = null; this.pr = null; this.th = THEMES[1]; this.thB = null; this.wipe = 0;
  this.anim = null; this.cam = { x: 0, y: 0, s: 40 }; this.camSnap = true; this.camRoom = 0; this.top = 0; this.solo = true; this.tour = null;
  this.parts = []; this.pop = {}; this.bump = null; this.shake = 0; this.time = 0; this.last = 0; this.still = false; this.dt = 0.016;
  this.poses = []; this.byRoom = []; this.active = new Set(); this.sent = []; this.sat = []; this.winT = -1; this.stars = null;
  this.fr = null; this.portal = {}; this.placeTheme = []; this.status = () => ({}); this.labels = {}; this.zoomOut = 1; this.margin = 0.75;
  this.installed = null;   // the newest version the game has installed (the game sets it; null: unknown). Claude's kit follows it where a room has no version of its own
  this.selfPlay = null;    // the v12 monitor's own canvas (it shows the board, which shows the monitor...)
  this.inst = null;        // instance numbers (#1, #2...: what is YOU in each place, in entity order, as the INSTANCES panel counts); 0 for a thing that is not YOU
  this.scarf = null; this.spins = null;    // per Claude: how far his v7 scarf still streams; when his v11 halo started flipping
}
Renderer.THEMES = THEMES; Renderer.WORD = WORD; Renderer.GROUP = GROUP;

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
/* The world: L (compiled), framers (room -> the thing it is drawn inside, or -1), portals (marker thing -> room),
   placeTheme (place -> theme number), status(kind, key) -> what the game knows (solved, locked, installed...). */
Renderer.prototype.setWorld = function (L, o) {
  this.L = L; this.fr = o.framers; this.portal = o.portals || {}; this.placeTheme = o.placeTheme || []; this.status = o.status || (() => ({})); this.labels = o.labels || {};
  this.anim = null; this.parts = []; this.pop = {}; this.bump = null; this.winT = -1; this.camSnap = true; this.scarf = null; this.spins = null;
};
Renderer.prototype.themeOfRoom = function (r) { const t = this.placeTheme[this.L.rplace[r]]; return THEMES[t == null ? 3 : t] || THEMES[3]; };
Renderer.prototype.setState = function (s) {
  const L = this.L; this.s = s; this.pr = E.propsAll(L, s);
  this.sent = E.sentences(L, s); this.active = new Set(); this.sent.forEach(z => z.ids.forEach(i => this.active.add(i)));
  this.at = new Map(); for (let i = 0; i < L.n; i++) { const c = s[i]; if (c < 0) continue; let a = this.at.get(c); if (!a) this.at.set(c, a = []); a.push(i); }
  // a possessive in front of a sentence's noun lights up with it (CLAUDE 'S QUEST IS YOU)
  this.sent.forEach(z => { const c = s[z.ids[0]]; if (L.cx[c] < 2 || L.cx[s[z.ids[1]]] !== L.cx[c] + 1) return; const g = (this.at.get(c - 1) || []).find(i => L.ents[i].text === "'S"), n = (this.at.get(c - 2) || []).find(i => L.ents[i].tt === 'noun'); if (g != null && n != null) { this.active.add(g); this.active.add(n); z.lead = n; } });
  this.sat = L.goals.map(g => (this.at.get(g.cell) || []).some(i => g.want < 0 ? L.ents[i].box : L.ents[i].noun === g.want));
  this.open = E.gates(L, s);
  // instance numbers, counted the way the INSTANCES panel counts them: whatever is YOU in a place, in entity order
  const inst = this.inst && this.inst.length === L.n ? this.inst : (this.inst = new Int16Array(L.n)), cnt = new Map();
  for (let i = 0; i < L.n; i++) { inst[i] = 0; const c = s[i]; if (c < 0 || !(this.pr[i] & E.YOU)) continue; const p = L.rplace[L.cr[c]], n = (cnt.get(p) || 0) + 1; cnt.set(p, n); inst[i] = n; }
};
/* Which room the camera frames, and whether only that room's own stage is drawn (true before the world is revealed). */
Renderer.prototype.setView = function (room, solo, snap) {
  if (room === this.camRoom && solo === this.solo && !snap) return;
  const oldTop = this.top; this.camRoom = room; this.solo = solo;
  this.top = solo ? this.stageRoot(room) : this.treeTop(room);
  if (snap) this.camSnap = true;
  else if (this.top !== oldTop && !this.camSnap) {                    // keep the picture still while the frame of reference changes
    const a = this.rectIn(oldTop, this.top), b = a ? null : this.rectIn(this.top, oldTop);
    if (a) { const c = this.cam, s = c.s / a.s; c.x -= a.x * s; c.y -= a.y * s; c.s = s; }
    else if (b) { const c = this.cam, s = c.s * b.s; c.x += b.x * c.s; c.y += b.y * c.s; c.s = s; }
    else this.camSnap = true;
  }
};
Renderer.prototype.stageRoot = function (r) { const L = this.L, p = L.rplace[r]; let q = r, g = 0; while (g++ < 12) { const e = this.fr[q]; if (e < 0) break; const c = this.posOf(e); if (c < 0 || L.rplace[L.cr[c]] !== p) break; q = L.cr[c]; } return q; };
Renderer.prototype.treeTop = function (r) { const L = this.L; let q = r, g = 0; while (g++ < 16) { const e = this.fr[q]; if (e < 0) break; const c = this.posOf(e); if (c < 0) break; q = L.cr[c]; } return q; };
Renderer.prototype.posOf = function (i) { return this.s ? this.s[i] : -1; };

/* Animate from `prev` to `s`. ev is the engine's event record; kind is 'move' | 'reset' | 'undo' | 'travel'. */
Renderer.prototype.update = function (s, prev, ev, dir, dur, kind) {
  const L = this.L, items = {}; let n = 0, maxSeg = 1, anyYou = false;
  if (kind === 'move' && ev) {
    for (const m of ev.moves.slice().sort((a, b) => a.k - b.k)) {
      let it = items[m.i]; if (!it) { it = items[m.i] = { cells: [m.from], auto: !!m.auto, pushed: m.pushed }; n++; }
      it.cells.push(m.to); maxSeg = Math.max(maxSeg, it.cells.length - 1); if (!m.auto) anyYou = true;
    }
    (ev.erased || []).forEach(z => { let it = items[z.i]; if (!it) { it = items[z.i] = { cells: [prev[z.i] >= 0 ? prev[z.i] : z.at] }; n++; } it.gone = true; });
  } else for (let i = 0; i < L.n; i++) if (prev[i] !== s[i]) { items[i] = { cells: [prev[i], s[i]], fly: true }; n++; }
  for (const k in items) { const it = items[k]; it.start = it.auto && anyYou ? 0.42 : 0; if (it.cells[0] < 0) it.born = true; }
  const before = new Set(this.active);
  this.setState(s);
  const total = (kind === 'reset' ? dur * 2.6 : dur) * (1 + (maxSeg - 1) * 0.42) * (anyYou && Object.keys(items).some(k => items[k].auto) ? 1.55 : 1);
  this.anim = n && dur > 0 ? { t0: performance.now(), dur: Math.min(total, 1400), items } : null;
  this.active.forEach(i => { if (!before.has(i)) this.pop[i] = performance.now(); });
  if (!this.anim) this.endAnim(items);
  else this.pendingGone = items;
};
Renderer.prototype.endAnim = function (items) {
  for (const k in items) { const it = items[k]; if (it.gone) { const c = it.cells[it.cells.length - 1]; if (c >= 0) this.burst(c); } }
  this.pendingGone = null;
};
Renderer.prototype.nudge = function (dir) { this.bump = { dir, t0: performance.now() }; };
Renderer.prototype.celebrate = function () { this.winT = performance.now(); };

/* where thing i is drawn right now: {room, x, y, sc, al, cell}, or null (erased) */
Renderer.prototype.pose = function (i) {
  const L = this.L, a = this.anim && this.anim.items[i];
  if (!a) { const c = this.s[i]; if (c < 0) return null; return { room: L.cr[c], x: L.cx[c], y: L.cy[c], sc: 1, al: 1, cell: c }; }
  const k = clamp((this.k - a.start) / (1 - a.start), 0, 1), cs = a.cells, segs = cs.length - 1;
  if (a.born) { const c = cs[segs]; if (c < 0) return null; return { room: L.cr[c], x: L.cx[c], y: L.cy[c], sc: easeOut(k), al: k, cell: c }; }
  if (segs <= 0) { const c = cs[0]; return { room: L.cr[c], x: L.cx[c], y: L.cy[c], sc: a.gone ? 1 - k * 0.7 : 1, al: a.gone ? 1 - k : 1, cell: c }; }
  if (cs[segs] < 0) { const c = cs[0]; return { room: L.cr[c], x: L.cx[c], y: L.cy[c], sc: 1 - k, al: 1 - k, cell: c }; }
  const f = a.fly ? easeIO(k) : (segs > 1 ? k : easeOut(k)), q = Math.min(segs - 1e-9, f * segs), j = Math.floor(q), u = q - j, A = cs[j], B = cs[j + 1];
  const fade = a.gone && k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1;
  const out = this.seg(A, B, u, a.fly); out.al *= fade; out.sc *= a.gone ? 0.6 + 0.4 * fade : 1; out.cell = B; return out;
};
Renderer.prototype.seg = function (A, B, u, fly) {
  const L = this.L, ra = L.cr[A], rb = L.cr[B], ax = L.cx[A], ay = L.cy[A], bx = L.cx[B], by = L.cy[B];
  if (ra === rb) {
    const d = Math.abs(ax - bx) + Math.abs(ay - by);
    if (d === 1 || fly) return { room: rb, x: lerp(ax, bx, u), y: lerp(ay, by, u), sc: fly ? 1 + 0.2 * Math.sin(Math.PI * u) : 1, al: 1 };
    // across a wrapped edge: out one side, in the other
    const R = L.rooms[ra], dx = ax === bx ? 0 : (bx < ax ? 1 : -1) * (Math.abs(ax - bx) === R.w - 1 ? 1 : 0), dy = ay === by ? 0 : (by < ay ? 1 : -1) * (Math.abs(ay - by) === R.h - 1 ? 1 : 0);
    if (u < 0.5) return { room: ra, x: ax + dx * u, y: ay + dy * u, sc: 1, al: 1 - u * 1.4, seam: u || 1e-6 };
    return { room: rb, x: bx - dx * (1 - u), y: by - dy * (1 - u), sc: 1, al: 0.3 + (u - 0.5) * 1.4, seam: u };
  }
  // through a door, between rooms
  const dx = Math.sign(bx - ax) || 0, dy = Math.sign(by - ay) || 0;
  if (u < 0.5) { const q = u * 2; return { room: ra, x: ax + dx * q * 0.6, y: ay + dy * q * 0.6, sc: 1 - q * 0.6, al: 1 - q * 0.4 }; }
  const q = (u - 0.5) * 2; return { room: rb, x: bx - dx * (1 - q) * 0.6, y: by - dy * (1 - q) * 0.6, sc: 0.4 + q * 0.6, al: 0.6 + q * 0.4 };
};

/* ---------- geometry: where a room sits, in the frame of reference of room `top` ---------- */
Renderer.prototype.inner = function (P, p, R) {     // P: rect of the room holding the thing; p: its pose; R: the room inside
  const side = P.s * (1 - 2 * PAD) * p.sc, s = side / Math.max(R.w, R.h), cx = P.x + (p.x + 0.5) * P.s, cy = P.y + (p.y + 0.5) * P.s;
  return { x: cx - side / 2 + (side - R.w * s) / 2, y: cy - side / 2 + (side - R.h * s) / 2, s };
};
Renderer.prototype.rectIn = function (r, top, guard) {
  if (r === top) return { x: 0, y: 0, s: 1 };
  if ((guard | 0) > 14) return null;
  const e = this.fr[r]; if (e < 0) return null;
  const p = this.poses[e] || this.pose(e); if (!p) return null;
  const P = this.rectIn(p.room, top, (guard | 0) + 1); if (!P) return null;
  return this.inner(P, p, this.L.rooms[r]);
};
Renderer.prototype.rect = function (r) { return this.rectIn(r, this.top) || (r === this.top ? { x: 0, y: 0, s: 1 } : null); };
Renderer.prototype.toScreen = function (room, x, y) { const R = this.rect(room) || { x: 0, y: 0, s: 1 }, c = this.cam; return { x: (R.x + x * R.s) * c.s + c.x, y: (R.y + y * R.s) * c.s + c.y, s: R.s * c.s }; };
Renderer.prototype.cellScreen = function (cell) { const L = this.L; return this.toScreen(L.cr[cell], L.cx[cell] + 0.5, L.cy[cell] + 0.5); };

Renderer.prototype.emit = function (cell, n, col, speed, life, grav, glyph) {
  if (this.still || cell < 0) return; const p = this.cellScreen(cell), s = Math.min(p.s, 400 * this.dpr);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.3 + Math.random()) * (speed || 1) * s; this.parts.push({ x: p.x + (Math.random() - .5) * s * .5, y: p.y + (Math.random() - .5) * s * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: (life || 0.6) * (0.6 + Math.random() * 0.8), col, r: s * (0.04 + Math.random() * 0.06), g: grav || 0, glyph: glyph ? glyph[i % glyph.length] : null }); }
  if (this.parts.length > 1200) this.parts.splice(0, this.parts.length - 1200);
};
Renderer.prototype.ring = function (cell, col) { if (this.still || cell < 0) return; const p = this.cellScreen(cell); this.parts.push({ ring: true, x: p.x, y: p.y, r: Math.min(p.s, 400 * this.dpr) * 0.3, t: 0, life: 0.6, col }); };
Renderer.prototype.burst = function (cell) { const T = this.themeOfRoom(this.L.cr[cell]); this.emit(cell, 18, T.holeHi || '#c58bff', 2.2, 0.8, 0, '01'); this.ring(cell, T.holeHi || '#c58bff'); this.shake = Math.max(this.shake, 5); };
Renderer.prototype.confetti = function (n) {
  if (this.still) return; const cols = ['#ff8a5c', '#f2c14e', '#5ed7c5', '#ff6fb1', '#86e38a', '#9db0e6'];
  for (let i = 0; i < n; i++) this.parts.push({ x: Math.random() * this.W, y: -20 - Math.random() * this.H * 0.3, vx: (Math.random() - .5) * 200 * this.dpr, vy: (100 + Math.random() * 300) * this.dpr, t: 0, life: 2.2 + Math.random(), col: cols[i % cols.length], r: (3 + Math.random() * 4) * this.dpr, g: 300 * this.dpr, sq: true });
};

/* ---------- the frame ---------- */
Renderer.prototype.frame = function (now) {
  if (!this.L) return;
  const L = this.L, dt = Math.min(0.05, (now - this.last) / 1000 || 0.016); this.last = now; this.time = this.still ? 0 : now / 1000; this.dt = dt;
  if (this.anim) { this.k = clamp((now - this.anim.t0) / this.anim.dur, 0, 1); if (this.k >= 1) { const it = this.anim.items; this.anim = null; this.endAnim(it); } } else this.k = 1;
  this.poses.length = L.n; this.byRoom.length = L.rooms.length; for (let r = 0; r < L.rooms.length; r++) this.byRoom[r] = [];
  for (let i = 0; i < L.n; i++) { const p = this.pose(i); if (p) p.i = i; this.poses[i] = p; }
  if (this.bump) { const q = (now - this.bump.t0) / 130; if (q >= 1) this.bump = null; else { const o = Math.sin(Math.PI * q) * 0.14, dx = E.DX[this.bump.dir] * o, dy = E.DY[this.bump.dir] * o; for (let i = 0; i < L.n; i++) if (this.poses[i] && (this.pr[i] & E.YOU)) { this.poses[i].x += dx; this.poses[i].y += dy; } } }
  for (let i = 0; i < L.n; i++) if (this.poses[i]) this.byRoom[this.poses[i].room].push(this.poses[i]);
  this.camera(dt);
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

/* A camera tour (used when the world is first revealed): a list of {room, zoom, hold, move} the camera visits in turn. */
Renderer.prototype.startTour = function (steps, done) { this.tour = { steps, i: 0, t0: performance.now(), done }; };
Renderer.prototype.camera = function (dt) {
  const L = this.L, S = this.safe, c = this.cam;
  let target = this.camRoom, zoom = this.zoomOut, rate = 6.5;
  if (this.tour) {
    const T = this.tour, st = T.steps[T.i], el = (performance.now() - T.t0) / 1000;
    target = st.room; zoom = st.zoom || 1; rate = st.rate || 2.2;
    if (el > (st.hold || 1.6)) { T.i++; T.t0 = performance.now(); if (T.i >= T.steps.length) { const d = T.done; this.tour = null; if (d) d(); } }
  }
  const rect = this.rect(target) || { x: 0, y: 0, s: 1 }, R = L.rooms[target];
  const ascii = this.themeOfRoom(target).kind === 'ascii' && this.solo, m = (ascii ? 1.5 : this.margin) * rect.s;
  const st = this.tour && this.tour.steps[this.tour.i], spot = st && st.cell;    // a tour step may frame one spot of a room
  const fw = ((spot ? st.span : R.w) * rect.s + 2 * m) * zoom, fh = ((spot ? st.span * 0.62 : R.h) * rect.s + 2 * m) * zoom;
  const maxCell = (ascii ? 46 : clamp(760 / Math.max(R.w, R.h), 96, 150)) * this.dpr;
  const s = Math.min(S.w / fw, S.h / fh, spot ? Infinity : maxCell / rect.s);
  const wcx = rect.x + (spot ? spot[0] + 0.5 : R.w / 2) * rect.s, wcy = rect.y + (spot ? spot[1] + 0.5 : R.h / 2) * rect.s, scx = S.x + S.w / 2, scy = S.y + S.h / 2;
  const ct = this.camT || (this.camT = { x: 0, y: 0, s: 1 }); ct.s = s; ct.x = scx - wcx * s; ct.y = scy - wcy * s;   // where the camera is heading
  if (this.camSnap || this.still) { c.s = s; c.x = scx - wcx * s; c.y = scy - wcy * s; this.camSnap = false; return; }
  const a = 1 - Math.exp(-dt * rate);
  let cx = (scx - c.x) / c.s, cy = (scy - c.y) / c.s;
  const ns = Math.exp(lerp(Math.log(c.s), Math.log(s), a));
  cx = lerp(cx, wcx, a); cy = lerp(cy, wcy, a);
  c.s = ns; c.x = scx - cx * ns; c.y = scy - cy * ns;
};

Renderer.prototype.scene = function (T) {
  const ctx = this.ctx, c = this.cam, W = this.W, H = this.H;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  this.backdrop(T);
  let sx = 0, sy = 0; if (this.shake > 0.01 && !this.still) { sx = (Math.random() - .5) * this.shake * this.dpr; sy = (Math.random() - .5) * this.shake * this.dpr; }
  // draw from the deepest room around the framed one that still covers the whole screen
  const target = this.tour ? this.tour.steps[Math.min(this.tour.i, this.tour.steps.length - 1)].room : this.camRoom;
  let from = this.top, chain = [], q = target, g = 0;
  while (g++ < 16) { chain.push(q); if (q === this.top) break; const e = this.fr[q]; if (e < 0) break; const p = this.poses[e]; if (!p) break; q = p.room; }
  for (let k = 0; k < chain.length; k++) {
    const r = chain[k], R = this.L.rooms[r], rc = this.rect(r); if (!rc) continue;
    const x0 = rc.x * c.s + c.x + sx, y0 = rc.y * c.s + c.y + sy, x1 = x0 + R.w * rc.s * c.s, y1 = y0 + R.h * rc.s * c.s;
    if (x0 <= 0 && y0 <= 0 && x1 >= W && y1 >= H) { from = r; break; }
  }
  const rc = this.rect(from) || { x: 0, y: 0, s: 1 };
  this.drawRoom(from, 0, { x: rc.x * c.s + c.x + sx, y: rc.y * c.s + c.y + sy, s: rc.s * c.s }, from === this.top);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!this.tour && target >= 0 && this.themeOfRoom(target).name === 'takeoff') this.monitor(target, sx, sy);
};
/* v12: a little monitor beside the board, playing the board. It shows the room and itself, so it shows itself showing
   itself, each level a frame older and a little blurrier than the last: a model trained on its own outputs. It only
   appears where the safe area has room to spare beside the room, so it never covers the puzzle or the interface. */
Renderer.prototype.monitor = function (target, sx, sy) {
  const R = this.L.rooms[target], rc = this.rect(target); if (!rc) return;
  const ctx = this.ctx, c = this.cam, d = this.dpr, S = this.safe, g = 6 * d, foot = 20 * d, step = 8 * d, a = (R.w + 1.6) / (R.h + 1.6);
  // the room's edges on screen for a camera, without the shake (a door's arrow, or a seam's glimpse, sits in the frame), and the margin band k beside them
  const edges = cm => { const s = rc.s * cm.s, x = rc.x * cm.s + cm.x, y = rc.y * cm.s + cm.y, m = (door, wrap) => (door >= 0 || wrap ? 1.05 : 0.3) * s;
    return { s, x0: x - m(R.doors.l, R.wrapX), y0: y - m(R.doors.u, R.wrapY), x1: x + R.w * s + m(R.doors.r, R.wrapX), y1: y + R.h * s + m(R.doors.d, R.wrapY) }; };
  const band = (k, e) => k === 0 ? [e.x1 + g, S.y, S.x + S.w - e.x1 - g, S.h] : k === 1 ? [S.x, S.y, e.x0 - g - S.x, S.h] : k === 2 ? [S.x, e.y1 + g, S.w, S.y + S.h - e.y1 - g] : [S.x, S.y, S.w, e.y0 - g - S.y];
  // which band, and how big: from where the camera is heading, never from the shake, so it does not hop about. It keeps its band
  // unless another is at least 12% wider, and chooses afresh in a new room or when the interface moves (a tie: right, below, left, above)
  const M = this.selfPlay || (this.selfPlay = { cv: null, cv2: null, room: -1, n: 0, k: -1, safe: '' }), sk = [S.x, S.y, S.w, S.h].map(v => Math.round(v / (2 * d))).join();
  if (M.room !== target || M.safe !== sk) { M.k = -1; M.safe = sk; }
  const Et = edges(this.camT || c), cap = Math.min(S.w * 0.34, Et.s * 3.6, 300 * d);
  let best = null, cur = null;
  for (const k of [0, 2, 1, 3]) {
    const B = band(k, Et), w = Math.floor(Math.min(cap, B[2] - 2 * g, (B[3] - 2 * g - foot) * a) / step) * step; if (w < 72 * d) continue;
    if (!best || w > best.w) best = { k, w }; if (k === M.k) cur = { k, w };
  }
  if (!best) { M.room = -1; M.k = -1; return; }
  const ch = cur && best.w < cur.w * 1.12 ? cur : best, k = ch.k, w = ch.w, h = w / a; M.k = k;
  // where: beside the room as it is on screen now
  const Ec = edges(c), [bx, by, bw, bh] = band(k, Ec), x0 = Ec.x0, y0 = Ec.y0, x1 = Ec.x1, y1 = Ec.y1;
  const mx0 = k < 2 ? bx + (k ? bw - g - w : g) : clamp(x1 - 0.5 * Ec.s - w, bx + g, bx + bw - g - w);
  const my0 = k < 2 ? clamp(y0 + 0.5 * Ec.s, by + g, by + bh - g - foot - h) : k === 2 ? by + g : by + bh - g - foot - h;
  // what it films: the room and the monitor together, widened to the monitor's shape
  let fx0 = Math.min(x0, mx0) - g, fy0 = Math.min(y0, my0) - g, fx1 = Math.max(x1, mx0 + w) + g, fy1 = Math.max(y1, my0 + h + foot) + g;
  if ((fx1 - fx0) / (fy1 - fy0) > w / h) { const e = (fx1 - fx0) * h / w - (fy1 - fy0); fy0 -= e / 2; fy1 += e / 2; } else { const e = (fy1 - fy0) * w / h - (fx1 - fx0); fx0 -= e / 2; fx1 += e / 2; }
  const mx = mx0 + sx, my = my0 + sy; fx0 += sx; fx1 += sx; fy0 += sy; fy1 += sy;                   // everything shakes together
  if (!M.cv) { M.cv = document.createElement('canvas'); M.ctx = M.cv.getContext('2d'); M.cv2 = document.createElement('canvas'); M.ctx2 = M.cv2.getContext('2d'); }
  const ow = Math.max(8, Math.round(w * 0.6)), oh = Math.max(8, Math.round(h * 0.6));
  if (M.room !== target) { M.cv.width = ow; M.cv.height = oh; M.ctx.fillStyle = '#05020a'; M.ctx.fillRect(0, 0, ow, oh); M.room = target; }
  else if (M.cv.width !== ow || M.cv.height !== oh) {                                                  // a new size (the camera is settling): keep the picture, scaled, rather than going black
    M.cv2.width = ow; M.cv2.height = oh; M.ctx2.imageSmoothingEnabled = true; M.ctx2.drawImage(M.cv, 0, 0, ow, oh);
    const t2 = M.cv; M.cv = M.cv2; M.cv2 = t2; const c2 = M.ctx; M.ctx = M.ctx2; M.ctx2 = c2;
  }
  // the monitor: bezel, picture (last frame's), a tint that compounds with every level, a stand, a caption
  const T = this.themeOfRoom(target), p = 4 * d;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, mx - p + 3 * d, my - p + 4 * d, w + 2 * p, h + 2 * p, 6 * d); ctx.fill();
  ctx.fillStyle = '#12051a'; rr(ctx, mx - p, my - p, w + 2 * p, h + 2 * p, 6 * d); ctx.fill(); ctx.strokeStyle = T.wall; ctx.lineWidth = 1.5 * d; ctx.stroke();
  ctx.fillStyle = '#12051a'; ctx.fillRect(mx + w / 2 - 5 * d, my + h + p, 10 * d, 5 * d); rr(ctx, mx + w / 2 - 18 * d, my + h + p + 5 * d, 36 * d, 3 * d, 1.5 * d); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, w, h); ctx.clip(); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(M.cv, mx, my, w, h); ctx.fillStyle = 'rgba(255,95,168,0.1)'; ctx.fillRect(mx, my, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = my; y < my + h; y += 3 * d) ctx.fillRect(mx, y, w, d);
  ctx.restore();
  const ep = 1 + Math.floor(this.time * 3.7) % 100000;
  ctx.globalAlpha = 0.75; txt(ctx, 'self-play · epoch ' + ep.toLocaleString('en-US'), mx + w / 2, my + h + p + 15 * d, 10 * d, MONO, T.fg, 600); ctx.globalAlpha = 1;
  if (this.time && Math.floor(this.time * 2) % 2) { ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(mx + 7 * d, my + 7 * d, 2.5 * d, 0, TAU); ctx.fill(); }
  // film it, for the next frame (every other frame is plenty)
  if ((M.n++ & 1) === 0) {
    const cx0 = clamp(fx0, 0, this.W), cy0 = clamp(fy0, 0, this.H), cx1 = clamp(fx1, 0, this.W), cy1 = clamp(fy1, 0, this.H), kx = ow / (fx1 - fx0), ky = oh / (fy1 - fy0);
    if (cx1 - cx0 > 2 && cy1 - cy0 > 2) { const o = M.ctx; o.fillStyle = T.bg; o.fillRect(0, 0, ow, oh); o.drawImage(this.cv, cx0, cy0, cx1 - cx0, cy1 - cy0, (cx0 - fx0) * kx, (cy0 - fy0) * ky, (cx1 - cx0) * kx, (cy1 - cy0) * ky); }
  }
};
Renderer.prototype.tickShake = function () { this.shake *= 0.86; };

/* ---------- backdrops (screen space) ---------- */
const LOG = ['✓ test_push_crate', '✓ test_crate_on_dot', '✓ test_restart_keeps_disk', '✓ test_two_instances', '✓ test_rule_is_a_sentence', '✓ test_room_in_crate', '✗ test_human_in_the_loop (skipped)', '✓ test_gate_opens', '✓ test_plate_held', '… flaky: test_box_feels_heavy', '✓ test_eval_passes_eval'];
Renderer.prototype.backdrop = function (T) {
  const ctx = this.ctx, W = this.W, H = this.H, t = this.time, d = this.dpr;
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  if (T.kind === 'ascii' || T.bgfx === 'none') return;
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.1, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, T.bg); g.addColorStop(1, T.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const fx = T.bgfx;
  if (fx === 'dots') {
    const sp = 34 * d, ox = (t * 6 * d) % sp, oy = (t * 4 * d) % sp; ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = -sp + oy; y < H; y += sp) for (let x = -sp + ox; x < W; x += sp) ctx.fillRect(x, y, 2 * d, 2 * d);
  } else if (fx === 'grid') {
    const sp = 46 * d, oy = (t * 10 * d) % sp; ctx.lineWidth = d; ctx.strokeStyle = 'rgba(140,120,255,0.09)'; ctx.beginPath();
    for (let x = (W / 2) % sp; x < W; x += sp) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = oy; y < H; y += sp) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    const sw = ((t * 0.12) % 1.4 - 0.2) * H; const lg = ctx.createLinearGradient(0, sw - 60 * d, 0, sw + 60 * d); lg.addColorStop(0, 'rgba(160,140,255,0)'); lg.addColorStop(.5, 'rgba(160,140,255,0.07)'); lg.addColorStop(1, 'rgba(160,140,255,0)'); ctx.fillStyle = lg; ctx.fillRect(0, sw - 60 * d, W, 120 * d);
  } else if (fx === 'droste') {
    const ph = (t * 0.16) % 1, base = Math.max(W, H) * 0.9; ctx.lineWidth = 1.5 * d;
    for (let k = 0; k < 11; k++) { const q = k + ph, sz = base * Math.pow(0.68, q); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(q * 0.21 + Math.sin(t * 0.2) * 0.1); ctx.strokeStyle = 'rgba(127,214,227,' + (0.03 + 0.09 * Math.min(1, q / 3)) + ')'; rr(ctx, -sz / 2, -sz / 2, sz, sz, sz * 0.06); ctx.stroke(); ctx.restore(); }
  } else if (fx === 'ci') {                                          // a test log that never stops passing
    const lh = 22 * d, off = (t * 26 * d) % lh; ctx.font = (13 * d) + 'px ' + MONO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (let k = -1, y = H - off; y > -lh; k++, y -= lh) { const line = LOG[(k + Math.floor(t * 26 * d / lh)) % LOG.length >= 0 ? (k + Math.floor(t * 26 * d / lh)) % LOG.length : 0]; ctx.fillStyle = line[0] === '✗' ? 'rgba(255,107,94,0.10)' : line[0] === '…' ? 'rgba(242,193,78,0.09)' : 'rgba(124,240,162,0.08)'; ctx.fillText(line + '  (' + (0.01 + hash(k, 3) * 0.2).toFixed(2) + 's)', 24 * d + (k % 3) * 40 * d, y); }
  } else if (fx === 'snow') {
    for (let k = 0; k < 90; k++) { const sp = 0.3 + hash(k, 1) * 0.7, x = ((hash(k, 2) * W + Math.sin(t * 0.6 + k) * 30 * d + t * 40 * d * sp) % (W + 40)) - 20, y = ((hash(k, 3) * H + t * 60 * d * sp) % (H + 40)) - 20; ctx.globalAlpha = 0.15 + 0.35 * sp; ctx.fillStyle = '#eaf6ff'; ctx.beginPath(); ctx.arc(x, y, (1 + 2.5 * sp) * d, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  } else if (fx === 'meter') {                                       // token buckets draining, and the number nobody wants to see
    ctx.globalAlpha = 0.06; txt(ctx, '429', W * 0.5, H * 0.5, Math.min(W, H) * 0.55, UI, '#ffcf5a', 700); ctx.globalAlpha = 1;
    for (let k = 0; k < 7; k++) { const y = H * (0.12 + k * 0.12), f = 0.5 + 0.5 * Math.sin(t * (0.3 + k * 0.11) + k); ctx.fillStyle = 'rgba(255,207,90,0.05)'; ctx.fillRect(16 * d, y, W - 32 * d, 6 * d); ctx.fillStyle = f < 0.15 ? 'rgba(255,107,94,0.16)' : 'rgba(255,207,90,0.12)'; ctx.fillRect(16 * d, y, (W - 32 * d) * f, 6 * d); }
  } else if (fx === 'radar') {
    const cx = W * 0.5, cy = H * 0.5, R = Math.max(W, H) * 0.7, a = (t * 0.9) % TAU; ctx.strokeStyle = 'rgba(127,212,255,0.07)'; ctx.lineWidth = d;
    for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.arc(cx, cy, R * k / 7, 0, TAU); ctx.stroke(); }
    const gr = ctx.createConicGradient ? ctx.createConicGradient(a - 0.6, cx, cy) : null;
    if (gr) { gr.addColorStop(0, 'rgba(127,212,255,0)'); gr.addColorStop(0.09, 'rgba(127,212,255,0.12)'); gr.addColorStop(0.1, 'rgba(127,212,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
    if ((t % 2) < 1.2) { ctx.globalAlpha = 0.18; txt(ctx, 'SUPERVISOR: AWAY', W - 130 * d, H - 26 * d, 15 * d, MONO, '#7fd4ff', 600); ctx.globalAlpha = 1; }
  } else if (fx === 'heap') {                                        // memory being allocated and freed
    const sz = 26 * d, cols = Math.ceil(W / sz), rows = Math.ceil(H / sz), tick = Math.floor(t * 3);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const h = hash(x * 7 + tick * 0.0001, y + Math.floor((t + hash(x, y) * 9) / 3)); if (h < 0.55) continue; ctx.fillStyle = h > 0.93 ? 'rgba(215,139,255,0.13)' : 'rgba(155,116,224,0.05)'; ctx.fillRect(x * sz + 2 * d, y * sz + 2 * d, sz - 4 * d, sz - 4 * d); }
  } else if (fx === 'torus') {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.strokeStyle = 'rgba(127,232,224,0.08)'; ctx.lineWidth = d; const Rr = Math.min(W, H) * 0.32, rr2 = Rr * 0.42, rot = t * 0.15;
    for (let k = 0; k < 18; k++) { const u = k / 18 * TAU + rot; ctx.beginPath(); for (let j = 0; j <= 32; j++) { const v = j / 32 * TAU, x = (Rr + rr2 * Math.cos(v)) * Math.cos(u), y = (Rr + rr2 * Math.cos(v)) * Math.sin(u) * 0.45 + rr2 * Math.sin(v) * 0.85; if (j) ctx.lineTo(x * 1.6, y * 1.6); else ctx.moveTo(x * 1.6, y * 1.6); } ctx.stroke(); }
    for (let k = 0; k < 10; k++) { const v = k / 10 * TAU + rot * 2; ctx.beginPath(); for (let j = 0; j <= 48; j++) { const u = j / 48 * TAU, x = (Rr + rr2 * Math.cos(v)) * Math.cos(u), y = (Rr + rr2 * Math.cos(v)) * Math.sin(u) * 0.45 + rr2 * Math.sin(v) * 0.85; if (j) ctx.lineTo(x * 1.6, y * 1.6); else ctx.moveTo(x * 1.6, y * 1.6); } ctx.stroke(); }
    ctx.restore();
  } else if (fx === 'plasma' || fx === 'takeoff') {
    ctx.globalCompositeOperation = 'lighter';
    const cols = ['255,95,168', '255,140,60', '120,80,255', '60,220,200'], boost = fx === 'takeoff' ? 1.4 : 1;
    for (let k = 0; k < 4; k++) { const x = W * (0.5 + 0.42 * Math.sin(t * (0.21 + k * 0.07) * boost + k * 2)), y = H * (0.5 + 0.42 * Math.cos(t * (0.17 + k * 0.05) * boost + k)), r = Math.max(W, H) * (0.35 + 0.1 * Math.sin(t * 0.5 + k)); const pg = ctx.createRadialGradient(x, y, 0, x, y, r); pg.addColorStop(0, 'rgba(' + cols[k] + ',' + (0.2 * boost) + ')'); pg.addColorStop(1, 'rgba(' + cols[k] + ',0)'); ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H); }
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.05 * boost); const far = Math.max(W, H);
    for (let k = 0; k < 14; k++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,200,120,0.025)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(far, -far * 0.06); ctx.lineTo(far, far * 0.06); ctx.fill(); }
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    if (fx === 'takeoff') {                                          // warp stars, and a curve that has stopped being a curve
      for (let k = 0; k < 70; k++) { const a = hash(k, 1) * TAU, z = ((hash(k, 2) + t * 0.35) % 1), r0 = z * z * Math.max(W, H) * 0.8, r1 = r0 + z * 40 * d; ctx.strokeStyle = 'rgba(255,240,220,' + (0.5 * z) + ')'; ctx.lineWidth = (0.5 + z * 2) * d; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); ctx.lineTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,216,106,0.12)'; ctx.lineWidth = 3 * d; ctx.beginPath(); for (let x = 0; x <= W; x += 8 * d) { const q = x / W, y = H - (Math.exp(q * 5 + Math.sin(t) * 0.2) - 1) / (Math.exp(5) - 1) * H * 0.9; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
    } else { ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 40; k++) { const sp = 0.15 + (k % 7) * 0.05, x = ((k * 97.3 + t * 300 * sp * d) % (W + 200)) - 100, y = (k * 53.7 * d * 3) % H; ctx.globalAlpha = 0.08 + (k % 5) * 0.03; ctx.fillRect(x, y, 40 * sp * d * 3, d); } ctx.globalAlpha = 1; }
  } else if (fx === 'stars') {
    if (!this.stars) { this.stars = []; for (let k = 0; k < 90; k++) this.stars.push([Math.random(), Math.random(), Math.random()]); }
    for (const s of this.stars) { ctx.globalAlpha = 0.12 + 0.25 * (0.5 + 0.5 * Math.sin(t * (0.4 + s[2]) + s[2] * 40)); ctx.fillStyle = '#e9e6dd'; ctx.fillRect(s[0] * W, ((s[1] + t * 0.004 * (0.3 + s[2])) % 1) * H, (1 + s[2]) * d, (1 + s[2]) * d); } ctx.globalAlpha = 1;
  } else if (fx === 'paper') {
    const sp = 28 * d; ctx.strokeStyle = 'rgba(22,21,26,0.06)'; ctx.lineWidth = d; ctx.beginPath(); for (let x = 0; x < W; x += sp) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = 0; y < H; y += sp) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    ctx.strokeStyle = 'rgba(226,103,74,0.12)'; ctx.beginPath(); ctx.moveTo(64 * d, 0); ctx.lineTo(64 * d, H); ctx.stroke();
  }
};

/* ---------- rooms ---------- */
// sr: the room's place on screen (screen = cell * sr.s + (sr.x, sr.y)); root: drawn with its bedrock frame around it
Renderer.prototype.drawRoom = function (r, depth, sr, isRoot) {
  const R = this.L.rooms[r], T0 = this.themeOfRoom(r), T = R.style === 'ascii' ? THEMES[1] : T0;
  const x1 = sr.x + R.w * sr.s, y1 = sr.y + R.h * sr.s;
  if (x1 < -sr.s || y1 < -sr.s || sr.x > this.W + sr.s || sr.y > this.H + sr.s) return;
  this.ctx.setTransform(sr.s, 0, 0, sr.s, sr.x, sr.y);
  if (T.kind === 'ascii') this.asciiRoom(R, depth, sr, T, isRoot); else this.vecRoom(R, depth, sr, T, isRoot);
};
Renderer.prototype.frameOf = function (R, isRoot) { const m = Math.max(R.w, R.h); return isRoot ? { bx: FRAME, by: FRAME } : { bx: PAD * m / (1 - 2 * PAD) + (m - R.w) / 2, by: PAD * m / (1 - 2 * PAD) + (m - R.h) / 2 }; };
Renderer.prototype.childOf = function (i) { const e = this.L.ents[i]; if (e.inner >= 0) return e.inner; const p = this.portal[i]; return p == null ? -1 : p; };
/* the inside of a crate or a marker, drawn into the thing's cell (called with the thing's local transform current) */
Renderer.prototype.drawInside = function (i, p, sr, depth) {
  const q = this.childOf(i); if (q < 0) return false;
  const Rq = this.L.rooms[q], rc = this.inner(sr, p, Rq);
  if (rc.s < 1.4 || depth >= 8) return false;
  const ctx = this.ctx; ctx.save(); this.drawRoom(q, depth + 1, rc, false); ctx.restore();
  return true;
};

Renderer.prototype.asciiRoom = function (R, depth, sr, T, isRoot) {
  const ctx = this.ctx, L = this.L, w = R.w, h = R.h, f = this.frameOf(R, isRoot), px = sr.s;
  ctx.fillStyle = T.bg; ctx.fillRect(isRoot ? -1.2 : 0, isRoot ? -1.2 : 0, w + (isRoot ? 2.4 : 0), h + (isRoot ? 2.4 : 0));
  if (!isRoot) for (const d of 'udlr') { const k = R.doors[d]; if (k < 0) continue; if (d === 'l') ctx.fillRect(-f.bx, k, f.bx, 1); else if (d === 'r') ctx.fillRect(w, k, f.bx, 1); else if (d === 'u') ctx.fillRect(k, -f.by, 1, f.by); else ctx.fillRect(k, h, 1, f.by); }
  if (px < 3) return;
  const g = (ch, x, y, col) => txt(ctx, ch, x + 0.5, y + 0.5, 0.95, MONO, col, 600);
  if (isRoot) { for (let x = -1; x <= w; x++) { if (!(R.wrapY && x >= 0 && x < w)) { g('#', x, -1, T.dim); g('#', x, h, T.dim); } } for (let y = 0; y < h; y++) { if (!R.wrapX) { g('#', -1, y, T.dim); g('#', w, y, T.dim); } else { g(':', -1, y, T.dim); g(':', w, y, T.dim); } } }
  const ch = new Array(w * h).fill(''), col = new Array(w * h).fill(T.fg), goalAt = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = R.off + y * w + x; if (L.stat[c]) { ch[y * w + x] = '#'; col[y * w + x] = L.wallc[c] === 2 ? T.dim : T.fg; } else if (L.plate[c]) { ch[y * w + x] = '_'; } else if (L.gate[c]) { ch[y * w + x] = this.open[L.gate[c]] ? ':' : '|'; } }
  L.goals.forEach(G => { if (L.cr[G.cell] !== R.i) return; const k = G.cell - R.off; goalAt[k] = G.want === N.DISK ? 2 : 1; ch[k] = G.want === N.DISK ? 'o' : G.want === N.CRATE || G.want < 0 ? '.' : ':'; col[k] = T.fg; });
  const order = { tok: 0, void: 0, wall: 1, disk: 2, crate: 3, room: 3, lvl: 3, bot: 4, claude: 5 };
  const list = this.byRoom[R.i].slice().sort((a, b) => order[L.ents[a.i].kind] - order[L.ents[b.i].kind]);
  const boxes = [];
  for (const p of list) {
    const e = L.ents[p.i], x = Math.round(p.x), y = Math.round(p.y); if (x < 0 || y < 0 || x >= w || y >= h) continue; const k = y * w + x, ga = goalAt[k];
    const ghost = !(this.pr[p.i] & E.SOLID);
    if ((e.kind === 'room' || e.kind === 'lvl') && px >= 14) { boxes.push(p); ch[k] = ''; continue; }
    ch[k] = e.kind === 'claude' ? (ga === 1 ? '+' : '@') : e.kind === 'crate' ? (ga === 1 ? '*' : '$') : e.kind === 'disk' ? (ga === 2 ? '%' : '&') : e.kind === 'wall' ? '#' : e.kind === 'room' ? '0' : e.kind === 'lvl' ? 'L' : e.kind === 'bot' ? '>v<^'[E.facing(L, this.s, p.i)] : e.kind === 'void' ? '~' : e.text[0];
    col[k] = ghost ? T.dim : e.kind === 'claude' ? T.hi : T.fg;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ch[y * w + x]) g(ch[y * w + x], x, y, col[y * w + x]);
  for (const p of boxes) { ctx.save(); ctx.translate(p.x + 0.5, p.y + 0.5); ctx.strokeStyle = T.fg; ctx.lineWidth = 0.05; ctx.strokeRect(-0.45, -0.45, 0.9, 0.9); this.drawInside(p.i, p, sr, depth); if (L.ents[p.i].kind === 'lvl') this.markerOverlay(THEMES[1], px, p, depth); ctx.restore(); }
};

Renderer.prototype.vecRoom = function (R, depth, sr, T, isRoot) {
  const ctx = this.ctx, L = this.L, w = R.w, h = R.h, t = this.time, f = this.frameOf(R, isRoot), line = T.kind === 'line', flat = T.kind === 'flat', px = sr.s;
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
    if (px > 9) { const ph = (t * 1.2) % 1, cx = d === 'l' ? -f.bx * 0.5 : d === 'r' ? w + f.bx * 0.5 : k + 0.5, cy = d === 'u' ? -f.by * 0.5 : d === 'd' ? h + f.by * 0.5 : k + 0.5, sz = Math.min(0.2, (d === 'l' || d === 'r' ? f.bx : f.by) * 0.3);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(d === 'r' ? 0 : d === 'd' ? Math.PI / 2 : d === 'l' ? Math.PI : -Math.PI / 2); ctx.strokeStyle = T.goal; ctx.globalAlpha *= 0.35 + 0.5 * (1 - ph); ctx.lineWidth = sz * 0.35; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-sz * .5, -sz); ctx.lineTo(sz * .5, 0); ctx.lineTo(-sz * .5, sz); ctx.stroke(); ctx.restore(); }
  }
  // wrapped edges: the floor carries on through them
  if (R.wrapX || R.wrapY) this.seams(R, T, px, f);
  // cells
  const detail = px > 6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = R.off + y * w + x;
    if (L.stat[c]) { if (L.wallc[c] === 2) { ctx.fillStyle = T.rock; ctx.fillRect(x - 0.01, y - 0.01, 1.02, 1.02); } else this.wall(T, x, y, px, 1); }
    else if (detail) {
      if (flat) { ctx.strokeStyle = T.line; ctx.lineWidth = 0.03; ctx.strokeRect(x + 0.015, y + 0.015, 0.97, 0.97); }
      else if (!line && ((x + y) & 1)) { ctx.fillStyle = T.floorB; ctx.fillRect(x, y, 1, 1); }
      else if (line) { ctx.fillStyle = 'rgba(233,230,221,0.10)'; ctx.fillRect(x + 0.47, y + 0.47, 0.06, 0.06); }
      if (T.ice && px > 14 && hash(x, y) > 0.55) { ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.025; ctx.beginPath(); const a = hash(y, x); ctx.moveTo(x + 0.15 + a * 0.3, y + 0.25); ctx.lineTo(x + 0.45 + a * 0.3, y + 0.55); ctx.moveTo(x + 0.3 + a * 0.2, y + 0.2); ctx.lineTo(x + 0.42 + a * 0.2, y + 0.32); ctx.stroke(); }
    }
    if (L.plate[c]) this.plate(T, x, y, c, px);
  }
  // the lip where bedrock meets floor
  if (detail && !flat) {
    ctx.strokeStyle = T.rockHi; ctx.lineWidth = line ? 0.035 : 0.05; ctx.beginPath();
    const rock = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? !this.isDoor(R, x, y) && !((x < 0 || x >= w) && R.wrapX) && !((y < 0 || y >= h) && R.wrapY) : (L.stat[R.off + y * w + x] && L.wallc[R.off + y * w + x] === 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (rock(x, y)) continue; if (rock(x - 1, y)) { ctx.moveTo(x, y); ctx.lineTo(x, y + 1); } if (rock(x + 1, y)) { ctx.moveTo(x + 1, y); ctx.lineTo(x + 1, y + 1); } if (rock(x, y - 1)) { ctx.moveTo(x, y); ctx.lineTo(x + 1, y); } if (rock(x, y + 1)) { ctx.moveTo(x, y + 1); ctx.lineTo(x + 1, y + 1); } }
    ctx.stroke();
  }
  // targets
  for (let gi = 0; gi < L.goals.length; gi++) { const G = L.goals[gi]; if (L.cr[G.cell] !== R.i) continue; this.goal(T, L.cx[G.cell], L.cy[G.cell], G.want, this.sat[gi], px); }
  // sentence underlines
  if (px > 5) for (const z of this.sent) {
    const a = this.poses[z.lead !== undefined ? z.lead : z.ids[0]], b = this.poses[z.ids[2]]; if (!a || !b || a.room !== R.i || b.room !== R.i) continue;
    if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 4.5) continue;                     // a sentence across a wrapped edge: the words light up, the line does not
    ctx.save(); ctx.strokeStyle = WORD[z.prop] || '#fff'; ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.globalAlpha *= 0.55 + 0.25 * Math.sin(t * 4);
    if (T.glow && px > 12) { ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = Math.min(40, px * 0.5); }
    ctx.beginPath(); ctx.moveTo(a.x + 0.5, a.y + 0.5); ctx.lineTo(b.x + 0.5, b.y + 0.5); ctx.stroke(); ctx.restore();
  }
  // gates (drawn under things: a thing standing in an open gate hides it)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = R.off + y * w + x; if (L.gate[c]) this.gate(T, x, y, c, px); }
  // things
  const layer = p => { const e = L.ents[p.i], pr = this.pr[p.i]; return e.kind === 'void' ? -1 : !(pr & E.SOLID) ? 0 : e.kind === 'tok' ? 1 : e.kind === 'claude' || e.kind === 'bot' ? 3 : 2; };
  const list = this.byRoom[R.i].slice().sort((a, b) => layer(a) - layer(b) || a.y - b.y);
  const put = p => { const e = L.ents[p.i], ghost = !(this.pr[p.i] & E.SOLID); ctx.save(); ctx.translate(p.x + 0.5, p.y + 0.5); if (p.sc !== 1) ctx.scale(p.sc, p.sc); ctx.globalAlpha *= p.al * (ghost && e.kind !== 'room' && e.kind !== 'void' && e.kind !== 'lvl' ? 0.3 : 1); };
  let k0 = 0; while (k0 < list.length && layer(list[k0]) < 1) k0++;                   // holes and things that are not solid come first
  for (let k = 0; k < list.length; k++) {
    // then what sticks out of each solid Claude (his glow, what is strapped to his back, the far side of his halo): under everything solid, so his neighbours cover it
    if (k === k0) for (let j = k0; j < list.length; j++) { const q = list[j]; if (L.ents[q.i].kind !== 'claude') continue; const pq = this.pr[q.i]; put(q); this.claude(T, px, q.i, !!(pq & E.YOU), false, pq, 1); ctx.restore(); }
    const p = list[k], e = L.ents[p.i], pr = this.pr[p.i], ghost = !(pr & E.SOLID), you = !!(pr & E.YOU);
    put(p);
    if (e.kind === 'claude') this.claude(T, px, p.i, you, ghost, pr, ghost ? 0 : 2);
    else if (e.kind === 'crate') this.crate(T, px, this.onGoal(p.i), you, ghost);
    else if (e.kind === 'disk') this.disk(T, px, this.onGoal(p.i));
    else if (e.kind === 'wall') { ctx.save(); ctx.translate(-0.5, -0.5); this.wall(T, 0, 0, px, ghost ? 0 : 1); ctx.restore(); }
    else if (e.kind === 'tok') this.token(T, px, e.text, this.active.has(p.i), p.i);
    else if (e.kind === 'bot') this.bot(T, px, p.i, pr);
    else if (e.kind === 'void') this.hole(T, px, pr);
    else if (e.kind === 'room') { this.roomCrate(T, px * p.sc, e, you, this.onGoal(p.i), ghost, p, sr, depth); }
    else if (e.kind === 'lvl') { this.marker(T, px * p.sc, p, sr, depth); }
    if (pr & E.SLIP && px > 12 && !ghost) this.sheen(T, e.kind);                         // over the thing (and over Claude's kit), so it always shows
    if (px > 16) this.badges(T, px, p.i, pr);
    ctx.restore();
  }
};
Renderer.prototype.isDoor = function (R, x, y) { return (x < 0 && R.doors.l === y) || (x >= R.w && R.doors.r === y) || (y < 0 && R.doors.u === x) || (y >= R.h && R.doors.d === x); };
Renderer.prototype.onGoal = function (i) { const L = this.L, c = this.s[i]; for (let g = 0; g < L.goals.length; g++) if (L.goals[g].cell === c && this.sat[g]) { const G = L.goals[g]; if (G.want < 0 ? L.ents[i].box : L.ents[i].noun === G.want) return true; } return false; };
Renderer.prototype.seams = function (R, T, px, f) {
  const ctx = this.ctx, t = this.time, w = R.w, h = R.h;
  ctx.save(); ctx.fillStyle = T.floorB; ctx.globalAlpha = 0.85;
  if (R.wrapX) { ctx.fillRect(-f.bx, 0, f.bx, h); ctx.fillRect(w, 0, f.bx, h); }
  if (R.wrapY) { ctx.fillRect(0, -f.by, w, f.by); ctx.fillRect(0, h, w, f.by); }
  ctx.globalAlpha = 1; ctx.strokeStyle = T.goal; ctx.lineWidth = 0.04; ctx.setLineDash([0.16, 0.12]); ctx.lineDashOffset = -t * 0.4;
  ctx.beginPath(); if (R.wrapX) { ctx.moveTo(0, 0); ctx.lineTo(0, h); ctx.moveTo(w, 0); ctx.lineTo(w, h); } if (R.wrapY) { ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.moveTo(0, h); ctx.lineTo(w, h); } ctx.stroke(); ctx.setLineDash([]);
  // the far side, glimpsed through the seam
  if (px > 10) { ctx.globalAlpha = 0.22; const L = this.L;
    for (const p of this.byRoom[R.i]) { const e = L.ents[p.i]; if (e.kind === 'void') continue;
      const ghosts = []; if (R.wrapX && p.x > w - 1.5) ghosts.push([p.x - w, p.y]); if (R.wrapX && p.x < 0.5) ghosts.push([p.x + w, p.y]); if (R.wrapY && p.y > h - 1.5) ghosts.push([p.x, p.y - h]); if (R.wrapY && p.y < 0.5) ghosts.push([p.x, p.y + h]);
      for (const g of ghosts) { ctx.save(); ctx.beginPath(); ctx.rect(-f.bx, -f.by, w + 2 * f.bx, h + 2 * f.by); ctx.clip(); ctx.translate(g[0] + 0.5, g[1] + 0.5); ctx.fillStyle = e.kind === 'claude' ? T.claude : e.kind === 'tok' ? (WORD[e.text] || '#fff') : e.kind === 'bot' ? T.bot : T.crate; rr(ctx, -0.36, -0.36, 0.72, 0.72, 0.12); ctx.fill(); ctx.restore(); } }
    ctx.globalAlpha = 1; }
  ctx.restore();
};

/* ---------- floor furniture ---------- */
Renderer.prototype.plate = function (T, x, y, c, px) {
  const ctx = this.ctx, L = this.L, g = L.groups[L.plate[c] - 1], col = GROUP[g.col], down = (this.at.get(c) || []).some(i => this.pr[i] & E.SOLID);
  ctx.save(); ctx.translate(x + 0.5, y + 0.5);
  ctx.fillStyle = down ? col : 'rgba(0,0,0,0.25)'; ctx.globalAlpha = down ? 0.55 : 1; rr(ctx, -0.36, -0.36, 0.72, 0.72, 0.08); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = col; ctx.lineWidth = 0.05; rr(ctx, -0.36, -0.36, 0.72, 0.72, 0.08); ctx.stroke();
  if (px > 18) { ctx.lineWidth = 0.07; ctx.lineCap = 'round'; ctx.beginPath(); if (down) { ctx.moveTo(-0.14, 0.01); ctx.lineTo(-0.03, 0.12); ctx.lineTo(0.16, -0.12); } else { ctx.moveTo(-0.12, -0.12); ctx.lineTo(0.12, 0.12); ctx.moveTo(0.12, -0.12); ctx.lineTo(-0.12, 0.12); } ctx.strokeStyle = down ? '#ffffff' : col; ctx.globalAlpha = down ? 0.9 : 0.6; ctx.stroke(); }
  ctx.restore();
};
Renderer.prototype.gate = function (T, x, y, c, px) {
  const ctx = this.ctx, L = this.L, g = L.groups[L.gate[c] - 1], col = GROUP[g.col], open = !!this.open[L.gate[c]];
  ctx.save(); ctx.translate(x + 0.5, y + 0.5); ctx.strokeStyle = col; ctx.fillStyle = col;
  if (open) { ctx.globalAlpha = 0.5; ctx.lineWidth = 0.04; ctx.setLineDash([0.08, 0.08]); ctx.strokeRect(-0.42, -0.42, 0.84, 0.84); ctx.setLineDash([]); ctx.fillRect(-0.46, -0.46, 0.1, 0.92); ctx.fillRect(0.36, -0.46, 0.1, 0.92); }
  else { if (T.glow && px > 14) { ctx.shadowColor = col; ctx.shadowBlur = Math.min(30, px * 0.3); } ctx.globalAlpha = 0.95; for (let k = 0; k < 4; k++) ctx.fillRect(-0.4 + k * 0.24, -0.46, 0.08, 0.92); ctx.fillRect(-0.46, -0.06, 0.92, 0.1); ctx.shadowBlur = 0;
    if (px > 30) { ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(0, -0.3, 0.06, 0, TAU); ctx.fill(); } }
  ctx.restore();
};

/* ---------- sprites (drawn in a unit cell centred on 0,0 unless noted) ---------- */
Renderer.prototype.wall = function (T, x, y, px, solid) {
  const ctx = this.ctx;
  if (!solid) { ctx.strokeStyle = T.wall; ctx.lineWidth = 0.05; ctx.setLineDash([0.12, 0.1]); ctx.strokeRect(x + 0.08, y + 0.08, 0.84, 0.84); ctx.setLineDash([]); return; }
  if (T.kind === 'line') { ctx.strokeStyle = T.wall; ctx.lineWidth = 0.05; ctx.strokeRect(x + 0.06, y + 0.06, 0.88, 0.88); ctx.beginPath(); ctx.moveTo(x + 0.06, y + 0.06); ctx.lineTo(x + 0.94, y + 0.94); ctx.stroke(); return; }
  ctx.fillStyle = T.wall; ctx.fillRect(x, y, 1.005, 1.005);
  if (T.hazard && px > 10) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, 1, 1); ctx.clip(); ctx.strokeStyle = T.wallHi; ctx.globalAlpha = 0.5; ctx.lineWidth = 0.14; ctx.beginPath(); for (let k = -1; k < 3; k++) { ctx.moveTo(x + k * 0.5, y + 1); ctx.lineTo(x + k * 0.5 + 1, y); } ctx.stroke(); ctx.restore(); return; }
  if (T.kind === 'sprite' && px > 6) { ctx.fillStyle = T.wallHi; ctx.fillRect(x, y, 1, 0.14); ctx.fillStyle = T.wallLo; ctx.fillRect(x, y + 0.84, 1, 0.16); if (px > 14) { ctx.fillStyle = T.wallLo; ctx.fillRect(x + 0.48, y + 0.14, 0.04, 0.35); ctx.fillRect(x, y + 0.49, 1, 0.04); ctx.fillRect(x + 0.22, y + 0.53, 0.04, 0.31); ctx.fillRect(x + 0.74, y + 0.53, 0.04, 0.31); } }
  else if (T.kind === 'flat' && px > 6) { ctx.strokeStyle = T.bg; ctx.lineWidth = 0.05; ctx.strokeRect(x + 0.025, y + 0.025, 0.95, 0.95); }
};
Renderer.prototype.goal = function (T, x, y, want, sat, px) {
  const ctx = this.ctx, t = this.time, cx = x + 0.5, cy = y + 0.5, pulse = 0.5 + 0.5 * Math.sin(t * 3 + x + y);
  ctx.save(); ctx.translate(cx, cy);
  const col = want === N.DISK ? T.disk : want === N.CLAUDE ? T.claude : want === N.QUEST ? WORD.QUEST : want === N.BOT ? T.bot : T.goal;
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
Renderer.prototype.eyes = function (cx, cy, sep, sz, col, closed, dir) {
  const ctx = this.ctx, d = dir == null ? 'd' : dir, ex = E.DX[d] * sz * 0.9, ey = E.DY[d] * sz * 0.7, t = this.time;
  const blink = closed || ((t * 0.37 + cx * 3 + sep) % 1) > 0.965;
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = sz * 0.45; ctx.lineCap = 'round';
  for (const sgn of [-1, 1]) { const x = cx + sgn * sep + ex, y = cy + ey; if (blink) { ctx.beginPath(); ctx.moveTo(x - sz * 0.8, y); ctx.lineTo(x + sz * 0.8, y); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(x, y, sz * 0.72, sz, 0, 0, TAU); ctx.fill(); } }
};
/* Claude, and his kit. Every version bolts something onto him and nothing ever comes off: in a version-n room he wears
   every upgrade from v2 to vn (the title screen and the lobby dress him by what is installed). v∞ draws the whole kit as
   line art, like everything else there; v0 is version zero, so by the same rule he wears nothing at all: on the other
   side of the title screen you are the game, and he is the plain drawing on the box. The kit is sized in CSS pixels:
   below 40 to a cell only its big shapes are drawn, and the fine parts come in as the cell grows. What sticks out of his
   cell is drawn first, under his neighbours (see vecRoom); nothing in the kit covers his eyes, the 'z' of a sleeping
   instance, the AUTO ring, the KEEP badge or the flip of ANTI. */
const KIT = {
  scarf: ['#e0a33a', '#7d4fb0', '#efe3c4', '#2f9f93', '#c4532d'],                   // a scarf with a Doctor's worth of stripes
  inst: ['#3d6fd6', '#2fbf6a', '#e5484d', '#8b5e34', '#5b3fc4', '#4a5568'],         // lanyard colours by instance number: none is a gate's group colour or a word's
  bite: (() => {                                                                     // v10's bite: three teeth out of his top-right corner, as arcs of the body outline
    const cx = 0.09, cy = -0.06, R0 = 0.27, bx = 0.34, by = -0.31, r = 0.17, n = 3;
    const d = Math.hypot(bx - cx, by - cy), dir = Math.atan2(by - cy, bx - cx), ph = Math.acos((d * d + R0 * R0 - r * r) / (2 * d * R0));
    const c0 = dir - ph, c1 = dir + ph, at = a => Math.atan2(cy + R0 * Math.sin(a) - by, cx + R0 * Math.cos(a) - bx);
    let a0 = at(c0); const a1 = at(c1); while (a0 < a1) a0 += TAU;
    const pts = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([bx + r * Math.cos(a), by + r * Math.sin(a)]); }
    const teeth = pts.slice(0, n).map((P, k) => {
      const Q = pts[k + 1], mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, s = Math.atan2(P[1] - my, P[0] - mx), out = Math.atan2(my - by, mx - bx);
      return [mx, my, Math.hypot(Q[0] - P[0], Q[1] - P[1]) / 2, s, s + Math.PI, ((out - s) % TAU + TAU) % TAU > Math.PI];   // the half circle that bites into him
    });
    return { c0, c1, p0: pts[0], teeth };
  })(),
};
/* his body; with v10's bite taken out of its corner as part of the outline (no clipping needed) */
Renderer.prototype.body = function (flat, bitten) {
  const ctx = this.ctx, B = KIT.bite, r = 0.27, H = Math.PI / 2;
  if (!bitten) { rr(ctx, -0.36, -0.33, 0.72, 0.68, flat ? 0.1 : r); return; }
  ctx.beginPath(); ctx.moveTo(-0.09, -0.33); ctx.lineTo(0.09, -0.33); ctx.arc(0.09, -0.06, r, -H, B.c0);
  for (const q of B.teeth) ctx.arc(q[0], q[1], q[2], q[3], q[4], q[5]);
  ctx.arc(0.09, -0.06, r, B.c1, 0);
  ctx.lineTo(0.36, 0.08); ctx.arc(0.09, 0.08, r, 0, H); ctx.lineTo(-0.09, 0.35); ctx.arc(-0.09, 0.08, r, H, 2 * H); ctx.lineTo(-0.36, -0.06); ctx.arc(-0.09, -0.06, r, 2 * H, 3 * H); ctx.closePath();
};
Renderer.prototype.kitOf = function (T) {
  const n = this.installed;
  if (T.v == null) return n == null ? 1 : Math.min(12, n);
  return n == null || !T.v ? T.v : Math.min(T.v, Math.max(1, n));
};
/* his instance number, as the INSTANCES panel counts (setState works them out): 0 when he is not YOU */
Renderer.prototype.instNo = function (i) { return this.inst && i < this.inst.length ? this.inst[i] : 1; };
Renderer.prototype.paint = function (T, col) { const ctx = this.ctx; if (T.kind === 'line') { ctx.fillStyle = T.floor; ctx.fill(); ctx.strokeStyle = T.fg; ctx.lineWidth = 0.026; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } };
Renderer.prototype.ktxt = function (s, x, y, size, col) { const ctx = this.ctx; ctx.save(); ctx.translate(x, y); if (this.anti) ctx.scale(1, -1); txt(ctx, s, 0, 0, size, UI, col, 700); ctx.restore(); };
/* part 1: what goes under his neighbours (his glow, what is strapped to his back, the far side of his halo); 2: the rest of him; 0: all of him */
Renderer.prototype.claude = function (T, px, i, you, ghost, pr, part) {
  const ctx = this.ctx, t = this.time, flat = T.kind === 'flat', dir = E.DIRS[E.facing(this.L, this.s, i)], under = part !== 2, over = part !== 1;
  const K = this.kitOf(T), kit = px / this.dpr > 11 ? K : 0, grow = K > 1 ? Math.pow(1.011, Math.min(K, 13) - 1) : 1;     // compounding: 1.1% bigger every version
  const bob = you && !flat ? Math.sin(t * 4.2 + i * 1.7) * 0.022 : 0, win = this.winT > 0 ? Math.max(0, 1 - (performance.now() - this.winT) / 900) : 0, hop = win ? -Math.abs(Math.sin(win * Math.PI * 3)) * 0.18 : 0;
  if (under && T.shadow && !ghost) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; ctx.beginPath(); ctx.ellipse(0, 0.36, 0.3, 0.08, 0, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(0, bob + hop);                                                                     // v12's jets are lit, but his feet stay on the floor: he walks, like everyone (takeoff is always imminent)
  this.anti = !!(pr & E.ANTI); if (this.anti) ctx.scale(1, -1);
  if (grow !== 1) ctx.scale(grow, grow);
  const back = dir === 'l' ? 1 : -1, bite = kit >= 10, spin = kit >= 11 ? this.spinOf(i) : 0;                // back: the side his back is on
  if (under) {
    if (T.glow && px > 14 && you) {                                                                            // his glow on its own (the shape goes far off the canvas, only its shadow lands here), so it stays under his kit
      const m = ctx.getTransform(), off = 16384; ctx.save(); ctx.shadowColor = T.claude; ctx.shadowBlur = Math.min(40, px * 0.35 * T.glow); ctx.shadowOffsetX = off; ctx.translate(-off / m.a, 0);
      ctx.fillStyle = T.claude; this.body(flat, bite); ctx.fill(); ctx.restore();
    }
    if (kit >= 2) this.kitBack(T, px, kit, i, dir, back);
    if (kit >= 11) this.halo(T, px, i, spin ? 0 : -1, spin);
  }
  if (over) {
    if (px > 9 && !flat) { ctx.strokeStyle = T.claude; ctx.lineWidth = 0.07; ctx.lineCap = 'round'; ctx.beginPath(); for (const a of [-0.5, 0, 0.5]) { ctx.moveTo(Math.sin(a) * 0.3, -0.3); ctx.lineTo(Math.sin(a) * 0.46, -0.3 - Math.cos(a) * 0.16); } ctx.stroke(); }
    ctx.fillStyle = T.claude; this.body(flat, bite); ctx.fill();
    if (px > 9 && !flat) { ctx.fillStyle = T.claudeD; rr(ctx, -0.27, 0.27, 0.19, 0.12, 0.05); ctx.fill(); rr(ctx, 0.08, 0.27, 0.19, 0.12, 0.05); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, -0.27, -0.27, bite ? 0.37 : 0.54, 0.14, 0.07); ctx.fill(); }
    if (bite) this.bite(T, px);
    if (kit >= 2) this.kitFront(T, px, kit, i, dir, back);
    if (px > 9) {
      const shades = kit >= 9; if (shades) this.shades(T, px, dir);
      this.eyes(0, -0.02, 0.135, shades ? 0.062 : flat ? 0.06 : 0.085, shades ? (T.kind === 'line' ? T.fg : '#fff7e8') : T.eye, !you, dir);
    }
    if (kit >= 8) this.kitTop(T, px, kit, i);
    if (kit >= 11 && !spin) this.halo(T, px, i, 1, 0);
    if (px > 9) {
      if (!you && px > 20) { const zy = -0.36 + Math.sin(t * 2) * 0.03; if (kit >= 4) txt(ctx, 'z', 0.345, zy + 0.015, 0.2, UI, 'rgba(0,0,0,0.6)', 700); txt(ctx, 'z', 0.33, zy, 0.2, UI, T.fg, 700); }   // the kit is busy up there: the z gets a shadow
      if (pr & E.AUTO && px > 20) { ctx.strokeStyle = T.bot; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, -0.46, 0.07, 0, TAU); ctx.stroke(); }
    }
  }
  ctx.restore(); this.anti = false;
};
/* v11+: his halo flips over once when he crosses a wrapped edge (once round the world). 0 when it is not flipping */
Renderer.prototype.spinOf = function (i) {
  if (this.still) return 0;
  const m = this.spins || (this.spins = new Map()), P = this.poses[i], now = performance.now(); let s0 = m.get(i);
  if (P && P.seam && (s0 == null || now - s0 > 650)) m.set(i, s0 = now);
  if (s0 == null) return 0;
  const q = (now - s0) / 650; if (q >= 1) { m.delete(i); return 0; }
  return easeOut(q) || 1e-6;
};
/* behind him: what is strapped to his back, and what sits behind his antenna */
Renderer.prototype.kitBack = function (T, px, K, i, dir, back) {
  const ctx = this.ctx, t = this.time, LN = T.kind === 'line', cp = px / this.dpr, lo = cp < 40, fine = cp >= 52;
  if (K >= 2) {                                                      // v2 LEARN: a school backpack (he is learning). Not a floppy: here a floppy is a DISK, and the KEEP badge
    ctx.save(); ctx.translate(back * 0.45, -0.06); ctx.rotate(back * 0.2);
    if (K >= 12) for (const sx of [-1, 1]) { const x = sx * 0.068; ctx.beginPath(); ctx.moveTo(x - 0.034, 0.165); ctx.lineTo(x + 0.034, 0.165); ctx.lineTo(x + 0.05, 0.238); ctx.lineTo(x - 0.05, 0.238); ctx.closePath(); this.paint(T, '#4a4f5c'); }   // v12 TAKEOFF: rockets on the school bag (their flames go on last)
    if (!lo) { ctx.lineWidth = 0.026; ctx.strokeStyle = LN ? T.fg : '#2c3a6e'; ctx.beginPath(); ctx.arc(0, -0.175, 0.05, Math.PI, TAU); ctx.stroke(); }   // the loop on top
    rr(ctx, -0.135, -0.18, 0.27, 0.36, 0.1); this.paint(T, '#2c3a6e');
    ctx.beginPath(); ctx.moveTo(-0.135, 0); ctx.lineTo(-0.135, -0.08); ctx.arcTo(-0.135, -0.18, -0.035, -0.18, 0.1); ctx.lineTo(0.035, -0.18); ctx.arcTo(0.135, -0.18, 0.135, -0.08, 0.1); ctx.lineTo(0.135, 0); ctx.quadraticCurveTo(0, 0.07, -0.135, 0); ctx.closePath();
    if (LN) { ctx.strokeStyle = T.fg; ctx.lineWidth = 0.02; ctx.stroke(); } else { ctx.fillStyle = '#4a62ad'; ctx.fill(); }
    if (!lo) { ctx.fillStyle = LN ? T.fg : '#f1ead6'; ctx.fillRect(-0.03, 0.012, 0.06, 0.046); }
    if (fine && !LN) { ctx.fillStyle = K >= 12 ? '#ff5a4a' : '#4a62ad'; rr(ctx, -0.095, 0.09, 0.19, 0.068, 0.03); ctx.fill(); }
    ctx.restore();
  }
  if (K >= 7) {                                                      // v7 SLIP: a very long scarf. It streams out behind him while he moves, and for a while after (no brakes)
    const m = this.scarf || (this.scarf = new Map()), moving = this.anim && this.anim.items[i] && this.k < 1, f = moving ? 1 : Math.max(0, (m.get(i) || 0) - this.dt * 1.6); m.set(i, f);
    const S = dir === 'r' ? [-1, 0] : dir === 'l' ? [1, 0] : dir === 'u' ? [back * 0.7, 0.72] : [back * 0.8, -0.6], kx = back * 0.33, ky = 0.115;
    let D0 = lerp(back * 0.62, S[0], f), D1 = lerp(0.78, S[1], f); const n = Math.hypot(D0, D1) || 1; D0 /= n; D1 /= n;
    for (let k = 0; k < 2; k++) {
      const a = k ? 0.32 : -0.1, c = Math.cos(a), sn = Math.sin(a), dx = D0 * c - D1 * sn, dy = D0 * sn + D1 * c, len = k ? 0.3 : 0.38, amp = 0.022 + 0.03 * f, sp = 3 + 7 * f;
      ctx.beginPath(); ctx.moveTo(kx, ky);
      for (let j = 1; j <= 6; j++) { const q = j / 6, w = Math.sin(t * sp + k * 1.9 + i - q * 4.2) * amp * q; ctx.lineTo(kx + dx * len * q - dy * w, ky + dy * len * q + dx * w); }
      ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.lineWidth = 0.075;
      if (LN) { ctx.strokeStyle = T.fg; ctx.lineWidth = 0.075; ctx.stroke(); ctx.strokeStyle = T.floor; ctx.lineWidth = 0.035; ctx.stroke(); continue; }
      ctx.strokeStyle = KIT.scarf[0]; ctx.stroke();
      if (!lo) { ctx.lineDashOffset = k * 0.03; ctx.setLineDash([0.045, 0.135]); ctx.strokeStyle = KIT.scarf[1]; ctx.stroke(); ctx.lineDashOffset = 0.09 + k * 0.03; ctx.strokeStyle = KIT.scarf[3]; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
    }
  }
  if (K >= 4 && !lo) {                                               // v4 UPDATE: a pencil behind the antenna (it edits its own rules). Bitten (v10), it leans away from the bite
    const w = 0.038, sc = (t + i * 1.9) % 5.5; ctx.save(); ctx.translate(0.07, -0.31); ctx.rotate((K >= 10 ? -0.9 : -0.46) + (sc < 0.7 ? Math.sin(sc * 40) * 0.07 : 0));   // now and then it scribbles
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.07, -w); ctx.lineTo(0.07, w); ctx.closePath(); this.paint(T, '#f3d9a8');
    if (!LN) { ctx.fillStyle = '#3a3340'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.026, -w * 0.37); ctx.lineTo(0.026, w * 0.37); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.rect(0.07, -w, 0.27, 2 * w); this.paint(T, '#f2c14e'); if (!LN && fine) { ctx.fillStyle = '#d49a2a'; ctx.fillRect(0.07, -w * 0.3, 0.27, w * 0.6); }
    ctx.beginPath(); ctx.rect(0.34, -w, 0.04, 2 * w); this.paint(T, '#c9d0dc');
    rr(ctx, 0.38, -w, 0.055, 2 * w, 0.018); this.paint(T, '#ff8fb1');
    ctx.restore();
  }
  if (K >= 12) {                                                     // v12: the rockets' flames, over the scarf's tails. Every move fires them up
    const fl = !this.still && this.anim && this.anim.items[i] ? Math.max(0, 1 - (performance.now() - this.anim.t0) / 150) : 0;
    ctx.save(); ctx.translate(back * 0.45, -0.06); ctx.rotate(back * 0.2);
    for (const sx of [-1, 1]) { const len = (0.24 + (t ? 0.05 * Math.sin(t * 37 + sx * 1.3 + i) + 0.03 * Math.sin(t * 23.3 + i * 3) : 0.02)) * (1 + fl); this.flame(T, px, sx * 0.068, 0.236, 0.057, len); }
    ctx.restore();
  }
};
/* on him: worn on the front, over the body and under the eyes */
Renderer.prototype.kitFront = function (T, px, K, i, dir, back) {
  const ctx = this.ctx, LN = T.kind === 'line', cp = px / this.dpr, lo = cp < 40, fine = cp >= 52;
  if (K >= 5) {                                                      // v5 DESCEND: a porthole in his belly, with a Claude inside, who has one too (contains itself)
    const py = 0.235, r = 0.082;
    ctx.beginPath(); ctx.arc(0, py, r, 0, TAU); ctx.fillStyle = LN ? T.floor : '#0d2630'; ctx.fill();
    if (!lo) { ctx.save(); ctx.translate(0, py + r * 0.22); ctx.scale(r * 1.3, r * 1.3); this.mini(T, px * r * 1.3, dir, 1, K); ctx.restore(); }
    ctx.strokeStyle = LN ? T.fg : '#d9b25c'; ctx.lineWidth = LN ? 0.024 : 0.032; ctx.beginPath(); ctx.arc(0, py, r, 0, TAU); ctx.stroke();
    if (!LN && cp > 64) { ctx.fillStyle = '#7c5c1c'; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.5; ctx.beginPath(); ctx.arc(Math.cos(a) * r, py + Math.sin(a) * r, 0.009, 0, TAU); ctx.fill(); } ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.arc(0, py, r * 0.68, 3.6, 4.5); ctx.stroke(); }
  }
  if (K >= 3) {                                                      // v3 AGENTS: a lanyard with his instance number on it (a blank card while he is not YOU)
    const n = this.instNo(i), col = n ? KIT.inst[(n - 1) % KIT.inst.length] : '#8a8f9c', bx = -0.215, by = 0.25;
    if (!lo) { ctx.strokeStyle = LN ? T.fg : col; ctx.lineWidth = 0.024; ctx.beginPath(); ctx.moveTo(bx - 0.03, by - 0.075); ctx.quadraticCurveTo(-0.31, 0.08, -0.35, 0.04); ctx.moveTo(bx + 0.03, by - 0.075); ctx.quadraticCurveTo(-0.13, 0.12, -0.08, 0.1); ctx.stroke(); }
    rr(ctx, bx - 0.075, by - 0.082, 0.15, 0.17, 0.022); this.paint(T, '#f4f1e8');
    if (!LN) { ctx.fillStyle = col; ctx.fillRect(bx - 0.075, by - 0.06, 0.15, 0.04); }
    if (fine) { ctx.fillStyle = LN ? T.fg : '#9aa3b2'; ctx.fillRect(bx - 0.022, by - 0.098, 0.044, 0.03); }
    if (n && cp > 56) this.ktxt(cp > 100 ? '#' + n : String(n), bx, by + 0.035, cp > 100 ? 0.085 : 0.11, LN ? T.fg : '#16101c');
  }
  if (K >= 6) {                                                      // v6 EVALS: a gold medal (it wrote the evals)
    const mx = 0.215, my = 0.258, r = 0.088;
    if (!lo) {
      ctx.lineWidth = 0.034; ctx.lineCap = 'butt'; ctx.strokeStyle = LN ? T.fg : '#e0453a'; ctx.beginPath(); ctx.moveTo(mx - 0.06, 0.1); ctx.lineTo(mx - 0.012, my - r + 0.01); ctx.stroke();
      ctx.strokeStyle = LN ? T.fg : '#2f6fd6'; ctx.beginPath(); ctx.moveTo(mx + 0.06, 0.1); ctx.lineTo(mx + 0.012, my - r + 0.01); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); this.paint(T, '#ffd34d');
    if (fine) { ctx.strokeStyle = LN ? T.fg : '#c08a12'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.arc(mx, my, r * 0.76, 0, TAU); ctx.stroke(); }
    if (!lo) { ctx.fillStyle = LN ? T.fg : '#c08a12'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k & 1 ? 0.018 : 0.044; ctx.lineTo(mx + Math.cos(a) * q, my + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }
  }
  if (K >= 7) {                                                      // v7: the scarf itself, round where his neck would be
    ctx.beginPath(); ctx.moveTo(-0.37, 0.065); ctx.quadraticCurveTo(0, 0.115, 0.37, 0.065); ctx.lineTo(0.37, 0.145); ctx.quadraticCurveTo(0, 0.195, -0.37, 0.145); ctx.closePath();
    if (LN) this.paint(T); else {
      ctx.fillStyle = KIT.scarf[0]; ctx.fill();
      if (!lo) { const yt = x => { const q = (x + 0.37) / 0.74; return 0.065 + 0.1 * q * (1 - q); }; for (let k = 0; k < 8; k++) { const xa = -0.32 + k * 0.085, xb = xa + 0.042; ctx.fillStyle = KIT.scarf[1 + k % 4]; ctx.beginPath(); ctx.moveTo(xa, yt(xa)); ctx.lineTo(xb, yt(xb)); ctx.lineTo(xb, yt(xb) + 0.08); ctx.lineTo(xa, yt(xa) + 0.08); ctx.closePath(); ctx.fill(); } }
    }
    ctx.beginPath(); ctx.ellipse(back * 0.33, 0.112, 0.052, 0.062, 0, 0, TAU); this.paint(T, KIT.scarf[4]);
  }
};
/* on his head */
Renderer.prototype.kitTop = function (T, px, K, i) {
  const ctx = this.ctx, LN = T.kind === 'line', cp = px / this.dpr;
  if (cp < 40) return;
  if (K >= 8) {                                                      // v8 QUOTA: a coin slot in his head, a coin half in (pay per token)
    const x = -0.072, y = -0.3, r = 0.068;
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, TAU); ctx.closePath(); this.paint(T, '#c9d0dc');
    if (!LN) { ctx.strokeStyle = '#8e97a6'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.arc(x, y, r * 0.7, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); if (cp > 64) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x, y, r * 0.86, Math.PI * 1.2, Math.PI * 1.42); ctx.stroke(); } }
    rr(ctx, x - 0.085, y - 0.016, 0.17, 0.034, 0.014); ctx.fillStyle = LN ? T.fg : '#1a1420'; ctx.fill();
  }
  if (K >= 12) {                                                     // v12: a second pair of shades, pushed up on his forehead (compounding)
    ctx.save(); ctx.translate(-0.04, -0.2); ctx.rotate(-0.06);
    ctx.fillStyle = LN ? T.floor : '#0d0c12'; ctx.strokeStyle = LN ? T.fg : '#0d0c12'; ctx.lineWidth = 0.022;
    for (const sg of [-1, 1]) { rr(ctx, sg * 0.104 - 0.064, -0.042, 0.128, 0.084, 0.034); ctx.fill(); if (LN) ctx.stroke(); }
    ctx.lineWidth = 0.024; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.04, -0.018); ctx.lineTo(0.04, -0.018); ctx.stroke();
    if (!LN) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.013; ctx.beginPath(); for (const sg of [-1, 1]) { const x = sg * 0.104; ctx.moveTo(x - 0.04, -0.005); ctx.lineTo(x - 0.012, -0.03); } ctx.stroke(); }
    ctx.restore();
  }
};
/* v11 SKIP: a halo shaped like the world (a torus), resting on his antennae like a tossed ring. half: -1 its far side
   (drawn under his neighbours, and behind his antennae), 1 its near side, 0 all of it (when it flips: spin 0..1) */
Renderer.prototype.halo = function (T, px, i, half, spin) {
  const ctx = this.ctx, t = this.time, LN = T.kind === 'line', cp = px / this.dpr;
  const A0 = half > 0 ? 0 : Math.PI, A1 = half < 0 ? TAU : half > 0 ? Math.PI : 3 * Math.PI, f = spin ? Math.abs(Math.sin(0.2527 + spin * TAU)) / 0.25 : 1;
  const ell = (rx, ry, y, b0, b1) => { ctx.beginPath(); ctx.ellipse(0, y * f, rx, Math.max(0.001, ry * f), 0, b0, b1); };
  ctx.save(); ctx.translate(0, -0.48 + Math.sin(t * 2.2 + i) * 0.01); ctx.rotate(Math.sin(t * 1.3 + i) * 0.07); ctx.lineCap = 'butt';
  if (LN) {
    ctx.strokeStyle = T.fg; ctx.lineWidth = 0.026; ell(0.2, 0.05, 0, A0, A1); ctx.stroke(); ell(0.23, 0.07, 0, A0, A1); ctx.stroke();
    if (half >= 0) { ell(0.17, 0.03, 0.009, 0, Math.PI); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = cp < 40 ? 0.064 : 0.05; ell(0.2, 0.05, 0, A0, A1); ctx.stroke();   // a little thicker where it is small
  if (cp >= 40) {
    ctx.lineWidth = 0.014;
    if (half <= 0) { ctx.strokeStyle = '#c38d23'; ell(0.175, 0.034, 0.009, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }   // the inside of the far side, in shade
    if (half >= 0) { ctx.strokeStyle = '#fff6c8'; ell(0.216, 0.061, -0.006, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke(); }  // light on the near side
    if (cp > 56) {                                                   // sprinkles
      const C = ['#ff6fb1', '#5ed7c5', '#ffffff', '#c58bff']; ctx.lineCap = 'round';
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + t * 0.6, sy = Math.sin(a); if (half && (sy < 0) !== (half < 0)) continue; const x = Math.cos(a) * 0.2, y = sy * 0.05 * f; ctx.strokeStyle = C[k % 4]; ctx.beginPath(); ctx.moveTo(x - 0.011, y - 0.005 + (k & 1) * 0.01); ctx.lineTo(x + 0.011, y + 0.005 - (k & 1) * 0.01); ctx.stroke(); }
    }
  }
  ctx.restore();
};
/* v10 ERASE: the bite's edge, darker (the bite itself is part of his outline, see body) */
Renderer.prototype.bite = function (T, px) {
  if (px / this.dpr < 16) return;
  const ctx = this.ctx, B = KIT.bite;
  ctx.beginPath(); ctx.moveTo(B.p0[0], B.p0[1]); for (const q of B.teeth) ctx.arc(q[0], q[1], q[2], q[3], q[4], q[5]);
  ctx.strokeStyle = T.kind === 'line' ? T.fg : T.claudeD; ctx.lineWidth = 0.034; ctx.lineJoin = 'round'; ctx.stroke();
};
/* v9 UNSUPERVISED: shades (nobody is watching). The eyes are drawn on the lenses, so his facing and his sleep still show */
Renderer.prototype.shades = function (T, px, dir) {
  const ctx = this.ctx, LN = T.kind === 'line', ex = E.DX[dir] * 0.062 * 0.45, y = -0.022 + E.DY[dir] * 0.062 * 0.35;
  ctx.fillStyle = LN ? T.floor : '#0d0c12'; ctx.strokeStyle = LN ? T.fg : '#0d0c12'; ctx.lineWidth = 0.026;
  for (const sg of [-1, 1]) { rr(ctx, sg * 0.135 + ex - 0.105, y - 0.08, 0.21, 0.16, 0.05); ctx.fill(); if (LN) ctx.stroke(); }
  ctx.lineWidth = 0.028; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.035 + ex, y - 0.035); ctx.lineTo(0.035 + ex, y - 0.035); ctx.moveTo(-0.235 + ex, y - 0.04); ctx.lineTo(-0.352, y - 0.07); ctx.moveTo(0.235 + ex, y - 0.04); ctx.lineTo(0.352, y - 0.07); ctx.stroke();
  if (px / this.dpr >= 40 && !LN) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.014; ctx.beginPath(); for (const sg of [-1, 1]) { const x = sg * 0.135 + ex; ctx.moveTo(x - 0.075, y - 0.03); ctx.lineTo(x - 0.045, y - 0.062); } ctx.stroke(); }
};
/* a jet's flame, pointing down from (x, y) */
Renderer.prototype.flame = function (T, px, x, y, w, len) {
  const ctx = this.ctx;
  const tear = (a, b) => { ctx.beginPath(); ctx.moveTo(x - a, y); ctx.bezierCurveTo(x - a * 1.25, y + b * 0.45, x - a * 0.3, y + b * 0.82, x, y + b); ctx.bezierCurveTo(x + a * 0.3, y + b * 0.82, x + a * 1.25, y + b * 0.45, x + a, y); ctx.closePath(); };
  if (T.kind === 'line') { ctx.strokeStyle = T.fg; ctx.lineWidth = 0.022; ctx.fillStyle = T.floor; tear(w, len); ctx.fill(); ctx.stroke(); tear(w * 0.45, len * 0.55); ctx.stroke(); return; }
  ctx.fillStyle = '#ff6a2a'; tear(w, len); ctx.fill();
  ctx.fillStyle = '#ffc43d'; tear(w * 0.62, len * 0.68); ctx.fill();
  if (px / this.dpr >= 40) { ctx.fillStyle = '#fff4d0'; tear(w * 0.3, len * 0.36); ctx.fill(); }
};
/* the Claude in the porthole: smaller, simpler, with a porthole of his own; and he gets the upgrades too (shades, a halo) */
Renderer.prototype.mini = function (T, px, dir, depth, K) {
  const ctx = this.ctx, LN = T.kind === 'line';
  ctx.fillStyle = T.claude; rr(ctx, -0.36, -0.33, 0.72, 0.68, 0.27); ctx.fill();
  if (px < 4) return;
  const ex = E.DX[dir] * 0.07, ey = E.DY[dir] * 0.05;
  if (K >= 9) { ctx.fillStyle = LN ? T.fg : '#0d0c12'; for (const sg of [-1, 1]) { rr(ctx, sg * 0.15 + ex - 0.125, -0.13 + ey, 0.25, 0.19, 0.06); ctx.fill(); } ctx.fillRect(-0.05 + ex, -0.1 + ey, 0.1, 0.045); }
  else { ctx.fillStyle = T.eye; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 0.135 + ex, -0.03 + ey, 0.065, 0.09, 0, 0, TAU); ctx.fill(); } }
  if (K >= 11) { ctx.strokeStyle = LN ? T.fg : '#ffd86a'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.ellipse(0, -0.5, 0.22, 0.065, 0, 0, TAU); ctx.stroke(); }
  if (px < 9 || depth > 6) return;
  const py = 0.19, r = 0.15;
  ctx.beginPath(); ctx.arc(0, py, r, 0, TAU); ctx.fillStyle = LN ? T.floor : '#0d2630'; ctx.fill(); ctx.save(); ctx.translate(0, py + r * 0.22); ctx.scale(r * 1.3, r * 1.3); this.mini(T, px * r * 1.3, dir, depth + 1, K); ctx.restore();
  ctx.strokeStyle = LN ? T.fg : '#d9b25c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, py, r, 0, TAU); ctx.stroke();
};
Renderer.prototype.bot = function (T, px, i, pr) {
  const ctx = this.ctx, t = this.time, f = E.facing(this.L, this.s, i), auto = !!(pr & E.AUTO), line = T.kind === 'line';
  if (T.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; ctx.beginPath(); ctx.ellipse(0, 0.36, 0.3, 0.08, 0, 0, TAU); ctx.fill(); }
  ctx.translate(0, auto ? Math.sin(t * 9 + i) * 0.015 : 0);
  if (T.glow && auto && px > 14) { ctx.shadowColor = T.bot; ctx.shadowBlur = Math.min(30, px * 0.3 * T.glow); }
  ctx.fillStyle = line ? T.floor : T.bot; ctx.strokeStyle = T.bot; ctx.lineWidth = 0.05;
  rr(ctx, -0.34, -0.3, 0.68, 0.62, 0.12); ctx.fill(); if (line) ctx.stroke(); ctx.shadowBlur = 0;
  if (px > 8) {
    ctx.fillStyle = T.botD; rr(ctx, -0.26, -0.2, 0.52, 0.24, 0.08); ctx.fill();                               // visor
    const ex = E.DXA[f] * 0.1, ey = E.DYA[f] * 0.05; ctx.fillStyle = auto ? '#eafcff' : 'rgba(234,252,255,0.35)';
    ctx.fillRect(-0.15 + ex, -0.12 + ey, 0.1, 0.08); ctx.fillRect(0.05 + ex, -0.12 + ey, 0.1, 0.08);
    ctx.strokeStyle = T.bot; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, -0.3); ctx.lineTo(0, -0.42); ctx.stroke();
    ctx.fillStyle = auto && (t * 2 + i) % 1 < 0.5 ? '#ff5a4a' : T.botD; ctx.beginPath(); ctx.arc(0, -0.44, 0.05, 0, TAU); ctx.fill();
    // the way it is going
    ctx.save(); ctx.rotate(f * Math.PI / 2); ctx.fillStyle = auto ? T.bot : 'rgba(127,212,255,0.35)'; ctx.beginPath(); ctx.moveTo(0.46, 0); ctx.lineTo(0.36, -0.08); ctx.lineTo(0.36, 0.08); ctx.closePath(); ctx.fill(); ctx.restore();
    if (px > 26) { ctx.fillStyle = T.botD; ctx.fillRect(-0.22, 0.12, 0.44, 0.04); }
  }
};
Renderer.prototype.hole = function (T, px, pr) {
  const ctx = this.ctx, t = this.time, live = !!(pr & E.ERASE);
  ctx.save();
  const g = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 0.46); g.addColorStop(0, T.hole); g.addColorStop(0.7, T.hole); g.addColorStop(1, live ? T.holeHi : 'rgba(0,0,0,0)');
  ctx.globalAlpha = live ? 1 : 0.45; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 0.46, 0, TAU); ctx.fill();
  if (px > 10) { ctx.strokeStyle = T.holeHi; ctx.lineWidth = 0.025; for (let k = 0; k < 3; k++) { ctx.globalAlpha = (live ? 0.5 : 0.2) * (1 - k * 0.25); ctx.beginPath(); ctx.arc(0, 0, 0.12 + k * 0.1, t * (2 - k * 0.5) + k, t * (2 - k * 0.5) + k + Math.PI * 1.2); ctx.stroke(); } }
  if (px > 34 && live) { ctx.globalAlpha = 0.5; txt(ctx, '/dev/null', 0, 0.36, 0.1, MONO, T.holeHi, 600); }
  ctx.restore();
};
Renderer.prototype.sheen = function (T, kind) {   // SLIP: a cold glint running along its top edge, never past it (under reduced motion it holds still)
  const ctx = this.ctx, o = this.still ? 0.12 : ((this.time * 0.7) % 1.6) - 0.6, x0 = Math.max(-0.36, o - 0.2), x1 = Math.min(0.36, o); if (x1 - x0 < 0.02) return;
  ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = '#d8f4ff'; ctx.lineWidth = 0.04; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, -0.38); ctx.lineTo(x1, -0.38); ctx.stroke(); ctx.restore();
};
Renderer.prototype.badges = function (T, px, i, pr) {
  const ctx = this.ctx, L = this.L, q = L.q0[i] >= 0 ? E.quota(L, this.s, i) : -1;
  if (q >= 0) {
    if (q === 0) { ctx.save(); ctx.rotate(-0.25); ctx.fillStyle = 'rgba(255,90,74,0.92)'; rr(ctx, -0.3, -0.1, 0.6, 0.2, 0.04); ctx.fill(); txt(ctx, '429', 0, 0, 0.15, MONO, '#fff', 700); ctx.restore(); }
    else { ctx.fillStyle = '#16101c'; ctx.beginPath(); ctx.arc(0.32, -0.32, 0.15, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffcf5a'; ctx.lineWidth = 0.035; ctx.stroke(); txt(ctx, String(q), 0.32, -0.325, 0.17, UI, '#ffcf5a', 700); }
  }
  if ((pr & E.KEEP) && L.ents[i].kind !== 'disk' && px > 22) { ctx.fillStyle = '#5ed7c5'; ctx.fillRect(-0.44, -0.44, 0.14, 0.14); ctx.fillStyle = '#0b1c26'; ctx.fillRect(-0.41, -0.44, 0.08, 0.05); }
  if ((pr & E.AUTO) && L.ents[i].kind !== 'bot' && L.ents[i].kind !== 'claude' && px > 22) { const f = E.facing(L, this.s, i); ctx.save(); ctx.rotate(f * Math.PI / 2); ctx.fillStyle = '#7fd4ff'; ctx.beginPath(); ctx.moveTo(0.48, 0); ctx.lineTo(0.38, -0.08); ctx.lineTo(0.38, 0.08); ctx.closePath(); ctx.fill(); ctx.restore(); }
};
Renderer.prototype.crate = function (T, px, ok, you, ghost) {
  const ctx = this.ctx, s = 0.4, line = T.kind === 'line';
  if (T.shadow && !ghost) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; rr(ctx, -s + 0.05, -s + 0.1, 2 * s, 2 * s, 0.08); ctx.fill(); }
  if (line) { ctx.strokeStyle = ok ? T.ok : T.crate; ctx.lineWidth = 0.055; ctx.fillStyle = ok ? 'rgba(255,255,255,0.14)' : T.floor; rr(ctx, -s, -s, 2 * s, 2 * s, 0.06); ctx.fill(); ctx.stroke(); if (px > 9) { ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.globalAlpha *= 0.4; ctx.stroke(); } return; }
  if (ok && T.glow && px > 14) { ctx.shadowColor = T.ok; ctx.shadowBlur = Math.min(40, px * 0.4 * T.glow); }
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
  if (ok && T.glow && px > 14) { ctx.shadowColor = T.disk; ctx.shadowBlur = Math.min(40, px * 0.4); }
  ctx.fillStyle = T.disk; ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s - 0.13, -s); ctx.lineTo(s, -s + 0.13); ctx.lineTo(s, s); ctx.lineTo(-s, s); ctx.closePath();
  if (T.kind === 'line') { ctx.strokeStyle = T.disk; ctx.lineWidth = 0.055; ctx.fillStyle = T.floor; ctx.fill(); ctx.stroke(); } else ctx.fill(); ctx.shadowBlur = 0;
  if (px > 8) { ctx.fillStyle = T.diskD; ctx.fillRect(-0.17, -s, 0.3, 0.2); ctx.fillStyle = T.kind === 'line' ? T.floor : '#f4f1e8'; ctx.fillRect(0.02, -s + 0.04, 0.07, 0.12); ctx.fillRect(-0.22, 0.04, 0.44, 0.24); if (ok) { ctx.fillStyle = T.diskD; ctx.fillRect(-0.16, 0.1, 0.32, 0.03); ctx.fillRect(-0.16, 0.18, 0.2, 0.03); } }
};
Renderer.prototype.token = function (T, px, text, active, i) {
  const ctx = this.ctx, col = WORD[text] || '#ffffff', s = 0.44, light = T.name === 'other side';
  const pt = this.pop[i] ? (performance.now() - this.pop[i]) / 380 : 1; if (pt < 1) { const k = 1 + 0.28 * Math.sin(Math.PI * pt) * (1 - pt); ctx.scale(k, k); } else if (this.pop[i]) delete this.pop[i];
  if (active) { if (T.glow && px > 12) { ctx.shadowColor = col; ctx.shadowBlur = Math.min(40, px * 0.45 * T.glow); } ctx.fillStyle = col; rr(ctx, -s, -s, 2 * s, 2 * s, 0.1); ctx.fill(); ctx.shadowBlur = 0; if (light) { ctx.strokeStyle = '#16151a'; ctx.lineWidth = 0.04; ctx.stroke(); } }
  else { ctx.fillStyle = light ? '#16151a' : 'rgba(8,6,14,0.86)'; rr(ctx, -s, -s, 2 * s, 2 * s, 0.1); ctx.fill(); ctx.strokeStyle = col; ctx.globalAlpha *= 0.75; ctx.lineWidth = 0.045; ctx.stroke(); }
  if (px < 7) return;
  const ink = active ? '#16101c' : col;
  if (text.length <= 4) txt(ctx, text, 0, 0, text.length <= 2 ? 0.48 : text.length === 3 ? 0.38 : 0.3, UI, ink, 700);
  else { const a = text.slice(0, 3), b = text.slice(3); txt(ctx, a, 0, -0.17, 0.33, UI, ink, 700); txt(ctx, b, 0, 0.17, 0.33, UI, ink, 700); }
};
/* a crate with a room inside. p: pose; sr: screen rect of the room the crate stands in */
Renderer.prototype.roomCrate = function (T, px, e, you, ok, ghost, p, sr, depth) {
  const ctx = this.ctx, L = this.L, q = e.inner, Rq = L.rooms[q], s = 0.47, line = T.kind === 'line', t = this.time;
  const side = 1 - 2 * PAD, sc = side / Math.max(Rq.w, Rq.h), ox = -0.5 + PAD + (side - Rq.w * sc) / 2, oy = -0.5 + PAD + (side - Rq.h * sc) / 2;
  const st = this.status('room', q) || {};
  if (ghost) {
    ctx.save(); ctx.strokeStyle = line ? T.crate : T.crateHi; ctx.globalAlpha *= 0.55; ctx.lineWidth = 0.03; ctx.setLineDash([0.09, 0.07]); ctx.lineDashOffset = -t * 0.25; rr(ctx, -s, -s, 2 * s, 2 * s, 0.07); ctx.stroke(); ctx.restore();
  } else {
    if (T.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; rr(ctx, -s + 0.05, -s + 0.1, 2 * s, 2 * s, 0.07); ctx.fill(); }
    if ((ok || you) && T.glow && px > 14) { ctx.shadowColor = you ? WORD.YOU : T.ok; ctx.shadowBlur = this.nearFade(px) * Math.min(40, px * 0.3 * T.glow); }
    ctx.fillStyle = st.locked ? '#3a3d46' : line ? T.rock : T.crate; rr(ctx, -s, -s, 2 * s, 2 * s, 0.07); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = line ? (ok ? T.ok : T.crate) : ok ? T.ok : T.crateD; ctx.lineWidth = ok ? 0.05 : 0.035; ctx.stroke();
    if (!line && px > 16) { ctx.fillStyle = T.crateD; for (const cx of [-s + 0.045, s - 0.045]) for (const cy of [-s + 0.045, s - 0.045]) { ctx.beginPath(); ctx.arc(cx, cy, 0.018, 0, TAU); ctx.fill(); } }
    const near = this.nearFade(px); if (near < 1) { ctx.save(); ctx.globalAlpha *= (1 - near) * 0.72; ctx.fillStyle = T.bg; rr(ctx, -s, -s, 2 * s, 2 * s, 0.07); ctx.fill(); ctx.restore(); }   // a crate you are inside is a bezel, not a slab
  }
  // the room's outline goes under the room: only its outer half shows, so it never covers a thing on an edge cell
  // (a stage marker against the wall kept losing the left of its id tag) and the doorways stay open through it
  if (!ghost) { ctx.strokeStyle = line ? T.rockHi : T.crateD; ctx.lineWidth = 0.02; ctx.strokeRect(ox, oy, Rq.w * sc, Rq.h * sc); }
  let drawn = false;
  if (!st.locked) drawn = this.drawInside(e.i, p, sr, depth);
  if (!drawn) { ctx.fillStyle = st.locked ? '#24262d' : T.floor; ctx.fillRect(ox, oy, Rq.w * sc, Rq.h * sc); }
  if (st.letter) {                                                   // a version crate in the lobby: its letter of the title
    const big = px < 260; ctx.save(); ctx.globalAlpha *= big ? 0.92 : 0.35;
    if (st.locked) { txt(ctx, '?', 0, 0.02, 0.62, UI, '#6b6f7a', 700); if (px > 40) txt(ctx, 'not installed', 0, 0.36, 0.085, MONO, '#9aa0ad', 600); }
    else if (big) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, -0.24, -0.27, 0.48, 0.5, 0.08); ctx.fill(); txt(ctx, st.letter, 0, 0, 0.5, UI, st.color || '#fff', 700); }
    ctx.restore();
  }
  const label = st.label || Rq.label;
  if (label && px > 44 && this.nearFade(px) > 0.5) { const wd = 0.075 * label.length + 0.1; ctx.fillStyle = line ? T.crate : T.crateD; rr(ctx, -s, -s - 0.04, wd, 0.15, 0.04); ctx.fill(); txt(ctx, label, -s + wd / 2, -s + 0.035, 0.1, MONO, line ? T.bg : T.crateHi, 600); }
  if (st.solved && px > 20 && this.nearFade(px) > 0.5) this.check(0.33, -0.33, px);
  if (you && px > 20 && px < 300) this.eyes(0, -s + 0.02, 0.1, 0.05, line ? T.crate : T.eye, false);
};
/* a stage marker: a cartridge with the stage inside it */
Renderer.prototype.marker = function (T, px, p, sr, depth) {
  const ctx = this.ctx, L = this.L, e = L.ents[p.i], st = this.status('stage', e.stage) || {}, s = 0.46, line = T.kind === 'line';
  if (T.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + T.shadow + ')'; rr(ctx, -s + 0.05, -s + 0.1, 2 * s, 2 * s, 0.09); ctx.fill(); }
  const near = this.nearFade(px);
  if (st.next && T.glow && px > 14 && near > 0) { ctx.shadowColor = T.goal; ctx.shadowBlur = near * Math.min(40, px * 0.35 * (0.6 + 0.4 * Math.sin(this.time * 3))); }
  ctx.fillStyle = st.locked ? '#2c2f37' : line ? T.rock : T.wallLo || T.rock; rr(ctx, -s, -s, 2 * s, 2 * s, 0.09); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = st.solved ? '#7cf0a2' : st.next ? T.goal : T.wallHi || T.fg; ctx.lineWidth = st.next ? 0.06 : 0.035; ctx.stroke();
  const q = this.portal[p.i];
  let drawn = false;
  if (q != null && !st.locked) drawn = this.drawInside(p.i, p, sr, depth);
  if (!drawn && q != null) { const Rq = L.rooms[q], side = 1 - 2 * PAD, sc = side / Math.max(Rq.w, Rq.h); ctx.fillStyle = st.locked ? '#1c1e24' : (this.themeOfRoom(q).floor); ctx.fillRect(-0.5 + PAD + (side - Rq.w * sc) / 2, -0.5 + PAD + (side - Rq.h * sc) / 2, Rq.w * sc, Rq.h * sc); }
  this.markerOverlay(T, px, p, depth, st);
};
Renderer.prototype.markerOverlay = function (T, px, p, depth, st) {     // drawn centred on the marker
  const ctx = this.ctx, e = this.L.ents[p.i], near = this.nearFade(px); st = st || this.status('stage', e.stage) || {};
  if (near <= 0) return;
  ctx.save(); ctx.globalAlpha *= near;
  if (st.locked) { ctx.fillStyle = 'rgba(10,10,14,0.55)'; rr(ctx, -0.42, -0.42, 0.84, 0.84, 0.08); ctx.fill(); if (px > 18) { ctx.strokeStyle = '#8a8f9c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, -0.06, 0.1, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#8a8f9c'; rr(ctx, -0.14, -0.06, 0.28, 0.2, 0.03); ctx.fill(); } }
  if (px > 26) { const id = e.stage, wd = 0.075 * id.length + 0.12; ctx.fillStyle = st.solved ? '#1f6b3c' : 'rgba(0,0,0,0.7)'; rr(ctx, -0.46, 0.27, wd, 0.17, 0.04); ctx.fill(); txt(ctx, id, -0.46 + wd / 2, 0.355, 0.12, MONO, '#ffffff', 600); }
  if (st.solved && px > 16) this.check(0.32, -0.32, px);
  if (st.menu && px > 20) { ctx.globalAlpha *= st.locked ? 0.45 : 1; txt(ctx, st.menu, 0.72, 0, 0.42, UI, st.locked ? '#7c7f8a' : '#e9e6dd', 700, 'left'); }
  ctx.restore();
};
/* labels and badges on a thing fade out as the camera goes into it: 1 while the thing is small on screen, 0 once it fills most of it */
Renderer.prototype.nearFade = function (px) { const m = Math.min(this.W, this.H) || 1; return Math.max(0, Math.min(1, (0.55 * m - px) / (0.25 * m))); };
Renderer.prototype.check = function (x, y, px) { const ctx = this.ctx; ctx.save(); ctx.fillStyle = '#2fbf6a'; ctx.beginPath(); ctx.arc(x, y, 0.12, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.035; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 0.05, y); ctx.lineTo(x - 0.01, y + 0.04); ctx.lineTo(x + 0.06, y - 0.04); ctx.stroke(); ctx.restore(); };

/* ---------- particles (screen space) ---------- */
Renderer.prototype.drawParts = function (dt) {
  const ctx = this.ctx, ps = this.parts; if (!ps.length) return; ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.t += dt; const q = p.t / p.life; if (q >= 1) { ps.splice(i, 1); continue; }
    if (p.ring) { ctx.globalAlpha = (1 - q) * 0.8; ctx.strokeStyle = p.col; ctx.lineWidth = 3 * this.dpr * (1 - q); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + q * 3), 0, TAU); ctx.stroke(); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.sq) { p.vx *= 0.94; p.vy *= 0.94; }
    ctx.globalAlpha = 1 - q * q; ctx.fillStyle = p.col;
    if (p.glyph) { ctx.font = '600 ' + Math.max(8, p.r * 5).toFixed(0) + 'px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.glyph, p.x, p.y); }
    else if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 6 + i); ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); } else ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  }
  ctx.globalAlpha = 1;
};

root.CQRenderer = Renderer;
})(typeof self !== 'undefined' ? self : this);
