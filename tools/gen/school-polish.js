// tools/gen/school-polish.js — the School polish pass (Dec 11 brief): swaps the School's old furniture and fixtures for the 3D pieces in
// src/js/world/school-pieces.js and stands the ones that belong against a wall flat on it, facing out. Safe to run again (it only
// changes props still of the old kinds). Usage: node tools/gen/school-polish.js [--dry]; then node tools/map-normalise.js and
// node tools/check-map.js src/maps/school.json.
// wallSnap (exported) is the reusable part: it turns a prop so its back is to the wall on the given side and moves it up against it.
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'../../src/maps/school.json');

// the nearest wall face on side dir ('n','e','s','w') of point (x,y), searching up to 60 px (a few px past the point allowed);
// returns the face's coordinate (y for n/s, x for e/w) or null
function wallFace(walls,x,y,dir){let best=null;
 for(const q of walls){if(dir=='n'||dir=='s'){if(x<q.x||x>q.x+q.w)continue;const f=dir=='n'?q.y+q.h:q.y,d=dir=='n'?y-f:f-y;if(d<-8||d>60)continue;if(best==null||Math.abs(d)<Math.abs(best.d))best={f,d}}
  else{if(y<q.y||y>q.y+q.h)continue;const f=dir=='w'?q.x+q.w:q.x,d=dir=='w'?x-f:f-x;if(d<-8||d>60)continue;if(best==null||Math.abs(d)<Math.abs(best.d))best={f,d}}}
 return best&&best.f}
// turn prop p so its back faces the wall on side dir, and move it so the back is gap px off the wall; back: base → back of the piece
// at rot 0 (a piece whose middle stands d north of its base, t ±d: 2d). Returns false when no wall is there.
function wallSnap(walls,p,dir,back,gap=1){const f=wallFace(walls,p.x,p.y,dir);if(f==null)return false;
 const rot={n:0,e:90,s:180,w:270}[dir];if(rot)p.rot=rot;else delete p.rot;
 if(dir=='n')p.y=f+back+gap;else if(dir=='s')p.y=f-back-gap;else if(dir=='w')p.x=f+back+gap;else p.x=f-back-gap;return true}

function polish(d){const W=d.walls,P=d.props,by=id=>P.find(p=>p.id==id),log=[];
 const swap=(id,kind,fn)=>{const p=by(id);if(!p||p.kind==kind)return;const old=p.kind;p.kind=kind;if(fn)fn(p);log.push(id+' '+old+' → '+kind+' @'+p.x+','+p.y+(p.rot?' rot '+p.rot:''))};
 const snap=(dir,back)=>p=>{if(!wallSnap(W,p,dir,back))log.push('  no wall '+dir+' of '+p.id)};
 const inside=p=>p.x>390&&p.x<1850&&p.y>350&&p.y<1310;
 // vending machines: backs to the wall, buttons out
 swap('p1085','vend3',snap('w',22));swap('p1086','vend3',snap('w',22));swap('p1125','vend3',snap('e',22));
 // filing cabinets (both old kinds): drawers out
 for(const id of['p1093','p1094','p1102','p1103'])swap(id,'fcab3',snap('s',26));swap('p1120','fcab3',snap('w',26));for(const id of['p1114','p1121'])swap(id,'fcab3',snap('e',26));
 // the microwave on its cart, against the lounge wall beside the vending machine
 swap('p1127','micro3',snap('e',18));
 // teachers' desks: the panel to the class; the SE room's class faces its board on the south wall
 for(const id of['p1002','p1020','p1038','p1118'])swap(id,'tdesk3');swap('p444','tdesk3',p=>{p.rot=180;p.y=1244});
 // tables in the lobby and the lounge
 for(const p of P)if(p.kind=='rtable')swap(p.id,'ltable3');
 // benches: the plaza's face the fountain; the front's face the street
 swap('p548','bench3');swap('p549','bench3',p=>{p.rot=270});swap('p550','bench3',p=>{p.rot=90});swap('p521','bench3');swap('p522','bench3');
 // trash cans: wastebaskets inside, slatted cans outside
 for(const p of P)if(p.kind=='can')swap(p.id,inside(p)?'can3i':'can3');
 // exit signs: flat on the wall over the doorway (north and side doors: the model finds the wall); the south doors' hang inside, two-faced
 for(const p of P)if(p.kind=='exitsign')swap(p.id,'exit3',q=>{if(q.rot==90&&q.x<1000)q.rot=270});
 // clocks and the wall floodlights: the model finds the wall behind
 for(const p of P)if(p.kind=='sclock')swap(p.id,'clock3');
 for(const p of P)if(p.kind=='walllight')swap(p.id,'wlamp3');
 return log}


