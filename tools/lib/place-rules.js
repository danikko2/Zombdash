// Rules about where things stand on a map that need only the map itself (its document, as cmRead gives it): used by tools/place-audit.js in the
// real game and by tests/suites/section1-pass2.js, so what a polish pass put right stays right.
//   placeRules(D, L, vehBox, base)   D the map; L the things to look at [{k kind, n name, x, y at the ground}] (left out: every prop of the map);
//                              vehBox(o) → [x0, y0, x1, y1] of a vehicle (left out: vehicles are not looked at)
//   base(o) → the box a prop stands on, for the rule on backs (left out: not looked at)
//   → { lights: [words], effects: [words], backs: [words] }   (a crashed car, turned any other way than a quarter, may lean on a lamp)
// (one function, no outside names: it is also sent into the page as text)
'use strict';
function placeRules(D, L, vehBox, base) {
  const R = Math.round, out = { lights: [], effects: [], backs: [] };
  L = L || D.obj.filter(o => o.k && !o.dc && !o.fx && !o.veh).map(o => ({ k: o.k, n: o.k + ' ' + o.id, x: o.x, y: o.y - 3 }));
  // a lamp, a pole or a sign in a parking stall, against a parked car, in a driveway, in a road, or out in a lot on no island, edge or line
  const LT = /^(plight|lotlight4?|floodlight|lamp|tpole|flagpole|stopsign|schoolx|streetsign|signboard|monosign|parksign|gatesign|entrysign|pricesign|dirsign2?|hydrant|lotgate|lotgateup|foak|maple|oak_b)$/, ln = D.paths.filter(p => p.p == 'line' && p.pts.length == 2).map(p => [p.x + p.pts[0][0], p.y + p.pts[0][1], p.x + p.pts[1][0], p.y + p.pts[1][1]]), st = [];
  // a stall: two painted lines of one length side by side, 40 to 72 px apart
  for (let i = 0; i < ln.length; i++) for (let j = 0; j < ln.length; j++) { if (i == j) continue; const a = ln[i], b = ln[j]; if (Math.abs(a[0] - a[2]) < 1 && Math.abs(b[0] - b[2]) < 1) { const d = b[0] - a[0], h = Math.abs(a[3] - a[1]); if (d >= 40 && d <= 72 && h > 55 && h < 130 && Math.abs(Math.min(a[1], a[3]) - Math.min(b[1], b[3])) < 6) st.push([a[0], Math.min(a[1], a[3]), b[0], Math.max(a[1], a[3])]) } else if (Math.abs(a[1] - a[3]) < 1 && Math.abs(b[1] - b[3]) < 1) { const d = b[1] - a[1], h = Math.abs(a[2] - a[0]); if (d >= 40 && d <= 72 && h > 55 && h < 130 && Math.abs(Math.min(a[0], a[2]) - Math.min(b[0], b[2])) < 6) st.push([Math.min(a[0], a[2]), a[1], Math.max(a[0], a[2]), b[1]]) } }
  const pv = D.areas.filter(a => a.a == 'paving'), as = pv.filter(a => a.o && a.o.s == 'asphalt'), rd = D.paths.filter(p => p.p == 'road'), VB = vehBox ? D.obj.filter(o => o.veh && !/trailer/.test(o.veh) && !((o.r || 0) % 90)).map(o => [vehBox(o), o]).filter(q => q[0]) : [];
  for (const { k, n, x, y } of L) { if (!LT.test(k)) continue; const W = [];
    if (st.some(s => x > s[0] + 5 && x < s[2] - 5 && y > s[1] + 5 && y < s[3] - 5)) W.push('in a parking stall');
    const v = VB.find(([b]) => x > b[0] - 2 && x < b[2] + 2 && y > b[1] - 2 && y < b[3] + 2); if (v) W.push('against ' + v[1].veh + ' ' + v[1].id);
    if (as.some(a => a.w <= 130 && a.h <= 80 && x > a.x + 3 && x < a.x + a.w - 3 && y > a.y + 3 && y < a.y + a.h - 3)) W.push('in a driveway');
    if (/light|lamp|tpole/.test(k) && !W.length && !ln.some(l => Math.hypot(Math.max(Math.min(l[0], l[2]) - x, 0, x - Math.max(l[0], l[2])), Math.max(Math.min(l[1], l[3]) - y, 0, y - Math.max(l[1], l[3]))) < 12)) { const big = as.find(a => a.w > 130 && a.h > 130 && x > a.x + 16 && x < a.x + a.w - 16 && y > a.y + 16 && y < a.y + a.h - 16); if (big && !pv.some(a => a !== big && /grass|concrete|slabs/.test(a.o && a.o.s) && x >= a.x - 1 && x <= a.x + a.w + 1 && y >= a.y - 1 && y <= a.y + a.h + 1)) W.push('out in the lot, on no island, edge or line') }
    for (const r of rd) { const hw = (r.w || (r.o && r.o.lanes == 2 ? 144 : 96)) / 2; for (let i = 1; i < r.pts.length; i++) { const a = [r.x + r.pts[i - 1][0], r.y + r.pts[i - 1][1]], b = [r.x + r.pts[i][0], r.y + r.pts[i][1]], l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l2)); if (Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t) < Math.min(hw, 40)) { W.push('in the road'); i = 1e9 } } }
    if (W.length) out.lights.push(`${n} at ${R(x)},${R(y)}: ${[...new Set(W)].join(', ')}`) }
  // smoke, fire, sirens, blinkers with nothing under them that would make them (what is left when a bus is taken away)
  const hot = /^(firebarrel|barrel|kc_range\w*|grill|campring|bfplace|chimney|manhole|generator|gen3|oven|stove|candle|lantern|heli\w*|conveyor|ladle|furnace|cauld|brazier|forge)$/;
  // (sparks in a building fall from its ceiling: a broken lamp, a torn cable)
  const inside = o => (D.feats || []).some(f => f.f == 'roof' && o.x > f.x && o.x < f.x + f.w && o.y > f.y && o.y < f.y + f.h);
  for (const o of D.obj) { if (!o.fx || !/^(smoke|fire|blaze|siren|hazard|headlights|sparks|steam)$/.test(o.fx) || o.fx == 'sparks' && inside(o)) continue; const need = /siren|hazard|headlights/.test(o.fx); let b = null, bd = 1e9;
    for (const q of D.obj) { if (q.fx || q.dc && !/manhole|scorch/.test(q.dc) || !q.veh && !q.dc && (need || !hot.test(q.k))) continue; const v = q.veh && vehBox && vehBox(q), d = v ? Math.hypot(Math.max(v[0] - o.x, 0, o.x - v[2]), Math.max(v[1] - o.y, 0, o.y - v[3])) : Math.max(0, Math.hypot(q.x - o.x, q.y - o.y) - (q.veh ? 40 : 0)); if (d < bd) { bd = d; b = q } }
    for (const a of D.areas) if (/kline|furnace|vent|pit/.test(a.a)) { const d = Math.hypot(Math.max(a.x - o.x, 0, o.x - a.x - a.w), Math.max(a.y - o.y, 0, o.y - a.y - a.h)); if (d < bd) { bd = d; b = { k: a.a, id: a.id } } }
    if (bd > 34) out.effects.push(`${o.fx} ${o.id} at ${R(o.x)},${R(o.y)}: nothing under it (nearest ${b ? (b.veh || b.k || b.dc) + ' ' + b.id + ', ' + R(bd) + ' px' : 'none'})`) }
  // furniture that has a back, with that back to nothing: a stove, a washbasin or a television in the middle of a room, its front to a wall (Dave's House
  // is the measure: there all of it stands on walls). Seats, beds, tables and counters may stand free
  const BK = /^(toilet|wc|msink|tub|shower|kc_range|kc_sink|kc_base|kfridge\w*|kpantry|kcab_\w|gcab_\w|dress_\w|wardrobe|bookshelf|bfplace|fplace|tvs_\w+|vending|vend3|cooler|fcab\w*|safe|lockerx|trophy|cabinet|garageshelf|toolbox)$/;
  if (base) for (const o of D.obj) { if (!o.k || !BK.test(o.k) || (o.r || 0) % 90) continue; const b = base(o); if (!b) continue; const r = (((o.r || 0) % 360) + 360) % 360, inn = D.areas.some(a => a.a == 'floor' && o.x > a.x && o.x < a.x + a.w && o.y > a.y && o.y < a.y + a.h); if (!inn) continue;
    let near = 1e9; for (const w of D.walls) { const x1 = w.x + w.w, y1 = w.y + w.h, ov = r % 180 ? Math.min(b[3], y1) - Math.max(b[1], w.y) : Math.min(b[2], x1) - Math.max(b[0], w.x); if (ov < 4) continue; const d = r == 0 ? b[1] - y1 : r == 90 ? w.x - b[2] : r == 180 ? w.y - b[3] : b[0] - x1; if (d > -8) near = Math.min(near, Math.abs(d)) }
    // or to another one's back (two rows of shelves back to back)
    for (const q of D.obj) { if (near <= 12 || q === o || !q.k || !BK.test(q.k) || Math.abs(((((q.r || 0) - (o.r || 0)) % 360) + 360) % 360 - 180) > 1) continue; const e = base(q); if (!e) continue; const ov = r % 180 ? Math.min(b[3], e[3]) - Math.max(b[1], e[1]) : Math.min(b[2], e[2]) - Math.max(b[0], e[0]); if (ov < 4) continue; const d = r == 0 ? b[1] - e[3] : r == 90 ? e[0] - b[2] : r == 180 ? e[1] - b[3] : b[0] - e[2]; if (d > -8) near = Math.min(near, Math.abs(d)) }
    if (near > 12) out.backs.push(`${o.k} ${o.id} at ${R(o.x)},${R(o.y)}: its back ${near > 1e8 ? 'to no wall' : R(near) + ' px from a wall'}`) }
  return out;
}
module.exports = { placeRules };
