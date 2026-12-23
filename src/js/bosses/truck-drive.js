//# bosses/truck-drive.js — the Ice Cream Man's truck and the Fire Chief's engine drive like trucks (Section 3, the owner, Dec 22 2026: "the roads need to work for the boss")
// They used to ride the road graph like rails (tkDrive: on the centre line, through anything on it, turning on the spot). The Mayor's cruiser drives since Dec 13
// (cruiser-drive.js), but its driver is made for a short car. A truck of 132 or 178 px needs its way planned with its real shape. The hunt is the old one (head for the road
// nearest the player, pass, go on to the next crossing and come round again, at the speeds the fight asks for); how it gets there:
//  - tdGrid: on small cells, how far every place is from the nearest solid thing, and how far inside the road's edge (from the road graph, each road as wide as it is painted);
//  - tdField: how far it is over the road from everywhere to where the truck is going (round what blocks it);
//  - tdPlan: a search over short pieces of driving (straight on, half and full lock, forward and backing), each tested with the whole truck (a row of circles along it), for
//    the best next few hundred px. Going round a parked wreck, swinging wide into a corner, a three-point turn: all come out of the same search;
//  - tdDrive: follows that plan exactly, slower in tight turns and before it changes direction, and plans again every now and then.
// So it never drives through anything, and never leaves the road by more than TRKD.over px of its side. Shoved zombies and players: tkTouch.
// Where a truck this size cannot get round most of the roads (tdOn: an older or home-made map with a road graph through walls), it keeps the rails.
// The numbers, one row a truck: rmin its turning circle, acc/brk/rev its pull, brakes and backing speed, ts how fast it takes turns (Game Balance → Speed), by: this near to the
// player it has passed him, see: how far ahead it plans, re: seconds between plans, over: how far its side may hang over the road's edge, on: about how far it drives
// on past the player before it comes round again, lk: how much tighter than rmin it turns at a crawl (turning round), ff: × speed when it is more than
// 480 px from the player (it has further to go than it had on the rails: this keeps the fight as dense as it was).
const TRKD={k:8,far:64,13:{rmin:76,acc:210,brk:340,rev:100,ts:1,by:72,see:420,re:.7,over:38,on:480,lk:1.42,ff:1.15},14:{rmin:110,acc:170,brk:300,rev:88,ts:1,by:96,see:520,re:.8,over:54,on:400,lk:1.5,ff:1.3}};
const tdRow=z=>TRKD[z.ci]||TRKD[13];
// the grid: D how far a cell is from the nearest solid thing (at most TRKD.far), E how far inside the edge of a road (negative: off it), S how much a px of road costs there
function tdGrid(){const g=crGrid(),G=HS.RG;if(!g)return null;if(g.D)return g;const k=TRKD.k,F=TRKD.far,w=Math.ceil(WW/k),h=Math.ceil(WH/k),D=new Float32Array(w*h).fill(F),E=new Float32Array(w*h).fill(-99),S=new Float32Array(w*h).fill(9),N=G.N;
 for(const w_ of WL){const b=cmBox0(w_),x0=Math.max(0,Math.floor((b[0]-F)/k)),x1=Math.min(w-1,Math.floor((b[0]+b[2]+F)/k)),y0=Math.max(0,Math.floor((b[1]-F)/k)),y1=Math.min(h-1,Math.floor((b[1]+b[3]+F)/k));
  for(let j=y0;j<=y1;j++){const cy=j*k+k/2,dy=Math.max(b[1]-cy,0,cy-b[1]-b[3]);for(let i=x0;i<=x1;i++){const cx=i*k+k/2,dx=Math.max(b[0]-cx,0,cx-b[0]-b[2]),d=dx&&dy?Math.hypot(dx,dy):dx+dy,q=j*w+i;if(d<D[q])D[q]=d}}}
 for(let a=0;a<N.length;a++)for(const b of G.A[a]){if(b<a)continue;const H=crHalf(G,a,b),R=H+24,x0=Math.max(0,Math.floor((Math.min(N[a][0],N[b][0])-R)/k)),x1=Math.min(w-1,Math.floor((Math.max(N[a][0],N[b][0])+R)/k)),y0=Math.max(0,Math.floor((Math.min(N[a][1],N[b][1])-R)/k)),y1=Math.min(h-1,Math.floor((Math.max(N[a][1],N[b][1])+R)/k));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=svSegD(i*k+k/2,j*k+k/2,N[a][0],N[a][1],N[b][0],N[b][1]);if(d>R)continue;const q=j*w+i,e=H-d,c=1+1.7*(d/H)*(d/H);if(e>E[q])E[q]=e;if(c<S[q])S[q]=c}}
 g.D=D;g.E=E;g.S=S;g.dw=w;g.dh=h;return g}
