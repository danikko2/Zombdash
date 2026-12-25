// The secret base's own zombies (types 51 to 55; zombies/horror-numbers.js and the modules beside it). The owner, Dec 24, 2026: "some special new very hard zombie types get creative with a couple of these."
// Night Shift (asleep, blind, hears everything), Riot Line (shields side by side), Paramedic (gets the dead up again), Helpful Stranger (looks like a survivor), Thin Air (hardly to be seen).
// Here: their rows, how they are put on a map (HRRSP), what each does that no other zombie does, its answer, and that everything the game does to zombies reaches them too. Run on an arena of its own (no waves).
const H = require('../../tools/lib/headless');
H.runSuite(`
boot();
const HA=(walls,st,w,h)=>{const J={format:'zombdash-map',version:3,name:'Arena',tileSize:32,width:w||60,height:h||50,ground:'concrete',walls:(walls||[]).map(q=>({style:'concrete',x:q[0],y:q[1],w:q[2],h:q[3]})),playerStart:{x:(st||[960,800])[0],y:(st||[960,800])[1]}};
 const rd=cmRead(JSON.stringify(J));if(!rd.doc)throw new Error('arena: '+(rd.errors||[]).join('; '));CMPTD=rd.doc;GMD='f';S.sw=1;S.dlf=1;sel=0;mapId=CMPTK;keys={};mouse.d=0;start();BRK=null;mode='play';ui.innerHTML='';toSp=1;spT=1e9;zs=[];nq=[];wave=8;P=PL[0];P.own=WP.map((q,i)=>i);amInit(P);P.hp=P.mx;P.a=0;ft=0;tick(3);zs=[];return P};
const put=L=>{zs.push(...L);return L};
const errs0=()=>HRRE.size+(typeof ERRS!='undefined'?ERRS.length:0);
// ---------- the rows ----------
ok([51,52,53,54,55].every(t=>ZT[t]&&ZT[t].hrr)&&ZT[51].n=='Night Shift'&&ZT[52].n=='Riot Guard'&&ZT[53].n=='Paramedic'&&ZT[54].n=='Helpful Stranger'&&ZT[55].n=='Thin Air','types 51 to 55 are the five, in this order');
ok([51,52,53,54,55].every(t=>!ZC[t]&&!MBT[t]&&DROPT[t]&&ZV[t]&&SF[ZV[t]]&&ZS[t]&&typeof HRRSP[t]=='function'),'no wave can pick one (not in ZC); each has drops, a voice, a figure and a way to be put on a map');
ok([51,52,53,54,55].every(t=>ZT[t].v>=ZT[2].v),'they pay well: '+[51,52,53,54,55].map(t=>ZT[t].n+' '+ZT[t].v).join(', '));
{HA();const L=[];for(const t of [51,52,53,54,55]){const q=HRRSP[t](400+t*4,400,t==52?5:t==55?9:2,{a:0});L.push(q.length);put(q)}ok(L.join()=='2,6,2,2,3','HRRSP makes them: 2 sleepers, a line of 5 and its sergeant, 2 paramedics, 2 strangers, never more than 3 Thin Airs ('+L.join()+')');ok(HRRSP[55](500,500,1).length==0,'while three are about, no fourth');
 for(const z of zs)ok(z.hp>0&&z.hrr&&z.gz=='hrr',ZT[z.t].n+' has health '+z.hp.toFixed(0));secs(4);ok(errs0()==0,'four seconds with all of them about: no errors '+[...HRRE].join())}
// ---------- Night Shift ----------
{HA(null,[300,800]);const[z]=put(HRRSP[51](900,800,1));secs(3);ok(z.ns.st=='s'&&Math.hypot(z.x-900,z.y-800)<8,'a sleeper sleeps on while nothing is to be heard');
 P.x=870;P.y=800;P._nx=870;P._ny=800;secs(2.5);ok(z.ns.st=='s'||z.ns.st=='q','standing still right beside it: silent');
 P.x=300;P.y=800;tick(2);P.cur=11;nshHear(P.x,P.y,nshLoud(P,11),P,'gun');ok(z.ns.st=='s','a crossbow 600 px away: not heard');nshHear(500,800,430,P,'gun');ok(z.ns.st=='w','a shotgun 400 px away wakes it');secs(HRRN.nsh.wake+.2);ok(z.ns.st=='r','then it runs');
 let vm=0;for(let i=0;i<40;i++){const x=z.x,y=z.y;tick(1);vm=Math.max(vm,Math.hypot(z.x-x,z.y-y)/.016)}ok(vm>209&&vm<330,'faster than any survivor, however hurried: '+vm.toFixed(0)+' px a second');
 secs(2.2);ok(Math.hypot(z.x-500,z.y-800)<70&&P.hp==P.mx,'to the place of the noise, not to the player ('+z.x.toFixed(0)+', '+z.y.toFixed(0)+')');ok(z.ns.st=='l'||z.ns.st=='h','there it hits and listens');secs(9);ok(z.ns.st=='b'||z.ns.st=='s','and goes back to bed after a while: '+z.ns.st);secs(16);ok(z.ns.st=='s'&&Math.hypot(z.x-900,z.y-800)<30,'asleep where it slept before ('+z.x.toFixed(0)+', '+z.y.toFixed(0)+')')}
{HA(null,[600,800]);const[z]=put(HRRSP[51](900,800,1));tick(2);nshHear(600,800,430,P,'gun');P.hp=P.mx;secs(2.6);ok(P.mx-P.hp==3,'whoever stays where he made the noise is hit for '+(P.mx-P.hp)+' hearts');
 HA(null,[600,800]);S.df=1;P.mx=P.hp=3;const[y]=put(HRRSP[51](900,800,1));tick(2);nshHear(600,800,430,P,'gun');secs(2.6);ok(P.hp==1,'whoever is whole lives through one blow, on Hard and with three hearts too');S.df=0;
 HA(null,[300,300]);const[v]=put(HRRSP[51](900,800,1)),w=mk(2,606,806);zs.push(w);tick(2);for(let i=0;i<170;i++){if(i%20==0)nshHear(w.x,w.y,430,P,'gun');tick(1)}ok(!(w.hp>0),'a zombie standing where the noise was falls too')}
{HA(null,[300,300]);const L=put(HRRSP[51](900,800,4)),z=L[0],h0=z.hp;tick(2);P.cur=11;hurt(z,5,50,0);ok(h0-z.hp>=14.9,'asleep, a hit does '+HRRN.nsh.sx+' times the damage');ok(L.slice(1).every(q=>q.ns.st=='w'),'and its scream wakes all the others near')}
{HA(null,[700,800]);const[z]=put(HRRSP[51](900,800,1));keys={d:1};let st='';for(let i=0;i<260&&z.ns.st!='w'&&z.ns.st!='r';i++){tick(1);st=z.ns.st}keys={};ok(z.ns.st=='w'||z.ns.st=='r','walking right up to one at full speed wakes it (at '+Math.hypot(P.x-z.x,P.y-z.y).toFixed(0)+' px)')}
// ---------- Riot Line ----------
{HA(null,[960,1100]);const L=put(HRRSP[52](960,500,5,{a:Math.PI/2}));tick(5);ok(RIOL.length==1&&RIOL[0].M.length==5&&RIOL[0].sg,'one line of five with a sergeant behind it');secs(3);const R=RIOL[0];ok(R.st=='march'&&R.y>560,'it has seen somebody and marches ('+R.y.toFixed(0)+')');
 const X_=R.M.map(z=>z.x).sort((a,b)=>a-b),g=X_.slice(1).map((x,i)=>x-X_[i]);ok(Math.max(...g)<44&&Math.min(...g)>18&&Math.max(...R.M.map(z=>Math.abs(z.y-R.y)))<14,'side by side: gaps '+g.map(q=>q.toFixed(0)).join(' '));
 const z=R.M[2],h=z.hp,s=z.ri_.sh;hurt(z,6,0,-70);ok(z.hp==h&&z.ri_.sh<s,'a shot from the front rings off the shield');hurt(z,6,0,70);ok(z.hp<h,'one from behind does not');const h2=z.hp;boom(z.x,z.y+30,30);ok(z.hp>h2-8,'an explosion before the shields hardly hurts ('+(h2-z.hp).toFixed(1)+' of 30)');
 for(let i=0;i<60&&z.ri_.sh>0;i++)hurt(z,6,0,-70);ok(z.ri_.sh<=0&&z.hp>0,'enough of it and the shield breaks');const h3=z.hp;hurt(z,3,0,-70);ok(z.hp<h3,'then he can be hurt from the front');
 hurt(R.sg,999,0,60);secs(.2);ok(!RIOL.length&&R.M.every(q=>!q.ri_.L),'without the sergeant the line falls apart')}
// ---------- Paramedic ----------
{HA(null,[960,1300]);const[m]=put(HRRSP[53](960,500,1)),w=mk(0,900,560);zs.push(w);tick(2);const h=w.m0;hurt(w,999,0,-10);ok(MDCD.length==1,'who falls near a paramedic is remembered');secs(.1);let up=null;for(let i=0;i<700&&!up;i++){tick(1);up=zs.find(q=>q.t==0&&q.hp>0)}ok(up&&up.hp>h*1.2,'and is got up again, stronger: '+(up?up.hp.toFixed(1):'-')+' of '+h.toFixed(1));
 hurt(up,999,0,-10);let two=0;for(let i=0;i<500;i++){tick(1);if(zs.some(q=>q.t==0&&q.hp>0))two=1}ok(!two,'only once')}
{HA(null,[960,1300]);const[m]=put(HRRSP[53](960,500,1)),o=[mk(0,930,520),mk(2,1000,480)];zs.push(...o);tick(2);m.ha=0;for(let i=0;i<30&&m.hp>0;i++){m.ha=0;hurt(m,3,60,0)}ok(!(m.hp>0),'hit in the pack from behind it goes off');ok(o.every(q=>q.hst>1),'and everybody round him stands still');const x=o.map(q=>q.x);secs(1);ok(o.every((q,i)=>Math.abs(q.x-x[i])<6),'for two seconds');secs(1.6);ok(o.every(q=>!(q.hst>0)&&!q.gz),'then they go on')}
// ---------- Helpful Stranger ----------
{HA(null,[400,800]);const[z]=put(HRRSP[54](900,800,1,{a:Math.PI}));tick(5);ok(z.mi.st=='sit'&&z.mi.ci!=null&&!PL.some(p=>(p.ci||0)==z.mi.ci),'looks like '+CH[z.mi.ci].n+', whom nobody plays');secs(3);ok(z.mi.st=='sit'&&PL.length==1,'sits there while nobody is near');
 P.x=800;tick(2);ok(z.mi.st=='hello','somebody near: a friendly line');secs(HRRN.mim.hold+.1);ok(z.mi.st=='unf','then it unfolds');secs(HRRN.mim.unf+.1);ok(z.mi.st=='hunt'||z.mi.st=='reach','and hunts');P.hp=P.mx=10;let held=0;for(let i=0;i<400;i++){tick(1);if(z.mi.st=='hold')held=1}ok(held&&P.hp<10,'it reaches from afar, holds and throws ('+P.hp+' of 10 hearts left)')}
{HA(null,[400,800]);const[z]=put(HRRSP[54](900,800,1,{a:Math.PI}));tick(3);const h=z.hp;let n=0;while(z.hp>0&&n<20){hurt(z,WP[3].d,40,0);n++;if(z.mi.st!='sit')break}ok(n<=1&&h-z.hp>WP[3].d*4,'shot from afar while it sits, it takes '+HRRN.mim.frail+' times the damage')}
// ---------- Thin Air ----------
{HA(null,[960,800]);P.a=0;const[z]=put(HRRSP[55](700,800,1));let k=0;P.hp=P.mx=10;for(let i=0;i<900&&P.hp==10;i++){tick(1);if(z.gd.st=='knife')k=k||i}ok(k&&P.hp<10&&Math.abs(hrrA(Math.atan2(z.y-P.y,z.x-P.x)-P.a))>1,'he comes from behind, the knife shows first, then he strikes');hurt(z,2,10,0);ok(z.gd.see>1.5,'hit, he is seen for two seconds');secs(2.2);ok(!(z.gd.see>0),'then gone again')}
// ---------- all of them ----------
{HA(null,[960,800]);const L=[];for(const t of [51,52,53,54,55])L.push(...HRRSP[t](200+(t-51)*350,300,t==52?3:1,{}));put(L);for(const z of L){z.fz=1;z.brn=2;z.brd=1;z.brk=0;z.bro=P;z.brg=15}secs(1);ok(errs0()==0,'frozen, on fire: no errors '+[...HRRE].join());for(const z of L)if(z.hp>0)hurt(z,9999,1,0);for(const z of L)for(let i=0;i<9&&z.hp>0;i++)hurt(z,9999,-60*Math.cos(z.ha),-60*Math.sin(z.ha)),hurt(z,9999,60*Math.cos(z.ha),60*Math.sin(z.ha));ok(L.every(z=>!(z.hp>0)),'every one of them can be killed');secs(1);ok(errs0()==0,'no errors at all '+[...HRRE].join()+(typeof ERRS!='undefined'?ERRS.slice(0,2).join(' | '):''))}
`, { width: 1280 });
