//# world/levels-rect.js — LEVELS from rectangles: a pit or a hill cut in straight steps, written as two short tables, turned into what world/levels.js asks a map for (Dec 25, 2026; first used by Overtime Quarry)
//# USE. const T=lvlTerr(W, H, levels, ramps): levels [[id, x, y, width, depth, height, kind]…], kind 'bench' or 'floor' (one stands on it), 'ledge' (a step in a wall: solid, seen only), 'hill' (higher than the map's own ground, solid, stops shots);
//#   ramps [[id, x, y, width, depth, way down n e s w, height at its top, at its foot, made as]…]. A later kind lies over an earlier one (hill, bench, floor, ledge, ramp). Then LVLMAP['builtin-x']=d=>lvlTerrSpec(T, {…painters}):
//#   face(g, cut)       paints one straight cut that looks at the viewer; cut: v 1 runs north-south at x=p, 0 east-west at y=p; q0..q1 from where to where along it; zt, zf: heights [at q0, at q1] of its top and its foot; n which way it looks (1 east or south); hi, lo: the areas above and below
//#   step(a, i, n)      how a slope is laid: null (the painted ground in strips), or {n: how many steps, live(g, a, z, r): drawn every frame instead of the painted ground}
//#   riser(g, a, r, z1, z0, P, nn)   the front of a step of a slope (P: its line); over(g, i), under(g), minis(q, sx, sy): as in levels.js
//# T.E are all the cuts, T.A the areas; lvlTerrZ(T, x, y) the height of a spot; lvlTerrRuns(T, test) the fields that pass a test, as few boxes as it takes.
const LVLTB={up:8,lo:15},LVLTK={hill:1,bench:2,floor:3,ledge:4,ramp:5};   // how far the edge of a cut is solid: on the upper ground, on the lower
function lvlTerr(W_,H_,LV,RP){const A=[];for(const[id,x,y,w,h,z,s]of LV)A.push({id,x,y,w,h,z,s,rk:LVLTK[s]||2,lo:z,hi:z});for(const[id,x,y,w,h,d,h0,h1,k]of RP||[])A.push({id,x,y,w,h,ramp:1,d,h0,h1,k,s:'ramp',rk:5,lo:Math.min(h0,h1),hi:Math.max(h0,h1)});
 A.sort((p,q)=>p.rk-q.rk||Math.abs(p.hi)-Math.abs(q.hi)||p.x-q.x||p.y-q.y);const U=(k,l,m)=>[...new Set([0,m,...A.flatMap(a=>[a[k],a[k]+a[l]])])].filter(v=>v>=0&&v<=m).sort((p,q)=>p-q),X=U('x','w',W_),Y=U('y','h',H_),nx=X.length-1,ny=Y.length-1,G=new Int16Array(nx*ny).fill(-1);
 A.forEach((a,i)=>{a.i=i;for(let j=0;j<ny;j++){const y=(Y[j]+Y[j+1])/2;if(y<a.y||y>a.y+a.h)continue;for(let k=0;k<nx;k++){const x=(X[k]+X[k+1])/2;if(x>a.x&&x<a.x+a.w)G[j*nx+k]=i}}});
 const T={A,X,Y,nx,ny,G,W:W_,H:H_};T.z=[...new Set([0,...A.filter(a=>a.rk<4).map(a=>a.z)])].sort((p,q)=>p-q);T.E=lvlTerrCuts(T);return T}
