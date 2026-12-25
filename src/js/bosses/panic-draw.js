//# bosses/panic-draw.js — General Panic as pictures: his sheet with the twelve medals that come off one by one, his men (drawn as zombies: zFr), their flags, those who have fallen, the thick glass on the stand, the hall's light (Dec 25, 2026)
// Both sheets are made by tools/gen/bosses/panic.js from modelled figures (assets/bosses/panic*.png, .json; what is in them stands there).
// Facing: eighths of a turn, 0 east, 2 south, 4 west, 6 north; the left-hand ones are the right-hand ones mirrored.
const PNCJ={{json:assets/bosses/panic.json}},PNCMJ={{json:assets/bosses/panicmen.json}},PNCI={src:'data:image/png;base64,{{asset:bosses/panic.png}}',im:null,T:{}},PNCMI={src:'data:image/png;base64,{{asset:bosses/panicmen.png}}',im:null,T:{}};
const PNCDK=['r','dr','d','dr','r','ur','u','ur'],PNCDF=[0,0,0,1,1,1,0,0],pncO8=a=>((Math.round(a/(Math.PI/4))%8)+8)%8;
function pncSheet(I){if(!I.im){if(typeof Image=='undefined')return null;try{I.im=new Image();I.im.src=I.src}catch(e){I.im=null;return null}}const q=I.im;return q&&(q.complete||q.width)&&q.width?q:null}
// a sheet in one colour (hit: white; dark: only his outline)
function pncTint(I,c){if(I.T[c])return I.T[c];const m=pncSheet(I);if(!m||typeof document=='undefined')return null;return I.T[c]=pvvMk(m.width,m.height,g=>{g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,m.width,m.height)})}
const pncSaid=new Set(),pncErr=(k,e)=>{if(pncSaid.has(k))return;pncSaid.add(k);try{console.warn('panic: '+k,e&&(e.stack||e.message)||e)}catch(x){}};
// ================= the General =================
// where his medals hang in a frame: two characters each (tools/gen/bosses/panic.js MCODE)
const PNCAL=Array.from({length:92},(_,i)=>String.fromCharCode(35+i)).filter(c=>c!='<'&&c!='\\').join(''),PNCMC=new Map();
function pncMedAt(an,d,i){const k=an+d+i;let L=PNCMC.get(k);if(L)return L;const s=(((PNCJ.M[an]||{})[d]||[])[i])||'';L=[];for(let n=0;n<PNCMDN;n++){const a=PNCAL.indexOf(s[n*2]),b=PNCAL.indexOf(s[n*2+1]);L.push(s[n*2]==' '||a<0||b<0?null:[a-44,b-104])}PNCMC.set(k,L);return L}
// the twelve medals: [what for, shape, metal, ribbon edge, ribbon middle]; three rows of four from the top, in each: inner left, inner right, outer left, outer right (his own left). PNCMDO: in which order they fly off; the
// one in the middle comes off last of all. pncMedArt(i): the picture as 11 rows of 9 colours (-1: the torn place that is left); the generator's --look --medals draws with it too
//<medals>
const PNCMD=[['FOR SHOUTING','star',0,'#7e1a24','#d9d0b8'],['FOR WEARING MEDALS','round',1,'#27406f','#d9d0b8'],['FOR ATTENDANCE','cross',0,'#2c5a38','#d6b04a'],['FOR A TIDY DESK','shield',2,'#5a2c6c','#d9d0b8'],
 ['FOR KEEPING CALM','calm',0,'#d9d0b8','#5f95b8'],['SECOND PLACE OF ONE','round',1,'#8a5a1c','#e2c46a'],['FOR THE MOUSTACHE','star',2,'#27406f','#d6b04a'],['FOR BRAVERY, INDOORS','cross',1,'#7e1a24','#e2c46a'],
 ['FOR LONG SPEECHES','round',0,'#2c5a38','#d9d0b8'],['FOR NOT ASKING WHY','shield',0,'#27406f','#7e1a24'],['FOR POLISHING THIS','loz',1,'#5a2c6c','#d6b04a'],['SWIMMING, 50 METRES','round',2,'#1f5f6e','#d9d0b8']],PNCMDN=12,PNCMDO=[11,2,7,8,10,3,6,1,9,0,5,4],
 PNCMS={round:[' aab ','aabbc','abbbc','bbbcc',' ccc '],star:['  a  ','aabbc',' abc ',' bbc ','b   c'],cross:[' aab ','a b c','abbbc','b b c',' bcc '],shield:['aabbc','abrbc','abrbc',' bbc ','  c  '],loz:['  a  ',' abb ','abrbc',' bbc ','  c  '],calm:[' aaa ','aebeb','abbbc','bmmmc',' ccc ']},
 PNCDS=[['#ffeeb0','#dcae3c','#8a5a18'],['#f4f8fa','#b2bec8','#5e6874'],['#f0b888','#b0703a','#643414']];
