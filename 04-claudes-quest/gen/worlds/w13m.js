// The hidden chain, Air Mail: no stages, just the way the title's two empty cells get filled, played across the
// world after it ships. `meta` is the chain as legs [inputs, what they do] from the title spawn (6,1);
// `metaKey` is its deduction, proved by gen/meta.js (each check is an expression over the context `c` defined there).

const meta = [
  ['rr', 'From the title spawn (6,1), into the QUEST crate: lobby (0,3). The lobby’s door is on row 3, the row of the version crates. Then into v7’s west door, at (0,1).'],
  ['rrrurrd', 'v7, where TEXT IS SLIP: every word slides. To (2,1), and knock YOU east: it slides and stops on (5,1) against SLIP. Round by (3,0), (4,0), (5,0), and knock YOU down: it slides onto plate a (5,2) and stops on the bedrock under it. Gate x, on the east door, opens.'],
  ['r', 'Knock SLIP east from (6,1). It slides through the open gate, out of v7’s east door onto lobby (2,3), into v8’s west door and along v8’s row 1, and stops on (5,1) against IS. One key, three rooms.'],
  ['rrrr', 'Follow it: v7 (7,1), (8,1), out onto lobby (2,3), and into v8’s west door at (0,1).'],
  ['rrrrurdldr', 'v8, where nothing slides yet. To (4,1), round by (4,0) to (5,0), and push SLIP down to (5,2). Round by (4,1) to (4,2), and push SLIP east to (6,2), under IS.'],
  ['uurrrrr', 'Up to (5,0) and east along row 0, the row TEXT will come in by, out of v8’s east door onto lobby (4,3), and straight on into v9’s west door: the corridor, at (0,1).'],
  ['rrrrrrl', 'v9, where TEXT IS AUTO: it walks only while Claude is in the room. Walk to (4,1). Step onto the crossing (5,1) while TEXT is above or below it: TEXT is pinned in its shaft. Step on to (6,1), and TEXT drops into (5,1) behind you. Shove it west, and it keeps walking west by itself. Where TEXT is in its bob depends on how long you have spent in v9 before: if TEXT is on (5,1) when you reach (4,1), wait once (Space) before stepping on. From the phase it is installed in, no wait is needed.', { v9: true }],
  ['llllll', 'Follow it out. TEXT walks out of the west door onto lobby (4,3) and stops: nobody watches the lobby. Your own exit lands on (4,3) and shoves it west into v8’s crate, whose east door faces it. TEXT is posted into v8 at (8,0).'],
  ['ll', 'Into v8 by its east door: the entry step shoves TEXT to (7,0), the next one to (6,0). Column 6 reads TEXT IS SLIP, top to bottom.'],
  ['dl', 'Down to (7,1) and shove IS west. Rules are read at the start of the turn, so IS slides the whole way although the shove breaks its own sentence: along v8’s row 1, out of the west door, through v7 and the gate YOU is holding open, out of v7, across the lobby and out of its door onto the title. It stops against QUEST at (4,1), its one shove spent.'],
  ['llllllll', 'Back along v8’s row 1, out onto lobby (2,3), and into v7’s east door, which is still open because YOU is still on the plate: v7 (8,1).'],
  ['lldlldllurul', 'To (6,2), and knock YOU west off the plate: it stops on (2,2) against marker 7.3. Round to (2,3) and knock it up: it stops on (2,1) under marker 7.1. Round to (3,1) and knock it west: out of v7, across the lobby, onto the title, where it stops on (5,1) against IS. The title reads CLAUDE ’S QUEST IS YOU.'],
  ['llll', 'Walk out after it: v7 (0,1), lobby (0,3), title (6,1). QUEST IS YOU: one more arrow and the crate that holds the whole game walks with you.'],
];

