// The Warehouse (map 1) converted to a map file (src/maps/warehouse.json): it loads, its walls match the old map code (tests/fixtures/warehouse-walls.json),
// no prop blocks a doorway, zombies reach the player, the survivor boss, campaign progress, Free Play records, split screen, low memory, the Workshop copy.
const ST={};
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy(ST,{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)).fill(120)}):k=='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):(k in t&&typeof t[k]!='function')?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const mkEl=()=>({style:{setProperty(){}},dataset:{},innerHTML:'',className:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},getContext:()=>ctx,addEventListener(){},remove(){},querySelector(){return null},querySelectorAll(){return[]},width:0,height:0});
const els={};const docL={};global.document={hidden:false,getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>mkEl(),addEventListener(e,f){(docL[e]=docL[e]||[]).push(f)},body:mkEl()};
global.innerWidth=1280;global.innerHeight=800;global.addEventListener=()=>{};global.localStorage={};global.requestAnimationFrame=()=>{};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=1}addEventListener(){}};global.NOW_=0;global.performance={now:()=>global.NOW_};
const P_=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
const node=()=>({connect(){},disconnect(){},start(){},stop(){},frequency:P_(),gain:P_(),detune:P_(),Q:P_(),pan:P_(),threshold:P_(),ratio:P_(),type:'',setPeriodicWave(){},buffer:null,loop:false});
global.AT_=0;global.AudioContext=class{constructor(){this.state='running';this.sampleRate=8000;this.destination={}}get currentTime(){return global.AT_}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createDynamicsCompressor(){return node()}createPeriodicWave(){return{}}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}};
const ivs=[];global.setInterval=f=>{ivs.push(f)};global.TQ=[];global.setTimeout=(f,ms)=>{TQ.push([global.AT_+(ms||0)/1000,f]);return TQ.length};global.clearTimeout=()=>{};
global.REQ=require;
const test=`;S.ac.name='Tester';S.ac.cp=8;
S.ac.bp=WP.map((_,i)=>i).filter(i=>WP[i].tr>0);S.ac.bpv=1;docL.pointerdown[0]();endIntro();
{ // in a block, so these names never clash with the game's
const tick=n=>{for(let i=0;i<n;i++){AT_+=.016;NOW_+=16;for(const f of ivs)f();for(let q=TQ.length-1;q>=0;q--)if(TQ[q][0]<=AT_){const g=TQ[q][1];TQ.splice(q,1);g()}loop(NOW_)}};
let fails=0,n=0;const ok=(c,m)=>{n++;if(c)console.log('PASS '+m);else{fails++;console.log('FAIL '+m)}};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const FS=REQ('fs'),PATH=REQ('path');const ROOT=PATH.dirname(PATH.resolve(process.argv[2]));
const FX=JSON.parse(FS.readFileSync(PATH.join(ROOT,'tests','fixtures','warehouse-walls.json'),'utf8'));
const near=(a,b,e)=>Math.abs(a-b)<=(e||.11);

// ---------- the map file loads ----------
{const r=cmRead(JSON.stringify(BIMF[1]));ok(r.doc&&!r.errors.length&&!r.warnings.length,'warehouse.json loads with no errors or warnings '+(r.errors||[]).concat(r.warnings||[]).slice(0,3).join('; '));
const L=cmLint(r.doc).filter(p=>(p.lv=='err'||p.lv=='warn')&&!/crafting bench/.test(p.m));ok(!L.length,'nothing in the Problems list '+L.map(p=>p.m).slice(0,2).join('; '));
const D=r.doc;ok(D.w==71&&D.h==57&&D.ground=='lot'&&D.obj.filter(o=>o.veh=='trailer').length==46&&D.obj.filter(o=>o.veh=='hatch').length==11,'the map has the Warehouse\\'s size (71 tiles wide since the dock yard), its 46 trailers and 11 parked cars');
ok(D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh).every(o=>cmOB(o.k))&&['wcont','guardbooth','lotgate','deskpc','fcab3','sinkrow','wc','lockstrip','exit3','firebarrel','btable'].every(k=>D.obj.some(o=>o.k==k))&&!D.obj.some(o=>o.k=='dirsign2'),'every prop is a real kit prop, including the new Warehouse pieces');
ok(D.obj.filter(o=>o.veh=='trailer').every(o=>o.c2=='none')&&cmVeh(D.obj.find(o=>o.veh=='trailer')).st=='none','the trailers are plain, with no stripe (color2 "none")');
ok(!cmDoorBlocks(D).length&&cmDoors(D).length>=10,'no prop stands in any of its '+cmDoors(D).length+' doorways');}
mapId=1;S.mp=1;setGM('f');build();
ok(HS.CM==='builtin-warehouse'&&WW==2272&&WH==1824&&BG.width==WW,'map 1 builds from warehouse.json through the custom-map loader');
ok(MP[1].n=='Warehouse'&&CORD[2]===1&&MUN[1]===1,'map number 1 keeps its name, its campaign slot (third in Hometown) and its survivor boss');

// ---------- walls: the same places as the old map code ----------
// (Dec 12, tools/gen/warehouse-dock-yard.js: the map is 448 px wider on the west; everything east of the road moved 448 px east, so
// the old walls are compared 448 px east too; the guard booth stayed by the gate)
{const D1=cmRead(JSON.stringify(BIMF[1])).doc,WL=cmColl(Object.assign({},D1,{ft:0,obj:D1.obj.filter(q=>!q.veh).map(q=>q.k=='lockstrip'&&q.sh?Object.assign({},q,{sh:Object.assign({},q.sh,{y:q.sh.y+11,h:q.sh.h+9})}):q)}));/* (the locker strips' own boxes are drawn at the feet: slid back to the base) */for(const q of D1.obj)if(q.veh)for(const b of cmFtObjBoxes(q)){if(q.veh=='trailer'&&!q.sh){const e=6,h=b[2]>b[3];/* the 3D trailer's bumper and nose stand 6 px further out than the old box */if(h){b[0]+=e;b[2]-=2*e}else{b[1]+=e;b[3]-=2*e}}if(q.veh=='hatch'){b[1]+=1;b[3]-=2}/* 1 px a side: the car's box is fitted to its model */WL.push(b)}   // (the boxes at the base of things: in play they stand at people's feet, suite feet-collision)
 const W=2272,H=1824,SX=448,ras=(L,e)=>{const A=new Uint8Array(W*H);for(const w of L){const f=w[4]==2?2:1,X0=w[0]-e,Y0=w[1]-e,X1=w[0]+w[2]+e,Y1=w[1]+w[3]+e;
 for(let y=Math.max(0,Math.floor(Y0));y<Math.min(H,Math.ceil(Y1));y++)for(let x=Math.max(0,Math.floor(X0));x<Math.min(W,Math.ceil(X1));x++){const cx=x+.5,cy=y+.5;if(cx<X0||cx>X1||cy<Y0||cy>Y1)continue;const k=y*W+x;if(A[k]!=1)A[k]=f}}return A};
 // the filing cabinets stand against the office wall since the 2.5D pass (Dec 11, tools/gen/warehouse-25d.js): leave their boxes out
 const FC=cmRead(JSON.stringify(BIMF[1])).doc.obj.filter(o=>o.k=='fcab3'),mv=r=>FC.some(o=>Math.abs(r[0]+r[2]/2-o.x)<14&&r[1]+r[3]>683&&r[1]<736);
 const O=FX.walls.map(r=>r[0]>445&&!(r[0]<700&&r[1]<330)?[r[0]+SX,r[1],r[2],r[3],r[4]]:r).filter(r=>!mv(r)),a=ras(O,-.2),b=ras(WL.filter(r=>!mv(r)),-.2),A2=ras(O,.2),B2=ras(WL.filter(r=>!mv(r)),.2);let gone=0,added=0,flag=0;const where=[];
 // the sorting room's glass and the things moved round it for the robot's encounter (Dec 12, tools/gen/warehouse-enclosure.js): the
 // room, the forklift (moved 25 px south) and the box stack by the room's east side
 // the dock yard (new: docked trailers, containers, lamps), the staging stalls and the west lot's two stalls filled
 const EX=[[463+SX,683,842+SX,866],[726+SX,908,854+SX,1036],[836+SX,812,898+SX,868],[445,330,457+SX,1470],[445,1123,930,1470],[445,1470,450+SX,1824],[50,726,300,792],[50,1056,300,1122]];
 // the polish pass (Dec 13, tools/gen/warehouse-polish.js): the washrooms' stalls and doors, the cabinets on the dock wall, the yard
 // trucks, the two containers moved apart; and, each within 26 px: the lamp posts taken away, the lot lights, the props moved out of the lanes
 EX.push([434,29,442,121]);   // the opening between the gate lane and the guard booth's corner (the owner, Dec 21)
 EX.push([1405,925,1665,1123],[905,680,946,1120],[1285,683,1322,714],[690,180,830,320],[1570,520,1762,640]);
 const PT=[[1173,327],[1866,591],[65,1518],[1540,82],[1053,1344],[470,250],[1938,660],[1938,1140],[560,640],[560,1250],[415,836],[1498,632],[1056,505],[1204,652],[1132,440],[1744,661],[1949,1168],[1838,1130],[1956,1290],[2122,1298],[1911,1246],[1812,1264],[2019,1222],[2100,1122],[1891,1348],[1802,1085],[1730,1368],[1730,1304],[248,1775]]
  .concat(cmRead(JSON.stringify(BIMF[1])).doc.obj.filter(o=>/^lotlight/.test(o.k||'')).map(o=>[o.x,o.y]));
 const ex=(x,y)=>EX.some(r=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3])||PT.some(p=>Math.abs(x-p[0])<26&&Math.abs(y-p[1])<26);
 for(let i=0;i<a.length;i++){const x=i%W;if(ex(x,i/W|0))continue;if(a[i]&&!B2[i]){gone++;if(where.length<4)where.push('gap@'+x+','+(i/W|0))}else if(b[i]&&!A2[i]){added++;if(where.length<4)where.push('new@'+x+','+(i/W|0))}else if(a[i]&&b[i]&&a[i]!=b[i]&&A2[i]==a[i]&&B2[i]==b[i])flag++}
 ok(!gone,'no wall or solid thing of the old map is missing (no new gaps) '+where.join(' '));ok(!added,'no new blocks (doorways and lanes stay open) '+where.join(' '));ok(!flag,'fences and the sign post stay see-through, everything else solid')}
{const cell=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)];const D=[[900,680],[900,1120],[460,900],[1340,900],[960,900],[1055,872],[1245,872],[989,928],[1185,928],[1277,928]].map(p=>[p[0]+448,p[1]]);   // (the washrooms' doors at their outer ends since the polish pass)
 ok(D.every(([x,y])=>!cell(x,y)),'the four ways in, the office door and the six office doors are open for zombies')}

// ---------- start, spawning, no-spawn box, menu camera, smoke ----------
ok(near(HS.px,FX.start[0]+448)&&near(HS.py,FX.start[1])&&near(HS.cx,FX.menu[0]+448)&&near(HS.cy,FX.menu[1]),'player start and menu camera as before (448 px east with the building)');
ok(same([HS.nx0,HS.ny0,HS.nx1,HS.ny1],FX.nospawn)&&!HS.CZ&&!NOGO.length,'zombies still come from off-screen, never inside the building (the same no-spawn box)');
{const fb=cmRead(JSON.stringify(BIMF[1])).doc.obj.find(o=>o.k=='firebarrel');ok(SM.length==1&&fb&&near(SM[0].x,fb.x)&&near(SM[0].y,fb.y-12),'the burning barrel\\'s smoke, over the barrel where it stands now')}
{const F=new Int16Array(gw*gh);bfs(F,HS.px,HS.py);let e=0,er=0;for(let i=0;i<gw;i++)for(const j of[0,gh-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}for(let j=0;j<gh;j++)for(const i of[0,gw-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}
 ok(e>400&&er==e,'zombies can walk to the player from every open spot on the map\\'s edges ('+er+' of '+e+')')}

// ---------- playtest: campaign waves with the survivor boss ----------
const A=S.ac;
const RNG=new Set([11,19]);
const play=(w0,w1,lim)=>{const R={spawned:0,reached:0,stuck:0,waves:0,err:'',sk:{}};try{for(let w=w0;w<=w1;w++){if((mode!='play'||!!BRK))nextWave();let t=0;const seen=new Map();
 while((mode=='play'&&!BRK)&&t<lim){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1);t++;for(const z of zs){if(ZT[z.t].sv)continue;if(!seen.has(z)){seen.set(z,t);R.spawned++}
  const dz=Math.hypot(z.x-P.x,z.y-P.y);if(z.hp>0&&(dz<80||dz<400&&RNG.has(z.t))){R.reached++;hurt(z,z.hp+1,0,0)}else if(z.hp>0&&t-seen.get(z)>2400){R.stuck++;const k=z.t+'@'+Math.round(dz)+'('+Math.round(z.x)+','+Math.round(z.y)+')';R.sk[k]=(R.sk[k]||0)+1;hurt(z,z.hp+1,0,0)}}}
 if((mode=='play'&&!BRK)){toSp=0;for(let q=0;q<600&&(mode=='play'&&!BRK);q++){for(const z of zs.slice())if(z.hp>0)hurt(z,z.hp+1,0,0);toSp=0;tick(1)}}R.waves++;if(REQ('process').env.SUBLOG)console.log('WAVE '+w+' ticks '+t+' spawned '+R.spawned+' reached '+R.reached+' stuck '+R.stuck+' '+JSON.stringify(R.sk))}}catch(e){R.err=e.stack||e.message}return R};
A.un=[0,2,3];A.cp=2;A.tut=1;delete A.bm;S.lm='off';setGM('c');mapId=1;S.mp=1;sel=0;start();ok(mapId===1&&HS.CM==='builtin-warehouse','a campaign run starts on the Warehouse');
// the whole campaign (waves 1–19) with WAREHOUSE_FULL=1; by default waves 1–4 and 19
{const FULL=!!REQ('process').env.WAREHOUSE_FULL;let R=play(1,FULL?19:4,5000);if(!FULL){const R1=R;wave=18;zs=[];toSp=0;mode='shop';const R2=play(19,19,5000);R={spawned:R1.spawned+R2.spawned,reached:R1.reached+R2.reached,stuck:R1.stuck+R2.stuck,waves:R1.waves+R2.waves+14,err:R1.err||R2.err,sk:Object.assign(R1.sk,R2.sk)}}
 ok(!R.err&&R.waves==19&&wave==19,'campaign waves '+(FULL?'1–19':'1–4 and 19')+' play through on the Warehouse '+R.err);
 ok(R.spawned>(FULL?700:100)&&R.stuck<=Math.max(2,R.spawned*.01),'zombies reach the player in the warehouse ('+R.reached+' of '+R.spawned+' reached; '+R.stuck+' slow ones '+JSON.stringify(R.sk)+')')}
{if((mode!='play'||!!BRK))nextWave();ok(wave==20&&HS.EN&&HS.EN.ph=='intro'&&!zs.some(q=>ZT[q.t].sv),'wave 20: the robot\\'s introduction at the sorting room first (bosses/encounters.js)');
 for(let f=0;f<1200&&!zs.some(q=>ZT[q.t].sv);f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1)}
 const b=zs.find(q=>ZT[q.t].sv);ok(wave==20&&b&&b.ci==MUN[1],'wave 20: the Warehouse\\'s survivor boss arrives');
 let near_=0;for(let f=0;f<2400&&b&&b.hp>0&&!near_;f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1);if(Math.hypot(b.x-P.x,b.y-P.y)<300&&los(b,P))near_=1}ok(near_,'the boss finds the player (it fights from about 250 px once it can see the player, on the old map too)');
 b.ph=2;hurt(b,1e9,0,0);tick(Math.ceil(6/.016));ok(A.cp==3&&A.un.includes(MUN[1]),'beating the boss keeps campaign progress: the survivor joins and the next map opens')}

// ---------- free play: best wave, leaderboard board, checkpoint ----------
setGM('f');mapId=1;S.mp=1;start();{const R=play(1,3,4000);ok(!R.err&&wave>=3,'a Free Play run plays '+R.err);
 if((mode!='play'||!!BRK))nextWave();const row=olRow();ok(row&&row.map===1&&row.mode=='f','the leaderboard board is still map 1');
 cpSave();let c=null;try{c=JSON.parse(localStorage[CPK])}catch(e){}ok(c&&c.m===1&&c.cm===undefined&&c.w==wave,'checkpoints save as map 1');over(1)}

// ---------- split screen, low memory ----------
{const B={name:'B',xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:8};S.prof=[B];setGM('f');LBY={s:[{inp:'km',ac:A,ci:0,v:0,rdy:1},{inp:0,ac:B,ci:0,v:1,rdy:1}]};mapId=1;let er='';try{startMP();for(let f=0;f<200;f++){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1)}}catch(e){er=e.message}
 ok(!er&&MPn==2&&HS.CM==='builtin-warehouse','split screen plays the Warehouse '+er);over(1);S.prof=[];MPn=0}
{S.lm='on';setGM('f');mapId=1;build();ok(LMX&&BGL&&BG.width<=1&&HS.CM==='builtin-warehouse','low-memory mode keeps a half-size background');S.lm='off';build();ok(!BGL&&BG.width==2272,'back to the full background')}

// ---------- the Map Workshop ----------
{const h=wsBuiltins();ok(h.includes('wsBuiltin(1,1)')&&h.includes('Warehouse'),'the Workshop lists the Warehouse under Built-in maps')}
await wsBuiltin(1,0);{const e=CML.find(q=>q.doc&&q.doc.name=='Warehouse (my copy)'),D=bimDoc(1);ok(e&&e.doc.id!=D.id&&e.doc.obj.length==D.obj.length&&e.doc.walls.length==D.walls.length,'EDIT A COPY / ADD A COPY makes your own copy with every piece')}

// ---------- kit pieces added for it ----------
{const J={format:'zombdash-map',version:3,name:'T',tileSize:32,width:30,height:20,ground:'lot',
 walls:[{x:100,y:197,w:100,h:6,style:'concrete'},{x:252,y:197,w:100,h:6,style:'concrete'},{x:352,y:197,w:108,h:6,style:'concrete'},{x:460,y:197,w:44,h:6,style:'door'},{x:504,y:197,w:60,h:6,style:'concrete'}],
 props:[{kind:'kfridge',x:226,y:230},{kind:'exitsign',x:482,y:215}],vehicles:[{kind:'trailer',x:300,y:400,rot:0,color:'#e8e8e4',color2:'#6a4a9a'},{kind:'hatch',x:600,y:400,rot:90,color:'#2f6fd0'}],
 areas:[{kind:'hazardband',x:200,y:194,w:52,h:6,options:{st:'blocks'}},{kind:'paving',x:600,y:100,w:100,h:60,options:{s:'turf'}}],decals:[{kind:'lotspeck',x:50,y:50,var:.2}],playerStart:{x:300,y:300}};
 const r=cmRead(JSON.stringify(J)),d=r.doc;ok(d&&!r.errors.length&&!r.warnings.length,'the new pieces load: lot terrain, dark lawn, hazard blocks, lot bits, hatchback, trailer stripe '+(r.errors||[]).concat(r.warnings||[]).join('; '));
 const D=cmDoors(d);ok(D.length==2&&D.some(q=>q.hz&&near(q.a,200)&&near(q.b,252))&&D.some(q=>near(q.a,460)&&near(q.b,504)),'doorways are found: a gap between walls and a doorway piece');
 const B=cmDoorBlocks(d);ok(B.length==1&&B[0].o.k=='kfridge','a fridge in front of a gap is reported; an exit light by a door is not');ok(cmLint(d).some(p=>/stands in a doorway/.test(p.m)),'the Problems list says so');
 const out=cmWrite(d);ok(out.vehicles.find(v=>v.kind=='trailer').color2=='#6a4a9a'&&cmVeh(d.obj.find(o=>o.veh=='trailer')).st=='#6a4a9a','a trailer keeps its stripe colour (color2) when saved, and draws with it');
 {const r2=cmRead(JSON.stringify(Object.assign({},J,{vehicles:[{kind:'trailer',x:300,y:400,rot:0,color2:'none'}]})));ok(r2.doc.obj.find(o=>o.veh).c2=='none'&&cmWrite(r2.doc).vehicles[0].color2=='none','"none" (no stripe) loads and saves too')}
 ok(HWV('hatch')&&EDVN.hatch&&CMTI.lot&&EDPN.wcont&&EDPN.dirsign2,'the hatchback, the lot terrain and the new props are in the editor')}
mapId=1;build();ok(HS.CM==='builtin-warehouse','map 1 is still the built-in Warehouse');
// ---------- the 2.5D view (Dec 11, tools/gen/warehouse-25d.js, world/warehouse-pieces.js) ----------
{const D=cmRead(JSON.stringify(BIMF[1])).doc;mapId=1;S.mp=1;setGM('f');start();const V=HS.PV;
 ok(D.pv&&V&&V.R.length==1&&!V.R[0].nv&&V.R[0].flat&&V.R[0].rb,'the Warehouse has the 2.5D view and a flat roof with metal panel siding over the building');
 const st=k=>D.walls.filter(w=>w.s==k).length;ok(st('rollup')==3&&st('sdoor2')==2&&st('sdoor')==5&&st('partition')==4,'roll-up doors in the three big doorways, doors in the others, toilet partitions');
 ok(V.W.filter(w=>w.s=='partition').every(w=>w.H==60)&&V.W.filter(w=>w.s=='fence').every(w=>w.H==58),'partitions and the chain-link fence stand lower than the walls');
 const sv=PVMD;PVMD=D;const flat=D.obj.filter(o=>!o.dc&&!o.fx&&!pvPropOK(o)).map(o=>o.veh||o.k);PVMD=sv;
 ok(!flat.length,'every prop and vehicle on the map stands up in 2.5D '+[...new Set(flat)].join(' '));
 ok(typeof PVVK.trailer=='function'&&typeof PVVK.hatch=='function','the semi trailers and the hatchbacks are 3D models');
 const SD=cmRead(JSON.stringify(BIMF[0])).doc;PVMD=SD;const sch=['shelf','crate','box','wc','deskpc','ochair','hplant','sinkrow'].filter(k=>pvOptOK(PVVP[k].opt));PVMD=sv;
 ok(!sch.length,'the new furniture models are opt-in: Dave\\'s House and the other approved maps keep theirs '+sch.join(' '))}
// ---------- the polish pass (Dec 13, tools/gen/warehouse-polish.js, world/dock-pieces.js) ----------
{const D=cmRead(JSON.stringify(BIMF[1])).doc;mapId=1;S.mp=1;setGM('f');start();const V=HS.PV,K=k=>D.obj.filter(o=>o.k==k),cell=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)];
 // 1 the docks
 const DK=D.walls.filter(w=>w.s=='dock'),SH=D.walls.filter(w=>w.s=='dockshut'),TR=D.obj.filter(o=>o.veh=='trailer'&&o.x>600&&o.x<905&&o.y>650&&o.y<1130);
 ok(DK.length==5&&SH.length==1&&DK.concat(SH).every(w=>w.x==905&&w.w==6&&w.h==40),'six dock doors in the west wall: five open, the empty dock\\'s shut');
 ok(TR.length==5&&TR.every(o=>o.r==180&&Math.abs(o.x+111-904)<1.5&&DK.some(w=>Math.abs(w.y+w.h/2-o.y)<.6)),'the five docked trailers back onto their doors, each on its door\\'s middle');
 {const lab=D.obj.filter(o=>o.dc=='text'&&/^D[1-6]$/.test(o.tx||o.t||'')),mids=DK.concat(SH).map(w=>w.y+w.h/2).sort((a,b)=>a-b);
  ok(K('dockseal').length==6&&K('dockseal').every(o=>mids.some(m=>Math.abs(m-o.y)<.6)),'a dock seal (pads, bumpers, signal light, number) round every door');
  ok(!lab.length||lab.every(o=>mids.some(m=>Math.abs(m-o.y)<.6)),'the bays\\' painted names line up with the doors')}
 {const sv=PVMD;PVMD=D;let n=0,rf=0;const q0=PVPQ;PVPQ=[];try{for(const o of TR){const M=PVVK.trailer(cmVeh(o));if(M&&M.dock)n++}rf=PVPQ.filter(m=>m.v3&&m.v3.ov&&typeof m.v3.ovf=='function').length;
   const lot=D.obj.find(o=>o.veh=='trailer'&&o.x<300),M0=PVVK.trailer(cmVeh(lot));ok(n==5&&rf==0&&M0&&!M0.dock,'a trailer at a dock is the open model (cargo inside, seen through its open doors; its roof stays on); the others stay shut')
   const M1=PVVK.trailer(cmVeh(TR[0]));ok(M1&&M1.zt>=89&&!PVPQ.some(m=>m.v3&&m.v3.ovf),'its roof is on, over the open part too: the cargo shows only through the open doors (owner, Dec 13)')}finally{PVPQ=q0;PVMD=sv}}
 ok(DK.concat(SH).every(w=>cell(w.x+3,w.y+w.h/2))&&TR.every(o=>cell(o.x,o.y)),'the dock doors and the trailers at them stay solid (nobody walks into a trailer)');
 ok(typeof PVWP.dock=='function'&&typeof PVWP.dockshut=='function'&&V.W.filter(w=>w.s=='dock').every(w=>!w.walk&&w.H==100),'the dock doors have their own look in the 2.5D view');
 ok(!K('cvslot3').length&&K('conveyor').some(o=>Math.abs(o.y-758)<1&&DK.some(w=>o.y>w.y&&o.y<w.y+w.h)),'the in-belt runs out through D2\\'s door');
 // 2 the lanes
 const LN=[[336,0,434,1824],[430,436,2272,527],[430,1376,2272,1474],[434,650,905,1130],[1188,366,2212,436],[450,1474,2178,1534],[1920,600,1986,1376]],inLn=o=>LN.some(z=>o.x>=z[0]&&o.x<=z[2]&&o.y>=z[1]&&o.y<=z[3]);
 const loose=D.obj.filter(o=>/^(cone|barrel|firebarrel|tire|pallet|crate|box|can|pbox|lotlight|lotlight4|lamp)$/.test(o.k||'')&&inLn(o));
 ok(!loose.length,'no cone, barrel, tire, pallet, crate or light pole stands in a marked lane, the dock apron, a stall row\\'s apron or the car park\\'s aisle '+loose.map(o=>o.k+'@'+o.x+','+o.y).join(' '));
 {const fb=K('firebarrel')[0],ct=K('wcont').filter(o=>o.y<680&&o.x>1200);ok(fb&&fb.y>527&&fb.y<677&&ct.some(o=>Math.hypot(o.x-fb.x,o.y-14-fb.y)<90),'the burning barrel stands by the containers north of the building, off the road')}
 // 3 the yard trucks
 {const YT=K('yardtruck').sort((a,b)=>a.x-b.x);ok(YT.length==2&&YT.every(o=>o.r==270&&o.x>700&&o.x<850&&o.y>190&&o.y<310)&&YT[1].x-YT[0].x>=48&&YT[1].x-YT[0].x<=70&&YT[0].y==YT[1].y,'two yard trucks side by side in marked spaces east of the grass by the guard shack');
  const sv=PVMD;PVMD=D;const M=PVVP.yardtruck.m({k:'yardtruck',x:0,y:0,a:0,o:{}});PVMD=sv;ok(M&&M.H>60&&M.H<90&&M.L==92,'the yard truck is a 3D model (a short cab-over tractor, lower than a trailer)');
  ok(YT.every(o=>cell(o.x-22,o.y)&&cell(o.x-22,o.y-30)&&cell(o.x-22,o.y+30))&&!cell(YT[0].x-22-40,YT[0].y)&&!cell(YT[1].x-22+40,YT[1].y)&&!cell(760,345),'they are solid; the pavement round them is open')}
 // 4 the containers
 {const g=K('wcont').find(o=>o.c=='#3f8a4a'||(o.y<570&&o.x>1600&&o.x<1660)),yl=K('wcont').find(o=>o.r==90&&o.y<700);ok(g&&yl&&(yl.x+14-15)-(g.x+46)>=36,'the green and yellow containers north-east of the building stand '+(g&&yl?Math.round((yl.x+14-15)-(g.x+46)):'?')+' px apart')}
 // 5 the lights
 {const LL=D.obj.filter(o=>/^lotlight/.test(o.k||''));ok(!K('lamp').length&&LL.length>=12&&LL.length<=16,'the lamp posts are commercial lot lights now ('+LL.length+')');
  const sv=PVMD;PVMD=D;const M=PVVP.lotlight.m({k:'lotlight',x:0,y:0,a:0,o:{}}),M4=PVVP.lotlight4.m({k:'lotlight4',x:0,y:0,a:0,o:{}});PVMD=sv;ok(M&&M.H>=140&&M.tall&&M4&&M4.H>=140,'tall poles with two or four heads, as 3D models');
  const src=cmLightSrc(Object.assign({},D,{lt:{t:'night',a:.8}})).filter(q=>LL.some(o=>Math.hypot(q.x-o.x,q.y-o.y)<40));ok(src.length>=LL.length*2&&src.every(q=>q.r>=200),'each head lights a wide pool (200 px and more) once the map is dark')}
 // 6 the washrooms
 {const PW=D.walls.filter(w=>w.s=='partition'),WC=K('wc');ok(PW.every(w=>w.y==931&&w.y+w.h<=990)&&WC.length==4&&WC.every(o=>o.y<990&&(o.r||0)==0),'the stalls stand against the washrooms\\' north wall, clear of the south wall\\'s lean');
  ok(WC.every(o=>o.x>1411&&o.x<1658&&!(o.x>1529&&o.x<1541))&&PW.every(w=>w.x>1411&&w.x+w.w<1658),'every stall is inside its washroom');
  {const Q=[[1437,928],[1633,928],[1452,1004],[1618,1004],[1479,996],[1591,996]].filter(p=>cell(p[0],p[1]));ok(!Q.length,'the washrooms\\' doors and the stalls\\' fronts are open '+JSON.stringify(Q))}}
 // 7 the roof
 {const r=V.R[0],U=typeof pvFlatUnits=='function'?pvFlatUnits(r):[];ok(r.flat&&!r.nv&&r.f.o.rs=='seam'&&U.length>=20&&U.some(u=>u[0]=='sky')&&U.some(u=>u[0]=='fan')&&U.some(u=>u[0]=='ahu'),'an industrial roof: standing-seam metal with skylights, exhaust fans and air handlers ('+U.length+' units)');
  const sp=[P.x,P.y];P.x=1340;P.y=300;pvFade(V);const far=r.a;P.x=1340;P.y=560;pvFade(V);const mid=r.a;P.x=1340;P.y=900;pvFade(V);const ins=r.a;[P.x,P.y]=sp;
  ok(far==1&&mid>0&&mid<1&&ins==0,'it shows whole from far off, fades as a player comes near and is gone for one inside (far '+far+', near '+mid.toFixed(2)+', inside '+ins+')')}}
console.log('TOTAL fails '+fails+' of '+n);
}
`;
const AF=Object.getPrototypeOf(async function(){}).constructor;
new AF('docL','ivs',code+test)(docL,ivs).catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));console.log('TOTAL fails 1');process.exitCode=1});
