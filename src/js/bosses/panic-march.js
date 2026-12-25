//# bosses/panic-march.js — the companies that march for General Panic: men in rank and file who step on the beat and turn on his word, a standard bearer in their midst, ranks that close up; his orders and how he picks them; HOLD THE LINE; what is left of a company without its flag (Dec 25, 2026)
// A company B (E.B): {n number, a which way it marches (0 east, 1 south, 2 west, 3 north), x, y its middle on the ground (x0, y0 … x1, y1 where it was and will be at the ends of this beat), nx, ny how many men along x and y, M its men, st 'wait' | 'march' | 'hold', g its gate}.
// Its men are ordinary zombies (type 0, so everything that hits zombies hits them) with z.pns: {B, i, j his place, dx, dy how far he still is from it, v which figure (4: the bearer), o8 the way he looks}; z.gz: they don't walk by themselves (garZ).
// An order (E.o) is one word for all of them: each company turns to ITS left. PNCW: the words, and on which beat of the order each is said; it takes hold on the beat after the last word.
var PNC=null;
const PNCD=[[1,0],[0,1],[-1,0],[0,-1]],PNCW={go:['FORWARD…','MARCH!'],left:['LEFT…','TURN!'],right:['RIGHT…','TURN!'],about:['ABOUT…','TURN!'],hold:['HOLD…','THE…','LINE!']},PNCTR={left:3,right:1,about:2,on:0};
const pncFt=p=>[p.x,p.y+16],pncAl=()=>PL.filter(alive),pncEz=u=>{u=cl(u/.8,0,1);return u*u*(3-2*u)};
// how fast the slowest who is still up walks (px a second): what every search for a way out reckons with
const pncSlow=()=>Math.min(132,...pncAl().map(p=>115*(p.sp||1)*(p.slk||1)));
// ================= the hall =================
const PNCA0={hall:[1440,192,2656,1088],grid:[1472,208,96,12,9],stand:[2048,262,40],gates:{w1:'gW1',w2:'gW2',e1:'gE1',e2:'gE2'},south:'dPar',out:'dL1'};
function pncArena(at){const A=Object.assign({},PNCA0,at||{}),[x0,y0,x1,y1]=A.hall;A.cx=(x0+x1)/2;A.cy=(y0+y1)/2;A.at=[A.stand[0],A.stand[1]+20,A.stand[2]];/* (where he stands on it: right behind the microphone) */A.sb=[A.stand[0]-146,y0-10,A.stand[0]+146,A.stand[1]+40];
 A.G=['w1','w2','e1','e2'].map(k=>{const id=(A.gates||{})[k],D=id!=null&&typeof raidDoor=='function'?raidDoor(id):null,w=k[0]=='w',y=D?D.y:k[1]=='1'?400:880;return{k,id,D,d:w?0:2,x:w?x0-12:x1+12,y,c:[w?x0-112:x1+112,y],op:null,bx:null}});
 const S_=A.south!=null&&typeof raidDoor=='function'?raidDoor(A.south):null;A.S={D:S_,x:A.cx,y:y1+12,bx:null};return A}