// ---- the parking lot (P3): grown west into the grass for a bus lot of its own, the old bus bays made car spaces, a clear way in (west)
// and out (east) past curbed grass islands, lot lights off the driving lanes, Dave's camper van parked in a space ----
function lot(d){const log=[];if(d.areas.some(a=>a.kind=='paving'&&a.x==60&&a.y==1360))return['lot: already done'];
 const P=d.props,A=d.areas,L=d.paths,D=d.decals,inR=(o,x0,y0,x1,y1)=>o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1;
 const pave=(x,y,w,h,s,curb,order)=>{const a={kind:'paving',x,y,w,h,options:{s,cracks:0,curb:curb?1:0}};if(order)a.order=order;A.push(a)};
 const line=(x0,y0,x1,y1,c='#8b8d8c',w=3)=>L.push({kind:'line',points:[[x0,y0],[x1,y1]],width:w,color:c,options:{st:'solid'}});
 const text=(x,y,t,c='#ebebe1',sc=.5)=>D.push({kind:'text',x,y,scale:sc,color:c,text:t}),arrow=(x,y,rot,k='arrow')=>D.push(Object.assign({kind:k,x,y,scale:.5,color:'#ebebe1'},rot?{rot}:{}));
 // the bus lot: the trees, rocks and litter where it goes cleared (the lamp posts move to the island)
 const gone=P.filter(p=>inR(p,50,1345,492,1708)&&!['lamp'].includes(p.kind));for(const p of gone)P.splice(P.indexOf(p),1);log.push('cleared '+gone.length+' props for the bus lot: '+gone.map(p=>p.kind).join(' '));
 pave(60,1360,420,340,'asphalt');pave(340,1690,128,30,'asphalt');for(const a of A)if(a.kind=='paving'&&a.x==480&&a.y==1340&&a.h==20){a.x=60;a.w=1700}
 // its bays: four buses side by side, noses west, an aisle on the east up from the bus entrance
 for(const y of[1368,1450,1532,1614,1696])line(74,y,336,y,'#e8c84a');line(74,1368,74,1696,'#e8c84a');
 const B=P.filter(p=>p.kind=='bus'||p.kind=='bus2');[1432,1514,1596,1678].forEach((y,i)=>{if(B[i]){B[i].x=206;B[i].y=y;delete B[i].rot}});
 for(const y of[1410,1492,1574,1656])text(318,y,'BUS','#e8c84a',.4);text(404,1662,'BUS ONLY','#e8c84a',.45);arrow(404,1600,270);arrow(404,1440,270,'arrow_turn');
 // the island between the bus lot and the car lot, its lamp posts on it
 pave(468,1384,24,286,'grass',1,1);const lm=P.filter(p=>p.kind=='lamp'&&p.x==466);if(lm[0]){lm[0].x=480;lm[0].y=1400}if(lm[1]){lm[1].x=480;lm[1].y=1660}
 // the car lot: the old bus bays become spaces (both rows); the bottom row leaves a lane from each entrance, curbed islands each side
 const bays=L.filter(l=>l.kind=='line'&&l.points[0][0]>=1449&&l.points[0][0]<=1452||l.kind=='line'&&l.points[0][0]==1450);for(const l of bays)L.splice(L.indexOf(l),1);
 for(const x of[1431.5,1501.5,1571.5,1641.5,1711.5])line(x,1380,x,1470);for(const x of[1431.5,1501.5])line(x,1600,x,1690);
 for(const l of L.filter(l=>l.kind=='line'&&(l.points[0][0]==591.5||l.points[0][0]==661.5)&&l.points[0][1]==1600))L.splice(L.indexOf(l),1);
 pave(523,1604,34,84,'grass',1,1);pave(703,1604,26,84,'grass',1,1);pave(1504,1604,34,84,'grass',1,1);pave(1683,1604,66,84,'grass',1,1);
 // one way through: in at the west, east along the aisle, out at the east; a stop line at the way out
 arrow(900,1535,0);arrow(1250,1535,0);D.push({kind:'stopline',x:1610,y:1696,scale:.5,color:'#ebebe1'});
 // lot lights: off the aisle, onto the entrance islands and the front edge
 const pl=P.filter(p=>p.kind=='plight'&&p.y==1535);if(pl[0]){pl[0].x=540;pl[0].y=1660}if(pl[1]){pl[1].x=1716;pl[1].y=1660}
 P.push({kind:'plight',x:860,y:1352},{kind:'plight',x:1380,y:1352});
 // hedges along the road by the bus lot and between the entrances
 for(const x of[100,176,252,514])P.push({kind:'hedge',x,y:1714});
 // Dave's camper van in a space on the right, nose in
 if(!d.vehicles.some(v=>v.kind=='camper'))d.vehicles.push({kind:'camper',x:1606.5,y:1428,rot:270});
 log.push('lot: bus lot 60-468, 4 buses, islands, lanes, lights, camper');return log}

