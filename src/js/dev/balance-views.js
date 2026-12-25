//# dev/balance-views.js — GAME BALANCE overhaul, step 2 (the owner's request, Dec 21): the giant tabs by archetype, and My settings
// Nothing here moves or renames a setting: it only chooses which of a tab's sections are on screen.
//  - Tabs inside a tab (BALVW): Mini-bosses has a tab per archetype (Juggernaut, Crusher, …) and Shared for what applies to all;
//    Boss abilities has a tab per archetype; Elites has Shared and a tab per archetype; Deaths has General, Weapon impacts and
//    Zombie types. Where a tab holds several of the same thing (an archetype's three tiers, each weapon, each zombie) a second
//    row of buttons picks which one is shown. Each inner tab and pick shows how many of its settings are changed. The choice is
//    remembered per tab (S.balv.vt, S.balv.vp); the pick is kept by position, so Tier 2 stays Tier 2 from archetype to archetype.
//  - A section with more than BALBIG settings (a mini-boss tier has 200–380) is split into folding groups by the first part of
//    its settings' names ("Stagger: …", 'Ability "smash" (Melee swing): …'), under Basics / Abilities / Rules headings; inside a
//    group the names lose that first part. Single settings between groups stay with the group above them.
//  - My settings (the first button of the tab bar): the settings you starred (the ☆ before each name; S.balv.fav) and the last
//    BALRECN you changed (S.balv.rec), each under its Tab › Section heading.
// With BALV.all = 1 (tests) a tab is shown whole, every section open, as before.
const BALBIG = 40, BALRECN = 20;
const BALVW = {
  mb: s => { let m = /^Encounter: (.+) family/.exec(s); if (m) return { tab: m[1], title: 'Encounter (the whole ' + m[1] + ' family)' }; m = /^(.+) \((.+) tier (\d)\)$/.exec(s); return m ? { tab: m[2], pick: 'Tier ' + m[3] + ' · ' + m[1] } : { tab: 'Shared' } },
  mba: s => { const m = /^(.+) family: (.+) \(tier (\d)\)$/.exec(s); return m ? { tab: m[1], pick: 'Tier ' + m[3] + ' · ' + m[2] } : { tab: 'Shared' } },
  dynel: s => { const m = /^(.+) elites$/.exec(s); return m ? { tab: m[1] } : { tab: 'Shared' } },
  death: s => { let m = /^Impact: (.+)$/.exec(s); if (m) return { tab: 'Weapon impacts', pick: m[1] }; m = /^Zombie: (.+)$/.exec(s); return m ? { tab: 'Zombie types', pick: m[1] } : { tab: 'General' } }
};
let BALVC = {}, BALBK = [];
function balViewOn(t) { return !!BALVW[t] && !BALV.all }
// a tab's inner tabs: [{name, picks:[label…], secs:[section…]}], Shared / General first (kept)
function balViewTabs(t) { if (BALVC[t]) return BALVC[t]; const L = [], by = {};
  for (const s of balSecs(t)) { const v = BALVW[t](String(s.sub)); s.vt = v.tab; s.vp = v.pick || null; s.vh = v.title || null; let T = by[v.tab]; if (!T) L.push(T = by[v.tab] = { name: v.tab, picks: [], secs: [] }); T.secs.push(s); if (s.vp && !T.picks.includes(s.vp)) T.picks.push(s.vp) }
  const i = L.findIndex(T => T.name == 'Shared' || T.name == 'General'); if (i > 0) L.unshift(L.splice(i, 1)[0]); return BALVC[t] = L }
