//# bosses/panic-moves.js — General Panic himself: twelve medals that are his armour, how he walks and turns on the beat, his moves (three cuts, ABOUT TURN, ATTENTION, a dozen grenades, the Riot Line, MEDICS), and the last part: he leads the column in double time while the squares of the floor go up (Dec 25, 2026)
// He is E.z: {gx, gy his feet; x, y his middle (what shots go for); h how high he stands; o8 the way he looks in eighths of a turn (0 east, 2 south); md twelve 1 or 0: the medals he still has; mw what the next one has taken; A the move he is
//   at {k, n0 its first beat, …}, gp beats until the next one; open: beats nothing protects him; zap: seconds he jerks}.
// A move (PNCA[k]): go(E, z, A) once; beat(E, z, A, s) on every beat, s counted from its first; upd(E, z, A, dt) every frame; mark(g, E, z, A) on the floor. Whatever it does later is announced on the floor from beat 0 on. A.end=1 ends it.
const pncDir=o=>[Math.cos(o*Math.PI/4),Math.sin(o*Math.PI/4)],pncDa=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),pncAt2=(z,f)=>Math.atan2(f[1]-z.gy,f[0]-z.gx),pncTo=(z,p)=>{const f=pncFt(p);return Math.hypot(f[0]-z.gx,(f[1]-z.gy)*1.15)};
// (wf: where his feet are for whatever sorts figures by depth; on the stand he is in front of it)
const pncGAt=z=>{z.x=z.gx;z.y=z.gy-34-(z.h||0)*.9;z.fa=(z.o8||0)*Math.PI/4;z.kx=z.ky=0;z.wf=[z.gy-z.y+(z.h>12&&z.gy<330?48:0),104,46]};
function pncMakeZ(E){const[x,y,h]=E.A.at,z={x,y,y0_:y,gx:x,gy:y,h,t:15,ci:7,pnc:1,hp:1,mh:1,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'GENERAL PANIC',fa:Math.PI/2,cd:1,ab:1,tr:[],hr:PNCE.hr,scn:1,k0:(S.df?PNCE.hH:1)*BMP(),o8:2,md:Array(PNCMDN).fill(1),mw:0,gp:3,zap:0,open:0,wh:0,und:1,std:1,trl:[],pose:{an:'idle',i:0}};pncGAt(z);zs.push(z);return z}
const pncHp=(E,part)=>{const z=E.z;z.mh=z.h2=(part>2?PNCE.hp3:PNCE.hp2)*z.k0;z.hp=z.mh*Math.max(.5,1-PNCE.lK*(E.lost||0))};
// whom he is after: the nearest, now and then somebody else
function pncTg(E,anew){const L=pncAl();if(!L.length)return P;if(anew||!E.tg||!L.includes(E.tg)){let b=L[0],bd=1e9;for(const p of L){const d=pncTo(E.z,p)*(p===E.tg?1.25:1)*(L.length>1?.7+Math.random()*.6:1);if(d<bd){bd=d;b=p}}E.tg=b}return E.tg}
// ================= the medals =================
const pncMeds=z=>z.md.reduce((a,b)=>a+b,0);
// one comes off: E.M: {i which, x, y the floor under it, h, vx, vy, vh, a, w, t}
function pncMedOff(E,z,a,n){for(;n>0;n--){const i=PNCMDO.find(k=>z.md[k]&&k!=4);if(i==null)return;z.md[i]=0;const b=a+rnd(-.7,.7),v=rnd(60,170),u=((i%4)-1.5)*7,f=z.gy+2;E.M.push({i,x:z.gx+u,y:f,h:62-(i>>2)*9+(z.h||0),vx:Math.cos(b)*v,vy:Math.sin(b)*v*.7,vh:rnd(130,210),a:0,w:rnd(-14,14),t:0});E.mtx={i,t:0};sfx('pping',z.gx,z.gy,1);if(!PNCMDO.some(k=>z.md[k]&&k!=4)&&!E.bare){E.bare=1;pncSay(E,PNCLN.bare,2.4);sfx('pjingle',z.gx,z.gy,.8)}}}
function pncMedUpd(E,dt){for(const m of E.M){m.t+=dt;if(m.h>0||m.vh>0){m.x+=m.vx*dt;m.y+=m.vy*dt;m.h+=m.vh*dt;m.vh-=620*dt;m.a+=m.w*dt;if(m.h<=0){m.h=0;if(m.vh<-90){m.vh*=-.42;m.vx*=.55;m.vy*=.55;m.w*=.6;sfx('ptick2',m.x,m.y,.5,.03)}else{m.vh=m.vx=m.vy=m.w=0;m.a=Math.round(m.a/Math.PI)*Math.PI+((m.i*37)%9-4)*.12}}const q=pncCl(E,m.x,m.y,8);m.x=q[0];m.y=q[1]}}if(E.mtx&&(E.mtx.t+=dt)>1.5)E.mtx=null}
// from where a shot comes that has the push kx, ky (without one: from whoever fired it): in front of him?
const pncFront=(z,kx,ky)=>{const a=Math.abs(kx||0)+Math.abs(ky||0)>1?Math.atan2(-ky,-kx):P?Math.atan2(P.y-z.y,P.x-z.x):z.fa;return Math.abs(pncDa(a,(z.o8||0)*Math.PI/4))<PNCE.mW*Math.PI/360};
{const h0=hurt;hurt=function(z,d,kx,ky){if(!z||!z.pnc)return h0.apply(this,arguments);const E=PNC,C=PNCE;if(!E||z.und||!(z.hp>0)||E.ph!='fight'||z.iv>0)return;
 const op=z.open>0||z.zap>0;if(E.part==2&&!op&&PNCMDO.some(k=>z.md[k]&&k!=4)&&pncFront(z,kx,ky)){z.mw+=d;const n=Math.floor(z.mw/C.mA);if(n>0){z.mw-=n*C.mA;pncMedOff(E,z,Math.atan2(-(ky||0),-(kx||1)),n)}else sfx('pping',z.x,z.y,.35,.07);for(let i=0;i<3;i++)pt.push({x:z.x+rnd(-12,12),y:z.y-rnd(4,30),vx:rnd(-120,120)-(kx||0)*.6,vy:rnd(-130,20),l:.22,c:i%2?'#ffe9a0':'#ffffff'});d*=C.mT;z.wh=Math.max(z.wh,.25)}else{if(op)d*=C.sx;z.wh=.6;if(Math.random()<.3)pt.push({x:z.x+rnd(-10,10),y:z.y+rnd(-20,14),vx:rnd(-70,70),vy:rnd(-90,10),l:.35,c:E.part==3?'#ff9a2e':'#4a6a58'})}
 E.dmg=(E.dmg||0)+d;const r=h0.call(this,z,d,0,0);z.kx=z.ky=0;return r}}
{const p0=svPh;svPh=function(z){if(!z.pnc)return p0.apply(this,arguments);z.hp=1;const E=PNC;if(E&&E.ph=='fight'&&!(z.iv>0)){if(E.part<3)pncTurnGo(E,3);else pncBeaten(E)}return 1}}
{const u0=svUpd;svUpd=function(z,T,dt){if(!z.pnc)return u0.apply(this,arguments);z.iv=Math.max(0,(z.iv||0)-dt)}}
{const d0=svDraw;svDraw=function(z){if(!z.pnc)return d0.apply(this,arguments);try{if(!z.gone&&X&&X.drawImage)pncGenDraw(X,z)}catch(e){pncErr('figure',e)}}}
{const c0=csSv;csSv=function(S_,z){if(!z.pnc)return c0.apply(this,arguments)}}
// current goes through him: a medic's pack went off beside him
function pncZap(E){const z=E.z;if(!z||z.und||E.ph!='fight'||z.zap>0)return;pncStop(E);z.zap=PNCE.mZ;E.zaps=(E.zaps||0)+1;sfx('mzap',z.gx,z.gy,1);sfx('pbark2',null,null,.8);shk=Math.max(shk,.35);FT.push({x:z.gx,y:z.gy-124,t:'HE IS LIVE!',c:'#8fe6ff',l:1.6});pncSay(E,PNCLN.zap,1.6)}
{const b0=mdcBurst;mdcBurst=function(z){const r=b0.apply(this,arguments),E=PNC;if(E&&E.z&&E.ph=='fight'&&E.part==2&&Math.hypot(z.x-E.z.gx,z.y+16-E.z.gy)<HRRN.mdc.br){pncZap(E);if(E.MD)E.MD.L=E.MD.L.filter(m=>m!==z)}return r}}
// ================= his moves =================
const PNCA={};
function pncDo(E,k,o){const z=E.z;z.A=Object.assign({k,n0:E.n,s:0},o||{});E.did=(E.did||0)+1;(E.dn||(E.dn={}))[k]=(E.dn[k]||0)+1;if(E.log)E.log.push(k);z.open=0;const M=PNCA[k];if(M.go)M.go(E,z,z.A)}
function pncStop(E,gp){const z=E.z;z.A=null;z.open=0;z.gp=gp==null?PNCE.g0+Math.floor(Math.random()*(PNCE.g1-PNCE.g0+1)):gp}
// at most n eighths towards o
const pncTn=(o,to,n)=>{let d=((to-o)%8+12)%8-4;return((o+cl(d,-n,n))%8+8)%8};
// one step: L px towards a, as far as the floor goes
function pncStepTo(E,a,L){const z=E.z,q=pncCl(E,z.gx+Math.cos(a)*L,z.gy+Math.sin(a)*L,40);E.mv={x0:z.gx,y0:z.gy,x1:q[0],y1:q[1],n:E.n,d:.8}}
const pncBell=(x,a)=>a<=0?0:x<a?x/a:1;
// ----- three cuts along a line, then the sabre sticks in the floor -----
const pncCutL=()=>PNCE.cS*2+PNCE.cR+20,pncCutW=()=>PNCE.cR*Math.sin(Math.min(80,PNCE.cA/2)*Math.PI/180)+6;
PNCA.cut={go(E,z,A){A.a=pncAt2(z,pncFt(pncTg(E)));pncShout(E,'cut')},
 beat(E,z,A,s){const C=pncC(),W_=C.cW;if(s>=W_&&s<W_+3){const i=s-W_;E.mv={x0:z.gx,y0:z.gy,n:E.n,d:.42};const q=pncCl(E,z.gx+Math.cos(A.a)*C.cS*(i?1:.35),z.gy+Math.sin(A.a)*C.cS*(i?1:.35),34);E.mv.x1=q[0];E.mv.y1=q[1];A.hit=0;A.c=i;A.x=q[0];A.y=q[1];sfx('pcut',z.gx,z.gy,1)}
  if(s==W_+3){z.open=C.cO;A.st=1;sfx('pstuck',z.gx,z.gy,1);shk=Math.max(shk,.2);FT.push({x:z.gx,y:z.gy-122,t:'STUCK!',c:'#ffd84a',l:1.2});if(!E.dn.stk){E.dn.stk=1;pncSay(E,PNCLN.stuck,2)}}
  if(s>W_+3&&z.open>0)z.open--;if(s==W_+3+C.cO){z.open=0;A.end=1;sfx('pdraw',z.gx,z.gy,.7)}},
 upd(E,z,A){const C=pncC(),s=A.s,W_=C.cW;if(s<1&&E.u<.7||s<0){A.a=pncAt2(z,pncFt(pncTg(E)))}z.o8=pncO8(A.a);
  if(s<W_)z.pose={an:'cut',i:0};else if(!A.st){const i=A.c,u=E.u;z.pose={an:'cut',i:(i%2?3:0)+(u<.16?1:u<.5?1:2)};if(!A.hit&&u>.10){A.hit=1;for(const p of pncAl()){const f=pncFt(p),dx=f[0]-A.x,dy=(f[1]-A.y)*1.15,d=Math.hypot(dx,dy);if(d<C.cR+6&&(d<26||Math.abs(pncDa(Math.atan2(dy,dx),A.a))<C.cA*Math.PI/360))if(pncHurt(E,p,C.cD,null,'cut',1))pncShove(p,A.a,46)}for(const q of zs)if(q.pns&&!q.pnc&&q.hp>0&&Math.hypot(q.x-A.x,q.y+16-A.y)<C.cR*.8){q.npay=1;q.hp=0}}}
  else z.pose={an:'stuck',i:E.u<.5?0:1}},
 mark(g,E,z,A){const C=pncC(),s=A.s;if(s<C.cW+3&&!A.st){const k=cl((s+E.u)/C.cW,0,1),l=pncCutL()-(s>=C.cW?(s-C.cW)*C.cS:0);krkLane(g,z.gx,z.gy,A.a,Math.max(40,l),pncCutW(),k,E.tm)}}};
