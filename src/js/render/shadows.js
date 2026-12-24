//# render/shadows.js — every character and enemy casts a shadow on the ground, so the flat sprites look like they're standing up
// Each one's shadow is its own sprite (the frame it's showing now, the gun included), blacked out and laid flat on the ground from
// its feet, away from the light: long and low at sunrise and sunset, short at midday, faint by moonlight. On a map lit only by its
// lamps (no sun or moon: Zombville General, the Stadium), and under a roof on a 2.5D map, it's a short one straight down instead.
// They're drawn in one pass under everybody (drawW, before the zombies and players), so a shadow never falls across a figure; the
// walls of a 2.5D map are drawn later and stand over them. The soft round shadows under their feet stay as they were.
// Drawing a shadow changes nothing in the game: it only reads which frame each one is showing (zFr, pfr, the survivors' svBody).
// Bosses drawn without a sprite, vehicles and mounts (Steve's ship, the Mechanic's bike, the horses, the tank, the fire truck, the
// Life Support 3000) get a plain oval shadow the same way; ghosts and zombies still climbing out of the ground get none.
// CST: for each time of day (world/kit-lighting.js; a map with no lighting counts as day): L how long a shadow is for each pixel of
// height, a how dark. The light comes from the upper left, as on Dave's House (the shadows of its trees and houses); CSU is the
// way the shadows fall, CSD the short straight-down one.
const CST={day:{L:.75,a:.46},sunrise:{L:1.2,a:.46},morning:{L:.95,a:.46},sunset:{L:1.15,a:.44},dusk:{L:1,a:.46},night:{L:.75,a:.42},dark:{L:.3,a:.42,dn:1},cold:{L:.3,a:.42,dn:1}};
const CSU=[.9,.43],CSD=[.18,.98];
// a sheet's black copy (alpha kept), made once
const CSK=new WeakMap();
function csSil(im){let c=CSK.get(im);if(c)return c;if(typeof document=='undefined'||!document.createElement||!im||!im.width)return null;c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');if(!q)return null;
 q.drawImage(im,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#0a0710';q.fillRect(0,0,c.width,c.height);CSK.set(im,c);return c}
// the light now (by the map's lighting), and the light at a spot (under a roof on a 2.5D map: straight down). Walking in or out
// from under a roof, someone's shadow swings round and shortens (or lengthens) over CSF seconds instead of jumping (the owner,
// Dec 2): o._csk goes from 0 (the sun's) to 1 (straight down), and the shadow is mixed between the two
const CSF=.3;
function csNow(){const T=HS&&HS.LT;return CST[T&&T.t]||CST.day}
function csIn(x,y){const V=HS&&HS.PV;if(V&&V.R)for(const r of V.R)if(r.F&&r.F.in(x,y))return 1;return 0}
function csAt(S,x,y,o){if(S.dn)return CST.dark;const t=csIn(x,y);if(!o)return t?CST.dark:S;const now=performance.now()/1000;
 if(o._csk==null||!(now>=o._cst)||now-o._cst>1)o._csk=t;else{const d=(now-o._cst)/CSF;o._csk=o._csk<t?Math.min(t,o._csk+d):Math.max(t,o._csk-d)}o._cst=now;
 const k=o._csk;if(k<=0)return S;if(k>=1)return CST.dark;const D=CST.dark,ux=CSU[0]+(CSD[0]-CSU[0])*k,uy=CSU[1]+(CSD[1]-CSU[1])*k,n=Math.hypot(ux,uy)||1;
 return{L:S.L+(D.L-S.L)*k,a:S.a+(D.a-S.a)*k,u:[ux/n,uy/n]}}
// lay what's drawn next flat on the ground from the feet at (x,fy): up (-y) becomes the shadow's length, across becomes its width
function csOn(S,x,fy){const u=S.u||(S.dn?CSD:CSU),L=S.L;X.translate(x,fy);X.transform(.5*u[1]+.15*u[0],-.5*u[0]+.15*u[1],-L*u[0],-L*u[1],0,0);X.globalAlpha=S.a}
// a plain oval shadow for something w wide and h tall, lifted lift off the ground
function csBlob(S,x,fy,w,h,lift){const u=S.u||(S.dn?CSD:CSU),L=S.L,c=L*(h/2+(lift||0));X.globalAlpha=S.a*(lift>2?Math.max(.4,1-lift/160):1);X.fillStyle='#0a0710';X.beginPath();
 X.ellipse(x+u[0]*c,fy+u[1]*c,Math.max(w*.45,L*h/2),w*.42,Math.atan2(u[1],u[0]),0,7);X.fill()}
// a sprite zombie or boss (zsp's frame)
function csZ(S,z,T){const F=zFr(z,T),SP=F.sil||csSil(F.img||SPR);if(!SP)return;const{f,w,h,fl,by0,sz}=F,up=(z.alt||0)+(z.hv||0);S=csAt(S,z.x,by0,z);
 X.save();csOn(S,z.x,by0);X.scale(fl,1);if(sz>1||F.px)X.imageSmoothingEnabled=false;X.drawImage(SP,f[0],f[1],f[2],f[3],-w/2,-h-up+(F.px?2:0),w,h);X.restore()}
// a player: the body and the gun (drawP's frames; a skin or a camo has the same outline as the plain sprite)
function csP(S){const SP=csSil(PIMG);if(!SP)return;const o=pfr(),Q=o.Q,f=o.f,fl=o.fl,w=o.w,h=o.h,g=Q.gun[P.cur];S=csAt(S,P.x,o.by,P);
 X.save();csOn(S,P.x,o.by);X.scale(fl,1);X.drawImage(SP,f[0],f[1],f[2],f[3],-w/2,-h,w,h);
 if(g){X.translate(-w/2+f[4]/1.6,-h+f[5]/1.6);X.rotate(fl>0?P.a:Math.PI-P.a);X.drawImage(SP,g[0],g[1],g[2],g[3],-g[4]/1.6,-g[5]/1.6,g[2]/1.6,g[3]/1.6)}X.restore()}
// a survivor boss (svDraw's body; on foot, in the air or rolling), or an oval for what he rides or drives
function csSv(S,z){const ci=z.ci,k=SVK*(ci==18?QBK:1),t=performance.now()/1000,h=64*k/1.6,fy=z.y+h*.45;
 if(z.tk){if(z.ci==16&&typeof crIs3=='function'&&crIs3()||z.ci!=16&&tmOn()&&tmModel(z.ci))return;   // the cruiser as a 3D car casts its own shadow (bosses/cruiser-drive.js)
  S=csAt(S,z.x,z.y+20,z);csBlob(S,z.x,z.y+20,120,60,0);return}if(ci==19){S=csAt(S,z.x,z.y+14,z);csBlob(S,z.x,z.y+14,60,70,0);return}
 const lift=(z.alt||0)+(z.lift||0)+(z.fly?34+Math.sin(t*3)*4:0);S=csAt(S,z.x,fy,z);
 if(ci==6&&z.ph==1){csBlob(S,z.x,fy,90,40,lift);return}if(ci==12||ci==14||(ci==8||ci==11)&&z.ph==1){csBlob(S,z.x,fy,ci==14?100:70,h*1.15,0);return}
 const SP=csSil(PIMG);if(!SP)return;const fl=Math.cos(z.fa)<0?-1:1,flying=lift>2&&(ci==7||ci==9);
 X.save();csOn(S,z.x,fy);X.translate(-z.x,-fy);svBody(ci,z.x,fy-lift,fl,z.mvg&&!lift,k,ci==18?qbGa(z):z.fa,{img:SP,a:S.a,gun:!(ci==4&&z.cs)&&!(ci==9&&z.sh>0)&&!(ci==2&&z.rl),rot:flying?fl*(ci==9?.3:.25):0,gi:ci==17?PS[17].mig:ci==18?(z.mg?PS[18].mini:PS[18].ball):null});X.restore()}
// everybody on the screen (drawW, before the zombies and players are drawn)
function csDraw(){if(!X||!X.save)return;const S=csNow(),x0=cam.x-140,y0=cam.y-140,x1=cam.x+W+140,y1=cam.y+H+190,A=X.globalAlpha;
 try{for(const z of zs){const T=ZT[z.t];if(T.gh||z.ri>0&&!z._rd)continue;if(!(T.boss||T.sv)&&!(z.x>x0&&z.x<x1&&z.y>y0&&z.y<y1))continue;
  if(T.sv){csSv(S,z);continue}if(typeof SPR!='undefined'&&SPR.complete&&SPR.naturalWidth&&ZS[z.t]){const k=HS.FT&&ftShClip(z.x,z.y+CMFTY);try{csZ(S,z,T)}finally{if(k)X.restore()}continue}
  const r=T.r||12;csBlob(csAt(S,z.x,z.y+r,z),z.x,z.y+r,r*2,r*2.4,0)}
  if(PIMG.naturalWidth){const V=P;try{for(const p of PL){if(p.dead||p.dn||p.krg||!(p.inv<=0||Math.floor(p.inv*20)%2))continue;P=p;const k=HS.FT&&ftShClip(p.x,p.y+CMFTY);try{csP(S)}finally{if(k)X.restore()}}}finally{P=V}}}
 finally{X.globalAlpha=A}}
