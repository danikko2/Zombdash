//# world/perspective-bench.js — the crafting bench in the 2.5D view: boxes against the wall, its pegboard, lamps and sign on the wall
// The owner's tilted mock-up of the Armory (Nov 2026), made the game. On a 2.5D map a bench (BN, crafting/benches.js) is not its flat
// picture: its front edge stays where players walk up to it ({x,y}), its back 24 px behind (against the wall there on Dave's House).
// The worktop with its drawers, and from level 3 the tool chest and the tall cabinet, are boxes (the picture's front on the front, a
// lid on top); the pegboard, the lamps, the light string and the sign go up the wall behind, a row of the picture at a time. Each
// player sees their own bench level, as on a flat map. The lamps and the Armory sign glow.
// functions only: pvAfter (perspective-models.js) calls pvBenchItems (the bench is painted into its cached picture, the glow over it each frame); bnDraw leaves the benches to it on a 2.5D map
const PVBQ={};
// the solid part of a picture: [x0,y0,x1,y1]
function pvBound(cv){const w=cv.width,h=cv.height,D=cv.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>0){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return[x0,y0,x1,y1]}
// a bench level's pieces (made once): the boxes [picture, its solid part, depth, height, lid, side colour] and the wall's picture above the worktop
function pvBenchPieces(L){L=cl(L|0||1,1,BNW.length-1);if(PVBQ[L]!==undefined)return PVBQ[L];PVBQ[L]=null;
 try{const w=BNW[L],h=BNH[L],bx=L>=4?64:L>=3?34:32,fy=h-1,art=f=>{const k=pvMkC(w,h);f(k.getContext('2d'));return k};
  const bn=bnOut(art(g=>OB.gbench.f(g,bx,fy,.5))),bb=pvBound(bn);if(bb[2]<0)return null;const SPL=bb[1]+14;
  const back=art(g=>{if(L>=2)bnPeg(g,bx-30,L>=5?24:L>=4?18:L>=3?14:12,60,L>=3?30:28,L);
   if(L>=3){const lx=bx-24,ly=L>=5?22:L>=4?16:12;R_(g,'#2a2c32',lx,ly-6,1,6);R_(g,'#3a3d46',lx-3,ly,7,3);R_(g,'#ffe9a0',lx-2,ly+3,5,1)}
   if(L>=4){const lx=bx+24,ly=L>=5?22:16;R_(g,'#2a2c32',lx,ly-6,1,6);R_(g,'#3a3d46',lx-3,ly,7,3);R_(g,'#ffe9a0',lx-2,ly+3,5,1)}
   if(L>=5)for(let x=2;x<w-2;x+=6){R_(g,'#2a2c32',x,20+((x/6|0)%2),6,1);R_(g,['#ff6b5e','#ffcf40','#9be860','#6fd3ff'][(x/6|0)%4],x+2,21+((x/6|0)%2),2,2)}
   bnSign(g,bx,L==1?3:L==2?1:L==3?1:2,L);g.drawImage(bn,0,0,w,SPL,0,0,w,SPL)});
  const top=(W_,D,f)=>{const k=pvMkC(W_,D);f(k.getContext('2d'),W_,D);return k};
  const benchTop=top(bb[2]-bb[0]+1,24,(q,W_,D)=>{q.fillStyle='#16111c';q.fillRect(0,0,W_,D);q.fillStyle='#c8a46a';q.fillRect(1,0,W_-2,D-1);for(let t=4;t<D;t+=5){q.fillStyle='rgba(90,60,30,.35)';q.fillRect(1,t,W_-2,1)}q.fillStyle='rgba(255,240,200,.3)';q.fillRect(1,D-3,W_-2,2);
   q.fillStyle='#c9cdd4';q.fillRect(8,8,16,4);q.fillStyle='#8a5a2a';q.fillRect(4,8,5,4);q.fillStyle='#5a3a22';q.fillRect(32,5,3,9);q.fillStyle='#6a6f7a';q.fillRect(29,4,9,3);q.fillStyle='#3f8a42';q.fillRect(W_-20,9,8,6);q.fillStyle='#d8b92e';q.fillRect(W_-10,4,5,5);q.fillStyle='#16111c';q.fillRect(W_-9,5,3,3)});
  const lid=(W_,D)=>top(W_,D,q=>{q.fillStyle='#16111c';q.fillRect(0,0,W_,D);q.fillStyle='#c0392b';q.fillRect(1,0,W_-2,D-1);q.fillStyle='rgba(255,255,255,.2)';q.fillRect(1,D-3,W_-2,2);q.fillStyle='#2a2c32';q.fillRect(W_/2-5,D/2-1,10,3)});
  const P=[{cv:bn,bb:[bb[0],SPL,bb[2],bb[3]],D:24,H:26,tp:benchTop,side:'#6a4a2a'}];
  if(L>=3&&OB.gchest){const c=art(g=>OB.gchest.f(g,L>=4?109:80,fy,.5)),b_=pvBound(c);if(b_[2]>=0)P.push({cv:c,bb:b_,D:20,H:Math.round((b_[3]-b_[1]+1)*1.25),tp:lid(b_[2]-b_[0]+1,20),side:'#7a201c'})}
  if(L>=4&&OB.gcab_t){const c=art(g=>OB.gcab_t.f(g,17,fy,.5)),b_=pvBound(c);if(b_[2]>=0)P.push({cv:c,bb:b_,D:22,H:Math.round((b_[3]-b_[1]+1)*1.25),tp:lid(b_[2]-b_[0]+1,22),side:'#7a201c'})}
  return PVBQ[L]={P,back,SPL,w,h,bx,L}}catch(e){return PVBQ[L]=null}}
