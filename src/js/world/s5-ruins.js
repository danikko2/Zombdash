//# world/s5-ruins.js — Temple of Nobody (map 24) in the 2.5D view, first part: helpers, the light of a rainforest night, the ground of old paving, the water that lies lower than the ground (the gorge with its cliffs, the black water round the great court, waterfalls), the river one wades through (Dec 25, 2026)
//# Its functions and constants start with rui / RUI (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-ruins.js. The further parts:
//# s5-ruins-2.js what is carved in stone (figures of slices: pillars, statues, the giant) and the temple · -3 the forest, the ways over the gorge, the water's life · -4 what glows and goes dark, sounds, dangers, numbers.
//# The map uses Landfall's forest floor, trees and thickets (s5-beach*.js: LFLIDS); what belongs to Landfall alone (hens, terns, the volcano, the arrival) is switched off for it below.
const RUIID='builtin-ruins',ruiOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return!!d&&d.id===RUIID},ruiIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===RUIID&&!!HS.PV;
LFLIDS.add(RUIID);
const ruiErr=[];   // what went wrong while building or drawing (the suite wants none)
const ruiSay=(w,e)=>{if(ruiErr.length<30)ruiErr.push(w+': '+(e&&e.message||e))};
const ruiTx=(k,w,h,f)=>whTx('rui|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f),ruiR=(a,b=0,c=0)=>pvHash(Math.round(a),Math.round(b),c+9101);
// a number from 0 to 1 that goes by the spot a thing stands on; a prop's own var; seconds; an ease; a mix of two colours
const ruiH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+9103),ruiV=v=>v.o&&v.o.vr!=null?+v.o.vr:ruiH(v,1);
const ruiSm=u=>u<=0?0:u>=1?1:u*u*(3-2*u),ruiMix=lflMix;
const ruiReal=()=>!!X&&!!X.drawImage&&hwCan()&&pkmReal();   // a real canvas (the tests' stand-in would only waste time on ripples)
const ruiOnS=(x,y,m)=>x>cam.x-m&&x<cam.x+W+m&&y>cam.y-m&&y<cam.y+H+m;
// noise that repeats: over nx cells across and ny down (u, v in cells)
const ruiN=(u,v,nx,ny,k)=>{const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),f=(p,q)=>pvHash(((p%nx)+nx)%nx,((q%ny)+ny)%ny,k+9111);return(f(i,j)*(1-s)+f(i+1,j)*s)*(1-t)+(f(i,j+1)*(1-s)+f(i+1,j+1)*s)*t};

// ================= the light =================
// A clear night under tall trees: blue-green, dark enough that what glows is what one steers by, never so dark that somebody comes unseen
CMLTI.ruinight={id:'ruinight',n:'Night in the rainforest',d:'A clear night under tall trees: blue-green, lit by what glows in it (Temple of Nobody).',mul:'#5b7898',scr:'60,120,150',sa:.05,lit:1,def:1};

// ================= what is Landfall's alone =================
// (its lists of functions are asked for on every map drawn its way: the ones it brought itself do nothing here)
{const f0=[...LFLGL];for(let i=0;i<LFLGL.length;i++){const f=f0[i];LFLGL[i]=function(V,c,t){if(ruiIs())return;return f(V,c,t)}}}
LFLMKS.push((V,d)=>{if(!ruiOn(d))return;V.LFAN=[];V.LFBF=[];V.LFWB=[];V.LFSH=[];V.LFFF=[];V.LFSO=[]});
LFLTK.push(()=>{if(!ruiIs())return;LFLTN.L.length=0;LFLTN.next=99;LFLQK.next=999;LFLQK.now=0;LFLAV.t=-1;HS.PV._bt=9});
{const a0=lflAir;lflAir=function(V,t){if(ruiIs()){for(const f of RUIAIR)try{f(V,t)}catch(e){ruiSay('air',e)}return}return a0.apply(this,arguments)}}
{const c0=camT;camT=function(p){if(!ruiIs())return c0.apply(this,arguments);const y=LFLCM.y0;LFLCM.y0=-1e9;let r;try{r=c0.apply(this,arguments)}finally{LFLCM.y0=y}return r!==p||!p?r:ruiLook(p)}}
const RUIAIR=[];   // in the air, over the people, before the night: f(V, t)
// where the picture looks a little further than it stands: [x0, y0, x1, y1, how far north (a share of the screen's height), on a phone, how soft its edges are]: the giant over the gorge, the wall pictures
const RUILK=[[1500,3110,2600,3480,.19,.22,130],[1720,300,2376,640,.12,.16,90]];
function ruiLook(p){let u=0;for(const[a,b,c,d,k,ph,s]of RUILK){const e=Math.min(p.x-a,c-p.x,p.y-b,d-p.y);if(e<=0)continue;u=Math.max(u,(H<520?ph:k)*ruiSm(Math.min(1,e/s)))}return u?{x:p.x,y:p.y-H*u}:p}

// How quiet it is: 0 the night as it is, 1 no sound of it and hardly a glow. The guardian sets it when she comes (bosses/petra.js), a wave that begins hushes the frogs through RUIE (s5-ruins-4.js)
let RUIHUSH=0;

