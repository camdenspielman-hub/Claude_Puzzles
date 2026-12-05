// The hidden chain, Air Mail: proves its deduction key (`metaKey` in gen/worlds/w13m.js) and the invariants that keep
// it working, in the real world the game is played in.
//   node gen/meta.js            run every check, print each with its verdict; exits 1 if any fails
//   node gen/meta.js --force    ignore remembered results
//   node gen/meta.js --trace    also print the chain leg by leg
// Results are remembered in gen/proofs/meta.json, keyed by the engine, the world builder, every stage, the chain's
// inputs, this file and the text of the check. gen/verify.js calls prove() and writes no documents if anything fails.
//
// A check in the key is a JS expression over a context `c` of world helpers. It returns true or false; the helpers it
// calls write down what they searched or replayed, and that becomes the step's machine-check verdict.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const E = require('../src/engine.js'), WB = require('../src/world.js');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const TOK = t => Object.keys(E.TOKEN_CHARS).find(k => E.TOKEN_CHARS[k] === t) || '?';

/* ------------------------------------------------------------------ the world and its helpers */
function context(STAGES, PHASES, META) {
  const W = WB.buildWorld(STAGES, PHASES), L = E.compile(W.src), PL = W.src.places, PN = PL.map(p => p.name);
  const c = { E, L, W, STAGES, PHASES, META, notes: [], fmt };
  c.P = name => { const i = PN.indexOf(name); if (i < 0) throw new Error('no place ' + name); return i; };
  c.pname = p => p < 0 ? 'nowhere' : PN[p];
  // the words of the chain and the title crate, looked up by text and home place (never by index)
  const word = (text, home) => { const l = L.ents.filter(e => e.kind === 'tok' && e.text === text && PN[e.home] === home); if (l.length !== 1) throw new Error(l.length + ' words ' + text + ' at home in ' + home); return l[0].i; };
  c.ID = { CLAUDE: word('CLAUDE', 'title'), "'S": word("'S", 'title'), QUEST: word('QUEST', 'title'), YOU: word('YOU', 'v7'), SLIP: word('SLIP', 'v7'), IS: word('IS', 'v8'), TEXT: word('TEXT', 'v9'),
    crate: L.ents.findIndex(e => e.kind === 'room' && e.inner === 1), Claude: L.avatar };
  c.id = who => { if (typeof who === 'number') return who; if (!(who in c.ID)) throw new Error('who is ' + who + '?'); return c.ID[who]; };
  const sealed = p => PL[p].kind === 'stage' || PL[p].kind === 'secret';
  /* ---- where things are */
  c.placeOf = (s, who) => { const i = c.id(who); return s[i] < 0 ? -1 : L.rplace[L.cr[s[i]]]; };
  c.in = (s, who, place) => c.placeOf(s, who) === c.P(place);
  c.at = (s, who, place, x, y) => { const i = c.id(who); return s[i] >= 0 && L.rplace[L.cr[s[i]]] === c.P(place) && L.cx[s[i]] === x && L.cy[s[i]] === y; };
  c.col = (s, who) => L.cx[s[c.id(who)]];
  c.row = (s, who) => L.cy[s[c.id(who)]];
  c.where = (s, who) => { const i = c.id(who); return s[i] < 0 ? 'erased' : PN[L.rplace[L.cr[s[i]]]] + ' (' + L.cx[s[i]] + ',' + L.cy[s[i]] + ')'; };
  c.moved = (s, ns, who) => s[c.id(who)] !== ns[c.id(who)];
  c.still = (s, ns, ...who) => who.every(w => !c.moved(s, ns, w));
  c.quota = (s, who) => E.quota(L, s, c.id(who));
  c.facing = (s, who) => E.DIRS[E.facing(L, s, c.id(who))];
  c.spelled = (s, place, noun, prop) => E.sentences(L, s).some(z => z.place === c.P(place) && z.noun === noun && z.prop === prop);
  c.sentencesIn = (s, place) => E.sentences(L, s).filter(z => z.place === c.P(place)).map(z => z.noun + ' IS ' + z.prop);
  c.has = (s, place, noun, prop) => !!(E.propsOf(L, s, c.P(place))[E.NOUN[noun]] & E.PROP[prop]);
  c.questIsYou = s => c.has(s, 'title', 'QUEST', 'YOU');
  c.cell = (place, x, y) => { const R = c.room(place); return E.cell(L, R.i, x, y); };
  c.room = place => L.rooms.find(R => R.place === c.P(place));        // the place's own room (the first one built for it)
  c.gate = (s, place, col) => { const g = L.groups.findIndex(G => G.place === c.P(place) && G.col === E.GATES[col]); if (g < 0) throw new Error('no gate ' + col + ' in ' + place); return !!E.gates(L, s)[g + 1]; };
  c.plates = (place, col) => { const G = L.groups.find(G => G.place === c.P(place) && G.col === E.GATES[col]); return G ? G.plates.map(k => [PN[L.rplace[L.cr[k]]], L.cx[k], L.cy[k]]) : []; };
  c.thingAt = (place, x, y, s) => { const k = c.cell(place, x, y); s = s || L.init; for (let i = 0; i < L.n; i++) if (s[i] === k) return L.ents[i]; return null; };
  c.crateOf = place => L.ents.find(e => e.kind === 'room' && L.rplace[e.inner] === c.P(place));
  c.markers = place => L.ents.filter(e => e.kind === 'lvl' && L.rplace[L.cr[L.init[e.i]]] === c.P(place)).map(e => ({ i: e.i, id: e.stage, x: L.cx[L.init[e.i]], y: L.cy[L.init[e.i]] }));
  /* ---- moving: arrows, w (wait), and X = Shift+R outside a stage, which reinstalls the place Claude is in. v7, v8 and
     v9 ship as one bundle (src/game.js): X in any of them reinstalls all three, the room Claude is in first. */
  c.start = E.travel(L, L.init, 0);                                  // the player's Claude on the title screen at (6,1)
  c.bundle = Object.keys(WB.VLAYOUT).map(v => c.P('v' + v));
  c.reinstall = (s, p) => {
    if (p == null) p = E.focusOf(L, s);
    let t = E.reinstall(L, s, p); if (c.bundle.includes(p)) for (const q of c.bundle) if (q !== p) t = E.reinstall(L, t, q);
    return t;
  };
  c.home = (s, who) => { const i = c.id(who), x = L.aux[i]; return s[i] === L.init[i] && (x < 0 || s[x] === L.init[x]); };   // as installed, shove and facing too
  c.step = (s, a, ev) => a === 'X' ? c.reinstall(s) : E.step(L, s, a, ev);
  c.try = (s, moves) => { const list = Array.isArray(moves) ? moves : moves.split(''); for (let k = 0; k < list.length; k++) { const ns = c.step(s, list[k]); if (!ns) return { s, ok: false, at: k }; s = ns; } return { s, ok: true }; };
  c.run = (s, moves) => { const r = c.try(s, moves); if (!r.ok) throw new Error('blocked at input ' + (r.at + 1) + ' of ' + moves + ': ' + c.words(r.s)); return r.s; };
  c.words = s => ['YOU', 'SLIP', 'IS', 'TEXT', 'Claude'].map(w => w + ' ' + c.where(s, w)).join(', ');
  c.ev = (s, a) => { const ev = { moves: [] }, ns = c.step(s, a, ev); return { ns, ev }; };
  c.denied = (s, a) => { const ev = { moves: [] }; E.step(L, s, a, ev); return !!(ev.denied && ev.denied.length); };   // the 429
  // the places a thing passes through during one input, in order (where it started included)
  c.trail = (ev, who) => { const i = c.id(who), out = []; ev.moves.filter(m => m.i === i).forEach(m => { [m.from, m.to].forEach(k => { const p = PN[L.rplace[L.cr[k]]]; if (out[out.length - 1] !== p) out.push(p); }); }); return out; };
  // the directions in which a thing entered any of the given cells of a place during one input
  c.arrivals = (ev, who, place, cells) => { const i = c.id(who), ks = cells.map(q => c.cell(place, q[0], q[1])); return ev.moves.filter(m => m.i === i && ks.includes(m.to) && m.from !== m.to).map(m => L.cr[m.from] !== L.cr[m.to] ? 'door' : L.cy[m.from] === L.cy[m.to] ? (L.cx[m.from] > L.cx[m.to] ? 'l' : 'r') : (L.cy[m.from] > L.cy[m.to] ? 'u' : 'd')); };
  // one input of the chain: the j-th of leg k (both counted from 1), as {s, a, ns, ev}
  c.input = (k, j) => { const s = c.run(c.after(k - 1), META[k - 1][0].slice(0, j - 1)), a = META[k - 1][0][j - 1], r = c.ev(s, a); if (!r.ns) throw new Error('input ' + j + ' of leg ' + k + ' is blocked'); return { s, a, ns: r.ns, ev: r.ev }; };
  // every cell of a row of a place is bedrock or holds a stage marker
  c.solidRow = (place, y) => { const R = c.room(place); for (let x = 0; x < R.w; x++) { const k = R.off + y * R.w + x; if (!L.stat[k] && !L.ents.some(e => e.kind === 'lvl' && L.init[e.i] === k)) return false; } return true; };
  /* ---- v9: the courier recipe, from Claude on v9 (0,1) and TEXT anywhere in its bob: walk to (4,1); wait while TEXT
     is on the crossing (5,1); step to (5,1), then (6,1); wait until TEXT drops into (5,1); shove it west */
  c.recipe = s => {
    const seq = []; const go = a => { s = c.run(s, a); seq.push(a); };
    if (!c.at(s, 'Claude', 'v9', 0, 1)) throw new Error('the recipe starts on v9 (0,1), not ' + c.where(s, 'Claude'));
    for (let k = 0; k < 4; k++) go('r');
    for (let g = 0; c.at(s, 'TEXT', 'v9', 5, 1) && g < 8; g++) go('w');
    go('r'); go('r');
    for (let g = 0; !c.at(s, 'TEXT', 'v9', 5, 1) && g < 8; g++) go('w');
    go('l');
    return { s, moves: seq.join('') };
  };
  /* ---- the chain: legs [inputs, text, {v9}] played from the title spawn; a {v9: true} leg is played by the recipe */
  c.leg = (s, leg) => leg[2] && leg[2].v9 ? c.recipe(s).s : c.run(s, leg[0]);
  c.chainFrom = (s, legs) => { for (const leg of (legs || META)) s = c.leg(s, leg); return s; };
  const afterMemo = [c.start];
  c.after = k => { if (k > META.length) throw new Error('the chain has ' + META.length + ' legs'); for (let j = afterMemo.length; j <= k; j++) afterMemo[j] = c.leg(afterMemo[j - 1], META[j - 1]); return afterMemo[k]; };
  c.inputs = META.map(l => l[0]).join('');
  /* The order trap, replayed: YOU is knocked west before IS flies (after leg 3), so it parks on title (4,1) and gate x
     shuts behind it; then the rest of the chain is played as usual, and IS, shot with the plate empty, stops spent on
     lobby (2,3). The detour into v8 goes round by the lobby's row 2 to the west door. */
  c.trapShot = () => {
    let s = c.run(c.after(3), TRAP);
    s = c.run(s, 'lllurrdr');
    for (let k = 4; k <= 9; k++) s = c.leg(s, META[k]);
    return s;
  };
  // Claude walks into a version room's crate from the lobby, by the door on that side ('d' floor, 'l' west, 'r' east)
  c.enter = (place, side) => {
    const e = c.crateOf(place), k = L.init[e.i], x = L.cx[k], y = L.cy[k], d = { d: [0, 1, 'u'], l: [-1, 0, 'r'], r: [1, 0, 'l'], u: [0, -1, 'd'] }[side];
    const s = Int16Array.from(E.travel(L, L.init, 1)); s[L.avatar] = E.cell(L, L.cr[k], x + d[0], y + d[1]);
    const ns = E.step(L, s, d[2]); if (!ns || !c.in(ns, 'Claude', place)) throw new Error('cannot enter ' + place + ' by its ' + side + ' door');
    return ns;
  };
  /* ---- searches over Claude's moves, restricted to a set of places. Positions are keyed by what can change outside
     the stages (the stages are sealed and nothing in them moves while Claude is away). */
  const TR = [], AUX = [], tracked = new Uint8Array(L.n);
  for (let i = 0; i < L.n; i++) if (i === L.avatar || !sealed(L.ents[i].home)) { TR.push(i); tracked[i] = 1; if (L.aux[i] >= 0) AUX.push(L.aux[i]); }
  const keyOf = s => { let o = ''; for (let k = 0; k < TR.length; k++) o += String.fromCharCode(s[TR[k]] + 2); for (let k = 0; k < AUX.length; k++) o += String.fromCharCode(s[AUX[k]] + 2); return o + String.fromCharCode(s[L.fslot] + 2); };
  const autoIn = new Uint8Array(L.places.length); L.places.forEach(p => { for (let k = 0; k < E.NN; k++) if (L.fixedAll[p.i * E.NN + k] & E.AUTO) autoIn[p.i] = 1; });
  const actsOf = s => autoIn[E.focusOf(L, s)] ? 'udlrw' : 'udlr';      // the wait key exists only where something is AUTO
  c.explore = spec => {
    const places = new Set(spec.places.map(c.P)), cap = spec.cap || 2e6;
    const starts = (Array.isArray(spec.from) ? spec.from : [spec.from]).map(s0 => { const s = Int16Array.from(s0); (spec.drop || []).forEach(w => { s[c.id(w)] = -1; }); return s; });
    const seen = new Set(), states = [];
    for (const s of starts) { const k = keyOf(s); if (!seen.has(k)) { seen.add(k); states.push(s); } }
    let edges = 0;
    for (let h = 0; h < states.length; h++) {
      const s = states[h];
      for (const a of actsOf(s)) {
        const ev = { moves: [] }, ns = E.step(L, s, a, ev); if (!ns) continue; edges++;
        for (const m of ev.moves) if (!tracked[m.i]) throw new Error('a thing inside a stage moved (' + L.ents[m.i].kind + ' ' + m.i + ')');
        if (ev.erased && ev.erased.length) throw new Error('something was erased outside the stages');
        if (!places.has(E.focusOf(L, ns)) || (spec.forbid && spec.forbid(s, a, ns, ev))) continue;
        const k = keyOf(ns); if (seen.has(k)) continue; seen.add(k); states.push(ns);
        if (states.length > cap) throw new Error('search capped at ' + fmt(cap) + ' positions: ' + spec.desc);
      }
    }
    return { desc: spec.desc, n: states.length, edges, states };
  };
  const graphs = {};
  c.search = name => { if (graphs[name]) return graphs[name]; const f = SEARCHES[name]; if (!f) throw new Error('no search ' + name); const t = Date.now(), G = c.explore(f(c)); G.ms = Date.now() - t; return (graphs[name] = G); };
  /* ---- claims. Each writes down what it established, for the verdict, and returns true or false. */
  const show = s => c.words(s);
  c.note = t => { c.notes.push(t); return true; };
  c.built = (ok, what) => { c.notes.push((ok ? '' : 'NOT TRUE: ') + 'in the built world, ' + what); return !!ok; };
  c.played = (ok, what) => { c.notes.push((ok ? '' : 'NOT TRUE: ') + 'replayed on the engine, ' + what); return !!ok; };
  const inG = G => fmt(G.n) + ' positions reachable in ' + G.desc;
  c.none = (G, pred, what) => { const bad = G.states.find(pred); c.notes.push(bad ? 'NOT TRUE: a position reachable in ' + G.desc + ' has ' + what + ': ' + show(bad) : 'none of the ' + inG(G) + ' has ' + what); return !bad; };
  c.some = (G, pred, what) => { const k = G.states.filter(pred).length; c.notes.push(k ? fmt(k) + ' of the ' + inG(G) + ' have ' + what : 'NOT TRUE: none of the ' + inG(G) + ' has ' + what); return k > 0; };
  c.every = (G, pred, what) => { const bad = G.states.find(s => !pred(s)); c.notes.push(bad ? 'NOT TRUE: not every position reachable in ' + G.desc + ' has ' + what + ': ' + show(bad) : 'all ' + inG(G) + ' have ' + what); return !bad; };
  // a statement about every move from every reachable position (moves that leave the search's places included)
  c.moves = (G, pred, what) => {
    let m = 0, bad = null;
    for (const s of G.states) { for (const a of actsOf(s)) { const ev = { moves: [] }, ns = E.step(L, s, a, ev); if (!ns) continue; m++; if (!bad && !pred(s, a, ns, ev)) bad = { s, a, ns }; } if (bad) break; }
    c.notes.push(bad ? 'NOT TRUE: ' + what + ' fails on the move ' + bad.a.toUpperCase() + ' from ' + show(bad.s) + ' to ' + show(bad.ns) : 'on every one of the ' + fmt(m) + ' moves from the ' + inG(G) + ', ' + what);
    return !bad;
  };
  // the menu slots the walking crate can knock (the crate bumps into the marker and stays put), over a title search
  c.knocks = G => {
    const menu = c.markers('title'), got = new Set(), crate = c.ID.crate;
    for (const s of G.states) for (const a of 'udlr') {
      const k = s[crate], x = L.cx[k] + E.DX[a], y = L.cy[k] + E.DY[a], m = menu.find(q => q.x === x && q.y === y); if (!m || got.has(m.id)) continue;
      const ns = E.step(L, s, a); if (!ns || ns[crate] === s[crate]) got.add(m.id);
    }
    return { menu: menu.map(q => q.id), got: menu.map(q => q.id).filter(id => got.has(id)) };
  };
  // the word census: every word tile whose home is not a sealed stage, as "TEXT place (x,y)"
  c.census = () => L.ents.filter(e => e.kind === 'tok' && !sealed(e.home)).map(e => e.text + ' ' + c.where(L.init, e.i));
  /* ---- drawing a room of the built world, in the map legend of the deduction key */
  c.board = (place, s) => {
    s = s || L.init; const R = c.room(place), d = R.doors, rows = [];
    for (let y = 0; y < R.h; y++) {
      let row = '';
      for (let x = 0; x < R.w; x++) {
        const k = R.off + y * R.w + x; let ch = L.stat[k] ? (L.wallc[k] === 2 ? '=' : '#') : ' ';
        if (L.plate[k]) ch = ' abc'[L.groups[L.plate[k] - 1].col]; if (L.gate[k]) ch = ' xyz'[L.groups[L.gate[k] - 1].col];
        for (let i = 0; i < L.n; i++) if (s[i] === k) { const e = L.ents[i]; ch = i === L.avatar ? '@' : e.kind === 'tok' ? TOK(e.text) : e.kind === 'lvl' ? '#' : e.kind === 'room' ? String(e.inner % 10) : e.kind === 'crate' ? '$' : '?'; }
        row += ch;
      }
      rows.push((d.l === y ? '>' : '|') + row + (d.r === y ? '<' : '|'));
    }
    const bar = col => ' ' + Array.from({ length: R.w }, (_, x) => x === col ? 'v' : '-').join('') + ' ';
    return bar(d.u) + '\n' + rows.join('\n') + '\n' + bar(d.d).replace('v', '^');
  };
  return c;
}

