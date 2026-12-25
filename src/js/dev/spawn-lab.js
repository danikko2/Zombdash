//# dev/spawn-lab.js — Phase C test tools (test mode): the Spawning Lab (start any campaign level or wave with chosen systems, next boss, elites, team size, seed, gun), live keys, combat diagnostics, presets for the new Game Balance tabs
// =====================================================================================
// Game Balance → SPAWNING LAB (beside TEST ROOM). A lab run:
//   * starts a campaign level (1-19, the built-in maps) or free play at any wave, with the spawning, weapon and boss
//     systems (the new mini-bosses or the old bosses) chosen here for this run only, and the unlock records used (the Game Balance choice, or all / none);
//   * may fix the next boss waves' archetype and tier, the elite brought by F4, a team size to scale for (1-4: zombie
//     counts, boss health, co-op controls, as if that many played), the expected gun bosses scale to, and a seed (the
//     run's random numbers start from it: the same waves, elites and bosses are planned again; frame timing still varies);
//   * gives the players the expected gun (unless switched off);
//   * changes nothing that lasts: the save is put back as it was when the run ends (back to a menu, or another run), no
//     scores go online, no checkpoint is kept, the campaign's unlock records are not written (the run uses a copy).
//     "Keep progress from this run" keeps it all instead.
// Keys in a lab run: F4 an elite now (with its warning), F6 end this wave now (no rewards for the zombies removed),
// F7 jump to the next boss wave, F9 one of the secret base's zombies now (types 51 to 55; the lab's choice, else one after the other). A box at the top lists them with the live numbers of the bosses alive.
// Combat diagnostics (every run in test mode; the lab page shows the current or last one, COPY REPORT copies it):
// per wave the kind, how many came by type, the most alive at once, elites and seconds; per boss (dedicated or elite)
// its seconds alive, damage it took against the damage the team's guns could have dealt in that time (their measured
// damage a second, DYNGUN), weak-point damage, damage players took while it lived, shots fired, seconds it couldn't be
// hit (flying high, on a ceiling, underground).
// =====================================================================================
var DYNDEV = { mode: 'c', level: 1, wave: 1, sys: 'dyn', weap: 'legacy', mb: 'on', rec: '', arch: '', tier: 0, earch: '', etier: 1, hrr: '', team: 0, seed: 0, gun: '', give: 1, keep: 0 };
let DYNLAB = null, DYNDG = null, DYNDGL = null;   // the lab run · this run's diagnostics · the last finished run's
const dsLab = () => !!(DYNLAB && S.dev);
const DYNKEEP = ['bal', 'balp', 'dt', 'dev'];     // save keys a lab run never puts back (test settings changed during it stay)

// ---------- starting and ending a lab run ----------
function labStart() {
  if (!S.dev) return; labEnd(); const D = DYNDEV, camp = D.mode == 'c', L = Math.max(1, Math.min(LORD.length, D.level | 0)), W = Math.max(1, D.wave | 0);
  const snap = {}; for (const k in S) if (!DYNKEEP.includes(k)) snap[k] = JSON.parse(JSON.stringify(S[k]));
  DYNLAB = { snap, r0: Math.random, on0: DYN.on, wp0: DYNWP.on, rec0: DYNMB.rec, mb0: MBG.on, keep: +D.keep, starting: 1 }; if (D.mb) MBG.on = D.mb;
  if (+D.seed > 0) { const R = dsRng(+D.seed | 0); Math.random = R }
  DYN.on = D.sys == 'legacy' ? 'legacy' : 'dyn'; DYNWP.on = D.weap == 'persist' ? 'persist' : 'legacy'; if (D.rec) DYNMB.rec = D.rec;
  try { if (camp) { setGM('c'); CREP = null; mapId = LORD[L - 1]; S.mp = mapId } else setGM('f'); sfx('click'); start() } finally { DYN.on = DYNLAB.on0; DYNWP.on = DYNLAB.wp0; DYNLAB.starting = 0 }
  if (camp) mapId = LORD[L - 1];
  if (W > 1) { BRK = null; zs = []; nq = []; toSp = 0; bossQ = -1; if (typeof MBX != 'undefined') MBX = null; DYNEL.cur = null; wave = W - 1; nextWave() }
  if (+D.give) labGive(); labBox();
}
// the expected gun of this level / wave in every player's hands, full ammo
function labGive() { const E = dsWpExpect(GMD == 'c' ? dsLevel() : 0, wave), g = WP.findIndex(w => w.n == (DYNDEV.gun || E.gun)); if (g < 0) return;
  for (const p of PL) { if (!p.own.includes(g)) { if (p.own.length >= INV) p.own[p.own.length - 1] = g; else p.own.push(g) } p.cur = g; try { if (!p.mg) amInit(p); p.mg[g] = MAG[g]; p.am[AMT[g]] = Math.max(p.am[AMT[g]] || 0, MAG[g] * 6) } catch (e) {} } }
