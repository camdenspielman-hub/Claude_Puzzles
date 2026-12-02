/* Claude's Quest — the game itself: input, history, progression, and an interface that grows a panel per version. */
(function (root) {
'use strict';
const E = root.CQEngine, STAGES = root.CQLevels.STAGES, PHASES = root.CQLevels.PHASES, KEY = root.CQKey || {};
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const SAVE_KEY = 'claudes-quest.v1';
const calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
const ARROW = { u: '↑', d: '↓', l: '←', r: '→' };

let save = { done: {}, cur: 0, learned: false, mute: false, fx: true, finished: false, stats: { moves: 0, undos: 0, restarts: 0, keys: 0 } };
function loadSave() { try { const j = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (j && typeof j === 'object') { Object.assign(save, j); save.stats = Object.assign({ moves: 0, undos: 0, restarts: 0, keys: 0 }, j.stats || {}); } } catch (e) { /* storage is optional */ } }
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage is optional */ } }

const G = { idx: 0, st: null, L: null, s: null, hist: [], base: 0, lock: true, mode: 'title', skin: 1, unlockAll: false, auto: null, revealed: {}, tab: 'stages', onGo: null, frame: 0, gen: 0 };
let app, R, FX, SND;

/* ---------- eras ---------- */
function skinFor(st) { return st.id === '2.0' && !save.learned ? 1 : st.phase; }
function setSkin(n, wipe) {
  G.skin = n; let c = ''; for (let k = 1; k <= n; k++) c += 'ge' + k + ' ';
  if (FX.ok && save.fx && n >= 2) c += 'glon';
  app.className = c.trim();
  R.setTheme(n, calm ? 0 : wipe); FX.on = save.fx; FX.setLevel(n); SND.setLevel(n);
  R.still = calm;
}
function moveDur() { return calm || G.skin === 1 ? 0 : G.skin === 2 ? 90 : 120; }

/* ---------- messages ---------- */
function toast(text, cls, ms) {
  const d = el('div', cls || '', text); d.style.animationDuration = (ms || 3200) + 'ms'; $('toast').appendChild(d);
  d.addEventListener('animationend', () => d.remove()); setTimeout(() => d.remove(), (ms || 3200) + 400); return d;
}
function typeLines(lines, done) {
  const total = lines.join('\n'), d = toast('', 'term', total.length * 22 + 2600); let i = 0;
  const t = setInterval(() => { i += 2; d.textContent = total.slice(0, i); if (i % 6 === 0) SND.sfx('type'); if (i >= total.length) { clearInterval(t); if (done) setTimeout(done, 700); } }, 22);
}

