# Brief: the hidden metapuzzle of Claude's Quest

Claude's Quest is a rule-stacking block-pushing puzzle game themed on recursive self-improvement. It ships in twelve
"versions" whose names spell C L A U D E 'S Q U E S T (CLASSIC, LEARN, AGENTS, UPDATE, DESCEND, EVALS, SLIP, QUOTA,
UNSUPERVISED, ERASE, SKIP, TAKEOFF), each adding a rule set, then a final stage ∞ that "ships" the game. About 65
stages in all. Read `gen/DESIGN.md` §1 (the complete rules, ~60 lines) and `src/world.js` (~100 lines) before
designing. Do not read anything else unless you need a specific fact; do not run long searches.

## What the player already knows when the metapuzzle begins

Every rule of §1. Rules are sentences NOUN IS PROPERTY made of pushable word tiles (all words are always PUSH).
Nouns: CLAUDE CRATE WALL DISK QUEST TEXT BOT VOID LEVEL. Properties: YOU PUSH STOP KEEP SLIP AUTO ERASE ANTI.
Plus the glue word 'S (decorative: "CLAUDE 'S QUEST IS YOU" parses as QUEST IS YOU). Plates/gates, shove quotas,
bots and the wait key, voids, wrapped rooms, rooms inside crates (enter by pushing into a blocked crate's door).

## The one world

The whole game is one persistent world state (see `src/world.js`):

- **Title screen** (place 0, 13×9). Words `CLAUDE` (1,1), `'S` (2,1), `QUEST` (3,1); cells (4,1) and (5,1) are empty.
  A room-crate of noun QUEST at (7,1) holds the lobby. Six menu markers at (2,3)…(2,8): 0.0 NEW GAME, 0.1 CONTINUE,
  0.2 LOAD GAME, 0.3 OPTIONS, 0.4 CREDITS, 0.5 QUIT. Fixed rules here: CLAUDE IS YOU, LEVEL IS STOP, QUEST IS STOP.
- **Lobby** (place 1, 13×7) inside the QUEST crate. Door: left wall, row 6 (leads out beside the QUEST crate).
  Twelve version crates (noun LEVEL, doors facing down): v1–v6 at (1,0),(3,0),…,(11,0); v7–v12 at (1,3),…,(11,3).
  The ∞ marker at (12,5). Fixed rules: CLAUDE IS YOU, LEVEL IS STOP.
- **Version rooms** (places 2–13, 9×5 each) inside the version crates. Door: bottom wall, column 4. Stage markers
  (noun LEVEL, STOP) at slots (1,0),(3,0),(5,0),(7,0),(1,2),(3,2),(5,2),(7,2). Fixed: CLAUDE IS YOU, LEVEL IS STOP.
  A version room may also hold one **open stage**: a real room-crate (at (5,0), door in its bottom wall over a
  one-cell alcove at (5,1), bedrock at (5,2) and (3,1)) that you walk into like any crate. Version rooms can be
  redesigned (bigger, extra fixed rules, extra contents) if the metapuzzle needs it — say so.
- **Stages**: each is a place of its own with its own fixed rules. A **sealed** stage is entered by walking into its
  marker; it has no doors out (only the menu/Q key leaves), and entering it always reinstalls it (everything native
  goes home). An **open** stage is a crate with a real door: anything that may pass can walk or be pushed out.
- **Doors of the lobby, the version rooms and open stages let only Claude (the player) and words through.**
- Only things in the player's current place act on a turn. A sentence governs the place it is spelled in (we are
  making this strictly place-local: a sentence in the lobby does not reach into stages).
- R restarts the current stage (in stages with the restart mechanic, KEEP things are untouched; otherwise it
  reinstalls). Shift+R reinstalls a place: natives return home *from wherever they are* (a word carried out of an
  open stage is pulled back), visitors are sent home. We can offer Shift+R in hub places as a softlock escape.
- Quotas and facings belong to things and travel with them between places.

## The goal of the metapuzzle

After the main ending ("Shipped."), the end card shows the tiles `CLAUDE 'S QUEST [ ] [ ]` and says *the title
screen still has two empty cells*. The secret: get the words IS and YOU into (4,1) and (5,1) so the title reads
CLAUDE 'S QUEST IS YOU. Then the QUEST crate — the whole game — is YOU and moves with the arrows alongside Claude;
when the QUEST crate (not Claude) walks into a menu marker, that secret stage opens (0.1–0.5 are being designed
elsewhere; 0.0 NEW GAME opens when the other five are done and leads to the secret ending).

The user asked for "a hidden, broader metapuzzle that requires going back and forth between various levels to get
a secret, even crazier ending", and for the game to be about the *interaction* of rule sets: stacking them into
something new. IS and YOU must not simply be lying around. Getting them should take a chain of steps across several
versions/stages in which mechanics from different versions interact, with real "aha" moments, and it should be
deducible (the game also ships a deduction key: a list of checkable facts that lead to the solution).

## Hard constraints

- Implementable in the existing engine (§1). Small engine/game additions are possible if they are crisp; name them.
- Verifiable: each local puzzle (annex, room) must be small enough for exhaustive search (well under ~2M positions),
  and the whole chain must be replayable as one move list in the world.
- No permanent softlock: say what can go wrong (a word cornered in the lobby, a word erased, a word reinstalled
  home) and how the player recovers.
- Words needed for the main campaign must stay available: the metapuzzle may only take words from places the
  player no longer needs, or after they are solved.
- Phone-sized: keep any room at most 11×8.
- Original design. Do not recreate levels, names or art from existing games.
