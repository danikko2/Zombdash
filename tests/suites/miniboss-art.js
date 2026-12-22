// Mini-boss sheet art (miniboss/art.js, from tools/gen/bosses/make.js): the Juggernaut family's atlas and frame table, which
// animation and frame each state shows, the 8 facings (5 drawn, 3 mirrored), the zombie held by the neck during a throw
// (a small gameplay change: grabbed as the wind-up starts, let go if the throw doesn't happen) and the switch back to the
// placeholder body. Drawing only: nothing a boss does depends on its art.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=5;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null};
const J=MBA.jug,T3=J.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const shot=(x0,y0,x1,y1,d,g)=>{const a=Math.atan2(y1-y0,x1-x0),v=900;bs.push({x:x0,y:y0,px:x0,py:y0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d,o:P,g:g??0});for(let i=0;i<30&&bs.length;i++)tick(1)};
const put=(i,dx,dy)=>{const z=mbMake(T3[i],P.x+dx,P.y+(dy||0));zs.push(z);z.spm=0;secs(1.2);return z};

// ----- the atlas's frame table -----
{const R=MBART.jug,A=R.j,want={walk:6,smash:6,guard:4,stomp:5,kinetic:5,kneel:5,throw:5,roar:5,sweep:5,death:5};
 ok(A.id=='jug'&&A.h==106&&A.dirs.join()=='d,dr,r,ur,u','the Juggernaut atlas: 5 drawn directions, 106 px tall (the Juggernaut tier)');
 let bad=[];for(const an in want)for(const d of A.dirs){const L=A.anims[an]&&A.anims[an][d];if(!L||L.length!=want[an])bad.push(an+'-'+d+':'+(L&&L.length));else for(const f of L)if(!(f[2]>0&&f[3]>0&&f[4]>=0&&f[4]<=f[2]&&f[5]>=f[3]-2&&f[5]<=f[3]))bad.push(an+'-'+d+' rect '+f)}
 ok(!bad.length,'every animation in every direction, with its frames and anchors ('+bad.slice(0,4).join(' ')+')');
 const hs=A.dirs.map(d=>A.anims.walk[d][0][3]);ok(hs.every(h=>h>=96&&h<=122),'the walk is about the tier\\'s height in every direction ('+hs+')');
 const F=A.fist.throw;ok(A.dirs.every(d=>F[d]&&F[d].length==5&&[0,1,2].every(i=>F[d][i]&&F[d][i].length==8)&&F[d][3]==null&&F[d][4]==null),'the throw: a fist (point and finger piece) on the grab, the kick and the cocked frame, in every direction');
 let sq=[];for(const an in R.seq)for(const ph in R.seq[an])for(const i of R.seq[an][ph])if(!(i<want[an]))sq.push(an+'.'+ph+':'+i);ok(!sq.length,'the phase tables only name frames that exist '+sq.join(' '));
 let miss=[];for(const D of J.tiers)for(const k in D.atk){const an=R.use[k]||R.kind[D.atk[k].k];if(!A.anims[an])miss.push(k)}ok(!miss.length,'every ability of the three tiers has an animation '+miss.join(' '));
 ok(R.tiers.length==3&&!R.tiers[0].look&&R.tiers[1].look=='behemoth'&&R.tiers[2].look=='titan'&&MBARTL.behemoth&&MBARTL.titan&&R.tiers[1].tint&&R.tiers[2].tint,'the Behemoth and the Titan have their own looks (a darker wash where pixels cannot be read)')}

// ----- facings -----
{const d=a=>mbArtDir(a).join(':');ok(d(0)=='r:0'&&d(Math.PI)=='r:1'&&d(Math.PI/2)=='d:0'&&d(-Math.PI/2)=='u:0'&&d(Math.PI/4)=='dr:0'&&d(3*Math.PI/4)=='dr:1'&&d(-Math.PI/4)=='ur:0'&&d(-3*Math.PI/4)=='ur:1','8 facings: right, down-right, down, up-right and up drawn; the left three mirrored')}

// ----- a steady facing: hysteresis between views; walking, the way it is going -----
{fresh(10);const z=put(0,300),M=z.mbo;M.artO=null;M.fa=0;ok(mbArtOct(M,0)==0,'turned right: the right view');
 M.fa=(22.5+5)*Math.PI/180;ok(mbArtOct(M,0)==0,'just past the edge to down-right: still the right view (no flicker)');M.fa=(22.5+14)*Math.PI/180;ok(mbArtOct(M,0)==1,'well past it: down-right');
 M.fa=(22.5-5)*Math.PI/180;ok(mbArtOct(M,0)==1,'and back just inside: stays down-right');
 M.artO=null;M.fa=0;M.artW={px:z.x,py:z.y,ph:0,mv:0,vx:0,vy:1.2};ok(MBADIR[mbArtOct(M,1)][0]=='d','walking down while turned right: drawn walking down (no moonwalk)');
 M.artO=null;M.artW.vy=.05;ok(MBADIR[mbArtOct(M,1)][0]=='r','barely moving (a push): the way it is turned');
 }

// ----- which frame each state shows -----
{fresh(10);const z=put(0,300),M=z.mbo,now=performance.now(),P0=()=>mbArtPose(z,M,now).slice(0,2).join(':');
 M.st='wind';M.atk='smash';M.t=0;M.d=1;const a=P0();M.t=.9;const b=P0();M.st='act';M.t=0;const c=P0();M.st='rec';M.d=.6;M.t=.59;const e=P0();
 ok(a=='smash:0'&&b=='smash:2'&&c=='smash:3'&&e=='smash:5','a smash: wind-up 0 → 2 (raised), the blow 3, recovery to 5 ('+[a,b,c,e]+')');
 M.atk='toss';M.st='wind';M.t=0;M.d=.8;const t0=P0();M.t=.35;const t1=P0();M.t=.7;const t2=P0();M.st='act';M.t=0;const t3=P0();ok(t0=='throw:0'&&t1=='throw:1'&&t2=='throw:2'&&t3=='throw:3','a throw: grab, leg kick, cocked, release');
 M.atk='cutoff';M.st='act';M.t=0;ok(P0()=='stomp:3','ground bursts use the stomp');M.atk='release';ok(P0()=='kinetic:2','the kinetic release its own');M.atk='roar';ok(P0()=='roar:2','the roar its own');
 M.atk=null;M.st='stagger';M.t=0;M.d=4.5;const k0=P0();M.t=3;const k1=P0();M.st='getup';M.t=0;M.d=.9;const k2=P0();M.t=.8;const k3=P0();ok(k0=='kneel:0'&&k1=='kneel:2'&&k2=='kneel:3'&&k3=='kneel:4','a stagger: drops to one knee and stays there, then stands');
 M.st='pursue';M.grd={};M.artG=null;mbArtPose(z,M,now);const g1=mbArtPose(z,M,now+1000).slice(0,2).join(':');M.grd={br:1};const g2=P0();M.grd=null;ok(g1=='guard:2'&&g2=='guard:3','the guard raises its forearms; the braced stance is the full wall');
 M.artW=null;const s0=mbArtPose(z,M,now);ok(s0[0]=='walk'&&s0[1]==0&&s0[2]==1,'standing still: the first walk frame, breathing');
 const seen=new Set();for(let i=0;i<40;i++){z.x+=3;seen.add(mbArtPose(z,M,now+i*16)[1])}ok(seen.size>=5,'walking: it steps through the walk frames by the ground it covers ('+[...seen]+')')}

// ----- sheet art or the placeholder body (Game Balance switch) -----
{fresh(10);const z=put(0,300);let n=0;const f0=mbBody;mbBody=function(){n++;return f0.apply(this,arguments)};
 MBARTG.on=1;const on=mbArtOK(z.mbo);try{mbDraw(z,ZT[z.t])}catch(e){}const nOn=n;MBARTG.on=0;try{mbDraw(z,ZT[z.t])}catch(e){}const nOff=n-nOn;MBARTG.on=1;mbBody=f0;
 ok(on&&nOn==0&&nOff==1,'with its image the Juggernaut is drawn from its sheet; switched off, the placeholder body');
 const cr=put(0,300);const C=mbMake(MBA.crusher.tiers[0].t,P.x+200,P.y);ok(!mbArtOK(C.mbo),'families without sheet art keep the placeholder')}

// ----- the throw: the zombie held by the neck through the wind-up -----
{fresh(10);const z=put(0,450),M=z.mbo;M.fa=Math.PI;J.tiers[0].fon.pursuit='0';const w=mk(0,mbGX(z)+30,mbGY(z));zs.push(w);const sp0=w.spm;M.cd={};
 ok(mbForce(z,'use:toss')&&st(z)=='wind','it starts a throw');tick(2);ok(M.hz===w&&w.mbh===z&&w.alt>4&&w.spm===0,'as the wind-up starts it snatches the zombie beside it: held, off its feet, not walking');
 const a1=w.alt;tick(20);ok(w.alt>a1&&Math.hypot(w.x-z.x,mbGY(z)-w.y)<M.D.w*1.2,'… lifted higher as the arm comes up, beside the boss');
 ok(!mbDepth([w,z]).includes(w),'drawn by the boss, in its fist (the usual pass skips it)');MBARTG.on=0;ok(mbDepth([w,z]).includes(w),'… with the sheet art off, by its usual pass');MBARTG.on=1;
 until(()=>st(z)=='act',3);tick(2);ok(!M.hz&&!w.mbh&&w.mbt&&w.mbt.zz===w,'the throw takes the held one');
 until(()=>!w.mbt,6);ok(zs.includes(w)&&w.hp>0&&w.alt==0&&w.spm===sp0,'it lands alive and walks again')}
{fresh(10);const z=put(0,450),M=z.mbo;M.fa=Math.PI;const w=mk(0,mbGX(z)+30,mbGY(z));zs.push(w);const sp0=w.spm;M.cd={};mbForce(z,'use:toss');tick(4);
 ok(w.mbh===z,'held');mbForce(z,'kneel');ok(st(z)=='stagger'&&!M.hz&&!w.mbh&&!w.mbt&&w.alt==0&&w.spm===sp0,'staggered mid wind-up: it lets go (the zombie drops and walks on)')}
{fresh(10);const z=put(0,450),M=z.mbo;const w=mk(0,mbGX(z)+30,mbGY(z));zs.push(w);M.cd={};mbForce(z,'use:toss');tick(4);ok(w.mbh===z,'held');
 z.mbo.D.armor;hurt(z,1e8,0,0);ok(!w.mbh&&!w.mbt&&w.alt==0,'killed mid wind-up: it lets go');const B=MBDEAD[MBDEAD.length-1];ok(B&&B.a=='jug'&&B.i==0,'the body on the ground remembers its family and tier (for its death frames)')}

// ----- the neck parasite: out of the nape of the frame shown, its pod is the spot, and shots from behind hit it -----
{fresh(10);const WL0=WL;WL=[];const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);const M=z.mbo,w=MBA.jug.tiers[0].wp[0],J=MBART.jug.j;let good=0,bad=[],on=0,up=0;
 ok(MBART.jug.wpStyle=='parasite','the weak point of the Juggernaut family is a neck parasite');
 for(let k=0;k<8;k++){M.fa=k*Math.PI/4;mbGo(z,'stagger');for(const t of [.4,.6,1.5]){M.t=t;const p=mbWpPos(z,w,0),G=mbArtPar(z,w,0),[dk,fl]=MBADIR[mbArtOct8(M.fa)],e=J.pts.neck.kneel[dk][mbArtKneelF(M)],s=mbArtS(M);
  if(Math.abs(G.bx-(z.x+(fl?-e[0]:e[0])*s))<.01&&Math.abs(G.by-(z.y+M.D.fy+1+e[1]*s))<.01&&Math.abs(p.x-G.tx)<.01&&Math.abs(p.y-G.ty)<.01)on++;if(G.ty<G.by-10)up++;
  const b=M.fa+Math.PI,H0=MBST.wp;z.fx=null;shot(p.x+Math.cos(b)*40,p.y+Math.sin(b)*40,p.x,p.y,1,0);if(MBST.wp>H0)good++;else bad.push(k+'@'+t)}}
 WL=WL0;ok(on==24,'kneeling, the parasite comes out of the neck of the frame shown and its pod is the spot, every facing ('+on+'/24)');ok(up==24,'… standing up out of it ('+up+'/24)');
 ok(good==24,'… and a shot from behind finds the pod, though it sticks out past the body ('+good+'/24'+(bad.length?' missed '+bad:'')+')');
 M.fa=0;mbGo(z,'stagger');M.t=0;const G0=mbArtPar(z,w,0);M.t=.15;const G1=mbArtPar(z,w,0);M.t=1;const G2=mbArtPar(z,w,0);ok(G0.e==0&&G0.L==0&&G1.L>0&&G2.e==1,'it bursts out over the first moments of the kneel');
 M.t=1.5;const p=mbWpPos(z,w,0),H0=MBST.wp;z.fx=null;shot(p.x+150,p.y,p.x,p.y,1,0);ok(MBST.wp==H0,'a shot from the front does not hit it');
 const S=M.wp[w.id];S.s.push({hp:S.s[0].hp,fl:0});let two=0,lo=99;for(let k=0;k<8;k++){M.fa=k*Math.PI/4;const A=mbArtPar(z,w,0),B=mbArtPar(z,w,1),db=Math.hypot(A.bx-B.bx,A.by-B.by),dt=Math.hypot(A.tx-B.tx,A.ty-B.ty);lo=Math.min(lo,dt);if(db<12&&dt>db+6&&dt>=w.r+3)two++}
 ok(two==8,'two stand side by side and lean away from each other, apart enough to aim at either, every facing ('+two+'/8, closest pods '+lo.toFixed(1)+' px)');S.s.pop()}
{fresh(10);for(const i of [1,2]){const z=mbMake(T3[i],P.x+300,P.y);zs.push(z);const M=z.mbo,w=MBA.jug.tiers[i].wp[0],S=M.wp[w.id];mbGo(z,'stagger');M.t=1;
 ok(S.s.length==2&&w.regrow==3,(i==1?'Behemoth':'Titan')+': two parasites from the start, three after they are popped ('+S.s.length+', '+w.regrow+')');
 S.s.push({hp:S.s[0].hp,fl:0});let ok3=0,lo=99;for(let k=0;k<8;k++){M.fa=k*Math.PI/4;const G=[0,1,2].map(j=>mbArtPar(z,w,j));let mn=99;for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)mn=Math.min(mn,Math.hypot(G[a].tx-G[b].tx,G[a].ty-G[b].ty));lo=Math.min(lo,mn);if(mn>=w.r+3)ok3++}
 ok(ok3==8,'… three fan out far enough to aim at each, every facing ('+ok3+'/8, closest pods '+lo.toFixed(1)+' px)')}}

// ----- Game Balance -----
{balInit();ok(['Maon','Masz','Mawp','Mafp','Mast','Maho','Mapl','Mapp','Mape','Malk','Masp'].every(k=>BALM[k]&&BALM[k].g=='mb'),'Game Balance → Mini-bosses → Sheet art: on/off, size, walk, attack speed, stagger, held zombie')}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
process.exit(errs.length ? 1 : 0);
