// Proof helpers for the deduction key. Every claim in the key is one of these searches over the stage's
// complete state graph, using the same engine the game runs on.
//
// Predicates over a move take (s, a, ns, ev): the position before, the input, the position after, and the engine's
// record of the move (ev.moves = [{i, from, to, pushed, by, auto}], ev.erased, ev.denied, ...).
// c.on('slide', 'erase') is such a predicate: true when the move has any of those events (names in gen/events.js).
const E = require('../src/engine.js'); const { solve } = require('./solve.js'); const { events } = require('./events.js');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function ctx(st) {
  const L = E.compile(st), N = E.NOUN, c = { L, E, st };
  const MAX = +process.env.MAX || 3e7;
  const S = (o) => Object.assign({ max: MAX, stopAtWin: true, events: true }, o);
  /* ---- reading positions */
  c.cell = (x, y, room) => E.cell(L, room || 0, x, y);
  c.xy = cell => cell < 0 ? [-1, -1, -1] : [L.cx[cell], L.cy[cell], L.cr[cell]];
  c.thing = (x, y, room) => { const k = c.cell(x, y, room); for (let i = 0; i < L.n; i++) if (L.init[i] === k) return i; throw new Error('nothing at ' + x + ',' + y); };
  c.kind = k => L.ents.filter(e => e.kind === k).map(e => e.i);
  c.word = t => L.ents.filter(e => e.kind === 'tok' && e.text === t).map(e => e.i);
  c.has = (s, noun, prop) => !!(E.propsOf(L, s)[N[noun]] & E.PROP[prop]);
  c.rule = (s, noun, prop) => E.sentences(L, s).some(z => z.noun === noun && z.prop === prop);
  c.at = (s, x, y, room) => { const k = c.cell(x, y, room), out = []; for (let i = 0; i < L.n; i++) if (s[i] === k) out.push(i); return out; };
  c.kindAt = (s, kind, x, y, room) => c.at(s, x, y, room).some(i => L.ents[i].kind === kind);
  c.pos = (s, i) => c.xy(s[i]);
  c.is = (s, i, x, y, room) => s[i] === c.cell(x, y, room);
  c.alive = (s, i) => s[i] >= 0;
  c.room = (s, i) => s[i] < 0 ? -1 : L.cr[s[i]];
  c.moved = (s, ns, i) => s[i] !== ns[i];
  c.quota = (s, i) => E.quota(L, s, i);
  c.facing = (s, i) => E.DIRS[E.facing(L, s, i)];
  c.open = (s, col) => { const g = E.gates(L, s); for (let k = 0; k < L.groups.length; k++) if (L.groups[k].col === (E.PLATES[col] || E.GATES[col] || col)) return !!g[k + 1]; return false; };
  // things shoved in a move. With the event record this is exact; without it, "moved and is not YOU" (fine where nothing is AUTO or SLIP).
  c.pushed = (s, a, ns, ev) => { if (a === 'x') return []; if (ev && ev.moves) return Array.from(new Set(ev.moves.filter(m => m.pushed).map(m => m.i))); const p = E.propsAll(L, s), out = []; for (let i = 0; i < L.n; i++) if (s[i] !== ns[i] && !(p[i] & E.YOU)) out.push(i); return out; };
  c.events = (s, a, ns, ev) => events(L, s, a, ns, ev);
  c.on = (...names) => (s, a, ns, x, y) => { const ev = (y && y.moves) ? y : x, e = events(L, s, a, ns, ev); return names.some(n => e.has(n)); };
  c.erased = (ev, i) => !!(ev && ev.erased && ev.erased.some(z => i === undefined || z.i === i));
  c.fmt = fmt;

  /* ---- proofs */
  /* shortest solution */
  c.shortest = () => { if (!c._sh) c._sh = solve(L, { max: MAX }); return c._sh; };
  /* every solution must use a deleted transition  <=>  with it deleted, no solution */
  c.without = (forbid, extra) => { const r = solve(L, S(Object.assign({ forbid: (s, a, ns, f, ev) => forbid(s, a, ns, ev, f) }, extra || {}))); return { ok: !r.solved && !r.capped, n: r.n, capped: !!r.capped, path: r.path, say: 'with that removed, an exhaustive search of ' + fmt(r.n) + ' positions finds no solution' }; };
  /* still solvable with the transition deleted */
  c.still = (forbid, extra) => { const r = solve(L, S(Object.assign({ forbid: (s, a, ns, f, ev) => forbid(s, a, ns, ev, f) }, extra || {}))); return { ok: !!r.solved, n: r.n, path: r.path, say: 'with that removed the stage is still solvable (' + (r.path || '').length + ' inputs)' }; };
  /* a statement about every move between every pair of reachable positions */
  c.always = (pred) => {
    let edges = 0, bad = 0, firstBad = null;
    const r = solve(L, S({ goal: () => false, forbid: (s, a, ns, f, ev) => { edges++; if (!pred(s, a, ns, ev)) { bad++; if (!firstBad) firstBad = { s, a, ns }; } return false; } }));
    return { ok: bad === 0 && !r.capped, n: r.n, edges, bad, firstBad, say: 'checked on every one of the ' + fmt(edges) + ' possible moves between the ' + fmt(r.n) + ' reachable positions' };
  };
  /* c.before(isA, isB): every solution does B before A first happens. B is forbidden until A has happened; if nothing then wins, B had to come first. */
  c.before = (isA, isB) => { const r = solve(L, S({ flags0: 0, flag: (f, s, a, ns, ev) => f || (isA(s, a, ns, ev) ? 1 : 0), forbid: (s, a, ns, f, ev) => !f && !isA(s, a, ns, ev) && isB(s, a, ns, ev) })); return { ok: !r.solved && !r.capped, n: r.n, say: 'forbidding the second before the first leaves no solution (' + fmt(r.n) + ' positions searched)' }; };
  /* fewest occurrences of an event in any solution */
  c.fewest = (isEv, k) => {
    const run = lim => solve(L, S({ flags0: 0, flag: (f, s, a, ns, ev) => f + (isEv(s, a, ns, ev) ? 1 : 0), forbid: (s, a, ns, f, ev) => isEv(s, a, ns, ev) && f >= lim }));
    const lo = k > 0 ? run(k - 1) : { solved: false, n: 0 }, hi = run(k);
    return { ok: !lo.solved && !lo.capped && hi.solved, n: lo.n, path: hi.path, say: (k > 0 ? 'allowing only ' + (k - 1) + ' leaves no solution (' + fmt(lo.n) + ' positions searched); ' : '') + 'allowing ' + k + ' is enough' };
  };
  /* no solution ends in a position with this property */
  c.neverEnds = (pred) => { const r = solve(L, S({ goal: s => E.won(L, s) && pred(s) })); return { ok: !r.solved && !r.capped, n: r.n, say: 'no winning position of that kind is reachable (' + fmt(r.n) + ' positions searched)' }; };
  c.canEnd = (pred) => { const r = solve(L, S({ goal: s => E.won(L, s) && pred(s) })); return { ok: !!r.solved, n: r.n, path: r.path, say: 'a winning position of that kind is reachable' }; };
  /* the whole graph, with edges, for dead-position claims.  skip: inputs left out (e.g. 'x' for "...unless you restart") */
  c.graph = (noReset) => {
    const tag = noReset ? '_gn' : '_g'; if (c[tag]) return c[tag];
    const acts = noReset ? L.actions.filter(a => a !== 'x') : L.actions;
    const seen = new Map(), states = [L.init], from = [], to = []; seen.set(E.key(L, L.init), 0);
    for (let h = 0; h < states.length; h++) { const s = states[h]; if (E.won(L, s)) continue; for (const a of acts) { const ns = E.step(L, s, a); if (!ns) continue; const k = E.key(L, ns); let id = seen.get(k); if (id === undefined) { id = states.length; seen.set(k, id); states.push(ns); } from.push(h); to.push(id); } if (states.length > 6e6) throw new Error('graph too large'); }
    // backward reachability from winning positions
    const n = states.length, deg = new Int32Array(n + 1); for (let e = 0; e < to.length; e++) deg[to[e] + 1]++; for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
    const fill = deg.slice(0, n), rev = new Int32Array(to.length); for (let e = 0; e < to.length; e++) rev[fill[to[e]]++] = from[e];
    const alive = new Uint8Array(n), q = []; for (let i = 0; i < n; i++) if (E.won(L, states[i])) { alive[i] = 1; q.push(i); }
    for (let h = 0; h < q.length; h++) { const v = q[h]; for (let e = deg[v]; e < deg[v + 1]; e++) { const u = rev[e]; if (!alive[u]) { alive[u] = 1; q.push(u); } } }
    return (c[tag] = { states, alive, n, edges: to.length });
  };
  /* every reachable position with this property is lost (no win can follow). noReset: "...unless you restart" */
  c.dead = (pred, noReset) => { const g = c.graph(noReset); let hits = 0, bad = 0; for (let i = 0; i < g.n; i++) if (pred(g.states[i])) { hits++; if (g.alive[i]) bad++; } return { ok: hits > 0 && bad === 0, n: g.n, hits, bad, say: 'of the ' + fmt(g.n) + ' positions reachable' + (noReset ? ' without restarting' : '') + ', ' + fmt(hits) + ' have this property and none of them can still be won' + (noReset ? ' without a restart' : '') }; };
  /* the exact set of positions (by predicate) that can still be won */
  c.aliveWhere = (pred, noReset) => { const g = c.graph(noReset); let hits = 0, live = 0; for (let i = 0; i < g.n; i++) if (pred(g.states[i])) { hits++; if (g.alive[i]) live++; } return { hits, live, n: g.n }; };
  /* some position with this property can be reached / none can */
  c.reachable = (pred, extra) => { const r = solve(L, S(Object.assign({ goal: pred }, extra || {}))); return { ok: !!r.solved, n: r.n, path: r.path, say: 'such a position is reachable (' + (r.path || '').length + ' inputs)' }; };
  c.unreachable = (pred, extra) => { const r = solve(L, S(Object.assign({ goal: pred }, extra || {}))); return { ok: !r.solved && !r.capped, n: r.n, path: r.path, say: 'no such position occurs anywhere among the ' + fmt(r.n) + ' reachable positions' }; };
  /* combine several results */
  c.all = (rs, say) => ({ ok: rs.every(r => r.ok), n: rs.reduce((a, r) => a + (r.n || 0), 0), say: say || rs.map(r => r.say).join('; '), parts: rs });
  /* every shove available from position `from` if you may walk but not shove: [{i, a}] */
  c.offers = (from) => { const seen = new Set(), q = [from || L.init], out = new Map(); seen.add(E.key(L, q[0]));
    for (let h = 0; h < q.length; h++) for (const a of L.actions) { if (a === 'x') continue; const ev = { moves: [] }, ns = E.step(L, q[h], a, ev); if (!ns) continue; const p = c.pushed(q[h], a, ns, ev); if (p.length) { out.set(p[0] + a, { i: p[0], a }); continue; } const k = E.key(L, ns); if (!seen.has(k)) { seen.add(k); q.push(ns); } }
    return { list: Array.from(out.values()), walked: q.length }; };
  c.replay = (moves, from) => { const r = E.run(L, moves, from); return { ok: r.ok && r.won, end: r.s, say: 'replayed on the engine: ' + moves.length + ' inputs, every one legal, final position wins' }; };
  /* the same stage with something changed (e.g. a quota lifted): returns a fresh context */
  c.variant = edit => { const t = JSON.parse(JSON.stringify(st)); edit(t); return ctx(t); };
  return c;
}
module.exports = { ctx, fmt };
