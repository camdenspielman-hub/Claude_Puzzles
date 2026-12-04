/* Claude's Quest — rules engine (v2).
   One pure transition function shared by the game, the solver and the proofs, so what is verified is what is played.

   World   A tree of rooms (rectangles). Outside a room is solid except at its doors; a room with `wrap` has no
           outside on that axis: its opposite edges are the same edge.
   Things  claude, crate, disk, wall, bot, void, room-crate (a crate with a room inside), level marker, text tokens.
   Rules   NOUN IS PROPERTY, fixed by the place or spelled with tokens (read left-to-right or top-to-bottom,
           and across a wrapped edge). A sentence governs the place it is written in and every place inside that one.
             YOU   moves with every input            PUSH  can be shoved one cell (never two things at once)
             STOP  is immovable                      KEEP  is untouched by a restart
             SLIP  once moving, keeps moving          AUTO  steps forward by itself every turn, turning round when blocked
             ERASE destroys itself and whatever shares its cell
             ANTI  (a YOU thing) moves the opposite way
           A thing with none of YOU/PUSH/STOP is a ghost: it can be walked through and it weighs nothing.
   Turn    1. every YOU steps together   2. every AUTO steps   3. ERASE is applied.
           All rules, and whether each gate is open, are read once, at the start of the turn.
           Stepping into a PUSH thing shoves it if the cell behind is free and its quota (if it has one) is not spent.
           If it cannot be shoved and it is a room-crate with a door on that face, the mover goes inside instead.
           A shoved thing that meets a room-crate door-first goes inside it. Leaving a room through a door puts
           you beside that room's crate, wherever the crate now is.
   Plates  A plate is down while something solid stands on it. A gate is open while every plate of its colour is
           down; a closed gate cannot be entered (whatever is already in it may leave).
   Reset   Everything native to the place, and inside it or erased, returns to how it began - unless it is KEEP.
   Win     every target of the place holds the kind of thing it asks for.                                              */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CQEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

// directions are codes 0..3 = r d l u ; inputs are the letters
const DIRS = ['r', 'd', 'l', 'u'], ACT = { r: 0, d: 1, l: 2, u: 3 };
const DXA = [1, 0, -1, 0], DYA = [0, 1, 0, -1];
const DX = { u: 0, d: 0, l: -1, r: 1 }, DY = { u: -1, d: 1, l: 0, r: 0 };
const OPP = { u: 'd', d: 'u', l: 'r', r: 'l' };
const YOU = 1, PUSH = 2, STOP = 4, KEEP = 8, SLIP = 16, AUTO = 32, ERASE = 64, ANTI = 128;
const SOLID = YOU | PUSH | STOP;
const PROP = { YOU, PUSH, STOP, KEEP, SLIP, AUTO, ERASE, ANTI };
const NOUNS = ['CLAUDE', 'CRATE', 'WALL', 'DISK', 'QUEST', 'TEXT', 'BOT', 'VOID', 'LEVEL'];
const NN = NOUNS.length;
const NOUN = {}; NOUNS.forEach((n, i) => { NOUN[n] = i; });
const TOKEN_CHARS = { C: 'CLAUDE', B: 'CRATE', W: 'WALL', D: 'DISK', Q: 'QUEST', T: 'TEXT', O: 'BOT', V: 'VOID', L: 'LEVEL',
  I: 'IS', "'": "'S", Y: 'YOU', P: 'PUSH', S: 'STOP', K: 'KEEP', Z: 'SLIP', A: 'AUTO', E: 'ERASE', N: 'ANTI' };
const PLATES = { a: 1, b: 2, c: 3 }, GATES = { x: 1, y: 2, z: 3 }, BOTS = { '>': 0, 'v': 1, '<': 2, '^': 3 };
const MOVED = 1, BLOCKED = 0, DEFER = 2;
const T_NOUN = 1, T_IS = 2, T_PROP = 3, T_GLUE = 4;

function tokenType(t) { return t === 'IS' ? 'is' : (t in PROP) ? 'prop' : (t in NOUN) ? 'noun' : 'glue'; }