// a gate up or down: the map's own door, or (as long as there is none) a wall nobody sees
const pncBox=(o,on)=>{if(on&&!o.bx){o.bx=o.d==null?[o.x-112,o.y-12,224,24,1]:[o.x-12,o.y-112,24,224,1];o.bx.b0=o.bx.slice(0,4);wrkAdd([o.bx])}else if(!on&&o.bx){wrkRm([o.bx]);o.bx=null}};
function pncGate(E,g,on){if(g.op===on)return;g.op=on;if(on&&typeof raidSee=='function'&&typeof raidZoneAt=='function')try{const z=raidZoneAt(g.c[0],g.c[1]);if(z)raidSee(z)}catch(e){pncErr('quarters',e)}if(g.D)on?raidOpen(g.D):raidShut(g.D);else{pncBox(g,!on);if(E.t>.5)sfx('rdblast' in SF?'rdblast':'edoor',g.x,g.y,1)}}
// is a spot on the floor of the hall, m px clear of its walls and of the stand?
const pncIn=(E,x,y,m=0)=>{const[a,b,c,d]=E.A.hall,s=E.A.sb;return x>a+m&&x<c-m&&y>b+m&&y<d-m&&!(x>s[0]-m&&x<s[2]+m&&y<s[3]+m)};
const pncCl=(E,x,y,m=0)=>{const[a,b,c,d]=E.A.hall,s=E.A.sb;x=cl(x,a+m,c-m);y=cl(y,b+m,d-m);if(x>s[0]-m&&x<s[2]+m&&y<s[3]+m)y=s[3]+m;return[x,y]};
// ================= a company =================
const pncHx=B=>(B.nx-1)/2*PNCE.sp+13,pncHy=B=>(B.ny-1)/2*PNCE.sp+13,pncOff=(B,i,j)=>[(i-(B.nx-1)/2)*PNCE.sp,(j-(B.ny-1)/2)*PNCE.sp];
// how far back somebody stands in it (0: the front rank), and in which file
const pncRk=(B,i,j)=>[B.nx-1-i,B.ny-1-j,i,j][B.a],pncFl=(B,i,j)=>B.a%2?i:j;
function pncManNew(E,B,i,j,v,x,y){const C=pncC(),z=mk(0,x,y-16);z.lk=null;z.gz='pnc';z.ri=0;z.spm=1;z.hp*=v==4?C.bh:C.mh;z.m0=z.mh=z.hp;z.ph=Math.random();z.pns={B,i,j,dx:0,dy:0,v,o8:B?B.a*2:2,st:'in',aim:0,kick:0};zs.push(z);return z}
function pncCo(E,g,o={}){const C=pncC(),hz=g.d%2==0,fx=o.fx||C.fx,fy=o.fy||C.fy,B={n:++E.cn,g,a:g.d,x:g.c[0],y:g.c[1],nx:hz?fy:fx,ny:hz?fx:fy,M:[],st:'wait',fo:0,dr:0,lead:!!o.lead};B.x0=B.x1=B.x;B.y0=B.y1=B.y;const bi=Math.floor((B.nx-1)/2),bj=Math.floor((B.ny-1)/2);
 for(let j=0;j<B.ny;j++)for(let i=0;i<B.nx;i++){const br=i==bi&&j==bj&&!o.nf,q=pncOff(B,i,j),r=Math.random(),z=pncManNew(E,B,i,j,br?4:r<.52?0:r<.70?1:r<.87?2:3,B.x+q[0],B.y+q[1]);B.M.push(z);if(br)B.b=z}
 E.B.push(B);return B}
// where it gets to on one beat from x, y: at a wall, or at the stand, it marks time
function pncStep(E,B,x,y,a,L){if(B.thru)return[x+PNCD[a][0]*L,y+PNCD[a][1]*L];const[hx0,hy0,hx1,hy1]=E.A.hall,s=E.A.sb,hx=pncHx(B)+4,hy=pncHy(B)+4,d=PNCD[a];let u=x+d[0]*L,v=y+d[1]*L;if(a==0){let m=hx1-hx;if(y-hy<s[3]&&x+hx<=s[0]+2)m=Math.min(m,s[0]-hx);u=Math.min(u,Math.max(x,m))}else if(a==2){let m=hx0+hx;if(y-hy<s[3]&&x-hx>=s[2]-2)m=Math.max(m,s[2]+hx);u=Math.max(u,Math.min(x,m))}else if(a==1)v=Math.min(v,Math.max(y,hy1-hy));else{let m=hy0+hy;if(x+hx>s[0]&&x-hx<s[2])m=s[3]+hy;v=Math.max(v,Math.min(y,m))}return[u,v]}
const pncInside=(E,B)=>B.x1-pncHx(B)>E.A.hall[0]-2&&B.x1+pncHx(B)<E.A.hall[2]+2;
// the beat: everybody takes his step
function pncCoBeat(E,B){B.x0=B.x1;B.y0=B.y1;if(B.st=='march'){const q=pncStep(E,B,B.x1,B.y1,B.a,PNCE.st);B.mt=q[0]==B.x1&&q[1]==B.y1?1:0;B.x1=q[0];B.y1=q[1]}}
function pncTurn(E,B,a){B.a=(a%4+4)%4;for(const z of B.M)z.pns.o8=B.a*2;B.dr=.3}
// ranks close up: whoever stands behind a gap steps into it; a rank that is empty at the back is gone, and the flag stays in the middle
function pncDress(E,B){const C=pncC(),n=B.M.length;if(!n)return;const hz=B.a%2==0,d=PNCD[B.a];let dep=hz?B.nx:B.ny,wid=hz?B.ny:B.nx;const wp=z=>{const q=pncOff(B,z.pns.i,z.pns.j);return[B.x+q[0]+z.pns.dx,B.y+q[1]+z.pns.dy]},W0=B.M.map(wp);
 while(dep>1&&n<=wid*(dep-1)){dep--;for(const k of['x','x0','x1'])B[k]+=d[0]*C.sp/2;for(const k of['y','y0','y1'])B[k]+=d[1]*C.sp/2}
 while(dep<=2&&wid>2&&n<=(wid-1)*dep)wid--;B.nx=hz?dep:wid;B.ny=hz?wid:dep;
 const cell=(r,f)=>hz?[B.a==0?B.nx-1-r:r,f]:[f,B.a==1?B.ny-1-r:r],mr=Math.floor(dep/2-(dep%2?0:.01)),mf=Math.floor((wid-1)/2),L=[];for(let r=0;r<dep;r++)for(let f=0;f<wid;f++)if(!(B.b&&r==mr&&f==mf))L.push([r,f,Math.abs(f-(wid-1)/2)]);L.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
 const F=B.M.map((z,i)=>({z,w:W0[i]})),set=(e,c)=>{const q=pncOff(B,c[0],c[1]),m=e.z.pns;m.i=c[0];m.j=c[1];m.dx=e.w[0]-B.x-q[0];m.dy=e.w[1]-B.y-q[1];e.t=1};if(B.b){const e=F.find(e=>e.z===B.b);if(e)set(e,cell(mr,mf))}
 for(const[r,f]of L){const c=cell(r,f),q=pncOff(B,c[0],c[1]);let b=null,bd=1e9;for(const e of F){if(e.t)continue;const ex=e.w[0]-B.x-q[0],ey=e.w[1]-B.y-q[1],al=ex*d[0]+ey*d[1],la=Math.abs(ex*d[1]-ey*d[0]),v=Math.hypot(al,la)+la*.35+(al>4?30:0);if(v<bd){bd=v;b=e}}if(!b)break;set(b,c)}}
