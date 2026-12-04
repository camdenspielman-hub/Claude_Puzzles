// Version 11 — SKIP.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '11.0', name: 'Edge case', note: 'The dot is behind the wall. So is everything else, from the other side.',
    rules: CLASSIC, rooms: [{ wrap: 'x', map: [
      '   #   ',
      '. @# $ ',
      '   #   '] }] },
  { id: '11.1', name: 'Ring buffer', note: 'Nothing can stop a crate under the middle dot. Almost nothing.',
    rules: plus(CLASSIC, ICE), rooms: [{ wrap: 'x', map: [
      '.====.=.',
      '$$ $    ',
      '      @ '] }] },
  { id: '11.2', name: 'Off by one', note: 'No walls, no edges, nothing to lean on.',
    rules: CLASSIC, rooms: [{ wrap: 'xy', map: [
      '@@$$ ',
      '     ',
      '     '], goals: [[0, 0, 'CLAUDE'], [3, 0, 'CLAUDE']] }] },
  { id: '11.3', name: 'Word wrap', note: 'There is one IS, and it is already holding you up.',
    rules: [], rooms: [{ wrap: 'x', map: [
      'C    ',
      'I  @ ',
      'Y BP ',
      '$  . '] }] },
  { id: '11.4', name: 'Baggage claim', note: 'The belt only stops when the luggage does.',
    rules: plus(CLASSIC, BOTS), rooms: [{ wrap: 'x', map: [
      '   ..> .. ',
      '$=$=$==$==',
      '     @    '] }] },
  { id: '11.5', name: 'Gift wrap', note: 'Neither box has a way out. Both need you inside.',
    rules: CLASSIC, rooms: [
      { map: [
        '  @2 1',
        ' $ #  ',
        '      '] },
      { wrap: 'xy', map: [
        '    ',
        '  .$',
        '    '], doors: { l: 1 }, label: 'big' },
      { wrap: 'xy', map: [
        '  .',
        '   ',
        '   '], doors: { r: 1 }, label: 'small' }] },
];

