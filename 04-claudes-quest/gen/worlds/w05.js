// Version 5 — DESCEND.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '5.0', name: 'Level one, again', note: 'Every crate is a warehouse. Some of them you have seen before.',
    rules: CLASSIC, rooms: [
      { map: [
        '        ',
        '@ 1  $  ',
        '        ',
        '   .  . '] },
      { map: ['  $ .'], doors: { l: 0 }, style: 'ascii', label: 'v1.0' }] },

  { id: '5.1', name: 'Trading places', note: 'The crate has a tenant. The corridor is one Claude wide.',
    rules: CLASSIC, rooms: [
      { map: ['.  @1 '] },
      { map: [
        '@ .',
        '$  ',
        ' = '], doors: { l: 1, r: 1 }, label: 'annex' }] },

  { id: '5.2', name: 'Self-hosting', note: 'The crate cannot sit where its own rule needs to be.',
    rules: [YOU], rooms: [
      { map: [
        '      ',
        '  P   ',
        'BI.1 @',
        '==S   ',
        '==    '] },
      { map: ['BI  '], doors: { r: 0 }, label: 'config' }] },

  { id: '5.3', name: 'Return to sender', note: 'KEEP means it stays where it is. Where is that, exactly?',
    rules: LEARN, reset: true, rooms: [
      { map: [
        ' @ ==',
        '  1o=',
        '*====',
        '  &  ',
        '     '] },
      { map: ['   ', '   '], doors: { u: 1, r: 0 }, label: 'hold' }] },

  { id: '5.4', name: 'Strange loop', note: 'The small copy is this room. The doors lead out to wherever it is.',
    rules: CLASSIC, rooms: [{ map: [
      '=.=    =  ',
      '  = $0 =. ',
      '  = $@ =  ',
      '  =   .= ='], doors: { l: 2, r: 1 } }] },
];

const K = {};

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

