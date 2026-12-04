# Claude’s Quest — stage design brief

Claude’s Quest is a Sokoban that installs new versions of itself as you play. Each version adds one rule set. The point
of the game is **what happens when the rule sets meet**: by the end the player is not pushing boxes so much as
programming a small world out of stacked rules. A stage is good when its solution turns on a *consequence* of two rule
sets together that the player has not seen before, and when that consequence can be reasoned out from the board.

Every stage ships with a **deduction key**: a short chain of claims that leads to the solution, each one proved by an
exhaustive search of the stage’s state graph on the real engine. Nothing is asserted that the machine has not checked.

## 1. The rules (complete)

`src/engine.js` is the single source of truth; its header comment and `test/engine.js` (one tiny position per rule)
are the reference. In prose:

1. **Board.** A stage is one or more rooms of square cells. Outside a room is solid except at its doors. `=` bedrock is
   always solid.
2. **Things and their nouns.** CLAUDE `@`, CRATE `$`, DISK `&`, WALL `#`, BOT `> v < ^`, VOID `~`, room-crates (a
   crate with a room inside; noun CRATE unless the stage says otherwise), and TEXT (every word tile is a TEXT thing).
   `#` walls are part of the building and always solid, *except* in a stage that contains the word WALL (`W`): there
   walls are ordinary things that obey whatever the WALL rules currently say.
3. **Properties.** YOU, PUSH, STOP, KEEP, SLIP, AUTO, ERASE.
4. **Rules** are `NOUN IS PROPERTY`. A stage has fixed rules (its `rules` list) plus whatever sentences are spelled by
   three adjacent word tiles, read left-to-right or top-to-bottom. Words are always PUSH. All rules are read once, at
   the start of each turn, and hold for the whole turn, with one exception: the ERASE sweep at the end of the turn
   (step 3 of rule 6) uses the rules as they stand after everything has moved.
5. **Solid** means YOU, PUSH or STOP. A thing with none of those is a **ghost**: anything can share its cell and it
   weighs nothing.
6. **A turn** is one input (an arrow, or wait `w` in stages where something can be AUTO, or restart `x` where the stage
   allows it). In order:
   1. every YOU thing tries to step in the input direction;
   2. every AUTO thing tries to step the way it is facing; if it cannot, it turns round and tries once the other way;
   3. ERASE is applied.
   Within a part, things act outermost room first, then in reading order (top row first, left to right); a mover that
   is blocked only by another mover that has not acted yet waits for it.
7. **A step.** The mover looks at the next cell. Bedrock, a wall, a closed gate or the room’s edge blocks it. If the
   cell holds exactly one solid thing: if that thing is PUSH (and has quota left) and the cell beyond it can take it,
   it is shoved and the mover follows; otherwise, if it is a room-crate with a door on the facing side, the mover goes
   in through that door; otherwise the mover is blocked. A shoved thing never shoves anything else — but a shoved
   thing that meets a room-crate door-first goes inside it. Two solid things in one cell block everything.
8. **Rooms.** Leaving a room through a door puts you on the cell beside that room’s crate, wherever the crate is now
   (and that step obeys rule 7 like any other).
9. **SLIP.** A SLIP thing that has moved keeps going in the same direction until something stops it. A SLIP *mover*
   repeats its whole step each time (so it keeps shoving); a *shoved* SLIP thing only glides. A glide also ends on a
   cell where something is about to be erased, and after one full lap of a wrapped room.
10. **Facing.** Every thing faces the way it last moved or was shoved (bots start as drawn; everything else starts
    facing right). That is the way it walks if it is AUTO.
11. **Plates and gates.** A plate (`a b c`) is down while a solid thing is on it. A gate (`x y z`) is open while
    *every* plate of its colour (x↔a, y↔b, z↔c) is down — judged at the start of the turn. A closed gate cannot be
    entered (so a thing inside one cannot be shoved either); whatever is inside may leave.