// the run is over (a menu, another run): the save as it was, unless kept
function labEnd() { const X = DYNLAB; if (!X || X.starting) return; DYNLAB = null; Math.random = X.r0; DYNMB.rec = X.rec0; MBG.on = X.mb0; DYNMBT = null;
  if (!X.keep) { for (const k of Object.keys(S)) if (!DYNKEEP.includes(k)) delete S[k]; Object.assign(S, X.snap); try { sv() } catch (e) {} }
  if (DYNDG) DYNDGL = DYNDG; labBox(1) }
{ const s0 = start; start = function () { if (DYNLAB && !DYNLAB.starting) labEnd(); return s0.apply(this, arguments) } }
{ const f0 = menu; menu = function () { if (DYNLAB) labEnd(); return f0.apply(this, arguments) } }
{ const f0 = modes; modes = function () { if (DYNLAB) labEnd(); return f0.apply(this, arguments) } }
{ const f0 = hub; hub = function () { if (DYNLAB) labEnd(); return f0.apply(this, arguments) } }
// nothing lasting from a lab run: no online score, no checkpoint, the campaign records only in a copy
{ const o0 = olScore; olScore = function () { if (dsLab() && !DYNLAB.keep) return; return o0.apply(this, arguments) } }
{ const c0 = cpSave; cpSave = function () { if (dsLab() && !DYNLAB.keep) return; return c0.apply(this, arguments) } }
{ const r0 = dsMbRec; dsMbRec = function () { if (!dsLab() || DYNLAB.keep || DYNMB.rec != 'record') return r0.apply(this, arguments);
  return DYNMBT || (DYNMBT = JSON.parse(JSON.stringify(r0.apply(this, arguments)))) } }

// ---------- the lab's choices during its run ----------
const labTeam = () => (dsLab() && +DYNDEV.team > 0 ? Math.min(4, +DYNDEV.team) : 0);
// scale as if `team` players played: the calls that read MPn see it (only inside them)
const labAs = (f, self, args) => { const t = labTeam(); if (!t) return f.apply(self, args); const m = MPn; MPn = t > 1 ? t : 0; try { return f.apply(self, args) } finally { MPn = m } };
{ const f0 = zWaveCount; zWaveCount = function () { return labAs(f0, this, arguments) } }
{ const f0 = mbScale; mbScale = function () { return labAs(f0, this, arguments) } }
{ const f0 = mbPlan; mbPlan = function () { return labAs(f0, this, arguments) } }
{ const p0 = dsPlayers; dsPlayers = function () { return labTeam() || p0.apply(this, arguments) } }
{ const d0 = mbDealArch; mbDealArch = function () { if (dsLab() && DYNDEV.arch && MBA[DYNDEV.arch]) return DYNDEV.arch; return d0.apply(this, arguments) } }
{ const p0 = mbPlan; mbPlan = function () { const L = p0.apply(this, arguments); if (dsLab() && +DYNDEV.tier > 0 && L && MBA[L.a]) { const T = MBA[L.a].tiers; L.i = Math.min(T.length - 1, +DYNDEV.tier - 1); L.t = T[L.i].t; L.n = Math.max(1, Math.min(L.n, T[L.i].max || 3)) } return L } }
{ const e0 = dsWpExpect; dsWpExpect = function () { const E = e0.apply(this, arguments); if (!dsLab() || !DYNDEV.gun) return E; const d = dsGunDps(DYNDEV.gun); return Object.assign({}, E, { gun: DYNDEV.gun, dps: d, low: DYNDEV.gun, lo: d }) } }
// F4: an elite now (the lab's archetype and tier, else a random enabled one), announced like any other
function labElite() { if (!dsLab() || mode != 'play') return 0; const en = dsMbOn(dsMbCfg()), a = DYNDEV.earch && MBA[DYNDEV.earch] ? DYNDEV.earch : en[Math.floor(Math.random() * en.length)];
  if (!a) return 0; const i = Math.max(0, Math.min(1, (+DYNDEV.etier || 1) - 1)); if (!DYNEL.cur || DYNEL.cur.w != wave) DYNEL.cur = { w: wave, list: [] };
  DYNEL.cur.list.push({ a, i, when: 'now', at: 0, st: 'wait' }); return 1 }
