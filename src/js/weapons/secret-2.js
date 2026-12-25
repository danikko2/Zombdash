//# weapons/secret-2.js — how they shoot (Dec 25, 2026)
// ---------- the secret guns: the trigger, what they share, Final Notice and Return to Sender ----------
// (Cold Case and Power Trip: weapons/secret-4.js; sounds: secret-5.js; pictures and drawing: secret-3.js; numbers: ARSN in secret.js)
// These four do more with a trigger than let shots out while it is held: charge and let go, catch, blow, heat up. So the shared
// firing line in game/player.js never sees them: arsHook() puts a wrapper round inp() (it keeps the trigger to itself while one of
// the four is in hand) and round updP(), which then calls arsStep(p) with what the player does. Everything that flies or lies
// about is moved in arsUpd (after the other special guns, fhUpd) and gone with them at the start of a wave (ckClear).
// p.ars = a player's state with them; ARSBY = the kind that is dealing damage at this moment ('' = none), ARSTHRU = 1 while
// that damage goes through shields (the Final Notice), for zombies whose shield is their own business.
let ARSBY = '', ARSTHRU = 0;
const ARSBRK = [];                                           // (w, x, y, p, a) => true: something of a map that a shot like this breaks (w: its box in WL)
const arsSaid = new Set();
function arsErr(k, e) { if (arsSaid.has(k)) return; arsSaid.add(k); try { console.warn('secret guns: ' + k, e && (e.stack || e.message) || e) } catch (x) {} }
const arsRad = z => z.tk ? Math.max(z.L || 0, z.W || 0) / 2 : (z.hr || ZT[z.t].hr || ZT[z.t].r);
const arsCan = z => z.hp > 0 && !(z.alt > 4) && !z.ceil && !z.und;      // what a shot can reach (as bullets do)
const arsBig_ = z => !!(ZT[z.t].boss || ZT[z.t].sv || z.mbo);         // mini-bosses, wave bosses, survivors
// a boss made of several parts (the one in the sea, Clawdera) is one body: one blow counts once, for the part it meets first
const arsOne = z => z.sea ? 'sea' : z.clw ? 'clw' : z;
// what else hears of a blow on its way (a boss's needles, …): (x0, y0, x1, y1, r, p) for the line, for every step of the mace, for a swing
const ARSWAY = [], arsWay = (x0, y0, x1, y1, r, p) => { for (const f of ARSWAY) try { f(x0, y0, x1, y1, r, p) } catch (e) { arsErr('way', e) } };
const arsMul = (p, g) => wlD(p, g) * (p.dd > 0 ? 2 : 1);
const arsCrit = p => { const P0 = P; P = p; const c = Math.random() < .03 * rk('crt') ? 1.5 + .25 * rk('cdm') : 1; P = P0; return c };
const arsRof = (p, g) => { const P0 = P; P = p; const k = (1 - .03 * rk('rof')) * wlR(p, g); P = P0; return k };
// damage from gun g of player p: kills, levels, camos and points are his and that gun's. hit: a bullet's path for weak points (MBHIT),
// or null; a: which way the blow goes (radians; else away from him), for the fall and the blood. ARSPB is what the falls take for
// the bullet that did it (chars/zombie-deaths.js, z._zh; put there in secret-late.js)
let ARSPB = null;
function arsDeal(p, g, z, d, kx, ky, hit, a) {
  const P0 = P, K0 = KG, M0 = MBHIT, B0 = ARSBY, Q0 = ARSPB, h0 = z.hp; P = p; KG = g; MBHIT = hit || null; ARSBY = WP[g].sg || ''; ARSPB = { g, sx: p.x, sy: p.y - 8, o: p, a: a != null ? a : Math.atan2(z.y - p.y, z.x - p.x) };
  try { hurt(z, d, kx || 0, ky || 0) } finally { P = P0; KG = K0; MBHIT = M0; ARSBY = B0; ARSPB = Q0 } return h0 - z.hp;
}
// the same without blood and wet sounds: cold, an arc, splinters
let ARSNS = 0, ARSNB = 0;
function arsQuiet(p, g, z, d) { ARSNS++; ARSNB++; try { return arsDeal(p, g, z, d, 0, 0) } finally { ARSNS--; ARSNB-- } }
const arsSolid = (x, y) => wlAt(x, y).find(w => w[4] != 2 && x > w[0] && x < w[0] + w[2] && y > w[1] && y < w[1] + w[3]);
// something breakable in the way of a heavy hit: a prop with damage of its own, a map's own things (ARSBRK), anything on a map
// whose walls and pieces break (world/wreck.js). true = it gave way
function arsBreak(w, x, y, p, a, o) {
  o = o || {}; if (w && w.po && typeof prHit == 'function') { prHit(w.po, { d: o.d || 60, x, y, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400 }); if (!WL.includes(w)) return true }
  for (const f of ARSBRK) try { if (f(w, x, y, p, a)) return true } catch (e) { arsErr('break', e) }
  if (typeof wrkOn == 'function' && wrkOn()) try { const R = wrkBump(x + Math.cos(a) * 6, y + Math.sin(a) * 6 + 14, o.r || 12, a, o.v || 300, { cut: o.cut || 30 }); return !R.hard && !arsSolid(x, y) } catch (e) { arsErr('wreck', e) }
  return false;
}
// along a line from x, y: where the first solid thing stops it. thru(w, x, y) true: it goes on through that one
function arsRay(x, y, a, max, thru) {
  const c = Math.cos(a), s = Math.sin(a); let px = x, py = y;
  for (let d = 0; d <= max; d += 3) { const nx = x + c * d, ny = y + s * d; if (nx < 0 || ny < 0 || nx > WW || ny > WH) return { x: px, y: py, d, w: null, out: 1 };
    const w = arsSolid(nx, ny); if (w && !(thru && thru(w, nx, ny))) return { x: px, y: py, d, w, n: px <= w[0] ? [-1, 0] : px >= w[0] + w[2] ? [1, 0] : py <= w[1] ? [0, -1] : [0, 1] }; px = nx; py = ny }
  return { x: px, y: py, d: max, w: null };
}
// a push on a zombie that lives on after the hit (bosses stand like rocks)
function arsKick(z, a, k) { const m = z.tk || z.krk || z.sea || z.gil || z.jnf ? 0 : arsBig_(z) ? .12 : ZT[z.t].hp > 6 ? .6 : 1; if (!m || !(z.hp > 0)) return; z.kx = (z.kx || 0) + Math.cos(a) * k * m; z.ky = (z.ky || 0) + Math.sin(a) * k * m }
// the mace uses no ammunition, so whoever listens for shots (the Night Shift, zombies/night-shift.js) is told where it lands
const arsHeard = (x, y, p) => { if (typeof nshHear == 'function') try { nshHear(x, y, 120, p, 'gun') } catch (e) { arsErr('heard', e) } };
// corn (world/s1-farm-3.js): px of it between two spots; the line mows a lane through it, the mace shakes it, the breath gets no deeper
// into it than a bullet. (The arc sees through it as far as los does.)
const arsCorn = (ax, ay, bx, by) => typeof jnfCorn == 'function' && jnfCorn() ? jnfBetween(ax, ay + 14, bx, by + 14) : 0;
const arsSay = (p, t, c, l) => FT.push({ x: p.x, y: p.y - 40, t, c: c || '#ffdf8a', l: l || 1 });