12. **Quota.** A thing with a quota can be shoved only that many times. A glide is part of the shove that started it.
    A spent thing behaves as if it were not PUSH — so a spent room-crate with a door is *entered* instead.
13. **ERASE.** At the end of the turn, on every cell that holds an ERASE thing and anything else, everything is erased.
    What is ERASE is decided by the rules as they stand at that moment (a sentence broken or completed during the turn
    already counts).
14. **Restart** puts back every thing that is not KEEP: position, facing, quota — including things that were erased.
    KEEP things stay exactly as they are (an erased KEEP thing stays erased). A restart is refused if a returning
    thing would land on another solid thing.
15. **Wrap.** In a room with `wrap: 'x'` the left and right edges are the same edge (likewise `'y'`, `'xy'`). Steps,
    shoves, glides and sentences all carry across it.
16. **Win.** At the end of a turn, every target holds the kind of thing it asks for (`.` a crate, `o` a disk, others
    via `goals`). Extra crates are fine.

Consequences worth knowing (all follow from the above; all are tested):
- You are solid, so you hold plates down; so do words, bots and room-crates. Ghosts do not.
- If nothing is YOU, arrows do nothing — but `w` still runs the AUTO things, which may put a rule back together.
- A thing that is YOU *and* AUTO moves in both parts of the turn.
- An AUTO thing that walks into a PUSH thing shoves it (and a shoved bot faces the way it was shoved).
- Erased things are simply gone until a restart. A room-crate can be erased; what was inside can no longer get out.
- A word tile falling into a void is erased, and its sentence with it — unless the word was part of the sentence that
  makes the void ERASE: then that sentence is already broken when the sweep comes, and nothing is erased.

## 2. Stage format

Stages live in `gen/worlds/wNN.js` (CommonJS). Look at `w01.js`–`w05.js` for complete examples, including keys.

```js
{ id: '7.2', name: 'Short name', note: 'One dry line shown under the title.',
  rules: plus(CLASSIC, ICE),            // fixed rules; see gen/worlds/rules.js. Any list of [NOUN, PROPERTY] pairs.
  reset: true,                          // only if the restart key is part of the puzzle
  rooms: [
    { map: ['@ $ a x .', '   ###   '],  // room 0 is the outside
      quota: [[2, 0, 3]],               // the thing starting at (x=2,y=0) can be shoved 3 times
      wrap: 'x',
      goals: [[8, 1, 'CLAUDE']],        // typed targets: 'CLAUDE', 'BOT', 'DISK', 'CRATE', 'QUEST', or 'BOX' (crate, disk or room)
      more: [[3, 0, '$']] },            // a second thing on a cell (e.g. a crate that starts on a plate)
    { map: ['  .'], doors: { l: 0 }, label: 'annex' } ] }   // room 1 is inside the crate drawn as `1` in another room
```

Map legend: `@` Claude · `$` crate · `.` crate target · `*` crate on target · `+` Claude on a crate target ·
`&` disk · `o` disk target · `%` disk on target · `#` wall · `=` bedrock · `0-9` room-crate containing that room ·
`a b c` plates · `x y z` gates · `> v < ^` bot facing that way · `~` void ·
words: `C` CLAUDE `B` CRATE `W` WALL `D` DISK `O` BOT `V` VOID `T` TEXT `I` IS `Y` YOU `P` PUSH `S` STOP `K` KEEP
`Z` SLIP `A` AUTO `E` ERASE.  Doors: `doors: { l: row, r: row, u: column, d: column }` (one per side).
Cells are (column, row) from 0 at the top-left of a room.

Limits: outside room at most 11 wide × 8 tall (smaller is better: the game is played on phones too); inner rooms at
most 5×5; at most ~2,000,000 reachable positions (well under 300,000 is much better — every proof is a full search).

## 3. Tools

Run everything from `04-claudes-quest/`. Keep scratch files in `gen/scratch/<your world>/` (git-ignored). One search
at a time, please: the machine has 4 cores and is shared.

