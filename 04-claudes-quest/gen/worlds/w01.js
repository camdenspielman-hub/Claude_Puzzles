// Version 1 — CLASSIC.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '1.0', name: 'Hello, warehouse', note: 'Push the box onto the dot.',
    rules: CLASSIC, rooms: [{ map: ['@ $ .'] }] },

  { id: '1.1', name: 'Back to front', note: 'Two boxes, two dots, one doorway.',
    rules: CLASSIC, rooms: [{ map: [
      '   #  ',
      '@$ .$.',
      '   #  '] }] },

  { id: '1.2', name: 'Bottleneck', note: 'Three boxes, one storage column.',
    rules: CLASSIC, rooms: [{ map: [
      '   #@  ',
      '    $$ ',
      ' *# #  ',
      ' .# #  ',
      ' .# #  '] }] },

  { id: '1.3', name: 'Standing room', note: 'Three boxes, three dots, one place to stand.',
    rules: CLASSIC, rooms: [{ map: [
      '## @ ##',
      '#  $  #',
      '  #.#  ',
      ' $   $ ',
      '###.###',
      '###.###'] }] },
];

const K = {};

/* ------------------------------------------------------------------ 1.0 */
K['1.0'] = {
  walk: [['rrr', 'Walk into the crate. It slides. Do it again.']],
  steps: [
    { h: 'Walking into the crate moves it one cell.', p: 'There is one crate, one dot, and one row. The only thing a key can change is where Claude and the crate are.',
      check: c => { const cr = c.kind('crate')[0], cl = c.kind('claude')[0]; return c.always((s, a, ns) => !c.moved(s, ns, cr) || (ns[cl] === s[cr] && Math.abs(c.pos(ns, cr)[0] - c.pos(s, cr)[0]) === 1)); } },
    { h: 'Two pushes to the right finish it; three key presses in all.', p: 'The crate is two cells short of the dot and Claude is one step short of the crate.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path === 'rrr', n: r.n, say: 'breadth-first search: the shortest solution is RRR and nothing shorter exists' }; } },
  ],
};

/* ------------------------------------------------------------------ 1.1 */
K['1.1'] = {
  walk: [
    ['urrdr', 'Leave the near crate where it is. Go over the top of it and down into the doorway.'],
    ['r', 'Push the far crate onto the far dot.'],
    ['llulld', 'Back out through the doorway and round behind the near crate.'],
    ['rr', 'Two pushes: into the doorway, onto the last dot.'],
  ],
  steps: [
    { h: 'A crate pushed against the top or bottom wall is lost.', p: 'To push it back into the middle row you would have to stand outside the room, and both dots are in the middle row.',
      check: c => { const d = c.dead(s => c.kind('crate').some(i => c.pos(s, i)[1] !== 1)); d.say += ' (the property being: some crate is in the top or bottom row)'; return d; } },
    { h: 'The near dot is the doorway: fill it while the far dot is still empty and the stage is lost.', p: 'The far crate can only be pushed onto its dot from the doorway. A crate in the doorway can only be pushed on east, into the far crate, which does not move.',
      check: c => { const d = c.dead(s => c.kindAt(s, 'crate', 3, 1) && !c.kindAt(s, 'crate', 5, 1)); d.say += ' (the property being: a crate in the doorway, none on the far dot)'; return d; } },
    { h: 'So the far crate goes first, and to reach it you walk round the near one.', p: 'Every solution fills the far dot before any crate enters the doorway.',
      check: c => c.before((s, a, ns) => c.pushed(s, a, ns).some(i => c.is(ns, i, 3, 1)), (s, a, ns) => c.pushed(s, a, ns).some(i => c.is(ns, i, 5, 1))) },
    { h: '14 key presses is the least possible.', p: 'Five steps round to the doorway, one push, six steps back, two pushes.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 14, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 1.2 */
K['1.2'] = {
  walk: [
    ['rd', 'Step right and shove the right-hand crate down out of the row. It is the only push the start allows.'],
    ['lll', 'Now the other crate can be pushed west. Once it is in the gap you are behind it in a dead end, so push it all the way through to the top of the shaft (1,1).'],
    ['ulldr', 'It is sitting on the shaft with the old crate still under it. Walk round and push it back east, out of the way, into the gap.'],
    ['dd', 'Standing on (1,1), push the old crate down to the bottom dot.'],
    ['uurrr', 'Come back up and push the crate in the gap east again, all the way out the other side: you can only get behind it from the east.'],
    ['urrdllll', 'Loop round it through the top-right corner and bring it west through the gap a second time.'],
    ['uldd', 'Round to the top and push it down two cells onto the middle dot.'],
    ['urrrrrddlu', 'Walk back east. The crate you parked at the very start is still below the row: get under it and push it back up.'],
    ['rullll', 'Round behind it, and west through the gap.'],
    ['uld', 'One push down. Three crates, one column.'],
  ],
  steps: [
    { h: 'The dots form a shaft that can only be fed from the top.', p: 'The three dots are (1,2), (1,3), (1,4). The wall column at x=2 closes the shaft on the right, and a crate in column 0 can never be pushed right (you would have to stand outside the room). So a crate enters the shaft only at (1,2), pushed down from (1,1).',
      check: c => c.always((s, a, ns) => c.pushed(s, a, ns).every(i => { const [x, y] = c.pos(ns, i), [px, py] = c.pos(s, i); return !(x === 1 && y >= 2) || (px === 1 && py >= 1); })) },
    { h: 'A crate that leaves row 1 anywhere else is lost.', p: 'Row 0, column 0 and column 6 are edges: a crate against one can never be pushed away from it again. The corridor under the gap, (3,2)–(3,4), is a dead end one cell wide, and a crate on the bottom row can never be pushed up again. Off row 1 only two cells are safe to park a crate on, besides the shaft itself: (5,2) and (5,3), where you can still get underneath and push it back up.',
      check: c => { const safe = (x, y) => (y === 1 && x >= 1 && x <= 5) || (x === 1 && y >= 2) || (x === 5 && (y === 2 || y === 3));
        const d = c.dead(s => c.kind('crate').some(i => { const [x, y] = c.pos(s, i); return !safe(x, y); }));
        const park = c.aliveWhere(s => c.kind('crate').some(i => { const [x, y] = c.pos(s, i); return x === 5 && (y === 2 || y === 3); }));
        return { ok: d.ok && park.live > 0, n: d.n, say: d.say + ' (the property being: some crate is anywhere except row 1 between columns 1 and 5, the shaft, (5,2) or (5,3))' }; } },
    { h: 'The start allows only one push worth making.', p: 'Claude is boxed in at the top right. The crate below him has a wall under it. The crate beside it cannot go west, because the first crate is in the way and only one thing moves at a time. That leaves the right-hand crate, which can be pushed up into row 0 — lost, by step 2 — or down, out of the row, onto the safe cell (5,2).',
      check: c => { const o = c.offers(), b = c.thing(5, 1), names = o.list.map(x => x.i + x.a).sort().join(',');
        return { ok: names === [b + 'd', b + 'u'].sort().join(','), n: o.walked, say: 'from the start, walking without pushing reaches ' + o.walked + ' positions, and the only pushes any of them offers are that crate down or that crate up' }; } },
    { h: 'Claude cannot reach the left half until a crate has been pushed west through the gap, all the way to (1,1).', p: 'The gap (2,1)–(3,1) is the only link between the halves, and the other crate from row 1 is the only thing left to push. Push it into the gap and you are standing behind it with a dead end below you; the only way past is to keep pushing until the crate pops out at (1,1) and you can step up to (2,0).',
      check: c => { const old = c.thing(1, 2), cl = c.kind('claude')[0], at11 = s => c.kind('crate').some(i => i !== old && s[i] === c.cell(1, 1));
        return c.unreachable((s, f) => !f && c.pos(s, cl)[0] <= 2, { flags0: 0, flag: (f, s, a, ns) => f || (at11(ns) ? 1 : 0) }); } },
    { h: 'That first crate arrives too early, and has to go back east through the gap.', p: 'When it reaches (1,1) the old crate is still on the top dot. It has to go down two cells first, and the only square to push it from is (1,1) — where the new crate is sitting. The new crate cannot go down (blocked), left (lost in column 0) or up (lost in row 0). It can only go back east.',
      check: c => c.without((s, a, ns) => a === 'r' && c.pushed(s, a, ns).some(i => c.pos(s, i)[0] === 2 && c.pos(s, i)[1] === 1)) },
    { h: 'So crates cross the gap westward three times, not two.', p: 'Two crates start east of the gap and both must end west of it; one of them makes the trip twice. Each crossing needs you east of the crate, which is why the round trip goes all the way out to x = 5.',
      check: c => c.fewest((s, a, ns) => a === 'l' && c.pushed(s, a, ns).some(i => c.pos(s, i)[0] === 3 && c.pos(s, i)[1] === 1), 3) },
    { h: '48 key presses is the least possible.', p: 'Lower the old crate, bring the first crate back, then fetch the parked one: nothing in that order can be dropped.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 48, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: no solution shorter than 48 inputs' }; } },
  ],
};

/* ------------------------------------------------------------------ 1.3 */
K['1.3'] = {
  walk: [
    ['ldldldr', 'Leave the top crate alone for now. Walk down the left side and push the left crate east: it has to be clear of the left side before the top crate is parked there.'],
    ['r', 'Again: it reaches the centre.'],
    ['luururrdl', 'Round the top and push the top crate one cell west, off its column. Now (3,1) is free.'],
    ['dd', 'Step onto the top dot and push the centre crate down the shaft...'],
    ['d', '...all the way to the bottom dot.'],
    ['uuurrdrdl', 'Back up through the top dot, round the right side, and push the right crate west.'],
    ['l', 'Into the centre.'],
    ['ruulldd', 'Round the top again, onto the top dot, and push it down into the shaft.'],
    ['lluur', 'Round the left side and push the parked crate back east, above its dot.'],
    ['urd', 'Over the top and push it down. The last dot filled is the one you were standing on.'],
  ],
  steps: [
    { h: 'The two lower dots are a shaft, and every push into it is made by someone standing on the top dot.', p: '(3,4) and (3,5) have walls on both sides and the floor below, so a crate gets in only at (3,4), pushed down from the centre. To push down from the centre you stand on (3,2).',
      check: c => { const cl = c.kind('claude')[0]; return c.always((s, a, ns) => c.pushed(s, a, ns).every(i => !(c.is(ns, i, 3, 4) && !c.is(s, i, 3, 4)) || (a === 'd' && c.is(s, cl, 3, 2)))); } },
    { h: 'So the top dot is filled last, from above.', p: 'While a crate stands on (3,2) nothing can be pushed into the shaft. Every winning move is a push down onto the top dot.',
      check: c => c.always((s, a, ns) => !c.E.won(c.L, ns) || (a === 'd' && c.kindAt(ns, 'crate', 3, 2) && !c.kindAt(s, 'crate', 3, 2))) },
    { h: 'And the crate that fills it is the one that starts above it.', p: 'A side crate could get above the top dot only by being pushed up out of the centre, and nobody can stand under the centre: the shaft is entered only from it.',
      check: c => c.neverEnds(s => !c.is(s, c.thing(3, 1), 3, 2)) },
    { h: 'That crate must step aside before anything goes down the shaft.', p: 'With a crate in the centre, the only way onto (3,2) is from (3,1), where it stands.',
      check: c => { const t = c.thing(3, 1); return c.before((s, a, ns) => c.pushed(s, a, ns).some(i => c.is(ns, i, 3, 4)), (s, a, ns) => c.moved(s, ns, t)); } },
    { h: 'It can step aside only one cell, east or west.', p: 'Pushed up it is stuck against the top wall; pushed two cells it is in a corner; pushed down it is on its dot, in the way.',
      check: c => { const t = c.thing(3, 1), ok = s => { const [x, y] = c.pos(s, t); return (y === 1 && x >= 2 && x <= 4) || (x === 3 && y >= 2); }; const d = c.dead(s => !ok(s)); d.say += ' (the property being: the top crate is anywhere but (2,1), (3,1), (4,1) or the middle column)'; return d; } },
    { h: 'Parked on one side, it seals in that side\'s crate, so that crate goes to the centre first.', p: 'With the top crate on (2,1), the only ways round to the west of the left crate are through (2,1) and through the crate itself, so nothing can push it east again. The same holds on the right.',
      check: c => { const t = c.thing(3, 1), lc = c.thing(1, 3), rc = c.thing(5, 3); const d = c.dead(s => (c.is(s, t, 2, 1) && c.pos(s, lc)[0] <= 2) || (c.is(s, t, 4, 1) && c.pos(s, rc)[0] >= 4)); d.say += ' (the property being: the top crate is parked on one side and that side\'s crate has not yet reached the middle column)'; return d; } },
    { h: '45 key presses is the least possible.', p: 'Two side crates through the centre and down, the top crate aside first and home last.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 45, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 1, stages, key: K };
