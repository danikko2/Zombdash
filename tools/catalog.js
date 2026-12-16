#!/usr/bin/env node
// Zombdash asset catalog: lists everything the game already has, read from the built game itself (so it can't go stale).
//   node tools/catalog.js                 → rewrites docs/ASSETS.md (run after adding props, guns, survivors, sounds...)
//   node tools/catalog.js word [word...]  → prints only the lines that contain every word (case ignored), e.g. "sofa", "light hosp"
//   node tools/catalog.js --check         → exit code 1 if docs/ASSETS.md is out of date with index.html
// Build first (node tools/build.js): it reads index.html. Search before making a new prop, decal, effect, prefab or sound.
const fs = require('fs'), path = require('path');
const H = require('./lib/headless');
const OUT = path.join(H.ROOT, 'docs', 'ASSETS.md');
const args = process.argv.slice(2), check = args.includes('--check'), words = args.filter(a => !a.startsWith('--')).map(w => w.toLowerCase());

const G = H.loadGame({ expose: ['edAssets', 'edPfAll', 'EDCAT', 'OB', 'CMTER', 'CMOVL', 'CMWALL', 'CMAREA', 'CMPA', 'CMDEC', 'CMFX', 'CMFEAT',
  'WP', 'CH', 'SVS', 'CRDEF', 'CRG', 'ZC', 'ZT', 'ZS', 'PS', 'EXI', 'SF', 'MP', 'BIMF', 'BALM', 'BALD', 'balInit'] });

const sec = [];                       // [title, where, lines[]]
const add = (title, where, lines) => sec.push([title, where, lines]);
const catN = Object.fromEntries((G.EDCAT || []).map(c => [c[0], c[1]]));

// ----- maps -----
const bimf = G.BIMF || {};
add('Maps', '`MP` in world/map-list-and-pathfinding.js; files in src/maps/ (`BIMF`, world/builtin-maps.js)',
  G.MP.map((m, i) => '`' + i + '` ' + m.n + (bimf[i] ? ' · map file' : ' · map code') + ' — ' + (m.d || '')));

// ----- characters -----
add('Survivors', '`CH` in data/tables.js; sprites `PS[i]` in render/sprites.js (src/assets/sprites/survivors.png)',
  G.CH.map((c, i) => '`' + i + '` ' + c.n + ' · hp ' + c.hp + ', speed ' + c.sp + ', cost ' + c.cost + (G.PS[i] ? ' · sprite: ' + G.PS[i].walk.length + ' walk, ' + G.PS[i].idle.length + ' idle, ' + G.PS[i].gun.length + ' gun frames' : ' · no sprite') +
    (G.SVS && G.SVS[i] ? ' · survivor boss (hp ' + G.SVS[i].hp + ')' : '')));
add('Characters (new character system)', '`CRDEF` and grips `CRG` in chars/rig.js; atlases in src/assets/chars/, made by tools/gen/<id>/; check and preview with tools/chars.js',
  Object.keys(G.CRDEF || {}).map(k => { const D = G.CRDEF[k]; return '`' + k + '` survivor ' + D.ci + ' (' + G.CH[D.ci].n + ') · ' + D.j.dirs + ' directions, ' + D.j.idle + ' idle + ' + D.j.walk + ' walk frames of ' + D.j.cell.join('x') + ' · guns with a grip: ' + Object.keys(G.CRG || {}).map(i => G.WP[i].n).join(', ') }));
const zn = {}; for (const k in G.ZC || {}) zn[k] = G.ZC[k].n;
add('Zombies and wave bosses', '`ZT` in data/tables.js; spawn rules `ZC` in zombies/spawn-system.js; sprites `ZS` in render/sprites.js (zombies.png); mini-boss tiers added by miniboss/<archetype>.js',
  G.ZT.map((z, i) => '`' + i + '` ' + (zn[i] || z.n || 'wave boss / special') + (z.mb ? ' · mini-boss, ' + z.arch + ' tier ' + (z.tier + 1) + ' (miniboss/)' : '') + ' · hp ' + z.hp + ', speed ' + z.sp + (G.ZC && G.ZC[i] ? ', tier ' + G.ZC[i].tier + ', ' + G.ZC[i].cat.join('/') : '') +
    (G.ZS[i] ? ' · sprite: ' + Object.keys(G.ZS[i]).map(k => k + ' ' + G.ZS[i][k].length).join(', ') : '')));

// ----- weapons and extras -----
add('Weapons', '`WP` in data/tables.js (index = gun id); also `AMT`, `MAG`, `RLT`, `RLS`, `FSN` (weapons/ammo-and-inventory.js) and `MZ`, `FS`, `PS[i].gun` (render/sprites.js)',
  G.WP.map((w, i) => '`' + i + '` ' + w.n + ' · damage ' + w.d + ', fire ' + w.r + 's, cost ' + w.cost + ', blueprint tier ' + (w.tr || 0)));
