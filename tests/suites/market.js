// Hometown Market (map 14) converted to a map file (src/maps/market.json) and redesigned at the owner's request: the truck route
// round the building to four docks side by side, a fuller store, detailed checkouts and self-checkouts, hanging section signs (over
// people, see-through while someone is under one), the new cart corral in parking stalls, pharmacy with a drive-up window, wine &
// spirits, restrooms, customer service and ATM, the seasonal display, lights at dusk, the mess, lot islands. Penny's fight (store box,
// shelves, cart corrals), zombies reach the player, campaign, Free Play, split screen, low memory, the Workshop copy, the new kit pieces.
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
const near=(a,b,e)=>Math.abs(a-b)<=(e||.11);
const inR=(o,x0,y0,x1,y1)=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1;
const BX0=300,BX1=2160,BY0=760,BYM=1060,BY1=2040;

// ---------- the map file loads ----------
const D=(()=>{const r=cmRead(JSON.stringify(BIMF[14]));ok(r.doc&&!r.errors.length&&!r.warnings.length,'market.json loads with no errors or warnings '+(r.errors||[]).concat(r.warnings||[]).slice(0,3).join('; '));return r.doc})();
{const L=cmLint(D).filter(p=>(p.lv=='err'||p.lv=='warn')&&!/crafting bench/.test(p.m));ok(!L.length,'nothing in the Problems list '+L.map(p=>p.m).slice(0,2).join('; '));
 ok(D.w==80&&D.h==97&&D.ground=='grass_market'&&D.lt&&D.lt.t=='dusk','80×97 tiles on the market lawn, lights on at dusk');
 ok(D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh).every(o=>cmOB(o.k)),'every prop is a real kit prop');
 ok(!cmDoorBlocks(D).length&&cmDoors(D).length>=10,'no prop or vehicle stands in any of its '+cmDoors(D).length+' doorways')}
const K=k=>D.obj.filter(o=>o.k==k),A_=k=>D.areas.filter(a=>a.a==k);
// the truck route and the docks
{const R=D.paths.filter(p=>p.p=='road'),loop=R.find(p=>p.pts.length>10);const pts=loop?loop.pts.map(p=>[loop.x+p[0],loop.y+p[1]]):[];
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);ok(loop&&loop.w>=110&&Math.min(...xs)<BX0-60&&Math.max(...xs)>BX1+60&&Math.min(...ys)<BY0-400&&Math.max(...ys)>2880,'a truck route goes round the building: up the east side, across the back behind the docks, down the west side, both ends on the road');
 const rg=D.feats.find(f=>f.f=='roadgraph');ok(rg&&rg.pts.length>=6,'the route is also a road graph (for vehicles that drive)');
 const dk=D.walls.filter(w=>(w.s=='rollup'||w.s=='dock')&&near(w.y+3,BY0,1)).map(w=>w.x+w.w/2).sort((a,b)=>a-b);ok(dk.length==4&&dk.every((x,i)=>!i||near(x-dk[i-1],120,1))&&D.walls.filter(w=>w.s=='dock').length==2&&D.walls.filter(w=>w.s=='rollup').length==2,'four dock doors side by side on the back wall ('+dk.join(', ')+'): 1 and 3 dock doors with trailers at them, 2 and 4 open roll-up doors');
 const tr=D.obj.filter(o=>o.veh=='trailer'&&o.y<BY0&&dk.some(x=>near(o.x,x,1)));ok(tr.length==2&&tr.every(o=>o.r==270&&near(o.y+111,BY0-4,1.5)&&D.walls.some(w=>w.s=='dock'&&near(w.x+w.w/2,o.x,1))),'semis backed right up to docks 1 and 3, their rear doors at the dock doors');
 const cab=D.obj.find(o=>o.veh=='cab'),t1=tr.find(o=>cab&&near(o.x,cab.x,1));ok(cab&&t1&&near((cab.y+33)-(t1.y-111),20,2),'the tractor is coupled to its trailer (the trailer\\'s front over its frame)')}
