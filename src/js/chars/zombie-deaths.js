//# chars/zombie-deaths.js — zombie deaths: weapon impacts, a bending body that falls with weight, static bodies
// (the death-animation brief, Dec 8 2026). Replaces the falling and lying of chars/zombie-looks.js (zlDie, zlDeadDraw);
// the test switch "Old deaths" (dold) brings those back for comparison. Blood (ZLBLOOD), the body cap, the 40 s on the
// ground and the breakdown into the ground (ZLDEAD.life, brk, max) are shared with the old ones and kept as they were.
//
// How a body is drawn: the zombie's own look, in pieces. The head and the torso are the look's drawn picture (the atlas),
// each turned on its own (the head lags and settles); the arms and legs are drawn fresh every frame with the same limb
// painter as the rig (pxLimb), so elbows and knees really bend and nothing gets stretched. Its parts are composed into a
// small picture of its own (a slot on a shared page), then the lower edge of the body gets a darker band (its side, so it
// keeps some thickness on the ground) and a contact shadow is drawn under it. While it falls the picture is redrawn each
// frame; once it has settled the picture stays and drawing it is one image copy: the 160 bodies on the ground cost about
// what 160 small sprites cost.
//
// Numbers are data: weapon impact profiles (ZLIMP), which weapon uses which (ZLWPN), zombie weight and resistances
// (ZLWT), and switches (ZLDG). All of them are in GAME BALANCE → Deaths (test mode), saved on the device and shared as a
// code. The Death test switch adds keys to try it (see dtDeathKeys).

// ---------- data ----------
// A profile: str (0-100, how hard; picks the falls and sets limb swing), kb [min, max] knock-back and air [min, max] height
// in body heights (ZLBH px), dur [min, max] ms, rot (how much the body turns over in the air), loose (limb swing), knee
// (how much the knees give way), bounce (0-1 on landing), slide (share of the knock-back done sliding after landing),
// range (px: strength fades smoothly with distance from the shooter, or from a blast's centre, to about a third at this
// distance, never a hard line), min (the weakest it gets, far away), hit (hit reactions: x on this profile's strength),
// ways (weights of the falls below).
const ZLBH = 44;
const ZLWAYS = [['back', 'Backward collapse'], ['front', 'Forward collapse'], ['side', 'Sideways collapse'], ['knees', 'Knees first'], ['stumble', 'Stumble and fall'],
  ['hard', 'Forceful backward fall'], ['air', 'Airborne knock-back'], ['tumble', 'Airborne tumble'], ['slide', 'Ground impact and slide']];
const ZLIMP = {
  pistol: { n: 'Pistol', str: 15, kb: [0, .15], air: [0, 0], dur: [400, 550], rot: .2, loose: .45, knee: 1, bounce: 0, slide: 0, range: 500, min: 0.35, hit: 1, ways: { back: 3, front: 1, side: 2, knees: 4, stumble: 2, hard: 0, air: 0, tumble: 0, slide: 0 } },
  smg: { n: 'SMG', str: 22, kb: [.1, .3], air: [0, .03], dur: [400, 550], rot: .3, loose: .55, knee: .9, bounce: 0, slide: 0, range: 400, min: 0.3, hit: 1, ways: { back: 3, front: 0, side: 2, knees: 2, stumble: 4, hard: 1, air: 0, tumble: 0, slide: 0 } },
  rifle: { n: 'Rifle', str: 35, kb: [.2, .5], air: [0, .08], dur: [450, 650], rot: .4, loose: .7, knee: .7, bounce: .1, slide: 0, range: 700, min: 0.4, hit: 1, ways: { back: 3, front: 0, side: 1, knees: 1, stumble: 2, hard: 3, air: 0, tumble: 0, slide: 1 } },
  laser: { n: 'Laser', str: 55, kb: [.4, .8], air: [.05, .2], dur: [500, 700], rot: .7, loose: .8, knee: .5, bounce: .15, slide: 0, range: 550, min: 0.35, hit: 1, ways: { back: 1, front: 0, side: 1, knees: 0, stumble: 0, hard: 4, air: 3, tumble: 1, slide: 1 } },
  shotgun: { n: 'Shotgun', str: 85, kb: [.8, 1.5], air: [.15, .4], dur: [550, 850], rot: .9, loose: 1, knee: .3, bounce: .25, slide: 0, range: 90, min: .06, hit: 1, ways: { back: 0, front: 0, side: 0, knees: 0, stumble: 0, hard: 3, air: 5, tumble: 1, slide: 3 } },
  rocket: { n: 'Rocket / blast', str: 100, kb: [1.5, 3], air: [.4, 1.2], dur: [700, 1200], rot: 1.2, loose: 1, knee: .2, bounce: .3, slide: 0, range: 90, min: 0.3, hit: 1, ways: { back: 0, front: 0, side: 0, knees: 0, stumble: 0, hard: 1, air: 4, tumble: 4, slide: 1 } }
};
// which profile each gun uses (by WP index); a gun not listed uses pistol, a blast (no bullet) uses rocket
const ZLWPN = { 0: 'pistol', 1: 'smg', 2: 'shotgun', 3: 'rifle', 4: 'rocket', 5: 'shotgun', 6: 'rifle', 7: 'laser', 8: 'smg', 9: 'shotgun', 10: 'laser', 11: 'rifle', 12: 'pistol', 13: 'rifle', 14: 'rifle', 15: 'rifle', 16: 'pistol', 17: 'pistol', 18: 'pistol' };
// zombie types (ZT index): w weight (heavier: less push and height, slower fall, harder landing), kbRes / airRes / rotRes
// (multipliers on knock-back, height, turning over), fall (speed of the fall, 1 normal), slam (landing bump), limbs (limb
// swing), mom (how much its own running carries it forward when a light gun kills it). Types without looks yet are
// listed so they are ready when they get them.
const ZLWT = { 0: { n: 'Walker', w: 1, kbRes: 1, airRes: 1, rotRes: 1, fall: 1, slam: 1, limbs: 1, mom: .3 }, 1: { n: 'Runner', w: .9, kbRes: 1, airRes: 1, rotRes: 1, fall: 1.1, slam: 1, limbs: 1.1, mom: 1 },
  2: { n: 'Brute', w: 2, kbRes: .6, airRes: .5, rotRes: .5, fall: .75, slam: 1.6, limbs: .7, mom: .2 }, 4: { n: 'Splitter', w: 1.3, kbRes: .8, airRes: .8, rotRes: .8, fall: .9, slam: 1.2, limbs: .9, mom: .3 } };
// switches: on (the new deaths), imp (weapons change the death; off: every kill uses pistol), limbs (arms and legs move on
// their own; off: they keep the standing pose), air (bodies can leave the ground), rand (random poses and variations),
// coll (bodies stop at walls), simple (past `active` falling bodies, the farthest are redrawn less often), active (bodies
// drawn in full every frame), elbows (1: arms bend at the elbow; 0: straight arms, as the walking sprites have), shadow (0 none, 1 contact shadow, 2 shadow plus the body's darker side), speed (death
// animation speed: .25 is slow motion), side (px of darker side on the ground).
const ZLDG = { on: 1, imp: 1, elbows: 0, limbs: 1, air: 1, rand: 1, coll: 1, simple: 1, active: 28, shadow: 2, speed: 1, side: 1, pause: 0, step: 0 };

