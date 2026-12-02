// tune stage 4.2: try crate starts / one extra wall; rank by solution length
const { E, show } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const G = [['CRATE', 'PUSH'], ['WALL', 'STOP']];
const base = ['==@       ', 'CIY       ', 'BI   #  # ', '     .### ', '    ###.  '];
const free = []; base.forEach((r, y) => r.split('').forEach((ch, x) => { if (ch === ' ' && !(x === 2)) free.push([x, y]); }));
const out = [];
const put = (m, x, y, ch) => { m[y] = m[y].slice(0, x) + ch + m[y].slice(x + 1); };
for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) for (let w = -1; w < free.length; w++) {
  if (w === i || w === j) continue;
  if (w >= 0 && (w % 3 !== (+process.env.WMOD || 0))) continue;
  const m = base.slice(); put(m, free[i][0], free[i][1], '$'); put(m, free[j][0], free[j][1], '$'); if (w >= 0) put(m, free[w][0], free[w][1], '#');
  const L = E.compile({ id: 'x', rules: G, rooms: [{ map: m }] });
  const r = solve(L, { max: 120000 }); if (!r.solved || r.path.length < 30) continue;
  out.push({ len: r.path.length, m, path: r.path, n: r.n });
}
out.sort((a, b) => b.len - a.len);
for (const o of out.slice(0, 12)) console.log(o.len, o.n, '\n' + o.m.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length);
