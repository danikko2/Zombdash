//# miniboss/draw.js — Mini-bosses on screen: placeholder body, telegraphs, weak points, health and stagger bars, fallen bodies; draw order by feet
// Only reads z.mbo (gameplay state lives there). The body is a PLACEHOLDER until the archetype's own atlas exists: a Brute
// outfit from the zombie looks (chars/zombie-looks.js), scaled up (tier art.scale), washed grey-bone (art.tint), with bone
// plates on top (art.bone). It turns through the looks' 8 directions by the boss's facing, so the weak point follows it.
//
// Draw order (every character, not just bosses): zombies are drawn by their feet, back to front, and any zombie standing
// in front of a player it overlaps is drawn after that player (drawPlayers, wrapped below), so a player behind a big
// boss is hidden by it and a player in front of it covers it.

// ---------- the placeholder body ----------
const MBDC = { cv: null, x: null };
function mbCv(w, h) {
  if (!MBDC.cv) { try { MBDC.cv = document.createElement('canvas'); MBDC.x = MBDC.cv.getContext('2d') } catch (e) { return null } }
  if (!MBDC.cv || !MBDC.x) return null; if (MBDC.cv.width != w) MBDC.cv.width = w; if (MBDC.cv.height != h) MBDC.cv.height = h; return MBDC.x;
}
// the look frame for a facing and pose: { img, f: [sx, sy, w, h], fl } or null (look not baked yet / looks off)
function mbFrame(lk, fa, kind, n) {
  if (lk == null || typeof zlGet != 'function' || (typeof zlOn == 'function' && !zlOn())) return null;
  const E = zlGet(lk, performance.now()); if (!E || E.slot < 0) return null;
  const d = ((Math.round(fa / (Math.PI / 4)) % 8) + 8) % 8, row = ZLD5.indexOf(ZLDIR[d]), F = ZLFR[kind] || ZLFR.idle;
  return { img: ZLPG.cv, f: [E.x + (F[0] + (n % F[1])) * ZLBW, E.y + row * ZLCH, ZLBW, ZLCH], fl: ZLFLIP[d] ? -1 : 1, dk: ZLDIR[d] };
}
// draws the body with its feet at (x, fy); sx, sy: scale; extras: { guard, flash, tint, bone, dk }
function mbBody(F, x, fy, sx, sy, o) {
  const w = ZLBW, h = ZLCH, c = mbCv(w, h);
  if (!F || !c) {   // no look yet: a plain hulk so the boss is never invisible
    const W = 22 * sx, H = 40 * sy; X.fillStyle = '#5c5a56'; X.fillRect(Math.round(x - W / 2), Math.round(fy - H), Math.round(W), Math.round(H * .78));
    X.fillStyle = o.bone || '#d9d2bc'; X.fillRect(Math.round(x - W * .3), Math.round(fy - H * 1.02), Math.round(W * .6), Math.round(H * .22)); return;
  }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false;
  c.drawImage(F.img, F.f[0], F.f[1], w, h, 0, 0, w, h);
  c.globalCompositeOperation = 'source-atop';
  if (o.tint) { c.fillStyle = o.tint; c.fillRect(0, 0, w, h) }
  c.fillStyle = o.bone || '#d9d2bc';                                  // bone growths: shoulders, forearms, a ridge down the back
  c.fillRect(9, 13, 7, 3); c.fillRect(24, 13, 7, 3); c.fillRect(6, 22, 4, 6); c.fillRect(30, 22, 4, 6);
  if (o.dk == 'N' || o.dk == 'NE') { c.fillRect(19, 12, 2, 2); c.fillRect(19, 16, 2, 2); c.fillRect(19, 20, 2, 2) }
  if (o.guard) { c.fillRect(8, 15, 24, 3); c.fillRect(10, 19, 20, 2) }   // forearms up across the face
  if (o.vent) { c.fillStyle = 'rgba(255,' + (120 + Math.round(60 * o.vent)) + ',40,.95)'; c.fillRect(10, 16, 5, 2); c.fillRect(25, 16, 5, 2); c.fillRect(7, 25, 2, 4); c.fillRect(31, 25, 2, 4); c.fillRect(17, 23, 6, 2) }   // armour overheating: its plates split open, glowing
  if (o.sacs > 0) { c.globalCompositeOperation = 'source-over'; const S = [[10, 9], [30, 9], [14, 5], [26, 5], [20, 3], [20, 12]];   // swollen acid sacs on its back and shoulders
    for (let i = 0; i < Math.min(6, o.sacs); i++) { const [sx, sy] = S[i], r = 3 + (i < 2 ? 1 : 0) + (o.puff || 0) * 2; c.fillStyle = '#070a08'; c.beginPath(); c.arc(sx, sy, r + 1, 0, 7); c.fill(); c.fillStyle = o.sacc || '#8fd84a'; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(sx - 1, sy - r + 1, 1, 1) }
    c.globalCompositeOperation = 'source-atop' }
  if (o.rg > 0) { c.fillStyle = 'rgba(255,30,10,' + o.rg.toFixed(3) + ')'; c.fillRect(0, 0, w, h) }   // raging: flushed red
  if (o.glow > 0) { c.fillStyle = 'rgba(120,210,255,' + Math.min(.6, o.glow * .5).toFixed(3) + ')'; c.fillRect(0, 0, w, h) }   // stored kinetic energy: a blue glow that builds
  if (o.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(.7, o.flash * 5) + ')'; c.fillRect(0, 0, w, h) }
  c.globalCompositeOperation = 'source-over';
  X.save(); X.imageSmoothingEnabled = false; X.translate(Math.round(x), Math.round(fy + 2 * sy)); X.scale(F.fl * sx, sy);
  X.drawImage(MBDC.cv, 0, 0, w, h, -w / 2, -h, w, h); X.restore();
}
// presentation-only walk phase (z.mbd), from the ground it covers
function mbWalk(z) { const d = z.mbd || (z.mbd = { px: z.x, py: z.y, wp: 0 }); const mv = Math.hypot(z.x - d.px, z.y - d.py); d.px = z.x; d.py = z.y; d.wp = (d.wp + mv / 20 * 8) % 8; d.mv = mv > .05 ? performance.now() : d.mv || 0; return d }

// ---------- telegraphs: drawn from the attack's own numbers (what you see is what hits) ----------
const MBKD = {
  erupt(z, M, A, ph, u) {   // where the ground will burst: cracks (rock) or bubbling acid with red outlines, only in the Test Room (the game shows no warning)
    const S = M.er; if (!S) return; const acid = A.look == 'acid', now = performance.now(); X.save();
    if (A.by == 'barrage') { if (ph == 'wind' && mbTele()) { X.globalAlpha = .7; X.strokeStyle = '#ff6a3a'; X.lineWidth = 1.5; for (const e of S.L) { mbBlobPath(e.x, e.y, e.r, e.r * .75, e.B); X.stroke() } } X.restore(); return }   // a barrage: its shots' shadows show where
    if (ph == 'act') { X.globalAlpha = .55; X.fillStyle = acid ? '#c8f07a' : '#d8c8a8'; for (const e of S.L) { mbBlobPath(e.x, e.y, e.r, e.r * .75, e.B); X.fill() } X.restore(); return }
    for (const e of S.L) { X.globalAlpha = acid ? .12 + .35 * u : .2 + .45 * u; X.fillStyle = acid ? '#3e6a1a' : '#160f08'; mbBlobPath(e.x, e.y, e.r * (.5 + .5 * u), e.r * .75 * (.5 + .5 * u), e.B); X.fill();
      if (acid) { X.fillStyle = '#9fe060'; for (let i = 0; i < 2; i++) { const b = (e.x * 7 + e.y * 3 + i * 97) % 6.28, s = (now / 300 + i * .5 + e.x * .01) % 1; X.globalAlpha = (1 - s) * .8 * u; X.beginPath(); X.arc(e.x + Math.cos(b) * e.r * .5, e.y + Math.sin(b) * e.r * .35, 1.5 + 2.5 * s, 0, 7); X.fill() } }
      else { X.globalAlpha = .45 + .55 * u; X.strokeStyle = u > .6 && Math.sin(now / 50) > 0 ? '#5a3a1a' : '#0a0704'; X.lineWidth = 2; for (let i = 0; i < 3; i++) { const b = (e.x * 13 + e.y * 7 + i * 2.1) % 6.28, l = e.r * (.4 + .6 * u); X.beginPath(); X.moveTo(e.x, e.y); X.lineTo(e.x + Math.cos(b) * l, e.y + Math.sin(b) * l * .75); X.stroke() }
        if (Math.random() < .08 * u) pt.push({ x: e.x + (Math.random() - .5) * e.r, y: e.y, vx: (Math.random() - .5) * 20, vy: -20, l: .5, c: '#9a8a70' }) }
      if (mbTele()) { X.globalAlpha = .7; X.strokeStyle = '#ff6a3a'; X.lineWidth = 1.5; mbBlobPath(e.x, e.y, e.r, e.r * .75, e.B); X.stroke() } }
    X.restore();
  },
  pounce(z, M, A, ph, u) {   // where it will land: a red outline, only in the Test Room (no shadow in the game: players read its crouch)
    const J = M.pj; if (ph != 'wind' || !J) return; X.save();
    if (mbTele()) { X.globalAlpha = .75; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; mbBlobPath(J.x1, J.y1, A.r, A.r * .75, J.B); X.stroke(); X.setLineDash && X.setLineDash([5, 5]); X.beginPath(); X.moveTo(J.x0, J.y0); X.lineTo(J.x1, J.y1); X.stroke(); X.setLineDash && X.setLineDash([]) } X.restore() },
  lash(z, M, A, ph, u) {   // the tongue's line, only in the Test Room (the tongue itself is drawn with the body)
    if (ph != 'wind' || M.lsa == null || !mbTele()) return; const x = z.x, y = z.y - M.D.h * .3 + M.D.h * .3; X.save(); X.globalAlpha = .6; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; X.setLineDash && X.setLineDash([5, 5]);
    X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(M.lsa) * A.rng, y + Math.sin(M.lsa) * A.rng); X.stroke(); X.setLineDash && X.setLineDash([]); X.restore() },
  snare(z, M, A, ph, u) {   // the strand's line, only in the Test Room
    if (ph != 'wind' || M.sna == null || !mbTele()) return; const x = z.x, y = z.y - M.D.h * .35; X.save(); X.globalAlpha = .6; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; X.setLineDash && X.setLineDash([5, 5]);
    X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(M.sna) * A.rng, y + Math.sin(M.sna) * A.rng); X.stroke(); X.setLineDash && X.setLineDash([]); X.restore() },
  spray(z, M, A, ph, u) { if (ph == 'wind') MBKD.melee(z, M, A, ph, u) },   // its cone (the spray itself is particles)
  melee(z, M, A, ph, u) {   // ph: 'wind' (u: 0-1 through it) or 'act'
    const gx = mbGX(z), gy = mbGY(z), a0 = M.fa - A.arc * Math.PI / 360, a1 = M.fa + A.arc * Math.PI / 360, full = A.arc >= 360;
    X.save(); X.globalAlpha = ph == 'act' ? .5 : .12 + .25 * u; X.fillStyle = ph == 'act' ? '#ffd0a0' : '#ff3a2a';
    X.beginPath(); if (!full) X.moveTo(gx, gy); X.arc(gx, gy, A.reach, full ? 0 : a0, full ? 7 : a1); X.closePath(); X.fill();
    X.globalAlpha = .8; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; X.stroke();
    if (ph == 'wind' && A.lng > 0) { const T = Math.min(A.lngT || .25, M.d * .6), left = A.lng * Math.min(1, Math.max(0, (M.d - M.t) / T)), lx = gx + Math.cos(M.fa) * left, ly = gy + Math.sin(M.fa) * left;   // where the lunge will carry the swing
      X.globalAlpha = .1 + .2 * u; X.fillStyle = '#ff3a2a'; X.beginPath(); if (!full) X.moveTo(lx, ly); X.arc(lx, ly, A.reach, full ? 0 : a0, full ? 7 : a1); X.closePath(); X.fill(); X.globalAlpha = .7; X.setLineDash([5, 4]); X.stroke(); X.setLineDash([]) }
    if (ph == 'wind') { X.globalAlpha = .55; X.beginPath(); if (!full) X.moveTo(gx, gy); X.arc(gx, gy, A.reach * u, full ? 0 : a0, full ? 7 : a1); X.closePath(); X.fillStyle = '#ff3a2a'; X.fill() }
    X.restore();
  },
  shockwave(z, M, A, ph, u) {
    const W = M.wv, gx = W ? W.x : mbGX(z), gy = W ? W.y : mbGY(z), full = !(A.arc < 360), fa = W ? W.fa : M.fa, a0 = full ? 0 : fa - A.arc * Math.PI / 360, a1 = full ? 7 : fa + A.arc * Math.PI / 360;
    const shape = r => { X.beginPath(); if (!full) X.moveTo(gx, gy); X.arc(gx, gy, Math.max(1, r), a0, a1); if (!full) X.closePath() };
    X.save();
    if (ph == 'wind') { const pu = .5 + .5 * Math.sin(performance.now() / 70); X.globalAlpha = .1 + .1 * pu; X.fillStyle = '#ff4a2a'; shape(A.rad); X.fill();
      X.globalAlpha = .75; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; X.setLineDash && X.setLineDash([6, 5]); shape(A.rad); X.stroke(); X.setLineDash && X.setLineDash([]);
      X.globalAlpha = .5; shape(Math.max(4, A.rad * u * .35)); X.fillStyle = '#ffb02e'; X.fill() }
    else if (W) { const ps = A.look == 'psychic'; X.strokeStyle = ps ? '#9a5aff' : '#ffcf80'; X.lineWidth = A.band || 24; X.beginPath(); X.arc(gx, gy, Math.max(1, W.r), a0, a1); X.globalAlpha = ps ? .35 : .28; X.stroke();
      X.globalAlpha = .9; X.lineWidth = 3; X.strokeStyle = ps ? '#f0e0ff' : '#fff0c8'; X.stroke() }
    X.restore();
  },
  charge(z, M, A, ph, u) {   // its lane, while it winds up
    if (ph != 'wind') return; const gx = mbGX(z), gy = mbGY(z);
    if (A.path && A.path != 'straight') {   // a bent run: the path it will take, as a band
      const sg = mbChSide(M), pts = [[gx, gy]]; let x = gx, y = gy; for (let d = 0; d < A.dist; d += 10) { const h = mbChHead(A, M.fa, sg, d, M.chl); x += Math.cos(h) * 10; y += Math.sin(h) * 10; pts.push([x, y]) }
      const line = n => { X.beginPath(); X.moveTo(gx, gy); for (let i = 1; i <= n; i++) X.lineTo(pts[i][0], pts[i][1]) };
      X.save(); X.lineJoin = 'round'; X.lineCap = 'butt'; X.strokeStyle = '#ff3a2a'; X.lineWidth = A.w * 2; X.globalAlpha = .14 + .2 * u; line(pts.length - 1); X.stroke();
      X.globalAlpha = .45; line(Math.max(1, Math.round((pts.length - 1) * u))); X.stroke(); X.globalAlpha = .9; X.strokeStyle = '#ffd0a0'; X.lineWidth = 2; X.setLineDash && X.setLineDash([8, 6]); line(pts.length - 1); X.stroke(); X.setLineDash && X.setLineDash([]); X.restore(); return }
    X.save(); X.translate(gx, gy); X.rotate(M.fa); X.globalAlpha = .12 + .2 * u; X.fillStyle = '#ff3a2a'; X.fillRect(0, -A.w, A.dist, A.w * 2);
    X.globalAlpha = .5; X.fillRect(0, -A.w, A.dist * u, A.w * 2); X.globalAlpha = .85; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; X.strokeRect(0, -A.w, A.dist, A.w * 2);
    X.fillStyle = '#ffd0a0'; for (let i = 1; i <= 3; i++) { const x = A.dist * i / 4; X.beginPath(); X.moveTo(x + 10, 0); X.lineTo(x - 6, -A.w * .6); X.lineTo(x - 6, A.w * .6); X.closePath(); X.fill() }
    X.restore();
  },
  throw(z, M, A, ph, u) {   // the chunk it is lifting, over its head (where it lands is shown once it is thrown: mbGroundDraw)
    if (ph != 'wind') return; const r = (A.r > 50 ? 13 : 9) * (.4 + .6 * u), y = z.y + M.D.fy - M.D.h - 6 - r;
    X.save(); X.fillStyle = '#6f675b'; X.beginPath(); X.arc(z.x, y, r, 0, 7); X.fill(); X.fillStyle = '#958b7a'; X.beginPath(); X.arc(z.x - r * .25, y - r * .25, r * .5, 0, 7); X.fill(); X.strokeStyle = '#070a08'; X.lineWidth = 1.5; X.beginPath(); X.arc(z.x, y, r, 0, 7); X.stroke(); X.restore();
  },
};

