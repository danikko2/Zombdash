//# chars/zombie-looks.js — zombie looks: zombies built from parts, baked once into a picture sheet, drawn like the old sprites
// A look is one zombie's appearance: body family, sex, skin (set by the zombie type), head and hair colour, top, bottom,
// shoes. Looks come from the map's pool (ZLPOOL) by weighted, seeded random picks: every wave deals its zombies from a
// short list of looks (ZLN of them), so a horde varies without a picture per zombie, and the same seed gives every player
// the same zombies (online play only needs the seed and one small number per zombie, z.lk).
// Each look is baked once (zlBake): 5 drawn directions x every frame, into a slot of one shared page (zlPut), kept in a
// small cache (ZLMAX looks, least recently used goes first). Drawing a zombie is then one image copy, like the old sprites (zFr / zsp / csZ).
// The parts are in chars/zombie-parts.js (drawn) and chars/zombie-bodies.js (from ChatGPT atlases, made by
// tools/gen/zombies/from-atlas.js); legs and arms come from the rig below (the same approach as Dave's walk).
// Only the types in ZLTYPE are drawn this way; the rest keep their old sprites. Test mode: "Old zombie looks" switches back.
const ZLDIR = ['E', 'SE', 'S', 'SE', 'E', 'NE', 'N', 'NE'];      // the drawn picture for each of the 8 directions
const ZLFLIP = [0, 0, 0, 1, 1, 1, 0, 0];                          // these directions are the picture mirrored
const ZLD5 = ['S', 'SE', 'E', 'NE', 'N'];                         // drawn directions (rows of a sheet)
const ZLTH = { E: 0, SE: 1, S: 2, NE: 7, N: 6 };                  // their facing, in eighths of a turn (screen angle)
const ZLCW = 32, ZLCH = 46, ZLAX = 16, ZLAY = 44, ZLKG = .5;       // cell, feet anchor, ground foreshortening (as Dave)
// baked frames have ZLBP px of room each side (ZLBW wide, feet at ZLBX): a wide body swaying or a crawler reaching past the
// 32 px drawing cell is not cut off. All drawing coordinates stay in the 32 px cell (the buffers carry the offset, b.m).
const ZLBP = 4, ZLBW = ZLCW + 2 * ZLBP, ZLBX = ZLAX + ZLBP;
// frames: columns of a sheet
const ZLFR = { idle: [0, 2], walk: [2, 8], atk: [10, 4] }, ZLCOLS = 14;
// body geometry per drawn direction (Dave's): torso centre, shoulder row, half shoulder width
const ZLBODY = { E: { cx: 15.5, half: 5 }, SE: { cx: 16, half: 5.5 }, S: { cx: 16, half: 6.5 }, NE: { cx: 16, half: 5.5 }, N: { cx: 16, half: 6.5 } };
const ZLSHY = 20, ZLARM = { up: 5, lo: 5.4, r: 1.3 };
// colours that never change, and the ramps letters can take (light to dark)
const ZLFIX = { '#': [36, 26, 23], e: [226, 220, 170], p: [36, 26, 23], t: [214, 206, 176], m: [92, 20, 20], r: [150, 30, 28], R: [104, 22, 22] };
const ZLRAMP = {
  skin: { walker: [[171, 154, 106], [148, 132, 90], [126, 112, 77], [87, 76, 52]], runner: [[214, 128, 108], [184, 94, 82], [142, 64, 60], [98, 42, 42]], splitter: [[118, 150, 226], [86, 116, 206], [62, 86, 170], [40, 58, 122]] },
  hair: { black: [[72, 64, 62], [46, 40, 38], [28, 24, 23]], dkbrown: [[92, 74, 62], [64, 50, 43], [42, 32, 28]], brown: [[128, 90, 58], [94, 64, 42], [62, 42, 28]],
    blonde: [[206, 176, 112], [164, 132, 80], [118, 92, 56]], grey: [[168, 166, 158], [126, 124, 118], [88, 86, 82]], auburn: [[150, 74, 44], [112, 52, 32], [78, 36, 24]] },
  cloth: { white: [[214, 208, 194], [181, 173, 157], [140, 133, 120]], grey: [[150, 150, 146], [116, 116, 112], [84, 84, 82]], navy: [[76, 88, 122], [54, 64, 94], [38, 44, 66]],
    red: [[176, 70, 62], [136, 48, 44], [96, 34, 32]], green: [[110, 132, 90], [82, 102, 66], [58, 72, 48]], mustard: [[200, 164, 84], [160, 126, 60], [116, 90, 44]],
    plum: [[128, 72, 98], [98, 52, 76], [70, 38, 56]], black: [[70, 68, 72], [50, 48, 52], [34, 32, 36]],
    tan: [[190, 160, 120], [156, 126, 90], [118, 94, 66]], olive: [[124, 124, 82], [96, 96, 62], [70, 70, 46]], maroon: [[134, 54, 58], [102, 40, 46], [72, 28, 34]], teal: [[84, 134, 134], [60, 104, 106], [42, 76, 78]] },
  cloth2: { white: [[226, 220, 206], [190, 182, 166]], pink: [[232, 205, 188], [198, 150, 123]], blue: [[190, 206, 226], [146, 164, 190]], yellow: [[232, 218, 160], [196, 178, 118]] },
  pants: { blue: [[83, 109, 145], [56, 76, 109], [43, 57, 82]], dark: [[66, 80, 108], [46, 58, 82], [33, 41, 60]], faded: [[120, 142, 170], [90, 110, 140], [64, 80, 106]],
    khaki: [[168, 150, 110], [132, 116, 82], [98, 86, 60]], charcoal: [[84, 80, 84], [66, 62, 66], [48, 44, 48]], navy: [[70, 76, 104], [54, 60, 86], [40, 44, 64]], plaid: [[120, 60, 56], [96, 46, 44], [70, 34, 34]], brown: [[118, 88, 64], [90, 66, 48], [64, 46, 34]], black: [[66, 64, 68], [46, 44, 48], [32, 30, 34]] },
  shoe: { brown: [[107, 74, 50], [80, 54, 42]], black: [[64, 58, 56], [40, 36, 35]], grey: [[150, 146, 140], [110, 106, 100]] },
  belt: { brown: [[70, 48, 34], [176, 150, 90]], black: [[44, 40, 40], [160, 160, 150]] }
};
// the bottoms: how the rig paints each leg row (k mid, j light, l dark) and where tears show skin
ZLRAMP.eye = {};                                                 // eye colour per atlas body (chars/zombie-bodies.js)
const ZLBOT = { jeans: { pat: 'kjjkk', pat6: 'kjjkkk', knee: 1 }, legs: { pat: 'kjjkk', pat6: 'kjjkkk', skin: 1 } };   // legs: bare legs (under a skirt or shorts)
// what a type wears: its skin, which families it can use, and which parts may vary (types not listed keep the old sprites)
// gait: 'run' runs instead of shambling (longer stride, both legs working, pumping arms, a forward lean); stride: ground
// covered per walk cycle in px (the frames follow the ground, so feet don't slide)
// fam 'large': big bodies (outfits from ZLBIG; their drawn legs waddle, no rig arms); skin 'own': the atlas's own skin;
// eye: the type's eye colour over the drawn one
const ZLTYPE = { 0: { skin: 'walker', fam: 'std', stride: 30 }, 1: { skin: 'runner', fam: 'std', gait: 'run', stride: 46 },
  2: { skin: 'own', fam: 'large', stride: 20 }, 4: { skin: 'own', fam: 'large', big: 'split', stride: 20 },
  5: { skin: 'own', fam: 'large', big: 'crawl', crawl: 1, stride: 16, trail: 1 } };   // Splitling: crawls (zlCrawlFrame), leaves a blood trail (ZLTRAIL), dies flat   // Splitter: its own blue-skinned outfits (the director's sheet)
