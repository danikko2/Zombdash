// tools/gen/section4-junction.js — Last Stop Junction (map 20), the whole map file, written from the layout below (the owner, Dec 23, 2026: "like a railroad junction station … in the
// woods. So there's roads that come to it, but it's really you're just on the map in the railroad section with a bunch of different spots where train cars could switch … buildings for
// where they load all the train cars and stuff and sort them. And that's going to be the end map for this section."). The main line comes out of the woods in the west, passes the station
// and swings away to the north-east; the south line joins it with a wye; between them a yard of seven tracks fans out of one throat and closes again; an engine terminal with a turntable
// and its roundhouse, a freight house with two tracks through it, and up the east side the industry lead with the grain elevator and the lumber yard.
//   node tools/build.js && node tools/gen/section4-junction.js [--check] [--plan out.png] [--dry]      writes src/maps/junction.json (a second run: "nothing to do")
//   then: node tools/check-map.js src/maps/junction.json
// Order: how tracks are laid (poses, arcs, curves), the tracks, roads and ground, buildings, trains, what stands about, the woods, the ways in for zombies. The models and the painter of the
// tracks: src/js/world/s4-junction.js, s4-junction-2.js.
'use strict';
const fs = require('fs'), path = require('path'), { city, game } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/junction.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 104, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-junction', name: 'Last Stop Junction', width: TW, height: TH_, ground: 'needles', lighting: { time: 'morning', amount: 0.46 }, layers: LAYERS, created: '2026-12-23T07:00:00.000Z', updated: '2026-12-23T12:00:00.000Z',
  description: 'Deep in the pines, where the lines meet: a railroad town that is only railroad. Freight trains were taken apart here, their cars sorted onto a fan of tracks and put together again. The last shift stopped in the middle of it: strings of cars where they were let go, a train at the platform that never left, a wreck on the south line nobody cleared.',
  playerStart: { x: 1150, y: 770 }, zombieSpawns: { points: [] }
});
const SPAWN = [];
const { rnd } = C, R1 = v => Math.round(v * 10) / 10;
let G_ = null; const gm = () => G_ || (G_ = require('../lib/headless').loadGame({ html: path.join(__dirname, '../../index.html'), expose: ['cmPolyIn', 'cmRead', 'jncSwitches'] }));   // the built game, for what only it knows

// ================= laying track =================
// A pose is a place and a heading (0 east, 90 south). A track grows from a pose: line(length), arc(radius, degrees; + turns right), to(pose) by a smooth curve. Then P is its points, 10 px apart.
const D = Math.PI / 180, pose = (x, y, deg) => ({ x, y, a: deg * D }), step = (p, l) => ({ x: p.x + Math.cos(p.a) * l, y: p.y + Math.sin(p.a) * l, a: p.a }), flip = p => ({ x: p.x, y: p.y, a: p.a + Math.PI });
class Track {
  constructor(p) { this.P = [[p.x, p.y]]; this.e = { ...p }; }
  line(l) { const n = Math.max(1, Math.round(l / 10)); for (let i = 1; i <= n; i++) { const q = step(this.e, l * i / n); this.P.push([q.x, q.y]); } this.e = step(this.e, l); return this; }
  arc(R, deg) { const t = deg * D, n = Math.max(2, Math.round(Math.abs(t) * R / 10)), s = Math.sign(t), p = this.e, cx = p.x - Math.sin(p.a) * R * s, cy = p.y + Math.cos(p.a) * R * s; for (let i = 1; i <= n; i++) { const a = p.a + t * i / n; this.P.push([cx + Math.sin(a) * R * s, cy - Math.cos(a) * R * s]); } this.e = { x: this.P.at(-1)[0], y: this.P.at(-1)[1], a: p.a + t }; return this; }
  to(B, ka = .42, kb = ka) { const p = this.e, d = Math.hypot(B.x - p.x, B.y - p.y), n = Math.max(4, Math.round(d / 10)), q = step(p, d * ka), r = step(B, -d * kb), f = (t, a, b, c, e) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; }; for (let i = 1; i <= n; i++) this.P.push([f(i / n, p.x, q.x, r.x, B.x), f(i / n, p.y, q.y, r.y, B.y)]); this.e = { ...B }; return this; }
}
const track = p => new Track(p), lenOf = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
// the pose s px along a line; the nearest place on it to a point
function at(P, s) { let run = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (run + l >= s || i === P.length - 1) { const t = l ? Math.min(1, Math.max(0, (s - run) / l)) : 0, h = j => { const p = P[Math.max(0, j - 1)], q = P[Math.min(P.length - 1, j + 1)]; return Math.atan2(q[1] - p[1], q[0] - p[0]); }, a0 = h(i - 1); let a1 = h(i); while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: a0 + (a1 - a0) * t }; } run += l; } }
function near(P, x, y) { let best = null, run = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (l * l))), qx = a[0] + dx * t, qy = a[1] + dy * t, d = Math.hypot(x - qx, y - qy); if (!best || d < best.d) best = { d, s: run + l * t, x: qx, y: qy }; run += l; } return best; }
const T = {}, ST = {}, on = (k, x, y) => at(T[k], near(T[k], x, y).s), part = (P, s0, s1) => { const Q = [], n = Math.max(2, Math.round((s1 - s0) / 10)); for (let i = 0; i <= n; i++) { const q = at(P, s0 + (s1 - s0) * i / n); Q.push([q.x, q.y]); } return Q; };
// a track goes into T; what of its ends runs on top of tracks laid before it (the trunk of a fan) is cut away, so that it starts at its own switch
const lay = (n, P, st = 'yard', cut = []) => { P = P.P || P; const lies = p => cut.some(k => near(T[k], p[0], p[1]).d < .7); let a = 0, b = P.length - 1; if (cut.length) { while (a < b && lies(P[a + 1])) a++; while (b > a && lies(P[b - 1])) b--; } T[n] = P.slice(a, b + 1); ST[n] = st; return T[n]; };

// ---------- the main line: two tracks out of the west, past the station's platform, away to the north-east ----------
const YM = 834, GM = 84, XC = 1640, RM = 3857;
lay('m1', track(pose(-40, YM + 100, -7)).to(pose(700, YM, 0), .4).line(XC - 700).arc(RM, -39), 'main');
lay('m2', track(pose(-40, YM + 104 + GM, -7)).to(pose(700, YM + GM, 0), .4).line(XC - 700).arc(RM + GM, -39), 'main');
// ---------- the yard: a lead from the main line to the throat (WT), an axis that bends round to the north, three tracks either side of it, the far throat, back to the main line ----------
const HW = 13, HE = -38, LY = 2440, R0 = LY / ((HW - HE) * D), WT = pose(985, 1500, HW), axis = track(WT).arc(R0, HE - HW), AX = axis.P, ET = axis.e;
const ym = (u, v) => { const p = at(AX, u); return [p.x + Math.sin(p.a) * v, p.y - Math.cos(p.a) * v]; };   // u px along the axis, v px north of it
{ const p = on('m2', 590, YM + GM); lay('lead', track(p).to(WT, .50, .40).P.concat(AX.slice(1), track({ ...ET }).to(on('m2', 3760, 360), .42).P.slice(1)), 'yard'); }
const OFF = { y1: 460, y2: 295, y3: 130, y5: -130, y6: -295, y7: -460 }, FAN = { t: 42, R: 285, w: { y1: 60, y2: 60, y3: 60, y5: 150, y6: 150, y7: 150 }, e: { y1: 150, y2: 150, y3: 150, y5: 60, y6: 60, y7: 60 } };
const fan = (v, u0) => { const { t, R } = FAN, h = R * (1 - Math.cos(t * D)), g = Math.abs(v), s = Math.sign(v), a = g < 2 * h ? Math.acos(1 - g / 2 / R) / D : t, q = track(pose(0, 0, 0)).line(u0).arc(R, -a * s), run = (g - 2 * h) / Math.sin(t * D); if (run > 0) q.line(run); return q.arc(R, a * s).P.map(p => [p[0], -p[1]]); };
for (const k of ['y1', 'y2', 'y3', 'y7', 'y6', 'y5']) { const v = OFF[k], a = fan(v, FAN.w[k]), b = fan(v, FAN.e[k]).map(p => [LY - p[0], p[1]]).reverse(), P = a.slice(); for (let u = a.at(-1)[0] + 10; u < b[0][0] - 4; u += 10) P.push([u, v]); lay(k, P.concat(b).map(p => ym(...p)), k === 'y7' || k === 'y1' ? 'rust' : 'yard', ['lead', 'y1', 'y7'].filter(q => q !== k && T[q])); }
// ---------- the south line: in from the bottom, a wye: its west leg to the main line, its east leg to the yard's throat ----------
{ const J = pose(560, 1960, -90); lay('s', track(pose(470, H + 40, -84)).to(pose(560, 2750, -90), .4).line(790).line(430).to(flip(on('m2', 70, 1010)), .5, .42), 'main'); lay('wye', track(J).line(40).to(on('lead', 945, 1492), .56, .46), 'yard'); }
// (torn up under the wreck: what is left of it south of there is a track of its own, over the creek to the woods)
{ const P = T.s, a = near(P, 541, 2992).s, b = near(P, 560, 2724).s, L = lenOf(P); T.s2 = part(P, 0, a); ST.s2 = 'main'; T.s = part(P, b, L); }
// ---------- engines: from the south line round to the turntable, on from it to the freight house; seven stalls ----------
const TT = { x: 1300, y: 2620, R: 162 }, RH = { a0: -154, n: 7, st: 128 / 7, r0: 330, r1: 625, end: [512, 512, 512, 486, 512, 512, 400] }, FH = { x: 2300, y: 2220, w: 1000, h: 590 }, F1 = 2433, F2 = 2629, TR = { w: 66, z: 20, run: 150 }, FW = FH.x - TR.run, FE = FH.x + FH.w + TR.run;   // FW, FE: where the freight house's two tracks begin to sink into their trenches
lay('e1', track(flip(on('s', 560, 2230))).line(20).arc(330, -90).to(pose(TT.x - TT.R - 6, TT.y, 0), .4), 'yard');
lay('e2', track(pose(TT.x + TT.R + 6, TT.y, 0)).to(pose(FW - 20, F2, 0), .45).line(20), 'yard');
for (let i = 0; i < RH.n; i++) { const a = RH.a0 + RH.st * (i + .5), p = { x: TT.x + Math.cos(a * D) * (TT.R + 6), y: TT.y + Math.sin(a * D) * (TT.R + 6), a: a * D }; lay('r' + (i + 1), track(p).line(RH.end[i] - TT.R - 6), i === 0 || i === 6 ? 'rust' : 'yard'); }   // (they end short of the back wall: a way along it)
lay('f1', track(at(T.y7, near(T.y7, ...ym(520, -330)).s)).to(pose(FW - 20, F1, 0), .46, .34).line(20), 'yard');
// ---------- out of the freight house, under the gantry crane, off to the east; the industry lead up the east side with its loading track ----------
lay('x', track(pose(FE, F2, 0)).line(180).to(pose(W + 40, F2 + 70, 9), .4), 'yard');
lay('il', track(on('x', FE + 110, F2)).arc(300, -90).to(pose(3850, 1500, -94), .4).to(on('m2', 4010, 150), .5, .34), 'yard');
lay('f2', track(pose(FE, F1, 0)).line(20).to(on('il', 3860, 2150), .56, .5), 'yard');
{ const s0 = near(T.il, 3850, 1930).s, s1 = near(T.il, 3830, 760).s, P = []; for (let s = s0 + 230; s <= s1 - 230; s += 10) { const q = at(T.il, s); P.push([q.x + Math.sin(q.a) * 96, q.y - Math.cos(q.a) * 96]); } lay('g', track(at(T.il, s0)).to(at(P, 0), .46).P.concat(P.slice(1), track(at(P, lenOf(P))).to(at(T.il, s1), .46).P.slice(1)), 'rust'); }
// ---------- a siding north of the main line, two crossovers between its tracks ----------
{ const s0 = near(T.m1, 2370, 760).s, s1 = near(T.m1, 2930, 640).s, P = []; for (let s = s0; s <= s1; s += 10) { const q = at(T.m1, s); P.push([q.x + Math.sin(q.a) * 116, q.y - Math.cos(q.a) * 116]); } lay('n', track(on('m1', 2070, 810)).to(at(P, 0), .46).P.concat(P.slice(1), track(at(P, lenOf(P))).to(on('m1', 3220, 540), .46).P.slice(1)), 'rust'); }
lay('c1', track(on('m1', 2150, 800)).to(on('m2', 2450, 830), .46), 'yard'); lay('c2', track(on('m2', 3130, 680)).to(on('m1', 3390, 450), .46), 'yard');

