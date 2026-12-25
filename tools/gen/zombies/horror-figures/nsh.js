// The Night Shift (type 51): a giant of a soldier asleep on his feet, a third taller than any survivor and twice as broad: a striped pyjama top far too small for him (it gapes between the buttons and ends above
// his belly), uniform trousers that stop above the ankles, felt slippers, a sleep mask with two closed eyes stitched on it, arms down to his knees. Bare-headed on this sheet; what only some of them have is a
// thin layer of its own, laid over the same frame: nsc the little nightcap, nst the teddy bear in his left hand (see "minus" in ../horrors.js). Other colours of the pyjamas: V in the json. See ../horrors.js
'use strict';
const { FIG, palette, axes, at, into, inside, bones, solids, step, WALK, RUN, RAD } = require('../horrors'), S = require('../../bosses/sculpt'), { add, lerp, nrm, sub, mix, cl } = S;
const pal = palette(), { C, R } = pal, LINE = C('#1a151f');
const SK = R('#465244', '#64745e', '#849475', '#a6b390'), PALE = R('#5f687c', '#8b94a6', '#b4bcc8', '#dbe0e6'), BLUE = R('#1c2342', '#2a3560', '#3d4c80', '#566a9e'), TRS = R('#262a21', '#3a4031', '#525a43', '#6c7456'), SLIP = R('#4a2029', '#74323c', '#9c4a50', '#c2706c'), SOLE = C('#c4b79e'),
  MASK = R('#33173a', '#54285a', '#74407a', '#966098'), LASH = C('#f6f0ff'), DROOL = C('#9cc4c0'), CAP = R('#222a4e', '#33406e', '#4a5b92', '#6b7fb4'), FLUFF = R('#8f8ca0', '#bab7c6', '#dedce6', '#f8f6fc'), MOUTH = C('#26121a'), TOOTH = C('#ded4b4'), HAIR = R('#26221f', '#3a342e', '#50483e', '#665c4e'), BTN = C('#f2dc9a'),
  TED = R('#4c2f1c', '#76492a', '#9c683c', '#c08e58'), TEDL = C('#dcb884'), TEDE = C('#120c0e');
