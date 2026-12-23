// tools/gen/section4-oldwest.js — the Old West (map 4), the whole map file, written from the layout below (the owner, Dec 23, 2026: "bring … the Old West map up to the
// 2.5D. For the Old West map, I want to make it not just a single road with a bunch of houses along it. Kind of make a couple roads, so that way it's a little bit more varied
// and it's not just a one lane area for that map."). Mercy Flats: a frontier town kept up for visitors. Main Street climbs from the west gate and ends in the square before the
// saloon; Depot Street runs down from there to the railroad, Church Lane up to the church, Bridge Street over the dry river to the ranch; Livery Row and Boot Hill Road go
// round behind. No street crosses the map, none is straight, every block can be run round.
//   node tools/build.js && node tools/gen/section4-oldwest.js [--check] [--plan out.png]      writes src/maps/oldwest.json (a second run: "nothing to do")
//   then: node tools/map-normalise.js src/maps/oldwest.json; node tools/check-map.js src/maps/oldwest.json
// The camera looks from the south, so a wall that faces north is never seen: tall fronts stand on the north side of a street that runs across, on both sides of one that runs up
// and down; on the south side of a cross street there are yards, corrals and low backs, which hide nobody behind them. Helpers: tools/lib/city-gen.js. The models, the fronts,
// roofs and porches (roof options ow …): src/js/world/s4-oldwest.js.
'use strict';
const fs = require('fs'), path = require('path'), { city, game, nearest, along, length, smooth } = require('../lib/city-gen'), { planPicture } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/oldwest.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const C = city({
  id: 'builtin-oldwest', name: 'Old West', width: 112, height: 88, ground: 'desert', lighting: { time: 'sunset', amount: 0.45 }, layers: LAYERS, created: '2026-12-23T06:00:00.000Z', updated: '2026-12-23T12:00:00.000Z',
  description: 'Mercy Flats, a frontier town kept up for visitors: "Showdown daily at noon". The eleven o\'clock train came in and never left. Main Street climbs to the square and the Last Round Saloon; Depot Street runs down to the railroad, Church Lane up to Boot Hill, a plank bridge over the dry river to the ranch, a trail to the old mine.',
  playerStart: { x: 1748, y: 1392 }, zombieSpawns: { points: [] }
});
const { rnd } = C;

// ================= the ways =================
// a dirt street: its middle line, w wide from edge to edge (kept in C.S, so that beside, edge and nearest work as for a paved one)
const street = (name, points, w, q = {}) => { const P = smooth(points, false); C.S[name] = { name, P, w, k: 0, R: w / 2, L: length(P) }; C.path('owstreet', points, { width: w, order: q.order, options: { k: q.k || 'street' } }); };
C.zone('gd'); C.area('owland', 0, 0, C.W, C.H);
C.zone('st');
street('main', [[-60, 1762], [240, 1750], [540, 1690], [820, 1570], [1120, 1486], [1420, 1430], [1700, 1424]], 184);
street('depot', [[1790, 1440], [1786, 1600], [1738, 1750], [1664, 1880], [1640, 2000], [1652, 2130]], 178);
street('rail', [[1500, 2140], [1652, 2130], [1900, 2126], [2140, 2130], [2330, 2100]], 150);
street('livery', [[1560, 2140], [1300, 2156], [1000, 2128], [700, 2066], [430, 1966], [260, 1846], [190, 1745]], 160);
street('church', [[2060, 1420], [2092, 1260], [2092, 1000], [2090, 760]], 150);
street('hill', [[2092, 830], [1800, 838], [1500, 806], [1200, 794], [900, 800], [680, 720], [570, 560]], 152);
street('bridge', [[1900, 1424], [2160, 1430], [2420, 1400], [2640, 1330], [2850, 1308], [3010, 1300]], 160);
street('wood', [[2470, 1396], [2500, 1540], [2470, 1720], [2400, 1900], [2330, 2090]], 150);
street('mine', [[494, 1690], [494, 1420], [466, 1200], [430, 1000], [480, 800], [566, 620], [566, 440]], 110, { k: 'trail' });
street('ranch', [[2990, 1300], [3120, 1240], [3210, 1130]], 110, { k: 'trail' });
street('field', [[3010, 1304], [3110, 1420], [3270, 1470], [3420, 1500], [3620, 1540]], 96, { k: 'trail' });
const RIVER = [[2660, -80], [2700, 260], [2800, 660], [2856, 1000], [2850, 1310], [2880, 1580], [2990, 1800], [3230, 1950], [3660, 2010]];
C.path('owriver', RIVER, { width: 200 }); C.S.river = { name: 'river', P: smooth(RIVER, false), w: 200, k: 0, R: 100, L: 0 };
const RAIL = [[-60, 2366], [400, 2396], [900, 2426], [1400, 2434], [2500, 2434], [2900, 2470], [3250, 2560], [3650, 2650]];
C.path('rails', RAIL, { width: 60 }); const RAILP = smooth(RAIL, false);

// ================= buildings =================
const D = 'door', S1 = 'sdoor', S2 = 'sdoor2', W = 'window', WX = 'window_x', WD = 'window_b';
// [x, y, w, h] of each, its front side
const PLOT = {
  doc: [236, 1396, 210, 180, 's'], sher: [542, 1290, 210, 206, 's'], store: [850, 1160, 230, 220, 's'], hotel: [1180, 1000, 320, 286, 's'], saloon: [1600, 940, 410, 310, 's'], bank: [2180, 1050, 240, 220, 's'],
  church: [1990, 396, 200, 294, 's'], under: [1640, 560, 210, 180, 's'], home1: [1280, 560, 170, 170, 's'], assay: [930, 570, 180, 140, 's'],
  news: [1390, 1630, 210, 180, 'e'], baths: [1296, 1908, 210, 155, 'e'], livery: [850, 1790, 350, 245, 's'], smith: [560, 1780, 200, 175, 's'], guns: [1880, 1650, 210, 180, 'w'], cant: [1795, 1926, 210, 125, 'w'],
  home2: [2190, 1590, 170, 170, 'e'], school: [2590, 1620, 180, 180, 'w'], depotb: [1740, 2205, 320, 115, 's'], rhouse: [3120, 880, 210, 170, 's'], barn: [3292, 1230, 200, 190, 's']
};
const TRAIN = { flat: [1156, 1372], box: [1470, 1690], coach: [1800, 2070], tender: [2168, 2280], loco: [2286, 2530] };

if (arg('plan') && process.env.OWPLAN) {
  // ---------- the plan before anything is built: ways, plots, landmarks ----------
  const m = JSON.parse(JSON.stringify(C.done())); m.paths = m.paths.map(p => p.kind === 'owstreet' ? { ...p, kind: 'walk', color: p.options.k === 'trail' ? '#b08d5c' : '#a47c4e' } : p.kind === 'owriver' ? { ...p, kind: 'walk', color: '#dccba0' } : p);
  m.ground = 'dirt'; const S = planPicture(m, { scale: .36 });
  const box = (x, y, w, h, c, a) => S.rect(x, y, w, h, c, a), T = (x, y, t, z = 2, c = '#fff4d8') => S.text(x, y, t, z, c);
  box(0, 0, 3584, 2816, '#caa875', 0);
  for (const [x, y, w, h] of [[0, 0, 1560, 210], [0, 0, 210, 760]]) box(x, y, w, h, '#b06a48');
  for (const k in PLOT) { const [x, y, w, h, f] = PLOT[k]; box(x, y, w, h, '#5a3626'); box(x + 6, y + 6, w - 12, h - 12, '#8a5a3c'); if (f === 's') box(x - 4, y + h - 2, w + 8, 46, '#d0a468'); if (f === 'e') box(x + w - 2, y - 4, 46, h + 8, '#d0a468'); if (f === 'w') box(x - 44, y - 4, 46, h + 8, '#d0a468'); T(x + w / 2, y + h / 2, k); }
  for (const k in TRAIN) { const [a, b] = TRAIN[k]; box(a, 2410, b - a, 48, k === 'loco' ? '#20242c' : '#8a2a22'); }
  box(1560, 2320, 560, 68, '#c89a5c'); box(1190, 2300, 60, 60, '#6a4a34');
  for (const [x, y, t] of [[1850, 1470, 'WELL'], [1650, 1560, 'SHOW STAGE'], [560, 250, 'MINE'], [3440, 1000, 'WINDMILL'], [2400, 560, 'BOOT HILL'], [3150, 2290, 'BACKSTAGE'], [980, 2640, 'STOCK PENS'], [1210, 2280, 'WATER TOWER'], [900, 2290, 'FREIGHT YARD'], [3420, 1680, 'DRY FIELD'], [1050, 1700, 'CORRAL'], [120, 1640, 'GATE'], [2380, 2010, 'BOOTH']]) { S.disc(x, y, 16, '#ffe08a'); T(x, y + 34, t); }
  for (const [n, x, y] of [['MAIN ST', 780, 1600], ['DEPOT ST', 1740, 1880], ['LIVERY ROW', 760, 2090], ['CHURCH LN', 2100, 900], ['BOOT HILL RD', 1240, 830], ['BRIDGE ST', 2300, 1430], ['COTTONWOOD LN', 2470, 1740], ['RAILROAD AV', 2180, 2130]]) T(x, y, n, 2, '#ffffff');
  S.save(path.resolve(arg('plan'))); console.log('wrote ' + arg('plan')); process.exit(0);
}

