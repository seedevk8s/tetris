# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Browser-playable Tetris MVP built with plain HTML + CSS + vanilla JavaScript — no build step, no package manager, no external libraries.

## Commands

There is no build/lint/test tooling in this project (plain static files). To run it:

```bash
# Option 1: open directly
open index.html   # or double-click it in a file browser

# Option 2: static server (recommended — avoids file:// restrictions)
python3 -m http.server 8000
# then visit http://localhost:8000
```

To sanity-check `js/main.js` after an edit (no test suite exists):

```bash
node --check js/main.js
```

## Architecture

Three files, no modules, no bundler — edit `js/main.js` or `css/style.css` and refresh the browser.

- `index.html` — static structure only: `#board` (empty container, populated by JS), score/lines display, controls legend, and a hidden `#game-over-overlay` with a restart button.
- `css/style.css` — visuals only: `#board` is a CSS Grid (10 cols × 20 rows) of `.cell` divs; piece/board colors are set inline from JS (`COLORS` map), not via CSS classes.
- `js/main.js` — single IIFE containing all game state and logic (`day01/tetris/js/main.js`):
  - **State**: a flat `board` (`ROWS x COLS` array, `null` = empty, or a tetromino type letter), the falling `current` piece (`{type, rotation, row, col}`), plus `score`/`linesCleared`/`dropInterval`/`isGameOver`.
  - **Piece data**: `SHAPES` hardcodes all 4 rotation states per tetromino as `[row, col]` offset lists (not runtime matrix rotation) — this is deliberate, to avoid rotation-math edge cases. `O` only has one rotation state, reused for all 4.
  - **Collision**: `getPieceCells()` resolves a piece to absolute board cells; `isValidPosition()` is the single source of truth for legality (walls, floor, occupied cells) and gates every move/rotate/lock.
  - **Rotation**: `tryRotate()` tries the new rotation in place, then nudged one column left, then one right; if all three fail it's a no-op. No SRS wall-kick table.
  - **Game loop**: `loop()` runs on `requestAnimationFrame` and uses a delta-time accumulator (`dropTimer` vs `dropInterval`) to decouple automatic gravity ticks from rendering — there is no separate `setInterval`.
  - **Lock/clear/spawn cycle**: `softDrop()`/`hardDrop()` failing to move down calls `lockPiece()` → merges the piece into `board` → `clearLines()` (score/line bookkeeping, speeds up `dropInterval`) → `spawnPiece()` → if the new spawn position collides, `triggerGameOver()`.
  - **Rendering**: `render()` does a full repaint of all 200 cached `cellElements` every frame (board state + current falling piece merged) — no diffing, since 200 DOM nodes is cheap at this scale.
  - **Input**: one `keydown`/`keyup` pair. Movement/soft-drop rely on native OS key-repeat; rotate and hard-drop are debounced via a `keysDown` map so a held key doesn't fire repeatedly.
  - **Restart**: `restart()` resets all module-level state and re-enters the `requestAnimationFrame` loop; bound to the overlay's restart button.

See `README.md` for controls/feature scope and `PLAN.md` for the original design rationale behind these choices.

## Workflow logging

For every prompt given in this project going forward, append an entry to `WORKFLOW.md` containing:
- the prompt **verbatim, unmodified** (exact original text), and
- a **summarized** description of what was done in response.

Follow the existing entry format already used in `WORKFLOW.md` (dated section per prompt, quoted original prompt, then a "결과 요약" summary).

## Git

When updating this branch from the remote, use **merge**, not rebase:

```bash
git pull --no-rebase   # or: git config pull.rebase false
```

Do not run `git pull --rebase` or `git rebase origin/<branch>` in this repository.