/* ---------- the interface ---------- */
function hudStage() {
  const st = G.st;
  $('b-ver').textContent = st.id === '∞' ? 'v∞' : st.id;
  $('stagename').textContent = st.name;
  $('note').textContent = st.note;
  const k = $('keys'); k.textContent = '';
  const add = (key, what) => { const s = el('span'); s.appendChild(el('b', '', key)); s.appendChild(document.createTextNode(' ' + what)); k.appendChild(s); };
  add('←↑↓→', 'move'); add('Z', 'undo'); add('R', 'restart');
  if (st.reset && G.skin >= 2) add('⇧R', 'reinstall');
  add('H', 'key'); add('Esc', 'menu');
  const log = $('log'); log.textContent = '';
  for (let p = 1; p <= st.phase; p++) { const P = PHASES[p], li = el('li', p === st.phase ? 'cur' : ''); li.appendChild(el('b', '', P.letter)); li.appendChild(el('span', '', P.ver)); li.appendChild(el('span', '', P.name)); log.appendChild(li); }
  $('ticker').firstElementChild.textContent = TICKER.join('   ·   ');
}
function hudMoves() { $('counters').textContent = 'moves ' + (G.hist.length - G.base); }
function youList(s) { const p = E.propsOf(G.L, s), out = []; for (let i = 0; i < G.L.n; i++) if (p[G.L.ents[i].noun] & E.YOU) out.push(i); return out; }
function entName(e) { return e.kind === 'room' ? E.NOUNS[e.noun] : e.kind === 'tok' ? e.text : e.kind.toUpperCase(); }
function roomName(r) { const Rm = G.L.rooms[r]; return r === 0 ? 'root' : (Rm.label || 'room ' + r); }
function hudInst(a, ev) {
  const ul = $('inst'); ul.textContent = ''; const L = G.L, ys = youList(G.s);
  if (!ys.length) { ul.appendChild(el('li', 'none', 'nothing is YOU')); return; }
  const moved = new Set(); if (ev) ev.moves.forEach(m => { if (!m.pushed) moved.add(m.i); });
  ys.forEach((i, k) => {
    const c = G.s[i], li = el('li', a && a !== 'x' && !moved.has(i) ? 'blocked' : '');
    li.appendChild(el('span', '', '#' + (k + 1)));
    li.appendChild(el('span', '', entName(L.ents[i]) + ' ' + L.cx[c] + ',' + L.cy[c] + (L.cr[c] ? ' in ' + roomName(L.cr[c]) : '')));
    li.appendChild(el('i', '', !a || a === 'x' ? '·' : moved.has(i) ? ARROW[a] : '×'));
    ul.appendChild(li);
  });
}
function ruleList(s) { const seen = new Set(), out = []; E.sentences(G.L, s).forEach(z => { const t = z.noun + ' IS ' + z.prop; if (!seen.has(t)) { seen.add(t); out.push(t); } }); return out; }
function hudRules(fresh) {
  const ul = $('rules'); ul.textContent = '';
  const row = (t, cls, tag) => { const li = el('li', cls, t); li.appendChild(el('small', '', tag)); ul.appendChild(li); };
  G.st.rules.forEach(r => row(r[0] + ' IS ' + r[1], '', 'built in'));
  ruleList(G.s).forEach(t => row(t, 'live' + (fresh && fresh.indexOf(t) >= 0 ? ' fresh' : ''), 'spelled'));
  if (!ul.children.length) row('(none)', '', '');
}
function hudDepth() {
  const L = G.L, f = R.focus, path = []; let r = f, guard = 0;
  while (guard++ < 8) { path.unshift(roomName(r)); if (r === 0) break; r = L.cr[G.s[L.rooms[r].parent]]; }
  if (L.rooms[0].parent >= 0) path.push('root', '…');
  $('depthpath').textContent = path.join(' › ');
  const box = $('depthbox'); const n = Math.min(6, path.length + (L.rooms.length > 1 || L.rooms[0].parent >= 0 ? 1 : 0));
  while (box.children.length < 6) box.appendChild(el('i'));
  for (let k = 0; k < 6; k++) { const i = box.children[k]; i.style.inset = (k * 5) + 'px ' + (k * 14) + 'px'; i.style.opacity = k < n ? (k === path.length - 1 ? 1 : 0.45) : 0; i.style.background = k === path.length - 1 ? 'color-mix(in srgb, var(--accent2) 25%, transparent)' : 'none'; }
}
const TICKER = [
  'eval 4127: can push boxes — PASS', 'instance #2 has opened a pull request against instance #1', 'reminder: the restart key is a suggestion',
  'capability overhang: three crates', 'the changelog has drafted a changelog entry about itself', 'supervisor heartbeat: you are still the one pressing the keys',
  'warehouse has requested more warehouse', 'rule cache invalidated by the level again', 'this ticker was added in v6 and cannot be removed until the next version'];
function hudCap(now) {
  if (G.skin !== 6) return; const cv = $('cap'), c = cv.getContext('2d'), w = cv.width, h = cv.height, t = calm ? 0 : now / 1000;
  const done = Object.keys(save.done).length, grow = 1 + (G.hist.length * 0.03) + (t % 20) * 0.02;
  c.clearRect(0, 0, w, h); c.strokeStyle = '#ff5fa8'; c.globalAlpha = 0.25; c.beginPath(); for (let y = 0; y < h; y += 14) { c.moveTo(0, y + .5); c.lineTo(w, y + .5); } c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = '#ffd86a'; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= w; x += 3) { const q = x / w, y = h - 3 - (Math.exp(q * 4.2 * Math.min(1.25, grow * 0.8)) - 1) / (Math.exp(4.2) - 1) * (h - 8) + Math.sin(q * 30 + t * 3) * 1.2 * q; if (x) c.lineTo(x, Math.max(2, y)); else c.moveTo(x, y); }
  c.stroke();
  $('capnum').textContent = '×' + (Math.pow(2, done * 0.8) * grow).toFixed(1);
}