// ================= old paving =================
// Stone of the temple, from where the moon catches it to the dark of a joint
const RUIST=['#b3b8a8','#9aa092','#838a7d','#6c7368','#545b52','#3d443d','#282e2a'];
// A piece of paving inside an outline (path ruipave). k: which stones: court (large, laid true), old (sunk, broken, green between them), hall (wet, darker), room (warm, worn smooth);
// e: how much of its edge is gone (0..1); s: how large the slabs are
const RUIPV={court:{w:[52,92],h:46,t:[['#8b9183','#949a8c','#7f8578','#9da394'],'#2f352e'],moss:.16,cr:.10,gone:0},old:{w:[38,74],h:38,t:[['#7a8072','#868c7d','#6e7467','#8f9585'],'#262c25'],moss:.34,cr:.16,gone:.05,v:.36,g:.5},hall:{w:[46,84],h:42,t:[['#6f7d78','#7a8882','#64726d','#84918b'],'#1e2a2a'],moss:.2,cr:.12,gone:.02},room:{w:[58,96],h:48,t:[['#a29c84','#ada78e','#969078','#b6b097'],'#3a372c'],moss:.08,cr:.08,gone:0}};
const ruiDots=(g,L)=>{for(const[c,x,y,w,h]of L){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}};
// one slab at (x, y), w × h: its joint, its body with a light and a dark edge, grain, now and then a crack, a lost corner, moss
function ruiSlab(g,x,y,w,h,K,sd){const r=k=>pvHash(Math.round(x)*3+k*7,Math.round(y)*5-k,sd+9121),T=K.t[0],c=T[Math.floor(r(1)*T.length)],sink=r(2)<.12?.86:1,lg=K.v?ruiN3(x/230,y/190,2,sd+77):.5,dg=K.g?ruiCl((ruiN3(x/130,y/120,5,sd+78)-.56)*4,0,1)*K.g:0,b=pcSh(dg>.04?ruiMix(c,'#55693f',dg):c,sink*(.94+r(3)*.12)*(1+(K.v||0)*(lg-.5)*1.5)),j=1+(r(4)<.3?1:0);
 g.fillStyle=K.t[1];g.fillRect(x,y,w,h);const X0=x+j,Y0=y+j,W_=w-j-1,H_=h-j-1;g.fillStyle=b;g.fillRect(X0,Y0,W_,H_);
 g.fillStyle=pcSh(b,1.16);g.fillRect(X0,Y0,W_,1);g.fillRect(X0,Y0,1,H_);g.fillStyle=pcSh(b,.8);g.fillRect(X0,Y0+H_-2,W_,2);g.fillRect(X0+W_-1,Y0,1,H_);
 // worn hollow in the middle, grain
 g.fillStyle=pcSh(b,.955);g.fillRect(X0+W_*.18|0,Y0+H_*.24|0,W_*.62|0,H_*.5|0);const n=Math.round(w*h/170);for(let i=0;i<n;i++){const u=pvHash(i,Math.round(x+y*3),sd+9122),v=pvHash(i,Math.round(y+x*3),sd+9123);g.fillStyle=u*7%1<.5?pcSh(b,.84):pcSh(b,1.12);g.fillRect(X0+2+Math.floor(u*(W_-5)),Y0+2+Math.floor(v*(H_-4)),1+(v*9%1<.4?1:0)+1,1)}
 if(r(5)<K.cr){let u=X0+W_*(.2+r(6)*.6),v=Y0,dx=(r(7)-.5)*1.6;g.fillStyle=pcSh(b,.55);while(v<Y0+H_-1){g.fillRect(Math.round(u),v,1,2);if(pvHash(Math.round(u),v,sd)<.4)dx=(pvHash(v,Math.round(u),sd)-.5)*2.4;u=ruiCl(u+dx,X0+2,X0+W_-3);v+=2}}
 if(r(8)<K.cr){const s=5+r(9)*9,e=r(10)<.5;g.fillStyle=K.t[1];for(let i=0;i<s;i++)g.fillRect(e?X0:X0+W_-Math.ceil(s-i),Y0+H_-i-1,Math.ceil(s-i),1);g.fillStyle='#4f6a3c';for(let i=1;i<s-2;i+=2)g.fillRect(e?X0+1:X0+W_-Math.ceil(s-i)+1,Y0+H_-i-1,2,1)}
 // moss along a joint, a tuft in a corner
 const m=r(11)<K.moss*1.6?4+Math.floor(r(12)*9):0;for(let i=0;i<m;i++){const u=pvHash(i,Math.round(x),sd+9124),v=pvHash(i,Math.round(y),sd+9125),bt=r(13)<.6,px=bt?X0+u*W_:X0+(u<.5?0:W_-3),py=bt?Y0+H_-1-v*4:Y0+v*H_;g.fillStyle=['#3f5a36','#54733f','#6c8c4a','#33492e'][Math.floor(v*4)];g.fillRect(Math.round(px),Math.round(py),2+Math.floor(u*3),2)}
 if(r(14)<K.moss*.42){const u=X0+r(15)*W_,v=Y0+H_;for(let i=0;i<5;i++){g.fillStyle=i%2?'#7f9c52':'#4d6b3a';const l=4+(i*3+Math.floor(r(16)*5))%6;g.fillRect(Math.round(u-4+i*2),Math.round(v-l),1,l)}}}
function ruiPave(g,P,o){if(P.length<3)return;const k=po(o,'k','old'),K=RUIPV[k]||RUIPV.old,B=cmPolyBB(P);if(!hwCan()){cmFillPoly(g,P,K.t[0][1]);return}const e=ruiCl(+po(o,'e',0),0,1),sd=Math.round(cmR(o,1,1)*60),C=P.concat([P[0]]),x0=Math.max(-90,B.x0),x1=Math.min(WW+90,B.x1),z=ruiCl(+po(o,'s',1),.5,2),hh=Math.round(K.h*z);
 g.save();try{if(!e){g.beginPath();pkmTrace(g,P);g.clip();g.fillStyle=K.t[1];g.fillRect(x0,B.y0,x1-x0,B.y1-B.y0)}
  // (gr: slabs of one size on a straight grid: RUISLAB, s5-ruins-2.js)
  if(+po(o,'gr',0)){const q=RUISLAB;for(let y=q.y-Math.ceil((q.y-B.y0)/q.h)*q.h;y<B.y1;y+=q.h)for(let x=q.x-Math.ceil((q.x-x0)/q.w)*q.w;x<x1;x+=q.w)ruiSlab(g,x,y,q.w,q.h,K,sd)}
  else for(let y=Math.floor(B.y0/hh)*hh,j=0;y<B.y1;y+=hh,j++){let x=x0-pvHash(j,sd,9126)*K.w[1]*z,i=0;const y_=y;while(x<x1){const u=pvHash(i++,j*3+sd,9127),w=Math.round((K.w[0]+u*(K.w[1]-K.w[0]))*z),mx=x+w/2,my=y_+hh/2;if(e){const dd=cmPolyDist(C,mx,my),n=(cmPolyIn(P,mx,my)?dd:-dd);if(n<-6||n<e*76&&pvHash(i,j,sd+9128)>Math.max(.06,.2+n/(e*76)*.86)){x+=w;continue}}
   if(e&&pvHash(i*3,j,sd+9129)<K.gone){x+=w;continue}ruiSlab(g,Math.round(x),y_,w,hh,K,sd);x+=w}}}finally{g.restore()}}
const RUIPK=[['court','Great court (large slabs)'],['old','Old paving, sunk and green'],['hall','Wet hall floor'],['room','Warm worn stone']];
cmAddPath({id:'ruipave',n:'Temple paving (large old slabs)',cat:'shape',closed:1,sharp:1,pri:-112,def:{o:{k:'old',e:0,s:1}},opts:[['k','Stones',RUIPK],['e','How much of its edge is gone',[0,1]],['s','Size of the slabs',[.5,2]],['gr','On the great court’s straight grid','chk']],f:ruiPave});
// Broad steps, seen from above (area ruistep): n treads, each with a light nosing and its shade; a: which way they lead down (s, n, e, w)
function ruiSteps(g,o){const n=ruiCl(Math.round(+ao(o,'n',4)),1,12),a=ao(o,'a','s'),v=a=='e'||a=='w';if(!hwCan()){g.fillStyle='#8f9486';g.fillRect(o.x,o.y,o.w,o.h);return}const L=v?o.w:o.h,B=v?o.h:o.w,st=L/n;for(let i=0;i<n;i++){const q=a=='s'||a=='e'?i:n-1-i,p=i*st,R=(c,b0,b1,p0,p1)=>{g.fillStyle=c;const x=v?o.x+p0:o.x+b0,y=v?o.y+b0:o.y+p0,w=v?p1-p0:b1-b0,h=v?b1-b0:p1-p0;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))},lt=1.1-.3*q/n;let s=0,k=0;
   while(s<B){const w=Math.min(B-s,40+pvHash(k,i+Math.round(o.x),9131)*46),u=pvHash(k,i*7+Math.round(o.y),9132),c=pcSh(['#8b9183','#949a8c','#838a7c','#9aa091'][Math.floor(u*4)],lt*(.94+u*.1));R('#262c25',s,s+w,p,p+st);R(c,s+1,s+w-1,p+1,p+st-1);const dn=a=='s'||a=='e';R(pcSh(c,1.22),s+1,s+w-1,dn?p+st-4:p+1,dn?p+st-2:p+3);R('rgba(10,16,16,.5)',s,s+w,dn?p+st-2:p,dn?p+st:p+1.6);R('rgba(10,16,16,.2)',s+1,s+w-1,dn?p+1:p+st-5,dn?p+5:p+st-1);
    for(let j=0;j<5;j++){const m=pvHash(j,k+i*9,9133);R(m<.5?pcSh(c,.82):pcSh(c,1.1),s+3+m*(w-8),s+5+m*(w-8),p+3+pvHash(j,k,9134)*(st-7),p+4+pvHash(j,k,9134)*(st-7))}if(u<.24)for(let j=0;j<6;j++)R(['#3f5a36','#5f7d45'][j%2],s+w*pvHash(j,k,9135),s+w*pvHash(j,k,9135)+3,dn?p:p+st-3,dn?p+2:p+st);if(u>.86){R('#262c25',s+w*.6,s+w*.6+7,dn?p+st-6:p+1,dn?p+st-1:p+5)}s+=w;k++}}}
