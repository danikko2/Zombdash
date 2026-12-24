//# world/s5-gates-7.js — Pearly Gates, seventh part: what of it breaks and what never does (world/wreck.js), the sky's moods while the place goes to pieces (Dec 24, 2026)
// ================= what nothing breaks =================
// granite he had quarried himself: the boundary stones, the statue's plinth; the gates, the wall, the mouth of the tunnel; the crane's foot
WRKMAP[GTSID]={hard:new Set(['gtspil','gtsstat','gtsgate','gtsport','lvcrane','craftbench','wrkstump0']),hardW:new Set(['gtsewall'])};
// ================= the sky =================
// one light setting that is mixed anew every frame while the fight is on: gtsSky(from, to, 0..1). Names: GTSKY
const GTSKY={day:{mul:'#fff6e2',scr:[255,244,206],sa:.05,lit:.12},gold:{mul:'#ffe2ae',scr:[255,206,120],sa:.09,lit:.2},storm:{mul:'#8f93b8',scr:[120,130,200],sa:.05,lit:.62},red:{mul:'#c98a78',scr:[255,120,60],sa:.08,lit:.5},night:{mul:'#4a4a70',scr:[90,90,170],sa:.05,lit:.95},sun:{mul:'#fff0c0',scr:[255,226,130],sa:.2,lit:.1}};
CMLTI.gtssky={id:'gtssky',n:'Sky of the last fight',d:'Mixed while it is played (Pearly Gates).',mul:'#fff6e2',scr:'255,244,206',sa:.05,lit:.12,def:.6,hid:1};
const gtsHx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function gtsSky(a,b,u){const T=HS&&HS.LT;if(!T||!gtsIs())return;const A=GTSKY[a]||GTSKY.day,B=GTSKY[b]||A,k=cl(u,0,1),m=(p,q)=>p+(q-p)*k,ca=gtsHx(A.mul),cb=gtsHx(B.mul),E=CMLTI.gtssky;E.mul='#'+ca.map((v,i)=>Math.round(m(v,cb[i])).toString(16).padStart(2,'0')).join('');E.scr=A.scr.map((v,i)=>Math.round(m(v,B.scr[i]))).join();E.sa=m(A.sa,B.sa);const l=m(A.lit,B.lit);if(Math.abs((E.l0==null?-9:E.l0)-l)>.02){E.l0=l;T.K=null}E.lit=l;T.t='gtssky';T.a=1}
