//# zombies/crowd-natural.js — Crowd Behavior V3.1 (the director's brief, Dec 12): natural dispersal and temporary wandering
// A refinement of V3 (congestion-aware movement, zombies/crowd.js). Three switches in ZCR, all off by default; with all three
// off none of this runs and the crowd is V3 exactly.
//   sds  'on': smooth dispersal steering. A zombie starting to disperse eases from the way it was walking into its dispersal
//        heading over `sdin` s; while dispersing it leans up to `sdpa` % toward its player (none at the start, growing over the
//        dispersal, so it leaves the crowd first and then curves round); when the dispersal ends (arrived, time up, way blocked)
//        it eases back into its pursuit heading over `sdout` s. Each zombie's times and lean differ by ± `sdvar` % (rolls kept
//        for life, nothing random per frame). Ends by coming close to the player or getting stuck are immediate, as before.
//   vds  'on': variable dispersal speed. A dispersing zombie's walking slows to × `vdm` over `vddn` s and returns to full speed
//        over `vdup` s afterwards (z.cvm, multiplied into its voluntary walk in game/update.js; knock-back, its speed number and
//        the difficulty and status multipliers are untouched). Its dispersal commitment is lengthened by 1 ÷ vdm, so it still
//        has time to get there, and the unstuck check expects the slower pace (zombies/unstuck.js).
//   wan  'on': temporary disengagement. A plain walker that got out of the crowd (its dispersal ended by arriving or by its time
//        running out, with fewer than the congestion threshold round it, open ground, no living player within `wrad` body widths)
//        has a `wch` % chance to wander instead of returning: at × `wsp` speed, for wtmin–wtmax s, to nearby spots it can walk
//        to in a straight line, picking a new one every wimin–wimax s mostly ahead of it, with a slow meander of its own and a
//        limited turning rate. Never more than `wcap` % of the living zombies at once (a hard cap, rounded down: 50 → 1,
//        100 → 2, 200 → 4; when zombies die the ones with least time left go back). It stops at once when any living player
//        comes within `wrad` body widths, when it is hurt, when its time is up, when it is stuck or has nowhere to go, when
//        `wforce` or fewer zombies remain in the wave (living and still to come), and while a boss is alive or a scripted event
//        runs (tutorial, escape, a survivor boss's ending). Then it eases back to pursuit: heading and speed over `wacc` s.
// States (z._cr, shown by the test switch Show crowd congestion): 1 close in, 2 flank, 3 own point, 4 the usual path,
// 5 dispersing, 6 entering a dispersal, 7 leaving one, 8 wandering, 9 reacquiring a player.
// Every blended heading is checked a little way ahead (in the map, the path reaches it, not a wall); a bad one is dropped for
// the plain heading, which the V3 line checks already cover.
function zcN31() { return ZCR.sds == 'on' || ZCR.vds == 'on' || ZCR.wan == 'on' }
// the shortest way round from heading a to heading b (−π…π), so blends never spin the long way across the wrap
function zcAD(a, b) { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; return d }
function zcEase(u) { return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u) }
// one frame of an eased turn: from heading h toward `to`, a turn that began e seconds ago and takes d (dt: this frame). It covers
// the share of what is left that the easing curve covers in this frame, so it follows the curve at any frame rate, always goes
// the short way round, and never jumps when `to` swings across the opposite side
function zcTurn(h, to, e, d, dt) { const u1 = zcEase(e / d), u0 = zcEase(Math.max(0, e - dt) / d), k = u0 >= 1 ? 1 : Math.min(1, (u1 - u0) / (1 - u0)); return h + zcAD(h, to) * k }
// each zombie's own variation: 1 ± sdvar %, from two rolls kept for life (k 0: its transition times, 1: its lean)
function zcVar(z, k) { if (z.csr === undefined) { z.csr = Math.random() * 2 - 1; z.csq = Math.random() * 2 - 1 } return Math.max(.2, 1 + (k ? z.csq : z.csr) * ZCR.sdvar / 100) }
function zcBl(x, y) { if (typeof bl == 'undefined' || !bl || !gw) return 0; const i = x / gs | 0, j = y / gs | 0; return i < 0 || j < 0 || i >= gw || j >= gh ? 1 : bl[j * gw + i] }
function zcNOk(z, T, h) { const L = Math.min(T.r, 22) + 14, x = z.x + Math.cos(h) * L, y = z.y + Math.sin(h) * L; return x > 8 && y > 8 && x < WW - 8 && y < WH - 8 && !fdBad(x, y) && !zcBl(x, y) }
function zcNearPl(z, R) { for (const p of (typeof PL != 'undefined' && PL ? PL : [P])) if (alive(p) && Math.hypot(p.x - z.x, p.y - z.y) < R) return p; return null }