// Hit reactions (a shot that doesn't kill), by the same profiles, distance fade and zombie weight as the deaths:
// mode 0 none, 1 animation only (recoil and a lean back), 2 animation and a real push back; push: px/s of push at full
// strength (on top of the game's own knock-back); recoil: px the sprite jumps back; lean: how far it leans back (share of
// its height); time: seconds the reaction lasts; minStr: weaker hits than this don't react.
// kbFade: how much the game's own knock-back on a hit (every shot pushes a zombie ~15 px) fades with distance by the
// gun's profile, 0 not at all (as before), 1 fully (a far shotgun hardly pushes)
const ZLHIT = { mode: 1, push: 90, recoil: 3, lean: .18, time: .22, minStr: .05, kbFade: 1 };
// the game's knock-back on this hit, faded by the gun's distance fade (runs on every hit, kill or not)
function zdKbFade(z) {
  if (!ZLHIT.kbFade || !zdOn() || !ZLDG.imp) return; const h = z._zh || [0, 0, null], b = h[2]; if (!b || !zdSrc(b)) return;
  const I = ZLIMP[ZLWPN[b.g] || 'pistol'] || ZLIMP.pistol, f = 1 - ZLHIT.kbFade * (1 - zdFall(I, zdDist(z, b)));
  z.kx *= f; z.ky *= f;
}
function zdHit(z) {
  if (!ZLHIT.mode || !zdOn()) return; const h = z._zh || [0, 0, null], b = h[2], T = ZLWT[z.t] || ZLWT[0];
  let prof = 'pistol'; if (ZLDG.imp) { if (b) prof = ZLWPN[b.g] || 'pistol'; else if (Math.hypot(h[0], h[1]) >= ZLDEAD.boomK) prof = 'rocket' }
  const I = ZLIMP[prof] || ZLIMP.pistol, d = b ? zdDist(z, b) : prof == 'rocket' ? Math.hypot(h[0], h[1]) / 4 : 0;
  const s = I.str / 100 * zdFall(I, d) * I.hit / Math.sqrt(T.w); if (s < ZLHIT.minStr) return;
  let dx = h[0], dy = h[1]; const n = Math.hypot(dx, dy); if (!n) return; dx /= n; dy /= n;
  z._hr = [ZLDEAD.now, dx, dy, Math.min(1.5, s)];
  if (ZLHIT.mode >= 2) { z.kx = (z.kx || 0) + dx * ZLHIT.push * s * T.kbRes; z.ky = (z.ky || 0) + dy * ZLHIT.push * s * T.kbRes }
}
// drawing a reacting zombie: its sprite jumps back and leans away from the shot (feet stay put), then recovers
{ const zs0 = zsp; zsp = function (z, T) {
  const r = z && z._hr; if (!r || !ZLHIT.mode || typeof X == 'undefined') return zs0.apply(this, arguments);
  const a = (ZLDEAD.now - r[0]) / ZLHIT.time; if (a >= 1 || a < 0) { z._hr = null; return zs0.apply(this, arguments) }
  const k = Math.sin(Math.PI * Math.min(1, a * 1.6)) * (1 - a * .4) * r[3], fx = z.x, fy = z.y + 18;
  X.save(); X.translate(fx + r[1] * ZLHIT.recoil * k, fy + r[2] * ZLHIT.recoil * k * .5); X.transform(1, 0, -r[1] * ZLHIT.lean * k, 1, 0, 0); X.translate(-fx, -fy);
  try { return zs0.apply(this, arguments) } finally { X.restore() } }; zsp.base = zs0.base || zs0 }   // base: the sprite drawing underneath (tests read it)

// ---------- the body's slot picture ----------
const ZLDW = 96, ZLDH = 72, ZLDHX = 48, ZLDHY = 40, ZLDGY = 60;    // slot size; the hips' place in it when standing; the ground row
const ZLDS = { cv: null, g: null, cols: 16, n: 0, free: [], buf: null, img: null, small: [] };
// a falling body is redrawn every frame into a small canvas of its own (sending a small picture to the graphics card is
// cheap; changing the big page every frame is not); once it has settled its last picture is copied to the page once
const ZLDSM = 160;
function zdSmall() { const s = ZLDS.small.pop(); if (s) return s; if (zdSmall.n >= ZLDSM) return null; try { const c = document.createElement('canvas'); c.width = ZLDW; c.height = ZLDH; const g = c.getContext('2d'); if (!g || !g.putImageData) return null; zdSmall.n = (zdSmall.n || 0) + 1; return { cv: c, g } } catch (e) { return null } }
function zdPage() {
  if (ZLDS.cv !== null) return ZLDS.cv; ZLDS.cv = false;
  try { ZLDS.n = ZLDEAD.max + 40; const rows = Math.ceil(ZLDS.n / ZLDS.cols), c = document.createElement('canvas'); c.width = ZLDW * ZLDS.cols; c.height = ZLDH * rows;
    const g = c.getContext('2d'); if (!g || !g.putImageData) return false; ZLDS.cv = c; ZLDS.g = g; ZLDS.free = []; for (let i = ZLDS.n - 1; i >= 0; i--) ZLDS.free.push(i);
    ZLDS.buf = pxNew(ZLDW, ZLDH); ZLDS.img = typeof ImageData == 'function' ? new ImageData(ZLDS.buf.d, ZLDW, ZLDH) : null } catch (e) { ZLDS.cv = false }
  return ZLDS.cv;
}
// a small seeded random (each body's own), so one death event (seed and numbers) gives the same fall on every screen
const zdRng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const zdLerp = (a, b, t) => a + (b - a) * t, zdSm = (a, b, p) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t) };

