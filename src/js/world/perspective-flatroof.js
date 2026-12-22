//# world/perspective-flatroof.js — flat roofs in the 2.5D view (the School, Dec 12): a roof feature with v 'flat' is a flat membrane roof
//# at its eave height (o.h, else PVH) with a parapet round it, its rooftop units on it (o.u, else none), and, with o.open on, an open
//# canopy instead (a slab o.fd deep on posts or pillars, its front fascia with a name, o.logo) that lifts for anyone under it, zombies
//# too. Both fade as the hip roofs do (pvFade), by how far the nearest player is from their footprint.
// Options (all optional): h eave height; pi how far in from the feature's box the walls' outer faces are (the roof and its parapet sit
// on them); ph parapet height (10; an open canopy 3); mc membrane colour. Its rooftop units are Rooftop unit features (rtu) inside its
// box, each with its kind (k): ahu air handler and sky skylight fill their box; ac condenser, fan exhaust fan, vent vent pipe and hatch
// roof hatch stand in its middle; duct and pipe (conduit) run along its long side.
// open 1: a canopy; fd its fascia depth (14); logo the words on its front (south) fascia; lc the fascia's colour, tc the words'.
// ma (a canopy): how much of it still shows while someone stands under it (0: it lifts away whole, as the School's; up to .6).
// rs 'seam': a standing-seam metal roof instead of the membrane's sheets (ribs, laps, a ridge cap).

// the roof as pvRoof hands it on (f the feature, F its footprint, HE its eave height)
function pvFlatRoof(f,F,HE){const o=f.o||{},pi=cl(+o.pi||0,0,40),x0=F.x0+pi,y0=F.y0+pi,x1=F.x1-pi,y1=F.y1-pi,op=!!+o.open;
 return{f,F,faces:[],E:[],HP:[],nv:false,flat:1,op,he:HE,a:1,box:[x0,y0,x1,y1],fd:op?cl(+o.fd||14,4,40):0,ph:o.ph!=null&&o.ph!==''?cl(+o.ph,0,30):op?3:10,
  bb:[x0-40,y0-40,x1+40,y1+40],col:pvOpt(PVRC,o.c,2),sid:pvOpt(PVSD,o.s,2),trim:pvOpt(PVSD,o.s,3),bk:o.s=='brick',rb:o.s=='metal',tex:null,M:null,pitch:0,ma:op?cl(+o.ma||0,0,.6):0}}

