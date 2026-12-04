# Claude’s Quest — deduction key

This is the argument that every stage can be solved **by reasoning from what is on the screen**, not by trial and error — and that the reasoning is sound.

Each stage below is a short chain of numbered deductions. Every deduction has three parts:

- the **claim**, in bold;
- the **reason** a solver can see it, from the board and the rules alone;
- a **machine check**: an exhaustive search of that stage’s complete state graph, run on the same engine the game uses (`src/engine.js`), that confirms the claim is literally true.

The checks come in a few shapes. *“With that removed … no solution”* means the move in question was deleted from the game and the whole graph searched again: if nothing wins, every solution needs that move. *“None of them can still be won”* is a backward search from all winning positions. *“Checked on every one of the N possible moves”* is a property verified edge by edge.

All 71 deductions across the 14 stages pass. To re-run them: `node gen/verify.js` (the claims are in `gen/deductions.js`, the search in `gen/prove.js` and `gen/solve.js`). If any claim is false the script says which, shows a counter-example, and refuses to write this file.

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
13. *v10 ERASE.* At the end of a turn, a cell holding an **ERASE** thing (a void) and anything else is emptied. Erased things come back on a restart unless they are KEEP.
14. *v11 SKIP.* Some rooms **wrap**: leaving by one edge you come in at the opposite edge. Shoves, slides and sentences carry across the seam.
15. *v12 TAKEOFF.* All of the above at once. *ANTI* (a YOU thing that moves the opposite way) appears in the title-screen stages.
16. A stage is won when every dot holds a crate, every ring holds a disk, and every labelled outline holds the thing it names. Every rule and gate state is read once, at the start of a turn.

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

