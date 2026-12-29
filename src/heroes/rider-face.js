/* Vayren's looks. The face he always wears is painted in world/hero.js. When he fights he frowns, and in the film of the Storm Shrine his face tells what goes on */
import {faceTex,WHO} from '../world/hero.js';
import {R} from '../world/ink.js';
const OWN=[...WHO.own.FT],LOOKS={/* on the enemy */keen:{brow:.8,lid:.55,mouth:'firm'},/* with all his strength */shout:{brow:1,lid:.35,mouth:'shout'},/* the wind looks out of him */wind:{brow:1,lid:.6,glow:1,mouth:'firm'},howl:{brow:1,lid:.3,glow:1,mouth:'shout'},smirk:{brow:1,lid:.75,glow:1,mouth:'grin'},/* it is over */done:{brow:.35,lid:.5,mouth:'smile'}},made={};
let now='calm',how=0;const NONE=WHO.own.faceM.emissiveMap;
const get=n=>{if(n==='calm')return OWN;const l=made[n]??=[];for(const i of[0,1])l[i]??=faceTex(i,LOOKS[n]);return l};
/* the light of his eyes alone */const shine=n=>get(n)[2]??=faceTex(0,{...LOOKS[n],only:true});
/* eyes: 0 he blinks by himself, 1 he keeps them shut, 2 he does not blink */
export const look=(n,eyes=0)=>{if(n===now&&eyes===how)return;now=n;how=eyes;const f=get(n),F=WHO.own.FT;F[0]=f[eyes===1?1:0];F[1]=f[eyes===2?0:1];WHO.own.faceM.emissiveMap=eyes===2&&LOOKS[n]?.glow?shine(n):NONE};
/* painted and on the graphics card before they are needed, one after the other, so that no fight ever waits for them */
export const makeLooks=async()=>{for(const n in LOOKS)for(const i of LOOKS[n].glow?[0,1,2]:[0,1]){await new Promise(r=>setTimeout(r,80));const l=made[n]??=[];l[i]??=i===2?shine(n):faceTex(i,LOOKS[n]);R.initTexture(l[i])}};
