// tools/gen/section5-volcano.js — Cinder Crown (map 26), the whole map file, written from the layout below (the owner, Dec 24, 2026: "the volcano (dusk ,ash falling)"; the brief: a living crater with four
// levels round a lake of lava that rises every few waves, until only the crown is left). The crater is a field of heights made of basalt columns: its rings, ways up, stream, gap and bridges are paths of
// this file (cdrring, cdrramp, cdrflow, cdrgap, cdrbridge); how they become columns, heights and solid places is the part between #GEO and #END of src/js/world/s5-cinder.js, which this script uses as it stands there.
//   node tools/build.js && node tools/gen/section5-volcano.js [--check] [--plan out.png [--scale .35]] [--dry]      writes src/maps/volcano.json (a second run: "nothing to do")
//   then: node tools/map-normalise.js src/maps/volcano.json && node tools/build.js && node tools/check-map.js src/maps/volcano.json
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/volcano.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const GEO = (() => { const s = fs.readFileSync(path.join(__dirname, '../../src/js/world/s5-cinder.js'), 'utf8'), m = /\/\/#GEO([\s\S]*?)\/\/#END/.exec(s); return new Function(m[1] + ';return {cdrGeo,cdrBoxes,cdrSeg,cdrIn,cdrStop,cdrSolidK,cdrPack,cdrH,CDRZ,CDRLN,CDRHX,CDRK}')(); })();
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 122, TH_ = 110, W = TW * 32, H = TH_ * 32, CX = 1952, CY = 1772, KX = 1.15;
// a place by its angle (0 east, 90 south, 180 west, 270 north) and how far from the middle (north-south measure; east-west a little more)
const PO = (deg, r) => { const a = deg * Math.PI / 180; return [CX + Math.cos(a) * r * KX, CY + Math.sin(a) * r]; };

// ================= the rings =================
// each: its mean radius, slow waves in it, and bumps [angle, how far out, how wide in degrees]: room behind the head of a way up, bays, shoulders
// (s: how far the ring lies to the south: the lake is nearer the southern rim, where one comes in, and the steps to it are steep there; in the north the terraces are wide under tall walls)
const RING = {
  rim: { r: 1452, s: 0, w: [[2, 22, .4], [3, 18, 2.1], [5, 14, .9], [9, 9, 3.3]], b: [[96, 30, 12], [326, 44, 17], [2, 30, 12], [214, 26, 13]] },
  crown: { r: 1020, s: 10, w: [[2, 18, 1.9], [3, 22, .3], [5, 15, 2.6], [8, 8, 1.2]], b: [[92, -68, 6], [120, 40, 14], [72, 18, 9], [186, 54, 15], [284, 40, 13], [330, 26, 11], [52, 34, 12], [345, -20, 9], [228, -26, 10]] },
  high: { r: 766, s: 40, w: [[2, 12, .8], [3, 18, 2.7], [4, 12, 1.1], [7, 8, .2]], b: [[66, 22, 11], [158, 44, 14], [306, 40, 13], [8, 38, 13], [128, -20, 12], [214, -34, 14], [338, -26, 12], [262, -18, 12]] },
  low: { r: 540, s: 44, w: [[2, 9, 2.4], [3, 10, .5], [5, 8, 1.8]], b: [[120, -16, 14], [186, -26, 15], [326, -18, 14], [40, -16, 14], [264, 18, 20]] },
  shore: { r: 340, s: 66, w: [[2, 11, .2], [3, 12, 1.7], [5, 8, 2.9], [7, 6, .6]], b: [[176, 12, 16], [356, 10, 16], [232, -16, 20], [112, -10, 18]] },
  bed: { r: 186, s: 56, w: [[2, 6, 1.1], [3, 7, .4], [5, 4, 2.0]], b: [[270, -10, 26]] }
};
const rOf = (q, d) => { const t = d * Math.PI / 180; let r = q.r + q.s * Math.sin(t); for (const [k, am, ph] of q.w) r += am * Math.sin(t * k + ph); for (const [at, by, wd] of q.b || []) { const e = ((d - at + 540) % 360) - 180; r += by * Math.exp(-(e * e) / (2 * wd * wd)); } return r; };
const ringPts = (q, n = 120) => Array.from({ length: n }, (_, i) => { const d = i / n * 360; return PO(d, rOf(q, d)).map(Math.round); });
const RP = Object.fromEntries(Object.entries(RING).map(([k, q]) => [k, ringPts(q)]));
// how far the ring n lies out at an angle
const rAt = (n, d) => rOf(RING[n], d);

const C = city({
  id: 'builtin-volcano', name: 'Cinder Crown', width: TW, height: TH_, ground: 'dirt', lighting: { time: 'cinderdusk', amount: 0.6 }, layers: LAYERS, created: '2026-12-25T00:00:00.000Z', updated: '2026-12-25T00:00:00.000Z',
  description: 'The top of the island: a crater with a lake that is not water, four terraces of black columns round it and a closed research station that says there is nothing to see. Every few waves the lake comes up a terrace. An old observatory stands on a rock in the middle of it. Do not be the last one down there.',
  playerStart: { x: Math.round(PO(97, 1230)[0]), y: Math.round(PO(97, 1230)[1]) }, zombieSpawns: { points: [] }
});
const SPAWN = [], put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++put.n, ...q }); put.n = 0;
C.zone('cr');
for (const n of ['rim', 'crown', 'high', 'low', 'shore', 'bed']) put('cdrring', RP[n], { id: 'ring-' + n, options: { n } });

