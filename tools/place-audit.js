#!/usr/bin/env node
// Where things stand on a map, checked in the real game (headless Chrome): what a careful look over the map would catch. Lists, never changes.
//   node tools/place-audit.js [--map 1,14,15,3] [--only walls,overlap,lights,effects,backs,doors,flat]
//     walls     a standing piece with its base in a wall (it shows on the other side of it)
//     overlap   two pieces, or a piece and a vehicle, standing in each other
//     lights    a lamp, a pole or a sign in a parking stall, against a parked car, in a driveway, in a road, or out in a lot on no island, edge or line
//     effects   smoke, fire, sirens, blinkers with nothing under them that would make them (what is left when a bus is taken away)
//     backs     furniture with its back to nothing: a stove or a television in the middle of a room, its front to a wall
//     doors     doorways with something in the way
//     flat      kinds that stand up but are still a picture on edge or lying on the floor on a 2.5D map
//   --min 3     how many px in counts (walls, overlap)
// Things meant to be together (a box on a pallet, a candle on an altar) are in PAIR below. Looking at each place is still the judge: node
// tools/map-shots.js, or the game. Companions: feet-audit.js (collision against what is drawn), depth-audit.js (who hides whom), walk-map.js (ways through).
const { chromium, openMap, args } = require('./lib/live-map'), { placeRules } = require('./lib/place-rules'), { has, arg } = args();
const MAPS = arg('map', '1,14,15,3').split(',').map(Number), ONLY = arg('only', 'walls,overlap,lights,effects,backs,doors,flat').split(','), MIN = +arg('min', 3);
const CHECK = ([ONLY, MIN]) => {
  const V = HS.PV, D = cmRead(JSON.stringify(BIMF[mapId])).doc, out = {}, say = (k, t) => (out[k] = out[k] || []).push(t), nm = m => m.src ? (m.src.veh || m.src.k) + ' ' + m.src.id : 'area piece', R = Math.round;
  // kinds that belong on, in or against each other
  const PAIR = [/^(pallet|pbox|box|crate|soilbags|logpile)$/, /^(altar|cdl|candle|column)$/, /^(dumpster|bags|box)$/, /^(tdesk3?|desk|deskpc|sdesk|table|ltable3|ktable\w*|officedesk|ochair|chair|stool|armch|bchair)$/, /^(kc_\w+|kfridge\w*|kpantry|kisland|micro3|msink|toilet|tub|shower|wc|stall|sinks?)$/, /^(lane|candy|checkout|selfco)$/, /^(bed|mbed|fbed|nstand2?|dress_\w|wardrobe|bunk)$/, /^(g_\w+|cross|flower|opengrave|bigang)$/, /^(tlight|tpole|stopsign|schoolx|streetsign|stbanner|lamp|trash)$/, /^(ppost3|bpillar3|pillar|canopy)$/, /^(display|gshelf|freezer|fridge|counter|produce|rxshelf|wineshelf|shelf)$/, /^(boxcar|loco)$/, /^(pump|sedan|suv|pickup|van|hatch|police|truck|trailer|cab)$/];
  const pair = (a, b) => PAIR.some(r => r.test(a) && r.test(b));
  const area = P => { let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1] } return A / 2 };
  // the part two outlines share, and how deep one is in the other
  const cut = (P, Q) => { if (area(Q) < 0) Q = Q.slice().reverse(); let O = P; for (let i = 0; i < Q.length && O.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], sd = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), N = []; for (let j = 0; j < O.length; j++) { const p = O[j], q = O[(j + 1) % O.length], s = sd(p), t = sd(q); if (s >= 0) N.push(p); if (s >= 0 != t >= 0) { const k = s / (s - t); N.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]) } } O = N } return O };
  const deep = O => { if (O.length < 3) return 0; let m = 1e9; for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue; let w = 0; for (const p of O) w = Math.max(w, Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L); m = Math.min(m, w) } return m > 1e8 ? 0 : m };
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const L = V.PP.map(m => { const o = m.src, F = ftParts(m); let P = F.map(e => e.P); if (o && o.veh) { const v = cmVeh(o); if (v) { const c = Math.cos(v.a), s = Math.sin(v.a), l = v.L / 2, w = v.W / 2; P = [[[-l, -w], [l, -w], [l, w], [-l, w]].map(p => [v.x + p[0] * c - p[1] * s, v.y + p[0] * s + p[1] * c])] } } const b = P.length ? ftBox(P.map(p => ({ P: p }))) : null; return { m, P, G: F.filter(e => e.lo < 8).map(e => e.P), b, k: o ? o.veh || o.k : 'area', veh: !!(o && o.veh), n: nm(m) } }).filter(e => e.b);
  if (ONLY.includes('walls')) for (const e of L) { if (e.k == 'area' || e.veh) continue; let w_ = 0, wl = null; for (const w of V.W) { if (w.walk || PVLOW[w.s] || w.x1 < e.b[0] || w.x0 > e.b[2] || w.y1 < e.b[1] || w.y0 > e.b[3]) continue; for (const P of e.G) { const d = deep(cut(P, box(w.x0, w.y0, w.x1, w.y1))); if (d > w_) { w_ = d; wl = w } } } if (w_ >= MIN) say('walls', `${e.n} at ${R(e.m.src.x)},${R(e.m.src.y)}: ${w_.toFixed(1)} px in wall ${wl.w && wl.w.id || ''} (${wl.s} ${R(wl.x0)},${R(wl.y0)}–${R(wl.x1)},${R(wl.y1)}); its base ${e.b.map(R).join(',')}`) }
  if (ONLY.includes('overlap')) { const S_ = L.filter(e => e.k != 'area').sort((a, b) => a.b[0] - b.b[0]); for (let i = 0; i < S_.length; i++) for (let j = i + 1; j < S_.length && S_[j].b[0] < S_[i].b[2]; j++) { const a = S_[i], b = S_[j]; if (a.m.src && a.m.src === b.m.src) continue; /* two models of one thing: a truck and its trailer */ if (a.b[1] >= b.b[3] || b.b[1] >= a.b[3] || pair(a.k, b.k) && a.k != b.k) continue; let d = 0; for (const P of a.P) for (const Q of b.P) d = Math.max(d, deep(cut(P, Q))); if (d >= MIN) say('overlap', `${a.n} and ${b.n} at ${R((Math.max(a.b[0], b.b[0]) + Math.min(a.b[2], b.b[2])) / 2)},${R((Math.max(a.b[1], b.b[1]) + Math.min(a.b[3], b.b[3])) / 2)}: ${d.toFixed(1)} px in each other`) } }
  if (['lights', 'effects', 'backs'].some(k => ONLY.includes(k))) { const vb = o => { const v = cmVeh(o); if (!v) return null; const c = Math.abs(Math.cos(v.a)), t = Math.abs(Math.sin(v.a)), w = (v.L * c + v.W * t) / 2, h = (v.L * t + v.W * c) / 2; return [v.x - w, v.y - h, v.x + w, v.y + h] };
    const r = placeRules(D, L.filter(e => e.k != 'area' && !e.veh).map(e => ({ k: e.k, n: e.n, x: (e.b[0] + e.b[2]) / 2, y: (e.b[1] + e.b[3]) / 2 })), vb, o => { const e = L.find(q => q.m.src === o || q.m.src && q.m.src.id === o.id); return e && e.b }); for (const k of ['lights', 'effects', 'backs']) if (ONLY.includes(k)) for (const t of r[k]) say(k, t) }
  if (ONLY.includes('doors') && typeof cmDoorBlocks == 'function') for (const q of cmDoorBlocks(D)) say('doors', JSON.stringify(q).slice(0, 200));
  if (ONLY.includes('flat')) { const F = {}; for (const m of V.PP) { const o = m.src; if (!o || o.veh || m.v3 || m.tv) continue; const st = m.mdl && (m.P || []).some(b => b.t == 'stack'); if (st || !m.mdl) F[o.k + (st ? ' (a picture pulled up)' : ' (a flat picture)')] = (F[o.k + (st ? ' (a picture pulled up)' : ' (a flat picture)')] || 0) + 1 } for (const k in F) say('flat', k + ' ×' + F[k]) }
  return out;
};
(async () => {
  const br = await chromium.launch();
  try { for (const mid of MAPS) { const pg = await openMap(br, arg('html'), mid); await pg.evaluate('window.placeRules=' + placeRules); const r = await pg.evaluate(CHECK, [ONLY, MIN]), n = Object.values(r).reduce((a, b) => a + b.length, 0); console.log(`map ${mid}: ${n ? n + ' to look at' : 'nothing to look at'}`); for (const k of ONLY) { if (!r[k]) continue; console.log('  ' + k + ' ' + r[k].length); for (const t of r[k].slice(0, has('all') ? 999 : 60)) console.log('    ' + t) } await pg.close() } } finally { await br.close() }
})();
