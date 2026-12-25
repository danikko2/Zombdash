//# zombies/horror-draw.js — how the secret base's zombies (types 51 to 55) look: their figures, and what is drawn over the light so that it shows in the dark: sleepers' z's, rings of noise, lines of light, the glint of a knife, bubbles (Dec 25, 2026)
// ---------- bubbles without a name ----------
function hrrBubble(x,y,L,a){X.save();X.globalAlpha=a;X.font='16px VT323, ui-monospace, monospace';const tw=Math.max(...L.map(s=>X.measureText(s).width))+14,th=L.length*15+10,bx=Math.round(x-tw/2),by=Math.round(y-th-12);
 X.fillStyle='#16111c';X.fillRect(bx-2,by-2,tw+4,th+4);X.fillStyle='#f4f1e6';X.fillRect(bx,by,tw,th);X.fillStyle='#16111c';X.beginPath();X.moveTo(x-5,by+th+1);X.lineTo(x+5,by+th+1);X.lineTo(x,by+th+8);X.fill();X.fillStyle='#f4f1e6';X.beginPath();X.moveTo(x-3,by+th-1);X.lineTo(x+3,by+th-1);X.lineTo(x,by+th+5);X.fill();
 X.textAlign='center';X.textBaseline='alphabetic';X.fillStyle='#16111c';L.forEach((s,i)=>X.fillText(s,x,by+15+i*15));X.restore()}