// ================= where everything is =================
// buildings and yards as boxes [x, y, w, h, name] (each built further down); the woods as outlines; the creek
const BL = {
  station: [800, 470, 520, 210, 'STATION'], platform: [640, 680, 960, 122, 'PLATFORM'], lot: [600, 236, 700, 190, 'WORKERS LOT'], cabin: [165, 610, 160, 130, 'SIGNAL CABIN'], tower: [888, 1168, 99, 74, 'TOWER'], office: [1085, 1086, 330, 160, 'YARD OFFICE'],
  freight: [FH.x, FH.y, FH.w, FH.h, 'FREIGHT HOUSE'], docks: [2300, 2830, 1000, 230, 'TRUCK COURT'], elevator: [3480, 1560, 214, 210, 'GRAIN ELEVATOR'], lumber: [3330, 1010, 350, 400, 'LUMBER RAMP'], boxes: [3400, 2700, 600, 270, 'CONTAINERS'], pen: [2400, 430, 420, 170, 'CATTLE PEN'],
  coal: [1745, 2550, 110, 142, 'COALING TOWER'], sand: [1669, 2520, 70, 56, 'SAND'], water: [855, 2640, 90, 90, 'WATER'], fuel: [1320, 2800, 480, 104, 'FUEL TANKS'], stores: [760, 1640, 760, 300, 'TIES RAILS WHEELS'], camp: [60, 1760, 420, 760, 'WRECK CREW CAMP']
};
const CREEK = [[-50, 2850], [200, 2920], [420, 3030], [620, 3085], [900, 3105], [1250, 3190], [1520, 3345]];
const WOODS = {
  nw: [[-60, -60], [352, -60], [368, 120], [378, 290], [330, 420], [240, 500], [96, 540], [58, 660], [44, 790], [-60, 806]],
  n: [[506, -60], [520, 60], [544, 150], [630, 196], [900, 180], [1180, 172], [1380, 220], [1430, 370], [1580, 510], [1780, 560], [1960, 540], [2110, 440], [2240, 330], [2420, 280], [2700, 240], [2950, 236], [3180, 250], [3390, 190], [3580, 60], [3680, -60]],
  ne: [[4160, 330], [4050, 430], [3995, 600], [3965, 900], [3968, 1300], [3985, 1600], [3988, 1850], [4014, 1920], [4160, 1930]],
  e: [[4160, 2092], [4030, 2106], [3988, 2200], [3992, 2400], [4014, 2530], [4160, 2548]],
  e2: [[4160, 2800], [4064, 2806], [4046, 2900], [4066, 3006], [4160, 3012]],
  s: [[4160, 3182], [3700, 3186], [3200, 3228], [2700, 3228], [2300, 3174], [2130, 3110], [1980, 3088], [1800, 3130], [1690, 3230], [1640, 3390], [4160, 3390]],
  w: [[-60, 1732], [22, 1750], [46, 1900], [34, 2200], [56, 2480], [40, 2700], [-60, 2740]],
  sw: [[-60, 2902], [60, 2928], [180, 2966], [300, 3022], [392, 3076], [428, 3140], [420, 3390], [-60, 3390]],
  wye: [[-60, 1132], [60, 1140], [176, 1180], [262, 1256], [280, 1350], [226, 1446], [120, 1506], [-60, 1536]],
  sb: [[590, 3312], [760, 3300], [1010, 3296], [1050, 3222], [1190, 3246], [1330, 3284], [1440, 3338], [1470, 3390], [580, 3390]],
  mid: [[2560, 1990], [2700, 1936], [2900, 1836], [3060, 1706], [3150, 1570], [3240, 1520], [3330, 1620], [3362, 1790], [3290, 1930], [3000, 1996], [2720, 2020]]
};

// ================= roads and ground =================
C.zone('gr');
const put = (kind, P, o) => { const it = { id: o.id || C.id + kind + (put.n = (put.n || 0) + 1), kind, points: P.map(p => [R1(p[0]), R1(p[1])]) }; delete o.id; Object.assign(it, o); C.M.paths.push(it); return it; };
const ROAD = {
  a: { w: 108, P: [[430, -40], [450, 200], [560, 390], [560, 560], [440, 700], [390, 850], [385, 1000], [415, 1190], [350, 1430], [190, 1580], [-40, 1640]] },
  b: { w: 112, P: [[W + 40, 2010], [3800, 2030], [3400, 2036], [3000, 2070], [2600, 2085], [2290, 2126], [2080, 2290], [2010, 2560], [2050, 2860], [2260, 3060], [2700, 3130], [3200, 3130], [3700, 3090], [W + 40, 3090]] }
};
for (const k in ROAD) { ROAD[k].L = smooth(ROAD[k].P, false); put('jncroad', ROAD[k].P, { id: 'road-' + k, width: ROAD[k].w, order: 4 }); }
// what the yard stands on: ballast under the fan, cinders round the engines, gravel where trucks load
const hull = (L, d) => { const Q = []; for (const [k, s0, s1, side] of L) { const P = part(T[k], s0 < 0 ? lenOf(T[k]) + s0 : s0, s1 <= 0 ? lenOf(T[k]) + s1 : s1); for (let i = 0; i < P.length; i += 9) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; Q.push([P[i][0] - (b[1] - a[1]) / l * side * d, P[i][1] + (b[0] - a[0]) / l * side * d]); } } return Q; };
put('jncpatch', hull([['y1', 0, 0, -1]], 70).concat(hull([['y7', 0, 0, 1]], 78).reverse()), { id: 'gr-yard', options: { s: 'ballast', e: 26 }, order: 1 });
// the tracks themselves
for (const k in T) { const P = T[k], L = lenOf(P), S = [0, 14, 34]; for (let s = 90; s < L - 60; s += 62) S.push(s); S.push(L - 34, L - 14, L); put('jnctrack', S.filter((s, i) => s >= 0 && (!i || s > S[i - 1])).map(s => { const q = at(P, s); return [q.x, q.y]; }), { id: 'tr-' + k, options: { st: ST[k] }, order: 10 }); }

