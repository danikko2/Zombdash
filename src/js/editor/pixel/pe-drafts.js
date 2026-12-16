//# editor/pixel/pe-drafts.js — The shared pixel editor's drafts: Save Draft and the automatic recovery copy, both kept on the device (IndexedDB) and never written over the original asset
// ---------- pixel editor: drafts and recovery ----------
// A draft holds only the frames that differ from the original, so opening an asset is always "the original, plus your changes".
// 'pedraft:<id>' is what SAVE DRAFT wrote; 'perec:<id>' is the recovery copy written a moment after every edit and
// removed when the work is saved or put back, so a crash or a closed tab loses nothing.
function peB64(u) { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s) }
function peUnB64(t) { const s = atob(t), u = new Uint8ClampedArray(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u }
function peDraftPack(D) { const ch = []; D.frames.forEach((b, f) => { if (D.orig[f] && !peSame(b, D.orig[f])) ch.push([f, peB64(b.d)]) }); const r = { t: Date.now(), w: D.w, h: D.h, n: D.frames.length, ch }; if (peExtChanged(D)) r.x = JSON.stringify(D.ext); return r }
const peDraftHas = r => !!r && ((r.ch && r.ch.length > 0) || typeof r.x == 'string');
// put a draft's frames onto the document (it must be for the same frame size); returns how many frames it changed
function peDraftApply(D, rec) { if (!rec || rec.w != D.w || rec.h != D.h || !Array.isArray(rec.ch)) return 0; let n = 0; for (const [f, t] of rec.ch) { const b = D.frames[f]; if (!b) continue; let u; try { u = peUnB64(t) } catch (e) { continue } if (u.length != b.d.length) continue; b.d.set(u); n++ } if (typeof rec.x == 'string') { try { peExtSet(D, rec.x); n++ } catch (e) {} } if (n) D.ver++; return n }
async function peDraftLoad(id) { let draft = null, rec = null; try { draft = await msGet('kv', 'pedraft:' + id) } catch (e) {} try { rec = await msGet('kv', 'perec:' + id) } catch (e) {} return { draft: draft || null, rec: rec || null } }
// every write waits for the one before it, so a recovery copy that was on its way can never land after the save that replaces it
let PEWQ = Promise.resolve();
const peSeq = f => { const r = PEWQ.then(f, f); PEWQ = r.catch(() => {}); return r };
// SAVE DRAFT: the document as it stands becomes the saved draft (no draft is kept when it equals the original)
function peDraftSave(D) { return peSeq(async () => { if (D.fl) peDrop(D); const r = peDraftPack(D); await msWrite(peDraftHas(r) ? [['put', 'kv', Object.assign({ k: 'pedraft:' + D.id }, r)], ['del', 'kv', 'perec:' + D.id]] : [['del', 'kv', 'pedraft:' + D.id], ['del', 'kv', 'perec:' + D.id]]); peSaved(D); return r.ch.length + (r.x ? 1 : 0) }) }
// the recovery copy: written while there is unsaved work, removed when there is none (decided at the moment it is written)
function peRecWrite(D) { return peSeq(async () => { try { if (peDirty(D) || D.fl) await msWrite([['put', 'kv', Object.assign({ k: 'perec:' + D.id }, peDraftPack(D))]]); else await msWrite([['del', 'kv', 'perec:' + D.id]]) } catch (e) {} }) }
function peRecClear(id) { return peSeq(async () => { try { await msWrite([['del', 'kv', 'perec:' + id]]) } catch (e) {} }) }
function peDraftClear(id) { return peSeq(async () => { try { await msWrite([['del', 'kv', 'pedraft:' + id], ['del', 'kv', 'perec:' + id]]) } catch (e) {} }) }
