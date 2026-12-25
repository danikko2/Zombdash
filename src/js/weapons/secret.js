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
// arsIs: one of the four. arsK: does it shoot like one ('rail', 'mace', 'cold', 'arc', or '')? A weapon made from one of them in the
// Weapon Editor and added to the game (weapons/weapon-custom.js, WXNEW) shoots like it but is an ordinary weapon with a price.
const arsIs = i => i < WXBASE && !!(WP[i] && WP[i].sg);
const arsK = i => WP[i] && WP[i].sg || '';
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
// what the stores say while something waits there: its name, and what brings it back
const arsWaits = (p, cls) => { const L = p && p.arsW || []; return L.length ? `<div class="${cls} arsw"><span><b>${L.map(w => wN(p.ci || 0, w[0])).join(', ')}</b> ${L.length > 1 ? 'wait' : 'waits'} here for you. Sell a gun and it is back in your hands, free.</span></div>` : '' };

// ---------- a gun that needs no ammunition (WP na) ----------
const arsNa = i => !!(WP[i] && WP[i].na);
{ const f0 = amRes; amRes = function (p, i) { return arsNa(i) ? Infinity : f0.apply(this, arguments) } }
{ const f0 = amTxt; amTxt = function (p, i) { return arsNa(i) ? (arsAway(p) ? 'MAILED' : '∞') : f0.apply(this, arguments) } }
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
{ const f0 = shStats; shStats = function (i) { const r = f0.apply(this, arguments); if (!arsK(i)) return r; const N = ARSN, k = WP[i].sg, d = WP[i].d;
  return Object.assign(r, k == 'rail' ? { dmg: d + ' each', ds: 5, rate: 'Charges up', rs: 1, mag: '1 round', ms: 1 }
    : k == 'mace' ? { dmg: d + ', twice', ds: 4, rate: 'As you catch', rs: 2, mag: 'Comes back', ms: 5 }
    : k == 'cold' ? { dmg: 'Freezes', ds: 2, rate: 'Steady breath', rs: 5, mag: MAG[i] + ' breaths', ms: 4 }
    : { dmg: Math.round(d / WP[i].r) + ' a second', ds: 4, rate: 'Steady arc', rs: 5, mag: MAG[i] + ' sparks', ms: 4 }) } }
// their styles (kept here: nothing else uses them)
function arsCss() { try { if (typeof document == 'undefined' || document.getElementById('arscss') || !document.head) return; const st = document.createElement('style'); st.id = 'arscss';
  st.textContent = `.arsl .arss{display:flex;gap:4px;flex:none;align-items:center;margin-top:2px}.arsl{border-color:rgba(232,194,90,.35)}.arsl b{color:#e8c25a}.nx .arsg .bpg.lk{opacity:1}.nx .bpg.lk canvas.arsk,.nx .log canvas.arsk{opacity:1}.arsg .bpg small{white-space:normal;text-align:left}.arsc b,.arsg .bpg.lk b{color:#8FA191;letter-spacing:.12em}.shdt.arslg{font-size:42px}.short .shdt.arslg,.pt .shdt.arslg{font-size:28px}.arsw{border-color:rgba(143,203,102,.45)}.arsw b{color:#cfe8b0;display:inline}`; document.head.appendChild(st) } catch (e) {} }
{ const s0 = show; show = function () { arsCss(); return s0.apply(this, arguments) } }