/* ------------------------------------------------------------------ compile */
function compile(src) {
  const L = { src, id: src.id, rooms: [], ents: [], goals: [], places: [], groups: [] };
  const world = !!src.world;
  const PS = src.places || [{ name: src.id, rules: src.rules, reset: src.reset, dynWalls: src.dynWalls }];
  PS.forEach((p, i) => L.places.push({ i, name: p.name || '', parent: p.parent == null ? -1 : p.parent, canReset: !!p.reset, goals: [], spawn: -1, rank: -1, desc: [], dyn: !!p.dynWalls, src: p }));
  const np = L.places.length;
  let off = 0;
  src.rooms.forEach((rs, ri) => {
    const h = rs.map.length, w = Math.max.apply(null, rs.map.map(s => s.length)), wrap = rs.wrap || '';
    const doors = Object.assign({ u: -1, d: -1, l: -1, r: -1 }, rs.doors || {});
    const R = { i: ri, w, h, off, doors, dr: [doors.r, doors.d, doors.l, doors.u], parent: -1, depth: 0, style: rs.style || null, label: rs.label || null,
      place: rs.place | 0, wrapX: wrap.indexOf('x') >= 0, wrapY: wrap.indexOf('y') >= 0, pass: !!rs.pass, noun: rs.noun || null, stage: rs.stage || null };
    L.rooms.push(R); off += w * h;
    if (rs.map.some(row => row.indexOf('W') >= 0)) L.places[R.place].dyn = true;
  });
  L.ncell = off;
  L.stat = new Uint8Array(off); L.wallc = new Uint8Array(off);      // wallc: 1 = '#', 2 = bedrock '=' (for drawing)
  L.cr = new Uint16Array(off); L.cx = new Int16Array(off); L.cy = new Int16Array(off);
  L.plate = new Uint16Array(off); L.gate = new Uint16Array(off);    // group index + 1
  L.rplace = new Uint16Array(L.rooms.length);
  L.rooms.forEach(R => { L.rplace[R.i] = R.place; });
  L.avatar = -1;
  const init = [], groupId = new Map();
  const group = (place, col) => { const k = place * 4 + col; if (!groupId.has(k)) { groupId.set(k, L.groups.length); L.groups.push({ place, col, plates: [], gates: [] }); } return groupId.get(k); };
  const add = (cell, e) => { e.i = L.ents.length; e.rank = 2 * e.i; e.home = L.rplace[L.cr[cell]]; L.ents.push(e); init.push(cell); return e; };
  const wantOf = w => (w == null || w === 'BOX') ? -1 : NOUN[w];
  const word = (c, t) => { const tt = tokenType(t); return add(c, { kind: 'tok', noun: NOUN.TEXT, text: t, tt, tv: tt === 'noun' ? NOUN[t] : tt === 'prop' ? PROP[t] : 0 }); };
  const roomCrate = (c, inner, nn) => { const e = add(c, { kind: 'room', noun: NOUN[nn || L.rooms[inner].noun || 'CRATE'], box: true, inner }); L.rooms[inner].parent = e.i; return e; };
  const put = (c, ch, rs, ri) => {
    const R = L.rooms[ri], Pl = L.places[R.place];
    const goal = w => { const g = { cell: c, want: w === undefined ? NOUN.CRATE : w, place: R.place }; L.goals.push(g); Pl.goals.push(g); };
    if (ch === ' ' || ch === undefined) return;
    if (typeof ch === 'object') {                                     // placed by `more`: {room, noun} | {lvl} | {word}
      if (ch.room != null) roomCrate(c, ch.room, ch.noun);
      else if (ch.lvl != null) add(c, { kind: 'lvl', noun: NOUN.LEVEL, box: true, stage: ch.lvl });
      else if (ch.word != null) word(c, ch.word);
      else if (ch.goal != null) goal(wantOf(ch.goal));
      return;
    }
    if (ch === '=') { L.stat[c] = 1; L.wallc[c] = 2; }
    else if (ch === '#') { if (Pl.dyn) add(c, { kind: 'wall', noun: NOUN.WALL }); else { L.stat[c] = 1; L.wallc[c] = 1; } }
    else if (ch === '.') goal();
    else if (ch === 'o') goal(NOUN.DISK);
    else if (ch === '@' || ch === '+') {
      if (ch === '+') goal();
      if (Pl.spawn < 0) {                                             // the first @ of a place is where the player's Claude appears
        Pl.spawn = c;
        if (L.avatar < 0 && (!world || R.place === (src.start | 0))) { const e = add(c, { kind: 'claude', noun: NOUN.CLAUDE }); L.avatar = e.i; Pl.rank = e.rank; }
        else Pl.rank = 2 * L.ents.length - 1;
      } else add(c, { kind: 'claude', noun: NOUN.CLAUDE });
    }
    else if (ch === '$' || ch === '*') { add(c, { kind: 'crate', noun: NOUN.CRATE, box: true }); if (ch === '*') goal(); }
    else if (ch === '&' || ch === '%') { add(c, { kind: 'disk', noun: NOUN.DISK, box: true }); if (ch === '%') goal(NOUN.DISK); }
    else if (ch >= '0' && ch <= '9') roomCrate(c, +ch + (rs.base | 0), src.roomNoun && src.roomNoun[ch]);
    else if (PLATES[ch]) { const g = group(R.place, PLATES[ch]); L.plate[c] = g + 1; L.groups[g].plates.push(c); }
    else if (GATES[ch]) { const g = group(R.place, GATES[ch]); L.gate[c] = g + 1; L.groups[g].gates.push(c); }
    else if (ch in BOTS) add(c, { kind: 'bot', noun: NOUN.BOT, f0: BOTS[ch] });
    else if (ch === '~') add(c, { kind: 'void', noun: NOUN.VOID });
    else if (TOKEN_CHARS[ch]) word(c, TOKEN_CHARS[ch]);
    else throw new Error('bad map char "' + ch + '" in ' + src.id);
  };
  src.rooms.forEach((rs, ri) => {
    const R = L.rooms[ri];
    for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) { const c = R.off + y * R.w + x; L.cr[c] = ri; L.cx[c] = x; L.cy[c] = y; }
  });
  src.rooms.forEach((rs, ri) => {
    const R = L.rooms[ri], Pl = L.places[R.place];
    for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) put(R.off + y * R.w + x, rs.map[y][x] || ' ', rs, ri);
    (rs.more || []).forEach(m => { const c = R.off + m[1] * R.w + m[0]; if (typeof m[2] === 'string') for (const ch of m[2]) put(c, ch, rs, ri); else put(c, m[2], rs, ri); });
    (rs.goals || []).forEach(g => { const G = { cell: R.off + g[1] * R.w + g[0], want: wantOf(g[2]), place: R.place }; L.goals.push(G); Pl.goals.push(G); });
    if (rs.spawn) { Pl.spawn = R.off + rs.spawn[1] * R.w + rs.spawn[0]; if (Pl.rank < 0) Pl.rank = 2 * L.ents.length - 1; }
  });
  const n = L.n = L.ents.length;
  L.ents.forEach(e => { if (e.inner === undefined) e.inner = -1; if (!e.box) e.box = false; if (e.f0 === undefined) e.f0 = 0; e.q0 = -1; });
  // quotas and facings given by position
  src.rooms.forEach((rs, ri) => {
    const R = L.rooms[ri], at = (x, y) => { const c = R.off + y * R.w + x; for (let i = 0; i < n; i++) if (init[i] === c) return L.ents[i]; throw new Error('nothing at ' + x + ',' + y + ' in ' + src.id); };
    (rs.quota || []).forEach(q => { at(q[0], q[1]).q0 = q[2]; });
    (rs.face || []).forEach(f => { at(f[0], f[1]).f0 = ACT[f[2]]; });
  });
  // fixed rules, per place
  L.fixedAll = new Uint16Array(np * NN);
  L.places.forEach(Pl => { (Pl.src.rules || []).forEach(r => { L.fixedAll[Pl.i * NN + NOUN[r[0]]] |= PROP[r[1]]; }); L.fixedAll[Pl.i * NN + NOUN.TEXT] |= PUSH; });
  L.places.forEach(Pl => { for (let q = 0; q < np; q++) { let r = q, g = 0; while (r >= 0 && g++ < 50) { if (r === Pl.i) { Pl.desc.push(q); break; } r = L.places[r].parent; } } });
  L.fixed = L.fixedAll.subarray(0, NN);
  // what the stage can ever contain decides what has to be remembered
  const texts = new Set(L.ents.filter(e => e.kind === 'tok').map(e => e.text));
  const anyFixed = bit => { for (let k = 0; k < L.fixedAll.length; k++) if (L.fixedAll[k] & bit) return true; return false; };
  L.hasTok = L.ents.some(e => e.kind === 'tok');
  L.hasAuto = anyFixed(AUTO) || texts.has('AUTO') || !!src.allProps;
  L.hasErase = anyFixed(ERASE) || texts.has('ERASE') || !!src.allProps;
  L.hasSlip = anyFixed(SLIP) || texts.has('SLIP') || !!src.allProps;
  L.ftrack = new Uint8Array(n); L.aux = new Int16Array(n).fill(-1); L.q0 = new Int16Array(n).fill(-1);
  let len = n;
  L.ents.forEach(e => {
    const fixedAuto = L.fixedAll[e.home * NN + e.noun] & AUTO;
    if (L.hasAuto && (src.faces === 'all' || fixedAuto || (texts.has('AUTO') && (texts.has(NOUNS[e.noun]) || src.faces === 'words')))) L.ftrack[e.i] = 1;
    L.q0[e.i] = e.q0;
    if (L.ftrack[e.i] || e.q0 >= 0) { L.aux[e.i] = len; init[len] = (L.ftrack[e.i] ? e.f0 : 0) | ((e.q0 >= 0 ? e.q0 : 0) << 2); len++; }
  });
  L.fslot = np > 1 ? len++ : -1;
  if (L.fslot >= 0) init[L.fslot] = L.avatar >= 0 ? L.rplace[L.cr[init[L.avatar]]] : (src.start | 0);
  L.len = len;
  L.init = Int16Array.from(init);
  L.places.forEach(Pl => { if (Pl.spawn < 0 && L.avatar >= 0 && L.ents[L.avatar].home === Pl.i) Pl.spawn = L.init[L.avatar]; });
  L.nounOf = Uint8Array.from(L.ents.map(e => e.noun));
  L.ttOf = Uint8Array.from(L.ents.map(e => e.kind !== 'tok' ? 0 : e.tt === 'noun' ? T_NOUN : e.tt === 'is' ? T_IS : e.tt === 'prop' ? T_PROP : T_GLUE));
  L.tvOf = Uint16Array.from(L.ents.map(e => e.tv | 0));
  L.innerOf = Int16Array.from(L.ents.map(e => e.inner));
  L.isTok = Uint8Array.from(L.ents.map(e => e.kind === 'tok' ? 1 : 0));
  L.rankOf = Int32Array.from(L.ents.map(e => e.rank));
  L.toks = L.ents.filter(e => e.kind === 'tok' && e.tt === 'noun').map(e => e.i);
  L.canReset = L.places[0].canReset;
  L.actions = ['u', 'd', 'l', 'r'].concat(L.canReset ? ['x'] : [], L.hasAuto ? ['w'] : []);
  // containment depth (root = 0); cycles are capped
  L.rooms.forEach(R => { let d = 0, r = R; const seen = new Set(); while (r.parent >= 0 && !seen.has(r.i) && d < 9) { seen.add(r.i); r = L.rooms[L.cr[L.init[r.parent]]]; d++; } R.depth = d; });
  L.rdepth = Uint8Array.from(L.rooms.map(R => R.depth));
  // interchangeable things share a class, so the solver's state key ignores which twin is which
  const cls = new Map();
  L.ents.forEach(e => { const k = (e.inner >= 0 || e.kind === 'lvl' || e.i === L.avatar || (np > 1 && e.kind === 'tok')) ? 'one' + e.i : e.kind + '|' + (e.text || '') + '|' + e.home + '|' + (L.aux[e.i] >= 0 ? 1 : 0); if (!cls.has(k)) cls.set(k, []); cls.get(k).push(e.i); });
  L.classes = Array.from(cls.values());
  // scratch
  L._head = new Int16Array(L.ncell); L._next = new Int16Array(n); L._pr = new Uint16Array(n); L._pr2 = new Uint16Array(n);
  L._props = new Uint16Array(np * NN); L._pend = new Uint8Array(n); L._steps = new Int16Array(n); L._start = new Int16Array(n);
  L._dir = new Uint8Array(n); L._flip = new Uint8Array(n); L._mv = new Int16Array(n); L._open = new Uint8Array(L.groups.length + 1);
  return L;
}