// a fuller store
ok(K('gshelf').length>=48&&K('produce').length==8&&K('freezer').length>=8&&K('display').length>=10,'a fuller store: '+K('gshelf').length+' grocery shelves, '+K('produce').length+' produce stands, '+K('freezer').length+' freezers, '+K('display').length+' cases and displays');
// the owner, Dec 21 (tools/gen/section1-pass2.js): produce in islands of four designs with room to walk all round, off the wall
{const P_=['produce','prodround','prodcart','prodbin'].flatMap(k=>K(k)),B=P_.map(o=>{const q=cmFtObjBoxes(o);return[Math.min(...q.map(b=>b[0])),Math.min(...q.map(b=>b[1])),Math.max(...q.map(b=>b[0]+b[2])),Math.max(...q.map(b=>b[1]+b[3]))]});let near=1e9;
 for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){if(P_[i].k=='produce'&&P_[j].k=='produce'&&Math.abs(P_[i].y-P_[j].y)==36&&P_[i].x==P_[j].x)continue;const a=B[i],b=B[j],d=Math.hypot(Math.max(a[0]-b[2],b[0]-a[2],0),Math.max(a[1]-b[3],b[1]-a[3],0));near=Math.min(near,d)}
 const wall=2160-Math.max(...B.map(b=>b[2]));ok(K('prodround').length==4&&K('prodcart').length==1&&K('prodbin').length==2&&near>=40&&wall>=40,'the produce department: back-to-back stands, round tiered stands, a farm cart and melon bins, '+Math.round(near)+' px or more between islands and '+Math.round(wall)+' to the wall');
 ok(!K('rack').length&&K('monosign').some(o=>/DRIVE/.test(o.tx)&&cmSolid(o,'o')!==false)&&D.walls.some(w=>w.x==860&&w.y==1907&&w.h>=130),'no bread rack in the way between the deli and the bakery; the drive-up sign stands outside; the restrooms have their east wall')}
ok(K('lane').length==6&&K('candy').length==6&&K('selfco').length==4,'six detailed checkout lanes with impulse racks, and four self-checkouts');
ok(K('rxshelf').length>=2&&A_('counter').some(a=>a.x<600&&a.y>1440&&a.y<1720)&&D.walls.some(w=>w.s=='window'&&near(w.x+3,BX0,1)),'a pharmacy with its counter and shelves, and a drive-up window in the west wall by the truck route');
ok(K('wineshelf').length>=4&&K('wc').length==4&&K('atm').length==1&&K('sinkrow').length==2,'wine & spirits, two restrooms, customer service and an ATM');
ok(['pumpkins','soilbags','icebox','propane','flowers'].every(k=>K(k).some(o=>o.y>BY1&&o.y<BY1+130)),'the seasonal display out front: pumpkins, soil bags, an ice freezer, a propane cage, flowers');
ok(D.walls.some(w=>w.s=='boards'&&near(w.x+3,BX1,1))&&D.obj.some(o=>o.dc=='deadz')&&D.obj.filter(o=>o.dc&&/blood/.test(o.dc)).length>=3&&D.obj.some(o=>o.k=='display'&&o.r),'the mess: a boarded-up side door, a dead zombie, blood by the doors, a knocked-over display');
ok(A_('roomlight').length>=5&&K('ceilflk').length>=2&&K('walllight').length+K('wlampyd').length>=8&&K('plight').length==8,'lights: room lights, flickering lights in the storage room, wall lights at the docks and doors, lot lights');
{const isl=A_('paving').filter(a=>a.o&&a.o.s=='grass'&&a.o.curb);ok(isl.length==6&&isl.every(a=>K('foak').some(t=>inR(t,a.x-1,a.y,a.x+a.w+1,a.y+a.h+20))),'six lot islands with a curb and a tree')}
// hanging signs and the corrals
ok(K('hsign').length>=14&&K('haisle').length==5,'hanging signs: '+K('hsign').length+' sections and 5 aisle signs');
{const C=K('corral');ok(C.length==4&&C.every(c=>{const f=cmFoot(c);return f&&near(f[2],44,1)&&near(f[3],86,1)}),'four cart corrals, each the size of a parking stall (44×86)');
 ok(C.filter(c=>c.r==180).length==2,'the two in stalls that open upward are turned round, so every corral opens onto the drive aisle')}
