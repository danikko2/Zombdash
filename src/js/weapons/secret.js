//# weapons/secret.js — the four guns one finds in the secret base and nowhere else: finding, keeping, what the lists say (Dec 25, 2026)
// ---------- the secret guns ----------
// The owner (Dec 24, 2026): "Some other dead ends could have weapons that could only be found there and unlocked once found but
// make them very heavily guarded." Four guns, WP rows 19 to 22, marked with WP sg:
//   19 Final Notice ('rail')      a rail cannon: hold to charge, let go: a line through everybody     Iron Throat, the armory
//   20 Return to Sender ('mace')  a golden mace one throws and that comes back                        Iron Throat, the General's trophy room
//   21 Cold Case ('cold')         a freezing cannon: ice figures that break and chill the next        Day Zero, the cold store
//   22 Power Trip ('arc')         lightning that jumps from one to the next, more the longer, until it bursts   Day Zero, the reactor's workshop
// How they shoot: weapons/secret-2.js; how they look: weapons/secret-3.js.
//   arsFound(p, gun)   the raid's cases call this: player p has it now, in his hands, and for good (everybody at the table does)
//   arsHid(A, i)       is gun i a secret one that account A has not found? (the lists then show a dark shape and ???)
// Found guns are kept like bought blueprints (A.bp, crafting/blueprints.js), so saves, account codes and online saves carry
// them without a field of their own, and older ones load as they are. bpTier() puts them in a tier no section has: nothing
// that gives a section's guns away (a section done, old accounts, buying, the Weapon Editor's tier) can reach them; only
// arsFound does, and the test switch that unlocks everything.

const ARST = 99;                                             // their tier: no campaign section, no price, no bench level opens it
const arsIs = i => !!(WP[i] && WP[i].sg);
const ARSG = WP.map((_, i) => i).filter(arsIs);
const arsHid = (A, i) => arsIs(i) && !bpHas(A, i);
const arsLeft = A => ARSG.filter(i => arsHid(A, i)).length;   // how many this account has still to find
// where each is found and what it is, for the lists once it is found
const ARSW = {
  19: { at: 'Iron Throat', d: 'Hold to charge, let go. Goes through everybody.' },
  20: { at: 'Iron Throat', d: 'Throw it. It comes back. Catch it with the button and it flies harder.' },
  21: { at: 'Day Zero', d: 'Turns them to ice. The next hit breaks them.' },
  22: { at: 'Day Zero', d: 'Jumps from one to the next. Let go before it bursts.' }
};
const ARSQ = 'somewhere in the secret base';
{ const t0 = bpTier; bpTier = function (i) { return arsIs(i) ? ARST : t0.apply(this, arguments) } }
{ const n0 = bpTn; bpTn = function (t) { return t == ARST ? 'The secret base' : n0.apply(this, arguments) } }