const zlRun = L => (ZLTYPE[L.t] || {}).gait == 'run';
const ZLLEAN = 2;                                                  // the runner's lean: px forward at the top of the head
// outfits: one way a person is dressed. Every field is a choice; an array is picked from (weights in ZLW where given)
const ZLOUT = {
  // Male A from the ChatGPT atlas (chars/zombie-bodies.js 'walker_m_a'): its own colours come up most often
  m_a: { n: 'Male A: torn T-shirt and jeans', sex: 'm', body: 'walker_m_a', sleeve: .4,
    hair: ['walker_m_a', 'walker_m_a', 'walker_m_a', 'black', 'dkbrown', 'brown', 'grey', 'auburn', 'blonde'],
    topC: ['walker_m_a', 'walker_m_a', 'white', 'grey', 'navy', 'mustard', 'red', 'green'], bot: 'jeans', botC: ['walker_m_a', 'walker_m_a', 'blue', 'dark', 'faded'],
    shoe: ['walker_m_a', 'walker_m_a', 'black', 'brown'], belt: ['brown'] },
  // Female A from the ChatGPT atlas 'walker_f_a': cardigan (top colour), blouse (second colour), skirt (bottom colour), bare legs
  f_a: { n: 'Female A: cardigan, blouse and skirt', sex: 'f', body: 'walker_f_a', sleeve: 1,
    hair: ['walker_f_a', 'walker_f_a', 'walker_f_a', 'black', 'dkbrown', 'blonde', 'auburn', 'grey'],
    topC: ['walker_f_a', 'walker_f_a', 'navy', 'green', 'mustard', 'plum', 'grey'], top2C: ['walker_f_a', 'walker_f_a', 'white', 'blue', 'yellow'],
    bot: 'legs', botC: ['walker_f_a', 'walker_f_a', 'charcoal', 'navy', 'khaki', 'plaid'], shoe: ['walker_f_a', 'walker_f_a', 'black'], belt: ['brown'] },
  // Female A, upright body (second ChatGPT atlas 'walker_f_a2'): the same outfit, standing straighter, ponytail
  f_a2: { n: 'Female A (upright): cardigan, blouse and skirt', sex: 'f', body: 'walker_f_a2', sleeve: 1,
    hair: ['walker_f_a2', 'walker_f_a2', 'walker_f_a2', 'black', 'dkbrown', 'blonde', 'auburn', 'grey'],
    topC: ['walker_f_a2', 'walker_f_a2', 'navy', 'green', 'mustard', 'plum', 'grey'], top2C: ['walker_f_a2', 'walker_f_a2', 'white', 'blue', 'yellow'],
    bot: 'legs', botC: ['walker_f_a2', 'walker_f_a2', 'charcoal', 'navy', 'khaki', 'plaid'], shoe: ['walker_f_a2', 'walker_f_a2', 'black'], belt: ['brown'] },
  // atlases converted with --mode fixed: everything but the skin keeps the drawn colours; the trousers (legs) may vary
  // garb: garments the converter marked (tools/gen/zombies/bodies.js --garb), each a list of cloth ramps (hair: hair ramps);
  // the body's own name keeps the drawn colour; slg: the garment the arms' sleeves are (they take its colour)
  m_b: { n: 'Male B: flannel, vest, trucker hat and jeans', sex: 'm', body: 'walker_m_b', sleeve: 1, slg: 'flannel', hair: ['walker_m_b'], topC: ['walker_m_b'], bot: 'jeans',
    garb: { hat: ['walker_m_b', 'walker_m_b', 'navy', 'black', 'green', 'grey', 'white', 'mustard', 'teal'], flannel: ['walker_m_b', 'walker_m_b', 'navy', 'green', 'black', 'grey', 'teal', 'mustard'],
      vest: ['walker_m_b', 'walker_m_b', 'tan', 'olive', 'navy', 'black', 'grey', 'green', 'maroon'] }, botC: ['walker_m_b', 'walker_m_b', 'dark', 'faded'], shoe: ['walker_m_b'], belt: ['brown'] },
  m_c: { n: 'Male C: hoodie and cargo pants', sex: 'm', body: 'walker_m_c', sleeve: 1, slg: 'hoodie', hair: ['walker_m_c'], topC: ['walker_m_c'], bot: 'jeans',
    garb: { hoodie: ['walker_m_c', 'walker_m_c', 'grey', 'black', 'navy', 'red', 'green', 'maroon', 'mustard', 'white', 'teal', 'olive'] }, botC: ['walker_m_c', 'walker_m_c', 'khaki', 'black'], shoe: ['walker_m_c'], belt: ['brown'] },
  f_b: { n: 'Female B: tank top and jeans', sex: 'f', body: 'walker_f_b', sleeve: 0, hair: ['walker_f_b'], topC: ['walker_f_b'], bot: 'jeans',
    garb: { hair: ['walker_f_b', 'walker_f_b', 'black', 'dkbrown', 'brown', 'auburn', 'grey'], top: ['walker_f_b', 'walker_f_b', 'white', 'grey', 'black', 'navy', 'red', 'green', 'plum', 'mustard', 'teal'] }, botC: ['walker_f_b', 'walker_f_b', 'blue', 'faded'], shoe: ['walker_f_b'], belt: ['brown'] },
  // the scrubs always keep their drawn colour (director, Dec 8); only her hair changes
  f_c: { n: 'Female C: medical scrubs (hospital)', sex: 'f', body: 'walker_f_c', sleeve: .4, hair: ['walker_f_c'], topC: ['walker_f_c'], bot: 'jeans',
    garb: { hair: ['walker_f_c', 'walker_f_c', 'black', 'dkbrown', 'brown', 'blonde', 'auburn', 'grey'] }, botC: ['walker_f_c'], shoe: ['walker_f_c'], belt: ['brown'] },
  // the first hand-drawn test outfit (kept for comparison; not in any pool)
  m_tee_jeans: { n: 'Torn T-shirt and jeans (hand-drawn test)', sex: 'm', head: ['m_messy'], hair: ['dkbrown', 'black', 'brown', 'grey', 'auburn', 'blonde'],
    top: 'tee', topC: ['white', 'grey', 'white', 'navy', 'mustard', 'red'], bot: 'jeans', botC: ['blue', 'blue', 'dark', 'faded'], shoe: ['brown', 'black'], belt: ['brown', 'black'] }
};
// map pools: groups of outfits with weights. Maps without one use 'suburb'.
// big bodies (Brute, Splitter), shared by both types; the body's own name keeps the drawn colours
const ZLBIGOUT = { big_m_a: 'Big A: yellow parka, floral shirt', big_m_b: 'Big B: hi-vis vest, work trousers', big_f_a: 'Big C: green cardigan, floral dress', big_m_c: 'Big D: blue store vest, track pants', big_m_d: 'Big E: welder coveralls and mask', big_f_b: 'Big F: purple store uniform' };
for (const id in ZLBIGOUT) ZLOUT[id] = { n: ZLBIGOUT[id], sex: /_f_/.test(id) ? 'f' : 'm', body: id, sleeve: 1, hair: [id], topC: [id], top2C: ['white'], bot: 'jeans', botC: [id], shoe: [id], belt: ['brown'], big: 1 };
// which big outfits each map pool deals (a pool without its own list uses all)
// Splitters: their own 6 outfits, powder-blue skin drawn in the atlas (kept as drawn)
for (const [id, n, sex] of [['split_red', 'Red work jacket', 'm'], ['split_orange', 'Orange safety vest', 'm'], ['split_purple', 'Purple vest', 'f'], ['split_green', 'Green cardigan', 'f'], ['split_blue', 'Blue athletic vest', 'm'], ['split_yellow', 'Yellow hoodie', 'm']])
  ZLOUT[id] = { n: n + ' (Splitter)', sex, body: id, sleeve: 1, hair: [id], topC: [id], top2C: ['white'], bot: 'jeans', botC: [id], shoe: [id], belt: ['brown'], big: 1 };
// big types' outfits: Brutes from `all` (or a map pool's own list), Splitters from `split` (their blue-skinned versions)
for (const [id, n] of [['crawl_a', 'Crawler A: canvas vest'], ['crawl_b', 'Crawler B: torn tank top'], ['crawl_c', 'Crawler C: grey hoodie']]) ZLOUT[id] = { n: n + ' (Splitling)', sex: 'm', body: id, sleeve: 1, hair: [id], topC: [id], top2C: ['white'], bot: 'jeans', botC: [id], shoe: [id], belt: ['brown'], big: 1 };
const ZLBIG = { crawl: { crawl_a: 1, crawl_b: 1, crawl_c: 1 }, all: { big_m_a: 1, big_m_b: 1, big_f_a: 1, big_m_c: 1, big_m_d: 1, big_f_b: 1 }, split: { split_red: 1, split_orange: 1, split_purple: 1, split_green: 1, split_blue: 1, split_yellow: 1 } };
const ZLPOOL = {
  suburb: { n: 'Suburb', groups: [{ n: 'Residents', w: 1, out: { m_a: 2, m_b: 2, m_c: 2, f_a: 1, f_a2: 1, f_b: 2 } }] },
  // Zombville General (not wired to a map yet): staff in scrubs, and residents as visitors
  hospital: { n: 'Hospital', groups: [{ n: 'Medical staff', w: 35, out: { f_c: 1 } }, { n: 'Visitors', w: 65, out: { m_a: 2, m_b: 1, m_c: 2, f_a: 1, f_a2: 1, f_b: 2 } }] }
};
const ZLONE = .4;                                                // share of zombies reaching with one arm (the other hangs)
const ZLSHUT = 0;                                                // share of zombies with the mouth closed (director, Dec 7: none; the closed copies stay in the data)
const ZLN = 12;                                                   // looks dealt per wave
let ZLMAX = 40;                                                   // looks kept baked at once (phones: 20): Walkers, Runners, Brutes and Splitters each have up to 12 a wave
try { if (typeof matchMedia == 'function' && matchMedia('(pointer: coarse)').matches) ZLMAX = 20 } catch (e) {}