// ----- ABOUT… TURN! with the sabre held out -----
PNCA.abt={go(E,z,A){A.o=z.o8;E.w={k:'abt',n0:E.n,L:[[0,'ABOUT…'],[pncC().aW,'TURN!']],end:pncC().aW+1,big:1,sd:-1,z:1};pncWordBeat(E)},
 beat(E,z,A,s){const C=pncC();if(s==C.aW){A.sp=1;sfx('pcut',z.gx,z.gy,1);sfx('swoosh',z.gx,z.gy,.7);for(const p of pncAl())if(pncTo(z,p)<C.aR+6&&pncHurt(E,p,C.aD,null,'about',1)){const f=pncFt(p);pncShove(p,Math.atan2(f[1]-z.gy,f[0]-z.gx),60)}}if(s==C.aW+1)A.end=1},
 upd(E,z,A){if(A.sp){const u=Math.min(1,E.u/.55);z.o8=(A.o+Math.round(u*4)+8)%8;z.pose={an:'cut',i:u<.35?1:2};if(E.u>.6)z.o8=(A.o+4)%8}else z.pose={an:'cut',i:3}},
 mark(g,E,z,A){if(!A.sp)krkRing(g,z.gx,z.gy,PNCE.aR,cl((A.s+E.u)/pncC().aW,0,1),(A.s+E.u)/pncC().aW)}};