// ================= the freight house =================
// The long shed where the cars are loaded and sorted: two tracks through it in trenches, so that car floors and platforms are level; the shipping office and the repair shop in its north
// corners; along the north wall the belt with its bins, five truck doors in the south wall
C.zone('fh');
C.building('fh', { style: 'plank', inner: 'wall', rooms: { office: [FH.x, FH.y, 230, 180, 'office'], north: [FH.x + 230, FH.y, 560, 180, 'deck'], shop: [FH.x + 790, FH.y, 210, 180, 'shop'], hall: [FH.x, FH.y + 180, FH.w, FH.h - 180, 'deck'] },
  looks: { deck: ['plank', '#7f6547'], office: ['plank', '#8a6d4c'], shop: ['concrete', '#87837a'] },
  open: [['office', 'e', 60, 48, 'sdoor'], ['office', 'e', 126, 54, 'window'], ['office', 'n', 70, 48, 'sdoor'], ['office', 'w', 90, 60, 'window'], ['shop', 'w', 70, 54, 'sdoor'], ['shop', 'n', 34, 48, 'sdoor'], ['shop', 'e', 90, 60, 'window'],
    ['north', 'n', 62, 92, 'rollup'], ['north', 'n', -62, 92, 'rollup'], ['north', 'n', 200, 54, 'window'], ['north', 'n', 280, 54, 'window'], ['north', 'n', 360, 54, 'window'],
    ['hall', 'w', F1 - FH.y - 180, 86, 'rollup'], ['hall', 'w', F2 - FH.y - 180, 86, 'rollup'], ['hall', 'w', 131, 50, 'window'], ['hall', 'w', -70, 48, 'sdoor'], ['hall', 'e', F1 - FH.y - 180, 86, 'rollup'], ['hall', 'e', F2 - FH.y - 180, 86, 'rollup'], ['hall', 'e', 131, 50, 'window'], ['hall', 'e', -70, 48, 'sdoor'],
    ['hall', 's', 100, 90, 'dockshut'], ['hall', 's', 290, 90, 'rollup'], ['hall', 's', 480, 90, 'dockshut'], ['hall', 's', 670, 90, 'rollup'], ['hall', 's', 860, 90, 'dockshut']],
  roofs: [[FH.x, FH.y, FH.w, FH.h, { v: 'flat', h: 140, s: 'metal', rs: 'seam', mc: '#5f5955', ph: 4, pi: 3, b: 'fh', logo: 'PINE HOLLOW', logo2: 'FREIGHT HOUSE' }]] });
// (the sorting platform and the hall are one room: the wall along the platform's edge stands only behind the office and the shop)
{ const i = C.M.walls.findIndex(w => w.x < FH.x + 5 && w.w > FH.w - 5 && Math.abs(w.y - (FH.y + 177)) < 1); if (i < 0) throw new Error('the wall between the sorting platform and the tracks was not found'); const w = C.M.walls[i], a = FH.x + 233, b = FH.x + 787; C.M.walls.splice(i, 1, { ...w, w: a - w.x }, { ...w, id: w.id + 'b', x: b, w: w.x + w.w - b }); }
for (const y of [F1, F2]) C.area('jnctrench', FW, y - TR.w / 2, FE - FW, TR.w, { options: { z: TR.z, w: TR.run, e: TR.run } });
for (const x of [2540, 2740, 2940, 3140]) for (const y of [2486, 2590]) C.prop('jncpost', x, y);
for (const [x, y] of [[2640, 2330], [2960, 2330], [2420, 2540], [2640, 2540], [2860, 2540], [3080, 2540], [2520, 2745], [2780, 2745], [3040, 2745], [3230, 2660]]) C.prop('highbay', x, y);
for (let i = 0; i < 4; i++) C.prop('jncbin', 2650 + i * 87 + 32, FH.y + 86, { text: ['ZOMBVILLE|ALL STOPS', 'DEADWAY|HOLD 3 DAYS', 'BOG VALLEY|LIVE', 'NOWHERE|NO RETURN'][i], color: ['#2f4f4b', '#7b2f26', '#2f4666', '#2c2a2e'][i], var: [.2, .5, .7, .9][i] });
for (const x of [2725, 2880]) C.prop('conveyor', x, FH.y + 24);
C.fit('fh.office', [['s', 'deskpc', 70], ['w', 'fcab3', 34], ['w', 'bookshelf', 148], ['s', 'fcab3', 150], ['c', 'chair', [84, 122], { rot: 180, slide: 20 }], ['s', 'fcab3', 178]]);
C.prop('craftbench', FH.x + 918, FH.y + 28);
C.fit('fh.shop', [['s', 'gascyl', 130], ['s', 'barrel', 60, { gap: 5 }]]);
// what waits along the platforms (never where a car stands on both sides of the middle one)
for (const [k, x, y, q] of [['jncsacks', 2495, 2804, { var: .9 }], ['pbox', 2664, 2800], ['pbox', 2706, 2800], ['jncsacks', 2875, 2804, { var: .5 }], ['crate', 3044, 2800], ['crate', 3074, 2800], ['barrel', 3098, 2800],
  ['jncscale', 2562, 2392], ['jnchand', 2470, 2492, { var: .7 }], ['forklift', 2640, 2556], ['jnchand', 3108, 2396, { var: .2 }], ['jncsacks', 3212, 2560, { var: .3 }], ['barrel', 3252, 2500], ['barrel', 3272, 2508], ['pallet', 2350, 2520], ['crate', 2352, 2584]]) C.prop(k, x, y, q);

// ================= the station =================
// Ticket office, waiting room, baggage room; the canopy over the platform hangs on its south wall
C.zone('st');
C.building('st', { style: 'siding', color: '#c0a96f', inner: 'wall', rooms: { ticket: [800, 470, 130, 210, 'wood'], waiting: [930, 470, 230, 210, 'wait'], baggage: [1160, 470, 160, 210, 'wood'] }, looks: { wait: ['check', '#b9ad8e', '#7d8a74'], wood: ['plank', '#80664a'] },
  open: [['ticket', 's', 42, 48, 'sdoor'], ['ticket', 'e', 164, 48, 'sdoor'], ['ticket', 'e', 76, 64, 'window'], ['ticket', 'w', 70, 50, 'window'], ['ticket', 'n', 70, 50, 'window'], ['ticket', 's', 100, 40, 'window'],
    ['waiting', 's', 115, 70, 'sdoor2'], ['waiting', 's', 44, 46, 'window'], ['waiting', 's', -44, 46, 'window'], ['waiting', 'n', 115, 70, 'sdoor2'], ['waiting', 'n', 40, 46, 'window'], ['waiting', 'n', -40, 46, 'window'],
    ['baggage', 's', 84, 78, 'rollup', '#6f7d6a'], ['baggage', 'w', 164, 48, 'sdoor'], ['baggage', 'e', 120, 50, 'window']],
  roofs: [[800, 470, 520, 210, { c: 'red', s: 'cream', p: 46, b: 'st' }]] });
C.area('jncplat', ...BL.platform.slice(0, 4));
C.prop('jnccanopy', 750, 683, { var: .6, text: 'LAST STOP JUNCTION' });
C.fit('st.ticket', [['w', 'fcab3', 26], ['n', 'deskpc', 56], ['w', 'bookshelf', 128], ['e', 'fcab3', 26]]);
C.fit('st.waiting', [['c', 'jncstove', [24, 34]], ['w', 'bench3', 118, { slide: 30 }], ['e', 'bench3', 40], ['e', 'bench3', 104], ['c', 'jncbags', [114, 132], { var: .1, slide: 12 }]]);
C.prop('jnctrains', 1002, 474, { text: 'DEPARTURES|CANCELED' });
C.prop('craftbench', 1240, 500);
C.fit('st.baggage', [['e', 'jncbags', 60, { var: .3 }], ['e', 'jncbags', 176, { var: .6 }]]);
// the platform: what people left on it when the train did not go
for (const [k, x, y, q] of [['jncname', 1470, 698, { text: 'LAST STOP JUNCTION' }], ['jncclock', 700, 730], ['bench3', 900, 712], ['bench3', 1146, 712], ['jncwagon', 1330, 717, { var: .85 }], ['jncbags', 966, 716, { var: .4 }], ['jncbags', 1590, 722, { var: .6 }], ['jncbags', 1444, 728, { var: .1 }], ['jncbags', 776, 716, { var: .9 }], ['lampost', 658, 700], ['lampost', 1378, 700]]) C.prop(k, x, y, q);

// ================= the yard office and the signal cabin =================
C.zone('yo');
C.building('yo', { style: 'siding', color: '#a3a08f', inner: 'wall', rooms: { desk: [1085, 1086, 150, 160, 'lino'], crew: [1235, 1086, 180, 160, 'wood'] }, looks: { lino: ['check', '#a8a18c', '#94907e'], wood: ['plank', '#80664a'] },
  open: [['desk', 's', 48, 50, 'sdoor'], ['desk', 'w', 60, 50, 'window'], ['desk', 'e', 112, 48, 'sdoor'], ['desk', 's', 112, 46, 'window'], ['desk', 'n', 76, 50, 'window'], ['crew', 's', 128, 50, 'sdoor'], ['crew', 'n', 48, 48, 'sdoor'], ['crew', 'e', 70, 50, 'window'], ['crew', 's', 52, 46, 'window']],
  roofs: [[1085, 1086, 330, 160, { c: 'black', s: 'white', p: 40, b: 'yo' }]] });
C.fit('yo.desk', [['n', 'deskpc', 60], ['w', 'fcab3', 130], ['e', 'fcab3', 34]]);
C.fit('yo.crew', [['e', 'bunk', 26, { var: .1 }], ['e', 'bunk', 71, { var: .8 }], ['w', 'lockerx', 40], ['n', 'jncstove', 92]]);
C.zone('sc');
C.building('sc', { style: 'siding', color: '#93a184', inner: 'wall', rooms: { cabin: [165, 610, 170, 130, 'wood'] }, looks: { wood: ['plank', '#80664a'] },
  open: [['cabin', 's', 126, 50, 'sdoor'], ['cabin', 'e', 40, 48, 'sdoor'], ['cabin', 's', 50, 60, 'window'], ['cabin', 'n', 60, 50, 'window'], ['cabin', 'n', 126, 50, 'window'], ['cabin', 'w', 60, 50, 'window']], roofs: [[165, 610, 170, 130, { c: 'green', s: 'white', p: 44, b: 'sc' }]] });
