// Plays the whole game in a real browser, through real key events: every campaign stage in order with its shortest
// solution, the self-updates between versions, the reveal, and after it the walks through the world from stage to
// stage (routes found by searching the same engine the page runs). Then the ending, and, when the world defines one,
// the hidden chain to the secret ending.
//   node test/playthrough.js [screenshot-dir] [--fast] [--from ID]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const E = require('../src/engine.js'), WB = require('../src/world.js');
const { STAGES, PHASES } = require('../src/levels.js');
const { K, META } = require('../gen/worlds/index.js');
const argv = process.argv.slice(2), FAST = argv.includes('--fast');
const shots = argv[0] && !argv[0].startsWith('--') ? argv[0] : null; if (shots) fs.mkdirSync(shots, { recursive: true });
const W = WB.buildWorld(STAGES, PHASES), L = E.compile(W.src);
const CAMPAIGN = STAGES.filter(s => s.phase <= 13 && !s.annex);
const KEYS = { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', w: ' ', x: 'r', z: 'z', q: 'q' };
const sol = id => (K[id] && K[id].walk ? K[id].walk.map(l => l[0]).join('') : (K[id] && K[id].sol) || '');

/* a route for the player's Claude from state s to a knock on marker thing m (the last input bumps into it) */
function route(s, m) {
  const goalCell = s[m], seen = new Map(), q = [s]; seen.set(E.key(L, s), '');
  for (let h = 0; h < q.length && h < 200000; h++) {
    const st = q[h], path = seen.get(E.key(L, st)), c = st[L.avatar];
    for (const a of 'udlr') {
      // a knock: the cell ahead of Claude holds the marker
      const R = L.rooms[L.cr[c]], x = L.cx[c] + E.DX[a], y = L.cy[c] + E.DY[a];
      if (x >= 0 && y >= 0 && x < R.w && y < R.h && E.cell(L, L.cr[c], x, y) === goalCell) return path + a;
      const ns = E.step(L, st, a); if (!ns) continue;
      const p = L.rplace[L.cr[ns[L.avatar]]]; if (W.src.places[p].kind === 'stage' || W.src.places[p].kind === 'secret') continue;
      const k = E.key(L, ns); if (seen.has(k)) continue; seen.set(k, path + a); q.push(ns);
    }
  }
  return null;
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: +process.env.W || 1280, height: +process.env.H || 800 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', e => errors.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (FAST) await page.addInitScript(() => { const st = window.setTimeout, si = window.setInterval; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 8, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / 8), ...a); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.CQ && CQ.state().mode === 'title');
  const state = () => page.evaluate(() => CQ.state());
  const worldState = async () => Int16Array.from(await page.evaluate(() => Array.from(CQ.G.s)));
  const press = async k => { await page.keyboard.press(KEYS[k] || k); };
  // wait until the game takes input again, clicking through update cards
  const settle = async () => {
    for (let t = 0; t < 600; t++) {
      const upd = await page.evaluate(() => !document.getElementById('update').hidden && !document.getElementById('u-go').disabled);
      if (upd) { await page.keyboard.press('Enter'); await page.waitForTimeout(150); continue; }
      const s = await state(); if (s.mode === 'play' && !s.lock) return s; if (s.mode === 'end') return s;
      await page.waitForTimeout(80);
    }
    throw new Error('the game never settled: ' + JSON.stringify(await state()));
  };
  const play = async moves => { for (const a of moves) { await settle(); await press(a); await page.waitForTimeout(FAST ? 15 : 40); } };
  let fails = 0, inputs = 0;
  await page.keyboard.press('Enter');
  for (const st of CAMPAIGN) {
    let s = await settle();
    if (s.id !== st.id) {
      if (!s.revealed) { console.log('!! expected to be in ' + st.id + ', am in ' + s.id); fails++; break; }
      // walk there: out of the current stage first, then to the marker
      if (s.id) { await press('q'); s = await settle(); }
      const r = route(await worldState(), W.info[st.id].marker ? markerThing(st.id) : -1);
      if (!r) { console.log('!! no route to ' + st.id); fails++; break; }
      await play(r); inputs += r.length; s = await settle();
      if (s.id !== st.id) { console.log('!! walked to ' + st.id + ' but am in ' + JSON.stringify(s)); fails++; break; }
    }
    if (shots) await page.screenshot({ path: path.join(shots, st.id.replace('∞', 'inf') + '.png') });
    const m = sol(st.id); await play(m); inputs += m.length;
    await page.waitForTimeout(FAST ? 60 : 300);
    const after = await state();
    const won = after.mode === 'end' || (await page.evaluate(id => id in CQ.save().done, st.id));
    console.log((won ? '   ' : '!! ') + st.id.padEnd(4) + ' ' + String(m.length).padStart(3) + ' inputs' + (won ? '' : '  NOT WON ' + JSON.stringify(after)));
    if (!won) { fails++; break; }
  }
  const end = await state();
  console.log('ending: ' + (end.mode === 'end' ? 'reached' : 'NOT reached'));
  if (end.mode !== 'end') fails++;
  if (shots) { await page.waitForTimeout(7000); await page.screenshot({ path: path.join(shots, 'zz-end.png') }); }
  if (META && META.length && end.mode === 'end') {
    await page.keyboard.press('Escape'); await settle();
    for (const leg of META) { await play(leg[0]); inputs += leg[0].length; }
    const s = await state(); console.log('hidden chain: ' + (await page.evaluate(() => CQ.save().secret) ? 'the title is a sentence' : 'NOT completed ' + JSON.stringify(s)));
  }
  console.log(inputs + ' inputs, ' + (errors.length ? errors.length + ' page errors:\n' + errors.slice(0, 10).join('\n') : 'no page errors'));
  await browser.close();
  process.exit(fails || errors.length ? 1 : 0);
})();
function markerThing(id) { for (let i = 0; i < L.n; i++) if (L.ents[i].kind === 'lvl' && L.ents[i].stage === id) return i; const inf = W.info[id]; for (let i = 0; i < L.n; i++) if (L.ents[i].inner === inf.room) return i; return -1; }
