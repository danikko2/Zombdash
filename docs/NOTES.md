# Zombdash working notes

Read this first in a new session. Keep it short: current state, open issues, next tasks, and one line per finished task (newest first). Move anything long into the right doc.

## Current state (Dec 7, 2026)
- Dave's new character and the new gun art are in main (approved Dec 7). Other survivors still use the old sprites.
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
1. Zombie appearance system (brief of Dec 7, saved in the project as `claude/zombie-appearance-plan.md`).
   - Phase 1 (architecture proposal) is written and waits for the director's approval. Nothing is built yet.
   - Work goes on a branch with a private test build until approved.
2. Bill on the character system (ChatGPT may also make a Style B version; the director picks).
3. Finish polishing Dave's House. It becomes the quality benchmark for later campaign levels.

## Log
- Dec 9, 2026 (branch `chars-bill`): small bulges on Bill's sides smoothed (`smooth` in tools/gen/bill/make.js: a 1–2 px lump on an otherwise straight edge in the torso rows, e.g. on his back in the side view); head sharpening 0.8.
- Dec 9, 2026 (branch `chars-bill`): Bill's face sharper: the converter samples the medoid colour of each pixel's middle (not the average), sharpens the head a little and keeps 56 colours.
- Dec 9, 2026 (branch `chars-bill`): Bill on the character system: the director's ChatGPT atlas (Dave's layout) converted by `tools/gen/bill/make.js` (shrunk, arms removed, outlined), `CRDEF.bill` (plaid sleeves, his gun), and survivor bosses with new art are drawn by the rig (`CRBP`), so Dave's House's boss Bill uses it too. Waiting for the director's review.
- Dec 8, 2026: fixed Splitters not splitting before their unlock wave (Test Room, Workshop and playtest maps) or during the intro wave of another type: `zQ` lets a split (`ZC[t].of`) through the unlock and intro checks; the cap still applies. Test in spawn-system.
- Dec 7, 2026: merged `chars-dave` into main: Dave at screen resolution, the new gun art, and the holds (shoulder, hip, over-the-shoulder, extended pistol). F8/F9 comparison keys now work only in test mode. New test switch: weapon cycle key (G / Shift+G).
- Dec 6, 2026 (branch `chars-dave`): the character system pilot.
  - Dave at screen resolution: 8 directions, idle + breathing, an 8-frame distance-driven walk. After the first review: see-through face notches filled; legs 2 px longer and split near the belt in profile (closer to the original Dave's walk).
  - Arms on a centred two-handed pistol; one pose for the sprite, shadow and muzzle; F8 switches to the old art.
  - Shoulder hold for long guns (Dec 6): shotguns, Rifle, H.Rifle, L.Shotgun, Death Row, Life Saver; F9 compares with the hip hold. Pistols use the extended two-hand hold. Dec 6 list: shoulder = SMG, all shotguns, rifles, Laser, crossbows/bows, Chicken Gun, Death Row, Life Saver; hip = miniguns, Fire Hose, Bubble Cannon; Rocket over the shoulder ('over'). Next: pick the hold gun by gun.
  - New tools: `tools/chars.js`, `tools/chars-record.js`, `tools/gen/dave/`, `tools/lib/png.js`, `tools/lib/pixel-reduce.js`.
  - New suite: `characters`.
- Dec 6, 2026: added the development infrastructure:
  - `CLAUDE.md` with the Reusability Review
  - tool registry, asset catalog with search, license record
  - shared headless loader and the `dev-tools` suite (which also runs check-map on every shipped map)
  - agents `regression-tester` and `content-checker`
  - ARCHITECTURE numbers brought up to date
- Dec 6, 2026: the Dec 6 settings code became the default balance (commit 7c295c6).
