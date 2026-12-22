#!/usr/bin/env node
// Zombville General's parking garage (src/maps/hospital-garage.json, the level a campaign run on map 18 starts on), written from scratch by this script:
//   node tools/gen/section3-garage.js [--dry] [--force]     needs a built index.html; then build again, and node tools/check-map.js src/maps/hospital-garage.json
// A second run says "nothing to do". It refuses to write over a file that was edited since (the owner publishes maps from the Workshop: its revision goes up) unless --force.
// The plan (px): four drive aisles running north-south (W, CW, CE, E) and five running east-west (1 … 5) with double rows of stalls between them, a row along the north and the south wall.
//   north-west  the way in: the ramp down from the street with its gate shut, the army's roadblock, the booth       middle  the elevator core, the lobby south of it, where it is upstairs
//   north-east  a corner of the ceiling that came down                                                                south-east  the generator room, a door on aisle 5 and one on aisle E
//   south-west  the ramp to the level below, under water
'use strict';
const fs = require('fs'), path = require('path'), { mapText } = require('../lib/map-text');
const FILE = path.join(__dirname, '../../src/maps/hospital-garage.json'), DRY = process.argv.includes('--dry'), FORCE = process.argv.includes('--force');
const TW = 100, TH = 84, W = TW * 32, H = TH * 32;                                              // 3200 × 2688
const X0 = 112, X1 = 3088, Y0 = 168, Y1 = 2576, T = 24;                                         // the hall's inside; the outer walls' thickness
const NS = { W: [X0, 352], CW: [1000, 1240], CE: [1800, 2040], E: [2848, X1] };                 // the aisles running north-south, x from … to
const EW = [null, [272, 512], [760, 1000], [1248, 1488], [1736, 1976], [2224, 2464]];           // the aisles running east-west, y from … to
const BL = { W: [352, 1000], M: [1240, 1800], E: [2040, 2848] };                                // the blocks between them, x from … to
const ROW = [null, [512, 760], [1000, 1248], [1488, 1736], [1976, 2224]];                       // the double rows, y from … to (each: stalls 104, a kerb of 40 with the pillars, stalls 104)
const SW = 62, SD = 104, PIL = 44;                                                              // a stall's width and depth, a pillar's side

// ---------- the file ----------
const J = {
  format: 'zombdash-map', version: 3, id: 'builtin-hospital-garage', name: 'Zombville General (garage)',
  description: 'The parking garage under Zombville General, without power: find the generator in the dark, bring the elevator back to life and ride it up to the hospital.',
  tileSize: 32, width: TW, height: TH, ground: 'asphalt_dark',
  terrain: { legend: { A: 'asphalt_dark' }, rows: Array.from({ length: TH }, () => 'A'.repeat(TW)) },
  perspective: true, feetCollision: true, lighting: { time: 'pitch', amount: 1 },
  layers: [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'],
    ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind]) => ({ id, name, kind: kind || 'objects' })),
  props: [], vehicles: [], decals: [], effects: [], areas: [], paths: [], features: [], walls: [],
  playerStart: { x: 300, y: 470 }, zombieSpawns: { points: [], zones: [] }, created: '2026-12-22T00:00:00.000Z', updated: '2026-12-22T00:00:00.000Z'
};
const N = {}, id = p => p + (N[p] = (N[p] || 0) + 1);
const clean = o => { for (const k in o) if (o[k] === undefined) delete o[k]; return o; };
const wall = (x, y, w, h, style, o) => J.walls.push(clean(Object.assign({ id: id('w'), x, y, w, h, style: style || 'concrete' }, o)));
const prop = (kind, x, y, o) => J.props.push(clean(Object.assign({ id: id('p'), kind, x, y }, o)));
const car = (kind, x, y, rot, o) => J.vehicles.push(clean(Object.assign({ id: id('v'), kind, x, y, rot }, o)));
const decal = (kind, x, y, o) => J.decals.push(clean(Object.assign({ id: id('d'), kind, x, y }, o)));
const fx = (kind, x, y, o) => J.effects.push(clean(Object.assign({ id: id('x'), kind, x, y }, o)));
const area = (kind, x, y, w, h, o) => J.areas.push(clean(Object.assign({ id: id('a'), kind, x, y, w, h }, o)));
const feat = (kind, x, y, w, h, o) => J.features.push(clean(Object.assign({ id: id('f'), kind, x, y, w, h }, o)));
// the same dice every run
let seed = 20261222; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], rnd = (a, b) => a + R() * (b - a);