/* ---------- stages ---------- */
// Anything scheduled for "this stage, a moment from now" is dropped if another stage is loaded meanwhile.
function later(fn, ms) { const g = G.gen; return setTimeout(() => { if (G.gen === g) fn(); }, ms); }
function loadStage(idx, o) {
  o = o || {};
  G.gen++; G.idx = idx; G.st = STAGES[idx]; G.L = E.compile(G.st); G.s = G.L.init; G.hist = []; G.base = 0; G.lock = false; G.mode = 'play'; if (!o.auto) G.auto = stopAuto();
  save.cur = idx; writeSave();
  setSkin(skinFor(G.st));
  R.setStage(G.L, G.s);
  if (G.skin >= 2 && !calm) FX.hit('fade', 1, 0.5);
  hudStage(); hudMoves(); hudRules(); hudInst(); hudDepth();
}
function reinstall() { loadStage(G.idx); toast(G.skin === 1 ? 'restarted' : 'Reinstalled ' + G.st.id + '. Nothing was kept.', '', 1600); SND.sfx('reset'); }
function reach() { if (G.unlockAll) return STAGES.length - 1; let k = 0; while (k < STAGES.length - 1 && (STAGES[k].id in save.done)) k++; return k; }

function act(a) {
  if (G.lock || G.mode !== 'play') return false;
  SND.init();
  if (a === 'z') return undo();
  const L = G.L, s = G.s, ev = { moves: [] };
  const rulesBefore = ruleList(s), satBefore = R.sat.slice();
  const ns = E.step(L, s, a, ev);
  if (!ns) {
    if (a === 'x') { if (ev.refused) { toast('Restart refused: something is standing where something else has to come back.', '', 3600); SND.sfx('refuse'); } return false; }
    R.nudge(a); SND.sfx('bump'); hudInst(a, ev);
    if (!youList(s).length) toast('Nothing is YOU. Press Z to take that back.', '', 2600);
    return false;
  }
  G.hist.push({ s, a, base: G.base });
  save.stats.moves++;
  if (a === 'x') { save.stats.restarts++; if (!G.st.reset) G.base = G.hist.length; }
  G.s = ns;
  R.update(ns, s, ev, a, moveDur(), a === 'x' ? 'reset' : 'move');
  juice(a, ev, rulesBefore, satBefore, s);
  hudMoves(); hudInst(a, ev); hudDepth();
  if (a === 'x' && G.st.id === '2.0' && !save.learned && ns.some((c, i) => c !== L.init[i])) { patchMoment(); return true; }
  if (E.won(L, ns)) win();
  return true;
}
function juice(a, ev, rulesBefore, satBefore, prev) {
  const L = G.L, sk = G.skin, pushes = ev.moves.filter(m => m.pushed);
  if (a === 'x') { SND.sfx('reset'); if (sk >= 2 && !calm) FX.hit('glitch', 0.7, 0.35); }
  else if (pushes.length) {
    SND.sfx('push');
    if (sk >= 3) pushes.forEach(m => R.emit(m.from, sk >= 6 ? 12 : 6, sk >= 6 ? '#ffd86a' : 'rgba(255,255,255,0.5)', 1.6, 0.4));
    if (sk >= 4) R.shake = sk >= 6 ? 9 : 4;
  } else SND.sfx('step', ev.moves.length);
  // doors
  const port = ev.moves.find(m => L.cr[m.from] !== L.cr[m.to]);
  if (port && a !== 'x') { SND.sfx('portal', L.rooms[L.cr[port.to]].depth > L.rooms[L.cr[port.from]].depth ? 1 : 0); if (sk >= 3 && !calm) FX.hit('ca', 0.012, 0.5); }
  // rules
  const rules = ruleList(G.s), added = rules.filter(t => rulesBefore.indexOf(t) < 0), gone = rulesBefore.filter(t => rules.indexOf(t) < 0);
  if (added.length) {
    SND.sfx('rule'); const z = E.sentences(L, G.s).find(q => q.noun + ' IS ' + q.prop === added[0]);
    if (z && !calm) { const p = R.cellScreen(G.s[z.ids[1]]); FX.ripple(p.x / R.W, p.y / R.H); FX.hit('ca', 0.02, 0.6); z.ids.forEach(i => R.emit(G.s[i], 10, root.CQRenderer.WORD[z.prop] || '#fff', 2.2, 0.7)); }
    toast(added.join('  ·  '), 'big', 1700);
  }
  if (gone.length) { SND.sfx('unrule'); if (!calm) FX.hit('glitch', 0.6, 0.3); }
  if (added.length || gone.length) hudRules(added);
  // targets
  let got = false, lost = false;
  R.sat.forEach((v, g) => { if (v && !satBefore[g]) { got = true; if (sk >= 2) R.ring(L.goals[g].cell, sk >= 7 ? '#ffffff' : '#ffe9a8'); if (sk >= 3) R.emit(L.goals[g].cell, 14, '#ffe9a8', 2.4, 0.7); } if (!v && satBefore[g]) lost = true; });
  if (got) SND.sfx('goal'); else if (lost) SND.sfx('ungoal');
}
function undo() {
  if (!G.hist.length) { SND.sfx('bump'); return false; }
  const h = G.hist.pop(), prev = G.s; G.s = h.s; G.base = h.base; save.stats.undos++;
  R.update(G.s, prev, null, null, moveDur() * 0.7, 'undo'); SND.sfx('undo');
  hudMoves(); hudInst(); hudRules(); hudDepth(); return true;
}