// ---------- one boss ----------
// are attack warnings drawn on the ground? (MBG.tele: by default only in the Test Room; the main game shows none, so
// players read the boss itself. What is happening is always drawn: the travelling wave, a rock in the air, cracked ground)
MBKD.grab = MBKD.melee;   // its arc while it winds up (Test Room)
const mbTele = () => MBG.tele == 'on' || (MBG.tele != 'off' && typeof TRX != 'undefined' && !!TRX);
function mbDraw(z, T) {
  if (z.mbo && z.mbo.hid && !(MBDBG.on && TRX)) return;   // hidden in its own gas cloud (the overlays still show it in the Test Room)
  const M = z.mbo, D = M.D, Ar = D.art || {}, s = Ar.scale || 2, A = M.atk && D.atk[M.atk], fy = z.y + D.fy, now = performance.now();
  if (M.und == 'down' || M.und == 'rise') { mbMound(z, M, D, fy, now); return }   // underground: only the ground it heaves up
  if (M.air == 'high' && D.fly && (M.lift || 0) >= D.fly.top - 1) { mbAirShadow(z, D, fy, now, 1); return }   // high above the camera: only its shadow
  if (M.air && M.air != 'ground' && (M.lift || 0) > 40) mbAirShadow(z, D, fy, now, Math.min(1, (M.lift - 40) / 100));
  if (M.scrT != null && MBCLK - M.scrT < .6) { const u = (MBCLK - M.scrT) / .6; X.save(); X.strokeStyle = '#e8f4ff'; for (let k = 0; k < 3; k++) { const r = M.scrR * Math.min(1, u + k * .12); X.globalAlpha = .6 * (1 - u); X.lineWidth = 3 - k; X.beginPath(); X.ellipse(z.x, fy - (M.lift || 0) * .5, r, r * .75, 0, 0, 7); X.stroke() } X.restore() }   // its scream: rings racing out
  if (A && MBKD[A.k] && (M.st == 'act' || (M.st == 'wind' && mbTele()))) MBKD[A.k](z, M, A, M.st, M.st == 'wind' ? Math.min(1, M.t / Math.max(.01, M.d)) : 1);
  const lift = M.lift || 0, rig = Ar.legs > 0 ? mbLegRig(z, M, D, fy, lift, now) : (mbLegs(z, M, D, fy, lift, now), null); if (rig) mbLegDraw(z, M, D, rig, 0);   // legs behind its body
  const kneel = M.st == 'stagger' || (M.st == 'getup' && M.t < M.d * .5), sy = s * (kneel ? .72 : M.st == 'wind' ? 1.04 : 1), sx = s * (kneel ? 1.08 : 1);
  X.fillStyle = 'rgba(0,0,0,.3)'; X.beginPath(); X.ellipse(z.x, fy - 1, D.w * .42, 6, 0, 0, 7); X.fill();
  if (z.fx) z.fx.forEach((f, i) => { const col = MBFXC[f.k]; if (!col) return; X.save(); X.globalAlpha = .55 + .25 * Math.sin(now / 120 + i); X.strokeStyle = col; X.lineWidth = 2; X.beginPath(); X.ellipse(z.x, fy - 1, D.w * .5 + 4 + i * 4, 9 + i * 2, 0, 0, 7); X.stroke(); X.restore() });   // its status effects: a ring each
  const wk = mbWalk(z); let kind = 'idle', n = Math.floor(now / 1000 * 1.6 + (z.ph || (z.ph = Math.random() * 9)));
  if (M.st == 'wind') { kind = 'atk'; n = 0 } else if (M.st == 'act' || M.st == 'rec') { kind = 'atk'; n = M.st == 'act' ? 2 : 3 }
  else if (kneel) { kind = 'idle'; n = 0 } else if (now - wk.mv < 250) { kind = 'walk'; n = Math.floor(wk.wp) }
  const F = mbFrame(M.lk, M.fa, kind, n);
  const en = D.kin ? (M.en || 0) / Math.max(1, D.kin.full) : 0, rel = M.st == 'wind' && A && A.ec > 0, brace = M.grd && M.grd.br;
  const glow = rel ? .7 + .5 * Math.sin(now / 45) : brace ? .45 + .25 * Math.sin(now / 70) : en > .85 ? en * (.7 + .3 * Math.sin(now / 90)) : en * .7;
  if (Ar.wng > 0) mbWings(z, M, D, fy - lift, now);
  const ART = !Ar.wng && Ar.body != 'spider' && M.und != 'dig' && mbArtOK(M) && mbArtDraw(z, M, D, fy, lift, now, { glow, flash: M.fl, vent: M.vt > 0 ? .5 + .5 * Math.sin(now / 60) : 0, rg: M.rgT > 0 ? .3 + .15 * Math.sin(now / 50) : 0 });   // sheet art (miniboss/art.js)
  if (ART) { } else if (Ar.body == 'spider') mbSpider(z, M, D, fy, lift, now, M.st == 'wind' ? Math.min(1, M.t / Math.max(.01, M.d)) : 0);
  else if (M.und == 'dig') mbDiveDraw(z, M, D, fy, lift, () => mbBody(F, z.x, M.ceil ? fy - lift - D.h : fy - lift, sx * (Ar.wsc || 1) * (M.wall ? 1.12 : 1), (M.ceil ? -sy : sy) * (rig && Ar.lgs == 'limb' && !M.wall && !M.ceil ? .78 : 1) * (brace ? .93 : M.wall ? .86 : M.st == 'wind' && A && A.k == 'pounce' ? .82 : M.st == 'wind' && A && (A.k == 'snare' || A.k == 'lash') ? 1.08 : M.exT > 0 ? .86 : 1), { tint: Ar.tint, bone: Ar.bone, guard: !!M.grd, flash: M.fl, dk: F && F.dk, glow, vent: M.vt > 0 ? .5 + .5 * Math.sin(now / 60) : 0, rg: M.rgT > 0 ? .3 + .15 * Math.sin(now / 50) : 0, sacs: Ar.sacs, sacc: Ar.sacc, puff: M.st == 'wind' && A && (A.k == 'cloud' || (A.k == 'throw' || A.k == 'erupt') && A.look == 'acid') ? Math.min(1, M.t / Math.max(.01, M.d)) : 0 }));   // diving: tipped head first and going into the ground
  else mbBody(F, z.x, M.ceil ? fy - lift - D.h : fy - lift, sx * (Ar.wsc || 1) * (M.wall ? 1.12 : 1), (M.ceil ? -sy : sy) * (M.und == 'dig' ? Math.max(.08, Math.pow(M.undT / Math.max(.05, D.bur ? D.bur.dig : .5), 1.6)) : 1) * (rig && Ar.lgs == 'limb' && !M.wall && !M.ceil ? .78 : 1) * (brace ? .93 : M.wall ? .86 : M.st == 'wind' && A && A.k == 'pounce' ? .82 : M.st == 'wind' && A && (A.k == 'snare' || A.k == 'lash') ? 1.08 : M.exT > 0 ? .86 : 1), { tint: Ar.tint, bone: Ar.bone, guard: !!M.grd, flash: M.fl, dk: F && F.dk, glow, vent: M.vt > 0 ? .5 + .5 * Math.sin(now / 60) : 0, rg: M.rgT > 0 ? .3 + .15 * Math.sin(now / 50) : 0, sacs: Ar.sacs, sacc: Ar.sacc, puff: M.st == 'wind' && A && (A.k == 'cloud' || (A.k == 'throw' || A.k == 'erupt') && A.look == 'acid') ? Math.min(1, M.t / Math.max(.01, M.d)) : 0 });
  if (rig) mbLegDraw(z, M, D, rig, 1);   // legs in front of it
  if (Ar.head > 0 && Ar.body != 'spider') mbCranium(z, M, D, fy - lift - D.h * sy / s, now);
  if (M.empT != null && MBCLK - M.empT < .7) mbEmpDraw(z, M, fy);
  if (M.lsh) mbTongue(z, M, D);
  if (M.vt > 0 && Math.random() < .35) pt.push({ x: z.x + (Math.random() - .5) * D.w * .6, y: fy - D.h * (.4 + Math.random() * .4), vx: (Math.random() - .5) * 20, vy: -40 - Math.random() * 30, l: .5, c: Math.random() < .5 ? '#ff9a2e' : '#9a948a' });   // vents steaming
  for (const w of D.wp || []) if (mbWpOpen(M, w)) M.wp[w.id].s.forEach((S, k) => {   // open spots: bright, pulsing, behind its head
    const p = mbWpPos(z, w, k), pu = .5 + .5 * Math.sin(now / 90), r = w.r + (S.fl > 0 ? 3 : pu * 1.5), hp = w.hp > 0 ? Math.max(0, S.hp / (w.hp * M.wp[w.id].k)) : 1;
    if (mbArtOK(M)) { if (MBART[M.a].wpStyle == 'parasite') { const G = mbArtPar(z, w, k); if (G && S.em !== Math.round((MBCLK - M.t) * 10)) { S.em = Math.round((MBCLK - M.t) * 10); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 40 + Math.random() * 90; pt.push({ x: G.bx, y: G.by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .45, c: i % 3 ? '#8a1426' : '#c4508a' }) } } mbArtParasite(G, S.fl > 0, hp, now, k * 2.1 + 1) }   // sheet art: the neck parasite bursts out
      else mbArtGrowth(p.x, p.y, w.r, S.fl > 0, hp, now, k * 2.1 + 1); return }   // or a growth on its neck
    X.save(); X.globalAlpha = .45; X.fillStyle = '#ff2a8a'; X.beginPath(); X.arc(p.x, p.y, r + 4, 0, 7); X.fill();
    X.globalAlpha = 1; X.fillStyle = S.fl > 0 ? '#ffffff' : '#ff4fb0'; X.beginPath(); X.arc(p.x, p.y, r, 0, 7); X.fill();
    X.fillStyle = '#ffe27a'; X.beginPath(); X.arc(p.x, p.y, Math.max(1.5, r * .55 * hp), 0, 7); X.fill();   // its core shrinks as it wears down
    X.strokeStyle = '#070a08'; X.lineWidth = 1.5; X.beginPath(); X.arc(p.x, p.y, r, 0, 7); X.stroke(); X.restore();
  });
  if (mbArtOK(M)) mbArtParIn(z, M, now);   // sheet art: parasites pulling back in as it gets up
  if (M.grb) mbGrabDraw(z, M);
  if (M.st == 'stun' && !(M.exT > 0)) for (let i = 0; i < 3; i++) { const g = now / 260 + i * 2.094, sx2 = z.x + Math.cos(g) * D.w * .3, sy2 = fy - D.h - 4 + Math.sin(g) * 5; X.fillStyle = '#ffe27a'; X.fillRect(Math.round(sx2) - 2, Math.round(sy2) - 2, 4, 4); X.fillStyle = '#070a08'; X.fillRect(Math.round(sx2) - 1, Math.round(sy2) - 1, 2, 2) }   // stunned: stars round its head
  mbBars(z, M, D, Math.min(fy - lift - D.h * (kneel ? .72 : 1) - 12, mbArtTop(z, M) - 10));   // above any neck parasite
}
// over its head: health (red), and the stagger meter under it (amber; magenta and shrinking while it kneels: the window left)
function mbBars(z, M, D, y) {
  if (M.hideBar) return; const w = Math.max(40, Math.min(70, D.w + 6)), x = Math.round(z.x - w / 2); y = Math.round(y);
  X.fillStyle = mbArmor(M) < (D.armor || 0) ? (Math.sin(performance.now() / 80) > 0 ? '#ffe27a' : '#ff9a2e') : '#070a08'; X.fillRect(x - 1, y - 1, w + 2, 9);   // a bright frame: its armour is off right now
  X.fillStyle = '#3d1414'; X.fillRect(x, y, w, 4); X.fillStyle = '#d8403a'; X.fillRect(x, y, Math.round(w * Math.max(0, z.hp / z.mh)), 4);
  if (M.st == 'stagger') { X.fillStyle = '#4a1430'; X.fillRect(x, y + 5, w, 2); X.fillStyle = '#ff4fb0'; X.fillRect(x, y + 5, Math.round(w * Math.max(0, 1 - M.t / Math.max(.01, M.d))), 2) }
  if (D.rgm && mbPas(D, 'rage')) { const yy = y + (D.noStg ? 5 : 8), v = Math.min(1, (M.rgv || 0) / D.rgm.max); X.fillStyle = '#070a08'; X.fillRect(x - 1, yy - 1, w + 2, 4); X.fillStyle = '#3a1010'; X.fillRect(x, yy, w, 2); X.fillStyle = M.exT > 0 ? '#9a9aa8' : M.rgT > 0 ? (Math.sin(performance.now() / 60) > 0 ? '#ff2a1a' : '#ffd0c0') : '#e0402a'; X.fillRect(x, yy, Math.round(w * (M.exT > 0 ? 1 : v)), 2) }   // its rage meter
  else if (!D.noStg) { X.fillStyle = '#3a2a10'; X.fillRect(x, y + 5, w, 2); X.fillStyle = M.grd ? '#9fd8ff' : '#ffb02e'; X.fillRect(x, y + 5, Math.round(w * Math.min(1, M.stg / mbStgMax(z))), 2) }
  if (mbPas(D, 'kinetic')) { const e = Math.min(1, (M.en || 0) / Math.max(1, D.kin.full)); X.fillStyle = '#070a08'; X.fillRect(x - 1, y + 8, w + 2, 4); X.fillStyle = '#123040'; X.fillRect(x, y + 9, w, 2); X.fillStyle = e >= 1 && Math.sin(performance.now() / 70) > 0 ? '#ffffff' : '#78d2ff'; X.fillRect(x, y + 9, Math.round(w * e), 2) }   // kinetic energy (blue)
}
{ const b0 = boss; boss = function (z, T) { if (z && z.mbo) return mbDraw(z, T); return b0.apply(this, arguments) }; boss.base = b0 }

