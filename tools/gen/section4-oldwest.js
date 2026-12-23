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
  playerStart: { x: 1800, y: 1400 }, zombieSpawns: { points: [] }
});
const { rnd } = C;

// ================= the ways =================
// a dirt street: its middle line, w wide from edge to edge (kept in C.S, so that beside, edge and nearest work as for a paved one)
const street = (name, points, w, q = {}) => { const P = smooth(points, false); C.S[name] = { name, P, w, k: 0, R: w / 2, L: length(P) }; C.path('owstreet', points, { width: w, order: q.order, options: { k: q.k || 'street' } }); };
C.zone('st');
street('main', [[-60, 1762], [240, 1746], [560, 1672], [860, 1562], [1140, 1474], [1420, 1432], [1700, 1424]], 184);
street('depot', [[1790, 1440], [1786, 1600], [1738, 1750], [1664, 1880], [1640, 2000], [1652, 2130]], 178);
street('rail', [[1500, 2140], [1652, 2130], [1900, 2126], [2140, 2130], [2330, 2100]], 150);
street('livery', [[1560, 2140], [1300, 2156], [1000, 2128], [700, 2066], [430, 1966], [260, 1846], [190, 1745]], 160);
street('church', [[2060, 1420], [2092, 1260], [2092, 1000], [2090, 760]], 150);
street('hill', [[2092, 830], [1800, 838], [1500, 806], [1200, 794], [900, 800], [680, 720], [570, 560]], 140);
street('bridge', [[1900, 1424], [2160, 1430], [2420, 1400], [2640, 1330], [2850, 1308], [3010, 1300]], 160);
street('wood', [[2470, 1396], [2500, 1540], [2470, 1720], [2400, 1900], [2330, 2090]], 150);
street('mine', [[494, 1690], [494, 1420], [466, 1200], [430, 1000], [480, 800], [566, 620], [566, 440]], 110, { k: 'trail' });
street('ranch', [[2990, 1300], [3120, 1240], [3210, 1130]], 110, { k: 'trail' });
street('field', [[3010, 1304], [3110, 1420], [3270, 1470], [3420, 1500], [3620, 1540]], 96, { k: 'trail' });
const RIVER = [[2660, -80], [2700, 260], [2800, 660], [2856, 1000], [2850, 1310], [2880, 1580], [2990, 1800], [3230, 1950], [3660, 2010]];
C.path('owriver', RIVER, { width: 200 }); C.S.river = { name: 'river', P: smooth(RIVER, false), w: 200, k: 0, R: 100, L: 0 };
const RAIL = [[-60, 2366], [400, 2396], [900, 2426], [1400, 2434], [2500, 2434], [2900, 2470], [3250, 2560], [3650, 2650]];
C.path('rails', RAIL, { width: 60 });

