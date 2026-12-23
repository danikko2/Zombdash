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
  id: 'builtin-junction', name: 'Last Stop Junction', width: TW, height: TH_, ground: 'needles', lighting: { time: 'morning', amount: 0.5 }, layers: LAYERS, created: '2026-12-23T07:00:00.000Z', updated: '2026-12-23T12:00:00.000Z',
  description: 'Deep in the pines, where the lines meet: a railroad town that is only railroad. Freight trains were taken apart here, their cars sorted onto a fan of tracks and put together again. The last shift stopped in the middle of it: strings of cars where they were let go, a train at the platform that never left, a wreck on the south line nobody cleared.',
  playerStart: { x: 1150, y: 770 }, zombieSpawns: { points: [] }
});
const { rnd } = C, R1 = v => Math.round(v * 10) / 10;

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
// ---------- engines: from the south line round to the turntable, on from it to the freight house; seven stalls ----------
const TT = { x: 1250, y: 2620, R: 162 }, RH = { a0: -154, n: 7, st: 128 / 7, r0: 330, r1: 625 }, FH = { x: 2300, y: 2380, w: 1000, h: 480 }, F1 = FH.y + 160, F2 = FH.y + 330;
lay('e1', track(flip(on('s', 560, 2230))).line(20).arc(330, -90).to(pose(TT.x - TT.R - 6, TT.y, 0), .4), 'yard');
lay('e2', track(pose(TT.x + TT.R + 6, TT.y, 0)).to(pose(FH.x - 170, F2, 0), .45).line(170), 'yard');
for (let i = 0; i < RH.n; i++) { const a = RH.a0 + RH.st * (i + .5), p = { x: TT.x + Math.cos(a * D) * (TT.R + 6), y: TT.y + Math.sin(a * D) * (TT.R + 6), a: a * D }; lay('r' + (i + 1), track(p).line(RH.r1 - 26 - TT.R - 6), i === 2 || i === 5 ? 'rust' : 'yard'); }
lay('f1', track(at(T.y7, near(T.y7, ...ym(520, -330)).s)).to(pose(FH.x - 60, F1, 0), .46, .34).line(60), 'yard');
// ---------- out of the freight house, under the gantry crane, off to the east; the industry lead up the east side with its loading track ----------
lay('x', track(pose(FH.x + FH.w, F2, 0)).line(260).to(pose(W + 40, F2 + 70, 9), .4), 'yard');
lay('f2', track(pose(FH.x + FH.w, F1, 0)).line(20).to(on('x', FH.x + FH.w + 300, F2), .48), 'yard');
lay('il', track(on('x', FH.x + FH.w + 235, F2)).arc(300, -90).to(pose(3850, 1500, -94), .4).to(on('m2', 4010, 150), .5, .34), 'yard');
{ const s0 = near(T.il, 3850, 2190).s, s1 = near(T.il, 3830, 1050).s, P = []; for (let s = s0 + 230; s <= s1 - 230; s += 10) { const q = at(T.il, s); P.push([q.x + Math.sin(q.a) * 96, q.y - Math.cos(q.a) * 96]); } lay('g', track(at(T.il, s0)).to(at(P, 0), .46).P.concat(P.slice(1), track(at(P, lenOf(P))).to(at(T.il, s1), .46).P.slice(1)), 'rust'); }
// ---------- a siding north of the main line, two crossovers between its tracks ----------
{ const s0 = near(T.m1, 1990, 800).s, s1 = near(T.m1, 2860, 650).s, P = []; for (let s = s0; s <= s1; s += 10) { const q = at(T.m1, s); P.push([q.x + Math.sin(q.a) * 116, q.y - Math.cos(q.a) * 116]); } lay('n', track(on('m1', 1690, YM)).to(at(P, 0), .46).P.concat(P.slice(1), track(at(P, lenOf(P))).to(on('m1', 3150, 560), .46).P.slice(1)), 'rust'); }
lay('c1', track(on('m1', 1700, YM)).to(on('m2', 2010, YM + GM), .46), 'yard'); lay('c2', track(on('m2', 3080, 700)).to(on('m1', 3340, 480), .46), 'yard');

