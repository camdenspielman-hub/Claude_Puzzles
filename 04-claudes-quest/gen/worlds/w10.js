// Version 10 — ERASE.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '10.0', name: '/dev/null', note: 'Two crates, one dot, and a hole that takes anything once.',
    rules: plus(CLASSIC, VOIDS), rooms: [{ map: [
      '.    ',
      '     ',
      '##~##',
      ' $ $ ',
      '  @  '] }] },

  { id: '10.1', name: 'Spare instance', note: 'Three instances, two jobs, one hole.',
    rules: plus(CLASSIC, VOIDS), rooms: [{ map: [
      '@@  =  .',
      ' $  = $ ',
      ' ~. =@  '] }] },

  { id: '10.2', name: 'Respawn', note: 'Restart puts you back. It does not put the hole back.',
    rules: plus(LEARN, VOIDS, [['VOID', 'KEEP']]), reset: true, rooms: [{ map: [
      '#     ',
      '@ & & ',
      '##~#~#',
      '##o#o#'] }] },

  { id: '10.3', name: 'Moving the hole', note: 'The crate will never reach the hole.',
    rules: plus([YOU, STOP], VOIDS), rooms: [{ map: [
      ' @  .',
      'BIP  ',
      'VI #~',
      ' $   ',
      '    $'] }] },

  { id: '10.4', name: 'Hand-off', note: 'Erasing happens last, after everything has moved.',
    rules: plus(CLASSIC, BOTS, VOIDS), rooms: [{ map: [
      '########  ',
      '      <~  ',
      '####### # ',
      '### $  @# ',
      '###     #.'] }] },

  { id: '10.5', name: 'Recycle bin', note: 'Restart brings the crate back. Not the holes. Not you.',
    rules: plus(CLASSIC, VOIDS, [['VOID', 'KEEP'], ['CLAUDE', 'KEEP']]), reset: true, rooms: [{ map: [
      '  #   ',
      ' ~$ @ ',
      ' ## # ',
      ' ~~ . '] }] },
];

const K = {};

/* ------------------------------------------------------------------ 10.0 */
K['10.0'] = {
  walk: [
    ['llur', 'West round the crates and up; push the west crate one cell east, into the middle column under the hole.'],
    ['dru', 'Round below it and push it north into the hole. The crate and the hole are erased together, and the gap in the wall is now plain floor.'],
    ['drrul', 'Round the east end and push the other crate west into the middle column.'],
    ['dluuu', 'From below, push it north through the gap, all the way to the top row.'],
    ['rull', 'Step round to its east side and push it west twice, onto the dot.'],
  ],
  steps: [
    { h: 'Stepping into the hole ends the stage.', p: 'The hole erases whatever ends a turn on it, Claude included, and once he is gone nothing can move again.',
      check: c => c.dead(s => !c.alive(s, c.kind('claude')[0])) },
    { h: 'So one crate has to go into the hole.', p: 'The wall has a single gap and the hole sits in it. A crate pushed in is erased with the hole, and only then is the gap floor that a crate can be pushed across.',
      check: c => c.without((s, a, ns, ev) => c.events(s, a, ns, ev).has('erase')) },
    { h: 'The other crate goes up the middle column all the way to the top row.', p: 'The dot is in the top-west corner and the cell two below it is wall, so no crate can be pushed up into it: it has to arrive pushed west along the top row. A crate crosses the wall row only pushed north through the gap, and in the second row it can be pushed north again only from the gap, so it goes straight up the middle column to the top row before it turns west.',
      check: c => c.without((s, a, ns) => c.kind('crate').some(i => ns[i] === c.cell(2, 0))) },
    { h: '21 inputs is the least possible.', p: 'Either crate can be the one sacrificed: the two ways are mirror images, and both take 21.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 21, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: the shortest solution is 21 inputs' }; } },
  ],
};

