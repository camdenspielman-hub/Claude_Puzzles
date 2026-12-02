# Claude’s Quest — solutions

Shortest solutions for all 14 stages: 378 key presses in total. Each was found by breadth-first search over the complete state graph, so none can be shortened; the walkthrough legs below were replayed on the game’s engine by `node gen/verify.js`.

`U D L R` are the arrow keys and `⟲` is restart (the R key). For *why* each of these is the answer — and proof that it can be reasoned out — see [DEDUCTION_KEY.md](DEDUCTION_KEY.md). In the game, press **H** for the same key one step at a time.

| Stage | Name | Keys | Solution |
|---|---|---:|---|
| 1.0 | Hello, warehouse | 3 | `RRR` |
| 1.1 | Bottleneck | 48 | `RD LLL ULLDR DD UURRR URRDLLLL ULDD URRRRRDDLU RULLLL ULD` |
| 2.0 | Off and on again | 10 | `URD RRR ⟲ RRR` |
| 2.1 | Leave it as you found it | 49 | `DRRR URRDDD UUULLDLLD LDRRRRRR ⟲ DDDRRRRR UUULLDR URDDD ⟲` |
| 3.0 | Second instance | 8 | `L U R DR U UL` |
| 3.1 | Kaleidoscope | 25 | `LLURRU RD ULUL DD R U RDD L U UR UL` |
| 4.0 | Load-bearing sentence | 16 | `DDRR D UUURRRR UR DD` |
| 4.1 | Out of body | 14 | `D URR D R LLD D R UUU` |
| 4.2 | Round trip | 32 | `D URRR UUR DDU RRRR DDDD LL U D RDDLLU RRR` |
| 5.0 | Level one, again | 24 | `RRR R RRR LLLL URDD UR URDD LDL` |
| 5.1 | Strange loop | 48 | `DLLUR LUURDD UURRDL ULD RRDL ULLDR URD RDL R ULLLD R R R DRUU` |
| 6.0 | Trading places | 17 | `LLL R D RR R U LLLL L D R U` |
| 6.1 | You are the save file | 34 | `URRRRRRR U DR DD LLLL ⟲ LL RRRRRRUU LLLLLL` |
| ∞ | Claude’s Quest | 50 | `DD UULLL DLLDDRR U DRU U LL DL UU DRRUL ⟲ DDUULLL DLU ⟲ DL DDD RR U` |

## v1 — CLASSIC

*Pushes boxes.*

### 1.0 · Hello, warehouse

```
 ----- 
|@ $ .|
 ----- 
```

`RRR` — 3 keys

- `RRR` Walk into the crate. It slides. Do it again.

### 1.1 · Bottleneck

```
 ------- 
|   #@  |
|    $$ |
| *# #  |
| .# #  |
| .# #  |
 ------- 
```

`RD LLL ULLDR DD UURRR URRDLLLL ULDD URRRRRDDLU RULLLL ULD` — 48 keys

- `RD` Step right and shove the right-hand crate down out of the row. It is the only push the start allows.
- `LLL` Now the other crate can be pushed west. Once it is in the gap you are behind it in a dead end, so push it all the way through to the top of the shaft (1,1).
- `ULLDR` It is sitting on the shaft with the old crate still under it. Walk round and push it back east, out of the way, into the gap.
- `DD` Standing on (1,1), push the old crate down to the bottom dot.
- `UURRR` Come back up and push the crate in the gap east again, all the way out the other side: you can only get behind it from the east.
- `URRDLLLL` Loop round it through the top-right corner and bring it west through the gap a second time.
- `ULDD` Round to the top and push it down two cells onto the middle dot.
- `URRRRRDDLU` Walk back east. The crate you parked at the very start is still below the row: get under it and push it back up.
- `RULLLL` Round behind it, and west through the gap.
- `ULD` One push down. Three crates, one column.

## v2 — LEARN

*Remembers across restarts.*

### 2.0 · Off and on again

```
 ------ 
|  #   |
|@$& .o|
|  #   |
 ------ 
```

`URD RRR ⟲ RRR` — 10 keys

