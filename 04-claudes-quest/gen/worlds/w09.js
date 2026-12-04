// Version 9 — UNSUPERVISED.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');
const stages = [
  { id: '9.0', name: 'Right of way', note: 'It shoves whatever is in its lane. Cross behind its back.',
    rules: plus(CLASSIC, BOTS), rooms: [{ map: [
      '####v####',
      '#### ####',
      '@ $     .',
      '#### ####'] }] },
  { id: '9.1', name: 'Helper and hazard', note: 'It delivers whatever you put in its path, in the direction it is walking.',
    rules: plus(CLASSIC, BOTS), rooms: [{ map: [
      '###.####',
      '#>    .#',
      '### ####',
      '###$$ ##',
      '###@  ##',
      '########'] }] },
  { id: '9.2', name: 'Shut it in', note: 'The gate opens on the bot’s timetable. Make the timetable stop.',
    rules: plus(CLASSIC, BOTS), rooms: [{ map: [
      '=========',
      '=>  ya===',
      '=========',
      '=@ .x   =',
      '======b =',
      '======  =',
      '========='], more: [[6, 4, '$']] }] },
  { id: '9.3', name: 'Wrong way round', note: 'The sentence ends on the dot. So should the crate.',
    rules: CLASSIC, rooms: [{ map: [
      '=========',
      '==B=   @=',
      '==I= =$==',
      '=  A    =',
      '========='], goals: [[2, 3, 'CRATE']] }] },
  { id: '9.4', name: 'Three roles', note: 'On ice a crate stops only against something. The bot is something.',
    rules: plus(CLASSIC, BOTS, ICE), rooms: [{ map: [
      '########',
      '#####v##',
      '#@$ . .#',
      '# $$#.##',
      '#   ####',
      '########'] }] },
  { id: '9.5', name: 'Service lift', note: 'The bot boards only what it cannot shove, and leaves by the door it came in.',
    rules: plus(CLASSIC, BOTS), rooms: [{ map: [
      '========',
      '=    ..=',
      '==== ===',
      '=>     =',
      '=   1$ =',
      '=@     =',
      '========'] }, { map: [' '], doors: { l: 0 } }] },
];
const K = {};
const bot = c => c.kind('bot')[0], crate = c => c.kind('crate')[0];
// a crate comes to rest on (x,y) in this move
const arrives = (c, x, y) => (s, a, ns) => c.kind('crate').some(i => !c.is(s, i, x, y) && c.is(ns, i, x, y));
// the AUTO thing shoved something onto (x,y) in this move
const botShoves = (c, x, y) => (s, a, ns, ev) => ev.moves.some(m => m.pushed && m.auto && m.to === c.cell(x, y));
const shortest = n => c => { const r = c.shortest(); return { ok: r.solved && r.path.length === n, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; };

/* ------------------------------------------------------------------ 9.0 */
K['9.0'] = {
  walk: [
    ['www', 'Wait three turns. The bot walks down its lane, through the crossing at (4,2), to the bottom.'],
    ['rr', 'Step up to the crate and push it to the edge of the crossing. The bot comes back up through the crossing in front of it.'],
    ['r', 'Onto the crossing, as the bot reaches the top of its lane.'],
    ['r', 'Off it again, while the bot is still one step from the crossing on its way back down.'],
    ['rrr', 'Three more pushes to the dot. The bot walks behind Claude.'],
  ],
  steps: [
    { h: 'Anything left in the bot’s lane is lost.', p: 'The bot walks up and down column 4 and shoves whatever is in front of it. A crate standing on the crossing when the bot steps there is shoved up or down the lane into a dead end, where Claude can only push it further in.',
      check: c => c.dead(s => c.is(s, crate(c), 4, 0) || c.is(s, crate(c), 4, 1) || c.is(s, crate(c), 4, 3)) },
    { h: 'The crate can step onto the crossing only while the bot is at the top of its lane, or on its last step up to it.', p: 'From anywhere else the bot reaches the crossing on its next step and shoves the crate off it, or is standing there already. From the top it needs two steps to come back: time to push the crate on and off again.',
      check: c => c.always((s, a, ns) => c.is(s, crate(c), 4, 2) || !c.is(ns, crate(c), 4, 2) || c.is(s, bot(c), 4, 0) || (c.is(s, bot(c), 4, 1) && c.facing(s, bot(c)) === 'u')) },
    { h: 'Ten key presses is the least possible.', p: 'Pushing straight away, the crate would reach the crossing on the third key press, when the bot is standing on it. Three waits put that third push at the moment the bot is leaving for the top.',
      check: shortest(10) },
  ],
};

/* ------------------------------------------------------------------ 9.1 */
K['9.1'] = {
  walk: [
    ['uu', 'Two pushes up: the first crate goes through the gap and into the corridor just as the bot arrives from the west, and the bot shoves it on east in the same turn.'],
    ['dd', 'Claude steps back down while the bot delivers that crate to the dot at the east end.'],
    ['rrul', 'Round to the east side of the other crate and push it one step west, under the gap.'],
    ['dl', 'Back round below it.'],
    ['uuu', 'Up through the gap, across the corridor and into the notch. The crate crosses the corridor behind the bot, which is walking east.'],
  ],
  steps: [
    { h: 'Claude can never move a crate along the top corridor.', p: 'A crate gets into the corridor only through the gap, pushed up from below, and then Claude is underneath it. He can never get to either side of it.',
      check: c => c.always((s, a, ns, ev) => !ev.moves.some(m => m.pushed && !m.auto && c.L.cy[m.from] === 1 && c.L.cx[m.to] !== c.L.cx[m.from])) },
    { h: 'So the bot fills the dot at the east end of the corridor.', p: 'It walks the corridor end to end and shoves whatever is in front of it. A crate it shoves east stops against the wall, on the dot.',
      check: c => c.without(botShoves(c, 6, 1)) },
    { h: 'A crate the bot shoves west is lost.', p: 'West of the gap the bot can only be east of the crate, so it only ever pushes it further into the corner, and Claude cannot reach it. So the crate has to be in the corridor when the bot comes from the west, walking east.',
      check: c => c.dead(s => c.kind('crate').some(i => c.is(s, i, 1, 1) || c.is(s, i, 2, 1))) },
    { h: 'Thirteen key presses is the least possible.', p: 'The other crate is for the notch. It crosses the corridor in two pushes, which have to fall between two visits of the bot.',
      check: shortest(13) },
  ],
};

/* ------------------------------------------------------------------ 9.2 */
K['9.2'] = {
  walk: [
    ['wwrr', 'Wait two turns, then walk onto the dot as the bot goes through gate y (held open by the crate on plate b) and steps onto plate a.'],
    ['r', 'Gate x is open for this one turn: step into it. The bot turns back off the plate and x shuts with Claude standing in it, which does not stop him leaving.'],
    ['wwrrrddl', 'Wait for the bot’s next lap, and walk round below the crate.'],
    ['u', 'Push the crate up off plate b. Claude is standing on b himself now, so y stays open.'],
    ['rul', 'Step off b (y shuts), go round and push the crate west, next to x.'],
    ['d', 'Back onto b: y opens as the bot comes east towards it.'],
    ['u', 'Off again. The bot walks into y, which was open when the turn began; when the turn ends y has shut behind it.'],
    ['w', 'The bot steps onto plate a and x opens. It cannot go back through y, so it stays on the plate, and x stays open.'],
    ['ll', 'Push the crate through x and onto the dot.'],
  ],
  steps: [
    { h: 'Gate x is open exactly while the bot stands on plate a.', p: 'Nothing else can reach a. And on its patrol the bot stands there for one turn only: the next turn it meets the wall and walks back.',
      check: c => c.always((s, a, ns) => c.open(s, 'x') === c.is(s, bot(c), 5, 1)) },
    { h: 'x stays open two turns running only if gate y is shut.', p: 'For the bot to stay on a, its way back must be blocked, and the only way back is through y.',
      check: c => c.always((s, a, ns) => !(c.open(s, 'x') && c.open(ns, 'x')) || !c.open(s, 'y')) },
    { h: 'The crate needs x open two turns running, so every solution ends with the bot shut in on plate a.', p: 'A crate pushed into a gate cell has to be pushed out of it again next turn, through a gate that is still open. Claude himself can slip through in one turn, on the bot’s timetable; the crate cannot.',
      check: c => c.neverEnds(s => !c.is(s, bot(c), 5, 1) || c.open(s, 'y')) },
    { h: 'Whoever pushes the crate off plate b ends up standing on it.', p: 'With wall to its west, the crate cannot be pushed sideways off b, only up or down, and the pusher steps into its place. So Claude holds y open himself, and chooses the turn it shuts: the turn the bot walks into y.',
      check: c => c.always((s, a, ns) => !(c.is(s, crate(c), 6, 4) && !c.is(ns, crate(c), 6, 4)) || c.is(ns, c.L.avatar, 6, 4)) },
    { h: 'Twenty-two key presses is the least possible.', p: 'Claude first has to get through x the only way he can, on the timetable, because b and the crate are on the far side.',
      check: shortest(22) },
  ],
};

/* ------------------------------------------------------------------ 9.3 */
K['9.3'] = {
  walk: [
    ['ldu', 'Push the crate down the shaft into the bottom row, and climb back out.'],
    ['lldd', 'Along the top and down the stair at column 4.'],
    ['l', 'Push AUTO onto the dot: CRATE IS AUTO. From next turn the crate walks. It was last shoved down, so it walks into the floor, turns round and heads up the shaft.'],
    ['rrrr', 'Walk east along the bottom row, under the shaft while the crate is up it, to the far end. The crate comes back down behind Claude.'],
    ['l', 'Push it west. Now it faces west, and it takes another step by itself in the same turn.'],
    ['ww', 'Wait two turns. The crate walks west, shoves AUTO off the dot and stops there: the sentence is broken.'],
  ],
  steps: [
    { h: 'Without CRATE IS AUTO the crate never reaches the dot.', p: 'Claude gets into the bottom row down the stair, which puts him west of the crate, or down the shaft behind it, which puts him above it. Either way he can only push it east, into the corner. Pushed up the shaft instead, it is stuck in the top row.',
      check: c => c.without((s, a, ns) => c.rule(ns, 'CRATE', 'AUTO')) },
    { h: 'The sentence can only be spelled with AUTO on the dot.', p: 'CRATE and IS are wedged in a one-wide column, CRATE against the top wall, and cannot move. The only place for the third word is under IS, and that is the dot.',
      check: c => c.always((s, a, ns) => !c.rule(ns, 'CRATE', 'AUTO') || c.is(ns, c.word('AUTO')[0], 2, 3)) },
    { h: 'The crate has to walk west along the bottom row under its own power.', p: 'Until it does, Claude cannot get east of it there (step 1).',
      check: c => c.without((s, a, ns, ev) => ev.moves.some(m => m.auto && !m.pushed && m.i === crate(c) && c.L.cy[m.from] === 3 && c.L.cx[m.to] < c.L.cx[m.from])) },
    { h: 'The sentence has to be broken before the crate can rest on the dot, and the quickest way is to let the crate break it.', p: 'While the sentence stands, AUTO is on the dot. The walking crate can shove it off as it walks on. Claude can break the sentence himself, by pushing AUTO west, but then he has to come down the shaft behind the stranded crate and push it home by hand: 25 key presses at best.',
      check: c => { const r = c.still(c.on('botpush')), sh = c.shortest(); return c.all([c.neverEnds(s => c.rule(s, 'CRATE', 'AUTO')), { ok: r.ok && sh.solved && r.path.length === 25 && sh.path.length < 25, n: r.n, say: 'with every shove by a walking thing removed, the best is ' + (r.path || '').length + ' inputs, against ' + sh.path.length + ' with it (' + c.fmt(r.n) + ' positions searched)' }]); } },
    { h: 'Fifteen key presses is the least possible.', p: 'The crate has to be in the bottom row and heading west, with Claude out of its way. Dropping it down the shaft first lets it walk up and back while Claude slips underneath to its east side.',
      check: shortest(15) },
  ],
};

/* ------------------------------------------------------------------ 9.4 */
K['9.4'] = {
  walk: [
    ['r', 'Push the first crate east. On ice it glides all the way to the far dot (6,2), across the lane before the bot steps down into it.'],
    ['lddru', 'Round below the second crate and push it up into the top row.'],
    ['lu', 'Back to its west side.'],
    ['r', 'Push it east. It glides into the lane and stops against the first crate; the bot, coming down, shoves it onto the dot at (5,3).'],
    ['ddru', 'Round below the third crate and push it up into the top row.'],
    ['lu', 'Back to its west side.'],
    ['r', 'Push it east while the bot is standing in the lane at (5,2). It stops against the bot, on (4,2).'],
  ],
  steps: [
    { h: 'A crate the bot shoves up its lane is lost.', p: 'At the top of the lane, (5,1), it has walls on three sides and the bot below it.',
      check: c => c.dead(s => c.kind('crate').some(i => c.is(s, i, 5, 1))) },
    { h: 'Only the bot can put a crate on (5,3).', p: 'That dot is the bottom of the lane. It has walls on three sides, so a crate gets there only by being shoved down from (5,2), and in every solution it is the bot, coming down the lane, that does it.',
      check: c => c.without(botShoves(c, 5, 3)) },
    { h: 'The far dot (6,2) has to be filled before the lane dot (5,3).', p: 'For the bot to shove a crate down, the crate has to stop at (5,2), in the lane. Gliding east, it stops there only against something on (6,2).',
      check: c => c.before(arrives(c, 5, 3), arrives(c, 6, 2)) },
    { h: 'The crate for (4,2) stops against the bot.', p: 'Nothing fixed stops a crate on (4,2): it has walls above and below, and gliding east it needs something standing on (5,2). Every solution has a crate come to rest there while the bot is on (5,2).',
      check: c => c.without((s, a, ns) => arrives(c, 4, 2)(s, a, ns) && c.is(s, bot(c), 5, 2)) },
    { h: 'Sixteen key presses is the least possible.', p: 'The bot plays a different part for each crate: out of the way, a pusher, a wall.',
      check: shortest(16) },
  ],
};

/* ------------------------------------------------------------------ 9.5 */
const lift = c => c.kind('room')[0];
const boards = c => (s, a, ns, ev) => ev.moves.some(m => m.i === bot(c) && c.L.cr[m.from] === 0 && c.L.cr[m.to] === 1);
K['9.5'] = {
  walk: [
    ['wwwww', 'Wait five turns, while the bot walks to the east end of its row.'],
    ['rrr', 'Walk along the bottom to stand under the lift.'],
    ['u', 'Push the lift up into the bot’s row, under the shaft, as the bot walks away west.'],
    ['dr', 'Round to the crate.'],
    ['u', 'Push it up behind the lift, as the bot turns and comes back east.'],
    ['l', 'Step under the lift. The bot walks into the lift’s door; the crate holds the lift still, so the bot goes in.'],
    ['uu', 'Push the lift up the shaft before the bot can walk out. In the shaft its door faces a wall; at the top the bot steps out, heading west.'],
    ['wwwww', 'Wait. The bot walks to the west end of the top row, turns, and shoves the lift east.'],
    ['d', 'Claude goes down; the bot shoves the lift onto the far dot.'],
    ['d', 'It walks into the lift again, which is against the wall now…'],
    ['r', '…and straight back out, heading west.'],
    ['rul', 'Round to the east side of the crate and push it west, under the shaft.'],
    ['dl', 'Round below it.'],
    ['uu', 'Up the shaft, arriving at the top just as the bot comes east: it shoves the crate onto the near dot.'],
  ],
  steps: [
    { h: 'Claude can never move anything east along the top row.', p: 'He reaches the top row only by the shaft at column 4. Whatever he pushes up the shaft arrives with him underneath it, and he can never get to its west side.',
      check: c => c.always((s, a, ns, ev) => !ev.moves.some(m => m.pushed && !m.auto && c.L.cr[m.from] === 0 && c.L.cy[m.from] === 1 && c.L.cx[m.to] > c.L.cx[m.from])) },
    { h: 'So the bot has to work the top row, and the only way up is inside the lift.', p: 'The lift is a crate with a one-square room inside and a door on its west side. Every solution carries the bot up the shaft in it and lets it out at the top.',
      check: c => c.without((s, a, ns, ev) => ev.moves.some(m => m.i === bot(c) && c.L.cr[m.from] === 1 && c.L.cr[m.to] === 0 && c.L.cy[m.to] === 1)) },
    { h: 'The bot boards only a lift it cannot shove, so the crate has to stand behind it.', p: 'Walking into the door side, the bot shoves the lift if it can and goes in only if it cannot. Under the shaft, at (4,3), the lift is held still only by something on (5,3), and step 4 rules out Claude.',
      check: c => c.without((s, a, ns, ev) => boards(c)(s, a, ns, ev) && c.is(s, crate(c), 5, 3)) },
    { h: 'Claude must already be standing under the lift when the bot gets in.', p: 'A one-square room holds the bot for a single turn: on the next it walks out of the same door, the other way. Claude has to push the lift up the shaft in that turn, before the bot moves.',
      check: c => c.without((s, a, ns, ev) => boards(c)(s, a, ns, ev) && c.is(ns, c.L.avatar, 4, 4)) },
    { h: 'The lift ends on the far dot and the crate on the near one.', p: 'The crate cannot go up first: it would block the top of the shaft, and only the bot can move it from there. So the lift is the first thing the bot shoves east to the wall, and the crate comes up the shaft into the space behind it.',
      check: c => c.neverEnds(s => c.is(s, lift(c), 5, 1)) },
    { h: 'Thirty key presses is the least possible.', p: 'Lift and crate have to be in place under the shaft as the bot comes east, with Claude under the lift; then the crate has to come up the shaft just as the bot passes it again.',
      check: shortest(30) },
  ],
};

module.exports = { version: 9, stages, key: K };
