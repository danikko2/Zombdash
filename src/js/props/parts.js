//# props/parts.js — props built from parts (Prop Studio's BUILD FROM PARTS): boxes, cylinders, table tops, legs, open shelves, containers,
//# panels and cushions, each in a material (wood, metal, plastic, fabric, stone, glass…) and colour, drawn as pixel art the way the game's
//# own props are (a lit top seen from above, a front below it, the shades of pcK). ppRender turns a list of parts into pixels; the prop keeps
//# its parts so the Studio can change them later (docs/prop-format.md). No canvas is needed: it also runs in tests and tools/gen scripts.
// A part: {t: type, x: across from the middle, y: how far back, z: how high it's raised, w width, d depth (its top's rows), h height (its
// front's rows), m material, c colour (optional: the material's own), n count (legs, shelves, drawers, cushions, hoops), s style}
const PPMAT={wood:['Wood','#9a6238','grain'],darkwood:['Dark wood','#5e3a20','grain'],pine:['Pale wood','#c89858','grain'],metal:['Metal','#8a9098','brushed'],
 steel:['Dark steel','#5a606a','brushed'],paint:['Painted metal','#3a6ab0','plain'],plastic:['Plastic','#d8d0c0','gloss'],fabric:['Fabric','#6a4a8a','weave'],
 leather:['Leather','#7a3a22','gloss'],stone:['Stone','#8a8478','speckle'],concrete:['Concrete','#9a9890','speckle'],glass:['Glass','#a8d8f0','glass'],
 card:['Cardboard','#c8a878','card'],rubber:['Rubber','#2a2a30','plain'],brick:['Brick','#9a4a32','brick']};
const PPTYPE={box:'Box',cyl:'Cylinder (barrel, pot, post)',top:'Table top',legs:'Legs',shelf:'Open shelves',crate:'Container (crate, chest, cabinet)',panel:'Panel (board, screen, back)',cushion:'Cushion (seat, bed)'};
const PPSTY={shelf:[['books','Books'],['boxes','Boxes'],['jars','Jars'],['none','Empty']],crate:[['planks','Planks'],['ribs','Ribs'],['drawers','Drawers'],['doors','Doors'],['lid','Lid']],
 cyl:[['plain','Plain'],['hoops','Hoops'],['rim','Rim']],panel:[['plain','Plain'],['frame','Frame'],['slats','Slats']]};
const PPLIM={N:24,W:200,D:120,H:160,XY:200};
// a part checked: known type and material, numbers in range (prVal uses this for a prop's "parts")
function ppVal(p){if(!p||typeof p!='object'||!PPTYPE[p.t])return null;const n=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):d};
 const q={t:p.t,x:n(p.x,-PPLIM.XY,PPLIM.XY,0),y:n(p.y,0,PPLIM.XY,0),z:n(p.z,0,PPLIM.H,0),w:n(p.w,1,PPLIM.W,16),d:n(p.d,0,PPLIM.D,6),h:n(p.h,0,PPLIM.H,10),m:PPMAT[p.m]?p.m:'wood'};
 if(/^#[0-9a-f]{6}$/i.test(p.c))q.c=String(p.c).toLowerCase();if(p.n!=null)q.n=n(p.n,1,12,2);const S=PPSTY[q.t];if(S&&S.some(s=>s[0]==p.s))q.s=p.s;return q}
// shades of a colour: b itself, l/ll lighter, d/dd/x darker (the game's colourable props use the same: pcK, maps/props/home-props.js)
function ppK(h){if(typeof pcK=='function')return pcK(h);const n=parseInt(h.slice(1),16),c=[(n>>16)&255,(n>>8)&255,n&255],f=k=>'#'+c.map(v=>Math.round(k<1?v*k:v+(255-v)*Math.min(1,(k-1)*1.4)).toString(16).padStart(2,'0')).join('');
 return{b:h,l:f(1.1),ll:f(1.24),d:f(.8),dd:f(.64),x:f(.46)}}
function ppHash(a,b,c){let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296}
// the pixel buffer
function ppBuf(w,h){return{w,h,d:new Uint8ClampedArray(w*h*4)}}
function ppPut(B,x,y,col,a){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=B.w||y>=B.h||!col)return;const n=parseInt(col.slice(1,7),16),k=(y*B.w+x)*4,r=n>>16&255,g=n>>8&255,b=n&255;
 if(a!=null&&a<1){const o=B.d[k+3]/255,t=a+o*(1-a);B.d[k]=(r*a+B.d[k]*o*(1-a))/(t||1);B.d[k+1]=(g*a+B.d[k+1]*o*(1-a))/(t||1);B.d[k+2]=(b*a+B.d[k+2]*o*(1-a))/(t||1);B.d[k+3]=t*255}
 else{B.d[k]=r;B.d[k+1]=g;B.d[k+2]=b;B.d[k+3]=255}}