C.fit('sc.cabin', [['n', 'jnclevers', 70, { var: .5 }], ['w', 'jncstove', 100]]);

// ================= the engine terminal =================
// The turntable with Old Number 3 on it, half way round to stall 6; the roundhouse: a drop table in stall 2, the switcher over its pit in stall 3, the way through to the bench in 4, an engine in 5,
// the machine shop in 7
C.zone('rh');
const rad = (deg, r) => [TT.x + Math.cos(deg * D) * r, TT.y + Math.sin(deg * D) * r], stall = i => RH.a0 + RH.st * (i + .5), sector = (r0, r1, a0 = RH.a0, a1 = RH.a0 + RH.n * RH.st) => { const Q = []; for (let i = 0; i <= 14; i++) Q.push(rad(a0 + (a1 - a0) * i / 14, r1)); for (let i = 14; i >= 0; i--) Q.push(rad(a0 + (a1 - a0) * i / 14, r0)); return Q; };
const back = (kind, deg, r, o = {}) => { const { turn = 0, ...q } = o, [x, y] = rad(deg, r); return C.prop(kind, x, y, { rot: R1(((deg + 90 + turn) % 360 + 360) % 360) || undefined, ...q }); };   // a piece with its back to the back wall
put('jncpatch', sector(RH.r0 - 24, RH.r1 - 4), { id: 'gr-shop', sharp: true, options: { s: 'shop', e: 1 }, order: 6 });
C.prop('jnctable', TT.x, TT.y, { rot: R1(360 + stall(5)) });
C.prop('jncrh', TT.x, TT.y);
// the boxes under its roof: rows of the sector, 46 px high
{ const I = gm().cmPolyIn, P = sector(RH.r0 - 4, RH.r1 + 4), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), n = Math.round((y1 - y0) / 46), h = (y1 - y0) / n; for (let j = 0; j < n; j++) { const ym_ = y0 + h * (j + .5); let a = null; for (let x = TT.x - 640; x <= TT.x + 648; x += 8) { const on = x < TT.x + 640 && I(P, x, ym_); if (on && a === null) a = x; else if (!on && a !== null) { if (x - a > 44) C.feature('roof', a - 4, Math.round(y0 + h * j), x - a, Math.ceil(h), { h: 140, s: 'brick', b: 'rh' }); a = null; } } } }
for (const i of [0, 1, 2, 4, 5]) back('jncstop', stall(i), RH.end[i] + 6, { turn: 180 });
back('jncstop', stall(3), RH.end[3] + 6, { turn: 180 });
back('jncdrop', stall(1), 420, { turn: 90 }); back('jncinsp', stall(2), 404, { turn: 90 });
for (let i = 0; i < RH.n; i++) back('highbay', stall(i), i % 2 ? 430 : 520);
C.prop('craftbench', TT.x, TT.y - RH.r1 + 39);
back('lathe', stall(6) - 1, 574); back('drillpress', stall(6) + 7.2, 578); back('grinder', stall(5) - 5, 584); back('anvil', stall(6) - 3, 488, { turn: 200 }); back('gascyl', stall(5) + 3, 588); back('jncaxle', stall(0) - 3, 470, { turn: 90 }); back('jncaxle', stall(0) + 2, 452, { turn: 90 }); back('barrel', stall(0) + 7.8, 600); back('barrel', stall(0) + 6, 600); back('crate', stall(1) - 6, 590); back('jncsacks', stall(4) + 5, 566, { var: .5 }); back('gchest', stall(2) + 3.6, 588); back('gbench', stall(2) - 4, 578);

// ================= the trains =================
// A car stands on its track s px along it, turned as the track runs there. cut('y3', 420, [['jncbox', {…}], -120, …]): a string of cars from there on, 9 px between couplers, a negative number a gap
const CARL = { jncbox: 264, jncreef: 264, jncstock: 264, jnctank: 236, jnchop: 228, jncgrain: 256, jncgon: 268, jncflat: 280, jncdeck: 280, jncwell: 300, jnccab: 190, jnccoach: 330, jncloco: 316, jncopen: 300, jncbag: 300, jnccrane: 250, jncsteam: 204, jncswit: 212 }, CAR = [];
const stand = (P, s, kind, o = {}) => { const p = at(P, s), d = 27, { back, turn = 0, ...q } = o, a = p.a + (back ? Math.PI : 0) + turn * D, r = ((a / D) % 360 + 360) % 360; CAR.push({ P, s, kind, x: p.x, y: p.y, a, v: o.var }); return C.prop(kind, p.x - Math.sin(a) * d, p.y + Math.cos(a) * d, { rot: Math.round(r * 10) / 10 || undefined, ...q }); };
const cut = (k, s0, L) => { let s = s0; for (const e of L) { if (typeof e === 'number') { s -= e; continue; } const [kind, o] = e, l = CARL[kind]; stand(T[k], s + l / 2, kind, o); s += l + 17; } return s; };
const RED = '#74382b', YEL = '#8a6a2c', BLU = '#35506a', GRN = '#40584a', GRY = '#5d5a57', ORA = '#8a4a2a', WHT = '#b9b2a0', BLK = '#2c2b30';
const N_ = { dc: 'DEADWAY CENTRAL', zn: 'ZOMBVILLE & NOWHERE', sf: 'SLOW FREIGHT', ph: 'PINE HOLLOW', me: 'MIDNIGHT & EASTERN', bv: 'BOG VALLEY', oo: 'OOZE CO', gc: 'GOLDEN CHAFF', sl: 'SLEET LINE' }, tx = (n, no) => (N_[n] + '|' + no).slice(0, 24), car = (kind, n, no, color, v) => [kind, { text: n ? tx(n, no) : undefined, color, var: v }];
C.zone('tn');
// the train at the platform: an engine with its lamps still on, the baggage car people were loading through, two coaches that rolled apart
cut('m1', near(T.m1, 510, 836).s, [car('jnccoach', 'me', 1024, '#3f5145'), -104, car('jnccoach', 'me', 1031, '#5e2f2a'), -100, car('jncbag', 'me', 18, '#3f5145'), car('jncloco', 'dc', 707, '#2f4f4b', .1)]);
// the yard, track by track (u: how far along the yard's axis the first car stands)
const row = (k, u, L) => cut(k, near(T[k], ...ym(u, OFF[k])).s, L);
row('y1', 716, [car('jncbox', 'dc', 41207, RED, .1), car('jncbox', 'zn', 7731, BLU, .55), -112, car('jncreef', 'sl', 8804, '#b9a24a', .1)]);
row('y2', 560, [car('jnctank', 'oo', 5113, BLK, .1), car('jnctank', 'oo', 5120, '#c4c0b2', .1), -118, car('jnchop', 'ph', 6620, GRY, .1), car('jnchop', 'ph', 6644, RED, .5)]);
row('y3', 540, [car('jncgrain', 'gc', 9034, WHT), car('jncgrain', 'gc', 9041, '#5f7480'), -116, car('jncopen', 'dc', 55010, RED, .1), car('jncbox', 'sf', 22118, YEL, .8)]);
row('y5', 610, [car('jncstock', 'bv', 306, '#6b4a34', .1), car('jncbox', 'zn', 7702, ORA, .1), -114, car('jncdeck', 'ph', 512, RED, .1), car('jncwell', '', '', '#8a3a2e', .8)]);
row('y6', 760, [car('jncgon', 'sf', 3044, RED, .7), -112, car('jncreef', 'sl', 8817, '#c2bfb2', .1), car('jnchop', 'ph', 6702, BLK, .9)]);
row('y7', 740, [car('jncbox', 'zn', 7718, GRN, .1), car('jncflat', 'ph', 503, BLK, .4), -118, car('jnccab', 'dc', 'X-13', '#8a2f26')]);
// at the pen, under the elevator, at the lumber ramp, under the gantry crane
cut('n', near(T.n, 2420, 640).s, [car('jncstock', 'bv', 311, RED, .8), -106, car('jncstock', 'bv', 318, '#6b4a34', .1)]);
cut('g', near(T.g, 3754, 1716).s, [car('jncgrain', 'gc', 9058, '#8a6a2c'), -104, car('jncflat', 'ph', 507, RED, .1)]);
cut('x', near(T.x, 3752, 2634).s, [car('jncwell', '', '', '#35506a', .2)]);
// on the south line: the wreck crew's crane, its boom out over the first tank car, and their tool car
cut('s', near(T.s, 560, 2706).s, [['jnccrane', { text: tx('dc', 'HOOK 2'), color: '#a63a2c', var: .7, back: 1 }]]);
cut('s', near(T.s, 560, 2222).s, [car('jncbox', 'dc', 'X-40', '#8a6a2c', .8)]);
// engines: Number 3 on the table, the switcher over the pit, Number 5 cold in its stall
{ const a = stall(5), u = k => [TT.x + Math.cos(a * D) * k, TT.y + Math.sin(a * D) * k]; stand([u(-160), u(160)], 160, 'jncsteam', { text: 'PINE HOLLOW|3', color: '#27493c', var: .1 }); stand(T.r3, 361 - TT.R - 6, 'jncswit', { text: tx('dc', 14), color: '#8a5a24', var: .8, back: 1 }); stand(T.r5, 366 - TT.R - 6, 'jncsteam', { text: 'PINE HOLLOW|5', color: '#5e2a2a', var: .9, back: 1 }); }
// in the freight house: the floors of the cars level with the platforms
const I1 = [[FW, F1], [FE, F1]], I2 = [[FW, F2], [FE, F2]], ins = (P, x, kind, o) => stand(P, x - FW + CARL[kind] / 2, kind, o);
ins(I1, 2425, ...car('jncbox', 'dc', 41309, BLU, .1)); ins(I1, 2800, ...car('jncopen', 'dc', 55023, GRN, .1)); ins(I2, 2440, ...car('jncopen', 'dc', 55017, RED, .1)); ins(I2, 2868, ...car('jncreef', 'sl', 8841, '#7a4a2c', .1));