add('Extras (gear)', '`EXI` in extras/extras.js', Object.keys(G.EXI).map(k => '`' + k + '` ' + G.EXI[k].n + ' · cost ' + G.EXI[k].cost + ', slots ' + G.EXI[k].sl));
add('Projectile and pickup sprites', '`ZS` in render/sprites.js', Object.keys(G.ZS).filter(k => !/^\d+$/.test(k)).map(k => '`ZS.' + k + '` ' + Object.keys(G.ZS[k]).map(a => a + ' ' + G.ZS[k][a].length).join(', ')));

// ----- sounds -----
let rec = []; try { rec = fs.readdirSync(path.join(H.ROOT, 'src', 'assets', 'sounds')) } catch (e) {}
add('Sounds', 'synthesized: `SF` in audio/sound.js; recorded: src/assets/sounds/ (see docs/LICENSES.md)',
  Object.keys(G.SF).map(k => '`SF.' + k + '` synthesized').concat(rec.map(f => '`' + f + '` recorded (placeholder)')));

// ----- map building pieces (what the Map Workshop library shows) -----
const ob = k => { const o = G.OB[k]; return o ? ' · ' + o.w + '×' + o.h + (o.c ? ', solid' : '') : '' };
add('Props and vehicles', '`OB` (props, many files in maps/props/), `HWV` (vehicles, world/vehicles.js); names and categories `EDPN` in editor/assets.js',
  G.edAssets().map(a => '`' + a.id + '` ' + a.n + ' · ' + (catN[a.cat] || a.cat) + (a.t == 'p' ? ob(a.k) : '')));
add('Ground (terrain and overlays)', '`CMTER`, `CMOVL` in world/map-schema.js and world/terrain-kit.js, terrain-more.js',
  G.CMTER.map(t => '`ter:' + t.id + '` ' + t.n + ' · ' + (t.cat || '')).concat(G.CMOVL.map(t => '`ovl:' + t.id + '` ' + t.n + ' · overlay')));
add('Wall styles', '`CMWALL` in world/kit-walls.js', G.CMWALL.map(w => '`' + w.id + '` ' + w.n + (w.walk ? ' · walk-through' : '') + (w.fl == 2 ? ' · bullets pass' : '')));
add('Floors, roofs and areas', '`CMAREA` in world/kit-areas.js (+ map kits)', G.CMAREA.map(t => '`' + t.id + '` ' + t.n + ' · ' + (t.cat || '')));
add('Paths (roads, trails, fences, water)', '`CMPA` in world/kit-paths.js (+ map kits)', G.CMPA.map(t => '`' + t.id + '` ' + t.n + ' · ' + (t.cat || '')));
add('Decals', '`CMDEC` in world/kit-decals.js, kit-gore.js (+ map kits)', G.CMDEC.map(t => '`' + t.id + '` ' + t.n + ' · ' + (t.cat || '')));
add('Effects and lights', '`CMFX` in world/kit-effects.js, kit-lighting.js (+ map kits)', G.CMFX.map(t => '`' + t.id + '` ' + t.n + ' · ' + (t.cat || '')));
add('Special features', '`CMFEAT` in world/kit-core.js', G.CMFEAT.map(t => '`' + t.id + '` ' + t.n + (t.d ? ' — ' + t.d : '')));
add('Prefabs (starter set)', 'editor/prefab-starter.js; players\' own prefabs live on their device', G.edPfAll().map(p => '`' + p.id + '` ' + p.n + ' · ' + (p.cat || '') + (p.d ? ' — ' + p.d : '')));

// ----- balance -----
try { G.balInit() } catch (e) {}
const bm = G.BALM || {};
add('Game Balance values', 'dev/balance-editor.js: `balInit()` fills `BALM[id]` (table and field) and `BALD[id]` (default); settings codes are "ZDB1-" + base64 JSON',
  ['' + Object.keys(bm).length + ' values. Find one: node -e "...loadGame({expose:[\'BALM\',\'balInit\']})" or open Options → test mode → GAME BALANCE.']);

// ----- write / search / check -----
const md = ['# Zombdash asset catalog', '',
  '> Generated by `node tools/catalog.js` from the built game. Don\'t edit by hand. Search it with `node tools/catalog.js word` instead of reading it all.', '',
  ...sec.map(([t, w, L]) => '## ' + t + ' (' + L.length + ')\n\nWhere: ' + w + '\n\n' + L.map(l => '- ' + l).join('\n') + '\n')].join('\n');

if (words.length) {
  let n = 0;
  for (const [t, , L] of sec) { const hit = L.filter(l => words.every(w => (t + ' ' + l).toLowerCase().includes(w))); if (hit.length) { console.log('## ' + t); hit.forEach(l => console.log('  ' + l)); n += hit.length } }
  if (!n) console.log('nothing matches: ' + words.join(' '));
} else if (check) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== md) { console.log('docs/ASSETS.md is out of date: run node tools/catalog.js'); process.exit(1) }
  console.log('docs/ASSETS.md is up to date');
} else {
  fs.writeFileSync(OUT, md);
  console.log('wrote docs/ASSETS.md: ' + sec.map(([t, , L]) => t + ' ' + L.length).join(', '));
}
