//# world/s5-cinder-3.js — Cinder Crown (map 26), third part: the lake that is not water: its surface, the stream and its falls, its light, and how it rises, terrace after terrace (cdrLevel) (Dec 25, 2026)
// how high the lake stands at every stage (the crown 0): 0 at the start; 1, 2, 3, 4 after waves 4, 8, 12, 16; -1 run out
const CDRST={'-1':-520,0:-229,1:-162,2:-92,3:-26,4:-6};
const CDRL={n:0,z:-229};
const cdrLava=()=>cdrIs()?CDRL.z:-1e9,cdrZc=()=>LVLV.zc;
let CDRLAKE={x:1952,y:1772,r:1180};
// ================= what it looks like =================
// three pictures that drift over each other, so that the surface never repeats: the melt, plates of crust with cracks between them, a second, thinner skin that drifts another way
const cdrMelt=()=>cdrTx('melt',256,256,(q,N)=>{const G=(c,s)=>{const n=N/c,g=(i,j)=>pvHash((i+n)%n,(j+n)%n,s+8301);return(x,y)=>{const u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),t=b*b*(3-2*b);return(g(i,j)*(1-p)+g(i+1,j)*p)*(1-t)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*t}},A=G(64,1),B=G(32,2),D=G(8,3),C=['#c8380e','#e2501a','#f26c1e','#fb8a28','#ffa838','#ffc654','#ffe084'];for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const v=A(x,y)*.42+B(x+D(x,y)*9,y)*.36+D(x,y)*.12+pvHash(x,y,8304)*.10;spR(q,C[Math.max(0,Math.min(6,Math.floor((v-.26)/.5*7)))],x,y,2,2)}});
// plates: n of them on a tile of N px, w how wide the cracks are, keep: how many of the plates are there at all
function cdrPlates(k,N,n,w,keep,seed,C){return cdrTx(k,N,N,q=>{const P=[];for(let i=0;P.length<n&&i<9000;i++){const x=pvHash(i,1,seed)*N,y=pvHash(i,2,seed)*N,md=N*N/n*.52;if(P.every(p=>{let a=Math.abs(p[0]-x),b=Math.abs(p[1]-y);if(a>N/2)a=N-a;if(b>N/2)b=N-b;return a*a+b*b*1.5>md}))P.push([x,y,pvHash(i,3,seed),pvHash(i,4,seed)])}
  const nz=(c,s)=>{const m=N/c,g=(i,j)=>pvHash((i+m)%m,(j+m)%m,s+seed);return(x,y)=>{x=(x+N)%N;y=(y+N)%N;const u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),t=b*b*(3-2*b);return(g(i,j)*(1-p)+g(i+1,j)*p)*(1-t)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*t}},A=nz(32,11),B=nz(16,12);
  // (the nearest plate is looked for among those of the cells round a spot)
  const cs=N/8,CL=Array.from({length:64},()=>[]);P.forEach((p,i)=>CL[(p[1]/cs|0)*8+(p[0]/cs|0)].push(i));
  for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const X_=x+(A(x,y)-.5)*30+(B(x,y)-.5)*12,Y_=y+(A(x+77,y+31)-.5)*26+(B(x+40,y+90)-.5)*10,ci=Math.floor(X_/cs),cj=Math.floor(Y_/cs);let d1=1e9,d2=1e9,b=0,b2=0;for(let v=cj-2;v<=cj+2;v++)for(let u=ci-2;u<=ci+2;u++)for(const i of CL[((v%8)+8)%8*8+((u%8)+8)%8]){const p=P[i];let dx=Math.abs(p[0]-X_)%N,dy=Math.abs(p[1]-Y_)%N;if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const e=dx*dx+dy*dy*1.5;if(e<d1){d2=d1;b2=b;d1=e;b=i}else if(e<d2){d2=e;b2=i}}
   const p=P[b],e=Math.sqrt(d2)-Math.sqrt(d1),ww=w*(.35+1.3*((p[2]+P[b2][2])%1));if(p[3]>keep||e<ww)continue;const z=e-ww,h=pvHash(x>>1,y>>1,seed+9);let c;if(z<1.6)c=C[0];else if(z<4)c=C[1];else if(z<8&&p[2]<.6)c=C[2];else c=h>.93?C[6]:h<.12?C[2]:A(x*2,y*2)>.62?C[5]:C[3+(p[2]*2|0)];spR(q,c,x,y,2,2)}})}
const cdrCrustA=()=>cdrPlates('crustA',512,46,11,.93,8311,['#8c260e','#4e1812','#2c1518','#251419','#2b181d','#332025','#4c3438']),cdrCrustB=()=>cdrPlates('crustB',512,60,7,.44,8317,['#6a1d0e','#3e1512','#2a1418','#211217','#281519','#2f1c21','#443034']);
const CDRPT={};function cdrPat(g,k,cv){const e=CDRPT[k];if(e&&e.cv===cv&&e.g===g)return e.p;const p=g.createPattern(cv,'repeat');CDRPT[k]={cv,g,p};return p}
// a box filled with it, on whatever plane is being drawn: drift (dx, dy) px a second
function cdrMeltFill(g,x0,y0,x1,y1,t,o={}){const put=(k,cv,sx,sy,al,z=1)=>{const N=cv.width*z,ox=((sx*t)%N+N)%N,oy=((sy*t)%N+N)%N;g.save();g.globalAlpha=al;g.translate(ox,oy);if(z!=1)g.scale(z,z);g.fillStyle=cdrPat(g,k,cv);g.fillRect((x0-ox)/z,(y0-oy)/z,(x1-x0)/z,(y1-y0)/z);g.restore()};
 put('melt',cdrMelt(),7,4,1);if(o.hot)return;put('ca',cdrCrustA(),3.2,1.6,1);put('cb',cdrCrustB(),-4.4,3.1,.94)}
function cdrLakeDraw(g,K){const z=cdrLava();if(z<CDRZ[0])return;const b=K.lakeBox||(K.lakeBox=cdrLakeBox(K));lvlAt(z,()=>{const x0=Math.max(b[0],cam.x-4),y0=Math.max(b[1],cam.y-4),x1=Math.min(b[2],cam.x+W+4),y1=Math.min(b[3],cam.y+H+4);if(!(x1>x0&&y1>y0))return;g.save();try{g.beginPath();K.G.ring.crown.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();cdrMeltFill(g,x0,y0,x1,y1,cdrT())}finally{g.restore()}},g);if(typeof clwIsleDraw=='function')try{clwIsleDraw(z-LVLV.zc)}catch(e){cdrSay('island',e)}}
function cdrLakeBox(K){const P=K.G.ring.crown,x=P.map(p=>p[0]),y=P.map(p=>p[1]);return[Math.min(...x)-30,Math.min(...y)-30,Math.max(...x)+30,Math.max(...y)+30]}
CDRUND.push(cdrLakeDraw);
