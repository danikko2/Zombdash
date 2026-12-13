// tools/gen/warehouse-polish.js — the Warehouse polish pass (the owner's brief, Dec 13 2026; docs/WH-MARKET-POLISH.md).
// Rebuilds src/maps/warehouse.json from the baseline map (branch polish-wh-market-baseline) every time it runs, so it can be run
// again after any change here: node tools/gen/warehouse-polish.js [--dry]; then node tools/map-normalise.js src/maps/warehouse.json
// and node tools/check-map.js src/maps/warehouse.json. The map keeps its size (71×57 tiles) and its layout.
//  1 docks      six dock doors in the west wall (D5, empty, shut), the five trailers turned to back onto them, dock seals
//  2 lanes      loose props out of the marked lanes and the manoeuvring areas; the burning barrel by the north containers
//  3 yard trucks two terminal tractors in marked spaces east of the grass by the guard shack
//  4 containers the yellow and green containers north-east of the building apart
//  5 lights     the ten lamp posts become fourteen commercial lot lights on islands, corners and the perimeter
//  6 washrooms  the stalls against the north wall (they stood under the south wall's lean), the doors at the outer ends
//  7 roof       a flat industrial roof with skylights, fans and units
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=path.join(__dirname,'../..'),FILE=path.join(ROOT,'src/maps/warehouse.json'),BASE='polish-wh-market-baseline';
function baseline(){for(const ref of [BASE,'origin/'+BASE]){try{return JSON.parse(execSync('git show '+ref+':src/maps/warehouse.json',{cwd:ROOT,maxBuffer:1<<28,stdio:['ignore','pipe','ignore']}).toString())}catch(e){}}throw new Error('no baseline ('+BASE+')')}

// the docks: [name, its trailer (null: an empty dock), the door's middle]; doors DW wide in the west wall (x 905..911)
const DOCKS=[['D1','vyd6',706],['D2','vyd7',759],['D3','vyd8',825],['D4','vyd10',960],['D5',null,1023],['D6','vyd12',1089]],DW=40,WX=905,TL=222;
// the lot lights: [id, x, y, kind, turn]
const LIGHTS=[['p360',566,298,'lotlight',0],['p302',1166,340,'lotlight4',0],['p314',1540,84,'lotlight',0],['pl1',2000,84,'lotlight',0],
 ['p305',1812,646,'lotlight',90],['p361',2098,700,'lotlight',90],['p362',2098,1090,'lotlight',90],['pl2',1812,1162,'lotlight',90],
 ['p316',1060,1352,'lotlight4',0],['py9',628,644,'lotlight',0],['py10',628,1140,'lotlight',0],['p307',52,1508,'lotlight',0],
 ['pl3',36,870,'lotlight',90],['pl4',1450,1790,'lotlight',0]];
// loose props out of the lanes: id → [x, y]
const MOVE={p296:[1204,652],p298:[1744,661],p306:[1838,1130],p295:[2122,1298],p317:[1812,1264],p311:[2100,1122],p333:[1802,1085],py12:[722,1318],p320:[1730,1304]};