cmAddArea({id:'ruistep',n:'Broad temple steps',cat:'ground',fl:null,def:{w:160,h:60,o:{n:4,a:'s'}},opts:[['n','Treads',[1,12]],['a','They lead down to the',[['s','South'],['n','North'],['e','East'],['w','West']]]],min:[24,16],pri:-108,f:ruiSteps});
// The round relief in the great court's middle (path ruidisc: its middle, a point on its rim): rings of stones, cups all round, and in the middle a face that somebody went to a lot of trouble to remove
function ruiDisc(g,P){if(P.length<2)return;const[x,y]=P[0],R=Math.hypot(P[1][0]-x,P[1][1]-y);if(!hwCan()){g.fillStyle='#8f9486';g.beginPath();g.arc(x,y,R,0,7);g.fill();return}
 const ring=(r0,r1,n,f)=>{for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319;g.beginPath();g.arc(x,y,r1,a,b);g.arc(x,y,r0,b,a,true);g.closePath();g.fillStyle='#2f352e';g.fill();g.beginPath();const p=1.2/r1;g.arc(x,y,r1-1.2,a+p,b-p);g.arc(x,y,r0+1.2,b-p,a+p,true);g.closePath();g.fillStyle=f(i);g.fill()}},C=['#8b9183','#979d8e','#7e8477','#a1a797'],c=(i,k)=>pcSh(C[Math.floor(ruiR(i,k,31)*4)],.94+ruiR(i,k,32)*.1);
 ring(R*.86,R,26,i=>c(i,1));ring(R*.62,R*.86,16,i=>pcSh(c(i,2),.86));ring(R*.55,R*.62,30,i=>c(i,3));g.beginPath();g.arc(x,y,R*.55,0,7);g.fillStyle='#868c7e';g.fill();
 // a cup in every stone of the second ring
 for(let i=0;i<16;i++){const a=(i+.5)/16*6.28319;g.save();g.translate(x+Math.cos(a)*R*.74,y+Math.sin(a)*R*.74);g.rotate(a+1.5708);const s=R/170;for(const[k,dx,dy]of[['#4d544b',0,0],['#b4baa9',-1,-1]]){g.fillStyle=k;g.beginPath();g.moveTo(-9*s+dx,-9*s+dy);g.lineTo(9*s+dx,-9*s+dy);g.lineTo(5*s+dx,3*s+dy);g.lineTo(2*s+dx,4*s+dy);g.lineTo(2*s+dx,9*s+dy);g.lineTo(6*s+dx,12*s+dy);g.lineTo(-6*s+dx,12*s+dy);g.lineTo(-2*s+dx,9*s+dy);g.lineTo(-2*s+dx,4*s+dy);g.lineTo(-5*s+dx,3*s+dy);g.closePath();g.fill()}g.restore()}
 // the mane round the face, the face: a hollow full of chisel marks
 const m=(n,r0,r1,col,o)=>{g.fillStyle=col;for(let i=0;i<n;i++){const a=(i+.5*(o||0))/n*6.28319;g.beginPath();g.moveTo(x+Math.cos(a-.12)*r0,y+Math.sin(a-.12)*r0);g.lineTo(x+Math.cos(a+.03)*r1,y+Math.sin(a+.03)*r1);g.lineTo(x+Math.cos(a+.12)*r0,y+Math.sin(a+.12)*r0);g.closePath();g.fill()}};
 m(22,R*.28,R*.5,'#5d645a');m(22,R*.27,R*.47,'#a9af9f',.6);m(22,R*.26,R*.42,'#7b8174',1);g.fillStyle='#4a5148';g.beginPath();g.ellipse(x,y+R*.02,R*.25,R*.3,0,0,7);g.fill();g.fillStyle='#6d7469';g.beginPath();g.ellipse(x+1,y+R*.03,R*.225,R*.275,0,0,7);g.fill();
 for(let i=0;i<46;i++){const a=ruiR(i,1,33)*6.283,r=Math.sqrt(ruiR(i,2,33)),u=x+Math.cos(a)*r*R*.2,v=y+R*.03+Math.sin(a)*r*R*.25,d=-.9+ruiR(i,3,33)*.7,l=4+ruiR(i,4,33)*9;g.strokeStyle=i%3?'#474e46':'#99a08f';g.lineWidth=i%3?2:1;g.beginPath();g.moveTo(u,v);g.lineTo(u+Math.cos(d)*l,v+Math.sin(d)*l);g.stroke()}
 for(let i=0;i<70;i++){const a=ruiR(i,5,33)*6.283,r=R*(.2+.78*Math.sqrt(ruiR(i,6,33)));g.fillStyle=['#3f5a36','#56743f','#33492e'][i%3];g.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),2+i%3,2)}
 // cracks right through it
 for(let i=0;i<4;i++){let a=ruiR(i,7,33)*6.283,u=x+Math.cos(a)*R*.98,v=y+Math.sin(a)*R*.98;a+=Math.PI+(ruiR(i,8,33)-.5);g.fillStyle='#323830';for(let j=0;j<R*.42;j++){g.fillRect(Math.round(u),Math.round(v),2,2);a+=(pvHash(i,j,9136)-.5)*.5;u+=Math.cos(a)*2;v+=Math.sin(a)*2}}}
cmAddPath({id:'ruidisc',n:'Round relief in the paving (its middle and a point on its rim)',cat:'shape',closed:0,sharp:1,pri:-104,def:{o:{}},opts:[],f:ruiDisc});

