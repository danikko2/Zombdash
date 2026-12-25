//# bosses/quill-figure.js — Dr. Quill in her three sizes, made of solids for the sculptor (bosses/quill-draw.js): the doctor, the quills with their umbrella, the ball, the big one on four arms; how each stands, runs, throws, freezes (Dec 25, 2026)
// ---------- what she is made of ----------
const QLR={sk:qllRamp('#5e3b40','#8c5c58','#b98472','#d9a98e','#efcaab','#fbe3cb'),hr:qllRamp('#45434f','#6a6874','#918f9b','#b7b6c0','#d8d8df','#f4f4f8'),co:qllRamp('#5a6078','#7f869f','#a6aec4','#c9d0df','#e4e9f2','#fafcff'),ca:qllRamp('#3b2146','#573163','#774885','#9766a4','#b689c0','#d6b2dc'),st:qllRamp('#1f1b2d','#2f2942','#43395a','#5b5074','#766a90'),so:qllRamp('#5a474a','#7a645e','#9c847a','#bda698'),sh:qllRamp('#2a1711','#48291b','#6e4229','#96613e','#bd8557'),
 hi:qllRamp('#1d1328','#312040','#49325c','#66497b','#866699','#ab8cba','#d2b8dc'),qi:qllRamp('#77677a','#a5959e','#d2c7c4','#f2ebe0','#ffffff'),qd:qllRamp('#130d1a','#231a30','#3a2b49','#594568','#80688e'),qt:qllRamp('#4a1470','#7b2bb0','#b254e6','#dd9cff','#ffffff'),se:qllRamp('#3f0f66','#7320a8','#ab3fe6','#d784ff','#f8dcff'),
 gl:qllRamp('#241a2a','#8fb2c8','#dcf2fb','#ffffff'),ey:qllRamp('#1a1018','#1a1018'),pc:qllRamp('#7a5a14','#c8962a','#f2ca48','#fff0a8'),go:qllRamp('#6a4a1c','#a87c30','#dcb45a','#ffeab0'),me:qllRamp('#3a4150','#646e80','#98a4b5','#cdd6e0','#ffffff'),rd:qllRamp('#5a1a26','#9a2c3c','#d2505a','#f48a86'),mo:qllRamp('#4a1a26','#7a2c38'),li:qllRamp('#7a4a4e','#a86a66')};