// ---------- the numbers (Game Balance → Secret guns; damage, magazine and price are with the other guns) ----------
const ARSN = {
  find: { T: 4.2, inv: 2.5, mags: 4 },
  rail: { ch: .7, cm: .6, walk: .55, len: 1700, w: 13, ap: .6, air: 60, airk: 640, mr: 96, mk: 760, push: 900, kick: 15, after: .34, hole: 4.5, thru: 84, walls: 3, help: 6 },
  mace: { len: 420, v: 640, vb: 780, acc: 1900, r: 15, run: 1.28, sr: 60, sa: 160, sd: 26, sT: .42, sk: 1250, kb: 520, wind: .1, gap: .2, win: .2, late: .1, bo: .34, sv: .09, dn: .25, max: 4, help: 9 },
  cold: { R: 188, hw: 30, fz: .42, fzH: .4, fzB: 2.2, dB: 2.5, T: 4, crk: .7, hold: .6, warm: .3, sl: .7, slB: .42, slS: .22, brT: 5, brA: .2, brD: 1.25, spR: 80, spC: .5, spF: .7, spD: 12, frT: 5.5, frS: .72 },
  arc: { R: 270, hw: 24, J: 118, n0: 2, n1: 9, grow: .42, fall: .9, slow: .5, heat: 3.6, cool: 2.2, wait: .3, dead: 4, bR: 165, bD: 30, bK: 1300 }
};
// what each number is, in plain words: [key, label, least, most, step]
const ARSNL = {
  find: ['Finding one', [['T', 'The moment on the screen (s)', 0, 12, .1], ['inv', 'Nothing hurts him meanwhile (s)', 0, 10, .1], ['mags', 'Spare magazines that come with it', 0, 20, 1]]],
  rail: ['Final Notice', [['ch', 'Charging up (s)', .1, 4, .05], ['cm', 'Let go past this share of it: it still fires', 0, 1, .05], ['walk', 'Walking speed while charging (x)', .1, 1, .05], ['len', 'How far the line goes (px)', 200, 4000, 50], ['w', 'Half its width (px)', 1, 60, 1], ['ap', 'Share of a mini-boss\'s armour it ignores', 0, 1, .05], ['push', 'Push on who survives it', 0, 3000, 50], ['air', 'The wave of air reaches (px beside the line)', 0, 200, 2], ['airk', 'Push of the wave of air', 0, 3000, 20], ['mr', 'The blast at the muzzle reaches (px round the shooter)', 0, 300, 4], ['mk', 'Push of the blast at the muzzle', 0, 3000, 20], ['kick', 'The shooter is pushed back (px)', 0, 80, 1], ['after', 'Recoil before the reload begins (s)', 0, 2, .02], ['hole', 'The hole in the wall glows (s)', 0, 20, .5], ['thru', 'Goes through furniture up to this thick (px)', 0, 600, 4], ['walls', 'Walls it goes through where walls break', 0, 12, 1], ['help', 'Aim help without a mouse (degrees)', 0, 45, 1]]],
  mace: ['Return to Sender', [['len', 'Flies out this far (px)', 80, 1200, 10], ['v', 'Speed going out (px/s)', 100, 2000, 20], ['vb', 'Speed coming back (px/s)', 100, 2400, 20], ['acc', 'How fast it picks up speed coming back', 200, 8000, 100], ['r', 'Its size (px)', 4, 60, 1], ['kb', 'Push on who it hits', 0, 3000, 20], ['win', 'Catching: a press this long before it arrives (s)', .02, 1, .01], ['late', 'Catching: or this long after (s)', 0, .5, .01], ['dn', 'Every catch: damage + this share', 0, 2, .05], ['sv', 'Every catch: speed + this share', 0, 1, .01], ['max', 'Catches in a row that count', 0, 20, 1], ['gap', 'Pause after a plain catch (s)', 0, 2, .05], ['bo', 'Springs up off a boss for (s)', 0, 2, .02], ['wind', 'Wind-up before a throw or a swing (s)', 0, 1, .02], ['run', 'Running speed while it is away (x)', 1, 2.5, .02], ['sr', 'Swing: reach (px)', 20, 200, 2], ['sa', 'Swing: arc (degrees)', 30, 360, 5], ['sd', 'Swing: damage', 0, 200, 1], ['sT', 'Swing: seconds for one', .1, 2, .02], ['sk', 'Swing: push', 0, 4000, 50], ['help', 'Aim help without a mouse (degrees)', 0, 45, 1]]],
  cold: ['Cold Case', [['R', 'Reach of the breath (px)', 40, 600, 2], ['hw', 'Half its width (degrees)', 4, 80, 1], ['fz', 'Seconds until a Walker of wave 1 is ice', .1, 6, .02], ['fzH', 'More health takes longer (0 not at all, 1 as much as the health)', 0, 1, .05], ['T', 'Seconds they stay ice', .5, 20, .1], ['crk', 'Blowing on: seconds until a figure breaks by itself', .1, 6, .05], ['hold', 'Cold stays this long before it wears off (s)', 0, 5, .05], ['warm', 'How fast it wears off (share a second)', 0, 3, .05], ['sl', 'Slower when cold through (share)', 0, 1, .02], ['spR', 'Splinters reach (px)', 0, 300, 2], ['spC', 'Splinters: cold they bring (share)', 0, 1, .05], ['spD', 'Splinters: damage', 0, 100, 1], ['spF', 'Splinters: from link to link of a chain (x)', 0, 1, .05], ['fzB', 'Mini-bosses: seconds until the armour is brittle', .2, 12, .1], ['brT', 'Mini-bosses: brittle for (s)', 0, 30, .5], ['brA', 'Mini-bosses: armour left meanwhile (x)', 0, 1, .05], ['brD', 'Mini-bosses: every hit hurts more meanwhile (x)', 1, 4, .05], ['dB', 'Who cannot freeze: damage of the breath (x)', 0, 20, .1], ['slB', 'Mini-bosses: slower when cold through (share)', 0, 1, .02], ['slS', 'Survivor bosses: slower when cold through (share)', 0, 1, .02], ['frT', 'Frost on the floor stays (s)', 0, 30, .5], ['frS', 'Zombies\' speed on it (x)', .1, 1, .02]]],
  arc: ['Power Trip', [['R', 'Reach of the first jump (px)', 60, 800, 5], ['hw', 'Half the width it looks for the first one (degrees)', 4, 90, 1], ['J', 'Reach of the next jumps (px)', 20, 400, 2], ['n0', 'Zombies at first', 1, 20, 1], ['n1', 'Zombies at most', 1, 40, 1], ['grow', 'One more every (s)', .05, 5, .05], ['fall', 'Damage from one to the next (x)', .3, 1, .02], ['slow', 'Speed of who is in it (x)', .1, 1, .05], ['heat', 'Seconds until it bursts', .5, 20, .1], ['cool', 'Seconds to cool down', .2, 20, .1], ['wait', 'Pause before it starts to cool (s)', 0, 3, .05], ['dead', 'Burst: the gun is dead for (s)', 0, 20, .1], ['bR', 'Burst: reach (px)', 20, 600, 5], ['bD', 'Burst: damage', 0, 300, 1], ['bK', 'Burst: push', 0, 4000, 50]]]
};
function arsBal() {
  if (typeof BALG == 'undefined' || BALG.some(g => g[0] == 'ars')) return; BALG.splice(1, 0, ['ars', 'Secret guns']);   // (its place among the groups: dev/balance-views.js, BALGRP)
  for (const k in ARSNL) for (const [f, lab, mn, mx, st] of ARSNL[k][1]) { const e = { id: 'AR' + k[0] + f, k: 'AR' + k[0] + f, g: 'ars', sub: ARSNL[k][0], lab, o: ARSN[k], f, mn, mx, st }; BALR.push(e); BALM[e.id] = e; BALD[e.id] = ARSN[k][f]; BALO['ars|' + e.sub + '|' + lab] = e.id }
  for (const i of ARSG) { const n = WP[i].n, sub = n, add = (id, lab, o, f, mn, mx, st) => { const e = { id, k: id, g: 'ars', sub, lab, o, f, mn, mx, st }; BALR.push(e); BALM[id] = e; BALD[id] = o[f]; BALO['ars|' + sub + '|' + lab] = id };
    if (!arsNa(i)) { add('ARl' + i, 'Reload (s)', RLT, i, .2, 10, .1); if (WP[i].apr) add('ARa' + i, AMI[AMT[i]].n + ' for each round', WP[i], 'apr', 1, 20, 1); if (WP[i].rpu) add('ARu' + i, 'Rounds from each rocket', WP[i], 'rpu', 2, 200, 1) }
    if (WP[i].sg == 'cold' || WP[i].sg == 'arc') add('ARr' + i, 'Seconds a round lasts', WP[i], 'r', .02, 1, .01) }
}
{ const b0 = balInit; balInit = function () { const r = b0.apply(this, arguments); try { arsBal() } catch (e) {} return r } }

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
const arsTrOk = i => { if (!arsIs(i) || S.dev || typeof TRX == 'undefined' || !TRX || !TRX.ws) return true; if (TRX.ws.lock && TRX.ws.gun === i) return true; try { const real = JSON.parse(TRX.ac || '{}'); return Array.isArray(real.bp) && real.bp.includes(i) } catch (e) { return false } };
{ const f0 = trArm; trArm = function () { const r = f0.apply(this, arguments); if (typeof TRX != 'undefined' && TRX && TRX.ws) for (const p of PL) { p.own = p.own.filter(arsTrOk); if (!arsTrOk(p.cur)) p.cur = p.own[0] } return r } }