// ----- ATTENTION!: whoever hears it stands to attention, legs together -----
PNCA.att={go(E,z,A){A.a=pncAt2(z,pncFt(pncTg(E)));sfx('pmic2',z.gx,z.gy,.8)},
 beat(E,z,A,s){const C=pncC();if(s==C.mW2){A.sh=1;E.w={k:'att',n0:E.n,L:[[0,'ATTENTION!']],end:2,big:2,sd:-1,z:1};pncWordBeat(E);shk=Math.max(shk,.16);for(let i=0;i<4;i++)E.rn.push({a:A.a,t:-i*.07,w:C.mA2*Math.PI/360,x:z.gx,y:z.gy-60,R:C.mR});for(const p of pncAl()){const f=pncFt(p),dx=f[0]-z.gx,dy=(f[1]-z.gy)*1.15;if(Math.hypot(dx,dy)<C.mR+8&&Math.abs(pncDa(Math.atan2(dy,dx),A.a))<C.mA2*Math.PI/360+.03){p.root=Math.max(p.root||0,C.mS);p.pnA=C.mS;E.at=(E.at||0)+1;FT.push({x:p.x,y:p.y-42,t:['YES, SIR!','SIR!','SIR, YES!'][Math.random()*3|0],c:'#ffd84a',l:1});sfx('pclack',p.x,p.y,1)}}}if(s==C.mW2+2)A.end=1},
 upd(E,z,A){if(A.s<1&&!A.sh)A.a=pncAt2(z,pncFt(pncTg(E)));z.o8=pncO8(A.a);z.pose={an:'shout',i:A.sh&&(A.s+E.u)<pncC().mW2+1.4?1:0}},
 mark(g,E,z,A){if(!A.sh)krkSector(g,z.gx,z.gy,PNCE.mR,A.a,PNCE.mA2*Math.PI/360,cl((A.s+E.u)/pncC().mW2,0,1),(A.s+E.u)/pncC().mW2)}};
// ----- grenades by the dozen, neatly spaced: on the crossings of the painted grid, row after row -----
// E.G: {x, y where it lies, x0, y0, h0 from where it comes, n0 the beat it is thrown, n1 it lies, nb it goes off}
function pncGren(E,x,y,tx,ty){const C=pncC(),[gx,gy,s0]=E.A.grid,s=C.nS,sn=s==s0,cx=sn?gx+Math.round((tx-gx)/s0-(C.nX-1)/2)*s0:tx-(C.nX-1)*s/2,cy=sn?gy+Math.round((ty-gy)/s0-(C.nY-1)/2)*s0:ty-(C.nY-1)*s/2,flip=Math.random()<.5;for(let j=0;j<C.nY;j++)for(let i=0;i<C.nX;i++){const X_=cx+i*s,Y_=cy+j*s;if(!pncIn(E,X_,Y_,10))continue;const r=flip?C.nY-1-j:j;E.G.push({x:X_,y:Y_,x0:x,y0:y,h0:70,n0:E.n,n1:E.n+1,nb:E.n+C.nW+r*C.nB,r,a:Math.random()*6,w:rnd(8,16)})}}
PNCA.gren={go(E,z,A){pncShout(E,'gren');A.f=pncFt(pncTg(E))},
 beat(E,z,A,s){if(s==1){const f=pncFt(pncTg(E));A.th=1;pncGren(E,z.gx,z.gy,f[0],f[1]);sfx('pgren',z.gx,z.gy,1)}if(s==3)A.end=1},
 upd(E,z,A){z.o8=pncO8(pncAt2(z,pncFt(pncTg(E))));z.pose={an:'throw',i:A.th?1:0}},mark(g,E,z,A){}};
