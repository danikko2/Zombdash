//# dev/balance-nav.js — finding things on the GAME BALANCE page (the owner's request, Dec 21; step 1 of the overhaul)
// The page has about 10,800 settings in 23 tabs. This adds, without moving any setting or changing what is saved:
//  - Search: a box under the tabs; type words ("flank", "shotgun reload") and the page lists the matching settings of every
//    tab (every word must be in the tab's name, the section's heading or the setting's name), under "Tab › Section" headings;
//    tapping a heading opens that tab at that section. At most BALCAP rows are listed; the page says how many more there are.
//  - Sections fold: on a tab with several sections and more than BALFEW settings each section is a heading with its number of
//    settings and of changes; tapping it opens or folds it, and the page remembers which are open (S.balv.o, on this device).
//    Only open sections are built, so long tabs open quickly. Open all / Fold all for the tab. Short tabs show everything.
//  - Changed only: All · Changed: tab · Changed: all (rows that differ from the game's defaults).
//    Search lists the matches of the tab you are on first.
// BALV.all = 1 shows every section open whatever was folded (the test harness sets it, so tests that read a tab see every row).
var BALV = { q: '', f: 0, all: 0 }, BALSC = {};
const BALCAP = 120, BALFEW = 16;
function balEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') }
function balTabName(t) { const g = BALG.find(q => q[0] == t); return g ? g[1] : t }
// a tab's sections, in order: [{sub, rows, j}] (kept; rows never move between sections)
function balSecs(t) { if (BALSC[t]) return BALSC[t]; const L = []; let c = null; for (const e of BALR) { if (e.g != t) continue; if (!c || c.sub !== e.sub) L.push(c = { sub: e.sub, rows: [], j: L.length }); c.rows.push(e); e._sj = c.j } return BALSC[t] = L }
function balFolds(t) { const L = balSecs(t); return L.length > 1 && L.reduce((n, s) => n + s.rows.length, 0) > BALFEW }
function balSecKey(t, sub) { return t + '|' + sub }
function balSecOpen(t, s) { return BALV.all || !balFolds(t) || !!(S.balv && S.balv.o && S.balv.o[balSecKey(t, s.sub)]) }
// a setting that does nothing right now (e.hid, set where the row is added) and isn't changed: left out of lists, counts and search
// until it matters. In an open section its row is there but not shown, so it can appear at once (balHidUpd)
function balHid(e) { return !BALV.all && !!e.hid && !balIsCh(e) && !!e.hid() }
function balRowH(e, lab) { return e.hid && !BALV.all ? `<div id=balh${BALR.indexOf(e)}${balHid(e) ? ' style="display:none"' : ''}>${balRow(e, lab)}</div>` : balRow(e, lab) }
function balHidUpd(e) { try { for (const x of BALR) if (x.hid && x.g == e.g && x.sub == e.sub) { const d = document.getElementById('balh' + BALR.indexOf(x)); if (d) d.style.display = balHid(x) ? 'none' : '' } } catch (q) {} }
function balIsCh(e) { return !!(S.bal && e.k in S.bal) }
function balSecCount(s) { const n = s.rows.filter(e => !balHid(e)).length, c = s.rows.filter(balIsCh).length; return n + (n == 1 ? ' setting' : ' settings') + (c ? ' · <b>' + c + ' changed</b>' : '') }
// the notes that open a section (as before: a live note for some headings, the Zombie count summary), then its rows
function balSecBody(t, s, only) {
  let h = '';
  if (BALNOTE[s.sub]) { let x = ''; try { x = BALNOTE[s.sub]() } catch (q) { x = String(q) } h += `<pre class=note data-bn="${encodeURIComponent(s.sub)}" style="text-align:left;white-space:pre-wrap;margin:2px 4px 6px;font:inherit">${String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>` }
  if (t == 'zc' && s.rows[0].lab == 'Base') h += `<p class=note id=balzc style="text-align:left;margin:2px 4px 6px">${balZcTxt()}</p>`;
  for (const e of s.rows) if (!only || balIsCh(e)) h += balRowH(e);
  return h }
function balSecHtml(t, s) {
  if (!balFolds(t)) return `<h4 class=bsub>${s.sub}</h4>` + balSecBody(t, s);
  const op = balSecOpen(t, s);
  return `<div class=bsec id=bsec${s.j}><h4 class="bsub bsh" data-q=1 onclick="balTog(${s.j})"><span id=bsa${s.j}>${op ? '▾' : '▸'}</span> ${s.sub}<small id=bsn${s.j}>${balSecCount(s)}</small></h4><div id=bsb${s.j}>${op ? balSecBody(t, s) : ''}</div></div>` }
function balTog(j) { const t = BALT, s = balSecs(t)[j]; if (!s) return; S.balv = S.balv || {}; const o = S.balv.o = S.balv.o || {}, k = balSecKey(t, s.sub), op = !o[k]; if (op) o[k] = 1; else delete o[k]; BALV.all = 0;
  try { const b = document.getElementById('bsb' + j), a = document.getElementById('bsa' + j); if (b) b.innerHTML = op ? balSecBody(t, s) : ''; if (a) a.textContent = op ? '▾' : '▸' } catch (e) {}
  sfx('click'); try { sv() } catch (e) {} }
