// Version 8 — QUOTA.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '8.0', name: 'Metered', note: 'Shoves are metered. Walking is free.',
    rules: CLASSIC, rooms: [{ map: [
      '    #',
      '   $@',
      '  #  ',
      '    .'], quota: [[3, 1, 3]] }] },

  { id: '8.1', name: 'Countdown', note: 'You slide. The crates do not, and each takes only so many shoves.',
    rules: plus(CLASSIC, [['CLAUDE', 'SLIP']]), rooms: [{ map: [
      '    # @   ',
      '          ',
      ' $  .$ .$.'], quota: [[1, 2, 3], [5, 2, 2], [8, 2, 1]] }] },

  { id: '8.2', name: 'Running on empty', note: 'To get a crate out of the pipe, push the pipe.',
    rules: CLASSIC, rooms: [
      { map: [
        '       ',
        ' @   1 ',
        '       ',
        '.  $   '], quota: [[5, 1, 6], [3, 3, 2]] },
      { map: [' '], doors: { l: 0, r: 0 }, label: 'pipe' }] },

  { id: '8.3', name: 'Lifetime limit', note: 'The disk gets one shove. Not one per restart. One.',
    rules: LEARN, reset: true, rooms: [{ map: [
      ' . $ ',
      ' @#  ',
      '  & $',
      '   #.'], quota: [[3, 0, 2], [2, 2, 1], [4, 2, 1]] }] },

  { id: '8.4', name: 'Walking papers', note: 'The crates have no shoves left. Walking was never metered.',
    rules: [PUSH, STOP], rooms: [{ map: [
      ' .     ',
      'CIY    ',
      'BI.   @',
      '    $  ',
      '       ',
      ' $  #.$'], quota: [[2, 1, 2], [1, 5, 0], [4, 3, 0], [6, 5, 0]] }] },
];

const K = {};