// ---------- found: in his hands now, for good on the account ----------
// Full slots: the found gun takes the slot of the gun in his hands (never the starting gun, which is what one falls back on:
// then the cheapest of the others). The old one is not lost: it waits at the workbench (p.arsW) and is back in his slots by
// itself, free, as soon as he stands at a bench with a slot to spare (arsBench). Returns {gun, fresh: accounts that did not
// have it yet, out: the gun that had to make room, or -1}; null when it is none of the four.
function arsFound(p, gun, o) {
  if (!p || !arsIs(gun)) return null; o = o || {};
  const R = { gun, fresh: 0, out: -1 }, L = new Set(); for (const q of PL && PL.length ? PL : [p]) { const A = bpInit(bpAcc(q.ac)); if (A) L.add(A) } { const A = bpInit(bpAcc(p.ac)); if (A) L.add(A) }
  for (const A of L) if (!A.bp.includes(gun)) { A.bp.push(gun); R.fresh++ }
  amFix(p); if (!p.own.includes(gun)) {
    if (p.own.length < INV) p.own.push(gun);
    else { let k = p.own.indexOf(p.cur); if (k < 0 || amSt(p, p.own[k])) { k = -1; p.own.forEach((g, j) => { if (!amSt(p, g) && (k < 0 || WP[g].cost < WP[p.own[k]].cost)) k = j }) } if (k < 0) k = p.own.length - 1;
      const g = R.out = p.own[k]; (p.arsW = p.arsW || []).push([g, p.paid && p.paid[g]]); amGive(p, g, p.mg[g] || 0); p.mg[g] = 0; p.own[k] = gun } }
  if (p.arsW) p.arsW = p.arsW.filter(w => w[0] !== gun);
  p.paid = p.paid || {}; if (p.paid[gun] == null) p.paid[gun] = pc(WP[gun].cost, p);
  p.cur = gun; p.rl = 0; if (p.cds) p.cds[gun] = .4; p.mg[gun] = AMG(gun, p.ci || 0); amGive(p, gun, AMG(gun, p.ci || 0) * ARSN.find.mags);
  p.inv = Math.max(p.inv > 1e8 ? 0 : p.inv || 0, ARSN.find.inv);
  for (const q of PL || []) if (q.nt !== undefined || q === p) (q.nt = q.nt || []).push((q === p ? 'Found' : 'P' + ((p.pi || 0) + 1) + ' found') + ': ' + WP[gun].n + ' (yours for good)');
  if (!o.quiet) { ARSM = { p, gun, t: 0, T: ARSN.find.T, out: R.out, fresh: R.fresh }; sfx('arsfind') }
  if (R.fresh) { try { sv() } catch (e) {} } return R;
}
// at a bench: whatever waits there goes back into free slots (called when a store opens and after every purchase or sale)
function arsBench(p) {
  const L = p && p.arsW; if (!L || !L.length) return 0; let n = 0; amFix(p);
  while (L.length && p.own.length < INV) { const [g, c] = L.shift(); if (!WP[g] || p.own.includes(g)) continue; p.own.push(g); if (c != null) p.paid[g] = c; const k = Math.min(AMG(g, p.ci || 0), amRes(p, g)); if (k > 0) { amTake(p, g, k); p.mg[g] = k } n++ }
  if (n) sfx('buy', null, null, .7); return n;
}
{ const s0 = shopNX; shopNX = function () { arsBench(P); return s0.apply(this, arguments) } }
{ const m0 = msPanel; msPanel = function (p) { arsBench(p); return m0.apply(this, arguments) } }
// what the store says under the loadout while something waits
const arsWaits = p => p && p.arsW && p.arsW.length ? p.arsW.map(w => wN(p.ci || 0, w[0])).join(', ') : '';

// ---------- a gun that needs no ammunition (WP na) ----------
const arsNa = i => !!(WP[i] && WP[i].na);
{ const f0 = amRes; amRes = function (p, i) { return arsNa(i) ? Infinity : f0.apply(this, arguments) } }
{ const f0 = amTxt; amTxt = function (p, i) { return arsNa(i) ? '∞' : f0.apply(this, arguments) } }
{ const f0 = amTake; amTake = function (p, i) { return arsNa(i) ? undefined : f0.apply(this, arguments) } }
{ const f0 = amGive; amGive = function (p, i) { return arsNa(i) ? undefined : f0.apply(this, arguments) } }

