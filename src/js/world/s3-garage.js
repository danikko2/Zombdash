//# world/s3-garage.js — Zombville General's parking garage in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with pg (one global scope: two modules with the same name, and the later one silently wins).
const PGID='builtin-hospital-garage',pgOn=()=>!!HS&&HS.CM===PGID;
// this level's own dark, darker than 'dark' (not in the editor's list of times, only on the maps that name it)
CMLTI.pitch={id:'pitch',n:'Pitch black',d:'Nothing but the lights: without one you see next to nothing (Zombville General\'s parking garage).',mul:'#050508',lit:1,def:1};
// ---------- the standby generator ----------
function pgGen(v){const K=pvpKit(v,0),G='#4a5a48',D='#2e3830';K.box(-84,84,-26,26,0,8,'#3a3d46','#2a2c32').layer();K.box(-80,60,-22,22,8,62,G,D);K.layer();K.box(60,82,-20,20,8,66,'#5a5e68','#3a3d46');return K.done(70)}
spReg('pgen',{n:'Standby generator (big, with its control panel)',cat:'indus',w:180,h:120,d:27,c:[172,54],sh:'in',m:pgGen});OB.pgen.use=[-20,14];
// ---------- the lights of the level, every frame (cmLight, kit-lighting.js) ----------
function pgLights(S){if(!pgOn())return;for(const p of PL||[]){if(!p||p.dead)continue;if(GART.me>0)S.push({x:p.x,y:p.y+6,r:GART.mr,c:'#c8d2ee',i:GART.me,fd:1.4,ng:1});const B=garBeam(p);if(B&&B.i>0)S.push({x:B.x,y:B.y,r:B.r,c:'#fff4dc',i:B.i,ca:B.a,cw:B.cw,fd:B.fd,ng:1})}}
