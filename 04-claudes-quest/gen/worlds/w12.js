// Version 12 — TAKEOFF.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  // EVALS x QUOTA x DESCEND: the room-crate's one shove parks it on the plate; spent, it is a door, not a wall.
  { id: '12.0', name: 'Doorstop', note: 'It moves once. Make it count twice.',
    rules: CLASSIC, rooms: [
      { map: [
        '       ',
        '    @$ ',
        '   ####',
        '  1a x.'], quota: [[2, 3, 1]] },
      { map: [' '], doors: { l: 0, r: 0 } }] },
  // LEARN x DESCEND x EVALS x UNSUPERVISED: you live in a KEEP house; the bot carries it through the gate you hold open;
  // restart takes you home.
  { id: '12.1', name: 'Work from home', note: 'Restart always sends you home. Nobody said home stays put.',
    rules: plus(LEARN, BOTS), reset: true, roomNoun: { 1: 'DISK' }, rooms: [
      { map: [
        ' $   . ',
        '       ',
        '###x###',
        '       ',
        '#a#  1 ',
        '   ^   '] },
      { map: ['@'], doors: { l: 0, r: 0 } }] },
  // UPDATE x UNSUPERVISED x DESCEND x EVALS x QUOTA: the plate rides inside the room-crate, so it must drive itself
  // (CRATE IS AUTO) with you aboard; its one shove is the steering.
  { id: '12.2', name: 'Passengers only', note: 'One push to point it. It does the driving, but the gate wants a rider.',
    rules: CLASSIC, rooms: [
      { map: [
        '@    B ',
        '1    I ',
        '    A  ',
        '###x###',
        '   .   '], quota: [[0, 1, 1]] },
      { map: ['a', ' '], doors: { l: 1 } }] },
  // LEARN x DESCEND x EVALS x UNSUPERVISED x UPDATE x QUOTA: the bot carries the KEEP house upstairs while you hold the
  // plate, restart takes you to it; it arrives spent, so upstairs it is a locker and a tunnel; then DISK IS AUTO and it
  // pushes the crate through the second gate with you on the plate inside.
  { id: '12.3', name: 'Moving day', note: 'Ship the house first. Unpack upstairs.',
    rules: plus(LEARN, BOTS), reset: true, roomNoun: { 1: 'DISK' }, rooms: [
      { map: [
        '###.###',
        '###y###',
        '   A   ',
        '   D$I ',
        '      #',
        '###x###',
        '     1 ',
        '#a#    ',
        '   ^   '], quota: [[5, 6, 4]] },
      { map: ['b', '@'], doors: { l: 1, r: 1 } }] },
];

const K = {};

/* ------------------------------------------------------------------ 12.0 */
K['12.0'] = {
  walk: [
    ['urrd', 'Round the crate to its east side.'],
    ['llll', 'Push it west along the top corridor to the far side.'],
    ['ul', 'Step round to stand above it.'],
    ['dd', 'Push it down into the bottom corridor, west of the room-crate.'],
    ['ld', 'Round to its west side.'],
    ['r', 'Push: the crate meets the room-crate\'s west door and goes inside.'],
    ['r', 'Push the room-crate, crate and all, onto the plate. That is its one shove; the gate opens.'],
    ['r', 'Push again: it is spent, so instead of moving it takes you in through its west door, and you shove the crate out of its east door.'],
    ['r', 'Out of the east door behind the crate, pushing it into the open gate.'],
    ['r', 'And onto the target.'],
  ],
  steps: [
    { h: 'The crate has to pass through the room-crate.', p: 'The bottom row is a corridor one cell high from the room-crate to the target, and the room-crate fills it. A crate shoved into its west door goes inside, and nothing can go round.',
      check: c => { const cr = c.kind('crate')[0]; return c.without((s, a, ns) => c.pos(s, cr)[2] === 0 && c.pos(ns, cr)[2] === 1); } },
    { h: 'Its one shove takes it onto the plate, and then it never moves again.', p: 'Nothing can get east of it, so it can only be pushed east, and one cell east is the plate. That opens the gate and spends its only shove: it is in the corridor for good.',
      check: c => { const R = c.kind('room')[0]; return c.always((s, a, ns) => !c.moved(s, ns, R) || (s[R] === c.cell(2, 3) && ns[R] === c.cell(3, 3))); } },
    { h: 'Spent, it is a door: you walk through it, pushing the crate ahead.', p: 'A spent room-crate cannot be shoved, so walking into its west door takes you inside, and its east door lets you (and the crate in front of you) out on the gate side of the plate.',
      check: c => c.without(c.on('denied')) },
    { h: 'With unlimited shoves there is no solution.', p: 'Lift the quota and every push from the west moves the room-crate on: it can never be the weight on the plate and the way past it at once.',
      check: c => { const v = c.variant(t => t.rooms.forEach(r => { delete r.quota; })), r = v.shortest(); return { ok: !r.solved && !r.capped, n: r.n, say: 'with the quota lifted, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution' }; } },
    { h: 'Nineteen moves.', p: 'Bring the crate round to the west end of the corridor (14), then three pushes east and two more.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 19, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 19 is the shortest' }; } },
  ],
};

