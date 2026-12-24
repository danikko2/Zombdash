// Haunted Mansion (map 9) converted to a map file (src/maps/mansion.json) at the owner's request: night, light in the main areas but
// a dark map, more like a mansion in a scary movie, plus the approved extras: a lightning storm (M1), a hedge maze (M2), the secret room
// behind a library bookshelf (M3), the family crypt and an open grave (M4), a blood trail to a locked room (M8) and a grand ballroom.
// Reach, campaign, Abigail, Free Play, the Workshop copy.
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

// ---------- the map file loads ----------
const D=(()=>{const r=cmRead(JSON.stringify(BIMF[9]));ok(r.doc&&!r.errors.length&&!r.warnings.length,'mansion.json loads with no errors or warnings '+(r.errors||[]).concat(r.warnings||[]).slice(0,3).join('; '));return r.doc})();
{const L=cmLint(D).filter(p=>(p.lv=='err'||p.lv=='warn')&&!/crafting bench/.test(p.m));ok(!L.length,'nothing in the Problems list '+L.map(p=>p.m).slice(0,2).join('; '));
 ok(D.w==94&&D.h==70&&D.ground=='grass_dark'&&D.lt&&D.lt.t=='night'&&D.lt.a>=.85,'94×70 tiles of spooky lawn, at night');
 ok(D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh).every(o=>cmOB(o.k)),'every prop is a real kit prop');
 ok(!cmDoorBlocks(D).length&&cmDoors(D).length>=25,'no prop stands in any of its '+cmDoors(D).length+' doorways')}
const K=k=>D.obj.filter(o=>o.k==k),FX=k=>D.obj.filter(o=>o.fx==k),DC=k=>D.obj.filter(o=>o.dc==k),A_=k=>D.areas.filter(a=>a.a==k),PA=k=>D.paths.filter(p=>p.p==k),WS=s=>D.walls.filter(w=>w.s==s);
const IN=(o,r)=>o.x>r[0]&&o.x<r[2]&&o.y>r[1]&&o.y<r[3];
const ROOM={foyer:[980,850,1580,1560],dining:[480,850,980,1230],gallery:[480,740,2080,850],ballroom:[2080,680,2640,1400],library:[480,360,840,740],secret:[480,360,680,590],parlor:[1580,850,2080,1230],
 study:[840,360,1120,740],nursery:[1120,360,1440,740],master:[1440,360,2080,740],bath:[1920,360,2080,570],kitchen:[480,1230,780,1560],pantry:[780,1230,980,1560],conservatory:[1580,1230,1830,1560],locked:[1830,1230,2080,1560]};
// ---------- what the owner asked for: night, light in the main areas but a dark map, a scary-movie mansion ----------
{const L=cmLightSrc(D),lit=r=>L.filter(s=>IN(s,r)&&s.r>=60&&!s.rect).length;
 const main=['foyer','dining','gallery','ballroom','library'].filter(k=>lit(ROOM[k])>=2),dark=['bath','kitchen','pantry','conservatory','locked','nursery'].filter(k=>lit(ROOM[k])<=1);
 ok(main.length==5,'the main areas are lit: '+main.join(', '));ok(dark.length==6,'the other rooms stay dark: '+dark.join(', '));
 ok(!A_('roomlight').length&&L.length<140,'no room is simply lit up ('+L.length+' small lights: candles, sconces, fireplaces, lanterns, chandeliers)');
 ok(K('sconce').length>=6&&K('cdl').length>=8&&K('fplace').length>=3&&K('hchand').length>=2&&K('lantern').length>=6&&K('lamp').length==4,'candle sconces, candelabras, fireplaces, chandeliers, lanterns and the drive lamps')}
