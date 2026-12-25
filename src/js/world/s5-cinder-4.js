//# world/s5-cinder-4.js — Cinder Crown (map 26), fourth part: the ground's picture (ash, cinder, ropy rock, burnt crust, the columns' tops along every edge), the dusk and the light of the lake, the world outside the rim (Dec 25, 2026)
// this place's own light (not in the editor's list of times): the sun is gone, a violet sky, orange from below
CMLTI.cinderdusk={id:'cinderdusk',n:'Dusk over the crater',d:'The sun has just gone: violet sky, orange light from the lake below (Cinder Crown).',mul:'#7d6c9e',scr:'120,70,140',sa:.10,lit:.9,def:.6};
const cdrTx=(k,w,h,f)=>whTx('cdr|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f);
// ================= the kinds of ground =================
// [tones it drifts between, what lies on it: at(how many, seed, (x, y, r, s) => …) puts things all over the tile, wv(px from crest to crest, how wavy, (x, y, up) => …) runs ripples across it]
const CDRMAT={
 // ash, as it fell: soft, lilac grey, blown into low ripples
 ash:[['#6a616b','#726974','#7a717c','#827984'],(q,at,wv)=>{wv(11,.6,(x,y,k)=>spR(q,k>0?'rgba(196,184,202,.30)':'rgba(52,42,58,.26)',x,y,2,1));at(720,1,(x,y,r,s)=>spR(q,['#8f8692','#5d5460','#9a919d'][Math.floor(s*3)],x,y,1+Math.floor(r*2),1));at(44,2,(x,y,r)=>{spR(q,'#4c434f',x,y+1,3,1);spR(q,r<.5?'#8d8490':'#6f5b5c',x,y,3,1)});at(10,3,(x,y)=>{spR(q,'#463d49',x-1,y+3,7,2);spR(q,'#5a515d',x,y,6,4);spR(q,'#857c88',x,y,5,1)})}],
 // red cinder: light stones full of holes, that crunch
 cinder:[['#46322f','#503a36','#5a433d','#654c45'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#3a2826','#7a5a50','#6a4c44','#50383a'][Math.floor(s*4)],x,y,1+Math.floor(r*3),1));at(210,2,(x,y,r)=>{spR(q,'#2f201f',x,y+2,4,1);spR(q,r<.5?'#7f5d52':'#6d4a42',x,y,4,2);spR(q,'#94706a',x,y,2,1)});at(20,3,(x,y,r)=>{spR(q,'#2b1c1c',x-1,y+4,9,2);spR(q,'#64463f',x,y,7,5);spR(q,'#86625a',x,y,6,2);spR(q,'#3c2928',x+2,y+2,1,1);spR(q,'#3c2928',x+5,y+1,1,1)})}],
 // black rock that wrinkled like cloth while it was soft
 rock:[['#2f2a32','#353038','#3c363f','#433d46'],(q,at)=>{at(520,1,(x,y,r,s)=>spR(q,['#262129','#58515b','#4c4650'][Math.floor(s*3)],x,y,1+Math.floor(r*2),1));at(30,2,(x,y,r,s)=>{const n=4+Math.floor(r*3),b=10+s*9;for(let j=0;j<n;j++)for(let i=0;i<=b*2;i++){const u=i/(b*2)*Math.PI,X_=x+Math.cos(u)*(b-j*2.4),Y_=y+Math.sin(u)*(b-j*2.4)*.62-j*2;spR(q,'#221d25',X_,Y_+1,2,1);if(i%3)spR(q,Math.cos(u)<0?'#645d68':'#544d57',X_,Y_,2,1)}});at(20,3,(x,y)=>{let u=x,v=y;for(let i=0;i<14;i++){spR(q,'#1d1820',u,v,2,1);u+=2;v+=Math.floor(pvHash(x+i,y,8203)*3)-1}})}],
 // crust the lake left behind: black glass and rust
 crust:[['#211a20','#271f25','#2e252a','#372b2e'],(q,at)=>{at(620,1,(x,y,r,s)=>spR(q,['#171116','#4a3634','#3a2b2e','#54463f'][Math.floor(s*4)],x,y,2+Math.floor(r*3),1));at(60,2,(x,y,r)=>{let u=x,v=y;const n=7+Math.floor(r*9);for(let i=0;i<n;i++){spR(q,'#120d11',u,v,2,2);if(i%3==1)spR(q,'#6e2c1c',u,v,2,1);u+=2;v+=Math.floor(pvHash(x+i,y,8204)*3)-1}});at(34,3,(x,y,r)=>{spR(q,'#120d11',x-1,y+3,9,2);spR(q,'#352a2f',x,y,7,4);spR(q,r<.5?'#675a60':'#54393a',x,y,5,1)})}]};
const CDRMN=Object.keys(CDRMAT),CDRML=Object.fromEntries(CDRMN.map((k,i)=>[k,i]));
const cdrMatPic=k=>{const m=CDRML[k],N=256,[C,fn]=CDRMAT[k],Gn=(c,s)=>{const n=N/c,g=(i,j)=>pvHash((i+n)%n,(j+n)%n,s+m*11+8210);return(x,y)=>{const u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),t=b*b*(3-2*b);return(g(i,j)*(1-p)+g(i+1,j)*p)*(1-t)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*t}},A=Gn(64,1),B=Gn(16,2),D=Gn(32,3);
 return cdrTx('mat|'+k,N,N,q=>{for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const v=A(x,y)*.14+D(x,y)*.28+B(x,y)*.32+pvHash(x,y,m+8215)*.26;spR(q,C[Math.max(0,Math.min(C.length-1,Math.floor((v-.24)/.52*C.length)))],x,y,2,2)}
  const wv=(st,am,f)=>{const n=Math.round(N/st);for(let i=0;i<n;i++)for(let x=0;x<N;x+=2){const y=(i+am*(Math.sin(x/N*6.28318*2+i*.9)*.9+Math.sin(x/N*6.28318*5+i*2.1)*.5))*N/n;if(A(x,(y%N+N)%N)<.38)continue;const Y=((Math.round(y)%N)+N)%N;f(x,Y,1);f(x,(Y+3)%N,-1)}};
  fn(q,(n,s,f)=>{for(let i=0;i<n;i++){const x=Math.floor(pvHash(i,s,m+8221)*N),y=Math.floor(pvHash(i,s,m+8222)*N),r=pvHash(i,s,m+8223),r2=pvHash(i,s,m+8224);f(x,y,r,r2);if(x>N-26)f(x-N,y,r,r2);if(y>N-26)f(x,y-N,r,r2);if(x>N-26&&y>N-26)f(x-N,y-N,r,r2)}},wv)})};
const cdrPix=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer.slice(0));
// ================= the ground, all of it at once =================
// how many columns away the next lower ground (E) and the next higher one (U) is, up to 6
function cdrNearEdges(G){const E=new Uint8Array(G.n).fill(7),U=new Uint8Array(G.n).fill(7),zt=o=>G.k[o]==CDRK.gap?-400:G.lv[o]<0?-900:G.k[o]==CDRK.ramp?G.z[o]:CDRZ[G.lv[o]],run=(D,up)=>{let Q=[];for(let o=0;o<G.n;o++){if(G.lv[o]<0)continue;const z=zt(o);for(let s=0;s<6;s++){const m=G.nb(o,s);if(m<0)continue;const w=zt(m);if(up?(G.lv[m]>=0&&(w>z+20||G.k[m]==CDRK.crest)&&G.k[o]!=CDRK.crest):w<z-10){D[o]=1;Q.push(o);break}}}
  for(let d=2;d<7;d++){const N=[];for(const o of Q)for(let s=0;s<6;s++){const m=G.nb(o,s);if(m>=0&&D[m]>d&&G.lv[m]===G.lv[o]){D[m]=d;N.push(m)}}Q=N}};run(E,0);run(U,1);return{E,U}}