/* ------------------------------------------------------------------ 12.1 */
K['12.1'] = {
  walk: [
    ['uu', 'Wait at home (UP only bumps the ceiling) while the bot climbs to the wall and turns back.'],
    ['r', 'Out of the east door.'],
    ['ll', 'Push the house west into the bot\'s column. The bot, coming back up, shoves it one cell north.'],
    ['x', 'Restart: everything goes back except the house, which is KEEP, and you, who go home - into the house. (A shortcut; walking round is longer.)'],
    ['ll', 'Out of the west door and along to the notch.'],
    ['d', 'Onto the plate. The gate opens at the start of the next turn.'],
    ['l', 'Hold the plate (WEST only meets the wall). The bot shoves the house into the open gate.'],
    ['u', 'Step off. The gate was still open at the start of this turn: the bot shoves the house out of it, to the far side of the wall.'],
    ['x', 'Restart: you are home, and home is now on the far side.'],
    ['lll', 'Out of the west door and to the corner.'],
    ['u', 'Up beside the crate.'],
    ['rrrr', 'Push it onto the target.'],
  ],
  steps: [
    { h: 'You can never stand in the gate.', p: 'Only a weight on the plate opens it, the plate is four steps from the gate, and gates are judged at the start of each turn. Nothing else can get onto the plate: the bot keeps to its column, and the house cannot be pushed into the notch.',
      check: c => c.unreachable(s => s[c.L.avatar] === c.cell(3, 2)) },
    { h: 'So the house goes through without you, shoved by the bot.', p: 'The bot walks up and down the middle column and shoves whatever is in front of it. Put the house in its column, stand on the plate, and the bot carries the house through.',
      check: c => { const H = c.kind('room')[0]; return c.without((s, a, ns, ev) => ns[H] === c.cell(3, 2) && s[H] !== ns[H]); } },
    { h: 'Restart takes you home, and home is wherever the house is.', p: 'The house is a DISK, and DISK IS KEEP: a restart leaves it where the bot pushed it and puts you back inside it, on the far side of the wall.',
      check: c => { const H = c.kind('room')[0]; return c.without((s, a) => a === 'x' && c.pos(s, H)[1] < 2); } },
    { h: 'Twenty moves.', p: 'Five to get the house into the column (plus one restart as a shortcut home), four on and off the plate, a restart, and nine to push the crate.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 20, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 20 is the shortest' }; } },
  ],
};

