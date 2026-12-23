// tools/gen/section4-vegas.js — Lost Vegas (map 19), the whole map file, written from the layout below (the owner, Dec 23, 2026: "a mini version of Las Vegas. So I want to have like
// it's a desert city. But it's like Las Vegas. So there's like casinos and stuff, and it's about the same size as Zomville"). A little gambling city in the desert at night whose power
// never went out. Fortune Boulevard comes in from the west, swings back on itself round the big wheel and leaves in the south: an S, no street runs straight through. Four casinos stand
// along the north side of its two long legs (their fronts look south, at the viewer), the lake before one of them; a street back it is small, cheap and dark (Ante Street in the north,
// Fold Street and Snake Eyes Road in the east and south); the flood channel cuts through all of it from north to south, a sunk concrete bed people walk down into anywhere, under
// the boulevard's two bridges, across the two small streets by a dip.
//   node tools/build.js && node tools/gen/section4-vegas.js [--check] [--plan out.png] [--dry]      writes src/maps/vegas.json (a second run: "nothing to do")
//   then: node tools/map-normalise.js src/maps/vegas.json && node tools/check-map.js src/maps/vegas.json
// The helpers are in tools/lib/city-gen.js. Order: streets and channel, buildings (rooms, openings, roofs), what stands in the rooms, the streets and forecourts, light, marks on the
// ground, the ways in for zombies. The models of the pieces, the fronts, roofs, towers and their light: src/js/world/s4-vegas.js and s4-vegas-2.js.
'use strict';
const fs = require('fs'), path = require('path'), { city, game, nearest, offset } = require('../lib/city-gen'), { planPicture, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/vegas.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const C = city({
  id: 'builtin-vegas', name: 'Lost Vegas', width: 128, height: 120, ground: 'desert', lighting: { time: 'night', amount: 0.74 }, layers: LAYERS, created: '2026-12-23T07:00:00.000Z', updated: '2026-12-23T07:00:00.000Z',
  description: 'A little gambling city in the desert whose power never went out. The signs still blink, the slot machines pay out to nobody and the fountains dance for the dead. Fortune Boulevard swings past four casinos and the big wheel; behind the lights lie motels, wedding chapels, pawn shops and the flood channel.',
  playerStart: { x: 2400, y: 1226 }, zombieSpawns: { points: [] }
});
const { rnd } = C, r5 = a => ((Math.round(a / 5) * 5) % 360 + 360) % 360;

// ================= streets =================
C.zone('st');
const BLVD = [[-80, 1600], [260, 1560], [700, 1480], [1200, 1400], [1800, 1350], [2400, 1362], [2860, 1440], [3210, 1640], [3370, 1960], [3290, 2290], [3010, 2520], [2600, 2640], [2100, 2700], [1600, 2760], [1180, 2880], [900, 3110], [790, 3420], [770, 3930]];
C.street('blvd', BLVD, { w: 230, walk: 46, main: 1, cl: 'none', walkColor: '#9d8f8c' });
C.street('ante', [[-80, 430], [300, 424], [760, 440], [1200, 420], [1700, 396], [2200, 392], [2700, 400], [3130, 440], [3480, 600], [3680, 900], [3740, 1250], [3690, 1600], [3480, 1890]], { w: 112, walk: 30, rank: 1 });
C.street('snake', [[800, 3520], [1100, 3650], [1500, 3710], [2000, 3712], [2500, 3690], [2950, 3620], [3400, 3575], [3800, 3480], [4180, 3380]], { w: 112, walk: 30, rank: 1 });
C.street('fold', [[3370, 2160], [3620, 2300], [3700, 2600], [3640, 2900], [3560, 3200], [3530, 3560]], { w: 104, walk: 28, rank: 2 });
C.street('exit', [[3480, 1960], [3800, 2060], [4180, 2080]], { w: 124, walk: 30, rank: 2 });
for (const [a, end, b] of [['ante', 'end', 'blvd'], ['snake', 'start', 'blvd'], ['fold', 'start', 'blvd'], ['fold', 'end', 'snake'], ['exit', 'start', 'blvd']]) C.meet(a, end, b);
// the flood channel: its middle line. Its bed lies LVSCH.d under the street (world/s4-vegas.js); its banks can be walked anywhere but at the boulevard's bridges
const CHAN = [[2020, -90], [1935, 260], [1812, 720], [1716, 1160], [1612, 1500], [1424, 1860], [1290, 2220], [1222, 2560], [1146, 2960], [1170, 3360], [1236, 3700], [1290, 3930]];
C.path('lvblvd', BLVD, { width: 230, order: 14, options: { md: 42 } });
C.path('lvchan', CHAN, { width: 210, order: 2 });
// the lake before the Starlight Grand
const LAKE = [[2086, 1064], [2240, 1050], [2400, 1046], [2560, 1052], [2712, 1074], [2756, 1126], [2712, 1176], [2560, 1172], [2400, 1168], [2240, 1164], [2090, 1160], [2050, 1112]];
C.path('lvlake', LAKE, { order: 31 });

// ================= buildings =================
const D = 'door', S1 = 'sdoor', S2 = 'sdoor2', W = 'window', AD = 'autodoor', H_ = 'hole';
const RF = (lv, h, o = {}) => ({ v: 'flat', h, ph: 10, mc: '#3a3640', lv, ...o });
// ---------- the four casinos ----------
C.building('flush', { style: 'wall', use: 'casino', rooms: { hall: [780, 770, 710, 380, 'suits'], vault: [780, 640, 150, 130, 'steel'], cage: [930, 640, 150, 130, 'marble'], high: [1080, 640, 260, 130, 'royal'], svc: [1340, 640, 150, 130, 'back'] },
  looks: { suits: ['lvsuit', '#6e1420', '#170f16'], royal: ['lvroyal', '#3d1550', '#c89a3a'], marble: ['marble', '#d8cfc0', '#b9a88e'], steel: ['metal', '#7d828c'], back: ['concrete', '#8a867e'] },
  open: [['hall', 's', 355, 130, D], ['hall', 's', 92, 84, D], ['hall', 's', 618, 84, D], ['hall', 'w', 200, 74, S2], ['hall', 'e', 220, 74, S2], ['cage', 's', 48, 80, 'bars'], ['cage', 's', 122, 48, D], ['vault', 'e', 70, 56, D], ['vault', 'n', 76, 64, H_], ['high', 's', 62, 84, D], ['high', 's', 198, 84, D], ['svc', 's', 100, 48, D], ['svc', 'n', 70, 64, S2], ['svc', 'w', 66, 48, D]],
  roofs: [[780, 640, 710, 510, RF('flush', 132, { sign: 'ROYAL FLUSH' })]] });
C.building('star', { style: 'wall', use: 'casino', rooms: { hall: [2020, 670, 760, 290, 'stars'], show: [2020, 500, 360, 170, 'plum'], lounge: [2380, 500, 180, 170, 'dusk'], lobby: [2560, 500, 220, 170, 'moon'] },
  looks: { stars: ['lvstar', '#2a1d5e', '#38c8c8'], plum: ['carpet', '#4a1f4a'], dusk: ['lvatom', '#173a4e', '#e08ac0'], moon: ['terrazzo', '#cfd3e0', '#8f86c0'] },
  open: [['hall', 's', 380, 150, D], ['hall', 's', 120, 84, D], ['hall', 's', 640, 84, D], ['hall', 'e', 150, 76, S2], ['hall', 'w', 150, 70, S2], ['show', 's', 90, 90, D], ['show', 's', 270, 90, D], ['show', 'w', 100, 56, S1], ['lounge', 's', 90, 96, D], ['lounge', 'w', 110, 56, D], ['lobby', 's', 110, 110, D], ['lobby', 'w', 90, 60, D], ['lobby', 'n', 110, 74, S2], ['lobby', 'e', 100, 64, S2]],
  roofs: [[2020, 500, 760, 460, RF('star', 132, { sign: 'STARLIGHT|GRAND' })]] });
C.building('gush', { style: 'wall', use: 'casino', rooms: { hall: [1430, 2250, 620, 280, 'coins'], buffet: [1430, 2090, 300, 160, 'diner'], kit: [1730, 2090, 130, 160, 'white'], cage: [1860, 2090, 190, 160, 'oak'] },
  looks: { coins: ['lvcoin', '#5a3616', '#d8a83a'], diner: ['lvdeco', '#3d2a1c', '#c08a34'], white: ['tile', '#c9ccc8', '#aeb4b0'], oak: ['plank', '#7a5230'] },
  open: [['hall', 's', 310, 130, D], ['hall', 's', 84, 80, D], ['hall', 's', 540, 80, D], ['hall', 'e', 140, 74, S2], ['hall', 'w', 150, 70, S2], ['buffet', 's', 80, 90, D], ['buffet', 's', 220, 90, D], ['buffet', 'w', 80, 60, S2], ['kit', 'w', 80, 56, D], ['kit', 'n', 60, 60, S2], ['cage', 's', 60, 90, 'bars'], ['cage', 's', 150, 50, D], ['cage', 'n', 100, 50, S1]],
  roofs: [[1430, 2090, 620, 440, RF('gush', 132, { sign: 'GOLDEN GUSHER' })]] });
C.building('coy', { style: 'wall', use: 'casino', rooms: { hall: [2150, 2100, 650, 270, 'desert'], bar: [2150, 1960, 290, 140, 'plankd'], poker: [2440, 1960, 200, 140, 'felt'], svc: [2640, 1960, 160, 140, 'back'] },
  looks: { desert: ['lvaztec', '#7a3a24', '#2ab0a8'], plankd: ['plank', '#6e4a2c'], felt: ['carpet', '#3a4a2e'], back: ['concrete', '#8a867e'] },
  open: [['hall', 's', 325, 130, D], ['hall', 's', 90, 80, D], ['hall', 's', 566, 80, D], ['hall', 'e', 130, 74, S2], ['hall', 'w', 130, 74, S2], ['bar', 's', 90, 90, D], ['bar', 's', 220, 80, D], ['bar', 'w', 70, 60, S2], ['poker', 's', 100, 90, D], ['poker', 'w', 80, 56, D], ['svc', 's', 80, 50, D], ['svc', 'n', 80, 64, S2]],
  roofs: [[2150, 1960, 650, 410, RF('coy', 126, { sign: 'LUCKY|COYOTE' })]] });
// ---------- two hotel towers: nobody gets in ----------
C.zone('twa').wall(2837, 987, 276, 210, 'sealed'); C.feature('roof', 2837, 987, 276, 210, RF('towera', 240, { sealed: 1, sign: 'STARLIGHT' }));
C.zone('twb').wall(2327, 1597, 276, 216, 'sealed'); C.feature('roof', 2327, 1597, 276, 216, RF('towerb', 236, { sealed: 1, sign: 'HOWL TOWER' }));
// ---------- the pool club behind its low wall ----------
C.zone('pc');
// ---------- the old downtown: three small clubs on the north side of Nickel Alley, four shops on its south side ----------
C.building('nick', { style: 'wall', use: 'casino', rooms: { hall: [1520, 3040, 330, 170, 'coins2'], back: [1520, 2960, 330, 80, 'back'] }, looks: { coins2: ['lvcoin', '#2c4a34', '#c8ccd4'], back: ['concrete', '#8a867e'] },
  open: [['hall', 's', 90, 90, D], ['hall', 's', 240, 90, D], ['back', 's', 60, 56, D], ['back', 's', 270, 56, D], ['back', 'n', 165, 64, S2]], roofs: [[1520, 2960, 330, 250, RF('nick', 112, { sign: "NICKEL NELL'S" })]] });
C.building('bust', { style: 'wall', use: 'casino', rooms: { hall: [1850, 3030, 320, 180, 'suits2'], bar: [1850, 2940, 320, 90, 'plankd'] }, looks: { suits2: ['lvsuit', '#1e3a5e', '#0f141c'], plankd: ['plank', '#5e3c26'] },
  open: [['hall', 's', 100, 90, D], ['hall', 's', 230, 90, D], ['bar', 's', 80, 70, D], ['bar', 's', 240, 70, D], ['bar', 'n', 160, 64, S2], ['hall', 'e', 90, 60, S2]], roofs: [[1850, 2940, 320, 270, RF('bust', 118, { sign: 'THE BUST-OUT' })]] });
C.building('sou', { style: 'wall', use: 'shops', rooms: { shop: [2270, 3020, 330, 190, 'shop'], stock: [2270, 2930, 330, 90, 'back'] }, looks: { back: ['concrete', '#8a867e'] },
  open: [['shop', 's', 100, 80, D], ['shop', 's', 240, 80, D], ['shop', 'w', 95, 60, S2], ['stock', 's', 70, 56, D], ['stock', 's', 270, 56, D], ['stock', 'n', 165, 60, S2], ['shop', 'e', 95, 60, S2]], roofs: [[2270, 2930, 330, 280, RF('sou', 112, { sign: 'SOUVENIRS|OPEN 25 HOURS' })]] });
C.building('row', { style: 'wall', use: 'shops', rooms: { wig: [1520, 3410, 250, 150, 'rose'], cake: [1770, 3410, 230, 150, 'checker'], magic: [2100, 3410, 260, 150, 'dark'], tat: [2360, 3410, 240, 150, 'shop'] }, looks: { checker: ['check', '#e0dcd2', '#2a2a30'], dark: ['lvatom', '#2a1a3e', '#d8b04a'] },
  open: [['wig', 'n', 70, 76, D], ['wig', 'n', 180, 60, 'glass'], ['wig', 's', 70, 48, S1], ['cake', 'n', 160, 76, D], ['cake', 'n', 60, 60, 'glass'], ['cake', 's', 160, 48, S1], ['magic', 'n', 70, 76, D], ['magic', 'n', 190, 60, 'glass'], ['magic', 's', 190, 48, S1], ['tat', 'n', 170, 76, D], ['tat', 'n', 70, 60, 'glass'], ['tat', 's', 60, 48, S1], ['wig', 'w', 80, 56, S1], ['tat', 'e', 80, 56, S1]],
  roofs: [[1520, 3410, 480, 150, RF('rowa', 104)], [2100, 3410, 500, 150, RF('rowb', 104)]] });
// ---------- Ante Street, north side ----------
C.building('mall', { style: 'wall', use: 'shops', rooms: { ink: [130, 140, 190, 180, 'shop'], bail: [320, 140, 180, 180, 'grey'], suds: [500, 140, 210, 180, 'white'] },
  open: [['ink', 's', 60, 56, D], ['ink', 's', 135, 70, 'glass'], ['ink', 'w', 90, 48, S1], ['ink', 'n', 100, 46, S1], ['bail', 's', 120, 56, D], ['bail', 's', 48, 60, 'glass'], ['bail', 'n', 90, 46, S1], ['suds', 's', 60, 56, D], ['suds', 's', 145, 80, 'glass'], ['suds', 'e', 90, 48, S1], ['suds', 'n', 110, 46, S1]],
  roofs: [[130, 140, 580, 180, RF('mall', 106, { sign: 'INK & REGRET|BAIL BONDS|SUDS' })]] });
C.building('pawn', { style: 'brick', use: 'shops', rooms: { shop: [980, 170, 210, 140, 'shop'], back: [980, 100, 210, 70, 'concrete'] },
  open: [['shop', 's', 60, 56, D], ['shop', 's', 145, 80, 'bars'], ['shop', 'n', 150, 50, D], ['back', 'n', 60, 48, S1], ['shop', 'w', 70, 48, S1], ['back', 'e', 36, 44, S1]], roofs: [[980, 100, 210, 210, RF('pawn', 108, { sign: 'GOLD & PAWN' })]] });
C.building('liq', { style: 'wall', use: 'shops', rooms: { shop: [1230, 170, 200, 138, 'shop'], back: [1230, 100, 200, 70, 'concrete'] },
  open: [['shop', 's', 140, 56, D], ['shop', 's', 60, 80, 'glass'], ['shop', 'n', 60, 50, D], ['back', 'n', 140, 48, S1], ['shop', 'e', 60, 48, S1]], roofs: [[1230, 100, 200, 208, RF('liq', 108, { sign: 'LIQUOR' })]] });
C.building('din', { style: 'wall', use: 'shops', rooms: { room: [2170, 160, 350, 124, 'checker'], kit: [2170, 90, 250, 70, 'white'], wc: [2420, 90, 100, 70, 'bath'] }, looks: { checker: ['check', '#e0dcd2', '#b03038'] },
  open: [['room', 's', 175, 64, D], ['room', 's', 70, 90, 'glass'], ['room', 's', 280, 90, 'glass'], ['room', 'e', 70, 50, S1], ['room', 'w', 70, 50, S1], ['kit', 's', 200, 50, D], ['kit', 'n', 80, 50, S1], ['wc', 's', 50, 44, D], ['wc', 'w', 40, 44, D]], roofs: [[2170, 90, 350, 194, RF('din', 104, { sign: 'DINER' })]] });
C.building('chap', { style: 'wall', use: 'chapel', rooms: { nave: [3180, 110, 190, 240, 'ivory'], vest: [3090, 110, 90, 110, 'rose'] }, looks: { ivory: ['plank', '#b08a5e'] },
  open: [['nave', 's', 95, 72, S2], ['nave', 'e', 60, 50, S1], ['nave', 'w', 60, 48, D], ['vest', 's', 44, 48, S1], ['nave', 'e', 160, 40, W], ['nave', 'w', 190, 40, W]], roofs: [[3180, 110, 190, 240, RF('chap', 108, { sign: 'CHAPEL|O LUCK' })], [3090, 110, 90, 110, RF('chapb', 100)]] });
// ---------- the east side: Gas & Go by the road out ----------
C.building('gas', { style: 'wall', use: 'shops', rooms: { mart: [3830, 1600, 190, 130, 'shop'], back: [4020, 1600, 66, 130, 'concrete'] },
  open: [['mart', 's', 60, 56, D], ['mart', 's', 135, 72, 'glass'], ['mart', 'e', 80, 48, D], ['back', 'n', 34, 44, S1], ['mart', 'w', 60, 48, S1]], roofs: [[3830, 1600, 256, 130, RF('gas', 104, { sign: 'GAS & GO' })]] });
// ---------- the Snake Eyes Motor Inn round its pool ----------
const MI = [1, 2, 3, 4, 5];
C.building('inn', { style: 'wall', use: 'motel', rooms: { ...Object.fromEntries(MI.map((n, i) => ['a' + n, [2790 + i * 118, 2890, 118, 122, ['tan', 'rose', 'olive', 'blue', 'tan'][i]]])), b1: [2790, 3012, 120, 110, 'olive'], b2: [2790, 3122, 120, 110, 'rose'], b3: [2790, 3232, 120, 110, 'blue'], off: [3280, 3270, 150, 120, 'wood'] },
  open: [...MI.flatMap((n, i) => [...(i ? [['a' + n, 's', 34, 46, [0, S1, D, S1, S1][i]], ['a' + n, 's', 86, 40, W]] : []), ['a' + n, 'n', 60, 44, i % 2 ? S1 : W]]), ['a1', 'e', 60, 48, H_], ['a1', 's', 60, 48, H_], ['a3', 'e', 60, 48, H_], ['a5', 'e', 60, 48, S1], ['b1', 'e', 60, 46, S1], ['b2', 'e', 60, 46, D], ['b3', 'e', 60, 46, S1], ['b1', 's', 60, 48, H_], ['b2', 'w', 60, 46, S1], ['b3', 's', 60, 46, S1], ['off', 'w', 60, 50, S1], ['off', 's', 80, 50, S1], ['off', 'n', 70, 72, 'glass']],
  roofs: [[2790, 2890, 590, 122, RF('inn', 108, { grp: 'inn' })], [2790, 3012, 120, 330, RF('inn', 108, { grp: 'inn' })], [3280, 3270, 150, 120, RF('innoff', 104, { sign: 'OFFICE' })]] });
// ---------- the convention hall: the quarantine that failed ----------
C.building('conv', { style: 'wall', use: 'hall', rooms: { hall: [250, 2060, 480, 360, 'terr'], fw: [120, 2060, 130, 200, 'grey'], fs: [120, 2260, 130, 160, 'concrete'], reg: [250, 1980, 480, 80, 'grey'] }, looks: { terr: ['terrazzo', '#a8a49a', '#7a8a9a'] },
  open: [['hall', 's', 130, 120, D], ['hall', 's', 350, 120, D], ['hall', 'e', 120, 90, S2], ['hall', 'e', 280, 90, S2], ['hall', 'n', 110, 90, D], ['hall', 'n', 370, 90, D], ['reg', 'n', 240, 100, S2], ['reg', 'e', 40, 56, S1], ['fw', 'e', 100, 64, D], ['fw', 's', 64, 56, D], ['fw', 'n', 64, 56, S1], ['fs', 'e', 80, 64, D], ['fs', 'w', 80, 70, S2]],
  roofs: [[250, 1980, 480, 440, RF('conv', 128, { grp: 'conv', sign: 'LOST VEGAS CONVENTION HALL' })], [120, 2060, 130, 360, RF('convb', 112, { grp: 'conv' })]] });

/*CONTENT*/

// ================= the finished file =================
const map = C.done();
if (A.includes('--check')) { for (const n of C.notes) console.log('note: ' + n); for (const l of C.check()) console.log(l); }
if (arg('plan')) {
  const T = { flush: '#c02838', star: '#6a4ad0', gush: '#d8a028', coy: '#e07a3a', towera: '#3aa0c0', towerb: '#c06a3a', nick: '#8a9aa8', bust: '#4a6ab0', sou: '#b04a8a', rowa: '#8a5a7a', rowb: '#6a5a8a', mall: '#7a8a5a', pawn: '#8a6a4a', liq: '#5a8a5a', din: '#c84a5a', chap: '#f0d0e0', chapb: '#f0d0e0', gas: '#c84a3a', inn: '#c86a8a', innoff: '#c86a8a', conv: '#9a968c', convb: '#8a867c' };
  const S = planPicture({ ...map, paths: map.paths.filter(p => !/^lv(chan|lake)$/.test(p.kind)) }, { scale: .3, tint: f => T[f.options.lv] || '#777' });
  const P = smooth(CHAN, false); S.line(P, 210, '#8f8b80', .8); S.line(P, 100, '#4a5a62', .9); S.poly(smooth(LAKE, true), '#2a90c0');
  const R = smooth(BLVD, false); for (const q of [nearest(R, 1655, 1370), nearest(R, 1168, 2870)]) S.disc(q.q[0], q.q[1], 60, '#c8c4ba', .7);
  for (const [x, y, t] of [[1135, 890, 'ROYAL FLUSH'], [2400, 760, 'STARLIGHT GRAND'], [1740, 2320, 'GOLDEN GUSHER'], [2475, 2190, 'LUCKY COYOTE'], [2975, 1092, 'HOTEL'], [2465, 1700, 'HOTEL'], [1940, 1730, 'POOL CLUB'], [2980, 1900, 'BIG WHEEL'], [2060, 3310, 'NICKEL ALLEY'], [1685, 3085, 'NELL'], [2010, 3075, 'BUST'], [2435, 3070, 'GIFTS'], [485, 2230, 'CONVENTION HALL'], [420, 230, 'STRIP MALL'], [1085, 205, 'PAWN'], [1330, 205, 'LIQUOR'], [2345, 190, 'DINER'], [3275, 230, 'CHAPEL'], [3830, 330, 'BONEYARD'], [3955, 1660, 'GAS'], [3080, 3150, 'MOTOR INN'], [3910, 2900, 'BUILDING SITE'], [300, 3000, 'TRAILER LOT'], [2400, 1110, 'LAKE'], [2100, 1360, 'FORTUNE BOULEVARD'], [600, 430, 'ANTE ST'], [2300, 3700, 'SNAKE EYES RD'], [3700, 2600, 'FOLD ST'], [1400, 1960, 'FLOOD CHANNEL'], [790, 3430, 'WELCOME SIGN'], [3930, 2075, 'CHECKPOINT']]) S.text(x, y, t, 2, '#fff4d8');
  S.save(arg('plan')); console.log('plan: ' + arg('plan'));
}
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('vegas.json: nothing to do'); else if (A.includes('--dry')) console.log('vegas.json: would change'); else { fs.writeFileSync(FILE, t); console.log('vegas.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
