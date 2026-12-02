// Design tool: random AGENTS stages (every Claude moves together). Rank by solution length.
const { E, show, mk } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const W = +process.argv[2] || 7, H = +process.argv[3] || 5, NA = +process.argv[4] || 2, NC = +process.argv[5] || 2, TRIES = +process.argv[6] || 300, SEED = +process.argv[7] || 1;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = W * H; const out = [];
for (let t = 0; t < TRIES; t++) {
  const g = new Array(N).fill(' '); const nw = 3 + Math.floor(rnd() * (+process.env.NW || 8));
  for (let k = 0; k < nw; k++) g[Math.floor(rnd() * N)] = '#';
  const free = () => { let c; do c = Math.floor(rnd() * N); while (g[c] !== ' '); return c; };
  for (let k = 0; k < NA; k++) g[free()] = '@'; for (let k = 0; k < NC; k++) g[free()] = '$'; for (let k = 0; k < NC; k++) g[free()] = '.';
  const map = []; for (let y = 0; y < H; y++) map.push(g.slice(y * W, y * W + W).join(''));
  const L = mk({ rooms: [{ map }] }); const r = solve(L, { max: 400000 }); if (!r.solved) continue;
  const p = pushes(L, r.path); if (p < (+process.env.MINP || 8)) continue;
  out.push({ len: r.path.length, path: r.path, map, n: r.n, p });
}
out.sort((a, b) => b.len - a.len);
for (const o of out.slice(0, +process.argv[8] || 8)) console.log('moves', o.len, 'pushes', o.p, 'states', o.n, '\n' + o.map.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length, 'candidates');