// ---------- fallen bosses: it topples backwards, lies a while, then fades ----------
const MBDG = { fall: .9, lie: 8, fade: 1.5 };
function mbDeadDraw() {
  if (!MBDEAD.length) return; const keep = [];
  for (const B of MBDEAD) {
    const age = MBCLK - B.t0, D = B.D, s = (D.art && D.art.scale) || 2; if (age > MBDG.fall + MBDG.lie + MBDG.fade) continue; keep.push(B);
    const u = Math.min(1, age / MBDG.fall), side = Math.cos(B.fa) >= 0 ? -1 : 1, fy = B.y + D.fy;
    X.save(); X.globalAlpha = age > MBDG.fall + MBDG.lie ? Math.max(0, 1 - (age - MBDG.fall - MBDG.lie) / MBDG.fade) : 1;
    if (mbArtDead(B, age)) { X.restore(); continue }   // sheet art: its own death frames (miniboss/art.js)
    X.translate(B.x, fy); X.rotate(side * u * u * Math.PI / 2 * .92); X.translate(-B.x, -fy);
    if (D.art && D.art.body == 'spider') { X.restore(); X.save(); X.globalAlpha = age > MBDG.fall + MBDG.lie ? Math.max(0, 1 - (age - MBDG.fall - MBDG.lie) / MBDG.fade) : 1; mbSpider({ x: B.x, y: B.y, mbo: { fa: B.fa, D } }, { fa: B.fa, D, dead: u }, D, fy, 0, 0, 0) }   // a spider: on its back, legs curled
    else mbBody(mbFrame(B.lk, B.fa, 'idle', 0), B.x, fy, s, s, { tint: D.art && D.art.tint, bone: D.art && D.art.bone, dk: '' });
    X.restore();
    if (age < MBDG.fall + .05 && age + .02 >= MBDG.fall) { for (let i = 0; i < 18; i++) { const a = Math.random() * 6.283; pt.push({ x: B.x - side * D.h * .5, y: fy, vx: Math.cos(a) * 90, vy: -Math.random() * 60, l: .5, c: i % 2 ? '#8a7a68' : '#b8a890' }) } }
  }
  MBDEAD = keep;
}

// ---------- thrown things and hazard zones (MBPJ, MBHZ in miniboss/core.js) ----------
// on the ground, under every character: zones; in the Test Room only, where each thing in the air will land (the ring closes as it comes)
// a closed wobbly outline round (x, y): radius r across, ry down, bent by the blob B (miniboss/core.js mbBlob)
function mbBlobPath(x, y, r, ry, B) { X.beginPath(); if (!B) { X.ellipse(x, y, r, ry, 0, 0, 7); return } const n = 24, P = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, k = mbBlobK(B, a); P.push([x + Math.cos(a) * r * k, y + Math.sin(a) * ry * k]) }
  X.moveTo((P[0][0] + P[n - 1][0]) / 2, (P[0][1] + P[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; X.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) } X.closePath() }
// a wall crawler's legs: long jointed limbs; on a wall they grip its edge, a limb whose sac is popped dangles; on the ground
// they splay out round it. Drawn under its body.
function mbLegs(z, M, D, fy, lift, now) {
  if (!mbPas(D, 'climb')) return; const S = (D.wp || []).find(v => v.lay == 'limbs'), have = new Set(((S && M.wp[S.id]) ? M.wp[S.id].s : []).map(s => s.li)), n = M.wn;
  X.save(); X.lineCap = 'round';
  MBLIMB.forEach((L, i) => { const bx = z.x + L[0] * D.w * .6, by = fy - lift - L[1] * D.h * .7, side = L[0] < 0 ? -1 : 1, front = i < 2 ? 1 : 0; let ex, ey;
    if (M.wall && n && (have.has(i) || !S)) { const tx = -n.ny, ty = n.nx, off = (L[0]) * D.w * 1.1 + (front ? 6 : -6); ex = n.x + tx * off - n.nx * 2; ey = n.y + ty * off - n.ny * 2 - lift * .4 }   // gripping the wall's edge
    else if (M.wall) { ex = bx + side * 6; ey = by + 22 + Math.sin(now / 200 + i) * 3 }   // lost its grip: dangling
    else { const a = (side < 0 ? Math.PI : 0) + (front ? -.5 : .5) * side + Math.sin(now / 160 + i * 1.7) * .12; ex = z.x + Math.cos(a) * D.w * .75; ey = fy + Math.sin(a) * D.w * .35 }
    const kx = (bx + ex) / 2 + side * 10, ky = Math.min(by, ey) - 10;
    X.strokeStyle = '#070a08'; X.lineWidth = 5; X.beginPath(); X.moveTo(bx, by); X.lineTo(kx, ky); X.lineTo(ex, ey); X.stroke();
    X.strokeStyle = (D.art && D.art.bone) || '#9a8a9a'; X.lineWidth = 3; X.stroke() });
  X.restore() }
