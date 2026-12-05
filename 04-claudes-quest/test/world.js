// The game is played in one assembled world, but every stage was proved as a level on its own.
// This replays each stage's shortest solution inside the world, move by move beside the stand-alone level,
// and requires the two to agree on where every thing is after every input.
const E = require('../src/engine.js');
const { STAGES, PHASES, K } = require('../gen/worlds/index.js');
const WB = require('../gen/world.js'), { buildWorld } = WB;

const W = buildWorld(STAGES, PHASES), L = E.compile(W.src);
let bad = 0, checked = 0, moves = 0, walked = 0;
const WALKS = +process.env.WALKS || 6, STEPS = +process.env.STEPS || 400;   // random walks per stage, inputs per walk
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
    si = ni; s = a === 'x' && !WB.keptOnRestart(E, L, s) ? WB.faceSpawn(L, W, nw, st.id) : nw; moves++;
    for (const [i, j] of pairs) if (where(Li, si, i, 0) !== where(L, s, j, inf.room)) { ok = false; at = m; break; }
    if (ok) for (const [i, j] of pairs) if (E.facing(Li, si, i) !== E.facing(L, s, j) && Li.ftrack[i]) { ok = false; at = m; break; }
    if (!ok) break;
  }
  if (ok && !(E.won(Li, si) && E.won(L, s, inf.place))) { ok = false; at = 'end'; }
  checked++;
  if (!ok) { bad++; console.log('  !! ' + st.id + ' diverges at ' + at); }

  // then the lines nobody plans: seeded random walks (restarts and waits included), which must agree input by input,
  // including on which inputs do nothing. A won position ends a walk, as it ends the stage.
  if (ok) {
    let seed = 7; for (const ch of st.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
    for (let walk = 0; walk < WALKS && ok; walk++) {
      let s2 = WB.faceSpawn(L, W, E.travel(L, st.id === '1.0' ? L.init : E.reinstall(L, L.init, inf.place), inf.place), st.id), si2 = Li.init;
      for (let m = 0; m < STEPS; m++) {
        const a = Li.actions[Math.floor(rnd() * Li.actions.length)], ni = E.step(Li, si2, a);
        let nw = E.step(L, s2, a);
        // with nothing to put back the level refuses a restart. The world tracks every facing and the level only those
        // that matter, so there a restart can still turn the player's Claude round, and nothing else: the same refusal
        if (nw && !ni && a === 'x') { const f = WB.keptOnRestart(E, L, s2) ? nw : WB.faceSpawn(L, W, nw, st.id);
          if (pairs.every(([i, j]) => where(L, f, j, inf.room) === where(L, s2, j, inf.room) && (!Li.ftrack[i] || E.facing(L, f, j) === E.facing(L, s2, j)))) nw = null; }
        if (!ni !== !nw) { ok = false; at = 'walk ' + walk + ' input ' + m + ' (' + a + '): ' + (ni ? 'the world refuses it' : 'only the world allows it'); break; }
        if (!ni) continue;
        const kept = a === 'x' && WB.keptOnRestart(E, L, s2);
        si2 = ni; s2 = a === 'x' && !kept ? WB.faceSpawn(L, W, nw, st.id) : nw; walked++;
        for (const [i, j] of pairs) if (where(Li, si2, i, 0) !== where(L, s2, j, inf.room) || (Li.ftrack[i] && E.facing(Li, si2, i) !== E.facing(L, s2, j))) { ok = false; at = 'walk ' + walk + ' input ' + m + ' (' + a + ')'; break; }
        if (!ok) break;
        if (E.won(Li, si2) !== E.won(L, s2, inf.place)) { ok = false; at = 'walk ' + walk + ' input ' + m + ': only one of them is won'; break; }
        if (E.won(Li, si2)) break;
      }
    }
    if (!ok) { bad++; console.log('  !! ' + st.id + ' random walk diverges at ' + at); }
  }
}
console.log('world: ' + L.places.length + ' places, ' + L.rooms.length + ' rooms, ' + L.n + ' things, ' + L.ncell + ' cells');
console.log(checked + ' stages replayed inside the world (' + moves + ' inputs, then ' + walked + ' random inputs), ' + bad + ' disagree');
process.exit(bad ? 1 : 0);
