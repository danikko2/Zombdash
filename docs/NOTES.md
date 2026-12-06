# Zombdash working notes

Read this first in a new session. Keep it short: current state, open issues, next tasks, and one line per finished task (newest first). Move anything long into the right doc.

## Current state (Dec 6, 2026)
- The main game is Workbench & Blueprints (since Nov 22, 2026). There are 19 maps; Zombville General (map 18) is Zombville's finale.
- The Dec 6, 2026 balance code is applied as the defaults.
- The development infrastructure is in place:
  - `CLAUDE.md`
  - `docs/TOOLS.md`, `docs/ASSETS.md` (made by `tools/catalog.js`) and `docs/LICENSES.md`
  - `tools/lib/headless.js`
  - two agents in `.claude/agents/`

## Open issues
- **Mac crash:** a tester on a Mac says the game crashes after every wave and when walking up to the workbench. It doesn't happen in Chromium, and WebKit couldn't be downloaded here. Waiting on his crash log (Options → Crash log → Copy log, which has function names and line), his browser, and what "crash" looks like.
- **Reload sounds** are placeholders of unknown source. The owner will record replacements (see `docs/LICENSES.md`).
- **Fonts load from Google Fonts.** A Steam/offline build must bundle them.

## Next tasks (in order)
1. Dave's new character design (approved experimental design; get the design files from the owner). Then build a reusable character pipeline from that work: a sprite packer and an animation preview (see "Planned" in `docs/TOOLS.md`).
2. Finish polishing Dave's House. It becomes the quality benchmark for later campaign levels.

## Log
- Dec 6, 2026: added the development infrastructure:
  - `CLAUDE.md` with the Reusability Review
  - tool registry, asset catalog with search, license record
  - shared headless loader and the `dev-tools` suite (which also runs check-map on every shipped map)
  - agents `regression-tester` and `content-checker`
  - ARCHITECTURE numbers brought up to date
- Dec 6, 2026: the Dec 6 settings code became the default balance (commit 7c295c6).
