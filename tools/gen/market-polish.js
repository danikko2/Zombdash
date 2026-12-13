// tools/gen/market-polish.js — the Hometown Market polish pass (the owner's brief, Dec 13 2026; docs/WH-MARKET-POLISH.md).
// Rebuilds src/maps/market.json from the baseline map (branch polish-wh-market-baseline) every time it runs, so it can be run
// again after any change here: node tools/gen/market-polish.js [--dry]; then node tools/map-normalise.js src/maps/market.json
// and node tools/check-map.js src/maps/market.json. The map keeps its size (80×97 tiles) and its layout.
//  roof       a flat commercial roof with a parapet and a few units
//  trees      the street trees become forest oaks (as the School's and Main Street's)
//  docks      docks 1 and 3 become dock doors, their trailers (and the semi's cab) backed right onto them, dock seals; docks 2 and
//             4 stay open roll-up doors (the ways into the stockroom)
//  rear yard  dumpsters, pallets and barrels out from under the back wall's lean; the pole floodlights become wall floodlights
//  coolers    the dairy coolers, the meat cases and the wine room's coolers back against their walls
//  signs      the two ENTER boards out of the driveways: small roadside signs beside them
//  side door  the boarded-up side door is real boards with gaps (wall style boards)
//  doorways   nothing within reach of a doorway (checked here: DOORCLEAR)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=path.join(__dirname,'../..'),FILE=path.join(ROOT,'src/maps/market.json'),BASE='polish-wh-market-baseline';
function baseline(){for(const ref of [BASE,'origin/'+BASE]){try{return JSON.parse(execSync('git show '+ref+':src/maps/market.json',{cwd:ROOT,maxBuffer:1<<28,stdio:['ignore','pipe','ignore']}).toString())}catch(e){}}throw new Error('no baseline ('+BASE+')')}
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const FALL=[null,null,null,'#c8742a','#c8742a','#b8442c','#d0a030','#d0a030','#224b22',null];
const TL=222,DW=40;
// rear-yard pieces out from under the back wall's lean: id → [x, y]
// (out in the yard, clear of the most a wall's lean can cover: 100 px, with the wall at the top of the screen; owner's note, Dec 13)
const REAR={p156:[786,645],p157:[854,645],p158:[1026,645],p159:[1094,645],p168:[1330,640],p169:[1400,640],p170:[1460,644],p171:[1462,626],p172:[1170,644],p173:[2100,640],p174:[2066,645],p175:[2082,628]};

