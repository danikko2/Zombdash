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
1. Dave's new character (branch `chars-dave`, V17 Style B redrawn at screen resolution).
   - Stage 1 (Dave with the pistol) approved after face, leg and outline fixes.
   - Stage 2 done: every gun, recoil, reload, hurt flinch, downed, headlamp, colour variants.
   - Stage 2 follow-up (Dec 6): complete screen-resolution art for all 19 guns (`chars/guns.js`), also used in the store; the head is always drawn over held guns; the headlamp shows no glow through the head. Waiting for the director to pick an SMG (`CRGOPT[1]`) and a heavy rifle (`CRGOPT[6]`); `CRGPICK` holds option A for now.
   - After that: Bill and the Walker on the same system. ChatGPT will also make Style B versions of them, and the director picks.
   - Nothing goes to main until the director approves.
2. Finish polishing Dave's House. It becomes the quality benchmark for later campaign levels.

## Log
- Dec 6, 2026 (branch `chars-dave`): the character system pilot.
  - Dave at screen resolution: 8 directions, idle + breathing, an 8-frame distance-driven walk. After the first review: see-through face notches filled; legs 2 px longer and split near the belt in profile (closer to the original Dave's walk).
  - Arms on a centred two-handed pistol; one pose for the sprite, shadow and muzzle; F8 switches to the old art.
  - Shoulder hold for long guns (Dec 6): shotguns, Rifle, H.Rifle, L.Shotgun, Death Row, Life Saver; F9 compares with the hip hold. Pistols use the extended two-hand hold. Dec 6 list: shoulder = SMG, all shotguns, rifles, Laser, crossbows/bows, Chicken Gun, Death Row, Life Saver; hip = miniguns, Fire Hose, Bubble Cannon; Rocket still on the chest hold (not decided). Next: pick the hold gun by gun.
  - New tools: `tools/chars.js`, `tools/chars-record.js`, `tools/gen/dave/`, `tools/lib/png.js`, `tools/lib/pixel-reduce.js`.
  - New suite: `characters`.
- Dec 6, 2026: added the development infrastructure:
  - `CLAUDE.md` with the Reusability Review
  - tool registry, asset catalog with search, license record
  - shared headless loader and the `dev-tools` suite (which also runs check-map on every shipped map)
  - agents `regression-tester` and `content-checker`
  - ARCHITECTURE numbers brought up to date
- Dec 6, 2026: the Dec 6 settings code became the default balance (commit 7c295c6).