// ---------- seeded random ----------
function zlRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const zlPick = (rnd, a) => Array.isArray(a) ? a[Math.floor(rnd() * a.length)] : a;
function zlWeighted(rnd, o) { let s = 0; for (const k in o) s += o[k]; let v = rnd() * s; for (const k in o) { v -= o[k]; if (v <= 0) return k } return Object.keys(o)[0] }
// one look from a pool for zombie type t
// pool: a ZLPOOL key or a resolved pool (zlResolve in chars/zombie-pools.js: groups, big, vary)
function zlMake(rnd, pool, t) {
  const P = typeof pool == 'object' && pool ? pool : ZLPOOL[pool] || ZLPOOL.suburb, G = {}; P.groups.forEach((g, i) => G[i] = g.w);
  const g = P.groups[+zlWeighted(rnd, G)], T = ZLTYPE[t] || ZLTYPE[0], out = Object.assign({}, T.fam == 'large' ? ZLBIG[T.big] || P.big || ZLBIG[pool] || ZLBIG.all : g.out);   // big types wear big outfits
  const o = ZLOUT[zlWeighted(rnd, out)], v = P.vary != null && P.vary < 1 ? P.vary : 1;
  // colour variety: only the first share of each outfit's colour choices (the same random draws, so 100% is unchanged)
  const pk = a => zlPick(rnd, v < 1 && Array.isArray(a) && a.length > 1 ? a.slice(0, Math.max(1, Math.ceil(a.length * v))) : a);
  return { t, out: Object.keys(ZLOUT).find(k => ZLOUT[k] === o), skin: T.skin, sex: o.sex, body: o.body, sleeve: o.sleeve, head: zlPick(rnd, o.head), hair: pk(o.hair), top: o.top, topC: pk(o.topC), top2C: pk(o.top2C || ['white']),
    arms: rnd() < ZLONE ? (rnd() < .5 ? 'L' : 'R') : 'both', mouth: rnd() < ZLSHUT ? 'shut' : 'open',
    bot: o.bot, botC: pk(o.botC), shoe: pk(o.shoe), belt: pk(o.belt), wear: Math.floor(rnd() * 1e6),
    slg: o.slg, garb: o.garb ? Object.keys(o.garb).reduce((a, g) => (a[g] = pk(o.garb[g]), a), {}) : null };
}
const zlKey = L => [L.skin, L.body, L.head, L.hair, L.top, L.topC, L.top2C, L.arms, L.mouth, L.bot, L.botC, L.shoe, L.belt, L.garb ? Object.keys(L.garb).map(g => L.garb[g]).join('.') : ''].join('/');

// ---------- the run's looks: a seed per run, a list per wave, zombies dealt from it ----------
let ZLSEED = 1, ZLW = null;                                       // ZLW: { wave, t: { [type]: { looks: [keys], deck: [], n } } }
const ZLLOOK = {};                                                // key -> look
// a built-in map's pool (custom maps and spawn zones: chars/zombie-pools.js, zlPoolAt)
const ZLMAP = { 18: 'hospital' };                                 // Zombville General
// the wave's looks for type t from one pool (Q from zlPoolAt: the map's, id 'm', or a spawn zone's, 'z:<zone id>')
const zlHash = s => { let h = 0x811C9DC5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 };
function zlWave(t, Q) {
  const w = typeof wave != 'undefined' ? wave : 0; Q = Q || zlPoolAt();
  if (!ZLW || ZLW.wave !== w || ZLW.seed !== ZLSEED) ZLW = { wave: w, seed: ZLSEED, t: {} };
  const key = Q.id == 'm' ? t : t + '|' + Q.id; let E = ZLW.t[key]; if (E) return E;
  const rnd = zlRng(ZLSEED ^ Math.imul(w + 1, 0x9E3779B1) ^ Math.imul(t + 7, 0x85EBCA6B) ^ (Q.id == 'm' ? 0 : zlHash(Q.id))), pool = Q.P, looks = [];
  for (let i = 0, g = 0; looks.length < ZLN && g < ZLN * 6; g++) { const L = zlMake(rnd, pool, t), k = zlKey(L); if (looks.includes(k) && g < ZLN * 5) continue; ZLLOOK[k] = L; looks.push(k) }
  return ZLW.t[key] = { looks, deck: [], rnd };
}
// the next look for a new zombie of type t: a shuffled deck, so the same look doesn't come twice in a row
function zlDeal(t, x, y) {
  if (!ZLTYPE[t]) return null; const E = zlWave(t, zlPoolAt(x, y));
  if (!E.deck.length) { E.deck = E.looks.map((k, i) => i); for (let i = E.deck.length - 1; i > 0; i--) { const j = Math.floor(E.rnd() * (i + 1)); [E.deck[i], E.deck[j]] = [E.deck[j], E.deck[i]] } }
  return E.looks[E.deck.pop()];
}

// ---------- painting a frame ----------
// a body's garments (ZLRAMP.garb, marked by the converter) in the look's chosen ramps: hue and saturation from the ramp's
// middle colour, the drawn shading kept around its lightness (contrast scaled a little toward the ramp)
const zlHsl = c => { const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0;
  if (M != m) { const d = M - m; s = l > .5 ? d / (2 - M - m) : d / (M + m); h = (M == r ? (g - b) / d + (g < b ? 6 : 0) : M == g ? (b - r) / d + 2 : (r - g) / d + 4) / 6 } return [h, s, l] };