// ---------- a death ----------
// where a bullet was fired from: the game clears b.px/b.py after a bullet's first frame, so its firing point is kept
// (b.sx/b.sy, set by the update hook below) or, failing that, the shooter (b.o) is used
const zdSrc = b => !b ? null : b.sx != null ? [b.sx, b.sy] : b.px != null ? [b.px, b.py] : b.o && b.o.x != null ? [b.o.x, b.o.y - 8] : null;
const zdDist = (z, b) => { const o = zdSrc(b); return o ? Math.hypot(z.x - o[0], z.y - o[1]) : 0 };
// a profile's strength at distance d px: 1 close, then a smooth fade (to about a third at `range`), never below `min`
const zdFall = (I, d) => I.range > 0 ? I.min + (1 - I.min) * Math.exp(-d / I.range) : 1;
// The death event: everything needed to replay this fall on another screen (for online play later: send it, not limbs).
function zdEvent(z) {
  const h = z._zh || [0, 0, null], b = h[2], Q = (MPn && z.tg) || P || z, T = ZLWT[z.t] || ZLWT[0];
  let prof = 'pistol', str = 1;
  if (ZLDG.imp) { if (b) prof = ZLWPN[b.g] || 'pistol'; else if (Math.hypot(h[0], h[1]) >= ZLDEAD.boomK) prof = 'rocket' }
  const I = ZLIMP[prof] || ZLIMP.pistol;
  let dx = h[0], dy = h[1];
  // strength fades smoothly with distance: from the shooter for guns, from the centre for blasts
  const dist = b ? zdDist(z, b) : prof == 'rocket' ? Math.hypot(h[0], h[1]) / 4 : 0; str = zdFall(I, dist);
  if (z._pel > 1 && prof == 'shotgun') str = Math.min(1, str * (1 + (z._pel - 1) * .08));                                         // more pellets, harder
  if (!dx && !dy) { dx = z.x - Q.x; dy = z.y - Q.y } if (!dx && !dy) dx = 1;
  const n = Math.hypot(dx, dy); dx /= n; dy /= n;
  // its own momentum: a running zombie killed by a light gun carries on forward
  // how fast it was really moving (px a frame, smoothed by the frame hook) against its type's top speed decides how much
  const zd = z.zd ?? 0, mvx = z._mvx || 0, mvy = z._mvy || 0, spd = Math.hypot(mvx, mvy) * 60, top = ((ZT[z.t] || {}).sp || 65) * (z.spm || 1);
  const mom = T.mom * (1 - I.str / 100) * Math.min(1, spd / Math.max(1, top));
  if (mom > 0) { const m = Math.hypot(mvx, mvy) || 1; dx = dx * (1 - mom) + mvx / m * mom; dy = dy * (1 - mom) + mvy / m * mom }
  ZLDT.last = (I.n || prof) + ' ' + Math.round(str * 100) + '% at ' + Math.round(dist) + ' px';
  return { x: z.x, y: z.y + 16, lk: z.lk, t: z.t, zd, prof, str, dx, dy, run: mom * spd, seed: (Math.random() * 4294967296) >>> 0 };
}
const ZLDPOOL = [];
function zdStart(e) {
  const I = ZLIMP[e.prof] || ZLIMP.pistol, T = ZLWT[e.t] || ZLWT[0], R = zdRng(e.seed), r = (a, b) => ZLDG.rand ? zdLerp(a, b, R()) : (a + b) / 2;
  const L = ZLLOOK[e.lk], Bd = L && L.body && ZLP.body && ZLP.body[L.body], row = ZLD5.indexOf(ZLDIR[e.zd]), dk = ZLD5[row];
  if (!Bd || !Bd[dk] || !zdPage() || !ZLDS.free.length) return null;
  // which fall: weighted by the profile (a fall in the air needs air allowed)
  // a weak hit (far away, or the edge of a blast) falls more like a pistol kill: the falls blend toward pistol's by strength
  const W = {}, PW = ZLIMP.pistol.ways, sb = Math.max(0, Math.min(1, e.str)); for (const k in I.ways) W[k] = I.ways[k] * sb + (PW[k] || 0) * (1 - sb); if (!ZLDG.air) { W.air = 0; W.tumble = 0 } let tot = 0; for (const k in W) tot += W[k];
  let way = 'back'; if (tot > 0) { let q = (ZLDG.rand ? R() : .5) * tot; for (const k in W) { q -= W[k]; if (q <= 0 && W[k] > 0) { way = k; break } } }
  const s = e.str, w = T.w, kb = r(I.kb[0], I.kb[1]) * s * T.kbRes / Math.sqrt(w) * ZLBH, airH = ZLDG.air && /air|tumble|slide|hard/.test(way) ? r(I.air[0], I.air[1]) * s * T.airRes / w * ZLBH : 0;
  // a zombie running when a light gun kills it carries on: it falls the way it ran and slides on (run: px/s of its own
  // momentum; ZLWT.mom sets how much counts)
  if ((e.run || 0) > 25) way = R() < .55 ? 'stumble' : 'knees';
  // a crawler (Splitling) is already down: it falls flat where it is (no flying), pushed back along the ground
  const crawl = !!(ZLTYPE[e.t] || {}).crawl; if (crawl) { way = 'back'; e.run = 0 }
  const fwd = !((e.run || 0) > 25) && (way == 'front' || (way == 'stumble' && R() < .5));
  const dirx = fwd ? -e.dx : e.dx, diry = fwd ? -e.dy : e.dy;            // a forward collapse goes the other way along the line
  const c = ZLDPOOL.pop() || {};
  Object.assign(c, { x: e.x, y: e.y, lk: e.lk, row, dk, fl: ZLFLIP[e.zd] ? -1 : 1, way, prof: e.prof, I, T, s, L, Bd, part: Bd[dk], geo: Bd.geo[dk], M: zlMap(L),
    dx: e.dx * (fwd ? .3 : 1), dy: e.dy * (fwd ? .3 : 1), kb: (fwd ? kb * .3 : kb) + (e.run || 0) * .22, airH: crawl ? 0 : airH, crawl, t0: ZLDEAD.now, t: 0, go: null, gone: 0, dust: 0, fin: 0, k: -1, sx: 0, sy: 0, stop: 0,
    dur: r(I.dur[0], I.dur[1]) / 1000 / T.fall, settle: .18 + .1 * I.bounce, slot: ZLDS.free.pop(), seed: e.seed, sm: null });
  // the look's head and torso as plain pixels (mirrored if it faced the other way), read once
  { const src = c.src && c.src.length == ZLCW * ZLCH * 4 ? c.src.fill(0) : new Uint8ClampedArray(ZLCW * ZLCH * 4), P0 = c.part;
    P0.rows.forEach((rw, y) => { for (let x = 0; x < rw.length; x++) { const col = c.M[rw[x]]; if (!col || rw[x] == '.') continue; const X = P0.x + x, Y = P0.y + y, XX = c.fl < 0 ? 31 - X : X; if (XX < 0 || XX >= ZLCW || Y < 0 || Y >= ZLCH) continue; const i = (Y * ZLCW + XX) * 4; src[i] = col[0]; src[i + 1] = col[1]; src[i + 2] = col[2]; src[i + 3] = 255 } }); c.src = src }
  c.sd = Math.abs(dirx) > .3 ? Math.sign(dirx) : (R() < .5 ? -1 : 1);     // it lands on its side, head toward where it fell
  // the final pose (random within limits): arm angles from the body (0 along it, + outward) and elbow bends; legs: how
  // far each foot ends from the hip (1 straight, less: the knee is up) and the knee's side; the head's last tilt is 0
  const lo = I.loose * T.limbs;
  c.F = { arms: [[r(.4, 1.6), r(.1, 1.2)], [r(.1, 1), r(.1, .9)]], legs: [[r(.85, 1), 1], [r(.62, 1), 1]], spin: way == 'tumble' ? (R() < .5 ? 1 : 2) * Math.PI : 0, lo };
  if (R() < .5) c.F.arms.reverse(); if (R() < .5) c.F.legs.reverse();
  c.k0 = R(); return c;
}
// a body's pose at time t (s since death): where its hips are on the ground (x, y) and how high (z), the torso's angle A
// (0 standing, sd*pi/2 lying), the legs' lean aL and stretch (d), the head's tilt h, the arms, and p (0..1 through the fall)
function zdPose(c, t) {
  const D = c.dur, p = Math.min(1, t / D), F = c.F, sd = c.sd, R2 = Math.PI / 2, way = c.way;
  let A, aL, h = 0, z = 0, knees = [1, 1], sl;
  const air = c.airH > 0 && /air|tumble|hard|slide/.test(way), pa = air ? Math.min(1, p / .7) : 0;
  if (way == 'knees') { const k = zdSm(0, .45, p); knees = [1 - .45 * k * c.I.knee, 1 - .5 * k * c.I.knee]; A = R2 * (.15 * k + .85 * Math.pow(zdSm(.4, 1, p), 1.5)); aL = R2 * Math.pow(zdSm(.45, 1, p), 1.3) }
  else if (way == 'stumble') { A = R2 * (.1 * zdSm(0, .4, p) + .9 * Math.pow(zdSm(.4, 1, p), 1.6)); aL = R2 * Math.pow(zdSm(.5, 1, p), 1.4); knees = [1 - .25 * Math.sin(Math.PI * zdSm(.4, 1, p)), 1] }
  else if (air) { A = R2 * Math.min(1, zdSm(0, .45, p) * 1.05) + sd * 0; aL = R2 * Math.min(1, zdSm(.05, .6, p)); z = c.airH * 4 * pa * (1 - pa); knees = [1 - .2 * Math.sin(Math.PI * p), 1 - .1 * Math.sin(Math.PI * p)] }
  else { const kb = way == 'hard' ? .25 : .5; A = R2 * Math.pow(zdSm(way == 'hard' ? 0 : .08, 1, p), way == 'hard' ? 1.2 : 1.7); aL = R2 * Math.pow(zdSm(kb, 1, p), 1.4); knees = [1 - .3 * c.I.knee * Math.sin(Math.PI * zdSm(.05, .9, p)), 1 - .2 * c.I.knee * Math.sin(Math.PI * zdSm(.1, .9, p))] }
  // the head lags the turn, then settles
  h = -.35 * Math.sin(Math.PI * zdSm(.1, .85, p)) * (air ? .6 : 1);
  // landing: the upper body and head bump (a bounce on strong hits), then lie still
  const b = t - D; if (b > 0) { const q = Math.min(1, b / c.settle); A = R2 - .18 * c.I.bounce * c.T.slam * Math.sin(Math.PI * q) * (1 - q * .3); h = .25 * Math.sin(Math.PI * q) * (1 - q); aL = R2; if (air && c.I.bounce > 0) z = c.airH * .08 * c.I.bounce * Math.sin(Math.PI * q) }
  // a tumble turns the body over in the air (once or twice half round) and lands flat
  let spin = 0; if (way == 'tumble' && p < 1) spin = F.spin * c.T.rotRes * zdSm(.05, .8, p);
  // sliding along the ground: knock-back mostly while falling or flying, the rest as a slide after landing
  const sp = c.I.slide, e = p < 1 ? (1 - sp) * (1 - Math.pow(1 - p, 2)) : (1 - sp) + sp * (1 - Math.pow(1 - Math.min(1, b / (.25 + sp * .4)), 2));
  sl = c.stop ? c.stop : c.kb * Math.min(1, e);
  // legs: from the hips to each foot; standing they are straight down, lying they lie straight out
  const legs = knees.map((k, i) => { const f = F.legs[i]; return zdLerp(k, f[0], zdSm(.6, 1, p)) });
  // arms: from the standing reach (forward, a little out) through loose swinging to the final pose
  const lo = ZLDG.limbs ? F.lo : 0, sw = Math.sin(Math.PI * p) * lo;
  const arms = F.arms.map((a, i) => { const ph = i ? .6 : 0, st = [.35, .5]; return [zdLerp(st[0], a[0], zdSm(.15, 1, p)) + (ZLDG.limbs ? (.9 * sw * Math.sin(p * 7 + ph + c.k0 * 6)) : 0), zdLerp(st[1], a[1], zdSm(.3, 1, p)) + .4 * sw] });
  if (!ZLDG.limbs) { for (const a of arms) { a[0] = .35; a[1] = .5 } }
  return { x: c.x + c.dx * sl, y: c.y + c.dy * sl, z, A: sd * A + sd * spin, aL: sd * aL, h: sd * h, legs, arms, p, sl };
}

