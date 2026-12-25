//# weapons/secret-4.js — how they shoot, the other two: Cold Case (chill, ice figures, splinters, frost, fires put out) and Power Trip (a growing arc, its heat, the burst) (Dec 25, 2026)
// ================= Cold Case =================
// A short wide breath of cold while the trigger is held. Everybody in it gets colder (z.ich, 0 to 1): slower and whiter, and at 1
// he stands still as ice (z.ice, seconds). A figure does nothing and hurts nobody; the next hit from anything breaks it: a shot, a
// throw, somebody running into it, or the breath itself when it goes on blowing (z.icc). Its splinters chill whoever stands beside
// it, and break the figures there that were ice already: chains, weaker from link to link (z.icn2), so a crowd is not gone at one shot. Mini-bosses never freeze: they slow down, and when they are cold through their armour is
// brittle for a while (z.brt). Survivors only slow down a little, Kirk and the big beasts not at all. Ghosts feel no cold.
// It puts out fires: puddles of fire, fireballs in the air, burning zombies, and whoever holds it or stands in it. The floor stays
// white for some seconds: zombies are slow on it.
let ARSBR = [], ARSFR = [], ARSSD = [], ARSCQ = [], ARSCB = 0;   // the breath's puffs, frost on the floor, splinters, figures about to go, 1 while the breath itself does damage (that is no hit)
// a boss with a function z.cold(seconds, player) is told how much cold it gets and does the rest itself (Dr. Quill); a boss of a
// story (game/stages.js) without one feels none
const arsNoCold = z => !!(z.krk || z.krkc || z.sea || z.gil || z.jnf || ZT[z.t].gh || ZT[z.t].sv && STG);
const arsFz = z => !arsBig_(z) && !z.tk && !arsNoCold(z);
const arsWt = z => cl(Math.pow((z.m0 || z.mh || ZT[z.t].hp || 3) / 3, ARSN.cold.fzH), .7, 5);   // how much cold a body takes, by its health when it was whole: a Walker of wave 1 1, of wave 20 1.5, a Brute of wave 20 2.2
function arsChill(z, c, p, g, sec, sp) {
  if (z.hp > 0 && typeof z.cold == 'function') { try { z.cold(sec == null ? c * ARSN.cold.fz : sec, p) } catch (e) { arsErr('cold', e) } return }
  if (!(z.hp > 0) || z.ice > 0 || arsNoCold(z)) return; const N = ARSN.cold; z.ich = Math.min(1, (z.ich || 0) + c); z.icd = N.hold; if (z.ich < 1) return;
  if (arsFz(z)) arsFreeze(z, p, sp, g); else if (z.mbo && !(z.brt > 0)) { z.brt = N.brT; z.brK = z.mbo.arK; z.mbo.arK = (z.mbo.arK == null ? 1 : z.mbo.arK) * N.brA; FT.push({ x: z.x, y: z.y - (z.mbo.D.h || 60) - 18, t: 'BRITTLE', c: '#bfeaff', l: 1.3 }); sfx('arsfreeze', z.x, z.y, 1); arsFlakes(z.x, z.y, 16) }
}
function arsFreeze(z, p, g, by) {
  const N = ARSN.cold; z.icG = by; z.ice = N.T; z.icT = N.T; z.icc = 0; z.icg = g || .25; z.ich = 1; z.gz0 = z.gz; z.brn = 0; z.kx = z.ky = 0; z.ds = 0; z.fu = 0; z.hx = 0; z.ts = 0; for (const q of PL) if (q.eat === z) q.eat = null; if (z.es == 1) { z.es = 2; z.pt = .4 } z.hv = 0;
  z.icp = arsIce(z); z.gz = 'i'; sfx('arsfreeze', z.x, z.y, .8, .04); arsFlakes(z.x, z.y, 7);
}
function arsThaw(z) { z.ice = 0; z.icp = null; z.icF = null; z.gz = z.gz0 || 0; z.ich = .55; z.icd = 0; z.vt = rnd(1, 3) }
function arsFlakes(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 30 + Math.random() * 90; pt.push({ x: x + (Math.random() - .5) * 14, y: y - Math.random() * 18, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, l: .35 + Math.random() * .3, c: i % 3 ? '#d8f1ff' : '#ffffff' }) } }
// an ice figure was hit (weapons/secret-late.js, hurt): it is gone; its splinters go to the others
function arsShatter(z, p, kx, ky) {
  const N = ARSN.cold, g = z.icG == null ? ARSGN.cold : z.icG, big = cl(Math.sqrt((ZT[z.t].hp || 3) / 3), .7, 2), a0 = Math.atan2(ky || 0, kx || 0), dir = Math.hypot(kx || 0, ky || 0) > 1; sfx('arsbreak', z.x, z.y, .95, .02); shk = Math.max(shk, .05); arsFlakes(z.x, z.y, LMX ? 6 : 12);
  const n = Math.round((LMX ? 7 : 13) * (.7 + .4 * big)); for (let i = 0; i < n; i++) { const a = dir && i % 3 ? a0 + (Math.random() - .5) * 2 : Math.random() * 6.283, v = 60 + Math.random() * 190; ARSSD.push({ x: z.x + (Math.random() - .5) * 12, y: z.y + 12 + (Math.random() - .5) * 6, h: 6 + Math.random() * 34, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vh: 30 + Math.random() * 130, s: 1.6 + Math.random() * 3.6 * Math.sqrt(big), r: Math.random() * 6, vr: (Math.random() - .5) * 16, k: Math.random() * 3 | 0, t: 0, T: 1.6 + Math.random() * 1.6 }) }
  if (ARSSD.length > (LMX ? 120 : 320)) ARSSD.splice(0, ARSSD.length - (LMX ? 120 : 320)); arsFrost(z.x, z.y + 14, 20 + 6 * big);
  for (const q of zs) { if (q === z || !arsCan(q) || arsNoCold(q)) continue; const d = Math.hypot(q.x - z.x, q.y - z.y) - arsRad(q) * .5; if (typeof q.cold == 'function' && arsBig_(q)) continue; if (d < N.spR * (.8 + .2 * big)) ARSCQ.push({ z: q, g, t: .05 + d / 900 + Math.random() * .04, p, a: Math.atan2(q.y - z.y, q.x - z.x), n: (z.icn2 || 0) + 1 }) }
}
// is the floor frozen at x, y? (for what stands or lies there)
const arsFrostAt = (x, y) => ARSFR.some(f => f.l > .3 && Math.abs(f.x - x) < f.r && Math.abs(f.y - y) < f.r * .6);
function arsFrost(x, y, r) { const N = ARSN.cold; if (x < 4 || y < 4 || x > WW - 4 || y > WH - 4) return; for (const f of ARSFR) if (Math.hypot(f.x - x, f.y - y) < Math.max(f.r, r) * .55) { f.l = Math.max(f.l, N.frT); f.r = Math.min(34, Math.max(f.r, r)); return } ARSFR.push({ x, y, r, l: N.frT, s: Math.random() * 1e4 | 0, t: 0 }); if (ARSFR.length > (LMX ? 26 : 60)) ARSFR.shift() }
// the breath: who is in it (walls stop it)
function arsInCone(m, z, R, hw) { const r = arsRad(z), ca = Math.cos(m.a), sa = Math.sin(m.a), dx = z.x - m.x, dy = z.y - m.y, al = dx * ca + dy * sa; if (al < -r - 6 || al > R + r) return -1; if (Math.abs(-dx * sa + dy * ca) > Math.max(12, al * Math.tan(hw)) + r) return -1; return fhLos(m, z) && !(arsCorn(m.x, m.y, z.x, z.y) > JNFC.b0) ? Math.max(0, al) : -1 }
function arsColdStep(p, A, held, on, dn, dt) {
  const N = ARSN.cold, g = p.cur; if (!held) { A.co = 0; return } if (!on || p.rl > 0) { A.co = Math.max(0, (A.co || 0) - dt); A.ct = 0; if (!(A.co > 0)) return }
  else { if (dn && p.mg[g] > 0) sfx('coldcase', null, null, MPn ? .7 : 1); A.ct = (A.ct || 0) - dt; while (A.ct <= 0) { if (!amUse(p)) { A.ct = 0; if (!(A.co > 0)) return; break } A.ct += WP[g].r * arsRof(p, g); A.co = .15 } }
  const mz = muzzle(), m = { x: mz.x, y: mz.y, a: p.a }, R = N.R, hw = N.hw * Math.PI / 180, lv = 1 / arsRof(p, g), mul = arsMul(p, g) * lv, b0 = { x: p.x + Math.cos(p.a) * 2, y: p.y - 4 + Math.sin(p.a) * 2, a: p.a }, R0 = R + Math.hypot(mz.x - b0.x, mz.y - b0.y);
  // (lv, wlD: the gun's levels and his own skill at shooting fast use up rounds faster, so they make it as much colder)
  // (who is in it is asked from his body on, so that somebody right in front of him, beside the horn, gets cold too)
  const B1 = new Set(); for (const z of zs) { if (!arsCan(z) || B1.has(arsOne(z))) continue; const al = z === p.eat ? 0 : arsInCone(b0, z, R0, hw); if (al < 0) continue; B1.add(arsOne(z)); const k = 1 - .3 * al / R0; z.brn = 0;
    if (z.ice > 0) { z.ice = z.icT = Math.max(z.ice, N.T * .8); z.icc += dt * k / N.crk; if (z.icc >= 1) arsDeal(p, g, z, 1, Math.cos(p.a) * 90, Math.sin(p.a) * 90); continue }
    z.icA = (z.icA || 0) + dt; if (z.icA >= .2) { z.icA -= .2; ARSCB = 1; try { const d = WP[g].d / WP[g].r * .2 * mul; arsQuiet(p, g, z, arsFz(z) ? Math.min(d, z.hp - .05) : d * N.dB) } finally { ARSCB = 0 } }   // (nobody dies of the cold before he is ice)
    arsChill(z, dt * k * lv * wlD(p, g) * (p.dd > 0 ? 1.6 : 1) / (arsBig_(z) ? N.fzB : N.fz * arsWt(z)), p, g, dt * k) }
  // fires go out: puddles, fireballs in the air, whoever burns (himself too)
  const inC = (x, y) => { const dx = x - m.x, dy = y - m.y, u = dx * Math.cos(m.a) + dy * Math.sin(m.a), v = Math.abs(-dx * Math.sin(m.a) + dy * Math.cos(m.a)); return u > -14 && u < R + 20 && v < Math.max(20, u * Math.tan(hw)) + 18 };
  const steam = (x, y) => { sfx('arshiss', x, y, .7, .05); for (let i = 0; i < 6; i++) sk.push({ x: x + (Math.random() - .5) * 22, y: y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 14, vy: -26 - Math.random() * 20, l: 1, m: 1.3 }) };
  for (const q of fr) if (q.l > 0 && inC(q.x, q.y)) { q.l = 0; steam(q.x, q.y) } for (const e of ep) if (e.k == 3 && e.l > 0 && inC(e.x, e.y)) { e.l = 0; e.k = 0; steam(e.x, e.y) } for (const q of PL) if (q.bn > 0 && (q === p || inC(q.x, q.y))) { q.bn = 0; steam(q.x, q.y - 6) }
  // puffs, flakes, frost on the floor
  A.cp = (A.cp || 0) + dt * (LMX ? 60 : 150); while (A.cp > 1) { A.cp--; const u = m.a + (Math.random() - .5) * hw * 1.7, l = .36 + Math.random() * .2, v = R / l * (1 + Math.random() * .75); ARSBR.push({ x: m.x, y: m.y, vx: Math.cos(u) * v, vy: Math.sin(u) * v, t: 0, l, s: .7 + Math.random() * .7, k: Math.random() < .22 ? 1 : 0, ph: Math.random() * 6 }) } if (ARSBR.length > 340) ARSBR.splice(0, ARSBR.length - 340);
  if ((A.cf = (A.cf || 0) - dt) <= 0) { A.cf = .1; const d = 34 + Math.random() * (R - 40), u = m.a + (Math.random() - .5) * hw * 1.5, x = m.x + Math.cos(u) * d, y = m.y + Math.sin(u) * d; if (fhLos(m, { x, y })) arsFrost(x, y + 16, 12 + d * .09) }
}
function arsColdUpd(dt) {
  const N = ARSN.cold;
  for (const b of ARSBR) { b.t += dt; const k = Math.max(0, 1 - dt * 1.9); b.vx *= k; b.vy *= k; const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt; if (arsSolid(nx, ny)) { b.vx *= -.12; b.vy *= -.12 } else { b.x = nx; b.y = ny } } ARSBR = ARSBR.filter(b => b.t < b.l);
  for (const f of ARSFR) { f.l -= dt; f.t += dt } ARSFR = ARSFR.filter(f => f.l > 0);
  for (const s of ARSSD) { s.t += dt; if (s.h > 0 || s.vh > 0) { s.vh -= 520 * dt; s.h += s.vh * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; if (s.h <= 0) { s.h = 0; if (s.vh < -90) { s.vh *= -.32; s.vx *= .5; s.vy *= .5; s.vr *= .5 } else { s.vh = 0; s.vr = 0 } } } } ARSSD = ARSSD.filter(s => s.t < s.T);
  // splinters arrive: a figure breaks in its turn, anybody else gets colder and is hurt a little
  if (ARSCQ.length) { const Q = ARSCQ; ARSCQ = []; for (const q of Q) { q.t -= dt; if (q.t > 0) { ARSCQ.push(q); continue } const z = q.z; if (!(z.hp > 0) || !zs.includes(z)) continue; const p = PL.includes(q.p) ? q.p : PL[0]; if (z.ice > 0) { if (z.icg > 0) continue; z.icn2 = q.n; arsDeal(p, q.g, z, 1, Math.cos(q.a) * 120, Math.sin(q.a) * 120) } else { const k = Math.pow(N.spF, q.n - 1); arsQuiet(p, q.g, z, N.spD * k * arsMul(p, q.g)); arsChill(z, N.spC * k / (arsBig_(z) ? 4 : arsWt(z)), p, q.g, null, .5) } } }
  for (const z of zs) { if (!(z.hp > 0)) continue;
    if (z.brt > 0 && (z.brt -= dt) <= 0) { z.brt = 0; if (z.mbo) z.mbo.arK = z.brK; z.ich = .3 }
    if (z.ice > 0) { z.icg -= dt; z.ice -= dt; z.kx = (z.kx || 0) * .6; z.ky = (z.ky || 0) * .6; z._ix = null; if (z.ice <= 0) { arsThaw(z); continue }
      // somebody runs into it
      if (z.icg <= 0) for (const p of PL) if (alive(p) && Math.hypot(p.x - z.x, p.y - z.y) < ZT[z.t].r + 15) { const a = Math.atan2(z.y - p.y, z.x - p.x); arsDeal(p, z.icG == null ? ARSGN.cold : z.icG, z, 1, Math.cos(a) * 160, Math.sin(a) * 160); break } continue }
    let k = 1; if (z.ich > 0) { k -= z.ich * (z.mbo || ZT[z.t].boss ? N.slB : ZT[z.t].sv ? N.slS : N.sl); if ((z.icd = (z.icd || 0) - dt) <= 0) z.ich = Math.max(0, z.ich - dt * N.warm) }
    if (ARSFR.length && !arsBig_(z) && !(z.alt > 0)) for (const f of ARSFR) if (f.l > .4 && Math.abs(f.x - z.x) < f.r && Math.abs(f.y - z.y - 14) < f.r * .55) { k *= N.frS; break }
    if (k < 1 && !arsNoCold(z)) { if (z._ix != null) { const dx = z.x - z._ix, dy = z.y - z._iy; if (Math.abs(dx) + Math.abs(dy) < 30 && !z.lp && !(z.alt > 0)) { z.x = z._ix + dx * k; z.y = z._iy + dy * k } } z._ix = z.x; z._iy = z.y } else z._ix = null }
}