- `URD` Go round the top and push the crate down into the corner. It is stuck there for good, which would normally be the end.
- `RRR` The doorway is clear: push the disk through, across the crate's dot, onto its ring.
- `⟲` Restart. The crate comes back. The disk does not.
- `RRR` Push the crate onto its dot.

### 2.1 · Leave it as you found it

```
 -------- 
|@     ##|
|   &  ##|
| &### ##|
|     * o|
|#####o##|
 -------- 
```

`DRRR URRDDD UUULLDLLD LDRRRRRR ⟲ DDDRRRRR UUULLDR URDDD ⟲` — 49 keys

- `DRRR` Nudge the upper disk one cell east. Disks keep their place through a restart, so this is work done early for the second run.
- `URRDDD` Over the top and down the right-hand column: push the crate off its dot into the stub below it.
- `UUULLDLLD` Back round to the lower disk and push it down into the long bottom row.
- `LDRRRRRR` Get behind it and push it east along the whole row, across the empty dot, onto the far ring.
- `⟲` Restart. The crate is home again. Both disks stay put.
- `DDDRRRRR` Walk the bottom row and push the crate east this time, one cell. It can go no further: a disk is on the ring behind it.
- `UUULLDR` Up and round to the upper disk; push it east to the top of the right-hand column.
- `URDDD` Push it down the column, across the dot, onto the lower ring.
- `⟲` Restart once more. The crate comes home, and that is the winning position.

## v3 — AGENTS

*Runs in parallel.*

### 3.0 · Second instance

```
 ------- 
|.  =  .|
| $ = $ |
|  @=@  |
 ------- 
```

`L U R DR U UL` — 8 keys

- `L` Left. The left Claude steps under his crate. The right one walks into the dividing wall and stays where he is: the two are now out of step.
- `U` Up. The left crate goes up against the top wall; the right Claude just walks.
- `R` Right. The right Claude pushes his crate against the outer wall.
- `DR` Down, right: the right Claude gets underneath his crate while the left one bumps the divider.
- `U` Up: the right crate reaches its dot.
- `UL` Up, left: the left Claude gets beside his crate and pushes it home. The right crate cannot be disturbed: it is in a corner.

### 3.1 · Kaleidoscope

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

`LLURRU RD ULUL DD R U RDD L U UR UL` — 25 keys

- `LLURRU` Shuffle against the outer walls. Each bump moves some Claudes and not others; after six keys the top-left Claude is in his top-left corner and the rest are out of the way.
- `RD` Top-left Claude steps over his crate and pushes it down. First of eight pushes.
- `ULUL` Re-align: bring the top-right Claude to the top of his room, above his crate.
- `DD` Top-right crate goes down. The bottom Claudes drop to their floor.
- `R` Right: the top-left crate slides onto its dot.
- `U` Up: the bottom-left Claude, who has been walked underneath his crate, pushes it up.
- `RDD` Bottom-right Claude is steered under his crate while the top pair shuffle harmlessly.
- `L` Left: the top-right crate slides onto its dot.
- `U` Up: the bottom-right crate goes up.
- `UR` Right: the bottom-left crate slides home.
- `UL` Left: the bottom-right crate slides home. Four dots, eight pushes.

## v4 — UPDATE

*Edits its own rules.*

### 4.0 · Load-bearing sentence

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

`DDRR D UUURRRR UR DD` — 16 keys

- `DDRR` Walk down to the bottom wall, above the word WALL.
- `D` Push the word down out of the wall. WALL IS STOP no longer reads, and every wall turns to a ghost.
- `UUURRRR` Go back up and along the top row; the last step pushes the crate out of its corner and into where the wall used to count.
- `UR` Step through the wall yourself to get above the crate.
- `DD` Push it down twice onto the dot.

### 4.1 · Out of body

```
 --------- 
|==@= .   |
|CIY=     |
|BI =$$ # |
|== =   .#|
 --------- 
```

`D URR D R LLD D R UUU` — 14 keys