const qllTx=(a,b,s)=>qllHs(Math.floor(a),Math.floor(b),s)-.5;
const QLM={
 skin:{r:QLR.sk},hand:{r:QLR.sk},hair:{r:QLR.hr,f:(a,b,c)=>(Math.sin(b*9+c*5)>.35?-.10:.03)},
 // hair over the skull, open where the face is
 cap:{r:QLR.hr,f:(a,b,c)=>{if(a>.12+.5*Math.max(0,.55-Math.abs(b))*0&&c<.46-.5*Math.abs(b)*Math.abs(b)+.0&&a>.30-.42*Math.max(0,Math.abs(b)-.5))return NaN;return Math.sin(Math.abs(b)*11+c*3)>.5?-.11:.02}},
 bun:{r:QLR.hr,f:(a,b,c)=>Math.sin(Math.atan2(c,b)*2+Math.hypot(b,c)*7)>.25?-.13:.05},
 // the white coat: open in front, the cardigan with its buttons between its edges
 chest:{r:QLR.co,f:(a,b,c,o)=>{if(a>0){const w=.34+.16*Math.max(0,c),e=Math.abs(b);if(e<w){QLLB.q=QLR.ca;if(e<.10&&((c*5.2+9)%1)<.42){QLLB.q=QLR.go;return .2}return e<.05?-.16:Math.sin(c*22)*.05}if(e<w+.13)return-.17;if(o.bd&&b<-.46&&b>-.8&&c>.16&&c<.5){QLLB.q=c>.36?QLR.rd:QLR.co;return .1}if(o.bd&&b>.5&&b<.8&&c>.05&&c<.42)return c>.33?-.22:.05}return 0}},
 coat:{r:QLR.co},sleeve:{r:QLR.co,f:(u,s,t)=>u>.86?-.12:Math.sin(u*17+s*2)*.045},
 tails:{r:QLR.co,f:(u,s,t,o)=>{if(u>=1)return NaN;const g=t>.0?Math.abs(s):9;if(g<.44-.12*u)return NaN;return(g<.58-.12*u?-.15:0)+(Math.sin(s*7+u*2+(t>0?0:2))>.5?-.07:.02)-(u>.9?.1:0)}},
 skirt:{r:QLR.st,f:(u,s)=>u>=1?NaN:Math.sin(s*9)>.5?-.1:.03},sock:{r:QLR.so},shoe:{r:QLR.sh,f:(a,b,c)=>c<-.72?NaN:c<-.45?-.3:a>.5?.08:0},
 // a lens: its rim, the glass, the eye behind it, a glint
 lens:{r:QLR.gl,fl:1,nl:1,f:(a,b,c,o)=>{const d=Math.hypot(b,c);if(a<0)return NaN;if(d>.74){QLLB.q=QLR.ey;return 0}const s=o.s||1,h=o.shut||0;if(h){if(Math.abs(c+.05)<.2&&Math.abs(b)<.6){QLLB.q=QLR.ey;return 0}return .55}const px=b-(o.lx||0)*.3,pz=c-(o.lz||0)*.3;if(Math.abs(px)<(o.pw||.24)&&pz<.34&&pz>-.42){QLLB.q=o.vi?QLR.se:QLR.ey;return o.vi?.7:0}return b*1+c*1.1>.52&&b<.6?1:.62}},
 rim:{r:QLR.ey,fl:1,nl:1},cord:{r:QLR.go,nl:1},nose:{r:QLR.sk,nl:1,f:()=>.1},mouth:{r:QLR.mo,fl:1,nl:1},brow:{r:QLR.hr,nl:1,f:()=>-.12},
 pencil:{r:QLR.pc,f:(u)=>{if(u>.93){QLLB.q=QLR.qd;return-.2}if(u>.84){QLLB.q=QLR.qi;return 0}if(u<.1){QLLB.q=QLR.rd;return .1}return 0}},
 glass:{r:QLR.gl,fl:1,f:(u,s,t)=>s>.5?1:s<-.55?.3:.62},serum:{r:QLR.se,fl:1,f:(u,s)=>.55+s*.3},steel:{r:QLR.me},
 // a quill: a dark root, an ivory shaft with dark bands, a dark tip; o.hot 0..1 it glows
 quill:{r:QLR.qi,qu:1,f:(u,s,z,o)=>{const h=o.hot||0;if(u>.80){QLLB.q=h>.02?QLR.qt:QLR.qd;return h>.02?.1+h*.5:s*.1}if(u<.14||u>.36&&u<.50||u>.62&&u<.70){QLLB.q=QLR.qd;return .12-s*.12}return .1-s*.2}},
 hide:{r:QLR.hi,f:(a,b,c)=>qllTx(a*9+30,b*9+c*7+30,3)*.16}
};
// ---------- her head: the same in all three sizes ----------
// at: where its middle is, yw pn tl: turned, nodding, tilted; s size; o: {mo: how far her mouth is open, sd: worry in the brows −1..1, vi: her eyes glow, shut, lx, lz: where she looks, hu: the bun undone 0..1, gl: 0 without glasses, g: group}
function qllHead(at,yw,pn,tl,s,o=QLLO){const R=v=>qllRz(qllRy(qllRx(v,tl||0),pn||0),yw||0),H=(x,y,z)=>qllAdd(at,R([x*s,y*s,z*s])),A=[R([1,0,0]),R([0,1,0]),R([0,0,1])],g=o.g||60,ly=o.ly||0,E=(c,r,m,q)=>qllE(H(...c),[r[0]*s,r[1]*s,r[2]*s],m,Object.assign({ax:A,g,ly},q)),C=(a,b,ra,rb,m,q)=>qllC(H(...a),H(...b),ra*s,rb*s,m,Object.assign({g,ly},q)),hu=o.hu||0,mo=o.mo||0;
 E([0,0,0],[8.3,7.9,8.5],QLM.skin,{k:3});E([2.8,0,-4.7-mo*.8],[5.3,5.2,3.9],QLM.skin,{k:3});for(const q of[-1,1])E([-.4,q*7.9,-1.4],[1.9,1.3,2.5],QLM.skin,{g:g+1});
 E([-1.1,0,1.3],[8.9,8.6,8.6],QLM.cap,{g:g+2});for(const q of[-1,1])E([-3.4,q*6.6,-2.6],[4,2.4,4.4],QLM.hair,{g:g+2,k:2});E([-6,0,-2.6],[3.4,6,4.6],QLM.hair,{g:g+2,k:2});
 // the bun, a pencil through it
 E([-6.4-hu*1.5,hu*2,7.4-hu*3.4],[4.1+hu*.8,4.3+hu,3.9],QLM.bun,{g:g+3});{const a=H(-7.4-hu*1.5,-7.8+hu*3,10.4-hu*5),b=H(-6-hu*1.5,8.4+hu*2,5.2-hu*3);qllN(a,b,1.05*s,QLM.pencil,{g:g+4,ly,u0:0})}
 if(hu>0)for(let i=0;i<7;i++){const a=-2.6+i*.86,x=-3-3*Math.cos(a*.5),y=Math.sin(a)*7.4;C([x,y,2],[x-2-2*hu,y*1.25,-6-hu*5-(i%3)*2],1.5,.5,QLM.hair,{g:g+5+i%2,k:1})}
 E([8.2,0,-1.9],[1.7,1.25,1.5],QLM.nose,{g,k:1.5});
 if(mo>.05)E([7.1,0,-5.4-mo*.6],[1.2,1.5+mo*.5,.5+mo*1.7],QLM.mouth,{g:g+1});else C([7.5,-1.6,-5.5],[7.5,1.6,-5.5],.55,.55,QLM.mouth,{g:g+1});
 {const w=o.sd||0;for(const q of[-1,1])C([7.3,q*1.7,5.0+w*.9],[6.3,q*5,4.6-w*1.1],.8,.6,QLM.brow,{g:g+1})}
 if(o.gl!==0){for(const q of[-1,1]){E([7.1,q*3.45,1.0],[1.7,3.5,3.4],QLM.lens,{g:g+1,s:q,vi:o.vi,shut:o.shut,lx:o.lx,lz:o.lz});C([6.6,q*6.6,1.4],[-.6,q*8.6,.6],.45,.45,QLM.rim,{g:g+1})}C([8.2,-.7,1.6],[8.2,.7,1.6],.5,.5,QLM.rim,{g:g+1});
  // the cord they hang on
  for(const q of[-1,1]){C([-.8,q*8.9,.2],[-2.6,q*8.6,-6.4],.42,.42,QLM.cord,{g:g+4});C([-2.6,q*8.6,-6.4],[-5.4,q*4,-9.4],.42,.42,QLM.cord,{g:g+4})}}
 return{H,A}}