// ---------- drawing a body into its slot picture ----------
function zdCompose(c, o) {
  const B = ZLDS.buf, d = B.d; pxClear(B);
  if (c.crawl) return zdCrawlCompose(c, o, B, d);
  const part = c.part, G = c.geo, M = c.M, rows = part.rows, fl = c.fl, hem = G.hem, nk = Math.max(6, G.shy - 3), Hs = [16, hem];
  const ca = Math.cos(o.A), sa = Math.sin(o.A), rot = (v, C, S) => [v[0] * C - v[1] * S, v[0] * S + v[1] * C];
  // a big body (drawn legs, ZLP.body[..].legs): shorter, thicker legs set wider apart, its drawn arms stay on the torso
  const big = !!(c.Bd && c.Bd.legs), LL = big ? Math.max(8, 44 - hem) : 14, HX = big ? 4.5 : 2.5, LW = big ? 3.6 : 2.4;
  const hip = [ZLDHX, ZLDHY + 4 * Math.sin(Math.abs(o.aL)) + (1 - (o.legs[0] + o.legs[1]) / 2) * LL * .85 * Math.cos(o.aL)];   // the hips drop as the knees give and as it lies down
  // the colours of the limbs: sleeves, skin, trousers, shoes, as the rig paints them
  const L = c.L, S4 = [M['1'], M['2'], M['3'], M['4']].map(x => x || [150, 160, 120]), O = M['#'] || ZLFIX['#'];
  if (!c.pal) { const C0 = ZLRAMP.cloth[L.topC] || ZLRAMP.cloth.white, gf = L.slg && zlGarbFn(L, L.slg), C = gf ? C0.map(gf) : C0, BT = ZLBOT[L.bot] || ZLBOT.jeans;
    const Pn = BT.skin ? S4.slice(1) : ZLRAMP.pants[L.botC] || ZLRAMP.pants.blue, Sh = ZLRAMP.shoe[L.shoe] || ZLRAMP.shoe.brown;
    c.pal = { sl: { o: O, l: C[0], m: C[1], d: C[2] }, sk: { o: O, l: S4[0], m: S4[1], d: S4[2] }, pn: { o: O, l: Pn[0], m: Pn[1], d: Pn[2] }, sh: { o: O, l: Sh[0], m: Sh[0], d: Sh[1] }, sleeve: L.sleeve != null ? L.sleeve : .4 } }
  const pal = c.pal;
  // legs first (the torso covers the hips): each from its hip, the knee bent up (toward the sky) when the foot is closer
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, hp = [hip[0] + rot([s * HX * fl, 0], ca, sa)[0], hip[1] + rot([s * HX * fl, 0], ca, sa)[1]], len = LL * o.legs[i], a = o.aL + (i ? .06 : -.06) * o.p;
    const ft = [hp[0] - Math.sin(a) * len, hp[1] + Math.cos(a) * len], mid = [(hp[0] + ft[0]) / 2, (hp[1] + ft[1]) / 2], bend = Math.sqrt(Math.max(0, (LL / 2) * (LL / 2) - (len / 2) * (len / 2)));
    // the knee goes up (toward the sky) when lying, forward (away from the fall) when standing
    let px = Math.cos(a), py = Math.sin(a); if (py > .3 || (Math.abs(py) <= .3 && Math.sign(px) == c.sd)) { px = -px; py = -py }
    const kn = [mid[0] + px * bend, mid[1] + py * bend];
    pxLimb(B, [hp, kn, ft], LW, pal.pn);
    // the shoe: toes forward when standing, toes up when lying on the ground
    const lie = Math.min(1, Math.abs(o.aL) / 1.4), fd = ft, fe = [ft[0] + fl * 2.5 * (1 - lie), ft[1] - 2.5 * lie];
    pxLimb(B, [fd, fe], LW - .2, pal.sh);
  }
  // the torso (from the hem up to the neck) and the head (above the neck), each turned on its own; samples the look's own
  // letters, so clothes, hair and colours stay exactly the zombie's
  const nkS = [G.cx != null ? 16 : 16, nk], nkD = [hip[0] + rot([0, nk - hem], ca, sa)[0], hip[1] + rot([0, nk - hem], ca, sa)[1]];
  const ha = o.A + o.h, ch = Math.cos(-ha), sh2 = Math.sin(-ha), ct = Math.cos(-o.A), st = Math.sin(-o.A);
  const x0 = Math.max(0, Math.floor(hip[0] - 48)), x1 = Math.min(ZLDW - 1, Math.ceil(hip[0] + 48)), y0 = Math.max(0, Math.floor(hip[1] - 48)), y1 = Math.min(ZLDH - 1, Math.ceil(hip[1] + 48));
  const S = c.src, hb = hem + 1.5;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const vx = x + .5 - hip[0], vy = y + .5 - hip[1], sy = vx * st + vy * ct + Hs[1]; let j = -1;
    if (sy >= nk && sy < hb) { const sx = vx * ct - vy * st + Hs[0]; if (sx >= 0 && sx < ZLCW && sy < ZLCH) { j = ((sy | 0) * ZLCW + (sx | 0)) * 4; if (!S[j + 3]) j = -1 } }
    if (j < 0) { const ux = x + .5 - nkD[0], uy = y + .5 - nkD[1], hy = ux * sh2 + uy * ch + nkS[1]; if (hy < nk + .5 && hy >= 0) { const hx = ux * ch - uy * sh2 + nkS[0]; if (hx >= 0 && hx < ZLCW) { j = ((hy | 0) * ZLCW + (hx | 0)) * 4; if (!S[j + 3]) j = -1 } } }
    if (j >= 0) { const i = (y * ZLDW + x) * 4; d[i] = S[j]; d[i + 1] = S[j + 1]; d[i + 2] = S[j + 2]; d[i + 3] = 255 }
  }
  // arms last: from each shoulder, sleeve then bare forearm and hand, loose (angle 0: hanging down the body, +: out to its own side)
  for (const i of (big ? [] : [0, 1])) {
    const s = i ? 1 : -1, Ss = [16 + s * (G.half || 5) * fl, G.shy], v = rot([Ss[0] - Hs[0], Ss[1] - Hs[1]], ca, sa), S0 = [hip[0] + v[0], hip[1] + v[1]];
    const ua = o.A - s * o.arms[i][0] * fl, fa = ZLDG.elbows ? ua - s * o.arms[i][1] * fl : ua, dz = 1 - .5 * Math.abs(Math.sin(o.A)), E = [S0[0] - Math.sin(ua) * 5, S0[1] + Math.cos(ua) * 5 * dz], Hn = [E[0] - Math.sin(fa) * 5.4, E[1] + Math.cos(fa) * 5.4 * dz];   // lying: arms spread on the ground run toward or away from the camera, so they look half as long
    const sl = pal.sleeve; if (sl >= .5) { pxLimb(B, [S0, E], 1.4, pal.sl); pxLimb(B, [E, Hn], 1.3, sl >= .9 ? pal.sl : pal.sk) } else { pxLimb(B, [S0, E], 1.4, sl > .05 ? pal.sl : pal.sk); pxLimb(B, [E, Hn], 1.3, pal.sk) }
  }
  // its side on the ground: the lower edge gets a darker band, more the flatter it lies, so it keeps some thickness
  const flat = Math.abs(Math.sin(o.A)); if (ZLDG.shadow >= 2 && flat > .3) {
    const th = ZLDG.side; for (let x = 0; x < ZLDW; x++) for (let y = ZLDH - 2; y >= 0; y--) { const i = (y * ZLDW + x) * 4, j = i + ZLDW * 4; if (d[i + 3] && !d[j + 3]) {
      for (let k = 1; k <= th; k++) { const q = j + (k - 1) * ZLDW * 4; if (q >= d.length) break; d[q] = d[i] * .45; d[q + 1] = d[i + 1] * .45; d[q + 2] = d[i + 2] * .45; d[q + 3] = 255 }
      d[i] *= .78; d[i + 1] *= .78; d[i + 2] *= .78 } }
  }
  // its outline: the lowest row rests on the ground, the shadow and blood pool go under the middle
  let mnx = ZLDW, mxx = -1, mxy = -1; for (let y = 0; y < ZLDH; y++) for (let x = 0; x < ZLDW; x++) if (d[(y * ZLDW + x) * 4 + 3]) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y > mxy) mxy = y }
  c.bb = mxy < 0 ? [ZLDHX - 6, ZLDHX + 6, ZLDGY] : [mnx, mxx, mxy];
  // into its slot on the page
  const sx = (c.slot % ZLDS.cols) * ZLDW, sy = Math.floor(c.slot / ZLDS.cols) * ZLDH, im = ZLDS.img || { data: d, width: ZLDW, height: ZLDH };
  if (!c.fin && !c.sm) c.sm = zdSmall();
  if (c.sm) { c.sm.g.putImageData(im, 0, 0); if (c.fin) { ZLDS.g.clearRect(sx, sy, ZLDW, ZLDH); ZLDS.g.drawImage(c.sm.cv, sx, sy); ZLDS.small.push(c.sm); c.sm = null } }
  else { ZLDS.g.putImageData(im, sx, sy); ZLDS.slow = (ZLDS.slow || 0) + 1 }
  c.k = ZLDEAD.now; return hip;
}

