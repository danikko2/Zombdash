// tools/gen/section5-volcano.js — Cinder Crown (map 26), the whole map file, written from the layout below (the owner, Dec 24, 2026: "the volcano (dusk ,ash falling)"; the brief: a living crater with four
// levels round a lake of lava that rises every few waves, until only the crown is left). The crater is a field of heights made of basalt columns: its rings, ways up, stream, gap and bridges are paths of
// this file (cdrring, cdrramp, cdrflow, cdrgap, cdrbridge); how they become columns, heights and solid places is the part between #GEO and #END of src/js/world/s5-cinder.js, which this script uses as it stands there.
//   node tools/build.js && node tools/gen/section5-volcano.js [--check] [--plan out.png [--scale .35]] [--dry]      writes src/maps/volcano.json (a second run: "nothing to do")
//   then: node tools/map-normalise.js src/maps/volcano.json && node tools/build.js && node tools/check-map.js src/maps/volcano.json
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/volcano.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const GEO = (() => { const s = fs.readFileSync(path.join(__dirname, '../../src/js/world/s5-cinder.js'), 'utf8'), m = /\/\/#GEO([\s\S]*?)\/\/#END/.exec(s); return new Function(m[1] + ';return {cdrGeo,cdrBoxes,cdrSeg,cdrIn,cdrStop,cdrSolidK,cdrPack,cdrH,cdrCrest,cdrCrestW,CDRZ,CDRLN,CDRHX,CDRK}')(); })();
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 122, TH_ = 110, W = TW * 32, H = TH_ * 32, CX = 1952, CY = 1772, KX = 1.15;
// a place by its angle (0 east, 90 south, 180 west, 270 north) and how far from the middle (north-south measure; east-west a little more)
const PO = (deg, r) => { const a = deg * Math.PI / 180; return [CX + Math.cos(a) * r * KX, CY + Math.sin(a) * r]; };

// ================= the rings =================
// each: its mean radius, slow waves in it, and bumps [angle, how far out, how wide in degrees]: room behind the head of a way up, bays, shoulders
// (s: how far the ring lies to the south: the lake is nearer the southern rim, where one comes in, and the steps to it are steep there; in the north the terraces are wide under tall walls)
const RING = {
  rim: { r: 1456, s: 0, w: [[2, 20, .4], [3, 16, 2.1], [5, 12, .9], [9, 7, 3.3]], b: [[96, 26, 12], [324, 78, 15], [2, 44, 11], [214, 18, 13], [270, 22, 30]] },
  brink: { r: 1006, s: 26, w: [[2, 18, 1.9], [3, 20, .3], [5, 13, 2.6], [8, 7, 1.2]], b: [[92, -62, 6], [120, 34, 14], [72, 14, 9], [186, 44, 15], [284, 22, 13], [330, 22, 11], [52, 26, 12], [345, -20, 9], [228, -26, 10]] },
  high: { r: 766, s: 40, w: [[2, 12, .8], [3, 18, 2.7], [4, 12, 1.1], [7, 8, .2]], b: [[66, 22, 11], [158, 44, 14], [306, 40, 13], [8, 38, 13], [128, -20, 12], [214, -34, 14], [338, -26, 12], [262, -18, 12]] },
  low: { r: 540, s: 44, w: [[2, 9, 2.4], [3, 10, .5], [5, 8, 1.8]], b: [[120, -16, 14], [186, -26, 15], [326, -18, 14], [40, -16, 14], [264, 18, 20]] },
  shore: { r: 340, s: 66, w: [[2, 11, .2], [3, 12, 1.7], [5, 8, 2.9], [7, 6, .6]], b: [[176, 12, 16], [356, 10, 16], [232, -16, 20], [112, -10, 18]] },
  bed: { r: 186, s: 56, w: [[2, 6, 1.1], [3, 7, .4], [5, 4, 2.0]], b: [[270, -10, 26]] }
};
const rOf = (q, d) => { const t = d * Math.PI / 180; let r = q.r + q.s * Math.sin(t); for (const [k, am, ph] of q.w) r += am * Math.sin(t * k + ph); for (const [at, by, wd] of q.b || []) { const e = ((d - at + 540) % 360) - 180; r += by * Math.exp(-(e * e) / (2 * wd * wd)); } return r; };
const ringPts = (q, n = 120) => Array.from({ length: n }, (_, i) => { const d = i / n * 360; return PO(d, rOf(q, d)).map(Math.round); });
// the crown's inner edge: what is left of it when the lake is at its highest is a ring of this width (px of floor between the edge and the crest: the crab has to reach everybody on it), wider where the station and the cable car stand
const K_ = d => Math.hypot(Math.cos(d * Math.PI / 180) * KX, Math.sin(d * Math.PI / 180)), bump = (d, at, wd) => { const e = ((d - at + 540) % 360) - 180; return Math.exp(-(e * e) / (2 * wd * wd)); };
const RINGW = d => 268 + 16 * Math.sin(d * Math.PI / 180 * 5 + .7) + 10 * Math.sin(d * Math.PI / 180 * 11 + 2) + 74 * bump(d, 324, 13) + 26 * bump(d, 2, 9) + GEO.cdrCrestW(GEO.cdrCrest(d * Math.PI / 180));
const rCrown = d => rOf(RING.rim, d) - RINGW(d) / K_(d);
const RP = Object.fromEntries(Object.entries(RING).map(([k, q]) => [k, ringPts(q)])); RP.crown = Array.from({ length: 120 }, (_, i) => PO(i * 3, rCrown(i * 3)).map(Math.round));
// how far the ring n lies out at an angle
const rAt = (n, d) => n == 'crown' ? rCrown(d) : rOf(RING[n], d);

const C = city({
  id: 'builtin-volcano', name: 'Cinder Crown', width: TW, height: TH_, ground: 'dirt', lighting: { time: 'cinderdusk', amount: 0.6 }, layers: LAYERS, created: '2026-12-25T00:00:00.000Z', updated: '2026-12-25T00:00:00.000Z',
  description: 'The top of the island: a crater with a lake that is not water, four terraces of black columns round it and a closed research station that says there is nothing to see. Every few waves the lake comes up a terrace. An old observatory stands on a rock in the middle of it. Do not be the last one down there.',
  playerStart: { x: Math.round(PO(97, 1330)[0]), y: Math.round(PO(97, 1330)[1]) }, zombieSpawns: { points: [] }
});
const SPAWN = [], put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++put.n, ...q }); put.n = 0;
C.zone('cr');
for (const n of ['rim', 'crown', 'brink', 'high', 'low', 'shore', 'bed']) put('cdrring', RP[n], { id: 'ring-' + n, options: { n } });

