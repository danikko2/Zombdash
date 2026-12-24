//# bosses/sea-boat.js — the SOLE SURVIVOR out at sea (the ocean fight, bosses/sea.js): a fishing boat big enough to walk about on, real 3D at any angle; her deck to stand on while she turns; the wheel, the throttle, how she handles (Dec 23, 2026)
// ---------- the boat ----------
// Coordinates: deck ones (u, v) go along her keel (u, + toward the bow) and across (v, + to starboard); h is the height over the deck. In the world she stands still: her middle is SEAC0, and the
// sea moves past below her (SEA.sx, SEA.sy: where her middle is on the sea). She only turns there (SEA.b.a). So whatever is on her deck, or shot from it, needs no knowing that she is under way.
// The water lies SEAFB lower than the deck. The world's picture is the 2.5D view's (perspective.js): a point h high is drawn at c + (p − c) / (1 − h / 1000).
const SEAL=430,SEAB=160,SEAFB=48,SEAC0=[1200,1200],SEAWW=2400,SEAF=17;   // length, beam, freeboard, her place in the world, how big that world is, how far a person's feet are under their middle (p.y)
const seaU=t=>-SEAL/2+t*SEAL,seaT=u=>(u+SEAL/2)/SEAL;
// half her width at t (0 the stern .. 1 the stem), at deck height, outside; her bulwark's height there; how much narrower she is at the waterline, and how far the stem rakes back to it
const seaHw=t=>{t=cl(t,0,1);return SEAB/2*(t<.1?.84+.16*Math.sin(t/.1*1.5708):t<.55?1:Math.pow(Math.max(0,1-Math.pow((t-.55)/.45,2.35)),.8))};
const seaBh=t=>22+(t<.14?5*Math.pow((.14-t)/.14,2):0)+(t>.48?21*Math.pow((t-.48)/.52,2):0);
const seaKw=t=>.985-(t>.66?.20*Math.pow((t-.66)/.34,1.6):0),seaRk=t=>t>.72?18*Math.pow((t-.72)/.28,2):t<.06?-3*(1-t/.06):0;
// the stations her sides are drawn from: closer together where they bend
const SEAST=[0,.04,.1,.55,.62,.69,.75,.8,.845,.885,.92,.95,.975,.992,1];
// how far feet can go: the inside of her bulwark, as half planes (she has no corner pointing inward)
const SEARIM=(()=>{const P=[],n=SEAST.length;for(let i=0;i<n;i++)P.push([seaU(SEAST[i])*(i==n-1?.985:1),Math.max(0,seaHw(SEAST[i])-5)]);const Q=P.concat(P.slice(0,-1).reverse().map(p=>[p[0],-p[1]]));Q[0][0]+=4;Q[Q.length-1][0]+=4;
 return Q.map((a,i)=>{const b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{a,b,l,n:[-(b[1]-a[1])/l,(b[0]-a[0])/l]}}).filter(e=>e.l>.5)})();
// what stands on her deck, for feet: boxes [u0, v0, u1, v1] and round things [u, v, r]
const SEAHS={u0:40,u1:118,v:34,w:5,d0:-16,d1:16,s0:52,s1:82};   // the wheelhouse: from u0 to u1, v to each side, its walls' thickness, the door aft (v), the door to starboard (u)
const SEAWH={u:97,v:0,at:[84,0],r:34};                          // the wheel; where who steers stands; how near one must be to take it
const SEABX=(()=>{const H=SEAHS;return[[-SEAL/2,-SEAB/2,-172,SEAB/2],                                                        // the net drum, the gallows, what lies about them
 [-150,-78,-96,-53],[-142,52,-82,78],[-58,-78,-26,-60],                                                                          // crates, the bathtub, a locker to sit on
 [H.u0,-H.v,H.u0+H.w,H.d0],[H.u0,H.d1,H.u0+H.w,H.v],[H.u0,-H.v,H.u1,-H.v+H.w],[H.u0,H.v-H.w,H.s0,H.v],[H.s1,H.v-H.w,H.u1,H.v],[H.u1-H.w-13,-H.v,H.u1,H.v]]})(),SEARO=[[158,0,13],[199,0,15]];   // the house's walls (the last: the front one with the console), the winch, the stem
const seaIn=(u,v,m=0)=>SEARIM.every(e=>(u-e.a[0])*e.n[0]+(v-e.a[1])*e.n[1]<=-m);
const seaHouse=(u,v,m=0)=>u>SEAHS.u0-m&&u<SEAHS.u1+m&&Math.abs(v)<SEAHS.v+m;
// somebody r wide at (u, v): where they may stand, nearest to it
function seaKeep(u,v,r=9){for(let k=0;k<4;k++){let mv=0;
  for(const b of SEABX){const x=cl(u,b[0],b[2]),y=cl(v,b[1],b[3]),dx=u-x,dy=v-y,d=Math.hypot(dx,dy);if(d>=r)continue;mv=1;if(d>.01){u+=dx/d*(r-d);v+=dy/d*(r-d)}else{const o=[[u-b[0]+r,-1,0],[b[2]-u+r,1,0],[v-b[1]+r,0,-1],[b[3]-v+r,0,1]].filter(q=>seaIn(u+q[1]*q[0],v+q[2]*q[0],2)).sort((a,c)=>a[0]-c[0])[0]||[r,1,0];u+=o[1]*o[0];v+=o[2]*o[0]}}
  for(const c of SEARO){const dx=u-c[0],dy=v-c[1],d=Math.hypot(dx,dy)||.01;if(d<r+c[2]){mv=1;u=c[0]+dx/d*(r+c[2]);v=c[1]+dy/d*(r+c[2])}}
  for(const e of SEARIM){const d=(u-e.a[0])*e.n[0]+(v-e.a[1])*e.n[1]+r;if(d>.001){u-=e.n[0]*d;v-=e.n[1]*d;mv=1}}
  if(!mv)break}return[u,v]}
// thrown d px across her deck (du, dv: which way there): along what stands in the way, never through it
function seaThrow(u,v,du,dv,d,r=9){const l=Math.hypot(du,dv)||1;for(let i=0;i<d;i+=5)[u,v]=seaKeep(u+du/l*5,v+dv/l*5,r);return[u,v]}
// deck to world and back
const seaCS=()=>{const b=SEA.b;return[Math.cos(b.a),Math.sin(b.a)]},seaW=(u,v)=>{const[c,s]=seaCS();return[SEAC0[0]+u*c-v*s,SEAC0[1]+u*s+v*c]},seaD=(x,y)=>{const[c,s]=seaCS(),X_=x-SEAC0[0],Y_=y-SEAC0[1];return[X_*c+Y_*s,-X_*s+Y_*c]};
// sea to world and back (the water is lower: what floats is drawn with that, seaPr)
const seaO=(x,y)=>[SEAC0[0]+x-SEA.sx,SEAC0[1]+y-SEA.sy],seaS=(x,y)=>[x-SEAC0[0]+SEA.sx,y-SEAC0[1]+SEA.sy];