/* ------------------------------------------------------------------ reading a position */
function link(L, s) { const head = L._head, next = L._next, n = L.n; head.fill(-1); for (let i = 0; i < n; i++) { const c = s[i]; if (c < 0) continue; next[i] = head[c]; head[c] = i; } }
function rightOf(L, c) { const R = L.rooms[L.cr[c]]; if (L.cx[c] + 1 < R.w) return c + 1; return R.wrapX ? c + 1 - R.w : -1; }
function belowOf(L, c) { const R = L.rooms[L.cr[c]]; if (L.cy[c] + 1 < R.h) return c + R.w; return R.wrapY ? c - (R.h - 1) * R.w : -1; }
function tokAt(L, cell, tt) { const next = L._next, ttOf = L.ttOf; for (let j = L._head[cell]; j >= 0; j = next[j]) if (ttOf[j] === tt) return j; return -1; }

/* Property mask of every (place, noun) into L._props, and of every thing into `out`. Needs link(L, s). */
function entProps(L, s, out) {
  const P = L._props; P.set(L.fixedAll);
  if (L.hasTok) {
    const toks = L.toks, places = L.places, rp = L.rplace, cr = L.cr;
    for (let k = 0; k < toks.length; k++) {
      const i = toks[k], c = s[i]; if (c < 0) continue;
      for (let ax = 0; ax < 2; ax++) {
        const a = ax ? belowOf(L, c) : rightOf(L, c); if (a < 0 || tokAt(L, a, T_IS) < 0) continue;
        const b = ax ? belowOf(L, a) : rightOf(L, a); if (b < 0 || b === c) continue;
        const t = tokAt(L, b, T_PROP); if (t < 0) continue;
        const desc = places[rp[cr[c]]].desc, noun = L.tvOf[i], bit = L.tvOf[t];
        for (let q = 0; q < desc.length; q++) P[desc[q] * NN + noun] |= bit;
      }
    }
  }
  if (out) { const n = L.n, cr = L.cr, rp = L.rplace, nounOf = L.nounOf; for (let i = 0; i < n; i++) { const c = s[i]; out[i] = c < 0 ? 0 : P[rp[cr[c]] * NN + nounOf[i]]; } }
  return P;
}
function gatesInto(L, s, pr, open) {
  const groups = L.groups, head = L._head, next = L._next;
  for (let g = 0; g < groups.length; g++) {
    const pl = groups[g].plates; let ok = pl.length > 0;
    for (let k = 0; ok && k < pl.length; k++) { let down = false; for (let j = head[pl[k]]; j >= 0; j = next[j]) if (pr[j] & SOLID) { down = true; break; } if (!down) ok = false; }
    open[g + 1] = ok ? 1 : 0;
  }
}
const focusOf = (L, s) => L.fslot >= 0 ? s[L.fslot] : 0;

