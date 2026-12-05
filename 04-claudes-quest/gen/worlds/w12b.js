// World 12 — TAKEOFF, the finale: 12.4, the stage that needs every rule set at once.
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  // All eleven: the bot must launch the lab (one shove, so it has to glide: SLIP) east through the seam to the pad,
  // over a void that has to be gone first. The pen gate wants two plates: one inside the lab (getting in spends its
  // shove) and one at the foot of a pit in the yard. Every key moves both Claudes, so the DOWN that takes you into the
  // pit takes the one aboard off his plate: a word has to hold it, and the two words swap jobs across a restart. First
  // life: KEEP in the corner ends CLAUDE IS and VOID IS, SLIP holds the pit while the void is filled, and you restart
  // from the pocket. Second life: the lab is home with its shove and its passenger, every DOWN needs an UP, KEEP holds
  // the pit and SLIP spells CRATE IS SLIP.
  { id: '12.4', name: 'Hot reload', note: 'The passenger takes every step you take.',
    rules: plus([YOU, PUSH], BOTS, VOIDS), reset: true, rooms: [
      { map: [
        '======= =',
        ' .===>x1~',
        '=======@=',
        '==C======',
        '=BI @====',
        'VI ZK====',
        '=       =',
        '===     =',
        '=====a==='], wrap: 'x', quota: [[7, 1, 1]] },
      { map: ['a', ' '], doors: { d: 0 }, label: 'lab' }] },
];

const K = {};

/* ------------------------------------------------------------------ 12.4 */
// every Claude but the first taken off the map
const solo = t => { let seen = false; t.rooms.forEach(r => { r.map = r.map.map(row => row.replace(/[@+]/g, ch => { if (!seen) { seen = true; return ch; } return ch === '+' ? '.' : ' '; })); }); };