// ---------- floors by name: a room's look goes by its floor's colour (OWTLK in the module) ----------
const LOOK = { saloon: ['plank', '#6e4630'], saloon2: ['plank', '#7d5236'], hotel: ['plank', '#8a6a48'], parlor: ['plank', '#94714c'], shop: ['plank', '#a07c50'], plain: ['plank', '#8b6540'], white: ['plank', '#b9b2a0'], jail: ['concrete', '#a89a86'], office: ['plank', '#7a5a3a'], bank: ['plank', '#9a7a58'], barn: ['plain', '#a4835a'], smith: ['plain', '#8f7350'], adobe: ['tile', '#b98d5e', '#a97d50'], car: ['plank', '#6b4c3a'], box: ['plank', '#745a40'], mine: ['plain', '#8c5f42'], log: ['plank', '#96683f'], bath: ['plank', '#8f8a80'], print: ['plank', '#80603f'] };
const HD = 'rollup', HO = 'hole', GL = 'glass';
// a building: its plot, its rooms from the plot's corner, openings, how high its eaves are. What stands over it, its front, its porch and its words: OWTB in the module, by the plot's name (roof option ow)
const house = (n, style, rooms, open, roof, q = {}) => { const [x, y, w, h] = PLOT[n] || q.at; C.building(n, { style, color: q.color, inner: q.inner, use: q.use || '', looks: LOOK, rooms: Object.fromEntries(Object.entries(rooms).map(([k, r]) => [k, [x + r[0], y + r[1], r[2], r[3], r[4]]])), open, roofs: [[x, y, w, h, { v: 'flat', ph: 0, ow: n, ...roof }]] }); };
// a plank step before every outside door that has no boardwalk (placed when all the boardwalks are there)
const steps = () => { const DK = C.M.areas.filter(a => a.kind === 'owdeck').map(a => [a.x, a.y, a.x + a.w, a.y + a.h]), RM = Object.values(C.rooms), inside = (x, y) => RM.some(r => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
  for (const n in C.buildings) { if (/^(mine|box|coach)$/.test(n)) continue; for (const e of C.buildings[n].open || []) { if (!/^sdoor2?$/.test(e.style)) continue; const m = (e.a + e.b) / 2, l = e.b - e.a + 8, t = 16; for (const d of [-1, 1]) { const p = e.hz ? [m, e.line + d * 12] : [e.line + d * 12, m]; if (inside(...p) || DK.some(b => p[0] > b[0] - 2 && p[0] < b[2] + 2 && p[1] > b[1] - 2 && p[1] < b[3] + 2)) continue; const a = d < 0 ? e.line - 3 - t : e.line + 3; if (e.hz) C.area('owdeck', Math.round(m - l / 2), Math.round(a), Math.round(l), t, { color: '#9c7850', options: { d: 'h' } }); else C.area('owdeck', Math.round(a), Math.round(m - l / 2), t, Math.round(l), { color: '#9c7850', options: { d: 'v' } }); } } } };
// ---------- Main Street, north side ----------
house('doc', 'plank', { shop: [0, 88, 210, 92, 'bath'], surg: [0, 0, 210, 88, 'white'] },
  [['shop', 's', 78, 48, S1], ['shop', 's', 155, 86, GL], ['shop', 'n', 160, 46, D], ['surg', 'n', 56, 46, S1], ['surg', 'w', 44, 38, W], ['surg', 'e', 44, 38, W], ['surg', 'n', 140, 38, W], ['shop', 'w', 46, 36, W]],
  { h: 104 }, { color: '#9a7a58' });
house('sher', 'stone', { off: [0, 96, 210, 110, 'office'], c1: [0, 0, 76, 96, 'jail'], hall: [76, 0, 58, 96, 'jail'], c2: [134, 0, 76, 96, 'jail'] },
  [['off', 's', 78, 50, S1], ['off', 's', 134, 36, W], ['off', 's', 182, 36, W], ['off', 'n', 105, 46, D], ['hall', 'n', 29, 44, S1], ['c1', 'e', 70, 42, D], ['c1', 'e', 25, 46, 'owbars'], ['c1', 'n', 51, 42, HO], ['c2', 'w', 70, 42, D], ['c2', 'w', 25, 46, 'owbars'], ['c2', 's', 28, 40, D], ['off', 'w', 56, 38, W], ['off', 'e', 56, 38, W]],
  { h: 104 });
house('store', 'plank', { shop: [0, 76, 230, 144, 'shop'], stock: [0, 0, 230, 76, 'plain'] },
  [['shop', 's', 115, 54, S2], ['shop', 's', 34, 60, GL], ['shop', 's', 196, 60, GL], ['shop', 'n', 50, 46, D], ['stock', 'n', 166, 46, S1], ['shop', 'w', 72, 38, W], ['shop', 'e', 80, 46, S1], ['stock', 'w', 38, 36, WD]],
  { h: 104 }, { color: '#8b6a48', use: 'store' });
house('hotel', 'siding', { lob: [0, 150, 200, 136, 'hotel'], dine: [200, 150, 120, 136, 'parlor'], hall: [0, 102, 320, 48, 'hotel'], r1: [0, 0, 106, 102, 'parlor'], r2: [106, 0, 107, 102, 'hotel'], r3: [213, 0, 107, 102, 'parlor'] },
  [['lob', 's', 100, 60, S2], ['lob', 's', 38, 44, W], ['lob', 's', 166, 44, W], ['dine', 's', 60, 74, GL], ['lob', 'n', 68, 48, D], ['lob', 'e', 60, 54, D], ['dine', 'e', 100, 46, S1], ['dine', 'n', 60, 46, D], ['hall', 'w', 24, 40, S1], ['hall', 'e', 24, 40, S1], ['r1', 's', 76, 44, D], ['r2', 's', 30, 44, D], ['r3', 's', 76, 44, D], ['r1', 'e', 50, 44, D], ['r3', 'n', 78, 44, S1], ['r1', 'n', 52, 38, W], ['r2', 'n', 54, 38, WX]],
  { h: 170 }, { color: '#cdb88a', use: 'hotel' });
// ---------- the Last Round, on the square ----------
house('saloon', 'plank', { hall: [0, 100, 410, 210, 'saloon'], kit: [0, 0, 130, 100, 'plain'], card: [130, 0, 160, 100, 'saloon2'], back: [290, 0, 120, 100, 'office'] },
  [['hall', 's', 205, 66, D], ['hall', 's', 74, 84, GL], ['hall', 's', 336, 84, GL], ['hall', 'e', 150, 50, S1], ['hall', 'w', 60, 48, S1], ['kit', 's', 28, 48, D], ['kit', 'n', 40, 46, S1], ['card', 's', 126, 54, D], ['card', 'e', 50, 46, D], ['back', 'n', 60, 46, S1], ['kit', 'w', 60, 36, W], ['card', 'n', 80, 38, WD], ['back', 'e', 50, 36, W]],
  { h: 176 }, { color: '#8a6646', use: 'saloon' });
// ---------- across Church Lane: the bank ----------
house('bank', 'brick', { hall: [0, 100, 240, 120, 'bank'], vault: [0, 0, 110, 100, 'jail'], off: [110, 0, 130, 100, 'office'] },
  [['hall', 's', 120, 58, S2], ['hall', 's', 42, 42, W], ['hall', 's', 198, 42, W], ['vault', 's', 78, 54, D], ['vault', 'n', 78, 54, HO], ['off', 's', 70, 46, D], ['off', 'n', 86, 46, S1], ['off', 'e', 50, 38, W], ['hall', 'e', 66, 38, W], ['hall', 'w', 60, 38, W]],
  { h: 108 }, { use: 'bank' });
// ---------- Church Lane and Boot Hill Road ----------
house('church', 'siding', { nave: [0, 90, 200, 204, 'white'], ves: [0, 0, 200, 90, 'white'] },
  [['nave', 's', 100, 58, S2], ['nave', 'w', 52, 38, W], ['nave', 'w', 128, 38, W], ['nave', 'e', 52, 38, W], ['nave', 'e', 128, 38, WX], ['nave', 'n', 28, 44, D], ['nave', 'n', 172, 44, D], ['ves', 'e', 45, 46, S1], ['ves', 'w', 45, 46, S1], ['ves', 'n', 100, 40, W]],
  { h: 128 }, { color: '#e8dfc6', use: 'church' });
house('under', 'plank', { front: [0, 90, 210, 90, 'parlor'], work: [0, 0, 210, 90, 'plain'] },
  [['front', 's', 78, 48, S1], ['front', 's', 156, 80, GL], ['front', 'n', 104, 50, D], ['work', 'n', 150, 50, S1], ['work', 'w', 45, 38, W], ['work', 'e', 45, 46, S1], ['front', 'e', 45, 36, W]],
  { h: 104 }, { color: '#7c6653' });
house('home1', 'logs', { l: [0, 86, 170, 84, 'log'], k: [0, 0, 170, 86, 'log'] },
  [['l', 's', 72, 46, S1], ['l', 's', 130, 40, W], ['l', 'n', 50, 46, D], ['k', 'n', 122, 44, S1], ['k', 'w', 42, 36, W], ['l', 'e', 42, 36, W], ['k', 'e', 42, 36, WD]],
  { h: 102 }, { use: 'home' });
house('assay', 'logs', { off: [0, 0, 180, 140, 'office'] },
  [['off', 's', 78, 48, S1], ['off', 's', 142, 42, W], ['off', 'n', 134, 46, S1], ['off', 'w', 70, 38, W], ['off', 'e', 70, 38, W]],
  { h: 102 });
// ---------- Depot Street, both sides ----------
house('news', 'plank', { shop: [0, 0, 210, 180, 'print'] },
  [['shop', 'e', 52, 48, S1], ['shop', 'e', 126, 80, GL], ['shop', 'n', 44, 46, S1], ['shop', 's', 43, 38, W], ['shop', 'n', 150, 38, W], ['shop', 'w', 60, 38, W], ['shop', 's', 150, 38, WX]],
  { h: 104 }, { color: '#a07f58' });
house('baths', 'plank', { bath: [0, 0, 110, 155, 'bath'], wash: [110, 0, 100, 155, 'bath'] },
  [['wash', 'e', 46, 48, S1], ['wash', 'e', 112, 40, W], ['wash', 'w', 112, 50, D], ['bath', 'n', 78, 46, S1], ['bath', 's', 56, 38, W], ['wash', 's', 50, 38, W], ['bath', 'w', 70, 38, W]],
  { h: 102 }, { color: '#94714e' });
house('guns', 'plank', { shop: [0, 0, 120, 180, 'shop'], work: [120, 0, 90, 180, 'office'] },
  [['shop', 'w', 124, 48, S1], ['shop', 'w', 50, 78, GL], ['shop', 'e', 60, 50, D], ['work', 'n', 45, 46, S1], ['work', 's', 45, 38, W], ['shop', 's', 60, 38, W], ['work', 'e', 120, 38, W]],
  { h: 104 }, { color: '#87694a' });
house('cant', 'adobe', { room: [0, 0, 130, 125, 'adobe'], kit: [130, 0, 80, 125, 'adobe'] },
  [['room', 'w', 62, 50, S1], ['room', 's', 72, 46, S1], ['room', 'w', 106, 30, W], ['room', 'n', 64, 38, W], ['room', 'e', 40, 50, D], ['kit', 'e', 76, 46, S1], ['kit', 's', 40, 36, W]],
  { h: 106 });
// ---------- Livery Row ----------
house('livery', 'wood', { b: [0, 0, 350, 245, 'barn'] },
  [['b', 's', 175, 100, HD], ['b', 'n', 175, 100, HD], ['b', 'e', 122, 50, S1], ['b', 'w', 122, 50, S1], ['b', 's', 60, 36, W], ['b', 's', 290, 36, W], ['b', 'n', 60, 36, WD], ['b', 'w', 50, 36, W], ['b', 'e', 50, 36, W], ['b', 'w', 200, 36, WD], ['b', 'e', 200, 36, W]],
  { h: 116 }, { color: '#94673f', use: 'livery' });
house('smith', 'wood', { b: [0, 0, 200, 175, 'smith'] },
  [['b', 's', 100, 112, HD], ['b', 'n', 44, 46, S1], ['b', 'e', 90, 62, D], ['b', 'w', 90, 38, W], ['b', 'n', 140, 38, W]],
  { h: 102 }, { color: '#7d5b3b' });
// ---------- Cottonwood Lane ----------
house('home2', 'siding', { l: [0, 86, 170, 84, 'parlor'], k: [0, 0, 170, 86, 'plain'] },
  [['l', 'e', 44, 46, S1], ['l', 's', 50, 38, W], ['l', 's', 120, 38, W], ['l', 'n', 50, 46, D], ['k', 'w', 43, 46, S1], ['k', 'e', 40, 38, W], ['k', 'n', 90, 38, W], ['l', 'w', 42, 38, W]],
  { h: 104 }, { color: '#d8bd74', use: 'home' });
house('school', 'siding', { r: [0, 0, 180, 180, 'white'] },
  [['r', 'w', 148, 50, S1], ['r', 'e', 40, 46, S1], ['r', 's', 46, 38, W], ['r', 's', 134, 38, W], ['r', 'n', 30, 34, W], ['r', 'n', 150, 34, WX], ['r', 'w', 36, 34, W], ['r', 'w', 86, 34, W], ['r', 'e', 120, 36, W]],
  { h: 104 }, { color: '#a9523c' });
// ---------- the railroad ----------
house('depotb', 'plank', { wait: [0, 0, 140, 115, 'hotel'], tick: [140, 0, 90, 115, 'office'], bag: [230, 0, 90, 115, 'plain'] },
  [['wait', 's', 70, 60, S2], ['wait', 'n', 70, 46, S1], ['tick', 'w', 40, 46, D], ['tick', 's', 45, 48, W], ['tick', 'e', 48, 44, D], ['bag', 's', 38, 60, HD], ['bag', 'n', 30, 46, S1], ['wait', 'w', 58, 38, W], ['bag', 'e', 58, 38, W], ['tick', 'n', 45, 38, W]],
  { h: 110 }, { color: '#bd8d42' });
house('box', 'owcar', { r: [0, 0, 220, 68, 'box'] }, [['r', 's', 110, 74, D], ['r', 'n', 110, 74, D]], { h: 100 }, { at: [1470, 2400, 220, 68] });
house('coach', 'owcar', { r: [0, 0, 270, 68, 'car'] }, [['r', 'w', 34, 44, D], ['r', 'e', 34, 44, D], ...[24, 60, 96, 135, 174, 210, 246].flatMap((x, i) => [['r', 's', x, 27, i === 4 ? WX : W], ['r', 'n', x, 27, W]])], { h: 100 }, { at: [1800, 2400, 270, 68] });
// ---------- over the river: the Lazy Z ----------
house('rhouse', 'logs', { l: [0, 86, 210, 84, 'log'], k: [0, 0, 110, 86, 'log'], b: [110, 0, 100, 86, 'log'] },
  [['l', 's', 78, 48, S1], ['l', 's', 132, 36, W], ['l', 's', 178, 36, W], ['k', 's', 40, 46, D], ['b', 's', 34, 44, D], ['k', 'w', 43, 46, S1], ['b', 'n', 27, 44, S1], ['b', 'e', 42, 36, WX], ['k', 'n', 50, 36, W], ['l', 'w', 42, 38, W]],
  { h: 102 }, { use: 'home' });
house('barn', 'wood', { b: [0, 0, 200, 190, 'barn'] },
  [['b', 's', 100, 90, HD], ['b', 'n', 100, 64, HD], ['b', 'w', 120, 46, S1], ['b', 'e', 70, 36, W], ['b', 'w', 50, 36, W]],
  { h: 112 }, { color: '#98422f' });
// ---------- the mine: an adit in the bluff, a gallery, a second way out ----------
C.building('mine', { style: 'owrock', inner: 'owrock', looks: LOOK, use: 'mine', rooms: { a: [506, 110, 108, 126, 'mine'], t: [614, 110, 396, 96, 'mine'], ch: [1010, 110, 130, 126, 'mine'] },
  open: [['a', 's', 54, 64, D], ['a', 'e', 48, 84, HO], ['ch', 'w', 48, 84, HO], ['ch', 's', 65, 64, D]],
  roofs: [[506, 110, 108, 126, { v: 'flat', ow: 'mineA', h: 146, ph: 0, grp: 'mine' }], [614, 110, 396, 96, { v: 'flat', ow: 'mineT', h: 146, ph: 0, grp: 'mine' }], [1010, 110, 130, 126, { v: 'flat', ow: 'mineB', h: 146, ph: 0, grp: 'mine' }]] });

// ---------- boardwalks before the fronts, and the posts of their porches ----------
// deck(plot, side, depth, from, to): boards along that side of a building, from … to px along it (default: all of it); posts under its porch every 90 px or so, clear of the doors
const deck = (n, side, d = 46, a = 0, b = null, q = {}) => { const [x, y, w, h] = PLOT[n] || q.at, L = side === 's' || side === 'n' ? w : h; if (b == null) b = L; const e = 3; if (side === 's') C.area('owdeck', x + a, y + h + e, b - a, d, { color: q.c, options: { d: 'v' } }); else if (side === 'e') C.area('owdeck', x + w + e, y + a, d, b - a, { color: q.c, options: { d: 'h' } }); else C.area('owdeck', x - e - d, y + a, d, b - a, { color: q.c, options: { d: 'h' } }); };
const posts = (n, side, d, tall, us, color) => { const [x, y, w, h] = PLOT[n]; for (const u of us) { const p = side === 's' ? [x + u, y + h + 3 + d - 3] : side === 'e' ? [x + w + 3 + d - 5, y + u + 3] : [x - 3 - d + 5, y + u + 3]; C.prop('owtpost', p[0], p[1], { rot: side === 's' ? undefined : 90, color, var: tall ? 0.8 : 0.2 }); } };
C.zone('dk');
deck('doc', 's', 34); deck('sher', 's', 34, 40, 170); deck('store', 's', 46); posts('store', 's', 46, 0, [4, 76, 154, 226], '#e6d6aa'); deck('hotel', 's', 46); posts('hotel', 's', 46, 0, [4, 62, 138, 200, 316], '#4a6656');
deck('saloon', 's', 50); posts('saloon', 's', 50, 1, [4, 80, 160, 250, 330, 406], '#6b2a20'); deck('saloon', 'e', 40, 100, 310);
deck('bank', 's', 40); deck('under', 's', 40); deck('home1', 's', 40); posts('home1', 's', 40, 0, [4, 42, 104, 166], '#6a4630'); deck('assay', 's', 34, 20, 160);
deck('news', 'e', 44); posts('news', 'e', 44, 0, [4, 84, 176], '#4f2d1e'); deck('baths', 'e', 34); deck('guns', 'w', 44); posts('guns', 'w', 44, 0, [4, 92, 176], '#dcc48e'); deck('cant', 'w', 30, 20, 110, { c: '#bb9666' });
deck('home2', 'e', 38, 85, 170); posts('home2', 'e', 38, 0, [89, 166], '#f2e7c8'); deck('school', 'w', 34, 104, 180); deck('rhouse', 's', 48); posts('rhouse', 's', 48, 0, [4, 46, 112, 206], '#6a4630');
C.zone('pl'); C.area('owdeck', 1560, 2326, 620, 62, { color: '#8f6b45', options: { d: 'v' } }); posts('depotb', 's', 54, 0, [4, 100, 220, 316], '#6b2f22');

C.zone('ss'); steps();
// wheel tracks across the yards: to the freight yard and round it, to the barns, to the ore bin, round the square's well
C.zone('rt');
for (const P of [[[980, 2140], [900, 2210], [760, 2320], [560, 2340], [330, 2250], [270, 2060]], [[1330, 2170], [1220, 2260], [1160, 2330], [1000, 2340]], [[2140, 2140], [2150, 2230], [2110, 2310]], [[1040, 1580], [1026, 1690], [1024, 1780]], [[3230, 1480], [3330, 1450], [3400, 1424]], [[3130, 1250], [3250, 1210], [3390, 1190]], [[560, 640], [640, 580], [720, 480], [860, 450]], [[2520, 1830], [2570, 1960], [2620, 2150], [2560, 2260], [2400, 2220]], [[1560, 1440], [1660, 1560], [1840, 1570], [1960, 1480], [1900, 1370]], [[110, 1700], [180, 1500], [330, 1330], [470, 1240]]]) C.path('owstreet', P, { width: 70, options: { k: 'ruts' } });

// ================= indoors =================
const V = (v, q) => ({ var: v, ...q }), ON = { on: 1 };
// ---------- Main Street ----------
C.fit('doc.shop', [['n', 'owshelf', 50, V(.85)], ['c', 'bchair', [138, 60]], ['e', 'bench3', 48], ['c', 'owspit', [112, 78]]]);
C.fit('doc.surg', [['n', 'owdoc', 118], ['w', 'msink', 18], ['n', 'cabinet', 190]]);
C.fit('sher.off', [['n', 'owshelf', 42, V(.65)], ['e', 'stove', 22], ['e', 'owroll', 74], ['c', 'chair', [150, 74], { rot: 90 }], ['w', 'bench3', 72], ['c', 'owspit', [170, 100]]]);
C.fit('sher.c1', [['w', 'owbunk', 46]]); C.fit('sher.c2', [['e', 'owbunk', 44], ['n', 'bucket', 16]]);
C.fit('store.shop', [['n', 'owshelf', 118, V(.05)], ['c', 'owcount', [136, 88]], ['w', 'barrel', 24], ['w', 'barrel', 48], ['n', 'barrel', 184], ['e', 'crate', 22], ['c', 'owspit', [204, 126]]]);
C.fit('store.stock', [['n', 'owshelf', 92, V(.25)], ['w', 'crate', 20], ['e', 'owsacks', 40], ['s', 'crate', 100], ['s', 'crate', 130]]);
C.fit('hotel.lob', [['w', 'owstairs', 69], ['n', 'owdesk', 146], ['n', 'owkeys', 146, ON], ['e', 'armch', 108], ['c', 'plant', [150, 108]]]);
C.fit('hotel.dine', [['c', 'table', [62, 78]], ['c', 'chair', [26, 78], { rot: 270 }], ['c', 'chair', [98, 72], { rot: 90 }], ['n', 'plant', 15]]);
C.fit('hotel.r1', [['n', 'bed', 24], ['w', 'nstand', 82], ['n', 'msink', 86]]); C.fit('hotel.r2', [['e', 'bed', 60], ['n', 'msink', 24], ['e', 'nstand', 22]]); C.fit('hotel.r3', [['n', 'bed', 26], ['w', 'nstand', 80]]);
// ---------- the Last Round ----------
C.fit('saloon.hall', [['n', 'owbarb', 140.5], ['c', 'owbar', [140.5, 94]], ['n', 'owstageb', 346], ['e', 'piano', 88], ['w', 'owstairs', 148], ['c', 'owcard', [116, 172]], ['c', 'chair', [80, 166], { rot: 270 }], ['c', 'chair', [152, 162], { rot: 90 }], ['c', 'owcard', [300, 156]], ['c', 'chair', [264, 150], { rot: 270 }], ['c', 'chair', [336, 150], { rot: 90 }],
  ...[80, 112, 144, 176, 208].map(x => ['c', 'stool', [x, 112]]), ['c', 'stool', [372, 98]], ['c', 'owspit', [240, 100]], ['c', 'owchand', [116, 158], ON], ['c', 'owchand', [306, 124], ON]]);
C.zone('saloon'); C.prop('owbat', 1805, 1250);
C.fit('saloon.kit', [['n', 'stove', 91], ['e', 'owshelf', 50, V(.05)], ['c', 'table', [66, 72]], ['s', 'barrel', 72], ['w', 'crate', 24]].filter(q => q[0] !== 'c'));
C.fit('saloon.card', [['w', 'owshelf', 52, V(.85)], ['c', 'owcard', [66, 62]], ['c', 'chair', [66, 24]], ['c', 'chair', [100, 58], { rot: 90 }], ['n', 'crate', 134]]);
C.fit('saloon.back', [['e', 'owroll', 52], ['s', 'safe', 24], ['n', 'cabinet', 18], ['s', 'cabinet', 92]]);
// ---------- the bank ----------
C.fit('bank.hall', [['c', 'owteller', [120, 74]], ['e', 'bench3', 100], ['w', 'plant', 98]]);
C.fit('bank.vault', [['w', 'safe', 24], ['w', 'owmoney', 68]]); C.zone('bank'); C.prop('owvdoor', 2262, 962, { rot: 12 }); C.fit('bank.off', [['w', 'owroll', 52], ['e', 'cabinet', 22], ['c', 'chair', [46, 56], { rot: 90 }], ['s', 'cabinet', 112]]);
// ---------- Church Lane, Boot Hill Road ----------
C.fit('church.nave', [['n', 'altar', 100], ['c', 'owpulpit', [60, 70]], ...[112, 146, 180].flatMap(y => [['c', 'owpew', [42, y - 22], { rot: 180 }], ['c', 'owpew', [158, y - 22], { rot: 180 }]])]);
C.fit('church.ves', [['n', 'wardrobe', 40], ['n', 'bookshelf', 160], ['s', 'tdesk', 100]]);
C.fit('under.front', [['e', 'owcofu', 28, { color: '#5a3a26' }], ['n', 'owcofu', 30], ['n', 'owcofu', 62, { color: '#e2d6bc' }], ['n', 'bench3', 172], ['c', 'coffin', [168, 74], { rot: 90 }]].slice(0, 4));
C.fit('under.work', [['w', 'wtable', 45], ['c', 'coffin', [100, 74], { rot: 90 }], ['n', 'owcofu', 96, { color: '#5a3a26' }], ['s', 'owcofu', 176]].slice(0, 4));
C.fit('home1.l', [['n', 'fplace', 122], ['c', 'owrocker', [148, 62]], ['s', 'footlk', 152]]); C.fit('home1.k', [['w', 'bed', 26], ['n', 'stove', 76], ['e', 'nstand', 20], ['s', 'wshelf', 126]]);
C.fit('assay.off', [['w', 'owassay', 68], ['n', 'owshelf', 56, V(.85)], ['e', 'safe', 66], ['e', 'cabinet', 106], ['c', 'chair', [48, 74], { rot: 90 }]]);
// ---------- Depot Street ----------
C.fit('news.shop', [['c', 'owpress', [54, 120]], ['s', 'owtype', 100], ['w', 'owtype', 118], ['n', 'owroll', 108], ['c', 'chair', [108, 50], { rot: 180 }], ['c', 'crate', [104, 118]], ['n', 'cabinet', 190]]);
C.fit('baths.bath', [['w', 'owwtub', 40, V(.2)], ['w', 'owwtub', 116, V(.8)], ['c', 'bucket', [56, 82]]]); C.fit('baths.wash', [['n', 'owcopper', 28], ['s', 'wtable', 70], ['e', 'bench3', 124]].slice(0, 2));
C.fit('guns.shop', [['n', 'owshelf', 60, V(.65)], ['e', 'owshelf', 132, V(.45)], ['c', 'owsaddle', [30, 66]], ['s', 'owsaddle', 60, { color: '#3a2a26', gap: 3 }]]); C.fit('guns.work', [['e', 'wtable', 60], ['s', 'owsaddle', 60, { color: '#a8743c', gap: 3 }], ['e', 'crate', 116], ['w', 'cabinet', 120]]);
C.fit('cant.room', [['n', 'bench3', 64], ['c', 'rtable', [64, 74]], ['c', 'stool', [96, 76]], ['e', 'barrel', 92]]); C.fit('cant.kit', [['n', 'stove', 38], ['s', 'wshelf', 40]]);
// ---------- Livery Row ----------
C.fit('livery.b', [['c', 'owstall', [58, 50], { rot: 90 }], ['c', 'owstall', [292, 50], { rot: 270 }], ['c', 'owstall', [58, 192], { rot: 90 }], ['c', 'owstall', [292, 192], { rot: 270 }], ['w', 'hay', 28], ['e', 'hay', 28], ['w', 'hay', 178], ['e', 'hay', 178], ['w', 'hay', 218], ['n', 'owsaddle', 98], ['n', 'owsaddle', 252, { color: '#3a2a26' }], ['s', 'owsaddle', 98, { color: '#a8743c', gap: 3 }], ['s', 'barrel', 256], ['e', 'trough', 74]].filter(q => q[1] !== 'trough'));
C.fit('smith.b', [['n', 'forge', 126], ['c', 'anvil', [112, 92]], ['w', 'owbellow', 46], ['w', 'wtable', 134], ['e', 'barrel', 24], ['e', 'barrel', 142], ['n', 'owtools', 0, ON]].slice(0, 6));
// ---------- Cottonwood Lane ----------
C.fit('home2.l', [['s', 'couch', 62], ['n', 'bookshelf', 104]]); C.fit('home2.k', [['n', 'stove', 28], ['n', 'wshelf', 134], ['c', 'table', [116, 62]], ['c', 'chair', [82, 58], { rot: 270 }]]);
C.fit('school.r', [['n', 'owblack', 90, ON], ['c', 'tdesk', [90, 50]], ...[55, 97, 139].flatMap(x => [['c', 'owsdesk', [x, 84], { rot: 180, slide: 0 }], ['c', 'owsdesk', [x, 128], { rot: 180, slide: 0 }]]), ['e', 'stove', 156]]);
// ---------- the railroad ----------
C.fit('depotb.wait', [['w', 'bench3', 60], ['n', 'stove', 116]]); C.fit('depotb.tick', [['s', 'owtele', 44], ['c', 'chair', [44, 70], { rot: 180 }]]); C.fit('depotb.bag', [['e', 'owsacks', 32], ['e', 'suitcase', 74]]);
C.fit('box.r', [['w', 'crate', 20], ['w', 'crate', 48], ['w', 'barrel', 34, { gap: 32 }], ['e', 'owsacks', 34], ['e', 'crate', 34, { gap: 32 }]]);
C.fit('coach.r', [54.5, 95, 135.5, 176].map(x => ['n', 'owcseat', x]));
// ---------- the Lazy Z ----------
C.fit('rhouse.l', [['e', 'fplace', 42], ['c', 'owrocker', [160, 78]], ['w', 'footlk', 62]]); C.fit('rhouse.k', [['n', 'stove', 26], ['e', 'table', 40], ['n', 'barrel', 88]].filter(q => q[1] !== 'table')); C.fit('rhouse.b', [['n', 'bed', 77.5], ['e', 'nstand', 72]]);
C.fit('barn.b', [['c', 'owstall', [142, 50], { rot: 270 }], ['e', 'hay', 28], ['e', 'hay', 106], ['w', 'hay', 26], ['w', 'owsaddle', 163], ['e', 'barrel', 168], ['w', 'owtools', 60, ON]]);
// ---------- the mine ----------
C.zone('mn');
C.path('owtrack', [[1075, 300], [1075, 190], [1040, 160], [980, 158], [760, 158], [620, 160], [574, 176], [560, 226], [560, 300], [592, 380], [672, 428], [800, 436]], { width: 30 });
for (const [x, l] of [[650, 1], [770, 0], [890, 1], [988, 0]]) C.prop('owset', x, 160, { var: l ? .8 : .2 });
C.prop('owcart', 710, 172, { var: .5 }); C.prop('owcart', 830, 172, { var: .9 }); C.prop('owtnt', 1100, 150, { var: .8 }); C.prop('barrel', 526, 140); C.prop('shovel', 1050, 126);

// ================= outdoors =================
const at = (n, u, v) => [PLOT[n][0] + u, PLOT[n][1] + v], south = n => PLOT[n][1] + PLOT[n][3];
// ---------- the square ----------
C.zone('sq');
C.prop('well', 1800, 1492); C.prop('owstage', 1312, 1604); for (const [x, y] of [[1716, 1324], [1908, 1324]]) C.prop('hitch', x, y); C.prop('trough', 1640, 1344);
C.prop('owwind', 2036, 1534, { text: 'MEND IT|YOURSELF' }); C.prop('craftbench', 2036, 1560);
C.prop('owpost', 1700, 1536, { text: '<SHERIFF|>CHURCH|>TRAIN' }); C.prop('barrel', 1996, 1276); C.prop('owrocker', 1960, 1284); C.prop('barrel', 1888, 1276);
// ---------- Main Street ----------
C.zone('ms');
C.prop('owpole', 236 + 118, south('doc') + 14); C.prop('owwanted', 706, south('sher') + 10); C.prop('hitch', 592, south('sher') + 56); C.prop('barrel', 1034, south('store') + 25); C.prop('crate', 1058, south('store') + 32);
C.prop('hitch', 1434, south('hotel') + 69); C.prop('bench3', 1450, south('hotel') + 22); C.prop('hitch', 2222, south('bank') + 63); C.prop('bench3', 2370, south('bank') + 20);
C.prop('owdray', 1096, 1646, { var: .2 }); C.prop('owboard', 128, 1640, { var: .5, text: 'SHOWDOWN|DAILY AT NOON' }); C.prop('owboard', 2566, 1236, { var: .1, text: 'NO SPITTING|UNLESS PROVOKED' });
// ---------- the corral behind the livery: a way in from the street, one from the alley, one through the barn ----------
C.zone('co');
C.path('owfence', [[852, 1694], [970, 1656]]); C.path('owfence', [[1078, 1702], [1246, 1654], [1254, 1696]]);
C.prop('trough', 1172, 1724); C.prop('hay', 920, 1778); C.prop('hay', 1130, 1778);
// ---------- Livery Row and the freight yard ----------
C.zone('lv');
C.prop('hitch', 892, south('livery') + 11); C.prop('trough', 1140, south('livery') + 30); C.prop('owdray', 440, 1870, { var: .6 }); C.prop('outhouse', 1366, 1790, { var: .1 });
C.zone('fy');
C.prop('owdray', 660, 2270, { var: .5 }); C.prop('owdray', 1080, 2300, { var: .2, rot: 0, color: '#6b7f86' }); for (const [x, y] of [[780, 2262], [812, 2262], [796, 2290], [940, 2350], [972, 2350]]) C.prop('crate', x, y); for (const [x, y] of [[850, 2276], [874, 2284], [520, 2300], [544, 2292]]) C.prop('barrel', x, y); C.prop('logpile', 1300, 2330); C.prop('owboard', 900, 2246, { var: .1, text: 'FREIGHT|PLEASE DROP GENTLY' });
// ---------- Depot Street, the platform, the train ----------
C.zone('ds');
C.prop('owarch', 1644, 2052, { text: 'MERCY FLATS|EST. 1874 · POP. VARIES' }); C.prop('hitch', 1668, 1782, { rot: 90 }); C.prop('barrel', 1618, 1642); C.prop('barrel', 1862, 1842); C.prop('hitch', 1814, 1720, { rot: 90 });
C.zone('tr');
{ const c = (TRAIN.flat[0] + TRAIN.flat[1]) / 2; C.prop('owflatcar', c, 2462, { var: .2 }); C.prop('owtender', (TRAIN.tender[0] + TRAIN.tender[1]) / 2, 2461); C.prop('owloco', TRAIN.loco[0] + 95, 2463); C.prop('owwtank', 2224, 2348); }
C.prop('owbag', 1660, 2350);  C.prop('bench3', 1868, 2344); C.prop('suitcase', 1592, 2352); C.prop('owsema', 1540, 2372); C.prop('barrel', 2076, 2300); C.prop('owpost', 1548, 2262, { text: '>TRAIN|<FREIGHT' });
// ---------- Church Lane, Boot Hill ----------
C.zone('bh');
C.path('owfence', [[2236, 560], [2236, 372], [2572, 372], [2572, 560]]); C.path('owfence', [[2572, 660], [2572, 772], [2420, 772]]); C.path('owfence', [[2310, 772], [2236, 772], [2236, 660]]);
{ let i = 0; for (const y of [432, 532, 648]) for (const x of [2292, 2366, 2440, 2514]) { i++; if (i === 7) { C.prop('opengrave', x, y + 48); continue; } if (i === 8) { C.prop('dirtpile', x - 6, y + 36); C.prop('shovel', x + 20, y + 40); continue; } C.prop('owgrave', x + Math.round((rnd('g', i) - .5) * 12), y + Math.round((rnd('h', i) - .5) * 12), { var: Math.round(rnd('gv', i) * 100) / 100 }); } }
C.prop('owboard', 2238, 812, { var: .1, text: 'BOOT HILL|MIND THE STEP' }); C.prop('deadtree', 2626, 872);
C.prop('owpost', 2196, 1522, { text: '<SALOON|>BRIDGE' }); C.prop('bench3', 1964, 736); C.prop('owcofu', 1836, 760, { color: '#5a3a26' }); C.prop('owcofu', 1656, 760);
// ---------- the mine yard ----------
C.zone('mi');
C.prop('owportal', 560, 246, { text: 'LUCKY MULE|MINE No. 4' }); C.prop('owportal', 1075, 246, { text: 'BACK WAY OUT|IF STILL THERE' });
C.prop('owbin', 764, 404); C.prop('owcart', 694, 450, { var: .5 }); C.prop('owcart', 768, 452, { var: .1 }); C.prop('owtent', 330, 500); C.prop('owtent', 336, 660, { color: '#c9b48c' }); C.prop('campring', 426, 600); C.prop('owsluice', 760, 560); C.prop('owpump', 860, 560); C.prop('owtnt', 1196, 376, { var: .8 }); C.prop('barrel', 978, 292); C.prop('barrel', 1002, 302); C.prop('logpile', 1140, 452); C.prop('wheelb', 640, 520); C.prop('owboard', 816, 640, { var: .1, text: 'DANGER|BANG TWICE DAILY' }); C.prop('footlk', 390, 520); C.prop('owwind', 930, 470, { text: 'MEND IT|YOURSELF' }); C.prop('craftbench', 930, 496);
// the bluff: beds of stone that run on from one piece to the next; low feet before the gallery (what stands on them goes with the roof over it)
C.zone('cl');
for (const [x, y] of [[408, 214], [232, 232], [60, 262]]) C.prop('owcliff', x, y, { var: 0 }); for (const [x, y, v] of [[128, 372, 0], [118, 540, 0], [96, 706, .3]]) C.prop('owcliff', x, y, { rot: 270, var: v }); for (const [x, y, v] of [[1240, 206, 0], [1406, 166, 0], [1562, 112, .6]]) C.prop('owcliff', x, y, { var: v });
for (const x of [713, 911]) C.prop('owtalus', x, 206); for (const x of [606, 806, 1006, 1142]) C.prop('owmesa', x, 107);
C.prop('owledge', 1830, 60, { var: .9, color: '#a8714f' }); C.prop('owledge', 176, 860, { var: .7, color: '#a8714f' }); C.prop('owledge', 154, 1014, { var: .2, color: '#a8714f' });
// ---------- the river, the bridge ----------
C.zone('br');
C.area('owdeck', 2726, 1226, 236, 168, { color: '#9a7650', options: { d: 'v' } }); for (const x of [2784, 2902]) { C.prop('owbrail', x, 1232); C.prop('owbrail', x, 1396); }
// ---------- the Lazy Z ----------
C.zone('rn');
C.prop('owmill', 3450, 1030); C.prop('owtank', 3412, 1128); C.prop('owpump', 3066, 1080); C.prop('owcoop', 3030, 862); C.prop('hitch', 3160, 1122); C.prop('owrocker', 3282, 1080); C.prop('owhay', 3196, 806); C.prop('owdray', 3176, 1392, { var: .9 }); C.prop('outhouse', 3300, 830, { var: .9 }); C.prop('owplow', 3300, 1640);
C.path('owfence', [[3180, 1566], [3160, 1810], [3300, 1828]]); C.path('owfence', [[3400, 1846], [3600, 1871]]); C.path('owfence', [[3300, 1582], [3420, 1598], [3600, 1628]]);
for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) if (rnd('corn', r, i) > .16) C.prop('owcorn', 3232 + i * 86 + r * 4, 1652 + r * 48); C.prop('scare', 3400, 1770);
// ---------- Cottonwood Lane: the school, the ticket booth and the showground ----------
C.zone('sh');
C.prop('owbooth', 2404, 2030); C.prop('owstunt', 2700, 2044); for (const [x, y] of [[2610, 2130], [2700, 2130], [2790, 2130], [2655, 2190], [2745, 2190]]) C.prop('bench3', x, y, { rot: 180 }); C.prop('owtnt', 2884, 2034, { var: .2 }); C.prop('owboard', 2540, 1990, { var: .5, text: 'SHOWDOWN|DAILY AT NOON' }); C.prop('clothesl', 2250, 1890); C.prop('owrocker', 2386, 1692); C.prop('trough', 2618, 1504); C.prop('stump', 2140, 1850);
C.prop('craftbench', 2680, 1830);
// ---------- behind the canvas: how the town is really run ----------
C.zone('bk');
for (const [x, v] of [[2884, .1], [3126, .9], [3370, .1]]) C.prop('owflat', x, 2330, { var: v }); C.car('camper', 3180, 2196, 0); C.car('pickup', 2972, 2190, 0, { color: '#7a8a96' }); C.prop('porta', 3330, 2190); C.prop('gen', 3426, 2200); C.prop('rack', 3100, 2196); C.prop('owboard', 2830, 2196, { var: .1, text: 'STAFF ONLY|HATS OFF' }); C.prop('crate', 3280, 2250); C.prop('crate', 3310, 2254);
// ---------- the stock pens ----------
C.zone('sp');
C.prop('owchute', 1330, 2550); C.path('owfence', [[1300, 2560], [1040, 2578], [1040, 2602]]); C.path('owfence', [[1040, 2696], [1040, 2720], [1260, 2720], [1260, 2696]]); C.path('owfence', [[1260, 2602], [1260, 2564]]); C.path('owfence', [[1360, 2560], [1500, 2578], [1500, 2602]]); C.path('owfence', [[1500, 2696], [1500, 2720], [1260, 2720]]); C.prop('trough', 1120, 2606); C.prop('hay', 1440, 2620);
C.zone('tp'); { const L = []; for (let i = 0; i < 11; i++) { const x = 60 + i * 340, y = Math.round(nearest(RAILP, x, 2440).q[1]) + 84; L.push([x, y]); C.prop('tpole', x, y); } C.path('powerline', [[-40, L[0][1] - 4], ...L, [3640, L[10][1] + 24]], { options: { h: 104, n: '2' } }); }

