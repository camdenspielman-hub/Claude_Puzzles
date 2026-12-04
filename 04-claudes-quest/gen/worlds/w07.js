// Version 7 — SLIP.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '7.0', name: 'Brakes not included', note: 'CRATE IS SLIP. A pushed crate keeps going until something stops it.',
    rules: plus(CLASSIC, ICE), rooms: [{ map: [
      '   @  ',
      ' $    ',
      '      ',
      ' .    ',
      '#.  $ '] }] },

  { id: '7.1', name: 'Claude slips too', note: 'CLAUDE IS SLIP as well. He stops where crates stop.',
    rules: plus(CLASSIC, ICE, [['CLAUDE', 'SLIP']]), rooms: [{ map: [
      '.     ',
      '      ',
      '  $   ',
      '  $ @ '] }] },

  { id: '7.2', name: 'Open, then shut', note: 'A sliding crate does not stop on a plate. It does stop at a shut gate.',
    rules: plus(CLASSIC, ICE), rooms: [{ map: [
      '===.=',
      ' $ax.',
      '   .=',
      '   $=',
      '    =',
      '   $=',
      '  @ ='] }] },

  { id: '7.3', name: 'Stop word', note: 'CLAUDE IS SLIP is written on the floor, and words can be pushed.',
    rules: plus(CLASSIC, ICE), rooms: [{ map: [
      '==    ',
      'CIZ$  ',
      '==.   ',
      '== .$@'] }] },

  { id: '7.4', name: 'Straight through', note: 'The crate marked 1 is a short pipe with a dot in it.',
    rules: plus(CLASSIC, ICE), rooms: [
      { map: [
        '      ',
        '  #$  ',
        '. 1 $ ',
        '  @   '] },
      { map: ['  .'], doors: { l: 0, r: 0 }, label: 'pipe' }] },

  { id: '7.5', name: 'The corner seat', note: 'Two of you, one keyboard, and you both slip.',
    rules: plus(CLASSIC, ICE, [['CLAUDE', 'SLIP']]), rooms: [{ map: [
      '   #  #',
      '.#    @',
      '       ',
      ' $     ',
      '       ',
      '. $@   '] }] },
];

const K = {};

/* ---- helpers for the checks */
const D = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
// a crate comes to rest on (x,y) of room r in this move
const lands = (c, x, y, r) => (s, a, ns) => c.kind('crate').some(i => ns[i] === c.cell(x, y, r) && s[i] !== ns[i]);
// the cell beyond thing i, in the direction of the move, is off the board, bedrock, a wall, or holds something solid
const SOLID = ['wall', 'crate', 'claude', 'room', 'tok'];
const stopped = (c, ns, i, a) => { const [x, y, r] = c.pos(ns, i), m = c.st.rooms[r].map, nx = x + D[a][0], ny = y + D[a][1];
  return nx < 0 || ny < 0 || ny >= m.length || nx >= m[0].length || '=#'.includes(m[ny][nx]) || c.at(ns, nx, ny, r).some(j => SOLID.includes(c.L.ents[j].kind)); };

