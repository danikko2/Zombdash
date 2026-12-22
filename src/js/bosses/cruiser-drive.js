//# bosses/cruiser-drive.js — the Mayor's cruiser drives like a car (the owner's Main Street overhaul, Phase 5, Dec 13 2026)
// The trucks of the Ice Cream Man and the Fire Chief ride the road graph like rails (tkDrive: on the centre line, through anything
// standing on it, turning on the spot). The cruiser keeps the same hunt (it heads for the road nearest the player, passes, goes on
// to the next crossing and comes round again, at the speeds svMayor asks for) but it drives:
//  - a grid over the roads (crGrid: the road graph's edges, each as wide as the road painted under it) marks what stands on them
//    (every collision box of the map: wrecks, parked cars, poles, barricades), grown by half the car's width;
//  - a route over the free cells (crPath, A*: it prefers the middle of the road and going on over turning round);
//  - steering toward a point a little ahead on that route with a turning circle (CRUZ.rmin: no turning on the spot), slower into
//    sharp turns, its own box tested against the map every step (crHit: it never drives through anything);
//  - when it is blocked or the way is behind it: back up with the wheels the other way (a three-point turn);
//  - if it has not moved for a while all the same, it is set on the nearest free piece of road (crFree, counted in z.cr.us).
// Numbers are in CRUZ. Nothing else of the fight changes: tkTouch (run over), the pistol bursts and the Mayor on the roof are as
// they were. A map with no road graph, or any other boss, keeps tkDrive.
const CRUZ={c:16,hard:2,soft:13,kerb:8,la0:54,lak:.14,rmin:60,acc:240,brk:360,rev:130,revT:.7,turn:120,leg:1.7,ts:1,plan:.3,line:300,by:64,run:4.5,stuck:2.5,far:22,orbit:1.3};
// the nearest point of the road graph to (x,y): {x,y,a,b} (a,b: the edge's crossings)
function crRoadPt(G,x,y){const N=G.N;let bd=1e12,R={x,y,a:-1,b:-1};for(let a=0;a<N.length;a++)for(const b of G.A[a]){if(b<a)continue;const vx=N[b][0]-N[a][0],vy=N[b][1]-N[a][1],L=vx*vx+vy*vy||1,u=cl(((x-N[a][0])*vx+(y-N[a][1])*vy)/L,0,1),px=N[a][0]+vx*u,py=N[a][1]+vy*u,d=Math.hypot(px-x,py-y);if(d<bd){bd=d;R={x:px,y:py,a,b}}}return R}
// half the width of the road under an edge of the graph (G.rd: the map's road paths, kept by cmFeatHS; 48 where none lies under it)
function crHalf(G,a,b){const mx=(G.N[a][0]+G.N[b][0])/2,my=(G.N[a][1]+G.N[b][1])/2;let bd=40,hw=48;for(const r of G.rd||[])for(let i=1;i<r.P.length;i++){const d=svSegD(mx,my,r.P[i-1][0],r.P[i-1][1],r.P[i][0],r.P[i][1]);if(d<bd){bd=d;hw=r.w/2}}return hw}
// the driving grid: C the cost of a cell on the roads (0: off them; more toward the kerbs), B what stands there (1: closer than
// is comfortable to something, 2: no room for the car). Built once for a map and again when its collision boxes change.
function crGrid(){const G=HS.RG;if(!G)return null;const K=G.cg;if(K&&K.wl===WL&&K.n===WL.length)return K;const c=CRUZ.c,gw=Math.ceil(WW/c),gh=Math.ceil(WH/c),C=new Float32Array(gw*gh),B=new Uint8Array(gw*gh),N=G.N;
 for(let a=0;a<N.length;a++)for(const b of G.A[a]){if(b<a)continue;const H=crHalf(G,a,b)+CRUZ.kerb,x0=Math.max(0,Math.floor((Math.min(N[a][0],N[b][0])-H)/c)),x1=Math.min(gw-1,Math.floor((Math.max(N[a][0],N[b][0])+H)/c)),y0=Math.max(0,Math.floor((Math.min(N[a][1],N[b][1])-H)/c)),y1=Math.min(gh-1,Math.floor((Math.max(N[a][1],N[b][1])+H)/c));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=svSegD(i*c+c/2,j*c+c/2,N[a][0],N[a][1],N[b][0],N[b][1]);if(d>H)continue;const k=1+2.5*(d/H)*(d/H),q=j*gw+i;if(!C[q]||k<C[q])C[q]=k}}
 const hd=21+CRUZ.hard,sd=21+CRUZ.soft;for(const w_ of WL){const w=cmBox0(w_);/* a car stands on its own middle, not on feet below it */const x0=Math.max(0,Math.floor((w[0]-sd)/c)),x1=Math.min(gw-1,Math.floor((w[0]+w[2]+sd)/c)),y0=Math.max(0,Math.floor((w[1]-sd)/c)),y1=Math.min(gh-1,Math.floor((w[1]+w[3]+sd)/c));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const q=j*gw+i;if(!C[q]||B[q]==2)continue;const cx=i*c+c/2,cy=j*c+c/2,d=Math.hypot(Math.max(w[0]-cx,0,cx-w[0]-w[2]),Math.max(w[1]-cy,0,cy-w[1]-w[3]));if(d<hd)B[q]=2;else if(d<sd)B[q]=1}}
 return G.cg={wl:WL,n:WL.length,gw,gh,C,B}}
