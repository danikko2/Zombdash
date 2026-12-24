// Bill, Dave's House's survivor boss, and his hideout (the garage next door): the Boss hideout feature (editor, map file,
// checks), the garage shut until wave 20 (doors, side door, bullets, the walk grid, no spawns, the roof), the doors rolling up
// (campaign and free play), Bill walking out with his line, the jog over, dodge rolls (sideways, no invulnerability, cooldown,
// a try not a sure thing), shooting from cover, his taunts and his defeated line as speech bubbles, a new run, other maps,
// drawing, sounds, GAME BALANCE.
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy({},{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(120)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):()=>{},set:()=>true});
const mkEl=()=>({style:{setProperty(){}},dataset:{},innerHTML:'',className:'',getContext:()=>ctx,addEventListener(){},remove(){},width:0,height:0,querySelector:()=>null,querySelectorAll:()=>[]});
const els={};const docL={};global.document={hidden:false,getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>mkEl(),addEventListener(e,f){(docL[e]=docL[e]||[]).push(f)}};
global.innerWidth=+process.argv[3]||390;global.innerHeight=+process.argv[4]||800;global.addEventListener=()=>{};global.localStorage={};global.requestAnimationFrame=()=>{};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=1}addEventListener(){}};global.NOW_=0;global.performance={now:()=>global.NOW_};
// mock web audio (records which sounds were asked for)
global.started=0;let nodes=0,errs=[];const P_=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nonfinite set '+v+' '+t)},linearRampToValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nf lin')},exponentialRampToValueAtTime(v,t){if(!(v>0)||!isFinite(t))errs.push('bad exp '+v)},setTargetAtTime(){}});
const node=()=>{nodes++;return{connect(){},disconnect(){},start(){global.started++},stop(){},frequency:P_(),gain:P_(),detune:P_(),Q:P_(),pan:P_(),threshold:P_(),ratio:P_(),type:'',setPeriodicWave(){},buffer:null,loop:false}};
global.AT_=0;global.AudioContext=class{constructor(){this.state='running';this.sampleRate=8000;this.destination={}}get currentTime(){return global.AT_}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createDynamicsCompressor(){return node()}createPeriodicWave(){return{}}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}};
const ivs=[];global.setInterval=(f)=>{ivs.push(f)};global.TQ=[];global.setTimeout=(f,ms)=>{TQ.push([global.AT_+ms/1000,f])};
const test=`;S.tut=1;S.ac.bp=WP.map((_,i)=>i).filter(i=>WP[i].tr>0);S.ac.bpv=1;docL.pointerdown[0]();endIntro();
const tick=(n)=>{for(let i=0;i<n;i++){AT_+=.016;NOW_+=16;for(const f of ivs)f();for(let q=TQ.length-1;q>=0;q--)if(TQ[q][0]<=AT_){const g=TQ[q][1];TQ.splice(q,1);g()}loop(NOW_)}};
let n=0,fails=0;const ok=(c,m)=>{n++;if(!c)fails++;LOG((c?'PASS ':'FAIL ')+m)};
const SND=[];{const f=sfx;sfx=function(k){SND.push(k);return f.apply(this,arguments)}}
const A=S.ac;A.name='T';A.tut=1;S.df=0;
const tIn=(tH,x,y)=>x>tH.x&&x<tH.x+tH.w&&y>tH.y&&y<tH.y+tH.h,tCen=g=>({x:g.x+g.w/2,y:g.y+g.h/2});
const tRun=()=>{A.un=[0];A.cp=CORD.length;setGM('c');mapId=0;S.mp=0;sel=0;start();mode='play';P.mx=10;P.hp=1e6};
const tW20=()=>{wave=19;zs=[];toSp=0;ep=[];nextWave();return zs.find(q=>ZT[q.t].sv)};
// ---------- the Boss hideout feature (map editor, map files, checks) ----------
{const f=CMFEAT.find(q=>q.id=='hideout');ok(f&&f.rect&&/wave 20/.test(f.d),'Boss hideout is a feature you drag as a box in the map editor')}
{const D=bimDoc(0),F=D.feats.filter(f=>f.f=='hideout');ok(F.length==1&&F[0].x==3028&&F[0].y==459&&F[0].w==164&&F[0].h==182,'Dave\\'s House has one, round the garage next door');
 const G=D.walls.filter(w=>w.s=='garage'&&w.x>=3028&&w.x<3192&&w.y>=459&&w.y<=641);ok(G.length==2,'the garage next door has two garage doors');
 const w=cmWrite(D),r=cmRead(JSON.stringify(w));ok(r.doc&&r.doc.feats.filter(f=>f.f=='hideout').length==1,'the map file keeps it')}
{const d=cmNew({name:'tH',w:60,h:50});d.start={x:80,y:80};d.feats.push({id:'h1',f:'hideout',x:400,y:400,w:200,h:200,ly:'features'});
 let L=cmLint(d).map(e=>e.m).join(' | ');ok(/no garage door/.test(L),'a hideout with no garage door on it gets a warning');
 d.walls.push({id:'g1',x:420,y:594,w:80,h:6,s:'garage',ly:'walls'});L=cmLint(d).map(e=>e.m).join(' | ');ok(!/no garage door/.test(L),'... and none once it has one');
 d.feats.push({id:'h2',f:'hideout',x:900,y:400,w:200,h:200,ly:'features'});L=cmLint(d).map(e=>e.m).join(' | ');ok(/2 boss hideouts/.test(L),'two hideouts: a warning that only the first is used')}
// ---------- shut until wave 20 ----------
tRun();let tH=HS.HID;
ok(tH&&tH.G.length==2&&tH.G.every(g=>g.e&&WL.includes(g.e))&&tH.D.length==1&&!tH.open&&!tH.un,'the garage next door is Bill\\'s hideout: two garage doors (solid), one side door');
ok(tH.G.every(g=>knInW(g.x+g.w/2,g.y+g.h/2))&&knInW(tH.D[0].x+tH.D[0].w/2,tH.D[0].y+tH.D[0].h/2),'its garage doors and its side door are shut: walls you can\\'t walk or shoot through');
ok(tH.D.every(q=>hdLock(q))&&tH.G.every(g=>hdUp(g)==0),'the side door is drawn locked, the garage doors down');
const tIns={x:3146,y:548},tOut={x:3146,y:718},tSide={x:2990,y:567};
ok(!los(tOut,tIns)&&!los(tSide,{x:3070,y:567}),'no bullet gets in, through the garage doors or the side door');
tick(30);ok(fdBad(tIns.x,tIns.y)&&fdBad(3070,520),'nobody can walk in: the inside is off the walk grid');
ok(spBad(tIns.x,tIns.y)&&HS.NS.some(r=>r[0]==tH.x&&r[1]==tH.y&&r[2]==tH.x+tH.w&&r[3]==tH.y+tH.h),'nothing spawns inside it (it\\'s a no-spawn box)');
{const V=HS.PV,r=V.R.find(q=>q.F.in(tH.cx,tH.cy));P.x=tOut.x;P.y=tOut.y-60;pvFade(V);ok(r&&r.a==1,'its roof stays down with you right at the door, so you can\\'t see inside');
 const r2=V.R.find(q=>q!==r&&q.F.in(680,1000));P.x=680;P.y=1000;pvFade(V);ok(r2&&r2.a<1,'(Dave\\'s own roof still lifts when you\\'re inside)')}
wave=18;zs=[];toSp=0;nextWave();ok(wave==19&&!tH.open,'still shut at wave 19');hdOpen();ok(!tH.open,'(and opening it before wave 20 does nothing)');
// ---------- wave 20: the doors roll up, Bill walks out ----------
P.x=680;P.y=1000;SND.length=0;const b=tW20();
ok(wave==20&&tH.open&&SND.includes('gdoor'),'wave 20: the garage doors roll up, with the sound of it');
ok(b&&b.ci==2&&tIn(tH,b.x,b.y)&&b.hx,'Bill starts inside the garage ('+(b&&Math.round(b.x)+','+Math.round(b.y))+')');
{const g=tH.G.find(q=>Math.abs(q.x+q.w/2-b.hx.p[0].x)<1&&Math.abs(q.y+q.h/2-b.hx.p[0].y)<1);ok(g&&g.x==3115,'he heads for the garage door with room behind it (the pickup is parked behind the other one)');
 ok(!tIn(tH,b.hx.p[1].x,b.hx.p[1].y)&&blOK(b.hx.p[1].x,b.hx.p[1].y),'and walks out onto open floor outside')}
{const x0=b.x,y0=b.y;tick(20);const h=b.hp;hurt(b,50,0,0);ok(b.hp==h,'inside the garage he can\\'t be hurt (a grenade over the roof, say)');
 ok(Math.hypot(b.x-x0,b.y-y0)<1&&tH.k<1,'he waits for the doors to go up');
 tick(30);ok(tH.un&&tH.G.every(g=>!WL.includes(g.e))&&!tH.D.some(q=>WL.includes(q.e))&&tH.G.every(g=>!knInW(g.x+g.w/2,g.y+g.h/2))&&!hdLock(tH.D[0]),'halfway up, the garage doors and the side door stop being solid');
 ok(los(tOut,tIns),'you can shoot in now')}
{let said=0,out=0,t=0;const T=[];const oB=svBubble;svBubble=function(x,y,L){T.push(L.join(' '));return oB.apply(this,arguments)};
 for(let i=0;i<600&&b.hx;i++){tick(1);t++;if(b.sl&&b.sl.L===BLL.out){said=said||t;if(!out&&!tIn(tH,b.x,b.y))out=t}}svBubble=oB;
 ok(tH.k==1&&!b.hx&&!tIn(tH,b.x,b.y)&&b.bo==1,'he walks out ('+(t*.016).toFixed(1)+' s after the doors start up)');
 ok(said>0&&b.sl&&b.sl.L===BLL.out&&BLL.out.join(' ')=='I’m killing all these infected scum','coming out of the door he says "'+BLL.out.join(' ')+'"');
 ok(T.includes(BLL.out.join(' ')),'as a speech bubble')}
tick(60);ok(!fdBad(tIns.x,tIns.y)&&!fdBad(3146,600),'the garage is open for the rest of the run: you can walk in');
{const V=HS.PV,r=V.R.find(q=>q.F.in(tH.cx,tH.cy));P.x=tIns.x;P.y=tIns.y;pvFade(V);ok(r.a<1,'and its roof lifts when you go in')}
ok(b.hj==1,'fresh out, he jogs over to find you');
{let t=0;P.x=680;P.y=1000;for(;t<3000&&b.hj;t++){P.hp=1e6;tick(1)}ok(!b.hj&&t<2400,'he jogs over from next door (in '+(t*.016).toFixed(0)+' s) and slows to fight once he sees you')}
// ---------- dodge rolls ----------
const tOpen=(x0,y0)=>{for(let r=0;r<600;r+=20)for(let a=0;a<6.3;a+=.4){const x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;let k=1;for(let q=0;q<6.3&&k;q+=.8)if(!blOK(x+Math.cos(q)*150,y+Math.sin(q)*150)||!los({x,y},{x:x+Math.cos(q)*150,y:y+Math.sin(q)*150}))k=0;if(k)return{x,y}}return null};
const tSp=tOpen(2400,800);ok(tSp,'an open patch of ground for the rolls '+JSON.stringify(tSp));
const tShot=(fx,fy)=>{const a=Math.atan2(b.y-6-fy,b.x-fx);bs.push({px:fx,py:fy,x:fx,y:fy,vx:Math.cos(a)*480,vy:Math.sin(a)*480,l:1.4,d:12,o:P,g:0});return bs[bs.length-1]};
const tPlace=()=>{b.x=tSp.x;b.y=tSp.y;b.rl=null;b.cv=null;b.cvt=9;b.rc=0;b.hp=b.mh;b.iv=0;b.sl=null;b.bt=99;P.x=tSp.x-260;P.y=tSp.y;bs.length=0;ep.length=0};
const tUntil=(f,n)=>{for(let i=0;i<n;i++){P.hp=1e6;tick(1);if(f())return 1}return 0};
const D0=BLC.dc;BLC.dc=1;tPlace();{const B=tShot(P.x,P.y-8);tUntil(()=>b.rl,40);
 ok(b.rl,'a bullet coming at him: he dodge-rolls');const a=b.rl.a,c=Math.abs(Math.cos(a)*B.vx/480+Math.sin(a)*B.vy/480);ok(c<.15,'sideways to the bullet (cos '+c.toFixed(2)+')');
 const x0=b.x,y0=b.y,h=b.hp;hurt(b,10,1,0);ok(b.hp<h,'and he can be hit while he rolls (no invulnerability)');
 let n=0;while(b.rl&&n<200){tick(1);n++}const dd=Math.hypot(b.x-x0,b.y-y0);ok(n*.016<BLC.rt+.1&&dd>BLC.rd*.6&&dd<BLC.rd*1.2,'a roll: '+dd.toFixed(0)+' px in '+(n*.016).toFixed(2)+' s ('+BLC.rd+' px in '+BLC.rt+' s)');
 ok(b.rc>=BLC.cd-.05&&b.rc<=BLC.cd+BLC.cv,'then '+b.rc.toFixed(2)+' s before he can roll again');bs.length=0;tShot(P.x,P.y-8);tUntil(()=>b.rl,40);ok(!b.rl,'no second roll straight away')}
tPlace();{bs.push({px:P.x,py:P.y,x:P.x,y:P.y-200,vx:480,vy:0,l:1.4,d:12,o:P,g:0});tUntil(()=>b.rl,60);ok(!b.rl,'a bullet that will miss him anyway: no roll')}
BLC.dc=0;tPlace();{tShot(P.x,P.y-8);tUntil(()=>b.rl||b.rc>0,40);ok(!b.rl&&b.rc>0&&b.rc<=BLC.mc,'a dodge that doesn\\'t come off ('+Math.round((1-D0)*100)+'% of the time): no roll, and no new try for '+BLC.mc+' s')}
BLC.dc=D0;
{let hits=0,rolls=0,n=0;tPlace();b.hp=b.mh=1e5;b.cvt=0;for(let i=0;i<1500;i++){P.hp=1e6;if(i%25==0){tShot(P.x,P.y-8);n++}const h=b.hp;const r0=!!b.rl;tick(1);if(b.hp<h)hits++;if(!r0&&b.rl)rolls++;if(Math.hypot(b.x-P.x,b.y-P.y)>420){P.x+=(b.x-P.x)*.02;P.y+=(b.y-P.y)*.02}}
 ok(rolls>=3&&hits>=n*.15,'he tries to dodge, but you can still hit him: '+rolls+' rolls, '+hits+' hits from '+n+' shots');b.mh=SVS[2].hp*(S.df?1.8:1)*BMP();b.hp=b.mh}
// ---------- cover ----------
{P.x=680;P.y=1080;b.x=1100;b.y=700;b.rl=null;b.cv=null;b.cvt=0;b.hj=0;const V=blCover(b,P);
 ok(V&&los(V.c,P)&&!los(V.h,P)&&los(V.c,V.h)&&blOK(V.c.x,V.c.y)&&blOK(V.h.x,V.h.y),'a corner near you: a spot that sees you, a step from one that doesn\\'t '+JSON.stringify(V&&{c:[V.c.x|0,V.c.y|0],h:[V.h.x|0,V.h.y|0]}));
 const r=Math.hypot(V.c.x-P.x,V.c.y-P.y),s=Math.hypot(V.h.x-V.c.x,V.h.y-V.c.y);ok(r>=BLC.c0-1&&r<=BLC.c1+1&&s>30&&s<60,'between '+BLC.c0+' and '+BLC.c1+' px from you ('+r.toFixed(0)+'), the hiding spot '+s.toFixed(0)+' px off')}
{let st={},hid=0,peekSee=0,shots=0,re=0,cv0=null;b.x=1100;b.y=700;b.cv=null;b.cvt=0;ep.length=0;
 for(let i=0;i<1400;i++){P.hp=1e6;P.x=680;P.y=1000;const e0=ep.length;tick(1);if(ep.length>e0)shots++;if(b.cv){st[b.cv.st]=1;if(!cv0)cv0=b.cv;if(b.cv!==cv0){re++;cv0=b.cv}if(b.cv.st==1&&!los(b,P))hid++;if(b.cv.st==2&&los(b,P))peekSee++}}
 ok(st[0]&&st[1]&&st[2]&&st[3],'he goes behind the corner, waits, steps out, ducks back '+JSON.stringify(st));
 ok(hid>20&&peekSee>20,'out of your sight while ducked ('+(hid*.016).toFixed(1)+' s), in it while he peeks ('+(peekSee*.016).toFixed(1)+' s)');
 ok(shots>0,'and shoots from the corner ('+shots+' shots)');ok(re>=1,'after '+BLC.pn+' peeks he picks a corner again')}
{P.x=680;P.y=1080;b.x=1100;b.y=700;const V0=blCover(b,P);b.x=V0.c.x;b.y=V0.c.y;b.cv={c:V0.c,h:V0.h,st:2,t:BLC.pk-.01,n:0};const oL=los;los=function(a,q){return a===b?false:oL(a,q)};try{tick(2)}finally{los=oL}
 ok(!b.cv&&b.cvt>BLC.na-.1,'a peek that never sees you: he gives up that corner and closes in for '+BLC.na+' s')}
{P.x=b.x+60;P.y=b.y;b.cv={c:{x:b.x,y:b.y},h:{x:b.x+40,y:b.y},st:1,t:0,n:0,w:1};b.cvt=0;tick(1);ok(!b.cv,'you right up close: no hiding, he fights')}
// ---------- his lines ----------
{b.sl=null;b.bt=0;b.bq=0;const s0=SND.length;tick(1);const L1=b.sl&&b.sl.L;b.sl=null;b.bt=0;tick(1);const L2=b.sl&&b.sl.L;
 ok(L1&&L2&&L1!==L2&&BLL.tn.includes(L1)&&BLL.tn.includes(L2),'now and then he yells "'+BLL.tn.map(l=>l.join(' ')).join('" and "')+'"');
 ok(!SND.slice(s0).some(k=>/say|voice|vo/.test(k)),'as text (no voice)');ok(b.bt>=BLC.t0-.1&&b.bt<=BLC.t1,'every '+BLC.t0+'–'+BLC.t1+' s');
 b.sl=null;b.bh=0;b.hp=b.mh*.49;tick(1);ok(b.sl&&b.sl.L===BLL.tn[1]&&b.bh,'at half health: "'+BLL.tn[1].join(' ')+'"');
 const T=[];const oB=svBubble;svBubble=function(x,y,L){T.push(L.join(' '));return oB.apply(this,arguments)};svTalk();svBubble=oB;ok(T.includes(BLL.tn[1].join(' ')),'drawn as a speech bubble over him')}
{const s=String(drawW.base||drawW);ok(s.indexOf('pvDraw()')<s.indexOf('svTalk()')&&s.indexOf('cmLight()')<s.indexOf('svTalk()'),'speech bubbles draw over roofs and the dark')}
// ---------- beaten ----------
{b.iv=0;hurt(b,b.hp+1,0,0);tick(2);ok(KN&&KN.ci==2&&KN.ln===BLL.df,'beaten, he kneels');
 const T=[];const oB=svBubble;svBubble=function(x,y,L){T.push(L.join(' '));return oB.apply(this,arguments)};KN.t=1;svTalk();svBubble=oB;
 ok(T.includes(BLL.df.join(' '))&&BLL.df.join(' ')=='Sorry I don’t know what came over me. If you ever need a hand I’ve got you.','and says "'+BLL.df.join(' ')+'"')}
// ---------- a new run: shut again ----------
tRun();tH=HS.HID;ok(tH&&!tH.open&&tH.G.every(g=>WL.includes(g.e))&&knInW(tH.D[0].x+tH.D[0].w/2,tH.D[0].y+tH.D[0].h/2),'a new run: the garage is shut again');
// free play: the doors open at wave 20 too (no boss inside)
{setGM('f');mapId=0;sel=0;start();mode='play';const H2=HS.HID;wave=19;zs=[];toSp=0;nextWave();ok(wave==20&&H2.open&&!zs.some(q=>ZT[q.t].sv),'free play: the doors roll up at wave 20 too (nobody inside)');tick(100);ok(H2.un&&!fdBad(tIns.x,tIns.y),'and the garage can be walked into')}
// players near the other door: still the one with room
{tRun();const H3=HS.HID;P.x=3074;P.y=700;const X_=hdBoss(2);ok(X_&&X_.ex.p[0].x==3146,'you by the blocked door: he still comes out of the other one');ok(hdBoss(13)==null&&hdBoss(6)==null,'bosses that drive or fly don\\'t start in a hideout')}
// ---------- Bill on a map with no hideout ----------
{const o=MUN[3];MUN[3]=2;try{A.un=[0];A.cp=CORD.length;setGM('c');mapId=3;S.mp=0;sel=0;start();mode='play';P.mx=10;P.hp=1e6;ok(!HS.HID,'(School has no hideout)');const z=tW20();ok(z&&z.ci==2&&!z.hx,'elsewhere Bill arrives the usual way');tick(1);ok(z.bo==1&&z.sl&&z.sl.L===BLL.out,'and says his line as he arrives')}finally{MUN[3]=o}}
ok(CCBOSS.includes(2),'Bill stays in the custom campaign (he works on any map)');
// ---------- drawing, sounds, GAME BALANCE ----------
{tRun();const z=tW20();let e='';try{z.hx=null;z.x=tSp.x;z.y=tSp.y;z.rl={t:.2,a:1,f:1};svDraw(z);hdDrawS();HS.HID.open=1;HS.HID.k=.6;hdDrawS();pvDraw()}catch(x){e=x.stack}ok(!e,'the roll, the shut and opening doors draw '+e)}
{const e0=errs.length;let e='';for(const k of['gdoor','roll'])try{SF[k](AT_+1,{})}catch(x){e+=k+' '}ok(!e&&errs.length==e0,'the garage door and the roll sound clean '+e)}
{const ids=['blDc','blMc','blCd','blCv','blRt','blRd','blLa','blRr','blCi','blC0','blC1','blCp','blCm','blCl','blH0','blH1','blPk','blPn','blNa','blMv','blFv','blFd','blT0','blT1','hdT','hdV'];
 const miss=ids.filter(i=>!BALR.some(e=>e.id==i));ok(!miss.length,'GAME BALANCE has every one of Bill\\'s numbers and the hideout\\'s ('+ids.length+') '+miss);
 ok(new Set(BALR.map(e=>e.id)).size==BALR.length,'all GAME BALANCE ids are unique');
 const od=S.dev;S.dev=1;const i=BALR.findIndex(e=>e.id=='blDc'),o=BLC.dc;balSet(i,.2);ok(BLC.dc==.2,'changing the dodge chance changes it');balSet(i,o);
 const j=BALR.findIndex(e=>e.id=='hdT'),o2=HDC.t;balSet(j,3);ok(HDC.t==3,'changing how long the doors take changes it');balSet(j,o2);S.dev=od}
ok(SVS[2].hp==300&&SVS[2].sp==74&&SVS[2].w=='sg'&&SVS[2].cd==1.45&&SVS[2].pd==160,'his health, speed and shotgun are as they were');
console.log('TOTAL fails '+fails+' of '+n);

`;
globalThis.LOG=m=>require("fs").writeSync(2,m+"\n");new Function("docL","ivs","errs","started_",code+test)(docL,ivs,errs);
