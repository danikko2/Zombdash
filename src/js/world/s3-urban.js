//# world/s3-urban.js — Urban Outskirts in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with ub (one global scope: two modules with the same name, and the later one silently wins).
//# The map itself is written by tools/gen/section3-urban.js. Here: 1. pictures on upright faces (ubPic, ubFace), 2. walls (brick, concrete, clapboard, burned; windows; the
//# papered rooms inside), 3. the upper floors that stand on the buildings and fade as a player comes near (roof option up), 4. the freeway, 5. the pieces.
const UBID='builtin-urban',ubIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===UBID;
const ubTx=(key,w,h,fn)=>whTx('ub|'+key,w,h,fn),ubN=(a,b,c)=>pvHash(Math.round(a),Math.round(b),Math.round(c||0)+57);
const UBMC=new Map();function ubMul(c,k){if(k==1)return c;const q=c+k;let r=UBMC.get(q);if(!r){r=pcSh(c,k);UBMC.set(q,r)}return r}

// ================= 1. a picture on an upright face =================
// A wall looks at the camera from below: a hundred units of it are 90 px high at the top of the screen and 10 at the bottom, wider at its head than at its foot. A picture (one px to
// the unit) is laid on it strip by strip, each strip where it belongs, so rows and columns stay true however long the wall is. The picture is kept at five heights, or thin
// rows (mortar, clapboards) would flicker as it is pressed together.
//   ubPic(key, w, h0, h1, side, fn)    a picture w wide of the wall from height h0 to h1; side: 0 a face to the south, 1 east, -1 west (lit like the walls: pvLit); fn(q, w, h)
//   ubFace(g, T, s, h0, h1, c, Z, off) lays the part between two heights on the face s {ax,ay,bx,by,nx,ny}; off: where along the wall (map px) the picture begins
const UBLV=[1,.66,.44,.29,.19],UBPC=new Map(),ubMk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function ubPic(key,w,h0,h1,side,fn){const k=key+'|'+side;let T=UBPC.get(k);if(T)return T;w=Math.max(1,Math.round(w));const h=Math.max(1,Math.round(h1-h0)),a=ubMk(w,h),q=a.getContext('2d');q.save();if(side>0){q.translate(w,0);q.scale(-1,1)}fn(q,w,h);q.restore();   // (a wall to the east is read from the south end to the north)
 const L=side<0?1.05:side>0?.74:.97;q.globalCompositeOperation='source-atop';q.globalAlpha=1;if(L<1){q.fillStyle='rgba(18,12,30,'+(1-L).toFixed(2)+')';q.fillRect(0,0,w,h)}else if(L>1){q.fillStyle='rgba(255,226,180,'+(L-1).toFixed(2)+')';q.fillRect(0,0,w,h)}q.globalCompositeOperation='source-over';
 // (a side face is stored lying down: its height along x, from the top)
 const rot=!!side,M=[];for(const lv of UBLV){const m=Math.max(1,Math.round(h*lv)),c=rot?ubMk(m,w):ubMk(w,m),g=c.getContext('2d');g.imageSmoothingEnabled=lv<1;if('imageSmoothingQuality' in g)g.imageSmoothingQuality='high';if(rot)g.transform(0,1,1,0,0,0);g.drawImage(a,0,0,w,m);M.push(c)}
 T={M,w,h0,h1,rot};UBPC.set(k,T);return T}
function ubFace(g,T,s,h0,h1,c,Z,off){const hz=s.ny!=0,k=hz?s.ay:s.ax,ck=hz?c.y:c.x,cu=hz?c.x:c.y,D=k-ck;if(Math.abs(D)<.6)return;let a=Math.min(hz?s.ax:s.ay,hz?s.bx:s.by),b=Math.max(hz?s.ax:s.ay,hz?s.bx:s.by);
 // (only what can be on the screen: things stand out from the middle, never in)
 const v0=(hz?cam.x:cam.y)-30,v1=(hz?cam.x+W:cam.y+H)+(hz?30:260);a=Math.max(a,v0,off);b=Math.min(b,v1,off+T.w);if(b-a<.3)return;
 const S=h=>1/(1-h/Z),p0=ck+D*S(h0),p1=ck+D*S(h1),lo=Math.min(p0,p1),hi=Math.max(p0,p1),px=hi-lo;if(px<.25)return;const r=px/Math.max(1,h1-h0);let l=0;while(l<UBLV.length-1&&UBLV[l+1]>=r*.92)l++;
 const im=T.M[l],R=(T.rot?im.width:im.height)/(T.h1-T.h0),n=Math.max(1,Math.min(56,Math.ceil(px/(px>40?2:1.5)))),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;
 const at=p=>Z*(1-D/(p-ck));for(let i=0;i<n;i++){const q0=lo+px*i/n,q1=lo+px*(i+1)/n,ha=at(q0),hb=at(q1),z=((q0+q1)/2-ck)/D;let r0=(T.h1-Math.max(ha,hb))*R,r1=(T.h1-Math.min(ha,hb))*R;r0=Math.max(0,r0);r1=Math.min(T.rot?im.width:im.height,Math.max(r1,r0+.05));if(r1<=r0)continue;
  const e=i<n-1?.55:0;if(hz)g.drawImage(im,a-off,r0,b-a,r1-r0,cu+(a-cu)*z,q0,(b-a)*z,q1-q0+e);else g.drawImage(im,r0,a-off,r1-r0,b-a,q0,cu+(a-cu)*z,q1-q0+e,(b-a)*z)}
 g.imageSmoothingEnabled=sm}
// a picture that repeats along the wall every UBW px, in three versions so the eye finds no pattern; the versions go by the place on the map
const UBW=448;function ubRun(g,key,s,h0,h1,c,Z,t0,t1,fn,ox=0){const hz=s.ny!=0,a=Math.min(hz?s.ax:s.ay,hz?s.bx:s.by),b=Math.max(hz?s.ax:s.ay,hz?s.bx:s.by),sd=hz?0:s.nx>0?1:-1;
 for(let i=Math.floor((a-ox)/UBW);i*UBW+ox<b;i++){const v=Math.floor(ubN(i,hz?s.ay/60:s.ax/60,3)*3);ubFace(g,ubPic(key+'|'+v,UBW,t0,t1,sd,(q,w,h)=>fn(q,w,h,v)),s,h0,h1,c,Z,i*UBW+ox)}}

// ================= 2. walls =================
// ---------- what they are made of (one px to the unit; hb: the height of the picture's lower edge, so courses run on from one picture to the next) ----------
const ubR_=(q,c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};
// brick: courses 6 high, bricks 14 long, each a little off the next, some burned dark, some pale; soot, damp, salt and old repairs
function ubBrick(q,x0,y0,w,h,col,seed,hb,o={}){const D=ubMul(col,.62),n=(i,j)=>ubN(i+seed*131,j,17);ubR_(q,ubMul(col,.7),x0,y0,w,h);const top=y0+h;
 for(let r=Math.floor(hb/6);r*6<hb+h;r++){const yb=top-(r*6-hb);for(let j=-1;j*14<w+14;j++){const x=x0+j*14+(r%2)*7,k=n(j+x0,r),c=k<.09?ubMul(col,.68):k<.24?ubMul(col,.86):k>.93?ubMul(col,1.2):k>.76?ubMul(col,1.09):col,a=Math.max(x0,x),e=Math.min(x0+w,x+13);if(e<=a)continue;ubR_(q,c,a,yb-5,e-a,5);if(k>.3&&k<.72)ubR_(q,'rgba(255,226,200,.10)',a,yb-5,e-a,1);if(k>.985){ubR_(q,'#1a1214',a,yb-5,e-a,5)}}}
 void D;if(o.clean)return;
 for(let i=0;i<w/70;i++){const x=x0+n(i,701)*w,y=y0+n(i,702)*h,W_=14+n(i,703)*34,k=n(i,704);if(k<.4){for(let j=0;j<9;j++)ubR_(q,'rgba(226,214,196,'+(.05+n(i*9+j,705)*.09).toFixed(2)+')',x+n(j,i+706)*W_-W_/2,y+n(j,i+707)*22-11,4+n(j,i+708)*9,5)}else if(k<.7){for(let j=0;j<7;j++)ubR_(q,'rgba(16,10,14,'+(.08+n(i*7+j,709)*.1).toFixed(2)+')',x+n(j,i+710)*W_-W_/2,y+n(j,i+711)*26-13,6+n(j,i+712)*13,6)}
  else{// a stretch of newer brick, a hand's breadth off the old courses
   const a=Math.max(x0,x),e=Math.min(x0+w,x+W_);for(let r=0;r<4;r++)ubR_(q,ubMul(col,r%2?1.16:1.24),a,y+r*6,Math.max(0,e-a),5)}}
 for(let i=0;i<w/38;i++){const x=x0+n(i,721)*w,l=h*(.2+n(i,722)*.6);for(let y=0;y<l;y+=5)ubR_(q,'rgba(14,10,16,'+(.13*(1-y/l)).toFixed(3)+')',x+(n(i,y+723)-.5)*2,y0+y,2+n(i,724)*3,5)}}
// poured concrete panels: joints, form marks, stains, rust weeping from the steel inside where the skin has burst
function ubConc(q,x0,y0,w,h,col,seed,hb){const n=(i,j)=>ubN(i+seed*97,j,23);ubR_(q,col,x0,y0,w,h);for(let i=0;i<w*h/55;i++)ubR_(q,n(i,1)<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)',x0+n(i,2)*w,y0+n(i,3)*h,2+n(i,4)*3,1+n(i,5)*2);const top=y0+h;
 for(let x=x0+((seed*31)%64);x<x0+w;x+=64){ubR_(q,'rgba(20,16,22,.42)',x,y0,1.6,h);ubR_(q,'rgba(255,255,255,.14)',x+1.6,y0,1,h)}for(let r=Math.floor(hb/50);r*50<hb+h;r++){const y=top-(r*50-hb);ubR_(q,'rgba(20,16,22,.38)',x0,y-1.4,w,1.4);ubR_(q,'rgba(255,255,255,.12)',x0,y,w,1)}
 for(let i=0;i<w/26;i++){const x=x0+n(i,6)*w,l=10+n(i,7)*h*.8;for(let y=0;y<l;y+=6)ubR_(q,'rgba(30,24,26,'+(.13*(1-y/l)).toFixed(3)+')',x,y0+y,2+n(i,8)*5,6)}
 for(let i=0;i<w/110;i++){const x=x0+n(i,9)*w,y=y0+n(i,10)*h*.7;ubR_(q,'#6f665c',x,y,12+n(i,11)*10,6);ubR_(q,'#7a4424',x+2,y+2,8,1.4);for(let j=0;j<5;j++)ubR_(q,'rgba(140,74,34,'+(.34-j*.06).toFixed(2)+')',x+3+j%2,y+6+j*6,3,6)}}
// clapboards 7 high, the paint gone in long flakes, grey wood under it
function ubClap(q,x0,y0,w,h,col,seed,hb){const n=(i,j)=>ubN(i+seed*61,j,29),top=y0+h;ubR_(q,col,x0,y0,w,h);for(let r=Math.floor(hb/7);r*7<hb+h;r++){const y=top-(r*7-hb);ubR_(q,ubMul(col,n(r,1)<.4?.95:1.03),x0,y-7,w,7);ubR_(q,'rgba(255,250,235,.2)',x0,y-7,w,1);ubR_(q,'rgba(20,14,20,.42)',x0,y-1.4,w,1.4);
  for(let i=0;i<w/54;i++){const x=x0+n(i,r+3)*w,l=5+n(i,r+40)*26;if(n(i,r+80)<.5)continue;ubR_(q,n(i,r+90)<.6?'#8a8172':'#6f675b',x,y-6,l,4.4);ubR_(q,'rgba(30,22,20,.3)',x,y-3,l,1)}for(let x=x0+((r*47+seed*13)%90);x<x0+w;x+=90)ubR_(q,'rgba(20,14,20,.4)',x,y-7,1,6)}
 for(let i=0;i<w/40;i++){const x=x0+n(i,5)*w,l=h*(.3+n(i,6)*.5);for(let y=0;y<l;y+=6)ubR_(q,'rgba(38,30,24,'+(.12*(1-y/l)).toFixed(3)+')',x,y0+y,2.4,6)}}
// brick a fire has been at: black from the bottom up, the faces of the bricks gone in places
function ubChar(q,x0,y0,w,h,col,seed,hb){ubBrick(q,x0,y0,w,h,col,seed,hb,{clean:1});const n=(i,j)=>ubN(i+seed*43,j,31);for(let i=0;i<w/5;i++){const x=x0+n(i,1)*w,l=h*(.35+n(i,2)*.7);for(let y=0;y<l;y+=6)ubR_(q,'rgba(12,8,10,'+(.16+n(i,3)*.2).toFixed(2)+')',x+(n(i,y)-.5)*5,y0+h-y-6,5+n(i,4)*10,6)}for(let i=0;i<w/60;i++)ubR_(q,'rgba(168,150,136,.22)',x0+n(i,7)*w,y0+n(i,8)*h,6+n(i,9)*14,5)}
const UBMAT={brick:ubBrick,concrete:ubConc,siding:ubClap,charwall:ubChar,wall:ubConc,sealed:ubBrick};
const UBCOL={brick:'#7e4538',concrete:'#9b968a',siding:'#a59a86',charwall:'#4c3a36',wall:'#b4ac9e'};
// the foot of a wall outside: a stone plinth, splashed mud, weeds in the joint, and here and there what somebody sprayed on it
const UBSPR=[['ZTK','#c8402e'],['KAOS','#3a7fb8'],['MILL RATS','#e4dfd2'],['LUVR','#c05a9a'],['NO EXIT','#e4dfd2'],['R.I.P. TEO','#d8a83a'],['5TH ST','#5aa06a']];
function ubFoot(q,w,h,v,st){if(st!='siding'){ubR_(q,'#6a635b',0,h-9,w,9);ubR_(q,'#857d73',0,h-9,w,1.6);for(let x=(v*17)%40;x<w;x+=40)ubR_(q,'rgba(20,14,18,.5)',x,h-9,1,9)}for(let i=0;i<w/6;i++){const x=ubN(i,v,1)*w,l=3+ubN(i,v,2)*13;ubR_(q,'rgba(58,44,30,'+(.1+ubN(i,v,3)*.2).toFixed(2)+')',x,h-l,5,l)}
 for(let i=0;i<w/30;i++){const x=ubN(i,v,4)*w,l=3+ubN(i,v,5)*8;ubR_(q,ubN(i,v,6)<.5?'#5c6a34':'#7a7a3c',x,h-l,1.4,l);ubR_(q,'#8a8a48',x+2,h-l*.6,1.2,l*.6)}}