/* Active property mask per noun in one place (default: where the player is). */
function propsOf(L, s, place) { link(L, s); const P = entProps(L, s, null), p = place == null || place === true || place === false ? focusOf(L, s) : place; return P.slice(p * NN, p * NN + NN); }
/* Property mask of each thing. */
function propsAll(L, s) { link(L, s); const out = new Uint16Array(L.n); entProps(L, s, out); return out; }
/* The sentences currently spelled, for display: [{noun, prop, ids:[a,b,c], place}] */
function sentences(L, s) {
  const out = []; if (!L.hasTok) return out; link(L, s);
  for (const i of L.toks) {
    const c = s[i]; if (c < 0) continue;
    for (let ax = 0; ax < 2; ax++) {
      const a = ax ? belowOf(L, c) : rightOf(L, c); if (a < 0) continue; const ia = tokAt(L, a, T_IS); if (ia < 0) continue;
      const b = ax ? belowOf(L, a) : rightOf(L, a); if (b < 0 || b === c) continue; const ib = tokAt(L, b, T_PROP); if (ib < 0) continue;
      out.push({ noun: L.ents[i].text, prop: L.ents[ib].text, ids: [i, ia, ib], place: L.rplace[L.cr[c]] });
    }
  }
  return out;
}
/* Which gate groups are open: Uint8Array indexed by L.gate[cell] */
function gates(L, s) { link(L, s); const pr = new Uint16Array(L.n); entProps(L, s, pr); const open = new Uint8Array(L.groups.length + 1); gatesInto(L, s, pr, open); return open; }
const facing = (L, s, i) => L.ftrack[i] ? (s[L.aux[i]] & 3) : L.ents[i].f0;
const quota = (L, s, i) => L.q0[i] < 0 ? -1 : (s[L.aux[i]] >> 2);
const placeOf = (L, s, i) => s[i] < 0 ? -1 : L.rplace[L.cr[s[i]]];