function pncMedArt(i){const W=9,H=11,o=Array.from({length:H},()=>Array(W).fill(null));if(i<0){['  s s','sssss ','ssdess',' sefds','ssdds ',' s ss '].forEach((w,b)=>[...w].forEach((c,a)=>{if(c!=' ')o[b+2][a+2]=c=='s'?'#08090b':c=='d'?'#3a0f0c':c=='e'?'#7e2414':'#d2622a'}));return o}
 const[,sh,m,r,R]=PNCMD[i%12],D=PNCDS[m];for(let y=0;y<4;y++)for(let x=0;x<5;x++)o[y+1][x+2]=y?x==2||(x!=0&&x!=4&&y==3)?R:x==0||x==4?r:r:D[1];PNCMS[sh].forEach((w,b)=>[...w].forEach((c,a)=>{if(c!=' ')o[b+5][a+2]=c=='r'?r:c=='e'||c=='m'?'#3a2408':D['abc'.indexOf(c)]}));
 const q=o.map(w=>w.slice());for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!o[y][x]&&((x&&o[y][x-1])||(x<W-1&&o[y][x+1])||(y&&o[y-1][x])||(y<H-1&&o[y+1][x])))q[y][x]='#140c08';return q}
//</medals>
const pncMedPic=i=>gtsTx('pncmed'+i,9,11,q=>pncMedArt(i).forEach((w,b)=>w.forEach((c,a)=>{if(c){q.fillStyle=c;q.fillRect(a,b,1,1)}})));
// one frame of him with the point between his feet at x, y. o: {rot (about his feet), a alpha, wh how white, md: which medals he still has (an array of 12; null: none and no torn places either), sh: only his outline, dark (1) or in this colour; sx, sy bigger}
function pncBlit(g,an,i,o8,x,y,o={}){const d=PNCDK[o8],A=(PNCJ.F[an]||{}),L=A[d]||A.d,dd=A[d]?d:'d',I=pncSheet(PNCI);if(!L||!I)return null;i=((i|0)%L.length+L.length)%L.length;const F=L[i],fl=PNCDF[o8]&&A[d]?-1:1,sm=g.imageSmoothingEnabled;g.save();g.imageSmoothingEnabled=false;if(o.a!=null)g.globalAlpha*=o.a;g.translate(Math.round(x),Math.round(y));if(o.rot)g.rotate(o.rot);g.scale(fl*(o.sx||1),o.sy||1);
 const M=o.sh?pncTint(PNCI,o.sh===1?'#07040c':o.sh):I;if(M)g.drawImage(M,F[0],F[1],F[2],F[3],-F[4],-F[5],F[2],F[3]);
 if(o.md&&!o.sh&&PNCJ.F[an]&&an[0]!='m'){const Q=pncMedAt(an,dd,i);for(let n=0;n<PNCMDN;n++)if(Q[n]&&!o.md[n])g.drawImage(pncMedPic(-1),Q[n][0]-4,Q[n][1]-5);for(let n=PNCMDN;n--;)if(Q[n]&&o.md[n])g.drawImage(pncMedPic(n),Q[n][0]-4,Q[n][1]-5)}
 if(o.wh>0&&!o.sh){const T=pncTint(PNCI,'#ffffff');if(T){g.globalAlpha*=Math.min(1,o.wh);g.drawImage(T,F[0],F[1],F[2],F[3],-F[4],-F[5],F[2],F[3])}}
 g.restore();g.imageSmoothingEnabled=sm;return{F,fl,an,d:dd,i,k:o.sx||1}}