// ================= water that lies lower =================
// A closed path (kind ruideep); its water lies d below the ground. k: cliff (a gorge: rock down to a river that runs east) or block (masonry down to still black water). Nobody walks in it; what lies over it (areas with walk: bridges, causeways)
// is open. All of it is drawn every frame under the people, for it shifts against its rim as the camera moves: the water on its own plane, then the walls down to it, row by row
const RUIDK={cliff:{st:46,rag:9,p:[2,34],n:5},block:{st:120,rag:0,p:[0,3],n:2}};
const ruiRing=P=>{const Q=P.slice();while(Q.length>3&&Math.hypot(Q[0][0]-Q[Q.length-1][0],Q[0][1]-Q[Q.length-1][1])<2)Q.pop();return Q};
// its outline as the game draws it: a cliff's is ragged
function ruiDeepRim(o){const k=RUIDK[po(o,'k','cliff')]||RUIDK.cliff,P=ruiRing(cmPathSm(o));if(!k.rag)return P;return pkmLoop(P,k.st).map((p,i,R)=>{if(p[0]<8||p[0]>WW-8)return p;const n=pkmIn(R,i),q=(pvHash(Math.round(p[0]),Math.round(p[1]),9141)-.5)*2*k.rag+(pvHash(i>>1,3,9142)-.5)*k.rag;return[p[0]+n[0]*q,p[1]+n[1]*q]})}
function ruiDeepMake(o,d){const k=po(o,'k','cliff'),K=RUIDK[k]||RUIDK.cliff,dp=+po(o,'d',160),P0=ruiDeepRim(o),P=[];for(let i=0;i<P0.length;i++){const a=P0[i],b=P0[(i+1)%P0.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/128));for(let j=0;j<n;j++)P.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
 const B=cmPolyBB(P),S={o,k,K,P,d:dp,hw:-dp,s:1/(1+dp/PVZ),bb:[B.x0,B.y0,B.x1,B.y1],E:[],F:[]},N=[];let u=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=l?[-(b[1]-a[1])/l,(b[0]-a[0])/l]:[0,1];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!cmPolyIn(P,m[0]+n[0]*3,m[1]+n[1]*3))n=[-n[0],-n[1]];N.push(n);S.E.push({a,b,l,n,u,out:m[0]<3||m[1]<3||m[0]>WW-3||m[1]>WH-3});u+=l}
 S.E.forEach((e,i)=>{const p=N[(i+N.length-1)%N.length],q=N[(i+1)%N.length],nm=(a,b)=>{const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y)||1;return[x/l,y/l]};e.na=k=='block'&&Math.abs(e.n[0]*p[1]-e.n[1]*p[0])>.5?e.n:nm(e.n,p);e.nb=k=='block'&&Math.abs(e.n[0]*q[1]-e.n[1]*q[0])>.5?e.n:nm(e.n,q)});
 S.F=(d.paths||[]).filter(q=>q.p=='ruifall').map(q=>{const L=cmPathSm(q);return{o:q,a:L[0],b:L[L.length-1],k:po(q,'k','moon')}}).filter(f=>{const m=[(f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2+14];return cmPolyIn(P,m[0],m[1])});
 // (the bed's lights: where a glow lies in the water, given by the other parts)
 return S}
// ---- the pictures of its walls: one long strip that repeats, w px round, as high as it is deep ----
const RUICW=1024;
// rock: beds of stone with lit ledges and dark undercuts, joints, moss and ferns on the ledges, roots and lianas that hang down from the rim; darker and greener the further down
const ruiCliffTx=dp=>ruiTx('cliff|'+dp,RUICW+128,dp,(q,W_,H_)=>{const N=RUICW,T=['#8d9384','#767d70','#60675c','#4b534b','#38403b','#28302e','#1c2424'],bed=26;
 for(let y=0;y<H_;y+=2)for(let x=0;x<N;x+=2){const wv=ruiN(x/64,1.5,16,8,1)*20+ruiN(x/22,3.5,N/22|0,8,2)*7,v=y+wv,b=Math.floor(v/bed),f=(v-b*bed)/bed,jw=34+pvHash(b,3,9151)*30,n_=Math.max(3,Math.round(N/jw)),ju=((x+pvHash(b,4,9151)*90)/N*n_)%n_,jf=ju-Math.floor(ju),blk=pvHash(Math.floor(ju)%n_,b,9152);
   let t=2.3+(f<.16?-1.5:f<.3?-.5:f>.86?1.5:f>.7?.6:0)+(blk-.5)*1.3+(ruiN(x/16,y/10,64,40,3)-.5)*1.5+(pvHash(x>>1,y>>1,9153)-.5)*.9+(jf<.05||jf>.96?1.7:0)+y/H_*2.2;spR(q,T[ruiCl(Math.round(t),0,6)],x,y,2,2)}
 // green on the ledges, more of it above
 for(let i=0;i<N*.9;i++){const x=Math.floor(pvHash(i,1,9154)*N),b=Math.floor(pvHash(i,2,9154)*pvHash(i,3,9154)*(H_/bed+1)),wv=ruiN(x/64,1.5,16,8,1)*20+ruiN(x/22,3.5,N/22|0,8,2)*7,y=b*bed-wv;if(y<-4||y>H_-8)continue;const h=pvHash(i,4,9154);if(h<.72){for(let k=0;k<3;k++)spR(q,['#3e5a38','#587744','#749250','#2d4430'][(i+k)%4],x+k*2-2,y+(i+k)%3,3,2)}else for(let k=-3;k<=3;k++)for(let z=0;z<7;z++)spR(q,z%2?'#3b5a38':'#6b8f4c',x+k*z*.5,y+3-Math.sin((z+1)/3)*4+z*.5,1,1)}
 // water that seeps out and shines
 for(let i=0;i<14;i++){const x=Math.floor(pvHash(i,5,9155)*N),y=20+pvHash(i,6,9155)*H_*.4;for(let z=0;z<H_-y;z+=2)if(pvHash(i,z,9156)<.62)spR(q,'rgba(150,196,200,.34)',x+Math.sin(z*.05+i)*2,y+z,1,2)}
 // roots and lianas over the edge
 for(let i=0;i<58;i++){const x=pvHash(i,7,9157)*N,l=22+pvHash(i,8,9157)*H_*.72,th=pvHash(i,9,9157),dx=(pvHash(i,10,9157)-.5)*.3;for(let z=0;z<l;z++){const X_=((x+dx*z+Math.sin(z*.07+i)*3)%N+N)%N,w=th>.74?Math.max(1.4,4.6*(1-z/l)):1.2;spR(q,'#17150f',X_-w/2-1,z,w+2,1);spR(q,th>.74?(z%5<3?'#6b5a40':'#57482f'):'#4b5f36',X_-w/2,z,w,1);if(th<=.74&&z%5==i%5){spR(q,i%2?'#5f8246':'#7c9c54',X_-3,z,3,2);spR(q,'#46663a',X_+1,z+2,3,2)}}}
 // the rim itself: broken stone, turf over it
 for(let x=0;x<N;x+=2){const r=pvHash(x>>3,1,9158);spR(q,'#a4ab98',x,0,2,2);spR(q,'#2a302a',x,2+r*3,2,1);if(r<.6){const l=3+pvHash(x,2,9158)*7;spR(q,x%4?'#4f6d3c':'#6f8f4a',x,0,1,l)}}
 q.drawImage(q.canvas,0,0,128,H_,N,0,128,H_)});
