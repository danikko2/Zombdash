// What a synthesized sound effect (`SF`, src/js/audio/sound.js and the modules that add to it) is like, in numbers, for when nobody can listen: each one is rendered by the real code into a buffer
// (OfflineAudioContext) and measured: how long, how loud (peak and the loudest tenth of a second), how bright (the middle of its spectrum), whether it clips, clicks at its end or is silent.
//   node tools/sound-check.js                      everything that stands out from the rest
//   node tools/sound-check.js gill prtbang         the sounds whose names begin so, beside the usual range of all of them
//   … --wav OUT.wav                                the same ones after each other in a file to listen to, half a second between them
// Recorded sounds (audio files) are not covered. Playwright, like tools/film.js.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), opt = n => { const i = A.indexOf('--' + n); return i < 0 ? null : A.splice(i, 2)[1] };
const wav = opt('wav'), html = path.resolve(opt('html') || path.join(ROOT, 'index.html')), want = A.filter(a => !a.startsWith('--'));
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), pg = await b.newPage();
  await pg.route('**/*', r => { const u = r.request().url(); return u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:') ? r.continue() : r.abort() });
  await pg.goto('file://' + html); await pg.waitForTimeout(700);
  const R = await pg.evaluate(async ([want, wav]) => {
    const SR = 44100, keep = {}, out = [], names = Object.keys(SF).filter(k => typeof SF[k] == 'function'); for (const k of ['c', 'nb', 'p25', 'p12']) keep[k] = AU[k];
    const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] } } for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + l / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y } } };
    const all = [];
    for (const n of names) {
      const c = new OfflineAudioContext(1, SR * 4, SR); AU.c = c; const nb = c.createBuffer(1, SR, SR), d = nb.getChannelData(0); for (let i = 0; i < SR; i++) d[i] = Math.random() * 2 - 1; AU.nb = nb; AU.p25 = pwave(.25); AU.p12 = pwave(.125);
      let said = 0, err = ''; try { said = SF[n](.02, c.destination) } catch (e) { err = e.message } const s = (await c.startRendering()).getChannelData(0);
      let pk = 0, end = 0, bad = 0; for (let i = 0; i < s.length; i++) { const v = Math.abs(s[i]); if (!(v < 99)) bad = 1; if (v > pk) pk = v; if (v > .004) end = i } const w = SR / 10 | 0; let ld = 0; for (let i = 0; i + w <= s.length; i += w >> 2) { let e = 0; for (let k = i; k < i + w; k++) e += s[k] * s[k]; ld = Math.max(ld, Math.sqrt(e / w)) }
      const N = 1 << 15, re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (s[i + 800] || 0); fft(re, im); let a = 0, m = 0; for (let i = 1; i < N / 2; i++) { const e = re[i] * re[i] + im[i] * im[i]; a += e; m += e * i * SR / N }
      let jump = 0; const e0 = Math.max(0, end - 200); for (let i = e0; i < Math.min(s.length - 1, end + 200); i++) jump = Math.max(jump, Math.abs(s[i + 1] - s[i]));
      const o = { n, len: end / SR - .02, said, pk, ld, hz: a ? m / a : 0, bad, err, jump }; all.push(o); if (wav && want.length && want.some(q => n.startsWith(q))) out.push(Array.from(s.slice(0, end + SR / 2 | 0), v => Math.max(-1, Math.min(1, v)) * 32767 | 0)) }
    Object.assign(AU, keep); return { all, out }
  }, [want, !!wav]); await b.close();
  const q = (k, u) => { const L = R.all.map(o => o[k]).sort((a, b) => a - b); return L[Math.floor(u * (L.length - 1))] }, f = (v, n = 2) => v.toFixed(n), lim = { pk: [q('pk', .05), q('pk', .95)], ld: [q('ld', .05), q('ld', .95)], hz: [q('hz', .05), q('hz', .95)] };
  const say = o => { const W = []; if (o.err) W.push('ERROR ' + o.err); if (o.bad) W.push('not a number'); if (o.pk < .02) W.push('silent'); if (o.pk > 1.6) W.push('clips'); if (o.ld > lim.ld[1] * 1.25) W.push('louder than nearly all'); if (o.ld < lim.ld[0] * .7) W.push('softer than nearly all'); if (o.jump > .12) W.push('clicks at its end'); return W };
  const row = o => `${o.n.padEnd(16)} ${f(o.len).padStart(5)} s  peak ${f(o.pk)}  loud ${f(o.ld, 3)}  ${String(Math.round(o.hz)).padStart(5)} Hz  ${say(o).join(', ')}`;
  console.log(`${R.all.length} sounds; nearly all lie between: peak ${lim.pk.map(v => f(v)).join('–')}, loud ${lim.ld.map(v => f(v, 3)).join('–')}, ${lim.hz.map(v => Math.round(v)).join('–')} Hz`);
  for (const o of want.length ? R.all.filter(o => want.some(w => o.n.startsWith(w))) : R.all.filter(o => say(o).length)) console.log(row(o));
  if (wav && R.out.length) { const S = Buffer.from(Int16Array.from(R.out.flat()).buffer), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + S.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(S.length, 40); fs.writeFileSync(wav, Buffer.concat([h, S])); console.log('wrote', wav) }
})().catch(e => { console.error(e); process.exit(1) });