// the truck as circles along its middle: U where they are, r how big, m how far inside the road's edge a middle must be
function tdShape(z){if(z.tU&&z.tL===z.L)return z.tU;const hw=z.W/2,e=z.L/2-hw*.75,n=Math.max(2,Math.ceil(2*e/hw)),U=[];for(let i=0;i<=n;i++)U.push(-e+2*e*i/n);const r=Math.hypot(hw,e/n)+3;z.tL=z.L;return z.tU={U,r,m:hw-tdRow(z).over}}
// is the truck clear of everything at (x,y) turned h, and on the road
function tdFree(g,Q,x,y,h){const k=TRKD.k,c=Math.cos(h),s=Math.sin(h),w=g.dw;for(const u of Q.U){const px=x+c*u,py=y+s*u;if(px<4||py<4||px>WW-4||py>WH-4)return false;const q=(py/k|0)*w+(px/k|0);if(g.D[q]<Q.r||g.E[q]<Q.m)return false}return true}
// how clear it really is there: the smallest gap between the truck's circles and anything solid (for tests and the road audit)
function tdGap(z,g){const Q=tdShape(z),k=TRKD.k,c=Math.cos(z.hd),s=Math.sin(z.hd);let m=1e9;for(const u of Q.U){const px=z.x+c*u,py=z.y+s*u,q=(py/k|0)*g.dw+(px/k|0);m=Math.min(m,(g.D[q]??0)-z.W/2)}return m}
// ---- the way to (tx,ty): F[q] how far it still is from each cell of the 16 px grid, over the road and round what is in the way (Infinity: no way) ----
function tdField(g,tx,ty,hw){const c=CRUZ.c,gw=g.gw,gh=g.gh,n=gw*gh,k2=c/TRKD.k,F=g.F&&g.F.length==n?g.F:(g.F=new Float32Array(n));F.fill(Infinity);const ok=g.OK&&g.OKw===hw?g.OK:null;let O=ok;
 if(!O){O=g.OK=new Float32Array(n);g.OKw=hw;for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){let d=1e9,e=-1e9,s=9;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=Math.min(g.dw-1,i*k2+a),y=Math.min(g.dh-1,j*k2+b),q=y*g.dw+x;d=Math.min(d,g.D[q]);e=Math.max(e,g.E[q]);s=Math.min(s,g.S[q])}O[j*gw+i]=e<hw-16||d<hw-3?0:s+(d<hw+9?1.6:0)}}
 // the open cell nearest to the goal
 const ci=cl(tx/c|0,0,gw-1),cj=cl(ty/c|0,0,gh-1);let t=-1,bd=1e12;for(let R=0;R<=12&&(t<0||R*c<=bd);R++)for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!=R||i<0||j<0||i>=gw||j>=gh||!O[j*gw+i])continue;const d=Math.hypot(i*c+c/2-tx,j*c+c/2-ty);if(d<bd){bd=d;t=j*gw+i}}
 if(t<0)return null;const Hq=[[0,t]];F[t]=0;const push=(f,q)=>{Hq.push([f,q]);let i=Hq.length-1;while(i>0){const p=(i-1)>>1;if(Hq[p][0]<=Hq[i][0])break;const o=Hq[p];Hq[p]=Hq[i];Hq[i]=o;i=p}},pop=()=>{const r=Hq[0],l=Hq.pop();if(Hq.length){Hq[0]=l;let i=0;for(;;){const a=i*2+1,b=a+1;let m=i;if(a<Hq.length&&Hq[a][0]<Hq[m][0])m=a;if(b<Hq.length&&Hq[b][0]<Hq[m][0])m=b;if(m==i)break;const o=Hq[m];Hq[m]=Hq[i];Hq[i]=o;i=m}}return r};
 while(Hq.length){const[f,q]=pop();if(f>F[q]+.01)continue;/* (F keeps 32 bits) */const i=q%gw,j=(q-i)/gw;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const x=i+di,y=j+dj;if(x<0||y<0||x>=gw||y>=gh)continue;const nq=y*gw+x,o=O[nq];if(!o||di&&dj&&(!O[j*gw+x]||!O[y*gw+i]))continue;const e=f+(di&&dj?22.6:16)*o;if(e<F[nq]){F[nq]=e;push(e,nq)}}}
 return F}
