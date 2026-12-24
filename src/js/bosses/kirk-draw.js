//# bosses/kirk-draw.js — Kirk in the last battle: his sheet (assets/bosses/kirk.png, made from the owner's two sheets), his arms and his mace, what he holds over his head, his shadow, light and lightning (Dec 24, 2026)
// z: {gx, gy the point on the ground under him, h how high he is, fa the way he faces, pose {k, u, a}, …}. z.x, z.y is the middle of his picture: what bullets and aim go for (krkAt)
const KRKH=.53,KRKM=38;   // px on the screen for one of height; from his feet up to his middle
const krkAt=z=>{z.x=z.gx;z.y=z.gy-KRKM-z.h*KRKH;return z};
// ---------- his sheet ----------
const KRKJ={{json:assets/bosses/kirk.json}},KRKI={src:'data:image/png;base64,{{asset:bosses/kirk.png}}',I:null,T:{}};
function krkImg(){if(!KRKI.I&&typeof Image!='undefined')try{KRKI.I=new Image();KRKI.I.src=KRKI.src}catch(e){KRKI.I=null}const I=KRKI.I;return I&&(I.complete||I.width)&&I.width?I:null}try{krkImg()}catch(e){}
// the whole sheet in one colour (a flash, gold): made once
function krkTint(c){if(KRKI.T[c])return KRKI.T[c];const I=krkImg();if(!I)return null;const k=pvvMk(I.width,I.height,g=>{g.drawImage(I,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=c;g.fillRect(0,0,I.width,I.height);if(c==GTSC.go){g.globalCompositeOperation='multiply';g.drawImage(I,0,0);g.globalCompositeOperation='destination-in';g.drawImage(I,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.55;g.fillStyle=GTSC.go;g.fillRect(0,0,I.width,I.height)}});return KRKI.T[c]=k}
// a frame with his feet's middle at x, y; o: {fl mirrored, rot (about his middle), s size, tint, ta how strong, a alpha}
function krkBlit(g,n,x,y,o={}){const F=KRKJ.F[n],I=krkImg();if(!F||!I)return null;const s=o.s||1,sm=g.imageSmoothingEnabled;g.save();g.imageSmoothingEnabled=false;if(o.a!=null)g.globalAlpha*=o.a;g.translate(Math.round(x),Math.round(y-KRKM*s));if(o.rot)g.rotate(o.rot);g.scale(o.fl?-s:s,s);g.drawImage(I,F[0],F[1],F[2],F[3],-F[4],-F[5]+KRKM,F[2],F[3]);if(o.tint&&o.ta>0){const T=krkTint(o.tint);if(T){g.globalAlpha*=Math.min(1,o.ta);g.drawImage(T,F[0],F[1],F[2],F[3],-F[4],-F[5]+KRKM,F[2],F[3])}}g.restore();g.imageSmoothingEnabled=sm;return F}
// where a point of the frame lies on the screen (his fists)
const krkPt=(F,i,x,y,o={})=>{const s=o.s||1,u=(F[i]-F[4])*(o.fl?-s:s),v=(F[i+1]-F[5]+KRKM)*s,c=Math.cos(o.rot||0),q=Math.sin(o.rot||0);return[x+u*c-v*q,y-KRKM*s+u*q+v*c]};
// ---------- the mace: a long wooden shaft, a steel neck, a round head with blunt flanges and spikes in turn; a gold eye in the middle that burns ----------
// (after the owner's drawing, our own design). It lies along +x; KRKMC: [where he grips it, the middle of its head]
const KRKMC=[24,96];
const krkMace=()=>gtsTx('krkmace',124,48,q=>{const m=24,D='#14101a',R=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)},hx=96;
 // dark line round everything first
 R(1,m-6,10,12,D);R(8,m-5,64,10,D);R(68,m-7,14,14,D);R(78,m-9,6,18,D);q.fillStyle=D;q.beginPath();q.arc(hx,m,14,0,7);q.fill();const spk=(a,r0,r1,w,c)=>{const C=Math.cos(a),S=Math.sin(a);q.fillStyle=c;q.beginPath();q.moveTo(hx+C*r0-S*w,m+S*r0+C*w);q.lineTo(hx+C*r1,m+S*r1);q.lineTo(hx+C*r0+S*w,m+S*r0-C*w);q.closePath();q.fill()},flg=(a,r0,r1,w,c)=>{const C=Math.cos(a),S=Math.sin(a);q.fillStyle=c;q.beginPath();q.moveTo(hx+C*r0-S*w,m+S*r0+C*w);q.lineTo(hx+C*r1-S*w*.8,m+S*r1+C*w*.8);q.lineTo(hx+C*r1+S*w*.8,m+S*r1-C*w*.8);q.lineTo(hx+C*r0+S*w,m+S*r0-C*w);q.closePath();q.fill()};
 for(let i=0;i<12;i++){const a=i/12*6.2832;i%2?spk(a,10,23.5,4.4,D):flg(a,10,20.4,4.6,D)}
 for(let i=0;i<12;i++){const a=i/12*6.2832,u=Math.sin(a)<-.1?'#a9b0be':Math.sin(a)<.4?'#7b8290':'#565c69';i%2?spk(a,10,21.6,3,u):flg(a,10,18.8,3.2,u)}
 // the shaft
 R(9,m-3.6,62,7.2,'#6f4a2a');R(9,m-3.6,62,2,'#a5764a');R(9,m+1.8,62,1.8,'#432a17');for(let i=0;i<9;i++)R(30+i*4.6,m-1+(i%3)*.8,2.6,.8,'#553719');R(12,m-4,17,8,'#3a2524');for(let i=0;i<5;i++)R(12.6+i*3.4,m-4,1.4,8,'#5c3d38');for(const x of[29,47,66]){R(x,m-4.4,3,8.8,'#d9ae4c');R(x,m-4.4,3,1.8,'#fbe79a')}
 // butt cap, neck, collar, head
 R(2,m-5,8,10,'#7b8290');R(2,m-5,8,2.6,'#c9d0dc');R(4,m+2.6,6,2.4,'#4a505c');R(69,m-5.6,12,11.2,'#7b8290');R(69,m-5.6,12,2.8,'#c9d0dc');R(69,m+3,12,2.6,'#4a505c');R(79,m-8,4,16,'#565c69');R(79,m-8,4,3,'#a9b0be');
 q.fillStyle='#565c69';q.beginPath();q.arc(hx,m,12.6,0,7);q.fill();q.fillStyle='#7b8290';q.beginPath();q.arc(hx-1.6,m-2,10,0,7);q.fill();q.fillStyle='#a9b0be';q.beginPath();q.arc(hx-3.6,m-4.4,5,0,7);q.fill();q.fillStyle=D;q.beginPath();q.arc(hx,m,7.4,0,7);q.fill();q.fillStyle='#d9ae4c';q.beginPath();q.arc(hx,m,6.2,0,7);q.fill();q.fillStyle='#fff3c4';q.beginPath();q.arc(hx,m,3.4,0,7);q.fill();for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;R(hx+Math.cos(a)*5-.7,m+Math.sin(a)*5-.7,1.6,1.6,'#8a5a14')}});
