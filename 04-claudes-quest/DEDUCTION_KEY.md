# Claude’s Quest — deduction key

This is the argument that every stage can be solved **by reasoning from what is on the screen**, not by trial and error — and that the reasoning is sound.

Each stage below is a short chain of numbered deductions. Every deduction has three parts:

- the **claim**, in bold;
- the **reason** a solver can see it, from the board and the rules alone;
- a **machine check**: an exhaustive search of that stage’s complete state graph, run on the same engine the game uses (`src/engine.js`), that confirms the claim is literally true.

The checks come in a few shapes. *“With that removed … no solution”* means the move in question was deleted from the game and the whole graph searched again: if nothing wins, every solution needs that move. *“None of them can still be won”* is a backward search from all winning positions. *“Checked on every one of the N possible moves”* is a property verified edge by edge.

All 340 deductions across the 68 stages pass. To re-run them: `node gen/verify.js` (the claims are in `gen/deductions.js`, the search in `gen/prove.js` and `gen/solve.js`). If any claim is false the script says which, shows a counter-example, and refuses to write this file. The same goes for the 15 deductions of the hidden chain, Air Mail, at the end, which are checked in the real world by `gen/meta.js`.

## What you are given

The game never explains more than this, and nothing below uses more than this. Each version adds one rule set; a stage uses only its own version and earlier ones.

1. An arrow key moves everything that **IS YOU** one cell, if it can move.
2. Walking into something that **IS PUSH** pushes it one cell — unless there is anything solid behind it. Two things are never pushed at once.
3. Things that are **STOP** (walls) block. Bedrock (`=`) blocks no matter what the rules say.
4. A thing with none of YOU, PUSH or STOP is a **ghost**: drawn as a dashed outline; everything passes through it and it weighs nothing.
5. *v2 LEARN.* **R restarts** the stage: everything returns to where it began, except things that are **KEEP**. A restart is refused if it would put two solid things on one cell.
6. *v3 AGENTS.* There may be several things that are YOU. One key moves them all; a blocked one stays put.
7. *v4 UPDATE.* Rules are spelled on the floor as pushable words: **NOUN IS PROPERTY**, read left-to-right or top-to-bottom. A sentence counts only while its three words are in line. Words are always pushable.
8. *v5 DESCEND.* A crate with a window is a **room**, and still a crate. If you walk into a side that has a door and the crate cannot be pushed, you go in instead; a thing pushed against a door goes in. Leaving through a door puts you beside the crate, wherever it now is.
9. *v6 EVALS.* A **plate** is down while something solid stands on it. A **gate** of the same colour is open while every plate of its colour is down. A closed gate cannot be entered.
10. *v7 SLIP.* A **SLIP** thing that starts moving keeps going until something stops it.
11. *v8 QUOTA.* A number on a thing is how many more times it can be shoved. A spent thing cannot be shoved at all — the game answers 429.
12. *v9 UNSUPERVISED.* **AUTO** things (bots) step forward by themselves every turn, after you, the way they face; blocked, they turn round. **Space waits** a turn. Things face the way they last moved or were shoved.
13. *v10 ERASE.* At the end of a turn, a cell holding an **ERASE** thing (a void) and anything else is emptied. What is ERASE is read from the rules as they stand at that moment, after everything has moved. Erased things come back on a restart unless they are KEEP.
14. *v11 SKIP.* Some rooms **wrap**: leaving by one edge you come in at the opposite edge. Shoves, slides and sentences carry across the seam.
15. *v12 TAKEOFF.* All of the above at once. *ANTI* (a YOU thing that moves the opposite way) appears in the title-screen stages.
16. A stage is won when every dot holds a crate, every ring holds a disk, and every labelled outline holds the thing it names. Every rule and gate state is read once, at the start of a turn (the erase sweep of rule 13 is the one exception).

Cells are written (column, row), counted from 0 at the top-left of a room. Maps use the legend in `src/levels.js`: `@` Claude, `$` crate, `.` dot, `*` crate on a dot, `&` disk, `o` ring, `#` wall, `=` bedrock, a digit for a crate with that room inside, `a b c` plates and `x y z` their gates, `> v < ^` bots, `~` voids, capital letters for words.

## v1 — CLASSIC

*Pushes boxes.*

### 1.0 · Hello, warehouse

> Push the box onto the dot.

```
 ----- 
|@ $ .|
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Walking into the crate moves it one cell.** There is one crate, one dot, and one row. The only thing a key can change is where Claude and the crate are.
   - *Machine check:* checked on every one of the 8 possible moves between the 6 reachable positions.
2. **Two pushes to the right finish it; three key presses in all.** The crate is two cells short of the dot and Claude is one step short of the crate.
   - *Machine check:* breadth-first search: the shortest solution is RRR and nothing shorter exists.

**Solution** (3 keys, shortest possible; 5 positions searched): `RRR`

### 1.1 · Back to front

> Two boxes, two dots, one doorway.

```
 ------ 
|   #  |
|@$ .$.|
|   #  |
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **A crate pushed against the top or bottom wall is lost.** To push it back into the middle row you would have to stand outside the room, and both dots are in the middle row.
   - *Machine check:* of the 516 positions reachable, 444 have this property and none of them can still be won (the property being: some crate is in the top or bottom row).
2. **The near dot is the doorway: fill it while the far dot is still empty and the stage is lost.** The far crate can only be pushed onto its dot from the doorway. A crate in the doorway can only be pushed on east, into the far crate, which does not move.
   - *Machine check:* of the 516 positions reachable, 27 have this property and none of them can still be won (the property being: a crate in the doorway, none on the far dot).
3. **So the far crate goes first, and to reach it you walk round the near one.** Every solution fills the far dot before any crate enters the doorway.
   - *Machine check:* forbidding the second before the first leaves no solution (89 positions searched).
4. **14 key presses is the least possible.** Five steps round to the doorway, one push, six steps back, two pushes.
   - *Machine check:* breadth-first search over 338 positions.

**Solution** (14 keys, shortest possible; 338 positions searched): `URRDR R LLULLD RR`

### 1.2 · Bottleneck

> Three boxes, one storage column.

```
 ------- 
|   #@  |
|    $$ |
| *# #  |
| .# #  |
| .# #  |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The dots form a shaft that can only be fed from the top.** The three dots are (1,2), (1,3), (1,4). The wall column at x=2 closes the shaft on the right, and a crate in column 0 can never be pushed right (you would have to stand outside the room). So a crate enters the shaft only at (1,2), pushed down from (1,1).
   - *Machine check:* checked on every one of the 131,064 possible moves between the 52,252 reachable positions.
2. **A crate that leaves row 1 anywhere else is lost.** Row 0, column 0 and column 6 are edges: a crate against one can never be pushed away from it again. The corridor under the gap, (3,2)–(3,4), is a dead end one cell wide, and a crate on the bottom row can never be pushed up again. Off row 1 only two cells are safe to park a crate on, besides the shaft itself: (5,2) and (5,3), where you can still get underneath and push it back up.
   - *Machine check:* of the 52,252 positions reachable, 49,752 have this property and none of them can still be won (the property being: some crate is anywhere except row 1 between columns 1 and 5, the shaft, (5,2) or (5,3)).
3. **The start allows only one push worth making.** Claude is boxed in at the top right. The crate below him has a wall under it. The crate beside it cannot go west, because the first crate is in the way and only one thing moves at a time. That leaves the right-hand crate, which can be pushed up into row 0 — lost, by step 2 — or down, out of the row, onto the safe cell (5,2).
   - *Machine check:* from the start, walking without pushing reaches 10 positions, and the only pushes any of them offers are that crate down or that crate up.
4. **Claude cannot reach the left half until a crate has been pushed west through the gap, all the way to (1,1).** The gap (2,1)–(3,1) is the only link between the halves, and the other crate from row 1 is the only thing left to push. Push it into the gap and you are standing behind it with a dead end below you; the only way past is to keep pushing until the crate pops out at (1,1) and you can step up to (2,0).
   - *Machine check:* no such position occurs anywhere among the 52,631 reachable positions.
5. **That first crate arrives too early, and has to go back east through the gap.** When it reaches (1,1) the old crate is still on the top dot. It has to go down two cells first, and the only square to push it from is (1,1) — where the new crate is sitting. The new crate cannot go down (blocked), left (lost in column 0) or up (lost in row 0). It can only go back east.
   - *Machine check:* with that removed, an exhaustive search of 11,560 positions finds no solution.
6. **So crates cross the gap westward three times, not two.** Two crates start east of the gap and both must end west of it; one of them makes the trip twice. Each crossing needs you east of the crate, which is why the round trip goes all the way out to x = 5.
   - *Machine check:* allowing only 2 leaves no solution (86,261 positions searched); allowing 3 is enough.
7. **48 key presses is the least possible.** Lower the old crate, bring the first crate back, then fetch the parked one: nothing in that order can be dropped.
   - *Machine check:* breadth-first search over 40,881 positions: no solution shorter than 48 inputs.

**Solution** (48 keys, shortest possible; 40,881 positions searched): `RD LLL ULLDR DD UURRR URRDLLLL ULDD URRRRRDDLU RULLLL ULD`

### 1.3 · Standing room

> Three boxes, three dots, one place to stand.

```
 ------- 
|## @ ##|
|#  $  #|
|  #.#  |
| $   $ |
|###.###|
|###.###|
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The two lower dots are a shaft, and every push into it is made by someone standing on the top dot.** (3,4) and (3,5) have walls on both sides and the floor below, so a crate gets in only at (3,4), pushed down from the centre. To push down from the centre you stand on (3,2).
   - *Machine check:* checked on every one of the 15,109 possible moves between the 6,411 reachable positions.
2. **So the top dot is filled last, from above.** While a crate stands on (3,2) nothing can be pushed into the shaft. Every winning move is a push down onto the top dot.
   - *Machine check:* checked on every one of the 15,109 possible moves between the 6,411 reachable positions.
3. **And the crate that fills it is the one that starts above it.** A side crate could get above the top dot only by being pushed up out of the centre, and nobody can stand under the centre: the shaft is entered only from it.
   - *Machine check:* no winning position of that kind is reachable (6,411 positions searched).
4. **That crate must step aside before anything goes down the shaft.** With a crate in the centre, the only way onto (3,2) is from (3,1), where it stands.
   - *Machine check:* forbidding the second before the first leaves no solution (156 positions searched).
5. **It can step aside only one cell, east or west.** Pushed up it is stuck against the top wall; pushed two cells it is in a corner; pushed down it is on its dot, in the way.
   - *Machine check:* of the 6,411 positions reachable, 2,878 have this property and none of them can still be won (the property being: the top crate is anywhere but (2,1), (3,1), (4,1) or the middle column).
