// The text layout of a map file in src/maps/ (what the Map Workshop's publishing and the map tools write): top-level keys one per
// line, a list one item per line (each item compact), small objects compact, the terrain rows one per line. Writing a map this way
// keeps a published change to the lines that changed, so `git diff` shows just your edits.
//   mapText(obj) → the file's text (ends with a newline)
'use strict';
const J = v => JSON.stringify(v);
function list(a, ind) { return a.length ? '[\n' + a.map(x => ind + ' ' + J(x)).join(',\n') + '\n' + ind + ']' : '[]'; }
const isList = (k, v) => Array.isArray(v) && v.length > 0 && (k === 'rows' || v.every(x => x && typeof x === 'object' && !Array.isArray(x)));
// an object holding lists (terrain, zombieSpawns): its keys on one line, each list's items one per line
function holder(o) { return '{' + Object.keys(o).map(k => J(k) + ': ' + (isList(k, o[k]) ? list(o[k], ' ') : J(o[k]))).join(', ') + '}'; }
function mapText(o) {
  const L = Object.keys(o).map(k => {
    const v = o[k];
    let s;
    if (isList(k, v)) s = list(v, ' ');
    else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).some(q => isList(q, v[q]))) s = holder(v);
    else s = J(v);
    return ' ' + J(k) + ': ' + s;
  });
  return '{\n' + L.join(',\n') + '\n}\n';
}
module.exports = { mapText };
