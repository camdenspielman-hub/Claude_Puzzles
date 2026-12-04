// Breadth-first search over the complete state graph of a stage.
// opts.forbid(s, a, ns, flags, ev)  -> true to delete that transition   (used to prove "every solution must ...")
// opts.flags0 / opts.flag(flags, s, a, ns, ev) -> small integer memory carried along a path (used for "A before B")
// opts.goal(s, flags) overrides the win test.  opts.max caps the search.  opts.stopAtWin: never move on from a won position.
// opts.events: hand forbid/flag the engine's event record for the move (pushes, slides, erasures, ...).
const E = require('../src/engine.js');
function solve(L, opts) {
  opts = opts || {};
  const goal = opts.goal || (s => E.won(L, s));
  const acts = opts.actions || L.actions, max = opts.max || 4e6, wantEv = !!opts.events;
  const f0 = opts.flags0 | 0;
  const seen = new Map(), states = [], prev = [], act = [], flags = [];
  const push = (s, f, p, a) => { const k = E.key(L, s) + (opts.flag ? String.fromCharCode(65 + f) : ''); if (seen.has(k)) return -1; seen.set(k, states.length); states.push(s); flags.push(f); prev.push(p); act.push(a); return states.length - 1; };
  const s0 = opts.from || L.init; push(s0, f0, -1, '');
  const pathTo = i => { let out = ''; while (prev[i] >= 0) { out = act[i] + out; i = prev[i]; } return out; };
  if (goal(s0, f0)) return { solved: true, path: '', n: 1, end: s0 };
  for (let h = 0; h < states.length; h++) {
    const s = states[h], f = flags[h];
    if (opts.stopAtWin && E.won(L, s)) continue;      // the game ends at the first winning position
    for (let k = 0; k < acts.length; k++) {
      const a = acts[k], ev = wantEv ? { moves: [] } : undefined, ns = E.step(L, s, a, ev);
      if (!ns) continue;
      if (opts.forbid && opts.forbid(s, a, ns, f, ev)) continue;
      const nf = opts.flag ? opts.flag(f, s, a, ns, ev) : f;
      const id = push(ns, nf, h, a);
      if (id < 0) continue;
      if (goal(ns, nf)) return { solved: true, path: pathTo(id), n: states.length, end: ns };
      if (states.length > max) return { solved: false, capped: true, n: states.length };
    }
  }
  return { solved: false, n: states.length, states: opts.keep ? states : null };
}
// every reachable state (for dead-state analysis)
function explore(L, opts) { return solve(L, Object.assign({}, opts, { goal: () => false, keep: true })); }
function pushes(L, path) { let s = L.init, n = 0; for (const a of path) { const ev = { moves: [] }; const ns = E.step(L, s, a, ev); if (!ns) throw new Error('illegal move'); if (ev.moves.some(m => m.pushed)) n++; s = ns; } return n; }
module.exports = { solve, explore, pushes };