// the field at a place (its cell, or the best cell round it: the truck's middle can be over a cell its circle grid calls tight)
function tdAt(g,F,x,y){const c=CRUZ.c,gw=g.gw,i=cl(x/c|0,0,gw-1),j=cl(y/c|0,0,g.gh-1),v=F[j*gw+i];if(v<Infinity)return v;let b=Infinity;for(let R=1;R<=2&&b==Infinity;R++)for(let dj=-R;dj<=R;dj++)for(let di=-R;di<=R;di++){const X_=i+di,Y_=j+dj;if(X_<0||Y_<0||X_>=gw||Y_>=g.gh)continue;const e=F[Y_*gw+X_]+18*Math.hypot(di,dj);if(e<b)b=e}return b}
// ---- the plan: pieces of driving {k: the lock -1..1, d: 1 forward, -1 back, l: px} from where the truck is ----
const TDLK=[0,.5,-.5,1,-1],TDST=24;
// (first a careful search, which finds the smoothest way; where that gets lost, turning or backing, an eager one; in a tight corner one with the lock it has at a crawl)
function tdPlan(z,g,F){const A=tdSeek(z,g,F,1.12,420);if(A&&A.ok)return A;const B=tdSeek(z,g,F,TRKD.w,TRKD.max);if(B&&(B.ok||B.far>80))return B;const l=tdRow(z).lk;return tdSeek(z,g,F,TRKD.w,TRKD.max,[0,1,-1,l,-l])||B||A}
function tdSeek(z,g,F,WT,MX,LK=TDLK){const T=tdRow(z),Q=tdShape(z),R=T.rmin,H0=tdAt(g,F,z.x,z.y);if(H0==Infinity)return null;
 // what is left from a pose: the field, and turning round if the truck points away from the way
 const left=(x,y,h)=>{const v=tdAt(g,F,x,y);if(v==Infinity)return v;if(v<60)return v;const c=Math.cos(h)*44,s=Math.sin(h)*44,a=tdAt(g,F,x+c,y+s),b=tdAt(g,F,x-c,y-s),d=(a==Infinity?v+44:a)-(b==Infinity?v+44:b);return v+(d>0?Math.min(1,d/70)*TRKD.away:0)};
 const open=[],seen=new Map(),key=(x,y,h,d)=>((x/12|0)*5000+(y/12|0))*64+(((Math.round(h/6.2832*28)%28)+28)%28)*2+(d>0?1:0);
 const push=n=>{open.push(n);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p].f<=open[i].f)break;const o=open[p];open[p]=open[i];open[i]=o;i=p}},pop=()=>{const r=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){const a=i*2+1,b=a+1;let m=i;if(a<open.length&&open[a].f<open[m].f)m=a;if(b<open.length&&open[b].f<open[m].f)m=b;if(m==i)break;const o=open[m];open[m]=open[i];open[i]=o;i=m}}return r};
 const d0=z.sp<-4?-1:1,st={x:z.x,y:z.y,h:z.hd,d:d0,k:0,g:0,l:0,p:null,v:left(z.x,z.y,z.hd)};st.f=st.v*WT;push(st);let best=null,bv=1e12,it=0,done=0;
 while(open.length&&it++<MX){const n=pop(),ky=key(n.x,n.y,n.h,n.d);if(seen.has(ky)&&seen.get(ky)<=n.g)continue;seen.set(ky,n.g);
  if(n.p){const v=n.v+n.g*.1;if(v<bv&&n.l>TDST){bv=v;best=n}if(n.l>=T.see||n.v<34){best=n;done=1;break}}
  for(const d of[1,-1])for(const k of LK){if(d<0&&(k==.5||k==-.5))continue;let x=n.x,y=n.y,h=n.h,ok=1,c=0;for(let i=0;i<2;i++){h+=k*d*TDST/2/R;x+=Math.cos(h)*d*TDST/2;y+=Math.sin(h)*d*TDST/2;if(!tdFree(g,Q,x,y,h)){ok=0;break}const q=(y/TRKD.k|0)*g.dw+(x/TRKD.k|0);c+=g.S[q]+(g.D[q]<Q.r+7?.8:0)}
   if(!ok)continue;const v=left(x,y,h);if(v==Infinity)continue;const G_=n.g+TDST*(c/2)*(d<0?TRKD.back:1)+(d!=n.d?n.p||Math.abs(z.sp)>20?55:18:0)+Math.abs(k)*3+Math.abs(k-n.k)*2,m={x,y,h,d,k,g:G_,l:n.l+TDST,p:n,v,f:G_+v*WT};push(m)}}
 if(!best)return null;const P=[];for(let n=best;n.p;n=n.p)P.push({k:n.k,d:n.d,l:TDST});P.reverse();const O=[];for(const s of P){const o=O[O.length-1];if(o&&o.k===s.k&&o.d===s.d)o.l+=s.l;else O.push(s)}if(O.length&&O[0].d<0){let l=0;for(let i=0;i<O.length;i++){l+=O[i].l;if(O[i].d<0&&l>=170){O.length=i+1;break}}}O.it=it;O.ok=done;O.far=Math.hypot(best.x-z.x,best.y-z.y);return O}