// ================= how she handles =================
const seaTurn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const seaBoat=a=>({a,r:0,vx:0,vy:0,th:0,hv:0,hw:0,pt:0,pw:0,ro:0,rw:0,kp:0,kr:0,kh:0,eng:0});
// one step. ctl: what the wheel gets, {x, y} how far the stick is pushed (−1 .. 1, the way on the screen), or null: nobody steers and George holds her on a slow circle
function seaDrive(dt,ctl){const C=SEAC,b=SEA.b,D=Math.PI/180;let th=0,want=null,rate=0;const c0=Math.cos(b.a),s0=Math.sin(b.a),fw=b.vx*c0+b.vy*s0,k=cl(Math.abs(fw)/C.bv,0,1),top=(C.br0+(C.br-C.br0)*Math.min(1,k*1.35))*D;
 if(ctl){const m=Math.min(1,Math.hypot(ctl.x,ctl.y));if(+C.st===1){th=-ctl.y;if(th<0)th*=.45;rate=ctl.x*top*(fw<-4?-1:1)}else if(m>.12){want=Math.atan2(ctl.y,ctl.x);const d=seaTurn(b.a,want);rate=cl(d*3.2,-top,top);
   // (turned far away from where she is to go: less gas, so she comes round in a small circle)
   th=m*(Math.abs(d)>1.9?.55:Math.abs(d)>1.1?.8:1)}}
 else if(SEA.gst){want=SEA.gst.a;th=SEA.gst.v/C.bv;const d=seaTurn(b.a,want);const q=SEA.gst.q?1:.7;rate=cl(d*(SEA.gst.q?3:1.6),-top*q,top*q)}
 else{th=C.gv/C.bv;rate=C.gr*D*(SEA.gdir||1)}
 b.th+=cl(th-b.th,-dt*2.6,dt*2.2);b.r+=(rate-b.r)*Math.min(1,dt*3.4);b.a+=b.r*dt;if(b.a>Math.PI)b.a-=Math.PI*2;else if(b.a<-Math.PI)b.a+=Math.PI*2;
 // thrust along her keel; the water slows her along it a little, across it a lot, but not at once: she slides in a turn
 const c=Math.cos(b.a),s=Math.sin(b.a);let f=b.vx*c+b.vy*s,l=-b.vx*s+b.vy*c;const to=b.th*C.bv,up=C.bv/Math.max(.2,C.ba),dn=C.bv/Math.max(.2,C.bd);f+=cl(to-f,-dn*dt,(f<0?dn:up)*dt);l*=Math.exp(-dt/Math.max(.05,C.bs));b.vx=f*c-l*s;b.vy=f*s+l*c;b.f=f;b.l=l;
 // what pulls at her (SEA.pull: a blow, gone again by itself; SEA.flow: a whirlpool, as long as it lasts): its own speed on top
 const P_=SEA.pull||{x:0,y:0};const Q_=SEA.flow||{x:0,y:0};SEA.sx+=(b.vx+P_.x+Q_.x)*dt;SEA.sy+=(b.vy+P_.y+Q_.y)*dt;P_.x*=Math.exp(-dt*1.6);P_.y*=Math.exp(-dt*1.6);SEA.pull=P_;
 b.eng+=(Math.abs(b.th)-b.eng)*Math.min(1,dt*3)}
// how she lies on the water: the swell under her bow and stern, port and starboard, through springs; kp, kr, kh: knocks (a claw, a wave), which die away
function seaRock(dt){const b=SEA.b,[c,s]=seaCS(),at=(u,v)=>seaSwell(SEA.sx+u*c-v*s,SEA.sy+u*s+v*c,SEA.t),B=at(150,0),S_=at(-150,0),L=at(0,-60),R_=at(0,60),k=SEA.rk==null?1:SEA.rk;
 const sp=(q,w,to,f,d)=>{b[w]+=((to-b[q])*f-b[w]*d)*dt;b[q]+=b[w]*dt};sp('hv','hw',(B+S_+L+R_)/4*k+b.kh,30,7);sp('pt','pw',cl((B-S_)/300*1.1*k,-.12,.12)+b.kp+b.th*.012,26,6);sp('ro','rw',cl((L-R_)/120*.8*k,-.12,.12)+b.kr+b.r*.05,24,5);
 const g=Math.exp(-dt*3.2);b.kp*=g;b.kr*=g;b.kh*=g}
// the height of her deck where somebody stands, with the sea under her (drawn only: 1 to 3 px, more on a big wave)
const seaDh=(u,v)=>{const b=SEA.b;return b.hv+u*b.pt-v*b.ro};
// a knock from (u, v): she dips there (k px)
function seaKnock(u,v,k){const b=SEA.b;b.pw-=u/200*k*.03;b.rw+=v/80*k*.04;b.hw-=k*2.2}

// ================= her body, built once =================
// a little box of tools for faces: P their points [u, v, h], n the way they look, c their colour, tx a picture on them (O its corner, U and V one pixel of it along and down), ln: a thin line round
// them. L: layers, drawn one after another (things on top of things), each layer's faces from the far ones to the near ones
function seaKit(){const K={L:[[]]};const F=()=>K.L[K.L.length-1],add=(P,n,c,o)=>{const m=[0,0,0];for(const p of P)for(let i=0;i<3;i++)m[i]+=p[i]/P.length;F().push(Object.assign({P,n,c,m,ln:1},o));return K};K.add=add;K.layer=()=>{K.L.push([]);return K};
 const pic=(o,a,b,h0,h1)=>o?{tx:o,O:[a[0],a[1],h1],U:[(b[0]-a[0])/o.width,(b[1]-a[1])/o.width,0],V:[0,0,-(h1-h0)/o.height]}:null;
 // T: pictures {t: the top (its left toward port, its upper edge aft), a: aft, f: forward, p: port, s: starboard}
 K.box=(u0,u1,v0,v1,h0,h1,top,side,T={})=>{add([[u0,v0,h1],[u1,v0,h1],[u1,v1,h1],[u0,v1,h1]],[0,0,1],top,T.t?{tx:T.t,O:[u0,v0,h1],U:[(u1-u0)/T.t.width,0,0],V:[0,(v1-v0)/T.t.height,0]}:null);const S_=(a,b,n,t)=>add([[...a,h0],[...b,h0],[...b,h1],[...a,h1]],n,side,pic(t,a,b,h0,h1));S_([u0,v0],[u0,v1],[-1,0,0],T.a);S_([u1,v1],[u1,v0],[1,0,0],T.f);S_([u1,v0],[u0,v0],[0,-1,0],T.p);S_([u0,v1],[u1,v1],[0,1,0],T.s);return K};
 K.cyl=(u,v,r,h0,h1,top,side,n=12,r1=r)=>{const A=i=>i/n*6.28319,p=(i,h,q)=>[u+Math.cos(A(i))*q,v+Math.sin(A(i))*q,h];for(let i=0;i<n;i++){const m=A(i+.5);add([p(i,h0,r),p(i+1,h0,r),p(i+1,h1,r1),p(i,h1,r1)],[Math.cos(m),Math.sin(m),0],side,{ln:0})}if(r1>.5)add(Array.from({length:n},(_,i)=>p(i,h1,r1)),[0,0,1],top,{ln:1});return K};
 // a drum lying across her (its axle along v)
 K.drum=(u,v0,v1,h,r,side,cap,n=14)=>{const p=(i,v)=>[u+Math.cos(i/n*6.28319)*r,v,h+Math.sin(i/n*6.28319)*r];for(let i=0;i<n;i++){const m=(i+.5)/n*6.28319;add([p(i,v0),p(i,v1),p(i+1,v1),p(i+1,v0)],[Math.cos(m),0,Math.sin(m)],i%2?side:pcSh(side,.9),{ln:0})}for(const[v,d]of[[v0,-1],[v1,1]])add(Array.from({length:n},(_,i)=>p(i,v)),[0,d,0],cap);return K};
 // a bar from a to b, w thick
 K.rod=(a,b,w,c,o)=>{for(const f of pvvRod(a,b,w,c).slice(0,(o&&o.end)?6:4))add(f.P,f.n,c,{ln:0});return K};
 // a ball: not faces, two rounds and a light (seaFaces)
 K.ball=(u,v,h,r,c)=>{F().push({ball:r,m:[u,v,h],n:[0,0,1],c});return K};
 // a ring (a tyre, a life ring): its middle c, the way its axle points (0 along u, 1 along v, 2 up), big and small radius, cf(i) its colour
 K.ring=(c,ax,R,r,cf,n=12)=>{const at=(a,q)=>{const x=Math.cos(a)*q,y=Math.sin(a)*q;return ax==0?[c[0],c[1]+x,c[2]+y]:ax==1?[c[0]+x,c[1],c[2]+y]:[c[0]+x,c[1]+y,c[2]]},N=ax==0?[1,0,0]:ax==1?[0,1,0]:[0,0,1];for(const d of ax==2?[1]:[-1,1])for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,o=N.map(q=>q*d*r*.7),P=[at(a,R-r),at(b,R-r),at(b,R+r),at(a,R+r)].map(p=>p.map((q,j)=>q+o[j]));add(P,N.map(q=>q*d),cf(i),{ln:0})}return K};
 return K}
