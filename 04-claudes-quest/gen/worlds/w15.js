// The title screen's menu, part two: 0.4 CREDITS, 0.5 QUIT. You are the game.
const { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus } = require('./rules.js');

const QUEST = [['QUEST', 'YOU']], CREDITS = [['TEXT', 'AUTO']];

const stages = [
  { id: '0.4', name: 'CREDITS', note: 'The credits roll. Nobody can stop them; you can give one a lift.',
    rules: plus(QUEST, CREDITS), roomNoun: { 1: 'QUEST' }, rooms: [
      { map: [
        '= = ==',
        '=C= ==',
        '= = ==',
        '=@= ==',
        '= I  1',
        '= = ==',
        '= =P==',
        '= = =='], wrap: 'y', face: [[1, 1, 'u'], [3, 6, 'u'], [2, 4, 'r']], quota: [[1, 1, 0], [3, 6, 0], [2, 4, 0]],
        goals: [[3, 2, 'CLAUDE']] },
      { map: [' '], doors: { u: 0, d: 0 }, label: 'CLAUDE’S QUEST' }] },
  { id: '0.5', name: 'QUIT', note: 'To finish, stop being there.',
    rules: plus(QUEST, CREDITS, VOIDS), roomNoun: { 1: 'QUEST' }, rooms: [
      { map: [
        '  ~ @  ',
        '== ====',
        '==1A===',
        '== ====',
        '== I===',
        '== ====',
        '== ====',
        '== C==='], face: [[4, 0, 'r'], [3, 2, 'l'], [3, 4, 'l'], [3, 7, 'l']], goals: [[0, 0, 'CLAUDE']] },
      { map: ['   '], doors: { r: 0 }, label: 'CLAUDE’S QUEST' }] },
];

const K = {};