function ubTagOn(q,x,y,i,px=15){const[t,c]=UBSPR[i%UBSPR.length];q.save();q.translate(x,y);q.rotate((ubN(i,3,7)-.5)*.12);q.globalAlpha=.78;kpText(q,t,1.4,1.4,96,px,'rgba(14,10,18,.5)','Impact, Arial Black, sans-serif');kpText(q,t,0,0,96,px,c,'Impact, Arial Black, sans-serif');q.globalAlpha=.5;for(let k=0;k<3;k++)ubR_(q,c,(ubN(i,k,8)-.5)*50,px*.4,1.2,4+ubN(i,k,9)*12);q.restore()}
// the outside of a wall between two heights
function ubOut(g,s,h0,h1,c,Z,st,col){const fn=UBMAT[st]||ubBrick;ubRun(g,'w|'+st+'|'+col,s,h0,h1,c,Z,0,100,(q,w,h,v)=>{fn(q,0,0,w,h,col,v+1,0);if(v==1&&st!='siding'&&st!='charwall')ubTagOn(q,w*.36,h-40,Math.floor(ubN(parseInt(col.slice(1),16)%991,v,5)*7));if(v==2&&st=='brick')ubTagOn(q,w*.72,h-34,Math.floor(ubN(parseInt(col.slice(1),16)%997,v,6)*7),12);ubFoot(q,w,h,v,st)})}
// ---------- inside: paper, paint and plaster, a different one in every kind of room, all of it past saving ----------
// a room's look (its floor area's option lk) → [kind of wall, colour, second colour]
const UBIN={olive:['paper','#a8a07c','#968c66'],tan:['paper','#c0aa86','#ad9670'],rose:['floral','#bf9f92','#a5766a'],grey:['plaster','#a6a29c','#8c887f'],blue:['paper','#8f9aa6','#7c8794'],wood:['floral','#b8ac8c','#8f8658'],darkwood:['plaster','#9d8f7c','#7f735f'],kitchen:['tiled','#cfc49a','#d8d4c6'],lino:['tiled','#b9bda4','#d0cdc0'],
 hall:['duo','#b8b094','#66705c'],bath:['tiled','#b8c4c2','#dcdcd4'],shop:['duo','#c4bba4','#8d8069'],white:['tiled','#c2c4ba','#dfdcd2'],concrete:['lime','#a89a8a','#8a5a4a'],mill:['lime','#a8998a','#84503f'],charred:['burnt','#3a2e2a','#241c1a'],plain:['duo','#b8b0a0','#8a8272'],terrazzo:['duo','#c0b8a4','#7c7a68']};
function ubPaper(q,w,h,k,v){const[kd,A,B]=UBIN[k]||UBIN.plain,n=(i,j)=>ubN(i+v*77,j,41+kd.length);ubR_(q,A,0,0,w,h);
 if(kd=='paper'){for(let x=0;x<w;x+=16){ubR_(q,B,x,0,6,h);ubR_(q,ubMul(A,1.1),x+10,0,1.4,h)}}
 else if(kd=='floral'){for(let y=4,r=0;y<h;y+=14,r++)for(let x=(r%2)*8;x<w;x+=16){ubR_(q,B,x+3,y,2,6);ubR_(q,B,x+1,y+2,6,2);ubR_(q,ubMul(A,1.16),x+3,y+2,2,2);ubR_(q,'rgba(96,110,70,.6)',x+4,y+7,1,4)}}
 else if(kd=='tiled'){for(let y=h-42,r=0;y<h;y+=7,r++)for(let x=0;x<w;x+=7){ubR_(q,n(x,y)<.06?'#8c8676':n(x,y)<.2?ubMul(B,.92):B,x,y,6,6)}ubR_(q,'#7a7262',0,h-44,w,2);for(let y=0;y<h-44;y+=6)ubR_(q,'rgba(120,90,40,.03)',0,y,w,3)}
 else if(kd=='duo'){ubR_(q,B,0,h-44,w,44);ubR_(q,ubMul(B,.6),0,h-46,w,2.4);ubR_(q,ubMul(B,1.12),0,h-43,w,1)}
 else if(kd=='lime'){ubBrick(q,0,0,w,h,B,v+3,0,{clean:1});for(let i=0;i<w/7;i++){const x=n(i,1)*w,y=n(i,2)*h;ubR_(q,'rgba(206,196,178,'+(.3+n(i,3)*.4).toFixed(2)+')',x,y,10+n(i,4)*34,6+n(i,5)*24)}}
 else if(kd=='burnt'){ubChar(q,0,0,w,h,'#463834',v+2,0)}
 else for(let i=0;i<w/8;i++)ubR_(q,n(i,1)<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.06)',n(i,2)*w,n(i,3)*h,10+n(i,4)*30,6+n(i,5)*18);
 if(kd!='burnt'&&kd!='lime'){// plaster gone to the laths; paper hanging down; damp from above; a crack
  for(let i=0;i<2;i++){if(n(i,11)<.45)continue;const x=20+n(i,12)*(w-90),y=8+n(i,13)*(h-60),W_=20+n(i,14)*34,H_=14+n(i,15)*22;q.fillStyle='#d2c6ae';q.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,r=.8+n(i*9+k,16)*.4;q.lineTo(x+W_/2+Math.cos(a)*W_*.6*r,y+H_/2+Math.sin(a)*H_*.62*r)}q.fill();q.save();q.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,r=.62+n(i*9+k,17)*.34;q.lineTo(x+W_/2+Math.cos(a)*W_*.56*r,y+H_/2+Math.sin(a)*H_*.56*r)}q.clip();ubR_(q,'#3c2e24',x-10,y-10,W_+30,H_+30);for(let k=y-10;k<y+H_+14;k+=5)ubR_(q,'#8a6a48',x-10,k,W_+30,3);q.restore()}
  if(kd!='tiled')for(let i=0;i<4;i++){if(n(i,21)<.4)continue;const x=n(i,22)*w,l=12+n(i,23)*34;q.fillStyle='#d8ccb4';q.beginPath();q.moveTo(x,0);q.lineTo(x+14,0);q.lineTo(x+12,l);q.lineTo(x+4,l*.8);q.fill();q.fillStyle=ubMul(A,.8);q.beginPath();q.moveTo(x+4,l*.8);q.lineTo(x+12,l);q.lineTo(x+15,l+9);q.lineTo(x+5,l*.8+6);q.fill()}
  for(let i=0;i<w/60;i++){const x=n(i,31)*w,l=16+n(i,32)*44;for(let y=0;y<l;y+=6)ubR_(q,'rgba(104,78,40,'+(.16*(1-y/l)).toFixed(3)+')',x+(n(i,y)-.5)*5,y,12+n(i,33)*22,6)}
  q.strokeStyle='rgba(50,38,34,.5)';q.lineWidth=1;for(let i=0;i<2;i++){let x=n(i,41)*w,y=0;q.beginPath();q.moveTo(x,y);while(y<h*.7){x+=(n(i,y+42)-.5)*14;y+=7;q.lineTo(x,y)}q.stroke()}}
 ubR_(q,kd=='lime'||kd=='burnt'?'rgba(30,22,20,.5)':'#4c3a2c',0,h-6,w,6);ubR_(q,'rgba(255,240,220,.12)',0,h-6,w,1);const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(24,16,20,.16)');gr.addColorStop(.3,'rgba(24,16,20,0)');gr.addColorStop(.8,'rgba(24,16,20,.02)');gr.addColorStop(1,'rgba(24,16,20,.2)');q.fillStyle=gr;q.fillRect(0,0,w,h)}
const ubIn=(g,s,h0,h1,c,Z,k)=>ubRun(g,'i|'+k,s,h0,h1,c,Z,0,100,(q,w,h,v)=>ubPaper(q,w,h,k,v));

// ---------- windows: laid on the finished wall. st: whole, broken (x), boarded (b); the frame, stone and panes go by the building (ubKindOf) ----------
// one window in a picture 100 high. X, B: its middle and its foot from the picture's bottom; w, h its opening. k: walkup | mill | slab | deck | motel | shop
function ubWin(q,X,B,w,h,st,k,r,H_=100){const y1=H_-B,y0=y1-h,x0=X-w/2,n=j=>ubN(r*977,j,53),sto=k=='deck'?'#b9b0a0':k=='slab'?'#7b766c':k=='motel'?'#8d7c66':'#a59c8c';
 // stone (or a wooden frame), then the hole
 if(k=='mill'){ubR_(q,'#8f867a',x0-3,y1,w+6,4);ubR_(q,'rgba(20,14,18,.5)',x0-3,y1+4,w+6,1.4);q.fillStyle='#93887c';q.beginPath();q.moveTo(x0-3,y0+7);q.quadraticCurveTo(X,y0-9,x0+w+3,y0+7);q.lineTo(x0+w+3,y0+3);q.quadraticCurveTo(X,y0-15,x0-3,y0+3);q.fill()}
 else if(k=='deck'){ubR_(q,sto,x0-4,y0-5,w+8,h+9);ubR_(q,ubMul(sto,1.2),x0-5,y0-7,w+10,2.4);ubR_(q,ubMul(sto,.7),x0-5,y1+3,w+10,2.4)}
 else{ubR_(q,sto,x0-4,y0-7,w+8,6);ubR_(q,ubMul(sto,1.18),x0-4,y0-7,w+8,1.4);ubR_(q,sto,x0-4,y1+1,w+8,4);ubR_(q,'rgba(20,14,18,.5)',x0-4,y1+5,w+8,1.4)}
 const arch=k=='mill',cut=fn=>{q.save();q.beginPath();if(arch){q.moveTo(x0,y1);q.lineTo(x0,y0+6);q.quadraticCurveTo(X,y0-7,x0+w,y0+6);q.lineTo(x0+w,y1)}else q.rect(x0,y0,w,h);q.clip();fn();q.restore()};
 cut(()=>{ubR_(q,'#17151d',x0,y0-9,w,h+10);
  if(k=='mill'){// steel sash, seven rows of small panes: grey with dirt, gone, or painted over
   const nx=5,ny=Math.round(h/9),pw=(w-2)/nx,ph=(h+2)/ny,gone=st=='x'?.5:st=='b'?.16:.07;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=ubN(r*31+i,j,71),c=u<gone?'#0b0a10':u<gone+.1?'#7e8f86':u<gone+.2?'#4d5f66':['#5c6c70','#667679','#53636a'][Math.floor(u*97)%3];ubR_(q,c,x0+1+i*pw,y0-6+j*ph,pw-1.2,ph-1.2);if(u>=gone&&u<.9)ubR_(q,'rgba(214,226,224,.16)',x0+1+i*pw,y0-6+j*ph,pw-1.2,1.4);if(u<gone&&u>gone*.5){q.fillStyle='#6e7f84';q.beginPath();q.moveTo(x0+1+i*pw,y0-6+(j+1)*ph-1);q.lineTo(x0+1+i*pw+pw*.6,y0-6+(j+1)*ph-1);q.lineTo(x0+1+i*pw,y0-6+j*ph+3);q.fill()}}
   if(st=='b')for(let j=0;j<3;j++){const y=y0+4+j*h*.3;q.save();q.translate(X,y+4);q.rotate((n(j+60)-.5)*.16);ubR_(q,'#5a4630',-w/2-2,-4,w+4,8);ubR_(q,'#8a6d48',-w/2-2,-4,w+4,6.4);ubR_(q,'rgba(20,12,10,.4)',-w/2-2,-1,w+4,.8);q.restore()}return}
  const lit=st==''&&n(1)<.3,cur=n(2),G=lit?'#f0c878':n(3)<.5?'#2a3340':'#333c46';ubR_(q,G,x0+2,y0+2,w-4,h-4);
  if(lit){ubR_(q,'#ffe6a8',x0+2,y0+h*.3,w-4,h*.34);ubR_(q,'rgba(120,64,24,.35)',x0+2,y1-7,w-4,5)}else{q.fillStyle='rgba(174,196,214,.24)';q.beginPath();q.moveTo(x0+2,y0+2);q.lineTo(x0+w*.6,y0+2);q.lineTo(x0+2,y0+h*.62);q.fill()}
  // what hangs behind it: a drawn curtain, a sheet, crooked blinds
  if(cur<.3){const cc=['#8c5b52','#6a7a62','#a08a5a','#77808e'][Math.floor(n(4)*4)];ubR_(q,cc,x0+2,y0+2,w*.3,h-4);ubR_(q,ubMul(cc,.8),x0+2+w*.12,y0+2,1.4,h-4);ubR_(q,cc,x0+w*.7-2,y0+2,w*.3,h-4)}else if(cur<.44)ubR_(q,'#c9c2b0',x0+2,y0+2,w-4,h*(.5+n(5)*.4));else if(cur<.62)for(let y=y0+3;y<y0+h*(.4+n(6)*.5);y+=3)ubR_(q,'#b8b2a4',x0+2,y+(n(7)<.4?(y%2):0),w-4,1.8);
  // the sashes
  const fr=k=='slab'||k=='motel'?'#8e9196':'#cfc8b8';ubR_(q,fr,x0,y0,w,2);ubR_(q,fr,x0,y1-2,w,2);ubR_(q,fr,x0,y0,2,h);ubR_(q,fr,x0+w-2,y0,2,h);if(k=='slab'||k=='motel')ubR_(q,fr,X-1,y0,2,h);else{ubR_(q,fr,x0,y0+h*.48,w,2.2);if(k=='deck')ubR_(q,fr,X-.7,y0,1.4,h*.48)}
  if(st=='x'){const cx=X+(n(11)-.5)*w*.3,cy=y0+h*(.36+n(12)*.3);q.fillStyle='#08070c';q.beginPath();for(let i=0;i<11;i++){const a=i/11*6.283,z=(i%2?.55:1)*(.8+n(i+13)*.4);q.lineTo(cx+Math.cos(a)*w*.36*z,cy+Math.sin(a)*h*.3*z)}q.fill();q.strokeStyle='rgba(206,224,232,.55)';q.lineWidth=.9;q.beginPath();for(let i=0;i<6;i++){const a=i/6*6.283+n(24);q.moveTo(cx+Math.cos(a)*w*.3,cy+Math.sin(a)*h*.24);q.lineTo(cx+Math.cos(a)*w*.62,cy+Math.sin(a)*h*.5)}q.stroke()}
  if(st=='b'){// plywood, or boards nailed over it; the marks of whoever searched the house
   if(n(31)<.55){ubR_(q,'#4a3826',x0,y0,w,h);ubR_(q,'#a98a5c',x0+1,y0+1,w-2,h-2);for(let j=0;j<6;j++)ubR_(q,'rgba(110,80,44,.4)',x0+3+n(j+32)*w*.5,y0+4+j*h/6.4,w*.4,1);for(const[a,b]of[[3,3],[w-5,3],[3,h-5],[w-5,h-5]])ubR_(q,'#5a5e66',x0+a,y0+b,2,2);ubR_(q,'rgba(60,40,24,.35)',x0+1,y1-8,w-2,7);if(n(40)<.5){q.strokeStyle=n(41)<.6?'#c0392b':'#26222a';q.lineWidth=2;q.beginPath();q.moveTo(x0+6,y0+8);q.lineTo(x0+w-6,y1-9);q.moveTo(x0+w-6,y0+8);q.lineTo(x0+6,y1-9);q.stroke()}}
   else for(let j=0;j<4;j++){const y=y0+5+j*(h-6)/3.7;q.save();q.translate(X,y);q.rotate((n(j+50)-.5)*.2);ubR_(q,'#2c2018',-w/2-3,-4.6,w+6,9.4);ubR_(q,['#8a6d48','#7a5f3e','#997a52'][j%3],-w/2-3,-4.6,w+6,8);ubR_(q,'rgba(20,12,10,.35)',-w/2-1,-1,w+2,.8);ubR_(q,'#c8c4ba',-w/2-.6,-1.6,1.6,1.6);ubR_(q,'#c8c4ba',w/2-1,-1.6,1.6,1.6);q.restore()}}});
 // an air conditioner in the lower sash, rust under it
 if(k!='mill'&&k!='shop'&&st!='b'&&n(61)<.24){ubR_(q,'#16111c',X-8,y1-11,16,12);ubR_(q,'#cfc8b6',X-7,y1-10,14,10);for(let j=0;j<3;j++)ubR_(q,'#8f897c',X-6,y1-8+j*2.6,12,1.2);for(let j=0;j<4;j++)ubR_(q,'rgba(120,70,36,'+(.4-j*.09).toFixed(2)+')',X-4,y1+2+j*5,2.4,5)}}
