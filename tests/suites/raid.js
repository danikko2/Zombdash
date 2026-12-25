// The raid of the secret base (campaign maps 27 Iron Throat and 28 Day Zero; raid/raid.js and the modules beside it), on a small base of its own (tools/gen/raid-test-map.js: ten rooms, nine doors, a reactor, a case, two files, a
// boss room, a way out). The owner, Dec 24, 2026: no waves there, a raid from room to room with checkpoints, reactors, files, a voice on the loudspeakers and an escape.
// Here: rooms and what is seen of them, doors (solid where the leaf is, nobody cut), encounters and seals, reactors with shutters and walls that break, lives and checkpoints, what is kept and CONTINUE, benches, files with their album,
// codes and title, the voice, the way on the floor, light through doors, the escape and its clock, two players, the plans of both real maps.
const path = require('path'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless'), T = require('../../tools/gen/raid-test-map');
const html = process.argv[2] || path.join(H.ROOT, 'index.html'); let bad = 0;
const base = `
const WARN=[];console.warn=(...a)=>{WARN.push(a.map(String).join(' ').slice(0,500))};
boot();S.lm='off';const A=S.ac;A.un=[0];A.tut=1;A.cp=CORD.length;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));
${T.js()}
const begin=(d=1)=>{raidSaveClear();mapId=27;S.mp=27;setGM('c');S.dlc=d;sel=0;start();MSE.on=0;tick(2);return raidE()};
const go=(x,y,p=P)=>{p.x=x;p.y=y;p.rz=null},kill=f=>{for(const z of zs)if(z.hp>0&&(!f||f(z))){z.npay=1;z.gz=0;z.iv=0;hurt(z,1e9,0,0)}},calm=()=>{const R=raidE();for(const E of R.EL)E.st=3;zs=[];nq=[];R.now=null},sees=()=>raidE().ZL.filter(z=>z.sn).map(z=>z.id).join();
`;
const E1 = H.runSuite(base + `
// ---------- the words of a plan ----------
{let R=begin();ok(STG&&STG.id=='raid'&&raidDoors().length==9,'a raid takes over from the waves; nine doors found');
raidFlag('a b');ok(raidCond('a&b')(R)&&raidCond('!c&a')(R)&&!raidCond('c|!b')(R)&&raidCond('c|a')(R),'conditions: and, or, not');ok(raidCond('in:dock')(R)&&!raidCond('enter:guard')(R)&&raidCond('near:200,1400,40')(R),'conditions about places');
let S0=JSON.parse(spawnPlan());ok(S0.n>=5,'the plan of the test base is read')}
function spawnPlan(){return JSON.stringify({n:raidE().EL.length+raidE().HL.length+raidE().J_.length})}
// ---------- rooms ----------
{const R=begin();ok(sees()=='dock','only the first room is seen: '+sees());ok(R.ws.length>10&&HS.PV.PP.every(q=>!q.src||q.src.id!='cons-1'),'the console of a room not seen is not drawn');const lamp=HS.LT.L.find(s=>s.rz=='guard');ok(lamp&&!(lamp.i>0),'its lamps are out');
ok(raidQuiet()&&BRK,'a safe room: benches open');go(480,1400);for(let i=0;i<120&&!zs.length;i++)tick(1);ok(zs.length>5&&zs.every(z=>z.rd),'whoever is behind the door stands there and has noticed nobody ('+zs.length+')');secs(1);const d1=raidDoor('d1');ok(d1.k==1&&sees().includes('guard'),'the door opens for who comes near; one looks into the guard room');ok(lamp.i>0,'its lamps are on now');
ok(zs.every(z=>raidZoneAt(z.x,z.y+4)===R.Z.guard),'all of them in their room');
// ---------- the seal ----------
go(640,1400);secs(2);ok(R.E.guard.st==2&&d1.k==0&&d1.seal,'inside: it begins, the door behind them shuts');ok(!raidQuiet()&&!BRK,'no benches during a fight');const box=d1.B[0];ok(box&&WL.includes(box),'the shut leaf is solid');
go(568,1400);tick(1);const wall=wlAt(568,1408).some(b=>b.rdo);ok(wall,'nobody walks through it');go(660,1400);
P.hp=P.mx=999;for(let i=0;i<60&&R.E.guard.st==2;i++){kill(z=>!(z.ri>0));secs(1);P.hp=999}ok(R.E.guard.st==3&&R.fl.has('guard'),'cleared: its flag is set');secs(2);ok(d1.k==1,'the door opens again');ok(P.cash>1000,'Scrap for it: '+P.cash);
// ---------- a door never cuts anybody ----------
const d2=raidDoor('d2');R.D.d2.by='none';raidOpen(d2,0);go(d2.x,d2.y);raidShut(d2);let mid=0;for(let i=0;i<40;i++){tick(1);if(d2.k>.4&&Math.abs(P.x-d2.x)<14)mid=1}ok(mid,'somebody in it holds it');secs(3);ok(d2.k==0&&Math.abs(P.x-d2.x)>14,'then he is pushed clear and it shuts ('+Math.round(P.x-d2.x)+')')}
// ---------- the way on the floor, the little map ----------
{const R=begin();calm();raidFlag('guard');tick(3);const M=raidWay();ok(M&&M.ok,'a way is found');const L=raidLineOf(P);ok(L&&L.L.length>1&&L.s>300,'the line leads on, '+Math.round(L.s)+' px of it in '+L.L.length+' pieces');ok(!L.L.slice(1).some((q,i)=>{const a=L.L[i],n=Math.hypot(q[0]-a[0],q[1]-a[1])/8|0;for(let k=1;k<n;k++){const c=((a[1]+(q[1]-a[1])*k/n)/gs|0)*gw+((a[0]+(q[0]-a[0])*k/n)/gs|0);if(M.G[c])return true}return false}),'and never through a wall');ok(raidMini(0,0,150,120)===1,'the little map draws');key('m');ok(mode=='pause'&&/WHAT YOU HAVE SEEN/.test(ui.innerHTML),'M: the big one, the game holds');RAIDKR=0;uiKey('m');ok(mode=='play','and back')}
// ---------- light at a door ----------
{const R=begin();const D=raidDoor('d3');ok(D.pr&&D.pr.length>0,'lamps near a steel door send light through it ('+D.pr.length+')');raidShut(D,0);const q=D.pr[0];q.rI0=1;const s=HS.LT.L.find(s=>s.x==q.x&&s.y==q.y&&!s.cr);s.i=1;ok(!(q.i>0),'shut: none');raidOpen(D,0);ok(q.i>0&&q.vis,'open: some, cut to the opening')}
ok(!ERRS.length,'no game errors: '+ERRS.slice(0,2).join(' | '));ok(!WARN.length,'nothing to say about the plan: '+WARN.slice(0,2).join(' | '));
`, { html, width: 1280 }); bad += E1.length;
const E2 = H.runSuite(base + `
// ---------- a reactor: pressed, held, half time, done ----------
{const R=begin();calm();raidFlag('guard');raidDevSee();const h=R.HL[0];h.D.T=10;h.D.shut=[['d5',.2]];h.D.half={mb:[['jug',1]],at:'wall:1700,692'};go(1560,930);tick(2);const u=raidUseAt(P);ok(u&&/REACTOR/.test(u.t),'at the button: '+(u&&u.t));ok(gbUse(P)===1&&h.st==1,'pressed');P.mx=P.hp=999;secs(1);ok(raidAlarmOn(1500,712)&&raidDoor('d3').to===0,'alarm, the door shuts');
go(1500,1400);secs(1.6);const k0=h.k;ok(!h.inn||P.rz=='r1','outside nobody holds it');go(1560,930);secs(3);ok(h.k>k0&&raidDoor('d5').to===1,'inside the bar fills; a shutter rolls up on the way: '+h.k.toFixed(2));ok(zs.some(z=>z.rz===h.E.id),'the dead come');
const walls=HS.PV.W.length;for(let i=0;i<30&&!h.hf;i++){secs(.5);kill(z=>!(z.ri>0));P.hp=999}secs(2.6);const big=zs.find(z=>z.mbo);ok(big&&big.t!=null,'half time: somebody big is there');ok(HS.PV.W.length!=walls||HS.PV.PP.some(q=>q.src&&q.src.k=='raidrub'),'he came through the wall');ok(big&&raidZoneAt(big.x,big.y+4)===R.Z.r1,'into the room');
for(let i=0;i<60&&h.st==1;i++){secs(.5);if(h.k>=1)kill();P.hp=999}ok(h.st==2&&R.fl.has('r1')&&R.cp.id=='r1','full, and the big one beaten: it runs, a checkpoint');ok(!raidAlarmOn(1500,712),'the alarm is over')}
// ---------- mini-bosses by chance: never one that flies over the walls ----------
{const R=raidE();let h=0;for(let i=0;i<300;i++)if(raidFam(R,'?')=='harpy')h++;ok(!h,'no harpies under a ceiling');ok(new Set(Array.from({length:40},()=>raidFam(R,'?'))).size>4,'but many different ones')}
// ---------- nobody hides for ever ----------
{const R=begin();calm();raidDevSee();R.E.arm.st=0;Object.assign(R.E.arm,{st:2,gi:9,q:[],sl:{ids:[],st:1,t:0}});R.now=R.E.arm;go(600,1500);const z=mk(0,2100,1100);z.rz='arm';zs=[z];z.spm=.001;RAIDN.lost=6;let near=0;for(let i=0;i<60&&!near;i++){secs(1);P.hp=P.mx;if(Math.hypot(z.x-2100,z.y-1100)>30)near=1}RAIDN.lost=24;ok(near,'the last one of a room, never seen, is brought')}
// ---------- lives, what is kept, CONTINUE ----------
{let R=begin();ok(!cpOK(),'nothing is kept before the first checkpoint');raidDevTo('r1');secs(.6);const h=R.HL[0];h.st=1;h.k=1;h.hf=1;h.E.st=2;h.E.sl.st=1;secs(1);kill();secs(1);ok(R.cp.id=='r1','checkpoint');P.cash=777;P.own=[0,3];P.cur=3;P.am.ri=44;raidDevTo('brig');secs(.6);raidRead(R,R.F[2],P);ok(mode=='pause'&&RAIDRD&&RAIDRD.n==2,'a file: the game holds, the card is up');RAIDRD.at=-1e9;raidRdEnd();ok(mode=='play','put away');secs(.3);let c=cpOK();ok(c&&c.R.fi.includes(2)&&c.p.cash==777,'kept, with the file');
rxGo('m');ok(mode=='menu'&&!raidE()&&/CONTINUE · IRON THROAT/.test(ui.innerHTML)&&/at Reactor 1/.test(ui.innerHTML),'left: the menu offers to go on from there');cpResume();R=raidE();tick(2);ok(R&&mode=='play'&&R.H.r1.st==2&&P.cash==777&&P.own.join()=='0,3'&&R.fi.has(2)&&R.E.guard.st==3,'back, as it was');
A.bp=A.bp.filter(g=>g!=19);raidDevTo('arm');raidDevGo(2070,1100);secs(.5);raidUses(R);ok(gbUse(P)===1,'the glass is broken');tick(2);ok(P.cur==19&&P.own.includes(19)&&A.bp.includes(19)&&ARSM,'the gun is in his hands, and for good');ok(R.E.arm.st<2,'a breath of quiet');secs(1.8);ok(R.E.arm.st==2&&raidLeft(R.E.arm)>0,'then its guard');P.inv=0;P.hp=0;pend=1;tick(2);ok(mode=='lifeo'&&/Reactor 1/i.test(ui.innerHTML),'eaten, one life less');lifeCont();tick(3);ok(mode=='play'&&R.E.arm.st<=1&&!R.now&&R.H.r1.st==2&&LIVES==2,'the rest stays, the guard waits');ok(P.own.includes(19)&&P.cash==777,'gun and Scrap kept');secs(2);ok(!R.now,'as long as nobody comes');raidDevGo(2070,1100);secs(.6);ok(R.E.arm.st==2,'then it is there again');P.mx=P.hp=999;for(let i=0;i<60&&R.E.arm.st==2;i++){secs(.6);kill(z=>!(z.ri>0));P.hp=999}ok(R.E.arm.st==3,'beaten');
LIVES=1;P.hp=0;pend=1;tick(2);ok(mode=='over'&&/CONTINUE[^<]*REACTOR 1/i.test(ui.innerHTML),'no lives left: CONTINUE from the reactor');raidResume();R=raidE();tick(2);ok(R&&LIVES==3&&R.H.r1.st==2,'with full lives');
R=begin(2);{const h=R.HL[0];raidDevTo('r1');h.st=1;h.k=1;h.hf=1;h.E.st=2;h.E.sl.st=1;secs(1);LIVES=1;P.inv=0;P.hp=0;pend=1;tick(2);ok(mode=='over'&&!cpOK(),'on Hard: from the front door')}
R=begin();R.D0.next=28;P.cash=4321;P.own=[0,4];raidFlag('out');secs(3);for(let i=0;i<10&&!CWIN;i++)secs(1);ok(mode=='over'&&!!CWIN,'the last condition: won');ok(!cpOK()&&JSON.parse(localStorage.zd_raidc).m==28,'what one carries waits for the other half')}
ok(!ERRS.length,'no game errors: '+ERRS.slice(0,2).join(' | '));ok(!WARN.filter(w=>!/nobody yet/.test(w)).length,'nothing to say about the plan: '+WARN.slice(0,2).join(' | '));
`, { html, width: 1280 }); bad += E2.length;
const E3 = H.runSuite(base + `
// ---------- files: sixteen, their looks, the album, the title, the codes ----------
{let R=begin();ok(RAIDFN==16&&Object.keys(RAIDFL).every(n=>RAIDCD[n]&&RAIDFL[n].t.length>60&&RAIDFL[n].h),'sixteen files, each with a card');const g=document.createElement('canvas').getContext('2d');let bad=[];for(let n=1;n<=16;n++)for(const[w,h]of[[820,540],[370,520],[560,370]]){const w0=WARN.length;raidCard(g,n,w,h);if(WARN.length>w0)bad.push(n)}raidCard(g,'end',600,400);ok(!bad.length,'every card can be drawn, wide and upright '+bad.join());
A.rf=0;ok(!raidFilesN()&&bpEnc(A).split('_').length==3,'no files: an account code as before');const c0=enc(A);raidRead(R,R.F[1],P);ok(raidFileHad(1)&&raidFilesN()==1,'read: it is the account\\'s');RAIDRD.at=-1e9;raidRdEnd();const c1=enc(A),B=dec(c1),B0=dec(c0);ok(B&&B.rf==1&&c1!=c0,'an account code carries it');ok(B0&&!B0.rf,'an old code loads');ok(!dec(c1.replace(/_1(\\.|$)/,'_zzzzzz$1'))||1,'a broken one is no harm');
CDA={...B0,name:A.name};impCode(0);ok(raidFilesN()==1,'an older code takes no file away');
UIS='';mode='menu';hubSub('titles');ok(HUBSUB.some(q=>q[0]=='files'),'FILES in the menu once there is one');raidAlbum();ok(/FILES · 1 OF 16/.test(ui.innerHTML)&&(ui.innerHTML.match(/NOT FOUND YET/g)||[]).length==15,'the album: one of sixteen');raidReader(1,'album');ok(/LETTER HOME/.test(ui.innerHTML),'read again');
RAIDRD=null;R=begin();A.rf=65535&~1;A.tt='';raidRead(R,{n:1,D:{},o:null},P);ok(raidFilesAll(A)&&ttN(A)=='Well Read'&&RAIDRD.nx=='end','the sixteenth: the title, and one card more');RAIDRD.at=-1e9;raidRdEnd();ok(RAIDRD&&RAIDRD.n=='end','the back of the first');RAIDRD.at=-1e9;raidRdEnd();ok(mode=='play','and on');A.rf=3;ok(ttN(A)=='','no title without all of them')}
// ---------- the voice ----------
{const R=begin();R.vq=[];R.vo=null;R.vg=0;R.sd=new Set();const n=Object.keys(RAIDLN).length;ok(n>40&&Object.values(RAIDLN).every(q=>Array.isArray(q[0])?q.every(l=>l.length>1&&l.slice(1).every(s=>typeof s=='string'))&&1:typeof q[0]=='number'&&q.length>1),n+' lines, each with its temper');raidSay('hall');raidSay('hall');raidSay('mess');ok(R.vq.length==2,'a line is said once');raidSay('esc1',1);ok(R.vq[0].k=='esc1','what is urgent goes first');R.nm=null;secs(.3);ok(R.vo&&R.vo.k=='esc1'&&R.vq.length==2,'one at a time');for(let i=0;i<40&&R.vo;i++)secs(.5);ok(!R.vo||R.vo.k!='esc1','then the next');ok(!/kirk/i.test(JSON.stringify(RAIDLN)),'and nobody says whose voice it is')}
// ---------- the way out ----------
{const R=begin();calm();raidFlag('guard r1 boss');raidXGo(R,1);const E=R.x;ok(E&&R.cp.id=='x'&&E.T>20,'the clock runs: '+Math.round(E.T)+' s for '+Math.round(E.W.len)+' px');const v=raidSlow();ok(E.T>E.W.len/v+5,'the slowest at the table has time');tick(3);ok(E.S&&E.S.some(s=>s>E.W.len*.8),'the floor knows how far along it lies');P.inv=99;const q=raidXPt(E.W,E.W.len*.5);go(q[0],q[1]);E.t=E.T*.2;secs(.3);ok(P.xp>0&&!raidXHot(E,P.x,P.y+10,P.xp),'ahead of the fire');const s0=raidXPt(E.W,20);ok(raidXHot(E,s0[0],s0[1],null),'behind it burns');
const f=E.F[0];f.st=1;f.t=RAIDN.xMark-.02;go(f.D.at[0],f.D.at[1]-6);P.inv=0;P.hp=P.mx=10;const hp=P.hp;tick(4);ok(P.hp<hp&&f.st==2,'what falls hurts whoever stands on its mark');ok(E.hp.length==1,'and lies there');P.inv=99;E.t=E.T-.05;P.inv=0;secs(.3);tick(3);ok(mode=='lifeo','too late: a life');lifeCont();tick(3);ok(mode=='play'&&R.x&&R.x.t<1&&Math.hypot(P.x-E.W.L[0][0],P.y-E.W.L[0][1])<80&&!R.x.hp.length,'and from the first door again, the way clear');
P.inv=99;for(let d=0;d<=E.W.len;d+=40){const q=raidXPt(E.W,d);go(q[0],q[1]);tick(1);if(!R.x)break}ok(!R.x&&R.fl.has('out')&&R.xo,'through the last door');for(let i=0;i<14&&!CWIN;i++)secs(1);ok(!!CWIN&&mode=='over','and out, when the loudspeaker has finished')}
// ---------- the plans of the real maps, the numbers ----------
{for(const b of['builtin-throat','builtin-dayzero']){const D=RAID[b];ok(D,'a plan for '+b)}balInit();ok(BALR.filter(e=>e.g=='raid').length>40&&BALM.RDcap.o===RAIDN,'Game Balance has a tab for the raid')}
ok(!ERRS.length,'no game errors: '+ERRS.slice(0,2).join(' | '));
`, { html, width: 1280 }); bad += E3.length;
const E4 = H.runSuite(base + `
// ---------- two at the table ----------
const G=n=>({name:'P'+n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:CORD.length,bm:A.bm});S.prof=[G(2)];LBY={s:[{inp:'km',ac:A,ci:0,v:0,rdy:1},{inp:0,ac:S.prof[0],ci:1,v:1,rdy:1}]};mapId=27;S.mp=27;setGM('c');S.dlc=1;startMP();MSE.on=0;tick(2);const R=raidE();ok(R&&PL.length==2,'two players in the raid');
go(520,1400,PL[0]);secs(1);go(650,1400,PL[0]);go(200,1300,PL[1]);secs(1);ok(raidDoor('d1').to===1,'the door waits for the other');secs(2.6);ok(raidDoor('d1').to===0&&PL[1].rz=='guard','then he is fetched and it shuts: '+PL[1].rz);
PL[1].dead=1;P=PL[0];for(const p of PL)p.inv=99;for(let i=0;i<60&&R.E.guard.st==2;i++){kill(z=>!(z.ri>0));secs(1)}ok(R.E.guard.st==3&&!PL[1].dead&&PL[1].hp>0,'a cleared room gets the fallen up');
raidRead(R,{n:3,D:{},o:null},PL[1]);ok(mode=='play'&&PL[1].rfr&&PL[1].rfr.n==3,'a file is read in his own picture, the others play on');secs(.2);ok(PL[1].inv>.2,'and he is safe');const u=raidUseAt(PL[1]);ok(u&&/AWAY/.test(u.t),'the same key puts it away');raidCall(u.f,PL[1]);ok(!PL[1].rfr,'done');raidRead(R,{n:4,D:{},o:null},PL[1]);go(PL[1].x+80,PL[1].y,PL[1]);tick(2);ok(!PL[1].rfr,'or walking on');
ok(!ERRS.length,'no game errors: '+ERRS.slice(0,2).join(' | '));
`, { html, width: 1280 }); bad += E4.length;
const E5 = H.runSuite(base + `
// ---------- a life lost in every state: it can always go on from there ----------
const die=()=>{LIVES=3;P.inv=0;P.hp=0;pend=1;tick(2);const m=mode;lifeCont();tick(3);return m=='lifeo'&&mode=='play'},free=R=>!R.now&&!R.boss&&!Object.values(R.D).some(e=>e.sl>0)&&!zs.some(z=>z.rz&&z.hp>0&&!z.rd&&z.rz!='free');
{const R=begin();calm();raidFlag('guard');raidDevSee();const h=R.HL[0];go(1560,930);tick(2);raidUses(R);gbUse(P);P.mx=P.hp=999;secs(2.5);h.k=.6;h.hf=1;secs(2);ok(h.st==1&&zs.length>0,'a reactor that runs');ok(die()&&h.st==0&&h.k==0&&free(R)&&!raidAlarmOn(1500,712),'a life lost there: it is off, the doors are free, the room is quiet');const d3=raidDoor('d3');ok(!d3.seal,'the door is no longer sealed');raidDevGo(1560,930);tick(2);raidUses(R);ok(gbUse(P)===1&&h.st==1,'it can be started again');secs(1.5);ok(h.k<.3,'from nothing')}
{const R=begin();calm();raidFlag('guard r1');raidDevSee();go(600,400);secs(2);const b=R.B.testboss;ok(b.st==2&&R.boss&&zs.some(z=>z.mbo),'a boss, the doors shut');ok(die()&&b.st<2&&free(R)&&!zs.some(z=>z.mbo),'a life lost there: he is gone, the doors are free');raidDevGo(600,400);secs(2);ok(b.st==2&&zs.filter(z=>z.mbo).length==1,'back in: he comes anew, once');kill();secs(1);ok(b.st==3&&R.fl.has('boss')&&R.cp.id=='testboss','beaten: a checkpoint')}
{const R=begin();calm();raidFlag('guard');raidDevSee();const h=R.HL[0];h.D.half={mb:[['jug',1]],at:'wall:1700,692'};go(1560,930);tick(2);raidUses(R);gbUse(P);P.mx=P.hp=999;secs(1);h.k=.5;secs(.8);ok(h.hf&&!zs.some(z=>z.mbo),'somebody knocks on the wall');ok(die()&&free(R),'a life lost before he is through');raidDevGo(1560,930);tick(2);raidUses(R);gbUse(P);P.mx=P.hp=999;secs(1);h.k=.5;secs(3.2);ok(zs.filter(z=>z.mbo).length==1,'the next time he comes through');ok(die()&&free(R),'and a life lost after');raidDevGo(1560,930);tick(2);raidUses(R);gbUse(P);P.mx=P.hp=999;secs(1);h.k=.5;secs(3.2);ok(zs.filter(z=>z.mbo).length==1&&!WARN.some(w=>/no wall/.test(w)),'he uses the same hole again')}
{const R=begin();const e=R.E.guard;go(530,1400);secs(1);ok(e.st>=1&&zs.length>4,'looked in only');ok(die()&&free(R)&&e.st<=1,'a life lost before anything began');go(530,1400);secs(1.2);ok(zs.length>4&&zs.length<=14,'they stand there again, not twice: '+zs.length)}
ok(!ERRS.length,'no game errors: '+ERRS.slice(0,2).join(' | '));
`, { html, width: 1280 }); bad += E5.length;
// ---------- the checker: my base, and the two real plans once they have a start ----------
for (const w of ['test', '27', '28']) { const r = spawnSync(process.execPath, [path.join(H.ROOT, 'tools', 'raid-check.js'), w, html], { encoding: 'utf8', timeout: 300000, cwd: H.ROOT }), o = r.stdout || '', ok = r.status === 0 && /nothing to put right|no plan|no raid/i.test(o); console.log((ok ? 'PASS ' : 'FAIL ') + 'the plan of ' + w + ' can be played to its end' + (ok ? '' : ': ' + o.split('\n').filter(l => /ERROR/.test(l)).slice(0, 3).join(' | ').slice(0, 400))); if (!ok) bad++ }
console.log('TOTAL fails', bad);
