// Version 6 — EVALS.  Stages, then the deduction key for each (walk = annotated shortest solution, steps = claims with machine checks).
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const stages = [
  { id: '6.0', name: 'Dead weight', note: 'Someone has to stay behind, and you have somewhere to be.',
    rules: CLASSIC, rooms: [{ map: [
      ' $  a  ',
      '@   $ #',
      '     x.'] }] },

  { id: '6.1', name: 'Tailgating', note: 'The gate looks at its plate once a move, at the start.',
    rules: CLASSIC, rooms: [{ map: [
      '@   =====',
      ' $ $a x..',
      '@   ====='] }] },

  { id: '6.2', name: 'Doorstop', note: 'The disk remembers where you left it. The crate does not.',
    rules: LEARN, reset: true, rooms: [{ map: [
      'a   =   ',
      ' $  x & ',
      '@   = . '] }] },

  { id: '6.3', name: 'Paperweight', note: 'A word weighs as much as a crate. Only a sentence can move one.',
    rules: [YOU, STOP], rooms: [{ map: [
      '==   a==',
      '= BIP ==',
      '@    $x.'] }] },

  { id: '6.4', name: 'Bring your own key', note: 'The plate is in the warehouse. The warehouse is a crate.',
    rules: CLASSIC, rooms: [
      { map: [
        '      ',
        ' 1$ ==',
        '@   x.'] },
      { map: [' a'], doors: { l: 0 }, label: 'warehouse' }] },

  { id: '6.5', name: 'Two-phase commit', note: 'Each crate holds a door for another. Who goes last?',
    rules: CLASSIC, rooms: [{ map: [
      '==@.===',
      '===y===',
      '   .=  ',
      ' $axb. ',
      '=== $  ',
      '===  =='], more: [[4, 3, '$']] }] },
];

const K = {};

const enters = (c, i, x, y, room) => (s, a, ns) => ns[i] === c.cell(x, y, room) && s[i] !== ns[i];