/* ------------------------------------------------------------------ 10.1 */
K['10.1'] = {
  walk: [
    ['r', 'East: all three Claudes step.'],
    ['u', 'Up: the two in the west room are on the top row and cannot move. The east Claude pushes his crate up onto the top row.'],
    ['rdd', 'East, then down twice. The two west Claudes walk down side by side; the leading one ends on the dot, the other just east of him. The east Claude walks down the east edge.'],
    ['l', 'West: the westmost Claude steps into the hole. He and the hole are erased together. The second Claude takes his place on the dot.'],
    ['lluu', 'The survivor walks west over the filled hole and up the west edge to the top-west corner. The east Claude walks round under his crate\'s row and up to the top row, west of his crate.'],
    ['r', 'East: the east Claude pushes his crate onto its dot. The west Claude steps east, above his crate.'],
    ['dldr', 'Down: the west Claude pushes his crate down onto the bottom row, where the hole was. Then round to its west side and push it east, onto the dot. The east Claude only wanders.'],
  ],
  steps: [
    { h: 'The west crate must not go in the hole.', p: 'It is the only crate in the west room, and the west dot needs it.',
      check: c => c.dead(s => !c.alive(s, c.thing(1, 1))) },
    { h: 'The two west Claudes cannot both survive.', p: 'They move in lockstep, one beside the other, and in a room this small the second one is always in the way: he blocks the first, or shoves the crate somewhere it cannot come back from. A Claude has to go, and the hole is the only thing that can take him.',
      check: c => c.neverEnds(s => c.alive(s, c.thing(0, 0)) && c.alive(s, c.thing(1, 0))) },
    { h: 'It is the one that starts in the corner.', p: 'Walking west along the bottom row, the westmost of the pair reaches the hole first; once he is gone, the survivor has the whole room to himself and the hole is floor.',
      check: c => c.neverEnds(s => c.alive(s, c.thing(0, 0))) },
    { h: 'Then the crate goes down into the hole\'s row and east onto the dot: 15 inputs.', p: 'The east Claude\'s crate goes up one and then east, and his moves fit around the west room\'s without costing anything extra.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 15, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: the shortest solution is 15 inputs' }; } },
  ],
};

/* ------------------------------------------------------------------ 10.2 */
K['10.2'] = {
  walk: [
    ['rurrd', 'Round the top of the west disk to the cell between the disks.'],
    ['l', 'Push the west disk one cell west, off the lip of the west hole.'],
    ['d', 'Step into the hole. Claude and the hole are erased.'],
    ['x', 'Restart. Claude is back at the start. The hole is KEEP, so it stays filled; the disk is KEEP, so it stays where you pushed it.'],
    ['rurd', 'Push the disk back east, then from above push it down onto the filled hole.'],
    ['urrrdl', 'Along the top to the east side of the east disk, and push it one cell west.'],
    ['d', 'Into the east hole.'],
    ['x', 'Restart. Both holes are filled for good.'],
    ['rrd', 'Push the west disk down onto its dot.'],
    ['ur', 'Push the east disk back east over its hole.'],
    ['urdd', 'From above, push it down twice onto its dot.'],
  ],
  steps: [
    { h: 'A disk that falls in a hole is gone for good.', p: 'Disks are KEEP: a restart does not bring back an erased disk. Both dots need one.',
      check: c => c.dead(s => c.kind('disk').some(i => !c.alive(s, i))) },
    { h: 'So Claude fills the holes himself, and restarts.', p: 'Claude is not KEEP: the restart brings him back. The holes are KEEP: they stay filled.',
      check: c => c.all([c.without((s, a) => a === 'x'), c.without((s, a, ns) => !c.alive(ns, c.kind('claude')[0]))], 'forbidding the restart leaves no solution; so does forbidding Claude to be erased') },
    { h: 'To reach a hole he has to stand on its lip, where its disk is: each disk goes one cell west first.', p: 'Pushed east, the east disk is pinned against the east edge for good. Pushed east, the west disk lands beside the east disk and the two jam: neither can be shoved sideways past the other, and the only shove left sends the east disk into its hole. Pushed two cells west, the west disk sits on Claude\'s start, where it can never move again.',
      check: c => { const w = c.thing(2, 1), e = c.thing(4, 1), west = i => c.without((s, a, ns) => a === 'l' && s[i] === c.L.init[i] && ns[i] !== s[i]);
        return c.all([west(w), west(e), c.dead(s => s[e] === c.cell(5, 1)), c.dead(s => s[w] === c.cell(3, 1) && s[e] === c.cell(4, 1)), c.dead(s => s[w] === c.cell(0, 1))], 'forbidding the west disk to be pushed west from where it starts leaves no solution; the same for the east disk; and every position is lost with the east disk at the east edge, with the two disks side by side between the holes, or with the west disk on Claude\'s start'); } },
    { h: 'Two deaths, two restarts, 29 inputs.',
      check: c => { const r = c.shortest(), f = c.fewest((s, a) => a === 'x', 2); return { ok: r.solved && r.path.length === 29 && f.ok, n: r.n + f.n, say: 'the shortest solution is 29 inputs (' + c.fmt(r.n) + ' positions); ' + f.say + ' restarts' }; } },
  ],
};

