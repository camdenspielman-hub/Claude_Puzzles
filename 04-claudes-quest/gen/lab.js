// Design lab. Solves candidate stages and reports what their shortest solutions lean on.
//   node gen/lab.js <file.js> [ids...] [--trace] [--max N] [--quick] [--graph]
// <file.js> exports an array of stage specs (the format of src/levels.js), or {STAGES}.
// For each stage: the shortest solution, its event profile, and for every event in that profile whether the stage
// can still be solved with that event forbidden ("NEEDED" = no solution at all without it).
const path = require('path');
const E = require('../src/engine.js'); const { solve } = require('./solve.js'); const { events, profile } = require('./events.js'); const { show } = require('./util.js');
const args = process.argv.slice(2), flags = new Set(args.filter(a => a.startsWith('--') && !/^--max/.test(a)));
const MAX = +(args.find((a, i) => args[i - 1] === '--max') || 3e6);
const pos = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--max');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function analyse(st, o) {
  o = o || {}; const max = o.max || MAX;
  const L = E.compile(st), t0 = Date.now(), r = solve(L, { max });
  const out = { id: st.id, L, solved: !!r.solved, capped: !!r.capped, n: r.n, ms: Date.now() - t0 };
  if (!r.solved) return out;
  out.path = r.path; out.len = r.path.length; out.profile = profile(L, r.path);
  if (o.quick) return out;
  out.needs = {};
  for (const name of Object.keys(out.profile)) {
    if (name === 'push' && !L.hasAuto) continue;                    // nothing is ever solved without a shove
    const q = solve(L, { max, stopAtWin: true, events: true, forbid: (s, a, ns, f, ev) => events(L, s, a, ns, ev).has(name) });
    out.needs[name] = q.solved ? q.path.length : q.capped ? '?' : 0;
  }
  if (st.rooms.some(r => r.quota)) {                                 // does any quota bind?
    const free = JSON.parse(JSON.stringify(st)); free.rooms.forEach(r => { delete r.quota; });
    const q = solve(E.compile(free), { max }); out.freeLen = q.solved ? q.path.length : null;
  }
  return out;
}
/* size of the whole graph and how much of it is already lost */
function graph(L, max) {
  const acts = L.actions, seen = new Map(), states = [L.init], from = [], to = []; seen.set(E.key(L, L.init), 0);
  for (let h = 0; h < states.length; h++) { const s = states[h]; if (E.won(L, s)) continue; for (const a of acts) { const ns = E.step(L, s, a); if (!ns) continue; const k = E.key(L, ns); let id = seen.get(k); if (id === undefined) { id = states.length; seen.set(k, id); states.push(ns); } from.push(h); to.push(id); } if (states.length > max) return null; }
  const n = states.length, deg = new Int32Array(n + 1); for (let e = 0; e < to.length; e++) deg[to[e] + 1]++; for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const fill = deg.slice(0, n), rev = new Int32Array(to.length); for (let e = 0; e < to.length; e++) rev[fill[to[e]]++] = from[e];
  const alive = new Uint8Array(n), q = []; for (let i = 0; i < n; i++) if (E.won(L, states[i])) { alive[i] = 1; q.push(i); }
  for (let h = 0; h < q.length; h++) { const v = q[h]; for (let e = deg[v]; e < deg[v + 1]; e++) { const u = rev[e]; if (!alive[u]) { alive[u] = 1; q.push(u); } } }
  let live = 0; for (let i = 0; i < n; i++) live += alive[i];
  return { n, live, wins: q.length ? alive.reduce((a, _, i) => a + (E.won(L, states[i]) ? 1 : 0), 0) : 0 };
}
function report(st, o) {
  const A = analyse(st, o), L = A.L; let out = '';
  out += '── ' + st.id + '  ' + (st.name || '') + '\n';
  out += show(L, L.init);
  const rules = (st.rules || []).map(r => r.join(' IS ')).join(', '); if (rules) out += '  fixed: ' + rules + '\n';
  st.rooms.forEach((r, i) => { if (r.quota) out += '  quota (room ' + i + '): ' + r.quota.map(q => '(' + q[0] + ',' + q[1] + ')=' + q[2]).join(' ') + '\n'; });
  if (!A.solved) { out += '  ' + (A.capped ? 'SEARCH CAPPED at ' : 'UNSOLVABLE; positions ') + fmt(A.n) + '\n'; return { text: out, A }; }
  out += '  shortest ' + A.len + ' inputs   ' + fmt(A.n) + ' positions searched   ' + A.ms + ' ms\n  ' + A.path + '\n';
  out += '  uses: ' + Object.keys(A.profile).map(k => k + '×' + A.profile[k]).join('  ') + '\n';
  if (A.needs) out += '  forbid → ' + Object.keys(A.needs).map(k => k + ': ' + (A.needs[k] === 0 ? 'NEEDED' : A.needs[k] === '?' ? 'capped' : 'still solvable in ' + A.needs[k])).join('   ') + '\n';
  if (A.freeLen !== undefined) out += '  without quotas: ' + (A.freeLen === null ? 'unsolved' : 'shortest ' + A.freeLen) + '\n';
  if (o && o.graph) { const g = graph(L, o.max || MAX); out += g ? '  whole graph: ' + fmt(g.n) + ' positions, ' + fmt(g.n - g.live) + ' of them already lost (' + Math.round(100 * (g.n - g.live) / g.n) + '%)\n' : '  whole graph: too large\n'; }
  if (o && o.trace) { let s = L.init, k = 0; for (const a of A.path) { s = E.step(L, s, a); k++; out += '   ' + k + ' ' + a + '\n' + show(L, s).replace(/^/gm, '   '); } }
  return { text: out, A };
}
module.exports = { analyse, report, graph };
if (require.main === module) {
  if (!pos.length) { console.log('usage: node gen/lab.js <file.js> [ids...] [--trace] [--max N] [--quick] [--graph]'); process.exit(1); }
  const mod = require(path.resolve(pos[0])), list = (Array.isArray(mod) ? mod : (mod.STAGES || mod.stages)).filter(st => pos.length < 2 || pos.slice(1).indexOf(st.id) >= 0);
  for (const st of list) console.log(report(st, { trace: flags.has('--trace'), quick: flags.has('--quick'), graph: flags.has('--graph') }).text);
}
