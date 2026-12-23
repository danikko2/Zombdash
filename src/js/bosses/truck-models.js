//# bosses/truck-models.js — the truck bosses in the 2.5D view: the Ice Cream Man's truck and the Fire Chief's engine as real 3D vehicles, their turrets, and the truck they leave behind (Section 3, Dec 22 2026)
// The flat trucks (icTruck, fireTruck) stay for flat maps. In the 2.5D view a truck is painted from its model (the Highway's ice cream truck and fire engine, world/s2-highway.js),
// built once at the map's corner and drawn every frame where the boss is, turned his way (as crDraw3 does it for the Mayor's cruiser). On its roof the turret, drawn live: the
// giant cone that lobs scoops, the water cannon; both aim at the player (z.ca).
// The truck he leaves (tkPark) becomes a real piece of the map: it stands among the others in the right order, and nobody walks through it (tmPark; the Mayor's cruiser too).
const TMK={13:{m:()=>hwTreats({x:0,y:0,a:0,L:140,W:50,c:'#e86aa0',tx:'ICE CREAM',bare:1}),h:72,s:-14},14:{m:()=>hwEngine({x:0,y:0,a:0,L:178,W:48}),h:64,s:20},16:{m:()=>crModel(),h:27,s:0}},TMC={};
function tmOn(){return !!(typeof HS!='undefined'&&HS&&HS.PV&&X&&X.save&&typeof hwTreats=='function'&&typeof pvvPainter=='function')}
function tmModel(ci){if(TMC[ci]!==undefined)return TMC[ci];let M=0;try{M=TMK[ci]?TMK[ci].m()||0:0}catch(e){}return TMC[ci]=M&&M.draw?M:0}
// where a point of the map h up is drawn (map px, as everything between the camera's translate)
function tmPr(){const V=HS.PV,Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+H/2+(V.z?0:PVK)};return{Z,c,p:(x,y,h)=>{const s=1/(1-h/Z);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]}}}
function tmPoly(P,col,al){X.fillStyle=col;if(al!=null)X.globalAlpha=al;X.beginPath();P.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();X.fill();X.globalAlpha=1}
const tmHull=P=>typeof pvPtsHull=='function'?pvPtsHull(P):P;
// its shadow on the ground, thrown the way the standing cars throw theirs
function tmShadow(x,y,a,L,Wd,h){const c=Math.cos(a),s=Math.sin(a),B=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*L/2*c-v*Wd/2*s,y+u*L/2*s+v*Wd/2*c]),k=(typeof PVSK!='undefined'?PVSK:[.95,-.12]);tmPoly(tmHull(B.concat(B.map(p=>[p[0]+k[0]*h*.55,p[1]+k[1]*h*.55]))),'#160c1c',.3)}
// a round bar or cone from A to B ([x, y, h] on the map), its ends r0 and r1 thick, for the painter
function tmTube(A,B,r0,r1,n,C,cap){const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...u)||1,d=Math.hypot(u[0],u[1])||1e-6,v=[-u[1]/d,u[0]/d,0],w=[-u[2]*u[0]/l/d,-u[2]*u[1]/l/d,d/l],F=[],at=(P,r,i)=>{const a=i/n*Math.PI*2,c=Math.cos(a)*r,s=Math.sin(a)*r;return[P[0]+v[0]*c+w[0]*s,P[1]+v[1]*c+w[1]*s,P[2]+w[2]*s]};
 for(let i=0;i<n;i++){const m=(i+.5)/n*Math.PI*2,c=Math.cos(m),s=Math.sin(m);F.push({P:[at(A,r0,i),at(A,r0,i+1),at(B,r1,i+1),at(B,r1,i)],n:[v[0]*c+w[0]*s,v[1]*c+w[1]*s,w[2]*s],col:C[i%C.length]})}
 for(const[P,r,k]of[[A,r0,-1],[B,r1,1]])if(r>.5)F.push({P:Array.from({length:n},(_,i)=>at(P,r,i)),n:[u[0]/l*k,u[1]/l*k,u[2]/l*k],col:cap||C[0]});return F}
