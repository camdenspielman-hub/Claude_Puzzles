// usage: node gen/lab.js '<json src>'  — solve and print
const { E, show, mk } = require('./util.js'); const { solve, pushes } = require('./solve.js');
function report(src, opts) {
  const L = mk(src); const t0 = Date.now(); const r = solve(L, opts);
  console.log(show(L));
  if (!r.solved) { console.log('UNSOLVABLE', r.n, 'states', r.capped ? '(capped)' : ''); return { L, r }; }
  console.log('moves', r.path.length, 'pushes', pushes(L, r.path), 'resets', (r.path.match(/x/g) || []).length, 'states', r.n, (Date.now() - t0) + 'ms');
  console.log(r.path);
  return { L, r };
}
function pushTrace(L, path) { // list pushes as "kind (x,y)->dir"
  let s = L.init; const out = [];
  for (const a of path) { const ev = { moves: [] }; const ns = E.step(L, s, a, ev); for (const m of ev.moves) if (m.pushed) out.push(L.ents[m.i].kind[0] + m.i + '@' + L.cx[m.from] + ',' + L.cy[m.from] + a); if (a === 'x') out.push('RESET'); s = ns; }
  return out.join(' ');
}
module.exports = { report, pushTrace };
if (require.main === module) { const src = JSON.parse(process.argv[2]); const { L, r } = report(src); if (r.solved) console.log(pushTrace(L, r.path)); }
