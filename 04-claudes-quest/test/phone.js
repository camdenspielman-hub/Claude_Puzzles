// Phone-width smoke test: touch controls, layout and the key drawer.   node test/phone.js [screenshot-dir]
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs');
const shots = process.argv[2]; if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(Object.assign({}, devices['Pixel 7']));
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '#unlock');
  await page.waitForFunction(() => window.CQ && CQ.state().mode === 'title');
  const snap = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); };
  const wide = async tag => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 0) { errors.push(tag + ': page scrolls sideways by ' + o + 'px'); } };
  await snap('p0-title'); await wide('title');
  await page.locator('#title-opts button').first().tap();
  await page.waitForFunction(() => CQ.state().mode === 'play' && !CQ.state().lock);
  // touch: solve 1.0 with the on-screen pad
  for (let i = 0; i < 3; i++) { await page.locator('#touch [data-a="r"]').tap(); await page.waitForTimeout(160); }
  await page.waitForFunction(() => '1.0' in CQ.save().done); console.log('1.0 solved by touch');
  await page.evaluate(() => CQ.enterStage('1.2', { snap: true })); await page.waitForTimeout(1600);   // jumping away mid-celebration must not fire the pending "next stage"
  if ((await page.evaluate(() => CQ.state().id)) !== '1.2') errors.push('stage changed under a pending timer');
  const ids = await page.evaluate(() => { const L = CQ.L, seen = {}, out = []; L.ents.forEach(e => { if (e.kind === 'lvl') { const v = e.stage.split('.')[0]; if (!seen[v]) { seen[v] = 1; out.push(e.stage); } } }); return out; });
  for (const id of ids) {
    await page.evaluate(i => CQ.enterStage(i, { snap: true }), id); await page.waitForTimeout(1300); await snap('s-' + id.replace('∞', 'inf')); await wide(id);
    const r = await page.evaluate(() => { const b = document.getElementById('board').getBoundingClientRect(), t = document.getElementById('touch').getBoundingClientRect(); return { board: [b.width | 0, b.height | 0], touch: [t.top | 0, t.height | 0], vh: innerHeight }; });
    console.log(id, JSON.stringify(r));
  }
  for (const [p, name] of [[1, 'h-lobby'], [0, 'h-title'], [8, 'h-v7']]) { await page.evaluate(q => CQ.travel(q), p); await page.waitForTimeout(1500); await snap(name); await wide(name); }
  // touch, outside a stage: the pad has no Shift, so R asks and R again reinstalls (v7, v8 and v9 together).
  // In v7, knock YOU west: it slides out of the room and onto the title, and the second R brings it home.
  const youAt = () => page.evaluate(() => { const L = CQ.L, PN = CQ.W.src.places.map(p => p.name), i = L.ents.findIndex(e => e.kind === 'tok' && e.text === 'YOU' && PN[e.home] === 'v7'), c = CQ.G.s[i]; return PN[L.rplace[L.cr[c]]] + ' (' + L.cx[c] + ',' + L.cy[c] + ')'; });
  for (const a of 'uul') { await page.locator('#touch [data-a="' + a + '"]').tap(); await page.waitForTimeout(220); }
  const flown = await youAt(); await page.locator('#touch [data-a="x"]').tap(); await page.waitForTimeout(300);
  const asked = await youAt(); await page.locator('#touch [data-a="x"]').tap(); await page.waitForTimeout(500);
  const home = await youAt(); console.log('touch reinstall: YOU knocked to ' + flown + ', after one R ' + asked + ', after two ' + home);
  if (flown !== 'title (4,1)' || asked !== 'title (4,1)' || home !== 'v7 (3,1)') errors.push('the touch pad does not reinstall v7: ' + [flown, asked, home].join(' / '));
  await page.evaluate(() => CQ.enterStage('4.2', { snap: true })); await page.waitForTimeout(900);
  await page.locator('#btn-menu').tap(); await page.waitForTimeout(300); await snap('p7-menu'); await wide('menu');
  await page.locator('#drawer [data-tab="key"]').tap(); await page.waitForTimeout(200);
  for (let i = 0; i < 12; i++) { const b = page.locator('#drawer-body .btn').first(); if (!(await b.count())) break; const t = await b.textContent(); if (/Play it/.test(t)) break; await b.tap(); await page.waitForTimeout(120); }
  await snap('p8-key'); await wide('key');
  await page.locator('#drawer [data-tab="how"]').tap(); await page.waitForTimeout(200); await snap('p9-how'); await wide('how');
  console.log('errors:', errors.length); errors.forEach(e => console.log('  ' + e)); if (errors.length) process.exitCode = 1;
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
