//# world/levels-2.js — LEVELS, second part: people, shots and all loose things on their own height, ledges that hide who stands behind them, marks on the ground, light, aiming (Dec 25, 2026). How to use it: the head of levels.js
// ================= higher ground in front of somebody =================
// Whoever stands at a spot of height z is hidden by higher ground between him and the viewer: all that lies on the way from his feet F to the point the view is seen from, up to the height difference's share of it. hw: how far he reaches to either side
const LVLQ=6;
function lvlHigher(x,F,z,hw){for(let d=6;d<150;d+=12)for(const e of[-hw,0,hw])if(lvlZ(x+e,F+d)>z+12)return 1;return 0}
// puts the outlines of that ground into g's path, as it shows (in the coordinates being drawn in just now); 0: there is none
function lvlLedge(g,x,F,hw,z){const c=LVLV.c,L=HS.LVL,dz=(L.top!=null?L.top:0)-z;if(dz<=12)return 0;const q=LVLQ,t=Math.min(.45,dz/Math.max(120,LVLV.Z-(z-LVLV.zc)))*1.12,ex=x+(c.x-x)*t,ey=F+(c.y-F)*t,x0=Math.min(x,ex)-hw,x1=Math.max(x,ex)+hw,y0=F,y1=Math.max(F+q,ey+q);if(c.y<=F)return 0;let n=0;
 for(let y=Math.floor(y0/q)*q;y<y1;y+=q){if(y+q*.5<y0)continue;let a=null,h=0;for(let u=Math.floor(x0/q)*q;u<=x1+q;u+=q){const v=u<=x1?L.z(u+q/2,y+q/2):-1e9,on=v>z+12;if(on&&a!=null&&Math.abs(v-h)<.5)continue;if(a!=null){lvlRect(g,a,y,u-a,q,h);n++;a=null}if(on){a=u;h=v}}}return n}
function lvlRect(g,x,y,w,h,z){const s=lvlS(z)/LVLV.k,c=LVLV.c;g.rect(c.x+(x-c.x)*s,c.y+(y-c.y)*s,w*s,h*s)}
// cut the picture so that what stands at (x, feet F, height z) does not show through the ledges in front of him (big: something large, or a player, whose picture reaches far; the smaller the piece that is cut, the quicker). True: g was saved and must be restored
function lvlHide(g,x,F,hw,z,big){if(!lvlHigher(x,F,z,Math.min(hw,18)))return false;const s=lvlS(z)/LVLV.k,c=LVLV.c,px=c.x+(x-c.x)*s,py=c.y+(F-c.y)*s;g.save();g.beginPath();const m=big?700:hw*s+90,t=big?900:230;g.rect(px-m,py-t,m*2,t+(big?600:90));if(!lvlLedge(g,x,F,hw,z)){g.restore();return false}g.clip('evenodd');return true}
// the same for a piece's picture, which is drawn on its own level already
{const p0=pvCache;pvCache=function(ck,g){if(!lvlPl()||!ck||!ck._lvh||g!==X)return p0.apply(this,arguments);const k=lvlHide(g,ck.mx!=null?ck.mx:ck.x+ck.w/2,(ck.fy!=null&&Math.abs(ck.fy)<1e8?ck.fy:ck.y+ck.h),(ck.w||60)/2+30,ck._lvz,1);try{return p0.apply(this,arguments)}finally{if(k)g.restore()}}}

