/* Claude's Quest — the one world the game is played in, assembled from the stage list.

     TITLE   the title screen is a room: the words CLAUDE 'S QUEST, two empty cells on a bedrock shelf, a menu,
             and a crate. The crate is the game.
       LOBBY   (inside that crate) twelve crates, one per installed version: C L A U D E 'S Q U E S T.
               Its door is in its west wall, on the row of v7…v12, and lets out beside the crate on the title.
         v1…v12  a room per version, holding one marker per stage. v7, v8 and v9 are laid out (VLAYOUT): they hold
                 the words of the hidden chain, and their side doors line up with the lobby's door into one rail.
           stages  A sealed stage is entered by walking into its marker; it has no way out but the menu.
                   An open stage is a real crate standing in the version room, with a door of its own.

   Every place keeps its own fixed rules, and a sentence spelled in a place governs that place only: places are
   given no engine `parent`, so nothing spelled in the lobby reaches into a stage (`up` records the nesting for the
   game). Only Claude and words pass through the doors of the lobby, the version rooms and the open stages.                          */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CQWorld = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const YOU = ['CLAUDE', 'YOU'], LSTOP = ['LEVEL', 'STOP'];
const DIRS = ['r', 'd', 'l', 'u'];                                    // the engine's facing order
const TITLE = { w: 13, h: 9, crate: [7, 1], words: [[1, 1, 'CLAUDE'], [2, 1, "'S"], [3, 1, 'QUEST']], spawn: [6, 1], menu: [2, 3],
  frame: [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2]] };   // a bedrock shelf under CLAUDE 'S QUEST [ ] [ ]
/* The hidden chain lives in three version rooms. A layout replaces the blank room: its map (words, plates, gates, bedrock),
   its doors, extra fixed rules, quotas, facings, spawn, and the marker slots in stage-id order. */
const VLAYOUT = {
  7: { map: ['         ', '   Y  Z x', '     a   ', '     =   ', '         '], doors: { d: 4, l: 1, r: 1 }, rules: [['TEXT', 'SLIP']],
       slots: [[1, 0], [2, 0], [6, 0], [1, 2], [7, 2], [0, 4]] },
  8: { map: ['         ', '      I  ', '         ', ' = = = = ', '         '], doors: { d: 4, l: 1, r: 0 }, quota: [[6, 1, 1]], spawn: [4, 4],
       slots: [[0, 3], [2, 3], [4, 3], [6, 3], [8, 3]] },
  9: { map: ['=====T===', '         ', '===== ===', '  = = =  ', '         '], doors: { d: 4, l: 1 }, rules: [['TEXT', 'AUTO']], face: [[5, 0, 'd']], spawn: [4, 4],
       slots: [[0, 3], [1, 3], [3, 3], [5, 3], [7, 3], [8, 3]] } };
const HUB = { w: 13, h: 7, door: { l: 3 }, spawn: [0, 1], top: 0, low: 3, last: [12, 5] };
const VROOM = { w: 9, h: 5, door: { d: 4 }, spawn: [4, 3],
  slots: [[1, 0], [3, 0], [5, 0], [7, 0], [1, 2], [3, 2], [5, 2], [7, 2]],
  open: { at: [5, 0], wall: [5, 2], stop: [3, 1], slots: [[1, 0], [3, 0], [7, 0], [1, 2], [3, 2], [7, 2]] } };
const MENU = { '0.0': 'NEW GAME', '0.1': 'CONTINUE', '0.2': 'LOAD GAME', '0.3': 'OPTIONS', '0.4': 'CREDITS', '0.5': 'QUIT' };
const NV = 12;                                                       // versions with a room in the lobby

