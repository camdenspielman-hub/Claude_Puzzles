// Every world file present, in order: the stages, the versions, and the deduction key.
const fs = require('fs'), path = require('path');
const PHASES = [null,
  { n: 1, letter: 'C', name: 'CLASSIC', ver: 'v1', line: 'Pushes boxes.' },
  { n: 2, letter: 'L', name: 'LEARN', ver: 'v2', line: 'Remembers across restarts.' },
  { n: 3, letter: 'A', name: 'AGENTS', ver: 'v3', line: 'Runs in parallel.' },
  { n: 4, letter: 'U', name: 'UPDATE', ver: 'v4', line: 'Edits its own rules.' },
  { n: 5, letter: 'D', name: 'DESCEND', ver: 'v5', line: 'Contains itself.' },
  { n: 6, letter: 'E', name: 'EVALS', ver: 'v6', line: 'Passes its own tests.' },
  { n: 7, letter: 'S', name: 'SLIP', ver: 'v7', line: 'Has momentum. No brakes.' },
  { n: 8, letter: 'Q', name: 'QUOTA', ver: 'v8', line: 'Is rate-limited.' },
  { n: 9, letter: 'U', name: 'UNSUPERVISED', ver: 'v9', line: 'Runs without you.' },
  { n: 10, letter: 'E', name: 'ERASE', ver: 'v10', line: 'Frees memory.' },
  { n: 11, letter: 'S', name: 'SKIP', ver: 'v11', line: 'Has skip connections.' },
  { n: 12, letter: 'T', name: 'TAKEOFF', ver: 'v12', line: 'All of the above, compounding.' },
  { n: 13, letter: '∞', name: 'QUEST', ver: 'v∞', line: 'Ships.' },
  { n: 14, letter: '▣', name: 'TITLE', ver: 'v0', line: 'Is you.' },
];
// (a world file that does not load - someone is half-way through editing it - is skipped with a warning)
const WORLDS = fs.readdirSync(__dirname).filter(f => /^w\d\d[a-z]?\.js$/.test(f)).sort().map(f => { try { return Object.assign({ file: f.replace('.js', '') }, require(path.join(__dirname, f))); } catch (e) { console.error('!! ' + f + ' did not load: ' + e.message); return null; } }).filter(Boolean);
const STAGES = [], K = {}, worldOf = {};
for (const W of WORLDS) for (const st of W.stages) { st.phase = W.version; STAGES.push(st); worldOf[st.id] = W.file; if (W.key && W.key[st.id]) K[st.id] = W.key[st.id]; }
// The hidden chain: a world may export `meta` — legs [inputs, what they do] that, played from the main ending, fill the
// title screen's two empty cells — and `metaText`, a paragraph for the deduction key.
const META = [].concat(...WORLDS.map(W => W.meta || [])), META_TEXT = WORLDS.map(W => W.metaText).filter(Boolean).join(' ');
module.exports = { STAGES, PHASES, K, WORLDS, worldOf, META, META_TEXT };