6. **Parked on one side, it seals in that side's crate, so that crate goes to the centre first.** With the top crate on (2,1), the only ways round to the west of the left crate are through (2,1) and through the crate itself, so nothing can push it east again. The same holds on the right.
   - *Machine check:* of the 6,411 positions reachable, 638 have this property and none of them can still be won (the property being: the top crate is parked on one side and that side's crate has not yet reached the middle column).
7. **45 key presses is the least possible.** Two side crates through the centre and down, the top crate aside first and home last.
   - *Machine check:* breadth-first search over 6,242 positions.

**Solution** (45 keys, shortest possible; 6,242 positions searched): `LDLDLDR R LUURURRDL DD D UUURRDRDL L RUULLDD LLUUR URD`

## v2 — LEARN

*Remembers across restarts.*

### 2.0 · Off and on again

> Known issue: one object ignores the restart key.

```
 ------ 
|  #   |
|@$& .o|
|  #   |
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **The first key you would try does nothing.** The crate is against the disk and only one thing can be pushed at a time. Pressing right moves nothing at all.
   - *Machine check:* on the engine, RIGHT from the starting position changes nothing.
2. **To reach the disk the crate has to be wrecked.** The disk sits in a doorway one cell wide, and the crate is in front of it. The only pushes on offer are the crate up or the crate down — into a corner of the left room, where no push can ever reach it again.
   - *Machine check:* from the start the only pushes on offer are the crate up and the crate down; and of the 359 positions reachable without restarting, 354 have this property and none of them can still be won without a restart (the property being: the crate is in a corner of the left room).
3. **Without the restart key the stage cannot be solved.** The disk needs the crate gone, and the crate needs to not be gone.
   - *Machine check:* with that removed, an exhaustive search of 359 positions finds no solution.
4. **The restart puts the crate back and leaves the disk where you left it.** That is the "known issue". Deliver the disk first, restart, and the crate is back at the door with a clear run to its dot. One restart is enough.
   - *Machine check:* allowing only 0 leaves no solution (359 positions searched); allowing 1 is enough.
5. **Ten key presses is the least possible.** Three to wreck the crate, three for the disk, the restart, three for the crate.
   - *Machine check:* breadth-first search over 160 positions.

**Solution** (10 keys, shortest possible; 160 positions searched): `URD RRR ⟲ RRR`

### 2.1 · One-way ticket

> The way back is not on the map.

```
 ------- 
|   ####|
|@$ .###|
|###o & |
|####   |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **Fill the crate's dot first and, short of a restart, the disk is out of reach.** The crate's dot (3,1) is the only cell joining the top of the map to the bottom, and a crate on it can never be pushed off again.
   - *Machine check:* of the 92 positions reachable without restarting, 12 have this property and none of them can still be won without a restart (the property being: the crate is on its dot and the disk is not on its ring).
2. **Pushing the disk onto its ring shuts you in the bottom room.** The ring is the only way back up, and the disk can only be pushed onto it from the east. With the disk home, no move gets you back to the crate.
   - *Machine check:* of the 92 positions reachable without restarting, 12 have this property and none of them can still be won without a restart (the property being: the disk is on its ring and the crate is not on its dot).
3. **So the restart is the way back.** It brings you and the crate home and leaves the disk where you put it. Without it the stage cannot be solved; one is enough.
   - *Machine check:* with that removed, an exhaustive search of 92 positions finds no solution; allowing only 0 leaves no solution (92 positions searched); allowing 1 is enough.
4. **16 key presses is the least possible.** Ten keys round to the disk and two pushes, the restart, two pushes.
   - *Machine check:* breadth-first search over 103 positions.

**Solution** (16 keys, shortest possible; 103 positions searched): `URRDR DRDRR U LL ⟲ RR`

### 2.2 · Leave it as you found it

> The crate is already home. It will not stay there.

```
 -------- 
|@     ##|
|   &  ##|
| &### ##|
|     * o|
|#####o##|
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **Both rings are behind the crate.** The crate's dot (5,3) is a junction. One ring is two cells east of it at the end of a stub, the other is one cell below it. A disk can only get to either ring by being pushed through the junction, so the crate has to leave a dot it is already on.
   - *Machine check:* with that removed, an exhaustive search of 3,250 positions finds no solution.
2. **Once the crate is pushed off the junction, no push brings it back.** From the junction it can only go into one of the two stubs, and to push it back out you would have to stand deeper in the stub than it is. Only a restart returns it — so the very last key of any solution is the restart key.
   - *Machine check:* no winning position can be reached by any key other than restart (20,068 positions searched).
3. **A run can deliver only one disk.** Whichever stub the crate is pushed into, it blocks that ring and opens the other. So each run between restarts fills at most one ring: two runs, two restarts.
   - *Machine check:* allowing only 1 leaves no solution (38,055 positions searched); allowing 2 is enough.
4. **The run that fills the east ring parks the crate in the south stub, and the other way round.** The crate is always in one stub; the disk can only use the other one.
   - *Machine check:* checked on every one of the 67,716 possible moves between the 19,839 reachable positions.
5. **The east ring has to be filled first.** In the second run the crate must again leave the junction. If the south ring already holds a disk, the south stub is full, so the crate would have to go east — into the stub the second disk needs. Fill the east ring first and the second run works: the crate goes one cell east and stops against the disk, leaving the south stub open.
   - *Machine check:* of the 19,839 positions reachable, 1,274 have this property and none of them can still be won (the property being: the south ring is filled and the east ring is not).
6. **49 key presses, ending on a restart, is the least possible.** Two deliveries and two restarts.
   - *Machine check:* breadth-first search over 19,713 positions.

**Solution** (49 keys, shortest possible; 19,713 positions searched): `DRRR URRDDD UUULLDLLD LDRRRRRR ⟲ DDDRRRRR UUULLDR URDDD ⟲`

### 2.3 · Cold storage

> Every trip east is one way.

```
 -------- 
|##  ####|
|##  #   |
|@   # & |
| ##   & |
| ##o####|
| $ o.###|
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **A disk pushed west into the junction (3,3) shuts you in the east.** The junction is the only door between east and west, so a disk leaves the east only by being pushed west into it. That leaves you on the east side, and the disk cannot go any further west. Only a restart gets you out.
   - *Machine check:* of the 2,181 positions reachable without restarting, 445 have this property and none of them can still be won without a restart (the property being: a disk is in the junction and you are east of it).
2. **Both disks have to come through that door, so the stage needs at least two restarts.** Each disk costs a life; the second restart is followed by a third life that finishes the job.
   - *Machine check:* allowing only 1 leaves no solution (9,111 positions searched); allowing 2 is enough.
3. **The bottom ring is on the crate's road home: fill it while the crate is away and the stage is lost for good.** The crate comes back to (1,5) on every restart and can only travel east along the bottom row, through (3,5). A disk is KEEP: once it sits on (3,5), nothing ever moves it out of the crate's way.
   - *Machine check:* of the 10,757 positions reachable, 869 have this property and none of them can still be won (the property being: a disk on the bottom ring, the crate not on its dot; restarts allowed).
4. **So the first disk out of the junction goes up, into the attic, and waits.** It has to clear the junction for the second disk, in the same life. Down, it would block the bottom ring (or sit on the top ring and block the way to the bottom one). Every solution parks a disk at (3,1).
   - *Machine check:* with that removed, an exhaustive search of 6,925 positions finds no solution.
5. **64 key presses, with two restarts, is the least possible.** One life brings the first disk in; the second takes it to the attic and brings the second disk in; the third takes the crate home again, then the second disk to the bottom ring and the first to the top.
   - *Machine check:* breadth-first search over 10,698 positions.

**Solution** (64 keys, shortest possible; 10,698 positions searched): `RRRDRRUURRDD LLL ⟲ DDDRRR UUU DRRUURDRDLLL ⟲ DDDRRR LLLUUURRRDD UULUURDDD`

## v3 — AGENTS

*Runs in parallel.*

### 3.0 · Second instance

> Same weights, same keys. The other room is a mirror image.

```
 ------- 
|.  =  .|
| $ = $ |
|  @=@  |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Both Claudes obey every key.** There is one keyboard. A key that is a push for one Claude is a step, or a bump into a wall, for the other.
   - *Machine check:* checked on every one of the 5,362 possible moves between the 1,757 reachable positions.
2. **Each crate needs one push up and one push outward.** Each dot is in an outer top corner, one cell up and one cell out from its crate. The two rooms are mirror images, so "outward" is left in one room and right in the other: the same key can never do both.
   - *Machine check:* the shortest solution contains exactly four pushes: up and left in one room, up and right in the other.
3. **The Claudes must get out of step, and only a wall can do that.** If both always moved together they would keep their mirror-image positions shifted by the same amount, and one of them would always be on the wrong side of his crate. A Claude who walks into a wall does not move while the other does.
   - *Machine check:* with that removed, an exhaustive search of 3 positions finds no solution.
4. **Eight key presses is the least possible.** A finished crate sits in a corner, where nothing the other Claude needs can move it.
   - *Machine check:* breadth-first search over 521 positions.

**Solution** (8 keys, shortest possible; 521 positions searched): `L U R DR U UL`

### 3.1 · Kaleidoscope

> Four instances. One keyboard.

```
 ------- 
|   =   |
| $#=#$ |
|@ .=. @|
|=======|
|@ .=. @|
| $#=#$ |
|   =   |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Every crate needs two pushes, and their order is fixed.** Each dot is diagonal to its crate, toward the centre of the board. The inner block next to each crate stops the sideways push from going first, so each crate goes toward the middle row first (down in the top rooms, up in the bottom rooms) and sideways second.
   - *Machine check:* for each crate, forbidding that first push leaves no solution (246,784 positions searched in four runs).
2. **The four rooms ask for four different things.** Top rooms need a push down, bottom rooms a push up; left rooms need a push right, right rooms a push left. No key helps two rooms that are mirror images along that key's axis — it helps one and threatens the other. So the Claudes have to be put out of step with one another, room by room.
   - *Machine check:* with that removed, an exhaustive search of 1 positions finds no solution.
3. **Walls are the only tool: a Claude at a wall ignores the key.** Every Claude starts on the outer edge of his room. Moving outward does nothing to him; moving inward moves him. Bumping is how one Claude is held still while another is walked round his crate — and it has to be done to them one at a time: every solution has a key that moves exactly one of the four, and a key that moves exactly three.
   - *Machine check:* forbidding keys that move exactly one Claude leaves no solution (63,874 positions searched); the same for exactly three (7,361).
4. **No solution has fewer than eight pushes or 25 key presses.** Two pushes per crate, and each push has to be set up without undoing the others.
   - *Machine check:* breadth-first search over 87,593 positions.

**Solution** (25 keys, shortest possible; 87,593 positions searched): `LLURRU RD ULUL DD R U RDD L U UR UL`

### 3.2 · Merge conflict

> Two copies of one room, and a one-line diff.

```
 ----- 
|     |
| & $ |
|.#o@#|
|=====|
|     |
|  &$ |
|.#o@#|
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **Identical rooms stay identical.** One keyboard drives both Claudes. If the two rooms match cell for cell, every key does the same thing in both, and afterwards they still match.
   - *Machine check:* checked on every one of the 2,531,793 possible moves between the 601,940 reachable positions (the property being: everything in the lower room is exactly four rows below its twin in the upper room).
2. **You need to restart, but only once.** Restart sends the crates and Claudes back to where they started. The disks stay where they are.
   - *Machine check:* with that removed, an exhaustive search of 88,682 positions finds no solution; allowing only 0 leaves no solution (88,682 positions searched); allowing 1 is enough.
3. **A crate pushed into the top row of its room is lost until you restart.** Its dot is in a bottom corner, and the only way onto it is a push down from the cell above. Nothing can push a crate down out of the top row.
   - *Machine check:* of the 88,682 positions reachable without restarting, 58,844 have this property and none of them can still be won without a restart (the property being: some crate is in the top row of its room).
4. **Your last restart has to leave the two rooms identical.** Before it, push the lower disk one cell west, into line with the upper one. The restart sends everything else home and keeps the disks: the rooms then match, and whatever solves one room solves both.
   - *Machine check:* no such position occurs anywhere among the 691,297 reachable positions.
5. **23 key presses is the least possible.** Two keys to line up the disks, one restart, and twenty to solve one room, which solves both.
   - *Machine check:* breadth-first search over 78,099 positions.

**Solution** (23 keys, shortest possible; 78,099 positions searched): `UL ⟲ LUULLDR URD URRDLLL ULD`

### 3.3 · Assigned seating

> Getting one of them to stay seated is the hard part.

```
 ------- 
|# ##@# |
|@.     |
|#### # |
|     # |
| $     |
| ### # |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The top seat lets go only on DOWN, and the bottom seat can only be entered by DOWN.** Each seat is walled in on three sides. A Claude in the top seat ignores every other key; a Claude gets into the bottom seat only by stepping down into it. So the key that seats one Claude below normally unseats the one above.
   - *Machine check:* checked on every one of the 52,518 possible moves between the 16,100 reachable positions.
2. **The winning key is DOWN, and the crate is already on its dot when it is pressed.** The dot is right under the top seat, with a wall under the dot. A crate there is a lid: the seated Claude pushes against it, it cannot move, and he stays put while the other steps down into the bottom seat.
   - *Machine check:* checked on every one of the 52,518 possible moves between the 16,100 reachable positions.
3. **The crate goes onto its dot while a Claude is already in the top seat.** The dot is the only way into the top seat, so once the lid is on nobody gets in. One Claude sits first; the other pushes the crate west along the corridor and under him.
   - *Machine check:* with that removed, an exhaustive search of 16,050 positions finds no solution.
4. **The crate gets up to the corridor by the shaft above the bottom seat.** Only a push west along the corridor can put it on its dot. The east column also reaches the corridor, but a crate in the east column can never be pushed west: there is no room east of it to push from.
   - *Machine check:* with that removed, an exhaustive search of 11,408 positions finds no solution.
5. **The bottom seat is used at least twice: the crate is lifted off the floor from it.** The crate starts on the hall floor. Every solution lifts it off the floor at (4,4), by pushing UP from the bottom seat; lifted at either side wall instead, it can never leave that wall. The seat is entered only from (4,4), so nobody can get in under the crate: one Claude sits first and the other pushes the crate over him. The winning DOWN is a second visit.
   - *Machine check:* with that removed, an exhaustive search of 10,098 positions finds no solution; allowing only 1 leaves no solution (25,156 positions searched); allowing 2 is enough.
6. **52 key presses is the least possible.** Eleven of them push the crate. The rest go on steering two Claudes with one keyboard.
   - *Machine check:* breadth-first search over 16,035 positions.

**Solution** (52 keys, shortest possible; 16,035 positions searched): `DRRURRDD LLLLD RRRR DLU RUUU LDLL UUUDDD LLU RRUUU LLLL RRDDDD`

## v4 — UPDATE

*Edits its own rules.*

### 4.0 · Load-bearing sentence

> The rules were always in the room. Now you can see them.

```
 ----------- 
|           |
| ######### |
| #@     $# |
| #       # |
| #       # |
| ###WIS### |
|           |
 ----------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH.

1. **The dot is inside the wall.** The crate is in a corner where no push can move it, and its dot is drawn on a wall block. While walls stop things, neither fact can change.
   - *Machine check:* with that removed, an exhaustive search of 20 positions finds no solution.
2. **Three blocks of the bottom wall are words: WALL IS STOP.** Words can be pushed like crates. The sentence only counts while the three words are in a line. Push any one of them out of the row and walls stop being STOP: with no YOU, PUSH or STOP they are ghosts.
   - *Machine check:* the stage is solvable moving only WALL, only IS, or only STOP (three searches).
3. **With the walls ghosted, the crate goes through them.** Push the crate east into the wall column, walk through the wall to get above it, and push it down twice. Sixteen key presses is the least possible.
   - *Machine check:* breadth-first search over 4,913 positions.

**Solution** (16 keys, shortest possible; 4,913 positions searched): `DDRR D UUURRRR UR DD`

### 4.1 · Out of body

> YOU is a word like any other.

```
 --------- 
|==@= .   |
|CIY=     |
|BI =$$ # |
|== =   .#|
 --------- 
```

Rules in force: CRATE IS PUSH · WALL IS STOP.

1. **Claude can never touch a crate.** He is sealed in the left-hand strip by a column of bedrock. Both crates and both dots are on the other side.
   - *Machine check:* checked on every one of the 474 possible moves between the 136 reachable positions.
2. **So the crates have to move themselves: CRATE IS YOU.** On Claude's side there are only words. CRATE IS ends in a gap, and YOU is directly above the gap with Claude directly above that. One push down completes the lower sentence and breaks the upper one.
   - *Machine check:* with that removed, an exhaustive search of 1 positions finds no solution.
3. **It is a one-way switch.** After the push nothing on the left side is YOU, so no word ever moves again. The rest of the stage is the two crates walking in step, like the two Claudes of version 3.
   - *Machine check:* checked on every one of the 474 possible moves between the 136 reachable positions.
4. **The crates start side by side and must end two columns and three rows apart.** So one of them has to be held still, repeatedly. The single wall block does it: a crate beside it cannot move into it, and a crate under it cannot go up. The lower dot is directly under the block, which is why the last three moves are safe.
   - *Machine check:* with that removed, an exhaustive search of 14 positions finds no solution.
5. **Fourteen key presses is the least possible.** One push by Claude, thirteen steps by the crates.
   - *Machine check:* breadth-first search over 134 positions.

**Solution** (14 keys, shortest possible; 134 positions searched): `D URR D R LLD D R UUU`

### 4.2 · Round trip

> A pushed crate cannot turn that corner.

```
 ---------- 
|==@       |
|CIY     # |
|BI   #  # |
|     .### |
|$$  ###.  |
 ---------- 
```

Rules in force: CRATE IS PUSH · WALL IS STOP.

1. **The hook on the right cannot be reached by a pushed crate.** The dot at (7,4) is at the end of a passage that runs down the far column and then turns west. To push a crate west along the bottom you would have to stand east of it, outside the room. A pushed crate cannot turn that corner; a crate that IS YOU just walks round it.
   - *Machine check:* with that removed, an exhaustive search of 33 positions finds no solution.
2. **Crates that are YOU cannot finish the stage.** The other dot (5,3) is a pocket open only on its west side: it is entered with RIGHT. The hook is entered with LEFT. Whichever crate arrives second, the key that brings it in walks the first one back out. So when the last crate goes home the crates must no longer be YOU.
   - *Machine check:* no winning position of that kind is reachable (17,367 positions searched).
3. **Only a crate can wake Claude, by pushing YOU back up.** While Claude sleeps the crates are the only things that move, and words can be pushed by anything that is YOU. The word sits at (2,2); a crate standing under it at (2,3) and moving up puts it back at (2,1).
   - *Machine check:* with that removed, an exhaustive search of 590 positions finds no solution.
4. **The hook crate has to be round the corner before Claude is woken.** Once Claude is awake only he moves things, and he cannot push a crate round the hook: nothing he pushes can ever arrive on (8,4), the one cell the hook is entered from. (He could put himself back to sleep, but that only brings back the same problem.) So the crate walks itself in first — all the way onto the dot is simplest. The wake-up key is UP, and the hook has wall directly above it, so a crate sitting there stays put through it.
   - *Machine check:* forbidding a wake-up with a crate on the hook dot (7,4) or the cell beside it (8,4) leaves no solution (15,615 positions searched); and on every possible move, nothing Claude pushes arrives on (8,4).
5. **Claude finishes the pocket by hand.** Awake again, he is standing above the crate that woke him. Push it down, walk round to its west side, and push it east three times. 32 key presses in all is the least possible.
   - *Machine check:* breadth-first search over 10,094 positions.

**Solution** (32 keys, shortest possible; 10,094 positions searched): `D URRR UUR DDU RRRR DDDD LL U D RDDLLU RRR`

### 4.3 · You are the save file

> Where do you want to be standing when everything else resets?

```
 ---------- 
|=====CI   |
|====   K  |
| . $      |
|@  =====$=|
| . $      |
|======== =|
 ---------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · restart key enabled.

1. **Every crate needs to be pushed from the side you cannot reach.** Claude starts in the west pocket. Two crates plug the two corridors and want to come west, toward him; the third stands in the doorway between the corridors and wants to go up. Each has to be pushed from its far side. Going along the top means shoving the upper crate ahead of you to the east end, where it can never come back; going along the bottom does the same to the lower crate; and the doorway crate can only be cleared by pushing it down a dead-end stub. Whatever you do to get behind one crate ruins another.
   - *Machine check:* with that removed, an exhaustive search of 298,770 positions finds no solution.
2. **A restart would fix the crates — and put Claude back in the pocket.** Unless he is KEEP. The words CLAUDE IS sit in the top row with a gap after them, and KEEP lies loose one row down. Pushed up from below, it completes CLAUDE IS KEEP.
   - *Machine check:* with that removed, an exhaustive search of 298,770 positions finds no solution.
3. **The useful place to be standing is the lower corridor.** After the restart the lower-corridor crate is back at (3,4) and wants pushing west, and the doorway crate is back at (8,3) and wants pushing up from below. Both are served from the lower corridor, and the only way into it without losing the lower crate is to sacrifice the doorway crate down the stub — which the restart then undoes.
   - *Machine check:* with that removed, an exhaustive search of 298,770 positions finds no solution.
4. **A restart is refused if you are standing where something has to come back.** Two solid things cannot share a cell, so do not stop on a crate's starting cell.
   - *Machine check:* walk one step further west in the solution, onto the lower crate's starting cell (3,4), and the engine refuses the restart; and across all 1,560,960 reachable positions no restart ever leaves Claude sharing a cell with a crate.
5. **One restart is enough, and 34 key presses is the least possible.** The word KEEP goes home with everything else, so the rule lasts for exactly one restart. That is all it needs to.
   - *Machine check:* breadth-first search over 82,924 positions.

**Solution** (34 keys, shortest possible; 82,924 positions searched): `URRRRRRR U DR DD LLLL ⟲ LL RRRRRRUU LLLLLL`

### 4.4 · Push order

> Last in, first out.

```
 -------- 
|  ======|
|.B $    |
| I =====|
|@P =====|
|=  =====|
 -------- 
```

Rules in force: CLAUDE IS YOU.

1. **The crate can only go home pushed west, from inside the shaft behind it.** Its dot is three cells west in its own row, and the only cells east of it are the shaft. Pushing it the other way, deeper into the shaft, loses the stage: the shaft would be too short for what has to go into it (step 3).
   - *Machine check:* keeping Claude out of the shaft leaves no solution (5,118 positions searched); and of the 16,531 positions reachable, 14 have this property and none of them can still be won (the property being: the crate has been pushed into the shaft).
2. **To get behind it you have to walk through it: break CRATE IS PUSH.** The crate fills the mouth of the shaft. While CRATE IS PUSH reads, it is solid and walking into it only shoves it deeper. Take one word out of the sentence and the crate has no property left: it is a ghost, and you, and any word you push, pass straight through it.
   - *Machine check:* with that removed, an exhaustive search of 2,810 positions finds no solution.
3. **The rule has to be rebuilt in the shaft, behind you.** In the shaft you can reach nothing outside its row, and anywhere in that row west of the crate the sentence would stand in the crate's way home. So all three words must already be in there, and CRATE IS PUSH must read from your side of them: the shaft is exactly four cells long, three words at the back and you in front of them.
   - *Machine check:* no winning position of that kind is reachable (16,531 positions searched).
4. **Last in, first out: PUSH goes in first, then IS, then CRATE.** The shaft is one cell wide and a shoved word never shoves another, so every word in the shaft blocks the ones that come after it. The sentence reads CRATE IS PUSH from the mouth: PUSH has to be deepest.
   - *Machine check:* forbidding PUSH to enter the shaft before IS, or IS before CRATE, leaves no solution (10,207 and 14,407 positions searched).
5. **But CRATE starts in the shaft's row and PUSH at the bottom: CRATE has to step down out of the way, and come back last.** To push PUSH east along the row you have to stand west of it, and CRATE is in the way. CRATE cannot go west or up: a word in the left column, the top row or the bottom row can never be brought back to the shaft. So it goes down, and later up again.
   - *Machine check:* forbidding CRATE to be pushed down out of the shaft's row leaves no solution (9,767 positions searched); and of the 16,531 positions reachable, 11,385 have this property and none of them can still be won (the property being: a word in the left column, top row or bottom row).
6. **57 key presses is the least possible.** Two rule changes: one break, one rebuild.
   - *Machine check:* breadth-first search over 16,351 positions; and allowing only 1 leaves no solution (16,287 positions searched); allowing 2 is enough.

**Solution** (57 keys, shortest possible; 16,351 positions searched): `R DRUU DLLUR LUURD RRRRR LLLLLL DDRRU DLLUURRRRR LLLDDLU LURRRR LLL`

## v5 — DESCEND

*Contains itself.*

### 5.0 · Level one, again

> Every crate is a warehouse. Some of them you have seen before.

```
room 0 (outside)
 -------- 
|        |
|@ 1  $  |
|        |
|   .  . |
 -------- 

room 1 “v1.0” (inside the crate marked 1)
 ----- 
>  $ .|
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **There are three dots, and one of them is inside a crate.** The crate with a window is a room: the same room as stage 1.0, with its own crate and its own dot. That inner crate needs two pushes east, and only someone standing inside can give them.
   - *Machine check:* with that removed, an exhaustive search of 30,744 positions finds no solution.
2. **To go in, the push has to fail.** Walking into a room-crate pushes it, like any crate. Claude only goes through the door when the crate cannot move. The door is on its west side, so something has to be standing against its east side.
   - *Machine check:* checked on every one of the 300,176 possible moves between the 94,262 reachable positions.
3. **Use the plain crate as the doorstop, not the east wall.** Pinned against the east wall the room-crate could only slide along that wall afterwards, and neither outer dot is on it.
   - *Machine check:* of the 94,262 positions reachable, 13,390 have this property and none of them can still be won.
4. **Leaving through a door puts you beside the crate.** Inside, push twice and walk back west through the door: Claude steps out onto the cell west of the room-crate. Then park the two crates on the two outer dots. 24 key presses is the least possible.
   - *Machine check:* breadth-first search over 44,675 positions.

**Solution** (24 keys, shortest possible; 44,675 positions searched): `RRR R RRR LLLL URDD UR URDD LDL`

### 5.1 · Trading places

> The crate has a tenant. The corridor is one Claude wide.

```
room 0 (outside)
 ------ 
|.  @1 |
 ------ 

room 1 “annex” (inside the crate marked 1)
 --- 
|@ .|
>$  <
| = |
 --- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The Claude outside can only do harm.** The room-crate has to travel four cells west. The outside Claude is west of it in a corridor one cell wide: all he can do is push it east, into the dead-end pocket, where nothing can ever get behind it.
   - *Machine check:* of the 4,641 positions reachable, 1,342 have this property and none of them can still be won.
2. **So a Claude must leave by the east door and push the room from the pocket.** Leaving through the east door puts you on the cell east of the crate — the pocket — which is the only place it can be pushed west from. The Claude who starts inside is the one who can get there.
   - *Machine check:* with that removed, an exhaustive search of 1,465 positions finds no solution.
3. **The Claude outside has to back off first.** The inside Claude needs three RIGHTs to get out: two steps and the exit. The outside Claude hears every one of them, and if he is touching the crate while the pocket is still empty he pushes it in (step 1). He starts right beside it, so he must retreat before those RIGHTs are spent. The far end of the corridor makes the count exact: three LEFTs, which cost the inside Claude nothing because he is against his own west wall.
   - *Machine check:* with the outside Claude kept off the two westmost cells of the corridor, an exhaustive search of 1,313 positions finds no solution.
4. **Now the outside Claude is in the way, and must go inside.** The corridor is one Claude wide and the room has to pass along all of it. The only place for him to go is into the room, and the only moment its west door will take him is when the room cannot move: with the other Claude standing in the pocket behind it. Going in shoves the little crate off the doorstep to the middle of the room.
   - *Machine check:* forbidding a Claude from entering the west door while the other stands in the pocket leaves no solution (1,642 positions searched); the same if the entry may not shove the crate off the doorstep (1,029).
5. **He rides inside while the room is pushed — and must not be on the doorstep.** Every LEFT that pushes the room is also a LEFT for the Claude inside it. If he is standing on the west doorstep he walks straight back out into the corridor, in front of the room. One step up first, and every LEFT after that is a bump against his own wall.
   - *Machine check:* forbidding the first westward push of the room while the other Claude is inside it leaves no solution (1,668 positions searched); and on every possible move, a Claude on the west doorstep when the room is pushed west ends up outside it (unless the cell he would step onto is taken, or is the end of the corridor).
6. **The little crate: one push east, one push up.** It is in the middle of the room now, and its dot is the top-east corner: push it east from the doorstep, then up from the cell below it, (2,2). The bedrock block at (1,2) keeps a Claude who has just pushed it east from walking round to (2,2). The other Claude solves that. With the room parked at the end of the corridor it can no longer move, so the pusher walks in through the east door, arrives on (2,1), and one step down is standing exactly where the second push is made from. They push one each: 17 key presses, the least possible. (One Claude can do both pushes alone by sending the crate out of the east door and back in again. That takes 18.)
   - *Machine check:* breadth-first search over 1,839 positions: 17 is the shortest; every solution pushes the crate up from (2,1) onto its dot; and the shortest solution that ends with a Claude outside the room takes 18.

**Solution** (17 keys, shortest possible; 1,839 positions searched): `LLL R D RR R U LLLL L D R U`

### 5.2 · Self-hosting

> The crate cannot sit where its own rule needs to be.

```
room 0 (outside)
 ------ 
|      |
|  P   |
|BI.1 @|
|==S   |
|==    |
 ------ 

room 1 “config” (inside the crate marked 1)
 ---- 
|BI  <
 ---- 
```

Rules in force: CLAUDE IS YOU.

1. **The dot is the empty slot at the end of CRATE IS, and those two words never move.** CRATE and IS sit on bedrock with the edge of the room behind them: there is nowhere to stand to push either one. So any word that finishes CRATE IS on the floor is standing on the dot.
   - *Machine check:* checked on every one of the 880,696 possible moves between the 294,895 reachable positions.
2. **So the rule that moves the crate cannot be written on the floor. It has to be written inside the crate.** CRATE IS PUSH on the floor puts PUSH on the dot, where the crate has to go, and a pushed crate cannot shove a word out of the way. Through the window there is a second CRATE IS with two empty cells after it — and a sentence inside a room holds everywhere, for the room's own crate as much as any other.
   - *Machine check:* on every one of the 880,696 possible moves, the crate is pushed onto its dot only while CRATE IS PUSH reads inside it; and forbidding that sentence inside leaves no solution (282,588 positions searched).
3. **To post a word into the crate it must be solid and immovable: write CRATE IS STOP.** With no CRATE rule the crate is a ghost: you and the words walk across it, never in through its door. CRATE IS PUSH would make it solid, but PUSH is the word that has to go inside. STOP, pushed up into the slot, turns the crate into a building: a word shoved at its door goes in.
   - *Machine check:* with that removed, an exhaustive search of 276,319 positions finds no solution.
4. **PUSH lands on the doorstep: walk in after it.** A shoved word stops on the first cell inside, one short of the sentence, and a shoved word never shoves another. You can go in yourself, because the crate is STOP: walking into its door takes you inside and shoves PUSH the last cell.
   - *Machine check:* with that removed, an exhaustive search of 271,964 positions finds no solution.
5. **Then take STOP out of the slot and push the crate home. 34 key presses is the least possible.** Leave by the door you came in, push STOP back down, and push the crate west from its east side.
   - *Machine check:* breadth-first search over 14,391 positions.

**Solution** (34 keys, shortest possible; 14,391 positions searched): `UULLLLDR URD LDR DDLU RRRU L L R ULLD URRDL`

### 5.3 · Return to sender

> KEEP means it stays where it is. Where is that, exactly?

```
room 0 (outside)
 ----- 
| @ ==|
|  1o=|
|*====|
|  &  |
|     |
 ----- 

room 1 “hold” (inside the crate marked 1)
 -v- 
|   <
|   |
 --- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **The disk's dot is sealed in a pocket, and the only way in is out of the hold's east door.** Bedrock on three sides of the pocket, the room-crate on the fourth. Nothing pushed across the floor can get in. Something that leaves the hold by its east door, while the room-crate is at home, steps out onto the dot.
   - *Machine check:* checked on every one of the 6,901 possible moves between the 2,018 reachable positions.
2. **Pushing can get the disk into the hold, but never the hold home with the disk in it.** The disk can only move along its own row: with bedrock right above it, it can be pushed neither up nor down. The room-crate can only reach that row down the left-hand column, and once it is down there nothing can push it back up.
   - *Machine check:* with the restart key unused, none of the 562 reachable positions has the disk in the hold with the hold at home.
3. **A restart takes the hold home — with the disk inside it, because the disk is KEEP.** Restart puts back everything that is not KEEP, so the room-crate goes back to its alcove. The disk stays exactly where it is: on its cell inside the hold. And the hold is wherever its crate is.
   - *Machine check:* forbidding a restart with the disk in the hold leaves no solution (1,119 positions searched); and one restart is enough.
4. **The room-crate leaves its alcove only pushed west from the pocket, and you get into the pocket by walking through it.** Bedrock under it, the pocket beside it: walking down into it does not move it, it takes you in through the top door, and the east door lets you out into the pocket. Pushing it east from the alcove would bury it in the pocket, and only a restart could dig it out.
   - *Machine check:* forbidding Claude to leave the hold into the pocket leaves no solution (317 positions searched); and of the 562 positions reachable without restarting, 73 have this property and none of them can still be won without a restart (the property being: the room-crate is in the pocket).
5. **The crate in the left column has to be sacrificed to the corner, and then the hold stops on top of it: go through the hold to reach the disk.** The left column is the only way down and the crate can only go down it. With the crate in the corner the room-crate stops a row short, blocking the corridor's only entrance — but it cannot move, so walking into it takes you in, and its east door lets you out into the corridor. The restart puts the crate back on its dot.
   - *Machine check:* forbidding any push of the crate leaves no solution (42 positions searched); the same for leaving the hold into the corridor (826).
6. **31 key presses is the least possible.** Crate into the corner, through the hold into the pocket, hold down the column, through it again, disk in, restart, disk out.
   - *Machine check:* breadth-first search over 891 positions.

**Solution** (31 keys, shortest possible; 891 positions searched): `DLDD UUURRD RR LL ULDD DRR DRRU LL ⟲ RDR`

### 5.4 · Strange loop

> The small copy is this room. The doors lead out to wherever it is.

```
 ---------- 
|=.=    =  |
|  = $0 =. <
>  = $@ =  |
|  =   .= =|
 ---------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The small room is this room.** Its window shows the board you are looking at, itself included. Its west door is the gap in the big room's west wall at row 2, and its east door is the gap in the east wall at row 1. Whatever goes into the small room's west face comes out in the big room at (0,2); whatever goes into its east face comes out at (9,1). Whatever leaves the big room through a gap appears beside the small room.
   - *Machine check:* checked on every one of the 213,520 possible moves between the 76,933 reachable positions.
2. **Two of the three dots are in pockets that bedrock seals off.** The west pocket (dot at (1,0)) and the east pocket (dot at (8,1)) cannot be reached across the floor. Each needs a crate sent through a door, and then Claude sent after it to finish the job — so Claude must visit both pockets.
   - *Machine check:* keeping Claude out of either pocket leaves no solution (49,504 and 49,504 positions searched).
3. **The small room itself goes on the middle dot.** Both plain crates are needed in the pockets, and the small room counts as a crate. The middle dot (6,3) is against bedrock on its east side.
   - *Machine check:* no winning position of that kind is reachable (76,933 positions searched).
4. **Claude enters a face only when the room is pinned from behind.** To follow a crate into the east pocket Claude walks west into the small room, so something must be against its west side. The bedrock on the west of the middle room would do it — but a room pushed against that bedrock can never be pushed east again, and its dot is on the east side. The other crate is the pin that works. To enter the west face he walks east, and the middle dot (6,3) has bedrock on its east side: parked there, the room is pinned for free.
   - *Machine check:* on every one of the 213,520 possible moves, Claude goes in only when the room has bedrock or a crate behind it; none of the 22,512 reachable positions with the room against the west bedrock can still be won; and forbidding the east entry with a crate as the pin leaves no solution (61,046 positions searched).
5. **East pocket first, west pocket last.** Parking the room on its dot is what makes the west entry easy — and once it is there, against bedrock, it never moves again. Everything that needs the room mobile — feeding the east door, and pinning it with a crate so Claude can follow — has to be finished before that.
   - *Machine check:* on every possible move a room that is on its dot stays there; and of the 76,933 positions reachable, 5,211 have this property and none of them can still be won (the property being: the room is on its dot and the east dot is still empty).
6. **48 key presses is the least possible.** A crate through the east door, Claude after it, out again, a crate through the west door, the room onto its dot, Claude after the crate.
   - *Machine check:* breadth-first search over 67,339 positions.

**Solution** (48 keys, shortest possible; 67,339 positions searched): `DLLUR LUURDD UURRDL ULD RRDL ULLDR URD RDL R ULLLD R R R DRUU`

## v6 — EVALS

*Passes its own tests.*

### 6.0 · Dead weight

> Someone has to stay behind, and you have somewhere to be.

```
 ------- 
| $  a  |
|@   $ #|
|     x.|
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **A crate has to go through the gate.** The dot is boxed in by the wall above it and the edge of the room; the gate is the only way in.
   - *Machine check:* with that removed, an exhaustive search of 1,582 positions finds no solution.
2. **You cannot be the weight.** A crate needs the gate open on two moves running: the push that puts it in the gate, and the push that takes it out, when you step into the gate behind it. Both times you are behind the crate, nowhere near the plate. So the other crate has to stand on it.
   - *Machine check:* on every one of the 4,758 possible moves, whenever a crate or Claude steps into the gate, a crate is standing on the plate.
3. **The top crate is the one you can spare.** It is on the top row and nothing can ever push it off that row, so it can never reach the gate. The lower crate sits right under the plate, which makes it look like the weight — push it up there and there is nothing left to send through.
   - *Machine check:* the top crate stays on the top row on every possible move; and of the 1,701 positions reachable, 90 have this property and none of them can still be won (the property being: the lower crate is on the plate).
4. **18 key presses is the least possible.** The quickest order: stand on the plate to push the lower crate down, then park the top crate there, then push the lower one through.
   - *Machine check:* breadth-first search over 1,230 positions.

**Solution** (18 keys, shortest possible; 1,230 positions searched): `UR DRRURD LLLURR DD RR`

### 6.1 · Tailgating

> The gate looks at its plate once a move, at the start.

```
 --------- 
|@   =====|
| $ $a x..|
|@   =====|
 --------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **One Claude could never do this.** Both crates have to go through the gate, so neither can be left on the plate as the weight. A crate needs the gate open at the start of two moves running, and the Claude pushing it can be on the plate for only the first of them.
   - *Machine check:* with the second Claude removed, an exhaustive search of 802 positions finds no solution.
2. **The last crate through needs the other Claude on the plate.** A crate needs the gate open as it goes in and again as it comes out. Going in, its driver can push it from the plate itself — the corridor is one cell wide, so that is the only place to push from. Coming out, the driver is one cell past the plate, behind the crate. Something else must be on the plate by then, and for the last crate the only thing left is the other Claude.
   - *Machine check:* forbidding a crate to leave the gate while a Claude stands on the plate leaves no solution (9,234 positions searched); and on every one of the 28,918 possible moves, a crate leaves the gate with the other crate already past it only while a Claude stands on the plate.
3. **The plate can change hands in mid-stride.** The gate only looks at the start of a move. In single file — crate, driver on the plate, partner right behind — the driver steps off as the partner steps on, and the gate never sees the plate empty. Without a hand-over the plate is empty as soon as the crate is in the gate, so it has to wait there, shut in, and the best you can then do is 25 moves.
   - *Machine check:* with every hand-over of the plate forbidden the stage is still solvable, but the shortest solution takes 25 inputs (8,091 positions searched).
4. **A Claude in the vault is shut in until the other one steps onto the plate.** The driver ends up in the vault behind the first crate, with the gate shut behind him. The second crate needs two Claudes on the near side, so he has to come back out — and the gate lets him back in only while his partner holds the plate.
   - *Machine check:* forbidding a Claude to walk back west into the gate from the vault leaves no solution (6,420 positions searched).
5. **23 key presses is the least possible.** Make the train, deliver the far crate, let the driver out, swap who leads, deliver the near crate.
   - *Machine check:* breadth-first search over 8,398 positions.

**Solution** (23 keys, shortest possible; 8,398 positions searched): `RRU RR D RRR LL ULLL D RRRR U RR`

### 6.2 · Doorstop

> The disk remembers where you left it. The crate does not.

```
 -------- 
|a   =   |
| $  x & |
|@   = . |
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **The first weight has to be the crate.** The disk is locked in the vault and you have to go through the gate yourself. So nothing goes through the gate before the crate has been on the plate.
   - *Machine check:* forbidding the crate to reach the plate until something has entered the gate leaves no solution (121 positions searched).
2. **The plate is a corner: whatever is pushed onto it stays there.** Nothing can get behind it to push it out again — until a restart.
   - *Machine check:* on every one of the 10,992 possible moves, a crate or disk on the plate stays there unless the move is a restart.
3. **So the crate cannot reach its dot in the life it held the gate open: you need a restart.** The crate in the corner is spent. A restart brings it back to where it began, with its pushes still ahead of it.
   - *Machine check:* of the 541 positions reachable without restarting, 420 have this property and none of them can still be won without a restart (the property being: the crate is on the plate); and forbidding the restart leaves no solution (541 positions searched).
4. **Fetch the disk in the first life; it is still there in the second.** The disk is KEEP, so a restart leaves it wherever you pushed it. Bring it out of the vault while the crate holds the gate, then let it take the crate's place on the plate.
   - *Machine check:* forbidding a restart that leaves a KEEP thing away from its start leaves no solution (541 positions searched); the same if the disk may not be pushed out through the gate (1,269).
5. **30 key presses is the least possible.** Leave the disk on the cell under the plate: it is not where anything starts (a restart would be refused if it were), and the first move of the next life pushes it into the corner.
   - *Machine check:* breadth-first search over 2,439 positions.

**Solution** (30 keys, shortest possible; 2,439 positions searched): `RURUL DRRRR URRD LLLLLL ⟲ U RRRRR URD`

### 6.3 · Paperweight

> A word weighs as much as a crate. Only a sentence can move one.

```
 -------- 
|==   a==|
|= BIP ==|
|@    $x.|
 -------- 
```

Rules in force: CLAUDE IS YOU · WALL IS STOP.

1. **The crate is wedged against the shut gate.** It is on the bottom row, so it can only go east or west. East is the shut gate, and to push it west you would have to stand in the gate. Either way the gate must be open.
   - *Machine check:* on every one of the 21,526 possible moves, the crate moves only while the gate is open.
2. **The sentence has to stand on the plate.** Only a word can hold the plate: you are pushing, and the crate is the payload. But the crate can only be pushed while CRATE IS PUSH reads, and that takes all three words. So the sentence itself must be the weight.
   - *Machine check:* on every one of the 21,526 possible moves, the crate moves only while CRATE IS PUSH reads and one of its words is on the plate.
3. **There is only one place for it: one row up and one column east, PUSH on the plate.** Above the plate is the edge and east of it is bedrock. Read downward from the plate, the sentence would end in the crate's own cell, and two solid things in one cell block every push. So it reads from the west and ends on the plate.
   - *Machine check:* on every one of the 21,526 possible moves, the crate moves only with CRATE, IS, PUSH on the three cells ending at the plate.
4. **PUSH goes onto the plate from below, pushed from inside the crate.** To push PUSH up onto the plate you stand in the crate's own cell, and you can stand there only while the crate is a ghost — while the sentence is broken. CRATE and IS can go up before or after it; after is quicker.
   - *Machine check:* forbidding PUSH to be pushed up onto the plate leaves no solution (8,164 positions searched); the same if Claude may not step into the cell the crate is in (2,162); with PUSH forbidden to go up after CRATE and IS, the stage is still solvable in 26 inputs.
5. **24 key presses is the least possible.** Move IS, CRATE, IS, CRATE, PUSH, PUSH, then two pushes of the crate.
   - *Machine check:* breadth-first search over 4,280 positions.

**Solution** (24 keys, shortest possible; 4,280 positions searched): `RRRU DLLUR UR LDDRU R DRU LDRR`

### 6.4 · Bring your own key

> The plate is in the warehouse. The warehouse is a crate.

```
room 0 (outside)
 ------ 
|      |
| 1$ ==|
|@   x.|
 ------ 

room 1 “warehouse” (inside the crate marked 1)
 -- 
> a|
 -- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The warehouse goes on the dot, not the crate.** Whatever goes through needs the gate open on two moves running. The only plate is inside the warehouse, and you cannot stand on it and push at the same time. So the crate is the weight — and the warehouse, which counts as a crate, is what goes on the dot.
   - *Machine check:* no winning position of that kind is reachable (2,222 positions searched).
2. **The crate goes in through the door and onto the plate.** A crate shoved into a door goes inside. Then you have to follow it in to push it the last cell.
   - *Machine check:* forbidding the crate to go into the warehouse leaves no solution (2,050 positions searched).
3. **The plate travels with the warehouse.** With the crate on it, the gate is open wherever the warehouse is — including while it is going through that gate.
   - *Machine check:* on every possible move, the warehouse enters the gate only with the crate on its plate; and forbidding it to enter the gate leaves no solution (2,207 positions searched).
4. **The shut gate is what lets you in.** You can only walk into the warehouse while it cannot move. Parked against the gate it cannot: the gate holds it still while you go in and put the crate on the plate — and then the same gate opens for it.
   - *Machine check:* forbidding Claude to walk into the warehouse while it stands against the gate leaves no solution (2,169 positions searched).
5. **20 key presses is the least possible.** Park the warehouse against the gate, load the crate through its door, walk in after it, step out, push.
   - *Machine check:* breadth-first search over 2,048 positions.

**Solution** (20 keys, shortest possible; 2,048 positions searched): `UURD LDRR LUURD LDR R L RR`

### 6.5 · Two-phase commit

> Each crate holds a door for another. Who goes last?

```
 ------- 
|==@.===|
|===y===|
|   .=  |
| $axb. |
|=== $  |
|===  ==|
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Nothing gets into x from b, from below or from the middle dot unless a crate is standing on a, and the west crate is the only one that can ever get there.** Coming in from any of those sides, neither you nor what you push is on a, so the weight has to be a crate. The other two can never reach a: nothing can be pushed out of a gate onto its own plate (as that push begins the plate is empty, so the gate is shut and the crate inside cannot be shoved), and a crate on the middle dot cannot be pushed west, because you would have to stand in the bedrock east of it.
   - *Machine check:* on every one of the 16,974 possible moves, you or a crate step into x from a side other than a only while a crate stands on a; and on every one of them, no crate from outside the left room (a and the five cells west and north of it) gets into it.
2. **So the west crate holds a until both of the others are out, and then goes through x itself, to the dot beside b.** Once it has left a, nothing else can get out. But it can still get in: pushed from a into x, it was on a when the move began, so x was open; pushed on out of x, you are standing on a behind it. That push is east, the only way it can leave x, and the dot beside b is the only one on that side.
   - *Machine check:* of the 7,151 reachable positions, the 3,024 with no crate left in the left room and two still in x or the right room are all lost; forbidding a crate to be pushed from a into x leaves no solution (3,888 positions searched), and so does forbidding you to step from a into x (2,856); and every move that wins the stage pushes a crate from b onto the dot beside it.
3. **Out of x a crate can only go up, onto the middle dot and on through y. So the first one out goes all the way to the top dot while the second holds b.** a is taken, and from the middle dot a crate can only be pushed up or back down: with bedrock to its east you can neither push it east nor stand there to push it west. While it goes through y the gate needs a weight on b; you are behind it and the west crate is on a, so the weight is the other crate from the right.
   - *Machine check:* on every one of the 16,974 possible moves, a crate that leaves x goes onto the middle dot or back into the right room, and one that leaves the middle dot goes up into y or back down into x; and forbidding a crate to step into y while another stands on b leaves no solution (4,510 positions searched).
4. **Behind x the crate on b moves first, east onto the dot, and the lower crate takes its place on b; after that either of them can be the first one up.** While the crate on b is there, the lower crate has one push, east from the foot of x, and it loses the stage. Once the crate on b is on the dot, pushing the lower crate up onto b is the only way into the east side. Then either take the crate on the dot round to the foot of x while the lower crate holds y, or push the lower crate into x first and bring the other round onto b to hold y for it, which takes longer.
   - *Machine check:* forbidding a crate to be pushed from b onto the dot until the lower crate has moved leaves no solution (797 positions searched), and so does forbidding a crate to be pushed from the lower crate's cell up onto b (3,410); with no crate allowed into x from b before the top dot is filled the stage is still solvable in 53 inputs, and with none allowed into x from below before then, in 63.
5. **With both of them out, the only way back to the west crate is to push it off a, from inside x.** You end up in x under the crate on the middle dot, with y shut now that b is empty, so the right room is a dead end. Push the west crate one cell west and you are in the left room, behind it.
   - *Machine check:* forbidding a crate to be pushed west off a leaves no solution (4,085 positions searched).
6. **53 key presses is the least possible.** West crate onto a; crate on b east onto the dot and lower crate up onto b; the crate from the dot round to the foot of x and out through both gates; the lower crate out to the middle dot; the west crate off a, back on, and through.
   - *Machine check:* breadth-first search over 6,297 positions.

**Solution** (53 keys, shortest possible; 6,297 positions searched): `RDDLLLDR URRDR LDDRU RRUULD RDLL DLUUUU DDDRRUL DLU LULLD RRRR`

## v7 — SLIP

*Has momentum. No brakes.*

### 7.0 · Brakes not included

> CRATE IS SLIP. A pushed crate keeps going until something stops it.

```
 ------ 
|   @  |
| $    |
|      |
| .    |
|#.  $ |
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP.

1. **A pushed crate slides until something stops it.** A crate stops against a wall, the edge, or another crate. The lower dot has the wall beside it; the upper dot has nothing.
   - *Machine check:* checked on every one of the 2,236 possible moves between the 703 reachable positions.
2. **The top crate straight down is a trap.** It slides to the bottom of the column and lands on the lower dot. The other crate can never leave the bottom row, so nothing can ever reach the upper dot.
   - *Machine check:* of the 703 positions reachable, 81 have this property and none of them can still be won.
3. **Build the stopper first.** Every solution slides the bottom crate west into the wall, onto the lower dot, before the top crate comes down. Then it is the thing the top crate stops against.
   - *Machine check:* no winning position of that kind is reachable (703 positions searched); forbidding the second before the first leaves no solution (513 positions searched).
4. **15 key presses is the least possible.** Round to the bottom crate, one push, round to the top crate, one push.
   - *Machine check:* breadth-first search over 443 positions.

**Solution** (15 keys, shortest possible; 443 positions searched): `DDDRRD L UUUULLL D`

### 7.1 · Claude slips too

> CLAUDE IS SLIP as well. He stops where crates stop.

```
 ------ 
|.     |
|      |
|  $   |
|  $ @ |
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP · CLAUDE IS SLIP.

1. **Claude slides too.** Every move carries him on until a wall, the edge or a crate stops him. He can no more stop in open floor than a crate can.
   - *Machine check:* checked on every one of the 116 possible moves between the 51 reachable positions.
2. **The upper crate is the one for the dot: west along its own row, then up the west edge.** The lower crate is in the bottom row and can never leave it. The upper crate slid west stops at the west edge, below the dot, and one shove up puts it in the corner. To shove it west Claude has to stop east of it in its row, and nothing there can stop him — so far.
   - *Machine check:* no such position occurs anywhere among the 51 reachable positions; no winning position of that kind is reachable (51 positions searched); with that removed, an exhaustive search of 41 positions finds no solution; with that removed, an exhaustive search of 50 positions finds no solution.
3. **The lower crate is a stopper for Claude.** Shoved east, it parks in the bottom-right corner. Coming down the east column, Claude stops on top of it, at (5,2), in the upper crate's row.
   - *Machine check:* with that removed, an exhaustive search of 31 positions finds no solution; with that removed, an exhaustive search of 36 positions finds no solution.
4. **11 key presses is the least possible.** Four slides to park the lower crate, three to stand on it, one shove west, three to shove the crate up.
   - *Machine check:* breadth-first search over 46 positions.

**Solution** (11 keys, shortest possible; 46 positions searched): `ULD R URD L DLU`

### 7.2 · Open, then shut

> A sliding crate does not stop on a plate.

```
 ----- 
|===.=|
| $ax.|
|   .=|
|   $=|
|    =|
|   $=|
|  @ =|
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP.

1. **A crate slid onto the plate does not stay there — unless the shut gate stops it.** Every solution parks a crate on the plate by sliding it east into the gate while the gate is still shut.
   - *Machine check:* with that removed, an exhaustive search of 368 positions finds no solution.
2. **An open gate stops nothing.** The top dot and the east dot are both beyond the gate. Two crates have to slide through it while it is open.
   - *Machine check:* allowing only 1 leaves no solution (842 positions searched); allowing 2 is enough.
3. **The middle dot needs the gate shut.** Below the gate the column is open: a crate slid up it stops on the middle dot only against the shut gate. So the plate crate, which holds the gate open, leaves before the last crate goes up.
   - *Machine check:* with that removed, an exhaustive search of 620 positions finds no solution.
4. **26 key presses is the least possible.** Open the gate with the first crate, send the second through, send the first through after it, walk off the plate to shut the gate, then send the third up against it.
   - *Machine check:* breadth-first search over 887 positions.

**Solution** (26 keys, shortest possible; 887 positions searched): `UUUULLU R DDDRR U ULLU R DDDDDRU`

### 7.3 · Stop word

> CLAUDE IS SLIP is written on the floor, and words can be pushed.

```
 ------ 
|==    |
|CIZ$  |
|==.   |
|== .$@|
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP.

1. **The bottom crate can only fill the lower dot, and only against something standing on (2,3).** It is in the bottom row and can only slide along it. Slid west it runs past the dot to (2,3), where the bedrock stops it, unless something is already there.
   - *Machine check:* no winning position of that kind is reachable (461 positions searched); with that removed, an exhaustive search of 354 positions finds no solution.
2. **A crate on (2,3) is a trap.** The crate beside Claude at the start slides there if pushed. A crate on (2,3) can never move again (bedrock to its west, the edge below), and there are only two crates for two dots.
   - *Machine check:* of the 461 positions reachable, 117 have this property and none of them can still be won.
3. **The stopper is the word SLIP.** CLAUDE and IS are boxed in by bedrock, but SLIP sits at the top of the third column: Claude, sliding, shoves it down to (2,3) in one move.
   - *Machine check:* no winning position of that kind is reachable (461 positions searched).
4. **Breaking CLAUDE IS SLIP is part of the plan.** Moving the word breaks the sentence, and from then on Claude walks. A Claude who still slid could not stop where he has to stand to push the crates home.
   - *Machine check:* with CLAUDE IS SLIP made a fixed rule, an exhaustive search of 71 positions finds no solution.
5. **14 key presses is the least possible.** Three slides put the word in place; then three pushes, two of them against the word.
   - *Machine check:* breadth-first search over 372 positions.

**Solution** (14 keys, shortest possible; 372 positions searched): `UL D RRRD L UUL ULD`

### 7.4 · Straight through

> The crate marked 1 is a short pipe with a dot in it.

```
room 0 (outside)
 ------ 
|      |
|  #$  |
|. 1 $ |
|  @   |
 ------ 

room 1 “pipe” (inside the crate marked 1)
 --- 
>  .<
 --- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP.

1. **A crate slides through the pipe.** Slid into one door it comes out of the other and keeps going. Every solution uses this: a crate slid west along the middle row goes through the pipe and on to the west edge, onto the outer dot. In the west column nothing would stop a crate on that dot.
   - *Machine check:* with that removed, an exhaustive search of 13,585 positions finds no solution.
2. **The pipe's dot needs its far door shut.** A crate stops inside only if it cannot get out: the pipe has to be against the east edge.
   - *Machine check:* no winning position of that kind is reachable (15,600 positions searched).
3. **Through first, then move the pipe.** Once the pipe is against the east edge it can never come back west, and no crate can pass through it any more: its far door opens onto the edge. Every such position with the outer dot still empty is lost.
   - *Machine check:* of the 15,600 positions reachable, 3,132 have this property and none of them can still be won.
4. **25 key presses is the least possible.** One crate through the pipe, the other parked in the bottom row, the pipe slid to the corner, the parked crate slid in.
   - *Machine check:* breadth-first search over 11,858 positions.

**Solution** (25 keys, shortest possible; 11,858 positions searched): `RRRU L UULD ULLDD R RURRD LLLD R`

### 7.5 · Last one out

> Every crate here is somebody’s brake.

```
 ------- 
|       |
| @$ #  |
|      #|
| $ $ . |
|   a$x.|
|===.=.=|
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP.

1. **The east dot is filled only by the launch: you, standing on the plate, shove the waiting crate east through the gate, and it can leave its cell in no other way.** With bedrock under it, it can go neither up nor down. To shove it west you would have to stand in the gate, and you can get in there only while a crate holds the plate, which is just where it would have to go. From the plate, though, you hold the gate open for the whole move, so it glides through to the east dot. No other crate can get there, so every solution makes this launch.
   - *Machine check:* checked on every one of the 308,305 possible moves between the 105,777 reachable positions; checked on every one of the 308,305 possible moves between the 105,777 reachable positions; with that removed, an exhaustive search of 47,568 positions finds no solution.
2. **The dot under the gate needs a crate on the plate.** A crate gets there only by going down through the open gate, shoved from above, so you are not on the plate: a crate has to hold it down.
   - *Machine check:* checked on every one of the 308,305 possible moves between the 105,777 reachable positions; with that removed, an exhaustive search of 104,034 positions finds no solution.
3. **That crate is a doorstop, slid onto the plate against the waiting crate, and it can leave only into the hole under the plate; so the hole and the launch must both wait until the dot under the gate is filled.** A sliding crate does not stop on a plate, but one slid east along the bottom row stops on it against the waiting crate, and every solution makes this doorstop. It cannot then go sideways: the waiting crate is on its east side, in its way and on the spot you would shove it west from. Nobody can get under it, so it can only drop into the hole, the dot at (3,5), and every solution drops a crate from the plate into the hole. So the hole has to stay empty, and the waiting crate has to stay put, until the dot under the gate is filled: fill the hole or launch the waiting crate any earlier and the stage is lost.
   - *Machine check:* with that removed, an exhaustive search of 96,255 positions finds no solution; checked on every one of the 308,305 possible moves between the 105,777 reachable positions; with that removed, an exhaustive search of 103,680 positions finds no solution; of the 105,777 positions reachable, 14,172 have this property and none of them can still be won; of the 105,777 positions reachable, 49,501 have this property and none of them can still be won.
4. **Before that, a crate is parked on the dot above the gate while the gate is shut, and a crate slid east along row 3 stops against it at (4,3).** You have to stand at (3,3) to drop the doorstop, so the crate there has to move, and not down: it would slide over the plate into the hole too early. Slid east along row 3, a crate runs on to (6,3), where it is lost for good, unless a crate parked on (5,3) stops it at (4,3), over the waiting crate; every solution stops a crate there, before the dot under the gate is filled. The parking is done while the gate is shut, and once the doorstop holds the gate open the parked crate goes on down through it. Which crate does which job is up to you: any of the three loose crates can be the first one parked above the gate.
   - *Machine check:* forbidding the second before the first leaves no solution (103,077 positions searched); of the 105,777 positions reachable, 14,939 have this property and none of them can still be won; forbidding the second before the first leaves no solution (91,351 positions searched); with that removed, an exhaustive search of 105,566 positions finds no solution; following one crate by the cell it is on, there are solutions in which the first crate parked above the gate is the one from (2,1), from (1,3) or from (3,3) (45, 51, 57 inputs).
5. **Dropping the doorstop puts you on the plate, and your very next shove is the launch; the gate shuts behind it, and the shut gate is the last crate's brake.** The drop hands the plate from the crate to you in one move, so the gate stays open. The crate at (4,3) can go up only from where the waiting crate stands, and shoved east or west it is lost, so the launch comes next and leaves you under that crate, with the gate shut. Up into the wall at (4,1), east into the wall at (6,2), then down: it stops on the dot above the gate, because the gate shut behind the crate you launched.
   - *Machine check:* checked on every one of the 308,305 possible moves between the 105,777 reachable positions; with that removed, an exhaustive search of 123,630 positions finds no solution; with that removed, an exhaustive search of 105,626 positions finds no solution; checked on every one of the 308,305 possible moves between the 105,777 reachable positions; with that removed, an exhaustive search of 105,776 positions finds no solution.
6. **45 key presses is the least possible, and no solution has fewer than its 13 shoves.** In the shortest solution four shoves park a crate above the gate, two make the doorstop, one moves the crate off (3,3), one sends the parked crate through the gate, then come the drop, the launch, and three shoves for the last crate. The other 32 keys are walking.
   - *Machine check:* breadth-first search over 105,082 positions; allowing only 12 leaves no solution (339,932 positions searched); allowing 13 is enough.

**Solution** (45 keys, shortest possible; 105,082 positions searched): `R URD LDR UURRDD LLLLD LDR URR URRD ULLDD R U LUR LUURRDD`

## v8 — QUOTA

*Is rate-limited.*

### 8.0 · Metered

> Shoves are metered. Walking is free.

```
 ----- 
|    #|
|   $@|
|  #  |
|    .|
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Three shoves, and the dot is exactly three cells away: every shove has to bring the crate closer.** The crate shows 3 left. Its dot is one column east and two rows south of it. A shove in any other direction is one it cannot spare: a crate further from its dot than it has shoves left can never get home.
   - *Machine check:* of the 273 positions reachable, 204 have this property and none of them can still be won.
2. **Its route is fixed: down, down, then east.** Pushed east first, it sits under the wall at the top and can never be pushed down. Pushed down once and then east, it needs Claude on (2,2), which is wall too.
   - *Machine check:* of the 273 positions reachable, 34 have this property and none of them can still be won.
3. **So the first shove is made from above the crate, and the only way up there is the long way round.** Claude starts east of the crate. The short way to its top side goes through it, and that shove would be wasted. Walk round by the south and the west instead: the walking costs nothing.
   - *Machine check:* forbidding the second before the first leaves no solution (220 positions searched).
4. **19 inputs is the least possible. Without the quota it would be 11.** The short route shoves the crate west twice and fetches it back round the wall stub. That costs seven shoves; it has three.
   - *Machine check:* breadth-first search over 264 positions: the shortest solution has 19 inputs; with the quota lifted the shortest is 11 inputs (192 positions).

**Solution** (19 keys, shortest possible; 264 positions searched): `DDLLLUUURR DD ULLDDRR`

### 8.1 · Countdown

> You slide. The crates do not, and each takes only so many shoves.

```
 ---------- 
|    # @   |
|          |
| $  .$ .$.|
 ---------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CLAUDE IS SLIP.

1. **Sliding into a crate, you shove it once per cell until it is spent, and then you both stop.** CLAUDE IS SLIP repeats the whole step, shove included, every cell. When the crate has no shoves left the next one is refused (429) and the slide ends right behind it. On the open bottom row nothing else can stop a crate short of the end wall.
   - *Machine check:* with the quotas lifted there is no solution at all (153 positions searched); with every move in which a quota refuses a shove forbidden, there is none either (23).
2. **So each crate travels exactly its number, eastward: the 3 to the dot three cells on, the 2 to the next, the 1 to the last.** The 3 is three cells from the first dot, the 2 two from the second, the 1 one from the third. A crate shoved the other way, or short of its dot, can never make up the difference.
   - *Machine check:* no winning position of that kind is reachable (231 positions searched).
3. **Each crate lands on the cell you must stand on to launch the next one east of it. Launch them east to west: the 1, then the 2, then the 3.** The 3 lands where the 2 is launched from; the 2 lands where the 1 is launched from. A crate that is in the way of a launch can never be moved again.
   - *Machine check:* every solution shoves the 1 before the 2 has moved, and the 2 before the 3 has moved: with either shove forbidden until the other crate has gone, there is no solution (134 and 119 positions searched).
4. **16 inputs is the least possible.** Three launches, and the slides that line you up for them.
   - *Machine check:* breadth-first search over 219 positions: the shortest solution has 16 inputs.

**Solution** (16 keys, shortest possible; 219 positions searched): `DR ULD LURD R URDL DR`

### 8.2 · Running on empty

> To get a crate out of the pipe, push the pipe.

```
room 0 (outside)
 ------- 
|       |
| @   1 |
|       |
|.  $   |
 ------- 

room 1 “pipe” (inside the crate marked 1)
 - 
> <
 - 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The crate cannot walk home. It has two shoves and the dot is three cells away, so it has to ride in the pipe.** A crate inside a room-crate moves with it without being shoved. The pipe has doors east and west, and a crate shoved at a door goes in.
   - *Machine check:* with that removed, an exhaustive search of 9,065 positions finds no solution.
2. **The pipe cannot be the crate on the dot: the dot is seven cells from it and it has six shoves.** A room-crate counts as a crate, but this one runs out one short.
   - *Machine check:* no such position occurs anywhere among the 9,741 reachable positions.
3. **The crate leaves by the far door only when Claude walks into the pipe, and the pipe only lets him in when it cannot move. Pinned against something, it has that something on the far side, blocking the crate — so it has to be out of shoves.** Walking into a room-crate pushes it if it can be pushed. A spent one cannot, so you go in instead, and whatever is in the doorway is shoved through.
   - *Machine check:* on every one of the 30,134 possible moves, the crate comes out of the pipe only if the pipe has no shoves left; and forbidding every refused shove leaves no solution (9,525 positions searched).
4. **So all six of the pipe's shoves go west or south, and it ends on (1,3), next to the dot, picking the crate up on the way.** The crate pops out one cell beyond the pipe, so the pipe has to finish on (1,3) — four cells west and two south of where it starts: exactly six. The crate is on the bottom row, so the pipe can pass right beside it.
   - *Machine check:* no winning position of that kind is reachable (9,741 positions searched); and of the 9,741 positions reachable, 7,272 have this property and none of them can still be won.
5. **20 inputs is the least possible.** Fetch, load, one last shove, and one push that the pipe refuses.
   - *Machine check:* breadth-first search over 5,585 positions: the shortest solution has 20 inputs.

**Solution** (20 keys, shortest possible; 5,585 positions searched): `URRRRD RDLLL ULD RRDL L L`

### 8.3 · Address already in use

> The disk’s ring is under the crate. Its shoves do not come back.

```
 ----- 
|    #|
|   & |
|  $  |
|   # |
|  .#@|
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · restart key enabled.

1. **The disk has two shoves for good, and its ring is two squares away: every shove it gets has to bring it closer.** DISK IS KEEP: a restart leaves it where it is, spent shoves included. Its ring is under the crate, one square west and one south of it.
   - *Machine check:* on every one of the 7,303 possible moves, a restart leaves the disk on its square with the shoves it had; and of the 2,044 positions reachable, 1,376 have this property and none of them can still be won.
2. **So it goes south first, then west. Shoved west first, it would sit on (2,1), the one square the crate can be pushed down from.** The crate has two shoves and its dot is two squares below it, so in the life it gets there it goes straight down, pushed from (2,1). From (2,1) the disk could reach its ring only by going south onto the crate's square, and the crate leaves that square for good only by being pushed down from (2,1). Shoved north instead, the disk would be three squares from its ring with one shove left.
   - *Machine check:* of the 2,044 positions reachable, 158 have this property and none of them can still be won; and forbidding the shove that moves the disk south from (3,1) to (3,2) leaves no solution (1,571 positions searched).
3. **To shove the disk south, Claude has to stand above it, and the only way up there is past the crate: shove it west first.** Walking, Claude reaches only the east column and the square beside the crate. The other way in is through the disk's square, and that means shoving the disk the wrong way. Shoved west, the crate has one shove left and is three squares from its dot: spoiled.
   - *Machine check:* with the shove that moves the crate west off its square forbidden until the disk has gone south, an exhaustive search of 801 positions finds no solution.
4. **So restart, once: the crate comes back with both shoves, and the disk stays out of the way with one.** The restart refunds the crate and not the disk, and that difference is the whole stage: lift either quota and no restart is needed.
   - *Machine check:* allowing only 0 leaves no solution (1,502 positions searched); allowing 1 is enough; with the crate's quota lifted the stage is solvable without a restart (17 inputs), and so it is with the disk's lifted (15).
5. **The disk goes home last, after the crate is on its dot. Its ring is the crate's square, and while the disk is on it the restart is refused.** A restart is refused when something would come back onto an occupied square. With the disk home and the crate anywhere but its dot, the crate needs the restart and the restart needs the square.
   - *Machine check:* on every one of the 7,303 possible moves, no restart is ever made with the disk on its ring; and of the 2,044 positions reachable, 193 have this property and none of them can still be won.
6. **22 inputs is the least possible.** Eight to spoil the crate and move the disk, the restart, then thirteen: in across the disk's old square, the crate down twice, and round to the disk.
   - *Machine check:* breadth-first search over 1,840 positions: the shortest solution has 22 inputs.

**Solution** (22 keys, shortest possible; 1,840 positions searched): `UULL UURD ⟲ UUULL DD UURRDL`

### 8.4 · Walking papers

> The crates have no shoves left. Walking was never metered.

```
 ------- 
| .     |
|CIY    |
|BI.   @|
|    $  |
|       |
| $  #.$|
 ------- 
```

Rules in force: CRATE IS PUSH · WALL IS STOP.

1. **Nothing can shove a crate here: all three have 0 left. So they have to walk, and for that CRATE has to be YOU.** A quota counts shoves, not steps. With the quotas lifted Claude could simply push them home, in 27 inputs.
   - *Machine check:* forbidding every move that changes who is YOU leaves no solution (33 positions searched); with the quotas lifted the shortest is 27 inputs.
2. **The only word that can move is YOU, and the only shove that does any good puts it in the slot below: CRATE IS YOU. Claude is left with no rule at all.** The other four words are fixed: they lock each other in against the edge, and a shoved word never shoves another. Shoved north, YOU makes nothing and nobody can move again; west of it is IS. Once it is in the slot, every input moves every crate that is free to move.
   - *Machine check:* of the 14,814 positions reachable, 283 have this property and none of them can still be won.
3. **YOU is sitting on the slot's dot. The last move has to put a crate in there, shoving YOU out, and it can only come from above — with the top dot already covered.** From the east, the fixed IS holds YOU in place. From below, the crate bound for the bottom-row dot would have to come up from off the board. And on a move down nothing can arrive on the top row: the crate on the top dot must already be there, held by the fixed IS beneath it.
   - *Machine check:* checked on every one of the 45,982 possible moves between the 14,814 reachable positions.
4. **Which crate ends on which dot does not matter: all six ways of sharing out the dots can be finished. The quickest keeps the crates in the order they start.** The crates move as one and drift apart only where something holds one of them. In the quickest share the middle crate, which starts two rows above the others, reaches the top row first and takes the top dot; the west crate takes the slot; the east crate, which starts beside the dot by the wall, takes that one. Every other share costs at least three more inputs.
   - *Machine check:* searching the labelled graph, where the three crates are told apart (88,714 positions), all six shares can be finished; the one that keeps the starting order takes 36 inputs and every other at least 39.
5. **The holds are the steering: the edges, the fixed words, the wall, and a crate that is already held. The wall and the refused shoves are both needed.** A crate that walks into something that cannot move stays put while the others go on. Walking into a held crate is a shove, and the crates have none left, so it is refused (429).
   - *Machine check:* with every refused shove forbidden an exhaustive search of 13,201 positions finds no solution; without the wall there is none at all (11,479 positions searched).
6. **36 inputs is the least possible.** Seven to hand over YOU, twenty-nine to steer three crates with one set of keys.
   - *Machine check:* breadth-first search over 14,287 positions: the shortest solution has 36 inputs.

**Solution** (36 keys, shortest possible; 14,287 positions searched): `UULLLL D UURR U LLLLLL DDD RR UUUUU LL DDD R DD`

## v9 — UNSUPERVISED

*Runs without you.*

### 9.0 · Right of way

> It shoves whatever is in its lane. Cross behind its back.

```
 --------- 
|####v####|
|#### ####|
|@ $     .|
|#### ####|
 --------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP.

1. **Anything left in the bot’s lane is lost.** The bot walks up and down column 4 and shoves whatever is in front of it. A crate standing on the crossing when the bot steps there is shoved up or down the lane into a dead end, where Claude can only push it further in.
   - *Machine check:* of the 255 positions reachable, 77 have this property and none of them can still be won.
2. **The crate can step onto the crossing only while the bot is at the top of its lane, or on its last step up to it.** From anywhere else the bot reaches the crossing on its next step and shoves the crate off it, or is standing there already. From the top it needs two steps to come back: time to push the crate on and off again.
   - *Machine check:* checked on every one of the 1,245 possible moves between the 255 reachable positions.
3. **Ten key presses is the least possible.** Pushing straight away, the crate would reach the crossing on the third key press, when the bot is standing on it. Three waits put that third push at the moment the bot is leaving for the top.
   - *Machine check:* breadth-first search over 103 positions.

**Solution** (10 keys, shortest possible; 103 positions searched): `WWW RR R R RRR`

### 9.1 · Helper and hazard

> It delivers whatever you put in its path, in the direction it is walking.

```
 -------- 
|###.####|
|#>    .#|
|### ####|
|###$$ ##|
|###@  ##|
|########|
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP.

1. **Claude can never move a crate along the top corridor.** A crate gets into the corridor only through the gap, pushed up from below, and then Claude is underneath it. He can never get to either side of it.
   - *Machine check:* checked on every one of the 7,035 possible moves between the 1,418 reachable positions.
2. **So the bot fills the dot at the east end of the corridor.** It walks the corridor end to end and shoves whatever is in front of it. A crate it shoves east stops against the wall, on the dot.
   - *Machine check:* with that removed, an exhaustive search of 1,009 positions finds no solution.
3. **A crate the bot shoves west is lost.** West of the gap the bot can only be east of the crate, so it only ever pushes it further into the corner, and Claude cannot reach it. So the crate has to be in the corridor when the bot comes from the west, walking east.
   - *Machine check:* of the 1,418 positions reachable, 498 have this property and none of them can still be won.
4. **Thirteen key presses is the least possible.** The other crate is for the notch. It crosses the corridor in two pushes, which have to fall between two visits of the bot.
   - *Machine check:* breadth-first search over 599 positions.

**Solution** (13 keys, shortest possible; 599 positions searched): `UU DD RRUL DL UUU`

### 9.2 · Shut it in

> The gate opens on the bot’s timetable. Make the timetable stop.

```
 --------- 
|=========|
|=>  ya===|
|=========|
|=@ .x   =|
|======b =|
|======  =|
|=========|
 --------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP.

1. **Gate x is open exactly while the bot stands on plate a.** Nothing else can reach a. And on its patrol the bot stands there for one turn only: the next turn it meets the wall and walks back.
   - *Machine check:* checked on every one of the 1,425 possible moves between the 287 reachable positions.
2. **x stays open two turns running only if gate y is shut.** For the bot to stay on a, its way back must be blocked, and the only way back is through y.
   - *Machine check:* checked on every one of the 1,425 possible moves between the 287 reachable positions.
3. **The crate needs x open two turns running, so every solution ends with the bot shut in on plate a.** A crate pushed into a gate cell has to be pushed out of it again next turn, through a gate that is still open. Claude himself can slip through in one turn, on the bot’s timetable; the crate cannot.
   - *Machine check:* no winning position of that kind is reachable (287 positions searched).
4. **Whoever pushes the crate off plate b ends up standing on it.** With wall to its west, the crate cannot be pushed sideways off b, only up or down, and the pusher steps into its place. So Claude holds y open himself, and chooses the turn it shuts: the turn the bot walks into y.
   - *Machine check:* checked on every one of the 1,425 possible moves between the 287 reachable positions.
5. **Twenty-two key presses is the least possible.** Claude first has to get through x the only way he can, on the timetable, because b and the crate are on the far side.
   - *Machine check:* breadth-first search over 225 positions.

**Solution** (22 keys, shortest possible; 225 positions searched): `WWRR R WWRRRDDL U RUL D U W LL`

### 9.3 · Hot standby

> The top sentence ends one short of the dot.

```
 --------- 
|=========|
|=== =====|
|===$=====|
|=BI   A@=|
|=B    I =|
|=== =====|
|=========|
 --------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Claude can only ever shove the crate up, away from the dot, so it has to walk there: CRATE IS AUTO has to be spelled.** It is in a one-wide shaft and Claude can never get above it. Even in the slot under the shaft it cannot go sideways: shoved west it would have to shove the top IS on, and a shoved thing never shoves anything; to shove it east Claude would have to stand on that IS.
   - *Machine check:* checked on every one of the 4,076 possible moves between the 1,504 reachable positions; with that removed, an exhaustive search of 509 positions finds no solution.
2. **Claude has to shove the crate up before AUTO goes into the slot under the shaft.** A walker walks the way it last moved or was shoved. Until Claude shoves the crate it faces right, and in its shaft it would only turn on the spot. If AUTO goes into the slot first, Claude can no longer get in to shove the crate, and nothing ever moves AUTO out again.
   - *Machine check:* forbidding the second before the first leaves no solution (379 positions searched); of the 1,504 positions reachable, 130 have this property and none of them can still be won.
3. **Only the walking crate can get AUTO down to the bottom row: coming back down the shaft, it knocks AUTO out of the slot onto the dot.** A word can only be shoved down from above, and the shaft is the only floor above AUTO’s row, so something has to come down the shaft and shove AUTO out of the slot. Claude never can: he gets into the shaft only through the slot, and with AUTO in it he cannot get past. The walking crate can.
   - *Machine check:* checked on every one of the 4,076 possible moves between the 1,504 reachable positions; with that removed, an exhaustive search of 771 positions finds no solution.
4. **That breaks the sentence that moves the crate: unless another sentence then reads CRATE IS AUTO, it stays in the slot, one short of the dot, for good.** While it stands in the slot the top sentence cannot be spelled, and Claude can only push it back up. This is what the note warns of.
   - *Machine check:* of the 1,504 positions reachable, 43 have this property and none of them can still be won.
5. **So the bottom sentence has to be on standby: the lower IS pushed across the dot, beside the bottom CRATE, before the walking crate first shoves AUTO.** Then AUTO lands at the end of CRATE IS, the rule still stands, and the crate walks on: it knocks AUTO into the hole and stops on the dot. That is two shoves by the walking crate, and no solution makes do with fewer.
   - *Machine check:* forbidding the second before the first leaves no solution (1,366 positions searched); allowing only 1 leaves no solution (1,512 positions searched); allowing 2 is enough; no winning position of that kind is reachable (1,504 positions searched).
6. **Twenty key presses is the least possible.** The lower IS across the dot first, which also opens Claude’s way to the shaft; then the crate up, AUTO into the slot, and three turns of waiting.
   - *Machine check:* breadth-first search over 764 positions.

**Solution** (20 keys, shortest possible; 764 positions searched): `DLLLL UU DDRRRRU LLL WWW`

### 9.4 · Three roles

> On ice a crate stops only against something. The bot is something.

```
 -------- 
|########|
|#####v##|
|#@$ . .#|
|# $$#.##|
|#   ####|
|########|
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP · CRATE IS SLIP.

1. **A crate the bot shoves up its lane is lost.** At the top of the lane, (5,1), it has walls on three sides and the bot below it.
   - *Machine check:* of the 1,913 positions reachable, 214 have this property and none of them can still be won.
2. **Only the bot can put a crate on (5,3).** That dot is the bottom of the lane. It has walls on three sides, so a crate gets there only by being shoved down from (5,2), and in every solution it is the bot, coming down the lane, that does it.
   - *Machine check:* with that removed, an exhaustive search of 1,715 positions finds no solution.
3. **The far dot (6,2) has to be filled before the lane dot (5,3).** For the bot to shove a crate down, the crate has to stop at (5,2), in the lane. Gliding east, it stops there only against something on (6,2).
   - *Machine check:* forbidding the second before the first leaves no solution (609 positions searched).
4. **The crate for (4,2) stops against the bot.** Nothing fixed stops a crate on (4,2): it has walls above and below, and gliding east it needs something standing on (5,2). Every solution has a crate come to rest there while the bot is on (5,2).
   - *Machine check:* with that removed, an exhaustive search of 1,109 positions finds no solution.
5. **Sixteen key presses is the least possible.** The bot plays a different part for each crate: out of the way, a pusher, a wall.
   - *Machine check:* breadth-first search over 1,386 positions.

**Solution** (16 keys, shortest possible; 1,386 positions searched): `R LDDRU LU R DDRU LU R`

### 9.5 · Service lift

> The bot boards only what it cannot shove, and leaves by the door it came in.

```
room 0 (outside)
 -------- 
|========|
|=    ..=|
|==== ===|
|=>     =|
|=   1$ =|
|=@     =|
|========|
 -------- 

room 1 (inside the crate marked 1)
 - 
> |
 - 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP.

1. **Claude can never move anything east along the top row.** He reaches the top row only by the shaft at column 4. Whatever he pushes up the shaft arrives with him underneath it, and he can never get to its west side.
   - *Machine check:* checked on every one of the 308,250 possible moves between the 61,665 reachable positions.
2. **So the bot has to work the top row, and the only way up is inside the lift.** The lift is a crate with a one-square room inside and a door on its west side. Every solution carries the bot up the shaft in it and lets it out at the top.
   - *Machine check:* with that removed, an exhaustive search of 59,733 positions finds no solution.
3. **The bot boards only a lift it cannot shove, so the crate has to stand behind it.** Walking into the door side, the bot shoves the lift if it can and goes in only if it cannot. Under the shaft, at (4,3), the lift is held still only by something on (5,3), and step 4 rules out Claude.
   - *Machine check:* with that removed, an exhaustive search of 59,492 positions finds no solution.
4. **Claude must already be standing under the lift when the bot gets in.** A one-square room holds the bot for a single turn: on the next it walks out of the same door, the other way. Claude has to push the lift up the shaft in that turn, before the bot moves.
   - *Machine check:* with that removed, an exhaustive search of 59,508 positions finds no solution.
5. **The lift ends on the far dot and the crate on the near one.** The crate cannot go up first: it would block the top of the shaft, and only the bot can move it from there. So the lift is the first thing the bot shoves east to the wall, and the crate comes up the shaft into the space behind it.
   - *Machine check:* no winning position of that kind is reachable (61,665 positions searched).
6. **Thirty key presses is the least possible.** Lift and crate have to be in place under the shaft as the bot comes east, with Claude under the lift; then the crate has to come up the shaft just as the bot passes it again.
   - *Machine check:* breadth-first search over 51,496 positions.

**Solution** (30 keys, shortest possible; 51,496 positions searched): `WWWWW RRR U DR U L UU WWWWW D D R RUL DL UU`

## v10 — ERASE

*Frees memory.*

### 10.0 · /dev/null

> Two crates, one dot, and a hole that takes anything once.

```
 ----- 
|.    |
|     |
|##~##|
| $ $ |
|  @  |
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · VOID IS ERASE.

1. **Stepping into the hole ends the stage.** The hole erases whatever ends a turn on it, Claude included, and once he is gone nothing can move again.
   - *Machine check:* of the 277 positions reachable, 6 have this property and none of them can still be won.
2. **So one crate has to go into the hole.** The wall has a single gap and the hole sits in it. A crate pushed in is erased with the hole, and only then is the gap floor that a crate can be pushed across.
   - *Machine check:* with that removed, an exhaustive search of 80 positions finds no solution.
3. **The other crate goes up the middle column all the way to the top row.** The dot is in the top-west corner and the cell two below it is wall, so no crate can be pushed up into it: it has to arrive pushed west along the top row. A crate crosses the wall row only pushed north through the gap, and in the second row it can be pushed north again only from the gap, so it goes straight up the middle column to the top row before it turns west.
   - *Machine check:* with that removed, an exhaustive search of 196 positions finds no solution.
4. **21 inputs is the least possible.** Either crate can be the one sacrificed: the two ways are mirror images, and both take 21.
   - *Machine check:* breadth-first search over 221 positions: the shortest solution is 21 inputs.

**Solution** (21 keys, shortest possible; 221 positions searched): `LLUR DRU DRRUL DLUUU RULL`

### 10.1 · Spare instance

> Three instances, two jobs, one hole.

```
 ------ 
|.~$ @#|
|# ### |
|# $@@ |
|#   #.|
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · VOID IS ERASE.

1. **Neither crate may go in the hole.** Two crates, two dots, and an erased crate stays gone.
   - *Machine check:* of the 16,356 positions reachable, 14,322 have this property and none of them can still be won.
2. **The boxed-in Claude can never be the one that goes in.** He is walled in on three sides; on the fourth there is one free cell and then his crate. His only way out is west behind the crate, and the crate gets to the hole first. He is also the only one who can ever stand east of that crate, so he is the one who has to push it home.
   - *Machine check:* no such position occurs anywhere among the 16,356 reachable positions.
3. **So one of the pair below has to climb into the hole: along the bottom row to the foot of the shaft under it, then up.** The shaft is the only way to the hole. The lower crate blocks the middle row, and pushing it west into the shaft loses: nobody can ever get west of it there to push it back out.
   - *Machine check:* deleting every move that erases one of the pair leaves no solution, and so does deleting their steps into the foot of the shaft while the hole is open; every reachable position with a crate in the shaft is lost.
4. **The climber needs two steps west and the boxed-in Claude has only one to spare, so every solution has a RIGHT that moves only him, while the pair stand in the bottom row just west of the stub.** Every LEFT also walks him toward his crate, and his second step west pushes it into the open hole. The climber starts two columns from the shaft, so after one step west he must stay put while the boxed-in Claude steps back east. One column from the shaft the lower crate fills the middle row, so he is in the bottom row, and the only thing that can hold him there is his partner, east of him, pressed against the stub.
   - *Machine check:* with that removed, an exhaustive search of 14,380 positions finds no solution.
5. **Both jobs wait for the spare: no solution puts a crate on its dot while the hole is open.** The top crate cannot cross the hole. The lower crate can only be pushed east, by someone west of it in the shaft. Pushed home first, it leaves the pair at the east end, and from there they can never again line up against the stub, so nobody can climb to the hole any more.
   - *Machine check:* no reachable position has the top dot filled while the hole is open; every reachable position with the bottom dot filled while the hole is open is lost; and once that has happened, the pair never again stand just west of the stub.
6. **Climb first, then both crates: 21 inputs.** Once the hole is floor, the boxed-in Claude pushes his crate home and walks out down the shaft to get west of the lower crate. The bottom dot can only be filled from the pocket above it, and the pocket can only be entered from the cell below it, so a Claude must be in the pocket before the crate arrives.
   - *Machine check:* every reachable position with the lower crate under the empty pocket is lost; breadth-first search over 10,446 positions: the shortest solution is 21 inputs.

**Solution** (21 keys, shortest possible; 10,446 positions searched): `DLD R LUUU LL DRRDDU RRURD`

### 10.2 · Respawn

> Restart puts you back. It does not put the hole back.

```
 ------ 
|#     |
|@ & & |
|##~#~#|
|##o#o#|
 ------ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · VOID IS ERASE · VOID IS KEEP · restart key enabled.

1. **A disk that falls in a hole is gone for good.** Disks are KEEP: a restart does not bring back an erased disk. Both dots need one.
   - *Machine check:* of the 1,196 positions reachable, 345 have this property and none of them can still be won.
2. **So Claude fills the holes himself, and restarts.** Claude is not KEEP: the restart brings him back. The holes are KEEP: they stay filled.
   - *Machine check:* forbidding the restart leaves no solution; so does forbidding Claude to be erased.
3. **To reach a hole he has to stand on its lip, where its disk is: each disk goes one cell west first.** Pushed east, the east disk is pinned against the east edge for good. Pushed east, the west disk lands beside the east disk and the two jam: neither can be shoved sideways past the other, and the only shove left sends the east disk into its hole. Pushed two cells west, the west disk sits on Claude's start, where it can never move again.
   - *Machine check:* forbidding the west disk to be pushed west from where it starts leaves no solution; the same for the east disk; and every position is lost with the east disk at the east edge, with the two disks side by side between the holes, or with the west disk on Claude's start.
4. **Two deaths, two restarts, 29 inputs.** undefined
   - *Machine check:* the shortest solution is 29 inputs (1,111 positions); allowing only 1 leaves no solution (1,259 positions searched); allowing 2 is enough restarts.

**Solution** (29 keys, shortest possible; 1,111 positions searched): `RURRD L D ⟲ RURD URRRDL D ⟲ RRD UR URDD`

### 10.3 · Moving the hole

> The crate will never reach the hole.

```
 ----- 
| @  .|
|BIP  |
|VI #~|
| $   |
|    $|
 ----- 
```

Rules in force: CLAUDE IS YOU · WALL IS STOP · VOID IS ERASE.

1. **The spare crate can never move, so it will never reach the hole.** It sits in the bottom-east corner: nothing can get below it or east of it. The hole is two rows up.
   - *Machine check:* no such position occurs anywhere among the 3,485 reachable positions.
2. **Going down to the crates while the hole is where it starts loses the stage.** The hole fills one column and the word PUSH the other. Getting past PUSH takes three shoves and leaves the word on the bottom row, where nothing can push it back up, so CRATE IS PUSH is gone for good. The way down is the hole's own column.
   - *Machine check:* every position with Claude in the bottom rows and the hole where it starts is lost; so is every position with PUSH on the bottom row.
3. **So bring the hole to the crate: VOID IS PUSH.** There is one loose word. Pushed down a row it makes the hole pushable, and the same move breaks CRATE IS PUSH, which turns the crates into ghosts: things that share a cell. Pushed down the column, the hole walks into the spare crate, and the two are erased.
   - *Machine check:* forbidding VOID IS PUSH leaves no solution; so does forbidding the spare crate to be erased.
4. **PUSH can go back only once the hole has gone, and it has to: 22 inputs is the least.** Claude gets below the word to shove it back up only after the hole has eaten the spare crate. While crates are ghosts, nothing can push the last one home.
   - *Machine check:* once the hole has moved, CRATE IS PUSH is never spelled while it is still there (3,485 positions); no win is reachable without CRATE IS PUSH; the shortest solution is 22 inputs.

**Solution** (22 keys, shortest possible; 589 positions searched): `R D RRD D LLU DDLLU RRR DR UUU`

### 10.4 · Hand-off

> Erasing happens last, after everything has moved.

```
 ---------- 
|########  |
|      <~  |
|####### # |
|### $  @# |
|###     #.|
 ---------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP · VOID IS ERASE.

1. **The bot falls into the hole on turn 13, and if the crate is not there by then, the stage is lost.** It walks west to the end of its lane, turns, and walks back east into the hole: thirteen steps, and nothing you do can change them, because you cannot get into its lane. When it falls in alone, the hole and the bot are both erased and there is nothing left to carry the crate across.
   - *Machine check:* of the 516 positions reachable, 130 have this property and none of them can still be won.
2. **So the bot has to carry the crate across: push it onto the hole in the very turn the bot walks in.** You move, then the bot moves, and erasing comes last: a crate that lands on the hole as the bot steps in is shoved east by the bot, which is erased in its place. Nothing else gets it across: the cell east of the hole can only be reached through it, and a crate can only be pushed there from inside the bot's lane.
   - *Machine check:* with that removed, an exhaustive search of 427 positions finds no solution.
3. **There is not one move to spare.** Getting the crate onto the hole takes thirteen moves at best, and the bot gives you exactly thirteen. With the bot one cell further west it would arrive a turn earlier, and the stage would have no solution.
   - *Machine check:* with the bot starting one cell west (arriving on turn 12), exhaustive search of 380 positions finds no solution.
4. **After the hand-off the crate goes east and down: 20 inputs.** undefined
   - *Machine check:* breadth-first search over 459 positions: the shortest solution is 20 inputs.

**Solution** (20 keys, shortest possible; 459 positions searched): `DLLLLU RRR DR U U UR URDDD`

### 10.5 · Sentinel

> On open ice the only brake is a hole. It is also a hole.

```
 -------- 
|#V### ##|
| I ~ ~  |
| E# #.##|
| #    ##|
| @#    #|
|    $ $ |
|        |
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP · TEXT IS SLIP.

1. **A crate can stop on the dot only with IS on the hole above it.** The dot is walled east and west, so a crate slides onto it along column 5, and coming from below it stops there only if something is on the far hole. While VOID IS ERASE holds, whatever stops on that hole is erased with it. Once holes are off, a crate stops on it only against something on its far side, and two crates and IS are not enough to build that and still have a crate for the dot.
   - *Machine check:* no such position occurs anywhere among the 21,802 reachable positions.
2. **IS gets onto that hole only by sliding out of its sentence while VOID IS ERASE still holds.** Shoved east from behind, IS slides along the corridor until a hole stops it: a glide ends on a cell where something is about to be erased. Leaving has broken VOID IS ERASE, and the sweep reads the rules after the move, so nothing is erased. Once IS is out of the sentence, holes are off and nothing would stop it on the far hole.
   - *Machine check:* with that removed, an exhaustive search of 21,583 positions finds no solution.
3. **IS stops on the first hole it meets, and off the far hole it is lost: the near hole has to go first.** Shoved with the near hole still there, IS stops on that one instead, and from there the stage cannot be won. So, while VOID IS ERASE still holds, slide a crate up column 3: it stops on the near hole and is erased with it.
   - *Machine check:* forbidding IS to land on the far hole before the near hole is erased leaves no solution; and of all reachable positions, none with IS out of its sentence and off the far hole can still be won.
4. **The east crate fills the near hole, and only with the west one as its stopper, twice. That puts the west one under the dot early, where it has to wait.** The east crate gets into column 3 by stopping against the west crate twice, beside it at (5,5) and then under it at (5,4), and sliding west along row 4. So the west crate goes to (5,3), under the dot, before the near hole is filled, and it is the one that must survive: shoved up before IS is on the far hole, it would slide over the dot into that hole.
   - *Machine check:* every solution erases the east crate with the near hole, stops it against the west crate at (5,5) and again at (5,4), and has the west crate at (5,3) before the near hole goes; and every position without the west crate is lost.
5. **Eight shoves: 47 inputs.** undefined
   - *Machine check:* breadth-first search over 17,796 positions: the shortest solution is 47 inputs; allowing only 7 leaves no solution (28,625 positions searched); allowing 8 is enough shoves.

**Solution** (47 keys, shortest possible; 17,796 positions searched): `DDRRRRRRUL DLLU ULUR DDDRU RUL DLLU DLLULUUUR RRDDDRRU`

## v11 — SKIP

*Has skip connections.*

### 11.0 · Edge case

> The dot is behind the wall. So is everything else, from the other side.

```
 ------- 
|   #   |
|. @# $ |
|   #   |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The wall goes all the way across.** Inside the room there is no way round it. The only way to the crate is off the west edge, which comes back in at the east.
   - *Machine check:* with that removed, an exhaustive search of 9 positions finds no solution.
2. **The crate has to go the same way.** The dot is on the other side of the wall too, so the crate must leave by the east edge and come in at the west.
   - *Machine check:* with that removed, an exhaustive search of 153 positions finds no solution.
3. **Keep it in the middle row and off the wall.** Pushed up or down, the crate can never come back: nobody can stand beyond the top or bottom row. Pushed west against the wall, it can never be pushed east again.
   - *Machine check:* of the 256 positions reachable, 221 have this property and none of them can still be won.
4. **So: through the seam, over the top, push twice.** 9 key presses is the least possible.
   - *Machine check:* breadth-first search over 66 positions.

**Solution** (9 keys, shortest possible; 66 positions searched): `LLL ULLD RR`

### 11.1 · Ring buffer

> Nothing can stop a crate under the middle dot. Almost nothing.

```
 -------- 
|.====.=.|
|$$ $    |
|      @ |
 -------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP.

1. **A shoved crate glides until something stops it, and the ice row is a ring.** Each crate has to stop in the ice row right under a dot before it can go up. The only stoppers are other crates and Claude.
   - *Machine check:* checked on every one of the 12,688 possible moves between the 4,650 reachable positions.
2. **Do not fill the corner first.** The west crate is what stops the first glide under column 7: across the seam, it is the next cell east of 7. Push it up before anything has stopped against it, and the other two can no longer both be stopped under dots.
   - *Machine check:* of the 4,650 positions reachable, 1,192 have this property and none of them can still be won.
3. **Under column 5, only Claude can stop it.** No crate ever comes to rest beside that cell. Stand where the crate must stop and shove it the other way: once round the ring, it stops behind you. This lap is the only way to fill the middle dot.
   - *Machine check:* no such position occurs anywhere among the 4,650 reachable positions; with that removed, an exhaustive search of 3,999 positions finds no solution.
4. **So the middle dot is the last one.** The lap passes every other cell of the ice row, so another crate still in it would stop the glide early. Fill the middle dot while a corner is still empty and the stage is lost.
   - *Machine check:* of the 4,650 positions reachable, 320 have this property and none of them can still be won.
5. **Stop one crate at 7 against the west crate, one at 6 against that, and lap the last.** 24 key presses is the least possible.
   - *Machine check:* breadth-first search over 856 positions.

**Solution** (24 keys, shortest possible; 856 positions searched): `LLLLU R DLLLU R DLLU DLLU R DLU`

### 11.2 · Off by one

> No walls, no edges, nothing to lean on.

```
 ----- 
|@@$$ |
|     |
|     |
 ----- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Two Claudes, one keyboard.** Both obey every key. While both move, the gap between them stays the same, and it has to change: from one apart to three.
   - *Machine check:* with that removed, an exhaustive search of 1,170 positions finds no solution.
2. **Only a jammed crate can hold one back.** No walls, no edges. A Claude stops only when it walks into a crate that cannot move, and that means a crate with another crate right behind it.
   - *Machine check:* checked on every one of the 56,436 possible moves between the 14,310 reachable positions.
3. **Side by side, they cannot be split sideways.** When the front one stops, the back one walks into it and stops too. So the first split must be up or down, then one sideways, then one up or down to bring them back into the same row: three at least.
   - *Machine check:* checked on every one of the 56,436 possible moves between the 14,310 reachable positions; allowing only 2 leaves no solution (9,630 positions searched); allowing 3 is enough.
4. **Build the jam three times.** 21 key presses is the least possible.
   - *Machine check:* breadth-first search over 8,410 positions.

**Solution** (21 keys, shortest possible; 8,410 positions searched): `URDL DR DRU RDDRUD L DULR U`

### 11.3 · Word wrap

> There is one IS, and it is already holding you up.

```
 ----- 
|C    |
|I  @ |
|Y BP |
|$  . |
 ----- 
```

Rules in force: .

1. **CLAUDE IS YOU must stay standing.** There is only one IS. Move it, or either word with it, and Claude is no longer YOU.
   - *Machine check:* of the 8,769 positions reachable, 2,048 have this property and none of them can still be won.
2. **The crate does not move yet.** Nothing makes it PUSH. CRATE IS PUSH has to be made.
   - *Machine check:* with that removed, an exhaustive search of 5,309 positions finds no solution.
3. **Borrow the IS, through the seam.** IS cannot move, so the new sentence has to read through it, west to east. West of IS is the edge, and across the seam that is column 4. CRATE goes at the east end of the row of IS, and PUSH just east of IS. (The words can also be lined up down column 4, but only by taking IS out of CLAUDE IS YOU.)
   - *Machine check:* checked on every one of the 21,806 possible moves between the 8,769 reachable positions.
4. **Then two pushes west.** 24 key presses is the least possible.
   - *Machine check:* breadth-first search over 5,329 positions.

**Solution** (24 keys, shortest possible; 5,329 positions searched): `LLDDR U LURR LDDRRU LL DLU DLL`

### 11.4 · Baggage claim

> The belt only stops when the luggage does.

```
 ---------- 
|   ..> .. |
|$=$=$==$==|
|     @    |
 ---------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · BOT IS AUTO · BOT IS STOP.

1. **Columns 3 and 8 have bedrock under them.** Their crates have to come along the top row, and the one for dot 3 has to be carried in by the bot.
   - *Machine check:* with that removed, an exhaustive search of 712,457 positions finds no solution.
2. **Two crates side by side on the top row never part.** Nothing can push two things at once. Anywhere but a pair of dots, touching crates lose the stage. So a crate the bot carries has to stop against a crate already sitting on the neighbouring dot, or against Claude standing on the belt.
   - *Machine check:* of the 941,446 positions reachable, 239,074 have this property and none of them can still be won.
3. **Work from below.** Claude never needs to set foot on the belt. Everything is in when you push each crate up: anchors just after the bot has passed, riders just as it arrives. The first finished pair is what turns the bot round to carry the other way.
   - *Machine check:* with that removed the stage is still solvable (24 inputs).
4. **Anchor 4, ride 2 into 3; anchor 7, ride 0 into 8.** 24 key presses is the least possible.
   - *Machine check:* breadth-first search over 13,269 positions.

**Solution** (24 keys, shortest possible; 13,269 positions searched): `WL U DLL U DWWWW LLLLL U DRRR UW`

### 11.5 · Gift wrap

> Neither box has a way out. Both need you inside.

```
room 0 (outside)
 ------ 
|  @2 1|
| $ #  |
|      |
 ------ 

room 1 “big” (inside the crate marked 1)
 ---- 
|    |
>  .$|
|    |
 ---- 

room 2 “small” (inside the crate marked 2)
 --- 
|  .|
|   <
|   |
 --- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **Nothing comes back out of a box.** Both boxes wrap both ways. Step out through a door and the seam brings you straight back in at the other side, so their doors only lead in: whatever goes into a box stays in it, Claude included.
   - *Machine check:* checked on every one of the 118,329 possible moves between the 30,249 reachable positions.
2. **So the small box goes into the big one, before Claude does.** A crate posted through a door stops on the doorstep, and neither dot is on a doorstep: each needs a push from inside. Claude can only end up inside both boxes if one is inside the other. The big box is wedged into the corner and never moves, so it is the outer one, and the small box has to be in it before Claude walks in. It is the seams that force this: if the small box wrapped only top to bottom, its east door would lead out, and the two boxes could be done one at a time.
   - *Machine check:* the big box never moves: checked on every one of the 118,329 possible moves between the 30,249 reachable positions; forbidding the small box to go in before Claude does leaves no solution (7,567 positions searched); with the small box wrapping top to bottom only, the stage is solved without it ever entering the big box (32 inputs).
3. **Fill the small box before posting it.** Its door is on its east side. Once the small box is in the big one, that door faces inwards, where nothing from outside can reach it; and the big box's doorstep holds one thing at a time. Post the small box empty, or post the crate into the big box, and the stage is lost.
   - *Machine check:* forbidding the crate to go into the small box before the small box is posted leaves no solution (27,382 positions searched); of the 30,249 positions reachable, 20,490 have the small box posted without the crate and 684 have the crate in the big box, and none of them can still be won.
4. **The crate comes up at column 2, so the small box waits at column 1.** Both boxes sit on the top row and can only slide along it: nobody can get above them. The crate has to come up into that row east of the small box and be pushed west into its door. Column 3 has the wall under it, and a crate brought up at column 4 sits right against the big box, where nobody can get east of it to push it west. So it comes up at column 2, with the small box at column 1. Not in the corner: from there nothing can ever push it east again.
   - *Machine check:* checked on every one of the 118,329 possible moves between the 30,249 reachable positions; with that removed, an exhaustive search of 27,601 positions finds no solution; of the 30,249 positions reachable, 38 have this property and none of them can still be won; of the 30,249 positions reachable, 2,777 have this property and none of them can still be won.
5. **Inside, the big box's own crate is the doorstop.** Claude can only walk into a box that cannot be shoved. The big box has no walls, and the only other thing in it is its own crate, so that crate has to stand right behind the small box, on the side away from its door, whenever Claude steps in. And once Claude is in, nothing in the big box moves again: its dot must already hold the crate or the small box.
   - *Machine check:* checked on every one of the 118,329 possible moves between the 30,249 reachable positions; of the 30,249 positions reachable, 2,106 have this property and none of them can still be won.
6. **Claude has to go through a seam inside the big box.** The box is a ring both ways, three rows by four. To push anything away from an edge, Claude has to stand beyond that edge, on the far side of a seam. Claude comes in behind the small box at the west end of the door row, the crate starts at the east end, and they have to finish side by side, crate west of box, with the dot filled. No solution gets there without Claude crossing a seam.
   - *Machine check:* with that removed, an exhaustive search of 15,335 positions finds no solution.
7. **Load the small box, post it, follow it in.** 50 key presses is the least possible. (Putting the small box on the big box's dot, with the crate parked behind it, takes 51.)
   - *Machine check:* breadth-first search over 29,975 positions; the shortest win with the small box on the big box's dot takes 51 inputs.

**Solution** (50 keys, shortest possible; 29,975 positions searched): `DDRRUU LL DDLLU R DRU DRRUUL L DLLU RRRR R L ULD L URU LUL L LL DLU`

## v12 — TAKEOFF

*All of the above, compounding.*

### 12.0 · The long way round

> The floor is ice, and its east edge is its west edge.

```
 ------- 
|  @    |
|   $   |
|##### #|
|  .# < |
 ------- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · CRATE IS SLIP · BOT IS AUTO · BOT IS STOP.

1. **A pushed crate goes all the way round and stops against the back of whoever pushed it.** Nothing on the top rows stops a slide, and the edges meet. So every push moves the crate exactly one cell: the opposite way.
   - *Machine check:* checked on every one of the 7,835 possible moves between the 1,569 reachable positions.
2. **Only the bot can bring the crate to the dot, and it has to shove it east the turn the crate lands.** You cannot get behind it in the lane: the gap is the only way in, and the crate comes through it first. Shoved west it stops against the wall on the wrong side, where nothing can ever shove it east again; and a crate left standing in the lane is shoved west as soon as the bot comes back from the east.
   - *Machine check:* with no shove by the bot, an exhaustive search of 1,433 positions finds no solution; and of the 1,569 positions reachable, the 193 with the crate standing in the lane off the dot are all lost.
3. **So shift it two cells east, and drop it while the bot stands at the wall beside the gap.** The gap is two cells east of the crate, and each push moves it one. Twelve moves, with the bot arriving just in time.
   - *Machine check:* breadth-first search over 466 positions: 12 is the shortest.

**Solution** (12 keys, shortest possible; 466 positions searched): `RRD L URRD L UR D`

### 12.1 · Work from home

> Restart sends you home, crate and all. Nobody said home stays put.

```
room 0 (outside)
 ------ 
| .    |
|###y##|
| 1   a|
|# bx##|
|###^##|
 ------ 

room 1 (inside the crate marked 1)
 -- 
>@$<
 -- 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · BOT IS AUTO · BOT IS STOP · restart key enabled.

1. **You can never pass gate y: the only way up is to restart into the house once it is up there.** Nothing but you can ever stand on plate b: every cell you would have to push a thing onto it from is a wall, and the bot keeps to its column. So y is open only while you are on b, three steps from the gate, and gates are judged at the start of each turn. The house is a DISK, and DISK IS KEEP: a restart leaves it where it stands and puts you back inside it.
   - *Machine check:* in none of the 850 reachable positions is anything but you on b, or you in gate y; and with no restart made while the house is on the top row, an exhaustive search of 720 positions finds no solution.
2. **The house goes up through y only when the bot shoves it, with the crate on a and you on b.** You cannot push it up yourself: you would have to be in gate x and on b at once. The bot can, but it needs gate x open to leave its pen, which takes the crate on a, since you are on b and the house is what goes up; and once there, the crate stays until a restart.
   - *Machine check:* on every one of the 5,026 possible moves, the house enters gate y only when the bot shoves it with the crate on a and you on b, and the crate leaves a only by a restart; and with the crate kept off a, an exhaustive search of 201 positions finds no solution.
3. **Without a restart, the house can never stand in the bot's column while the crate is on plate a.** To get into the column the house has to be shoved east, from its west side, and where it starts the only cell on that side is the step, reached only out of the west door. That leaves the crate inside, and walking into a door only shoves the house, unless it cannot move. A restart puts you and the crate back inside, wherever the house stands.
   - *Machine check:* no such position occurs anywhere among the 271 reachable positions.
4. **With the crate on a, the way round to b is down through gate x, the gate the crate is holding open for the bot.** You push the crate onto a from the cell west of it, which has walls above and below, so that is where you stand, east of the column. For the bot to carry the house up you must be on b with the house in the column, and you cannot get round there except down through gate x, past the bot that uses the same column. Kept out of gate x, nothing works.
   - *Machine check:* on every one of the 5,026 possible moves, when the crate lands on a you are on the cell west of it or in the house; and with you kept out of gate x, an exhaustive search of 350 positions finds no solution.
5. **Upstairs, the crate can only reach the dot straight out of the house standing in the corner. That is the third restart.** The top row is one cell high, so up there the crate only moves east or west, and you put it out of the house's east door. The bot leaves the house east of the dot, so the house has to go west past the dot, into the corner, and the crate has to come home to it.
   - *Machine check:* on every one of the 5,026 possible moves, the crate lands on the dot only straight out of the house in the corner; and every solution restarts at least three times (allowing only 2 leaves no solution (1,667 positions searched); allowing 3 is enough).
6. **Twenty-four moves.** Three to move the house a cell and get back in, three to put the crate on a, a wait for the bot, seven to go round through the gate, push the house into the column and stand on b, two while the bot carries it up, a restart, five to put the crate out and the house in the corner, a restart, and the shot.
   - *Machine check:* breadth-first search over 718 positions: 24 is the shortest.

**Solution** (24 keys, shortest possible; 718 positions searched): `L R ⟲ RRR W L D LL U R D WW ⟲ RR LLL ⟲ R`

### 12.2 · Passengers only

> The plate is in the crate. The crate has one shove in it.

```
room 0 (outside)
 ------ 
|@    B|
|1    I|
|    A |
|###x##|
|   .  |
 ------ 

room 1 (inside the crate marked 1)
 - 
|a|
> |
 - 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP.

1. **The room-crate goes through the gate with you inside it.** It is the only crate and the target is behind the gate. The gate's plate is inside it, and nothing else can get onto that plate: a word pushed in through the door stops in the doorway beneath it.
   - *Machine check:* checked on every one of the 2,926 possible moves between the 604 reachable positions.
2. **So it has to drive: every solution spells CRATE IS AUTO.** You cannot push a crate you are sitting in. The only other thing that moves it is AUTO, and the words are on the floor.
   - *Machine check:* with that removed, an exhaustive search of 39 positions finds no solution.
3. **Its one shove must leave it in the gate column, pointing along it.** An AUTO thing walks the way it faces and only ever turns right round; it faces the way it was last shoved. One shove is all it has: spent anywhere but the gate column, or facing sideways, it can never go down through the gate.
   - *Machine check:* of the 604 positions reachable, 398 have this property and none of them can still be won.
4. **So it must be switched on first, and drive itself into that column.** It starts at the far west end of its row. Pushing it east would spend the shove.
   - *Machine check:* forbidding the second before the first leaves no solution (95 positions searched).
5. **Sixteen moves.** Six to spell the rule, three to meet it in the gate column, the shove, three to board it on its way back, and three for the drive.
   - *Machine check:* breadth-first search over 534 positions: 16 is the shortest.

**Solution** (16 keys, shortest possible; 534 positions searched): `RDD RR R UU L D U L R U UU`

### 12.3 · Moving day

> Ship the house first. Unpack upstairs.

```
room 0 (outside)
 ------- 
|###.###|
|###y###|
|   A   |
|   D$I |
|      #|
|###x###|
|     1 |
|#a#^   |
 ------- 

room 1 (inside the crate marked 1)
 - 
|b|
>@<
 - 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · WALL IS STOP · DISK IS PUSH · DISK IS KEEP · BOT IS AUTO · BOT IS STOP · restart key enabled.

1. **You can never stand in the lower gate.** Only a weight on the plate opens it, the plate is four steps from the gate, and gates are judged at the start of each turn. Nothing else can reach the plate.
   - *Machine check:* no such position occurs anywhere among the 49,494 reachable positions.
2. **So the bot carries the house up while you hold the plate, and restart takes you to it.** The bot shoves whatever is in its column. The house is KEEP: a restart leaves it upstairs and puts you back inside it.
   - *Machine check:* with that removed, an exhaustive search of 774 positions finds no solution.
3. **It has four shoves, two to reach the bot's column and two for the bot, so it arrives spent.** Shoves by the bot count, and KEEP keeps the count across restarts. With fewer than two left below the gate it can never get through: one more leaves it stuck in the gateway.
   - *Machine check:* of the 49,494 positions reachable, the 445 with the house below the gate and fewer than two shoves left are all lost; and no reachable position has the house upstairs with a shove left.
4. **Spent, the house is a door, and that is what makes upstairs possible.** A spent house is entered instead of shoved: you can walk through it, and a crate pushed into it stays inside until you push it out of the other side. With unlimited shoves there is no solution at all.
   - *Machine check:* with the quota lifted, an exhaustive search of 239,970 positions finds no solution.
5. **The crate goes through the upper gate pushed by the house, with you aboard: so DISK IS AUTO must be spelled.** The upper gate's plate is inside the house. You cannot push the crate while you stand on it, and nothing else can stand on it; the house only moves by itself if DISK IS AUTO.
   - *Machine check:* on every possible move, the crate enters the upper gate only while you are inside the house (49,494 positions); and with no change of rules, an exhaustive search of 23,807 positions finds no solution.
6. **DISK IS AUTO fits in one place, along the top row east of the shaft, and the crate has to wait inside the house while you build it.** AUTO and DISK stand in the shaft, where the crate must go. Nothing can get above AUTO to push it down, and the pocket east of it is sealed by the crate, IS and the wall, so it can only go east along the top row: the sentence ends there. There is no room to bring DISK round with the crate where it stands, and the house is the only place it can wait.
   - *Machine check:* none of the 49,494 reachable positions spells DISK IS AUTO anywhere else; and with the crate kept out of the house, an exhaustive search of 34,890 positions finds no solution.
7. **Sixty-one moves.** Ten to ship the house and follow it, thirty-eight to clear the shaft, park the crate and spell the rule, thirteen to unpack the crate, board and ride.
   - *Machine check:* breadth-first search over 28,532 positions: 61 is the shortest.

**Solution** (61 keys, shortest possible; 28,532 positions searched): `RLL ⟲ LLD L U ⟲ LUU RRR LLLDD RR RU DLLL UURR D RDL ULL DLU LURRR ULD R RURU L L U UU`

### 12.4 · Hot reload

> The passenger takes every step you take.

```
room 0 (outside)
 --------- 
|======= =|
| .===>x1~|
|=======@=|
|==C======|
|=BI @====|
|VI ZK====|
|=       =|
|===     =|
|=====a===|
 --------- 

room 1 “lab” (inside the crate marked 1)
 - 
|a|
| |
 ^ 
```

Rules in force: CLAUDE IS YOU · CRATE IS PUSH · BOT IS AUTO · BOT IS STOP · VOID IS ERASE · restart key enabled.

1. **No Claude can hold the pit plate.** The pen gate wants two plates held: one inside the lab, which only the Claude under the lab can reach, and one at the foot of the pit in the yard. You get into the pit with a DOWN, and every key moves both Claudes: the DOWN takes the one in the lab off his plate, and the UP that puts him back takes you out of the pit. A word has to hold it.
   - *Machine check:* no position with the gate open and a Claude in the pit occurs among the 260,724 reachable positions.
2. **The pit and the corner keep what goes in, so SLIP holds the pit while the void is filled.** Bedrock and words that never move wall in the pit, the corner and both places after CRATE IS: a word pushed into one stays there until a restart, so a wrong sentence (CRATE IS KEEP, CLAUDE IS SLIP) takes its word out of play for the rest of that life. The lab will glide across the void's cell, so the void has to go, and stay gone across a restart: getting aboard spends the lab's one shove, only a restart gives it back, and after that the lab stands between the bot and the void. That takes VOID IS KEEP when you restart, and the corner that ends VOID IS also ends CLAUDE IS. KEEP cannot hold the pit first and reach the corner after, so SLIP is the word in the pit.
   - *Machine check:* no move but a restart takes a word out of the pit, the corner or a place after CRATE IS (all 1,549,344 moves between the 260,724 reachable positions checked); with the void forbidden to go while SLIP is in the pit, an exhaustive search of 64,049 positions finds no solution.
3. **So restart with CLAUDE IS KEEP and VOID IS KEEP standing, from inside the pocket.** The lab goes home to the lane with its shove back. The Claudes stay where they are, one of them still aboard, and the void stays gone. The words go home too, into the mouth of the pocket you started in, and only a Claude inside the pocket can push KEEP back down: be there when you restart.
   - *Machine check:* with every restart from the pocket under CLAUDE IS KEEP and VOID IS KEEP forbidden, an exhaustive search of 36,093 positions finds no solution.
4. **After the restart, KEEP holds the pit and SLIP writes CRATE IS SLIP.** The words are not KEEP, so whatever they spelled went home with them. The lab only glides if crates are SLIP, so CRATE IS SLIP has to be written after a restart, and KEEP is the word left to hold the pit when the bot shoves the lab.
   - *Machine check:* with CRATE IS SLIP forbidden to be written after a restart, no solution in 262,664 positions; with the bot's shove forbidden while KEEP is in the pit, none in 248,093.
5. **After the restart, every DOWN needs an UP.** The lab is back in the lane with its shove, and the Claude inside goes up and down with every UP and DOWN you press. A DOWN from the lab's floor walks him out of its door, and the only way back in is to shove the lab up into the niche again: out of the bot's lane, with its shove spent. Until the bot is out of its pen, he stays aboard.
   - *Machine check:* no solution has him leave the lab after its last restart while the bot is still in its pen (373,015 positions searched).
6. **Eighty-one moves.** Fifty-seven to board the lab, write the KEEP sentences, put SLIP in the pit and send the bot into the void, ending in the pocket; the restart; twenty-three to put KEEP in the pit, write CRATE IS SLIP and watch the launch.
   - *Machine check:* breadth-first search over 103,236 positions: 81 is the shortest.
7. **Every rule set is load-bearing.** Take any one away and the stage cannot be solved: no shove, no restart (or nothing kept by one), one Claude instead of two, no change of rules, no door, no plate, no glide, no refused shove, no bot, no void erased, no trip through the seam.
   - *Machine check:* eleven exhaustive searches, one per rule set, each with that rule set's event forbidden (or, for the second Claude, removed): none finds a solution.

**Solution** (81 keys, shortest possible; 103,236 positions searched): `LDLD RRR LLUU RD LDDRR UU LDLU RU L DRRU DRRU LL DLLUUR D LLU RDR URD U LUU ⟲ DU LDLU RRD RU LL DRU RD LLU L U`

## v∞ — QUEST

*Ships.*

### ∞ · Claude’s Quest

> The interface fell into the level. It never did reset with the rest.

```
room 0 (outside)
 ----------- 
|C'Q  ======|
|===  P   ==|
|===    =1==|
|=== CIY= ==|
|===    = ==|
|======== ==|
|========   |
 ----------- 

room 1 “QUEST” (inside the crate marked 1)
 --- 
|CIY|
|   |
| @ |
|  =|
 -^- 
```

Rules in force: TEXT IS KEEP · restart key enabled.

1. **Read what fell.** The top row of the big room is the title, as words: CLAUDE 'S QUEST, then two empty cells. The crate you start inside is labelled QUEST. The outlined square at the bottom right wants QUEST; the one under you wants CLAUDE. The top row of the little room spells CLAUDE IS YOU, which is why the keys still work.
   - *Machine check:* at the start CLAUDE IS YOU is spelled twice and no sentence mentions QUEST.
2. **QUEST has no rule, so nothing can move it.** A thing with no YOU, PUSH or STOP is a ghost: Claude walks straight through the crate he came out of. The sentence it needs can only be finished in the two empty title cells, QUEST IS ___, and those cells can only be entered from below.
   - *Machine check:* the three title words never move on any of the 14,319,876 possible moves; and with QUEST IS YOU and QUEST IS PUSH both forbidden there is no solution (3,537,292 positions searched).
3. **QUEST IS PUSH is a trap.** The loose word PUSH is right there, and it does fit. But the OUTBOX is round a corner at the bottom of a corridor one cell wide, and — as in stage 4.2 — a pushed crate cannot turn that corner. The room has to walk there itself.
   - *Machine check:* QUEST IS PUSH can be spelled (in 25 inputs), but with QUEST IS YOU forbidden an exhaustive search of 3,571,686 positions finds no solution.
4. **So take IS and YOU from the fallen sentence. It is safe to break.** The copy of CLAUDE IS YOU inside the little room is a full row of three words wall to wall: nothing can ever push any of them. Claude is YOU for the whole stage no matter what happens on the desk.
   - *Machine check:* on every one of the 14,319,876 possible moves between the 4,027,916 reachable positions, the three words inside the little room stay where they are and Claude is YOU afterwards.
5. **YOU can only be pushed west from the top row of the desk — and from the far side.** It lies against bedrock on its east side, so there is nowhere to stand to push it west where it is, nor one row up, nor one row down. Only in the desk's top row is there a cell east of it, (7,1) — and with YOU sitting at (6,1) that cell can be walked to only from the corridor, through the ghost. Having pushed YOU up there from below, Claude is on the wrong side of it.
   - *Machine check:* on every one of the 14,319,876 possible moves: YOU leaves column 6 sideways only from row 1, and while it sits at (6,1) Claude steps onto (7,1) only from (8,1).
6. **The restart key is a way to travel.** The words that fell from the interface never did reset with the rest: restart, and Claude is back on the seat while every word stays where it was pushed. That is the only way to get east of YOU. No solution exists without at least one restart.
   - *Machine check:* allowing only 0 leaves no solution (590,901 positions searched); allowing 1 is enough.
7. **Once the title reads CLAUDE 'S QUEST IS YOU, the room walks when you do.** It moves on every key, so you cannot simply stroll back to its door: it keeps the same distance. The quick way aboard is the restart key again — Claude returns to the seat, the room to the head of the corridor, and the title stays. (There is a slower way with no second restart: walk the room up onto the desk, pin it under the bedrock ceiling and step up into its door from beneath. The shortest such solution is 63 key presses.)
   - *Machine check:* with a single restart allowed the shortest solution is 63 inputs (2,597,777 positions searched).
8. **Riding it: stay off the door, and let the walls hold you.** Inside, Claude moves on the same keys as the room. If he is on the door column when the room goes down, he walks out of the floor. One step west first, and every DOWN after that is a bump for him. The corner block inside stops the second RIGHT from carrying him past the door column, and the last UP moves only him: the room is under bedrock on the OUTBOX.
   - *Machine check:* replayed on the engine: after the second restart, DOWN DOWN without the step west drops Claude out of the bottom of the room and into the corridor beneath it; and forbidding keys that move the room while a wall holds Claude still inside it leaves no solution (3,957,896 positions searched).
9. **Fifty key presses is the least possible.** Two words carried to the title, two restarts, and eight keys to ship.
   - *Machine check:* breadth-first search over 1,356,679 positions.

**Solution** (50 keys, shortest possible; 1,356,679 positions searched): `DD UULLL DLLDDRR U DRU U LL DL UU DRRUL ⟲ DDUULLL DLU ⟲ DL DDD RR U`

## The hidden layer

*Spoilers for the secret ending.* After the game ships, its end card shows `CLAUDE 'S QUEST ☐ ☐`: the title screen still has two empty cells. Air Mail, first below, is the chain of moves across the world that fills them. Filled, the title reads QUEST IS YOU and the crate that holds the game walks; the stages after the chain are the rooms it can then open.

### Air Mail — filling the title

> Air Mail is the chain that fills the title. Four words sit in plain sight in v7 SLIP, v8 QUOTA and v9 UNSUPERVISED, and none of them can simply be carried: IS has one shove (429 after that), YOU slides on ice with no brakes, and TEXT walks only while someone watches. The doors of v8, the lobby and v7 line up into one rail that ends in the title’s empty cells. Spell TEXT IS SLIP upright around IS in v8, and one shove sends IS sliding through five rooms into the socket, while YOU, parked on v7’s plate, holds the gate open for it from a room Claude is not in. Then fire YOU home along the same rail. CLAUDE ’S QUEST IS YOU, and the crate that holds the whole game walks.

Air Mail is not a stage. It is played in the world the game itself is played in: from the title spawn, once the game has shipped, through the lobby and the rooms of v7, v8 and v9. Its machine checks run on the same engine, in the real world built from every stage. Each either searches every position Claude can reach while staying in the rooms named (from a position the chain really reaches), or replays the chain itself. The claims are in `gen/worlds/w13m.js`, the checks in `gen/meta.js`; `node gen/meta.js` re-runs them.

**The title screen**

```
 ------------- 
|             |
| C'Q  @1     |
| =====       |
|  #          |
|  #          |
|  #          |
|  #          |
|  #          |
|             |
 ------------- 
```

Claude (`@`) at the spawn, (6,1). `1` is the QUEST crate; inside it, the lobby has its door in its west wall on row 3, and the crates of v7, v8 and v9 stand on lobby (1,3), (3,3), (5,3). Words: `C` CLAUDE, `'` 'S, `Q` QUEST. Menu (`#`, solid): 0.1 CONTINUE (2,3) · 0.2 LOAD GAME (2,4) · 0.3 OPTIONS (2,5) · 0.4 CREDITS (2,6) · 0.5 QUIT (2,7). Rules in force: CLAUDE IS YOU · QUEST IS STOP · LEVEL IS STOP.

**v7 SLIP**

```
 --------- 
| ##   #  |
>   Y  Z x<
| #   a # |
|     =   |
|#        |
 ----^---- 
```

Inside the crate at lobby (1,3). Words: `Y` YOU, `Z` SLIP. Stage markers (`#`, solid): 7.0 (1,0) · 7.1 (2,0) · 7.2 (6,0) · 7.3 (1,2) · 7.4 (7,2) · 7.5 (0,4). Rules in force: CLAUDE IS YOU · TEXT IS SLIP · LEVEL IS STOP.

**v8 QUOTA**

```
 --------- 
|         <
>      I  |
|         |
|#=#=#=#=#|
|         |
 ----^---- 
```

Inside the crate at lobby (3,3). Words: `I` IS. Stage markers (`#`, solid): 8.0 (0,3) · 8.1 (2,3) · 8.2 (4,3) · 8.3 (6,3) · 8.4 (8,3). Rules in force: CLAUDE IS YOU · LEVEL IS STOP · IS can be shoved once.

**v9 UNSUPERVISED**

```
 --------- 
|=====T===|
>         |
|===== ===|
|##=#=#=##|
|         |
 ----^---- 
```

Inside the crate at lobby (5,3). Words: `T` TEXT. Stage markers (`#`, solid): 9.0 (0,3) · 9.1 (1,3) · 9.2 (3,3) · 9.3 (5,3) · 9.4 (7,3) · 9.5 (8,3). Rules in force: CLAUDE IS YOU · TEXT IS AUTO · LEVEL IS STOP · TEXT starts facing down.

1. **Seven words live outside the stages, and IS can be shoved only once.** Count every word tile that is not inside a stage: CLAUDE, ’S and QUEST on the title; YOU and SLIP in v7; IS in v8; TEXT in v9. Stages never use these words, and nothing gets out of a sealed stage. IS carries a 1: one shove, and the second one gets a 429.
   - *Machine check:* in the built world, the word tiles outside the sealed stages are CLAUDE title (1,1), 'S title (2,1), QUEST title (3,1), YOU v7 (3,1), SLIP v7 (6,1), IS v8 (6,1), TEXT v9 (5,0); replayed on the engine, IS shoved west from (7,1) before TEXT arrives moves one cell, to (5,1), with no shove left, and the next shove is refused.
2. **A word gets into the socket only by moving west from (6,1), and a word on (4,1) never leaves. The first word to slide in stops on (4,1), against QUEST: so IS must come first, and YOU second.** The empty cells (4,1) and (5,1) have the bedrock shelf below and the top of the screen above, and QUEST, which cannot move, closes them from the west. A word on (4,1) cannot be pushed out in any direction: there is nowhere to stand to push it. The sentence needs IS on (4,1) and YOU on (5,1).
   - *Machine check:* in the built world, bedrock lies under (4,1) and (5,1), and the title has no doors; on every one of the 238,438 moves from the 63,883 positions reachable in the title, the lobby and v7 just after the shot (IS on title (4,1), YOU on plate a, Claude at v7 (8,1)), CLAUDE, 'S and QUEST never move, IS never leaves (4,1), and every word that enters (4,1) or (5,1) is moving west; 57,155 of the 63,883 positions reachable in the title, the lobby and v7 just after the shot (IS on title (4,1), YOU on plate a, Claude at v7 (8,1)) have YOU in the socket on (5,1); on every one of the 175,171 moves from the 45,187 positions reachable in the title after the chain (QUEST IS YOU; Claude stays on the title), CLAUDE 'S QUEST IS YOU never moves; replayed on the engine, YOU knocked west along v7’s row 1 before IS flies slides onto the title and stops on (4,1), against QUEST.
3. **IS cannot be shoved out of v8 without a slide: it has one shove. So it has to slide, from v8 all the way to (4,1), in one go.** A shoved word moves one cell unless it is SLIP, and a glide is part of the shove that started it. Without a slide, the one shove moves IS one cell, and it stays in v8. With one, a single shove can carry it through every room on its way.
   - *Machine check:* none of the 15,035 positions reachable in v8 just after SLIP arrives, TEXT still in v9 (Claude stays in v8) has IS outside v8; replayed on the engine, the shot, one input, takes IS from v8 (6,1) to title (4,1) and spends its one shove.
4. **The rail: v8’s row 1, the lobby, v7’s row 1, the lobby again, the title. A word sliding west along it stops in the socket; pushed any other way, IS stays in v8.** v8’s west door is on row 1 and opens onto lobby (2,3). v7’s crate stands on the same lobby row and has doors on both sides on row 1. The lobby’s own door is on row 3 too, and leaving the lobby lands on the title at (6,1), beside the crate. So a word sliding west out of v8’s row 1 crosses v7 and comes out on the title.
   - *Machine check:* in the built world, v8’s west door and both of v7’s side doors are on row 1, and the crates of v7 and v8 stand on lobby row 3, the row of the lobby’s door; replayed on the engine, in the shot IS passes through v8, lobby, v7, lobby, title; on every one of the 325,469 moves from the 102,787 positions reachable in v8 just after TEXT is posted in, Claude entering by the east door (Claude stays in v8), IS leaves v8 only when Claude on (7,1) shoves it west.
5. **IS slides only if TEXT IS SLIP stands in v8 when the turn starts, and the shove that breaks the sentence still slides all the way.** IS is TEXT, so TEXT IS SLIP spelled in v8 makes it slippery there. Rules are read once, at the start of the turn: pulling IS out of its own sentence breaks the sentence only from the next turn on, and the slide belongs to this one.
   - *Machine check:* replayed on the engine, TEXT IS SLIP stands in v8 when the shot starts and is gone when it ends, and IS still slides to title (4,1); replayed on the engine, the same shove from (7,1) before TEXT arrives moves IS one cell only.
6. **So the sentence stands upright around IS: TEXT on (6,0), IS on (6,1), SLIP on (6,2), and the shot is fired from (7,1).** IS cannot be shoved before the shot (it has one shove), so the sentence passes through (6,1). Read left to right it would need TEXT on (5,1), in the way of the rail, and SLIP on (7,1), where the shooter has to stand. Top to bottom it fits.
   - *Machine check:* on every one of the 325,469 moves from the 102,787 positions reachable in v8 just after TEXT is posted in, Claude entering by the east door (Claude stays in v8), IS leaves v8 only with TEXT on (6,0) and SLIP on (6,2), shoved west from (7,1); 15,320 of the 102,787 positions reachable in v8 just after TEXT is posted in, Claude entering by the east door (Claude stays in v8) have IS gone from v8.
7. **In v8 a word in row 0 or row 2 never comes back to row 1. SLIP must come in by the west door, onto row 1, and go down and east to (6,2); TEXT has to end in row 0, and the east door, on row 0, delivers it there.** Nobody can stand above row 0, and row 3 is bedrock and stage markers from wall to wall, so nobody stands below row 2 either: a word in row 0 or 2 can be pushed along its row, never back into row 1. The west door is the only door onto row 1; the floor door leads only to the floor, below row 3.
   - *Machine check:* in the built world, row 3 of v8 is bedrock and markers from wall to wall; its west door is on row 1, its east door on row 0; all 17 positions reachable in v8 entered by its floor door, no word pushed or carried off (Claude stays in v8) have Claude on the floor, row 4; on every one of the 47,662 moves from the 15,035 positions reachable in v8 just after SLIP arrives, TEXT still in v9 (Claude stays in v8), no word in v8 moves from row 0 or 2 into row 1; on every one of the 325,469 moves from the 102,787 positions reachable in v8 just after TEXT is posted in, Claude entering by the east door (Claude stays in v8), no word in v8 moves from row 0 or 2 into row 1.
8. **Gate x, on v7’s east door, is on the rail: plate a must be held down while IS is fired from v8, and YOU is the only word left to hold it.** A gate is judged at the start of the turn, wherever Claude is. TEXT and SLIP are in the sentence and IS is the shot, so the plate-holder must be YOU. With the plate empty, IS stops spent on lobby (2,3), against the shut gate.
   - *Machine check:* in the built world, gate x has one plate, a, at v7 (5,2); replayed on the engine, when the shot starts, Claude is in v8, YOU is on plate a and gate x is open; replayed on the engine, shot with the plate empty (YOU knocked west first), IS stops spent on lobby (2,3).
9. **YOU has no brakes. It stops on plate a only by sliding down column 5, after stopping on (5,1) against something on (6,1). With no other word in v7, YOU never reaches the plate.** In v7 TEXT IS SLIP, so every word slides until something stops it. Plate a has bedrock under it, so a word sliding down column 5 stops on it. To be knocked down from (5,1), YOU must first come to rest there, which takes a brake on (6,1): SLIP, where it stands.
   - *Machine check:* none of the 684 positions reachable in v7 with SLIP taken out (Claude enters by its floor or west door and stays in v7) has YOU on plate a (5,2); on every one of the 14,048 moves from the 4,555 positions reachable in v7 entered by its west door, words as installed (Claude stays in v7), YOU arrives on plate a only knocked down from (5,1); on every one of the 14,048 moves from the 4,555 positions reachable in v7 entered by its west door, words as installed (Claude stays in v7), YOU comes to rest on (5,1) only against SLIP on (6,1).
10. **So in v7: YOU east, YOU down onto the plate, and then SLIP east. It slides through the open gate and delivers itself to v8’s row 1.** SLIP can get to v8 only through the east door while the gate is open, that is, while YOU holds the plate. Knocked east then, it crosses lobby (2,3), enters v8 by its west door, and stops against IS on (5,1): in row 1, where it is needed.
   - *Machine check:* on every one of the 14,048 moves from the 4,555 positions reachable in v7 entered by its west door, words as installed (Claude stays in v7), SLIP gets from v7 to v8 only while YOU is on plate a; replayed on the engine, leg 3 is one input: SLIP slides from v7 (6,1) across the lobby to v8 (5,1), against IS.
11. **TEXT walks only while Claude is in v9, and from the floor it can never leave its shaft. From the corridor it can be let past and shoved west, and then it walks itself out onto lobby (4,3), where it stops.** TEXT IS AUTO is a rule of v9 alone, and AUTO things act only in the room Claude is in. From the floor door nothing reaches the shaft. In the corridor: stand on the crossing (5,1) while TEXT is above or below, step on to (6,1), and it comes down into (5,1) behind you; shove it west and it keeps walking, out of the west door. In the lobby it is not AUTO.
   - *Machine check:* none of the 69 positions reachable in v9 entered by its floor door (Claude stays in v9) has TEXT out of its shaft (column 5); in the built world, TEXT IS AUTO holds in v9 and not in the lobby; replayed on the engine, after leg 7 and five steps west, TEXT has walked out onto lobby (4,3), with Claude still in the corridor; on every one of the 951 moves from the 294 positions reachable in v9 and the lobby, from TEXT stopped on lobby (4,3) with Claude in the corridor, TEXT on lobby (4,3) stays put for as long as Claude stays in v9, waiting included.
12. **Nothing can stand east of TEXT on lobby (4,3): that cell is v9’s crate. The one push west is Claude’s own exit from v9, and it posts TEXT into v8’s east door.** Leaving a room is a step like any other, and it shoves what it lands on. Claude’s exit from v9 lands on (4,3) and shoves TEXT west into v8’s crate, whose east door faces it: TEXT arrives in v8 at (8,0), already in row 0.
   - *Machine check:* in the built world, v9’s crate stands on lobby (5,3); on every one of the 951 moves from the 294 positions reachable in v9 and the lobby, from TEXT stopped on lobby (4,3) with Claude in the corridor, TEXT leaves lobby (4,3) only when Claude walks out of v9 onto it, and it lands on v8 (8,0); 274 of the 294 positions reachable in v9 and the lobby, from TEXT stopped on lobby (4,3) with Claude in the corridor have TEXT on v8 (8,0).
13. **Two pushes west put TEXT on (6,0). Column 6 now reads TEXT IS SLIP and cuts the room in two, and the shooter’s cell (7,1) is on the east side, the side TEXT came in by.** With TEXT, IS and SLIP stacked in column 6 and a marker under them in row 3, nobody crosses from the west half of v8 to the east half without breaking the sentence. The shot is fired by coming in at the east door, as TEXT did.
   - *Machine check:* replayed on the engine, after leg 9 TEXT is on (6,0) and TEXT IS SLIP is spelled in v8; none of the 55 positions reachable in v8 entered by its west door with TEXT IS SLIP standing in column 6 (moves that break it left out; Claude stays in v8) has Claude on (7,1).
14. **After the shot YOU is still on the plate, so v7’s east door is still open. Two stage markers are YOU’s brakes back to row 1, and from there it is fired west along the rail, onto the title against IS.** Knocked west off the plate, YOU slides along row 2 and stops on (2,2) against the marker of 7.3; knocked up, it stops on (2,1) under the marker of 7.1; knocked west from (3,1), it slides out of v7, across the lobby and onto the title, and stops on (5,1) against IS. Shift+R in v7 would put YOU back on (3,1) at once, but v7, v8 and v9 ship as one bundle: it sends IS home from the socket too.
   - *Machine check:* in the built world, the markers of 7.3 and 7.1 stand on v7 (1,2) and (2,0); replayed on the engine, when leg 11 starts, YOU is on plate a and gate x is open; replayed on the engine, four inputs into leg 12, YOU is on (2,2); replayed on the engine, five more, it is on (2,1); replayed on the engine, at the end of the leg it is on title (5,1), beside IS; replayed on the engine, Shift+R in v7 when leg 12 starts puts YOU back on v7 (3,1), and IS back on v8 (6,1) with its shove.
15. **CLAUDE ’S QUEST IS YOU reads as QUEST IS YOU: the crate that holds the whole game is YOU, and walks with the arrows.** ’S is glue, not a word the rules read, so the title spells QUEST IS YOU. The QUEST crate, with the lobby and every room of the game inside it, moves with every arrow, and with the socket full no walk on the title can break the sentence.
   - *Machine check:* replayed on the engine, after all 72 inputs the title spells QUEST IS YOU and nothing else; replayed on the engine, one more DOWN moves Claude to (6,2) and the QUEST crate to (7,2); all 45,187 positions reachable in the title after the chain (QUEST IS YOU; Claude stays on the title) have QUEST IS YOU.

The same run checks what keeps the chain working, and that the rest of the game cannot break it:

- **Census: outside the sealed stages the only words are CLAUDE 'S QUEST on the title, YOU and SLIP in v7, IS in v8 and TEXT in v9.** *Machine check:* in the built world, the word tiles outside the sealed stages are CLAUDE title (1,1), 'S title (2,1), QUEST title (3,1), YOU v7 (3,1), SLIP v7 (6,1), IS v8 (6,1), TEXT v9 (5,0).
- **The rail lines up: the lobby door is on the row of the v7…v12 crates; v7 has west and east doors on row 1, v8 a west door on row 1 and an east door on row 0, v9 a west door on row 1.** *Machine check:* in the built world, the lobby door is on row 3 and the v7…v12 crates stand on rows 3,3,3,3,3,3; in the built world, v7 doors west 1 / east 1, v8 west 1 / east 0, v9 west 1; in the built world, the lobby lets out on title (6,1), beside the QUEST crate at (7,1).
- **Campaign: every stage marker in every version room can be knocked from its floor door without pushing a word.** *Machine check:* from each floor door, with no word pushed or carried off, Claude reaches 41, 41, 41, 40, 40, 39, 32, 9, 9, 39, 39, 40 cells of v1…v12, and stands beside every one of their 62 markers.
- **From the floor, TEXT never leaves its shaft.** *Machine check:* none of the 69 positions reachable in v9 entered by its floor door (Claude stays in v9) has TEXT outside column 5.
- **With no brake word, YOU never reaches plate a.** *Machine check:* none of the 684 positions reachable in v7 with SLIP taken out (Claude enters by its floor or west door and stays in v7) has YOU on plate a (5,2).
- **The chain: played from the title spawn, it ends with QUEST IS YOU on the title, and one more input walks the crate.** *Machine check:* replayed on the engine, the 72 inputs end with IS on title (4,1) and YOU on title (5,1), and the title reads QUEST IS YOU; replayed on the engine, one more DOWN moves Claude to title (6,2) and the QUEST crate to title (7,2).
- **After the chain, the walking crate can knock every menu slot on the title, and no walk breaks the sentence; the same holds with a sixth menu entry (0.0).** *Machine check:* the crate can knock 0.1 0.2 0.3 0.4 0.5 of the menu 0.1 0.2 0.3 0.4 0.5; all 45,187 positions reachable in the title after the chain (QUEST IS YOU; Claude stays on the title) have QUEST IS YOU; with a stand-in 0.0 (six entries), the crate can knock 0.0 0.1 0.2 0.3 0.4 0.5 of 0.0 0.1 0.2 0.3 0.4 0.5 over 38,709 title positions.
- **The order trap can be undone: one Shift+R in v7, v8 or v9 sends YOU, SLIP, IS and TEXT home, IS with its shove, and the chain finishes from v7’s west door. Shift+R in the lobby and on the title is not enough.** *Machine check:* replayed on the engine, knocking YOU west before IS flies parks it on title (4,1), and IS, shot with the plate empty, stops spent on lobby (2,3); replayed on the engine, Shift+R in the lobby and on the title leaves SLIP in v8, and YOU knocked east jams at v7 (7,1); replayed on the engine, one Shift+R in v8 puts YOU, SLIP, IS and TEXT back as installed, IS with its shove; DLLLUR walks out by the floor door and into v7’s west door, and legs 2 to 13 then end with QUEST IS YOU.
- **IS fired with plate a empty is undone the same way. Shift+R in the lobby brings IS home with its shove and TEXT IS SLIP stands again, but YOU never gets back onto the plate; one Shift+R in v7, v8 or v9 does it.** *Machine check:* replayed on the engine, YOU knocked east off the plate stops on v7 (6,2), and IS fired then stops spent on lobby (2,3); replayed on the engine, Shift+R in the lobby puts IS back on v8 (6,1) with its shove, and TEXT IS SLIP stands again; none of the 2,005 positions reachable in the lobby and v7 after that, TEXT, IS and SLIP in v8 (Claude stays in the lobby and v7) has YOU on plate a (5,2); replayed on the engine, one Shift+R in v7 then puts the four words back as installed, and LLLLUU and legs 2 to 13 end with QUEST IS YOU.
- **The v9 recipe works from all five phases of TEXT's bob, with at most one wait, and posts TEXT into v8 (8,0).** *Machine check:* replayed on the engine, from each of the five phases of the bob ((5,0) facing d: RRRRRRL; (5,1) facing d: RRRRWRRL; (5,2) facing d: RRRRRRL; (5,1) facing u: RRRRWRRL; (5,0) facing u: RRRRRRL), the recipe and six steps west post TEXT into v8 (8,0) with Claude on lobby (4,3).
- **Backstop: v7, v8 and v9 ship as one bundle. One Shift+R in any of them sends YOU, SLIP, IS and TEXT home with their shoves and facings, from the trap, after the shot and at the end of the chain, and sets nothing down on Claude. After the shot it takes IS out of the socket along with YOU, so it is no shortcut to row 1.** *Machine check:* replayed on the engine, from the trap, just after the shot, Claude back in v7 after the shot, the end of the chain, reinstalling any one of v7, v8, v9 puts the four words back as installed, and no thing shares Claude’s cell.

**Solution** (72 keys from the title spawn, with the four words where they were installed; replayed on the engine): `RR RRRURRD R RRRR RRRRURDLDR UURRRRR RRRRRRL LLLLLL LL DL LLLLLLLL LLDLLDLLURUL LLLL`

- `RR` From the title spawn (6,1), into the QUEST crate: lobby (0,3). The lobby’s door is on row 3, the row of the version crates. Then into v7’s west door, at (0,1).
- `RRRURRD` v7, where TEXT IS SLIP: every word slides. To (2,1), and knock YOU east: it slides and stops on (5,1) against SLIP. Round by (3,0), (4,0), (5,0), and knock YOU down: it slides onto plate a (5,2) and stops on the bedrock under it. Gate x, on the east door, opens.
- `R` Knock SLIP east from (6,1). It slides through the open gate, out of v7’s east door onto lobby (2,3), into v8’s west door and along v8’s row 1, and stops on (5,1) against IS. One key, three rooms.
- `RRRR` Follow it: v7 (7,1), (8,1), out onto lobby (2,3), and into v8’s west door at (0,1).
- `RRRRURDLDR` v8, where nothing slides yet. To (4,1), round by (4,0) to (5,0), and push SLIP down to (5,2). Round by (4,1) to (4,2), and push SLIP east to (6,2), under IS.
- `UURRRRR` Up to (5,0) and east along row 0, the row TEXT will come in by, out of v8’s east door onto lobby (4,3), and straight on into v9’s west door: the corridor, at (0,1).
- `RRRRRRL` v9, where TEXT IS AUTO: it walks only while Claude is in the room. Walk to (4,1). Step onto the crossing (5,1) while TEXT is above or below it: TEXT is pinned in its shaft. Step on to (6,1), and TEXT drops into (5,1) behind you. Shove it west, and it keeps walking west by itself. Where TEXT is in its bob depends on how long you have spent in v9 before: if TEXT is on (5,1) when you reach (4,1), wait once (Space) before stepping on. From the phase it is installed in, no wait is needed.
- `LLLLLL` Follow it out. TEXT walks out of the west door onto lobby (4,3) and stops: nobody watches the lobby. Your own exit lands on (4,3) and shoves it west into v8’s crate, whose east door faces it. TEXT is posted into v8 at (8,0).
- `LL` Into v8 by its east door: the entry step shoves TEXT to (7,0), the next one to (6,0). Column 6 reads TEXT IS SLIP, top to bottom.
- `DL` Down to (7,1) and shove IS west. Rules are read at the start of the turn, so IS slides the whole way although the shove breaks its own sentence: along v8’s row 1, out of the west door, through v7 and the gate YOU is holding open, out of v7, across the lobby and out of its door onto the title. It stops against QUEST at (4,1), its one shove spent.
- `LLLLLLLL` Back along v8’s row 1, out onto lobby (2,3), and into v7’s east door, which is still open because YOU is still on the plate: v7 (8,1).
- `LLDLLDLLURUL` To (6,2), and knock YOU west off the plate: it stops on (2,2) against marker 7.3. Round to (2,3) and knock it up: it stops on (2,1) under marker 7.1. Round to (3,1) and knock it west: out of v7, across the lobby, onto the title, where it stops on (5,1) against IS. The title reads CLAUDE ’S QUEST IS YOU.
- `LLLL` Walk out after it: v7 (0,1), lobby (0,3), title (6,1). QUEST IS YOU: one more arrow and the crate that holds the whole game walks with you.

If YOU goes home before IS flies, it parks on the title at (4,1) and gate x shuts behind it; IS, shot later, stops spent in the lobby. v7, v8 and v9 ship as one bundle: one Shift+R in any of them (or R pressed twice) sends YOU, SLIP, IS and TEXT home, IS with its shove back, and the chain starts again from v7’s west door. Shift+R in the lobby and on the title is not enough.

### v0 — TITLE · *Is you.*

### 0.1 · CONTINUE

> Gates open for passengers only.

```
room 0 (outside)
 ------- 
|    ===|
|1== ===|
|x x    |
|= ==== |
| @     |
 ------- 

room 1 “CLAUDE’S QUEST” (inside the crate marked 1)
 - 
|a<
 - 
```

Rules in force: QUEST IS YOU · CLAUDE IS AUTO · CLAUDE IS STOP.

1. **The gates are open exactly on the turns that begin with Claude inside you.** There is no plate on the board: the one plate is inside you, and you can’t stand inside yourself. Claude is STOP, so he holds it down while he stands on it. A gate is judged at the start of the turn.
   - *Machine check:* no such position occurs anywhere among the 396 reachable positions.
2. **He walks into your door only from the east, so before you can catch him you have to get past him — and the only way past is up the shaft under the seat.** Your one door is on your east side; walking east he bumps into your back and turns round. You can reach his lane only down the shaft at its east end — the seat, between its two shut gates, is no way in — so you arrive east of him, and in a lane one square wide neither of you can pass the other.
   - *Machine check:* forbidding the second before the first leaves no solution (164 positions searched).
3. **But don’t carry him up that shaft: put on the seat, he walks straight out through the east gate, and the stage is lost.** While he rides both gates are open, so the square beyond your door, the east gate, is free: he steps out into it and walks on into the middle lane. You can only get back into the middle lane at its east end (the top lane hangs off its other end), east of him again, and this time there is nowhere to step aside.
   - *Machine check:* stepping onto the seat with him aboard always puts him in the east gate (every possible move checked), and every reachable position with him there is lost.
4. **He can only step onto the seat out of your door as you come down into the west gate, so his last ride starts in the top-left corner.** Your door faces east, so he always steps out eastward: to put him on the seat you have to be in the west gate with him aboard. From the seat you can’t get there with him still aboard (step 3), so you come down the corner shaft with bedrock covering your door — and he can’t walk into you in a shaft, so he got in at the corner, walking west along the top lane.
   - *Machine check:* he reaches the seat only out of you as you step down into the west gate (every possible move checked); with boarding in the corner removed, no solution is left.
5. **He changes lane only inside you, and you can only carry him where something covers your door: he rides three times, once from each lane.** He walks only east and west, and steps out whenever the square east of you is free. Apart from the one under the seat (step 3), the shafts that keep your door covered are the east one (the edge of the room), the one at the west end of the middle lane (bedrock all down its east side) and the corner one. Between rides, walk west: he steps out behind you, follows, and walks into your door when you stop.
   - *Machine check:* he changes lane only inside you, and after any move he is still aboard exactly when bedrock or the edge of the room is east of you (both checked on every one of the 1,970 possible moves); with no boarding in the middle lane no solution is left; allowing only 2 leaves no solution (949 positions searched); allowing 3 is enough.
6. **Then you can leave him: when you step onto your mark he is already on the seat, between two shut gates.** Once he is out of you nothing holds the plate down, so both gates shut and stay shut. He walks into one, turns round, walks into the other: he stays put while you climb back to your mark.
   - *Machine check:* checked on every one of the 1,970 possible moves between the 396 reachable positions.
7. **Shortest: 41 inputs.** Eleven down to his lane, twelve to get past him and catch him, fifteen for three rides with walks west in between, and three steps up to your mark.
   - *Machine check:* breadth-first search over 394 positions.

**Solution** (41 keys, shortest possible; 394 positions searched): `U RRRDDRRRDD LLLLL UDD RRRR RUU LLL D UU LLL U DD UUR`

### 0.2 · LOAD GAME

> Save slot 1 of 1.

```
room 0 (outside)
 -------- 
| 1    QC|
|  = x=II|
|~a = ~K |
|=== ==~=|
|        |
 -------- 

room 1 “CLAUDE’S QUEST” (inside the crate marked 1)
 - 
|@<
 - 
```

Rules in force: QUEST IS YOU · CLAUDE IS AUTO · CLAUDE IS STOP · VOID IS ERASE · VOID IS KEEP · restart key enabled.

1. **While the save is yours, a hole is the end of you.** KEEP starts under QUEST. A load puts back everything that is not KEEP and leaves alone everything that is, so a QUEST that is KEEP and gone stays gone. VOID IS KEEP as well: a filled hole stays filled.
   - *Machine check:* of the 1,794 positions reachable, 24 have this property and none of them can still be won.
2. **So the hole at the end of Claude’s lane is Claude’s to fill, and it is filled before you ever get into the gate.** Only something standing on the plate opens the gate, and you cannot stand on the plate and in the gate at once. Let out into the lane, Claude crosses the plate once on the way to the hole: one open turn, and you are five steps from the gate. A load brings Claude back.
   - *Machine check:* forbidding the second before the first leaves no solution (142 positions searched).
3. **Claude only ever gets past the gate by a load, and has to, before the hole on KEEP’s doorstep can be filled.** Only Claude, out in the lane, can hold the plate down while you go through, and from the lane Claude walks nowhere else; carry Claude through and nothing is on the plate. But while the save is yours a load puts Claude inside you wherever you are: get into the gate while Claude holds the plate, and load. The doorstep hole stands between you and KEEP.
   - *Machine check:* no move but a load takes Claude past the gate (checked on every move between reachable positions), and forbidding that before the doorstep hole is filled leaves no solution.
4. **The hole under the lid is yours to fill, and only with the save handed to Claude.** The shaft runs north–south, so Claude never reaches it. To get onto it you push KEEP east, under CLAUDE: CLAUDE IS KEEP, and QUEST IS KEEP is broken. Now a load puts you back on your mark, and leaves Claude exactly as Claude is.
   - *Machine check:* checked on every one of the 10,500 possible moves between the 1,794 reachable positions.
5. **Once Claude is down in the bottom row, the only way back to your side is a load.** Nobody is left to hold the plate for you. Go down with the save Claude’s, let Claude out, and load while Claude is on the seat.
   - *Machine check:* checked on every one of the 10,500 possible moves between the 1,794 reachable positions.
6. **Six loads, and two of them fetch Claude past the gate.** Claude back from the lane hole; Claude fetched past the gate; you back from the shaft hole; Claude back from the doorstep hole (that load can come first, and then Claude rides home inside you when you fall); Claude fetched past the gate again; you home. The load that brings you back from the shaft sends you to your side of the gate, so Claude has to be parked and fetched a second time.
   - *Machine check:* loads: allowing only 5 leaves no solution (4,372 positions searched); allowing 6 is enough; loads that take Claude past the gate: allowing only 1 leaves no solution (1,586 positions searched); allowing 2 is enough.
7. **Shortest: 37 inputs.** Six loads, two parkings in the lane, two trips through the gate, one fall and one ride down.
   - *Machine check:* breadth-first search over 1,118 positions.

**Solution** (37 keys, shortest possible; 1,118 positions searched): `DD U W ⟲ D UU RRDR ⟲ D RR D ⟲ D ⟲ DUU RRDRDR ⟲ R DD UWW ⟲`

### 0.3 · OPTIONS

> Settings are stored locally.

```
room 0 (outside)
 --------- 
|  #  1 @ |
 --------- 

room 1 “CLAUDE’S QUEST” (inside the crate marked 1)
 ----- 
|QI   |
|     |
>   N <
| WIS |
|CIY  |
 ----- 
```

Rules in force: QUEST IS YOU.

1. **At first he can only get in while you cannot move: walk into the corridor wall and keep walking, and he catches up with your door.** The settings are on your floor, and only he can reach them. You both move with the arrows, so the gap between you only closes when one of you is stopped. You move first, and his way into you is your east door.
   - *Machine check:* checked on every one of the 312,393 possible moves between the 98,294 reachable positions.
2. **He has to come out of your west door, and to reach opposite ends you have to move apart: QUEST IS ANTI.** He ends west of you, so your east door is no use. While you both move with the arrows you only drift apart when one of you is stopped; with your controls inverted, every press moves you apart.
   - *Machine check:* every solution turns QUEST IS ANTI on, and every solution has him leave by your west door.
3. **Walls go off before controls are inverted: ANTI has to be pushed up its own column, from the square STOP is standing on.** ANTI starts in your door row and its slot is two rows up. To push it up he must stand below it: in columns 1 and 2 that is W or IS, which never move, and up columns 0 and 4 it is pinned against your walls. In its own column he has to stand where STOP is: STOP moves first, and WALL IS STOP breaks.
   - *Machine check:* forbidding either before QUEST IS ANTI leaves no solution: every solution pushes ANTI up out of its first square, and switches walls off, before inverting controls.
4. **Shortest: 33 inputs.** In, walls off, ANTI on, out of the back door.
   - *Machine check:* breadth-first search over 43,048 positions.

**Solution** (33 keys, shortest possible; 43,048 positions searched): `LL L L L D UULL DR URRDD L U RU L DL U D LLL LLLL`

### 0.4 · CREDITS

> The credits roll. Nobody can stop them; you can give one a lift.

```
room 0 (outside)
 ------ 
|= = ==|
|=C= ==|
|= = ==|
|=@= ==|
|= I  1|
|= = ==|
|= =P==|
|= = ==|
 ------ 

room 1 “CLAUDE’S QUEST” (inside the crate marked 1)
 v 
| |
 ^ 
```

Rules in force: QUEST IS YOU · TEXT IS AUTO.

1. **Nothing can shove a credit, and the sentence never stays.** Every word has a quota of 0: you cannot shove one, and neither can another word — a credit that is blocked turns round. CLAUDE and PUSH scroll up their columns and round the wrap; IS shuttles along the reading row. CLAUDE IS PUSH holds only on a beat when the three are in line, and the next beat always moves one of them on.
   - *Machine check:* all three words start with quota 0 and the sentence is not spelled at the start; it is never spelled on two beats running — checked on every one of the 8,195,920 possible moves between the 1,639,254 reachable positions.
2. **Left alone, the credits never line up.** Press wait for ever and CLAUDE IS PUSH is never spelled: the three fall into a short cycle that never puts them in line. You have to change its timing.
   - *Machine check:* pressing only wait, the 21 positions that can occur never spell it.
3. **Claude must ride inside you, shoved in by a credit and out by a credit.** He starts in CLAUDE’s column; his seat is in PUSH’s. He is a ghost except on a beat when the sentence holds, and then only a shove moves him, one cell. On foot he would need five shoves, each on its own beat of the sentence. Carried, he needs two, and neither can come from you: CLAUDE, walking up, can shove him into your bottom door, and PUSH, walking up into you, can shove him out of your top onto the seat.
   - *Machine check:* with Claude never passing your doors there is no solution (771,433 positions searched); allowing only 1 leaves no solution (385,568 positions searched); allowing 2 is enough; every time he passes a door, a walking credit has shoved him (checked on every one of the 8,195,920 possible moves between the 1,639,254 reachable positions).
4. **You re-time the credits by giving them lifts.** Standing in IS’s way turns it round, but that alone is not enough. A credit that walks into one of your doors is inside you for a beat and goes where you step, so it comes out ahead of or behind its old place.
   - *Machine check:* with no word ever passing your doors there is no solution (4,850 positions searched); nor if you never move while a word is inside you (6,848).
5. **Forty-two key presses is the least possible.** Pin IS so that CLAUDE turns back a second time, give PUSH one lift, catch Claude on one beat of the sentence, carry him round, and let him out on the next.
   - *Machine check:* breadth-first search over 230,172 positions.

**Solution** (42 keys, shortest possible; 230,172 positions searched): `WWWWWWW LLL WWWWWW RWU WWDLL UU UUUUUU WW WWRRU WWW`

### 0.5 · QUIT

> To finish, stop being there.

```
room 0 (outside)
 ------- 
|  ~ @  |
|== ====|
|==1A===|
|== ====|
|== I===|
|== ====|
|== ====|
|== C===|
 ------- 

room 1 “CLAUDE’S QUEST” (inside the crate marked 1)
 --- 
|   <
 --- 
```

Rules in force: QUEST IS YOU · TEXT IS AUTO · VOID IS ERASE.

1. **You cannot finish while you are on the board.** Claude’s road home runs across the void at the top of the shaft, and the void erases whatever enters it. QUEST IS YOU is fixed, so nothing ever stops you being you; the only things that could fill the void are you and the three words, and CLAUDE IS AUTO needs all three words. So the void is yours to fill — the last thing you do.
   - *Machine check:* no winning position has you still on the board, and none has lost a word (751,429 positions searched, twice).
2. **The sentence can only ever be a column in the shaft.** Every word walks. In a one-cell pocket a word just paces in and out of the shaft, and words riding inside you jostle and never stand in order. The one place CLAUDE IS AUTO can be spelled is the shaft itself: CLAUDE above IS above AUTO, walking together.
   - *Machine check:* whenever CLAUDE IS AUTO holds with Claude still on the board, the three words stand in a column in the shaft — checked on every one of the 3,757,050 possible moves between the 751,429 reachable positions.
3. **The pockets hold the column upside down.** Top to bottom the pockets hold AUTO, IS, CLAUDE: the reverse of the column you need, and words cannot pass each other in a shaft one cell wide. Your door is the only thing that can change their order: carry words in it, and let them out into other pockets.
   - *Machine check:* with that removed, an exhaustive search of 1,515 positions finds no solution.
4. **Forty-one key presses is the least possible.** Carry CLAUDE and IS up to AUTO’s pocket, shove AUTO, IS and CLAUDE down the shaft in that order, hold the column under you until Claude turns, and quit with three presses to spare.
   - *Machine check:* breadth-first search over 95,825 positions.

**Solution** (41 keys, shortest possible; 95,825 positions searched): `DWD WWWWW DDD WWWUUU UUWU D UD UD DWWWUUWDUWW U WWW`