Object.assign(TRKD,{w:2.6,max:1500,back:2.4,away:260,legs:5,turn:620,bk:210});   // w: how eagerly a plan goes for the goal; how many places it may look at; a px of backing counts as this many; pointing away from the way costs this many px; the legs of a turn round, and the most it may cost; nearer than this it just backs up
// which way it goes down the field from (x,y): the direction of the lowest place 56 px round it
function tdWay(g,F,x,y){let b=Infinity,r=null;for(let i=0;i<24;i++){const a=i/24*6.2832,v=tdAt(g,F,x+Math.cos(a)*56,y+Math.sin(a)*56);if(v<b){b=v;r=a}}return r}
// turning round, when the way is behind it: full lock, forward and back in turn, all swinging the nose the same way round, each leg at a few lengths, up to TRKD.legs of them; the
// shortest that ends facing the way within the room there is. Where it stands there may be no room for that: then it looks for a side street, a wide place or a gap between the lamps up to 420 px
// on (or 160 back) along the street, drives there and turns with at most four legs, as a driver would. null: no such place (it backs off, or drives on and round)
const TDPRE=[36,-36,72,-72,108,-108,144,180,-160,216,252,288,324,360,420];
function tdTurn(z,g,F){const T=tdRow(z),Q=tdShape(z),R=T.rmin,KL=T.lk,way=tdWay(g,F,z.x,z.y);if(way==null||Math.abs(rgAng(way-z.hd))<1.9||tdAt(g,F,z.x,z.y)<TRKD.bk)return null;const LN=[30,54,80,108,140,176];let best=null,bc=TRKD.turn,w=way,mx=TRKD.legs,pre=null;
 const leg=(x,y,h,d,k,from,len)=>{for(let s=from;s<len;s+=6){const e=Math.min(6,len-s);h+=k*e/R;x+=Math.cos(h)*e*d;y+=Math.sin(h)*e*d;if(!tdFree(g,Q,x,y,h))return null}return[x,y,h]};
 const rec=(x,y,h,d,k,L,c)=>{if(L.length&&Math.abs(rgAng(h-w))<.5){const v=tdAt(g,F,x,y);if(v<Infinity&&c<bc){bc=c;best=L.map(q=>({k:q[0]*k,d:q[0],l:q[1]}));if(pre)best.unshift({k:0,d:pre<0?-1:1,l:Math.abs(pre)})}return}if(L.length>=mx||c+60>=bc)return;let p=[x,y,h],from=0;
  for(const len of LN){p=leg(p[0],p[1],p[2],d,k,from,len);if(!p)break;from=len;L.push([d,len]);rec(p[0],p[1],p[2],-d,k,L,c+len*(d<0?1.3:1)+34);L.pop()}};
 const f=z.sp>40?[1]:z.sp<-20?[-1]:[1,-1];for(const k of[KL,-KL])for(const d of f)rec(z.x,z.y,z.hd,d,k,[],0);if(best)return best;
 const c=Math.cos(z.hd),s=Math.sin(z.hd),far={};mx=4;
 for(const o of TDPRE){const sg=o<0?-1:1;if(far[sg]&&Math.abs(o)>far[sg]||sg<0&&z.sp>60)continue;const x=z.x+c*o,y=z.y+s*o;if(x<20||y<20||x>WW-20||y>WH-20)continue;let q=Math.abs(o);for(let e=12;e<=Math.abs(o);e+=12)if(!tdFree(g,Q,z.x+c*e*sg,z.y+s*e*sg,z.hd)){q=0;far[sg]=e;break}if(!q)continue;
  w=tdWay(g,F,x,y);if(w==null)continue;if(Math.abs(rgAng(w-z.hd))<1.6)return[{k:0,d:sg,l:Math.abs(o)}];/* the way turns off there: simply go that far */
  pre=o;bc=TRKD.turn+Math.abs(o)*.6;for(const k of[KL,-KL])for(const d of[1,-1])rec(x,y,z.hd,d,k,[],Math.abs(o)*(o<0?1.3:1));if(best)return best}
 return null}
