//# dev/test-room.js — the Test Room (test mode): GAME BALANCE → TEST ROOM opens a quiet room to try zombies, weapons
// and balance changes straight away. Built like the editor's playtest (editor/playtest.js): the room (src/maps/testroom.json,
// made by tools/gen/testroom.js) is played as the playtest map key, saving is off, and on leaving the account, best wave
// and settings are put back exactly as they were (Game Balance changes made meanwhile are kept and saved).
// In the room: no waves, every gun, endless ammo, you can't die. Keys (also in the panel at the top):
//   Z / X     a Walker / Runner at the pointer (Shift: 8 round the pointer)
//   C         the zombie type picked with Shift+C, at the pointer (Shift+C: next type)
//   F         freeze or unfreeze every zombie (they stand still; shots and deaths still work)
//   V         clear every zombie, body and blood
//   G         next gun (Shift+G back)   B   GAME BALANCE, then BACK TO TEST ROOM
//   and the Death test keys (J ring, I kill the ring, ; blast at the pointer, [ slow motion, ] pause, \ step)
//   Esc       the pause menu; Quit leaves the room and goes back to GAME BALANCE
const TRMAP = {{json:maps/testroom.json}};
let TRX = null;
// zombie types C can make: every one that isn't a boss, in ZT order
const trTypes = () => (typeof ZC != 'undefined' ? Object.keys(ZC).map(Number).concat(ZT.map((T, i) => T && T.hrr ? i : -1).filter(i => i > 0)) : ZT.map((t, i) => i)).filter(i => ZT[i] && !ZT[i].boss && i != 0 && i != 1).sort((a, b) => a - b);   // (and the secret base's own: zombies/horror-numbers.js)
const trName = t => (typeof ZC != 'undefined' && ZC[t] && ZC[t].n) || (ZT[t] && ZT[t].hrr && ZT[t].n) || 'type ' + t;
const TRS = { pick: 0, frz: 0, el: null };
// o (the Workshop's test area, open to every player): {ws: 1, ci: survivor to play, title, back: where leaving goes}.
// It is the same room; the test-mode extras (GAME BALANCE, the death test keys) stay with test mode.
function trStart(o) {
  const ws = o && o.ws ? o : null; if (TRX || (!S.dev && !ws)) return;
  if (mode == 'play' || mode == 'pause' || mode == 'shop') { try { OPF = 0 } catch (e) {} }   // an open run ends here (nothing more is kept than quitting it)
  TRX = { ac: JSON.stringify(S.ac), best: S.best, pts: S.pts, un: JSON.stringify(S.un || [0]), tut: S.tut, gm: GMD, sw: S.sw, sel, map: mapId, dt: JSON.stringify(S.dt || {}), ws };
  if (ws && ws.ci != null && CH[ws.ci]) sel = ws.ci;
  sv.off = 1; const rd = cmRead(JSON.stringify(TRMAP)); if (!rd.doc) throw new Error((rd.errors || []).join('; ') || 'the room map did not load'); CMPTD = rd.doc; GMD = 'f'; S.sw = 1; mapId = CMPTK; keys = {}; mouse.d = 0;
  S.dt = Object.assign(S.dt || {}, { god: 1, gcyc: 1, dtst: 1 }); TRS.frz = 0;
  try { start(); BRK = null; mode = 'play'; ui.innerHTML = ''; trArm(); if (ws && ws.gun != null && WP[ws.gun]) P.cur = ws.gun } catch (err) { const m = 'The test room could not start: ' + (err && err.message || err); trEnd(); if (ws && ws.fail) ws.fail(m); else alert(m) }
}
// every gun, full magazines and reserves
// (a weapon test, ws.real: magazines run down and reload as in the game; only the ammo you carry stays full)
function trArm() { const real = TRX && TRX.ws && TRX.ws.real; for (const p of PL) { p.own = WP.map((w, i) => i); if (!p.mg) amInit(p); if (!real) { p.rl = 0;
  for (const i of p.own) p.mg[i] = AMG(i, p.ci || 0) } for (const t in AMI) p.am[t] = AMI[t].max } }
