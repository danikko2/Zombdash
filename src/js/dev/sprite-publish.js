//# dev/sprite-publish.js — DEVELOPER ONLY (@dev: left out of public builds). In the Sprite Editor's FILE… dialog, with the local helper (tools/dev.js):
//#   APPLY TO THE GAME: the sheet as it looks now is written to src/assets/chars/<id>.png through tools/lib/sprite-publish.js,
//#     after a summary of what changed. The old file is backed up and the game's first sheet is kept as the original.
//#   RESTORE THE GAME'S ORIGINAL: that original put back.   PUSH TO GITHUB: dev/git-push.js.
// Hooks in editor/sprite-editor.js: seDevFile, seDevOn (typeof checks).
const seDevCan = E => typeof mpOn == 'function' && mpOn() && !!E.host.se.D0 && !E.host.se.src.mine;
function seDevFile(E, n) {
  if (!seDevCan(E)) return ''; const id = E.host.se.src.base, row = (a, t, d) => `<button class="pefb dev" data-a="host:${a}"><b>${t}</b><small>${d}</small></button>`;
  return `<span class=pek style="margin:8px 0 0">DEVELOPER</span>${row('devapply', 'APPLY TO THE GAME', n ? 'Write this sheet into the game for every player (src/assets/chars/' + id + '.png). You see what changed first, and the old file is backed up.' : 'Nothing differs from the game\'s sheet yet.')}${row('devrevert', 'RESTORE THE GAME\'S ORIGINAL', 'Put ' + id + '.png back to the sheet from before the first APPLY.')}${row('devpush', 'PUSH TO GITHUB', 'Send what has been applied to GitHub.')}`;
}
function seDevOn(a, E) { if (!seDevCan(E)) return; if (a == 'devapply') return seDevAsk(E); if (a == 'devrevert') return seDevRevertAsk(E); if (a == 'devpush' && typeof gpOpen == 'function') return gpOpen() }
// what changed, frame by frame, before anything is written
function seDevSummary(E) { const D = E.D, L = []; let frames = 0, px = 0; D.strips.forEach(s => { const q = s.f.map(f => [f, peChanged(D, [f])]).filter(x => x[1]); if (q.length) { frames += q.length; px += q.reduce((n, x) => n + x[1], 0); L.push('<b>' + peEsc(s.n) + ':</b> ' + q.map(([f, n]) => peEsc(D.label(f)) + ' (' + n + ')').join(', ')) } }); return { frames, px, html: L.join('<br>') } }
function seDevAsk(E) {
  if (E.D.fl) { peDrop(E.D); peChanged2(1) } const id = E.host.se.src.base, S_ = seDevSummary(E);
  if (!S_.px) return peAsk('Nothing to apply', '<p>This sheet is the same as the one in the game.</p>', [['OK', 'go']]);
  peAsk('Apply ' + peEsc(E.D.title) + ' to the game?', `<p>This replaces <b>src/assets/chars/${id}.png</b> for every player. <b>${S_.px}</b> pixel${S_.px == 1 ? '' : 's'} in <b>${S_.frames}</b> frame${S_.frames == 1 ? '' : 's'} change:</p><p class=pesm style="max-height:150px;overflow:auto">${S_.html}</p>
<label class=pefn><span>What changed (for the log)</span><input type=text data-f=note maxlength=200 placeholder="e.g. thinner left leg on the west walk"></label><p class=pesm>The old file is backed up, and the game's original is kept so it can be restored. Nothing goes to GitHub until PUSH TO GITHUB.</p>`,
    [['CANCEL', ''], ['APPLY TO THE GAME', 'go', f => seDevApply(E, f.note)]]);
}
async function seDevApply(E, note) {
  const X = E.host.se, D0 = X.D0, id = X.src.base, atlas = peCopy(seAtlasJoin(E.D.frames, X.src.j)); peTip('Applying…'); let r;
  try { r = await mpApi('chars/publish', { id, w: atlas.w, h: atlas.h, rgba: peB64(atlas.d), note: note || '' }) } catch (e) { r = mpDown(e) } if (PED !== E) return;
  if (!r.ok) return peAsk('Not applied', '<p>' + peEsc((r.errors || ['The helper did not answer.']).join(' ')) + '</p>', [['OK', 'go']]);
  await seDevAdopt(E, atlas); peTip('Applied: ' + r.file + ' (' + r.pixels + ' pixel' + (r.pixels == 1 ? '' : 's') + '). It is in the game on this computer; PUSH TO GITHUB puts it online.');
}
// after the game's file changed: this page's copy of the character becomes that sheet, and so does the editor's "original"
async function seDevAdopt(E, atlas) {
  const X = E.host.se, D0 = X.D0, D = E.D, F = seAtlasCut(atlas, X.src.j); D.orig = F.map(peCopy); X.oatlas = null; X.pb.orig = {}; D0.px = atlas; D0.pb = {}; D0.pv = {};
  try { const u = URL.createObjectURL(new Blob([await sePng(atlas)], { type: 'image/png' })); D0.src = u; delete CRIM[D0.j.id] } catch (e) {}
  await peDraftClear(D.id); peSaved(D); D.ver++; peUIHead(); peUIFrame(); peRedraw();
}
function seDevRevertAsk(E) {
  const id = E.host.se.src.base;
  peAsk('Restore the game\'s original ' + peEsc(E.D.title) + '?', `<p><b>src/assets/chars/${id}.png</b> goes back to the sheet from before the first APPLY. The sheet in the game now is backed up first.</p><p class=pesm>What you have open here stays as it is, as unsaved changes you can keep as a draft or undo.</p>`,
    [['CANCEL', ''], ['RESTORE THE ORIGINAL', 'go', async () => { let r; try { r = await mpApi('chars/revert', { id }) } catch (e) { r = mpDown(e) } if (PED !== E) return; if (!r.ok) return peAsk('Not restored', '<p>' + peEsc((r.errors || ['The helper did not answer.']).join(' ')) + '</p>', [['OK', 'go']]);
      const d = peUnB64(r.rgba), X = E.host.se, D0 = X.D0, atlas = { w: r.w, h: r.h, d }, F = seAtlasCut(atlas, X.src.j); E.D.orig = F; X.oatlas = null; X.pb.orig = {}; D0.px = peCopy(atlas); D0.pb = {}; D0.pv = {};
      try { const u = URL.createObjectURL(new Blob([await sePng(atlas)], { type: 'image/png' })); D0.src = u; delete CRIM[D0.j.id] } catch (e) {}
      E.D.mark = -1; E.D.ver++; peUIHead(); peUIFrame(); peRedraw(); peTip('The game has its original ' + E.D.title + ' again. RESTORE ORIGINAL on the right puts your open copy back to it too.') }]]);
}