ok(!K('dirsign2').length&&(ROOM.bath[2]-ROOM.bath[0])*(ROOM.bath[3]-ROOM.bath[1])<40000,'no forest sign; the bathroom is a small room in the bedroom corner');
ok(K('portrait').length>=25&&D.obj.filter(o=>/^dsheet_/.test(o.k||'')).length>=10&&DC('cobweb').length>=20&&DC('scrawl').length>=8&&WS('manor').length>=30&&A_('fog').length>=5,'scary-movie detail: portraits whose eyes follow you, dust sheets, cobwebs, writing, papered walls, fog');
ok(WS('window_x').length>=4&&WS('window_b').length>=2&&DC('lightpatch').length>=15&&K('knight').length>=6&&K('chandelier').length==1,'broken and boarded windows, moonlight on the floors, suits of armour, the fallen chandelier');
// ---------- M1: lightning and thunder ----------
{ok(D.lt.st===1&&(w=>(typeof w=='string'?JSON.parse(w):w).lighting.storm===true)(cmWrite(D)),'M1 the map has a lightning storm, and it saves');
 let fl=0,lo=0,n0=0;for(let t=0;t<200;t+=.02){const f=cmStorm(t)[0];if(f>.9)fl++;if(f==0)lo++}for(let k=0;k<12;k++)if(cmH(k,8,102)>=.25)n0++;ok(fl>5&&lo>9500&&n0>=6,'lightning flashes now and then ('+n0+' strikes in 200 s) and is dark between');
 const T={t:'night',a:.9,L:[],st:1};HS.LT=T;HS.CM='x';const sv=sfx;let th=0;sfx=function(k){if(k=='thunder')th++};const pn=global.NOW_;for(let t=0;t<200;t+=.1){global.NOW_=t*1000;cmLight()}global.NOW_=pn;sfx=sv;let ex=0;for(let k=0;k*16<200;k++){if(cmH(k,8,102)<.25)continue;if(k*16+cmH(k,7,101)*13+.5+cmH(k,9,103)*2<199.8)ex++}ok(ex>=6&&th==ex,'thunder follows each strike ('+th+' of '+ex+' in 200 s)');
 ok(typeof SF.thunder=='function','the thunder sound exists')}
// ---------- M2: the hedge maze with a statue ----------
{const MZ=[60,1640,890,2120];const H=PA('hedge').filter(p=>IN(p,MZ));ok(H.length>=40&&K('bigang').some(o=>IN(o,MZ))&&K('bench').filter(o=>IN(o,MZ)).length==2&&K('lantern').some(o=>IN(o,MZ))&&A_('fog').some(a=>a.x<200&&a.y>1600),'M2 a hedge maze in the south-west, a weeping angel in the middle with benches, candles and a lantern, fog')}
// ---------- M3: the secret room behind a library bookshelf ----------
{const S_=ROOM.secret;ok(DC('ritual').some(o=>IN(o,S_))&&K('candle').filter(o=>IN(o,S_)).length>=6&&K('altar').some(o=>IN(o,S_))&&K('bookshelf').some(o=>o.r&&Math.abs(o.x-700)<30&&Math.abs(o.y-480)<60),'M3 a ritual circle ringed with candles and an altar, behind the bookshelf swung aside');
 ok(!D.walls.some(w=>/^window/.test(w.s)&&w.x<690&&w.y<600&&(w.x<486||w.y<366)),'the secret room has no windows')
 ok(K('wallbreak').some(o=>Math.abs(o.x-480)<6&&o.y>440&&o.y<560)&&cmDoors(D).some(q=>!q.hz&&Math.abs(q.c-480)<6&&q.a<470&&q.b>470),'and a way in from outside: its stone wall smashed through')}
// ---------- M4: the family crypt with its door ajar, the open grave ----------
{const C=[1470,30,1730,210];ok(WS('stone').filter(w=>IN({x:w.x+w.w/2,y:w.y+w.h/2},C)).length>=5&&K('cryptdoor').length==1&&K('coffin').filter(o=>IN(o,C)).length==3&&A_('steps').some(a=>IN(a,C))&&DC('text').some(o=>o.tx=='BLACKWOOD'),'M4 the Blackwood crypt: stone walls, the door standing ajar, coffins, steps down');
 ok(K('opengrave').length==1&&K('shovel').length==1&&K('dirtpile').length==1&&DC('footprints').length>=8&&D.obj.filter(o=>/^g_/.test(o.k||'')).length>=15&&WS('ironfence').length>=4,'the open grave with its shovel and dirt, footprints to the back door, the family plot inside an iron fence')}