/* ------------------------------------------------------------------ 10.3 */
K['10.3'] = {
  walk: [
    ['r', 'East one, above the loose word PUSH.'],
    ['d', 'Push PUSH down a row. The bottom sentence now reads VOID IS PUSH, and the top one has lost its ending: crates are neither pushable nor solid. They are ghosts.'],
    ['rrd', 'Over to the hole and push it down one.'],
    ['d', 'Push it again, onto the spare crate. A ghost does not stop it. At the end of the turn the hole erases the crate, and itself.'],
    ['llu', 'Back to the word: push PUSH up into the top sentence. CRATE IS PUSH again.'],
    ['ddllu', 'Round to the west side of the remaining crate.'],
    ['rrr', 'Push it east to the foot of the east column.'],
    ['dr', 'Step round below it.'],
    ['uuu', 'Push it up the column, across where the hole was, onto the dot.'],
  ],
  steps: [
    { h: 'The spare crate can never move, so it will never reach the hole.', p: 'It sits in the bottom-east corner: nothing can get below it or east of it. The hole is two rows up.',
      check: c => c.unreachable(s => c.alive(s, c.thing(4, 4)) && s[c.thing(4, 4)] !== c.L.init[c.thing(4, 4)]) },
    { h: 'Going down to the crates while the hole is where it starts loses the stage.', p: 'The hole fills one column and the word PUSH the other. Getting past PUSH takes three shoves and leaves the word on the bottom row, where nothing can push it back up, so CRATE IS PUSH is gone for good. The way down is the hole\'s own column.',
      check: c => c.all([c.dead(s => c.pos(s, c.kind('claude')[0])[1] >= 3 && c.alive(s, c.kind('void')[0]) && s[c.kind('void')[0]] === c.cell(4, 2)), c.dead(s => c.pos(s, c.word('PUSH')[0])[1] === 4)], 'every position with Claude in the bottom rows and the hole where it starts is lost; so is every position with PUSH on the bottom row') },
    { h: 'So bring the hole to the crate: VOID IS PUSH.', p: 'There is one loose word. Pushed down a row it makes the hole pushable, and the same move breaks CRATE IS PUSH, which turns the crates into ghosts: things that share a cell. Pushed down the column, the hole walks into the spare crate, and the two are erased.',
      check: c => c.all([c.without((s, a, ns) => c.has(ns, 'VOID', 'PUSH')), c.without((s, a, ns) => !c.alive(ns, c.thing(4, 4)))], 'forbidding VOID IS PUSH leaves no solution; so does forbidding the spare crate to be erased') },
    { h: 'PUSH can go back only once the hole has gone, and it has to: 22 inputs is the least.', p: 'Claude gets below the word to shove it back up only after the hole has eaten the spare crate. While crates are ghosts, nothing can push the last one home.',
      check: c => { const h = c.kind('void')[0], r = c.shortest(), a = c.unreachable(s => c.alive(s, h) && s[h] !== c.L.init[h] && c.rule(s, 'CRATE', 'PUSH')), b = c.neverEnds(s => !c.has(s, 'CRATE', 'PUSH'));
        return { ok: r.solved && r.path.length === 22 && a.ok && b.ok, n: r.n + a.n + b.n, say: 'once the hole has moved, CRATE IS PUSH is never spelled while it is still there (' + c.fmt(a.n) + ' positions); no win is reachable without CRATE IS PUSH; the shortest solution is 22 inputs' }; } },
  ],
};