- `node gen/lab.js gen/worlds/w07.js [7.2] [--trace] [--graph] [--max N]` — solves a stage and reports: shortest
  solution, the events it uses, and for each event whether the stage is **still solvable with that event forbidden**
  (`NEEDED` = no solution at all without it). `--trace` prints the position after every input. `--graph` adds the size
  of the whole graph and what fraction of it is already lost.
  Events (gen/events.js): `push text rule you slide door seam gate toggle bot botpush erase denied restart kept wait`.
- `node gen/anneal.js gen/worlds/w07.js 7.2 --need slide,gate --iters 3000 [--fix "@."] [--cap 200000]` — mutates a
  stage at random (walls, positions), keeping it solvable and keeping the named events NEEDED, hunting for longer
  solutions. Use it to tighten a design you already believe in; it does not have ideas. `--blank 7x5 --things '@$$..'
  --rules 'CRATE IS SLIP'` starts from nothing.
- `node gen/verify.js w07 [--trace]` — proves that world’s deduction key (every step) and checks each walkthrough is
  legal, wins, and is as short as the shortest solution. Results are cached per step in `gen/proofs/w07.json`.
- `node gen/solve_all.js w07` — one line per stage.
- `node test/engine.js` — the rule tests. If you believe the engine contradicts section 1, do not work around it:
  stop and report the exact position and input.

## 4. What a good stage is

1. **One catch.** There is a single thing to realise, and it comes from the listed rule sets *acting on each other*.
   Say it in one sentence before you build. Examples of the kind of thing meant: “a spent room-crate can no longer
   get out of your way, so now you can walk into it”; “the crate you fed to the void comes back on restart, but the
   void is KEEP and stays full”; “a word is solid, so a sentence can hold a plate down — until you need the sentence”.
2. **Necessary.** `gen/lab.js` must report the featured events as `NEEDED`. If a mechanic is on the board but the
   stage can be solved without it, the stage is not about that mechanic.
3. **Small and clean.** Few things, no clutter, no long walks. Every object on the board should matter. A decoy is
   allowed only if it is the natural wrong idea.
4. **Deducible, not guessable.** A solver should be able to rule the wrong ideas out by looking, and you must be able
   to say *why* in 3–7 checked steps. If you cannot explain it, it is a maze, not a puzzle.
5. **Difficulty.** First stage of a world: a newcomer gets it in a minute (8–25 inputs). Middle: 20–50. Last stage of
   a world: hard — a deep catch, or 45–90 inputs with real structure. Never difficulty by tedium.
6. **Voice.** Names are short (≤ 26 characters) and dry; software and AI-lab humour is welcome (“Off and on again”,
   “Load-bearing sentence”, “Leave it as you found it”). The note is one line that points at the catch without
   giving it away.

## 5. The deduction key

For every stage add `K['<id>'] = { walk, steps }` in the same file (see w01–w05):

- `walk`: the solution cut into legs `[moves, text]`. Joined, the moves must be legal, must win, and must be exactly
  as long as the shortest solution (`u d l r`, `w` wait, `x` restart). The text says what the leg does and why.
