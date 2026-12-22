// tools/gen/mainst-25d.js — Main Street (src/maps/mainst.json) in 2.5D (Dec 11, 2026, the owner: every Hometown map, everything
// standing up). The 3D pieces are in src/js/world/street-pieces.js (and market-, warehouse-pieces.js); this script makes the map
// changes. Safe to run again:
//   - the 2.5D view on
//   - a roof over every building (found as a cluster of touching walls, buildings()): houses, the chapel, the cabin and the shed
//     (siding, wood or plank walls) get a shingled hip roof, as at Dave's House, in a colour picked from the building's place;
//     shops, the bank, the fire hall and the police station (brick, stone or concrete) an unseen roof, so their insides show, with
//     brick or white outside walls. The houses keep their own siding colours (perspective.js).
//   - doorways ('door') become open wooden doors: sdoor, sdoor2 when wider than 56 px
// Use: node tools/gen/mainst-25d.js [--dry], then node tools/map-normalise.js src/maps/mainst.json and
// node tools/check-map.js src/maps/mainst.json
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'..','..','src','maps','mainst.json');
const SKIP=new Set(['fence','ironfence','picketwall','wirewall','hedgewall','hidden','barricade','lowstone','lowconcrete']);
// buildings: clusters of walls that touch (3 px), at least 3000 px² of box: {x,y,w,h, st: wall styles counted}
function buildings(walls){const W=walls.filter(w=>!SKIP.has(w.style)),par=W.map((_,i)=>i),f=i=>par[i]==i?i:(par[i]=f(par[i]));
 const near=(a,b)=>a.x<=b.x+b.w+3&&b.x<=a.x+a.w+3&&a.y<=b.y+b.h+3&&b.y<=a.y+a.h+3;
 for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length;j++)if(near(W[i],W[j]))par[f(i)]=f(j);
 const C={};W.forEach((w,i)=>{(C[f(i)]=C[f(i)]||[]).push(w)});const out=[];
 for(const k in C){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const st={};for(const w of C[k]){x0=Math.min(x0,w.x);y0=Math.min(y0,w.y);x1=Math.max(x1,w.x+w.w);y1=Math.max(y1,w.y+w.h);st[w.style]=(st[w.style]||0)+1}
  if((x1-x0)*(y1-y0)>=3000)out.push({x:x0,y:y0,w:x1-x0,h:y1-y0,st})}return out.sort((a,b)=>a.y-b.y||a.x-b.x)}
const SHING=['brown','grey','black','red','green','brown','grey'];
function convert(d){const log=[];
 if(!d.perspective){d.perspective=true;log.push('2.5D view on')}
 if(!d.features.some(f=>f.kind=='roof')){let n=0;for(const b of buildings(d.walls)){const st=b.st,big=(k)=>st[k]||0,id='froofms'+(++n);
   let o;if(big('siding')+big('wood')+big('plank')>=4)o={c:SHING[(Math.round(b.x/7)+Math.round(b.y/11))%SHING.length],s:'cream'};
   else o={v:'none',s:big('brick')>=4?'brick':'white'};
   d.features.push({id,kind:'roof',x:b.x,y:b.y,w:b.w,h:b.h,options:o});log.push('roof '+id+' '+JSON.stringify(o)+' over '+[b.x,b.y,b.w,b.h].join(','))}}
 let nd=0;for(const w of d.walls)if(w.style=='door'){w.style=Math.max(w.w,w.h)>56?'sdoor2':'sdoor';nd++}if(nd)log.push(nd+' doorways → open doors');
 return log}
if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=convert(d);console.log(log.join('\n')||'nothing to change');
 if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n')}
module.exports={convert,buildings};
