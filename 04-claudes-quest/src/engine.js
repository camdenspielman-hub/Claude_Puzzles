/* Claude's Quest — rules engine.
   One pure transition function shared by the game and by the solver, so what is verified is what is played.

   World:  a list of rooms (rectangles). Outside a room is solid except at its doors.
   Things: claude, crate, disk, wall, room-crate (a crate with a room inside), text tokens.
   Rules:  NOUN IS PROPERTY, either fixed by the stage or spelled by tokens (left-to-right or top-to-bottom).
           YOU  moves with every input        PUSH can be shoved one cell (never two things at once)
           STOP is immovable                  KEEP survives a restart
           A thing with none of YOU/PUSH/STOP is a ghost: it can be walked through.
   Move:   every YOU steps together. Stepping into a PUSH thing shoves it if the cell behind is free.
           If it cannot be shoved and it is a room-crate with a door on that face, you go inside instead.
           A shoved thing that meets a room-crate door-first goes inside it. Leaving a room through a
           door puts you beside that room's crate, wherever the crate now is.
   Reset:  everything without KEEP returns to where it started.
   Win:    every target holds the kind of thing it asks for (crate targets, disk targets, ...).                               */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CQEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

const DX = { u: 0, d: 0, l: -1, r: 1 }, DY = { u: -1, d: 1, l: 0, r: 0 };
const OPP = { u: 'd', d: 'u', l: 'r', r: 'l' };
const YOU = 1, PUSH = 2, STOP = 4, KEEP = 8, SOLID = YOU | PUSH | STOP;
const PROP = { YOU, PUSH, STOP, KEEP };
const NOUNS = ['CLAUDE', 'CRATE', 'WALL', 'DISK', 'QUEST', 'TEXT'];
const NOUN = {}; NOUNS.forEach((n, i) => { NOUN[n] = i; });
const TOKEN_CHARS = { C: 'CLAUDE', B: 'CRATE', W: 'WALL', D: 'DISK', Q: 'QUEST', I: 'IS', Y: 'YOU', P: 'PUSH', S: 'STOP', K: 'KEEP', "'": "'S" };
const MOVED = 1, BLOCKED = 0, DEFER = 2;

function tokenType(t) { return t === 'IS' ? 'is' : (t in PROP) ? 'prop' : (t in NOUN) ? 'noun' : 'glue'; }