// one face's pixel: the material's look at (u, v) on a face u0 wide, v0 tall; f: 'top' or 'front'; returns a shade name of ppK
function ppTex(tx,f,u,v,u0,v0,sd){const top=f=='top';
 switch(tx){
  case'grain':{const w=Math.round(Math.sin(u*.35+sd*7)*.8+Math.sin(u*.11+sd)*.6);return(v+w+sd*3|0)%(top?3:4)==0&&ppHash(u>>2,v,sd)>.25?(top?'b':'d'):null}
  case'brushed':return u%3==0?(top?'ll':'l'):u%3==2&&ppHash(u,v>>1,sd)>.6?(top?'b':'d'):null;
  case'weave':return(u+v)%2==0?(top?'b':'d'):null;
  case'speckle':{const r=ppHash(u,v,sd);return r<.12?(top?'b':'d'):r>.92?(top?'ll':'l'):null}
  case'gloss':return top?(u-v>u0*.45&&u-v<u0*.45+3?'ll':null):(v==1&&u>1&&u<u0-2?'l':null);
  case'card':return top?(Math.abs(v-(v0>>1))<1?'ll':null):(ppHash(u,v,sd)<.06?'d':null);
  case'brick':{const row=v>>2,off=row%2?3:0;return v%4==3||(u+off)%7==6?(top?'d':'dd'):null}
  case'glass':return((u-v)%11+11)%11<2?'ll':null}
 return null}
