# Claude’s Quest — solutions

Shortest solutions for all 68 stages: 1942 key presses in total. Each was found by breadth-first search over the complete state graph, so none can be shortened; the walkthrough legs below were replayed on the game’s engine by `node gen/verify.js`.

`U D L R` are the arrow keys, `W` waits a turn (Space) and `⟲` is restart (the R key). For *why* each of these is the answer — and proof that it can be reasoned out — see [DEDUCTION_KEY.md](DEDUCTION_KEY.md). In the game, press **H** for the same key one step at a time.

| Stage | Name | Keys | Solution |
|---|---|---:|---|
| 1.0 | Hello, warehouse | 3 | `RRR` |
| 1.1 | Back to front | 14 | `URRDR R LLULLD RR` |
| 1.2 | Bottleneck | 48 | `RD LLL ULLDR DD UURRR URRDLLLL ULDD URRRRRDDLU RULLLL ULD` |
| 1.3 | Standing room | 45 | `LDLDLDR R LUURURRDL DD D UUURRDRDL L RUULLDD LLUUR URD` |
| 2.0 | Off and on again | 10 | `URD RRR ⟲ RRR` |
| 2.1 | One-way ticket | 16 | `URRDR DRDRR U LL ⟲ RR` |
| 2.2 | Leave it as you found it | 49 | `DRRR URRDDD UUULLDLLD LDRRRRRR ⟲ DDDRRRRR UUULLDR URDDD ⟲` |
| 2.3 | Cold storage | 64 | `RRRDRRUURRDD LLL ⟲ DDDRRR UUU DRRUURDRDLLL ⟲ DDDRRR LLLUUURRRDD UULUURDDD` |
| 3.0 | Second instance | 8 | `L U R DR U UL` |
| 3.1 | Kaleidoscope | 25 | `LLURRU RD ULUL DD R U RDD L U UR UL` |
| 3.2 | Merge conflict | 23 | `UL ⟲ LUULLDR URD URRDLLL ULD` |
| 3.3 | Assigned seating | 52 | `DRRURRDD LLLLD RRRR DLU RUUU LDLL UUUDDD LLU RRUUU LLLL RRDDDD` |
| 4.0 | Load-bearing sentence | 16 | `DDRR D UUURRRR UR DD` |
| 4.1 | Out of body | 14 | `D URR D R LLD D R UUU` |
| 4.2 | Round trip | 32 | `D URRR UUR DDU RRRR DDDD LL U D RDDLLU RRR` |
| 4.3 | You are the save file | 34 | `URRRRRRR U DR DD LLLL ⟲ LL RRRRRRUU LLLLLL` |
| 4.4 | Push order | 57 | `R DRUU DLLUR LUURD RRRRR LLLLLL DDRRU DLLUURRRRR LLLDDLU LURRRR LLL` |
| 5.0 | Level one, again | 24 | `RRR R RRR LLLL URDD UR URDD LDL` |
| 5.1 | Trading places | 17 | `LLL R D RR R U LLLL L D R U` |
| 5.2 | Self-hosting | 34 | `UULLLLDR URD LDR DDLU RRRU L L R ULLD URRDL` |
| 5.3 | Return to sender | 31 | `DLDD UUURRD RR LL ULDD DRR DRRU LL ⟲ RDR` |
| 5.4 | Strange loop | 48 | `DLLUR LUURDD UURRDL ULD RRDL ULLDR URD RDL R ULLLD R R R DRUU` |
| 6.0 | Dead weight | 18 | `UR DRRURD LLLURR DD RR` |
| 6.1 | Tailgating | 23 | `RRU RR D RRR LL ULLL D RRRR U RR` |
| 6.2 | Doorstop | 30 | `RURUL DRRRR URRD LLLLLL ⟲ U RRRRR URD` |
| 6.3 | Paperweight | 24 | `RRRU DLLUR UR LDDRU R DRU LDRR` |
| 6.4 | Bring your own key | 20 | `UURD LDRR LUURD LDR R L RR` |
| 6.5 | Two-phase commit | 53 | `RDDLLLDR URRDR LDDRU RRUULD RDLL DLUUUU DDDRRUL DLU LULLD RRRR` |
| 7.0 | Brakes not included | 15 | `DDDRRD L UUUULLL D` |
| 7.1 | Claude slips too | 11 | `ULD R URD L DLU` |
| 7.2 | Open, then shut | 26 | `UUUULLU R DDDRR U ULLU R DDDDDRU` |
| 7.3 | Stop word | 14 | `UL D RRRD L UUL ULD` |
| 7.4 | Straight through | 25 | `RRRU L UULD ULLDD R RURRD LLLD R` |
| 7.5 | Last one out | 45 | `R URD LDR UURRDD LLLLD LDR URR URRD ULLDD R U LUR LUURRDD` |
| 8.0 | Metered | 19 | `DDLLLUUURR DD ULLDDRR` |
| 8.1 | Countdown | 16 | `DR ULD LURD R URDL DR` |
| 8.2 | Running on empty | 20 | `URRRRD RDLLL ULD RRDL L L` |
| 8.3 | Address already in use | 22 | `UULL UURD ⟲ UUULL DD UURRDL` |
| 8.4 | Walking papers | 36 | `UULLLL D UURR U LLLLLL DDD RR UUUUU LL DDD R DD` |
| 9.0 | Right of way | 10 | `WWW RR R R RRR` |
| 9.1 | Helper and hazard | 13 | `UU DD RRUL DL UUU` |
| 9.2 | Shut it in | 22 | `WWRR R WWRRRDDL U RUL D U W LL` |
| 9.3 | Hot standby | 20 | `DLLLL UU DDRRRRU LLL WWW` |
| 9.4 | Three roles | 16 | `R LDDRU LU R DDRU LU R` |
| 9.5 | Service lift | 30 | `WWWWW RRR U DR U L UU WWWWW D D R RUL DL UU` |
| 10.0 | /dev/null | 21 | `LLUR DRU DRRUL DLUUU RULL` |
| 10.1 | Spare instance | 21 | `DLD R LUUU LL DRRDDU RRURD` |
| 10.2 | Respawn | 29 | `RURRD L D ⟲ RURD URRRDL D ⟲ RRD UR URDD` |
| 10.3 | Moving the hole | 22 | `R D RRD D LLU DDLLU RRR DR UUU` |
| 10.4 | Hand-off | 20 | `DLLLLU RRR DR U U UR URDDD` |
| 10.5 | Sentinel | 47 | `DDRRRRRRUL DLLU ULUR DDDRU RUL DLLU DLLULUUUR RRDDDRRU` |
| 11.0 | Edge case | 9 | `LLL ULLD RR` |
| 11.1 | Ring buffer | 24 | `LLLLU R DLLLU R DLLU DLLU R DLU` |
| 11.2 | Off by one | 21 | `URDL DR DRU RDDRUD L DULR U` |
| 11.3 | Word wrap | 24 | `LLDDR U LURR LDDRRU LL DLU DLL` |
| 11.4 | Baggage claim | 24 | `WL U DLL U DWWWW LLLLL U DRRR UW` |
| 11.5 | Gift wrap | 50 | `DDRRUU LL DDLLU R DRU DRRUUL L DLLU RRRR R L ULD L URU LUL L LL DLU` |
| 12.0 | The long way round | 12 | `RRD L URRD L UR D` |
| 12.1 | Work from home | 24 | `L R ⟲ RRR W L D LL U R D WW ⟲ RR LLL ⟲ R` |
| 12.2 | Passengers only | 16 | `RDD RR R UU L D U L R U UU` |
| 12.3 | Moving day | 61 | `RLL ⟲ LLD L U ⟲ LUU RRR LLLDD RR RU DLLL UURR D RDL ULL DLU LURRR ULD R RURU L L U UU` |
| 12.4 | Hot reload | 81 | `LDLD RRR LLUU RD LDDRR UU LDLU RU L DRRU DRRU LL DLLUUR D LLU RDR URD U LUU ⟲ DU LDLU RRD RU LL DRU RD LLU L U` |
| ∞ | Claude’s Quest | 50 | `DD UULLL DLLDDRR U DRU U LL DL UU DRRUL ⟲ DDUULLL DLU ⟲ DL DDD RR U` |

The hidden layer (Air Mail, the chain that fills the title, then the title-screen stages) is listed at the end, under its own heading.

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

### 1.1 · Back to front

```
 ------ 
|   #  |
|@$ .$.|
|   #  |
 ------ 
```

