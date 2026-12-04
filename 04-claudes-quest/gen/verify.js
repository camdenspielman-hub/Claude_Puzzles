// Proves the deduction key and writes it out.
//   node gen/verify.js              prove every stage, then write src/key.js, DEDUCTION_KEY.md, SOLUTION.md
//   node gen/verify.js 2.1 w06      prove only those stages / worlds (results are remembered in gen/proofs/<world>.json); writes no documents
//   node gen/verify.js --trace 5.1  also print what each leg of the walkthrough actually does
//   node gen/verify.js --write      write the documents from remembered proofs (refuses if any is stale or failed)
// A step is "proved" when its machine check — an exhaustive search of the stage's state graph on the game's
// own engine — comes back true. If any check fails, nothing is written.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const E = require('../src/engine.js'); const { STAGES, PHASES, K, worldOf, META_TEXT } = require('./worlds/index.js');
const { ctx, fmt } = require('./prove.js');

const args = process.argv.slice(2), TRACE = args.includes('--trace'), WRITE_ONLY = args.includes('--write');
const ids = args.filter(a => !a.startsWith('--'));
const want = st => !ids.length || ids.includes(st.id) || ids.includes(worldOf[st.id]);
// A proof is remembered per step, keyed by the engine's source, the stage definition and the source of the check itself.
// One cache file per world, so several worlds can be proved at the same time.
const sha = t => crypto.createHash('sha1').update(t).digest('hex').slice(0, 16);
const ENGINE = sha(fs.readFileSync(path.join(__dirname, '../src/engine.js'), 'utf8'));
const cacheFile = w => path.join(__dirname, 'proofs', w + '.json');
const caches = {};
const cacheOf = st => { const w = worldOf[st.id]; if (!caches[w]) caches[w] = fs.existsSync(cacheFile(w)) ? JSON.parse(fs.readFileSync(cacheFile(w), 'utf8')) : {}; return caches[w]; };
const save = st => { const w = worldOf[st.id]; fs.writeFileSync(cacheFile(w), JSON.stringify(caches[w], null, 1)); };
const bare = st => { const t = Object.assign({}, st); delete t.name; delete t.note; delete t.phase; return JSON.stringify(t); };
const stepSig = (st, step) => sha(ENGINE + bare(st) + '|' + step.check);
const walkSig = st => sha(ENGINE + bare(st) + '|' + JSON.stringify(K[st.id].walk.map(w => w[0])));
const FORCE = args.includes('--force');

function legs(st, c) {
  // replay the walkthrough leg by leg, describing what really happens
  const L = c.L, nm = i => { const e = L.ents[i]; return e.kind === 'tok' ? e.text : e.kind === 'room' ? 'ROOM' : e.kind; };
  const pos = cell => (L.cr[cell] ? 'r' + L.cr[cell] + ':' : '') + '(' + L.cx[cell] + ',' + L.cy[cell] + ')';
  let s = L.init; const out = [];
  for (const [mv, text] of K[st.id].walk) {
    const ev = [];
    for (const a of mv) {
      const e = { moves: [] }, before = E.sentences(L, s).map(z => z.noun + ' IS ' + z.prop).sort().join('; ');
      const ns = E.step(L, s, a, e); if (!ns) throw new Error(st.id + ': walkthrough move is not legal in leg "' + mv + '"');
      const after = E.sentences(L, ns).map(z => z.noun + ' IS ' + z.prop).sort().join('; ');
      ev.push(a.toUpperCase() + ': ' + (a === 'x' ? 'restart' : e.moves.map(m => nm(m.i) + (m.pushed ? '*' : '') + ' ' + pos(m.from) + '>' + pos(m.to)).join(', ')) + (before !== after ? '   [rules: ' + (after || 'none') + ']' : ''));
      s = ns;
    }
    out.push({ mv, text, ev });
  }
  return { out, end: s };
}