// what juts out at its foot: boulders and ledges, wet; clear above them
const ruiFootTx=dp=>ruiTx('foot|'+dp,RUICW+128,62,(q,W_,H_)=>{const N=RUICW,T=['#7c8579','#616b62','#4a544e','#364040','#252e30','#182022'];const top=x=>{let m=44;for(let i=-1;i<26;i++){const cx=(i+.5)*N/24+(pvHash((i+24)%24,1,9161)-.5)*30,r=18+pvHash((i+24)%24,2,9161)*22,u=Math.abs(x-cx)/r;if(u<1)m=Math.min(m,46-(18+pvHash((i+24)%24,3,9161)*22)*Math.sqrt(1-u*u))}return m+(pvHash(x>>2,5,9161)-.5)*3};
 for(let x=0;x<N;x+=2){const y0=Math.floor(top(x)/2)*2,sl=top(x+4)-top(x-4);for(let y=Math.max(0,y0);y<H_;y+=2){const f=(y-y0),t=1.5+(f<5?-1.7:f<10?-.7:0)+sl*.09+f*.05+(ruiN(x/12,y/8,85,20,5)-.5)*1.6+(pvHash(x>>1,y>>1,9162)-.5)*.8+(y>50?1.2:0);spR(q,T[ruiCl(Math.round(t),0,5)],x,y,2,2)}if(pvHash(x,6,9161)<.5)spR(q,'#4c6c42',x,y0,2,2)}q.drawImage(q.canvas,0,0,128,H_,N,0,128,H_)});
// masonry: two courses of blocks, a coping on top, slime where the water stands
const ruiQuayTx=dp=>ruiTx('quay|'+dp,RUICW+128,dp*2,(q,W_,H_)=>{const N=RUICW,ch=Math.round(H_/Math.max(1,Math.round(H_/22)));for(let j=0;j*ch<H_;j++){let x=0,i=0;while(x<N){let w=36+Math.floor(pvHash(i,j,9171)*34);if(N-x-w<30)w=N-x;const u=pvHash(i,j,9172),c=pcSh(['#7f8679','#8a9183','#737a6e','#949b8c'][Math.floor(u*4)],1-.4*j*ch/H_),y=j*ch;spR(q,'#1f2624',x,y,w,ch);spR(q,c,x+1,y+1,w-2,ch-2);spR(q,pcSh(c,1.18),x+1,y+1,w-2,1.6);spR(q,pcSh(c,.76),x+1,y+ch-4,w-2,3);for(let k=0;k<7;k++)spR(q,k%2?pcSh(c,.82):pcSh(c,1.1),x+3+pvHash(k,i+j*9,9173)*(w-8),y+4+pvHash(k,i*3+j,9174)*(ch-9),2+k%3,1.6);if(u<.2)spR(q,'#1f2624',x+w*.4,y+2,1.4,ch*.6);x+=w;i++}}
 for(let x=0;x<N;x+=3){const l=H_*(.56+ruiN(x/20,1,51,4,7)*.3);spR(q,'rgba(30,52,40,.72)',x,l,3,H_);if(pvHash(x,3,9175)<.34)spR(q,'rgba(86,120,64,.7)',x,l-3,3,5+pvHash(x,4,9175)*8)}for(let i=0;i<44;i++){const x=pvHash(i,5,9176)*N,l=6+pvHash(i,6,9176)*H_*.6;for(let z=0;z<l;z+=2)spR(q,z%6<4?'#4e6c3e':'#6d8f4e',x+Math.sin(z*.3+i)*2,z,2,2)}q.drawImage(q.canvas,0,0,128,H_,N,0,128,H_)});
