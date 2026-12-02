// Design tool: LEARN stages on corridor mazes (where restarts actually matter). Rank by restarts needed.
const { E, show, mk } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const NX = +process.argv[2] || 4, NY = +process.argv[3] || 3, ND = +process.argv[4] || 2, NC = +process.argv[5] || 1, TRIES = +process.argv[6] || 300, SEED = +process.argv[7] || 1;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const W = NX * 2 - 1, H = NY * 2 - 1, N = W * H; const out = [];
const minResets = L => { for (let k = 0; k <= 4; k++) { const r = solve(L, { flags0: 0, flag: (f, s, a) => a === 'x' ? f + 1 : f, forbid: (s, a, ns, f) => a === 'x' && f >= k, max: 200000 }); if (r.capped) return null; if (r.solved) return { k, r }; } return null; };
for (let t = 0; t < TRIES; t++) {
  const g = new Array(N).fill('#');
  // random spanning tree on nodes
  const vis = new Set([0]); g[0] = ' '; const nodes = [[0, 0]];
  while (vis.size < NX * NY) { const [x, y] = nodes[Math.floor(rnd() * nodes.length)]; const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)]; const nx = x + d[0], ny = y + d[1]; if (nx < 0 || ny < 0 || nx >= NX || ny >= NY || vis.has(ny * NX + nx)) continue; vis.add(ny * NX + nx); nodes.push([nx, ny]); g[(2 * ny) * W + 2 * nx] = ' '; g[(2 * y + d[1]) * W + 2 * x + d[0]] = ' '; }
  const extra = Math.floor(rnd() * (+process.env.EXTRA || 3)); for (let k = 0; k < extra; k++) { const c = Math.floor(rnd() * N); const x = c % W, y = (c / W) | 0; if ((x + y) % 2 === 1) g[c] = ' '; }
  const free = () => { let c, n = 0; do { c = Math.floor(rnd() * N); if (++n > 500) return -1; } while (g[c] !== ' '); return c; };
  const put = ch => { const c = free(); if (c >= 0) g[c] = ch; };
  put('@'); for (let k = 0; k < ND; k++) put('&'); for (let k = 0; k < NC; k++) put(rnd() < (+process.env.PONG || 0.5) ? '*' : '$');
  const ng = ND + g.filter(c => c === '$').length; for (let k = 0; k < ng; k++) put('.');
  const map = []; for (let y = 0; y < H; y++) map.push(g.slice(y * W, y * W + W).join(''));
  let L; try { L = mk({ reset: true, rooms: [{ map }] }); } catch (e) { continue; }
  const m = minResets(L); if (!m || m.k < (+process.env.MINR || 2)) continue;
  out.push({ k: m.k, len: m.r.path.length, path: m.r.path, map, n: m.r.n, p: pushes(L, m.r.path) });
}
out.sort((a, b) => b.k - a.k || b.p - a.p);
for (const o of out.slice(0, +process.argv[8] || 8)) console.log('resets', o.k, 'moves', o.len, 'pushes', o.p, 'states', o.n, '\n' + o.map.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length, 'candidates');