- `D` The only thing Claude can do: push YOU down one row. CLAUDE IS YOU breaks; CRATE IS YOU forms. Claude goes to sleep and the two crates wake up.
- `URR` Both crates walk up and east together, side by side.
- `D` Down: the left one drops a row. The right one is over the wall block and cannot.
- `R` Right: now the lower one is blocked by that same block and the upper one moves. They are diagonal.
- `LLD` Slide both back west and down a row, keeping the offset.
- `D` Down again: the left crate is on the floor already, so only the right one moves.
- `R` Right: the right crate lands on the lower dot, under the block.
- `UUU` Up three times. The crate on the lower dot is held by the block above it. The other climbs to the top dot.

### 4.2 · Round trip

```
 ---------- 
|==@       |
|CIY     # |
|BI   #  # |
|     .### |
|$$  ###.  |
 ---------- 
```

`D URRR UUR DDU RRRR DDDD LL U D RDDLLU RRR` — 32 keys

- `D` Push YOU down: CRATE IS YOU. Claude sleeps on the square where the word was.
- `URRR` The crates climb out of the corner and walk east along row 3.
- `UUR` Up two and right one: both crates are in row 1, the leader a step ahead and standing on top of the inner wall block.
- `DDU` Down, down, up. The leader cannot go down through the block; the other drops two rows and comes back one. They are out of step now: the leader in the top row, the other tucked in behind the block.
- `RRRR` The leader runs east along the top row to the far column. The trailing crate is boxed in and waits.
- `DDDD` Down the far column to the bottom-right corner.
- `LL` Two steps west: the leader walks round the corner into the hook and onto its dot. The same two keys bring the other crate to (2,3), right under the word YOU.
- `U` Up: the crate under YOU pushes it back into CLAUDE IS YOU. The crates stop being YOU. The one in the hook had a wall above it and did not move.
- `D` Claude wakes on the same square as the word and pushes the crate back down a row.
- `RDDLLU` Walk round it to its west side.
- `RRR` Three pushes east, into the pocket.

## v5 — DESCEND

*Contains itself.*

### 5.0 · Level one, again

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

`RRR R RRR LLLL URDD UR URDD LDL` — 24 keys

- `RRR` Walk up to the windowed crate and push it east twice, until it touches the plain crate.
- `R` Push again. It cannot move — two things never move at once — so Claude goes in through the door on its west side.
- `RRR` Inside is version 1.0. One step and two pushes.
- `LLLL` Walk back out the way you came. You come out beside the crate, wherever it is now.
- `URDD` Go over the top of it and push it down two rows.
- `UR` Back up and push the plain crate one cell east, to the column of its dot.
- `URDD` Over the top of that one and push it down two rows onto its dot.
- `LDL` Step round and push the windowed crate one cell west onto the other dot.

### 5.1 · Strange loop

```
 ---------- 
|=.=    =  |
|  = $0 =. <
>  = $@ =  |
|  =   .= =|
 ---------- 
```

`DLLUR LUURDD UURRDL ULD RRDL ULLDR URD RDL R ULLLD R R R DRUU` — 48 keys

- `DLLUR` Push the lower crate one cell east, to where Claude started.
- `LUURDD` Round the top of the other crate and push it down two rows, to the bottom row.
- `UURRDL` Round the top of the small room and push it west.
- `ULD` Then push it down a row. It is now directly west of the first crate.
- `RRDL` Round to the east side of that crate and push it west — into the small room's east door. It appears in the east pocket of the big room, on the doorstep at (9,1).
- `ULLDR` Round the top and push the small room east one cell.
- `URD` Then down one, to the bottom row. The crate you pushed down earlier is now directly west of it.
- `RDL` Round to its east side and walk west into it. It is pinned by that crate, so Claude goes in through the east door — and arrives on the doorstep in the east pocket, pushing the crate there onto its dot.
- `R` Walk back out of the east side of the big room: Claude is beside the small room again.
- `ULLLD` Round the top to the far west of the bottom row.
- `R` Push the parked crate east into the small room's west door. It lands in the west pocket at (0,2).
- `R` Push the small room east onto its own dot. It is now against bedrock.
- `R` Push again: it cannot move, so Claude goes in through the west door, arrives in the west pocket and pushes the crate one cell east.
- `DRUU` Step under it and push it up twice onto the last dot.

## v6 — ESCALATE

*All of the above, at once.*

### 6.0 · Trading places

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

`LLL R D RR R U LLLL L D R U` — 17 keys