/* ------------------------------------------------------------------ one turn */
let _L, _ns, _pr, _head, _next, _ev, _changed, _seq, _pend, _open, _by = -1, _auto = false, _slide = new Int32Array(64), _slideN = 0;

function place(i, cell, pushed) {
  const from = _ns[i], head = _head, next = _next;
  if (head[from] === i) head[from] = next[i]; else { let j = head[from]; while (next[j] !== i) j = next[j]; next[j] = next[i]; }
  next[i] = head[cell]; head[cell] = i; _ns[i] = cell; _changed = true;
  if (_ev) _ev.moves.push({ i, from, to: cell, pushed: !!pushed, by: _by, auto: _auto, k: _seq++ });
}
function face(i, d) { const L = _L; if (!L.ftrack[i]) return; const x = L.aux[i], v = _ns[x], nv = (v & ~3) | d; if (nv !== v) { _ns[x] = nv; _changed = true; } }
/* the cell reached by leaving `cell` in direction d, following doors outward and wrapped edges round; -1 if solid */
function target(cell, d, i) {
  const L = _L, rooms = L.rooms, dx = DXA[d], dy = DYA[d];
  let R = rooms[L.cr[cell]], x = L.cx[cell] + dx, y = L.cy[cell] + dy, guard = 0;
  while (x < 0 || y < 0 || x >= R.w || y >= R.h) {
    if (dx ? R.wrapX : R.wrapY) { if (x < 0) x = R.w - 1; else if (x >= R.w) x = 0; if (y < 0) y = R.h - 1; else if (y >= R.h) y = 0; break; }
    const dc = R.dr[d];
    if (R.parent < 0 || dc < 0 || dc !== (dx ? y : x) || ++guard > 10) return -1;
    if (R.pass && i !== L.avatar && !L.isTok[i]) return -1;
    const pc = _ns[R.parent]; if (pc < 0) return -1;
    R = rooms[L.cr[pc]]; x = L.cx[pc] + dx; y = L.cy[pc] + dy;
  }
  return R.off + y * R.w + x;
}
function enter(i, cell, d, canPush, pushed, depth) {
  const L = _L;
  if (depth > 10 || L.stat[cell]) return BLOCKED;
  const g = L.gate[cell]; if (g && !_open[g]) return BLOCKED;
  let o = -1, count = 0;
  for (let j = _head[cell]; j >= 0; j = _next[j]) if (j !== i && (_pr[j] & SOLID)) { o = j; count++; }
  if (count === 0) { place(i, cell, pushed); return MOVED; }
  if (count > 1) return BLOCKED;
  if (_pend[o]) return DEFER;
  if (canPush && (_pr[o] & PUSH)) {
    if (L.q0[o] >= 0 && (_ns[L.aux[o]] >> 2) <= 0) { if (_ev) (_ev.denied || (_ev.denied = [])).push({ i: o, by: i }); }
    else {
      const t2 = target(cell, d, o);
      if (t2 >= 0) {
        const r = enter(o, t2, d, false, true, depth + 1);
        if (r === DEFER) return DEFER;
        if (r === MOVED) {
          if (L.q0[o] >= 0) { _ns[L.aux[o]] -= 4; if (_ev) (_ev.spent || (_ev.spent = [])).push(o); }
          face(o, d);
          if (_pr[o] & SLIP) { if (2 * _slideN + 2 > _slide.length) { const b = new Int32Array(_slide.length * 2); b.set(_slide); _slide = b; } _slide[2 * _slideN] = o; _slide[2 * _slideN + 1] = d; _slideN++; }
          place(i, cell, pushed); return MOVED;
        }
      }
    }
  }
  const inner = L.innerOf[o];
  if (inner >= 0) {
    const R = L.rooms[inner], dc = R.dr[(d + 2) & 3];
    if (dc >= 0 && !(R.pass && i !== L.avatar && !L.isTok[i])) {
      const c2 = d === 0 ? R.off + dc * R.w : d === 2 ? R.off + dc * R.w + R.w - 1 : d === 1 ? R.off + dc : R.off + (R.h - 1) * R.w + dc;
      return enter(i, c2, d, canPush, pushed, depth + 1);
    }
  }
  return BLOCKED;
}
/* a moving thing stops for good on a cell where something is about to be erased */
function sunk(i) { if (!_L.hasErase) return false; const c = _ns[i], me = _pr[i] & ERASE; for (let j = _head[c]; j >= 0; j = _next[j]) if (j !== i && (me || (_pr[j] & ERASE))) return true; return false; }
/* shoved SLIP things carry on until something stops them */
function flush() {
  for (let q = 0; q < _slideN; q++) {
    const o = _slide[2 * q], d = _slide[2 * q + 1], c0 = _ns[o]; let k = 0;
    for (;;) { if (sunk(o) || ++k > 4000) break; const t = target(_ns[o], d, o); if (t < 0 || enter(o, t, d, false, true, 0) !== MOVED || _ns[o] === c0) break; }
  }
  _slideN = 0;
}
/* the whole action of one mover: a step, then (if SLIP) more steps. May be called again after a DEFER. */
function attempt(i, d) {
  const L = _L, steps = L._steps, slip = _pr[i] & SLIP;
  _by = i;
  for (;;) {
    if (steps[i] && (!slip || steps[i] > 4000 || _ns[i] === L._start[i] || sunk(i))) return MOVED;
    const from = _ns[i], t = target(from, d, i);
    const r = t < 0 ? BLOCKED : enter(i, t, d, true, false, 0);
    if (r === DEFER) return DEFER;
    if (r === BLOCKED) return steps[i] ? MOVED : BLOCKED;
    if (!steps[i]) L._start[i] = from;
    steps[i]++; face(i, d);
    if (_slideN) flush();
  }
}
function runPhase(L, mv, m, a, auto, focusRank) {
  const pend = _pend, steps = L._steps, dir = L._dir, flip = L._flip, rd = L.rdepth, cr = L.cr, ns = _ns;
  const key = i => rd[cr[ns[i]]] * 1e6 + ns[i];                       // outermost room first, then reading order
  if (m > 1) for (let p = 1; p < m; p++) { const v = mv[p], kv = key(v); let q = p - 1; while (q >= 0 && key(mv[q]) > kv) { mv[q + 1] = mv[q]; q--; } mv[q + 1] = v; }
  _auto = auto;
  for (let k = 0; k < m; k++) { const i = mv[k]; pend[i] = 1; steps[i] = 0; flip[i] = 0; dir[i] = auto ? (L.ftrack[i] ? (ns[L.aux[i]] & 3) : L.ents[i].f0) : ((_pr[i] & ANTI) ? (a + 2) & 3 : a); }
  let left = m, progress = true;
  while (left && progress) {
    progress = false;
    for (let k = 0; k < m; k++) {
      const i = mv[k]; if (!pend[i]) continue;
      const before = steps[i];
      let r = attempt(i, dir[i]);
      if (r === BLOCKED && auto && !flip[i]) { flip[i] = 1; dir[i] = (dir[i] + 2) & 3; face(i, dir[i]); if (_ev) (_ev.flips || (_ev.flips = [])).push(i); progress = true; r = attempt(i, dir[i]); }
      if (r === DEFER) { if (steps[i] !== before) progress = true; continue; }
      pend[i] = 0; left--; progress = true;
    }
  }
  if (left) for (let k = 0; k < m; k++) {                              // whatever is left is waiting on itself: it is blocked
    const i = mv[k]; if (!pend[i]) continue;
    if (!steps[i] && auto && !flip[i]) { flip[i] = 1; dir[i] = (dir[i] + 2) & 3; face(i, dir[i]); if (_ev) (_ev.flips || (_ev.flips = [])).push(i); attempt(i, dir[i]); }
    pend[i] = 0;
  }
}
/* ERASE: on any cell holding an ERASE thing and something else, everything goes. Uses the rules as they now stand. */
function sweep(L, ns, ev) {
  link(L, ns); const pr = L._pr2; entProps(L, ns, pr);
  const head = L._head, next = L._next, n = L.n; let any = false;
  for (let i = 0; i < n; i++) {
    const c = ns[i]; if (c < 0 || !(pr[i] & ERASE)) continue;
    if (head[c] === i && next[i] < 0) continue;
    for (let j = head[c]; j >= 0;) { const nx = next[j]; ns[j] = -1; if (ev) (ev.erased || (ev.erased = [])).push({ i: j, at: c }); j = nx; }
    head[c] = -1; any = true;
  }
  return any;
}