const SEACOL={hull:'#a5402f',boot:'#4c1c1a',rub:'#33241e',strake:'#e6e0cc',in:'#d3cab0',cap:'#efe9d6',deck:'#8f6d4b',roof:'#8a3a2e',wall:'#e6e0cc',trim:'#c0b494'};
const seaTx=(k,w,h,f)=>whTx('sea|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f);
// ---- the deck, one picture, twice as fine: planks along her keel, a caulked seam between them, the hatch of the fish hold, stains, rope; the shade under what stands on it ----
let SEADK=null;const SEADS=2,SEADM=6;
function seaDeckPic(){if(SEADK)return SEADK;const s=SEADS,m=SEADM,w=SEAL+m*2,h=SEAB+m*2,cv=pvvMk(w*s,h*s,()=>{}),q=cv.getContext('2d'),H_=(a,b,c=0)=>pvHash(a,b,7301+c),D=SEACOL.deck;q.scale(s,s);q.translate(m+SEAL/2,m+SEAB/2);
 q.beginPath();SEAST.forEach((t,i)=>{const x=seaU(t),y=seaHw(t)-1;i?q.lineTo(x,y):q.moveTo(x,y)});SEAST.slice().reverse().forEach(t=>q.lineTo(seaU(t),-seaHw(t)+1));q.closePath();q.save();q.clip();
 const R=(c,x,y,a,b)=>{q.fillStyle=c;q.fillRect(x,y,a,b)};R(D,-SEAL/2,-SEAB/2,SEAL,SEAB);
 for(let j=0,y=-SEAB/2;y<SEAB/2;y+=8,j++){let x=-SEAL/2-H_(j,1)*70;while(x<SEAL/2){const l=58+H_(j,Math.round(x))*52,k=.9+H_(j,Math.round(x),1)*.2;R(pcSh(D,k),x,y,l,8);if(H_(j,Math.round(x),2)<.5)for(let i=0;i<3;i++)R('rgba(60,38,24,.16)',x+4+H_(j,i,3)*(l-20),y+1.5+H_(j,i,4)*4.5,12+H_(i,j,5)*16,.6);R('rgba(38,24,18,.62)',x+l-.7,y,.8,8);for(const e of[2,l-3.4])for(const f of[1.7,5.4])R('rgba(40,26,20,.5)',x+e,y+f,.9,.9);x+=l}R('rgba(38,24,18,.6)',-SEAL/2,y-.45,SEAL,.9);R('rgba(255,236,200,.10)',-SEAL/2,y+.6,SEAL,.7)}
 // worn paler where people walk, darker where water stands and fish were cut up
 for(let i=0;i<46;i++){const x=-165+H_(i,2)*200,y=-46+H_(i,3)*92;R('rgba(255,232,196,.05)',x,y,20+H_(i,4)*50,3+H_(i,5)*9)}for(let i=0;i<26;i++){const x=-SEAL/2+H_(i,6)*SEAL,y=(H_(i,7)<.5?-1:1)*(40+H_(i,8)*34);q.fillStyle='rgba(34,26,26,.10)';q.beginPath();q.ellipse(x,y,10+H_(i,9)*24,3+H_(i,10)*7,0,0,7);q.fill()}for(const[x,y,r]of[[-120,-26,17],[-104,18,12],[-24,40,10],[8,-52,13]]){q.fillStyle='rgba(120,30,28,.12)';q.beginPath();q.ellipse(x,y,r,r*.6,.4,0,7);q.fill();q.beginPath();q.ellipse(x+r*.7,y+3,r*.5,r*.24,0,0,7);q.fill()}
 // the hatch of the fish hold: flush boards in an iron frame, two rings to lift them by
 {const[x0,y0,x1,y1]=[-66,-25,-14,25];R('rgba(20,14,14,.45)',x0-3,y0-3,x1-x0+7,y1-y0+7);R('#5b5f63',x0-3,y0-3,x1-x0+6,y1-y0+6);R('#8b9196',x0-3,y0-3,x1-x0+6,1.4);R('#3a3d42',x0-1,y0-1,x1-x0+2,y1-y0+2);for(let i=0;i<4;i++){const y=y0+i*12.5;R(['#7a5a3c','#806042','#74553a','#7d5d3f'][i],x0,y,x1-x0,12);R('rgba(255,232,196,.12)',x0,y,x1-x0,1);R('rgba(30,18,14,.5)',x0,y+11.4,x1-x0,1)}for(const x of[-54,-26]){q.strokeStyle='#26282c';q.lineWidth=1.8;q.beginPath();q.arc(x,0,4,0,7);q.stroke();q.strokeStyle='#9aa0a6';q.lineWidth=.8;q.beginPath();q.arc(x-.4,-.4,4,0,7);q.stroke()}q.save();q.translate(-40,-15.6);kpText(q,'HOLD · MIND YOUR HEAD',0,0,46,4.6,'rgba(236,224,196,.62)');q.restore()}
 // rope coiled on the planks, a length of it running off; a rubber mat before the wheelhouse door; the foredeck's anchor plate
 const coil=(x,y,r,c)=>{for(let k=0;k<4;k++){const a=r-k*2.6;if(a<2)break;q.strokeStyle='rgba(30,20,16,.55)';q.lineWidth=2.7;q.beginPath();q.arc(x+.5,y+.9,a,0,7);q.stroke();q.strokeStyle=c;q.lineWidth=1.9;q.beginPath();q.arc(x,y,a,0,7);q.stroke();q.strokeStyle='rgba(60,40,26,.4)';q.lineWidth=1.9;q.setLineDash([.7,2.2]);q.beginPath();q.arc(x,y,a,0,7);q.stroke();q.setLineDash([])}};
 q.strokeStyle='rgba(30,20,16,.5)';q.lineWidth=2.6;q.beginPath();q.moveTo(-9,-66);q.quadraticCurveTo(10,-60,22,-68);q.stroke();q.strokeStyle='#c9b98e';q.lineWidth=1.8;q.beginPath();q.moveTo(-9,-67);q.quadraticCurveTo(10,-61,22,-69);q.stroke();coil(-14,-65,10,'#c9b98e');coil(134,44,8,'#a9a48e');
 R('rgba(20,14,14,.4)',17,-14.5,20,30);R('#2f3238',16,-15,20,30);for(let i=0;i<9;i++)R('rgba(255,255,255,.07)',17,-13.5+i*3.2,18,1.2);
 for(const[u,v]of[[178,-9],[178,9]]){R('#54585d',u-7,v-5,14,10);R('#7f868c',u-7,v-5,14,1.4)}
 // boot prints from the hold to the door, wet
 for(let i=0;i<9;i++){const x=-8+i*4.6-(i>4?14:0);void x}
 // inside the house: a lighter floor
 {const H=SEAHS;R('#6f5a44',H.u0,-H.v,H.u1-H.u0,H.v*2);for(let x=H.u0;x<H.u1;x+=12)for(let y=-H.v;y<H.v;y+=12)if((Math.round((x-H.u0)/12)+Math.round((y+H.v)/12))%2)R('rgba(20,14,14,.16)',x,y,12,12);R('rgba(16,10,12,.32)',H.u0,-H.v,H.u1-H.u0,7);R('rgba(16,10,12,.2)',H.u1-28,-H.v,28,H.v*2)}
 // the shade along her bulwark and under what stands there
 q.lineJoin='round';for(const[lw,a]of[[26,.08],[17,.10],[9,.16],[4,.2]]){q.strokeStyle='rgba(18,10,14,'+a+')';q.lineWidth=lw;q.beginPath();SEAST.forEach((t,i)=>{const x=seaU(t),y=seaHw(t)-4;i?q.lineTo(x,y):q.moveTo(x,y)});SEAST.slice().reverse().forEach(t=>q.lineTo(seaU(t),-seaHw(t)+4));q.closePath();q.stroke()}
 for(const b of SEABX.slice(1,4).concat([[SEAHS.u0,-SEAHS.v,SEAHS.u1,SEAHS.v]]))for(const[g,a]of[[7,.10],[4,.14],[2,.2]]){q.fillStyle='rgba(16,10,14,'+a+')';q.beginPath();q.rect(b[0]-g*.4,b[1]-g*.4,b[2]-b[0]+g*1.6,b[3]-b[1]+g*1.6);q.rect(SEAHS.u0+5,-SEAHS.v+5,b[0]==SEAHS.u0?SEAHS.u1-SEAHS.u0-10:0,b[0]==SEAHS.u0?SEAHS.v*2-10:0);q.fill('evenodd')}for(const c of SEARO.slice(0,1))for(const g of[7,3]){q.fillStyle='rgba(16,10,14,.16)';q.beginPath();q.arc(c[0]+2,c[1]+2,c[2]+g,0,7);q.fill()}
 q.restore();return SEADK=cv}
// ---- what stands on it: pieces {id, f: its foot (a convex outline [u, v]…), h: how high, L: its layers of faces, w: a wall of the house (goes see-through), r: its roof} ----
let SEAPC=null;const seaRect=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
function seaPieces(){if(SEAPC)return SEAPC;const L=[],put=(id,f,h,K,o)=>L.push(Object.assign({id,f,h,L:K.L.filter(q=>q.length)},o)),C=SEACOL,H=SEAHS;
 // the stern: a steel gallows, the net on its drum between two yellow cheeks, heaps of net and floats beside it
 {const K=seaKit();for(const s of[-1,1]){K.box(-204,-196,s*52-4,s*52+4,0,62,'#a9b0b6','#7f868c');K.rod([-198,s*52,58],[-178,s*46,20],3.4,'#7f868c')}K.layer().box(-205,-195,-58,58,62,69,'#c2c9ce','#8f969c');K.layer();for(const v of[-24,24])K.cyl(-200,v,4,55,62,'#3b3e46','#2a2c32',8);for(const v of[-40,40])K.cyl(-193,v,4.4,60,65,'#fff0c0','#ffe9a0',9);K.layer();for(const v of[-24,24])K.rod([-200,v,55],[-192,v*.8,26],1.2,'#26262c');put('gallows',seaRect(-206,-58,-194,58),69,K)}
 {const K=seaKit();for(const v of[-38,34])K.box(-196,-172,v,v+4,0,33,'#eab83a','#b98a22');K.layer().drum(-184,-34,34,19,15,'#4f8a80','#2f5650');for(let i=0;i<5;i++)K.drum(-184,-30+i*14,-26+i*14,19,15.6,i%2?'#c9b98e':'#3f7168','#3f7168');put('drum',seaRect(-197,-38,-171,38),35,K)}
 for(const s of[-1,1]){const K=seaKit(),R=k=>pvHash(k,s+3,7411);for(let i=0;i<3;i++)K.cyl(-186+R(i)*10-5,s*(60+R(i+9)*8-4),9.5-i*1.4,i*3.6,i*3.6+4.4,['#4a7f78','#3f6f68','#56908a'][i%3],'#2f5650',8);K.layer();for(let i=0;i<6;i++)K.ball(-190+R(i+20)*18,s*(54+R(i+30)*17),13+R(i+40)*5,4,i%3?'#e8923a':'#e2dccb');put('net'+s,seaRect(-198,s>0?48:-76,-172,s>0?76:-48),22,K)}
 // crates of fish nobody landed, port side
 {const K=seaKit(),cr=(u,v,h,c,w=25,d=22)=>{const lid=seaTx('lid'+c,25,22,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,pcSh(c,.5),2,2,W_-4,H_-4);for(let i=0;i<9;i++){spR(q,['#a9b8c0','#8fa2ac','#c08a7a'][i%3],3+pvHash(i,1,7420)*(W_-12),3+pvHash(i,2,7420)*(H_-8),7,2.4);spR(q,'#dfe6ea',4+pvHash(i,1,7420)*(W_-12),3+pvHash(i,2,7420)*(H_-8),2,.9)}spR(q,pcSh(c,1.2),0,0,W_,1.4)}),sd=seaTx('crs'+c,25,11,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,pcSh(c,1.18),0,0,W_,1.6);spR(q,pcSh(c,.6),W_*.32,3,W_*.36,2.6);for(let x=3;x<W_;x+=6)spR(q,pcSh(c,.82),x,H_-4,1,4)});K.box(u,u+w,v,v+d,h,h+11,c,c,{t:lid,a:sd,f:sd,p:sd,s:sd})};cr(-149,-76,0,'#3f7ea6');cr(-122,-75.5,0,'#d8682a');K.layer();cr(-148,-76.5,11,'#d8682a');put('crates',seaRect(-150,-78,-96,-53),22,K)}
 // George's bathtub, starboard side: enamel, on its feet; he keeps everything in it
 {const K=seaKit(),u0=-141,u1=-83,v0=53,v1=77,uM=(u0+u1)/2,vM=(v0+v1)/2,n=14,el=(k,h)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28319,c=Math.cos(a),s=Math.sin(a);return[uM+Math.sign(c)*Math.pow(Math.abs(c),.62)*(u1-u0)/2*k,vM+Math.sign(s)*Math.pow(Math.abs(s),.62)*(v1-v0)/2*(k-.04),h]}),rim=el(1.02,24),in_=el(.88,24),bot=el(.8,4),mid=el(.94,13);
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.cyl(uM+a*21,vM+b*7,3,0,6,'#d8b060','#9a7a3a',7);K.layer();for(const[A,B_]of[[bot,mid],[mid,rim]])for(let i=0;i<n;i++){const j=(i+1)%n,a=(i+.5)/n*6.28319;K.add([A[i],A[j],B_[j],B_[i]],[Math.cos(a),Math.sin(a),-.15],'#e4e7e6',{ln:0})}K.layer();K.add(in_.map(p=>[p[0],p[1],17]),[0,0,1],'#8a9298',{ln:0});
  // what is in it: tins, a belt of shells, a boot, a rubber glove
  K.layer().box(-134,-120,57,68,17,23,'#6f8240','#4e5c2c').box(-117,-104,61,72,17,22,'#c9a23a','#8d6d1e').cyl(-97,62,4,17,24,'#c0392b','#7a1f18',9).cyl(-90,68,3,17,22,'#9aa0a6','#63686e',8);K.layer();for(let i=0;i<n;i++){const j=(i+1)%n;K.add([rim[i],rim[j],in_[j],in_[i]],[0,0,1],i%5?'#ffffff':'#eef2f2',{ln:0})}K.layer();K.rod([-86,65,24],[-86,65,31],2,'#d8b060').rod([-86,65,31],[-92,65,31],2,'#d8b060');put('tub',seaRect(u0,v0,u1,v1),26,K)}
 // a locker to sit on, port side
 {const K=seaKit(),t=seaTx('lock',32,18,(q,W_,H_)=>{spR(q,'#b98a52',0,0,W_,H_);for(let y=4;y<H_;y+=5)spR(q,'rgba(60,34,18,.4)',0,y,W_,.8);spR(q,'#d9b07a',0,0,W_,1.2);spR(q,'#3b3e46',W_/2-3,H_-3,6,3)});K.box(-58,-26,-78,-60,0,17,'#b98a52','#8a6236',{t});put('locker',seaRect(-58,-78,-26,-60),17,K)}
 // the anchor winch on the foredeck, the stem's bollard and the anchor's shaft
 {const K=seaKit();K.box(147,169,-9,9,0,5,'#5b6166','#3b3e46');K.layer().drum(158,-8,8,12,8.5,'#8f959b','#5c6166',12);for(const v of[-12,9])K.drum(158,v,v+3,12,11.5,'#c0392b','#8a2a20',14);K.layer().rod([158,13,12],[158,16,22],2.4,'#d8d2c0');put('winch',[[145,-13],[171,-13],[171,13],[145,13]],24,K)}
 {const K=seaKit();K.cyl(192,-6,3.4,0,15,'#5b6166','#33363c',9).cyl(192,6,3.4,0,15,'#5b6166','#33363c',9);K.layer().rod([192,-10,12],[192,10,12],3.4,'#5b6166');put('bitts',seaRect(188,-10,196,10),16,K)}
 // ---- the wheelhouse: walls 5 thick with windows and two doorways, the console, the wheel; its roof with mast, radar, horn, a raft ----
 const hh=92,wn=(w,n,lit,o={})=>seaTx('wn'+[w,n,lit,o.d||0,o.nm||0].join(),w*2,hh*2,(q,W_,H_)=>{q.scale(2,2);const W2=W_/2,H2=H_/2;spR(q,C.wall,0,0,W2,H2);spR(q,pcSh(C.wall,1.1),0,0,W2,1.6);for(let y=60;y<H2;y+=9)spR(q,'rgba(120,104,72,.22)',0,y,W2,.8);spR(q,C.roof,0,H2-13,W2,13);spR(q,pcSh(C.roof,1.18),0,H2-13,W2,1);spR(q,'rgba(20,12,12,.4)',0,H2-2.4,W2,2.4);const p=W2/n;for(let i=0;i<n;i++){const x=i*p+3,l=lit===i;spR(q,'#26221f',x-1.2,13,p-3.6,31);spR(q,l?'#eab95e':'#1f2d37',x,14.4,p-6,28);spR(q,l?'#f8dc9a':'#4d6a78',x+1,15.4,(p-6)*.42,11);spR(q,l?'#fff2c8':'#7f9aa6',x+1,15.4,(p-6)*.18,7);spR(q,'#f2ecda',x-2,44.4,p-2,2.2)}for(let i=0;i<W2/7;i++)spR(q,'rgba(130,76,44,.28)',pvHash(i,w,7430)*W2,47+pvHash(i,n,7431)*20,1.4,4+pvHash(i,3,7432)*18);if(o.nm)kpText(q,o.nm,W2/2,60,W2-8,9,'#26303a','Arial Black, Impact, Arial, sans-serif')});
 const inn=(w)=>seaTx('win'+w,w,hh,(q,W_,H_)=>{spR(q,'#b9a582',0,0,W_,H_);for(let y=48;y<H_;y+=6)spR(q,'rgba(70,46,26,.35)',0,y,W_,.8);const n=Math.max(1,Math.round(W_/24)),p=W_/n;for(let i=0;i<n;i++){spR(q,'#2a2624',i*p+2,13,p-4,30);spR(q,'#3a5260',i*p+3,14,p-6,28)}});
 const wall=(id,u0,v0,u1,v1,T)=>{const K=seaKit();K.box(u0,u1,v0,v1,0,hh,'#cfc6ac',C.wall,T);put(id,seaRect(u0,v0,u1,v1),hh,K,{w:1})},hd=(id,u0,v0,u1,v1)=>{const K=seaKit();K.box(u0,u1,v0,v1,74,hh,'#cfc6ac',C.wall);put(id,seaRect(u0,v0,u1,v1),hh,K,{w:1,hd:1})},T=H.w,wd=H.v+H.d0;
 wall('hP',H.u0,-H.v,H.u1,-H.v+T,{p:wn(H.u1-H.u0,3,1),s:inn(H.u1-H.u0)});wall('hF',H.u1-T,-H.v+T,H.u1,H.v-T,{f:wn(H.v*2-T*2,3,-1),a:inn(H.v*2-T*2)});wall('hA0',H.u0,-H.v+T,H.u0+T,H.d0,{a:wn(wd-T,1,-1),f:inn(wd-T)});wall('hA1',H.u0,H.d1,H.u0+T,H.v-T,{a:wn(wd-T,1,0),f:inn(wd-T)});wall('hS0',H.u0,H.v-T,H.s0,H.v,{s:wn(H.s0-H.u0,1,-1,{d:1}),p:inn(H.s0-H.u0)});wall('hS1',H.s1,H.v-T,H.u1,H.v,{s:wn(H.u1-H.s1,1,0,{d:2}),p:inn(H.u1-H.s1)});hd('hA',H.u0,H.d0,H.u0+T,H.d1);hd('hS',H.s0,H.v-T,H.s1,H.v);
 {const K=seaKit(),top=seaTx('cons',13,62,(q,W_,H_)=>{spR(q,'#5a4332',0,0,W_,H_);spR(q,'#6f5540',0,0,1.4,H_);for(const[y,c]of[[6,'#8fd16a'],[14,'#ffcf40'],[50,'#ff7a5c']]){q.fillStyle='#17181c';q.beginPath();q.arc(7,y,3.6,0,7);q.fill();q.strokeStyle='#c9a46a';q.lineWidth=.8;q.stroke();q.strokeStyle=c;q.beginPath();q.moveTo(7,y);q.lineTo(9,y-2);q.stroke()}spR(q,'#101a16',3,24,8,14);spR(q,'#4ae08a',4,26,6,1);spR(q,'#2a8a5a',5,30,4,1);spR(q,'#4ae08a',6,33,2,2)}),fr=seaTx('conf',62,33,(q,W_,H_)=>{spR(q,'#5a4332',0,0,W_,H_);for(let x=0;x<W_;x+=15.5)spR(q,'rgba(20,12,10,.4)',x,3,.9,H_);spR(q,'#c9a46a',6,12,5,2)});K.box(H.u1-T-13,H.u1-T,-H.v+T,H.v-T,0,33,'#5a4332','#4a3628',{t:top,a:fr});put('console',seaRect(H.u1-T-13,-H.v+T,H.u1-T,H.v-T),33,K,{in:1})}
 {const K=seaKit(),W_=SEAWH.u,n=16;K.rod([W_+3,0,0],[W_+3,0,30],3,'#8a6236');K.layer();for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,p=(q,r)=>[W_,Math.cos(q)*r,31+Math.sin(q)*r];K.add([p(a,9.4),p(b,9.4),p(b,12.6),p(a,12.6)],[-1,0,.35],i%2?'#b07a48':'#9a683a',{ln:0,two:1})}for(let i=0;i<4;i++){const a=i/4*Math.PI,p=k=>[W_-.4,Math.cos(a)*k,31+Math.sin(a)*k];K.rod(p(-16),p(16),1.9,'#c98f58')}K.layer().cyl(W_-1,0,2.6,29,33,'#e8c56a','#b98a2a',8);put('wheel',seaRect(W_-2,-13,W_+5,13),44,K,{in:1})}
 {const K=seaKit(),o=6,rf=seaTx('roof',90*2,84*2,(q,W2,H2)=>{q.scale(2,2);const w=90,h=84;spR(q,C.roof,0,0,w,h);for(let x=0;x<w;x+=11)spR(q,'rgba(20,8,10,.16)',x,0,1,h);spR(q,pcSh(C.roof,1.2),0,0,w,1.6);spR(q,pcSh(C.roof,1.12),0,0,1.6,h);spR(q,'rgba(20,8,10,.3)',0,h-2,w,2);for(let i=0;i<30;i++)spR(q,'rgba(20,8,10,.08)',pvHash(i,1,7440)*w,pvHash(i,2,7440)*h,8+pvHash(i,3,7440)*18,2+pvHash(i,4,7440)*4);kpText(q,'SOLE',w*.5+3,h*.36,50,19,'#f0e8d2','Arial Black, Impact, Arial, sans-serif','rgba(30,10,10,.5)');kpText(q,'SURVIVOR',w*.5+3,h*.62,72,19,'#f0e8d2','Arial Black, Impact, Arial, sans-serif','rgba(30,10,10,.5)');for(let i=0;i<9;i++)spR(q,'rgba(20,8,10,.35)',pvHash(i,5,7440)*w,pvHash(i,6,7440)*h,2.4,1.4)});
  K.box(H.u0-o,H.u1+o,-H.v-o,H.v+o,hh,hh+5,C.roof,'#5e241d',{t:rf});put('roof',seaRect(H.u0-o,-H.v-o,H.u1+o,H.v+o),hh+5,K,{r:1})}
 {const K=seaKit(),z=hh+5;K.box(64,98,27,38,z,z+8,'#e2dccb','#b0a88e');K.box(65,97,28,37,z+8,z+9.4,'#d8682a','#9a4418');K.layer();for(const u of[70,81,92])K.rod([u,27,z+4],[u,38,z+10],1.4,'#26262c');K.cyl(56,-29,4,z,z+7,'#c9cdd2','#8f959b',10).cyl(56,-29,7.6,z+7,z+12,'#f0ece0','#c9c2ae',14);K.layer().rod([114,18,z+2],[126,18,z+4],4.2,'#e8c56a').rod([114,24,z+2],[124,24,z+4],3.4,'#e8c56a');
  // a searchlight, a life ring on its side
  K.cyl(118,-24,2,z,z+9,'#3b3e46','#26282e',7).cyl(119,-24,6,z+8,z+15,'#fff0c0','#8f959b',11);put('ontop',seaRect(48,-38,126,40),hh+22,K,{r:1,t:1})}
 {const K=seaKit(),z=hh+5,m=48;K.rod([m,0,z],[m,0,z+72],6,'#d8d2c0').rod([m,0,z+50],[m,0,z+76],4,'#c9c2ae');K.layer().rod([m,-24,z+48],[m,24,z+48],3,'#d8d2c0');K.layer().rod([m,0,z+70],[205,0,42],1.1,'#26262c');K.box(m-3,m+3,-15,15,z+34,z+38,'#f0ece0','#a8a498');K.layer().cyl(m,0,3,z+75,z+80,'#fff0c0','#c9b070',7);for(const[v,c]of[[-22,'#e0443a'],[22,'#4ac06a']])K.cyl(m,v,2.6,z+49,z+53,c,pcSh(c,.6),6);put('mast',seaRect(m-3,-3,m+3,3),hh+90,K,{r:1,t:2})}
 return SEAPC=L}