// ================= the ways up =================
// [angle at the foot, angle at the head, from level, its foot: px out from the wall's line into the lower terrace, its head: px into the upper one, width]
const RAMP = [
  // high terrace to the crown
  [66, 64, 4, 58, 130, 204], [134, 137, 4, 58, 132, 206], [208, 211, 4, 62, 132, 200], [308, 305, 4, 64, 132, 206], [2, 6, 4, 62, 136, 206],
  // low terrace to the high one
  [105, 105, 3, 50, 112, 190], [172, 174, 3, 58, 122, 196], [272, 270, 3, 56, 122, 186], [334, 332, 3, 54, 122, 190], [36, 38, 3, 56, 120, 192],
  // shore to the low terrace
  [66, 66, 2, 46, 108, 180], [148, 148, 2, 48, 112, 180], [302, 302, 2, 46, 116, 172], [6, 6, 2, 48, 116, 180],
  // the bed of the lake to the shore; the bottom to the bed (only when the lake has run out)
  [180, 180, 1, 62, 84, 150], [356, 356, 1, 60, 84, 150], [150, 150, 0, 62, 92, 130], [30, 30, 0, 62, 92, 130]
];
const UPR = { 4: 'crown', 3: 'high', 2: 'low', 1: 'shore', 0: 'bed' };
for (const [a0, a1, n, f, h, w] of RAMP) { const ring = UPR[n], s = Math.hypot(Math.cos(a0 * Math.PI / 180) * KX, Math.sin(a0 * Math.PI / 180)), foot = PO(a0, rAt(ring, a0) - f / s), head = PO(a1, rAt(ring, a1) + h / s); put('cdrramp', [foot, head], { width: w, options: { n } }); }

// ================= the stream of lava from the rim into the lake =================
const FLOW = [PO(249, 1416), PO(247, 1330), PO(249, 1230), PO(246, 1130), PO(248, 1010), PO(247, 890), PO(249, 770), PO(247, 660), PO(248, 545), PO(249, 440), PO(248, 340), PO(249, 240)];
put('cdrflow', FLOW, { id: 'flow', width: 68 });
// natural bridges over it, one on every terrace, two on the crown: [how far out, width]
for (const [r, w] of [[1300, 118], [1112, 112], [868, 116], [612, 108], [376, 98]]) { const e = 62 / r * 57.3 * 1.05, a = PO(247.8 - e, r), b = PO(247.8 + e, r); put('cdrbridge', [a, b], { width: w, options: { t: 'rock' } }); }

// ================= the gap in the crown, and the rope bridge over it =================
const GAP = [PO(30.6, 960), PO(37.4, 960), PO(38.2, 1060), PO(37.2, 1150), PO(38.4, 1226), PO(36.6, 1288), PO(33.8, 1298), PO(32.0, 1240), PO(31.0, 1170), PO(32.0, 1096), PO(30.6, 1030)];
put('cdrgap', GAP, { id: 'gap' });
put('cdrbridge', [PO(28.6, 1140), PO(40.0, 1144)], { id: 'rope', width: 84, options: { t: 'rope' } });