// is the car's box at (x,y) turned hd on something solid (points along its sides, middle and ends against the collision boxes)
function crHit(z,x,y,hd){const c=Math.cos(hd),s=Math.sin(hd),hl=z.L/2-5,hw=z.W/2-4;for(let u=-hl;u<=hl+.01;u+=hl/3)for(const v of[-hw,0,hw]){const px=x+c*u-s*v,py=y+s*u+c*v;if(px<8||py<8||px>WW-8||py>WH-8)return 1;for(const w_ of wlAt(px,py)){const w=cmBox0(w_);if(px>w[0]&&px<w[0]+w[2]&&py>w[1]&&py<w[1]+w[3])return 1}}return 0}
// a free cell of road at or near (x,y): its index, or -1
function crNear(g,x,y,R){const c=CRUZ.c,{gw,gh,C,B}=g,ci=cl(x/c|0,0,gw-1),cj=cl(y/c|0,0,gh-1);let best=-1,bd=1e12;for(let r=0;r<=(R||14);r++){for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!=r||i<0||j<0||i>=gw||j>=gh)continue;const q=j*gw+i;if(!C[q]||B[q])continue;const d=Math.hypot(i*c+c/2-x,j*c+c/2-y);if(d<bd){bd=d;best=q}}if(best>=0&&r*c>bd)break}return best}
// a route over the grid from the car to (tx,ty): cell middles, the car's end first. Cells too close to something cost more, the
// line just behind the car costs CRUZ.line to cross (so it turns round only when that saves a good way), and where the goal cannot
// be reached the route ends at the cell nearest to it.
function crPath(g,sx,sy,tx,ty,hd){const c=CRUZ.c,{gw,gh,C,B}=g,si=cl(sx/c|0,0,gw-1),sj=cl(sy/c|0,0,gh-1),s=sj*gw+si,t=crNear(g,tx,ty);if(t<0)return null;const ti=t%gw,tj=(t-ti)/gw,n=gw*gh,off=!C[s];
 if(!g.G||g.G.length!=n){g.G=new Float32Array(n);g.F=new Int32Array(n);g.S=new Uint16Array(n);g.Pn=new Float32Array(n);g.st=0}if(++g.st>65000){g.S.fill(0);g.st=1}const Gc=g.G,From=g.F,St=g.S,Pn=g.Pn,st=g.st,pl=[];   // St[q]: st*2 seen, st*2+1 done (stamped, so nothing is cleared between routes)
 const ch=Math.cos(hd),sh=Math.sin(hd);for(const bk of[26,44])for(let k=-8;k<=8;k++){const x=sx-ch*bk-sh*k*c,y=sy-sh*bk+ch*k*c;if(x>=0&&y>=0&&x<WW&&y<WH){const q=(y/c|0)*gw+(x/c|0);if(!Pn[q]){Pn[q]=CRUZ.line/2/c;pl.push(q)}}}
 const Hq=[[0,s]],hh=q=>{const i=q%gw,j=(q-i)/gw,dx=Math.abs(i-ti),dy=Math.abs(j-tj);return Math.max(dx,dy)+.41*Math.min(dx,dy)};let end=-1,bh=1e9,bq=s,it=0;Gc[s]=0;From[s]=-1;St[s]=st*2&65535;
 const seen=q=>(St[q]>>1)==(st&32767),done=q=>St[q]==((st*2+1)&65535);
 const push=(f,q)=>{Hq.push([f,q]);let i=Hq.length-1;while(i>0){const p=(i-1)>>1;if(Hq[p][0]<=Hq[i][0])break;[Hq[p],Hq[i]]=[Hq[i],Hq[p]];i=p}},pop=()=>{const r=Hq[0],l=Hq.pop();if(Hq.length){Hq[0]=l;let i=0;for(;;){const a=i*2+1,b=a+1;let m=i;if(a<Hq.length&&Hq[a][0]<Hq[m][0])m=a;if(b<Hq.length&&Hq[b][0]<Hq[m][0])m=b;if(m==i)break;[Hq[m],Hq[i]]=[Hq[i],Hq[m]];i=m}}return r};
 // a cell the route may use: road with room for the car; where the car itself stands off the road or against something, the cells right round it too (to get back)
 const ok=(i,j)=>{if(i<0||j<0||i>=gw||j>=gh)return 0;const q=j*gw+i;if(B[q]==2)return Math.abs(i-si)<=1&&Math.abs(j-sj)<=1;return C[q]>0||(off&&Math.abs(i-si)<=6&&Math.abs(j-sj)<=6)};
 while(Hq.length&&it++<40000){const q=pop()[1];if(done(q))continue;St[q]=(st*2+1)&65535;if(q==t){end=q;break}const h=hh(q);if(h<bh){bh=h;bq=q}const i=q%gw,j=(q-i)/gw,g0=Gc[q];
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(!ok(ni,nj))continue;if(di&&dj&&(!ok(i+di,j)||!ok(i,j+dj)))continue;const nq=nj*gw+ni;if(done(nq))continue;
   const e=g0+(di&&dj?1.41:1)*((C[nq]||4)+(B[nq]==1?5:B[nq]==2?30:0))+Pn[nq];if(!seen(nq)||e<Gc[nq]){Gc[nq]=e;From[nq]=q;St[nq]=(st*2)&65535;push(e+hh(nq),nq)}}}
 for(const q of pl)Pn[q]=0;if(end<0)end=bq;const P=[];for(let q=end;q>=0;q=From[q]){const i=q%gw;P.push([i*c+c/2,((q-i)/gw)*c+c/2]);if(q==s)break}P.reverse();P.ok=end==t;return P}
