//# world/s4-base.js — The Military Base in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 23, 2026)
//# Its functions and constants start with glk / GLK (one global scope: two modules with the same name, and the later one silently wins).
const GLKID='builtin-base',glkOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===GLKID)};
const glkErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const glkH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3501),glkV=v=>v.o&&v.o.vr!=null?+v.o.vr:glkH(v,1);
