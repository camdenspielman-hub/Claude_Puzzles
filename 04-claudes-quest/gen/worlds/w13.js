// Version 13 — QUEST.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '∞', name: 'Claude’s Quest', note: 'The interface fell into the level. It never did reset with the rest.',
    rules: [['TEXT', 'KEEP']], reset: true, roomNoun: { 1: 'QUEST' }, rooms: [
      { map: [
        "C'Q  ======",
        '===  P   ==',
        '===    =1==',
        '=== CIY= ==',
        '===    = ==',
        '======== ==',
        '========   '], goals: [[10, 6, 'QUEST']] },
      { map: ['CIY', '   ', ' @ ', '  ='], doors: { d: 1 }, goals: [[1, 2, 'CLAUDE']], label: 'QUEST' }] },
];

const K = {};

/* ------------------------------------------------------------------ ∞ */
K['∞'] = {
  walk: [
    ['dd', 'Step off the seat and out through the floor of the little room. You appear below it, in the corridor.'],
    ['uulll', 'Walk up through the room-crate — it has no rule, so it is a ghost — and west along the top of the desk, pushing the word PUSH one cell west out of your way.'],
    ['dllddrr', 'Down and round the bottom of the fallen sentence CLAUDE IS YOU.'],
    ['u', 'Push its IS up one row.'],
    ['dru', 'Step to the next column and push its YOU up.'],
    ['u', 'And up again, into the top row of the desk.'],
    ['ll', 'Push IS west twice, to the column under the first empty title cell.'],
    ['dl', 'Step down — nudging the spare CLAUDE out of the way — and west, to get beneath IS.'],
    ['uu', 'Push IS up twice into the title: CLAUDE \'S QUEST IS.'],
    ['drrul', 'Come back round and push PUSH one more cell west, clearing the row YOU has to travel.'],
    ['x', 'YOU is against bedrock and can only be pushed from its east side, which you cannot walk to. Restart: Claude is back on the seat. The words stay exactly where they are.'],
    ['dduulll', 'Out through the floor again, up through the ghost, and west — this time arriving on the east side of YOU, pushing it two cells along the row.'],
    ['dlu', 'Round beneath it and push it up into the title. CLAUDE \'S QUEST IS YOU.'],
    ['x', 'The room is solid now and moves when you do, so you cannot simply walk back to its door. Restart: Claude is on the seat, the room is at the head of the corridor, and the title still reads.'],
    ['dl', 'Down and left: the room takes one step down the corridor; inside, Claude steps off the door column so he does not fall out of the floor.'],
    ['ddd', 'Three more down: the room reaches the bottom of the corridor. Claude is already against his floor.'],
    ['rr', 'Right twice: the room slides onto the OUTBOX. Inside, Claude takes one step and is stopped by the corner block.'],
    ['u', 'Up: the room is under bedrock and stays on the OUTBOX. Claude steps up onto the seat. Shipped.'],
  ],
  steps: [
    { h: 'Read what fell.', p: 'The top row of the big room is the title, as words: CLAUDE \'S QUEST, then two empty cells. The crate you start inside is labelled QUEST. The outlined square at the bottom right wants QUEST; the one under you wants CLAUDE. The top row of the little room spells CLAUDE IS YOU, which is why the keys still work.',
      check: c => { const z = c.E.sentences(c.L, c.L.init); return { ok: z.filter(q => q.noun === 'CLAUDE' && q.prop === 'YOU').length === 2 && !z.some(q => q.noun === 'QUEST') && !c.has(c.L.init, 'QUEST', 'PUSH') && !c.has(c.L.init, 'QUEST', 'YOU'), n: 1, say: 'at the start CLAUDE IS YOU is spelled twice and no sentence mentions QUEST' }; } },
    { h: 'QUEST has no rule, so nothing can move it.', p: 'A thing with no YOU, PUSH or STOP is a ghost: Claude walks straight through the crate he came out of. The sentence it needs can only be finished in the two empty title cells, QUEST IS ___, and those cells can only be entered from below.',
      check: c => { const title = [c.thing(0, 0), c.thing(1, 0), c.thing(2, 0)];
        const fixed = c.always((s, a, ns) => title.every(i => !c.moved(s, ns, i)));
        const need = c.without((s, a, ns) => c.has(ns, 'QUEST', 'YOU') || c.has(ns, 'QUEST', 'PUSH'));
        return { ok: fixed.ok && need.ok, n: fixed.n + need.n, say: 'the three title words never move on any of the ' + c.fmt(fixed.edges) + ' possible moves; and with QUEST IS YOU and QUEST IS PUSH both forbidden there is no solution (' + c.fmt(need.n) + ' positions searched)' }; } },
    { h: 'QUEST IS PUSH is a trap.', p: 'The loose word PUSH is right there, and it does fit. But the OUTBOX is round a corner at the bottom of a corridor one cell wide, and — as in stage 4.2 — a pushed crate cannot turn that corner. The room has to walk there itself.',
      check: c => { const live = c.reachable(s => c.has(s, 'QUEST', 'PUSH')), need = c.without((s, a, ns) => c.has(ns, 'QUEST', 'YOU'));
        return { ok: live.ok && need.ok, n: need.n, say: 'QUEST IS PUSH can be spelled (in ' + live.path.length + ' inputs), but with QUEST IS YOU forbidden an exhaustive search of ' + c.fmt(need.n) + ' positions finds no solution' }; } },
    { h: 'So take IS and YOU from the fallen sentence. It is safe to break.', p: 'The copy of CLAUDE IS YOU inside the little room is a full row of three words wall to wall: nothing can ever push any of them. Claude is YOU for the whole stage no matter what happens on the desk.',
      check: c => { const inner = c.L.ents.filter(e => e.kind === 'tok' && c.L.cr[c.L.init[e.i]] === 1).map(e => e.i);
        const r = c.always((s, a, ns) => c.has(ns, 'CLAUDE', 'YOU') && inner.every(i => !c.moved(s, ns, i)));
        r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves between the ' + c.fmt(r.n) + ' reachable positions, the three words inside the little room stay where they are and Claude is YOU afterwards'; return r; } },
    { h: 'YOU can only be pushed west from the top row of the desk — and from the far side.', p: 'It lies against bedrock on its east side, so there is nowhere to stand to push it west where it is, nor one row up, nor one row down. Only in the desk\'s top row is there a cell east of it, (7,1) — and with YOU sitting at (6,1) that cell can be walked to only from the corridor, through the ghost. Having pushed YOU up there from below, Claude is on the wrong side of it.',
      check: c => { const y = c.thing(6, 3), cl = c.kind('claude')[0];
        const a = c.always((s, a, ns) => !(c.moved(s, ns, y) && c.pos(s, y)[0] === 6 && (a === 'l' || a === 'r')) || c.pos(s, y)[1] === 1);
        const b = c.always((s, a, ns) => !(s[y] === c.cell(6, 1) && ns[y] === c.cell(6, 1) && ns[cl] === c.cell(7, 1) && s[cl] !== ns[cl]) || s[cl] === c.cell(8, 1));
        return { ok: a.ok && b.ok, n: a.n, say: 'on every one of the ' + c.fmt(a.edges) + ' possible moves: YOU leaves column 6 sideways only from row 1, and while it sits at (6,1) Claude steps onto (7,1) only from (8,1)' }; } },
    { h: 'The restart key is a way to travel.', p: 'The words that fell from the interface never did reset with the rest: restart, and Claude is back on the seat while every word stays where it was pushed. That is the only way to get east of YOU. No solution exists without at least one restart.',
      check: c => c.fewest((s, a) => a === 'x', 1) },
    { h: 'Once the title reads CLAUDE \'S QUEST IS YOU, the room walks when you do.', p: 'It moves on every key, so you cannot simply stroll back to its door: it keeps the same distance. The quick way aboard is the restart key again — Claude returns to the seat, the room to the head of the corridor, and the title stays. (There is a slower way with no second restart: walk the room up onto the desk, pin it under the bedrock ceiling and step up into its door from beneath. The shortest such solution is 63 key presses.)',
      check: c => { const r = require('../solve.js').solve(c.L, { max: 3e7, flags0: 0, flag: (f, s, a) => a === 'x' ? f + 1 : f, forbid: (s, a, ns, f) => a === 'x' && f >= 1 }); return { ok: r.solved && r.path.length === 63, n: r.n, say: 'with a single restart allowed the shortest solution is 63 inputs (' + c.fmt(r.n) + ' positions searched)' }; } },
    { h: 'Riding it: stay off the door, and let the walls hold you.', p: 'Inside, Claude moves on the same keys as the room. If he is on the door column when the room goes down, he walks out of the floor. One step west first, and every DOWN after that is a bump for him. The corner block inside stops the second RIGHT from carrying him past the door column, and the last UP moves only him: the room is under bedrock on the OUTBOX.',
      check: c => { const cl = c.kind('claude')[0], rm = c.kind('room')[0], L = c.L;
        // the position just after the second restart of the solution, then DOWN, DOWN without stepping aside
        let s = L.init; for (const a of 'dduullldllddrrudruulldluudrrulxdduullldlux') s = c.E.step(L, s, a);
        const start = s[cl] === c.cell(1, 2, 1) && s[rm] === c.cell(8, 2) && c.has(s, 'QUEST', 'YOU');
        const d1 = c.E.step(L, s, 'd'), d2 = c.E.step(L, d1, 'd');
        const fell = d1[cl] === c.cell(1, 3, 1) && d2[cl] === c.cell(8, 5) && d2[rm] === c.cell(8, 4);
        const hold = c.without((s, a, ns) => a !== 'x' && c.moved(s, ns, rm) && !c.moved(s, ns, cl) && c.pos(s, cl)[2] === 1);
        return { ok: start && fell && hold.ok, n: hold.n, say: 'replayed on the engine: after the second restart, DOWN DOWN without the step west drops Claude out of the bottom of the room and into the corridor beneath it; and forbidding keys that move the room while a wall holds Claude still inside it leaves no solution (' + c.fmt(hold.n) + ' positions searched)' }; } },
    { h: 'Fifty key presses is the least possible.', p: 'Two words carried to the title, two restarts, and eight keys to ship.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 50, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 13, stages, key: K };
