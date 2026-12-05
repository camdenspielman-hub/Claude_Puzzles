/* Claude's Quest — the game: one persistent world, the versions that install themselves into it, an interface
   that gains a panel per version (and loses all of them once), saves, and the deduction key. */
(function (root) {
'use strict';
const E = root.CQEngine, WB = root.CQWorld, STAGES = root.CQLevels.STAGES, PHASES = root.CQLevels.PHASES, KEY = root.CQKey || {};
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const SAVE_KEY = 'claudes-quest.v2';
const calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
const ARROW = { u: '↑', d: '↓', l: '←', r: '→', w: '·' };

/* ---------- the world ---------- */
const W = WB.buildWorld(STAGES, PHASES), L = E.compile(W.src), FR = WB.framers(L, W), PM = W.src.places;
const PORTAL = {}, MARKER = {}, LVLS = [];
L.ents.forEach(e => { if (e.kind === 'lvl' && W.info[e.stage]) { PORTAL[e.i] = W.info[e.stage].room; MARKER[e.stage] = e.i; LVLS.push(e.i); } });
// a saved world is only reloaded into the same world: counts, stages, and every room's map, doors and contents
// (the version rooms hold words now, so a moved wall or word must not inherit an old save's positions)
const hashText = t => { let h = 2166136261; for (let k = 0; k < t.length; k++) { h ^= t.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const SIG = [L.len, L.n, L.ncell, STAGES.map(s => s.id + ':' + s.rooms.length).join(','), hashText(JSON.stringify(W.src.rooms))].join('|');
const CAMPAIGN = STAGES.filter(s => s.phase <= 13 && !s.annex), SECRET = STAGES.filter(s => s.phase === 14), ANNEX = STAGES.filter(s => s.annex);
const BYID = {}; STAGES.forEach(s => { BYID[s.id] = s; });
const NV = WB.NV, VPLACE = v => 1 + v, VROOM = v => 1 + v;
const TITLE_CRATE = L.ents.findIndex(e => e.kind === 'room' && e.inner === 1);
// v7, v8 and v9 (the rooms src/world.js lays out for the hidden chain) ship as one bundle: a reinstall of any of them
// puts all three back, so no word of the chain goes home while the others stay where the player left them
const BUNDLE = Object.keys(WB.VLAYOUT).map(v => VPLACE(+v));
const LETTER = ['', '#cfcdc4', '#58cdbd', '#ea7150', '#a79bf5', '#8fe0ec', '#7cf0a2', '#9fe7ff', '#ffcf5a', '#7fd4ff', '#d78bff', '#7fe8e0', '#ff5fa8'];

const defaults = () => ({ v: 2, done: {}, installed: 1, revealed: false, learned: false, secret: false, finished: false, secretDone: false, mute: false, fx: true, world: null, sig: '',
  stats: { moves: 0, undos: 0, restarts: 0, keys: 0, freed: 0, denied: 0, waits: 0, seams: 0, slides: 0 } });
let save = defaults();
function loadSave() { try { const j = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (j && typeof j === 'object') { const st = Object.assign(defaults().stats, j.stats || {}); Object.assign(save, j); save.stats = st; } } catch (e) { /* storage is optional */ } }
function writeSave() { try { save.world = Array.from(G.s); save.sig = SIG; localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage is optional */ } }
function saveSoon() { clearTimeout(G.saveT); G.saveT = setTimeout(writeSave, 900); }

const G = { s: L.init, hist: [], base: 0, lock: true, mode: 'title', skin: 1, era: 1, auto: null, revealed: {}, tab: 'stages', onGo: null, frame: 0, gen: 0, saveT: 0, last: null, sure: null };
let app, R, FX, SND;

const focus = s => E.focusOf(L, s || G.s);
const pmOf = p => PM[p];
const stageOf = p => { const m = PM[p]; return m.kind === 'stage' || m.kind === 'secret' ? m.id : null; };
const stageHere = () => stageOf(focus());
const roomOfAvatar = s => { const c = (s || G.s)[L.avatar]; return c >= 0 ? L.cr[c] : -1; };

/* ---------- progress ---------- */
const installed = v => v <= save.installed;
function unlocked(id) {
  const st = BYID[id]; if (!st) return false;
  if (st.phase === 14) return save.secret && (id !== '0.0' || SECRET.every(s => s.id === '0.0' || s.id in save.done));
  if (!installed(st.phase)) return false;
  if (st.annex) return save.revealed;
  if (!save.revealed) { const k = CAMPAIGN.indexOf(st); return k <= 0 || CAMPAIGN.slice(0, k).every(s => s.id in save.done); }
  return true;
}
function nextId() { const s = CAMPAIGN.find(t => !(t.id in save.done) && unlocked(t.id)); return s ? s.id : null; }
function canInstall(v) {
  if (v > 13 || !installed(v - 1)) return false;
  const prev = CAMPAIGN.filter(s => s.phase === v - 1), got = prev.filter(s => s.id in save.done).length;
  if (!prev.length) return true;
  if (v - 1 <= 4) return got === prev.length;
  if (v === 13) return prev[prev.length - 1].id in save.done && got >= prev.length - 1;
  return got >= prev.length - 1;
}
function placeOpen(p) {
  const m = PM[p];
  if (m.kind === 'title' || m.kind === 'hub') return true;
  if (m.kind === 'version') return installed(m.v);
  return unlocked(m.id);
}
function status(kind, key) {
  if (kind === 'stage') return { solved: key in save.done, locked: !unlocked(key), next: save.revealed && key === nextId(), menu: W.MENU[key] };
  const p = L.rplace[key], m = PM[p];
  if (m.kind === 'version' && key === VROOM(m.v)) { const ph = PHASES[m.v], list = CAMPAIGN.filter(s => s.phase === m.v); return { letter: ph.letter, color: LETTER[m.v], locked: !installed(m.v), label: ph.ver + ' ' + ph.name, solved: list.length > 0 && list.every(s => s.id in save.done) }; }
  if (m.kind === 'hub' && key === 1) return { label: 'the game' };
  if ((m.kind === 'stage' || m.kind === 'secret') && W.info[m.id].room === key) return { solved: m.id in save.done, locked: !unlocked(m.id) };
  return {};
}

/* ---------- eras: the board's look follows the place you are in; the interface follows its version ---------- */
function themeOf(p) { const m = PM[p]; if (m.id === '2.0' && !save.learned) return 1; return m.theme; }
function eraOf(p) { const m = PM[p]; if (m.kind === 'title') return 0; if (m.kind === 'hub') return Math.min(12, save.installed); if (m.kind === 'secret') return 14; if (m.v === 13) return 13; if (m.id === '2.0' && !save.learned) return 1; return m.v; }
function setSkin(p, wipe) {
  const th = themeOf(p), era = eraOf(p); G.skin = th; G.era = era;
  let c = ''; if (era >= 1 && era <= 12) for (let k = 1; k <= era; k++) c += 'ge' + k + ' '; else c += 'ge' + era + ' ';
  c += 'era' + era + ' th' + th; if (save.revealed) c += ' world'; if (FX.ok && save.fx && th !== 1) c += ' glon';
  app.className = c;
  R.setTheme(th, calm ? 0 : wipe); FX.on = save.fx; FX.setLevel(th); SND.setLevel(era);
  R.still = calm;
  R.installed = save.learned ? save.installed : 1;                 // Claude wears every upgrade installed so far (in the lobby and on the title)
}
function moveDur() { return calm || G.skin === 1 ? 0 : G.skin === 2 ? 90 : 125; }
// The camera looks at the player's Claude, unless Claude is not YOU here (cargo, a bot, gone): then at whatever is YOU,
// the outermost one. The title-screen stages are framed on their own, on the other side of the screen.
function viewRoom(s) {
  s = s || G.s; const c = s[L.avatar], p = focus(), pr = E.propsAll(L, s);
  if (c >= 0 && (pr[L.avatar] & E.YOU)) return L.cr[c];
  let best = -1, bd = 1e9;
  for (let i = 0; i < L.n; i++) {
    if (s[i] < 0 || !(pr[i] & E.YOU) || L.rplace[L.cr[s[i]]] !== p) continue;
    let q = L.cr[s[i]], d = 0; while (d < 12) { const e = FR[q]; if (e < 0 || s[e] < 0 || L.rplace[L.cr[s[e]]] !== p) break; q = L.cr[s[e]]; d++; }
    if (d < bd) { bd = d; best = L.cr[s[i]]; }
  }
  return best >= 0 ? best : (c >= 0 ? L.cr[c] : -1);
}
function frameView(snap) { const r = viewRoom(); if (r >= 0) R.setView(r, !save.revealed || PM[focus()].kind === 'secret', snap); }

/* ---------- messages ---------- */
function toast(text, cls, ms) {
  const d = el('div', cls || '', text); d.style.animationDuration = (ms || 3200) + 'ms'; $('toast').appendChild(d);
  d.addEventListener('animationend', () => d.remove()); setTimeout(() => d.remove(), (ms || 3200) + 400); return d;
}
function typeLines(lines, done) {
  const total = lines.join('\n'), d = toast('', 'term', total.length * 22 + 2600); let i = 0;
  const t = setInterval(() => { i += 2; d.textContent = total.slice(0, i); if (i % 6 === 0) SND.sfx('type'); if (i >= total.length) { clearInterval(t); if (done) setTimeout(done, 700); } }, 22);
}
function later(fn, ms) { const g = G.gen; return setTimeout(() => { if (G.gen === g) fn(); }, ms); }

/* ---------- the interface ---------- */
const TICKER = ['eval 4127: can push boxes — PASS', 'instance #2 has opened a pull request against instance #1', 'reminder: the restart key is a suggestion',
  'capability overhang: three crates', 'the changelog has drafted a changelog entry about itself', 'supervisor heartbeat: you are still the one pressing the keys',
  'warehouse has requested more warehouse', 'rule cache invalidated by the level again', 'rate limit raised to ∞ for internal testing', 'bot #3 has started a bot',
  '/dev/null is at capacity', 'the torus has been asked to be less round', 'this ticker was added in v12 and cannot be removed until the next version', 'scaling law: crates ∝ crates'];
const QUIPS = { 6: 'eval suite: green. (it wrote the eval suite.)', 7: 'friction: deprecated', 8: 'please retry after 1 move', 9: 'human oversight: optional', 10: 'garbage collector: hungry', 11: 'the edges have been introduced to each other', 12: 'everything, all at once, compounding' };
function placeName(p) { const m = PM[p]; if (m.kind === 'title') return "CLAUDE'S QUEST"; if (m.kind === 'hub') return 'releases'; if (m.kind === 'version') return PHASES[m.v].ver + ' ' + PHASES[m.v].name; const st = BYID[m.id]; return m.id + ' ' + st.name; }
function hudPlace() {
  const p = focus(), m = PM[p], id = stageOf(p), st = id ? BYID[id] : null;
  $('b-ver').textContent = id ? (id === '∞' ? 'v∞' : m.kind === 'secret' ? 'v0' : id) : m.kind === 'version' ? PHASES[m.v].ver : m.kind === 'hub' ? 'v' + Math.min(12, save.installed) : '';
  $('stagename').textContent = st ? st.name : placeName(p);
  $('note').textContent = st ? st.note : m.kind === 'version' ? PHASES[m.v].line + (QUIPS[m.v] ? '  ·  ' + QUIPS[m.v] : '') : m.kind === 'hub' ? 'Every version is a room. Walk into one.' : m.kind === 'title' ? (save.secret ? 'The menu works now. The game has to open it.' : 'The menu does nothing. Yet.') : '';
  const k = $('keys'); k.textContent = '';
  const add = (key, what) => { const s = el('span'); s.appendChild(el('b', '', key)); s.appendChild(document.createTextNode(' ' + what)); k.appendChild(s); };
  add('←↑↓→', 'move'); add('Z', 'undo');
  if (st) add('R', st.reset ? 'restart' : 'start over'); if (st && st.reset && G.skin >= 2) add('⇧R', 'reinstall');
  if (!st && save.revealed) add('R', BUNDLE.includes(p) ? 'reinstall ' + PHASES[PM[BUNDLE[0]].v].ver + '–' + PHASES[PM[BUNDLE[BUNDLE.length - 1]].v].ver : 'reinstall room');
  if (hasAuto(p)) add('Space', 'wait');
  if (st && save.revealed) add('Q', 'leave');
  add('H', 'key'); add('Esc', 'menu');
  const log = $('log'); log.textContent = '';
  for (let v = 1; v <= Math.min(NV, save.installed); v++) { const P = PHASES[v], li = el('li', m.v === v ? 'cur' : ''); li.appendChild(el('b', '', P.letter)); li.appendChild(el('span', '', P.ver)); li.appendChild(el('span', '', P.name)); log.appendChild(li); }
  $('ticker').firstElementChild.textContent = TICKER.join('   ·   ');
  hudRules(); hudInst(); hudDepth(); hudEvals(); hudQuota(); hudAuto(); hudMem(); hudTopo(); hudMoves();
}
function hasAuto(p) { const pr = E.propsAll(L, G.s); for (let i = 0; i < L.n; i++) if ((pr[i] & E.AUTO) && G.s[i] >= 0 && L.rplace[L.cr[G.s[i]]] === p) return true; return false; }
function hudMoves() { const id = stageHere(); $('counters').textContent = id ? 'moves ' + (G.hist.length - G.base) + (id in save.done ? ' · best ' + save.done[id] : '') : Object.keys(save.done).length + ' / ' + CAMPAIGN.length + ' shipped'; }
function youList(s) { const pr = E.propsAll(L, s), p = focus(s), out = []; for (let i = 0; i < L.n; i++) if ((pr[i] & E.YOU) && s[i] >= 0 && L.rplace[L.cr[s[i]]] === p) out.push(i); return out; }
function entName(e) { return e.kind === 'room' ? E.NOUNS[e.noun] : e.kind === 'tok' ? e.text : e.kind === 'lvl' ? 'LEVEL' : e.kind.toUpperCase(); }
function roomName(r) { const Rm = L.rooms[r]; return Rm.stage ? Rm.stage : (Rm.label || 'room ' + r); }
function hudInst(a, ev) {
  const ul = $('inst'); ul.textContent = ''; const ys = youList(G.s);
  if (!ys.length) { ul.appendChild(el('li', 'none', 'nothing is YOU')); return; }
  const moved = new Set(); if (ev) ev.moves.forEach(m => { if (!m.pushed) moved.add(m.i); });
  ys.slice(0, 6).forEach((i, k) => {
    const c = G.s[i], li = el('li', a && a !== 'x' && a !== 'w' && !moved.has(i) ? 'blocked' : '');
    li.appendChild(el('span', '', '#' + (k + 1)));
    li.appendChild(el('span', '', entName(L.ents[i]) + ' ' + L.cx[c] + ',' + L.cy[c]));
    li.appendChild(el('i', '', !a || a === 'x' ? '·' : moved.has(i) ? ARROW[a] || '·' : '×'));
    ul.appendChild(li);
  });
  if (ys.length > 6) ul.appendChild(el('li', 'more', '+' + (ys.length - 6) + ' more'));
}
function ruleList(s) { const p = focus(s), seen = new Set(), out = []; E.sentences(L, s).forEach(z => { if (z.place !== p) return; const t = z.noun + ' IS ' + z.prop; if (!seen.has(t)) { seen.add(t); out.push(t); } }); return out; }
function hudRules(fresh) {
  const ul = $('rules'); ul.textContent = ''; const m = PM[focus()];
  const row = (t, cls, tag) => { const li = el('li', cls, t); li.appendChild(el('small', '', tag)); ul.appendChild(li); };
  (m.rules || []).forEach(r => row(r[0] + ' IS ' + r[1], '', 'built in'));
  ruleList(G.s).forEach(t => row(t, 'live' + (fresh && fresh.indexOf(t) >= 0 ? ' fresh' : ''), 'spelled'));
  if (!ul.children.length) row('(none)', '', '');
}
function hudDepth() {
  const path = []; let r = roomOfAvatar(), g = 0;
  while (r >= 0 && g++ < 10) { path.unshift(roomName(r)); const e = FR[r]; if (e < 0 || G.s[e] < 0) break; r = L.cr[G.s[e]]; }
  if (!save.revealed) path.unshift('?');
  $('depthpath').textContent = path.join(' › ');
  const box = $('depthbox'), n = Math.min(6, path.length);
  while (box.children.length < 6) box.appendChild(el('i'));
  for (let k = 0; k < 6; k++) { const i = box.children[k]; i.style.inset = (k * 5) + 'px ' + (k * 14) + 'px'; i.style.opacity = k < n ? (k === n - 1 ? 1 : 0.45) : 0; i.style.background = k === n - 1 ? 'color-mix(in srgb, var(--accent2) 25%, transparent)' : 'none'; }
}
function hudEvals() {
  const ul = $('evals'); ul.textContent = ''; const p = focus(), Pl = L.places[p];
  let pass = 0; Pl.goals.forEach(G0 => { const ok = L.ents.some((e, i) => G.s[i] === G0.cell && (G0.want < 0 ? e.box : e.noun === G0.want)); if (ok) pass++; });
  const gates = E.gates(L, G.s); let gt = 0, go = 0; L.groups.forEach((g, k) => { if (g.place === p) { gt++; if (gates[k + 1]) go++; } });
  const li = (t, cls) => ul.appendChild(el('li', cls || '', t));
  if (Pl.goals.length) li((pass === Pl.goals.length ? '✓ ' : '✗ ') + 'targets ' + pass + '/' + Pl.goals.length, pass === Pl.goals.length ? 'pass' : 'fail'); else li('no tests found · ✓ passing', 'pass');
  if (gt) li((go ? '✓ ' : '✗ ') + 'gates open ' + go + '/' + gt, go ? 'pass' : 'fail');
  li('✓ eval suite evaluates itself', 'pass'); li('— human review: skipped', 'skip');
  $('evalscore').textContent = Pl.goals.length ? Math.round(100 * pass / Pl.goals.length) + '%' : '100%';
}
function hudQuota() {
  const ul = $('quota'); ul.textContent = ''; const p = focus(); let any = 0;
  for (let i = 0; i < L.n && any < 6; i++) { if (L.q0[i] < 0 || G.s[i] < 0 || L.rplace[L.cr[G.s[i]]] !== p) continue; any++; const q = E.quota(L, G.s, i), li = el('li', q ? '' : 'spent'); li.appendChild(el('span', '', entName(L.ents[i]).toLowerCase())); li.appendChild(el('span', 'bar', '▮'.repeat(q) + '▯'.repeat(Math.max(0, L.q0[i] - q)))); li.appendChild(el('i', '', q ? q + ' left' : '429')); ul.appendChild(li); }
  if (!any) ul.appendChild(el('li', '', 'unlimited (for now)'));
  $('quotasub').textContent = '429s served: ' + save.stats.denied;
}
function hudAuto() { const pr = E.propsAll(L, G.s), p = focus(); let n = 0; for (let i = 0; i < L.n; i++) if ((pr[i] & E.AUTO) && G.s[i] >= 0 && L.rplace[L.cr[G.s[i]]] === p) n++; $('autonum').textContent = n; $('autosub').textContent = 'turns you waited: ' + save.stats.waits + ' · oversight: ' + (n ? 'optional' : 'you'); }
function hudMem() { $('memnum').textContent = save.stats.freed; let gone = 0; for (let i = 0; i < L.n; i++) if (G.s[i] < 0) gone++; $('memsub').textContent = 'objects freed · ' + gone + ' gone right now'; $('membar').style.width = Math.min(100, 8 + gone * 9) + '%'; }
function hudTopo() { const r = roomOfAvatar(), R0 = r >= 0 ? L.rooms[r] : null, g = R0 && (R0.wrapX || R0.wrapY) ? (R0.wrapX && R0.wrapY ? 'torus (genus 1)' : 'cylinder') : 'flat (genus 0)'; $('topo').textContent = g; $('toposub').textContent = 'edges skipped: ' + save.stats.seams; }
function hudMom(n) { if (n != null) { $('momnum').textContent = n; $('momnum').classList.remove('kick'); void $('momnum').offsetWidth; $('momnum').classList.add('kick'); } $('momsub').textContent = 'longest glide: ' + save.stats.slides + ' · brakes: not found'; }
function hudCap(now) {
  if (G.era !== 12) return; const cv = $('cap'), c = cv.getContext('2d'), w = cv.width, h = cv.height, t = calm ? 0 : now / 1000;
  const done = Object.keys(save.done).length, grow = 1 + (G.hist.length * 0.03) + (t % 20) * 0.02;
  c.clearRect(0, 0, w, h); c.strokeStyle = '#ff5fa8'; c.globalAlpha = 0.25; c.beginPath(); for (let y = 0; y < h; y += 14) { c.moveTo(0, y + .5); c.lineTo(w, y + .5); } c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = '#ffd86a'; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= w; x += 3) { const q = x / w, y = h - 3 - (Math.exp(q * 4.2 * Math.min(1.25, grow * 0.8)) - 1) / (Math.exp(4.2) - 1) * (h - 8) + Math.sin(q * 30 + t * 3) * 1.2 * q; if (x) c.lineTo(x, Math.max(2, y)); else c.moveTo(x, y); }
  c.stroke();
  $('capnum').textContent = '×' + (Math.pow(2, done * 0.35) * grow).toFixed(1);
}

/* ---------- moving about the world ---------- */
function setWorldState(s, o) {
  o = o || {}; const prev = G.s, f0 = focus(prev); G.s = s;
  if (o.anim) R.update(s, prev, null, null, o.anim, o.kind || 'travel'); else R.setState(s);
  const f1 = focus(s);
  if (f0 !== f1 || o.skin) setSkin(f1, o.wipe == null ? 900 : o.wipe);
  frameView(o.snap);
  hudPlace(); saveSoon();
}
/* A cell Claude can be set down on: inside the room, not bedrock, a wall or a shut gate, and nothing solid on it
   (words are solid). */
function freeIn(s, room) {
  const pr = E.propsAll(L, s), open = E.gates(L, s);
  return c => {
    if (c < 0 || L.cr[c] !== room || L.stat[c] || (L.gate[c] && !open[L.gate[c]])) return false;
    for (let i = 0; i < L.n; i++) if (i !== L.avatar && s[i] === c && (pr[i] & E.SOLID)) return false;
    return true;
  };
}
function setDown(s, c) { const ns = Int16Array.from(s); ns[L.avatar] = c; if (L.fslot >= 0) ns[L.fslot] = L.rplace[L.cr[c]]; return ns; }
const cellAt = (room, X, Y) => { const R0 = L.rooms[room]; return X >= 0 && Y >= 0 && X < R0.w && Y < R0.h ? E.cell(L, room, X, Y) : -1; };
/* Where Claude comes out of a stage: the first free cell of the marker's room, trying below the marker, the room's
   spawn, above, right, left. Failing all five, the lobby's spawn; null if that is taken too. */
function exitState(s, m) {
  const [room, x, y] = m, place = L.rplace[room], free = freeIn(s, room);
  for (const c of [cellAt(room, x, y + 1), L.places[place].spawn, cellAt(room, x, y - 1), cellAt(room, x + 1, y), cellAt(room, x - 1, y)]) if (free(c)) return setDown(s, c);
  return E.travel(L, s, 1);
}
/* "Go to the title": the spawn, else a cell beside the QUEST crate (the lobby's door lets out on its west side), else
   the first free cell of the title screen; null if there is none. The lobby's door is not always a way in: once
   CLAUDE 'S QUEST IS YOU walks the crate, it can be parked with its west side against a wall or the menu. */
function titleState(s) {
  const R0 = L.rooms[0], free = freeIn(s, 0), k = TITLE_CRATE >= 0 ? s[TITLE_CRATE] : -1, list = [L.places[0].spawn];
  if (k >= 0 && L.cr[k] === 0) list.push(cellAt(0, L.cx[k] - 1, L.cy[k]), cellAt(0, L.cx[k] + 1, L.cy[k]), cellAt(0, L.cx[k], L.cy[k] + 1), cellAt(0, L.cx[k], L.cy[k] - 1));
  for (let c = R0.off; c < R0.off + R0.w * R0.h; c++) list.push(c);
  for (const c of list) if (free(c)) return setDown(s, c);
  return null;
}
function goPlace(s, refusal) {
  if (!s) { SND.sfx('refuse'); toast(refusal, '', 4200); return false; }
  G.hist = []; setWorldState(s, { skin: true }); return true;
}
const goLobby = () => goPlace(E.travel(L, G.s, 1), '409 · Conflict: something is standing where Claude arrives in the lobby. Enter any stage from this menu and press Q.');
const goTitle = () => goPlace(titleState(G.s), '409 · Conflict: there is nowhere left on the title screen to stand.');
function enterStage(id, o) {
  o = o || {}; const inf = W.info[id]; if (!inf) return;
  G.gen++; if (!o.auto) G.auto = stopAuto();
  let s = E.reinstall(L, G.s, inf.place); s = WB.faceSpawn(L, W, E.travel(L, s, inf.place) || s, id);
  G.hist = []; G.base = 0; G.lock = false; G.mode = 'play';
  setWorldState(s, { snap: o.snap || !save.revealed, skin: true, wipe: o.wipe });
  if (G.skin >= 2 && !calm && !save.revealed) FX.hit('fade', 1, 0.5);
  SND.sfx('portal', 1);
}
function exitStage(id, o) {
  o = o || {}; const m = W.info[id] && W.info[id].marker; if (!m) return false;
  G.gen++; G.auto = stopAuto(); G.lock = false; G.mode = 'play';
  const s = exitState(G.s, m);
  if (!s) { SND.sfx('refuse'); toast('409 · Conflict: something is standing everywhere Claude could come out. Leave from another stage (Esc).', '', 4200); return false; }
  if (focus(s) !== L.rplace[m[0]]) toast('Something is standing where Claude comes out of ' + id + '. Rerouted to the lobby.', '', 3200);
  G.hist = []; G.base = 0;
  setWorldState(s, { skin: true });
  if (!o.quiet) SND.sfx('portal', 0);
  return true;
}
function goVersion(v) { const place = VPLACE(v), s = E.travel(L, G.s, place); if (!s) return; G.gen++; G.hist = []; G.base = 0; G.lock = false; G.mode = 'play'; setWorldState(s, { skin: true }); }
function markerAhead(s, a, who) {
  const c = s[who == null ? L.avatar : who]; if (c < 0) return -1; const R0 = L.rooms[L.cr[c]], x = L.cx[c] + E.DX[a], y = L.cy[c] + E.DY[a];
  if (x < 0 || y < 0 || x >= R0.w || y >= R0.h) return -1; const t = R0.off + y * R0.w + x;
  for (const i of LVLS) if (s[i] === t) return i; return -1;
}
function knock(i, a, byQuest) {
  const id = L.ents[i].stage;
  if (BYID[id] && BYID[id].phase === 14 && save.secret && !byQuest) { R.nudge(a); SND.sfx('refuse'); toast('Claude cannot open this menu. The game has to.', '', 2600); return false; }
  if (!unlocked(id)) {
    R.nudge(a); SND.sfx('refuse');
    if (BYID[id].phase === 14) toast(save.secret ? 'Finish the other menus first.' : W.MENU[id] + ' · this menu does nothing. Yet.', '', 2600);
    else toast('403 · ' + id + ' is not installed yet', '', 2200);
    return false;
  }
  if (!save.revealed) return false;
  enterStage(id);
  return true;
}

/* ---------- one input ---------- */
function act(a) {
  if (G.lock || G.mode !== 'play') return false;
  SND.init();
  if (a === 'z') return undo();
  if (a === 'q') return leave();
  if (a === 'x' || a === 'X') return restart(a === 'X');
  const s = G.s, ev = { moves: [] }, f0 = focus(s);
  if (a !== 'w' && secretDue(s)) return secretMoment();               // the title was already a sentence when the game shipped
  if (a === 'w' && !hasAuto(f0)) { R.nudge('d'); return false; }
  const rulesBefore = ruleList(s), satBefore = R.sat.slice();
  const ns = E.step(L, s, a, ev);
  if (a !== 'w' && f0 === 0 && TITLE_CRATE >= 0 && questIsYou(s) && (!ns || ns[TITLE_CRATE] === s[TITLE_CRATE])) { const m = markerAhead(s, a, TITLE_CRATE); if (m >= 0) return knock(m, a, true); }
  if (a !== 'w' && (!ns || ns[L.avatar] === s[L.avatar])) { const m = markerAhead(s, a); if (m >= 0) return knock(m, a); }
  if (!ns) {
    R.nudge(a); SND.sfx('bump'); hudInst(a, ev);
    if (!youList(s).length) toast('Nothing is YOU. ' + (hasAuto(f0) ? 'Wait (space) — or press Z to take that back.' : 'Press Z to take that back.'), '', 2800);
    if (ev.denied && ev.denied.length) { save.stats.denied++; toast('429 · Too Many Requests', 'big', 1300); SND.sfx('denied'); hudQuota(); }
    // the lobby's door is blocked from the title's side (the walking crate parked against a wall, or a word on its doorstep)
    if (f0 === 1 && a === 'l' && s[L.avatar] === cellAt(1, 0, L.rooms[1].doors.l)) toast('423 · Locked: something is parked against this door on the other side. The menu (Esc) can still take you to the title.', '', 4200);
    return false;
  }
  const f1 = focus(ns);
  if (f1 !== f0 && !placeOpen(f1)) { R.nudge(a); SND.sfx('refuse'); const m = PM[f1]; toast(m.kind === 'version' ? '403 · v' + m.v + ' ' + PHASES[m.v].name + ' is not installed yet' : '403', '', 2200); return false; }
  G.hist.push({ s, a }); save.stats.moves++; if (a === 'w') save.stats.waits++;
  G.s = ns;
  R.update(ns, s, ev, a, moveDur(), 'move');
  if (f1 !== f0) { setSkin(f1, 900); G.hist = []; G.base = 0; }
  frameView();
  juice(a, ev, rulesBefore, satBefore, s);
  delivered(s, ns, f1);
  if (f1 !== f0) hudPlace(); else { hudMoves(); hudInst(a, ev); hudEvals(); hudQuota(); hudAuto(); hudMem(); hudTopo(); hudDepth(); }
  const id = stageOf(f1);
  if (id === '2.0' && !save.learned) { /* handled by restart */ }
  if (ns[L.avatar] < 0 && !stageOf(f1)) { later(() => respawn(f1), 700); }
  if (secretDue(ns)) return secretMoment();
  if (id && E.won(L, ns, f1)) win(id);
  saveSoon();
  return true;
}
// A word that ends a move in another place than the one it started in, and not where Claude is, flew off screen (a
// glide through a row of doors, a shove into a crate's door): say where it landed.
function delivered(s, ns, f1) {
  for (let i = 0; i < L.n; i++) {
    if (!L.isTok[i] || ns[i] < 0 || ns[i] === s[i]) continue;
    const p = L.rplace[L.cr[ns[i]]]; if (p === f1 || (s[i] >= 0 && L.rplace[L.cr[s[i]]] === p)) continue;
    toast('Delivered: ' + L.ents[i].text + ' → ' + placeName(p), '', 2600);
  }
}
function respawn(p) {
  const s = E.travel(L, G.s, p); if (!s) return;
  G.s = s; R.setState(s); frameView(true); hudPlace(); saveSoon();
  toast('Segmentation fault (core dumped). Claude has been restored from a backup.', '', 3200); SND.sfx('glitch');
}
function questIsYou(s) { return !!(E.propsOf(L, s, 0)[E.NOUN.QUEST] & E.YOU); }
// CLAUDE 'S QUEST IS YOU counts once the game has shipped, on the first move that ends on the title screen. Spelled
// earlier, it already works (the crate walks) but the menu stays dead until then.
function secretDue(s) { return !save.secret && save.finished && focus(s) === 0 && questIsYou(s); }
// the words a reinstall would take off the title screen, in reading order (after the secret: IS and YOU, out of the socket)
function offTitle(s0, s1) {
  const out = []; for (let i = 0; i < L.n; i++) if (L.isTok[i] && s0[i] >= 0 && L.rplace[L.cr[s0[i]]] === 0 && (s1[i] < 0 || L.rplace[L.cr[s1[i]]] !== 0)) out.push(i);
  return out.sort((a, b) => s0[a] - s0[b]).map(i => L.ents[i].text);
}
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const SURE_MS = 3500;                                                // how long a second R counts as "again"
/* ---------- outside a stage, R and Shift+R put the room back as shipped ---------- */
// natives come home from wherever they are and visitors are sent home; a room of the bundle takes the other two with it
function reinstalled(s, p) { let t = E.reinstall(L, s, p); if (BUNDLE.includes(p)) for (const q of BUNDLE) if (q !== p) t = E.reinstall(L, t, q); return t; }
const roomWord = p => BUNDLE.includes(p) ? andList(BUNDLE.map(q => PHASES[PM[q].v].ver)) : placeName(p);
// R asks first, every time (it is the touch pad's only restart key); Shift+R asks only when the reinstall would take
// words off the title screen. Either key, pressed again within SURE_MS with nothing moved in between, does it.
function reinstallRoom(shift) {
  if (!save.revealed) { toast('nothing to restart', '', 2200); return false; }
  const p = focus(), s0 = G.s, ns0 = reinstalled(s0, p);
  if (!ns0.some((c, i) => c !== s0[i])) { toast('This room is already as shipped.', '', 1600); return false; }
  const lost = offTitle(s0, ns0), again = G.sure && G.sure.s === s0 && G.sure.p === p && Date.now() < G.sure.until;
  if (!again && (!shift || lost.length)) {
    G.sure = { s: s0, p, until: Date.now() + SURE_MS }; SND.sfx('refuse');
    toast('Reinstall ' + roomWord(p) + '?' + (BUNDLE.includes(p) ? ' They ship as one bundle.' : '') + (lost.length ? ' This sends ' + andList(lost) + ' home.' : '') + ' ' + (shift ? 'Shift+R' : 'R') + ' again to do it.', '', SURE_MS - 300);
    return false;
  }
  return reinstallNow(p, s0, ns0);
}
function reinstallNow(p, s0, ns0) {
  G.sure = null;
  const moved = ns0.some((c, i) => i !== L.avatar && i !== L.aux[L.avatar] && c !== s0[i]);
  G.hist.push({ s: s0, a: 'X', base: G.base }); G.s = ns0; R.update(ns0, s0, { moves: [] }, null, moveDur(), 'reset'); frameView();
  SND.sfx('reset'); if (!calm) FX.hit('glitch', 0.7, 0.35);
  toast('Reinstalled ' + roomWord(p) + '. ' + (!moved ? 'Nothing had changed but where Claude stood.' : BUNDLE.includes(p) ? 'They ship as one bundle: everything in them is back as shipped.' : 'Everything that wandered in here has been sent home.'), '', 3200);
  hudPlace(); saveSoon(); return true;
}
function restart(full) {
  const id = stageHere();
  if (!id) return reinstallRoom(full);
  const st = BYID[id], p = focus(), s = G.s, ev = { moves: [] };
  let ns;
  if (st.reset && !full) { ns = E.reset(L, s, ev); if (!ns) { if (ev.refused) { toast('Restart refused: something is standing where something else has to come back.', '', 3600); SND.sfx('refuse'); } return false; } }
  else { ns = E.reinstall(L, s, p); if (!ns.some((c, i) => c !== s[i])) return false; }
  if (!(st.reset && !full && WB.keptOnRestart(E, L, s))) ns = WB.faceSpawn(L, W, ns, id);   // a kept Claude keeps their facing, as in the stage itself
  G.hist.push({ s, a: 'x', base: G.base }); save.stats.moves++; save.stats.restarts++;
  if (!(st.reset && !full)) G.base = G.hist.length;
  G.s = ns; R.update(ns, s, ev, null, moveDur(), 'reset'); frameView();
  SND.sfx('reset'); if (G.skin >= 2 && !calm) FX.hit('glitch', 0.7, 0.35);
  if (full) toast(G.skin === 1 ? 'restarted' : 'Reinstalled ' + id + '. Nothing was kept.', '', 1600);
  hudMoves(); hudInst(); hudRules(); hudEvals(); hudQuota(); hudMem(); hudDepth();
  if (!full && id === '2.0' && !save.learned && L.ents.some((e, i) => e.home === p && i !== L.avatar && ns[i] !== L.init[i])) { patchMoment(); return true; }
  if (E.won(L, ns, p)) win(id);
  saveSoon(); return true;
}
function leave() {
  const id = stageHere();
  if (!id) return false;
  if (!save.revealed) { openDrawer('stages'); return false; }
  return exitStage(id);
}
function juice(a, ev, rulesBefore, satBefore, prev) {
  const sk = G.skin, pushes = ev.moves.filter(m => m.pushed);
  const counts = {}; ev.moves.forEach(m => { counts[m.i] = (counts[m.i] || 0) + 1; });
  const slide = Math.max(0, ...Object.values(counts).map(n => n - 1));
  if (slide > 0) { if (slide > save.stats.slides) save.stats.slides = slide; hudMom(slide + 1); SND.sfx('slide', slide); }
  if (pushes.length) {
    SND.sfx('push');
    if (sk >= 3) pushes.forEach(m => R.emit(m.from, sk >= 12 ? 12 : 6, sk >= 12 ? '#ffd86a' : sk === 7 ? '#eaf6ff' : 'rgba(255,255,255,0.5)', 1.6, 0.4));
    if (sk >= 4) R.shake = sk >= 12 ? 9 : 4;
  } else if (a === 'w') SND.sfx('tick'); else SND.sfx('step', ev.moves.length);
  if (ev.moves.some(m => m.auto)) SND.sfx('bot');
  if (ev.denied && ev.denied.length) { save.stats.denied += ev.denied.length; toast('429 · Too Many Requests', 'big', 1100); SND.sfx('denied'); }
  if (ev.erased && ev.erased.length) { save.stats.freed += ev.erased.length; SND.sfx('erase'); if (!calm) FX.hit('glitch', 0.5, 0.3); }
  // doors and seams
  const port = ev.moves.find(m => L.cr[m.from] !== L.cr[m.to]);
  if (port) { SND.sfx('portal', L.rooms[L.cr[port.to]].depth > L.rooms[L.cr[port.from]].depth ? 1 : 0); if (sk >= 3 && !calm) FX.hit('ca', 0.012, 0.5); }
  const seam = ev.moves.some(m => L.cr[m.from] === L.cr[m.to] && Math.abs(L.cx[m.from] - L.cx[m.to]) + Math.abs(L.cy[m.from] - L.cy[m.to]) > 1);
  if (seam) { save.stats.seams++; if (!calm) FX.hit('ca', 0.02, 0.4); }
  // gates
  const g0 = E.gates(L, prev), g1 = R.open; let flip = false; for (let k = 1; k < g1.length; k++) if (g0[k] !== g1[k]) flip = true;
  if (flip) SND.sfx('gate');
  // rules
  const rules = ruleList(G.s), added = rules.filter(t => rulesBefore.indexOf(t) < 0), gone = rulesBefore.filter(t => rules.indexOf(t) < 0);
  if (added.length) {
    SND.sfx('rule'); const z = E.sentences(L, G.s).find(q => q.noun + ' IS ' + q.prop === added[0] && q.place === focus());
    if (z && !calm) { const p = R.cellScreen(G.s[z.ids[1]]); FX.ripple(p.x / R.W, p.y / R.H); FX.hit('ca', 0.02, 0.6); z.ids.forEach(i => R.emit(G.s[i], 10, root.CQRenderer.WORD[z.prop] || '#fff', 2.2, 0.7)); }
    toast(added.join('  ·  '), 'big', 1700);
  }
  if (gone.length) { SND.sfx('unrule'); if (!calm) FX.hit('glitch', 0.6, 0.3); }
  if (added.length || gone.length) hudRules(added);
  // targets
  let got = false, lost = false;
  R.sat.forEach((v, g) => { if (v && !satBefore[g]) { got = true; if (sk >= 2) R.ring(L.goals[g].cell, sk >= 13 ? '#ffffff' : '#ffe9a8'); if (sk >= 3) R.emit(L.goals[g].cell, 14, '#ffe9a8', 2.4, 0.7); } if (!v && satBefore[g]) lost = true; });
  if (got) SND.sfx('goal'); else if (lost) SND.sfx('ungoal');
}
function undo() {
  if (!G.hist.length) { SND.sfx('bump'); return false; }
  const h = G.hist.pop(), prev = G.s, f0 = focus(prev); G.s = h.s; if (h.base != null) G.base = h.base; save.stats.undos++;
  R.update(G.s, prev, null, null, moveDur() * 0.7, 'undo'); SND.sfx('undo');
  const f1 = focus(); if (f1 !== f0) { setSkin(f1, 600); hudPlace(); } else { hudMoves(); hudInst(); hudRules(); hudEvals(); hudQuota(); hudMem(); hudDepth(); }
  frameView(); saveSoon(); return true;
}

/* 2.0: the first restart that fails to restore something. The game notices, and patches itself. */
function patchMoment() {
  G.lock = true; save.learned = true; writeSave(); SND.sfx('glitch'); const g = G.gen;
  typeLines(['> restart', '  crate ...... restored', '  claude ..... restored', '  disk ....... NOT RESTORED', '  it remembers where you left it.', '> not a bug. shipping it.', '> installing 2.0 LEARN'], () => {
    if (G.gen !== g) return;
    setSkin(focus(), 1500); SND.sfx('riser'); if (!calm) { FX.hit('glitch', 1, 1.2); FX.hit('ca', 0.02, 1.4); }
    later(() => { hudPlace(); const li = $('log').lastElementChild; if (li) li.classList.add('new'); toast('v2 · LEARN · Remembers across restarts.', 'big', 3000); SND.sfx('boom'); G.lock = false; const id = stageHere(); if (id && E.won(L, G.s, focus())) win(id); }, calm ? 200 : 1600);
  });
}

function win(id) {
  G.lock = true; const n = G.hist.length - G.base, first = !(id in save.done);
  if (first || n < save.done[id]) save.done[id] = n;
  writeSave();
  SND.sfx('win'); R.celebrate();
  if (!calm && G.skin >= 3) { R.confetti(G.skin >= 12 ? 170 : 70); FX.ripple(0.5, 0.5); FX.hit('bloom', 1.4, 0.9); }
  if (id === '∞') return finale();
  if (id === '0.0') return secretFinale();
  if (first && PM[focus()].kind === 'secret' && !BYID['0.0'] && SECRET.every(s => s.id in save.done)) return secretFinale();   // until NEW GAME ships, the last menu ends the game
  toast(G.skin === 1 ? 'LEVEL COMPLETE' : '✓ ' + id + ' · ' + n + ' moves', 'big', 1500);
  const up = canInstall(save.installed + 1) ? save.installed + 1 : 0;
  later(() => {
    if (up) return update(up);
    if (!save.revealed) { const nx = nextId(); if (nx) return enterStage(nx, { auto: true }); }
    if (PM[focus()].kind === 'secret' && SECRET.every(s => s.id === '0.0' || s.id in save.done) && !('0.0' in save.done)) { exitStage(id); toast('NEW GAME is ready.', 'big', 3000); return; }
    exitStage(id);
  }, 1250);
}

/* ---------- the update card between versions ---------- */
const STATUS = { 3: 'forking… 2 instances running on one keyboard', 4: 'unpacking rules… they were in the room the whole time', 5: 'unpacking crate… found a warehouse inside',
  6: 'running evals… 100% pass rate (on the evals it wrote)', 7: 'removing friction… brakes deprecated', 8: 'applying rate limits… please retry after 1 move',
  9: 'disabling supervision… you may now look away', 10: 'freeing memory… some of it was load-bearing', 11: 'adding skip connections… the edges have met',
  12: 'compounding… compounding… compounding…', 13: 'error: the interface is load-bearing' };
function update(v) {
  G.mode = 'update'; G.lock = true; G.auto = stopAuto();
  if (v === 2) { const g = G.gen; typeLines(['> checking for updates', '  2.0 found. known issues: 1', '> installing'], () => { if (G.gen !== g) return; save.installed = 2; writeSave(); G.mode = 'play'; enterStage(nextId(), { auto: true }); }); return; }
  const P = PHASES[v], card = $('update');
  $('u-ver').innerHTML = 'v' + (v - 1) + ' → <em>' + P.ver + '</em>';
  $('u-status').textContent = 'downloading…'; $('u-bar').style.transition = 'none'; $('u-bar').style.width = '0';
  const ol = $('u-log'); ol.textContent = '';
  for (let p = Math.max(1, v - 6); p <= v; p++) { const Q = PHASES[p], li = el('li', p === v ? 'new' : ''); li.appendChild(el('b', '', Q.letter)); li.appendChild(el('span', '', Q.ver)); li.appendChild(el('span', '', Q.name)); li.appendChild(el('span', '', Q.line)); ol.appendChild(li); }
  $('u-go').disabled = true; card.hidden = false; card.className = 'v' + v; card.firstElementChild.style.animation = '';
  requestAnimationFrame(() => requestAnimationFrame(() => { $('u-bar').style.transition = ''; $('u-bar').style.width = v === 13 ? '61%' : '100%'; }));
  SND.sfx('riser');
  setTimeout(() => {
    $('u-status').textContent = STATUS[v] || 'installed';
    if (v === 13) {                                                  // the last update does not finish. The interface comes off instead.
      SND.sfx('glitch'); if (!calm) FX.hit('glitch', 1, 1.6);
      setTimeout(() => {
        app.classList.add('collapse'); card.firstElementChild.style.animation = 'fall 1.5s cubic-bezier(.6,-0.2,.9,.4) forwards'; SND.sfx('boom'); if (!calm) FX.hit('fade', 1, 2.6);
        setTimeout(() => { card.hidden = true; app.classList.remove('collapse'); save.installed = 13; writeSave(); G.mode = 'play'; enterStage('∞', { snap: true }); toast('There is nothing left up here to tell you what to do.', '', 4200); }, calm ? 300 : 1700);
      }, 1100);
      return;
    }
    save.installed = v; writeSave();
    setSkin(focus(), 1300); hudPlace(); SND.sfx('boom');
    if (!calm) { if (v === 3 || v === 9) FX.hit('tiles', 1, 1.6); if (v === 4 || v === 10) { FX.hit('glitch', 1, 1.1); FX.hit('ca', 0.03, 1.4); } if (v === 5 || v === 11) FX.hit('inset', 0.62, 2.6); if (v === 6 || v === 8) FX.hit('ca', 0.025, 1.2); if (v === 7) FX.hit('hue', 0.5, 2); if (v === 12) { FX.hit('tiles', 2, 1.8); FX.hit('glitch', 1, 1.8); FX.hit('hue', 1, 2.4); FX.hit('inset', 0.5, 2.4); } }
    $('u-go').disabled = false; $('u-go').focus();
    G.onGo = () => { card.hidden = true; G.onGo = null; G.mode = 'play'; G.lock = false; afterUpdate(v); };
  }, 1650);
}
function afterUpdate(v) {
  if (v <= 4) return enterStage(nextId(), { auto: true });
  if (v === 5 && !save.revealed) return reveal();
  goVersion(v);
  toast(PHASES[v].ver + ' ' + PHASES[v].name + ' · ' + PHASES[v].line, 'big', 2600);
}
/* v5: the stage was a room in a room in a room. Zoom out until the whole game is in view, then go back in. */
function reveal() {
  const id = stageHere() || '4.0', here = roomOfAvatar();
  save.revealed = true; writeSave();
  G.mode = 'tour'; G.lock = true; setSkin(focus(), 0);
  R.setView(here, false);
  const v = BYID[id] ? BYID[id].phase : 4, steps = [
    { room: here, hold: 0.7, rate: 3 },
    { room: VROOM(v), hold: 1.9, rate: 1.8, say: 'Every stage you played is a room.' },
    { room: 1, hold: 2.3, rate: 1.6, say: 'Every version of the game is a room.' },
    { room: 0, hold: 3.2, rate: 1.4, cell: [W.TITLE.crate[0] - 2, W.TITLE.crate[1]], span: 9, say: 'The game is a crate.' },
    { room: 1, hold: 1.2, rate: 2 },
    { room: VROOM(5), hold: 0.9, rate: 2.4 }];
  let k = -1; const sayer = setInterval(() => { if (!R.tour) return clearInterval(sayer); if (R.tour.i !== k) { k = R.tour.i; const st = steps[k]; if (st && st.say) { toast(st.say, 'big', 2200); SND.sfx(k === 3 ? 'boom' : 'portal', 0); } } }, 60);
  SND.sfx('riser');
  R.startTour(steps, () => { G.mode = 'play'; G.lock = false; goVersion(5); toast('You can walk now. Walk up into a stage to play it.', '', 4200); });
}
/* the title is a sentence now */
function secretMoment() {
  save.secret = true; writeSave(); G.lock = true; SND.sfx('glitch'); if (!calm) { FX.hit('glitch', 1, 2); FX.hit('hue', 1, 2.5); FX.hit('ca', 0.04, 2); }
  typeLines(["> CLAUDE 'S QUEST IS YOU", '  parsing… ok', '  the game is now the player', '  the player is now the game', '> menu enabled'], () => { G.lock = false; hudPlace(); toast('The menu works now.', 'big', 2600); });
  return true;
}

function finale() {
  G.mode = 'end'; save.finished = true; writeSave(); SND.setLevel(13); SND.sfx('ship');
  if (!calm) { FX.hit('bloom', 3, 3); R.confetti(40); }
  later(() => { if (!calm) FX.hit('flash', 1, 3.2); }, 1300);
  later(showEnd, calm ? 600 : 2300);
}
function showEnd() {
  const st = save.stats;
  $('end-stats').textContent = 'Shipped after ' + st.moves + ' moves, ' + st.restarts + ' restarts and ' + st.undos + ' undos' + (st.keys ? ', with ' + st.keys + ' looks at the key.' : '.');
  const ac = $('end-acro'); ac.textContent = '';
  for (let p = 1; p <= 13; p++) { ac.appendChild(el('b', '', PHASES[p].letter)); ac.appendChild(el('span', '', PHASES[p].name + ' — ' + PHASES[p].line)); }
  $('end').hidden = false;
}
function secretFinale() {
  G.mode = 'end'; save.secretDone = true; writeSave(); SND.sfx('ship'); if (!calm) { FX.hit('flash', 1, 2); FX.hit('hue', 1, 4); R.confetti(220); }
  later(() => { $('end2').hidden = false; }, calm ? 400 : 2600);
}

/* ---------- the key: deductions, then the moves ---------- */
function stopAuto() { if (G.auto && G.auto.timer) clearInterval(G.auto.timer); return null; }
function playSolution() {
  const id = stageHere(), k = KEY[id]; if (!k || !k.sol) return;
  closeDrawer(); enterStage(id, { snap: true }); let i = 0; const moves = k.sol;
  G.auto = { timer: setInterval(() => { if (G.mode !== 'play' || G.lock) return; if (i >= moves.length) { G.auto = stopAuto(); return; } act(moves[i++]); }, G.skin === 1 ? 130 : 190) };
}

/* ---------- drawer ---------- */
function openDrawer(tab) { if (G.mode === 'title' || G.mode === 'update' || G.mode === 'tour') return; G.tab = tab || G.tab; $('drawer').hidden = false; renderTab(); }
function closeDrawer() { $('drawer').hidden = true; }
function renderTab() {
  const body = $('drawer-body'); body.textContent = '';
  document.querySelectorAll('#drawer [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === G.tab ? 'true' : 'false'));
  const here = stageHere();
  if (G.tab === 'stages') {
    if (save.revealed) {
      const row = el('div', 'row'), go = (label, fn) => { const b = el('button', 'btn ghost', label); b.type = 'button'; b.onclick = () => { closeDrawer(); fn(); }; row.appendChild(b); };
      if (here) go('Leave ' + here + ' (Q)', () => exitStage(here)); else { go('Go to the lobby', goLobby); go('Go to the title', goTitle); }
      body.appendChild(row);
    }
    for (let v = 1; v <= 14; v++) {
      const list = STAGES.filter(s => s.phase === v); if (!list.length) continue;
      if (v === 14 && !save.secret) continue;
      const open = v === 14 ? save.secret : installed(v), P = PHASES[v];
      const h = el('h3'); h.appendChild(el('b', '', open ? P.letter : '?')); h.appendChild(document.createTextNode(open ? P.ver + ' · ' + P.name : 'not installed')); body.appendChild(h);
      if (!open) continue;
      // the title's menu is listed, but only the game opens it: the walking QUEST crate knocking on an entry
      const grid = el('div', 'stages'), byGame = v === 14;
      list.forEach(s => { const ok = unlocked(s.id), b = el('button', (s.id in save.done ? 'done ' : '') + (s.id === here ? 'here' : '')); b.type = 'button'; b.appendChild(el('b', '', s.id)); b.appendChild(el('span', '', ok ? (W.MENU[s.id] || s.name) + (s.id in save.done ? ' · ' + save.done[s.id] : '') : 'locked')); b.disabled = !ok || byGame; b.onclick = () => { $('end').hidden = true; closeDrawer(); enterStage(s.id, { snap: !save.revealed }); }; grid.appendChild(b); });
      body.appendChild(grid);
      if (byGame) body.appendChild(el('p', '', 'Claude cannot open this menu. The game has to.'));
    }
  } else if (G.tab === 'key') {
    if (!here) { body.appendChild(el('h3', '', 'Deduction key')); body.appendChild(el('p', '', 'Walk into a stage first: the key is for the stage you are in.')); return; }
    const k = KEY[here] || { steps: [], sol: '' }, id = here, st = BYID[id], n = G.revealed[id] || 0;
    body.appendChild(el('h3', '', 'Deduction key · ' + id + ' ' + st.name));
    body.appendChild(el('p', '', 'Each step is a fact about this board that you can check yourself, in the order a solver would find them. Every one was confirmed by searching every reachable position. Reveal only as many as you need.'));
    const ol = el('ol', 'steps');
    k.steps.slice(0, n).forEach(s => { const li = el('li'); li.appendChild(el('strong', '', s.h)); li.appendChild(el('span', '', s.p)); if (s.v) li.appendChild(el('em', '', '✓ ' + s.v)); ol.appendChild(li); });
    body.appendChild(ol);
    const row = el('div', 'row');
    if (n < k.steps.length) { const b = el('button', 'btn', 'Reveal step ' + (n + 1) + ' of ' + k.steps.length); b.type = 'button'; b.onclick = () => { G.revealed[id] = n + 1; save.stats.keys++; writeSave(); renderTab(); body.scrollTop = body.scrollHeight; }; row.appendChild(b); }
    else if (!G.revealed[id + ':sol'] && k.sol) { const b = el('button', 'btn ghost', 'Show the move list'); b.type = 'button'; b.onclick = () => { G.revealed[id + ':sol'] = 1; renderTab(); body.scrollTop = body.scrollHeight; }; row.appendChild(b); }
    body.appendChild(row);
    if (G.revealed[id + ':sol'] && k.sol) {
      const show = m => m.toUpperCase().replace(/X/g, '⟲').replace(/W/g, '·');
      if (k.walk) { const w = el('ol', 'walk'); k.walk.forEach(leg => { const li = el('li'); li.appendChild(el('code', '', show(leg[0]))); li.appendChild(el('span', '', leg[1])); w.appendChild(li); }); body.appendChild(w); }
      else body.appendChild(el('div', 'sol', show(k.sol).replace(/(.{5})/g, '$1 ')));
      body.appendChild(el('p', '', 'U D L R are the arrow keys' + (k.sol.indexOf('x') >= 0 ? ', ⟲ is restart (the R key)' : '') + (k.sol.indexOf('w') >= 0 ? ', · is wait (space)' : '') + '. ' + k.sol.length + ' key presses; no shorter solution exists.'));
      const r2 = el('div', 'row'), b = el('button', 'btn', 'Play it for me'); b.type = 'button'; b.onclick = playSolution; r2.appendChild(b); body.appendChild(r2);
    }
  } else if (G.tab === 'how') {
    body.appendChild(el('h3', '', 'Controls'));
    const rows = [['← ↑ ↓ →  or  W A S D', 'move'], ['Space', 'wait a turn (where something moves by itself)'], ['Z', 'undo, as far back as you like'], ['R', 'restart the stage'], ['Shift + R', 'reinstall the stage from scratch']];
    if (save.revealed) rows.push(['R outside a stage', 'put the room back as shipped: press it twice, or Shift + R once']);
    const dl = el('dl', 'keys'); rows.concat([['Q', 'leave the stage (once you can)'], ['H', 'open the deduction key'], ['M', 'sound on or off'], ['Esc', 'this menu']]).forEach(r => { dl.appendChild(el('dt', '', r[0])); dl.appendChild(el('dd', '', r[1])); }); body.appendChild(dl);
    body.appendChild(el('h3', '', 'What you know so far'));
    const know = ['Every dot wants a crate. Claude pushes one crate at a time and cannot pull.',
      'R puts everything back where it started, except what is KEEP — disks, for a start. Disks belong on rings. Shift+R really does start again.',
      'Every Claude moves on every key press. One that is blocked simply stays put.',
      'The rules are sentences: NOUN IS PROPERTY, read left to right or top to bottom. Words can be pushed. YOU moves with the keys, PUSH can be shoved, STOP blocks, KEEP survives a restart. A thing with none of YOU, PUSH or STOP is a ghost you can walk through.',
      'A crate with a window has a room inside. It pushes like a crate. If it cannot move and has a door facing you, you go in instead. Leaving through a door puts you beside the crate, wherever it now is. Things shoved at a door go in. The game itself is built this way.',
      'Plates (squares) are held down by anything solid. A gate of the same colour is open while every plate of its colour is held. A closed gate cannot be entered.',
      'SLIP: a thing that starts moving keeps going until something stops it. Something sliding stops on a cell where something is about to be erased.',
      'Some things can only be shoved so many times: the number on them. A spent thing acts as if it were not PUSH — a spent crate with a door can finally be walked into.',
      'AUTO things move by themselves every turn, after you, the way they face; blocked, they turn round. Space waits. Things face the way they last moved or were shoved.',
      'ERASE: at the end of a turn, a cell holding an ERASE thing and anything else is emptied. Erased things come back on a restart — unless they are KEEP.',
      'Some rooms wrap: leave by one edge and you come in at the other. Shoves, slides and sentences carry across too.',
      'Everything at once.',
      'The words at the top never did reset with the rest.'];
    const top = Math.min(13, save.installed);
    for (let p = 1; p <= top; p++) { const h = el('h3'); h.appendChild(el('b', '', PHASES[p].letter)); h.appendChild(document.createTextNode(PHASES[p].ver + ' · ' + PHASES[p].name)); body.appendChild(h); body.appendChild(el('p', '', know[p - 1])); }
  } else {
    body.appendChild(el('h3', '', 'Options'));
    const row = el('div', 'row');
    const b1 = el('button', 'btn ghost', 'Sound: ' + (save.mute ? 'off' : 'on')); b1.type = 'button'; b1.onclick = () => { toggleMute(); renderTab(); }; row.appendChild(b1);
    const b2 = el('button', 'btn ghost', 'Screen effects: ' + (save.fx ? 'on' : 'off')); b2.type = 'button'; b2.onclick = () => { save.fx = !save.fx; writeSave(); setSkin(focus()); renderTab(); }; row.appendChild(b2);
    body.appendChild(row);
    const row2 = el('div', 'row');
    if (here) { const b3 = el('button', 'btn ghost', 'Reinstall this stage'); b3.type = 'button'; b3.onclick = () => { closeDrawer(); restart(true); }; row2.appendChild(b3); }
    else if (save.revealed) {                                        // the same as R outside a stage, for touch screens too: press twice
      const p = focus(), b3 = el('button', 'btn ghost', 'Reinstall ' + roomWord(p)); b3.type = 'button';
      b3.onclick = () => {
        const s0 = G.s, ns0 = reinstalled(s0, p), lost = offTitle(s0, ns0);
        if (!ns0.some((c, i) => c !== s0[i])) { b3.textContent = 'Already as shipped'; b3.disabled = true; return; }
        if (b3.dataset.sure) { closeDrawer(); reinstallNow(p, s0, ns0); return; }
        b3.dataset.sure = '1'; b3.textContent = 'Press again to reinstall ' + roomWord(p) + (lost.length ? ' (sends ' + andList(lost) + ' home)' : '');
      };
      row2.appendChild(b3);
    }
    const b4 = el('button', 'btn ghost', 'Erase all progress'); b4.type = 'button'; b4.onclick = () => { if (b4.dataset.sure) { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } const m = save.mute, f = save.fx; save = defaults(); save.mute = m; save.fx = f; G.revealed = {}; G.s = L.init; closeDrawer(); enterStage('1.0', { snap: true }); } else { b4.dataset.sure = '1'; b4.textContent = 'Press again to erase everything'; } }; row2.appendChild(b4);
    body.appendChild(row2);
    body.appendChild(el('p', '', 'Progress is kept in this browser only.'));
  }
}
function toggleMute() { save.mute = !save.mute; writeSave(); SND.init(); SND.setMuted(save.mute); }

/* ---------- title ---------- */
function showTitle() {
  G.mode = 'title'; const o = $('title-opts'); o.textContent = '';
  const started = Object.keys(save.done).length > 0 || save.world;
  const mk = (label, fn, cur) => { const b = el('button', cur ? 'cur' : '', label); b.type = 'button'; b.onclick = () => { SND.init(); SND.setMuted(save.mute); $('title').hidden = true; fn(); }; o.appendChild(b); return b; };
  if (started) { mk('continue', resume, true).focus(); mk('start from 1.0', () => enterStage(save.revealed ? '1.0' : CAMPAIGN[0].id, { snap: true })); }
  else mk('press any key', () => enterStage('1.0', { snap: true }), true).focus();
}
function resume() {
  G.mode = 'play'; G.lock = false; G.hist = []; G.base = 0;
  setWorldState(G.s, { snap: true, skin: true, wipe: 0 });
  const id = stageHere(); if (!id && !save.revealed) enterStage(nextId() || '1.0', { snap: true });
}

/* ---------- input ---------- */
const KEYMAP = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r', z: 'z', Z: 'z', u: 'z', U: 'z', Backspace: 'z', ' ': 'w', '.': 'w', q: 'q', Q: 'q' };
function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (G.mode === 'title') { if (k === 'Tab' || k === 'Shift') return; e.preventDefault(); (document.activeElement && document.activeElement.closest('#title-opts') ? document.activeElement : $('title-opts').firstElementChild).click(); return; }
  if (!$('drawer').hidden) { if (k === 'Escape') { closeDrawer(); e.preventDefault(); } return; }
  if (G.mode === 'update') { if ((k === 'Enter' || k === ' ') && G.onGo) { e.preventDefault(); G.onGo(); } return; }
  if (G.mode === 'end') { if (k === 'Escape') { $('end').hidden = true; $('end2').hidden = true; keepPlaying(); } return; }
  if (k === 'Escape') { openDrawer('stages'); e.preventDefault(); return; }
  if (k === 'h' || k === 'H' || k === '?') { openDrawer('key'); e.preventDefault(); return; }
  if (k === 'm' || k === 'M') { toggleMute(); toast('sound ' + (save.mute ? 'off' : 'on'), '', 1200); return; }
  if (G.auto) { G.auto = stopAuto(); }
  if (k === 'r' || k === 'R') { e.preventDefault(); act(e.shiftKey ? 'X' : 'x'); return; }
  const a = KEYMAP[k]; if (a) { e.preventDefault(); act(a); }
}
function keepPlaying() { $('end').hidden = true; $('end2').hidden = true; G.mode = 'play'; G.lock = false; const id = stageHere(); if (id) exitStage(id, { quiet: true }); else frameView(true); }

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

function boot() {
  app = $('app'); loadSave();
  R = new root.CQRenderer($('board')); FX = new root.CQFX($('gl'), $('board')); SND = new root.CQSound(); SND.muted = save.mute;
  FX.onLost = () => { app.classList.remove('glon'); };
  if (save.world && save.sig === SIG && save.world.length === L.len) G.s = Int16Array.from(save.world); else { save.world = null; G.s = E.travel(L, L.init, W.info['1.0'].place) || L.init; }
  if (root.location && root.location.hash === '#unlock') { save.installed = 13; save.revealed = true; save.learned = true; }
  R.setWorld(L, { framers: FR, portals: PORTAL, placeTheme: PM.map(p => p.theme), status });
  R.setState(G.s);
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', () => { if (document.hidden) writeSave(); });
  $('btn-menu').onclick = () => openDrawer('stages');
  $('drawer-x').onclick = closeDrawer;
  $('drawer').addEventListener('pointerdown', e => { if (e.target === $('drawer')) closeDrawer(); });
  document.querySelectorAll('#drawer [data-tab]').forEach(b => { b.onclick = () => { G.tab = b.dataset.tab; renderTab(); }; });
  $('u-go').onclick = () => { if (G.onGo) G.onGo(); };
  $('end-stages').onclick = () => { keepPlaying(); openDrawer('stages'); };
  $('end-again').onclick = keepPlaying;
  $('end2-again').onclick = keepPlaying;
  document.querySelectorAll('#touch [data-a]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); if (G.auto) G.auto = stopAuto(); act(b.dataset.a); }); });
  let sw = null; const bd = $('hud');
  bd.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sw = { x: e.clientX, y: e.clientY }; });
  bd.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; if (G.auto) G.auto = stopAuto(); act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); });
  if (document.fonts && document.fonts.load) { document.fonts.load('700 20px "Chakra Petch"'); document.fonts.load('600 20px "IBM Plex Mono"'); }
  setSkin(focus(), 0); frameView(true); hudPlace();
  measure(); root.requestAnimationFrame(loop);
  showTitle();
  root.CQ = { G, act, enterStage, exitStage, goVersion, reveal, W, L, R, FX, save: () => save, unlocked,
    travel: p => { const s = E.travel(L, G.s, p); if (!s) return false; G.gen++; G.hist = []; G.base = 0; G.lock = false; G.mode = 'play'; setWorldState(s, { skin: true }); return true; },
    state: () => ({ id: stageHere(), place: focus(), kind: PM[focus()].kind, mode: G.mode, lock: G.lock, skin: G.skin, era: G.era, moves: G.hist.length - G.base, won: stageHere() ? E.won(L, G.s, focus()) : false, room: roomOfAvatar(), revealed: save.revealed, installed: save.installed, gl: FX.ok }) };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof self !== 'undefined' ? self : this);
