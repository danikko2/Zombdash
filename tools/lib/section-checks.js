// What every map of a section brought to the 2.5D view must hold (docs/CONVERT-25D.md), as code for a test suite: tests/suites/section2.js and section3.js.
// Nothing that stands is a flat picture or a stacked one, every model builds from parts at any angle, lamps, effects and furniture stand where they belong, the view
// draws from all over the map, and people never cover the top of a tall piece they stand at.
//   sectionChecks({free: [ids of furniture that stands free on purpose], lie: [kinds that lie flat on the ground]}) → source text, to go inside a runSuite template, after:
//   IDX = {name: map number, …}, DD = {name: its document, …}
const { placeRules } = require('./place-rules');
module.exports.sectionChecks = (o = {}) => `const placeRules_=${placeRules};
// what may be a picture on the ground: things that lie flat there (scattered bones, a skull)
const LIE=new Set(${JSON.stringify(['bones','skull'].concat(o.lie||[]))});
// furniture that stands free on purpose, by id
const S2FREE=new Set(${JSON.stringify(o.free||[])});
const how=(o,D)=>{if(o.veh)return typeof PVVK[o.veh]=='function'||PVVK[o.veh]?'model':'flat';if(pvIsTree(o,D))return 'tree';const E=pvVP(o.k);if(E&&pvOptOK(E.opt))return 'model';if(PVMK.has(o.k)&&pvOptOK(PVMOPT[o.k]))return 'boxes';return PVPH[o.k]?'stack':'flat'};
{const sv=PVMD;try{for(const n in DD){const D=PVMD=DD[n],C={};for(const o of D.obj){if(o.dc||o.fx||o.k=='craftbench')continue;const h=how(o,D),k=o.veh||o.k;(C[h]=C[h]||new Set()).add(k)}
  const flat=[...C.flat||[]].filter(k=>!LIE.has(k));ok(!flat.length,n+': nothing that stands is a flat picture '+flat.join(' '));ok(!(C.stack&&C.stack.size),n+': nor a picture stacked up '+[...C.stack||[]].join(' '))}}finally{PVMD=sv}}
// ----- every model builds, at every quarter turn and at an angle, with its numbers in order -----
// (these cut their parts out of the prop's own picture, which this test's canvas doesn't have: checked in a browser)
const PIC=new Set(['signboard','bookshelf','vending','propane','awning','pump','pricesign','pmeter','deptsign','nameplate','medtent','mtent','dplate','sanit','hsign','xbox','potrack','tv_flat']);
{const sv=PVMD;try{for(const n in DD){const D=PVMD=DD[n],seen=new Set(),bad=[];let c=0;for(const o of D.obj){if(o.dc||o.fx||o.veh)continue;const E=pvVP(o.k);if(!E||!pvOptOK(E.opt)||pvIsTree(o,D)||seen.has(o.k)||PIC.has(o.k))continue;seen.add(o.k);
   for(const r of[+o.r||0,90,200]){const a=r*Math.PI/180,q=Object.assign({},o,{r});let M=null,e='';try{M=E.m({k:o.k,x:o.x+E.d*Math.sin(a),y:o.y-E.d*Math.cos(a),a,o:q})}catch(x){e=x.message}c++;
    if(!M||!(M.H>0)||!isFinite(M.H)||typeof M.draw!='function'||!(M.bb||M.L)||M.bb&&M.bb.some(v=>!isFinite(v))){bad.push(o.k+(r?'@'+r:'')+(e?' ('+e+')':''));break}}}
  ok(c>0&&!bad.length,n+': every piece is built from parts ('+seen.size+' kinds) '+bad.slice(0,8).join('; '))}}finally{PVMD=sv}}
// ----- where things stand -----
{const vb=o=>{const v=cmVeh(o);if(!v)return null;const c=Math.abs(Math.cos(v.a)),t=Math.abs(Math.sin(v.a)),w=(v.L*c+v.W*t)/2,h=(v.L*t+v.W*c)/2;return[v.x-w,v.y-h,v.x+w,v.y+h]},
 base=o=>{const B=cmFtObjBoxes(o);if(!B.length)return null;return[Math.min(...B.map(b=>b[0])),Math.min(...B.map(b=>b[1])),Math.max(...B.map(b=>b[0]+b[2])),Math.max(...B.map(b=>b[1]+b[3]))]};
 for(const n in DD){CMFTM=DD[n].id;const r=placeRules_(DD[n],null,vb,base);ok(!r.lights.length,n+': no lamp, pole or sign in a parking stall, a driveway or a road, or against a parked car '+r.lights.slice(0,4).join('; '));
  ok(!r.effects.length,n+': smoke, fire and warning lights have something under them '+r.effects.slice(0,4).join('; '));const b=r.backs.filter(t=>!S2FREE.has(t.split(' ')[1]));ok(!b.length,n+': furniture with a back stands against a wall '+b.slice(0,5).join('; '))}}
// ----- the view of each map draws without an error, from all over it -----
setGM('f');const mo_=mapOK;mapOK=()=>true;
for(const n in IDX){mapId=IDX[n];S.mp=mapId;start();const V=HS.PV,bad=[];let c=0,w=0;ok(HS.FT&&V&&V.PP.length>20,n+': '+(V?V.PP.length:0)+' standing pieces, '+(V?V.W.length:0)+' walls, '+(V?V.T.length:0)+' leaning trees');
 for(let y=300;y<WH;y+=520)for(let x=400;x<WW;x+=700){for(const p of PL){p.x=x;p.y=y}cam.x=x-W/2;cam.y=y-H/2;try{pvFade(V);pvFrame(V,'lo');pvFrame(V,'hi');c++;w=Math.max(w,(V.FS||[]).length)}catch(e){bad.push(Math.round(x)+','+Math.round(y)+': '+e.message)}}
 ok(c>=9&&!bad.length,n+': drawn from '+c+' places '+bad.slice(0,3).join('; '));
 // ----- a person under or in front of a tall piece never covers its head -----
 const res={},seen={};for(const m of V.PP){const k=m.src&&(m.src.k||m.src.veh),M=m.v3;if(!k||!M||M.wm||M.ov||m.src.veh||!(M.H>=86)||(seen[k]=(seen[k]||0)+1)>2)continue;const parts=pvHideParts(V,{ck:m,mx:m.mx,my:m.my,fp:m.fp||[]}),Hc=dpHead(42),up=parts.filter(p=>p.lo>=Hc*DPH.k);let cover=0;
  for(const Dy of[860,480,130]){const c={x:m.mx,y:m.my+Dy};PVPHF_.n++;PVPHF_.pr=dpPr(c,PVZ);PVPHF_.c=c;PVPHF_.Z=PVZ;for(const[dx,dy]of[[0,12],[14,8],[-14,8],[0,26],[0,-14],[18,0],[-18,0]]){const fx=m.mx+dx,fy=m.my+dy;for(const p of up){const Q=p.hull();if(!Q||Q.length<3)continue;if(dpHangs(p,Hc))continue;
     let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of Q){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}const w=Math.min(x1,fx+12)-Math.max(x0,fx-12),h=Math.min(y1,fy)-Math.max(y0,fy-42);if(w>1&&h>1&&w*h>20)cover++}}}
  (res[k]=res[k]||[0,0])[0]++;res[k][1]+=cover}
 const cov=Object.keys(res).filter(k=>res[k][1]);ok(!cov.length,n+': people never cover the top of a tall piece they stand at ('+(Object.keys(res).join(', ')||'none so tall')+')'+(cov.length?' BUT '+cov.join(', '):''))}
`;