// ---------- the trigger ----------
const arsA = p => p.ars || (p.ars = { f: 0, mv: 1, ch: 0, heat: 0, dead: 0, sw: null, cd: 0 });
const arsInpW = i0 => function (p) { const r = i0.apply(this, arguments); if (p && r && arsK(p.cur)) { p.arsF = !!r.fire; r.fire = false } return r };   // (a simulated player with an inp() of his own puts it round that: tools/bots/trigger.js)
function arsHook() {
  inp = arsInpW(inp);
  { const c0 = ckOK; ckOK = function (p) { if (p && arsK(p.cur)) { p.arsF = true; p.arsB = 1; return 0 } return c0.apply(this, arguments) } }   // (whatever says "fire" to the shared firing line, a simulated player: it never fires one of these; arsStep works the trigger for it)
  { const u0 = updP; updP = function (dt) { const p = P; if (!p) return u0.apply(this, arguments); p.arsF = null; p.arsB = 0; const x = p.x, y = p.y, r = u0.apply(this, arguments); if (r) return r; if (p.ars || arsK(p.cur)) try { arsStep(p, dt || 0, x, y) } catch (e) { arsErr('step', e) } return r } }
}
// a player's turn with whatever he holds. on: the trigger is down, dn: just pressed, up: just let go (not: put away, down, at a bench)
function arsStep(p, dt, x0, y0) {
  const A = arsA(p), g = p.cur, k = alive(p) && !p.bo && WP[g] ? WP[g].sg || '' : '', read = p.arsF !== null && p.arsF !== undefined; let on = !!(k && p.arsF);
  if (on && p.arsB) { if (k == 'rail') on = !(A.ch >= 1); else if (k == 'arc') { if (A.heat > .93) A.bt = 1; else if (!(A.heat > .12)) A.bt = 0; on = !A.bt } }   // (it only says "fire": lets go when charged, rests before the burst)
  const dn = on && !A.f, up = !!(k && read && !on && A.f && A.g === g);
  A.f = on ? 1 : 0; A.g = g; A.mv = 1; A.cd = Math.max(0, A.cd - dt);
  arsRailStep(p, A, k == 'rail' && read, on, dn, up, dt); arsMaceStep(p, A, k == 'mace' && read, on, dn, dt); arsColdStep(p, A, k == 'cold' && read, on, dn, dt); arsArcStep(p, A, k == 'arc' && read, on, dn, dt);
  if (A.mv != 1 && p.mv && alive(p)) { p.x = cl(x0 + (p.x - x0) * A.mv, 10, WW - 10); p.y = cl(y0 + (p.y - y0) * A.mv, 10, WH - 10); push(p, 9) }
}
function arsClear() { ARSBM = []; ARSHL = []; for (const M of ARSMC) if (M.p && M.p.ars) M.p.ars.mc = null; ARSMC = []; arsClear4(); for (const p of PL || []) if (p.ars) { const A = p.ars; A.ch = 0; A.cm = 0; A.sw = null; A.wu = 0; A.f = 1; A.on = 0 } }
{ const c0 = ckClear; ckClear = function () { const r = c0.apply(this, arguments); try { arsClear() } catch (e) { arsErr('clear', e) } return r } }
function arsUpd(dt) { arsRailUpd(dt); arsMaceUpd(dt); arsUpd4(dt); arsNoise() }
{ const f0 = fhUpd; fhUpd = function (dt) { const r = f0.apply(this, arguments), P0 = P, K0 = KG; try { arsUpd(dt || 0) } catch (e) { arsErr('upd', e) } P = P0; KG = K0; return r } }

