// Main Street (map 15) converted to a map file (src/maps/mainst.json) and redesigned at the owner's request: parking lots behind the
// police station, gas station, fire station, City Hall, the restaurants and urgent care; the park moved to the south-east block; houses
// with more variety all round the edge of town; more detail; and the approved extras: dusk lighting, crosswalks and stop signs at every
// crossing, a movie theater, a bank with a drive-thru, a church with a graveyard, the festival banner and bunting (drawn over people),
// apocalypse mess, power lines / bus stops / school crossing signs, a railroad with a depot, more houses at both ends of town.
// The Mayor's fight (City Hall roof, the cruiser's road graph), reach, campaign, Free Play, split screen, low memory, the Workshop copy.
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
const inR=(o,x0,y0,x1,y1)=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1;
// (Dec 12 overhaul, tools/gen/mainst-overhaul.js: the shop rows stand 12 px back from Main: its sidewalks are 48 wide)
const NB=1164,SB=1404,OX=1884,PW=3488,PH=2848;

// ---------- the map file loads ----------
const D=(()=>{const r=cmRead(JSON.stringify(BIMF[15]));ok(r.doc&&!r.errors.length&&!r.warnings.length,'mainst.json loads with no errors or warnings '+(r.errors||[]).concat(r.warnings||[]).slice(0,3).join('; '));return r.doc})();
{const L=cmLint(D).filter(p=>(p.lv=='err'||p.lv=='warn')&&!/crafting bench/.test(p.m));ok(!L.length,'nothing in the Problems list '+L.map(p=>p.m).slice(0,2).join('; '));
 ok(D.w==109&&D.h==89&&D.ground=='grass_main'&&D.lt&&D.lt.t=='dusk','109×89 tiles on the Main Street lawn, at dusk');
 ok(D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh).every(o=>cmOB(o.k)),'every prop is a real kit prop');
 ok(!cmDoorBlocks(D).length&&cmDoors(D).length>=120,'no prop or vehicle stands in any of its '+cmDoors(D).length+' doorways')}
