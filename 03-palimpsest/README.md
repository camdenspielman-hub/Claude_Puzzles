# Palimpsest

An original "exquisite corpse" logic puzzle in the spirit of *Rorschach's River*, built as a single-file browser game.

Open `index.html` to play.

## The idea

Rorschach's River chains 50 path-drawing rulesets down one tall grid. Palimpsest keeps the chain and the overlapping seams, and changes everything else:

- The shared language is not a path. Every cell is **ink or paper**, and each of the eleven grids reads that ink differently.
- Consecutive grids overlap in a 2×3 **fold**. Those six cells must satisfy both rulesets at once, and information flows through the folds in both directions. No grid can be finished alone.
- None of the eleven rulesets appears among the original's fifty.
- The ten folds, read as Braille cells, spell a final word. It is revealed when the last grid is solved.

| # | Tongue | Ink means | Rule in one line |
|---|---|---|---|
| I | Switchboard | a thrown switch | Lights Out parity: ringed lamps must end lit or dark |
| II | Drip | wet ink | columns hang from the top, neighbours differ, row clues count enclosed dry cells |
| III | Conch | shell pigment | each cell is Rule 30 of the three cells beneath it |
| IV | Duel | a victory | a round-robin results matrix: mirror cells are opposite, scores at the side |
| V | Dice | a pip | nine die faces; top row + middle row = bottom row |
| VI | Mirrors | a silvered mirror | lettered beams must exit at their twin port |
| VII | Petri | a living cell | the pattern is a Game of Life still life |
| VIII | Gambit | a pawn | piece numbers count reachable empty squares; every pawn is capturable |
| IX | Mobile | a weight | every row balances on its pivot |
| X | Census | a mark | each line holds as many marks as there are crossing lines whose count equals its label |
| XI | Nocturne | a note | one note per row and column; all seven leaps differ |

## Files

- `index.html` — the game (self-contained; fonts load from Google Fonts).
- `DEDUCTION_KEY.md` — the full step-by-step logical solve. The same key is in the game under **Key**, where each step highlights its cells.
- `SOLUTION.md` — the answer grids.
- `gen/` — how the puzzle was made and checked:
  - `engine.js` constraint engine; `rules.js` the eleven rulesets, each with a constraint builder and a separately written validator.
  - `build.js <seed> <maxWhatIfs> <out.json> <budget>` lays out the river, pre-sets the folds to Braille, generates a solution per grid, then strips clues while the whole puzzle stays solvable by logic.
  - `key.js puzzle.json` re-validates the stored solution, runs an exhaustive search to confirm it is the only one, and writes the deduction trace.
  - `test_equiv.js` brute-forces small boards to confirm the builders and the validators accept exactly the same assignments.
  - `puzzle.json`, `puzzle_key.json` — the published puzzle (seed 4) and its key.
- `app/` — game source (`shell.html`, `themes.js`, `core.js`); `node app/make.js gen/puzzle.json out.html` rebuilds `index.html`.

## What was verified

- The stored solution passes all eleven independent validators.
- An exhaustive search finds exactly one solution.
- The deduction key reaches that solution using single-clue steps plus 38 short proofs by contradiction (longest chain: 9 links).
- Builders and validators agree on every one of ~4.5 million brute-forced small-board assignments.