// ================= the desert, and what the day left behind =================
// everything that takes room, as [x0, y0, x1, y1]: what is scattered keeps clear of it, of the ways, the river and the rails
const TK = []; for (const k in PLOT) { const [x, y, w, h] = PLOT[k]; TK.push([x - 58, y - 46, x + w + 58, y + h + 74]); }
TK.push([506, 60, 1140, 330], [1130, 2370, 2560, 2500], [1560, 2300, 2200, 2400], [1510, 1310, 2140, 1640], [2240, 360, 2580, 780], [870, 1580, 1300, 1790], [1020, 2540, 1520, 2790], [2560, 1880, 2880, 2230], [2800, 2140, 3480, 2370], [0, 0, 330, 830], [300, 380, 960, 620], [2700, 1200, 2990, 1420], [3150, 1550, 3584, 1880], [0, 1620, 330, 1690], [3320, 90, 3480, 180], [3460, 300, 3584, 370], [2900, 90, 3060, 170], [80, 2590, 330, 2740], [1970, 2650, 2130, 2730], [3330, 2420, 3490, 2500], [1750, 0, 1910, 80], [1960, 130, 2130, 210], [80, 940, 230, 1030], [3080, 470, 3420, 620]);
const taken = (x, y, r) => TK.some(b => x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r), ways = Object.keys(C.S), clear = (x, y, r) => { for (const n of ways) { const S = C.S[n]; if (nearest(S.P, x, y).d < S.w / 2 + r) return false; } return nearest(RAILP, x, y).d > 46 + r && Math.abs(nearest(RAILP, x, y).q[1] + 84 - y) > r + 6; };
const F0 = C.M.props.slice().map(p => { const b = C.base(p.kind, p); return [p.x + b[0] - 10, p.y + b[1] - 10, p.x + b[2] + 10, p.y + b[3] + 10]; }); TK.push(...F0);
// how far from the town: 0 between the houses, 1 out in the desert
const wild = (x, y) => { let d = 1e9; for (const k in PLOT) { const [a, b, w, h] = PLOT[k]; d = Math.min(d, Math.hypot(Math.max(a - x, 0, x - a - w), Math.max(b - y, 0, y - b - h))); } return Math.min(1, d / 300); };
C.zone('ds2'); let nBig = 0, nLow = 0;
for (let gy = 0; gy < 23; gy++) for (let gx = 0; gx < 29; gx++) { const k = gx + ',' + gy, x = Math.round((gx + .1 + rnd('dx', k) * .8) * 124), y = Math.round((gy + .1 + rnd('dy', k) * .8) * 124); if (x < 24 || y < 60 || x > C.W - 24 || y > C.H - 20) continue; const w = wild(x, y), r = rnd('dk', k), v = Math.round(rnd('dv', k) * 100) / 100;
  if (rnd('dp', k) > .16 + w * .66) continue;
  if (w > .4 && r < .56) { const kind = r < .10 ? 'saguaro' : r < .19 ? 'pricklypear' : r < .27 ? 'barrelcac' : r < .35 ? 'joshua' : r < .43 ? 'yucca' : r < .48 ? 'sandrock' : 'rock', R = kind === 'sandrock' ? 46 : kind === 'joshua' ? 26 : 22; if (taken(x, y, R + 30) || !clear(x, y, R + 22)) continue; C.prop(kind, x, y, { var: v }); TK.push([x - R, y - R, x + R, y + R]); nBig++; }
  else { if (taken(x, y, 4) || !clear(x, y, 12)) continue; const q = rnd('dq', k); C.prop(q < .60 ? 'sage' : q < .74 ? 'tumbleweed' : 'yucca', x, y, { var: v }); TK.push([x - 16, y - 16, x + 16, y + 16]); nLow++; } }
