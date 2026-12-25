// tools/gen/throat-rooms.js — what stands in the rooms of Iron Throat (map 27), room by room: called by tools/gen/section5-throat.js once the walls stand. Rooms by their names in throat-layout.js.
//   put(kind, side, u, room, q): against a wall of that room: side n w e s, u where along it (map px). free(kind, x, y, q): anywhere. Both know what is solid of a piece (BASE) and note what would stand in a wall or in another piece.
'use strict';
// what of a piece is solid, from its place (the same numbers as CMFTB in the game; pieces hung on a wall: none)
const BASE = {
  irtlock: [-30, -9, 30, 9], irtbunk: [-46, -21, 46, 21], irtmtab: [-100, -42, 100, 42], irtpot: [-32, -15, 32, 15], irtturn: [-7, -19, 7, 19], irtgbox: [-52, -36, 52, 36], irtcoff: [-26, -11, 26, 11], irtwashm: [-17, -15, 17, 15], irtsheet: [-86, -4, 86, 4], irtshow: [-73, -27, 73, 25],
  irtpool: [-66, -37, 66, 37], irtflu: [-37, -15, 37, 15], irtcot: [-36, -14, 36, 14], irtmatch: [-17, -14, 17, 14], irtpump: [-42, -26, 42, 26], irtvalve: [-50, -9, 50, 9], irthalf: [-92, -40, 94, 40], irtpit: [-92, -26, 92, 26], irtring: [-145, -117, 145, 117], irtpunch: [-9, -9, 9, 9], irtbell: [-23, -11, 23, 11],
  irttarg: [-18, -5, 18, 5], irtlane: [-36, -30, 36, 14], irtcoin: [-34, -18, 34, 18], irtvault: [-46, -9, 44, 5], irtsig: [-15, -9, 15, 9], irtswb: [-95, -10, 95, 18], irttape: [-24, -12, 24, 12], irtamp: [-52, -18, 52, 18], irtwtab: [-116, -66, 116, 66], irthorse: [-24, -10, 26, 10], irtmedal: [-38, -9, 38, 9], irtseat: [-62, -11, 62, 11], irttick: [-8, -8, 8, 8],
  irtmop: [-11, -9, 12, 9], irtkit: [-48, -13, 48, 13], irtglob: [-10, -10, 10, 10], glkcrate: [-40, -22, 40, 22], glkguns: [-49, -16, 49, 0], glktank: [-70, -39, 118, 39], glkhoist: [-42, -23, 44, 23], glkmain: [-32, -28, 32, 0], glkcons: [-56, -30, 56, 0], glkrack: [-23, -26, 23, 0], glksuits: [-48, -24, 48, 0], glkradio: [-52, -34, 52, 0], glktable: [-44, -36, 44, 0], glkpower: [-50, -17, 40, 17],
  toilet: [-9, -25, 9, 0], sofa3: [-34, -28, 34, 0], coffeetable: [-28, -33, 28, -1], bed: [-19, -54, 19, 0], wardrobe: [-21, -18, 21, 1], nstand: [-11, -14, 11, 1], armch: [-14, -26, 14, -1], officedesk: [-33, -29, 33, 0], gbench: [-31, -25, 31, 0], msink: [-12, -16, 12, 0], toolbox: [-26, -20, 26, 0], beams: [-76, -28, 76, 0], steelrack: [-82, -27, 82, 0], bust: [-9, -18, 9, 0], gclock: [-11, -12, 11, 0], fplace: [-32, -18, 32, 1],
  forklift: [-48, -26, 50, 2], barrel: [-8, -14, 8, 2], crate: [-12, -18, 12, 0], ammo: [-16, -14, 16, 0], pallet: [-16, -19, 16, 3], plant: [-7, -9, 7, 4], chair: [-7, -11, 7, 2], counter: [-69, -17, 69, 1], piano: [-29, -18, 29, 0], kprep: [-62, -26, 62, 0], trayrack: [-29, -17, 29, -1], drinkst: [-36, -20, 36, 1], mtrolley: [-23, -19, 23, -1], pbed: [-26, -100, 26, 1], privscr: [-38, -9, 38, -2], ivp: [-7, -15, 7, 0], wetsign: [-10, -18, 10, 0], linen: [-20, -19, 20, -1], medcart: [-18, -19, 20, 0], stool: [-5, -10, 5, 0], ochair: [-7, -13, 7, 2], kfridge2: [-20, -28, 20, -2], kc_range: [-15, -24, 15, -2], kc_sink: [-25, -24, 25, -1], gurney: [-14, -68, 14, -2], lockrow: [-38, -16, 38, 0], footlk: [-16, -15, 16, 1], cot: [-14, -59, 14, -1],
  gascyl: [-30, -16, 30, 0], welder: [-14, -24, 14, 0], lathe: [-70, -30, 70, 0], drillpress: [-13, -31, 13, 0], fuel: [-18, -11, 18, 0], sbag: [-23, -16, 23, 0], tv_crt: [-14, -23, 14, -2], gen: [-36, -33, 50, 0], fcab3: [-11, -26, 11, 0], sbagw: [-47, -18, 47, 0], shelf: [-43, -14, 43, 2], tirestack: [-12, -19, 12, 5], jncbags: [-28, -34, 30, -2], jnchand: [-11, -20, 11, -2], jncsacks: [-27, -37, 27, -1], prtreel: [-24, -24, 24, 24], hplant: [-7, -12, 7, 4], bookshelf: [-24, -14, 24, 0], stanch: [-30, -6, 30, 6], bucket: [-5, -10, 5, 0], can3: [-8, -13, 8, 3], suitcase: null, craftbench: [-32, -14, 32, 14], rammo: [-22, -13, 22, 13], rvent: [-24, -24, 24, 24], rcase: [-26, -15, 26, 15], rcons: [-32, -14, 32, 12], rfile: [-9, -9, 9, 9], mtruck: [-98, -43, 98, 43]
};
module.exports = (C, K, SPAWN) => {
  const R = K.id, V = (v, q = {}) => ({ var: v, ...q }), DONE = [];
  // where the solid part of a piece lies on the map
  const box = (k, x, y, rot = 0) => { const b = BASE[k]; if (!b) return null; const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), X = [], Y = []; for (const [p, q] of [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]) { X.push(x + p * c - q * s); Y.push(y + p * s + q * c); } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  const note = (k, x, y, q) => { const b = box(k, x, y, (q && q.rot) || 0); if (!b) return; for (const o of DONE) { const e = 2; if (b[0] < o.b[2] - e && b[2] > o.b[0] + e && b[1] < o.b[3] - e && b[3] > o.b[1] + e) C.notes.push(`${k} at ${Math.round(x)},${Math.round(y)} stands in ${o.k} at ${Math.round(o.x)},${Math.round(o.y)}`); } DONE.push({ k, x, y, b }); let inside = false; for (const s of K.S) if (b[0] >= s.x0 - 1 && b[2] <= s.x1 + 1 && b[1] >= s.y0 - 1 && b[3] <= s.y1 + 1) { inside = true; if (s.cut) { const [n, e, g, h] = s.cut; for (const [px, py] of [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]) if (px - s.x0 + py - s.y0 < n - 2 || s.x1 - px + py - s.y0 < e - 2 || s.x1 - px + s.y1 - py < g - 2 || px - s.x0 + s.y1 - py < h - 2) { C.notes.push(`${k} at ${Math.round(x)},${Math.round(y)} stands in a slanted corner of ${s.id}`); break; } } } if (!inside) C.notes.push(`${k} at ${Math.round(x)},${Math.round(y)} is not wholly in a room`); };
  for (const o of C.M.props) if (BASE[o.kind]) { const b = box(o.kind, o.x, o.y, o.rot || 0); if (o.kind == 'rvent' && (o.var ?? .1) >= .5 || o.kind == 'rfile') continue; DONE.push({ k: o.kind, x: o.x, y: o.y, b }); }
  const free = (k, x, y, q = {}) => { x = Math.round(x); y = Math.round(y); note(k, x, y, q); C.prop(k, x, y, q); };
  const put = (k, side, u, room, q = {}) => { const r = typeof room == 'string' ? R[room] : room, b = BASE[k] || [0, -1, 0, 0], g = q.gap || 1; delete q.gap; const [x, y, rot] = side == 'n' ? [u, r.y0 + g - b[1], 0] : side == 's' ? [u, r.y1 - g + b[1], 180] : side == 'w' ? [r.x0 + g - b[1], u, 270] : [r.x1 - g + b[1], u, 90]; free(k, x, y, { ...(rot ? { rot } : {}), ...q }); };
  // hung on a wall
  const hang = (k, side, u, room, q = {}) => { const r = typeof room == 'string' ? R[room] : room, [x, y, rot] = side == 'n' ? [u, r.y0 + 1, 0] : side == 'w' ? [r.x0 + 1, u, 270] : side == 'e' ? [r.x1 - 1, u, 90] : [u, r.y1 - 1, 180]; C.prop(k, Math.round(x), Math.round(y), { ...(rot ? { rot } : {}), ...q }); };
  const G = 0.1, Y = 0.3, RE = 0.5, WH = 0.7, BL = 0.9, sign = (t, side, u, room, v = G) => hang('irtsign', side, u, room, { text: t, var: v }), pin = (t, side, u, room, v = .2) => hang('irtnote', side, u, room, { text: t, var: v });
  const word = (t, x, y, k, c, r) => { const w = t.length * 6 * k + 8, h = 7 * k + 8, W = r ? h : w, H = r ? w : h; C.area('irtword', Math.round(x - W / 2), Math.round(y - H / 2), Math.round(W), Math.round(H), { ...(c ? { color: c } : {}), options: { t, k, ...(r ? { r: 1 } : {}) } }); };
  const haz = (x, y, w, h, s) => C.area('irthaz', x, y, w, h, s ? { options: { s } } : {}), line = (c, P, w = 8) => C.path('irtline', P, { sharp: true, width: w, options: { c } }), stain = (k, x, y, w, h) => C.area('irtstain', Math.round(x - w / 2), Math.round(y - h / 2), w, h, { options: { k } });
  const bulk = (side, u, room, c) => hang('irtbulk', side, u, room, c ? { color: c } : {}), wet = P => C.path('irtwet', P, { width: 64 }), foot = (P, c = 'd') => C.path('irtfoot', P, { options: { c } });

  // ================= the way in =================
  C.zone('r-in');
  C.area('irtash', 0, 3584, 248, 256, { options: { f: 'w', a: 1 } }); C.area('irtash', 272, 3560, 420, 300, { options: { f: 'w', a: .8 } });
  sign('YOU ARE NOT HERE|NEITHER ARE WE', 'n', 124, 'out', Y);
  // four hundred came in this way. None of the footprints leads out
  foot([[20, 3690], [260, 3700], [470, 3692], [640, 3704]]); foot([[30, 3728], [250, 3736], [430, 3722], [700, 3718]]); foot([[60, 3756], [270, 3748], [520, 3744]]);
  C.area('irtmat', 760, 3680, 148, 64, { options: { t: 'PLEASE WIPE|YOUR FEET' } });
  sign('LOADING DOCK 1|NO SMOKING. THE MOUNTAIN DOES', 'n', 440, 'dock', Y); pin('FREE FLU SHOTS|TODAY', 'n', 730, 'dock');
  C.car('mtruck', 404, 3902, 0, { color: '#66704c' }); note('mtruck', 404, 3902); stain('oil', 400, 3850, 120, 40);
  free('forklift', 640, 3900); put('glkcrate', 's', 756, 'dock', V(.1, { rot: 0 })); put('glkcrate', 's', 852, 'dock', V(.3, { rot: 0 })); free('crate', 712, 3886); free('jncsacks', 880, 3880, V(.6)); free('prtreel', 878, 3814, V(.1));
  put('barrel', 'n', 290, 'dock'); put('barrel', 'n', 312, 'dock'); free('sbagw', 326, 3566, {}); free('jnchand', 690, 3494, V(.8)); put('fuel', 'n', 512, 'dock');
  haz(296, 3596, 8, 232);
  // the guard room: past the glass box and through a turnstile, one at a time. The gate for goods stands open
  C.zone('r-gu');
  sign('SHOW YOUR PASS|OR STAND STILL', 'n', 1016, 'guard', RE); free('irtgbox', 1130, 3512); free('irtturn', 1130, 3640); free('irtturn', 1130, 3752); haz(1084, 3548, 8, 220, 10); haz(1084, 3768, 8, 160, 14); word('ONE AT A TIME', 1052, 3690, 2, '#dba62c', 1); word('GOODS', 1052, 3850, 2, '#dba62c', 1);
  put('irtlock', 'n', 1250, 'guard', V(.1, { id: 'lk1' })); put('irtlock', 'n', 1312, 'guard', V(.3, { id: 'lk2' })); put('irtlock', 'n', 1374, 'guard', V(.1, { id: 'lk3' })); put('irtlock', 'n', 1436, 'guard', V(.85, { id: 'lk4' }));
  put('irtcoff', 'e', 3740, 'guard'); free('officedesk', 1310, 3790); free('ochair', 1310, 3754); free('officedesk', 1378, 3790); free('ochair', 1382, 3824, { rot: 180 }); free('fchair', 1318, 3840); put('fcab3', 's', 1200, 'guard'); put('fcab3', 's', 1226, 'guard'); put('footlk', 's', 1500, 'guard'); put('footlk', 's', 1540, 'guard');
  hang('glkpost', 'n', 1186, 'guard', V(.1)); hang('glkpost', 'n', 1494, 'guard', V(.4)); pin('LOST: ONE COOK|IF FOUND, DO NOT|SHAKE HANDS', 'e', 3850, 'guard'); hang('irtphot', 'w', 3580, 'guard', V(.1)); hang('irtphot', 'e', 3530, 'guard', V(.8)); put('hplant', 'n', 965, 'guard');
  C.fx('light', 1130, 3520, { scale: .7, color: '#ffe2b0' });

  // ================= Broadway =================
  // four painted lines from the guard room on: green to the quarters, red to the reactors, blue to the lift, yellow to the motor pool. They were painted with a ruler
  C.zone('r-bw');
  line('g', [[1642, 3619], [2022, 3619], [2022, 2480], [1786, 2480]]); line('r', [[1642, 3633], [2036, 3633], [2036, 2080], [1244, 2080]]); line('b', [[1642, 3647], [2050, 3647], [2050, 1846]]); line('y', [[1642, 3661], [2064, 3661], [2064, 2094], [2832, 2094], [2832, 2372]]); line('r', [[2036, 2066], [2900, 2066]]);
  C.area('irtemb', 1918, 1950, 260, 260);
  word('BROADWAY', 1800, 3590, 4); word('BROADWAY', 2098, 3010, 4, '#cfcabb', 1); word('BROADWAY', 1998, 2640, 4, '#cfcabb', 1); word('BROADWAY', 1420, 2030, 4); word('BROADWAY', 2680, 2034, 4);
  const board = (t, x, y, v, rot) => C.prop('irthang', x, y, { text: t, var: v, ...(rot ? { rot } : {}) });
  board('^ THE CROSSING|REACTORS   QUARTERS   LIFT', 2048, 3500, BL); board('^ THE CROSSING|[ RECREATION   KEEP LEFT', 2048, 2580, BL); board('^ COMMAND|[ REACTOR 1        REACTOR 2 ]', 2048, 2300, G); board('[ REACTOR 1|NO RUNNING. NO GLOWING', 1640, 2096, RE); board('MOTOR POOL ]|SURFACE ^', 2400, 2096, Y); board('_ THE BRIG|NO VISITORS', 2528, 2130, WH);
  pin('WRITE HOME OFTEN|WE ENJOY|READING IT', 'n', 1720, 'bws1'); pin('CHOIR: TUESDAYS|THE NIGHT SHIFT|SINGS TENOR', 'w', 3390, 'bws2', .6); sign('MOTOR POOL|LOOK, DO NOT TOUCH', 'e', 3060, 'bws2', Y); hang('glkpost', 'w', 3500, 'bws2', V(.2)); hang('glkpost', 'e', 3450, 'bws2', V(.6)); hang('irtphot', 'w', 3240, 'bws2', V(.3)); sign('SIDE TUNNEL|FOR WHEN IT FALLS DOWN', 'w', 2966, 'bws2', Y);
  bulk('e', 3360, 'bws2'); bulk('w', 3160, 'bws2'); bulk('e', 2500, 'bws3'); bulk('w', 2700, 'bws3');
  put('footlk', 'w', 3484, 'bws2'); free('ammo', 2104, 3530); put('prtreel', 'e', 3390, 'bws2', V(.1)); put('barrel', 'w', 3330, 'bws2'); put('barrel', 'w', 3310, 'bws2');
  // somebody mops. The floor is still wet; there is nobody
  wet([[2100, 2790], [2090, 2700], [2104, 2610], [2092, 2520], [2100, 2440]]); free('irtmop', 2098, 2420); free('wetsign', 1996, 2784); pin('THE FLOORS ARE|VERY CLEAN|WHO DOES THAT?', 'e', 2660, 'bws3', .9);
  C.prop('irtsigb', 2048, 1866, { id: 'sigb' }); haz(1936, 1844, 224, 12, 14);
  sign('DAYS WITHOUT|AN ACCIDENT: 0', 'n', 1690, 'bww', Y); pin('THIS IS NOT|A VOLCANO', 'n', 1340, 'bww', .2); hang('glkpost', 'n', 1250, 'bww', V(.8)); put('gbench', 's', 1700, 'bww'); put('can3', 's', 1650, 'bww');
  sign('SURFACE EXIT|CLOSED FOR MORALE', 'n', 2500, 'bwe', RE); hang('glkpost', 'n', 2370, 'bwe', V(.3)); put('sbagw', 's', 2690, 'bwe', {}); put('ammo', 's', 2440, 'bwe'); pin('RED LINE: REACTORS|FOLLOW IT.|IT KNOWS THE WAY', 'n', 2840, 'bwe');
  // kit issue
  // lamps that give up while one is away: after reactor 1, after reactor 2
  C.prop('irtlamp1', 1376, 2080, { color: '#ffdca6' }); C.prop('irtlamp1', 2048, 2722, { color: '#ffdca6' }); C.prop('irtlamp2', 2460, 2080, { color: '#ffdca6' });
  C.zone('r-ki');
  put('irtkit', 'w', 3860, 'kiss', V(.2)); put('irtkit', 'e', 3850, 'kiss', V(.5)); put('irtkit', 's', 1910, 'kiss', V(.8)); free('counter', 1950, 3862); put('glksuits', 'n', 1930, 'kiss'); sign('ONE SIZE|FITS SOMEBODY', 'n', 1740, 'kiss', G); put('glkcrate', 's', 1812, 'kiss', V(.5, { rot: 0 })); stain('dust', 1830, 3860, 150, 90);
  // the painted door
  C.zone('r-fk');
  hang('irtpdoor', 'n', 2640, 'fake'); sign('THIS DOOR|IS NOT A DOOR', 'n', 2556, 'fake', Y); bulk('n', 2300, 'fake'); bulk('n', 2470, 'fake'); put('barrel', 's', 2712, 'fake'); stain('paint', 2640, 2700, 90, 36);

  // ================= the side tunnel =================
  C.zone('r-st');
  sign('MIND YOUR HEAD|AND THE REST OF YOU', 'n', 1840, 'st1', Y); bulk('n', 1750, 'st1'); bulk('w', 3180, 'st2'); bulk('n', 1520, 'st3'); put('beams', 's', 1862, 'st1', V(.4)); put('irtvalve', 'n', 1656, 'st2'); free('jnchand', 1624, 3110, V(.9)); put('barrel', 'e', 3240, 'st2'); put('barrel', 'e', 3262, 'st2'); stain('water', 1650, 3180, 90, 50); foot([[1940, 3064], [1800, 3060], [1662, 3080], [1650, 3200], [1600, 3290], [1490, 3290]], 'l');

  // ================= the mess hall =================
  C.zone('r-me');
  for (const [x, y, v] of [[1130, 3240, .1], [850, 3240, .6], [1270, 3010, .35], [960, 3010, .85]]) free('irtmtab', x, y, V(v)); free('irtmtab', 684, 3322, V(.4, { rot: 90 }));
  hang('irtlitsg', 'n', 800, 'mess', { text: 'QUIET PLEASE|NIGHT SHIFT ASLEEP', var: .1 }); sign('TODAY: SOUP|TOMORROW: SOUP', 'n', 980, 'mess', WH); sign('CLEAR YOUR TRAY|SOFTLY', 'w', 3110, 'mess', G); hang('irtphot', 'w', 2890, 'mess', V(.9));
  put('trayrack', 'n', 672, 'mess'); put('drinkst', 'e', 3040, 'mess'); put('can3', 'e', 3150, 'mess'); put('mtrolley', 's', 1230, 'mess'); stain('soup', 1040, 3130, 60, 34); stain('soup', 1330, 3170, 46, 26);
  for (const [x, y] of [[1286, 3142], [1016, 3096], [756, 3148], [1120, 3112], [890, 3112]]) C.prop('irttray', x, y, { rot: (x * 7) % 360 });
  // the kitchen: the soup is still on
  C.zone('r-kt');
  put('irtpot', 'n', 1090, 'kit'); put('kfridge2', 'n', 1030, 'kit'); put('kc_range', 'n', 1140, 'kit'); put('kc_sink', 'n', 1184, 'kit'); put('trayrack', 'n', 1300, 'kit'); put('shelf', 'w', 2730, 'kit', V(.5)); free('kprep', 1180, 2720); C.prop('potrack', 1180, 2706); free('kprep', 1338, 2720, V(.4)); put('counter', 's', 1160, 'kit'); pin('WHO LAST SAW|THE COOK?', 'n', 1400, 'kit'); stain('soup', 1100, 2640, 70, 30);
  // where the cook slept: a house with a porch on every wall
  C.zone('r-co');
  free('bed', 1694, 2632); put('nstand', 'n', 1656, 'cook'); hang('irtdraw', 'n', 1560, 'cook', V(.2)); hang('irtdraw', 'e', 2740, 'cook', V(.8)); free('irtmatch', 1560, 2770); free('stool', 1530, 2790); free('stool', 1600, 2756); C.prop('suitcase', 1664, 2660); put('wardrobe', 's', 1690, 'cook'); C.area('irtmat', 1590, 2660, 60, 44, { options: { t: '' } }); C.fx('light', 1656, 2590, { scale: .8, color: '#ffca8a' });

  // ================= the quarters =================
  C.zone('r-qu');
  line('g', [[556, 3416], [556, 2190]]); word('QUARTERS', 524, 2990, 3, '#5f9150', 1); sign('LIGHTS OUT: 22:00|SNORING: QUIETLY', 'e', 2820, 'qcor', G); pin('WHO TOOK|MY PILLOW', 'w', 3110, 'qcor', .9); hang('glkpost', 'e', 3150, 'qcor', V(.2)); hang('irtphot', 'e', 3300, 'qcor', V(.6)); hang('glkpost', 'w', 2730, 'qcor', V(.7)); put('linen', 'e', 2460, 'qcor'); put('can3', 'w', 2900 + 60, 'qcor');
  hang('irtlitsg', 'n', 556, { x0: 0, y0: 3424 - 1240, x1: 0, y1: 0 }, { text: 'REACTOR 1', var: .1 });
  for (const [room, y0, v] of [['dormA', 3064, 0], ['dormB', 2680, 3]]) { const r = R[room]; [[46, .1], [122, .5], [262, .85], [336, .3]].forEach(([dy, u], i) => { const y = y0 + dy; if (y + 22 < r.y1) { free('irtbunk', r.x0 + 48, y, V((u + v * .13) % 1)); if (i != 1 && i != 2) free('irtbunk', r.x1 - 48, y, V((u + .4 + v * .11) % 1)); } }); }
  put('irtlock', 'n', 256, 'dormA', V(.9)); put('irtlock', 'n', 318, 'dormA', V(.1)); put('irtlock', 'n', 256, 'dormB', V(.3)); put('irtlock', 'n', 318, 'dormB', V(.6));
  for (const [x, y] of [[236, 3118], [236, 3190], [360, 3118], [236, 3330], [240, 2734], [364, 2734], [236, 2802]]) free('footlk', x, y); C.prop('suitcase', 330, 3340, { rot: 40 }); C.prop('suitcase', 350, 2990, { rot: 300 }); hang('irtdraw', 'w', 3230, 'dormA', V(.6)); pin('MUM SAYS HELLO', 'w', 2876, 'dormB');
  // the laundry: sheets on four lines; somebody stands behind one of them
  C.zone('r-la');
  for (const [i, x] of [[0, 148], [1, 186], [2, 224], [3, 262]]) put('irtwashm', 'n', x, 'laun', V([.1, .3, .8, .2][i])); free('irtsheet', 252, 2530, {}); free('irtsheet', 252, 2592, {}); put('linen', 'n', 440, 'laun'); put('linen', 's', 400, 'laun'); sign('DO NOT DRY SOCKS|ON THE REACTOR', 'n', 346, 'laun', Y);
  C.zone('r-wa');
  put('irtshow', 'n', 890, 'wash', V(.9)); for (const x of [676, 706, 736, 766]) put('msink', 'n', x, 'wash'); for (const y of [2790, 2760]) put('toilet', 'e', y, 'wash'); put('toilet', 'e', 2820, 'wash'); put('linen', 's', 700, 'wash'); sign('NOW WASH YOUR HANDS|BOTH', 'n', 720, 'wash', BL); stain('water', 880, 2650, 130, 60); wet([[660, 2790], [740, 2776], [820, 2790]]);
  // the infirmary: nine men in a row for something free
  C.zone('r-if');
  free('irtflu', 1086, 2424, { rot: 90 }); for (const x of [716, 780, 844, 908, 972, 1036]) free('stanch', x, 2456, {}); sign('BITTEN BY THE COOK?|PLEASE QUEUE HERE', 'n', 1000, 'infi', RE); pin('IT DOES NOT HURT|A BIT', 'n', 1130, 'infi', .6);
  for (const [x, v] of [[676, .1], [792, .5]]) free('pbed', x, 2292, V(v)); put('medcart', 'n', 734, 'infi'); free('ivp', 707, 2201); free('ivp', 826, 2201); put('medcart', 'n', 916, 'infi'); put('privscr', 's', 900, 'infi', { gap: 8 }); free('gurney', 1040, 2256, {}); put('medcart', 's', 1100, 'infi'); put('wardrobe', 's', 1000, 'infi'); stain('blood', 1040, 2300, 70, 40);
  // the recreation room (safe)
  C.zone('r-re');
  free('irtpool', 1366, 2450); hang('irtdart', 'n', 1360, 'rec'); put('piano', 'n', 1690, 'rec'); free('stool', 1690, 2228); free('sofa3', 1640, 2424); free('coffeetable', 1640, 2476); free('armch', 1570, 2474, { rot: 270 }); put('bookshelf', 'n', 1590, 'rec'); put('hplant', 'n', 1744, 'rec'); put('tv_crt', 'e', 2300, 'rec'); put('lockrow', 'w', 2230, 'rec'); sign('YOU MAY SMILE|IN THIS ROOM', 'w', 2470, 'rec', G); hang('irtphot', 'n', 1430, 'rec', V(.3)); C.prop('irtlampd', 1366, 2440, { color: '#d8ffd0' }); put('hplant', 's', 1250, 'rec'); for (const [x, k] of [[1345, .8], [1430, .7], [1520, 1], [1600, .8], [1700, .9]]) C.fx('light', x, 2206, { scale: k, color: '#ffcf96' }); C.fx('light', 1700, 2424, { scale: .9, color: '#ffc880' });
  C.zone('r-li'); pin('RECREATION|IS AN ORDER', 'n', 1860, 'link'); put('can3', 's', 1800, 'link');

  // ================= west: telephones, the cable tunnel, reactor 1 =================
  C.zone('r-te');
  hang('irtphone', 'n', 1528, 'tele', { id: 'phones' }); sign('3 MINUTES EACH|WE ARE LISTENING', 'w', 1912, 'tele', Y); put('gbench', 'e', 1920, 'tele'); free('fchair', 1420, 1950, { rot: 300 }); put('can3', 's', 1420, 'tele');
  C.zone('r-ca');
  sign('MIND THE STEAM|IT DOES NOT MIND YOU', 'n', 1130, 't1', Y); for (const [s, y] of [['w', 1880], ['e', 1660], ['w', 1420], ['e', 1250]]) bulk(s, y, 't2', '#ffb765'); bulk('n', 560, 't3', '#ffb765'); bulk('n', 820, 't3', '#ffb765');
  const jet = (side, u, room, v) => { hang('irtjet', side, u, room, { text: String(side == 'n' ? R[room].y1 - R[room].y0 : R[room].x1 - R[room].x0), var: v }); };
  jet('e', 1780, 't2', 0); jet('w', 1510, 't2', .5); jet('e', 1330, 't2', .25); jet('n', 640, 't3', .1); put('irtvalve', 'w', 1300, 't2'); free('riot', 960, 1610, {}); put('prtreel', 'n', 800, 't3', V(.7)); stain('water', 976, 1780, 90, 60); stain('water', 976, 1510, 90, 60); stain('water', 976, 1330, 90, 60);
  C.zone('r-r1');
  sign('DO NOT LEAN|DO NOT LICK', 'n', 610, 'r1', Y); /* the west wall is left bare: at half time somebody comes through it */ put('glkpower', 's', 436, 'r1', {}); word('1', 700, 1640, 12, '#dba62c');

  // ================= east: the surface exit, the brig, the Lung =================
  C.zone('r-su');
  hang('irtweld', 'n', 2680, 'surf'); hang('irtlitsg', 'n', 2558, 'surf', { text: 'EXIT', var: .8 }); hang('irtlitsg', 'n', 2802, 'surf', { text: 'EXIT', var: .8 }); put('jncbags', 'w', 1850, 'surf', V(.2)); put('jncbags', 'e', 1850, 'surf', V(.7)); for (const [x, y, r] of [[2610, 1800, 20], [2750, 1796, 330], [2640, 1890, 80], [2716, 1900, 10], [2576, 1930, 200], [2790, 1936, 150]]) C.prop('suitcase', x, y, { rot: r }); pin('BACK IN 5 MINUTES', 'w', 1780, 'surf', .9);  stain('blood', 2680, 1748, 150, 34);
  C.zone('r-br');
  for (const [r, s, v, t] of [['bc1', 'w', .1, 12], ['bc2', 'w', .7, 3], ['bc3', 'w', .3, 40], ['bc4', 'e', .1, 7], ['bc5', 'e', .7, 21]]) { const q = R[r]; put('irtcot', s, (q.y0 + q.y1) / 2 - 24, r, V(v)); put('toilet', 's', s == 'w' ? q.x0 + 20 : q.x1 - 20, r); hang('irttall', 'n', (q.x0 + q.x1) / 2, r, V(t / 40)); }
  put('irtcot', 'e', 2590, 'bc6', V(.2)); hang('irttall', 'e', 2550, 'bc6', V(.05, { text: 'YOU HAVE WON' }));  board('NO SINGING', 2524, 2420, RE); free('officedesk', 2520, 2600); free('ochair', 2520, 2566); for (const r of ['bc1', 'bc2', 'bc3', 'bc4', 'bc5', 'bc6']) hang('irtbulk', 'n', r < 'bc4' ? R[r].x0 + 14 : R[r].x1 - 14, r, { color: '#e4f0ff' }); stain('blood', 2680, 2590, 60, 40);
  C.zone('r-lu');
  sign('THE LUNG|HOLD ON TO YOUR HAT', 'n', 3066, 'lung', Y); bulk('e', 2250, 'e2a'); bulk('w', 2500, 'lung', '#e4f0ff'); bulk('e', 2560, 'lung', '#e4f0ff'); C.fx('light', 2964, 2564, { scale: 1.9, color: '#bfe8d8' }); put('irtvalve', 's', 2900, 'lung'); put('irtlock', 'w', 2596, 'lung', V(.3)); free('riot', 3090, 2690, {}); put('barrel', 'e', 2790, 'e2b'); put('barrel', 'e', 2812, 'e2b'); line('y', [[2832, 2404], [2832, 2430], [2860, 2456]]); line('y', [[3080, 2700], [3080, 2940]]);

  // ================= the motor pool =================
  C.zone('r-mo');
  // three bays along the north wall: a lorry, another with its engine out, the pit; the half-track in the middle, the tank nobody may drive in the east
  for (const x of [2216, 2392, 2568, 2744]) line('w', [[x, 2956], [x, 3190]], 5); word('1', 2304, 3226, 6, '#dba62c'); word('2', 2480, 3226, 6, '#dba62c'); word('3', 2656, 3226, 6, '#dba62c');
  C.car('mtruck', 2304, 3076, 90, { color: '#66704c' }); note('mtruck', 2304, 3076, { rot: 90 }); C.car('mtruck', 2480, 3076, 90, { color: '#5b6b4a' }); note('mtruck', 2480, 3076, { rot: 90 }); free('irtpit', 2656, 3076, { rot: 90 }); C.prop('irtcrane', 2656, 3190, { text: '520' });
  put('gbench', 'n', 2800, 'motor'); put('toolbox', 'n', 2860, 'motor'); put('drillpress', 'n', 2906, 'motor'); put('lathe', 'n', 2320 + 0, { x0: 0, y0: 3640, x1: 0, y1: 0 }, {}); free('glkhoist', 2380, 3560, {}); put('tirestack', 'w', 3010, 'motor'); put('tirestack', 'w', 3350, 'motor'); put('tirestack', 'w', 3380, 'motor'); put('barrel', 'w', 3410, 'motor'); put('barrel', 'w', 3432, 'motor'); put('fuel', 'w', 3462, 'motor');
  free('irthalf', 2560, 3420, { color: '#66704c' }); free('glktank', 2950, 3300, { color: '#66704c' }); free('forklift', 3180, 3110, { rot: 90 }); put('steelrack', 'e', 3380, 'motor', V(.3)); put('gascyl', 's', 2194, 'motor'); put('gen', 's', 2404, 'motor', { gap: 8 }); put('glkcrate', 's', 2310, 'motor', V(.3)); put('glkcrate', 's', 2940, 'motor', V(.1)); put('glkcrate', 's', 3030, 'motor', V(.3)); put('crate', 's', 3100, 'motor'); put('fuel', 'n', 2960, 'motor');
  sign('NO JOYRIDES|THIS MEANS THE TANK', 'n', 2540, 'motor', Y); board('FOR SALE|ONE OWNER. BARELY FIRED', 2960, 3240, WH); hang('glkpost', 'n', 2230, 'motor', V(.5)); hang('irtphot', 'n', 2990, 'motor', V(.3)); word('KEEP CLEAR', 3080, 3560, 4, '#dba62c'); haz(3016, 2948, 128, 12); haz(3200, 2948, 128, 12); haz(2156, 3576, 12, 128); line('y', [[3080, 2944], [3080, 3460], [2700, 3640], [2160, 3640]]);
  stain('oil', 2304, 3080, 150, 210); stain('oil', 2480, 3090, 130, 200); stain('oil', 2560, 3440, 230, 80); stain('oil', 2770, 3420, 110, 60); stain('oil', 2950, 3310, 220, 90); stain('track', 2700, 3560, 460, 70); stain('track', 3140, 3250, 60, 340); stain('oil', 3110, 3620, 90, 44); stain('rust', 2360, 3600, 120, 50);
  C.zone('r-of');
  free('officedesk', 2790, 3866); free('ochair', 2790, 3830); hang('irtkeys', 'w', 3850, 'moff'); put('fcab3', 's', 2540, 'moff'); put('fcab3', 's', 2566, 'moff'); put('fcab3', 's', 2592, 'moff'); put('hplant', 'e', 3930, 'moff'); put('bookshelf', 'e', 3850, 'moff'); sign('DISPATCH|KEYS: ASK THE TANK', 'e', 3780, 'moff', WH); put('tv_crt', 's', 2660, 'moff');

  // ================= the range, the armory, the paymaster =================
  C.zone('r-rg');
  for (const y of [3612, 3688]) { free('irtlane', 3590, y, { rot: 90 }); free('irttarg', 3956, y, V(y == 3612 ? .9 : .3, { rot: 90 })); C.area('irthaz', 3630, y - 38, 300, 4, { options: { s: 8 } }); } sign('AIM AT THE MAN|WITH THE CLIPBOARD', 'n', 3560, 'range', Y); put('glkguns', 'n', 3474, 'range'); put('ammo', 'n', 3560, 'range'); stain('brass', 3556, 3650, 56, 130); pin('NO SHOOTING|WITHOUT A FORM', 'w', 3670, 'range');
  C.zone('r-am');
  for (const x of [3440, 3548, 3800]) put('glkguns', 'n', x, 'armo'); put('irtkit', 'e', 3100, 'armo', V(.2)); put('glkguns', 'e', 3216, 'armo'); put('irtkit', 'e', 3330, 'armo', V(.6)); put('glkcrate', 's', 3480, 'armo', V(.5, { gap: 13 })); put('glkcrate', 's', 3572, 'armo', V(.1)); put('glkcrate', 's', 3664, 'armo', V(.3)); put('ammo', 's', 3724, 'armo'); sign('COUNT THEM. SIGN.|COUNT THEM AGAIN', 'n', 3680, 'armo', RE); put('glkguns', 's', 3800, 'armo'); hang('irtspot', 'n', 3568, 'armo', { rot: 325 }); hang('irtspot', 'n', 3778, 'armo', { rot: 35 }); C.area('irthaz', 3608, 3106, 128, 6); C.area('irthaz', 3608, 3234, 128, 6); free('riot', 3450, 3300, {}); put('irtkit', 'w', 3292, 'armo', V(.35));
  C.zone('r-pa');
  put('irtvault', 'e', 3850, 'pay', { gap: 6 }); free('irtcoin', 3700, 3800, V(.9)); free('irtcoin', 3640, 3916, V(.6)); free('irtcoin', 3560, 3916, V(.2)); free('irtcoin', 3750, 3916, V(.99)); free('counter', 3500, 3882, { rot: 90 }); sign('PAY DAY: SOON', 'n', 3560, 'pay', G); free('ochair', 3470, 3850, { rot: 90 }); put('fcab3', 's', 3380, 'pay'); C.fx('light', 3690, 3860, { scale: 1.1, color: '#ffd27a' });
  // the boxing club
  C.zone('r-gy');
  free('irtring', 3690, 2752); for (const y of [2640, 2730, 2820]) free('irtpunch', 3420, y); free('irtbell', 3500, 2872); put('irtlock', 'e', 2640, 'gym', V(.3)); put('irtlock', 'e', 2702, 'gym', V(.9)); put('gbench', 'e', 2800, 'gym'); put('gbench', 'e', 2870, 'gym'); put('gbench', 's', 3560, 'gym'); put('gbench', 's', 3830, 'gym'); sign('RULE 1: NO BITING', 'n', 3500, 'gym', RE); hang('glkpost', 'n', 3440, 'gym', V(.1)); hang('irtphot', 'n', 3790, 'gym', V(.6)); hang('irtphot', 'n', 3880, 'gym', V(.1)); put('mattress', 'w', 2900, 'gym', {}); free('bucket', 3560, 2600);

  // ================= the service road, the pumps, reactor 2 =================
  C.zone('r-sr');
  line('y', [[3264, 2916], [3264, 2424], [3912, 2424], [3912, 1804]]); line('y', [[3912, 2072], [3586, 2072]]); word('SERVICE ROAD', 3560, 2470, 3, '#dba62c'); sign('SERVICE ROAD|KEEP RIGHT. KEEP CALM', 'n', 3480, 's2', Y); put('prtreel', 'w', 2640, 's1', V(.1)); put('glkcrate', 'w', 2800, 's1', V(.1)); put('barrel', 'e', 2360, 's2'); put('barrel', 'e', 2240, 's3'); put('barrel', 'e', 2218, 's3'); put('glkcrate', 'n', 3650, 'p2a', V(.3)); put('beams', 'e', 1900, 'p2b', V(.6)); bulk('w', 2480, 's1'); bulk('n', 3760, 's2'); bulk('e', 2160, 's3'); bulk('n', 3800, 'p2a'); bulk('w', 1960, 'p2b'); wet([[3480, 2416], [3580, 2404], [3700, 2420], [3800, 2410]]); free('wetsign', 3440, 2400); foot([[3260, 2900], [3270, 2600], [3300, 2440], [3500, 2430], [3900, 2420], [3920, 2150]], 'l');
  C.zone('r-pu');
  for (const [x, y, v] of [[3346, 1893, .2], [3454, 1893, .5], [3120, 2188, .8], [3240, 2188, .3]]) free('irtpump', x, y, V(v)); put('irtvalve', 'n', 3244, 'pump', { id: 'valve' }); sign('WATER LEVEL:|KNEE', 'w', 1950, 'pump', BL); put('toolbox', 's', 3420, 'pump'); put('fuel', 'e', 2160, 'pump'); put('barrel', 'w', 1968, 'pump'); put('barrel', 'w', 1990, 'pump');
  C.fx('light', 3400, 1930, { scale: 1.1, color: '#a8ffe0' }); C.fx('light', 3180, 2210, { scale: 1.1, color: '#a8ffe0' });
  C.prop('irtlive', 3392, 2056);
  C.path('irtwater', [[2966, 2060], [3040, 1986], [3170, 2010], [3290, 1968], [3420, 1990], [3512, 1976], [3530, 2070], [3470, 2140], [3350, 2120], [3270, 2150], [3130, 2126], [3020, 2152]], { closed: true, sharp: false });
  C.zone('r-r2');
  sign('LOOK UP|NOT DOWN', 'n', 3516, 'r2', Y); for (const [s, u] of [['n', 3150], ['n', 3420], ['n', 3620], ['n', 3890], ['w', 1300], ['w', 1600], ['e', 1300], ['e', 1600]]) hang('irtemer', s, u, 'r2'); for (const [x, y] of [[3128, 1260], [3128, 1468], [3128, 1690], [3904, 1260], [3904, 1468], [3904, 1690], [3516, 1468]]) C.prop('irtlampr', x, y, { color: '#e6f0ff' }); for (const [x, y, r] of [[3200, 1300, 90], [3200, 1640, 90], [3832, 1300, 90], [3832, 1640, 90], [3310, 1400, 0], [3720, 1400, 0], [3310, 1536, 0], [3720, 1536, 0], [3516, 1373, 0], [3516, 1563, 0]]) C.prop('irtrim', x, y, r ? { rot: r } : {});
  put('glkrack', 'w', 1420, 'r2', V(.2)); put('glkrack', 'w', 1500, 'r2', V(.7)); put('glkrack', 'e', 1420, 'r2', V(.5)); put('irtlock', 'e', 1500, 'r2', V(.3)); word('2', 3128, 1560, 12, '#dba62c'); word('2', 3904, 1560, 12, '#dba62c');

  // ================= Command =================
  C.zone('r-cm');
  C.area('irtcarp', 1990, 1406, 116, 408); put('officedesk', 'w', 1500, 'cmd', { gap: 32 }); free('ochair', 1944, 1500, { rot: 90 }); put('gclock', 'n', 1950, 'cmd'); put('bust', 'e', 1640, 'cmd'); put('bust', 'e', 1720, 'cmd'); put('hplant', 'e', 1790, 'cmd'); put('hplant', 'w', 1790, 'cmd'); hang('irtport', 'w', 1700, 'cmd', V(.02)); hang('irtport', 'e', 1430, 'cmd', V(.46)); sign('SPEAK WHEN|SPOKEN TO', 'w', 1440, 'cmd', G); hang('irtflag', 'n', 1960, 'cmd', {});
  C.zone('r-ra');
  put('irtswb', 'n', 1460, 'radio', { id: 'switchboard' }); put('irtamp', 'n', 1628, 'radio', { id: 'amp' }); put('irttape', 'n', 1722, 'radio', V(.1)); put('irttape', 'n', 1774, 'radio', V(.3)); put('irttape', 'n', 1826, 'radio', V(.8)); for (const [x, y, v] of [[1470, 1620, .2], [1600, 1620, .6], [1470, 1740, .8], [1600, 1740, .4]]) { free('glkradio', x, y, V(v)); free('ochair', x, y + 22, { rot: 180 }); } put('glkmain', 'e', 1720, 'radio', V(.7)); put('glkmain', 'e', 1790 - 8, 'radio', V(.2)); board('HOLD THE LINE', 1535, 1536, RE); C.fx('light', 1450, 1440, { scale: 1.1, color: '#ffcf90' }); put('fcab3', 's', 1450, 'radio'); put('fcab3', 's', 1476, 'radio'); put('hplant', 's', 1860, 'radio'); stain('paper', 1700, 1560, 160, 70);
  C.zone('r-wr');
  C.prop('irtlampd', 2530, 1424, { color: '#ffe2b0' }); C.prop('irtlampd', 2650, 1424, { color: '#ffe2b0' });
  C.area('irtsunk', 2360, 1290, 460, 270); free('irtwtab', 2590, 1424); hang('irtwmap', 'n', 2690, 'war'); for (const [x, y, r] of [[2404, 1400, 270], [2404, 1470, 270], [2776, 1400, 90], [2776, 1470, 90], [2540, 1530, 180], [2640, 1530, 180]]) free('ochair', x, y, { rot: r }); put('irtflag', 'n', 2206, 'war', {}); put('irtflag', 'n', 2960, 'war', V(.9)); put('glkcons', 's', 2330, 'war', V(.2)); put('glkcons', 's', 2460, 'war', V(.8)); put('officedesk', 'e', 1330, 'war'); put('officedesk', 'e', 1420, 'war'); put('bookshelf', 's', 2700, 'war'); put('bookshelf', 's', 2752, 'war'); put('bust', 'w', 1290, 'war'); put('bust', 'w', 1230, 'war'); hang('irtport', 'w', 1400, 'war', V(.2)); hang('irtport', 'e', 1520, 'war', V(.55)); put('gclock', 's', 2900, 'war'); hang('irtport', 'e', 1220, 'war', V(.8)); sign('WE ARE WINNING', 'w', 1160, 'war', RE);
  C.zone('r-wt');
  C.area('irtcarp', 1990, 1118, 116, 256); hang('irtnow', 'n', 1880, 'wait'); free('irttick', 2142, 1240); sign('PLEASE TAKE|A NUMBER', 'e', 1190, 'wait', G); put('irtseat', 's', 1830, 'wait', { rot: 0, var: .9, gap: 10 }); put('irtseat', 'e', 1310, 'wait', V(.1)); free('coffeetable', 1822, 1332); put('hplant', 'w', 1360, 'wait');  hang('irtport', 'w', 1160, 'wait', V(.95)); put('stool', 'w', 1322, 'wait');
  // the hall of portraits: twelve times the same man
  C.zone('r-ga');
  C.area('irtcarp', 1084, 1196, 632, 88); C.area('irtcarp', 1084, 540, 88, 640); [[1240, .04], [1340, .13], [1440, .21], [1540, .29], [1640, .38]].forEach(([x, v]) => { hang('irtport', 'n', x, 'gal1', V(v)); C.fx('light', x, 1196, { scale: .7, color: '#ffd9a0' }); }); [[560, .46], [780, .54], [920, .63], [1060, .71]].forEach(([y, v]) => { hang('irtport', 'w', y, 'gal2', V(v)); C.fx('light', 1084, y, { scale: .6, color: '#ffd9a0' }); }); [[600, .79], [740, .88], [880, .96], [1020, .3]].forEach(([y, v]) => { hang('irtport', 'e', y, 'gal2', V(v)); C.fx('light', 1172, y, { scale: .6, color: '#ffd9a0' }); });
  put('bust', 's', 1100, 'gal1'); put('irtflag', 'n', 1128, 'gal2', {}); sign('DO NOT TOUCH|THE GENERAL', 'n', 1100 + 80, { x0: 0, y0: 1176, x1: 0, y1: 0 }, RE); put('hplant', 's', 1700, 'gal1');
  // his trophies
  C.zone('r-tr');
  C.area('irtcarp', 540, 540, 420, 300); put('fplace', 'n', 760, 'trop'); hang('irtplaq', 'n', 560, 'trop', V(.1)); hang('irtplaq', 'n', 640, 'trop', V(.3)); hang('irtplaq', 'n', 880, 'trop', V(.6)); hang('irtplaq', 'n', 960, 'trop', V(.9)); put('irtmedal', 'w', 560, 'trop'); put('irtmedal', 'w', 660, 'trop'); put('irtmedal', 'w', 760, 'trop'); put('irtmedal', 's', 640, 'trop', {}); free('irthorse', 900, 780); free('irtglob', 572, 846); put('armch', 'n', 700, 'trop', { gap: 60 }); put('armch', 'n', 830, 'trop', { gap: 60 }); put('bust', 'e', 500, 'trop'); put('irtflag', 'n', 490 + 20, 'trop', {}); put('irtflag', 'n', 1020, 'trop', V(.9)); hang('irtspot', 'n', 590, 'trop', { rot: 345 }); C.fx('light', 760, 480, { scale: 1.6, color: '#ff9a4a' }); hang('irtport', 'e', 800, 'trop', V(.05)); put('sofa3', 's', 800, 'trop');
  // the chambers beside the parade hall: stripes, a number, nothing else
  C.zone('r-gt');
  for (const [r, t, x] of [['gw1', '1', 1316], ['gw2', '2', 1316], ['ge1', '3', 2780], ['ge2', '4', 2780]]) { const q = R[r]; word(t, x, (q.y0 + q.y1) / 2, 14, '#dba62c'); sign('FORM UP|SMILE', 'n', x, r, RE); haz(x < 2000 ? q.x1 - 14 : q.x0 + 2, q.y0 + 32, 12, q.y1 - q.y0 - 64); }
  // the last corridor and the lift
  C.zone('r-l1');
  sign('CLEAN SHOES ONLY|BEYOND THIS POINT', 'n', 2990, 'l1', WH); C.area('irtmat', 2912, 372, 96, 56, { options: { t: 'WE MEAN IT' } }); put('glksuits', 'n', 3190, 'l1'); wet([[3040, 440], [3130, 430], [3230, 436]]); free('irtmop', 3040, 446);
  sign('STAFF ONLY|PLEASE FACE THE DOOR', 'n', 3376, 'lift', Y); hang('irtlevel', 'n', 3560, 'lift');

  // ================= for Free Play: they come from everywhere =================
  for (const [x, y] of [[90, 3710], [600, 3560], [1200, 3700], [1560, 3850], [1760, 3640], [2048, 3330], [1650, 3260], [1300, 3120], [760, 3110], [560, 3300], [300, 3240], [300, 2860], [560, 2500], [300, 2500], [820, 2760], [1000, 2480], [1240, 2660], [1600, 2700], [1480, 2360], [1860, 2480], [2048, 2560], [2400, 2700], [2048, 2140], [1500, 2080], [1040, 2080], [976, 1700], [976, 1240], [560, 1220], [250, 1560], [740, 1560], [496, 1960], [1530, 1920], [2680, 1860], [2400, 2080], [2700, 2080], [2524, 2400], [2832, 2280], [2964, 2690], [3080, 2840], [2230, 3270], [2800, 3560], [3240, 3560], [3260, 3040], [2620, 3880], [3500, 3600], [3480, 3300], [3900, 3180], [3440, 3900], [3260, 2640], [3600, 2424], [3440, 2580], [3900, 2900], [3912, 2200], [3700, 2072], [3910, 1880], [3240, 2060], [3470, 1960], [3130, 1700], [3900, 1700], [3516, 1520], [2040, 1600], [1540, 1540], [1840, 1700], [2300, 1240], [2860, 1580], [1900, 1240], [1400, 1240], [1128, 800], [900, 660], [1600, 900], [2500, 900], [2048, 640], [1310, 400], [1310, 880], [2780, 400], [2780, 880], [3080, 400], [3380, 540], [3660, 540]]) SPAWN.push([x, y]);
};