// ================= Final Notice =================
// Hold: five coils light up one after the other (ARSN.rail.ch seconds, he walks slower meanwhile). Let go: one line from the
// muzzle to the first wall, through everybody on it and their shields. Let go too soon and nothing is spent; past ARSN.rail.cm of
// the way it charges up by itself and fires. What the line passes close by is pushed aside, whoever stands at the muzzle too; the
// shooter takes a step back.
let ARSBM = [], ARSHL = [];
function arsRailStep(p, A, held, on, dn, up, dt) {
  const N = ARSN.rail, g = p.cur; if (!held) { if (A.ch) { A.ch = 0; A.cm = 0; A.rdy = 0 } A.rr = 0; return }
  if (p.rl > 0 || p.cds[g] > 0) { A.ch = 0; A.cm = 0; A.rdy = 0; return }
  if (A.rr > 0) { A.rr -= dt; if (A.rr <= 0) amRel(p); return }
  if (!(p.mg[g] > 0)) { A.ch = 0; if (dn) amUse(p); return }
  if (on || A.cm) { const c0 = A.ch; if (!c0) A.rdy = 0; A.ch = Math.min(1, c0 + dt / Math.max(.05, N.ch * arsRof(p, g))); const n = Math.floor(A.ch * 5); if (n > Math.floor(c0 * 5)) sfx('arscoil' + n, p.x, p.y, .8) }
  if (A.ch >= 1 && !A.rdy) A.rdy = 1;
  if (A.ch > 0) A.mv = 1 - (1 - N.walk) * Math.min(1, A.ch * 4);
  if (!on && A.ch > 0) { if (A.ch >= 1) { arsRailFire(p, A); A.ch = 0; A.cm = 0 } else if (A.ch >= N.cm) A.cm = 1; else if (!A.cm) { A.ch = 0; sfx('arsfizz', p.x, p.y, .7) } }
}
// the line's direction: from the muzzle through the crosshair where there is a mouse (the barrel is at his hip, the crosshair is
// not), otherwise straight on
function arsRailA(p, mz) { if (typeof MSE != 'undefined' && MSE.on && (p.inp == 'km' || p.inp == 'any')) { const w = msWorld(p), d = Math.hypot(w.x - mz.x, w.y - mz.y); if (d > 40 && Math.abs(crAD(Math.atan2(w.y - mz.y, w.x - mz.x), p.a)) < .5) return Math.atan2(w.y - mz.y, w.x - mz.x); return p.a } return arsLineUp(mz, p.a) }
// with a stick or a thumb: the line within ARSN.rail.help degrees of the aim that goes through the most of them (as near to the aim as
// that allows). The dotted line while it charges shows the same one
function arsLineUp(mz, a0) {
  const N = ARSN.rail, h = N.help * Math.PI / 180; if (!(h > 0)) return a0; const L = []; for (const z of zs) { if (!arsCan(z)) continue; const dx = z.x - mz.x, dy = z.y - mz.y, d = Math.hypot(dx, dy); if (d < 24 || d > 900) continue; const a = Math.atan2(dy, dx); if (Math.abs(crAD(a, a0)) < h + Math.atan2(arsRad(z) + N.w, d)) L.push([a, d, Math.atan2(arsRad(z) + N.w * .6, d)]) } if (!L.length) return a0;
  const val = a => L.reduce((n, q) => n + (Math.abs(crAD(q[0], a)) < q[2] ? 1 : 0), 0) - Math.abs(crAD(a, a0)) / h * .6; let b = a0, bv = val(a0); for (const q of L) { if (Math.abs(crAD(q[0], a0)) > h) continue; const v = val(q[0]); if (v > bv + .01) { bv = v; b = q[0] } } return b;
}
// where the line goes: through everything breakable, through furniture and other pieces up to ARSN.rail.thru px thick (on the maps
// that stand up, where a box says whether it is a wall), to the first wall or closed door. {x, y, d, w, n} as arsRay; via: where it went in and out
function arsRailRay(p, x, y, a) {
  const N = ARSN.rail, c = Math.cos(a), s = Math.sin(a), via = []; let px = x, py = y, walls = 0; const wr = typeof wrkOn == 'function' && wrkOn();
  for (let d = 0; d <= N.len; d += 3) { const nx = x + c * d, ny = y + s * d; if (nx < 0 || ny < 0 || nx > WW || ny > WH) return { x: px, y: py, d, w: null, out: 1, via }; const w = arsSolid(nx, ny); if (!w) { px = nx; py = ny; continue }
    if (p && (!wr || walls < N.walls) && arsBreak(w, nx, ny, p, a, { d: 999, r: 13, v: 420, cut: 36 })) { if (wr) walls++; via.push([nx, ny]); px = nx; py = ny; continue }
    if (HS.PV && w[4] === 1 && !w.rdo) { let e = 0; for (let q = d + 3; q <= d + N.thru; q += 3) { const v = arsSolid(x + c * q, y + s * q); if (!v) { e = q; break } if (v[4] !== 1 || v.rdo || v.po) break } if (e) { via.push([nx, ny], [x + c * e, y + s * e]); d = e; px = x + c * e; py = y + s * e; continue } }
    return { x: px, y: py, d, w, via, n: px <= w[0] ? [-1, 0] : px >= w[0] + w[2] ? [1, 0] : py <= w[1] ? [0, -1] : [0, 1] } }
  return { x: px, y: py, d: N.len, w: null, via };
}
function arsRailFire(p, A) {
  const N = ARSN.rail, g = p.cur; A.norl = 1; let ok; try { ok = amUse(p) } finally { A.norl = 0 } if (!ok) return null; A.rr = N.after; p.cds[g] = 0; p.fk = N.after; const mz = muzzle(), a = arsRailA(p, mz), ca = Math.cos(a), sa = Math.sin(a);
  // the barrel may stick into a wall he leans on: then the line ends there
  const o = { x: p.x, y: p.y - 8 }, n0 = arsRay(o.x, o.y, Math.atan2(mz.y - o.y, mz.x - o.x), Math.hypot(mz.x - o.x, mz.y - o.y)), sx = n0.w ? o.x : mz.x, sy = n0.w ? o.y : mz.y;
  const E = arsRailRay(p, sx, sy, a), bx = sx - ca * 30, by = sy - sa * 30;
  const L = []; for (const z of zs) { if (!arsCan(z)) continue; const d = (z.x - bx) * ca + (z.y - by) * sa, r = arsRad(z); if (d < -r || d > E.d + 30 + r) continue; const off = -(z.x - bx) * sa + (z.y - by) * ca;
    let hit = Math.abs(off) < r + N.w; if (hit && z.tk) { hit = false; for (let q = Math.max(0, d - r); q <= Math.min(E.d + 30, d + r) && !hit; q += 8) hit = !!tkIn(z, bx + ca * q, by + sa * q, N.w) } if (hit) L.push([d, z]); else if (Math.abs(off) < r + N.w + N.air && !arsBig_(z)) L.push([d, z, off < 0 ? -1 : 1]) }
  L.sort((u, v) => u[0] - v[0]); const d0 = WP[g].d * arsMul(p, g) * arsCrit(p); let n = 0, kl = 0; const B1 = new Set(); arsWay(sx, sy, E.x, E.y, N.w, p); ARSTHRU = 1;
  try { for (const [d, z, side] of L) { if (!(z.hp > 0)) continue; if (side) { arsKick(z, a + side * 1.35, N.airk); continue } if (B1.has(arsOne(z))) continue; B1.add(arsOne(z));
    // a mini-boss: most of its armour counts for nothing, its raised guard not at all; a weak point on the line is hit as by a bullet
    let dm = d0; if (z.mbo) { const ar = mbArmor(z.mbo); dm = d0 * (1 - ar * (1 - N.ap)) / Math.max(.05, 1 - ar) }
    const H = z.mbo && !z.mbo.grd ? { ox: z.x - ca * 40, oy: z.y - sa * 40, x: z.x, y: z.y, vx: ca * 900, vy: sa * 900 } : null; arsDeal(p, g, z, dm, 0, 0, H, a); n++; if (z.hp > 0) arsKick(z, a, N.push); else kl++;
    for (let i = 0; i < 5; i++) pt.push({ x: z.x, y: z.y - 6, vx: ca * 240 + (Math.random() - .5) * 180, vy: sa * 240 + (Math.random() - .5) * 180, l: .3, c: i % 2 ? '#dff4ff' : '#8fd4ff' }) } } finally { ARSTHRU = 0 }
  for (const z of zs) { const d = Math.hypot(z.x - p.x, z.y - p.y) - arsRad(z); if (z.hp > 0 && arsCan(z) && d < N.mr && !L.some(q => q[1] === z)) arsKick(z, Math.atan2(z.y - p.y, z.x - p.x), N.mk * (1 - .5 * Math.max(0, d) / N.mr)) }
  if (typeof wrkOn == 'function' && wrkOn()) try { for (let q = 24; q < E.d; q += 22) { const A_ = wrkAt(sx + ca * q, sy + sa * q + 14, 9); for (const t of A_.T) if (!t.hard) wrkSmash(t, a, 380) } } catch (e) { arsErr('rail wreck', e) }
  if (arsCorn(sx, sy, E.x, E.y) > 0) try { jnfCut((sx + E.x) / 2, (sy + E.y) / 2 + 14, a, E.d / 2, 6, a); sfx('jnfout', p.x + ca * 200, p.y + sa * 200, .8) } catch (e) { arsErr('corn', e) }
  ARSBM.push({ x0: sx, y0: sy, x1: E.x, y1: E.y, a, t: 0, T: .62, n, sd: Math.random() * 1e4 | 0 }); if (ARSBM.length > 6) ARSBM.shift();
  if (E.w) { ARSHL.push({ x: E.x, y: E.y, n: E.n, t: 0, T: N.hole, sd: Math.random() * 1e4 | 0 }); if (ARSHL.length > 8) ARSHL.shift(); sfx('arshole', E.x, E.y, .9) }
  // dust and leaves off the line, sparks at its end
  const st = LMX ? 34 : 17; for (let q = 20; q < E.d; q += st) for (const s of [-1, 1]) pt.push({ x: sx + ca * q - sa * s * 5, y: sy + sa * q + ca * s * 5 + 10, vx: -sa * s * (90 + Math.random() * 130) + ca * 60, vy: ca * s * (90 + Math.random() * 130) + sa * 60 - 14, l: .3 + Math.random() * .25, c: Math.random() < .3 ? '#ffffff' : Math.random() < .5 ? '#cfd8df' : '#a9b2ba' });
  if (E.w) for (let i = 0; i < 26; i++) { const u = Math.atan2(E.n[1], E.n[0]) + (Math.random() - .5) * 2.6, v = 70 + Math.random() * 260; pt.push({ x: E.x, y: E.y, vx: Math.cos(u) * v, vy: Math.sin(u) * v - 40, l: .3 + Math.random() * .4, c: i % 4 == 0 ? '#ffffff' : i % 2 ? '#ffd27a' : '#ff9a3a' }) }
  for (const v of E.via) for (let i = 0; i < 5; i++) pt.push({ x: v[0], y: v[1], vx: ca * 60 + (Math.random() - .5) * 200, vy: sa * 60 + (Math.random() - .5) * 200 - 30, l: .3 + Math.random() * .25, c: i % 2 ? '#ffd27a' : '#c9b79a' }); if (E.via.length) sfx('wood', E.via[0][0], E.via[0][1], .8);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sk.push({ x: mz.x - sa * s * (13 + i * 4) - ca * (4 + i * 5), y: mz.y + ca * s * (13 + i * 4) - sa * (4 + i * 5), vx: -sa * s * (26 + i * 12) - ca * 24, vy: ca * s * (26 + i * 12) - sa * 24 - 8, l: .6, m: .9 });
  sfx('finalnotice', null, null, MPn ? .8 : 1); shk = Math.max(shk, .34); p.mbShk = Math.max(p.mbShk || 0, .16); mbPush(p, -ca * N.kick, -sa * N.kick); { const m2 = muzzle(), b = ARSBM[ARSBM.length - 1]; if (Math.hypot(m2.x - b.x0, m2.y - b.y0) < 34) { b.x0 = m2.x; b.y0 = m2.y } } if (n >= 3) arsSay(p, 'SERVED ×' + n, '#dff4ff', 1.3); return { n, kl, E };
}
function arsRailUpd(dt) { for (const b of ARSBM) b.t += dt; ARSBM = ARSBM.filter(b => b.t < b.T); for (const h of ARSHL) { h.t += dt; if (h.t < h.T * .7 && Math.random() < dt * 5) sk.push({ x: h.x + h.n[0] * 4, y: h.y + h.n[1] * 4 - 4, vx: h.n[0] * 8, vy: -20 - Math.random() * 10, l: .9, m: 1.4 }) } ARSHL = ARSHL.filter(h => h.t < h.T) }