const zlRgb = (h, s, l) => { if (!s) return [l, l, l].map(v => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)) };
// garment g's recolour for look L, as a function of a drawn colour (null: the drawn colours stay)
function zlGarbFn(L, g) {
  const GB = L.garb && L.body && ZLRAMP.garb && ZLRAMP.garb[L.body], cs = GB && GB[g], c = L.garb && L.garb[g];
  const R = cs && c != L.body && (g == 'hair' ? ZLRAMP.hair : ZLRAMP.cloth)[c]; if (!R) return null;
  const T = zlHsl(R[1]); let n = 0, sS = 0, sL = 0; for (const ch in cs) { const h = zlHsl(cs[ch]); sS += h[1]; sL += h[2]; n++ }
  const mS = sS / n, mL = sL / n, k = Math.max(.6, Math.min(1.2, T[2] / Math.max(.05, mL)));
  return col => { const h = zlHsl(col); return zlRgb(T[0], Math.min(1, mS > .05 ? h[1] * T[1] / mS : T[1]), Math.max(.04, Math.min(.96, T[2] + (h[2] - mL) * k))) };
}
function zlGarb(L, M) {
  if (!L.garb || !ZLRAMP.garb || !ZLRAMP.garb[L.body]) return M; const GB = ZLRAMP.garb[L.body];
  for (const g in L.garb) { const f = zlGarbFn(L, g); if (f) for (const ch in GB[g]) M[ch] = f(GB[g][ch]) }
  return M;
}
function zlMap(L) {
  // a Walker built from an atlas keeps that atlas's own skin and eye colours (they were drawn together); other types
  // (the Runner's red) use their type's skin
  const own = L.body && (L.skin == 'walker' || L.skin == 'own'), s = own && ZLRAMP.skin[L.body] || ZLRAMP.skin[L.skin] || ZLRAMP.skin.walker, h = ZLRAMP.hair[L.hair] || ZLRAMP.hair.dkbrown, c = ZLRAMP.cloth[L.topC] || ZLRAMP.cloth.white, b = ZLRAMP.belt[L.belt] || ZLRAMP.belt.brown;
  const c2 = ZLRAMP.cloth2[L.top2C] || ZLRAMP.cloth2.white, pk = ZLRAMP.pants[L.botC] || ZLRAMP.pants.blue;
  return zlGarb(L, Object.assign({ 1: s[0], 2: s[1], 3: s[2], 4: s[3], a: h[0], b: h[1], c: h[2], x: c[0], y: c[1], z: c[2], u: c2[0], v: c2[1], K: pk[1], L: pk[2], G: b[0], g: b[1] }, ZLFIX, own && ZLRAMP.eye && ZLRAMP.eye[L.body] ? { e: ZLRAMP.eye[L.body] } : {}, L.body && ZLRAMP.fix && ZLRAMP.fix[L.body] || {}, (ZLTYPE[L.t] || {}).eye ? { e: ZLTYPE[L.t].eye } : {}))   // a type's own eye colour (the Splitter's red) over the drawn one;   // fix: an atlas body's colours kept as drawn
}
function zlPaste(buf, part, dy, M, lean) {
  if (!part) return; const R = part.rows;
  for (let y = 0; y < R.length; y++) { const lx = lean ? lean(y) : 0; for (let x = 0; x < R[y].length; x++) { const c = M[R[y][x]]; if (c) pxSet(buf, part.x + x + lx, part.y + y + dy, c) } }
}
// the lean at row y: nothing at the hem (the waist stays over the legs), ZLLEAN px at the top, toward the facing side
const zlLeanAt = (dk, y, hem) => Math.round(ZLLEAN * zlBasis(dk).F[0] * Math.max(0, Math.min(1, (hem - y) / Math.max(1, hem - 4))));
const zlBasis = dk => { const t = ZLTH[dk] * Math.PI / 4, c = Math.cos(t), s = Math.sin(t); return { F: [c, s * ZLKG], R: [-s, c * ZLKG] } };
const ZLLEG = { HS: 3.5, ZHIP: 13, ZANK: 6, TH: 3.7, SH: 3.4, HIPFB: 1.2, STAGA: 5, TOE: 1 };
// a shambling walk: one leg steps (key poses like Dave's, shorter), the other drags behind with little knee lift
const ZLWALK = [[28, 4], [16, 16], [3, 6], [-14, 4], [-24, 14], [-9, 40], [16, 36], [28, 12]];
// the run: contact, load, mid-stance, push, toe-off, heel kick, swing through, reach (thigh forward, knee bend, degrees)
const ZLRUN = [[30, 15], [12, 35], [-8, 25], [-30, 15], [-38, 45], [-15, 100], [20, 95], [38, 45]];
const ZLT1 = pxNew(ZLCW, ZLCH), ZLT2 = pxNew(ZLCW, ZLCH);
// frames drawn with ZLPAD px of extra room beyond the baked cell: what the cell would cut off shows there (the Character
// Lab's check; always 0 in the game, where a frame is exactly one baked cell, ZLBW)
let ZLPAD = 0;
// legs and shoes for phase ph (0-1) of the walk, or standing (ph null); returns how far the upper body sinks
function zlLegs(out, dk, ph, L) {
  const B = zlBasis(dk), side3 = Math.abs(B.F[0]), deg = Math.PI / 180, K = ZLLEG;
  const scr = p => [ZLAX + p[0] * B.R[0] + p[1] * B.F[0], ZLAY + p[0] * B.R[1] + p[1] * B.F[1] - p[2]];
  const legs = [1, -1].map(side => {
    let th, kn;
    if (ph == null) { th = side3 > .9 ? side * K.STAGA : 0; kn = 4 }
    else { const k = Math.round(((ph + (side == 1 ? 0 : .5)) % 1) * 8) % 8; if (zlRun(L)) [th, kn] = ZLRUN[k]; else { [th, kn] = ZLWALK[k]; if (side == -1) { th *= .7; kn *= .55 } } }   // the walker drags one leg; the runner uses both
    const a = th * deg, b = (th - kn) * deg;
    return { side, a, b, drop: K.TH * Math.cos(a) + K.SH * Math.cos(b) };
  });
  const zh = K.ZANK + Math.max(...legs.map(g => g.drop)), bob = Math.max(0, Math.round(K.ZHIP - zh));
  const parts = legs.map(g => {
    const hf = side3 > .9 ? g.side * K.HIPFB : 0, h = [g.side * K.HS, hf, zh];
    const k = [h[0], h[1] + K.TH * Math.sin(g.a), h[2] - K.TH * Math.cos(g.a)], a = [h[0], k[1] + K.SH * Math.sin(g.b), k[2] - K.SH * Math.cos(g.b)];
    return { g, h, k, a, depth: g.side * K.HS * B.R[1] + a[1] * B.F[1] + (a[2] - K.ZANK) * -.01 };
  }).sort((p, q) => p.depth - q.depth);
  const BT = ZLBOT[L.bot] || ZLBOT.jeans, P = BT.skin ? ((L.body && (L.skin == 'walker' || L.skin == 'own') && ZLRAMP.skin[L.body]) || ZLRAMP.skin[L.skin] || ZLRAMP.skin.walker).slice(1) : ZLRAMP.pants[L.botC] || ZLRAMP.pants.blue, cm = { k: P[1], j: P[0], l: P[2] }, cf = { k: P[2], j: P[1], l: P[2] };
  const seat = side3 > .9 ? 1 : side3 > .5 ? 2 : 3, BELT = 29 + bob, CROTCH = BELT + seat - 1, span = [];
  for (const p of parts) {
    const H = scr(p.h), Kn = scr(p.k), A = scr(p.a), ax0 = scr([p.g.side * K.HS, 0, K.ZANK]), dy = Math.round(A[1] - ax0[1]), y1 = 38 + dy;
    const xAt = y => { if (y <= H[1]) return H[0]; const Q = [H, Kn, A]; for (let j = 0; j < 2; j++) { const u = Q[j], v = Q[j + 1]; if (y <= v[1] || j == 1) { const t = v[1] == u[1] ? 1 : Math.max(0, Math.min(1, (y - u[1]) / (v[1] - u[1]))); return u[0] + (v[0] - u[0]) * t } } return A[0] };
    const rows = []; for (let y = BELT; y <= y1; y++) { const w = y < Kn[1] - .5 && side3 > .5 ? 6 : 5; rows.push([y, Math.round(xAt(y + .5) - w / 2), w]) }
    for (let i = 1; i + 1 < rows.length; i++) if (rows[i - 1][1] == rows[i + 1][1] && rows[i][1] != rows[i - 1][1]) rows[i][1] = rows[i - 1][1];
    span.push({ p, rows, Kn, y1 });
  }
  const far = Math.abs(parts[0].depth - parts[1].depth) > .3, S2 = ZLRAMP.skin[L.skin] || ZLRAMP.skin.walker;
  const paint = (buf, S0, C) => { for (const [y, x0, w] of S0.rows) { const pat = w == 6 ? BT.pat6 : BT.pat; for (let k = 0; k < w; k++) pxSet(buf, x0 + k, y, C[pat[k]]) }
    // a torn knee shows skin on the near legs
    if (BT.knee && B.F[1] > .1 && ((L.wear >> (S0.p.g.side > 0 ? 1 : 2)) & 1)) { const ky = Math.round(S0.Kn[1]) + 1, r = S0.rows.find(q => q[0] == ky); if (r) for (let k = 1; k <= 3; k++) pxSet(buf, r[1] + k, ky, S2[k == 2 ? 1 : 2]) } };
  const shoe = (buf, S0) => {
    const last = S0.rows[S0.rows.length - 1], mid = last[1] + last[2] / 2 + K.TOE * B.F[0], w = side3 > .5 ? 6 : 5, x0 = Math.round(mid - w / 2 + B.F[0] * .5), Sc = ZLRAMP.shoe[L.shoe] || ZLRAMP.shoe.brown;
    for (let y = 1; y <= 4; y++) for (let k = 0; k < w; k++) pxSet(buf, x0 + k, S0.y1 + y, y == 4 ? Sc[1] : Sc[0]);
  };
  const F0 = span[0], N0 = span[1];
  pxClear(ZLT1); paint(ZLT1, F0, far ? cf : cm); pxOutline(ZLT1, ZLFIX['#']); pxBlit(out, ZLT1, 0, 0, ZLCW, ZLCH, 0, 0);
  pxClear(ZLT1);
  for (let y = BELT; y <= CROTCH; y++) {
    const a = F0.rows.find(q => q[0] == y), b = N0.rows.find(q => q[0] == y); if (!a || !b) continue;
    const x0 = Math.min(a[1], b[1]), x1 = Math.max(a[1] + a[2] - 1, b[1] + b[2] - 1);
    for (let x = x0; x <= x1; x++) pxSet(ZLT1, x, y, cm.k); for (const q of [a, b]) { pxSet(ZLT1, q[1] + 1, y, cm.j); pxSet(ZLT1, q[1] + 2, y, cm.j) }
  }
  paint(ZLT1, N0, cm); pxOutline(ZLT1, ZLFIX['#']); pxBlit(out, ZLT1, 0, 0, ZLCW, ZLCH, 0, 0);
  for (const S0 of [F0, N0]) { pxClear(ZLT2); shoe(ZLT2, S0); pxOutline(ZLT2, ZLFIX['#']); pxBlit(out, ZLT2, 0, 0, ZLCW, ZLCH, 0, 0) }
  return bob;
}
// the arms: reaching forward (walk and idle), or a two-handed swipe (attack frames). Returns [behind, in front] painters.
function zlArms(dk, kind, f, n, bob, L, M) {
  const Bd = L.body && ZLP.body && ZLP.body[L.body], B = zlBasis(dk), G = Bd ? Bd.geo[dk] : ZLBODY[dk], T = ZLTOP(L), sl = L.sleeve != null ? L.sleeve : T ? T.sleeve : .4, SHY = Bd ? G.shy : ZLSHY;
  const S2 = ZLRAMP.skin[L.skin] || ZLRAMP.skin.walker, C0 = ZLRAMP.cloth[L.topC] || ZLRAMP.cloth.white, gf = L.slg && zlGarbFn(L, L.slg), C = gf ? C0.map(gf) : C0;   // sleeves follow their garment's colour
  const ph = f / Math.max(1, n), arms = [1, -1].map(side => {
    const S = [G.cx + side * G.half * B.R[0], SHY + bob + side * G.half * B.R[1] * .5];
    let reach = 9.6, drop = .6, sway = 0;
    if (kind == 'walk') sway = Math.sin((ph + (side > 0 ? 0 : .5)) * Math.PI * 2) * .9;
    else if (kind == 'idle') { reach = 8.4; drop = 1.8 + f * .6 }
    else if (kind == 'atk') { const k = [[6.5, 0], [7.5, -1], [9.5, 1.5], [9, 3]][f]; reach = k[0]; drop = k[1] + (side > 0 ? 0 : .6) }
    // one-armed reachers: the other arm hangs at the side, swinging a little with the walk (attacks still use both)
    if (kind == 'walk' && zlRun(L)) {                                   // a pumping run: elbows bent, each arm swinging against its leg
      S[0] += zlLeanAt(dk, SHY, G.hem || 30);
      const u = Math.sin((ph + (side > 0 ? .8 : .3)) * Math.PI * 2) * .8, fa = u + 1.5, fw = Math.sin(u) * ZLARM.up;
      const E = [S[0] + B.F[0] * fw - side * B.R[0] * .6, S[1] + B.F[1] * fw + Math.cos(u) * ZLARM.up];
      const f2 = Math.sin(fa) * ZLARM.lo, H = [E[0] + B.F[0] * f2 - side * B.R[0] * .6, E[1] + B.F[1] * f2 + Math.cos(fa) * ZLARM.lo];
      return { side, S, H, E, depth: side * B.R[1] + B.F[1] * Math.sin(u) * .7 - .1 };
    }
    const hang = kind != 'atk' && L.arms && L.arms != 'both' && (L.arms == 'R') == (side > 0);
    if (hang) { reach = 1.2 + sway * .6; drop = 7.6; sway = 0 }
    drop += hang ? 0 : Math.max(0, -B.F[1]) * 9;                               // facing away: the hands stay low, behind the back
    const fw = reach + sway, H = [S[0] + B.F[0] * fw - side * B.R[0] * 1.2, S[1] + B.F[1] * fw - side * B.R[1] * 1.2 + drop];   // forward, a little in toward the middle
    // zombie arms are held out nearly straight: the elbow sits on the shoulder-hand line, sagging a pixel (never bent up
    // past the face)
    const t = ZLARM.up / (ZLARM.up + ZLARM.lo), E = [S[0] + (H[0] - S[0]) * t, S[1] + (H[1] - S[1]) * t + 1], depth = side * B.R[1] + B.F[1] * .8 - .1;   // the far arm behind the body on the diagonals, both arms behind it facing away
    return { side, S, H, E, depth };
  });
  const paint = (buf, A) => {
    pxClear(ZLT2); const W = [A.H[0] - (A.H[0] - A.E[0]) * .3, A.H[1] - (A.H[1] - A.E[1]) * .3];
    pxLimb(ZLT2, [A.S, A.E, W], ZLARM.r, { m: S2[1], l: S2[0], d: S2[2] });
    if (sl > 0) { const t = Math.min(1, sl * 2), Q = sl <= .5 ? [A.S[0] + (A.E[0] - A.S[0]) * t, A.S[1] + (A.E[1] - A.S[1]) * t] : A.E;
      pxLimb(ZLT2, sl <= .5 ? [A.S, Q] : [A.S, A.E, W], ZLARM.r + .35, { m: C[1], l: C[0], d: C[2] }) }
    const hx = Math.floor(A.H[0] - .5), hy = Math.floor(A.H[1] - .5);
    pxSet(ZLT2, hx, hy, S2[0]); pxSet(ZLT2, hx + 1, hy, S2[1]); pxSet(ZLT2, hx, hy + 1, S2[1]); pxSet(ZLT2, hx + 1, hy + 1, S2[2]);
    pxSet(ZLT2, hx + (B.F[0] >= 0 ? 1 : 0), hy + 2, S2[3]);           // a hanging claw
    pxOutline(ZLT2, ZLFIX['#']); pxBlit(buf, ZLT2, 0, 0, ZLCW, ZLCH, 0, 0);
  };
  const back = arms.filter(A => A.depth < 0).sort((a, b) => a.depth - b.depth), front = arms.filter(A => A.depth >= 0).sort((a, b) => a.depth - b.depth);
  return [buf => back.forEach(A => paint(buf, A)), buf => front.forEach(A => paint(buf, A))];
}
const ZLTOP = L => L.top && ZLP.top[L.top];
// one frame of a look in drawn direction dk
// a big body (Brute, Splitter; converted with --legs keep): its whole drawn picture, legs and arms included. Walking it
// waddles: the body sways and dips when both feet are down, each leg lifts in turn (legs drawn first, so a lifted leg
// tucks under the coat); attacking it lunges toward its facing; standing it breathes.
function zlBigFrame(out, L, M, Bd, dk, kind, f, n) {
  const P0 = Bd[dk], hem = Bd.geo[dk].hem, R = P0.rows, B = zlBasis(dk);
  let sx = 0, by = 0, lL = 0, lR = 0;
  if (kind == 'walk') { const s = Math.sin(f / n * Math.PI * 2); sx = Math.round(s); by = Math.abs(s) < .5 ? 1 : 0; lL = Math.max(0, Math.round(s * 2)); lR = Math.max(0, Math.round(-s * 2)) }
  else if (kind == 'atk') { const k = Math.sin(Math.PI * f / Math.max(1, n - 1)); sx = Math.round(B.F[0] * 2 * k); by = Math.round(B.F[1] * 2 * k) }
  else if (kind == 'idle' && f == 1) by = 1;
  for (const legs of [1, 0]) for (let y = 0; y < R.length; y++) { if ((y > hem) != !!legs) continue; const r = R[y];
    for (let x = 0; x < r.length; x++) { const c = M[r[x]]; if (!c) continue; const X = P0.x + x;
      if (legs) pxSet(out, X, P0.y + y - (X < ZLAX ? lL : lR), c); else pxSet(out, X + sx, P0.y + y + by, c) } }
  // a lunge away from the camera lifts the body: its waist row is stretched down so it stays on the legs (no gap; Lab check)
  if (by < 0 && R[hem]) for (let k = 1; k <= -by; k++) { const r = R[hem]; for (let x = 0; x < r.length; x++) { const c = M[r[x]]; if (c) pxSet(out, P0.x + x + sx, P0.y + hem + by + k, c) } }
  return out;
}
// a crawler (Splitling): its whole drawn picture; crawling, the body rises and dips and the two hands (the left and right
// halves of the rows near the ground) reach forward in turn; attacking it lunges; standing it breathes
function zlCrawlFrame(out, L, M, Bd, dk, kind, f, n) {
  const P0 = Bd[dk], R = P0.rows, B = zlBasis(dk), G0 = R.length - 8;
  let by = 0, rx = 0, ry = 0, lun = 0;
  if (kind == 'walk') { const s = Math.sin(f / n * Math.PI * 2); by = Math.abs(s) < .5 ? 1 : 0; rx = Math.round(B.F[0] * 1.6 * s); ry = Math.round(B.F[1] * 1.6 * s) }
  else if (kind == 'atk') lun = Math.sin(Math.PI * f / Math.max(1, n - 1)) * 2;
  else if (kind == 'idle' && f == 1) by = 1;
  const lx = Math.round(B.F[0] * lun), ly = Math.round(B.F[1] * lun);
  for (const low of [1, 0]) for (let y = 0; y < R.length; y++) { if ((y >= G0) != !!low) continue; const r = R[y];
    for (let x = 0; x < r.length; x++) { const c = M[r[x]]; if (!c) continue; const X = P0.x + x, side = X < ZLAX ? 1 : -1;
      if (low) pxSet(out, X + side * rx + lx, P0.y + y + side * ry + ly, c); else pxSet(out, X + lx, P0.y + y + by + ly, c) } }
  return out;
}
function zlFrame(L, dk, kind, f, n) {
  const out = pxNew(ZLBW + 2 * ZLPAD, ZLCH), M = zlMap(L); out.m = ZLBP + ZLPAD;
  { const Bd = L.body && ZLP.body && ZLP.body[L.body]; if (Bd && Bd.legs && Bd[dk]) return ((ZLTYPE[L.t] || {}).crawl ? zlCrawlFrame : zlBigFrame)(out, L, M, Bd, dk, kind, f, n) }
  const ph = kind == 'walk' ? f / n : null;
  const bob = zlLegs(out, dk, ph, L) + (kind == 'idle' && f == 1 ? 1 : 0);
  const [armB, armF] = zlArms(dk, kind, f, n, bob, L, M);
  armB(out);
  const Bd = L.body && ZLP.body && ZLP.body[L.body];
  const lean = kind == 'walk' && zlRun(L) && Bd ? y => zlLeanAt(dk, y, Bd.geo[dk].hem) : null;   // the runner leans into the run
  if (Bd) { const P0 = Bd[dk]; zlPaste(out, L.mouth == 'shut' && P0.closed ? { x: P0.x, y: P0.y, rows: P0.closed } : P0, bob, M, lean); armF(out); return out }   // a whole upper body from an atlas (chars/zombie-bodies.js)
  zlPaste(out, ZLTOP(L)[dk], bob, M);
  const head = ZLP.head[L.head] || ZLP.head.m_messy, lag = kind == 'walk' && (f % 4 == 1 || f % 4 == 2) ? 1 : 0;   // the head nods a beat behind the body
  zlPaste(out, head[dk], bob + lag, M);
  armF(out);
  return out;
}
// ---------- baking and the cache ----------
// Looks are baked into one shared page (a big canvas with a slot per look) and its shadow silhouette, so a horde draws
// from two pictures instead of one per look (fewer texture switches for the browser).
const ZLSW = ZLBW * ZLCOLS, ZLSH = ZLCH * ZLD5.length, ZLPC = 4;   // a slot's size; slots per page row
const ZLC = new Map();                                           // key -> { buf, slot, used }
const ZLPG = { cv: null, sil: null, free: [] };
function zlPage() {
  if (ZLPG.cv !== null) return ZLPG.cv; ZLPG.cv = false;
  if (typeof document == 'undefined' || !document.createElement) return false;
  try {
    const rows = Math.ceil(ZLMAX / ZLPC), mk = () => { const c = document.createElement('canvas'); c.width = ZLSW * ZLPC; c.height = ZLSH * rows; return c.getContext('2d') && c.getContext('2d').putImageData ? c : null };
    const cv = mk(), sil = mk(); if (!cv || !sil) return false;
    ZLPG.cv = cv; ZLPG.sil = sil; ZLPG.free = []; for (let i = ZLMAX - 1; i >= 0; i--) ZLPG.free.push(i);
  } catch (e) { ZLPG.cv = false }
  return ZLPG.cv;
}
function zlBake(L) {
  const buf = pxNew(ZLSW, ZLSH);
  ZLD5.forEach((dk, r) => { for (const kind in ZLFR) { const [c0, n] = ZLFR[kind]; for (let f = 0; f < n; f++) pxBlit(buf, zlFrame(L, dk, kind, f, n), 0, 0, ZLBW, ZLCH, (c0 + f) * ZLBW, r * ZLCH) } });
  return { buf, slot: -1, used: 0 };
}
// put a baked look into a free slot of the page (and its silhouette into the shadow page)
function zlPut(E) {
  if (!zlPage() || !ZLPG.free.length) return false;
  const slot = ZLPG.free.pop(), x = (slot % ZLPC) * ZLSW, y = Math.floor(slot / ZLPC) * ZLSH;
  try {
    const g = ZLPG.cv.getContext('2d'), im = g.createImageData(ZLSW, ZLSH); im.data.set(E.buf.d); g.putImageData(im, x, y);
    const q = ZLPG.sil.getContext('2d'), sm = q.createImageData(ZLSW, ZLSH), d = sm.data; d.set(E.buf.d);
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] = 10; d[i + 1] = 7; d[i + 2] = 16 }
    q.putImageData(sm, x, y);
  } catch (e) { ZLPG.free.push(slot); return false }
  E.slot = slot; E.x = x; E.y = y; return true;
}
let ZLBT = 0, ZLB0 = 0;                                          // baking time spent in the current frame
function zlGet(k, now) {
  let E = ZLC.get(k); if (E) { E.used = now; return E }
  if (now - ZLB0 > 14) { ZLB0 = now; ZLBT = 0 }
  if (ZLBT > 4) return null;                                     // over this frame's budget: old sprite for now, baked soon
  const L = ZLLOOK[k]; if (!L) return null;
  if (ZLC.size >= ZLMAX) {                                       // full: the look unused longest gives up its slot
    let old = null; for (const [q, v] of ZLC) if (now - v.used > 1500 && (!old || v.used < old[1].used)) old = [q, v];
    if (!old) return null; ZLC.delete(old[0]); if (old[1].slot >= 0) ZLPG.free.push(old[1].slot);
  }
  const t0 = performance.now(); E = zlBake(L); E.used = now; zlPut(E); ZLBT += performance.now() - t0;
  ZLC.set(k, E); return E;
}
// ---------- in the game ----------
const zlOn = () => !(typeof DT == 'function' && DT('zold'));
// the frame to draw for a zombie with a look (zFr's answer), or null to use its old sprite
function zlFr(z, T) {
  if (z.lk == null || !zlOn()) return null;
  const now = performance.now(), E = zlGet(z.lk, now); if (!E || E.slot < 0) return null;
  const Q = MPn && z.tg || P, a = z.gf ?? Math.atan2(Q.y - z.y, Q.x - z.x), d = Math.hypot(Q.x - z.x, Q.y - z.y);   // (gf: the way a zombie looks that hasn't noticed anyone, campaign/garage.js)
  // 8 directions, with a little stickiness so a zombie walking along a sector edge doesn't flicker between two
  const want = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  if (z.zd == null) z.zd = want; else { let df = a - z.zd * Math.PI / 4; df = Math.atan2(Math.sin(df), Math.cos(df)); if (Math.abs(df) > Math.PI / 4 * .68) z.zd = want }
  // the walk follows the ground covered (no sliding feet); standing still shows the idle sway
  const mv = z._zx == null ? 0 : Math.hypot(z.x - z._zx, z.y - z._zy); if (z._zx != null) { z._mvx = (z._mvx || 0) * .7 + (z.x - z._zx) * .3; z._mvy = (z._mvy || 0) * .7 + (z.y - z._zy) * .3 } z._zx = z.x; z._zy = z.y;   // _mvx/_mvy: smoothed movement a frame (its momentum when it dies)
  if (mv > 0 && ZLTRAIL.on && (ZLTYPE[z.t] || {}).trail) zlTrail(z, mv);
  z.wp = ((z.wp ?? Math.random() * 8) + mv / ((ZLTYPE[z.t] || ZLTYPE[0]).stride || 30) * 8) % 8; z.zmv = mv > .05 ? now : (z.zmv || 0);
  z.at = d < T.r + 14 ? 1 : d > T.r + 28 ? 0 : z.at;
  let col; if (z.at) col = ZLFR.atk[0] + Math.floor(now / 1000 * 7 + (z.ph || 0)) % 4; else if (now - z.zmv > 250) col = ZLFR.idle[0] + Math.floor(now / 1000 * 1.6 + (z.ph || 0)) % 2; else col = ZLFR.walk[0] + Math.floor(z.wp) % 8;
  z.ph = z.ph ?? Math.random() * 9;
  const dk = ZLDIR[z.zd], by0 = z.y + 16, by = by0 + 2 - (z.alt || 0) - (z.hv || 0);
  return { img: ZLPG.cv, sil: ZLPG.sil, f: [E.x + col * ZLBW, E.y + ZLD5.indexOf(dk) * ZLCH, ZLBW, ZLCH], w: ZLBW, h: ZLCH, fl: ZLFLIP[z.zd] ? -1 : 1, by0, by, sz: 1, px: 1 };
}
// ---------- dead bodies: a zombie with a look falls in its own clothes, stays a while, then breaks down into the ground ----------
// fall: seconds to go down (each body a little slower or faster); ways: how ordinary kills fall (picked at random): tip
// (straight over), crumple (knees go first), stagger (a step back, then over), twist (turns as it falls); spread: how far off
// straight back from the shot (radians); pool: seconds for the blood under it to spread; life: seconds lying there; brk:
// seconds breaking down into the ground; max: bodies at once (phones: phone), past it the oldest break down early.
// blow: guns that throw the body back at close range, [power, reach px] (power 1 = throwPx px of slide); boomK: the push
// from a blast (explosions, not bullets) that throws it too. kg: how much a body falling toward or away from the camera
// shortens on screen.
const ZLDEAD = { fall: .34, ways: ['tip', 'tip', 'crumple', 'stagger', 'twist'], spread: .7, pool: 1.2, life: 60, brk: 1.4, max: 160, phone: 60, kg: .6,
  blow: { 2: [1, 110], 5: [1.3, 120], 9: [1.3, 120], 3: [.6, 80], 6: [1, 130], 14: [.8, 100], 11: [.6, 80] }, throwPx: 34, boomK: 60,
  blood: '#5a0e0e', poolW: 15, poolH: 5, L: [], now: 0 };   // now: game seconds (stops while paused)
