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
   - Private test build: https://claude.ai/artifact/QDkeZVVabUfwVkaQ1ENoKj (slug bc0a0361-3dea-48a7-b710-805fc712350e).
   - Phase 1 approved Dec 7: 8 directions (5 drawn + mirrored), dead bodies keep their clothes, branch `zombie-looks` with its own private test build.
   - Dec 7: the director turned down the hand-drawn and Dave-based faces. Approved route: ChatGPT draws each outfit as a game-ready atlas (prompt in the project plan doc), `from-atlas.js` converts it. Male A and Female A (two bodies, hunched and upright, both kept) are in; 40% of zombies reach with one arm; closed mouths were tried and turned down (ZLSHUT = 0). Body types cost no drawing time (each look is baked once; a wave still deals 12 looks), so more body types per sex are fine. Dec 8: Male B, Male C, Female B (suburb pool) and Female C scrubs (hospital pool, Zombville General) added with `--mode fixed`. All five Dave's House outfits done. Next: the director's notes, then the Runner (red skin, run) on the same bodies, the death fall with clothes kept, and the map pool in the Map Workshop.
   - Phase 2 started (branch `zombie-looks`): the system works end to end for the Walker with one male outfit (torn T-shirt and jeans, many colours). Next: the director's notes on the look, then the female body and the five Dave's House outfits, a fall/death animation and corpses that keep their clothes, then the Runner.
2. Bill on the character system (ChatGPT may also make a Style B version; the director picks).
3. Finish polishing Dave's House. It becomes the quality benchmark for later campaign levels.

## Log
- Dec 8, 2026 (branch `zombie-looks`): bug fixed: the game clears a bullet's b.px/b.py after its first frame, so every hit read as point blank (distance 0) and the distance fade never worked in play. Now the firing point is kept (b.sx/b.sy, tagged in the update hook) or the shooter is used (`zdSrc`). Real-bullet test added. Pool 24 x 8. Lesson: test with bullets flying through upd(), not hand-made ones.
- Dec 8, 2026 (branch `zombie-looks`): the game's own knock-back on hits (~15 px a shot at any range) now fades with distance by the gun's profile for zombies with looks (`ZLHIT.kbFade`, Deaths → Hit reactions; 0 restores the old push). Shotgun: ~12 px close, ~2 px at 200 px. Gameplay change, asked for by the director.
- Dec 8, 2026 (branch `zombie-looks`): pool 32 x 15; shotgun fades faster (range 90, min .06); the fall chosen blends toward pistol falls as strength drops (far shotguns no longer always fly); Death test panel shows the last kill's profile, strength and distance. Checked: the Deaths menu sets values live (browser test).
- Dec 8, 2026 (branch `zombie-looks`): director's changes: slide 0 on every profile; strength fades smoothly with distance (`zdFall`: `range`, `min` per profile, no hard line); bodies 60 s; pool 40 x 20 (and the pool now really grows: its timer used c.t, which stops on settling); more blood (hit 7, kill 22 drops, `ZLBLOOD.amt`, splats 60 s, 1500 max); hit reactions on shots that don't kill (`ZLHIT`: none / animation / animation + push, push px/s, recoil, lean, time, by profile strength, distance and weight). All in GAME BALANCE → Deaths (Hit reactions, Blood). Default: animation only (push changes gameplay: director's call).
- Dec 8, 2026 (branch `zombie-looks`): death fixes from review: bodies rest their lowest pixels on the ground with shadow and blood pool centred under their real outline (measured when drawn); arms are straight by default like the walking sprites (`ZLDG.elbows`, Deaths → Arms bend at the elbow); blood pool bigger (`ZLDEAD.poolW/poolH`, 22 x 9, in Deaths → Bodies).
- Dec 8, 2026 (branch `zombie-looks`): death-animation brief, prototype for review (`chars/zombie-deaths.js`, see TOOLS). Bodies are composed from the look's head and torso plus rig-painted bending arms and legs; weapon impact profiles (pistol < SMG < rifle < laser < shotgun < rocket); zombie weights; GAME BALANCE → Deaths editor; Death test keys; Old deaths switch. Benchmark (`tools/bench-deaths.js`, headless CPU raster, ms per frame new vs old): kill 10 at once 13.7 vs 15.5, 100 at once 22.4 vs 17.3, 160 bodies still 18.6 vs 22.7 (bodies alone 2.4 vs 3.5), sustained kills 29.8 vs 26.5, no heap growth. Waiting on the director's review before Runners/other looks are tuned and before anything goes to main. Open: online clients don't get death events yet (send `zdEvent`), corpse art is the standing sprite turned (supplemental lying sprites would be the next step if still too flat).
- Dec 8, 2026 (branch `zombie-looks`): falls bend instead of tipping stiff: legs and upper body are drawn as two pieces joined at the hips (`zlPose`: aU, aL, kL), knees buckle first, the upper body leads, and a ground shadow stretches out under the falling body.
- Dec 8, 2026 (branch `zombie-looks`): bodies break down into the ground (flatten, dirt bits) instead of fading; falls vary (tip, crumple, stagger, twist) and go back from the shot, landing on the side; shotguns, heavy rifle, Death Row, crossbow and rifle close up (and blasts) throw the body back (`ZLDEAD.blow`). Hits spray blood drops that land as splats (`ZLBLOOD`); the kill burst is blood-coloured for zombies with looks.
- Dec 8, 2026 (branch `zombie-looks`): dead bodies. A killed zombie with a look tips over away from the hit, lies in its own clothes with a blood pool, and fades after 40 s (game time). At most 160 at once (phones 60); the oldest fade first. Numbers in `ZLDEAD`. Not yet: bodies on online clients (they don't run the kill), map-placed dead zombies (still `CMDZ` kinds).
- Dec 8, 2026 (branch `zombie-looks`): the Runner (phase 4) uses the new looks: red skin on the same outfits, a run (both legs, longer stride, `ZLRUN`), pumping arms and a forward lean (`ZLLEAN`). `ZLTYPE` now carries `gait` and `stride`. Game numbers unchanged (pinned in the zombie-looks suite).
- Dec 8, 2026 (branch `zombie-looks`): every atlas body stands the same height in all 5 directions (converter levels the heads). Garments change colour: Male B hat, flannel and vest, Male C hoodie, Female B hair and top, the nurse's hair (her scrubs stay as drawn). New `tools/gen/zombies/bodies.js` rebuilds all bodies; converter option `--garb`; cloth ramps tan, olive, maroon, teal.
- Dec 7, 2026 (branch `zombie-looks`): zombie looks Phase 2 foundation. New: `chars/zombie-parts.js`, `chars/zombie-looks.js`, suite `zombie-looks`, `tools/bench-horde.js`, `tools/chars.js looks`, test switches "Old zombie looks" and "Horde test key". Benchmark (headless CPU drawing, every zombie on screen): the new looks cost about the same as the old sprites (within about 5% in the same session); the update is cheap (about 2 ms for 500 zombies); drawing the zombies on screen is what limits a horde.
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