const blank = (w, h) => { const rows = []; for (let y = 0; y < h; y++) rows.push(' '.repeat(w)); return rows; };
const setc = (rows, x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
const clone = o => JSON.parse(JSON.stringify(o));

function buildWorld(STAGES, PHASES) {
  const places = [], rooms = [];
  places.push({ name: 'title', kind: 'title', rules: [YOU, LSTOP, ['QUEST', 'STOP']], theme: 0 });   // the game is a crate you can walk back into
  places.push({ name: 'lobby', kind: 'hub', up: 0, rules: [YOU, LSTOP], theme: 15 });
  for (let v = 1; v <= NV; v++) places.push({ name: 'v' + v, kind: 'version', v, up: 1, rules: [YOU, LSTOP].concat((VLAYOUT[v] || {}).rules || []), theme: v });
  const vplace = v => 1 + v, vroom = v => 1 + v;

  const title = { map: blank(TITLE.w, TITLE.h), place: 0, label: "CLAUDE'S QUEST", style: 'title', more: [], spawn: TITLE.spawn };
  const hub = { map: blank(HUB.w, HUB.h), place: 1, label: 'releases', style: 'hub', doors: HUB.door, pass: true, noun: 'QUEST', more: [], spawn: HUB.spawn };
  rooms.push(title, hub);
  const vr = [];
  for (let v = 1; v <= NV; v++) { const X = VLAYOUT[v]; const R = { map: X ? X.map.slice() : blank(VROOM.w, VROOM.h), place: vplace(v), label: (PHASES[v] || {}).ver || 'v' + v, style: 'version', doors: X ? X.doors : VROOM.door, pass: true, noun: 'LEVEL', more: [], spawn: X && X.spawn || VROOM.spawn };
    if (X && X.quota) R.quota = clone(X.quota); if (X && X.face) R.face = clone(X.face); vr.push(R); rooms.push(R); }

  // the stages, each a place of its own
  const byV = {}; STAGES.forEach(st => { (byV[st.phase] = byV[st.phase] || []).push(st); });
  const info = {};                                                   // id -> { place, room, open, marker: [room, x, y] }
  let start = -1;
  STAGES.forEach(st => {
    const v = st.phase, p = places.length, base = rooms.length;
    const up = v <= NV ? vplace(v) : v === 13 ? 1 : 0;
    places.push({ name: st.id, kind: v >= 14 ? 'secret' : 'stage', id: st.id, v, up, rules: st.rules || [], reset: !!st.reset, dynWalls: !!st.dynWalls, theme: v, open: !!st.open });
    if (st.id === '1.0') start = p;
    // the stage's first @ is where the player's Claude appears; a facing given for it there belongs to the place
    let spawn = null; st.rooms.forEach((rs, k) => rs.map.forEach((row, y) => { const x = row.search(/[@+]/); if (!spawn && x >= 0) spawn = [k, x, y]; }));
    let face = 0;
    st.rooms.forEach((rs, k) => {
      const R = Object.assign(clone(rs), { place: p, base });
      if (spawn && spawn[0] === k) {
        const at = q => q[0] === spawn[1] && q[1] === spawn[2];
        if (R.face) { const f = R.face.find(at); if (f) face = DIRS.indexOf(f[2]); R.face = R.face.filter(q => !at(q)); }
        if (R.quota && R.quota.some(at)) throw new Error(st.id + ': a quota on the player\'s Claude cannot be carried into the world');
      }
      if (rs.more) R.more = rs.more.map(m => (m[2] && typeof m[2] === 'object' && m[2].room != null) ? [m[0], m[1], Object.assign({}, m[2], { room: m[2].room + base })] : m);
      if (st.roomNoun && st.roomNoun[k]) R.noun = st.roomNoun[k];
      if (k === 0 && st.open) { R.pass = true; R.noun = 'LEVEL'; }
      if (k === 0) R.stage = st.id;
      rooms.push(R);
    });
    info[st.id] = { place: p, room: base, open: !!st.open, v, face };
  });

  // version rooms: a marker per stage; an open stage stands as a crate with its door over a one-cell alcove
  for (let v = 1; v <= NV; v++) {
    const R = vr[v - 1], list = byV[v] || [], opens = list.filter(st => st.open);
    if (opens.length > 1) throw new Error('one open stage per version, please (v' + v + ')');
    let slots = VLAYOUT[v] ? VLAYOUT[v].slots : VROOM.slots;
    if (opens.length) {
      if (VLAYOUT[v]) throw new Error('v' + v + ': a laid-out version room has no open stage');
      const o = VROOM.open, st = opens[0], d = (st.rooms[0].doors || {});
      if (d.d == null) throw new Error(st.id + ': an open stage needs a door in its bottom wall (doors: { d: column })');
      setc(R.map, o.wall[0], o.wall[1], '='); setc(R.map, o.stop[0], o.stop[1], '=');
      R.more.push([o.at[0], o.at[1], { room: info[st.id].room, noun: 'LEVEL' }]);
      info[st.id].marker = [vroom(v), o.at[0], o.at[1]];
      slots = o.slots;
    }
    const sealed = list.filter(st => !st.open);
    if (sealed.length > slots.length) throw new Error('v' + v + ' has more stages than its room has slots');
    sealed.forEach((st, k) => { R.more.push([slots[k][0], slots[k][1], { lvl: st.id }]); info[st.id].marker = [vroom(v), slots[k][0], slots[k][1]]; });
  }
  // the lobby: C L A U D E along the top, 'S Q U E S T below; every door faces down
  for (let v = 1; v <= NV; v++) { const x = 1 + 2 * ((v - 1) % 6), y = v <= 6 ? HUB.top : HUB.low; hub.more.push([x, y, { room: vroom(v), noun: 'LEVEL' }]); }
  (byV[13] || []).forEach(st => { hub.more.push([HUB.last[0], HUB.last[1], { lvl: st.id }]); info[st.id].marker = [1, HUB.last[0], HUB.last[1]]; });
  // the title screen: the title, the game, and a menu that cannot be used yet
  TITLE.frame.forEach(c => setc(title.map, c[0], c[1], '='));
  TITLE.words.forEach(w => title.more.push([w[0], w[1], { word: w[2] }]));
  title.more.push([TITLE.crate[0], TITLE.crate[1], { room: 1, noun: 'QUEST' }]);
  (byV[14] || []).slice().sort((a, b) => a.id < b.id ? -1 : 1).forEach((st, k) => {
    const x = TITLE.menu[0], y = TITLE.menu[1] + k; if (y >= TITLE.h) throw new Error('the title menu is full');
    title.more.push([x, y, { lvl: st.id }]); info[st.id].marker = [0, x, y];
  });

  if (start < 0) throw new Error('no stage 1.0');
  return { src: { id: 'world', world: true, start, allProps: true, faces: 'all', places, rooms }, info, TITLE, HUB, VROOM, MENU, NV };
}

/* For drawing, every room hangs off a thing: a room-crate's room off the crate, a sealed stage off its marker. */
function framers(L, W) {
  const out = new Int16Array(L.rooms.length).fill(-1);
  L.rooms.forEach(R => { out[R.i] = R.parent; });
  L.ents.forEach(e => { if (e.kind === 'lvl' && W.info[e.stage]) out[W.info[e.stage].room] = e.i; });
  return out;
}

/* In a stage, the player's Claude starts facing the way the stage says (right unless it says otherwise), exactly as in
   the stand-alone level. The engine keeps a facing per thing; set the player's after travelling into a stage or restarting it. */
function faceSpawn(L, W, s, id) {
  const inf = id && W.info[id], x = L.avatar >= 0 ? L.aux[L.avatar] : -1;
  if (!inf || x < 0 || (s[x] & 3) === inf.face) return s;
  const t = Int16Array.from(s); t[x] = (t[x] & ~3) | inf.face; return t;
}
/* A restart leaves a Claude who is KEEP exactly as they were, facing included (the engine's reset skips them), so the
   facing is set back to the stage's only for a Claude the restart sent home. s: the position the restart was made from. */
function keptOnRestart(E, L, s) {
  const i = L.avatar; if (i < 0) return false;
  return !!((s[i] < 0 ? E.propsOf(L, s, E.focusOf(L, s))[L.ents[i].noun] : E.propsAll(L, s)[i]) & E.KEEP);
}
return { buildWorld, framers, faceSpawn, keptOnRestart, TITLE, HUB, VROOM, VLAYOUT, MENU, NV };
});
