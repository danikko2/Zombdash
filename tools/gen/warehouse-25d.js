// tools/gen/warehouse-25d.js — the Warehouse (src/maps/warehouse.json) in 2.5D (Dec 11, 2026, the owner's brief: everything on the
// map stands up). The 3D pieces are in src/js/world/warehouse-pieces.js; this script makes the map changes. Safe to run again.
//   - the 2.5D view on, an unseen roof (look None, Metal panels) over the building, so its outside walls are ribbed metal panels
//   - doors in the doorways: roll-up doors (rolled up) in the three dock openings, double doors out east and into the offices,
//     single doors for the offices, washrooms and the locker room (the School's doorGaps finds the gaps)
//   - the stall walls become toilet partitions (low in 2.5D)
//   - the control cabinets turned and stood against their walls, the toilets backed onto theirs, the filing cabinets and the exit sign
//     swapped for the School's 3D ones (fcab3, exit3) against their walls
// Use: node tools/gen/warehouse-25d.js [--dry], then node tools/map-normalise.js src/maps/warehouse.json and
// node tools/check-map.js src/maps/warehouse.json
const fs=require('fs'),path=require('path');
const{wallSnap,doorGaps}=require('./school-polish.js');
const FILE=path.join(__dirname,'..','..','src','maps','warehouse.json');
const BX={x0:457,y0:677,x1:1343,y1:1123};   // the building's outer walls

function convert(d){const W=d.walls,P=d.props,log=[];
 if(!d.perspective){d.perspective=true;log.push('2.5D view on')}
 if(!d.features.some(f=>f.kind=='roof')){d.features.push({id:'froofwh',kind:'roof',x:BX.x0,y:BX.y0,w:BX.x1-BX.x0,h:BX.y1-BX.y0,options:{v:'none',s:'metal'}});log.push('roof over the building (none, metal panels)')}
 // doors
 if(!W.some(w=>/^(rollup|sdoor2?)$/.test(w.style))){
  const outer=g=>g.hz?(g.a.y<=BX.y0+1||g.a.y>=BX.y1-7):(g.a.x<=BX.x0+1||g.a.x>=BX.x1-7);
  for(const g of doorGaps(W)){const wd=g.s-g.e,st=outer(g)&&wd>=60?'rollup':wd>=52?'sdoor2':'sdoor',w=g.hz?{x:g.e,y:g.a.y,w:wd,h:g.a.h,style:st}:{x:g.a.x,y:g.e,w:g.a.w,h:wd,style:st};
   if(st=='rollup')w.color='#c8ccd2';W.push(w);log.push('door '+st+' '+(g.hz?'H y'+g.a.y:'V x'+g.a.x)+' '+g.e+'–'+g.s)}}
 // the stall walls
 for(const w of W)if(w.style=='metal'&&w.w<=6&&w.h<=60&&w.x>BX.x0&&w.x<BX.x1&&w.y>BX.y0&&w.y<BX.y1){w.style='partition';log.push('partition '+w.id)}
 // props against their walls
 const snap=(p,dir,back,gap)=>{if(!wallSnap(W.filter(w=>!/^(rollup|sdoor2?|door)$/.test(w.style)),p,dir,back,gap))log.push('  no wall '+dir+' of '+p.id+' '+p.kind)};
 for(const p of P){
  if(p.kind=='panel'&&!p.rot){const dir=p.x<BX.x0+40?'w':'n';snap(p,dir,12,1);log.push('panel '+p.id+' against the '+dir+' wall')}
  else if(p.kind=='wc'&&!p.rot){snap(p,'s',28,1);log.push('toilet '+p.id+' backed onto the south wall')}
  else if(p.kind=='fcab'){p.kind='fcab3';snap(p,'n',26,1);log.push('filing cabinet '+p.id+' → fcab3')}
  else if(p.kind=='exitsign'){p.kind='exit3';log.push('exit sign '+p.id+' → exit3')}}
 return log}

if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=convert(d);console.log(log.join('\n')||'nothing to change');
 if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n')}
module.exports={convert};