// ---------- animated legs (art.legs): presentation only, kept in z.mbd.lg ----------
// A gait cycle driven by its speed: each foot is planted for part of the cycle, then swings (eased, lifting) to a spot a
// little ahead of where it rests; the legs go in two alternating groups, half a cycle apart (art.stepSeconds sets the pace). On a wall the feet grip its edge (a leg whose
// sac is popped dangles); on a ceiling they grip the ceiling round it.
const MBLEGA = { 4: [-.95, .95, -2.25, 2.25], 6: [-.6, .6, -1.6, 1.6, -2.5, 2.5], 8: [-.42, .42, -1.0, 1.0, -1.85, 1.85, -2.55, 2.55] };   // rest angles from its facing
const mbLegG = i => ((i & 1) + (i >> 1)) & 1;   // its step group: diagonal pairs
function mbLegRig(z, M, D, fy, lift, now) {
  const Ar = D.art, n = Math.max(2, Ar.legs | 0), W = z.mbd || (z.mbd = { px: z.x, py: z.y, wp: 0 }), dt = Math.min(.05, Math.max(0, (now - (W.lt || now)) / 1000));
  const dx = z.x - (W.lx ?? z.x), dy = z.y - (W.ly ?? z.y), jump = Math.hypot(dx, dy); W.lt = now; W.lx = z.x; W.ly = z.y;
  const e = 1 - Math.exp(-dt * 10); W.lvx = (W.lvx || 0) + ((dt > 0 ? dx / dt : 0) - (W.lvx || 0)) * e; W.lvy = (W.lvy || 0) + ((dt > 0 ? dy / dt : 0) - (W.lvy || 0)) * e;   // its speed, smoothed
  const vx = W.lvx, vy = W.lvy, sp = Math.hypot(vx, vy);
  W.lh = W.lh == null ? M.fa : W.lh + mbAng(M.fa - W.lh) * (1 - Math.exp(-dt * 9));   // its legs turn smoothly after its facing
  const A = MBLEGA[n] || Array.from({ length: n }, (_, i) => (i & 1 ? 1 : -1) * (.5 + (i >> 1) * 2 / Math.max(1, (n >> 1) - 1))), h = W.lh, R = D.w * .5 * (Ar.lgr || 1), ceil = !!M.ceil;
  const S = (D.wp || []).find(v => v.lay == 'limbs'), have = new Set(((S && M.wp[S.id]) ? M.wp[S.id].s : []).map(s => s.li)), nw = M.wn;
  let G = W.lg; if (!G || G.length != n) G = W.lg = A.map(() => ({ x: null, y: null, fx: 0, fy: 0, t: 1, up: 0, sw: 0 }));
  if (W.ll != null && Math.abs(lift - W.ll) > .5) W.lsT = .2; W.ll = lift; if (W.lsT > 0) W.lsT -= dt;   // climbing up or dropping down: its feet follow for a moment
  const follow = W.lsT > 0 || !!M.pk, sk = 1 - Math.exp(-dt * 14);   // in the air too (a pounce)
  // where each foot rests now, and whether it hangs loose (a wall crawler's limb that lost its grip)
  const RX = [], RY = [], LO = []; let need = 0;
  for (let i = 0; i < n; i++) { const a = h + A[i]; let rx, ry, lo = 0;
    if (M.wall && nw && n == 4) { if (S && !have.has(i)) { rx = z.x + Math.cos(a) * D.w * .3; ry = fy - lift + 18 + Math.sin(now / 200 + i) * 3; lo = 1 }
      else { const tx = -nw.ny, ty = nw.nx, off = Math.sin(A[i]) * D.w * .55 + Math.cos(A[i]) * D.w * .3; rx = nw.x + tx * off; ry = nw.y + ty * off - lift * .4 } }
    else { rx = z.x + Math.cos(a) * R; ry = fy + Math.sin(a) * R * .72 - (ceil ? lift : 0) }
    RX.push(rx); RY.push(ry); LO.push(lo); const f = G[i]; if (f.x != null && !lo && (f.sw || Math.hypot(rx - f.x, ry - f.y) > R * .3)) need = 1 }
  // the gait: one cycle is a stance (duty of it, the foot planted) and a swing (the foot eases through the air to where it
  // will be needed); the two groups of legs are half a cycle apart. The cycle runs with its speed, never faster than a step
  // of stepSeconds allows (a little faster at a sprint); standing still it only runs to bring stray feet home.
  const duty = .6, mxr = (1 - duty) / Math.max(.08, Ar.lgt || .2), r0 = sp / (R * 1.8);
  let rate = Math.max(Math.min(mxr * .55, sp / (R * .35)), Math.min(r0 > mxr * 1.5 ? mxr * 1.3 : mxr, r0)); if (sp < 8 && need) rate = Math.max(rate, mxr * .6);
  W.lgp = ((W.lgp || 0) + rate * dt) % 1;
  const stride = rate > 0 ? sp / rate : 0, ld = sp > 1 ? Math.min(R * .6, stride * duty / 2) / sp : 0;
  for (let i = 0; i < n; i++) { const f = G[i], rx = RX[i], ry = RY[i];
    if (f.x == null || M.st == 'dying' || jump > R * 3) { f.x = rx; f.y = ry; f.t = 1; f.up = 0; f.sw = 0; continue }   // new, dead or moved in one go: set down where it rests
    if (LO[i] || follow) { f.x += (rx - f.x) * sk; f.y += (ry - f.y) * sk; f.up *= 1 - sk; f.t = 1; f.sw = 0; continue }   // loose or in the air: it trails after its body
    const ph = (W.lgp + (mbLegG(i) ? .5 : 0)) % 1;
    if (ph >= duty) { if (!f.sw) { f.sw = 1; f.fx = f.x; f.fy = f.y } const u = (ph - duty) / (1 - duty), s = u * u * u * (u * (u * 6 - 15) + 10), tx = rx + vx * ld, ty = ry + vy * ld;   // swing: eased out and in
      f.x = f.fx + (tx - f.fx) * s; f.y = f.fy + (ty - f.fy) * s; f.up = Math.sin(Math.PI * u) * R * .22; f.t = u }
    else { f.sw = 0; f.t = 1; f.up *= .6; const d = Math.hypot(f.x - rx, f.y - ry), mx = R * .9; if (d > mx) { f.x = rx + (f.x - rx) * mx / d; f.y = ry + (f.y - ry) * mx / d } } }   // stance: planted; dragged along rather than stretched out of reach
  return { G, A, h, R, fy, lift, ceil, n } }
// pass 0: the legs behind its body (feet further up the screen), 1: those in front
function mbLegDraw(z, M, D, rig, pass) {
  const Ar = D.art, sp = Ar.lgs == 'spider', col = Ar.lgc || '#7a2c24', k = Ar.lgw || 1, now = performance.now(), dead = M.dead || 0;
  const by = rig.fy - rig.lift - (rig.ceil ? D.h * .5 : D.h * (sp ? .42 : .22));
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round';
  for (let i = 0; i < rig.n; i++) { const f = rig.G[i], a = rig.h + rig.A[i]; if (f.x == null) continue; const front = f.y > by + (sp ? 0 : 6); if (front != !!pass) continue;
    const hx = z.x + Math.cos(a) * D.w * (sp ? .16 : .22), hy = by + Math.sin(a) * D.w * (sp ? .12 : .16), fx = f.x, fy = f.y - f.up * (rig.ceil ? -1 : 1);
    const ox = fx - z.x, oy = fy - rig.fy, ol = Math.hypot(ox, oy) || 1, ux = ox / ol, uy = oy / ol;
    const kh = D.h * (Ar.lgk ?? .5) * (rig.ceil ? -.5 : 1), kx = hx + (fx - hx) * (sp ? .4 : .5) + ux * rig.R * (sp ? .1 : .28), ky = hy + (fy - hy) * (sp ? .4 : .5) - kh;
    if (sp) {   // a spider leg: thin, jointed, arching high, a fine point at the end
      const w1 = Math.max(1.5, D.w * .055 * k), w2 = Math.max(1, D.w * .035 * k);
      X.strokeStyle = '#070608'; X.lineWidth = w1 + 2.5; X.beginPath(); X.moveTo(hx, hy); X.lineTo(kx, ky); X.stroke(); X.lineWidth = w2 + 2.5; X.beginPath(); X.moveTo(kx, ky); X.lineTo(fx, fy); X.stroke();
      X.strokeStyle = col; X.lineWidth = w1; X.beginPath(); X.moveTo(hx, hy); X.lineTo(kx, ky); X.stroke(); X.lineWidth = w2; X.beginPath(); X.moveTo(kx, ky); X.lineTo(fx, fy); X.stroke();
      X.fillStyle = Ar.bone || '#a89a8a'; X.beginPath(); X.arc(kx, ky, w1 * .55, 0, 7); X.fill();   // its knee joint
      X.strokeStyle = 'rgba(0,0,0,.45)'; X.lineWidth = 1; X.beginPath(); for (let j = 1; j < 4; j++) { const px = kx + (fx - kx) * j / 4, py = ky + (fy - ky) * j / 4; X.moveTo(px, py); X.lineTo(px + uy * 3, py - ux * 3) } X.stroke();   // bristles
      continue }
    // a long muscular limb: thick at the shoulder, high elbow, big clawed hand
    const w1 = D.w * .24 * k, w2 = D.w * .16 * k, w3 = D.w * .1 * k, wx = fx - ux * D.w * .06, wy = fy - uy * D.w * .06;
    for (const [lw, c] of [[3, '#140806'], [0, col]]) { X.strokeStyle = c; X.lineWidth = w1 + lw; X.beginPath(); X.moveTo(hx, hy); X.lineTo(kx, ky); X.stroke();
      X.lineWidth = w2 + lw; X.beginPath(); X.moveTo(kx, ky); X.lineTo((kx + wx) / 2, (ky + wy) / 2); X.stroke(); X.lineWidth = w3 + lw; X.beginPath(); X.moveTo((kx + wx) / 2, (ky + wy) / 2); X.lineTo(wx, wy); X.stroke() }
    X.strokeStyle = 'rgba(255,190,170,.35)'; X.lineWidth = Math.max(1, w1 * .25); X.beginPath(); X.moveTo(hx, hy - w1 * .2); X.lineTo(kx, ky - w1 * .2); X.stroke();   // the light along its muscle
    X.fillStyle = '#140806'; X.beginPath(); X.ellipse(fx, fy, w2 * .75, w2 * .5, 0, 0, 7); X.fill(); X.fillStyle = col; X.beginPath(); X.ellipse(fx, fy, w2 * .6, w2 * .38, 0, 0, 7); X.fill();   // its hand
    for (let c = -1; c <= 1; c++) { const ca = Math.atan2(uy, ux) + c * .42, L = D.w * (.22 + (c ? 0 : .05)), ex = fx + Math.cos(ca) * L, ey = fy + Math.sin(ca) * L * .8, mx = fx + Math.cos(ca - .25) * L * .6, my = fy + Math.sin(ca - .25) * L * .5;   // long hooked claws
      X.strokeStyle = '#140806'; X.lineWidth = 3.5; X.beginPath(); X.moveTo(fx, fy); X.quadraticCurveTo(mx, my, ex, ey); X.stroke(); X.strokeStyle = '#efe6cc'; X.lineWidth = 1.8; X.stroke() } }
  X.restore() }