// how high a row of the wall's picture is (the bottom row of it at the worktop, 26 px up)
const pvBRow=(Q,r)=>26+(Q.SPL-r)*1.05;
// pvAfter: each bench in view, to be drawn among the furniture
function pvBenchItems(g,c,pr,v0,v1,v2,v3){const out=[];if(!BN||!BN.length||!P)return out;const Q=pvBenchPieces(bpLv(P.ac));if(!Q)return out;
 for(const b of BN){if(b.x<v0||b.x>v2||b.y<v1||b.y>v3)continue;const ox=b.x-Q.w/2,WY=b.y-24;
  out.push({ck:b,k:'b'+Q.L,fp:[[ox,WY,ox+Q.w,b.y]],fy:b.y,mx:b.x,my:b.y-12,d:q=>pvBenchDraw(b,Q,q,c,pr),post:()=>pvBenchGlow(b,Q,g,pr)})}return out}
function pvBenchDraw(b,Q,g,c,pr){const ox=b.x-Q.w/2,WY=b.y-24;
 // what hangs on the wall: each row of the picture at its height on the wall's face, from the worktop up
 for(let r=0;r<Q.SPL;r++){const ht=pvBRow(Q,r),hb=ht-1.05;pvFace(g,Q.back,[0,r,Q.w,1],pr(ox,WY,hb),pr(ox+Q.w,WY,hb),pr(ox,WY,ht))}
 // the boxes, back against the wall: farthest from the middle of the view first
 for(const pc of Q.P.slice().sort((a,b_)=>Math.abs((b_.bb[0]+b_.bb[2])/2+ox-c.x)-Math.abs((a.bb[0]+a.bb[2])/2+ox-c.x))){const x0=ox+pc.bb[0],x1=ox+pc.bb[2]+1,yb=WY,yf=WY+pc.D,Hh=pc.H;
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x0-1,yf-2,x1-x0+2,5);
  if(c.x>x1)pvPoly(g,[pr(x1,yf,0),pr(x1,yb,0),pr(x1,yb,Hh),pr(x1,yf,Hh)],pc.side);
  if(c.x<x0)pvPoly(g,[pr(x0,yb,0),pr(x0,yf,0),pr(x0,yf,Hh),pr(x0,yb,Hh)],pc.side);
  pvFace(g,pc.tp,[0,0,pc.tp.width,pc.tp.height],pr(x0,yf,Hh),pr(x1,yf,Hh),pr(x0,yb,Hh));
  pvFace(g,pc.cv,[pc.bb[0],pc.bb[1],pc.bb[2]-pc.bb[0]+1,pc.bb[3]-pc.bb[1]+1],pr(x0,yf,0),pr(x1,yf,0),pr(x0,yf,Hh))}}
// the lamps' light on the wall (from level 3; two lamps from level 4) and the Armory sign's glow, where they hang in the view
function pvBenchGlow(b,Q,g,pr){const L=Q.L;if(L<3||!g.createRadialGradient)return;const ox=b.x-Q.w/2,WY=b.y-24+1,t=performance.now()/1000;g.save();g.globalCompositeOperation='lighter';
 const glow=(x,row,r,c,a)=>{const p=pr(ox+x,WY,pvBRow(Q,row)),gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r);gr.addColorStop(0,c.replace('A',a));gr.addColorStop(1,c.replace('A',0));g.fillStyle=gr;g.fillRect(p[0]-r,p[1]-r,r*2,r*2)};
 glow(Q.bx-24,L>=5?27:L>=4?21:17,34,'rgba(255,220,140,A)',.22);if(L>=4)glow(Q.bx+24,L>=5?27:21,34,'rgba(255,220,140,A)',.22);if(L>=5)glow(Q.bx,12,58,'rgba(170,255,110,A)',.18+.06*Math.sin(t*3));g.restore()}