// a crawler's death: its own picture pressed flat onto the ground (the rows squash down toward its lowest row, the arms
// splay a little sideways), a darker underside as it flattens; the slide comes from the pose (kb)
function zdCrawlCompose(c, o, B, d) {
  const S = c.src, p = o.p, f = 1 - .32 * zdSm(0, 1, p), sp = 1 + .1 * zdSm(0, 1, p), gy = ZLDGY, fy = ZLAY;
  for (let y = 0; y < ZLDH; y++) { const sy = fy - (gy - y) / f; if (sy < 0 || sy >= ZLCH) continue;
    for (let x = 0; x < ZLDW; x++) { const sx = 16 + (x - ZLDHX) / sp; if (sx < 0 || sx >= ZLCW) continue; const j = ((sy | 0) * ZLCW + (sx | 0)) * 4; if (!S[j + 3]) continue;
      const i = (y * ZLDW + x) * 4, k = 1 - .3 * (1 - f) * (sy > fy - 6 ? 1 : 0); d[i] = S[j] * k; d[i + 1] = S[j + 1] * k; d[i + 2] = S[j + 2] * k; d[i + 3] = 255 } }
  let mnx = ZLDW, mxx = -1, mxy = -1; for (let y = 0; y < ZLDH; y++) for (let x = 0; x < ZLDW; x++) if (d[(y * ZLDW + x) * 4 + 3]) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y > mxy) mxy = y }
  c.bb = mxy < 0 ? [ZLDHX - 6, ZLDHX + 6, ZLDGY] : [mnx, mxx, mxy];
  const sx = (c.slot % ZLDS.cols) * ZLDW, sy = Math.floor(c.slot / ZLDS.cols) * ZLDH, im = ZLDS.img || { data: d, width: ZLDW, height: ZLDH };
  if (!c.fin && !c.sm) c.sm = zdSmall();
  if (c.sm) { c.sm.g.putImageData(im, 0, 0); if (c.fin) { ZLDS.g.clearRect(sx, sy, ZLDW, ZLDH); ZLDS.g.drawImage(c.sm.cv, sx, sy); ZLDS.small.push(c.sm); c.sm = null } }
  else { ZLDS.g.putImageData(im, sx, sy); ZLDS.slow = (ZLDS.slow || 0) + 1 }
  c.k = ZLDEAD.now; return [ZLDHX, ZLDHY];
}