/* One input: 'u' 'd' 'l' 'r', 'w' (wait) or 'x' (restart). Returns the next state (a new Int16Array) or null if nothing changes.
   If ev is given it receives {moves:[{i,from,to,pushed,by,auto,k}], reset, refused, erased:[{i,at}], denied:[{i,by}], spent:[i], flips:[i]}
   (by = the thing whose action caused the move; auto = it happened in the AUTO part of the turn; k = order within the turn). */
function step(L, s, a, ev) {
  if (a === 'x') return reset(L, s, ev);
  const n = L.n, pr = L._pr;
  link(L, s); entProps(L, s, pr);
  if (L.groups.length) gatesInto(L, s, pr, L._open);
  const ns = Int16Array.from(s), multi = L.fslot >= 0, focus = multi ? s[L.fslot] : 0, mv = L._mv, rp = L.rplace, cr = L.cr;
  _L = L; _ns = ns; _pr = pr; _head = L._head; _next = L._next; _ev = ev || null; _changed = false; _seq = 0; _slideN = 0; _pend = L._pend; _open = L._open;
  const fr = L.places[focus].rank;
  if (a !== 'w') {
    let m = 0;
    for (let i = 0; i < n; i++) if ((pr[i] & YOU) && (!multi || rp[cr[s[i]]] === focus)) mv[m++] = i;
    if (m) runPhase(L, mv, m, ACT[a], false, fr);
  }
  if (L.hasAuto) {
    let m = 0;
    for (let i = 0; i < n; i++) if ((pr[i] & AUTO) && ns[i] >= 0 && (!multi || rp[cr[ns[i]]] === focus)) mv[m++] = i;
    if (m) runPhase(L, mv, m, 0, true, fr);
  }
  if (L.hasErase) sweep(L, ns, ev);
  if (multi && L.avatar >= 0 && ns[L.avatar] >= 0) { const p = rp[cr[ns[L.avatar]]]; if (p !== ns[L.fslot]) { ns[L.fslot] = p; if (ev) ev.travel = p; } }
  if (!_changed) return null;
  for (let k = 0, len = L.len; k < len; k++) if (ns[k] !== s[k]) return ns;      // e.g. a slide all the way round a wrapped room
  return null;
}