// ---- the roads this truck can use: the biggest connected part of them (the rest is taken out of the grid, so that a goal in a pocket he can't get into becomes the nearest
// place he can). r: the share of the crossings in it, nd: those crossings ----
function tdMain(z,g){const hw=z.W/2;if(g.mW===hw)return g.mR;const N=HS.RG.N,in_=q=>[cl(q[0],70,WW-70),cl(q[1],70,WH-70)],S_=[[z.x,z.y],...N.map(in_)],done=new Set();let bn=-1,bF=null;
 for(let i=0;i<S_.length;i++){if(done.has(i))continue;const F=tdField(g,S_[i][0],S_[i][1],hw);if(!F||tdAt(g,F,S_[i][0],S_[i][1])==Infinity)continue;let n=0;for(let k=1;k<S_.length;k++)if(tdAt(g,F,S_[k][0],S_[k][1])<Infinity){n++;done.add(k)}if(n>bn){bn=n;bF=F.slice()}if(n>N.length*.6)break}
 g.mW=hw;g.nd=[];if(!bF)return g.mR=0;for(let q=0;q<bF.length;q++)if(bF[q]==Infinity)g.OK[q]=0;N.forEach((q,i)=>{const p=in_(q);if(tdAt(g,bF,p[0],p[1])<Infinity)g.nd.push(i)});return g.mR=bn/N.length}