function build(log){const d=baseline(),P=id=>d.props.find(p=>p.id==id),W=id=>d.walls.find(w=>w.id==id),need=(o,what)=>{if(!o)throw new Error('missing '+what);return o},R=rng(1214);
 // ---- the roof ----
 const rf=need(d.features.find(f=>f.id=='froofmk'),'roof');rf.options={v:'flat',s:'brick',ph:10,mc:'#a39f94'};
 let n=0;const U=(k,x,y,w,h)=>d.features.push({id:'frm'+(n++),kind:'rtu',x,y,w,h,options:{k}});
 U('ahu',760,1330,110,58);U('ahu',1540,1330,110,58);U('ac',1000,900,30,30);U('ac',1050,900,30,30);U('fan',1800,880,24,24);U('fan',520,1560,24,24);U('fan',1900,1700,24,24);U('hatch',420,840,26,26);U('vent',700,1980,6,6);U('vent',820,1980,6,6);
 // ---- the trees ----
 let nt=0;for(const p of d.props){if(p.kind!='stree')continue;const island=p.x>300&&p.x<2200;p.kind='foak';p.var=((island?2:3)+Math.floor(R()*(island?3:5)))*3/100+Math.floor(R()*3)/100;const c=FALL[Math.floor(R()*FALL.length)];if(c)p.color=c;else delete p.color;delete p.rot;nt++}
 // ---- the docks: 1 and 3 ----
 [['w31','v153',700,1],['w35','v155',940,3]].forEach(([wid,vid,cx,no])=>{const w=need(W(wid),wid),i=d.walls.indexOf(w),x0=w.x,x1=w.x+w.w;
  d.walls.splice(i,1,{id:wid+'a',x:x0,y:w.y,w:cx-DW/2-x0,h:6,style:'concrete'},{id:wid,x:cx-DW/2,y:w.y,w:DW,h:6,style:'dock'},{id:wid+'b',x:cx+DW/2,y:w.y,w:x1-cx-DW/2,h:6,style:'concrete'});
  const v=need(d.vehicles.find(q=>q.id==vid),vid),dy=w.y-1-TL/2-v.y;v.y+=dy;
  // the semi's tractor coupled to its trailer: the trailer's front 20 px over the tractor's frame, on its fifth wheel
  if(vid=='v153')need(d.vehicles.find(q=>q.id=='v154'),'the cab').y=v.y-TL/2+20-33;
  d.props.push({id:'pdk'+no,kind:'dockseal',x:cx,y:w.y,rot:180,var:no/100})});
 // ---- the rear yard ----
 for(const id in REAR){const p=need(P(id),id);[p.x,p.y]=REAR[id]}
 for(const id of['p176','p177','p178','p148','p149','p150','p151','p152']){const p=need(P(id),id);p.kind='wlampyd';p.y=757;p.rot=180}
 // ---- the coolers and cases back against their walls ----
 for(const id of['p232','p233','p234','p235','p236','p237','p238','p239'])need(P(id),id).y=1080;
 for(const id of['p348','p349'])need(P(id),id).y=1780;
 // the exit signs over the two staff doors: on the stockroom's side (the store's side of the lintel carries EMPLOYEES ONLY)
 for(const id of['p462','p463'])Object.assign(need(P(id),id),{y:1054,rot:180});
 // ---- furniture out from under the south walls' lean (58 px of floor a south wall hides) ----
 // the office: the desk and its chair toward the north wall, the plant in the corner
 Object.assign(need(P('p220'),'p220'),{y:826});Object.assign(need(P('p221'),'p221'),{x:430,y:806});Object.assign(need(P('p222'),'p222'),{x:494,y:790});
 // the wine room's till counter off the front wall
 Object.assign(need(P('p350'),'p350'),{x:548,y:1972});
 // the washrooms: the stalls against the north wall, the doors at the outer ends (as the Warehouse's); partitions are walls now
 Object.assign(need(W('w69'),'w69'),{x:620,w:3});Object.assign(need(W('w70'),'w70'),{x:623});Object.assign(need(W('w71'),'w71'),{x:675,w:133});Object.assign(need(W('w72'),'w72'),{x:808});d.walls=d.walls.filter(w=>w.id!='w73');
 d.props=d.props.filter(p=>p.id!='p352'&&p.id!='p357');
 [[679,'wsp1'],[713,'wsp2'],[777,'wsp3'],[805,'wsp4']].forEach(([x,id])=>d.walls.push({id,x,y:1913,w:x>750?3:4,h:46,style:'partition'}));
 [['p351',697],['p353',731],['p356',765],['p358',792]].forEach(([id,x])=>Object.assign(need(P(id),id),{x,y:1934,rot:0}));
 need(P('p355'),'p355').x=686;need(P('p360'),'p360').x=798;   // the blade signs on the wall beside each door
 // the flat grey boxes drawn on the floor beside the lanes (rug areas) go: the lane's own counter, bagging stand and mat are its model now
 {const n0=d.areas.length;d.areas=d.areas.filter(a=>!(a.kind=='rug'&&a.y>1780&&a.y<1800&&a.x>1260&&a.x<1760));if(n0-d.areas.length!=6)throw new Error('expected six lane rugs, found '+(n0-d.areas.length))}
 // ---- the lot's entrance signs ----
 Object.assign(need(P('p744'),'p744'),{kind:'entrysign',x:452,y:2897,color:'#2f6a3a'});Object.assign(need(P('p745'),'p745'),{kind:'entrysign',x:1968,y:2897,color:'#2f6a3a'});
 // ---- the boarded-up side door ----
 need(W('w55'),'w55').style='boards';
 d.updated='2026-12-13T18:00:00.000Z';
 if(log){log('trees '+nt+', walls '+d.walls.length+', props '+d.props.length);for(const s of doorClear(d))log('DOORWAY '+s)}
 return d}
// what stands within reach of a doorway: every walk-through wall piece needs a clear box DOORCLEAR px deep on both sides
const DOORCLEAR=34,BOX={gshelf:[110,16],wineshelf:[110,16],rxshelf:[110,16],fridge:[64,16],freezer:[118,18],display:[84,14],produce:[70,16],counter:[134,16],checkout:[70,14],shelf:[84,20],lane:[26,100],selfco:[30,30],candy:[20,12],cabinet:[18,10],tdesk:[46,16],deskpc:[40,14],fcab:[18,12],safe:[28,12],atm:[20,10],pumpkins:[58,18],icebox:[40,16],propane:[40,16],dumpster:[58,24],pallet:[32,22],pbox:[40,26],crate:[22,18],cartrow:[70,14]};
function doorClear(d){const out=[];for(const w of d.walls){if(!/^(sdoor|sdoor2|door|autodoor|rollup|french)$/.test(w.style))continue;const hz=w.w>=w.h,B=hz?[w.x+2,w.y-DOORCLEAR,w.x+w.w-2,w.y+w.h+DOORCLEAR]:[w.x-DOORCLEAR,w.y+2,w.x+w.w+DOORCLEAR,w.y+w.h-2];
  for(const p of d.props){const b=BOX[p.kind];if(!b)continue;const t=(p.rot||0)%180==90,bw=t?b[1]:b[0],bh=t?b[0]:b[1],x0=p.x-bw/2,x1=p.x+bw/2,y0=p.y-bh,y1=p.y;if(x0<B[2]&&x1>B[0]&&y0<B[3]&&y1>B[1])out.push(w.id+' ('+w.style+' at '+w.x+','+w.y+'): '+p.id+' '+p.kind+' at '+p.x+','+p.y)}
  for(const v of d.vehicles){const t=(v.rot||0)%180==90,L=v.kind=='trailer'?222:90,bw=t?46:L,bh=t?L:46;if(v.x-bw/2<B[2]&&v.x+bw/2>B[0]&&v.y-bh/2<B[3]&&v.y+bh/2>B[1])out.push(w.id+' ('+w.style+'): vehicle '+v.id+' '+v.kind)}}return out}

if(require.main===module){const dry=process.argv.includes('--dry'),d=build(s=>console.log(s));if(!dry){fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n');console.log('wrote '+path.relative(ROOT,FILE))}}
module.exports={build,doorClear};
