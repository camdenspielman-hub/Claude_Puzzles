// The title screen's menu, part one: 0.1 CONTINUE, 0.2 LOAD GAME, 0.3 OPTIONS. You are the game.
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');
const ME = ['QUEST', 'YOU'];
const INSIDE = (map, doors) => ({ map, doors, label: 'CLAUDE’S QUEST' });
const stages = [
  { id: '0.1', name: 'CONTINUE', note: 'You can’t push him. You can be in his way.',
    rules: [ME, ['CLAUDE', 'AUTO']], roomNoun: { 1: 'QUEST' },
    rooms: [
      { map: [
        '  1    ',
        '===== =',
        '       ',
        ' ======',
        '@      '], goals: [[0, 0, 'CLAUDE'], [1, 0, 'QUEST']] },
      INSIDE(['  '], { r: 0 })] },
  { id: '0.2', name: 'LOAD GAME', note: 'The world reloads. You don’t.',
    rules: [ME, ['QUEST', 'KEEP'], ['CLAUDE', 'AUTO'], ['VOID', 'ERASE'], ['VOID', 'KEEP']], reset: true, roomNoun: { 1: 'QUEST' },
    rooms: [
      { map: [
        '   ~  =',
        '===== =',
        '       ',
        ' ======',
        '~~  ~ 1'], goals: [[1, 0, 'CLAUDE'], [0, 0, 'QUEST']] },
      INSIDE(['@ '], { r: 0 })] },
  { id: '0.3', name: 'OPTIONS', note: 'Settings are stored locally.',
    rules: [ME], roomNoun: { 1: 'QUEST' },
    rooms: [
      { map: ['  #  1 @ '], goals: [[0, 0, 'CLAUDE'], [8, 0, 'QUEST']] },
      INSIDE([
        'QI   ',
        '     ',
        '   N ',
        ' WIS ',
        'CIY  '], { l: 2, r: 2 })] },
];