// the giant spider's body (art.body 'spider'): a big swollen abdomen behind, its head in front with a cluster of eyes and
// fangs; raised on its legs (its shadow on the ground). u: how far through a wind-up (it rears back). M.dead: on its back.
function mbSpider(z, M, D, fy, lift, now, u) {
  const Ar = D.art || {}, h = M.fa, w = D.w, dead = M.dead || 0, cy = fy - lift - D.h * (.42 - .12 * dead) + (u || 0) * -4, base = Ar.tint && !/rgba/.test(Ar.tint) ? Ar.tint : '#2a1e22', mk = Ar.bone || '#c8b89a';
  if (!dead) { X.fillStyle = 'rgba(0,0,0,.32)'; X.beginPath(); X.ellipse(z.x - Math.cos(h) * w * .12, fy, w * .55, w * .2, 0, 0, 7); X.fill() }
  X.save(); X.translate(z.x, cy); X.scale(1, .8); X.rotate(h); if (dead) X.scale(1, -1);
  const ab = w * .36, abx = -w * .34 - (u || 0) * 4;
  X.fillStyle = '#070608'; X.beginPath(); X.ellipse(abx, 0, ab + 2, ab * .82 + 2, 0, 0, 7); X.fill(); X.fillStyle = base; X.beginPath(); X.ellipse(abx, 0, ab, ab * .82, 0, 0, 7); X.fill();   // abdomen
  X.fillStyle = mk; X.globalAlpha = .75; for (let j = 0; j < 3; j++) { X.beginPath(); X.ellipse(abx - ab * .5 + j * ab * .38, 0, ab * .1, ab * (.45 - j * .1), 0, 0, 7); X.fill() } X.globalAlpha = 1;   // bands across its back
  X.fillStyle = 'rgba(255,255,255,.12)'; X.beginPath(); X.ellipse(abx + ab * .2, -ab * .3, ab * .45, ab * .25, -.3, 0, 7); X.fill();
  X.fillStyle = '#070608'; X.beginPath(); X.ellipse(w * .04, 0, w * .22, w * .18, 0, 0, 7); X.fill(); X.fillStyle = base; X.beginPath(); X.ellipse(w * .04, 0, w * .2, w * .16, 0, 0, 7); X.fill();   // its head and thorax
  for (const s of [-1, 1]) { X.strokeStyle = '#070608'; X.lineWidth = 4; X.beginPath(); X.moveTo(w * .2, s * w * .05); X.quadraticCurveTo(w * .3, s * w * .07, w * .3 + (u || 0) * 4, s * w * .015); X.stroke(); X.strokeStyle = mk; X.lineWidth = 2; X.stroke() }   // fangs
  X.fillStyle = '#ff2a3a'; for (const [ex, ey, r] of [[.16, -.04, .028], [.16, .04, .028], [.12, -.075, .018], [.12, .075, .018], [.11, -.02, .015], [.11, .02, .015]]) { X.beginPath(); X.arc(w * ex, w * ey, Math.max(1.2, w * r), 0, 7); X.fill() }   // eyes
  X.restore() }
// ---------- baby spiders: brood zombies with w.sl (summon look "spider") are drawn as spiderlings ----------
// Ordinary zombies underneath (their kind still decides how they fight); the kind shows in the spider: Brutes big with
// bone plates, Spitters a glowing green abdomen, Runners and Dashers long-legged and striped. Legs scuttle as it moves.
function mbSpiderling(z) {
  const T = ZT[z.t], r = Math.max(5, (T.r || 7) * (z.t == 2 ? 1 : 1.15)), W = z.slw || (z.slw = { px: z.x, py: z.y, h: Math.random() * 6.28, ph: Math.random() * 6, mv: 0 });
  const dx = z.x - W.px, dy = z.y - W.py, sp = Math.hypot(dx, dy); if (sp > .3) W.h = Math.atan2(dy, dx); W.mv = W.mv * .85 + Math.min(4, sp) * .15; W.px = z.x; W.py = z.y; W.ph += .25 + W.mv * .6;
  const B = z.slb || {}, base = B.c || '#3a2a24', mk = B.m || '#c8b08a', cy = z.y - r * .5, h = W.h, long = z.t == 1 || z.t == 3, leg = r * (long ? 2.4 : 2), mv = Math.min(1, W.mv);
  X.save(); if (z.ri > 0) X.globalAlpha = .55;
  X.fillStyle = 'rgba(0,0,0,.28)'; X.beginPath(); X.ellipse(z.x, z.y + 2, r * 1.6, r * .55, 0, 0, 7); X.fill();
  X.lineCap = 'round'; X.strokeStyle = '#120c0e'; X.lineWidth = Math.max(1.2, r * .22);   // eight scuttling legs
  for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, j = i & 3, sw = Math.sin(W.ph + j * 1.7 + (s > 0 ? Math.PI : 0)) * .28 * (.3 + mv), a = h + s * (.55 + j * .62) + sw;
    const fx = z.x + Math.cos(a) * leg, fy = cy + r * .5 + Math.sin(a) * leg * .7, kx = (z.x + fx) / 2 + Math.cos(a) * r * .2, ky = (cy + fy) / 2 - r * .9;
    X.beginPath(); X.moveTo(z.x + Math.cos(a) * r * .3, cy + Math.sin(a) * r * .25); X.lineTo(kx, ky); X.lineTo(fx, fy); X.stroke() }
  X.translate(z.x, cy); X.scale(1, .8); X.rotate(h);
  const ab = r * (z.t == 2 ? 1.15 : 1);
  X.fillStyle = '#070608'; X.beginPath(); X.ellipse(-ab * .75, 0, ab + 1.2, ab * .82 + 1.2, 0, 0, 7); X.fill();
  X.fillStyle = z.t == 11 ? '#3a5a1a' : base; X.beginPath(); X.ellipse(-ab * .75, 0, ab, ab * .82, 0, 0, 7); X.fill();   // abdomen
  if (z.t == 11) { X.fillStyle = '#9fe060'; X.globalAlpha *= .6 + .4 * Math.sin(performance.now() / 160 + W.ph); X.beginPath(); X.arc(-ab * .8, 0, ab * .45, 0, 7); X.fill(); X.globalAlpha = z.ri > 0 ? .55 : 1 }   // a spitter: acid glowing through it
  else if (z.t == 2) { X.strokeStyle = mk; X.lineWidth = Math.max(1.5, r * .22); for (let k = 0; k < 3; k++) { X.beginPath(); X.arc(-ab * .75, 0, ab * (.35 + k * .22), -1.1, 1.1); X.stroke() } }   // a brute: bone plates
  else if (long) { X.fillStyle = '#b83a3a'; X.fillRect(-ab * 1.5, -ab * .12, ab * 1.4, ab * .24) }   // runners and dashers: a red stripe
  else { X.fillStyle = mk; X.globalAlpha *= .7; X.beginPath(); X.ellipse(-ab * .75, 0, ab * .25, ab * .45, 0, 0, 7); X.fill(); X.globalAlpha = z.ri > 0 ? .55 : 1 }
  X.fillStyle = '#070608'; X.beginPath(); X.ellipse(r * .25, 0, r * .55 + 1, r * .48 + 1, 0, 0, 7); X.fill(); X.fillStyle = base; X.beginPath(); X.ellipse(r * .25, 0, r * .55, r * .48, 0, 0, 7); X.fill();   // head
  X.fillStyle = '#ff2a3a'; X.fillRect(r * .5, -r * .25, Math.max(1, r * .18), Math.max(1, r * .18)); X.fillRect(r * .5, r * .1, Math.max(1, r * .18), Math.max(1, r * .18));   // eyes
  X.restore();
  if (z.hp < z.mh && z.mh > 0 && z.t == 2) { X.fillStyle = '#300'; X.fillRect(z.x - 8, cy - r * 1.6, 16, 2); X.fillStyle = '#e44'; X.fillRect(z.x - 8, cy - r * 1.6, 16 * Math.max(0, z.hp / z.mh), 2) }
}
{ const d0 = zDr; zDr = function (z) { let r; const k = z ? (z.mbc ? z.mbc.sz : z.mbk ? z.mbk.sz || 1 : 1) : 1;   // champions and grown Brutes are drawn bigger (round their feet)
    if (k != 1) { X.save(); X.translate(z.x, z.y + 12); X.scale(k, k); X.translate(-z.x, -z.y - 12) }
    if (z && z.sl) mbSpiderling(z); else r = d0.apply(this, arguments); if (k != 1) X.restore(); if (z && (z.mbov || z.mbf || z.mbr || z.mbc)) mbMarkDraw(z); return r } }   // and the marks a boss leaves on zombies   // and the marks a boss leaves on zombies   // the game's zombie drawing (world/wall-index.js)
{ const s0 = csZ; csZ = function (S, z) { if (z && z.sl) return; return s0.apply(this, arguments) } }   // and their cast shadows (render/shadows.js): a spiderling draws its own
// ---------- the Overlord's look and what it does to the horde ----------
// its swollen cranium (art.head), veins glowing in art.glowColor, pulsing; y: the top of its body
function mbCranium(z, M, D, y, now) { const Ar = D.art, r = D.w * .3 * Ar.head, cx = z.x + Math.cos(M.fa) * r * .1, cy = y + r * .35, pu = .55 + .45 * Math.sin(now / 260);
  X.save(); X.fillStyle = '#0a0608'; X.beginPath(); X.ellipse(cx, cy, r + 1.5, r * .86 + 1.5, 0, 0, 7); X.fill(); X.fillStyle = '#b8a0ac'; X.beginPath(); X.ellipse(cx, cy, r, r * .86, 0, 0, 7); X.fill();
  X.fillStyle = 'rgba(255,255,255,.18)'; X.beginPath(); X.ellipse(cx - r * .3, cy - r * .35, r * .45, r * .28, -.4, 0, 7); X.fill();
  X.strokeStyle = Ar.glc || '#b48aff'; X.globalAlpha = pu; X.lineWidth = 1.4; X.beginPath();   // veins
  for (let k = 0; k < 5; k++) { const a = -2.6 + k * .55; X.moveTo(cx + Math.cos(a) * r * .2, cy + Math.sin(a) * r * .2); X.quadraticCurveTo(cx + Math.cos(a + .3) * r * .6, cy + Math.sin(a + .3) * r * .5, cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .8) } X.stroke();
  X.globalAlpha = pu * .35; X.fillStyle = Ar.glc || '#b48aff'; X.beginPath(); X.ellipse(cx, cy, r * 1.25, r * 1.05, 0, 0, 7); X.fill(); X.restore() }
// its empower pulse: a violet ring spreading out, and a thread to each zombie it strengthened
function mbEmpDraw(z, M, fy) { const u = (MBCLK - M.empT) / .7, r = M.empR * Math.min(1, u * 1.4); X.save(); X.globalAlpha = .7 * (1 - u); X.strokeStyle = '#c89aff'; X.lineWidth = 4; X.beginPath(); X.ellipse(z.x, fy, r, r * .75, 0, 0, 7); X.stroke();
  X.lineWidth = 1.5; X.strokeStyle = '#e8d8ff'; X.beginPath(); for (const w of M.empL || []) if (w.hp > 0) { X.moveTo(z.x, fy - M.D.h * .8); X.lineTo(w.x, w.y - 10) } X.stroke(); X.restore() }
