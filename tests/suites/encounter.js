// Boss encounters (bosses/encounters.js): the Warehouse's robot in his glass sorting room. The room (tools/gen/warehouse-enclosure.js)
// keeps everyone out and nobody spawns in it; he sorts boxes from belt to belt (a bounded pool of boxes); in the campaign the belts
// drain in the break before wave 20, then his introduction plays (its lines in order, the visor red, the glass panel broken: gone from
// the walls and the way-finding grid), then the usual survivor boss fight with his red visor; beaten, his lines and the usual win.
// A restart puts it all back; the dev key (Boss intro key) and split screen; Free Play starts as the campaign left it (panel broken,
// robot gone); other maps have none.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();S.ac.cp=8;S.ac.un=[0,2,3];S.lm='off';for(let d=0;d<3;d++)bmSet(S.ac,d,SEC[0].m[0]);
const SX=448;   // the map grew 448 px west (tools/gen/warehouse-dock-yard.js): the room and everything by it are 448 px east
const inRoom=(x,y,R)=>x>R[0]&&x<R[2]&&y>R[1]&&y<R[3];
const keep=(x,y)=>{for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx;p.inv=5;if(x!=null){p.x=x;p.y=y}}};

// ---------- built: the room, his belts, his boxes ----------
setGM('c');mapId=1;S.mp=1;sel=0;start();ok(HS.CM=='builtin-warehouse','a campaign run on the Warehouse');
let E=HS.EN;const D=E&&E.D;
ok(E&&E.ph=='work'&&D.ci==MUN[1]&&E.B.length==3&&E.B.every(b=>b.o&&b.o._cv===b),'the Warehouse has its encounter: the robot at work, three belts run by it');
const R=D.room,G=WL.filter(w=>w[1]>=R[1]-2&&w[1]+w[3]<=R[3]+2&&w[0]>=R[0]-2&&w[0]+w[2]<=R[2]+2&&(w[1]>=846||w[0]>=830));
const docW=cmRead(JSON.stringify(BIMF[1])).doc.walls.filter(w=>w.s=='sglass'||w.s=='sgdoor');
ok(docW.length==6&&docW.every(w=>WL.some(e=>e[0]===w.x&&e[1]===w.y&&e[2]===w.w&&e[3]===w.h&&e[4]!=2)),'the six glass walls (safety glass and the locked door) are walls people and bullets meet');
ok((HS.NS||[]).some(r=>r[0]==R[0]&&r[1]==R[1]&&r[2]==R[2]&&r[3]==R[3]),'nobody spawns in the room (a no-spawn zone)');
ok(!zs.some(z=>z.t==15),'he is not one of the zombies: nothing targets him, nothing can hurt him');
{const B={x:544+SX,y:880};let ins=0;for(let f=0;f<60;f++){B.y-=4;push(B,12);if(B.y<858)ins=1}ok(!ins,'nobody gets in through the glass (pushed back at its face)')}
{bs.push({x:544+SX,y:900,vx:0,vy:-900,l:.7,d:1,o:P,g:0});const B=bs[bs.length-1];let my=900;for(let f=0;f<40&&bs.includes(B);f++){tick(1);my=Math.min(my,B.y)}ok(!bs.includes(B)&&my>840,'the glass stops bullets ('+Math.round(my)+')')}
// he sorts: boxes in, boxes out; the pool never runs out; the in-belt never piles up
{let maxIn=0,maxOn=0,out=0,took=0,spots={};const f0=encFree;encFree=b=>{out++;f0(b)};
 for(let f=0;f<Math.round(90/.016);f++){if(f%30==0)keep(650+SX,1000);tick(1);const I=E.B.find(b=>b.k=='in');maxIn=Math.max(maxIn,I.B.length);maxOn=Math.max(maxOn,E.pool.filter(b=>b.on).length);
  if(E.A.box)took=1;for(const k in D.spots){const s=D.spots[k];if(Math.hypot(E.A.x-s[0],E.A.y-s[1])<3)spots[k]=1}if(f%600==0)zs=zs.filter(z=>z.hp>0&&Math.hypot(z.x-P.x,z.y-P.y)>60)}
 encFree=f0;
 ok(took&&out>=4,'he takes boxes off the in-belt and they go through the scanners ('+out+' sorted in 90 s)');
 ok(maxIn<=ENCC.max&&maxOn<=ENCC.boxes,'the boxes stay few (in-belt at most '+maxIn+', '+maxOn+' of the pool of '+ENCC.boxes+')');
 ok(spots.pick&&(spots.putb||spots.putc)&&Object.keys(spots).length>=3,'he goes about the room: '+Object.keys(spots).join(', '))}
ok(!zs.some(z=>inRoom(z.x,z.y,R)),'no zombie got into the room');