`URRDR R LLULLD RR` — 14 keys

- `URRDR` Leave the near crate where it is. Go over the top of it and down into the doorway.
- `R` Push the far crate onto the far dot.
- `LLULLD` Back out through the doorway and round behind the near crate.
- `RR` Two pushes: into the doorway, onto the last dot.

### 1.2 · Bottleneck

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

### 1.3 · Standing room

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

`LDLDLDR R LUURURRDL DD D UUURRDRDL L RUULLDD LLUUR URD` — 45 keys

- `LDLDLDR` Leave the top crate alone for now. Walk down the left side and push the left crate east: it has to be clear of the left side before the top crate is parked there.
- `R` Again: it reaches the centre.
- `LUURURRDL` Round the top and push the top crate one cell west, off its column. Now (3,1) is free.
- `DD` Step onto the top dot and push the centre crate down the shaft...
- `D` ...all the way to the bottom dot.
- `UUURRDRDL` Back up through the top dot, round the right side, and push the right crate west.
- `L` Into the centre.
- `RUULLDD` Round the top again, onto the top dot, and push it down into the shaft.
- `LLUUR` Round the left side and push the parked crate back east, above its dot.
- `URD` Over the top and push it down. The last dot filled is the one you were standing on.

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

### 2.1 · One-way ticket

```
 ------- 
|   ####|
|@$ .###|
|###o & |
|####   |
 ------- 
```

`URRDR DRDRR U LL ⟲ RR` — 16 keys

- `URRDR` Leave the crate. Go over it and down onto its dot, the one cell that leads below.
- `DRDRR` Down past the ring and round under the disk.
- `U` Up behind it.
- `LL` Push it west twice, onto its ring. The ring was the only way back up: you are shut in.
- `⟲` Restart. You and the crate go home; the disk stays on its ring.
- `RR` Push the crate onto its dot.

### 2.2 · Leave it as you found it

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

### 2.3 · Cold storage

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

`RRRDRRUURRDD LLL ⟲ DDDRRR UUU DRRUURDRDLLL ⟲ DDDRRR LLLUUURRRDD UULUURDDD` — 64 keys

- `RRRDRRUURRDD` Through the junction (3,3) into the east and round behind the lower disk.
- `LLL` Push it west, into the junction. It is the only door, and you are on the wrong side of it.
- `⟲` Restart. You and the crate go home; the disk stays in the junction.
- `DDDRRR` Down the west side and push the crate east along the bottom row, all the way onto its dot. That is the only way past it.
- `UUU` Up under the junction and push the disk north, past the corridor, into the attic.
- `DRRUURDRDLLL` Back east for the other disk: down one, then west into the junction. Shut in again.
- `⟲` Restart. The crate is back where it started; both disks stay put.
- `DDDRRR` The crate goes home again. It has to be home before anything fills the ring on its road.
- `LLLUUURRRDD` Round to the corridor above the junction and push the second disk down onto the bottom ring.
- `UULUURDDD` Up into the attic, over the first disk, and push it down three cells onto the top ring.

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

### 3.2 · Merge conflict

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

`UL ⟲ LUULLDR URD URRDLLL ULD` — 23 keys

- `UL` Up: both Claudes push their crates into the top row of their rooms. Left: the upper Claude walks onto empty floor; the lower one pushes his disk one cell west, into line with the upper disk.
- `⟲` Restart. Crates and Claudes go home; the disks stay where they are. The two rooms are now identical.
- `LUULLDR` From here every key does the same thing in both rooms. Round the top to the west of the disk, and push it east, above its ring.
- `URD` Over the top and push it down onto the ring.
- `URRDLLL` Round to the east of the crate and push it west, three cells, to the edge.
- `ULD` Over the top and push it down onto the dot. Both rooms finish on the same key.

### 3.3 · Assigned seating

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

`DRRURRDD LLLLD RRRR DLU RUUU LDLL UUUDDD LLU RRUUU LLLL RRDDDD` — 52 keys

- `DRRURRDD` Both into the corridor. The top Claude reaches the east column first and the board edge holds him while the left one catches up and goes down the shaft into the hall. (The top Claude will end in the top seat, the left one in the bottom seat.)
- `LLLLD` The left Claude crosses the hall to the west wall and steps down beside the crate. The top Claude bumps a wall, then comes one step down the east column.
- `RRRR` Push the crate east along the bottom of the hall, to the cell beside the east column. The top Claude is at the edge and ignores RIGHT.
- `DLU` Down: the left Claude sits in the bottom seat. Left: the top Claude pushes the crate back one cell, onto the cell above him; the seated one ignores it. Up: he stands and lifts the crate into the shaft, while the other walks into a wall.
- `RUUU` Both right; then the top Claude climbs the east column to the corridor while the other stands under a wall.
- `LDLL` The top Claude goes west along the corridor, past the top of the shaft. On the way the left Claude steps back into the bottom seat.
- `UUUDDD` The left Claude pushes the crate up the shaft into the corridor, then goes back down into the seat. The top Claude is between two walls and does not move.
- `LLU` The top Claude walks onto the dot and up into the top seat; the left one stands up. From now until the crate is on the dot, no DOWN: it would walk the top Claude out.
- `RRUUU` The left Claude goes round by the east column to the corridor, east of the crate. The seated Claude ignores all of it.
- `LLLL` Push the crate west along the corridor and onto the dot, under the seated Claude. The lid is on.
- `RRDDDD` Back to the shaft and down it into the bottom seat. On every DOWN the top Claude pushes against the lid and stays where he is.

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

### 4.3 · You are the save file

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

### 4.4 · Push order

```
 -------- 
|  ======|
|.B $    |
| I =====|
|@P =====|
|=  =====|
 -------- 
```

`R DRUU DLLUR LUURD RRRRR LLLLLL DDRRU DLLUURRRRR LLLDDLU LURRRR LLL` — 57 keys

- `R` Push PUSH east, out of the column. CRATE IS PUSH no longer reads: the crate has no property at all, and is a ghost.
- `DRUU` Round underneath and push PUSH up twice, into the crate's row, between CRATE and the crate.
- `DLLUR` Back round to the west and push IS one cell east, clearing the cell under CRATE.
- `LUURD` Up across the dot to the top row, and push CRATE down out of the row.
- `RRRRR` Now push PUSH east, through the ghost crate and on to the very back of the shaft. You walk through the crate behind it.
- `LLLLLL` Walk back out through the crate, to the dot.
- `DDRRU` Down the left side, round under IS, and push it up into the row.
- `DLLUURRRRR` Back round to the dot, and push IS in after PUSH.
- `LLLDDLU` Back out, down the far side, and push CRATE up into the row from below.
- `LURRRR` From the dot, push CRATE in last. CRATE IS PUSH reads again, at the back of the shaft, and you are standing between it and the crate.
- `LLL` Three pushes west and the crate is on its dot.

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

### 5.1 · Trading places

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

### 5.2 · Self-hosting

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

`UULLLLDR URD LDR DDLU RRRU L L R ULLD URRDL` — 34 keys

- `UULLLLDR` Round the top to the west side of PUSH, and push it one cell east.
- `URD` Over it, and push it down onto the windowed crate. With no CRATE rule at all the crate is a ghost: the word simply shares its cell.
- `LDR` Down onto the dot, and push PUSH on east off the crate. You walk onto the ghost crate behind it.
- `DDLU` Round below STOP and push it up into the slot: CRATE IS STOP. The crate is solid now, and nothing can move it.
- `RRRU` Round to the east of PUSH.
- `L` Push PUSH west into the crate. A shoved word that meets a door goes through it: it lands on the doorstep inside, one cell short of the sentence.
- `L` Walk in after it. The crate is STOP, so you go in through the door, and shove PUSH one cell further: CRATE IS PUSH reads inside the crate, and holds everywhere.
- `R` Out again, to the east side of the crate.
- `ULLD` Over the top and push STOP down out of the slot. CRATE IS STOP is gone; CRATE IS PUSH, inside, stays.
- `URRDL` Back round to the east side and push the crate west onto its dot.

### 5.3 · Return to sender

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

`DLDD UUURRD RR LL ULDD DRR DRRU LL ⟲ RDR` — 31 keys