// ================= buildings =================
const D = 'door', S1 = 'sdoor', S2 = 'sdoor2', W = 'window', WX = 'window_x', WD = 'window_b';
// [x, y, w, h] of each, its front side
const PLOT = {
  doc: [236, 1396, 210, 180, 's'], sher: [542, 1290, 210, 206, 's'], store: [850, 1160, 230, 220, 's'], hotel: [1180, 1000, 320, 286, 's'], saloon: [1600, 940, 410, 310, 's'], bank: [2180, 1050, 240, 220, 's'],
  church: [1990, 396, 200, 294, 's'], under: [1640, 560, 210, 180, 's'], home1: [1280, 560, 170, 170, 's'], assay: [930, 570, 180, 140, 's'],
  news: [1390, 1630, 210, 180, 'e'], baths: [1290, 1905, 210, 155, 'e'], livery: [880, 1790, 350, 245, 's'], smith: [560, 1780, 200, 175, 's'], guns: [1880, 1650, 210, 180, 'w'], cant: [1795, 1920, 210, 125, 'w'],
  home2: [2190, 1590, 170, 170, 'e'], school: [2590, 1620, 180, 180, 'w'], depotb: [1740, 2205, 320, 115, 's'], rhouse: [3120, 880, 210, 170, 's'], barn: [3300, 1230, 200, 190, 's']
};
const TRAIN = { flat: [1190, 1370], box: [1470, 1690], coach: [1800, 2070], tender: [2170, 2256], loco: [2260, 2462] };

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
  for (const [x, y, t] of [[1850, 1470, 'WELL'], [1650, 1560, 'GALLOWS'], [560, 250, 'MINE'], [3440, 1000, 'WINDMILL'], [2400, 560, 'BOOT HILL'], [3150, 2290, 'BACKSTAGE'], [980, 2640, 'STOCK PENS'], [1210, 2280, 'WATER TOWER'], [900, 2290, 'FREIGHT YARD'], [3420, 1680, 'DRY FIELD'], [1050, 1700, 'CORRAL'], [120, 1640, 'GATE'], [2380, 2010, 'BOOTH']]) { S.disc(x, y, 16, '#ffe08a'); T(x, y + 34, t); }
  for (const [n, x, y] of [['MAIN ST', 780, 1600], ['DEPOT ST', 1740, 1880], ['LIVERY ROW', 760, 2090], ['CHURCH LN', 2100, 900], ['BOOT HILL RD', 1240, 830], ['BRIDGE ST', 2300, 1430], ['COTTONWOOD LN', 2470, 1740], ['RAILROAD AV', 2180, 2130]]) T(x, y, n, 2, '#ffffff');
  S.save(path.resolve(arg('plan'))); console.log('wrote ' + arg('plan')); process.exit(0);
}

// ---------- floors by name: a room's look goes by its floor's colour (OWTLK in the module) ----------
const LOOK = { saloon: ['plank', '#6e4630'], saloon2: ['plank', '#7d5236'], hotel: ['plank', '#8a6a48'], parlor: ['plank', '#94714c'], shop: ['plank', '#a07c50'], plain: ['plank', '#8b6540'], white: ['plank', '#b9b2a0'], jail: ['concrete', '#a89a86'], office: ['plank', '#7a5a3a'], bank: ['plank', '#9a7a58'], barn: ['plain', '#a4835a'], smith: ['plain', '#8f7350'], adobe: ['tile', '#b98d5e', '#a97d50'], car: ['plank', '#6b4c3a'], box: ['plank', '#745a40'], mine: ['plain', '#8c5f42'], log: ['plank', '#96683f'], bath: ['plank', '#8f8a80'], print: ['plank', '#80603f'] };
const HD = 'rollup', HO = 'hole', GL = 'glass';
// a building: its plot, its rooms from the plot's corner, openings, how high its eaves are. What stands over it, its front, its porch and its words: OWTB in the module, by the plot's name (roof option ow)
const house = (n, style, rooms, open, roof, q = {}) => { const [x, y, w, h] = PLOT[n] || q.at; C.building(n, { style, color: q.color, inner: q.inner, use: q.use || '', looks: LOOK, rooms: Object.fromEntries(Object.entries(rooms).map(([k, r]) => [k, [x + r[0], y + r[1], r[2], r[3], r[4]]])), open, roofs: [[x, y, w, h, { v: 'flat', ph: 0, ow: n, ...roof }]] }); };
// ---------- Main Street, north side ----------
house('doc', 'plank', { shop: [0, 88, 210, 92, 'bath'], surg: [0, 0, 210, 88, 'white'] },
  [['shop', 's', 58, 48, S1], ['shop', 's', 146, 84, GL], ['shop', 'n', 160, 46, D], ['surg', 'n', 56, 46, S1], ['surg', 'w', 44, 38, W], ['surg', 'e', 44, 38, W], ['surg', 'n', 140, 38, W], ['shop', 'w', 46, 36, W]],
  { h: 104 }, { color: '#9a7a58' });
