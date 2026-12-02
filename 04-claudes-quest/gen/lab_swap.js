// Design tool for 6.0 "Trading places": fixed 1-row outer corridor, enumerate every 3x3 inner room.
const { E } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const B = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP']];
const OUT = process.env.OUT ? process.env.OUT.split('/') : ['.  @1 '];
const res = [];
const cells = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) cells.push([x, y]);
const NW = +process.env.NW || 0;
function* walls(k, start) { if (k === 0) { yield []; return; } for (let i = start; i < 9; i++) for (const rest of walls(k - 1, i + 1)) yield [i].concat(rest); }
for (let nw = 0; nw <= NW; nw++) for (const ws of walls(nw, 0))
for (let c = 0; c < 9; c++) for (let b = -1; b < 9; b++) for (let t = -1; t < 9; t++) {
  if ((b < 0) !== (t < 0)) continue; if (b >= 0 && (b === c || b === t)) continue;
  if (ws.includes(c) || ws.includes(b) || ws.includes(t)) continue; if (ws.includes(3) || ws.includes(5)) continue;
  const g = [[' ', ' ', ' '], [' ', ' ', ' '], [' ', ' ', ' ']];
  for (const w of ws) g[cells[w][1]][cells[w][0]] = '=';
  if (t >= 0) g[cells[t][1]][cells[t][0]] = '.';
  if (b >= 0) g[cells[b][1]][cells[b][0]] = '$';
  g[cells[c][1]][cells[c][0]] = (t === c) ? '+' : '@';
  const map = g.map(r => r.join(''));
  let L; try { L = E.compile({ id: 'x', rules: B, rooms: [{ map: OUT }, { map, doors: { l: 1, r: 1 } }] }); } catch (e) { continue; }
  const r = solve(L, { max: 2e5 }); if (!r.solved) continue;
  res.push({ len: r.path.length, n: r.n, map, path: r.path, p: pushes(L, r.path) });
}
res.sort((a, b) => b.len - a.len);
for (const c of res.slice(0, +process.argv[2] || 12)) console.log('moves', c.len, 'pushes', c.p, 'states', c.n, JSON.stringify(c.map), c.path);
console.log(res.length, 'solvable');
