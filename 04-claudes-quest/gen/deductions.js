// The deduction key, as data. For every stage:
//   walk  — the shortest solution, cut into annotated legs (their concatenation is checked against the solver)
//   steps — the chain of deductions: h = the claim, p = why a solver can see it, check = the machine proof
// Cells are written (column,row), counted from 0 at the top-left corner of the room.
// Run  node gen/verify.js  to prove every step and regenerate src/key.js, DEDUCTION_KEY.md and SOLUTION.md.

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

/* ------------------------------------------------------------------ 4.0 */
K['4.0'] = {
  walk: [
    ['ddrr', 'Walk down to the bottom wall, above the word WALL.'],
    ['d', 'Push the word down out of the wall. WALL IS STOP no longer reads, and every wall turns to a ghost.'],
    ['uuurrrr', 'Go back up and along the top row; the last step pushes the crate out of its corner and into where the wall used to count.'],
    ['ur', 'Step through the wall yourself to get above the crate.'],
    ['dd', 'Push it down twice onto the dot.'],
  ],
  steps: [
    { h: 'The dot is inside the wall.', p: 'The crate is in a corner where no push can move it, and its dot is drawn on a wall block. While walls stop things, neither fact can change.',
      check: c => c.without((s, a, ns) => !c.has(ns, 'WALL', 'STOP')) },
    { h: 'Three blocks of the bottom wall are words: WALL IS STOP.', p: 'Words can be pushed like crates. The sentence only counts while the three words are in a line. Push any one of them out of the row and walls stop being STOP: with no YOU, PUSH or STOP they are ghosts.',
      check: c => { const out = ['WALL', 'IS', 'STOP'].map(t => { const i = c.L.ents.findIndex(e => e.kind === 'tok' && e.text === t); return c.still((s, a, ns) => c.L.ents.some((e, j) => e.kind === 'tok' && j !== i && c.moved(s, ns, j))); }); return { ok: out.every(r => r.ok), n: out.reduce((a, r) => a + r.n, 0), say: 'the stage is solvable moving only WALL, only IS, or only STOP (three searches)' }; } },
    { h: 'With the walls ghosted, the crate goes through them.', p: 'Push the crate east into the wall column, walk through the wall to get above it, and push it down twice. Sixteen key presses is the least possible.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 16, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 4.1 */
K['4.1'] = {
  walk: [
    ['d', 'The only thing Claude can do: push YOU down one row. CLAUDE IS YOU breaks; CRATE IS YOU forms. Claude goes to sleep and the two crates wake up.'],
    ['urr', 'Both crates walk up and east together, side by side.'],
    ['d', 'Down: the left one drops a row. The right one is over the wall block and cannot.'],
    ['r', 'Right: now the lower one is blocked by that same block and the upper one moves. They are diagonal.'],
    ['lld', 'Slide both back west and down a row, keeping the offset.'],
    ['d', 'Down again: the left crate is on the floor already, so only the right one moves.'],
    ['r', 'Right: the right crate lands on the lower dot, under the block.'],
    ['uuu', 'Up three times. The crate on the lower dot is held by the block above it. The other climbs to the top dot.'],
  ],
  steps: [
    { h: 'Claude can never touch a crate.', p: 'He is sealed in the left-hand strip by a column of bedrock. Both crates and both dots are on the other side.',
      check: c => c.always((s, a, ns) => c.pos(ns, c.kind('claude')[0])[0] <= 2) },
    { h: 'So the crates have to move themselves: CRATE IS YOU.', p: 'On Claude\'s side there are only words. CRATE IS ends in a gap, and YOU is directly above the gap with Claude directly above that. One push down completes the lower sentence and breaks the upper one.',
      check: c => c.without((s, a, ns) => c.has(ns, 'CRATE', 'YOU')) },
    { h: 'It is a one-way switch.', p: 'After the push nothing on the left side is YOU, so no word ever moves again. The rest of the stage is the two crates walking in step, like the two Claudes of version 3.',
      check: c => c.always((s, a, ns) => c.L.ents.every((e, i) => e.kind !== 'tok' || !c.moved(s, ns, i) || (e.text === 'YOU' && s[i] === c.cell(2, 1) && ns[i] === c.cell(2, 2)))) },
    { h: 'The crates start side by side and must end two columns and three rows apart.', p: 'So one of them has to be held still, repeatedly. The single wall block does it: a crate beside it cannot move into it, and a crate under it cannot go up. The lower dot is directly under the block, which is why the last three moves are safe.',
      check: c => c.without((s, a, ns) => c.kind('crate').filter(i => c.moved(s, ns, i)).length === 1) },
    { h: 'Fourteen key presses is the least possible.', p: 'One push by Claude, thirteen steps by the crates.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 14, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 4.2 */
K['4.2'] = {
  walk: [
    ['d', 'Push YOU down: CRATE IS YOU. Claude sleeps on the square where the word was.'],
    ['urrr', 'The crates climb out of the corner and walk east along row 3.'],
    ['uur', 'Up two and right one: both crates are in row 1, the leader a step ahead and standing on top of the inner wall block.'],
    ['ddu', 'Down, down, up. The leader cannot go down through the block; the other drops two rows and comes back one. They are out of step now: the leader in the top row, the other tucked in behind the block.'],
    ['rrrr', 'The leader runs east along the top row to the far column. The trailing crate is boxed in and waits.'],
    ['dddd', 'Down the far column to the bottom-right corner.'],
    ['ll', 'Two steps west: the leader walks round the corner into the hook and onto its dot. The same two keys bring the other crate to (2,3), right under the word YOU.'],
    ['u', 'Up: the crate under YOU pushes it back into CLAUDE IS YOU. The crates stop being YOU. The one in the hook had a wall above it and did not move.'],
    ['d', 'Claude wakes on the same square as the word and pushes the crate back down a row.'],
    ['rddllu', 'Walk round it to its west side.'],
    ['rrr', 'Three pushes east, into the pocket.'],
  ],
  steps: [
    { h: 'The hook on the right cannot be reached by a pushed crate.', p: 'The dot at (7,4) is at the end of a passage that runs down the far column and then turns west. To push a crate west along the bottom you would have to stand east of it, outside the room. A pushed crate cannot turn that corner; a crate that IS YOU just walks round it.',
      check: c => c.without((s, a, ns) => c.has(ns, 'CRATE', 'YOU')) },
    { h: 'Crates that are YOU cannot finish the stage.', p: 'The other dot (5,3) is a pocket open only on its west side: it is entered with RIGHT. The hook is entered with LEFT. Whichever crate arrives second, the key that brings it in walks the first one back out. So when the last crate goes home the crates must no longer be YOU.',
      check: c => c.neverEnds(s => c.has(s, 'CRATE', 'YOU')) },
    { h: 'Only a crate can wake Claude, by pushing YOU back up.', p: 'While Claude sleeps the crates are the only things that move, and words can be pushed by anything that is YOU. The word sits at (2,2); a crate standing under it at (2,3) and moving up puts it back at (2,1).',
      check: c => { const y = c.L.ents.findIndex(e => e.kind === 'tok' && e.text === 'YOU'); return c.without((s, a, ns) => c.has(s, 'CRATE', 'YOU') && a === 'u' && s[y] === c.cell(2, 2) && ns[y] === c.cell(2, 1)); } },
    { h: 'The hook crate has to be round the corner before Claude is woken.', p: 'Once Claude is awake only he moves things, and he cannot push a crate round the hook: nothing he pushes can ever arrive on (8,4), the one cell the hook is entered from. (He could put himself back to sleep, but that only brings back the same problem.) So the crate walks itself in first — all the way onto the dot is simplest. The wake-up key is UP, and the hook has wall directly above it, so a crate sitting there stays put through it.',
      check: c => { const wake = (s, ns) => c.has(s, 'CRATE', 'YOU') && !c.has(ns, 'CRATE', 'YOU');
        const need = c.without((s, a, ns) => wake(s, ns) && (c.kindAt(ns, 'crate', 7, 4) || c.kindAt(ns, 'crate', 8, 4)));
        const never = c.always((s, a, ns) => c.has(s, 'CRATE', 'YOU') || c.pushed(s, a, ns).every(i => c.L.ents[i].kind !== 'crate' || ns[i] !== c.cell(8, 4)));
        return { ok: need.ok && never.ok, n: need.n, say: 'forbidding a wake-up with a crate on the hook dot (7,4) or the cell beside it (8,4) leaves no solution (' + c.fmt(need.n) + ' positions searched); and on every possible move, nothing Claude pushes arrives on (8,4)' }; } },
    { h: 'Claude finishes the pocket by hand.', p: 'Awake again, he is standing above the crate that woke him. Push it down, walk round to its west side, and push it east three times. 32 key presses in all is the least possible.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 32, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 5.0 */
K['5.0'] = {
  walk: [
    ['rrr', 'Walk up to the windowed crate and push it east twice, until it touches the plain crate.'],
    ['r', 'Push again. It cannot move — two things never move at once — so Claude goes in through the door on its west side.'],
    ['rrr', 'Inside is version 1.0. One step and two pushes.'],
    ['llll', 'Walk back out the way you came. You come out beside the crate, wherever it is now.'],
    ['urdd', 'Go over the top of it and push it down two rows.'],
    ['ur', 'Back up and push the plain crate one cell east, to the column of its dot.'],
    ['urdd', 'Over the top of that one and push it down two rows onto its dot.'],
    ['ldl', 'Step round and push the windowed crate one cell west onto the other dot.'],
  ],
  steps: [
    { h: 'There are three dots, and one of them is inside a crate.', p: 'The crate with a window is a room: the same room as stage 1.0, with its own crate and its own dot. That inner crate needs two pushes east, and only someone standing inside can give them.',
      check: c => c.without((s, a, ns) => c.pos(ns, c.kind('claude')[0])[2] === 1) },
    { h: 'To go in, the push has to fail.', p: 'Walking into a room-crate pushes it, like any crate. Claude only goes through the door when the crate cannot move. The door is on its west side, so something has to be standing against its east side.',
      check: c => c.always((s, a, ns) => { const cl = c.kind('claude')[0]; if (c.pos(s, cl)[2] !== 0 || c.pos(ns, cl)[2] !== 1) return true; const [rx, ry] = c.pos(s, c.kind('room')[0]); return a === 'r' && (rx === 7 || c.kindAt(s, 'crate', rx + 1, ry)); }) },
    { h: 'Use the plain crate as the doorstop, not the east wall.', p: 'Pinned against the east wall the room-crate could only slide along that wall afterwards, and neither outer dot is on it.',
      check: c => c.dead(s => c.pos(s, c.kind('room')[0])[0] === 7) },
    { h: 'Leaving through a door puts you beside the crate.', p: 'Inside, push twice and walk back west through the door: Claude steps out onto the cell west of the room-crate. Then park the two crates on the two outer dots. 24 key presses is the least possible.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 24, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 5.1 */
K['5.1'] = {
  walk: [
    ['dllur', 'Push the lower crate one cell east, to where Claude started.'],
    ['luurdd', 'Round the top of the other crate and push it down two rows, to the bottom row.'],
    ['uurrdl', 'Round the top of the small room and push it west.'],
    ['uld', 'Then push it down a row. It is now directly west of the first crate.'],
    ['rrdl', 'Round to the east side of that crate and push it west — into the small room\'s east door. It appears in the east pocket of the big room, on the doorstep at (9,1).'],
    ['ulldr', 'Round the top and push the small room east one cell.'],
    ['urd', 'Then down one, to the bottom row. The crate you pushed down earlier is now directly west of it.'],
    ['rdl', 'Round to its east side and walk west into it. It is pinned by that crate, so Claude goes in through the east door — and arrives on the doorstep in the east pocket, pushing the crate there onto its dot.'],
    ['r', 'Walk back out of the east side of the big room: Claude is beside the small room again.'],
    ['ullld', 'Round the top to the far west of the bottom row.'],
    ['r', 'Push the parked crate east into the small room\'s west door. It lands in the west pocket at (0,2).'],
    ['r', 'Push the small room east onto its own dot. It is now against bedrock.'],
    ['r', 'Push again: it cannot move, so Claude goes in through the west door, arrives in the west pocket and pushes the crate one cell east.'],
    ['druu', 'Step under it and push it up twice onto the last dot.'],
  ],
  steps: [
    { h: 'The small room is this room.', p: 'Its window shows the board you are looking at, itself included. Its west door is the gap in the big room\'s west wall at row 2, and its east door is the gap in the east wall at row 1. Whatever goes into the small room\'s west face comes out in the big room at (0,2); whatever goes into its east face comes out at (9,1). Whatever leaves the big room through a gap appears beside the small room.',
      check: c => c.always((s, a, ns) => { const cl = c.kind('claude')[0], [x, y] = c.pos(s, cl), [nx, ny] = c.pos(ns, cl); if (Math.abs(x - nx) + Math.abs(y - ny) <= 1) return true; return (nx === 0 && ny === 2 && a === 'r') || (nx === 9 && ny === 1 && a === 'l') || (x === 0 && y === 2 && a === 'l') || (x === 9 && y === 1 && a === 'r'); }) },
    { h: 'Two of the three dots are in pockets that bedrock seals off.', p: 'The west pocket (dot at (1,0)) and the east pocket (dot at (8,1)) cannot be reached across the floor. Each needs a crate sent through a door, and then Claude sent after it to finish the job — so Claude must visit both pockets.',
      check: c => { const cl = c.kind('claude')[0]; const w = c.without((s, a, ns) => c.pos(ns, cl)[0] <= 1), e = c.without((s, a, ns) => c.pos(ns, cl)[0] >= 8); return { ok: w.ok && e.ok, n: w.n + e.n, say: 'keeping Claude out of either pocket leaves no solution (' + c.fmt(w.n) + ' and ' + c.fmt(e.n) + ' positions searched)' }; } },
    { h: 'The small room itself goes on the middle dot.', p: 'Both plain crates are needed in the pockets, and the small room counts as a crate. The middle dot (6,3) is against bedrock on its east side.',
      check: c => c.neverEnds(s => s[c.kind('room')[0]] !== c.cell(6, 3)) },
    { h: 'Claude enters a face only when the room is pinned from behind.', p: 'To follow a crate into the east pocket Claude walks west into the small room, so something must be against its west side. The bedrock on the west of the middle room would do it — but a room pushed against that bedrock can never be pushed east again, and its dot is on the east side. The other crate is the pin that works. To enter the west face he walks east, and the middle dot (6,3) has bedrock on its east side: parked there, the room is pinned for free.',
      check: c => { const cl = c.kind('claude')[0], rm = c.kind('room')[0];
        const enterE = (s, a, ns) => { const [x, y] = c.pos(s, cl), [rx, ry] = c.pos(s, rm); return a === 'l' && x === rx + 1 && y === ry && ns[cl] === c.cell(9, 1) && s[cl] !== ns[cl]; };
        const enterW = (s, a, ns) => { const [x, y] = c.pos(s, cl), [rx, ry] = c.pos(s, rm); return a === 'r' && x === rx - 1 && y === ry && ns[cl] === c.cell(0, 2) && s[cl] !== ns[cl]; };
        const pinned = c.always((s, a, ns) => { const [rx, ry] = c.pos(s, rm); if (enterE(s, a, ns)) return rx === 3 || c.kindAt(s, 'crate', rx - 1, ry); if (enterW(s, a, ns)) return rx === 6 || c.kindAt(s, 'crate', rx + 1, ry); return true; });
        const e = c.without((s, a, ns) => enterE(s, a, ns) && c.kindAt(s, 'crate', c.pos(s, rm)[0] - 1, c.pos(s, rm)[1]));
        const west = c.dead(s => c.pos(s, rm)[0] === 3);
        return { ok: pinned.ok && e.ok && west.ok, n: pinned.n + e.n, say: 'on every one of the ' + c.fmt(pinned.edges) + ' possible moves, Claude goes in only when the room has bedrock or a crate behind it; none of the ' + c.fmt(west.hits) + ' reachable positions with the room against the west bedrock can still be won; and forbidding the east entry with a crate as the pin leaves no solution (' + c.fmt(e.n) + ' positions searched)' }; } },
    { h: 'East pocket first, west pocket last.', p: 'Parking the room on its dot is what makes the west entry easy — and once it is there, against bedrock, it never moves again. Everything that needs the room mobile — feeding the east door, and pinning it with a crate so Claude can follow — has to be finished before that.',
      check: c => { const rm = c.kind('room')[0];
        const stay = c.always((s, a, ns) => !(s[rm] === c.cell(6, 3) && c.moved(s, ns, rm)));
        const d = c.dead(s => s[rm] === c.cell(6, 3) && !c.kindAt(s, 'crate', 8, 1));
        return { ok: stay.ok && d.ok, n: d.n, say: 'on every possible move a room that is on its dot stays there; and ' + d.say + ' (the property being: the room is on its dot and the east dot is still empty)' }; } },
    { h: '48 key presses is the least possible.', p: 'A crate through the east door, Claude after it, out again, a crate through the west door, the room onto its dot, Claude after the crate.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 48, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.0 */
K['6.0'] = {
  walk: [
    ['lll', 'Back the outside Claude away to the far end of the corridor. The inside Claude is against his west wall and does not move.'],
    ['r', 'Right: both step east.'],
    ['d', 'Down: only the inside Claude can move. He is now on the door row.'],
    ['rr', 'Right twice: the inside Claude walks to the east door and out of it, into the pocket behind the crate. The outside Claude arrives at the crate\'s west side, exactly one step too late to push it.'],
    ['r', 'Right again: the Claude in the pocket is against bedrock. The crate cannot be pushed, so the outside Claude goes in through the west door — shoving the little crate that was sitting on the doorstep.'],
    ['u', 'Up: the Claude now inside steps off the door row. The one outside cannot move up.'],
    ['llll', 'Left four times: the Claude in the pocket pushes the whole room west onto its dot, with the other Claude riding inside it against the wall.'],
    ['l', 'Left once more: the room is at the end of the corridor and cannot move, so the pusher walks in through the east door.'],
    ['d', 'Down: one Claude returns to the door row behind the little crate; the other drops to the row below.'],
    ['r', 'Right: the first pushes the little crate east. The second is against the wall.'],
    ['u', 'Up: the second, now directly beneath it, pushes it onto the dot.'],
  ],
  steps: [
    { h: 'The Claude outside can only do harm.', p: 'The room-crate has to travel four cells west. The outside Claude is west of it in a corridor one cell wide: all he can do is push it east, into the dead-end pocket, where nothing can ever get behind it.',
      check: c => c.dead(s => c.pos(s, c.kind('room')[0])[0] === 5) },
    { h: 'So a Claude must leave by the east door and push the room from the pocket.', p: 'Leaving through the east door puts you on the cell east of the crate — the pocket — which is the only place it can be pushed west from. The Claude who starts inside is the one who can get there.',
      check: c => c.without((s, a, ns) => a === 'r' && c.kind('claude').some(i => c.pos(s, i)[2] === 1 && c.pos(ns, i)[2] === 0)) },
    { h: 'The Claude outside has to back off first.', p: 'The inside Claude needs three RIGHTs to get out: two steps and the exit. The outside Claude hears every one of them, and if he is touching the crate while the pocket is still empty he pushes it in (step 1). He starts right beside it, so he must retreat before those RIGHTs are spent. The far end of the corridor makes the count exact: three LEFTs, which cost the inside Claude nothing because he is against his own west wall.',
      check: c => { const O = c.thing(3, 0); const r = c.without((s, a, ns) => c.pos(ns, O)[2] === 0 && c.pos(ns, O)[0] <= 1); r.say = 'with the outside Claude kept off the two westmost cells of the corridor, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution'; return r; } },
    { h: 'Now the outside Claude is in the way, and must go inside.', p: 'The corridor is one Claude wide and the room has to pass along all of it. The only place for him to go is into the room, and the only moment its west door will take him is when the room cannot move: with the other Claude standing in the pocket behind it. Going in shoves the little crate off the doorstep to the middle of the room.',
      check: c => { const cls = c.kind('claude'), cr = c.kind('crate')[0];
        const a = c.without((s, a, ns) => a === 'r' && cls.some(i => c.pos(s, i)[2] === 0 && c.pos(ns, i)[2] === 1) && cls.some(i => s[i] === c.cell(5, 0)));
        const b = c.without((s, a, ns) => s[cr] === c.cell(0, 1, 1) && ns[cr] === c.cell(1, 1, 1) && cls.some(i => c.pos(s, i)[2] === 0 && c.pos(ns, i)[2] === 1));
        return { ok: a.ok && b.ok, n: a.n + b.n, say: 'forbidding a Claude from entering the west door while the other stands in the pocket leaves no solution (' + c.fmt(a.n) + ' positions searched); the same if the entry may not shove the crate off the doorstep (' + c.fmt(b.n) + ')' }; } },
    { h: 'He rides inside while the room is pushed — and must not be on the doorstep.', p: 'Every LEFT that pushes the room is also a LEFT for the Claude inside it. If he is standing on the west doorstep he walks straight back out into the corridor, in front of the room. One step up first, and every LEFT after that is a bump against his own wall.',
      check: c => { const O = c.thing(3, 0), rm = c.kind('room')[0], cls = c.kind('claude');
        const ride = c.without((s, a, ns) => a === 'l' && c.moved(s, ns, rm) && s[rm] === c.L.init[rm] && c.pos(s, O)[2] === 1);
        const out = c.always((s, a, ns) => { if (!(a === 'l' && c.moved(s, ns, rm))) return true; const nx = c.pos(ns, rm)[0]; return cls.every(i => s[i] !== c.cell(0, 1, 1) || c.pos(ns, i)[2] === 0 || nx === 0 || c.at(s, nx - 1, 0, 0).length > 0); });
        return { ok: ride.ok && out.ok, n: ride.n, say: 'forbidding the first westward push of the room while the other Claude is inside it leaves no solution (' + c.fmt(ride.n) + ' positions searched); and on every possible move, a Claude on the west doorstep when the room is pushed west ends up outside it (unless the cell he would step onto is taken, or is the end of the corridor)' }; } },
    { h: 'The little crate: one push east, one push up.', p: 'It is in the middle of the room now, and its dot is the top-east corner: push it east from the doorstep, then up from the cell below it, (2,2). The bedrock block at (1,2) keeps a Claude who has just pushed it east from walking round to (2,2). The other Claude solves that. With the room parked at the end of the corridor it can no longer move, so the pusher walks in through the east door, arrives on (2,1), and one step down is standing exactly where the second push is made from. They push one each: 17 key presses, the least possible. (One Claude can do both pushes alone by sending the crate out of the east door and back in again. That takes 18.)',
      check: c => { const cr = c.kind('crate')[0], cls = c.kind('claude'); const r = c.shortest();
        const up = c.without((s, a, ns) => s[cr] === c.cell(2, 1, 1) && ns[cr] === c.cell(2, 0, 1));
        const alt = c.reachable(s => c.E.won(c.L, s) && cls.some(i => c.pos(s, i)[2] === 0));
        return { ok: r.solved && r.path.length === 17 && up.ok && alt.ok && alt.path.length === 18, n: r.n + up.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 17 is the shortest; every solution pushes the crate up from (2,1) onto its dot; and the shortest solution that ends with a Claude outside the room takes 18' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.1 */
K['6.1'] = {
  walk: [
    ['urrrrrrr', 'Out of the west pocket along the upper corridor, pushing the first crate east ahead of you.'],
    ['u', 'Under the loose word: push KEEP up into the top row. CLAUDE IS KEEP.'],
    ['dr', 'Back down and give the crate one more push east, clearing the top of the doorway.'],
    ['dd', 'Push the doorway crate down into the stub at the very bottom. It is wrecked, and the way south is open.'],
    ['llll', 'Walk west along the lower corridor and stop beside the third crate, on its east side — not on any cell a crate started on.'],
    ['x', 'Restart. All three crates and the word KEEP go back where they began. Claude does not.'],
    ['ll', 'He is east of the third crate: push it west onto its dot.'],
    ['rrrrrruu', 'Back east along the lower corridor. The doorway crate is home again, above you: push it up twice onto the top dot.'],
    ['llllll', 'You are in the upper corridor, east of the first crate: push it west onto its dot.'],
  ],
  steps: [
    { h: 'Every crate needs to be pushed from the side you cannot reach.', p: 'Claude starts in the west pocket. Two crates plug the two corridors and want to come west, toward him; the third stands in the doorway between the corridors and wants to go up. Each has to be pushed from its far side. Going along the top means shoving the upper crate ahead of you to the east end, where it can never come back; going along the bottom does the same to the lower crate; and the doorway crate can only be cleared by pushing it down a dead-end stub. Whatever you do to get behind one crate ruins another.',
      check: c => c.without((s, a) => a === 'x') },
    { h: 'A restart would fix the crates — and put Claude back in the pocket.', p: 'Unless he is KEEP. The words CLAUDE IS sit in the top row with a gap after them, and KEEP lies loose one row down. Pushed up from below, it completes CLAUDE IS KEEP.',
      check: c => c.without((s, a) => a === 'x' && c.has(s, 'CLAUDE', 'KEEP')) },
    { h: 'The useful place to be standing is the lower corridor.', p: 'After the restart the lower-corridor crate is back at (3,4) and wants pushing west, and the doorway crate is back at (8,3) and wants pushing up from below. Both are served from the lower corridor, and the only way into it without losing the lower crate is to sacrifice the doorway crate down the stub — which the restart then undoes.',
      check: c => c.without((s, a) => a === 'x' && c.has(s, 'CLAUDE', 'KEEP') && (() => { const [x, y] = c.pos(s, c.kind('claude')[0]); return (y === 4 && x >= 4) || (x === 8 && y >= 3); })()) },
    { h: 'A restart is refused if you are standing where something has to come back.', p: 'Two solid things cannot share a cell, so do not stop on a crate\'s starting cell.',
      check: c => { let s = c.L.init; for (const a of 'urrrrrrrudrddlllll') s = c.E.step(c.L, s, a); const cl = c.kind('claude')[0];
        const onStart = s[cl] === c.cell(3, 4) && c.has(s, 'CLAUDE', 'KEEP'), refused = c.E.step(c.L, s, 'x') === null;
        const g = c.always((s, a, ns) => a !== 'x' || c.kind('crate').every(i => ns[i] !== ns[cl]));
        return { ok: onStart && refused && g.ok, n: g.n, say: 'walk one step further west in the solution, onto the lower crate\'s starting cell (3,4), and the engine refuses the restart; and across all ' + c.fmt(g.n) + ' reachable positions no restart ever leaves Claude sharing a cell with a crate' }; } },
    { h: 'One restart is enough, and 34 key presses is the least possible.', p: 'The word KEEP goes home with everything else, so the rule lasts for exactly one restart. That is all it needs to.',
      check: c => { const f = c.fewest((s, a) => a === 'x', 1), r = c.shortest(); return { ok: f.ok && r.solved && r.path.length === 34, n: r.n + f.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ ∞ */
K['∞'] = {
  walk: [
    ['dd', 'Step off the seat and out through the floor of the little room. You appear below it, in the corridor.'],
    ['uulll', 'Walk up through the room-crate — it has no rule, so it is a ghost — and west along the top of the desk, pushing the word PUSH one cell west out of your way.'],
    ['dllddrr', 'Down and round the bottom of the fallen sentence CLAUDE IS YOU.'],
    ['u', 'Push its IS up one row.'],
    ['dru', 'Step to the next column and push its YOU up.'],
    ['u', 'And up again, into the top row of the desk.'],
    ['ll', 'Push IS west twice, to the column under the first empty title cell.'],
    ['dl', 'Step down — nudging the spare CLAUDE out of the way — and west, to get beneath IS.'],
    ['uu', 'Push IS up twice into the title: CLAUDE \'S QUEST IS.'],
    ['drrul', 'Come back round and push PUSH one more cell west, clearing the row YOU has to travel.'],
    ['x', 'YOU is against bedrock and can only be pushed from its east side, which you cannot walk to. Restart: Claude is back on the seat. The words stay exactly where they are.'],
    ['dduulll', 'Out through the floor again, up through the ghost, and west — this time arriving on the east side of YOU, pushing it two cells along the row.'],
    ['dlu', 'Round beneath it and push it up into the title. CLAUDE \'S QUEST IS YOU.'],
    ['x', 'The room is solid now and moves when you do, so you cannot simply walk back to its door. Restart: Claude is on the seat, the room is at the head of the corridor, and the title still reads.'],
    ['dl', 'Down and left: the room takes one step down the corridor; inside, Claude steps off the door column so he does not fall out of the floor.'],
    ['ddd', 'Three more down: the room reaches the bottom of the corridor. Claude is already against his floor.'],
    ['rr', 'Right twice: the room slides onto the OUTBOX. Inside, Claude takes one step and is stopped by the corner block.'],
    ['u', 'Up: the room is under bedrock and stays on the OUTBOX. Claude steps up onto the seat. Shipped.'],
  ],
  steps: [
    { h: 'Read what fell.', p: 'The top row of the big room is the title, as words: CLAUDE \'S QUEST, then two empty cells. The crate you start inside is labelled QUEST. The outlined square at the bottom right wants QUEST; the one under you wants CLAUDE. The top row of the little room spells CLAUDE IS YOU, which is why the keys still work.',
      check: c => { const z = c.E.sentences(c.L, c.L.init); return { ok: z.filter(q => q.noun === 'CLAUDE' && q.prop === 'YOU').length === 2 && !z.some(q => q.noun === 'QUEST') && !c.has(c.L.init, 'QUEST', 'PUSH') && !c.has(c.L.init, 'QUEST', 'YOU'), n: 1, say: 'at the start CLAUDE IS YOU is spelled twice and no sentence mentions QUEST' }; } },
    { h: 'QUEST has no rule, so nothing can move it.', p: 'A thing with no YOU, PUSH or STOP is a ghost: Claude walks straight through the crate he came out of. The sentence it needs can only be finished in the two empty title cells, QUEST IS ___, and those cells can only be entered from below.',
      check: c => { const title = [c.thing(0, 0), c.thing(1, 0), c.thing(2, 0)];
        const fixed = c.always((s, a, ns) => title.every(i => !c.moved(s, ns, i)));
        const need = c.without((s, a, ns) => c.has(ns, 'QUEST', 'YOU') || c.has(ns, 'QUEST', 'PUSH'));
        return { ok: fixed.ok && need.ok, n: fixed.n + need.n, say: 'the three title words never move on any of the ' + c.fmt(fixed.edges) + ' possible moves; and with QUEST IS YOU and QUEST IS PUSH both forbidden there is no solution (' + c.fmt(need.n) + ' positions searched)' }; } },
    { h: 'QUEST IS PUSH is a trap.', p: 'The loose word PUSH is right there, and it does fit. But the OUTBOX is round a corner at the bottom of a corridor one cell wide, and — as in stage 4.2 — a pushed crate cannot turn that corner. The room has to walk there itself.',
      check: c => { const live = c.reachable(s => c.has(s, 'QUEST', 'PUSH')), need = c.without((s, a, ns) => c.has(ns, 'QUEST', 'YOU'));
        return { ok: live.ok && need.ok, n: need.n, say: 'QUEST IS PUSH can be spelled (in ' + live.path.length + ' inputs), but with QUEST IS YOU forbidden an exhaustive search of ' + c.fmt(need.n) + ' positions finds no solution' }; } },
    { h: 'So take IS and YOU from the fallen sentence. It is safe to break.', p: 'The copy of CLAUDE IS YOU inside the little room is a full row of three words wall to wall: nothing can ever push any of them. Claude is YOU for the whole stage no matter what happens on the desk.',
      check: c => { const inner = c.L.ents.filter(e => e.kind === 'tok' && c.L.cr[c.L.init[e.i]] === 1).map(e => e.i);
        const r = c.always((s, a, ns) => c.has(ns, 'CLAUDE', 'YOU') && inner.every(i => !c.moved(s, ns, i)));
        r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves between the ' + c.fmt(r.n) + ' reachable positions, the three words inside the little room stay where they are and Claude is YOU afterwards'; return r; } },
    { h: 'YOU can only be pushed west from the top row of the desk — and from the far side.', p: 'It lies against bedrock on its east side, so there is nowhere to stand to push it west where it is, nor one row up, nor one row down. Only in the desk\'s top row is there a cell east of it, (7,1) — and with YOU sitting at (6,1) that cell can be walked to only from the corridor, through the ghost. Having pushed YOU up there from below, Claude is on the wrong side of it.',
      check: c => { const y = c.thing(6, 3), cl = c.kind('claude')[0];
        const a = c.always((s, a, ns) => !(c.moved(s, ns, y) && c.pos(s, y)[0] === 6 && (a === 'l' || a === 'r')) || c.pos(s, y)[1] === 1);
        const b = c.always((s, a, ns) => !(s[y] === c.cell(6, 1) && ns[y] === c.cell(6, 1) && ns[cl] === c.cell(7, 1) && s[cl] !== ns[cl]) || s[cl] === c.cell(8, 1));
        return { ok: a.ok && b.ok, n: a.n, say: 'on every one of the ' + c.fmt(a.edges) + ' possible moves: YOU leaves column 6 sideways only from row 1, and while it sits at (6,1) Claude steps onto (7,1) only from (8,1)' }; } },
    { h: 'The restart key is a way to travel.', p: 'The words that fell from the interface never did reset with the rest: restart, and Claude is back on the seat while every word stays where it was pushed. That is the only way to get east of YOU. No solution exists without at least one restart.',
      check: c => c.fewest((s, a) => a === 'x', 1) },
    { h: 'Once the title reads CLAUDE \'S QUEST IS YOU, the room walks when you do.', p: 'It moves on every key, so you cannot simply stroll back to its door: it keeps the same distance. The quick way aboard is the restart key again — Claude returns to the seat, the room to the head of the corridor, and the title stays. (There is a slower way with no second restart: walk the room up onto the desk, pin it under the bedrock ceiling and step up into its door from beneath. The shortest such solution is 63 key presses.)',
      check: c => { const r = require('./solve.js').solve(c.L, { max: 3e7, flags0: 0, flag: (f, s, a) => a === 'x' ? f + 1 : f, forbid: (s, a, ns, f) => a === 'x' && f >= 1 }); return { ok: r.solved && r.path.length === 63, n: r.n, say: 'with a single restart allowed the shortest solution is 63 inputs (' + c.fmt(r.n) + ' positions searched)' }; } },
    { h: 'Riding it: stay off the door, and let the walls hold you.', p: 'Inside, Claude moves on the same keys as the room. If he is on the door column when the room goes down, he walks out of the floor. One step west first, and every DOWN after that is a bump for him. The corner block inside stops the second RIGHT from carrying him past the door column, and the last UP moves only him: the room is under bedrock on the OUTBOX.',
      check: c => { const cl = c.kind('claude')[0], rm = c.kind('room')[0], L = c.L;
        // the position just after the second restart of the solution, then DOWN, DOWN without stepping aside
        let s = L.init; for (const a of 'dduullldllddrrudruulldluudrrulxdduullldlux') s = c.E.step(L, s, a);
        const start = s[cl] === c.cell(1, 2, 1) && s[rm] === c.cell(8, 2) && c.has(s, 'QUEST', 'YOU');
        const d1 = c.E.step(L, s, 'd'), d2 = c.E.step(L, d1, 'd');
        const fell = d1[cl] === c.cell(1, 3, 1) && d2[cl] === c.cell(8, 5) && d2[rm] === c.cell(8, 4);
        const hold = c.without((s, a, ns) => a !== 'x' && c.moved(s, ns, rm) && !c.moved(s, ns, cl) && c.pos(s, cl)[2] === 1);
        return { ok: start && fell && hold.ok, n: hold.n, say: 'replayed on the engine: after the second restart, DOWN DOWN without the step west drops Claude out of the bottom of the room and into the corridor beneath it; and forbidding keys that move the room while a wall holds Claude still inside it leaves no solution (' + c.fmt(hold.n) + ' positions searched)' }; } },
    { h: 'Fifty key presses is the least possible.', p: 'Two words carried to the title, two restarts, and eight keys to ship.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 50, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = K;