/* ------------------------------------------------------------------ the searches the checks share */
// Each starts from a position the chain (or a door) really reaches, and lets Claude walk and push freely inside the
// listed places; moves that leave them are not followed (but c.moves still checks them).
const SEARCHES = {
  titleStart: c => ({ desc: 'the title before the chain (Claude stays on the title)', from: c.start, places: ['title'] }),
  v7: c => ({ desc: 'v7 entered by its west door, words as installed (Claude stays in v7)', from: c.after(1), places: ['v7'] }),
  v7bare: c => ({ desc: 'v7 with SLIP taken out (Claude enters by its floor or west door and stays in v7)', from: [c.enter('v7', 'd'), c.enter('v7', 'l')], places: ['v7'], drop: ['SLIP'] }),
  v8early: c => ({ desc: 'v8 just after SLIP arrives, TEXT still in v9 (Claude stays in v8)', from: c.after(4), places: ['v8'] }),
  v8: c => ({ desc: 'v8 just after TEXT is posted in, Claude entering by the east door (Claude stays in v8)', from: c.run(c.after(8), 'l'), places: ['v8'] }),
  v8west: c => ({ desc: 'v8 entered by its west door with TEXT IS SLIP standing in column 6 (moves that break it left out; Claude stays in v8)',
    from: c.run(c.after(9), 'rrulldr'), places: ['v8'], forbid: (s, a, ns) => !c.spelled(ns, 'v8', 'TEXT', 'SLIP') }),
  v9floor: c => ({ desc: 'v9 entered by its floor door (Claude stays in v9)', from: c.enter('v9', 'd'), places: ['v9'] }),
  courier: c => ({ desc: 'v9 and the lobby, from TEXT stopped on lobby (4,3) with Claude in the corridor', from: c.run(c.after(7), 'lllll'), places: ['v9', 'lobby'] }),
  rail: c => ({ desc: 'the title, the lobby and v7 just after the shot (IS on title (4,1), YOU on plate a, Claude at v7 (8,1))', from: c.after(11), places: ['title', 'lobby', 'v7'] }),
  title: c => ({ desc: 'the title after the chain (QUEST IS YOU; Claude stays on the title)', from: c.after(c.META.length), places: ['title'] }),
};
const noWordPushed = c => (s, a, ns, ev) => ev.moves.some(m => c.L.isTok[m.i] && (m.pushed || c.L.rplace[c.L.cr[m.to]] !== c.L.ents[m.i].home));
for (let v = 1; v <= 12; v++) SEARCHES['floor' + v] = c => ({ desc: 'v' + v + ' entered by its floor door, no word pushed or carried off (Claude stays in v' + v + ')', from: c.enter('v' + v, 'd'), places: ['v' + v], forbid: noWordPushed(c) });

