// Version 4 — UPDATE.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '4.0', name: 'Load-bearing sentence', note: 'The rules were always in the room. Now you can see them.',
    rules: [YOU, PUSH], rooms: [{ map: [
      '           ',
      ' ######### ',
      ' #@     $# ',
      ' #       # ',
      ' #       # ',
      ' ###WIS### ',
      '           '], goals: [[9, 4, 'CRATE']] }] },

  { id: '4.1', name: 'Out of body', note: 'YOU is a word like any other.',
    rules: [PUSH, STOP], rooms: [{ map: [
      '==@= .   ',
      'CIY=     ',
      'BI =$$ # ',
      '== =   .#'] }] },

  { id: '4.2', name: 'Round trip', note: 'A pushed crate cannot turn that corner.',
    rules: [PUSH, STOP], rooms: [{ map: [
      '==@       ',
      'CIY     # ',
      'BI   #  # ',
      '     .### ',
      '$$  ###.  '] }] },

  { id: '4.3', name: 'You are the save file', note: 'Where do you want to be standing when everything else resets?',
    rules: CLASSIC, reset: true, rooms: [{ map: [
      '=====CI   ',
      '====   K  ',
      ' . $      ',
      '@  =====$=',
      ' . $      ',
      '======== ='], goals: [[8, 1, 'CRATE']] }] },
  { id: '4.4', name: 'Push order', note: 'Last in, first out.',
    rules: [YOU], rooms: [{ map: [
      '  ======',
      '.B $    ',
      ' I =====',
      '@P =====',
      '=  ====='] }] },
];

const K = {};