- `DLDD` Push the crate in the left column down off its dot, into the corner. Nothing can ever bring it back up. A restart will.
- `UUURRD` Back up, along the top, and walk down into the room-crate. It has bedrock under it and cannot move, so you go in through its top door.
- `RR` Across the hold and out of its east door, into the sealed pocket beside it, onto the disk's dot.
- `LL` From the pocket, push the room-crate west out of its alcove, against the edge.
- `ULDD` Round its top and push it down the left column until it sits on the crate.
- `DRR` It cannot go further, so walking down into it takes you in again; leave by the east door, into the bottom corridor.
- `DRRU` Round under the disk to its east side.
- `LL` Push the disk west into the hold. It goes in through the east door and stops on the doorstep.
- `⟲` Restart. Everything that is not KEEP goes home: the crate onto its dot, the room-crate into its alcove. The disk stays exactly where it is — on the doorstep of the hold, which is now back beside the pocket.
- `RDR` In through the top door once more, and push the disk out of the east door onto its dot.

### 5.4 · Strange loop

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

## v6 — EVALS

*Passes its own tests.*

### 6.0 · Dead weight

```
 ------- 
| $  a  |
|@   $ #|
|     x.|
 ------- 
```

`UR DRRURD LLLURR DD RR` — 18 keys

- `UR` Push the top crate one cell east along the top row, toward the plate: it will be the weight.
- `DRRURD` Round to the plate. Standing on it opens the gate, but that is not why you are here: push the lower crate down from it, into the bottom row.
- `LLLURR` Back west and up behind the top crate, and push it two cells east onto the plate. The gate opens and stays open.
- `DD` Down to the bottom row, behind the lower crate.
- `RR` Push it into the open gate and out the other side onto the dot.

### 6.1 · Tailgating

```
 --------- 
|@   =====|
| $ $a x..|
|@   =====|
 --------- 
```

`RRU RR D RRR LL ULLL D RRRR U RR` — 23 keys

- `RRU` Both Claudes step east twice. Then up: the top one is against the edge, so only the bottom one moves, into the middle row behind the second crate.
- `RR` He pushes that crate into the corridor and stands on the plate. The top Claude is stopped by bedrock.
- `D` The top Claude drops in behind him. Now they are in single file: crate, Claude on the plate, Claude.
- `RRR` The train moves. The front Claude pushes the crate into the gate while standing on the plate; as he steps off, the one behind steps on, so at the start of the next move the plate is still held and the crate goes on through. The third push takes it to the far dot; the follower is stopped by the shut gate.
- `LL` The follower steps back onto the plate; on the next move the Claude in the vault can step into the gate — and a gate always lets you out.
- `ULLL` One goes up and back to the start, the other walks back along the corridor.
- `D` Swap the order: now the first one is behind the other crate.
- `RRRR` He pushes it into the corridor and onto the plate, and one more. The other Claude is held by the bedrock east of him.
- `U` The other Claude steps in behind.
- `RR` The train again, the other way round: through the gate and onto the near dot.

### 6.2 · Doorstop

```
 -------- 
|a   =   |
| $  x & |
|@   = . |
 -------- 
```

`RURUL DRRRR URRD LLLLLL ⟲ U RRRRR URD` — 30 keys

- `RURUL` Push the crate up a row and then west into the corner, onto the plate. The gate opens.
- `DRRRR` Walk through the gate into the vault.
- `URRD` Round the top of the disk to its east side.
- `LLLLLL` Push the disk west, out through the gate and all the way along the row, to the cell under the plate — directly above where you start.
- `⟲` Restart. The crate is back where it began, and so are you. The disk is KEEP: it stays where you left it.
- `U` The first move of the new life pushes the disk up into the corner, onto the plate. The gate opens, this time for good.
- `RRRRR` Push the crate east along the row, through the gate, into the vault.
- `URD` Round the top and push it down onto the dot.

### 6.3 · Paperweight

```
 -------- 
|==   a==|
|= BIP ==|
|@    $x.|
 -------- 
```

`RRRU DLLUR UR LDDRU R DRU LDRR` — 24 keys

- `RRRU` Push IS up a row. CRATE IS PUSH is broken: the crate is a ghost now.
- `DLLUR` Round to the west of CRATE and push it east, into the gap IS left.
- `UR` Up, and push IS one cell east along the top row.
- `LDDRU` Back down and round, and push CRATE up beside it.
- `R` Push PUSH one cell east, below the plate.
- `DRU` Down, and east into the crate's cell — it is a ghost, so you walk into it — and push PUSH up onto the plate. CRATE IS PUSH stands again, on top of the plate: the crate is solid, and the gate will open.
- `LDRR` Round behind the crate and push it through the gate onto the dot.

### 6.4 · Bring your own key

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

`UURD LDRR LUURD LDR R L RR` — 20 keys

- `UURD` Up and round, and push the warehouse down a row.
- `LDRR` Round behind it and push it east twice, up against the shut gate.
- `LUURD` Back round to the top of the crate and push it down to the bottom row.
- `LDR` Round behind it and push it east into the warehouse's door: it lands inside on the doorstep.
- `R` Walk east into the warehouse. It cannot move — the gate is shut — so you go in through the door, shoving the crate onto the plate. The gate opens.
- `L` Step back out.
- `RR` Push the warehouse through the gate it is holding open, onto the dot.

### 6.5 · Two-phase commit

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

`RDDLLLDR URRDR LDDRU RRUULD RDLL DLUUUU DDDRRUL DLU LULLD RRRR` — 53 keys

- `RDDLLLDR` Onto the top dot and down through y — the crate on b is holding it open — then round the left room to the west of the crate there. Push it onto a: x opens.
- `URRDR` Back up to the middle dot and down into x, which that crate now holds open. Push the crate on b east, off its plate and onto the dot beside it. It is not staying there.
- `LDDRU` Back into x, down and round under the lower crate, and push it up onto b. y is open again.
- `RRUULD` Round the east side to the top of the first crate, and push it down off the dot.
- `RDLL` Round behind it and push it west twice, to the foot of x.
- `DLUUUU` Underneath it, and push it north four times: through x, held open by the crate on a; onto the middle dot; through y, held open by the crate on b; onto the top dot.
- `DDDRRUL` Back down through x, round to the east of the crate on b, and push it west, off b and into x.
- `DLU` Round under x and push it north onto the middle dot.
- `LULLD` You are in x, with a crate above you and y shut. Push the crate on a west, off its plate, and walk round behind it.
- `RRRR` Push it east four times: onto a; into x, which it holds open itself, having been on a as the move began; out onto b, while you hold x open from a; and onto the dot beside b.

## v7 — SLIP

*Has momentum. No brakes.*

### 7.0 · Brakes not included

```
 ------ 
|   @  |
| $    |
|      |
| .    |
|#.  $ |
 ------ 
```

`DDDRRD L UUUULLL D` — 15 keys

- `DDDRRD` Down the fourth column and round to the east side of the bottom crate.
- `L` Push it west. It slides the length of the bottom row and stops against the wall — on the lower dot.
- `UUUULLL` Up the fifth column and west along the top row, above the other crate.
- `D` Push it down. It slides down the column and stops against the first crate — on the upper dot.

### 7.1 · Claude slips too

```
 ------ 
|.     |
|      |
|  $   |
|  $ @ |
 ------ 
```

`ULD R URD L DLU` — 11 keys

- `ULD` Claude slides up to the top edge, west to the corner, and down the west edge to the bottom-left corner.
- `R` Slide east along the bottom row. He shoves the lower crate, which slides to the east edge, and stops beside it.
- `URD` Up, one cell east, and down the east column: the parked crate stops him at (5,2) — in the row of the other crate.
- `L` Slide west: he shoves that crate to the west edge and stops beside it.
- `DLU` Down, west into the corner, and up: the crate slides up the west edge onto the dot.

### 7.2 · Open, then shut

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

`UUUULLU R DDDRR U ULLU R DDDDDRU` — 26 keys

- `UUUULLU` Up the third column to row 2, west to the edge, and up beside the top crate.
- `R` Push it east. The gate is shut as the move begins, so the crate stops against it — on the plate. The gate opens.
- `DDDRR` Down the second column and east, under the middle crate.
- `U` Push it north. It slides up the column, through the open gate, and stops against the bedrock on the top dot.
- `ULLU` Up into the gap, west, and up beside the crate on the plate.
- `R` Push it off the plate. Gates are judged as a move begins, so the gate is still open: the crate slides through it to the east dot. Claude steps onto the plate behind it, so the gate stays open until he walks off.
- `DDDDDRU` Off the plate, which shuts the gate, down to the bottom row and round under the last crate. Push it north: it slides up the column and stops against the shut gate — on the middle dot.