// the membrane seen from above, painted once: seams, patches, drains, the rooftop units' shadows (east, the low western sun)
function pvFlatTex(r){if(r.tex)return r.tex;const[x0,y0,x1,y1]=r.box,w=Math.round(x1-x0),h=Math.round(y1-y0),o=r.f.o||{},mc=/^#[0-9a-f]{6}$/i.test(o.mc||'')?o.mc:'#a9a69c';
 r.tex=pvvMk(w,h,(q)=>{const H=(i,k)=>pvHash(i,k,31),R_=(c,x,y,a,b)=>{q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
  R_(mc,0,0,w,h);
  // sheets 48 px wide, run east-west: a seam along each, a lighter lap line under it
  if(o.rs=='seam'){
   // rs 'seam' (the Warehouse, Dec 13): a standing-seam metal roof: ribs every 12 px running north-south, the sheets' laps every
   // 110 px, a ridge cap along the middle (the far side a shade darker)
   R_(pvSh(mc,.94),0,0,w,Math.round(h/2));for(let x=6;x<w;x+=12){R_(pvSh(mc,1.16),x,0,1,h);R_(pvSh(mc,.8),x+1,0,1,h)}
   for(let y=110;y<h;y+=110)if(Math.abs(y-h/2)>30)R_(pvSh(mc,.84),0,y,w,1);
   R_(pvSh(mc,.78),0,Math.round(h/2)-4,w,1);R_(pvSh(mc,1.2),0,Math.round(h/2)-3,w,6);R_(pvSh(mc,.78),0,Math.round(h/2)+3,w,1);
  }else
  for(let y=48;y<h;y+=48){R_(pvSh(mc,.9),0,y,w,1);R_(pvSh(mc,1.06),0,y+1,w,1)}
  // weathering: darker and lighter patches, a few stains where water stands
  for(let i=0;i<w*h/6000;i++){const x=H(i,1)*w,y=Math.round(H(i,2)*h/48)*48+2,a=24+H(i,3)*60,b=44,v=H(i,5);R_(v<.5?'rgba(40,36,30,.05)':'rgba(255,250,235,.05)',x,y,a,b)}
  for(let i=0;i<w*h/60000;i++){const x=H(i,6)*w,y=H(i,7)*h;q.fillStyle='rgba(60,56,48,.07)';q.beginPath();q.ellipse(x,y,14+H(i,8)*30,8+H(i,9)*16,0,0,Math.PI*2);q.fill()}
  for(let i=0;i<w*h/90;i++){const x=H(i,10)*w,y=H(i,11)*h;R_(H(i,12)<.5?pvSh(mc,.86):pvSh(mc,1.1),x,y,1,1)}
  // dirt along the parapet's foot, and drains every few hundred pixels along its inside
  R_('rgba(40,34,28,.16)',0,0,w,4);R_('rgba(40,34,28,.16)',0,h-4,w,4);R_('rgba(40,34,28,.16)',0,0,4,h);R_('rgba(40,34,28,.16)',w-4,0,4,h);
  for(let x=160;x<w-60;x+=320)for(const y of[14,h-14]){q.fillStyle='#4a4840';q.beginPath();q.arc(x,y,4,0,Math.PI*2);q.fill();q.fillStyle='#2a2824';q.beginPath();q.arc(x,y,2.4,0,Math.PI*2);q.fill()}
  // the units' shadows and the walkway pads to them
  for(const u of pvFlatUnits(r)){const[k,ux,uy]=u,s=pvFlatSz(u),sx=PVSK[0]*s[2]*.9,sy=PVSK[1]*s[2]*.9,ax=ux-x0-s[0]/2,ay=uy-y0-s[1]/2;
   if(k=='duct'||k=='pipe'){const bx=u[3]-x0,by=u[4]-y0,t=k=='duct'?10:3;q.strokeStyle='rgba(30,24,20,.22)';q.lineWidth=t;q.beginPath();q.moveTo(ux-x0+sx,uy-y0+sy);q.lineTo(bx+sx,by+sy);q.stroke();continue}
   if(k=='ahu'||k=='ac')for(let i=0;i<3;i++)R_('#8e8b82',ax+s[0]/2-6,ay+s[1]+6+i*12,12,8);
   q.fillStyle='rgba(30,24,20,.28)';q.fillRect(ax+sx*.3,ay+sy*.3,s[0]+sx*.7,s[1]+Math.abs(sy)*.7);q.fillStyle='rgba(30,24,20,.16)';q.fillRect(ax+sx,ay+sy,s[0],s[1])}});
 return r.tex}
// a unit's [w, d, height]
function pvFlatSz(u){const k=u[0];return k=='ahu'?[+u[3]||90,+u[4]||50,28]:k=='ac'?[30,30,19]:k=='fan'?[24,24,14]:k=='vent'?[6,6,13]:k=='sky'?[+u[3]||40,+u[4]||60,8]:k=='hatch'?[26,26,9]:[0,0,12]}
// the units on a roof: its Rooftop unit boxes (feature 'rtu', in its box), each as [kind, x, y, w, d] (a duct or conduit: [kind, x, y, x2, y2]
// along the box's long side); made once
function pvFlatUnits(r){if(r.U)return r.U;const U=[];for(const f of r.RT||[]){const k=String((f.o&&f.o.k)||'ac'),cx=f.x+f.w/2,cy=f.y+f.h/2;
 if(k=='duct'||k=='pipe')U.push(f.w>=f.h?[k,f.x,cy,f.x+f.w,cy]:[k,cx,f.y,cx,f.y+f.h]);else U.push([k,cx,cy,Math.max(8,f.w),Math.max(8,f.h)])}return r.U=U}

// the rooftop units (and an open canopy's slab) as one model, made once
function pvFlatModel(r){if(r.M)return r.M;const[x0,y0,x1,y1]=r.box,cx=(x0+x1)/2,cy=(y0+y1)/2,K=pvpKit({x:cx,y:cy,a:0},0),he=r.he,S=(x)=>x-cx,T=(y)=>y-cy,o=r.f.o||{};
 const MT='#bdb9ad',MD='#8e8b82',DK='#3a3d46',GY='#9aa0aa',RIM='#6a6e78';
 if(r.op){const lc=/^#[0-9a-f]{6}$/i.test(o.lc||'')?o.lc:'#e6dcc4',tc=/^#[0-9a-f]{6}$/i.test(o.tc||'')?o.tc:'#7a2828',fd=r.fd,W_=Math.round(x1-x0);
  const front=pvvMk(W_,fd,(q,w,h)=>{q.fillStyle=lc;q.fillRect(0,0,w,h);q.fillStyle=pvSh(lc,.8);q.fillRect(0,h-2,w,2);q.fillStyle=pvSh(lc,1.08);q.fillRect(0,0,w,1);
   const t=String(o.logo||'').toUpperCase().slice(0,30);if(!t)return;const k=h>=14?2:1,tw=typeof spPix=='function'?t.length*4*k-k:0,yy=Math.round((h-5*k)/2);
   if(typeof spPix=='function'){spPix(q,t,w/2,yy,tc,k,'c');
    // a round crest at each end of the words, a Z on it
    for(const sx of[w/2-tw/2-12,w/2+tw/2+12]){q.fillStyle=pvSh(tc,.8);q.beginPath();q.arc(sx,h/2,h/2-1,0,Math.PI*2);q.fill();q.fillStyle=tc;q.beginPath();q.arc(sx,h/2,h/2-2,0,Math.PI*2);q.fill();spPix(q,'Z',sx+.5,Math.round(h/2-2.5),'#f0e0b0',1,'c')}}});
  const side=pvvMk(64,fd,(q,w,h)=>{q.fillStyle=lc;q.fillRect(0,0,w,h);q.fillStyle=pvSh(lc,.8);q.fillRect(0,h-2,w,2);q.fillStyle=pvSh(lc,1.08);q.fillRect(0,0,w,1)});
  const D_=Math.round(y1-y0),mc=/^#[0-9a-f]{6}$/i.test(o.mc||'')?o.mc:'#a9a69c',top=pvvMk(W_,D_,(q,w,h)=>{q.fillStyle=mc;q.fillRect(0,0,w,h);q.fillStyle=pvSh(mc,.9);for(let y=24;y<h;y+=24)q.fillRect(0,y,w,1);
   q.fillStyle='rgba(40,34,28,.12)';q.fillRect(4,4,w-8,3);q.fillStyle=pvSh(lc,.95);q.fillRect(0,0,w,4);q.fillRect(0,h-4,w,4);q.fillRect(0,0,4,h);q.fillRect(w-4,0,4,h);
   for(let i=0;i<w*h/50;i++){const a=pvHash(i,3,17),b=pvHash(i,4,17);q.fillStyle=pvHash(i,5,17)<.5?pvSh(mc,.88):pvSh(mc,1.08);q.fillRect(a*w,b*h,1,1)}});
  K.box(S(x0),S(x1),T(y0),T(y1),he-fd,he,mc,lc,{top,pt:front,nt:side,end:side});
  // a low lip round the top
  const ph=r.ph,cp=pvSh(lc,.92);if(ph>0)for(const[a,b,c,d]of[[x0,x1,y0,y0+3],[x0,x1,y1-3,y1],[x0,x0+3,y0,y1],[x1-3,x1,y0,y1]])K.box(S(a),S(b),T(c),T(d),he,he+ph,cp,cp)}
 // each unit in its own layers (its body, then what sits on it), in turn, so a body's top never covers its own fans
 for(const u of pvFlatUnits(r)){const[k,ux,uy]=u,s=S(ux),t=T(uy),[w,d,hh]=pvFlatSz(u);K.layer();
  if(k=='ahu'){K.box(s-w/2-2,s+w/2+2,t-d/2-2,t+d/2+2,he,he+3,MD,MD).box(s-w/2,s+w/2,t-d/2,t+d/2,he+3,he+hh,MT,MT).layer();
   for(const fx of[-w/4,w/4]){const p=pvpKit({x:ux+fx,y:uy,a:0},0);p.cyl(d*.3,he+hh,he+hh+1.5,DK,RIM,14);p.disc(d*.18,he+hh+1.6,'#24262c',10);K.F.push(...p.F)}
   for(let i=-2;i<=2;i++)K.box(s-w/2+w*(i+2.5)/5-.6,s-w/2+w*(i+2.5)/5+.6,t+d/2,t+d/2+.4,he+6,he+hh-3,MD,MD)}
  else if(k=='ac'){K.box(s-15,s+15,t-15,t+15,he,he+2,MD,MD).box(s-14,s+14,t-14,t+14,he+2,he+hh,'#cfcfc7','#c4c4bc').layer();const p=pvpKit({x:ux,y:uy,a:0},0);p.cyl(10,he+hh,he+hh+1,DK,RIM,14);K.F.push(...p.F);
   K.rod([s-10,t,he+hh+1.2],[s+10,t,he+hh+1.2],.8,GY).rod([s,t-10,he+hh+1.2],[s,t+10,he+hh+1.2],.8,GY)}
  else if(k=='fan'){K.box(s-12,s+12,t-12,t+12,he,he+4,MD,MD).layer();const p=pvpKit({x:ux,y:uy,a:0},0);p.cyl(6,he+4,he+10,GY,'#7a808a',10).cyl(12,he+10,he+13,'#a8aeb6','#8a9098',14).disc(5,he+13.2,'#6a7078',10);K.F.push(...p.F)}
  else if(k=='vent'){const p=pvpKit({x:ux,y:uy,a:0},0);p.cyl(2.6,he,he+11,'#3a3d46','#4a4e58',8).cyl(3.6,he+11,he+13,'#2a2c32','#3a3d46',8);K.F.push(...p.F)}
  else if(k=='sky'){K.box(s-w/2,s+w/2,t-d/2,t+d/2,he,he+5,'#8a8f96','#8a8f96').layer().box(s-w/2+3,s+w/2-3,t-d/2+3,t+d/2-3,he+5,he+8,'#7eaec4','#6a96ac');
   K.rod([s-w/2+6,t-d/2+6,he+8.2],[s-w/2+6+Math.min(w,d)*.3,t-d/2+6,he+8.2],1.2,'#d8f0f8')}
  else if(k=='hatch'){K.box(s-13,s+13,t-13,t+13,he,he+7,'#8a8f96','#7a808a').layer().box(s-12,s+12,t-12,t+12,he+7,he+9,'#a2a8b0','#8a9098')}
  else if(k=='duct'||k=='pipe'){const a=[s,t,he+(k=='duct'?8:3)],b=[S(u[3]),T(u[4]),he+(k=='duct'?8:3)];K.rod(a,b,k=='duct'?10:2.4,k=='duct'?'#a8aeb6':'#6a6e78')}}
 r.M=K.done(he+30);return r.M}