- `steps`: 3–7 deductions `{ h, p, check }`. `h` is the claim (one sentence). `p` is how a solver can *see* it from
  the board and the rules. `check: c => …` returns the machine proof, built from the helpers in `gen/prove.js`:

  | helper | proves |
  |---|---|
  | `c.without(pred)` | **every solution contains a move matching `pred`** (delete those moves: nothing wins) |
  | `c.still(pred)` | the stage can be solved without any move matching `pred` |
  | `c.always(pred)` | `pred` holds for every move between reachable positions |
  | `c.dead(statePred)` | every reachable position with this property is lost (`c.dead(p, true)`: …without a restart) |
  | `c.unreachable(statePred)` / `c.reachable(statePred)` | no / some reachable position has this property |
  | `c.before(isA, isB)` | every solution does B before A has happened (B is forbidden until A has happened, and then nothing wins). Note the order: the event that must come *first* is the *second* argument |
  | `c.fewest(pred, k)` | every solution has at least k moves matching `pred`, and k is enough |
  | `c.neverEnds(statePred)` / `c.canEnd(statePred)` | no / some winning position has this property |
  | `c.offers(s)` | the shoves available from position `s` by walking only |
  | `c.shortest()` | `{path, n}` breadth-first shortest solution |
  | `c.variant(edit)` | a context for an edited copy of the stage (e.g. quotas lifted) |
  | `c.all([r1, r2], say)` | both |

  Move predicates get `(s, a, ns, ev)`. `c.on('slide', 'erase')` is a ready-made one (“this move has that event”).
  Positions: `c.thing(x, y, room)` is the index of the thing that *starts* there; `c.kind('crate')`, `c.word('IS')`;
  `c.pos(s, i)` → `[x, y, room]` (`[-1,-1,-1]` if erased); `c.is(s, i, x, y, room)`; `c.alive(s, i)`; `c.rule(s,
  'CRATE', 'SLIP')` (spelled now); `c.has(s, 'CRATE', 'SLIP')` (in force now); `c.open(s, 'x')`; `c.quota(s, i)`;
  `c.facing(s, i)`; `c.pushed(s, a, ns, ev)` (things shoved in the move); `c.erased(ev, i)`.

**Claims must be true of every solution, not just the one you found.** The classic mistake is inverting `without`:
`c.without(X)` proves “you must do X”, by showing that forbidding X leaves nothing. If a check fails, the claim is
false: read the counter-example and say something true instead. Do not weaken a check to make it pass. All searches
stop at the first winning position, as the game does. End each key with the step that pins down the solution’s
shape or length.

## 6. The worlds

Versions and the rule set each one adds. A stage may use anything from its own version or earlier ones.

| | version | adds | fixed-rule presets (rules.js) |
|---|---|---|---|
| 1 | CLASSIC | push crates onto dots | `CLASSIC` |
| 2 | LEARN | restart key; DISK IS KEEP | `LEARN`, `reset: true` |
| 3 | AGENTS | several Claudes, one keyboard | |
| 4 | UPDATE | rules as pushable words | |
| 5 | DESCEND | rooms inside crates | |
| 6 | EVALS | plates and gates | |
| 7 | SLIP | the SLIP property (and its word `Z`) | `ICE` |
| 8 | QUOTA | shove quotas | |
| 9 | UNSUPERVISED | bots; the AUTO property (word `A`); wait key | `BOTS` (AUTO+STOP), `PUSHBOTS` (AUTO+PUSH) |
| 10 | ERASE | voids; the ERASE property (word `E`) | `VOIDS` |
| 11 | SKIP | wrapped rooms | |
| 12 | TAKEOFF | everything at once | |

Stage lists. “×” names the earlier rule set the stage must genuinely interact with. The suggested catches are
starting points: replace one with a better idea freely, as long as the stage is about the stated interaction.

**World 1 — CLASSIC** (file has 1.0 and 1.2)
- **1.1** two crates; teaches that order matters and that a cornered crate is lost. 12–20 inputs.
- **1.3** the hard classic: compact (≤ 8×7), 3–4 crates, 45–80 inputs, with a structure you can name (e.g. the crate
  you park first must be the last one home).

**World 2 — LEARN** (has 2.0, 2.2)
- **2.1** restart as a tool rather than an undo: put the disk where it will be needed, then restart to get everything
  else back.
- **2.3** hard: needs the restart key at least twice (prove it with `c.fewest`), two disks whose final places have to be
  prepared in different “lives”.

**World 3 — AGENTS** (has 3.0, 3.1)
- **3.2** ×LEARN: two Claudes, a KEEP disk, restart. Restart re-synchronises the Claudes; the disk remembers what they
  did while out of step.
