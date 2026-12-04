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

  { id: '7.2', name: 'Open, then shut', note: 'A sliding crate does not stop on a plate.',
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

  { id: '7.5', name: 'Second sitting', note: 'Two of you, one keyboard. Take turns sitting down.',
    rules: plus(CLASSIC, ICE, [['CLAUDE', 'SLIP']]), rooms: [{ map: [
      '       ',
      '. @$   ',
      '     $ ',
      '       ',
      '   $@#.',
      '.      '] }] },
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
    { h: 'The top crate straight down is a trap.', p: 'It slides to the bottom of the column and lands on the lower dot. The other crate can never leave the bottom row, so nothing can ever reach the upper dot.',
      check: c => { const top = c.thing(1, 1); return c.dead(s => s[top] === c.cell(1, 4)); } },
    { h: 'Build the stopper first.', p: 'Every solution slides the bottom crate west into the wall, onto the lower dot, before the top crate comes down. Then it is the thing the top crate stops against.',
      check: c => { const top = c.thing(1, 1), bot = c.thing(4, 4), on = (i, x, y) => (s, a, ns) => ns[i] === c.cell(x, y) && s[i] !== ns[i];
        return c.all([c.neverEnds(s => !(s[bot] === c.cell(1, 4) && s[top] === c.cell(1, 3))), c.before(on(top, 1, 3), on(bot, 1, 4))]); } },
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
    { h: 'The upper crate is the one for the dot: west along its own row, then up the west edge.', p: 'The lower crate is in the bottom row and can never leave it. The upper crate slid west stops at the west edge, below the dot, and one shove up puts it in the corner. To shove it west Claude has to stop east of it in its row, and nothing there can stop him — so far.',
      check: c => { const up = c.thing(2, 2), lo = c.thing(2, 3), mv = (dir, row, col) => (s, a, ns) => a === dir && s[up] !== ns[up] && (row < 0 || c.pos(s, up)[1] === row) && (col < 0 || c.pos(s, up)[0] === col);
        return c.all([c.unreachable(s => c.pos(s, lo)[1] !== 3), c.neverEnds(s => s[up] !== c.cell(0, 0)), c.without(mv('l', 2, -1)), c.without(mv('u', -1, 0))]); } },
    { h: 'The lower crate is a stopper for Claude.', p: 'Shoved east, it parks in the bottom-right corner. Coming down the east column, Claude stops on top of it, at (5,2), in the upper crate\'s row.',
      check: c => { const cl = c.kind('claude')[0]; return c.all([c.without(lands(c, 5, 3)), c.without((s, a, ns) => ns[cl] === c.cell(5, 2) && s[cl] !== ns[cl] && c.kindAt(ns, 'crate', 5, 3))]); } },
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
    ['r', 'Push it off the plate. Gates are judged as a move begins, so the gate is still open: the crate slides through it to the east dot. Claude steps onto the plate behind it, so the gate stays open until he walks off.'],
    ['dddddru', 'Off the plate, which shuts the gate, down to the bottom row and round under the last crate. Push it north: it slides up the column and stops against the shut gate — on the middle dot.'],
  ],
  steps: [
    { h: 'A crate slid onto the plate does not stay there — unless the shut gate stops it.', p: 'Every solution parks a crate on the plate by sliding it east into the gate while the gate is still shut.',
      check: c => c.without((s, a, ns) => a === 'r' && !c.open(s, 'x') && lands(c, 2, 1)(s, a, ns)) },
    { h: 'An open gate stops nothing.', p: 'The top dot and the east dot are both beyond the gate. Two crates have to slide through it while it is open.',
      check: c => c.fewest((s, a, ns, ev) => ev.moves.some(m => c.L.ents[m.i].kind === 'crate' && c.L.gate[m.to]), 2) },
    { h: 'The middle dot needs the gate shut.', p: 'Below the gate the column is open: a crate slid up it stops on the middle dot only against the shut gate. So the plate crate, which holds the gate open, leaves before the last crate goes up.',
      check: c => c.without((s, a, ns) => a === 'u' && !c.open(s, 'x') && lands(c, 3, 2)(s, a, ns)) },
    { h: '26 key presses is the least possible.', p: 'Open the gate with the first crate, send the second through, send the first through after it, walk off the plate to shut the gate, then send the third up against it.',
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
    { h: 'The bottom crate can only fill the lower dot, and only against something standing on (2,3).', p: 'It is in the bottom row and can only slide along it. Slid west it runs past the dot to (2,3), where the bedrock stops it, unless something is already there.',
      check: c => { const b = c.thing(4, 3), d = c.cell(3, 3); return c.all([c.neverEnds(s => s[b] !== d), c.without((s, a, ns) => ns[b] === d && s[b] !== d && c.at(ns, 2, 3).length > 0)]); } },
    { h: 'A crate on (2,3) is a trap.', p: 'The crate beside Claude at the start slides there if pushed. A crate on (2,3) can never move again (bedrock to its west, the edge below), and there are only two crates for two dots.',
      check: c => c.dead(s => c.kindAt(s, 'crate', 2, 3)) },
    { h: 'The stopper is the word SLIP.', p: 'CLAUDE and IS are boxed in by bedrock, but SLIP sits at the top of the third column: Claude, sliding, shoves it down to (2,3) in one move.',
      check: c => { const z = c.word('SLIP')[0]; return c.neverEnds(s => s[z] !== c.cell(2, 3)); } },
    { h: 'Breaking CLAUDE IS SLIP is part of the plan.', p: 'Moving the word breaks the sentence, and from then on Claude walks. A Claude who still slid could not stop where he has to stand to push the crates home.',
      check: c => { const r = c.variant(t => { t.rules = t.rules.concat([['CLAUDE', 'SLIP']]); }).shortest(); return { ok: !r.solved && !r.capped, n: r.n, say: 'with CLAUDE IS SLIP made a fixed rule, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution' }; } },
    { h: '14 key presses is the least possible.', p: 'Three slides put the word in place; then three pushes, two of them against the word.',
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
    { h: 'Through first, then move the pipe.', p: 'Once the pipe is against the east edge it can never come back west, and no crate can pass through it any more: its far door opens onto the edge. Every such position with the outer dot still empty is lost.',
      check: c => { const rm = c.kind('room')[0]; return c.dead(s => c.pos(s, rm)[0] === 5 && !c.kindAt(s, 'crate', 0, 2)); } },
    { h: '25 key presses is the least possible.', p: 'One crate through the pipe, the other parked in the bottom row, the pipe slid to the corner, the parked crate slid in.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 25, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 7.5 */
K['7.5'] = {
  walk: [
    ['l', 'Call them North (row 1) and South (row 4). Left: South shoves the bottom crate along row 4 to the west edge, (0,4). North slides to the west edge as well.'],
    ['r', 'Right: North slides back and shoves the top crate along row 1 to the east edge, (6,1); South slides back to the wall at (5,4). The crates have changed sides: each now stands in line with the dot on the far side.'],
    ['d', 'Down: North shoves the middle crate one cell, onto (5,3), where the wall stops it: parked for later. South drops to the bottom row. North is now in row 2 and South in row 5, one on each side of the west crate\'s row.'],
    ['l', 'Left: both slide to the west edge, North to (0,2) above the crate and South to (0,5) below it.'],
    ['u', 'Up: North slides into the corner. South shoves the crate up the edge; it stops against North, on the top-left dot, and South stops just below it at (0,2).'],
    ['r', 'Right: North along the top row, South along row 2. They stop at (6,0) and (6,2), on either side of the crate at (6,1).'],
    ['d', 'Down: South reaches the corner first and the crate stops against him, on the right-hand dot. North, who sat for the first crate, has pushed the second; he stops at (6,3), in the row of the parked crate.'],
    ['l', 'Left: North shoves the parked crate along row 3 to the west edge, (0,3), two cells under the seated one. South slides along the bottom row to (0,5).'],
    ['ru', 'Right, then up: both slide back to the east edge, North to (6,3) and South into the corner; then North slides to the top and South shoves the seated crate back up, off its dot. It stops under North at (6,1), and they are at (6,0) and (6,2) again.'],
    ['l', 'Left: North into the top-left corner, South to (0,2). The west column now reads North, crate, South, crate.'],
    ['d', 'Down: the whole column moves. South shoves the lower crate into the bottom-left corner, onto the third dot; North shoves the seated crate down behind him, off its dot.'],
    ['urd', 'Up, right, down: seat both crates again, the same way as the first time.'],
  ],
  steps: [
    { h: 'The crates cross over: the top one ends on the right-hand dot, the bottom one on the top-left dot, the middle one in the bottom-left corner.',
      p: 'Each outer crate starts with its Claude on the side towards its own row\'s dot (and the wall at (5,4) would stop the bottom one short of it anyway), in the spot it has to be shoved from: South between the bottom crate and the wall, North west of the top crate in its row. Step off that spot with the crate unshoved and the stage is lost, so the game opens with those two shoves: the top crate to the east edge, the bottom one to the west edge. There each one is in line with the dot on the other side, and the corner below the bottom one is the middle crate\'s.',
      check: c => { const top = c.thing(3, 1), bot = c.thing(3, 4), mid = c.thing(5, 2);
        return c.all([c.neverEnds(s => !c.is(s, top, 6, 4)), c.neverEnds(s => !c.is(s, bot, 0, 1)), c.neverEnds(s => !c.is(s, mid, 0, 5)),
          c.dead(s => c.kindAt(s, 'crate', 3, 4) && !c.kindAt(s, 'claude', 4, 4)), c.dead(s => c.kindAt(s, 'crate', 3, 1) && ![0, 1, 2].some(x => c.kindAt(s, 'claude', x, 1)))]); } },
    { h: 'Both of those dots need a Claude as the stopper.',
      p: 'A crate slid up the west edge stops on the top-left dot only against something in the corner above it; one slid down the east edge stops on the right-hand dot only against something in the corner below it. A crate in either corner is stuck there for good, so it has to be one of you, and since you both move on every key, the other one is the pusher.',
      check: c => c.all([c.without((s, a, ns) => lands(c, 0, 1)(s, a, ns) && c.kindAt(ns, 'claude', 0, 0)), c.without((s, a, ns) => lands(c, 6, 4)(s, a, ns) && c.kindAt(ns, 'claude', 6, 5)),
        c.dead(s => c.kindAt(s, 'crate', 0, 0)), c.dead(s => c.kindAt(s, 'crate', 6, 5))]) },
    { h: 'The top-left dot is filled first, with North in the corner, and the right-hand one after it, with South in the corner: whoever sits first pushes second.',
      p: 'After the first seat the sitter is in the top-left corner and the pusher just below the crate, two rows down. Slid east together, they end on either side of the crate at (6,1), and on the next key down the lower one, South, reaches the corner first.',
      check: c => { const n = c.thing(2, 1), so = c.thing(4, 4);
        return c.all([c.before(lands(c, 6, 4), lands(c, 0, 1)), c.without((s, a, ns) => lands(c, 0, 1)(s, a, ns) && c.is(ns, n, 0, 0)), c.without((s, a, ns) => lands(c, 6, 4)(s, a, ns) && c.is(ns, so, 6, 5))]); } },
    { h: 'The middle crate is parked against the wall on the way, and reaches the bottom-left dot only in a shove down the whole west column, which takes the seated crate off its dot.',
      p: 'Shoved down its column it stops on (5,3), against the wall; from there it slides along row 3 to the west edge, under the seated crate. It can only go on down the edge, shoved from above: the Claude who does that stands between the two crates, the other one is above the seated crate, and the whole column moves.',
      check: c => { const mid = c.thing(5, 2), bot = c.thing(3, 4), to = (x, y) => (s, a, ns) => c.is(ns, mid, x, y) && !c.is(s, mid, x, y);
        return c.all([c.without(to(5, 3)), c.without(to(0, 3)), c.without((s, a, ns) => a === 'd' && to(0, 5)(s, a, ns) && c.is(s, bot, 0, 1) && !c.is(ns, bot, 0, 1))]); } },
    { h: 'So both crates are seated twice.',
      p: 'The column shove undoes the first seat. To get back to the top of the west column, two rows apart, the Claudes went up the east edge, and that shoved the second crate off its dot as well. Seat them again, exactly as before.',
      check: c => c.all([c.fewest(lands(c, 0, 1), 2), c.fewest(lands(c, 6, 4), 2)]) },
    { h: '15 key presses is the least possible.', p: 'Two shoves to cross the crates over, a shove and a slide to line up, three keys to seat both, four to bring the middle crate across and line up again, one shove down the column, three to seat both again.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 15, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 7, stages, key: K };