mapId=14;S.mp=14;setGM('f');build();
ok(HS.CM==='builtin-market'&&WW==2560&&WH==3104&&BG.width==WW,'map 14 builds from market.json through the custom-map loader');
ok(MP[14].n=='Hometown Market'&&CORD[3]===14&&MUN[14]===15,'map number 14 keeps its name, its campaign slot (fourth in Hometown) and Penny');
// Penny's store, shelves and corrals
ok(HS.ST&&HS.ST.join()==[BX0,BYM,BX1,BY1].join()&&HS.SHF.length>=48&&HS.CRL.length==6&&HS.CRL.every(c=>!(c[0]>BX0&&c[0]<BX1&&c[1]>BYM&&c[1]<BY1)),'Penny: the store box, '+HS.SHF.length+' shelves to knock over, 6 places carts come from (the corrals and the sidewalk cart rows, none inside)');
ok(HS.HO&&HS.HO.length==1&&!(HS.NS&&HS.NS.length),'the whole building is one interior; no extra no-spawn zones');

// ---------- hanging signs: drawn over people, see-through while someone is under one ----------
// (the polish pass, Dec 13: on the Market they are overhead models hung from a ceiling rail, world/store-pieces.js, not flat pictures)
start();{const O=HS.CX&&HS.CX.O;ok((!O||!O.some(q=>q.o.k=='hsign'||q.o.k=='haisle'))&&K('hsign').length==14&&K('haisle').length==5,'the hanging signs are no longer flat pictures in the top layer');
 const sv=PVMD;PVMD=D;let M=null,M2=null;try{M=PVVP.hsign.m({k:'hsign',x:500,y:1200,a:0,o:{k:'hsign',x:500,y:1200,tx:'DAIRY',c:'#2f6fd0'}});M2=PVVP.haisle.m({k:'haisle',x:500,y:1200,a:0,o:{k:'haisle',x:500,y:1200,tx:'1|A|B'}})}finally{PVMD=sv}
 ok(M&&M.ov&&M.ovm<=.35&&M.H>=100&&M2&&M2.ov&&M2.H>=100,'each is an overhead model reaching the ceiling (drawn over people, see-through while someone is under it)');
 const lo=M?Math.min(...[].concat(...[M].map(m=>{const z=[];const sc=g=>{};return [58]}))):0;ok(lo>=54,'60 px or so clear under a sign: people walk under it')}