// ---------- the new zlDie / zlDeadDraw, and the update ----------
const zlDieOld = zlDie, zlDeadDrawOld = zlDeadDraw;
const zdOn = () => ZLDG.on && !(typeof DT == 'function' && DT('dold'));
zlDie = function (z) {
  if (!zdOn()) return zlDieOld(z);
  if (z.lk == null || !zlOn() || !ZLC.has(z.lk)) return;
  // the event is packed and read back before it is used here too, so this screen and every other one start from the very
  // same numbers (rounded as sent); then it goes out to the other players (ZDNET) and plays here
  const p = zdPack(zdEvent(z), z), e = zdUnpack(p); if (!e) return zlDieOld(z);
  z._zde = e; zdNetOut('d', p);
  if (!zdApply(e)) zlDieOld(z);
};
function zdFree(c) { if (c.sm) { ZLDS.small.push(c.sm); c.sm = null } if (c.slot != null && ZLDS.free) ZLDS.free.push(c.slot); c.slot = null; c.L = c.M = c.Bd = c.part = c.pal = null; ZLDPOOL.push(c) }
// each update: time moves on for falling bodies only (pause and step from the Death test keys), walls stop a slide
function zdUpd(dt) {
  if (!ZLDEAD.L.length) return; let k = ZLDG.speed; if (ZLDG.pause) { k = 0; if (ZLDG.step) { k = ZLDG.step / Math.max(1e-6, dt); ZLDG.step = 0 } }
  for (const c of ZLDEAD.L) { if (!c.I || c.fin) continue; c.t += dt * k; c.t0 = ZLDEAD.now - c.t;
    if (ZLDG.coll && !c.stop && typeof zsWall == 'function') { const o = zdPose(c, c.t); try { if (zsWall(o.x, o.y - 4, 3)) c.stop = Math.max(0, o.sl - 3) } catch (e) {} }
    if (c.t > c.dur + c.settle + .05) c.fin = 1 }
}
zlDeadDraw = function () {
  if (!zdOn()) return zlDeadDrawOld();
  const D = ZLDEAD, L = D.L, Bl = ZLBLOOD; if ((!L.length && !Bl.S.length) || typeof X == 'undefined') return;
  const now = D.now, x0 = cam.x - 70, y0 = cam.y - 70, x1 = cam.x + W + 70, y1 = cam.y + H + 70;
  X.save(); X.imageSmoothingEnabled = false;
  let old = 0; for (const s of Bl.S) { const a = now - s.t0 > Bl.life ? 1 - (now - s.t0 - Bl.life) / Bl.fade : 1; if (a <= 0) { old++; continue }
    if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue; X.globalAlpha = a * .9; X.fillStyle = s.c; X.fillRect(s.x, s.y, s.w, s.hh) }
  if (old) Bl.S = Bl.S.filter(s => now - s.t0 <= Bl.life + Bl.fade);
  for (let i = 0, over = L.length - D.max; i < L.length && over > 0; i++, over--) if (L[i].go == null) L[i].go = now;   // too many: the oldest break down
  // falling bodies redrawn in full this frame: all of them, or past `active` the nearest and hardest-hit
  const act = L.filter(c => c.I && !c.fin && c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1), cx = cam.x + W / 2, cy = cam.y + H / 2;
  let full = null; if (ZLDG.simple && act.length > ZLDG.active) { act.sort((a, b) => (Math.hypot(a.x - cx, a.y - cy) - a.I.str * 4) - (Math.hypot(b.x - cx, b.y - cy) - b.I.str * 4)); full = new Set(act.slice(0, ZLDG.active)) }
  for (const c of L) {
    if (!c.I) { continue }
    const f0 = Math.min(c.go ?? Infinity, c.t0 + c.dur + c.settle + D.life), q = now > f0 ? (now - f0) / D.brk : 0;
    if (q >= 1) { c.gone = 1; continue }
    const o = zdPose(c, c.t);
    if (q > 0 && !c.dust) { c.dust = 1; zlSpray(o.x + c.sd * 14, o.y, 0, 0, 7, Bl.dirt) }
    if (c.fin && c.sm) c.hip = zdCompose(c, o);                   // settled off screen: its last picture goes to the page now (frees its canvas)
    if (o.x < x0 || o.x > x1 || o.y < y0 || o.y > y1) continue;
    // redraw the picture while it falls (the farthest of many: every third frame), once more when it has settled
    if (!c.fin || c.k < c.t0 + c.dur + c.settle) { const fr = Math.round(now * 60), many = act.length > 8;
      if (c.fin || c.k < 0 || (full ? (full.has(c) ? (!many || (c.seed + fr) % 2 == 0) : (c.seed + fr) % 3 == 0) : (!many || (c.seed + fr) % 2 == 0))) c.hip = zdCompose(c, o) }
    const hip = c.hip || [ZLDHX, ZLDHY], al = q < .6 ? 1 : 1 - (q - .6) / .4, lie = Math.abs(Math.sin(o.A)), g = o.p >= 1 ? Math.min(1, (now - c.t0 - c.dur) / D.pool) * (1 - q) : 0;   // its real age (c.t stops once it has settled)
    const bb = c.bb || [ZLDHX - 6, ZLDHX + 6, ZLDGY], gx = Math.round(o.x - hip[0]), mx = gx + (bb[0] + bb[1] + 1) / 2, hw = (bb[1] - bb[0] + 1) / 2;   // the body's middle and half width on screen
    const pvc = typeof pvActClip == 'function' && pvActClip(o.x, o.y);   // 2.5D: a body just behind a wall stays behind it
    // contact shadow: under the body on the ground, smaller and fainter the higher it is, tight once it lies there
    if (ZLDG.shadow >= 1) { const hz = Math.min(1, o.z / 40); X.globalAlpha = (.3 - .15 * hz) * al * (1 - g * .4); X.fillStyle = '#000'; X.beginPath();
      X.ellipse(mx, o.y, Math.max(6, hw * (.55 + .4 * lie)) * (1 - .3 * hz), (3 + 2 * lie) * (1 - .3 * hz), 0, 0, 7); X.fill() }
    // the blood pool: under the torso (the head end of the body), as big as the first bodies had (ZLDEAD.poolW / poolH)
    if (g > 0) { const tx = mx + c.sd * hw * .25; X.globalAlpha = .7 * al; X.fillStyle = D.blood; X.beginPath(); X.ellipse(tx, o.y + 1, 6 + D.poolW * g, 3 + D.poolH * g, 0, 0, 7); X.fill() }
    // the body: its picture, the hips on the ground spot (raised by its height); breaking down presses it into the ground
    const sx = (c.slot % ZLDS.cols) * ZLDW, sy = Math.floor(c.slot / ZLDS.cols) * ZLDH, f = 1 - .9 * q, gy = Math.round(o.y - o.z) + 1, GY = bb[2];
    X.globalAlpha = al; if (c.sm) X.drawImage(c.sm.cv, 0, 0, ZLDW, ZLDH, gx, Math.round(gy - GY * f + 2 * q), ZLDW, Math.max(1, Math.round(ZLDH * f))); else X.drawImage(ZLDS.cv, sx, sy, ZLDW, ZLDH, gx, Math.round(gy - GY * f + 2 * q), ZLDW, Math.max(1, Math.round(ZLDH * f)));
    if (pvc) X.restore()
  }
  X.restore();
  if (L.some(c => c.gone)) { for (const c of L) if (c.gone && c.I) zdFree(c); D.L = L.filter(c => !c.gone) }
  // old-style bodies (from before a switch) still draw the old way
  if (L.some(c => !c.I)) { const keep = D.L; D.L = keep.filter(c => !c.I); zlDeadDrawOld(); const rest = D.L; D.L = keep.filter(c => c.I).concat(rest) }
};
// shotgun pellets that hit the same zombie in the same frame add up
{ const h1 = hurt; hurt = function (z, d, kx, ky) { if (z && z.lk != null) { if (z._pt !== ZLDEAD.now) { z._pt = ZLDEAD.now; z._pel = 0 } z._pel++ } const on = z && z.lk != null && z.hp > 0 && zlOn(); const r = h1.apply(this, arguments);
  try { if (on) { zdKbFade(z); if (z.hp > 0) { zdHit(z); zdHitOut(z, kx || 0, ky || 0) }
    else if (zdOwnsBlood() && !z._zde) zlSpray(z.x, z.y + 16, kx || 0, ky || 0, Math.round(ZLBLOOD.kill * ZLBLOOD.amt), null, zdRng((Math.random() * 4294967296) >>> 0)) } } catch (e) {} return r } }
{ const u1 = upd; upd = function (dt) { try { zdUpd(dt || 0); if (typeof bs != 'undefined') for (const b of bs) if (b.sx == null && b.px != null) { b.sx = b.px; b.sy = b.py } } catch (e) {} return u1.apply(this, arguments) } }
{ const st1 = start; start = function () { for (const c of ZLDEAD.L) if (c.I) zdFree(c); const r = st1.apply(this, arguments); ZLDEAD.L = []; return r } }