const K=k=>D.obj.filter(o=>o.k==k),V=k=>D.obj.filter(o=>o.veh==k),A_=k=>D.areas.filter(a=>a.a==k),PA=k=>D.paths.filter(p=>p.p==k),cars=(x0,y0,x1,y1)=>D.obj.filter(o=>o.veh&&inR(o,x0,y0,x1,y1));
// (Dec 13: the three canopies are open flat roofs, drawn over the people and cars under them)
const CAN=t=>(D.feats||[]).find(f=>f.f=='roof'&&f.o&&+f.o.open&&f.o.logo==t);
// ---------- what the owner asked for ----------
ok(V('police').filter(o=>inR(o,372,1752,842,2072)).length>=5&&PA('chain').some(p=>p.x>=372&&p.x<=400&&p.y>1752)&&K('lotgateup').length==1&&!K('lotgate').length,'a fenced police lot behind the station with its cruisers and a gate, its arm up (owner, Dec 21)');
ok(cars(2736,620,3136,1164).length>=4&&CAN('GAS & GO')&&CAN('GAS & GO').o.h>=100,'the gas station: cars parked by its side, the canopy over the pumps (an open roof, raised)');
ok(A_('paving').some(a=>a.o.s=='concrete'&&a.x==1082&&a.y==SB+430)&&cars(1382,1834,1522,2034).length>=2,'the fire station: a rear apron behind drive-through bays, crew parking');
ok(cars(1996,1820,2546,2034).length>=4&&V('limo').length==1&&K('parksign').some(o=>/MAYOR/.test(o.tx))&&V('limo').every(o=>o.x>2020&&o.x<2160&&o.y>1833),'City Hall: a lot behind it, the Mayor\\'s limo in one long bay along the building, his small sign on the grass');
ok(cars(632,620,1782,918).length>=6&&cars(1986,620,2536,914).length>=3&&cars(852,1644,1072,2034).length>=4,'restaurants: the diner lot, the pizza lot, the cafe lot');
ok(cars(2206,572,2536,900).length>=2&&CAN('EMERGENCY')&&V('amb').some(o=>o.y<NB),'urgent care: patient parking and an emergency bay with its ambulance');
{const In=(o,r)=>o.x>r[0]&&o.x<r[2]&&o.y>r[1]&&o.y<r[3],W=[2546,1660,2806,2034],E=[2806,1757,3136,2034],SL=A_('sandlot').find(a=>a.x>2806&&a.y>1757);
 ok(!K('gazebo').length&&!K('wtower').length&&!K('merry').length&&!K('fbooth').length&&!PA('pond').length&&K('swing').some(o=>In(o,E)&&SL&&o.x>SL.x&&o.x<SL.x+SL.w)&&K('slide').some(o=>In(o,E))&&K('bench').filter(o=>In(o,E)).length>=3&&K('trash').some(o=>In(o,E))&&K('foak').concat(K('maple')).filter(o=>In(o,E)).length>=3,'the park (owner, Dec 13): small and open, a sand lot with a swing set and a slide, benches, trees and a trash can; no gazebo, pond, booths, merry-go-round or water tower');
 const lot=A_('paving').filter(a=>a.o.s=='asphalt'),at=(x,y)=>lot.some(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h);
 ok(at(2700,1800)&&at(2556,1900)&&at(2810,1700)&&[2600,2650,2700,2760,2800].every(x=>at(x,1800))&&cars(W[0],W[1],W[2],W[3]).length>=4&&D.paths.filter(p=>p.p=='line'&&p.pts.every(q=>In({x:p.x+q[0],y:p.y+q[1]},[2560,1670,2730,2050]))).length>=10,'the west half is City Hall\\'s lot carried east: stalls, cars, joined to City Hall\\'s lot and to the driveway at the garage\\'s roll-up door');
 const sw=A_('paving').filter(a=>a.o.s=='slabs'),on=(x,y)=>sw.some(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h);
 ok([2850,3000,3130].every(x=>on(x,1773))&&![3200,3300,3450].some(x=>on(x,1773))&&on(2606,1667)&&on(2866,1677),'a sidewalk through the alley behind the corner shop with a branch to its back door, along the park to the lot (it ends with the park: the two houses past it are gone, owner, Dec 21), and along the back of the two shops past their back doors')}
{const M=K('mail'),sid=new Set(D.walls.filter(w=>w.s=='siding').map(w=>w.c)),fen=['picket','woodfence','chain','hedge'].filter(k=>PA(k).length);
 ok(M.length==14&&sid.size>=12&&fen.length==4,M.length+' mailboxes (houses all round but the seven the owner had taken out, Dec 21), '+sid.size+' siding colours, every kind of fence');
 ok(D.walls.some(w=>w.s=='brick'&&w.y<400)&&D.walls.some(w=>w.s=='wood'&&w.y>2220)&&D.walls.some(w=>w.s=='window_b')&&A_('porch').length>=12&&A_('pool').length>=1&&D.walls.filter(w=>w.s=='garage'||w.s=='rollup').length>=4,'houses differ: brick, wood, an abandoned one boarded up, porches, a pool, garages')}
// ---------- the approved extras ----------
ok(A_('roomlight').length>=60&&K('lamp').length>=30&&K('ceilflk').length>=2,'1 lights at dusk: room lights, street lamps, flickering lights');
ok(A_('junction').length==3&&A_('junction').every(a=>a.o.cn&&a.o.cs&&a.o.ce&&a.o.cw)&&K('stopsign').length==8,'2 crosswalks at all three crossings, four-way stops at Elm and Maple');
ok(K('marquee').length==1&&K('tseats').length>=4&&K('popcorn').length,'3 the movie theater: marquee, seats, popcorn');
ok(K('vault').length&&K('dtterm').length==2&&CAN('DRIVE-THRU')&&K('atm').length,'4 the bank: vault, drive-thru lanes, ATM');
ok(K('steeple').length&&K('altar').length&&K('pew').length>=8&&D.obj.filter(o=>/^g_|^cross$/.test(o.k||'')).length>=15&&PA('iron').length,'5 the church: steeple, altar, pews; the graveyard with its iron fence');
ok(K('stbanner').length==2&&PA('bunting').length>=4&&!K('fbooth').length&&K('hay').length>=2&&K('pumpkins').length>=2&&K('scare').length>=2,'6 the festival: banners over Oak Street, bunting across Main and City Hall\\'s plaza, hay, pumpkins, scarecrows (the park\\'s two booths taken out, owner, Dec 13)');
ok(D.obj.filter(o=>o.veh&&o.dmg).length>=8&&D.obj.filter(o=>o.dc=='deadz').length>=8&&PA('sandbags').length>=2&&D.obj.filter(o=>o.fx=='siren').length>=2&&D.walls.some(w=>w.s=='window_x'&&w.y>NB-6&&w.y<NB+3),'7 the mess: wrecks, the dead, sandbags at the police station, sirens, a car through the barber\\'s window');
ok(K('tpole').length>=20&&PA('powerline').length>=3&&K('bstop').length==2&&K('schoolx').length==4,'8 utility poles with power lines, bus stops, school crossing signs');
ok(PA('rails').length&&K('rrxing').length&&K('rrxing2').length&&K('loco').length&&K('boxcar').length==5&&A_('porch').some(a=>a.y>2690),'9 the railroad: tracks, crossing gates, a freight train, the depot platform');
{const CL=[[0,1405,367,2033,'left of the police station'],[0,617,366,926,'by the lumber yard'],[3137,617,3488,1163,'east of the gas station'],[3140,1405,3488,2033,'east of the park']],bad=CL.filter(r=>D.walls.some(w=>w.x<r[2]&&w.x+w.w>r[0]&&w.y<r[3]&&w.y+w.h>r[1])||(D.feats||[]).some(f=>f.f=='roof'&&f.x<r[2]&&f.x+f.w>r[0]&&f.y<r[3]&&f.y+f.h>r[1]));
 ok(!bad.length&&K('mail').filter(o=>o.x<372).length>=3&&K('mail').filter(o=>o.x>3146).length==1,'10 houses at both ends of town, and open grass where seven were taken out (owner, Dec 21) '+bad.map(r=>r[4]).join(', '))}
// ---------- the game builds it ----------
mapId=15;S.mp=15;setGM('f');build();
ok(HS.CM==='builtin-mainst'&&WW==3488&&WH==2848&&BG.width==WW,'map 15 builds from mainst.json through the custom-map loader');
ok(MP[15].n=='Main Street'&&MUN[15]===16,'map number 15 keeps its name and the Mayor');
ok(HS.CH&&HS.CH.rx==2026&&HS.CH.ry==1524&&HS.CH.rw==480&&HS.CH.x==2266,'City Hall\\'s roof is where the Mayor stands');
ok(HS.RG&&HS.RG.N.length>=13&&HS.RG.N.every(p=>p[0]>=0&&p[0]<=WW&&p[1]>=0&&p[1]<=WH),'the cruiser\\'s road graph covers the streets');
// ---------- overhead pieces: power lines, bunting and banners are drawn over people ----------
start();{const C=HS.CX;ok(C&&!C.O.some(q=>q.o.k=='stbanner'||q.o.k=='marquee')&&D.obj.filter(o=>o.k=='stbanner'||o.k=='marquee').every(o=>twTakes(o,D)&&pvPropOK(o)),'the banners are models hung between their poles and the marquee one mounted on the theater (no longer the flat top layer)');
 const T=C.T.filter(it=>it.o.w&&it.f&&it.f.top&&!it.o.a),TL=twLines(PVMD||D);ok(T.length==0&&TL.filter(l=>l.k=='powerline').length==PA('powerline').length&&TL.filter(l=>l.k=='bunting').length==PA('bunting').length,'every power line and bunting string hangs in the 2.5D view (twOver), none in the flat top layer');
 let w=0;const kw=kmWires;kmWires=function(){w++;return kw.apply(this,arguments)};const g=document.createElement('canvas').getContext('2d'),o=D.paths.find(p=>p.p=='powerline');CMGP=1;cmPathDraw(g,o);CMGP=0;const inBG=w;cmPathDraw(g,o);ok(inBG==0&&w==1,'the background gets only their shadow; the editor draws the wires');kmWires=kw}

// ---------- reach ----------
{const F=new Int16Array(gw*gh);bfs(F,HS.px,HS.py);
 const R=(x,y)=>{const i0=Math.floor(x/gs),j0=Math.floor(y/gs);for(let r=0;r<=2;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){const k=j*gw+i;if(k>=0&&k<gw*gh&&!bl[k])return F[k]>=0}return false};
 const rooms={'police lobby':[600,1450],'police offices':[600,1580],'police lot':[600,1900],diner:[760,1100],'diner kitchen':[700,970],books:[1382,1100],'theater lobby':[1560,1150],'theater seats':[1560,1000],hardware:[497,1050],
  pizza:[2090,1100],'urgent care waiting':[2300,1130],'exam room':[2300,990],'ice cream':[2630,1110],'gas mart':[3000,760],cafe:[960,1450],'fire bays':[1232,1600],'fire bunk room':[1450,1780],bank:[1657,1450],'bank teller':[1600,1540],
  'City Hall plaza':[2120,1440],flowers:[2680,1450],'flower shop back':[2680,1600],'post office':[2970,1450],park:[2848,1990],church:[3080,2450],graveyard:[3375,2350],depot:[2100,2650],platform:[2160,2712]};
 const no=Object.keys(rooms).filter(k=>!R(...rooms[k]));ok(!no.length,'every building and place can be reached: '+(no.length?'not '+no.join(', '):'shops, stations, City Hall, park, church, depot'));
 // every room of every house (big enough to stand in): the floor in the middle of it can be reached
 const H_=D.areas.filter(a=>a.a=='floor'&&a.o&&a.o.in!==0&&a.w>=60&&a.h>=60&&(a.y<560||a.y>2220||a.x<372||a.x>3140));let bad=H_.filter(a=>!R(a.x+a.w/2,a.y+a.h/2));
 ok(H_.length>=60&&bad.length<=H_.length*.03,'the rooms of the houses can be reached ('+(H_.length-bad.length)+' of '+H_.length+') '+JSON.stringify(bad.slice(0,4).map(a=>[a.x,a.y])));
 let e=0,er=0;for(let i=0;i<gw;i++)for(const j of[0,gh-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}for(let j=0;j<gh;j++)for(const i of[0,gw-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}ok(e>300&&er>=e*.97,'zombies can walk to the player from the open edges ('+er+' of '+e+')')}

// ---------- playtest: campaign waves with the Mayor ----------
const A=S.ac;
const RNG=new Set([11,19]);
const play=(w0,w1,lim)=>{const R={spawned:0,reached:0,stuck:0,waves:0,err:'',sk:{}};try{for(let w=w0;w<=w1;w++){if((mode!='play'||!!BRK))nextWave();let t=0;const seen=new Map();
 while((mode=='play'&&!BRK)&&t<lim){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1);t++;for(const z of zs){if(ZT[z.t].sv)continue;if(!seen.has(z)){seen.set(z,t);R.spawned++}
  const dz=Math.hypot(z.x-P.x,z.y-P.y);if(z.hp>0&&(dz<80||dz<400&&RNG.has(z.t))){R.reached++;hurt(z,z.hp+1,0,0)}else if(z.hp>0&&t-seen.get(z)>5000){R.stuck++;const k=z.t+'@'+Math.round(dz)+'('+Math.round(z.x)+','+Math.round(z.y)+')';R.sk[k]=(R.sk[k]||0)+1;hurt(z,z.hp+1,0,0)}}}
 if((mode=='play'&&!BRK)){toSp=0;for(let q=0;q<4000&&(mode=='play'&&!BRK);q++){for(const z of zs.slice())if(z.hp>0)hurt(z,z.hp+1,0,0);toSp=0;tick(1)}}R.waves++;if(REQ('process').env.SUBLOG)console.log('WAVE '+w+' ticks '+t+' spawned '+R.spawned+' reached '+R.reached+' stuck '+R.stuck+' '+JSON.stringify(R.sk))}}catch(e){R.err=e.stack||e.message}return R};
A.un=[0,MUN[0],MUN[3],MUN[1],MUN[14]];A.cp=4;A.tut=1;delete A.bm;S.lm='off';setGM('c');mapId=15;S.mp=15;sel=0;start();ok(mapId===15&&HS.CM==='builtin-mainst','a campaign run starts on Main Street');
{const FULL=!!REQ('process').env.MAINST_FULL;let R=play(1,FULL?19:4,5000);if(!FULL){const R1=R;wave=18;zs=[];toSp=0;mode='shop';const R2=play(19,19,5000);R={spawned:R1.spawned+R2.spawned,reached:R1.reached+R2.reached,stuck:R1.stuck+R2.stuck,waves:R1.waves+R2.waves+14,err:R1.err||R2.err,sk:Object.assign(R1.sk,R2.sk)}}
 ok(!R.err&&R.waves==19&&wave==19,'campaign waves '+(FULL?'1–19':'1–4 and 19')+' play through on Main Street '+R.err);
 ok(R.spawned>(FULL?700:100)&&R.stuck<=Math.max(2,R.spawned*.01),'zombies reach the player ('+R.reached+' of '+R.spawned+' reached; '+R.stuck+' slow ones '+JSON.stringify(R.sk)+')')}
{if((mode!='play'||!!BRK))nextWave();const b=zs.find(q=>ZT[q.t].sv);ok(wave==20&&b&&b.ci==16&&b.tk,'wave 20: the Mayor arrives in his cruiser');
 let near_=0;for(let f=0;f<2400&&b&&b.hp>0&&!near_;f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1);if(Math.hypot(b.x-P.x,b.y-P.y)<420)near_=1}ok(near_,'the cruiser finds the player');
 // ---- Phase 5 of the overhaul (Dec 13): the cruiser drives like a car (bosses/cruiser-drive.js) ----
 {const g=crGrid(),G=HS.RG,car={L:96,W:42};ok(g&&g.gw==Math.ceil(WW/CRUZ.c)&&G.rd&&G.rd.length==4&&crHalf(G,5,6)==72&&crHalf(G,2,7)==48&&b.L==96&&b.W==42,'the cruiser\\'s driving grid covers the roads at their own widths (Main 144, Oak 96)');
  let narrow=0,steps=0;for(let a=0;a<G.N.length;a++)for(const bn of G.A[a]){if(bn<a)continue;const A0=G.N[a],B0=G.N[bn],L=Math.hypot(B0[0]-A0[0],B0[1]-A0[1]),hz=A0[1]==B0[1];for(let s=8;s<L;s+=16){const x=A0[0]+(B0[0]-A0[0])*s/L,y=A0[1]+(B0[1]-A0[1])*s/L;let best=0,run=0;
    for(let k=-7;k<=7;k++){const cx=x+(hz?0:k*16),cy=y+(hz?k*16:0),q=Math.floor(cy/16)*g.gw+Math.floor(cx/16);if(cx>=0&&cy>=0&&cx<WW&&cy<WH&&g.C[q]&&g.B[q]<2){run++;best=Math.max(best,run)}else run=0}steps++;if(best<3)narrow++}}
  ok(steps>600&&narrow==0,'a lane with room for the cruiser (three cells of its grid: 48 px for its middle) stays open past every wreck on every road ('+narrow+' narrow places in '+steps+' steps)');
  const wr=D.obj.filter(o=>o.veh).filter(o=>{const e=crRoadPt(G,o.x,o.y);return Math.hypot(e.x-o.x,e.y-o.y)<60});ok(wr.length>=6&&wr.every(o=>g.B[Math.floor(o.y/16)*g.gw+Math.floor(o.x/16)]==2),'the '+wr.length+' wrecks on the roads are marked on the grid');
  const RT=crPath(g,1500,1284,2600,1284,0);ok(RT&&RT.ok&&RT.length>50&&RT.every(q=>!crHit(car,q[0],q[1],0))&&RT.some(q=>q[0]>2180&&q[0]<2320&&q[1]>1296),'the route along Main past the crash by City Hall goes round it by the south lanes');
  const tp=crTurnPlan({x:1300,y:1284,hd:0,L:96,W:42},g,Math.PI),tq=crTurnPlan({x:1884,y:900,hd:Math.PI/2,L:96,W:42},g,-Math.PI/2);ok(tp&&tp.legs.length>=2&&tp.legs.length<=4,'a three-point turn fits on Main Street ('+(tp&&tp.legs.map(l=>(l[0]>0?'F':'R')+l[1]).join(' '))+'); on narrow Oak Street '+(tq?'one fits too':'none does (it backs and fills there)'));
  // the chase: 22 s against a player standing in the road, 22 s against one off the road (on the plaza)
  let bad=0,spin=0,top=0,gone=0;const near=[];for(const sp of[[1100,1284],[2266,1460]]){let mn=1e9;for(let f=0;f<1380&&b.hp>0&&b.tk;f++){P.x=sp[0];P.y=sp[1];P.mx=Math.max(P.mx,999);P.hp=P.mx;P.inv=1;for(const z of zs)if(z!==b&&z.hp>0)z.hp=0;toSp=0;const x0=b.x,y0=b.y,h0=b.hd;tick(1);
    const ds=Math.hypot(b.x-x0,b.y-y0),dh=Math.abs(rgAng(b.hd-h0));gone+=ds;top=Math.max(top,Math.abs(b.sp));if(crHit(b,b.x,b.y,b.hd))bad++;if(dh>ds/CRUZ.rmin+.012)spin++;mn=Math.min(mn,Math.hypot(b.x-sp[0],b.y-sp[1]))}near.push(Math.round(mn))}
  ok(b.cr&&bad==0&&b.cr.us==0,'driving for 44 s it never overlaps a wreck, a pole or a wall and never has to be set free ('+bad+' overlaps, '+(b.cr&&b.cr.us)+' frees, '+(b.cr&&b.cr.hit)+' stops short)');
  ok(spin<40&&(b.cr.tn||0)>=1,'it turns on a turning circle, not on the spot, and turns round with three-point turns ('+spin+' ticks eased round, '+(b.cr.tn||0)+' turn-rounds)');
  ok(near[0]<60&&near[1]<260&&gone>5500&&top<=256&&top>200,'the hunt is the old one: it comes by a player in the road ('+near[0]+' px), patrols the road past one off it ('+near[1]+' px), at the old speeds (top '+Math.round(top)+', '+Math.round(gone)+' px in 44 s)');
  let hp0=0,hitP=0;for(let f=0;f<400&&!hitP&&b.tk;f++){P.x=b.x+Math.cos(b.hd)*(b.L/2+4);P.y=b.y+Math.sin(b.hd)*(b.L/2+4);P.inv=0;hp0=P.hp=P.mx;tick(1);if(P.hp<hp0)hitP=1}ok(hitP,'and it still runs over whoever stands in front of it')}
 b.ph=2;b.tk=0;b.iv=0;hurt(b,1e9,0,0);tick(Math.ceil(6/.016));ok(bBt(A,DIF(),15)&&A.un.includes(16),'beating the Mayor keeps campaign progress: he joins and Main Street counts as beaten')}

// ---------- free play, split screen, low memory, the Workshop ----------
setGM('f');mapId=15;S.mp=15;start();{const R=play(1,2,4000);ok(!R.err&&wave>=2,'a Free Play run plays '+R.err);
 if((mode!='play'||!!BRK))nextWave();const row=olRow();ok(row&&row.map===15&&row.mode=='f','the leaderboard board is still map 15');
 cpSave();let c=null;try{c=JSON.parse(localStorage[CPK])}catch(e){}ok(c&&c.m===15&&c.cm===undefined,'checkpoints save as map 15');over(1)}
{const B={name:'B',xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:8};S.prof=[B];setGM('f');LBY={s:[{inp:'km',ac:A,ci:0,v:0,rdy:1},{inp:0,ac:B,ci:0,v:1,rdy:1}]};mapId=15;let er='';try{startMP();for(let f=0;f<200;f++){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1)}}catch(e){er=e.message}
 ok(!er&&MPn==2&&HS.CM==='builtin-mainst','split screen plays Main Street '+er);over(1);S.prof=[];MPn=0}
{S.lm='on';setGM('f');mapId=15;build();ok(LMX&&BGL&&BG.width<=1&&HS.CM==='builtin-mainst','low-memory mode keeps a half-size background');S.lm='off';build();ok(!BGL&&BG.width==3488,'back to the full background')}
{const h=wsBuiltins();ok(h.includes('wsBuiltin(15,1)')&&h.includes('Main Street'),'the Workshop lists Main Street under Built-in maps')}
await wsBuiltin(15,0);{const e=CML.find(q=>q.doc&&q.doc.name=='Main Street (my copy)'),D2=bimDoc(15);ok(e&&e.doc.obj.length==D2.obj.length&&e.doc.walls.length==D2.walls.length&&e.doc.paths.length==D2.paths.length,'EDIT A COPY makes your own copy with every piece')}

// ---------- the new kit pieces ----------
{const NK=['marquee','tseats','popcorn','vault','dtterm','steeple','altar','stbanner','fbooth','schoolx','rrxing','rrxing2','boxcar','loco','pmeter','airpump','dropbox'];
 const J={format:'zombdash-map',version:3,name:'T',tileSize:32,width:40,height:24,ground:'grass_main',props:NK.map((k,i)=>({kind:k,x:120+(i%6)*200,y:200+Math.floor(i/6)*250})),
  paths:[{kind:'powerline',points:[[100,700],[400,700],[700,720]]},{kind:'bunting',points:[[100,600],[300,640]],options:{h:54}}],playerStart:{x:600,y:740}};
 const r=cmRead(JSON.stringify(J));ok(r.doc&&!r.errors.length&&!r.warnings.length,'the new pieces load: marquee, theater seats, popcorn, vault, drive-thru terminal, steeple, altar, street banner, festival booth, school and railroad crossing signs, freight car, locomotive, parking meter, air pump, mail drop box, power lines, bunting, the lawn '+(r.errors||[]).concat(r.warnings||[]).join('; '));
 ok(NK.every(k=>EDPN[k])&&CMTI.grass_main&&cmPath('powerline')&&cmPath('bunting'),'they are all in the editor');
 ok(OB.stbanner.ov&&OB.marquee.ov&&OB.marquee.dk&&OB.vault.dk,'the street banner and the marquee hang overhead; the marquee and the vault door may sit at doorways');
 ok(typeof mapMainSt=='undefined'&&typeof msHouse=='undefined','the old Main Street map code is gone')}
mapId=15;build();ok(HS.CM==='builtin-mainst','map 15 is still the built-in Main Street');
// ---------- the 2.5D view (Dec 11, tools/gen/mainst-25d.js, world/street-pieces.js) ----------
{const D=cmRead(JSON.stringify(BIMF[15])).doc;setGM('f');mapId=15;S.mp=15;start();const V=HS.PV;
 ok(D.pv&&V&&V.R.length>=30&&V.R.some(r=>!r.nv&&!r.flat)&&V.R.filter(r=>r.flat&&!r.op).length>=16&&V.R.filter(r=>r.op).length==3&&!V.R.some(r=>r.nv),'Main Street has the 2.5D view: shingled roofs on the houses, flat roofs over the shops and stations, three open canopies, none unseen ('+(V?V.R.length:0)+' roofs)');
 ok(D.walls.filter(w=>w.s=='door').length==1&&D.walls.filter(w=>/^sdoor/.test(w.s)).length>=125,'its doorways have open doors (the bank\\'s strong room has its round steel one instead)');
 // ---- Phase 2 of the overhaul (Dec 13): awnings overhead, the bank's awning along its front, door mats, pictures corrected ----
 {tick(3);ok(PVVP.awning&&typeof pvOverDraw=='function'&&D.obj.filter(o=>o.k=='awning').length>=14,'the shop awnings are overhead pieces (drawn over the people and cars under them)');
  const pm=PVMD;PVMD={walls:D.walls};const f1=whWallFace(1657,1400,60,1),f0=whWallFace(1657,1400,60);PVMD=pm;
  ok(f1&&Math.abs(Math.sin(f1.a))<.01&&f0&&Math.abs(Math.sin(f0.a))>.9,'the bank\\'s awning hangs along its front, over the door (it finds the door\\'s wall; without doors it hung sideways off the window wall)');
  ok(D.areas.filter(a=>a.a=='rug').length>=60,'door mats outside the doors facing south, east and west');
  const Kb=pvpKit({x:0,y:0,a:0},0);Kb.box(-20,20,-10,10,0,30,'#888','#666');const bx=Kb.done(30),Kt=pvpKit({x:0,y:0,a:0},0);Kt.rod([0,0,0],[0,0,34],4,'#5a3e24');Kt.box(-24,24,-24,24,28,60,'#3a7d3e','#2f6b34');const tr=Kt.done(60);
  ok(bx.pf&&bx.pf.fl<.2&&tr.pf&&tr.pf.fl>=.6&&tr.pf.hf>30&&tr.pf.rr<.6,'models know how much of them floats (a tree\\'s crown: moved as one when its picture is out of date) or stands (a box)');
  {const gc=V.R.find(r=>r.op&&r.f.o.logo=='GAS & GO'),sx=P.x,sy=P.y,z0=zs.slice();zs.length=0;P.x=gc.F.x0+60;P.y=gc.F.y0+60;pvFade(V);const under=gc.a;P.x=gc.F.x0+60;P.y=gc.F.y1+400;pvFade(V);const far=gc.a;P.x=sx;P.y=sy;for(const z of z0)zs.push(z);pvFade(V);
   ok(gc.he>=110&&gc.ma>0&&gc.ma<=.3&&Math.abs(under-gc.ma)<1e-6&&far==1,'the gas station canopy stands at 110 (over its pillars) and stays faintly there while someone stands under it ('+under+'), whole from afar')}
  const b0=pvBudget();ok(b0>=PVCMS&&b0<=PVCMX,'the time for new pictures a frame grows where the frame has room ('+PVCMS+' to '+PVCMX+' ms)');
  // a stale picture is drawn corrected: no error thrown, the picture kept
  let n=0;const ck={},pt=()=>n++;PVCN.v=0;PVCN.sel.clear();pvCache(ck,X,{x:0,y:900},[0,0,40,60],'a',pt,0,{y1:60,x0:0,x1:40,t:.05,rg:0,sh:true},0);
  pvCache(ck,X,{x:60,y:960},[0,0,40,60],'a',pt,.4,{y1:60,x0:0,x1:40,t:.05,rg:0,sh:true},3);pvCache(ck,X,{x:60,y:960},[0,0,40,60],'a',pt,.4,{y1:60,x0:0,x1:40,t:.05,rg:.04,sh:false},3);
  ok(n==1,'a picture a little out of date is drawn corrected, not painted again')}
 // ---- Phase 3 of the overhaul (Dec 13): real models for the town's pieces, the School's trees, signals, lines from the poles ----
 {ok(!D.obj.some(o=>o.k=='stree'||o.k=='ytree')&&D.obj.filter(o=>o.k=='foak').length>=70&&D.obj.filter(o=>o.k=='foak'&&o.c).length>=20,'the street and yard trees are forest oaks (as the School\\'s), many in fall colours');
  const sv3=PVMD;PVMD=D;const st=['stopsign','streetsign','schoolx','tlight','rrxing','rrxing2','mail','hydrant','flagpole','gazebo','tramp','umb','wtower','scare','wheelb','cross','g_cross','g_obelisk','g_wide','bigang','bstop','bchair'];
  ok(twOn(D)&&Object.keys(TWP).length>=40&&st.every(k=>TWP[k])&&['tpole','stbanner','flower','campring','hay','pumpkins','fbooth','signboard','bench','table','stool','pew'].every(k=>TWP[k]&&PVVP[k]&&PVVP[k].opt===TWN&&pvPropOK({k})),'every standee kind and the flat or boxed town pieces have a real model on Main Street ('+Object.keys(TWP).length+' kinds)');
  PVMD={id:'builtin-school',pv:1,obj:[],walls:[]};ok(!twOn()&&!pvPropOK({k:'tpole'})&&!pvPropOK({k:'flower'})&&!twTakes({k:'stbanner'},PVMD),'other maps keep what they had (the models are Main Street\\'s)');PVMD=D;
  const TLt=D.obj.filter(o=>o.k=='tlight');ok(TLt.length==4&&TLt.map(o=>((o.r||0)+360)%360).sort((a,b)=>a-b).join()=='0,90,180,270'&&TLt.every(o=>Math.abs(o.x-1884)<70&&Math.abs(o.y-1284)<90),'four signals on the corners of Oak and Main, each arm its own way');
  const ss=D.obj.filter(o=>o.k=='stopsign');ok(ss.length==8&&new Set(ss.map(o=>((o.r||0)+360)%360)).size==4,'the stop signs face their traffic');
  const pl=D.obj.filter(o=>o.k=='tpole'),on=pl.filter(o=>twArm(o.x,o.y)),a0=twArm(pl[0].x,pl[0].y);ok(on.length==20&&a0&&Math.abs(a0[0])<.05&&Math.abs(Math.abs(a0[1])-1)<.05,'the poles on a power line turn their crossarm across the wires (20 poles; the four by the banners are plain)');
  ok(D.areas.filter(a=>a.a=='porch').length>=12&&typeof twPorch=='function','the porches get standing railings');PVMD=sv3}
 // ---- Phase 4 of the overhaul (Dec 13): the marquee on the wall, four interiors laid out again, City Hall's plaza ----
 {const inR=(o,x0,y0,x1,y1)=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1,K=(k,x0,y0,x1,y1)=>D.obj.filter(o=>o.k==k&&inR(o,x0,y0,x1,y1));
  ok(TWP.marquee&&D.obj.filter(o=>o.k=='marquee').length==1,'the Roxy\\'s marquee is a model mounted on the theater\\'s wall');
  ok(!K('fbooth',2026,1404,2506,1530).length&&!D.obj.filter(o=>o.k=='fbooth').length&&K('fntn',2146,1410,2386,1500).length==1&&K('bench',2026,1404,2506,1530).length>=4&&K('hay',1990,1404,2560,1530).length==2,'City Hall\\'s front is an open plaza: no food stands, the fountain in its middle, benches, the festival\\'s hay and pumpkins kept (the park\\'s two stands went too, Dec 13)');
  const bs=K('bookshelf',1279,911,1485,1167),wall=o=>o.y<1000||o.x<1300||o.x>1464;ok(bs.length==8&&bs.filter(wall).length==7&&K('checkout',1358,1100,1485,1167).length==1,'the bookstore: seven of its eight shelves against the walls, the till by the door');
  ok(K('counter',629,1007,905,1100).length==1&&K('stool',629,1080,905,1110).length==6&&K('rbooth',629,1100,905,1167).length==3&&K('espresso',629,1007,905,1040).length==1,'the diner: a back bar, the counter, six stools, three window booths');
  ok(K('display',1069,1027,1275,1100).length==1&&K('checkout',1069,1027,1275,1100).length==1&&K('table',1069,1100,1275,1167).length==2&&K('chair',1069,1100,1275,1167).length==4,'the bakery: one service line (pastry case and till), two tables at the window');
  ok(K('counter',1983,1011,2199,1070).length==1&&K('rbooth',1983,1100,2199,1167).length==2&&K('table',1983,1060,2199,1110).length==1&&K('chair',1983,1060,2199,1110).length==2,'the pizzeria: the order counter, two booths, a table for two')}
 // ---- Phase 6 of the overhaul (Dec 13): nothing left flat or stacked; fences stand; the cruiser is a 3D car; turning speed in Game Balance ----
 {const sv6=PVMD;PVMD=D;const kinds=[...new Set(D.obj.filter(o=>!o.veh&&!o.dc&&!o.fx).map(o=>o.k))],flat=kinds.filter(k=>!pvPropOK({k})&&!pvIsTree({k},D)),stack=kinds.filter(k=>!TWP[k]&&!(PVVP[k]&&(!PVVP[k].opt||pvOptOK(PVVP[k].opt)))&&!PVMK.has(k)&&PVPH[k]&&k!='craftbench');   // (the crafting bench draws itself, perspective-bench.js)
  ok(flat.every(k=>k=='ceillight'||k=='ceilflk')&&!stack.length&&Object.keys(TWP).length>=85,'no prop on Main Street is flat or a picture stacked upward: '+Object.keys(TWP).length+' kinds have a real model (left flat: '+flat.join(', ')+', lights with no picture of their own; stacked: '+stack.length+')');
  ok(['altar','column','hbed','kfridge2','kpantry','lockerx','tdesk','tirestack','trophy','vending','opengrave','rbooth','bunk','canoe','merry','steeple','loco','boxcar','pump','doghouse','jack','logpile','tub','jersey','trash','piano','tseats','dumpster'].every(k=>TWP[k]&&pvPropOK({k})),'the stacked pictures and the top views on a box are models now (altar, lockers, beds, the train, the steeple, pumps, barriers...)');
  const FN=(HS.PV&&HS.PV.FN)||[],cnt=k=>FN.filter(f=>f.tw==k).length;ok(cnt('picket')==PA('picket').length&&cnt('chain')==PA('chain').length&&cnt('iron')==PA('iron').length&&cnt('hedge')==PA('hedge').length&&cnt('sandbags')==PA('sandbags').length&&cnt('chain')>=8,'picket, chain-link and iron fences, the hedge and the sandbag lines stand up (the water tower\\'s fence went with it, Dec 13; '+FN.filter(f=>f.tw).length+' runs)');
  ok(typeof crIs3=='function'&&crIs3()&&crModel()&&crModel().draw&&crDraw3(1500,1284,.3,0,1,0,{L:96,W:42,hd:.3})===1,'the cruiser is drawn as a 3D police car in the 2.5D view');
  balInit();ok(BALM.mcT&&BALM.mcT.o===CRUZ&&BALM.mcT.f=='ts'&&BALD.mcT===1&&BALM.mcT.mn==.5&&BALM.mcT.mx==3,'Game Balance → Speed has the cruiser\\'s turning speed (0.5 to 3, 1 by default)');
  ok(D.w==109&&D.h==89,'the map is still 109 by 89 tiles');
  const shops=['MAIN ST DINER','BAKERY','BOOKS','PIZZA','HARDWARE','BARBER','URGENT CARE','ICE CREAM','GAS & GO MART','FLOWERS','POST OFFICE','FIRST BANK','CAFE'],aw=D.obj.filter(o=>o.k=='awning').map(o=>String(o.tx||'').toUpperCase());ok(shops.filter(n=>aw.some(t=>t.indexOf(n)>=0)).length>=11&&D.obj.some(o=>o.k=='marquee')&&HS.CH,'no business was removed: the shop fronts, the Roxy and City Hall are all there ('+aw.length+' awnings)');PVMD=sv6}
 const sv=PVMD;PVMD=D;const left=new Set(['flower','tpole','ceillight','ceilflk','dirtpile','stbanner','flamp','marquee','bucket','campring','opengrave']),flat=D.obj.filter(o=>!o.dc&&!o.fx&&!pvPropOK(o)&&!pvIsTree(o,D)).map(o=>o.veh||o.k).filter(k=>!left.has(k));
 const HD0=cmRead(JSON.stringify(BIMF[18])).doc,HD=Object.assign({},HD0,{id:'somebodys-own-map'});PVMD=HD;const hosp=['flagpole','ivp','candle','stanch','jersey'].filter(k=>PVMOPT[k]?pvOptOK(PVMOPT[k]):PVVP[k]&&pvOptOK(PVVP[k].opt)),pol=whPolice({x:0,y:0,a:0}),mp=pvIsTree({k:'maple'},HD0);PVMD=sv;
 ok(!flat.length,'every prop and vehicle stands up but flowers, litter, poles with their wires, ceiling lights and overhead banners '+[...new Set(flat)].join(' '));
 ok(!hosp.length&&pol===null&&mp,'a map of nobody\\'s section keeps its pieces as they were (opt-in: tested on a copy of Zombville General under another name; the Hospital\\'s maples stand) '+hosp.join(' '))}
console.log('TOTAL fails '+fails+' of '+n);
}
`;
const AF=Object.getPrototypeOf(async function(){}).constructor;
new AF('docL','ivs',code+test)(docL,ivs).catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));console.log('TOTAL fails 1');process.exitCode=1});
