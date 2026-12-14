// tools/gen/mainst-overhaul.js — the Main Street overhaul (the owner's brief, Dec 12 2026; plan and numbers in docs/MAINST-OVERHAUL.md).
// Rebuilds src/maps/mainst.json from the baseline map (branch/tag mainst-overhaul-baseline) every time it runs, so it can be run
// again after any change to this script: node tools/gen/mainst-overhaul.js [--dry] [--phase N]; then node tools/map-normalise.js
// src/maps/mainst.json and node tools/check-map.js src/maps/mainst.json.
// Phase 1 (layout): Elm and Maple four lanes wide like Main, wider sidewalks everywhere, the shop rows 12 px back from Main, the lots
// squeezed and laid out again, fences and dead ends opened, longer driveways, a simpler park. The map stays 109×89 tiles and every
// business stays.
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=path.join(__dirname,'../..'),FILE=path.join(ROOT,'src/maps/mainst.json'),BASE='mainst-overhaul-baseline';
function baseline(){for(const ref of [BASE,'origin/'+BASE]){try{return JSON.parse(execSync('git show '+ref+':src/maps/mainst.json',{cwd:ROOT,maxBuffer:1<<28,stdio:['ignore','pipe','ignore']}).toString())}catch(e){}}throw new Error('no baseline: git fetch origin '+BASE)}

// ---------- the new street layout ----------
const ST={elm:{n0:392,r0:432,r1:576,s1:616,c:504},main:{n0:1164,r0:1212,r1:1356,s1:1404,c:1284},maple:{n0:2034,r0:2074,r1:2218,s1:2258,c:2146},
 oak:{w0:1792,r0:1836,r1:1932,e1:1976,c:1884}};
const lin=(y,y0,d0,y1,d1)=>d0+(d1-d0)*(y-y0)/(y1-y0);
// the back of the south row's buildings by sub-column (the lots behind them are squeezed from there to Maple)
const backOf=x=>x<848?1760:x<1078?1640:x<1528?1826:x<1792?1630:x<1976?1700:x<2556?1810:1660;
// how far a thing at (x, y) of the baseline map moves south (north: negative)
function dyOf(x,y){const col=x<345?'W':x<1792?'MW':x<1976?'OAK':x<3144?'ME':'E',edge=col=='W'||col=='E';
 if(y<392)return 0;
 if(y<540)return y<418?0:y<514?38:76;                                   // Elm: its north sidewalk, the road, its south sidewalk
 if(y<1176){if(edge)return y<(col=='W'?880:870)?48:0;
  if(col=='ME'&&x>=2726)return y<610?60:y<900?14:0;                     // the gas station: its mart moves a little, its canopy and pumps stay
  return y<880?lin(y,540,76,880,-12):-12}
 if(y<1212)return edge||(col=='ME'&&x>=2726)?0:y<1200?-12:0;            // Main's north sidewalk: shop fronts back, kerb things stay
 if(y<1356)return 0;
 if(y<1392)return edge?0:y>1380?12:0;
 if(y<2072){if(edge)return y<(col=='W'?1742:1740)?0:-20;const b=backOf(x);return y<b?12:lin(y,b,12,2072,-38)}
 if(y<2220)return y<2098?-30:y<2194?0:30;                               // Maple
 if(x>=1985&&x<2335&&y>=2590)return 0;                                  // the depot and its platform stay
 if(x>=1985&&x<2335)return lin(y,2220,38,2590,0);                       // the lot north of the depot is squeezed
 return y<2640?38:y<2700?lin(y,2640,38,2700,0):0}
// Oak's sidewalks grow toward the road: the things at its old kerbs follow the new ones
const dxOf=(x,y,k)=>/^(stopsign|tlight|schoolx|rrxing|rrxing2|tpole)$/.test(k)?(x>=1806&&x<1832?14:x>=1936&&x<1962?-14:0):0;
// the house on Main's south side at the west edge moves 12 px west: a wider way between it and the police station
const dxAll=(x,y)=>x<345&&y>=1392&&y<1742?-12:0;

function phase1(d,log){const R=n=>Math.round(n*10)/10;
 const each=(f)=>{for(const k of ['props','vehicles','decals','effects'])for(const o of d[k])f(o,k)};
 // ---- everything moves by its band ----
 each(o=>{const dy=dyOf(o.x,o.y),dx=dxOf(o.x,o.y,o.kind)+dxAll(o.x,o.y);o.y=R(o.y+dy);o.x=R(o.x+dx)});
 for(const o of d.props)if(o.kind=='marquee'&&o.y>1190)o.y=R(o.y-12);
 for(const w of d.walls){const cx=w.x+w.w/2,cy=w.y+w.h/2;w.y=R(w.y+dyOf(cx,cy));w.x=R(w.x+dxAll(cx,cy))}
 const GROUND=/^(paving|mowed|walkway|sandlot)$/;
 for(const a of d.areas){if(GROUND.test(a.kind)&&a.h>40){const t=a.y+dyOf(a.x+a.w/2,a.y+1),b=a.y+a.h+dyOf(a.x+a.w/2,a.y+a.h-1);a.y=R(t);a.h=R(b-t)}else{const cx=a.x+a.w/2,cy=a.y+a.h/2;a.y=R(a.y+dyOf(cx,cy));a.x=R(a.x+dxAll(cx,cy))}}
 for(const p of d.paths)if(p.kind!='road')for(const q of p.points){const x=q[0],y=q[1];q[1]=R(y+dyOf(x,y));q[0]=R(x+dxAll(x,y))}
 for(const f of d.features)if(f.kind=='roof'||f.kind=='cityhall'){const cx=f.x+f.w/2,cy=f.y+f.h/2;f.y=R(f.y+dyOf(cx,cy));f.x=R(f.x+dxAll(cx,cy))}
 // ---- the streets ----
 const P=id=>d.paths.find(p=>p.id==id),A=id=>d.areas.find(a=>a.id==id),four={cl:'double',lanes:2,edge:0,curb:1};
 Object.assign(P('l11'),{points:[[0,ST.elm.c],[3488,ST.elm.c]],width:144,options:Object.assign({},four)});
 Object.assign(P('l12'),{points:[[0,ST.maple.c],[3488,ST.maple.c]],width:144,options:Object.assign({},four)});
 P('l10').width=ST.oak.r1-ST.oak.r0;
 const sw=(id,y0,y1)=>Object.assign(A(id),{y:y0,h:y1-y0});
 sw('a1',ST.elm.n0,ST.elm.r0);sw('a2',ST.elm.r1,ST.elm.s1);sw('a3',ST.main.n0,ST.main.r0);sw('a4',ST.main.r1,ST.main.s1);sw('a5',ST.maple.n0,ST.maple.r0);sw('a6',ST.maple.r1,ST.maple.s1);
 Object.assign(A('a7'),{x:ST.oak.w0,w:ST.oak.r0-ST.oak.w0});Object.assign(A('a8'),{x:ST.oak.r1,w:ST.oak.e1-ST.oak.r1});
 const jn=(id,s)=>Object.assign(A(id),{x:ST.oak.r0,w:ST.oak.r1-ST.oak.r0,y:s.r0,h:s.r1-s.r0});jn('a13',ST.main);jn('a14',ST.elm);jn('a15',ST.maple);
 const g=d.features.find(f=>f.kind=='roadgraph');for(const n of g.nodes)if(n[1]==466)n[1]=ST.elm.c;
 for(const p of d.zombieSpawns.points){if(p.y==442)p.y=ST.elm.c-24;if(p.y==490)p.y=ST.elm.c+24}
 // the corner signs stand near the new kerbs
 for(const o of d.props)if(/^(stopsign|streetsign|schoolx)$/.test(o.kind)){if(o.y>=400&&o.y<416)o.y=422;else if(o.y>=616&&o.y<644)o.y=588;else if(o.y>=2040&&o.y<2064)o.y=2062;else if(o.y>=2258&&o.y<2290)o.y=2230}
 log.push('streets: Elm and Maple 144 wide with four lanes, sidewalks 40; Main\'s sidewalks 48; Oak 96 wide, sidewalks 44');
}