// the mace with his grip at x, y, pointing along a; s size
function krkMaceAt(g,x,y,a,s=1,al=1){const T=krkMace(),sm=g.imageSmoothingEnabled;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(x,y);g.rotate(a);g.scale(s,s);g.drawImage(T,-KRKMC[0],-24);g.restore();g.imageSmoothingEnabled=sm;return[x+Math.cos(a)*(KRKMC[1]-KRKMC[0])*s,y+Math.sin(a)*(KRKMC[1]-KRKMC[0])*s]}
const krkFist=(g,x,y)=>{g.fillStyle='#140d10';g.beginPath();g.arc(x,y,5.6,0,7);g.fill();g.fillStyle='#c98256';g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.fillStyle='#e3a476';g.beginPath();g.arc(x-1,y-1.2,2.8,0,7);g.fill()};
// an arm: black sleeve, gold cuff, fist; S the shoulder, H_ the hand, b which way the elbow goes out
function krkArm(g,S,H_,b=1){const l=15.5,dx=H_[0]-S[0],dy=H_[1]-S[1],d=Math.max(1,Math.hypot(dx,dy)),k=Math.min(d,l*2-.4)/2,e=Math.sqrt(Math.max(0,l*l-k*k)),mx=S[0]+dx/2,my=S[1]+dy/2,E=[mx-dy/d*e*b,my+dx/d*e*b],ln=(w,c,o=0)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(S[0]+o,S[1]+o);g.lineTo(E[0]+o,E[1]+o);g.lineTo(H_[0]+o,H_[1]+o);g.stroke()};g.save();g.lineCap=g.lineJoin='round';ln(11.4,'#140d10');ln(8.8,'#2a2424');ln(3,'#4d4442',-1.4);const c=[E[0]+(H_[0]-E[0])*.7,E[1]+(H_[1]-E[1])*.7],u=Math.atan2(H_[1]-E[1],H_[0]-E[0]);g.translate(c[0],c[1]);g.rotate(u);g.fillStyle='#d9a02c';g.fillRect(-1.8,-4.8,3.6,9.6);g.fillStyle='#fbe08a';g.fillRect(-1.8,-4.8,3.6,2.4);g.restore();krkFist(g,H_[0],H_[1])}
// ---------- what he shows ----------
const KRKDR=['e','se','s','sw','w','nw','n','ne'],krkOct=a=>((Math.round(a/(Math.PI/4))%8)+8)%8,krkTrn=(a,b,k)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+cl(d,-k,k)};
// the armless figure for a direction: its frame, mirrored or not
const krkBody=(a,i=0)=>{const d=KRKDR[krkOct(a)],m={sw:'se',w:'e',nw:'ne'}[d];return{n:'w'+(m||d)+i,fl:!!m,d}};
// where his shoulders are on the armless figure: [near, far] from his feet's middle
const KRKSH={s:[[-15,-45],[15,-45]],se:[[-8,-45],[13,-46]],e:[[1,-45],[5,-46]],ne:[[9,-46],[-9,-46]],n:[[15,-46],[-15,-46]],sw:[[8,-45],[-13,-46]],w:[[-1,-45],[-5,-46]],nw:[[-9,-46],[9,-46]]};
const krkGl=(g,x,y,r,c,a)=>{const q=tpGlowPic(c);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=cl(a,0,1);g.drawImage(q,x-r,y-r,r*2,r*2);g.restore()};
function krkShadow(g,z){const k=cl(1-z.h/900,.3,1),d=z.sha==null?1:z.sha;if(d<=0)return;g.save();g.fillStyle='rgba(10,6,16,'+(.46*k*d).toFixed(3)+')';g.beginPath();g.ellipse(z.gx,z.gy,26*k+z.h*.03,10*k+z.h*.012,0,0,7);g.fill();g.restore()}
// everything of him: g the picture, X_, Y_ where his feet are on it
function krkFig(g,z,now){const t=now/1000,x=z.gx,y=z.gy-z.h*KRKH,p=z.pose||{k:'hang'},u=p.u||0,o={tint:'#ffffff',ta:z.wh>0?.5:0};if(z.gold>0){o.tint=GTSC.go;o.ta=z.gold}const fl=Math.cos(z.fa)<0;let hd=null;z.mh_=null;
 const flash=o;if(p.k=='swing'||p.k=='lift'||p.k=='raise'||p.k=='plant'||p.k=='walk'||p.k=='fold'){const a=p.k=='swing'||p.k=='walk'?p.a==null?z.fa:p.a:p.k=='plant'||p.k=='fold'?Math.PI/2:z.fa,B=krkBody(p.k=='lift'||p.k=='raise'?Math.PI/2:a,p.k=='walk'?2+Math.floor((p.s||0)/17)%8:0),SH=KRKSH[B.d],bk=B.d=='n'||B.d=='ne'||B.d=='nw',S=i=>[x+SH[i][0],y+SH[i][1]];
  if(p.k=='swing'){const th=p.th,c=[x,y-38],hx=c[0]+Math.cos(th)*21,hy=c[1]+Math.sin(th)*14,sa=Math.atan2(Math.sin(th)*.78,Math.cos(th)),up=Math.sin(th)<-.15,dr=()=>{hd=krkMaceAt(g,hx-Math.cos(sa)*4,hy-Math.sin(sa)*4,sa,1);krkArm(g,S(0),[hx-Math.cos(sa)*3,hy-Math.sin(sa)*3],1);krkArm(g,S(1),[hx+Math.cos(sa)*7,hy+Math.sin(sa)*7],-1)};if(up)dr();krkBlit(g,B.n,x,y,{fl:B.fl,...flash});if(!up)dr()}
  else if(p.k=='lift'){const h=[[x-15,y-88-3*Math.sin(t*9)],[x+15,y-88-3*Math.sin(t*9+1)]];krkBlit(g,B.n,x,y,flash);krkArm(g,S(0),h[0],1);krkArm(g,S(1),h[1],-1);hd=null}
  else if(p.k=='raise'){const h=[x+17,y-84],a_=-Math.PI/2+.16+.03*Math.sin(t*20);hd=krkMaceAt(g,h[0],h[1]+4,a_,1);krkBlit(g,B.n,x,y,flash);krkArm(g,S(1),h,-1);krkArm(g,S(0),[x-20,y-24],-1)}
  else if(p.k=='plant'){krkBlit(g,B.n,x,y,flash);hd=krkMaceAt(g,x,y-26,Math.PI/2,1);hd=[x,y+20];krkArm(g,S(0),[x-3,y-22],-1);krkArm(g,S(1),[x+3,y-26],1)}
  else if(p.k=='fold'){krkBlit(g,B.n,x,y,flash);krkArm(g,S(0),[x+9,y-37],-1);krkArm(g,S(1),[x-8,y-40],1);if(z.mace)hd=krkMaceAt(g,x+22,y-12,-Math.PI/2+.5,1)}
  else{const s=Math.sin((p.s||0)/22)*6;const L=()=>krkArm(g,S(1),[S(1)[0]+(B.fl?-1:1)*s,y-22],-1),R=()=>{const h=[S(0)[0]-(B.fl?-1:1)*s*.6+(B.fl?-7:7),y-25],a_=B.fl?-Math.PI+.7:-.7;if(z.mace)hd=krkMaceAt(g,h[0],h[1],a_,1);krkArm(g,S(0),h,1)};if(bk){R();L()}else L();krkBlit(g,B.n,x,y,{fl:B.fl,...flash});if(!bk)R()}
  if(hd)z.mh_=hd;return hd}
 // the flying sheet: arms and fists are in the pictures; the mace goes into the fist in front
 let n,rot=0,f=fl,ma=null;if(p.k=='fly'){n='fly'+Math.floor(t*11)%5;let a=p.a==null?z.fa:p.a;f=Math.cos(a)<0;rot=f?Math.atan2(-Math.sin(a),-Math.cos(a)):a;rot=cl(rot,-1.12,1.12);ma=f?rot+Math.PI:rot}
 else if(p.k=='tip'){n='tip'+cl(Math.floor(u*6),0,5);ma=f?Math.PI+.35:-.35}else if(p.k=='slow'){n='slow'+cl(Math.floor(u*5),0,4)}
 else if(p.k=='rise')n='up'+cl(4+Math.floor(u*5),4,8);else if(p.k=='crouch')n='up'+(u<.4?2:3);else if(p.k=='land')n='down'+(u<.5?6:7);else if(p.k=='kneel'){n='down6';ma=f?Math.PI-1.0:1.0}else if(p.k=='sink')n='down'+Math.floor(t*6)%6;else if(p.k=='stand')n='stand'+Math.floor(t*1.6)%3;
 else{const k=[0,1,2,3,4,3,2,1][Math.floor(t*7)%8];n='hang'+k}
 if(p.rot)rot+=p.rot;const F=KRKJ.F[n];if(!F){return null}const O={fl:f,rot,...flash};if(z.trail)for(const q of z.trail)krkBlit(g,n,q[0],q[1]-q[2]*KRKH,{fl:f,rot,a:q[3]*.34,tint:'#ffd86a',ta:.8});krkBlit(g,n,x,y,O);
 if(z.mace&&F.length>7){const h=krkPt(F,6,x,y,O);if(ma==null)ma=(f?-Math.PI+1.02:-1.02)+Math.sin(t*2.2)*.05+(p.ma||0);hd=krkMaceAt(g,h[0],h[1],ma,1);krkFist(g,h[0],h[1])}z.mh_=hd;return hd}
