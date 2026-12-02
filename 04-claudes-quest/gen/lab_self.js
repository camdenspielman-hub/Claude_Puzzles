// Design tool: DESCEND stages where the room contains its own crate. Pockets are sealed from the main floor
// and can only be reached through the doors, i.e. through the little copy of the room.
const { E, show } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const TRIES = +process.argv[2] || 500, SEED = +process.argv[3] || 1, NC = +process.env.NC || 2, MW = +process.env.MW || 3, PW = +process.env.PW || 2, H = +process.env.H || 5;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const B = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP']];
const W = PW + 1 + MW + 1 + PW; const out = [];
for (let t = 0; t < TRIES; t++) {
  const g = []; for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < W; x++) row.push((x === PW || x === PW + MW + 1) ? '=' : ' '); g.push(row); }
  const inMain = (x) => x > PW && x < PW + MW + 1;
  // carve pockets smaller
  for (let k = 0; k < (+process.env.FILL || 6); k++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); if (!inMain(x)) g[y][x] = '='; }
  for (let k = 0; k < (+process.env.MWALL || 1); k++) { if (rnd() < 0.5) { const x = PW + 1 + Math.floor(rnd() * MW), y = Math.floor(rnd() * H); g[y][x] = '='; } }
  const dl = Math.floor(rnd() * H), dr = Math.floor(rnd() * H); if (g[dl][0] !== ' ' || g[dr][W - 1] !== ' ') continue;
  const freeAny = (pred) => { for (let n = 0; n < 300; n++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); if (g[y][x] === ' ' && pred(x)) return [x, y]; } return null; };
  const put = (ch, pred) => { const p = freeAny(pred); if (!p) return false; g[p[1]][p[0]] = ch; return true; };
  if (!put('@', inMain) || !put('0', inMain)) continue;
  let ok = true; for (let k = 0; k < NC; k++) ok = ok && put('$', x => rnd() < 0.7 ? inMain(x) : true); for (let k = 0; k < NC + 1; k++) ok = ok && put('.', x => rnd() < (+process.env.PG || 0.6) ? !inMain(x) : true); if (!ok) continue;
  const map = g.map(r => r.join(''));
  const L = E.compile({ id: 'x', rules: B, rooms: [{ map, doors: { l: dl, r: dr } }] });
  const r = solve(L, { max: 300000 }); if (!r.solved) continue;
  // count portal crossings
  let s = L.init, jumps = 0; for (const a of r.path) { const ev = { moves: [] }; s = E.step(L, s, a, ev); for (const m of ev.moves) if (Math.abs(L.cx[m.from] - L.cx[m.to]) + Math.abs(L.cy[m.from] - L.cy[m.to]) > 1) jumps++; }
  if (jumps < (+process.env.MINJ || 4)) continue;
  out.push({ len: r.path.length, path: r.path, map, n: r.n, p: pushes(L, r.path), jumps, dl, dr });
}
out.sort((a, b) => b.jumps * 3 + b.len - (a.jumps * 3 + a.len));
for (const o of out.slice(0, +process.argv[4] || 8)) console.log('moves', o.len, 'pushes', o.p, 'jumps', o.jumps, 'states', o.n, 'doors l:' + o.dl + ' r:' + o.dr, '\n' + o.map.map(r => '  "' + r + '",').join('\n') + '\n  ' + o.path);
console.log(out.length, 'candidates');