// every frame
function pncCoUpd(E,B,dt){const C=pncC(),e=B.st=='march'?pncEz(E.u):1;B.x=B.x0+(B.x1-B.x0)*e;B.y=B.y0+(B.y1-B.y0)*e;let gone=0;
 for(const z of B.M){const m=z.pns;if(!(z.hp>0)){gone=1;pncBody(E,z);sfx('pfall',z.x,z.y,.7,.04);if(Math.random()<C.amP)pncBoxAt(E,z.x,z.y+14,'am');continue}if(z.gz=='hst'){/* (jerking from a medic's pack: he stays where he is and runs after them later) */const q=pncOff(B,m.i,m.j);m.dx=z.x-B.x-q[0];m.dy=z.y+16-B.y-q[1];continue}
  m.dx+=(z.kx||0)*dt;m.dy+=(z.ky||0)*dt;z.kx*=.85;z.ky*=.85;const d=Math.hypot(m.dx,m.dy);if(d>.4){const s=Math.min(d,(52+d*2.4)*dt);m.dx-=m.dx/d*s;m.dy-=m.dy/d*s;m.run=d>4?1:0}else m.dx=m.dy=m.run=0;if(m.kick>0)m.kick-=dt;const q=pncOff(B,m.i,m.j);z.x=B.x+q[0]+m.dx;z.y=B.y+q[1]+m.dy-16}
 if(gone){B.M=B.M.filter(z=>z.hp>0);B.dr=B.dr>0?B.dr:.16;if(B.b&&!(B.b.hp>0)){pncBreak(E,B);return}if(!B.M.length){E.B=E.B.filter(q=>q!==B);return}}
 if(B.dr>0&&(B.dr-=dt)<=0)pncDress(E,B)}
