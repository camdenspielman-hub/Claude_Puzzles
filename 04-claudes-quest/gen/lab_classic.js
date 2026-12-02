// Design tool: for a random wall layout and goal set, pull crates backwards from the solved position
// to find the start that needs the most pushes. Prints candidates for hand selection.
const W = +process.argv[2] || 6, H = +process.argv[3] || 5, NB = +process.argv[4] || 3, TRIES = +process.argv[5] || 400, SEED = +process.argv[6] || 1;
let seed = SEED; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = W * H, D = [[0, -1], [0, 1], [-1, 0], [1, 0]];
function gen() {
  const wall = new Uint8Array(N); const nw = 2 + Math.floor(rnd() * (+process.env.NW || 6));
  for (let k = 0; k < nw; k++) { const c = Math.floor(rnd() * N); wall[c] = 1; if (process.env.SYM) { const x = c % W, y = (c / W) | 0; wall[y * W + (W - 1 - x)] = 1; } }
  const free = []; for (let i = 0; i < N; i++) if (!wall[i]) free.push(i);
  // connected?
  const seen = new Uint8Array(N); const st = [free[0]]; seen[free[0]] = 1; let cnt = 1;
  while (st.length) { const c = st.pop(), x = c % W, y = (c / W) | 0; for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (wall[n] || seen[n]) continue; seen[n] = 1; cnt++; st.push(n); } }
  if (cnt !== free.length) return null;
  let goals = [];
  if (process.env.CLUSTER) { const g = free[Math.floor(rnd() * free.length)], hz = rnd() < 0.5; for (let k = 0; k < NB; k++) { const c = hz ? g + k : g + k * W; if (c >= N || wall[c] || (hz && ((c / W) | 0) !== ((g / W) | 0))) return null; goals.push(c); } }
  else while (goals.length < NB) { const g = free[Math.floor(rnd() * free.length)]; if (!goals.includes(g)) goals.push(g); }
  goals.sort((a, b) => a - b);
  return { wall, goals };
}
function region(wall, boxes, p) { // returns Uint8Array reach
  const occ = new Uint8Array(N); for (const b of boxes) occ[b] = 1;
  const seen = new Uint8Array(N); const st = [p]; seen[p] = 1;
  while (st.length) { const c = st.pop(), x = c % W, y = (c / W) | 0; for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (wall[n] || occ[n] || seen[n]) continue; seen[n] = 1; st.push(n); } }
  return seen;
}
function far(lv) {
  const { wall, goals } = lv; const key = (b, p) => b.join(',') + '|' + p;
  const canon = (b, p) => { const r = region(wall, b, p); for (let i = 0; i < N; i++) if (r[i]) return i; };
  const seen = new Map(); let q = [], best = null, bestOG = null;
  // start: boxes on goals, player in any region
  const b0 = goals.slice(); const regs = new Set();
  for (let i = 0; i < N; i++) if (!wall[i] && !b0.includes(i)) regs.add(canon(b0, i));
  for (const p of regs) { seen.set(key(b0, p), 0); q.push([b0, p, 0]); }
  for (let h = 0; h < q.length; h++) {
    const [b, p, d] = q[h]; const reach = region(wall, b, p); best = q[h];
    if (process.env.ONGOAL) { const og = b.filter(z => goals.includes(z)).length; if (og >= +process.env.ONGOAL && og < NB) bestOG = q[h]; }
    if (q.length > 400000) return null;
    for (let bi = 0; bi < b.length; bi++) {
      const c = b[bi], x = c % W, y = (c / W) | 0;
      for (const [dx, dy] of D) { // pull box toward (x+dx,y+dy): player stands there, steps to (x+2dx,y+2dy)
        const px = x + dx, py = y + dy, qx = x + 2 * dx, qy = y + 2 * dy;
        if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
        const pc = py * W + px, qc = qy * W + qx;
        if (wall[pc] || wall[qc] || b.includes(pc) || b.includes(qc) || !reach[pc]) continue;
        const nb = b.slice(); nb[bi] = pc; nb.sort((a, z) => a - z);
        const np = canon(nb, qc), k = key(nb, np);
        if (seen.has(k)) continue; seen.set(k, d + 1); q.push([nb, np, d + 1]);
      }
    }
  }
  if (process.env.ONGOAL) { if (!bestOG) return null; best = bestOG; }
  return { boxes: best[0], p: best[1], pushes: best[2], n: q.length };
}
const out = [];
for (let t = 0; t < TRIES; t++) {
  const lv = gen(); if (!lv) continue; const r = far(lv); if (!r || r.pushes < 8) continue;
  const rows = []; for (let y = 0; y < H; y++) { let s = ''; for (let x = 0; x < W; x++) { const c = y * W + x; const g = lv.goals.includes(c), b = r.boxes.includes(c); s += lv.wall[c] ? '#' : b ? (g ? '*' : '$') : c === r.p ? (g ? '+' : '@') : g ? '.' : ' '; } rows.push(s); }
  out.push({ pushes: r.pushes, n: r.n, rows, onGoal: r.boxes.filter(b => lv.goals.includes(b)).length });
}
out.sort((a, b) => b.pushes - a.pushes);
for (const o of out.slice(0, +process.argv[7] || 12)) console.log(o.pushes, 'pushes', o.n, 'states', 'startOnGoal', o.onGoal, '\n' + o.rows.map(r => '  "' + r + '",').join('\n'));
