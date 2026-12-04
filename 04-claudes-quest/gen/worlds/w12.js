// Version 12 — TAKEOFF.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  // UNSUPERVISED x SLIP x SKIP: on wrapped ice a pushed crate laps the room and stops against the back of whoever
  // pushed it; the bot does the same in the lane, and only its eastward shove carries the crate over the edge to the dot.
  { id: '12.0', name: 'The long way round', note: 'The floor is ice, and its east edge is its west edge.',
    rules: plus(CLASSIC, ICE, BOTS), rooms: [
      { map: [
        '  @    ',
        '   $   ',
        '##### #',
        '  .# < '], wrap: 'x' }] },
  // LEARN x DESCEND x EVALS x UNSUPERVISED: the crate lives in your KEEP house, so every restart puts it back in the house,
  // wherever that is: it holds the bot's gate (your only way round, too) while you hold the other, and comes home upstairs.
  { id: '12.1', name: 'Work from home', note: 'Restart sends you home, crate and all. Nobody said home stays put.',
    rules: plus(LEARN, BOTS), reset: true, roomNoun: { 1: 'DISK' }, rooms: [
      { map: [
        ' .    ',
        '###y##',
        ' 1   a',
        '# bx##',
        '###^##'] },
      { map: ['@$'], doors: { l: 0, r: 0 } }] },
  // UPDATE x UNSUPERVISED x DESCEND x EVALS x QUOTA: the plate rides inside the room-crate, so it must drive itself
  // (CRATE IS AUTO) with you aboard; its one shove is the steering.
  { id: '12.2', name: 'Passengers only', note: 'The plate is in the crate. The crate has one shove in it.',
    rules: CLASSIC, rooms: [
      { map: [
        '@    B',
        '1    I',
        '    A ',
        '###x##',
        '   .  '], quota: [[0, 1, 1]] },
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
        '#a#^   '], quota: [[5, 6, 4]] },
      { map: ['b', '@'], doors: { l: 1, r: 1 } }] },
];

const K = {};

/* ------------------------------------------------------------------ 12.0 */
K['12.0'] = {
  walk: [
    ['rrd', 'Round to the crate\'s east side.'],
    ['l', 'Push it west. It slides off the west edge, back in at the east, all the way round, and stops against your back: one cell east of where it was.'],
    ['urrd', 'Round to its east side again.'],
    ['l', 'Again: one more cell east. Now it is over the gap.'],
    ['ur', 'Up and over it, while the bot comes back west over the seam towards the wall.'],
    ['d', 'Push it down through the gap while the bot stands at the wall beside it. The bot turns and shoves it east: over the edge, round to the wall, onto the dot.'],
  ],
  steps: [
    { h: 'A pushed crate goes all the way round and stops against the back of whoever pushed it.', p: 'Nothing on the top rows stops a slide, and the edges meet. So every push moves the crate exactly one cell: the opposite way.',
      check: c => { const cr = c.kind('crate')[0]; return c.always((s, a, ns) => { if (!((a === 'l' || a === 'r') && c.moved(s, ns, cr) && c.pos(s, cr)[1] === 1 && c.pos(ns, cr)[1] === 1)) return true; const d = a === 'r' ? 1 : -1; return c.pos(ns, cr)[0] === (c.pos(s, cr)[0] - d + 7) % 7; }); } },
    { h: 'Only the bot can bring the crate to the dot, and it has to shove it east the turn the crate lands.', p: 'You cannot get behind it in the lane: the gap is the only way in, and the crate comes through it first. Shoved west it stops against the wall on the wrong side, where nothing can ever shove it east again; and a crate left standing in the lane is shoved west as soon as the bot comes back from the east.',
      check: c => { const cr = c.kind('crate')[0], a = c.without(c.on('botpush')), b = c.dead(s => c.pos(s, cr)[1] === 3 && s[cr] !== c.cell(2, 3));
        return c.all([a, b], 'with no shove by the bot, an exhaustive search of ' + c.fmt(a.n) + ' positions finds no solution; and of the ' + c.fmt(b.n) + ' positions reachable, the ' + c.fmt(b.hits) + ' with the crate standing in the lane off the dot are all lost'); } },
    { h: 'So shift it two cells east, and drop it while the bot stands at the wall beside the gap.', p: 'The gap is two cells east of the crate, and each push moves it one. Twelve moves, with the bot arriving just in time.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 12, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 12 is the shortest' }; } },
  ],
};