function compile(src) {
  const L = { src, id: src.id, rooms: [], ents: [], goals: [], fixed: new Uint8Array(NOUNS.length) };
  const dynWalls = !!src.dynWalls || src.rooms.some(r => r.map.some(row => row.includes('W')));
  let off = 0;
  src.rooms.forEach((rs, ri) => {
    const h = rs.map.length, w = Math.max.apply(null, rs.map.map(s => s.length));
    const R = { i: ri, w, h, off, doors: Object.assign({ u: -1, d: -1, l: -1, r: -1 }, rs.doors || {}), parent: -1, depth: 0, style: rs.style || null, label: rs.label || null };
    L.rooms.push(R); off += w * h;
  });
  L.ncell = off;
  L.stat = new Uint8Array(off); L.cr = new Uint8Array(off); L.cx = new Int8Array(off); L.cy = new Int8Array(off);
  L.wallc = new Uint8Array(off); // 1 = '#', 2 = bedrock '=' (for drawing)
  const init = [];
  const add = (cell, e) => { e.i = L.ents.length; L.ents.push(e); init.push(cell); return e; };
  const wantOf = w => (w == null || w === 'BOX') ? -1 : NOUN[w];
  src.rooms.forEach((rs, ri) => {
    const R = L.rooms[ri];
    for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) {
      const c = R.off + y * R.w + x, ch = rs.map[y][x] || ' ';
      L.cr[c] = ri; L.cx[c] = x; L.cy[c] = y;
      const goal = w => L.goals.push({ cell: c, want: w === undefined ? NOUN.CRATE : w });
      if (ch === ' ' || ch === undefined) continue;
      if (ch === '=') { L.stat[c] = 1; L.wallc[c] = 2; }
      else if (ch === '#') { if (dynWalls) add(c, { kind: 'wall', noun: NOUN.WALL }); else { L.stat[c] = 1; L.wallc[c] = 1; } }
      else if (ch === '.') goal();
      else if (ch === 'o') goal(NOUN.DISK);
      else if (ch === '@' || ch === '+') { add(c, { kind: 'claude', noun: NOUN.CLAUDE }); if (ch === '+') goal(); }
      else if (ch === '$' || ch === '*') { add(c, { kind: 'crate', noun: NOUN.CRATE, box: true }); if (ch === '*') goal(); }
      else if (ch === '&' || ch === '%') { add(c, { kind: 'disk', noun: NOUN.DISK, box: true }); if (ch === '%') goal(NOUN.DISK); }
      else if (ch >= '0' && ch <= '9') {
        const inner = +ch, nn = (src.roomNoun && src.roomNoun[ch]) || 'CRATE';
        const e = add(c, { kind: 'room', noun: NOUN[nn], box: true, inner });
        L.rooms[inner].parent = e.i;
      }
      else if (TOKEN_CHARS[ch]) { const t = TOKEN_CHARS[ch], tt = tokenType(t); add(c, { kind: 'tok', noun: NOUN.TEXT, text: t, tt, tv: tt === 'noun' ? NOUN[t] : tt === 'prop' ? PROP[t] : 0 }); }
      else throw new Error('bad map char "' + ch + '" in ' + src.id);
    }
    (rs.goals || []).forEach(g => L.goals.push({ cell: R.off + g[1] * R.w + g[0], want: wantOf(g[2]) }));
  });
  L.ents.forEach(e => { if (e.inner === undefined) e.inner = -1; if (!e.box) e.box = false; });
  L.n = L.ents.length;
  L.init = Int16Array.from(init);
  (src.rules || []).forEach(r => { L.fixed[NOUN[r[0]]] |= PROP[r[1]]; });
  L.fixed[NOUN.TEXT] |= PUSH;
  L.hasTok = L.ents.some(e => e.kind === 'tok');
  L.toks = L.ents.filter(e => e.kind === 'tok' && e.tt === 'noun').map(e => e.i);
  L.canReset = !!src.reset;
  L.actions = L.canReset ? ['u', 'd', 'l', 'r', 'x'] : ['u', 'd', 'l', 'r'];
  // containment depth (root = room 0); cycles are capped
  L.rooms.forEach(R => { let d = 0, r = R; const seen = new Set(); while (r.parent >= 0 && !seen.has(r.i) && d < 9) { seen.add(r.i); r = L.rooms[L.cr[L.init[r.parent]]]; d++; } R.depth = d; });
  // interchangeable things share a class, so the solver's state key ignores which twin is which
  const cls = new Map();
  L.ents.forEach(e => { const k = e.inner >= 0 ? 'room' + e.i : e.kind + '|' + (e.text || ''); if (!cls.has(k)) cls.set(k, []); cls.get(k).push(e.i); });
  L.classes = Array.from(cls.values());
  // scratch buffers
  L._head = new Int16Array(L.ncell); L._next = new Int16Array(L.n); L._status = new Uint8Array(L.n);
  return L;
}

function link(L, s) { const head = L._head, next = L._next; head.fill(-1); for (let i = 0; i < L.n; i++) { next[i] = head[s[i]]; head[s[i]] = i; } }