// ---------- no room with only one way out (owner's request) ----------
{const DR=cmDoors(D),ways=r=>DR.filter(q=>q.hz?(Math.abs(q.c-r[1])<7||Math.abs(q.c-r[3])<7)&&q.b>r[0]&&q.a<r[2]:(Math.abs(q.c-r[0])<7||Math.abs(q.c-r[2])<7)&&q.b>r[1]&&q.a<r[3]).length;
 const R2=Object.assign({crypt:[1480,40,1720,200]},ROOM);delete R2.locked;delete R2.library;R2['library (lower)']=[480,590,840,740];const one=Object.keys(R2).filter(k=>ways(R2[k])<2);ok(!one.length,'every room has at least two ways out '+(one.length?'(not: '+one.map(k=>k+' '+ways(R2[k])).join(', ')+')':'(the top rooms open into each other, the secret room and the crypt have holes smashed in them)'))}
// ---------- M8: the blood trail to the locked room ----------
{const B=PA('bloodline').find(p=>p.pts&&p.pts.length>5),q=B&&B.pts[B.pts.length-1],end=q&&[B.x+q[0],B.y+q[1]];ok(B&&end&&Math.abs(end[0]-1960)<20&&Math.abs(end[1]-1218)<20&&WS('barricade').length==2,'M8 a blood trail across the foyer and the parlor to the boarded-up door');
 ok(DC('scrawl').filter(o=>o.tx=='GET OUT').length>=4&&DC('handprint').filter(o=>Math.abs(o.x-1960)<40).length>=2,'GET OUT in blood by the door and all over the locked room, handprints on the boards')}
// ---------- the grand ballroom ----------
{const B=ROOM.ballroom,b=o=>IN(o,B);ok(K('hchand').some(b)&&K('hchandx').some(b)&&K('column').filter(b).length==4&&K('piano').some(b)&&K('mtable').some(b)&&A_('floor').some(a=>a.o.pt=='marble'&&IN({x:a.x+1,y:a.y+1},B))&&A_('porch').some(a=>IN({x:a.x+1,y:a.y+1},B)),'a grand ballroom in a new east wing: chandeliers, columns, the stage and piano, a marble dance floor, the banquet table');
 ok(K('skelpair').filter(b).length==3&&K('skelpair').every(o=>cmFtObjBoxes(o).length&&K('skelpair').every(q=>q===o||Math.hypot(q.x-o.x,q.y-o.y)>110))&&D.obj.filter(o=>/^dsheet_/.test(o.k||'')&&b(o)).length>=5&&D.walls.filter(w=>/^s?door2?$/.test(w.s)&&Math.abs(w.x+w.w/2-2080)<8&&w.h>40).length==2,'three couples of skeletons still dancing, on their feet and well apart, dust-sheeted chairs, doors from the gallery and the parlor')}