function pncGrenUpd(E,dt){for(const q of E.G){if(E.n<q.n1)q.a+=q.w*dt;else if(!q.ld){q.ld=1;if(q.r==0||Math.random()<.2)sfx('ptick2',q.x,q.y,.5,.02)}}}
function pncGrenBeat(E){for(const q of E.G)if(E.n>=q.nb&&!q.dn){q.dn=1;pncBlast(E,q.x,q.y,PNCE.nR,PNCE.nD,'grenade',q.x*7%3)}E.G=E.G.filter(q=>!q.dn)}
// a small explosion: players, his own men (never himself), a short light, a burnt patch
function pncBlast(E,x,y,r,dm,w,sd){E.X.push({x,y,r,t:0});if((E.xs=(E.xs||0)+1)%2)sfx('boom',x,y,.55,.05);shk=Math.max(shk,.18);for(let i=0;i<(LMX?3:7);i++){const a=Math.random()*6.283,v=40+Math.random()*190;pt.push({x,y:y-8,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-60,l:.25+Math.random()*.3,c:['#ff9a2e','#ffd84a','#5b4a40'][i%3]})}E.sc.push({x,y,r:r*.8,t:0});if(E.sc.length>60)E.sc.shift();
 for(const p of pncAl()){const f=pncFt(p);if(Math.hypot(f[0]-x,(f[1]-y)*1.15)<r+5&&pncHurt(E,p,dm,null,w,.9))pncShove(p,Math.atan2(f[1]-y,f[0]-x),34)}pncKillMen(E,q=>Math.hypot(q.x-x,(q.y+16-y)*1.15)<r+4)}
// (his own men in the way of something of his)
function pncKillMen(E,f){const P0=P;P=PL[0];for(const q of zs)if(q.pns&&q.hp>0&&f(q)){q.npay=1;E.ff++;const a=Math.random()*6.283;hurt(q,1e6,Math.cos(a)*220,Math.sin(a)*220)}P=P0}
// ----- the whistle: a Riot Line comes in and he walks behind it -----
PNCA.riot={go(E,z,A){E.rN0=E.n;sfx('pwhis',null,null,1);pncShout(E,'riot')},
 beat(E,z,A,s){if(s==1){const p=pncTg(E),f=pncFt(p),side=f[0]>E.A.cx?0:2,G=E.A.G[side+(Math.random()<.5?0:1)];A.g=G;pncGate(E,G,1)}
  if(s==3&&A.g){const G=A.g,L=HRRSP[52](G.c[0]+(G.d?-1:1)*30,G.y-16,PNCE.rN,{a:G.d*Math.PI/2,sg:0,wait:0});zs.push(...L);E.RL={L:L[0]&&L[0].ri_?L[0].ri_.L:null,Z:L,t:0,g:G};for(const q of L)q.pnr=1;G.cl=0;A.end=1}},
 upd(E,z,A){z.o8=2;z.pose={an:'whistle',i:E.u<.5?0:1};if(A.s>1)z.o8=pncTn(z.o8,A.g?(A.g.d?0:4):2,4)}};
const pncRiotOn=E=>{const R=E.RL;return R&&R.Z.filter(q=>q.hp>0).length>1&&R.L&&typeof RIOL!='undefined'&&RIOL.includes(R.L)?R.L:null};
function pncRiotUpd(E,dt){const R=E.RL;if(!R)return;R.t+=dt;const L=R.Z.filter(q=>q.hp>0);if(R.g&&R.g.op&&L.every(q=>q.x>E.A.hall[0]+30&&q.x<E.A.hall[2]-30)&&(R.gt=(R.gt||0)+dt)>.5){pncGate(E,R.g,0);R.g=null}if(!L.length||R.t>PNCE.rT){if(R.g){pncGate(E,R.g,0)}E.RL=null;E.rN0=E.n}}
// ----- the second shift: companies march straight through the hall, in at one gate, out at the opposite one -----
PNCA.pass={go(E,z,A){sfx('pwhis',null,null,1);pncShout(E,'pass');const k=Math.random()<.5,L=k?[[0,2],[3,1]]:[[2,0],[1,3]];if(z.hp>z.mh*PNCE.pH)L.splice(Math.random()*2|0,1);A.L=L;E.pN0=E.n;for(const p of L)for(const i of p)pncGate(E,E.A.G[i],1)},
 beat(E,z,A,s){if(s==2){for(const[a,b]of A.L){const B=pncCo(E,E.A.G[a]);B.thru=E.A.G[b];B.st='march'}A.end=1}},
 upd(E,z,A){z.o8=2;z.pose={an:'whistle',i:E.u<.5?0:1}}};
// (on the beat: who is in, who is out again)
function pncPassBeat(E){for(const B of E.B.slice()){if(!B.thru)continue;const[x0,,x1]=E.A.hall,hx=pncHx(B);if(pncInside(E,B)&&!B.shut){B.shut=1;pncGate(E,B.g,0)}if(B.a==0?B.x0-hx>x1+90:B.x0+hx<x0-90){const S_=new Set(B.M);zs=zs.filter(z=>!S_.has(z));E.B=E.B.filter(q=>q!==B);pncGate(E,B.thru,0)}}
 if(E.part==2&&!E.B.length&&!E.RL&&!E.MD&&!(E.z.A&&/pass|riot|med/.test(E.z.A.k)))for(const g of E.A.G)if(g.op)pncGate(E,g,0)}
// ----- MEDICS! TO ME! -----
// E.MD: {L the medics, n0, on: the beat they began}; they run to him from a gate each and stand on both sides of him with the paddles on his coat: their backs, and the packs on them, to the hall
PNCA.med={go(E,z,A){E.w={k:'med',n0:E.n,L:[[0,'MEDICS!'],[2,'TO ME!']],end:4,big:1,sd:-1,z:1};pncWordBeat(E);const near=E.A.G.slice().sort((a,b)=>Math.hypot(a.x-z.gx,a.y-z.gy)-Math.hypot(b.x-z.gx,b.y-z.gy));A.G=[near[0],near.find(q=>q.d!==near[0].d)||near[1]].slice(0,Math.max(1,PNCE.mM));for(const q of A.G){pncGate(E,q,1);q.cl=0}},
 beat(E,z,A,s){const C=pncC();if(s==2){const L=[];A.G.forEach((q,i)=>{const m=HRRSP[53](q.c[0]+(q.d?-1:1)*40,q.y-16,1)[0];if(!m)return;m.gz='pnc';m.pnm=i?1:-1;m.rz=null;L.push(m);zs.push(m)});E.MD={L,at:0,n0:E.n}}
  const M=E.MD;if(s>2&&(!M||!M.L.length)){A.end=1;return}
  if(M&&M.at>0){M.at++;const n=M.L.filter(m=>m.pnw).length;if(n){z.hp=Math.min(z.mh,z.hp+z.mh*C.mH*n);sfx('mcharge',z.gx,z.gy,.5);FT.push({x:z.gx+rnd(-20,20),y:z.gy-112,t:'+',c:'#9be860',l:.8});if(C.mP>0&&M.at%2==0){const i=PNCMDO.slice().reverse().find(k=>!z.md[k]&&k!=4);if(i!=null){z.md[i]=1;E.bare=0;sfx('pping',z.gx,z.gy,.8)}}}if(M.at>C.mB+1){for(const m of M.L){m.gz=0;m.pnw=0;if(m.md){m.md.st='keep';m.md.t=0}}E.MD=null;A.end=1}}if(s>26)A.end=1},
 upd(E,z,A){z.pose=E.MD&&E.MD.at?{an:'reel',i:1}:A.s<4?{an:'shout',i:E.u<.5?1:0}:{an:'idle',i:E.u<.5?0:1};if(!E.MD||!E.MD.at)z.o8=2}};