function lvlTerrZa(a,x,y){if(!a)return 0;if(!a.ramp)return a.z;const u=a.d=='e'?(x-a.x)/a.w:a.d=='w'?(a.x+a.w-x)/a.w:a.d=='s'?(y-a.y)/a.h:(a.y+a.h-y)/a.h;return a.h0+(a.h1-a.h0)*(u<0?0:u>1?1:u)}
const lvlTerrBi=(L,v)=>{let a=0,b=L.length-2;while(a<b){const m=(a+b+1)>>1;if(L[m]<=v)a=m;else b=m-1}return a};
function lvlTerrAt(T,x,y){if(!(x>=0)||!(y>=0)||x>=T.W||y>=T.H)return null;const i=T.G[lvlTerrBi(T.Y,y)*T.nx+lvlTerrBi(T.X,x)];return i<0?null:T.A[i]}
const lvlTerrZ=(T,x,y)=>lvlTerrZa(lvlTerrAt(T,x<0?0:x>=T.W?T.W-1:x,y<0?0:y>=T.H?T.H-1:y),x,y);
// every line where the ground changes its height
function lvlTerrCuts(T){const{X,Y,nx,ny,G,A}=T,E=[],own=i=>i<0?null:A[i],add=(v,p,q0,q1,ia,ib)=>{const a=own(ia),b=own(ib);if(a===b)return;const f=(o,q)=>v?lvlTerrZa(o,p,q):lvlTerrZa(o,q,p),za=[f(a,q0),f(a,q1)],zb=[f(b,q0),f(b,q1)];if(Math.max(Math.abs(za[0]-zb[0]),Math.abs(za[1]-zb[1]))<4)return;
   const l=E[E.length-1];if(l&&l.v===v&&l.p===p&&l.q1===q0&&l.a===a&&l.b===b){l.q1=q1;l.za[1]=za[1];l.zb[1]=zb[1];return}E.push({v,p,q0,q1,a,b,za,zb})};
 for(let i=0;i+1<nx;i++)for(let j=0;j<ny;j++)add(1,X[i+1],Y[j],Y[j+1],G[j*nx+i],G[j*nx+i+1]);for(let j=0;j+1<ny;j++)for(let i=0;i<nx;i++)add(0,Y[j+1],X[i],X[i+1],G[j*nx+i],G[(j+1)*nx+i]);
 E.forEach((e,i)=>{const s=e.za[0]+e.za[1]-e.zb[0]-e.zb[1];e.i=i;e.n=s>0?1:-1;e.hi=s>0?e.a:e.b;e.lo=s>0?e.b:e.a;e.zt=s>0?e.za:e.zb;e.zf=s>0?e.zb:e.za});return E}
function lvlTerrRuns(T,ok){const{X,Y,nx,ny,G,A}=T,R=[];let open=[];for(let j=0;j<=ny;j++){const now=[];if(j<ny){let i=0;while(i<nx){const o=G[j*nx+i];if(!ok(o<0?null:A[o])){i++;continue}let e=i;while(e<nx&&ok(G[j*nx+e]<0?null:A[G[j*nx+e]]))e++;now.push([X[i],X[e]]);i=e}}
  const keep=[];for(const n of now){const o=open.find(q=>q[0]===n[0]&&q[0]+q[2]===n[1]);if(o){o[3]=Y[j+1]-o[1];keep.push(o)}else{const r=[n[0],Y[j],n[1]-n[0],Y[j+1]-Y[j]];R.push(r);keep.push(r)}}open=keep}return R}
// solid: a strip along every cut (shots fly over it), the ledges whole, the hills whole and shot-proof
function lvlTerrEdges(T){const out=[],B=LVLTB;for(const e of T.E){if(e.a&&e.a.rk==1||e.b&&e.b.rk==1)continue;const w=e.n>0?[B.up,B.lo]:[B.lo,B.up];out.push(e.v?[e.p-w[0],e.q0,w[0]+w[1],e.q1-e.q0,2]:[e.q0,e.p-w[0],e.q1-e.q0,w[0]+w[1],2])}
 for(const a of T.A)if(a.rk==4)out.push([a.x-3,a.y-3,a.w+6,a.h+6,2]);else if(a.rk==1)out.push([a.x-6,a.y-6,a.w+12,a.h+6+B.lo,0]);return out}
// a slope as steps: its n boxes from its top down, each with its height, and the line of its front (towards the next lower one)
function lvlTerrSteps(a,n){const L=[],h=a.d=='e'||a.d=='w',l=(h?a.w:a.h)/n;for(let i=0;i<n;i++){const z=a.h0+(a.h1-a.h0)*(i+.5)/n,ov=1.2,k=a.d=='e'?[a.x+l*i-ov,a.y,l+ov*2,a.h]:a.d=='w'?[a.x+a.w-l*(i+1)-ov,a.y,l+ov*2,a.h]:a.d=='s'?[a.x,a.y+l*i-ov,a.w,l+ov*2]:[a.x,a.y+a.h-l*(i+1)-ov,a.w,l+ov*2],e=a.d=='e'?a.x+l*(i+1):a.d=='w'?a.x+a.w-l*(i+1):a.d=='s'?a.y+l*(i+1):a.y+a.h-l*(i+1);
  L.push({r:k,z,zn:a.h0+(a.h1-a.h0)*Math.min(1,(i+1.5)/n),P:h?[[e,a.y],[e,a.y+a.h]]:[[a.x,e],[a.x+a.w,e]],nn:a.d=='e'?-1:a.d=='w'?1:a.d=='s'?1:-1})}return L}