// how a building's openings look, by the upper floors it has
const UBKD={walkup:'walkup',tenement:'walkup',row:'walkup',burnt:'walkup',decker:'deck',slab:'slab',motel:'motel',mill:'mill',loft:'mill',boiler:'mill',paper:'mill',none:'motel'};
const ubKindOf=w=>w._ubk||(w._ubk=UBKD[w.rf&&w.rf.f.o&&w.rf.f.o.up]||'walkup');
const UBWZ={walkup:[25,30,43],mill:[38,24,60],slab:[34,38,30],deck:[24,30,42],motel:[34,34,36],shop:[34,30,44]};   // width, sill, height of a window by its kind
function ubWinOn(g,w,s,c,Z,inn){const k=ubKindOf(w),L=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay);if(L<20)return;const sd=s.ny?0:s.nx>0?1:-1,st=w.s=='window'?'':w.s=='window_x'?'x':'b',v=Math.floor(ubN(w.x0,w.y0,9)*(st?5:9)),[ww,b,h]=UBWZ[k],a=Math.min(s.ny?s.ax:s.ay,s.ny?s.bx:s.by);
 ubFace(g,ubPic('v|'+k+st+v+(inn?'i':'')+'|'+Math.round(L),L,0,100,sd,(q,W_)=>{ubWin(q,W_/2,b,Math.min(ww,W_-10),h,st,k,v+(st?20:0)+k.length*40)}),s,0,100,c,Z,a)}

// ---------- each piece of wall ----------
// what a face shows: the open air's side in the building's stuff, a room's side in that room's paper. Worked out once a wall (ubSides)
const UBBODY=/^(brick|concrete|siding|charwall|wall|sealed)$/;
function ubLine(V,w){if(UBBODY.test(w.s))return w;const hz=w.x1-w.x0>=w.y1-w.y0;let r=null,bd=170;for(const e of V.W){if(e===w||!UBBODY.test(e.s)||(e.x1-e.x0>=e.y1-e.y0)!==hz||Math.abs(hz?e.y0-w.y0:e.x0-w.x0)>2)continue;const d=hz?Math.max(e.x0-w.x1,w.x0-e.x1):Math.max(e.y0-w.y1,w.y0-e.y1);if(d<bd){bd=d;r=e}}return r||w}
function ubSides(V,d){const FL=(d.areas||[]).filter(a=>a.a=='floor');for(const w of V.W){const m=ubLine(V,w),st=/^(brick|concrete|siding|charwall|wall|sealed)$/.test(m.s)?m.s:'brick';const rc=w.rf&&w.rf.f.o&&w.rf.f.o.c1;w._ubm=st;w._ubc=(st=='siding'?m.c||w.c:'')||rc||m.c||UBCOL[st]||UBCOL.brick;
  for(const s of w.S){const x=(s.ax+s.bx)/2+s.nx*10,y=(s.ay+s.by)/2+s.ny*10,a=FL.find(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h);s.ub=a?(a.o&&a.o.lk||'plain'):null}
  // the outside of a wall between two rooms has no stuff of its own: that of the house it stands in
  if(m.s=='wall'&&w.rf&&w.rf.f.o){const c1=w.rf.f.o.c1,k=w.rf.f.o.up;if(c1){w._ubm=k=='slab'?'concrete':k=='decker'||k=='motel'||k=='none'?'siding':'brick';w._ubc=c1}}}}
function ubBody(g,s,h0,h1,w,c,Z){if(s.ub)ubIn(g,s,h0,h1,c,Z,s.ub);else ubOut(g,s,h0,h1,c,Z,w._ubm||'brick',w._ubc||UBCOL.brick)}
const ubCZ=()=>{const V=HS.PV;return[{x:cam.x+W/2,y:cam.y+H/2+(V&&V.z?0:PVK)},V&&V.z||PVZ]};
// the surface of every wall (PVWMAT): lintels and the strips over garage doors use it too; its .over draws the windows
function ubMat(g,s,t0,t1,L,pr,Q,w){const[c,Z]=ubCZ();ubBody(g,s,t0,t1,w,c,Z)}
ubMat.over=(g,s,H_,L,pr,Q,ln,w)=>{if(!/^window/.test(w.s))return;const[c,Z]=ubCZ();ubWinOn(g,w,s,c,Z,!!s.ub)};
PVWMAT[UBID]=()=>ubMat;
// a doorway: the wall over it, a wooden frame; a hole somebody knocked through; the beam over the breezeway
// (a building with its floors on is dark inside: what shows through a doorway from the street is hardly there)
const ubDark=(Q,w,s,h,k=.8)=>{const a=w.rf&&!s.ub?(w.rf.a==null?1:w.rf.a):0;if(a>.03)Q(0,1,0,h,'rgba(13,9,17,'+(k*a).toFixed(3)+')')};
function ubDoorway(g,s,H_,L,pr,Q,ln,w){ubDark(Q,w,s,80);const len=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay);if(typeof hdLock=='function'&&hdLock(w.w))Q(.04,.96,0,80,pvSh('#7a5a3a',L));const[c,Z]=ubCZ();ubBody(g,s,80,H_,w,c,Z);if(len<20)return;const j=3.2/len,out=!s.ub,fc=pvSh(out?'#8d8577':'#75583c',L),dk=pvSh(out?'#4a443e':'#3d2c1e',L);Q(0,j,0,80,fc);Q(1-j,1,0,80,fc);Q(j,j*1.5,0,80,dk);Q(1-j*1.5,1-j,0,80,dk);Q(0,1,79,83,fc);Q(0,1,78,79.2,dk)}
function ubHole(g,s,H_,L,pr,Q,ln,w){const len=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay),[c,Z]=ubCZ(),sd=s.ny?0:s.nx>0?1:-1,a=Math.min(s.ny?s.ax:s.ay,s.ny?s.bx:s.by),k=s.ub?'i|'+s.ub:'w|'+w._ubm+'|'+w._ubc,v=Math.floor(ubN(w.x0,w.y0,19)*4);ubDark(Q,w,s,80,.72);if(len<20){ubBody(g,s,86,H_,w,c,Z);return}
 ubFace(g,ubPic('h|'+k+v+'|'+Math.round(len),len,0,100,sd,(q,W_,h)=>{if(s.ub)ubPaper(q,W_,h,s.ub,v%3);else(UBMAT[w._ubm]||ubBrick)(q,0,0,W_,h,w._ubc,v+1,0);
  // the break: up both sides in steps, brick by brick, ragged along the top; the broken edge shows the wall's inside
  const P=[],n=j=>ubN(v*31+j,Math.round(W_),61);for(let y=0,j=0;y<=80;y+=6,j++)P.push([3+n(j)*7+(y>62?(y-62)*.5:0),h-y]);for(let x=14,j=20;x<W_-12;x+=7,j++)P.push([x,h-(80+n(j)*9)]);for(let y=80,j=60;y>=0;y-=6,j++)P.push([W_-3-n(j)*7-(y>62?(y-62)*.5:0),h-y]);
  q.save();q.lineJoin='round';q.strokeStyle='#8f6a56';q.lineWidth=5;q.beginPath();P.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.stroke();q.strokeStyle='rgba(20,12,14,.6)';q.lineWidth=1.4;q.stroke();q.globalCompositeOperation='destination-out';q.fillStyle='#000';q.beginPath();P.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill();q.restore()}),s,0,100,c,Z,a)}
function ubBeam(g,s,H_,L,pr,Q,ln,w){ubDark(Q,w,s,80,.5);Q(0,1,80,H_,pvSh('#8d887d',L));Q(0,1,80,82.4,pvSh('#5a564e',L));Q(0,1,97,H_,pvSh('#a8a396',L))}
function ubRoll(g,s,H_,L,pr,Q,ln,w){const len=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay),[c,Z]=ubCZ();if(len<20)return ubBody(g,s,0,H_,w,c,Z);ubDark(Q,w,s,72,.84);const j=5/len,rc=w.c||'#7c6a58';for(const[a,b]of[[0,j],[1-j,1]]){Q(a,b,0,80,pvSh('#4a4640',L));for(let k=0;k<4;k++)Q(a,b,k*9,k*9+5,pvSh('#b8923a',L))}Q(j,1-j,69,80,pvSh(rc,L*.95));g.strokeStyle='rgba(16,12,18,.4)';g.lineWidth=1;g.beginPath();for(const t of[71.6,74.4,77.2])ln(t);g.stroke();Q(j,1-j,67.4,69.2,'#17141a');ubBody(g,s,80,H_,w,c,Z);Q(0,1,79.4,82.6,pvSh('#5a554c',L))}
// a storefront: a panel at the foot, a steel frame, plate glass gone grey with dirt, cracked, bills pasted on it
function ubGlass(g,s,H_,L,pr,Q,ln,w){const len=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay),[c,Z]=ubCZ(),sd=s.ny?0:s.nx>0?1:-1,a=Math.min(s.ny?s.ax:s.ay,s.ny?s.bx:s.by);ubBody(g,s,86,H_,w,c,Z);if(len<20)return;const v=Math.floor(ubN(w.x0,w.y0,29)*4);
 ubFace(g,ubPic('g|'+v+'|'+Math.round(len),len,0,86,sd,(q,W_,h)=>{const n=j=>ubN(v*17+j,3,67);ubR_(q,'rgba(120,140,146,.42)',0,0,W_,h-14);ubR_(q,'rgba(200,214,216,.10)',0,0,W_,18);ubR_(q,'#4c443c',0,h-14,W_,14);ubR_(q,'#6a5f52',0,h-14,W_,2);for(let i=0;i<10;i++)ubR_(q,'rgba(94,84,66,.16)',n(i)*W_,h-16-n(i+20)*24,10+n(i+40)*16,14);
  q.fillStyle='rgba(226,236,238,.16)';q.beginPath();q.moveTo(W_*.1,0);q.lineTo(W_*.34,0);q.lineTo(W_*.14,h-14);q.lineTo(0,h-14);q.lineTo(0,h*.5);q.fill();for(const x of[0,W_/2-1.2,W_-2.6])ubR_(q,'#74777c',x,0,2.6,h);ubR_(q,'#8c9094',0,0,W_,2.6);
  if(v%2){const x=W_*.3,y=h*.42;q.strokeStyle='rgba(228,240,246,.7)';q.lineWidth=.9;q.beginPath();for(let i=0;i<9;i++){const t=i/9*6.283+.2;q.moveTo(x,y);q.lineTo(x+Math.cos(t)*(12+n(i+60)*16),y+Math.sin(t)*(12+n(i+70)*18))}q.stroke()}
  for(let i=0;i<2;i++){const x=W_*(.58+i*.16),y=h*.3+n(i+80)*10;ubR_(q,['#d8cfa8','#c9b9b0'][i],x,y,9,13);ubR_(q,'#5a4a42',x+1.4,y+2,6,1.6);for(let j=0;j<3;j++)ubR_(q,'rgba(60,50,46,.6)',x+1.4,y+5+j*2.4,6,1)}}),s,0,86,c,Z,a)}
// a block nobody gets into: boards on its windows, its doors nailed or chained, a notice; drawn over its own bricks
function ubSealed(g,s,H_,L,pr,Q,ln,w){const[c,Z]=ubCZ(),o=w.rf&&w.rf.f.o||{},k=o.up,st=k=='decker'?'siding':'brick',len=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay),sd=s.ny?0:s.nx>0?1:-1,a=Math.min(s.ny?s.ax:s.ay,s.ny?s.bx:s.by),col=w._ubc;if(len<30)return;
 ubFace(g,ubPic('s|'+k+col+Math.round(len),len,0,H_,sd,(q,W_,h)=>{(UBMAT[st])(q,0,0,W_,h,col,2,0);ubFoot(q,W_,h,1,st);
  if(k=='garages'){if(sd)return ubWin(q,W_/2,30,26,24,'b','walkup',7,h);const n=5,p=W_/n;for(let i=0;i<n;i++){const x=p*i+7,W1=p-14,C=['#7a6a52','#5e6a66','#7d5348','#6d6a62','#8a7a5a'][i];ubR_(q,'#2a2422',x-3,h-58,W1+6,58);ubR_(q,C,x,h-55,W1,55);for(let j=0;j<4;j++){ubR_(q,'rgba(16,10,14,.5)',x,h-55+j*14,W1,1.6);ubR_(q,'rgba(255,240,220,.12)',x,h-53.4+j*14,W1,1);for(let u=0;u<4;u++)ubR_(q,'rgba(16,10,14,.18)',x+3+u*W1/4,h-51+j*14,W1/4-6,8)}ubR_(q,'#c8ccd2',x+W1/2-4,h-11,8,2);
     if(i==1)ubTagOn(q,x+W1/2,h-32,0,16);if(i==3)ubTagOn(q,x+W1/2,h-28,2,12);if(i==2)for(let j=0;j<3;j++){q.save();q.translate(x+W1/2,h-44+j*15);q.rotate((j-1)*.12);ubR_(q,'#33241a',-W1/2-4,-5,W1+8,10);ubR_(q,'#937348',-W1/2-4,-5,W1+8,8);q.restore()}ubR_(q,'#e4dfd2',x+W1/2-4,h-68,8,8);kpText(q,String(i+1),x+W1/2,h-63.6,8,7,'#2a2422')}return}
  // windows by the same rule as the floors above; the door in the middle of the south side
  const n=Math.max(1,Math.round(W_/58)),kd=k=='decker'?'deck':'walkup',[ww,b,hh]=UBWZ[kd],dr=sd?-1:Math.floor(n/2);for(let i=0;i<n;i++){const x=W_*(i+.5)/n;if(i!=dr){ubWin(q,x,b,ww,hh,'b',kd,i*3+7+n);continue}
   ubR_(q,'#8f8678',x-17,h-84,34,5);ubR_(q,'#1a1418',x-15,h-79,30,79);for(let j=0;j<7;j++){ubR_(q,'#2c2018',x-15+(j%2),h-77+j*11,30,10.4);ubR_(q,['#8f7047','#7d613d','#9d7f54'][j%3],x-15+(j%2),h-77+j*11,30,9)}q.save();q.translate(x,h-44);q.rotate(.5);ubR_(q,'#2c2018',-24,-5,48,10);ubR_(q,'#a08258',-24,-5,48,8.4);q.restore();ubR_(q,'#e8e2d0',x-9,h-66,18,20);ubR_(q,'#b0342a',x-8,h-65,16,5);for(let j=0;j<4;j++)ubR_(q,'rgba(60,50,46,.7)',x-7,h-57+j*2.6,14-j*2,1)}
  if(W_>150&&!sd){q.save();q.translate(W_*.2,h-24);q.rotate(-.04);kpText(q,'CONDEMNED',0,0,74,13,'rgba(192,52,40,.9)','Impact, Arial Black, sans-serif');q.restore()}}),s,0,H_,c,Z,a)}
