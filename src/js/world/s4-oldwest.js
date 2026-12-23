//# world/s4-oldwest.js — The Old West in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 23, 2026)
//# Its functions and constants start with owt / OWT (one global scope: two modules with the same name, and the later one silently wins).
const OWTID='builtin-oldwest',owtOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===OWTID)};
const owtErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const owtH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3301),owtV=v=>v.o&&v.o.vr!=null?+v.o.vr:owtH(v,1);