// ================= where everything stands (marks on the plan until the pieces are made) =================
const MARKS = []; const mark = (t, d, r) => { const p = PO(d, r); MARKS.push([t, p[0], p[1], d, r]); return p; };
// the columns on the crown: whoever stands behind one is safe from what comes out of the lake
const COLS = [[47, 1190], [80, 1210], [113, 1180], [154, 1230], [186, 1240], [228, 1190], [268, 1190], [288, 1230], [328, 1210], [349, 1190], [20, 1200]];
for (const [d, r] of COLS) mark('COLUMN', d, r);
mark('RESEARCH STATION', 322, 1340); mark('MAST', 311, 1350); mark('CABLE CAR', 357, 1370); mark('AIR VENTS', 184, 1412); mark('CAMERA', 190, 1320); mark('TRACKS END', 218, 1424); mark('CINDER HILL', 164, 1310); mark('CINDER HILL', 279, 1290); mark('CINDER HILL', 121, 880); mark('WHITE TREE', 104, 1130); mark('LOOKOUT', 92, 960); mark('WAY IN', 98, 1450);
mark('BENCH', 84, 1330); mark('BENCH', 226, 900); mark('BENCH', 16, 700); mark('BENCH', 112, 520); mark('STAIRS', 78, 400); mark('SENSORS', 322, 900); mark('CRYSTALS', 196, 660); mark('CRYSTALS', 30, 470); mark('CRYSTALS', 246, 1010);