// ---------- 1: the doctor. Everything about how she stands in one list of numbers ----------
const QLD0={pz:14.6,lean:5,tw:0,roll:0,hy:0,hp:0,tl:0,hx:0,L:[4,7,13.5],R:[4,-7,13.5],FL:[0,2.7,0],FR:[0,-2.7,0],co:0,cs:0,it:null,sd:.25};
function qllDoc(p0){const p=Object.assign({},QLD0,p0),D=Math.PI/180,a=p.lean*D,tw=p.tw*D,O=[p.px||0,p.py||0,p.pz],Rv=v=>qllRy(qllRz(qllRx(v,p.roll*D),tw),a),T=(x,y,z)=>qllAdd(O,Rv([x,y,z])),AX=[Rv([1,0,0]),Rv([0,1,0]),Rv([0,0,1])],E=(c,r,m,o)=>qllE(c,r,m,Object.assign({ax:AX},o));
 // legs, shoes
 for(const[F,s]of[[p.FL,1],[p.FR,-1]]){const h=[O[0]*.6,s*2.2+O[1]*.6,Math.min(9,p.pz-3)],an=[F[0],F[1],F[2]+3.4],kn=qllBone(h,an,3.6,3.6,[1,0,0]);qllC(h,kn,2.1,1.9,QLM.sock,{g:s>0?2:3,k:1});qllC(kn,an,1.9,1.6,QLM.sock,{g:s>0?2:3,k:1});const ft=(F[3]||0)*D,fw=[Math.cos(ft),0,-Math.sin(ft)];qllE([F[0]+fw[0]*1.3,F[1]+s*.2,F[2]+1.9+fw[2]*1.3],[3.7,2.15,1.95],QLM.shoe,{g:s>0?4:5,ax:[fw,[0,1,0],[Math.sin(ft),0,Math.cos(ft)]]})}
 // skirt, coat tails (blown back when she runs)
 const kz=Math.max(4,p.pz-9.4),kx=O[0]*.5+(p.FL[0]+p.FR[0])*.18;qllC(T(0,0,.6),[kx,O[1],kz+1.4],4.3,4.7,QLM.skirt,{g:6});qllC(T(-.2,0,2),[kx-.3-p.co,O[1]+p.cs,kz-1.2+p.co*.35],4.9,6.5+p.co*.12,QLM.tails,{g:7});
 // trunk
 E(T(0,0,5.6),[4.7,5.7,5.6],QLM.chest,{g:8,k:2,bd:1});E(T(-.3,0,1.6),[4.7,5.2,3.6],QLM.chest,{g:8,k:2});for(const s of[-1,1])E(T(-.1,s*4.3,8.6),[2.9,2.6,2.6],QLM.coat,{g:8,k:2});
 // collar, neck
 E(T(.4,0,10.4),[3.2,3.7,1.7],QLM.coat,{g:9});qllC(T(.4,0,9.6),T(1,0,13),2.3,2.3,QLM.skin,{g:10});
 // arms
 for(const[W,s,g]of[[p.L,1,12],[p.R,-1,16]]){const S_=T(0,s*5.5,8.5),e=qllBone(S_,W,6.4,6.6,qllNm([-.7,s*.75,-.35]));qllC(S_,e,2.65,2.35,QLM.coat,{g,k:1.5});const w=qllLp(e,W,.86);qllC(e,w,2.35,2.25,QLM.sleeve,{g,k:1.5});qllE(W,[2.05,2.05,2.05],QLM.hand,{g:g+1})}
 const hc=T(1.5+(p.hx||0),0,19.6);qllHead(hc,(p.hy||0)*D+tw*.6,(p.hp||0)*D+a*.35,(p.tl||0)*D,1,{mo:p.mo,sd:p.sd,vi:p.vi,shut:p.shut,lx:p.lx,lz:p.lz,hu:p.hu,g:30});
 // what she holds
 if(p.it)qllItem(p,T);
 return{T,O,head:hc}}
// syringes between her fingers, the big one, a pen, a clipboard
function qllSyr(a,b,s,g,ly){const L=qllSub(b,a),n=qllLen(L)||1,d=qllNm(L),P=u=>qllAdd(a,d,n*u);qllC(P(0),P(.10),.9*s,.9*s,QLM.steel,{g,ly});qllC(P(.08),P(.2),.5*s,.5*s,QLM.steel,{g,ly});qllC(P(.2),P(.24),1.7*s,1.7*s,QLM.steel,{g:g+1,ly});qllC(P(.26),P(.42),1.5*s,1.5*s,QLM.glass,{g:g+2,ly});qllC(P(.42),P(.68),1.5*s,1.5*s,QLM.serum,{g:g+2,ly});qllC(P(.7),P(.74),1*s,.7*s,QLM.steel,{g:g+3,ly});qllN(P(.72),P(1),.55*s,QLM.steel,{g:g+3,ly})}
function qllItem(p,T){const D=Math.PI/180,h=p.R;if(p.it=='three'){const a=(p.ia||0)*D;for(let i=-1;i<=1;i++){const d=qllNm([Math.cos(a)*Math.cos(i*.42),Math.sin(i*.42)*1,Math.sin(a)]);qllSyr(qllAdd(h,d,-1.5),qllAdd(h,d,11),.8,40+(i+1)*4)}}else if(p.it=='big'){const d=qllNm(p.id||[1,0,.05]);qllSyr(qllAdd(h,d,-9),qllAdd(h,d,24),1.75,40)}else if(p.it=='needle'){const d=qllNm(p.id||[-.3,1,-.2]);qllSyr(qllAdd(h,d,-3),qllAdd(h,d,11),1.05,40)}else if(p.it=='pen'){qllN(qllAdd(h,[-1.5,0,3.4]),qllAdd(h,[1.8,0,-2.6]),.8,QLM.rim,{g:40})}}