// ----- touched -----
// hearts by what somebody has at most (with many hearts one loses more, though not as much more as one has); w: the word for it (tests, bots)
function pncHurt(E,p,dm,a,w,inv){if(!alive(p)||p.inv>0)return 0;const n=Math.round(dm*Math.pow(Math.max(1,(p.mx||5)/5),.5)*2)/2,h=p.hp;hitP(p,n,null);if(inv)p.inv=Math.max(p.inv,inv);E.hits++;E.hb[w]=(E.hb[w]||0)+Math.max(0,h-p.hp);if(p.hp<h)shk=Math.max(shk,.2);return 1}
// thrown, not moved in one go: over a fifth of a second (pncPl)
const pncShove=(p,a,d)=>{p.pnk={x:Math.cos(a)*d,y:Math.sin(a)*d,t:.2}};
function pncCoTouch(E,B){if(B.st=='wait')return;const C=pncC();for(const p of pncAl()){if(p.inv>0||p.pnk)continue;const f=pncFt(p);if(Math.abs(f[0]-B.x)>pncHx(B)+34||Math.abs(f[1]-B.y)>pncHy(B)+34)continue;/* (between two of them inside the company is no place to stand either) */const R_=Math.abs(f[0]-B.x)<pncHx(B)-8&&Math.abs(f[1]-B.y)<pncHy(B)-8?30:17;let hit=0;for(const z of B.M)if(Math.hypot(z.x-f[0],(z.y+16-f[1])*1.15)<R_){hit=1;break}if(!hit)continue;
  // out of its way: to the side that is nearer, unless a wall is there
  const d=PNCD[B.a],lx=-d[1],ly=d[0],o=(f[0]-B.x)*lx+(f[1]-B.y)*ly,w=(B.a%2?pncHx(B):pncHy(B))+24;let s=o>=0?1:-1;const ok=q=>pncIn(E,f[0]+lx*(q*w-o),f[1]+ly*(q*w-o),8);if(!ok(s)&&ok(-s))s=-s;const L=cl(Math.abs(s*w-o),C.tK*.6,190);if(pncHurt(E,p,C.tD,null,'march',C.tI)){sfx('club',p.x,p.y,.8);pncShove(p,Math.atan2(ly*s+d[1]*.35,lx*s+d[0]*.35),L)}}}
// ================= his orders =================
// said now, taking hold in L beats (HOLD: said over pncC().vB+2 beats, they stand from the second)
function pncOrder(E,k,L,run){E.o={k,n0:E.n,L,run:run||4,ex:0};if(k!='on')pncWord(E,k,L);return E.o}
function pncWord(E,k,L){const w=PNCW[k];E.w={k,n0:E.n,L:k=='hold'?[[0,w[0]],[2,w[1]],[2+pncC().vB,w[2]]]:[[0,w[0]],[Math.max(1,L-1),w[1]]],end:k=='hold'?3+pncC().vB:L+1,big:k=='hold'?2:1,sd:-1};E.ges={left:2,right:0,go:3,about:5,hold:4}[k]}
function pncObey(E){const o=E.o,k=o.k;o.ex=1;if(k=='hold'){pncHold(E);return}let t=0;for(const B of E.B){if(k=='go'){if(B.st!='march'){B.st='march';for(const z of B.M)z.pns.aim=0}}else if(k!='on'&&B.st=='march'&&pncInside(E,B)){pncTurn(E,B,B.a+PNCTR[k]);t=1}}if(t)sfx('pclack',null,null,.9)}
// ----- which one? -----
// Every order he could give now is marched through in thought, beat by beat, for all companies at once; for every player a search over the floor asks where somebody who walks as the slowest of them could still be, step by step, without being touched
// (pncReach). Orders that leave somebody no way out are not given. Of the others he takes the one that comes nearest to them.
const PNCRC=32,PNCRS={A:null,L:0};
// H(b, x, y): is x, y touched at beat b (counted from now, with fractions)? → {n: how many places are left at the end, th: the beat somebody who stands still is touched (or null)}
function pncReach(E,x,y,nb,T,v,H){const[x0,y0,x1,y1]=E.A.hall,c=PNCRC,nx=Math.floor((x1-x0)/c),ny=Math.floor((y1-y0)/c),N=nx*ny;if(!PNCRS.A||PNCRS.A.length!==N)PNCRS.A=new Int32Array(N);const S_=PNCRS.A,dt=c/v,n=Math.ceil(nb*T/dt),w=Math.ceil(.42/dt),free=j=>pncIn(E,x0+(j%nx+.5)*c,y0+((j/nx|0)+.5)*c,6);let L=[cl((y-y0)/c|0,0,ny-1)*nx+cl((x-x0)/c|0,0,nx-1)],th=null;const i0=L[0],hot0=H(0,x,y);
 for(let s=1;s<=n;s++){const t=s*dt,b=t/T,id=++PNCRS.L,Q=[];if(th==null&&H(b,x,y))th=b;for(const i of L){const a=i%nx,e=i/nx|0;for(let k=0;k<(s>w?5:1);k++){const u=a+(k==1?1:k==2?-1:0),q=e+(k==3?1:k==4?-1:0);if(u<0||q<0||u>=nx||q>=ny)continue;const j=q*nx+u;if(S_[j]===id)continue;S_[j]=id;if(k&&!free(j))continue;
    // (as long as he has not moved he stands where he stands, not in the middle of a square; whoever is in it already gets a moment to get out)
    const X_=j===i0?x:x0+(u+.5)*c,Y_=j===i0?y:y0+(q+.5)*c;if(H(b,X_,Y_)&&!(hot0&&t<.9))continue;Q.push(j)}}L=Q;if(!L.length)return{n:0,th,b}}
 return{n:L.length,th}}