// a point of the frame just drawn, on the screen: 0 mouth (of the megaphone), 1 sabre hand, 2 its tip, 3 and 4 his eyes, 5 the fire behind his ribs
const pncPt=(f,k,x,y)=>{const p=((PNCJ.P[f.an]||{})[f.d]||[])[f.i];return p?[x+p[k*2]*f.fl*f.k,y+p[k*2+1]*f.k]:[x,y-60*f.k]};
// how a point h over the floor lies on the screen (world px), as everything of a 2.5D map does
const pncPr=(x,y,h)=>{if(!h||typeof PVZ=='undefined')return[x,y];const cx=cam.x+W/2,cy=cam.y+H/2+PVK,s=1/(1-Math.min(h,PVZ*.6)/PVZ);return[cx+(x-cx)*s,cy+(y-cy)*s]};
// where he shows: his feet's place on the screen
const pncAt=z=>pncPr(z.gx,z.gy,z.h||0);
function pncGenDraw(g,z){const[x,y]=pncAt(z),p=z.pose||{an:'idle',i:0},wh=z.wh>0?.55:0,jx=z.zap>0?rnd(-1.6,1.6):0;if(z.trl)for(const q of z.trl)pncBlit(g,q.an,q.i,q.o8,q.x,q.y,{a:q.a*.3,sh:1});
 g.fillStyle='rgba(0,0,0,.34)';g.beginPath();if(z.h>1&&!z.std)g.ellipse(z.gx,z.gy,18*Math.max(.4,1-z.h/220),6*Math.max(.4,1-z.h/220),0,0,7);else g.ellipse(x,y-1,19,6.5,0,0,7);g.fill();
 // up on his stand he is the first thing one sees: nearer to us, the wall behind him in the dark, an edge of light round him (the beam: pncBeam)
 const up=z.h>12&&z.gy<z.y0_+40?cl(z.h/40,0,1):0,o8=z.o8==null?2:z.o8,o={md:z.md,wh,rot:p.rot||0,a:z.al,sx:1+PNCUP*up,sy:1+PNCUP*up};if(up>.5){g.drawImage(gtsTx('pncback',260,210,q=>{const G=q.createRadialGradient(130,112,30,130,112,104);G.addColorStop(0,'rgba(5,4,8,.94)');G.addColorStop(.62,'rgba(5,4,8,.86)');G.addColorStop(1,'rgba(5,4,8,0)');q.fillStyle=G;q.fillRect(0,0,260,210)}),x-130,y-186);for(const[a,b,c]of[[-2,0,'#ffe2a0'],[2,0,'#ffe2a0'],[0,-2,'#fff4d0']])pncBlit(g,p.an,p.i,o8,x+jx+a,y+b,{...o,md:null,wh:0,sh:c,a:.75})}
 const f=pncBlit(g,p.an,p.i,o8,x+jx,y,o);z.fr_=f?[f,x,y]:null;return f}