// from GAME BALANCE back into the room, where it was
function trBack() { if (!TRX) return; OPF = 0; RXC = 0; mode = 'play'; ui.innerHTML = ''; L = R = null; mouse.d = 0; keys = {}; duck(1); last = performance.now() }
// back to GAME BALANCE, everything but the balance changes put back
function trEnd() {
  if (!TRX) return; const X_ = TRX; TRX = null;
  const A = S.ac; for (const k of Object.keys(A)) delete A[k]; Object.assign(A, JSON.parse(X_.ac)); S.best = X_.best; S.pts = X_.pts; S.un = JSON.parse(X_.un);
  if (X_.tut === undefined) delete S.tut; else S.tut = X_.tut; GMD = X_.gm; S.sw = X_.sw; sel = X_.sel; mapId = X_.map; S.dt = JSON.parse(X_.dt);
  sv.off = 0; sv(); SVD = 0; mode = 'menu'; ui.innerHTML = ''; L = R = null; mouse.d = 0; keys = {}; zs = []; bs = []; pt = []; ep = []; CMPTD = null;
  try { ZLDEAD.L = []; ZLBLOOD.D = []; ZLBLOOD.S = [] } catch (e) {} if (TRS.el) TRS.el.style.display = 'none'; if (TRS.sb) TRS.sb.style.display = 'none'; TRS.dm = []; TRS.tot = 0; TRS.hit = 0; TRS.kl = 0; TRS.t = 0; TRS.grp = 1;
  music('menu'); duck(1); if (X_.ws) { if (X_.ws.back) X_.ws.back(); return } balOpen();
}
// leaving the run (Quit in the pause menu, or the end screen) goes back to GAME BALANCE
{ const ov0 = over; over = function (q) { if (TRX) return trEnd(); return ov0.apply(this, arguments) } }
// no waves: nothing spawns by itself and the wave never ends
{ const sp0 = spawnZ; spawnZ = function () { if (TRX) return null; return sp0.apply(this, arguments) } }
{ const u0 = upd; upd = function (dt) { if (TRX && mode == 'play') { try { toSp = Math.max(1, toSp || 0); bossQ = -1; BRK = null; trArm(); if (TRX.ws) for (const p of PL || []) { if (p.dead) continue; if (p.dn) { p.dn = 0; p.rv = 0; p.inv = Math.max(p.inv || 0, 1) } if (p.hp < p.mx) p.hp = p.mx } if (TRS.frz) for (const z of zs) if (z.spm) { z._spm = z.spm; z.spm = 0 } } catch (e) {} } return u0.apply(this, arguments) } }
function trAdd(t, x, y) { if (ZT[t].hrr && HRRSP[t]) { const L = HRRSP[t](x, y, ZT[t].hrr == 'rio' ? 3 : 1, { a: Math.atan2(P.y - y, P.x - x) }); for (const z of L) { if (TRS.frz) { z._spm = z.spm; z.spm = 0 } zs.push(z) } return L[0] }   // (a riot guard comes with two more and the sergeant)
  const z = mk(t, x, y); if (TRS.frz) { z._spm = z.spm; z.spm = 0 } zs.push(z); return z }