// ---------- how she moves: poses by name; u 0..1 how far through, t seconds for what never stops ----------
const qllLimb=(u,f0,st,up,sh=.5)=>{u=((u%1)+1)%1;if(u<sh)return[f0+st*(1-2*u/sh),0,0];const v=(u-sh)/(1-sh);return[f0-st+2*st*(v*v*(3-2*v)),Math.sin(v*Math.PI)*up,-34*Math.sin(v*Math.PI)]},qllMx=(a,b,u)=>{const o=Object.assign({},a);for(const k in b)o[k]=typeof b[k]=='number'?(+a[k]||0)+(b[k]-(+a[k]||0))*u:Array.isArray(b[k])&&Array.isArray(a[k])?b[k].map((v,i)=>(a[k][i]||0)+(v-(a[k][i]||0))*u):u<.5&&k in a?a[k]:b[k];return o},qllSm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const QLDP={
 // quick small steps, elbows in, the coat behind her
 run(u){const T=6.2832,a=qllLimb(u,-.6,7.2,4.6,.46),b=qllLimb(u+.5,-.6,7.2,4.6,.46),s=Math.sin(u*T),c=Math.cos(u*T*2);return{pz:14.4+c*.8,lean:19,tw:s*7,co:4.4+c*.5,cs:s*.6,FL:[a[0],2.4,a[1],a[2]],FR:[b[0],-2.4,b[1],b[2]],L:[3.6-Math.cos(u*T)*6.4,6.6,16.4+Math.cos(u*T)*-1.6],R:[3.6+Math.cos(u*T)*6.4,-6.6,16.4+Math.cos(u*T)*1.6],hp:-8,sd:.1}},
 walk(u){const T=6.2832,a=qllLimb(u,0,4,2.4,.58),b=qllLimb(u+.5,0,4,2.4,.58),s=Math.sin(u*T);return{pz:14.6+Math.cos(u*T*2)*.4,lean:7,tw:s*4,co:1,FL:[a[0],2.6,a[1],a[2]*.6],FR:[b[0],-2.6,b[1],b[2]*.6],L:[3-Math.cos(u*T)*3.4,6.8,13.6],R:[3+Math.cos(u*T)*3.4,-6.8,13.6]}},
 // hands folded in front of her, listening
 stand(u){const b=Math.sin(u*6.2832);return{pz:14.6+b*.25,L:[6,1.3,14.6],R:[6.2,-1.2,15],hp:4+b,sd:.35}},
 // at her desk, writing
 write(u){const s=Math.sin(u*6.2832);return{lean:20,pz:14,L:[9,5,16.4],R:[9.6+s*.5,-2.2+((u*3)%1)*2.4,16.8],it:'pen',hp:16,hx:.6,sd:.2,FL:[-1,2.8,0],FR:[-1,-2.8,0]}},
 // one hand up: a moment, please
 wait1(u){return{L:[8,5,15],R:[6,-8.6,25.5],lean:8,hp:4,hy:0,sd:.3}},
 // three between her fingers: drawn back over the shoulder, then the whole arm forward
 fan0(u){const k=qllSm(u);return{lean:3-k*9,tw:-k*30,R:[4-k*9,-7.4-k*3,14+k*12.5],L:[8,5.6,17],it:'three',ia:50+k*40,FL:[3,3,0],FR:[-4,-3,0],sd:-.4,co:.5}},
 fan1(u){const k=qllSm(u*1.6);return{lean:4+k*18,tw:-28+k*56,R:[-4+k*15,-8+k*5,26-k*10],L:[4-k*6,7,15],FL:[4,3,0],FR:[-5,-3,0,24],sd:-.5,co:3*k}},
 // a button
 press(u){const k=Math.sin(Math.min(1,u)*Math.PI);return{lean:10+k*12,tw:k*14,R:[7+k*5,-3,17-k*1.4],L:[1,7,15],hp:8,FL:[2,3,0],FR:[-3,-3,0]}},
 // the big one, held like a lance: she takes aim, then she runs with it
 aim(u){return{lean:12,tw:-14,pz:13.6,R:[-1-u*3,-6.4,16.5],L:[7-u*2,-2.6,17.6],it:'big',id:[1,.12,.06],FL:[5,3,0],FR:[-6,-3.2,0,14],sd:-.6,co:1}},
 lunge(u){const q=QLDP.run(u);return Object.assign(q,{lean:26,tw:-10,R:[2,-6,16],L:[9.6,-2.4,16.6],it:'big',id:[1,.10,-.02],co:6.4,sd:-.6})},
 // it is stuck in the wall: she pulls, both feet against it
 tug(u){const k=Math.abs(Math.sin(u*6.2832));return{lean:-8-k*14,pz:13.4-k*1.4,px:-k*2.4,R:[8.4-k*1.6,-3,16.8],L:[9.4-k*1.6,2,17],it:'big',id:[1,.03,.0],FL:[5,3,0,-14],FR:[4.4,-3,0,-14],sd:1,hp:4,mo:.3}},
 // the needle: she takes it, holds it to the light, puts it in
 show(u){return{R:[6,-6,25+u],L:[4,6.8,13.6],it:'needle',id:[.2,.35,1],hp:-14,hy:-16,sd:.5}},
 inject(u){const k=qllSm(u);return{L:[8.6,4.6,18.4],R:[7.4-k*.4,-5.4+k*4.6,20.6-k*1.6],it:'needle',id:[.15,1,-.28],hp:16,hy:12,sd:.8,lean:7}},
 // it takes hold of her
 hurt(u){const s=Math.sin(u*40)*(1-u*.3);return{lean:34+s*3,pz:12.6,tw:s*5,R:[5,-3.4,17],L:[4,3.6,15.4],hp:10+s*4,shut:1,sd:1,mo:.35,FL:[2,3.6,0],FR:[-2,-3.6,0]}},
 // she looks over her own shoulder
 look(u){return{tw:26,hy:62,hp:12,L:[-4,7.4,17],R:[5,-5.6,14],sd:.9,lean:3}},
 // thrown back, dizzy on the floor
 sit(u){const s=Math.sin(u*6.2832);return{pz:6.4,px:-3,lean:-10,tl:s*7,hp:6,FL:[11,4,1.6,-62],FR:[11.4,-3.6,1.6,-62],L:[4,7.6,5],R:[3,-7.6,5],sd:.8,shut:.0}},
 // the end: against her desk, legs out, hands in her lap
 rest(u){return{pz:6.2,px:-3,lean:-13,FL:[12,2.6,1.8,-66],FR:[12.4,-2.4,1.8,-64],L:[6,1.4,8.6],R:[6.2,-1.2,9],hp:2,sd:.55}}};