const CDRTN=[[92,84,94],[101,93,103],[110,102,112],[84,77,87],[119,111,121]];
let CDRGD=null;   // the ground that was painted last: {d}
const CDRUN=[];   // what the other parts lay on the finished ground: f(g, d, G)
function cdrGround(g,d){const Q=cdrGeoOf(d),G=Q.G,D=cdrNearEdges(G);CDRG.near=D;const T=CDRMN.map(k=>cdrPix(cdrMatPic(k))),M=CDRML,N=256,n1=cgpNoise(150,8231),n2=cgpNoise(46,8232),n3=cgpNoise(15,8233),n4=cgpNoise(320,8234),a=G.a,ir=a*.8660254,out=[0,0,0];
 const mat=(l,x,y)=>{const u=n1(x,y),v=n2(x,y),w=(u-.5)*.9+(v-.5)*.55+(n3(x,y)-.5)*.3;if(l==6)return w>.17?M.cinder:w<-.27?M.rock:M.ash;if(l==5)return w>.10?M.ash:M.rock;if(l==4)return w>.06?M.ash:w<-.24?M.rock:M.cinder;if(l==3)return w>.14?M.cinder:w<-.3?M.crust:M.rock;if(l==2)return w>.2?M.rock:M.crust;return M.crust};
 for(let y0=0;y0<WH;y0+=256){const hh=Math.min(256,WH-y0),I=g.createImageData(WW,hh),P=new Uint32Array(I.data.buffer);
  for(let y=0;y<hh;y+=2){const Y=y+y0,o0=y*WW,o1=y+1<hh?o0+WW:o0;for(let x=0;x<WW;x+=2){const o=G.hex(x+1,Y+1),l=G.lv[o];if(l<0){continue}
    const k=G.k[o],i=o%G.nx,j=(o/G.nx)|0,cx=(i-.5)*G.dx,cy=(j-.5+(i&1)*.5)*G.dy,hx=x+1-cx,hy=Y+1-cy,dd=Math.max(Math.abs(hy),Math.abs(hx)*.8660254+Math.abs(hy)*.5),e=ir-dd,E=D.E[o],U=D.U[o],nn=n3(x,Y),nm=n2(x,Y),h=cdrH(o,11,8241),dt=(pvHash(x>>1,Y>>1,8242)-.5);let r,v,b;
    // do the columns' tops show here? always on steps, stumps and the crest; along an edge, thinning out under the ash
    let vis=k==CDRK.floor||k==CDRK.flow?1.32-E*.2+(nm-.5)*.9+(l==5?.34:l==2?-.15:l<2?-.3:0)+(h-.5)*.22:2;
    if(vis+dt*.16>.62){const t=CDRTN[Math.floor(cdrH(o,12,8243)*5)];let f=1+dt*.10+(nn-.5)*.10+(-hx*.5-hy*.8)*.006;if(e<1.4)f*=.34;else if(e<3)f*=(-hx*.45-hy)>2?1.30:(-hx*.45-hy)<-5?.72:1;
      if(pvHash(x>>2,Y>>2,8244)>.965)f*=.72;r=t[0]*f;v=t[1]*f;b=t[2]*f;
      if(k==CDRK.ramp){r=r*1.12+9;v=v*1.08+5;b=b*1.02+2}else if(k==CDRK.crest){const q=.98+Math.min(.22,G.z[o]/420);r*=q;v*=q;b*=q*1.04}else if(k==CDRK.broken){r*=.94;v*=.92;b*=.94}
      // ash that lies on them
      const as=Math.max(0,Math.min(.62,(nm-.42)*1.5+(l>=5||k==CDRK.crest?.16:0)))*(e>1.4?1:.4);r+=(134-r)*as;v+=(125-v)*as;b+=(137-b)*as}
    else{const m=mat(l,x+(dt*26),Y+(pvHash(Y>>1,x>>1,8245)-.5)*26),c=T[m][(Y&255)*256+(x&255)];r=c&255;v=c>>8&255;b=c>>16&255;const f=.93+(n4(x,Y)-.5)*.3+dt*.05;r*=f;v*=f;b*=f}
    // the shade at the foot of a wall; heat along the edges nearer the lake
    if(U<5){const f=[1,.56,.72,.86,.95][U];r*=f*1.02;v*=f*.98;b*=f}if(l<=4){const q=(l==4?.05:l==3?.10:l==2?.17:.2)*(E<4?1.25:.8);r+=(214-r)*q*.55;v+=(92-v)*q*.36;b+=(52-b)*q*.3}
    r=r<0?0:r>255?255:r;v=v<0?0:v>255?255:v;b=b<0?0:b>255?255:b;const C=(255<<24|b<<16|v<<8|r)>>>0;P[o0+x]=P[o0+x+1]=C;P[o1+x]=P[o1+x+1]=C}}
  g.putImageData(I,0,y0)}
 CDRGD={d};for(const f of CDRUN)try{f(g,d,G)}catch(e){cdrSay('litter',e)}return 1}
{const f0=cmGround;cmGround=function(g,d,...a){if(typeof CMGP!='undefined'&&CMGP&&d&&d.id===CDRID&&d.pv&&hwCan()&&g.createImageData&&(d.paths||[]).some(p=>p.p=='cdrring')){try{if(cdrGround(g,d))return}catch(e){cdrSay('ground',e)}}CDRGD=null;return f0(g,d,...a)}}
// (the walls of columns, the lake and the shapes themselves are not painted as flat ground when this picture is there)

// ================= the world outside =================
CDRUND.unshift((g,K)=>{g.fillStyle='#2b2238';g.fillRect(cam.x-2,cam.y-2,W+4,H+4);if(typeof cdrFar=='function')cdrFar(g,K)});