// ---------- GAME BALANCE → Deaths (test mode): every number above, live, saved on the device, shared as a code ----------
// ---------- online play: death and hit events (groundwork; there is no online play yet) ----------
// Every kill and every hit on a zombie with a look becomes a small event. Everything random in what follows (which fall,
// how far, the limbs, every blood drop) comes from the event's seed, and the event carries the zombie's look itself, so a
// screen given the same event draws the same body and the same blood. The netcode, when it comes, only has to:
//   ZDNET.on = 1; ZDNET.send = (kind, packet) => { …send it… }   on every player's game (kind 'd' death, 'h' hit), and
//   zdNetIn(kind, packet, zombie) for each packet received (zombie: that player's copy for a hit; a death needs none:
//   remove the zombie as the netcode decides, the body and blood come from the packet).
// A packet is plain JSON (numbers rounded, ~200 bytes): ZDNET.v is its version. Settings that shape deaths (GAME
// BALANCE → Deaths, ZLDG / ZLIMP / ZLWT / ZLHIT / ZLBLOOD) must match on every screen: the host's should be sent once.
const ZDNET = { on: 0, v: 1, send: null, out: [], max: 512, nin: 0, nout: 0 };
const zdR = (v, k) => Math.round((+v || 0) * k) / k;
// a look as data (outfit and choices), for a screen that has not dealt it
function zlLookPack(L) { if (!L) return null; return [L.t, L.out, L.head ?? null, L.hair ?? null, L.topC ?? null, L.top2C ?? null, L.arms || 'both', L.mouth || 'open', L.botC ?? null, L.shoe ?? null, L.belt ?? null, L.wear || 0, L.garb || 0] }
function zlLookUnpack(a) {
  if (!Array.isArray(a) || a.length < 12) return null; const [t, out, head, hair, topC, top2C, arms, mouth, botC, shoe, belt, wear, garb] = a, o = ZLOUT[out], T = ZLTYPE[t];
  if (!o || !T) return null;
  const L = { t, out, skin: T.skin, sex: o.sex, body: o.body, sleeve: o.sleeve, head, hair, top: o.top, topC, top2C, arms, mouth, bot: o.bot, botC, shoe, belt, wear, slg: o.slg, garb: garb && typeof garb == 'object' ? garb : null };
  const k = zlKey(L); if (!ZLLOOK[k]) ZLLOOK[k] = L; return k;
}
// a death event as a packet, and back (null if it can't be used here: an unknown outfit or type)
function zdPack(e, z) { return { v: ZDNET.v, id: z && z.nid != null ? z.nid : null, x: zdR(e.x, 10), y: zdR(e.y, 10), t: e.t, zd: e.zd | 0, prof: e.prof, str: zdR(e.str, 1000), dx: zdR(e.dx, 1000), dy: zdR(e.dy, 1000), run: zdR(e.run, 10), seed: e.seed >>> 0, L: zlLookPack(ZLLOOK[e.lk]) } }
function zdUnpack(p) {
  if (!p || typeof p != 'object' || p.v !== ZDNET.v) return null; const lk = zlLookUnpack(p.L); if (lk == null || !ZLIMP[p.prof]) return null;
  const n = (v, a, b) => Math.min(b, Math.max(a, +v || 0));
  return { x: n(p.x, -1e5, 1e5), y: n(p.y, -1e5, 1e5), lk, t: p.t, zd: ((p.zd | 0) % 8 + 8) % 8, prof: p.prof, str: n(p.str, 0, 2), dx: n(p.dx, -1, 1), dy: n(p.dy, -1, 1), run: n(p.run, 0, 2000), seed: p.seed >>> 0, id: p.id };
}
// play a death event: the body, and its blood from the same seed; returns the body (null: no room, or no body art)
function zdApply(e) {
  const c = zdStart(e); if (!c) return null; ZLDEAD.L.push(c);
  if (zdOwnsBlood()) zlSpray(e.x, e.y, e.dx, e.dy, Math.round(ZLBLOOD.kill * ZLBLOOD.amt), null, zdRng(e.seed ^ 0x5EED5));
  return c;
}
// a hit (not a kill): its blood from a seed and its reaction, sent to the others
function zdHitOut(z, kx, ky) {
  const seed = (Math.random() * 4294967296) >>> 0, r = z._hr && z._hr[0] === ZLDEAD.now ? [zdR(z._hr[1], 1000), zdR(z._hr[2], 1000), zdR(z._hr[3], 1000)] : null;
  const p = { v: ZDNET.v, id: z.nid != null ? z.nid : null, x: zdR(z.x, 10), y: zdR(z.y + 16, 10), kx: zdR(kx, 100), ky: zdR(ky, 100), n: Math.round(ZLBLOOD.hit * ZLBLOOD.amt), seed, r };
  if (r) z._hr = [ZLDEAD.now, r[0], r[1], r[2]];
  zdHitApply(p, null); zdNetOut('h', p);
}
function zdHitApply(p, z) {
  if (!p || p.v !== ZDNET.v) return; if (zdOwnsBlood()) zlSpray(+p.x || 0, +p.y || 0, +p.kx || 0, +p.ky || 0, Math.max(0, Math.min(60, p.n | 0)), null, zdRng(p.seed >>> 0));
  if (z && Array.isArray(p.r) && ZLHIT.mode) z._hr = [ZLDEAD.now, +p.r[0] || 0, +p.r[1] || 0, Math.min(1.5, +p.r[2] || 0)];
}
function zdNetOut(kind, p) {
  if (!ZDNET.on) return; ZDNET.nout++;
  if (ZDNET.send) { try { ZDNET.send(kind, p) } catch (e) {} } else { ZDNET.out.push([kind, p]); if (ZDNET.out.length > ZDNET.max) ZDNET.out.shift() }
}
// a packet from another player: 'd' plays the death (body and blood), 'h' the hit's blood and its reaction on zombie z
function zdNetIn(kind, p, z) {
  ZDNET.nin++;
  if (kind == 'd') { if (!zdOn()) return null; const e = zdUnpack(p); return e ? zdApply(e) : null }
  if (kind == 'h') return zdHitApply(p, z);
}
// with the new deaths on, all zombie blood comes from here (events), not from the looks' own spray
function zdOwnsBlood() { return zdOn() }

function zdBal() {
  if (typeof BALG == 'undefined' || BALG.some(g => g[0] == 'death')) return; BALG.push(['death', 'Deaths']);
  const add = (id, sub, lab, o, f, mn, mx, st, opt) => { const e = { id, k: id, g: 'death', sub, lab, o, f, mn, mx, st, opt }; BALR.push(e); BALM[id] = e; BALD[id] = o[f]; BALO['death|' + sub + '|' + lab] = id };
  const sw = [[0, 'Off'], [1, 'On']];
  add('dOn', 'Switches', 'New death animations', ZLDG, 'on', 0, 1, 1, sw); add('dImp', 'Switches', 'Weapons change the death', ZLDG, 'imp', 0, 1, 1, sw);
  add('dLimb', 'Switches', 'Arms and legs move on their own', ZLDG, 'limbs', 0, 1, 1, sw); add('dElb', 'Switches', 'Arms bend at the elbow', ZLDG, 'elbows', 0, 1, 1, sw); add('dAir', 'Switches', 'Bodies can fly', ZLDG, 'air', 0, 1, 1, sw);
  add('dRand', 'Switches', 'Random poses', ZLDG, 'rand', 0, 1, 1, sw); add('dColl', 'Switches', 'Bodies stop at walls', ZLDG, 'coll', 0, 1, 1, sw);
  add('dSimp', 'Switches', 'Simpler far bodies when many fall', ZLDG, 'simple', 0, 1, 1, sw); add('dAct', 'Switches', 'Bodies falling in full at once', ZLDG, 'active', 4, 100, 1);
  add('dShad', 'Switches', 'Shadow (0 none, 1 contact, 2 + darker side)', ZLDG, 'shadow', 0, 2, 1); add('dSide', 'Switches', 'Darker side on the ground (px)', ZLDG, 'side', 0, 3, 1);
  add('dSpd', 'Switches', 'Death animation speed', ZLDG, 'speed', .1, 2, .05);
  add('dMax', 'Bodies', 'Most bodies at once (PC; restart to resize)', ZLDEAD, 'max', 10, 400, 10); add('dLife', 'Bodies', 'Seconds on the ground', ZLDEAD, 'life', 2, 300, 1);
  add('dBrk', 'Bodies', 'Seconds breaking down into the ground', ZLDEAD, 'brk', .3, 5, .1); add('dPool', 'Bodies', 'Seconds for the blood pool', ZLDEAD, 'pool', .2, 5, .1); add('dPW', 'Bodies', 'Blood pool width (px)', ZLDEAD, 'poolW', 0, 60, 1); add('dPH', 'Bodies', 'Blood pool depth (px)', ZLDEAD, 'poolH', 0, 30, 1);
  add('hMode', 'Hit reactions', 'Shots that don\u2019t kill', ZLHIT, 'mode', 0, 2, 1, [[0, 'No reaction'], [1, 'Animation only'], [2, 'Animation and push back']]);
  add('hPush', 'Hit reactions', 'Push back (px/s at full strength)', ZLHIT, 'push', 0, 600, 5); add('hRec', 'Hit reactions', 'Recoil (px)', ZLHIT, 'recoil', 0, 10, .5);
  add('hLean', 'Hit reactions', 'Lean back', ZLHIT, 'lean', 0, .6, .02); add('hTime', 'Hit reactions', 'Seconds', ZLHIT, 'time', .05, 1, .01); add('hMin', 'Hit reactions', 'Weakest hit that reacts (0-1)', ZLHIT, 'minStr', 0, 1, .01); add('hKbF', 'Hit reactions', 'Game knock-back fades with distance (0 off, 1 full)', ZLHIT, 'kbFade', 0, 1, .05);
  add('bAmt', 'Blood', 'Amount (x)', ZLBLOOD, 'amt', 0, 5, .1); add('bHit', 'Blood', 'Drops per hit', ZLBLOOD, 'hit', 0, 40, 1); add('bKill', 'Blood', 'Drops per kill', ZLBLOOD, 'kill', 0, 80, 1);
  add('bLife', 'Blood', 'Seconds splats stay on the ground', ZLBLOOD, 'life', 1, 300, 1); add('bMax', 'Blood', 'Most splats at once', ZLBLOOD, 'max', 50, 3000, 50);
  add('trOn', 'Blood', 'Crawler blood trail (0 off, 1 on)', ZLTRAIL, 'on', 0, 1, 1); add('trGap', 'Blood', 'Trail: px crawled per smear', ZLTRAIL, 'gap', 1, 30, 1);
  add('trW', 'Blood', 'Trail smear width', ZLTRAIL, 'w', 1, 10, 1); add('trH', 'Blood', 'Trail smear depth', ZLTRAIL, 'h', 1, 6, 1);
  for (const id in ZLIMP) { const I = ZLIMP[id], sub = 'Impact: ' + I.n;
    add('dS_' + id, sub, 'Strength (0-100)', I, 'str', 0, 150, 1); add('dK0_' + id, sub, 'Knock-back min (body heights)', I.kb, 0, 0, 5, .05); add('dK1_' + id, sub, 'Knock-back max', I.kb, 1, 0, 5, .05);
    add('dA0_' + id, sub, 'Height min (body heights)', I.air, 0, 0, 3, .01); add('dA1_' + id, sub, 'Height max', I.air, 1, 0, 3, .01);
    add('dD0_' + id, sub, 'Fall time min (ms)', I.dur, 0, 150, 3000, 10); add('dD1_' + id, sub, 'Fall time max (ms)', I.dur, 1, 150, 3000, 10);
    add('dR_' + id, sub, 'Turning over in the air', I, 'rot', 0, 3, .05); add('dL_' + id, sub, 'Limb looseness', I, 'loose', 0, 2, .05); add('dKn_' + id, sub, 'Knees giving way', I, 'knee', 0, 1.5, .05);
    add('dB_' + id, sub, 'Bounce on landing', I, 'bounce', 0, 1, .05); add('dSl_' + id, sub, 'Share of knock-back as a slide', I, 'slide', 0, 1, .05); add('dRe_' + id, sub, 'Strength fades with distance (px to about 1/3; 0: never)', I, 'range', 0, 2000, 10); add('dMi_' + id, sub, 'Weakest far away (0-1)', I, 'min', 0, 1, .05); add('dHi_' + id, sub, 'Hit reaction (x)', I, 'hit', 0, 3, .05);
    for (const [w, wn] of ZLWAYS) add('dW_' + id + '_' + w, sub, 'Chance: ' + wn, I.ways, w, 0, 10, 1) }
  for (const t in ZLWT) { const T = ZLWT[t], sub = 'Zombie: ' + T.n;
    add('dWt' + t, sub, 'Weight', T, 'w', .3, 4, .05); add('dKr' + t, sub, 'Knock-back resistance (x)', T, 'kbRes', 0, 2, .05); add('dAr' + t, sub, 'Height resistance (x)', T, 'airRes', 0, 2, .05);
    add('dRr' + t, sub, 'Turning over (x)', T, 'rotRes', 0, 2, .05); add('dFa' + t, sub, 'Fall speed (x)', T, 'fall', .3, 3, .05); add('dSm' + t, sub, 'Landing bump (x)', T, 'slam', 0, 3, .05);
    add('dLm' + t, sub, 'Limb swing (x)', T, 'limbs', 0, 2, .05); add('dMo' + t, sub, 'Carried forward by its run', T, 'mom', 0, 1, .05) }
  const PO = Object.keys(ZLIMP).map(k => [k, ZLIMP[k].n]);
  if (typeof WP != 'undefined') WP.forEach((w, i) => { if (!(i in ZLWPN)) ZLWPN[i] = 'pistol'; add('dWp' + i, 'Which impact each weapon uses', w.n, ZLWPN, i, 0, 0, 0, PO) });
}
{ const bi1 = balInit; balInit = function () { const r = bi1.apply(this, arguments); try { zdBal() } catch (e) {} return r } }
{ const st2 = start; start = function () { if (ZLDS.cv && ZLDS.n < ZLDEAD.max + 40 && !ZLDEAD.L.length) ZLDS.cv = null; return st2.apply(this, arguments) } }   // a bigger body cap gets a bigger page

