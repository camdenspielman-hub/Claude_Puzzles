// Unit tests of the rules engine: one small position per rule, checked move by move.
const E = require('../src/engine.js'); const { show } = require('../gen/util.js');
let pass = 0, fail = 0;
const C = [['CLAUDE', 'YOU'], ['CRATE', 'PUSH'], ['WALL', 'STOP']];
const mk = (map, o) => { o = o || {}; return E.compile(Object.assign({ id: 't', rules: C }, o, { rooms: [Object.assign({ map }, o.room || {})].concat(o.rooms || []) })); };
const play = (L, moves, s) => { s = s || L.init; for (const a of moves) { const n = E.step(L, s, a); if (n) s = n; } return s; };
const txt = (L, s) => show(L, s).split('\n').map(r => r.replace(/^  \|/, '').replace(/\|$/, '')).filter(r => r.length && !r.startsWith('room')).join('/');
function t(name, got, want) { if (got === want) pass++; else { fail++; console.log('FAIL', name, '\n   got  ', JSON.stringify(got), '\n   want ', JSON.stringify(want)); } }

// --- plates and gates
{ const L = mk(['@$a x .']); let s = play(L, 'r'); t('crate on plate', txt(L, s), ' @$ x .');
  t('gate open', E.gates(L, s)[L.gate[4]], 1); t('gate closed at start', E.gates(L, L.init)[L.gate[4]], 0);
  s = play(L, 'rr', L.init); t('claude follows onto the plate, so the gate stays open', txt(L, s), '  @$x .'); s = play(L, 'rrrr', L.init); t('...and then shuts behind the crate, which he cannot follow', txt(L, s), '  a@$ .'); }
{ const L = mk(['@ $x .']); t('closed gate blocks the crate', txt(L, play(L, 'rrr')), ' @$x .'); }
{ const L = mk(['@ a x ', '  $   ']); let s = play(L, 'rr'); t('claude holds plate', E.gates(L, s)[1], 1); s = play(L, 'rrr'); t('claude steps off and gate reads closed next turn', txt(L, play(L, 'rrrrr')), '  a@x /  $   '); }
{ const L = mk(['@$x a']); t('a closed gate cannot be entered, even to push', txt(L, play(L, 'r', Int16Array.from([1, 2]))), ' @$ a'); t('but what is in it may leave', txt(L, play(L, 'r', Int16Array.from([2, 0]))), '$ x@a'); }
// --- slip
{ const L = mk(['@$    #'], { rules: C.concat([['CRATE', 'SLIP']]) }); t('slip crate slides to wall', txt(L, play(L, 'r')), ' @   $#'); }
{ const L = mk(['@     #', '       '], { rules: C.concat([['CLAUDE', 'SLIP']]) }); t('slip claude', txt(L, play(L, 'r')), '     @#/       '); t('slip claude down', txt(L, play(L, 'd')), '      #/@      '); }
{ const L = mk(['@ $  $ '], { rules: C.concat([['CLAUDE', 'SLIP']]) }); t('sliding claude pushes until blocked', txt(L, play(L, 'r')), '   @$$ '); }
{ const L = mk(['@$ a x '], { rules: C.concat([['CRATE', 'SLIP']]) }); t('slide over plate does not hold; gate stops it', txt(L, play(L, 'r')), ' @ a$x '); }
// --- quota
{ const L = mk(['@$    '], { room: { quota: [[1, 0, 2]] } }); let s = play(L, 'rrrr'); t('quota 2', txt(L, s), '  @$  '); t('quota left', E.quota(L, s, 1), 0); t('unlimited', E.quota(L, s, 0), -1); }
{ const L = mk(['@$    #'], { rules: C.concat([['CRATE', 'SLIP']]), room: { quota: [[1, 0, 1]] } }); const s = play(L, 'r'); t('a slide is one push', txt(L, s) + E.quota(L, s, 1), ' @   $#0'); t('and then it is spent', txt(L, play(L, 'rrrrr')), '    @$#'); }
{ const L = mk(['@1 .', '    '], { room: { quota: [[1, 0, 0]] }, rooms: [{ map: ['   '], doors: { l: 0 } }] }); const s = play(L, 'r'); t('spent room-crate is entered', L.cr[s[0]], 1); }
// --- auto
const BOT = C.concat([['BOT', 'AUTO'], ['BOT', 'PUSH']]);
{ const L = mk(['@  >  #', '       '], { rules: BOT }); let s = play(L, 'w'); t('bot walks', txt(L, s), '@   > #/       '); s = play(L, 'www'); t('bot turns at wall', txt(L, s), '@   < #/       '); t('facing', E.facing(L, s, 1), 2); }
{ const L = mk(['@ >$ #'], { rules: BOT }); t('bot pushes crate', txt(L, play(L, 'w')), '@  >$#'); t('bot blocked by crate turns and steps', txt(L, play(L, 'ww')), '@ < $#'); }
{ const L = mk(['@> <  '], { rules: BOT }); t('bots racing for one cell: the first in reading order takes it and is shoved back by the second', txt(L, play(L, 'w')), '@<<   '); }
{ const L = mk(['@><   ', '      '], { rules: BOT }); t('bots face to face: both turn; the one with room walks away', txt(L, play(L, 'w')), '@< >  /      '); }
{ const L = mk(['@>>   '], { rules: BOT }); t('bots in a train', txt(L, play(L, 'w')), '@ >>  '); }
{ const L = mk([' @ ', ' > ', '   '], { rules: BOT }); const s = E.step(L, L.init, 'd'); t('claude pushes bot and sets its facing; then it walks on, is blocked and turns', txt(L, s), '   / @ / ^ '); }
{ const L = mk(['@   ', 'BIA ', ' $  '], { rules: C }); let s = play(L, 'w'); t('crate is auto walks right', txt(L, s), '@   /BIA /  $ '); }
// --- erase
const VO = C.concat([['VOID', 'ERASE']]);
{ const L = mk(['@$~ .'], { rules: VO }); let s = play(L, 'r'); t('crate fills void', txt(L, s), ' @  .'); t('both erased', s[1] + ',' + s[2], '-1,-1'); }
{ const L = mk(['@~ '], { rules: VO }); const s = play(L, 'r'); t('claude erased', s[0], -1); t('nothing moves after', E.step(L, s, 'r'), null); }
{ const L = mk(['@$~  #'], { rules: VO.concat([['CRATE', 'SLIP']]) }); t('sliding crate stops in void', txt(L, play(L, 'r')), ' @   #'); }
{ const L = mk(['@$~ ', '    '], { rules: VO, reset: true }); let s = play(L, 'rx'); t('restart restores erased', txt(L, s), '@$~ /    '); }
{ const L = mk(['@$~ ', '    '], { rules: VO.concat([['VOID', 'KEEP']]), reset: true }); let s = play(L, 'rx'); t('KEEP void stays filled', txt(L, s), '@$  /    '); }
// --- wrap
{ const L = mk(['@  $'], { room: { wrap: 'x' } }); t('walking into the seam pushes what is beyond it', txt(L, play(L, 'l')), '  $@'); }
{ const L = mk([' $@ '], { room: { wrap: 'x' } }); t('push across the seam', txt(L, play(L, 'll')), '@  $'); }
{ const L = mk(['@$   '], { room: { wrap: 'x' }, rules: C.concat([['CRATE', 'SLIP']]) }); t('slip crate goes round and stops behind the pusher', txt(L, play(L, 'r')), '$@   '); }
{ const L = mk(['@    ', '  #  '], { room: { wrap: 'x' }, rules: C.concat([['CLAUDE', 'SLIP']]) }); t('slip claude full loop is no move', E.step(L, L.init, 'r'), null); }
{ const L = mk(['Y @CI', '     '], { room: { wrap: 'x' }, rules: [] }); t('sentence across the seam', E.sentences(L, L.init).length, 1); t('and it works', txt(L, play(L, 'd')), 'Y  CI/  @  '); }
// --- anti
{ const L = mk(['  @  '], { rules: C.concat([['CLAUDE', 'ANTI']]) }); t('anti', txt(L, play(L, 'r')), ' @   '); }
// --- keep / dead things / reset of quota and facing
{ const L = mk(['@&  ', '    '], { rules: C.concat([['DISK', 'PUSH'], ['DISK', 'KEEP']]), reset: true, room: { quota: [[1, 0, 2]] } }); let s = play(L, 'rx'); t('KEEP thing keeps its place and its spent quota', txt(L, s) + E.quota(L, s, 1), '@ & /    1'); }
{ const L = mk(['@$  ', '    '], { reset: true, room: { quota: [[1, 0, 2]] } }); let s = play(L, 'rx'); t('restart refills quota', txt(L, s) + E.quota(L, s, 1), '@$  /    2'); }
// --- places: a stage inside a hub
{
  const src = { id: 'w', world: true, start: 0, faces: 'all', places: [{ name: 'hub', rules: [['CLAUDE', 'YOU'], ['LEVEL', 'STOP']] }, { name: 'st', parent: 0, rules: C, reset: true }],
    rooms: [{ place: 0, map: ['     ', '@    ', '     '], more: [[2, 1, { room: 1, noun: 'LEVEL' }]] }, { place: 1, pass: true, doors: { l: 0 }, map: ['@$ .', 'CIY '] }] };
  const L = E.compile(src); let s = L.init;
  t('world: focus starts in hub', E.focusOf(L, s), 0);
  s = play(L, 'rr'); t('walk in through the door', L.cr[s[L.avatar]] + ':' + E.focusOf(L, s), '1:1');
  s = play(L, 'rrr', L.init); t('pushes inside', E.won(L, s), false); s = play(L, 'rrrr', L.init); t('stage won', E.won(L, s, 1), true);
  let s2 = play(L, 'x', s); t('reset returns natives and puts claude at the spawn', L.cx[s2[L.avatar]] + ',' + L.cx[s2[L.ents.findIndex(e => e.kind === 'crate')]], '0,1');
  const K = L.ents.findIndex(e => e.kind === 'crate'), C_ = L.ents.findIndex(e => e.text === 'CLAUDE');
  let sx = Int16Array.from(play(L, 'rr', L.init)); sx[L.avatar] = E.cell(L, 1, 2, 0); sx[K] = E.cell(L, 1, 1, 0); sx = play(L, 'll', sx); t('crate cannot leave by a pass door', L.cr[sx[K]] + ':' + L.cx[sx[K]], '1:0');
  let s3 = Int16Array.from(play(L, 'rr', L.init)); s3[L.avatar] = E.cell(L, 1, 1, 0); s3[C_] = E.cell(L, 1, 0, 0); s3[K] = E.cell(L, 1, 3, 1);
  const s4 = play(L, 'l', s3); t('a word may leave by the door', L.cr[s4[C_]] + ':' + L.cx[s4[C_]], '0:1');
  t('travel', E.focusOf(L, E.travel(L, L.init, 1)), 1);
  const back = E.reinstall(L, s4, 1); t('reinstall recalls the word', back[C_], L.init[C_]);
  // a sentence in the stage does not govern the hub; a sentence in the hub governs the stage
  t('hub props', E.propsOf(L, L.init, 0)[E.NOUN.CRATE], 0);
}
// --- places: the moves the hidden chain (Air Mail) is made of. A hub holds the crates of rooms a and b, a on the west.
{
  const HUB = [['CLAUDE', 'YOU'], ['LEVEL', 'STOP']];
  const world = (start, rules, rooms) => E.compile({ id: 'w', world: true, start, faces: 'all', places: [{ name: 'hub', rules: HUB }, { name: 'a', rules: rules[0] }, { name: 'b', rules: rules[1] }],
    rooms: [{ place: 0, map: [rooms[0]], more: [[0, 0, { room: 1, noun: 'LEVEL' }], [2, 0, { room: 2, noun: 'LEVEL' }]] }, { place: 1, pass: true, doors: { r: 0 }, map: rooms[1] }, { place: 2, pass: true, doors: { l: 0 }, map: rooms[2] }] });
  const at = (L, s, i) => !s ? 'the move is refused' : s[i] < 0 ? 'gone' : 'room ' + L.cr[s[i]] + ' (' + L.cx[s[i]] + ',' + L.cy[s[i]] + ')';
  const tok = (L, text) => L.ents.findIndex(e => e.kind === 'tok' && e.text === text);
  const SLIPPY = [['CLAUDE', 'YOU'], ['TEXT', 'SLIP']];
  // (1) shoved in room a, where TEXT IS SLIP, a word glides out of a's door, across the hub and into b's facing door, in one turn
  { const L = world(1, [SLIPPY, [['CLAUDE', 'YOU']]], ['     ', ['@Z  '], ['   #']]), s = E.step(L, L.init, 'r'), Z = tok(L, 'SLIP');
    t('a slip word glides out of a door and in at a facing door, one turn', at(L, s, Z) + ' / Claude ' + at(L, s, L.avatar), 'room 2 (2,0) / Claude room 1 (1,0)'); }
  // (2) gate x sits on b's door cell and its plate lies in b; the glide starts in a, and Claude stays in a
  { const L = world(1, [SLIPPY, [['CLAUDE', 'YOU'], ['CRATE', 'PUSH']]], ['     ', ['@Z  '], ['x   ', ' a $']]), Z = tok(L, 'SLIP'), K = L.ents.findIndex(e => e.kind === 'crate');
    t('a glide stops at a closed gate whose plate lies in another place', at(L, E.step(L, L.init, 'r'), Z), 'room 0 (1,0)');
    const held = Int16Array.from(L.init); held[K] = E.cell(L, 2, 1, 1);
    t('...and glides through while a crate holds that plate down, in a place Claude is not in', at(L, E.step(L, held, 'r'), Z), 'room 2 (3,0)'); }
  // (3) Claude leaves b by its west door onto a word in the hub: the exit shoves it, into a's east door
  { const L = world(2, [[['CLAUDE', 'YOU']], [['CLAUDE', 'YOU']]], [' T   ', ['   '], ['@  ']]), s = E.step(L, L.init, 'l'), T = tok(L, 'TEXT');
    t('leaving a room onto a word shoves it, and posts it into a facing door', at(L, s, T) + ' / Claude ' + at(L, s, L.avatar), 'room 1 (2,0) / Claude room 0 (1,0)'); }
}
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