- **3.3** hard: two or three Claudes in one room, not mirrored; walls change their relative offset; they get in each
  other’s way. Consider `goals` of type `'CLAUDE'` (every instance must end on a mark).

**World 4 — UPDATE** (has 4.0–4.3)
- **4.4** hard. A rule you need is also in your way. For instance: with CRATE IS PUSH broken, crates are ghosts you
  can walk through but not move — so break it, pass, and rebuild it from the far side; or one IS shared by two
  sentences that cannot both be kept.

**World 5 — DESCEND** (has 5.0, 5.1, 5.4)
- **5.2** ×UPDATE. A room-crate is a CRATE: while crates are PUSH it slides away from you; un-PUSH it and you can walk
  in. Words can be carried inside rooms, and a sentence inside a room still governs the whole stage.
- **5.3** ×LEARN. Restart sends a room-crate home with its KEEP contents still inside: restart as a freight service.

**World 6 — EVALS** (plates `a b c`, gates `x y z`)
- **6.0** intro: one plate, one gate. Something must be left on the plate — choose what you can spare.
- **6.1** ×AGENTS: one instance holds the plate while the other goes through — but they move together, so “holding
  still” has to be arranged with walls.
- **6.2** ×LEARN: wedge the gate with a KEEP disk; restart brings back what you spent getting it there.
- **6.3** ×UPDATE: words are solid: a sentence can hold a plate down — or breaking a rule turns the weight into a
  ghost and the gate shuts (on purpose, or not).
- **6.4** ×DESCEND: a plate inside a room-crate, or a room-crate as the weight; the gate’s state travels with the box.
- **6.5** hard: two colours whose gates guard each other’s plates; an order that has to be deduced.

**World 7 — SLIP** (`ICE` = CRATE IS SLIP; the word is `Z`)
- **7.0** intro: crates glide until stopped. Build the stopper first.
- **7.1** CLAUDE IS SLIP too: you cannot stop where you like either.
- **7.2** ×EVALS: a gliding crate passes over a plate without holding it; a closed gate is a stopper, an open one is
  not.
- **7.3** ×UPDATE: the sentence CRATE IS SLIP is on the floor. Glide for distance, un-SLIP for precision; perhaps the
  words themselves must travel (TEXT IS SLIP).
- **7.4** ×DESCEND: a crate glides into a room-crate through its door and keeps gliding inside (or the room-crate
  itself glides).
- **7.5** hard ×AGENTS: two slipping Claudes stop against different walls — the only way their offset ever changes.

**World 8 — QUOTA** (`quota: [[x, y, n]]`)
- **8.0** intro: count the shoves; the short route costs too many.
- **8.1** ×SLIP: a glide costs one shove however far it goes.
- **8.2** ×DESCEND: carry crates inside a room-crate to save their quotas; a spent room-crate cannot be pushed, so it
  can finally be entered.
- **8.3** ×LEARN: restart refills quotas — except a KEEP thing’s, which also keeps its place.
- **8.4** hard ×UPDATE or ×EVALS: words with quotas (a sentence you may rearrange only so often), or weights that can
  be set down only so many times.

**World 9 — UNSUPERVISED** (bots; `w` waits)
- **9.0** intro: a bot patrols a corridor; work around its timetable.
- **9.1** delegate: the bot shoves whatever is in its lane. Put the right crate in front of it at the right time.
- **9.2** ×EVALS: the patrol crosses a plate: a gate that is open on a timetable — or trap the bot on the plate.
- **9.3** ×UPDATE: CRATE IS AUTO — crates that walk themselves home (they walk the way they were last shoved). Or
  remove CLAUDE IS YOU and let the bots put it back.
- **9.4** ×SLIP: a bot that shoves gliding crates; or a slipping bot that crosses the room every turn.
- **9.5** hard ×DESCEND or ×QUOTA: a bot that walks in and out of a room-crate you are moving; or a bot whose patrol
  changes when the crate it leans on is spent.