// ---------- what the lists say ----------
// a dark shape in place of the picture (painted by secret-3.js), and the words that go with it
const arsPic = (i, w, h, cls) => `<canvas class="gn arsk ${cls || ''}" data-ars=${i} data-w=${w} data-h=${h} style="width:${w}px;height:${h}px"></canvas>`;
const arsN = (A, ci, i) => arsHid(A, i) ? '???' : wN(ci, i);
// the store: the ones still to be found, one line under the list (they are for sale only once found)
function arsShop(p) { const L = ARSG.filter(i => arsHid(p.ac, i)); if (!L.length) return ''; return `<div class="shbpl arsl"><span class=arss>${L.map(i => arsPic(i, 54, 22)).join('')}</span><span><b>???</b>${L.length} more ${L.length > 1 ? 'guns' : 'gun'} · ${ARSQ}</span></div>` }
// the blueprints page: a group of its own after the campaign's sections, and the box for a picked one that is not found yet
function arsGroup(A, ci, un, on) {
  const has = i => un || A.bp.includes(i), n = ARSG.filter(has).length;
  return `<div class="bptr arsg" style="--tc:#e8c25a"><div class=bpth><b>THE SECRET BASE</b><span>found, never sold</span><em>${n} / ${ARSG.length} FOUND</em></div><div class=bpgs>${ARSG.map(i => has(i)
    ? `<button data-q=1 class="bpg ow${on == i ? ' on' : ''}" onclick="bpPick(${i})" aria-label="${edEsc(WP[i].n)}">${gunPic(i, ci, 96, 34)}<b>${wN(ci, i)}</b><small>${nxi('check', 13)}YOURS FOR GOOD</small></button>`
    : `<button data-q=1 class="bpg lk${on == i ? ' on' : ''}" onclick="bpPick(${i})" aria-label="Not found yet">${arsPic(i, 96, 34)}<b>???</b><small>${ARSQ}</small></button>`).join('')}</div></div>`;
}
const arsBox = i => `<div class=bpd><div class=bpdp>${arsPic(i, 230, 70, 'big')}</div><div class=bpdi><span class=cwk>THE SECRET BASE</span><b class=bpdt>???</b><span class=bpds>Nobody sells it and nobody can build it.</span><span class=bpds>It lies ${ARSQ}, and somebody guards it.</span></div><div class=bpda><span class=bpok style="opacity:.75">${nxi('lock', 18)}NOT FOUND YET</span><small>Hold it once and it is yours for good, at every workbench.</small></div></div>`;
// the armory: one not found yet shows no name, no level and no camos
const arsCard = (i, on) => `<button data-q=1 class="log arsc${on ? ' on' : ''}" onclick="armory(${i})" aria-label="Not found yet">${arsPic(i, 104, 38)}<b>???</b><span class=lolv>${nxi('lock', 12)}</span><i class=hxb><em style="width:0%"></em></i></button>`;
const arsPage = i => `<section class="hpan lod"><div class=hdh><div><span class=cwk>NOT FOUND YET</span><b class=hdt>???</b></div></div><div class=lomid><div class=lopk><div>${nxi('lock', 14)}<b></b><span>${ARSQ.charAt(0).toUpperCase() + ARSQ.slice(1)}</span></div></div><div class=lobig>${arsPic(i, 300, 96, 'big')}</div></div><p class=lon>Nobody sells it. Somebody guards it. Hold it once and it is yours for good.</p></section>`;
// the Workshop (weapon and sprite editors, the open test area): not found, not there; in test mode everything is
const arsEd = i => !arsIs(i) || !!S.dev || bpHas(S.ac, i);
// what the bars of the store say of them
{ const f0 = shStats; shStats = function (i) { const r = f0.apply(this, arguments); if (!arsIs(i)) return r; const N = ARSN, k = WP[i].sg, d = WP[i].d;
  return Object.assign(r, k == 'rail' ? { dmg: d + ' to everybody', ds: 5, rate: 'One slow shot', rs: 1, mag: '1 shot', ms: 1 }
    : k == 'mace' ? { dmg: d + ' there, ' + d + ' back', ds: 4, rate: 'As fast as you catch', rs: 2, mag: 'Comes back', ms: 5 }
    : k == 'cold' ? { dmg: 'Freezes', ds: 2, rate: 'Steady breath', rs: 5, mag: MAG[i] + ' breaths', ms: 4 }
    : { dmg: d * 10 + ' a second each', ds: 4, rate: 'Steady arc', rs: 5, mag: MAG[i] + ' sparks', ms: 4 }) } }
// their styles (kept here: nothing else uses them)
function arsCss() { try { if (typeof document == 'undefined' || document.getElementById('arscss') || !document.head) return; const st = document.createElement('style'); st.id = 'arscss';
  st.textContent = `.arsl .arss{display:flex;gap:4px;flex:none;align-items:center;margin-top:2px}.arsl{border-color:rgba(232,194,90,.35)}.arsl b{color:#e8c25a}.nx .arsg .bpg.lk{opacity:1}.nx .bpg.lk canvas.arsk,.nx .log canvas.arsk{opacity:1}.arsg .bpg small{white-space:normal;text-align:left}.arsc b,.arsg .bpg.lk b{color:#8FA191;letter-spacing:.12em}`; document.head.appendChild(st) } catch (e) {} }
{ const s0 = show; show = function () { arsCss(); return s0.apply(this, arguments) } }

