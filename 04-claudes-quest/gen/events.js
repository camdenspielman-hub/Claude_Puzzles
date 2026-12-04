// What happened in one move, as named events. The same names are used by the design lab (which mechanic does a
// solution lean on?) and by the deduction key (delete every move with event X: is the stage still solvable?).
const E = require('../src/engine.js');
const NAMES = ['restart', 'wait', 'push', 'text', 'rule', 'you', 'slide', 'door', 'gate', 'toggle', 'bot', 'botpush', 'erase', 'seam', 'denied', 'kept'];
const ruleKey = (L, s) => E.sentences(L, s).map(z => z.noun + ' ' + z.prop).sort().join('|');
const youKey = (L, s) => { const p = E.propsAll(L, s); let k = ''; for (let i = 0; i < L.n; i++) if (p[i] & E.YOU) k += i + ','; return k; };
/* events(L, s, a, ns, ev) -> Set of names
   restart  the restart key            wait     the wait key
   push     something was shoved       text     a word was shoved          rule   the set of spelled sentences changed
   you      the set of YOU things changed
   slide    something moved more than one cell in the turn
   door     something crossed between rooms         seam   something crossed a wrapped edge
   gate     something entered a gate cell           toggle a gate opened or shut
   bot      an AUTO thing moved                     botpush an AUTO thing shoved something
   erase    something was erased                    denied a shove was refused by a spent quota
   kept     a restart that left a KEEP thing somewhere other than where it began                                  */
function events(L, s, a, ns, ev) {
  const out = new Set();
  if (a === 'x') { out.add('restart'); for (let i = 0; i < L.n; i++) if (ns[i] !== L.init[i] && i !== L.avatar) { out.add('kept'); break; } return out; }
  if (a === 'w') out.add('wait');
  const count = new Map();
  for (const m of ev.moves) {
    count.set(m.i, (count.get(m.i) || 0) + 1);
    if (m.pushed) { out.add('push'); if (L.isTok[m.i]) out.add('text'); if (m.auto) out.add('botpush'); }
    if (m.auto && !m.pushed) out.add('bot');
    if (L.cr[m.from] !== L.cr[m.to]) out.add('door');
    else if (Math.abs(L.cx[m.from] - L.cx[m.to]) + Math.abs(L.cy[m.from] - L.cy[m.to]) > 1) out.add('seam');
    if (L.gate[m.to]) out.add('gate');
  }
  for (const v of count.values()) if (v > 1) { out.add('slide'); break; }
  if (ev.erased && ev.erased.length) out.add('erase');
  if (ev.denied && ev.denied.length) out.add('denied');
  if (L.groups.length) { const g0 = E.gates(L, s), g1 = E.gates(L, ns); for (let k = 1; k < g0.length; k++) if (g0[k] !== g1[k]) { out.add('toggle'); break; } }
  if (L.hasTok && out.has('text') || (ev.erased && ev.erased.some(z => L.isTok[z.i]))) { if (ruleKey(L, s) !== ruleKey(L, ns)) out.add('rule'); }
  if (L.hasTok && youKey(L, s) !== youKey(L, ns)) out.add('you');
  return out;
}
/* profile of a solution: how often each event occurs */
function profile(L, path, from) {
  const tally = {}; let s = from || L.init;
  for (const a of path) { const ev = { moves: [] }, ns = E.step(L, s, a, ev); if (!ns) throw new Error('illegal move in profile'); for (const e of events(L, s, a, ns, ev)) tally[e] = (tally[e] || 0) + 1; s = ns; }
  return tally;
}
module.exports = { events, profile, NAMES, ruleKey };