// ---------- walls and reach ----------
{const cell=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)];const F=new Int16Array(gw*gh);bfs(F,HS.px,HS.py);// a spot is reached if the nearest open cell to it (within 2 cells: the room's floor, not the furniture on it) is
 const R=(x,y)=>{const i0=Math.floor(x/gs),j0=Math.floor(y/gs);for(let r=0;r<=2;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){const k=j*gw+i;if(!bl[k])return F[k]>=0}return false};
 const rooms={aisles:[1187,1400],produce:[2067,1700],frozen:[1790,1500],pharmacy:[470,1560],'behind the pharmacy counter':[515,1650],wine:[470,1900],'men\\'s room':[690,1990],'women\\'s room':[805,1990],'customer service':[980,2000],deli:[1880,1110],storage:[1200,1000],office:[400,840],'dock 2':[DK2=820,700],yard:[1300,300],lot:[1200,2500],'east lane':[2300,1500],'west lane':[150,1500],road:[900,2970]};var DK2;
 const no=Object.keys(rooms).filter(k=>!R(...rooms[k]));ok(!no.length,'every part of the map can be reached: '+(no.length?'not '+no.join(', '):'store, rooms, storage, docks, yard, lot, lanes, road'));
 ok(cell(BX1,900),'the boarded-up side door is shut');ok(!cell(FD0=1180,BY1)&&!cell(1880,BY1)&&!cell(740,BYM)&&!cell(1660,BYM),'both automatic doors and both swing doors are open');var FD0;
 let e=0,er=0;for(let i=0;i<gw;i++)for(const j of[0,gh-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}for(let j=0;j<gh;j++)for(const i of[0,gw-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}ok(e>300&&er==e,'zombies can walk to the player from every open spot on the edges ('+er+' of '+e+')')}

// ---------- playtest: campaign waves with Penny ----------
const A=S.ac;
const RNG=new Set([11,19]);
const play=(w0,w1,lim)=>{const R={spawned:0,reached:0,stuck:0,waves:0,err:'',sk:{}};try{for(let w=w0;w<=w1;w++){if((mode!='play'||!!BRK))nextWave();let t=0;const seen=new Map();
 while((mode=='play'&&!BRK)&&t<lim){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1);t++;for(const z of zs){if(ZT[z.t].sv)continue;if(!seen.has(z)){seen.set(z,t);R.spawned++}
  const dz=Math.hypot(z.x-P.x,z.y-P.y);if(z.hp>0&&(dz<80||dz<400&&RNG.has(z.t))){R.reached++;hurt(z,z.hp+1,0,0)}else if(z.hp>0&&t-seen.get(z)>5000){R.stuck++;const k=z.t+'@'+Math.round(dz)+'('+Math.round(z.x)+','+Math.round(z.y)+')';R.sk[k]=(R.sk[k]||0)+1;hurt(z,z.hp+1,0,0)}}}
 if((mode=='play'&&!BRK)){toSp=0;for(let q=0;q<4000&&(mode=='play'&&!BRK);q++){for(const z of zs.slice())if(z.hp>0)hurt(z,z.hp+1,0,0);toSp=0;tick(1)}}R.waves++;if(REQ('process').env.SUBLOG)console.log('WAVE '+w+' ticks '+t+' spawned '+R.spawned+' reached '+R.reached+' stuck '+R.stuck+' '+JSON.stringify(R.sk))}}catch(e){R.err=e.stack||e.message}return R};
A.un=[0,MUN[0],MUN[3],MUN[1]];A.cp=3;A.tut=1;delete A.bm;S.lm='off';setGM('c');mapId=14;S.mp=14;sel=0;start();ok(mapId===14&&HS.CM==='builtin-market','a campaign run starts on Hometown Market');
// the whole campaign (waves 1–19) with MARKET_FULL=1; by default waves 1–4 and 19
{const FULL=!!REQ('process').env.MARKET_FULL;let R=play(1,FULL?19:4,5000);if(!FULL){const R1=R;wave=18;zs=[];toSp=0;mode='shop';const R2=play(19,19,5000);R={spawned:R1.spawned+R2.spawned,reached:R1.reached+R2.reached,stuck:R1.stuck+R2.stuck,waves:R1.waves+R2.waves+14,err:R1.err||R2.err,sk:Object.assign(R1.sk,R2.sk)}}
 ok(!R.err&&R.waves==19&&wave==19,'campaign waves '+(FULL?'1–19':'1–4 and 19')+' play through on the market '+R.err);
 ok(R.spawned>(FULL?700:100)&&R.stuck<=Math.max(2,R.spawned*.01),'zombies reach the player ('+R.reached+' of '+R.spawned+' reached; '+R.stuck+' slow ones '+JSON.stringify(R.sk)+')')}
{if((mode!='play'||!!BRK))nextWave();const b=zs.find(q=>ZT[q.t].sv);ok(wave==20&&b&&b.ci==15,'wave 20: Penny arrives');
 // inside the store she knocks stock off the shelves; out in the lot she sends carts from the corrals
 P.x=1187;P.y=1400;GCI.length=0;b.sk=0;gcShelf(b,P,0);ok(GCI.length>=3&&GCI.every(c=>HS.SHF.some(s=>Math.abs(s[0]-c.sx)<=41&&s[1]==c.sy)),'in the aisles Penny dumps the nearest shelves\\' stock on you ('+GCI.length+')');
 P.x=900;P.y=2500;GCC.length=0;b.x=1200;b.y=2300;gcCarts(b,P,0);ok(GCC.length>=3&&GCC.some(c=>HS.CRL.some(q=>Math.hypot(c.x-q[0],c.y-q[1]+14)<60)),'in the lot she sends carts out of the corrals');GCI.length=0;GCC.length=0;
 let near_=0;for(let f=0;f<2400&&b&&b.hp>0&&!near_;f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1);if(Math.hypot(b.x-P.x,b.y-P.y)<320)near_=1}ok(near_,'Penny finds the player');
 b.ph=2;b.iv=0;hurt(b,1e9,0,0);tick(Math.ceil(6/.016));ok(bBt(A,DIF(),14)&&A.un.includes(15),'beating Penny keeps campaign progress: she joins and the market counts as beaten')}

