const E = require('../src/engine.js');
const BASE = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP'], ['DISK', 'PUSH'], ['DISK', 'KEEP']];
function show(L, s, opts) {
  s = s || L.init; let out = '';
  L.rooms.forEach(R => {
    if (L.rooms.length > 1) out += 'room ' + R.i + ' doors ' + JSON.stringify(R.doors) + '\n';
    for (let y = 0; y < R.h; y++) {
      let row = '';
      for (let x = 0; x < R.w; x++) {
        const c = R.off + y * R.w + x; let ch = L.stat[c] ? (L.wallc[c] === 2 ? '=' : '#') : ' ';
        const gg = L.goals.find(g => g.cell === c), g = !!gg; if (g) ch = gg.want === E.NOUN.DISK ? 'o' : gg.want === E.NOUN.CRATE ? '.' : ':';
        for (let i = 0; i < L.n; i++) if (s[i] === c) { const e = L.ents[i]; ch = e.kind === 'claude' ? (g ? '+' : '@') : e.kind === 'crate' ? (g ? '*' : '$') : e.kind === 'disk' ? (g ? '%' : '&') : e.kind === 'wall' ? '#' : e.kind === 'room' ? String(e.inner) : Object.keys(E.TOKEN_CHARS).find(k => E.TOKEN_CHARS[k] === e.text); }
        row += ch;
      }
      out += '  |' + row + '|\n';
    }
  });
  return out;
}
function mk(src) { return E.compile(Object.assign({ id: 'lab', rules: BASE }, src)); }
module.exports = { E, BASE, show, mk };