// (they are steered from here; hit in the pack, from behind, it goes off: zombies/paramedic.js)
function pncMedicUpd(E,dt){const M=E.MD;if(!M)return;const z=E.z;M.L=M.L.filter(m=>m.hp>0&&zs.includes(m));for(const m of M.L){const A=m.md;if(!A)continue;if(A.st=='hurt'){A.t+=dt;if(A.t>.45){A.st='go';A.t=0}continue}m.kx*=.8;m.ky*=.8;const tx=z.gx+m.pnm*34,ty=z.gy-10,dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy);A.t+=dt;if(d>5){m.pnw=0;A.st='go';const v=Math.min(d,132*dt);m.x+=dx/d*v+m.kx*dt;m.y+=dy/d*v+m.ky*dt;m.ha=hrrTurn(m.ha||0,Math.atan2(dy,dx),dt*9);m.wk=(m.wk||0)+v}else{if(!m.pnw){m.pnw=1;A.t=0;if(!M.at)M.at=1}A.st='chg';m.ha=m.pnm>0?Math.PI:0}}
 for(const q of E.A.G)if(q.op&&!q.co&&M.L.every(m=>Math.abs(m.x-q.x)>70)&&(q.cl=(q.cl||0)+dt)>.6){pncGate(E,q,0)}}
// ================= the second part, beat by beat =================
const PNCSEQ=['cut','gren','att','cut','pass','gren','cut','riot','att','gren','pass'];
function pncPick(E){const z=E.z,C=PNCE;if(E.nk&&PNCA[E.nk]){const k=E.nk;E.nk=null;return k}const u=z.hp/z.mh;if(!pncRiotOn(E)&&((E.mdn||0)<1&&u<C.m1||(E.mdn||0)<2&&u<C.m2)){E.mdn=u<C.m2?2:1;return'med'}
 for(let i=0;i<PNCSEQ.length;i++){E.sq=((E.sq==null?-1:E.sq)+1)%PNCSEQ.length;const k=PNCSEQ[E.sq];if(k=='riot'&&(pncRiotOn(E)||E.rN0!=null&&E.n-E.rN0<C.rC))continue;if(k=='cut'&&pncRiotOn(E)||k=='pass'&&(E.B.length||pncRiotOn(E)))continue;if(k=='cut'&&pncTo(z,pncTg(E))>C.cS*2+C.cR+60)continue;return k}return'gren'}
function pncBeat2(E){const z=E.z,C=PNCE,A=z.A;if(z.zap>0){E.mv=null;return}
 if(A){A.s=E.n-A.n0;const M=PNCA[A.k];if(M.beat)M.beat(E,z,A,A.s);if(A.end&&z.A===A)pncStop(E);if(z.A)return}
 const p=pncTg(E,z.gp<=1),f=pncFt(p),a=pncAt2(z,f),d=pncTo(z,p),R=pncRiotOn(E);
 // somebody has been behind him for a while
 const bh=!R&&pncAl().some(q=>pncTo(z,q)<C.aR+40&&Math.abs(pncDa(pncAt2(z,pncFt(q)),z.o8*Math.PI/4))>Math.PI*.62);E.bh=bh?(E.bh||0)+1:0;if(E.bh>=C.ab&&z.gp>0){E.bh=0;pncDo(E,'abt');return}
 if(--z.gp<=0){const k=pncPick(E);pncDo(E,k);return}
 if(R){const c=Math.cos(R.a),s=Math.sin(R.a),x=R.x-c*86,y=R.y+16-s*76,q=pncCl(E,x,y,40),w=Math.hypot(q[0]-z.gx,q[1]-z.gy);z.o8=pncTn(z.o8,pncO8(R.a),2);if(w>10)pncStepTo(E,Math.atan2(q[1]-z.gy,q[0]-z.gx),Math.min(w,C.gs*1.7));else E.mv=null;return}
 z.o8=pncTn(z.o8,pncO8(a),C.tn);const[c,s]=pncDir(z.o8),e=Math.abs(pncDa(a,z.o8*Math.PI/4));if(d>C.nr&&e<Math.PI*.4){pncStepTo(E,z.o8*Math.PI/4,Math.min(C.gs,d-C.nr*.8));sfx('pstep',z.gx,z.gy,.7)}else E.mv=null}
function pncUpd2(E,dt){const z=E.z,A=z.A;if(z.zap>0){z.zap-=dt;z.pose={an:'zap',i:Math.floor(E.tm*13)%3};if((E.zp=(E.zp||0)-dt)<=0){E.zp=.09;for(let i=0;i<4;i++)pt.push({x:z.gx+rnd(-24,24),y:z.gy-rnd(10,100),vx:rnd(-160,160),vy:rnd(-160,60),l:.2,c:i%2?'#8fe6ff':'#ffffff'});if(Math.random()<.4)sfx('mfizz',z.gx,z.gy,.6,.1)}if(z.zap<=0){z.zap=0;pncStop(E,3);z.pose={an:'reel',i:1}}return}
 if(A){const M=PNCA[A.k];A.s=E.n-A.n0;if(M.upd)M.upd(E,z,A,dt)}else{const m=E.mv&&(E.mv.x1!=E.mv.x0||E.mv.y1!=E.mv.y0);z.pose=m?{an:'walk',i:(E.n&1)*4+Math.min(3,E.u*4|0)}:{an:'idle',i:E.u<.5?0:1}}
 pncGenTouch(E,24)}
