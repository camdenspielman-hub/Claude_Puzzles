// Builds the one world the game is played in, out of the stage list:
//
//   TITLE  the title screen: the words CLAUDE 'S QUEST, three empty cells, and a crate. The crate is the game.
//     └ LOBBY (inside that crate)  twelve crates, one per installed version, lettered C L A U D E 'S Q U E S T
//         └ a room per version: one marker per stage
//             └ the stages. A sealed stage is entered by walking into its marker. A stage with a door of its own
//               is a real crate standing in the version room: you can walk out of it, and words can be pushed out.
//   The title screen's menu (NEW GAME, CONTINUE, …) is six more stages, entered the same way.
//
// Rules written in a room govern that room and everything inside it; each stage also keeps its own fixed rules.
// Only Claude and words pass through the doors of the lobby, the version rooms and the open stages.
const YOU = ['CLAUDE', 'YOU'], LSTOP = ['LEVEL', 'STOP'];

const TITLE = { w: 13, h: 9, crate: [7, 1], words: [[1, 1, "CLAUDE"], [2, 1, "'S"], [3, 1, 'QUEST']], spawn: [6, 1], menu: [2, 3] };
const HUB = { w: 13, h: 7, door: { l: 6 }, spawn: [0, 1], top: 0, low: 3, last: [12, 5] };
const VROOM = { w: 9, h: 5, door: { d: 4 }, spawn: [4, 3],
  slots: [[1, 0], [3, 0], [5, 0], [7, 0], [1, 2], [3, 2], [5, 2], [7, 2]],
  open: { at: [5, 0], wall: [5, 2], stop: [3, 1], slots: [[1, 0], [3, 0], [7, 0], [1, 2], [3, 2], [7, 2]] } };

const blank = (w, h) => { const rows = []; for (let y = 0; y < h; y++) rows.push(' '.repeat(w)); return rows; };
const setc = (rows, x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };

function buildWorld(STAGES, PHASES) {
  const places = [], rooms = [];
  const NV = 12;                                                    // versions with a room in the lobby
  places.push({ name: 'title', kind: 'title', rules: [LSTOP], theme: 0 });
  places.push({ name: 'lobby', kind: 'hub', parent: 0, rules: [YOU, LSTOP], theme: 15 });
  for (let v = 1; v <= NV; v++) places.push({ name: 'v' + v, kind: 'version', v, parent: 1, rules: [YOU, LSTOP], theme: v });
  const vplace = v => 1 + v, vroom = v => 1 + v;

  // --- rooms 0 (title), 1 (lobby), 2..13 (versions): filled in below, once the stage rooms have their numbers
  const title = { map: blank(TITLE.w, TITLE.h), place: 0, label: 'title', style: 'title', more: [], spawn: TITLE.spawn };
  const hub = { map: blank(HUB.w, HUB.h), place: 1, label: 'releases', style: 'hub', doors: HUB.door, pass: true, noun: 'QUEST', more: [], spawn: HUB.spawn };
  rooms.push(title, hub);
  const vr = [];
  for (let v = 1; v <= NV; v++) { const R = { map: blank(VROOM.w, VROOM.h), place: vplace(v), label: PHASES[v].ver, style: 'version', doors: VROOM.door, pass: true, noun: 'LEVEL', more: [], spawn: VROOM.spawn }; vr.push(R); rooms.push(R); }

  // --- the stages
  const byV = {}; STAGES.forEach(st => { (byV[st.phase] = byV[st.phase] || []).push(st); });
  const info = {};                                                  // id -> { place, room, marker: [room, x, y] }
  let start = -1;
  STAGES.forEach(st => {
    const v = st.phase, p = places.length, base = rooms.length;
    const parent = v <= NV ? vplace(v) : v === 13 ? 1 : 0;
    places.push({ name: st.id, kind: v >= 14 ? 'secret' : 'stage', id: st.id, v, parent, rules: st.rules || [], reset: !!st.reset, dynWalls: !!st.dynWalls, theme: v, open: !!st.open });
    if (st.id === '1.0') start = p;
    st.rooms.forEach((rs, k) => {
      const R = Object.assign({}, rs, { place: p, base });
      if (rs.more) R.more = rs.more.map(m => (m[2] && typeof m[2] === 'object' && m[2].room != null) ? [m[0], m[1], Object.assign({}, m[2], { room: m[2].room + base })] : m);
      if (st.roomNoun && st.roomNoun[k]) R.noun = st.roomNoun[k];
      if (k === 0 && st.open) { R.pass = true; R.noun = 'LEVEL'; }
      rooms.push(R);
    });
    info[st.id] = { place: p, room: base, open: !!st.open };
  });

  // --- version rooms: a marker per stage; an open stage stands as a crate with its door over a one-cell alcove
  for (let v = 1; v <= NV; v++) {
    const R = vr[v - 1], list = byV[v] || [], opens = list.filter(st => st.open);
    if (opens.length > 1) throw new Error('one open stage per version, please (v' + v + ')');
    let slots = VROOM.slots;
    if (opens.length) {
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
  // --- the lobby: C L A U D E along the top, 'S Q U E S T below; every door faces down
  for (let v = 1; v <= NV; v++) { const x = 1 + 2 * ((v - 1) % 6), y = v <= 6 ? HUB.top : HUB.low; hub.more.push([x, y, { room: vroom(v), noun: 'LEVEL' }]); }
  (byV[13] || []).forEach(st => { hub.more.push([HUB.last[0], HUB.last[1], { lvl: st.id }]); info[st.id].marker = [1, HUB.last[0], HUB.last[1]]; });
  // --- the title screen
  TITLE.words.forEach(w => title.more.push([w[0], w[1], { word: w[2] }]));
  title.more.push([TITLE.crate[0], TITLE.crate[1], { room: 1, noun: 'QUEST' }]);
  (byV[14] || []).forEach((st, k) => { const x = TITLE.menu[0], y = TITLE.menu[1] + k; if (y >= TITLE.h) throw new Error('the title menu is full'); title.more.push([x, y, { lvl: st.id }]); info[st.id].marker = [0, x, y]; });

  if (start < 0) throw new Error('no stage 1.0');
  return { src: { id: 'world', world: true, start, allProps: true, faces: 'all', places, rooms }, info, TITLE, HUB, VROOM };
}

module.exports = { buildWorld, TITLE, HUB, VROOM };

if (require.main === module) {
  const E = require('../src/engine.js'), { STAGES, PHASES } = require('./worlds/index.js'), { show } = require('./util.js');
  const W = buildWorld(STAGES, PHASES), L = E.compile(W.src);
  console.log('world: ' + L.places.length + ' places, ' + L.rooms.length + ' rooms, ' + L.n + ' things, ' + L.ncell + ' cells, state ' + L.len);
  for (const r of [0, 1, 2, 5]) { console.log('--- room ' + r + ' (' + (L.rooms[r].label || '') + ')'); console.log(show(L, L.init, { room: r })); }
}
