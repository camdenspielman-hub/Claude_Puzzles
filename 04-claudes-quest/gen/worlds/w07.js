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

  { id: '7.5', name: 'Last one out', note: 'Every crate here is somebody’s brake.',
    rules: plus(CLASSIC, ICE), rooms: [{ map: [
      '       ',
      ' @$ #  ',
      '      #',
      ' $ $ . ',
      '   a$x.',
      '===.=.='] }] },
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
    ['r', 'Push the top crate east. The wall stops it at (3,1), straight above the crate that sits over the plate.'],
    ['urd', 'Round to its top and push it down. It stops against that crate, at (3,2). With nothing below it, it would have slid over the plate into the hole under the plate, the dot at (3,5).'],
    ['ldr', 'Round to its west side and push it east along row 2. The wall at (6,2) stops it at (5,2), in the gate\'s column.'],
    ['uurrdd', 'Up over the wall to its top, and push it down. Nothing holds the plate, so the gate is shut and stops it on the dot just above the gate. It is parked there for now.'],
    ['lllld', 'Back west to the crate at (1,3), and push it down until the bedrock stops it, at (1,4).'],
    ['ldr', 'From the west edge, push it east. It slides onto the plate and stops there, against the crate waiting at the gate. A crate now holds the plate, and the gate is open.'],
    ['urr', 'Up into row 3 and push the crate at (3,3) east. The parked crate stops it at (4,3), above the waiting crate.'],
    ['urrd', 'Round to the parked crate and push it down. The gate is open, so it slides on through to the dot under the gate.'],
    ['ulldd', 'Round to (3,3) and push the doorstop down off the plate, into the hole. You step onto the plate in the same move, so the gate stays open.'],
    ['r', 'Push the waiting crate east. You were on the plate when you pressed the key, so the gate is open for the whole move: the crate slides through it to the east dot. You have stepped off the plate, so the gate shuts behind it.'],
    ['u', 'Push the crate above you up. The wall at (4,1) stops it at (4,2).'],
    ['lur', 'Round to its west side and push it east. The wall at (6,2) stops it at (5,2), back in the gate\'s column.'],
    ['luurrdd', 'Up over the wall to its top, and push it down. The gate is shut now, so it stops on the dot above it.'],
  ],
  steps: [
    { h: 'The east dot is filled only by the launch: you, standing on the plate, shove the waiting crate east through the gate, and it can leave its cell in no other way.',
      p: 'With bedrock under it, it can go neither up nor down. To shove it west you would have to stand in the gate, and you can get in there only while a crate holds the plate, which is just where it would have to go. From the plate, though, you hold the gate open for the whole move, so it glides through to the east dot. No other crate can get there, so every solution makes this launch.',
      check: c => c.all([
        c.always((s, a, ns, ev) => !(c.kindAt(s, 'crate', 4, 4) && !c.kindAt(ns, 'crate', 4, 4)) || (a === 'r' && c.kindAt(s, 'claude', 3, 4) && ev.moves.some(m => m.pushed && m.from === c.cell(4, 4) && m.to === c.cell(5, 4)))),
        c.always((s, a, ns) => !lands(c, 6, 4)(s, a, ns) || c.kindAt(s, 'claude', 3, 4)),
        c.without((s, a, ns) => lands(c, 6, 4)(s, a, ns) && c.kindAt(s, 'claude', 3, 4))]) },
    { h: 'The dot under the gate needs a crate on the plate.',
      p: 'A crate gets there only by going down through the open gate, shoved from above, so you are not on the plate: a crate has to hold it down.',
      check: c => c.all([c.always((s, a, ns) => !lands(c, 5, 5)(s, a, ns) || c.kindAt(s, 'crate', 3, 4)), c.without((s, a, ns) => lands(c, 5, 5)(s, a, ns) && c.kindAt(s, 'crate', 3, 4))]) },
    { h: 'That crate is a doorstop, slid onto the plate against the waiting crate, and it can leave only into the hole under the plate; so the hole and the launch must both wait until the dot under the gate is filled.',
      p: 'A sliding crate does not stop on a plate, but one slid east along the bottom row stops on it against the waiting crate, and every solution makes this doorstop. It cannot then go sideways: the waiting crate is on its east side, in its way and on the spot you would shove it west from. Nobody can get under it, so it can only drop into the hole, the dot at (3,5), and every solution drops a crate from the plate into the hole. So the hole has to stay empty, and the waiting crate has to stay put, until the dot under the gate is filled: fill the hole or launch the waiting crate any earlier and the stage is lost.',
      check: c => c.all([
        c.without((s, a, ns) => a === 'r' && lands(c, 3, 4)(s, a, ns) && c.kindAt(ns, 'crate', 4, 4)),
        c.always((s, a, ns) => !(c.kindAt(s, 'crate', 3, 4) && c.kindAt(s, 'crate', 4, 4) && !c.kindAt(ns, 'crate', 3, 4)) || lands(c, 3, 5)(s, a, ns)),
        c.without((s, a, ns) => lands(c, 3, 5)(s, a, ns) && c.kindAt(s, 'crate', 3, 4)),
        c.dead(s => c.kindAt(s, 'crate', 3, 5) && !c.kindAt(s, 'crate', 5, 5)),
        c.dead(s => !c.kindAt(s, 'crate', 4, 4) && !c.kindAt(s, 'crate', 5, 5))]) },
    { h: 'Before that, a crate is parked on the dot above the gate while the gate is shut, and a crate slid east along row 3 stops against it at (4,3).',
      p: 'You have to stand at (3,3) to drop the doorstop, so the crate there has to move, and not down: it would slide over the plate into the hole too early. Slid east along row 3, a crate runs on to (6,3), where it is lost for good, unless a crate parked on (5,3) stops it at (4,3), over the waiting crate; every solution stops a crate there, before the dot under the gate is filled. The parking is done while the gate is shut, and once the doorstop holds the gate open the parked crate goes on down through it. Which crate does which job is up to you: any of the three loose crates can be the first one parked above the gate.',
      check: c => {
        // follow one crate by the cell it is on (the flag), so that crates merged by the search stay told apart
        const first = (x, y) => c.reachable((s, f) => c.E.won(c.L, s) && f === 64, { flags0: c.cell(x, y) + 1, flag: (f, s, a, ns) => {
          if (f === 64 || f === 0) return f; const i = c.kind('crate').find(k => s[k] === f - 1), n = c.cell(5, 3);
          if (!c.kind('crate').some(k => ns[k] === n && s[k] !== n)) return ns[i] + 1;
          return ns[i] === n ? 64 : 0; } });
        const f = [first(2, 1), first(1, 3), first(3, 3)];
        return c.all([
          c.before(lands(c, 5, 5), (s, a, ns) => a === 'r' && lands(c, 4, 3)(s, a, ns) && c.kindAt(ns, 'crate', 5, 3)),
          c.dead(s => c.kindAt(s, 'crate', 6, 3)),
          c.before(lands(c, 5, 5), (s, a, ns) => lands(c, 5, 3)(s, a, ns) && !c.open(s, 'x')),
          c.without((s, a, ns) => a === 'd' && c.kindAt(s, 'crate', 5, 3) && !c.kindAt(ns, 'crate', 5, 3) && lands(c, 5, 5)(s, a, ns)),
          c.all(f, 'following one crate by the cell it is on, there are solutions in which the first crate parked above the gate is the one from (2,1), from (1,3) or from (3,3) (' + f.map(r => (r.path || '').length).join(', ') + ' inputs)')]); } },
    { h: 'Dropping the doorstop puts you on the plate, and your very next shove is the launch; the gate shuts behind it, and the shut gate is the last crate\'s brake.',
      p: 'The drop hands the plate from the crate to you in one move, so the gate stays open. The crate at (4,3) can go up only from where the waiting crate stands, and shoved east or west it is lost, so the launch comes next and leaves you under that crate, with the gate shut. Up into the wall at (4,1), east into the wall at (6,2), then down: it stops on the dot above the gate, because the gate shut behind the crate you launched.',
      check: c => { const drop = (s, a, ns) => lands(c, 3, 5)(s, a, ns) && c.kindAt(s, 'crate', 3, 4), launch = (s, a, ns) => a === 'r' && c.kindAt(s, 'claude', 3, 4) && lands(c, 6, 4)(s, a, ns);
        return c.all([
          c.always((s, a, ns) => !drop(s, a, ns) || (c.kindAt(ns, 'claude', 3, 4) && c.open(ns, 'x'))),
          // flag 1: the doorstop has just dropped and nothing has been shoved since; 2: something else was shoved first
          c.without((s, a, ns, ev, f) => f === 1 && launch(s, a, ns), { flags0: 0, flag: (f, s, a, ns, ev) => drop(s, a, ns) ? 1 : (f === 1 && c.pushed(s, a, ns, ev).length && !launch(s, a, ns)) ? 2 : f }),
          c.without((s, a, ns) => launch(s, a, ns) && c.kindAt(s, 'crate', 4, 3)),
          c.always((s, a, ns) => !launch(s, a, ns) || !c.open(ns, 'x')),
          c.without((s, a, ns) => lands(c, 5, 3)(s, a, ns) && c.kindAt(s, 'crate', 6, 4) && !c.open(s, 'x'))]); } },
    { h: '45 key presses is the least possible, and no solution has fewer than its 13 shoves.',
      p: 'In the shortest solution four shoves park a crate above the gate, two make the doorstop, one moves the crate off (3,3), one sends the parked crate through the gate, then come the drop, the launch, and three shoves for the last crate. The other 32 keys are walking.',
      check: c => { const r = c.shortest();
        return c.all([{ ok: r.solved && r.path.length === 45, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }, c.fewest((s, a, ns, ev) => ev.moves.some(m => m.pushed), 13)]); } },
  ],
};

module.exports = { version: 7, stages, key: K };