// his steps between two beats
function pncMvUpd(E){const m=E.mv,z=E.z;if(!m||z.h>0)return;const u=E.n>m.n?1:cl(E.u/m.d,0,1),e=u*u*(3-2*u);z.gx=m.x0+(m.x1-m.x0)*e;z.gy=m.y0+(m.y1-m.y0)*e}
function pncGenTouch(E,r,dm){const z=E.z;for(const p of pncAl()){if(p.inv>0||p.pnk)continue;const d=pncTo(z,p);if(d<r+7&&pncHurt(E,p,dm||1,null,'general',1)){const f=pncFt(p);pncShove(p,Math.atan2(f[1]-z.gy,f[0]-z.gx),64);sfx('club',p.x,p.y,.8)}}}
// ================= the last part: he leads them himself =================
// E.K: {x0, y0, x1, y1 him at the ends of this beat, a 0…3 which way, H: the way he came [[x, y], …] every 6 px, the newest last; M his men (z.pns.ld = {r rank, f file}); q: the turn that is announced {a, n1, x, y}; st 'run' | 'gasp', n1 until when; sm same turns in a row}
const pncR3=E=>{const[a,b,c,d]=E.A.hall;return[a+76,E.A.sb[3]+84,c-76,d-74]};
function pncLeadGo(E){const z=E.z,R=pncR3(E),x=cl(z.gx,R[0]+280,R[2]-280),y=cl(z.gy,R[1]+40,R[3]-120),a=pncFt(pncTg(E,1))[0]>x?0:2,s=a?1:-1,K=E.K={x0:x,y0:y,x1:x,y1:y,a,H:[],M:[],q:null,st:'form',n1:E.n+4,sm:0};z.gx=x;z.gy=y;for(let i=60;i>=0;i--)K.H.push([cl(x+s*i*6,R[0]-30,R[2]+30),y]);pncFill(E)}
// men run in from the gates until the column is full again
function pncFill(E){const K=E.K,C=PNCE,G=E.A.G.slice().sort((a,b)=>Math.abs(a.x-K.x1)-Math.abs(b.x-K.x1));let n=0;for(let r=1;r<=C.lY;r++)for(let f=0;f<C.lX;f++){if(K.M.some(z=>z.pns.ld.r==r&&z.pns.ld.f==f))continue;const g=G[n%2],x=g.c[0]+rnd(-40,40),y=g.y+rnd(-80,80),z=pncManNew(E,null,0,0,Math.random()*4|0,x,y);z.pns.ld={r,f};z.spm=1;K.M.push(z);n++;g.op||pncGate(E,g,1);g.cl=0}K.fl=n?1:0}
// the point s px behind him on the way he came, and which way it went there
function pncWay(K,s){const H_=K.H,n=H_.length,i=cl(n-1-s/6,0,n-1),a=Math.floor(i),b=Math.min(n-1,a+1),u=i-a,p=H_[a],q=H_[b],m=H_[Math.max(0,a-3)],w=H_[Math.min(n-1,a+4)];return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,Math.atan2(w[1]-m[1],w[0]-m[0])]}
const pncRoom=(E,x,y,a)=>{const R=pncR3(E);return[R[2]-x,R[3]-y,x-R[0],y-R[1]][a]};
// which way next: along whoever he is after, with room to run; the lane is on the floor lL beats before
function pncLeadPick(E){const C=pncC(),K=E.K,d=PNCD[K.a],L=C.lL,x=K.x0+d[0]*C.lS*L,y=K.y0+d[1]*C.lS*L,p=pncTg(E,Math.random()<.2),f=pncFt(p),v=pncSlow()*.92,T=E.T,half=PNCE.lX*15+22;let b=null;
 for(const t of[0,1,3]){const a=(K.a+t)%4,e=PNCD[a],r=t?pncRoom(E,x,y,a):pncRoom(E,K.x1,K.y1,a)-C.lS*L;if(r<(t?C.lS*2.6:C.lS*.4))continue;let s=Math.random()*.9;const al=(f[0]-x)*e[0]+(f[1]-y)*e[1],la=Math.abs((f[0]-x)*e[1]-(f[1]-y)*e[0]);if(t==0)s+=.7;if(al>0&&al<r+60)s+=cl(2.6-la/90,0,2.6);else s-=.8;if(t&&K.lt===t&&K.sm>1)s-=2.5;
  // nobody may be shut in: whoever stands in the lane has to have time to leave it
  let ok=1;if(t)for(const q of pncAl()){const g=pncFt(q),A=(g[0]-x)*e[0]+(g[1]-y)*e[1],B=Math.abs((g[0]-x)*e[1]-(g[1]-y)*e[0]);if(A>-40&&A<r+40&&B<half){const tm=(L+Math.max(0,A-30)/C.lS)*T;if((half-B+12)/v+.38>tm||E.Q.length&&B<half+16)ok=0/* (not on top of squares that glow) */}}if(!ok)s-=6;if(!b||s>b.s)b={t,a,s,r,ok}}
 return b?{...b,x,y}:null}
