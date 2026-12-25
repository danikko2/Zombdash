// Zombdash headless loader: runs the built game (index.html) in Node with a fake browser (no drawing, no sound).
// Shared by tools and new test suites, so nobody has to paste the fake browser again. See docs/TOOLS.md.
//
//   const H = require('../../tools/lib/headless');           // from tests/suites/; '../lib/headless' from tools/
//   const G = H.loadGame({ expose: ['WP', 'CH', 'edAssets'] }); // game globals, after boot, for tools
//   H.runSuite(`...test code...`, { width: 1280 });           // a test suite: prints PASS/FAIL and the TOTAL line
//
// Test code given to runSuite runs inside the game's own scope (one block, so its names never clash with game globals).
// It is a template literal: no backticks inside, and double every backslash. It gets these helpers:
//   ok(cond, msg)   PASS/FAIL line; a FAIL is counted in errs
//   tick(n)         n frames of 16 ms (clock, intervals, timeouts and the main loop)
//   secs(s)         that many seconds of frames
//   near(a, b, e)   |a-b| < e
//   key(k)          a keydown with that key
//   boot()          the usual start: tutorial done, a named profile, first tap, intro skipped
//   docL, winL      document / window listeners by event name; errs (failures); ERRS is the game's own error list
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');

function gameCode(html) {
  const file = html || path.join(ROOT, 'index.html');
  if (!fs.existsSync(file)) throw new Error(file + ' not found: run node tools/build.js first');
  const s = fs.readFileSync(file, 'utf8');
  return s.slice(s.lastIndexOf('<script>') + 8, s.lastIndexOf('</script>'));
}

// Installs the fake browser on global and returns the listener / timer lists the game fills.
function fakeBrowser(o) {
  o = o || {};
  const env = { docL: {}, winL: {}, ivs: [], els: {} };
  global.NOW_ = 0; global.AT_ = 0; global.TQ = []; global.started = 0;
  global.ImageData = class { constructor(d) { this.data = d } };
  const grad = () => ({ addColorStop() {} });
  const ctx = new Proxy({}, { get: (t, k) => k == 'createRadialGradient' || k == 'createLinearGradient' || k == 'createConicGradient' ? grad
    : k == 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)).fill(120) })
    : k == 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) })
    : k == 'measureText' ? s => ({ width: String(s || '').length * 7 })
    : k == 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
    : (...a) => { if (global.__CTXREC) global.__CTXREC(k, a) },   // __CTXREC: a recorder (tools/lib/protect.js fingerprints what a map draws)
    set: (t, k, v) => { if (global.__CTXREC) global.__CTXREC('=' + String(k), [v]); return true } });
  const mkEl = () => ({ style: { setProperty() {} }, dataset: {}, innerHTML: '', className: '', classList: { add() {}, remove() {}, toggle() {}, contains() { return false } },
    getContext: () => ctx, toDataURL: () => '', addEventListener() {}, removeEventListener() {}, remove() {}, appendChild() {}, setAttribute() {},
    querySelector() { return null }, querySelectorAll() { return [] }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }), width: 0, height: 0 });
  global.document = { hidden: false, getElementById: id => env.els[id] || (env.els[id] = mkEl()), createElement: () => mkEl(),
    addEventListener(e, f) { (env.docL[e] = env.docL[e] || []).push(f) }, body: mkEl() };
  global.innerWidth = o.width || 1280; global.innerHeight = o.height || 800;
  global.addEventListener = (e, f) => { (env.winL[e] = env.winL[e] || []).push(f) };
  global.localStorage = o.storage || {}; global.requestAnimationFrame = () => {};   // o.storage: what the browser has saved (to test a restart)
  global.Image = class { constructor() { this.complete = true; this.naturalWidth = 1 } addEventListener() {} };
  global.performance = { now: () => global.NOW_ };
  const P_ = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ connect() {}, disconnect() {}, start() { global.started++ }, stop() {}, frequency: P_(), gain: P_(), detune: P_(), Q: P_(), pan: P_(),
    threshold: P_(), ratio: P_(), delayTime: P_(), playbackRate: P_(), curve: null, type: '', setPeriodicWave() {}, buffer: null, loop: false });
  global.AudioContext = class { constructor() { this.state = 'running'; this.sampleRate = 8000; this.destination = {} } get currentTime() { return global.AT_ }
    createGain() { return node() } createOscillator() { return node() } createBiquadFilter() { return node() } createBufferSource() { return node() } createDelay() { return node() } createWaveShaper() { return node() } createConvolver() { return node() }
    createStereoPanner() { return node() } createDynamicsCompressor() { return node() } createPeriodicWave() { return {} }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) } } resume() { return Promise.resolve() } };
  global.setInterval = f => { env.ivs.push(f); return env.ivs.length };
  global.setTimeout = (f, ms) => { global.TQ.push([global.AT_ + (ms || 0) / 1000, f]); return global.TQ.length };
  global.clearTimeout = () => {}; global.clearInterval = () => {};
  return env;
}

const PRELUDE = `
if(typeof BALV!='undefined')BALV.all=1; // Game Balance: every section open, so tests that read a tab see every row (balance-nav tests turn it off)
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
const tick=(n)=>{for(let i=0;i<n;i++){AT_+=.016;NOW_+=16;for(const f of ivs)f();for(let q=TQ.length-1;q>=0;q--)if(TQ[q][0]<=AT_){const g=TQ[q][1];TQ.splice(q,1);g()}loop(NOW_)}};
const secs=s=>tick(Math.round(s/.016));
const near=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
const key=k=>{for(const f of winL.keydown||[])f({key:k,target:null,preventDefault(){}})};
const boot=()=>{S.tut=1;S.ac.name=S.ac.name||'Tester';if(docL.pointerdown)docL.pointerdown[0]();endIntro()};
`;

// Loads the game and returns { name: value } for every global named in o.expose (values as they are after boot).
// o.quiet (default true) hides the game's console output while it loads.
function loadGame(o) {
  o = o || {};
  const env = fakeBrowser(o), names = (o.expose || []).filter(n => /^[A-Za-z_$][\w$]*$/.test(n));
  const body = gameCode(o.html) + '\n;return {' + names.map(n => n + ':typeof ' + n + "=='undefined'?undefined:" + n).join(',') + '}';
  const keep = [console.log, console.error, console.warn];
  if (o.quiet !== false) console.log = console.error = console.warn = () => {};
  try { return new Function('docL', 'ivs', 'winL', body)(env.docL, env.ivs, env.winL) }
  finally { [console.log, console.error, console.warn] = keep }
}

// Runs test code inside the game and prints the TOTAL line tests/run.js looks for.
// o.html: the built page (default: the file named on the command line, else index.html); o.width / o.height: screen size.
function runSuite(test, o) {
  o = o || {};
  const env = fakeBrowser(o), errs = [];
  const body = gameCode(o.html || process.argv[2]) + ';\n{' + PRELUDE + test + '\n}\nconsole.log("TOTAL errors",errs.length,errs);';
  new Function('docL', 'ivs', 'errs', 'winL', body)(env.docL, env.ivs, errs, env.winL);
  return errs;
}

module.exports = { gameCode, fakeBrowser, loadGame, runSuite, ROOT };