// ================= roads and ground =================
C.zone('gr');
const put = (kind, P, o) => { const it = { id: o.id || C.id + kind + (put.n = (put.n || 0) + 1), kind, points: P.map(p => [R1(p[0]), R1(p[1])]) }; delete o.id; Object.assign(it, o); C.M.paths.push(it); return it; };
const ROAD = {
  a: { w: 108, P: [[430, -40], [450, 200], [560, 390], [560, 560], [440, 700], [390, 850], [385, 1000], [415, 1190], [350, 1430], [190, 1580], [-40, 1640]] },
  b: { w: 112, P: [[W + 40, 2055], [3800, 2075], [3400, 2110], [3000, 2180], [2600, 2200], [2280, 2230], [2075, 2370], [2010, 2600], [2060, 2860], [2300, 3000], [2700, 3035], [3200, 3010], [3700, 2985], [W + 40, 3010]] }
};
for (const k in ROAD) { ROAD[k].L = smooth(ROAD[k].P, false); put('jncroad', ROAD[k].P, { id: 'road-' + k, width: ROAD[k].w, order: 4 }); }
// what the yard stands on: ballast under the fan, cinders round the engines, gravel where trucks load
const hull = (L, d) => { const Q = []; for (const [k, s0, s1, side] of L) { const P = part(T[k], s0 < 0 ? lenOf(T[k]) + s0 : s0, s1 <= 0 ? lenOf(T[k]) + s1 : s1); for (let i = 0; i < P.length; i += 9) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; Q.push([P[i][0] - (b[1] - a[1]) / l * side * d, P[i][1] + (b[0] - a[0]) / l * side * d]); } } return Q; };
put('jncpatch', hull([['y1', 0, 0, -1]], 70).concat(hull([['y7', 0, 0, 1]], 78).reverse()), { id: 'gr-yard', options: { s: 'ballast', e: 26 }, order: 1 });
// the tracks themselves
for (const k in T) { const P = T[k], L = lenOf(P), S = [0, 14, 34]; for (let s = 90; s < L - 60; s += 62) S.push(s); S.push(L - 34, L - 14, L); put('jnctrack', S.filter((s, i) => s >= 0 && (!i || s > S[i - 1])).map(s => { const q = at(P, s); return [q.x, q.y]; }), { id: 'tr-' + k, options: { st: ST[k] }, order: 10 }); }