// ================= the ways up =================
// [angle at the foot, angle at the head, from level, its foot: px out from the wall's line into the lower terrace, its head: px into the upper one, width]
const RAMP = [
  // high terrace to the brink (and so to the crown, one step up from it)
  [66, 64, 4, 58, 130, 204], [134, 137, 4, 58, 132, 206], [208, 211, 4, 62, 132, 200], [308, 305, 4, 64, 132, 206], [2, 6, 4, 62, 136, 206],
  // low terrace to the high one
  [105, 105, 3, 50, 112, 190], [172, 174, 3, 58, 122, 196], [272, 270, 3, 56, 122, 186], [334, 332, 3, 54, 122, 190], [36, 38, 3, 56, 120, 192],
  // shore to the low terrace
  [66, 66, 2, 46, 108, 180], [148, 148, 2, 48, 112, 180], [302, 302, 2, 46, 116, 172], [6, 6, 2, 48, 116, 180],
  // the bed of the lake to the shore; the bottom to the bed (only when the lake has run out)
  [180, 180, 1, 62, 84, 150], [356, 356, 1, 60, 84, 150], [150, 150, 0, 62, 92, 130], [30, 30, 0, 62, 92, 130]
];
const UPR = { 4: 'brink', 3: 'high', 2: 'low', 1: 'shore', 0: 'bed' };
for (const [a0, a1, n, f, h, w] of RAMP) { const ring = UPR[n], s = Math.hypot(Math.cos(a0 * Math.PI / 180) * KX, Math.sin(a0 * Math.PI / 180)), foot = PO(a0, rAt(ring, a0) - f / s), head = PO(a1, rAt(ring, a1) + h / s); put('cdrramp', [foot, head], { width: w, options: { n } }); }