function qllDocAt(k,u,x){const f=QLDP[k]||QLDP.stand;qllDoc(x?Object.assign(f(u),x):f(u))}
// ---------- 2: the quills. Where each sits on her back, how it lies and how it stands ----------
Object.assign(QLM,{
 back:{r:QLR.hi,f:(a,b,c)=>qllTx(a*11+30,b*11+c*9+30,3)*.2-(Math.abs(b)<.08?.08:0)},
 // the lab coat, torn: threads, a hole, a dark edge
 rag:{r:QLR.co,f:(a,b,c,o)=>{const n=qllHs(Math.floor(a*5+20),Math.floor(b*5+20),o.v||1);if(o.tr&&c<-.1&&n<.34)return NaN;return qllTx(a*8+30,b*8+30,4)*.09+(o.tr&&c<.08?-.14:0)}},
 knit:{r:QLR.ca,f:(a,b,c)=>{if(Math.abs(b)<.085&&a>0){if(((c*4.4+9)%1)<.36){QLLB.q=QLR.go;return .2}return-.2}return Math.sin(c*30)*.07+(Math.abs(b)<.12?-.05:0)}},
 rsleeve:{r:QLR.co,f:(u,s,t,o)=>{if(u>.80+.14*Math.sin(s*7+(o.v||0)*3)+.08*Math.sin(t*13))return NaN;return Math.sin(u*15+s*2)*.06-(u>.66?.08:0)}},
 rskirt:{r:QLR.st,f:(u,s,t,o)=>{if(u>.74+.2*Math.sin(s*6+(o.v||0)*5))return NaN;return Math.sin(s*9)>.5?-.1:.03}},
 arm:{r:QLR.sk,f:(u,s)=>{const k=u*1.2+qllTx(u*9,s*4+9,7)*.5;if(k<.42)QLLB.q=QLR.hi;return qllTx(u*12,s*3+9,2)*.12}},
 claw:{r:QLR.qi,f:(u)=>{if(u>.62){QLLB.q=QLR.qd;return .05}return .05}},
 // the umbrella: white cloth, violet veins toward the ribs, holes; o.lit: it shines through
 cloth:{r:QLR.co,f:(a,b,c,o)=>{const v=o.v||0,n=qllHs(Math.floor(b*7),Math.floor(c*7),v*7+3);if(n<(o.ho||.07)&&a<.55)return NaN;const e=Math.min(b,c);if(e<.05){QLLB.q=QLR.ca;return .05}return(e<.12?-.08:0)+.10+(o.lit||0)*.2+qllTx(b*12,c*12,v)*.08}},
 // the ball she rolls up into: coat, cardigan, hide, all wound round
 wound:{r:QLR.co,f:(a,b,c)=>{const q=Math.sin(a*5+c*3+Math.sin(b*4)*1.4);if(q>.72)QLLB.q=QLR.hi;else if(q<-.8)QLLB.q=QLR.ca;return Math.sin(q*9)*.08}}
});
// evenly over a sphere: n directions
const qllDirs=n=>Array.from({length:n},(_,i)=>{const z=1-(i+.5)/n*2,r=Math.sqrt(1-z*z),a=i*2.39996;return[Math.cos(a)*r,Math.sin(a)*r,z]});
const QLQ={
 // hump: middle, radii (the quills' roots lie on it); ax: the way the umbrella looks (back and up)
 c:[-4,0,48],r:[19,18,16],ax:qllNm([-.88,0,.47]),hub:[-13,0,54],
 // the ribs: angle round the umbrella's stick
 R:Array.from({length:13},(_,i)=>({a:(i+.5)/13*6.2832,L:62+(i%2)*7})),
 Q:qllDirs(190).filter(d=>d[0]<.42&&d[2]>-.36&&d[0]*.8+d[2]>-.25).map((d,i)=>({d,L:25+qllHs(i,1)*17,h:qllHs(i,2),j:qllHs(i,3)*6.283}))
};
const qllAxes=u=>{const e1=qllNm(qllCr([0,1,0],u)),e2=qllCr(u,e1);return{u,e1,e2}},QLQU=qllAxes(QLQ.ax),QLGU=qllAxes(qllNm([-.45,0,.9]));
// p: {op: 0 shut … 1 the umbrella open, ra: how much it rattles, dn: how many quills she has 0..1, hot: they glow, t: seconds}
function qllQuills(p,C,g){const op=p.op||0,t=p.t||0,ra=p.ra||0,dn=p.dn==null?1:p.dn,hot=p.hot||0;
 for(let i=0;i<QLQ.Q.length;i++){const q=QLQ.Q[i],k=cl((dn-q.h*.92)*8,0,1);if(k<=.02)continue;const d=q.d,root=[C[0]+d[0]*(QLQ.r[0]-1.5),C[1]+d[1]*(QLQ.r[1]-1.5),C[2]+d[2]*(QLQ.r[2]-1.5)],l=cl(op*1.5-(.5-d[0])*.28,0,1),
   lie=qllNm([-1.05+d[0]*.2,d[1]*.62,d[2]*.42-.06]),up=qllNm([d[0]*.75-.34,d[1]*1.15,d[2]*.95+.18]);let v=qllNm(qllLp(lie,up,qllSm(l)));if(ra>0){const s=Math.sin(t*46+q.j)*ra*.13;v=qllNm([v[0]+s,v[1]+Math.cos(t*41+q.j*2)*ra*.13,v[2]+s*.6])}else{const s=Math.sin(t*1.7+q.j)*.025;v=qllNm([v[0]+s,v[1]+s,v[2]+s])}
   qllN(root,qllAdd(root,v,q.L*k*(1+l*.16)),1.75,QLM.quill,{g:g+(i%5),hot:hot*(.6+.4*Math.sin(t*20+q.j)),nl:0})}}