// ================= what stands about =================
// How far a place is from tracks, roads, buildings, cars; for what the script places by itself
const RB = Object.entries(BL).filter(([n]) => !/lot|docks|lumber|boxes|pen|stores|camp|platform|fuel/.test(n)).map(([, b]) => b);
const offTrack = (x, y) => Math.min(...Object.values(T).map(P => near(P, x, y).d)), offRoad = (x, y) => Math.min(...Object.values(ROAD).map(r => near(r.L, x, y).d - r.w / 2)), offBox = (x, y) => Math.min(...RB.map(b => Math.hypot(Math.max(b[0] - x, 0, x - b[0] - b[2]), Math.max(b[1] - y, 0, y - b[1] - b[3]))));
const offCar = (x, y) => Math.min(...CAR.map(c => { const dx = x - c.x, dy = y - c.y, u = Math.abs(dx * Math.cos(c.a) + dy * Math.sin(c.a)) - CARL[c.kind] / 2, t = Math.abs(-dx * Math.sin(c.a) + dy * Math.cos(c.a)) - 27; return Math.hypot(Math.max(0, u), Math.max(0, t)); }));
// a stand at every switch, on the side its branch goes unless something is there
C.zone('sw');
for (const q of SW(C.done())) { let done = 0; for (const [sd, d] of [[q.side, 47], [-q.side, 47], [q.side, 54], [-q.side, 54]]) { const x = q.x - Math.sin(q.a) * sd * d, y = q.y + Math.cos(q.a) * sd * d; if (offRoad(x, y) < 14 || offCar(x, y) < 14 || offBox(x, y) < 26) continue; if (Object.values(T).some(P => near(P, x, y).d < 34)) continue; C.prop('jncsw', x, y + 7, { var: rnd('sw', q.branch, q.main, Math.round(q.x)) < .5 ? .2 : .8 }); done = 1; break; } if (!done) C.notes.push('no room for a stand at the switch ' + q.main + ' / ' + q.branch); }
C.zone('sg');
C.prop('jncsbr', 2600, 757, { rot: 345, var: .5 });
for (const [x, y, v] of [[548, 1010, .1], [120, 846, .5], [1660, 1010, .9], [3480, 610, .2], [3000, 772, .8], [640, 1700, .1], [2130, 2724, .4], [3700, 2120, .7]]) C.prop('jncsig', x, y, { var: v });
for (const [x, y] of [[690, 1330], [3700, 1900]]) C.prop('jnchut', x, y);
C.prop('jncret', ...(p => [p.x, p.y, { rot: R1(p.a / D) }])(at(T.lead, near(T.lead, 806, 1130).s))); C.prop('jncret', ...(p => [p.x, p.y, { rot: R1(p.a / D) }])(at(T.lead, near(T.lead, 838, 1300).s)));
// lamps: tarred poles with a sodium lamp, a light tower at each end of the yard; every sixth pole dead, one failing
for (const [x, y, rot, v] of [[806, 1000, 0, .3], [1484, 1012, 0, .5], [2010, 1004, 0, .2], [2580, 906, 0, .78], [3010, 1052, 0, .4], [3330, 1190, 0, .5], [1130, 1640, 0, .9], [1856, 2136, 0, .3], [2424, 2010, 180, .5], [1010, 2720, 0, .2], [1526, 2766, 180, .4], [2210, 2336, 0, .6], [3420, 2530, 0, .3], [3490, 2130, 0, .92], [3600, 900, 270, .4], [280, 1090, 0, .75], [640, 2130, 270, .3], [3480, 2000, 180, .5], [2700, 3050, 180, .4], [2210, 2920, 0, .5]]) C.prop(v > .85 ? 'jnclampx' : v > .7 ? 'jnclampf' : 'jnclamp', x, y, { rot: rot || undefined });
C.prop('jncmast', 758, 1296); C.prop('jncmast', 3240, 1330);
C.prop('jnctower', 950, 1242, { text: 'PINE HOLLOW YARD' });

// ================= the crew's last stand, between the office and the throat of the yard =================
C.zone('ls');
put('jncpatch', [[870, 1040], [1440, 1040], [1470, 1250], [1330, 1370], [1180, 1452], [940, 1440], [880, 1300]], { id: 'gr-office', options: { s: 'cinder', e: 22 }, order: 0 });
for (const [x, y, rot, v] of [[930, 1372, 12, .1], [1072, 1396, 0, .3], [1210, 1376, 340, .5]]) C.prop('jncbarr', x, y, { rot: rot || undefined, var: v });
for (const [k, x, y, q] of [['firebarrel', 1050, 1300], ['ammo', 1106, 1346], ['crate', 1012, 1352], ['fuel', 1138, 1346], ['folding', 0, 0]].filter(e => e[1])) C.prop(k, x, y, q);

// ================= ties, rails and wheels: what the section gang works from =================
C.zone('ty');
put('jncpatch', [[640, 1640], [900, 1610], [1140, 1610], [1420, 1830], [1400, 1900], [1130, 1930], [860, 2060], [690, 2180], [636, 2100]], { id: 'gr-stores', options: { s: 'cinder', e: 24 }, order: 0 });
for (const [x, y, v, rot] of [[880, 1712, .9], [880, 1862, .5], [1046, 1712, .7], [1046, 1862, .2], [1206, 1790, .95]]) C.prop('jncties', x, y, { var: v, rot });
for (const [x, y] of [[712, 1770], [712, 2082]]) C.prop('jncrails', x, y, { rot: 270 });
for (let i = 0; i < 5; i++) C.prop('jncaxle', 1290 + i * 27, 1880);
C.prop('jnctruck', 1500, 1960, { var: .2 }); C.prop('jnchand', 960, 1790, { var: .2 });

// ================= the engine terminal's yard: coal, sand, water, oil =================
C.zone('en');
put('jncpatch', [[640, 2470], [900, 2480], [1080, 2440], [1150, 2380], [1450, 2380], [1540, 2450], [1960, 2470], [1960, 2780], [1840, 2940], [1300, 2960], [1000, 2800], [760, 2760], [660, 2620]], { id: 'gr-engines', options: { s: 'cinder', e: 26 }, order: 0 });
C.prop('jnccoal', 1800, 2621); C.prop('jncsand', 1704, 2576); C.prop('jncwater', 900, 2640, { rot: 180, text: 'PINE HOLLOW' });
C.prop('jncfuel', 1430, 2900, { text: 'DIESEL' }); C.prop('jncfuel', 1706, 2900, { text: 'MORE DIESEL' }); C.prop('jncpump', 1452, 2730); C.prop('jncpump', 1600, 2730);
for (const [k, x, y, q] of [['barrel', 1310, 2866], ['barrel', 1308, 2886], ['barrel', 1292, 2878], ['jncaxle', 1120, 2830, { rot: 80 }], ['jnctruck', 1040, 2850, { rot: 20, var: .8 }]]) C.prop(k, x, y, q);

// ================= the loading places on the east side =================
C.zone('ld');
put('jncpatch', [[3380, 1480], [3700, 1450], [3720, 1900], [3560, 1960], [3400, 1900]], { id: 'gr-elevator', options: { s: 'gravel', e: 22 }, order: 0 });
C.prop('jncelev', 3594, 1770, { text: 'GOLDEN|CHAFF', color: '#8c5a44' });
for (const [k, x, y, q] of [['jncsacks', 3562, 1820, { var: .9 }], ['jncsacks', 3620, 1820, { var: .5 }], ['jnchand', 3500, 1850, { var: .1 }]]) C.prop(k, x, y, q);
put('jncpatch', [[3340, 1000], [3560, 980], [3690, 1010], [3700, 1420], [3560, 1450], [3360, 1430], [3310, 1200]], { id: 'gr-lumber', options: { s: 'dirt', e: 24 }, order: 0 });
C.prop('jnclogs', 3448, 1090, { var: .8 }); C.prop('jncloader', 3454, 1226); C.prop('jnclogs', 3448, 1402, { var: .1 }); C.prop('jncskid', 3642, 1180, { rot: 90 });
for (const [k, x, y, q] of [['log', 3580, 1330, { rot: 30 }], ['log', 3600, 1392, { rot: 350 }]]) C.prop(k, x, y, q);
// the pen: two gates, the chute up to the stock car
put('jncpatch', [[2400, 400], [2720, 390], [2740, 500], [2620, 560], [2420, 590]], { id: 'gr-pen', options: { s: 'mud', e: 20 }, order: 0 });
for (const P of [[[2444, 592], [2444, 530]], [[2444, 424], [2444, 404], [2572, 404]], [[2676, 404], [2712, 404], [2712, 522]], [[2444, 592], [2526, 572]], [[2574, 560], [2676, 534], [2712, 522]]]) C.path('woodfence', P, { sharp: true });
C.prop('jncchute', 2550, 570); C.prop('jnctrough', 2640, 452); C.prop('hay', 2486, 452); C.prop('hay', 2664, 500, { rot: 90 });
// containers under and beside the gantry crane
put('jncpatch', [[3400, 2690], [3700, 2700], [4060, 2740], [4050, 2990], [3700, 3020], [3390, 3010]], { id: 'gr-boxes', options: { s: 'gravel', e: 20 }, order: 0 });
C.prop('jncgantry', 3870, 2722, { var: .5, color: '#2f5f7a' });
for (const [x, y, v, c] of [[3510, 2790, .6, '#a0702a'], [3466, 2964, .7, '#35506a'], [3656, 2964, .2, '#5d6a4a'], [3795, 2790, .2, '#8a3a2e']]) C.prop('jnccont', x, y, { var: v, color: c });

