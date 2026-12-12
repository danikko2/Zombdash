// tools/gen/school-expand.js — the School polish pass V2 (Dec 12): makes the School map bigger all round and lays out its new grounds.
//  - west +576 px (18 tiles): a staff lot north to south (three rows of stalls, two lanes, a light island, bus bays, IN and OUT
//    driveways to the road), a planted strip between it and the basketball court;
//  - east +512 px (16 tiles): the recreation grounds (the sand, bigger and in a timber border, with a big play structure, the swing
//    set, climbing frame, slide and two seesaws; a picnic pavilion; concrete paths; a field with two small goals; shade trees);
//  - north +320 px (10 tiles): the woods stay at the top (filled out where the fountain garden was, and across the new width) behind a
//    solid forest edge (Dave's House's), the school and its garden move south, a wide lawn between;
//  - south +96 px (3 tiles): the front sidewalk twice as deep, an entrance portico (two brick pillars, a canopy with the school's name)
//    in place of the brick sign; the lot, road and the rest move south.
//  - the school's roof: flat, with a parapet and rooftop units (perspective-flatroof.js), fading as Dave's House's roofs do.
// Run once on the old 69×57 map (it refuses a map already done): node tools/gen/school-expand.js [--dry]; then
// node tools/map-normalise.js and node tools/check-map.js src/maps/school.json.
// Reusable: shiftMap(d, fx, fy, keep) moves everything on a map by two functions; forestEdge(trees, W) works out a woods' edge.
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'../../src/maps/school.json');
const DX=576,W=3296,H=2240;
// the old map's y → the new one's: +320 down to the building's front wall (and what hangs on it), the sidewalk stretched, +416 below
const fy=y=>y<=1320?y+320:y>=1360?y+416:1640+(y-1320)*3.4,fx=x=>x+DX;
const TREE=new Set(['foak','fpine']),inBox=(x,y,b,m=0)=>x>=b[0]-m&&x<=b[0]+b[2]+m&&y>=b[1]-m&&y<=b[1]+b[3]+m;
const PLAZA0=[962,0,316,348];   // the fountain garden on the old map: it moves with the school
// in the woods (old map): forest trees, and the stumps and rocks among them
const inWoods=(o)=>TREE.has(o.kind)?o.y<420:o.y<305&&!inBox(o.x,o.y,PLAZA0);

// move everything: keep(o) → only x moves (the woods); areas and boxes by their corners
function shiftMap(d,X,Y,keep){
 const pt=o=>{const k=keep(o);o.x=X(o.x);if(!k)o.y=Y(o.y)};
 for(const k of['props','decals','vehicles','effects'])for(const o of d[k]||[])pt(o);
 for(const a of d.areas||[]){const y1=Y(a.y+a.h);a.x=X(a.x);a.y=Y(a.y);a.h=y1-a.y}
 for(const w of d.walls||[]){const y1=Y(w.y+w.h);w.x=X(w.x);w.y=Y(w.y);w.h=y1-w.y}
 for(const f of d.features||[]){const y1=Y(f.y+f.h);f.x=X(f.x);f.y=Y(f.y);f.h=y1-f.y}
 for(const p of d.paths||[])if(p.kind!='forest')p.points=p.points.map(([x,y])=>[X(x),Y(y)]);
 if(d.playerStart){d.playerStart.x=X(d.playerStart.x);d.playerStart.y=Y(d.playerStart.y)}
 const zs=d.zombieSpawns||{};for(const p of zs.points||[]){p.x=X(p.x);p.y=Y(p.y)}for(const z of zs.zones||[]){const y1=Y(z.y+z.h);z.x=X(z.x);z.y=Y(z.y);z.h=y1-z.y}}
// a woods' edge: for every 16 px across, the deepest trunk near it (within 28 px) and a margin, smoothed; [[x, y]] east to west
function forestEdge(trees,Wd,m=14){const N=Math.ceil(Wd/16),B=[];for(let i=0;i<=N;i++){const x=Math.min(Wd,i*16);let b=0;for(const t of trees)if(Math.abs(t.x-x)<28)b=Math.max(b,t.y);B.push(b?b+m:null)}
 for(let i=0;i<B.length;i++)if(B[i]==null){let j=1;while(B[i-j]==null&&B[i+j]==null&&j<40)j++;B[i]=B[i-j]??B[i+j]??260}
 const S=B.map((b,i)=>Math.round(((B[i-1]??b)+2*b+(B[i+1]??b))/4*10)/10);return S.map((y,i)=>[Math.min(Wd,i*16),y]).reverse()}