const hrrSay2=(x,y,s)=>{if(s&&s.l>0)hrrBubble(x,y,s.L,Math.min(1,s.l/.3,(s.m-s.l)/.15+.2))};
const hrrMark=(x,y,t,c,a)=>{X.save();X.globalAlpha=a;X.textAlign='center';X.textBaseline='alphabetic';X.font='bold 17px "Press Start 2P", ui-monospace, monospace';X.lineWidth=3;X.strokeStyle='#0a0710';X.strokeText(t,Math.round(x),Math.round(y));X.fillStyle=c;X.fillText(t,Math.round(x),Math.round(y));X.restore()};
// a soft round light of colour c ('#rrggbb'), r px, laid over what is there (made once for each colour)
const HRRGL={};function hrrShine(x,y,r,c,a){let q=HRRGL[c];if(!q){if(typeof document=='undefined')return;q=HRRGL[c]=document.createElement('canvas');q.width=q.height=64;const g=q.getContext('2d'),G=g&&g.createRadialGradient&&g.createRadialGradient(32,32,0,32,32,32);if(!G||!G.addColorStop)return;G.addColorStop(0,c+'ff');G.addColorStop(.3,c+'90');G.addColorStop(1,c+'00');g.fillStyle=G;g.fillRect(0,0,64,64)}
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=a;X.drawImage(q,x-r,y-r*.9,r*2,r*1.8);X.restore()}
const hrrOn=(x,y,m)=>x>cam.x-m&&x<cam.x+W+m&&y>cam.y-m&&y<cam.y+H+m;
// ---------- on the ground, under everybody ----------
function hrrGround(){hrrBodies();
 for(const f of GSDF){if(!hrrOn(f.x,f.y,20))continue;const u=1-f.t/f.T;if(f.d){X.save();X.globalAlpha=(f.w?.5:.3)*u*Math.min(1,f.t*14)*(hrrPh()?1.5:1);X.fillStyle=f.w?'#dff2f4':'#d2cabb';X.beginPath();X.ellipse(f.x+f.vx*f.t,f.y+f.vy*f.t,(2+f.d*(1-u*u)),(1.3+f.d*.6*(1-u*u)),0,0,7);X.fill();X.restore();continue}X.save();X.globalAlpha=.34*u*(hrrPh()?1.4:1);X.translate(f.x,f.y);X.rotate(f.a);X.fillStyle='#17151a';X.fillRect(-4,-1.5,5,3);X.fillRect(2,-1.5,3,3);X.restore()}
 // where the shields will push
 for(const L of RIOL){if(L.st!='push'&&L.st!='bat')continue;const N=HRRN.rio,w=Math.min(L.per||1,L.M.length)*N.gap/2+12,r=L.st=='push'?N.pl:N.bl,u=Math.min(1,L.t/(L.st=='push'?N.pw:N.bw));if(L.hit)continue;X.save();X.translate(L.x,L.y+12);X.rotate(L.a);X.globalAlpha=.1+.2*u;X.fillStyle='#ff5a3a';X.fillRect(8,-w,r,w*2);X.globalAlpha=.5*u;X.strokeStyle='#ffb070';X.lineWidth=2;X.strokeRect(8,-w,r*u,w*2);X.restore()}
 for(const z of zs){if(!z.hrr||!(z.hp>0))continue;
  if(z.ri_&&!z.ri_.L&&(z.ri_.st=='push'||z.ri_.st=='bat')&&!z.ri_.hit){const N=HRRN.rio,A=z.ri_,r=A.st=='push'?N.pl:N.bl,u=Math.min(1,A.t/(A.st=='push'?N.pw:N.bw));X.save();X.globalAlpha=.1+.2*u;X.fillStyle='#ff5a3a';X.beginPath();X.moveTo(z.x,z.y+10);X.arc(z.x,z.y+10,r,z.ha-1,z.ha+1);X.closePath();X.fill();X.restore()}
  if(z.ns&&z.ns.st=='h'&&!z.ns.hit){const N=HRRN.nsh,u=Math.min(1,z.ns.t/N.wind),x=z.x+Math.cos(z.ha)*N.at,y=z.y+14+Math.sin(z.ha)*N.at;X.save();X.globalAlpha=.14+.2*u;X.fillStyle='#ff4a2a';X.beginPath();X.ellipse(x,y,N.reach,N.reach*.8,0,0,7);X.fill();X.globalAlpha=.7;X.strokeStyle='#ff8a5a';X.lineWidth=2;X.beginPath();X.ellipse(x,y,N.reach*u,N.reach*.8*u,0,0,7);X.stroke();X.restore()}
  if(z.mi&&z.mi.st=='reach'&&!z.mi.hit){const N=HRRN.mim,u=Math.min(1,z.mi.t/N.wind);X.save();X.translate(z.x,z.y+12);X.rotate(z.ha);X.globalAlpha=.1+.25*u;X.fillStyle='#ff4a2a';X.fillRect(0,-13,N.arm*(.3+.7*u),26);X.restore()}}}
{const h0=zHoles;zHoles=function(){const r=h0.apply(this,arguments);try{if(mode!='menu')hrrGround()}catch(e){hrrSay('ground',e)}return r}}
// ================= the figures =================
// each has a sheet of its own, made by tools/gen/zombies/horrors.js (all eight directions; read there how it is laid out), opened when the first of them is about
// (rio the guard, rsg his sergeant, rsh the shield in three states; nsc and nst are thin layers over the same frame of nsh: the nightcap, the teddy bear)
const HRRJ={nsh:{{json:assets/horrors/nsh.json}},nsc:{{json:assets/horrors/nsc.json}},nst:{{json:assets/horrors/nst.json}},rio:{{json:assets/horrors/rio.json}},rsg:{{json:assets/horrors/rsg.json}},rsh:{{json:assets/horrors/rsh.json}},mdc:{{json:assets/horrors/mdc.json}},gsd:{{json:assets/horrors/gsd.json}}},
 HRRI={nsh:{src:'data:image/png;base64,{{asset:horrors/nsh.png}}'},nsc:{src:'data:image/png;base64,{{asset:horrors/nsc.png}}'},nst:{src:'data:image/png;base64,{{asset:horrors/nst.png}}'},rio:{src:'data:image/png;base64,{{asset:horrors/rio.png}}'},rsg:{src:'data:image/png;base64,{{asset:horrors/rsg.png}}'},rsh:{src:'data:image/png;base64,{{asset:horrors/rsh.png}}'},mdc:{src:'data:image/png;base64,{{asset:horrors/mdc.png}}'},gsd:{src:'data:image/png;base64,{{asset:horrors/gsd.png}}'}};