C.notes.push('desert: ' + nBig + ' big, ' + nLow + ' low');
// a camp that never broke up, bones, a ledge or two at the edges
C.zone('ds3');
C.prop('wagon', 3180, 560); C.prop('campring', 3356, 590); C.prop('footlk', 3270, 500); C.prop('bucket', 3094, 566); C.prop('skull', 3060, 640); C.prop('bones', 3440, 700); C.prop('skull', 300, 2300); C.prop('bones', 620, 2620); C.prop('bones', 2360, 2640); C.prop('skull', 1500, 330);
for (const [x, y, v, c] of [[3400, 160, .9, 0], [3530, 350, .3, 0], [2980, 152, .5, 0], [168, 2658, .8, 0], [258, 2716, .2, 0], [2050, 2714, .7, 0], [3410, 2486, .8, 0], [2044, 194, .6, 1]]) C.prop('owledge', x, y, { var: v, color: c ? '#a8714f' : '#c4a477' });

// ---------- light: lamps at the corners, two in the yards ----------
C.zone('lt');
for (const [x, y] of [[1536, 1330], [2172, 1322], [1684, 1604], [1902, 1604], [1094, 1394], [768, 1500], [796, 1702], [1758, 1906], [2110, 1870], [2594, 1462], [2140, 2250], [1672, 2266], [1960, 756], [1540, 728], [840, 706], [352, 1826], [2432, 1306], [3060, 1190], [1230, 2070]]) C.prop('lampost', x, y);
C.prop('lantern', 410, 498);
for (const p of C.M.props) if (/^(lampost|owboard|owpost|well|outhouse|owstage|owdray|owwind|craftbench|trough|barrel|crate)$/.test(p.kind)) for (const n of ways) { if (n === 'river') continue; const b = C.base(p.kind, p), d = Math.min(...[[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(q => nearest(C.S[n].P, p.x + q[0], p.y + q[1]).d)) - C.S[n].w / 2; if (d < -8) C.notes.push(p.kind + ' ' + p.x + ',' + p.y + ' stands ' + Math.round(-d) + ' px in ' + n); }
// smoke from a few chimneys, dust and tumbleweeds on the streets, crows on boot hill
C.zone('lf');
for (const [k, fx, fy, h] of [['saloon', .84, .34, .60], ['smith', .8, .35, .32], ['baths', .2, .3, .30], ['home1', .74, .53, .44], ['cant', .86, .3, .24], ['rhouse', .95, .75, .42]]) { const [x, y, w, H_] = PLOT[k]; C.prop('owsmoke', Math.round(x + w * fx), Math.round(y + H_ * fy), { var: h }); }
for (const [x, y, v, r] of [[760, 1600, .8, 344], [1320, 1430, .6, 0], [2280, 1420, .6, 0], [1700, 1900, .5, 100], [900, 2110, .9, 4], [1500, 810, .8, 0], [3100, 2560, .8, 14], [460, 2480, .7, 0], [3300, 720, .6, 10], [2300, 2120, .4, 0]]) C.prop('owtum', x, y, { var: v, rot: r || undefined });
for (const [x, y, v, r] of [[1330, 1500, .5, 350], [3020, 860, .8, 60], [420, 2620, .9, 5], [2560, 2640, .8, 0]]) C.prop('owdust', x, y, { var: v, rot: r || undefined }); C.prop('owbuzz', 2400, 560); C.prop('owbuzz', 3200, 560);
C.fx('crows', 2470, 800); C.fx('crows', 960, 2180); C.fx('crows', 3420, 1560); C.fx('litter', 1500, 1480); C.fx('litter', 1990, 2140); C.fx('hands', 2366, 706); C.fx('hands', 2514, 588);
// what the day left: the show's visitors ran, some of them not far enough
C.zone('gr');
const D_ = (k, L) => { for (const [x, y, q] of L) C.decal(k, x, y, q); };
D_('bloodsplash', [[1636, 1424, { rot: 20 }], [2690, 2110, { rot: 200 }], [2100, 2360]]); D_('blood', [[1890, 1390], [1610, 1700], [1720, 1940], [980, 1520], [2330, 1330], [2800, 1300], [1240, 830], [760, 2090], [3180, 1260], [2580, 2230], [560, 330], [1410, 1360], [700, 2230]]);
D_('bloodtrail', [[1800, 1560, { rot: 80 }], [1180, 1480, { rot: 160 }], [2230, 2110, { rot: 5 }]]); D_('drag', [[1960, 1340, { rot: 10 }], [2420, 700, { rot: 250 }]]); D_('footprints', [[1330, 1400], [1980, 2180, { rot: 90 }], [2690, 1290], [500, 900, { rot: 100 }]]); D_('bloodfoot', [[1590, 2120, { rot: 200 }], [2120, 1150, { rot: 280 }]]);
D_('paper', [[1930, 1600], [1450, 1540], [1640, 1980], [2640, 2150], [2740, 2170], [2390, 2070], [1880, 2240], [2010, 2350]]); D_('debris', [[2262, 1006], [2300, 990], [1120, 2330], [598, 1270]]); D_('scorch', [[2258, 1010], [594, 1262], [1100, 330]]); D_('bullets', [[1700, 1360], [2120, 1500]]); D_('skid', [[3060, 2210]].map(q => [...q, { rot: 4, opacity: .5 }])); D_('dirtpatch', [[1900, 1700], [1200, 1690], [700, 480], [2240, 1900], [3200, 1180]].map(q => [...q, { opacity: .6 }]));
D_('backpack', [[1960, 1512]]); D_('clothes', [[2880, 2262]]); D_('zarm', [[2440, 700, { rot: 40 }], [1520, 1590, { rot: 120 }]]); D_('zhand', [[930, 1540, { rot: 60 }]]); D_('sheetbody', [[290, 1640, { rot: 80 }]]);
{ let i = 0; for (const [x, y, r, c] of [[1390, 1570, 30, '#5b4a7a'], [2060, 1390, 200, '#8a3a32'], [1690, 2110, 110, '#3f5f5c'], [2640, 1520, 320, '#6b5a3a'], [860, 1500, 70, '#33455a'], [1930, 820, 15, '#4a4a52'], [2590, 2160, 250, '#8a6a3a'], [1130, 2110, 160, '#5a3a2a']]) C.decal('deadz', x, y, { rot: r, color: c, options: { z: ['1', '2', '3', '4', '5', '9', '10', '11'][i++ % 8] } }); }

// ---------- where they come from: every edge, the graves, the mine ----------
const SP = [[30, 1750], [30, 1180], [30, 2150], [40, 2400], [40, 2720], [700, 2786], [1500, 2786], [2500, 2786], [3200, 2786], [3552, 2640], [3552, 2130], [3552, 1530], [3552, 940], [3552, 340], [3240, 30], [2700, 40], [2320, 40], [1980, 40], [2330, 590], [2470, 590], [1060, 150], [560, 150]];
C.M.features.push({ id: 'mv1', kind: 'menuview', x: 1160, y: 1060, w: 1280, h: 720 });

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SP.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y, enabled: true })) };
if (arg('plan')) planPicture({ ...map, ground: 'dirt', paths: map.paths.map(p => p.kind === 'owstreet' ? { ...p, kind: 'walk', color: p.options.k === 'trail' ? '#b08d5c' : '#a47c4e' } : p.kind === 'owriver' ? { ...p, kind: 'walk', color: '#dccba0' } : p) }, { scale: .4, out: path.resolve(arg('plan')) });
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check(/^(owbat|owkeys|owblack|owtools|owset|owchand|owcorn|owtum|owsmoke|owdust|owbuzz|sage|tumbleweed|tuft|tgrass|yucca|candle|poster|owtpost|owarch|skull|bones|tpole|owcliff|owtalus|owmesa|owportal)$/)) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('oldwest.json: nothing to do'); else if (A.includes('--dry')) console.log('oldwest.json: would change'); else { fs.writeFileSync(FILE, t); console.log('oldwest.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, game, nearest, rnd };
