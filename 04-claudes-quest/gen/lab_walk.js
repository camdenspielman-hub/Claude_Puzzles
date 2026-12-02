// Design tool for 4.1: a sealed chamber of crates that walk together (CRATE IS YOU). Pick ~8-12 move solutions.
const { E } = require('./util.js'); const { solve } = require('./solve.js');
const W = +process.argv[2] || 5, H = +process.argv[3] || 4, NC = +process.argv[4] || 2, TRIES = +process.argv[5] || 3000, SEED = +process.argv[6] || 1;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const out = [];
for (let t = 0; t < TRIES; t++) {
  const g = new Array(W * H).fill(' '); const nw = Math.floor(rnd() * 3);
  const free = () => { let c; do c = Math.floor(rnd() * g.length); while (g[c] !== ' '); return c; };
  for (let k = 0; k < nw; k++) g[free()] = '#'; for (let k = 0; k < NC; k++) { g[free()] = '$'; g[free()] = '.'; }
  const map = []; for (let y = 0; y < H; y++) map.push(g.slice(y * W, y * W + W).join(''));
  const L = E.compile({ id: 'x', rules: [['CRATE', 'YOU'], ['WALL', 'STOP']], rooms: [{ map }] }); const r = solve(L, { max: 100000 });
  if (!r.solved || r.path.length < (+process.env.MINL || 9)) continue; out.push({ len: r.path.length, map, path: r.path, n: r.n });
}
out.sort((a, b) => b.len - a.len);
for (const o of out.slice(0, +process.argv[7] || 10)) console.log(o.len, o.n, '\n' + o.map.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length);