function hrrSheet(k){const I=HRRI[k];if(!I)return null;if(!I.im){if(typeof Image=='undefined')return null;I.im=new Image();I.im.onerror=()=>{I.bad=1};I.im.onload=()=>{const V=HRRJ[k].V;if(V)for(let v=1;v<=V.length;v++)hrrTint(k,v)};I.im.src=I.src}return I.im.complete&&I.im.naturalWidth?I:null}
// opened when the first of a kind is made (HRRS: the sheets each needs), so that it is there when somebody sees him
const HRRS={nsh:['nsh','nsc','nst'],rio:['rio','rsg','rsh'],mdc:['mdc'],gsd:['gsd'],mim:[]};
{const m0=mk;mk=function(t){const z=m0.apply(this,arguments),k=hrrKey(t);if(k)for(const q of HRRS[k])hrrSheet(q);return z}}
// which way somebody faces, a little sticky so that he doesn't flicker between two pictures
function hrrDir(z){const a=z.ha||0,w=((Math.round(a/(Math.PI/4))%8)+8)%8;if(z.hd==null)z.hd=w;else if(Math.abs(hrrA(a-z.hd*Math.PI/4))>Math.PI/4*.66)z.hd=w;return z.hd}
// a frame: animation an, i: its number (counts on; an animation that runs once stops at its last)
function hrrFrame(k,an,d,i){const A=HRRJ[k].A[an],L=A[2][d],n=L.length;return L[A[1]?Math.max(0,Math.min(n-1,i|0)):((i|0)%n+n)%n]}
const hrrFps=(k,an)=>HRRJ[k].A[an][0];
// the same sheet in other colours (V of its json: for each a list of [from, to]), made once, when the sheet is there
function hrrTint(k,v){const I=HRRI[k],V=HRRJ[k].V,L=v&&V&&V[v-1];if(!L)return I.im;if(I.t&&I.t[v])return I.t[v];let c=I.im;try{c=document.createElement('canvas');c.width=I.im.naturalWidth;c.height=I.im.naturalHeight;const g=c.getContext('2d');g.drawImage(I.im,0,0);const D=g.getImageData(0,0,c.width,c.height),d=D.data,M=new Map(L.map(e=>[e[0][0]<<16|e[0][1]<<8|e[0][2],e[1]]));
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const q=M.get(d[i]<<16|d[i+1]<<8|d[i+2]);if(q){d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2]}}g.putImageData(D,0,0)}catch(e){c=I.im}(I.t=I.t||[])[v]=c;return c}
function hrrPic(k,F,x,y,sil,g,v){const I=hrrSheet(k),im=I&&(sil?csSil(I.im):v?hrrTint(k,v):I.im);if(!im)return 0;(g||X).drawImage(im,F[0],F[1],F[2],F[3],Math.round(x)-F[4],Math.round(y)-F[5],F[2],F[3]);return 1}
// what some of them wear or hold, over the same frame (z.hw: which layers, z.hvv: which colours)
function hrrWear(z,an,d,i,x,y,sil,g){if(z.hw)for(const l of z.hw)if(hrrSheet(l))hrrPic(l,hrrFrame(l,an,d,i),x,y,sil,g,z.hvv)}
// what each is doing now: [animation, frame, the sheet when it is not the one of its key]
const HRRA={
 mdc(z){const A=z.md,now=performance.now()/1000+z.ph;switch(A.st){case'hurt':return['hit',0];case'chg':return['charge',now*hrrFps('mdc','charge')];case'zap':return['zap',A.t*9]}return z.hv_>8?z.hv_>112?['run',z.hwp/5.6]:['walk',z.hwp/4.4]:['stand',now*1.8]},
 gsd(z){const A=z.gd,now=performance.now()/1000+z.ph;if(A.see>0&&A.see>HRRN.gsd.seen-.22)return['hit',now*10];switch(A.st){case'knife':return['knife',A.t/HRRN.gsd.wind*4.2];case'stab':return['stab',A.t*14]}return z.hv_>8?z.hv_>112?['run',z.hwp/5.8]:['walk',z.hwp/4.2]:['stand',now*1.4]},
 rio(z){const A=z.ri_,L=A.L,k=A.sg?'rsg':'rio',now=performance.now()/1000,mv=z.hv_>9;if(A.off>0)return['hit',0,k];
  if(L){if(L.st=='wait'||!mv&&L.st=='march')return A.sg&&L.wh>2?['blow',now*7,k]:['stand',now*1.6+(L.wait?0:z.ph),k];if(A.sg)return L.wh>L.wh0-.5?['blow',now*7,k]:['walk',z.hwp/4.2,k];if(L.st=='push'||L.st=='bat'){const w=HRRN.rio[L.st=='push'?'pw':'bw'];return[L.st,L.t<w?Math.min(1.9,L.t/w*2.4):2+(L.t-w)*7,k]}return mv?['walk',L.ph/4.2,k]:['stand',now*1.6,k]}
  if(A.st=='push'||A.st=='bat'){const w=HRRN.rio[A.st=='push'?'pw':'bw'],n=A.sg?'bat':A.st;return[n,A.t<w?Math.min(1.9,A.t/w*2.4):2+(A.t-w)*7,k]}return mv?['solo',z.hwp/5.4,k]:['stand',now*1.6+z.ph,k]},
 nsh(z){const A=z.ns,f=k=>hrrFps('nsh',k),n=performance.now()/1000+z.ph;switch(A.st){case's':return['sleep',n*f('sleep')];case'q':return['stir',n*f('stir')];case'w':return['wake',A.t*f('wake')];case'r':return['run',z.hwp/8.5];case'b':return['walk',z.hwp/4.6];case'l':return['listen',A.t*f('listen')];
  default:{const w=HRRN.nsh.wind;return A.t<w?['raise',A.t/w*3.4]:['slam',(A.t-w)*f('slam')]}}}};