/* ------------------------------------------------------------------ 12.2 */
K['12.2'] = {
  walk: [
    ['rdd', 'Round the room-crate.'],
    ['rr', 'Along to the word AUTO.'],
    ['r', 'Push AUTO under IS: CRATE IS AUTO. Next turn the room-crate starts driving east along its row.'],
    ['uu', 'Up to the top row, keeping pace with it.'],
    ['l', 'Into the gate column. It arrives right under you.'],
    ['d', 'Its one shove: down. It is spent, and it now faces down, at the gate.'],
    ['u', 'Out of its way. The gate is shut, so it turns round and comes up.'],
    ['l', 'Aside. It comes up to the top edge.'],
    ['r', 'Into its west door: spent, it takes you in instead of moving. It turns at the edge and heads down.'],
    ['u', 'Up onto the plate inside it. The gate opens.'],
    ['uu', 'It drives through the gate and onto the target, with you aboard.'],
  ],
  steps: [
    { h: 'The room-crate goes through the gate with you inside it.', p: 'It is the only crate and the target is behind the gate. The gate\'s plate is inside it, and nothing else can get onto that plate: a word pushed in through the door stops in the doorway beneath it.',
      check: c => { const R = c.kind('room')[0]; return c.always((s, a, ns) => !(ns[R] === c.cell(3, 3) && s[R] !== ns[R]) || c.pos(ns, c.L.avatar)[2] === 1); } },
    { h: 'So it has to drive: every solution spells CRATE IS AUTO.', p: 'You cannot push a crate you are sitting in. The only other thing that moves it is AUTO, and the words are on the floor.',
      check: c => c.without(c.on('rule')) },
    { h: 'Its one shove must point it down the gate column.', p: 'An AUTO thing walks the way it faces and only ever turns right round; it faces the way it was last shoved. One shove is all it has: spent anywhere but the middle column, or facing sideways, it can never go down through the gate.',
      check: c => { const R = c.kind('room')[0]; return c.dead(s => c.quota(s, R) === 0 && (c.pos(s, R)[0] !== 3 || c.facing(s, R) % 2 === 0)); } },
    { h: 'So it must be switched on first, and drive itself into that column.', p: 'It starts at the far west end of its row. Pushing it east would spend the shove.',
      check: c => { const R = c.kind('room')[0]; return c.before((s, a, ns) => c.quota(s, R) === 1 && c.quota(ns, R) === 0, (s, a, ns) => c.rule(ns, 'CRATE', 'AUTO')); } },
    { h: 'Sixteen moves.', p: 'Six to spell the rule, three to meet it in the gate column, the shove, three to board it on its way back, and three for the drive.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 16, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 16 is the shortest' }; } },
  ],
};

