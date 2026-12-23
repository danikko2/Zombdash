//# world/s4-junction.js — Last Stop Junction in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 23, 2026)
//# Its functions and constants start with jnc / JNC (one global scope: two modules with the same name, and the later one silently wins).
const JNCID='builtin-junction',jncOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===JNCID)};
const jncErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const jncH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3901),jncV=v=>v.o&&v.o.vr!=null?+v.o.vr:jncH(v,1);