// the mark on a zombie a boss strengthened (w.mbov), sent to flank (w.mbf) or raised from the dead (w.mbr)
function mbMarkDraw(w) { const B = w.mbov || (w.mbc && w.mbc.z); if (B && !(B.hp > 0 && zs.includes(B))) { w.mbov = null; return }
  const ru = w.fx && w.fx.find(f => f.k == 'rush');
  if (ru) { const T0 = ZT[w.t], pu = .55 + .45 * Math.sin(performance.now() / 70 + w.x); X.save(); X.globalAlpha = .35 * pu * Math.min(1, ru.t / .5); X.fillStyle = '#ff2a1a'; X.beginPath(); X.ellipse(w.x, w.y - (T0.r || 8), (T0.r || 8) * 1.6, (T0.r || 8) * 2.2, 0, 0, 7); X.fill();   // rushing: glowing red
    X.globalAlpha = .8 * Math.min(1, ru.t / .5); X.strokeStyle = '#ff5a3a'; X.lineWidth = 2; X.beginPath(); X.ellipse(w.x, w.y + 1, (T0.r || 8) + 4, 5, 0, 0, 7); X.stroke(); X.restore() }
  if (w.mbc) { const T0 = ZT[w.t], r0 = (T0.r || 8) * w.mbc.sz, pu = .6 + .4 * Math.sin(performance.now() / 120 + w.y); X.save(); X.globalAlpha = .3 * pu; X.fillStyle = '#b48aff'; X.beginPath(); X.ellipse(w.x, w.y - r0 * .9, r0 * 1.6, r0 * 2.1, 0, 0, 7); X.fill();   // a champion: a violet glow round it
    X.globalAlpha = .9; X.strokeStyle = '#d8b8ff'; X.lineWidth = 3; X.beginPath(); X.ellipse(w.x, w.y + 2, r0 + 6, 7, 0, 0, 7); X.stroke(); X.restore() }
  const fx = (w.fx || []).filter(f => B && f.s === B), now = performance.now(), T = ZT[w.t], top = w.y - (T.r || 8) * 2.6 * (w.mbc ? w.mbc.sz : w.mbk ? w.mbk.sz || 1 : 1) - 10, pu = .6 + .4 * Math.sin(now / 150 + w.x);
  if (!fx.length && !w.mbf && !w.mbr && !w.mbc) { w.mbov = null; return }
  if (!fx.some(f => f.k != 'rush') && !w.mbf && !w.mbr && !w.mbc) return;   // rushing only: the red glow is its mark
  X.save(); let k = 0; for (const f of fx) { const c = MBFXC[f.k]; if (!c || f.k == 'rush') continue; X.globalAlpha = .75; X.strokeStyle = c; X.lineWidth = 2; X.beginPath(); X.ellipse(w.x, w.y + 1, (T.r || 8) + 3 + k * 3, 4 + k * 1.5, 0, 0, 7); X.stroke(); k++ }   // a ring at its feet for each effect
  X.globalAlpha = pu; X.fillStyle = '#b48aff'; X.strokeStyle = '#1a0a24'; X.lineWidth = 1.5;   // and a glowing violet eye over its head
  X.beginPath(); X.moveTo(w.x - 6, top); X.quadraticCurveTo(w.x, top - 5, w.x + 6, top); X.quadraticCurveTo(w.x, top + 5, w.x - 6, top); X.fill(); X.stroke(); X.fillStyle = '#fff'; X.beginPath(); X.arc(w.x, top, 1.6, 0, 7); X.fill();
  if (w.mbf) { const F = w.mbf, a = F.a + F.s * Math.PI / 2; X.globalAlpha = .85; X.strokeStyle = '#e8d8ff'; X.lineWidth = 2; X.beginPath(); for (let j = 0; j < 2; j++) { const bx = w.x + Math.cos(a) * (4 + j * 5), by = top - 9 + Math.sin(a) * (4 + j * 5) * .6; X.moveTo(bx - Math.cos(a - .7) * 5, by - Math.sin(a - .7) * 5); X.lineTo(bx, by); X.lineTo(bx - Math.cos(a + .7) * 5, by - Math.sin(a + .7) * 5) } X.stroke() }   // flanking: chevrons the way it is going
  if (w.mbr && Math.random() < .15) pt.push({ x: w.x + (Math.random() - .5) * 10, y: w.y - Math.random() * 18, vx: 0, vy: -25, l: .5, c: '#8a6aaa' });   // raised: wisps rising off it
  X.restore() }
// ---------- fliers ----------
// its shadow on the ground while it is up (k: 0..1 how high): wing-shaped, beating, dark with a pale rim so it reads on dark ground too
function mbAirShadow(z, D, fy, now, k) { const w0 = D.w * (D.art.wng || 1.5) * (.55 + .12 * Math.sin(now / 110)); X.save(); X.translate(z.x, fy); X.fillStyle = '#000';
  for (const [sc, al] of [[1.3, .05], [1.2, .07], [1.1, .09], [1, .12], [.88, .14], [.74, .16]]) { const w = w0 * sc, h = sc; X.globalAlpha = al * (.5 + .5 * k) * 1.6;   // soft layers: its edge fades out
    X.beginPath(); X.ellipse(0, 0, D.w * .3 * sc, D.w * .16 * sc, 0, 0, 7); X.fill(); X.beginPath(); X.moveTo(0, -4 * h); X.quadraticCurveTo(-w * .6, -14 * h, -w, 2 * h); X.quadraticCurveTo(-w * .5, 4 * h, 0, 6 * h); X.quadraticCurveTo(w * .5, 4 * h, w, 2 * h); X.quadraticCurveTo(w * .6, -14 * h, 0, -4 * h); X.fill() }
  X.restore() }
// its leathery wings (art.wings): beating in the air, folded on the ground, torn where a wing's weak point is popped
function mbWings(z, M, D, y, now) { const Ar = D.art, span = D.w * Ar.wng, col = Ar.wgc || '#5a3a44', air = M.air && M.air != 'ground', beat = air ? Math.sin(now / (M.st == 'wind' ? 60 : 110)) : 0, sh = y - D.h * .62;
  const W = (D.wp || []).find(v => v.lay == 'wings'), have = new Set(((W && M.wp[W.id]) ? M.wp[W.id].s : []).map(s => s.li)), px = -Math.sin(M.fa), py = Math.cos(M.fa) * .6;
  X.save(); X.lineJoin = 'round';
  for (let k = 0; k < 2; k++) { const sd = k ? 1 : -1, torn = W && !have.has(k), L = span * (air ? .5 : .22) * (torn ? .6 : 1), ax = z.x + px * sd * D.w * .12, ay = sh + py * sd * D.w * .12;
    const tx = ax + px * sd * L, ty = ay + py * sd * L - (air ? 10 + beat * 16 : -14), ex = Math.abs(px) < .5 ? sd * L * .5 : 0;   // seen from the side its wings spread across the screen
    const fx = tx + ex, bx = ax + (tx - ax) * .45 + ex * .4, by = ay + (ty - ay) * .45 + L * .42, cx = ax + (tx - ax) * .8 + ex * .8, cy = ay + (ty - ay) * .8 + L * .3;
    X.fillStyle = '#0a0608'; X.strokeStyle = '#0a0608'; X.lineWidth = 3; X.beginPath(); X.moveTo(ax, ay); X.lineTo(fx, ty); X.lineTo(cx, cy); X.lineTo(bx, by); X.closePath(); X.fill(); X.stroke();
    X.fillStyle = torn ? '#2a1c22' : col; X.beginPath(); X.moveTo(ax, ay); X.lineTo(fx, ty); if (torn) { X.lineTo((fx + cx) / 2 - 4, (ty + cy) / 2 - 5) } X.lineTo(cx, cy); if (torn) X.lineTo((cx + bx) / 2, (cy + by) / 2 - 7); X.lineTo(bx, by); X.closePath(); X.fill();
    X.strokeStyle = Ar.bone || '#c8b8a8'; X.lineWidth = 1.5; X.beginPath(); X.moveTo(ax, ay); X.lineTo(fx, ty); X.moveTo(ax, ay); X.lineTo(cx, cy); X.moveTo(ax, ay); X.lineTo(bx, by); X.stroke() }   // the finger bones
  X.restore() }
// a dazed player's own view (the sonic scream): the edges blur dark and pale rings pulse; called for each player's view from hud
function mbDazeDraw(p, w, h) { const d = mbDaze(p), k = d ? d.s * (+MBG.dazeV || 0) : 0; if (!(k > 0) || !X.createRadialGradient) return; const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy), now = performance.now();
  X.save(); const g = X.createRadialGradient(cx, cy, R * (.55 - .25 * k), cx, cy, R); g.addColorStop(0, 'rgba(10,10,20,0)'); g.addColorStop(1, 'rgba(10,10,20,' + (.8 * k).toFixed(3) + ')'); X.fillStyle = g; X.fillRect(0, 0, w, h);
  X.strokeStyle = 'rgba(220,235,255,' + (.25 * k).toFixed(3) + ')'; X.lineWidth = 6; for (let i = 0; i < 3; i++) { const r = R * (.35 + ((now / 900 + i / 3) % 1) * .65); X.beginPath(); X.arc(cx, cy, r, 0, 7); X.stroke() } X.restore() }
if (typeof hud == 'function') { const h0 = hud; hud = function () { const r = h0.apply(this, arguments); try { if (P && P.fx) mbDazeDraw(P, W, H) } catch (e) {} return r } }
// the ridge of broken ground a burrower leaves (MBTRAIL): like a mole's run, a raised line of churned earth (concrete
// rubble indoors) with clods and cracks along it; it stays trailSeconds, fading out over its last trailFadeSeconds
function mbTrailDraw() { const ok = typeof cam == 'undefined' || !cam, cx = ok ? 0 : cam.x, cy = ok ? 0 : cam.y, vw = typeof W != 'undefined' ? W : 1e9, vh = typeof H != 'undefined' ? H : 1e9;
  X.save(); for (const p of MBTRAIL) { if (!ok && (p.x < cx - vw || p.x > cx + vw * 2 || p.y < cy - vh || p.y > cy + vh * 2)) continue;   // well off this view: skip
    const age = MBCLK - p.t, a = Math.min(1, age / .25, (p.L - age) / p.F); if (!(a > 0)) continue; const r = p.r, ca = Math.cos(p.a), sa = Math.sin(p.a), c1 = p.ind ? '#8e8c88' : '#6e5034', c2 = p.ind ? '#5c5a58' : '#3c2a1a', c3 = p.ind ? '#b0aea8' : '#8a6a44';
    X.globalAlpha = a; X.save(); X.translate(p.x, p.y); X.rotate(p.a);
    X.fillStyle = 'rgba(0,0,0,.22)'; X.beginPath(); X.ellipse(1, 3, r * (p.h ? 1.1 : .95), r * .55, 0, 0, 7); X.fill();   // its shade
    X.fillStyle = c2; X.beginPath(); X.ellipse(0, 0, r * (p.h ? 1 : .85), r * .5, 0, 0, 7); X.fill();
    if (p.h) { X.fillStyle = '#0c0806'; X.beginPath(); X.ellipse(0, 0, r * .55, r * .3, 0, 0, 7); X.fill() }   // the hole it dived into
    else { X.fillStyle = c1; X.beginPath(); X.ellipse(-1, -r * .12, r * .7, r * .3, 0, 0, 7); X.fill(); X.fillStyle = c3; X.beginPath(); X.ellipse(-2, -r * .2, r * .38, r * .14, 0, 0, 7); X.fill() }   // the raised top, lit
    X.fillStyle = c2; for (let k = 0; k < 3; k++) { const u = (p.s * 7 + k * 2.3) % 6.283, d = r * (.55 + ((p.s + k) % 1) * .35); X.fillRect(Math.round(Math.cos(u) * d) - 1.5, Math.round(Math.sin(u) * d * .5) - 1.5, 3, 3) }   // clods beside it
    X.restore() }
  X.restore() }
// the dive (M.dvU 0..1): it tips forward through the jump until it points head down, and the ground swallows it from the
// head as it goes in (everything below the ground line is cut away); the side it tips to is the way it faces
function mbDiveDraw(z, M, D, fy, lift, body) { const u = M.dvU || 0, ca = Math.cos(M.fa), side = Math.abs(ca) < .25 ? 1 : Math.sign(ca), up = Math.abs(ca) < .25,
  a = M.dvA || .4, ua = Math.min(1, u / a), v = u > a ? (u - a) / (1 - a) : 0, ang = side * Math.min(1, ua * 1.1) * Math.PI * .85, cx = z.x, cy = fy - lift - D.h * .5, sink = (1 - (1 - v) * (1 - v)) * D.h * 1.1;   // in the air it tips over quickly; in the ground it slows as it sinks
  X.save(); X.beginPath(); X.rect(cx - 400, fy - 900, 800, 900 + 2); X.clip();   // nothing shows below the ground
  X.translate(cx, cy + sink); if (up) X.scale(1, 1 - Math.min(1, ua * 1.1) * .5 * Math.sign(-Math.sin(M.fa) || 1)); else X.rotate(ang); X.translate(-cx, -cy); body(); X.restore() }
