// Version 11 — SKIP.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '11.0', name: 'Edge case', note: 'The dot is behind the wall. So is everything else, from the other side.',
    rules: CLASSIC, rooms: [{ wrap: 'x', map: [
      '   #   ',
      '. @# $ ',
      '   #   '] }] },
  { id: '11.1', name: 'Ring buffer', note: 'Nothing can stop a crate under the middle dot. Almost nothing.',
    rules: plus(CLASSIC, ICE), rooms: [{ wrap: 'x', map: [
      '.====.=.',
      '$$ $    ',
      '      @ '] }] },
  { id: '11.2', name: 'Baggage claim', note: 'The belt only stops when the luggage does.',
    rules: plus(CLASSIC, BOTS), rooms: [{ wrap: 'x', map: [
      '   ..> .. ',
      '$=$=$==$==',
      '     @    '] }] },
  { id: '11.3', name: 'Word wrap', note: 'There is one IS, and it is already holding you up.',
    rules: [], rooms: [{ wrap: 'x', map: [
      'C    ',
      'I  @ ',
      'Y BP ',
      '$  . '] }] },
  { id: '11.4', name: 'Off by one', note: 'No walls, no edges, nothing to lean on.',
    rules: CLASSIC, rooms: [{ wrap: 'xy', map: [
      '@@$$ ',
      '     ',
      '     '], goals: [[0, 0, 'CLAUDE'], [3, 0, 'CLAUDE']] }] },
];