// a sealed doorway: boards across it, posts and lintel (the shared 'boards' look keeps its own drawing); the mill's dock doors keep theirs
PVWPM[UBID]={cap:{brick:'#93897c',concrete:'#aaa598',siding:'#a79c88',wall:'#b3a78f',charwall:'#4a403c',window:'#93897c',window_x:'#93897c',window_b:'#93897c',door:'#93897c',sdoor:'#93897c',sdoor2:'#93897c',hole:'#8a7466',winbroke:'#93897c',bridge:'#aaa598',glass:'#8d8a84',autodoor:'#8d8a84',bars:'#5a5e66',sealed:'#5d564f'},
 door:ubDoorway,sdoor:ubDoorway,sdoor2:ubDoorway,autodoor:ubDoorway,hole:ubHole,winbroke:ubHole,bridge:ubBeam,rollup:ubRoll,glass:ubGlass,sealed:ubSealed};
// the wall styles this map adds (any map can use them; on flat maps they are drawn as below)
cmAddWall({id:'charwall',n:'Burned brick wall',fl:0,f(g,x,y,w,h){kwOut(g,x,y,w,h,'#16111c');g.fillStyle='#3c302c';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));const hz=kwH(w,h),L=hz?w:h;for(let k=2;k<L-2;k+=7){g.fillStyle=k%3?'#544038':'#221a18';hz?g.fillRect(x+k,y+1,4,2):g.fillRect(x+1,y+k,2,4)}}});
cmAddWall({id:'sealed',n:'Solid block (a shut-up building)',fl:0,f(g,x,y,w,h,c){kwOut(g,x,y,w,h);g.fillStyle=c||'#6d4c3c';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));g.fillStyle='rgba(20,14,18,.35)';g.fillRect(x+7,y+7,Math.max(0,w-14),Math.max(0,h-14));g.fillStyle='rgba(255,240,220,.08)';for(let k=8;k<h-8;k+=24)g.fillRect(x+8,y+k,Math.max(0,w-16),1)}});
cmAddWall({id:'hole',n:'Hole in a wall (walk through)',fl:0,walk:1,f(g,x,y,w,h){const hz=kwH(w,h);g.fillStyle='rgba(40,28,24,.55)';g.fillRect(x,y,w,h);for(let k=0;k<(hz?w:h);k+=6){g.fillStyle=k%4?'#8f6a56':'#6d4c3c';const r=((k*7+x)%5);hz?g.fillRect(x+k,y+r%3,4,3):g.fillRect(x+r%3,y+k,3,4)}}});
cmAddWall({id:'bridge',n:'Open passage under a beam',fl:0,walk:1,f(g,x,y,w,h){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,y,w,h)}});

// ================= 3. upper floors =================
// (The owner: "predominantly residential. Like apartments".) A building with a flat roof higher than its walls (roof feature: h) has floors over the one people walk about in: brick
// with rows of windows, galleries, porches, a mill's saw-tooth. They are part of its roof: they stand there from afar and fade as a player comes near, down to the rooms. Options of
// the roof feature read here: up (the look: UBUPK), c1 (its brick, paint or concrete), sign (words on its front), fe ('s', 'e' or 'w': a fire escape on that side), grp (roofs of one
// building: no wall between them), saw (teeth of a saw-tooth roof), bow (a barrel roof), sealed (nobody gets in: it never lifts, it only thins over someone hidden behind it)
const UBUPK=new Set(['walkup','tenement','row','decker','slab','motel','mill','loft','boiler','paper','burnt','garages','none']),UBFH=45;
const ubUp=r=>r&&r.flat&&!r.op&&r.f.o&&UBUPK.has(r.f.o.up);
// ---------- the picture of a front, from the top of the ground floor's walls up to the parapet ----------
function ubFront(q,w,h,r,side){const o=r.f.o,k=o.up,he=r.he,ph=r.ph,H1=he+ph,Y=z=>H1-z,sd=Math.round(r.box[0]*3+r.box[1]*7+side*11),n=(i,j)=>ubN(i+sd,j,83),col=o.c1||UBCOL.brick,st=k=='slab'?ubConc:k=='decker'||k=='motel'||k=='none'?ubClap:ubBrick;st(q,0,0,w,h,col,(sd%5)+4,100);
 const up=he-100,rows=k=='slab'?Math.max(1,Math.round(up/39)):k=='decker'?Math.max(1,Math.round(up/34)):Math.max(1,Math.round(up/UBFH)),fh=up/rows;
 const WIN=(b,wd,ht,kd,pit)=>{const m=Math.max(1,Math.round((w-14)/pit)),p=w/m;for(let i=0;i<m;i++){const u=n(i,b);ubWin(q,p*(i+.5),b-100,wd,ht,u<.2?'b':u<.38?'x':'',kd,Math.floor(n(i,b+3)*400),h-ph)}},
  band=(z,t,c)=>{ubR_(q,c,0,Y(z)-t,w,t);ubR_(q,'rgba(255,240,220,.22)',0,Y(z)-t,w,1);ubR_(q,'rgba(18,12,18,.45)',0,Y(z),w,1.4)};
 // (ubWin counts from the picture's foot: the picture ends at height 100, its parapet on top)
 q.save();q.translate(0,ph);
 if(k=='walkup'||k=='tenement'||k=='burnt'||k=='row')for(let f=0;f<rows;f++)WIN(100+f*fh+(k=='row'?5:9),k=='row'?20:23,Math.min(30,fh-15),'walkup',k=='row'?42:k=='tenement'?44:50);
 else if(k=='decker'){if(side)for(let f=0;f<rows;f++)WIN(100+f*fh+7,20,20,'deck',54)}
 else if(k=='slab'){if(side)for(let f=0;f<rows;f++)WIN(100+f*fh+10,16,16,'slab',Math.max(60,w-20))}
 else if(k=='loft')for(let f=0;f<rows;f++)WIN(100+f*fh+6,40,Math.min(40,fh-9),'mill',62);
 else if(k=='mill'&&side)WIN(107,38,34,'mill',72);
 q.restore();
 // galleries: doors and windows in the shade behind the railing (the railing itself stands in front: ubAttach)
 if((k=='slab'||k=='motel')&&!side)for(let f=0;f<rows;f++){const y=Y(100+(f+1)*fh),H_=fh;ubR_(q,'rgba(16,12,22,.42)',0,y,w,H_);ubR_(q,'rgba(16,12,22,.4)',0,y,w,7);const p=k=='slab'?61:58;for(let x=p*.3,i=0;x<w-20;x+=p,i++){const c=['#6d5a48','#5a6660','#7a4a3e','#4d5563'][Math.floor(n(i,f+91)*4)];if(Math.abs(x+10-w/2)<48&&k=='slab')continue;ubR_(q,'#1a161e',x-1,y+7,16,H_-7);ubR_(q,c,x,y+8,14,H_-8);ubR_(q,ubMul(c,1.2),x,y+8,14,1);if(n(i,f+95)<.3)for(let j=0;j<3;j++)ubR_(q,'#8f7047',x-3,y+11+j*8,20,4);ubR_(q,'#16131c',x+20,y+9,24,15);const u=n(i,f+99);ubR_(q,u<.24?'#efc676':u<.5?'#a98a5c':'#2c3642',x+21,y+10,22,13);if(u>=.5){ubR_(q,'rgba(190,206,216,.22)',x+21,y+10,9,13);if(u>.8)ubR_(q,'#0b0a10',x+30,y+13,9,8)}else if(u<.24)ubR_(q,'#ffe2a0',x+23,y+12,18,6)}}
 // courses of stone between the floors, a cornice at the top
 if(k=='walkup'||k=='tenement'||k=='row'||k=='burnt')for(let f=0;f<rows;f++)band(100+f*fh-1,2.4,'#998f80');if(k=='loft'||k=='mill'||k=='boiler'||k=='paper'){for(let x=4;x<w;x+=9)ubR_(q,ubMul(col,.62),x,Y(he)+1,5,6);band(he-7,2,ubMul(col,1.16))}
 if(k=='slab')for(let f=1;f<=rows;f++)band(100+f*fh-3,4,'#b1ac9f');
 ubR_(q,k=='slab'?'#aaa598':k=='motel'||k=='none'?'#cdbfa2':k=='decker'?'#b9b0a0':'#a59a8a',0,0,w,2.6);
 // what is written on it: the mill's name in white lead, a hundred years of weather over it; a nameplate on the others
 if(o.sign&&!side){const t=String(o.sign);if(k=='mill'){const y=Y(100+(he-100)*.5);q.save();q.globalAlpha=.3;ubR_(q,'#241a1a',10,y-23,w-20,44);q.globalAlpha=.86;kpText(q,t,w/2,y-1,w-54,42,'#d9cfb8','Impact, Arial Black, sans-serif');q.globalAlpha=.7;ubR_(q,'#d9cfb8',18,y-21,w-36,1.8);ubR_(q,'#d9cfb8',18,y+18,w-36,1.8);q.globalAlpha=1;
    for(let i=0;i<w*.9;i++){const x=n(i,201)*w,yy=y-22+n(i,202)*42;ubR_(q,ubMul(col,n(i,203)<.5?.92:1.05),x,yy,3+n(i,204)*8,1+n(i,205)*3)}for(let j=0;j<8;j++)ubR_(q,'rgba(40,22,20,.4)',0,y-22+j*6,w,1);for(let i=0;i<14;i++){const x=n(i,206)*w;for(let j=0;j<7;j++)ubR_(q,'rgba(14,10,14,.09)',x+(n(i,j+207)-.5)*3,y-22+j*6,4+n(i,208)*8,6)}q.restore()}
   else if(k=='paper'){q.save();q.globalAlpha=.8;kpText(q,t,w/2,Y(he-4),w-30,17,'#ddd3bd','Impact, Arial Black, sans-serif');q.restore()}
   else if(k=='loft'){q.save();q.translate(w*.5,Y(he-26));ubR_(q,'rgba(16,10,18,.4)',-88,-17,180,36);ubR_(q,'#d8d0bd',-90,-19,180,36);ubR_(q,'#b8563c',-90,-19,180,4);kpText(q,'HOLLOWAY LOFTS',0,-5,166,14,'#3a4a52','Arial Black, sans-serif');kpText(q,'NOW LEASING',0,8,150,9,'#b8563c');for(let i=0;i<16;i++)ubR_(q,'rgba(96,82,60,.3)',-88+n(i,301)*172,-18+n(i,302)*30,6+n(i,303)*12,2);q.fillStyle='#4a4446';q.beginPath();q.moveTo(90,-19);q.lineTo(64,-19);q.lineTo(90,4);q.fill();q.restore()}
   else{const W_=Math.min(w-30,t.length*9+22),y=Y(k=='slab'?he+ph-1:118);ubR_(q,'#16111c',w/2-W_/2-1,y-1,W_+2,13);ubR_(q,'#2f2a2c',w/2-W_/2,y,W_,11);kpText(q,t,w/2,y+5.8,W_-8,9.6,'#d9b45c')}}
 // fire: soot licking up over every opening, a roofline broken off
 if(k=='burnt')for(let i=0;i<w/3;i++){const x=n(i,401)*w,l=h*(.3+n(i,402)*.6);for(let y=0;y<l;y+=6)ubR_(q,'rgba(10,7,10,'+(.1+n(i,403)*.17).toFixed(2)+')',x+(n(i,y+404)-.5)*4,h-y-6,6+n(i,405)*9,6)}}
const ubFrontPic=(r,side)=>{const[x0,y0,x1,y1]=r.box,w=side?y1-y0:x1-x0;return ubPic('f|'+Math.round(x0)+','+Math.round(y0)+'|'+r.f.o.up+'|'+r.he,w,100,r.he+r.ph,side,(q,a,b)=>ubFront(q,a,b,r,side))};

// ---------- what stands on the roofs and hangs on the fronts, each a model of its own at its height ----------
const ubKit=(x,y,a=0)=>pvpKit({x,y,a},0);
// a wooden water tank on its legs, hooped, under a cone of boards
function ubTank(x,y,he){const K=ubKit(x,y),W_=['#7d6148','#6d533d','#896b50','#62492f'],S='#4a4a50';for(const s of[-11,11])for(const t of[-11,11])K.rod([s,t,he],[s,t,he+19],2.6,S);for(const t of[-11,11])K.rod([-11,t,he+2],[11,t,he+17],1.2,S).rod([11,t,he+2],[-11,t,he+17],1.2,S);K.layer().box(-14,14,-14,14,he+18,he+21,'#5c4a3a','#3f3228').layer();twCone(K,0,0,16.5,he+21,15,he+50,16,W_);K.layer();for(const h of[25,33,41,48])K.ring(15.6,16.8,he+h,he+h+1.3,'#3d3d44','#3d3d44',0,Math.PI*2,16);K.layer();twCone(K,0,0,19,he+50,0,he+66,16,['#574a42','#66574c','#4c4039','#5f5148']);return K.done(he+66)}
// the head of the stairs: a brick hut with a tin door
function ubBulk(x,y,he,o){const K=ubKit(x,y),c=o.c1||'#6d4c3c',br=ubTx('bk|'+c,44,34,(q,w,h)=>{ubBrick(q,0,0,w,h,c,3,0,{clean:1});ubR_(q,'#2a2630',11,6,22,28);ubR_(q,'#74786f',12,7,20,27);ubR_(q,'rgba(130,74,36,.5)',12,26,20,8);ubR_(q,'#c8ccd2',28,20,2,3);ubTagOn(q,22,18,1,9)}),sd=ubTx('bks|'+c,34,34,(q,w,h)=>ubBrick(q,0,0,w,h,c,5,0,{clean:1}));whBox(K,-22,22,-17,17,he,he+34,'#5b5750',c,{pt:br,s0:sd,s1:sd,nt:sd});K.layer().box(-24,24,-19,19,he+34,he+37,'#6c675f','#45413c');return K.done(he+37)}
function ubChim(x,y,he,o){const K=ubKit(x,y),c=ubMul(o.c1||'#6d4c3c',.94),t=ubTx('cm|'+c,24,36,(q,w,h)=>{ubBrick(q,0,0,w,h,c,7,0,{clean:1});ubR_(q,'rgba(12,8,12,.4)',0,0,w,9)});whBox(K,-10,10,-7,7,he,he+30,'#3a3032',c,{pt:t,nt:t,s0:t,s1:t});K.layer().box(-11.5,11.5,-8.5,8.5,he+30,he+33,'#8f8678','#6c645a').layer();for(const s of[-5,5])K.cylAt(s,0,3,he+33,he+40,'#1c1618','#8a5a44',8);return K.done(he+40)}
function ubAnt(x,y,he){const K=ubKit(x,y),S='#9aa0a8';K.rod([0,0,he],[0,0,he+44],1.4,S);for(const[h,l]of[[42,15],[36,12],[31,9]])K.rod([-l,0,he+h],[l,0,he+h],1,S);K.rod([0,-9,he+39],[0,9,he+39],1,S).rod([0,0,he+26],[-13,6,he],.7,'#5a5e66').rod([0,0,he+26],[12,8,he],.7,'#5a5e66');return K.done(he+44)}
function ubDishR(x,y,he){const K=ubKit(x,y);K.rod([0,0,he],[0,0,he+11],2,'#5a5e66');K.layer();ubDishAt(K,0,1,he+13,11);return K.done(he+26)}
// a dish leaning back at the sky; its arm and its eye
function ubDishAt(K,s,t,h,r){const{W3,V3}=K.Fr,n=14,N=[.28,.62,.73],U=[.93,-.18,-.2],V_=[-.02,-.72,.69],P=(k,i,d)=>{const a=i/n*6.2832,c=Math.cos(a)*r*k,e=Math.sin(a)*r*k*.86;return W3(s+U[0]*c+V_[0]*e+N[0]*d,t+U[1]*c+V_[1]*e+N[1]*d,h+U[2]*c+V_[2]*e+N[2]*d)},nn=V3(...N);
 K.F.push({P:Array.from({length:n},(_,i)=>P(1.08,i,-1)),n:nn,col:'#6a6e76'});K.layer();K.F.push({P:Array.from({length:n},(_,i)=>P(1,i,0)),n:nn,col:'#c9ccd0'},{P:Array.from({length:n},(_,i)=>P(.62,i,.4)),n:nn,col:'#b3b7bd'});K.F.push({P:Array.from({length:n},(_,i)=>P(1.08,i,-1)).reverse(),n:nn.map(v=>-v),col:'#7a7e86'});K.layer().rod([s,t,h],[s+N[0]*11,t+N[1]*11,h+N[2]*9],1.3,'#5a5e66');K.box(s+N[0]*11-1.8,s+N[0]*11+1.8,t+N[1]*11-1.8,t+N[1]*11+1.8,h+N[2]*9-1.6,h+N[2]*9+2,'#3a3d46','#26282e');return K}