// ---- its water: a dark tile that repeats, long streaks across for a river, calm for the still kind ----
const ruiDarkTx=k=>ruiTx('dark|'+k,512,512,(q,N)=>{const T=k=='cliff'?['#0f2833','#13303c','#193b47','#214855','#2f5f6b']:['#0c2129','#10282f','#152f37','#1a3a42','#23484f'];for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const v=k=='cliff'?ruiN(x/128,y/20,4,26,1)*.5+ruiN(x/42,y/9,12,57,2)*.32+pvHash(x>>1,y>>1,9181)*.12:ruiN(x/86,y/52,6,10,3)*.6+ruiN(x/26,y/16,20,32,4)*.26+pvHash(x>>1,y>>1,9181)*.12;spR(q,T[ruiCl(Math.floor((v-.2)/.55*5),0,4)],x,y,2,2)}});
// one row after another of an edge's wall: from height h1 down to h0, set out p1 to p0 px over the water; the picture tx from u on
function ruiFace(g,c,e,tx,n,h1,h0,p1,p0){const th=tx.height/n,u=((e.u%RUICW)+RUICW)%RUICW,l=e.l;for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,ha=h1+(h0-h1)*a,hb=h1+(h0-h1)*b,pa=p1+(p0-p1)*a,pb=p1+(p0-p1)*b,A=c.pr(e.a[0]+e.na[0]*pa,e.a[1]+e.na[1]*pa,ha),B=c.pr(e.b[0]+e.nb[0]*pa,e.b[1]+e.nb[1]*pa,ha),D=c.pr(e.a[0]+e.na[0]*pb,e.a[1]+e.na[1]*pb,hb);g.save();g.transform((B[0]-A[0])/l,(B[1]-A[1])/l,(D[0]-A[0])/th,(D[1]-A[1])/th,A[0],A[1]);g.drawImage(tx,u,k*th,l,th,0,0,l+.7,th+.7);g.restore()}}
const RUIDW=[],RUIDA=[];   // more to draw on such water: before its walls f(S, g, eye, t), and after them
function ruiDeepDraw(S,t){const g=X,c=pkmEye(),{hw,s,K}=S,x0=cam.x-2,y0=cam.y-2,x1=x0+W+4,y1=y0+H+4,sm=g.imageSmoothingEnabled;g.save();try{g.beginPath();pkmTrace(g,S.P);g.clip();g.imageSmoothingEnabled=false;
  // the water, on its own plane
  const X_=x=>c.x+(x-c.x)*s,Y_=y=>c.y+(y-c.y)*s,T=ruiDarkTx(S.k),N=512*s,fl=S.k=='cliff'?t*26:t*2.2,ox=X_(fl%512),oy=Y_(0),bx0=Math.max(x0,S.bb[0]-20),bx1=Math.min(x1,S.bb[2]+20),by0=Math.max(y0,S.bb[1]-20),by1=Math.min(y1,S.bb[3]+20);
  for(let j=Math.floor((by0-oy)/N);oy+j*N<by1;j++)for(let i=Math.floor((bx0-ox)/N);ox+i*N<bx1;i++)g.drawImage(T,ox+i*N,oy+j*N,N+.6,N+.6);
  {const Rp=prtRipples(),n=PRTRN,fr=Math.floor(t*(S.k=='cliff'?9:5)),px=c.x*(1-s)+(S.k=='cliff'?t*44:t*3),py=c.y*(1-s);g.globalAlpha=S.k=='cliff'?.62:.42;for(let j=Math.floor((by0-py)/n);py+j*n<by1;j++)for(let i=Math.floor((bx0-px)/n);px+i*n<bx1;i++)g.drawImage(Rp[pvHash(i>>1,j,9191)<.5?1:2][((fr+i*3+j*5)%PRTRF+PRTRF)%PRTRF],Math.round(px+i*n),Math.round(py+j*n));g.globalAlpha=1}
  for(const f of RUIDW)f(S,g,c,t);
  // the bank's shade on it
  g.lineJoin='round';for(const[w,a]of S.k=='cliff'?[[150,.16],[84,.22],[36,.3]]:[[34,.24],[14,.3]]){g.beginPath();pkmTrace(g,S.P);g.strokeStyle='rgba(2,8,12,'+a+')';g.lineWidth=w;g.stroke()}
  // the walls that look at us
  const F=S.k=='cliff'?ruiCliffTx(S.d):ruiQuayTx(S.d),Q=S.k=='cliff'?ruiFootTx(S.d):null,on=e=>!e.out&&(c.x-e.a[0])*e.n[0]+(c.y-e.a[1])*e.n[1]>2&&Math.max(e.a[0],e.b[0])>x0-80&&Math.min(e.a[0],e.b[0])<x1+80&&Math.max(e.a[1],e.b[1])>y0-150&&Math.min(e.a[1],e.b[1])<y1+30,L=S.E.filter(on);
  for(const e of L){ruiFace(g,c,e,F,K.n,0,hw,K.p[0],K.p[1]);const dk=.42*(1-Math.max(0,e.n[1]));if(dk>.04){const A=c.pr(e.a[0],e.a[1],0),B=c.pr(e.b[0],e.b[1],0),D=c.pr(e.b[0]+e.nb[0]*K.p[1],e.b[1]+e.nb[1]*K.p[1],hw),E=c.pr(e.a[0]+e.na[0]*K.p[1],e.a[1]+e.na[1]*K.p[1],hw);g.fillStyle='rgba(3,9,12,'+dk.toFixed(3)+')';g.beginPath();pkmTrace(g,[A,B,D,E]);g.fill()}}
  if(Q)for(const e of L)ruiFace(g,c,e,Q,2,hw+46,hw-8,30,50);
  // where they meet the water: a thin line that breathes
  g.strokeStyle=S.k=='cliff'?'rgba(190,226,226,.4)':'rgba(150,190,190,.3)';g.lineWidth=1.4;g.setLineDash&&g.setLineDash([16,9,34,13,8,20]);g.lineDashOffset=-t*(S.k=='cliff'?22:2);g.beginPath();for(const e of L){const p=S.k=='cliff'?49:K.p[1],w=Math.sin(t*1.3+e.u*.02)*1.2,A=c.pr(e.a[0]+e.na[0]*p,e.a[1]+e.na[1]*p+w,hw),B=c.pr(e.b[0]+e.nb[0]*p,e.b[1]+e.nb[1]*p+w,hw);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke();g.setLineDash&&g.setLineDash([]);
  for(const f of S.F)ruiFallDraw(S,f,g,c,t);for(const f of RUIDA)f(S,g,c,t);
 }finally{g.restore();g.imageSmoothingEnabled=sm}}
// ---- a waterfall over its lip (path ruifall: from one end of the lip to the other). k: moon (white and blue), glow (what comes out of the temple shines a little) ----
const RUIFL={moon:['#3d6f80','#5d95a4','#8cc0c8','#c6e8ea','#f2fdfb'],glow:['#2c7a78','#3fa79c','#6fd8c2','#aef4df','#eafff8']};
const ruiFallTx=k=>ruiTx('fall|'+k,256,256,(q,N)=>{const C=RUIFL[k]||RUIFL.moon;for(let x=0;x<N;x+=2)for(let y=0;y<N;y+=2){const v=ruiN(x/6,y/64,43,4,1)*.55+ruiN(x/3,y/32,86,8,2)*.34+pvHash(x>>1,y>>2,9195)*.16;spR(q,C[v<.3?0:v<.46?1:v<.62?2:v<.78?3:4],x,y,2,2)}});
function ruiFallDraw(S,f,g,c,t){const w=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]);if(Math.max(f.a[0],f.b[0])<cam.x-90||Math.min(f.a[0],f.b[0])>cam.x+W+90)return;const T=ruiFallTx(f.k),n=9,out=u=>4+44*Math.sqrt(u),h=u=>S.hw*u*u*(1.6-.6*u);
 for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n,A=c.pr(f.a[0],f.a[1]+out(u),h(u)),B=c.pr(f.b[0],f.b[1]+out(u),h(u)),D=c.pr(f.a[0]-3*v,f.a[1]+out(v),h(v)),hh=24+k*3;for(const[sp,al,o]of[[150,1,0],[260,.5,97]]){const sy=(((o-t*sp*(.6+u))%256)+256)%256;g.save();g.globalAlpha=al;g.transform((B[0]-A[0])/w,(B[1]-A[1])/w,(D[0]-A[0])/hh,(D[1]-A[1])/hh,A[0],A[1]);const a=Math.min(hh,256-sy);for(let x=0;x<w;x+=256){const z=Math.min(256,w-x);g.drawImage(T,o%64,sy,Math.min(z,256-o%64),a,x,0,Math.min(z,256-o%64)+.6,a+.7);if(o%64&&z>256-o%64)g.drawImage(T,0,sy,z-256+o%64,a,x+256-o%64,0,z-256+o%64,a+.7);if(a<hh)g.drawImage(T,0,0,z,hh-a,x,a,z+.6,hh-a+.7)}g.restore()}}
 // ragged edges, the lip's shine, white water where it lands
 const L=c.pr(f.a[0],f.a[1]+2,0),R=c.pr(f.b[0],f.b[1]+2,0);g.strokeStyle='rgba(226,250,250,.75)';g.lineWidth=2;g.beginPath();g.moveTo(L[0],L[1]);g.lineTo(R[0],R[1]);g.stroke();
 for(let i=0;i<26+w*.16;i++){const z=t*(1+pvHash(i,3,9196))+pvHash(i,4,9196),u=z%1,m=Math.floor(z),q=c.pr(f.a[0]+(f.b[0]-f.a[0])*(pvHash(i,m,9197)*1.16-.08),(f.a[1]+f.b[1])/2+48+(pvHash(i,m,9198)-.3)*22+u*10,S.hw),r=(3+pvHash(i,m,9199)*7)*(1.1-u*.5);g.fillStyle=(i%4?'rgba(238,252,252,':f.k=='glow'?'rgba(150,246,220,':'rgba(170,214,222,')+(.82*(1-u)).toFixed(2)+')';g.fillRect(Math.round(q[0]-r),Math.round(q[1]-r*.4),Math.round(r*2),Math.max(2,Math.round(r*.8)))}
 for(let i=0;i<4;i++){const u=(t*.42+i/4)%1,q=c.pr((f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2+54,S.hw);g.strokeStyle='rgba(214,240,240,'+(.5*(1-u)).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.ellipse(q[0],q[1]+u*14,w*.5+u*60,8+u*30,0,0,7);g.stroke()}}