// ================= the trains =================
// A car stands on its track s px along it, turned as the track runs there. cut('y3', 420, [['jncbox', {…}], -120, …]): a string of cars from there on, 9 px between couplers, a negative number a gap
const CARL = { jncbox: 264, jncreef: 264, jncstock: 264, jnctank: 236, jnchop: 228, jncgrain: 256, jncgon: 268, jncflat: 280, jncdeck: 280, jncwell: 300, jnccab: 190, jnccoach: 330, jncloco: 316, jncopen: 300, jncbag: 300, jnccrane: 250, jncsteam: 270 }, CAR = [];
const stand = (P, s, kind, o = {}) => { const p = at(P, s), d = 27, { back, turn = 0, ...q } = o, a = p.a + (back ? Math.PI : 0) + turn * D, r = ((a / D) % 360 + 360) % 360; CAR.push({ P, s, kind, x: p.x, y: p.y, a }); return C.prop(kind, p.x - Math.sin(a) * d, p.y + Math.cos(a) * d, { rot: Math.round(r * 10) / 10 || undefined, ...q }); };
const cut = (k, s0, L) => { let s = s0; for (const e of L) { if (typeof e === 'number') { s -= e; continue; } const [kind, o] = e, l = CARL[kind]; stand(T[k], s + l / 2, kind, o); s += l + 17; } return s; };
const RED = '#74382b', YEL = '#8a6a2c', BLU = '#35506a', GRN = '#40584a', GRY = '#5d5a57', ORA = '#8a4a2a', WHT = '#b9b2a0', BLK = '#2c2b30';
const N_ = { dc: 'DEADWAY CENTRAL', zn: 'ZOMBVILLE & NOWHERE', sf: 'SLOW FREIGHT', ph: 'PINE HOLLOW', me: 'MIDNIGHT & EASTERN', bv: 'BOG VALLEY', oo: 'OOZE CO', gc: 'GOLDEN CHAFF', sl: 'SLEET LINE' }, tx = (n, no) => (N_[n] + '|' + no).slice(0, 24), car = (kind, n, no, color, v) => [kind, { text: n ? tx(n, no) : undefined, color, var: v }];
C.zone('tn');
// the train at the platform: an engine with its lamps still on, the baggage car people were loading through, two coaches that rolled apart
cut('m1', 648, [car('jnccoach', 'me', 1024, '#3f5145'), -104, car('jnccoach', 'me', 1031, '#5e2f2a'), car('jncbag', 'me', 18, '#3f5145'), car('jncloco', 'dc', 707, '#2f4f4b', .1)]);
// the yard, track by track
const yq = (k, u, v) => near(T[k], ...ym(u, v)).s;
cut('y1', yq('y1', 800, 460), [car('jncbox', 'dc', 41207, RED, .1), car('jncbox', 'zn', 7731, BLU, .55), -112, car('jncreef', 'sl', 8804, '#b9a24a', .1)]);
cut('y2', yq('y2', 600, 295), [car('jnctank', 'oo', 5113, BLK, .1), car('jnctank', 'oo', 5120, '#c4c0b2', .1), -118, car('jnchop', 'ph', 6620, GRY, .1), car('jnchop', 'ph', 6644, RED, .5), -110, car('jncbox', 'sf', 22118, YEL, .8)]);
cut('y3', yq('y3', 420, 130), [car('jncgrain', 'gc', 9034, WHT), car('jncgrain', 'gc', 9041, '#5f7480'), -116, car('jncbox', 'dc', 41277, GRN, .1), car('jncopen', 'dc', 55010, RED, .1), -110, car('jncgon', 'sf', 3027, BLK, .1), car('jncflat', 'ph', 501, RED, .1)]);
cut('y5', yq('y5', 430, -130), [car('jncstock', 'bv', 306, '#6b4a34', .1), car('jncbox', 'zn', 7702, ORA, .1), -114, car('jncdeck', 'ph', 512, RED, .1), car('jncwell', '', '', '#8a3a2e', .8), -120, car('jnctank', 'oo', 5131, '#6d7073', .1), car('jncbox', 'dc', 41190, RED, .55)]);
cut('y6', yq('y6', 640, -295), [car('jncgon', 'sf', 3044, RED, .7), car('jncgon', 'sf', 3051, GRY, .5), -112, car('jncreef', 'sl', 8817, '#c2bfb2', .1), car('jncbox', 'sf', 22141, BLU, .1), -116, car('jnchop', 'ph', 6702, BLK, .9)]);
cut('y7', yq('y7', 860, -460), [car('jncbox', 'zn', 7718, GRN, .1), car('jncflat', 'ph', 503, BLK, .4), -118, car('jncstock', 'bv', 311, RED, .8), car('jnccab', 'dc', 'X-13', '#8a2f26')]);

// ================= the finished file =================
const map = C.done();
if (arg('plan')) require('./section4-junction-plan').plan(map, { T, ROAD, TT, RH, FH, out: path.resolve(arg('plan')), scale: +(arg('scale') || .34) });
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('junction.json: nothing to do'); else if (A.includes('--dry')) console.log('junction.json: would change'); else { fs.writeFileSync(FILE, t); console.log('junction.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, T, at, near, lenOf };