### 7.3 · Stop word

```
 ------ 
|==    |
|CIZ$  |
|==.   |
|== .$@|
 ------ 
```

`UL D RRRD L UUL ULD` — 14 keys

- `UL` Claude slides up to the top edge and west until the bedrock stops him, above the SLIP word.
- `D` Slide down. He shoves SLIP ahead of him; he is still sliding, because the rules were read before the move, so the word goes all the way to the bottom row at (2,3) and he stops on the dot above it. CLAUDE IS SLIP is broken: from now on he walks.
- `RRRD` Walk round to the east side of the lower crate.
- `L` Push it west. It slides one cell and stops against the word — on the lower dot.
- `UUL` Up to the row of the upper crate and push it west: it slides one cell, into the gap the word left, and stops against IS.
- `ULD` Round over it and push it down: it stops against the word — on the upper dot.

### 7.4 · Straight through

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

`RRRU L UULD ULLDD R RURRD LLLD R` — 25 keys

- `RRRU` Round to the east side of the crate in the middle row.
- `L` Push it west. It slides into the pipe's east door, along the pipe and over its dot, out of the west door, and on to the west edge — onto the outer dot.
- `UULD` Up and round to the top crate, and push it down to the bottom row.
- `ULLDD` Round the top of the wall to the west side of the pipe.
- `R` Push the pipe east. It slides to the east edge.
- `RURRD` Round to its top and push it down into the bottom-right corner.
- `LLLD` Round to the west side of the crate in the bottom row.
- `R` Push it east. It slides into the pipe's west door, and this time the far door opens onto the edge: it stops on the pipe's dot.

### 7.5 · Last one out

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

`R URD LDR UURRDD LLLLD LDR URR URRD ULLDD R U LUR LUURRDD` — 45 keys

- `R` Push the top crate east. The wall stops it at (3,1), straight above the crate that sits over the plate.
- `URD` Round to its top and push it down. It stops against that crate, at (3,2). With nothing below it, it would have slid over the plate into the hole under the plate, the dot at (3,5).
- `LDR` Round to its west side and push it east along row 2. The wall at (6,2) stops it at (5,2), in the gate's column.
- `UURRDD` Up over the wall to its top, and push it down. Nothing holds the plate, so the gate is shut and stops it on the dot just above the gate. It is parked there for now.
- `LLLLD` Back west to the crate at (1,3), and push it down until the bedrock stops it, at (1,4).
- `LDR` From the west edge, push it east. It slides onto the plate and stops there, against the crate waiting at the gate. A crate now holds the plate, and the gate is open.
- `URR` Up into row 3 and push the crate at (3,3) east. The parked crate stops it at (4,3), above the waiting crate.
- `URRD` Round to the parked crate and push it down. The gate is open, so it slides on through to the dot under the gate.
- `ULLDD` Round to (3,3) and push the doorstop down off the plate, into the hole. You step onto the plate in the same move, so the gate stays open.
- `R` Push the waiting crate east. You were on the plate when you pressed the key, so the gate is open for the whole move: the crate slides through it to the east dot. You have stepped off the plate, so the gate shuts behind it.
- `U` Push the crate above you up. The wall at (4,1) stops it at (4,2).
- `LUR` Round to its west side and push it east. The wall at (6,2) stops it at (5,2), back in the gate's column.
- `LUURRDD` Up over the wall to its top, and push it down. The gate is shut now, so it stops on the dot above it.

## v8 — QUOTA

*Is rate-limited.*

### 8.0 · Metered

```
 ----- 
|    #|
|   $@|
|  #  |
|    .|
 ----- 
```

`DDLLLUUURR DD ULLDDRR` — 19 keys

- `DDLLLUUURR` Leave the crate alone. Walk down, along the bottom, up the west side and along the top until you stand directly above it.
- `DD` Push it down twice. It is now in the dot's row, one cell west of it, with one shove left.
- `ULLDDRR` Walk round the wall stub to its west side and push it east onto the dot.

### 8.1 · Countdown

```
 ---------- 
|    # @   |
|          |
| $  .$ .$.|
 ---------- 
```

`DR ULD LURD R URDL DR` — 16 keys

- `DR` Slide down to the bottom row between the 2 and the 1, then east: the 1 takes one shove onto the last dot, and you stop behind it.
- `ULD` Up, west along the top against the pillar, and down onto the 2 — it cannot go down, so you stop on top of it.
- `LURD` West, up, east along the top to the other side of the pillar, and down to the bottom row, two cells west of the 2.
- `R` East: the 2 takes two shoves and stops on its dot, where the 1 was launched from. So do you, right behind it.
- `URDL` Up, east, down onto the spent 1, and west along the middle row to the west wall.
- `DR` Down to the bottom row and east: the 3 takes three shoves and stops on the first dot.

### 8.2 · Running on empty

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

`URRRRD RDLLL ULD RRDL L L` — 20 keys

- `URRRRD` Over the top of the pipe and push it down a row.
- `RDLLL` Round to its east side and push it three cells west.
- `ULD` Over the top and push it down onto the bottom row, right beside the crate.
- `RRDL` Round to the crate's east side and push it west. It goes in through the pipe's east door and sits inside.
- `L` Push the pipe, crate and all, one cell west. That was its sixth and last shove.
- `L` Push again. The pipe cannot move, so Claude walks in at its east door — and the crate in there is shoved straight out of the west door, onto the dot.

### 8.3 · Address already in use

```
 ----- 
|    #|
|   & |
|  $  |
|   # |
|  .#@|
 ----- 
```

`UULL UURD ⟲ UUULL DD UURRDL` — 22 keys

- `UULL` Up the east side and shove the crate west, onto open floor. It has one shove left and its dot is now three squares away, so in this life it is spoiled. But the way past it is open, and its square shows the disk's ring.
- `UURD` Up from the ring to the top row, one east, and shove the disk south. That is the first of its two shoves: it is out of the way now, one square east of its ring.
- `⟲` Restart. Claude and the crate go back, the crate onto the ring with both its shoves. The disk stays where it is, with one.
- `UUULL` Up the east side and west across the square the disk has left, onto the square above the crate.
- `DD` Shove the crate down twice, onto its dot. The ring is free for good now.
- `UURRDL` Back up and east the way you came, down one beside the disk, and shove it west onto its ring. That was its second shove.

### 8.4 · Walking papers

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

`UULLLL D UURR U LLLLLL DDD RR UUUUU LL DDD R DD` — 36 keys

- `UULLLL` Up to the top row and west until you stand over YOU.
- `D` Shove YOU down into the slot. CRATE IS YOU: Claude has no rule left and stays put, a ghost. From here on every input moves all three crates, each one that can.
- `UURR` Up two, east two. The east crate is already against the edge, so it waits while the other two shift east.
- `U` Up once more: the middle crate reaches the top row, and the west one comes level with YOU, just east of it.
- `LLLLLL` West six times. The west crate leans on YOU, and YOU on the fixed IS, so it cannot move; the east crate stops behind it. The top crate runs along the top row into the corner.
- `DDD` Down three. The corner crate sits on the fixed CLAUDE and stays. The other two go down until the wall holds one of them: (3,5) and (4,4).
- `RR` East two. Now the wall holds the crate on (3,5), while the top crate moves to (2,0) and the third to (6,4).
- `UUUUU` Up five. The top crate cannot go up; the other two climb until all three are in the top row: (2,0), (3,0), (6,0).
- `LL` West two: (0,0), (1,0) and (4,0).
- `DDD` Down three. The two in the corner sit on the fixed CLAUDE and IS; the third drops to (4,3).
- `R` East one, all three: (1,0) on the top dot, (2,0) over the slot, and (5,3).
- `DD` Down twice. The crate on the top dot is held by the fixed IS below it. The one over the slot comes down to where YOU started, then into the slot, shoving YOU out; the third lands on the dot by the wall. Nobody is YOU any more, but every dot is covered.

## v9 — UNSUPERVISED

*Runs without you.*

### 9.0 · Right of way

```
 --------- 
|####v####|
|#### ####|
|@ $     .|
|#### ####|
 --------- 
```

`WWW RR R R RRR` — 10 keys

- `WWW` Wait three turns. The bot walks down its lane, through the crossing at (4,2), to the bottom.
- `RR` Step up to the crate and push it to the edge of the crossing. The bot comes back up through the crossing in front of it.
- `R` Onto the crossing, as the bot reaches the top of its lane.
- `R` Off it again, while the bot is still one step from the crossing on its way back down.
- `RRR` Three more pushes to the dot. The bot walks behind Claude.

