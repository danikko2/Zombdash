//# dev/miniboss-panel.js — Mini-boss developer tools: Game Balance → Mini-bosses (built from the tables) and the Test Room's mini-boss panel
// Test mode only (S.dev), like the rest of Game Balance and the Test Room; nothing here shows in normal play.
// Game Balance rows say "(now)" when a change reaches bosses already out, "(respawn)" when it only reaches new ones.
// Test Room keys: M a mini-boss at the pointer (Shift+M: next variant) · N the panel · K clear mini-bosses · O overlays.

// ---------- Game Balance → Mini-bosses (called from balInit in dev/balance-editor.js) ----------
function mbBal(add) {
  const OO = [['off', 'Off (the old five)'], ['on', 'On (the new mini-bosses)']], g = 'mb';
  add('Mon', g, 'Switch', 'Boss waves use the new mini-bosses (test mode only until approved)', MBG, 'on', 0, 0, 0, OO);
  const s1 = 'When each tier comes';
  add('Ms2', g, s1, 'Free play: tier 2 from wave', MBG.sched, 't2', 10, 200, 10); add('Ms3', g, s1, 'Free play: tier 3 from wave', MBG.sched, 't3', 10, 300, 10);
  add('Msp', g, s1, 'Free play: two tier-3 bosses from wave', MBG.sched, 'pair', 10, 400, 10);
  add('Mc2', g, s1, 'Campaign (wave 10): tier 2 from map number', MBG.camp, 't2', 1, 30, 1); add('Mc3', g, s1, 'Campaign (wave 10): tier 3 from map number', MBG.camp, 't3', 1, 30, 1);
  for (const a in MBA) add('Mw' + a, g, s1, 'How often boss waves bring the ' + MBA[a].n + ' family (0 = never)', MBG.pool, a, 0, 10, 1);
  const s2 = 'Scaling (respawn)';
  ['1 player', '2 players', '3 players (each boss)', '4 players (each boss)'].forEach((n, i) => add('Mp' + (i + 1), g, s2, 'Health × with ' + n, MBG.pl, i, .1, 5, .05));
  add('Mx3', g, s2, 'Extra bosses with 3-4 players', MBG, 'extra34', 0, 3, 1);
  add('Mhh', g, s2, 'Health × on Hard', MBG, 'hard', .5, 5, .05); add('Mhd', g, s2, 'Damage × on Hard (now)', MBG, 'dmg', .5, 5, .05);
  add('Mgr', g, s2, 'Health × every 20 waves past the tier\'s first', MBG, 'grow', 1, 4, .05); add('Mgs', g, s2, 'Speed × every 20 waves past the tier\'s first', MBG, 'spGrow', 1, 2, .05);
  add('Mzd', g, s2, 'Damage boss attacks do to ordinary zombies × (now; 0 = none)', MBG, 'zdmg', 0, 5, .1);
  const s3 = 'Stagger each point of damage builds, by gun (now)';
  for (const k in MBG.stg) add('Mg' + k, g, s3, k == 'other' ? 'Other guns, fire and lightning' : k[0].toUpperCase() + k.slice(1), MBG.stg, k, 0, 6, .05);
  for (const a in MBE) { const E = MBE[a], s = 'Encounter: ' + (MBA[a] ? MBA[a].n : a) + ' family (next boss wave)';
    add('Me' + a + 'n', g, s, 'Bosses (before extras)', E, 'n', 1, 4, 1); add('Me' + a + 'p', g, s, 'Support horde: share of a normal wave (today .35)', E, 'pop', 0, 3, .05);
    add('Me' + a + 'a', g, s, 'Support alive at once, most (0 = the usual cap)', E, 'alive', 0, 300, 5); add('Me' + a + 'g', g, s, 'Seconds between support spawns ×', E, 'gap', .1, 5, .05);
    add('Me' + a + 'r', g, s, 'Reinforcements: every (seconds; 0 = none)', E.rein, 'every', 0, 60, 1); add('Me' + a + 'k', g, s, 'Reinforcements: zombies each time', E.rein, 'n', 0, 40, 1);
    add('Me' + a + 'm', g, s, 'Reinforcements: most in all', E.rein, 'max', 0, 400, 5);
    add('Me' + a + 'c', g, s, 'When the bosses die, support still waiting', E, 'cut', 0, 0, 0, [['0', 'Still comes'], ['1', 'Doesn\'t come']]) }
  for (const a in MBA) MBA[a].tiers.forEach((D, i) => {
    const s = D.n + ' (' + MBA[a].n + ' tier ' + (i + 1) + ')', id = 'M' + a + i, r = (k, lab, o, f, mn, mx, st) => add(id + k, g, s, lab, o, f, mn, mx, st);
    r('hp', 'Health at its first wave (respawn)', D, 'hp', 10, 2000, 5); r('sp', 'Walking speed (now)', D, 'sp', 5, 200, 1); r('v', 'Scrap (now)', D, 'v', 0, 2000, 10);
    r('tu', 'Turning speed, radians a second (now)', D, 'turn', .2, 8, .1); r('ar', 'Armour: share of body damage it stops (now)', D, 'armor', 0, .99, .01);
    r('sm', 'Stagger: meter size (now)', D.stg, 'max', 1, 1000, 1); r('sr', 'Stagger: meter drains a second (now)', D.stg, 'regen', 0, 100, .5);
    r('sd', 'Stagger: seconds unhit before it drains (now)', D.stg, 'delay', 0, 10, .1); r('sa', 'Stagger: meter × after each stagger (now)', D.stg, 'ramp', 1, 3, .05);
    r('sx', 'Stagger: meter × at most (now)', D.stg, 'rampMax', 1, 5, .05);
    r('vu', 'Kneeling: seconds the weak point is open (now)', D, 'vuln', .2, 15, .1); r('gu', 'Seconds to stand up (now)', D, 'getup', .1, 5, .1);
    if (D.guard) { r('ga', 'Forearm guard: front damage that raises it (now)', D.guard, 'trig', 1, 400, 1); r('gt', 'Forearm guard: seconds up', D.guard, 't', .2, 10, .1);
      r('gc', 'Forearm guard: cooldown seconds', D.guard, 'cd', 0, 30, .5); r('gm', 'Forearm guard: speed ×', D.guard, 'move', 0, 1, .05);
      r('gd', 'Forearm guard: front damage ×', D.guard, 'dmgK', 0, 1, .05); r('gs', 'Forearm guard: front stagger ×', D.guard, 'stgK', 0, 1, .05) }
    (D.wp || []).forEach((w, j) => { const k = 'w' + j, n = 'Weak point "' + w.id + '": ';
      r(k + 'h', n + 'damage to pop a spot (respawn)', w, 'hp', 1, 2000, 5); r(k + 'p', n + 'share of full health lost when a spot pops (now)', w, 'pop', 0, 1, .01);
      r(k + 'm', n + 'damage × each hit does to the boss (no armour) (now)', w, 'mult', 0, 10, .1); r(k + 'n', n + 'spots at first (respawn)', w, 'n', 1, 4, 1);
      r(k + 'g', n + 'spots that grow back once all are popped (now)', w, 'regrow', 1, 4, 1); r(k + 'r', n + 'spot radius px (now)', w, 'r', 2, 30, 1);
      r(k + 's', n + 'px between spots (now)', w, 'side', 0, 40, 1); r(k + 'f', n + 'hits count from this many degrees either side of straight behind (now)', w, 'from', 10, 180, 5) });
    for (const an in D.atk) { const A = D.atk[an], n = 'Attack "' + an + '": ';
      if (A.k == 'arc') { r('a' + an + 'r', n + 'reach px', A, 'reach', 10, 300, 1); r('a' + an + 'a', n + 'arc degrees', A, 'arc', 10, 360, 5) }
      if (A.k == 'wave') { r('a' + an + 'R', n + 'radius px', A, 'rad', 20, 600, 5); r('a' + an + 'v', n + 'speed px a second', A, 'spd', 20, 1500, 10); r('a' + an + 'b', n + 'ring thickness px', A, 'band', 4, 120, 2) }
      r('a' + an + 'w', n + 'wind-up seconds', A, 'wind', .1, 4, .05); r('a' + an + 'd', n + 'damage', A, 'dmg', 0, 10, 1); r('a' + an + 'z', n + 'damage to ordinary zombies', A, 'zd', 0, 100, 1);
      r('a' + an + 'e', n + 'recovery seconds', A, 'rec', 0, 4, .05); if (A.k != 'wave') r('a' + an + 'c', n + 'cooldown seconds', A, 'cd', 0, 20, .1) }
    r('pr', 'Damage a second to breakable props in its way (now)', D, 'prop', 0, 100, 1); r('ho', 'Stops walking this close to its target px (now)', D, 'hold', 0, 200, 1);
    r('sz', 'Size on screen: placeholder art × (now)', D.art, 'scale', 1, 4, .1); r('ht', 'Drawn height px (bars, draw order, weak point) (now)', D, 'h', 30, 250, 1);
    r('wr', 'Wall radius at its feet px (now)', D, 'r', 6, 80, 1); r('hr', 'Bullet hit radius round its middle px (respawn)', D, 'hr', 10, 120, 1);
    r('ft', 'Crowd footprint half-width px (now)', D, 'foot', 4, 60, 1); r('fy', 'Feet below its middle px (now)', D, 'fy', 0, 120, 1);
  });
}
{ const bo0 = balOpen; balOpen = function () { const r = bo0.apply(this, arguments);
  try { if (!S.dev || BALT != 'mb') return r; const b = ui.querySelector('.bbody'); if (!b || ui.querySelector('#mbnote')) return r;
    const d = document.createElement('p'); d.id = 'mbnote'; d.className = 'note'; d.style.cssText = 'text-align:left;margin:4px';
    d.textContent = 'The new mini-bosses (Juggernaut family). "(now)" rows reach bosses already out; "(respawn)" rows only new ones; rows without a mark are read at each attack. Try them in the TEST ROOM: M spawns one at the pointer, N opens the mini-boss panel (spawn, force states, overlays).';
    b.insertBefore(d, b.firstChild) } catch (e) {} return r } }