const B = { hip: 26, hw: 6.2, th: 12.4, sh: 11.2, tl: 22.4, sw: 14.8, ua: 14, fa: 13, nk: -.6, hr: 6.4, ft: 2.8, sd: 3.4, nf: 3.6, hf: 2 };
const smooth = x => x * x * (3 - 2 * x), sin = (f, n, o = 0) => Math.sin((f / n + o) * 2 * Math.PI);
// ---------- how he stands, wakes, runs, listens, hits and falls ----------
function pose(a, f, n) {
  const u = f / n;
  // asleep: all his weight goes slowly from one foot to the other, the arms and the head come after it
  if (a === 'sleep') { const s = sin(f, n), l = sin(f, n, -.12), b = sin(f, n / 2, .1); return { z: -1.6 - .7 * Math.abs(s), y: 2.9 * s, x: -.4, lean: 13 + 1.4 * b, roll: -6.5 * s, tw: 3 * l, hd: [6 * l, 24 + 3 * b, 13 * l], L: [1.4, 1.6, 0, 0], R: [-1, -1.6, 0, 0], lh: { a: 1 + 4 * l, o: 13 + 5 * l, e: 15 }, rh: { a: 1 - 4 * l, o: 13 - 5 * l, e: 15 }, cap: 8 * l, br: b, ted: 7 * l }; }
  if (a === 'stir') { const s = f ? 1 : -1; return { z: -1, lean: 9, roll: 2 * s, hd: [26 * s, 6, 10 * s], L: [1.4, 1.6, 0, 0], R: [-1, -1.6, 0, 0], lh: { a: 8, o: 16, e: 26 }, rh: { a: 8, o: 16, e: 26 }, cap: -8 * s, br: 1.3, ted: 5 * s }; }
  // the jolt, then he stands up to all his height, then the head comes down
  if (a === 'wake') { const q = [[17, 26, 12, 30, -3], [-10, -24, 58, 58, 1.2], [10, -8, 40, 62, -2]][f]; return { z: q[4], lean: q[0], hd: [0, q[1], 0], L: [3, 3.4, 0, 0], R: [-3, -3.4, 0, 0], lh: { a: q[2] * .7, o: q[2], e: q[3] }, rh: { a: q[2] * .7, o: q[2], e: q[3] }, cap: [6, -30, 14][f], br: 1.8, open: 1, claw: 1, ted: [0, -24, 10][f] }; }
  if (a === 'run') { const L = step(RUN, u), Q = step(RUN, u + .5), s = sin(f, n), b = Math.abs(sin(f, n / .5)); return { z: 2.6 * Math.abs(sin(f, n, .06)) - 2, lean: 30, roll: 5 * s, tw: 13 * s, hd: [-10 * s, -24, 0], L: { t: L.t * .92, k: L.k * .9, o: 3 }, R: { t: Q.t * .92, k: Q.k * .9, o: 3 }, lh: { a: 74 + 17 * s, o: 16, e: 16 - 8 * s, i: 6 }, rh: { a: 74 - 17 * s, o: 16, e: 16 + 8 * s, i: 6 }, cap: -40 - 9 * b, open: 1, claw: 1, ted: -38 - 8 * b }; }
  if (a === 'walk') { const L = step(WALK, u), Q = step(WALK, u + .5), s = sin(f, n); return { z: .8 * Math.abs(s) - 1, lean: 5, roll: 5 * s, tw: 6 * s, hd: [-3 * s, 12, -9], L: { t: L.t * .74, k: L.k * .8, o: 2 }, R: { t: Q.t * .74, k: Q.k * .8, o: 2 }, lh: { a: 84 + 3 * s, o: 4, e: 3 }, rh: { a: 80 - 3 * s, o: 4, e: 3 }, cap: 13 * s, br: 0, ted: 11 * s }; }
  if (a === 'raise') { const q = smooth((f + 1) / n); return { z: mix(-2.6, 1.6, q), lean: mix(12, -17, q), hd: [0, mix(4, -4, q), 0], L: [6, 3.2, 0, 0], R: [-5, -3.2, 0, 0], lh: [mix(13, -7, q), mix(11, 5.4, q), mix(12, 54, q)], rh: [mix(13, -7, q), -mix(11, 5.4, q), mix(12, 54, q)], cap: mix(-10, 24, q), open: 1, fist: 1, br: 1.8, ted: mix(0, 50, q) }; }
  if (a === 'slam') { const q = [[36, 25, 11, -4.4], [47, 24, -11, -7.6], [39, 22, -10, -6]][f]; return { z: q[3], x: 3, lean: q[0], hd: [0, -16, 0], L: [12, 3.6, 0, 0], R: [-10, -3.6, 0, 10], lh: [q[1], 4.6, q[2]], rh: [q[1], -4.6, q[2]], cap: [-50, -26, 18][f], open: 1, fist: 1, ted: [-60, 0, 0][f] }; }
  // a hand behind the ear, first on this side, then on that
  if (a === 'listen') { const t = [-1, -1, 1, 1][f], k = f % 2; return { z: -1.6 - .5 * k, y: -1.6 * t, lean: 15, roll: 5 * t, tw: 9 * t, hd: [20 * t, 0, 22 * t], L: [3, 2.6, 0, 0], R: [-2, -2.6, 0, 0], lh: t < 0 ? [12, 9.6 - 1.6 * t, 27.4 + k * .6] : { a: 10, o: 22, e: 26 }, rh: t < 0 ? { a: 10, o: 22, e: 26 } : [12, -9.6 - 1.6 * t, 27.4 + k * .6], le: [-.2, 1, -.5], re: [-.2, -1, -.5], cap: 15 * t, br: k, ted: -10 * t }; }
  if (a === 'hit') return { z: -1.4, lean: -9, roll: 6, hd: [12, -20, 10], L: [4, 2.6, 0, 0], R: [-4, -2.6, 0, 0], lh: { a: 26, o: 36, e: 36 }, rh: { a: 8, o: 30, e: 26 }, cap: 28, open: 1, ted: 26 };
  // down: the knees go, he sinks onto them, tips over and lies there on his side as if it were his bed, one arm under his head, his legs drawn up
  const q = [[-2.5, 12, 0, 24], [-8, 26, 6, 34], [-12, 30, 30, 22], [-15.4, 22, 62, 8], [-18.2, 14, 86, 0], [-18.6, 12, 90, 0]][f]; return { z: q[0], x: 0, y: [0, 0, 3, 8, 11, 11][f], lean: q[1], roll: -q[2], hd: [0, 24, -10],
    L: [{ t: 12, k: 28, o: 6 }, { t: 38, k: 84, o: 6 }, { t: 40, k: 116, o: 10 }, [2, 16, 6, -40], [7, 19, 5.4, -30], [9, 17.4, 5, -30]][f], R: [{ t: 2, k: 22, o: 4 }, { t: 26, k: 84, o: 4 }, { t: 34, k: 116, o: 4 }, [-7, 24, 1.4, -40], [-2, 31, .6, -40], [0, 30, .4, -40]][f],
    lh: { a: [12, 24, 40, 62, 72, 74][f], o: 12, e: [18, 28, 42, 60, 66, 66][f] }, rh: { a: [10, 20, 40, 92, 118, 120][f], o: 8, e: [18, 30, 52, 60, 54, 54][f] }, cap: [10, -16, -24, 10, 24, 28][f], open: 0, ted: [0, -10, 0, 0, 0, 0][f] };
}
// what: 'cap' or 'ted' with it (for the layers), else bare
function draw(a, f, n, what) {
  const P = pose(a, f, n), J = bones(B, P), K = solids(), { cap, ell } = K, T = J.T, O = J.o, H = J.H, hc = J.hc, hp = v => at(hc, H, v), tp = v => at(O, T, v), br = (P.br || 0) * .45;
  for (const k of ['L', 'R']) { const g = J[k], G = 10 + (k === 'L' ? 0 : 2);
    cap(G, 'trs', add(g.h, [0, 0, 1.4]), g.k, 6.3, 5.1, { k: 3 }); cap(G, 'trs', g.k, lerp(g.k, g.a, .72), 5.1, 4.7, { k: 2 }); cap(G, 'ank', lerp(g.k, g.a, .7), add(g.a, [0, 0, .4]), 3.1, 2.9, { k: 0 });   // (the trousers stop short of the ankle)
    const M = axes(-g.s * 9, g.tp, 0), c = at(g.a, M, [2.2, 0, -1]); ell(G + 1, 'slip', c, [7.2, 4.6, 3.3], M); ell(G + 1, 'slip', at(g.a, M, [-2.2, 0, -.9]), [3.8, 3.9, 2.7], M); ell(G + 1, 'fluff', at(g.a, M, [5.4, 0, 1.9]), [2.1, 2.3, 1.9], M, { k: 0 }); }
  // the trunk: hips in the trousers, a belly nothing closes over, a chest and a back that burst out of the top, a bull's neck
  cap(18, 'trs', tp([-.4, 4.4, .2]), tp([-.4, -4.4, .2]), 6.7, 6.7, { k: 2 });
  ell(20, 'top', tp([2.5 + br * .6, 0, 6.6]), [9.4 + br, 10.9 + br, 7.3], T, { k: 4 }); ell(20, 'top', tp([1.4, 0, 13.4]), [9.2 + br, 12.6 + br, 7.6], T, { k: 5 }); ell(20, 'top', tp([-2.6, 0, 15.4]), [6.8, 11.4, 7.4], T, { k: 4 });
  cap(20, 'top', tp([.2, 9.2, 17.6]), tp([.2, -9.2, 17.6]), 5.9, 5.9, { k: 4 });
  cap(22, 'skin', tp([.6, 5.6, 20.4]), tp([2.6, 0, 22.2]), 3.4, 4.4, { k: 2.4 }); cap(22, 'skin', tp([.6, -5.6, 20.4]), tp([2.6, 0, 22.2]), 3.4, 4.4, { k: 2.4 });
  for (const s of [1, -1]) cap(23, 'collar', tp([8.4, s * 1.5, 18.2]), tp([2.4, s * 6.6, 21.6]), 1.7, 1.5, { k: 0 });
  for (const k of ['l', 'r']) { const g = J[k], G = 30 + (k === 'l' ? 0 : 3), c = lerp(g.e, g.h, .26); cap(G, 'slv' + k, g.s, g.e, 5.5, 4.6, { k: 2.4 }); cap(G, 'slv' + k, g.e, c, 4.6, 4.5, { k: 2 }); cap(G, 'cuff', lerp(g.e, g.h, .24), lerp(g.e, g.h, .3), 4.7, 4.7, { k: 0, no: 1 });
    // the bare forearm, as thick as another's leg, and a hand like a shovel
    cap(G + 1, 'skin', lerp(g.e, g.h, .3), lerp(g.e, g.h, .62), 3.9, 4.3, { k: 2 }); cap(G + 1, 'skin', lerp(g.e, g.h, .6), g.h, 4.3, 3.3, { k: 2 });
    ell(G + 1, 'skin', add(g.h, g.d, 1.8), P.fist ? [4.1, 4.1, 4.1] : [3.8, 3.8, 3.7], null, { k: 1.4 }); if (!P.fist) { let sd = [-g.d[1], g.d[0], 0]; sd = Math.hypot(sd[0], sd[1]) < .5 ? T[0] : nrm(sd); const up = nrm(S.cross(g.d, sd)); for (const q of [-1.5, -.5, .5, 1.5]) { const b = add(add(g.h, g.d, 3.4), sd, q * 1.95), fw = P.claw ? .75 : .3; cap(G + 1, 'skin', b, add(add(add(b, g.d, 2.9 - Math.abs(q) * .4), sd, q * .35), up, fw * (g.d[2] < -.6 ? 0 : -1.6)), 1.25, 1.15, { k: .5 }); }
      cap(G + 1, 'skin', add(add(g.h, g.d, .8), sd, 2.9), add(add(g.h, g.d, 3.4), sd, 4.7), 1.3, 1.1, { k: .6 }); } }
  // the head, small on such a body: a jaw like a drawer, big ears, stubble, the mask with its strap
  ell(40, 'skin', hp([0, 0, .8]), [6.3, 6, 6.3], H, { k: 2 }); ell(40, 'skin', hp([1.7, 0, -3.4 - (P.open ? 1.2 : 0)]), [5.8, 5.9, 3.7], H, { k: 2.2 }); for (const s of [1, -1]) ell(41, 'skin', hp([-.6, s * 6.4, -.6]), [1.8, 1.4, 2.6], H, { k: 0 }); ell(42, 'skin', hp([7, 0, -1.6]), [1.9, 1.9, 1.4], H, { k: 1 });
  ell(39, 'hair', hp([-.9, 0, 1.9]), [6.35, 6.25, 5.9], H, { k: 0, no: 1 });
  ell(43, 'mouth', hp([6.6, 0, -4.3 - (P.open ? .8 : 0)]), P.open ? [1.4, 3.3, 2.2] : [1.1, 2.3, .8], H, { k: 0, no: 1 }); for (const s of P.open ? [2, .7, -.7, -2] : [1.2, -1.2]) ell(44, 'tooth', hp([7.3, s, P.open ? -3.2 : -4.7]), [.6, .62, .8], H, { k: 0, no: 1 });
  for (const s of [1, -1]) cap(45, 'strap', hp([.8, s * 6.2, 1.5]), hp([-5.2, s * 3.6, 1.8]), 1.4, 1.4, { k: 0, no: 1 }); cap(45, 'strap', hp([-5.4, 3.6, 1.8]), hp([-5.4, -3.6, 1.8]), 1.5, 1.5, { k: 0, no: 1 });
  ell(46, 'mask', hp([3.5, 0, 1.6]), [4, 6.7, 2.9], H, { k: 1 }); for (const s of [1, -1]) ell(46, 'mask', hp([4.2, s * 3, .9]), [3.3, 3.5, 2.8], H, { k: 1.4 });
  // the little nightcap: pulled tight, a short limp tail with a bobble that swings (P.cap degrees)
  if (what === 'cap') { const w = (P.cap || 0) * RAD, c0 = hp([-1.6, 0, 6]), back = H[0], side = H[1], c1 = add(add(c0, H[2], 2.4), back, -2.6), sw = Math.sin(w), c2 = add(add(add(c1, side, -3.4 + 3.4 * sw), back, -2.6 - 3.6 * Math.max(0, -sw)), [0, 0, -1], 1.4 - 2.4 * Math.max(0, -sw)), c3 = add(add(add(c2, side, -1 + 2.6 * sw), back, -.8 - 3 * Math.max(0, -sw)), [0, 0, -1], 3.6 - 4.4 * Math.max(0, -sw));
    ell(50, 'cap', hp([-1.2, 0, 4.6]), [6.5, 6.6, 4], H, { k: 2 }); cap(50, 'cap', c0, c1, 4.4, 3.2, { k: 2 }); cap(50, 'cap', c1, c2, 3.2, 2.2, { k: 1.6 }); cap(50, 'cap', c2, c3, 2.1, 1.4, { k: 1.4 }); ell(51, 'fluff', add(c3, [0, 0, -1], 1), [2.1, 2.1, 2.1], null, { k: 0 });
    for (let i = 0; i < 10; i++) { const q = i / 10 * 2 * Math.PI, y = Math.sin(q), x = Math.cos(q); cap(52, 'fluff', hp([-1.1 + 6.6 * x, 6.7 * y, 3.9 + .8 * x]), hp([-1.1 + 6.6 * Math.cos(q + .63), 6.7 * Math.sin(q + .63), 3.9 + .8 * Math.cos(q + .63)]), 1.25, 1.25, { k: 1 }); } }
  // the teddy bear hangs from his left hand by one paw and swings (P.ted degrees forward)
  if (what === 'ted') { const w = (P.ted || 0) * RAD, h = add(J.l.h, J.l.d, 3.4), lie = a === 'die' && f > 2, dn = lie ? nrm([.5, .3, -.5]) : nrm([Math.sin(w), .1, -Math.cos(w)]), M = lie ? axes(20, 70, 0) : axes(12, -(P.ted || 0), 8), q = add(h, dn, 6.6), b = v => at(q, M, v);
    if (q[2] < 4.4) q[2] = 4.4; ell(60, 'ted', b([0, 0, -1.6]), [3.1, 3.4, 3.7], M, { k: 1 }); ell(61, 'ted', b([.4, .6, 3.7]), [3.1, 3.3, 3], M, { k: 1 }); for (const s of [1, -1]) { ell(61, 'ted', b([0, .6 + s * 2.7, 6.2]), [1, 1.35, 1.35], M, { k: .6 }); cap(62, 'ted', b([.6, s * 2, -4]), b([2.4, s * 2.9, -6]), 1.6, 1.5, { k: .6 }); ell(63, 'tede', b([3.2, .6 + s * 1.2, 4.3]), [.6, .62, .62], M, { k: 0, no: 1 }); }
    cap(62, 'ted', b([0, 2.6, .6]), h, 1.4, 1.2, { k: .6 }); cap(62, 'ted', b([.4, -2.6, .4]), b([1.4, -4.2, -2]), 1.4, 1.3, { k: .6 }); ell(63, 'tedl', b([3, .6, 2.9]), [1, 1.4, 1.1], M, { k: 0, no: 1 }); }
  // his stripes run down him, along the sleeves too
  const str = (v, p) => ((Math.floor(v / p) % 2) + 2) % 2, sl = g => q => { const d = nrm(sub(g.e, g.s)), e = nrm(sub(g.h, g.e)), p = q.p, up = S.dot(sub(p, g.e), e) > 0, ax = up ? e : d, r = sub(p, up ? g.e : g.s), k = Math.abs(ax[2]) > .8 ? [1, 0, 0] : [0, 0, 1], b = nrm(S.cross(ax, k)), c = S.cross(ax, b), an = Math.atan2(S.dot(r, b), S.dot(r, c)); return str(an * 4.8 + 40, 2.5) ? BLUE : PALE; };
  const mats = { skin: { ramp: SK, tex: h => Math.sin(h.p[0] * 2.3 + h.p[1] * 3.1 + h.p[2] * 1.3) > .9 ? -.07 : 0 }, ank: { ramp: SK }, hair: { ramp: HAIR, pick: h => { const q = inside(hc, H, h.p); return q[0] < 3.2 - q[2] * .1 && q[2] > .4 - q[0] * .1 ? null : SK; } }, trs: { ramp: TRS, tex: h => (Math.sin(h.p[0] * 3.1 + h.p[2] * 1.7) > .82 ? -.08 : 0) }, slip: { ramp: SLIP, pick: h => h.p[2] < .2 && h.n[2] < -.2 ? [SOLE, SOLE, SOLE, SOLE] : null }, fluff: { ramp: FLUFF, gain: 1.2 }, mouth: { flat: 1, ramp: [MOUTH] }, tooth: { flat: 1, ramp: [TOOTH] }, strap: { ramp: MASK }, collar: { ramp: PALE, gain: 1.15 }, cuff: { ramp: BLUE, gain: 1.1 },
    slvl: { ramp: PALE, pick: sl(J.l) }, slvr: { ramp: PALE, pick: sl(J.r) }, ted: { ramp: TED, gain: 1.1 }, tedl: { flat: 1, ramp: [TEDL] }, tede: { flat: 1, ramp: [TEDE] },
    // the top ends above the belly (its hem rides up in front) and gapes between the buttons
    top: { ramp: PALE, pick: h => { const q = inside(O, T, h.p), an = Math.atan2(q[1], q[0] + .5), hem = 4.6 + 1.5 * Math.cos(an) + (q[0] < 0 ? -1 : 0); if (q[2] < hem) return SK; if (q[2] < hem + 1.1) return BLUE;
      if (q[0] > 3 && q[2] < 18.6) { const p = 5.4, v = ((q[2] - 1.2) % p + p) % p, y = Math.abs(q[1]); if (y < 1 && (v < .7 || v > p - .7)) return [BTN, BTN, BTN, BTN]; const w = 3.1 * (1 - Math.abs(v / p - .5) * 2); if (y < w) return [SK[0], SK[1], SK[2], SK[2]]; if (y < w + .9) return BLUE; }
      return str(an * 11 + (q[1] > 0 ? .9 : -.9) + 60, 2.7) ? BLUE : PALE; } },
    // two closed eyes are stitched on the mask
    mask: { ramp: MASK, gain: 1.1 },
    cap: { ramp: CAP, pick: h => { const q = inside(hc, H, h.p); return str(q[2] * .9 + q[1] * .25 + 40, 2.3) ? null : [CAP[1], CAP[2], CAP[3], CAP[3]]; } } };
  const EY = [['#...#', '.###.'], ['#..#', '.##.'], ['#.', '.#']], marks = [1, -1].map(s => ({ p: hp([7.4, s * 3.1, 1.2]), n: nrm([0, 1, 2].map(i => H[0][i] + H[1][i] * s * .34)), c: { '#': LASH }, W: s > 0 ? EY : [EY[0], EY[1], ['.#', '#.']] }));
  // a thread out of the corner of his mouth while he sleeps, longer and longer, then it drops
  if (a === 'sleep' && f > 2 && f < 9) { const l = [0, 0, 0, 2, 3, 4, 5, 6, 3][f]; marks.push({ p: add(hp([6.4, 2, -5.6]), [0, 0, -l / 2]), n: H[0], c: { a: DROOL, b: LASH }, free: 1, W: [Array.from({ length: l }, (_, i) => i === l - 1 ? 'b' : 'a')] }); }
  return { parts: K.P, mats, marks, pts: [add(J.l.h, J.l.d, 3.4)], pitch: a === 'die' ? 14 + 20 * Math.max(0, (f - 1) / 4) : 0 };
}
// the other pyjamas (the same sheet, these colours changed when it is opened): wine red, bottle green
const V = [{ '#1c2342': '#3a1620', '#2a3560': '#5a2430', '#3d4c80': '#7c3a42', '#566a9e': '#a05a58', '#222a4e': '#3a1620', '#33406e': '#5a2430', '#4a5b92': '#7c3a42', '#6b7fb4': '#a86460' }, { '#1c2342': '#18302a', '#2a3560': '#25493c', '#3d4c80': '#3a6852', '#566a9e': '#5a8a6e', '#222a4e': '#18302a', '#33406e': '#25493c', '#4a5b92': '#3a6852', '#6b7fb4': '#64957a' }]
  .map(m => Object.entries(m).map(e => e.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))));
const D = { cell: [184, 176], anchor: [92, 108], pal, line: LINE, anims: { sleep: [10, 3.2], stir: [2, 2.4], wake: [3, 6, 1], run: [8, 15], walk: [8, 7], raise: [3, 9, 1], slam: [3, 14, 1], listen: [4, 1.8], hit: [1, 8, 1], die: [6, 8, 1] } };
FIG.nsh = Object.assign({ draw: (a, f, n) => draw(a, f, n), json: { V } }, D);
FIG.nsc = Object.assign({ draw: (a, f, n) => draw(a, f, n, 'cap'), minus: 'nsh', json: { V } }, D);
FIG.nst = Object.assign({ draw: (a, f, n) => draw(a, f, n, 'ted'), minus: 'nsh' }, D);