// a face: rows y0..y0+h, columns x0..x0+w; keep(u, v) leaves pixels out (round corners); edge: the shade of its last row
function ppFace(B,x0,y0,w,h,K,M,f,sd,keep,edge){const base=f=='top'?'l':'b',al=M[2]=='glass'?.6:null;
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){if(keep&&!keep(u,v))continue;let s=ppTex(M[2],f,u,v,w,h,sd)||base;if(edge&&v==h-1)s=edge;if(f=='front'&&u==w-1&&w>3)s=s=='b'?'d':s;if(f=='front'&&u==0&&w>3&&s=='b')s='l';ppPut(B,x0+u,y0+v,K[s],al)}}
// the parts, back ones first, drawn into a buffer w×h whose bottom middle is the prop's feet
function ppDraw(B,parts){const cx=B.w/2,base=B.h,L=parts.map((p,i)=>[p,i]).sort((a,b)=>b[0].y-a[0].y||a[0].z-b[0].z||a[1]-b[1]);
 for(const[p,i]of L){const M=PPMAT[p.m]||PPMAT.wood,K=ppK(p.c||M[1]),sd=i+1,x0=Math.round(cx+p.x-p.w/2),fy=base-p.y-p.z,ft=fy-p.h,tt=ft-p.d,W_=p.w,n=p.n||0;
  switch(p.t){
   case'box':case'top':ppFace(B,x0,tt,W_,p.d,K,M,'top',sd,null,'ll');ppFace(B,x0,ft,W_,p.h,K,M,'front',sd,null,'dd');break;
   case'cyl':{const rx=W_/2,ry=Math.max(1,p.d/2),ccx=x0+rx;   // a body with rounded bottom corners, shaded across, its top an oval
    for(let v=0;v<p.h+ry;v++)for(let u=0;u<W_;u++){const dx=(u+.5-rx)/rx;if(v>=p.h){const dy=(v-p.h+.5)/ry;if(dx*dx+dy*dy>1)continue}if(v<ry&&((u+.5-rx)/rx)**2+((v+.5-ry)/ry)**2<=1)continue;
     const sh=dx<-.55?'l':dx>.7?'d':dx>.35?'b':'b',hp=p.s=='hoops'&&n?(Math.round((v+1)*(n+1)/Math.max(1,p.h))!=Math.round(v*(n+1)/Math.max(1,p.h))&&v>1&&v<p.h-1):false;
     ppPut(B,x0+u,ft-ry+v+ry,K[hp?'dd':(ppTex(M[2],'front',u,v,W_,p.h,sd)&&sh=='b'?'d':sh)],M[2]=='glass'?.6:null)}
    for(let v=0;v<p.d;v++)for(let u=0;u<W_;u++){const e=((u+.5-rx)/rx)**2+((v+.5-ry)/ry)**2;if(e>1)continue;ppPut(B,x0+u,ft-ry+v,K[e>.6&&p.s!='plain'?'ll':v<ry*.6?'ll':'l'],M[2]=='glass'?.6:null)}
    if(p.s=='rim')for(let u=0;u<W_;u++){const dx=(u+.5-rx)/rx,v=Math.round(ry+ry*Math.sqrt(Math.max(0,1-dx*dx)))-1;ppPut(B,x0+u,ft-ry+v,K.dd)}break}
   case'legs':{const t=Math.max(1,Math.min(4,n>4?2:2)),back=p.d>0;   // the back pair (further up, darker), then the front pair
    for(const[xx,yy,s]of[[0,-p.d,'dd'],[W_-t,-p.d,'dd'],[0,0,'d'],[W_-t,0,'b']].slice(back?0:2).slice(0,(n||4)>=4||!back?4:2))
     for(let v=0;v<p.h;v++)for(let u=0;u<t;u++)ppPut(B,x0+xx+u,fy+yy-p.h+v,K[u==0&&s!='dd'?'l':s]);break}
   case'shelf':{ppFace(B,x0,tt,W_,p.d,K,M,'top',sd,null,'ll');for(let v=0;v<p.h;v++)for(let u=0;u<W_;u++)ppPut(B,x0+u,ft+v,K[u<2?'l':u>=W_-2?'d':v>=p.h-2?'dd':'x']);
    const k=Math.max(1,n||3),gap=(p.h-2)/k;
    for(let s=1;s<=k;s++){const y=Math.round(ft+s*gap);for(let u=2;u<W_-2;u++){ppPut(B,x0+u,y,K.l);ppPut(B,x0+u,y+1,K.dd)}
     if(p.s!='none'){let u=3;const top=Math.round(ft+(s-1)*gap)+2,hh=Math.max(2,y-top);while(u<W_-3){const r=ppHash(u,s,sd),bw=p.s=='boxes'?4+(r*4|0):p.s=='jars'?3:2+(r*2|0);if(u+bw>W_-2)break;
      if(r>.82){u+=2;continue}const C=['#3a6ab0','#c0392b','#d8b030','#3f8a4a','#7a4a9a','#d87a2a','#e6e0cc','#2e8a8a'][(r*8|0)%8],bh=p.s=='boxes'?Math.max(2,hh-1-(r*3|0)):p.s=='jars'?Math.max(2,hh-2):Math.max(2,hh-(r*3|0)),KK=ppK(p.s=='boxes'?'#c8a878':C);
      for(let v=0;v<bh;v++)for(let q=0;q<bw;q++)ppPut(B,x0+u+q,y-bh+v,KK[q==0?'l':q==bw-1?'d':p.s=='jars'&&v==0?'ll':'b'],p.s=='jars'?.85:null);u+=bw+(p.s=='jars'?1:0)}}}break}
   case'crate':{ppFace(B,x0,tt,W_,p.d,K,M,'top',sd,null,p.s=='lid'?'dd':'ll');if(p.s=='lid')for(let u=0;u<W_;u++){ppPut(B,x0+u,tt,K.ll);}
    ppFace(B,x0,ft,W_,p.h,K,M,'front',sd,null,'dd');const k=Math.max(1,n||2);
    if(p.s=='planks'||!p.s){for(let v=4;v<p.h-1;v+=4)for(let u=0;u<W_;u++)ppPut(B,x0+u,ft+v,K.d);for(let v=0;v<p.h;v++){ppPut(B,x0+1,ft+v,K.d);ppPut(B,x0+W_-2,ft+v,K.d)}}
    else if(p.s=='ribs'){for(let u=3;u<W_-2;u+=4)for(let v=1;v<p.h-1;v++)ppPut(B,x0+u,ft+v,K.l)}
    else if(p.s=='drawers'){const gh=p.h/k;for(let s=1;s<k;s++){const y=Math.round(ft+s*gh);for(let u=1;u<W_-1;u++)ppPut(B,x0+u,y,K.dd)}for(let s=0;s<k;s++){const y=Math.round(ft+s*gh+gh/2);for(let u=-2;u<=2;u++)ppPut(B,x0+W_/2+u,y,K.x)}}
    else if(p.s=='doors'){const m=Math.round(x0+W_/2);for(let v=1;v<p.h-1;v++)ppPut(B,m,ft+v,K.dd);for(const hx of[m-2,m+2])for(let v=0;v<3;v++)ppPut(B,hx,ft+Math.round(p.h/2)-1+v,K.x)}break}
   case'panel':{ppFace(B,x0,tt,W_,p.d,K,M,'top',sd,null,'ll');ppFace(B,x0,ft,W_,p.h,K,M,'front',sd,null,'dd');
    if(p.s=='frame')for(let v=0;v<p.h;v++)for(let u=0;u<W_;u++){if(u==1||u==W_-2||v==1||v==p.h-2)ppPut(B,x0+u,ft+v,K.dd)}
    if(p.s=='slats')for(let v=2;v<p.h;v+=3)for(let u=0;u<W_;u++)ppPut(B,x0+u,ft+v,K.d);break}
   case'cushion':{const r=Math.min(3,Math.floor(Math.min(W_,p.d+p.h)/4)),k=Math.max(1,n||1),cw=W_/k;   // rounded seats, side by side
    for(let s=0;s<k;s++){const a=Math.round(x0+s*cw),b=Math.round(x0+(s+1)*cw),w2=b-a,rd=(u,v,hh,top)=>{const cu=Math.min(u,w2-1-u),cv=top?v:hh-1-v;return!(cu<r&&cv<r&&(r-cu-.5)**2+(r-cv-.5)**2>r*r)};
     ppFace(B,a,tt,w2,p.d,K,M,'top',sd+s,(u,v)=>rd(u,v,p.d,1),'ll');ppFace(B,a,ft,w2,p.h,K,M,'front',sd+s,(u,v)=>rd(u,v,p.h,0),'dd');
     if(s>0)for(let v=0;v<p.d+p.h;v++)ppPut(B,a,tt+v,K.d)}break}}}}