// the umbrella out of the back of her coat; k: how far open
function qllBrolly(p,hub,g,s=1,U=QLQU){const k=p.op||0,{u,e1,e2}=U,n=QLQ.R.length,t=p.t||0,ra=p.ra||0,D=p.uf||[0,0],K=Math.pow(cl(k,0,1),.8),P=[],M=[],I=[];
 // shut it hangs down behind her like a cape
 for(let i=0;i<n;i++){const q=QLQ.R[i],a=q.a,o=[0,1,2].map(j=>e1[j]*Math.cos(a)+e2[j]*Math.sin(a)),dn=qllNm([-.42-.1*Math.cos(a),Math.sin(a)*.34,-.86]),dp=qllNm(qllAdd(o,u,.20-.1*Math.sin(t*3+i)*ra));let v=qllNm(qllLp(dn,dp,K));if(ra>0)v=qllNm(qllAdd(v,u,Math.sin(t*44+i*2)*.05*ra));let L=q.L*s*(.62+.38*K);let e=qllAdd(hub,v,L);if(e[2]<2){const c=(hub[2]-2)/Math.max(.01,hub[2]-e[2]);e=qllAdd(hub,v,L*c);e[0]-=(1-c)*L*.35}P.push(e);M.push(qllLp(hub,e,.74));I.push(qllLp(hub,e,.36));void D}
 for(let i=0;i<n;i++){const j=(i+1)%n,sag=(a,b,w)=>qllAdd(qllLp(a,b,.5),qllNm(qllSub(hub,qllLp(a,b,.5))),w*s),mid=sag(M[i],M[j],5+5*K),o={g:g+(i%2),v:i+1};
  qllT(hub,I[i],I[j],QLM.cloth,o);qllT(I[i],M[i],mid,QLM.cloth,Object.assign({ho:.1},o));qllT(I[j],mid,M[j],QLM.cloth,Object.assign({ho:.1},o));qllT(I[i],mid,I[j],QLM.cloth,o)}
 for(let i=0;i<n;i++)qllN(hub,P[i],1.9*s,QLM.quill,{g:g+2+(i%2),hot:p.hot||0})}