function tmDisc(p,r,col,line){X.fillStyle=line||'#16111c';X.beginPath();X.arc(p[0],p[1],r+1.4,0,7);X.fill();X.fillStyle=col;X.beginPath();X.arc(p[0],p[1],r,0,7);X.fill()}
// a ball of ice cream: its shade below, its light above, sprinkles
function tmScoop(p,r,seed){tmDisc(p,r,'#f59ac0');X.save();X.beginPath();X.arc(p[0],p[1],r,0,7);X.clip();X.fillStyle='rgba(150,50,96,.34)';X.beginPath();X.arc(p[0]+r*.1,p[1]+r*.95,r*1.05,0,7);X.fill();X.fillStyle='#fbc9de';X.beginPath();X.arc(p[0]-r*.32,p[1]-r*.42,r*.42,0,7);X.fill();const C=['#3ac0e0','#ffd84a','#fff','#7ad06a'];for(let i=0;i<9;i++){const a=i*2.4+seed,q=r*(.25+.6*((i*37%10)/10));X.fillStyle=C[i%4];X.fillRect(p[0]+Math.cos(a)*q-1.4,p[1]+Math.sin(a)*q*.8-.8,3,1.8)}X.restore()}
// the turret: the cone (13) or the cannon (14). Returns where its mouth is on the map: {x, y, h}
function tmTurret(ci,x,y,a,ca,rc,draw){const K=TMK[ci],bx=x+Math.cos(a)*K.s,by=y+Math.sin(a)*K.s,h=K.h,c=Math.cos(ca),s=Math.sin(ca);
 if(ci==13){const k=1+(rc||0)*.8,l=36*k,A=[bx-c*8,by-s*8,h+13],B=[bx+c*l*.86,by+s*l*.86,h+19],S_=[bx+c*(l+4),by+s*(l+4),h+21];if(draw){const{Z,c:C,p}=tmPr(),D=pvvPainter(X,C,Z,p),base=[];for(let i=0;i<12;i++)base.push([bx+Math.cos(i/12*6.2832)*13,by+Math.sin(i/12*6.2832)*13]);
   const ring=(h0,h1,r,col,top)=>{const F=[];for(let i=0;i<12;i++){const u=i/12*6.2832,w=(i+1)/12*6.2832,m=(u+w)/2;F.push({P:[[bx+Math.cos(u)*r,by+Math.sin(u)*r,h0],[bx+Math.cos(w)*r,by+Math.sin(w)*r,h0],[bx+Math.cos(w)*r,by+Math.sin(w)*r,h1],[bx+Math.cos(u)*r,by+Math.sin(u)*r,h1]],n:[Math.cos(m),Math.sin(m),0],col})}F.push({P:Array.from({length:12},(_,i)=>[bx+Math.cos(i/12*6.2832)*r,by+Math.sin(i/12*6.2832)*r,h1]),n:[0,0,1],col:top});return F};
   D.list(ring(h,h+3,15,'#8a9098','#c8ccd4'));D.list(ring(h+3,h+7,8.5,'#6a6e78','#9aa0aa'));
   const near=c*(C.x-bx)+s*(C.y-by)>0,ball=()=>{const q=p(...S_),r=15.5*k/(1-S_[2]/Z);tmScoop(q,r,2);const e=p(S_[0]-c*2,S_[1]-s*2,S_[2]+15*k);tmDisc(e,4,'#e8402f');X.fillStyle='rgba(255,255,255,.7)';X.fillRect(e[0]-2,e[1]-2,1.6,1.6)},cone=()=>D.list(tmTube(A,B,4.5,13.5*k,10,['#dd9c50','#c8863c'],'#a86a2c'));
   if(near){cone();ball()}else{ball();cone()}}return{x:S_[0],y:S_[1],h:S_[2]}}
 if(ci==14){const A=[bx-c*7,by-s*7,h+13],B=[bx+c*21,by+s*21,h+15],T=[bx+c*30,by+s*30,h+15.6];if(draw){const{Z,c:C,p}=tmPr(),D=pvvPainter(X,C,Z,p);D.list(tmTube([bx,by,h-1],[bx+.01,by,h+9],7,5.4,10,['#8a9098','#a2a8b1'],'#c8ccd4'));D.list(tmTube([bx-s*7,by+c*7,h+12],[bx+s*7,by-c*7,h+12],2.4,2.4,8,['#5a5e66','#6a6e76']));
   const near=c*(C.x-bx)+s*(C.y-by)>0,b=tmTube(A,B,4.4,3.6,10,['#e8c040','#d8ae30','#f2d264','#d8ae30'],'#8a6a14'),t=tmTube(B,T,3.4,5,10,['#c8ccd4','#a2a8b1'],'#2a2c33');if(near){D.list(b);D.list(t)}else{D.list(t);D.list(b)}}return{x:T[0],y:T[1],h:T[2]}}
 return{x:bx,y:by,h}}
