// How a good hand works the trigger of the secret guns (weapons/secret-2.js), which do more than shoot while it is held: for simulated players (tools/bots/*), measurements (tools/gun-dps.js) and tests.
// Code for the page. A simulated player gives the game its own inp(p) and says fire: true while he wants to hit somebody; arsBot(), called right after that, makes of it what a hand does with the gun he holds:
//   Final Notice      holds until it is charged, lets go
//   Return to Sender  throws, waits, presses when it is nearly in his hand (o.miss: the share of catches he misses)
//   Power Trip        rests before it bursts, goes on when it has cooled down
// Any other gun, and the Cold Case: held down as before.
module.exports = `
function arsTrig(p,want,o){const k=typeof arsK=='function'?arsK(p.cur):'',A=p.ars;if(!k||!A)return!!want;o=o||{};
 if(k=='rail')return!!want&&!(A.ch>=1)&&!(p.rl>0);
 if(k=='mace'){const M=A.mc;if(!M)return!!want;if(!want||M.ph!=1||M.pr!=null)return false;if(M.bt==null)M.bt=Math.random()<(o.miss==null?.15:o.miss)?-1:ARSN.mace.win*(.25+.6*Math.random());return M.bt>0&&arsEta(M)<=M.bt}
 if(k=='arc'){if(A.dead>0)return false;if(A.heat>.93)A.bt=1;else if(!(A.heat>.12))A.bt=0;return!!want&&!A.bt}
 return!!want}
function arsBot(o){if(typeof arsInpW!='function')return;const i0=inp;inp=arsInpW(function(p){const r=i0.apply(this,arguments);if(r)r.fire=arsTrig(p,r.fire,o);return r})}
`;