**World 10 — ERASE** (`VOIDS` = VOID IS ERASE; the word is `E`)
- **10.0** intro: a void in the way; feed it something you can spare.
- **10.1** ×LEARN: KEEP and ERASE together: what stays gone after a restart, and what comes back.
- **10.2** ×AGENTS: three instances and two jobs: one is in the way everywhere. Deprecate it.
- **10.3** ×UPDATE: drop a word in a void and its rule is gone for good; or write CRATE IS ERASE and use crates as
  erasers.
- **10.4** ×UNSUPERVISED: lead a bot into a void, or have it feed the void for you.
- **10.5** hard ×SLIP: gliding crates fall into voids; a void can be bridged only by something that stops on it.

**World 11 — SKIP** (`wrap`)
- **11.0** intro: the wall you cannot get behind is one step away, in the other direction.
- **11.1** ×SLIP: a crate glides round the room and stops behind the one who shoved it.
- **11.2** ×AGENTS: instances on a torus: their offset changes only when exactly one of them is blocked.
- **11.3** ×UPDATE: a sentence that reads across the seam.
- **11.4** hard ×UNSUPERVISED or ×DESCEND: a bot that laps the room is a clock; or a wrapped room inside a crate.

## 7. Working rules

- Edit only your own world file(s) and your scratch directory. Do not touch `src/`, other worlds, or git.
- Insert new stages at the right place in the `stages` array (ids in order) and leave existing stages and keys alone.
- Finish with `node gen/verify.js <world>` printing `all proved`, and `node gen/lab.js <file>` showing the featured
  events NEEDED for every new stage.
- Report back, per stage: the one-sentence catch, the map, shortest length, positions searched, which events are
  NEEDED, and anything you are unsure about (an alternative solution of a different shape, a weak step in the key, a
  suspected engine bug).

## 8. World 12 — TAKEOFF (files `w12.js`: 12.0–12.3, `w12b.js`: 12.4)

“All of the above, compounding.” No new rule. Every stage here must turn on a consequence that needs **at least
three rule sets at once** and that no earlier stage could have had. The eleven rule sets are:

1 CLASSIC (shoving crates) · 2 LEARN (restart + KEEP) · 3 AGENTS (several Claudes) · 4 UPDATE (rules as words) ·
5 DESCEND (rooms in crates) · 6 EVALS (plates and gates) · 7 SLIP · 8 QUOTA · 9 UNSUPERVISED (AUTO, bots, wait) ·
10 ERASE (voids) · 11 SKIP (wrap)

- **12.0** three at once, readable in a minute. e.g. a bot shoves a gliding crate across a wrapped edge.
- **12.1** four. e.g. a KEEP room-crate with a quota: restart brings back everything but where the room is — and
  the shoves it has left.
- **12.2** five, with words: the rule you edit changes what a bot, a void or a plate does.
- **12.3** hard, six or more. 60–110 inputs with a structure you can state.
- **12.4** (own file, `w12b.js`) the finale: **all eleven rule sets, each one load-bearing.** Its key must end with
  a step “Every rule set is load-bearing” whose check is `c.all([...])` of eleven results, one per rule set:
  1 `c.without(c.on('push'))` · 2 `c.fewest((s, a) => a === 'x', 1)` and `c.without(c.on('kept'))` ·
  3 a `c.variant` with every Claude but the first removed is unsolvable (`!v.shortest().solved`) ·
  4 `c.without(c.on('rule'))` · 5 `c.without(c.on('door'))` · 6 `c.without(c.on('toggle'))` ·
  7 `c.without(c.on('slide'))` · 8 `c.without(c.on('denied'))`, or else a `c.variant` with the quotas lifted is
  solvable in strictly fewer inputs *and* the shortest real solution leaves some quota at 0 ·
  9 `c.without(c.on('bot', 'botpush'))` · 10 `c.without(c.on('erase'))` · 11 `c.without(c.on('seam'))`.
  It should feel like a finale — the biggest room in the game is fine (up to 13×9 outside, inner rooms ≤ 5×5) — but
  it must still be a puzzle with a statable plan, not a gauntlet of eleven separate locks in a row. Aim for 80–160
  inputs and at most ~3,000,000 positions (run the big searches with `node --max-old-space-size=6000`).
  The earlier, smaller TAKEOFF stages are the place to try pairs and triples; reuse what worked.