// F6: end this wave now · F7: the next boss wave
function labSkip() { if (!dsLab() || mode != 'play') return 0; toSp = 0; for (const z of zs) z.hp = 0; zs = []; nq = []; if (DYNEL.cur) DYNEL.cur = null; bossQ = -1; if (typeof MBX != 'undefined' && MBX) MBX.dead = 1; return 1 }
function labBoss() { if (!dsLab() || mode != 'play') return 0; labSkip(); BRK = null; wave = Math.ceil((wave + 1) / 10) * 10 - 1; nextWave(); return 1 }
// F9: one of the secret base's zombies (a guard with his line), brought as in Free Play on its two maps
let DYNHRR = 0;
function labHorror() { if (!dsLab() || mode != 'play' || typeof hrrBring != 'function') return 0; const t = +DYNDEV.hrr || 51 + DYNHRR++ % 5; return hrrBring(t, t == 52 ? 4 : t == 51 ? 3 : 1) ? 1 : 0 }
if (typeof addEventListener == 'function') addEventListener('keydown', e => { if (!dsLab() || e.repeat) return; const k = e.key || e.code, f = k == 'F4' ? labElite : k == 'F6' ? labSkip : k == 'F7' ? labBoss : k == 'F9' ? labHorror : null; if (f && f() && e.preventDefault) e.preventDefault() });

// ---------- combat diagnostics ----------
const dgNew = () => ({ mode: GMD, level: GMD == 'c' ? dsLevel() : 0, sys: DYNV ? 'V2' : 'legacy', weap: DYNWV, waves: [], enc: [], t: 0, shots: 0, pd: 0, lab: dsLab() ? JSON.parse(JSON.stringify(DYNDEV)) : null });
const dgW = () => DYNDG && DYNDG.waves[DYNDG.waves.length - 1];
{ const s0 = start; start = function () { if (S.dev) { if (DYNDG && DYNDG.waves.length) DYNDGL = DYNDG; DYNDG = dgNew() } const r = s0.apply(this, arguments);
  if (S.dev && DYNDG) { DYNDG.sys = DYNV ? 'V2' : 'legacy'; DYNDG.weap = DYNWV; DYNDG.mode = GMD; DYNDG.level = GMD == 'c' ? dsLevel() : 0 } return r } }
