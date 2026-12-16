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
const trTypes = () => (typeof ZC != 'undefined' ? Object.keys(ZC).map(Number) : ZT.map((t, i) => i)).filter(i => ZT[i] && !ZT[i].boss && i != 0 && i != 1).sort((a, b) => a - b);
const trName = t => (typeof ZC != 'undefined' && ZC[t] && ZC[t].n) || 'type ' + t;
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
function trArm() { for (const p of PL) { p.own = WP.map((w, i) => i); if (!p.mg) amInit(p); p.rl = 0;
  for (const i of p.own) p.mg[i] = AMG(i, p.ci || 0); for (const t in AMI) p.am[t] = AMI[t].max } }
// from GAME BALANCE back into the room, where it was
function trBack() { if (!TRX) return; OPF = 0; RXC = 0; mode = 'play'; ui.innerHTML = ''; L = R = null; mouse.d = 0; keys = {}; duck(1); last = performance.now() }
// back to GAME BALANCE, everything but the balance changes put back
function trEnd() {
  if (!TRX) return; const X_ = TRX; TRX = null;
  const A = S.ac; for (const k of Object.keys(A)) delete A[k]; Object.assign(A, JSON.parse(X_.ac)); S.best = X_.best; S.pts = X_.pts; S.un = JSON.parse(X_.un);
  if (X_.tut === undefined) delete S.tut; else S.tut = X_.tut; GMD = X_.gm; S.sw = X_.sw; sel = X_.sel; mapId = X_.map; S.dt = JSON.parse(X_.dt);
  sv.off = 0; sv(); SVD = 0; mode = 'menu'; ui.innerHTML = ''; L = R = null; mouse.d = 0; keys = {}; zs = []; bs = []; pt = []; ep = []; CMPTD = null;
  try { ZLDEAD.L = []; ZLBLOOD.D = []; ZLBLOOD.S = [] } catch (e) {} if (TRS.el) TRS.el.style.display = 'none';
  music('menu'); duck(1); if (X_.ws) { if (X_.ws.back) X_.ws.back(); return } balOpen();
}
// leaving the run (Quit in the pause menu, or the end screen) goes back to GAME BALANCE
{ const ov0 = over; over = function (q) { if (TRX) return trEnd(); return ov0.apply(this, arguments) } }
// no waves: nothing spawns by itself and the wave never ends
{ const sp0 = spawnZ; spawnZ = function () { if (TRX) return null; return sp0.apply(this, arguments) } }
{ const u0 = upd; upd = function (dt) { if (TRX && mode == 'play') { try { toSp = Math.max(1, toSp || 0); bossQ = -1; BRK = null; trArm(); if (TRX.ws) for (const p of PL || []) { if (p.dead) continue; if (p.dn) { p.dn = 0; p.rv = 0; p.inv = Math.max(p.inv || 0, 1) } if (p.hp < p.mx) p.hp = p.mx } if (TRS.frz) for (const z of zs) if (z.spm) { z._spm = z.spm; z.spm = 0 } } catch (e) {} } return u0.apply(this, arguments) } }
function trAdd(t, x, y) { const z = mk(t, x, y); if (TRS.frz) { z._spm = z.spm; z.spm = 0 } zs.push(z); return z }
function trKeys(e) {
  if (!TRX || mode != 'play') { if (TRX && mode == 'pause' && (e.key == 'b' || e.key == 'B')) return 0; return 0 }
  const k = e.key.toLowerCase(), m = msWorld(P), ring = (t) => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; trAdd(t, m.x + Math.cos(a) * 46, m.y + Math.sin(a) * 38) } };
  if (k == 'z') { e.shiftKey ? ring(0) : trAdd(0, m.x, m.y); return 1 }
  if (k == 'x') { e.shiftKey ? ring(1) : trAdd(1, m.x, m.y); return 1 }
  if (k == 'c') { const L = trTypes(); if (e.shiftKey) { TRS.pick = (TRS.pick + 1) % L.length; return 1 } trAdd(L[TRS.pick % L.length], m.x, m.y); return 1 }
  if (k == 'f') { TRS.frz = TRS.frz ? 0 : 1; for (const z of zs) { if (TRS.frz) { if (z.spm) { z._spm = z.spm; z.spm = 0 } } else if (z._spm != null) { z.spm = z._spm; z._spm = null } } return 1 }
  if (k == 'v') { zs = []; ep = []; try { for (const c of ZLDEAD.L) if (c.I) zdFree(c); ZLDEAD.L = []; ZLBLOOD.D = []; ZLBLOOD.S = []; ZLDT.ring = [] } catch (e) {} return 1 }
  if (k == 'b' && S.dev) { pauseMenu(); balOpen(); return 1 }
  // the Workshop's test area: G is the next gun for everyone (in test mode the weapon cycle key already does it)
  if (k == 'g' && TRX.ws && !(typeof DT == 'function' && DT('gcyc'))) { const n = WP.length; P.cur = ((P.cur | 0) + (e.shiftKey ? -1 : 1) + n) % n; if (P.rl) P.rl = 0; try { FT.push({ x: P.x, y: P.y - 44, t: (P.cur + 1) + '/' + n + ' ' + (WP[P.cur].n || ''), c: '#ffd24a', l: 1 }) } catch (x) {} return 1 }
  return 0;
}
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const t = e.target && e.target.tagName; if (t == 'INPUT' || t == 'TEXTAREA' || e.repeat) return; if (trKeys(e) && e.preventDefault) { e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);
// the keys, at the top of the screen while in the room
function trHint() {
  if (!TRX || mode != 'play') { if (TRS.el) TRS.el.style.display = 'none'; return }
  if (!TRS.el && typeof document != 'undefined' && document.createElement) { TRS.el = document.createElement('div'); TRS.el.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:50;background:#000b;color:#eee;font:12px monospace;padding:5px 9px;border-radius:4px;pointer-events:none;white-space:nowrap;text-align:center;line-height:1.5'; document.body.appendChild(TRS.el) }
  if (!TRS.el) return; const L = trTypes(), tn = trName(L[TRS.pick % L.length]);
  const t = TRX.ws && !S.dev ? 'TEST AREA' + (TRX.ws.title ? ' · ' + TRX.ws.title : '') + ' · nothing here is kept\nZ Walker · X Runner · C ' + tn + ' (Shift+C next) · Shift = 8 · F freeze ' + (TRS.frz ? 'ON' : 'off') + ' · V clear · G next gun · Esc, then quit: back to the editor · zombies ' + zs.length : (TRX.ws ? 'TEST AREA' + (TRX.ws.title ? ' · ' + TRX.ws.title : '') + ' · ' : '') + 'TEST ROOM · Z Walker · X Runner · C ' + tn + ' (Shift+C next) · Shift = 8 · F freeze ' + (TRS.frz ? 'ON' : 'off') + ' · V clear · G gun · B balance · Esc quit\nJ ring · I kill ring · ; blast · [ slow · ] pause · \\ step · zombies ' + zs.length;
  if (TRS.el.textContent != t) { TRS.el.textContent = t; TRS.el.style.whiteSpace = 'pre' } TRS.el.style.display = 'block';
}
{ const u1 = upd; upd = function (dt) { try { trHint() } catch (e) {} return u1.apply(this, arguments) } }
// GAME BALANCE: a TEST ROOM button at the top (BACK TO TEST ROOM while in it)
{ const bo0 = balOpen; balOpen = function () { const r = bo0.apply(this, arguments);
  try { if (!S.dev) return r; const tab = ui.querySelector('.btab'); if (!tab || ui.querySelector('#trbtn')) return r; const d = document.createElement('div'); d.id = 'trbtn'; d.style.cssText = 'margin:6px 0 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap';
    d.innerHTML = TRX ? '<button class=go data-q=1 onclick="trBack()">BACK TO TEST ROOM</button><button data-q=1 onclick="trEnd()">LEAVE TEST ROOM</button>' : '<button class=go data-q=1 onclick="trStart()">TEST ROOM</button><small style="opacity:.7">a quiet room to try zombies, guns and these settings · every gun, endless ammo, no waves</small>';
    tab.parentNode.insertBefore(d, tab) } catch (e) {} return r } }