// a pigeon coop knocked together from doors and wire
function ubCoop(x,y,he){const K=ubKit(x,y),W_='#8a6f52',f=ubTx('coop',56,24,(q,w,h)=>{ubR_(q,'#5a4634',0,0,w,h);for(let i=0;i<4;i++){ubR_(q,'#1d1a1f',2+i*13.5,3,11,13);for(let k=0;k<11;k+=2.4)ubR_(q,'rgba(180,186,190,.5)',2+i*13.5+k,3,.7,13)}ubR_(q,'#8a6f52',0,17,w,7);for(let i=0;i<9;i++)ubR_(q,'rgba(232,230,220,.6)',ubN(i,1,5)*w,17+ubN(i,2,5)*5,2,2)});whBox(K,-28,28,-11,11,he+4,he+28,W_,'#5a4634',{pt:f});for(const s of[-25,25])K.box(s-1.6,s+1.6,-9,9,he,he+4,'#4a3a2c','#4a3a2c');K.layer();twExtr(K,[[-14,28].map((v,i)=>i?v+he:v),[14,25+he],[14,27.4+he],[-14,31+he]],-31,31,['#4a4038','#4a4038','#6b5e50','#4a4038'],'#4a4038','s');return K.done(he+32)}
function ubWashR(x,y,he){const K=ubKit(x,y),S='#7a7e86',C=['#d8d2c4','#a8483c','#5a7aa0','#c89a3a','#8a8f96','#d8d2c4'];for(const s of[-34,34])K.rod([s,0,he],[s,0,he+34],2,S).rod([s,-6,he+33],[s,6,he+33],1.4,S);K.layer();for(let i=0;i<6;i++){const s=-27+i*10.8,l=i%2?16:11;K.box(s-4.2,s+4.2,-.4,.4,he+31-l,he+31,C[i],ubMul(C[i],.82))}K.rod([-34,0,he+32],[34,0,he+32],.7,'#e0dccf');return K.done(he+34)}
const UBTOP={tank:ubTank,bulk:ubBulk,chim:ubChim,ant:ubAnt,dish:ubDishR,coop:ubCoop,wash:ubWashR};

// an iron fire escape on a front: a grated landing and a railing at every floor, stairs between, the last ladder hanging over the sidewalk. (x, y): the middle of its foot on the wall,
// a: which way the wall faces (0 south, else turned)
function ubFire(x,y,a,z0,rows,fh){const K=pvpKit({x,y,a},0),I='#2f2c33',R='#5c4038',gr=ubTx('fe|g',14,60,(q,w,h)=>{q.clearRect(0,0,w,h);for(let i=0;i<h;i+=4)ubR_(q,'rgba(58,50,54,.92)',0,i,w,2.2);for(const u of[0,w-2])ubR_(q,I,u,0,2,h)}),L=30,D_=15;
 for(let f=0;f<rows;f++){const z=z0+f*fh+4,{W3,V3}=K.Fr;K.layer();for(const s of[-L+3,L-3])K.rod([s,1,z-9],[s,D_-1,z-1],1.4,I);K.F.push({P:[W3(-L,1,z),W3(L,1,z),W3(L,D_,z),W3(-L,D_,z)],n:[0,0,1],col:'rgba(0,0,0,0)',bare:1,tex:gr,O:W3(-L,1,z),Ua:V3(0,(D_-1)/14,0),Va:V3(1,0,0)});K.box(-L,L,D_-1,D_,z-2,z,I,I).box(-L,-L+1,1,D_,z-2,z,I,I).box(L-1,L,1,D_,z-2,z,I,I);
  // the stair up to the next landing, behind the railing
  if(f<rows-1){K.layer();for(const t of[4,10])K.rod([-L+8,t,z],[L-14,t,z+fh],1.4,R);for(let i=1;i<8;i++){const u=i/8;K.rod([-L+8+(2*L-22)*u,4,z+fh*u],[-L+8+(2*L-22)*u,10,z+fh*u],1,I)}}
  K.layer();for(const h of[7,14])K.rod([-L,D_,z+h],[L,D_,z+h],1,I).rod([-L,1,z+h],[-L,D_,z+h],1,I).rod([L,1,z+h],[L,D_,z+h],1,I);for(let s=-L;s<=L;s+=6)K.rod([s,D_,z],[s,D_,z+14],s%30?.7:1.4,I)}
 // the drop ladder
 K.layer();for(const s of[L-12,L-6])K.rod([s,D_+1,z0-34],[s,D_+1,z0+18],1.1,R);for(let h=z0-30;h<z0+16;h+=7)K.rod([L-12,D_+1,h],[L-6,D_+1,h],.9,R);return K.done(z0+rows*fh+18)}
// a railing in lengths: posts, two rails, balusters; as a picture with the air left out
const ubRail=(k,L,H_)=>ubTx('rl|'+k+L,L,H_*2,(q,w,h)=>{q.clearRect(0,0,w,h);if(k=='con'){ubConc(q,0,0,w,h,'#a39e91',2,0);for(let x=0;x<w;x+=30){ubR_(q,'rgba(18,14,20,.35)',x+4,6,22,h-12);ubR_(q,'rgba(255,250,236,.10)',x+5,7,20,h-15)}ubR_(q,'#bcb7aa',0,0,w,3);return}const c=k=='iron'?'#3a3b44':'#b9b0a0',d=k=='iron'?'#26262e':'#8b8272';for(let x=1;x<w;x+=k=='iron'?5:6){if(ubN(x,L,3)<(k=='iron'?.04:.12))continue;ubR_(q,d,x+.8,3,k=='iron'?1:2,h-6);ubR_(q,c,x,3,k=='iron'?1:1.8,h-6)}ubR_(q,c,0,0,w,4);ubR_(q,d,0,4,w,1.4);ubR_(q,c,0,h-5,w,3)});
// the triple-deckers' porches: a floor and a railing at every storey, turned posts, a little roof on top. The lowest one's posts are pieces of the map (uporch)
function ubPorches(r){const[x0,,x1,y1]=r.box,he=r.he,rows=Math.max(1,Math.round((he-100)/34)),fh=(he-100)/rows,L=(x1-x0)-24,K=ubKit((x0+x1)/2,y1),D_=27,c='#b9b0a0',wd='#8b7a64';for(let f=0;f<=rows;f++){const z=100+f*fh;K.layer();if(f==rows){twExtr(K,[[0,z-1],[D_+2,z-7],[D_+2,z-4],[0,z+4]],-L/2-3,L/2+3,['#6b655c','#6b655c','#66605a','#6b655c'],'#8f8678','s');K.layer();const rt=ubTx('pr|'+L,L+6,30,(q,w,h)=>{ubR_(q,'#66605a',0,0,w,h);for(let y=0,j=0;y<h;y+=7,j++){for(let x=-(j%2)*9;x<w;x+=18)ubR_(q,ubN(x,j,6)<.3?'#5a544e':ubN(x,j,6)>.8?'#756e66':'#6b655e',x,y,17,6);ubR_(q,'rgba(18,14,18,.4)',0,y+6,w,1)}ubR_(q,'#b9b0a0',0,h-2,w,2)}),{W3,V3}=K.Fr,l=Math.hypot(D_+2,8);K.F.push({P:[W3(-L/2-3,0,z+4.1),W3(L/2+3,0,z+4.1),W3(L/2+3,D_+2,z-3.9),W3(-L/2-3,D_+2,z-3.9)],n:V3(0,8/l,(D_+2)/l),col:'#66605a',tex:rt,bare:1,O:W3(-L/2-3,0,z+4.1),Ua:V3((L+6)/rt.width,0,0),Va:[...V3(0,(D_+2)/rt.height,0).slice(0,2),-8/rt.height]});break}K.box(-L/2,L/2,0,D_,z-4,z,wd,'#c2b9a8');K.layer();
  // (the wall behind: a door and a window in the shade)
  const wl=ubTx('pw'+f+(r.box[0]%3),L,fh,(q,w,h)=>{ubClap(q,0,0,w,h,r.f.o.c1||'#a59a86',3+f,0);ubR_(q,'rgba(14,10,20,.34)',0,0,w,h);ubR_(q,'#c2b9a8',w*.22-9,4,18,h-4);ubR_(q,'#4c4a50',w*.22-7,6,14,h-6);ubR_(q,'#2a3340',w*.22-5,8,10,h*.34);ubWin(q,w*.68,8,20,19,['','x','b'][(f+Math.round(r.box[0]))%3],'deck',f*9+r.box[0]%13,h)});K.F.push({P:[K.Fr.W3(-L/2,.4,z),K.Fr.W3(L/2,.4,z),K.Fr.W3(L/2,.4,z+fh-4),K.Fr.W3(-L/2,.4,z+fh-4)],n:K.Fr.V3(0,1,0),col:'#6b655c',tex:wl,bare:1,O:K.Fr.W3(-L/2,.4,z+fh-4),Ua:K.Fr.V3(L/wl.width,0,0),Va:[0,0,-(fh-4)/wl.height]});
  K.layer();const bent=ubN(r.box[0],f,7)<.3;for(const s of[-L/2+2,0,L/2-2])K.box(s-1.8,s+1.8,D_-4,D_-.6,z,z+fh-4,c,ubMul(c,.8));K.layer();twPlate(K,ubRail('wood',Math.round(L/2-4),13),-L/2+3,-1,D_-1.6,z,z+13,null,1);if(!bent)twPlate(K,ubRail('wood',Math.round(L/2-5),13),1,L/2-3,D_-1.6,z,z+13,null,1);else K.rod([2,D_-2,z+2],[L/2-3,D_+3,z+12],1.6,c)}
 return K.done(he+4)}
// a gallery along a front (the slab's of concrete, the motel's of iron on thin posts): its floors and its railings, in lengths, far enough out to throw its shade
function ubGallery(r,k){const[x0,,x1,y1]=r.box,he=r.he,con=k=='con',rows=Math.max(1,Math.round((he-100)/(con?39:46))),fh=(he-100)/rows,W_=x1-x0,D_=con?15:20,out=[],m=Math.ceil(W_/116);for(let i=0;i<m;i++){const l=W_/m,K=ubKit(x0+l*(i+.5),y1);for(let f=0;f<rows;f++){const z=100+f*fh;K.layer().box(-l/2,l/2,0,D_,z-5,z,con?'#8d887c':'#7d7468',con?'#a9a497':'#a8967c').layer();twPlate(K,ubRail(k,Math.round(l),13),-l/2,l/2,D_-1.2,z,z+13,null,1);if(!con)K.rod([-l/2+1.4,D_-2,z-(f?0:100)],[-l/2+1.4,D_-2,z+fh],2,'#a8a296');else K.box(-l/2,-l/2+4,1,D_-2,z,z+fh-4,'#a39e91','#8a867a')}if(!con)K.layer().box(-l/2,l/2,0,D_+3,he-4,he,'#6f6a62','#cdbfa2');out.push(K.done(he))}return out}
function ubAttach(r){const o=r.f.o,k=o.up,[x0,y0,x1,y1]=r.box,rows=Math.max(1,Math.round((r.he-100)/UBFH)),fh=(r.he-100)/rows,L=[];if(k=='decker')L.push(ubPorches(r));if(k=='slab')L.push(...ubGallery(r,'con'));if(k=='motel'&&x1-x0>200)L.push(...ubGallery(r,'iron'));
 for(const s of String(o.fe||''))if(s=='s')for(const u of x1-x0>300?[.19,.81]:[.5])L.push(ubFire(x0+(x1-x0)*u,y1,0,100,rows,fh));else if(s=='e')L.push(ubFire(x1,(y0+y1)/2,-Math.PI/2,100,rows,fh));else if(s=='w')L.push(ubFire(x0,(y0+y1)/2,Math.PI/2,100,rows,fh));return L}

// ---------- the special roofs ----------
// a saw-tooth: one tooth behind the other, glass to the south, tarred slopes to the north; a third of the panes are gone
function ubSaw(r){const[x0,y0,x1,y1]=r.box,n=Math.max(2,+r.f.o.saw||5),st=(y1-y0-16)/n,T=[],he=r.he,th=34,w=x1-x0-16,sl=Math.hypot(st,th),tx=ubTx('sw|'+Math.round(w)+Math.round(sl),Math.round(w),Math.round(sl),(q,a,b)=>{ubR_(q,'#5a544e',0,0,a,b);for(let y=0;y<b;y+=22){ubR_(q,'rgba(16,12,18,.35)',0,y,a,1.4);ubR_(q,'rgba(255,244,228,.10)',0,y+1.4,a,1)}for(let i=0;i<a/22;i++)ubR_(q,ubN(i,1,9)<.4?'rgba(22,18,22,.4)':'rgba(160,140,118,.14)',ubN(i,2,9)*a,ubN(i,3,9)*b,14+ubN(i,4,9)*40,8+ubN(i,5,9)*14);for(let i=0;i<5;i++){const x=ubN(i,6,9)*a,y=ubN(i,7,9)*b*.7;ubR_(q,'#241d1c',x,y,18+ubN(i,8,9)*20,12);ubR_(q,'#8a6a48',x+3,y,2,12);ubR_(q,'#8a6a48',x+14,y,2,12)}});
 for(let i=0;i<n;i++){const a=y0+8+st*i,b=a+st;T.push({y0:a,y1:b,g:ubPic('sg|'+Math.round(w)+'|'+i%3+'|'+he,w,he,he+th,0,(q,W_,h)=>{ubR_(q,'#3b3a40',0,0,W_,h);const pw=11,ph=(h-5)/3;for(let j=0;j<3;j++)for(let u=0;u*pw<W_-3;u++){const z=ubN(u+i*97,j,14);ubR_(q,z<.3?'#0d0b12':z<.4?'#8f8f82':['#6b7d80','#768a8c','#5f7174','#82908c'][Math.floor(z*89)%4],2+u*pw,3+j*ph,pw-1.6,ph-1.4);if(z>=.4&&z<.8)ubR_(q,'rgba(255,214,160,.22)',2+u*pw,3+j*ph,pw-1.6,1.6)}ubR_(q,'#8a8478',0,0,W_,2.4)}),tx,sl})}
 return{T,w,x0:x0+8,x1:x1-8,he,th,st}}