// ================= drawing her =================
// one light for everything aboard, the way the 2.5D view lights its pieces: from the west and a little from the south. (it stays where it is while she turns)
const seaLit=(nx,ny,nz)=>{const h=Math.hypot(nx,ny)||1,f=.885-.175*nx/h+.075*ny/h;return Math.max(0,1-f)*.9*(1-Math.max(0,nz))+(nz>.6?0:.03)};
const SEASH=new Map();
// colour c with that much shade, as a string (kept)
function seaCol(c,k,al){const n=Math.round(cl(k,0,1)*40),key=c+n;let s=SEASH.get(key);if(!s){const v=parseInt(c.slice(1),16),f=n/40,M=SEA&&SEA.mu||[1,1,1,0],m=(a,b,q)=>Math.round((a*(1-f)+b*f)*M[q]);s='rgb('+m(v>>16,22,0)+','+m(v>>8&255,18,1)+','+m(v&255,28,2)+')';SEASH.set(key,s)}return s}
// the frame's view of her: pr(u, v, h) → the screen's world point; e: the eye over her deck, in deck coordinates
function seaView(){const b=SEA.b,[c,s]=seaCS(),cx=cam.x+W/2,cy=cam.y+H/2+PVK,Z=PVZ,X0=SEAC0[0],Y0=SEAC0[1],pt=b.pt,ro=b.ro,hv=b.hv;
 return{c,s,cx,cy,Z,e:[(cx-X0)*c+(cy-Y0)*s,-(cx-X0)*s+(cy-Y0)*c,Z],pr:(u,v,h)=>{const H_=h+hv+u*pt-v*ro,a=u-h*pt,d=v+h*ro,k=1/(1-H_/Z);return[cx+(X0+a*c-d*s-cx)*k,cy+(Y0+a*s+d*c-cy)*k]}}}