function expand(d){if(d.width!=69||d.height!=57)return['already expanded ('+d.width+'×'+d.height+')'];const log=[];let n=0;const id=p=>p+'x'+(n++).toString(36);
 const P=d.props,A=d.areas,L=d.paths,DC=d.decals,V=d.vehicles,F=d.features;
 const prop=(kind,x,y,o={})=>{const q=Object.assign({id:id('p'),kind,x:Math.round(x*10)/10,y:Math.round(y*10)/10},o);P.push(q);return q};
 const area=(kind,x,y,w,h,o={})=>{const q=Object.assign({id:id('a'),kind,x,y,w,h},o);A.push(q);return q};
 const line=(pts,width,color)=>{L.push({id:id('l'),kind:'line',points:pts,width,color,options:{st:'solid'}})};
 const dec=(kind,x,y,o={})=>{DC.push(Object.assign({id:id('d'),kind,x,y},o))};
 const hsh=(a,b)=>{let x=Math.imul(a*73856093^b*19349663,1274126177);x^=x>>>15;return((x>>>0)%10000)/10000};

 // ---- 1. move everything; the woods keep their y, the forest path is redone below
 const old=P.filter(p=>TREE.has(p.kind)&&inWoods(p)).map(p=>({...p}));
 shiftMap(d,fx,fy,inWoods);d.width=W/32;d.height=H/32;
 d.terrain={legend:d.terrain&&d.terrain.legend||{A:'grass_school'},rows:Array.from({length:H/32},()=>'A'.repeat(W/32))};
 log.push('moved everything: x +576; y +320 (to the front wall), the sidewalk ×2.4, +416 below; the woods only across');

 // ---- 2. the woods: fill the garden's old clearing, and the new strips west and east, with copies of other stretches of the woods
 const copy=(x0,x1,dx)=>{let k=0;for(const t of old){if(t.x<x0||t.x>=x1||inBox(t.x,t.y,PLAZA0,8))continue;const v=+t.var||0,sz=Math.floor(v*100/3+1e-6),sh=Math.round(v*100)%3;
  prop(t.kind,t.x+dx+(hsh(k,1)-.5)*6,Math.max(0,t.y+(hsh(k,2)-.5)*6),{var:(sz*3+(sh+1)%3)/100});k++}return k};
 log.push('woods: '+copy(1600,1916,-62)+' trees where the garden was, '+copy(1290,1866,-1290)+' west, '+copy(100,612,2684)+' east');
 const trees=P.filter(p=>TREE.has(p.kind)&&p.y<440);
 const edge=forestEdge(trees,W);const fp=L.find(p=>p.kind=='forest');
 fp.points=[[-32,-32],[W+32,-32],[W+32,edge[0][1]],...edge,[-32,edge[edge.length-1][1]]].map(([x,y])=>[Math.round(x*10)/10,Math.round(y*10)/10]);fp.solid=true;
 const deep=Math.max(...edge.map(p=>p[1]));
 // spawns: none out of the woods (one no-spawn zone over them all, in place of the ten round the old garden)
 for(let i=F.length-1;i>=0;i--){const f=F[i];if(f.kind=='nospawn'&&f.options&&+f.options.skip)F.splice(i,1)}
 F.push({id:'fwoods',kind:'nospawn',x:0,y:0,w:W,h:Math.ceil(deep+30),options:{skip:1,nogo:0}});
 log.push('forest edge solid (Dave\'s House), deepest at y '+deep.toFixed(0)+'; one no-spawn zone over the woods');

 // ---- 3. the front: the brick sign goes, the flagpole and the bike rack move clear of the portico; the portico; the road
 const del=pr=>{for(let i=P.length-1;i>=0;i--)if(pr(P[i]))P.splice(i,1)};
 del(p=>p.kind=='sign3');const fl=P.find(p=>p.kind=='flagpole');if(fl){fl.x=1866;fl.y=1716}
 const rk=P.find(p=>p.kind=='rack3');if(rk){rk.x=1300;rk.y=1745}
 const a73=A.find(a=>a.id=='a73');if(a73){a73.y=1756;a73.h=20}
 F.push({id:'fport',kind:'roof',x:1576,y:1623,w:240,h:147,options:{v:'flat',open:1,h:82,fd:18,s:'brick',mc:'#8e8a80',logo:'ZOMBDASH SCHOOL'}});
 prop('bpillar3',1596,1763);prop('bpillar3',1796,1763);
 const road=L.find(p=>p.kind=='road');road.points=[[0,2168],[W,2168]];
 // the road's specks across the new width
 for(const x of DC.filter(q=>q.kind=='lotspeck'&&q.x<576+512).map(q=>({...q})))if(x.x>=576){dec('lotspeck',x.x-576,x.y,{var:x.var});dec('lotspeck',x.x+2208,x.y,{var:x.var})}
 log.push('front: sign out, portico (canopy 240×140 at 80, two brick pillars 170 apart), flagpole and bike rack moved, road across');

 // ---- 4. the roof: flat, a parapet on the outer walls (7 px in from the feature's box), rooftop units over the rooms below
 const rf=F.find(f=>f.id=='froof1');rf.options={v:'flat',s:'brick',pi:7};
 // the rooftop units, as Rooftop unit boxes: air handlers and skylights by their size, the rest by their own, ducts and conduit along
 const RU=[
  ['ahu',1930,858,96,52],['ahu',2232,858,96,52],['duct',1978,858,2184,858],['fan',1900,736],['fan',2080,736],['fan',2260,736],
  ['ac',1086,780],['ac',1306,780],['ac',1526,780],['pipe',1086,795,1086,1040],['pipe',1526,795,1526,1040],
  ['sky',1696,860,36,92],['sky',1696,1420,36,92],['sky',1300,1150,92,36],['sky',2150,1150,92,36],['sky',1916,1335,96,64],
  ['ac',1100,1300],['ac',1400,1480],['ac',2246,1300],['ahu',2300,1500,60,40],['hatch',1640,1000],
  ['vent',1040,960],['vent',1262,1004],['vent',1480,960],['vent',1160,722],['vent',1020,1560],['vent',1222,1300],['vent',1560,1420],
  ['vent',2120,1560],['vent',2352,1430],['vent',1800,1520],['vent',1862,1566],['vent',1962,1520],['vent',2024,1566],['vent',2400,980],['vent',1790,1000]],SZ={ac:30,fan:24,vent:6,hatch:26};
 for(const u of RU){const[k,x,y]=u;let b;if(k=='duct'||k=='pipe'){const t=k=='duct'?10:4,x2=u[3],y2=u[4];b=y==y2?[Math.min(x,x2),y-t/2,Math.abs(x2-x),t]:[x-t/2,Math.min(y,y2),t,Math.abs(y2-y)]}
  else if(k=='ahu'||k=='sky')b=[x-u[3]/2,y-u[4]/2,u[3],u[4]];else b=[x-SZ[k]/2,y-SZ[k]/2,SZ[k],SZ[k]];F.push({id:id('f'),kind:'rtu',x:b[0],y:b[1],w:b[2],h:b[3],options:{k}})}
 log.push('roof: flat, parapet, '+RU.length+' rooftop units');

 // ---- 5. the west lot: x 24..550, y 520..2116
 area('paving',24,520,526,1596,{options:{s:'asphalt',cracks:0,curb:1}});
 area('paving',114,2106,120,30,{options:{s:'asphalt',cracks:0,curb:0}});area('paving',430,2106,120,30,{options:{s:'asphalt',cracks:0,curb:0}});
 area('paving',324,640,16,1024,{options:{s:'concrete',cracks:0,curb:1}});
  const G='#8b8d8c',Y_='#e8c84a',WH_='#ebebe1';
 for(let i=0;i<=16;i++){const y=640+64*i;line([[24,y],[114,y]],3,G);line([[234,y],[324,y]],3,G);line([[340,y],[430,y]],3,G)}
 for(let i=0;i<=4;i++){const y=1808+64*i;line([[24,y],[114,y]],3,G)}
 for(const x of[234,332,430])line([[x,1800],[x,2090]],3,Y_);line([[234,1800],[430,1800]],3,Y_);
 dec('text',283,1786,{scale:.45,color:Y_,text:'BUS'});dec('text',381,1786,{scale:.45,color:Y_,text:'BUS'});
 prop('bus2',283,1946,{rot:90});prop('bus',381,1946,{rot:90});
 dec('arrow',174,2050,{rot:270,scale:.5,color:WH_});dec('text',174,2022,{scale:.5,color:WH_,text:'IN'});
 dec('arrow',490,2050,{rot:90,scale:.5,color:WH_});dec('text',490,2022,{scale:.5,color:WH_,text:'OUT'});dec('stopline',490,2098,{scale:.5,color:WH_});
 dec('arrow',174,1150,{rot:270,scale:.5,color:WH_});dec('arrow',490,1150,{rot:90,scale:.5,color:WH_});dec('arrow',300,580,{scale:.5,color:WH_});dec('arrow',300,1724,{rot:180,scale:.5,color:WH_});
 for(const y of[792,1080,1368,1640])prop('plight',332,y);
 for(const y of[1600,1830,2060])prop('foak',593,y,{var:(5*3+(y%3))/100});prop('plight',593,1716);
 // hedges between the lot's east lane and the court (a gap for people level with the court's middle)
 for(const y of[790,866,942,1270,1346,1422])prop('hedge',566,y,{rot:90});
 for(const x of[60,284,380])prop('hedge',x,2130);
 // the cars: about two in five stalls, noses in
 const CARS=['sedan','sedan','sedan','suv','suv','hatch','hatch','pickup','van','sedan'],COL=['#d8d8d4','#2f6fd0','#c0392b','#26262c','#8a8f96','#2f8a4a','#e8e4dc','#6a4a8a','#c8a040','#4a5a6a','#b8bcc2','#7a2828'];let nc=0;
 for(const[cx,rot,row]of[[69,180,0],[279,0,1],[385,180,2]])for(let i=0;i<16;i++){const h=hsh(i+7,row*31+3);if(h>.42)continue;const y=672+64*i;
  V.push({id:id('v'),kind:CARS[Math.floor(hsh(i,row+11)*CARS.length)],x:cx+(hsh(i,row+5)-.5)*8,y:y+(hsh(i,row+9)-.5)*6,rot:rot+Math.round((hsh(i,row+13)-.5)*6),color:COL[Math.floor(hsh(i,row+17)*COL.length)]});nc++}
 for(let i=0;i<4;i++)if(hsh(i,77)<.5){V.push({id:id('v'),kind:CARS[Math.floor(hsh(i,78)*CARS.length)],x:69,y:1840+64*i,rot:180,color:COL[Math.floor(hsh(i,79)*COL.length)]});nc++}
 log.push('west lot: 3 rows of 16 stalls and 4 more, 2 lanes, light island, 2 bus bays, '+nc+' cars, hedges at the court');

 // ---- 6. the east grounds
 const clear=(b,m=12)=>{const K=new Set(['dead','tuft','rock','stump','paper','bush','can3','picnic','foak','fpine','plight','lamp']);let k=0;
  for(let i=P.length-1;i>=0;i--){const p=P[i];if(K.has(p.kind)&&p.y>440&&inBox(p.x,p.y,b,m)){P.splice(i,1);k++}}for(let i=DC.length-1;i>=0;i--){const q=DC[i];if((q.kind=='lawnbit'||q.kind=='crack')&&inBox(q.x,q.y,b,m)){DC.splice(i,1);k++}}return k};
 const SAND=[2490,720,440,600],FIELD=[2985,500,260,700],PAD=[2570,1430,260,180];
 // the old picnic tables go under the pavilion
 const pic=P.filter(p=>p.kind=='picnic');
 let cl=clear(SAND,16)+clear(FIELD,30)+clear(PAD,30)+clear([2452,1330,560,44])+clear([2452,1572,118,44])+clear([2684,1360,32,72]);
 for(const p of pic)if(!P.includes(p))P.push(p);
 const sl=A.find(a=>a.kind=='sandlot');Object.assign(sl,{x:SAND[0],y:SAND[1],w:SAND[2],h:SAND[3],options:{tufts:0,edge:1}});
 const mv=(k,x,y,o)=>{const p=P.find(q=>q.kind==k&&q.x>2400);if(p){p.x=x;p.y=y;Object.assign(p,o||{})}return p};
 mv('swing',2600,812);mv('jgym',2586,1004);mv('slide',2592,1150);
 prop('pgym3',2790,1010);prop('seesaw3',2700,1262);prop('seesaw3',2850,1262);
 prop('bench3',2957,900,{rot:90});prop('bench3',2957,1100,{rot:90});
 area('paving',2452,1336,540,32,{options:{s:'concrete',cracks:0,curb:0}});area('paving',2684,1368,32,62,{options:{s:'concrete',cracks:0,curb:0}});
 area('paving',2452,1578,118,32,{options:{s:'concrete',cracks:0,curb:0}});area('paving',PAD[0],PAD[1],PAD[2],PAD[3],{options:{s:'concrete',cracks:0,curb:0}});
 // the pavilion: a green-shingled hip roof at 60 on six timber posts, four picnic tables under it
 F.push({id:'fpavil',kind:'roof',x:2580,y:1440,w:240,h:160,options:{v:'hip',h:60,p:44,c:'green',s:'cream',open:1}});
 for(const x of[2588,2700,2812])for(const y of[1453,1597])prop('ppost3',x,y);
 const T=[[2642,1500],[2758,1500],[2642,1560],[2758,1560]];T.forEach(([x,y],i)=>{const p=pic[i];if(p){p.x=x;p.y=y}else prop('picnic',x,y)});
 // the field: lines, a centre circle, a box at each end, the goals
 const fx0=FIELD[0],fy0=FIELD[1],fx1=fx0+FIELD[2],fy1=fy0+FIELD[3],cx=(fx0+fx1)/2,cy=(fy0+fy1)/2,FL='#e8e8e0';
 line([[fx0,fy0],[fx1,fy0],[fx1,fy1],[fx0,fy1],[fx0,fy0]],3,FL);line([[fx0,cy],[fx1,cy]],3,FL);
 line(Array.from({length:25},(_,i)=>[Math.round((cx+44*Math.cos(i/24*Math.PI*2))*10)/10,Math.round((cy+44*Math.sin(i/24*Math.PI*2))*10)/10]),3,FL);
 for(const[y,s]of[[fy0,1],[fy1,-1]])line([[cx-70,y],[cx-70,y+s*56],[cx+70,y+s*56],[cx+70,y]],3,FL);
 prop('sgoal3',cx,fy0);prop('sgoal3',cx,fy1,{rot:180});
 // shade trees, cans, lamps
 for(const[x,y,s]of[[2520,1690,8],[2890,1470,9],[2920,1700,8],[2962,1296,7],[3268,1290,9],[3228,1520,10],[3120,1690,8],[3010,1560,9],[2950,452,8],[3276,520,7],[2960,690,7],[2420,1880,9],[2640,1990,8],[2880,1900,10],[3080,1960,9],[3240,1860,8]])
  prop('foak',x,y,{var:(s*3+(x+y)%3)/100});
 for(const[x,y]of[[2556,1626],[2846,1420],[2474,1396],[2972,1214],[2972,494],[2948,1396]])prop('can3',x,y);
 for(const[x,y]of[[2474,1330],[3000,1330],[2840,1640]])prop('lamp',x,y);
 log.push('east grounds: sand 440×600 in a timber border (play structure, swings, climbing frame, slide, two seesaws, benches), pavilion with 4 tables, paths, field 260×700 with goals, 16 shade trees; '+cl+' bits of old lawn cleared');

 // ---- 7. what moved needs no more: the menu view and the player's start moved with the rest
 return log}

module.exports={expand,shiftMap,forestEdge,fy,fx};
if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=expand(d);console.log(log.join('\n'));if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1))}