/* ------------------------------------------------------------------ 10.4 */
K['10.4'] = {
  walk: [
    ['dllllu', 'Down, west along the bottom row and up: Claude is west of the crate.'],
    ['rrr', 'Push the crate east three times, into the column below the hole.'],
    ['dr', 'Round below it.'],
    ['u', 'Push it up one. It waits just south of the hole. The bot is one step from the hole, walking east.'],
    ['u', 'Turn 13. Push the crate onto the hole; then the bot walks into the hole and shoves the crate east, off it. Erasing comes last: the bot and the hole go, the crate survives on the far side.'],
    ['ur', 'Up through where the hole was, and push the crate east to the end of the row.'],
    ['urddd', 'Round above it and push it down the east edge onto the dot.'],
  ],
  steps: [
    { h: 'The bot falls into the hole on turn 13, and if the crate is not there by then, the stage is lost.', p: 'It walks west to the end of its lane, turns, and walks back east into the hole: thirteen steps, and nothing you do can change them, because you cannot get into its lane. When it falls in alone, the hole and the bot are both erased and there is nothing left to carry the crate across.',
      check: c => c.dead(s => !c.alive(s, c.kind('bot')[0]) && c.alive(s, c.kind('crate')[0]) && c.pos(s, c.kind('crate')[0])[0] <= 7) },
    { h: 'So the bot has to carry the crate across: push it onto the hole in the very turn the bot walks in.', p: 'You move, then the bot moves, and erasing comes last: a crate that lands on the hole as the bot steps in is shoved east by the bot, which is erased in its place. Nothing else gets it across: the cell east of the hole can only be reached through it, and a crate can only be pushed there from inside the bot\'s lane.',
      check: c => c.without((s, a, ns, ev) => c.events(s, a, ns, ev).has('botpush')) },
    { h: 'There is not one move to spare.', p: 'Getting the crate onto the hole takes thirteen moves at best, and the bot gives you exactly thirteen. With the bot one cell further west it would arrive a turn earlier, and the stage would have no solution.',
      check: c => { const v = c.variant(t => { t.rooms[0].map[1] = '     < ~  '; }); const r = v.shortest(); return { ok: !r.solved && !r.capped, n: r.n, say: 'with the bot starting one cell west (arriving on turn 12), exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution' }; } },
    { h: 'After the hand-off the crate goes east and down: 20 inputs.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 20, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: the shortest solution is 20 inputs' }; } },
  ],
};

/* ------------------------------------------------------------------ 10.5 */
K['10.5'] = {
  walk: [
    ['ll', 'West: push the crate into the hole behind it. Both are erased.'],
    ['l', 'Step onto the filled hole, behind where the crate began.'],
    ['x', 'Restart. The crate is back. The hole is KEEP and stays filled; Claude is KEEP and stays where he is: behind the crate.'],
    ['rrurrdlulddu', 'Push the crate east two, then round it and back one, and down two: it is at the bottom of the middle column, beside the holes on the bottom row.'],
    ['rrddll', 'Round the east side to the bottom row and push it west into the nearer bottom hole.'],
    ['uull', 'Back up the middle and west to the cell behind the crate\'s home.'],
    ['x', 'Restart: the crate is back again.'],
    ['rrurrdlulddurrdd', 'The same trip to the bottom of the middle column and round to its east side.'],
    ['lll', 'Push it west over the filled hole into the far one.'],
    ['lluur', 'West, up the west edge and back behind the crate\'s home.'],
    ['x', 'Restart, for the last time.'],
    ['rrurrdluldd', 'The same trip again, as far as the bottom of the middle column.'],
    ['ulllddrr', 'This time go round the west side and along the bottom row, over both filled holes, to its west side...'],
    ['r', '...and push it east onto the dot.'],
  ],
  steps: [
    { h: 'Claude is KEEP: if he falls in a hole, he is gone for good.', p: 'Restart does not bring back what is KEEP, and that now includes him. The holes are walls to him until a crate fills them.',
      check: c => c.dead(s => !c.alive(s, c.kind('claude')[0])) },
    { h: 'The crate\'s first trip is backwards, into the hole behind it.', p: 'Walls above and below it, the hole to its west: the only push it can take is west, into the hole. That looks like the end of the crate; but the crate is not KEEP, so a restart brings it back, while the hole stays filled — and now there is floor to stand on behind it.',
      check: c => c.unreachable(s => c.alive(s, c.thing(1, 1)) && c.alive(s, c.thing(2, 1)) && s[c.thing(2, 1)] !== c.L.init[c.thing(2, 1)]) },
    { h: 'The dot can only be reached from the west, across both bottom holes.', p: 'The dot has a wall above it and the edge two cells east, so the crate arrives pushed east along the bottom row, with Claude behind it on the cell where the near bottom hole is. He can only get there across the far one. Both must be filled, and only the crate can fill them, pushed west from the east side.',
      check: c => c.neverEnds(s => c.alive(s, c.thing(1, 3)) || c.alive(s, c.thing(2, 3))) },
    { h: 'One crate, three holes, three restarts: 72 inputs.', p: 'Each hole costs the crate once; each restart gives it back. Before each restart, step off the crate\'s home, west onto the filled hole: while you stand on the home the restart is refused, and the crate can only be started east from there.',
      check: c => { const r = c.shortest(), f = c.fewest((s, a) => a === 'x', 3); return { ok: r.solved && r.path.length === 72 && f.ok, n: r.n + f.n, say: 'the shortest solution is 72 inputs (' + c.fmt(r.n) + ' positions); ' + f.say + ' restarts' }; } },
  ],
};

module.exports = { version: 10, stages, key: K };