/* ------------------------------------------------------------------ invariants: what must stay true for the chain to work */
const TRAP = 'dlldllurul';                                           // after leg 3: YOU knocked off the plate, up, and west
const INVARIANTS = [
  { h: 'Census: outside the sealed stages the only words are CLAUDE \'S QUEST on the title, YOU and SLIP in v7, IS in v8 and TEXT in v9.',
    check: c => c.built(c.census().slice().sort().join(', ') === ["CLAUDE title (1,1)", "'S title (2,1)", 'QUEST title (3,1)', 'YOU v7 (3,1)', 'SLIP v7 (6,1)', 'IS v8 (6,1)', 'TEXT v9 (5,0)'].sort().join(', '), 'the word tiles outside the sealed stages are ' + c.census().join(', ')) },
  { h: 'The rail lines up: the lobby door is on the row of the v7…v12 crates; v7 has west and east doors on row 1, v8 a west door on row 1 and an east door on row 0, v9 a west door on row 1.',
    check: c => {
      const lobby = c.room('lobby'), rows = [7, 8, 9, 10, 11, 12].map(v => c.L.cy[c.L.init[c.crateOf('v' + v).i]]);
      const d7 = c.room('v7').doors, d8 = c.room('v8').doors, d9 = c.room('v9').doors;
      return c.built(rows.every(y => y === lobby.doors.l), 'the lobby door is on row ' + lobby.doors.l + ' and the v7…v12 crates stand on rows ' + rows.join(',')) &&
        c.built(d7.l === 1 && d7.r === 1 && d8.l === 1 && d8.r === 0 && d9.l === 1, 'v7 doors west ' + d7.l + ' / east ' + d7.r + ', v8 west ' + d8.l + ' / east ' + d8.r + ', v9 west ' + d9.l) &&
        c.built(c.at(c.start, 'Claude', 'title', 6, 1) && c.L.cx[c.L.init[c.ID.crate]] === 7 && c.L.cy[c.L.init[c.ID.crate]] === 1, 'the lobby lets out on title (6,1), beside the QUEST crate at (7,1)');
    } },
  { h: 'Campaign: every stage marker in every version room can be knocked from its floor door without pushing a word.',
    check: c => {
      const bad = [], cells = [];
      for (let v = 1; v <= 12; v++) {
        const G = c.search('floor' + v), reach = new Set(G.states.map(s => s[c.L.avatar])), R = c.room('v' + v); cells.push(reach.size);
        for (const m of c.markers('v' + v)) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const x = m.x + dx, y = m.y + dy; return x >= 0 && y >= 0 && x < R.w && y < R.h && reach.has(c.cell('v' + v, x, y)); })) bad.push(m.id);
      }
      return c.note((bad.length ? 'NOT TRUE: markers out of reach: ' + bad.join(' ') + '; ' : '') + 'from each floor door, with no word pushed or carried off, Claude reaches ' + cells.join(', ') + ' cells of v1…v12, and stands beside every one of their ' + [...Array(12).keys()].reduce((a, k) => a + c.markers('v' + (k + 1)).length, 0) + ' markers') && !bad.length;
    } },
  { h: 'From the floor, TEXT never leaves its shaft.',
    check: c => c.none(c.search('v9floor'), s => !(c.in(s, 'TEXT', 'v9') && c.col(s, 'TEXT') === 5), 'TEXT outside column 5') },
  { h: 'With no brake word, YOU never reaches plate a.',
    check: c => c.none(c.search('v7bare'), s => c.at(s, 'YOU', 'v7', 5, 2), 'YOU on plate a (5,2)') },
  { h: 'The chain: played from the title spawn, it ends with QUEST IS YOU on the title, and one more input walks the crate.',
    check: c => {
      const s = c.after(c.META.length), t = c.step(s, 'd');
      return c.played(c.questIsYou(s) && c.sentencesIn(s, 'title').join() === 'QUEST IS YOU', 'the ' + c.inputs.length + ' inputs end with IS on ' + c.where(s, 'IS') + ' and YOU on ' + c.where(s, 'YOU') + ', and the title reads ' + c.sentencesIn(s, 'title').join(', ')) &&
        c.played(!!t && c.at(t, 'Claude', 'title', 6, 2) && c.at(t, 'crate', 'title', 7, 2), 'one more DOWN moves Claude to ' + (t ? c.where(t, 'Claude') : '?') + ' and the QUEST crate to ' + (t ? c.where(t, 'crate') : '?'));
    } },
  { h: 'After the chain, the walking crate can knock every menu slot on the title, and no walk breaks the sentence; the same holds with a sixth menu entry (0.0).',
    check: c => {
      const G = c.search('title'), k = c.knocks(G);
      let ok = c.note('the crate can knock ' + k.got.join(' ') + ' of the menu ' + k.menu.join(' ')) && k.got.length === k.menu.length;
      ok = c.every(G, s => c.questIsYou(s), 'QUEST IS YOU') && ok;
      if (!c.STAGES.some(st => st.id === '0.0')) {                  // 0.0 NEW GAME is not in yet: try a stand-in sixth entry
        const s01 = c.STAGES.find(st => st.id === '0.1');
        const c6 = context(c.STAGES.concat([Object.assign({}, s01, { id: '0.0' })]), c.PHASES, c.META), G6 = c6.search('title'), k6 = c6.knocks(G6);
        ok = c.note('with a stand-in 0.0 (six entries), the crate can knock ' + k6.got.join(' ') + ' of ' + k6.menu.join(' ') + ' over ' + fmt(G6.n) + ' title positions') && k6.got.length === k6.menu.length && ok;
        ok = G6.states.every(s => c6.questIsYou(s)) && ok;
      }
      return ok;
    } },
  { h: 'The order trap can be undone: one Shift+R in v7, v8 or v9 sends YOU, SLIP, IS and TEXT home, IS with its shove, and the chain finishes from v7’s west door. Shift+R in the lobby and on the title is not enough.',
    check: c => {
      const t = c.trapShot();
      const trapped = c.played(c.at(t, 'YOU', 'title', 4, 1) && c.at(t, 'IS', 'lobby', 2, 3) && c.quota(t, 'IS') === 0, 'knocking YOU west before IS flies parks it on ' + c.where(t, 'YOU') + ', and IS, shot with the plate empty, stops spent on ' + c.where(t, 'IS'));
      // the wrong recovery: Shift+R in the lobby and on the title; SLIP stays in v8, so YOU has no brake and jams at the shut gate
      let w = c.run(t, ['r', 'u', 'r', 'r', 'X']); w = c.run(w, ['d', 'd', 'l', 'X', 'r', 'r']); w = c.run(w, 'rrr');
      const wrong = c.played(c.at(w, 'YOU', 'v7', 7, 1) && c.in(w, 'SLIP', 'v8'), 'Shift+R in the lobby and on the title leaves SLIP in v8, and YOU knocked east jams at ' + c.where(w, 'YOU'));
      // the right one: Shift+R where Claude stands, in v8, puts the bundle back as shipped; out by the floor door and
      // round to v7's west door; then the chain from leg 2
      let r = c.run(t, 'X');
      const home = ['YOU', 'SLIP', 'IS', 'TEXT'].every(w => c.home(r, w)) && c.at(r, 'Claude', 'v8', 4, 4);
      r = c.run(r, 'dlllur'); const back = c.at(r, 'Claude', 'v7', 0, 1);
      r = c.chainFrom(r, c.META.slice(1));
      const right = c.played(home && back && c.questIsYou(r) && c.at(r, 'Claude', 'title', 6, 1), 'one Shift+R in v8 puts YOU, SLIP, IS and TEXT back as installed, IS with its shove; DLLLUR walks out by the floor door and into v7’s west door, and legs 2 to ' + c.META.length + ' then end with QUEST IS YOU');
      return trapped && wrong && right;
    } },
  { h: 'IS fired with plate a empty is undone the same way. Shift+R in the lobby brings IS home with its shove and TEXT IS SLIP stands again, but YOU never gets back onto the plate; one Shift+R in v7, v8 or v9 does it.',
    check: c => {
      // legs 1-9; knock YOU east off the plate from v7 (4,2); round to v8 (7,1) and fire; out by the east door; Shift+R in the lobby
      let s = c.run(c.after(9), 'rrdllluuu' + 'r' + 'lddd' + 'rrrul' + 'dl' + 'l');
      const fired = c.played(c.at(s, 'YOU', 'v7', 6, 2) && c.at(s, 'IS', 'lobby', 2, 3) && c.quota(s, 'IS') === 0, 'YOU knocked east off the plate stops on ' + c.where(s, 'YOU') + ', and IS fired then stops spent on ' + c.where(s, 'IS'));
      s = c.run(s, 'rrur' + 'X');
      const back = c.played(c.home(s, 'IS') && c.spelled(s, 'v8', 'TEXT', 'SLIP'), 'Shift+R in the lobby puts IS back on v8 (6,1) with its shove, and TEXT IS SLIP stands again');
      const stuck = c.none(c.explore({ desc: 'the lobby and v7 after that, TEXT, IS and SLIP in v8 (Claude stays in the lobby and v7)', from: s, places: ['lobby', 'v7'] }), x => c.at(x, 'YOU', 'v7', 5, 2), 'YOU on plate a (5,2)');
      // the way out: into v7 by its west door, Shift+R there, back to the door, and the chain from leg 2
      let r = c.run(s, 'ddr' + 'X');
      const home = ['YOU', 'SLIP', 'IS', 'TEXT'].every(w => c.home(r, w));
      r = c.chainFrom(c.run(r, 'lllluu'), c.META.slice(1));
      const right = c.played(home && c.questIsYou(r), 'one Shift+R in v7 then puts the four words back as installed, and LLLLUU and legs 2 to ' + c.META.length + ' end with QUEST IS YOU');
      return fired && back && stuck && right;
    } },
  { h: 'The v9 recipe works from all five phases of TEXT\'s bob, with at most one wait, and posts TEXT into v8 (8,0).',
    check: c => {
      // Claude waits on v9 (0,1) to walk TEXT through its bob: the install phase, then a cycle of four
      let s = c.after(6); const out = [], phase = x => c.where(x, 'TEXT') + ' ' + c.facing(x, 'TEXT'), seen = []; let ok = true;
      for (let k = 0; k < 5; k++) {
        seen.push(phase(s));
        const r = c.recipe(s), t = c.run(r.s, c.META[7][0]);
        ok = ok && (r.moves === 'rrrrrrl' || r.moves === 'rrrrwrrl') && c.at(t, 'TEXT', 'v8', 8, 0) && c.at(t, 'Claude', 'lobby', 4, 3);
        out.push(c.where(s, 'TEXT').replace('v9 ', '') + ' facing ' + c.facing(s, 'TEXT') + ': ' + r.moves.toUpperCase());
        s = c.step(s, 'w');
      }
      const all = new Set(seen).size === 5 && seen.slice(1).includes(phase(s));   // five phases, and waiting only repeats them
      return c.played(ok && all, 'from each of the five phases of the bob (' + out.join('; ') + '), the recipe and six steps west post TEXT into v8 (8,0) with Claude on lobby (4,3)');
    } },
  { h: 'Backstop: v7, v8 and v9 ship as one bundle. One Shift+R in any of them sends YOU, SLIP, IS and TEXT home with their shoves and facings, from the trap, after the shot and at the end of the chain, and sets nothing down on Claude. After the shot it takes IS out of the socket along with YOU, so it is no shortcut to row 1.',
    check: c => {
      const from = [['the trap', c.trapShot()], ['just after the shot', c.after(10)], ['Claude back in v7 after the shot', c.after(11)], ['the end of the chain', c.after(c.META.length)]];
      const bad = [];
      for (const [what, s0] of from) for (const p of c.bundle) {
        const s = c.reinstall(s0, p), me = s[c.L.avatar];
        if (!['YOU', 'SLIP', 'IS', 'TEXT'].every(w => c.home(s, w)) || c.L.ents.some((e, i) => i !== c.L.avatar && s[i] === me)) bad.push(c.pname(p) + ' from ' + what + ': ' + c.words(s));
      }
      return c.played(!bad.length, bad.length ? 'a reinstall misses: ' + bad.join('; ') : 'from ' + from.map(f => f[0]).join(', ') + ', reinstalling any one of ' + c.bundle.map(c.pname).join(', ') + ' puts the four words back as installed, and no thing shares Claude’s cell');
    } },
];

