// Solve every stage from scratch and print shortest solutions (sanity check of the world files).
//   node gen/solve_all.js [w06 | 6.2 ...]
const E = require('../src/engine.js'); const { STAGES, worldOf } = require('./worlds/index.js'); const { solve, pushes } = require('./solve.js');
const want = process.argv.slice(2);
for (const st of STAGES) { if (want.length && want.indexOf(st.id) < 0 && want.indexOf(worldOf[st.id]) < 0) continue; const L = E.compile(st); const t0 = Date.now(); const r = solve(L, { max: 8e6 }); console.log(st.id.padEnd(5), (st.name || '').padEnd(26), r.solved ? ('inputs ' + String(r.path.length).padStart(3) + '  positions ' + String(r.n).padStart(8) + ' ' + String(Date.now() - t0).padStart(6) + 'ms  ' + r.path) : (r.capped ? 'CAPPED ' : 'UNSOLVED ') + r.n); }