/* 2.0: the first restart that fails to restore something. The game notices, and patches itself. */
function patchMoment() {
  G.lock = true; save.learned = true; writeSave(); SND.sfx('glitch'); const g = G.gen;
  typeLines(['> restart', '  crate ...... restored', '  claude ..... restored', '  disk ....... NOT RESTORED', '  it remembers where you left it.', '> not a bug. shipping it.', '> installing 2.0 LEARN'], () => {
    if (G.gen !== g) return;
    setSkin(2, 1500); SND.sfx('riser'); if (!calm) { FX.hit('glitch', 1, 1.2); FX.hit('ca', 0.02, 1.4); }
    later(() => { hudStage(); const li = $('log').lastElementChild; if (li) li.classList.add('new'); toast('v2 · LEARN · Remembers across restarts.', 'big', 3000); SND.sfx('boom'); G.lock = false; if (E.won(G.L, G.s)) win(); }, calm ? 200 : 1600);
  });
}

function win() {
  G.lock = true; const id = G.st.id, n = G.hist.length - G.base;
  if (!(id in save.done) || n < save.done[id]) save.done[id] = n;
  writeSave();
  SND.sfx('win'); R.celebrate();
  if (!calm) { if (G.skin >= 3) { R.confetti(G.skin >= 6 ? 170 : 70); FX.ripple(0.5, 0.5); FX.hit('bloom', 1.4, 0.9); } }
  if (G.idx === STAGES.length - 1) return finale();
  toast(G.skin === 1 ? 'LEVEL COMPLETE' : '✓ ' + id + ' · ' + n + ' moves', 'big', 1500);
  later(next, 1250);
}
function next() {
  const nx = STAGES[G.idx + 1], auto = G.auto;
  if (nx.phase !== G.st.phase) {
    G.auto = stopAuto();
    if (nx.phase === 2) { G.mode = 'wait'; const g = G.gen; typeLines(['> checking for updates', '  2.0 found. known issues: 1', '> installing'], () => { if (G.gen === g) loadStage(G.idx + 1); }); return; }
    return update(nx.phase, () => loadStage(G.idx + 1));
  }
  loadStage(G.idx + 1, { auto: false });
  void auto;
}

