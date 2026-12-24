//# world/s5-beach.js — Landfall in the 2.5D view: its own models, wall looks, collision bases, ground, water and lights (Dec 23, 2026)
//# Its functions and constants start with lfl / LFL (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-beach.js.
const LFLID='builtin-beach',lflOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===LFLID)};
const lflErr=[];   // what went wrong while building (the suite wants none)
