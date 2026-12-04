const E = require('../src/engine.js');
const BASE = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP'], ['DISK', 'PUSH'], ['DISK', 'KEEP']];
const PL = ' abc', GT = ' xyz', BOT = ['>', 'v', '<', '^'];
const TOK = t => Object.keys(E.TOKEN_CHARS).find(k => E.TOKEN_CHARS[k] === t) || '?';
// Draw a position as text, in the map legend of levels.js. Things standing on a plate, gate or target hide it.
function show(L, s, opts) {
  s = s || L.init; let out = ''; const only = opts && opts.rooms;
  L.rooms.forEach(R => {
    if (only && only.indexOf(R.i) < 0) return;
    if (L.rooms.length > 1) out += 'room ' + R.i + (R.label ? ' "' + R.label + '"' : '') + ' doors ' + JSON.stringify(R.doors) + (R.wrapX || R.wrapY ? ' wrap ' + (R.wrapX ? 'x' : '') + (R.wrapY ? 'y' : '') : '') + '\n';
    for (let y = 0; y < R.h; y++) {
      let row = '';
      for (let x = 0; x < R.w; x++) {
        const c = R.off + y * R.w + x; let ch = L.stat[c] ? (L.wallc[c] === 2 ? '=' : '#') : ' ';
        if (L.plate[c]) ch = PL[L.groups[L.plate[c] - 1].col]; if (L.gate[c]) ch = GT[L.groups[L.gate[c] - 1].col];
        const gg = L.goals.find(g => g.cell === c), g = !!gg; if (g) ch = gg.want === E.NOUN.DISK ? 'o' : gg.want === E.NOUN.CRATE ? '.' : ':';
        for (let i = 0; i < L.n; i++) if (s[i] === c) { const e = L.ents[i];
          const t = e.kind === 'claude' ? (g ? '+' : '@') : e.kind === 'crate' ? (g ? '*' : '$') : e.kind === 'disk' ? (g ? '%' : '&') : e.kind === 'wall' ? '#' : e.kind === 'room' ? String(e.inner % 10) : e.kind === 'bot' ? BOT[E.facing(L, s, i)] : e.kind === 'void' ? '~' : e.kind === 'lvl' ? 'L' : TOK(e.text);
          if (ch === ' ' || ch === '.' || ch === 'o' || ch === ':' || e.kind !== 'void' || PL.indexOf(ch) > 0 || GT.indexOf(ch) > 0) ch = t; }
        row += ch;
      }
      out += '  |' + row + '|\n';
    }
  });
  return out;
}
function mk(src) { return E.compile(Object.assign({ id: 'lab', rules: BASE }, src)); }
module.exports = { E, BASE, show, mk };