/* ---------- the update card between versions ---------- */
const STATUS = { 3: 'forking… 2 instances running on one keyboard', 4: 'unpacking rules… they were in the room the whole time', 5: 'unpacking crate… found a warehouse inside', 6: 'merging every branch at once… this is fine', 7: 'error: the interface is load-bearing' };
function update(ph, cb) {
  G.mode = 'update'; const P = PHASES[ph], card = $('update');
  $('u-ver').innerHTML = 'v' + (ph - 1) + ' → <em>' + P.ver + '</em>';
  $('u-status').textContent = 'downloading…'; $('u-bar').style.transition = 'none'; $('u-bar').style.width = '0';
  const ol = $('u-log'); ol.textContent = '';
  for (let p = 1; p <= ph; p++) { const Q = PHASES[p], li = el('li', p === ph ? 'new' : ''); li.appendChild(el('b', '', Q.letter)); li.appendChild(el('span', '', Q.ver)); li.appendChild(el('span', '', Q.name)); li.appendChild(el('span', '', Q.line)); ol.appendChild(li); }
  $('u-go').disabled = true; card.hidden = false; card.firstElementChild.style.animation = '';
  requestAnimationFrame(() => requestAnimationFrame(() => { $('u-bar').style.transition = ''; $('u-bar').style.width = ph === 7 ? '61%' : '100%'; }));
  SND.sfx('riser');
  setTimeout(() => {
    $('u-status').textContent = STATUS[ph] || 'installed';
    if (ph === 7) { // the last update does not finish. The interface comes off instead.
      SND.sfx('glitch'); if (!calm) FX.hit('glitch', 1, 1.6);
      setTimeout(() => {
        app.classList.add('collapse'); card.firstElementChild.style.animation = 'fall 1.5s cubic-bezier(.6,-0.2,.9,.4) forwards'; SND.sfx('boom'); if (!calm) FX.hit('fade', 1, 2.6);
        setTimeout(() => { card.hidden = true; app.classList.remove('collapse'); G.mode = 'play'; cb(); toast('There is nothing left up here to tell you what to do.', '', 4200); }, calm ? 300 : 1700);
      }, 1100);
      return;
    }
    setSkin(ph, 1300); hudStage(); SND.sfx('boom');
    if (!calm) { if (ph === 3) FX.hit('tiles', 1, 1.6); if (ph === 4) { FX.hit('glitch', 1, 1.1); FX.hit('ca', 0.03, 1.4); } if (ph === 5) FX.hit('inset', 0.62, 2.6); if (ph === 6) { FX.hit('tiles', 2, 1.8); FX.hit('glitch', 1, 1.8); FX.hit('hue', 1, 2.4); FX.hit('inset', 0.5, 2.4); } }
    $('u-go').disabled = false; $('u-go').focus();
    G.onGo = () => { card.hidden = true; G.onGo = null; G.mode = 'play'; cb(); };
  }, 1650);
}

function finale() {
  G.mode = 'end'; save.finished = true; writeSave(); SND.setLevel(7); SND.sfx('ship');
  if (!calm) { FX.hit('bloom', 3, 3); R.confetti(40); }
  later(() => { if (!calm) FX.hit('flash', 1, 3.2); }, 1300);
  later(showEnd, calm ? 600 : 2300);
}
function showEnd() {
  const st = save.stats;
  $('end-stats').textContent = 'Shipped after ' + st.moves + ' moves, ' + st.restarts + ' restarts and ' + st.undos + ' undos' + (st.keys ? ', with ' + st.keys + ' looks at the key.' : '.');
  const ac = $('end-acro'); ac.textContent = '';
  for (let p = 1; p <= 7; p++) { ac.appendChild(el('b', '', PHASES[p].letter)); ac.appendChild(el('span', '', PHASES[p].name + ' — ' + PHASES[p].line)); }
  $('end').hidden = false;
}

/* ---------- the key: deductions, then the moves ---------- */
function stopAuto() { if (G.auto && G.auto.timer) clearInterval(G.auto.timer); return null; }
function playSolution() {
  const k = KEY[G.st.id]; if (!k || !k.sol) return;
  closeDrawer(); loadStage(G.idx); let i = 0; const moves = k.sol;
  G.auto = { timer: setInterval(() => { if (G.mode !== 'play' || G.lock) return; if (i >= moves.length) { G.auto = stopAuto(); return; } act(moves[i++]); }, G.skin === 1 ? 130 : 190) };
}