function trKeys(e) {
  if (!TRX || mode != 'play') { if (TRX && mode == 'pause' && (e.key == 'b' || e.key == 'B')) return 0; return 0 }
  const k = e.key.toLowerCase(), m = msWorld(P), ring = (t) => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; trAdd(t, m.x + Math.cos(a) * 46, m.y + Math.sin(a) * 38) } };
  // a weapon test (ws.stats): − and + set how many zombies one press puts down, T starts the test over
  const many = t => { const n = (TRX.ws && TRX.ws.stats && TRS.grp) || 1; if (n <= 1) return trAdd(t, m.x, m.y); for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 14 * Math.sqrt(i); trAdd(t, m.x + Math.cos(a) * r * 1.2, m.y + Math.sin(a) * r) } };
  if (TRX.ws && TRX.ws.stats) {
    if (k == '-' || k == '_') { TRS.grp = Math.max(1, (TRS.grp || 1) - 1); return 1 } if (k == '=' || k == '+') { TRS.grp = Math.min(30, (TRS.grp || 1) + 1); return 1 }
    if (k == 't') { trReset(); return 1 }
  }
  if (k == 'z') { e.shiftKey ? ring(0) : many(0); return 1 }
  if (k == 'x') { e.shiftKey ? ring(1) : many(1); return 1 }
  if (k == 'c') { const L = trTypes(); if (e.shiftKey) { TRS.pick = (TRS.pick + 1) % L.length; return 1 } many(L[TRS.pick % L.length]); return 1 }
  if (k == 'f') { TRS.frz = TRS.frz ? 0 : 1; for (const z of zs) { if (TRS.frz) { if (z.spm) { z._spm = z.spm; z.spm = 0 } } else if (z._spm != null) { z.spm = z._spm; z._spm = null } } return 1 }
  if (k == 'v') { trClear(); return 1 }
  if (k == 'b' && S.dev) { pauseMenu(); balOpen(); return 1 }
  // the Workshop's test area: G is the next gun for everyone (in test mode the weapon cycle key already does it)
  if (k == 'g' && TRX.ws && TRX.ws.lock) return 1;   // a weapon test stays on the weapon being tested
  if (k == 'g' && TRX.ws && !(typeof DT == 'function' && DT('gcyc'))) { const n = WP.length; do P.cur = ((P.cur | 0) + (e.shiftKey ? -1 : 1) + n) % n; while (!arsTrOk(P.cur)); if (P.rl) P.rl = 0; try { FT.push({ x: P.x, y: P.y - 44, t: (P.cur + 1) + '/' + n + ' ' + (WP[P.cur].n || ''), c: '#ffd24a', l: 1 }) } catch (x) {} return 1 }
  return 0;
}
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const t = e.target && e.target.tagName; if (t == 'INPUT' || t == 'TEXTAREA' || e.repeat) return; if (trKeys(e) && e.preventDefault) { e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);
function trClear() { zs = []; ep = []; try { for (const c of ZLDEAD.L) if (c.I) zdFree(c); ZLDEAD.L = []; ZLBLOOD.D = []; ZLBLOOD.S = []; ZLDT.ring = [] } catch (e) {} }
// start the test over: no zombies, no bullets, full magazines, the numbers back to zero
function trReset() { trClear(); try { bs = [] } catch (e) {} for (const p of PL || []) { p.rl = 0; if (p.mg) for (const i of p.own || []) p.mg[i] = AMG(i, p.ci || 0); if (p.cds) for (let i = 0; i < p.cds.length; i++) p.cds[i] = 0 } TRS.dm = []; TRS.tot = 0; TRS.hit = 0; TRS.kl = 0; TRS.t = 0 }
// ----- a weapon test's numbers (ws.stats): what the weapon should do, and what it is really doing -----
// damage is measured from the zombies themselves: what each one lost this frame, whoever it was that hurt it
function trMeasure(dt, before) {
  TRS.t = (TRS.t || 0) + dt; TRS.dm = TRS.dm || []; let lost = 0, big = 0, kills = 0;
  for (const [z, hp] of before) { const now = zs.includes(z) && z.hp > 0 ? z.hp : 0, d = hp - now; if (d > 0) { lost += d; if (d > big) big = d; if (!now) kills++ } }
  if (lost > 0) { TRS.dm.push([TRS.t, lost]); TRS.tot = (TRS.tot || 0) + lost; TRS.hit = big; TRS.kl = (TRS.kl || 0) + kills }
  while (TRS.dm.length && TRS.dm[0][0] < TRS.t - 3) TRS.dm.shift();
}
// the weapon's numbers as worked out from its table, and as measured over the last 3 seconds
function trStats() {
  const i = P.cur, w = WP[i], mag = MAG[i], rlt = RLT[i], per = w.d * (w.p || 1), burst = w.r > 0 ? per / w.r : 0, sus = w.r > 0 ? mag * per / (mag * w.r + rlt) : 0, win = Math.min(3, Math.max(.5, TRS.t || 0));
  let near = null, nd = 1e9; for (const z of zs) { const d = Math.hypot(z.x - P.x, z.y - P.y); if (d < nd) { nd = d; near = z } }
  return { n: w.n, hit: w.d, pellets: w.p || 1, burst, sus, meas: (TRS.dm || []).reduce((s, q) => s + q[1], 0) / win, last: TRS.hit || 0, total: TRS.tot || 0, kills: TRS.kl || 0, mag: P.mg ? P.mg[i] : mag, magMax: P.mg ? AMG(i, P.ci || 0) : mag, rlt, rl: P.rl > 0 ? P.rl : 0, near: near ? { n: trName(near.t), hp: Math.max(0, near.hp), mh: near.mh || near.hp } : null, grp: TRS.grp || 1 };
}
function trStatBox() {
  const on = TRX && TRX.ws && TRX.ws.stats && mode == 'play'; if (!on) { if (TRS.sb) TRS.sb.style.display = 'none'; return }
  if (!TRS.sb && typeof document != 'undefined' && document.createElement) { TRS.sb = document.createElement('div'); TRS.sb.style.cssText = 'position:fixed;right:10px;top:64px;z-index:50;background:#0A0E0Cf2;color:#eee;font:12px/1.55 monospace;padding:8px 11px;border-radius:5px;border:1px solid #9be86055;pointer-events:none;white-space:pre;min-width:236px'; document.body.appendChild(TRS.sb) }
  if (!TRS.sb) return; const q = trStats(), f = v => (Math.round(v * 10) / 10).toString();
  const t = q.n.toUpperCase() + '\nDamage per hit      ' + f(q.hit) + (q.pellets > 1 ? ' × ' + q.pellets + ' pellets' : '') + '\nLast hit measured   ' + f(q.last) + '\nDamage a second\n  worked out, firing ' + f(q.burst) + '\n  with reloads       ' + f(q.sus) + '\n  measured (3 s)     ' + f(q.meas) + '\nMagazine            ' + q.mag + ' / ' + q.magMax + '\nReload              ' + f(q.rlt) + ' s' + (q.rl ? '  (reloading ' + f(q.rl) + ')' : '') + '\nNearest zombie      ' + (q.near ? q.near.n + ' ' + f(q.near.hp) + ' / ' + f(q.near.mh) : 'none') + '\nKilled ' + q.kills + ' · damage done ' + f(q.total);
  if (TRS.sb.textContent != t) TRS.sb.textContent = t; TRS.sb.style.display = 'block';
}
// the keys, at the top of the screen while in the room
function trHint() {
  if (!TRX || mode != 'play') { if (TRS.el) TRS.el.style.display = 'none'; return }
  if (!TRS.el && typeof document != 'undefined' && document.createElement) { TRS.el = document.createElement('div'); TRS.el.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:50;background:#000b;color:#eee;font:12px monospace;padding:5px 9px;border-radius:4px;pointer-events:none;white-space:nowrap;text-align:center;line-height:1.5'; document.body.appendChild(TRS.el) }
  if (!TRS.el) return; const L = trTypes(), tn = trName(L[TRS.pick % L.length]);
  const t = TRX.ws && !S.dev ? 'TEST AREA' + (TRX.ws.title ? ' · ' + TRX.ws.title : '') + ' · nothing here is kept\nZ Walker · X Runner · C ' + tn + ' (Shift+C next) · ' + (TRX.ws.stats ? '− + how many (' + (TRS.grp || 1) + ') · T start over' : 'Shift = 8') + ' · F freeze ' + (TRS.frz ? 'ON' : 'off') + ' · V clear' + (TRX.ws.lock ? '' : ' · G next gun') + ' · Esc, then quit: back to the editor · zombies ' + zs.length : (TRX.ws ? 'TEST AREA' + (TRX.ws.title ? ' · ' + TRX.ws.title : '') + ' · ' : '') + 'TEST ROOM · Z Walker · X Runner · C ' + tn + ' (Shift+C next) · Shift = 8 · F freeze ' + (TRS.frz ? 'ON' : 'off') + ' · V clear · G gun · B balance · Esc quit\nJ ring · I kill ring · ; blast · [ slow · ] pause · \\ step · zombies ' + zs.length;
  if (TRS.el.textContent != t) { TRS.el.textContent = t; TRS.el.style.whiteSpace = 'pre' } TRS.el.style.display = 'block';
}
{ const u1 = upd; upd = function (dt) { try { trHint(); trStatBox() } catch (e) {} const st = TRX && TRX.ws && TRX.ws.stats && mode == 'play', before = st ? zs.map(z => [z, z.hp]) : null, r = u1.apply(this, arguments); if (st) { try { trMeasure(dt, before) } catch (e) {} } return r } }
// GAME BALANCE: a TEST ROOM button at the top (BACK TO TEST ROOM while in it)
{ const bo0 = balOpen; balOpen = function () { const r = bo0.apply(this, arguments);
  try { if (!S.dev || BALP) return r; const tab = ui.querySelector('.btab'); if (!tab || ui.querySelector('#trbtn')) return r; const d = document.createElement('div'); d.id = 'trbtn'; d.style.cssText = 'margin:6px 0 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap';
    d.innerHTML = TRX ? '<button class=go data-q=1 onclick="trBack()">BACK TO TEST ROOM</button><button data-q=1 onclick="trEnd()">LEAVE TEST ROOM</button>' : '<button class=go data-q=1 onclick="trStart()">TEST ROOM</button><small style="opacity:.7">a quiet room to try zombies, guns and these settings · every gun, endless ammo, no waves</small>';
    tab.parentNode.insertBefore(d, tab) } catch (e) {} return r } }