// ---------- the campaign: the break before wave 20 drains the belts ----------
setGM('c');mapId=1;S.mp=1;sel=0;start();E=HS.EN;
ok(E&&E.ph=='work','the campaign on the Warehouse has the encounter (his map: its survivor is him)');
for(let f=0;f<Math.round(12/.016);f++){if(f%20==0){keep(650+SX,1000);zs=[]}tick(1)}
const W0=WL.length,n0=E.B.reduce((n,b)=>n+b.B.length,0)+(E.A.box?1:0);wave=19;zs=[];toSp=0;bossQ=-1;tick(5);
ok(n0&&BRK&&E.ph=='drain','wave 19 cleared: the break, and no more boxes come in ('+n0+' still to sort)');
for(let f=0;f<Math.round(40/.016)&&E.ph!='stopped';f++){if(f%30==0)keep(650+SX,1000);tick(1)}for(let f=0;f<Math.round(6/.016);f++){if(f%30==0)keep(650+SX,1000);tick(1)}/* the break goes on: he finishes a look at the slot or a tunnel, back at the belt */;
ok(E.ph=='stopped'&&!E.B.some(b=>b.B.length)&&!E.A.box&&E.B.every(b=>b.v<.01),'the belts empty, then stop');
// wave 20: the introduction
const L=[],M=[];let t0=0,red=-1,brk=-1,bossT=-1,held=1,ph=[];
brkEnd();ok(wave==20&&E.ph=='intro'&&!zs.some(q=>ZT[q.t].sv),'wave 20 starts with his introduction, not the boss');
for(let f=0;f<Math.round(20/.016)&&bossT<0;f++){if(f%20==0)keep(650+SX,1000);tick(1);const t=f*.016;
 if(E.say&&L[L.length-1]!==E.say.L.join(' '))L.push(E.say.L.join(' '));if(M[M.length-1]!==E.ms)M.push(E.ms);
 if(E.A.rv&&red<0)red=L.length;if(WL.length<W0&&brk<0)brk=t;if(zs.some(q=>ZT[q.t].sv))bossT=t;if(E.ph=='intro'&&(BRK||mode!='play'))held=0;
 if(E.ph=='intro'&&zs.some(z=>z.t==15))held=0}
ok(L.join('|')=='ERROR. NO PACKAGES DETECTED.|PRODUCTIVITY DOWN 100%.|THIS IS YOUR FAULT.','his lines in order: '+L.join(' | '));
ok(red==2,'his visor turns red after the second line, before the third');
ok(M.join(',')=='idle,err,alarm','the room: idle, the error, the alarm ('+M.join(',')+')');
ok(held,'the wave is held open and no boss is out while the introduction plays');
ok(bossT>=5&&bossT<=10,'the introduction takes '+bossT.toFixed(1)+' s (about 7.8 from the belt; up to 10 when he starts it away from the belt)');
ok(brk>0&&brk<bossT&&WL.length==W0-1&&!WL.some(e=>e[0]===E.bw.x&&e[1]===E.bw.y&&e[2]===E.bw.w),'he breaks the glass panel: gone from the walls before he steps out');
{const c=Math.floor((E.bw.x+E.bw.w/2)/gs)+Math.floor((E.bw.y+3)/gs)*gw;ok(!bl[c],'the way-finding grid is open where the panel was')}
const b=zs.find(q=>ZT[q.t].sv);
ok(b&&b.ci==D.ci&&b.rv==1&&Math.abs(b.x-E.A.x)<2&&b.y>E.bw.y,'the boss is him, where he stepped out, his visor red');
ok(E.A.gone&&(AU.trk=='boss'||AU.want=='boss'),'his stand-in is gone; the boss music plays');
// a hit on him: a couple of little sparks, no blood (CH[ci].mech)
{const o=new Set(pt),b0=ZLBLOOD.D.length,S0=ZLBLOOD.S.length,hp=b.hp;hurt(b,5,30,0);const nw=pt.filter(q=>!o.has(q));
 ok(b.hp<hp&&nw.length>=2&&nw.length<=3&&nw.every(q=>MECHS.c.includes(q.c)&&q.l<=.3)&&ZLBLOOD.D.length==b0&&ZLBLOOD.S.length==S0,'shot, the robot throws '+nw.length+' little sparks and no blood');
 ok(CH[D.ci].mech&&CH.filter(c=>c.mech).length==1,'only the Robot is mechanical')}