K['12.4'] = {
  walk: [
    ['ldld', 'Both Claudes move on every key. The one in the shaft under the lab only bumps his walls for now. The one in the pocket steps west, pushes SLIP down out of its mouth, and goes round it through the corner, where CLAUDE IS (down) and VOID IS (across) both end.'],
    ['rrr', 'Push SLIP east along the upper row, out of the way.'],
    ['lluu', 'Back to the pocket. The two UPs take the other Claude up too: the first shoves the lab into the niche, spending its one shove; the second is refused, so he walks in through its floor door.'],
    ['rd', 'Across the pocket, and push KEEP down. The DOWN walks the passenger straight back out of the door, into the lane. In this life that costs nothing, since the spent lab lets him in again, but in the lane a RIGHT would walk him into the void.'],
    ['lddrr', 'Round KEEP by the west, down to the lower row and east along it. The passenger bumps the closed gate, drops into the shaft and bumps there.'],
    ['uu', 'Up to KEEP\'s east side, and a bump against the bedrock. Both UPs lift the passenger: into the lane, then in through the door again.'],
    ['ldlu', 'Push KEEP west, go round under it and push it up into the word row. The passenger steps out on the DOWN, bumps the gate, and comes back in on the UP.'],
    ['ru', 'Round to its east side. The passenger climbs onto the lab\'s plate.'],
    ['l', 'Push KEEP into the corner: CLAUDE IS KEEP and VOID IS KEEP.'],
    ['drru', 'Down, east along the upper row, and a bump against the bedrock: it only lifts the passenger back onto his plate.'],
    ['drru', 'Down, east to the end of the lower row, and up to SLIP\'s east side.'],
    ['ll', 'Push SLIP west twice.'],
    ['dlluur', 'Round its west side to the cell above it.'],
    ['d', 'Push it down into the lower row.'],
    ['llu', 'West, and a bump against KEEP, wedged in the corner under IS: another lift for the passenger.'],
    ['rdr', 'Round to SLIP\'s west side and push it east, over the pit.'],
    ['urd', 'Round to its north side and push it down into the pit, onto the plate.'],
    ['u', 'Up, and the passenger is back on his plate: both plates are held, and the pen gate opens at the start of the next turn.'],
    ['luu', 'Back into the pocket. Meanwhile the bot walks out of its pen, through the gate and the lab\'s empty home, into the void: both are gone.'],
    ['x', 'Restart. Both Claudes are KEEP and stay where they are, the passenger inside the lab, which goes home to the lane with its shove back. The void is KEEP and stays gone. The bot goes back to its pen, and SLIP and KEEP go home, into the mouth of the pocket.'],
    ['du', 'Second life. The passenger must stay aboard: from the lab\'s floor a DOWN walks him out under it, and the only way back in spends the shove the bot needs. So every DOWN gets an UP. Push KEEP down and step back into the pocket.'],
    ['ldlu', 'Push SLIP down the same way, step into the corner, and bump against IS for the UP.'],
    ['rrd', 'Back east, and push KEEP down into the lower row.'],
    ['ru', 'East, and a bump against the bedrock to answer it.'],
    ['ll', 'Push SLIP west, next to the slot under CRATE IS.'],
    ['dru', 'Down, push KEEP east over the pit, and up.'],
    ['rd', 'Push KEEP down into the pit, onto the plate.'],
    ['llu', 'West and up. The UP puts the passenger back on his plate, and both plates are held again.'],
    ['l', 'Push SLIP into the slot under CRATE IS: CRATE IS SLIP. The gate opened at the start of this turn, and the bot walks into it.'],
    ['u', 'Any key: the bot shoves the lab, which glides east over the void\'s old cell, through the seam, and stops on the pad against the bedrock.'],
  ],
  steps: [
    { h: 'No Claude can hold the pit plate.', p: 'The pen gate wants two plates held: one inside the lab, which only the Claude under the lab can reach, and one at the foot of the pit in the yard. You get into the pit with a DOWN, and every key moves both Claudes: the DOWN takes the one in the lab off his plate, and the UP that puts him back takes you out of the pit. A word has to hold it.',
      check: c => { const cl = c.kind('claude'), r = c.unreachable(s => c.open(s, 'x') && cl.some(i => c.is(s, i, 5, 8))); r.say = 'no position with the gate open and a Claude in the pit occurs among the ' + c.fmt(r.n) + ' reachable positions'; return r; } },
    { h: 'The pit and the corner keep what goes in, so SLIP holds the pit while the void is filled.', p: 'Bedrock and words that never move wall in the pit, the corner and both places after CRATE IS: a word pushed into one stays there until a restart, so a wrong sentence (CRATE IS KEEP, CLAUDE IS SLIP) takes its word out of play for the rest of that life. The lab will glide across the void\'s cell, so the void has to go, and stay gone across a restart: getting aboard spends the lab\'s one shove, only a restart gives it back, and after that the lab stands between the bot and the void. That takes VOID IS KEEP when you restart, and the corner that ends VOID IS also ends CLAUDE IS. KEEP cannot hold the pit first and reach the corner after, so SLIP is the word in the pit.',
      check: c => { const vd = c.kind('void')[0], slip = c.word('SLIP')[0], keep = c.word('KEEP')[0], slots = [[5, 8], [2, 5], [3, 4], [1, 6]].map(([x, y]) => c.cell(x, y));
        const trap = c.always((s, a, ns) => a === 'x' || [slip, keep].every(w => slots.indexOf(s[w]) < 0 || ns[w] === s[w]));
        const r = c.without((s, a, ns, ev) => c.erased(ev, vd) && c.is(ns, slip, 5, 8));
        return c.all([trap, r], 'no move but a restart takes a word out of the pit, the corner or a place after CRATE IS (all ' + c.fmt(trap.edges) + ' moves between the ' + c.fmt(trap.n) + ' reachable positions checked); with the void forbidden to go while SLIP is in the pit, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution'); } },
    { h: 'So restart with CLAUDE IS KEEP and VOID IS KEEP standing, from inside the pocket.', p: 'The lab goes home to the lane with its shove back. The Claudes stay where they are, one of them still aboard, and the void stays gone. The words go home too, into the mouth of the pocket you started in, and only a Claude inside the pocket can push KEEP back down: be there when you restart.',
      check: c => { const you = c.thing(4, 4), r = c.without((s, a) => a === 'x' && (c.is(s, you, 3, 4) || c.is(s, you, 4, 4)) && c.rule(s, 'CLAUDE', 'KEEP') && c.rule(s, 'VOID', 'KEEP')); r.say = 'with every restart from the pocket under CLAUDE IS KEEP and VOID IS KEEP forbidden, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution'; return r; } },
    { h: 'After the restart, KEEP holds the pit and SLIP writes CRATE IS SLIP.', p: 'The words are not KEEP, so whatever they spelled went home with them. The lab only glides if crates are SLIP, so CRATE IS SLIP has to be written after a restart, and KEEP is the word left to hold the pit when the bot shoves the lab.',
      check: c => { const keep = c.word('KEEP')[0];
        const r1 = c.without((s, a, ns, ev, f) => f && !c.rule(s, 'CRATE', 'SLIP') && c.rule(ns, 'CRATE', 'SLIP'), { flags0: 0, flag: (f, s, a) => f || (a === 'x' ? 1 : 0) });
        const r2 = c.without((s, a, ns, ev) => c.on('botpush')(s, a, ns, ev) && c.is(s, keep, 5, 8));
        return c.all([r1, r2], 'with CRATE IS SLIP forbidden to be written after a restart, no solution in ' + c.fmt(r1.n) + ' positions; with the bot\'s shove forbidden while KEEP is in the pit, none in ' + c.fmt(r2.n)); } },
    { h: 'After the restart, every DOWN needs an UP.', p: 'The lab is back in the lane with its shove, and the Claude inside goes up and down with every UP and DOWN you press. A DOWN from the lab\'s floor walks him out of its door, and the only way back in is to shove the lab up into the niche again: out of the bot\'s lane, with its shove spent. Until the bot is out of its pen, he stays aboard.',
      check: c => { const rider = c.thing(7, 2), bot = c.thing(5, 1), pen = c.cell(5, 1), r = c.unreachable((s, f) => f === 2 && c.E.won(c.L, s), { flags0: 0, flag: (f, s, a, ns) => a === 'x' ? 1 : f === 1 && c.room(s, rider) === 1 && c.room(ns, rider) !== 1 && ns[bot] === pen ? 2 : f });
        r.say = 'no solution has him leave the lab after its last restart while the bot is still in its pen (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: 'Eighty-one moves.', p: 'Fifty-seven to board the lab, write the KEEP sentences, put SLIP in the pit and send the bot into the void, ending in the pocket; the restart; twenty-three to put KEEP in the pit, write CRATE IS SLIP and watch the launch.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 81, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 81 is the shortest' }; } },
    { h: 'Every rule set is load-bearing.', p: 'Take any one away and the stage cannot be solved: no shove, no restart (or nothing kept by one), one Claude instead of two, no change of rules, no door, no plate, no glide, no refused shove, no bot, no void erased, no trip through the seam.',
      check: c => { const v = c.variant(solo).shortest(), agents = { ok: !v.solved && !v.capped, n: v.n, say: 'with one Claude, no solution in ' + c.fmt(v.n) + ' positions' };
        return c.all([
          c.without(c.on('push')),
          c.all([c.fewest((s, a) => a === 'x', 1), c.without(c.on('kept'))]),
          agents,
          c.without(c.on('rule')),
          c.without(c.on('door')),
          c.without(c.on('toggle')),
          c.without(c.on('slide')),
          c.without(c.on('denied')),
          c.without(c.on('bot', 'botpush')),
          c.without(c.on('erase')),
          c.without(c.on('seam')),
        ], 'eleven exhaustive searches, one per rule set, each with that rule set\'s event forbidden (or, for the second Claude, removed): none finds a solution'); } },
  ],
};

module.exports = { version: 12, stages, key: K };
