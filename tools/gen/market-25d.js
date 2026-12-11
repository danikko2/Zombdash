// tools/gen/market-25d.js — Hometown Market (src/maps/market.json) in 2.5D (Dec 11, 2026, the owner: every Hometown map, everything
// standing up). The 3D pieces are in src/js/world/market-pieces.js and warehouse-pieces.js; this script makes the map changes. Safe to
// run again: the 2.5D view on, an unseen roof (look None, Brick siding) over the store and its dock, the doorways inside open wooden
// doors (sdoor). Use: node tools/gen/market-25d.js [--dry], then node tools/map-normalise.js src/maps/market.json and
// node tools/check-map.js src/maps/market.json
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'..','..','src','maps','market.json');
const BX={x0:297,y0:757,x1:2163,y1:2043};   // the store's outer walls
function convert(d){const log=[];
 if(!d.perspective){d.perspective=true;log.push('2.5D view on')}
 if(!d.features.some(f=>f.kind=='roof')){d.features.push({id:'froofmk',kind:'roof',x:BX.x0,y:BX.y0,w:BX.x1-BX.x0,h:BX.y1-BX.y0,options:{v:'none',s:'brick'}});log.push('roof over the store (none, brick)')}
 for(const w of d.walls)if(w.style=='door'&&w.x>BX.x0+8&&w.x<BX.x1-8&&w.y>BX.y0+8&&w.y<BX.y1-8){w.style='sdoor';log.push('door '+w.id+' → sdoor')}
 return log}
if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=convert(d);console.log(log.join('\n')||'nothing to change');
 if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n')}
module.exports={convert};