// the companies' boxes on every beat from now if order k takes hold in L beats and they go on for run more
function pncSim(E,k,L,run){const R=[];for(const B of E.B){if(B.st!='march'&&k!='go')continue;const hx=pncHx(B)+9,hy=pncHy(B)+9,P=[[B.x0,B.y0],[B.x1,B.y1]];let a=B.a,x=B.x1,y=B.y1,ws=0;for(let n=1;n<=L+run;n++){if(n==L&&k!='on'&&k!='go'&&pncInside(E,B))a=(a+PNCTR[k])%4;if(k=='go'&&n<L){P.push([x,y]);continue}const q=pncStep(E,B,x,y,a,PNCE.st);if(q[0]==x&&q[1]==y)ws++;x=q[0];y=q[1];P.push([x,y])}R.push({P,hx,hy,ws,B})}return R}
const pncHot=R=>(b,x,y)=>{for(const r of R){const i=Math.min(r.P.length-2,b|0),f=Math.min(1,b-i),p=r.P[i],q=r.P[i+1];if(Math.abs(x-p[0]-(q[0]-p[0])*f)<r.hx&&Math.abs(y-p[1]-(q[1]-p[1])*f)<r.hy)return 1}return 0};
function pncJudge(E,k,run,L,T,v){const R=pncSim(E,k,L,run),H0=pncHot(R),u0=E.u,H=(b,x,y)=>H0(b+u0,x,y);let s=Math.random()*1.6,ok=1;for(const r of R)s-=r.ws*.55;
 for(const p of pncAl()){const f=pncFt(p),q=pncReach(E,f[0],f[1],L+run+1,T,v,H);if(q.n<3){ok=0;s-=30-q.n*4}else s-=Math.min(3,q.n/PNCE.tr);/* (little room is better than much, for him) */if(q.th!=null)s+=5-Math.max(0,q.th-L)*.25;let d=1e9;for(const r of R)for(const c of r.P)d=Math.min(d,Math.max(Math.abs(c[0]-f[0])-r.hx,Math.abs(c[1]-f[1])-r.hy));s+=cl((260-d)/60,0,4)}
 // two of them through each other, in the middle of the floor: that is what a parade is for
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){let x=0;for(let n=0;n<R[i].P.length;n++){const a=R[i].P[n],b=R[j].P[n];if(b&&Math.abs(a[0]-b[0])<R[i].hx+R[j].hx-24&&Math.abs(a[1]-b[1])<R[i].hy+R[j].hy-24)x++}if(x>0&&x<4)s+=1.2;else if(x>5)s-=1.6}
 const h=E.ok;if(k==h[0])s-=1.8;if(k==h[0]&&k==h[1])s-=4;if(k=='on')s-=.8;return{k,run,s,ok}}
// thought through a little on every frame of the beat before (a phone would stutter otherwise)
function pncThink(E,all){const C=pncC(),L=E.lead+(E.n<E.nx?1:0),T=E.T,v=pncSlow()*.92;if(!E.th)E.th={L:[],i:0,b:null};const Q=E.th;if(!Q.L.length)for(const run of[C.o0,Math.round((C.o0+C.o1)/2),C.o1])for(const k of['left','right','about','on'])Q.L.push([k,Math.max(run,E.lead)]);
 for(let n=0;Q.i<Q.L.length&&(all||n<2);n++){const[k,run]=Q.L[Q.i++],j=pncJudge(E,k,run,L,T,v);if(!Q.b||j.s>Q.b.s)Q.b=j}return Q.i>=Q.L.length}
