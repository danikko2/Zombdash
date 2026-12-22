// Editing a map file by the ids of its things, from a script that can be run again without harm (used by tools/gen/section1-pass2.js).
//   const M = mapEdit('school.json')          a file of src/maps
//   M.get(id)                                 the item (any list), or null
//   M.rm('p998', 'x1000')                     take items out (already gone: nothing happens)
//   M.set('p498', {y: 751})                   change fields (a field given undefined is taken out)
//   M.add('props', {id: 'p2n1', kind: …})     add, or replace the item with that id
//   M.split('w245', 'w245b', [{y: 1210, h: 217}, {y: 1479, h: 141}])   one wall into two (or more: ids b, c, …)
//   M.inBox(x0, y0, x1, y1)                   [list, item] of everything whose place or box touches the box
//   M.clear([x0, y0, x1, y1], {keep: [ids]})  take out everything that lies wholly inside the box (a house with all that is in it);
//                                             returns what only touches it: decide those by hand
//   M.save()                                  write it in the map text layout; prints what changed
// Everything is counted once, when it really changes: a second run says "nothing to do".
'use strict';
const fs = require('fs'), path = require('path'), { mapText } = require('./map-text');
const DIR = path.join(__dirname, '../../src/maps');
function mapEdit(file, o) {
  o = o || {};
  const F = path.isAbsolute(file) ? file : path.join(DIR, file), d = JSON.parse(fs.readFileSync(F, 'utf8')), log = [], miss = [];
  const lists = () => Object.keys(d).filter(k => Array.isArray(d[k]) && k !== 'layers');
  const find = id => { for (const k of lists()) { const i = d[k].findIndex(q => q && q.id === id); if (i >= 0) return [k, i]; } return null; };
  const box = q => {
    if (Array.isArray(q.points) && q.points.length) { const X = q.points.map(p => p[0]), Y = q.points.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }
    return q.x == null ? null : [q.x, q.y, q.x + (q.w || 0), q.y + (q.h || 0)];
  };
  const M = {
    d, box,
    get(id) { const f = find(id); return f ? d[f[0]][f[1]] : null; },
    rm(...ids) { for (const id of ids.flat()) { const f = find(id); if (!f) continue; const q = d[f[0]].splice(f[1], 1)[0]; log.push('− ' + id + ' ' + (q.kind || q.style || '')); } return M; },
    set(id, v) {
      const q = M.get(id); if (!q) { miss.push(id); return M; }
      const a = JSON.stringify(q); for (const k in v) if (v[k] === undefined) delete q[k]; else q[k] = v[k];
      if (JSON.stringify(q) !== a) log.push('~ ' + id + ' ' + (q.kind || q.style || '') + ' ' + JSON.stringify(v)); return M;
    },
    add(list, q) {
      const f = find(q.id); if (f) { const old = d[f[0]][f[1]]; if (JSON.stringify(old) === JSON.stringify(q)) return M; d[f[0]][f[1]] = q; log.push('~ ' + q.id + ' ' + (q.kind || q.style || '')); return M; }
      (d[list] = d[list] || []).push(q); log.push('+ ' + q.id + ' ' + (q.kind || q.style || '')); return M;
    },
    split(id, id2, parts) {
      if (M.get(id2)) return M; const f = find(id); if (!f) { miss.push(id); return M; }
      const q = d[f[0]][f[1]], out = parts.map((p, i) => Object.assign({}, q, p, i ? { id: i === 1 ? id2 : id2.slice(0, -1) + String.fromCharCode(id2.charCodeAt(id2.length - 1) + i - 1) } : {}));
      d[f[0]].splice(f[1], 1, ...out); log.push('/ ' + id + ' → ' + out.map(e => e.id).join(', ')); return M;
    },
    inBox(x0, y0, x1, y1) { const L = []; for (const k of lists()) for (const q of d[k]) { const b = q && box(q); if (b && b[0] < x1 && b[2] >= x0 && b[1] < y1 && b[3] >= y0) L.push([k, q]); } return L; },
    clear(R, p) {
      p = p || {}; const keep = new Set(p.keep || []), rest = [];
      for (const [, q] of M.inBox(...R)) { if (keep.has(q.id)) continue; const b = box(q); if (b[0] >= R[0] && b[2] <= R[2] && b[1] >= R[1] && b[3] <= R[3]) M.rm(q.id); else rest.push(q); }
      return rest;
    },
    save(quiet) {
      if (miss.length) console.log(path.basename(F) + ': NOT FOUND ' + miss.join(', '));
      if (!log.length) { console.log(path.basename(F) + ': nothing to do'); return 0; }
      if (!o.dry) fs.writeFileSync(F, mapText(d));
      console.log(path.basename(F) + ': ' + log.length + ' changes' + (o.dry ? ' (dry run)' : '')); if (!quiet) for (const l of log) console.log('  ' + l.slice(0, 200)); return log.length;
    }
  };
  return M;
}
module.exports = { mapEdit };
