// Which rule sets each stage actually uses: the interaction matrix.
//   node gen/census.js            print the matrix
//   node gen/census.js --md       print it as a Markdown table (for README.md)
// A rule set counts as used when its pieces are on the board (or in the fixed rules), not when it is merely allowed.
const { STAGES, PHASES } = require('./worlds/index.js');

const SETS = [
  ['push', 'C', 'v1 CLASSIC: crates onto dots'],
  ['keep', 'L', 'v2 LEARN: restart, KEEP'],
  ['many', 'A', 'v3 AGENTS: several YOU'],
  ['words', 'U', 'v4 UPDATE: rules as words'],
  ['rooms', 'D', 'v5 DESCEND: rooms in crates'],
  ['gates', 'E', 'v6 EVALS: plates and gates'],
  ['slip', 'S', 'v7 SLIP: sliding'],
  ['quota', 'Q', 'v8 QUOTA: shove limits'],
  ['bots', 'U', 'v9 UNSUPERVISED: bots, waiting'],
  ['voids', 'E', 'v10 ERASE: voids'],
  ['wrap', 'S', 'v11 SKIP: wrapped edges'],
];
const WORD = { C: 'CLAUDE', B: 'CRATE', W: 'WALL', D: 'DISK', O: 'BOT', V: 'VOID', T: 'TEXT', I: 'IS', Y: 'YOU', P: 'PUSH', S: 'STOP', K: 'KEEP', Z: 'SLIP', A: 'AUTO', E: 'ERASE', Q: 'QUEST', L: 'LEVEL', N: 'ANTI' };

function census(st) {
  const maps = st.rooms.map(r => r.map.join('\n')).join('\n') + (st.rooms.some(r => r.more) ? st.rooms.map(r => (r.more || []).map(m => m[2]).join('')).join('') : '');
  const rules = (st.rules || []).map(r => r[1]), words = new Set((maps.match(/[A-Z]/g) || []).map(c => WORD[c] || c));
  const has = c => maps.includes(c), anyOf = s => [...s].some(has);
  const nyou = (maps.match(/[@+]/g) || []).length;
  const u = {
    push: anyOf('$.*&o%') || (st.rooms.some(r => (r.goals || []).length)),
    keep: !!st.reset || rules.includes('KEEP') || words.has('KEEP'),
    many: nyou > 1 || (st.rules || []).some(r => r[1] === 'YOU' && r[0] !== 'CLAUDE') || (words.has('YOU') && words.size > 2),
    words: words.size > 0,
    rooms: /[0-9]/.test(st.rooms[0].map.join('')) || st.rooms.length > 1,
    gates: anyOf('abcxyz'),
    slip: rules.includes('SLIP') || words.has('SLIP'),
    quota: st.rooms.some(r => r.quota && r.quota.length),
    bots: anyOf('>v<^') || rules.includes('AUTO') || words.has('AUTO'),
    voids: has('~') || rules.includes('ERASE') || words.has('ERASE'),
    wrap: st.rooms.some(r => r.wrap),
  };
  return u;
}

if (require.main === module) {
  const md = process.argv.includes('--md');
  const rows = STAGES.map(st => ({ st, u: census(st) }));
  if (md) {
    let s = '| Stage | ' + SETS.map(x => x[1]).join(' | ') + ' | Sets |\n|---|' + SETS.map(() => ':-:').join('|') + '|--:|\n';
    for (const { st, u } of rows) s += '| ' + st.id + ' ' + st.name + ' | ' + SETS.map(x => u[x[0]] ? '●' : '').join(' | ') + ' | ' + SETS.filter(x => u[x[0]]).length + ' |\n';
    console.log(s);
  } else {
    console.log('stage  ' + SETS.map(x => x[1]).join(' ') + '   sets  name');
    for (const { st, u } of rows) console.log(st.id.padEnd(6) + ' ' + SETS.map(x => u[x[0]] ? '●' : '·').join(' ') + '   ' + String(SETS.filter(x => u[x[0]]).length).padStart(2) + '    ' + st.name);
    const late = rows.filter(r => r.st.phase >= 6 && r.st.phase <= 13);
    if (late.length) console.log('\nfrom v6 on: ' + (late.reduce((a, r) => a + SETS.filter(x => r.u[x[0]]).length, 0) / late.length).toFixed(1) + ' rule sets per stage on average');
    for (const x of SETS) console.log(x[2].padEnd(34) + ' used in ' + rows.filter(r => r.u[x[0]]).length + ' stages');
  }
}
module.exports = { census, SETS };