// ---------- the game builds it ----------
mapId=9;S.mp=9;setGM('f');build();
ok(HS.CM==='builtin-mansion'&&WW==3008&&WH==2240&&BG.width==WW,'map 9 builds from mansion.json through the custom-map loader');
ok(MP[9].n=='Haunted Mansion'&&MUN[9]===10,'map number 9 keeps its name and Abigail');
ok(HS.LT&&HS.LT.t=='night'&&HS.LT.st===1&&HS.NS&&HS.NS.length>=3,'night lighting with the storm; no zombie appears inside the house, the ballroom or the crypt');
start();{const C=HS.CX;ok(C&&HS.PV.PP.filter(m=>m.src&&/^hchand/.test(m.src.k)&&m.v3&&m.v3.ov).length==3&&C.E&&C.E.length>=40,'the chandeliers hang over people; the portraits watch')}
// ---------- the 2.5D view (Section 2, Dec 22): world/s2-mansion.js and tools/gen/section2-mansion.js ----------
{const V=HS.PV,PP=k=>V.PP.filter(m=>m.src&&m.src.k==k),wallN=(x,y,m)=>D.walls.some(w=>!(CMWI[w.s]||{}).walk&&w.w>w.h&&x>w.x&&x<w.x+w.w&&y-(w.y+w.h)>-3&&y-(w.y+w.h)<m);
 ok(D.pv&&D.ft&&V&&HS.FT,'the 2.5D view and collision at the feet are on');
 {const R=k=>D.feats.filter(f=>(f.f||f.k)=='roof'&&f.o&&f.o.v==k),big=V.R.find(r=>r.f.w>1200);ok(R('mansard').length==2&&R('gable').length==1&&V.R.filter(r=>r.dr).length==3&&big&&big.PT&&big.CK.length==4&&big.DM.length>=16&&big.DM.filter(e=>e.lit).length==1,'slate mansard roofs over the house and the ballroom, with '+(big&&big.DM.length)+' dormers on the house (one of them lit), four chimneys and the portico; a stone gable over the crypt');
  const F=K('fplace').concat(K('stove').slice(0,1));ok(F.every(o=>big.CK.some(c=>Math.abs(c.x-o.x)<30&&Math.abs(c.y-o.y)<40)),'every fireplace and the kitchen range have a chimney on the roof above them')}
 {const own=PVVPM['builtin-mansion'],KN=Object.keys(own).filter(k=>K(k).length),no=KN.filter(k=>PP(k).length<K(k).length||!PP(k).every(m=>m.v3&&typeof m.v3.draw=='function'&&m.v3.H>0));ok(KN.length>=60&&['knight','gclock','mtable','portrait','hchand','fplace','mbed','footlk','piano','cryptdoor','bigang','opengrave'].every(k=>KN.includes(k))&&!no.length,'the furniture, the armour, the portraits and the grounds are models of their own ('+KN.length+' kinds)'+(no.length?': not '+no.join(', '):''))}
 // the crafting benches and what has a back
 {const b=K('craftbench');ok(b.length==2&&b.every(o=>wallN(o.x,o.y-24,14))&&!b.some(o=>Math.hypot(o.x-1280,o.y-1350)<200),'both crafting benches stand with their backs to a wall, off the foyer rug')}
 {const far=['knight','gclock','fplace','bookshelf','wardrobe','dress_m','dress_w','stove','cabinet','safe','crib'].flatMap(K).filter(o=>{const a=(o.r||0)*Math.PI/180,q=(o.k=='knight'||o.k=='crib'?25:16),x=o.x+Math.sin(a)*q,y=o.y-Math.cos(a)*q;return!D.walls.some(w=>x>w.x-13&&x<w.x+w.w+13&&y>w.y-13&&y<w.y+w.h+13)&&!(o.r%90)});ok(!far.length,'armour, clocks, fireplaces, bookcases and wardrobes have a wall behind them'+(far.length?': not '+far.map(o=>o.k+' '+o.id).join(', '):''))}
 // no dead ends: gates of the family plot, gaps in the long south fence, the maze
 {const S_=WS('ironfence').filter(w=>w.y>2100).sort((a,b)=>a.x-b.x),gap=S_.slice(1).map((w,i)=>w.x-S_[i].x-S_[i].w),long=Math.max(...S_.map(w=>w.w));ok(S_.length>=7&&gap.every(g=>g>=90)&&long<460,'the south fence has '+gap.length+' openings of 90 px and more, none of its pieces is longer than '+long+' px');
  const S0=Math.min(...WS('ironfence').filter(w=>w.w>w.h&&w.y<400).map(w=>w.y));ok([1157,1977].every(x=>{const L=WS('ironfence').filter(w=>Math.abs(w.x-x)<8&&w.h>w.w&&w.y<310);return L.length==1&&S0-L[0].y-L[0].h>=90}),'the family plot has a gate in its west and its east side besides the south one')}
 {const HG=new Set(),VG=new Set();for(const p of PA('hedge')){const a=[p.x+p.pts[0][0],p.y+p.pts[0][1]],b=[p.x+p.pts[1][0],p.y+p.pts[1][1]];if(a[1]==b[1])HG.add(Math.round((Math.min(a[0],b[0])+11-80)/88)+','+Math.round((a[1]-1660)/88));else VG.add(Math.round((a[0]-80)/88)+','+Math.round((Math.min(a[1],b[1])+11-1660)/88))}
  const cell=(c,r)=>c>=0&&c<9&&r>=0&&r<5?c+','+r:'OUT',G={OUT:[]};for(let c=0;c<9;c++)for(let r=0;r<5;r++){const L=[];if(!HG.has(c+','+r))L.push(cell(c,r-1));if(!HG.has(c+','+(r+1)))L.push(cell(c,r+1));if(!VG.has(c+','+r))L.push(cell(c-1,r));if(!VG.has((c+1)+','+r))L.push(cell(c+1,r));G[c+','+r]=L}for(const k in G)for(const q of G[k])if(q=='OUT')G.OUT.push(k);
  const go=(s,a,b)=>{const E={[s]:0},Q=[s];while(Q.length){const k=Q.shift();for(const n of G[k])if(!(k==a&&n==b||k==b&&n==a)&&!(n in E)){E[n]=E[k]+1;Q.push(n)}}return E};
  let worst=0;for(const k in G)if(k!='OUT')for(const n of G[k]){const E=go(k,k,n);if(!('OUT' in E))worst=Math.max(worst,(Math.max(...Object.values(E))+1)*88)}ok(Object.keys(go('OUT','','')).length==46&&worst<250,'every square of the hedge maze can be reached and no pocket in it is deeper than '+worst+' px')}
 {const B=mnHedges(HS.PV.d||D),bad=D.obj.filter(o=>!o.dc&&!o.fx&&o.x>60&&o.x<900&&o.y>1640&&o.y<2140&&B.some(b=>o.x>b[0]-3&&o.x<b[2]+3&&o.y>b[1]+1&&o.y-6<b[3]));ok(B.length>=25&&B.every((a,i)=>B.every((b,j)=>i==j||Math.min(a[2],b[2])-Math.max(a[0],b[0])<1||Math.min(a[3],b[3])-Math.max(a[1],b[1])<1))&&!bad.length,'the hedges are '+B.length+' clipped pieces that never run into each other, and nothing stands in one')}
 // light: every pool under its own flame, hedges stop light, a flame behind a wall does not show through it
 {const L=HS.LT.L,off=[];for(const m of V.PP){const M=m.v3,o=m.src;if(!M||!M.lamps||!M.lamps.length||!o||!/^(candle|cdl|sconce|fplace|mtable|lantern|lamp|hchand)$/.test(o.k))continue;const x=M.lamps.reduce((s,l)=>s+l[0],0)/M.lamps.length,y=M.lamps.reduce((s,l)=>s+l[1],0)/M.lamps.length;if(!L.some(s=>Math.hypot(s.x-x,s.y-y)<8))off.push(o.k+' '+o.id)}ok(!off.length,'every lamp throws its light from under its own flame'+(off.length?': not '+off.slice(0,4).join(', '):''));
  const n=cmLtBlk(D).R.length,n0=cmLtBlk(Object.assign({},D,{pv:0})).R.length;ok(n-n0>=25,'the hedges stop light ('+(n-n0)+' pieces)')}
 // what lay on the floor as a picture: the cobwebs hang in the corners, the two bodies have a shape, the blood writing is clear of the wall that stands south of it
 {const E=V.PP.filter(m=>!m.src&&m.v3),web=E.filter(m=>m.v3.wm&&m.v3.H==98).length,low=E.filter(m=>m.v3.low&&m.v3.H==11).length,wr=E.filter(m=>m.v3.wm&&m.v3.H==92).length;ok(web>=26&&low==2&&wr==1,web+' cobwebs up in the corners, the covered body and the body bag have a shape, HE IS COMING is on the wall over the altar');
  const T=D.obj.filter(o=>o.dc=='scrawl'&&o.tx!='HE IS COMING'),hid=T.filter(o=>D.walls.some(w=>w.w>w.h&&w.y>o.y&&w.y-o.y<56&&w.x<o.x+60&&w.x+w.w>o.x-60));ok(T.length==7&&!hid.length,'no standing wall hides the other blood writing'+(hid.length?': '+hid.map(o=>o.tx).join(', '):''))}
 // doors: every leaf found a side; the inner ones are this house's
 ok(V.FD.length>=14&&V.FD.every(f=>f.dr==mnDoorDraw&&f.lv.length)&&V.FD.filter(f=>f.bar).every(f=>!f.r),V.FD.length+' open doors with oak leaves; those of the outside doors show under the closed roof too');
 // the roof looks are options of the Roof feature: a copy of the map in the Workshop has them too, without what belongs to this house alone
 {const V2=pvMake(Object.assign(cmRead(JSON.stringify(BIMF[9])).doc,{id:'copy'}));ok(V2.R.filter(r=>r.dr).length==3&&!V2.R.some(r=>r.PT)&&!V2.R.some(r=>(r.DM||[]).some(e=>e.lit)),'a copy of the map keeps the slate roofs and the stone gable')}
 // building the same map again gives the same view
 {const n=V.PP.length;build();ok(HS.PV.PP.length==n&&HS.PV.R.filter(r=>r.dr).length==3,'a second build gives the same '+n+' pieces');start()}}
