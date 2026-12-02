// Design tool: random LEARN stages (disks survive restart). Rank by resets needed, then length.
const { E, show, mk } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const W = +process.argv[2] || 6, H = +process.argv[3] || 5, ND = +process.argv[4] || 1, NC = +process.argv[5] || 2, TRIES = +process.argv[6] || 300, SEED = +process.argv[7] || 1;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = W * H; const out = [];
const minResets = L => { for (let k = 0; k <= 4; k++) { const r = solve(L, { flags0: 0, flag: (f, s, a) => a === 'x' ? f + 1 : f, forbid: (s, a, ns, f) => a === 'x' && f >= k, max: 300000 }); if (r.capped) return null; if (r.solved) return { k, r }; } return null; };
for (let t = 0; t < TRIES; t++) {
  const g = new Array(N).fill(' '); const nw = 3 + Math.floor(rnd() * (+process.env.NW || 7));
  for (let k = 0; k < nw; k++) g[Math.floor(rnd() * N)] = '#';
  const free = () => { let c; do c = Math.floor(rnd() * N); while (g[c] !== ' '); return c; };
  g[free()] = '@'; for (let k = 0; k < ND; k++) g[free()] = '&'; for (let k = 0; k < NC; k++) g[free()] = '$'; for (let k = 0; k < ND + NC; k++) g[free()] = '.';
  const map = []; for (let y = 0; y < H; y++) map.push(g.slice(y * W, y * W + W).join(''));
  const L = mk({ reset: true, rooms: [{ map }] }); const m = minResets(L); if (!m || m.k < (+process.env.MINR || 2)) continue;
  out.push({ k: m.k, len: m.r.path.length, path: m.r.path, map, n: m.r.n, p: pushes(L, m.r.path) });
}
out.sort((a, b) => b.k - a.k || b.p - a.p);
for (const o of out.slice(0, +process.argv[8] || 8)) console.log('resets', o.k, 'moves', o.len, 'pushes', o.p, 'states', o.n, '\n' + o.map.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length, 'candidates');
