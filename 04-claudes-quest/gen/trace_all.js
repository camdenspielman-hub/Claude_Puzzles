// Print every stage's shortest solution move by move (who moved where, what was pushed, doors, rules).
const E = require('../src/engine.js'); const { STAGES } = require('../src/levels.js'); global.self = global; require('../src/key.js');
const only = process.argv[2];
for (const st of STAGES) { if (only && st.id !== only) continue; const L = E.compile(st); const path = process.argv[3] || CQKey[st.id].sol; let s = L.init, k = 0;
  const nm = i => { const e = L.ents[i]; return (e.kind === 'tok' ? e.text : e.kind === 'room' ? 'ROOM' : e.kind) + '#' + i; }; const pos = c => (L.cr[c] ? 'r' + L.cr[c] + ':' : '') + L.cx[c] + ',' + L.cy[c];
  console.log('== ' + st.id + ' ' + st.name + '  ' + path);
  for (const a of path) { const ev = { moves: [] }; const before = E.sentences(L, s).map(z => z.noun + ' IS ' + z.prop).join(';'); const ns = E.step(L, s, a, ev); if (!ns) { console.log('ILLEGAL', k); break; } const after = E.sentences(L, ns).map(z => z.noun + ' IS ' + z.prop).join(';');
    console.log(String(k).padStart(3), a, ev.moves.map(m => nm(m.i) + (m.pushed ? '!' : '') + ' ' + pos(m.from) + '>' + pos(m.to)).join('  ') + (before !== after ? '   RULES: ' + after : '')); s = ns; k++; }
}