function ubSawDraw(g,r,c,Z,pr){const S=r.SW||(r.SW=ubSaw(r)),D=pvvPainter(g,c,Z,pr),{he,th}=S,sd=c.x<S.x0?S.x0:c.x>S.x1?S.x1:null;for(const t of S.T){
  // the slope, from the head of this tooth's glass down to the foot of the one before it
  D.list([{P:[[S.x0,t.y0,he],[S.x1,t.y0,he],[S.x1,t.y1,he+th],[S.x0,t.y1,he+th]],n:[0,-th/t.sl,S.st/t.sl],col:'#5a544e',tex:t.tx,O:[S.x0,t.y1,he+th],Ua:[(S.x1-S.x0)/t.tx.width,0,0],Va:[0,-S.st/t.tx.height,-th/t.tx.height]}]);
  if(sd!=null)D.list([{P:[[sd,t.y0,he],[sd,t.y1,he],[sd,t.y1,he+th]],n:[sd==S.x0?-1:1,0,0],col:r.f.o.c1||'#5c3c36'}]);
  if(c.y>t.y1)ubFace(g,t.g,{ax:S.x0,ay:t.y1,bx:S.x1,by:t.y1,nx:0,ny:1},he,he+th,c,Z,S.x0)}}
// a barrel roof: laths and tar on bowstring trusses, its two ends of brick
function ubBow(r){const[x0,y0,x1,y1]=r.box,n=12,he=r.he,up=52,F=[],A=i=>{const a=Math.PI*(1-i/n),m=(y0+y1)/2,R=(y1-y0)/2-8;return[m+Math.cos(a)*R,he+Math.sin(a)*up]};for(let i=0;i<n;i++){const p=A(i),q=A(i+1),l=Math.hypot(q[0]-p[0],q[1]-p[1]),tx=ubTx('bw|'+Math.round(x1-x0)+'|'+Math.round(l)+(i%3),Math.round(x1-x0-12),Math.round(l),(g,w,h)=>{ubR_(g,'#625b53',0,0,w,h);for(let x=0;x<w;x+=36)ubR_(g,'rgba(18,14,18,.3)',x+(i%2)*14,0,1.4,h);for(let k=0;k<w/40;k++)ubR_(g,ubN(k,i,3)<.5?'rgba(24,18,22,.36)':'rgba(168,146,120,.16)',ubN(k,i,4)*w,ubN(k,i,5)*h,12+ubN(k,i,6)*34,6);ubR_(g,'rgba(18,14,18,.35)',0,0,w,1.2)});
  F.push({P:[[x0+6,p[0],p[1]],[x1-6,p[0],p[1]],[x1-6,q[0],q[1]],[x0+6,q[0],q[1]]],n:[0,(p[1]-q[1])/l,(q[0]-p[0])/l],col:'#625b53',tex:tx,O:[x0+6,p[0],p[1]],Ua:[(x1-x0-12)/tx.width,0,0],Va:[0,(q[0]-p[0])/tx.height,(q[1]-p[1])/tx.height]})}
 for(const[x,k]of[[x0+6,-1],[x1-6,1]])F.push({P:Array.from({length:n+1},(_,i)=>[x,...A(i)]),n:[k,0,0],col:ubMul(r.f.o.c1||'#8f7a68',.9)});return F}

// ---------- a building's upper part, each frame ----------
// which stretches of a side show: not where another roof of the same building stands against it as high (its own faded neighbour leaves a cut wall behind)
function ubSidesUp(V){for(const r of V.R){if(!ubUp(r))continue;const[x0,y0,x1,y1]=r.box,nb=V.R.filter(q=>q!==r&&ubUp(q)),E=1.5;r.SD=[[0,y1,x0,x1],[-1,x0,y0,y1],[1,x1,y0,y1]].map(([sd,k,a,b])=>{let L=[[a,b,Math.min(100,r.he),null]];for(const q of nb){const Q=q.box,hit=sd==0?Math.abs(Q[1]-k)<9&&Q[3]>k+9:sd<0?Math.abs(Q[2]-k)<9&&Q[0]<k-9:Math.abs(Q[0]-k)<9&&Q[2]>k+9;if(!hit)continue;const u=sd==0?Q[0]:Q[1],v=sd==0?Q[2]:Q[3];L=L.flatMap(([p,e,h,z])=>{const s=Math.max(p,u),t=Math.min(e,v);if(t-s<E)return[[p,e,h,z]];const out=[];if(s-p>E)out.push([p,s,h,z]);out.push([s,t,Math.max(h,Math.min(q.he+q.ph,r.he+r.ph)),q]);if(e-t>E)out.push([t,e,h,z]);return out})}return{sd,k,L}})}}
function ubUpMk(g,r,c,Z,pr){const[x0,y0,x1,y1]=r.box,he=r.he,ph=r.ph,o=r.f.o,col=o.c1||UBCOL.brick,P=(L,f)=>{g.fillStyle=f;g.beginPath();L.forEach((p,i)=>{const q=pr(p[0],p[1],p[2]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()};
 // the roof itself: tar and gravel
 const tx=pvFlatTex(r),s_=1/(1-he/Z),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.save();g.transform(s_,0,0,s_,c.x*(1-s_),c.y*(1-s_));g.drawImage(tx,x0,y0,x1-x0,y1-y0);g.restore();g.imageSmoothingEnabled=sm;
 const inn=ubMul(col,.7),cap=o.up=='slab'?'#b4afa2':o.up=='motel'||o.up=='none'?'#cdbfa2':o.up=='decker'?'#b9b0a0':'#a59a8a',th=5;
 if(ph>0){P([[x0,y0+th,he],[x1,y0+th,he],[x1,y0+th,he+ph],[x0,y0+th,he+ph]],inn);if(c.x>x0+th)P([[x0+th,y0,he],[x0+th,y1,he],[x0+th,y1,he+ph],[x0+th,y0,he+ph]],ubMul(inn,.86));if(c.x<x1-th)P([[x1-th,y0,he],[x1-th,y1,he],[x1-th,y1,he+ph],[x1-th,y0,he+ph]],ubMul(inn,1.12))}
 const CP=(a,b,e,f)=>{P([[a,b,he+ph],[e,b,he+ph],[e,f,he+ph],[a,f,he+ph]],cap)};if(ph>0){CP(x0,y0,x1,y0+th);CP(x0,y0,x0+th,y1);CP(x1-th,y0,x1,y1)}
 if(+o.saw)ubSawDraw(g,r,c,Z,pr);if(+o.bow){const D=pvvPainter(g,c,Z,pr);D.list(r.BW||(r.BW=ubBow(r)))}
 for(const M of r.UT){const b=M.bb;if(b[2]<cam.x-90||b[0]>cam.x+W+90||b[3]<cam.y-60||b[1]>cam.y+H+220)continue;M.draw(g,c,Z,pr)}
 // the fronts that face us, then the last strip of coping
 for(const S of r.SD){const see=S.sd==0?c.y>S.k:S.sd<0?c.x<S.k:c.x>S.k;if(!see)continue;const T=ubFrontPic(r,S.sd);for(const[a,b,h0,q]of S.L){const s=S.sd==0?{ax:a,ay:S.k,bx:b,by:S.k,nx:0,ny:1}:{ax:S.k,ay:a,bx:S.k,by:b,nx:S.sd,ny:0};if(h0<he+ph-.5)ubFace(g,T,s,h0,he+ph,c,Z,S.sd==0?x0:y0);
   if(q&&q.a<.98&&h0>101){const ga=g.globalAlpha;g.globalAlpha=ga*(1-q.a);ubRun(g,'cut',s,100,Math.min(h0,he),c,Z,100,300,(z,w,h,v)=>ubBrick(z,0,0,w,h,'#5a463c',v,100));g.globalAlpha=ga}}}
 if(ph>0)CP(x0,y1-th,x1,y1);for(const M of r.AT){const b=M.bb;if(b[2]<cam.x-60||b[0]>cam.x+W+60||b[3]<cam.y-60||b[1]>cam.y+H+220)continue;M.draw(g,c,Z,pr)}}
// the outline of a building's upper part on the screen, for who stands behind or in front of it
function ubHull(r,pr,h0=0){const[x0,y0,x1,y1]=r.box,Q=[];for(const h of[h0,r.he+r.ph+(+r.f.o.saw?34:+r.f.o.bow?50:0)])for(const p of[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])Q.push(pr(p[0],p[1],h));return pvPtsHull(Q)}
const UBOFF={cv:null},ubVH=()=>typeof pvViewH=='function'?pvViewH():H;
function ubUpDraw(g,r,c,Z,sc,pr){const H0=ubHull(r,pr);let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of H0){a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}a-=40;b-=90;e+=40;f+=30;const vh=ubVH();if(e<cam.x||a>cam.x+W||f<cam.y||b>cam.y+vh)return;
 const solid=q=>{q.imageSmoothingEnabled=false;ubUpMk(q,r,c,Z,pr)},V=HS.PV;
 if(r.a>=.999){// whoever is behind it shows through an opening of their own (the raised deck's: world/s3-downtown.js), else the whole thins (ubFade)
  const L=V&&!V.z&&typeof dtOpen=='function'?ubBehind(r,c):null;if(L&&L.length)dtOpen(g,[a,b,e,f],L,solid,null);else solid(g);return}
 // (while it lifts it is painted whole on a sheet of its own, or its parts would show through each other)
 const x0=Math.max(Math.round(cam.x),Math.floor(a)),y0=Math.max(Math.round(cam.y),Math.floor(b)),x1=Math.min(Math.round(cam.x)+W,Math.ceil(e)),y1=Math.min(Math.round(cam.y)+vh,Math.ceil(f));if(x1-x0<1||y1-y0<1)return;const o=UBOFF.cv||(UBOFF.cv=document.createElement('canvas'));if(o.width<x1-x0)o.width=x1-x0;if(o.height<y1-y0)o.height=y1-y0;const q=o.getContext('2d');if(!q||!q.setTransform)return solid(g);
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.clearRect(0,0,x1-x0,y1-y0);q.setTransform(1,0,0,1,-x0,-y0);solid(q);g.globalAlpha=r.a;g.drawImage(o,0,0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);g.globalAlpha=1}
// who is behind a building, covered by it on the screen: [x, y, half width, half height, 0] as dtPeople gives them
const UBHL=[40,44];
function ubBehind(r,c){const L=[],F=r.F,H_=r._hb;if(!H_)return L;const add=(e,who,pl)=>{const w=dpWho(who),fy=e.y+w[0];if(e.x<H_[0]-20||e.x>H_[2]+20||fy<H_[1]-10||fy-w[1]>H_[3])return;if(F.in(e.x,e.y,4)||!ftFront(F.x0,F.y0,F.x1,F.y1,e.x,fy,c.x))return;const k=Math.max(1,w[1]/42);L.push([e.x,fy-w[1]*.5,UBHL[0]*k,UBHL[1]*k,pl])};
 for(const z of typeof zs!='undefined'?zs:[])if(z.hp>0)add(z,z,0);return L}
const ubInPoly=(P,x,y)=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],k=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(!k)continue;if(!s)s=Math.sign(k);else if(Math.sign(k)!=s)return false}return true};
// how strongly each building stands there: gone with a player near or inside (the engine's own rule), all roofs of a building together; a sealed one only thins when a player is behind it
const UBTAU=.11;
function ubFade(V){const c={x:cam.x+W/2,y:cam.y+H/2+(V.z?0:PVK)},Z=V.z||PVZ,pr=(x,y,h)=>{const s=1/(1-h/Z);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]},now=typeof performance!='undefined'?performance.now():0,dt=V._ut==null?9:Math.min(.1,Math.max(0,(now-V._ut)/1000));V._ut=now;const PLS=mode=='menu'||mode=='lobby'||!P?[]:PL.filter(p=>p&&!p.dead),hole=typeof dtOpen=='function',G={};
 for(const r of V.R){if(!ubUp(r))continue;const q=ubHull(r,pr);let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of q){a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}r._hb=[a,b,e,f];let t=r.a;if(+r.f.o.sealed)t=1;
  for(const p of PLS){const fy=p.y+CMFTY;if(p.x>a-14&&p.x<e+14&&fy>b&&fy-44<f&&!r.F.in(p.x,p.y,0)&&ftFront(r.F.x0,r.F.y0,r.F.x1,r.F.y1,p.x,fy,c.x)){let m=0;for(const y of[fy-6,fy-36])if(ubInPoly(q,p.x,y))m=1;if(m)t=Math.min(t,.24)}}
  if(!hole&&t>.5&&ubBehind(r,c).some(z=>ubInPoly(q,z[0],z[1])))t=.5;r._t=t;const g=r.f.o.grp;if(g)G[g]=Math.min(G[g]==null?1:G[g],t)}
 for(const r of V.R){if(!ubUp(r))continue;const t=r.f.o.grp?G[r.f.o.grp]:r._t;r._ea=r._ea==null||V.z?t:r._ea+(t-r._ea)*(1-Math.exp(-dt/UBTAU));if(Math.abs(r._ea-t)<.012)r._ea=t;r.a=r._ea}
 // from the back to the front, as the camera sees them; the pass in front of them all comes last
 V.R.sort((p,q)=>{if(p.ubf||q.ubf)return(p.ubf||0)-(q.ubf||0);const A=p.F,B=q.F;if(A.y1<=B.y0+6)return-1;if(B.y1<=A.y0+6)return 1;const da=Math.max(A.x0-c.x,c.x-A.x1,0),db=Math.max(B.x0-c.x,c.x-B.x1,0);return db-da||A.y1-B.y1})}