### 9.1 · Helper and hazard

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

`UU DD RRUL DL UUU` — 13 keys

- `UU` Two pushes up: the first crate goes through the gap and into the corridor just as the bot arrives from the west, and the bot shoves it on east in the same turn.
- `DD` Claude steps back down while the bot delivers that crate to the dot at the east end.
- `RRUL` Round to the east side of the other crate and push it one step west, under the gap.
- `DL` Back round below it.
- `UUU` Up through the gap, across the corridor and into the notch. The crate crosses the corridor behind the bot, which is walking east.

### 9.2 · Shut it in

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

`WWRR R WWRRRDDL U RUL D U W LL` — 22 keys

- `WWRR` Wait two turns, then walk onto the dot as the bot goes through gate y (held open by the crate on plate b) and steps onto plate a.
- `R` Gate x is open for this one turn: step into it. The bot turns back off the plate and x shuts with Claude standing in it, which does not stop him leaving.
- `WWRRRDDL` Wait for the bot’s next lap, and walk round below the crate.
- `U` Push the crate up off plate b. Claude is standing on b himself now, so y stays open.
- `RUL` Step off b (y shuts), go round and push the crate west, next to x.
- `D` Back onto b: y opens as the bot comes east towards it.
- `U` Off again. The bot walks into y, which was open when the turn began; when the turn ends y has shut behind it.
- `W` The bot steps onto plate a and x opens. It cannot go back through y, so it stays on the plate, and x stays open.
- `LL` Push the crate through x and onto the dot.

### 9.3 · Hot standby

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

`DLLLL UU DDRRRRU LLL WWW` — 20 keys

- `DLLLL` Down, and push the lower IS west four times: across the dot and into the gap beside the bottom CRATE. That row now reads CRATE IS, with the dot where its last word would go. Claude is standing on the dot.
- `UU` Up into the empty slot at the end of the top sentence, and shove the crate to the top of its shaft. Now it faces up.
- `DDRRRRU` Back down over the dot, east along the bottom row and up beside AUTO.
- `LLL` Push AUTO west into the slot: CRATE IS AUTO. From the next turn the crate walks.
- `WWW` Wait three turns. The crate meets the top wall, turns round and steps down. Next it knocks AUTO out of the top sentence onto the dot, where AUTO ends the bottom sentence: still CRATE IS AUTO. So it walks on, knocks AUTO into the hole and stops on the dot.

### 9.4 · Three roles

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

`R LDDRU LU R DDRU LU R` — 16 keys

- `R` Push the first crate east. On ice it glides all the way to the far dot (6,2), across the lane before the bot steps down into it.
- `LDDRU` Round below the second crate and push it up into the top row.
- `LU` Back to its west side.
- `R` Push it east. It glides into the lane and stops against the first crate; the bot, coming down, shoves it onto the dot at (5,3).
- `DDRU` Round below the third crate and push it up into the top row.
- `LU` Back to its west side.
- `R` Push it east while the bot is standing in the lane at (5,2). It stops against the bot, on (4,2).

### 9.5 · Service lift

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

`WWWWW RRR U DR U L UU WWWWW D D R RUL DL UU` — 30 keys

- `WWWWW` Wait five turns, while the bot walks to the east end of its row.
- `RRR` Walk along the bottom to stand under the lift.
- `U` Push the lift up into the bot’s row, under the shaft, as the bot walks away west.
- `DR` Round to the crate.
- `U` Push it up behind the lift, as the bot turns and comes back east.
- `L` Step under the lift. The bot walks into the lift’s door; the crate holds the lift still, so the bot goes in.
- `UU` Push the lift up the shaft before the bot can walk out. In the shaft its door faces a wall; at the top the bot steps out, heading west.
- `WWWWW` Wait. The bot walks to the west end of the top row, turns, and shoves the lift east.
- `D` Claude goes down; the bot shoves the lift onto the far dot.
- `D` It walks into the lift again, which is against the wall now…
- `R` …and straight back out, heading west.
- `RUL` Round to the east side of the crate and push it west, under the shaft.
- `DL` Round below it.
- `UU` Up the shaft, arriving at the top just as the bot comes east: it shoves the crate onto the near dot.

## v10 — ERASE

*Frees memory.*

### 10.0 · /dev/null

```
 ----- 
|.    |
|     |
|##~##|
| $ $ |
|  @  |
 ----- 
```

`LLUR DRU DRRUL DLUUU RULL` — 21 keys

- `LLUR` West round the crates and up; push the west crate one cell east, into the middle column under the hole.
- `DRU` Round below it and push it north into the hole. The crate and the hole are erased together, and the gap in the wall is now plain floor.
- `DRRUL` Round the east end and push the other crate west into the middle column.
- `DLUUU` From below, push it north through the gap, all the way to the top row.
- `RULL` Step round to its east side and push it west twice, onto the dot.

### 10.1 · Spare instance

```
 ------ 
|.~$ @#|
|# ### |
|# $@@ |
|#   #.|
 ------ 
```

`DLD R LUUU LL DRRDDU RRURD` — 21 keys

- `DLD` Down: the west Claude of the pair steps into the bottom row; the east one has wall under him and stays. West: all three step, and the boxed-in Claude uses up his one free cell. Down: the east Claude drops into the bottom row too, so the pair stand in a line with the stub of wall at their east end.
- `R` East: the pair are jammed, one against the stub and the other behind him, so only the boxed-in Claude moves. He is back in his corner and has his free cell again.
- `LUUU` West: the first Claude reaches the foot of the shaft under the hole, and the boxed-in one is beside his crate again. Up three: the first Claude climbs the shaft into the hole and is erased with it; the cell is plain floor now. His partner stays in the bottom row, under the lower crate, which has wall above it.
- `LL` West twice: the boxed-in Claude pushes his crate over the filled hole and onto the top dot. He is free. The survivor steps west once, to the foot of the shaft.
- `DRRDDU` He steps down into the shaft. East twice: the wall beside the shaft holds him, and only the survivor moves, along the bottom row to the stub. Down twice and up: he goes to the foot of the shaft and back up, ending west of the lower crate; on the up, the survivor steps out of the bottom row into the crate's row.
- `RRURD` East twice: he pushes the lower crate east, with the survivor walking just ahead of it. Up: the survivor steps into the pocket above the bottom dot. East: the crate goes under him. Down: the survivor pushes it onto the dot.

### 10.2 · Respawn

```
 ------ 
|#     |
|@ & & |
|##~#~#|
|##o#o#|
 ------ 
```

`RURRD L D ⟲ RURD URRRDL D ⟲ RRD UR URDD` — 29 keys

- `RURRD` Round the top of the west disk to the cell between the disks.
- `L` Push the west disk one cell west, off the lip of the west hole.
- `D` Step into the hole. Claude and the hole are erased.
- `⟲` Restart. Claude is back at the start. The hole is KEEP, so it stays filled; the disk is KEEP, so it stays where you pushed it.
- `RURD` Push the disk back east, then from above push it down onto the filled hole.
- `URRRDL` Along the top to the east side of the east disk, and push it one cell west.
- `D` Into the east hole.
- `⟲` Restart. Both holes are filled for good.
- `RRD` Push the west disk down onto its dot.
- `UR` Push the east disk back east over its hole.
- `URDD` From above, push it down twice onto its dot.

### 10.3 · Moving the hole

```
 ----- 
| @  .|
|BIP  |
|VI #~|
| $   |
|    $|
 ----- 
```

`R D RRD D LLU DDLLU RRR DR UUU` — 22 keys

- `R` East one, above the loose word PUSH.
- `D` Push PUSH down a row. The bottom sentence now reads VOID IS PUSH, and the top one has lost its ending: crates are neither pushable nor solid. They are ghosts.
- `RRD` Over to the hole and push it down one.
- `D` Push it again, onto the spare crate. A ghost does not stop it. At the end of the turn the hole erases the crate, and itself.
- `LLU` Back to the word: push PUSH up into the top sentence. CRATE IS PUSH again.
- `DDLLU` Round to the west side of the remaining crate.
- `RRR` Push it east to the foot of the east column.
- `DR` Step round below it.
- `UUU` Push it up the column, across where the hole was, onto the dot.

### 10.4 · Hand-off

```
 ---------- 
|########  |
|      <~  |
|####### # |
|### $  @# |
|###     #.|
 ---------- 
```