// what is chosen on tab t: {T: the inner tab, ti, pi: the pick's position (0 if it has none)}
function balViewAt(t) { const L = balViewTabs(t), v = S.balv || {}; let ti = L.findIndex(T => T.name == (v.vt || {})[t]); if (ti < 0) ti = 0; const T = L[ti]; let pi = +(v.vp || {})[t] || 0; if (!(pi >= 0 && pi < T.picks.length)) pi = 0; return { T, ti, pi } }
function balViewSet(t, ti, pi) { const L = balViewTabs(t); S.balv = S.balv || {}; if (ti != null && L[ti]) (S.balv.vt = S.balv.vt || {})[t] = L[ti].name; if (pi != null) (S.balv.vp = S.balv.vp || {})[t] = pi; try { sv() } catch (e) {} }
function balViewRedraw() { try { const b = document.getElementById('balbody'); if (b) b.innerHTML = balBody(BALPREH) } catch (e) {} }
function balVTab(ti) { balViewSet(BALT, ti, null); sfx('click'); balViewRedraw() }
function balVPick(pi) { balViewSet(BALT, null, pi); sfx('click'); balViewRedraw() }
function balChN(rows) { let n = 0; for (const e of rows) if (balIsCh(e)) n++; return n }
// a big section's groups: [{name, rows, labs}] (kept on the section)
function balGroups(s) { if (s._gr) return s._gr; const pre = e => { const i = e.lab.indexOf(': '); return i > 0 ? e.lab.slice(0, i) : null }, cnt = {}; for (const e of s.rows) { const p = pre(e); if (p) cnt[p] = (cnt[p] || 0) + 1 }
  const L = []; let c = null; for (const e of s.rows) { let p = pre(e); if (p && cnt[p] < 2) p = null;
    if (p) { if (!c || c.name !== p) L.push(c = { name: p, rows: [], labs: [] }); c.rows.push(e); const l = e.lab.slice(p.length + 2); c.labs.push(l.charAt(0).toUpperCase() + l.slice(1)) }
    else { if (!c) L.push(c = { name: 'Basics', rows: [], labs: [] }); c.rows.push(e); c.labs.push(null) } }
  return s._gr = L }
// the blocks on screen for tab t now: sections, or a big section's groups
function balViewBlocks(t) { const { T, pi } = balViewAt(t), pk = T.picks[pi] || null, B = [];
  for (const s of T.secs) { if (s.vp && s.vp !== pk) continue;
    if (s.rows.length > BALBIG) balGroups(s).forEach((g, i) => B.push({ key: balSecKey(t, s.sub) + '|' + g.name, name: g.name, rows: g.rows, labs: g.labs, s, first: i == 0 }));
    else B.push({ key: balSecKey(t, s.sub), name: s.vh || s.sub, rows: s.rows, labs: null, s, first: true, notes: 1 }) }
  return B }
function balBkCount(b) { const n = b.rows.filter(e => !balHid(e)).length, c = balChN(b.rows); return n + (n == 1 ? ' setting' : ' settings') + (c ? ' · <b>' + c + ' changed</b>' : '') }
function balBkBody(t, b) { if (b.notes) return balSecBody(t, b.s); let h = ''; b.rows.forEach((e, i) => { h += balRowH(e, b.labs && b.labs[i]) }); return h }
function balBkOpen(b, fold) { return !fold || !!(S.balv && S.balv.o && S.balv.o[b.key]) }
function balViewHtml(t) {
  const L = balViewTabs(t), { T, ti, pi } = balViewAt(t), B = BALBK = balViewBlocks(t), fold = B.length > 1 && B.reduce((n, b) => n + b.rows.length, 0) > BALFEW;
  const dot = rows => { const c = balChN(rows); return c ? ' <small>' + c + ' changed</small>' : '' };
  let h = `<div class=bvt>${L.map((X, i) => `<button data-q=1 class="${i == ti ? 'on' : ''}" onclick="balVTab(${i})">${balEsc(X.name)}${dot(X.secs.flatMap(s => s.rows))}</button>`).join('')}</div>`;
  if (T.picks.length > 1) h += `<div class="bvt bvp">${T.picks.map((p, i) => `<button data-q=1 class="${i == pi ? 'on' : ''}" onclick="balVPick(${i})">${balEsc(p)}${dot(T.secs.filter(s => s.vp === p).flatMap(s => s.rows))}</button>`).join('')}</div>`;
  let part = '';
  B.forEach((b, n) => { const pt = b.labs ? (/^Ability "/.test(b.name) ? 'Abilities' : /^Rule "/.test(b.name) ? 'Rules: when it uses each ability' : b.first ? String(b.s.sub) : part) : '';
    if (pt && pt !== part) { part = pt; h += `<h4 class="bsub bpt">${pt}</h4>` }
    const id = b.first ? ` id=bsec${b.s.j}` : '';
    if (!fold) { h += `<div${id}><h4 class=bsub>${b.name}</h4>${balBkBody(t, b)}</div>`; return }
    const op = balBkOpen(b, fold);
    h += `<div class=bsec${id}><h4 class="bsub bsh" data-q=1 onclick="balVTog(${n})"><span id=bva${n}>${op ? '▾' : '▸'}</span> ${b.name}<small id=bvn${n}>${balBkCount(b)}</small></h4><div id=bvb${n}>${op ? balBkBody(t, b) : ''}</div></div>` });
  return h }
