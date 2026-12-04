// Search for harder variants of a stage by random mutation, keeping the properties you ask for.
//   node gen/anneal.js <file.js> <id> [--iters 2000] [--need slide,erase] [--cap 200000] [--seed 1] [--temp 1.5]
//                      [--fix "chars"] [--walls 0|1] [--top 5] [--rooms 0,1] [--minlen N] [--maxlen N]
// Mutations: toggle a wall, move a thing to an empty cell, swap two things. '=' bedrock and `--fix` chars never move.
// A candidate must be solvable, and every event named in --need must be NEEDED (no solution with it forbidden).
// Score = shoves in the shortest solution + inputs/10 (long walks are not difficulty). Prints each new best as a map.
// Or start from nothing:  node gen/anneal.js --blank 7x5 --things '@$$..' --rules 'CRATE IS SLIP' [...]
const path = require('path');
const E = require('../src/engine.js'); const { solve } = require('./solve.js'); const { events, profile } = require('./events.js');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const pos = argv.filter((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').startsWith('--'));
const ITERS = +opt('iters', 2000), CAP = +opt('cap', 200000), NEED = (opt('need', '') || '').split(',').filter(Boolean), TEMP = +opt('temp', 1.5), TOP = +opt('top', 5);
const FIX = new Set(('=' + opt('fix', '')).split('')), WALLS = opt('walls', '1') !== '0', MINLEN = +opt('minlen', 0), MAXLEN = +opt('maxlen', 1e9);
let seed = +opt('seed', 1) >>> 0; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const BASE = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP']];

let st;
if (opt('blank')) {
  const [w, h] = opt('blank').split('x').map(Number), things = opt('things', '@$.').split('');
  const g = []; for (let y = 0; y < h; y++) g.push(new Array(w).fill(' '));
  for (const ch of things) { for (;;) { const x = ri(w), y = ri(h); if (g[y][x] === ' ') { g[y][x] = ch; break; } } }
  const extra = (opt('rules', '') || '').split(',').filter(Boolean).map(r => r.trim().split(/\s+IS\s+/));
  st = { id: 'blank', rules: BASE.concat(extra), reset: argv.indexOf('--reset') >= 0, rooms: [{ map: g.map(r => r.join('')), wrap: opt('wrap', '') || undefined }] };
} else {
  const mod = require(path.resolve(pos[0])), list = Array.isArray(mod) ? mod : (mod.STAGES || mod.stages);
  st = JSON.parse(JSON.stringify(list.find(s => s.id === pos[1]) || list[0]));
}
const ROOMS = opt('rooms') ? opt('rooms').split(',').map(Number) : st.rooms.map((_, i) => i);

function evaluate(s) {
  let L; try { L = E.compile(s); } catch (e) { return null; }
  const r = solve(L, { max: CAP }); if (!r.solved || r.path.length < MINLEN || r.path.length > MAXLEN) return null;
  const prof = profile(L, r.path);
  for (const n of NEED) if (!prof[n]) return null;
  return { L, path: r.path, n: r.n, prof, score: (prof.push || 0) + r.path.length / 10 };
}
function needed(s, ev0) {
  for (const name of NEED) { const L = ev0.L, q = solve(L, { max: CAP * 2, stopAtWin: true, events: true, forbid: (a, b, c, f, ev) => events(L, a, b, c, ev).has(name) }); if (q.solved || q.capped) return false; }
  return true;
}
function mutate(s) {
  const t = JSON.parse(JSON.stringify(s)), k = ROOMS[ri(ROOMS.length)], room = t.rooms[k], g = room.map.map(r => r.split('')), h = g.length, w = g[0].length;
  const cells = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cells.push([x, y]);
  const pick = f => { const c = cells.filter(([x, y]) => f(g[y][x])); return c.length ? c[ri(c.length)] : null; };
  const fixed = ch => FIX.has(ch);
  const retarget = (a, b) => { ['quota', 'face'].forEach(key => (room[key] || []).forEach(q => { if (q[0] === a[0] && q[1] === a[1]) { q[0] = b[0]; q[1] = b[1]; } else if (q[0] === b[0] && q[1] === b[1]) { q[0] = a[0]; q[1] = a[1]; } })); };
  const m = rnd();
  if (WALLS && m < 0.4) { const c = pick(ch => ch === ' ' || ch === '#'); if (!c) return null; g[c[1]][c[0]] = g[c[1]][c[0]] === ' ' ? '#' : ' '; }
  else if (m < 0.85) { const a = pick(ch => ch !== ' ' && ch !== '#' && !fixed(ch)), b = pick(ch => ch === ' '); if (!a || !b) return null; g[b[1]][b[0]] = g[a[1]][a[0]]; g[a[1]][a[0]] = ' '; retarget(a, b); }
  else { const a = pick(ch => ch !== ' ' && !fixed(ch)), b = pick(ch => ch !== ' ' && !fixed(ch)); if (!a || !b || (a[0] === b[0] && a[1] === b[1])) return null; const tmp = g[a[1]][a[0]]; g[a[1]][a[0]] = g[b[1]][b[0]]; g[b[1]][b[0]] = tmp; retarget(a, b); }
  room.map = g.map(r => r.join(''));
  return t;
}
const print = (s, ev) => { console.log('score ' + ev.score.toFixed(1) + '  inputs ' + ev.path.length + '  positions ' + ev.n + '  ' + Object.keys(ev.prof).map(k => k + '×' + ev.prof[k]).join(' ')); s.rooms.forEach((r, i) => { console.log((s.rooms.length > 1 ? '  room ' + i + '\n' : '') + r.map.map(row => "    '" + row + "',").join('\n') + (r.quota ? '\n    quota ' + JSON.stringify(r.quota) : '')); }); console.log('  ' + ev.path + '\n'); };

let cur = st, curEv = evaluate(st);
if (curEv && !needed(st, curEv)) curEv = null;
let tries = 0; while (!curEv && opt('blank') && tries++ < 400) { const t = mutate(cur) || cur; const e = evaluate(t); cur = t; if (e && needed(t, e)) curEv = e; }
if (!curEv) { console.log('the starting stage does not satisfy the constraints (unsolvable, or a --need event is not needed)'); process.exit(1); }
const best = [{ s: cur, ev: curEv }]; print(cur, curEv);
for (let it = 0; it < ITERS; it++) {
  const t = mutate(cur); if (!t) continue;
  const e = evaluate(t); if (!e) continue;
  const d = e.score - curEv.score, T = TEMP * (1 - it / ITERS) + 0.05;
  if (d < 0 && rnd() > Math.exp(d / T)) continue;
  if (!needed(t, e)) continue;
  cur = t; curEv = e;
  if (e.score > best[0].ev.score) { best.unshift({ s: t, ev: e }); best.length = Math.min(best.length, TOP); console.log('iter ' + it); print(t, e); }
}
console.log('done. best score ' + best[0].ev.score.toFixed(1));