// ---------- parking lots, laid out again ----------
// A seeded pick so every run gives the same map
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const inR=(o,r)=>o.x>=r[0]&&o.x<=r[2]&&o.y>=r[1]&&o.y<=r[3];
const STALL=50,DEEP=88,LINE={kind:'line',width:3,color:'#e8e8e0',options:{st:'solid'}};
// clear a lot: its stall lines and its vehicles (returned, to be parked again or dropped)
function lotClear(d,r){d.paths=d.paths.filter(p=>!(p.kind=='line'&&p.color=='#e8e8e0'&&p.points.every(q=>q[0]>=r[0]-2&&q[0]<=r[2]+2&&q[1]>=r[1]-2&&q[1]<=r[3]+2)));
 const V=d.vehicles.filter(v=>inR(v,r));d.vehicles=d.vehicles.filter(v=>!inR(v,r));return V}
// a row of stalls: head 'n' (cars nose north, the row's top at at), 's', 'w', 'e'; from a to b along the row; skip: [[a,b]...] left open;
// returns the stall centres [x, y, rot]
let LID=0;
function stalls(d,head,at,a,b,skip){const out=[],hz=head=='n'||head=='s',n=Math.floor((b-a)/STALL),free=(u0,u1)=>!(skip||[]).some(k=>u1>k[0]&&u0<k[1]);
 const ln=(u)=>{const p0=head=='n'||head=='w'?at:at-DEEP,p1=p0+DEEP;d.paths.push(Object.assign({id:'lpk'+(LID++),points:hz?[[u,p0],[u,p1]]:[[p0,u],[p1,u]]},JSON.parse(JSON.stringify(LINE))))};
 for(let i=0;i<n;i++){const u0=a+i*STALL,u1=u0+STALL;if(!free(u0,u1))continue;ln(u0);ln(u1);const c=(head=='n'||head=='w'?at:at-DEEP)+DEEP/2;
  out.push(hz?[u0+STALL/2,c,head=='n'?270:90]:[c,u0+STALL/2,head=='w'?0:180])}
 // the same line drawn twice between neighbours: keep one
 const seen=new Set();d.paths=d.paths.filter(p=>{if(!/^lpk/.test(p.id))return true;const k=JSON.stringify(p.points);if(seen.has(k))return false;seen.add(k);return true});
 return out}
// park cars from a pool in some of the stalls (fill 0..1), each a little crooked
function park(d,S,pool,fill,R){const pick=S.filter(()=>R()<fill);for(const st of pick){const v=pool.shift();if(!v)break;v.x=st[0];v.y=st[1];v.rot=Math.round((st[2]+(R()-.5)*4+360)%360*10)/10;d.vehicles.push(v)}}
const apron=(d,id,x,y,w,h,s)=>d.areas.push({id,kind:'paving',x,y,w,h,options:{s:s||'asphalt',cracks:1,curb:0}});