// the whole truck; o: {L, W, ca, rc, on: its lights run, wreck: standing there empty}. 0: no 2.5D view here (the flat one is drawn)
function tmDraw(ci,x,y,a,t,o){const M=tmOn()&&tmModel(ci);if(!M)return 0;const{Z,c,p}=tmPr(),ca=Math.cos(a),sa=Math.sin(a),kx=o.L/M.L,ky=o.W/M.W,wp=(lx,ly,h)=>p(x+lx*ca-ly*sa,y+lx*sa+ly*ca,h),pr=(lx,ly,h)=>wp(lx*kx,ly*ky,h),dx=c.x-x,dy=c.y-y,eye={x:(dx*ca+dy*sa)/kx,y:(-dx*sa+dy*ca)/ky};
 if(!o.noSh)tmShadow(x,y,a,o.L-6,o.W-4,TMK[ci].h);const sm=X.imageSmoothingEnabled;try{M.draw(X,eye,Z,pr)}catch(e){X.imageSmoothingEnabled=sm;return 0}X.imageSmoothingEnabled=sm;
 // the engine's light bar: red and white in turn, a glow round the one that is on
 if(ci==14){const on=o.on?Math.floor(t*7)%2:-1,q=(v0,v1,col)=>{const h=TMK[14].h+1.4,u0=o.L/2-19,u1=o.L/2-11;tmPoly([wp(u0,v0,h),wp(u1,v0,h),wp(u1,v1,h),wp(u0,v1,h)],col)};q(-15,-4,on==0?'#ff5a4a':'#8a2018');q(4,15,on==1?'#ffffff':on<0?'#8a2018':'#b8442f');if(on>=0){const g=wp(o.L/2-15,on?10:-10,TMK[14].h+2),r=X.createRadialGradient(g[0],g[1],0,g[0],g[1],46);if(r){r.addColorStop(0,on?'rgba(255,255,255,.3)':'rgba(255,60,40,.45)');r.addColorStop(1,'rgba(255,60,40,0)');X.save();X.globalCompositeOperation='lighter';X.fillStyle=r;X.fillRect(g[0]-46,g[1]-46,92,92);X.restore()}}}
 if(TMK[ci].s!=null&&ci!=16)tmTurret(ci,x,y,a,o.ca??a,o.rc,1);return 1}
// the boss's truck (tkDraw asks): 1 when it is drawn
function tmBoss(z,t){return z.ci==16?0:tmDraw(z.ci,z.x,z.y,z.hd,t,{L:z.L,W:z.W,ca:z.ca,rc:z.rc,on:1})}
// how far off its place on the ground something h up is drawn (the scoops and the water leave the turret, not the road under it)
function tmUp(x,y,h){const q=tmPr().p(x,y,h);return[q[0]-x,q[1]-y]}
// where the water starts on the screen, for the beam (svExtra4)
function tmNozzle(z){if(!tmOn()||!tmModel(14))return null;const m=tmTurret(14,z.x,z.y,z.hd,z.wb?z.wb.a:z.ca??z.hd,0,0);return tmPr().p(m.x,m.y,m.h)}

