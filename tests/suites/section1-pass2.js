// The owner's "Section 1 master map polish, pass 2" (Dec 21-22): the School, the Warehouse, Hometown Market and Main Street.
// What was taken out stays out, lamps and signs stand clear of stalls and driveways, effects have something under them, furniture has its back to a wall
// (the rules of tools/place-audit.js, tools/lib/place-rules.js); tall pieces go over people at their real height; the new pieces are real models.
// What it all looks like is checked in a browser: tools/depth-audit.js, tools/room-shots.js.
const H = require('../../tools/lib/headless'), { placeRules } = require('../../tools/lib/place-rules'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
const placeRules_=${placeRules};
const doc=i=>cmRead(JSON.stringify(BIMF[i])).doc,IDX={school:3,warehouse:1,market:14,mainst:15},DD={};for(const k in IDX)DD[k]=doc(IDX[k]);
// ----- taken out at the owner's request -----
{const GONE={school:['p998','x1000','wjujmy465','w255','a294'],warehouse:['p233','py7'],market:['p251','p312','p313','p316','p317','p320','p321','p324','p325'],
  mainst:['p633','p571','p499','p442','p866','p910','p911','p337','p961','p2498','p2499','p2555','p1782','p1704','l1644','p1781','lpk89','lpk91','p768','p773','p774','p775','p778','p779','x2805']};
 for(const k in GONE){const D=DD[k],ids=new Set([].concat(D.obj,D.walls,D.areas,D.paths,D.feats||[]).map(o=>o.id)),back=GONE[k].filter(i=>ids.has(i));ok(!back.length,k+': what the owner had taken out is out '+back.join(' '))}}
// ----- where things stand -----
{const vb=o=>{const v=cmVeh(o);if(!v)return null;const c=Math.abs(Math.cos(v.a)),t=Math.abs(Math.sin(v.a)),w=(v.L*c+v.W*t)/2,h=(v.L*t+v.W*c)/2;return[v.x-w,v.y-h,v.x+w,v.y+h]},
 base=o=>{const B=cmFtObjBoxes(o);if(!B.length)return null;return[Math.min(...B.map(b=>b[0])),Math.min(...B.map(b=>b[1])),Math.max(...B.map(b=>b[0]+b[2])),Math.max(...B.map(b=>b[1]+b[3]))]};
 // (free on purpose: the fire station's rolling tool chest, the bookstore's middle shelf; the School's torn-out lockers, a cooler, the trophy case made to be seen from all round)
 const FREE=new Set(['p542','p4_37','p445','p446','p1087','p1089']);
 for(const k in DD){const r=placeRules_(DD[k],null,vb,base);ok(!r.lights.length,k+': no lamp, pole or sign in a parking stall, a driveway or a road, or against a parked car '+r.lights.slice(0,3).join('; '));
  ok(!r.effects.length,k+': smoke, fire and warning lights have something under them '+r.effects.slice(0,3).join('; '));
  const b=r.backs.filter(t=>!FREE.has(t.split(' ')[1]));ok(!b.length,k+': stoves, basins, televisions, cabinets stand with their backs to a wall '+b.slice(0,4).join('; '))}
 const bad=placeRules_({obj:[{id:'a',fx:'smoke',x:500,y:500},{id:'b',k:'lamp',x:128,y:150},{id:'c',k:'kc_range',x:300,y:300,r:0}],paths:[{p:'line',x:0,y:0,pts:[[100,100],[100,190]]},{p:'line',x:0,y:0,pts:[[160,100],[160,190]]}],areas:[{a:'floor',x:200,y:200,w:200,h:200}],walls:[{x:200,y:200,w:200,h:6}]},null,null,base);
 ok(bad.effects.length==1&&bad.lights.length==1&&/stall/.test(bad.lights[0])&&bad.backs.length==1,'the rules do catch smoke over nothing, a lamp in a stall and a stove in the middle of a room')}
// ----- doors and ways the brief asked for -----
{const D=DD.school;ok(D.walls.some(w=>w.id=='wp2pr'&&w.s=='sdoor'&&w.x==1453)&&D.walls.some(w=>w.id=='w254'&&w.w==180),'the principal comes in from the teachers\\' break room, with a whole wall to the nurse');
 ok(DD.market.walls.some(w=>w.id=='w73'&&w.h>=130),'the Market\\'s restrooms are shut to the office behind them');
 ok(DD.mainst.walls.filter(w=>w.s=='glass'&&w.y>2220&&w.x<900).length==0,'the third house has windows, not shop glass from floor to ceiling')}
// ----- only these maps -----
ok(Object.keys(PVVPM).sort().join()=='builtin-hospital,builtin-mainst,builtin-school','one-map models: the Hospital\\'s, the School\\'s, Main Street\\'s');
{const sv=PVMD,T={};for(const i of[0,18,1,3,14,15]){PVMD=doc(i);T[i]=tpOn()?1:0}PVMD=sv;ok(!T[0]&&!T[18]&&T[1]&&T[3]&&T[14]&&T[15],'Dave\\'s House and the Hospital keep their own street furniture and drawing order')}
// ----- the new pieces are models -----
{const sv=PVMD,bad=[];PVMD=DD.mainst;try{for(const[k,t]of[['prodround'],['prodcart'],['prodbin'],['monosign','A|B'],['gatesign','A|B'],['parksign','A'],['lotgateup'],['flagstand'],['rdesk'],['rdesk_s'],['vault'],['safe'],['counter'],['display'],['toilet'],['hydrant'],['flagpole'],['lamp'],['plight'],['floodlight'],['hoop'],['stopsign'],['schoolx']]){
  let M=null;try{const E=pvVP(k);M=E&&E.m({k,x:700,y:700,a:0,o:{k,x:700,y:700,tx:t}})}catch(e){bad.push(k+': '+e.message);continue}if(!M||!(M.H>0)||!M.draw)bad.push(k)}}finally{PVMD=sv}ok(!bad.length,'each new piece is built from parts '+bad.join(' '))}
ok(['prodround','prodcart','prodbin','monosign','wallsign','gatesign','parksign','lotgateup','flagstand','rdesk_s'].every(k=>EDPN[k]&&cmOB(k)),'and is in the map editor');
{const B=k=>cmFtBase({k,x:0,y:0,tx:'DRIVE-UP|PHARMACY'});ok(['signboard','monosign','stopsign','schoolx','streetsign','parksign','lamp','floodlight','hoop','lotgateup','flagpole','trophy','couch','prodround','rdesk_s','vault'].every(k=>B(k)),'signs, posts and the new furniture are solid at their feet');
 const g=cmFtObjBoxes({k:'gatesign',x:500,y:500}).sort((a,b)=>a[0]-b[0]);ok(g.length==2&&g[1][0]-g[0][0]-g[0][2]>=60,'the cemetery\\'s arch is solid only at its two posts')}
// ----- who is over whom, by height: a person under or in front of a tall piece never covers its head -----
setGM('f');const mo_=mapOK;mapOK=()=>true;
{const res={};for(const[i,kinds]of[[15,['lamp','plight','stopsign','schoolx','streetsign','floodlight','lotgateup','gatesign']],[3,['hoop','plight','floodlight']],[1,['lotlight','lotgate']],[14,['plight']]]){mapId=i;S.mp=i;start();const V=HS.PV,seen={};
  for(const m of V.PP){const k=m.src&&m.src.k,M=m.v3;if(!k||!kinds.includes(k)||!M||(seen[k]=(seen[k]||0)+1)>2)continue;const parts=pvHideParts(V,{ck:m,mx:m.mx,my:m.my,fp:m.fp||[]}),Hc=dpHead(42),up=parts.filter(p=>p.lo>=Hc*DPH.k);let cover=0;
   for(const Dy of[860,480,130]){const c={x:m.mx,y:m.my+Dy};PVPHF_.n++;PVPHF_.pr=dpPr(c,PVZ);PVPHF_.c=c;PVPHF_.Z=PVZ;for(const[dx,dy]of[[0,12],[14,8],[-14,8],[0,26],[0,-14],[18,0],[-18,0]]){const fx=m.mx+dx,fy=m.my+dy;for(const p of up){const Q=p.hull();if(!Q||Q.length<3)continue;const hid=ftFrontP(p.P,fx,fy,c.x)?Q:dpOver(p,Hc);if(hid&&hid.length>2)continue;
     let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of Q){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}const w=Math.min(x1,fx+12)-Math.max(x0,fx-12),h=Math.min(y1,fy)-Math.max(y0,fy-42);if(w>1&&h>1&&w*h>20)cover++}}}
   (res[k]=res[k]||[0,0])[0]++;res[k][1]+=cover}}
 const bad=Object.keys(res).filter(k=>res[k][1]);ok(Object.keys(res).length>=9&&!bad.length,'people never cover the top of a tall piece they stand at, high, middle or low on the screen: '+Object.keys(res).join(', ')+(bad.length?' BUT '+bad.join(', '):''))}
// ----- fires and blinkers are on their car, smoke in the wind -----
{mapId=15;S.mp=15;start();const V=HS.PV;for(let i=0;i<3;i++)tick(1);if(!V._vl)vlBind(V);ok((V.FXF||[]).length==2&&V.FXF.every(q=>q.m.src.veh),'the crash burns on its two cars');ok(V.PP.some(m=>(m.fxl||[]).some(o=>o.fx=='hazard')),'the hazard lights blink on their own car\\'s lamps');
 let n=0,e='';const g=new Proxy({},{get:(t,k)=>k=='drawImage'?()=>{n++}:()=>{},set:()=>true});try{const o=DD.mainst.obj.find(q=>q.id=='x2804');fxPixSmoke(g,o,3.2);fxPixFire(g,o,3.2,o.x,o.y,.6)}catch(x){e=x.message}ok(!e&&n>20,'fire and smoke draw in big pixels '+e)}
mapOK=mo_;
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