// ================= the stream of lava from the rim into the lake =================
const FLOW = [PO(249, 1416), PO(247, 1330), PO(249, 1230), PO(246, 1130), PO(248, 1010), PO(247, 890), PO(249, 770), PO(247, 660), PO(248, 545), PO(249, 440), PO(248, 340), PO(249, 240)];
put('cdrflow', FLOW, { id: 'flow', width: 68 });
// natural bridges over it, one on every terrace, two on the crown: [how far out, width]
for (const [r, w] of [[1262, 122], [1064, 104], [868, 116], [612, 108], [376, 98]]) { const e = 62 / r * 57.3 * 1.05, a = PO(247.8 - e, r), b = PO(247.8 + e, r); put('cdrbridge', [a, b], { width: w, options: { t: 'rock' } }); }

// ================= the gap in the crown, and the rope bridge over it =================
const GR = rAt('rim', 35) - (92 + GEO.cdrCrestW(GEO.cdrCrest(35 * Math.PI / 180))) / K_(35);   // (its outer end: a passage of 92 px stays between it and the crest)
const GAP = [[29.8, 960], [38.0, 960], [38.8, 1060], [37.4, 1140], [38.6, 1210], [37.9, 1280], [36.6, GR - 12], [35.0, GR], [33.2, GR - 14], [32.2, 1280], [31.4, 1210], [32.4, 1130], [30.8, 1040]].map(([d, r]) => PO(d, r));
put('cdrgap', GAP, { id: 'gap' });
put('cdrbridge', [PO(29.6, 1262), PO(40.4, 1266)], { id: 'rope', width: 84, options: { t: 'rope' } });