// ---------- the truck he leaves behind ----------
// its own boxes in the walls, the path grid round it, and a standing piece in the view; taken away again when another truck comes (tmUnpark: a life lost and the wave again)
function tmGrid(B){if(!bl||!gw)return;const g=bl.slice();for(const b of B){const i0=Math.max(0,Math.floor((b[0]-20)/gs)),i1=Math.min(gw-1,Math.ceil((b[0]+b[2]+20)/gs)),j0=Math.max(0,Math.floor((b[1]-20)/gs)),j1=Math.min(gh-1,Math.ceil((b[1]+b[3]+20)/gs));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=i*gs+8,py=j*gs+8;g[j*gw+i]=wlAt(px,py).some(w=>px>w[0]-9&&px<w[0]+w[2]+9&&py>w[1]-9&&py<w[1]+w[3]+9)?1:0}}bl=g}   // (a new grid: the background path finder sees that it changed)
function tmPark(K){if(!tmOn()||!K||K.pc)return 0;const M0=tmModel(K.ci);if(!M0)return 0;
 // what is solid: squares along its middle, as wide as it is
 const c=Math.cos(K.a),s=Math.sin(K.a),hw=K.W/2,n=Math.max(2,Math.ceil((K.L-K.W)/(K.W*.45))),B=[],ang=Math.abs(Math.sin(2*K.a))>.17;
 if(!ang){const w=Math.abs(c)>.7?K.L:K.W,h=Math.abs(c)>.7?K.W:K.L;B.push([K.x-w/2,K.y-h/2,w,h])}else for(let i=0;i<=n;i++){const u=-K.L/2+hw+(K.L-K.W)*i/n,q=hw*.86;B.push([K.x+c*u-q,K.y+s*u-q,q*2,q*2])}
 for(const b of B)b.b0=[b[0],b[1],b[2],b[3]];if(HS.FT)for(const b of B){b[1]-=CMFT.n;b[3]=Math.max(CMFT.min,b[3]-(CMFT.s-CMFT.n))}K.bx=B;WL.push(...B);tmGrid(B);
 for(const q of PL.concat(zs))if(q&&!q.dead&&(q.hp==null||q.hp>0)&&!q.tk&&!(q.alt>4))for(let i=0;i<3;i++)push(q,10);
 // the piece: drawn by tmDraw like the moving one, sorted and cut by its outline on the ground
 const C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[K.x+u*K.L/2*c-v*hw*s,K.y+u*K.L/2*s+v*hw*c]),X0=Math.min(...C.map(p=>p[0])),X1=Math.max(...C.map(p=>p[0])),Y0=Math.min(...C.map(p=>p[1])),Y1=Math.max(...C.map(p=>p[1])),h=TMK[K.ci].h+(K.ci==16?0:10);
 const M={L:K.L,W:Y1-Y0,H:h,zt:h,S:[],BX:[{P:C.map(p=>[p[0],p[1],0]),h0:0,h1:TMK[K.ci].h,a:K.L*K.W}],RX:[],HX:[],bb:[X0,Y0,X1,Y1],pf:null,live:true,wm:1,shadow:()=>{},draw:()=>{const t=performance.now()/1000;if(K.ci==16)crDraw3(K.x,K.y,K.a,t,0,1,null);else tmDraw(K.ci,K.x,K.y,K.a,t,{L:K.L,W:K.W,ca:K.a+.5,on:0,noSh:1})}},V=HS.PV;
 K.pc={v3:M,ol:null,x:X0,y:Y0,w:X1-X0,h:Y1-Y0,y2:Y1,cx:K.x,cy:K.y,fp:[[X0,Y0,X1,Y1]],fy:Y1,mx:K.x,my:K.y,ob:C,r:null};let i=V.PP.findIndex(q=>q.y2>Y1);if(i<0)i=V.PP.length;V.PP.splice(i,0,K.pc);return 1}
function tmUnpark(){const K=HS&&HS.tkp;if(!K)return;if(K.bx){for(const b of K.bx){const i=WL.indexOf(b);if(i>=0)WL.splice(i,1)}tmGrid(K.bx)}if(K.pc&&HS.PV){const i=HS.PV.PP.indexOf(K.pc);if(i>=0)HS.PV.PP.splice(i,1)}HS.tkp=null}
// a free place for him to stand beside the truck he left
function tmBeside(z){const c=Math.cos(z.hd),s=Math.sin(z.hd);for(const d of[z.W/2+30,z.W/2+48])for(const k of[1,-1])for(const u of[z.L/2-34,0,-z.L/2+30]){const x=z.x+c*u-s*k*d,y=z.y+s*u+c*k*d;if(svOK(x,y))return{x,y}}return svPt(z.x,z.y,z.L/2+20,260)}