// ================= everything loose =================
// While the world is drawn, what is at another height than the viewer is moved to where it shows, and back again afterwards
const lvlLists=()=>[[bs,1],[ep,1],[pt,0],[rg,0],[sk,0],[pd,0],[fr,0],[DR,0],[FT,0],[typeof CK!='undefined'&&CK,0],[typeof CKS!='undefined'&&CKS,0],[typeof BBX!='undefined'&&BBX,0],[typeof BCP!='undefined'&&BCP,0],[typeof BCB!='undefined'&&BCB,1],[typeof LSH!='undefined'&&LSH,1],[typeof GRN!='undefined'&&GRN,0],[typeof RKS!='undefined'&&RKS,0],[typeof ZHL!='undefined'&&ZHL,0],[typeof ZLDEAD!='undefined'&&ZLDEAD.L,0],[typeof ZLBLOOD!='undefined'&&ZLBLOOD.S,0],[typeof ZLBLOOD!='undefined'&&ZLBLOOD.D,0],[zs,2],[PL,2]].concat(LVLXL.map(f=>f()));
const LVLXL=[];   // further lists of loose things, by other modules: () => [list, 0 lies on the ground | 1 flies | 2 stands]
function lvlMove(){const U=[],c=LVLV.c,zc=LVLV.zc,n=lvlT();for(const[L,k]of lvlLists()){if(!L||!L.length)continue;for(const o of L){if(!o||typeof o.x!='number')continue;let z=k==2?lvlZF(o):o.lvz!=null?o.lvz:lvlZ(o.x,o.y);
   // (somebody who leaves the ground's height at once, a leap or a throw over an edge: he comes down to it; a shot starts at the height of whoever fires it and follows the ground below it)
   if(k==2){const d=o._lz==null?0:z-o._lz,dt=Math.max(0,Math.min(.1,n-(o._lzt||n)));o._lzt=n;o._lz=o._lz==null||Math.abs(d)<17||Math.abs(d)>500||!dt&&!d?z:o._lz+d*(1-Math.exp(-dt/.09));z=o._lz;o._lhid=lvlHigher(o.x,o.y+16,z,8)}
   else if(k==1){const w=o.o;if(o._lz==null)o._lz=w&&w._lz!=null?w._lz:z;else{const dt=Math.max(0,Math.min(.1,n-(o._lzt||n)));o._lz+=(z-o._lz)*(1-Math.exp(-dt/.1))}o._lzt=n;z=o._lz}
   if(Math.abs(z-zc)<.4)continue;const s=lvlS(z);U.push(o,o.x,o.y);if(k==2)o._lq=[o.x,o.y,z];o.x=c.x+(o.x-c.x)*s;o.y=c.y+(o.y-c.y)*s}}return U}