/* ------------------------------------------------------------------ 12.1 */
K['12.1'] = {
  walk: [
    ['l', 'Out of the west door onto the step. The crate stays in.'],
    ['r', 'Push the house one cell east, so that later you can come up behind it from below. You cannot get back in: walking into a door only shoves the house.'],
    ['x', 'Restart: you are home, inside the house, and so is the crate.'],
    ['rrr', 'Out of the east door goes the crate, and you after it, across the empty column and onto plate a, which opens gate x.'],
    ['w', 'Wait while the bot climbs into gate x. You cannot go down through it with the bot in it.'],
    ['l', 'Into the column, above the bot. It meets you and turns back down.'],
    ['d', 'Down into gate x behind it: the crate is holding it open for you too. With you in it, the bot cannot come up.'],
    ['ll', 'Over plate b and on to the corner. The bot climbs back into the gate and on into the column; you are off b before it reaches y, so it turns back.'],
    ['u', 'Up behind the house.'],
    ['r', 'Push it into the column, which the bot has just left.'],
    ['d', 'Onto plate b: gate y opens. The bot comes back up into gate x.'],
    ['ww', 'Hold. The bot shoves the house up through y and on to the top row.'],
    ['x', 'Restart: you are home, upstairs, and the crate is home with you. The bot is back in its pen.'],
    ['rr', 'Out goes the crate, and you after it. The dot is on the other side of the house.'],
    ['lll', 'Push the house west, past the dot, into the corner.'],
    ['x', 'Restart: the crate comes home to the house, now west of the dot.'],
    ['r', 'Push it out of the east door, onto the dot.'],
  ],
  steps: [
    { h: 'You can never pass gate y: the only way up is to restart into the house once it is up there.', p: 'Nothing but you can ever stand on plate b: every cell you would have to push a thing onto it from is a wall, and the bot keeps to its column. So y is open only while you are on b, three steps from the gate, and gates are judged at the start of each turn. The house is a DISK, and DISK IS KEEP: a restart leaves it where it stands and puts you back inside it.',
      check: c => { const H = c.kind('room')[0], C = c.kind('crate')[0], me = c.L.avatar;
        const e = c.unreachable(s => [H, C, ...c.kind('bot')].some(i => s[i] === c.cell(2, 3)) || s[me] === c.cell(3, 1));
        const w = c.without((s, m) => m === 'x' && c.room(s, H) === 0 && c.pos(s, H)[1] === 0);
        return c.all([e, w], 'in none of the ' + c.fmt(e.n) + ' reachable positions is anything but you on b, or you in gate y; and with no restart made while the house is on the top row, an exhaustive search of ' + c.fmt(w.n) + ' positions finds no solution'); } },
    { h: 'The house goes up through y only when the bot shoves it, with the crate on a and you on b.', p: 'You cannot push it up yourself: you would have to be in gate x and on b at once. The bot can, but it needs gate x open to leave its pen, which takes the crate on a, since you are on b and the house is what goes up; and once there, the crate stays until a restart.',
      check: c => { const H = c.kind('room')[0], C = c.kind('crate')[0], A = c.cell(5, 2), into = (s, ns) => ns[H] === c.cell(3, 1) && s[H] !== ns[H];
        const a = c.always((s, m, ns, ev) => !into(s, ns) || (c.on('botpush')(s, m, ns, ev) && s[C] === A && s[c.L.avatar] === c.cell(2, 3)));
        const b = c.always((s, m, ns) => s[C] !== A || ns[C] === A || m === 'x');
        const d = c.without((s, m, ns) => ns[C] === A);
        return c.all([a, b, d], 'on every one of the ' + c.fmt(a.edges) + ' possible moves, the house enters gate y only when the bot shoves it with the crate on a and you on b, and the crate leaves a only by a restart; and with the crate kept off a, an exhaustive search of ' + c.fmt(d.n) + ' positions finds no solution'); } },
    { h: 'Without a restart, the house can never stand in the bot\'s column while the crate is on plate a.', p: 'To get into the column the house has to be shoved east, from its west side, and where it starts the only cell on that side is the step, reached only out of the west door. That leaves the crate inside, and walking into a door only shoves the house, unless it cannot move. A restart puts you and the crate back inside, wherever the house stands.',
      check: c => { const H = c.kind('room')[0], C = c.kind('crate')[0]; return c.unreachable(s => c.room(s, H) === 0 && c.pos(s, H)[0] === 3 && s[C] === c.cell(5, 2), { forbid: (s, a) => a === 'x' }); } },
    { h: 'With the crate on a, the way round to b is down through gate x, the gate the crate is holding open for the bot.', p: 'You push the crate onto a from the cell west of it, which has walls above and below, so that is where you stand, east of the column. For the bot to carry the house up you must be on b with the house in the column, and you cannot get round there except down through gate x, past the bot that uses the same column. Kept out of gate x, nothing works.',
      check: c => { const C = c.kind('crate')[0], A = c.cell(5, 2), me = c.L.avatar;
        const a = c.always((s, m, ns) => !(ns[C] === A && s[C] !== A) || ns[me] === c.cell(4, 2) || c.room(ns, me) === 1);
        const b = c.without((s, m, ns) => ns[me] === c.cell(3, 3));
        return c.all([a, b], 'on every one of the ' + c.fmt(a.edges) + ' possible moves, when the crate lands on a you are on the cell west of it or in the house; and with you kept out of gate x, an exhaustive search of ' + c.fmt(b.n) + ' positions finds no solution'); } },
    { h: 'Upstairs, the crate can only reach the dot straight out of the house standing in the corner. That is the third restart.', p: 'The top row is one cell high, so up there the crate only moves east or west, and you put it out of the house\'s east door. The bot leaves the house east of the dot, so the house has to go west past the dot, into the corner, and the crate has to come home to it.',
      check: c => { const H = c.kind('room')[0], C = c.kind('crate')[0], D = c.cell(1, 0);
        const a = c.always((s, m, ns) => !(ns[C] === D && s[C] !== D) || (s[H] === c.cell(0, 0) && c.room(s, C) === 1));
        const b = c.fewest((s, m) => m === 'x', 3);
        return c.all([a, b], 'on every one of the ' + c.fmt(a.edges) + ' possible moves, the crate lands on the dot only straight out of the house in the corner; and every solution restarts at least three times (' + b.say + ')'); } },
    { h: 'Twenty-four moves.', p: 'Three to move the house a cell and get back in, three to put the crate on a, a wait for the bot, seven to go round through the gate, push the house into the column and stand on b, two while the bot carries it up, a restart, five to put the crate out and the house in the corner, a restart, and the shot.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 24, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 24 is the shortest' }; } },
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
    ['d', 'Its one shove: down, to the foot of the gate. It is spent. The gate is shut, so it turns round, but you are in its way.'],
    ['u', 'Out of its way: it comes up.'],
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
    { h: 'Its one shove must leave it in the gate column, pointing along it.', p: 'An AUTO thing walks the way it faces and only ever turns right round; it faces the way it was last shoved. One shove is all it has: spent anywhere but the gate column, or facing sideways, it can never go down through the gate.',
      check: c => { const R = c.kind('room')[0]; return c.dead(s => c.quota(s, R) === 0 && (c.pos(s, R)[0] !== 3 || c.facing(s, R) === 'l' || c.facing(s, R) === 'r')); } },
    { h: 'So it must be switched on first, and drive itself into that column.', p: 'It starts at the far west end of its row. Pushing it east would spend the shove.',
      check: c => { const R = c.kind('room')[0]; return c.before((s, a, ns) => c.quota(s, R) === 1 && c.quota(ns, R) === 0, (s, a, ns) => c.rule(ns, 'CRATE', 'AUTO')); } },
    { h: 'Sixteen moves.', p: 'Six to spell the rule, three to meet it in the gate column, the shove, three to board it on its way back, and three for the drive.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 16, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 16 is the shortest' }; } },
  ],
};