`DLLLLU RRR DR U U UR URDDD` — 20 keys

- `DLLLLU` Down, west along the bottom row and up: Claude is west of the crate.
- `RRR` Push the crate east three times, into the column below the hole.
- `DR` Round below it.
- `U` Push it up one. It waits just south of the hole. The bot is one step from the hole, walking east.
- `U` Turn 13. Push the crate onto the hole; then the bot walks into the hole and shoves the crate east, off it. Erasing comes last: the bot and the hole go, the crate survives on the far side.
- `UR` Up through where the hole was, and push the crate east to the end of the row.
- `URDDD` Round above it and push it down the east edge onto the dot.

### 10.5 · Sentinel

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

`DDRRRRRRUL DLLU ULUR DDDRU RUL DLLU DLLULUUUR RRDDDRRU` — 47 keys

- `DDRRRRRRUL` Down to the bottom row, east along it and up beside the east crate; shove it west. It stops against the other crate.
- `DLLU` Round below the west crate; shove it north. It stops under the wall at (4,2).
- `ULUR` Round to its west side; shove it east. It stops against the wall at (6,3): in column 5, right under the dot. Leave it there for now. Shoved north while the holes are on, it would slide over the dot onto the far hole and be erased.
- `DDDRU` Down and round below the east crate; shove it north. It stops under the west crate.
- `RUL` Round to its east side; shove it west. It stops against the wall at (2,4), in column 3.
- `DLLU` Round below it; shove it north. It slides up column 3, stops on the near hole and is erased with it. The corridor is clear as far as the far hole.
- `DLLULUUUR` Round by the west edge to the cell behind IS; shove it east. IS slides out of VOID IS ERASE and stops on the far hole, because whatever is on a hole is about to be erased. But the same move has broken the sentence, and the sweep reads the rules as they are after the move: nothing is erased. IS stays on the hole.
- `RRDDDRRU` East along the corridor, down column 3 and round below the waiting crate; shove it north. It slides onto the dot and stops under IS.

## v11 — SKIP

*Has skip connections.*

### 11.0 · Edge case

```
 ------- 
|   #   |
|. @# $ |
|   #   |
 ------- 
```

`LLL ULLD RR` — 9 keys

- `LLL` The wall cuts the room in two, but the room wraps: walk west off the edge and Claude comes in at the east.
- `ULLD` Over the top of the crate and down on its west side.
- `RR` Push it east twice: off the east edge, in at the west, onto the dot.

### 11.1 · Ring buffer

```
 -------- 
|.====.=.|
|$$ $    |
|      @ |
 -------- 
```

`LLLLU R DLLLU R DLLU DLLU R DLU` — 24 keys

- `LLLLU` West along the bottom and up into the gap between the crates.
- `R` Shove the east crate. It glides east and stops against the west crate, which is the next cell along once you count through the seam: column 7, under a dot.
- `DLLLU` Round underneath and push the west crate up into the corner.
- `R` Shove the middle crate east. It stops against the crate at column 7.
- `DLLU` Down, west through the seam, and push the column-7 crate up onto its dot.
- `DLLU` Walk to column 5 and step up into the ice row: you are standing where the last crate has to stop.
- `R` Shove it east from there. Nothing in the row can stop it, so it goes once round the ring and stops behind you, on the cell you just left.
- `DLU` Push it up onto the last dot.

### 11.2 · Off by one

```
 ----- 
|@@$$ |
|     |
|     |
 ----- 
```

`URDL DR DRU RDDRUD L DULR U` — 21 keys

- `URDL` Up through the top edge, east, and down through the bottom edge: the east Claude pushes the first crate down a row. Back west.
- `DR` Down and east: push that crate in under the second one. The two crates now stand in a column.
- `DRU` Down, east, up. The west Claude steps up; the east one walks into the column of crates and stays where it is. One out of step.
- `RDDRUD` Lay the crates side by side in the middle row, at its east end, and put one Claude at its west end: across the seam, the pair is the next thing west of him.
- `L` West: that Claude walks into the pair (through the seam) and stays. Two out of step.
- `DULR` Stand the crates in a column again, under the Claude in the top row.
- `U` Up: that Claude walks into them (through the top edge) and stays, while the other steps up onto its dot. Three out of step, and done.

### 11.3 · Word wrap

```
 ----- 
|C    |
|I  @ |
|Y BP |
|$  . |
 ----- 
```

`LLDDR U LURR LDDRRU LL DLU DLL` — 24 keys

- `LLDDR` Down the west side and come up under the word CRATE.
- `U` Push CRATE up into the row of IS.
- `LURR` Round and push it east twice, to the east edge. Across the seam, the next cell east is IS.
- `LDDRRU` Back down, along the bottom (over the dot), and up on the east side of PUSH.
- `LL` Push PUSH west twice.
- `DLU` Down, west, up: PUSH goes in just east of IS. CRATE IS PUSH now reads through the seam, and CLAUDE IS YOU still stands.
- `DLL` Push the crate west twice: through the seam and onto the dot.

### 11.4 · Baggage claim

```
 ---------- 
|   ..> .. |
|$=$=$==$==|
|     @    |
 ---------- 
```

`WL U DLL U DWWWW LLLLL U DRRR UW` — 24 keys

- `WL` Wait one turn while the bot walks on, then step west under the crate below the dot at column 4.
- `U` Push it up onto its dot, just after the bot has gone by.
- `DLL` West to column 2 while the bot goes round through the seam.
- `U` Push the column-2 crate up the moment the bot arrives behind it. The bot carries it east until it touches the crate on 4. Two crates touching cannot be moved, so the bot is stopped, and turns round.
- `DWWWW` Step back down and wait while the bot goes back west through the seam.
- `LLLLL` West through the seam to column 7. The bot meets the pair from the other side, turns again, and comes back east past you.
- `U` Push the column-7 crate up onto its dot right behind it.
- `DRRR` East through the seam to column 0, while the bot turns at the pair once more and heads west.
- `UW` Push the last crate up in front of it and wait. The bot carries it west, through the seam, until it touches the crate on 7: the last dot.

### 11.5 · Gift wrap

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

`DDRRUU LL DDLLU R DRU DRRUUL L DLLU RRRR R L ULD L URU LUL L LL DLU` — 50 keys

- `DDRRUU` Down, east along the bottom (the wall is in the way on the middle row), and up into the gap between the two boxes.
- `LL` Push the small box west twice, to column 1. Its door is on its east side, so the crate has to go in from the east, and column 2 is where the crate can come up.
- `DDLLU` Down, west along the bottom, and up behind the crate.
- `R` Push the crate east, up to the wall: it is now under column 2.
- `DRU` Round below it and push it up into the top row, just east of the small box.
- `DRRUUL` Down, east under the wall, up to the top row, and west until Claude stands just east of the crate.
- `L` Push it west: in through the small box's door, onto the doorstep.
- `DLLU` Round to the corner, west of the small box.
- `RRRR` Push the small box east four times. The fourth push posts it through the big box's door, onto the doorstep inside.
- `R` Walk in after it. The big box is wedged into the corner, so Claude goes in through its door and shoves the small box one cell further in.
- `L` Step back west, towards the door. There is no way out: the seam brings Claude round to the east end of the row, and the step shoves the big box's crate west, onto its dot.
- `ULD` Over the top, and shove the crate back down off the dot, so that Claude can stand there. The small box has to end up just east of the crate, and the way there is west, round through the seam.
- `L` Push the small box west, onto the doorstep.
- `URU` Up, east, and up again, through the top seam: Claude comes in at the bottom row, where the crate is, and pushes it back up onto its dot.
- `LUL` Round behind the small box and push it west: through the seam to the east end of the row, right next to the crate.
- `L` West again, through the seam, into the small box. With the crate behind it, it cannot move, so Claude goes in through its east door and shoves the crate on the doorstep one cell in.
- `LL` Push that crate west twice. The second push takes it through the seam to the east end of the middle row.
- `DLU` Down, west through the seam, and push it up onto the dot.

## v12 — TAKEOFF

*All of the above, compounding.*

### 12.0 · The long way round

```
 ------- 
|  @    |
|   $   |
|##### #|
|  .# < |
 ------- 
```

`RRD L URRD L UR D` — 12 keys

- `RRD` Round to the crate's east side.
- `L` Push it west. It slides off the west edge, back in at the east, all the way round, and stops against your back: one cell east of where it was.
- `URRD` Round to its east side again.
- `L` Again: one more cell east. Now it is over the gap.
- `UR` Up and over it, while the bot comes back west over the seam towards the wall.
- `D` Push it down through the gap while the bot stands at the wall beside it. The bot turns and shoves it east: over the edge, round to the wall, onto the dot.