function dgWave() { if (!DYNDG) return; const p = dgW(); if (p && p.end == null) p.end = DYNDG.t; const W = DYNW && DYNW.w == wave ? DYNW : null;
  DYNDG.waves.push({ w: wave, kind: W ? (W.boss ? 'boss' : W.kind) : (zBossW(wave) ? 'boss' : '-'), n: toSp, c: {}, peak: 0, el: 0, t0: DYNDG.t, end: null, pd: 0, plan: DYNEL.cur && DYNEL.cur.w == wave ? DYNEL.cur.list.length : 0 }) }
{ const n0 = nextWave; nextWave = function () { const r = n0.apply(this, arguments); if (S.dev && DYNDG) dgWave(); return r } }
{ const z0 = spawnZ; spawnZ = function () { const z = z0.apply(this, arguments); const R = S.dev && dgW(); if (z && R) { const n = ZT[z.t] ? ZT[z.t].n : z.t; R.c[n] = (R.c[n] || 0) + 1 } return z } }
{ const i0 = mbInit; mbInit = function (z) { const had = z && z.mbo, r = i0.apply(this, arguments); if (S.dev && DYNDG && z && z.mbo && !had) { const M = z.mbo, R = dgW();
  if (R && M.role == 'elite') R.el++; DYNDG.enc.push({ z, n: ZT[z.t].n, role: M.role, tier: M.i + 1, wave, level: GMD == 'c' ? dsLevel() : 0, t0: DYNDG.t, mh: z.mh, wp0: MBST.wp, shots0: DYNDG.shots, pd0: DYNDG.pd, theo: 0, lock: 0, end: null }) } return r } }
{ const a0 = amUse; amUse = function () { const r = a0.apply(this, arguments); if (r && DYNDG && S.dev) DYNDG.shots++; return r } }
// every frame: the clock, the most alive, players' damage, each boss's theoretical damage and time it can't be hit
{ const u0 = upd; upd = function (dt) { const pre = DYNDG && S.dev && mode == 'play' ? PL.map(p => p.hp) : null, r = u0.apply(this, arguments);
  if (pre && DYNDG) { const d = dt || 0, R = dgW(); DYNDG.t += d; let lost = 0; PL.forEach((p, k) => { if (p.hp < pre[k]) lost += pre[k] - p.hp }); DYNDG.pd += lost;
    if (R) { R.pd += lost; const al = zs.filter(z => z.hp > 0).length; if (al > R.peak) R.peak = al }
    const gun = PL.filter(p => !p.dead && !p.dn).reduce((q, p) => q + (+DYNGUN[(WP[p.cur] || {}).n] || 0), 0);
    for (const E of DYNDG.enc) { if (E.end != null) continue; const z = E.z;
      if (!(z.hp > 0) || !zs.includes(z)) { E.end = DYNDG.t; E.dmg = Math.max(0, E.mh - Math.max(0, z.hp)); E.wp = MBST.wp - E.wp0; E.shots = DYNDG.shots - E.shots0; E.pdl = DYNDG.pd - E.pd0; E.killed = !(z.hp > 0); E.z = null; continue }
      if (z.alt > 4 || z.ceil || z.und) E.lock += d; else E.theo += gun * d } }
  try { if (dsLab()) labBoxTick() } catch (e) {} return r } }
// a report of a run's diagnostics (text)
function dgReport(D) { D = D || DYNDG || DYNDGL; if (!D) return 'No run yet in test mode.'; const f = v => (Math.round(v * 10) / 10).toString(), out = [];
  out.push((D.mode == 'c' ? 'Campaign level ' + D.level : 'Free play') + ' · spawning ' + D.sys + ' · weapons ' + D.weap + (D.lab ? ' · lab run' + (+D.lab.seed ? ', seed ' + D.lab.seed : '') + (+D.lab.team ? ', scaled for ' + D.lab.team + ' players' : '') : '') + ' · ' + f(D.t) + ' s, ' + D.shots + ' shots, players took ' + f(D.pd) + ' damage');
  const ew = D.waves.filter(w => w.kind != 'boss'), elw = ew.filter(w => w.el > 0).length; out.push('Waves: ' + D.waves.length + ' · elite waves ' + elw + ' of ' + ew.length + ' regular ones (' + ew.reduce((q, w) => q + w.el, 0) + ' elites)');
  for (const w of D.waves) { const top = Object.keys(w.c).sort((a, b) => w.c[b] - w.c[a]); out.push('  W' + w.w + ' ' + w.kind + ': ' + top.reduce((q, k) => q + w.c[k], 0) + ' came (' + top.slice(0, 6).map(k => k + ' ' + w.c[k]).join(', ') + '), most alive ' + w.peak + (w.el ? ', elites ' + w.el : '') + ', ' + f((w.end != null ? w.end : D.t) - w.t0) + ' s, players took ' + f(w.pd)) }
  if (D.enc.length) out.push('Bosses:');
  for (const E of D.enc) { const live = E.end == null, t = (live ? D.t : E.end) - E.t0, dm = live && E.z ? Math.max(0, E.mh - Math.max(0, E.z.hp)) : E.dmg || 0;
    out.push('  ' + E.n + ' (' + E.role + ', tier ' + E.tier + ', ' + (E.level ? 'level ' + E.level + ' ' : '') + 'wave ' + E.wave + '): ' + (live ? 'alive ' : E.killed ? 'killed in ' : 'gone after ') + f(t) + ' s · took ' + Math.round(dm) + ' of ' + Math.round(E.mh) +
      ' · the guns could have dealt ' + Math.round(E.theo) + (E.theo > 0 ? ' (' + Math.round(dm * 100 / E.theo) + '%)' : '') + ' · weak points ' + Math.round(live ? MBST.wp - E.wp0 : E.wp || 0) + ' · players took ' + f(live ? D.pd - E.pd0 : E.pdl || 0) + ' · ' + (live ? D.shots - E.shots0 : E.shots || 0) + ' shots · could not be hit ' + f(E.lock) + ' s') }
  return out.join('\n') }