// ================= trucks, pickups, the bus =================
C.zone('tk');
put('jncpatch', [[2290, 2800], [3310, 2800], [3320, 3080], [2300, 3080]], { id: 'gr-docks', options: { s: 'gravel', e: 18 }, order: 0 });
for (const [x, c] of [[2400, '#c8c4b8'], [2780, '#7a3a2e'], [3160, '#4a6a7a']]) C.car('trailer', x, 2934, 90, { color: c });
C.car('cab', 2530, 3010, 60, { color: '#7a3a2e' });
for (const [k, x, y, q] of [['pallet', 2670, 2850], ['jncsacks', 2890, 2866, { var: .3 }], ['barrel', 3050, 2846], ['barrel', 3070, 2850], ['cone', 2480, 2960], ['cone', 2690, 2990]]) C.prop(k, x, y, q);
put('jncpatch', [[540, 246], [700, 214], [1290, 214], [1330, 300], [1300, 446], [900, 440], [640, 470], [560, 440]], { id: 'gr-lot', options: { s: 'gravel', e: 20 }, order: 0 });
for (const [k, x, y, rot, c] of [['pickup', 668, 284, 90, '#7a3a2e'], ['pickup', 726, 280, 270, '#5a6a58'], ['suv', 784, 282, 90, '#3f4a5c'], ['pickup', 934, 280, 90, '#8a7a4a'], ['van', 992, 282, 270, '#a8a294'], ['pickup', 1158, 280, 90, '#4a5a7a'], ['sedan', 1214, 278, 90, '#6a6460'], ['pickup', 700, 438, 0, '#8a4a2e'], ['hatch', 1268, 280, 90, '#4f5f4a']]) C.car(k, x, y, rot, { color: c, ...(rnd('dm', x) < .4 ? { damaged: true } : {}) });
C.prop('bstop', 672, 560); C.prop('parksign', 1090, 236, { text: 'EMPLOYEES|ONLY. RUN.' }); C.prop('can3', 600, 566); C.prop('lotlight', 868, 300);
C.prop('signboard', 616, 222, { text: 'LAST STOP JUNCTION' });

// ================= the wreck on the south line, the crew that came to clear it =================
C.zone('wr');
put('jncpatch', [[430, 2700], [560, 2660], [820, 2640], [900, 2740], [860, 2900], [700, 3000], [470, 3010], [400, 2860]], { id: 'gr-burnt', options: { s: 'burnt', e: 34 }, order: 2 });
put('jncpatch', [[560, 2770], [700, 2740], [780, 2800], [720, 2890], [600, 2900]], { id: 'gr-foam', options: { s: 'foam', e: 30 }, order: 3 });
for (const [x, y, rot, v, t] of [[724, 2724, 12, .05, 'OOZE CO|5177'], [610, 2876, 330, .95, 'OOZE CO|5150']]) C.prop('jnctankx', x, y, { rot, var: v, text: t });
for (const [k, x, y, q] of [['jnctank', 380, 2826, { rot: 292, text: 'OOZE CO|5164', color: '#c4c0b2', var: .95 }], ['jnctruck', 688, 2960, { rot: 40, var: .8 }], ['jnctruck', 862, 2806, { rot: 110, var: .2 }], ['jncaxle', 605, 2764], ['jncaxle', 634, 2747, { rot: 80 }], ['jnctorn', 577, 2924, { rot: 277, var: .2 }], ['jnctorn', 534, 2802, { rot: 90, var: .05 }], ['jncfoam', 680, 2800], ['jncfoam', 664, 2772, { var: .7, solid: true, shape: { type: 'poly', points: [[-76, -72], [-59, -72], [36, -50], [36, -27], [12, -34], [-78, 18]] } }], ['jncfoam', 752, 2776, { var: .4 }]]) C.prop(k, x, y, q);
C.zone('cp');
put('jncpatch', [[90, 1740], [440, 1700], [500, 1760], [500, 2560], [380, 2640], [120, 2560], [70, 2200]], { id: 'gr-camp', options: { s: 'dirt', e: 30 }, order: 0 });
for (const [k, x, y, q] of [['mtent', 160, 1880], ['mtent', 160, 2030], ['cmdtable', 330, 1890], ['firebarrel', 320, 2050], ['cot', 231, 1874], ['gen3', 150, 2260], ['floodlight', 380, 2440, { rot: 0 }], ['floodlight', 150, 2440], ['jncties', 210, 2360, { var: .3 }], ['jncaxle', 300, 2300, { rot: 70 }], ['crate', 420, 1780], ['crate', 446, 1784], ['fuel', 200, 2270], ['jnchut', 440, 2610], ['cooler', 372, 2010], ['bench3b', 330, 2100], ['pallet', 250, 2180], ['barrel', 104, 2320], ['barrel', 124, 2326], ['cone', 492, 2722], ['cone', 494, 2640], ['pbarr', 470, 2360], ['cardsign', 440, 2240, { text: 'LINE CLOSED|SO ARE WE' }]]) C.prop(k, x, y, q);

// ================= the creek, its bridges, the roads' crossings =================
C.zone('ck');
put('jnccreek', CREEK, { id: 'creek', width: 64, order: 2 });
C.area('jncspan', 472, 3004, 118, 116, { options: { s: 'track' } }); C.area('jncspan', 908, 3060, 100, 118, { options: { s: 'foot' } }); C.prop('jncfrail', 906, 3178); C.prop('jncfrail', 1010, 3178);
put('jncroad', [[1100, 2860], [1000, 2960], [958, 3060], [958, 3180], [860, 3230], [640, 3224], [520, 3200]], { id: 'path-creek', width: 40, options: { s: 'path' }, order: 3 });
for (const [k, x, y, rot] of [['rrxing', 332, 806, 0], ['rrxing2', 486, 1182, 0], ['rrxing', 3932, 1950, 90], ['rrxing', 3790, 2086, 270], ['rrxing', 2006, 2320, 0], ['rrxing2', 2090, 2712, 0]]) C.prop(k, x, y, { rot: rot || undefined });
// the telegraph along the main line, its wires
{ const P = []; for (const x of [90, 420, 1690, 2020, 2330, 3040, 3360]) { const m = on('m1', x, near(T.m1, x, 800).y || 800), y = near(T.m1, x, x < 700 ? 900 : 834 - Math.max(0, x - 1640) * .12).y; void m; P.push([x, Math.round(y - (x > 3000 && x < 3300 ? 150 : 74))]); } for (const [x, y] of P) C.prop('tpole', x, y); for (const [a, b] of [[0, 1], [2, 3], [3, 4], [5, 6]]) C.path('powerline', [P[a], P[b]], { sharp: true, options: { h: 118, n: '2' } }); }

// ================= the woods =================
C.zone('wd');
for (const n in WOODS) put('jncwoods', WOODS[n], { id: 'woods-' + n, options: { e: 18 }, order: 1 });
// a crooked grid of trees in each outline, brush along its edge where people can see it
{ const BUSH = [], I = gm().cmPolyIn, edge = (P, x, y) => near(P.concat([P[0]]), x, y).d, K = ['spruce', 'pine', 'fpine', 'spruce', 'pine_g', 'fpine', 'pine']; let n = 0; for (const w in WOODS) { const P = smooth(WOODS[w], true), X_ = P.map(p => p[0]), Y = P.map(p => p[1]), G = 88; for (let y = Math.min(...Y); y < Math.max(...Y) + G; y += G * .8) for (let x = Math.min(...X_); x < Math.max(...X_) + G; x += G) { const u = x + (rnd('tx', w, x, y) - .5) * G * .72, v = y + (rnd('ty', w, x, y) - .5) * G * .56; if (u < 6 || u > W - 6 || v < 44 || v > H - 3 || !I(P, u, v) || edge(P, u, v) < 16) continue; const k = K[Math.floor(rnd('tk', w, x, y) * K.length)]; C.prop(k, Math.round(u), Math.round(v), { solid: false, var: Math.round(rnd('tv', w, x, y) * 100) / 100 }); n++; }
    const L = lenOf(P); for (let s = 40; s < L; s += 118) { const q = at(P, s + rnd('bs', w, s) * 60), nx = -Math.sin(q.a), ny = Math.cos(q.a), sg = I(P, q.x + nx * 14, q.y + ny * 14) ? 1 : -1, x = q.x + nx * sg * 24, y = q.y + ny * sg * 24; if (x < 30 || x > W - 30 || y < 60 || y > H - 20 || offRoad(x, y) < 30 || BUSH.some(b => Math.hypot(b[0] - x, b[1] - y) < 52)) continue; BUSH.push([x, y]); C.prop('jncbrush', Math.round(x), Math.round(y), { var: Math.round(rnd('bv', w, s) * 100) / 100 }); } } console.log('trees in the woods: ' + n); }