// ---- doors (P3): open wooden doors in every doorway (double doors outside and at the hallway ends, single doors to the rooms); the
// main entrances and the hallway ends widened from 60 to 80 px; the wall floodlights beside them moved out with them ----
// the gaps between two walls on one line, 16–100 px: doorways (wider ones are where hallways cross)
function doorGaps(W){const out=[];for(const hz of[1,0]){const G={};for(const w of W){if(CMWALK.has(w.style))continue;if((w.w>=w.h)!=!!hz)continue;const k=hz?w.y+'|'+w.h:w.x+'|'+w.w;(G[k]=G[k]||[]).push(w)}
 for(const k in G){const L=G[k].sort((a,b)=>hz?a.x-b.x:a.y-b.y);for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],e=hz?a.x+a.w:a.y+a.h,s=hz?b.x:b.y;if(s-e>=16&&s-e<=100)out.push({hz,a,b,e,s})}}}return out}
const CMWALK=new Set(['door','french','autodoor','rollup','winbroke','sdoor','sdoor2']);
function doors(d){const W=d.walls,log=[];if(W.some(w=>w.style=='sdoor'||w.style=='sdoor2'))return['doors: already done'];
 const by=id=>W.find(w=>w.id==id),grow=(a,b,hz,k)=>{if(hz){a.w-=k;b.x+=k;b.w-=k}else{a.h-=k;b.y+=k;b.h-=k}};
 for(const[x,y]of[['w164','w165'],['w136','w137'],['w189','w190'],['w211','w212']]){const a=by(x),b=by(y);if(a&&b)grow(a,b,a.w>=a.h,10)}
 for(const a of d.areas)if(a.kind=='paving'&&a.x==1090&&a.y==1300&&a.w==60){a.x=1080;a.w=80}
 for(const p of d.props)if(p.kind=='wlamp3'){if(p.x==1074)p.x=1066;else if(p.x==1166)p.x=1174;else if(p.y==786)p.y=778}
 const out=(g)=>g.hz?(g.a.y<=357||g.a.y>=1297):(g.a.x<=397||g.a.x>=1837);
 for(const g of doorGaps(W)){const st=out(g)?'sdoor2':'sdoor';W.push(g.hz?{x:g.e,y:g.a.y,w:g.s-g.e,h:g.a.h,style:st}:{x:g.a.x,y:g.e,w:g.a.w,h:g.s-g.e,style:st});log.push((g.hz?'H ':'V ')+(g.hz?g.a.y:g.a.x)+' '+g.e+'-'+g.s+' '+st)}
 return log}
// ---- the plaza (P3): the fountain in the middle of its circle, the benches round it facing in, the lamps square to it ----
function plaza(d){const pz=d.areas.find(a=>a.kind=='plaza');if(!pz)return[];const cx=pz.x+pz.w/2,cy=pz.y+pz.h/2,P=d.props,log=[];
 const f=P.find(p=>p.kind=='fntn'&&Math.abs(p.x-cx)<40&&Math.abs(p.y-cy)<80);if(f){f.x=cx;f.y=cy+26;log.push('fountain at '+f.x+','+f.y)}   // its model's middle stands 26 north of its base
 const B=P.filter(p=>p.kind=='bench3'&&Math.hypot(p.x-cx,p.y-cy)<150),R=100;
 const put=(b,dir)=>{if(!b)return;if(dir=='n'){b.x=cx;b.y=cy-R+6;delete b.rot}else if(dir=='w'){b.x=cx-R+6;b.y=cy;b.rot=270}else{b.x=cx+R-6;b.y=cy;b.rot=90}};
 put(B.find(b=>b.y<cy-40),'n');put(B.find(b=>b.x<cx-40),'w');put(B.find(b=>b.x>cx+40),'e');
 const L=P.filter(p=>p.kind=='lamp'&&Math.hypot(p.x-cx,p.y-cy)<130);for(const l of L){l.x=cx+Math.sign(l.x-cx)*78;l.y=cy+Math.sign(l.y-cy)*78+3}
 log.push('plaza: '+B.length+' benches, '+L.length+' lamps');return log}
// small fixes after the first runs: the bus bays' BUS words sat under the buses
// and the wall floodlights beside the outside doors sat over the open doors: out past them
function fixes(d){const n=d.decals.length,log=[];d.decals=d.decals.filter(x=>!(x.kind=='text'&&x.text=='BUS'&&x.x==318));if(n!=d.decals.length)log.push('removed the BUS words under the buses');
 const mv={'1066':['x',1030],'1174':['x',1210],'506':['x',484],'594':['x',616],'1464':['x',1444],'1556':['x',1576],'516':['y',494],'778':['y',744],'1096':['y',1074]};
 for(const p of d.props)if(p.kind=='wlamp3'){const m=mv[p.x]||mv[p.y];if(m&&(m[0]=='x'?mv[p.x]:mv[p.y]&&!mv[p.x])){p[m[0]]=m[1];log.push('wall floodlight to '+p.x+','+p.y)}}
 return log}