function lvlTerrSpec(T,o){o=o||{};const Z=T.z,mi=Z.indexOf(0),box=r=>[r[0],r[1],r[0]+r[2],r[1]+r[3]],planes=[],parts=[],bbOf=L=>[Math.min(...L.map(a=>a.x)),Math.min(...L.map(a=>a.y)),Math.max(...L.map(a=>a.x+a.w)),Math.max(...L.map(a=>a.y+a.h))],rect=r=>g=>g.rect(r[0],r[1],r[2],r[3]),up=z=>{for(let i=0;i<Z.length;i++)if(Z[i]>=z-2)return i;return Z.length-1};
 Z.forEach((z,i)=>{if(z==0){planes.push({z,main:1,bb:[0,0,T.W,T.H],holes:lvlTerrRuns(T,a=>a&&(a.lo<-2||a.rk==1))});return}const L=T.A.filter(a=>a.rk<4&&a.z==z);
  if(z<0)planes.push({z,bb:bbOf(L),holes:lvlTerrRuns(T,a=>a&&a.lo<z-2)});
  else{const R=L.map(a=>[a.x,a.y,a.w,a.h]).sort((p,q)=>p[2]*p[3]-q[2]*q[3]);planes.push({z,bb:box(R[0]),holes:[]});for(const r of R.slice(1))parts.push({z,i,bb:box(r),path:rect(r)})}});
 const face=(g,e)=>{try{if(e.v?lvlSees(e.p,(e.q0+e.q1)/2,e.n,0):lvlSees((e.q0+e.q1)/2,e.p,0,e.n))if(o.face)o.face(g,e);else lvlFace(g,e.v?[[e.p,e.q0],[e.p,e.q1]]:[[e.q0,e.p],[e.q1,e.p]],e.v?-e.n:e.n,i=>e.zt[i],i=>e.zf[i],'#8a8478')}catch(x){lvlSay('cut',x)}};
 // which cuts stand under which ground: those of a ledge are drawn with the ledge, all others with the plane of their upper side
 const W=Z.map(()=>[]);W.push([]);for(const e of T.E){const a=e.hi;if(a&&a.rk==4)continue;W[a?a.ramp?up(a.hi):Z.indexOf(a.z):mi].push(e)}for(const L of W)L.sort((p,q)=>p.v-q.v||p.p-q.p);
 for(const a of T.A){if(a.rk==4){const E=T.E.filter(e=>e.hi===a);parts.push({z:a.z,i:up(a.z),bb:box([a.x,a.y,a.w,a.h]),path:rect([a.x,a.y,a.w,a.h]),pre:g=>E.forEach(e=>face(g,e))})}
  else if(a.ramp){const h=a.d=='e'||a.d=='w',q=o.step&&o.step(a)||{},n=q.n||Math.max(6,Math.round((h?a.w:a.h)/8)),i=up(a.hi);for(const[j,s]of lvlTerrSteps(a,n).entries())parts.push({z:s.z,i,ramp:a,bb:box(s.r),path:q.live?()=>{}:rect(s.r),pre:g=>{if(o.riser)o.riser(g,a,j,n,s);if(q.live)q.live(g,a,s,j,n)}})}}
 return{z:(x,y)=>lvlTerrZ(T,x,y),planes,parts,edges:lvlTerrEdges(T),top:Math.max(...Z),bot:Math.min(...Z),T,walls:(g,i)=>{for(const e of W[i]||[])face(g,e);if(o.walls)o.walls(g,i)},over:o.over,under:o.under,minis:o.minis,cut:o.cut}}