function balVTog(n) { const b = BALBK[n]; if (!b) return; S.balv = S.balv || {}; const o = S.balv.o = S.balv.o || {}, op = !o[b.key]; if (op) o[b.key] = 1; else delete o[b.key];
  try { const x = document.getElementById('bvb' + n), a = document.getElementById('bva' + n); if (x) x.innerHTML = op ? balBkBody(BALT, b) : ''; if (a) a.textContent = op ? '▾' : '▸' } catch (e) {}
  sfx('click'); try { sv() } catch (e) {} }
function balViewFoldAll(op) { S.balv = S.balv || {}; const o = S.balv.o = S.balv.o || {}; for (const b of balViewBlocks(BALT)) { if (op) o[b.key] = 1; else delete o[b.key] } try { sv() } catch (e) {} }
function balViewUpd(e) { try { const n = BALBK.findIndex(b => b.rows.includes(e)), x = n >= 0 && document.getElementById('bvn' + n); if (x) x.innerHTML = balBkCount(BALBK[n]) } catch (q) {} }
// show section j of tab t (from a search result): its inner tab and pick, and the section (or its first group) open
function balViewGo(t, j) { const L = balViewTabs(t), s = balSecs(t)[j]; if (!s) return; const ti = L.findIndex(T => T.name == s.vt), pi = s.vp ? L[ti].picks.indexOf(s.vp) : null; balViewSet(t, ti, pi);
  S.balv.o = S.balv.o || {}; S.balv.o[s.rows.length > BALBIG ? balSecKey(t, s.sub) + '|' + balGroups(s)[0].name : balSecKey(t, s.sub)] = 1 }
// ---- My settings: favourites and recently changed ----
function balFavs() { return ((S.balv || {}).fav || []).filter(k => BALM[k]) }
function balIsFav(e) { const f = (S.balv || {}).fav; return !!f && f.includes(e.k) }
function balFav(i) { const e = BALR[i]; if (!e) return; S.balv = S.balv || {}; const f = S.balv.fav = S.balv.fav || [], k = f.indexOf(e.k); if (k >= 0) f.splice(k, 1); else f.push(e.k); const on = k < 0;
  try { const r = document.getElementById('bal' + i), b = r && r.querySelector && r.querySelector('.bfv'); if (b) { b.textContent = on ? '★' : '☆'; b.classList.toggle('on', on) } const c = document.getElementById('balmyn'); if (c) c.textContent = f.length } catch (q) {}
  sfx('click'); try { sv() } catch (q) {} }