/* ------------------------------------------------------------------ 4.0 */
K['4.0'] = {
  walk: [
    ['ddrr', 'Walk down to the bottom wall, above the word WALL.'],
    ['d', 'Push the word down out of the wall. WALL IS STOP no longer reads, and every wall turns to a ghost.'],
    ['uuurrrr', 'Go back up and along the top row; the last step pushes the crate out of its corner and into where the wall used to count.'],
    ['ur', 'Step through the wall yourself to get above the crate.'],
    ['dd', 'Push it down twice onto the dot.'],
  ],
  steps: [
    { h: 'The dot is inside the wall.', p: 'The crate is in a corner where no push can move it, and its dot is drawn on a wall block. While walls stop things, neither fact can change.',
      check: c => c.without((s, a, ns) => !c.has(ns, 'WALL', 'STOP')) },
    { h: 'Three blocks of the bottom wall are words: WALL IS STOP.', p: 'Words can be pushed like crates. The sentence only counts while the three words are in a line. Push any one of them out of the row and walls stop being STOP: with no YOU, PUSH or STOP they are ghosts.',
      check: c => { const out = ['WALL', 'IS', 'STOP'].map(t => { const i = c.L.ents.findIndex(e => e.kind === 'tok' && e.text === t); return c.still((s, a, ns) => c.L.ents.some((e, j) => e.kind === 'tok' && j !== i && c.moved(s, ns, j))); }); return { ok: out.every(r => r.ok), n: out.reduce((a, r) => a + r.n, 0), say: 'the stage is solvable moving only WALL, only IS, or only STOP (three searches)' }; } },
    { h: 'With the walls ghosted, the crate goes through them.', p: 'Push the crate east into the wall column, walk through the wall to get above it, and push it down twice. Sixteen key presses is the least possible.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 16, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 4.1 */
K['4.1'] = {
  walk: [
    ['d', 'The only thing Claude can do: push YOU down one row. CLAUDE IS YOU breaks; CRATE IS YOU forms. Claude goes to sleep and the two crates wake up.'],
    ['urr', 'Both crates walk up and east together, side by side.'],
    ['d', 'Down: the left one drops a row. The right one is over the wall block and cannot.'],
    ['r', 'Right: now the lower one is blocked by that same block and the upper one moves. They are diagonal.'],
    ['lld', 'Slide both back west and down a row, keeping the offset.'],
    ['d', 'Down again: the left crate is on the floor already, so only the right one moves.'],
    ['r', 'Right: the right crate lands on the lower dot, under the block.'],
    ['uuu', 'Up three times. The crate on the lower dot is held by the block above it. The other climbs to the top dot.'],
  ],
  steps: [
    { h: 'Claude can never touch a crate.', p: 'He is sealed in the left-hand strip by a column of bedrock. Both crates and both dots are on the other side.',
      check: c => c.always((s, a, ns) => c.pos(ns, c.kind('claude')[0])[0] <= 2) },
    { h: 'So the crates have to move themselves: CRATE IS YOU.', p: 'On Claude\'s side there are only words. CRATE IS ends in a gap, and YOU is directly above the gap with Claude directly above that. One push down completes the lower sentence and breaks the upper one.',
      check: c => c.without((s, a, ns) => c.has(ns, 'CRATE', 'YOU')) },
    { h: 'It is a one-way switch.', p: 'After the push nothing on the left side is YOU, so no word ever moves again. The rest of the stage is the two crates walking in step, like the two Claudes of version 3.',
      check: c => c.always((s, a, ns) => c.L.ents.every((e, i) => e.kind !== 'tok' || !c.moved(s, ns, i) || (e.text === 'YOU' && s[i] === c.cell(2, 1) && ns[i] === c.cell(2, 2)))) },
    { h: 'The crates start side by side and must end two columns and three rows apart.', p: 'So one of them has to be held still, repeatedly. The single wall block does it: a crate beside it cannot move into it, and a crate under it cannot go up. The lower dot is directly under the block, which is why the last three moves are safe.',
      check: c => c.without((s, a, ns) => c.kind('crate').filter(i => c.moved(s, ns, i)).length === 1) },
    { h: 'Fourteen key presses is the least possible.', p: 'One push by Claude, thirteen steps by the crates.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 14, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 4.2 */
K['4.2'] = {
  walk: [
    ['d', 'Push YOU down: CRATE IS YOU. Claude sleeps on the square where the word was.'],
    ['urrr', 'The crates climb out of the corner and walk east along row 3.'],
    ['uur', 'Up two and right one: both crates are in row 1, the leader a step ahead and standing on top of the inner wall block.'],
    ['ddu', 'Down, down, up. The leader cannot go down through the block; the other drops two rows and comes back one. They are out of step now: the leader in the top row, the other tucked in behind the block.'],
    ['rrrr', 'The leader runs east along the top row to the far column. The trailing crate is boxed in and waits.'],
    ['dddd', 'Down the far column to the bottom-right corner.'],
    ['ll', 'Two steps west: the leader walks round the corner into the hook and onto its dot. The same two keys bring the other crate to (2,3), right under the word YOU.'],
    ['u', 'Up: the crate under YOU pushes it back into CLAUDE IS YOU. The crates stop being YOU. The one in the hook had a wall above it and did not move.'],
    ['d', 'Claude wakes on the same square as the word and pushes the crate back down a row.'],
    ['rddllu', 'Walk round it to its west side.'],
    ['rrr', 'Three pushes east, into the pocket.'],
  ],
  steps: [
    { h: 'The hook on the right cannot be reached by a pushed crate.', p: 'The dot at (7,4) is at the end of a passage that runs down the far column and then turns west. To push a crate west along the bottom you would have to stand east of it, outside the room. A pushed crate cannot turn that corner; a crate that IS YOU just walks round it.',
      check: c => c.without((s, a, ns) => c.has(ns, 'CRATE', 'YOU')) },
    { h: 'Crates that are YOU cannot finish the stage.', p: 'The other dot (5,3) is a pocket open only on its west side: it is entered with RIGHT. The hook is entered with LEFT. Whichever crate arrives second, the key that brings it in walks the first one back out. So when the last crate goes home the crates must no longer be YOU.',
      check: c => c.neverEnds(s => c.has(s, 'CRATE', 'YOU')) },
    { h: 'Only a crate can wake Claude, by pushing YOU back up.', p: 'While Claude sleeps the crates are the only things that move, and words can be pushed by anything that is YOU. The word sits at (2,2); a crate standing under it at (2,3) and moving up puts it back at (2,1).',
      check: c => { const y = c.L.ents.findIndex(e => e.kind === 'tok' && e.text === 'YOU'); return c.without((s, a, ns) => c.has(s, 'CRATE', 'YOU') && a === 'u' && s[y] === c.cell(2, 2) && ns[y] === c.cell(2, 1)); } },
    { h: 'The hook crate has to be round the corner before Claude is woken.', p: 'Once Claude is awake only he moves things, and he cannot push a crate round the hook: nothing he pushes can ever arrive on (8,4), the one cell the hook is entered from. (He could put himself back to sleep, but that only brings back the same problem.) So the crate walks itself in first — all the way onto the dot is simplest. The wake-up key is UP, and the hook has wall directly above it, so a crate sitting there stays put through it.',
      check: c => { const wake = (s, ns) => c.has(s, 'CRATE', 'YOU') && !c.has(ns, 'CRATE', 'YOU');
        const need = c.without((s, a, ns) => wake(s, ns) && (c.kindAt(ns, 'crate', 7, 4) || c.kindAt(ns, 'crate', 8, 4)));
        const never = c.always((s, a, ns) => c.has(s, 'CRATE', 'YOU') || c.pushed(s, a, ns).every(i => c.L.ents[i].kind !== 'crate' || ns[i] !== c.cell(8, 4)));
        return { ok: need.ok && never.ok, n: need.n, say: 'forbidding a wake-up with a crate on the hook dot (7,4) or the cell beside it (8,4) leaves no solution (' + c.fmt(need.n) + ' positions searched); and on every possible move, nothing Claude pushes arrives on (8,4)' }; } },
    { h: 'Claude finishes the pocket by hand.', p: 'Awake again, he is standing above the crate that woke him. Push it down, walk round to its west side, and push it east three times. 32 key presses in all is the least possible.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 32, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 4.3 */
K['4.3'] = {
  walk: [
    ['urrrrrrr', 'Out of the west pocket along the upper corridor, pushing the first crate east ahead of you.'],
    ['u', 'Under the loose word: push KEEP up into the top row. CLAUDE IS KEEP.'],
    ['dr', 'Back down and give the crate one more push east, clearing the top of the doorway.'],
    ['dd', 'Push the doorway crate down into the stub at the very bottom. It is wrecked, and the way south is open.'],
    ['llll', 'Walk west along the lower corridor and stop beside the third crate, on its east side — not on any cell a crate started on.'],
    ['x', 'Restart. All three crates and the word KEEP go back where they began. Claude does not.'],
    ['ll', 'He is east of the third crate: push it west onto its dot.'],
    ['rrrrrruu', 'Back east along the lower corridor. The doorway crate is home again, above you: push it up twice onto the top dot.'],
    ['llllll', 'You are in the upper corridor, east of the first crate: push it west onto its dot.'],
  ],
  steps: [
    { h: 'Every crate needs to be pushed from the side you cannot reach.', p: 'Claude starts in the west pocket. Two crates plug the two corridors and want to come west, toward him; the third stands in the doorway between the corridors and wants to go up. Each has to be pushed from its far side. Going along the top means shoving the upper crate ahead of you to the east end, where it can never come back; going along the bottom does the same to the lower crate; and the doorway crate can only be cleared by pushing it down a dead-end stub. Whatever you do to get behind one crate ruins another.',
      check: c => c.without((s, a) => a === 'x') },
    { h: 'A restart would fix the crates — and put Claude back in the pocket.', p: 'Unless he is KEEP. The words CLAUDE IS sit in the top row with a gap after them, and KEEP lies loose one row down. Pushed up from below, it completes CLAUDE IS KEEP.',
      check: c => c.without((s, a) => a === 'x' && c.has(s, 'CLAUDE', 'KEEP')) },
    { h: 'The useful place to be standing is the lower corridor.', p: 'After the restart the lower-corridor crate is back at (3,4) and wants pushing west, and the doorway crate is back at (8,3) and wants pushing up from below. Both are served from the lower corridor, and the only way into it without losing the lower crate is to sacrifice the doorway crate down the stub — which the restart then undoes.',
      check: c => c.without((s, a) => a === 'x' && c.has(s, 'CLAUDE', 'KEEP') && (() => { const [x, y] = c.pos(s, c.kind('claude')[0]); return (y === 4 && x >= 4) || (x === 8 && y >= 3); })()) },
    { h: 'A restart is refused if you are standing where something has to come back.', p: 'Two solid things cannot share a cell, so do not stop on a crate\'s starting cell.',
      check: c => { let s = c.L.init; for (const a of 'urrrrrrrudrddlllll') s = c.E.step(c.L, s, a); const cl = c.kind('claude')[0];
        const onStart = s[cl] === c.cell(3, 4) && c.has(s, 'CLAUDE', 'KEEP'), refused = c.E.step(c.L, s, 'x') === null;
        const g = c.always((s, a, ns) => a !== 'x' || c.kind('crate').every(i => ns[i] !== ns[cl]));
        return { ok: onStart && refused && g.ok, n: g.n, say: 'walk one step further west in the solution, onto the lower crate\'s starting cell (3,4), and the engine refuses the restart; and across all ' + c.fmt(g.n) + ' reachable positions no restart ever leaves Claude sharing a cell with a crate' }; } },
    { h: 'One restart is enough, and 34 key presses is the least possible.', p: 'The word KEEP goes home with everything else, so the rule lasts for exactly one restart. That is all it needs to.',
      check: c => { const f = c.fewest((s, a) => a === 'x', 1), r = c.shortest(); return { ok: f.ok && r.solved && r.path.length === 34, n: r.n + f.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 4.4 */
K['4.4'] = {
  walk: [
    ['r', 'Push PUSH east, out of the column. CRATE IS PUSH no longer reads: the crate has no property at all, and is a ghost.'],
    ['druu', 'Round underneath and push PUSH up twice, into the crate\'s row, between CRATE and the crate.'],
    ['dllur', 'Back round to the west and push IS one cell east, clearing the cell under CRATE.'],
    ['luurd', 'Up across the dot to the top row, and push CRATE down out of the row.'],
    ['rrrrr', 'Now push PUSH east, through the ghost crate and on to the very back of the shaft. You walk through the crate behind it.'],
    ['llllll', 'Walk back out through the crate, to the dot.'],
    ['ddrru', 'Down the left side, round under IS, and push it up into the row.'],
    ['dlluurrrrr', 'Back round to the dot, and push IS in after PUSH.'],
    ['lllddlu', 'Back out, down the far side, and push CRATE up into the row from below.'],
    ['lurrrr', 'From the dot, push CRATE in last. CRATE IS PUSH reads again, at the back of the shaft, and you are standing between it and the crate.'],
    ['lll', 'Three pushes west and the crate is on its dot.'],
  ],
  steps: [
    { h: 'The crate can only go home pushed west, from inside the shaft behind it.', p: 'Its dot is three cells west in its own row, and the only cells east of it are the shaft. Pushing it the other way, deeper into the shaft, loses the stage: the shaft would be too short for what has to go into it (step 3).',
      check: c => { const cl = c.kind('claude')[0], cr = c.kind('crate')[0]; const a = c.without((s, a, ns) => c.pos(ns, cl)[0] >= 4), b = c.dead(s => c.pos(s, cr)[0] >= 4);
        return { ok: a.ok && b.ok, n: a.n, say: 'keeping Claude out of the shaft leaves no solution (' + c.fmt(a.n) + ' positions searched); and ' + b.say + ' (the property being: the crate has been pushed into the shaft)' }; } },
    { h: 'To get behind it you have to walk through it: break CRATE IS PUSH.', p: 'The crate fills the mouth of the shaft. While CRATE IS PUSH reads, it is solid and walking into it only shoves it deeper. Take one word out of the sentence and the crate has no property left: it is a ghost, and you, and any word you push, pass straight through it.',
      check: c => { const cl = c.kind('claude')[0], cr = c.kind('crate')[0]; return c.without((s, a, ns) => ns[cl] === ns[cr]); } },
    { h: 'The rule has to be rebuilt in the shaft, behind you.', p: 'In the shaft you can reach nothing outside its row, and anywhere in that row west of the crate the sentence would stand in the crate\'s way home. So all three words must already be in there, and CRATE IS PUSH must read from your side of them: the shaft is exactly four cells long, three words at the back and you in front of them.',
      check: c => { const [B] = c.word('CRATE'), [I] = c.word('IS'), [P] = c.word('PUSH'); return c.neverEnds(s => !(c.is(s, B, 5, 1) && c.is(s, I, 6, 1) && c.is(s, P, 7, 1))); } },
    { h: 'Last in, first out: PUSH goes in first, then IS, then CRATE.', p: 'The shaft is one cell wide and a shoved word never shoves another, so every word in the shaft blocks the ones that come after it. The sentence reads CRATE IS PUSH from the mouth: PUSH has to be deepest.',
      check: c => { const [B] = c.word('CRATE'), [I] = c.word('IS'), [P] = c.word('PUSH'); const inn = i => (s, a, ns) => c.pos(ns, i)[0] >= 4;
        const r1 = c.before(inn(I), inn(P)), r2 = c.before(inn(B), inn(I)); return { ok: r1.ok && r2.ok, n: r1.n + r2.n, say: 'forbidding PUSH to enter the shaft before IS, or IS before CRATE, leaves no solution (' + c.fmt(r1.n) + ' and ' + c.fmt(r2.n) + ' positions searched)' }; } },
    { h: 'But CRATE starts in the shaft\'s row and PUSH at the bottom: CRATE has to step down out of the way, and come back last.', p: 'To push PUSH east along the row you have to stand west of it, and CRATE is in the way. CRATE cannot go west or up: a word in the left column, the top row or the bottom row can never be brought back to the shaft. So it goes down, and later up again.',
      check: c => { const [B] = c.word('CRATE'), [I] = c.word('IS'), [P] = c.word('PUSH');
        const down = c.without((s, a, ns) => c.pos(s, B)[1] === 1 && c.pos(ns, B)[1] === 2);
        const edge = c.dead(s => [B, I, P].some(i => { const [x, y] = c.pos(s, i); return x === 0 || y === 0 || y === 4; }));
        return { ok: down.ok && edge.ok, n: down.n, say: 'forbidding CRATE to be pushed down out of the shaft\'s row leaves no solution (' + c.fmt(down.n) + ' positions searched); and ' + edge.say + ' (the property being: a word in the left column, top row or bottom row)' }; } },
    { h: '57 key presses is the least possible.', p: 'Two rule changes: one break, one rebuild.',
      check: c => { const r = c.shortest(), f = c.fewest(c.on('rule'), 2); return { ok: r.solved && r.path.length === 57 && f.ok, n: r.n + f.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions; and ' + f.say }; } },
  ],
};

module.exports = { version: 4, stages, key: K };