function prove(st) {
  const k = K[st.id]; if (!k) throw new Error('no key for ' + st.id);
  const cache = cacheOf(st), entry = cache[st.id] || (cache[st.id] = { steps: {}, walk: null });
  const c = ctx(st), t0 = Date.now(); let ok = true;
  const sol = k.walk.map(w => w[0]).join('');
  console.log('\n== ' + st.id + '  ' + st.name + '   ' + sol.toUpperCase() + '  (' + sol.length + ')');
  if (FORCE || !entry.walk || entry.walk.sig !== walkSig(st)) {
    const sh = c.shortest(), rp = E.run(c.L, sol), good = !!(rp.ok && rp.won) && sol.length === sh.path.length;
    entry.walk = good ? { sig: walkSig(st), sol, shortest: sh.path.length, positions: sh.n } : null;
    if (!good) { ok = false; console.log('   !! walkthrough: legal+wins=' + !!(rp.ok && rp.won) + ' length ' + sol.length + ' vs shortest ' + sh.path.length + ' ' + sh.path); }
  }
  if (TRACE) { const lg = legs(st, c); for (const l of lg.out) { console.log('   ' + l.mv.toUpperCase().padEnd(10) + l.text); for (const e of l.ev) console.log('        ' + e); } }
  const keep = {};
  k.steps.forEach((step, i) => {
    const sg = stepSig(st, step), old = entry.steps[sg];
    if (old && old.ok && !FORCE) { keep[sg] = old; console.log('   ok   ' + (i + 1) + '. ' + step.h + '\n        ' + old.v + '  [remembered]'); return; }
    const t = Date.now(); let r;
    try { r = step.check(c); } catch (err) { r = { ok: false, say: 'check threw: ' + err.stack }; }
    const good = !!(r && r.ok);
    keep[sg] = { ok: good, v: r && r.say || '', n: r && r.n || 0 };
    if (!good) ok = false;
    console.log('   ' + (good ? 'ok  ' : 'FAIL') + ' ' + (i + 1) + '. ' + step.h + '\n        ' + (r && r.say) + '  [' + ((Date.now() - t) / 1000).toFixed(1) + 's]' + (good ? '' : '\n        ' + JSON.stringify(Object.assign({}, r, { firstBad: undefined, parts: r && r.parts && r.parts.map(p => p.ok + ':' + p.say), path: r && r.path }))));
    if (!good && r && r.firstBad) { const b = r.firstBad; console.log('        counter-example: ' + b.a + '  ' + Array.from(b.s).map(x => c.xy(x).join(',')).join(' | ') + '  ->  ' + Array.from(b.ns).map(x => c.xy(x).join(',')).join(' | ')); }
    entry.steps = Object.assign({}, entry.steps, keep); save(st);
  });
  entry.steps = keep;
  console.log('   ' + (ok ? 'PROVED' : 'NOT PROVED') + ' in ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
// the remembered proof of a stage, or null if any part is missing, failed, or out of date
function proofOf(st) {
  const e = cacheOf(st)[st.id], k = K[st.id]; if (!k || !e || !e.walk || e.walk.sig !== walkSig(st)) return null;
  const steps = k.steps.map(s => e.steps[stepSig(st, s)]); if (steps.some(r => !r || !r.ok)) return null;
  return { sol: e.walk.sol, positions: e.walk.positions, steps };
}

/* ---------------------------------------------------------------- documents */
const up = s => s.toUpperCase().replace(/X/g, '⟲');
const groups = walk => walk.map(w => up(w[0])).join(' ');
const mapOf = st => st.rooms.map((r, i) => {
  const w = Math.max.apply(null, r.map.map(l => l.length)), d = r.doors || {};
  const rows = r.map.map((l, y) => (d.l === y ? '>' : '|') + l.padEnd(w) + (d.r === y ? '<' : '|'));
  const bar = col => ' ' + Array.from({ length: w }, (_, x) => x === col ? 'v' : '-').join('') + ' ';
  return (st.rooms.length > 1 ? (i ? 'room ' + i + (r.label ? ' “' + r.label + '”' : '') + ' (inside the crate marked ' + i + ')' : 'room 0 (outside)') + '\n' : '') + bar(d.u) + '\n' + rows.join('\n') + '\n' + bar(d.d).replace('v', '^');
}).join('\n\n');
const rulesOf = st => st.rules.map(r => r[0] + ' IS ' + r[1]).join(' · ') + (st.reset ? ' · restart key enabled' : '');

function documents(proofs) {
  const total = STAGES.reduce((a, st) => a + proofs[st.id].sol.length, 0);
  const nsteps = STAGES.reduce((a, st) => a + K[st.id].steps.length, 0);
  let D = '', S = '';
  D += '# Claude’s Quest — deduction key\n\n';
  D += 'This is the argument that every stage can be solved **by reasoning from what is on the screen**, not by trial and error — and that the reasoning is sound.\n\n';
  D += 'Each stage below is a short chain of numbered deductions. Every deduction has three parts:\n\n';
  D += '- the **claim**, in bold;\n- the **reason** a solver can see it, from the board and the rules alone;\n- a **machine check**: an exhaustive search of that stage’s complete state graph, run on the same engine the game uses (`src/engine.js`), that confirms the claim is literally true.\n\n';
  D += 'The checks come in a few shapes. *“With that removed … no solution”* means the move in question was deleted from the game and the whole graph searched again: if nothing wins, every solution needs that move. *“None of them can still be won”* is a backward search from all winning positions. *“Checked on every one of the N possible moves”* is a property verified edge by edge.\n\n';
  D += 'All ' + nsteps + ' deductions across the ' + STAGES.length + ' stages pass. To re-run them: `node gen/verify.js` (the claims are in `gen/deductions.js`, the search in `gen/prove.js` and `gen/solve.js`). If any claim is false the script says which, shows a counter-example, and refuses to write this file.\n\n';
  D += '## What you are given\n\n';
  D += 'The game never explains more than this, and nothing below uses more than this. Each version adds one rule set; a stage uses only its own version and earlier ones.\n\n';
  D += '1. An arrow key moves everything that **IS YOU** one cell, if it can move.\n';
  D += '2. Walking into something that **IS PUSH** pushes it one cell — unless there is anything solid behind it. Two things are never pushed at once.\n';
  D += '3. Things that are **STOP** (walls) block. Bedrock (`=`) blocks no matter what the rules say.\n';
  D += '4. A thing with none of YOU, PUSH or STOP is a **ghost**: drawn as a dashed outline; everything passes through it and it weighs nothing.\n';
  D += '5. *v2 LEARN.* **R restarts** the stage: everything returns to where it began, except things that are **KEEP**. A restart is refused if it would put two solid things on one cell.\n';
  D += '6. *v3 AGENTS.* There may be several things that are YOU. One key moves them all; a blocked one stays put.\n';
  D += '7. *v4 UPDATE.* Rules are spelled on the floor as pushable words: **NOUN IS PROPERTY**, read left-to-right or top-to-bottom. A sentence counts only while its three words are in line. Words are always pushable.\n';
  D += '8. *v5 DESCEND.* A crate with a window is a **room**, and still a crate. If you walk into a side that has a door and the crate cannot be pushed, you go in instead; a thing pushed against a door goes in. Leaving through a door puts you beside the crate, wherever it now is.\n';
  D += '9. *v6 EVALS.* A **plate** is down while something solid stands on it. A **gate** of the same colour is open while every plate of its colour is down. A closed gate cannot be entered.\n';
  D += '10. *v7 SLIP.* A **SLIP** thing that starts moving keeps going until something stops it.\n';
  D += '11. *v8 QUOTA.* A number on a thing is how many more times it can be shoved. A spent thing cannot be shoved at all — the game answers 429.\n';
  D += '12. *v9 UNSUPERVISED.* **AUTO** things (bots) step forward by themselves every turn, after you, the way they face; blocked, they turn round. **Space waits** a turn. Things face the way they last moved or were shoved.\n';
  D += '13. *v10 ERASE.* At the end of a turn, a cell holding an **ERASE** thing (a void) and anything else is emptied. What is ERASE is read from the rules as they stand at that moment, after everything has moved. Erased things come back on a restart unless they are KEEP.\n';
  D += '14. *v11 SKIP.* Some rooms **wrap**: leaving by one edge you come in at the opposite edge. Shoves, slides and sentences carry across the seam.\n';
  D += '15. *v12 TAKEOFF.* All of the above at once. *ANTI* (a YOU thing that moves the opposite way) appears in the title-screen stages.\n';
  D += '16. A stage is won when every dot holds a crate, every ring holds a disk, and every labelled outline holds the thing it names. Every rule and gate state is read once, at the start of a turn (the erase sweep of rule 13 is the one exception).\n\n';
  D += 'Cells are written (column, row), counted from 0 at the top-left of a room. Maps use the legend in `src/levels.js`: `@` Claude, `$` crate, `.` dot, `*` crate on a dot, `&` disk, `o` ring, `#` wall, `=` bedrock, a digit for a crate with that room inside, `a b c` plates and `x y z` their gates, `> v < ^` bots, `~` voids, capital letters for words.\n\n';

  S += '# Claude’s Quest — solutions\n\n';
  S += 'Shortest solutions for all ' + STAGES.length + ' stages: ' + total + ' key presses in total. Each was found by breadth-first search over the complete state graph, so none can be shortened; the walkthrough legs below were replayed on the game’s engine by `node gen/verify.js`.\n\n';
  S += '`U D L R` are the arrow keys and `⟲` is restart (the R key). For *why* each of these is the answer — and proof that it can be reasoned out — see [DEDUCTION_KEY.md](DEDUCTION_KEY.md). In the game, press **H** for the same key one step at a time.\n\n';
  S += '| Stage | Name | Keys | Solution |\n|---|---|---:|---|\n';
  for (const st of STAGES) if (!st.annex && st.phase <= 13) S += '| ' + st.id + ' | ' + st.name + ' | ' + proofs[st.id].sol.length + ' | `' + groups(K[st.id].walk) + '` |\n';
  if (STAGES.some(st => st.annex || st.phase > 13)) S += '\nThe hidden layer (annexes and the title-screen stages) is listed at the end, under its own heading.\n';
  S += '\n';

  // the campaign in version order, then the hidden layer: annexes (rooms that hold no campaign stage) and the title-screen stages
  const order = STAGES.filter(st => !st.annex && st.phase <= 13).concat(STAGES.filter(st => st.annex), STAGES.filter(st => !st.annex && st.phase > 13));
  let ph = 0, hidden = false;
  for (const st of order) {
    const k = K[st.id], p = proofs[st.id];
    if ((st.annex || st.phase > 13) && !hidden) {
      hidden = true; ph = -1;
      const head = '## The hidden layer\n\n*Spoilers for the secret ending.* After the game ships, its end card shows `CLAUDE \'S QUEST ☐ ☐`: the title screen still has two empty cells. The stages below are the rooms that matter for filling them. ' + (META_TEXT ? META_TEXT : 'How the pieces chain together across the world is described with them.') + '\n\n';
      D += head; S += head;
    }
    if (!hidden && st.phase !== ph) { ph = st.phase; const P = PHASES[ph]; const head = '## ' + P.ver + ' — ' + P.name + '\n\n*' + P.line + '*\n\n'; D += head; S += head; }
    if (hidden && !st.annex && st.phase !== ph) { ph = st.phase; const P = PHASES[ph]; const head = '### ' + P.ver + ' — ' + P.name + ' · *' + P.line + '*\n\n'; D += head; S += head; }
    const title = '### ' + st.id + ' · ' + st.name + '\n\n';
    const board = '```\n' + mapOf(st) + '\n```\n\n';
    D += title + '> ' + st.note + '\n\n' + board + 'Rules in force: ' + rulesOf(st) + '.\n\n';
    k.steps.forEach((s, i) => { D += (i + 1) + '. **' + s.h + '** ' + s.p + '\n   - *Machine check:* ' + p.steps[i].v + '.\n'; });
    D += '\n**Solution** (' + p.sol.length + ' keys, shortest possible; ' + fmt(p.positions) + ' positions searched): `' + groups(k.walk) + '`\n\n';
    S += title + board + '`' + groups(k.walk) + '` — ' + p.sol.length + ' keys\n\n';
    k.walk.forEach(w => { S += '- `' + up(w[0]) + '` ' + w[1] + '\n'; });
    S += '\n';
  }
  const key = {}; for (const st of STAGES) key[st.id] = { sol: proofs[st.id].sol, walk: K[st.id].walk, steps: K[st.id].steps.map((s, i) => ({ h: s.h, p: s.p, v: proofs[st.id].steps[i].v })) };
  const root = path.join(__dirname, '..');
  fs.writeFileSync(path.join(root, 'src/key.js'), '/* Generated by gen/verify.js from gen/deductions.js — do not edit. Every step here passed its machine check. */\n(function(root){root.CQKey=' + JSON.stringify(key) + ';})(typeof self!=="undefined"?self:this);\n');
  fs.writeFileSync(path.join(root, 'DEDUCTION_KEY.md'), D);
  fs.writeFileSync(path.join(root, 'SOLUTION.md'), S);
  console.log('\nwrote src/key.js, DEDUCTION_KEY.md, SOLUTION.md  (' + nsteps + ' deductions, ' + total + ' keys)');
}

/* ---------------------------------------------------------------- main */
let failed = false;
if (!WRITE_ONLY) for (const st of STAGES) { if (!want(st)) continue; if (!K[st.id]) { console.log('\n== ' + st.id + '  ' + st.name + '   NO KEY YET'); failed = true; continue; } prove(st); save(st); if (!proofOf(st)) failed = true; }
if (ids.length && !WRITE_ONLY) { console.log(failed ? '\nNOT ALL PROVED' : '\nall proved'); process.exitCode = failed ? 1 : 0; }
else {
  const proofs = {}, bad = [];
  for (const st of STAGES) { const p = proofOf(st); if (p) proofs[st.id] = p; else bad.push(st.id); }
  if (bad.length) { console.log('\nNOT WRITTEN — unproved, failed or out of date: ' + bad.join(', ')); process.exitCode = 1; }
  else documents(proofs);
}