// ================= where everything stands (marks on the plan until the pieces are made) =================
const MARKS = []; const mark = (t, d, r) => { const p = PO(d, r); MARKS.push([t, p[0], p[1], d, r]); return p; };
// The points of the crown: groups of standing columns all round, about 280 px apart, in the middle of the ring that is left when the lake is at its highest. Whoever stands behind one is safe from what comes out of the lake
const CIN = Array.from({ length: 720 }, (_, i) => PO(i / 2, rCrown(i / 2) + 128 / K_(i / 2))), CLEN = CIN.map((p, i) => { const q = CIN[(i + 1) % 720]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), CALL = CLEN.reduce((a, b) => a + b, 0), NCOL = 30;
// (where one would stand in the stream, the gap or the way in, it moves along to the nearest free spot)
const COLS = []; { const inWay = p => GEO.cdrSeg(FLOW, p[0], p[1]).d < 34 + 96 || GEO.cdrIn(GAP, p[0], p[1]) || GEO.cdrSeg(GAP.concat([GAP[0]]), p[0], p[1]).d < 104 || Math.hypot(p[0] - PO(97, 1330)[0], p[1] - PO(97, 1330)[1]) < 120; let run = 0, k = 0; const S = CIN.map((p, i) => { const v = run; run += CLEN[i]; return v; });
  for (; k < NCOL; k++) { const want = (k + .5) * CALL / NCOL; let b = -1, bd = 1e9; for (let i = 0; i < 720; i++) { if (inWay(CIN[i])) continue; const d = Math.abs(S[i] - want); if (d < bd) { bd = d; b = i; } } COLS.push([b / 2, CIN[b]]); } }
for (const [d, p] of COLS) mark('COLUMN', d, Math.hypot((p[0] - CX) / KX, p[1] - CY));
mark('RESEARCH STATION', 325, 1440); mark('MAST', 312, 1430); mark('CABLE CAR', 2, 1440); mark('AIR VENTS', 184, 1412); mark('CAMERA', 190, 1392); mark('TRACKS END', 218, 1430); mark('CINDER HILL', 164, 1080); mark('CINDER HILL', 279, 1060); mark('CINDER HILL', 121, 880); mark('WHITE TREE', 106, 1100); mark('LOOKOUT', 92, 975); mark('WAY IN', 98, 1450);
mark('BENCH', 86, 1420); mark('BENCH', 226, 900); mark('BENCH', 16, 700); mark('BENCH', 112, 520); mark('STAIRS', 78, 400); mark('SENSORS', 322, 900); mark('CRYSTALS', 196, 660); mark('CRYSTALS', 30, 470); mark('CRYSTALS', 246, 1010);

// ================= the finished file =================
const raw = C.M.paths.map(p => ({ k: p.kind, P: p.points, w: p.width, o: p.options || {} }));
const G = GEO.cdrGeo(raw, W, H), BX = GEO.cdrBoxes(G);
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .36));
check();
function check() {
  const c = {}; for (let o = 0; o < G.n; o++) { const k = (G.lv[o] < 0 ? 'outside' : GEO.CDRLN[G.lv[o]]) + ' ' + Object.keys(GEO.CDRK)[G.k[o]]; c[k] = (c[k] || 0) + 1; } console.log('columns:', Object.entries(c).map(([k, v]) => v + ' ' + k).join(', ')); console.log('solid boxes: ' + BX.length);
  if (A.includes('--widths')) for (let d = 0; d < 360; d += 15) { const v = ['rim', 'crown', 'brink', 'high', 'low', 'shore', 'bed'].map(n => rAt(n, d)), k = Math.hypot(Math.cos(d * Math.PI / 180) * KX, Math.sin(d * Math.PI / 180)); console.log(String(d).padStart(3) + ' deg: ' + ['crown', 'brink', 'high', 'low', 'shore', 'bed'].map((n, i) => n + ' ' + Math.round((v[i] - v[i + 1]) * k)).join('  ')); }
  // room everywhere: from every cell on foot to the nearest solid one; then who is cut off when only ways of 58, 80, 100 px count
  const { M, w, h, q } = G.solid, D = new Float32Array(w * h), lv = new Int8Array(w * h).fill(-2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = G.hex(i * q + 4, j * q + 4); lv[j * w + i] = o < 0 ? -1 : G.lv[o]; D[j * w + i] = M[j * w + i] || lv[j * w + i] < 0 ? 0 : 1e6; }
  const F = [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]]; for (const s of [1, -1]) for (let a = 0; a < w * h; a++) { const o = s > 0 ? a : w * h - 1 - a, i = o % w, j = (o / w) | 0; if (!D[o]) continue; for (const [x, y, c] of F) { const u = i + x * s, v = j + y * s; if (u < 0 || v < 0 || u >= w || v >= h) continue; const e = D[v * w + u] + c * q; if (e < D[o]) D[o] = e; } }
  G.room = { D, w, h, q, lv };
  for (const W_ of [40, 58, 80, 100, 120]) { const T = new Int32Array(w * h).fill(-1), S = []; for (let s = 0; s < w * h; s++) { if (T[s] >= 0 || D[s] < W_ / 2) continue; let n = 0; const Q = [s], id = S.length, L = {}; T[s] = id; while (Q.length) { const o = Q.pop(); n++; L[lv[o]] = (L[lv[o]] || 0) + 1; const i = o % w; for (const e of [o - 1, o + 1, o - w, o + w]) if (e >= 0 && e < w * h && Math.abs(e % w - i) < 2 && T[e] < 0 && D[e] >= W_ / 2) { T[e] = id; Q.push(e); } } S.push([n, L, s]); }
    S.sort((a, b) => b[0] - a[0]); console.log('ways of ' + W_ + ' px: ' + S.filter(x => x[0] > 12).map(x => x[0] + ' cells ' + Object.entries(x[1]).map(([k, v]) => (GEO.CDRLN[k] || 'out') + ' ' + v).join('/') + ' at ' + (x[2] % w) * q + ',' + ((x[2] / w) | 0) * q).slice(0, 7).join(' | ')); }
}
function plan(out, sc) {
  const S = new Sheet(W, H, sc, '#1b1622'), COL = [[34, 20, 20], [52, 30, 26], [84, 58, 52], [104, 82, 78], [124, 106, 104], [142, 128, 126], [166, 152, 150]], hx = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''), V = [[-.5, -.866], [.5, -.866], [1, 0], [.5, .866], [-.5, .866], [-1, 0]], K = GEO.CDRK;
  for (let o = 0; o < G.n; o++) { if (G.lv[o] < 0) continue; const p = G.at(o % G.nx, (o / G.nx) | 0), l = G.lv[o], k = G.k[o]; let c = COL[l].map(v => v * (.94 + .1 * GEO.cdrH(o, 1, 9)));
    if (l < 2) c = [226 - (l ? 0 : 16), 92, 30]; if (k == K.ramp) { const u = (G.z[o] - G.ramps[G.st[o] >> 6].z0) / (G.ramps[G.st[o] >> 6].z1 - G.ramps[G.st[o] >> 6].z0); c = l < 2 && G.ramps[G.st[o] >> 6].a < 2 ? [190, 110, 70] : [120 + u * 70, 150 + u * 60, 120 + u * 40]; } else if (k == K.broken) c = c.map(v => v * .62); else if (k == K.crest) c = [58 + G.z[o] * .5, 50 + G.z[o] * .45, 62 + G.z[o] * .5]; else if (k == K.flow) c = [255, 140, 40]; else if (k == K.gap) c = [30, 12, 14]; else if (k == K.arch) c = [196, 176, 150]; else if (k == K.rope) c = [190, 140, 80];
    S.poly(V.map(q => [p[0] + q[0] * 14.4, p[1] + q[1] * 14.4]), hx(c)); }
  for (const [x, y, w, h] of BX) S.rect(x, y, w, h, '#000000', .34);
  S.poly(Array.from({ length: 30 }, (_, i) => [CX + Math.cos(i / 30 * 6.283) * 210, CY + Math.sin(i / 30 * 6.283) * 150]), '#4a3f46'); S.text(CX, CY, 'OBSERVATORY', 2, '#ffe0b0');
  S.disc(PO(97, 1330)[0], PO(97, 1330)[1], 26, '#ffffff');
  for (const [t, d, r] of [['CROWN 0', 126, 1330], ['BRINK -14', 118, 1130], ['HIGH -80', 130, 880], ['LOW -150', 140, 650], ['SHORE -215', 125, 448], ['LAKE', 230, 270], ['ROPE BRIDGE', 34, 1190], ['LAVA FALL', 248, 1400], ['START', 97, 1392]]) S.text(PO(d, r)[0], PO(d, r)[1], t, 2, '#ffffff');
  for (const [t, x, y] of MARKS) { S.disc(x, y, 14, '#40e0ff'); S.text(x, y - 40, t, 1, '#c0f8ff'); }
  // the picture a person sees at 1600 x 900 (white) and on a phone (yellow)
  const box = (x, y, w, h, c) => { S.rect(x, y, w, 6, c); S.rect(x, y + h, w, 6, c); S.rect(x, y, 6, h, c); S.rect(x + w, y, 6, h, c); }; const s0 = PO(97, 1330); box(s0[0] - 800, s0[1] - 450, 1600, 900, '#ffffff'); box(s0[0] - 422, s0[1] - 195, 844, 390, '#ffe060');
  S.save(out); console.log('plan: ' + out);
}
// ================= the pieces' places =================
// points: px outward from the crown's inner edge at an angle; at the crest's foot; px off the wall of level n (inside the terrace below it); the turn of a piece that looks at the crater's middle
const onCrown = (d, px) => PO(d, rCrown(d) + px / K_(d)), inward = d => (d + 90) % 360, wall = (n, d, px) => PO(d, rAt(n, d) - px / K_(d)), edge = (n, d, px) => PO(d, rAt(n, d) + px / K_(d));
const blocked = (x, y) => { const S = G.solid; return S.M[Math.floor(y / S.q) * S.w + Math.floor(x / S.q)]; };
const atCrest = (d, back) => { let r = rCrown(d) + 60 / K_(d); while (r < 1700) { const p = PO(d, r); if (blocked(p[0], p[1])) break; r += 2 / K_(d); } return PO(d, r - back / K_(d)); };
const north = (n, d, gap) => { const p = wall(n, d, 60); let y = p[1]; while (y > 0 && !blocked(p[0], y)) y -= 2; return [p[0], y + gap]; };   // straight up to the wall north of a place
const put1 = (kind, p, q = {}) => C.prop(kind, Math.round(p[0]), Math.round(p[1]), q);
C.zone('co'); COLS.forEach(([d, p], i) => C.prop('cdrcol', Math.round(p[0]), Math.round(p[1]), { id: 'col' + (i + 1), var: Math.round(GEO.cdrH(i, 1, 77) * 100) / 100 }));
// the closed research station, in the bulge of the rim in the north-east
C.zone('st'); const HUT = onCrown(325, 290); put1('cdrhut', HUT, { id: 'hut' }); put1('cdrmast', onCrown(309, 262), { id: 'mast' }); put1('cdrsign', [HUT[0] - 158, HUT[1] + 34], { id: 'sg-station', var: .05 });
for (const [x, y, v] of [[-146, -30, .7], [-138, 2, .1], [-176, -52, .45], [-182, -14, .3]]) put1('cdrcrate', [HUT[0] + x, HUT[1] + y], { var: v }); put1('cdrsens', [HUT[0] - 60, HUT[1] + 92], { var: .2 });
// the cable car in the east
const CAB = onCrown(2, 236); put1('cdrcable', CAB, { id: 'cable' }); put1('cdrsign', [CAB[0] - 168, CAB[1] - 30], { id: 'sg-cable', var: .65 });
// what does not belong here, in the west: vents, a camera, tracks that end at a rock
C.zone('ve'); for (const [d, v] of [[172, .2], [178.6, .8], [186, .2]]) put1('cdrvent', atCrest(d, 14), { rot: Math.round(inward(d)), var: v }); put1('cdrcam', onCrown(193, 214), { id: 'cam' }); put1('cdrcig', [atCrest(180.6, 14)[0] + 22, atCrest(180.6, 14)[1] + 10], { id: 'cig' }); put1('cdrsign', onCrown(166, 200), { id: 'sg-smoke', var: .15 });
const SEAM = atCrest(216, 12); put1('cdrseam', SEAM, { id: 'seam', rot: Math.round(inward(216)) });
C.path('cdrtrack', [[HUT[0] - 60, HUT[1] + 74]].concat([316, 308, 298, 288, 278, 268, 260, 254, 249, 244, 238, 230, 222].map(d => onCrown(d, 206)), [[SEAM[0] + 40, SEAM[1] + 24], [SEAM[0] + 8, SEAM[1] + 6]]), { id: 'tracks', width: 40, order: 30 });
// the lookout by the way in: railing, telescope, sign, the white tree
C.zone('wi'); put1('cdrarch', [1766, 3018], { id: 'arch' });
C.zone('lo'); for (const d of [87.4, 91.4, 95.4]) put1('cdrrail', edge('brink', d, 21), { rot: Math.round(inward(d)) }); put1('cdrscope', edge('brink', 93.2, 40), { id: 'scope' }); put1('cdrsign', edge('brink', 98.4, 62), { id: 'sg-look', var: .45 }); put1('cdrtree', edge('brink', 106, 84), { id: 'tree' });
// the way back is shut: the trail's gate, fallen rocks
C.zone('ro'); const rp = cdrRopeProps(); for (const q of rp) C.prop('cdrropes', q[0], q[1], { id: q[2], rot: q[3], var: q[4] });
function cdrRopeProps() { const b = G.bridges.find(b => b.rope); if (!b) return []; let a = null, e = null; for (let i = 0; i <= 200; i++) { const x = b.f[0] + (b.h[0] - b.f[0]) * i / 200, y = b.f[1] + (b.h[1] - b.f[1]) * i / 200, k = G.k[G.hex(x, y)]; if (k == GEO.CDRK.rope || k == GEO.CDRK.gap) { if (a == null) a = i; e = i; } } const P = u => [b.f[0] + (b.h[0] - b.f[0]) * u / 200, b.f[1] + (b.h[1] - b.f[1]) * u / 200], A_ = P(a - 7), B_ = P(e + 7), l = Math.hypot(B_[0] - A_[0], B_[1] - A_[1]), rot = Math.round(Math.atan2(b.u[1], b.u[0]) * 180 / Math.PI + 360) % 360, m = [(A_[0] + B_[0]) / 2, (A_[1] + B_[1]) / 2]; return [-1, 1].map((s, i) => [Math.round(m[0] - b.u[1] * 37 * s), Math.round(m[1] + b.u[0] * 37 * s), 'rope' + (i + 1), rot, Math.round(l / 400 * 1000) / 1000]); }
// benches: one a level; the lake takes them one after the other, the last is on the crown
C.zone('be'); C.prop('craftbench', ...onCrown(76, 214).map(Math.round), { id: 'bench-crown' }); C.prop('craftbench', ...north('brink', 268, 40).map(Math.round), { id: 'bench-high' }); C.prop('craftbench', ...north('high', 256, 40).map(Math.round), { id: 'bench-low' }); C.prop('craftbench', ...north('low', 278, 40).map(Math.round), { id: 'bench-shore' });
// cinder cones, opals, steaming holes
C.zone('na'); for (const [n, d, r, v] of [['high', 137, 872, .4], ['high', 284, 872, .7], ['low', 352, 700, .2], ['low', 196, 690, .5]]) put1('cdrhill', PO(d, r), { var: v });
for (const [d, r, v] of [[24, 452, .1], [140, 486, .5], [210, 380, .9], [318, 420, .2], [58, 668, .6], [118, 668, .1], [226, 606, .4], [312, 660, .8], [82, 850, .3], [194, 880, .7], [340, 900, .15], [296, 1002, .5]]) put1('cdrcry', PO(d, r), { var: v });
for (const [d, r, v] of [[160, 452, .3], [44, 470, .7], [338, 440, .5], [92, 690, .2], [170, 640, .8], [24, 740, .4], [286, 600, .6], [48, 900, .5], [118, 880, .1], [230, 1100, .7], [350, 940, .3], [126, 1130, .6], [240, 1330, .4], [296, 1366, .2]]) put1('cdrfume', PO(d, r), { var: v });
// at the lake: the stairs to the observatory, a deck chair, a lifebuoy, instruments
C.zone('sh'); put1('cdrstairs', edge('shore', 88, 20), { id: 'stairs' }); put1('cdrsign', edge('shore', 101, 58), { id: 'sg-temp', var: .25 }); put1('cdrchair', edge('shore', 66, 62), { id: 'chair', rot: 180 }); put1('cdrbuoy', edge('shore', 116, 44), { id: 'buoy' }); put1('cdrsign', edge('shore', 28, 70), { id: 'sg-swim', var: .35 }); put1('cdrsens', edge('shore', 340, 60), { var: .8 }); put1('cdrsens', edge('high', 322, 90), { var: .2 }); put1('cdrsens', edge('high', 326, 130), { var: .8 }); put1('cdrcrate', edge('high', 318, 120), { var: .3 }); put1('cdrsign', edge('high', 60, 60), { id: 'sg-feed', var: .55 }); put1('cdrsign', edge('low', 118, 70), { id: 'sg-bin', var: .85 });
// the door at the bottom of the lake
C.zone('bo'); { const p = north('bed', 270, 0), y = p[1] + 86; C.prop('cdrdoor', CX, Math.round(y), { id: 'door' }); }
// ---- the spawns ----
for (const [d, px] of [[60, 200], [128, 210], [150, 200], [170, 190], [200, 200], [230, 200], [262, 200], [290, 210], [345, 210], [14, 200]]) SPAWN.push(onCrown(d, px)); for (const [d, r] of [[56, 910], [150, 900], [200, 880], [300, 900], [352, 890]]) SPAWN.push(PO(d, r)); for (const [d, r] of [[74, 700], [160, 676], [216, 640], [322, 640], [18, 690]]) SPAWN.push(PO(d, r)); for (const [d, r] of [[56, 480], [136, 460], [200, 420], [330, 416]]) SPAWN.push(PO(d, r));
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x: Math.round(x), y: Math.round(y) })) };
for (const n of C.notes) console.log('note: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('volcano.json: nothing to do'); else if (A.includes('--dry')) console.log('volcano.json: would change'); else { fs.writeFileSync(FILE, t); console.log('volcano.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, G, BX, PO, W, H };
