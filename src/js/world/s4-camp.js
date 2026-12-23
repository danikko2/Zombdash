//# world/s4-camp.js — Campground in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 23, 2026)
//# Its functions and constants start with cgp / CGP (one global scope: two modules with the same name, and the later one silently wins).
const CGPID='builtin-camp',cgpOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===CGPID)};
const cgpErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const cgpH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3101),cgpV=v=>v.o&&v.o.vr!=null?+v.o.vr:cgpH(v,1);