// ================= the finished file =================
const raw = C.M.paths.map(p => ({ k: p.kind, P: p.points, w: p.width, o: p.options || {} }));
const G = GEO.cdrGeo(raw, W, H), BX = GEO.cdrBoxes(G);
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .36));
check();
function check() {
  const c = {}; for (let o = 0; o < G.n; o++) { const k = (G.lv[o] < 0 ? 'outside' : GEO.CDRLN[G.lv[o]]) + ' ' + Object.keys(GEO.CDRK)[G.k[o]]; c[k] = (c[k] || 0) + 1; } console.log('columns:', Object.entries(c).map(([k, v]) => v + ' ' + k).join(', ')); console.log('solid boxes: ' + BX.length);
  if (A.includes('--widths')) for (let d = 0; d < 360; d += 15) { const v = ['rim', 'crown', 'high', 'low', 'shore', 'bed'].map(n => rAt(n, d)), k = Math.hypot(Math.cos(d * Math.PI / 180) * KX, Math.sin(d * Math.PI / 180)); console.log(String(d).padStart(3) + ' deg: ' + ['crown', 'high', 'low', 'shore', 'bed'].map((n, i) => n + ' ' + Math.round((v[i] - v[i + 1]) * k)).join('  ')); }
  // room everywhere: from every cell on foot to the nearest solid one; then who is cut off when only ways of 58, 80, 100 px count
  const { M, w, h, q } = G.solid, D = new Float32Array(w * h), lv = new Int8Array(w * h).fill(-2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = G.hex(i * q + 4, j * q + 4); lv[j * w + i] = o < 0 ? -1 : G.lv[o]; D[j * w + i] = M[j * w + i] || lv[j * w + i] < 0 ? 0 : 1e6; }
  const F = [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]]; for (const s of [1, -1]) for (let a = 0; a < w * h; a++) { const o = s > 0 ? a : w * h - 1 - a, i = o % w, j = (o / w) | 0; if (!D[o]) continue; for (const [x, y, c] of F) { const u = i + x * s, v = j + y * s; if (u < 0 || v < 0 || u >= w || v >= h) continue; const e = D[v * w + u] + c * q; if (e < D[o]) D[o] = e; } }
  G.room = { D, w, h, q, lv };
  for (const W_ of [40, 58, 80, 100, 120]) { const T = new Int32Array(w * h).fill(-1), S = []; for (let s = 0; s < w * h; s++) { if (T[s] >= 0 || D[s] < W_ / 2) continue; let n = 0; const Q = [s], id = S.length, L = {}; T[s] = id; while (Q.length) { const o = Q.pop(); n++; L[lv[o]] = (L[lv[o]] || 0) + 1; const i = o % w; for (const e of [o - 1, o + 1, o - w, o + w]) if (e >= 0 && e < w * h && Math.abs(e % w - i) < 2 && T[e] < 0 && D[e] >= W_ / 2) { T[e] = id; Q.push(e); } } S.push([n, L, s]); }
    S.sort((a, b) => b[0] - a[0]); console.log('ways of ' + W_ + ' px: ' + S.filter(x => x[0] > 12).map(x => x[0] + ' cells ' + Object.entries(x[1]).map(([k, v]) => (GEO.CDRLN[k] || 'out') + ' ' + v).join('/') + ' at ' + (x[2] % w) * q + ',' + ((x[2] / w) | 0) * q).slice(0, 7).join(' | ')); }
}
function plan(out, sc) {
  const S = new Sheet(W, H, sc, '#1b1622'), COL = [[34, 20, 20], [52, 30, 26], [84, 58, 52], [104, 82, 78], [124, 106, 104], [150, 136, 134]], hx = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''), V = [[-.5, -.866], [.5, -.866], [1, 0], [.5, .866], [-.5, .866], [-1, 0]], K = GEO.CDRK;
  for (let o = 0; o < G.n; o++) { if (G.lv[o] < 0) continue; const p = G.at(o % G.nx, (o / G.nx) | 0), l = G.lv[o], k = G.k[o]; let c = COL[l].map(v => v * (.94 + .1 * GEO.cdrH(o, 1, 9)));
    if (l < 2) c = [226 - (l ? 0 : 16), 92, 30]; if (k == K.ramp) { const u = (G.z[o] - G.ramps[G.st[o] >> 6].z0) / (G.ramps[G.st[o] >> 6].z1 - G.ramps[G.st[o] >> 6].z0); c = l < 2 && G.ramps[G.st[o] >> 6].a < 2 ? [190, 110, 70] : [120 + u * 70, 150 + u * 60, 120 + u * 40]; } else if (k == K.broken) c = c.map(v => v * .62); else if (k == K.crest) c = [58 + G.z[o] * .5, 50 + G.z[o] * .45, 62 + G.z[o] * .5]; else if (k == K.flow) c = [255, 140, 40]; else if (k == K.gap) c = [30, 12, 14]; else if (k == K.arch) c = [196, 176, 150]; else if (k == K.rope) c = [190, 140, 80];
    S.poly(V.map(q => [p[0] + q[0] * 14.4, p[1] + q[1] * 14.4]), hx(c)); }
  for (const [x, y, w, h] of BX) S.rect(x, y, w, h, '#000000', .34);
  S.poly(Array.from({ length: 30 }, (_, i) => [CX + Math.cos(i / 30 * 6.283) * 210, CY + Math.sin(i / 30 * 6.283) * 150]), '#4a3f46'); S.text(CX, CY, 'OBSERVATORY', 2, '#ffe0b0');
  S.disc(C.M.start ? 0 : PO(97, 1230)[0], PO(97, 1230)[1], 26, '#ffffff');
  for (const [t, d, r] of [['CROWN 0', 120, 1290], ['HIGH -80', 130, 880], ['LOW -150', 140, 650], ['SHORE -215', 125, 448], ['LAKE', 230, 270], ['ROPE BRIDGE', 34, 1240], ['LAVA FALL', 248, 1400], ['START', 97, 1300]]) S.text(PO(d, r)[0], PO(d, r)[1], t, 2, '#ffffff');
  for (const [t, x, y] of MARKS) { S.disc(x, y, 14, '#40e0ff'); S.text(x, y - 40, t, 1, '#c0f8ff'); }
  // the picture a person sees at 1600 x 900 (white) and on a phone (yellow)
  const box = (x, y, w, h, c) => { S.rect(x, y, w, 6, c); S.rect(x, y + h, w, 6, c); S.rect(x, y, 6, h, c); S.rect(x + w, y, 6, h, c); }; const s0 = PO(97, 1230); box(s0[0] - 800, s0[1] - 450, 1600, 900, '#ffffff'); box(s0[0] - 422, s0[1] - 195, 844, 390, '#ffe060');
  S.save(out); console.log('plan: ' + out);
}
module.exports = { C, G, BX, PO, W, H };