/* ---- helpers for the checks */
const noQuota = t => t.rooms.forEach(r => { delete r.quota; });
const pushedThing = (c, i) => (s, a, ns, ev) => c.pushed(s, a, ns, ev).includes(i);
const lengthIs = (c, n) => { const r = c.shortest(); return { ok: !!r.solved && r.path.length === n, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: the shortest solution has ' + (r.path || '').length + ' inputs' }; };

/* ------------------------------------------------------------------ 8.0 */
K['8.0'] = {
  walk: [
    ['ddllluuurr', 'Leave the crate alone. Walk down, along the bottom, up the west side and along the top until you stand directly above it.'],
    ['dd', 'Push it down twice. It is now in the dot\'s row, one cell west of it, with one shove left.'],
    ['ullddrr', 'Walk round the wall stub to its west side and push it east onto the dot.'],
  ],
  steps: [
    { h: 'Three shoves, and the dot is exactly three cells away: every shove has to bring the crate closer.', p: 'The crate shows 3 left. Its dot is one column east and two rows south of it. A shove in any other direction is one it cannot spare: a crate further from its dot than it has shoves left can never get home.',
      check: c => { const k = c.kind('crate')[0]; return c.dead(s => { const [x, y] = c.pos(s, k); return Math.abs(x - 4) + Math.abs(y - 3) > c.quota(s, k); }); } },
    { h: 'Its route is fixed: down, down, then east.', p: 'Pushed east first, it sits under the wall at the top and can never be pushed down. Pushed down once and then east, it needs Claude on (2,2), which is wall too.',
      check: c => { const k = c.kind('crate')[0]; return c.dead(s => c.is(s, k, 4, 1) || c.is(s, k, 4, 2)); } },
    { h: 'So the first shove is made from above the crate, and the only way up there is the long way round.', p: 'Claude starts east of the crate. The short way to its top side goes through it, and that shove would be wasted. Walk round by the south and the west instead: the walking costs nothing.',
      check: c => { const cl = c.kind('claude')[0]; return c.before((s, a, ns, ev) => c.pushed(s, a, ns, ev).length > 0, (s, a, ns) => c.is(ns, cl, 3, 0)); } },
    { h: '19 inputs is the least possible. Without the quota it would be 11.', p: 'The short route shoves the crate west twice and fetches it back round the wall stub. That costs seven shoves; it has three.',
      check: c => { const r = lengthIs(c, 19), v = c.variant(noQuota).shortest(); return { ok: r.ok && v.solved && v.path.length === 11, n: r.n + v.n, say: r.say + '; with the quota lifted the shortest is ' + (v.path || '').length + ' inputs (' + c.fmt(v.n) + ' positions)' }; } },
  ],
};

/* ------------------------------------------------------------------ 8.1 */
K['8.1'] = {
  walk: [
    ['dr', 'Slide down to the bottom row between the 2 and the 1, then east: the 1 takes one shove onto the last dot, and you stop behind it.'],
    ['uld', 'Up, west along the top against the pillar, and down onto the 2 — it cannot go down, so you stop on top of it.'],
    ['lurd', 'West, up, east along the top to the other side of the pillar, and down to the bottom row, two cells west of the 2.'],
    ['r', 'East: the 2 takes two shoves and stops on its dot, where the 1 was launched from. So do you, right behind it.'],
    ['urdl', 'Up, east, down onto the spent 1, and west along the middle row to the west wall.'],
    ['dr', 'Down to the bottom row and east: the 3 takes three shoves and stops on the first dot.'],
  ],
  steps: [
    { h: 'Sliding into a crate, you shove it once per cell until it is spent, and then you both stop.', p: 'CLAUDE IS SLIP repeats the whole step, shove included, every cell. When the crate has no shoves left the next one is refused (429) and the slide ends right behind it. On the open bottom row nothing else can stop a crate short of the end wall.',
      check: c => { const v = c.variant(noQuota).shortest(), w = c.without(c.on('denied')); return { ok: !v.solved && !v.capped && w.ok, n: v.n + w.n, say: 'with the quotas lifted there is no solution at all (' + c.fmt(v.n) + ' positions searched); with every move in which a quota refuses a shove forbidden, there is none either (' + c.fmt(w.n) + ')' }; } },
    { h: 'So each crate travels exactly its number, eastward: the 3 to the dot three cells on, the 2 to the next, the 1 to the last.', p: 'The 3 is three cells from the first dot, the 2 two from the second, the 1 one from the third. A crate shoved the other way, or short of its dot, can never make up the difference.',
      check: c => { const A = c.thing(1, 2), B = c.thing(5, 2), C = c.thing(8, 2); return c.neverEnds(s => !(c.is(s, A, 4, 2) && c.is(s, B, 7, 2) && c.is(s, C, 9, 2))); } },
    { h: 'Each crate lands on the cell you must stand on to launch the next one east of it. Launch them east to west: the 1, then the 2, then the 3.', p: 'The 3 lands where the 2 is launched from; the 2 lands where the 1 is launched from. A crate that is in the way of a launch can never be moved again.',
      check: c => { const A = c.thing(1, 2), B = c.thing(5, 2), C = c.thing(8, 2); const x = c.before(pushedThing(c, B), pushedThing(c, C)), y = c.before(pushedThing(c, A), pushedThing(c, B));
        return { ok: x.ok && y.ok, n: x.n + y.n, say: 'every solution shoves the 1 before the 2 has moved, and the 2 before the 3 has moved: with either shove forbidden until the other crate has gone, there is no solution (' + c.fmt(x.n) + ' and ' + c.fmt(y.n) + ' positions searched)' }; } },
    { h: '16 inputs is the least possible.', p: 'Three launches, and the slides that line you up for them.', check: c => lengthIs(c, 16) },
  ],
};

/* ------------------------------------------------------------------ 8.2 */
K['8.2'] = {
  walk: [
    ['urrrrd', 'Over the top of the pipe and push it down a row.'],
    ['rdlll', 'Round to its east side and push it three cells west.'],
    ['uld', 'Over the top and push it down onto the bottom row, right beside the crate.'],
    ['rrdl', 'Round to the crate\'s east side and push it west. It goes in through the pipe\'s east door and sits inside.'],
    ['l', 'Push the pipe, crate and all, one cell west. That was its sixth and last shove.'],
    ['l', 'Push again. The pipe cannot move, so Claude walks in at its east door — and the crate in there is shoved straight out of the west door, onto the dot.'],
  ],
  steps: [
    { h: 'The crate cannot walk home. It has two shoves and the dot is three cells away, so it has to ride in the pipe.', p: 'A crate inside a room-crate moves with it without being shoved. The pipe has doors east and west, and a crate shoved at a door goes in.',
      check: c => { const k = c.kind('crate')[0]; return c.without((s, a, ns) => c.room(s, k) === 0 && c.room(ns, k) === 1); } },
    { h: 'The pipe cannot be the crate on the dot: the dot is seven cells from it and it has six shoves.', p: 'A room-crate counts as a crate, but this one runs out one short.',
      check: c => c.unreachable(s => c.is(s, c.kind('room')[0], 0, 3)) },
    { h: 'The crate leaves by the far door only when Claude walks into the pipe, and the pipe only lets him in when it cannot move. Pinned against something, it has that something on the far side, blocking the crate — so it has to be out of shoves.', p: 'Walking into a room-crate pushes it if it can be pushed. A spent one cannot, so you go in instead, and whatever is in the doorway is shoved through.',
      check: c => { const k = c.kind('crate')[0], R = c.kind('room')[0];
        const a = c.always((s, x, ns) => !(c.room(s, k) === 1 && c.room(ns, k) === 0) || c.quota(s, R) === 0), b = c.without(c.on('denied'));
        return { ok: a.ok && b.ok, n: a.n + b.n, say: 'on every one of the ' + c.fmt(a.edges) + ' possible moves, the crate comes out of the pipe only if the pipe has no shoves left; and forbidding every refused shove leaves no solution (' + c.fmt(b.n) + ' positions searched)' }; } },
    { h: 'So all six of the pipe\'s shoves go west or south, and it ends on (1,3), next to the dot, picking the crate up on the way.', p: 'The crate pops out one cell beyond the pipe, so the pipe has to finish on (1,3) — four cells west and two south of where it starts: exactly six. The crate is on the bottom row, so the pipe can pass right beside it.',
      check: c => { const R = c.kind('room')[0]; const e = c.neverEnds(s => !c.is(s, R, 1, 3)), d = c.dead(s => { const [x, y] = c.pos(s, R); return Math.abs(x - 1) + Math.abs(y - 3) > c.quota(s, R); });
        return { ok: e.ok && d.ok, n: e.n + d.n, say: e.say + '; and ' + d.say }; } },
    { h: '20 inputs is the least possible.', p: 'Fetch, load, one last shove, and one push that the pipe refuses.', check: c => lengthIs(c, 20) },
  ],
};

/* ------------------------------------------------------------------ 8.3 */
K['8.3'] = {
  walk: [
    ['urr', 'Up and east, and shove the top crate east into the corner. That spoils it, but it opens the way round to the far side of the disk.'],
    ['ddl', 'Down the east side and shove the disk west, out of the gap. That was its only shove, ever.'],
    ['x', 'Restart. Claude and both crates come back as they started, with all their shoves. The disk does not: it stays out of the gap, spent.'],
    ['lddrr', 'Round by the west and the south to the foot of the gap.'],
    ['urur', 'Up through the gap where the disk was, and round to the top of the east crate.'],
    ['d', 'Shove it down onto its dot.'],
    ['uull', 'Up to the top row and shove the top crate west twice, onto its dot.'],
  ],
  steps: [
    { h: 'The disk gets one shove in the whole game. A restart neither moves it back nor gives the shove back.', p: 'DISK IS KEEP: the restart leaves a KEEP thing exactly as it is, spent quota included. The crates get their places and their shoves back.',
      check: c => { const D = c.kind('disk')[0]; return c.always((s, a, ns) => a !== 'x' || (ns[D] === s[D] && c.quota(ns, D) === c.quota(s, D))); } },
    { h: 'The disk has to leave the gap westward. Shoved east, it plugs the other side of the gap for good.', p: 'There is wall above it, so it can be shoved only east or west, and it goes once.',
      check: c => { const D = c.kind('disk')[0]; const w = c.without((s, a, ns) => c.is(s, D, 2, 2) && c.is(ns, D, 1, 2)), d = c.dead(s => c.is(s, D, 3, 2));
        return { ok: w.ok && d.ok, n: w.n + d.n, say: 'forbidding the shove that moves the disk west leaves no solution (' + c.fmt(w.n) + ' positions searched); and ' + d.say }; } },
    { h: 'To get to the disk\'s east side you have to spoil the top crate first: shove it east, into the corner.', p: 'East of the disk is closed off by the disk, the walls and the two crates. The east crate cannot be reached from below; the top crate can be shoved east, and that opens the way, but a crate in the corner never moves again.',
      check: c => { const A = c.thing(3, 0), D = c.kind('disk')[0];
        return c.before((s, a, ns) => c.is(s, D, 2, 2) && c.is(ns, D, 1, 2), (s, a, ns) => c.is(s, A, 3, 0) && c.is(ns, A, 4, 0)); } },
    { h: 'So restart once: the spoiled crate goes back to its place, and the gap stays open.', p: 'One restart is needed, and one is enough.',
      check: c => c.fewest((s, a) => a === 'x', 1) },
    { h: '21 inputs is the least possible.', p: 'Six to move the disk, a restart, fourteen to deliver both crates through the gap.', check: c => lengthIs(c, 21) },
  ],
};

/* ------------------------------------------------------------------ 8.4 */
K['8.4'] = {
  walk: [
    ['uullll', 'Up to the top row and west until you stand over YOU.'],
    ['d', 'Shove YOU down into the slot. CRATE IS YOU: Claude has no rule left and stays where he is, a ghost. From here on every input moves all three crates, each one that can.'],
    ['uurr', 'Up two, east two. The east crate is already against the edge, so it waits while the other two shift east.'],
    ['u', 'Up once more: the middle crate reaches the top row, and the west one comes level with YOU, just east of it.'],
    ['llllll', 'West six times. The west crate leans on YOU, and YOU on the fixed IS, so it cannot move; the east crate stops behind it. The top crate runs along the top row into the corner.'],
    ['ddd', 'Down three. The corner crate sits on the fixed CLAUDE and stays. The other two go down until the wall holds one of them: (3,5) and (4,4).'],
    ['rr', 'East two. Now the wall holds the crate on (3,5), while the top crate moves to (2,0) and the third to (6,4).'],
    ['uuuuu', 'Up five. The top crate cannot go up; the other two climb until all three are in the top row: (2,0), (3,0), (6,0).'],
    ['ll', 'West two: (0,0), (1,0) and (4,0).'],
    ['ddd', 'Down three. The two in the corner sit on the fixed CLAUDE and IS; the third drops to (4,3).'],
    ['r', 'East one, all three: (1,0) on the top dot, (2,0) over the slot, and (5,3).'],
    ['dd', 'Down twice. The crate on the top dot is held by the fixed IS below it. The one over the slot comes down to where YOU started, then into the slot, shoving YOU out; the third lands on the dot by the wall. Nobody is YOU any more, but every dot is covered.'],
  ],
  steps: [
    { h: 'Nothing can shove a crate here: all three have 0 left. So they have to walk, and for that CRATE has to be YOU.', p: 'A quota counts shoves, not steps. With the quotas lifted Claude could simply push them home, in 27 inputs.',
      check: c => { const w = c.without(c.on('you')), v = c.variant(noQuota).shortest(); return { ok: w.ok && v.solved && v.path.length === 27, n: w.n + v.n, say: 'forbidding every move that changes who is YOU leaves no solution (' + c.fmt(w.n) + ' positions searched); with the quotas lifted the shortest is ' + (v.path || '').length + ' inputs' }; } },
    { h: 'The only word that can move is YOU, and the only shove that does any good puts it in the slot below: CRATE IS YOU. Claude is left with no rule at all.', p: 'The other four words are fixed: they lock each other in against the edge, and a shoved word never shoves another. Shoved north, YOU makes nothing and nobody can move again; west of it is IS. Once it is in the slot, every input moves every crate that is free to move.',
      check: c => { const Y = c.thing(2, 1); return c.dead(s => !c.E.won(c.L, s) && !c.is(s, Y, 2, 1) && !c.is(s, Y, 2, 2)); } },
    { h: 'YOU is sitting on the slot\'s dot. The last move has to put a crate in there, shoving YOU out, and it can only come from above — with the top dot already covered.', p: 'From the east, the fixed IS holds YOU in place. From below, the crate bound for the bottom-row dot would have to come up from off the board. And on a move down nothing can arrive on the top row: the crate on the top dot must already be there, held by the fixed IS beneath it.',
      check: c => c.always((s, a, ns) => !c.E.won(c.L, ns) || (a === 'd' && c.kindAt(s, 'crate', 1, 0) && c.kindAt(s, 'crate', 2, 1))) },
    { h: 'Only one way of sharing out the dots can be finished: the middle crate takes the top dot, the west crate the slot, and the east crate the dot by the wall.', p: 'The crates move as one and drift apart only where something holds one of them. The middle crate starts two rows above the others, so it reaches the top row first; the east crate starts beside the dot by the wall.',
      check: c => { const A = c.thing(1, 5), B = c.thing(4, 3), C = c.thing(6, 5); return c.neverEnds(s => !(c.is(s, B, 1, 0) && c.is(s, A, 2, 2) && c.is(s, C, 5, 5))); } },
    { h: 'The holds are the steering: the edges, the fixed words, the wall, and a crate that is already held. The wall and the refused shoves are both needed.', p: 'A crate that walks into something that cannot move stays put while the others go on. Walking into a held crate is a shove, and the crates have none left, so it is refused (429).',
      check: c => { const w = c.without(c.on('denied')), v = c.variant(t => { const r = t.rooms[0]; r.map[5] = r.map[5].replace('#', ' '); }).shortest();
        return { ok: w.ok && !v.solved && !v.capped, n: w.n + v.n, say: 'with every refused shove forbidden an exhaustive search of ' + c.fmt(w.n) + ' positions finds no solution; without the wall there is none at all (' + c.fmt(v.n) + ' positions searched)' }; } },
    { h: '36 inputs is the least possible.', p: 'Seven to hand over YOU, twenty-nine to steer three crates with one set of keys.', check: c => lengthIs(c, 36) },
  ],
};

module.exports = { version: 8, stages, key: K };