// ---------- what he carries, over his head (any piece of the map: world/wreck.js) ----------
function krkHeld(g,z,F){if(!F||!hwCan())return;const Z=PVZ,c={x:cam.x+W/2,y:cam.y+H/2+PVK},hx=z.gx,hy=z.gy-z.h*KRKH-92,k0=1/(1-60/Z),o=[c.x+(z.gx-c.x)*k0,c.y+(z.gy-c.y)*k0],pr=(x,y,h)=>{const k=1/(1-Math.min(h,Z*.6)/Z);return[c.x+(x-c.x)*k-o[0]+hx,c.y+(y-c.y)*k-o[1]+hy]};F.x=z.gx;F.y=z.gy;F.h=60+(F.lo||0);try{wrkPose(g,F,c,Z,pr)}catch(e){krkErr('held',e)}}
// ---------- light ----------
// a bolt from [x0, y0] to [x1, y1]; sd its shape
function krkBolt(g,x0,y0,x1,y1,sd,w,al,c='#ffe9a0'){const n=Math.max(5,Math.round(Math.hypot(x1-x0,y1-y0)/34)),P=[[x0,y0]],nx=-(y1-y0),ny=x1-x0,l=Math.hypot(nx,ny)||1;for(let i=1;i<n;i++){const u=i/n,d=(wrkH(i,sd,51)-.5)*46*Math.sin(Math.PI*u)+(wrkH(i,sd,52)-.5)*14;P.push([x0+(x1-x0)*u+nx/l*d,y0+(y1-y0)*u+ny/l*d])}P.push([x1,y1]);const ln=(L,k,col,a)=>{g.globalAlpha=al*a;g.strokeStyle=col;g.lineWidth=k;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};g.save();g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';ln(P,w*3.4,'#c98a1e',.3);ln(P,w*1.7,c,.75);ln(P,w*.7,'#ffffff',1);for(let b=0;b<3;b++){const i=1+Math.floor(wrkH(b,sd,53)*(n-2)),p=P[i],a=wrkH(b,sd,54)*2.4+.4,m=26+wrkH(b,sd,55)*44,s=wrkH(b,sd,56)<.5?-1:1,Q=[p];for(let j=1;j<4;j++)Q.push([p[0]+Math.cos(a)*m*j/3*s+(wrkH(j,sd+b,57)-.5)*16,p[1]+Math.sin(a)*m*j/3]);ln(Q,w*.8,c,.7);ln(Q,w*.35,'#ffffff',.8)}g.restore()}
const krkSaid=new Set(),krkErr=(k,e)=>{if(!krkSaid.has(k)){krkSaid.add(k);try{console.warn('kirk: '+k,e&&(e.stack||e.message)||e)}catch(x){}}};
