#!/usr/bin/env node
// Builds src/assets/sounds/lobby-music.mp3 from the owner's startup and lobby WAVs (48 kHz, 16-bit, stereo).
//   node tools/gen/audio/lobby.js FIRST.wav LOOP.wav [out.mp3]     (needs ffmpeg on the computer; only for making the file)
// FIRST = the logo intro with the first pass of the lobby theme after it; LOOP = the part that repeats, as long as that first pass.
// The game plays one file with one source: FIRST, then LOOP's opening HEAD seconds, then it jumps back into the first pass at the
// same place in the tune. So no splice falls on the edge of a file, where MP3 padding or resampling could click.
// It prints the numbers for LBM in src/js/audio/lobby-music.js.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const HEAD = 3.5, PAD = .2, INTRO = 317802, RATE = 48000, F = 4;   // INTRO: samples before the lobby theme (audio_timing.json)
function wav(p) {
  const b = fs.readFileSync(p); let o = 12, d = null;
  if (b.toString('latin1', 0, 4) != 'RIFF') throw new Error(p + ' is not a WAV');
  while (o + 8 <= b.length) {
    const id = b.toString('latin1', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id == 'fmt ' && (b.readUInt16LE(o + 10) != 2 || b.readUInt32LE(o + 12) != RATE || b.readUInt16LE(o + 22) != 16)) throw new Error(p + ': needs 48 kHz, 16-bit, stereo');
    if (id == 'data') d = b.subarray(o + 8, o + 8 + n);
    o += 8 + n + (n & 1);
  }
  return d;
}
const [first, loop, out = path.join(__dirname, '../../../src/assets/sounds/lobby-music.mp3')] = process.argv.slice(2);
if (!loop) { console.error('node tools/gen/audio/lobby.js FIRST.wav LOOP.wav [out.mp3]'); process.exit(1) }
const A = wav(first), B = wav(loop), L = B.length / F;
if (A.length / F != INTRO + L) throw new Error('FIRST must be the intro and one pass as long as LOOP');
// where it jumps back, the first pass must already be the same as LOOP
let worst = 0; for (let i = Math.round((HEAD - .25) * RATE) * F; i < (HEAD + PAD) * RATE * F; i += 2) worst = Math.max(worst, Math.abs(A.readInt16LE(INTRO * F + i) - B.readInt16LE(i)));
if (worst > 4) throw new Error('the first pass differs from LOOP at the jump (by ' + worst + '): raise HEAD');
const raw = path.join(os.tmpdir(), 'lobby-' + process.pid + '.raw');
fs.writeFileSync(raw, Buffer.concat([A, B.subarray(0, Math.round((HEAD + PAD) * RATE) * F)]));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '2', '-i', raw, '-c:a', 'libmp3lame', '-b:a', '256k', '-map_metadata', '-1', out]);
fs.unlinkSync(raw);
console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB', JSON.stringify({ intro: INTRO / RATE, loop: L / RATE, head: HEAD }));