// a grabbed player: squeezed in its hands, and a prompt over them alone to mash fire or a direction, with their escape meter
function mbGrabDraw(z, M) { const G = M.grb, q = G && G.q; if (!q || !q.mbG) return; const now = performance.now(), u = Math.min(1, q.mbG.n / Math.max(1, G.need)), x = Math.round(q.x), y = Math.round(q.y - 46);
  X.save(); X.strokeStyle = '#3a1410'; X.lineWidth = 6; X.lineCap = 'round'; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(z.x + s * M.D.w * .3, z.y + M.D.fy - M.D.h * .55); X.quadraticCurveTo(q.x + s * 18, q.y - 30, q.x + s * 7, q.y - 12); X.stroke() }   // its arms round them
  const sq = .5 + .5 * Math.sin(now / 90); X.globalAlpha = .9; X.fillStyle = '#070a08'; X.fillRect(x - 34, y - 13, 68, 22); X.fillStyle = sq > .5 ? '#ffe27a' : '#ffffff'; X.font = '8px "Press Start 2P", monospace'; X.textAlign = 'center'; X.fillText('MASH!', x, y - 3);
  X.fillStyle = '#3a2a10'; X.fillRect(x - 30, y + 2, 60, 4); X.fillStyle = '#7dff8a'; X.fillRect(x - 30, y + 2, Math.round(60 * u), 4);
  X.globalAlpha = 1; X.restore() }
// ---------- burrowers ----------
// underground (M.und 'down' or 'rise'): a mound of broken ground that travels with it, cracks and clods flying; it heaves
// and shakes just before it bursts out. Debris takes the ground's colour (indoors: concrete; outdoors: earth).
function mbMound(z, M, D, fy, now) { const rise = M.und == 'rise', u = rise && M.st == 'wind' ? Math.min(1, M.t / Math.max(.01, M.d)) : 0, r = D.w * (.5 + .25 * u), sx = rise ? (Math.random() - .5) * 3 * (.4 + u) : 0, ind = mbIndoor(z.x, fy), c1 = ind ? '#8a8a90' : '#6a4a30', c2 = ind ? '#5a5a62' : '#3e2a1a';
  X.save(); X.translate(z.x + sx, fy); X.fillStyle = 'rgba(0,0,0,.3)'; X.beginPath(); X.ellipse(0, 2, r * 1.25, r * .55, 0, 0, 7); X.fill();
  X.fillStyle = c2; X.beginPath(); X.ellipse(0, 0, r, r * .5, 0, 0, 7); X.fill(); X.fillStyle = c1; X.beginPath(); X.ellipse(0, -r * .12 - u * 5, r * .78, r * .36 + u * 4, 0, 0, 7); X.fill();
  X.strokeStyle = '#120c08'; X.lineWidth = 1.6; X.beginPath(); for (let i = 0; i < 7; i++) { const a = i * .9 + (z.ph || 0), l = r * (1.1 + .35 * ((i * 7) % 3) + u * .5); X.moveTo(Math.cos(a) * r * .3, Math.sin(a) * r * .15); X.lineTo(Math.cos(a + .2) * l * .6, Math.sin(a + .2) * l * .32); X.lineTo(Math.cos(a) * l, Math.sin(a) * l * .5) } X.stroke();
  X.restore(); if (Math.random() < .5 + u) { const a = Math.random() * 6.283; pt.push({ x: z.x + Math.cos(a) * r * .8, y: fy + Math.sin(a) * r * .4, vx: Math.cos(a) * 40, vy: -40 - Math.random() * 60 * (1 + u), l: .4, c: Math.random() < .5 ? c1 : c2 }) } }
// its tongue (the lash ability, M.lsh): out from its mouth along its aim, a fat tip
function mbTongue(z, M, D) { const T = M.lsh; if (!T || T.out <= 1) return; const ex = T.x + Math.cos(T.a) * T.out, ey = T.y + Math.sin(T.a) * T.out;
  X.save(); X.lineCap = 'round'; X.strokeStyle = '#3a0c10'; X.lineWidth = 7; X.beginPath(); X.moveTo(T.x, T.y); X.lineTo(ex, ey); X.stroke(); X.strokeStyle = '#c8485a'; X.lineWidth = 4; X.stroke();
  X.fillStyle = '#3a0c10'; X.beginPath(); X.ellipse(ex, ey, 7, 5, T.a, 0, 7); X.fill(); X.fillStyle = '#e0607a'; X.beginPath(); X.ellipse(ex, ey, 5, 3.5, T.a, 0, 7); X.fill(); X.restore() }
// a web patch on the ground: spokes out to its uneven edge and rings of silk between them
function mbWebDraw(x, y, r, B, a) { const n = 10; X.globalAlpha = .7 * a; X.strokeStyle = '#eef0f8'; X.lineWidth = 1.2; X.beginPath();
  const E = []; for (let i = 0; i < n; i++) { const g = i / n * 6.283 + .2, k = B ? mbBlobK(B, g) : 1; E.push([Math.cos(g) * r * k, Math.sin(g) * r * .75 * k]); X.moveTo(x, y); X.lineTo(x + E[i][0], y + E[i][1]) }
  for (const f of [.3, .55, .8, 1]) { X.moveTo(x + E[0][0] * f, y + E[0][1] * f); for (let i = 1; i <= n; i++) { const e = E[i % n], p = E[i - 1], s = f * (.92 + .05 * ((i * 7) % 3)); X.quadraticCurveTo(x + (e[0] + p[0]) * f * .42, y + (e[1] + p[1]) * f * .42, x + e[0] * s, y + e[1] * s) } }
  X.stroke(); X.globalAlpha = .35 * a; X.strokeStyle = '#8a8aa0'; X.lineWidth = 3; mbBlobPath(x, y, r, r * .75, B); X.stroke() }
function mbGroundDraw() {
  const now = performance.now();
  if (MBTRAIL.length) mbTrailDraw();
  for (const h of MBHZ) { const a = Math.min(1, h.t / .6, (h.T - h.t) / .25 + .2), col = MBFXC[h.fx] || '#fff'; X.save(); X.globalAlpha = .2 * a; X.fillStyle = h.look == 'web' ? '#d8d8e8' : h.fx == 'slow' ? '#2a2018' : col; mbBlobPath(h.x, h.y, h.r, h.r * .75, h.gas ? null : h.B); X.fill();
    if (h.look == 'web') { mbWebDraw(h.x, h.y, h.r, h.B, a); X.restore(); continue }
    if (h.fx == 'slow') { X.globalAlpha = .75 * a; X.strokeStyle = '#120d09'; X.lineWidth = 2; for (let i = 0; i < 9; i++) { const g = i * 2.399 + (h.x + h.y) % 1, r0 = h.r * .12, r1 = h.r * (.55 + .4 * ((i * 37) % 10) / 10); X.beginPath(); X.moveTo(h.x + Math.cos(g) * r0, h.y + Math.sin(g) * r0 * .75);
      X.lineTo(h.x + Math.cos(g + .18) * r1 * .55, h.y + Math.sin(g + .18) * r1 * .55 * .75); X.lineTo(h.x + Math.cos(g - .08) * r1, h.y + Math.sin(g - .08) * r1 * .75); X.stroke() } }
    X.globalAlpha = .5 * a; X.strokeStyle = col; X.lineWidth = 1.5; X.setLineDash && X.setLineDash([4, 5]); mbBlobPath(h.x, h.y, h.r, h.r * .75, h.gas ? null : h.B); X.stroke(); X.setLineDash && X.setLineDash([]); X.restore() }
  for (const p of MBPJ) { const u = Math.max(0, Math.min(1, p.t / p.T)), pu = .5 + .5 * Math.sin(now / 60); X.save(); if (mbTele()) { X.globalAlpha = .14 + .12 * pu; X.fillStyle = '#ff3a2a'; mbBlobPath(p.x1, p.y1, p.r, p.r, p.B); X.fill();
    X.globalAlpha = .85; X.strokeStyle = '#ff6a3a'; X.lineWidth = 2; X.stroke(); X.globalAlpha = .6; X.beginPath(); X.arc(p.x1, p.y1, Math.max(2, p.r * (1 - u)), 0, 7); X.strokeStyle = '#ffd0a0'; X.stroke() }
    if (p.mark && mbTele()) { X.globalAlpha = .12 + .28 * u; X.fillStyle = p.look == 'acid' ? '#3a5a1a' : '#000'; mbBlobPath(p.x1, p.y1, Math.max(3, p.r * (.4 + .6 * u)), Math.max(2, p.r * (.4 + .6 * u) * .75), p.B); X.fill() }   // where it will land: a shadow that grows
    if (p.t >= 0) { X.globalAlpha = .3; X.fillStyle = '#000'; X.beginPath(); X.ellipse(p.x0 + (p.x1 - p.x0) * u, p.y0 + (p.y1 - p.y0) * u + (1 - u) * 30, 6 * (p.big || 1), 3 * (p.big || 1), 0, 0, 7); X.fill() } X.restore() }
}
// in the air, over every character: the chunks themselves, on an arc
function mbAirDraw() {
  for (const r of MBRC) { if (r.look == 'psychic' || r.look == 'spike') { const sp = Math.hypot(r.vx, r.vy) || 1, ux = r.vx / sp, uy = r.vy / sp; X.save();
      if (r.look == 'spike') { X.strokeStyle = '#0a0806'; X.lineWidth = 5; X.beginPath(); X.moveTo(r.x - ux * 14, r.y - uy * 14); X.lineTo(r.x, r.y); X.stroke(); X.strokeStyle = '#e8dcc0'; X.lineWidth = 3; X.stroke() }
      else { X.globalAlpha = .45; X.strokeStyle = '#9a5aff'; X.lineWidth = 6; X.beginPath(); X.moveTo(r.x - ux * 22, r.y - uy * 22); X.lineTo(r.x, r.y); X.stroke(); X.globalAlpha = 1; X.fillStyle = '#c89aff'; X.beginPath(); X.arc(r.x, r.y, 5, 0, 7); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(r.x, r.y, 2.2, 0, 7); X.fill() }
      X.restore(); continue }
    if (r.look == 'web') { X.save(); X.strokeStyle = '#eef0f8'; X.globalAlpha = .55; X.lineWidth = 1; X.beginPath(); X.moveTo(r.x0, r.y0); X.lineTo(r.x, r.y); X.stroke();   // the strand trails back to where it came from
      X.globalAlpha = 1; X.fillStyle = '#f4f4fa'; X.beginPath(); X.arc(r.x, r.y, 4, 0, 7); X.fill(); X.strokeStyle = '#6a6a80'; X.stroke(); X.restore(); continue }
    X.save(); X.strokeStyle = '#d8f2ff'; X.lineWidth = 2; X.beginPath(); X.moveTo(r.x, r.y); X.lineTo(r.x - r.vx * .025, r.y - r.vy * .025); X.stroke(); X.globalAlpha = .4; X.strokeStyle = '#78d2ff'; X.lineWidth = 4; X.stroke(); X.restore() }   // guard ricochets
  for (const p of MBPJ) { if (p.zz || p.t < 0) continue;   // a thrown zombie is drawn by the game itself, lifted; a barrage shot not yet let go isn't drawn
    const u = Math.min(1, p.t / p.T), d = Math.hypot(p.x1 - p.x0, p.y1 - p.y0), x = p.x0 + (p.x1 - p.x0) * u, y = p.y0 + (p.y1 - p.y0) * u - (p.flat ? 0 : Math.sin(u * Math.PI) * Math.min(120, 30 + d * .25)) - (p.h0 || 0) * (1 - u), r = 7 * (p.big || 1);
    if (p.look == 'web') { X.save(); X.fillStyle = '#070a08'; X.beginPath(); X.arc(x, y, r + 1.5, 0, 7); X.fill(); X.fillStyle = '#e4e4ee'; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.strokeStyle = '#9a9ab0'; X.lineWidth = 1; X.beginPath(); X.moveTo(x - r, y); X.lineTo(x + r, y); X.moveTo(x, y - r); X.lineTo(x, y + r); X.stroke(); X.restore(); continue }
    if (p.look == 'acid') { X.save(); X.fillStyle = '#070a08'; X.beginPath(); X.arc(x, y, r * .8 + 1.5, 0, 7); X.fill(); X.fillStyle = '#8fd84a'; X.beginPath(); X.arc(x, y, r * .8, 0, 7); X.fill(); X.fillStyle = '#d8ff9a'; X.fillRect(Math.round(x - r * .3), Math.round(y - r * .4), 2, 2); X.restore(); if (Math.random() < .4) pt.push({ x, y, vx: 0, vy: 20, l: .3, c: '#8fd84a' }); continue }
    X.save(); X.fillStyle = '#6f675b'; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.fillStyle = '#958b7a'; X.beginPath(); X.arc(x - r * .25, y - r * .25, r * .5, 0, 7); X.fill(); X.strokeStyle = '#070a08'; X.lineWidth = 1.5; X.beginPath(); X.arc(x, y, r, 0, 7); X.stroke(); X.restore() }
  // webbed players: wrapped in silk while the web holds them
  for (const q of PL) { if (!alive(q) || !q.fx) continue; const W = q.fx.find(f => f.k == 'web'); if (!W) continue; const k = Math.min(1, W.t / .4); X.save(); X.globalAlpha = .85 * k; X.strokeStyle = '#eef0f8'; X.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const yy = q.y - 22 + i * 6, w = 11 - Math.abs(i - 2.5) * 1.5; X.beginPath(); X.moveTo(q.x - w, yy + (i % 2 ? 2 : -2)); X.quadraticCurveTo(q.x, yy + 4, q.x + w, yy + (i % 2 ? -2 : 2)); X.stroke() }
    X.globalAlpha = .4 * k; X.fillStyle = '#e8e8f0'; X.beginPath(); X.ellipse(q.x, q.y - 8, 12, 17, 0, 0, 7); X.fill(); X.restore() }
  // gas clouds, over everything: a thick drifting fog that hides what is inside it
  for (const h of MBHZ) { if (!h.gas) continue; const a = Math.min(1, h.t / 1.2, (h.T - h.t) / .5 + .1), now = performance.now() / 1000; X.save();
    for (let i = 0; i < 16; i++) { const g = i * 2.399, rr = h.r * (.15 + .75 * ((i * 53) % 16) / 16), px = h.x + Math.cos(g + now * .15) * rr, py = h.y + Math.sin(g + now * .12) * rr * .7 - 18, pr = h.r * (.38 + .08 * Math.sin(now * 1.3 + i));
      X.globalAlpha = .55 * a; X.fillStyle = i % 3 ? '#5e7a3a' : '#738f48'; X.beginPath(); X.arc(px, py, pr, 0, 7); X.fill() }
    X.globalAlpha = .35 * a; X.fillStyle = '#4a6430'; X.beginPath(); X.ellipse(h.x, h.y - 18, h.r * .9, h.r * .7, 0, 0, 7); X.fill(); X.restore() }
}