/* ------------------------------------------------------------------ running and remembering */
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sha = t => crypto.createHash('sha1').update(t).digest('hex').slice(0, 16);
const CACHE = path.join(__dirname, 'proofs', 'meta.json');

/* Every check of the key and every invariant: [{h, p, ok, v, ms, remembered}]. opts: {force, quiet, trace} */
function prove(opts) {
  opts = opts || {};
  const IDX = require('./worlds/index.js'), { STAGES, PHASES, META, WORLDS } = IDX;
  const KEY = WORLDS.map(w => w.metaKey).filter(Boolean)[0] || { steps: [] };
  const log = opts.quiet ? () => {} : console.log;
  const bare = STAGES.map(st => { const t = Object.assign({}, st); delete t.name; delete t.note; return t; });
  const base = read('src/engine.js') + read('src/world.js') + JSON.stringify(bare) + JSON.stringify(META.map(l => [l[0], l[2] || null])) + fs.readFileSync(__filename, 'utf8');
  const cache = !opts.force && fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
  const keep = {}, t0 = Date.now();
  let c = null, ok = true;
  const ctx = () => { if (!c) c = context(STAGES, PHASES, META); return c; };
  const one = (h, text, fn) => {
    const sig = sha(base + '|' + text), old = cache[sig];
    if (old && old.ok) { keep[sig] = old; return Object.assign({ remembered: true }, old); }
    const t = Date.now(); let r, v;
    try { const cx = ctx(); cx.notes = []; r = fn(cx); v = cx.notes.join('; '); } catch (err) { r = false; v = 'check threw: ' + (err && err.stack || err); }
    const out = { ok: r === true || !!(r && r.ok === true), v: v || '(the check wrote down nothing)', ms: Date.now() - t };
    keep[sig] = out; return out;
  };
  if (!META.length) { log('no hidden chain (no world exports meta)'); return { ok: false, steps: [], invariants: [], META, KEY }; }
  log('Air Mail — the hidden chain, ' + META.map(l => l[0]).join('').length + ' inputs in ' + META.length + ' legs, checked in the real world');
  const steps = KEY.steps.map((st, i) => {
    const r = one(st.h, 'step|' + st.check, cx => new Function('c', '"use strict"; return (' + st.check + ');')(cx));
    if (!r.ok) ok = false;
    log('   ' + (r.ok ? 'ok  ' : 'FAIL') + ' ' + (i + 1) + '. ' + st.h + '\n        ' + r.v + (r.remembered ? '  [remembered]' : '  [' + (r.ms / 1000).toFixed(1) + 's]'));
    return Object.assign({ h: st.h, p: st.p }, r);
  });
  log('   invariants');
  const invariants = INVARIANTS.map(inv => {
    const r = one(inv.h, 'inv|' + inv.check.toString(), inv.check);
    if (!r.ok) ok = false;
    log('   ' + (r.ok ? 'ok  ' : 'FAIL') + '    ' + inv.h + '\n        ' + r.v + (r.remembered ? '  [remembered]' : '  [' + (r.ms / 1000).toFixed(1) + 's]'));
    return Object.assign({ h: inv.h }, r);
  });
  if (!KEY.steps.length) { ok = false; log('   FAIL  the chain has no deduction key (metaKey)'); }
  if (opts.trace) { const cx = ctx(); let s = cx.start; META.forEach((l, k) => { s = cx.leg(s, l); log('   leg ' + (k + 1) + ' ' + l[0].toUpperCase().padEnd(13) + cx.words(s)); }); }
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, JSON.stringify(keep, null, 1));
  log('   ' + (ok ? 'PROVED' : 'NOT PROVED') + ' (' + steps.length + ' deductions, ' + invariants.length + ' invariants) in ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
  return { ok, steps, invariants, META, KEY, text: WORLDS.map(w => w.metaText).filter(Boolean).join(' ') };
}