/* Restart the place the player is in. */
function reset(L, s, ev) {
  const n = L.n, focus = focusOf(L, s), Pl = L.places[focus], pr = L._pr;
  link(L, s); const P = entProps(L, s, pr), rp = L.rplace, cr = L.cr;
  const ns = Int16Array.from(s), movedI = [];
  for (let i = 0; i < n; i++) {
    const e = L.ents[i], c = s[i], here = c < 0 || rp[cr[c]] === focus;
    let to;
    if (i === L.avatar) { if (!here) continue; to = Pl.spawn >= 0 ? Pl.spawn : L.init[i]; }
    else { if (e.home !== focus || !here) continue; to = L.init[i]; }
    if ((c < 0 ? P[focus * NN + e.noun] : pr[i]) & KEEP) continue;
    const x = L.aux[i]; if (x >= 0 && ns[x] !== L.init[x]) { ns[x] = L.init[x]; movedI.push(i); }
    if (c !== to) { ns[i] = to; if (movedI[movedI.length - 1] !== i) movedI.push(i); }
  }
  if (!movedI.length) return null;
  // a restart is refused if it would put a returning thing in the same cell as another solid thing
  link(L, ns); const p2 = L._pr2; entProps(L, ns, p2); const head = L._head, next = L._next;
  for (const i of movedI) { if (!(p2[i] & SOLID)) continue; for (let j = head[ns[i]]; j >= 0; j = next[j]) if (j !== i && (p2[j] & SOLID)) { if (ev) ev.refused = true; return null; } }
  if (ev) { ev.reset = true; for (const i of movedI) if (ns[i] !== s[i]) ev.moves.push({ i, from: s[i], to: ns[i], pushed: false, k: 0 }); }
  if (L.hasErase) sweep(L, ns, ev);
  return ns;
}