function pncNext(E){pncThink(E,1);const b=E.th.b;E.th=null;E.ok=[b.k,E.ok[0]];E.nn=(E.nn||0)+1;if(!b.ok)E.nbad=(E.nbad||0)+1;return b}
// every how manieth order is HOLD THE LINE (with one company, never: he shows it first when there are two)
const pncHoldNow=E=>{const h=E.fig>1?pncN('h',Math.min(3,E.fig)):0;return h>0&&E.nn>0&&(E.nh==null?E.nn>=h-1:E.nn-E.nh>=h)&&E.B.some(B=>B.st=='march'&&pncInside(E,B)&&B.M.length>3)};
// ================= HOLD… THE… LINE! =================
// They stand, turn to the nearest of you, the front man of every other file takes aim; on LINE! they fire along their files, then the files between. The lanes are as far apart as two men: there is room between them. Whoever of theirs stands in a lane is hit too
const pncNear=(x,y)=>{let b=null,bd=1e9;for(const p of pncAl()){const d=Math.hypot(p.x-x,p.y+16-y);if(d<bd){bd=d;b=p}}return b};
function pncHold(E){const C=pncC();E.V=[];for(const B of E.B){if(B.st!='march'||!pncInside(E,B)||B.M.length<2)continue;const p=pncNear(B.x1,B.y1);B.st='hold';B.x0=B.x=B.x1;B.y0=B.y=B.y1;if(!p)continue;const f=pncFt(p),dx=f[0]-B.x,dy=f[1]-B.y;pncTurn(E,B,Math.abs(dx)/pncHx(B)>Math.abs(dy)/pncHy(B)?(dx>0?0:2):(dy>0?1:3));E.V.push({B,k:0,n1:E.n+C.vB})}sfx('pclack',null,null,.9);sfx('pbolt',null,null,.8)}
// the front man of each file that fires now, and the lane before him: [z, x, y, a, l]
function pncLanes(E,V){const B=V.B,d=PNCD[B.a],[x0,y0,x1,y1]=E.A.hall,F={};for(const z of B.M){const m=z.pns;if(z===B.b)continue;const f=pncFl(B,m.i,m.j),r=pncRk(B,m.i,m.j);if(!F[f]||r<F[f][1])F[f]=[z,r]}const L=[];for(const f in F){if((+f+V.k)%2)continue;const z=F[f][0],x=z.x+d[0]*16,y=z.y+16+d[1]*12;L.push([z,x,y,B.a,Math.max(20,[x1-x,y1-y,x-x0,y-y0][B.a])])}return L}
function pncVolley(E,V){const C=pncC(),L=pncLanes(E,V),B=V.B,d=PNCD[B.a];for(const[z,x,y,,l0]of L){let l=l0,w=null;for(const q of zs){if(!(q.hp>0)||q.pnc||q.pns&&q.pns.B===B||ZT[q.t].boss)continue;const dx=q.x-x,dy=q.y+16-y,u=dx*d[0]+dy*d[1],s=Math.abs(dx*d[1]-dy*d[0]);if(u>6&&u<l&&s<13){l=u;w=q}}
  for(const p of pncAl()){const f=pncFt(p),dx=f[0]-x,dy=f[1]-y,u=dx*d[0]+dy*d[1],s=Math.abs(dx*d[1]-dy*d[0]);if(u>-14&&u<l+4&&s<C.vW+8)if(pncHurt(E,p,C.vD,null,'volley',1))pncShove(p,Math.atan2(d[1],d[0]),26)}
  if(w){E.ff++;w.npay=1;const P0=P;P=PL[0];hurt(w,1e6,d[0]*300,d[1]*300);P=P0}z.pns.kick=.16;E.tr.push({x0:x,y0:y-26,x1:x+d[0]*l,y1:y+d[1]*l-22,t:0,T:.16});for(let i=0;i<4;i++)pt.push({x:x+d[0]*12,y:y-24+d[1]*6,vx:d[0]*rnd(60,220)+rnd(-30,30),vy:d[1]*rnd(60,220)+rnd(-40,20),l:rnd(.1,.22),c:i%2?'#ffd84a':'#fff4c8'});if(!w)for(let i=0;i<3;i++)pt.push({x:x+d[0]*l,y:y+d[1]*l-20,vx:rnd(-70,70),vy:rnd(-90,20),l:.3,c:'#b8ab98'})}
 if(L.length){sfx('pvolley',B.x,B.y,1);shk=Math.max(shk,.16)}}
// ================= without its flag =================
function pncBreak(E,B){const C=pncC();E.B=E.B.filter(q=>q!==B);E.fl++;E.V=(E.V||[]).filter(v=>v.B!==B);let n=E.L.filter(z=>z.hp>0&&!z.pns.dn).length;for(const z of B.M){const m=z.pns;m.lost=1;m.aim=0;m.fn=B.n;if(Math.random()<C.crK&&n<C.crM){n++;m.lt=C.crW+Math.random()*.9}else{m.lt=.35+Math.random()*1.1;m.dn=1}E.L.push(z);if(Math.random()<.35)FT.push({x:z.x,y:z.y-34,t:'?',c:'#ffd84a',l:.9})}
 sfx('pflag',B.x,B.y,1);sfx('pwhis',B.x,B.y,.35);{const q=B.b;E.F.push({x:q?q.x:B.x,y:q?q.y+20:B.y,n:B.n,t:0})}if(E.onFlag)E.onFlag(E,B)}