function pncBeat3(E){const K=E.K,z=E.z,C=PNCE,d=PNCD;if(!K)return;pncSqBeat(E);/* (first of all, whatever he does: what glows goes up on its beat) */
 for(const g of E.A.G)if(g.op&&K.M.every(m=>Math.abs(m.x-g.x)>80||Math.abs(m.y-g.y)>150)&&(g.cl=(g.cl||0)+1)>1)pncGate(E,g,0);
 K.x0=K.x1;K.y0=K.y1;if(K.st=='form'){if(E.n>=K.n1){K.st='run';K.nr=E.n;pncShout(E,'lead')}return}
 if(K.st=='gasp'){if(z.open>0)z.open--;if(E.n==K.n1-2&&C.lY>0)pncFill(E);if(E.n>=K.n1){K.st='run';K.nr=E.n;z.open=0;pncShout(E,'lead')}return}
 if(K.q&&E.n>=K.q.n1){K.a=K.q.a;K.sm=K.lt===K.q.t?K.sm+1:1;K.lt=K.q.t;K.q=null}
 // out of breath
 if(E.n-K.nr>=C.lR&&!K.q){K.st='gasp';K.n1=E.n+C.lO;z.open=C.lO;pncSay(E,PNCLN.gasp[(E.gs=(E.gs||0)+1)%PNCLN.gasp.length],2);sfx('mwheeze',z.gx,z.gy,1);return}
 {const r=pncRoom(E,K.x0,K.y0,K.a),L=Math.min(C.lS,Math.max(0,r));K.x1=K.x0+d[K.a][0]*L;K.y1=K.y0+d[K.a][1]*L}
 if(!K.q&&E.n-K.nr>=1){const b=pncLeadPick(E);if(b&&b.t){K.q={a:b.a,t:b.t,n1:E.n+C.lL,x:b.x,y:b.y,r:b.r};E.w={k:'ld',n0:E.n,L:[[0,b.t==1?'RIGHT!':'LEFT!']],end:2,big:0,sd:-1,z:1};pncWordBeat(E)}}}
function pncUpd3(E,dt){const K=E.K,z=E.z,C=PNCE;if(!K)return;const run=K.st=='run',e=E.u;if(run||K.st=='gasp'){z.gx=K.x0+(K.x1-K.x0)*e;z.gy=K.y0+(K.y1-K.y0)*e}const l=K.H[K.H.length-1],dd=Math.hypot(z.gx-l[0],z.gy-l[1]);if(dd>=6){const n=Math.floor(dd/6);for(let i=1;i<=n;i++)K.H.push([l[0]+(z.gx-l[0])*i*6/dd,l[1]+(z.gy-l[1])*i*6/dd]);if(K.H.length>90)K.H.splice(0,K.H.length-90)}
 z.o8=K.a*2;const mv=run&&(K.x1!=K.x0||K.y1!=K.y0);z.pose=run?mv?{an:'mrun',i:Math.floor(((E.n&1)+E.u)*6)%6}:{an:'mrun',i:Math.floor(E.u*6)%6}:K.st=='gasp'?{an:'mstand',i:Math.floor(E.tm*2.6)%2}:{an:'mstand',i:0};
 if(mv&&(E.tr3=(E.tr3||0)-dt)<=0){E.tr3=.05;z.trl.push({an:'mrun',i:z.pose.i,o8:z.o8,x:z.gx,y:z.gy,a:.8});if(z.trl.length>4)z.trl.shift()}for(const q of z.trl)q.a-=dt*4;z.trl=z.trl.filter(q=>q.a>0);
 // his men
 let gone=0;for(const m of K.M){const q=m.pns;if(!(m.hp>0)){gone=1;pncBody(E,m);sfx('pfall',m.x,m.y,.6,.04);if(Math.random()<C.amP)pncBoxAt(E,m.x,m.y+14,'am');continue}const w=pncWay(K,30+q.ld.r*35),o=(q.ld.f-(C.lX-1)/2)*31,tx=w[0]-Math.sin(w[2])*o,ty=w[1]+Math.cos(w[2])*o;m.x+=(m.kx||0)*dt;m.y+=(m.ky||0)*dt;m.kx*=.85;m.ky*=.85;const dx=tx-m.x,dy=ty-16-m.y,D_=Math.hypot(dx,dy),v=(run?C.lS/E.T:60)+90+D_*1.1,s=Math.min(D_,v*dt);if(D_>.2){m.x+=dx/D_*s;m.y+=dy/D_*s}q.far=D_>26?1:0;q.o8=D_>26?pncO8(Math.atan2(dy,dx)):pncO8(w[2]);q.run=run||q.far;
  if((run||q.far)&&K.st!='gasp')for(const p of pncAl()){if(p.inv>0||p.pnk)continue;const f=pncFt(p);if(Math.hypot(m.x-f[0],(m.y+16-f[1])*1.15)<17&&pncHurt(E,p,C.tD,null,'column',C.tI)){sfx('club',p.x,p.y,.8);pncOut(E,p,q.o8*Math.PI/4,w)}}}
 if(gone){K.M=K.M.filter(m=>m.hp>0);/* ranks close up */for(let f=0;f<C.lX;f++)K.M.filter(m=>m.pns.ld.f==f).sort((a,b)=>a.pns.ld.r-b.pns.ld.r).forEach((m,i)=>m.pns.ld.r=i+1)}
 if(run)for(const p of pncAl()){if(p.inv>0||p.pnk)continue;if(pncTo(z,p)<31&&pncHurt(E,p,C.lD,null,'charge',1.1)){sfx('pcut',p.x,p.y,1);pncOut(E,p,K.a*Math.PI/2,[z.gx,z.gy])}}}
// out of the way of the column that runs along a: to the side somebody is on, a wall permitting
function pncOut(E,p,a,c){const f=pncFt(p),lx=-Math.sin(a),ly=Math.cos(a);let s=(f[0]-c[0])*lx+(f[1]-c[1])*ly>=0?1:-1;if(!pncIn(E,f[0]+lx*s*80,f[1]+ly*s*80,8))s=-s;pncShove(p,Math.atan2(ly*s,lx*s),84)}
// ================= the squares of the floor =================
// E.Q: {c, r (column, row), x, y, n0 the beat it begins to glow, n1 it goes up, w which wave}. PNCSQ: a pattern gives waves of squares, the second and later ones PNCE.qG beats after each other
const PNCSQ={chess:(N,M)=>{const b=Math.random()<.5?0:1;return[(c,r)=>(c+r)%2==b,(c,r)=>(c+r)%2!=b]},rows:(N,M)=>{const b=Math.random()<.5?0:1;return[(c,r)=>r%2==b,(c,r)=>r%2!=b]},cols:()=>{const b=Math.random()<.5?0:1;return[(c,r)=>c%2==b,(c,r)=>c%2!=b]},
 rings:(N,M)=>{const d=(c,r)=>Math.min(c,r,N-1-c,M-1-r),b=Math.random()<.5?0:1;return[(c,r)=>d(c,r)%2==b,(c,r)=>d(c,r)%2!=b]},pairs:()=>{const b=Math.random()<.5?0:1,q=(c,r)=>((c>>1)+(r>>1))%2;return[(c,r)=>q(c,r)==b,(c,r)=>q(c,r)!=b]},
 slant:()=>{const o=Math.random()*3|0,s=Math.random()<.5?1:2;return[0,1,2].map(i=>(c,r)=>(c+r*s+o)%3==i)},cross:(N,M,at)=>{const L=at.slice(0,3);return[(c,r)=>L.some(q=>q[0]==c||q[1]==r)]},knight:(N,M,at)=>[(c,r)=>at.some(q=>{const a=Math.abs(q[0]-c),b=Math.abs(q[1]-r);return a+b==3&&a&&b||!a&&!b})]};
