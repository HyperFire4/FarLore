/* Things you cannot walk through.
   Everything visible is solid: walking tests the real shapes (see collide.js), which register themselves in bodies.
   solid (circles) and obbs (boxes) are only used to keep buildings, lamps and trees apart while the town is laid out,
   except entries marked hard, which also stop the player. */
import {sin,cos,hypot} from './palette.js';
import {H} from './land.js';

const solid=[],obbs=[],lamps=[],bodies=[],covers=[];
/* paving and floors laid on the ground: no grass or flowers here */
const cover=(x,z,ry,hx,hz)=>covers.push({x,z,c:cos(ry),s:sin(ry),hx,hz,R:hypot(hx,hz)}),covered=(x,z)=>{for(const o of covers){const a=x-o.x,b=z-o.z;if(a>o.R||a<-o.R||b>o.R||b<-o.R)continue;const u=a*o.c-b*o.s,v=a*o.s+b*o.c;if(u<o.hx&&u>-o.hx&&v<o.hz&&v>-o.hz)return true}return false};
const block=(x,z,r,top,bot=-99,hard=0)=>solid.push({x,z,r,top:top??(r>30?999:H(x,z)+(r>=3?30:10)),bot,hard}),wall=(x,z,ry,hx,hz,top=999,bot=-99,hard=0)=>obbs.push({x,z,c:cos(ry),s:sin(ry),hx,hz,top,bot,R:hypot(hx,hz),hard});

export {covers,cover,covered,solid,obbs,lamps,bodies,block,wall};
