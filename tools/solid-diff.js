#!/usr/bin/env node
// What stops walking and what stops shots on a map, one build against another: after a map's pieces got other solid feet (feetCollision, a new model's base), did something tall
// start to let shots through, or something solid lose its feet? Lists by kind; changes nothing.
//   node tools/solid-diff.js OLD.html NEW.html MAP      (an old build: git show main:index.html > /tmp/old.html)
// Low things may let shots pass (Dave's House: "allowed shots to go over furniture"); machines, tanks, containers, walls of shelves should not.
const [, , A, B, M] = process.argv, path = require('path');
if (M == null) { console.log('usage: node tools/solid-diff.js OLD.html NEW.html MAP'); process.exit(1) }
const H = require('./lib/headless');
const CODE = `boot();{const D=cmRead(JSON.stringify(BIMF[${+M}])).doc;if(typeof CMFTBM!='undefined')CMFTM=D.id;const out=[];
 for(const o of D.obj){let R=[];try{R=(D.ft?cmFtObjBoxes(o):cmObjBoxes(o))||[]}catch(e){}out.push({id:o.id||'',k:o.veh||o.k||(o.dc?'decal '+o.dc:'fx '+o.fx),n:R.length,shot:R.some(b=>b[4]!==2)?1:0})}
 for(const w of D.walls||[])out.push({id:w.id||'',k:'wall '+w.s,n:cmSolid(w,'w')?1:0,shot:((CMWI[w.s]||CMWI.wall).fl)!==2?1:0});global.__OUT=out}`;
const run = h => { global.__OUT = null; const l = console.log; console.log = () => {}; try { H.runSuite(CODE, { html: path.resolve(h), width: 1280 }) } finally { console.log = l } return global.__OUT };
const a = run(A), b = run(B); if (!a || !b) { console.log('could not read the map from ' + (a ? B : A)); process.exit(1) }
const I = new Map(a.map(o => [o.id, o])), J = new Map(b.map(o => [o.id, o])), same = b.filter(o => I.has(o.id)), was = o => I.get(o.id);
const list = (t, L) => { if (!L.length) return; const m = {}; for (const o of L) (m[o.k] = m[o.k] || []).push(o.id); console.log('  ' + t + ': ' + Object.entries(m).map(([k, v]) => k + (v.length > 1 ? ' ×' + v.length : '') + (v.length < 4 ? ' (' + v.join(' ') + ')' : '')).join(', ')) };
console.log(`map ${M}: ${a.length} things → ${b.length} (${a.filter(o => !J.has(o.id)).length} gone, ${b.filter(o => !I.has(o.id)).length} new)`);
list('stopped shots, now let them pass', same.filter(o => was(o).n && was(o).shot && o.n && !o.shot));
list('were solid, now not at all', same.filter(o => was(o).n && !o.n));
list('let shots pass, now stop them', same.filter(o => was(o).n && !was(o).shot && o.n && o.shot));
list('were not solid, now stop walking and shots', same.filter(o => !was(o).n && o.n && o.shot));
list('were not solid, now stop walking only', same.filter(o => !was(o).n && o.n && !o.shot));
list('gone', a.filter(o => !J.has(o.id)));