/* ------------------------------------------------------------------ 0.4 */
{
  const shoved = c => (s, a, ns, ev) => !!(ev && ev.moves && ev.moves.some(m => m.i === c.L.avatar && m.pushed));
  const through = (c, who) => (s, a, ns, ev) => !!(ev && ev.moves && ev.moves.some(m => who(m.i) && c.L.cr[m.from] !== c.L.cr[m.to]));
  const byCredit = c => (s, a, ns, ev) => !(ev && ev.moves && ev.moves.some(m => m.i === c.L.avatar && c.L.cr[m.from] !== c.L.cr[m.to] && !(m.pushed && m.auto)));
  K['0.4'] = {
    walk: [
      ['wwwwwww', 'Let the credits roll. IS walks into the crossing just as CLAUDE comes up to it; CLAUDE cannot shove it, so CLAUDE turns round and scrolls down instead.'],
      ['lll', 'West along the reading row, turning IS back, until it is pinned between the west wall and you.'],
      ['wwwwww', 'Hold it there. CLAUDE, scrolling down, bumps into IS at the crossing and turns round again; then CLAUDE and PUSH scroll on up and round the wrap.'],
      ['rwu', 'Step east into PUSH’s column and let IS go. PUSH walks into your bottom door; step up with it inside and it walks out of your top a beat ahead of where it would have been.'],
      ['wwdll', 'Two beats to spare: wait them out, then go back down and west to the crossing of CLAUDE’s column.'],
      ['uu', 'Up into Claude’s cell (a ghost: nothing holds him yet) just as IS passes between CLAUDE and PUSH below you: CLAUDE IS PUSH, for one beat. Step up again: CLAUDE walks into Claude and shoves him up into your bottom door.'],
      ['uuuuuu', 'Claude is inside you. Run up the column ahead of CLAUDE, round the wrap and on up to the crossing.'],
      ['ww', 'CLAUDE walks through you (Claude, a ghost again, does not mind) and out of your top.'],
      ['wwrru', 'Wait two beats, then go east along the reading row, turning IS round once more, and up into PUSH’s column, just under Claude’s seat.'],
      ['www', 'IS passes between CLAUDE and PUSH again: CLAUDE IS PUSH. PUSH walks into your bottom door and shoves Claude out of your top, onto his seat.'],
    ],
    steps: [
      { h: 'Nothing can shove a credit, and the sentence never stays.',
        p: 'Every word has a quota of 0: you cannot shove one, and neither can another word — a credit that is blocked turns round. CLAUDE and PUSH scroll up their columns and round the wrap; IS shuttles along the reading row. CLAUDE IS PUSH holds only on a beat when the three are in line, and the next beat always moves one of them on.',
        check: c => { const s0 = c.L.init, w = c.kind('tok'), a = c.always((s, x, ns) => !(c.rule(s, 'CLAUDE', 'PUSH') && c.rule(ns, 'CLAUDE', 'PUSH')));
          return { ok: w.length === 3 && w.every(i => c.quota(s0, i) === 0) && !c.rule(s0, 'CLAUDE', 'PUSH') && a.ok, n: a.n, say: 'all three words start with quota 0 and the sentence is not spelled at the start; it is never spelled on two beats running — ' + a.say }; } },
      { h: 'Left alone, the credits never line up.',
        p: 'Press wait for ever and CLAUDE IS PUSH is never spelled: the three fall into a short cycle that never puts them in line. You have to change its timing.',
        check: c => { const r = c.unreachable(s => c.rule(s, 'CLAUDE', 'PUSH'), { actions: ['w'] });
          return Object.assign(r, { say: 'pressing only wait, the ' + c.fmt(r.n) + ' positions that can occur never spell it' }); } },
      { h: 'Claude must ride inside you, shoved in by a credit and out by a credit.',
        p: 'He starts in CLAUDE’s column; his seat is in PUSH’s. He is a ghost except on a beat when the sentence holds, and then only a shove moves him, one cell. On foot he would need five shoves, each on its own beat of the sentence. Carried, he needs two, and neither can come from you: CLAUDE, walking up, can shove him into your bottom door, and PUSH, walking up into you, can shove him out of your top onto the seat.',
        check: c => { const d = c.without(through(c, i => i === c.L.avatar)), f = c.fewest(shoved(c), 2), b = c.always(byCredit(c));
          return { ok: d.ok && f.ok && b.ok, n: d.n + f.n + b.n, say: 'with Claude never passing your doors there is no solution (' + c.fmt(d.n) + ' positions searched); ' + f.say + '; every time he passes a door, a walking credit has shoved him (' + b.say + ')' }; } },
      { h: 'You re-time the credits by giving them lifts.',
        p: 'Standing in IS’s way turns it round, but that alone is not enough. A credit that walks into one of your doors is inside you for a beat and goes where you step, so it comes out ahead of or behind its old place.',
        check: c => { const crate = c.kind('room')[0], w = c.kind('tok'), a = c.without(through(c, i => i !== c.L.avatar)),
            b = c.without((s, x, ns) => c.moved(s, ns, crate) && w.some(i => c.room(s, i) === 1));
          return { ok: a.ok && b.ok, n: a.n + b.n, say: 'with no word ever passing your doors there is no solution (' + c.fmt(a.n) + ' positions searched); nor if you never move while a word is inside you (' + c.fmt(b.n) + ')' }; } },
      { h: 'Forty-two key presses is the least possible.',
        p: 'Pin IS so that CLAUDE turns back a second time, give PUSH one lift, catch Claude on one beat of the sentence, carry him round, and let him out on the next.',
        check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 42, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
    ],
  };
}

/* ------------------------------------------------------------------ 0.5 */
{
  const col = (c, s) => { const [C] = c.word('CLAUDE'), [I] = c.word('IS'), [A] = c.word('AUTO'), p = [C, I, A].map(i => c.pos(s, i));
    return p.every(q => q[0] === 2 && q[2] === 0) && p[1][1] === p[0][1] + 1 && p[2][1] === p[1][1] + 1; };
  K['0.5'] = {
    walk: [
      ['dwd', 'Down the shaft to IS’s pocket, pausing a beat while IS stands in its mouth. IS walks into your door.'],
      ['wwwww', 'Wait while IS walks across your inside and back out into its pocket; you will pick it up again on the way back, after CLAUDE.'],
      ['ddd', 'Down to the bottom pocket. CLAUDE walks into your door.'],
      ['wwwuuu', 'Wait three beats, then climb back to IS’s pocket, arriving as IS walks out of it: IS walks into your door after CLAUDE.'],
      ['uuwu', 'Up to the top of the shaft, right under the void, pausing a beat on the way so that AUTO, pacing in and out of its pocket, is standing in the shaft just below you.'],
      ['d', 'Step down onto AUTO: it is shoved down the shaft and walks on down. IS walks out of your door into AUTO’s empty pocket.'],
      ['ud', 'Up, and down again onto IS as it steps out of the pocket: it is shoved down the shaft after AUTO. CLAUDE walks out of your door into the pocket.'],
      ['ud', 'Up, and down onto CLAUDE the same way. Beneath you the three stand CLAUDE / IS / AUTO: CLAUDE IS AUTO, and Claude sets off east along the top row.'],
      ['dwwwuuwduww', 'Now be the lid. Stay just above the column so it bounces in the shaft beneath you instead of walking off, while Claude walks to the east wall and turns round. The sentence comes and goes as the words jostle; Claude only walks while it holds. End at the top of the shaft with the column spelled under you.'],
      ['u', 'Quit: step up into the void. You and the void are erased together. Nothing is YOU any more.'],
      ['www', 'Press any key and watch: the column keeps rising behind you, and Claude walks west over the place where the void was, to his seat.'],
    ],
    steps: [
      { h: 'You cannot finish while you are on the board.',
        p: 'Claude’s road home runs across the void at the top of the shaft, and the void erases whatever enters it. QUEST IS YOU is fixed, so nothing ever stops you being you; the only things that could fill the void are you and the three words, and CLAUDE IS AUTO needs all three words. So the void is yours to fill — the last thing you do.',
        check: c => { const crate = c.kind('room')[0], words = c.kind('tok'), a = c.neverEnds(s => c.alive(s, crate)), b = c.neverEnds(s => words.some(i => !c.alive(s, i)));
          return { ok: a.ok && b.ok, n: a.n + b.n, say: 'no winning position has you still on the board, and none has lost a word (' + c.fmt(a.n) + ' positions searched, twice)' }; } },
      { h: 'The sentence can only ever be a column in the shaft.',
        p: 'Every word walks. In a one-cell pocket a word just paces in and out of the shaft, and words riding inside you jostle and never stand in order. The one place CLAUDE IS AUTO can be spelled is the shaft itself: CLAUDE above IS above AUTO, walking together.',
        check: c => { const cl = c.L.avatar, r = c.always((s, a, ns) => !c.rule(ns, 'CLAUDE', 'AUTO') || !c.alive(ns, cl) || col(c, ns));
          return Object.assign(r, { say: 'whenever CLAUDE IS AUTO holds with Claude still on the board, the three words stand in a column in the shaft — ' + r.say }); } },
      { h: 'The pockets hold the column upside down.',
        p: 'Top to bottom the pockets hold AUTO, IS, CLAUDE: the reverse of the column you need, and words cannot pass each other in a shaft one cell wide. Your door is the only thing that can change their order: carry words in it, and let them out into other pockets.',
        check: c => c.without(c.on('door')) },
      { h: 'Forty-one key presses is the least possible.',
        p: 'Carry CLAUDE and IS up to AUTO’s pocket, shove AUTO, IS and CLAUDE down the shaft in that order, hold the column under you until Claude turns, and quit with three presses to spare.',
        check: c => { const r = c.shortest(); return { ok: r.solved && r.path.length === 41, n: r.n, say: 'breadth-first search over ' + c.fmt(r.n) + ' positions' }; } },
    ],
  };
}

module.exports = { version: 14, stages, key: K };