// ---------- dispersing: easing in, the lean toward the player ----------
// g: the plain heading to its spot (V3), p: its player (the real position). z.cdh: the heading it took, for easing out later
function zcNDisp(z, T, g, dt, p) {
  const q = z.cds;
  if (!q.n) { q.n = 1; q.e = 0; q.h = z._cb ?? z._ch ?? g; z.cxb = null;
    if (ZCR.vds == 'on' && ZCR.vdm > 0 && ZCR.vdm < 1) q.t /= Math.max(.4, ZCR.vdm);   // slower on its feet: that much longer to get there
    q.T = q.t }
  q.e += dt; z.ctp = null;
  if (ZCR.sds != 'on') return z.cdh = g;
  let h = g;
  const k = Math.min(.6, ZCR.sdpa / 100 * zcVar(z, 1) * zcEase(q.e / Math.max(.5, q.T * .6)));
  if (k > 0) { const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy) || 1, b = Math.atan2(Math.sin(g) * (1 - k) + dy / d * k, Math.cos(g) * (1 - k) + dx / d * k); if (zcNOk(z, T, b)) h = b }
  const ed = Math.max(0, ZCR.sdin) * zcVar(z, 0);
  if (q.e < ed && q.h != null) { const b = zcTurn(q.h, h, q.e, ed, dt); if (zcNOk(z, T, b)) { h = b; z._cr = 6; z.ctp = q.e / ed } else q.h = null }
  if (q.h != null) q.h = h;
  return z.cdh = h;
}
// a dispersal just ended (why: there, time, blocked, close, stuck): wander, or ease back into pursuit
function zcNDone(z, T, why, bw) {
  const h = z.cdh ?? z._ch; z.cdh = null;
  z.cwt = -1;
  if (why == 'close' || why == 'stuck' || h == null) { z.cxb = null; return }
  if (ZCR.wan == 'on' && (why == 'there' || why == 'time') && zcWanStart(z, T, bw, h)) return;
  if (ZCR.sds == 'on' && ZCR.sdout > 0) z.cxb = { h, t: 0, d: ZCR.sdout * zcVar(z, 0), k: 7 };
}
// easing from the heading it had (b.h) into its pursuit heading r; state 7 leaving a dispersal, 9 reacquiring a player
function zcNExit(z, T, r, dt) {
  const b = z.cxb; if (z.un > 0 || !(b.d > 0)) { z.cxb = null; return r }
  b.t += dt; const u = b.t / b.d; if (u >= 1) { z.cxb = null; return r }
  const h = zcTurn(b.h, r, b.t, b.d, dt); if (!zcNOk(z, T, h)) { z.cxb = null; return r }
  b.h = h; z._cr = b.k; z.ctp = u; return h;
}

// ---------- walking speed while dispersing and wandering (z.cvm; undefined = never touched) ----------
// called for zombies with any V3.1 state: eases the multiplier at a rate per second, and clears everything when switched off
function zcNKeep(z, dt) {
  if (z.cwn && (ZCR.wan != 'on' || ZCR.cong != 'on')) zcWanStop(z, 'off');
  if (z.cxb && (!zcV2On() || (z.cxb.k == 7 ? ZCR.sds != 'on' : ZCR.wan != 'on'))) z.cxb = null;
  const wan = !!z.cwn, tg = wan ? ZCR.wsp : z.cds && ZCR.vds == 'on' && ZCR.cong == 'on' ? ZCR.vdm : 1;
  if (z.cvm == null) { if (tg == 1) return; z.cvm = 1 }
  if (wan) z.cvw = 1;
  if (z.cvm !== tg) {
    // the time is for the whole way between full speed and the multiplier; part of the way takes that part of the time
    const gap = Math.abs(1 - (z.cvw ? ZCR.wsp : ZCR.vdm)) || Math.abs(z.cvm - tg), tm = tg < z.cvm ? ZCR.vddn : z.cvw ? ZCR.wacc : ZCR.vdup,
      st = tm > 0 ? gap * dt / tm : 9;
    z.cvm = tg > z.cvm ? Math.min(tg, z.cvm + st) : Math.max(tg, z.cvm - st);
  }
  if (z.cvm === 1 && !wan && (!z.cds || ZCR.vds != 'on' || ZCR.cong != 'on')) { z.cvm = null; z.cvw = 0 }
}