const PNCUP=.2;   // how much bigger he is up there
// the spot on him
function pncBeam(g,E){const z=E.z;if(!(z.h>12&&z.std))return;const[x,y]=pncAt(z),t=E.tm,G=g.createLinearGradient(0,y-300,0,y+8);G.addColorStop(0,'rgba(255,240,200,.05)');G.addColorStop(.42,'rgba(255,240,200,.20)');G.addColorStop(1,'rgba(255,240,200,.05)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=G;g.beginPath();g.moveTo(x-16,y-300);g.lineTo(x+16,y-300);g.lineTo(x+66,y+4);g.lineTo(x-66,y+4);g.fill();g.fillStyle='#fff4d0';for(let i=0;i<14;i++){const v=(t*.05+wrkH(i,1,52))%1,h=wrkH(i,2,52);g.globalAlpha=.35*Math.sin(v*Math.PI);g.fillRect(Math.round(x+(h-.5)*(40+v*80)+Math.sin(t+i)*4),Math.round(y-290+v*280),2,2)}g.restore()}
// ================= his men =================
// which picture a man shows: [animation, frame]; z.pns: {B his company or null, v which of them (4: the bearer), o8, st, …}
function pncManPic(z){const m=z.pns,E=PNC,B=m.B;if(m.st=='ease')return['ease',0];if(m.st=='stand')return m.wlk>0?['march',m.wlk/9]:['stand',0];if(m.ld||m.fw)return E&&(m.run||m.far)?['march',m.ld?E.u*8:(E.n&1)*4+E.u*4]:['stand',0];if(!B||m.lost){if(m.lost)return[m.v==4?'stand':'stand',0];const mv=m.wx==null?0:Math.hypot(z.x-m.wx,z.y-m.wy);m.wx=z.x;m.wy=z.y;m.wk=((m.wk||0)+mv/26*6)%6;return[m.v==4?'march':'crowd',m.wk]}
 if(m.aim>0&&m.v!=4)return['aim',m.kick>0?1:0];if(!E||B.st=='wait'||B.st=='hold'&&!m.run)return['stand',0];return['march',((E.n+(B.fo||0)&1)*4+Math.min(3,E.u*4|0))]}
const pncManF=(an,o8,v,i)=>{const L=PNCMJ.F[an][PNCDK[o8]],n=PNCMJ.N[an];return L[Math.min(v,L.length/n-1)*n+((i|0)%n+n)%n]};
{const f0=zFr;zFr=function(z,T){const m=z.pns;if(!m)return f0.apply(this,arguments);const I=pncSheet(PNCMI);if(!I)return f0.apply(this,arguments);
 // (on his own he looks at whom he is after; in the ranks where the company looks)
 if(!m.B&&!m.lost){const Q=MPn&&z.tg||P,a=Math.atan2(Q.y-z.y,Q.x-z.x);if(m.o8==null||Math.abs(Math.atan2(Math.sin(a-m.o8*Math.PI/4),Math.cos(a-m.o8*Math.PI/4)))>Math.PI/4*.68)m.o8=pncO8(a)}
 const[an,i]=pncManPic(z),F=pncManF(an,m.o8||0,m.v,i),by0=z.y+16;return{img:I,f:F,w:F[2],h:F[3],fl:PNCDF[m.o8||0]?-1:1,by0,by:by0+PNCMJ.foot-(z.alt||0)-(z.hv||0),sz:1,px:1}}}
{const f0=zFeet;zFeet=function(z){if(z.pns)return[z.y+16,46,26];return f0.apply(this,arguments)}}
// ----- flags: every company marches for the same thing: a small house with a porch -----
const pncHouse=(q,x,y)=>{const R=(c,a,b,w,h)=>{q.fillStyle=c;q.fillRect(x+a,y+b,w,h)};for(let i=0;i<6;i++)R('#e9dcb8',5-i,i,3+i*2,1);R('#f4edd6',1,6,11,7);R('#c9b98c',1,12,11,1);R('#5a2a22',3,8,3,5);R('#7fb0c4',8,8,3,3);R('#e9dcb8',12,7,8,1);R('#c9b98c',12,8,8,1);R('#f4edd6',13,9,1,4);R('#f4edd6',18,9,1,4);R('#c9b98c',12,13,8,1)};
const pncFlagPic=n=>gtsTx('pncflag'+n,48,36,q=>{const R=(c,a,b,w,h)=>{q.fillStyle=c;q.fillRect(a,b,w,h)};R('#1b0d10',0,0,46,33);R('#8e2a24',1,1,43,30);R('#a8362c',1,1,43,3);R('#6b1d1b',1,27,43,4);for(let x=1;x<44;x+=3)R(x%2?'#f3d062':'#b98a2c',x,30,2,3);for(let y=1;y<30;y+=3)R(y%2?'#f3d062':'#b98a2c',43,y,3,2);R('#d9a634',3,3,38,1);R('#d9a634',3,25,38,1);pncHouse(q,6,8);
 const D={1:'.#.##..#..#.###',2:'##...#.#.#..###',3:'##...#.#...###.',4:'#.##.####..#..#',5:'####..##...###.',6:'.###..####.###.',7:'###..#.#..#..#.',8:'.#.#.#.#.#.#.#.',9:'###.##.###..##.'}[n%10||1];for(let i=0;i<15;i++)if(D[i]=='#')R('#f3d062',29+i%3*3,10+(i/3|0)*3,3,3)});
// the flag of bearer z: his part of the pole goes with him, the rest and the cloth hang over everybody
const PNCFLH=70;function pncPole(z){const m=z.pns,F=PNCMJ.P.march[PNCDK[m.o8]],n=PNCMJ.N.march,p=F[4*n]||[0,-16],fl=PNCDF[m.o8]?-1:1,E=PNC,s=E&&m.B&&m.B.st=='march'?Math.sin((E.n+E.u)*Math.PI)*.045:0;return{x:z.x+p[0]*fl,y:z.y+16+p[1]-2,a:s+(m.fa_||0)}}
function pncFlag(g,z){const m=z.pns,p=pncPole(z),T=pncFlagPic(m.B?m.B.n:1),t=performance.now()/1000,sm=g.imageSmoothingEnabled;g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(p.x),Math.round(p.y));g.rotate(p.a);g.fillStyle='#160c0c';g.fillRect(-2,-PNCFLH-1,4,PNCFLH+13);g.fillStyle='#8a5a30';g.fillRect(-1,-PNCFLH,2,PNCFLH+12);g.fillStyle='#c08a4c';g.fillRect(-1,-PNCFLH,1,PNCFLH+12);g.fillStyle='#160c0c';g.fillRect(-3,-PNCFLH-7,6,7);g.fillStyle='#f3d062';g.fillRect(-2,-PNCFLH-6,4,5);g.fillStyle='#fff2b0';g.fillRect(-2,-PNCFLH-6,2,2);
 // the cloth in strips: it waves, more towards its free end; with holes in it when he has been hit
 const k=m.o8==4||m.o8==3||m.o8==5?-1:1;for(let i=0;i<46;i+=2){const o=Math.sin(t*5.2-i*.17+z.ph*9)*(i/46)*4.2+i*.05;g.drawImage(T,i,0,2,34,k>0?1+i:-3-i,Math.round(-PNCFLH+1+o),2,34)}
 if(m.hl)for(const h of m.hl){g.fillStyle='rgba(16,8,10,.85)';g.fillRect(k>0?h[0]:-h[0]-3,-PNCFLH+h[1],3,3)}
 g.restore()}
// ================= those who have fallen =================
// E.D: {x, y his feet, o8, v, an, i, sg which way he goes over, t, T how long it takes, l how long he lies there, fg: he had the flag}
function pncBody(E,z,o={}){const m=z.pns;E.D.push({x:z.x,y:z.y+16,o8:m.o8||0,v:m.v,an:o.an||'stand',i:0,sg:o.sg||(Math.abs(z.kx||0)>4?Math.sign(z.kx):Math.random()<.5?-1:1),t:-(o.dl||0),T:o.T||.42,l:o.l||20,sl:o.sl||0,fg:m.v==4?m.B&&m.B.n||m.fn||1:0});if(E.D.length>90)E.D.shift()}
function pncBodies(g,E){const I=pncSheet(PNCMI);if(!I||!E.D.length)return;const x0=cam.x-70,y0=cam.y-60,x1=cam.x+W+70,y1=cam.y+H+60;g.save();g.imageSmoothingEnabled=false;for(const d of E.D){if(d.gen||d.x<x0||d.x>x1||d.y<y0||d.y>y1)continue;const u=cl(d.t/d.T,0,1),e=u*u,b=d.t>d.T&&d.t<d.T+.16?Math.sin((d.t-d.T)/.16*Math.PI)*.07:0,a=d.t>d.l-1.4?cl((d.l-d.t)/1.4,0,1):1,F=pncManF(d.an,d.o8,d.v,d.i),fl=PNCDF[d.o8]?-1:1,r=d.sg*(e*Math.PI/2-b);if(a<=0)continue;
  g.globalAlpha=.30*a;g.fillStyle='#000';g.beginPath();g.ellipse(d.x+d.sg*e*20,d.y-e*2,9+13*e,3.5+3*e,0,0,7);g.fill();g.globalAlpha=a;g.save();g.translate(Math.round(d.x),Math.round(d.y-e*3));g.rotate(r);g.scale(fl,1);g.drawImage(I,F[0],F[1],F[2],F[3],-F[2]/2,PNCMJ.foot-F[3],F[2],F[3]);g.restore();
  // (his flag: pncFlagsLie)
void 0}g.restore()}
// flags on the floor, waiting for somebody; the one a player carries
function pncFlagsLie(g,E){const t=E.tm;for(const F of E.F){const u=cl(F.t/.5,0,1),on=E.ph=='fight',a=on&&F.t>PNCE.fL-2?(Math.sin(t*14)>0?1:.35):1,s=F.x>E.A.cx?-1:1,T=pncFlagPic(F.n);g.save();g.globalAlpha=a*u;const p=.5+.5*Math.sin(t*5);if(on){g.fillStyle='rgba(255,216,74,'+(.10+.12*p).toFixed(3)+')';g.beginPath();g.ellipse(F.x,F.y,34+4*p,20+2*p,0,0,7);g.fill();g.strokeStyle='rgba(255,216,74,'+(.5+.4*p).toFixed(3)+')';g.lineWidth=2;g.stroke()}g.translate(Math.round(F.x),Math.round(F.y));g.scale(s,1);g.rotate(-.24);g.fillStyle='#160c0c';g.fillRect(-40,-2,82,4);g.fillStyle='#8a5a30';g.fillRect(-39,-1,80,2);g.fillStyle='#f3d062';g.fillRect(40,-2,5,4);g.scale(1,.74);g.drawImage(T,-4,2);g.restore()}}
function pncFlagUp(g,E,p){const N=p.pnf,T=pncFlagPic(N.n),t=E.tm,k=Math.cos(p.a||0)<0?1:-1,x=Math.round(p.x-k*-7),y=Math.round(p.y+10),L=62;g.save();g.imageSmoothingEnabled=false;g.translate(x,y);g.rotate(k*-.10+Math.sin(t*4)*.03);if(N.t<2.4&&Math.sin(t*16)>0)g.globalAlpha=.55;g.fillStyle='#160c0c';g.fillRect(-2,-L-1,4,L);g.fillStyle='#8a5a30';g.fillRect(-1,-L,2,L-1);g.fillStyle='#160c0c';g.fillRect(-3,-L-7,6,7);g.fillStyle='#f3d062';g.fillRect(-2,-L-6,4,5);for(let i=0;i<46;i+=2){const o=Math.sin(t*6-i*.17)*(i/46)*4.6+i*.05;g.drawImage(T,i,0,2,34,k>0?1+i:-3-i,Math.round(-L+1+o),2,34)}/* how long they still follow */g.globalAlpha=.9;g.fillStyle='#160c0c';g.fillRect(k>0?0:-44,-L+38,44,5);g.fillStyle='#ffd84a';g.fillRect(k>0?1:-43,-L+39,Math.max(0,42*N.t/PNCE.fT),3);g.restore()}
// ================= the thick glass round him on the stand =================
// (the microphone stands between him and the hall: it goes over him once more)
function pncMic(g,E){const[sx,sy,h]=E.A.stand,a=pncPr(sx,sy+29,h+2),b=pncPr(sx,sy+31,h+44);g.save();g.lineCap='round';g.strokeStyle='#1c1e24';g.lineWidth=5;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.strokeStyle='#8d939d';g.lineWidth=2.4;g.stroke();g.fillStyle='#14151a';g.fillRect(b[0]-5,b[1]-8,10,11);g.fillStyle='#4a4f5a';g.fillRect(b[0]-4,b[1]-7,8,9);g.fillStyle='#7d8590';g.fillRect(b[0]-3,b[1]-6,2,6);g.restore()}
// E.gl: {k: 1 whole … 0 gone, cr: [[side, u, v, size, seed]] the stars in it, sh shake}
const PNCGLH=[40,132];
function pncGlass(g,E){const G=E.gl,A=E.A;if(!G||G.k<=0)return;const[sx,sy]=A.stand,x0=sx-94,x1=sx+94,y1=sy+36,y0=sy-58,[h0,h1]=PNCGLH,j=G.sh>0?rnd(-1.4,1.4):0,pr=(x,y,h)=>{const p=pncPr(x,y,h);return[p[0]+j,p[1]]},
 pane=(P,al)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='rgba(150,214,214,'+al+')';g.fill();g.save();g.clip();const[a,b,c,d]=P,at=(u,v)=>[a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v];g.fillStyle='rgba(240,255,252,.13)';for(const[u,w]of[[.12,.09],[.26,.03],[.68,.12]]){const q=[at(u,0),at(u+w,0),at(u+w-.16,1),at(u-.16,1)];g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()}g.restore();g.strokeStyle='rgba(222,250,246,.55)';g.lineWidth=1.5;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();return at};
 // sides first, the front last, steel at the corners
 for(const x of[x0,x1])pane([pr(x,y0,h1),pr(x,y1,h1),pr(x,y1,h0),pr(x,y0,h0)],.10);const at=pane([pr(x0,y1,h1),pr(x1,y1,h1),pr(x1,y1,h0),pr(x0,y1,h0)],.14);
 g.save();g.lineCap='round';for(const c of G.cr){const[u,v,s,sd]=c,o=at(u,v);g.strokeStyle='rgba(250,255,255,.85)';for(let i=0;i<9;i++){const a=i/9*6.283+wrkH(i,sd,81)*.6;let X_=o[0],Y_=o[1],b=a;g.lineWidth=1.4;for(let n=0;n<3;n++){b+=(wrkH(i*3+n,sd,82)-.5)*.9;const l=s*(.25+wrkH(i*3+n,sd,83)*.35);g.beginPath();g.moveTo(X_,Y_);X_+=Math.cos(b)*l;Y_+=Math.sin(b)*l*.8;g.lineTo(X_,Y_);g.stroke();g.lineWidth*=.65}}g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(o[0],o[1],Math.max(1.5,s*.12),0,7);g.fill()}g.restore();
 for(const x of[x0,x1]){const a=pr(x,y1,h0),b=pr(x,y1,h1);g.strokeStyle='#23262e';g.lineWidth=5;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.strokeStyle='#858c98';g.lineWidth=2;g.stroke()}{const a=pr(x0,y1,h1),b=pr(x1,y1,h1);g.strokeStyle='#23262e';g.lineWidth=5;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.strokeStyle='#aab2bd';g.lineWidth=2;g.stroke()}}