const K = {};
const best = n => c => { const r = c.shortest(); return { ok: r.solved && r.path.length === n, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; };
const jumps = (c, s, ns, i) => s[i] !== ns[i] && (Math.abs(c.pos(s, i)[0] - c.pos(ns, i)[0]) > 1 || Math.abs(c.pos(s, i)[1] - c.pos(ns, i)[1]) > 1);

K['11.0'] = {
  walk: [
    ['lll', 'The wall cuts the room in two, but the room wraps: walk west off the edge and Claude comes in at the east.'],
    ['ulld', 'Over the top of the crate and down on its west side.'],
    ['rr', 'Push it east twice: off the east edge, in at the west, onto the dot.'],
  ],
  steps: [
    { h: 'The wall goes all the way across.', p: 'Inside the room there is no way round it. The only way to the crate is off the west edge, which comes back in at the east.',
      check: c => c.without((s, a, ns) => jumps(c, s, ns, c.kind('claude')[0])) },
    { h: 'The crate has to go the same way.', p: 'The dot is on the other side of the wall too, so the crate must leave by the east edge and come in at the west.',
      check: c => c.without((s, a, ns) => jumps(c, s, ns, c.kind('crate')[0])) },
    { h: 'Keep it in the middle row and off the wall.', p: 'Pushed up or down, the crate can never come back: nobody can stand beyond the top or bottom row. Pushed west against the wall, it can never be pushed east again.',
      check: c => { const k = c.kind('crate')[0]; return c.dead(s => c.pos(s, k)[1] !== 1 || c.pos(s, k)[0] === 4); } },
    { h: 'So: through the seam, over the top, push twice.', p: '9 key presses is the least possible.', check: best(9) },
  ],
};

K['11.1'] = {
  walk: [
    ['llllu', 'West along the bottom and up into the gap between the crates.'],
    ['r', 'Shove the east crate. It glides east and stops against the west crate, which is the next cell along once you count through the seam: column 7, under a dot.'],
    ['dlllu', 'Round underneath and push the west crate up into the corner.'],
    ['r', 'Shove the middle crate east. It stops against the crate at column 7.'],
    ['dllu', 'Down, west through the seam, and push the column-7 crate up onto its dot.'],
    ['dllu', 'Walk to column 5 and step up into the ice row: you are standing where the last crate has to stop.'],
    ['r', 'Shove it east from there. Nothing in the row can stop it, so it goes once round the ring and stops behind you, on the cell you just left.'],
    ['dlu', 'Push it up onto the last dot.'],
  ],
  steps: [
    { h: 'A shoved crate glides until something stops it, and the ice row is a ring.', p: 'Each crate has to stop in the ice row right under a dot before it can go up. The only stoppers are other crates and Claude.',
      check: c => { const cr = c.kind('crate'); return c.always((s, a, ns) => cr.every(i => c.pos(ns, i)[1] !== 0 || c.pos(s, i)[1] === 0 || c.pos(s, i)[0] === c.pos(ns, i)[0])); } },
    { h: 'Do not fill the corner first.', p: 'The west crate is what stops the first glide under column 7: across the seam, it is the next cell east of 7. Push it up before anything has stopped against it, and the other two can no longer both be stopped under dots.',
      check: c => { const cr = c.kind('crate'), at = (s, x, y) => cr.some(i => c.is(s, i, x, y)); return c.dead(s => at(s, 0, 0) && !at(s, 7, 1) && !at(s, 7, 0)); } },
    { h: 'Under column 5, only Claude can stop it.', p: 'No crate ever comes to rest beside that cell. Stand where the crate must stop and shove it the other way: once round the ring, it stops behind you. This lap is the only way to fill the middle dot.',
      check: c => { const cl = c.kind('claude')[0], cr = c.kind('crate'), at = (s, x, y) => cr.some(i => c.is(s, i, x, y));
        return c.all([c.unreachable(s => at(s, 5, 1) && (at(s, 4, 1) || at(s, 6, 1))), c.without((s, a, ns) => cr.some(i => s[i] !== ns[i] && ns[i] === s[cl] && c.is(ns, i, 5, 1)))]); } },
    { h: 'So the middle dot is the last one.', p: 'The lap passes every other cell of the ice row, so another crate still in it would stop the glide early. Fill the middle dot while a corner is still empty and the stage is lost.',
      check: c => { const cr = c.kind('crate'), at = (s, x, y) => cr.some(i => c.is(s, i, x, y)); return c.dead(s => at(s, 5, 0) && (!at(s, 0, 0) || !at(s, 7, 0))); } },
    { h: 'Stop one crate at 7 against the west crate, one at 6 against that, and lap the last.', p: '24 key presses is the least possible.', check: best(24) },
  ],
};

const D = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
const desync = c => { const cl = c.kind('claude'); return (s, a, ns) => (s[cl[0]] !== ns[cl[0]]) !== (s[cl[1]] !== ns[cl[1]]); };
K['11.2'] = {
  walk: [
    ['urdl', 'Up through the top edge, east, and down through the bottom edge: the east Claude pushes the first crate down a row. Back west.'],
    ['dr', 'Down and east: push that crate in under the second one. The two crates now stand in a column.'],
    ['dru', 'Down, east, up. The west Claude steps up; the east one walks into the column of crates and stays where it is. One out of step.'],
    ['rddrud', 'Lay the crates side by side in the middle row, at its east end, and put one Claude at its west end: across the seam, the pair is the next thing west of him.'],
    ['l', 'West: that Claude walks into the pair (through the seam) and stays. Two out of step.'],
    ['dulr', 'Stand the crates in a column again, under the Claude in the top row.'],
    ['u', 'Up: that Claude walks into them (through the top edge) and stays, while the other steps up onto its dot. Three out of step, and done.'],
  ],
  steps: [
    { h: 'Two Claudes, one keyboard.', p: 'Both obey every key. While both move, the gap between them stays the same, and it has to change: from one apart to three.',
      check: c => c.without(desync(c)) },
    { h: 'Only a jammed crate can hold one back.', p: 'No walls, no edges. A Claude stops only when it walks into a crate that cannot move, and that means a crate with another crate right behind it.',
      check: c => { const cl = c.kind('claude'), cr = c.kind('crate'), dz = desync(c); return c.always((s, a, ns) => { if (!dz(s, a, ns) || !D[a]) return true; const st = s[cl[0]] === ns[cl[0]] ? cl[0] : cl[1], [x, y] = c.pos(s, st), nx = (x + D[a][0] + 5) % 5, ny = (y + D[a][1] + 3) % 3; const k = cr.find(i => c.is(s, i, nx, ny)), bx = (nx + D[a][0] + 5) % 5, by = (ny + D[a][1] + 3) % 3; return k !== undefined && s[k] === ns[k] && cr.some(i => c.is(s, i, bx, by)); }); } },
    { h: 'Side by side, they cannot be split sideways.', p: 'When the front one stops, the back one walks into it and stops too. So the first split must be up or down, then one sideways, then one up or down to bring them back into the same row: three at least.',
      check: c => { const cl = c.kind('claude'), dz = desync(c); const side = s => { const p = c.pos(s, cl[0]), q = c.pos(s, cl[1]); return p[1] === q[1] && ((p[0] - q[0] + 5) % 5 === 1 || (q[0] - p[0] + 5) % 5 === 1); }; return c.all([c.always((s, a, ns) => !(side(s) && (a === 'l' || a === 'r') && dz(s, a, ns))), c.fewest(dz, 3)]); } },
    { h: 'Build the jam three times.', p: '21 key presses is the least possible.', check: best(21) },
  ],
};

K['11.3'] = {
  walk: [
    ['llddr', 'Down the west side and come up under the word CRATE.'],
    ['u', 'Push CRATE up into the row of IS.'],
    ['lurr', 'Round and push it east twice, to the east edge. Across the seam, the next cell east is IS.'],
    ['lddrru', 'Back down, along the bottom (over the dot), and up on the east side of PUSH.'],
    ['ll', 'Push PUSH west twice.'],
    ['dlu', 'Down, west, up: PUSH goes in just east of IS. CRATE IS PUSH now reads through the seam, and CLAUDE IS YOU still stands.'],
    ['dll', 'Push the crate west twice: through the seam and onto the dot.'],
  ],
  steps: [
    { h: 'CLAUDE IS YOU must stay standing.', p: 'There is only one IS. Move it, or either word with it, and Claude is no longer YOU.',
      check: c => c.dead(s => !c.rule(s, 'CLAUDE', 'YOU')) },
    { h: 'The crate does not move yet.', p: 'Nothing makes it PUSH. CRATE IS PUSH has to be made.',
      check: c => c.without((s, a, ns) => c.rule(ns, 'CRATE', 'PUSH')) },
    { h: 'Borrow the IS, through the seam.', p: 'IS cannot move, so the new sentence has to read through it, west to east. West of IS is the edge, and across the seam that is column 4. CRATE goes at the east end of the row of IS, and PUSH just east of IS. (The words can also be lined up down column 4, but only by taking IS out of CLAUDE IS YOU.)',
      check: c => { const B = c.thing(2, 2), I = c.thing(0, 1), P = c.thing(3, 2); return c.always((s, a, ns) => !c.rule(ns, 'CRATE', 'PUSH') || !c.rule(ns, 'CLAUDE', 'YOU') || (c.is(ns, B, 4, 1) && c.is(ns, I, 0, 1) && c.is(ns, P, 1, 1))); } },
    { h: 'Then two pushes west.', p: '24 key presses is the least possible.', check: best(24) },
  ],
};

K['11.4'] = {
  walk: [
    ['wl', 'Wait one turn while the bot walks on, then step west under the crate below the dot at column 4.'],
    ['u', 'Push it up onto its dot, just after the bot has gone by.'],
    ['dll', 'West to column 2 while the bot goes round through the seam.'],
    ['u', 'Push the column-2 crate up the moment the bot arrives behind it. The bot carries it east until it touches the crate on 4. Two crates touching cannot be moved, so the bot is stopped, and turns round.'],
    ['dwwww', 'Step back down and wait while the bot goes back west through the seam.'],
    ['lllll', 'West through the seam to column 7. The bot meets the pair from the other side, turns again, and comes back east past you.'],
    ['u', 'Push the column-7 crate up onto its dot right behind it.'],
    ['drrr', 'East through the seam to column 0, while the bot turns at the pair once more and heads west.'],
    ['uw', 'Push the last crate up in front of it and wait. The bot carries it west, through the seam, until it touches the crate on 7: the last dot.'],
  ],
  steps: [
    { h: 'Columns 3 and 8 have bedrock under them.', p: 'Their crates have to come along the top row, and the one for dot 3 has to be carried in by the bot.',
      check: c => c.without((s, a, ns, ev) => ev.moves.some(m => m.pushed && m.auto && c.xy(m.to)[0] === 3 && c.xy(m.to)[1] === 0)) },
    { h: 'Two crates side by side on the top row never part.', p: 'Nothing can push two things at once. Anywhere but a pair of dots, touching crates lose the stage. So a crate the bot carries has to stop against a crate already sitting on the neighbouring dot, or against Claude standing on the belt.',
      check: c => { const cr = c.kind('crate'), at = (s, x) => cr.some(i => c.is(s, i, x, 0)); return c.dead(s => { for (let x = 0; x < 10; x++) if (x !== 3 && x !== 7 && at(s, x) && at(s, (x + 1) % 10)) return true; return false; }); } },
    { h: 'Work from below.', p: 'Claude never needs to set foot on the belt. Everything is in when you push each crate up: anchors just after the bot has passed, riders just as it arrives. The first finished pair is what turns the bot round to carry the other way.',
      check: c => { const cl = c.kind('claude')[0]; return c.still((s, a, ns) => c.pos(ns, cl)[1] === 0); } },
    { h: 'Anchor 4, ride 2 into 3; anchor 7, ride 0 into 8.', p: '24 key presses is the least possible.', check: best(24) },
  ],
};

// 11.5: room 1 is the big box (wedged in the corner), room 2 the small one. Neither has a way out.
const box = (c, r) => c.kind('room').find(i => c.L.innerOf[i] === r);
const into = (c, i, r) => (s, a, ns) => c.room(s, i) !== r && c.room(ns, i) === r;
K['11.5'] = {
  walk: [
    ['ddrruu', 'Down, east along the bottom (the wall is in the way on the middle row), and up into the gap between the two boxes.'],
    ['ll', 'Push the small box west twice, to column 1. Its door is on its east side, so the crate has to go in from the east, and column 2 is where the crate can come up.'],
    ['ddllu', 'Down, west along the bottom, and up behind the crate.'],
    ['r', 'Push the crate east, up to the wall: it is now under column 2.'],
    ['dru', 'Round below it and push it up into the top row, just east of the small box.'],
    ['drruul', 'Down, east under the wall, up to the top row, and west until Claude stands just east of the crate.'],
    ['l', 'Push it west: in through the small box\'s door, onto the doorstep.'],
    ['dllu', 'Round to the corner, west of the small box.'],
    ['rrrr', 'Push the small box east four times. The fourth push posts it through the big box\'s door, onto the doorstep inside.'],
    ['r', 'Walk in after it. The big box is wedged into the corner, so Claude goes in through its door and shoves the small box one cell further in.'],
    ['l', 'Step back west, towards the door. There is no way out: the seam brings Claude round to the east end of the row, and the step shoves the big box\'s crate west, onto its dot.'],
    ['uld', 'Over the top, and shove the crate back down off the dot, so that Claude can stand there. The small box has to end up just east of the crate, and the way there is west, round through the seam.'],
    ['l', 'Push the small box west, onto the doorstep.'],
    ['uru', 'Up, east, and up again, through the top seam: Claude comes in at the bottom row, where the crate is, and pushes it back up onto its dot.'],
    ['lul', 'Round behind the small box and push it west: through the seam to the east end of the row, right next to the crate.'],
    ['l', 'West again, through the seam, into the small box. With the crate behind it, it cannot move, so Claude goes in through its east door and shoves the crate on the doorstep one cell in.'],
    ['ll', 'Push that crate west twice. The second push takes it through the seam to the east end of the middle row.'],
    ['dlu', 'Down, west through the seam, and push it up onto the dot.'],
  ],
  steps: [
    { h: 'Nothing comes back out of a box.', p: 'Both boxes wrap both ways. Step out through a door and the seam brings you straight back in at the other side, so their doors only lead in: whatever goes into a box stays in it, Claude included.',
      check: c => c.always((s, a, ns) => c.L.ents.every(e => !(c.room(s, e.i) > 0 && c.room(ns, e.i) === 0) && !(c.room(s, e.i) === 2 && c.room(ns, e.i) !== 2))) },
    { h: 'So the small box goes into the big one, before Claude does.', p: 'A crate posted through a door stops on the doorstep, and neither dot is on a doorstep: each needs a push from inside. Claude can only end up inside both boxes if one is inside the other. The big box is wedged into the corner and never moves, so it is the outer one, and the small box has to be in it before Claude walks in. It is the seams that force this: if the small box wrapped only top to bottom, its east door would lead out, and the two boxes could be done one at a time.',
      check: c => { const P = box(c, 1), Q = box(c, 2), you = c.kind('claude')[0], v = c.variant(t => { t.rooms[2].wrap = 'y'; });
        const r = [c.always((s, a, ns) => s[P] === ns[P]), c.before(into(c, you, 1), into(c, Q, 1)), v.still(into(v, Q, 1))];
        return c.all(r, 'the big box never moves: ' + r[0].say + '; forbidding the small box to go in before Claude does leaves no solution (' + c.fmt(r[1].n) + ' positions searched); with the small box wrapping top to bottom only, the stage is solved without it ever entering the big box (' + (r[2].path || '').length + ' inputs)'); } },
    { h: 'Fill the small box before posting it.', p: 'Its door is on its east side. Once the small box is in the big one, that door faces inwards, where nothing from outside can reach it; and the big box\'s doorstep holds one thing at a time. Post the small box empty, or post the crate into the big box, and the stage is lost.',
      check: c => { const Q = box(c, 2), B = c.thing(1, 1), r = [c.before(into(c, Q, 1), into(c, B, 2)), c.dead(s => c.room(s, Q) === 1 && c.room(s, B) !== 2), c.dead(s => c.room(s, B) === 1)];
        return c.all(r, 'forbidding the crate to go into the small box before the small box is posted leaves no solution (' + c.fmt(r[0].n) + ' positions searched); of the ' + c.fmt(r[1].n) + ' positions reachable, ' + c.fmt(r[1].hits) + ' have the small box posted without the crate and ' + c.fmt(r[2].hits) + ' have the crate in the big box, and none of them can still be won'); } },
    { h: 'The crate comes up at column 2, so the small box waits at column 1.', p: 'Both boxes sit on the top row and can only slide along it: nobody can get above them. The crate has to come up into that row east of the small box and be pushed west into its door. Column 3 has the wall under it, and a crate brought up at column 4 sits right against the big box, where nobody can get east of it to push it west. So it comes up at column 2, with the small box at column 1. Not in the corner: from there nothing can ever push it east again.',
      check: c => { const Q = box(c, 2), B = c.thing(1, 1);
        return c.all([c.always((s, a, ns) => c.kind('room').every(i => c.room(ns, i) !== 0 || c.pos(ns, i)[1] === 0)), c.without((s, a, ns) => into(c, B, 2)(s, a, ns) && c.is(s, Q, 1, 0)), c.dead(s => c.is(s, B, 4, 0)), c.dead(s => c.is(s, Q, 0, 0))]); } },
    { h: 'Inside, the big box\'s own crate is the doorstop.', p: 'Claude can only walk into a box that cannot be shoved. The big box has no walls, and the only other thing in it is its own crate, so that crate has to stand right behind the small box, on the side away from its door, whenever Claude steps in. And once Claude is in, nothing in the big box moves again: its dot must already hold the crate or the small box.',
      check: c => { const Q = box(c, 2), A = c.thing(3, 1, 1), you = c.kind('claude')[0];
        const behind = s => { const [x, y] = c.pos(s, Q); return c.is(s, A, (x + 3) % 4, y, 1); };
        return c.all([c.always((s, a, ns) => !(c.room(s, you) === 1 && c.room(ns, you) === 2) || behind(s)), c.dead(s => c.room(s, you) === 2 && !c.at(s, 2, 1, 1).length)]); } },
    { h: 'Claude has to go through a seam inside the big box.', p: 'The box is a ring both ways, three rows by four. To push anything away from an edge, Claude has to stand beyond that edge, on the far side of a seam. Claude comes in behind the small box at the west end of the door row, the crate starts at the east end, and they have to finish side by side, crate west of box, with the dot filled. No solution gets there without Claude crossing a seam.',
      check: c => { const you = c.kind('claude')[0]; return c.without((s, a, ns) => c.room(s, you) === 1 && c.room(ns, you) === 1 && jumps(c, s, ns, you)); } },
    { h: 'Load the small box, post it, follow it in.', p: '50 key presses is the least possible. (Putting the small box on the big box\'s dot, with the crate parked behind it, takes 51.)',
      check: c => { const r = best(50)(c), q = c.canEnd(s => c.is(s, box(c, 2), 2, 1, 1)), n = (q.path || '').length;
        return c.all([r, { ok: q.ok && n === 51, n: q.n }], r.say + '; the shortest win with the small box on the big box\'s dot takes ' + n + ' inputs'); } },
  ],
};

module.exports = { version: 11, stages, key: K };