function balRecent(e) { try { S.balv = S.balv || {}; const r = S.balv.rec = S.balv.rec || [], k = r.indexOf(e.k); if (k == 0) return; if (k > 0) r.splice(k, 1); r.unshift(e.k); if (r.length > BALRECN) r.length = BALRECN } catch (q) {} }
function balMyHtml() { const F = balFavs().map(k => BALM[k]), R = ((S.balv || {}).rec || []).filter(k => BALM[k]).map(k => BALM[k]);
  return `<h4 class="bsub bpt">★ Favourites</h4>` + (F.length ? balListHtml(F, '', 1) : `<p class=note style="text-align:left;margin:6px 4px">None yet. Tap the ☆ before any setting's name to keep it here.</p>`)
    + `<h4 class="bsub bpt">Recently changed</h4>` + (R.length ? balListHtml(R, '', 1) : `<p class=note style="text-align:left;margin:6px 4px">The last ${BALRECN} settings you change are listed here.</p>`) }
// ---- step 3: the tab bar in groups ----
// The 23 tabs are sorted into BALGRP's groups: a first row of groups (after ★ My settings), a second row with the chosen group's
// tabs. Choosing a group opens the tab you last used in it (S.balv.gt). A tab no group names goes under Other, so a new tab
// is never lost. A dot marks groups and tabs with changes. With BALV.all = 1 (tests) every tab is in one row, as before.
const BALGRP = [['Weapons & gear', ['guns', 'ammo', 'ars', 'ex', 'bp']], ['Player & loot', ['php', 'drop']], ['Zombies', ['zhp', 'spd', 'death']],
  ['Waves & spawning', ['zc', 'caps', 'sn', 'cr', 'dyn', 'dynfp', 'gar']], ['Bosses', ['bhp', 'wt', 'geo', 'sea', 'jnf', 'krk', 'ptr', 'dug', 'clw', 'pnc', 'qll', 'dynmb', 'dynel', 'mb', 'mba']], ['Look & feel', ['wk', 'br']]];
// the groups with the tabs that exist: [[name, [tab keys]]…], Other last if needed
function balGroupsOfTabs() { const have = BALG.map(g => g[0]), used = new Set(), L = [];
  for (const [n, ks] of BALGRP) { const k = ks.filter(x => have.includes(x)); k.forEach(x => used.add(x)); if (k.length) L.push([n, k]) }
  const rest = have.filter(x => !used.has(x)); if (rest.length) L.push(['Other', rest]); return L }
function balGroupOf(t) { const L = balGroupsOfTabs(), i = L.findIndex(g => g[1].includes(t)); return i < 0 ? 0 : i }
function balTabCh(k) { return BALR.some(e => e.g == k && balIsCh(e)) }
function balGroupOpen(i) { const g = balGroupsOfTabs()[i]; if (!g) return; const last = ((S.balv || {}).gt || {})[g[0]]; balOpen(g[1].includes(last) ? last : g[1][0]) }
function balTabsHtml() {
  const my = `<button data-q=1 class="bmy ${BALV.f == 3 ? 'on' : ''}" onclick="balF(3)">★ My settings (<span id=balmyn>${balFavs().length}</span>)</button>`,
    tb = ks => ks.map(k => `<button data-q=1 class="${BALT == k && BALV.f != 3 ? 'on' : ''}" onclick="balOpen('${k}')">${balTabName(k)}${balTabCh(k) ? ' •' : ''}</button>`).join('');
  if (BALV.all) return `<div class="seg btab">${my}${tb(BALG.map(g => g[0]))}</div>`;
  const L = balGroupsOfTabs(), gi = balGroupOf(BALT);
  try { S.balv = S.balv || {}; (S.balv.gt = S.balv.gt || {})[L[gi][0]] = BALT } catch (e) {}
  return `<div class="btab bwrap"><div class=bgrp>${my}${L.map((g, i) => `<button data-q=1 class="${i == gi && BALV.f != 3 ? 'on' : ''}" onclick="balGroupOpen(${i})">${g[0]}${g[1].some(balTabCh) ? ' •' : ''}</button>`).join('')}</div><div class="seg bt2">${tb(L[gi][1])}</div></div>` }