// parts → {w, h, px}: the size that holds them all (even width, so the middle is the feet), drawn
function ppRender(parts){const P=(parts||[]).map(ppVal).filter(Boolean).slice(0,PPLIM.N);if(!P.length)return null;let ax=1,top=1;
 for(const p of P){ax=Math.max(ax,Math.abs(p.x-p.w/2),Math.abs(p.x+p.w/2));top=Math.max(top,p.y+p.z+p.h+p.d+(p.t=='cyl'?Math.ceil(p.d/2):0))}
 const w=Math.min(256,2*Math.ceil(ax)+2),h=Math.min(256,top+1),B=ppBuf(w,h);ppDraw(B,P);return{w,h,px:B.d,parts:P}}
// the settings the parts suggest: the ground box under what stands on the ground, the 2.5D height, a box whose top is the tallest part's top
function ppAuto(parts,h){const P=(parts||[]).map(ppVal).filter(Boolean);if(!P.length)return null;const G=P.filter(p=>p.z==0&&p.t!='panel'||p.t=='legs');const Q=G.length?G:P;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of Q){x0=Math.min(x0,p.x-p.w/2);x1=Math.max(x1,p.x+p.w/2);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y+Math.max(2,p.t=='legs'?p.d+2:p.d))}
 const tall=P.reduce((a,p)=>p.z+p.h>a.z+a.h?p:a,P[0]),height=Math.max(...P.map(p=>p.z+p.h));
 return{foot:{x:Math.round(x0),y:-Math.round(y1),w:Math.max(1,Math.round(x1-x0)),h:Math.max(1,Math.round(y1-y0))},height,split:Math.max(1,Math.min(h-1,h-(tall.y+tall.z+tall.h))),depth:Math.max(1,Math.round(y1-y0))}}