const K = {};
const Q = c => c.kind('room')[0], CL = c => c.kind('claude')[0];
const enters = c => (s, a, ns) => c.pos(s, CL(c))[2] === 0 && c.pos(ns, CL(c))[2] === 1;
const leaves = c => (s, a, ns) => c.pos(s, CL(c))[2] === 1 && c.pos(ns, CL(c))[2] === 0;
const len = (c, k) => { const r = c.shortest(); return { ok: r.solved && r.path.length === k, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; };

K['0.1'] = {
  walk: [
    ['rrrddlllll', 'East along the top lane, down the shaft, and west along the middle lane to its end. Down in the bottom lane Claude walks to the far wall and back.'],
    ['dd', 'Drop through the gap into the bottom lane just as he comes back west: he walks into your east door.'],
    ['uu', 'Carry him up the gap. The shaft has walls on both sides, so he cannot get out; inside you he walks to your back wall and turns.'],
    ['r', 'One step east along the middle lane: your east side is open now, and he walks out of your door.'],
    ['w', 'He walks on east.'],
    ['rrrr', 'Follow him. He turns at the end of the lane, comes back west, and walks into your door again.'],
    ['uu', 'Up the right-hand shaft into the top lane.'],
    ['w', 'Nothing east of you but the end of the lane: he walks out and turns round there.'],
    ['d', 'Step back down into the shaft so he can walk west past it.'],
    ['u', 'Come up onto his square as he walks on west: he is a ghost, so you can share it.'],
    ['llll', 'Follow him home: he reaches the seat as you reach your mark.'],
  ],
  steps: [
    { h: 'Claude walks only east and west. He never changes lane by himself.',
      p: 'He is AUTO and nothing else: he walks the way he faces and turns round when blocked. The lanes are separated by bedrock, and he is a ghost, so nothing can shove him either.',
      check: c => c.always((s, a, ns) => { const p = c.pos(s, CL(c)), q = c.pos(ns, CL(c)); return p[2] !== 0 || q[2] !== 0 || p[1] === q[1]; }) },
    { h: 'So he has to ride inside you, and he can only get in walking west, into your east door.',
      p: 'Your only door faces east. A walker who meets a room-crate that cannot get out of his way goes in by the door on the side he meets.',
      check: c => c.all([c.without(enters(c)), c.always((s, a, ns) => !enters(c)(s, a, ns) || c.pos(ns, CL(c))[0] === 1)], 'every solution takes him in; he always lands on the east cell of your inside') },
    { h: 'He steps out the moment your east side is free, so one ride is not enough: he gets out in the middle lane and must be caught again.',
      p: 'Inside, he walks to your back wall and back to the door: three turns. The left-hand shaft has walls on both sides and holds him, but the middle lane is open to the east all the way.',
      check: c => c.fewest(enters(c), 2) },
    { h: 'He always comes out east of you, and the seat is at the west end of the top lane. To let him past you have to leave his lane — down the right-hand shaft — or step onto his square.',
      p: 'Your door is on your east side. In the top lane he walks into your door whenever you stand in front of him; the shaft is the only square beside the lane, and he is a ghost, so you can share his square.',
      check: c => c.all([c.always((s, a, ns) => !leaves(c)(s, a, ns) || (c.pos(ns, CL(c))[0] === c.pos(ns, Q(c))[0] + 1 && c.pos(ns, CL(c))[1] === c.pos(ns, Q(c))[1])),
        c.without((s, a, ns) => (c.pos(ns, CL(c))[2] === 0 && c.pos(ns, CL(c))[1] === 0 && c.is(ns, Q(c), 5, 1, 0)) || (c.pos(s, CL(c))[2] === 0 && ns[Q(c)] === s[CL(c)]))]) },
    { h: 'Shortest: 29 inputs.', p: 'Two rides and the walk home.', check: c => len(c, 29) },
  ],
};

const VOID = c => c.kind('void');
K['0.2'] = {
  walk: [
    ['w', 'He starts inside you. Wait while he walks to your door.'],
    ['l', 'Step west: he walks out east, into the corner.'],
    ['r', 'Step back onto him — he is a ghost — and he turns at the wall and walks out west of you.'],
    ['w', 'He walks into the first hole and fills it. He is gone.'],
    ['x', 'Load. You stay where you are; he is back inside you.'],
    ['wllllr', 'Same again, further west: let him out, lead him down the lane, then step back onto him.'],
    ['w', 'He fills the second hole.'],
    ['x', 'Load.'],
    ['rrllllr', 'Back east to let him out, west again, and step back onto him.'],
    ['l', 'He fills the last hole in the bottom lane.'],
    ['luurrrrru', 'The bottom lane is whole. Walk the road: west, up, east along the middle lane, up the shaft.'],
    ['x', 'Load in the shaft.'],
    ['ulr', 'Up into the top lane, step west to let him out against the wall, and back onto him.'],
    ['l', 'He fills the hole in the top lane.'],
    ['ll', 'Walk on west over it.'],
    ['x', 'Load one last time, two squares short of your mark: he starts again at your back wall.'],
    ['ll', 'Walk onto your mark. He reaches your door as you arrive and walks out onto the seat.'],
  ],
  steps: [
    { h: 'You can never step into a hole: you are KEEP, so an erased you stays erased, and your mark is never filled.',
      p: 'QUEST IS KEEP is a fixed rule. A restart puts back everything that is not KEEP — but you are KEEP.',
      check: c => c.dead(s => c.pos(s, Q(c))[0] < 0) },
    { h: 'Every hole is on your road, and every one must be filled.',
      p: 'The lanes are one cell wide and the bedrock leaves a single path from you to your mark: along the bottom, up at the west end, along the middle, up at the east end, along the top.',
      check: c => c.neverEnds(s => VOID(c).some(v => c.pos(s, v)[0] >= 0)) },
    { h: 'Only Claude can fill them, one per life: four holes, and a fifth life to bring him home. Four restarts.',
      p: 'A hole erases whatever enters it, and itself — but VOID IS KEEP, so a filled hole stays filled through a restart. Claude is not KEEP: a restart brings him back, inside you, wherever you are.',
      check: c => c.fewest((s, a) => a === 'x', 4) },
    { h: 'He only ever leaves you walking east. To send him west, step back onto him: he is a ghost, so you share his square, and he walks out the other side of you.',
      p: 'Your one door faces east. He turns only at a wall. Walking into you from the east he would just go back in, so you must not be in front of him when he turns.',
      check: c => c.without((s, a, ns) => { const p = c.pos(s, CL(c)), q = c.pos(ns, Q(c)); return p[2] === 0 && p[0] === q[0] && p[1] === q[1]; }) },
    { h: 'Shortest: 40 inputs.', p: 'Four lives spent and one delivered.', check: c => len(c, 40) },
  ],
};

const A = c => c.word('ANTI')[0], antiOn = c => (s, a, ns) => c.has(ns, 'QUEST', 'ANTI');
const westOut = c => (s, a, ns) => leaves(c)(s, a, ns) && c.pos(ns, CL(c))[0] < c.pos(ns, Q(c))[0];
K['0.3'] = {
  walk: [
    ['ll', 'Walk west together until you are against the wall.'],
    ['l', 'You are stopped; he is not. He closes the gap.'],
    ['l', 'He walks into your east door. The options screen is inside you, and now so is he.'],
    ['l', 'He steps west, shoving ANTI one square along your door row.'],
    ['d', 'He pushes STOP down, out of WALL IS STOP. Walls are off: the corridor wall is now a ghost.'],
    ['uull', 'Up two squares and west. Every sideways step he takes inside you, you take outside: you drift west through the switched-off wall.'],
    ['dr', 'Down beside ANTI and push it back east, into the column STOP has just left.'],
    ['urrdd', 'Round the top of it and down its east side.'],
    ['l', 'Step into STOP’s old square, under ANTI.'],
    ['u', 'Push ANTI up into the row above.'],
    ['ru', 'Round to the square east of it.'],
    ['l', 'Push it west, right under its slot.'],
    ['dl', 'Down and west, underneath it.'],
    ['u', 'Push it up: QUEST IS ANTI. Your controls are inverted; his are not.'],
    ['d', 'Back down into the door row.'],
    ['lll', 'Each press of left now walks you east and him west. He walks through you and out of your back door.'],
    ['llll', 'Keep going: you to your mark, he through the switched-off wall to his seat.'],
  ],
  steps: [
    { h: 'At first he can only get in while you cannot move: walk into the corridor wall and keep walking, and he catches up with your door.',
      p: 'The settings are on your floor, and only he can reach them. You both move with the arrows, so the gap between you only closes when one of you is stopped. You move first, and his way into you is your east door.',
      check: c => c.always((s, a, ns) => !enters(c)(s, a, ns) || c.has(s, 'QUEST', 'ANTI') || c.pos(s, Q(c)).join() === c.pos(ns, Q(c)).join()) },
    { h: 'He has to come out of your west door, and to reach opposite ends you have to move apart: QUEST IS ANTI.',
      p: 'He ends west of you, so your east door is no use. While you both move with the arrows you only drift apart when one of you is stopped; with your controls inverted, every press moves you apart.',
      check: c => c.all([c.without(westOut(c)), c.without((s, a, ns) => c.has(ns, 'QUEST', 'ANTI'))], 'every solution turns QUEST IS ANTI on, and every solution has him leave by your west door') },
    { h: 'Walls go off before controls are inverted: ANTI has to be pushed up its own column, from the square STOP is standing on.',
      p: 'ANTI starts in your door row and its slot is two rows up. To push it up he must stand below it: in columns 1 and 2 that is W or IS, which never move, and up columns 0 and 4 it is pinned against your walls. In its own column he has to stand where STOP is: STOP moves first, and WALL IS STOP breaks.',
      check: c => c.all([c.before(antiOn(c), (s, a, ns) => c.is(s, A(c), 3, 2, 1) && c.is(ns, A(c), 3, 1, 1)), c.before(antiOn(c), (s, a, ns) => !c.has(ns, 'WALL', 'STOP'))],
        'forbidding either before QUEST IS ANTI leaves no solution: every solution pushes ANTI up out of its first square, and switches walls off, before inverting controls') },
    { h: 'Shortest: 33 inputs.', p: 'In, walls off, ANTI on, out of the back door.', check: c => len(c, 33) },
  ],
};

module.exports = { version: 14, stages, key: K };