/* Not a move in the puzzle: put the place back exactly as shipped. Natives come home from wherever they are,
   visitors are sent to their own homes, and anything standing where a returning thing belongs goes home too. */
function reinstall(L, s, place) {
  const ns = Int16Array.from(s), n = L.n, rp = L.rplace, cr = L.cr, Pl = L.places[place], q = [], sent = new Uint8Array(n);
  const home = i => { if (sent[i]) return; sent[i] = 1; q.push(i); };
  for (let i = 0; i < n; i++) { if (i === L.avatar) continue; const c = s[i]; if (L.ents[i].home === place || (c >= 0 && rp[cr[c]] === place)) home(i); }
  for (let h = 0; h < q.length; h++) {
    const i = q[h]; ns[i] = L.init[i]; const x = L.aux[i]; if (x >= 0) ns[x] = L.init[x];
    for (let j = 0; j < n; j++) if (j !== i && j !== L.avatar && !sent[j] && ns[j] === ns[i]) home(j);
  }
  if (L.avatar >= 0 && focusOf(L, s) === place && Pl.spawn >= 0) { ns[L.avatar] = Pl.spawn; const x = L.aux[L.avatar]; if (x >= 0) ns[x] = L.init[x]; }
  return ns;
}

/* Not a move in the puzzle: set the player's Claude down at a place's entrance. null if something solid is standing there. */
function travel(L, s, place) {
  const Pl = L.places[place]; if (L.avatar < 0 || Pl.spawn < 0) return null;
  const ns = Int16Array.from(s); ns[L.avatar] = -1;
  link(L, ns); const pr = L._pr; entProps(L, ns, pr);
  for (let j = L._head[Pl.spawn]; j >= 0; j = L._next[j]) if (pr[j] & SOLID) return null;
  ns[L.avatar] = Pl.spawn; if (L.fslot >= 0) ns[L.fslot] = place;
  return ns;
}

function won(L, s, place) {
  const goals = place == null ? (L.fslot >= 0 ? L.places[s[L.fslot]].goals : L.goals) : L.places[place].goals;
  if (!goals.length) return false;
  const ents = L.ents, n = L.n;
  outer: for (let g = 0; g < goals.length; g++) {
    const G = goals[g];
    for (let i = 0; i < n; i++) if (s[i] === G.cell && (G.want < 0 ? ents[i].box : ents[i].noun === G.want)) continue outer;
    return false;
  }
  return true;
}

function key(L, s) {
  let out = ''; const aux = L.aux;
  for (let c = 0; c < L.classes.length; c++) {
    const cls = L.classes[c], i0 = cls[0], hasAux = aux[i0] >= 0;
    if (cls.length === 1) { out += String.fromCharCode(s[i0] + 2); if (hasAux) out += String.fromCharCode(s[aux[i0]] + 1); }
    else if (!hasAux) { const t = []; for (let k = 0; k < cls.length; k++) t.push(s[cls[k]]); t.sort((a, b) => a - b); for (let k = 0; k < t.length; k++) out += String.fromCharCode(t[k] + 2); }
    else { const t = []; for (let k = 0; k < cls.length; k++) t.push((s[cls[k]] + 2) * 1024 + s[aux[cls[k]]]); t.sort((a, b) => a - b); for (let k = 0; k < t.length; k++) out += String.fromCharCode(t[k] >> 10, (t[k] & 1023) + 1); }
  }
  if (L.fslot >= 0) out += String.fromCharCode(s[L.fslot] + 1);
  return out;
}

/* Replay a move string from the start. Returns {s, ok, won, at} */
function run(L, moves, from) {
  let s = from || L.init;
  for (let k = 0; k < moves.length; k++) { const n = step(L, s, moves[k]); if (!n) return { s, ok: false, at: k, won: won(L, s) }; s = n; }
  return { s, ok: true, won: won(L, s) };
}

function cell(L, room, x, y) { const R = L.rooms[room]; return R.off + y * R.w + x; }

return { compile, step, reset, reinstall, travel, won, key, run, propsOf, propsAll, sentences, gates, facing, quota, placeOf, focusOf, link, cell,
  YOU, PUSH, STOP, KEEP, SLIP, AUTO, ERASE, ANTI, SOLID, PROP, NOUN, NOUNS, NN, TOKEN_CHARS, PLATES, GATES, BOTS, DIRS, ACT, DX, DY, DXA, DYA, OPP };
});