house('sher', 'stone', { off: [0, 96, 210, 110, 'office'], c1: [0, 0, 76, 96, 'jail'], hall: [76, 0, 58, 96, 'jail'], c2: [134, 0, 76, 96, 'jail'] },
  [['off', 's', 105, 50, S1], ['off', 's', 42, 40, W], ['off', 's', 168, 40, W], ['off', 'n', 105, 46, D], ['hall', 'n', 29, 44, S1], ['c1', 'e', 70, 42, D], ['c1', 'e', 25, 46, 'owbars'], ['c1', 'n', 38, 50, HO], ['c2', 'w', 70, 42, D], ['c2', 'w', 25, 46, 'owbars'], ['c2', 's', 40, 44, D], ['off', 'w', 56, 38, W], ['off', 'e', 56, 38, W]],
  { h: 104 });
house('store', 'plank', { shop: [0, 76, 230, 144, 'shop'], stock: [0, 0, 230, 76, 'plain'] },
  [['shop', 's', 115, 52, S1], ['shop', 's', 46, 72, GL], ['shop', 's', 184, 72, GL], ['shop', 'n', 50, 46, D], ['stock', 'n', 176, 46, S1], ['shop', 'w', 72, 38, W], ['shop', 'e', 80, 46, S1], ['stock', 'w', 38, 36, WD]],
  { h: 104 }, { color: '#8b6a48', use: 'store' });
house('hotel', 'siding', { lob: [0, 150, 200, 136, 'hotel'], dine: [200, 150, 120, 136, 'parlor'], hall: [0, 102, 320, 48, 'hotel'], r1: [0, 0, 106, 102, 'parlor'], r2: [106, 0, 107, 102, 'hotel'], r3: [213, 0, 107, 102, 'parlor'] },
  [['lob', 's', 100, 60, S2], ['lob', 's', 38, 44, W], ['lob', 's', 166, 44, W], ['dine', 's', 60, 74, GL], ['lob', 'n', 60, 50, D], ['lob', 'e', 60, 54, D], ['dine', 'e', 100, 46, S1], ['dine', 'n', 60, 46, D], ['hall', 'w', 24, 40, S1], ['hall', 'e', 24, 40, S1], ['r1', 's', 76, 44, D], ['r2', 's', 30, 44, D], ['r3', 's', 76, 44, D], ['r1', 'e', 50, 44, D], ['r3', 'n', 52, 44, S1], ['r1', 'n', 52, 38, W], ['r2', 'n', 54, 38, WX], ['lob', 'w', 70, 38, W]],
  { h: 170 }, { color: '#cdb88a', use: 'hotel' });
// ---------- the Last Round, on the square ----------
house('saloon', 'plank', { hall: [0, 100, 410, 210, 'saloon'], kit: [0, 0, 130, 100, 'plain'], card: [130, 0, 160, 100, 'saloon2'], back: [290, 0, 120, 100, 'office'] },
  [['hall', 's', 205, 66, D], ['hall', 's', 74, 84, GL], ['hall', 's', 336, 84, GL], ['hall', 'e', 150, 50, S1], ['hall', 'w', 60, 48, S1], ['hall', 'w', 140, 40, W], ['hall', 'e', 60, 40, W], ['kit', 's', 88, 48, D], ['kit', 'n', 56, 46, S1], ['card', 's', 80, 60, D], ['card', 'e', 50, 46, D], ['back', 's', 60, 46, D], ['back', 'n', 60, 46, S1], ['kit', 'w', 50, 36, W], ['card', 'n', 80, 38, WD]],
  { h: 176 }, { color: '#8a6646', use: 'saloon' });
// ---------- across Church Lane: the bank ----------
house('bank', 'brick', { hall: [0, 100, 240, 120, 'bank'], vault: [0, 0, 110, 100, 'jail'], off: [110, 0, 130, 100, 'office'] },
  [['hall', 's', 120, 58, S2], ['hall', 's', 42, 42, W], ['hall', 's', 198, 42, W], ['vault', 's', 60, 56, D], ['vault', 'n', 54, 58, HO], ['off', 's', 70, 46, D], ['off', 'n', 86, 46, S1], ['off', 'e', 50, 38, W], ['hall', 'e', 66, 38, W], ['hall', 'w', 60, 38, W]],
  { h: 108 }, { use: 'bank' });