// the ground each covers is what moves its feet
function hrrWalked(z){const m=z._hx==null?0:Math.hypot(z.x-z._hx,z.y-z._hy);z._hx=z.x;z._hy=z.y;z.hwp=(z.hwp||0)+(m<60?m:0)}
function hrrFig(z,k){if(!HRRJ[k]||HRRI[k].bad)return 0;if(!hrrSheet(k))return 1;hrrWalked(z);const Q=z._hq=HRRA[k](z),d=hrrDir(z);k=z._hk=Q[2]||k;if(!hrrSheet(k))return 1;z._hF=hrrFrame(k,Q[0],d,Q[1]);X.save();X.imageSmoothingEnabled=false;let x=z.x,y=z.y+15;if(z.hfl>0){x+=z.hfx*2.4;y+=z.hfy*1.4}
 if(k=='gsd'&&!gsdShown(z)){gsdShimmer(z,z._hF,x,y);X.restore();return 1}
 X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.ellipse(z.x,z.y+15,ZT[z.t].r+1,z.ns?5:3.6,0,0,7);X.fill();hrrFigAt(z,k,x,y-(z.alt||0));if(k=='gsd'&&Math.random()<.4){X.globalAlpha=.5;X.fillStyle='#aef8f0';const h=rnd(4,40);X.fillRect(x-13,y-h,26,1)}X.restore();return 1}
// ---------- Thin Air: the floor behind him, bent ----------
// seen, he flickers: now all there, now gone for a moment
const gsdShown=z=>{const A=z.gd;if(z.ich>.12||z.ice>0||z.hst>0)return 1;return A.see>0&&(A.see>.5?Math.random()>.12:Math.random()<A.see*1.6)};
let GSDC=null;
// how much one sees of him now: more when he walks, on a small screen, in somebody's beam, in smoke
function gsdVis(z){const N=HRRN.gsd,v=Math.min(1,(z.hv_||0)/110);let k=N.a0+(N.a1-N.a0)*v;if(hrrPh())k*=N.ph;if(z.gd.st=='knife')k*=2.4;try{for(const p of PL)if(alive(p)&&gsdLit(z,p)){k*=2.2;break}}catch(e){}for(const q of sk)if(Math.abs(q.x-z.x)<26&&Math.abs(q.y-z.y)<30){k*=1.8;break}return Math.min(.5,k)}
function gsdLit(z,p){const B=typeof hlBeam=='function'?hlBeam(p):null;if(!B)return 0;const dx=z.x-B.x,dy=z.y-B.y,d=Math.hypot(dx,dy);return d<B.r&&Math.abs(hrrA(Math.atan2(dy,dx)-B.a))<B.cw+.1}
function gsdShimmer(z,F,x,y){const w=F[2]+6,h=F[3]+6,k=z._gv=gsdVis(z),now=performance.now()/1000;let c=GSDC;if(!c){if(typeof document=='undefined')return;c=GSDC=document.createElement('canvas');c.width=c.height=112}
 const g=c.getContext('2d'),X0=Math.round(x)-F[4]-3,Y0=Math.round(y)-F[5]-3;if(!g||!g.drawImage)return;let m=null;try{m=X.getTransform()}catch(e){}if(!m)return;
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,112,112);g.imageSmoothingEnabled=false;const q=4+k*18;
 // the picture behind him in slices, each pushed a little to the side
 try{for(let j=0;j<h;j+=4){const o=Math.sin(j*.35+now*5+z.ph)*q*.5+q*.5;g.drawImage(C,(X0+o)*m.a+m.e,(Y0+j+1.5)*m.d+m.f,w*m.a,4*m.d,0,j,w,4)}}catch(e){return}
 g.globalCompositeOperation='destination-in';g.drawImage(hrrSheet('gsd').im,F[0],F[1],F[2],F[3],3,3,F[2],F[3]);g.globalCompositeOperation='source-atop';g.globalAlpha=k*1.1;g.fillStyle='#cfeeee';g.fillRect(0,0,w,h);
 X.globalAlpha=Math.min(1,.55+k*3);X.drawImage(c,0,0,w,h,X0,Y0,w,h);X.globalAlpha=1}
