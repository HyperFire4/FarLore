/* Gargoyles. Whoever builds only notes where one crouches (see unleash in town.js) */
import {ST} from '../world/state.js';
import {M4} from '../world/kit.js';
import {LO} from './kit.js';
export const CROUCH=[];let own=null;
/* those of a design are kept with it, and put down with every copy */
export const collect=()=>{own=[]},collected=()=>{const l=own;own=null;return l};
export const beast=(x,y,z,s,ry)=>{if(!LO.on)(own??CROUCH).push(ST.base.clone().multiply(M4(x,y,z,[s,s,s],[0,ry,0])))};