// ---- P4: the generator on the back wall, the bike rack, the brick sign, a boulder by the court, stumps at the tree line, posters and
// boards by area, the kitchen's steel hoods ----
function p4(d){const P=d.props,A=d.areas,log=[];if(P.some(p=>p.kind=='gen3'))return['p4: already done'];
 P.push({kind:'gen3',x:1690,y:323,rot:180});log.push('generator on the north wall behind the kitchen');
 const bk=P.find(p=>p.kind=='bike');if(bk){bk.kind='rack3';bk.x=960;bk.y=1350;log.push('bike rack')}
 const sg=P.find(p=>p.kind=='signboard'&&p.text=='ZOMBDASH SCHOOL');if(sg){sg.kind='sign3';sg.text='ZOMBDASH SCHOOL|HOME OF THE HORDE';delete sg.color;log.push('brick sign')}
 const rk=P.filter(p=>p.kind=='rock'&&Math.abs(p.x-170)<5&&Math.abs(p.y-402)<5);for(const r of rk)P.splice(P.indexOf(r),1);P.push({kind:'boulder3',x:200,y:398});log.push('boulder north of the court');
 P.push({kind:'stump',x:520,y:300,var:.7},{kind:'stump',x:1560,y:296,var:.3},{kind:'stump',x:880,y:286,var:.9});
 // rocks get their shapes from var: spread them over the three
 P.filter(p=>p.kind=='rock').forEach((p,i)=>{p.var=[.15,.5,.85][i%3]+((i*7)%10)/100});
 const B=(x,y,w,h,c,pic)=>A.push({kind:'board',x,y,w,h,color:c,options:Object.assign({marks:0},pic?{pic}:{})});
 // the hallway: over the lockers
 B(600,773,24,5,'#c0392b','sport');B(830,773,24,5,'#3a6fb5','read');B(1420,773,120,5,'#7a1e1e','banner');B(1600,773,24,5,'#2a5ab0','sport');
 // the cafeteria: the menu by the serving line, a food poster across the room
 B(1183,410,5,60,'#1e2a24','menu');B(1832,450,5,30,'#f4f0e4','food');
 // classrooms: an alphabet strip over each north-side chalkboard; a world map and a calendar in the south-east classroom
 for(const x of[428,648,868])B(x,364,164,4,'#3a6fb5','abc');B(1560,893,64,5,'#3a78b8','map');B(1700,893,24,5,'#f4f0e4','cal');
 // the lobby's bulletin board and a sports poster; a calendar in the office
 B(1260,893,60,5,'#b8864a');B(1400,893,24,5,'#3f8a42','sport');B(600,893,24,5,'#f4f0e4','cal');
 for(const a of A)if(a.kind=='kline'){a.options=Object.assign({},a.options,{hood:1})}
 log.push('posters and boards: 15; kitchen hoods');return log}

// the hallway already has a HOME OF THE ZOMBIES banner on the east side: the GO ZOMBIES! banner goes to the west side, the posters round it
function p4b(d){const A=d.areas,log=[],f=(x,pic)=>A.find(a=>a.kind=='board'&&a.y==773&&a.x==x&&a.options&&a.options.pic==pic);
 const bn=f(1420,'banner');if(bn){bn.x=556;log.push('banner to the west hallway')}const s1=f(600,'sport');if(s1){s1.x=780}const rd=f(830,'read');if(rd){rd.x=880}const s2=f(1600,'sport');if(s2){s2.x=1650}
 const bo=d.props.find(p=>p.kind=='boulder3'&&p.y==398);if(bo){bo.y=380;log.push('boulder clear of the court path')}
 return log}

// the owner's look at the test build: the turn arrow at the top of the bus aisle pointed into the island (it went nowhere)
function p4c(d){const n=d.decals.length;d.decals=d.decals.filter(x=>!(x.kind=='arrow_turn'&&x.x==404&&x.y==1440));return n!=d.decals.length?['removed the bus aisle turn arrow']:[]}

if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=polish(d).concat(lot(d),doors(d),plaza(d),fixes(d),p4(d),p4b(d),p4c(d));console.log(log.join('\n')||'nothing to change');
 if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n')}
module.exports={wallFace,wallSnap,doorGaps,polish,lot,doors,plaza,fixes,p4,p4b,p4c};