// single pines in the open, solid
for (const [k, x, y] of [['pine_g', 1640, 640], ['spruce', 1780, 690], ['pine', 1930, 640], ['spruce', 2060, 700], ['pine', 2180, 560], ['pine_g', 2300, 470], ['spruce', 2860, 400], ['pine', 3010, 380], ['spruce', 3260, 330], ['pine', 640, 1180], ['spruce', 680, 1440], ['pine_g', 500, 1560], ['spruce', 300, 1700], ['pine', 460, 1690], ['pine_g', 1100, 3010], ['spruce', 1240, 3080], ['pine', 1330, 3040], ['spruce', 1480, 3160], ['pine', 1560, 3060], ['pine_g', 1700, 3060], ['spruce', 720, 3180], ['pine', 830, 3150], ['pine', 1950, 2160], ['pine', 3300, 800], ['spruce', 3180, 760], ['pine_g', 3600, 740], ['pine', 3420, 2160], ['spruce', 3560, 2240], ['pine_g', 3660, 2300], ['spruce', 3920, 2360], ['pine', 3940, 2140]]) { if (offTrack(x, y) < 58 || offRoad(x, y) < 20 || offBox(x, y) < 40) { C.notes.push('a pine too near something: ' + x + ',' + y); continue; } C.prop(k, x, y, { var: Math.round(rnd('sp', x, y) * 100) / 100 }); }

// ================= the rest of the rooms =================
C.fit('fh.office', [['n', 'chalkb', 146, { on: 1 }]]);
C.fit('st.waiting', [['n', 'can3', 196], ['c', 'jncbags', [176, 74], { var: .85, slide: 12 }], ['w', 'bench3', 70, { slide: 16 }]]);
C.fit('st.ticket', [['c', 'chair', [60, 62], { rot: 180, slide: 20 }]]);
C.fit('yo.crew', [['e', 'lockerx', 124]]);
C.fit('yo.desk', [['c', 'chair', [58, 66], { rot: 180, slide: 16 }]]);
C.fit('sc.cabin', [['e', 'chair', 104, { slide: 20 }]]);
C.zone('rh');
back('gascyl', stall(1) + 4, 590); back('barrel', stall(4) - 6, 594); back('barrel', stall(4) - 4.2, 594); back('jnchand', stall(1) + 1, 566, { var: .8 }); back('crate', stall(6) - 7, 540); back('jncaxle', stall(6) + 4, 440, { turn: 60 }); back('toolbox', stall(3) - 9.2, 586);

// ================= on the ground: what the years, the shift and the last night left =================
C.zone('gd');
{ const PTS = SW(C.done()).flatMap(q => [[q.x, q.y], [(q.x + q.frog[0]) / 2, (q.y + q.frog[1]) / 2], q.frog]), D_ = (k, x, y, q = {}) => C.decal(k, Math.round(x), Math.round(y), q), rot = (...a) => Math.round(rnd('rt', ...a) * 360), V_ = (...a) => Math.round(rnd('vr', ...a) * 100) / 100;
  // oil where engines and cars stood, along the tracks
  for (const [k, n] of [['m1', 5], ['m2', 6], ['lead', 9], ['e1', 4], ['e2', 5], ['f1', 3], ['x', 3], ['il', 6], ['s', 4]]) { const L = lenOf(T[k]); for (let i = 0; i < n; i++) { const q = at(T[k], L * (i + .3 + rnd('ol', k, i) * .4) / n); D_(rnd('ok', k, i) < .5 ? 'oil' : 'stain', q.x, q.y, { rot: rot('o', k, i) }); } }
  // puddles in the low places, fallen needles and twigs under the trees, moss and flowers by the woods
  for (const [x, y] of [[470, 470], [360, 1330], [1700, 700], [2240, 1010], [3360, 1180], [3540, 1920], [2080, 2820], [2300, 2170], [3380, 3060], [3000, 3100], [1040, 2720], [1880, 2760], [690, 2420], [420, 2140], [240, 2700], [1500, 600], [3060, 930], [2560, 1240], [1880, 1540], [2030, 1740], [900, 1580], [1180, 3010]]) { const a = V_('pa', x) * 3.1, r = 20 + V_('ps', x) * 20, El = (k, d) => Array.from({ length: 9 }, (_, i) => { const t = i / 9 * 2 * Math.PI, q = r * (1 + (rnd('pq', x, y, i) - .5) * .3) + d, u = Math.cos(t) * q * k, v = Math.sin(t) * q * .62; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) * .7 + v * Math.cos(a)]; }); put('jncpatch', El(1.5, 9), { id: 'pud-m' + x + '-' + y, options: { s: 'mud', e: 9 }, order: 5 }); put('jncpatch', El(1.4, 0), { id: 'pud-' + x + '-' + y, options: { s: 'wet', e: 5 }, order: 6 }); }
  for (const n in WOODS) { const P = smooth(WOODS[n], true), L = lenOf(P); for (let s = 60; s < L; s += 210) { const q = at(P, s + rnd('lv', n, s) * 120), x = q.x + (rnd('lx', n, s) - .5) * 150, y = q.y + (rnd('ly', n, s) - .5) * 130; if (x < 30 || y < 40 || x > W - 30 || y > H - 30 || offTrack(x, y) < 56 || offRoad(x, y) < 6 || offBox(x, y) < 20) continue; const u = rnd('lk', n, s); D_(u < .34 ? 'twigs' : u < .62 ? 'leaves' : u < .8 ? 'wildflowers' : 'moss', x, y, { rot: rot('l', n, s) }); } }
  // wheels: where trucks turned, where a car slid off the road
  for (const [x, y, r] of [[2520, 2960, 100], [2920, 2990, 80], [3340, 3020, 10], [900, 350, 5], [1120, 392, 0], [600, 330, 20], [3480, 1880, 95]]) D_('tiremarks', x, y, { rot: r });
  for (const [x, y, r] of [[470, 620, 250], [2060, 2470, 85]]) D_('skid', x, y, { rot: r });
  // the last stand at the office; the platform; the yard; the wreck
  for (const [k, x, y, q] of [['bullets', 1010, 1330], ['bullets', 1096, 1362], ['bullets', 1190, 1340], ['bullets', 1262, 1066], ['blood', 1040, 1420], ['blood', 1160, 1420], ['bloodpool', 1236, 1410], ['bloodtrail', 1150, 1452, { rot: 30 }], ['deadz', 980, 1424, { var: .1 }], ['deadz', 1100, 1438, { var: .5 }], ['deadz', 1260, 1404, { var: .3 }], ['deadz', 1180, 1002, { var: .7 }], ['bloodspray', 1206, 1430], ['bloodsmear', 1112, 1268],
    ['clothes', 880, 748], ['clothes', 1230, 752], ['teddy', 1012, 764], ['duffel', 1420, 762], ['backpack', 742, 768], ['paper', 1080, 740], ['paper', 1190, 770], ['blanket', 810, 766], ['bloodtrail', 902, 806, { rot: 90 }], ['blood', 960, 844], ['bloodcrawl', 1370, 850, { rot: 80 }], ['litter', 0, 0],
    ['bloodpool', 1836, 1492], ['blood', 2240, 1450], ['bloodtrail', 2300, 1470, { rot: 340 }], ['deadz', 2060, 1310, { var: .2 }], ['bloodsmear', 2470, 1650, { rot: 340 }], ['blood', 1980, 1920], ['zarm', 2010, 1936], ['bloodpool', 2720, 1390], ['deadz', 2640, 1560, { var: .8 }], ['bloodfoot', 1760, 1540, { rot: 85 }], ['bloodfoot', 2880, 1330, { rot: 300 }],
    ['scorch', 640, 2860], ['scorch', 674, 2810], ['scorch', 540, 2910], ['scorchround', 700, 2930], ['ash', 460, 2920], ['ash', 800, 2850], ['debris', 580, 2790], ['debris', 760, 2880], ['boards', 850, 2930], ['oilsheen', 560, 2990], ['oilsheen', 860, 2760], ['blood', 380, 2540], ['bloodtrail', 340, 2470, { rot: 110 }], ['blood', 246, 1960], ['paper', 350, 1930], ['paper', 300, 1910], ['clipb', 372, 1906], ['cans', 290, 2090], ['bodybag', 100, 2150, { rot: 90 }], ['bodybag', 130, 2160, { rot: 90 }],
    ['paper', 2360, 2300], ['paper', 2440, 2340], ['clipb', 2570, 2360], ['blood', 2700, 2540], ['bloodtrail', 2760, 2700, { rot: 200 }], ['bloodpool', 2620, 2730], ['deadz', 2330, 2720, { var: .4 }], ['debris', 3180, 2520], ['bloodsmear', 3000, 2350, { rot: 10 }], ['bloodfoot', 2830, 2520, { rot: 90 }], ['trashpile', 2210, 2800], ['bloodspray', 2960, 2830], ['blood', 2620, 2900],
    ['blood', 1240, 2330], ['bloodtrail', 1180, 2300, { rot: 60 }], ['deadz', 1520, 2180, { var: .6 }], ['stain', 1650, 2280], ['stain', 1720, 2330], ['debris', 1010, 2360], ['blood', 1450, 2760], ['bones', 2520, 480], ['bones', 2620, 520], ['stain', 2560, 470], ['cans', 1340, 330], ['hubcap', 1080, 352], ['glass', 880, 340], ['blood', 1052, 330], ['bloodtrail', 1010, 380, { rot: 100 }], ['paper', 1030, 560], ['paper', 1100, 600], ['blood', 1180, 1180], ['cards', 0, 0], ['blood', 3560, 1840], ['bloodfoot', 3600, 1880, { rot: 40 }], ['blood', 3560, 2860], ['debris', 3420, 2880], ['deadz', 3640, 2870, { var: .9 }]].filter(e => e[1])) { let u = x, v = y; if (/^blood|^dead|^z(arm|leg)/.test(k)) for (const w of PTS) { const d = Math.hypot(u - w[0], v - w[1]) || 1; if (d < 92) { u = w[0] + (u - w[0]) / d * 96; v = w[1] + (v - w[1]) / d * 96; } } D_(k, u, v, { rot: rot(k, x, y), ...(q || {}) }); }   // (nothing red on the points of a switch: its target has to read)
}