// ---------- test switches: Old deaths (compare), Death test keys (a small arena anywhere) ----------
DTL.push(['dold', 'Old deaths', 'zombies fall over the old way (stiff, in two pieces), to compare with the new death animations']);
DTL.push(['dtst', 'Death test keys', 'in game: J puts a ring of 8 zombies around you (Shift+J clears bodies and the ring), I kills the ring with the chosen impact (Shift+I picks the next), ; blasts at the pointer, [ slow motion, ] pause, \\ one step while paused']);
const ZLDT = { pick: 0, ring: [], last: '' };
const zdPicks = () => Object.keys(ZLIMP).concat(['held']);
function dtDeathKeys(e) {
  if (!DT('dtst') || mode != 'play' || typeof mk != 'function') return 0;
  const k = e.key, pk = zdPicks();
  if (k == 'j' || k == 'J') {
    if (e.shiftKey) { for (const c of ZLDEAD.L) if (c.I) zdFree(c); ZLDEAD.L = []; ZLBLOOD.D = []; ZLBLOOD.S = []; zs = zs.filter(z => !ZLDT.ring.includes(z)); ZLDT.ring = []; return 1 }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, z = mk(i % 3 == 2 ? 1 : 0, P.x + Math.cos(a) * 70, P.y + Math.sin(a) * 60); z.hp = 1e9; z.sp = 0; z.spm = 0; z.zd = Math.round(((a + Math.PI) / (Math.PI * 2)) * 8) % 8; z._ring = 1; zs.push(z); ZLDT.ring.push(z) }
    return 1 }
  if (k == 'i' || k == 'I') {
    if (e.shiftKey) { ZLDT.pick = (ZLDT.pick + 1) % pk.length; return 1 }
    const pf = pk[ZLDT.pick], g = pf == 'held' ? P.cur : +Object.keys(ZLWPN).find(i => ZLWPN[i] == pf);
    for (const z of ZLDT.ring.filter(z => z.hp > 0)) { if (pf == 'rocket') { z.hp = .5; hurt(z, 1, (z.x - P.x) * 4, (z.y - P.y) * 4); continue }
      const a = Math.atan2(z.y - P.y, z.x - P.x), b = { px: P.x, py: P.y, g, zh: z, d: 1, x: z.x, y: z.y, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, l: 0 }; bs.push(b); z.hp = .5; hurt(z, 1, b.vx * .15, b.vy * .15); bs.splice(bs.indexOf(b), 1) }
    ZLDT.ring = ZLDT.ring.filter(z => z.hp > 0); return 1 }
  if (k == ';') { const mw = msWorld(P), mx = mw.x, my = mw.y; for (const z of zs.slice()) { if (z.hp > 0 && z.lk != null && Math.hypot(z.x - mx, z.y - my) < 120) { z.hp = .5; hurt(z, 1, (z.x - mx) * 4, (z.y - my) * 4) } } return 1 }
  if (k == '[') { ZLDG.speed = ZLDG.speed < 1 ? 1 : .25; return 1 }
  if (k == ']') { ZLDG.pause = ZLDG.pause ? 0 : 1; return 1 }
  if (k == '\\') { if (ZLDG.pause) ZLDG.step = 1 / 30; return 1 }
  return 0;
}
// the keys and what is chosen, in a small panel at the top while the switch is on
let zdHintEl = null;
function zdHint() {
  const on = DT('dtst') && mode == 'play'; if (!on) { if (zdHintEl) zdHintEl.style.display = 'none'; return }
  if (!zdHintEl && typeof document != 'undefined' && document.createElement) { zdHintEl = document.createElement('div'); zdHintEl.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:50;background:#000a;color:#eee;font:12px monospace;padding:4px 8px;border-radius:4px;pointer-events:none;white-space:nowrap'; document.body.appendChild(zdHintEl) }
  if (!zdHintEl) return; const pk = zdPicks()[ZLDT.pick], t = 'DEATH TEST · J ring · I kill with ' + (pk == 'held' ? 'held gun' : ZLIMP[pk].n) + ' (Shift+I next) · ; blast · [ slow ' + (ZLDG.speed < 1 ? 'ON' : 'off') + ' · ] pause ' + (ZLDG.pause ? 'ON' : 'off') + ' · \\ step · Shift+J clear · bodies ' + ZLDEAD.L.length + (ZLDT.last ? ' · last kill: ' + ZLDT.last : '');
  if (zdHintEl.textContent != t) zdHintEl.textContent = t; zdHintEl.style.display = 'block';
}
{ const u2 = upd; upd = function (dt) { try { zdHint() } catch (e) {} return u2.apply(this, arguments) } }
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const t = e.target && e.target.tagName; if (t == 'INPUT' || t == 'TEXTAREA' || e.repeat) return; if (dtDeathKeys(e) && e.preventDefault) { e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);
// weapons added from the Weapon Editor get their source's grip setup and impact (weapons/weapon-custom.js)
wxLate();
