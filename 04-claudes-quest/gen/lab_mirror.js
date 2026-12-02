// Design tool: AGENTS stages where each chamber is a reflection of the first. Same keys must solve every reflection.
const { E, show, mk } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const CW = +process.argv[2] || 4, CH = +process.argv[3] || 4, FOLD = +process.argv[4] || 2, TRIES = +process.argv[5] || 300, SEED = +process.argv[6] || 1, NCR = +process.env.NCR || 1;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const out = [];
for (let t = 0; t < TRIES; t++) {
  const g = new Array(CW * CH).fill(' '); const nw = Math.floor(rnd() * (+process.env.NW || 4));
  for (let k = 0; k < nw; k++) g[Math.floor(rnd() * g.length)] = '#';
  const free = () => { let c; do c = Math.floor(rnd() * g.length); while (g[c] !== ' '); return c; };
  g[free()] = '@'; for (let k = 0; k < NCR; k++) { g[free()] = '$'; g[free()] = '.'; }
  const rows = []; for (let y = 0; y < CH; y++) rows.push(g.slice(y * CW, y * CW + CW).join(''));
  const rev = s => s.split('').reverse().join('');
  let map = rows.map(r => r + '=' + rev(r));
  if (FOLD === 4) map = map.concat(['='.repeat(CW * 2 + 1)], map.slice().reverse());
  const L = mk({ rooms: [{ map }] }); const r = solve(L, { max: +process.env.MAX || 800000 }); if (!r.solved) continue;
  const p = pushes(L, r.path); if (p < (+process.env.MINP || 4)) continue;
  out.push({ len: r.path.length, path: r.path, map, n: r.n, p });
}
out.sort((a, b) => b.len - a.len);
for (const o of out.slice(0, +process.argv[7] || 8)) console.log('moves', o.len, 'pushes', o.p, 'states', o.n, '\n' + o.map.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length, 'candidates');