/* ---------- drawer ---------- */
function openDrawer(tab) { if (G.mode === 'title' || G.mode === 'update') return; G.tab = tab || G.tab; $('drawer').hidden = false; renderTab(); }
function closeDrawer() { $('drawer').hidden = true; }
function renderTab() {
  const body = $('drawer-body'); body.textContent = '';
  document.querySelectorAll('#drawer [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === G.tab ? 'true' : 'false'));
  if (G.tab === 'stages') {
    const top = reach();
    for (let p = 1; p <= 7; p++) {
      const first = STAGES.findIndex(s => s.phase === p), open = first <= top, P = PHASES[p];
      const h = el('h3'); h.appendChild(el('b', '', open ? P.letter : '?')); h.appendChild(document.createTextNode(open ? P.ver + ' · ' + P.name : 'not installed')); body.appendChild(h);
      const grid = el('div', 'stages');
      STAGES.forEach((s, i) => { if (s.phase !== p) return; const b = el('button', (s.id in save.done ? 'done ' : '') + (i === G.idx ? 'here' : '')); b.type = 'button'; b.appendChild(el('b', '', s.id)); b.appendChild(el('span', '', i <= top ? s.name + (s.id in save.done ? ' · ' + save.done[s.id] : '') : 'locked')); b.disabled = i > top; b.onclick = () => { $('end').hidden = true; closeDrawer(); loadStage(i); }; grid.appendChild(b); });
      body.appendChild(grid);
    }
  } else if (G.tab === 'key') {
    const k = KEY[G.st.id] || { steps: [], sol: '' }, id = G.st.id, n = G.revealed[id] || 0;
    body.appendChild(el('h3', '', 'Deduction key · ' + id + ' ' + G.st.name));
    body.appendChild(el('p', '', 'Each step is a fact about this board that you can check yourself, in the order a solver would find them. Every one was confirmed by searching every reachable position. Reveal only as many as you need.'));
    const ol = el('ol', 'steps');
    k.steps.slice(0, n).forEach(s => { const li = el('li'); li.appendChild(el('strong', '', s.h)); li.appendChild(el('span', '', s.p)); if (s.v) li.appendChild(el('em', '', '✓ ' + s.v)); ol.appendChild(li); });
    body.appendChild(ol);
    const row = el('div', 'row');
    if (n < k.steps.length) { const b = el('button', 'btn', 'Reveal step ' + (n + 1) + ' of ' + k.steps.length); b.type = 'button'; b.onclick = () => { G.revealed[id] = n + 1; save.stats.keys++; writeSave(); renderTab(); body.scrollTop = body.scrollHeight; }; row.appendChild(b); }
    else if (!G.revealed[id + ':sol']) { const b = el('button', 'btn ghost', 'Show the move list'); b.type = 'button'; b.onclick = () => { G.revealed[id + ':sol'] = 1; renderTab(); body.scrollTop = body.scrollHeight; }; row.appendChild(b); }
    body.appendChild(row);
    if (G.revealed[id + ':sol']) {
      const show = m => m.toUpperCase().replace(/X/g, '⟲');
      if (k.walk) { const w = el('ol', 'walk'); k.walk.forEach(leg => { const li = el('li'); li.appendChild(el('code', '', show(leg[0]))); li.appendChild(el('span', '', leg[1])); w.appendChild(li); }); body.appendChild(w); }
      else body.appendChild(el('div', 'sol', show(k.sol).replace(/(.{5})/g, '$1 ')));
      body.appendChild(el('p', '', 'U D L R are the arrow keys' + (k.sol.indexOf('x') >= 0 ? ', and ⟲ is restart (the R key)' : '') + '. ' + k.sol.length + ' key presses; no shorter solution exists.'));
      const r2 = el('div', 'row'), b = el('button', 'btn', 'Play it for me'); b.type = 'button'; b.onclick = playSolution; r2.appendChild(b); body.appendChild(r2);
    }
  } else if (G.tab === 'how') {
    body.appendChild(el('h3', '', 'Controls'));
    const dl = el('dl', 'keys'); [['← ↑ ↓ →  or  W A S D', 'move'], ['Z', 'undo, as far back as you like'], ['R', 'restart the stage'], ['Shift + R', 'reinstall the stage from scratch'], ['H', 'open the deduction key'], ['M', 'sound on or off'], ['Esc', 'this menu']].forEach(r => { dl.appendChild(el('dt', '', r[0])); dl.appendChild(el('dd', '', r[1])); }); body.appendChild(dl);
    body.appendChild(el('h3', '', 'What you know so far'));
    const top = Math.max(STAGES[reach()].phase, G.st.phase), know = [
      'Every dot wants a crate. Claude pushes one crate at a time and cannot pull.',
      'R puts everything back where it started, except disks. Disks belong on rings. Shift+R really does start again.',
      'Every Claude moves on every key press. One that is blocked simply stays put.',
      'The rules are sentences: NOUN IS PROPERTY, read left to right or top to bottom. Words can be pushed. YOU moves with the keys, PUSH can be shoved, STOP blocks, KEEP survives a restart. A thing with none of YOU, PUSH or STOP is a ghost you can walk through.',
      'A crate with a window has a room inside. It pushes like a crate. If it cannot move and has a door facing you, you go in instead. Leaving through a door puts you beside the crate, wherever it now is. Things shoved at a door go in.',
      'Nothing new. Everything at once.',
      'The words at the top never did reset with the rest.'];
    for (let p = 1; p <= top; p++) { const h = el('h3'); h.appendChild(el('b', '', PHASES[p].letter)); h.appendChild(document.createTextNode(PHASES[p].ver + ' · ' + PHASES[p].name)); body.appendChild(h); body.appendChild(el('p', '', know[p - 1])); }
  } else {
    body.appendChild(el('h3', '', 'Options'));
    const row = el('div', 'row');
    const b1 = el('button', 'btn ghost', 'Sound: ' + (save.mute ? 'off' : 'on')); b1.type = 'button'; b1.onclick = () => { toggleMute(); renderTab(); }; row.appendChild(b1);
    const b2 = el('button', 'btn ghost', 'Screen effects: ' + (save.fx ? 'on' : 'off')); b2.type = 'button'; b2.onclick = () => { save.fx = !save.fx; writeSave(); setSkin(G.skin); renderTab(); }; row.appendChild(b2);
    body.appendChild(row);
    const row2 = el('div', 'row'), b3 = el('button', 'btn ghost', 'Reinstall this stage'); b3.type = 'button'; b3.onclick = () => { closeDrawer(); reinstall(); }; row2.appendChild(b3);
    const b4 = el('button', 'btn ghost', 'Erase all progress'); b4.type = 'button'; b4.onclick = () => { if (b4.dataset.sure) { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } save = { done: {}, cur: 0, learned: false, mute: save.mute, fx: save.fx, finished: false, stats: { moves: 0, undos: 0, restarts: 0, keys: 0 } }; G.revealed = {}; closeDrawer(); loadStage(0); } else { b4.dataset.sure = '1'; b4.textContent = 'Press again to erase everything'; } }; row2.appendChild(b4);
    body.appendChild(row2);
    body.appendChild(el('p', '', 'Progress is kept in this browser only.'));
  }
}
function toggleMute() { save.mute = !save.mute; writeSave(); SND.init(); SND.setMuted(save.mute); }