const metaText = 'Air Mail is the chain that fills the title. Four words sit in plain sight in v7 SLIP, v8 QUOTA and v9 UNSUPERVISED, and none of them can simply be carried: IS has one shove (429 after that), YOU slides on ice with no brakes, and TEXT walks only while someone watches. The doors of v8, the lobby and v7 line up into one rail that ends in the title’s empty cells. Spell TEXT IS SLIP upright around IS in v8, and one shove sends IS sliding through five rooms into the socket, while YOU, parked on v7’s plate, holds the gate open for it from a room Claude is not in. Then fire YOU home along the same rail. CLAUDE ’S QUEST IS YOU, and the crate that holds the whole game walks.';

// Each check is an expression over `c` (gen/meta.js) that returns true or false; the helpers it calls write the verdict.
// c.search(name) is one of the shared searches in gen/meta.js; c.after(k) is the position after the first k legs.
const metaKey = { steps: [
  { h: 'Seven words live outside the stages, and IS can be shoved only once.',
    p: 'Count every word tile that is not inside a stage: CLAUDE, ’S and QUEST on the title; YOU and SLIP in v7; IS in v8; TEXT in v9. Stages never use these words, and nothing gets out of a sealed stage. IS carries a 1: one shove, and the second one gets a 429.',
    check: `c.built(c.census().slice().sort().join(', ') === ["CLAUDE title (1,1)", "'S title (2,1)", "QUEST title (3,1)", "YOU v7 (3,1)", "SLIP v7 (6,1)", "IS v8 (6,1)", "TEXT v9 (5,0)"].sort().join(', '), 'the word tiles outside the sealed stages are ' + c.census().join(', '))
      && (s => c.played(c.at(s, 'IS', 'v8', 5, 1) && c.quota(s, 'IS') === 0 && c.denied(s, 'l'), 'IS shoved west from (7,1) before TEXT arrives moves one cell, to (5,1), with no shove left, and the next shove is refused'))(c.run(c.after(5), 'uurrdl'))` },
  { h: 'A word gets into the socket only by moving west from (6,1), and a word on (4,1) never leaves. The first word to slide in stops on (4,1), against QUEST: so IS must come first, and YOU second.',
    p: 'The empty cells (4,1) and (5,1) have the bedrock shelf below and the top of the screen above, and QUEST, which cannot move, closes them from the west. A word on (4,1) cannot be pushed out in any direction: there is nowhere to stand to push it. The sentence needs IS on (4,1) and YOU on (5,1).',
    check: `c.built([4, 5].every(x => c.L.stat[c.cell('title', x, 2)]) && ['u', 'd', 'l', 'r'].every(d => c.room('title').doors[d] < 0), 'bedrock lies under (4,1) and (5,1), and the title has no doors')
      && c.moves(c.search('rail'), (s, a, ns, ev) => c.still(s, ns, 'CLAUDE', "'S", 'QUEST') && (!c.at(s, 'IS', 'title', 4, 1) || c.at(ns, 'IS', 'title', 4, 1)) && ['YOU', 'IS'].every(w => c.arrivals(ev, w, 'title', [[4, 1], [5, 1]]).every(d => d === 'l')), "CLAUDE, 'S and QUEST never move, IS never leaves (4,1), and every word that enters (4,1) or (5,1) is moving west")
      && c.some(c.search('rail'), s => c.at(s, 'YOU', 'title', 5, 1), 'YOU in the socket on (5,1)')
      && c.moves(c.search('title'), (s, a, ns) => c.still(s, ns, 'CLAUDE', "'S", 'QUEST', 'IS', 'YOU'), "CLAUDE 'S QUEST IS YOU never moves")
      && (s => c.played(c.at(s, 'YOU', 'title', 4, 1), 'YOU knocked west along v7’s row 1 before IS flies slides onto the title and stops on (4,1), against QUEST'))(c.run(c.after(3), 'dlldllurul'))` },
  { h: 'IS cannot be shoved out of v8 without a slide: it has one shove. So it has to slide, from v8 all the way to (4,1), in one go.',
    p: 'A shoved word moves one cell unless it is SLIP, and a glide is part of the shove that started it. Without a slide, the one shove moves IS one cell, and it stays in v8. With one, a single shove can carry it through every room on its way.',
    check: `c.none(c.search('v8early'), s => !c.in(s, 'IS', 'v8'), 'IS outside v8')
      && (x => c.played(c.at(x.s, 'IS', 'v8', 6, 1) && c.quota(x.s, 'IS') === 1 && c.at(x.ns, 'IS', 'title', 4, 1) && c.quota(x.ns, 'IS') === 0, 'the shot, one input, takes IS from v8 (6,1) to title (4,1) and spends its one shove'))(c.input(10, 2))` },
  { h: 'The rail: v8’s row 1, the lobby, v7’s row 1, the lobby again, the title. A word sliding west along it stops in the socket; pushed any other way, IS stays in v8.',
    p: 'v8’s west door is on row 1 and opens onto lobby (2,3). v7’s crate stands on the same lobby row and has doors on both sides on row 1. The lobby’s own door is on row 3 too, and leaving the lobby lands on the title at (6,1), beside the crate. So a word sliding west out of v8’s row 1 crosses v7 and comes out on the title.',
    check: `c.built(c.room('v8').doors.l === 1 && c.room('v7').doors.l === 1 && c.room('v7').doors.r === 1 && ['v7', 'v8'].every(p => c.L.cy[c.L.init[c.crateOf(p).i]] === c.room('lobby').doors.l), 'v8’s west door and both of v7’s side doors are on row 1, and the crates of v7 and v8 stand on lobby row ' + c.room('lobby').doors.l + ', the row of the lobby’s door')
      && (x => c.played(c.trail(x.ev, 'IS').join(' ') === 'v8 lobby v7 lobby title', 'in the shot IS passes through ' + c.trail(x.ev, 'IS').join(', ')))(c.input(10, 2))
      && c.moves(c.search('v8'), (s, a, ns) => !c.in(s, 'IS', 'v8') || c.in(ns, 'IS', 'v8') || (a === 'l' && c.at(s, 'IS', 'v8', 6, 1) && c.at(s, 'Claude', 'v8', 7, 1)), 'IS leaves v8 only when Claude on (7,1) shoves it west')` },
  { h: 'IS slides only if TEXT IS SLIP stands in v8 when the turn starts, and the shove that breaks the sentence still slides all the way.',
    p: 'IS is TEXT, so TEXT IS SLIP spelled in v8 makes it slippery there. Rules are read once, at the start of the turn: pulling IS out of its own sentence breaks the sentence only from the next turn on, and the slide belongs to this one.',
    check: `(x => c.played(c.spelled(x.s, 'v8', 'TEXT', 'SLIP') && !c.spelled(x.ns, 'v8', 'TEXT', 'SLIP') && c.at(x.ns, 'IS', 'title', 4, 1), 'TEXT IS SLIP stands in v8 when the shot starts and is gone when it ends, and IS still slides to title (4,1)'))(c.input(10, 2))
      && (s => c.played(c.at(s, 'IS', 'v8', 5, 1), 'the same shove from (7,1) before TEXT arrives moves IS one cell only'))(c.run(c.after(5), 'uurrdl'))` },
  { h: 'So the sentence stands upright around IS: TEXT on (6,0), IS on (6,1), SLIP on (6,2), and the shot is fired from (7,1).',
    p: 'IS cannot be shoved before the shot (it has one shove), so the sentence passes through (6,1). Read left to right it would need TEXT on (5,1), in the way of the rail, and SLIP on (7,1), where the shooter has to stand. Top to bottom it fits.',
    check: `c.moves(c.search('v8'), (s, a, ns) => !c.in(s, 'IS', 'v8') || c.in(ns, 'IS', 'v8') || (c.at(s, 'TEXT', 'v8', 6, 0) && c.at(s, 'SLIP', 'v8', 6, 2) && c.at(s, 'Claude', 'v8', 7, 1) && a === 'l'), 'IS leaves v8 only with TEXT on (6,0) and SLIP on (6,2), shoved west from (7,1)')
      && c.some(c.search('v8'), s => !c.in(s, 'IS', 'v8'), 'IS gone from v8')` },
  { h: 'In v8 a word in row 0 or row 2 never comes back to row 1. SLIP must come in by the west door, onto row 1, and go down and east to (6,2); TEXT has to end in row 0, and the east door, on row 0, delivers it there.',
    p: 'Nobody can stand above row 0, and row 3 is bedrock and stage markers from wall to wall, so nobody stands below row 2 either: a word in row 0 or 2 can be pushed along its row, never back into row 1. The west door is the only door onto row 1; the floor door leads only to the floor, below row 3.',
    check: `c.built(c.solidRow('v8', 3) && c.room('v8').doors.l === 1 && c.room('v8').doors.r === 0, 'row 3 of v8 is bedrock and markers from wall to wall; its west door is on row 1, its east door on row 0')
      && c.every(c.search('floor8'), s => c.row(s, 'Claude') === 4, 'Claude on the floor, row 4')
      && ['v8early', 'v8'].every(g => c.moves(c.search(g), (s, a, ns) => ['TEXT', 'IS', 'SLIP'].every(w => !(c.in(s, w, 'v8') && c.row(s, w) !== 1 && c.in(ns, w, 'v8') && c.row(ns, w) === 1)), 'no word in v8 moves from row 0 or 2 into row 1'))` },
  { h: 'Gate x, on v7’s east door, is on the rail: plate a must be held down while IS is fired from v8, and YOU is the only word left to hold it.',
    p: 'A gate is judged at the start of the turn, wherever Claude is. TEXT and SLIP are in the sentence and IS is the shot, so the plate-holder must be YOU. With the plate empty, IS stops spent on lobby (2,3), against the shut gate.',
    check: `c.built(JSON.stringify(c.plates('v7', 'x')) === '[["v7",5,2]]', 'gate x has one plate, a, at v7 (5,2)')
      && (x => c.played(c.gate(x.s, 'v7', 'x') && c.at(x.s, 'YOU', 'v7', 5, 2) && c.in(x.s, 'Claude', 'v8'), 'when the shot starts, Claude is in v8, YOU is on plate a and gate x is open'))(c.input(10, 2))
      && (s => c.played(c.at(s, 'IS', 'lobby', 2, 3) && c.quota(s, 'IS') === 0 && !c.gate(s, 'v7', 'x'), 'shot with the plate empty (YOU knocked west first), IS stops spent on ' + c.where(s, 'IS')))(c.trapShot())` },
  { h: 'YOU has no brakes. It stops on plate a only by sliding down column 5, after stopping on (5,1) against something on (6,1). With no other word in v7, YOU never reaches the plate.',
    p: 'In v7 TEXT IS SLIP, so every word slides until something stops it. Plate a has bedrock under it, so a word sliding down column 5 stops on it. To be knocked down from (5,1), YOU must first come to rest there, which takes a brake on (6,1): SLIP, where it stands.',
    check: `c.none(c.search('v7bare'), s => c.at(s, 'YOU', 'v7', 5, 2), 'YOU on plate a (5,2)')
      && c.moves(c.search('v7'), (s, a, ns) => !c.at(ns, 'YOU', 'v7', 5, 2) || c.at(s, 'YOU', 'v7', 5, 2) || (c.at(s, 'YOU', 'v7', 5, 1) && a === 'd'), 'YOU arrives on plate a only knocked down from (5,1)')
      && c.moves(c.search('v7'), (s, a, ns) => !(c.at(ns, 'YOU', 'v7', 5, 1) && c.moved(s, ns, 'YOU')) || c.at(ns, 'SLIP', 'v7', 6, 1), 'YOU comes to rest on (5,1) only against SLIP on (6,1)')` },
  { h: 'So in v7: YOU east, YOU down onto the plate, and then SLIP east. It slides through the open gate and delivers itself to v8’s row 1.',
    p: 'SLIP can get to v8 only through the east door while the gate is open, that is, while YOU holds the plate. Knocked east then, it crosses lobby (2,3), enters v8 by its west door, and stops against IS on (5,1): in row 1, where it is needed.',
    check: `c.moves(c.search('v7'), (s, a, ns) => !(c.in(s, 'SLIP', 'v7') && c.in(ns, 'SLIP', 'v8')) || c.at(s, 'YOU', 'v7', 5, 2), 'SLIP gets from v7 to v8 only while YOU is on plate a')
      && (x => c.played(c.trail(x.ev, 'SLIP').join(' ') === 'v7 lobby v8' && c.at(x.ns, 'SLIP', 'v8', 5, 1), 'leg 3 is one input: SLIP slides from v7 (6,1) across the lobby to v8 (5,1), against IS'))(c.input(3, 1))` },
  { h: 'TEXT walks only while Claude is in v9, and from the floor it can never leave its shaft. From the corridor it can be let past and shoved west, and then it walks itself out onto lobby (4,3), where it stops.',
    p: 'TEXT IS AUTO is a rule of v9 alone, and AUTO things act only in the room Claude is in. From the floor door nothing reaches the shaft. In the corridor: stand on the crossing (5,1) while TEXT is above or below, step on to (6,1), and it comes down into (5,1) behind you; shove it west and it keeps walking, out of the west door. In the lobby it is not AUTO.',
    check: `c.none(c.search('v9floor'), s => !(c.in(s, 'TEXT', 'v9') && c.col(s, 'TEXT') === 5), 'TEXT out of its shaft (column 5)')
      && c.built(c.has(c.start, 'v9', 'TEXT', 'AUTO') && !c.has(c.start, 'lobby', 'TEXT', 'AUTO'), 'TEXT IS AUTO holds in v9 and not in the lobby')
      && (s => c.played(c.at(s, 'TEXT', 'lobby', 4, 3) && c.in(s, 'Claude', 'v9'), 'after leg 7 and five steps west, TEXT has walked out onto lobby (4,3), with Claude still in the corridor'))(c.run(c.after(7), 'lllll'))
      && c.moves(c.search('courier'), (s, a, ns) => !(c.at(s, 'TEXT', 'lobby', 4, 3) && c.in(s, 'Claude', 'v9') && c.in(ns, 'Claude', 'v9')) || c.at(ns, 'TEXT', 'lobby', 4, 3), 'TEXT on lobby (4,3) stays put for as long as Claude stays in v9, waiting included')` },
  { h: 'Nothing can stand east of TEXT on lobby (4,3): that cell is v9’s crate. The one push west is Claude’s own exit from v9, and it posts TEXT into v8’s east door.',
    p: 'Leaving a room is a step like any other, and it shoves what it lands on. Claude’s exit from v9 lands on (4,3) and shoves TEXT west into v8’s crate, whose east door faces it: TEXT arrives in v8 at (8,0), already in row 0.',
    check: `c.built(c.L.init[c.crateOf('v9').i] === c.cell('lobby', 5, 3), 'v9’s crate stands on lobby (5,3)')
      && c.moves(c.search('courier'), (s, a, ns) => !(c.at(s, 'TEXT', 'lobby', 4, 3) && !c.at(ns, 'TEXT', 'lobby', 4, 3)) || (c.in(s, 'Claude', 'v9') && c.at(ns, 'Claude', 'lobby', 4, 3) && c.at(ns, 'TEXT', 'v8', 8, 0)), 'TEXT leaves lobby (4,3) only when Claude walks out of v9 onto it, and it lands on v8 (8,0)')
      && c.some(c.search('courier'), s => c.at(s, 'TEXT', 'v8', 8, 0), 'TEXT on v8 (8,0)')` },
  { h: 'Two pushes west put TEXT on (6,0). Column 6 now reads TEXT IS SLIP and cuts the room in two, and the shooter’s cell (7,1) is on the east side, the side TEXT came in by.',
    p: 'With TEXT, IS and SLIP stacked in column 6 and a marker under them in row 3, nobody crosses from the west half of v8 to the east half without breaking the sentence. The shot is fired by coming in at the east door, as TEXT did.',
    check: `(s => c.played(c.at(s, 'TEXT', 'v8', 6, 0) && c.spelled(s, 'v8', 'TEXT', 'SLIP'), 'after leg 9 TEXT is on (6,0) and TEXT IS SLIP is spelled in v8'))(c.after(9))
      && c.none(c.search('v8west'), s => c.at(s, 'Claude', 'v8', 7, 1), 'Claude on (7,1)')` },
  { h: 'After the shot YOU is still on the plate, so v7’s east door is still open. Two stage markers are YOU’s brakes back to row 1, and from there it is fired west along the rail, onto the title against IS.',
    p: 'Knocked west off the plate, YOU slides along row 2 and stops on (2,2) against the marker of 7.3; knocked up, it stops on (2,1) under the marker of 7.1; knocked west from (3,1), it slides out of v7, across the lobby and onto the title, and stops on (5,1) against IS. Shift+R in v7 would put YOU back on (3,1) at once, but v7, v8 and v9 ship as one bundle: it sends IS home from the socket too.',
    check: `c.built(c.thingAt('v7', 1, 2).stage === '7.3' && c.thingAt('v7', 2, 0).stage === '7.1', 'the markers of 7.3 and 7.1 stand on v7 (1,2) and (2,0)')
      && (s => c.played(c.gate(s, 'v7', 'x') && c.at(s, 'YOU', 'v7', 5, 2), 'when leg 11 starts, YOU is on plate a and gate x is open'))(c.after(10))
      && (s => c.played(c.at(s, 'YOU', 'v7', 2, 2), 'four inputs into leg 12, YOU is on (2,2)'))(c.run(c.after(11), 'lldl'))
      && (s => c.played(c.at(s, 'YOU', 'v7', 2, 1), 'five more, it is on (2,1)'))(c.run(c.after(11), 'lldlldllu'))
      && (s => c.played(c.at(s, 'YOU', 'title', 5, 1) && c.at(s, 'IS', 'title', 4, 1), 'at the end of the leg it is on title (5,1), beside IS'))(c.after(12))
      && (s => c.played(c.home(s, 'YOU') && c.home(s, 'IS'), 'Shift+R in v7 when leg 12 starts puts YOU back on v7 (3,1), and IS back on v8 (6,1) with its shove'))(c.run(c.after(11), 'X'))` },
  { h: 'CLAUDE ’S QUEST IS YOU reads as QUEST IS YOU: the crate that holds the whole game is YOU, and walks with the arrows.',
    p: '’S is glue, not a word the rules read, so the title spells QUEST IS YOU. The QUEST crate, with the lobby and every room of the game inside it, moves with every arrow, and with the socket full no walk on the title can break the sentence.',
    check: `(s => c.played(c.sentencesIn(s, 'title').join() === 'QUEST IS YOU' && c.questIsYou(s), 'after all ' + c.inputs.length + ' inputs the title spells QUEST IS YOU and nothing else'))(c.after(c.META.length))
      && (t => c.played(!!t && c.at(t, 'Claude', 'title', 6, 2) && c.at(t, 'crate', 'title', 7, 2), 'one more DOWN moves Claude to (6,2) and the QUEST crate to (7,2)'))(c.step(c.after(c.META.length), 'd'))
      && c.every(c.search('title'), s => c.questIsYou(s), 'QUEST IS YOU')` },
] };

module.exports = { version: 13, stages: [], meta, metaText, metaKey };
