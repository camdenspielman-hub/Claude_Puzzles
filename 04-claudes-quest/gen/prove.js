// Proof helpers for the deduction key. Every claim in the key is one of these searches over the stage's
// complete state graph, using the same engine the game runs on.
const E = require('../src/engine.js'); const { solve } = require('./solve.js');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function ctx(st) {
  const L = E.compile(st), N = E.NOUN, c = { L, E, st };
  c.cell = (x, y, room) => E.cell(L, room || 0, x, y);
  c.xy = cell => [L.cx[cell], L.cy[cell], L.cr[cell]];
  c.thing = (x, y, room) => { const k = c.cell(x, y, room); for (let i = 0; i < L.n; i++) if (L.init[i] === k) return i; throw new Error('nothing at ' + x + ',' + y); };
  c.kind = k => L.ents.filter(e => e.kind === k).map(e => e.i);
  c.has = (s, noun, prop) => !!(E.propsOf(L, s)[N[noun]] & E.PROP[prop]);
  c.rule = (s, noun, prop) => E.sentences(L, s).some(z => z.noun === noun && z.prop === prop);
  c.at = (s, x, y, room) => { const k = c.cell(x, y, room), out = []; for (let i = 0; i < L.n; i++) if (s[i] === k) out.push(i); return out; };
  c.kindAt = (s, kind, x, y, room) => c.at(s, x, y, room).some(i => L.ents[i].kind === kind);
  c.pos = (s, i) => c.xy(s[i]);
  c.moved = (s, ns, i) => s[i] !== ns[i];
  // a push of thing i: returns [fromCell, toCell] or null. (In a move, anything that changes cell without being YOU was pushed.)
  c.pushed = (s, a, ns) => { if (a === 'x') return []; const p = E.propsOf(L, s), out = []; for (let i = 0; i < L.n; i++) if (s[i] !== ns[i] && !(p[L.ents[i].noun] & E.YOU)) out.push(i); return out; };
  const MAX = +process.env.MAX || 3e7;

  /* shortest solution */
  c.shortest = () => { if (!c._sh) c._sh = solve(L, { max: MAX }); return c._sh; };
  /* every solution must use a deleted transition  <=>  with it deleted, no solution */
  c.without = (forbid, extra) => { const r = solve(L, Object.assign({ max: MAX, stopAtWin: true, forbid }, extra || {})); return { ok: !r.solved && !r.capped, n: r.n, capped: !!r.capped, say: 'with that removed, an exhaustive search of ' + fmt(r.n) + ' positions finds no solution' }; };
  /* still solvable with the transition deleted */
  c.still = (forbid, extra) => { const r = solve(L, Object.assign({ max: MAX, stopAtWin: true, forbid }, extra || {})); return { ok: !!r.solved, n: r.n, path: r.path, say: 'with that removed the stage is still solvable (' + (r.path || '').length + ' inputs)' }; };
  /* a statement about every move between every pair of reachable positions */
  c.always = (pred) => {
    let edges = 0, bad = 0, firstBad = null;
    const r = solve(L, { max: MAX, stopAtWin: true, goal: () => false, forbid: (s, a, ns) => { edges++; if (!pred(s, a, ns)) { bad++; if (!firstBad) firstBad = { s, a, ns }; } return false; } });
    return { ok: bad === 0 && !r.capped, n: r.n, edges, bad, firstBad, say: 'checked on every one of the ' + fmt(edges) + ' possible moves between the ' + fmt(r.n) + ' reachable positions' };
  };
  /* A before B: forbid B until A has happened */
  c.before = (isA, isB) => { const r = solve(L, { max: MAX, stopAtWin: true, flags0: 0, flag: (f, s, a, ns) => f || (isA(s, a, ns) ? 1 : 0), forbid: (s, a, ns, f) => !f && !isA(s, a, ns) && isB(s, a, ns) }); return { ok: !r.solved && !r.capped, n: r.n, say: 'forbidding the second before the first leaves no solution (' + fmt(r.n) + ' positions searched)' }; };
  /* fewest occurrences of an event in any solution */
  c.fewest = (isEv, k) => {
    const run = lim => solve(L, { max: MAX, stopAtWin: true, flags0: 0, flag: (f, s, a, ns) => f + (isEv(s, a, ns) ? 1 : 0), forbid: (s, a, ns, f) => isEv(s, a, ns) && f >= lim });
    const lo = k > 0 ? run(k - 1) : { solved: false, n: 0 }, hi = run(k);
    return { ok: !lo.solved && !lo.capped && hi.solved, n: lo.n, path: hi.path, say: (k > 0 ? 'allowing only ' + (k - 1) + ' leaves no solution (' + fmt(lo.n) + ' positions searched); ' : '') + 'allowing ' + k + ' is enough' };
  };
  /* no solution ends in a position with this property */
  c.neverEnds = (pred) => { const r = solve(L, { max: MAX, stopAtWin: true, goal: s => E.won(L, s) && pred(s) }); return { ok: !r.solved && !r.capped, n: r.n, say: 'no winning position of that kind is reachable (' + fmt(r.n) + ' positions searched)' }; };
  c.canEnd = (pred) => { const r = solve(L, { max: MAX, stopAtWin: true, goal: s => E.won(L, s) && pred(s) }); return { ok: !!r.solved, n: r.n, path: r.path, say: 'a winning position of that kind is reachable' }; };
  /* the whole graph, with edges, for dead-position claims */
  c.graph = (noReset) => {
    const tag = noReset ? '_gn' : '_g'; if (c[tag]) return c[tag];
    const acts = noReset ? L.actions.filter(a => a !== 'x') : L.actions;
    const seen = new Map(), states = [L.init], from = [], to = []; seen.set(E.key(L, L.init), 0);
    for (let h = 0; h < states.length; h++) { const s = states[h]; if (E.won(L, s)) continue; for (const a of acts) { const ns = E.step(L, s, a); if (!ns) continue; const k = E.key(L, ns); let id = seen.get(k); if (id === undefined) { id = states.length; seen.set(k, id); states.push(ns); } from.push(h); to.push(id); } if (states.length > 4e6) throw new Error('graph too large'); }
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
  /* some position with this property can be reached / none can (flags allowed) */
  c.reachable = (pred, extra) => { const r = solve(L, Object.assign({ max: MAX, stopAtWin: true, goal: pred }, extra || {})); return { ok: !!r.solved, n: r.n, path: r.path, say: 'such a position is reachable (' + (r.path || '').length + ' inputs)' }; };
  c.unreachable = (pred, extra) => { const r = solve(L, Object.assign({ max: MAX, stopAtWin: true, goal: pred }, extra || {})); return { ok: !r.solved && !r.capped, n: r.n, path: r.path, say: 'no such position occurs anywhere among the ' + fmt(r.n) + ' reachable positions' }; };
  /* combine several results */
  c.all = (rs, say) => ({ ok: rs.every(r => r.ok), n: rs.reduce((a, r) => a + (r.n || 0), 0), say: say || rs.map(r => r.say).join('; '), parts: rs });
  /* every push available from position `from` if you may walk but not push: [{i, a, at}] */
  c.offers = (from) => { const seen = new Set(), q = [from || L.init], out = new Map(); seen.add(E.key(L, q[0]));
    for (let h = 0; h < q.length; h++) for (const a of L.actions) { if (a === 'x') continue; const ns = E.step(L, q[h], a); if (!ns) continue; const p = c.pushed(q[h], a, ns); if (p.length) { out.set(p[0] + a, { i: p[0], a }); continue; } const k = E.key(L, ns); if (!seen.has(k)) { seen.add(k); q.push(ns); } }
    return { list: Array.from(out.values()), walked: q.length }; };
  c.replay = moves => { const r = E.run(L, moves); return { ok: r.ok && r.won, say: 'replayed on the engine: ' + moves.length + ' inputs, every one legal, final position wins' }; };
  c.fmt = fmt;
  return c;
}
module.exports = { ctx, fmt };