cmAddPath({id:'ruifall',n:'Waterfall over the edge of deep water (its lip, from west to east)',cat:'line',w:4,wr:[2,8],sharp:1,pri:-40,def:{o:{k:'moon'}},opts:[['k','Light in it',[['moon','Moonlight'],['glow','It glows a little']]]],f(g,P){if(hwCan())return;cmLine(g,P,6,'#a8d8dc')}});
// ---- on the painted ground (the menus' view, the little map): dark water; and what the rim is made of, beside it ----
function ruiDeepFlat(g,P0,o){const k=po(o,'k','cliff'),P=hwCan()?ruiDeepRim(o):P0;cmFillPoly(g,P,k=='cliff'?'#0c1d26':'#10262e');if(!hwCan())return;const C=P.concat([P[0]]);
 if(k=='cliff')cmAlong(C,9,(x,y,a,s)=>{const i=Math.round(s/9),r=j=>pvHash(i,j,9201),nx=Math.sin(a),ny=-Math.cos(a),sg=cmPolyIn(P,x+nx*8,y+ny*8)?-1:1;for(let j=0;j<3;j++){const d=2+r(j)*20,w=4+r(j+3)*10,h=3+r(j+6)*6,X_=x+nx*sg*d+(r(j+9)-.5)*8,Y_=y+ny*sg*d+(r(j+12)-.5)*6,c=['#7f8677','#6a7164','#949b8a','#565d53'][Math.floor(r(j+15)*4)];spR(g,'rgba(10,16,14,.5)',Math.round(X_-w/2),Math.round(Y_),Math.round(w)+1,Math.round(h)+2);spR(g,c,Math.round(X_-w/2),Math.round(Y_-1),Math.round(w),Math.round(h));spR(g,pcSh(c,1.2),Math.round(X_-w/2),Math.round(Y_-1),Math.round(w)-1,1)}if(r(20)<.5)for(let j=0;j<5;j++){const l=4+r(21+j)*9;spR(g,j%2?'#4f6d3c':'#73924c',Math.round(x+nx*sg*(6+r(26)*16)-4+j*2),Math.round(y+ny*sg*(6+r(26)*16)-l),1,l)}});
 else{const n=C.length;for(let i=1;i<n;i++){const a=C[i-1],b=C[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<4)continue;const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;let nx=-dy,ny=dx;if(cmPolyIn(P,(a[0]+b[0])/2+nx*4,(a[1]+b[1])/2+ny*4)){nx=-nx;ny=-ny}let s=0,k_=0;while(s<l){let w=Math.min(l-s,38+pvHash(k_,Math.round(a[0]+a[1]),9202)*40);if(l-s-w<16)w=l-s;const u=pvHash(k_,Math.round(a[0]-a[1]),9203),c=['#9aa192','#a7ae9e','#8d9486','#b2b8a8'][Math.floor(u*4)],D=17,Q=(p,q)=>[a[0]+dx*p+nx*q,a[1]+dy*p+ny*q];cmFillPoly(g,[Q(s,0),Q(s+w,0),Q(s+w,D+1),Q(s,D+1)],'#232a26');cmFillPoly(g,[Q(s+1,0),Q(s+w-1,0),Q(s+w-1,D-1),Q(s+1,D-1)],c);cmFillPoly(g,[Q(s+1,0),Q(s+w-1,0),Q(s+w-1,2.4),Q(s+1,2.4)],pcSh(c,1.2));if(u<.3){const m=Q(s+w*.4,4);for(let j=0;j<6;j++)spR(g,j%2?'#4d6b3a':'#6d8c4a',Math.round(m[0]+pvHash(j,k_,9204)*14-7),Math.round(m[1]+pvHash(j,k_,9205)*8-4),3,2)}s+=w;k_++}}}}
cmAddPath({id:'ruideep',n:'Water lower than the ground: a gorge, a moat (blocks walking; bridges lie over it)',cat:'shape',closed:1,fl:2,pri:-103,def:{o:{d:160,k:'cliff'}},opts:[['d','How far down its water lies',[12,260]],['k','Its walls',[['cliff','Cliffs, a river in it'],['block','Masonry, still water']]]],f:ruiDeepFlat,coll(P,o,out){cmPolyBoxes(P,12,2,out)}});

// ================= water one wades through =================
// A closed path (kind ruiwade): the river above the falls, the flooded halls. Its bed and its depth are part of the ground's picture; what moves on it is drawn over that every frame. k: river, hall. a: which way it runs (degrees, 0 = east)
const RUIWK={light:{c:['#4a9a8e','#37857d','#286d6a','#1c5557','#134146'],e:26},river:{c:['#4d6152','#38524e','#264249','#1a323c','#13262f'],e:62},hall:{c:['#3f5a58','#2c4a4c','#1d383e','#142b33','#0f222a'],e:40}};
function ruiWadeBed(g,P,o){const k=po(o,'k','river'),K=RUIWK[k]||RUIWK.river;if(!hwCan()||!g.createImageData){cmFillPoly(g,P,K.c[2]);return}const B=cmPolyBB(P),x0=Math.max(0,Math.floor(B.x0/2)*2),y0=Math.max(0,Math.floor(B.y0/2)*2),x1=Math.min(WW,Math.ceil(B.x1/2)*2),y1=Math.min(WH,Math.ceil(B.y1/2)*2);if(!(x1>x0&&y1>y0))return;const F=lflField(P,1,0,K.e);if(!F)return;const q=LFLG.q,a=cgpNoise(60,9211),b=cgpNoise(17,9212);
 const at=(x,y)=>{const u=ruiCl((x-2)/q-F.i0,0,F.n-1.001),v=ruiCl((y-2)/q-F.j0,0,F.F.length/F.n-1.001),i=u|0,j=v|0,s=u-i,t=v-j,n=F.n,o_=j*n+i;return(F.F[o_]*(1-s)+F.F[o_+1]*s)*(1-t)+(F.F[o_+n]*(1-s)+F.F[o_+n+1]*s)*t},cv=pvvMk((x1-x0)/2,(y1-y0)/2,(c,w,h)=>{const I=c.createImageData(w,h),D=I.data,C=K.c.map(cmLtRGB);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i*2,y=y0+j*2,f=(at(x,y)-.5)*2;if(f<=0)continue;const z=pvHash(i,j,9213),v=ruiCl(f*1.25+(a(x,y)-.5)*.5+(b(x,y)-.5)*.34+(z-.5)*.12,0,.999)*4,m=v|0,r=v-m>.5+(z-.5)*.6?1:0,c_=C[Math.min(4,m+r)],p=(j*w+i)*4,al=f<.06?.55:f<.12?.8:1;let l=1;if(m<2&&b(x*2.1+90,y*2.1)>.66)l=1.3;D[p]=Math.min(255,c_[0]*l);D[p+1]=Math.min(255,c_[1]*l);D[p+2]=Math.min(255,c_[2]*l);D[p+3]=255*al}c.putImageData(I,0,0)});
 g.save();g.imageSmoothingEnabled=false;g.drawImage(cv,x0,y0,x1-x0,y1-y0);g.restore();
 // stones on its bed near the bank, round and wet
 const C=P.concat([P[0]]),n=Math.round((x1-x0)*(y1-y0)/(k=='hall'?5200:2600));for(let i=0;i<n;i++){const x=x0+pvHash(i,1,9214)*(x1-x0),y=y0+pvHash(i,2,9214)*(y1-y0),f=at(x,y);if(f<=.51||f>.86||cmPolyDist(C,x,y)<7)continue;const r=3+pvHash(i,3,9214)*7,al=1-(f-.5)*2;g.globalAlpha=.34+.5*al;spR(g,'#13242a',Math.round(x-r),Math.round(y-r*.2),Math.round(r*2),Math.round(r*.9));spR(g,k=='hall'?'#6b7f7a':['#6f7d6c','#7f8b76','#5f6e62'][i%3],Math.round(x-r),Math.round(y-r*.55),Math.round(r*2)-1,Math.round(r*.9));spR(g,'rgba(200,226,216,.5)',Math.round(x-r+1),Math.round(y-r*.55),Math.round(r),1)}g.globalAlpha=1}