// those who stand about: some fall over, the others remember what they are
function pncLoose(E,dt){for(const z of E.L){const m=z.pns;if(!(z.hp>0)){if(!m.bd){m.bd=1;pncBody(E,z);sfx('pfall',z.x,z.y,.6,.04)}continue}if(!m.lost)continue;m.lt-=dt;z.x+=(z.kx||0)*dt;z.y+=(z.ky||0)*dt;z.kx*=.85;z.ky*=.85;if(m.lt<=0){if(m.dn){m.bd=1;pncBody(E,z,{sg:Math.random()<.5?-1:1});z.npay=1;z.hp=0;sfx('pfall',z.x,z.y,.6,.04)}else{m.lost=0;m.B=null;m.o8=null;z.gz=0;z.vt=rnd(.2,3);for(let i=0;i<5;i++)pt.push({x:z.x,y:z.y+6,vx:rnd(-50,50),vy:rnd(-40,10),l:.3,c:'#8f949c'})}}}
 E.L=E.L.filter(z=>z.hp>0)}
{const g0=garZ;garZ=function(z,dt){if(z.gz=='pnc'){if(z.pnm&&PNC&&PNC.MD&&PNC.MD.L.includes(z))return 1;/* (a medic on his way to him) */if(!PNC||!z.pns||!z.pns.B&&!z.pns.lost&&!z.pns.ld&&!z.pns.fw){z.gz=0;return 0}return 1}return g0.apply(this,arguments)}}
// ================= the fallen flag =================
// They follow the flag, whoever carries it. E.F: the flags on the floor {x, y, n, t}. p.pnf, on whoever has raised one: {n, t seconds left, M the men behind him two by two, H the way he came}: they march behind him in step, take the bullets meant for him,
// and whoever of the companies they run into falls together with one of them
function pncRaise(E,p,F){const C=pncC(),f=pncFt(p);if(p.pnf)pncLower(E,p,1);const N=p.pnf={n:F.n,t:C.fT,M:[],H:[[f[0],f[1]]]};E.F=E.F.filter(q=>q!==F);E.rsd=(E.rsd||0)+1;sfx('praise',null,null,1);FT.push({x:p.x,y:p.y-48,t:'THEY FOLLOW THE FLAG!',c:'#ffd84a',l:2});if(E.rsd<3||Math.random()<.5)pncSay(E,PNCLN.mine[(E.rsd-1)%PNCLN.mine.length],2.2);
 const L=E.D.filter(d=>!d.gen&&d.v<4&&d.t>d.T&&!d.up).map(d=>[Math.hypot(d.x-F.x,d.y-F.y),d]).filter(q=>q[0]<C.fR).sort((a,b)=>a[0]-b[0]);let n=0;for(const z of E.L.slice()){if(n>=C.fN||!(z.hp>0)||z.pns.v>3||Math.hypot(z.x-F.x,z.y-F.y)>C.fR)continue;n++;E.L=E.L.filter(q=>q!==z);pncFollow(E,p,z)}
 for(const[d0,d]of L){if(n>=C.fN)break;n++;d.up=p;d.t=d.T+d0/900;d.l=1e9;void N}}