const QLB0={lean:0,pz:0,sq:0,tw:0,hy:0,hp:-20,L:[31,20,2],R:[31,-20,2],FL:[-6,12,0],FR:[-6,-12,0],op:0,ra:0,dn:1,hot:0,t:0,mo:0,sd:.35,hu:.35,hx:0,hz:0,vi:1};
// a hand with needles for fingers; d the way it points, sp how far spread
function qllClaw(W,d,s,g,sz=1,ly=0,sp=.42){const sd=qllNm(qllCr(d,[0,0,1])),up=qllCr(sd,d);qllE(W,[4.2*sz,3.8*sz,3.4*sz],QLM.arm,{g,ly,k:2});for(let i=-1.5;i<=1.5;i++){const f=qllNm(qllAdd(qllAdd(d,sd,i*sp),up,-.12)),b=qllAdd(W,f,2.6*sz),m=qllAdd(b,qllNm(qllAdd(f,up,.18)),6.5*sz);qllC(b,m,1.7*sz,1.3*sz,QLM.hand,{g,k:1,ly});qllN(m,qllAdd(m,qllNm(qllAdd(f,up,-.28)),9*sz),1.25*sz,QLM.claw,{g:g+1,ly})}qllC(W,qllAdd(W,qllNm(qllAdd(d,sd,s*1.1)),7*sz),1.6*sz,1.1*sz,QLM.hand,{g,k:1,ly})}
function qllBeast(p0){const p=Object.assign({},QLB0,p0),D=Math.PI/180,dz=p.pz,ln=p.lean*D,piv=[-10,0,26+dz],Q=v=>qllAdd(piv,qllRz(qllRy(qllSub(v,[-10,0,26]),ln),p.tw*D)),AX=[[1,0,0],[0,1,0],[0,0,1]].map(v=>qllRz(qllRy(v,ln),p.tw*D)),E=(c,r,m,o)=>qllE(Q(c),r,m,Object.assign({ax:AX},o)),C=Q(QLQ.c);
 // legs: her skirt in rags, her stockings, her good shoes
 for(const[F,s,g]of[[p.FL,1,2],[p.FR,-1,6]]){const h=Q([-10,s*8,27]),an=[F[0]-1,F[1],F[2]+7],kn=qllBone(h,an,15,14,[1,s*.35,.1]);qllC(h,kn,8,5.6,QLM.rskirt,{g,k:3,v:s});qllC(h,kn,6.6,4.8,QLM.sock,{g,k:3});qllC(kn,an,4.8,3.4,QLM.sock,{g,k:3});const ft=(F[3]||0)*D,fw=[Math.cos(ft),0,-Math.sin(ft)];qllE([F[0]+fw[0]*2.6,F[1]+s*.4,F[2]+3+fw[2]*2.6],[7.2,4.1,3.6],QLM.shoe,{g:g+1,ax:[fw,[0,1,0],[Math.sin(ft),0,Math.cos(ft)]]})}
 // trunk
 E([-10,0,29],[11,11.5,9.5],QLM.back,{g:10,k:7});E([-3,0,46],[18.6,17.6,15.4],QLM.back,{g:10,k:8});E([9,0,41],[12.6,14,12.4],QLM.knit,{g:11,k:4});E([-2,0,33],[11.4,12.4,9],QLM.knit,{g:11,k:4});
 for(const s of[-1,1])E([5.4,s*13.4,47.5],[10.6,8,9.6],QLM.rag,{g:12,k:4,v:s+3,tr:1});E([9,0,52.4],[8.4,12.4,5.6],QLM.rag,{g:12,k:4,v:9,tr:1});
 // neck, head: still hers
 const hc=Q([31.5+p.hx,0,50+p.hz]);qllC(Q([12,0,50]),qllAdd(hc,qllRz([-4,0,-6],p.tw*D)),6.2,3.9,QLM.arm,{g:20,k:2});qllHead(hc,(p.hy+p.tw)*D,(p.hp)*D,(p.tl||0)*D,1.14,{mo:p.mo,sd:p.sd,vi:p.vi,shut:p.shut,hu:p.hu,g:70});
 // arms
 for(const[W,s,g]of[[p.L,1,24],[p.R,-1,32]]){const S_=Q([7.6,s*17.4,47]),e=qllBone(S_,W,21,24,qllNm([-.5,s*.8,.55]));qllC(S_,e,7,5,QLM.rag,{g,k:3,v:s+5});qllC(e,W,5.4,4.6,QLM.rsleeve,{g:g+1,v:s});qllC(e,W,4.6,3.1,QLM.arm,{g:g+2,k:2});const d=p.cd&&p.cd[s>0?0:1]||qllNm(qllAdd(qllNm(qllSub(W,e)),[.7,0,W[2]<9?.55:-.05]));qllClaw(W,d,s,g+3,1,0,p.sp||.42)}
 qllBrolly(p,Q(QLQ.hub),44);qllQuills(p,C,50)
 return{Q,C,head:hc}}
// ---------- the ball: everything wound up, quills all round; M: how it has turned (three rows) ----------
const QLBQ=qllDirs(150).map((d,i)=>({d,L:22+qllHs(i,11)*9,j:qllHs(i,12)*6.283}));
const qllTurn=(M,ax,a)=>{const c=Math.cos(a),s=Math.sin(a),[x,y,z]=ax,R=[[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]];return R.map(r=>[0,1,2].map(j=>r[0]*M[0][j]+r[1]*M[1][j]+r[2]*M[2][j]))};
// (its picture is taken with yaw 0: the turning is in M. z0 how high its middle is, s size, k how far she is wound up yet, hot)
function qllBall(p){const M=p.M,R=26*(p.s||1),z=p.z0==null?R+15:p.z0,c=[0,0,z],at=d=>[M[0][0]*d[0]+M[0][1]*d[1]+M[0][2]*d[2],M[1][0]*d[0]+M[1][1]*d[1]+M[1][2]*d[2],M[2][0]*d[0]+M[2][1]*d[1]+M[2][2]*d[2]],AX=[0,1,2].map(j=>[M[0][j],M[1][j],M[2][j]]),n=p.n||QLBQ.length,k=p.k==null?1:p.k,t=p.t||0;qllE(c,[R,R,R],QLM.wound,{ax:AX,g:1});
 for(let i=0;i<n;i++){const q=QLBQ[i],d=at(q.d),a=qllAdd(c,d,R-2),ra=(p.ra||0)*.1,e=ra?qllNm([d[0]+Math.sin(t*50+q.j)*ra,d[1]+Math.cos(t*47+q.j)*ra,d[2]]):d;let b=qllAdd(a,e,q.L*k*(p.s||1)*(p.ql||1));if(b[2]<.5){b=qllAdd(b,[0,0,1],.5-b[2])}qllN(a,b,2*(p.s>1?1.2:1),QLM.quill,{g:2+(i%6),hot:p.hot||0})}
 // the bun still looks out, and the pencil
 {const d=at([.2,.1,.97]),q=at([.9,-.3,.1]);qllE(qllAdd(c,d,R+1),[7,7,6],QLM.bun,{ax:AX,g:12});qllN(qllAdd(qllAdd(c,d,R+3),q,-13),qllAdd(qllAdd(c,d,R+3),q,13),1.5,QLM.pencil,{g:13})}}