// ---------- the numbers (Game Balance → Secret guns; damage, magazine and price are with the other guns) ----------
const ARSN = {
  find: { T: 4.2, inv: 2.5, mags: 4 }
};

// ---------- the moment on the screen: what it is, its picture, YOURS FOR GOOD ----------
let ARSM = null;
function arsMom(dt) { if (ARSM && (ARSM.t += dt) >= ARSM.T) ARSM = null }
{ const u0 = upd; upd = function (dt) { arsMom(dt || 0); return u0.apply(this, arguments) } }
{ const s0 = start; start = function () { ARSM = null; return s0.apply(this, arguments) } }
function arsHud() {
  const M = ARSM; if (!M || mode != 'play' || !P || !X.fillRect) return; const me = P === M.p, t = M.t, PX = '"Press Start 2P", ui-monospace, monospace', F = 'VT323, ui-monospace, monospace';
  const a = Math.min(1, t / .25, (M.T - t) / .5); if (a <= 0) return; X.save(); X.globalAlpha = a; X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  if (!me) { X.font = '20px ' + F; X.lineWidth = 5; X.strokeStyle = '#070a08'; const s = 'P' + ((M.p.pi || 0) + 1) + ' found the ' + WP[M.gun].n + '. Yours too, for good.'; X.strokeText(s, W / 2, H * .24); X.fillStyle = '#ffdf8a'; X.fillText(s, W / 2, H * .24); X.restore(); return }
  const sm = W < 560 || H < 480, bw = Math.min(W - 24, sm ? 330 : 520), bh = sm ? 138 : 210, x = Math.round((W - bw) / 2), y = Math.round(H < 480 ? H - bh - 22 : H * .13), nm = WP[M.gun].n.toUpperCase();
  X.fillStyle = 'rgba(7,10,8,.82)'; X.fillRect(x, y, bw, bh); X.fillStyle = '#e8c25a'; X.fillRect(x, y, bw, 2); X.fillRect(x, y + bh - 2, bw, 2);
  X.save(); X.beginPath(); X.rect(x, y + 2, bw, bh - 4); X.clip(); arsShine(x + bw / 2, y + bh * .4, bw, bh, t); X.restore();
  arsBig(M.gun, x + bw / 2, y + bh * .4, bw - 60, bh * .5, t);
  X.font = (sm ? 13 : 20) + 'px ' + PX; X.lineWidth = 6; X.strokeStyle = '#070a08'; X.strokeText(nm, W / 2, y + bh * .8); X.fillStyle = '#ffdf8a'; X.fillText(nm, W / 2, y + bh * .8);
  X.font = (sm ? 18 : 24) + 'px ' + F; X.fillStyle = '#e9f1e2'; X.fillText('YOURS FOR GOOD', W / 2, y + bh * .8 + (sm ? 19 : 27));
  if (M.out >= 0) { X.font = (sm ? 16 : 19) + 'px ' + F; X.lineWidth = 4; const s = 'Your ' + wN(P.ci || 0, M.out) + ' waits at the workbench.'; X.strokeText(s, W / 2, y + bh + (sm ? 17 : 22)); X.fillStyle = '#c3d0c4'; X.fillText(s, W / 2, y + bh + (sm ? 17 : 22)) }
  X.restore();
}
{ const h0 = hud; hud = function () { const r = h0.apply(this, arguments); try { arsHud() } catch (e) { X.globalAlpha = 1 } return r } }

// ---------- the open test area of the Workshop: a gun not found is not in it (the owner's test room has them all) ----------
{ const f0 = trArm; trArm = function () { const r = f0.apply(this, arguments); if (typeof TRX != 'undefined' && TRX && TRX.ws && !S.dev) { const real = JSON.parse(TRX.ac || '{}'), ok = i => !arsIs(i) || (Array.isArray(real.bp) && real.bp.includes(i)); for (const p of PL) { p.own = p.own.filter(ok); if (!ok(p.cur)) p.cur = p.own[0] } } return r } }