// ---------- the hall ----------
area('floor', X0, Y0, X1 - X0, Y1 - Y0, { color: '#8c8e90', color2: '#84868a', options: { pt: 'concrete', in: 0 } });
feat('roof', X0 - T, Y0 - T, X1 - X0 + 2 * T, Y1 - Y0 + 2 * T, { options: { v: 'none' } });
wall(X0 - T, Y0 - T, X1 - X0 + 2 * T, T); wall(X0 - T, Y1, X1 - X0 + 2 * T, T); wall(X0 - T, Y0, T, Y1 - Y0); wall(X1, Y0, T, Y1 - Y0);

// ---------- the elevator core: the bank as upstairs (four cars, the second from the left works), its doors on aisle 3 ----------
const EX = [1302, 1414, 1526, 1638], EY = 1184;
wall(1240, 1000, 560, 168); wall(1240, 1168, 560, 16); wall(1240, 1184, 62, 64); wall(1734, 1184, 66, 64);
EX.forEach((x, i) => { area('elev', x, EY, 96, 64, { options: { d: 's', st: ['pried', 'esc', 'shut', 'shut'][i] } }); if (i) wall(x - 16, 1184, 16, 64); });

// ---------- the generator room ----------
const GR = { x: 2584, y: 2000, w: X1 - 2584, h: 440 };
area('floor', GR.x, GR.y, GR.w, GR.h, { color: '#7c8084', color2: '#74787c', options: { pt: 'concrete', in: 1 } });
wall(GR.x - T, GR.y - T, 320, T); wall(2904, GR.y - T, 72, T, 'door'); wall(2976, GR.y - T, X1 - 2976, T);
wall(GR.x - T, GR.y, T, 300); wall(GR.x - T, 2300, T, 80, 'door'); wall(GR.x - T, 2380, T, 60); wall(GR.x - T, GR.y + GR.h, GR.w + T, T);
prop('pgen', 2840, 2260);

// ---------- pillars and stalls ----------
const bays = [];
for (let r = 1; r <= 4; r++) for (const b of ['W', 'M', 'E']) {
  if (r == 2 && b == 'M' || r == 4 && b == 'E' || r == 1 && b == 'W') continue;
  const [x0, x1] = BL[b], n = Math.floor((x1 - x0) / SW), ox = x0 + Math.round((x1 - x0 - n * SW) / 2), [y0] = ROW[r];
  bays.push({ r, b, x: ox, n, y: y0 }); area('parking', ox, y0, n * SW, 2 * SD + 40, { options: { rows: '2', sw: SW } });
  for (let i = 0; i <= n; i += 4) wall(Math.round(Math.min(ox + i * SW, ox + n * SW) - PIL / 2), y0 + SD - 2, PIL, PIL);
}
for (const q of bays) for (let i = 0; i < q.n; i++) for (const up of [1, 0]) { if (R() > .34) continue; const y = up ? q.y + 54 : q.y + 2 * SD + 40 - 54; car(pick(['sedan', 'hatch', 'suv', 'van', 'pickup']), q.x + i * SW + SW / 2, y, up ? 90 : 270, { color: pick(['#8a8f96', '#c0392b', '#2f4a7a', '#d8d8d4', '#26262c', '#7a6a4a', '#3a6a4a']) }); }

// ---------- its zombies: where two hide in the generator room, where the others wander ----------
J.zombieSpawns.points = [{ id: 'hide1', x: 2900, y: 2120, enabled: true }, { id: 'hide2', x: 3040, y: 2390, enabled: true }];
J.zombieSpawns.zones = [{ id: 'roam1', x: 1810, y: 780, w: 1000, h: 700, enabled: true }, { id: 'roam2', x: 700, y: 1750, w: 1300, h: 700, enabled: true }];
feat('menuview', 1240, 1000, 560, 480);

// ---------- write it: through the game's own reader and writer (as map-normalise does), so that a second run finds the same text ----------
const P = require('../lib/map-publish'); let txt = mapText(J); try { for (let i = 0; i < 4; i++) { const n = P.canonical(txt); if (n === txt) break; txt = n } } catch (e) { console.log('(not normalised: ' + e.message + ' Build the game and run this again.)') }
let old = null; try { old = fs.readFileSync(FILE, 'utf8') } catch (e) {}
if (old === txt) console.log('hospital-garage.json: nothing to do');
else if (old && (JSON.parse(old).revision || 1) > 1 && !FORCE) { console.log('hospital-garage.json was published from the Workshop since (revision ' + JSON.parse(old).revision + '): not written. --force writes over it.'); process.exitCode = 1 }
else { if (!DRY) fs.writeFileSync(FILE, txt); console.log('hospital-garage.json: ' + ['props', 'vehicles', 'walls', 'decals', 'effects', 'areas', 'paths', 'features'].map(k => J[k].length + ' ' + k).join(', ') + (DRY ? ' (dry run)' : '')); }