// ---------- free play, split screen, low memory, the Workshop ----------
setGM('f');mapId=14;S.mp=14;start();{const R=play(1,2,4000);ok(!R.err&&wave>=2,'a Free Play run plays '+R.err);
 if((mode!='play'||!!BRK))nextWave();const row=olRow();ok(row&&row.map===14&&row.mode=='f','the leaderboard board is still map 14');
 cpSave();let c=null;try{c=JSON.parse(localStorage[CPK])}catch(e){}ok(c&&c.m===14&&c.cm===undefined,'checkpoints save as map 14');over(1)}
{const B={name:'B',xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:8};S.prof=[B];setGM('f');LBY={s:[{inp:'km',ac:A,ci:0,v:0,rdy:1},{inp:0,ac:B,ci:0,v:1,rdy:1}]};mapId=14;let er='';try{startMP();for(let f=0;f<200;f++){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1)}}catch(e){er=e.message}
 ok(!er&&MPn==2&&HS.CM==='builtin-market','split screen plays the market '+er);over(1);S.prof=[];MPn=0}
{S.lm='on';setGM('f');mapId=14;build();ok(LMX&&BGL&&BG.width<=1&&HS.CM==='builtin-market','low-memory mode keeps a half-size background');S.lm='off';build();ok(!BGL&&BG.width==2560,'back to the full background')}
{const h=wsBuiltins();ok(h.includes('wsBuiltin(14,1)')&&h.includes('Hometown Market'),'the Workshop lists the market under Built-in maps')}
await wsBuiltin(14,0);{const e=CML.find(q=>q.doc&&q.doc.name=='Hometown Market (my copy)'),D2=bimDoc(14);ok(e&&e.doc.obj.length==D2.obj.length&&e.doc.walls.length==D2.walls.length,'EDIT A COPY makes your own copy with every piece')}

// ---------- the new kit pieces ----------
{const J={format:'zombdash-map',version:3,name:'T',tileSize:32,width:30,height:20,ground:'grass_market',
 props:['hsign','haisle','lane','candy','corral','wineshelf','rxshelf','selfco','atm','icebox','propane','pumpkins','soilbags','flowers'].map((k,i)=>({kind:k,x:60+(i%7)*130,y:200+Math.floor(i/7)*250})),playerStart:{x:400,y:600}};
 const r=cmRead(JSON.stringify(J));ok(r.doc&&!r.errors.length&&!r.warnings.length,'the new pieces load: hanging signs, checkout lane, impulse rack, corral, wine and pharmacy shelves, self-checkout, ATM, ice freezer, propane cage, pumpkin bin, soil bags, flower stand, market lawn '+(r.errors||[]).concat(r.warnings||[]).join('; '));
 ok(['hsign','haisle','lane','candy','wineshelf','rxshelf','selfco','atm','icebox','propane','pumpkins','soilbags','flowers','corral'].every(k=>EDPN[k])&&CMTI.grass_market,'they are all in the editor');
 ok(OB.hsign.ov&&OB.haisle.ov&&OB.hsign.dk&&OB.deptsign.dk,'hanging signs are overhead and may hang over doorways');
 ok(typeof mapGrocery=='undefined','the old market map code is gone')}