/* ------------------------------------------------------------------ 7.0 */
K['7.0'] = {
  walk: [
    ['dddrrd', 'Down the fourth column and round to the east side of the bottom crate.'],
    ['l', 'Push it west. It slides the length of the bottom row and stops against the wall — on the lower dot.'],
    ['uuuulll', 'Up the fifth column and west along the top row, above the other crate.'],
    ['d', 'Push it down. It slides down the column and stops against the first crate — on the upper dot.'],
  ],
  steps: [
    { h: 'A pushed crate slides until something stops it.', p: 'A crate stops against a wall, the edge, or another crate. The lower dot has the wall beside it; the upper dot has nothing.',
      check: c => c.always((s, a, ns, ev) => !D[a] || c.pushed(s, a, ns, ev).every(i => stopped(c, ns, i, a))) },
    { h: 'The top crate straight down is a trap.', p: 'It slides to the bottom of the column and lands on the lower dot — and then nothing can ever stop a crate on the upper one.',
      check: c => { const top = c.thing(1, 1); return c.dead(s => s[top] === c.cell(1, 4)); } },
    { h: 'Build the stopper first.', p: 'The bottom crate goes on the lower dot, slid west into the wall. Then it is the thing the top crate stops against.',
      check: c => { const top = c.thing(1, 1), bot = c.thing(4, 4); return c.neverEnds(s => !(s[bot] === c.cell(1, 4) && s[top] === c.cell(1, 3))); } },
    { h: '15 key presses is the least possible.', p: 'Round to the bottom crate, one push, round to the top crate, one push.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 15, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 7.1 */
K['7.1'] = {
  walk: [
    ['uld', 'Claude slides up to the top edge, west to the corner, and down the west edge to the bottom-left corner.'],
    ['r', 'Slide east along the bottom row. He shoves the lower crate, which slides to the east edge, and stops beside it.'],
    ['urd', 'Up, one cell east, and down the east column: the parked crate stops him at (5,2) — in the row of the other crate.'],
    ['l', 'Slide west: he shoves that crate to the west edge and stops beside it.'],
    ['dlu', 'Down, west into the corner, and up: the crate slides up the west edge onto the dot.'],
  ],
  steps: [
    { h: 'Claude slides too.', p: 'Every move carries him on until a wall, the edge or a crate stops him. He can no more stop in open floor than a crate can.',
      check: c => { const cl = c.kind('claude')[0]; return c.always((s, a, ns) => !D[a] || !c.moved(s, ns, cl) || stopped(c, ns, cl, a)); } },
    { h: 'The dot is a corner: either crate slid up the west edge or along the top row lands on it.', p: 'The upper crate is the one to use. To shove it west Claude has to stop east of it in its row, and nothing there can stop him — so far.',
      check: c => { const up = c.thing(2, 2); return c.neverEnds(s => s[up] !== c.cell(0, 0)); } },
    { h: 'The lower crate is a stopper for Claude.', p: 'Shoved east, it parks in the bottom-right corner. Coming down the east column, Claude stops on top of it, at (5,2), in the upper crate\'s row.',
      check: c => c.without(lands(c, 5, 3)) },
    { h: '11 key presses is the least possible.', p: 'Four slides to park the lower crate, three to stand on it, one shove west, three to shove the crate up.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 11, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 7.2 */
K['7.2'] = {
  walk: [
    ['uuuullu', 'Up the third column to row 2, west to the edge, and up beside the top crate.'],
    ['r', 'Push it east. The gate is shut as the move begins, so the crate stops against it — on the plate. The gate opens.'],
    ['dddrr', 'Down the second column and east, under the middle crate.'],
    ['u', 'Push it north. It slides up the column, through the open gate, and stops against the bedrock on the top dot.'],
    ['ullu', 'Up into the gap, west, and up beside the crate on the plate.'],
    ['r', 'Push it off the plate. Gates are judged as a move begins, so the gate is still open: the crate slides through it to the east dot. The gate shuts behind it.'],
    ['dddddru', 'Down to the bottom row and round under the last crate. Push it north: it slides up the column and stops against the shut gate — on the middle dot.'],
  ],
  steps: [
    { h: 'A crate slid onto the plate does not stay there — unless the shut gate stops it.', p: 'Every solution parks a crate on the plate by sliding it east into the gate while the gate is still shut.',
      check: c => c.without((s, a, ns) => a === 'r' && !c.open(s, 'x') && lands(c, 2, 1)(s, a, ns)) },
    { h: 'An open gate stops nothing.', p: 'The top dot and the east dot are both beyond the gate. Two crates have to slide through it while it is open.',
      check: c => c.fewest(c.on('gate'), 2) },
    { h: 'The middle dot needs the gate shut.', p: 'Below the gate the column is open: a crate slid up it stops on the middle dot only against the shut gate. So the plate crate, which holds the gate open, leaves before the last crate goes up.',
      check: c => c.without((s, a, ns) => a === 'u' && !c.open(s, 'x') && lands(c, 3, 2)(s, a, ns)) },
    { h: '26 key presses is the least possible.', p: 'Open the gate with the first crate, send the second through, send the first through (which shuts it), then the third up against it.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 26, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 7.3 */
K['7.3'] = {
  walk: [
    ['ul', 'Claude slides up to the top edge and west until the bedrock stops him, above the SLIP word.'],
    ['d', 'Slide down. He shoves SLIP ahead of him; he is still sliding, because the rules were read before the move, so the word goes all the way to the bottom row at (2,3) and he stops on the dot above it. CLAUDE IS SLIP is broken: from now on he walks.'],
    ['rrrd', 'Walk round to the east side of the lower crate.'],
    ['l', 'Push it west. It slides one cell and stops against the word — on the lower dot.'],
    ['uul', 'Up to the row of the upper crate and push it west: it slides one cell, into the gap the word left, and stops against IS.'],
    ['uld', 'Round over it and push it down: it stops against the word — on the upper dot.'],
  ],
  steps: [
    { h: 'Both dots need the same stopper, at (2,3).', p: 'A crate slid west along the bottom row runs past the lower dot to (2,3), where the bedrock stops it; a crate slid down the third column runs past the upper dot to (2,3), where the edge stops it. One thing standing on (2,3) stops both.',
      check: c => c.always((s, a, ns, ev) => !D[a] || c.pushed(s, a, ns, ev).every(i => stopped(c, ns, i, a))) },
    { h: 'A crate on (2,3) is a trap.', p: 'The crate beside Claude at the start slides there if pushed. It is then a stopper for one dot, but no crate can ever reach the other.',
      check: c => c.dead(s => c.kindAt(s, 'crate', 2, 3)) },
    { h: 'The stopper is the word SLIP.', p: 'It sits at the top of the third column. Claude, sliding, shoves it down to (2,3) in one move. Moving it breaks CLAUDE IS SLIP, so from then on he walks.',
      check: c => { const z = c.word('SLIP')[0]; return c.neverEnds(s => s[z] !== c.cell(2, 3)); } },
    { h: '14 key presses is the least possible.', p: 'Three slides to put the word in place, then two short pushes and a third against it.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 14, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 7.4 */
K['7.4'] = {
  walk: [
    ['rrru', 'Round to the east side of the crate in the middle row.'],
    ['l', 'Push it west. It slides into the pipe\'s east door, along the pipe and over its dot, out of the west door, and on to the west edge — onto the outer dot.'],
    ['uuld', 'Up and round to the top crate, and push it down to the bottom row.'],
    ['ulldd', 'Round the top of the wall to the west side of the pipe.'],
    ['r', 'Push the pipe east. It slides to the east edge.'],
    ['rurrd', 'Round to its top and push it down into the bottom-right corner.'],
    ['llld', 'Round to the west side of the crate in the bottom row.'],
    ['r', 'Push it east. It slides into the pipe\'s west door, and this time the far door opens onto the edge: it stops on the pipe\'s dot.'],
  ],
  steps: [
    { h: 'A crate slides through the pipe.', p: 'Slid into one door it comes out of the other and keeps going. Every solution uses this: a crate slid west along the middle row goes through the pipe and on to the west edge, onto the outer dot. In the west column nothing would stop a crate on that dot.',
      check: c => c.without((s, a, ns, ev) => { const inn = new Set(); for (const m of ev.moves) { if (c.L.ents[m.i].kind !== 'crate') continue; if (c.L.cr[m.to] === 1) inn.add(m.i); if (c.L.cr[m.from] === 1 && c.L.cr[m.to] === 0 && inn.has(m.i)) return true; } return false; }) },
    { h: 'The pipe\'s dot needs its far door shut.', p: 'A crate stops inside only if it cannot get out: the pipe has to be against the east edge.',
      check: c => { const rm = c.kind('room')[0]; return c.neverEnds(s => c.pos(s, rm)[0] !== 5); } },
    { h: 'Through first, then move the pipe.', p: 'Once the pipe is against the east edge it can never come back west, and nothing can reach the outer dot.',
      check: c => { const rm = c.kind('room')[0]; return c.dead(s => c.pos(s, rm)[0] === 5 && !c.kindAt(s, 'crate', 0, 2)); } },
    { h: '25 key presses is the least possible.', p: 'One crate through the pipe, the other parked in the bottom row, the pipe slid to the corner, the parked crate slid in.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 25, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 7.5 */
K['7.5'] = {
  walk: [
    ['urululd', 'Call them East (starting at the end of row 1) and South (in the bottom row). Up, east, up, west, up, west, down: walls hold one of them, or stop one sooner, and the gap between them changes. They end in the bottom row, East in the west corner and South at (4,5).'],
    ['r', 'Both slide east. East shoves the bottom crate; South reaches the corner first, and the crate stops against him at (5,5) — kept off the corner, so it can be pushed back west later.'],
    ['uldl', 'Round the top again. They end in the bottom row, South in the west corner and East beside him.'],
    ['u', 'Up: East shoves the west crate one cell, under the wall at (1,1); South goes to the top-left corner.'],
    ['rdrurdru', 'Over to the east column. South stops against the wall at (6,0), East stops against South: one directly above the other.'],
    ['l', 'Both slide west. East, in row 2, shoves the crate to the west edge at (0,2); South stops against the wall at (1,1).'],
    ['urulur', 'Into the top row, side by side: South at (1,0), East at (2,0).'],
    ['d', 'Down. The wall at (1,1) holds South in the top row while East drops to the bottom row.'],
    ['l', 'West: South into the top-left corner, East into the bottom-left corner. The west column now holds South, the crate, and East.'],
    ['u', 'East slides up and shoves the crate; South, in the corner, stops it on the dot below him.'],
    ['rdrurd', 'Back over to the east side: East in the bottom-right corner beside the bottom crate.'],
    ['l', 'East shoves it west along the bottom row into the empty corner dot.'],
  ],
  steps: [
    { h: 'The dot under the top-left corner needs one of you in the corner.', p: 'The wall at (1,1) shuts it off from the east, so a crate can only come up the west column — and it slides on into the corner unless something is already there. No crate can be spared for it, so it has to be the other Claude.',
      check: c => c.without((s, a, ns) => lands(c, 0, 1)(s, a, ns) && c.kindAt(ns, 'claude', 0, 0)) },
    { h: 'Fill that dot first; the bottom corner last.', p: 'Shoving the bottom crate west (the move that looks obvious) fills the corner dot at once — and then the other dot can never be filled.',
      check: c => c.dead(s => c.kindAt(s, 'crate', 0, 5) && !c.kindAt(s, 'crate', 0, 1)) },
    { h: 'The gap between you changes only when you stop against different things.', p: 'For the seat you need one Claude in the top-left corner and the other below the crate in the west column, rows apart. Every solution opens that gap the same way: a slide down with one of you held in the top row by the wall at (1,1).',
      check: c => { const tw = c.kind('claude'); return c.without((s, a, ns) => a === 'd' && tw.some(i => s[i] === c.cell(1, 0) && ns[i] === c.cell(1, 0)) && tw.some(i => c.moved(s, ns, i))); } },
    { h: 'The other crate needs a Claude as a stopper too.', p: 'Slid east it would end in the bottom-right corner, where it could never be pushed again. A Claude already in that corner stops it at (5,5).',
      check: c => c.all([c.dead(s => c.kindAt(s, 'crate', 6, 5)), c.without((s, a, ns) => lands(c, 5, 5)(s, a, ns) && c.kindAt(ns, 'claude', 6, 5))]) },
    { h: '38 key presses is the least possible.', p: 'Park the bottom crate, line the crate and both Claudes up in the west column, fill the seat, then bring the bottom crate home.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 38, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 7, stages, key: K };