/* Active property mask per noun. Assumes link(L,s) has been called when the stage has tokens. */
function propsOf(L, s, linked) {
  const p = Uint8Array.from(L.fixed);
  if (!L.hasTok) return p;
  if (!linked) link(L, s);
  const head = L._head, next = L._next, ents = L.ents;
  const tokAt = (cell, tt) => { for (let j = head[cell]; j >= 0; j = next[j]) if (ents[j].kind === 'tok' && ents[j].tt === tt) return ents[j]; return null; };
  for (let k = 0; k < L.toks.length; k++) {
    const i = L.toks[k], c = s[i], R = L.rooms[L.cr[c]], x = L.cx[c], y = L.cy[c];
    if (x + 2 < R.w && tokAt(c + 1, 'is')) { const t = tokAt(c + 2, 'prop'); if (t) p[ents[i].tv] |= t.tv; }
    if (y + 2 < R.h && tokAt(c + R.w, 'is')) { const t = tokAt(c + 2 * R.w, 'prop'); if (t) p[ents[i].tv] |= t.tv; }
  }
  return p;
}

/* The list of sentences currently spelled, for display: [{noun, prop, cells:[a,b,c]}] */
function sentences(L, s) {
  const out = []; if (!L.hasTok) return out; link(L, s);
  const head = L._head, next = L._next, ents = L.ents;
  const tokAt = (cell, tt) => { for (let j = head[cell]; j >= 0; j = next[j]) if (ents[j].kind === 'tok' && ents[j].tt === tt) return ents[j]; return null; };
  for (const i of L.toks) {
    const c = s[i], R = L.rooms[L.cr[c]], x = L.cx[c], y = L.cy[c];
    if (x + 2 < R.w) { const a = tokAt(c + 1, 'is'), b = a && tokAt(c + 2, 'prop'); if (b) out.push({ noun: ents[i].text, prop: b.text, ids: [i, a.i, b.i] }); }
    if (y + 2 < R.h) { const a = tokAt(c + R.w, 'is'), b = a && tokAt(c + 2 * R.w, 'prop'); if (b) out.push({ noun: ents[i].text, prop: b.text, ids: [i, a.i, b.i] }); }
  }
  return out;
}

/* One input. Returns the next state (a new Int16Array) or null if nothing changes.
   If ev is given it receives {moves:[{i,from,to,pushed}], reset:bool}. */
function step(L, s, a, ev) {
  if (a === 'x') return reset(L, s, ev);
  link(L, s);
  const props = propsOf(L, s, true), ents = L.ents, head = L._head, next = L._next, status = L._status, rooms = L.rooms;
  const dx = DX[a], dy = DY[a], horiz = dx !== 0;
  const ns = Int16Array.from(s);
  let movers = [];
  for (let i = 0; i < L.n; i++) { status[i] = 0; if (props[ents[i].noun] & YOU) movers.push(i); }
  if (!movers.length) return null;
  if (movers.length > 1) movers.sort((p, q) => rooms[L.cr[s[p]]].depth - rooms[L.cr[s[q]]].depth || p - q);
  let changed = false;

  const place = (i, cell, pushed) => {
    const from = ns[i];
    if (head[from] === i) head[from] = next[i]; else { let j = head[from]; while (next[j] !== i) j = next[j]; next[j] = next[i]; }
    next[i] = head[cell]; head[cell] = i; ns[i] = cell; changed = true;
    if (ev) ev.moves.push({ i, from, to: cell, pushed: !!pushed });
  };
  // the cell reached by leaving `cell` in the input direction, following doors outward; -1 if solid
  const target = cell => {
    let R = rooms[L.cr[cell]], x = L.cx[cell] + dx, y = L.cy[cell] + dy, guard = 0;
    while (x < 0 || y < 0 || x >= R.w || y >= R.h) {
      if (R.parent < 0 || R.doors[a] < 0 || R.doors[a] !== (horiz ? y - dy : x - dx) || ++guard > 10) return -1;
      const pc = ns[R.parent]; R = rooms[L.cr[pc]]; x = L.cx[pc] + dx; y = L.cy[pc] + dy;
    }
    return R.off + y * R.w + x;
  };
  const enter = (i, cell, canPush, pushed, depth) => {
    if (depth > 10 || L.stat[cell]) return BLOCKED;
    let o = -1, count = 0;
    for (let j = head[cell]; j >= 0; j = next[j]) if (j !== i && (props[ents[j].noun] & SOLID)) { o = j; count++; }
    if (count === 0) { place(i, cell, pushed); return MOVED; }
    if (count > 1) return BLOCKED;
    const po = props[ents[o].noun];
    if ((po & YOU) && !status[o]) return DEFER;
    if (canPush && (po & PUSH)) {
      const t2 = target(cell);
      if (t2 >= 0) { const r = enter(o, t2, false, true, depth + 1); if (r === DEFER) return DEFER; if (r === MOVED) { place(i, cell, pushed); return MOVED; } }
    }
    const inner = ents[o].inner;
    if (inner >= 0) {
      const R = rooms[inner], dc = R.doors[OPP[a]];
      if (dc >= 0) {
        const c2 = a === 'r' ? R.off + dc * R.w : a === 'l' ? R.off + dc * R.w + R.w - 1 : a === 'd' ? R.off + dc : R.off + (R.h - 1) * R.w + dc;
        return enter(i, c2, canPush, pushed, depth + 1);
      }
    }
    return BLOCKED;
  };

  let progress = true, pending = movers.length;
  while (progress && pending) {
    progress = false;
    for (let k = 0; k < movers.length; k++) {
      const i = movers[k]; if (status[i]) continue;
      const t = target(ns[i]);
      const r = t < 0 ? BLOCKED : enter(i, t, true, false, 0);
      if (r !== DEFER) { status[i] = 1; pending--; progress = true; }
    }
  }
  return changed ? ns : null;
}

