// Version 3 — AGENTS.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '3.0', name: 'Second instance', note: 'Same weights, same keys. The other room is a mirror image.',
    rules: CLASSIC, rooms: [{ map: [
      '.  =  .',
      ' $ = $ ',
      '  @=@  '] }] },

  { id: '3.1', name: 'Kaleidoscope', note: 'Four instances. One keyboard.',
    rules: CLASSIC, rooms: [{ map: [
      '   =   ',
      ' $#=#$ ',
      '@ .=. @',
      '=======',
      '@ .=. @',
      ' $#=#$ ',
      '   =   '] }] },

  { id: '3.2', name: 'Merge conflict', note: 'Two copies of one room, and a one-line diff.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '     ',
      ' & $ ',
      '.#o@#',
      '=====',
      '     ',
      '  &$ ',
      '.#o@#'] }] },

  { id: '3.3', name: 'Assigned seating', note: 'Getting one of them to stay seated is the hard part.',
    rules: CLASSIC, rooms: [{ map: [
      '# ##@# ',
      '@.     ',
      '#### # ',
      '     # ',
      ' $     ',
      ' ### # '], goals: [[1, 0, 'CLAUDE'], [4, 5, 'CLAUDE']] }] },
];

const K = {};

/* ------------------------------------------------------------------ 3.0 */
K['3.0'] = {
  walk: [
    ['l', 'Left. The left Claude steps under his crate. The right one walks into the dividing wall and stays where he is: the two are now out of step.'],
    ['u', 'Up. The left crate goes up against the top wall; the right Claude just walks.'],
    ['r', 'Right. The right Claude pushes his crate against the outer wall.'],
    ['dr', 'Down, right: the right Claude gets underneath his crate while the left one bumps the divider.'],
    ['u', 'Up: the right crate reaches its dot.'],
    ['ul', 'Up, left: the left Claude gets beside his crate and pushes it home. The right crate cannot be disturbed: it is in a corner.'],
  ],
  steps: [
    { h: 'Both Claudes obey every key.', p: 'There is one keyboard. A key that is a push for one Claude is a step, or a bump into a wall, for the other.',
      check: c => { const cls = c.kind('claude'), DX = { l: -1, r: 1, u: 0, d: 0 }, DY = { u: -1, d: 1, l: 0, r: 0 };
        return c.always((s, a, ns) => cls.some(i => c.moved(s, ns, i)) || c.pushed(s, a, ns).length > 0 ? cls.every(i => !c.moved(s, ns, i) || (c.pos(ns, i)[0] - c.pos(s, i)[0] === DX[a] && c.pos(ns, i)[1] - c.pos(s, i)[1] === DY[a])) : false); } },
    { h: 'Each crate needs one push up and one push outward.', p: 'Each dot is in an outer top corner, one cell up and one cell out from its crate. The two rooms are mirror images, so "outward" is left in one room and right in the other: the same key can never do both.',
      check: c => { const r = c.shortest(); let s = c.L.init, n = 0; for (const a of r.path) { const ns = c.E.step(c.L, s, a); n += c.pushed(s, a, ns).length; s = ns; } return { ok: n === 4, n: r.n, say: 'the shortest solution contains exactly four pushes: up and left in one room, up and right in the other' }; } },
    { h: 'The Claudes must get out of step, and only a wall can do that.', p: 'If both always moved together they would keep their mirror-image positions shifted by the same amount, and one of them would always be on the wrong side of his crate. A Claude who walks into a wall does not move while the other does.',
      check: c => c.without((s, a, ns) => c.kind('claude').filter(i => c.moved(s, ns, i)).length === 1) },
    { h: 'Eight key presses is the least possible.', p: 'A finished crate sits in a corner, where nothing the other Claude needs can move it.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 8, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 3.1 */
K['3.1'] = {
  walk: [
    ['llurru', 'Shuffle against the outer walls. Each bump moves some Claudes and not others; after six keys the top-left Claude is in his top-left corner and the rest are out of the way.'],
    ['rd', 'Top-left Claude steps over his crate and pushes it down. First of eight pushes.'],
    ['ulul', 'Re-align: bring the top-right Claude to the top of his room, above his crate.'],
    ['dd', 'Top-right crate goes down. The bottom Claudes drop to their floor.'],
    ['r', 'Right: the top-left crate slides onto its dot.'],
    ['u', 'Up: the bottom-left Claude, who has been walked underneath his crate, pushes it up.'],
    ['rdd', 'Bottom-right Claude is steered under his crate while the top pair shuffle harmlessly.'],
    ['l', 'Left: the top-right crate slides onto its dot.'],
    ['u', 'Up: the bottom-right crate goes up.'],
    ['ur', 'Right: the bottom-left crate slides home.'],
    ['ul', 'Left: the bottom-right crate slides home. Four dots, eight pushes.'],
  ],
  steps: [
    { h: 'Every crate needs two pushes, and their order is fixed.', p: 'Each dot is diagonal to its crate, toward the centre of the board. The inner block next to each crate stops the sideways push from going first, so each crate goes toward the middle row first (down in the top rooms, up in the bottom rooms) and sideways second.',
      check: c => { let ok = true, n = 0; for (const [x, y, d] of [[1, 1, 'd'], [5, 1, 'd'], [1, 5, 'u'], [5, 5, 'u']]) { const i = c.thing(x, y); const r = c.without((s, a, ns) => c.moved(s, ns, i) && s[i] === c.L.init[i] && a === d); ok = ok && r.ok; n += r.n; } return { ok, n, say: 'for each crate, forbidding that first push leaves no solution (' + c.fmt(n) + ' positions searched in four runs)' }; } },
    { h: 'The four rooms ask for four different things.', p: 'Top rooms need a push down, bottom rooms a push up; left rooms need a push right, right rooms a push left. No key helps two rooms that are mirror images along that key\'s axis — it helps one and threatens the other. So the Claudes have to be put out of step with one another, room by room.',
      check: c => c.without((s, a, ns) => { const m = c.kind('claude').filter(i => c.moved(s, ns, i)).length; return m > 0 && m < 4; }) },
    { h: 'Walls are the only tool: a Claude at a wall ignores the key.', p: 'Every Claude starts on the outer edge of his room. Moving outward does nothing to him; moving inward moves him. Bumping is how one Claude is held still while another is walked round his crate — and it has to be done to them one at a time: every solution has a key that moves exactly one of the four, and a key that moves exactly three.',
      check: c => { const n = (s, ns) => c.kind('claude').filter(i => c.moved(s, ns, i)).length; const one = c.without((s, a, ns) => n(s, ns) === 1), three = c.without((s, a, ns) => n(s, ns) === 3);
        return { ok: one.ok && three.ok, n: one.n + three.n, say: 'forbidding keys that move exactly one Claude leaves no solution (' + c.fmt(one.n) + ' positions searched); the same for exactly three (' + c.fmt(three.n) + ')' }; } },
    { h: 'No solution has fewer than eight pushes or 25 key presses.', p: 'Two pushes per crate, and each push has to be set up without undoing the others.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 25, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 3.2 */
// The two rooms are the same room, except that the lower disk starts one cell east of the upper one.
const twins32 = c => [[c.thing(1, 1), c.thing(2, 5)], [c.thing(3, 1), c.thing(3, 5)], [c.thing(3, 2), c.thing(3, 6)]];
const same32 = (c, s) => twins32(c).every(([a, b]) => { const p = c.pos(s, a), q = c.pos(s, b); return p[0] === q[0] && q[1] === p[1] + 4; });
K['3.2'] = {
  walk: [
    ['ul', 'Up: both Claudes push their crates into the top row of their rooms. Left: the upper Claude walks onto empty floor; the lower one pushes his disk one cell west, into line with the upper disk.'],
    ['x', 'Restart. Crates and Claudes go home; the disks stay where they are. The two rooms are now identical.'],
    ['luulldr', 'From here every key does the same thing in both rooms. Round the top to the west of the disk, and push it east, above its ring.'],
    ['urd', 'Over the top and push it down onto the ring.'],
    ['urrdlll', 'Round to the east of the crate and push it west, three cells, to the edge.'],
    ['uld', 'Over the top and push it down onto the dot. Both rooms finish on the same key.'],
  ],
  steps: [
    { h: 'Identical rooms stay identical.', p: 'One keyboard drives both Claudes. If the two rooms match cell for cell, every key does the same thing in both, and afterwards they still match.',
      check: c => { const r = c.always((s, a, ns) => !same32(c, s) || same32(c, ns)); r.say += ' (the property being: everything in the lower room is exactly four rows below its twin in the upper room)'; return r; } },
    { h: 'You need to restart, but only once.', p: 'Restart sends the crates and Claudes back to where they started. The disks stay where they are.',
      check: c => c.all([c.without((s, a) => a === 'x'), c.fewest((s, a) => a === 'x', 1)]) },
    { h: 'A crate pushed into the top row of its room is lost until you restart.', p: 'Its dot is in a bottom corner, and the only way onto it is a push down from the cell above. Nothing can push a crate down out of the top row.',
      check: c => { const d = c.dead(s => c.kind('crate').some(i => { const y = c.pos(s, i)[1]; return y === 0 || y === 4; }), true); d.say += ' (the property being: some crate is in the top row of its room)'; return d; } },
    { h: 'Your last restart has to leave the two rooms identical.', p: 'Before it, push the lower disk one cell west, into line with the upper one. The restart sends everything else home and keeps the disks: the rooms then match, and whatever solves one room solves both.',
      check: c => c.unreachable((s, f) => c.E.won(c.L, s) && f !== 1, { flags0: 0, flag: (f, s, a, ns) => a === 'x' ? (same32(c, ns) ? 1 : 2) : f }) },
    { h: '23 key presses is the least possible.', p: 'Two keys to line up the disks, one restart, and twenty to solve one room, which solves both.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 23, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 3.3 */
// "Top Claude" starts at the top and ends in the top seat; "left Claude" starts on the left and ends in the bottom seat.
const seat33 = (c, s, ns, x, y) => c.kind('claude').some(i => !c.is(s, i, x, y) && c.is(ns, i, x, y));
K['3.3'] = {
  walk: [
    ['drrurrdd', 'Both into the corridor. The top Claude reaches the east column first and the board edge holds him while the left one catches up and goes down the shaft into the hall. (The top Claude will end in the top seat, the left one in the bottom seat.)'],
    ['lllld', 'The left Claude crosses the hall to the west wall and steps down beside the crate. The top Claude bumps a wall, then comes one step down the east column.'],
    ['rrrr', 'Push the crate east along the bottom of the hall, to the cell beside the east column. The top Claude is at the edge and ignores RIGHT.'],
    ['dlu', 'Down: the left Claude sits in the bottom seat. Left: the top Claude pushes the crate back one cell, onto the cell above him; the seated one ignores it. Up: he stands and lifts the crate into the shaft, while the other walks into a wall.'],
    ['ruuu', 'Both right; then the top Claude climbs the east column to the corridor while the other stands under a wall.'],
    ['ldll', 'The top Claude goes west along the corridor, past the top of the shaft. On the way the left Claude steps back into the bottom seat.'],
    ['uuuddd', 'The left Claude pushes the crate up the shaft into the corridor, then goes back down into the seat. The top Claude is between two walls and does not move.'],
    ['llu', 'The top Claude walks onto the dot and up into the top seat; the left one stands up. From now until the crate is on the dot, no DOWN: it would walk the top Claude out.'],
    ['rruuu', 'The left Claude goes round by the east column to the corridor, east of the crate. The seated Claude ignores all of it.'],
    ['llll', 'Push the crate west along the corridor and onto the dot, under the seated Claude. The lid is on.'],
    ['rrdddd', 'Back to the shaft and down it into the bottom seat. On every DOWN the top Claude pushes against the lid and stays where he is.'],
  ],
  steps: [
    { h: 'The top seat lets go only on DOWN, and the bottom seat can only be entered by DOWN.', p: 'Each seat is walled in on three sides. A Claude in the top seat ignores every other key; a Claude gets into the bottom seat only by stepping down into it. So the key that seats one Claude below normally unseats the one above.',
      check: c => { const cls = c.kind('claude'); return c.always((s, a, ns) => a === 'd' || cls.every(i => !(c.is(s, i, 1, 0) && !c.is(ns, i, 1, 0)) && !(!c.is(s, i, 4, 5) && c.is(ns, i, 4, 5)))); } },
    { h: 'The winning key is DOWN, and the crate is already on its dot when it is pressed.', p: 'The dot is right under the top seat, with a wall under the dot. A crate there is a lid: the seated Claude pushes against it, it cannot move, and he stays put while the other steps down into the bottom seat.',
      check: c => c.always((s, a, ns) => !c.E.won(c.L, ns) || (a === 'd' && c.kindAt(s, 'crate', 1, 1))) },
    { h: 'The crate goes onto its dot while a Claude is already in the top seat.', p: 'The dot is the only way into the top seat, so once the lid is on nobody gets in. One Claude sits first; the other pushes the crate west along the corridor and under him.',
      check: c => c.without((s, a, ns) => a === 'l' && c.pushed(s, a, ns).some(i => c.is(ns, i, 1, 1)) && c.kind('claude').some(i => c.is(s, i, 1, 0))) },
    { h: 'The crate gets up to the corridor by the shaft above the bottom seat.', p: 'Only a push west along the corridor can put it on its dot. The east column also reaches the corridor, but a crate in the east column can never be pushed west: there is no room east of it to push from.',
      check: c => c.without((s, a, ns) => a === 'u' && c.pushed(s, a, ns).some(i => c.is(ns, i, 4, 1))) },
    { h: 'The bottom seat is used at least twice: the crate is lifted off the floor from it.', p: 'The crate starts on the hall floor. Every solution lifts it off the floor at (4,4), by pushing UP from the bottom seat; lifted at either side wall instead, it can never leave that wall. The seat is entered only from (4,4), so nobody can get in under the crate: one Claude sits first and the other pushes the crate over him. The winning DOWN is a second visit.',
      check: c => { const cr = c.kind('crate')[0]; return c.all([c.without((s, a, ns) => a === 'u' && c.is(s, cr, 4, 4) && c.is(ns, cr, 4, 3)), c.fewest((s, a, ns) => seat33(c, s, ns, 4, 5), 2)]); } },
    { h: '52 key presses is the least possible.', p: 'Eleven of them push the crate. The rest go on steering two Claudes with one keyboard.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 52, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 3, stages, key: K };