// ---------- temporary disengagement: a few walkers wander ----------
// once a frame, and only when someone asks: living zombies, wanderers, the cap, whether everyone must pursue (and why)
const ZCN = { f: -2, live: 0, wan: 0, cap: 0, force: '' };
function zcNStat() {
  const S_ = ZCN; if (S_.f === ZCG.frame) return S_; S_.f = ZCG.frame;
  let live = 0, boss = 0; const W_ = [];
  for (const z of zs) { if (z.hp <= 0) continue; const T = ZT[z.t]; if (T.boss || T.sv) boss = 1; live++; if (z.cwn) W_.push(z) }
  S_.live = live; S_.wan = W_.length; S_.cap = Math.floor(live * ZCR.wcap / 100);
  const ev = boss || (typeof bossQ != 'undefined' && bossQ >= 0) || (typeof TUT != 'undefined' && TUT) || (typeof ESC != 'undefined' && ESC) || (typeof KN != 'undefined' && KN) || (typeof CLR != 'undefined' && CLR);
  S_.force = ev ? 'event' : live + Math.max(0, typeof toSp == 'number' ? toSp : 0) <= ZCR.wforce ? 'few' : '';
  if (W_.length > S_.cap) { W_.sort((a, b) => a.cwn.t - b.cwn.t); for (let i = 0; i < W_.length - S_.cap; i++) W_[i].cwx = 1 }   // zombies died: the cap is lower now
  return S_;
}
function zcWanStart(z, T, bw, h) {
  if (z.t !== 0 || z.un > 0 || Math.random() * 100 >= ZCR.wch) return 0;
  const S_ = zcNStat(); if (S_.force || S_.wan >= S_.cap) return 0;
  const me = ZCG.L[z._cg] === z ? z._cg : -1;
  if (zcCount(z.x, z.y, ZCR.crad * bw, me, null, null, ZCR.cthr + 1)[0] >= ZCR.cthr || !zOpen(z) || zcNearPl(z, ZCR.wrad * bw)) return 0;   // out of the crowd, room round it, nobody near
  const w = { t: 0, T: 0, nt: 0, cl: 0, ck: 1, h, hp: z.hp, x: null, y: null, fail: 0, ph: Math.random() * 6.283, fq: .5 + Math.random() * .5, amp: .22 + Math.random() * .2 };
  if (!zcWanPick(z, T, w, bw)) return 0;                             // nowhere to go from here
  w.t = w.T = ZCR.wtmin + Math.random() * Math.max(0, ZCR.wtmax - ZCR.wtmin); w.nt = ZCR.wimin + Math.random() * Math.max(0, ZCR.wimax - ZCR.wimin);
  z.cwn = w; z.cws = (z.cws || 0) + 1; z.cxb = null; S_.wan++; return 1;
}
// a nearby spot to walk to: mostly ahead (so it doesn't turn back and forth), in the map, reached by the path (no sealed rooms,
// nothing past the forest's edge), not crowded, a straight clear way there (at most 2 line checks)
function zcWanPick(z, T, w, bw) {
  const C = [];
  for (let i = 0; i < 6; i++) { const a = w.h + (Math.random() * 2 - 1) * (i < 4 ? 1 : 2.4), d = (6 + Math.random() * 8) * bw, x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d;
    if (x < 24 || y < 24 || x > WW - 24 || y > WH - 24 || fdBad(x, y) || zcBl(x, y)) continue;
    C.push({ x, y, s: Math.abs(zcAD(w.h, a)) + zcCount(x, y, bw * 3, -1, null, null, 12)[0] * .25 + Math.random() * .4 }) }
  C.sort((a, b) => a.s - b.s);
  for (const c of C.slice(0, 2)) if (zWide(z, c, T.r + 2)) { w.x = c.x; w.y = c.y; return 1 }
  return 0;
}
function zcWanWhy(z, w, bw) {
  if (ZCR.wan != 'on' || ZCR.cong != 'on') return 'off';
  if (z.hp < w.hp - 1e-9) return 'hit';
  if (z.un > 0) return 'stuck';
  if (w.t <= 0) return 'time';
  if (zcNearPl(z, ZCR.wrad * bw)) return 'player';
  const S_ = zcNStat(); if (S_.force) return S_.force;
  if (z.cwx) return 'cap';
  return null;
}
function zcWanStop(z, why) {
  const w = z.cwn; z.cwn = null; z.cwe = why; z.cwt = z.cws; z.cwx = 0; z.cgcd = Math.max(z.cgcd || 0, ZCR.ccd); z.tw = 0;   // tw: picks its player afresh (multiplayer)
  z.cxb = why == 'stuck' || why == 'off' ? null : { h: w.h, t: 0, d: Math.max(.05, ZCR.wacc), k: 9 };
  if (ZCN.f === ZCG.frame && ZCN.wan > 0) ZCN.wan--;
}
// a wanderer's heading this frame, or null when it has just stopped (the caller carries on with pursuit)
function zcWanA(z, T, dt, bw) {
  const w = z.cwn, why = zcWanWhy(z, w, bw); if (why) { zcWanStop(z, why); return null }
  w.t -= dt; w.nt -= dt; w.cl += dt; w.ck -= dt;
  if (w.ck <= 0) { w.ck = 1; if (!zWide(z, w, T.r + 2)) w.nt = 0 }                    // its way got blocked: somewhere else
  if (w.nt <= 0 || Math.hypot(w.x - z.x, w.y - z.y) < bw) {
    if (zcWanPick(z, T, w, bw)) { w.fail = 0; w.nt = ZCR.wimin + Math.random() * Math.max(0, ZCR.wimax - ZCR.wimin) }
    else if (++w.fail >= 3) { zcWanStop(z, 'route'); return null } else w.nt = .4 }
  const st = Math.atan2(w.y - z.y, w.x - z.x); let tg = st + Math.sin(w.ph + w.cl * w.fq) * w.amp; if (!zcNOk(z, T, tg)) tg = st;
  const mx = 1.6 * dt; w.h += Math.max(-mx, Math.min(mx, zcAD(w.h, tg)));             // turns at 1.6 rad/s at most, whatever the frame rate
  if (!zcNOk(z, T, w.h)) { w.h = st; w.nt = Math.min(w.nt, .2) }
  return w.h;
}