// ================= Return to Sender =================
// In hand: a zombie within ARSN.mace.sr in front of him is hit with it (a swing, great knockback); nobody there: it is thrown. It
// goes ARSN.mace.len px, or until a wall or somebody big stops it, breaking whoever is in the way, turns, and flies to where he is
// by then, over walls, breaking whoever is in the way again. Pickups it passes come along. One press in the last ARSN.mace.win
// seconds before it is in his hand (or a moment after) and it flies again at once, faster and harder, up to ARSN.mace.max times
// more; a press too soon counts as the one try. The trigger simply held down throws again too, without the extra. While it is
// away there is nothing in his hands and he runs. Reload (R, X) calls it back early. Needs no ammunition.
let ARSMC = [];                                              // the maces in the air
const arsAway = p => !!(p && p.ars && p.ars.mc);
// seconds until it is in his hand again if he stays where he is (it picks up speed on the way)
function arsEta(M) { const N = ARSN.mace, d = Math.max(0, Math.hypot(M.p.x - M.x, M.p.y - 10 - M.y) - 16), v = Math.max(60, M.v), top = Math.max(v, N.vb * (1 + N.sv * M.n) * M.q), t1 = (top - v) / N.acc, d1 = (v + top) / 2 * t1; return (M.bo || 0) + (d <= d1 ? (Math.sqrt(v * v + 2 * N.acc * d) - v) / N.acc : t1 + (d - d1) / top) }
function arsMaceStep(p, A, held, on, dn, dt) {
  const N = ARSN.mace, M = A.mc; if (A.sw) { A.sw.t += dt; if (A.sw.on) arsSwHit(p, A.sw); if (A.sw.t >= A.sw.T) A.sw = null } A.gr = Math.max(0, (A.gr || 0) - dt);
  if (M) { if (held) { if (p.mv) A.mv = N.run; if (dn && M.ph == 1 && M.pr == null) { M.pr = arsEta(M); if (M.pr > N.win) { sfx('arsmiss', p.x, p.y, .6); arsSay(p, 'TOO SOON', '#b9a77a', .6) } } } return }
  if (!held) { A.wu = 0; return } const g = p.cur;
  if (A.gr > 0 && dn) { A.gr = 0; return arsThrow(p, g, Math.min(N.max, (A.ln || 0) + 1)) }
  if (A.wu > 0) { A.wu -= dt; if (A.wu <= 0) { A.wu = 0; if (arsNear(p)) arsSwing(p, g); else arsThrow(p, g, 0) } return }
  if (on && A.cd <= 0 && !A.sw) { A.wu = N.wind; A.wT = N.wind; A.wk = !!arsNear(p) }
}
// somebody close by, in front of him (a boss counts from his edge)
function arsNear(p) { const N = ARSN.mace; let b = null, bd = 1e9; for (const z of zs) { if (!arsCan(z)) continue; const d = Math.hypot(z.x - p.x, z.y - p.y) - arsRad(z); if (d > N.sr - 8 || d > bd) continue; if (z !== p.eat && Math.abs(crAD(Math.atan2(z.y - p.y, z.x - p.x), p.a)) > 1.2 && d > 14) continue; bd = d; b = z } return b }
function arsSwing(p, g) {
  const N = ARSN.mace, A = p.ars; A.sw = { t: 0, T: N.sT * arsRof(p, g), a: p.a, s: (A.side = -(A.side || 1)), g, n: 0, on: 1, L: new Set(), d: N.sd * arsMul(p, g) * arsCrit(p) }; A.cd = A.sw.T; p.fk = .1; sfx('arsswing', null, null, MPn ? .7 : 1); arsSwHit(p, A.sw);
}
// whoever the head of the mace has come by so far, each once; whoever holds him at once. Straight ahead it breaks what stands there
function arsSwHit(p, w) {
  const N = ARSN.mace, a = w.a, u = Math.min(1, w.t / w.T), at = (arsSwA(w, u) - a) * w.s, hw = N.sa * Math.PI / 360; let n = 0;
  for (const z of zs) { if (w.L.has(arsOne(z)) || !arsCan(z)) continue; const d = Math.hypot(z.x - p.x, z.y - p.y) - arsRad(z), b = Math.atan2(z.y - p.y, z.x - p.x), o = crAD(b, a); if (d > N.sr) continue;
    if (z !== p.eat) { if (d > 12 && Math.abs(o) > hw) continue; if (Math.min(hw, Math.max(-hw, o * w.s)) > at + .15) continue }
    w.L.add(arsOne(z)); arsDeal(p, w.g, z, w.d, Math.cos(b) * 2, Math.sin(b) * 2, null, d < 6 ? a : b); arsKick(z, d < 6 ? a : b, N.sk); arsSpark(z.x, z.y - 6, b, 8); n++ }
  if (!w.br && at > 0) { w.br = 1; const x = p.x + Math.cos(a) * 30, y = p.y - 8 + Math.sin(a) * 30; arsWay(p.x, p.y - 8, p.x + Math.cos(a) * N.sr, p.y - 8 + Math.sin(a) * N.sr, 24, p); const q = arsSolid(x, y); if (q) arsBreak(q, x, y, p, a, { d: N.sd, r: 16, v: 300, cut: 40 }) }
  if (n) { if (!w.n) arsHeard(p.x + Math.cos(a) * 30, p.y, p); sfx('arsbonk', p.x, p.y, .9, .03); shk = Math.max(shk, .16); w.n += n } if (u >= .5) w.on = 0;
}
// where the mace points u (0..1) of the way through a swing: round in front of him in the first half, there it stays
const arsSwA = (w, u) => { const e = Math.min(1, u / .5); return w.a + w.s * (-1.95 + 3.5 * (1 - Math.pow(1 - e, 2.2))) };
function arsSpark(x, y, a, n) { for (let i = 0; i < n; i++) { const u = a + (Math.random() - .5) * 1.8, v = 80 + Math.random() * 220; pt.push({ x, y, vx: Math.cos(u) * v, vy: Math.sin(u) * v - 30, l: .22 + Math.random() * .2, c: i % 3 ? '#ffd86a' : '#fff6d0' }) } }
function arsThrow(p, g, n) {
  const N = ARSN.mace, A = arsA(p), a = arsAimAt(p, N.help * Math.PI / 180, N.len); A.sw = null; A.wu = 0; A.cd = 0; p.fk = .1; const x = p.x + Math.cos(a) * 16, y = p.y - 10 + Math.sin(a) * 12, w = arsSolid(x, y);
  const M = A.mc = { p, g, a, x: w ? p.x : x, y: w ? p.y - 10 : y, ph: 0, d: 0, n, q: 1 / arsRof(p, g), v: N.v * (1 + N.sv * n) / arsRof(p, g), k: arsMul(p, g) * arsCrit(p) * (1 + N.dn * n), hit: new Set(), car: [], pr: null, sp: a, t: 0, h: 0, T: [], dir: Math.cos(a) < 0 ? -1 : 1 };
  ARSMC.push(M); sfx('returnsender', null, null, MPn ? .7 : 1); if (n) { sfx('arscatch' + Math.min(4, n), p.x, p.y, .9); arsSay(p, '×' + (1 + n), '#fff0b0', .7); shk = Math.max(shk, .08) } return M;
}
// a little help with aiming where there is no mouse: toward whoever is within `help` radians of the aim
function arsAimAt(p, help, R) {
  if (!(help > 0) || (typeof MSE != 'undefined' && MSE.on && (p.inp == 'km' || p.inp == 'any'))) return p.a; let b = p.a, bd = help; for (const z of zs) { if (!arsCan(z)) continue; const dx = z.x - p.x, dy = z.y - p.y + 4, d = Math.hypot(dx, dy); if (d > R || d < 20) continue; const o = Math.abs(crAD(Math.atan2(dy, dx), p.a)); if (o < bd && los(p, z)) { bd = o; b = Math.atan2(dy, dx) } } return b }