// what stands in front of an upper front and reaches up over it (a lamp, a pole, a tree of limbs, somebody at the foot of the wall low on the screen) is drawn again over it, there only
function ubFrontPass(g,r0,c,Z,sc,pr){const V=HS.PV;if(!V||V.z||!V.FS)return;const vh=ubVH();for(const r of V.R){if(!ubUp(r)||!(r.a>.04)||!r._hb)continue;const B=r._hb;if(B[2]<cam.x||B[0]>cam.x+W||B[3]<cam.y||B[1]>cam.y+vh)continue;const Q=ubHull(r,pr,96),F=r.F,O={P:[[F.x0,F.y0],[F.x1,F.y0],[F.x1,F.y1],[F.x0,F.y1]],x0:F.x0,y0:F.y0,x1:F.x1,y1:F.y1,ax:[]};let q0=1e9,q1=-1e9;for(const p of Q){q0=Math.min(q0,p[1]);q1=Math.max(q1,p[1])}
  const L=[];for(const t of V.TL||[]){if(t.B[0]>B[2]||t.B[2]<B[0]||t.B[1]>q1||t.B[3]<q0||dpRel(O,dpOut(t),c.x,c.y)<=0)continue;L.push(t)}
  const ZS=[];for(const z of typeof zs!='undefined'?zs:[]){if(!(z.hp>0)||z.x<B[0]-30||z.x>B[2]+30)continue;const w=dpWho(z),fy=z.y+w[0];if(fy-w[1]>q1||fy<q0||F.in(z.x,z.y,0)||ftFront(F.x0,F.y0,F.x1,F.y1,z.x,fy,c.x))continue;ZS.push(z)}
  if(!L.length&&!ZS.length)continue;g.save();try{g.beginPath();Q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();for(const t of L){g.save();try{t.no();t.dr()}catch(e){}finally{g.restore()}}if(g===X)for(const z of ZS)try{drawZ(z)}catch(e){}}finally{g.restore()}}}

// ================= 4. ground, streets and the freeway =================
// ---------- old paving (path kind oldpave, a closed shape): asphalt or setts laid long ago and let go, with no kerb of its own: tones that drift, patches, cracks with weeds in them ----------
const UBPV={asphalt:['#45474b','#3b3d42','#53555a','#5d5f63'],mouth:['#42454a','#3c3f44','#484b50','#4b4e53'],setts:['#5b534d','#4b4440','#6b625a','#756b62'],cinder:['#6f695f','#5f594f','#7d766b','#857e72']};
function ubPave(g,P,o){if(P.length<3)return;const k=po(o,'s','asphalt'),[A,D,L,E]=UBPV[k]||UBPV.asphalt,bb=cmPolyBB(P),w=bb.x1-bb.x0,h=bb.y1-bb.y0,ar=w*h,R=(i,j)=>cmR(o,i,j+140);
 pthClip(g,P,()=>{ubR_(g,A,bb.x0,bb.y0,w,h);if(k=='mouth'){for(let i=0;i<ar/60;i++)ubR_(g,i%2?'rgba(0,0,0,.14)':'rgba(255,255,255,.05)',bb.x0+R(i,1)*w,bb.y0+R(i,2)*h,2,2);return}
  // drifting tones, in blocks of 16 so it stays pixel art
  for(let y=Math.floor(bb.y0/16)*16;y<bb.y1;y+=16)for(let x=Math.floor(bb.x0/16)*16;x<bb.x1;x+=16){const n=.5*cmH(Math.floor(x/96),Math.floor(y/96),151)+.3*cmH(Math.floor(x/48),Math.floor(y/48),152)+.2*cmH(x/16,y/16,153);if(n<.36)ubR_(g,D,x,y,16,16);else if(n>.68)ubR_(g,L,x,y,16,16)}
  if(k=='setts')for(let y=Math.floor(bb.y0/9)*9,r=Math.floor(bb.y0/9);y<bb.y1;y+=9,r++)for(let x=Math.floor(bb.x0/14)*14-(r&1)*7;x<bb.x1;x+=14){const n=cmH(x,y,154);ubR_(g,n<.3?D:n>.8?E:n>.55?L:A,x+1,y+1,12,7);ubR_(g,'rgba(255,240,214,.08)',x+1,y+1,12,1);if(n>.93)ubR_(g,'#5f6a38',x-1,y,3,9);else if(n<.02)ubR_(g,'#2f2a28',x+1,y+1,12,7)}
  else for(let i=0;i<ar/90;i++)ubR_(g,i%3?'rgba(0,0,0,.13)':'rgba(255,244,226,.08)',bb.x0+R(i,3)*w,bb.y0+R(i,4)*h,2,k=='cinder'&&i%4==0?2:1);
  if(k=='cinder')for(let i=0;i<ar/420;i++)ubR_(g,['#8f887b','#4f4a44','#a39a8a'][i%3],bb.x0+R(i,5)*w,bb.y0+R(i,6)*h,3,2);
  if(k!='asphalt')return;
  // patches over patches, sunk a finger deep; cracks run right across, weeds along them
  for(let i=0;i<ar/15000;i++){const x=Math.round(bb.x0+R(i,7)*w),y=Math.round(bb.y0+R(i,8)*h),W_=Math.round(26+R(i,9)*70),H_=Math.round(16+R(i,10)*38);ubR_(g,'rgba(16,14,20,.42)',x-1,y-1,W_+2,H_+2);ubR_(g,R(i,11)<.5?D:L,x,y,W_,H_);ubR_(g,'rgba(255,244,226,.09)',x,y,W_,1)}
  for(let i=0;i<ar/9000;i++){let x=bb.x0+R(i,12)*w,y=bb.y0+R(i,13)*h,a=R(i,14)*6.283;g.strokeStyle='rgba(18,16,20,.62)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);const G=[];for(let j=0;j<9;j++){a+=(R(i*9+j,15)-.5)*1.1;x+=Math.cos(a)*11;y+=Math.sin(a)*11;g.lineTo(x,y);if(R(i*9+j,16)<.42)G.push([x,y])}g.stroke();for(const[u,v]of G){ubR_(g,'#5c6a34',u-1,v-3,2,4);ubR_(g,'#7d8442',u+1,v-2,1,3)}}});
 if(k=='mouth')return;
 // its edge crumbles into the ground
 let i=0;cmAlong(P.concat([P[0]]),7,(x,y)=>{i++;const u=R(i,17);if(u<.55)ubR_(g,u<.28?A:D,x-4+R(i,18)*4,y-3+R(i,19)*3,3+R(i,20)*6,3+R(i,21)*4);if(u>.72){ubR_(g,'#5f6b35',x,y-4,1,5);ubR_(g,'#7f8644',x+2,y-3,1,4);ubR_(g,'#6d6c38',x-2,y-2,1,3)}})}
cmAddPath({id:'oldpave',n:'Old paving (asphalt, setts, cinders)',cat:'shape',closed:1,sharp:1,def:{o:{s:'asphalt'}},opts:[['s','Surface',[['asphalt','Patched asphalt'],['setts','Stone setts'],['cinder','Cinders'],['mouth','Plain asphalt (a street\'s mouth)']]]],pri:-116,f:ubPave});
// a crosswalk at any angle: the points run across the street, the stripes along it, worn through where the wheels go
function ubZebra(g,P,o){const w=o.w||30;let i=0;cmAlong(P,15,(x,y,a)=>{i++;g.save();g.translate(x,y);g.rotate(a);for(let k=0;k<w;k+=3){const u=cmR(o,i*31+k,161),worn=.5+.5*Math.abs(((i*15)%52)/26-1);if(u<.24+worn*.18)continue;ubR_(g,'rgba(226,222,206,'+(.4+u*.3).toFixed(2)+')',-4,-w/2+k,8,3.2)}g.restore()},8)}
cmAddPath({id:'crosswalk',sharp:1,n:'Crosswalk (any angle)',cat:'line',w:30,wr:[16,60],pri:-20,f:ubZebra});

// ---------- the freeway (path kind viaduct: its middle line, any curve; w its width) ----------
// A concrete deck on pairs of columns. Its columns are pieces of the map like any other (solid, people sort against them); the deck hangs over everyone, drawn each frame: its top is a
// picture lying level (a level picture only grows, so one drawing does), its sides and barriers are long pictures laid round the curve. Whoever is under it shows through an opening
// (dtOpen, world/s3-downtown.js); without that module the deck thins. Options: h (its height), bent (px between the pairs of columns), skip ('700-900, …': no columns there: a street)
const UBV={h0:108,h1:124,h2:142,md:138,edge:7,col:15,at:.31},ubLn=(P,d)=>cmOffset(P,d),UBSW=62;   // underside, road, top of the parapets and of the median; the parapets' width; half a column; where the columns stand across; UBSW: the sound wall's height
const ubVk=o=>JSON.stringify([o.x,o.y,o.w,o.pts,o.o]);
function ubCols(P,o){const st=cl(+po(o,'bent',210)||210,120,600),L=cmPolyLen(P),out=[],sk=String(po(o,'skip','')).split(',').map(q=>q.split('-').map(Number)).filter(q=>q.length==2);let s=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=Math.ceil((s-st*.5)/st);st*.5+k*st<s+l;k++){const q=st*.5+k*st;if(q<s||q>L-20||sk.some(z=>q>z[0]&&q<z[1]))continue;const t=(q-s)/l,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],w=(o.w||216)*UBV.at;out.push({s:q,x,y,a:Math.atan2(b[1]-a[1],b[0]-a[0]),C:[[x+n[0]*w,y+n[1]*w],[x-n[0]*w,y-n[1]*w]]})}s+=l}return out}
const UBGRF=[['EAT THE RICH','#c8402e'],['MILL RATS','#e4dfd2'],['WE ARE STILL HERE','#e4dfd2'],['KAOS','#3a7fb8'],['NO WAY OUT','#c8402e'],['ZTK','#5aa06a']];
function ubColumn(x,y,a,i){const K=pvpKit({x,y,a},0),r=UBV.col,f=j=>ubTx('col|'+((i+j)%6),r*2,UBV.h0,(q,w,h)=>{ubConc(q,0,0,w,h,'#9a958a',i+j,0);for(let k=0;k<26;k++)ubR_(q,'rgba(44,34,28,'+(.05+ubN(k,i+j,4)*.12).toFixed(2)+')',ubN(k,i+j,5)*w,h-ubN(k,i+j,6)*34,6,7);if((i+j)%3!=1){const[t,c]=UBGRF[(i+j)%6],W_=t.split(' ');q.globalAlpha=.8;W_.forEach((z,m)=>kpText(q,z,w/2,h-42+m*10-W_.length*3,w-4,11,c,'Impact, Arial Black, sans-serif'));q.globalAlpha=1}ubR_(q,'#7d776b',0,h-6,w,6)});
 K.box(-r-4,r+4,-r-4,r+4,0,5,'#8d877b','#6c675d').layer();whBox(K,-r,r,-r,r,5,UBV.h0,'#8d877b','#7d786d',{pt:f(0),nt:f(1),s0:f(2),s1:f(3)});return K.done(UBV.h0)}
// its pictures, made once: the road from above in map px, both sides and the inside of the barriers as strips px along × height
function ubViaPics(o){const P=cmPathSm(o),w=o.w||216,bb=cmPolyBB(P),x0=Math.floor(bb.x0-w/2-4),y0=Math.floor(bb.y0-w/2-4),W_=Math.ceil(bb.x1+w/2+4)-x0,H_=Math.ceil(bb.y1+w/2+4)-y0,L=Math.ceil(cmPolyLen(P)),R=(i,j)=>cmR(o,i,j+170),e=w/2-UBV.edge,top=ubMk(W_,H_),g=top.getContext('2d');g.translate(-x0,-y0);
 cmLine(g,P,w-2,'#46484d','butt');let i=0;cmAlong(P,5,(x,y,a)=>{i++;for(let k=0;k<3;k++){const u=(R(i,k)-.5)*(w-18);ubR_(g,k?'rgba(0,0,0,.13)':'rgba(255,255,255,.06)',x-Math.sin(a)*u,y+Math.cos(a)*u,2,2)}});
 for(const v of[-e*.74,-e*.28,e*.28,e*.74])for(const d of[-9,9])cmLine(g,ubLn(P,v+d),5,'rgba(0,0,0,.10)','butt');
 for(const v of[-1,1]){cmLine(g,ubLn(P,v*(e-6)),2.4,'rgba(226,222,208,.62)','butt');cmLine(g,ubLn(P,v*12),2.4,'rgba(212,168,58,.62)','butt');cmDash(g,ubLn(P,v*(e*.5+3)),2.4,'rgba(226,222,208,.6)',26,34)}
 i=0;cmAlong(P,64,(x,y,a)=>{i++;if(i%3==0){g.save();g.translate(x,y);g.rotate(a);ubR_(g,'#28292e',-2.4,-e,4.8,e*2);ubR_(g,'#74767c',-1,-e,1.4,e*2);g.restore()}const u=(R(i,9)-.5)*w*.8;g.save();g.translate(x-Math.sin(a)*u,y+Math.cos(a)*u);g.rotate(a);const k=R(i,10);if(k<.45){ubR_(g,'rgba(20,18,24,.34)',-20-k*20,-9,46,18);ubR_(g,'#3c3e43',-19-k*20,-8,44,16)}else if(k<.7){g.fillStyle='rgba(12,10,14,.4)';g.beginPath();g.ellipse(0,0,16,6,0,0,7);g.fill()}else for(let j=0;j<7;j++)ubR_(g,['#6b7036','#8a5a2e','#a8a08a'][j%3],(R(i,j+11)-.5)*50,(R(i,j+21)-.5)*14,3,2);g.restore()});
 // grit and weeds along the barriers
 for(const v of[-1,1]){i=0;cmAlong(ubLn(P,v*(e-3)),6,(x,y)=>{i++;if(R(i,30+v)<.5)ubR_(g,R(i,33+v)<.4?'#5f6b35':'#6a6358',x-1,y-1,2+R(i,36)*2,2)})}
 const strip=(key,h,fn)=>{const c=ubMk(L,h);fn(c.getContext('2d'),L,h);return c},side=v=>strip('s'+v,UBV.h2-UBV.h0,(q,l,h)=>{ubConc(q,0,0,l,h,'#a19c90',v+9,0);const dk=UBV.h1-UBV.h0;ubR_(q,'rgba(26,20,26,.28)',0,h-dk,l,dk);ubR_(q,'rgba(20,16,20,.6)',0,h-dk-1.4,l,1.8);ubR_(q,'#bdb8aa',0,0,l,2.4);ubR_(q,'rgba(18,14,18,.5)',0,h-2,l,2);
   for(let x=0;x<l;x+=46){ubR_(q,'rgba(20,16,20,.45)',x,0,1.4,h-dk)}for(let x=0,j=0;x<l;x+=23,j++){if(ubN(j,v,71)<.5)continue;const z=8+ubN(j,v,72)*24;for(let y=0;y<z;y+=4)ubR_(q,'rgba(40,30,26,'+(.24*(1-y/z)).toFixed(3)+')',x+ubN(j,v,73)*14,2+y,2+ubN(j,v,74)*4,4)}
   for(let x=70,j=0;x<l-90;x+=150+ubN(j,v,75)*170,j++){const[t,c]=UBGRF[Math.floor(ubN(j,v,76)*6)];q.globalAlpha=.85;kpText(q,t,x+1,h*.42+1,130,15,'rgba(14,10,18,.55)','Impact, Arial Black, sans-serif');kpText(q,t,x,h*.42,130,15,c,'Impact, Arial Black, sans-serif');q.globalAlpha=1}}),
  inn=strip('i',UBV.h2-UBV.h1,(q,l,h)=>{ubConc(q,0,0,l,h,'#8f8a7f',21,0);for(let x=0;x<l;x+=46)ubR_(q,'rgba(20,16,20,.4)',x,0,1.4,h);ubR_(q,'rgba(30,24,26,.4)',0,h-4,l,4)});
 return{P,L,w,e,top,x0,y0,W_,H_,s1:side(1),s0:side(0),inn}}
