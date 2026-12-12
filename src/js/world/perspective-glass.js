//# world/perspective-glass.js — industrial safety glass in the 2.5D view (the Warehouse's sorting room, Dec 12): the wall styles
//# Safety glass (sglass) and Safety glass door (sgdoor). Unlike other walls they are not drawn in the walls pass: each is a piece
//# (pvAfter, perspective-models.js) put in order with the pieces by its front line, so what stands behind it (the belts, the robot)
//# is drawn first and shows through the tinted glass, and what stands in front of it covers it. A wall behind glass never hides the
//# piece (pvAfter leaves glass out of the walls in front of a piece). People behind it are drawn over it (they are drawn after the
//# pieces) without being cut by it.
// The look, along each face that looks toward the camera: a steel kick plate with a yellow and black caution band (0–KB), the glass
// pane, blue-grey and faint, with a couple of soft reflections per bay, steel posts every PVGB px (and at both ends) the full height,
// a steel top rail, a steel cap over the top. A door: the same frame, two leaves with a darker frame, a keypad by the handle and a
// status light over it (green, or as encLamp(w) says). A broken panel (w.brk, set by bosses/encounters.js) keeps its frame and a
// few jagged shards along it; a cracked one (w.crk: 0..1 and its impact point w.cu, w.ct) shows white cracks spreading from it.
const PVGLS={sglass:1,sgdoor:1},PVGB=48,PVGKB=10,PVGL={tint:'rgba(150,182,206,.17)',edge:'rgba(206,226,240,.30)',refl:'rgba(255,255,255,.10)',post:'#7d848e',rail:'#9aa1ab',kick:'#4a4e56',cap:'#a8aeb8'};
function pvGlass(w){return!!(w&&PVGLS[w.s])}
// the glass walls as pieces for pvAfter: each in view, its footprint and its front line (fy) to sort by; drawn every frame (cheap polygons)
function pvGlassItems(V,c,pr,v0,v1,v2,v3){const L=[];for(const w of V.W){if(!PVGLS[w.s]||w.x0>v2||w.x1<v0||w.y0>v3||w.y1<v1)continue;
 L.push({ck:w,k:'gl',live:1,nph:1,fp:[[w.x0,w.y0,w.x1,w.y1]],fy:w.y1,mx:(w.x0+w.x1)/2,my:(w.y0+w.y1)/2,d:q=>pvGlassDraw(q,w,c,pr)})}return L}
function pvGlassDraw(g,w,c,pr){const H=w.H,poly=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()},a0=g.globalAlpha;
 // the faces that look toward the camera, the far one first
 const F=w.S.filter(s=>!(s.nx<0&&!(c.x<w.x0)||s.nx>0&&!(c.x>w.x1)||s.ny<0&&!(c.y<w.y0)||s.ny>0&&!(c.y>w.y1))).sort((a,b)=>Math.hypot((b.ax+b.bx)/2-c.x,(b.ay+b.by)/2-c.y)-Math.hypot((a.ax+a.bx)/2-c.x,(a.ay+a.by)/2-c.y));
 for(const s of F)pvGlassFace(g,w,s,H,pr,poly);
 // the cap: the top rail seen from above
 {const A=pr(w.x0,w.y0,H),B=pr(w.x1,w.y1,H);g.fillStyle='#2a2c32';g.fillRect(A[0]-.5,A[1]-.5,B[0]-A[0]+1,B[1]-A[1]+1);g.fillStyle=PVGL.cap;g.fillRect(A[0]+.5,A[1]+.5,Math.max(.5,B[0]-A[0]-1),Math.max(.5,B[1]-A[1]-1))}
 g.globalAlpha=a0}
