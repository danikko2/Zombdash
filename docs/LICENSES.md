# Asset sources and licenses

Every asset that ships in the game, where it came from and whether it can ship commercially (Steam). Add a row **before** you add an outside asset. Don't assume something found online is free to use commercially. ⚠ means it must be settled before a Steam release.

Not legal advice: check the source's current terms when it matters.

| Asset | Where | Source / creator | License / terms | Commercial use | Attribution | Modified | Status |
|---|---|---|---|---|---|---|---|
| Survivor sprites (`survivors.png`) | `src/assets/sprites/` | Generated with ChatGPT (OpenAI) for the owner, then cut into frames | OpenAI's terms give the user the rights to output, as between user and OpenAI | Allowed by OpenAI's terms | None required | Yes (frames, guns, poses added) | ⚠ Steam needs an AI-generated content disclosure (see below) |
| Zombie and projectile sprites (`zombies.png`) | `src/assets/sprites/` | Generated with ChatGPT (OpenAI) | As above | As above | None | Yes | ⚠ As above |
| Dave, new character art (`src/assets/chars/dave.png`) | `src/assets/chars/`; source atlases in `tools/gen/dave/src/` | V17 "Style B" atlases from the owner's Dave V17 package (ChatGPT-made concept and sprites, refined over V1–V17), brought to screen resolution and re-animated by script (`tools/gen/dave/make.js`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, repaired, new walk legs, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Zombie look atlases (Walkers `walker_*_raw.png`, big bodies `brute_*_raw.png`, Splitters `splitter_{red,orange,purple,green,blue,yellow}_raw.png`, Splitling crawlers `crawl_*_raw.png`) | `tools/gen/zombies/src/`, converted into `src/js/chars/zombie-bodies.js` | Generated with ChatGPT (OpenAI) by the owner, Dec 2026 | As above | As above | None | Yes | ⚠ As above |
| Gun pictures at screen resolution (`src/js/chars/guns.js`) | in code | Drawn as text pixel art for the game (Dec 6, 2026), after the old gun designs | Own | Yes | None | — | OK |
| Bill, new character art (`src/assets/chars/bill.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/bill_atlas_raw.png` | The owner's ChatGPT atlas made on Dave's layout (Dec 9, 2026), brought to screen size by script (`tools/gen/survivors/make.js bill`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, arms removed, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Susie, new character art (`src/assets/chars/susie.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/susie_atlas_raw.png`, design sheet `susie_sheet_raw.png` | The owner's ChatGPT atlas made on Dave's layout (Dec 10, 2026), brought to screen size by script (`tools/gen/survivors/make.js susie`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Tim, new character art (`src/assets/chars/tim.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/tim_atlas_raw.png`; his great sword (`CRSWORD` in `chars/rig.js`) is drawn in code after the owner's ChatGPT design `tim_sword_design.png` | The owner's ChatGPT atlas made on Dave's layout (Dec 10, 2026), brought to screen size by script (`tools/gen/survivors/make.js tim`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Robot, new character art (`src/assets/chars/robot.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/robot_atlas_raw.png` | The owner's armless ChatGPT atlas made on Dave's layout (Dec 12, 2026), brought to screen size by script (`tools/gen/survivors/make.js robot`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Penny, new character art (`src/assets/chars/penny.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/penny_atlas_raw.png` | The owner's armless ChatGPT atlas made on Dave's layout (Dec 13, 2026), brought to screen size by script (`tools/gen/survivors/make.js penny`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| The Mayor, new character art (`src/assets/chars/mayor.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/mayor_atlas_raw.png` | The owner's armless ChatGPT atlas made on Dave's layout (Dec 13, 2026; 7 rows, North-West mirrored from North-East by the converter), brought to screen size by script (`tools/gen/survivors/make.js mayor`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, mirrored row, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Survivor select portraits (`src/assets/portraits/*.png`: Dave, Rebecca, Robot, Bill, Susie, Tim, Penny, The Mayor) | `src/assets/portraits/`; the pictures as they came in `tools/gen/portraits/src/` | The owner's ChatGPT portraits (Dec 13–14, 2026), trimmed and shrunk by script (`tools/gen/portraits/make.js`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (trimmed, shrunk, 160 colours) | ⚠ Disclose on Steam as AI-generated |
| Rebecca, character art (`src/assets/chars/rebecca.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/rebecca_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 9 columns: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js rebecca`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Two-handed stance reference (`Two_Handed_Stance_Reference.webp`, V17 package) | Not in the repo | Unknown | Unknown | — | — | — | Reference only. Never ship it |
| Reload sounds (`reload-*.mp3`, 4 files) | `src/assets/sounds/` | **Unknown** | **Unknown** | **Unknown** | ? | ? | ⚠ Placeholders. The owner will record replacements. Don't ship to Steam until they are replaced or their source is found. |
| All other sounds (`SF`, 134) | `audio/sound.js` | Synthesized in code by the game | Own | Yes | None | — | OK |
| Map art: props, terrain, kit pieces, effects | `src/js/**` | Drawn in code for the game | Own | Yes | None | — | OK |
| Map thumbnails (`map-NN.jpg`) | `src/assets/thumbs/` | Screenshots of the game | Own | Yes | None | — | OK |
| `park.png`, `park2.png` | repo root | Screenshots of City Park | Own | Yes | None | — | Reference only, not built into the game |
| Fonts: Press Start 2P, VT323, Pirata One, Barlow, Barlow Condensed | Loaded from Google Fonts in `src/index.html` | Google Fonts | SIL Open Font License | Yes | Keep the license text when bundling | No | ⚠ Loaded over the network. A Steam/offline build must bundle the font files and their OFL texts. |
| Supabase client (online accounts) | `online/` | Supabase (hosted service) | Service terms; the anon key is public by design | Yes (free tier) | — | — | OK. Never ship the service_role key. |

## Steam: AI-generated content
- Steam's content survey asks whether a game contains generative-AI content that players see or hear, pre-generated or generated live.
- Pre-generated art counts, and the answer appears on the store page. Tools used only behind the scenes, such as code assistants, don't need disclosing.
- The ChatGPT sprites are pre-generated content, so they need disclosing. Code written with Claude doesn't.
- Keep this table up to date so the disclosure can be written from it.

## Replacing placeholder assets
- Recorded sounds load by file name from `src/assets/sounds/` (`{{asset:sounds/<file>}}`), so a new recording of the same name drops in without code changes.
- For a new sound, add the file and its row here, then run `node tools/catalog.js`.
- When a sprite sheet is redrawn, keep every frame at the same position (see `PS` / `ZS` in `render/sprites.js`), or update the frame tables in the same change.

## Props made as data (Prop Studio)
- `src/props/*.json`: the five sample props (coffee_table_low, bookcase_tall, school_desk_chair, papers_scattered, palm_tall_potted) are own work, drawn by `tools/gen/props/samples.js`.
- Every official prop carries `author`, `source` and `license`. A prop from an outside picture needs a line here before it is published.