/* ------------------------------------------------------------------ 5.2 */
K['5.2'] = {
  walk: [
    ['uulllldr', 'Round the top to the west side of PUSH, and push it one cell east.'],
    ['urd', 'Over it, and push it down onto the windowed crate. With no CRATE rule at all the crate is a ghost: the word simply shares its cell.'],
    ['ldr', 'Down onto the dot, and push PUSH on east off the crate. You walk onto the ghost crate behind it.'],
    ['ddlu', 'Round below STOP and push it up into the slot: CRATE IS STOP. The crate is solid now, and nothing can move it.'],
    ['rrru', 'Round to the east of PUSH.'],
    ['l', 'Push PUSH west into the crate. A shoved word that meets a door goes through it: it lands on the doorstep inside, one cell short of the sentence.'],
    ['l', 'Walk in after it. The crate is STOP, so you go in through the door, and shove PUSH one cell further: CRATE IS PUSH reads inside the crate, and holds everywhere.'],
    ['r', 'Out again, to the east side of the crate.'],
    ['ulld', 'Over the top and push STOP down out of the slot. CRATE IS STOP is gone; CRATE IS PUSH, inside, stays.'],
    ['urrdl', 'Back round to the east side and push the crate west onto its dot.'],
  ],
  steps: [
    { h: 'The dot is the empty slot at the end of CRATE IS, and those two words never move.', p: 'CRATE and IS sit on bedrock with the edge of the room behind them: there is nowhere to stand to push either one. So any word that finishes CRATE IS on the floor is standing on the dot.',
      check: c => { const Bo = c.thing(0, 2), Io = c.thing(1, 2); return c.always((s, a, ns) => !c.moved(s, ns, Bo) && !c.moved(s, ns, Io)); } },
    { h: 'So the rule that moves the crate cannot be written on the floor. It has to be written inside the crate.', p: 'CRATE IS PUSH on the floor puts PUSH on the dot, where the crate has to go, and a pushed crate cannot shove a word out of the way. Through the window there is a second CRATE IS with two empty cells after it — and a sentence inside a room holds everywhere, for the room\'s own crate as much as any other.',
      check: c => { const R = c.kind('room')[0]; const inner = s => c.E.sentences(c.L, s).some(z => z.noun === 'CRATE' && z.prop === 'PUSH' && c.room(s, z.ids[0]) === 1);
        const home = c.always((s, a, ns) => !(c.moved(s, ns, R) && ns[R] === c.cell(2, 2)) || inner(s)), need = c.without((s, a, ns) => inner(ns));
        return { ok: home.ok && need.ok, n: need.n, say: 'on every one of the ' + c.fmt(home.edges) + ' possible moves, the crate is pushed onto its dot only while CRATE IS PUSH reads inside it; and forbidding that sentence inside leaves no solution (' + c.fmt(need.n) + ' positions searched)' }; } },
    { h: 'To post a word into the crate it must be solid and immovable: write CRATE IS STOP.', p: 'With no CRATE rule the crate is a ghost: you and the words walk across it, never in through its door. CRATE IS PUSH would make it solid, but PUSH is the word that has to go inside. STOP, pushed up into the slot, turns the crate into a building: a word shoved at its door goes in.',
      check: c => { const P = c.word('PUSH')[0]; return c.without((s, a, ns) => c.room(s, P) === 0 && c.room(ns, P) === 1 && c.has(s, 'CRATE', 'STOP')); } },
    { h: 'PUSH lands on the doorstep: walk in after it.', p: 'A shoved word stops on the first cell inside, one short of the sentence, and a shoved word never shoves another. You can go in yourself, because the crate is STOP: walking into its door takes you inside and shoves PUSH the last cell.',
      check: c => { const cl = c.kind('claude')[0]; return c.without((s, a, ns) => c.room(s, cl) === 0 && c.room(ns, cl) === 1); } },
    { h: 'Then take STOP out of the slot and push the crate home. 34 key presses is the least possible.', p: 'Leave by the door you came in, push STOP back down, and push the crate west from its east side.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 34, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 5.3 */
K['5.3'] = {
  walk: [
    ['dldd', 'Push the crate in the left column down off its dot, into the corner. Nothing can ever bring it back up. A restart will.'],
    ['uuurrd', 'Back up, along the top, and walk down into the room-crate. It has bedrock under it and cannot move, so you go in through its top door.'],
    ['rr', 'Across the hold and out of its east door, into the sealed pocket beside it, onto the disk\'s dot.'],
    ['ll', 'From the pocket, push the room-crate west out of its alcove, against the edge.'],
    ['uldd', 'Round its top and push it down the left column until it sits on the crate.'],
    ['drr', 'It cannot go further, so walking down into it takes you in again; leave by the east door, into the bottom corridor.'],
    ['drru', 'Round under the disk to its east side.'],
    ['ll', 'Push the disk west into the hold. It goes in through the east door and stops on the doorstep.'],
    ['x', 'Restart. Everything that is not KEEP goes home: the crate onto its dot, the room-crate into its alcove. The disk stays exactly where it is — on the doorstep of the hold, which is now back beside the pocket.'],
    ['rdr', 'In through the top door once more, and push the disk out of the east door onto its dot.'],
  ],
  steps: [
    { h: 'The disk\'s dot is sealed in a pocket, and the only way in is out of the hold\'s east door.', p: 'Bedrock on three sides of the pocket, the room-crate on the fourth. Nothing pushed across the floor can get in. Something that leaves the hold by its east door, while the room-crate is at home, steps out onto the dot.',
      check: c => { const D = c.kind('disk')[0]; return c.always((s, a, ns) => !(ns[D] === c.cell(3, 1) && s[D] !== ns[D]) || c.room(s, D) === 1); } },
    { h: 'Pushing can get the disk into the hold, but never the hold home with the disk in it.', p: 'The disk can only move along its own row: with bedrock right above it, it can be pushed neither up nor down. The room-crate can only reach that row down the left-hand column, and once it is down there nothing can push it back up.',
      check: c => { const D = c.kind('disk')[0], R = c.kind('room')[0]; const r = c.unreachable(s => c.room(s, D) === 1 && s[R] === c.L.init[R], { forbid: (s, a) => a === 'x' }); r.say = 'with the restart key unused, ' + r.say.replace('no such position occurs anywhere among', 'none of') + ' has the disk in the hold with the hold at home'; return r; } },
    { h: 'A restart takes the hold home — with the disk inside it, because the disk is KEEP.', p: 'Restart puts back everything that is not KEEP, so the room-crate goes back to its alcove. The disk stays exactly where it is: on its cell inside the hold. And the hold is wherever its crate is.',
      check: c => { const D = c.kind('disk')[0]; const r = c.without((s, a) => a === 'x' && c.room(s, D) === 1), f = c.fewest((s, a) => a === 'x', 1);
        return { ok: r.ok && f.ok, n: r.n + f.n, say: 'forbidding a restart with the disk in the hold leaves no solution (' + c.fmt(r.n) + ' positions searched); and one restart is enough' }; } },
    { h: 'The room-crate leaves its alcove only pushed west from the pocket, and you get into the pocket by walking through it.', p: 'Bedrock under it, the pocket beside it: walking down into it does not move it, it takes you in through the top door, and the east door lets you out into the pocket. Pushing it east from the alcove would bury it in the pocket, and only a restart could dig it out.',
      check: c => { const cl = c.kind('claude')[0], R = c.kind('room')[0]; const a = c.without((s, a, ns) => c.room(s, cl) === 1 && ns[cl] === c.cell(3, 1)), b = c.dead(s => s[R] === c.cell(3, 1), true);
        return { ok: a.ok && b.ok, n: a.n, say: 'forbidding Claude to leave the hold into the pocket leaves no solution (' + c.fmt(a.n) + ' positions searched); and ' + b.say + ' (the property being: the room-crate is in the pocket)' }; } },
    { h: 'The crate in the left column has to be sacrificed to the corner, and then the hold stops on top of it: go through the hold to reach the disk.', p: 'The left column is the only way down and the crate can only go down it. With the crate in the corner the room-crate stops a row short, blocking the corridor\'s only entrance — but it cannot move, so walking into it takes you in, and its east door lets you out into the corridor. The restart puts the crate back on its dot.',
      check: c => { const cl = c.kind('claude')[0], C = c.kind('crate')[0]; const a = c.without((s, a, ns) => a !== 'x' && c.moved(s, ns, C)), b = c.without((s, a, ns) => c.room(s, cl) === 1 && c.room(ns, cl) === 0 && c.pos(ns, cl)[1] === 3);
        return { ok: a.ok && b.ok, n: a.n + b.n, say: 'forbidding any push of the crate leaves no solution (' + c.fmt(a.n) + ' positions searched); the same for leaving the hold into the corridor (' + c.fmt(b.n) + ')' }; } },
    { h: '31 key presses is the least possible.', p: 'Crate into the corner, through the hold into the pocket, hold down the column, through it again, disk in, restart, disk out.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 31, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 5.4 */
K['5.4'] = {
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

module.exports = { version: 5, stages, key: K };