// ---------- reach ----------
{const F=new Int16Array(gw*gh);bfs(F,HS.px,HS.py);
const RCH=(x,y)=>{const i0=Math.floor(x/gs),j0=Math.floor(y/gs);for(let r=0;r<=2;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){const k=j*gw+i;if(k>=0&&k<gw*gh&&!bl[k])return F[k]>=0}return false};
const EDGE=()=>{let e=0,er=0;for(let i=0;i<gw;i++)for(const j of[0,gh-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}for(let j=0;j<gh;j++)for(const i of[0,gw-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}return[e,er]};
 const pl={foyer:[1280,1400],dining:[700,1150],library:[760,650],'secret room':[580,450],study:[980,600],nursery:[1280,640],master:[1610,600],bath:[2000,470],gallery:[1280,800],parlor:[1800,1150],kitchen:[620,1450],pantry:[880,1400],conservatory:[1705,1350],ballroom:[2360,1100],terrace:[2360,1450],crypt:[1600,150],'open grave':[1250,280],'maze centre':[476,1880],forest:[2900,300],drive:[1280,2100]};
 const no=Object.keys(pl).filter(k=>!RCH(...pl[k]));ok(!no.length,'every room and place can be reached: '+(no.length?'not '+no.join(', '):'all of the house, the ballroom, the crypt, the maze, the forest'));
 ok(!RCH(1955,1330),'the locked room cannot be entered');
 const[e,er]=EDGE();ok(e>250&&er>=e*.95,'zombies can walk to the player from the open edges ('+er+' of '+e+')')}
// ---------- playtest: campaign waves and Abigail ----------
const A=S.ac;const RNG=new Set([11,19]);
const play=(w0,w1,lim)=>{const R={spawned:0,reached:0,stuck:0,waves:0,err:'',sk:{}};try{for(let w=w0;w<=w1;w++){if((mode!='play'||!!BRK))nextWave();let t=0;const seen=new Map();
 while((mode=='play'&&!BRK)&&t<lim){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1);t++;for(const z of zs){if(ZT[z.t].sv)continue;if(!seen.has(z)){seen.set(z,t);R.spawned++}
  const dz=Math.hypot(z.x-P.x,z.y-P.y);if(z.hp>0&&(dz<80||dz<400&&RNG.has(z.t))){R.reached++;hurt(z,z.hp+1,0,0)}else if(z.hp>0&&t-seen.get(z)>5000){R.stuck++;const k=z.t+'@'+Math.round(dz)+'('+Math.round(z.x)+','+Math.round(z.y)+')';R.sk[k]=(R.sk[k]||0)+1;hurt(z,z.hp+1,0,0)}}}
 if((mode=='play'&&!BRK)){toSp=0;for(let q=0;q<4000&&(mode=='play'&&!BRK);q++){for(const z of zs.slice())if(z.hp>0)hurt(z,z.hp+1,0,0);toSp=0;tick(1)}}R.waves++}}catch(e){R.err=e.stack||e.message}return R};
A.un=[0,MUN[0],MUN[3],MUN[1],MUN[14],MUN[15],MUN[8]];A.cp=6;A.tut=1;delete A.bm;S.lm='off';setGM('c');mapId=9;S.mp=9;sel=0;start();ok(mapId===9&&HS.CM==='builtin-mansion','a campaign run starts in the Haunted Mansion');
{let R=play(1,3,5000);const R1=R;wave=18;zs=[];toSp=0;mode='shop';const R2=play(19,19,5000);R={spawned:R1.spawned+R2.spawned,reached:R1.reached+R2.reached,stuck:R1.stuck+R2.stuck,waves:R1.waves+R2.waves,err:R1.err||R2.err,sk:Object.assign(R1.sk,R2.sk)};
 ok(!R.err&&R.waves==4&&wave==19,'campaign waves 1–3 and 19 play through in the mansion '+R.err);
 ok(R.spawned>60&&R.stuck<=Math.max(2,R.spawned*.02),'zombies reach the player ('+R.reached+' of '+R.spawned+' reached; '+R.stuck+' slow ones '+JSON.stringify(R.sk)+')')}
{if((mode!='play'||!!BRK))nextWave();const b=zs.find(q=>ZT[q.t].sv);ok(wave==20&&b&&b.ci==10,'wave 20: Abigail');
 let near_=0;for(let f=0;f<3000&&b&&b.hp>0&&!near_;f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1);if(Math.hypot(b.x-P.x,b.y-P.y)<420)near_=1}ok(near_,'Abigail finds the player');
 b.ph=2;hurt(b,1e9,0,0);tick(Math.ceil(6/.016));ok(bBt(A,DIF(),9)&&A.un.includes(10),'beating her keeps campaign progress: she joins and the mansion counts as beaten')}