// ---------- Test Room: the mini-boss panel ----------
// TRMB: the panel's picks. v: variant (archetype, tier); n: how many; at: 'ptr' pointer / 'sp' a spawn point / 'ring' round the
// player; w: the wave they scale for; sup: the room's support spawning on/off (the room has no waves of its own)
const TRMB = { a: null, i: 0, n: 1, at: 'ptr', w: 10, sup: 0, left: 0, t: 0, el: null, open: 0 };
const trmbVars = () => { const L = []; for (const a in MBA) MBA[a].tiers.forEach((D, i) => L.push([a, i, D.n])); return L };
function trmbPick() { if (!TRMB.a || !MBA[TRMB.a]) TRMB.a = Object.keys(MBA)[0]; return MBA[TRMB.a].tiers[TRMB.i] }
function trmbSpawn(x, y) {
  const D = trmbPick(); if (!D) return []; const out = [], m = typeof msWorld == 'function' ? msWorld(P) : { x: P.x + 200, y: P.y };
  for (let k = 0; k < TRMB.n; k++) {
    let px = x, py = y;
    if (px == null) { if (TRMB.at == 'ring') { const a = Math.random() * 6.283; px = P.x + Math.cos(a) * 240; py = P.y + Math.sin(a) * 200 }
      else if (TRMB.at == 'sp') { const T0 = TRX; let z0 = null; TRX = null; try { z0 = spawnZ(D.t) } finally { TRX = T0 } if (z0) { zs.splice(zs.indexOf(z0), 1); px = z0.x; py = z0.y } else { px = m.x; py = m.y } }
      else { px = m.x + (k ? (k % 2 ? 1 : -1) * 70 * Math.ceil(k / 2) : 0); py = m.y } }
    const z = mbMake(D.t, px, py, { wave: TRMB.w }); if (TRS.frz) { z._spm = z.spm; z.spm = 0 } zs.push(z); out.push(z);
  }
  return out;
}
// the boss the force buttons act on: the one nearest the pointer (else all of them)
function trmbSel() { const L = zs.filter(z => z.mbo && z.hp > 0); if (!L.length) return []; if (TRMB.all) return L; const m = typeof msWorld == 'function' ? msWorld(P) : P;
  return [L.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]] }