// the fight: out of the room unless a player is in it; then in after them
{let inn=0;for(let f=0;f<Math.round(15/.016)&&b.hp>0;f++){if(f%20==0)keep(560+SX+Math.sin(f/90)*150,960);tick(1);if(inRoom(b.x,b.y,[R[0],R[1],R[2],E.bw.y+2]))inn++}
 ok(!inn,'he doesn\\'t hide back in the room while nobody is in it');
 let got=0;for(let f=0;f<Math.round(25/.016)&&b.hp>0&&!got;f++){if(f%20==0)keep(650+SX,790);tick(1);if(inRoom(b.x,b.y,[R[0],R[1],R[2],E.bw.y]))got=1}
 ok(got,'with a player in the room, he follows them in through the broken panel')}
// beaten
{b.ph=2;P=PL[0];hurt(b,1e9,0,0);tick(2);ok(KN&&KN.own&&E.ph=='done'&&!E.A.gone,'beaten: his own figure stays (not the old sprite)');
 const ln=[],rv=[];for(let f=0;f<Math.round(7/.016)&&mode=='play';f++){keep();tick(1);if(KN&&ln[ln.length-1]!==KN.ln.join(' '))ln.push(KN.ln.join(' '));if(rv[rv.length-1]!==E.A.rv)rv.push(E.A.rv)}
 ok(ln.join('|')=='SYSTEM REBOOT COMPLETE.|NEW OBJECTIVE REQUIRED.|NOW ACCEPTING ALTERNATIVE EMPLOYMENT.','his lines when beaten: '+ln.join(' | '));
 ok(rv.length>=4&&rv[rv.length-1]===0&&!E.al,'the visor flickers back to cyan; the alarm light goes off');
 ok(CWIN&&bBt(S.ac,DIF(),1)&&S.ac.un.includes(D.ci),'the map is won as usual: he joins, the next map opens')}

// ---------- a restart puts it all back ----------
setGM('c');mapId=1;S.mp=1;sel=0;start();E=HS.EN;
ok(E&&E.ph=='work'&&!E.broke&&WL.length==W0&&!(HS.PV&&HS.PV.W.some(w=>w.brk)),'a new run: the robot at work, the glass whole');

// ---------- the dev key: straight to the introduction ----------
S.dev=1;S.dt=S.dt||{};S.dt.encu=1;setGM('c');mapId=1;S.mp=1;sel=0;start();E=HS.EN;key('u');
ok(E.ph=='intro'&&wave==D.wave,'test mode: U starts his introduction (wave '+D.wave+')');
for(let f=0;f<Math.round(16/.016)&&E.ph!='boss';f++){if(f%20==0)keep(650+SX,1000);tick(1)}ok(E.ph=='boss'&&zs.some(q=>ZT[q.t].sv),'and the fight after it');
// ---------- Free Play: as the campaign left it ----------
setGM('f');mapId=1;S.mp=1;sel=0;start();E=HS.EN;tick(3);
ok(E&&E.ph=='after'&&E.A.gone&&E.broke&&WL.length==W0-1&&!WL.some(e=>e[0]===E.bw.x&&e[1]===E.bw.y&&e[2]===E.bw.w),'Free Play: the panel already broken, the robot gone');
{const c=Math.floor((E.bw.x+E.bw.w/2)/gs)+Math.floor((E.bw.y+3)/gs)*gw;ok(!bl[c],'Free Play: the way in is open')}
{let mv=0;for(let f=0;f<300;f++){tick(1);if(E.B.some(b=>b.B.length||b.v>0)||E.A.box)mv=1}ok(!mv&&E.ms=='idle'&&!E.al,'Free Play: the belts stopped and empty, the monitor idle, no alarm')}
key('u');ok(E.ph=='after','Free Play: the dev key does nothing there');
wave=19;zs=[];toSp=0;bossQ=-1;BRK=null;nextWave();ok(E.ph=='after'&&!zs.some(q=>ZT[q.t].sv)&&!encBusy(),'Free Play wave 20: the usual boss wave, no introduction');
S.dt.encu=0;S.dev=0;

// ---------- split screen: he turns to the nearest player still standing ----------
{const B2={name:'B',xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:8};S.prof=[B2];setGM('c');LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},{inp:0,ac:B2,ci:0,v:1,rdy:1}]};mapId=1;let er='';
 try{startMP();E=HS.EN;keep();PL[0].x=650+SX;PL[0].y=1200;PL[1].x=560+SX;PL[1].y=900;const T1=encTarget(E);PL[1].dn=1;const T2=encTarget(E);PL[1].dn=0;
  ok(T1===PL[1]&&T2===PL[0],'he turns to the nearest player standing (the other when that one is down)');
  E.dev=1;wave=20;encTake();for(let f=0;f<Math.round(16/.016)&&E.ph!='boss';f++){if(f%20==0){keep();PL[0].x=650+SX;PL[0].y=1000;PL[1].x=700+SX;PL[1].y=980}tick(1)}}catch(e){er=e.message}
 ok(!er&&MPn==2&&E.ph=='boss'&&zs.some(q=>ZT[q.t].sv),'split screen: the introduction once, then the fight '+er);over(1);S.prof=[];MPn=0}

// ---------- other maps: none ----------
setGM('f');mapId=0;S.mp=1;sel=0;start();ok(!HS.EN,'Dave\\'s House has no encounter');
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