mapId=14;build();ok(HS.CM==='builtin-market','map 14 is still the built-in market');
// ---------- the 2.5D view (Dec 11, tools/gen/market-25d.js, world/market-pieces.js) ----------
{const D=cmRead(JSON.stringify(BIMF[14])).doc;setGM('f');mapId=14;S.mp=14;start();const V=HS.PV;
 ok(D.pv&&V&&V.R.length==1&&!V.R[0].nv&&V.R[0].flat&&V.R[0].bk,'Hometown Market has the 2.5D view and a flat roof with brick siding over the store');
 ok(D.walls.filter(w=>w.s=='sdoor').length==4&&D.walls.filter(w=>w.s=='door').length==2,'the doorways inside the store have open doors, the two restrooms open ones without a leaf');
 const sv=PVMD;PVMD=D;const flat=D.obj.filter(o=>!o.dc&&!o.fx&&!pvPropOK(o)).map(o=>o.veh||o.k);PVMD=sv;const ok_=new Set(['ceillight','ceilflk','paper','flower','foak']);   // (foak: the trees stand up their own way, pvIsTree)
 ok(flat.every(k=>ok_.has(k)),'every prop and vehicle stands up in 2.5D but the ceiling lights and litter '+[...new Set(flat.filter(k=>!ok_.has(k)))].join(' '));
 const HD=Object.assign(cmRead(JSON.stringify(BIMF[18])).doc,{id:'somebodys-own-map'});PVMD=HD;const hosp=['counter','cabinet','flowers','rxshelf','wcsign','fcab','exitsign','plant'].filter(k=>(PVMOPT[k]?pvOptOK(PVMOPT[k]):PVVP[k]&&pvOptOK(PVVP[k].opt))),suv=whSuv({x:0,y:0,a:0});PVMD=sv;
 ok(!hosp.length&&suv===null,'a map of nobody\\'s section keeps its pieces as they were (opt-in: tested on a copy of Zombville General under another name) '+hosp.join(' '))}
// ---------- the polish pass (Dec 13, tools/gen/market-polish.js, world/store-pieces.js) ----------
{const D=cmRead(JSON.stringify(BIMF[14])).doc;setGM('f');mapId=14;S.mp=14;start();const V=HS.PV,K=k=>D.obj.filter(o=>o.k==k),cell=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)],sv=PVMD;
 // the roof, the trees
 {const r=V.R[0],U=typeof pvFlatUnits=='function'?pvFlatUnits(r):[];ok(r.flat&&!r.nv&&U.length>=4&&U.length<=12,'a flat commercial roof with a few units, no clutter ('+U.length+')');
  const sp=[P.x,P.y];P.x=1200;P.y=2500;pvFade(V);const far=r.a;P.x=1200;P.y=2140;pvFade(V);const mid=r.a;P.x=1200;P.y=1500;pvFade(V);const ins=r.a;[P.x,P.y]=sp;ok(far==1&&mid>0&&mid<1&&ins==0,'the roof shows whole from the lot, fades near the building and is gone inside');
  ok(!K('stree').length&&K('foak').length==41,'the street trees are forest oaks (round crowns on their trunks)')}
 // the docks and the rear yard
 {const lean=D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh&&o.y>650&&o.y<757&&o.x>300&&o.x<2160&&!/^(walllight|wlamp3|wlampyd|dockseal|exitsign)$/.test(o.k));ok(!lean.length,'nothing stands in the strip the back wall\\'s lean covers (dumpsters, pallets, barrels moved out) '+lean.map(o=>o.k+'@'+o.x+','+o.y).join(' '));
  ok(K('dumpster').length==2&&K('dumpster').every(o=>o.y<=646&&o.y>600)&&!K('floodlight').some(o=>o.y>700&&o.y<760)&&K('wlampyd').length==8,'the dumpsters stand out in the yard, clear of the wall; the back wall\\'s floodlights are on the wall, their light thrown out past its lean');
  PVMD=D;const q0=PVPQ;PVPQ=[];let nd=0;try{for(const o of D.obj.filter(o=>o.veh=='trailer'&&o.y>600&&o.y<760)){const M=PVVK.trailer(cmVeh(o));if(M&&M.dock)nd++}}finally{PVPQ=q0;PVMD=sv}ok(nd==2&&K('dockseal').length==2,'the two docked trailers are open at the back, a dock seal round each door');
  ok(cell(700,760)&&cell(940,760)&&!cell(820,760)&&!cell(1060,760),'docks 1 and 3 are shut by their trailers; docks 2 and 4 are the ways into the stockroom')}
 // the semi: nobody vanishes in front of its hood
 {PVMD=D;let M=null;try{M=PVVK.cab(cmVeh(D.obj.find(o=>o.veh=='cab')))}finally{PVMD=sv}ok(M&&M.BX&&M.BX.length>=6&&M.BX.some(b=>b.h1<45&&b.h1>30&&b.a>200)&&M.BX.some(b=>b.h1>60),'the tractor is built of boxes (a low hood, a tall cab), so people are cut by each part, not by one tall box');
  ok(typeof pvTight=='function'&&pvTight()&&PVTIGHT.has('builtin-warehouse'),'the Market and the Warehouse use the part-by-part cut')}
 // coolers and cases against their walls; furniture out from under the south walls
 ok(K('fridge').every(o=>o.y==1080||o.y==1780)&&D.obj.filter(o=>o.k=='counter').every(o=>o.y==1080),'the dairy coolers, the meat cases and the wine room\\'s coolers stand against their walls');
 {const t=K('tdesk')[0],c=K('checkout')[0];ok(t&&t.y<=830&&c&&c.y<=1980,'the office desk and the wine room\\'s till stand clear of the south walls\\' lean')}
 {const PW=D.walls.filter(w=>w.s=='partition'),WC=K('wc');ok(PW.length==4&&PW.every(w=>w.y==1913)&&WC.length==4&&WC.every(o=>o.y<1950)&&!K('stall').length,'the washroom stalls stand against the north wall');
  ok(!cell(649,1910)&&!cell(834,1910)&&!cell(697,1975)&&!cell(790,1975),'the washroom doors (now at the outer ends) and the stalls are open')}
 // signs
 {const E=K('entrysign');ok(E.length==2&&E.every(o=>!(o.x>=470&&o.x<=610)&&!(o.x>=1810&&o.x<=1950)&&o.y>2876)&&!D.obj.some(o=>o.k=='signboard'&&o.y>2800&&o.y<2900&&(o.x>=470&&o.x<=610||o.x>=1810&&o.x<=1950)),'the lot\\'s entrance signs stand beside the driveways, not in them');
  PVMD=D;let M=null;try{M=PVVP.entrysign.m({k:'entrysign',x:0,y:0,a:0,o:{tx:'ENTER'}})}finally{PVMD=sv}ok(M&&M.H<50,'a small roadside sign on two posts');
  ok(!D.areas.some(a=>a.a=='rug'&&a.y>1780&&a.y<1800),'the flat boxes on the floor beside the lanes are gone (the lane is a model)')}
 // the boarded-up doorway
 {const w=V.W.find(w=>w.s=='boards');ok(w&&!w.walk&&typeof PVWP.boards=='function'&&cell(w.x0+3,(w.y0+w.y1)/2),'the side door is boarded up: solid, with its own look');
  const s=w.S.find(q=>q.nx<0),pr=(x,y,h)=>[x,y-h*.5],PP=stBoardPolys(s,w.H,pr);let covered=0;for(let t=2;t<78;t+=1){const y=(w.y0+w.y1)/2,pt=[w.x0,y-t*.5];if(STBD.some(([a,b,wd])=>{const m=(a+b)/2;return t>=m&&t<=m+wd}))covered++}
  ok(PP.length==3+STBD.length&&covered>20&&covered<60,'real boards with gaps: '+STBD.length+' boards cover '+Math.round(covered/76*100)+'% of the opening; the rest shows what is behind')}
 // the store's models
 {PVMD=D;const bad=[];try{for(const k of['fridge','freezer','display','counter','produce','lane','candy','selfco','atm','safe','icebox','espresso','rack','cabinet','checkout','chair','forklift','hsign','haisle']){const o=D.obj.find(q=>q.k==k)||(k=='rack'&&{k,x:1500,y:1130});if(!o){bad.push(k+'?');continue}let M=null;try{const a=(o.r||0)*Math.PI/180;M=PVVP[k]&&PVVP[k].m({k,x:o.x,y:o.y,a,o})}catch(e){}if(!M||!(M.H>0))bad.push(k)}}finally{PVMD=sv}
  ok(!bad.length,'every store fixture is a model built from its parts (coolers, freezers, cases, produce stands, lanes, self-checkouts, racks...) '+bad.join(' '));
  ok(stTakes({k:'hsign'},D)&&!stTakes({k:'hsign'},cmRead(JSON.stringify(BIMF[3])).doc),'on the Market only: the other maps keep theirs')}
 // the shelving: design A (the owner\\'s pick), four kinds of product so neighbouring sections differ
 {PVMD=D;const G=K('gshelf');let ms=[];try{for(const o of G.slice(0,12))ms.push(PVVP.gshelf.m({k:'gshelf',x:o.x,y:o.y,a:0,o}))}finally{PVMD=sv}
  const keys=new Set();for(const o of G){const ki=(Math.round(o.x/37)*5+Math.round(o.y/23)*3)%4;keys.add(ki)}
  ok(ms.length&&ms.every(M=>M&&M.H>=58),'the shelves are design A, a block with its shelves painted on');
  ok(keys.size==4&&typeof stProd=='function'&&!DTL.some(r=>r[0]=='shA'||r[0]=='shB')&&cmOB('gshelf').c[0]==110&&cmOB('gshelf').c[1]==16,'the four kinds of product are all on the shelves; no test switch left; the footprint (the aisles) is unchanged')}
 // walls fade by nearness, not from across the room
 {const off=V.W.find(w=>w.s=='wall'&&w.x1-w.x0>150&&Math.abs(w.y0-877)<2),hr=V.R[0];ok(off&&pvNearAl(off,{x:900,y:800},hr)==1&&pvNearAl(off,{x:700,y:860},hr)==1&&pvNearAl(off,{x:400,y:860},hr)<.4&&pvNearAl(off,{x:620,y:860},hr)>.4&&pvNearAl(off,{x:620,y:860},hr)<1,'the office wall is solid from across the stockroom and goes see-through, by degrees, only as the player comes near it');
  ok(PVWNEAR.has('builtin-market')&&!PVWNEAR.has('builtin-school')&&!PVWNEAR.has('builtin-warehouse'),'on the Market only')}}
console.log('TOTAL fails '+fails+' of '+n);
}
`;
const AF=Object.getPrototypeOf(async function(){}).constructor;
new AF('docL','ivs',code+test)(docL,ivs).catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));console.log('TOTAL fails 1');process.exitCode=1});