// set the car on the nearest free piece of road it fits on, pointing along it (the last resort; counted)
function crFree(z,g,S){const c=CRUZ.c,{gw}=g;for(let R=2;R<=18;R+=4){const ci=cl(z.x/c|0,0,gw-1),cj=cl(z.y/c|0,0,g.gh-1);let best=null,bd=1e12;for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){if(i<0||j<0||i>=gw||j>=g.gh)continue;const q=j*gw+i;if(!g.C[q]||g.B[q])continue;
   const x=i*c+c/2,y=j*c+c/2,e=crRoadPt(HS.RG,x,y),N=HS.RG.N,a0=e.a<0?z.hd:Math.atan2(N[e.b][1]-N[e.a][1],N[e.b][0]-N[e.a][0]);for(const a of[a0,a0+Math.PI]){if(crHit(z,x,y,a))continue;const d=Math.hypot(x-z.x,y-z.y)+Math.abs(rgAng(a-z.hd))*6;if(d<bd){bd=d;best=[x,y,a]}}}
  if(best){for(let k=0;k<8;k++)pt.push({x:z.x+rnd(-20,20),y:z.y+rnd(-10,10),vx:rnd(-50,50),vy:rnd(-40,0),l:.5,c:'#c8ccd0'});z.x=best[0];z.y=best[1];z.hd=best[2];z.sp=0;S.P=null;S.pt=0;S.rv=0;S.kd=0;S.kp=null;S.us++;return 1}}return 0}