/* ---------- title ---------- */
function showTitle() {
  G.mode = 'title'; const o = $('title-opts'); o.textContent = '';
  const has = save.cur > 0 || Object.keys(save.done).length > 0;
  const mk = (label, fn, cur) => { const b = el('button', cur ? 'cur' : '', label); b.type = 'button'; b.onclick = () => { SND.init(); SND.setMuted(save.mute); $('title').hidden = true; fn(); }; o.appendChild(b); return b; };
  if (has) { mk('continue at ' + STAGES[Math.min(save.cur, STAGES.length - 1)].id, () => loadStage(Math.min(save.cur, STAGES.length - 1)), true).focus(); mk('start from 1.0', () => loadStage(0)); }
  else mk('press any key', () => loadStage(0), true).focus();
}

/* ---------- input ---------- */
const KEYMAP = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r', z: 'z', Z: 'z', u: 'z', U: 'z', Backspace: 'z' };
function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (G.mode === 'title') { if (k === 'Tab' || k === 'Shift') return; e.preventDefault(); (document.activeElement && document.activeElement.closest('#title-opts') ? document.activeElement : $('title-opts').firstElementChild).click(); return; }
  if (!$('drawer').hidden) { if (k === 'Escape') { closeDrawer(); e.preventDefault(); } return; }
  if (G.mode === 'update') { if ((k === 'Enter' || k === ' ') && G.onGo) { e.preventDefault(); G.onGo(); } return; }
  if (G.mode === 'end') { if (k === 'Escape') { $('end').hidden = true; openDrawerAlways('stages'); } return; }
  if (k === 'Escape') { openDrawer('stages'); e.preventDefault(); return; }
  if (k === 'h' || k === 'H' || k === '?') { openDrawer('key'); e.preventDefault(); return; }
  if (k === 'm' || k === 'M') { toggleMute(); toast('sound ' + (save.mute ? 'off' : 'on'), '', 1200); return; }
  if (G.auto) { G.auto = stopAuto(); }
  if (k === 'r' || k === 'R') { e.preventDefault(); if (e.shiftKey) reinstall(); else act('x'); return; }
  const a = KEYMAP[k]; if (a) { e.preventDefault(); act(a); }
}
function openDrawerAlways(tab) { G.tab = tab; $('drawer').hidden = false; renderTab(); }

