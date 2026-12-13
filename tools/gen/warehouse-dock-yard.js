// tools/gen/warehouse-dock-yard.js — the Warehouse's dock yard (Dec 12, the owner's pick: "C2's open yard at C3's width"): the boxes
// the robot sorts now come off a trailer docked at the infeed, and the map is 448 px (14 tiles) wider to make room for it.
//  - the west strip stays where it is: the trailer lot (stalls 1-16, its two empty stalls filled), the road, the gate, the guard
//    booth and its lawn;
//  - everything east of the road (the building, the lots, the cross roads' east ends) moves 448 px east; the cross roads and the
//    north lawn strip run on west to where they began;
//  - in between, the dock yard: seven bays on the building's west wall (rows 6-12 of the west lot's grid, so bay 2 is on the infeed
//    slot), five trailers backed to the wall, the bay at the west door kept clear, one bay empty; open ground north and south of
//    them with loose containers, pallets, barrels and two lamps;
//  - the south lot's west end: seven more stalls, five trailers. The lot's numbers run on in order (the owner, Dec 12): the west
//    row stays 1-16, the south row is now 17-43 (the seven new stalls are 17-23, the old 17-36 are 24-43), the north row 44-59
//    (was 37-52). The dock bays keep their own labels, D1-D6.
// The robot's encounter (bosses/encounters.js ENC) holds map coordinates: its room, belts, spots and lights move 448 px with the map.
// Run once (it refuses a map already widened): node tools/gen/warehouse-dock-yard.js [--dry]; then node tools/map-normalise.js
// src/maps/warehouse.json and node tools/check-map.js src/maps/warehouse.json.
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'../../src/maps/warehouse.json');
const E=448,W0=57,Y='#d8b92e',Wt='#e8e8e4';
function yard(d){if(d.width!=W0)return['already done (the map is '+d.width+' tiles wide)'];const log=[],T=E/d.tileSize;
 const line=(id,pts,w,col,st)=>d.paths.push({id,kind:'line',points:pts,width:w,color:col,options:{st:st||'solid'}});
 const trl=(id,x,y,col,rot)=>d.vehicles.push({id,kind:'trailer',x,y,rot:rot||0,color:col,color2:'none',shape:rot?{type:'rect',x:-25,y:-105,w:50,h:210}:{type:'rect',x:-105,y:-25,w:210,h:50}});
 const prop=(id,kind,x,y,o)=>d.props.push(Object.assign({id,kind,x,y},o||{}));
 const band=(id,x,y,w,h)=>d.areas.push({id,kind:'hazardband',x,y,w,h,options:{st:'blocks'}});
 const text=(id,x,y,t,c)=>d.decals.push({id,kind:'text',x,y,color:c,text:t});
 const stallY=n=>363+(n-1)*66,cols=['#e8e8e4','#d9dde3','#dfe6dc','#c9d3e0','#e3d9cf'];
 // ---- wider: 14 tiles of lot on the west; everything east of the road moves east ----
 d.width+=T;d.terrain.rows=d.terrain.rows.map(r=>r[0].repeat(T)+r);
 const STAY=['p231','p360','a2','p358','p359'];   // the guard booth, its lamp, its lawn and bushes stay by the gate
 const sh=q=>{if(STAY.includes(q.id))return;if(q.points){for(const p of q.points)if(p[0]>445)p[0]+=E}else if(q.x>445)q.x+=E};
 for(const k of ['props','vehicles','decals','paths','walls','areas','features','effects'])(d[k]||[]).forEach(sh);
 d.playerStart.x+=E;for(const p of d.zombieSpawns.points||[])if(p.x>445)p.x+=E;for(const z of d.zombieSpawns.zones||[])if(z.x>445)z.x+=E;
 // the north lawn strip and its edge line run on west to where they began
 const a1=d.areas.find(a=>a.id=='a1'),l3=d.paths.find(p=>p.id=='l3');a1.x-=E;a1.w+=E;l3.points[0][0]-=E;
 log.push('map 57 → '+d.width+' tiles wide; everything east of x 445 moved '+E+' px east (the guard booth and its lawn stay by the gate)');
 // ---- the west lot's two empty stalls ----
 trl('vy7',175,stallY(7),'#dfe6dc');trl('vy12',175,stallY(12),'#d9dde3');
 // ---- the dock bays on the building's west wall ----
 const WX=457+E,TX=WX-107,N0=TX-105,rows=[6,7,8,9,10,11,12],y0=stallY(rows[0])-33;
 for(let i=0;i<=rows.length;i++)line('ly'+i,[[N0-50,y0+i*66+.5],[WX-2,y0+i*66+.5]],3,Y);
 line('lyx',[[N0-49.5,y0],[N0-49.5,y0+rows.length*66]],3,Y);
 let k=0;rows.forEach((n,i)=>{const y=stallY(n);if(n==9)return;k++;text('dy'+n,N0-27,y,'D'+k,Y);band('ayh'+n,WX-8,y-30,6,60);if(n!=11)trl('vyd'+n,TX,y,cols[i%cols.length])});
 // the bay at the west door: kept clear
 band('ayd1',N0-50,863,WX-N0+48,6);band('ayd2',N0-50,931,WX-N0+48,6);
 log.push('dock bays D1-D6 on the west wall (x '+(N0-50)+'–'+WX+', y '+y0+'–'+(y0+rows.length*66)+'): 5 trailers, D2 on the infeed slot, the door bay clear, D5 empty');
 // ---- the open yard ----
 prop('py1','wcont',N0-20,604,{color:'#b5483a'});prop('py2','wcont',N0+96,566,{color:'#3a6ab5'});
 prop('py3','wcont',N0+40,1196,{color:'#4a8a4a'});prop('py4','wcont',N0+160,1236,{color:'#c9a23a'});
 prop('py5','pallet',N0-10,1300);prop('py6','pallet',N0+110,1322);prop('py7','barrel',N0-24,596);prop('py8','barrel',N0+214,1176);
 prop('py9','lamp',560,640,{var:.3});prop('py10','lamp',560,1250,{var:.7});prop('py11','crate',N0+70,1340);prop('py12','tire',520,1010);
 d.decals.push({id:'dyo1',kind:'oil',x:600,y:800,scale:.7,opacity:.5,var:0},{id:'dyo2',kind:'oil',x:540,y:1120,scale:.5,opacity:.45,var:1},{id:'dyo3',kind:'oil',x:760,y:1010,scale:.6,opacity:.5,var:2});
 log.push('the yard: 4 containers, pallets, barrels, a crate, a tire, 2 lamps, oil stains');
 // ---- the south lot's west end: staging stalls ----
 const l92=d.paths.find(p=>p.id=='l92');l92.points[0][0]-=E;
 for(let i=0;i<7;i++){line('lys'+i,[[450.5+i*64,1470],[450.5+i*64,1750]],3,Wt);text('dys'+i,482+i*64,1497,'S'+(i+1),Wt);if(![2,4].includes(i))trl('vys'+i,482+i*64,1645,cols[(i+1)%cols.length],270)}
 log.push('the south lot: seven stalls west of the old stall 17, 5 trailers');
 log.push(numbers(d)[0]);
 return log}
// the lot's stall numbers in one run: the south row's seven new stalls (first written S1-S7) become 17-23, the old 17-36 become
// 24-43, the north row's 37-52 become 44-59. Does nothing when there's no S label left.
function numbers(d){const T=d.decals.filter(q=>q.kind=='text'),S=T.filter(q=>/^S[1-7]$/.test(q.text));if(!S.length)return['stall numbers: already in order'];
 for(const q of T)if(/^\d+$/.test(q.text)&&+q.text>=17&&+q.text<=52)q.text=String(+q.text+7);
 for(const q of S)q.text=String(16+ +q.text.slice(1));
 return['stall numbers: the south row 17-43 (new stalls 17-23), the north row 44-59; docks D1-D6']}
if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8'));let log=yard(d);
 // a map widened before the numbers were put in order: just the numbers
 if(/^already/.test(log[0])){const n=numbers(d);if(!/already/.test(n[0])){log=n;if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1))}}
 console.log(log.join('\n'));
 if(!process.argv.includes('--dry')&&!/^already/.test(log[0])){fs.writeFileSync(FILE,JSON.stringify(d,null,1));console.log('written: '+FILE)}}
module.exports={yard,numbers,E};