const lvlBack=U=>{for(let i=0;i<U.length;i+=3){const o=U[i];o.x=U[i+1];o.y=U[i+2];if(o._lq)o._lq=null}};
// f with the things of a list (benches, effects) where they show
function lvlWith(L,f){const U=[],c=LVLV.c;for(const o of L||[]){if(!o||typeof o.x!='number')continue;const z=o.lvz!=null?o.lvz:o._lvz!=null?o._lvz:(o._lvz=lvlZ(o.x+(o.w?o.w/2:0),o.y+(o.h?o.h/2:0)));if(Math.abs(z-LVLV.zc)<.4)continue;const s=lvlS(z);U.push(o,o.x,o.y);o.x=c.x+(o.x-c.x)*s;o.y=c.y+(o.y-c.y)*s}try{return f()}finally{lvlBack(U)}}
{const d0=drawW;drawW=function(){if(!lvlPl()||!P||mode=='menu'||mode=='lobby'){if(lvlOn())LVLV.zc=0;return d0.apply(this,arguments)}let U=[];try{lvlLook();const Z=tutZ(),W0=W,H0=H;W=W/Z;H=H/Z;try{camSet(camT(P));lvlEye()}finally{W=W0;H=H0}P._lvv={zc:LVLV.zc,x:LVLV.c.x,y:LVLV.c.y,Z:LVLV.Z};U=lvlMove()}catch(e){lvlSay('move',e)}try{return d0.apply(this,arguments)}finally{lvlBack(U)}};for(const k in d0)drawW[k]=d0[k];drawW.base=d0.base||d0}
{const a0=cmFxAnim;cmFxAnim=function(){const C=lvlPl()&&HS.CX;return C?lvlWith((C.A||[]).map(i=>i.o),()=>a0.apply(this,arguments)):a0.apply(this,arguments)}}
{const t0=cmFxTop;cmFxTop=function(){const C=lvlPl()&&HS.CX;return C?lvlWith((C.T||[]).concat(C.O||[]).map(i=>i.o),()=>t0.apply(this,arguments)):t0.apply(this,arguments)}}
{const t0=bnTop;bnTop=function(){return lvlPl()&&BN.length?lvlWith(BN,()=>t0.apply(this,arguments)):t0.apply(this,arguments)}}
// (the shadow of somebody who stands behind a ledge would lie on the ledge)
{const c0=csDraw;csDraw=function(){if(!lvlPl())return c0.apply(this,arguments);const Z=zs,L=PL;zs=zs.filter(z=>!z._lhid);PL=PL.filter(p=>!p._lhid);try{return c0.apply(this,arguments)}finally{zs=Z;PL=L}}}
// ================= people =================
// o on his own height, cut by the ledges in front of him; the pieces of his level hide him as everywhere (HS.PV is that level's)
function lvlPerson(o,f){const q=o._lq,x=q?q[0]:o.x,y=q?q[1]:o.y,z=q?q[2]:o._lz!=null?o._lz:lvlZF(o),X_=o.x,Y_=o.y,T=o.t!=null&&o.hp!=null&&o.pi==null?ZT[o.t]:null,hw=T&&(T.boss||T.sv||o.mbo||T.r>16)?90:26,V0=HS.PV,G=lvlGroupAt(z);const k=lvlHide(X,x,y+16,hw,z,!T||hw>26);try{o.x=x;o.y=y;o._lq=null;if(G)HS.PV=G.V;return lvlAt(z,f)}finally{HS.PV=V0;o.x=X_;o.y=Y_;o._lq=q;if(k)X.restore()}}
let LVLHK=0;
// wrapped once the first frame's pieces are drawn: by then every other module, and the 2.5D view itself (PVZW), has put its own hands on these
function lvlHook(){if(LVLHK||!PVZW)return;LVLHK=1;const own=z=>lvlPl()&&!z._rd&&!z.lvraw;
 {const z0=zDr;zDr=function(z){return own(z)?lvlPerson(z,()=>z0(z)):z0.apply(this,arguments)}}
 {const p0=drawP;drawP=function(){return lvlPl()&&P?lvlPerson(P,()=>p0()):p0.apply(this,arguments)}}
 {const p1=drawDown;drawDown=function(){return lvlPl()&&P?lvlPerson(P,()=>p1()):p1.apply(this,arguments)}}
 // what bosses, benches and other modules put among the pieces: each on its own level; one with a height between two levels is drawn there
 const mine=(L,k)=>{const q=LVLV.g;if(!q||!L||!L.length)return L||[];const out=[];for(const it of L){let z=it.lvz!=null?it.lvz:it.z!=null&&typeof it.z=='number'?it.z:null;if(z==null){const o=it.ck;z=o&&o._lvz!=null?o._lvz:lvlZ(it.mx,(it.fy!=null&&Math.abs(it.fy)<1e8?it.fy:it.my)-4);if(o&&k&&o._lvz==null)o._lvz=z}
    const G=HS.LVL.G;let g=G[0];for(const e of G)if(e.z<=z+1.5)g=e;if(g!==q)continue;if(Math.abs(g.z-z)>1.5){const d=it.d;it.live=1;it.d=c=>lvlAt(z,()=>d(c),c)}out.push(it)}return out};
 {const i0=encItems;encItems=function(){const L=i0.apply(this,arguments);return lvlPl()?mine(L,0):L}}
 {const b0=pvBenchItems;pvBenchItems=function(){const L=b0.apply(this,arguments);return lvlPl()?mine(L,1):L}}}

