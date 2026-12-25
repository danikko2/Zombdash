// Thin Air (type 55): a lean soldier in a suit of small dark scales, hood up, face wrapped, two round goggles, a long knife; he goes bent and on his toes. What one mostly sees of him is made in the game (a shimmer); this is
// how he looks when he flickers. See ../horrors.js
'use strict';
const { FIG, palette, axes, at, into, inside, bones, solids, step, WALK, RUN, RAD } = require('../horrors'), S = require('../../bosses/sculpt'), { add, lerp, nrm, sub, mix, cl } = S;
const pal = palette(), { C, R } = pal, LINE = C('#0e1418');
const SUIT = R('#1c2a30', '#2f454c', '#4c6a70', '#7a9c9e'), SCL = R('#28424a', '#41646a', '#69928f', '#a8cec4'), DRK = R('#12181c', '#1f2a30', '#33434a', '#506870'), GLOW = C('#8ffff0'), GLOWD = C('#2f9f98'), WRAP = R('#3a3c38', '#5a5d54', '#7f8274'), BLADE = R('#6d8088', '#aebec4', '#e8f4f6', '#ffffff'), GRIP = C('#1a1a1c'), BOOT = R('#101416', '#20282c', '#364248');
const B = { hip: 16, hw: 3.3, th: 7.8, sh: 7, tl: 12.4, sw: 6.6, ua: 7, fa: 7, nk: .8, hr: 5.4, ft: 2.2, sd: 1.4, nf: 1.2, hf: 1.2 };
const sin = (f, n, o = 0) => Math.sin((f / n + o) * 2 * Math.PI);
function pose(a, f, n) {
  const u = f / n, s = sin(f, n), L = step(a === 'run' ? RUN : WALK, u), Q = step(a === 'run' ? RUN : WALK, u + .5);
  if (a === 'stand') return { z: -4.2 + .3 * s, lean: 30, hd: [10 * s, -20, 0], L: { t: 48, k: 60, o: 8 }, R: { t: 6, k: 50, o: 8 }, lh: [12, 6, 8], rh: [3.4, -8.6, 6.4], kn: .5 };
  if (a === 'walk') return { z: -4 + .6 * Math.abs(s), lean: 32, tw: 5 * s, roll: 2 * s, hd: [-4 * s, -20, 0], L: { t: L.t + 24, k: L.k + 40, o: 5 }, R: { t: Q.t + 24, k: Q.k + 40, o: 5 }, lh: [11.6 + 1.4 * s, 5.8, 8.6], rh: [3 - 1.4 * s, -8.4, 6.6], kn: .5 };
  if (a === 'run') return { z: -2 + 1.2 * Math.abs(sin(f, n, .06)), lean: 44, tw: 8 * s, roll: 2 * s, hd: [-6 * s, -34, 0], L: { t: L.t + 6, k: L.k + 12 }, R: { t: Q.t + 6, k: Q.k + 12 }, lh: [6 - 4 * s, 7.4, 6], rh: [-4 + 3 * s, -9.4, 5], kn: .1 };
  if (a === 'knife') { const q = [[26, -2.4, 4, -9, 15], [10, -.8, 0, -8, 25], [4, 0, -1.6, -7, 28]][f]; return { z: q[1] - 1, lean: q[0], hd: [0, -10, 0], L: { t: 26, k: 30, o: 6 }, R: { t: -10, k: 20, o: 6 }, lh: [9, 5, 13], rh: [q[2], q[3], q[4]], re: [-.5, -1, .4], kn: 1 }; }
  if (a === 'stab') { const q = [[34, 13, -3, 15], [44, 16, -.6, 8], [38, 13, -2, 7]][f]; return { z: -3, x: 3, lean: q[0], tw: 16, hd: [-8, -22, 0], L: { t: 44, k: 40, o: 5 }, R: { t: -28, k: 16, o: 5 }, lh: [2, 9, 8], rh: [q[1], q[2], q[3]], kn: -.7 }; }
  if (a === 'hit') return { z: -1, lean: f ? -12 : -6, roll: 8, hd: [20, -10, 12], L: { t: 16, k: 18, o: 7 }, R: { t: -12, k: 18, o: 7 }, lh: [5, 12, 17], rh: [2, -13, 14], kn: .4 };
  const q = [[-3, 0, 0], [-6, -14, 18], [-11, -40, 44], [-13, -70, 40], [-13.2, -84, 30]][f]; return { z: q[0], x: -f * 2, lean: q[1], roll: q[2] * .4, tw: q[2], hd: [f * 8, 4, f * 6], L: { t: [20, 50, 74, 84, 86][f], k: [24, 70, 70, 30, 14][f], o: 14 }, R: { t: [-4, 30, 60, 70, 84][f], k: [20, 66, 90, 62, 34][f], o: 8 }, lh: { a: [30, 70, 110, 120, 126][f], o: 46, e: 16 }, rh: { a: [30, 60, 80, 70, 64][f], o: 50, e: 20 }, down: f };
}
function draw(a, f, n) {
  const P = pose(a, f, n), J = bones(B, P), K = solids(), { cap, ell } = K, T = J.T, O = J.o, H = J.H, hc = J.hc, hp = v => at(hc, H, v), tp = v => at(O, T, v);
  for (const k of ['L', 'R']) { const g = J[k], G = 10 + (k === 'L' ? 0 : 3), M = axes(-g.s * 8, g.tp, 0); cap(G, 'suit', add(g.h, [0, 0, .4]), g.k, 3.4, 2.5); cap(G, 'suit', g.k, g.a, 2.5, 2); ell(G + 1, 'drk', add(g.k, [1, 0, .2]), [1.9, 2.4, 2.3], null, { k: .6 }); ell(G + 2, 'boot', at(g.a, M, [1.5, 0, -.8]), [4, 2.2, 1.9], M); cap(G + 2, 'boot', g.a, lerp(g.a, g.k, .3), 2.3, 2.4); }
  ell(20, 'suit', tp([0, 0, 2]), [4, 4.7, 3.6], T, { k: 3 }); ell(20, 'suit', tp([.4, 0, 8.4]), [4.6, 6, 5], T, { k: 3 }); cap(20, 'suit', tp([0, 4, 11]), tp([0, -4, 11]), 2.6, 2.6, { k: 3 }); cap(21, 'drk', tp([.2, 3.2, 1]), tp([.2, -3.2, 1]), 4.3, 4.3, { k: 0 }); for (const s of [1, -1]) ell(22, 'drk', tp([3.4, s * 3, .6]), [1.4, 1.6, 1.8], T, { k: 0 });
  // two dark straps cross on his chest and back, a small box of lights between the shoulders
  for (const s of [1, -1]) { cap(23, 'drk', tp([4.4, s * 3.8, 12]), tp([4.4, -s * 3, 4]), .8, .8, { k: 0, no: 1 }); cap(23, 'drk', tp([-4, s * 3.8, 12]), tp([-3.8, -s * 3, 4]), .8, .8, { k: 0, no: 1 }); } ell(24, 'box', tp([-4.6, 0, 9]), [1.6, 2.6, 2.4], T, { k: 0 });
  for (const k of ['l', 'r']) { const g = J[k], G = 30 + (k === 'l' ? 0 : 4); cap(G, 'suit', g.s, g.e, 2.6, 2.1); cap(G, 'suit', g.e, g.h, 2.1, 1.7); cap(G + 1, 'drk', lerp(g.e, g.h, .3), lerp(g.e, g.h, .8), 2.1, 1.9, { k: 0 }); ell(G + 2, 'boot', add(g.h, g.d, .5), [1.8, 1.8, 1.8], null, { k: 0 }); }
  // the knife: P.kn how far its point leans forward from up (1 up … -1 down)
  if (!(P.down > 1)) { const g = J.r, k = P.kn == null ? .5 : P.kn, d = nrm([Math.cos(k * 1.5), 0, Math.sin(k * 1.5)]), h = add(g.h, g.d, .8); cap(38, 'grip', add(h, d, -2.2), add(h, d, 1.6), .8, .8, { k: 0, no: 1 }); cap(39, 'blade', add(h, d, 2), add(h, d, 10.5), 1.25, .45, { k: 0 }); J.tip = add(h, d, 10.5); } else J.tip = J.r.h;
  // hood, wrapped face, goggles
  ell(40, 'wrap', hp([.8, 0, -.8]), [4.9, 4.4, 5], H, { k: 2 }); ell(42, 'hood', hp([-1, 0, .8]), [5.8, 5.5, 5.9], H, { k: 2 }); cap(42, 'hood', hp([-3.4, 0, 3.6]), hp([-6, 0, 1.4]), 3.2, 1.6, { k: 2 }); cap(42, 'hood', hp([-2.6, 3, -3.6]), hp([-2.6, -3, -3.6]), 2.5, 2.5, { k: 2.4 });
  for (const s of [1, -1]) { cap(44, 'drk', hp([4.2, s * 2, .6]), hp([5.6, s * 2, .6]), 1.8, 1.8, { k: 0 }); ell(45, 'lens', hp([6.8, s * 2, .6]), [.9, 1.45, 1.45], H, { k: 0, no: 1 }); }
  const mats = { drk: { ramp: DRK }, boot: { ramp: BOOT }, wrap: { ramp: WRAP, tex: h => { const q = inside(hc, H, h.p); return Math.floor(q[2] * .8 + q[1] * .3 + 40) % 2 ? -.12 : .05; } }, blade: { ramp: BLADE, gain: 1.35 }, grip: { flat: 1, ramp: [GRIP] }, lens: { flat: 1, ramp: [GLOW] }, box: { ramp: DRK, pick: h => { const q = inside(tp([-4.6, 0, 9]), T, h.p); return q[0] < -.6 && Math.abs(Math.abs(q[1]) - 1) < .6 && Math.abs(q[2]) < .8 ? [GLOWD, GLOWD, GLOW, GLOW] : null; } },
    suit: { ramp: SUIT, pick: h => { const q = inside(O, T, h.p), r = Math.floor(q[2] / 1.7 + 40), c = Math.floor(q[1] / 1.9 + (r % 2 ? .5 : 0) + 40); return (r * 7 + c * 5) % 4 === 0 ? SCL : null; } }, hood: { ramp: SUIT, pick: h => { const q = inside(hc, H, h.p), r = Math.floor(q[2] / 1.7 + 40), c = Math.floor(q[1] / 1.9 + (r % 2 ? .5 : 0) + 40); return (r * 5 + c * 7) % 4 === 0 ? SCL : null; } } };
  return { parts: K.P, mats, pts: [J.tip, J.r.h], pitch: a === 'die' ? 14 + 18 * Math.max(0, (f - 1) / 3) : 0 };
}
FIG.gsd = { cell: [96, 88], anchor: [48, 66], pal, line: LINE, draw, gap: 2.2, anims: { stand: [2, 1.4], walk: [8, 10], run: [8, 15], knife: [3, 8, 1], stab: [3, 14, 1], hit: [2, 10], die: [5, 9, 1] } };
