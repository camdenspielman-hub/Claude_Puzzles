// World 12 — TAKEOFF, the finale: 12.4, the stage that needs every rule set at once.
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  // All eleven: the bot must launch the lab (one shove, so it has to glide: SLIP) east through the seam to the pad, and
  // must first fill the void in its path. The pen gate wants two plates: one inside the lab (getting in spends its shove)
  // and one in the corner where a single KEEP ends CLAUDE IS and VOID IS. A restart then refills the lab with a Claude
  // still aboard and the void still gone; the other Claude writes CRATE IS SLIP in the second life and holds the corner.
  { id: '12.4', name: 'Hot reload', note: 'A restart puts the lab back with its shove. It does not ask who is inside.',
    rules: plus([YOU, PUSH], BOTS, VOIDS), reset: true, rooms: [
      { map: [
        '======= ====',
        ' .===>x1  ~ ',
        '======= ====',
        '==C====  ===',
        '=BI===== ===',
        'VIa== =  ===',
        '=@    = ====',
        '= Z K = = @=',
        '====  =   =='], wrap: 'x', quota: [[7, 1, 1]] },
      { map: [' a ', '   ', '   '], doors: { d: 1 }, label: 'lab' }] },
];

const K = {};

/* ------------------------------------------------------------------ 12.4 */
// every Claude but the first taken off the map
const solo = t => { let seen = false; t.rooms.forEach(r => { r.map = r.map.map(row => row.replace(/[@+]/g, ch => { if (!seen) { seen = true; return ch; } return ch === '+' ? '.' : ' '; })); }); };

K['12.4'] = {
  walk: [
    ['rrrrdd', 'Both Claudes move on every key. The one in the yard (west) walks east along the middle row and down past KEEP; the one in the corridor (east) only bumps his walls.'],
    ['ldll', 'West under KEEP, while the east Claude starts down and round his corridor.'],
    ['u', 'Push KEEP north, into the middle row.'],
    ['uurul', 'Two UPs carry the east Claude up his corridor (KEEP is against bedrock, so the west one stays put). Round to KEEP\'s east side and push it west.'],
    ['ul', 'The east Claude climbs; push KEEP west again, into the column under the corner.'],
    ['dl', 'Down, and push SLIP west out of the way.'],
    ['u', 'Push KEEP up into the corner. It now ends CLAUDE IS KEEP and VOID IS KEEP, and it stands on the yard\'s plate. The east Claude reaches the cell under the lab.'],
    ['uu', 'Shove the lab up into the niche (its one shove, spent), and step up again: refused a push, you walk in through its floor door.'],
    ['uu', 'Up to the plate inside. Both plates are held: the pen gate opens at the start of the next turn.'],
    ['uuudr', 'The bot walks out, east along the lane, into the void: both are gone. Meanwhile step off the plate (the bot is already out) and bring the west Claude round to the cell west of KEEP\'s home.'],
    ['x', 'Restart. Both Claudes are KEEP and stay where they are, the east one inside the lab, which goes home to the lane with its shove back. The void is KEEP and stays gone. The bot, KEEP and SLIP go home.'],
    ['rdruu', 'Second life: CRATE IS SLIP must be written. KEEP is back across the way, so push it east, go round below it, and push it up twice, into the pocket at the top of the east column. Aboard, the east Claude drifts round the lab with every key.'],
    ['llll', 'West along the middle row to the end of it.'],
    ['drr', 'Down, and push SLIP east twice.'],
    ['urrddl', 'Round to its south side. The last LEFT puts the east Claude on the lab\'s door cell: a DOWN now would walk him out.'],
    ['u', 'Push it north, and the east Claude off the door cell.'],
    ['ru', 'Round to its east side.'],
    ['lll', 'Push SLIP west three times, into the slot under CRATE IS: CRATE IS SLIP.'],
    ['u', 'Up into the corner, onto the yard\'s plate. (The east Claude, in the lab\'s top-west corner, only bumps.)'],
    ['r', 'A bump for the west Claude; it steps the east one back onto his plate. Both plates are held.'],
    ['uu', 'The bot walks into the gate and shoves the lab: it glides east over where the void was, through the seam, and stops on the pad against the bedrock.'],
  ],
  steps: [
    { h: 'Only the bot can put the lab on the pad.', p: 'The pad is at the west end of the lane, against bedrock, so the lab has to come the long way: east, through the seam. It has one shove, so that is one glide, and the only thing that can stand west of it in the lane is the bot.',
      check: c => c.without(c.on('botpush')) },
    { h: 'The bot also has to walk into the void.', p: 'A gliding lab that meets the void is erased with it, so the void has to go first, and the bot is the one to fill it. A Claude can walk into the void too, but he never comes back: whatever keeps the void gone keeps him gone. The bot comes back to its pen on the restart, ready for the launch.',
      check: c => { const bot = c.thing(5, 1), r = c.without((s, a, ns, ev) => c.erased(ev, bot)); r.say = 'with the bot\'s fall into the void forbidden, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution'; return r; } },
    { h: 'Getting aboard spends the lab\'s one shove.', p: 'The pen gate wants both plates, and one of them is inside the lab. From the corridor below you can only shove the lab up into the niche, and only once it is spent does the next step take you in through its door.',
      check: c => c.without(c.on('denied')) },
    { h: 'So restart, with CLAUDE IS KEEP and VOID IS KEEP standing.', p: 'A restart sends the lab home to the lane with its shove back. One KEEP in the corner of the yard ends both sentences and holds the yard\'s plate: the Claudes stay put, one of them still aboard, and the void stays gone.',
      check: c => { const r = c.without((s, a) => a === 'x' && c.rule(s, 'CLAUDE', 'KEEP') && c.rule(s, 'VOID', 'KEEP')); r.say = 'with every restart taken under CLAUDE IS KEEP and VOID IS KEEP forbidden, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution'; return r; } },
    { h: 'CRATE IS SLIP has to be written after the restart.', p: 'The lab only glides if crates are SLIP, and the words are not KEEP: whatever was spelled before the restart goes home with them. So the second life is a second job in the yard, with KEEP back across the way, while the other Claude rides inside the lab.',
      check: c => { const r = c.without((s, a, ns, ev, f) => f && !c.rule(s, 'CRATE', 'SLIP') && c.rule(ns, 'CRATE', 'SLIP'), { flags0: 0, flag: (f, s, a) => f || (a === 'x' ? 1 : 0) }); r.say = 'with CRATE IS SLIP forbidden to be written after a restart, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution'; return r; } },
    { h: 'After the last restart, the Claude aboard must never step out.', p: 'In the second life the lab is back in the lane with its shove, and the Claude inside moves on every key the other one uses. On the door cell a DOWN walks him out under the lab, and the only way back in is to shove the lab up into the niche again, which spends the shove the launch needs.',
      check: c => { const rider = c.thing(10, 7), r = c.unreachable((s, f) => f === 2 && c.E.won(c.L, s), { flags0: 0, flag: (f, s, a, ns) => a === 'x' ? 1 : f === 1 && c.room(s, rider) === 1 && c.room(ns, rider) !== 1 ? 2 : f });
        r.say = 'no solution has him leave the lab after its last restart (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: 'Fifty-nine moves.', p: 'Thirty to write the KEEP sentences, board the lab and send the bot into the void; the restart; twenty-eight to write CRATE IS SLIP, hold both plates and watch the launch.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 59, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions: 59 is the shortest' }; } },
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