function pncFollow(E,p,z){const m=z.pns,N=p.pnf;z.gz='pnc';z.und=1;m.B=null;m.lost=0;m.dn=0;m.lt=0;m.fw=p;m.st='';N.M.push(z)}
// it is over: whoever still marches lies down again
function pncLower(E,p,quiet){const N=p.pnf;p.pnf=null;if(!N)return;for(const z of N.M)if(z.hp>0){pncBody(E,z,{dl:Math.random()*.5});z.npay=1;z.hp=0}if(!quiet){sfx('pflag',p.x,p.y,.8);sfx('pfall',p.x,p.y,.8)}}
function pncFlagUpd(E,dt){const C=pncC();for(const F of E.F)F.t+=dt;E.F=E.F.filter(F=>F.t<C.fL);if(E.ph=='fight'&&E.part<3)for(const F of E.F)if(F.t>.7){const p=pncAl().find(p=>{const f=pncFt(p);return Math.hypot(f[0]-F.x,f[1]-F.y)<26});if(p)pncRaise(E,p,F)}
 for(const d of E.D)if(d.up&&(d.t-=dt*2)<=0){const p=d.up;d.l=0;if(p.pnf&&alive(p)){const z=pncManNew(E,null,0,0,d.v,d.x,d.y);z.pns.o8=d.o8;z.npay=1;pncFollow(E,p,z);for(let i=0;i<4;i++)pt.push({x:d.x+rnd(-8,8),y:d.y,vx:rnd(-30,30),vy:rnd(-30,-6),l:.35,c:'#8a8474'})}}
 for(const p of PL){const N=p.pnf;if(!N)continue;N.t-=dt;if(!alive(p)||N.t<=0||E.ph!='fight'||E.part>2){pncLower(E,p);continue}const f=pncFt(p),l=N.H[N.H.length-1],d0=Math.hypot(f[0]-l[0],f[1]-l[1]);if(d0>=6){for(let i=1;i<=Math.min(40,d0/6);i++)N.H.push([l[0]+(f[0]-l[0])*i*6/d0,l[1]+(f[1]-l[1])*i*6/d0]);if(N.H.length>120)N.H.splice(0,N.H.length-120)}
  N.M=N.M.filter(z=>z.hp>0);N.M.forEach((z,i)=>{const m=z.pns,G=E.z;/* (at himself: they take his medals off, or go for the man under them) */if(E.part==2&&!G.und&&!(G.h>0)&&Math.hypot(z.x-G.gx,(z.y+16-G.gy)*1.15)<32){const a=Math.atan2(G.gy-z.y-16,G.gx-z.x),P0=P;P=p;E.trd=(E.trd||0)+1;hurt(G,PNCE.fG,Math.cos(a)*60,Math.sin(a)*60);P=P0;z.npay=1;z.hp=0;pncBody(E,z,{sg:G.gx>z.x?-1:1});sfx('club',z.x,z.y,.8,.03);return}const w=pncWay({H:N.H},26+(i>>1)*31),o=(i&1?1:-1)*15,tx=w[0]-Math.sin(w[2])*o,ty=w[1]+Math.cos(w[2])*o-16,dx=tx-z.x,dy=ty-z.y,D_=Math.hypot(dx,dy),v=Math.min(D_,(70+D_*2.2)*dt);if(D_>.5){z.x+=dx/D_*v;z.y+=dy/D_*v}m.run=v>dt*22;m.o8=D_>30?pncO8(Math.atan2(dy,dx)):pncO8(w[2]);
   for(const B of E.B){if(Math.abs(z.x-B.x)>pncHx(B)+22||Math.abs(z.y+16-B.y)>pncHy(B)+22||!(z.hp>0))continue;const q=B.M.find(q=>q.hp>0&&Math.hypot(q.x-z.x,q.y-z.y)<21);if(!q)continue;const P0=P,a=Math.atan2(q.y-z.y,q.x-z.x);P=p;E.trd=(E.trd||0)+1;hurt(q,q===B.b?q.mh*C.fB:1e6,Math.cos(a)*160,Math.sin(a)*160);P=P0;z.npay=1;z.hp=0;pncBody(E,z,{sg:q.x>z.x?-1:1});sfx('club',z.x,z.y,.7,.03);for(let i=0;i<4;i++)pt.push({x:(q.x+z.x)/2,y:z.y-8,vx:rnd(-110,110),vy:rnd(-120,10),l:.25,c:i%2?'#ffe9a0':'#b8ab98'})}});N.M=N.M.filter(z=>z.hp>0)}}
// (they keep their places: nobody pushes them apart)
{const s0=zSep;zSep=function(){if(!PNC||!PNC.B.length&&!PNC.L.length)return s0.apply(this,arguments);const Z=zs;zs=Z.filter(z=>z.gz!='pnc');try{return s0.apply(this,arguments)}finally{zs=Z}};zSep.base=s0.base||s0}
// one of them a paramedic has got up again is still a soldier (his own look, no company)
{const u0=mdcUp;mdcUp=function(b){const w=u0.apply(this,arguments),E=PNC;if(E&&w){const i=E.D.findIndex(d=>Math.hypot(d.x-b.x,d.y-b.y-16)<26);if(i>=0){const d=E.D[i];E.D.splice(i,1);w.lk=null;w.pns={B:null,v:Math.min(3,d.v),o8:d.o8,dx:0,dy:0};E.L.push(w)}}return w}}