## 9. The title screen — version 14 (files `w14.js`: 0.1–0.3, `w15.js`: 0.4–0.5)

These are the secret stages, reached only by finishing the hidden layer of the game. They are the hardest and
strangest stages in it. **In all of them you are not Claude. You are the game**: a room-crate with the noun QUEST.

Common to every one:
- `rules` contains `['QUEST', 'YOU']`, and the stage has `roomNoun: { 1: 'QUEST' }`: the crate drawn as `1` on the
  map is you, and room 1 (≤ 5×5, doors as you like, `label: 'CLAUDE’S QUEST'`) is your inside.
- You are solid and you shove PUSH things like any mover — but you are also a room. Things *shoved at* your door
  by something else go inside you; things that walk (YOU or AUTO) into your door when you cannot get out of the way
  go inside you; whatever is inside you travels with you and can leave by your doors. A plate inside you is a plate.
- The first `@` on the map is Claude. He is whatever the rules make him: with no CLAUDE rule he is a ghost;
  CLAUDE IS PUSH makes him cargo; CLAUDE IS AUTO makes him walk by himself; CLAUDE IS YOU makes him move with you.
  Typed targets are useful: `goals: [[x, y, 'CLAUDE']]` (a seat for Claude), `'QUEST'` (a place for you), `'BOX'`.
- Everything from versions 1–11 is available, plus one more property: **ANTI** (word tile `N`). A YOU thing that is
  also ANTI moves the opposite way to the input. And the nouns TEXT (`T`: every word tile) and QUEST (`Q`: you).
- Limits and tools as before. These should be hard: deep catches, 40–120 inputs, never tedium. Every one needs a
  full key. Version 14 stages may use `reset`, quotas, wrap — anything.

Each stage is a menu entry of the title screen and should live up to its name:

- **0.1 CONTINUE** — the inversion, introduced. You are the box; Claude is the thing to be delivered to a seat.
  Suggested: CLAUDE IS AUTO — he walks back and forth by himself; catch him in your doorway, carry him, and let him
  walk out where you want him; he only stays put if you wall him in. Or CLAUDE IS PUSH with a quota, so he has to
  ride inside you. One clean catch about being a container.
- **0.2 LOAD GAME** — restarts as save-scumming. `reset: true`. You, or what is inside you, are KEEP (by a fixed
  rule or by a sentence you edit between restarts), so a restart reloads the world around a game that remembers.
  Needs several restarts, each for a reason (prove the count with `c.fewest`).
- **0.3 OPTIONS** — the level is a settings screen: its rules are all on the floor as a table of sentences, and the
  way through is to change settings in the right order (walls as things — include a `W` — are a good setting to
  have). INVERT CONTROLS is a setting: QUEST IS ANTI, or CLAUDE IS YOU together with CLAUDE IS ANTI so that Claude
  mirrors you.
- **0.4 CREDITS** — the credits roll: TEXT IS AUTO. Every word tile walks by itself (give each a start direction
  with `face: [[x, y, 'u']]`); sentences assemble and fall apart on a timetable; a blocked word turns round. You can
  wait (`w`), get in a word’s way, or shove one out of step. The rule you need exists only while its three words
  are passing each other.
- **0.5 QUIT** — to finish, stop being there. The stage cannot be won while you are in it: erase yourself (a void,
  or a rule you write) at the right moment and the AUTO things left behind complete it while you press wait.
  Arrange that everything they need has been set up first — and prove that no solution ends with you still on the
  board (`c.neverEnds`).

In the game the sentence QUEST IS YOU is inherited from the title screen itself, so do not rely on breaking it:
keep it as a fixed rule.