function balFoldAll(op) { const t = BALT; if (balViewOn(t)) { balViewFoldAll(op); sfx('click'); return balOpen() } S.balv = S.balv || {}; const o = S.balv.o = S.balv.o || {}; for (const s of balSecs(t)) { const k = balSecKey(t, s.sub); if (op) o[k] = 1; else delete o[k] } BALV.all = 0; try { sv() } catch (e) {} sfx('click'); balOpen() }
// after a value changed: the section's count in its heading
function balSecUpd(e) { balHidUpd(e); try { if (e.g != BALT || BALV.q || BALV.f) return; if (balViewOn(e.g)) return balViewUpd(e); if (!balFolds(e.g)) return; const s = balSecs(e.g)[e._sj], n = s && document.getElementById('bsn' + s.j); if (n) n.innerHTML = balSecCount(s) } catch (q) {} }
// ---- search and the changed-only lists ----
function balHay(e) { return e._h || (e._h = (balTabName(e.g) + ' ' + e.sub + ' ' + e.lab).replace(/<[^>]*>/g, ' ').toLowerCase()) }
// the settings to list: words of the search (all must match) and/or changed rows; scope: every tab, or tab t only
function balFind(q, chOnly, t) { const W_ = String(q || '').toLowerCase().split(/\s+/).filter(Boolean), L = []; if (!W_.length && !chOnly) return L;
  for (const e of BALR) { if (t && e.g != t) continue; if (chOnly && !balIsCh(e)) continue; if (balHid(e)) continue; if (W_.length) { const h = balHay(e); if (!W_.every(w => h.includes(w))) continue } L.push(e) }
  if (!t && W_.length) { const A = L.filter(e => e.g == BALT); if (A.length && A.length < L.length) return A.concat(L.filter(e => e.g != BALT)) }   // the tab you are on first
  return L }
function balListHtml(L, what, plain) {
  if (!L.length) return `<p class=note style="text-align:left;margin:8px 4px">${what}</p>`;
  let h = '', key = null; const n = plain ? L.length : Math.min(L.length, BALCAP);
  for (let i = 0; i < n; i++) { const e = L[i], k = e.g + '|' + e.sub; if (k !== key) { key = k; balSecs(e.g); h += `<h4 class="bsub bsh" data-q=1 onclick="balGo('${e.g}',${e._sj})" title="Open this section on its tab"><span class=bcr>${balEsc(balTabName(e.g))} ›</span> ${e.sub}<small>open ▸</small></h4>` } h += balRow(e) }
  if (plain) return h;
  return `<p class=note style="text-align:left;margin:6px 4px 0">${L.length} ${L.length == 1 ? 'setting' : 'settings'}${L.length > n ? ' · showing the first ' + n + ' — add a word to narrow it down' : ''}</p>` + h }
// the page's body: search results, a changed-only list, or the tab with its sections
function balBody(pre) {
  balInit(); const q = BALV.q.trim();
  if (q) return balListHtml(balFind(q, BALV.f > 0, BALV.f == 1 ? BALT : null), 'No setting matches “' + balEsc(q) + '”' + (BALV.f ? ' among the changed ones' + (BALV.f == 1 ? ' on this tab' : '') : '') + '. Try fewer or other words.');
  if (BALV.f == 3) return balMyHtml();
  if (BALV.f == 2) return balListHtml(balFind('', 1, null), "Nothing is changed: every setting is at the game's default.");
  if (BALV.f == 1) { let h = ''; for (const s of balSecs(BALT)) if (s.rows.some(balIsCh)) h += `<h4 class=bsub>${s.sub}</h4>` + balSecBody(BALT, s, 1); return (pre || '') + (h || `<p class=note style="text-align:left;margin:8px 4px">Nothing is changed on this tab.</p>`) }
  if (balViewOn(BALT)) return (pre || '') + balViewHtml(BALT);
  return (pre || '') + balSecs(BALT).map(s => balSecHtml(BALT, s)).join('') }
function balNavHtml() { const nT = BALR.filter(e => e.g == BALT && balIsCh(e)).length, nA = Object.keys(S.bal || {}).filter(k => BALM[k]).length, fb = (i, l) => `<button data-q=1 class="${BALV.f == i ? 'on' : ''}" onclick="balF(${i})">${l}</button>`;
  return `<div class=bnav><input type=search id=balq placeholder="Search all ${BALR.filter(e => !balHid(e)).length} settings…" value="${balEsc(BALV.q)}" oninput="balQ(this.value)" autocomplete=off autocapitalize=off spellcheck=false><div class="seg bflt">${fb(0, 'All')}${fb(1, 'Changed: tab (' + nT + ')')}${fb(2, 'Changed: all (' + nA + ')')}</div>${balFolds(BALT) && !BALV.f && !BALV.q ? `<div class=bfold><button data-q=1 onclick="balFoldAll(1)">Open all</button><button data-q=1 onclick="balFoldAll(0)">Fold all</button></div>` : ''}</div>` }
function balQ(v) { BALV.q = String(v || ''); try { const b = document.getElementById('balbody'); if (b) b.innerHTML = balBody(BALPREH) } catch (e) {} }
function balF(i) { BALV.f = i; sfx('click'); balOpen() }
// from a search result's heading: its tab, with that section open and in view
function balGo(t, j) { const s = balSecs(t)[j]; BALV.q = ''; BALV.f = 0; if (s && balViewOn(t)) { balViewGo(t, j); try { sv() } catch (e) {} } else if (s && balFolds(t)) { S.balv = S.balv || {}; (S.balv.o = S.balv.o || {})[balSecKey(t, s.sub)] = 1; try { sv() } catch (e) {} } sfx('click'); balOpen(t);
  try { const el = document.getElementById('bsec' + j); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }) } catch (e) {} }
var BALPREH = '';
