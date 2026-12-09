//# editor/zombie-looks-panel.js — Map Workshop: the "Zombie mix" section of the Map panel (the map's zombie looks) and of a selected spawn zone (its own override): preset, groups and outfits, women's share, colour variety, Brutes, horde preview, ZAP1- codes, saved presets
// ---------- the map's zombie mix in the editor ----------
// tg 'm': the map (ED.d.zl, the file's "zombieLooks"); 'z': the one selected spawn zone (its "looks"; none = the map's).
// Every change is one undo step. Specs are plain data (chars/zombie-pools.js).
const EDZL_BASE = 'suburb';                                        // a Workshop map's default mix
function edZlZone() { const E = ED, S = E && E.sel || []; return S.length == 1 && S[0].t == 'z' ? S[0].o : null }
function edZlSpec(tg) { const E = ED; if (!E) return null; if (tg == 'z') { const o = edZlZone(); return o && o.zl || null } return E.d.zl || null }
// what a target deals now (a zone without its own deals the map's)
function edZlEff(tg) { const s = edZlSpec(tg); return s || (tg == 'z' ? edZlSpec('m') : null) }
function edZlSet(tg, spec, n) {
  const E = ED; if (!E) return; spec = spec && Object.keys(spec).length ? spec : null; if (E) E.zlpvL = null;
  if (tg == 'z') { const o = edZlZone(); if (!o) return; return edMut(n, [o], () => { if (spec) o.zl = spec; else delete o.zl }) }
  edSet(E.d, { zl: spec || undefined }, n);
}
// the spec with its groups written out, ready to change one thing (starting from what is dealt now)
function edZlFull(tg) {
  const cur = edZlEff(tg), s = cur ? JSON.parse(JSON.stringify(cur)) : { preset: EDZL_BASE };
  if (!s.groups) { const P = zlResolve(s.preset ? { preset: s.preset } : null, EDZL_BASE); s.groups = P.groups.map(g => ({ n: g.n, w: g.w, out: Object.assign({}, g.out) })) }
  return s;
}
const edZlStd = () => Object.keys(ZLOUT).filter(k => !ZLOUT[k].big);
const edZlBig = () => Object.keys(ZLBIG.all);
function edZlHTML(tg) {
  const E = ED; tg = tg || 'm'; const own = edZlSpec(tg), eff = edZlEff(tg), P = zlResolve(eff, EDZL_BASE), pr = zlPresets(), dis = typeof EDDIS == 'string' && tg == 'z' ? EDDIS : '';
  const sel = own ? (own.groups || own.women != null || own.variety != null || own.big ? 'custom' : own.preset || '') : '';
  let h = `<h4>${tg == 'z' ? 'Zombie mix in this zone' : 'Zombie mix'}</h4>`;
  h += `<label class=edf title="Which zombies the map's waves wear (clothes, not the zombie types)"><span>Mix</span><select data-f="zlp:${tg}"${dis}>`
    + `<option value=""${sel === '' ? ' selected' : ''}>${tg == 'z' ? 'Same as the map' : 'Default (' + edEsc(ZLPOOL[EDZL_BASE].n) + ')'}</option>`
    + pr.map(p => `<option value="${p.id}"${sel === p.id ? ' selected' : ''}>${edEsc(p.n)}${p.own ? ' (mine)' : ''}</option>`).join('')
    + (sel == 'custom' ? `<option value=custom selected>Custom${own.preset ? ' (from ' + edEsc((pr.find(p => p.id == own.preset) || { n: own.preset }).n) + ')' : ''}</option>` : '') + `</select></label>`;
  if (tg == 'z' && !own) return h + `<p class=edhint>Zombies from this zone wear the map's mix. Pick a mix to give the zone its own (a hospital ward, a car park…).</p>`;
  // groups: weight and outfits
  const shown = (own && own.groups) || P.groups;
  shown.forEach((g, i) => {
    const w = Math.round(+g.w || 0);
    h += `<div class=edzlg style="border-left:2px solid #4a5;padding-left:6px;margin:6px 0"><div class=edrow title="How often this group is picked, against the others"><span class=edltl>${edEsc(g.n)}</span><input type=range data-f="zlg:${tg}:${i}" min=0 max=100 step=1 value="${Math.min(100, w)}" aria-label="${edEsc(g.n)} weight"${dis}><span class=edval id="edzlgv${tg}${i}">${w}</span></div>`;
    h += `<div class=edzlo style="display:grid;grid-template-columns:1fr 1fr;gap:0 6px">` + edZlStd().map(k => `<label class=edck title="${edEsc(ZLOUT[k].n)}"><input type=checkbox data-f="zlo:${tg}:${i}:${k}"${(g.out || {})[k] > 0 ? ' checked' : ''}${dis}> ${edEsc(ZLOUT[k].n.replace(/ \(.*$/, ''))}</label>`).join('') + `</div></div>`;
  });
  const wo = eff && eff.women != null, wv = wo ? Math.round(eff.women * 100) : 50, vv = Math.round((eff && eff.variety != null ? eff.variety : 1) * 100);
  h += `<label class=edck title="Off: as the outfits' own weights give"><input type=checkbox data-f="zlwon:${tg}"${wo ? ' checked' : ''}${dis}> Set the share of women</label>`;
  if (wo) h += `<div class=edrow><span class=edltl>Women</span><input type=range data-f="zlw:${tg}" min=0 max=100 step=5 value="${wv}" aria-label="Share of women"${dis}><span class=edval id="edzlwv${tg}">${wv}%</span></div>`;
  h += `<div class=edrow title="100%: every colour each outfit comes in; lower: fewer colours, a more uniform crowd"><span class=edltl>Colours</span><input type=range data-f="zlv:${tg}" min=0 max=100 step=5 value="${vv}" aria-label="Colour variety"${dis}><span class=edval id="edzlvv${tg}">${vv}%</span></div>`;
  const big = (eff && eff.big) || null;
  h += `<p class=edhint style="margin-bottom:0">Brutes wear:</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:0 6px">` + edZlBig().map(k => `<label class=edck><input type=checkbox data-f="zlb:${tg}:${k}"${!big || big[k] > 0 ? ' checked' : ''}${dis}> ${edEsc(ZLOUT[k].n.replace(/ \(.*$/, ''))}</label>`).join('') + `</div>`;
  h += `<div class=edrow><button data-a="zl:pv:${tg}" class="${E.zlpv == tg ? 'on' : ''}" title="12 zombies from this mix walking in a ring">Preview horde</button><button data-a="zl:copy:${tg}" title="Copy this mix as a ZAP1- code to share">Copy code</button><button data-a="zl:paste:${tg}" title="Use a ZAP1- code"${dis}>Paste code</button></div>`;
  h += `<div class=edrow><button data-a="zl:save:${tg}" title="Keep this mix as a preset for your other maps">Save as preset</button>${own && zlOwnPresets()[own.preset] && sel != 'custom' ? `<button data-a="zl:del:${tg}" class=red title="Delete this preset from your presets (maps using it go back to their default)">Delete preset</button>` : ''}<button data-a="zl:reset:${tg}" title="${tg == 'z' ? 'The zone wears the map\'s mix again' : 'Back to the default mix'}"${dis}>Reset</button></div>`;
  if (E.zlpv == tg) h += `<canvas id=edzlpv width=300 height=150 style="position:static;display:block;width:100%;height:auto;aspect-ratio:2/1;image-rendering:pixelated;background:#3c4a3a;border-radius:4px;margin:4px 0"></canvas>`;
  return h + `<p class=edhint>Types keep their skin (Walkers grey-green, Runners red); the mix only picks their clothes. Splitters and Splitlings keep their own outfits.</p>`;
}
// f: zlp (preset), zlg:i (group weight), zlo:i:id (outfit on/off), zlwon / zlw (women), zlv (colour variety), zlb:id (Brutes)
function edZlField(f, t, commit) {
  if (!/^zl[a-z]*:/.test(f || '')) return 0; const E = ED, a = f.split(':'), k = a[0], tg = a[1] == 'z' ? 'z' : 'm';
  const live = (id, v) => { const el = E.root && E.root.querySelector('#' + id); if (el) el.textContent = v };
  if (k == 'zlg' && !commit) { live('edzlgv' + tg + a[2], t.value); return 1 }
  if (k == 'zlw' && !commit) { live('edzlwv' + tg, t.value + '%'); return 1 }
  if (k == 'zlv' && !commit) { live('edzlvv' + tg, t.value + '%'); return 1 }
  if (!commit) return 1;
  if (k == 'zlp') { const v = String(t.value || ''); if (v == 'custom') return 1; edZlSet(tg, v ? { preset: v } : null, v ? 'Zombie mix: ' + ((zlPresets().find(p => p.id == v) || {}).n || v) : (tg == 'z' ? 'Zone uses the map\'s mix' : 'Default zombie mix')); return 1 }
  const s = edZlFull(tg);
  if (k == 'zlg') { const g = s.groups[+a[2]]; if (!g) return 1; g.w = cl(Math.round(+t.value || 0), 0, 100); edZlSet(tg, s, 'Zombie group weight'); return 1 }
  if (k == 'zlo') { const g = s.groups[+a[2]], id = a[3]; if (!g || !ZLOUT[id]) return 1; g.out = g.out || {}; if (t.checked) g.out[id] = g.out[id] > 0 ? g.out[id] : 1; else g.out[id] = 0;
    edZlSet(tg, s, (t.checked ? 'Add ' : 'Remove ') + ZLOUT[id].n.replace(/ \(.*$/, '')); return 1 }
  if (k == 'zlwon') { if (t.checked) s.women = .5; else delete s.women; edZlSet(tg, s, t.checked ? 'Set the share of women' : 'Women as the outfits give'); return 1 }
  if (k == 'zlw') { s.women = cl((+t.value || 0) / 100, 0, 1); edZlSet(tg, s, 'Share of women'); return 1 }
  if (k == 'zlv') { s.variety = cl((+t.value || 0) / 100, 0, 1); if (s.variety == 1) delete s.variety; edZlSet(tg, s, 'Colour variety'); return 1 }
  if (k == 'zlb') { const id = a[2]; if (!ZLOUT[id]) return 1; const b = s.big || edZlBig().reduce((o, q) => (o[q] = 1, o), {}); b[id] = t.checked ? 1 : 0;
    if (!edZlBig().some(q => b[q] > 0)) { edRight(); return edToast('Brutes need at least one outfit'), 1 }
    if (edZlBig().every(q => b[q] > 0)) delete s.big; else s.big = b; edZlSet(tg, s, 'Brute outfits'); return 1 }
  return 1;
}
function edZlClick(a) {
  if (!a.startsWith('zl:')) return 0; const E = ED, [, k, t0] = a.split(':'), tg = t0 == 'z' ? 'z' : 'm', q = id => E.root && E.root.querySelector('#' + id);
  if (k == 'pv') { E.zlpv = E.zlpv == tg ? 0 : tg; edRight(); if (E.zlpv) edZlPvRun(); return 1 }
  if (k == 'copy') { const code = zlCode(edZlEff(tg) || { preset: EDZL_BASE }); try { navigator.clipboard.writeText(code) } catch (e) {}
    edModal('Zombie mix code', `<p>Copied. Paste it in another map's Zombie mix, or share it.</p><textarea id=edzlc rows=3 readonly style="width:100%">${edEsc(code)}</textarea>`, [['Close', 'go', () => 0]]); return 1 }
  if (k == 'paste') { edModal('Use a zombie mix code', `<p>Paste a code that starts with ZAP1-.</p><textarea id=edzlc rows=3 style="width:100%"></textarea>`,
      [['Cancel', '', () => 0], ['Use it', 'go', () => { const el = q('edzlc'), r = zlUncode(el ? el.value : ''); if (!r.spec) return edToast(r.warn[0] || 'Not a zombie mix code'); edZlSet(tg, r.spec, 'Paste a zombie mix'); edToast(r.warn.length ? r.warn[0] : 'Zombie mix pasted') }]]); return 1 }
  if (k == 'save') { edModal('Save the zombie mix as a preset', `<p>Your presets show in every map's Zombie mix list.</p><label class=edf><span>Name</span><input id=edzln maxlength=30 value="${edEsc((ED.d.name || 'My') + ' mix')}"></label>`,
      [['Cancel', '', () => 0], ['Save preset', 'go', () => { const el = q('edzln'), id = zlPresetSave(el ? el.value : 'My mix', edZlEff(tg) || { preset: EDZL_BASE }); if (id) { edZlSet(tg, { preset: id }, 'Use preset ' + zlOwnPresets()[id].name); edToast('Saved: ' + zlOwnPresets()[id].name) } }]]); return 1 }
  if (k == 'del') { const s = edZlSpec(tg), id = s && s.preset; if (!id || !zlOwnPresets()[id]) return 1; const n = zlOwnPresets()[id].name;
    edModal('Delete preset', `<p>Delete your preset "${edEsc(n)}"? Maps using it go back to their default mix.</p>`, [['Cancel', '', () => 0], ['Delete', 'red', () => { zlPresetDel(id); edZlSet(tg, null, 'Delete preset ' + n) }]]); return 1 }
  if (k == 'reset') { edZlSet(tg, null, tg == 'z' ? 'Zone uses the map\'s mix' : 'Default zombie mix'); return 1 }
  return 1;
}
// the horde preview: runs while its canvas is in the panel
function edZlPvRun() {
  const E = ED; if (!E || E.zlpvOn) return; E.zlpvOn = 1; const t0 = performance.now();
  const step = () => { const c = E.root && E.root.querySelector('#edzlpv'); if (!E.zlpv || !c || ED !== E) { E.zlpvOn = 0; return }
    try { const tg = E.zlpv, key = JSON.stringify(edZlEff(tg)); if (!E.zlpvL || E.zlpvL.k !== key) E.zlpvL = { k: key, L: zlPvLooks(zlResolve(edZlEff(tg), EDZL_BASE), 12, 7) };
      const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); zlPvHorde(g, E.zlpvL.L, c.width, c.height, (performance.now() - t0) / 1000, 1) } catch (e) { E.zlpvOn = 0; return }
    requestAnimationFrame(step) };
  requestAnimationFrame(step);
}
