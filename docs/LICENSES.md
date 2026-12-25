# Asset sources and licenses

Every asset that ships in the game, where it came from and whether it can ship commercially (Steam). Add a row **before** you add an outside asset. Don't assume something found online is free to use commercially. ⚠ means it must be settled before a Steam release.

Not legal advice: check the source's current terms when it matters.

| Asset | Where | Source / creator | License / terms | Commercial use | Attribution | Modified | Status |
|---|---|---|---|---|---|---|---|
| Survivor sprites (`survivors.png`) | `src/assets/sprites/` | Generated with ChatGPT (OpenAI) for the owner, then cut into frames | OpenAI's terms give the user the rights to output, as between user and OpenAI | Allowed by OpenAI's terms | None required | Yes (frames, guns, poses added) | ⚠ Steam needs an AI-generated content disclosure (see below) |
| Zombie and projectile sprites (`zombies.png`) | `src/assets/sprites/` | Generated with ChatGPT (OpenAI) | As above | As above | None | Yes | ⚠ As above |
| Dave, new character art (`src/assets/chars/dave.png`) | `src/assets/chars/`; source atlases in `tools/gen/dave/src/` | V17 "Style B" atlases from the owner's Dave V17 package (ChatGPT-made concept and sprites, refined over V1–V17), brought to screen resolution and re-animated by script (`tools/gen/dave/make.js`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, repaired, new walk legs, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Zombie look atlases (Walkers `walker_*_raw.png`, big bodies `brute_*_raw.png`, Splitters `splitter_{red,orange,purple,green,blue,yellow}_raw.png`, Splitling crawlers `crawl_*_raw.png`) | `tools/gen/zombies/src/`, converted into `src/js/chars/zombie-bodies.js` | Generated with ChatGPT (OpenAI) by the owner, Dec 2026 | As above | As above | None | Yes | ⚠ As above |
| Juggernaut family sheet art (`src/assets/bosses/jug.png`, `jug.json`) | `src/assets/bosses/`; source sheets `tools/gen/bosses/src/jug/` (one animation and direction each) | Generated with ChatGPT (OpenAI) by the owner from Claude's prompts, Dec 19 2026; converted by `tools/gen/bosses/make.js` | As above | As above | None | Yes | ⚠ As above |
| Gun pictures at screen resolution (`src/js/chars/guns.js`) | in code | Drawn as text pixel art for the game (Dec 6, 2026), after the old gun designs | Own | Yes | None | — | OK |
| Bill, new character art (`src/assets/chars/bill.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/bill_atlas_raw.png` | The owner's ChatGPT atlas made on Dave's layout (Dec 9, 2026), brought to screen size by script (`tools/gen/survivors/make.js bill`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, arms removed, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Susie, new character art (`src/assets/chars/susie.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/susie_atlas_raw.png`, design sheet `susie_sheet_raw.png` | The owner's ChatGPT atlas made on Dave's layout (Dec 10, 2026), brought to screen size by script (`tools/gen/survivors/make.js susie`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Tim, new character art (`src/assets/chars/tim.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/tim_atlas_raw.png`; his great sword (`CRSWORD` in `chars/rig.js`) is drawn in code after the owner's ChatGPT design `tim_sword_design.png` | The owner's ChatGPT atlas made on Dave's layout (Dec 10, 2026), brought to screen size by script (`tools/gen/survivors/make.js tim`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Robot, new character art (`src/assets/chars/robot.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/robot_atlas_raw.png` | The owner's armless ChatGPT atlas made on Dave's layout (Dec 12, 2026), brought to screen size by script (`tools/gen/survivors/make.js robot`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Penny, new character art (`src/assets/chars/penny.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/penny_atlas_raw.png` | The owner's armless ChatGPT atlas made on Dave's layout (Dec 13, 2026), brought to screen size by script (`tools/gen/survivors/make.js penny`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| The Mayor, new character art (`src/assets/chars/mayor.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/mayor_atlas_raw.png` | The owner's armless ChatGPT atlas made on Dave's layout (Dec 13, 2026; 7 rows, North-West mirrored from North-East by the converter), brought to screen size by script (`tools/gen/survivors/make.js mayor`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, mirrored row, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Survivor select portraits (`src/assets/portraits/*.png`: Dave, Rebecca, Leah, Bret, Cassie, Darren, Jack, Sora, Heather, John, Steve, Abigail, Officer Ray, Dr. Watts, Buck, Ken, Charles, Kirk, Scoops, Chief Mac, Rusty, Horseman, Hank, Robot, Bill, Susie, Tim, Penny, The Mayor) | `src/assets/portraits/`; the pictures as they came in `tools/gen/portraits/src/` | The owner's ChatGPT portraits (Dec 13–14, 2026), trimmed and shrunk by script (`tools/gen/portraits/make.js`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (trimmed, shrunk, 160 colours) | ⚠ Disclose on Steam as AI-generated |
| Rebecca, character art (`src/assets/chars/rebecca.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/rebecca_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 9 columns: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js rebecca`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Hank, character art | `src/assets/chars/hank.png`; from `tools/gen/survivors/src/hank_stand_raw.png` | The owner's ChatGPT picture (eight standing views, Dec 21, 2026); eyes, star and walking legs drawn from code by Claude for the owner | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Leah, character art (`src/assets/chars/leah.png`) | `src/assets/chars/`; body from `tools/gen/survivors/drawn/leah_body.png`, legs by `tools/gen/survivors/drawn/leah.js` | The owner's ChatGPT atlas (`tools/gen/survivors/src/leah_atlas_raw.png`) from the belt up and standing; walking legs drawn from code by Claude for the owner (Dec 21, 2026) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Walking legs of every other survivor with a character sheet | `src/assets/chars/` | Drawn from code by Claude for the owner (Dec 21, 2026, `tools/gen/survivors/drawn/`), in the colours of the owner's own atlases (their rows above and below); the rest of each picture is unchanged | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| George and his sea monster, stand-in art (`src/assets/chars/george.png`, `src/assets/bosses/gill.png`) | `src/assets/`; scripts `tools/gen/survivors/george.js`, `tools/gen/bosses/gill.js`, `sculpt.js` | Modelled and painted from code by Claude for the owner (Dec 23, 2026), his own idea (a goofy marine biologist on a green lake monster); no outside material. The owner's sheets replace it later | Own | Yes | None | — | ⚠ Stand-in; if it ever ships, disclose on Steam as AI-generated |
| Gill at sea (`src/assets/bosses/gillsea.json`; version 2, five times the small one), the boat, the sea, the wave, gulls, the duck, all drawn or modelled by code | `src/js/bosses/sea-*.js`; script `tools/gen/bosses/gill-sea.js` | Made from code by Claude for the owner (Dec 24, 2026), from his own idea; no outside material | Own | Yes | None | — | ⚠ Stand-in; if it ever ships, disclose on Steam as AI-generated |
| Sounds and two tunes of the ocean fight | `src/js/bosses/sea-show.js` | Synthesized in the game, written for it | Own | Yes | None | — | — |
| Landfall: ground, water, trees, houses, props, sounds; the view from the air (`src/assets/views/map-23.jpg`) and the card (`src/assets/thumbs/map-23.jpg`) | `src/js/world/s5-beach*.js`, `s5-volcano.js`; the two pictures by `tools/map-aerial.js` from the map itself | Drawn, modelled and synthesized in code by Claude for the owner (Dec 24, 2026); no outside asset. The village is an invented place in the mood the owner named, nothing taken from a film | Own | Yes | None | — | ⚠ If it ships, disclose on Steam as AI-assisted |
| Jones Farm: corn, ground, buildings, pieces, Betsy the combine harvester (`src/js/world/s1-farm*.js`, `src/js/bosses/jones*.js`) | in code | Modelled and painted from code by Claude for the owner (Dec 24, 2026), his own idea; no outside material, no real make of machine | Own | Yes | None | — | ⚠ Betsy is a stand-in; if it ever ships, disclose on Steam as AI-generated |
| Farmer Jones, stand-in art (`src/assets/chars/jones.png`) | `src/assets/chars/`; scripts `tools/gen/survivors/jones.js`, `drawn/jones.js` (legs), `tools/gen/bosses/sculpt.js` | Modelled and painted from code by Claude for the owner (Dec 24, 2026); no outside material. The owner's sheet replaces it later | Own | Yes | None | — | ⚠ Stand-in; if it ever ships, disclose on Steam as AI-generated |
| Jones Farm's little picture (`src/assets/thumbs/map-22.jpg`) | `src/assets/thumbs/` | A picture of the map itself (`tools/map-picture.js --thumbs 22`) | Own | Yes | None | — | OK |
| John, character art (`src/assets/chars/john.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/john_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026, 10 columns: 2 standing, 8 walking), brought to screen size by script (`tools/gen/survivors/make.js john`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Bret, character art (`src/assets/chars/bret.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/bret_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 9 columns: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js bret`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Cassie, character art (`src/assets/chars/cassie.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/cassie_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 10 columns: 2 standing, 8 walking; see-through background), brought to screen size by script (`tools/gen/survivors/make.js cassie`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Darren, character art (`src/assets/chars/darren.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/darren_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026, his third version; 10 columns: 2 standing, 8 walking), brought to screen size by script (`tools/gen/survivors/make.js darren`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code; his legs are Dave's, from `dave.png`, recoloured by the converter's `legsFrom`) | ⚠ Disclose on Steam as AI-generated |
| Jack, character art (`src/assets/chars/jack.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/jack_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 10 columns, the last a copy of the fourth, so 9 used: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js jack`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Sora, character art (`src/assets/chars/sora.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/sora_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 10 columns, the last a copy of the fourth, so 9 used: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js sora`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Steve, character art (`src/assets/chars/steve.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/steve_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 10 columns: 2 standing, 8 walking), brought to screen size by script (`tools/gen/survivors/make.js steve`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Abigail, character art (`src/assets/chars/abigail.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/abigail_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js abigail`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Officer Ray, character art (`src/assets/chars/ray.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/ray_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 10 columns, the last standing again, so 9 used: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Dr. Watts, character art (`src/assets/chars/watts.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/watts_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking; rows restacked), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Buck, character art (`src/assets/chars/buck.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/buck_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking; rows restacked), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Ken, character art (`src/assets/chars/ken.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/ken_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking, and a cut-off tenth; rows restacked; his first had arms), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Charles, character art (`src/assets/chars/charles.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/charles_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 10 columns: 2 standing, 8 walking; rows restacked), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Kirk, character art (`src/assets/chars/kirk.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/kirk_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 10 columns: 2 standing, 8 walking; rows restacked), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Kirk in the last battle (`src/assets/bosses/kirk.png`) | `src/assets/bosses/`; made by `tools/gen/bosses/kirk.js` | The owner's own two sheets (his flying sheet and the armless atlas above), cut and brought to one size; arms, mace, lightning, sounds and the four tunes are drawn and made in code. The mace is our own design after the owner's sketch of one (his picture is not in the repo) |
| Scoops, character art (`src/assets/chars/scoops.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/scoops_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking, and a cut-off tenth), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Chief Mac, character art (`src/assets/chars/mac.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/mac_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking; front-left and back-right mirrored), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Rusty, character art (`src/assets/chars/rusty.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/rusty_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking, and a cut-off tenth; four views standing in for eight), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Horseman, character art (`src/assets/chars/horseman.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/horseman_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 15, 2026; 9 columns: 2 standing, 7 walking, and a cut-off tenth), brought to screen size by script (`tools/gen/survivors/make.js ray`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Heather, character art (`src/assets/chars/heather.png`) | `src/assets/chars/`; source atlas `tools/gen/survivors/src/heather_atlas_raw.png` | The owner's armless ChatGPT atlas (Dec 14, 2026; 10 columns, the last repeating the ninth, so 9 used: 2 standing, 7 walking), brought to screen size by script (`tools/gen/survivors/make.js heather`) | OpenAI terms give the user the rights to output | Allowed by OpenAI's terms | None | Yes (reduced, outlined, arms drawn in code) | ⚠ Disclose on Steam as AI-generated |
| Two-handed stance reference (`Two_Handed_Stance_Reference.webp`, V17 package) | Not in the repo | Unknown | Unknown | — | — | — | Reference only. Never ship it |
| Reload sounds (`reload-*.mp3`, 4 files) | `src/assets/sounds/` | **Unknown** | **Unknown** | **Unknown** | ? | ? | ⚠ Placeholders. The owner will record replacements. Don't ship to Steam until they are replaced or their source is found. |
| Lobby music with the logo's intro (`lobby-music.mp3`) | `src/assets/sounds/` | The owner's ElevenLabs music (Startup V10 and lobby theme, Dec 21, 2026), joined by `tools/gen/audio/lobby.js` | ElevenLabs terms, depend on the owner's plan | **To confirm** | ? | Yes (joined, MP3) | ⚠ The owner to confirm the plan's commercial music rights before public or commercial release. Disclose on Steam as AI-generated |
| Zombdash logo (`zombdash.webp`) | `src/assets/logo/` | The owner's original picture (Dec 21, 2026) | Owner's | Owner to confirm how it was made | None | Yes (put on black, cropped) | Disclose on Steam if AI-generated |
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

## The Island's maps 24 to 28, their bosses, zombies and guns (Dec 25, 2026)
Everything is drawn or sounded by code of this repo; nothing from outside.

### Temple of Nobody (map 24)

Nothing from outside: every picture and sound of this map is drawn or synthesised by the game's own code.

### Petra, the temple guardian

- Petra, the guardian, her sounds and tunes: made by code for Zombdash (no outside assets).

### Overtime Quarry (map 25)

Everything on Overtime Quarry is drawn or synthesised by the repo's own code; no outside asset.

Two-part pieces stand at the same spot: `qrymix`+`qrymixt`, `qrykiln`+`qrydrum`, `qryflu`+`qryflur`, `qryderr`+`qryderrt`, `qrygiant`+`qrygiantt` (the second lies over people).

### Doug and Tiny

- Doug's figure (`src/assets/chars/doug.png`): drawn by our own generator (`tools/gen/survivors/doug.js`, `drawn/doug.js`). Machine, sounds, tunes: made by code. Nothing from outside.

### Cinder Crown (map 26), ground at real heights

| Cinder Crown: ground, columns, lava, pieces, sounds; the card (`src/assets/thumbs/map-26.jpg`) | `src/js/world/s5-cinder*.js`, `levels*.js`; the card is a picture of the map itself | Drawn, modelled and written by Claude for this game; no outside asset |

### Clawdera

- Clawdera: figure, pictures, sounds and four tunes (`clw1`, `clw2`, `clww`, `clwq`) made in this repo with its own tools, no outside asset.

### Raids

- Raid (doors, props, the sixteen papers, the handwriting, lava, sounds, voice, three music tracks): drawn and made by code in this repo, own work. No outside asset.

### Iron Throat (map 27)

- Iron Throat (map 27): everything drawn by code in this project (floors, walls, models, signs, portraits, uniforms). No outside assets.

### General Panic

- `assets/bosses/panic.png`, `panicmen.png`: made by code (`tools/gen/bosses/panic.js`), nothing from outside. Three march tunes and all sounds: written for the game, synthesized.

### Day Zero (map 28)

Nothing from outside: every picture, model and sound is drawn or made in code.

### The secret base's own zombies

Figures and sounds of the five base zombies: made by code (`tools/gen/zombies/`, `SF` entries); nothing from anywhere.

### The four guns of the secret base

- The four guns of the secret base (pictures, effects, ice figures, sounds): made by code for this game, Dec 25, 2026. No outside asset.

## Props made as data (Prop Studio)
- `src/props/*.json`: the five sample props (coffee_table_low, bookcase_tall, school_desk_chair, papers_scattered, palm_tall_potted) are own work, drawn by `tools/gen/props/samples.js`.
- Every official prop carries `author`, `source` and `license`. A prop from an outside picture needs a line here before it is published.