/* The rooms of the chain, drawn for the documents: the title, v7, v8 and v9 as installed, each with its notes. */
function boards() {
  const { STAGES, PHASES, META } = require('./worlds/index.js'), c = context(STAGES, PHASES, META), L = c.L;
  const rules = place => { const p = c.P(place), out = []; for (let k = 0; k < E.NN; k++) for (const [name, bit] of Object.entries(E.PROP)) if (L.fixedAll[p * E.NN + k] & bit) if (!(E.NOUNS[k] === 'TEXT' && name === 'PUSH')) out.push(E.NOUNS[k] + ' IS ' + name); return out.join(' · '); };
  const marks = place => c.markers(place).map(m => (WB.MENU[m.id] ? m.id + ' ' + WB.MENU[m.id] : m.id) + ' (' + m.x + ',' + m.y + ')').join(' · ');
  const words = (place, s) => L.ents.filter(e => e.kind === 'tok' && c.in(s, e.i, place)).map(e => '`' + TOK(e.text) + '` ' + e.text).join(', ');
  const crateAt = place => { const k = L.init[c.crateOf(place).i]; return '(' + L.cx[k] + ',' + L.cy[k] + ')'; };
  const out = [];
  out.push({ head: 'The title screen', map: c.board('title', c.start), notes: [
    'Claude (`@`) at the spawn, (6,1). `1` is the QUEST crate; inside it, the lobby has its door in its west wall on row ' + c.room('lobby').doors.l + ', and the crates of v7, v8 and v9 stand on lobby ' + ['v7', 'v8', 'v9'].map(crateAt).join(', '),
    'Words: ' + words('title', c.start), 'Menu (`#`, solid): ' + marks('title'), 'Rules in force: ' + rules('title')] });
  for (const v of [7, 8, 9]) {
    const p = 'v' + v, extra = [];
    if (v === 8) extra.push('IS can be shoved once');
    if (v === 9) extra.push('TEXT starts facing down');
    out.push({ head: 'v' + v + ' ' + PHASES[v].name, map: c.board(p), notes: ['Inside the crate at lobby ' + crateAt(p), 'Words: ' + words(p, L.init), 'Stage markers (`#`, solid): ' + marks(p),
      'Rules in force: ' + rules(p) + (extra.length ? ' · ' + extra.join(' · ') : '')] });
  }
  return out;
}

module.exports = { prove, boards, context, SEARCHES, INVARIANTS };
if (require.main === module) {
  const args = process.argv.slice(2);
  const r = prove({ force: args.includes('--force'), trace: args.includes('--trace') });
  process.exitCode = r.ok ? 0 : 1;
}