// the free place on those roads nearest to (x,y); away: not this near to a player; off: not this near to (x,y)
function tdSpot(z,g,x,y,away,off){const Q=tdShape(z),G=HS.RG,N=G.N,c=CRUZ.c;let best=null,bd=1e12;for(let a=0;a<N.length;a++)for(const b of G.A[a]){if(b<a)continue;const dx=N[b][0]-N[a][0],dy=N[b][1]-N[a][1],L=Math.hypot(dx,dy)||1,h=Math.atan2(dy,dx);for(let s=0;s<=L;s+=20)for(const o of[0,-14,14,-28,28]){const px=N[a][0]+dx*s/L-dy/L*o,py=N[a][1]+dy*s/L+dx/L*o,d=Math.hypot(px-x,py-y)+Math.abs(o)*.4;if(d>=bd||off&&d<off||px<0||py<0||px>=WW||py>=WH||!g.OK[(py/c|0)*g.gw+(px/c|0)]||away&&PL.some(p=>alive(p)&&Math.hypot(p.x-px,p.y-py)<away))continue;if(tdFree(g,Q,px,py,h)){bd=d;best=[px,py,h]}}}return best}
function tdOn(z){const S=z.td;if(S&&S.on!=null&&S.wl===WL)return S.on;const g=HS.RG&&tdGrid(),s=z.td||(z.td={P:null,i:0,pt:0,ro:null,us:0,tn:0,bt:0,bx:z.x,by:z.y,fl:0});s.wl=WL;if(!g||tdMain(z,g)<.6)return s.on=0;
 if(s.on)return 1;const p=tdSpot(z,g,z.x,z.y,260)||tdSpot(z,g,z.x,z.y,0);if(!p)return s.on=0;z.x=p[0];z.y=p[1];const a=tgt(z)||PL[0];z.hd=a&&Math.cos(p[2])*(a.x-z.x)+Math.sin(p[2])*(a.y-z.y)<0?p[2]+Math.PI:p[2];s.bx=z.x;s.by=z.y;return s.on=1}
// the crossing to drive on to after passing the player: a good way off and as much ahead as there is one, else the farthest
function tdOnward(g,z){const N=HS.RG.N,on=tdRow(z).on,c=Math.cos(z.hd),s=Math.sin(z.hd);let b=-1,bs=-1e9,far=-1,fd=0;for(const i of g.nd){const dx=N[i][0]-z.x,dy=N[i][1]-z.y,d=Math.hypot(dx,dy);if(d>fd){fd=d;far=i}if(d<Math.max(260,on*.7)||d>1500)continue;const q=(dx*c+dy*s)/d-Math.abs(d-on)/(on*2.5);if(q>bs){bs=q;b=i}}
 const i=b>=0&&bs>-.35?b:far;return i<0?null:{x0:z.x,y0:z.y,x:cl(N[i][0],90,WW-90),y:cl(N[i][1],90,WH-90),t:5+Math.hypot(N[i][0]-z.x,N[i][1]-z.y)/170}}
