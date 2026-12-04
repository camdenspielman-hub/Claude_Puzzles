// Plays the whole game in a real browser, through real key events: every campaign stage in order with its shortest
// solution, the self-updates between versions, the reveal, and after it the walks through the world from stage to
// stage (routes found by searching the same engine and the same world the page runs). Then the ending, and, when the
// world defines one, the hidden chain to the secret ending: Escape, a walk to the title, the chain (its v9 leg worked
// out from wherever TEXT is in its bob), and every title-screen stage, opened by the walking QUEST crate (0.0 last).
// No walk pushes a word or carries one out of its home room, so the chain's words are where they were installed.
//   node test/playthrough.js [screenshot-dir] [--fast] [--post] [--page FILE]
//   --post        skip the campaign: start from a prepared save (#unlock, the ending marked as reached, one turn
//                 spent in v9 so TEXT is out of its installed phase, Claude out of ∞) and play everything after it
//   --page FILE   play another build of the page (default: index.html)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const E = require('../src/engine.js'), WB = require('../src/world.js');
const GW = require('../gen/worlds/index.js'), { K, META } = GW;
const argv = process.argv.slice(2), FAST = argv.includes('--fast'), POST = argv.includes('--post');
const PAGE = path.resolve(argv.includes('--page') ? argv[argv.indexOf('--page') + 1] : path.join(__dirname, '..', 'index.html'));
const shots = argv[0] && !argv[0].startsWith('--') ? argv[0] : null; if (shots) fs.mkdirSync(shots, { recursive: true });
const KEYS = { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', w: ' ', x: 'r', z: 'z', q: 'q' };
const sol = id => (K[id] && K[id].walk ? K[id].walk.map(l => l[0]).join('') : (K[id] && K[id].sol) || '');

/* the world, built from the stages the page itself loaded */
let STAGES, W, L, TITLE_CRATE; const LVLS = [];
function buildFrom(levels) {
  STAGES = levels.STAGES; W = WB.buildWorld(STAGES, levels.PHASES); L = E.compile(W.src);
  TITLE_CRATE = L.ents.findIndex(e => e.kind === 'room' && e.inner === 1);
  L.ents.forEach(e => { if (e.kind === 'lvl' && W.info[e.stage]) LVLS.push(e.i); });
}
const P = name => W.src.places.findIndex(p => p.name === name);
// what differs between the page and gen/worlds (the stage solutions and the hidden chain are proved on gen/worlds)
function staleness() {
  const out = [], G = WB.buildWorld(GW.STAGES, GW.PHASES), mine = {}; STAGES.forEach(s => { mine[s.id] = s; });
  const ids = GW.STAGES.filter(s => !mine[s.id] || JSON.stringify(mine[s.id].rooms) !== JSON.stringify(s.rooms)).map(s => s.id).concat(STAGES.filter(s => !GW.STAGES.some(t => t.id === s.id)).map(s => s.id));
  if (ids.length) out.push('the page\'s stages differ from gen/worlds for ' + ids.join(' ') + ' (rebuild: node gen/assemble.js, then node src/build.js)');
  const rooms = (w, n) => JSON.stringify(w.src.rooms.filter(R => w.src.places[R.place].name === n));
  const chain = ['title', 'lobby', 'v7', 'v8', 'v9'].filter(n => rooms(W, n) !== rooms(G, n));
  if (chain.length) out.push('the hidden chain is proved on gen/worlds, and the page\'s ' + chain.join(', ') + ' differ from it');
  return out;
}

/* ---- walking, the way the page's act() takes an input */
const questIsYou = s => !!(E.propsOf(L, s, 0)[E.NOUN.QUEST] & E.YOU);
function markerAhead(s, a, who) {
  const c = s[who]; if (c < 0) return -1; const R0 = L.rooms[L.cr[c]], x = L.cx[c] + E.DX[a], y = L.cy[c] + E.DY[a];
  if (x < 0 || y < 0 || x >= R0.w || y >= R0.h) return -1; const t = R0.off + y * R0.w + x;
  for (const i of LVLS) if (s[i] === t) return i; return -1;
}
/* A route from state s to a goal, as the page would play it:
     { knock: m }               the last input is Claude bumping into marker m
     { knock: m, crate: true }  the last input is the walking QUEST crate bumping into it (QUEST IS YOU on the title)
     { enter: place }           the last input walks Claude into that place (an open stage, by its door)
     { at: cell }               Claude ends on that cell
   A route never knocks on another marker or walks into a stage, never pushes a word, and never carries a word out of
   its home place (TEXT walking by itself in v9 is fine). o: { installed, places } (places: the only ones it may use). */
function route(s, goal, o) {
  o = o || {};
  if (goal.at != null && s[L.avatar] === goal.at) return '';
  const seen = new Map(), q = [s]; seen.set(E.key(L, s), '');
  for (let h = 0; h < q.length && h < 300000; h++) {
    const st = q[h], path = seen.get(E.key(L, st)), f0 = E.focusOf(L, st);
    for (const a of 'udlr') {
      const ev = { moves: [] }, ns = E.step(L, st, a, ev);
      // act(): first the walking crate's knock, then Claude's
      if (f0 === 0 && TITLE_CRATE >= 0 && questIsYou(st) && (!ns || ns[TITLE_CRATE] === st[TITLE_CRATE])) { const m = markerAhead(st, a, TITLE_CRATE); if (m >= 0) { if (goal.crate && m === goal.knock) return path + a; continue; } }
      if (!ns || ns[L.avatar] === st[L.avatar]) { const m = markerAhead(st, a, L.avatar); if (m >= 0) { if (!goal.crate && m === goal.knock) return path + a; continue; } }
      if (!ns) continue;
      const p = E.focusOf(L, ns), pm = W.src.places[p];
      if (goal.enter != null && p === goal.enter) return path + a;
      if (pm.kind === 'stage' || pm.kind === 'secret' || (pm.kind === 'version' && o.installed != null && pm.v > o.installed) || (o.places && !o.places.includes(p))) continue;
      if (ev.moves.some(m => L.isTok[m.i] && (m.pushed || E.placeOf(L, ns, m.i) !== L.ents[m.i].home))) continue;
      if (goal.at != null && ns[L.avatar] === goal.at) return path + a;
      const k = E.key(L, ns); if (seen.has(k)) continue; seen.set(k, path + a); q.push(ns);
    }
  }
  return null;
}
/* The v9 leg of the chain, from Claude on v9 (0,1) and TEXT anywhere in its bob: walk to (4,1); wait while TEXT is on
   the crossing (5,1); step on to (6,1); wait until TEXT comes down into (5,1); shove it west. */
function v9Recipe(s) {
  const v9 = P('v9'), R9 = L.rooms.find(R => R.place === v9).i, TEXT = L.ents.findIndex(e => e.kind === 'tok' && e.text === 'TEXT' && e.home === v9);
  if (s[L.avatar] !== E.cell(L, R9, 0, 1)) throw new Error('the v9 leg starts on v9 (0,1)');
  let out = ''; const go = a => { const ns = E.step(L, s, a); if (!ns) throw new Error('the v9 leg is blocked after ' + out); s = ns; out += a; };
  const crossing = () => s[TEXT] === E.cell(L, R9, 5, 1);
  for (let k = 0; k < 4; k++) go('r');
  for (let g = 0; crossing() && g < 8; g++) go('w');
  go('r'); go('r');
  for (let g = 0; !crossing() && g < 8; g++) go('w');
  go('l');
  return out;
}
function markerThing(id) { for (let i = 0; i < L.n; i++) if (L.ents[i].kind === 'lvl' && L.ents[i].stage === id) return i; const inf = W.info[id]; for (let i = 0; i < L.n; i++) if (L.ents[i].inner === inf.room) return i; return -1; }

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: +process.env.W || 1280, height: +process.env.H || 800 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', e => errors.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (FAST) await page.addInitScript(() => { const st = window.setTimeout, si = window.setInterval; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 8, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / 8), ...a); });
  await page.goto('file://' + PAGE + (POST ? '#unlock' : ''));
  await page.waitForFunction(() => window.CQ && CQ.state().mode === 'title');
  buildFrom(await page.evaluate(() => ({ STAGES: CQLevels.STAGES, PHASES: CQLevels.PHASES })));
  for (const w of staleness()) console.log('!! ' + w);
  const CAMPAIGN = STAGES.filter(s => s.phase <= 13 && !s.annex);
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
  if (!POST) {
    for (const st of CAMPAIGN) {
      let s = await settle();
      if (s.id !== st.id) {
        if (!s.revealed) { console.log('!! expected to be in ' + st.id + ', am in ' + s.id); fails++; break; }
        // walk there: out of the current stage first, then to the marker
        if (s.id) { await press('q'); s = await settle(); }
        const inf = W.info[st.id], r = route(await worldState(), inf.open ? { enter: inf.place } : { knock: markerThing(st.id) }, { installed: s.installed });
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
  } else {
    // everything installed and revealed (#unlock), the ending marked as reached, and one turn spent in v9
    await settle();
    await page.evaluate(() => { CQ.save().finished = true; });
    await page.evaluate(p => CQ.travel(p), P('v9')); await play('w');
    // and Claude where Escape after the ending leaves him: out of the last stage, in the lobby
    if (!(await page.evaluate(() => CQ.exitStage('∞')))) await page.evaluate(() => CQ.travel(1));
    await settle();
    console.log('prepared: the ending marked as reached, TEXT one turn into its bob, Claude out of ∞ in the lobby');
  }
  const after = await state();
  if (META && META.length && (POST || after.mode === 'end')) {
    if (!POST) { await page.keyboard.press('Escape'); await settle(); }
    // to the title spawn, beside the QUEST crate, where the chain starts
    const spawn = E.cell(L, 0, W.TITLE.spawn[0], W.TITLE.spawn[1]), r0 = route(await worldState(), { at: spawn }, { installed: (await state()).installed });
    if (r0 == null) { console.log('!! no way back to the title'); fails++; }
    else {
      await play(r0); inputs += r0.length; await settle();
      let n = 0;
      for (const leg of META) { const mv = leg[2] && leg[2].v9 ? v9Recipe(await worldState()) : leg[0]; await play(mv); n += mv.length; }
      inputs += n; await settle();
      const secret = await page.evaluate(() => CQ.save().secret);
      console.log((secret ? '   ' : '!! ') + 'hidden chain: ' + r0.length + ' inputs to the title, then ' + n + (secret ? ': the title is a sentence' : ': NOT completed ' + JSON.stringify(await state())));
      if (!secret) fails++;
      // the title-screen stages, each opened by the walking crate; 0.0 NEW GAME last
      const menu = STAGES.filter(st => st.phase === 14).sort((a, b) => (a.id === '0.0') - (b.id === '0.0') || (a.id < b.id ? -1 : 1));
      if (secret) for (const st of menu) {
        let s = await settle();
        const r = route(await worldState(), { knock: markerThing(st.id), crate: true }, { installed: s.installed, places: [0] });
        if (r == null) { console.log('!! the walking crate finds no way to knock ' + st.id); fails++; break; }
        await play(r); inputs += r.length; s = await settle();
        if (s.id !== st.id) { console.log('!! the crate knocked ' + st.id + ' but Claude is in ' + JSON.stringify(s)); fails++; break; }
        const m = sol(st.id); await play(m); inputs += m.length;
        await page.waitForTimeout(FAST ? 60 : 300);
        let won = await page.evaluate(id => id in CQ.save().done, st.id);
        if (won && st.id === '0.0') won = await page.waitForFunction(() => !document.getElementById('end2').hidden, null, { timeout: 15000 }).then(() => true, () => false);
        console.log((won ? '   ' : '!! ') + st.id.padEnd(4) + ' ' + String(m.length).padStart(3) + ' inputs, opened by the crate in ' + r.length + (st.id === '0.0' ? (won ? ', and the secret ending is shown' : '  NOT WON or no secret ending') : won ? '' : '  NOT WON'));
        if (!won) { fails++; break; }
      }
    }
  }
  console.log(inputs + ' inputs, ' + (errors.length ? errors.length + ' page errors:\n' + errors.slice(0, 10).join('\n') : 'no page errors'));
  await browser.close();
  process.exit(fails || errors.length ? 1 : 0);
})();
