// Version 2 — LEARN.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '2.0', name: 'Off and on again', note: 'Known issue: one object ignores the restart key.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '  #   ',
      '@$& .o',
      '  #   '] }] },

  { id: '2.1', name: 'One-way ticket', note: 'The way back is not on the map.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '   ####',
      '@$ .###',
      '###o & ',
      '####   '] }] },

  { id: '2.2', name: 'Leave it as you found it', note: 'The crate is already home. It will not stay there.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '@     ##',
      '   &  ##',
      ' &### ##',
      '     * o',
      '#####o##'] }] },

  { id: '2.3', name: 'Cold storage', note: 'Every trip east is one way.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '##  ####',
      '##  #   ',
      '@   # & ',
      ' ##   & ',
      ' ##o####',
      ' $ o.###'] }] },
];

const K = {};

/* ------------------------------------------------------------------ 2.0 */
K['2.0'] = {
  walk: [
    ['urd', 'Go round the top and push the crate down into the corner. It is stuck there for good, which would normally be the end.'],
    ['rrr', 'The doorway is clear: push the disk through, across the crate\'s dot, onto its ring.'],
    ['x', 'Restart. The crate comes back. The disk does not.'],
    ['rrr', 'Push the crate onto its dot.'],
  ],
  steps: [
    { h: 'The first key you would try does nothing.', p: 'The crate is against the disk and only one thing can be pushed at a time. Pressing right moves nothing at all.',
      check: c => ({ ok: c.E.step(c.L, c.L.init, 'r') === null, n: 1, say: 'on the engine, RIGHT from the starting position changes nothing' }) },
    { h: 'To reach the disk the crate has to be wrecked.', p: 'The disk sits in a doorway one cell wide, and the crate is in front of it. The only pushes on offer are the crate up or the crate down — into a corner of the left room, where no push can ever reach it again.',
      check: c => { const cr = c.kind('crate')[0], o = c.offers(), names = o.list.map(x => x.i + x.a).sort().join(',');
        const d = c.dead(s => { const [x, y] = c.pos(s, cr); return x === 1 && y !== 1; }, true);
        return { ok: names === [cr + 'd', cr + 'u'].sort().join(',') && d.ok, n: d.n, say: 'from the start the only pushes on offer are the crate up and the crate down; and ' + d.say + ' (the property being: the crate is in a corner of the left room)' }; } },
    { h: 'Without the restart key the stage cannot be solved.', p: 'The disk needs the crate gone, and the crate needs to not be gone.',
      check: c => c.without((s, a) => a === 'x') },
    { h: 'The restart puts the crate back and leaves the disk where you left it.', p: 'That is the "known issue". Deliver the disk first, restart, and the crate is back at the door with a clear run to its dot. One restart is enough.',
      check: c => c.fewest((s, a) => a === 'x', 1) },
    { h: 'Ten key presses is the least possible.', p: 'Three to wreck the crate, three for the disk, the restart, three for the crate.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 10, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 2.1 */
K['2.1'] = {
  walk: [
    ['urrdr', 'Leave the crate. Go over it and down onto its dot, the one cell that leads below.'],
    ['drdrr', 'Down past the ring and round under the disk.'],
    ['u', 'Up behind it.'],
    ['ll', 'Push it west twice, onto its ring. The ring was the only way back up: you are shut in.'],
    ['x', 'Restart. You and the crate go home; the disk stays on its ring.'],
    ['rr', 'Push the crate onto its dot.'],
  ],
  steps: [
    { h: 'Fill the crate\'s dot first and, short of a restart, the disk is out of reach.', p: 'The crate\'s dot (3,1) is the only cell joining the top of the map to the bottom, and a crate on it can never be pushed off again.',
      check: c => { const cr = c.kind('crate')[0], dk = c.kind('disk')[0]; const d = c.dead(s => c.is(s, cr, 3, 1) && !c.is(s, dk, 3, 2), true); d.say += ' (the property being: the crate is on its dot and the disk is not on its ring)'; return d; } },
    { h: 'Pushing the disk onto its ring shuts you in the bottom room.', p: 'The ring is the only way back up, and the disk can only be pushed onto it from the east. With the disk home, no move gets you back to the crate.',
      check: c => { const cr = c.kind('crate')[0], dk = c.kind('disk')[0]; const d = c.dead(s => c.is(s, dk, 3, 2) && !c.is(s, cr, 3, 1), true); d.say += ' (the property being: the disk is on its ring and the crate is not on its dot)'; return d; } },
    { h: 'So the restart is the way back.', p: 'It brings you and the crate home and leaves the disk where you put it. Without it the stage cannot be solved; one is enough.',
      check: c => c.all([c.without((s, a) => a === 'x'), c.fewest((s, a) => a === 'x', 1)]) },
    { h: '16 key presses is the least possible.', p: 'Ten keys round to the disk and two pushes, the restart, two pushes.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 16, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 2.2 */
K['2.2'] = {
  walk: [
    ['drrr', 'Nudge the upper disk one cell east. Disks keep their place through a restart, so this is work done early for the second run.'],
    ['urrddd', 'Over the top and down the right-hand column: push the crate off its dot into the stub below it.'],
    ['uuulldlld', 'Back round to the lower disk and push it down into the long bottom row.'],
    ['ldrrrrrr', 'Get behind it and push it east along the whole row, across the empty dot, onto the far ring.'],
    ['x', 'Restart. The crate is home again. Both disks stay put.'],
    ['dddrrrrr', 'Walk the bottom row and push the crate east this time, one cell. It can go no further: a disk is on the ring behind it.'],
    ['uuulldr', 'Up and round to the upper disk; push it east to the top of the right-hand column.'],
    ['urddd', 'Push it down the column, across the dot, onto the lower ring.'],
    ['x', 'Restart once more. The crate comes home, and that is the winning position.'],
  ],
  steps: [
    { h: 'Both rings are behind the crate.', p: 'The crate\'s dot (5,3) is a junction. One ring is two cells east of it at the end of a stub, the other is one cell below it. A disk can only get to either ring by being pushed through the junction, so the crate has to leave a dot it is already on.',
      check: c => c.without((s, a, ns) => a !== 'x' && c.moved(s, ns, c.kind('crate')[0])) },
    { h: 'Once the crate is pushed off the junction, no push brings it back.', p: 'From the junction it can only go into one of the two stubs, and to push it back out you would have to stand deeper in the stub than it is. Only a restart returns it — so the very last key of any solution is the restart key.',
      check: c => { const r = c.unreachable((s, f) => c.E.won(c.L, s) && f === 1, { flags0: 0, flag: (f, s, a) => a === 'x' ? 0 : 1 }); r.say = 'no winning position can be reached by any key other than restart (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: 'A run can deliver only one disk.', p: 'Whichever stub the crate is pushed into, it blocks that ring and opens the other. So each run between restarts fills at most one ring: two runs, two restarts.',
      check: c => c.fewest((s, a) => a === 'x', 2) },
    { h: 'The run that fills the east ring parks the crate in the south stub, and the other way round.', p: 'The crate is always in one stub; the disk can only use the other one.',
      check: c => { const cr = c.kind('crate')[0], disks = c.kind('disk'), into = (s, ns, x, y) => disks.some(d => c.moved(s, ns, d) && ns[d] === c.cell(x, y));
        return c.always((s, a, ns) => (!into(s, ns, 7, 3) || ns[cr] === c.cell(5, 4)) && (!into(s, ns, 5, 4) || ns[cr] === c.cell(6, 3) || ns[cr] === c.cell(7, 3))); } },
    { h: 'The east ring has to be filled first.', p: 'In the second run the crate must again leave the junction. If the south ring already holds a disk, the south stub is full, so the crate would have to go east — into the stub the second disk needs. Fill the east ring first and the second run works: the crate goes one cell east and stops against the disk, leaving the south stub open.',
      check: c => { const d = c.dead(s => c.kindAt(s, 'disk', 5, 4) && !c.kindAt(s, 'disk', 7, 3)); d.say += ' (the property being: the south ring is filled and the east ring is not)'; return d; } },
    { h: '49 key presses, ending on a restart, is the least possible.', p: 'Two deliveries and two restarts.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 49 && r.path.endsWith('x'), n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 2.3 */
// Claude is east of the junction (the east side, above the bottom row).
const east23 = (c, s) => { const [x, y] = c.pos(s, c.kind('claude')[0]); return x >= 4 && y <= 3; };
K['2.3'] = {
  walk: [
    ['rrrdrruurrdd', 'Through the junction (3,3) into the east and round behind the lower disk.'],
    ['lll', 'Push it west, into the junction. It is the only door, and you are on the wrong side of it.'],
    ['x', 'Restart. You and the crate go home; the disk stays in the junction.'],
    ['dddrrr', 'Down the west side and push the crate east along the bottom row, all the way onto its dot. That is the only way past it.'],
    ['uuu', 'Up under the junction and push the disk north, past the corridor, into the attic.'],
    ['drruurdrdlll', 'Back east for the other disk: down one, then west into the junction. Shut in again.'],
    ['x', 'Restart. The crate is back where it started; both disks stay put.'],
    ['dddrrr', 'The crate goes home again. It has to be home before anything fills the ring on its road.'],
    ['llluuurrrdd', 'Round to the corridor above the junction and push the second disk down onto the bottom ring.'],
    ['uuluurddd', 'Up into the attic, over the first disk, and push it down three cells onto the top ring.'],
  ],
  steps: [
    { h: 'A disk pushed west into the junction (3,3) shuts you in the east.', p: 'The junction is the only door between east and west, so a disk leaves the east only by being pushed west into it. That leaves you on the east side, and the disk cannot go any further west. Only a restart gets you out.',
      check: c => { const d = c.dead(s => c.kind('disk').some(i => c.is(s, i, 3, 3)) && east23(c, s), true); d.say += ' (the property being: a disk is in the junction and you are east of it)'; return d; } },
    { h: 'Both disks have to come through that door, so the stage needs at least two restarts.', p: 'Each disk costs a life; the second restart is followed by a third life that finishes the job.',
      check: c => c.fewest((s, a) => a === 'x', 2) },
    { h: 'The bottom ring is on the crate\'s road home: fill it while the crate is away and the stage is lost for good.', p: 'The crate comes back to (1,5) on every restart and can only travel east along the bottom row, through (3,5). A disk is KEEP: once it sits on (3,5), nothing ever moves it out of the crate\'s way.',
      check: c => { const cr = c.kind('crate')[0]; const d = c.dead(s => c.kind('disk').some(i => c.is(s, i, 3, 5)) && !c.is(s, cr, 4, 5)); d.say += ' (the property being: a disk on the bottom ring, the crate not on its dot; restarts allowed)'; return d; } },
    { h: 'So the first disk out of the junction goes up, into the attic, and waits.', p: 'It has to clear the junction for the second disk, in the same life. Down, it would block the bottom ring (or sit on the top ring and block the way to the bottom one). Every solution parks a disk at (3,1).',
      check: c => c.without((s, a, ns) => c.kind('disk').some(i => !c.is(s, i, 3, 1) && c.is(ns, i, 3, 1))) },
    { h: '64 key presses, with two restarts, is the least possible.', p: 'One life brings the first disk in; the second takes it to the attic and brings the second disk in; the third takes the crate home again, then the second disk to the bottom ring and the first to the top.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 64 && (r.path.match(/x/g) || []).length === 2, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 2, stages, key: K };