function tdDust(z){for(let k=0;k<10;k++)pt.push({x:z.x+rnd(-24,24),y:z.y+rnd(-12,12),vx:rnd(-50,50),vy:rnd(-40,0),l:.5,c:'#c8ccd0'})}
function tdDrive(z,dt,tx,ty,spd){if(!HS.RG||!z.rd||!tdOn(z))return tkDrive(z,dt,tx,ty,spd);const T=tdRow(z),g=tdGrid(),S=z.td,G=HS.RG;if(spd>0&&Math.hypot(tx-z.x,ty-z.y)>480)spd*=T.ff;
 // where to: the road by the player; having passed, on to the next crossing before coming round again (it never parks)
 const gp=crRoadPt(G,tx,ty);let gx=gp.x,gy=gp.y;if(S.ro){S.ro.t-=dt;if(S.ro.t<=0||Math.hypot(S.ro.x-z.x,S.ro.y-z.y)<80||Math.hypot(S.ro.x0-z.x,S.ro.y0-z.y)>T.on)S.ro=null;else{gx=S.ro.x;gy=S.ro.y}}else if(Math.hypot(gp.x-z.x,gp.y-z.y)<T.by){S.ro=tdOnward(g,z);if(S.ro){gx=S.ro.x;gy=S.ro.y}}
 S.pt-=dt;const mv=Math.hypot(gx-(S.gx??1e9),gy-(S.gy??1e9));
 if((!S.P||S.i>=S.P.length)&&!(S.fl&&S.pt>0)||S.P&&S.i<S.P.length&&(S.pt<=0&&S.P[S.i].d>0||mv>150&&!S.tr&&S.pt<T.re*.6)){const F=tdField(g,gx,gy,z.W/2),Tn=F&&tdTurn(z,g,F),P=Tn||F&&tdPlan(z,g,F);S.pt=Tn?9:T.re;S.gx=gx;S.gy=gy;
  if(P&&P.length){if(Tn)S.tn++;S.P=P;S.i=0;S.fl=0;S.tr=Tn?1:0}else{S.P=null;S.pt=.25;
   if(++S.fl>5){// nowhere to go from here (something was built round it): the nearest free piece of road
    const p=tdSpot(z,g,z.x,z.y,0,60+120*Math.min(4,++S.us));if(p){tdDust(z);z.x=p[0];z.y=p[1];z.hd=p[2];z.sp=0;tdDust(z)}S.fl=0;S.ro=null}}}
 // follow it: the speed it wants on this piece, slowing down for a change of direction ahead
 if(S.P&&S.i<S.P.length){const s=S.P[S.i];let rem=s.l;for(let i=S.i+1;i<S.P.length&&S.P[i].d==s.d;i++)rem+=S.P[i].l;const turn=S.i+1<S.P.length&&S.P.some((q,i)=>i>S.i&&q.d!=s.d),kf=Math.min(1,(1-.36*Math.abs(s.k))*T.ts);
  let want=spd<=0?0:s.d>0?Math.max(60,spd)*kf:T.rev*Math.min(1.6,T.ts);if(turn)want=Math.min(want,Math.sqrt(2*T.brk*.7*rem)+14);want*=s.d;if(z.sp*s.d<0)z.sp+=cl(-z.sp,-T.brk*1.6*dt,T.brk*1.6*dt);else z.sp+=cl(want-z.sp,-T.brk*dt,(Math.abs(want)>Math.abs(z.sp)?T.acc:T.brk)*dt);
  let mvd=Math.abs(z.sp)*dt;if(z.sp*s.d<0){mvd=0}
  while(mvd>1e-6&&S.i<S.P.length){const q=S.P[S.i];if(q.d!=s.d){z.sp=0;break}const u=Math.min(mvd,q.l);let r=u;while(r>1e-6){const e=Math.min(3,r);z.hd+=q.k*q.d*e/T.rmin;z.x+=Math.cos(z.hd)*q.d*e;z.y+=Math.sin(z.hd)*q.d*e;r-=e}q.l-=u;mvd-=u;if(q.l<=1e-6)S.i++}}
 else z.sp+=cl(-z.sp,-T.brk*dt,T.brk*dt);
 z.hd=rgAng(z.hd);z.ga=z.hd;
 // never stood still for good (a plan that goes nowhere): think again, then move it
 S.bt+=dt;if(S.bt>=6){if(spd>0&&Math.hypot(z.x-S.bx,z.y-S.by)<24){S.P=null;S.ro=null;S.st=(S.st||0)+1;if(S.st>=2){S.fl=6;S.st=0}}else S.st=0;S.bx=z.x;S.by=z.y;S.bt=0}}