// his edge, over the light (so that a dark room is not all his)
const GSDE=new Map();
function gsdEdge(F){const key=F[0]+','+F[1];let c=GSDE.get(key);if(c)return c;const I=hrrSheet('gsd');if(!I||typeof document=='undefined')return null;c=document.createElement('canvas');c.width=F[2]+2;c.height=F[3]+2;const g=c.getContext('2d'),s=csSil(I.im);if(!g||!s)return null;for(const[a,b]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(s,F[0],F[1],F[2],F[3],a,b,F[2],F[3]);g.globalCompositeOperation='destination-out';g.drawImage(s,F[0],F[1],F[2],F[3],1,1,F[2],F[3]);g.globalCompositeOperation='source-in';g.fillStyle='#c4fff6';g.fillRect(0,0,c.width,c.height);if(GSDE.size>90)GSDE.clear();GSDE.set(key,c);return c}
// the room such a picture needs: [width, height above the feet, below them]
const hrrStampBox=z=>z.mi?z.mi.st=='sit'||z.mi.st=='hello'?[84,68,0]:[236,156,48]:z.ns?[120,96,10]:[88,70,8];
// one as he stands at this moment, shield and all, into another picture: his feet at 0, 0 (the Cold Case makes ice of it)
function hrrStamp(g,z){const k=hrrKey(z.t);if(!g||!k)return 0;g.save();try{g.imageSmoothingEnabled=false;if(k=='mim')mimPaint(g,z,0,0);else if(z._hF)hrrFigAt(z,z._hk||k,0,0,g)}catch(e){hrrSay('stamp',e)}finally{g.restore()}return 1}
// the figure itself (z._hF is its frame of this moment), a guard's shield before him or behind him, as he faces
function hrrFigAt(z,k,x,y,g){const F=z._hF,d=hrrDir(z),A=z.ri_,sh=A&&A.sh>0&&!A.sg&&hrrSheet('rsh')?hrrFrame('rsh','s'+A.cr,d,0):null,sx=sh?x+F[6]+(A.rk>0?rnd(-1.5,1.5):0):0,sy=sh?y+F[7]:0;if(sh&&d>4)hrrPic('rsh',sh,sx,sy,0,g);hrrPic(k,F,x,y,0,g,z.hvv);if(z.hw&&z._hq)hrrWear(z,z._hq[0],d,z._hq[1],x,y,0,g);if(sh&&d<5)hrrPic('rsh',sh,sx,sy,0,g)}
// their shadows are their own pictures too (render/shadows.js lays them down)
{const c0=csZ;csZ=function(S,z,T){const k=z&&z.hrr&&hrrKey(z.t);if(!k)return c0.apply(this,arguments);if(k=='gsd'&&!(z.gd.see>0)||z.ri>0&&!z._rd)return;if(!z._hF||!HRRJ[k])return HRRJ[k]||k=='mim'?0:c0.apply(this,arguments);const kk=z._hk||k;const y=z.y+15;S=csAt(S,z.x,y,z);X.save();csOn(S,Math.round(z.x),Math.round(y));X.imageSmoothingEnabled=false;hrrPic(kk,z._hF,0,0,1);if(z.hw&&z._hq)hrrWear(z,z._hq[0],hrrDir(z),z._hq[1],0,0,1);if(z.ri_&&z.ri_.sh>0&&!z.ri_.sg)hrrPic('rsh',hrrFrame('rsh','s0',hrrDir(z),0),z._hF[6],z._hF[7],1);X.restore()}}
{const f0=zFeet;zFeet=function(z){if(z&&z.hrr)return[z.y+16,z.ns?68:46,z.ns?50:28];return f0.apply(this,arguments)}}
// ---------- the fallen: they go down in their own way and lie there for a while ----------
let HRRB=[];
function hrrFallen(z,o){const k=z._hk||hrrKey(z.t);if(!HRRJ[k]&&k!='mim')return null;const b=Object.assign({k,x:z.x,y:z.y+15,d:hrrDir(z),t:0,vx:(z.kx||0)*.35,vy:(z.ky||0)*.35,z},o||{});HRRB.push(b);if(HRRB.length>40)HRRB.shift();z.bod=b;return b}
{const u0=upd;upd=function(dt){for(const z of zs){if(z.hfl>0)z.hfl-=dt||0;if(z.hmk&&(z.hmk.l-=dt||0)<=0)z.hmk=null}if(HRRB.length){for(const b of HRRB){b.t+=dt||0;if(b.vx||b.vy){const x=b.x,y=b.y-15;b.x+=b.vx*(dt||0);b.y+=b.vy*(dt||0);b.vx*=.9;b.vy*=.9;if(Math.hypot(b.vx,b.vy)<4)b.vx=b.vy=0;if(zsWall(b.x,b.y-15,6)){b.x=x;b.y=y+15;b.vx=b.vy=0}}}HRRB=HRRB.filter(b=>!b.gone&&b.t<HRRN.all.gone)}return u0.apply(this,arguments)}}
{const s0=start;start=function(){HRRB=[];return s0.apply(this,arguments)}}
function hrrBodies(){for(const b of HRRB){if(!hrrOn(b.x,b.y,80))continue;
  // a shield that lies on the floor: its own picture, laid flat, turned as it fell
  if(b.k=='rsh'){const F=hrrFrame('rsh',b.an,2,0),u=Math.min(1,b.t/.45),left=HRRN.all.gone-b.t,I=hrrSheet('rsh');if(!I)continue;X.save();X.imageSmoothingEnabled=false;X.globalAlpha=Math.min(1,left/1.4);X.translate(Math.round(b.x),Math.round(b.y-(1-u)*14));X.scale(1,1-.48*u);X.rotate(b.a*u);X.drawImage(I.im,F[0],F[1],F[2],F[3],-F[2]/2,-F[3]/2-(1-u)*8,F[2],F[3]);X.restore();continue}
  if(b.k=='mim'){const left=HRRN.all.gone-b.t;b.z.mi.t=b.t;X.save();X.globalAlpha=Math.min(1,left/1.4)*.2;X.fillStyle='#000';X.beginPath();X.ellipse(b.x,b.y+2,22,7,0,0,7);X.fill();X.globalAlpha=Math.min(1,left/1.4);mimPaint(X,b.z,b.x,b.y);X.restore();continue}
  const F=hrrFrame(b.k,'die',b.d,b.t*hrrFps(b.k,'die')),left=HRRN.all.gone-b.t;X.save();X.imageSmoothingEnabled=false;X.globalAlpha=Math.min(1,left/1.4)*.22;X.fillStyle='#000';X.beginPath();X.ellipse(b.x,b.y,(b.z.ns?25:18)*Math.min(1,.5+b.t*2),b.z.ns?8:6,0,0,7);X.fill();X.globalAlpha=Math.min(1,left/1.4);hrrPic(b.k,F,b.x,b.y,0,null,b.z.hvv);hrrWear(b.z,'die',b.d,b.t*hrrFps(b.k,'die'),b.x,b.y);X.restore()}}
// ---------- the plain ones that stood in before there were sheets (and still do where a sheet can't be opened) ----------
const hrrBox=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round(x),Math.round(y),w,h)};
const HRRP={
 nsh(z,d0){d0(z);const y=z.y-24;hrrBox(z.x-8,y,16,5,'#2c3566');hrrBox(z.x-7,y+1,14,2,'#5a6ab0');for(let i=0;i<4;i++)hrrBox(z.x-9,z.y-12+i*6,18,2,i%2?'#e8e4f4':'#6a78b8')},
 rio(z,d0){const A=z.ri_,back=Math.sin(z.ha)<-.3;const sh=()=>{if(!(A.sh>0)||A.sg)return;const x=z.x+Math.cos(z.ha)*11,y=z.y+Math.sin(z.ha)*7,w=8+Math.abs(Math.sin(z.ha))*16;X.save();X.globalAlpha=.5;hrrBox(x-w/2,y-24,w,40,'#bfe0f4');X.globalAlpha=1;X.strokeStyle='#1c2430';X.lineWidth=1.5;X.strokeRect(Math.round(x-w/2),Math.round(y-24),w,40);X.fillStyle='#e8f6ff';for(let i=0;i<A.cr*3;i++)X.fillRect(x-w/2+(i*7+3)%w,y-20+i*8%34,2,5);X.restore()};if(back)sh();d0(z);hrrBox(z.x-7,z.y-30,14,8,A.sg?'#7a2020':'#20262e');if(!back)sh()},
 mdc(z,d0){const c=Math.cos(z.ha);d0(z);hrrBox(z.x-Math.sign(c||1)*9-5,z.y-16,10,14,'#c02a2a');hrrBox(z.x-Math.sign(c||1)*9-3,z.y-13,6,3,z.md.st=='chg'?'#8fe6ff':'#ffd84a')},
 // (mim: zombies/mimic-draw.js)
 gsd(z,d0){const A=z.gd,N=HRRN.gsd,v=z.hv_>8?N.a1:N.a0,k=hrrPh()?N.ph:1;X.save();X.globalAlpha=A.see>0?(Math.random()<.25?.35:.95):v*k*1.6;d0(z);X.restore()}};
{const d0=zDr;zDr=function(z){const k=z&&z.hrr&&hrrKey(z.t);if(!k||z.ri>0&&!z._rd)return d0.apply(this,arguments);
 X.save();if(z.hst>0){X.translate((Math.random()-.5)*3,(Math.random()-.5)*2)}if(z.gup>0){const u=1-z.gup/.7;X.translate(z.x,z.y+16);X.scale(1+.2*(1-u),.15+.85*u);X.translate(-z.x,-z.y-16)}
 try{if(!hrrFig(z,k))HRRP[k](z,d0)}catch(e){hrrSay('draw '+k,e);d0(z)}X.restore()}}