// ---------- 3: as big as a van, on four arms ----------
const QLG={c:[-4,0,60],r:[52,44,34],hub:[-16,0,90],Q:qllDirs(330).filter(d=>d[0]<.62&&d[2]>-.12&&d[0]*.7+d[2]>-.18).map((d,i)=>({d,L:36+qllHs(i,21)*30,h:qllHs(i,22),j:qllHs(i,23)*6.283}))};
const QLG0={pz:0,lean:0,tw:0,roll:0,hy:0,hp:-30,H:[[70,60,3],[70,-60,3],[-48,64,3],[-48,-64,3]],ly:[0,0,0,0],op:0,ra:0,dn:1,hot:0,t:0,mo:0,sd:.7,hu:1,hx:0,hy_:0,hz:0,vi:1,lg:0};
function qllBig(p0){const p=Object.assign({},QLG0,p0),D=Math.PI/180,ln=p.lean*D,tw=p.tw*D,rl=p.roll*D,piv=[0,0,56],O=[0,0,56+p.pz],Rv=v=>qllRz(qllRy(qllRx(v,rl),ln),tw),Q=v=>qllAdd(O,Rv(qllSub(v,piv))),AX=[[1,0,0],[0,1,0],[0,0,1]].map(Rv),E=(c,r,m,o)=>qllE(Q(c),r,m,Object.assign({ax:AX},o)),t=p.t,C=Q(QLG.c);
 // her own two legs, not needed any more, in stockings and good shoes
 for(const s of[-1,1]){const w=Math.sin(t*3.1+s)*.22+p.lg*.4,h=Q([-46,s*8,46]),k=qllAdd(h,Rv([-9-w*6,s*3,-9])),a=qllAdd(k,Rv([-5+Math.sin(t*3.1+s+1)*4,s*1.5,-14]));qllC(h,k,6.4,4.6,QLM.sock,{g:s>0?2:3,k:2});qllC(k,a,4.4,3,QLM.sock,{g:s>0?2:3,k:2});qllE(qllAdd(a,Rv([1,0,-4])),[4,3.7,6.4],QLM.shoe,{g:s>0?4:5,ax:[Rv([0,0,-1]),Rv([0,1,0]),Rv([1,0,0])]})}
 E([-38,0,52],[20,22,18],QLM.skirt,{g:10,k:8});
 // the mound, the cardigan over the belly, what is left of the coat
 E(QLG.c,[50,42,33],QLM.back,{g:10,k:12});E([24,0,58],[34,34,28],QLM.back,{g:10,k:12});E([22,0,46],[33,30,24],QLM.knit,{g:11,k:6});for(const s of[-1,1]){E([31,s*25,62],[21,17,20],QLM.rag,{g:12,k:7,v:s+13,tr:1});E([-22,s*27,56],[19,15,17],QLM.rag,{g:12,k:7,v:s+17,tr:1})}E([38,0,72],[17,25,11],QLM.rag,{g:12,k:7,v:19,tr:1});
 // neck, head
 const hc=qllAdd(Q([78+p.hx,p.hy_,54+p.hz]),[0,0,0]),nk=Q([46,0,62]),nm=qllLp(nk,hc,.55);nm[2]+=5;qllC(nk,nm,13,8,QLM.arm,{g:20,k:4});qllC(nm,qllAdd(hc,qllRz([-5,0,-5],tw)),8,4.6,QLM.arm,{g:20,k:4});qllHead(hc,p.hy*D+tw,p.hp*D,(p.tl||0)*D,1.42,{mo:p.mo,sd:p.sd,vi:p.vi,shut:p.shut,hu:p.hu,g:100});
 // four arms in long white sleeves; far away they are drawn out and thinner
 const A=[[[29,33,60],50,52],[[29,-33,60],50,52],[[-24,33,56],48,50],[[-24,-33,56],48,50]];A.forEach(([s0,l1,l2],i)=>{const s=i%2?-1:1,W=p.H[i],S_=Q(s0),d=qllLen(qllSub(W,S_)),x=Math.max(1,d/(l1+l2)),n=1/Math.sqrt(Math.min(2.6,x)),e=qllBone(S_,W,l1,l2,qllNm([i<2?.12:-.25,s*.55,1])),ly=p.ly[i]||0,g=24+i*8;qllC(S_,e,13*n,9.5*n,QLM.rag,{g,k:5,v:i+5,ly});qllC(e,W,10*n,8*n,QLM.rsleeve,{g:g+1,v:i,ly});qllC(e,W,8*n,5.4*n,QLM.arm,{g:g+2,k:3,ly});const v=qllSub(W,e),dir=p.hd&&p.hd[i]||qllNm([v[0],v[1],W[2]<16?-.1*Math.hypot(v[0],v[1]):v[2]]);qllClaw(W,dir,s,g+3,2.15,ly,p.sp||.44)});
 // the umbrella over her, the quills
 if(p.op>.02||p.cape)qllBrolly(p,Q(QLG.hub),60,1.75,QLGU);
 const op=p.op||0;for(let i=0;i<QLG.Q.length;i++){const q=QLG.Q[i],k=cl((p.dn-q.h*.92)*8,0,1);if(k<=.02)continue;const root=[C[0],C[1],C[2]];{const r=Rv([q.d[0]*(QLG.r[0]-4),q.d[1]*(QLG.r[1]-4),q.d[2]*(QLG.r[2]-3)]);root[0]+=r[0];root[1]+=r[1];root[2]+=r[2]}const l=qllSm(cl(op*1.5-(.5-q.d[0])*.3,0,1)),lie=Rv(qllNm([-1+q.d[0]*.3,q.d[1]*.8,q.d[2]*.7])),up=Rv(qllNm([q.d[0]*1.05,q.d[1]*1.2,q.d[2]*.8+.1]));let v=qllNm(qllLp(lie,up,.18+.82*l));const ra=p.ra||0,s=ra>0?Math.sin(t*46+q.j)*ra*.1:Math.sin(t*1.6+q.j)*.03;v=qllNm([v[0]+s,v[1]+(ra>0?Math.cos(t*43+q.j)*ra*.1:s),v[2]+s*.6]);qllN(root,qllAdd(root,v,q.L*k*(1+l*.12)),2.5,QLM.quill,{g:70+(i%6),hot:p.hot*(.6+.4*Math.sin(t*20+q.j))})}
 return{Q,C,head:hc}}