// drawn each frame by pvFrame with the roof's alpha set: the membrane at the eave height, the parapet (its far sides' insides first, the
// near sides' outsides last, over the units), the units; an open canopy is its model alone
function pvFlatDraw(g,r,c,Z,sc,pr){const[x0,y0,x1,y1]=r.box,he=r.he,M=pvFlatModel(r),sm=g.imageSmoothingEnabled;
 if(r.op){M.draw(g,c,Z,pr);return}
 const tx=pvFlatTex(r),s_=sc(he);g.imageSmoothingEnabled=false;g.save();g.transform(s_,0,0,s_,c.x*(1-s_),c.y*(1-s_));g.drawImage(tx,x0,y0,x1-x0,y1-y0);g.restore();g.imageSmoothingEnabled=sm;
 const ph=r.ph,th=6,wl=r.sid,trim=r.trim,poly=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
 // a face of the parapet from (ax, ay) to (bx, by), lit as a wall facing (nx, ny); brick courses on the outside of a brick roof
 // (its inside: pvSh of pvSh's rgb() came out black, a black bar along every flat roof's far edge; right on maps with collision at the feet)
 const face=(ax,ay,bx,by,nx,ny,out)=>{const L=pvLit(nx,ny),col=out?wl:HS&&HS.FT?pcSh(wl,.94):pvSh(wl,.94);poly([pr(ax,ay,he),pr(bx,by,he),pr(bx,by,he+ph),pr(ax,ay,he+ph)],pvSh(col,L));
  if(out&&r.bk&&ph>5){g.strokeStyle='rgba(226,212,196,.26)';g.lineWidth=.8;g.beginPath();const A=pr(ax,ay,he+ph/2),B=pr(bx,by,he+ph/2);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}},
  cap=(ax,ay,bx,by)=>poly([pr(ax,ay,he+ph),pr(bx,ay,he+ph),pr(bx,by,he+ph),pr(ax,by,he+ph)],pvSh(trim,1));
 if(ph>0){
  // the four sides: n, s, w, e — each [its outer face, its inner face, its top]
  const SD=[{o:[x0,y0,x1,y0,0,-1],i:[x0,y0+th,x1,y0+th,0,1],c:[x0,y0,x1,y0+th],near:c.y<y0,far:c.y>y0+th},
   {o:[x0,y1,x1,y1,0,1],i:[x0,y1-th,x1,y1-th,0,-1],c:[x0,y1-th,x1,y1],near:c.y>y1,far:c.y<y1-th},
   {o:[x0,y0,x0,y1,-1,0],i:[x0+th,y0,x0+th,y1,1,0],c:[x0,y0,x0+th,y1],near:c.x<x0,far:c.x>x0+th},
   {o:[x1,y0,x1,y1,1,0],i:[x1-th,y0,x1-th,y1,-1,0],c:[x1-th,y0,x1,y1],near:c.x>x1,far:c.x<x1-th}];
  for(const s of SD)if(s.far){face(...s.i,0);cap(...s.c)}
  M.draw(g,c,Z,pr);
  for(const s of SD)if(s.near){face(...s.o,1);cap(...s.c)}else if(!s.far)cap(...s.c)}
 else M.draw(g,c,Z,pr)}