// ready-made starts for NEW FROM PARTS
const PPSTART={table:['Table',[{t:'legs',x:0,y:2,z:0,w:30,d:10,h:12,m:'wood',n:4},{t:'top',x:0,y:0,z:12,w:34,d:14,h:3,m:'wood'}]],
 desk:['Desk',[{t:'crate',x:-11,y:0,z:0,w:12,d:12,h:14,m:'wood',s:'drawers',n:3},{t:'legs',x:6,y:2,z:0,w:20,d:8,h:14,m:'metal',n:4},{t:'top',x:0,y:0,z:14,w:38,d:14,h:3,m:'wood'}]],
 shelf:['Open shelves',[{t:'shelf',x:0,y:0,z:0,w:36,d:6,h:44,m:'wood',n:4,s:'books'}]],
 crate:['Crate',[{t:'crate',x:0,y:0,z:0,w:22,d:12,h:14,m:'pine',s:'planks'}]],
 barrel:['Barrel',[{t:'cyl',x:0,y:0,z:0,w:18,d:8,h:20,m:'steel',s:'hoops',n:2,c:'#3a6a8a'}]],
 cabinet:['Cabinet',[{t:'crate',x:0,y:0,z:0,w:26,d:10,h:30,m:'darkwood',s:'doors'}]],
 sofa:['Sofa',[{t:'panel',x:0,y:10,z:8,w:44,d:4,h:12,m:'fabric'},{t:'box',x:0,y:0,z:0,w:44,d:12,h:6,m:'fabric'},{t:'cushion',x:0,y:0,z:6,w:40,d:10,h:4,m:'fabric',n:2},{t:'cushion',x:-21,y:0,z:6,w:4,d:14,h:8,m:'fabric'},{t:'cushion',x:21,y:0,z:6,w:4,d:14,h:8,m:'fabric'}]],
 locker:['Locker',[{t:'crate',x:0,y:0,z:0,w:14,d:8,h:44,m:'paint',s:'ribs',c:'#4a6a8a'}]],
 planter:['Planter',[{t:'cyl',x:0,y:0,z:0,w:16,d:6,h:12,m:'stone',s:'rim'}]],
 bench:['Bench',[{t:'legs',x:0,y:1,z:0,w:34,d:4,h:6,m:'steel',n:4},{t:'top',x:0,y:0,z:6,w:38,d:7,h:2,m:'pine'}]]};