function reset(L, s, ev) {
  const props = propsOf(L, s, false), ns = new Int16Array(L.n);
  let changed = false;
  for (let i = 0; i < L.n; i++) { ns[i] = (props[L.ents[i].noun] & KEEP) ? s[i] : L.init[i]; if (ns[i] !== s[i]) changed = true; }
  if (!changed) return null;
  // a restart is refused if it would put two solid things in one cell
  link(L, ns); const p2 = propsOf(L, ns, true), head = L._head, next = L._next;
  for (let i = 0; i < L.n; i++) if (p2[L.ents[i].noun] & SOLID) for (let j = next[i]; j >= 0; j = next[j]) if (p2[L.ents[j].noun] & SOLID) { if (ev) ev.refused = true; return null; }
  if (ev) { ev.reset = true; for (let i = 0; i < L.n; i++) if (ns[i] !== s[i]) ev.moves.push({ i, from: s[i], to: ns[i], pushed: false }); }
  return ns;
}

function won(L, s) {
  if (!L.goals.length) return false;
  const ents = L.ents;
  outer: for (let g = 0; g < L.goals.length; g++) {
    const G = L.goals[g];
    for (let i = 0; i < L.n; i++) if (s[i] === G.cell && (G.want < 0 ? ents[i].box : ents[i].noun === G.want)) continue outer;
    return false;
  }
  return true;
}

function key(L, s) {
  let out = '';
  for (let c = 0; c < L.classes.length; c++) {
    const cls = L.classes[c];
    if (cls.length === 1) out += String.fromCharCode(s[cls[0]] + 1);
    else { const t = []; for (let k = 0; k < cls.length; k++) t.push(s[cls[k]]); t.sort((a, b) => a - b); for (let k = 0; k < t.length; k++) out += String.fromCharCode(t[k] + 1); }
  }
  return out;
}

/* Replay a move string from the start. Returns {s, ok, won, at} */
function run(L, moves, from) {
  let s = from || L.init;
  for (let k = 0; k < moves.length; k++) { const n = step(L, s, moves[k]); if (!n) return { s, ok: false, at: k, won: won(L, s) }; s = n; }
  return { s, ok: true, won: won(L, s) };
}

function cell(L, room, x, y) { const R = L.rooms[room]; return R.off + y * R.w + x; }

return { compile, step, reset, won, key, run, propsOf, sentences, link, cell, YOU, PUSH, STOP, KEEP, SOLID, PROP, NOUN, NOUNS, TOKEN_CHARS, DX, DY, OPP };
});