const pncSqXY=(E,c,r)=>{const[gx,gy,s]=E.A.grid;return[gx+(c+.5)*s,gy+(r+.5)*s]};
function pncSqMake(E,k){const[gx,gy,s,N,M]=E.A.grid,C=PNCE,at=pncAl().map(p=>{const f=pncFt(p);return[cl(Math.floor((f[0]-gx)/s),0,N-1),cl(Math.floor((f[1]-gy)/s),0,M-1)]}),L=PNCSQ[k](N,M,at),Q=[];L.forEach((F,w)=>{for(let r=0;r<M;r++)for(let c=0;c<N;c++){if(!F(c,r))continue;const[x,y]=pncSqXY(E,c,r);if(!pncIn(E,x,y,20))continue;Q.push({c,r,x,y,w,n0:E.n+w*C.qG,n1:E.n+C.qW+w*C.qG})}});return Q}
// would everybody find a way? Walked through as for the orders (pncReach): the squares when they go up, and the lane he runs along
function pncSqOk(E,Q){const C=pncC(),K=E.K,T=E.T,v=pncSlow()*.92,R=C.qR+7,by={};let last=0;for(const q of Q){const k=q.n1-E.n;(by[k]||(by[k]=[])).push(q);last=Math.max(last,k)}
 const lane=[];if(K&&K.st=='run'){let x=K.x0,y=K.y0,a=K.a;for(let n=0;n<5;n++){if(K.q&&E.n+n>=K.q.n1)a=K.q.a;const r=Math.min(C.lS,Math.max(0,pncRoom(E,x,y,a))),X_=x+PNCD[a][0]*r,Y_=y+PNCD[a][1]*r;lane.push([x,y,X_,Y_]);x=X_;y=Y_}}
 const H_=(b,x,y)=>{const i=Math.round(b);if(by[i]&&Math.abs(b-i)<.22)for(const q of by[i])if(Math.abs(q.x-x)<R&&Math.abs(q.y-y)<R)return 1;const l=lane[b|0];if(l){const f=b-(b|0);if(Math.hypot(l[0]+(l[2]-l[0])*f-x,l[1]+(l[3]-l[1])*f-y)<34)return 1}return 0};
 for(const p of pncAl()){const f=pncFt(p);if(pncReach(E,f[0],f[1],last+1,T,v,H_).n<2)return 0}return 1}
const PNCSO=['chess','rows','knight','cols','pairs','cross','rings','slant'];
function pncSqBeat(E){const C=pncC();let n=0;for(const q of E.Q)if(E.n>=q.n1&&!q.dn){q.dn=1;n++;pncSqUp(E,q)}if(n){sfx('psquare',null,null,1);shk=Math.max(shk,.3);const L=E.Q.filter(q=>q.dn);pncKillMen(E,m=>L.some(q=>Math.abs(q.x-m.x)<C.qR&&Math.abs(q.y-m.y-16)<C.qR)&&Math.random()<C.qM);E.Q=E.Q.filter(q=>!q.dn)}if(E.Q.some(q=>q.n0==E.n))sfx('ptick',null,null,.9);else if(E.Q.length)sfx('ptick',null,null,.4);
 if(E.Q.length||E.K&&E.K.st=='gasp'){E.qn=E.n+C.qP;return}if(E.n<(E.qn||0)||!pncAl().length)return;const first=(E.sqn||0)<2;for(let i=0;i<5;i++){const k=E.nq_&&PNCSQ[E.nq_]?E.nq_:first?PNCSO[E.sqn||0]:PNCSO[Math.random()*PNCSO.length|0];if(k===E.lq&&!E.nq_&&i<4)continue;const Q=pncSqMake(E,k);if(!pncSqOk(E,Q)&&!(E.nq_&&i>3)){E.sqb=(E.sqb||0)+1;continue}E.nq_=null;E.lq=k;E.sqn=(E.sqn||0)+1;E.Q=Q;(E.dn||(E.dn={}))['sq_'+k]=(E.dn['sq_'+k]||0)+1;sfx('ptick',null,null,1);if(E.sqn==1)pncShout(E,'fire');return}E.qn=E.n+1}
function pncSqUp(E,q){const C=pncC();E.X.push({x:q.x,y:q.y,t:-Math.random()*.05,sq:1});E.sc.push({x:q.x,y:q.y,sq:1,t:0});if(E.sc.length>120)E.sc.splice(0,E.sc.length-120);for(const p of pncAl()){const f=pncFt(p);if(Math.abs(f[0]-q.x)<C.qR+3&&Math.abs(f[1]-q.y)<C.qR+3&&pncHurt(E,p,C.qD,null,'square',1))pncShove(p,Math.atan2(f[1]-q.y,f[0]-q.x),40)}}
Object.assign(SF,{
 // a medal, or a grenade, on concrete
 ptick2:(t,d)=>{const f=rnd(1700,2500);osc('sine',f,f*.98,t,.10,.10,d,.001);noise(t,.02,.14,d,'highpass',2600);return .12},
 // the megaphone is switched on
 pmic2:(t,d)=>{noise(t,.03,.2,d,'bandpass',1800,0,3);osc('sine',1500,2350,t+.05,.5,.07,d,.12);return .6},
 // one pair of heavy boots
 pstep:(t,d)=>{noise(t,.07,.3,d,'lowpass',620,150);osc('sine',98,46,t,.11,.36,d,.002);noise(t+.015,.03,.12,d,'bandpass',2100,900,2);return .13}});