// ---------- the in-run box ----------
let DYNBOX = null;
function labBox(off) { try { if (off || !dsLab()) { if (DYNBOX) DYNBOX.style.display = 'none'; return } if (!DYNBOX) { DYNBOX = document.createElement('div'); DYNBOX.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:40;background:rgba(10,14,10,.78);color:#e8f0d8;font:12px monospace;padding:4px 10px;border-radius:6px;pointer-events:none;white-space:pre;text-align:center'; document.body.appendChild(DYNBOX) } DYNBOX.style.display = 'block'; labBoxTick() } catch (e) {} }
function labBoxTick() { if (!DYNBOX || !DYNDG) return; const B = DYNDG.enc.filter(E => E.end == null && E.z);
  const t = 'SPAWNING LAB · F4 elite now · F6 end wave · F7 next boss wave · F9 base zombie' + (B.length ? '\n' + B.slice(0, 3).map(E => E.n + ' ' + Math.round((DYNDG.t - E.t0)) + ' s · ' + Math.round(E.z.hp) + '/' + Math.round(E.mh) + ' · cannot be hit ' + Math.round(E.lock) + ' s').join('\n') : '');
  if (DYNBOX.textContent != t) DYNBOX.textContent = t }

// ---------- the page ----------
function labOpen() {
  if (!S.dev) return options(); UIS = 'lab'; mode = 'menu'; if (typeof balCss == 'function') balCss(); const D = DYNDEV;
  const sel = (k, L) => `<select onchange="labSet('${k}',this.value)">${L.map(([v, n]) => `<option value="${v}"${String(v) === String(D[k]) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const num = (k, lo, hi) => `<input type=number min=${lo} max=${hi} value="${D[k]}" style="width:6em" onchange="labSet('${k}',this.value)">`;
  const row = (n, c) => `<label class=clrow><span>${n}</span>${c}</label>`, AR = [['', 'As planned']].concat(Object.keys(MBA).filter(a => !MBA[a].community).map(a => [a, dsMbName(a)]));
  const GO = [['', 'The expected gun']].concat(WP.filter(w => w.d > 0).map(w => [w.n, w.n]));
  show(nxPage('clab', 'SPAWNING LAB', { back: 'balOpen()', crumbs: [['Options', 'options()'], ['Game balance', 'balOpen()'], ['Spawning Lab · test mode']] },
    `<style>.clrow{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:3px 0;text-align:left}.clrow span{opacity:.8;font-size:13px}.clrow select{max-width:60%}#dgrep{text-align:left;white-space:pre-wrap;font:11px monospace;max-height:40vh;overflow:auto;background:rgba(0,0,0,.25);padding:6px;border-radius:6px}</style>
    ${row('Mode', sel('mode', [['c', 'Campaign'], ['f', 'Free play']]))}${D.mode == 'c' ? row('Campaign level (1-' + LORD.length + ')', num('level', 1, LORD.length)) : ''}${row('Start at wave', num('wave', 1, 300))}
    ${row('Enemy spawning', sel('sys', [['dyn', 'Dynamic Spawning V2'], ['legacy', 'Legacy spawning']]))}${row('Boss waves', sel('mb', [['on', 'The new mini-bosses'], ['off', 'The old bosses'], ['', 'As in Game Balance']]))}${row('Weapon progression', sel('weap', [['legacy', 'Legacy weapons'], ['persist', 'Persistent (placeholder guns)']]))}
    ${row('Unlock records', sel('rec', [['', 'As in Game Balance'], ['record', 'This account\'s (a copy)'], ['all', 'All introduced'], ['none', 'None introduced']]))}
    ${row('Boss waves bring', sel('arch', AR))}${row('… at tier', sel('tier', [[0, 'As planned'], [1, 'Tier 1'], [2, 'Tier 2'], [3, 'Tier 3']]))}
    ${row('F4 elite', sel('earch', [['', 'Random']].concat(AR.slice(1))))}${row('… at tier', sel('etier', [[1, 'Tier 1'], [2, 'Tier 2']]))}
    ${row('F9 zombie of the secret base', sel('hrr', [['', 'One after the other'], [51, 'Night Shift'], [52, 'Riot Line'], [53, 'Paramedic'], [54, 'Helpful Stranger'], [55, 'Thin Air']]))}
    ${row('Scale as if this many played', sel('team', [[0, 'The real team'], [1, '1'], [2, '2'], [3, '3'], [4, '4']]))}${row('Bosses expect', sel('gun', GO))}
    ${row('Give the players the expected gun', sel('give', [[1, 'Yes'], [0, 'No']]))}${row('Seed (0 = random)', num('seed', 0, 999999))}${row('Keep progress from this run', sel('keep', [[0, 'No: the save is put back'], [1, 'Yes']]))}
    <div class=row><button class=go data-q=1 onclick="labStart()">START RUN</button><button data-q=1 onclick="labCopy()">COPY REPORT</button></div>
    <p class=note>In the run: F4 an elite now · F6 end this wave now · F7 the next boss wave · F9 a zombie of the secret base. Compare legacy and V2 waves without playing: node tools/wave-preview.js. Measure a boss headless: node tools/miniboss-sim.js --v2 1 --level N (--players 1-4).</p>
    <div id=dgrep></div>`));
  try { const el = document.getElementById('dgrep'); if (el) el.textContent = dgReport() } catch (e) {}
}
function labSet(k, v) { DYNDEV[k] = typeof DYNDEV[k] == 'number' ? +v || 0 : v; labOpen() }
function labCopy() { const t = dgReport(); try { navigator.clipboard.writeText(t); sfx('click') } catch (e) {} return t }
// GAME BALANCE: a SPAWNING LAB button beside TEST ROOM
{ const bo0 = balOpen; balOpen = function () { const r = bo0.apply(this, arguments);
  try { if (!S.dev) return r; const d = ui.querySelector('#trbtn'); if (!d || d.querySelector('#labbtn')) return r; const b = document.createElement('button'); b.id = 'labbtn'; b.setAttribute('data-q', '1'); b.textContent = 'SPAWNING LAB'; b.onclick = () => labOpen(); d.insertBefore(b, d.children[1] || null) } catch (e) {} return r } }

// ---------- presets for the new Game Balance tabs (loading one sets every row of its tab; rows it doesn't name go to the defaults) ----------
Object.assign(BALPRE, {
  dyn: [{ n: 'Dynamic Spawning V2 – starting values', d: 'The V3 starting values with V2 switched on', v: { Don: 'dyn' } }, { n: 'Legacy spawning (all defaults)', d: 'Every row of this tab back to its default: V2 off', v: {} },
    { n: 'V2, gentler pacing', d: 'V2 on; pressure, escalation and pre-boss waves smaller, recovery waves lighter', v: { Don: 'dyn', Dknpressure: .9, Dknescalate: .85, Dknpreboss: .85, Dknrecovery: .5 } }],
  dynmb: [{ n: 'V3 starting values', d: 'Every row of this tab back to its default (the director\'s classes; the Juggernaut easier on level 1)', v: {} },
    { n: 'Testing: every archetype introduced', d: 'The records count every archetype as introduced (not saved)', v: { Dmrec: 'all' } }],
  dynel: [{ n: 'V3 starting values', d: 'Every row of this tab back to its default', v: {} }, { n: 'Fewer elites', d: 'Every wave\'s chance halved', v: Object.fromEntries(DYNEL.p.map((v, i) => ['Dep' + (i + 1), Math.round(v / 2)])) },
    { n: 'Testing: an elite every eligible wave', d: 'Every wave that may have elites has them', v: { Defc: '1' } }],
  dynfp: [{ n: 'V3 starting values', d: 'Every row of this tab back to its default', v: {} }, { n: 'Free play: all archetypes from the start', d: 'Boss waves and elites from all ten at once', v: { Dfpol: 'all' } },
    { n: 'Co-op: bigger hordes', d: 'More ordinary zombies with more players (on top of the usual +60% a player)', v: { Dcon2: 1.15, Dcon3: 1.3, Dcon4: 1.45 } }]
});