/* ------------------------------------------------------------------ 6.0 */
K['6.0'] = {
  walk: [
    ['ur', 'Push the top crate one cell east along the top row, toward the plate: it will be the weight.'],
    ['drrurd', 'Round to the plate. Standing on it opens the gate, but that is not why you are here: push the lower crate down from it, into the bottom row.'],
    ['lllurr', 'Back west and up behind the top crate, and push it two cells east onto the plate. The gate opens and stays open.'],
    ['dd', 'Down to the bottom row, behind the lower crate.'],
    ['rr', 'Push it into the open gate and out the other side onto the dot.'],
  ],
  steps: [
    { h: 'A crate has to go through the gate.', p: 'The dot is boxed in by the wall above it and the edge of the room; the gate is the only way in.',
      check: c => { const G = c.cell(5, 2); return c.without((s, a, ns) => c.kind('crate').some(i => ns[i] === G && s[i] !== G)); } },
    { h: 'You cannot be the weight.', p: 'A crate needs the gate open on two moves running: the push that puts it in the gate, and the push that takes it out, when you step into the gate behind it. Both times you are behind the crate, nowhere near the plate. So the other crate has to stand on it.',
      check: c => { const G = c.cell(5, 2), P = c.cell(4, 0), cr = c.kind('crate'), cl = c.kind('claude')[0];
        const r = c.always((s, a, ns) => !(cr.concat([cl]).some(i => ns[i] === G && s[i] !== G)) || cr.some(i => s[i] === P));
        r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves, whenever a crate or Claude steps into the gate, a crate is standing on the plate'; return r; } },
    { h: 'The top crate is the one you can spare.', p: 'It is on the top row and nothing can ever push it off that row, so it can never reach the gate. The lower crate sits right under the plate, which makes it look like the weight — push it up there and there is nothing left to send through.',
      check: c => { const top = c.thing(1, 0), low = c.thing(4, 1);
        const stay = c.always((s, a, ns) => c.pos(ns, top)[1] === 0), d = c.dead(s => s[low] === c.cell(4, 0));
        return { ok: stay.ok && d.ok, n: d.n, say: 'the top crate stays on the top row on every possible move; and ' + d.say + ' (the property being: the lower crate is on the plate)' }; } },
    { h: '18 key presses is the least possible.', p: 'The quickest order: stand on the plate to push the lower crate down, then park the top crate there, then push the lower one through.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 18, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.1 */
K['6.1'] = {
  walk: [
    ['rru', 'Both Claudes step east twice. Then up: the top one is against the edge, so only the bottom one moves, into the middle row behind the second crate.'],
    ['rr', 'He pushes that crate into the corridor and stands on the plate. The top Claude is stopped by bedrock.'],
    ['d', 'The top Claude drops in behind him. Now they are in single file: crate, Claude on the plate, Claude.'],
    ['rrr', 'The train moves. The front Claude pushes the crate into the gate while standing on the plate; as he steps off, the one behind steps on, so at the start of the next move the plate is still held and the crate goes on through. The third push takes it to the far dot; the follower is stopped by the shut gate.'],
    ['ll', 'The follower steps back onto the plate; on the next move the Claude in the vault can step into the gate — and a gate always lets you out.'],
    ['ulll', 'One goes up and back to the start, the other walks back along the corridor.'],
    ['d', 'Swap the order: now the first one is behind the other crate.'],
    ['rrrr', 'He pushes it into the corridor and onto the plate, and one more. The other Claude is held by the bedrock east of him.'],
    ['u', 'The other Claude steps in behind.'],
    ['rr', 'The train again, the other way round: through the gate and onto the near dot.'],
  ],
  steps: [
    { h: 'One Claude could never do this.', p: 'Both crates have to go through the gate, so neither can be left on the plate as the weight. A crate needs the gate open at the start of two moves running, and the Claude pushing it can be on the plate for only the first of them.',
      check: c => { const v = c.variant(t => { t.rooms[0].map[2] = ' ' + t.rooms[0].map[2].slice(1); }); const r = v.shortest(); return { ok: !r.solved && !r.capped, n: r.n, say: 'with the second Claude removed, an exhaustive search of ' + c.fmt(r.n) + ' positions finds no solution' }; } },
    { h: 'The last crate through needs the other Claude on the plate.', p: 'A crate needs the gate open as it goes in and again as it comes out. Going in, its driver can push it from the plate itself — the corridor is one cell wide, so that is the only place to push from. Coming out, the driver is one cell past the plate, behind the crate. Something else must be on the plate by then, and for the last crate the only thing left is the other Claude.',
      check: c => { const cr = c.kind('crate'), cl = c.kind('claude'), G = c.cell(6, 1), P = c.cell(4, 1);
        const w = c.without((s, a, ns) => cr.some(i => s[i] === G && ns[i] !== G) && cl.some(i => s[i] === P));
        const last = c.always((s, a, ns) => !cr.some(i => s[i] === G && ns[i] !== G && cr.some(j => j !== i && c.pos(s, j)[0] > 6)) || cl.some(i => s[i] === P));
        return c.all([w, last], 'forbidding a crate to leave the gate while a Claude stands on the plate leaves no solution (' + c.fmt(w.n) + ' positions searched); and on every one of the ' + c.fmt(last.edges) + ' possible moves, a crate leaves the gate with the other crate already past it only while a Claude stands on the plate'); } },
    { h: 'The plate can change hands in mid-stride.', p: 'The gate only looks at the start of a move. In single file — crate, driver on the plate, partner right behind — the driver steps off as the partner steps on, and the gate never sees the plate empty. Without a hand-over the plate is empty as soon as the crate is in the gate, so it has to wait there, shut in, and the best you can then do is 25 moves.',
      check: c => { const cl = c.kind('claude'), P = c.cell(4, 1);
        const hand = (s, a, ns) => cl.some(i => s[i] === P && ns[i] !== P) && cl.some(i => s[i] !== P && ns[i] === P);
        const r = c.still(hand); return { ok: r.ok && r.path.length === 25, n: r.n, say: 'with every hand-over of the plate forbidden the stage is still solvable, but the shortest solution takes ' + (r.path || '').length + ' inputs (' + c.fmt(r.n) + ' positions searched)' }; } },
    { h: 'A Claude in the vault is shut in until the other one steps onto the plate.', p: 'The driver ends up in the vault behind the first crate, with the gate shut behind him. The second crate needs two Claudes on the near side, so he has to come back out — and the gate lets him back in only while his partner holds the plate.',
      check: c => { const cl = c.kind('claude'), G = c.cell(6, 1);
        const r = c.without((s, a, ns) => cl.some(i => s[i] === c.cell(7, 1) && ns[i] === G)); r.say = 'forbidding a Claude to walk back west into the gate from the vault leaves no solution (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: '23 key presses is the least possible.', p: 'Make the train, deliver the far crate, let the driver out, swap who leads, deliver the near crate.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 23, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.2 */
K['6.2'] = {
  walk: [
    ['rurul', 'Push the crate up a row and then west into the corner, onto the plate. The gate opens.'],
    ['drrrr', 'Walk through the gate into the vault.'],
    ['urrd', 'Round the top of the disk to its east side.'],
    ['llllll', 'Push the disk west, out through the gate and all the way along the row, to the cell under the plate — directly above where you start.'],
    ['x', 'Restart. The crate is back where it began, and so are you. The disk is KEEP: it stays where you left it.'],
    ['u', 'The first move of the new life pushes the disk up into the corner, onto the plate. The gate opens, this time for good.'],
    ['rrrrr', 'Push the crate east along the row, through the gate, into the vault.'],
    ['urd', 'Round the top and push it down onto the dot.'],
  ],
  steps: [
    { h: 'The first weight has to be the crate.', p: 'The disk is locked in the vault and you have to go through the gate yourself. So nothing goes through the gate before the crate has been on the plate.',
      check: c => { const P = c.cell(0, 0), cr = c.kind('crate')[0], G = c.cell(4, 1);
        const r = c.before((s, a, ns) => { for (let i = 0; i < c.L.n; i++) if (ns[i] === G && s[i] !== G) return true; return false; }, (s, a, ns) => ns[cr] === P);
        r.say = 'forbidding the crate to reach the plate until something has entered the gate leaves no solution (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: 'The plate is a corner: whatever is pushed onto it stays there.', p: 'Nothing can get behind it to push it out again — until a restart.',
      check: c => { const P = c.cell(0, 0), box = c.kind('crate').concat(c.kind('disk')); const r = c.always((s, a, ns) => a === 'x' || box.every(i => s[i] !== P || ns[i] === P)); r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves, a crate or disk on the plate stays there unless the move is a restart'; return r; } },
    { h: 'So the crate cannot reach its dot in the life it held the gate open: you need a restart.', p: 'The crate in the corner is spent. A restart brings it back to where it began, with its pushes still ahead of it.',
      check: c => { const cr = c.kind('crate')[0]; const d = c.dead(s => s[cr] === c.cell(0, 0), true), w = c.without(c.on('restart'));
        return { ok: d.ok && w.ok, n: d.n + w.n, say: d.say + ' (the property being: the crate is on the plate); and forbidding the restart leaves no solution (' + c.fmt(w.n) + ' positions searched)' }; } },
    { h: 'Fetch the disk in the first life; it is still there in the second.', p: 'The disk is KEEP, so a restart leaves it wherever you pushed it. Bring it out of the vault while the crate holds the gate, then let it take the crate\'s place on the plate.',
      check: c => { const dk = c.kind('disk')[0]; const k = c.without(c.on('kept')); const g = c.without((s, a, ns) => s[dk] === c.cell(5, 1) && ns[dk] === c.cell(4, 1));
        return { ok: k.ok && g.ok, n: k.n + g.n, say: 'forbidding a restart that leaves a KEEP thing away from its start leaves no solution (' + c.fmt(k.n) + ' positions searched); the same if the disk may not be pushed out through the gate (' + c.fmt(g.n) + ')' }; } },
    { h: '30 key presses is the least possible.', p: 'Leave the disk on the cell under the plate: it is not where anything starts (a restart would be refused if it were), and the first move of the next life pushes it into the corner.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 30, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.3 */
K['6.3'] = {
  walk: [
    ['rrru', 'Push IS up a row. CRATE IS PUSH is broken: the crate is a ghost now.'],
    ['dllur', 'Round to the west of CRATE and push it east, into the gap IS left.'],
    ['ur', 'Up, and push IS one cell east along the top row.'],
    ['lddru', 'Back down and round, and push CRATE up beside it.'],
    ['r', 'Push PUSH one cell east, below the plate.'],
    ['dru', 'Down, and east into the crate\'s cell — it is a ghost, so you walk into it — and push PUSH up onto the plate. CRATE IS PUSH stands again, on top of the plate: the crate is solid, and the gate will open.'],
    ['ldrr', 'Round behind the crate and push it through the gate onto the dot.'],
  ],
  steps: [
    { h: 'The crate is wedged against the shut gate.', p: 'It is on the bottom row, so it can only go east or west. East is the shut gate, and to push it west you would have to stand in the gate. Either way the gate must be open.',
      check: c => { const cr = c.kind('crate')[0]; const r = c.always((s, a, ns) => s[cr] === ns[cr] || c.open(s, 'x')); r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves, the crate moves only while the gate is open'; return r; } },
    { h: 'The sentence has to stand on the plate.', p: 'Only a word can hold the plate: you are pushing, and the crate is the payload. But the crate can only be pushed while CRATE IS PUSH reads, and that takes all three words. So the sentence itself must be the weight.',
      check: c => { const cr = c.kind('crate')[0], P = c.cell(5, 0), toks = c.L.ents.filter(e => e.kind === 'tok').map(e => e.i);
        const r = c.always((s, a, ns) => s[cr] === ns[cr] || (c.rule(s, 'CRATE', 'PUSH') && toks.some(i => s[i] === P)));
        r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves, the crate moves only while CRATE IS PUSH reads and one of its words is on the plate'; return r; } },
    { h: 'There is only one place for it: one row up and one column east, PUSH on the plate.', p: 'Above the plate is the edge and east of it is bedrock. Read downward from the plate, the sentence would end in the crate\'s own cell, and two solid things in one cell block every push. So it reads from the west and ends on the plate.',
      check: c => { const cr = c.kind('crate')[0], [B] = c.word('CRATE'), [I] = c.word('IS'), [Pw] = c.word('PUSH');
        const r = c.always((s, a, ns) => s[cr] === ns[cr] || (s[B] === c.cell(3, 0) && s[I] === c.cell(4, 0) && s[Pw] === c.cell(5, 0)));
        r.say = 'on every one of the ' + c.fmt(r.edges) + ' possible moves, the crate moves only with CRATE, IS, PUSH on the three cells ending at the plate'; return r; } },
    { h: 'PUSH goes onto the plate from below, pushed from inside the crate.', p: 'To push PUSH up onto the plate you stand in the crate\'s own cell, and you can stand there only while the crate is a ghost — while the sentence is broken. CRATE and IS can go up before or after it; after is quicker.',
      check: c => { const cr = c.kind('crate')[0], cl = c.kind('claude')[0], [Pw] = c.word('PUSH');
        const [B] = c.word('CRATE'), [I] = c.word('IS');
        const up = c.without((s, a, ns) => s[Pw] === c.cell(5, 1) && ns[Pw] === c.cell(5, 0)), into = c.without((s, a, ns) => ns[cl] === ns[cr] && s[cl] !== s[cr]);
        const first = c.still((s, a, ns) => s[Pw] === c.cell(5, 1) && ns[Pw] === c.cell(5, 0) && s[B] === c.cell(3, 0) && s[I] === c.cell(4, 0));
        return c.all([up, into, first], 'forbidding PUSH to be pushed up onto the plate leaves no solution (' + c.fmt(up.n) + ' positions searched); the same if Claude may not step into the cell the crate is in (' + c.fmt(into.n) + '); with PUSH forbidden to go up after CRATE and IS, the stage is still solvable in ' + (first.path || '').length + ' inputs'); } },
    { h: '24 key presses is the least possible.', p: 'Move IS, CRATE, IS, CRATE, PUSH, PUSH, then two pushes of the crate.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 24, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.4 */
K['6.4'] = {
  walk: [
    ['uurd', 'Up and round, and push the warehouse down a row.'],
    ['ldrr', 'Round behind it and push it east twice, up against the shut gate.'],
    ['luurd', 'Back round to the top of the crate and push it down to the bottom row.'],
    ['ldr', 'Round behind it and push it east into the warehouse\'s door: it lands inside on the doorstep.'],
    ['r', 'Walk east into the warehouse. It cannot move — the gate is shut — so you go in through the door, shoving the crate onto the plate. The gate opens.'],
    ['l', 'Step back out.'],
    ['rr', 'Push the warehouse through the gate it is holding open, onto the dot.'],
  ],
  steps: [
    { h: 'The warehouse goes on the dot, not the crate.', p: 'Whatever goes through needs the gate open on two moves running. The only plate is inside the warehouse, and you cannot stand on it and push at the same time. So the crate is the weight — and the warehouse, which counts as a crate, is what goes on the dot.',
      check: c => { const R = c.kind('room')[0]; return c.neverEnds(s => s[R] !== c.cell(5, 2)); } },
    { h: 'The crate goes in through the door and onto the plate.', p: 'A crate shoved into a door goes inside. Then you have to follow it in to push it the last cell.',
      check: c => { const cr = c.kind('crate')[0]; const r = c.without((s, a, ns) => c.room(ns, cr) === 1 && c.room(s, cr) === 0); r.say = 'forbidding the crate to go into the warehouse leaves no solution (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: 'The plate travels with the warehouse.', p: 'With the crate on it, the gate is open wherever the warehouse is — including while it is going through that gate.',
      check: c => { const R = c.kind('room')[0], cr = c.kind('crate')[0], G = c.cell(4, 2);
        const a1 = c.always((s, a, ns) => !(ns[R] === G && s[R] !== G) || s[cr] === c.cell(1, 0, 1));
        const w = c.without((s, a, ns) => ns[R] === G && s[R] !== G);
        return { ok: a1.ok && w.ok, n: w.n, say: 'on every possible move, the warehouse enters the gate only with the crate on its plate; and forbidding it to enter the gate leaves no solution (' + c.fmt(w.n) + ' positions searched)' }; } },
    { h: 'The shut gate is what lets you in.', p: 'You can only walk into the warehouse while it cannot move. Parked against the gate it cannot: the gate holds it still while you go in and put the crate on the plate — and then the same gate opens for it.',
      check: c => { const R = c.kind('room')[0], cl = c.kind('claude')[0];
        const r = c.without((s, a, ns) => c.room(s, cl) === 0 && c.room(ns, cl) === 1 && s[R] === c.cell(3, 2)); r.say = 'forbidding Claude to walk into the warehouse while it stands against the gate leaves no solution (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: '20 key presses is the least possible.', p: 'Park the warehouse against the gate, load the crate through its door, walk in after it, step out, push.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 20, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

/* ------------------------------------------------------------------ 6.5 */
K['6.5'] = {
  walk: [
    ['rddllldr', 'Onto the top dot and down through y — the crate on b is holding it open — then round the left room to the west of the crate there. Push it onto a: x opens.'],
    ['urrdr', 'Back up to the middle dot and down into x, which that crate now holds open. Push the crate on b east, off its plate and onto the dot beside it. It is not staying there.'],
    ['lddru', 'Back into x, down and round under the lower crate, and push it up onto b. y is open again.'],
    ['rruuld', 'Round the east side to the top of the first crate, and push it down off the dot.'],
    ['rdll', 'Round behind it and push it west twice, to the foot of x.'],
    ['dluuuu', 'Underneath it, and push it north four times: through x, held open by the crate on a; onto the middle dot; through y, held open by the crate on b; onto the top dot.'],
    ['dddrrul', 'Back down through x, round to the east of the crate on b, and push it west, off b and into x.'],
    ['dlu', 'Round under x and push it north onto the middle dot.'],
    ['lulld', 'You are in x, with a crate above you and y shut. Push the crate on a west, off its plate, and walk round behind it.'],
    ['rrrr', 'Push it east four times: onto a; into x, which it holds open itself, having been on a as the move began; out onto b, while you hold x open from a; and onto the dot beside b.'],
  ],
  // The three crates are interchangeable and the solver's state key does not tell them apart, so every check here is
  // about cells and "a crate", never about one particular crate (that would be checked on only one labelling of each
  // position). Read "the west crate" in a claim as "the crate on a": only the west crate can ever get there (step 1).
  steps: [
    { h: 'Nothing gets into x from b, from below or from the middle dot unless a crate is standing on a, and the west crate is the only one that can ever get there.',
      p: 'Coming in from any of those sides, neither you nor what you push is on a, so the weight has to be a crate. The other two can never reach a: nothing can be pushed out of a gate onto its own plate (as that push begins the plate is empty, so the gate is shut and the crate inside cannot be shoved), and a crate on the middle dot cannot be pushed west, because you would have to stand in the bedrock east of it.',
      check: c => { const cr = c.kind('crate'), cl = c.kind('claude')[0], A = c.cell(2, 3), X = c.cell(3, 3);
        const left = new Set([[0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [2, 3]].map(([x, y]) => c.cell(x, y)));
        const w = c.always((s, a, ns) => !cr.concat([cl]).some(i => ns[i] === X && s[i] !== X && s[i] !== A) || cr.some(i => s[i] === A));
        const u = c.always((s, a, ns) => !cr.some(i => !left.has(s[i]) && left.has(ns[i])));
        return c.all([w, u], 'on every one of the ' + c.fmt(w.edges) + ' possible moves, you or a crate step into x from a side other than a only while a crate stands on a; and on every one of them, no crate from outside the left room (a and the five cells west and north of it) gets into it'); } },
    { h: 'So the west crate holds a until both of the others are out, and then goes through x itself, to the dot beside b.',
      p: 'Once it has left a, nothing else can get out. But it can still get in: pushed from a into x, it was on a when the move began, so x was open; pushed on out of x, you are standing on a behind it. That push is east, the only way it can leave x, and the dot beside b is the only one on that side.',
      check: c => { const cr = c.kind('crate'), cl = c.kind('claude')[0], A = c.cell(2, 3), X = c.cell(3, 3), B = c.cell(4, 3), Dot = c.cell(5, 3);
        const left = new Set([[0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [2, 3]].map(([x, y]) => c.cell(x, y)));
        const right = new Set([[4, 3], [5, 3], [6, 3], [5, 2], [6, 2], [3, 4], [4, 4], [5, 4], [6, 4], [3, 5], [4, 5]].map(([x, y]) => c.cell(x, y)));
        const d = c.dead(s => !cr.some(i => left.has(s[i])) && cr.filter(i => s[i] === X || right.has(s[i])).length >= 2);
        const e = c.without((s, a, ns) => cr.some(i => s[i] === A && ns[i] === X)), f = c.without((s, a, ns) => s[cl] === A && ns[cl] === X);
        const g = c.always((s, a, ns) => !c.E.won(c.L, ns) || cr.some(i => s[i] === B && ns[i] === Dot));
        return c.all([d, e, f, g], 'of the ' + c.fmt(d.n) + ' reachable positions, the ' + c.fmt(d.hits) + ' with no crate left in the left room and two still in x or the right room are all lost; forbidding a crate to be pushed from a into x leaves no solution (' + c.fmt(e.n) + ' positions searched), and so does forbidding you to step from a into x (' + c.fmt(f.n) + '); and every move that wins the stage pushes a crate from b onto the dot beside it'); } },
    { h: 'Out of x a crate can only go up, onto the middle dot and on through y. So the first one out goes all the way to the top dot while the second holds b.',
      p: 'a is taken, and from the middle dot a crate can only be pushed up or back down: with bedrock to its east you can neither push it east nor stand there to push it west. While it goes through y the gate needs a weight on b; you are behind it and the west crate is on a, so the weight is the other crate from the right.',
      check: c => { const cr = c.kind('crate'), X = c.cell(3, 3), Y = c.cell(3, 1), B = c.cell(4, 3), M = c.cell(3, 2);
        const right = new Set([[4, 3], [5, 3], [6, 3], [5, 2], [6, 2], [3, 4], [4, 4], [5, 4], [6, 4], [3, 5], [4, 5]].map(([x, y]) => c.cell(x, y)));
        const o = c.always((s, a, ns) => !cr.some(i => s[i] === X && ns[i] !== X && ns[i] !== M && !right.has(ns[i])));
        const m = c.always((s, a, ns) => !cr.some(i => s[i] === M && ns[i] !== M && ns[i] !== Y && ns[i] !== X));
        const w = c.without((s, a, ns) => cr.some(i => ns[i] === Y && s[i] !== Y && cr.some(j => j !== i && s[j] === B)));
        return c.all([o, m, w], 'on every one of the ' + c.fmt(o.edges) + ' possible moves, a crate that leaves x goes onto the middle dot or back into the right room, and one that leaves the middle dot goes up into y or back down into x; and forbidding a crate to step into y while another stands on b leaves no solution (' + c.fmt(w.n) + ' positions searched)'); } },
    { h: 'Behind x the crate on b moves first, east onto the dot, and the lower crate takes its place on b; after that either of them can be the first one up.',
      p: 'While the crate on b is there, the lower crate has one push, east from the foot of x, and it loses the stage. Once the crate on b is on the dot, pushing the lower crate up onto b is the only way into the east side. Then either take the crate on the dot round to the foot of x while the lower crate holds y, or push the lower crate into x first and bring the other round onto b to hold y for it, which takes longer.',
      check: c => { const cr = c.kind('crate'), B = c.cell(4, 3), Dot = c.cell(5, 3), Low = c.cell(4, 4), Foot = c.cell(3, 4), X = c.cell(3, 3), T = c.cell(3, 0);
        const mv = (from, to) => (s, a, ns) => cr.some(i => s[i] === from && ns[i] === to), topEmpty = s => !cr.some(i => s[i] === T);
        const f = c.before((s, a, ns) => cr.some(i => s[i] === Low && ns[i] !== Low), mv(B, Dot)), u = c.without(mv(Low, B));
        const p1 = c.still((s, a, ns) => topEmpty(s) && mv(B, X)(s, a, ns)), p2 = c.still((s, a, ns) => topEmpty(s) && mv(Foot, X)(s, a, ns));
        return { ok: f.ok && u.ok && p1.ok && p1.path.length === 53 && p2.ok && p2.path.length === 63, n: f.n + u.n + p1.n + p2.n,
          say: 'forbidding a crate to be pushed from b onto the dot until the lower crate has moved leaves no solution (' + c.fmt(f.n) + ' positions searched), and so does forbidding a crate to be pushed from the lower crate\'s cell up onto b (' + c.fmt(u.n) + '); with no crate allowed into x from b before the top dot is filled the stage is still solvable in ' + (p1.path || '').length + ' inputs, and with none allowed into x from below before then, in ' + (p2.path || '').length }; } },
    { h: 'With both of them out, the only way back to the west crate is to push it off a, from inside x.',
      p: 'You end up in x under the crate on the middle dot, with y shut now that b is empty, so the right room is a dead end. Push the west crate one cell west and you are in the left room, behind it.',
      check: c => { const cr = c.kind('crate'), A = c.cell(2, 3), W = c.cell(1, 3);
        const r = c.without((s, a, ns) => cr.some(i => s[i] === A && ns[i] === W)); r.say = 'forbidding a crate to be pushed west off a leaves no solution (' + c.fmt(r.n) + ' positions searched)'; return r; } },
    { h: '53 key presses is the least possible.', p: 'West crate onto a; crate on b east onto the dot and lower crate up onto b; the crate from the dot round to the foot of x and out through both gates; the lower crate out to the middle dot; the west crate off a, back on, and through.',
      check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 53, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
  ],
};

module.exports = { version: 6, stages, key: K };