### 12.1 · Work from home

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

`L R ⟲ RRR W L D LL U R D WW ⟲ RR LLL ⟲ R` — 24 keys

- `L` Out of the west door onto the step. The crate stays in.
- `R` Push the house one cell east, so that later you can come up behind it from below. You cannot get back in: walking into a door only shoves the house.
- `⟲` Restart: you are home, inside the house, and so is the crate.
- `RRR` Out of the east door goes the crate, and you after it, across the empty column and onto plate a, which opens gate x.
- `W` Wait while the bot climbs into gate x. You cannot go down through it with the bot in it.
- `L` Into the column, above the bot. It meets you and turns back down.
- `D` Down into gate x behind it: the crate is holding it open for you too. With you in it, the bot cannot come up.
- `LL` Over plate b and on to the corner. The bot climbs back into the gate and on into the column; you are off b before it reaches y, so it turns back.
- `U` Up behind the house.
- `R` Push it into the column, which the bot has just left.
- `D` Onto plate b: gate y opens. The bot comes back up into gate x.
- `WW` Hold. The bot shoves the house up through y and on to the top row.
- `⟲` Restart: you are home, upstairs, and the crate is home with you. The bot is back in its pen.
- `RR` Out goes the crate, and you after it. The dot is on the other side of the house.
- `LLL` Push the house west, past the dot, into the corner.
- `⟲` Restart: the crate comes home to the house, now west of the dot.
- `R` Push it out of the east door, onto the dot.

### 12.2 · Passengers only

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

`RDD RR R UU L D U L R U UU` — 16 keys

- `RDD` Round the room-crate.
- `RR` Along to the word AUTO.
- `R` Push AUTO under IS: CRATE IS AUTO. Next turn the room-crate starts driving east along its row.
- `UU` Up to the top row, keeping pace with it.
- `L` Into the gate column. It arrives right under you.
- `D` Its one shove: down, to the foot of the gate. It is spent. The gate is shut, so it turns round, but you are in its way.
- `U` Out of its way: it comes up.
- `L` Aside. It comes up to the top edge.
- `R` Into its west door: spent, it takes you in instead of moving. It turns at the edge and heads down.
- `U` Up onto the plate inside it. The gate opens.
- `UU` It drives through the gate and onto the target, with you aboard.

### 12.3 · Moving day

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

`RLL ⟲ LLD L U ⟲ LUU RRR LLLDD RR RU DLLL UURR D RDL ULL DLU LURRR ULD R RURU L L U UU` — 61 keys

- `RLL` Out of the east door and push the house two cells west, into the bot's column. Two of its four shoves.
- `⟲` Restart, as a shortcut home: the house is KEEP and stays where it is.
- `LLD` Out of the west door and onto the plate.
- `L` Hold the plate (WEST meets the wall). The bot shoves the house into the open gate: shove three.
- `U` Step off. The gate was still open at the start of the turn, so the bot shoves the house out of it, upstairs: shove four. It is spent.
- `⟲` Restart: you are home, and home is upstairs.
- `LUU` Out of the west door and up beside the shaft.
- `RRR` Push AUTO out of the shaft, to the east end of the top row.
- `LLLDD` Back round to the house's west door.
- `RR` Straight through the house: it is spent, so it takes you in at one door and lets you out at the other.
- `RU` Push IS up into the top row, beside AUTO.
- `DLLL` Back through the house to the west side.
- `UURR` Up and along the top row to stand over the crate.
- `D` Push the crate down, beside the house's east door.
- `RDL` Round it, and push it west into the house: the crate is parked inside.
- `ULL` Push DISK west, out of the shaft.
- `DLU` Round below it and push it up into the top row.
- `LURRR` Round to its west and push it along the top row: DISK IS AUTO. From the next turn the house drives up and down the shaft.
- `ULD` Wait for it, then down beside the shaft.
- `R` Into its west door as it passes. You shove the parked crate out of its east door.
- `RURU` Out of the east door and round behind the crate, while the house goes up and down.
- `L` Push the crate into the shaft just as the house comes up under it: it shoves it on, to the foot of the gate.
- `L` Into the house's east door as it drops back.
- `U` Up onto the plate inside. The upper gate opens.
- `UU` The house drives up and pushes the crate through the gate onto the target.

### 12.4 · Hot reload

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

`LDLD RRR LLUU RD LDDRR UU LDLU RU L DRRU DRRU LL DLLUUR D LLU RDR URD U LUU ⟲ DU LDLU RRD RU LL DRU RD LLU L U` — 81 keys

- `LDLD` Both Claudes move on every key. The one in the shaft under the lab only bumps his walls for now. The one in the pocket steps west, pushes SLIP down out of its mouth, and goes round it through the corner, where CLAUDE IS (down) and VOID IS (across) both end.
- `RRR` Push SLIP east along the upper row, out of the way.
- `LLUU` Back to the pocket. The two UPs take the other Claude up too: the first shoves the lab into the niche, spending its one shove; the second is refused, so he walks in through its floor door.
- `RD` Across the pocket, and push KEEP down. The DOWN walks the passenger straight back out of the door, into the lane. In this life that costs nothing, since the spent lab lets him in again, but in the lane a RIGHT would walk him into the void.
- `LDDRR` Round KEEP by the west, down to the lower row and east along it. The passenger bumps the closed gate, drops into the shaft and bumps there.
- `UU` Up to KEEP's east side, and a bump against the bedrock. Both UPs lift the passenger: into the lane, then in through the door again.
- `LDLU` Push KEEP west, go round under it and push it up into the word row. The passenger steps out on the DOWN, bumps the gate, and comes back in on the UP.
- `RU` Round to its east side. The passenger climbs onto the lab's plate.
- `L` Push KEEP into the corner: CLAUDE IS KEEP and VOID IS KEEP.
- `DRRU` Down, east along the upper row, and a bump against the bedrock: it only lifts the passenger back onto his plate.
- `DRRU` Down, east to the end of the lower row, and up to SLIP's east side.
- `LL` Push SLIP west twice.
- `DLLUUR` Round its west side to the cell above it.
- `D` Push it down into the lower row.
- `LLU` West, and a bump against KEEP, wedged in the corner under IS: another lift for the passenger.
- `RDR` Round to SLIP's west side and push it east, over the pit.
- `URD` Round to its north side and push it down into the pit, onto the plate.
- `U` Up, and the passenger is back on his plate: both plates are held, and the pen gate opens at the start of the next turn.
- `LUU` Back into the pocket. Meanwhile the bot walks out of its pen, through the gate and the lab's empty home, into the void: both are gone.
- `⟲` Restart. Both Claudes are KEEP and stay where they are, the passenger inside the lab, which goes home to the lane with its shove back. The void is KEEP and stays gone. The bot goes back to its pen, and SLIP and KEEP go home, into the mouth of the pocket.
- `DU` Second life. The passenger must stay aboard: from the lab's floor a DOWN walks him out under it, and the only way back in spends the shove the bot needs. So every DOWN gets an UP. Push KEEP down and step back into the pocket.
- `LDLU` Push SLIP down the same way, step into the corner, and bump against IS for the UP.
- `RRD` Back east, and push KEEP down into the lower row.
- `RU` East, and a bump against the bedrock to answer it.
- `LL` Push SLIP west, next to the slot under CRATE IS.
- `DRU` Down, push KEEP east over the pit, and up.
- `RD` Push KEEP down into the pit, onto the plate.
- `LLU` West and up. The UP puts the passenger back on his plate, and both plates are held again.
- `L` Push SLIP into the slot under CRATE IS: CRATE IS SLIP. The gate opened at the start of this turn, and the bot walks into it.
- `U` Any key: the bot shoves the lab, which glides east over the void's old cell, through the seam, and stops on the pad against the bedrock.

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

## The hidden layer

*Spoilers for the secret ending.* After the game ships, its end card shows `CLAUDE 'S QUEST ☐ ☐`: the title screen still has two empty cells. Air Mail, first below, is the chain of moves across the world that fills them. Filled, the title reads QUEST IS YOU and the crate that holds the game walks; the stages after the chain are the rooms it can then open.

### Air Mail — filling the title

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

