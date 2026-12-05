// The title screen's menu, part one: 0.1 CONTINUE, 0.2 LOAD GAME, 0.3 OPTIONS. You are the game.
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');
const ME = ['QUEST', 'YOU'];
const INSIDE = (map, doors) => ({ map, doors, label: 'CLAUDE’S QUEST' });
const stages = [
  { id: '0.1', name: 'CONTINUE', note: 'Gates open for passengers only.',
    rules: [ME, ['CLAUDE', 'AUTO'], ['CLAUDE', 'STOP']], roomNoun: { 1: 'QUEST' },
    rooms: [
      { map: [
        '    ===',
        '1== ===',
        'x x    ',
        '= ==== ',
        ' @     '], goals: [[1, 2, 'CLAUDE'], [1, 0, 'QUEST']] },
      INSIDE(['a'], { r: 0 })] },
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
    ['u', 'Up out of the shaft. The gate below you is shut, and its plate is the one inside you: only Claude, standing on it, can hold it down.'],
    ['rrrddrrrdd', 'Down to his lane, the only way there is: along the top lane, down into the middle lane, along that and down again. You come out at the east end of the bottom lane, east of him.'],
    ['lllll', 'Walk west to meet him. He walks into your back — it has no door — and turns round; follow him to the far end, where he turns and bumps into your back again.'],
    ['udd', 'Step up into the shaft under the seat and let him walk past underneath (the first step down is blocked by him, so it only waits while he walks clear). Now he is east of you, on the side your door is on.'],
    ['rrrr', 'Follow him east. He turns at the end of the lane and walks into your door.'],
    ['ruu', 'Into the corner and up the shaft. Your door is against the edge of the room the whole way, so he cannot get out.'],
    ['lll', 'West along the middle lane. The square east of you is free, so he steps out behind you, turns at the edge and follows you.'],
    ['d', 'Wait at the west end, bedrock below you: he walks into your door.'],
    ['uu', 'Up the shaft into the top lane. Bedrock covers your door all the way, so he stays in.'],
    ['lll', 'West along the top lane: he steps out behind you and follows.'],
    ['u', 'Wait in the corner: he walks into your door.'],
    ['dd', 'Down the corner shaft, bedrock on your door side, and into the west gate — open, because he is riding. He steps out of your door onto the seat, and both gates shut behind him.'],
    ['uur', 'Out of the shut gate (things inside one may leave) and up to your mark, right above him. He walks into one shut gate, turns, walks into the other: he stays where you put him.'],
  ],
  steps: [
    { h: 'The gates are open exactly on the turns that begin with Claude inside you.',
      p: 'There is no plate on the board: the one plate is inside you, and you can’t stand inside yourself. Claude is STOP, so he holds it down while he stands on it. A gate is judged at the start of the turn.',
      check: c => c.unreachable(s => c.open(s, 'x') !== (c.room(s, CL(c)) === 1)) },
    { h: 'He walks into your door only from the east, so before you can catch him you have to get past him — and the only way past is up the shaft under the seat.',
      p: 'Your one door is on your east side; walking east he bumps into your back and turns round. You can reach his lane only down the shaft at its east end — the seat, between its two shut gates, is no way in — so you arrive east of him, and in a lane one square wide neither of you can pass the other.',
      check: c => c.before(enters(c), (s, a, ns) => c.is(ns, Q(c), 1, 3, 0) && !c.is(s, Q(c), 1, 3, 0)) },
    { h: 'But don’t carry him up that shaft: put on the seat, he walks straight out through the east gate, and the stage is lost.',
      p: 'While he rides both gates are open, so the square beyond your door, the east gate, is free: he steps out into it and walks on into the middle lane. You can only get back into the middle lane at its east end (the top lane hangs off its other end), east of him again, and this time there is nowhere to step aside.',
      check: c => c.all([c.always((s, a, ns) => !(c.room(s, CL(c)) === 1 && c.is(ns, Q(c), 1, 2, 0) && !c.is(s, Q(c), 1, 2, 0)) || c.is(ns, CL(c), 2, 2, 0)),
        c.dead(s => c.is(s, CL(c), 2, 2, 0))], 'stepping onto the seat with him aboard always puts him in the east gate (every possible move checked), and every reachable position with him there is lost') },
    { h: 'He can only step onto the seat out of your door as you come down into the west gate, so his last ride starts in the top-left corner.',
      p: 'Your door faces east, so he always steps out eastward: to put him on the seat you have to be in the west gate with him aboard. From the seat you can’t get there with him still aboard (step 3), so you come down the corner shaft with bedrock covering your door — and he can’t walk into you in a shaft, so he got in at the corner, walking west along the top lane.',
      check: c => c.all([c.always((s, a, ns) => !(c.is(ns, CL(c), 1, 2, 0) && !c.is(s, CL(c), 1, 2, 0)) || (c.room(s, CL(c)) === 1 && c.is(s, Q(c), 0, 1, 0) && c.is(ns, Q(c), 0, 2, 0))),
        c.without((s, a, ns) => enters(c)(s, a, ns) && c.is(ns, Q(c), 0, 0, 0))], 'he reaches the seat only out of you as you step down into the west gate (every possible move checked); with boarding in the corner removed, no solution is left') },
    { h: 'He changes lane only inside you, and you can only carry him where something covers your door: he rides three times, once from each lane.',
      p: 'He walks only east and west, and steps out whenever the square east of you is free. Apart from the one under the seat (step 3), the shafts that keep your door covered are the east one (the edge of the room), the one at the west end of the middle lane (bedrock all down its east side) and the corner one. Between rides, walk west: he steps out behind you, follows, and walks into your door when you stop.',
      check: c => {
        const covered = s => { const [x, y, r] = c.pos(s, Q(c)); return x === c.L.rooms[r].w - 1 || c.L.stat[c.cell(x + 1, y, r)] === 1; };
        const rs = [c.always((s, a, ns) => { const p = c.pos(s, CL(c)), q = c.pos(ns, CL(c)); return p[2] !== 0 || q[2] !== 0 || p[1] === q[1]; }),
          c.always((s, a, ns) => c.room(s, CL(c)) !== 1 || (c.room(ns, CL(c)) === 1) === covered(ns)),
          c.without((s, a, ns) => enters(c)(s, a, ns) && c.pos(s, CL(c))[1] === 2), c.fewest(enters(c), 3)];
        return c.all(rs, 'he changes lane only inside you, and after any move he is still aboard exactly when bedrock or the edge of the room is east of you (both checked on every one of the ' + c.fmt(rs[0].edges) + ' possible moves); with no boarding in the middle lane no solution is left; ' + rs[3].say);
      } },
    { h: 'Then you can leave him: when you step onto your mark he is already on the seat, between two shut gates.',
      p: 'Once he is out of you nothing holds the plate down, so both gates shut and stay shut. He walks into one, turns round, walks into the other: he stays put while you climb back to your mark.',
      check: c => c.always((s, a, ns) => !c.E.won(c.L, ns) || (c.is(s, CL(c), 1, 2, 0) && !c.open(s, 'x'))) },
    { h: 'Shortest: 41 inputs.', p: 'Eleven down to his lane, twelve to get past him and catch him, fifteen for three rides with walks west in between, and three steps up to your mark.', check: c => len(c, 41) },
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