function pvGlassFace(g,w,s,H,pr,poly){const{ax,ay,bx,by}=s,len=Math.hypot(bx-ax,by-ay)||1,L=pvLit(s.nx,s.ny),P=(u,t)=>{const x=ax+(bx-ax)*u,y=ay+(by-ay)*u;return pr(x,y,t)},
 Q=(u0,u1,t0,t1,col)=>poly([P(u0,t0),P(u1,t0),P(u1,t1),P(u0,t1)],col),KB=PVGKB,TR=H-7,end=Math.abs(bx-ax)+Math.abs(by-ay)<10;   // end: a wall's short end (its thickness)
 // where this face sits along the wall in world units (the posts stay put as the camera moves): from the wall's west or north end
 const hz=Math.abs(bx-ax)>=Math.abs(by-ay),w0=hz?Math.min(ax,bx):Math.min(ay,by),dir=hz?Math.sign(bx-ax)||1:Math.sign(by-ay)||1,U=wc=>dir>0?(wc-(hz?ax:ay))/len:((hz?ax:ay)-wc)/len;
 const door=w.s=='sgdoor';
 if(end){Q(0,1,0,H,pvSh(PVGL.post,L));return}
 // the glass, unless broken out
 if(!w.brk){Q(0,1,KB,TR,PVGL.tint);
  // reflections: two soft slanted streaks per bay, where they fall decided by the bay (fixed, so they don't crawl as you walk)
  const b0=Math.floor(w0/PVGB),b1=Math.ceil((w0+len)/PVGB);g.fillStyle=PVGL.refl;
  for(let b=b0;b<b1;b++)for(let k=0;k<2;k++){const h=pvHash(b,k,77),x=b*PVGB+6+h*(PVGB-22),sw=k?3:6;const u0=U(x),u1=U(x+sw),sl=U(x+14)-U(x);
   if(Math.max(u0,u1)<0||Math.min(u0,u1)>1)continue;const c0=v=>Math.max(0,Math.min(1,v));g.beginPath();const p1=P(c0(u0),KB+4),p2=P(c0(u1),KB+4),p3=P(c0(u1+sl),TR-4),p4=P(c0(u0+sl),TR-4);g.moveTo(...p1);g.lineTo(...p2);g.lineTo(...p3);g.lineTo(...p4);g.closePath();g.fill()}
  // a fine light edge along the pane's top
  Q(0,1,TR-1.2,TR,PVGL.edge)}
 else{
  // broken out: jagged shards still in the frame, along the bottom and up the posts
  g.fillStyle='rgba(170,200,222,.42)';for(let k=0;k<9;k++){const h1=pvHash(k,3,91),h2=pvHash(k,5,91),u=k/8,t=k%2?KB:TR,dt=k%2?6+h1*14:-(5+h1*12),du=(.04+h2*.06)*(k%3?1:-1);
   g.beginPath();g.moveTo(...P(Math.max(0,u-.05),t));g.lineTo(...P(Math.min(1,u+.05),t));g.lineTo(...P(Math.max(0,Math.min(1,u+du)),t+dt));g.closePath();g.fill()}
  for(const u of[0,1]){g.beginPath();g.moveTo(...P(u,KB));g.lineTo(...P(u,TR));g.lineTo(...P(u+(u?-.09:.09),TR-14));g.lineTo(...P(u+(u?-.05:.05),KB+18));g.closePath();g.fill()}}
 // cracks spreading from where it was struck (w.crk 0..1, from u w.cu, height w.ct)
 if(w.crk>0&&!w.brk){g.strokeStyle='rgba(240,248,255,'+(.35+.45*w.crk)+')';g.lineWidth=.8;g.beginPath();const cu=w.cu??.5,ct=w.ct??H*.45,n=5+Math.round(5*w.crk);
  for(let i=0;i<n;i++){const a=i/n*6.283+pvHash(i,1,13),r=(10+pvHash(i,2,13)*18)*w.crk;let u=cu,t=ct;g.moveTo(...P(u,t));for(let j=1;j<=3;j++){u=cu+Math.cos(a+(pvHash(i,j,17)-.5)*.6)*r*j/3/len;t=ct+Math.sin(a+(pvHash(i,j,19)-.5)*.6)*r*j/3;t=Math.max(KB,Math.min(TR,t));g.lineTo(...P(Math.max(0,Math.min(1,u)),t))}}
  g.stroke();g.fillStyle='rgba(255,255,255,.7)';const q=P(cu,ct);g.fillRect(q[0]-1,q[1]-1,2,2)}
 // the door: two leaves in a heavier frame, the keypad by the meeting stiles, the status light over the middle
 if(door){const dk=pvSh('#5a6068',L);Q(0,.03,KB,TR,dk);Q(.97,1,KB,TR,dk);Q(.485,.515,KB,TR,dk);Q(.08,.42,KB+26,KB+29,pvSh('#6a7078',L));Q(.58,.92,KB+26,KB+29,pvSh('#6a7078',L));
  const lamp=typeof encLamp=='function'?encLamp(w):'#5fe36a';Q(.44,.56,TR+1.5,H-1.5,lamp);g.globalAlpha*=.35;poly([P(.38,TR-4),P(.62,TR-4),P(.62,H+3),P(.38,H+3)],lamp);g.globalAlpha/=.35;
  const kp=U(hz?(dir>0?w0+len*.62:w0+len*.38):w0+len*.62);if(kp>0&&kp<1){Q(kp-.025,kp+.025,32,42,pvSh('#2a2c32',L));Q(kp-.012,kp+.012,39,41,lamp)}}
 // the caution band along the bottom: steel, yellow and black slanted stripes on it
 Q(0,1,0,KB,pvSh(PVGL.kick,L));{const yl=pvSh('#e0b830',L),st=8;g.fillStyle=yl;for(let x=Math.floor(w0/st)*st-st;x<w0+len+st;x+=st){if(((x/st)|0)%2)continue;const u0=U(x),u1=U(x+st/2),d=U(x+4)-U(x);
  const c0=v=>Math.max(0,Math.min(1,v));if(Math.max(u0,u1,u0+d,u1+d)<0||Math.min(u0,u1,u0+d,u1+d)>1)continue;g.beginPath();g.moveTo(...P(c0(u0),1.5));g.lineTo(...P(c0(u1),1.5));g.lineTo(...P(c0(u1+d),KB-1.5));g.lineTo(...P(c0(u0+d),KB-1.5));g.closePath();g.fill()}}
 // the posts every bay and at both ends, the top rail
 const pc=pvSh(PVGL.post,L),ph=pvSh(PVGL.rail,L*1.1);for(let x=Math.ceil(w0/PVGB)*PVGB;x<=w0+len+.5;x+=PVGB){const u=U(x);if(u<-.01||u>1.01)continue;const d=2.2/len;Q(Math.max(0,u-d),Math.min(1,u+d),0,H,pc);Q(Math.max(0,u-d*.35),Math.min(1,u+d*.1),KB,TR,ph)}
 for(const u of[0,1]){const d=2.6/len;Q(u?1-d:0,u?1:d,0,H,pc)}
 Q(0,1,TR,H,pvSh(PVGL.rail,L));Q(0,1,TR,TR+.8,'rgba(30,32,38,.55)')}