// ================= marks on the ground =================
// fn draws on flat ground round (x, y), at most r px from it; it shows on every height it touches, cut to the ground that lies at that height
function lvlLay(x,y,r,fn,g){g=g||X;if(!lvlPl())return fn();const q=8,B=new Map(),L=HS.LVL;for(let v=Math.floor((y-r)/q)*q;v<y+r;v+=q){let a=null,h=0;for(let u=Math.floor((x-r)/q)*q;u<x+r+q*2;u+=q){const z=u<x+r+q?Math.round(L.z(u+q/2,v+q/2)):1e9;if(a!=null&&z===h)continue;if(a!=null){if(!B.has(h))B.set(h,[]);B.get(h).push([a,v,u-a,q])}a=u;h=z;if(z===1e9)break}}
 for(const[z,R]of[...B].sort((a,b)=>a[0]-b[0]))lvlAt(z,()=>{if(B.size>1){g.save();g.beginPath();for(const b of R)g.rect(b[0],b[1],b[2],b[3]);g.clip()}try{fn()}finally{if(B.size>1)g.restore()}},g)}

// ================= light =================
// The lights are not baked into one picture here (it would lie flat): each is put where its level shows it
{const c0=cmLtCache;cmLtCache=function(){return lvlPl()?null:c0.apply(this,arguments)}}
{const l0=lowLights;lowLights=function(S){l0.apply(this,arguments);if(!lvlPl())return;lvlEye();const c=LVLV.c;for(let i=0;i<S.length;i++){const q=S[i];if(!q||typeof q.x!='number'||q.lvd)continue;const z=q.lvz!=null?q.lvz:lvlZ(q.x,q.y);if(Math.abs(z-LVLV.zc)<.4)continue;const s=lvlS(z),x=c.x+(q.x-c.x)*s,y=c.y+(q.y-c.y)*s;S[i]=Object.assign({},q,{x,y,r:q.r*s,vis:0,rect:q.rect?[c.x+(q.rect[0]-c.x)*s,c.y+(q.rect[1]-c.y)*s,q.rect[2]*s,q.rect[3]*s]:q.rect})}}}

// ================= aiming =================
// the ground that shows at a spot of the picture (x, y in the world's coordinates, as msWorld gives them): from the highest level down, the first ground the line of sight meets. v: whose picture ({zc, x, y, Z}); null: it is on the viewer's own level
function lvlUnder(x,y,v){const L=HS.LVL,top=L.top!=null?L.top:0,bot=L.bot!=null?L.bot:Math.min(...L.planes.map(p=>p.z));for(let z=top;z>=bot-1;z-=4){const s=v.Z/(v.Z-(z-v.zc)),u=v.x+(x-v.x)/s,w=v.y+(y-v.y)/s,h=lvlZ(u,w);if(h>=z-2)return Math.abs(h-v.zc)<2?null:[u,w,h]}return null}
{const i0=inp;inp=function(p){const r=i0.apply(this,arguments);if(!lvlPl()||!p||!p._lvv)return r;try{if((p.inp=='km'||p.inp=='any')&&!R&&(mouse.d||MSE.on)){const m=msWorld(p),t=lvlUnder(m.x,m.y,p._lvv);if(t)p.a=Math.atan2(t[1]-p.y,t[0]-p.x)}
  // (a stick or a thumb points at what is seen: somebody on another level, right where it points, is where he shows, not where he stands)
  else if(r.fire&&p.a!=null){const v=p._lvv,ux=Math.cos(p.a),uy=Math.sin(p.a);let b=null,bd=.07;for(const z of zs){if(!(z.hp>0)||Math.abs((z._lz||0)-v.zc)<14)continue;const s=v.Z/(v.Z-((z._lz||0)-v.zc)),dx=v.x+(z.x-v.x)*s-p.x,dy=v.y+(z.y-v.y)*s-p.y,l=Math.hypot(dx,dy);if(l<40||l>760)continue;const e=Math.abs(Math.atan2(ux*dy-uy*dx,ux*dx+uy*dy));if(e<bd){bd=e;b=z}}if(b)p.a=Math.atan2(b.y-p.y,b.x-p.x)}}catch(e){lvlSay('aim',e)}return r}}
