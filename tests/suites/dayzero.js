// Day Zero (map 28), the lower half of the secret base: the map file against its plan (world/s5-dayzero.js), what this map does by itself (world/s5-dayzero-2.js … -8.js) and what happens in the raid
// (raid/plan-dayzero.js): cells, frozen dead, the model, belts and ice, May, the reactor's end, the way out. The raid's engine has a suite of its own; whether the plan can be played: node tools/raid-check.js 28.
const H = require('../../tools/lib/headless');
const errs = H.runSuite(`
const DZW=[];console.warn=(...a)=>{DZW.push(a.map(String).join(' ').slice(0,300))};
boot();{
S.lm='off';S.ac.un=[0];S.ac.tut=1;S.ac.cp=CORD.length;S.ac.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));S.dlc=1;mapOK=()=>true;drawW=draw=function(){};sel=0;
const inp0=inp;inp=()=>({mx:0,my:0,fire:false});
const run=(s,f)=>{for(let i=0;i<s*30;i++){if(f)f(i/30);PL[0].hp=PL[0].mx;PL[0].inv=1;upd(1/30)}},R=()=>raidE(),p=()=>PL[0],put=(x,y)=>{p().x=x;p().y=y},felled=id=>{for(const z of zs)if(z.rz===id&&!z.dzm&&!z.dzf)hurt(z,1e7,0,0)};
const go=(gm='c')=>{mapId=28;S.mp=28;setGM(gm);start();run(.2)};
// ---------- the map file and the plan ----------
const J=BIMF[28];ok(J&&J.id==DZRID&&J.width==128&&J.height==128,'map 28 is Day Zero, 128 x 128 tiles');
{const K=new Set(J.props.map(o=>o.id)),miss=Object.keys(DZRD).filter(k=>DZRD[k].k!='hole'&&!K.has(k));ok(!miss.length,'every door of the plan stands on the map'+(miss.length?': '+miss:''));}
ok(J.props.filter(o=>o.kind=='craftbench').length==3,'three workbenches');
ok(J.props.every(o=>OB[o.kind]),'every kind of piece is known');
ok(EDCAT.some(c=>c[0]=='lab')&&Object.keys(OB).filter(k=>/^dzr/.test(k)).length>60,'the laboratory has a category of its own in the Workshop');
{const T=DZRT,bad=[];for(const a in DZRR)for(const b in DZRR)if(a<b){const p=DZRR[a].r,q=DZRR[b].r;if(p[0]<q[2]&&p[2]>q[0]&&p[1]<q[3]&&p[3]>q[1])bad.push(a+'/'+b)}ok(!bad.length,'no two rooms overlap '+bad.join());}
ok(DZRMO.length==12&&Object.keys(DZRWHO).length==24&&!DZRWHO.s11.length,'twelve months, twenty-four cells, one of them reserved');
// ---------- the raid's plan ----------
{const D=RAID[DZRID],fam=new Set(),n=Object.values(D.E).filter(e=>(e.w||[]).some(g=>g.mb||/dzrMayIn/.test(String(g.go||'')))).length+1,all=[...Object.values(D.E).flatMap(e=>e.w||[]),D.H.r3.half].flatMap(g=>g.mb||[]);for(const[f]of all)for(const q of String(f).split('|'))fam.add(q);
 ok(n>=8,'at least eight encounters with mini-bosses ('+n+')');ok(fam.size>=8&&!fam.has('?'),'of many families ('+[...fam].join(' ')+')');
 ok([8,9,10,11,12,13,14,15,16].every(k=>D.F[k]&&J.props.some(o=>o.id==D.F[k].o)),'files 8 to 16 lie on the map');ok(D.V.ice.gun==21&&D.V.power.gun==22,'Cold Case and Power Trip have their places');
 ok(D.J.length>=16&&D.J.every(j=>j.t&&!/kirk/i.test(j.t)),'a task for every step ('+D.J.length+')');ok(!/kirk/i.test(JSON.stringify([D.J,DZRTH,DZRPO])),'nobody down here says his name');
 const said=new Set(D.S.map(s=>s.k).concat((D.X.say||[]).map(s=>s[1]),[D.H.r3.go,D.H.r3.mid,D.H.r3.done,D.X.done,'cellsopen','boss2','boss2done']));ok('start2 decon cells cellsopen ward office mail archive model model2 model3 film cold mimic mimic2 tanks vault3 vault4 r3near r3go r3mid r3done source esc esc1 esc2 esc3 last'.split(' ').every(k=>said.has(k)),'the loudspeaker says every line that is meant for this place')}
{balInit();const L=Object.values(BALM).filter(e=>e.g=='dzr');ok(BALG.some(g=>g[0]=='dzr')&&L.length>=25&&L.every(e=>typeof e.o[e.f]=='number'&&e.o[e.f]>=e.mn&&e.o[e.f]<=e.mx&&BALD[e.id]===e.o[e.f]),'Game Balance has the tab Day Zero ('+L.length+' numbers, each within its bounds)')}
// ---------- without a raid: an ordinary map ----------
go('f');ok(!R()&&HS.CM==DZRID,'Free Play has no raid');run(.5);
{const S_=dzrS();ok(dzrCells(S_).filter(c=>c.k!='s11').every(c=>c.st==2),'all the cells stand open');ok(dzrReac().st!='on','the reactor stands and runs');
 const F=new Int16Array(gw*gh);bfs(F,p().x,p().y);const at=(x,y)=>F[(y/gs|0)*gw+(x/gs|0)];const out=Object.keys(DZRR).filter(k=>!/^(first|beyond)$/.test(k)&&(()=>{const r=DZRR[k].r;for(let y=r[1]+20;y<r[3]-16;y+=24)for(let x=r[0]+20;x<r[2]-16;x+=24)if(at(x,y)>=0)return false;return true})());ok(!out.length,'every room can be walked to '+out);
 const sp=J.zombieSpawns.points.filter(q=>at(q.x,q.y)<0);ok(J.zombieSpawns.points.length>=24&&!sp.length,'spawn places all over, each can walk to the player '+sp.map(q=>q.x+','+q.y).join(' '))}
// belts carry, ice slides
{put(2050,980);const x0=p().x;for(let i=0;i<30;i++)upd(1/30);ok(p().x-x0>30&&p().x-x0<60,'a belt carries whoever stands on it ('+(p().x-x0).toFixed(0)+' px in a second)');
 const slide=(x,y)=>{put(x,y);p().dzi=null;upd(1/30);inp=()=>({mx:50,my:0,fire:false});for(let i=0;i<24;i++)upd(1/30);const a=p().x;inp=()=>({mx:0,my:0,fire:false});for(let i=0;i<40;i++)upd(1/30);return p().x-a};
 const ice=slide(2905,1692),dry=slide(2560,1840);ok(ice>12&&dry<8,'on ice he keeps going, on dry steel he stops ('+ice.toFixed(0)+' / '+dry.toFixed(0)+' px)')}
// ---------- the raid ----------
go();ok(!!R()&&p().rz=='lobby','the campaign starts the raid in the lift lobby');ok(!DZW.length,'no warnings so far '+DZW.slice(0,3).join(' | '));
// cells: they look, they tap; without the pass the glass holds; with it, it goes as one walks by
{raidOpen('decone',0);raidOpen('lobbye',0);R().fl.add('decon');put(2600,380);run(1.5);const L=dzrCells(dzrS()),in1=L.filter(c=>c.z.length).length;ok(in1>=22,'somebody in every cell ('+in1+')');run(4);ok(L.every(c=>c.st==0||c.k=='s11'),'the glass holds as long as nobody has the pass');
 raidFlag('pass');put(3500,380);run(.3);let n0=L.filter(c=>c.st>0).length;for(let x=3500;x>2200;x-=4){put(x,380);upd(1/30);felled('cells')}const E_=L.filter(c=>c.cx>2500&&c.k!='s11'),br=E_.filter(c=>c.st==2).length;ok(R().fl.has('cellsopen')&&br>=E_.length-2,'on the way back it goes, cell after cell ('+br+' of '+E_.length+')');zs=[]}
// the frozen: they stand, thaw beside somebody, a hit costs ice and no health; the heater wakes all, then the door is free
{go();R().fl.add('riot');put(2588,2016);run(.4);const F=zs.filter(z=>z.dzf);ok(F.length>=26&&F.every(z=>z.rd),'the frozen stand in their rows ('+F.length+')');const z=F.find(q=>Math.hypot(q.x-2588,q.y-2016)>260);run(3);ok(z.dzf&&z.dzf.k==1,'whoever is far off leaves them as they are');put(z.x+26,z.y);run(1);ok(z.dzf&&z.dzf.k<.8&&z.dzf.k>.2,'near one the ice melts, slowly');run(3.2);ok(!z.dzf,'and then he is up');
 const q=zs.find(o=>o.dzf&&o.dzf.k==1),h=q.hp;hurt(q,3,0,0);ok(q.hp==h&&q.dzf.k<.9,'a hit costs ice, not health');ok(raidDoor('colde').k==0,'the way on is frozen shut');raidFlag('defrost');put(2600,2000);run(16);ok(!zs.some(o=>o.dzf),'the heater wakes everybody');run(2);ok(R().fl.has('defrosted'),'and frees the door');zs=[]}
// the model: a step on a house is a house less
{go();put(1580,1600);const M0=DZRMI.filter(m=>!m.gone).length;run(.4);const g=DZRMI.filter(m=>m.gone).length;ok(DZRMI.length>60&&DZRMI.filter(m=>m.k=='house').length>=8,'the model has the houses of Pearly Gates ('+DZRMI.length+' pieces)');ok(g>0&&R().fl.has('trodden'),'who walks over it treads it flat');put(2046,1722);run(.3);ok(R().fl.has('golf'),'and the golf course too');zs=[]}
// May comes, goes with her wounds, comes back with them
{go();for(const f of['decon','ward','pass','mail','model','cold','quar'])R().fl.add(f);put(2160,2600);run(.3);R().E.tanks.st=3;R().fl.add('tanks');R().fl.add('maytime');run(1.5);const M=dzrMay(),z=M.z;ok(!!z&&z.bn=='May'&&raidDoor('tankw').smash,'what got out in May comes back through the door');if(z){hurt(z,0,0,0);z.hp=z.mh*.6;run(.3);ok(!M.z&&Math.abs(M.k-.6)<.06&&!zs.includes(z),'she leaves when she has had enough');zs=zs.filter(q=>q.rz!='may1');run(1);ok(R().fl.has('mayseen'),'the room is won');put(1080,1760);run(7);ok(!!M.z&&Math.abs(M.z.hp/M.z.mh-.6)<.08,'and comes again with the wounds she had')}zs=[]}
// a tank gives way
{dzrTankBurst(8);ok(DZRTB.has(8),'a tank of the tank hall can give way')}
// the reactor goes: its vessel is gone, a hole where it stood, the lamps red, not in the main laboratory
{dzrBlow();run(3.4);const P_=dzrPits().react;ok(P_.core&&!raidPp((CMOB||[]).find(o=>o.id=='core')),'the vessel falls ('+[dzrS().blow,!!P_.core,mode,DZRLATE.length]+')');const a=dzrLv('hall',1),b=dzrLv('lab',1);ok(a[0]>a[1]*2&&b[1]>=b[0]*.9,'the lamps turn red, the main laboratory keeps its light')}
// ---------- the way out ----------
{const Y=j=>new Set([DZRWY[j],DZRWY[Math.max(0,j-1)],DZRWY[Math.min(10,j+1)]]);let okp=true;for(let j=0;j<10;j++)if(![...Y(j)].some(c=>Y(j+1).has(c)))okp=false;ok(okp&&DZRWY.length==11,'over the plates there is always a way');
 const W_=raidXWay(RAID[DZRID].X);ok(W_.len>9000,'a way out of '+Math.round(W_.len)+' px');for(let d=0;d<W_.len;d+=20){const q=raidXPt(W_,d);if(!dzrAt(q[0],q[1],14)){ok(false,'the way out leaves the floor at '+q[0].toFixed(0)+','+q[1].toFixed(0));break}}
 ok(DZRXF.length>14&&DZRXF.every(f=>dzrAt(f.at[0],f.at[1],0)),'what comes down comes down on the floor ('+DZRXF.length+')');
 R().x=null;for(const id in R().E)R().E[id].st=3;R().J=R().J_.length-1;raidXGo(R(),1);run(.3);ok(!!R().x&&dzrS().ex&&dzrFireK()==1,'it burns');const v=115*(p().sp||1);let t=0;while(R().x&&t<140){const q=raidXPt(R().x.W,Math.min(R().x.W.len,(p().xp||0)+46)),a=Math.atan2(q[1]-p().y,q[0]-p().x);p().x+=Math.cos(a)*v/30;p().y+=Math.sin(a)*v/30;push(p(),11);p().hp=p().mx;for(const z of zs)z.hp=0;zs=[];upd(1/30);t+=1/30}
 ok(R().fl.has('out')&&t>70,'who runs gets out ('+t.toFixed(0)+' s)');ok(dzrPits().brk.S.every(s=>s.st>1)&&dzrPits().lift.S[0].st>1,'behind them nothing of it is left');
 const g=(x,y)=>bl[(y/gs|0)*gw+(x/gs|0)];ok(g(560,1000)==1&&g(400,900)==1,'where the floor has fallen nobody looks for a way');dzrPitSet('brk',null,0);ok(!g(560,1000)&&!dzrPits().brk.S.some(s=>s.wb),'and when they start anew it lies there again')}
ok(!DZW.length,'no warnings at all '+DZW.slice(0,4).join(' | '));
// ---------- two players ----------
{const G=n=>({name:'P'+n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:CORD.length});S.prof=[G(2)];mapId=28;S.mp=28;setGM('c');LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},{inp:0,ac:S.prof[0],ci:1,v:1,rdy:1}]};startMP();const both=(x,y)=>PL.forEach((q,i)=>{q.x=x+i*26;q.y=y;q.hp=q.mx}),live=(s,f)=>{for(let i=0;i<s*30;i++){if(f)f();for(const q of PL){q.hp=q.mx;q.inv=1}upd(1/30)}};
 live(.5);ok(PL.length==2&&R(),'two start in the lift lobby');R().fl.add('riot');both(2600,2010);live(1);ok(zs.filter(z=>z.dzf).length>25,'the frozen stand there for two');both(1700,1700);live(.5);both(2016,980);live(.5);zs=[];for(const id in R().E)R().E[id].st=3;R().J=R().J_.length-1;dzrBlow(1);raidXGo(R(),1);live(1);PL[0].xp=7000;const q=raidXPt(R().x.W,7000);PL[0].x=q[0];PL[0].y=q[1];live(1.2,()=>{PL[0].x=q[0];PL[0].y=q[1]});const b=dzrPits().brk.S;ok(dzrLast(R())<3000&&b.filter(s=>s.st>1).length<b.length*.75,'the floor waits for the last of them ('+b.filter(s=>s.st>1).length+' plates gone)');zs=[]}
// ---------- other maps notice nothing ----------
{mapId=0;S.mp=0;setGM('f');start();for(let i=0;i<20;i++)upd(1/30);ok(!dzrIs()&&DZRTOP==0,'on another map all of it sleeps');const K=pvpKit({x:0,y:0,a:0},0),tx={width:40,height:10};K.box(-5,5,-20,20,0,8,'#fff','#888',{top:tx});ok(Math.abs(K.F[0].Ua[1]-1)<1e-9,'the kit lays pictures on tops as it always did')}
inp=inp0}
`, { width: 1280 });
process.exit(errs.length ? 1 : 0);