// plan a turn-round where the car stands, to end facing dh: legs of full lock, forward and back in turn, all swinging the nose the
// same way round (kd), each tried at a few lengths with the car's box tested every 4 px against the map and its leading end kept on
// the road. The cheapest plan of up to four legs wins (total length, and a little for each change of direction); null: no room.
function crTurnPlan(z,g,dh){const R=CRUZ.rmin,c=CRUZ.c,LN=[28,48,72,100,130],E=z.L/2-6,on=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH&&g.C[(y/c|0)*g.gw+(x/c|0)]>0;let best=null,bc=1e9;
 const leg=(x,y,h,dir,kd,len,from)=>{for(let s=from;s<len;s+=4){h+=kd*4/R;x+=Math.cos(h)*4*dir;y+=Math.sin(h)*4*dir;if(!on(x,y)||!on(x+Math.cos(h)*dir*E,y+Math.sin(h)*dir*E)||crHit(z,x,y,h))return null}return[x,y,h]};
 const rec=(x,y,h,dir,kd,legs,cost)=>{if(legs.length&&Math.abs(rgAng(h-dh))<.45){if(cost<bc){bc=cost;best={kd,i:0,legs:legs.map(l=>[l[0],l[1]])}}return}if(legs.length>=4||cost+28>=bc)return;let p=[x,y,h],from=0;
  for(const len of LN){p=leg(p[0],p[1],p[2],dir,kd,len,from);if(!p)break;from=len;legs.push([dir,len]);rec(p[0],p[1],p[2],-dir,kd,legs,cost+len+22);legs.pop()}};
 for(const kd of[1,-1])for(const dir of[1,-1])rec(z.x,z.y,z.hd,dir,kd,[],dir<0?12:0);return best}
// the crossing to drive on to after passing the player: the one most nearly straight ahead that is a little way off (at a
// junction every road out of it counts), else the farthest of them
function crOnward(G,z){const e=crRoadPt(G,z.x,z.y);if(e.a<0)return null;const ch=Math.cos(z.hd),sh=Math.sin(z.hd),K=new Set([e.a,e.b]);for(const n of[e.a,e.b])if(Math.hypot(G.N[n][0]-z.x,G.N[n][1]-z.y)<110)for(const m of G.A[n])K.add(m);
 let best=-1,bs=-1e9,far=-1,fd=0;for(const n of K){const dx=G.N[n][0]-z.x,dy=G.N[n][1]-z.y,d=Math.hypot(dx,dy);if(d>fd){fd=d;far=n}if(d<150)continue;const sc=(dx*ch+dy*sh)/d;if(sc>bs){bs=sc;best=n}}
 const n=best>=0&&bs>-.3?best:far;return n<0?null:{x:G.N[n][0],y:G.N[n][1],t:CRUZ.run+fd/200}}
// never stuck for good: hardly any driving in a short while, or never far from where it was in a long one, and it is set on free road
function crStuck(z,g,S,dt,spd){S.lt+=dt;S.bt+=dt;S.bm=Math.max(S.bm||0,Math.hypot(z.x-S.bx,z.y-S.by));if(S.lt>=CRUZ.stuck){if(spd>0&&S.mv<(S.kd||S.kp?CRUZ.far/3:CRUZ.far))crFree(z,g,S);S.mv=0;S.lt=0}
 if(S.bt>=CRUZ.stuck*4){if(spd>0&&S.bm<CRUZ.far*2)crFree(z,g,S);S.bx=z.x;S.by=z.y;S.bt=0;S.bm=0}}