// ---------- Church Lane and Boot Hill Road ----------
house('church', 'siding', { nave: [0, 90, 200, 204, 'white'], ves: [0, 0, 200, 90, 'white'] },
  [['nave', 's', 100, 58, S2], ['nave', 'w', 52, 38, W], ['nave', 'w', 128, 38, W], ['nave', 'e', 52, 38, W], ['nave', 'e', 128, 38, WX], ['nave', 'n', 32, 46, D], ['nave', 'n', 168, 46, D], ['ves', 'e', 45, 46, S1], ['ves', 'w', 45, 46, S1], ['ves', 'n', 100, 40, W]],
  { h: 128 }, { color: '#e8dfc6', use: 'church' });
house('under', 'plank', { front: [0, 90, 210, 90, 'parlor'], work: [0, 0, 210, 90, 'plain'] },
  [['front', 's', 58, 48, S1], ['front', 's', 148, 76, GL], ['front', 'n', 104, 50, D], ['work', 'n', 150, 50, S1], ['work', 'w', 45, 38, W], ['work', 'e', 45, 46, S1], ['front', 'e', 45, 36, W]],
  { h: 104 }, { color: '#7c6653' });
house('home1', 'logs', { l: [0, 86, 170, 84, 'log'], k: [0, 0, 170, 86, 'log'] },
  [['l', 's', 85, 46, S1], ['l', 's', 34, 36, W], ['l', 's', 138, 36, W], ['l', 'n', 50, 46, D], ['k', 'n', 122, 44, S1], ['k', 'w', 42, 36, W], ['l', 'e', 42, 36, W], ['k', 'e', 42, 36, WD]],
  { h: 102 }, { use: 'home' });
house('assay', 'logs', { off: [0, 0, 180, 140, 'office'] },
  [['off', 's', 56, 48, S1], ['off', 's', 130, 40, W], ['off', 'n', 134, 46, S1], ['off', 'w', 70, 38, W], ['off', 'e', 70, 38, W]],
  { h: 102 });
// ---------- Depot Street, both sides ----------
house('news', 'plank', { shop: [86, 0, 124, 180, 'print'], press: [0, 0, 86, 180, 'print'] },
  [['shop', 'e', 52, 48, S1], ['shop', 'e', 126, 80, GL], ['shop', 'w', 124, 56, D], ['press', 'n', 44, 46, S1], ['press', 's', 43, 38, W], ['shop', 'n', 60, 38, W], ['press', 'w', 60, 38, W], ['shop', 's', 60, 38, WX]],
  { h: 104 }, { color: '#a07f58' });
house('baths', 'plank', { bath: [0, 0, 110, 155, 'bath'], wash: [110, 0, 100, 155, 'bath'] },
  [['wash', 'e', 46, 48, S1], ['wash', 'e', 112, 40, W], ['wash', 'w', 112, 50, D], ['bath', 'n', 56, 46, S1], ['bath', 's', 56, 38, W], ['wash', 's', 50, 38, W], ['bath', 'w', 70, 38, W]],
  { h: 102 }, { color: '#94714e' });
house('guns', 'plank', { shop: [0, 0, 120, 180, 'shop'], work: [120, 0, 90, 180, 'office'] },
  [['shop', 'w', 124, 48, S1], ['shop', 'w', 50, 78, GL], ['shop', 'e', 60, 50, D], ['work', 'n', 45, 46, S1], ['work', 's', 45, 38, W], ['shop', 's', 60, 38, W], ['work', 'e', 120, 38, W]],
  { h: 104 }, { color: '#87694a' });
house('cant', 'adobe', { room: [0, 0, 130, 125, 'adobe'], kit: [130, 0, 80, 125, 'adobe'] },
  [['room', 'w', 62, 50, S1], ['room', 's', 72, 46, S1], ['room', 'w', 106, 30, W], ['room', 'n', 64, 38, W], ['room', 'e', 40, 50, D], ['kit', 'e', 84, 46, S1], ['kit', 's', 40, 36, W]],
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
  [['r', 'w', 90, 50, S1], ['r', 'e', 136, 46, S1], ['r', 's', 46, 38, W], ['r', 's', 134, 38, W], ['r', 'n', 46, 38, W], ['r', 'n', 134, 38, WX], ['r', 'w', 34, 34, W], ['r', 'w', 146, 34, W]],
  { h: 104 }, { color: '#a9523c' });