const K = {};
const best = n => c => { const r = c.shortest(); return { ok: r.solved && r.path.length === n, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; };
const jumps = (c, s, ns, i) => s[i] !== ns[i] && (Math.abs(c.pos(s, i)[0] - c.pos(ns, i)[0]) > 1 || Math.abs(c.pos(s, i)[1] - c.pos(ns, i)[1]) > 1);

K['11.0'] = {
  walk: [
    ['lll', 'The wall cuts the room in two, but the room wraps: walk west off the edge and Claude comes in at the east.'],
    ['ulld', 'Over the top of the crate and down on its west side.'],
    ['rr', 'Push it east twice: off the east edge, in at the west, onto the dot.'],
  ],
  steps: [
    { h: 'The wall goes all the way across.', p: 'Inside the room there is no way round it. The only way to the crate is off the west edge, which comes back in at the east.',
      check: c => c.without((s, a, ns) => jumps(c, s, ns, c.kind('claude')[0])) },
    { h: 'The crate has to go the same way.', p: 'The dot is on the other side of the wall too, so the crate must leave by the east edge and come in at the west.',
      check: c => c.without((s, a, ns) => jumps(c, s, ns, c.kind('crate')[0])) },
    { h: 'Keep it in the middle row and off the wall.', p: 'Pushed up or down, the crate can never come back: nobody can stand beyond the top or bottom row. Pushed west against the wall, it can never be pushed east again.',
      check: c => { const k = c.kind('crate')[0]; return c.dead(s => c.pos(s, k)[1] !== 1 || c.pos(s, k)[0] === 4); } },
    { h: 'So: through the seam, over the top, push twice.', p: '9 key presses is the least possible.', check: best(9) },
  ],
};

K['11.1'] = {
  walk: [
    ['llllu', 'West along the bottom and up into the gap between the crates.'],
    ['r', 'Shove the east crate. It glides east and stops against the west crate, which is the next cell along once you count through the seam: column 7, under a dot.'],
    ['dlllu', 'Round underneath and push the west crate up into the corner.'],
    ['r', 'Shove the middle crate east. It stops against the crate at column 7.'],
    ['dllu', 'Down, west through the seam, and push the column-7 crate up onto its dot.'],
    ['dllu', 'Walk to column 5 and step up into the ice row: you are standing where the last crate has to stop.'],
    ['r', 'Shove it east from there. Nothing in the row can stop it, so it goes once round the ring and stops behind you, on the cell you just left.'],
    ['dlu', 'Push it up onto the last dot.'],
  ],
  steps: [
    { h: 'A shoved crate glides until something stops it, and the ice row is a ring.', p: 'Each crate has to stop in the ice row right under a dot before it can go up. The only stoppers are other crates and Claude.',
      check: c => { const cr = c.kind('crate'); return c.always((s, a, ns) => cr.every(i => c.pos(ns, i)[1] !== 0 || c.pos(s, i)[1] === 0 || c.pos(s, i)[0] === c.pos(ns, i)[0])); } },
    { h: 'Do not fill the corner first.', p: 'The west crate is what stops the first glide under column 7: across the seam, it is the next cell east of 7. Push it up before anything has stopped against it, and the other two can no longer both be stopped under dots.',
      check: c => { const cr = c.kind('crate'), at = (s, x, y) => cr.some(i => c.is(s, i, x, y)); return c.dead(s => at(s, 0, 0) && !at(s, 7, 1) && !at(s, 7, 0)); } },
    { h: 'Under column 5, only Claude can stop it.', p: 'No crate ever comes to rest beside that cell. Stand where the crate must stop and shove it the other way: once round the ring, it stops behind you. This lap is the only way to fill the middle dot.',
      check: c => { const cl = c.kind('claude')[0], cr = c.kind('crate'), at = (s, x, y) => cr.some(i => c.is(s, i, x, y));
        return c.all([c.unreachable(s => at(s, 5, 1) && (at(s, 4, 1) || at(s, 6, 1))), c.without((s, a, ns) => cr.some(i => s[i] !== ns[i] && ns[i] === s[cl] && c.is(ns, i, 5, 1)))]); } },
    { h: 'So the middle dot is the last one.', p: 'The lap passes every other cell of the ice row, so another crate still in it would stop the glide early. Fill the middle dot while a corner is still empty and the stage is lost.',
      check: c => { const cr = c.kind('crate'), at = (s, x, y) => cr.some(i => c.is(s, i, x, y)); return c.dead(s => at(s, 5, 0) && (!at(s, 0, 0) || !at(s, 7, 0))); } },
    { h: 'Stop one crate at 7 against the west crate, one at 6 against that, and lap the last.', p: '24 key presses is the least possible.', check: best(24) },
  ],
};

K['11.2'] = {
  walk: [
    ['wl', 'Wait one turn while the bot walks on, then step west under the crate below the dot at column 4.'],
    ['u', 'Push it up onto its dot, just after the bot has gone by.'],
    ['dll', 'West to column 2 while the bot goes round through the seam.'],
    ['u', 'Push the column-2 crate up the moment the bot arrives behind it. The bot carries it east until it touches the crate on 4. Two crates touching cannot be moved, so the bot is stopped, and turns round.'],
    ['dwwww', 'Step back down and wait while the bot goes back west through the seam.'],
    ['lllll', 'West through the seam to column 7. The bot meets the pair from the other side, turns again, and comes back east past you.'],
    ['u', 'Push the column-7 crate up onto its dot right behind it.'],
    ['drrr', 'East through the seam to column 0, while the bot turns at the pair once more and heads west.'],
    ['uw', 'Push the last crate up in front of it and wait. The bot carries it west, through the seam, until it touches the crate on 7: the last dot.'],
  ],
  steps: [
    { h: 'Columns 3 and 8 have bedrock under them.', p: 'Their crates have to come along the top row, and the one for dot 3 has to be carried in by the bot.',
      check: c => c.without((s, a, ns, ev) => ev.moves.some(m => m.pushed && m.auto && c.xy(m.to)[0] === 3 && c.xy(m.to)[1] === 0)) },
    { h: 'Two crates side by side on the top row never part.', p: 'Nothing can push two things at once. Anywhere but a pair of dots, touching crates lose the stage. So a crate the bot carries has to stop against a crate already sitting on the neighbouring dot, or against Claude standing on the belt.',
      check: c => { const cr = c.kind('crate'), at = (s, x) => cr.some(i => c.is(s, i, x, 0)); return c.dead(s => { for (let x = 0; x < 10; x++) if (x !== 3 && x !== 7 && at(s, x) && at(s, (x + 1) % 10)) return true; return false; }); } },
    { h: 'Work from below.', p: 'Claude never needs to set foot on the belt. Everything is in when you push each crate up: anchors just after the bot has passed, riders just as it arrives. The first finished pair is what turns the bot round to carry the other way.',
      check: c => { const cl = c.kind('claude')[0]; return c.still((s, a, ns) => c.pos(ns, cl)[1] === 0); } },
    { h: 'Anchor 4, ride 2 into 3; anchor 7, ride 0 into 8.', p: '24 key presses is the least possible.', check: best(24) },
  ],
};

K['11.3'] = {
  walk: [
    ['llddr', 'Down the west side and come up under the word CRATE.'],
    ['u', 'Push CRATE up into the row of IS.'],
    ['lurr', 'Round and push it east twice, to the east edge. Across the seam, the next cell east is IS.'],
    ['lddrru', 'Back down, along the bottom (over the dot), and up on the east side of PUSH.'],
    ['ll', 'Push PUSH west twice.'],
    ['dlu', 'Down, west, up: PUSH goes in just east of IS. CRATE IS PUSH now reads through the seam, and CLAUDE IS YOU still stands.'],
    ['dll', 'Push the crate west twice: through the seam and onto the dot.'],
  ],
  steps: [
    { h: 'CLAUDE IS YOU must stay standing.', p: 'There is only one IS. Move it, or either word with it, and Claude is no longer YOU.',
      check: c => c.dead(s => !c.rule(s, 'CLAUDE', 'YOU')) },
    { h: 'The crate does not move yet.', p: 'Nothing makes it PUSH. CRATE IS PUSH has to be made.',
      check: c => c.without((s, a, ns) => c.rule(ns, 'CRATE', 'PUSH')) },
    { h: 'Borrow the IS, through the seam.', p: 'IS cannot move, so the new sentence has to read through it, west to east. West of IS is the edge, and across the seam that is column 4. CRATE goes at the east end of the row of IS, and PUSH just east of IS. (The words can also be lined up down column 4, but only by taking IS out of CLAUDE IS YOU.)',
      check: c => { const B = c.thing(2, 2), I = c.thing(0, 1), P = c.thing(3, 2); return c.always((s, a, ns) => !c.rule(ns, 'CRATE', 'PUSH') || !c.rule(ns, 'CLAUDE', 'YOU') || (c.is(ns, B, 4, 1) && c.is(ns, I, 0, 1) && c.is(ns, P, 1, 1))); } },
    { h: 'Then two pushes west.', p: '24 key presses is the least possible.', check: best(24) },
  ],
};

const D = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
const desync = c => { const cl = c.kind('claude'); return (s, a, ns) => (s[cl[0]] !== ns[cl[0]]) !== (s[cl[1]] !== ns[cl[1]]); };
K['11.4'] = {
  walk: [
    ['urdl', 'Up through the top edge, east, and down through the bottom edge: the east Claude pushes the first crate down a row. Back west.'],
    ['dr', 'Down and east: push that crate in under the second one. The two crates now stand in a column.'],
    ['dru', 'Down, east, up. The west Claude steps up; the east one walks into the column of crates and stays where it is. One out of step.'],
    ['rddrud', 'Lay the crates side by side in the middle row, at its east end, and put one Claude at its west end: across the seam, the pair is the next thing west of him.'],
    ['l', 'West: that Claude walks into the pair (through the seam) and stays. Two out of step.'],
    ['dulr', 'Stand the crates in a column again, under the Claude in the top row.'],
    ['u', 'Up: that Claude walks into them (through the top edge) and stays, while the other steps up onto its dot. Three out of step, and done.'],
  ],
  steps: [
    { h: 'Two Claudes, one keyboard.', p: 'Both obey every key. While both move, the gap between them stays the same, and it has to change: from one apart to three.',
      check: c => c.without(desync(c)) },
    { h: 'Only a jammed crate can hold one back.', p: 'No walls, no edges. A Claude stops only when it walks into a crate that cannot move, and that means a crate with another crate right behind it.',
      check: c => { const cl = c.kind('claude'), cr = c.kind('crate'), dz = desync(c); return c.always((s, a, ns) => { if (!dz(s, a, ns) || !D[a]) return true; const st = s[cl[0]] === ns[cl[0]] ? cl[0] : cl[1], [x, y] = c.pos(s, st), nx = (x + D[a][0] + 5) % 5, ny = (y + D[a][1] + 3) % 3; const k = cr.find(i => c.is(s, i, nx, ny)), bx = (nx + D[a][0] + 5) % 5, by = (ny + D[a][1] + 3) % 3; return k !== undefined && s[k] === ns[k] && cr.some(i => c.is(s, i, bx, by)); }); } },
    { h: 'Side by side, they cannot be split sideways.', p: 'When the front one stops, the back one walks into it and stops too. So the first split must be up or down, then one sideways, then one up or down to bring them back into the same row: three at least.',
      check: c => { const cl = c.kind('claude'), dz = desync(c); const side = s => { const p = c.pos(s, cl[0]), q = c.pos(s, cl[1]); return p[1] === q[1] && ((p[0] - q[0] + 5) % 5 === 1 || (q[0] - p[0] + 5) % 5 === 1); }; return c.all([c.always((s, a, ns) => !(side(s) && (a === 'l' || a === 'r') && dz(s, a, ns))), c.fewest(dz, 3)]); } },
    { h: 'Build the jam three times.', p: '21 key presses is the least possible.', check: best(21) },
  ],
};

module.exports = { version: 11, stages, key: K };