// ---------- over the light ----------
function hrrOver(){const now=performance.now()/1000;
 for(const r of NSHR){const u=r.t/r.T,R=r.r*Math.pow(u,.7);if(!hrrOn(r.x,r.y,R))continue;X.save();X.globalAlpha=(r.k=='step'?.34:.4)*(1-u);X.strokeStyle='#bcd0ff';X.lineWidth=r.k=='step'?1.4:2.2;X.beginPath();X.ellipse(r.x,r.y,R,R*.86,0,0,7);X.stroke();X.restore()}
 for(const z of zs){if(!(z.hp>0)||!hrrOn(z.x,z.y,90))continue;
  if(z.hmk)hrrMark(z.x,z.y-(z.ns?64:z.mi?54:42),z.hmk.t,z.hmk.c,Math.min(1,z.hmk.l*3));
  if(z.ns){const A=z.ns;if(A.st=='s'){X.save();X.fillStyle='#dfe6ff';X.textAlign='center';X.font='bold 13px VT323, ui-monospace, monospace';for(let i=0;i<3;i++){const u=((now*.42+z.ph+i/3)%1);X.globalAlpha=.75*Math.sin(Math.PI*u);X.font=(9+i*3+u*4|0)+'px VT323, ui-monospace, monospace';X.fillText('z',z.x+9+u*13+Math.sin(u*6+i)*2,z.y-38-u*24)}X.restore()}
   if(A.st=='q')hrrMark(z.x+11,z.y-58,'?','#ffe08a',Math.min(1,A.m*2));
   if(A.say)hrrSay2(z.x,z.y-48,A.say)}
  if(z.md&&(z.md.st=='chg')){const A=z.md,u=Math.min(1,A.t/HRRN.mdc.chg),F=z._hF,ax=z.x+(F?F[6]:0),ay=z.y+15+(F?F[7]:-20),cx=z.x+(F?F[9]:0),cy=z.y+15+(F?F[10]:-20),px=(ax+cx)/2,py=(ay+cy)/2;X.save();X.lineCap='round';
   // between the paddles
   for(let j=0;j<2;j++){X.globalAlpha=.5+.5*Math.random();X.strokeStyle=j?'#ffffff':'#6ad8ff';X.lineWidth=j?1.2:3;X.beginPath();X.moveTo(ax,ay);for(let i=1;i<4;i++)X.lineTo(ax+(cx-ax)*i/4+rnd(-2,2),ay+(cy-ay)*i/4+rnd(-5,5)*(.4+u));X.lineTo(cx,cy);X.stroke()}
   hrrShine(px,py,16+20*u,'#4ab8f0',.4+.45*u);
   // a line of light to each of them, as it lies now
   for(const b of A.tg){const bx=b.lx??b.x,by=b.ly??b.y+12,n=Math.max(4,Math.round(Math.hypot(bx-px,by-py)/15));hrrShine(bx,by,20+10*u,'#4ab8f0',.25+.5*u);X.globalAlpha=.16+.2*u;X.strokeStyle='#4ab8f0';X.lineWidth=6;X.beginPath();X.moveTo(px,py);X.lineTo(bx,by);X.stroke();X.globalAlpha=.3+.3*u;X.lineWidth=2.6;X.strokeStyle='#8fe6ff';X.beginPath();X.moveTo(px,py);X.lineTo(bx,by);X.stroke();
    X.globalAlpha=.55+.45*Math.random();X.strokeStyle='#f2fdff';X.lineWidth=1.3;X.beginPath();X.moveTo(px,py);for(let i=1;i<n;i++)X.lineTo(px+(bx-px)*i/n+rnd(-4,4)*(.3+u),py+(by-py)*i/n+rnd(-4,4)*(.3+u));X.lineTo(bx,by);X.stroke();
    // the body twitches with sparks as the charge comes up
    if(Math.random()<u*.5)pt.push({x:bx+rnd(-9,9),y:by+rnd(-3,3),vx:rnd(-40,40),vy:rnd(-90,-20),l:.2,c:Math.random()<.5?'#bff0ff':'#ffffff'})}X.restore()}
  if(z.gd&&z._hF&&!(z.gd.see>0)&&z._hk=='gsd'){const c=gsdEdge(z._hF);if(c){X.save();X.imageSmoothingEnabled=false;X.globalAlpha=Math.min(.6,(z._gv||.05)*1.25);X.drawImage(c,Math.round(z.x)-z._hF[4]-1,Math.round(z.y+15)-z._hF[5]-1);X.restore()}}
  if(z.gd&&z.gd.st=='knife'){const u=z.gd.t/HRRN.gsd.wind,F=z._hF,x=z.x+(F?F[6]:0),y=z.y+15+(F?F[7]:-28);X.save();X.globalCompositeOperation='lighter';X.globalAlpha=Math.sin(Math.PI*Math.min(1,u*1.2));X.fillStyle='#ffffff';X.translate(x,y);X.rotate(now*2);X.fillRect(-9,-.8,18,1.6);X.fillRect(-.8,-9,1.6,18);X.restore()}
  if(z.mi&&z.mi.say)hrrSay2(z.x,z.y-(z._mtop||32),z.mi.say)}
 for(const L of RIOL)if(L.say){const o=L.sg||L.M[0];if(o)hrrSay2(o.x,o.y-34,L.say)}}
{const t0=svTalk;svTalk=function(){t0.apply(this,arguments);if(mode!='menu'&&X)try{hrrOver()}catch(e){hrrSay('over',e)}}}
// ---------- a stage swept clean (a life lost, a boss's beginning): nothing of theirs stays behind ----------
{const c0=stgClear;stgClear=function(keep){const r=c0.apply(this,arguments);if(!keep){MDCD=[];RIOL=[];NSHR=[];GSDF=[]}return r}}
// somebody a Stranger held whose Stranger is no longer there is free again
{const u0=upd;upd=function(){for(const p of PL){const z=p.mimz;if(z&&!(z.hp>0&&z.mi.st=='hold'&&zs.includes(z))){p.mimz=null;p.slk=0}}return u0.apply(this,arguments)}}