// ================= light and air =================
C.zone('fx');
for (const [k, x, y, o] of [['smoke', 650, 2830], ['smoke', 566, 2890], ['fire', 672, 2806, { glow: 1 }], ['fire', 520, 2914, { glow: 1 }], ['crows', 2300, 600], ['crows', 1500, 3060], ['crows', 3300, 2380], ['crows', 900, 1900], ['litter', 1050, 330], ['litter', 1900, 1480], ['litter', 2700, 2960]]) C.fx(k, x, y, o ? { options: o } : {});
C.area('jncmist', 0, 0, W, H, { options: { s: 1 } }); C.area('jncmist', 0, 2760, 1700, 560, { options: { s: 1.6 } }); C.area('jncmist', 1300, 60, 2300, 620, { options: { s: 1.3 } });
// lamps in the rooms
for (const [x, y] of [[865, 560], [1045, 570], [1240, 590], [1160, 1166], [1330, 1166], [250, 680], [2415, 2310], [3195, 2310]]) C.fx('softlight', x, y, { scale: 1.7, color: '#ffe0b0', options: { k: 'on' } });

// ================= where the dead come from =================
C.M.spawnPts = 0; delete C.M.spawnPts;
SPAWN.push(...[[448, 60], [430, 40], [40, 1628], [40, 1006], [44, 916], [30, 1700], [70, 2620], [486, 3290], [540, 3270], [4060, 2010], [4060, 2050], [4060, 3090], [4060, 3130], [4040, 2726], [4040, 74], [3960, 62], [4056, 150], [3400, 250], [2560, 330], [1500, 520], [1340, 250], [3930, 700], [3930, 1250], [3930, 1720], [3930, 2240], [2020, 3040], [1740, 3092], [1160, 3090], [2480, 1990], [3350, 1500], [380, 480], [120, 580]]);
// and out of a few cars: beside a door that stands open
{ let n = 0; for (const c of CAR) if (n < 6 && (/jncbox|jncstock/.test(c.kind) && c.v >= .5 || c.kind === 'jncopen') && c.y > 1000 && !(c.y > 2300)) { SPAWN.push([Math.round(c.x - Math.sin(c.a) * 62), Math.round(c.y + Math.cos(c.a) * 62)]); n++; } }

// ================= the finished file =================
// what the map shows behind the menus: the turntable before the roundhouse
C.zone('mv').feature('menuview', 900, 2290, 800, 500);
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .34));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) { foul(); for (const n of C.check()) console.log('check: ' + n); }
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('junction.json: nothing to do'); else if (A.includes('--dry')) console.log('junction.json: would change'); else { fs.writeFileSync(FILE, t); console.log('junction.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
// the layout as a picture: tracks with their switches, cars, roads, woods, buildings by name (before anything is built on it)
function plan(out, k) {
  const S = new Sheet(W, H, k, '#4a4a30'), off = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
  S.poly(hull([['y1', 0, 0, -1]], 70).concat(hull([['y7', 0, 0, 1]], 78).reverse()), '#5e594f');
  for (const q in ROAD) { S.line(ROAD[q].L, ROAD[q].w, '#6e6455'); S.line(ROAD[q].L, ROAD[q].w - 20, '#7d715f'); }
  S.line(smooth(CREEK, false), 84, '#2f4a52'); S.line(smooth(CREEK, false), 60, '#3f6470');
  for (const q in WOODS) S.poly(smooth(WOODS[q], true), '#23331f'); for (const q in WOODS) { const P = WOODS[q], x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), I = gm().cmPolyIn; for (let y = y0; y < y1; y += 74) for (let x = x0; x < x1; x += 82) { const u = x + rnd('pt', x, y) * 50, v = y + rnd('pu', x, y) * 44; if (I(P, u, v)) S.disc(u, v, 30, rnd('pc', x, y) < .5 ? '#31492b' : '#2b4026'); } }
  for (const n of ['platform', 'lot', 'docks', 'lumber', 'boxes', 'pen', 'fuel', 'stores', 'camp']) { const b = BL[n]; S.rect(b[0], b[1], b[2], b[3], n === 'platform' ? '#b0a890' : '#6b5f48', n === 'platform' ? 1 : .55); }
  for (const n in T) S.line(T[n], 74, '#6b675f'); for (const n in T) S.line(T[n], 48, '#54402e'); for (const n in T) for (const d of [-13, 13]) S.line(off(T[n], d), 4, ST[n] === 'main' ? '#e4e8ee' : ST[n] === 'rust' ? '#a8714e' : '#c0bbb2');
  S.disc(TT.x, TT.y, TT.R + 12, '#8a867c'); S.disc(TT.x, TT.y, TT.R, '#4a463f'); S.rect(TT.x - TT.R, TT.y - 24, TT.R * 2, 48, '#7a5a3a');
  { const Q = []; for (let i = 0; i <= 14; i++) { const a = (RH.a0 + i * 64 / 7) * D; Q.push([TT.x + Math.cos(a) * RH.r1, TT.y + Math.sin(a) * RH.r1]); } for (let i = 14; i >= 0; i--) { const a = (RH.a0 + i * 64 / 7) * D; Q.push([TT.x + Math.cos(a) * RH.r0, TT.y + Math.sin(a) * RH.r0]); } S.poly(Q, '#8a4a3a', .6); for (let i = 0; i <= 7; i++) { const a = (RH.a0 + i * RH.st) * D; S.line([[TT.x + Math.cos(a) * RH.r0, TT.y + Math.sin(a) * RH.r0], [TT.x + Math.cos(a) * RH.r1, TT.y + Math.sin(a) * RH.r1]], 7, '#c88a6a'); } }
  for (const c of CAR) { const l = CARL[c.kind] / 2, u = [Math.cos(c.a), Math.sin(c.a)]; S.poly([[-l, -27], [l, -27], [l, 27], [-l, 27]].map(([p, t]) => [c.x + u[0] * p - u[1] * t, c.y + u[1] * p + u[0] * t]), /coach|bag|loco/.test(c.kind) ? '#3f6f9a' : /open|deck/.test(c.kind) ? '#d09a4a' : '#a8483a'); }
  for (const n of ['station', 'cabin', 'tower', 'office', 'elevator', 'coal', 'sand', 'water', 'freight']) { const b = BL[n]; S.rect(b[0], b[1], b[2], b[3], '#8a4a3a', n === 'freight' ? .55 : 1); }
  for (const s of SW()) S.disc(s.x, s.y, 17, '#ffd23a');
  for (const n in BL) { const b = BL[n]; S.text(b[0] + b[2] / 2, b[1] + b[3] / 2, b[4], 1, '#ffffff'); } S.text(TT.x, TT.y - 470, 'ROUNDHOUSE', 2, '#ffffff'); S.text(TT.x, TT.y + 60, 'TURNTABLE', 1, '#ffffff'); S.text(560, 2700, 'THE WRECK', 2, '#ffb0a0'); S.text(1900, 1500, 'SORTING YARD', 2, '#ffffff');
  S.save(out); console.log('plan: ' + out);
}
// the switches as the game finds them on the finished tracks
function SW(m = map) { const g = gm(); return g.jncSwitches(g.cmRead(JSON.stringify(m)).doc); }
// what a car stands on or in that it should not: another car, another track (its own switch apart)
function foul() {
  const R = CAR.map(c => { const l = CARL[c.kind] / 2 + 5, u = [Math.cos(c.a), Math.sin(c.a)]; return { c, P: [[-l, -28], [l, -28], [l, 28], [-l, 28]].map(([p, t]) => [c.x + u[0] * p - u[1] * t, c.y + u[1] * p + u[0] * t]), u, l }; });
  const sep = (A, B) => { for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], nx = b[1] - a[1], ny = a[0] - b[0]; let hi = -1e9, lo = 1e9; for (const p of P) hi = Math.max(hi, p[0] * nx + p[1] * ny); for (const q of Q) lo = Math.min(lo, q[0] * nx + q[1] * ny); if (lo >= hi) return true; } return false; };
  const nm = c => c.kind + ' at ' + Math.round(c.x) + ',' + Math.round(c.y); for (let i = 0; i < R.length; i++) { for (let j = i + 1; j < R.length; j++) if (!sep(R[i].P, R[j].P)) console.log('foul: ' + nm(R[i].c) + ' and ' + nm(R[j].c));
    const c = R[i].c, n = Object.keys(T).find(k => T[k] === c.P); for (const k in T) if (k !== n) { let m = 1e9; for (const p of T[k]) { const dx = p[0] - c.x, dy = p[1] - c.y, s = Math.abs(dx * R[i].u[0] + dy * R[i].u[1]), t = Math.abs(-dx * R[i].u[1] + dy * R[i].u[0]); if (s < R[i].l) m = Math.min(m, t); } if (m < 27 + 27 && !c.ok) console.log('foul: ' + nm(c) + ' is ' + Math.round(m) + ' px from the middle of track ' + k); } }
}
module.exports = { C, T, at, near, lenOf };
