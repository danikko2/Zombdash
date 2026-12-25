// The raid engine's own little base: ten rooms, every kind of door, one of everything a plan can hold (raid/raid.js). Used by tests/suites/raid.js, tools/film/raid.js, tools/bots/raid.js --test and for pictures;
// it is never part of the game. It is also the shortest complete example of a map with a plan.
//   const T = require('../../tools/gen/raid-test-map');  T.map()  the map file (put it in place of BIMF[27])   T.plan  the plan's source (RAID['builtin-throat'] = …)   T.js()  both, as code to run in the game
//   node tools/gen/raid-test-map.js OUT.json   writes the map file (tools/check-map.js can read it)
const T = 32, WT = 16;
const rooms = {   // inner floors: x0, y0, x1, y1
  dock: [80, 1200, 560, 1600], guard: [576, 1200, 1200, 1600], hall: [1216, 1336, 2224, 1480], r1: [1216, 700, 1900, 1320], arm: [1916, 1000, 2224, 1320], brig: [1916, 700, 2224, 984],
  lab: [576, 700, 1200, 1184], parade: [80, 100, 1100, 684], lift: [1116, 100, 1500, 684], road: [1516, 100, 2224, 684]
};
const doors = [   // id, kind, x, y, turn, words
  ['d1', 'rdoor', 568, 1400, 90, '1'], ['d2', 'rshut', 1208, 1408, 90, ''], ['d3', 'rblast', 1500, 1328, 0, 'REACTOR 1'], ['d4', 'rdoor', 2070, 1328, 0, 'ARMORY'], ['d5', 'rcell', 1908, 850, 90, ''],
  ['d6', 'rglass', 860, 1192, 0, 'LAB'], ['d7', 'rglass2', 700, 692, 0, ''], ['d8', 'rblast2', 1108, 380, 90, ''], ['d9', 'rshut2', 1508, 380, 90, '']
];
const W_ = { rdoor: 96, rblast: 160, rblast2: 224, rshut: 128, rshut2: 192, rglass: 96, rglass2: 160, rcell: 64 };
function walls() {   // every cell of 4 px beside a floor is wall; the doors' openings are left out; then joined to long pieces
  const C = 4, w = 72 * T / C, h = 56 * T / C, F = new Uint8Array(w * h), G = new Uint8Array(w * h), box = (A, x0, y0, x1, y1, v) => { for (let y = Math.round(y0 / C); y < y1 / C; y++) for (let x = Math.round(x0 / C); x < x1 / C; x++) A[y * w + x] = v };
  for (const k in rooms) { const r = rooms[k]; box(G, r[0] - WT, r[1] - WT, r[2] + WT, r[3] + WT, 1) } for (const k in rooms) box(F, ...rooms[k], 1);
  for (const [, k, x, y, r] of doors) { const a = W_[k] / 2; r ? box(F, x - 8, y - a, x + 8, y + a, 1) : box(F, x - a, y - 8, x + a, y + 8, 1) }
  const M = new Uint8Array(w * h); for (let i = 0; i < M.length; i++) M[i] = G[i] && !F[i] ? 1 : 0;
  const out = [], runs = (hz) => { for (let j = 0; j < (hz ? h : w); j++) for (let i = 0; i < (hz ? w : h);) { const at = (a, b) => hz ? b * w + a : a * w + b; if (!M[at(i, j)]) { i++; continue } let e = i; while (e < (hz ? w : h) && M[at(e, j)]) e++; if (e - i >= 12) { let d = 1; while (d < 4) { let ok = 1; for (let q = i; q < e; q++) if (!M[at(q, j + d)]) { ok = 0; break } if (!ok) break; d++ } for (let b = 0; b < d; b++) for (let q = i; q < e; q++) M[at(q, j + b)] = 0; out.push(hz ? [i * C, j * C, (e - i) * C, d * C] : [j * C, i * C, d * C, (e - i) * C]) } i = e } };
  runs(true); runs(false); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M[y * w + x]) { let e = x; while (M[y * w + e]) e++; let d = 1; for (; ; d++) { let ok = 1; for (let q = x; q < e; q++) if (!M[(y + d) * w + q]) ok = 0; if (!ok) break } for (let b = 0; b < d; b++) for (let q = x; q < e; q++) M[(y + b) * w + q] = 0; out.push([x * C, y * C, (e - x) * C, d * C]) }
  return out.map(([x, y, a, b], i) => ({ id: 'w' + i, x, y, w: a, h: b, style: 'concrete' }));
}
function map() {
  const props = [], fx = [], P = (id, kind, x, y, o) => props.push({ id, kind, x, y, ...o });
  for (const [id, k, x, y, r, t] of doors) P(id, k, x, y, { ...(r ? { rot: r } : {}), ...(t ? { text: t } : {}) });
  P('bench1', 'craftbench', 300, 1240); P('v1', 'rvent', 700, 1540); P('v2', 'rvent', 1100, 1260); P('v3', 'rvent', 1300, 1250); P('v4', 'rvent', 1820, 1250); P('v5', 'rvent', 1300, 760); P('v6', 'rvent', 1820, 720, { var: .8 });
  P('cons-1', 'rcons', 1560, 900, { text: 'START' }); P('file-1', 'rfile', 520, 1540); P('file-2', 'rfile', 2180, 760, { var: .8 }); P('case-1', 'rcase', 2070, 1060); P('am1', 'rammo', 1160, 1560); P('am2', 'rammo', 1260, 1450); P('med1', 'rmed', 420, 1200);
  P('h1', 'rhorn', 200, 1200); P('h2', 'rhorn', 760, 1200); P('h3', 'rhorn', 1800, 700); P('h4', 'rhorn', 1700, 1336); P('al1', 'ralarm', 1300, 700); P('al2', 'ralarm', 1500, 700); P('al3', 'ralarm', 1000, 700); P('al4', 'ralarm', 1620, 100);
  for (const k in rooms) { const [x0, y0, x1, y1] = rooms[k], nx = Math.max(1, Math.round((x1 - x0) / 330)), ny = Math.max(1, Math.round((y1 - y0) / 330)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) fx.push({ id: 'l' + k + i + j, kind: 'light', x: Math.round(x0 + (x1 - x0) * (i + .5) / nx), y: Math.round(y0 + (y1 - y0) * (j + .5) / ny), size: 3.2, color: '#ffedc8' }) }
  return { format: 'zombdash-map', version: 3, start: { x: 200, y: 1400 }, playerStart: { x: 200, y: 1400 }, id: 'builtin-throat', name: 'Raid test', description: 'The raid engine’s own test map', tileSize: 32, width: 72, height: 56, ground: 'concrete', perspective: true, feetCollision: true,
    terrain: { legend: { c: 'concrete' }, rows: Array.from({ length: 56 }, () => 'c'.repeat(72)) }, props, effects: fx, walls: walls(),
    areas: Object.keys(rooms).map(k => ({ id: 'f' + k, kind: 'floor', x: rooms[k][0] - 8, y: rooms[k][1] - 8, w: rooms[k][2] - rooms[k][0] + 16, h: rooms[k][3] - rooms[k][1] + 16, color: { lab: '#c9d2d0', parade: '#6d7262', r1: '#7a8078', lift: '#8a8264' }[k] || '#8b8d86' })),
    features: [{ id: 'roof', kind: 'roof', x: 40, y: 60, w: 2224, h: 1580, options: { v: 'none' } }], lighting: { time: 'dark', amount: .55 },
    zombieSpawns: { points: [[700, 1300], [1000, 1500], [1500, 1000], [2000, 1400], [300, 300], [900, 500], [1800, 400]].map(([x, y], i) => ({ id: 'sp' + i, x, y })) } };
}
const plan = `{
 start:[200,1400,0], scrap:1000, w0:8, w1:12,
 Z:{dock:{n:'LOADING DOCK 1',r:[80,1200,560,1600],seen:1,safe:1}, guard:{n:'GUARD ROOM',r:[576,1200,1200,1600]}, hall:{n:'BROADWAY',r:[1216,1336,2224,1480]}, r1:{n:'REACTOR 1',r:[1216,700,1900,1320]},
    arm:{n:'ARMORY',r:[1916,1000,2224,1320]}, brig:{n:'THE BRIG',r:[1916,700,2224,984]}, lab:{n:'LABORATORY',r:[576,700,1200,1184],safe:1,from:['guard']}, parade:{n:'PARADE HALL',r:[80,100,1100,684]}, lift:{n:'FREIGHT LIFT',r:[1116,100,1500,684]}, road:{r:[1516,100,2224,684]}},
 D:{d1:{o:'d1',by:'near'}, d2:{o:'d2',by:'guard'}, d3:{o:'d3',by:'near'}, d4:{o:'d4',by:'use',t:'OPEN THE ARMORY'}, d5:{o:'d5',by:'use'}, d6:{o:'d6',by:'r1'}, d7:{o:'d7',by:'r1'}, d8:{o:'d8',by:'boss'}, d9:{o:'d9',by:'none'}},
 E:{guard:{on:'enter:guard',seal:['d1','d2'],w:[{z:[[0,8],[1,3]],at:'spread'},{z:[[0,4],[1,2]],at:'vents:v1,v2',left:3},{mb:[['jug',1]],at:'door:d1',left:4}],flag:'guard',scrap:300,say:'guard2'},
    hall:{on:'enter:hall',w:[{z:[[0,5]],at:[[1500,1400],[1600,1430],[1700,1400],[1800,1430],[1900,1400]],as:'patrol'}]},
    arm:{on:'case:arm',seal:['d4'],w:[{z:[[2,1]],at:'rise'},{z:[[0,4]],at:'drop',dt:2}],flag:'arm',scrap:500}},
 H:{r1:{o:'cons-1',at:[1560,930],n:'REACTOR 1',T:[20,20,20],seal:['d3'],need:'guard',rush:{mix:{0:6,1:3},gap:.8,at:'vents:v3,v4,v5,v6'},half:{mb:[['?',1],['?',1]],at:'spread'},go:'r1go',mid:'r1mid',done:'r1done',scrap:400}},
 C:{lab:{z:'lab',at:[[860,1120],[890,1120],[830,1120],[860,1150]]}},
 J:[{t:'GET PAST THE GUARD ROOM',at:'door:d1',till:'guard'},{t:'START REACTOR 1',at:'r1',till:'r1'},{t:'GO THROUGH THE LABORATORY',at:'door:d6',till:'enter:lab'},{t:'MEET THE GENERAL',at:'parade',till:'boss'},{t:'TO THE LIFT',at:'lift',till:'enter:lift'},{t:'RUN',till:'out'}],
 F:{1:{o:'file-1'},2:{o:'file-2'}}, V:{arm:{o:'case-1',gun:19,e:'arm'}},
 S:[{on:'any:',k:'start',dt:1.5},{on:'enter:guard',k:'guard'},{on:'enter:hall',k:'hall'},{on:'near:1560,930,170&!r1',k:'r1near'},{on:'enter:lift',k:'lift'}],
 A:[{on:'enter:lift',do:['shake:.4','open:d9']}],
 B:{testboss:{z:'parade',on:'enter:parade',seal:['d7','d8'],flag:'boss'}},
 X:{on:'enter:road',way:[[1600,400],[1700,600],[2000,600],[2100,300],[1900,180],[1640,180]],T:60,shut:['d9'],fall:[{at:[1850,600],r:46,s:.2},{at:[2060,420],r:46,s:.5}],crumble:[{r:[1560,480,1760,660],s:.45}],run:{gap:3,max:4},say:[[.2,'esc1'],[.6,'esc3']],flag:'out',done:'last'},
 end:'out'}`;
const js = () => `BIMF[27]=${JSON.stringify(map())};RAID['builtin-throat']=${plan};`;
module.exports = { map, plan, js, rooms, doors };
if (require.main === module) { const f = process.argv[2]; if (!f) { console.log('node tools/gen/raid-test-map.js OUT.json'); process.exit(1) } require('fs').writeFileSync(f, JSON.stringify(map(), null, 1)); console.log(f, map().walls.length + ' walls') }
