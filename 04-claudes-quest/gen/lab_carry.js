// Design tool: ESCALATE stage "Claude carries Claude": one Claude outside pushing a room-crate, one inside it.
const { E, show } = require('./util.js'); const { solve, pushes } = require('./solve.js');
const TRIES = +process.argv[2] || 500, SEED = +process.argv[3] || 1, OW = +process.env.OW || 6, OH = +process.env.OH || 4, IW = +process.env.IW || 3, IH = +process.env.IH || 3;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const B = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP']]; const out = [];
const grid = (w, h) => { const g = []; for (let y = 0; y < h; y++) g.push(new Array(w).fill(' ')); return g; };
for (let t = 0; t < TRIES; t++) {
  const o = grid(OW, OH), n = grid(IW, IH);
  const put = (g, ch) => { for (let k = 0; k < 200; k++) { const x = Math.floor(rnd() * g[0].length), y = Math.floor(rnd() * g.length); if (g[y][x] === ' ') { g[y][x] = ch; return true; } } return false; };
  const nwo = Math.floor(rnd() * 4), nwi = Math.floor(rnd() * 2); for (let k = 0; k < nwo; k++) put(o, '='); for (let k = 0; k < nwi; k++) put(n, '=');
  put(o, '@'); put(o, '1'); put(o, '.'); put(n, '@'); put(n, '$'); put(n, '.');
  if (rnd() < (+process.env.OC || 0.5)) { put(o, '$'); put(rnd() < 0.5 ? o : n, '.'); }
  const doors = {}; for (const d of 'udlr') if (rnd() < 0.45) doors[d] = Math.floor(rnd() * ((d === 'u' || d === 'd') ? IW : IH));
  if (!Object.keys(doors).length) continue;
  // door cells must be floor
  let bad = false; for (const d in doors) { const c = doors[d]; const ch = d === 'u' ? n[0][c] : d === 'd' ? n[IH - 1][c] : d === 'l' ? n[c][0] : n[c][IW - 1]; if (ch === '=') bad = true; } if (bad) continue;
  let L; try { L = E.compile({ id: 'x', rules: B, rooms: [{ map: o.map(r => r.join('')) }, { map: n.map(r => r.join('')), doors }] }); } catch (e) { continue; }
  const r = solve(L, { max: +process.env.MAX || 60000 }); if (!r.solved || r.path.length < (+process.env.MINL || 14)) continue;
  let s = L.init, jumps = 0; for (const a of r.path) { const ev = { moves: [] }; s = E.step(L, s, a, ev); for (const m of ev.moves) if (L.cr[m.from] !== L.cr[m.to]) jumps++; }
  out.push({ len: r.path.length, path: r.path, o: o.map(r => r.join('')), n: n.map(r => r.join('')), doors, st: r.n, p: pushes(L, r.path), jumps });
}
out.sort((a, b) => b.jumps * 4 + b.len - (a.jumps * 4 + a.len));
for (const c of out.slice(0, +process.argv[4] || 8)) console.log('moves', c.len, 'pushes', c.p, 'jumps', c.jumps, 'states', c.st, JSON.stringify(c.doors), '\n' + c.o.map(r => '  "' + r + '",').join('\n') + '\n  --\n' + c.n.map(r => '  "' + r + '",').join('\n') + '\n  ' + c.path);
console.log(out.length, 'candidates');
