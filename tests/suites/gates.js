// Pearly Gates (map 5) and the road under the mountain that leads there, the place of the last battle. The owner, Dec 24, 2026: "we start the final battle by coming out of a long under ground road to find we are
// in a seemingly perfect neighborhood of bigger wealthy house with the outskirts on one side still having some being constructed … the neighborhood will feel weirdly empty … he also can break through building in the
// neighborhood and if her breaks enough of a building it falls and he can throw cars and other objects in the map … Build this map in place of the current neighborhood map on section 5".
// Here: the map files, every piece a real model, everything can be reached, what breaks and how (world/wreck.js), the road, Free Play. The battle itself: tests/suites/final-fight.js.
const H = require('../../tools/lib/headless'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
H.runSuite(`
const WARN=[];{const w0=console.warn;console.warn=(...a)=>{WARN.push(a.map(String).join(' ').slice(0,300));w0.apply(console,a)}}
boot();S.lm='off';const A=S.ac;A.un=[0];A.tut=1;A.cp=CORD.length;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));
const dW=drawW;let dn=0;drawW=function(){if(dn++%15==0)return dW.apply(this,arguments)};
const DD=bimDoc(5),RD=bimDocX('5t'),D=BIMF[5],R=BIMX['5t'];
// ---------- the files ----------
ok(D.id==='builtin-gates'&&MP[5].n==='Pearly Gates'&&S5SET.has(D.id)&&S5SET.has(R.id)&&DD.pv&&DD.ft&&RD.pv&&RD.ft,'map 5 is Pearly Gates, in the 2.5D view with collision at the feet; so is the road');
ok(SEC[4].m[SEC[4].m.length-1]===5&&SFIN[5]&&MUN[5]===7&&UNM[7]===5,'it closes the Island, the campaign\\'s last section, and Kirk waits there');
ok(!wsBuiltins||!String(wsBuiltins).includes('5t'),'the road is a level of that map, not a map of its own');
{const bad=[];for(const[d,l]of[[D,'map'],[R,'road']])for(const o of d.props){const id=d.id;if(o.kind!='craftbench'/* (drawn by crafting/bench-*.js on every map) */&&!((PVVPM[id]||{})[o.kind]||PVVP[o.kind]))bad.push(l+':'+o.kind)}ok(!bad.length,'every piece on both has a model of its own, none is a flat picture '+[...new Set(bad)].join(' '))}
{const v=[];for(const[d,l]of[[D,'map'],[R,'road']])for(const o of d.vehicles)if(!PVVK[o.kind])v.push(l+':'+o.kind);ok(!v.length,'and every vehicle '+v.join(' '))}
{const T=D.props.filter(o=>o.text).map(o=>o.text).join(' ');ok(/RESERVED|THESEUS/.test(T)&&/HALO HOMES/.test(T),'name plates for people who have not come, a builder\\'s board (invented names)')}
// ---------- it can be walked ----------
mapId=5;S.mp=5;setGM('f');sel=0;start();MSE.on=0;tick(4);
ok(!FNL&&HS.CM==='builtin-gates'&&!gtsErr.length,'Free Play: an ordinary map, no last battle '+gtsErr.slice(0,3).join('; '));
const free=(x,y,r)=>!wlAt(x,y).some(w=>{const u=cl(x,w[0],w[0]+w[2]),v=cl(y,w[1],w[1]+w[3]);return Math.hypot(x-u,y-v)<r});
const flood=(sx,sy,r,st)=>{const n=Math.ceil(WW/st)+1,S_=new Set(),q=[[Math.round(sx/st),Math.round(sy/st)]],K=(i,j)=>j*n+i;S_.add(K(...q[0]));for(let k=0;k<q.length;k++){const[i,j]=q[k];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b,x=u*st,y=v*st;if(x<8||y<8||x>WW-8||y>WH-8||S_.has(K(u,v))||!free(x,y,r))continue;S_.add(K(u,v));q.push([u,v])}}return{n:q.length,has:(x,y)=>S_.has(K(Math.round(x/st),Math.round(y/st))),near:(x,y,d)=>{for(let a=-d;a<=d;a+=st)for(let b=-d;b<=d;b+=st)if(S_.has(K(Math.round((x+a)/st),Math.round((y+b)/st))))return true;return false},box:(x0,y0,x1,y1)=>{let c=0;for(let x=x0;x<x1;x+=st)for(let y=y0;y<y1;y+=st)if(S_.has(K(Math.round(x/st),Math.round(y/st))))c++;return c}}};
const F0=flood(2048,660,9,8);
{const S_=wrkS(),out=[];ok(S_&&S_.H.length>=8,'the houses are known to what breaks things: '+S_.H.length);for(const h of S_.H){const n=F0.box(h.x0+30,h.y0+30,h.x1-30,h.y1-30);if(n<30)out.push(Math.round(h.cx)+','+Math.round(h.cy)+' '+n)}ok(!out.length,'one can walk into every house '+out.join('; '))}
{const out=[];for(const o of D.props)if(o.kind=='craftbench'&&!F0.near(o.x,o.y+30,24))out.push(o.x+','+o.y);ok(!out.length&&D.props.some(o=>o.kind=='craftbench'),'every bench can be reached '+out.join('; '))}
ok(F0.near(1210,1850,150)&&F0.near(2850,1700,60)&&F0.near(3700,1240,60)&&F0.near(2048,3200,40),'the park, the garden for the arrival, the building site, the gates');
{let out=0;for(let x=60;x<WW;x+=8)if(F0.has(x,WH-24))out++;for(let y=60;y<WH;y+=8){if(F0.has(12,y))out++}ok(!out&&!F0.has(2048,430),'nobody gets out: not over the wall, not through the gates, not into the mountain')}
{const s=D.zombieSpawns.points.filter(p=>!free(p.x,p.y,10)||!F0.near(p.x,p.y,24));ok(!s.length&&D.zombieSpawns.points.length>=12,'Free Play\\'s dead come from places they can leave '+s.map(p=>p.x+','+p.y).join(' '))}
// waves run as anywhere else
{wave=3;zs=[];toSp=0;BRK=null;nextWave();secs(6);ok(zs.length>0&&!zs.some(z=>z.krk),'a wave comes');let far=0;for(const z of zs)far+=Math.hypot(z.x-P.x,z.y-P.y);secs(5);let nr=0;for(const z of zs)nr+=Math.hypot(z.x-P.x,z.y-P.y);ok(zs.length>0&&(nr/zs.length<far/zs.length+200),'and walks to the player')}
ok(okPos(2048,1850)&&svOK(2048,2300),'a boss may stand anywhere in it (an old rule of the map that had this number)');
// ---------- what breaks ----------
start();tick(4);const S_=wrkS();let hits=0;S_.cb.push(()=>hits++);
{const t=S_.T.find(q=>q.veh&&!q.gone),n=WL.length;ok(t&&!free(t.x,t.y,6),'a car stands in the way');const r=wrkBump(t.x-10,t.y,40,0,400,{});ok(t.gone&&hits>=1&&free(t.x,t.y,6)&&WL.length<n&&r.n>=1,'something strong runs into it: it is in pieces and out of the way');ok(S_.K.length>5||S_.gone>0,'the pieces fly')}
{const h=S_.H.find(q=>q.x1-q.x0>500&&q.r.gt),y=h.cy,a=flood(h.x0-40,y,9,8);void a;const w=h.L.filter(w=>Math.abs(w.x-h.x0)<14||Math.abs(w.ax-h.x0)<14);void w;const L0=h.lost,B=WL.length;let cut=0;for(let x=h.x0-30;x<h.x0+40;x+=12)cut+=wrkBump(x,y,34,0,400,{cut:60}).W;ok(cut>0&&h.lost>L0&&h.st<3,'a wall gets a hole where he goes through it ('+Math.round(h.lost)+' of '+Math.round(h.tot)+' px gone)');ok(free(h.x0+4,y,14),'one can walk through the hole');void B}
{const h=S_.H.find(q=>q.st===0&&q.x1-q.x0>500&&q.r.gt),SEE=[];const of0=wrkOnFall;wrkOnFall=(q,w)=>SEE.push(w);let g=0;for(let y=h.y0;y<h.y1&&h.st<2;y+=40)for(const x of[h.x0,h.cx,h.x1])wrkBump(x,y,30,0,300,{cut:90});tick(2);ok(h.st>=1&&h.lost/h.tot>=WRKN.crack,'enough of it broken: it cracks ('+(h.lost/h.tot).toFixed(2)+')');ok(h.st>=2,'and starts to creak');while(h.st<4&&g++<600)tick(1);ok(h.st===4&&SEE.join()==='creak,fall,down','then it comes down: creaking, falling, down');ok(!HS.PV.R.includes(h.r)&&!HS.PV.W.some(w=>h.L.includes(w)),'no roof and no walls any more');ok(!wrkHouse(h.cx,h.cy),'nobody is indoors there now');const F1=flood(2048,660,9,8);ok(F1.box(h.x0+20,h.y0+20,h.x1-20,h.y1-20)>200,'one can walk through the rubble');wrkOnFall=of0}
{const g=S_.T.filter(t=>t.hard&&!t.gone),n=g.length;ok(n>=10,'some things never break: '+[...new Set(g.map(t=>t.k))].join(', '));const p=g.find(t=>t.k=='gtspil'),r=wrkBump(p.x,p.y,50,0,900,{});ok(r.hard&&!p.gone,'granite holds: whoever runs into it is told so')}
{for(const[k,v]of[['gtsstat',.4],['gtsstat',.9],['gtsrib',.7],['gtsport',.7]]){const t=S_.T.find(q=>q.k==k),m=t&&t.pp[0];ok(t&&wrkSwap(t,v)&&t.pp[0]!==m&&HS.PV.PP.includes(t.pp[0])&&!HS.PV.PP.includes(m),k+' becomes the same piece in another state ('+v+')')}const F2=flood(2048,660,9,8);ok(!F2.near(2048,470,20),'the tunnel is shut once it has caved in')}
{const t=S_.T.find(q=>q.veh&&!q.gone),F=wrkTake(t);let end=0;ok(F&&t.gone&&F.veh,'a car can be picked up');wrkThrow(F,[2048,2300],.6,{arc:60,end:()=>end=1});ok(S_.F.includes(F),'and thrown');secs(1);ok(end===1&&!S_.F.includes(F),'it arrives')}
secs(2);ok(!gtsErr.length&&!WARN.some(w=>/wreck/.test(w)),'nothing went wrong while things broke '+gtsErr.concat(WARN).slice(0,3).join('; '));
// ---------- the road under the mountain ----------
FNLSEEN=0;setGM('c');start();MSE.on=0;tick(3);ok(FNL&&FNL.ph==='road'&&HS.CM==='builtin-gates-road'&&!gtsErr.length,'the campaign\\'s run starts on the road '+gtsErr.slice(0,3).join('; '));
{const F=flood(P.x,P.y,9,8);ok(F.near(800,3000,20)&&F.near(500,1160,30)&&F.near(1100,1160,40)&&!F.near(300,1700,60)&&!F.near(800,170,8),'it runs from the cave-in to the light, with the hall on the way, and has no other way out');ok(R.props.some(o=>o.kind=='craftbench'&&F.near(o.x,o.y+30,24)),'its bench can be reached');ok(R.props.filter(o=>o.kind=='gtsrbt').length>=9&&R.height*32>=3000,'a long one: '+(FNLOUT-P.y)+' px')}
ok(gtsRoadK(300)===0&&gtsRoadK(1000)===1&&gtsRoadK(1800)===2&&gtsRoadK(2600)===3,'rock, concrete, tiles, marble');
{const n=zs.length;secs(5);ok(!n&&!zs.length&&mode==='play','nobody is on it')}
ok(!ERRS.length&&!WARN.some(w=>/kirk|wreck|gates/.test(w)),'no errors '+ERRS.concat(WARN).slice(0,3).join('; '));
`, { html });