// ---------- free play, the Workshop, the editor, the old code ----------
setGM('f');mapId=9;S.mp=9;start();{const R=play(1,1,4000);ok(!R.err&&wave>=1,'a Free Play run plays '+R.err);if((mode!='play'||!!BRK))nextWave();const row=olRow();ok(row&&row.map===9&&row.mode=='f','the leaderboard board is still map 9');over(1)}
{const h=wsBuiltins();ok(h.includes('wsBuiltin(9,1)')&&h.includes('Haunted Mansion'),'the Workshop lists the Haunted Mansion under Built-in maps')}
await wsBuiltin(9,0);{const e=CML.find(q=>q.doc&&q.doc.name=='Haunted Mansion (my copy)'),D2=bimDoc(9);ok(e&&e.doc.obj.length==D2.obj.length&&e.doc.walls.length==D2.walls.length&&e.doc.lt.st===1,'EDIT A COPY makes your own copy with every piece and the storm')}
{const NK=['dsheet_c','dsheet_s','dsheet_t','sconce','hchand','hchandx','cryptdoor','wallbreak'];ok(NK.every(k=>OB[k]&&EDPN[k])&&cmDec('ritual')&&CMWI.manor&&OB.hchand.ov&&OB.cryptdoor.dk&&OB.sconce.dk,'the mansion pieces are all in the editor: dust sheets, sconces, chandeliers, the crypt door, the ritual circle, the papered wall');
 ok(typeof mapMansion=='undefined'&&typeof mnAnim=='undefined'&&typeof mnFog=='undefined','the old mansion map code is gone')}
mapId=9;build();ok(HS.CM==='builtin-mansion','map 9 is still the built-in Haunted Mansion');
console.log('TOTAL fails '+fails+' of '+n);
}
`;
const AF=Object.getPrototypeOf(async function(){}).constructor;
new AF('docL','ivs',code+test)(docL,ivs).catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));console.log('TOTAL fails 1');process.exitCode=1});