// ================= the hall's light =================
// While the fight lasts the hall's own lamps are out of the map's list (HS.LT.L) and painted by the fight: two pictures of all of them together, one as they are and one in red, laid on as strongly as wanted (E.lt: {w: warm 0…1, r: red 0…1, rows: 0…3 how many rows are on, from the south; the small lamps on the walls always}).
// (the standing walls take their light from the list: copies of the lamps stay in it that paint nothing on the ground, with the strength of the moment)
const pncLampBig=s=>s.r>150&&!s.cw;
function pncLampsTake(E){const T=HS.LT;if(!T||E.lp)return;const[x0,y0,x1,y1]=E.A.hall,L=T.L.filter(s=>s.x>x0-30&&s.x<x1+30&&s.y>y0-20&&s.y<y1+20&&!s.pl&&!s.pncw),ys=[...new Set(L.filter(pncLampBig).map(s=>Math.round(s.y/60)))].sort((a,b)=>b-a),no=()=>null,rw=s=>pncLampBig(s)?Math.min(3,ys.indexOf(Math.round(s.y/60))+1):0,
 cp=(s,r)=>Object.assign({},s,{f:'pnc',dr:no,ng:1,pncw:1,i:0,i0:s.i==null?1:s.i,rw:rw(s)},r?{c:pncLampBig(s)?'#ff3a22':'#7a1a14',red:1}:{});
 E.lp={L,cv:{},rw,box:[x0-60,y0-60,x1-x0+120,y1-y0+120],W:L.flatMap(s=>[cp(s),cp(s,1)])};const S_=new Set(L);T.L=Object.assign(T.L.filter(s=>!S_.has(s)).concat(E.lp.W),{O:T.L.O});T.K=null}