// ================= Power Trip =================
// While the trigger is held an arc jumps from the prongs to the nearest zombie in front of him and on to the next, ARSN.arc.n0 at
// first and one more every ARSN.arc.grow seconds. It warms up all the while: ARSN.arc.heat seconds and it bursts: everybody round
// him is thrown back, the gun is dead for ARSN.arc.dead seconds and his hair stands on end. Letting go cools it.
const arsHot = p => !!(p && p.ars && p.ars.dead > 0);
function arsArcStep(p, A, held, on, dn, dt) {
  const N = ARSN.arc, g = p.cur; if (A.dead > 0) { A.dead = Math.max(0, A.dead - dt); A.heat = A.dead / N.dead; A.L = null; A.ao = 0; if (A.dead <= 0) { A.heat = 0; if (held) sfx('arsready', p.x, p.y, .5) } else if (Math.random() < dt * 5) { const mz = held ? muzzle() : { x: p.x, y: p.y - 6 }; sk.push({ x: mz.x, y: mz.y, vx: (Math.random() - .5) * 12, vy: -26, l: .8, m: 1.1 }) } if (held && dn) { sfx('arsdud', p.x, p.y, .7); const mz = muzzle(); for (let i = 0; i < 4; i++) pt.push({ x: mz.x, y: mz.y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 40, l: .25, c: '#ffe9a0' }) } return }
  const shot = held && on && !(p.rl > 0); if (!shot) { A.ao = 0; A.hd = 0; A.L = null; A.at = 0; A.hc = (A.hc || 0) + dt; if (A.hc > N.wait) A.heat = Math.max(0, (A.heat || 0) - dt / N.cool); return }
  if (dn && p.mg[g] > 0) sfx('powertrip', null, null, MPn ? .7 : 1); A.hc = 0; A.at = (A.at || 0) - dt; while (A.at <= 0) { if (!amUse(p)) { A.at = 0; A.ao = 0; A.L = null; A.hd = 0; return } A.at += WP[g].r * arsRof(p, g); A.ao = .14; arsArcHit(p, A, g) }
  A.hd = (A.hd || 0) + dt; const h0 = A.heat || 0; A.heat = h0 + dt / N.heat; if (A.heat > .7) { A.bp = (A.bp || 0) - dt; if (A.bp <= 0) { A.bp = .34 - .24 * (A.heat - .7) / .3; sfx('arswarn', p.x, p.y, .35 + .5 * (A.heat - .7)) } } else A.bp = 0; if (A.heat >= 1) arsBurst(p, A, g);
}
const arsArcN = A => Math.min(ARSN.arc.n1, ARSN.arc.n0 + Math.floor((A.hd || 0) / ARSN.arc.grow));
// one beat of the arc: whom it reaches now, each a little weaker than the one before
function arsArcHit(p, A, g) {
  const N = ARSN.arc, mz = muzzle(), ca = Math.cos(p.a), sa = Math.sin(p.a), n = arsArcN(A), from = { x: mz.x, y: mz.y }; let f = p.eat && p.eat.hp > 0 ? p.eat : null;
  if (!f) { let bd = 1e9; for (const z of zs) { if (!arsCan(z)) continue; const dx = z.x - p.x, dy = z.y - p.y, r = arsRad(z), d = Math.hypot(dx, dy) - r; if (d > N.R) continue; const o = Math.abs(crAD(Math.atan2(dy, dx), p.a)); if (o > N.hw * Math.PI / 180 + Math.atan2(r, Math.max(10, d))) continue; const s = d + o * 120; if (s < bd && los(from, z)) { bd = s; f = z } } }
  const H = []; if (f) { H.push(f); let c = f; while (H.length < n) { let nx = null, nd = 1e9; for (const z of zs) { if (!arsCan(z) || H.includes(z) || z.sea || z.clw) continue; const d = Math.hypot(z.x - c.x, z.y - c.y) - arsRad(z); if (d < N.J && d < nd && los(c, z)) { nd = d; nx = z } } if (!nx) break; H.push(nx); c = nx } }
  const d0 = WP[g].d * arsMul(p, g) * arsCrit(p); H.forEach((z, i) => { z.zap = .16; arsQuiet(p, g, z, d0 * Math.pow(N.fall, i)); if (z.hp > 0) mbFxAdd(z, 'slow', N.slow, .22, 'arsarc') }); A.L = H; A.sd = Math.random() * 1e4 | 0;
  if (!H.length) { const L = arsRay(mz.x, mz.y, p.a + (Math.random() - .5) * .7, 60 + Math.random() * 70); A.gx = L.x; A.gy = L.y + (L.w ? 0 : 14) } return H;
}
function arsBurst(p, A, g) {
  const N = ARSN.arc; A.dead = N.dead; A.heat = 1; A.L = null; A.ao = 0; A.hd = 0; A.hair = N.dead; sfx('arsburst', p.x, p.y, 1.1); shk = Math.max(shk, .4); p.mbShk = Math.max(p.mbShk || 0, .3); ARSRG.push({ x: p.x, y: p.y, t: 0, T: .45, r: N.bR });
  const B1 = new Set(); for (const z of zs) { if (!arsCan(z) || B1.has(arsOne(z))) continue; const d = Math.hypot(z.x - p.x, z.y - p.y) - arsRad(z); if (d > N.bR) continue; B1.add(arsOne(z)); const a = Math.atan2(z.y - p.y, z.x - p.x); arsDeal(p, g, z, N.bD * arsMul(p, g), 0, 0, null, a); arsKick(z, a, N.bK * (1 - .5 * Math.max(0, d) / N.bR)); z.zap = .3 }
  for (const q of PL) if (q !== p && alive(q) && Math.hypot(q.x - p.x, q.y - p.y) < N.bR * .7) { const a = Math.atan2(q.y - p.y, q.x - p.x); mbPush(q, Math.cos(a) * 46, Math.sin(a) * 46) }
  for (let i = 0; i < (LMX ? 26 : 60); i++) { const a = Math.random() * 6.283, v = 80 + Math.random() * 330; pt.push({ x: p.x, y: p.y - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, l: .25 + Math.random() * .35, c: i % 4 == 0 ? '#ffffff' : i % 2 ? '#8fd4ff' : '#ffe9a0' }) } for (let i = 0; i < 8; i++) sk.push({ x: p.x + (Math.random() - .5) * 20, y: p.y - 8, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 30, l: 1.2, m: 1.6 }); if (p.fx) p.fx = p.fx.filter(f => f.s !== 'arsarc');
}
let ARSRG = [];                                              // the ring of a burst
function arsArcUpd(dt) { for (const p of PL) { const A = p.ars; if (!A) continue; if (A.ao > 0) A.ao -= dt; if (A.hair > 0) A.hair -= dt } for (const z of zs) if (z.zap > 0) z.zap -= dt; for (const r of ARSRG) r.t += dt; ARSRG = ARSRG.filter(r => r.t < r.T) }

const ARSGN = {}; for (const i of ARSG) ARSGN[WP[i].sg] = i;   // kind → gun number
function arsUpd4(dt) { arsColdUpd(dt); arsArcUpd(dt) }
function arsClear4() { ARSBR = []; ARSFR = []; ARSSD = []; ARSCQ = []; ARSRG = [] }
