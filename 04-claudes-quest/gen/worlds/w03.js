// Version 3 — AGENTS.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '3.0', name: 'Second instance', note: 'Same weights, same keys. The other room is a mirror image.',
    rules: CLASSIC, rooms: [{ map: [
      '.  =  .',
      ' $ = $ ',
      '  @=@  '] }] },

  { id: '3.1', name: 'Kaleidoscope', note: 'Four instances. One keyboard.',
    rules: CLASSIC, rooms: [{ map: [
      '   =   ',
      ' $#=#$ ',
      '@ .=. @',
      '=======',
      '@ .=. @',
      ' $#=#$ ',
      '   =   '] }] },
];

const K = {};

/* ------------------------------------------------------------------ 3.0 */
K['3.0'] = {
  walk: [
    ['l', 'Left. The left Claude steps under his crate. The right one walks into the dividing wall and stays where he is: the two are now out of step.'],
    ['u', 'Up. The left crate goes up against the top wall; the right Claude just walks.'],
    ['r', 'Right. The right Claude pushes his crate against the outer wall.'],
    ['dr', 'Down, right: the right Claude gets underneath his crate while the left one bumps the divider.'],
    ['u', 'Up: the right crate reaches its dot.'],
    ['ul', 'Up, left: the left Claude gets beside his crate and pushes it home. The right crate cannot be disturbed: it is in a corner.'],
  ],
  steps: [
    { h: 'Both Claudes obey every key.', p: 'There is one keyboard. A key that is a push for one Claude is a step, or a bump into a wall, for the other.',
      check: c => { const cls = c.kind('claude'), DX = { l: -1, r: 1, u: 0, d: 0 }, DY = { u: -1, d: 1, l: 0, r: 0 };
        return c.always((s, a, ns) => cls.some(i => c.moved(s, ns, i)) || c.pushed(s, a, ns).length > 0 ? cls.every(i => !c.moved(s, ns, i) || (c.pos(ns, i)[0] - c.pos(s, i)[0] === DX[a] && c.pos(ns, i)[1] - c.pos(s, i)[1] === DY[a])) : false); } },
    { h: 'Each crate needs one push up and one push outward.', p: 'Each dot is in an outer top corner, one cell up and one cell out from its crate. The two rooms are mirror images, so "outward" is left in one room and right in the other: the same key can never do both.',
      check: c => { const r = c.shortest(); let s = c.L.init, n = 0; for (const a of r.path) { const ns = c.E.step(c.L, s, a); n += c.pushed(s, a, ns).length; s = ns; } return { ok: n === 4, n: r.n, say: 'the shortest solution contains exactly four pushes: up and left in one room, up and right in the other' }; } },
    { h: 'The Claudes must get out of step, and only a wall can do that.', p: 'If both always moved together they would keep their mirror-image positions shifted by the same amount, and one of them would always be on the wrong side of his crate. A Claude who walks into a wall does not move while the other does.',
      check: c => c.without((s, a, ns) => c.kind('claude').filter(i => c.moved(s, ns, i)).length === 1) },
    { h: 'Eight key presses is the least possible.', p: 'A finished crate sits in a corner, where nothing the other Claude needs can move it.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 8, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 3.1 */
K['3.1'] = {
  walk: [
    ['llurru', 'Shuffle against the outer walls. Each bump moves some Claudes and not others; after six keys the top-left Claude is in his top-left corner and the rest are out of the way.'],
    ['rd', 'Top-left Claude steps over his crate and pushes it down. First of eight pushes.'],
    ['ulul', 'Re-align: bring the top-right Claude to the top of his room, above his crate.'],
    ['dd', 'Top-right crate goes down. The bottom Claudes drop to their floor.'],
    ['r', 'Right: the top-left crate slides onto its dot.'],
    ['u', 'Up: the bottom-left Claude, who has been walked underneath his crate, pushes it up.'],
    ['rdd', 'Bottom-right Claude is steered under his crate while the top pair shuffle harmlessly.'],
    ['l', 'Left: the top-right crate slides onto its dot.'],
    ['u', 'Up: the bottom-right crate goes up.'],
    ['ur', 'Right: the bottom-left crate slides home.'],
    ['ul', 'Left: the bottom-right crate slides home. Four dots, eight pushes.'],
  ],
  steps: [
    { h: 'Every crate needs two pushes, and their order is fixed.', p: 'Each dot is diagonal to its crate, toward the centre of the board. The inner block next to each crate stops the sideways push from going first, so each crate goes toward the middle row first (down in the top rooms, up in the bottom rooms) and sideways second.',
      check: c => { let ok = true, n = 0; for (const [x, y, d] of [[1, 1, 'd'], [5, 1, 'd'], [1, 5, 'u'], [5, 5, 'u']]) { const i = c.thing(x, y); const r = c.without((s, a, ns) => c.moved(s, ns, i) && s[i] === c.L.init[i] && a === d); ok = ok && r.ok; n += r.n; } return { ok, n, say: 'for each crate, forbidding that first push leaves no solution (' + c.fmt(n) + ' positions searched in four runs)' }; } },
    { h: 'The four rooms ask for four different things.', p: 'Top rooms need a push down, bottom rooms a push up; left rooms need a push right, right rooms a push left. No key helps two rooms that are mirror images along that key\'s axis — it helps one and threatens the other. So the Claudes have to be put out of step with one another, room by room.',
      check: c => c.without((s, a, ns) => { const m = c.kind('claude').filter(i => c.moved(s, ns, i)).length; return m > 0 && m < 4; }) },
    { h: 'Walls are the only tool: a Claude at a wall ignores the key.', p: 'Every Claude starts on the outer edge of his room. Moving outward does nothing to him; moving inward moves him. Bumping is how one Claude is held still while another is walked round his crate — and it has to be done to them one at a time: every solution has a key that moves exactly one of the four, and a key that moves exactly three.',
      check: c => { const n = (s, ns) => c.kind('claude').filter(i => c.moved(s, ns, i)).length; const one = c.without((s, a, ns) => n(s, ns) === 1), three = c.without((s, a, ns) => n(s, ns) === 3);
        return { ok: one.ok && three.ok, n: one.n + three.n, say: 'forbidding keys that move exactly one Claude leaves no solution (' + c.fmt(one.n) + ' positions searched); the same for exactly three (' + c.fmt(three.n) + ')' }; } },
    { h: 'No solution has fewer than eight pushes or 25 key presses.', p: 'Two pushes per crate, and each push has to be set up without undoing the others.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 25, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 3, stages, key: K };