/* ------------------------------------------------------------------ 12.3 */
K['12.3'] = {
  walk: [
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
    ['ru', 'Push IS up into the top row, beside AUTO.'],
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
    { h: 'It has four shoves, two to reach the bot\'s column and two for the bot, so it arrives spent.', p: 'Shoves by the bot count, and KEEP keeps the count across restarts. With fewer than two left below the gate it can never get through: one more leaves it stuck in the gateway.',
      check: c => { const H = c.kind('room')[0], a = c.dead(s => c.pos(s, H)[2] === 0 && c.pos(s, H)[1] >= 6 && c.quota(s, H) < 2), b = c.unreachable(s => c.pos(s, H)[2] === 0 && c.pos(s, H)[1] < 5 && c.quota(s, H) !== 0);
        return c.all([a, b], 'of the ' + c.fmt(a.n) + ' positions reachable, the ' + c.fmt(a.hits) + ' with the house below the gate and fewer than two shoves left are all lost; and no reachable position has the house upstairs with a shove left'); } },
    { h: 'Spent, the house is a door, and that is what makes upstairs possible.', p: 'A spent house is entered instead of shoved: you can walk through it, and a crate pushed into it stays inside until you push it out of the other side. With unlimited shoves there is no solution at all.',
      check: c => { const v = c.variant(t => t.rooms.forEach(r => { delete r.quota; })), r = v.shortest(); return { ok: !r.solved && !r.capped, n: r.n, say: 'with the quota lifted, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution' }; } },
    { h: 'The crate goes through the upper gate pushed by the house, with you aboard: so DISK IS AUTO must be spelled.', p: 'The upper gate\'s plate is inside the house. You cannot push the crate while you stand on it, and nothing else can stand on it; the house only moves by itself if DISK IS AUTO.',
      check: c => { const cr = c.kind('crate')[0];
        const a = c.always((s, a, ns) => !(ns[cr] === c.cell(3, 1) && s[cr] !== ns[cr]) || c.pos(ns, c.L.avatar)[2] === 1), b = c.without(c.on('rule'));
        return c.all([a, b], 'on every possible move, the crate enters the upper gate only while you are inside the house (' + c.fmt(a.n) + ' positions); and with no change of rules, an exhaustive search of ' + c.fmt(b.n) + ' positions finds no solution'); } },
    { h: 'DISK IS AUTO fits in one place, along the top row east of the shaft, and the crate has to wait inside the house while you build it.', p: 'AUTO and DISK stand in the shaft, where the crate must go. Nothing can get above AUTO to push it down, and the pocket east of it is sealed by the crate, IS and the wall, so it can only go east along the top row: the sentence ends there. There is no room to bring DISK round with the crate where it stands, and the house is the only place it can wait.',
      check: c => { const cr = c.kind('crate')[0], [D, I, A] = ['DISK', 'IS', 'AUTO'].map(w => c.word(w)[0]);
        const a = c.unreachable(s => c.rule(s, 'DISK', 'AUTO') && !(c.is(s, D, 4, 2) && c.is(s, I, 5, 2) && c.is(s, A, 6, 2))), b = c.without((s, m, ns) => c.pos(s, cr)[2] === 0 && c.pos(ns, cr)[2] === 1);
        return c.all([a, b], 'none of the ' + c.fmt(a.n) + ' reachable positions spells DISK IS AUTO anywhere else; and with the crate kept out of the house, an exhaustive search of ' + c.fmt(b.n) + ' positions finds no solution'); } },
    { h: 'Sixty-one moves.', p: 'Ten to ship the house and follow it, thirty-eight to clear the shaft, park the crate and spell the rule, thirteen to unpack the crate, board and ride.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 61, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 61 is the shortest' }; } },
  ],
};

module.exports = { version: 12, stages, key: K };
