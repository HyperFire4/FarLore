/* Things you cannot walk through */
import {sin,cos,hypot} from './palette.js';
import {H} from './land.js';

/* =============== COLLISION =============== */
const solid=[],obbs=[],surf=[],lamps=[],camBlobs=[];
const block=(x,z,r,top,bot=-99)=>solid.push({x,z,r,top:top??(r>30?999:H(x,z)+(r>=3?30:10)),bot}),wall=(x,z,ry,hx,hz,top=999,bot=-99)=>obbs.push({x,z,c:cos(ry),s:sin(ry),hx,hz,top,bot,R:hypot(hx,hz)});

export {solid,obbs,lamps,block,wall};