cmAddPath({id:'ruiwade',n:'Dark water to wade through (river, flooded hall)',cat:'shape',closed:1,pri:-117,def:{o:{k:'river',a:0}},opts:[['k','What it is',[['river','River'],['hall','Flooded hall'],['light','Shining water (a narrow channel)']]],['a','Which way it runs (degrees, 0 = east)',[0,360]]],f:ruiWadeBed});
function ruiWadeMake(o){const P=cmPathSm(o),B=cmPolyBB(P);return{k:'rui',o,P,bb:B,w:0,kd:po(o,'k','river'),a:(+po(o,'a',0))*Math.PI/180}}
// (what it looks like from above: glints that run with it, rings, the sky's little light; along its bank a thin bright line)
function ruiWadeDraw(f,t){const g=X,b=f.bb;if(b.x1<cam.x-20||b.x0>cam.x+W+20||b.y1<cam.y-20||b.y0>cam.y+H+20)return;const x0=Math.max(b.x0,cam.x-4),x1=Math.min(b.x1,cam.x+W+4),y0=Math.max(b.y0,cam.y-4),y1=Math.min(b.y1,cam.y+H+4),rv=f.kd=='river';g.save();try{g.beginPath();pkmTrace(g,f.P);g.clip();const Rp=prtRipples(),n=PRTRN,fr=Math.floor(t*(rv?8:4)),px=rv?Math.cos(f.a)*t*20:t*1.6,py=rv?Math.sin(f.a)*t*20:Math.sin(t*.2)*5;g.globalAlpha=rv?.5:.36;for(let j=Math.floor((y0-py)/n);py+j*n<y1;j++)for(let i=Math.floor((x0-px)/n);px+i*n<x1;i++)g.drawImage(Rp[pvHash(i>>1,j,9221)<(rv?.5:.8)?2:1][((fr+i*3+j*5)%PRTRF+PRTRF)%PRTRF],Math.round(px+i*n),Math.round(py+j*n));g.globalAlpha=1;
   if(f.kd=='light'){const b=f.bb,v=b.y1-b.y0>=b.x1-b.x0,L=v?b.y1-b.y0:b.x1-b.x0,B=v?b.x1-b.x0:b.y1-b.y0,n=Math.round(L/7);for(let i=0;i<n;i++){const u=(ruiR(i,1,21)*L+t*(46+ruiR(i,2,21)*30))%L,o=4+ruiR(i,3,21)*(B-8),l=6+ruiR(i,4,21)*16,x=v?b.x0+o:b.x0+u,y=v?b.y0+u:b.y0+o;if(x<cam.x-20||x>cam.x+W+20||y<cam.y-20||y>cam.y+H+20)continue;g.fillStyle=i%4?'rgba(111,216,194,.55)':'rgba(214,255,242,.8)';v?g.fillRect(Math.round(x),Math.round(y),i%3?1:2,l):g.fillRect(Math.round(x),Math.round(y),l,i%3?1:2)}}
 for(const q of RUIWA)q(f,g,t,x0,y0,x1,y1);
  g.beginPath();pkmTrace(g,f.P);g.strokeStyle='rgba(176,214,210,.3)';g.lineWidth=2.4;g.setLineDash&&g.setLineDash([22,10,44,16]);g.lineDashOffset=-t*(rv?14:2);g.stroke();g.setLineDash&&g.setLineDash([])}finally{g.restore()}}
const RUIWA=[];   // more to draw on such water: f(water, g, t, x0, y0, x1, y1)

// ================= when the map is made; every frame, under the people =================
const RUIMK=[],RUILOW=[],RUITK=[];   // what the other parts do: when the map is made f(V, d); under the people f(V, t); every step of the game f(dt)
const RUIDRY=[];   // what stands out of the water one wades through: f(d) → [{x, y, w, h} …]
LFLMKS.push((V,d)=>{if(!ruiOn(d))return;const D=d.paths||[];V.RUD=D.filter(o=>o.p=='ruideep').map(o=>ruiDeepMake(o,d));V.RUW=D.filter(o=>o.p=='ruiwade').map(ruiWadeMake);
 // (somebody in it wades as at Landfall: s5-beach-2.js lflWet asks these cells)
 if(V.LFW)for(const f of V.RUW){const b=f.bb;for(let i=(b.x0-8)>>6;i<=(b.x1+8)>>6;i++)for(let j=(b.y0-8)>>6;j<=(b.y1+8)>>6;j++){const k=i*4096+j;if(!V.LFW.cell.has(k))V.LFW.cell.set(k,[]);V.LFW.cell.get(k).push(f)}}
 if(V.LFW)for(const f of RUIDRY)try{V.LFW.dry.push(...f(d))}catch(e){ruiSay('dry',e)}
 for(const f of RUIMK)try{f(V,d)}catch(e){ruiSay('make',e)}});
LFLLOW.push((V,t)=>{if(!ruiIs()||!ruiReal())return;for(const f of V.RUW||[])try{ruiWadeDraw(f,t)}catch(e){ruiSay('river',e)}for(const S of V.RUD||[])if(S.bb[0]<cam.x+W+60&&S.bb[2]>cam.x-60&&S.bb[1]<cam.y+H+60&&S.bb[3]>cam.y-60)try{ruiDeepDraw(S,t)}catch(e){ruiSay('deep',e)}for(const f of RUILOW)try{f(V,t)}catch(e){ruiSay('low',e)}});
LFLTK.push(dt=>{if(ruiIs())for(const f of RUITK)try{f(dt)}catch(e){ruiSay('tick',e)}});
