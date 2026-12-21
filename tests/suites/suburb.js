// Map 0, Dave's House (src/maps/suburb.json; once the Suburb): it loads, its doors are open, spawns reach the player, the tutorial in
// Dave's house, the survivor boss, campaign progress, Free Play records, split screen, low memory, and the Workshop copy.
const ST={};global.LOG=[];const LOG=global.LOG;
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy(ST,{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)).fill(120)}):k=='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):k=='drawImage'?()=>{LOG.push(['drawImage',t.globalCompositeOperation||'source-over'])}:k=='rotate'?a=>{LOG.push(['rotate',a])}:(k in t&&typeof t[k]!='function')?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true}});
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
const near=(a,b,e)=>Math.abs(a-b)<=(e||.11);

// ---------- the map file loads ----------
{const r=cmRead(JSON.stringify(BIMF[0]));ok(r.doc&&!r.errors.length&&!r.warnings.length,'suburb.json loads with no errors or warnings '+(r.errors||[]).concat(r.warnings||[]).slice(0,3).join('; '));
const L=cmLint(r.doc).filter(p=>p.lv=='err'||p.lv=='warn');ok(!L.length,'nothing in the Problems list (every spawn reaches the player, the bench is reachable) '+L.map(p=>p.m).slice(0,2).join('; '));
const D=r.doc;ok(D.w==115&&D.h==65&&D.name=="Dave's House"&&D.lt&&D.lt.t=='sunset'&&near(D.lt.a,.39),'Dave\\'s House: 115×65 tiles, early sunset light ('+(D.lt&&D.lt.t)+' '+(D.lt&&D.lt.a)+')');
const T=D.obj.filter(o=>o.k=='foak'||o.k=='fpine');ok(T.length>1800&&T.length<2100&&T.every(o=>/^#[0-9a-f]{6}$/i.test(o.c||'')),'the woods, thinned out: '+T.length+' forest trees, every one with a dark canopy colour');
ok(D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh).every(o=>cmOB(o.k)),'every prop is a real kit prop');
ok(['mbed','bed','sofa3','tvs_tv','coffeetable','wardrobe','toilet','tub'].every(k=>D.obj.some(o=>o.k==k&&o.sh&&o.sh.t=='r')),'house furniture is solid only where its outline, drawn in the editor, says (the owner\\'s own build, Dec 2026)');
const B=D.obj.filter(o=>o.k=='craftbench');ok(B.length==1&&B[0].x>759&&B[0].x<935&&B[0].y>780&&B[0].y<905,'one crafting bench, at the back of Dave\\'s garage');
{const V=D.obj.filter(o=>o.veh),r=V.find(v=>v.id=='vn505'),cv=V.find(v=>v.veh=='camper');ok(V.length==4&&!V.some(v=>v.veh=='van')&&r&&r.veh=='sedan'&&r.x>759&&r.x<935&&r.y>905&&r.y<1058,'four vehicles, the red car parked in Dave\\'s garage (the van gone)');
 ok(cv&&cv.x>2870&&cv.x<2990&&cv.y<400&&cv.r==90,'the camper van parked on next door\\'s back drive, its front toward the camera')}}
mapId=0;S.mp=0;setGM('f');build();
ok(HS.CM==='builtin-suburb'&&WW==3680&&WH==2080&&BG.width==WW,'map 0 builds from suburb.json through the custom-map loader');
ok(MP[0].n=="Dave's House"&&CORD[0]===0&&MUN[0]===2,'map number 0 is Dave\\'s House and keeps its campaign slot (first map of Hometown) and its survivor boss');
ok(HS.LT&&HS.LT.t=='sunset'&&cmLtP('sunset')&&HS.LT.L.some(s=>s.rect)&&HS.LT.L.some(s=>s.c=='#78dc78'),'the light: early sunset, Dave\\'s rooms lit, the TV\\'s glow');

// ---------- the houses: doorways open, nothing standing in them ----------
{const cell=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)];
 // Dave's: front door, patio doors, the garage's side door, the hall into the living room, both wing bedrooms, the master bath, the garage door from the living room
 // next door: front door, back door onto the deck, side door, the garage's side door
 // (the side door of next door's garage stays locked until wave 20: Bill's hideout, tests/suites/bill-boss.js)
 const D=[[676,1058],[668,780],[935,872],[600,1020],[476,1058],[556,1058],[450,960],[759,934],[2587,894],[2548,590],[2812,752]];
 ok(D.every(([x,y])=>!cell(x,y)),'every outside door and the doors between rooms are open for zombies '+D.filter(([x,y])=>cell(x,y)).map(p=>p.join(',')).join(' '));ok(cell(3031,567),'... but not the side door of the garage next door (Bill\\'s hideout, shut until wave 20)');
 {const Q=bimDoc(0);ok(!cmDoorBlocks(Q).length&&cmDoors(Q).length>=20,'no prop or piece of furniture stands in any of the '+cmDoors(Q).length+' doorways '+cmDoorBlocks(Q).slice(0,2).map(b=>JSON.stringify(b)).join(' '))}}

// ---------- start, spawns, no-spawn area, menu camera ----------
ok(near(HS.px,680)&&near(HS.py,1000),'the player starts in Dave\\'s living room ('+HS.px+','+HS.py+')');
ok(near(HS.cx,680)&&near(HS.cy,960),'the menu camera looks at the living room (menu view feature)');
ok(HS.nx0==240&&HS.ny0==432&&HS.nx1==1250&&HS.ny1==1492&&!NOGO.length,'the no-spawn box round Dave\\'s yard only stops zombies from off-screen (spawn points still work, bosses may land there)');
ok(HS.CZ&&HS.sp.length==bimDoc(0).spawns.length&&HS.sp.length>=40,'zombie spawn points along the trail, at the edge of the woods and at the west end of the road ('+HS.sp.length+')');
ok(!SM.length,'no smoke (no crash on this map)');
{const F=new Int16Array(gw*gh);bfs(F,HS.px,HS.py);const bad=HS.sp.filter(p=>{const i=Math.floor(p[0]/gs),j=Math.floor(p[1]/gs);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(F[(j+dj)*gw+i+di]>=0)return 0;return 1});
 ok(!bad.length,'zombies can walk to the player from every spawn point ('+bad.length+' cannot '+bad.slice(0,3).map(p=>p.map(Math.round).join(',')).join(' ')+')')}
start();{ZSPN.on='classic';const R0=[];for(let i=0;i<40;i++){const z=spawnZ(0);if(z){R0.push(z);zs.splice(zs.indexOf(z),1)}}ZSPN.on='near';ok(R0.length==40&&R0.every(z=>HS.sp.some(p=>Math.hypot(p[0]-z.x,p[1]-z.y)<21)),'zombies appear at the spawn points')}

// ---------- the woods: nobody walks into them ----------
{const F=bimDoc(0).paths.filter(l=>l.p=='forest'),inF=(x,y)=>F.some(l=>cmPolyIn(cmPathSm(l),x,y));ok(F.length==6&&F.every(l=>l.sol===true),'every stretch of woods is solid ('+F.length+')');
 let n=0,shut=0;for(let y=40;y<WH;y+=97)for(let x=40;x<WW;x+=97){if(![[0,0],[40,0],[-40,0],[0,40],[0,-40]].every(([a,b])=>inF(x+a,y+b)))continue;n++;if(bl[Math.floor(y/gs)*gw+Math.floor(x/gs)])shut++}
 ok(n>100&&shut==n,'zombies can\\'t walk into the woods ('+shut+' of '+n+' spots well inside are shut)');
 const walk=(x,y,k,f)=>{P.x=x;P.y=y;for(const q of zs)q.hp=0;zs=[];for(let i=0;i<f;i++){keys[k]=1;P.hp=P.mx;tick(1)}keys[k]=0;return[P.x,P.y]};
 const a=walk(1250,1000,'d',150),b=walk(700,560,'w',150),c=walk(300,900,'a',150);
 ok(a[0]>1300&&!inF(a[0],a[1])&&!inF(b[0],b[1])&&b[1]<520&&!inF(c[0],c[1]),'walking straight at the woods, the player stops at their edge ('+[a,b,c].map(p=>p.map(Math.round).join(',')).join(' ')+')');
 const T=bimDoc(0).paths.find(l=>l.p=='trail'),G=new Int16Array(gw*gh);bfs(G,HS.px,HS.py);const P_=cmPathSm(T).filter(p=>p[0]>40&&p[0]<WW-40),cut=P_.filter(p=>{const i=Math.floor(p[0]/gs),j=Math.floor((p[1]+12)/gs);return G[j*gw+i]<0&&G[(j+1)*gw+i]<0});
 ok(!cut.length,'the dirt trail stays open all the way along ('+cut.length+' spots cut off '+cut.slice(0,2).map(p=>p.map(Math.round).join(',')).join(' ')+')')}

// ---------- the tutorial and the living room ----------
{const G=tutGeo(),wallAt=(x,y)=>WL.some(w=>w[4]!=2&&x>=w[0]&&x<=w[0]+w[2]&&y>=w[1]&&y<=w[1]+w[3]);
 ok(!wallAt(G.cx,G.y1)&&wallAt(G.cx-28,G.y1)&&wallAt(G.cx+30,G.y1)&&!wallAt(G.kx,G.y0)&&wallAt(G.x0,G.y0+60)&&wallAt(G.x1,G.y0+30)&&G.X.every(b=>!wallAt(b[0]+b[2]/2,b[1]+b[3]/2)),'Dave\\'s house is where the tutorial expects it (front and patio doors at tutGeo, walls beside them, the doors it shuts are doorways)');
 const D=bimDoc(0),inR=o=>o.x>G.x0+220&&o.x<G.x0+380&&o.y>905&&o.y<1060;ok(D.obj.some(o=>o.k=='sofa3'&&o.c=='#6a4a8a'&&inR(o))&&D.obj.some(o=>o.k=='tvs_tv'&&inR(o))&&D.obj.some(o=>o.k=='curtain'&&inR(o))&&D.obj.some(o=>o.k=='flamp'&&inR(o))&&D.obj.some(o=>o.fx=='light'&&o.c=='#78dc78'&&inR(o))&&D.areas.some(a=>a.a=='floor'&&a.o.pt=='plank'&&a.c=='#5a3a24'&&a.x==600),'the living room as on the old Suburb and in the opening video: dark planks, purple couch, TV and its green glow, floor lamp, red curtains');
 ok(D.areas.filter(a=>a.a=='roomlight'&&a.x>=G.x0&&a.x<G.x1).length==9,'every room of Dave\\'s house has its lights on')}
{TUTF=1;setGM('c');mapId=0;S.mp=0;let er='';try{tutStart();tick(60)}catch(e){er=e.message}ok(!er&&TUT&&HS.CM==='builtin-suburb'&&WL.filter(w=>w[4]==2&&(w[2]==64||w[3]==8||w[2]==8)).length>=5,'the tutorial starts in Dave\\'s house and shuts its doors '+er);try{tutEnd&&tutEnd()}catch(e){}TUT=0;TUTF=0}

// ---------- playtest: campaign waves 1–20 with the survivor boss ----------
const A=S.ac;
// spitters and healers keep their distance on purpose: within 400 px they have reached the player
const RNG=new Set([11,19]);
const play=(w0,w1,lim)=>{const R={spawned:0,reached:0,stuck:0,waves:0,err:'',sk:{}};try{for(let w=w0;w<=w1;w++){if((mode!='play'||!!BRK))nextWave();let t=0;const seen=new Map();
 while((mode=='play'&&!BRK)&&t<lim){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1);t++;for(const z of zs){if(ZT[z.t].sv)continue;if(!seen.has(z)){seen.set(z,t);R.spawned++}
  const dz=Math.hypot(z.x-P.x,z.y-P.y);if(z.hp>0&&(dz<80||dz<400&&RNG.has(z.t))){R.reached++;hurt(z,z.hp+1,0,0)}else if(z.hp>0&&t-seen.get(z)>2400){R.stuck++;const k=z.t+'@'+Math.round(Math.hypot(z.x-P.x,z.y-P.y))+'('+Math.round(z.x)+','+Math.round(z.y)+')';R.sk[k]=(R.sk[k]||0)+1;hurt(z,z.hp+1,0,0)}}}
 if((mode=='play'&&!BRK)){toSp=0;for(let q=0;q<600&&(mode=='play'&&!BRK);q++){for(const z of zs.slice())if(z.hp>0)hurt(z,z.hp+1,0,0);toSp=0;tick(1)}}R.waves++;if(REQ('process').env.SUBLOG)console.log('WAVE '+w+' ticks '+t+' spawned '+R.spawned+' reached '+R.reached+' stuck '+R.stuck+' '+JSON.stringify(R.sk)+' mode '+mode+' wave '+wave)}}catch(e){R.err=e.stack||e.message}return R};
A.un=[0];A.cp=0;A.tut=1;delete A.bm;S.lm='off';setGM('c');mapId=0;S.mp=0;sel=0;start();
// the whole campaign (waves 1–19) with SUBURB_FULL=1 (about 8 minutes); by default waves 1–4 and 19 (about a minute)
{const FULL=!!REQ('process').env.SUBURB_FULL;let R=play(1,FULL?19:4,5000);if(!FULL){const R1=R;wave=18;zs=[];toSp=0;mode='shop';const R2=play(19,19,5000);R={spawned:R1.spawned+R2.spawned,reached:R1.reached+R2.reached,stuck:R1.stuck+R2.stuck,waves:R1.waves+R2.waves+14,err:R1.err||R2.err,sk:Object.assign(R1.sk,R2.sk)}}
 ok(!R.err&&R.waves==19&&wave==19,'campaign waves '+(FULL?'1–19':'1–4 and 19')+' play through on Dave\\'s House '+R.err);
 ok(R.spawned>(FULL?700:100)&&R.stuck<=Math.max(2,R.spawned*.01),'zombies reach the player in the house ('+R.reached+' of '+R.spawned+' reached; '+R.stuck+' slow ones '+JSON.stringify(R.sk)+')')}
{if((mode!='play'||!!BRK))nextWave();const b=zs.find(q=>ZT[q.t].sv);ok(wave==20&&b&&b.ci==MUN[0],'wave 20: the map\\'s survivor boss arrives ('+(b&&ZT[b.t].n)+')');
 let near_=0;for(let f=0;f<2400&&b&&b.hp>0&&!near_;f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1);const db=Math.hypot(b.x-P.x,b.y-P.y);if(db<200||los(b,P)&&db<(b.ci==2?BLC.cp+60:SVS[b.ci].pd+100))near_=1}ok(near_,'the boss finds the player in the house: close by, or in sight within his shooting distance (Bill walks out of the garage next door and shoots from cover about '+BLC.cp+' px away; it takes him about 30 s)');
 b.ph=2;hurt(b,1e9,0,0);tick(Math.ceil(6/.016));ok(A.cp==1&&A.un.includes(MUN[0])&&mapOK(3)&&mapOK(1),'beating the boss keeps campaign progress: survivor joins, School and Warehouse open')}

// ---------- free play: best wave, leaderboard board, checkpoint ----------
setGM('f');mapId=0;S.mp=0;start();{const b0=S.best;const R=play(1,3,4000);ok(!R.err&&wave>=3,'a Free Play run plays '+R.err);
 if((mode!='play'||!!BRK))nextWave();const row=olRow();ok(row&&row.map===0&&row.mode=='f','the leaderboard board is still map 0');
 cpSave();let c=null;try{c=JSON.parse(localStorage[CPK])}catch(e){}ok(c&&c.m===0&&c.cm===undefined&&c.w==wave,'checkpoints save as map 0');ok(S.best>=3&&S.best>=b0,'best wave kept');over(1)}

// ---------- split screen, low memory, building twice ----------
{const B={name:'B',xp:0,lv:1,sp:0,sk:{},pts:0,un:[0],cp:0};S.prof=[B];setGM('f');LBY={s:[{inp:'km',ac:A,ci:0,v:0,rdy:1},{inp:0,ac:B,ci:0,v:1,rdy:1}]};mapId=0;let er='';try{startMP();for(let f=0;f<200;f++){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1)}}catch(e){er=e.message}
 ok(!er&&MPn==2&&HS.CM==='builtin-suburb'&&PL.every(p=>Math.hypot(p.x-HS.px,p.y-HS.py)<120),'split screen plays Dave\\'s House '+er);over(1);S.prof=[];MPn=0}
{S.lm='on';setGM('f');mapId=0;build();ok(LMX&&BGL&&BG.width<=1,'low-memory mode keeps a half-size background');build();build();
 {const sp=subSpr(0,20,.5),own=document.createElement('canvas');sp.width=sp.width||44;own.width=50;const keep=HS.VH;HS.VH=[{cv:sp,sh:1},{cv:own}];bgFree();ok(sp.width>0&&own.width==0,'building the next map frees walk-behind pictures but keeps the shared tree pictures (sh: 1)');HS.VH=keep}
 ok(bimDoc(0).obj.filter(o=>o.k=='foak'||o.k=='fpine').every(o=>OB[o.k].c[0]==12&&OB[o.k].cf==2),'forest trees: 12 px see-through trunks');S.lm='off';build();ok(!BGL&&BG.width==3680,'back to the full background')}

// ---------- the 2.5D view and the concrete (the owner's mock-up, made the map, Nov 2026) ----------
{setGM('f');mapId=0;build();const D=bimDoc(0),V=HS.PV,F=t=>D.feats.filter(f=>f.f==t),SL=D.paths.filter(p=>p.p=='slab');
 ok(D.pv==1&&V&&V.R.length==3&&V.CH.length==1,'2.5D view on: three roofs (Dave\\'s, next door, its garage) and Dave\\'s chimney');
 // the furniture and cars stand up (perspective-props.js); the deck umbrellas are gone; the TVs and kitchen tables stand against walls
 {const PP=V.PP||[],RZ=D.obj.filter(o=>pvPropOK(o)),fo=id=>{const o=D.obj.find(q=>q.id==id);return cmFoot(o)};
  ok(PP.length==RZ.length&&PP.filter(m=>m.tv).length==2&&PP.filter(m=>(m.hb||m.v3)&&D.obj.some(o=>o.veh&&o.x==m.cx&&o.y==m.cy)).length==4,'every piece of furniture, both TVs and the four cars stand up in the 2.5D view ('+PP.length+' of '+RZ.length+')');
  ok(['sofa3','kfridge','ktable','chair','tvs_tv','wardrobe'].every(k=>pvPropOK({k}))&&['sedan','van','pickup','camper'].every(k=>pvPropOK({veh:k}))&&!['bush','foak','lantern','corn_r'].some(k=>pvPropOK({k})),'... only furniture, appliances and cars: not bushes, trees, lanterns or corn (umbrellas and trampolines stand as pictures since Dec 11: world/street-pieces.js)');
  ok(PP.every(m=>!m.tv||m.BX.length==3&&m.BX[2].h1>m.BX[0].h1)&&same(PP.find(m=>m.tv&&m.cx<1000).fn,[-1,0])&&same(PP.find(m=>m.tv&&m.cx>2000).fn,[0,1]),'each TV: a low cabinet, a stand and a thin screen standing on it; Dave\\'s faces the sofa (west), next door\\'s faces the room (south)');
  ok(!D.obj.some(o=>o.k=='umb'),'no umbrellas on the decks');
  const t1=fo('pn420'),t2=fo('pn643');ok(t1&&t1[0]+t1[2]>=752&&t1[0]+t1[2]<=756&&t2&&t2[1]>=593&&t2[1]<=595,'both TV cabinets stand against the wall behind them');
  const k1=fo('pn413'),k2=fo('pn655');ok(k1&&k1[0]+k1[2]>=748&&k1[1]<810&&k2&&k2[1]+k2[3]>=855,'both kitchen tables are pushed into a corner (Dave\\'s in the north-east corner, the fridge below it; next door\\'s against the south wall)');
  // the ways through the kitchens and the living rooms cross no furniture
  const FT=D.obj.filter(o=>!o.veh&&PVPH[o.k]||o.k=='tvs_tv').map(o=>cmFoot(o)).filter(Boolean);
  const clear=(ax,ay,bx,by,m)=>{for(let t=0;t<=1;t+=.02){const x=ax+(bx-ax)*t,y=ay+(by-ay)*t;if(FT.some(f=>x>f[0]-m&&x<f[0]+f[2]+m&&y>f[1]-m&&y<f[1]+f[3]+m))return false}return true};
  {const M=cmWalk(D,cmColl(D)),f=(x,y)=>M.F[M.at(x,y)];ok(f(668,800)>=0&&f(668,800)<=24&&f(676,1036)>=0&&f(676,1036)<=8,'Dave\\'s: from the front door through the living room and the kitchen to the deck door, a way round the furniture ('+f(676,1036)+', '+f(668,800)+' steps of 16 px from the start)')}
  ok(clear(2805,752,2665,752,12)&&clear(2665,752,2600,850,12),'next door: from the kitchen\\'s side door past the island and the table into the living room, nothing in the way')}
 const Rd=F('roof').find(f=>f.x==377);ok(Rd&&Rd.o.cut=='br'&&V.R[0].faces.length==6&&V.R[0].HP.some(h=>h[2])&&V.R[1].faces.length==4&&V.R[2].faces.length==4,'Dave\\'s roof is one L (six faces, a valley where the wing meets the house); next door\\'s are hip roofs');
 ok(V.W.length==D.walls.length&&V.W.find(w=>w.s=='lowstone').H<40&&V.W.find(w=>w.s=='wall').H==100,'every wall stands up (the patio\\'s stone walls low)');
 // (Nov 30) the owner's tilted mock-up, made the game: a tilted camera, see-through walls, 3D furniture, open French doors, the bench against the wall, the fence
 ok(PVK==480,'the camera is tilted: things rise away from a point 480 px below the middle of the screen');
 {const W=id=>D.walls.find(w=>w.id==id);ok(['wn327','wn329','wn331','wn333'].every(id=>W(id).s=='wall')&&W('wn328').s=='french'&&CMWI.french&&CMWI.french.walk,'Dave\\'s kitchen: French doors in the deck doorway (the glass panels beside it are wall now), the garage\\'s back windows walled up');
  const f=V.FD;ok(f.length==1&&f[0].hz&&f[0].sd==1&&near(f[0].pl,784.2,.01)&&same(f[0].lv,[[642,616],[694,720]]),'... the two doors fold right back flat against the kitchen side of the wall, one each side of the doorway');
  {const bk=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)]==1;ok(!bk(668,780)&&bk(630,780),'... people walk through the doorway; the wall beside it is solid')}}
 ok(V.W.every(w=>w.S.every(s=>{if(Math.hypot(s.bx-s.ax,s.by-s.ay)>Math.min(w.x1-w.x0,w.y1-w.y0)+.01)return true;const mx=(s.ax+s.bx)/2+s.nx*.6,my=(s.ay+s.by)/2+s.ny*.6;return !V.W.some(o=>o!==w&&!o.walk&&mx>o.x0-.01&&mx<o.x1+.01&&my>o.y0-.01&&my<o.y1+.01)})),'no end face of a wall is drawn where it is hidden inside another wall (where pieces meet)');
 {const w=V.W.find(w=>w.w.id=='wn327');ok(w&&w.S.some(s=>s.nx>0),'... a doorway\\'s side (the wall beside the French doors) still shows')}
 {const w=V.W.find(w=>w.w.id=='wn326');ok(w&&w.S.some(s=>s.ny>0&&s.bx-s.ax==40),'... and so does the kitchen\\'s back wall where the bedroom wall butts into its middle (no deck showing through)')}
 // (walls ease to their see-through level since Dec 12: these checks take it at once, PVWF.t 0; the easing is checked after them)
 PVWF.t=0;{const PL0=PL,m0=mode;PL=[P];mode='play';P.x=668;P.y=820;P.dead=0;drawW();const A=id=>V.W.find(w=>w.w.id==id).al;
  ok(A('wn330')==1&&A('wn341')==.32&&V.W.filter(w=>/^low/.test(w.s)).every(w=>w.al==1),'in Dave\\'s kitchen, the walls south of the player (the garage doors\\' wall) are see-through, the kitchen\\'s back wall and the low walls are not');
  P.x=2600;P.y=740;drawW();ok(A('wn341')==1,'... far from them, solid again');P.x=668;P.y=740;drawW();{const T=V.W.filter(w=>w.al<1);ok(T.length&&T.every(w=>pvNorthWall(w)&&w.y0==777)&&A('wn330')==PVSEE&&A('wn341')==1,'... out on the deck, just behind the house: only the house\\'s north wall (that whole stretch, Dec 9) goes see-through, so they are not hidden behind it (the owner, Dec 2)')}
  P.x=668;P.y=560;drawW();ok(V.W.every(w=>w.al==1),'... further out in the yard, every wall is solid');
  ok(!pvNorthWall(V.W.find(w=>w.w.id=='wn351'))&&!pvNorthWall(V.W.find(w=>w.w.id=='wn341'))&&pvNorthWall(V.W.find(w=>w.w.id=='wn330')),'the north walls: along the top of the house\\'s roof, not its sides or its south wall');
  // a zombie behind a wall is hidden by it: the walls in front of it are drawn again over it (pvOcclude)
  {const f0=pvFace_,zs0=zs;let L=[];pvFace_=(g,f,...a)=>{L.push(f.w.w.id);return f0(g,f,...a)};P.x=720;P.y=880;zs=[];drawW();const n0=L.length;L=[];const z=mk(0,745,762);z.fz=1e9;zs=[z];drawW();const L1=L;L=[];z.x=745;z.y=850;drawW();const L2=L;pvFace_=f0;zs=zs0;
   const o1=L1.slice(n0),o2=L2.slice(n0);ok(o1.includes('wn330')&&!o2.includes('wn330'),'a zombie on the deck behind the kitchen\\'s back wall is hidden by it (the wall drawn again over it); one in the kitchen in front of that wall is not')}P.x=2600;P.y=740;drawW();ok(V.W.filter(w=>w.al<1).every(w=>w.rf===V.R[1]),'... inside next door, only next door\\'s walls go see-through');PL=PL0;mode=m0}
 // the easing (Dec 12): back in the kitchen after next door, a wall that goes see-through gets there over a few frames, not at once
 {const PL0=PL,m0=mode,nw=PVNEW.has(HS.CM);PVNEW.add(HS.CM);PL=[P];mode='play';P.dead=0;PVWF.t=0;P.x=668;P.y=820;drawW();const w=V.W.find(w=>w.al<.5&&w.rf===V.R[0]);PVWF.t=.09;P.x=2600;P.y=740;V._ft=performance.now()-1000;drawW();P.x=668;P.y=820;V._ft=performance.now()-16;drawW();const a1=w.al;
  V._ft=performance.now()-400;drawW();const a2=w.al;PL=PL0;mode=m0;if(!nw)PVNEW.delete(HS.CM);ok(a1>a2+.2&&a1<1&&near(a2,w.al,.02)&&a2<.5,'on the newer-drawing maps (PVNEW) walls ease to their see-through level over a few frames (one frame: '+a1.toFixed(2)+', later: '+a2.toFixed(2)+')')}
 {const m={mdl:1,o:{k:'dress_s',x:700,y:790,r:0},P:[pvBox(-10,-20,10,-6,0,30,{})],cx:700,cy:790,ox:700,oy:790};pvModelPlace(m);pvModelFit(m,[{x0:690,y0:777,x1:710,y1:783,s:'wall'}]);
  ok(m.dd==13&&m.oy==803&&m.fp[0][1]==783,'a piece poking into a wall slides out along its front until its back is against the wall');
  const r={mdl:1,o:{k:'dress_s',x:700,y:790,r:90},P:[pvBox(-10,-20,10,-6,0,30,{})],cx:700,cy:790,ox:700,oy:790};pvModelPlace(r);ok(r.fp[0][0]==706&&r.fp[0][2]==720&&r.fy>0,'... turned a quarter, its back is to the east (front to the west)')}
 {let n=0;const ck={},pt=()=>n++;PVCN.n=5;PVCN.v=0;pvCache(ck,X,{x:0,y:0},[0,0,10,10],'a',pt);pvCache(ck,X,{x:5,y:5},[0,0,10,10],'a',pt);const a=n;pvCache(ck,X,{x:20,y:0},[0,0,10,10],'a',pt);const b=n;pvCache(ck,X,{x:20,y:0},[0,0,10,10],'b',pt);
  ok(a==1&&b==2&&n==3,'each standing piece is painted once and reused until the camera moves '+PVCT+' px or what it shows changes (the game ran slow)')}
 // Dec 11 (the School stuttered): pieces handed their error in px are painted again only when picked (the worst first, pvAfter) or
 // past PVCJ; never as a burst; the shear probe answers once
 {let n=0;const ck={},pt=()=>n++;PVCN.v=0;PVCN.sel.clear();pvCache(ck,X,{x:0,y:0},[0,0,10,10],'a',pt,0,0,0);pvCache(ck,X,{x:30,y:0},[0,0,10,10],'a',pt,1.5,0,1.5);const a=n;
  PVCN.sel.add(ck);pvCache(ck,X,{x:30,y:0},[0,0,10,10],'a',pt,1.5,0,1.5);const b=n;PVCN.sel.clear();pvCache(ck,X,{x:400,y:0},[0,0,10,10],'a',pt,PVCJ,0,9);const c=n;pvCache(ck,X,{x:400,y:0},[0,0,10,10],'z',pt,0,0,0);
  ok(a==1&&b==2&&c==3&&n==4&&typeof pvShearOK()=='boolean'&&pvItH({ck:{v3:{H:64}}})==64&&pvItH({ck:{mdl:1,P:[{h1:30},{h1:44}]}})==44,'a piece off by its error is painted again only when its turn comes (the worst first), after a jump, or when what it shows changes; heights from the model')}
 // the cars as 3D models (perspective-vehicles.js; the owner's mock-ups, Dec 2026)
 {const M=(V.PP||[]).filter(m=>m.v3),cv=M.find(m=>m.cx==2935&&m.cy==300);ok(M.length==4&&cv&&cv.v3.L==100&&cv.v3.W==46&&M.every(m=>m.fp&&m.fy>=m.my&&typeof m.v3.draw=='function'),'Dave\\'s two sedans, next door\\'s pickup and the camper van are 3D models drawn among the furniture');
  ok(HWV('camper')&&HWV('camper')[0]==100&&EDVN.camper&&PVVK.camper&&PVVK.sedan&&PVVK.pickup&&!PVVK.taxi,'the camper van is a vehicle kind (sized, named in the editor); sedans, pickups and campers are models, taxis still stack up (vans, SUVs, police cars and the rest: world/market-pieces.js, street-pieces.js, Dec 11)');
  let thrown=null;try{for(const m of M)m.v3.draw(X,{x:m.cx+300,y:m.cy+200},PVZ,(x,y,h)=>{const k=1/(1-h/PVZ);return[m.cx+300+(x-m.cx-300)*k,m.cy+200+(y-m.cy-200)*k]});hwDraw(X,cmVeh({veh:'camper',x:0,y:0,r:90}))}catch(e){thrown=e}ok(!thrown,'each model draws from any side, and the flat camper draws (editor and flat maps) '+(thrown||''));
  const v=pvvCar(cmVeh({veh:'sedan',x:0,y:0,r:0,c:'#c8302a'}));ok(v.L==80&&v.W==36&&v.H<40,'a sedan model is its vehicle\\'s size, under 40 px tall')}
 {const m=(V.PP||[]).find(m=>m.mdl&&m.o&&m.o.k=='grill'),B=m&&m.P||[];ok(PVMK.has('grill')&&B.length==7&&B.filter(b=>b.h0==0&&b.h1==14).length==4&&Math.max(...B.map(b=>b.h1))==28,'the grill stands up: four legs, the bowl, the lid and its handle on top (it lay on its side: the owner, Dec 2)')}
 ok(['kfridge','dress_s','nstand','toilet','shower','sofa3','mbed','ktable','chair','gbench','kc_sink'].every(k=>PVMK.has(k))&&!PVMK.has('tvs_tv')&&!PVMK.has('hplant'),'fridges, dressers, nightstands, counters, toilets, showers, sofas, beds, tables, chairs and workbenches are 3D pieces');
 {const b=D.obj.find(o=>o.k=='craftbench');ok(b.x==847&&b.y==807&&HS.BNP&&HS.BNP[0][1]-24==783,'the bench stands with its back against the garage\\'s back wall (front edge 24 px out)')}
 {const c=D.obj.find(o=>o.id=='pn644'),s=D.obj.find(o=>o.id=='pn645'),bc=cmObjBoxes(c),bs=cmObjBoxes(s);ok(c.y<s.y&&bc.length&&bs.length&&bc.every(a=>bs.every(b=>a[1]+a[3]<=b[1])),'next door: the coffee table sits clear of the sofa (between it and the TV)')}
 {const F=V.FN;ok(F.length==1&&F[0].posts.length>90&&F[0].bb[1]>1670,'the wood rail fence by the cornfield stands up: posts every 40 px ('+(F[0]&&F[0].posts.length)+')')}
 {const w=V.W.find(w=>w.x0==377&&w.y0==880),o=w.S.find(s=>s.nx<0),i=w.S.find(s=>s.nx>0);ok(o.out&&o.col=='#d6c6a4'&&!i.out,'Dave\\'s west wall: cream siding outside, paint inside')}
 ok(V.T.length==D.obj.filter(o=>['foak','fpine','oak','oak_b'].includes(o.k)).length&&V.T.filter(t=>t.fr).length>1800,'every tree leans ('+V.T.length+'), the forest ones over a shaded copy');
 // the roofs lift for players: inside Dave's house his is gone and next door's stays; far off, all are on; the room lights under a roof show only as it lifts
 const PL0=PL;PL=[P];P.x=680;P.y=960;pvFade(V);ok(V.R[0].a==0&&V.R[1].a==1&&V.R[2].a==1,'inside Dave\\'s house his roof is lifted, next door\\'s stays on');
 ok(V.LT.length>=9&&V.LT.filter(q=>q.r==V.R[0]).every(q=>q.q.i==q.i),'Dave\\'s room lights shine with his roof lifted');P.x=1700;P.y=400;pvFade(V);ok(V.R.every(r=>r.a==1)&&V.LT.every(q=>q.q.i==0),'out on the trail every roof is on and the room lights under them are hidden');
 P.x=V.R[0].F.x1+100;P.y=900;pvFade(V);ok(V.R[0].a>0&&V.R[0].a<1,'walking up to the house, its roof fades');PL=PL0;
 let er='';try{P.x=900;P.y=1200;drawW();mode='menu';drawW();mode='play'}catch(e){er=e.message}ok(!er,'the view draws in play and behind the menus '+er);
 ok(cmPath('slab')&&cmPath('slab').closed&&cmPath('slab').pri<cmPath('flowerbed').pri&&cmPath('slab').pri<cmPath('road').pri,'concrete slabs: a closed shape under flower beds and roads');
 ok(SL.length==5&&!D.paths.some(p=>p.p=='walk')&&!D.areas.some(a=>a.id=='an429'),'both driveways and the front walk are concrete slabs (the old walks and paving gone)');
 const pt=(id,x,y)=>cmPolyIn(cmPathSm(D.paths.find(p=>p.id==id)),x,y);
 ok(pt('lnslab1',700,1300)&&pt('lnslab2',913,1450)&&pt('lnslab3',2700,1500)&&pt('lnslab3',2928,60)&&pt('lnslab4',2587,930)&&!pt('lnslab3',2300,1300),'Dave\\'s grid, his drive to the road, next door\\'s pad and drives, the front walk; lawn beside next door\\'s drive');
 ok(D.obj.find(o=>o.id=='vn505').y==967&&D.obj.find(o=>o.id=='vn505').x==895&&D.walls.filter(w=>w.x>=3028&&w.x<=3192&&w.y>=459&&w.y<=641).length==14&&D.obj.find(o=>o.id=='vn696').x==3082,'the red car in Dave\\'s garage; next door\\'s garage moved east with its pickup');
 {const t=D.paths.find(p=>p.id=='ln308'),e=cmPathRaw(t).pop();ok(e[1]>400&&pt('lnslab3',e[0],e[1])&&D.paths.find(p=>p.id=='lnslab5').z==12,'the dirt trail runs into next door\\'s pad (a piece of the pad laid over its end)')}
 {const w=cmWrite(D),r=cmRead(JSON.stringify(w));ok(w.perspective===true&&r.doc&&r.doc.pv==1&&r.doc.feats.filter(f=>f.f=='roof').length==3&&r.doc.feats.find(f=>f.f=='roof'&&f.o.cut=='br').o.cw==315,'the map file keeps the view and the roofs')}
 const blk=(x,y)=>bl[Math.floor(y/gs)*gw+Math.floor(x/gs)]==1;
 // (Nov 30) trees in a fixed order, small crowns first; a tree with someone behind it is see-through
 ok(V.T.every((t,i)=>!i||V.T[i-1].r<t.r||V.T[i-1].r==t.r&&V.T[i-1].o.y<=t.o.y),'trees are drawn in a fixed order, smaller crowns under bigger ones (nothing pops as the camera moves)');
 {const t=V.T.find(t=>t.o.k=='oak'),z=mk(0,t.o.x+6,t.o.y-40);z.fz=1e9;const PL0=PL,zs0=zs;PL=[P];P.x=t.o.x;P.y=t.o.y+300;zs=[z];drawW();const a=t.see;zs=[];drawW();ok(a===true&&t.see===false,'a yard oak goes see-through while a zombie is behind it');PL=PL0;zs=zs0}
 {const F=V.R[0].F;ok(F.d(870,1400)>250&&F.d(700,1000)==0,'how far from Dave\\'s L-shaped roof counts from the L, not its box (the drive in front of the garage is outside it)')}
 // the low patio walls stop walking but not shots
 {const LW=D.walls.filter(w=>/^low/.test(w.s)),lw=LW.filter(w=>WL.some(e=>e[0]==w.x&&e[1]==w.y&&e[2]==w.w&&e[3]==w.h&&e[4]==2));ok(lw.length==8&&D.walls.filter(w=>w.s=='lowstone').length==4&&D.walls.filter(w=>w.s=='lowconcrete').length==4,'Dave\\'s patio and the deck next door have low walls (stone, concrete) that shots fly over');
  ok(los({x:700,y:560},{x:700,y:700})&&blk(700,621),'a shot flies over the patio wall, nobody walks through it')}
 // the garage door button: Dave's garage stands open; pressing the use button at the button shuts it (solid halfway), and again opens it
 {const B=HS.GB&&HS.GB[0],ent=()=>B.G.filter(g=>WL.includes(g.e)).length;ok(B&&B.G.length==2&&B.open==1&&B.k==1&&ent()==0&&!blk(812,1058),'Dave\\'s garage doors stand open from the start (nothing in the doorway)');
  const PL0=PL,m0=mode;PL=[P];mode='play';P.x=B.x-4;P.y=B.y;for(let i=0;i<30;i++)gbTick(.05);ok(B.open==1&&B.k==1,'walking up to the button does nothing by itself');
  ok(/CLOSE GARAGE$/.test(gbHint(P,B))&&gbNear(P)===B,'next to it the prompt says CLOSE GARAGE');
  P.x=B.x-60;ok(!gbUse(P)&&B.open==1,'from across the garage the button is out of reach');P.x=B.x-4;
  ok(bnKey('e')&&B.open==0,'pressing E at the button shuts the doors');gbTick(.4);ok(ent()==0,'(still rolling down)');gbTick(.4);ok(ent()==2&&blk(812,1058),'halfway down they are solid again');
  gbTick(1);ok(/OPEN GARAGE/.test(gbHint(P,B)),'... and then the prompt says OPEN GARAGE');ok(gbUse(P)&&B.open==1,'pressing again opens them');gbTick(1.2);ok(B.k==1&&ent()==0&&!blk(812,1058),'rolled up, the doorway is clear');PL=PL0;mode=m0}
 {const r=cmRead(JSON.stringify(Object.assign(cmWrite(D),{perspective:'yes'})));ok(r.doc&&!r.doc.pv&&r.warnings.some(w=>/perspective/.test(w)),'a wrong "perspective" is a warning and the map draws flat')}}

// ---------- the Map Workshop: edit a copy ----------
{const h=wsBuiltins();ok(h.includes('Built-in maps')&&h.includes('wsBuiltin(0,1)')&&h.includes('EDIT A COPY'),'the Workshop lists Dave\\'s House under Built-in maps with EDIT A COPY')}
await wsBuiltin(0,0);{const e=CML.find(q=>q.doc&&q.doc.name=="Dave's House (my copy)"),D=bimDoc(0);ok(e&&e.doc.id!=D.id&&e.doc.obj.length==D.obj.length&&e.doc.walls.length==D.walls.length,'a copy with every piece goes into my maps');
 if(e){e.doc.obj.find(o=>o.k=='sofa3').x+=50;ok(!D.obj.some(o=>o.k=='sofa3'&&o.x==e.doc.obj.find(q=>q.k=='sofa3').x),'changing the copy leaves the built-in map alone');setGM('f');mapId=e.key;build();ok(HS.CM===e.doc.id&&cmIs(mapId)&&WL.length>1300,'the copy plays as a custom map')}}
mapId=0;build();ok(HS.CM==='builtin-suburb','map 0 is still the built-in Dave\\'s House');
console.log('TOTAL fails '+fails+' of '+n);
}
`;
const AF=Object.getPrototypeOf(async function(){}).constructor;
new AF('docL','ivs',code+test)(docL,ivs).catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));console.log('TOTAL fails 1');process.exitCode=1});
