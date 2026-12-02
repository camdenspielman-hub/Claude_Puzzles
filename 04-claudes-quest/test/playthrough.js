// Plays the whole game in a real browser, through real key events, using the shortest solutions in src/key.js.
//   node test/playthrough.js [screenshot-dir] [--fast]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
global.self = global; require('../src/key.js'); const KEY = global.CQKey; const { STAGES } = require('../src/levels.js');
const shots = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null; if (shots) fs.mkdirSync(shots, { recursive: true });
const W = +process.env.W || 1280, H = +process.env.H || 800;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', e => errors.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.CQ && CQ.state().mode === 'title');
  if (shots) await page.screenshot({ path: path.join(shots, '00-title.png') });
  await page.keyboard.press('Enter');
  const KEYS = { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', x: 'r' };
  let total = 0;
  for (let n = 0; n < STAGES.length; n++) {
    const id = STAGES[n].id, sol = KEY[id].sol;
    // an update card may be in the way
    for (let k = 0; k < 400; k++) {
      const st = await page.evaluate(() => CQ.state());
      if (st.mode === 'play' && !st.lock && st.id === id) break;
      if (st.mode === 'update') { const ready = await page.evaluate(() => !document.getElementById('u-go').disabled); if (ready) { if (shots) await page.screenshot({ path: path.join(shots, String(n).padStart(2, '0') + '-update.png') }); await page.keyboard.press('Enter'); } }
      await page.waitForTimeout(100);
    }
    const st0 = await page.evaluate(() => CQ.state()); if (st0.id !== id) throw new Error('expected stage ' + id + ' got ' + JSON.stringify(st0));
    await page.waitForTimeout(600);
    if (shots) await page.screenshot({ path: path.join(shots, String(n + 1).padStart(2, '0') + '-' + id.replace('∞', 'inf') + '-a.png') });
    for (let i = 0; i < sol.length; i++) {
      await page.waitForFunction(() => !CQ.state().lock, null, { timeout: 20000 });
      await page.keyboard.press(KEYS[sol[i]]); total++;
      await page.waitForTimeout(sol[i] === 'x' ? 260 : 45);
      if (shots && i === Math.floor(sol.length * 0.6)) { await page.waitForTimeout(200); await page.screenshot({ path: path.join(shots, String(n + 1).padStart(2, '0') + '-' + id.replace('∞', 'inf') + '-b.png') }); }
    }
    const st1 = await page.evaluate(() => CQ.state());
    const done = await page.evaluate(i => i in CQ.save().done, id);
    console.log(id.padEnd(4), sol.length + ' keys', done ? 'solved' : 'NOT SOLVED ' + JSON.stringify(st1));
    if (!done) { if (shots) await page.screenshot({ path: path.join(shots, 'FAIL-' + n + '.png') }); process.exitCode = 1; break; }
    if (shots) { await page.waitForTimeout(350); await page.screenshot({ path: path.join(shots, String(n + 1).padStart(2, '0') + '-' + id.replace('∞', 'inf') + '-c.png') }); }
  }
  await page.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 15000 }).catch(() => { console.log('END CARD NOT SHOWN'); process.exitCode = 1; });
  await page.waitForTimeout(7500);
  if (shots) await page.screenshot({ path: path.join(shots, '99-end.png') });
  console.log('keys pressed:', total, '| gl:', (await page.evaluate(() => CQ.state().gl)), '| errors:', errors.length); errors.slice(0, 12).forEach(e => console.log('  ' + e));
  if (errors.length) process.exitCode = 1;
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