try { if (typeof matchMedia == 'function' && matchMedia('(pointer: coarse)').matches) ZLDEAD.max = ZLDEAD.phone } catch (e) {}
// blood: drops sprayed by a hit (hit) or a kill (kill), flying in the shot's direction, leaving small splats where they land
// (kept life s, at most max); amt multiplies both counts; dirt: the bits a body throws up as it breaks down
const ZLBLOOD = { amt: 1, hit: 7, kill: 22, sp: [50, 150], up: [30, 120], h: [12, 22], g: 420, life: 60, fade: 2, max: 1500,
  c: ['#8a1010', '#6e0c0c', '#a51a14', '#4e0808'], dirt: ['#4a3a2a', '#3a2c20', '#5a1010'], D: [], S: [] };
// a crawler's blood trail: a small smear every `gap` px it crawls, on the ground behind it (kept like splats, ZLBLOOD.life)
const ZLTRAIL = { on: 1, gap: 5, w: 3, h: 2, c: ['#5e0c0c', '#6e1010', '#4a0808', '#7a1414'] };
function zlTrail(z, mv) {
  z._tr = (z._tr || 0) + mv; if (z._tr < ZLTRAIL.gap) return; z._tr = 0;
  const m = Math.hypot(z._mvx || 0, z._mvy || 0) || 1, bx = -(z._mvx || 0) / m, by = -(z._mvy || 0) / m, B = ZLBLOOD;
  B.S.push({ x: Math.round(z.x + bx * 5 + (Math.random() - .5) * 3), y: Math.round(z.y + 14 + by * 3 + (Math.random() - .5) * 2), w: Math.max(1, ZLTRAIL.w + (Math.random() < .5 ? 1 : 0)), hh: Math.max(1, ZLTRAIL.h), c: ZLTRAIL.c[(Math.random() * ZLTRAIL.c.length) | 0], t0: ZLDEAD.now });
  if (B.S.length > B.max) B.S.splice(0, B.S.length - B.max);
}
// rnd: a seeded random (an event's, so every screen sprays the same drops; chars/zombie-deaths.js), else Math.random
function zlSpray(x, y, kx, ky, n, cs, rnd) {
  const R = rnd || Math.random, B = ZLBLOOD, a0 = kx || ky ? Math.atan2(ky, kx) : R() * 6.283, r = (a, b) => a + R() * (b - a);
  for (let i = 0; i < n; i++) { const a = a0 + (R() - .5) * (kx || ky ? 1.3 : 6.283), v = r(B.sp[0], B.sp[1]);
    B.D.push({ x, y, h: r(B.h[0], B.h[1]), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vh: r(B.up[0], B.up[1]), c: (cs || B.c)[i % (cs || B.c).length], sz: R() < .3 ? 2 : 1, w2: R() < .5 ? 1 : 0 }) }
}
function zlBloodUpd(dt) {
  const B = ZLBLOOD; if (!B.D.length) return;
  for (const d of B.D) { d.x += d.vx * dt; d.y += d.vy * dt; d.h += d.vh * dt; d.vh -= B.g * dt;
    if (d.h <= 0) { d.gone = 1; B.S.push({ x: Math.round(d.x), y: Math.round(d.y), w: d.sz + (d.w2 ?? (Math.random() < .5 ? 1 : 0)), hh: d.sz, c: d.c, t0: ZLDEAD.now }) } }
  B.D = B.D.filter(d => !d.gone); if (B.S.length > B.max) B.S.splice(0, B.S.length - B.max);
}
function zlDie(z) {
  if (z.lk == null || !zlOn() || !ZLC.has(z.lk)) return;
  const D = ZLDEAD, h = z._zh || [0, 0, null], Q = (MPn && z.tg) || P || z, zd = z.zd ?? 0;
  let kx = h[0], ky = h[1]; if (!kx && !ky) { kx = z.x - Q.x; ky = z.y - Q.y } if (!kx && !ky) kx = 1;
  let thr = 0; const b = h[2];                                       // a strong gun close up, or a blast, throws it back
  if (b && D.blow[b.g] && b.px != null) { const [pw, rg] = D.blow[b.g], dd = Math.hypot(z.x - b.px, z.y - b.py); if (dd < rg) thr = pw * (1 - dd / rg * .7) }
  else if (!b && Math.hypot(h[0], h[1]) >= D.boomK) thr = .9;
  const way = thr ? 'thrown' : D.ways[Math.floor(Math.random() * D.ways.length)];
  D.L.push({ x: z.x, y: z.y + 16, lk: z.lk, row: ZLD5.indexOf(ZLDIR[zd]), fl: ZLFLIP[zd] ? -1 : 1, way, thr,
    ph: Math.atan2(ky, kx) + (Math.random() - .5) * (thr ? .3 : D.spread), dur: D.fall * (thr ? .85 : .8 + Math.random() * .5),
    sl: thr ? D.throwPx * thr : way == 'stagger' ? 7 : Math.random() * 3, t0: D.now });
  const c = D.L[D.L.length - 1]; c.sd = Math.abs(Math.cos(c.ph)) > .35 ? Math.sign(Math.cos(c.ph)) : Math.random() < .5 ? -1 : 1;   // it lands on its side, head the way it fell (left or right)
}
// where a body is and how it falls at its age. The body bends: the legs (from the hips down) and the upper body tip
// separately, joined at the hips, so it folds instead of going over stiff like a board. aU / aL: how far the upper body /
// legs have tipped (0 standing, pi/2 flat); kL: the legs' length (knees bent: shorter); flU / flL: mirror of each piece
// (a twist turns the shoulders first); lift: off the ground (thrown); p: 0..1 through the fall.
const ZLS = (a, b, p) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t) };   // smooth step
function zlPose(c, age) {
  const p = Math.min(1, age / c.dur), e = 1 - (1 - p) * (1 - p), R = Math.PI / 2;
  let aU = R * Math.pow(ZLS(.05, 1, p), 1.5), aL = R * .94 * Math.pow(ZLS(.3, 1, p), 1.6), kL = 1 - .3 * Math.sin(Math.PI * ZLS(.1, .95, p)), flU = c.fl, flL = c.fl, lift = 0, sl = c.sl * e;
  if (c.way == 'crumple') { kL = p < .45 ? 1 - .45 * ZLS(0, .45, p) : .55 + .35 * ZLS(.45, 1, p); aU = R * (.25 * ZLS(0, .45, p) + .75 * Math.pow(ZLS(.45, 1, p), 1.4)); aL = R * .94 * Math.pow(ZLS(.5, 1, p), 1.3) }
  else if (c.way == 'stagger') { sl = c.sl * ZLS(0, .45, p); aU = R * (.12 * ZLS(0, .4, p) + .88 * Math.pow(ZLS(.4, 1, p), 1.5)); aL = R * .94 * Math.pow(ZLS(.5, 1, p), 1.5) }
  else if (c.way == 'twist') { if (p > .3) flU = -c.fl; if (p > .6) flL = -c.fl }
  else if (c.way == 'thrown') { aU = R * Math.min(1, ZLS(0, .55, p) * 1.12); aL = R * Math.min(1.08, ZLS(.15, .9, p) * 1.08); kL = 1 - .15 * Math.sin(Math.PI * p); lift = Math.sin(Math.PI * p) * 7 * c.thr }
  const b = age - c.dur; if (b > 0 && b < .2) { aU = R - .16 * Math.sin(Math.PI * b / .2); aL = R * .94 } else if (b >= .2) { aU = R; aL = R * .94; kL = Math.max(kL, .9) }   // the upper body bumps on landing
  return { x: c.x + Math.cos(c.ph) * sl, y: c.y + Math.sin(c.ph) * sl, aU, aL, kL, flU, flL, lift, p };
}
function zlDeadDraw() {
  const D = ZLDEAD, L = D.L, B = ZLBLOOD; if ((!L.length && !B.S.length) || typeof X == 'undefined') return;
  const now = D.now, x0 = cam.x - 60, y0 = cam.y - 60, x1 = cam.x + W + 60, y1 = cam.y + H + 60;
  X.save(); X.imageSmoothingEnabled = false;
  // splats on the ground
  let old = 0; for (const s of B.S) { const a = now - s.t0 > B.life ? 1 - (now - s.t0 - B.life) / B.fade : 1; if (a <= 0) { old++; continue }
    if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue; X.globalAlpha = a * .9; X.fillStyle = s.c; X.fillRect(s.x, s.y, s.w, s.hh) }
  if (old) B.S = B.S.filter(s => now - s.t0 <= B.life + B.fade);
  for (let i = 0, over = L.length - D.max; i < L.length && over > 0; i++, over--) if (L[i].go == null) L[i].go = now;   // too many: the oldest break down
  for (const c of L) {
    const E = ZLC.get(c.lk); if (!E || E.slot < 0) { c.gone = 1; continue }   // its look left the cache: the body goes too
    const f0 = Math.min(c.go ?? Infinity, c.t0 + c.dur + D.life), q = now > f0 ? (now - f0) / D.brk : 0;
    if (q >= 1) { c.gone = 1; continue }
    if (q > 0 && !c.dust) { c.dust = 1; const o = zlPose(c, now - c.t0); zlSpray(o.x + c.sd * 18, o.y, 0, 0, 7, B.dirt) }
    if (c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1) continue;
    const age = now - c.t0, o = zlPose(c, age), sy = Math.sin(c.ph), al = q < .6 ? 1 : 1 - (q - .6) / .4;
    if (c.hip == null) { const LK = ZLLOOK[c.lk], Bd = LK && LK.body && ZLP.body && ZLP.body[LK.body]; c.hip = Bd && Bd.geo[ZLD5[c.row]] ? Bd.geo[ZLD5[c.row]].hem : 30 }
    // on the ground: its shadow stretches out as it goes down, then the blood pool spreads
    const g = o.p >= 1 ? Math.min(1, (age - c.dur) / D.pool) * (1 - q) : 0;
    X.globalAlpha = .22 * al * (1 - g * .6); X.fillStyle = '#000'; X.beginPath(); X.ellipse(o.x + c.sd * 16 * Math.sin(o.aU), o.y + 1, 7 + 15 * Math.sin(o.aU), 3 + 2 * Math.sin(o.aU), 0, 0, 7); X.fill();
    if (g > 0) { X.globalAlpha = .7 * al; X.fillStyle = D.blood; X.beginPath(); X.ellipse(o.x + c.sd * 20, o.y + 3, 6 + 16 * g, 3 + 7 * g, 0, 0, 7); X.fill() }
    // the body: legs, then the upper body from the hips (over the legs, so the joint stays closed). A fall toward or away
    // from the camera lies a little thinner; breaking down flattens it into the ground.
    const dz = (1 - (1 - D.kg) * Math.abs(sy) * Math.sin(o.aU)) * (1 - .9 * q), hy = c.hip, sx = E.x + ZLFR.idle[0] * ZLBW, sy0 = E.y + c.row * ZLCH, ov = 3;
    X.globalAlpha = al; X.save(); X.translate(Math.round(o.x), Math.round(o.y - o.lift + 2 * q)); X.scale(1, dz);
    X.save(); X.rotate(c.sd * o.aL); X.scale(o.flL, o.kL); X.drawImage(ZLPG.cv, sx, sy0 + hy - ov, ZLBW, ZLCH - hy + ov, -ZLBX, hy - ov - 44, ZLBW, ZLCH - hy + ov); X.restore();
    const hx = Math.sin(c.sd * o.aL) * (44 - hy) * o.kL, hyS = -Math.cos(o.aL) * (44 - hy) * o.kL;   // the hips, at the top of the legs
    X.translate(hx, hyS); X.rotate(c.sd * o.aU); X.scale(o.flU, 1); X.drawImage(ZLPG.cv, sx, sy0, ZLBW, hy, -ZLBX, -hy, ZLBW, hy); X.restore();
  }
  X.restore(); if (L.some(c => c.gone)) D.L = L.filter(c => !c.gone);
}
// drops in the air are drawn over everything on the ground (with the other particles)
function zlBloodDraw() {
  const B = ZLBLOOD; if (!B.D.length || typeof X == 'undefined') return;
  for (const d of B.D) { X.fillStyle = d.c; X.fillRect(Math.round(d.x), Math.round(d.y - d.h), d.sz, d.sz) }
}
// hooks: zombies of a converted type get a look when made; the sprite, shadow and crawl-out use the look's frames
{ const mk0 = mk; mk = function (t, x, y) { const z = mk0(t, x, y); try { if (ZLTYPE[t]) z.lk = zlDeal(t, x, y) } catch (e) {} return z } }
{ const fr0 = zFr; zFr = function (z, T) { return zlFr(z, T) || fr0(z, T) } }
{ const ft0 = zFeet; zFeet = function (z) { if (z.lk != null && zlOn() && ZLC.has(z.lk) && ZLC.get(z.lk).slot >= 0) return [z.y + 16, 41, 20]; return ft0(z) } }
{ const st0 = start; start = function () { ZLSEED = (Math.random() * 4294967296) >>> 0; ZLW = null; ZLDEAD.L = []; ZLBLOOD.D = []; ZLBLOOD.S = []; return st0.apply(this, arguments) } }
// a kill leaves the body (pKill runs for every zombie killed); bodies are drawn on the ground, under shadows and the living
{ const pk0 = pKill; pKill = function (z, T) { try { zlDie(z) } catch (e) {} return pk0.apply(this, arguments) } }
// a hit on a zombie with a look sprays blood (more on the kill, and the kill's burst is blood, not the type's colour); the
// hit's push and the bullet (its gun and where it was fired from) are kept for the fall
{ const h0 = hurt; hurt = function (z, d, kx, ky) {
  const on = z && z.lk != null && z.hp > 0 && zlOn(); if (!on) return h0.apply(this, arguments);
  let b = null; try { if (typeof bs != 'undefined') for (const q of bs) if (q.zh === z) b = q } catch (e) {}
  z._zh = [kx || 0, ky || 0, b]; const n0 = pt.length, r = h0.apply(this, arguments);
  // with the new deaths on, chars/zombie-deaths.js sprays (from events, seeded: the same on every screen)
  try { const dead = z.hp <= 0, T = ZT[z.t]; if (!(typeof zdOwnsBlood == 'function' && zdOwnsBlood())) zlSpray(z.x, z.y + 16, kx || 0, ky || 0, Math.round((dead ? ZLBLOOD.kill : ZLBLOOD.hit) * ZLBLOOD.amt));
    if (dead) for (let i = n0; i < pt.length; i++) if (pt[i].c == T.c) pt[i].c = ZLBLOOD.c[i % ZLBLOOD.c.length] } catch (e) {}
  return r } }
{ const u0 = upd; upd = function (dt) { ZLDEAD.now += dt || 0; try { zlBloodUpd(dt || 0) } catch (e) {} return u0.apply(this, arguments) } }
{ const dd0 = drawDrops; drawDrops = function () { const r = dd0.apply(this, arguments); try { zlBloodDraw() } catch (e) {} return r } }
{ const zh0 = zHoles; zHoles = function () { const r = zh0.apply(this, arguments); try { zlDeadDraw() } catch (e) {} return r } }