/* ------------------------------------------------------------------ 12.3 */
K['12.3'] = {
  walk: [
    ['d', 'Wait a turn at home (DOWN only bumps the floor). It puts the bot in step.'],
    ['rll', 'Out of the east door and push the house two cells west, into the bot\'s column. Two of its four shoves.'],
    ['x', 'Restart, as a shortcut home: the house is KEEP and stays where it is.'],
    ['lld', 'Out of the west door and onto the plate.'],
    ['l', 'Hold the plate (WEST meets the wall). The bot shoves the house into the open gate: shove three.'],
    ['u', 'Step off. The gate was still open at the start of the turn, so the bot shoves the house out of it, upstairs: shove four. It is spent.'],
    ['x', 'Restart: you are home, and home is upstairs.'],
    ['luu', 'Out of the west door and up beside the shaft.'],
    ['rrr', 'Push AUTO out of the shaft, to the east end of the top row.'],
    ['llldd', 'Back round to the house\'s west door.'],
    ['rr', 'Straight through the house: it is spent, so it takes you in at one door and lets you out at the other.'],
    ['ru', 'Push IS up into the top row, under AUTO\'s row.'],
    ['dlll', 'Back through the house to the west side.'],
    ['uurr', 'Up and along the top row to stand over the crate.'],
    ['d', 'Push the crate down, beside the house\'s east door.'],
    ['rdl', 'Round it, and push it west into the house: the crate is parked inside.'],
    ['ull', 'Push DISK west, out of the shaft.'],
    ['dlu', 'Round below it and push it up into the top row.'],
    ['lurrr', 'Round to its west and push it along the top row: DISK IS AUTO. From the next turn the house drives up and down the shaft.'],
    ['uld', 'Wait for it, then down beside the shaft.'],
    ['r', 'Into its west door as it passes. You shove the parked crate out of its east door.'],
    ['ruru', 'Out of the east door and round behind the crate, while the house goes up and down.'],
    ['l', 'Push the crate into the shaft just as the house comes up under it: it shoves it on, to the foot of the gate.'],
    ['l', 'Into the house\'s east door as it drops back.'],
    ['u', 'Up onto the plate inside. The upper gate opens.'],
    ['uu', 'The house drives up and pushes the crate through the gate onto the target.'],
  ],
  steps: [
    { h: 'You can never stand in the lower gate.', p: 'Only a weight on the plate opens it, the plate is four steps from the gate, and gates are judged at the start of each turn. Nothing else can reach the plate.',
      check: c => c.unreachable(s => s[c.L.avatar] === c.cell(3, 5)) },
    { h: 'So the bot carries the house up while you hold the plate, and restart takes you to it.', p: 'The bot shoves whatever is in its column. The house is KEEP: a restart leaves it upstairs and puts you back inside it.',
      check: c => { const H = c.kind('room')[0]; return c.without((s, a) => a === 'x' && c.pos(s, H)[2] === 0 && c.pos(s, H)[1] < 5); } },
    { h: 'It has four shoves: two to reach the bot\'s column, two for the bot. It arrives spent.', p: 'Shoves by the bot count, and KEEP keeps the count across restarts. With fewer than two left below the gate it can never get through: one more leaves it stuck in the gateway.',
      check: c => { const H = c.kind('room')[0]; return c.dead(s => c.pos(s, H)[2] === 0 && c.pos(s, H)[1] >= 6 && c.quota(s, H) < 2); } },
    { h: 'Spent, the house is a door, and that is what makes upstairs possible.', p: 'A spent house is entered instead of shoved: you can walk through it, and a crate pushed into it stays inside until you push it out of the other side. With unlimited shoves there is no solution at all.',
      check: c => { const v = c.variant(t => t.rooms.forEach(r => { delete r.quota; })), r = v.shortest(); return { ok: !r.solved && !r.capped, n: r.n, say: 'with the quota lifted, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution' }; } },
    { h: 'The crate goes through the upper gate pushed by the house, with you aboard: so DISK IS AUTO must be spelled.', p: 'The upper gate\'s plate is inside the house. You cannot push the crate while you stand on it, and nothing else can stand on it; the house only moves by itself if DISK IS AUTO.',
      check: c => { const cr = c.kind('crate')[0];
        const a = c.always((s, a, ns) => !(ns[cr] === c.cell(3, 1) && s[cr] !== ns[cr]) || c.pos(ns, c.L.avatar)[2] === 1), b = c.without(c.on('rule'));
        return c.all([a, b], 'on every possible move, the crate enters the upper gate only while you are inside the house (' + c.fmt(a.n) + ' positions); and with no change of rules, an exhaustive search of ' + c.fmt(b.n) + ' positions finds no solution'); } },
    { h: 'The words have to come out of the shaft, and the crate has to wait inside the house meanwhile.', p: 'AUTO and DISK stand in the shaft, where the crate must go, and the sentence has to be rebuilt along the top row. There is no room to move the words round the crate where it stands, and the house is the only place it can wait.',
      check: c => { const cr = c.kind('crate')[0]; return c.without((s, a, ns) => c.pos(s, cr)[2] === 0 && c.pos(ns, cr)[2] === 1); } },
    { h: 'Sixty-two moves.', p: 'Eleven to ship the house and follow it, forty-five to clear the shaft and spell the rule, six to board and ride.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 62, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 62 is the shortest' }; } },
  ],
};

module.exports = { version: 12, stages, key: K };
