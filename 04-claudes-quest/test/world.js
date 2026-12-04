// The game is played in one assembled world, but every stage was proved as a level on its own.
// This replays each stage's shortest solution inside the world, move by move beside the stand-alone level,
// and requires the two to agree on where every thing is after every input.
const E = require('../src/engine.js');
const { STAGES, PHASES, K } = require('../gen/worlds/index.js');
const WB = require('../gen/world.js'), { buildWorld } = WB;

const W = buildWorld(STAGES, PHASES), L = E.compile(W.src);
let bad = 0, checked = 0, moves = 0;
const where = (LL, s, i, base) => { const c = s[i]; if (c < 0) return 'gone'; return (LL.cr[c] - base) + ':' + LL.cx[c] + ',' + LL.cy[c]; };

for (const st of STAGES) {
  const key = K[st.id]; if (!key || !key.walk) { console.log('  -- ' + st.id + ' has no walkthrough yet'); continue; }
  const sol = key.walk.map(l => l[0]).join(''), inf = W.info[st.id];
  const Li = E.compile(st);
  // stand-alone things, in order, matched with the things native to the place (the player's Claude stands in for the first @)
  const natives = []; for (let i = 0; i < L.n; i++) if (L.ents[i].home === inf.place && i !== L.avatar) natives.push(i);
  const pairs = []; let k = 0;
  for (let i = 0; i < Li.n; i++) pairs.push([i, i === Li.avatar ? L.avatar : natives[k++]]);
  if (k !== natives.length) { console.log('  !! ' + st.id + ': thing count differs'); bad++; continue; }
  let s = E.travel(L, st.id === '1.0' ? L.init : E.reinstall(L, L.init, inf.place), inf.place), si = Li.init, ok = !!s, at = -1;
  if (s) s = WB.faceSpawn(L, W, s, st.id);
  if (ok) for (let m = 0; m < sol.length; m++) {
    const a = sol[m], ni = E.step(Li, si, a), nw = E.step(L, s, a);
    if (!ni || !nw) { ok = false; at = m; break; }
    si = ni; s = a === 'x' ? WB.faceSpawn(L, W, nw, st.id) : nw; moves++;
    for (const [i, j] of pairs) if (where(Li, si, i, 0) !== where(L, s, j, inf.room)) { ok = false; at = m; break; }
    if (ok) for (const [i, j] of pairs) if (E.facing(Li, si, i) !== E.facing(L, s, j) && Li.ftrack[i]) { ok = false; at = m; break; }
    if (!ok) break;
  }
  if (ok && !(E.won(Li, si) && E.won(L, s, inf.place))) { ok = false; at = 'end'; }
  checked++;
  if (!ok) { bad++; console.log('  !! ' + st.id + ' diverges at ' + at); }
}
console.log('world: ' + L.places.length + ' places, ' + L.rooms.length + ' rooms, ' + L.n + ' things, ' + L.ncell + ' cells');
console.log(checked + ' stages replayed inside the world (' + moves + ' inputs), ' + bad + ' disagree');
process.exit(bad ? 1 : 0);