function lots(d,log){const R=rng(1215),A=id=>d.areas.find(a=>a.id==id),P=id=>d.props.find(p=>p.id==id),rmV=(ids)=>d.vehicles=d.vehicles.filter(v=>!ids.includes(v.id));
 const sign=(txt,x,y)=>{const p=d.props.find(q=>q.kind=='signboard'&&q.text==txt);if(p){p.x=x;p.y=y}return p};
 let n0=d.vehicles.length;
 // ---- behind the north shops, west of Oak (diner, public parking): one row along Elm, a wide aisle, open ground by the shops' backs
 {const r=[632,620,1782,918];Object.assign(A('a782'),{x:r[0],y:r[1],w:r[2]-r[0],h:r[3]-r[1]});
  Object.assign(A('a783'),{y:576,h:46});Object.assign(A('a784'),{y:576,h:46});Object.assign(A('a785'),{x:1782,w:54,y:736,h:64});
  Object.assign(A('a856'),{y:626,h:88});d.areas=d.areas.filter(a=>a.id!='a858');d.props=d.props.filter(p=>!(inR(p,[1160,740,1240,860])&&/tree|bush/.test(p.kind)));
  const V=lotClear(d,r),S=stalls(d,'n',626,652,1752,[[650,752],[1450,1552],[1152,1252]]);park(d,S,V,.5,R);
  sign('DINER PARKING',776,618);sign('PUBLIC PARKING 2 HR',1426,618)}
 // ---- behind the north shops, east of Oak (pizza pickup, urgent care patients)
 {const r=[1986,620,2536,914];Object.assign(A('a880'),{x:r[0],y:r[1],w:r[2]-r[0],h:r[3]-r[1]});
  Object.assign(A('a881'),{y:576,h:46});Object.assign(A('a882'),{y:576,h:46});Object.assign(A('a883'),{x:1932,w:58,y:736,h:64});Object.assign(A('a884'),{y:624,h:92});
  const amb=d.vehicles.filter(v=>v.kind=='amb'&&inR(v,r));d.vehicles=d.vehicles.filter(v=>!amb.includes(v));
  const V=lotClear(d,r),S=stalls(d,'n',626,2006,2506,[[2050,2152],[2420,2522],[2186,2218]]);park(d,S,V,.85,R);d.vehicles.push(...amb);
  sign('PIZZA PICKUP',2170,618);sign('PATIENT PARKING',2404,618)}
 // ---- the gas station: nothing parked across the mart's front; three stalls down its west side; one more car at the pumps
 {const r=[2736,620,3136,1164];Object.assign(A('a321'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r);
  const S=stalls(d,'w',2744,660,860,[]);const side=V.filter(v=>Math.abs(v.x-2791)<30);side.forEach((v,i)=>{if(S[i]){v.x=S[i][0];v.y=S[i][1];v.rot=180+(i-1)*1.5;d.vehicles.push(v)}});
  const pump=V.find(v=>v.id=='v963');if(pump)d.vehicles.push(pump);const pk=V.find(v=>v.id=='v926');if(pk){Object.assign(pk,{x:3026,y:1046,rot:181});d.vehicles.push(pk)}}
 // ---- the police lot: one row of cruisers along the station, the gate and its way in clear, a way through to the cafe lot
 {const r=[372,1764,842,2034];Object.assign(A('a412'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r);
  const S=stalls(d,'n',1770,392,842,[]);const cops=V.filter(v=>v.kind=='police');cops.forEach((v,i)=>{const st=S[[0,1,2,4,5,6][i]];if(st){v.x=st[0];v.y=st[1];v.rot=270;d.vehicles.push(v)}});
  // the fence: square to the new lot, the gate on Maple, a gap in its east side
  const f1=d.paths.find(p=>p.id=='l429'),f2=d.paths.find(p=>p.id=='l430');f1.points=[[374,1772],[374,2030],[560,2030]];f2.points=[[660,2030],[840,2030],[840,1960]];
  d.paths.push({id:'lpf1',kind:'chain',points:[[840,1880],[840,1772]]});
  const gate=d.props.find(p=>p.kind=='lotgate');if(gate)gate.y=2030;sign('POLICE VEHICLES ONLY',716,2030);
  apron(d,'apk1',560,2034,100,40)}
 // ---- the cafe lot beside the fire station: one column of stalls on its west side, a real aisle, a way in from Maple
 {const r=[852,1644,1072,2034];Object.assign(A('a473'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r);
  const S=stalls(d,'w',856,1670,2020,[]);park(d,S,V,.6,R);sign('CAFE PARKING',1058,2030);apron(d,'apk2',952,2034,110,40)}
 // ---- the fire station's apron: crew stalls on its east side; the engines' way out to Maple
 {const r=[1082,1834,1522,2034];Object.assign(A('a558'),{y:r[1],h:r[3]-r[1]});Object.assign(A('a559'),{y:r[1],h:r[3]-r[1]});
  const V=lotClear(d,[1382,1834,1522,2034]),S=stalls(d,'e',1518,1892,1992,[]);park(d,S,V,1,R);apron(d,'apk3',1112,2034,240,40,'concrete')}
 // ---- the bank: one row behind the drive-thru, in from Maple and out to Oak
 {const r=[1532,1740,1782,2034];Object.assign(A('a619'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r),S=stalls(d,'n',1746,1552,1752,[]);park(d,S,V,.5,R);
  const o=A('a611');Object.assign(o,{x:1782,w:54});apron(d,'apk4',1610,2034,110,40)}
 // ---- behind City Hall: one row (the Mayor's stall and his limo), in from Oak and now from Maple too
 {const r=[1996,1826,2546,2034];Object.assign(A('a659'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r),limo=V.find(v=>v.kind=='limo'),rest=V.filter(v=>v!==limo);
  const S=stalls(d,'n',1832,2016,2516,[]);if(limo){Object.assign(limo,{x:S[0][0],y:S[0][1],rot:270});d.vehicles.push(limo)}park(d,S.slice(2),rest,.5,R);
  sign('RESERVED: MAYOR',2041,1830);Object.assign(A('a660'),{x:1932,w:64,y:1944,h:64});apron(d,'apk5',2372,2034,110,40)}
 // ---- the church lot: one column, in from Maple
 {const r=[2706,2262,2890,2614];Object.assign(A('a2456'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r),S=stalls(d,'w',2710,2290,2590,[]);park(d,S,V,.5,R);apron(d,'apk6',2800,2218,88,44)}
 // ---- the lot by the depot: one column, in from Maple and from Oak
 {const r=[1990,2262,2330,2590];Object.assign(A('a2504'),{y:r[1],h:r[3]-r[1]});const V=lotClear(d,r),S=stalls(d,'w',1994,2300,2550,[]);park(d,S,V,.4,R);
  apron(d,'apk7',2150,2218,100,44);apron(d,'apk8',1932,2400,58,64)}
 log.push('parking lots laid out again: one row of stalls and a wide aisle each; '+n0+' → '+d.vehicles.length+' vehicles; ways in added behind City Hall and by the depot (from Maple)')}

// ---------- street trees: fewer, set at the back of the wider sidewalks, clear of every way in ----------
function trees(d,log){const n0=d.props.length;
 const ways=d.areas.filter(a=>a.kind=='paving'&&a.options&&a.options.s!='slabs'&&a.h<70&&a.w<260).map(a=>[a.x-30,a.x+a.w+30,a.y+a.h/2]);
 const clear=(x,y)=>!ways.some(w=>x>w[0]&&x<w[1]&&Math.abs(y-w[2])<60);
 const relay=(band,yNew,gap)=>{const T=d.props.filter(p=>p.kind=='stree'&&p.y>=band[0]&&p.y<band[1]).sort((a,b)=>a.x-b.x);let last=-1e9;
  for(const t of T){const ok=t.x-last>=gap&&clear(t.x,yNew)&&!(t.x>ST.oak.w0-40&&t.x<ST.oak.e1+40);if(ok){t.y=yNew;last=t.x}else d.props.splice(d.props.indexOf(t),1)}};
 relay([600,660],604,330);            // Elm's south side (they stood in the verge the road took)
 relay([2010,2040],2046,330);         // Maple's north side
 log.push('street trees along Elm and Maple: '+(n0-d.props.length)+' fewer, at the back of the sidewalk')}

// ---------- fences, dead ends, driveways ----------
function open(d,log){const rm=ids=>{const n=d.paths.length;d.paths=d.paths.filter(p=>!ids.includes(p.id));return n-d.paths.length},P=id=>d.paths.find(p=>p.id==id);let n=0;
 // the edge houses' back fences and hedges (they closed the ways between the houses, and between them and the police station)
 n+=rm(['l1898','l1899','l1956','l1957','l2030','l2031','l2087','l2088','l2145','l2146','l2210','l2211','l2286','l2287']);
 // the southern houses' backyards: open lawn now (one side fence left standing as a keepsake)
 n+=rm(['l1557','l1558','l1643','l1701','l1702','l1778','l1779','l1829','l1830']);{const f=P('l1644');if(f)f.points=[[473,2616],[473,2534]]}
 // the northern houses' backyards: the fence along the map's edge stays, the side runs go (the yards join the side lawns)
 for(const p of d.paths)if(/^(picket|chain|woodfence|hedge)$/.test(p.kind)&&p.points.every(q=>q[1]<150)){const back=p.points.filter(q=>q[1]==26);if(back.length>=2)p.points=back;else p.kill=1}
 n+=d.paths.filter(p=>p.kill).length;d.paths=d.paths.filter(p=>!p.kill);
 // the lumber yard: a gate on Elm and an opening to the parking lot
 {const f=P('l764'),T=f.points[1][1],B=f.points[0][1];f.points=[[374,B],[374,T],[440,T]];d.paths.push({id:'lof1',kind:'chain',points:[[540,T],[620,T],[620,750]]},{id:'lof2',kind:'chain',points:[[620,846],[620,B]]});
  const s=d.props.find(q=>q.kind=='signboard'&&q.text=='LUMBER & GARDEN');if(s){s.x=586;s.y=T-6}}
 // the graveyard: a second gate, on its south side
 {const f=P('l2470');if(f){const Y0=f.points[0][1],Y1=f.points[2][1];f.points=[[3345,Y0],[3272,Y0],[3272,Y1],[3330,Y1]];d.paths.push({id:'lof3',kind:'iron',points:[[3400,Y1],[3470,Y1],[3470,Y0],[3405,Y0]]})}}
 log.push('fences: '+n+' backyard fences and hedges gone or opened; gates added to the lumber yard, the police lot and the graveyard');
 // ---- the northern driveways that run beside a house: longer, up the side of the house ----
 const A=id=>d.areas.find(a=>a.id==id),drive=(id,x,car,cx)=>{const a=A(id);Object.assign(a,{x,y:112,w:88,h:280});
  d.props=d.props.filter(p=>!(p.x>x-6&&p.x<x+94&&p.y>100&&p.y<392&&!/^(mail|tpole)$/.test(p.kind)));const v=d.vehicles.find(q=>q.id==car);if(v){v.x=cx;v.y=236;v.rot=90}};
 drive('a1103',864,'v1104',908);drive('a1182',1290,'v1183',1334);drive('a1331',2416,'v1332',2460);drive('a1470',3012,'v1471',3056);
 log.push('driveways: four northern driveways run up the side of their houses (the other two lead into garages)');
 // ---- wrecks: a clear lane past each for the Mayor\'s cruiser ----
 const V=id=>d.vehicles.find(v=>v.id==id);Object.assign(V('v2802'),{y:1258});Object.assign(V('v2803'),{y:1238});Object.assign(V('v2813'),{x:1912,rot:24});
 log.push('wrecks: the crash on Main moved to its north lanes, the SUV on Oak turned along the kerb (a clear lane past each)');
 // ---- parking meters: Main has four driving lanes and no kerb parking now ----
 {const n0=d.props.length;d.props=d.props.filter(p=>p.kind!='pmeter');log.push('parking meters: '+(n0-d.props.length)+' taken off the sidewalks')}
 // the parking lots\' lamps stand at the ends of the stalls, out of the aisles
 for(const p of d.props)if(p.kind=='plight'){if(inR(p,[632,620,1782,918])||inR(p,[1986,620,2536,914]))p.y=718}
}

// ---------- Hometown Park: the pond, the gazebo and the playground stay; wider paths, open lawn, ways in on every side ----------
function townPark(d,log){const A=id=>d.areas.find(a=>a.id==id),n0=d.props.length,at=(k,x,y)=>d.props.find(p=>p.kind==k&&Math.abs(p.x-x)<8&&Math.abs(p.y-y)<8);
 const rm=(k,x,y)=>{const p=at(k,x,y);if(p)d.props.splice(d.props.indexOf(p),1)},mv=(k,x,y,nx,ny)=>{const p=at(k,x,y);if(p){p.x=nx;p.y=ny}};
 Object.assign(A('a2344'),{x:2566,y:1850,w:570,h:40});       // the path across, west edge to east edge
 Object.assign(A('a2345'),{x:2826,y:1664,w:40,h:370});       // the path through the gazebo's plaza, north edge to Maple
 Object.assign(A('a2346'),{x:2630,y:1664,w:40,h:186});       // the north-west path down to the path across
 d.paths=d.paths.filter(p=>!['l2386','l2387','l2388','l2390'].includes(p.id));   // the hedges along Maple and a flower bed: open lawn to the sidewalk
 for(const [k,x,y] of [['picnic',2740,1707],['picnic',2700,1821],['grill',2780,1760],['bench',2700,1902],['bench',2640,1906],['bench',2882,1988],['lamp',2878,1786],
  ['trash',2818,1795],['maple',2760,1865],['maple',2600,1865],['stree',2890,1927],['maple',2700,1686],['hay',2800,1804],['stree',2640,2046]])rm(k,x,y);
 mv('fbooth',2640,1788,2590,1822);mv('fbooth',2760,1788,2716,1822);mv('hay',2600,1804,2760,1800);mv('picnic',2640,1742,2740,1732);mv('grill',2600,1707,2786,1716);
 mv('lamp',2700,1869,2700,1842);mv('lamp',2980,1869,2980,1842);mv('lamp',2834,1962,2812,1992);mv('bench',2900,1865,2906,1900);
 log.push('the park: paths 40 wide (one across, two down), the Maple hedges gone, '+(n0-d.props.length)+' fewer things on the lawn; pond, gazebo, playground and water tower stay')}

// ================= Phase 2: rendering =================
// Roofs: every shop, the bank, the police and fire stations, the gas mart and the post office get a flat roof (membrane, parapet, a
// few rooftop units) that fades as someone comes near, like the School's; the two brick houses left without one get shingled roofs.
function roofs(d,log){const R=rng(77);let nf=0,nh=0,nu=0;const HOUSE={froofms4:'brown',froofms31:'grey'};
 for(const f of d.features.filter(f=>f.kind=='roof'&&f.options&&f.options.v=='none')){
  if(HOUSE[f.id]){f.options={c:HOUSE[f.id],s:f.options.s||'brick'};nh++;continue}
  f.options=Object.assign({},f.options,{v:'flat'});nf++;
  // rooftop units, well inside the parapet: an air handler on the big roofs, a condenser or two, a fan, a hatch
  const x0=f.x+22,y0=f.y+22,x1=f.x+f.w-22,y1=f.y+f.h-22,add=(k,x,y,w,h)=>{d.features.push({id:'frtu'+(++nu),kind:'rtu',x:Math.round(x),y:Math.round(y),w,h,options:{k}})};
  if(f.w*f.h>90000)add('ahu',x0+(x1-x0)*.55,y0+(y1-y0)*.2,84,46);
  add('ac',x0+(x1-x0)*(.1+R()*.2),y0+(y1-y0)*(.55+R()*.25),26,26);if(f.w>220)add('ac',x0+(x1-x0)*(.6+R()*.2),y0+(y1-y0)*(.6+R()*.2),26,26);
  add('fan',x0+(x1-x0)*(.3+R()*.3),y0+(y1-y0)*(.1+R()*.2),22,22);add('hatch',x1-30,y1-30,24,24)}
 log.push('roofs: '+nf+' flat roofs (with '+nu+' rooftop units) over the shops and stations, '+nh+' shingled roofs over the brick houses that had none')}

const CANMA=.2;// how much of a canopy still shows while someone stands under it (the roof option ma)
// Canopies: the gas station's, the bank's drive-thru and urgent care's ambulance bay become open flat roofs (a slab on posts, a
// fascia with their name), drawn over the people and cars under them and lifting for anyone under them, like the School's portico.
// The gas station's stands higher (110: its four 96 px pillars now reach its underside instead of poking through it).
function canopies(d,log){const A=id=>d.areas.find(a=>a.id==id),take=(id,o,posts)=>{const a=A(id);if(!a)return;d.areas=d.areas.filter(q=>q!==a);
  d.features.push({id:'fcan'+id,kind:'roof',x:Math.round(a.x),y:Math.round(a.y),w:a.w,h:a.h,options:Object.assign({v:'flat',open:1,logo:a.text||'',lc:a.color||'#c0392b',tc:'#ffffff',mc:'#d6d4cc'},o)});
  if(posts)for(const[sx,sy]of[[10,12],[a.w-10,12],[10,a.h-6],[a.w-10,a.h-6]])d.props.push({id:'pcan'+id+sx+'_'+sy,kind:'ppost3',x:Math.round(a.x+sx),y:Math.round(a.y+sy)})};
 take('a928',{h:110,fd:14,ma:CANMA},0);take('a609',{h:72,fd:12,ma:CANMA},1);take('a913',{h:72,fd:12,ma:CANMA},1);
 {const p=d.props.find(q=>q.kind=='ppost3'&&q.x<1580&&q.y<1660);if(p)p.y+=20}   // clear of the bank's side door
 log.push('canopies: the gas station (raised to 110, on its pillars), the bank drive-thru and the ambulance bay are open roofs over the people and cars under them')}

// Doorways: a mat on the ground outside every outside door that faces south, east or west (a north door's ground is behind its own
// wall on the screen; its wall goes see-through when someone is behind it), so a way in shows from the street even under an awning.
function doorMats(d,log){const R=d.features.filter(f=>f.kind=='roof'&&!(f.options&&f.options.open)),inside=(x,y)=>R.some(r=>x>r.x+2&&x<r.x+r.w-2&&y>r.y+2&&y<r.y+r.h-2);let n=0;
 const shop=(x,y)=>{const r=R.find(r=>x>r.x-8&&x<r.x+r.w+8&&y>r.y-8&&y<r.y+r.h+8);return r&&r.options&&r.options.v=='flat'};
 for(const w of d.walls){if(!/^(sdoor|sdoor2|autodoor)$/.test(w.style))continue;const hz=w.w>w.h,cx=w.x+w.w/2,cy=w.y+w.h/2,L=Math.max(w.w,w.h);if(L<28)continue;
  const A=hz?[cx,w.y-14]:[w.x-14,cy],B=hz?[cx,w.y+w.h+14]:[w.x+w.w+14,cy],ia=inside(...A),ib=inside(...B);if(ia==ib)continue;const out=ia?1:-1;   // which side is outdoors
  if(hz&&out<0)continue;const sh=shop(cx,cy),c=sh?'#7a2a2a':'#5a4a36',c2=sh?'#d8b880':'#2a2018',m=Math.min(L-10,44);
  d.areas.push(hz?{id:'amat'+(++n),kind:'rug',x:Math.round(cx-m/2),y:Math.round(w.y+w.h+2),w:m,h:16,color:c,color2:c2,options:{pat:0,fringe:0}}
   :{id:'amat'+(++n),kind:'rug',x:Math.round(out>0?w.x+w.w+2:w.x-18),y:Math.round(cy-m/2),w:16,h:m,color:c,color2:c2,options:{pat:0,fringe:0}})}
 log.push('doorways: '+n+' door mats outside the doors that face south, east or west')}

// ---- Phase 3 (proper 2.5D pieces): what the map itself has to change. The models are in src/js/world/town-pieces.js. ----
// Trees: the street trees (stree: stacked octagons) and yard trees (ytree: a circle over a box) become the forest oaks of the School
// and Dave's House (foak: a trunk from its foot, a round crown that leans), in a fall mix of colours.
const FALL=[null,null,null,'#c8742a','#c8742a','#b8442c','#d0a030','#d0a030','#224b22',null];
function trees3(d,log){const R=rng(1213);let n=0;for(const p of d.props){if(p.kind!='stree'&&p.kind!='ytree')continue;const big=p.kind=='ytree';p.kind='foak';p.var=((big?4:1)+Math.floor(R()*5))*3/100+Math.floor(R()*3)/100;
  const c=FALL[Math.floor(R()*FALL.length)];if(c)p.color=c;else delete p.color;delete p.rot;n++}log.push('trees: '+n+' street and yard trees are forest oaks (as the School\'s), in fall colours')}
// The central junction's signals: one pole on each corner, its arm over the far side of the junction for the traffic coming toward it.
// The stop signs at Elm and Maple face the traffic they stop.
function signals(d,log){const P=id=>d.props.find(p=>p.id==id),set=(id,x,y,rot)=>{const p=P(id);if(p){p.x=x;p.y=y;if(rot)p.rot=rot;else delete p.rot}};
 set('p2690',ST.oak.r0-8,ST.main.r0-8,90);set('p2691',ST.oak.r1+8,ST.main.r0-8,180);set('p2692',ST.oak.r0-8,ST.main.r1+8,0);set('p2693',ST.oak.r1+8,ST.main.r1+8,270);
 let n=0;for(const p of d.props){if(p.kind!='stopsign')continue;const w=p.x<ST.oak.c,nth=[ST.elm.c,ST.maple.c].some(c=>p.y<c&&p.y>c-200);p.rot=w&&nth?180:!w&&nth?270:!w&&!nth?0:90;if(!p.rot)delete p.rot;n++}
 log.push('signals: four mast-arm signals at Oak and Main; '+n+' stop signs turned to face their traffic')}
function phase3(d,log){trees3(d,log);signals(d,log)}

// ---- Phase 4 (buildings): shop interiors laid out again and City Hall's plaza opened. Coordinates are the shops' after Phase 1.
// A prop's point is the middle of its front edge; turned 90 it backs onto a wall to its east (front to the west), 270 to its west,
// 180 it faces north. ----
function phase4(d,log){let n=0;const rm=(...ids)=>{d.props=d.props.filter(p=>!ids.includes(p.id))},add=(kind,x,y,o)=>{d.props.push(Object.assign({id:'p4_'+(++n),kind,x,y},o||{}))},P=id=>d.props.find(p=>p.id==id);
 // Pizzeria: the order counter along the kitchen wall (the kitchen door left clear), two booths at the windows, a table for two.
 rm('p226','p227','p228','p229','p230','p231','p232','p233','p234','p235','p236','p237','p238','p239');
 add('counter',2062,1058);add('rbooth',2102,1158);add('rbooth',2162,1158);add('table',2140,1098);add('chair',2115,1096,{rot:270});add('chair',2165,1096,{rot:90});add('hplant',2004,1152);add('trash',2006,1100);
 // Diner: a back bar on the kitchen wall (worktop, cabinet, coffee machine), the counter in front of it with a service aisle between,
 // six stools on the customers' side, the three booths at the window as they were.
 rm('p72','p73','p74','p75','p76','p77','p78');
 add('kc_long',735,1031);add('kc_base',787,1031);add('espresso',826,1021);add('counter',764,1080);for(let i=0;i<6;i++)add('stool',704+i*24,1096);
 // Bakery: bread racks and the coffee machine on the back wall, one service line (the pastry case, then the till) with the way
 // round its west end to the kitchen door, two small tables at the window.
 rm('p128','p129','p130','p131','p132','p133','p134','p135','p136','p137');
 add('rack',1166,1038);add('espresso',1236,1041);add('display',1150,1084);add('checkout',1232,1084);
 for(const x of[1106,1160]){add('table',x,1142);add('chair',x,1127);add('chair',x,1146,{rot:180})}add('hplant',1262,1124);
 // Bookstore: shelves along the back, west and east walls, one island in the middle, the till by the door (as it was), the
 // reading corner (armchair, lamp, rug) kept.
 rm('p159','p160','p161','p162');
 for(const x of[1372,1414,1456])add('bookshelf',x,998);for(const y of[1038,1080])add('bookshelf',1296,y,{rot:270});for(const y of[1042,1084])add('bookshelf',1468,y,{rot:90});add('bookshelf',1382,1076);
 {const b=P('p1819');if(b)b.y-=34}   // the house's bookshelf: the new case stands at its point, so it moves back to its wall
 log.push('interiors: the pizzeria, diner, bakery and bookstore laid out again ('+n+' pieces placed)');
 cityPlaza(d,log)}
// City Hall: the four food stands in front of it go; the fountain moves to the middle of the plaza (it stood half on the steps);
// two more benches face it, bunting between the plaza's lamps; the hay, pumpkins, jack-o'-lanterns, scarecrow and flags stay.
function cityPlaza(d,log){const ids=['p2769','p2770','p2771','p2772'],n0=d.props.length;d.props=d.props.filter(p=>!ids.includes(p.id));
 const f=d.props.find(p=>p.id=='p636'),e=d.effects.find(p=>p.id=='x637'),pl=d.areas.find(a=>a.id=='a635');if(f&&pl){const dy=Math.round(pl.y+pl.h/2+17)-f.y;f.y+=dy;if(e)e.y+=dy}
 d.props.push({id:'p4_b1',kind:'bench',x:2176,y:1432},{id:'p4_b2',kind:'bench',x:2356,y:1432},{id:'p4_pl1',kind:'planter',x:2090,y:1440},{id:'p4_pl2',kind:'planter',x:2442,y:1440});
 d.paths.push({id:'l4_bunt',kind:'bunting',points:[[2116,1508],[2416,1508]],options:{h:54}});
 log.push('City Hall: '+(n0-d.props.length+4)+' food stands removed from its front; the fountain in the middle of an open plaza')}

// ---- Phase 5 (the Mayor's cruiser drives round what stands on the roads: bosses/cruiser-drive.js): every wreck on a road is
// pulled to one side so that a lane the cruiser fits through (42 px wide, with room to steer) stays open past it. ----
function phase5(d,log){const V=id=>d.vehicles.find(v=>v.id==id),mv=(id,x,y,rot)=>{const v=V(id);if(!v)return;if(x!=null)v.x=x;if(y!=null)v.y=y;if(rot!=null)v.rot=rot};
 mv('v2813',1944,896,78);                       // Oak, north of Main: into the east kerb's lamp post, along the road (it lay across both lanes)
 mv('v2802',2206,ST.main.r0+28,14);mv('v2803',2292,ST.main.r0+26,196);   // the crash on Main by City Hall: nose to nose in the north lanes, more along the road than across it; the south lanes and the sidewalk behind stay open
 mv('v2809',null,ST.elm.r1-28);                 // the van on Elm: by the south kerb (it stood on the centre line)
 mv('v2811',null,ST.maple.r1-30);               // the sedan on Maple: by the south kerb
 // the festival corner that closed the alley between City Hall and the flower shop moves onto the plaza's east end, so the alley is a way through
 for(const[id,x,y]of[['p2781',2440,1472],['p2774',2470,1446],['p2775',2470,1426],['p652',2496,1466],['p2777',2500,1482],['p648',2514,1518]]){const q=d.props.find(p=>p.id==id);if(q){q.x=x;q.y=y}}
 log.push('roads: 5 wrecks moved so a lane stays open past each for the Mayor\'s cruiser; the alley by City Hall opened')
 // Collision to match the Phase 3 models (their pictures' boxes were for the flat boards): the gazebo and the trampolines are round,
 // the watchtower stands on its four legs' square. Without these, people walked through half of each and met an unseen bar at its front.
 let n=0;for(const p of d.props){if(p.kind=='gazebo'){p.shape={type:'circle',x:0,y:-36,r:54};n++}else if(p.kind=='tramp'){p.shape={type:'circle',x:0,y:-30,r:37};n++}else if(p.kind=='wtower'){p.shape={type:'rect',x:-33,y:-63,w:66,h:66};n++}}
 log.push('collision: '+n+' pieces block where their new models stand (gazebo, trampolines, watchtower)')}

// ---- Phase 6 (QA): the last picture-stacks became real models that stand on their own footprint (town-pieces.js). A tall piece
// whose flat picture reached up to the wall behind it stood its picture's height in front of that wall; it moves back against it.
// BACK: kind → [the picture's height, the piece's depth]. ----
const BACK={kpantry:[40,14],vending:[46,12],trophy:[40,12],fount:[22,8],lockerx:[22,10],tirestack:[40,14],kfridge2:[36,28],hbed:[62,44],altar:[44,16]};
function phase6(d,log){let n=0;for(const p of d.props){const B=BACK[p.kind];if(!B||p.rot)continue;let yb=-1,door=0;for(const w of d.walls){if(w.x>p.x+14||w.x+w.w<p.x-14)continue;const b=w.y+w.h;if(b>=p.y-B[0]-10&&b<p.y-B[1]){if(/door|gap|arch/.test(w.style||''))door=1;if(b>yb)yb=b}}if(yb>0&&!door){p.y=yb+B[1];n++}}
 log.push('furniture: '+n+' tall pieces moved back against the wall behind them (their new models stand on their own footprint)')}

// ================= Phase 7: the park corner (the owner's request, Dec 13, with an annotated screenshot) =================
// Hometown Park's block (x 2566–3136, y 1664–2034) and the grassy alley east of it, nothing else:
//  blue  — the west half and the strip by the garage's driveway: City Hall's lot carried east over it (same asphalt, stalls and
//          kerbs), joined to the rear driveway in front of the garage's roll-up door (a761). Pond, food booths, hay, picnic set gone.
//  green — the east half: a small park. Open lawn, a sand lot with a swing set and a slide, three benches, three trees, a trash can.
//          Gazebo, merry-go-round, water tower and its fence gone.
//  yellow— a concrete sidewalk through the grassy alley between the corner shop and the brick house, with a branch to each one's
//          back door; it carries on west along the park's north edge to the lot. A sidewalk also runs along the back of the two
//          shops over the lot, past both their back doors.
// Numbers: PC the lot's rows and its aisle; everything else is placed by hand below.
const PC={lot:[2566,1681,2806,2034],walk1:[2566,1657,2806,1677],walk2:[2799,1667,2906,1687],aisleX:2726,row1:[2626,2726],row2:[2516,2716],
 row3:[2516,2716,1961,2042],park:[2810,1789,3136,2034],alley:[2810,1757,3485,1789],kerb:5};
function phase7(d,log){const n0={p:d.props.length,a:d.areas.length,l:d.paths.length,v:d.vehicles.length};
 const rmP=(...ids)=>{d.props=d.props.filter(p=>!ids.includes(p.id))},P=id=>d.props.find(p=>p.id==id),A=id=>d.areas.find(a=>a.id==id);
 const set=(id,x,y,o)=>{const p=P(id);if(p){p.x=x;p.y=y;Object.assign(p,o||{})}};let n=0;const add=(kind,x,y,o)=>d.props.push(Object.assign({id:'p7_'+(++n),kind,x,y},o||{}));
 const pave=(id,r,s,o)=>({id,kind:'paving',x:r[0],y:r[1],w:r[2]-r[0],h:r[3]-r[1],options:Object.assign({s,cracks:s=='asphalt'?1:0,curb:0},o||{})});
 // ---- what goes: the old park, both halves ----
 rmP('p2348','p2352','p2358','p2360','p2361','p2364','p2367','p2369','p2373','p2374','p2376','p2383','p2782','p2783','p2784','p2340','p2341');
 d.paths=d.paths.filter(p=>!['l2354','l2359','l2391'].includes(p.id));
 d.effects=d.effects.filter(e=>!['x2355','x2356'].includes(e.id));
 d.areas=d.areas.filter(a=>!['a2344','a2345','a2346','a2347'].includes(a.id));
 // ---- blue: the lot. Drawn before the street's sidewalk (a5), City Hall's lot and the driveway, so they cover its kerb where they meet it
 const i5=d.areas.findIndex(a=>a.id=='a5');d.areas.splice(i5,0,pave('apk7',PC.lot,'asphalt',{curb:1}));
 Object.assign(A('a659'),{w:PC.lot[0]+4-A('a659').x});                   // City Hall's lot, carried east to meet it
 d.areas.push(pave('apk7w1',PC.walk1,'slabs'),pave('apk7w2',PC.walk2,'slabs')
  );
 // kerbs where a sidewalk or the driveway meets something else: grey lines, as the lot's own kerb (arPave's curb colour)
 const KB={kind:'line',width:PC.kerb,color:'#8a8a84',options:{st:'solid'}},kb=(id,pts)=>d.paths.push(Object.assign({id,points:pts},JSON.parse(JSON.stringify(KB))));
 kb('lpk7k1',[[2806,1689.5],[2908.5,1689.5],[2908.5,1667]]);                                     // the back walk's kerb on the driveway
 kb('lpk7k2',[[2806,1755],[3136,1755]]);                                                          // the driveway's kerb on the park side
 // stalls: a row nosed up to the back walk (the stretch by the flower shop's back door left clear, hatched), City Hall's two rows carried on
 const S1=stalls(d,'n',PC.lot[1],PC.row1[0],PC.row1[1],[]),S2=stalls(d,'n',1832,PC.row2[0],PC.row2[1],[]);
 const L3=(x)=>d.paths.push(Object.assign({id:'lpk'+(LID++),points:[[x,PC.row3[2]],[x,PC.row3[3]]]},JSON.parse(JSON.stringify(LINE))));
 for(let x=PC.row3[0]+50;x<=PC.row3[1];x+=50)L3(x);
 const HY={kind:'line',width:3,color:'#e8c84a',options:{st:'solid'}},hx=[2570,1685,2620,1765];let h=0;
 const hl=(pts)=>d.paths.push(Object.assign({id:'lpk7h'+(h++),points:pts},JSON.parse(JSON.stringify(HY))));
 hl([[hx[0],hx[1]],[hx[2],hx[1]],[hx[2],hx[3]],[hx[0],hx[3]],[hx[0],hx[1]]]);{const w=hx[2]-hx[0],hh=hx[3]-hx[1];for(let c=16;c<w+hh;c+=16)hl([c<=hh?[hx[0],hx[3]-c]:[hx[0]+c-hh,hx[1]],c<=w?[hx[0]+c,hx[3]]:[hx[2],hx[3]-(c-w)]])}   // hatched: no parking by the back door
 // a few cars, each a little crooked (stall centres from stalls(); the south row's by hand)
 const car=(id,kind,x,y,rot,color)=>d.vehicles.push({id,kind,x,y,rot,color});
 car('v7_1','sedan',S1[1][0],S1[1][1],268.5,'#8a2a2a');car('v7_2','suv',S2[2][0],S2[2][1],271.2,'#4a5a6a');car('v7_3','hatch',S2[4]?S2[4][0]:2691,S2[4]?S2[4][1]:1876,269,'#d8c8a0');
 car('v7_4','pickup',2591,1998,91.5,'#2f4f7a');car('v7_5','sedan',2691,1998,88.6,'#e8e8e4');
 add('plight',PC.aisleX-6,1800);                                          // the lot's light, at the end of the stalls, out of the aisle
 // ---- yellow: the sidewalk through the alley, west along the park to the lot, a branch to each back door ----
 d.areas.push(pave('apk7s1',PC.alley,'slabs'),pave('apk7s2',[3178,1681,3222,PC.alley[1]],'slabs'),pave('apk7s3',[3376,1803-16,3420,1803],'slabs'));
 Object.assign(A('a2288'),{x:3232});                                       // the planter by the corner shop's back door: 21 px east, clear of the branch
 // ---- green: the small park ----
 Object.assign(A('a2343'),{x:PC.park[0],y:PC.park[1],w:PC.park[2]-PC.park[0],h:PC.park[3]-PC.park[1]});
 Object.assign(A('a2349'),{x:3006,y:1806,w:124,h:160});                    // the sand lot, in the corner by the house
 set('p2350',3068,1848);set('p2351',3068,1928);                            // swing set and slide in it
 set('p2353',2880,1812);set('p2384',2921,1808);set('p2381',2962,1812);     // two benches and the trash can along the sidewalk
 add('bench',2975,1906,{rot:90});                                          // a bench by the sand lot
 set('p2372',3112,2004);add('foak',2838,1830,{var:.09,color:'#c8742a'});   // trees: the corners (the maple by the street, p2370, stays)
 set('p2377',2990,1996);set('p2378',2846,1972);                            // the park's two lamps
 set('p2389',2960,2024);                                                   // HOMETOWN PARK, by the street
 log.push('the park corner: City Hall\'s lot carried east ('+S1.length+'+'+S2.length+'+4 stalls, '+(d.vehicles.length-n0.v)+' cars), the park east of it small and open, a sidewalk through the alley; props '+n0.p+' → '+d.props.length)}

function build(opt){const d=baseline(),log=[];phase1(d,log);lots(d,log);trees(d,log);open(d,log);townPark(d,log);roofs(d,log);canopies(d,log);doorMats(d,log);phase3(d,log);phase4(d,log);phase5(d,log);phase6(d,log);phase7(d,log);return {d,log}}
if(require.main===module){const {d,log}=build({});console.log(log.join('\n'));if(!process.argv.includes('--dry')){fs.writeFileSync(FILE,JSON.stringify(d,null,1));console.log('written: '+FILE)}}
module.exports={build,dyOf,ST};