function crDrive(z,dt,tx,ty,spd){const G=HS.RG;if(!G||!z.rd)return tkDrive(z,dt,tx,ty,spd);const g=crGrid(),S=z.cr||(z.cr={pt:0,P:null,i:0,rv:0,ro:null,lx:z.x,ly:z.y,lt:0,mv:0,bx:z.x,by:z.y,bt:0,us:0,hit:0,ot:0,kd:0,wt:0,gx:0,gy:0,new:1});
 if(S.new){S.new=0;if(crHit(z,z.x,z.y,z.hd)){crFree(z,g,S);S.us=0}}
 // where to: the road by the player; having passed, on to the next crossing before coming round again (it never parks)
 const gp=crRoadPt(G,tx,ty);let gx=gp.x,gy=gp.y;
 if(S.ro){S.ro.t-=dt;if(S.ro.t<=0||Math.hypot(S.ro.x-z.x,S.ro.y-z.y)<CRUZ.by+30)S.ro=null;else{gx=S.ro.x;gy=S.ro.y}}
 else if(Math.hypot(gp.x-z.x,gp.y-z.y)<CRUZ.by){S.ro=crOnward(G,z);if(S.ro){gx=S.ro.x;gy=S.ro.y}}
 S.pt-=dt;if(S.pt<=0||!S.P||Math.hypot(gx-S.gx,gy-S.gy)>48){S.P=crPath(g,z.x,z.y,gx,gy,z.hd);S.i=0;S.pt=CRUZ.plan;S.gx=gx;S.gy=gy}
 // steer for a point a little ahead on the route
 const la=CRUZ.la0+Math.abs(z.sp)*CRUZ.lak,P=S.P;let px=gx,py=gy;if(P&&P.length){while(S.i<P.length-1&&Math.hypot(P[S.i][0]-z.x,P[S.i][1]-z.y)<la)S.i++;px=P[S.i][0];py=P[S.i][1]}
 const e=rgAng(Math.atan2(py-z.y,px-z.x)-z.hd),ae=Math.abs(e),c=CRUZ.c,on=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH&&g.C[(y/c|0)*g.gw+(x/c|0)]>0;let want=spd*Math.min(1,(ae>1.9?.5:ae>1.1?.68:ae>.5?.88:1)*CRUZ.ts);   // CRUZ.ts: its turning speed (Game Balance → Speed): how fast it takes corners and three-point turns
 // turning round (the way is behind): a three-point turn. It commits to one way round (the side with more road when the way is
 // straight behind), full lock, forward till something or the kerb is near, back with the lock reversed, and so on till it faces the way.
 S.ot=ae>1.6?S.ot+dt:0;S.pc=Math.max(0,(S.pc||0)-dt);
 if(!S.kp&&!S.kd&&S.ot>.2&&S.pc<=0&&P&&P.length>2){const q=P[Math.min(P.length-1,7)];S.kp=crTurnPlan(z,g,Math.atan2(q[1]-P[0][1],q[0]-P[0][0]));S.pc=.6;if(S.kp){S.rv=0;S.tn=(S.tn||0)+1}}
 if(S.kp){const K=S.kp,lg=K.legs[K.i],dir=lg[0],w2=(dir>0?Math.min(CRUZ.turn,30+lg[1]*3):-Math.min(CRUZ.rev,30+lg[1]*3))*CRUZ.ts;if(z.sp*dir<0)z.sp=0;z.sp+=cl(w2-z.sp,-CRUZ.brk*CRUZ.ts*dt,CRUZ.brk*CRUZ.ts*dt);
  const ds=Math.min(Math.abs(z.sp*dt),lg[1]),nh=z.hd+K.kd*ds/CRUZ.rmin,nx=z.x+Math.cos(nh)*ds*dir,ny=z.y+Math.sin(nh)*ds*dir;
  if(crHit(z,nx,ny,nh)){S.kp=null;z.sp=0;S.hit++}else{z.x=nx;z.y=ny;z.hd=nh;S.mv+=ds;lg[1]-=ds;if(lg[1]<=.01){K.i++;z.sp=0;if(K.i>=K.legs.length){S.kp=null;S.ot=0;S.pt=0}}}
  z.ga=z.hd;crStuck(z,g,S,dt,spd);return}
 if(!S.kd&&S.ot>.2){let k=e<0?-1:1;if(ae>2.5){const room=sg=>{let d=0;for(;d<110;d+=10){const x=z.x-Math.sin(z.hd)*sg*d,y=z.y+Math.cos(z.hd)*sg*d;if(!on(x,y)||wlAt(x,y).some(w=>x>w[0]&&x<w[0]+w[2]&&y>w[1]&&y<w[1]+w[3]))break}return d},a=room(1),b=room(-1);if(Math.abs(a-b)>15)k=a>b?1:-1}S.kd=k;S.rv=0;S.kh=z.hd}
 if(S.kd&&ae<.6){S.kd=0;S.rv=0}
 if(S.rv>0){S.rv-=dt;want=-CRUZ.rev*CRUZ.ts;if(!S.kd&&ae<.4)S.rv=0;if(S.rv<=0)S.kh=z.hd}else if(S.kd){want=Math.min(want,CRUZ.turn*CRUZ.ts);if(Math.abs(rgAng(z.hd-S.kh))>CRUZ.leg){S.rv=CRUZ.revT;S.kh=z.hd}}   // a forward leg swings the nose CRUZ.leg at most, then it backs
 const ac=want>z.sp?CRUZ.acc:CRUZ.brk;z.sp+=cl(want-z.sp,-ac*dt,ac*dt);const wm=Math.max(Math.abs(z.sp),6)/CRUZ.rmin,nh=z.hd+(S.kd?S.kd*wm:cl(e*5,-wm,wm))*dt,dir=z.sp>=0?1:-1,nx=z.x+Math.cos(nh)*z.sp*dt,ny=z.y+Math.sin(nh)*z.sp*dt;
 // its box must stay clear of everything (looked for a little ahead, so it stops short), and its leading end on the road (so it
 // turns round within the road, not across the lawns)
 const pd=dir*(5+Math.abs(z.sp)*.05),qx=nx+Math.cos(nh)*pd,qy=ny+Math.sin(nh)*pd,ld=dir*(z.L/2-6),off=on(z.x,z.y)&&on(z.x+Math.cos(z.hd)*ld,z.y+Math.sin(z.hd)*ld)&&!on(qx+Math.cos(nh)*ld,qy+Math.sin(nh)*ld);
 if(off||crHit(z,nx,ny,nh)||crHit(z,qx,qy,nh)){S.hit++;const was=S.rv>0;S.rv=was?0:CRUZ.revT;z.sp=0;S.kh=z.hd;
  // wedged (it was stopped again at once): ease the nose round where it stands
  if(S.wt>0){const k=S.kd||(e<0?-1:1),h2=z.hd+k*1.2*dt;if(!crHit(z,z.x,z.y,h2))z.hd=h2}S.wt=.25}
 else{S.mv+=Math.hypot(nx-z.x,ny-z.y);z.x=nx;z.y=ny;z.hd=nh;S.wt=Math.max(0,(S.wt||0)-dt)}
 z.ga=z.hd;
 crStuck(z,g,S,dt,spd)}