// it turns: at the end of its way, at a wall, or off somebody big (z: it springs up from him and comes down again, ARSN.mace.bo s,
// and does not hit him a second time on its way back)
function arsTurn(M, why, z) { if (M.ph) return; M.ph = 1; M.hit = new Set(z ? [arsOne(z)] : []); M.v = Math.max(160, M.v * .35); if (z) { M.bo = M.bT = ARSN.mace.bo; M.v = 220 } if (why == 'wall') { sfx('arsclang', M.x, M.y, .9); arsSpark(M.x, M.y, M.a + Math.PI, 14); shk = Math.max(shk, .1) } }
// (the blow comes with a push of 2 px, so that a shield held against it knows from where: Officer Ray's, a guard's, a raised arm)
function arsMaceHit(M, z) {
  M.hit.add(arsOne(z)); const N = ARSN.mace, b = arsBig_(z), a = Math.atan2(M.vy || 0, M.vx || 0), d = WP[M.g].d * M.k; arsDeal(M.p, M.g, z, d, Math.cos(a) * 2, Math.sin(a) * 2, z.mbo && !z.mbo.grd ? { ox: M.x - Math.cos(a) * 30, oy: M.y - Math.sin(a) * 30, x: M.x, y: M.y, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600 } : null, a);
  arsKick(z, a, N.kb); arsSpark(M.x, M.y, a, 7); arsHeard(M.x, M.y, M.p); sfx(b ? 'arsclang' : 'arsbonk', M.x, M.y, .8, .03); if (b && !M.ph) { arsTurn(M, 'big', z); shk = Math.max(shk, .12) }
}
function arsMaceUpd(dt) {
  const N = ARSN.mace;
  for (const M of ARSMC) { const p = M.p; if (!PL.includes(p) || !alive(p)) { M.done = 1; if (p.ars) p.ars.mc = null; continue }
    M.t += dt; M.sp += dt * (15 + 3 * M.n) * M.dir * (M.ph ? -1 : 1); M.T.push([M.x, M.y - M.h, M.sp]); if (M.T.length > 7) M.T.shift();
    if (M.bo > 0) { M.bo = Math.max(0, M.bo - dt); const u = 1 - M.bo / M.bT, a = Math.atan2(p.y - 10 - M.y, p.x - M.x); M.h = 52 * Math.sin(Math.min(1, u * .82) * Math.PI) + 8 * u; M.x += Math.cos(a) * 46 * dt; M.y += Math.sin(a) * 46 * dt; continue }
    if (M.ph) M.v = Math.min(N.vb * (1 + N.sv * M.n) * M.q, M.v + N.acc * dt); const v = M.ph ? M.v : M.v * Math.max(.3, 1 - .7 * Math.pow(M.d / N.len, 3)); let go = v * dt;
    while (go > 0 && !M.done) { const s = Math.min(7, go); go -= s;
      if (M.ph) { const dx = p.x - M.x, dy = p.y - 10 - M.y, d = Math.hypot(dx, dy); if (d < 16) { arsCatch(M); break } M.vx = dx / d; M.vy = dy / d; M.x += M.vx * s; M.y += M.vy * s; const up_ = arsSolid(M.x, M.y) ? 34 : 0; M.h += (up_ - M.h) * Math.min(1, s / 26) }
      else { M.vx = Math.cos(M.a); M.vy = Math.sin(M.a); const nx = M.x + M.vx * s, ny = M.y + M.vy * s, w = nx < 6 || ny < 6 || nx > WW - 6 || ny > WH - 6 ? 1 : arsSolid(nx, ny); if (w && (w === 1 || !arsBreak(w, nx, ny, p, M.a, { d: WP[M.g].d * M.k, r: 14, v: 300, cut: 30 }))) { arsTurn(M, 'wall'); break } M.x = nx; M.y = ny; M.d += s; if (M.d >= N.len) { arsTurn(M); break } }
      if (typeof jnfCorn == 'function' && (M.jc = (M.jc || 0) + s) > 14) { M.jc = 0; const k = jnfAt(M.x, M.y + 14); if (k) { jnfPush(jnfCorn(), M.x, M.y + 14, 12, M.vx * 240, M.vy * 240, 1); jnfLeaf(M.x, M.y + 10, 2, k == 2) } }
      arsWay(M.x - M.vx * s, M.y - M.vy * s, M.x, M.y, N.r, p); for (const z of zs) if (arsCan(z) && !M.hit.has(arsOne(z)) && (z.tk ? tkIn(z, M.x, M.y, N.r) : Math.hypot(z.x - M.x, z.y - M.y) < arsRad(z) + N.r)) { const o = M.ph; arsMaceHit(M, z); if (o != M.ph) break }
      for (const d of DR) if (d.l > 0 && !M.car.includes(d) && Math.hypot(d.x - M.x, d.y - 8 - M.y) < N.r + 14) { M.car.push(d); sfx('coin', M.x, M.y, .4) } }
    for (const d of M.car) if (d.l > 0) { d.x = M.x; d.y = M.y + 12; d.l = Math.max(d.l, 1.5) } }
  ARSMC = ARSMC.filter(M => !M.done);
}
// in his hand again: at the right moment it flies on at once
function arsCatch(M) {
  const N = ARSN.mace, p = M.p, A = arsA(p); M.done = 1; A.mc = null; for (const d of M.car) if (d.l > 0) { d.x = p.x; d.y = p.y } sfx('arshand', p.x, p.y, .8);
  if (p.cur !== M.g || p.bo) return; if (M.pr != null && M.pr <= N.win) return arsThrow(p, M.g, Math.min(N.max, M.n + 1)); A.ln = M.n; A.gr = M.pr == null ? N.late : 0; A.cd = N.gap;
}
// called back early: the reload key (R, X, the button)
{ const r0 = amRel; amRel = function (p) { if (p && p.ars && p.ars.norl) return 0; if (p && p.ars && p.ars.mc && arsNa(p.cur)) { if (!p.ars.mc.ph && p.ars.mc.t > .1) { arsTurn(p.ars.mc); sfx('arswhistle', p.x, p.y, .7) } return 0 } return r0.apply(this, arguments) } }