- `LLL` Back the outside Claude away to the far end of the corridor. The inside Claude is against his west wall and does not move.
- `R` Right: both step east.
- `D` Down: only the inside Claude can move. He is now on the door row.
- `RR` Right twice: the inside Claude walks to the east door and out of it, into the pocket behind the crate. The outside Claude arrives at the crate's west side, exactly one step too late to push it.
- `R` Right again: the Claude in the pocket is against bedrock. The crate cannot be pushed, so the outside Claude goes in through the west door — shoving the little crate that was sitting on the doorstep.
- `U` Up: the Claude now inside steps off the door row. The one outside cannot move up.
- `LLLL` Left four times: the Claude in the pocket pushes the whole room west onto its dot, with the other Claude riding inside it against the wall.
- `L` Left once more: the room is at the end of the corridor and cannot move, so the pusher walks in through the east door.
- `D` Down: one Claude returns to the door row behind the little crate; the other drops to the row below.
- `R` Right: the first pushes the little crate east. The second is against the wall.
- `U` Up: the second, now directly beneath it, pushes it onto the dot.

### 6.1 · You are the save file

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

`URRRRRRR U DR DD LLLL ⟲ LL RRRRRRUU LLLLLL` — 34 keys

- `URRRRRRR` Out of the west pocket along the upper corridor, pushing the first crate east ahead of you.
- `U` Under the loose word: push KEEP up into the top row. CLAUDE IS KEEP.
- `DR` Back down and give the crate one more push east, clearing the top of the doorway.
- `DD` Push the doorway crate down into the stub at the very bottom. It is wrecked, and the way south is open.
- `LLLL` Walk west along the lower corridor and stop beside the third crate, on its east side — not on any cell a crate started on.
- `⟲` Restart. All three crates and the word KEEP go back where they began. Claude does not.
- `LL` He is east of the third crate: push it west onto its dot.
- `RRRRRRUU` Back east along the lower corridor. The doorway crate is home again, above you: push it up twice onto the top dot.
- `LLLLLL` You are in the upper corridor, east of the first crate: push it west onto its dot.

## v∞ — QUEST

*Ships.*

### ∞ · Claude’s Quest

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

`DD UULLL DLLDDRR U DRU U LL DL UU DRRUL ⟲ DDUULLL DLU ⟲ DL DDD RR U` — 50 keys

- `DD` Step off the seat and out through the floor of the little room. You appear below it, in the corridor.
- `UULLL` Walk up through the room-crate — it has no rule, so it is a ghost — and west along the top of the desk, pushing the word PUSH one cell west out of your way.
- `DLLDDRR` Down and round the bottom of the fallen sentence CLAUDE IS YOU.
- `U` Push its IS up one row.
- `DRU` Step to the next column and push its YOU up.
- `U` And up again, into the top row of the desk.
- `LL` Push IS west twice, to the column under the first empty title cell.
- `DL` Step down — nudging the spare CLAUDE out of the way — and west, to get beneath IS.
- `UU` Push IS up twice into the title: CLAUDE 'S QUEST IS.
- `DRRUL` Come back round and push PUSH one more cell west, clearing the row YOU has to travel.
- `⟲` YOU is against bedrock and can only be pushed from its east side, which you cannot walk to. Restart: Claude is back on the seat. The words stay exactly where they are.
- `DDUULLL` Out through the floor again, up through the ghost, and west — this time arriving on the east side of YOU, pushing it two cells along the row.
- `DLU` Round beneath it and push it up into the title. CLAUDE 'S QUEST IS YOU.
- `⟲` The room is solid now and moves when you do, so you cannot simply walk back to its door. Restart: Claude is on the seat, the room is at the head of the corridor, and the title still reads.
- `DL` Down and left: the room takes one step down the corridor; inside, Claude steps off the door column so he does not fall out of the floor.
- `DDD` Three more down: the room reaches the bottom of the corridor. Claude is already against his floor.
- `RR` Right twice: the room slides onto the OUTBOX. Inside, Claude takes one step and is stopped by the corner block.
- `U` Up: the room is under bedrock and stays on the OUTBOX. Claude steps up onto the seat. Shipped.

