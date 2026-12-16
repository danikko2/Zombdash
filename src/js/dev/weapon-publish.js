//# dev/weapon-publish.js — DEVELOPER ONLY (@dev: left out of public builds). In the Weapon Editor's FILE… dialog, with the local helper (tools/dev.js):
//#   APPLY TO THE GAME: this weapon's picture, points, hold and changed numbers are written to src/js/data/weapon-edits.js through
//#     tools/lib/weapon-publish.js, after a summary of what changed. The file is backed up; the weapon's own tables and drawn art are never touched.
//#   RESTORE THE GAME'S ORIGINAL: its entry is removed, so the weapon is as its tables say again.   PUSH TO GITHUB: dev/git-push.js.
// Hooks in editor/weapon-editor.js: weDevFile, weDevOn (typeof checks). Only the game's own weapons: a weapon of your own is not in the store, and adding one is a decision for the owner.
const weDevCan = E => typeof mpOn == 'function' && mpOn() && !E.host.we.src.mine;
// what differs from the weapon in the game now: → {look: 0|1, st: {changed numbers}, lines: [plain words]}
function weDevDiff(E) {
  const X = E.host.we, L = weNow(E), G = X.src.look, a = X.src.st, b = E.D.ext.st, st = {}, lines = []; if (!L) return { look: 0, st, lines, empty: 1 };
  const same = L.b.w == G.b.w && L.b.h == G.b.h && peSame(L.b, G.b), pts = JSON.stringify(L.pts) == JSON.stringify(G.pts), hold = L.cls == G.cls && L.hold == G.hold && (L.kick == null ? null : +L.kick) === (G.kick == null ? null : +G.kick);
  if (!same) lines.push('the picture (' + L.b.w + ' × ' + L.b.h + ' px)'); if (!pts) lines.push('the grip points'); if (!hold) lines.push('how it is held' + (L.kick !== G.kick ? ' and its recoil' : ''));
  for (const k of ['n', 'amt', 'fsn', 'nf'].concat(WXK)) if (b[k] !== a[k] && !(+b[k] === +a[k] && typeof b[k] != 'string')) { st[k] = b[k]; const F = WXF.find(q => q[0] == k); lines.push((F ? F[1].toLowerCase() : k == 'n' ? 'name' : k == 'amt' ? 'ammo' : k == 'fsn' ? 'firing sound' : 'muzzle flash') + ': ' + a[k] + ' → ' + b[k]) }
  if (b.x) for (const k in b.x) if (typeof WP[X.slot][k] == 'number' && +b.x[k] !== WP[X.slot][k]) { (st.x = st.x || {})[k] = +b.x[k]; const F = weXRow(E, 'x_' + k); lines.push((F ? F[1].toLowerCase() : k) + ': ' + WP[X.slot][k] + ' → ' + b.x[k]) }
  return { look: same && pts && hold ? 0 : 1, st, lines };
}
function weDevFile(E) {
  if (!weDevCan(E)) return ''; const n = weDevDiff(E).lines.length, row = (a, t, d) => `<button class="pefb dev" data-a="host:${a}"><b>${t}</b><small>${d}</small></button>`, was = typeof WXORIG != 'undefined' && WXORIG[E.host.we.slot];
  return `<span class=pek style="margin:8px 0 0">DEVELOPER</span>${row('devapply', 'APPLY TO THE GAME', n ? 'Write this weapon into the game for every player (src/js/data/weapon-edits.js). You see what changed first, and the file is backed up.' : 'Nothing differs from the weapon in the game yet.')}${row('devrevert', 'RESTORE THE GAME\'S ORIGINAL', was ? 'Take the applied changes off this weapon, so it is as it was first made.' : 'This weapon has no applied changes: the game has its original.')}${row('devpush', 'PUSH TO GITHUB', 'Send what has been applied to GitHub.')}`;
}
function weDevOn(a, E) { if (!weDevCan(E)) return; if (a == 'devapply') return weDevAsk(E); if (a == 'devrevert') return weDevRevertAsk(E); if (a == 'devpush' && typeof gpOpen == 'function') return gpOpen() }
function weDevAsk(E) {
  if (E.D.fl) { peDrop(E.D); peChanged2(1) } const X = E.host.we, d = weDevDiff(E);
  if (d.empty) return peAsk('Nothing to apply', '<p>The picture is empty.</p>', [['OK', 'go']]);
  if (!d.lines.length) return peAsk('Nothing to apply', '<p>This weapon is the same as the one in the game.</p>', [['OK', 'go']]);
  const nums = Object.keys(d.st).some(k => k != 'n' && k != 'fsn');
  peAsk('Apply the ' + peEsc(WP[X.slot].n) + ' to the game?', `<p>This changes the weapon for every player. What changes:</p><p class=pesm style="max-height:170px;overflow:auto">${d.lines.map(peEsc).join('<br>')}</p>${nums ? '<p class=pesm><b>Gameplay numbers change.</b> Tests that pin the old numbers will need updating before a push.</p>' : ''}
<label class=pefn><span>What changed (for the log)</span><input type=text data-f=note maxlength=200 placeholder="e.g. shorter barrel, held one pixel higher"></label><p class=pesm>The edits file is backed up, and the weapon as first made stays in the game's tables so it can be restored. Nothing goes to GitHub until PUSH TO GITHUB.</p>`,
    [['CANCEL', ''], ['APPLY TO THE GAME', 'go', f => weDevApply(E, f.note)]]);
}
async function weDevApply(E, note) {
  const X = E.host.we, i = X.slot, d = weDevDiff(E), L = weNow(E); if (!L || !d.lines.length) return; peTip('Applying…'); let r;
  const body = { i, name: WP[i].n, st: d.st, note: note || '' }; if (d.look) body.look = { w: L.b.w, h: L.b.h, b64: peB64(L.b.d), pts: L.pts, cls: L.cls, hold: L.hold, kick: L.kick };
  try { r = await mpApi('weapons/publish', body) } catch (e) { r = mpDown(e) } if (PED !== E) return;
  if (!r.ok) return peAsk('Not applied', '<p>' + peEsc((r.errors || ['The helper did not answer.']).join(' ')) + '</p>', [['OK', 'go']]);
  // this page's game takes it on too, and it becomes the editor's "original"
  const O = wxOrigKeep(i); if (d.look) { if (!O.look) O.look = wxLookKeep(i); wxLook(i, L) } if (!O.st) O.st = wxKeep(i); wxPut(i, d.st); weDevBal(i);
  await weDevAdopt(E); peTip('Applied to the ' + WP[i].n + ': ' + r.file + '. It is in the game on this computer; PUSH TO GITHUB puts it online.');
}
// Game Balance's idea of "default" for this weapon follows what the game now has
function weDevBal(i) { try { balInit(); for (const e of BALR) if (e.o === WP[i] || ((e.o === MAG || e.o === RLT) && +e.f === i)) BALD[e.k] = e.o[e.f] } catch (e) {} }
async function weDevAdopt(E) {
  const X = E.host.we, D = E.D, src = weSrcGame(X.slot); if (!src) return; X.src = src; E.host.title = D.title = src.name; X.xr = null;
  D.orig = [peCopy(D.frames[0])]; D.ext0 = JSON.stringify(D.ext); await peDraftClear(D.id); peSaved(D); D.ver++; X.lkv = ''; E.pv.sig = ''; peUIHead(); peUIHost(); peUIFrame(); peRedraw();
}
function weDevRevertAsk(E) {
  const X = E.host.we, i = X.slot;
  if (!(typeof WXORIG != 'undefined' && WXORIG[i])) return peAsk('Nothing to restore', '<p>The ' + peEsc(WP[i].n) + ' has no applied changes: the game already has its original.</p>', [['OK', 'go']]);
  peAsk('Restore the game\'s original ' + peEsc(WP[i].n) + '?', `<p>The changes applied to this weapon are taken out of <b>src/js/data/weapon-edits.js</b>, so its picture, hold and numbers are as first made. The file is backed up first.</p><p class=pesm>What you have open here stays as it is, as unsaved changes you can keep as a draft or undo.</p>`,
    [['CANCEL', ''], ['RESTORE THE ORIGINAL', 'go', async () => { let r; try { r = await mpApi('weapons/revert', { i, name: WP[i].n }) } catch (e) { r = mpDown(e) } if (PED !== E) return; if (!r.ok) return peAsk('Not restored', '<p>' + peEsc((r.errors || ['The helper did not answer.']).join(' ')) + '</p>', [['OK', 'go']]);
      const O = WXORIG[i]; if (O.look) wxLookBack(i, O.look); if (O.st) wxBack(i, O.st); delete WXORIG[i]; weDevBal(i);
      const src = weSrcGame(i), D = E.D; if (src) { X.src = src; X.xr = null; const lay = weLay(src.look, src.st, { w: D.w, h: D.h }); if (src.look.b.w <= D.w && src.look.b.h <= D.h) { D.orig = [lay.frame]; D.ext0 = JSON.stringify(lay.ext) } }
      D.mark = -1; D.ver++; X.lkv = ''; E.pv.sig = ''; peUIHead(); peUIHost(); peUIFrame(); peRedraw(); peTip('The game has its original ' + WP[i].n + ' again. RESTORE ORIGINAL puts your open copy back to it too.') }]]);
}