function build(log){const d=baseline(),P=id=>d.props.find(p=>p.id==id),W=id=>d.walls.find(w=>w.id==id),A=id=>d.areas.find(a=>a.id==id),L=id=>d.paths.find(p=>p.id==id),T=id=>d.decals.find(x=>x.id==id);
 const need=(o,what)=>{if(!o)throw new Error('missing '+what);return o};
 // ---- 1 the docks ----
 d.walls=d.walls.filter(w=>w.id!='w254'&&w.id!='w255');
 const seg=[];let y=680;const put=(y1,style,id,color)=>{if(y1>y){const w={id,x:WX,y,w:6,h:y1-y,style};if(color)w.color=color;seg.push(w)}y=y1};
 DOCKS.forEach(([n,veh,cy],i)=>{if(n=='D4')y=934;put(cy-DW/2,'concrete','wdk'+i+'a');put(cy+DW/2,veh?'dock':'dockshut','wdk'+i,veh?undefined:'#d8d4c8')
  if(n=='D3')put(866,'concrete','wdk'+i+'b')});put(1120,'concrete','wdk9');d.walls.push(...seg);
 DOCKS.forEach(([n,veh,cy],i)=>{const hz=need(A('ayh'+[6,7,8,10,11,12][i]),'hazard band');hz.y=cy-DW/2;hz.h=DW;const t=need(T('dy'+[6,7,8,10,11,12][i]),'dock label');t.y=cy;
  d.areas.push({id:'ayi'+i,kind:'hazardband',x:911,y:cy-DW/2,w:6,h:DW,options:{st:'blocks'}});
  d.props.push({id:'pdk'+i,kind:'dockseal',x:WX,y:cy,rot:90,var:(i+1)/100});
  if(veh){const v=need(d.vehicles.find(q=>q.id==veh),veh);v.x=WX-1-TL/2;v.y=cy;v.rot=180;v.shape={type:'rect',x:-TL/2-1,y:-23,w:TL+2,h:46}}});
 L('ly0').points=[[643,679.5],[903,679.5]];L('ly1').points=[[643,732.5],[903,732.5]];L('lyx').points=[[643.5,679],[643.5,1122]];
 // the belt runs out through D2's door into the trailer: its infeed slot is the dock door now; the cabinets off the doors
 d.props=d.props.filter(p=>p.id!='psr1');
 P('p350').y=792;Object.assign(P('p351'),{x:1302,y:696,rot:0});P('p353').y=992;P('p352').y=1056;
 // ---- 2 the lanes ----
 for(const id in MOVE){const p=need(P(id),id);[p.x,p.y]=MOVE[id]}
 const fb=need(P('p229'),'the burning barrel'),sm=need(d.effects.find(e=>e.id=='x230'),'its smoke');sm.x+=1498-fb.x;sm.y+=632-fb.y;fb.x=1498;fb.y=632;
 // ---- 3 the yard trucks ----
 const YX=[729,787],YY=250;   // (a prop's model stands 22 px "north" of its base: turned to face north, that is 22 px west)
 d.props.push({id:'pyt1',kind:'yardtruck',x:YX[0]+22,y:YY,rot:270,color:'#e9e6dc',shape:{type:'rect',x:-44,y:-46,w:44,h:92}},
  {id:'pyt2',kind:'yardtruck',x:YX[1]+22,y:YY,rot:270,color:'#e3ae2a',shape:{type:'rect',x:-44,y:-46,w:44,h:92}});
 [700,758,816].forEach((x,i)=>d.paths.push({id:'lyt'+i,kind:'line',points:[[x+.5,194],[x+.5,306]],width:3,color:'#e8e8e4',options:{st:'solid'}}));
 d.paths.push({id:'lyt3',kind:'line',points:[[700,194.5],[817,194.5]],width:3,color:'#e8e8e4',options:{st:'solid'}});
 YX.forEach((x,i)=>d.decals.push({id:'dyt'+i,kind:'text',x,y:324,color:'#e8e8e4',text:'Y'+(i+1)}));
 // ---- 4 the containers ----
 need(P('p227'),'green container').x=1627;Object.assign(need(P('p228'),'yellow container'),{x:1720,y:580});
 // ---- 5 the lights ----
 d.props=d.props.filter(p=>p.kind!='lamp');
 for(const[id,x,y,kind,rot]of LIGHTS){const p={id,kind,x,y};if(rot)p.rot=rot;p.shape={type:'circle',x:0,y:0,r:5};d.props.push(p)}
 // ---- 6 the washrooms ----
 Object.assign(need(W('w263'),'w263'),{x:1408,w:7});Object.assign(W('wh0p6q3of'),{x:1415});Object.assign(W('w264'),{x:1459,w:152});Object.assign(W('wh0p6eecy'),{x:1611});Object.assign(W('w265'),{x:1655,w:48});
 [['w278',1461],['w279',1495],['w280',null],['w283',1573],['w284',1607],['w285',null]].forEach(([id,x])=>{if(x==null)d.walls=d.walls.filter(w=>w.id!=id);else Object.assign(need(W(id),id),{x,y:931,h:52})});
 [['p281',1479],['p282',1515],['p286',1555],['p287',1591]].forEach(([id,x])=>Object.assign(need(P(id),id),{x,y:953,rot:0}));
 // ---- 7 the roof ----
 const rf=need(d.features.find(f=>f.id=='froofwh'),'roof');rf.options={v:'flat',s:'metal',mc:'#8d9399',ph:9,rs:'seam'};
 const U=(id,k,x,y,w,h)=>d.features.push({id,kind:'rtu',x,y,w,h,options:{k}});let n=0;
 for(const sx of[1010,1150,1290,1470,1610,1700])for(const sy of[770,1000])U('frw'+(n++),'sky',sx-22,sy-34,44,68);
 U('frw'+(n++),'ahu',1500,860,104,56);U('frw'+(n++),'ahu',1640,860,104,56);
 for(const[x,y]of[[960,720],[1080,885],[1220,885],[1360,720],[1360,1070],[960,1070]])U('frw'+(n++),'fan',x-12,y-12,24,24);
 for(const[x,y]of[[1450,1085],[1580,1085],[1700,1085],[1420,700]])U('frw'+(n++),'vent',x-3,y-3,6,6);
 U('frw'+(n++),'hatch',1745,712,26,26);U('frw'+(n++),'ac',1560,720,30,30);U('frw'+(n++),'ac',1600,720,30,30);
 U('frw'+(n++),'duct',1500,925,244,10);
 d.updated='2026-12-13T12:00:00.000Z';
 if(log)log('walls '+d.walls.length+', props '+d.props.length+', features '+d.features.length);
 return d}

if(require.main===module){const dry=process.argv.includes('--dry'),d=build(s=>console.log(s));if(!dry){fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n');console.log('wrote '+path.relative(ROOT,FILE))}}
module.exports={build,DOCKS,LIGHTS};