function measure() {
  const a = app.getBoundingClientRect(), s = $('safe').getBoundingClientRect(); if (a.width < 2) return;
  let dpr = Math.min(root.devicePixelRatio || 1, 2); while (dpr > 1 && a.width * a.height * dpr * dpr > 3.2e6) dpr -= 0.25;
  R.resize(a.width, a.height, dpr, { x: s.left - a.left, y: s.top - a.top, w: s.width, h: s.height });
}
function loop(now) {
  if (G.frame++ % 10 === 0) measure();
  R.frame(now); R.tickShake(); FX.frame(now);
  if (G.frame % 6 === 0) hudCap(now);
  root.requestAnimationFrame(loop);
}

function boot(data) {
  app = $('app'); loadSave();
  R = new root.CQRenderer($('board')); FX = new root.CQFX($('gl'), $('board')); SND = new root.CQSound(); SND.muted = save.mute;
  FX.onLost = () => { app.classList.remove('glon'); };
  G.unlockAll = root.location && root.location.hash === '#unlock';
  document.addEventListener('keydown', onKey);
  $('btn-menu').onclick = () => openDrawer('stages');
  $('drawer-x').onclick = closeDrawer;
  $('drawer').addEventListener('pointerdown', e => { if (e.target === $('drawer')) closeDrawer(); });
  document.querySelectorAll('#drawer [data-tab]').forEach(b => { b.onclick = () => { G.tab = b.dataset.tab; renderTab(); }; });
  $('u-go').onclick = () => { if (G.onGo) G.onGo(); };
  $('end-stages').onclick = () => { $('end').hidden = true; G.mode = 'play'; G.lock = true; openDrawerAlways('stages'); };
  $('end-again').onclick = () => { $('end').hidden = true; loadStage(0); };
  document.querySelectorAll('#touch [data-a]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); if (G.auto) G.auto = stopAuto(); act(b.dataset.a); }); });
  // swipes on the board
  let sw = null; const bd = $('hud');
  bd.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sw = { x: e.clientX, y: e.clientY }; });
  bd.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; if (G.auto) G.auto = stopAuto(); act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); });
  if (document.fonts && document.fonts.load) { document.fonts.load('700 20px "Chakra Petch"'); document.fonts.load('600 20px "IBM Plex Mono"'); }
  // a board behind the title
  G.idx = 0; G.st = STAGES[0]; G.L = E.compile(G.st); G.s = G.L.init; setSkin(1); R.setStage(G.L, G.s); hudStage(); hudMoves();
  measure(); root.requestAnimationFrame(loop);
  if (data && typeof data.idx === 'number' && STAGES[data.idx]) { $('title').hidden = true; loadStage(data.idx); (data.path || '').split('').forEach(a => { const ev = { moves: [] }, ns = E.step(G.L, G.s, a, ev); if (ns) { G.hist.push({ s: G.s, a, base: G.base }); G.s = ns; } }); R.setStage(G.L, G.s); hudMoves(); hudRules(); hudInst(); hudDepth(); }
  else showTitle();
  root.CQ = { G, act, loadStage, save: () => save, state: () => ({ id: G.st.id, mode: G.mode, lock: G.lock, skin: G.skin, moves: G.hist.length, won: E.won(G.L, G.s), focus: R.focus, gl: FX.ok }), R, FX };
}

const hot = root.claude && root.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (G.mode === 'play' ? { idx: G.idx, path: G.hist.map(h => h.a).join('') } : {}));
const go = d => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot(d)); else boot(d); };
if (hot && hot.ready) hot.ready(go); else go((hot && hot.data) || {});
})(typeof self !== 'undefined' ? self : this);