function trmbClear(what) { if (what == 'boss') zs = zs.filter(z => !z.mbo); else if (what == 'zomb') zs = zs.filter(z => ZT[z.t].boss); MBDEAD = [] }
// a whole encounter in the room: the bosses the planned boss wave of wave TRMB.w would bring, and its support horde
// trickling in (support spawning on), with its reinforcements while a boss lives
function trmbEncounter() {
  const L = mbPlan(TRMB.w), A = MBA[L.a]; TRMB.a = L.a; TRMB.i = L.i; const n0 = TRMB.n; TRMB.n = L.n; trmbClear('boss'); const bz = trmbSpawn(); TRMB.n = n0;
  MBX = Object.assign(L, { bz, rt: (L.E.rein && L.E.rein.every) || 0, rn: 0, dead: 0, room: 1 });
  let nz = 20; try { nz = zWaveCount(TRMB.w) } catch (e) {} TRMB.left = Math.round(nz * (L.E.pop == null ? .35 : +L.E.pop)); TRMB.sup = 1; TRMB.t = 0; trmbDraw();
}
function trmbTick(dt) {
  const X = MBX; if (!TRX || !X || !X.room) return;
  const live = X.bz.some(z => z.hp > 0 && zs.includes(z)), R = X.E.rein || {};
  if (live && R.every > 0 && X.rn < (R.max || 0)) { X.rt -= dt; if (X.rt <= 0) { const k = Math.min(R.n || 0, R.max - X.rn); TRMB.left += k; X.rn += k; X.rt = R.every } }
  if (!live && X.bz.length && !X.dead) { X.dead = 1; if (+X.E.cut) TRMB.left = 0 }
  if (!TRMB.sup || TRMB.left <= 0) return; TRMB.t -= dt; if (TRMB.t > 0) return;
  if (X.E.alive > 0 && mbSupAlive() >= X.E.alive) { TRMB.t = .3; return }
  let t = X.E.mix ? mbMix(X.E.mix) : null; if (t == null) t = Math.random() < .75 ? 0 : 1;
  const a = Math.random() * 6.283; trAdd(t, P.x + Math.cos(a) * 300, P.y + Math.sin(a) * 260); TRMB.left--; TRMB.t = .6 * (X.E.gap == null ? 1 : +X.E.gap);
}
{ const u0 = upd; upd = function (dt) { try { if (TRX && mode == 'play') { trmbTick(dt); if (TRMB.open) trmbInfo() } } catch (e) {} return u0.apply(this, arguments) } }