function pncLampsBack(E){const T=HS.LT,p=E&&E.lp;if(!T||!p)return;E.lp=null;const H_=new Set(T.L);T.L=Object.assign(T.L.filter(s=>!s.pncw).concat(p.L.filter(s=>!H_.has(s))),{O:T.L.O});T.K=null}
const pncRowOn=(E,n)=>E.lt.w*(n?cl(E.lt.rows-n+1,0,1):1);
function pncLampsUpd(E){const p=E.lp;if(p)for(const s of p.W)s.i=s.i0*(s.red?E.lt.r:pncRowOn(E,s.rw))}
function pncLampPic(E,k){const p=E.lp;if(p.cv[k])return p.cv[k];const[x,y,w,h]=p.box,r=.34,red=k=='r',row=k[0]=='w'?+k[1]:-1;return p.cv[k]=pvvMk(Math.ceil(w*r),Math.ceil(h*r),q=>{q.setTransform(r,0,0,r,-x*r,-y*r);q.globalCompositeOperation='lighter';for(const s of p.L){const n=p.rw(s);if(row>=0&&n!==row)continue;const v=Object.assign({},s,red?{c:n?'#ff3a22':'#7a1a14',i:(s.i||1)*(n?1.05:.8)}:{});cmLtOne0(q,v,1,1,HS.LT.L)}})}
{const l0=krkLights;krkLights=function(S_){l0.apply(this,arguments);const E=PNC;if(!E||!E.lp)return;try{const[x,y,w,h]=E.lp.box,lt=E.lt,put=(k,a)=>{if(a>.01)S_.push({x:x+w/2,y:y+h/2,r:Math.max(w,h)*.6,c:'#ffffff',i:1,dr:(q,s,kk)=>{const o=q.globalAlpha;q.globalAlpha=Math.min(1,a*kk);q.drawImage(pncLampPic(E,k),x,y,w,h);q.globalAlpha=o;return null}})};
 for(let n=0;n<4;n++)put('w'+n,pncRowOn(E,n));put('r',lt.r);pncLights(E,S_)}catch(e){pncErr('light',e)}}}
