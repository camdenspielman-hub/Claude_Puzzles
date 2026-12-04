// Version 2 — LEARN.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '2.0', name: 'Off and on again', note: 'Known issue: one object ignores the restart key.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '  #   ',
      '@$& .o',
      '  #   '] }] },

  { id: '2.2', name: 'Leave it as you found it', note: 'The crate is already home. It will not stay there.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '@     ##',
      '   &  ##',
      ' &### ##',
      '     * o',
      '#####o##'] }] },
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

module.exports = { version: 2, stages, key: K };