// ---------- draw order by feet ----------
const MBDQ = { a: [], def: [] };
// the zombies to draw this frame, back to front by their feet, without the ones that must go in front of a player
// (those wait in MBDQ.def for drawPlayers). Fallen bosses are drawn first, on the ground.
function mbDepth(L) {
  try { mbDeadDraw(); mbGroundDraw() } catch (e) {}
  const A = MBDQ.a, Q = MBDQ.def; A.length = 0; Q.length = 0;
  const pl = []; for (const p of PL) if (!p.dead) pl.push(p);
  for (const z of L) {
    if (z.mbh && mbArtHolds(z)) continue;   // held in a boss's fist: the boss draws it (miniboss/art.js)
    let f, h, w; if (z.mbo) { f = z.y + z.mbo.D.fy; h = z.mbo.D.h; w = z.mbo.D.w } else { const F = typeof zFeet == 'function' ? zFeet(z) : [z.y + 16, 40, 30]; f = F[0]; h = F[1]; w = F[2] }
    z._dk = f; let d = 0;
    for (const p of pl) { const pf = p.y + (p.dn ? 10 : 16); if (pf < f && pf > f - h + 6 && Math.abs(p.x - z.x) < w / 2 + 10) { d = 1; break } }
    (d ? Q : A).push(z);
  }
  A.sort((a, b) => a._dk - b._dk); Q.sort((a, b) => a._dk - b._dk);
  return A;
}
{ const d0 = drawPlayers; drawPlayers = function () {
  const Q = MBDQ.def;
  if (!Q.length) { d0.apply(this, arguments) }
  else {
    const L = []; for (const p of PL) if (!p.dead) L.push([p.y + (p.dn ? 10 : 16), p, null]); for (const z of Q) if (z.hp > 0) L.push([z._dk, null, z]);
    L.sort((a, b) => a[0] - b[0]); const keep = PL;
    try { for (const e of L) { if (e[1]) { PL = [e[1]]; d0.apply(this, arguments) } else zDr(e[2]) } } finally { PL = keep }
    Q.length = 0;
  }
  try { mbAirDraw(); mbDbgDraw() } catch (e) {}
}; drawPlayers.base = d0 }

// ---------- health bars at the bottom of the screen: every boss in play (render/world-and-hud.js) ----------
// the first boss keeps today's bar; others stack above it, smaller (most 3)
function mbBarsLow(L, W, H, PX) {
  for (let i = 1; i < Math.min(3, L.length); i++) {
    const bz = L[i], bw = Math.min(W - 60, 300), bx = (W - bw) / 2, by = H - 40 - 58 - (i - 1) * 34;
    hpanel(bx - 8, by - 20, bw + 16, 34); X.textAlign = 'center'; X.font = '9px ' + PX; X.fillStyle = '#ffcf40'; X.fillText((bz.bn || ZT[bz.t].n).toUpperCase(), W / 2, by - 7);
    X.fillStyle = '#070a08'; X.fillRect(bx - 2, by - 2, bw + 4, 10); X.fillStyle = '#3d1414'; X.fillRect(bx, by, bw, 6); X.fillStyle = '#d8403a'; X.fillRect(bx, by, bw * Math.max(0, bz.hp / bz.mh), 6);
  }
}

// ---------- developer overlays (test mode; Test Room panel or Game Balance → Mini-bosses) ----------
// box: bullet hit circle, wall circle at the feet, crowd footprint · wp: weak points (filled when open) · rng: attack reach ·
// st: state, timers, stagger, cooldowns, target line · path: where it is heading · pop: the encounter's support numbers
const MBDBG = { on: 0, box: 1, wp: 1, rng: 1, st: 1, path: 1, pop: 1 };
function mbDbgDraw() {
  if (!MBDBG.on || !(typeof S == 'object' && S.dev)) return;
  X.save(); X.font = '9px monospace'; X.textAlign = 'left'; X.lineWidth = 1;
  for (const z of zs) { const M = z.mbo; if (!M || z.hp <= 0) continue; const D = M.D, gx = mbGX(z), gy = mbGY(z);
    if (MBDBG.box) { X.strokeStyle = '#4af'; X.beginPath(); X.arc(z.x, z.y, D.hr, 0, 7); X.stroke(); X.strokeStyle = '#fff'; X.beginPath(); X.arc(gx, gy, D.r, 0, 7); X.stroke();
      X.strokeStyle = '#9f9'; X.beginPath(); X.ellipse(gx, gy, D.foot, D.foot * ((typeof ZCR == 'object' && ZCR.flat) || .75), 0, 0, 7); X.stroke() }
    if (MBDBG.wp) for (const w of D.wp || []) { const S = M.wp[w.id]; for (let k = 0; k < Math.max(1, S.s.length); k++) { const q = mbWpPos(z, w, k); X.strokeStyle = mbWpOpen(M, w) ? '#f4a' : '#866'; X.beginPath(); X.arc(q.x, q.y, w.r, 0, 7); X.stroke(); if (S.s[k] && w.hp > 0) { X.fillStyle = '#fff'; X.fillText(Math.ceil(S.s[k].hp), q.x + w.r + 2, q.y) } } const p = mbWpPos(z, w, 0);
      X.globalAlpha = .35; X.beginPath(); X.moveTo(p.x, p.y); const b = M.fa + Math.PI, f = (w.from || 90) * Math.PI / 180; X.arc(p.x, p.y, 40, b - f, b + f); X.closePath(); X.stroke(); X.globalAlpha = 1 }
    if (MBDBG.rng) for (const k in D.atk) { const A = D.atk[k]; if (!mbReach(A)) continue; X.strokeStyle = M.cd[k] > 0 ? '#664' : '#fd6'; X.beginPath();
      if (A.k == 'melee') { if (A.arc < 360) X.moveTo(gx, gy); X.arc(gx, gy, A.reach, M.fa - A.arc * Math.PI / 360, M.fa + A.arc * Math.PI / 360); if (A.arc < 360) X.closePath() } else X.arc(gx, gy, A.rad || A.reach || 0, 0, 7); X.stroke() }
    if (MBDBG.path && M.ma != null) { X.strokeStyle = '#6f6'; X.beginPath(); X.moveTo(gx, gy); X.lineTo(gx + Math.cos(M.ma) * 40, gy + Math.sin(M.ma) * 40); X.stroke() }
    if (MBDBG.st) {
      if (z.tg) { X.strokeStyle = 'rgba(255,80,80,.6)'; X.beginPath(); X.moveTo(gx, gy); X.lineTo(z.tg.x, z.tg.y); X.stroke() }
      X.strokeStyle = '#fff'; X.beginPath(); X.moveTo(gx, gy); X.lineTo(gx + Math.cos(M.fa) * 30, gy + Math.sin(M.fa) * 30); X.stroke();
      const cds = Object.keys(M.cd).filter(k => M.cd[k] > 0).map(k => k + ' ' + M.cd[k].toFixed(1)).join(' '), rg = z.fx ? z.fx.map(f => f.k + ' ' + f.t.toFixed(1)).join(' ') : '';
      const L = [D.n + ' · ' + M.st + ' ' + M.t.toFixed(1) + (M.d ? '/' + M.d.toFixed(1) : ''), 'hp ' + Math.ceil(z.hp) + '/' + Math.ceil(z.mh) + ' · stagger ' + M.stg.toFixed(0) + '/' + mbStgMax(z).toFixed(0),
        'cd ' + (cds || '-') + (M.rl ? ' · rule ' + M.rl : ''), (rg ? 'fx ' + rg + ' · ' : '') + 'alt ' + (z.alt || 0).toFixed(0) + (M.st == 'stagger' ? ' · open ' + (M.d - M.t).toFixed(1) + 's' : '')];
      const ty = z.y + D.fy + 12; X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(z.x - 70, ty - 9, 140, L.length * 10 + 3); X.fillStyle = '#fff'; L.forEach((s, i) => X.fillText(s, z.x - 67, ty + i * 10))
    }
  }
  if (MBDBG.pop && MBX) { const p = PL[0] || P, R = MBX.E.rein || {}; X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(p.x - 80, p.y - 74, 160, 12); X.fillStyle = '#ff9'; X.fillText('support alive ' + mbSupAlive() + ' · waiting ' + toSp + ' · reinf ' + MBX.rn + '/' + (R.max || 0), p.x - 77, p.y - 65) }
  X.restore();
}