`RR RRRURRD R RRRR RRRRURDLDR UURRRRR RRRRRRL LLLLLL LL DL LLLLLLLL LLDLLDLLURUL LLLL` — 72 keys, from the title spawn once the game has shipped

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

`U RRRDDRRRDD LLLLL UDD RRRR RUU LLL D UU LLL U DD UUR` — 41 keys

- `U` Up out of the shaft. The gate below you is shut, and its plate is the one inside you: only Claude, standing on it, can hold it down.
- `RRRDDRRRDD` Down to his lane, the only way there is: along the top lane, down into the middle lane, along that and down again. You come out at the east end of the bottom lane, east of him.
- `LLLLL` Walk west to meet him. He walks into your back — it has no door — and turns round; follow him to the far end, where he turns and bumps into your back again.
- `UDD` Step up into the shaft under the seat and let him walk past underneath (the first step down is blocked by him, so it only waits while he walks clear). Now he is east of you, on the side your door is on.
- `RRRR` Follow him east. He turns at the end of the lane and walks into your door.
- `RUU` Into the corner and up the shaft. Your door is against the edge of the room the whole way, so he cannot get out.
- `LLL` West along the middle lane. The square east of you is free, so he steps out behind you, turns at the edge and follows you.
- `D` Wait at the west end, bedrock below you: he walks into your door.
- `UU` Up the shaft into the top lane. Bedrock covers your door all the way, so he stays in.
- `LLL` West along the top lane: he steps out behind you and follows.
- `U` Wait in the corner: he walks into your door.
- `DD` Down the corner shaft, bedrock on your door side, and into the west gate — open, because he is riding. He steps out of your door onto the seat, and both gates shut behind him.
- `UUR` Out of the shut gate (things inside one may leave) and up to your mark, right above him. He walks into one shut gate, turns, walks into the other: he stays where you put him.

### 0.2 · LOAD GAME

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

`DD U W ⟲ D UU RRDR ⟲ D RR D ⟲ D ⟲ DUU RRDRDR ⟲ R DD UWW ⟲` — 37 keys

- `DD` Down two, onto the plate in Claude’s lane. Claude walks out of your door, east.
- `U` Step back up. Claude turns at the wall and comes back west, onto the plate.
- `W` Wait: Claude walks on into the hole at the end of the lane. The hole is filled, and Claude is gone.
- `⟲` Load. KEEP is under QUEST, so the save is yours: you stay where you are, and Claude starts again, inside you. The hole stays filled.
- `D` Back onto the plate, and Claude walks out again.
- `UU` Up to your row. Claude now walks to and fro in the lane, on the plate every other turn.
- `RRDR` East, down, and into the gate on a turn that starts with Claude on the plate.
- `⟲` Load: Claude, out in the lane, starts again inside you, here in the gate. Nothing holds the plate now and the gate shuts, but a gate can always be left.
- `D` Down. Claude walks out east, straight into the hole on KEEP’s doorstep.
- `RR` Onto the filled hole, and push KEEP east, under CLAUDE: CLAUDE IS KEEP. The save is Claude’s now, and the lid is off the shaft.
- `D` Drop into the hole under the lid. You are gone.
- `⟲` Load. You are not saved, so you start again, on your mark, and KEEP goes back under QUEST. Claude was saved, so Claude stays exactly as before: gone.
- `D` One step down, back towards the plate (loading first costs the same).
- `⟲` Load again. The save is yours, so Claude starts again, inside you.
- `DUU` Park Claude in the lane again and go back up.
- `RRDRDR` Along your row and into the gate on a plate turn, down, and east onto the filled doorstep, next to KEEP.
- `⟲` Load: Claude is fetched past the gate again.
- `R` Push KEEP off the lid: CLAUDE IS KEEP.
- `DD` Down the shaft, over the hole you filled, into the bottom row. Claude walks out east, to the end of the row.
- `UWW` Step back up out of the way and wait: Claude turns at the end of the row and walks west onto the seat.
- `⟲` Load. The save is Claude’s: you go home to your mark, and Claude stays on the seat.

### 0.3 · OPTIONS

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

`LL L L L D UULL DR URRDD L U RU L DL U D LLL LLLL` — 33 keys

- `LL` Walk west together until you are against the wall.
- `L` You are stopped; he is not. He closes the gap.
- `L` He walks into your east door. The options screen is inside you, and now so is he.
- `L` He steps west, shoving ANTI one square along your door row.
- `D` He pushes STOP down, out of WALL IS STOP. Walls are off: the corridor wall is now a ghost.
- `UULL` Up two squares and west. Every sideways step he takes inside you, you take outside: you drift west through the switched-off wall.
- `DR` Down beside ANTI and push it back east, into the column STOP has just left.
- `URRDD` Round the top of it and down its east side.
- `L` Step into STOP’s old square, under ANTI.
- `U` Push ANTI up into the row above.
- `RU` Round to the square east of it.
- `L` Push it west, right under its slot.
- `DL` Down and west, underneath it.
- `U` Push it up: QUEST IS ANTI. Your controls are inverted; his are not.
- `D` Back down into the door row.
- `LLL` Each press of left now walks you east and him west. He walks through you and out of your back door.
- `LLLL` Keep going: you to your mark, he through the switched-off wall to his seat.

### 0.4 · CREDITS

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

`WWWWWWW LLL WWWWWW RWU WWDLL UU UUUUUU WW WWRRU WWW` — 42 keys

- `WWWWWWW` Let the credits roll. IS walks into the crossing just as CLAUDE comes up to it; CLAUDE cannot shove it, so CLAUDE turns round and scrolls down instead.
- `LLL` West along the reading row, turning IS back, until it is pinned between the west wall and you.
- `WWWWWW` Hold it there. CLAUDE, scrolling down, bumps into IS at the crossing and turns round again; then CLAUDE and PUSH scroll on up and round the wrap.
- `RWU` Step east into PUSH’s column and let IS go. PUSH walks into your bottom door; step up with it inside and it walks out of your top a beat ahead of where it would have been.
- `WWDLL` Two beats to spare: wait them out, then go back down and west to the crossing of CLAUDE’s column.
- `UU` Up into Claude’s cell (a ghost: nothing holds him yet) just as IS passes between CLAUDE and PUSH below you: CLAUDE IS PUSH, for one beat. Step up again: CLAUDE walks into Claude and shoves him up into your bottom door.
- `UUUUUU` Claude is inside you. Run up the column ahead of CLAUDE, round the wrap and on up to the crossing.
- `WW` CLAUDE walks through you (Claude, a ghost again, does not mind) and out of your top.
- `WWRRU` Wait two beats, then go east along the reading row, turning IS round once more, and up into PUSH’s column, just under Claude’s seat.
- `WWW` IS passes between CLAUDE and PUSH again: CLAUDE IS PUSH. PUSH walks into your bottom door and shoves Claude out of your top, onto his seat.

### 0.5 · QUIT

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

`DWD WWWWW DDD WWWUUU UUWU D UD UD DWWWUUWDUWW U WWW` — 41 keys

- `DWD` Down the shaft to IS’s pocket, pausing a beat while IS stands in its mouth. IS walks into your door.
- `WWWWW` Wait while IS walks across your inside and back out into its pocket; you will pick it up again on the way back, after CLAUDE.
- `DDD` Down to the bottom pocket. CLAUDE walks into your door.
- `WWWUUU` Wait three beats, then climb back to IS’s pocket, arriving as IS walks out of it: IS walks into your door after CLAUDE.
- `UUWU` Up to the top of the shaft, right under the void, pausing a beat on the way so that AUTO, pacing in and out of its pocket, is standing in the shaft just below you.
- `D` Step down onto AUTO: it is shoved down the shaft and walks on down. IS walks out of your door into AUTO’s empty pocket.
- `UD` Up, and down again onto IS as it steps out of the pocket: it is shoved down the shaft after AUTO. CLAUDE walks out of your door into the pocket.
- `UD` Up, and down onto CLAUDE the same way. Beneath you the three stand CLAUDE / IS / AUTO: CLAUDE IS AUTO, and Claude sets off east along the top row.
- `DWWWUUWDUWW` Now be the lid. Stay just above the column so it bounces in the shaft beneath you instead of walking off, while Claude walks to the east wall and turns round. The sentence comes and goes as the words jostle; Claude only walks while it holds. End at the top of the shaft with the column spelled under you.
- `U` Quit: step up into the void. You and the void are erased together. Nothing is YOU any more.
- `WWW` Press any key and watch: the column keeps rising behind you, and Claude walks west over the place where the void was, to his seat.