// ---------- the railroad ----------
house('depotb', 'plank', { wait: [0, 0, 140, 115, 'hotel'], tick: [140, 0, 90, 115, 'office'], bag: [230, 0, 90, 115, 'plain'] },
  [['wait', 's', 70, 60, S2], ['wait', 'n', 70, 46, S1], ['tick', 'w', 40, 46, D], ['tick', 's', 45, 48, W], ['tick', 'e', 70, 46, D], ['bag', 's', 45, 66, HD], ['bag', 'n', 45, 46, S1], ['wait', 'w', 58, 38, W], ['bag', 'e', 58, 38, W], ['tick', 'n', 45, 38, W]],
  { h: 110 }, { color: '#bd8d42' });
house('box', 'owcar', { r: [0, 0, 220, 68, 'box'] }, [['r', 's', 110, 74, D], ['r', 'n', 110, 74, D]], { h: 100 }, { at: [1470, 2400, 220, 68] });
house('coach', 'owcar', { r: [0, 0, 270, 68, 'car'] }, [['r', 'w', 34, 44, D], ['r', 'e', 34, 44, D], ...[24, 60, 96, 135, 174, 210, 246].flatMap((x, i) => [['r', 's', x, 27, i === 4 ? WX : W], ['r', 'n', x, 27, W]])], { h: 100 }, { at: [1800, 2400, 270, 68] });
// ---------- over the river: the Lazy Z ----------
house('rhouse', 'logs', { l: [0, 86, 210, 84, 'log'], k: [0, 0, 110, 86, 'log'], b: [110, 0, 100, 86, 'log'] },
  [['l', 's', 105, 48, S1], ['l', 's', 44, 38, W], ['l', 's', 166, 38, W], ['k', 's', 40, 46, D], ['b', 's', 60, 46, D], ['k', 'w', 43, 46, S1], ['b', 'n', 50, 44, S1], ['l', 'e', 42, 38, W], ['b', 'e', 42, 36, WX], ['k', 'n', 50, 36, W], ['l', 'w', 42, 38, W]],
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
deck('bank', 's', 40); deck('under', 's', 40); deck('home1', 's', 40); posts('home1', 's', 40, 0, [4, 56, 114, 166], '#6a4630'); deck('assay', 's', 34, 20, 160);
deck('news', 'e', 44); posts('news', 'e', 44, 0, [4, 84, 176], '#4f2d1e'); deck('baths', 'e', 34); deck('guns', 'w', 44); posts('guns', 'w', 44, 0, [4, 92, 176], '#dcc48e'); deck('cant', 'w', 30, 20, 110, { c: '#bb9666' });
deck('home2', 'e', 38, 85, 170); posts('home2', 'e', 38, 0, [89, 166], '#f2e7c8'); deck('school', 'w', 34, 50, 130); deck('rhouse', 's', 48); posts('rhouse', 's', 48, 0, [4, 70, 140, 206], '#6a4630');
C.zone('pl'); C.area('owdeck', 1560, 2326, 620, 62, { color: '#8f6b45', options: { d: 'v' } }); posts('depotb', 's', 54, 0, [4, 100, 220, 316], '#6b2f22');

// ================= the finished file =================
const map = C.done();
if (arg('plan')) planPicture({ ...map, ground: 'dirt', paths: map.paths.map(p => p.kind === 'owstreet' ? { ...p, kind: 'walk', color: p.options.k === 'trail' ? '#b08d5c' : '#a47c4e' } : p.kind === 'owriver' ? { ...p, kind: 'walk', color: '#dccba0' } : p) }, { scale: .4, out: path.resolve(arg('plan')) });
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('oldwest.json: nothing to do'); else if (A.includes('--dry')) console.log('oldwest.json: would change'); else { fs.writeFileSync(FILE, t); console.log('oldwest.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, game, nearest, rnd };