// keys (capture, like the room's own)
function trmbKeys(e) {
  if (!TRX || mode != 'play') return 0; const k = (e.key || '').toLowerCase();
  if (k == 'm') { if (e.shiftKey) { const L = trmbVars(); let j = L.findIndex(v => v[0] == TRMB.a && v[1] == TRMB.i); j = (j + 1) % L.length; TRMB.a = L[j][0]; TRMB.i = L[j][1]; trmbDraw() } else trmbSpawn(); return 1 }
  if (k == 'n') { TRMB.open = TRMB.open ? 0 : 1; trmbDraw(); return 1 }
  if (k == 'k') { trmbClear('boss'); return 1 }
  if (k == 'o') { MBDBG.on = MBDBG.on ? 0 : 1; trmbDraw(); return 1 }
  return 0;
}
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const t = e.target && e.target.tagName; if (t == 'INPUT' || t == 'TEXTAREA' || e.repeat) return; if (trmbKeys(e) && e.preventDefault) { e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);

// the panel (a small HTML box at the right; N opens and closes it)
function trmbDo(c, v) {
  const sel = () => trmbSel();
  if (c == 'var') { const [a, i] = v.split(':'); TRMB.a = a; TRMB.i = +i }
  else if (c == 'n') TRMB.n = +v; else if (c == 'at') TRMB.at = v; else if (c == 'w') TRMB.w = +v;
  else if (c == 'spawn') trmbSpawn(); else if (c == 'enc') trmbEncounter();
  else if (c == 'clr') trmbClear(v); else if (c == 'reset') { trmbClear('boss'); trmbClear('zomb'); MBX = null; TRMB.left = 0; TRMB.sup = 0 }
  else if (c == 'sup') TRMB.sup = TRMB.sup ? 0 : 1; else if (c == 'all') TRMB.all = TRMB.all ? 0 : 1;
  else if (c == 'f') { for (const z of sel()) mbForce(z, v) }
  else if (c == 'dbg') { if (v == 'on') MBDBG.on = MBDBG.on ? 0 : 1; else MBDBG[v] = MBDBG[v] ? 0 : 1 }
  else if (c == 'bal') { pauseMenu(); balOpen('mb'); return }
  else if (c == 'close') TRMB.open = 0;
  trmbDraw();
}
function trmbDraw() {
  if (typeof document == 'undefined' || !document.createElement) return;
  if (!TRMB.el) { const d = TRMB.el = document.createElement('div'); d.id = 'trmb';
    d.style.cssText = 'position:fixed;right:8px;top:60px;z-index:60;background:#000c;color:#eee;font:12px monospace;padding:6px 8px;border-radius:5px;max-width:300px;max-height:80vh;overflow:auto;line-height:1.5';
    const stop = e => { e.stopPropagation && e.stopPropagation() }; for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) d.addEventListener && d.addEventListener(ev, stop);
    d.addEventListener && d.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-c]'); if (b) trmbDo(b.dataset.c, b.dataset.v) });
    (document.body && document.body.appendChild) && document.body.appendChild(d) }
  const d = TRMB.el; if (!TRX || !TRMB.open) { d.style.display = 'none'; return } d.style.display = 'block';
  const B = (c, v, t, on) => `<button data-c="${c}" data-v="${v}" style="margin:1px;padding:1px 5px;font:11px monospace;background:${on ? '#3a6a30' : '#222'};color:#eee;border:1px solid #555;border-radius:3px">${t}</button>`;
  const D = trmbPick();
  d.innerHTML = `<b>MINI-BOSS PANEL</b> ${B('close', '', '×')}<br>` +
    trmbVars().map(v => B('var', v[0] + ':' + v[1], v[2], v[0] == TRMB.a && v[1] == TRMB.i)).join('') + '<br>' +
    'How many ' + [1, 2, 3, 4].map(n => B('n', n, n, TRMB.n == n)).join('') + '<br>' +
    'Where ' + [['ptr', 'pointer'], ['sp', 'spawn point'], ['ring', 'round you']].map(o => B('at', o[0], o[1], TRMB.at == o[0])).join('') + '<br>' +
    'Scale for wave ' + [10, 30, 50, 70].map(w => B('w', w, w, TRMB.w == w)).join('') + '<br>' +
    B('spawn', '', 'SPAWN ' + (D ? D.n.toUpperCase() : '')) + B('enc', '', 'RUN ENCOUNTER') + B('sup', '', 'support spawning ' + (TRMB.sup ? 'ON' : 'off'), TRMB.sup) + '<br>' +
    B('clr', 'boss', 'clear mini-bosses') + B('clr', 'zomb', 'clear zombies') + B('reset', '', 'reset encounter') + '<br>' +
    '<b>Force</b> (' + B('all', '', TRMB.all ? 'all bosses' : 'nearest the pointer', TRMB.all) + ')<br>' +
    [['stagger', 'fill stagger'], ['kneel', 'kneel'], ['attack', 'attack'], ['quake', 'shockwave'], ['recover', 'recover'], ['stun', 'stun'], ['guard', 'guard'], ['expose', 'weak point open'], ['breakwp', 'pop weak point'], ['rage', 'rage'], ['regen', 'regenerate']].map(o => B('f', o[0], o[1])).join('') + '<br>' +
    '<b>Overlays</b> ' + B('dbg', 'on', MBDBG.on ? 'ON' : 'off', MBDBG.on) + ['box', 'wp', 'rng', 'st', 'path', 'pop'].map(k => B('dbg', k, k, MBDBG[k])).join('') + '<br>' +
    B('bal', '', 'GAME BALANCE → MINI-BOSSES') + '<div id=trmbi style="margin-top:4px;white-space:pre;color:#ccc"></div>' +
    '<div style="color:#999;margin-top:4px">M spawn · Shift+M next · N panel · K clear · O overlays</div>';
  trmbInfo();
}
function trmbInfo() {
  const el = typeof document != 'undefined' && document.getElementById && document.getElementById('trmbi'); if (!el || !TRMB.open) return;
  const L = zs.filter(z => z.mbo && z.hp > 0).slice(0, 4).map(z => { const M = z.mbo; return M.D.n + ' ' + M.st + ' hp ' + Math.ceil(z.hp) + '/' + Math.ceil(z.mh) + ' stg ' + M.stg.toFixed(0) + '/' + mbStgMax(z).toFixed(0) + Object.keys(M.wp).map(k => ' ' + k + ' ' + (M.wp[k].s.map(p => Math.ceil(p.hp)).join('+') || 'popped')).join('') });
  const t = (L.join('\n') || 'no mini-bosses') + (MBX && MBX.room ? '\nencounter: support waiting ' + TRMB.left + ', alive ' + mbSupAlive() : '');
  if (el.textContent != t) el.textContent = t;
}
// the panel closes with the room
{ const e0 = trEnd; trEnd = function () { const r = e0.apply(this, arguments); TRMB.open = 0; MBX = null; MBDEAD = []; try { trmbDraw() } catch (e) {} return r } }