// a strip picture laid along a line of the deck from height a to b (its picture's px run along the middle line, S: where each point of the line is along it)
function ubAlong(g,T,Q,S,ha,hb,pr,vis,k){const h=T.height;for(let i=1;i<Q.length;i++){const p=Q[i-1],q=Q[i];if(!vis(p,q))continue;const A=pr(p[0],p[1],hb),B=pr(q[0],q[1],hb),C=pr(p[0],p[1],ha),sw=S[i]-S[i-1];if(sw<.5)continue;g.save();g.transform((B[0]-A[0])/sw,(B[1]-A[1])/sw,(C[0]-A[0])/h,(C[1]-A[1])/h,A[0],A[1]);g.drawImage(T,S[i-1],0,Math.min(sw+.8,T.width-S[i-1]),h,0,-.2,Math.min(sw+.8,T.width-S[i-1]),h+.4);g.restore();if(k!=null){const D=pr(q[0],q[1],ha);g.fillStyle=k(p,q);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(D[0],D[1]);g.lineTo(C[0],C[1]);g.fill()}}}
// the wrecks up there: the shared cars' models at the deck's height, each kept as a picture until the view has moved on a little
const UBVC=[['sedan',.07,-.5,4,'#7a6a5a'],['suv',.115,-.24,-9,'#5a6a7a'],['van',.2,.26,184,'#a89c88'],['sedan',.255,.5,171,'#7a2a22'],['hatch',.31,-.5,2,'#8a8f96'],['pickup',.395,-.26,28,'#5a5140'],['sedan',.45,.26,182,'#3f4a5a'],['van',.52,-.5,-3,'#8a5f3a'],['sedan',.6,.5,196,'#c0b49a'],['suv',.655,-.26,6,'#4a5a48'],['hatch',.72,.26,178,'#7a2a22'],['sedan',.8,-.5,-14,'#6a7078']];
function ubVia(o){const A=ubViaPics(o),n=Math.max(4,Math.round(A.L/26)),mid=[],S=[];{let run=0,j=0;const P=A.P,at=s=>{let r=0;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(r+l>=s||i==P.length-1){const t=l?(s-r)/l:0;return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]}r+=l}};void run;void j;for(let i=0;i<=n;i++){const s=A.L*i/n;S.push(Math.min(s,A.L));mid.push(at(s))}}
 const of=v=>ubLn(mid,v),V={o,A,S,mid,h:0,L1:of(A.w/2),L0:of(-A.w/2),I1:of(A.e),I0:of(-A.e),M1:of(6),M0:of(-6),col:ubCols(A.P,o),cars:[]};
 for(const[k,u,v,r,c]of UBVC){const i=Math.min(n-1,Math.floor(u*n)),p=mid[i],q=mid[i+1],a=Math.atan2(q[1]-p[1],q[0]-p[0]),x=p[0]-Math.sin(a)*v*A.e,y=p[1]+Math.cos(a)*v*A.e,z=cmVeh({veh:k,x,y,r:a*180/Math.PI+r,c,rust:1,dmg:1});let M=null;try{M=z&&(typeof PVVK[k]=='function'?PVVK[k](z):pvvCar(z))}catch(e){}if(M)V.cars.push({x,y,M,p:null})}
 return V}
function ubViaDraw(V,g,c,Z,pr,PE){const A=V.A,vh=ubVH(),X0=cam.x-30,Y0=cam.y-30,X1=cam.x+W+30,Y1=cam.y+vh+30,on=(p,q)=>{const a=pr(p[0],p[1],UBV.h1),b=pr(q[0],q[1],UBV.h1);return Math.max(a[0],b[0])>X0-60&&Math.min(a[0],b[0])<X1+60&&Math.max(a[1],b[1])>Y0-60&&Math.min(a[1],b[1])<Y1+90};
 let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const L of[V.L0,V.L1])for(let i=1;i<L.length;i++)if(on(L[i-1],L[i]))for(const h of[UBV.h0,UBV.h2])for(const p of[L[i-1],L[i]]){const q=pr(p[0],p[1],h);a=Math.min(a,q[0]);b=Math.min(b,q[1]);e=Math.max(e,q[0]);f=Math.max(f,q[1])}if(e<X0||a>X1||f<Y0||b>Y1)return;
 const band=(q,L1,L0,h,col)=>{q.fillStyle=col;q.beginPath();let k=0;for(const p of L1){const z=pr(p[0],p[1],h);k++?q.lineTo(z[0],z[1]):q.moveTo(z[0],z[1])}for(let i=L0.length-1;i>=0;i--){const z=pr(L0[i][0],L0[i][1],h);q.lineTo(z[0],z[1])}q.closePath();q.fill()},
  face=d=>(p,q)=>{if(!on(p,q))return false;const nx=-(q[1]-p[1])*d,ny=(q[0]-p[0])*d;return(c.x-p[0])*nx+(c.y-p[1])*ny>0},lit=d=>(p,q)=>{const nx=-(q[1]-p[1])*d,ny=(q[0]-p[0])*d,l=Math.hypot(nx,ny)||1;return'rgba(18,12,30,'+Math.max(0,1-pvLit(nx/l,ny/l)).toFixed(2)+')'},
  s1=1/(1-UBV.h1/Z),solid=q=>{q.imageSmoothingEnabled=true;
   // the beams under it, from column to column
   for(const B of V.col){const p=B.C[0],r=B.C[1],u=[(p[0]-r[0])*.24,(p[1]-r[1])*.24],P=[p[0]+u[0],p[1]+u[1]],R=[r[0]-u[0],r[1]-u[1]];if(!on(P,R))continue;const z=[pr(P[0],P[1],96),pr(R[0],R[1],96),pr(R[0],R[1],UBV.h0+1),pr(P[0],P[1],UBV.h0+1)];q.fillStyle='#77726a';q.beginPath();z.forEach((m,i)=>i?q.lineTo(...m):q.moveTo(...m));q.fill()}
   ubAlong(q,A.s1,V.L1,V.S,UBV.h0,UBV.h2,pr,face(1),lit(1));ubAlong(q,A.s0,V.L0,V.S,UBV.h0,UBV.h2,pr,face(-1),lit(-1));
   // the road: the part of its picture that is on the screen
   const wx=x=>c.x+(x-c.x)/s1,wy=y=>c.y+(y-c.y)/s1,u0=Math.max(0,Math.floor(wx(X0)-A.x0)),v0=Math.max(0,Math.floor(wy(Y0)-A.y0)),u1=Math.min(A.W_,Math.ceil(wx(X1)-A.x0)),v1=Math.min(A.H_,Math.ceil(wy(Y1)-A.y0));if(u1>u0&&v1>v0)q.drawImage(A.top,u0,v0,u1-u0,v1-v0,c.x+(A.x0+u0-c.x)*s1,c.y+(A.y0+v0-c.y)*s1,(u1-u0)*s1,(v1-v0)*s1);
   // the far barrier's inside, the median, the wrecks, the near barrier's top
   ubAlong(q,A.inn,V.I0,V.S,UBV.h1,UBV.h2,pr,face(1),lit(1));ubAlong(q,A.inn,V.I1,V.S,UBV.h1,UBV.h2,pr,face(-1),lit(-1));ubAlong(q,A.inn,V.M1,V.S,UBV.h1,UBV.md,pr,face(1),lit(1));ubAlong(q,A.inn,V.M0,V.S,UBV.h1,UBV.md,pr,face(-1),lit(-1));band(q,V.M1,V.M0,UBV.md,'#b3aea1');
   for(const m of V.cars.slice().sort((p,r)=>p.y-r.y)){const z=pr(m.x,m.y,UBV.h1);if(z[0]<X0-120||z[0]>X1+120||z[1]<Y0-120||z[1]>Y1+120)continue;let S_=m.p;if(!S_||Math.hypot(c.x-S_.cx,c.y-S_.cy)>22){S_=m.p=m.p||{cv:ubMk(300,260)};S_.cx=c.x;S_.cy=c.y;const t=S_.cv.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,300,260);t.setTransform(1,0,0,1,150-z[0],150-z[1]);t.imageSmoothingEnabled=false;try{m.M.draw(t,c,Z-UBV.h1,(x,y,h)=>pr(x,y,h+UBV.h1))}catch(e){}}q.drawImage(S_.cv,Math.round(z[0]-150),Math.round(z[1]-150))}
   band(q,V.L0,V.I0,UBV.h2,'#bdb8aa');band(q,V.L1,V.I1,UBV.h2,'#c4bfb1')},
  bones=q=>{for(const[L,h]of[[V.L1,UBV.h2],[V.L0,UBV.h2],[V.L1,UBV.h0],[V.M1,UBV.md]]){q.strokeStyle=h==UBV.h0?'rgba(40,34,38,.7)':'rgba(214,206,190,.75)';q.lineWidth=h==UBV.md?1.4:2.2;q.beginPath();L.forEach((p,i)=>{const z=pr(p[0],p[1],h);i?q.lineTo(z[0],z[1]):q.moveTo(z[0],z[1])});q.stroke()}},ga=g.globalAlpha;
 if(typeof dtOpen=='function'&&PE)dtOpen(g,[a-40,b-40,e+40,f+20],PE,solid,bones);else{let t=1;if(!(HS.PV&&HS.PV.z)&&mode!='menu')for(const p of PL)if(p&&!p.dead)for(let i=1;i<V.mid.length;i++){const z=pr(V.mid[i][0],V.mid[i][1],UBV.h1);if(Math.hypot(z[0]-p.x,z[1]-p.y)<A.w*.66)t=.3}V.al=V.al==null?t:V.al+(t-V.al)*.14;g.globalAlpha=ga*V.al;solid(g);g.globalAlpha=ga}}
// on the ground: the dry strip under it is dark, its shadow lies to the east; the columns go among the other pieces. On a flat map the road itself is drawn
function ubViaduct(g,P,o){const w=o.w||216,pv=typeof PVMD!='undefined'&&PVMD&&PVMD.pv;if(!pv){cmLine(g,P,w+4,'#77736a','butt');cmLine(g,P,w-12,'#46484d','butt');cmLine(g,P,10,'#a8a396','butt');for(const v of[-1,1])cmDash(g,cmOffset(P,v*w*.25),2.4,'rgba(226,222,208,.7)',26,34);return}
 const sh=[PVSK[0]*UBV.h1,PVSK[1]*UBV.h1],Q=P.map(p=>[p[0]+sh[0],p[1]+sh[1]]);for(const[L,k,a]of[[Q,1,.16],[Q,.94,.16],[P,.9,.1],[P,.7,.1],[P,.46,.08]])cmLine(g,L,w*k,'rgba(16,10,26,'+a+')','butt');
 let i=0;for(const v of[-1,1])cmAlong(cmOffset(P,v*w*.5),9,(x,y)=>{i++;ubR_(g,'rgba(30,24,28,'+(.05+cmR(o,i,181)*.12).toFixed(2)+')',x-4,y-3,7,5)});
 const V=ubCols(P,o);V.forEach((b,j)=>b.C.forEach((p,k)=>{try{const M=ubColumn(p[0],p[1],b.a,j*2+k);M.shadow=()=>{g.save();g.translate(p[0],p[1]);g.rotate(b.a);ubR_(g,'rgba(12,8,20,.34)',-UBV.col-7,-UBV.col-6,UBV.col*2+16,UBV.col*2+14);g.restore()};pvpQueue(g,M)}catch(e){}}))}
cmAddPath({id:'viaduct',n:'Freeway on columns (over people)',cat:'road',w:216,wr:[120,360],fl:1,def:{o:{bent:210,skip:''}},opts:[['bent','Columns every',[120,600]]],pri:-19,f:ubViaduct,coll(P,o,out){for(const b of ubCols(P,o))for(const[x,y]of b.C){const r=(UBV.col+3)*(1+.38*Math.abs(Math.sin(2*b.a)));out.push([x-r,y-r,r*2,r*2,1])}}});
// the shade under it lies over people too
function ubViaShade(V,g){const A=V.A;g.save();g.strokeStyle='rgba(14,9,24,.24)';g.lineWidth=A.w*.94;g.lineJoin='round';g.beginPath();V.mid.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()}
{const d0=pvDraw;pvDraw=function(){const V=ubIs()&&HS.PV;if(V&&V.UV&&X&&X.save&&!V.z)for(const q of V.UV)try{ubViaShade(q,X)}catch(e){}d0()};
 const o0=pvOverDraw;pvOverDraw=function(V,g,c,Z,pr,v0,v1,v2,v3){o0(V,g,c,Z,pr,v0,v1,v2,v3);if(V.UV&&V.UV.length){const PE=typeof dtPeople=='function'?dtPeople(v0,v1,v2,v3):null;for(const q of V.UV)try{ubViaDraw(q,g,c,Z,pr,PE)}catch(e){}}}}

// ================= the view of this map, put together =================
function ubView(V,d){ubSides(V,d);const wh=new Map();for(const r of V.R){if(!ubUp(r))continue;r.dr=ubUpDraw;r.UT=[];r.AT=ubAttach(r);const o=r.f.o;for(const f of r.RT||[]){const k=f.o&&f.o.k;try{r.UT.push(UBTOP[k]?UBTOP[k](f.x+f.w/2,f.y+f.h/2,r.he,o):pvFlatModel({box:r.box,f:r.f,he:r.he,RT:[f],ph:r.ph}))}catch(e){}}r.UT.sort((a,b)=>a.bb[3]-b.bb[3]);if(o.up=='garages')wh.set(r,r.he)}
 for(const w of V.W)if(w.rf&&wh.has(w.rf)&&w.s=='sealed')w.H=wh.get(w.rf);else if(w.s=='soundwall')w.H=UBSW;
 for(const f of V.FD||[])if(f.bar)f.r=null;
 V.UV=(d.paths||[]).filter(p=>p.p=='viaduct').map(ubVia);
 ubSidesUp(V);
 V.R.push({ubf:1,nv:false,a:1,bb:[-1e9,-1e9,1e9,1e9],op:true,faces:[],E:[],HP:[],f:{o:{}},he:0,ph:0,box:[0,0,0,0],F:{x0:0,y0:0,x1:0,y1:0,RS:[],C:null,in:()=>false,d:()=>1e9},dr:ubFrontPass})}
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&d.id==UBID)try{ubView(V,d)}catch(e){if(typeof console!='undefined')console.error('ubView',e)}return V}
 const f0=pvFade;pvFade=function(V){f0(V);if(ubIs())try{ubFade(V)}catch(e){}}
 // walls inside fade by how near the player is, and the rooms of one building count as one (its roofs are several boxes)
 PVWNEAR.add(UBID);const n0=pvNearAl;pvNearAl=function(w,me,hr){if(ubIs()&&w.rf&&hr&&w.rf!==hr&&w.rf.f&&hr.f&&w.rf.f.o&&hr.f.o&&hr.f.o.grp&&w.rf.f.o.grp===hr.f.o.grp)return n0(w,me,w.rf);return n0(w,me,hr)}}