// ---- the cruiser as a 3D car in the 2.5D view, like the parked police cars (street-pieces.js whPolice). The model is built once,
// standing at the map's corner; each frame it is painted through a projection that puts it where the cruiser is, turned its way
// (the eye is moved the opposite way, so the right faces show). On top: the flashing light bar and the officer leaning out with
// his pistol, at their heights. Returns 0 where the 2.5D view or the car models are not on (the flat car is drawn then). ----
let CRM=null;
function crModel(){if(CRM!==null)return CRM;try{CRM=whWagon({x:0,y:0,a:0,c:'#1e1e24'},Object.assign({},WHSED,{panel:['#f2f2ee',24,64],bar:1}))||0}catch(e){CRM=0}return CRM}
function crIs3(){return !!(typeof HS!='undefined'&&HS&&HS.PV&&typeof whWagon=='function'&&typeof pvOptOK=='function'&&pvOptOK(WHMAPS)&&crModel())}
function crDraw3(x,y,a,t,on,wreck,z){if(!crIs3()||!X||!X.save)return 0;const V=HS.PV,M=crModel();if(!M.draw)return 0;
 const Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+H/2+(V.z?0:PVK)},ca=Math.cos(a),sa=Math.sin(a),L=z?z.L:96,Wd=z?z.W:42,kx=L/M.L,ky=Wd/M.W,wp=(lx,ly,h)=>{const wx=x+lx*ca-ly*sa,wy=y+lx*sa+ly*ca,s=1/(1-h/Z);return[c.x+(wx-c.x)*s,c.y+(wy-c.y)*s]},
  pr=(lx,ly,h)=>wp(lx*kx,ly*ky,h),dx=c.x-x,dy=c.y-y,eye={x:(dx*ca+dy*sa)/kx,y:(-dx*sa+dy*ca)/ky},quad=(P,col)=>{X.fillStyle=col;X.beginPath();P.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();X.fill()};
 X.save();X.translate(x+7,y+6);X.rotate(a);X.fillStyle='rgba(0,0,0,.3)';X.fillRect(-L/2+2,-Wd/2+1,L-4,Wd-2);X.restore();
 const sm=X.imageSmoothingEnabled;try{M.draw(X,eye,Z,pr)}catch(e){X.imageSmoothingEnabled=sm;return 0}X.imageSmoothingEnabled=sm;
 const hb=(M.H||27)+1.5,ph=Math.floor(t*8)%2,bw=Wd/2-5;
 if(wreck)quad([wp(L/2-34,-Wd/2+3,hb-6),wp(L/2-4,-Wd/2+3,hb-9),wp(L/2-4,Wd/2-3,hb-9),wp(L/2-34,Wd/2-3,hb-6)],'rgba(20,16,20,.55)');
 quad([wp(-4,-bw,hb),wp(5,-bw,hb),wp(5,0,hb),wp(-4,0,hb)],wreck?'#5a2020':on?(ph?'#ff3a3a':'#5a1a1a'):'#8a2020');quad([wp(-4,0,hb),wp(5,0,hb),wp(5,bw,hb),wp(-4,bw,hb)],wreck?'#20305a':on?(ph?'#2a4aa0':'#3a8aff'):'#20408a');
 if(on){const g0=wp(0,0,hb);X.globalAlpha=.22;X.fillStyle=ph?'#ff3a3a':'#3a8aff';X.beginPath();X.arc(g0[0],g0[1],Wd*.9,0,7);X.fill();X.globalAlpha=1}
 if(z&&!wreck){const ga=(z.ca??z.hd)-a,o=wp(L/2-40,-(Wd/2+2),19),e=wp(L/2-40+Math.cos(ga)*14,-(Wd/2+2)+Math.sin(ga)*14,19);X.fillStyle='#16111c';X.beginPath();X.arc(o[0],o[1],5,0,7);X.fill();X.fillStyle='#5a7a4a';X.beginPath();X.arc(o[0],o[1],4,0,7);X.fill();
  X.strokeStyle='#5a7a4a';X.lineWidth=4;X.beginPath();X.moveTo(o[0],o[1]);X.lineTo(e[0],e[1]);X.stroke();X.fillStyle='#2a2c32';X.fillRect(e[0]-3,e[1]-3,6,6);
  if(z.mf>0){const f=wp(L/2-40+Math.cos(ga)*22,-(Wd/2+2)+Math.sin(ga)*22,19);X.fillStyle='#ffe27a';X.beginPath();X.arc(f[0],f[1],6,0,7);X.fill()}}
 return 1}