// a point of the world h high (0: the deck's height) on the screen's world
const seaPr=(x,y,h)=>{const cx=cam.x+W/2,cy=cam.y+H/2+PVK,k=1/(1-h/PVZ);return[cx+(x-cx)*k,cy+(y-cy)*k,k]};
// a picture in the light of now (made anew when that changes: SEA.mu)
function seaTint(cv){const M=SEA&&SEA.mu;if(!M||M[3]<.02||!hwCan())return cv;let t=cv._st;if(t&&t.a===M[4])return t.c;if(!t){t=cv._st={c:document.createElement('canvas')};t.c.width=cv.width;t.c.height=cv.height}const q=t.c.getContext('2d');q.globalCompositeOperation='copy';q.drawImage(cv,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(12,18,40,'+(M[3]*.92).toFixed(3)+')';q.fillRect(0,0,cv.width,cv.height);t.a=M[4];return t.c}
function seaFaces(g,L,V,al){const{c,s,e,pr}=V;for(const F of L){const S_=[];for(const f of F){const m=f.m,n=f.n;if(f.ball){S_.push([Math.hypot(e[0]-m[0],e[1]-m[1],e[2]-m[2]),f]);continue}const d=(e[0]-m[0])*n[0]+(e[1]-m[1])*n[1]+(e[2]-m[2])*n[2];if(d<=0&&!f.two)continue;S_.push([Math.hypot(e[0]-m[0],e[1]-m[1],e[2]-m[2]),f])}S_.sort((a,b)=>b[0]-a[0]);
  for(const[,f]of S_){if(f.ball){const p=pr(...f.m),r=f.ball*1.02;g.fillStyle=seaCol(f.c,.42);g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();g.fillStyle=seaCol(f.c,.05);g.beginPath();g.arc(p[0]-r*.16,p[1]-r*.2,r*.76,0,7);g.fill();g.fillStyle='rgba(255,250,236,.5)';g.fillRect(p[0]-r*.5,p[1]-r*.55,r*.4,r*.34);continue}const n=f.n,Q=f.P.map(p=>pr(p[0],p[1],p[2])),sh=seaLit(n[0]*c-n[1]*s,n[0]*s+n[1]*c,n[2]);g.beginPath();g.moveTo(Q[0][0],Q[0][1]);for(let i=1;i<Q.length;i++)g.lineTo(Q[i][0],Q[i][1]);g.closePath();
   if(f.tx){const T=seaTint(f.tx),A=pr(...f.O),w=T.width,h=T.height,B=pr(f.O[0]+f.U[0]*w,f.O[1]+f.U[1]*w,f.O[2]+f.U[2]*w),D=pr(f.O[0]+f.V[0]*h,f.O[1]+f.V[1]*h,f.O[2]+f.V[2]*h);g.save();g.clip();g.transform((B[0]-A[0])/w,(B[1]-A[1])/w,(D[0]-A[0])/h,(D[1]-A[1])/h,A[0],A[1]);g.drawImage(T,0,0);g.restore();if(sh>.02){g.fillStyle='rgba(18,18,32,'+sh.toFixed(3)+')';g.fill()}}
   else{g.fillStyle=seaCol(f.c,sh);g.fill()}
   if(f.ln){g.strokeStyle='rgba(32,28,36,.34)';g.lineWidth=.6;g.stroke()}else if(!f.tx){g.strokeStyle=g.fillStyle;g.lineWidth=.7;g.stroke()}}}void al}
// her sides from the water up, in strips that run on from station to station while their shade stays the same; far: the parts that look away from us (their inside shows), else the near ones.
// what: 'out' the outside below the deck, 'in' the bulwark over it (inside where it is far, outside where it is near) and the cap of the rail
const SEASP=(t,sd,j)=>{const w=seaHw(t),b=seaBh(t),at=h=>{const k=-h/SEAFB;return[seaU(t)-seaRk(t)*k,sd*w*(1+(seaKw(t)-1)*k),h]};return j==0?at(-SEAFB-6):j==1?at(-SEAFB+13):j==2?at(-6):j==3?[seaU(t),sd*(w+1.6),-3]:j==4?[seaU(t),sd*(w+1.6),1]:j==5?[seaU(t)+(t>.95?1:0),sd*(w+.6),b*.24]:j==6?[seaU(t)+(t>.95?3:0),sd*(w+1),b]:j==7?[seaU(t)-(t>.95?3:0),sd*Math.max(0,w-4),b]:j==8?[seaU(t)-(t>.95?2:0)+(t<.01?3:0),sd*Math.max(0,w-4),0]:at(-SEAFB+16.5)};
let SEASD=null;   // (the points and the way each piece looks: worked out once)
function seaSideMake(){const n=SEAST.length;return SEASD=[-1,1].map(sd=>({sd,P:SEAST.map(t=>Array.from({length:10},(_,j)=>SEASP(t,sd,j))),N:Array.from({length:n-1},(_,i)=>{const a=SEAST[i],b=SEAST[i+1],wa=seaHw(a),wb=seaHw(b),du=seaU(b)-seaU(a),l=Math.hypot(wb-wa,du)||1;return[-(wb-wa)/l,du/l*sd,(seaU(a)+seaU(b))/2,sd*(wa+wb)/2]})}))}
function seaSides(g,V,what,far){const{c,s,pr,e}=V,C=SEACOL,Sd=SEASD||seaSideMake(),q=(A,col)=>{g.fillStyle=g.strokeStyle=col;g.beginPath();g.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length;i++)g.lineTo(A[i][0],A[i][1]);g.closePath();g.fill();g.stroke()};g.lineWidth=.9;g.lineJoin='round';
 const ROW=what=='out'?[[0,1,C.boot,.12],[1,9,C.strake,.12],[9,2,C.hull,.03],[2,3,C.rub,.2]]:far?[[8,7,C.in,.03,1],[6,7,C.cap,.02,2]]:[[3,4,C.rub,0],[4,5,C.hull,0],[5,6,C.strake,0],[6,7,C.cap,.02,2]];
 for(const S of Sd){const n=S.N.length,near=S.N.map(m=>(e[0]-m[2])*m[0]+(e[1]-m[3])*m[1]>0),qp=new Map(),p=(i,j)=>{const k=i*10+j;let r=qp.get(k);if(!r)qp.set(k,r=pr(...S.P[i][j]));return r};
  for(const[j0,j1,col,dk,md]of ROW){let i=0;while(i<n){if(near[i]===!!far){i++;continue}const sh=k=>md==2?.02:seaCol(col,(md==1?seaLit(-S.N[k][0]*c+S.N[k][1]*s,-S.N[k][0]*s-S.N[k][1]*c,0):seaLit(S.N[k][0]*c-S.N[k][1]*s,S.N[k][0]*s+S.N[k][1]*c,0))+dk),f=md==2?seaCol(col,.02):sh(i);let k=i+1;while(k<n&&near[k]!==!!far&&(md==2||sh(k)===f))k++;const A=[];for(let m=i;m<=k;m++)A.push(p(m,j0));for(let m=k;m>=i;m--)A.push(p(m,j1));q(A,f);i=k}}}
 // her square stern
 {const near=e[0]<seaU(0),l=seaLit(-c,-s,0);if(near!==!!far){const X_=(j,k)=>[SEASP(0,-1,j),SEASP(0,1,j),SEASP(0,1,k),SEASP(0,-1,k)].map(p=>pr(...p));if(what=='out'){if(near){q(X_(0,1),seaCol(C.boot,l+.12));q(X_(1,9),seaCol(C.strake,l+.12));q(X_(9,2),seaCol(C.hull,l+.03));q(X_(2,3),seaCol(C.rub,l+.2))}}else{if(near){q(X_(3,4),seaCol(C.rub,l));q(X_(4,5),seaCol(C.hull,l));q(X_(5,6),seaCol(C.strake,l))}else q(X_(8,7),seaCol(C.in,seaLit(c,s,0)+.03));q(X_(6,7),seaCol(C.cap,.02))}}}}
// tyres along her sides, her name on bow and stern (what: near side only, over the sides)
const SEATY=[.16,.31,.46,.61],SEANM='SOLE SURVIVOR';
function seaTrim(g,V){const{c,s,pr,e}=V;for(const sd of[-1,1]){const near=t=>{const a=seaU(t-.01),b=seaU(t+.01),wa=seaHw(t-.01),wb=seaHw(t+.01),l=Math.hypot(b-a,wb-wa);return(e[0]-seaU(t))*-(wb-wa)/l+(e[1]-sd*seaHw(t))*(b-a)/l*sd>0};
  for(const t of SEATY){if(!near(t))continue;const u=seaU(t),v=sd*(seaHw(t)+3),o=(r,h=-15)=>Array.from({length:14},(_,i)=>{const a=i/14*6.28319;return pr(u+Math.cos(a)*r,v,h+Math.sin(a)*r)}),f=(Q,col)=>{g.fillStyle=col;g.beginPath();Q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};{const a=pr(u,v,2),b=pr(u,sd*seaHw(t),seaBh(t)+1);g.strokeStyle='#26201c';g.lineWidth=1.6;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}f(o(14),'#141317');f(o(12.6),'#2b2a31');f(o(8),'#17161b');f(o(6.4),'#0f0e12')}
  // the name: a strip that follows the bow
  const T=seaTx('name',196,40,(q,W_,H_)=>{q.clearRect(0,0,W_,H_);kpText(q,SEANM,W_/2,H_/2+2,W_-4,34,'#f0e8d2','Arial Black, Impact, Arial, sans-serif')}),t0=.60,t1=.86;if(near((t0+t1)/2)){const m=10;for(let i=0;i<m;i++){const A=t0+(t1-t0)*i/m,B=t0+(t1-t0)*(i+1)/m,k=sd>0?1:-1,at=(t,h)=>{const k=-h/SEAFB;return pr(seaU(t)-seaRk(t)*k,sd*(seaHw(t)*(1+(seaKw(t)-1)*k)+.6),h)},a=at(A,-7),b=at(B,-7),d=at(A,-31),x0=k>0?i/m*T.width:(1-i/m)*T.width,dx=T.width/m*k;g.save();g.beginPath();[a,b,at(B,-31),d].forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();g.transform((b[0]-a[0])/dx,(b[1]-a[1])/dx,(d[0]-a[0])/T.height,(d[1]-a[1])/T.height,a[0],a[1]);g.drawImage(T,-x0,0);g.restore()}}}
 if(e[0]<seaU(0)){const T=seaTx('namea',208,76,(q,W_,H_)=>{q.clearRect(0,0,W_,H_);kpText(q,SEANM,W_/2,22,W_-6,34,'#f0e8d2','Arial Black, Impact, Arial, sans-serif');kpText(q,'PORT MORTEM',W_/2,58,W_-50,22,'#e0cfa8','Arial Black, Impact, Arial, sans-serif')}),w=seaHw(0)*.86,at=(v,h)=>pr(seaU(0)-1.4,v,h),a=at(-w,-4),b=at(w,-4),d=at(-w,-40);g.save();g.transform((b[0]-a[0])/T.width,(b[1]-a[1])/T.width,(d[0]-a[0])/T.height,(d[1]-a[1])/T.height,a[0],a[1]);g.drawImage(T,0,0);g.restore()}}
// the deck itself: her plane, so one turned picture (tilted by the swell as she is)
function seaDeck(g,V){const cv=seaTint(seaDeckPic()),s=SEADS,m=SEADM,{pr}=V,u0=-SEAL/2-m,v0=-SEAB/2-m,A=pr(u0,v0,0),B=pr(u0+cv.width/s,v0,0),D=pr(u0,v0+cv.height/s,0);g.save();const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;g.transform((B[0]-A[0])/cv.width,(B[1]-A[1])/cv.width,(D[0]-A[0])/cv.height,(D[1]-A[1])/cv.height,A[0],A[1]);g.drawImage(cv,0,0);g.restore();g.imageSmoothingEnabled=sm}
// ---- who stands before whom: two things on the deck with convex feet; the edge that parts them best says it: on whose side of it is the eye? → 1: B hides A, −1: A hides B, 0: they lie in each other ----
function seaBefore(A,B,e){let best=-1e9,r=0;const go=(P,Q,k)=>{const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;let d=1e9;for(const q of Q)d=Math.min(d,(q[0]-a[0])*nx+(q[1]-a[1])*ny);if(d>best){best=d;r=(e[0]-a[0])*nx+(e[1]-a[1])*ny>0?k:-k}}};go(A,B,1);go(B,A,-1);return best>-4?r:0}
// the order to draw the things of L in ({f: feet}), the hidden ones first
function seaOrder(L,e){const n=L.length,A=L.map(()=>[]),k=new Int16Array(n);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const r=seaBefore(L[i].f,L[j].f,e);if(r>0){A[i].push(j);k[j]++}else if(r<0){A[j].push(i);k[i]++}}
 const m=L.map(o=>{let x=0,y=0;for(const p of o.f){x+=p[0]/o.f.length;y+=p[1]/o.f.length}return Math.hypot(e[0]-x,e[1]-y)}),out=[],left=new Set(L.map((_,i)=>i));while(left.size){let b=-1;for(const i of left)if(!k[i]&&(b<0||m[i]>m[b]))b=i;if(b<0)for(const i of left)if(b<0||m[i]>m[b])b=i;left.delete(b);out.push(L[b]);for(const j of A[b])k[j]--}return out}
// how much of the house is to be seen (1 all of it, down to .2 while somebody is in it or right behind it)
function seaSee(dt){const L=PL.filter(p=>!p.dead);let k=1;for(const p of L){const[u,v]=seaD(p.x,p.y+SEAF);if(seaHouse(u,v,-2))k=0}SEA.see=SEA.see==null?1:SEA.see+(k-SEA.see)*Math.min(1,dt*7)}
