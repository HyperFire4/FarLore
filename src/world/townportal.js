/* The portal in the first town that leads to the Flame Kingdom */
import {H} from './land.js';
import {at} from './kit.js';
import {chunk} from './blocks.js';
import {wall,cover} from './solids.js';
import {portalShape,portalDisc} from './portal.js';
import {take} from './instancing.js';

export const TP={x:-36,z:-377,ry:1.13,to:'flame'};
{const{x,z,ry}=TP,y=TP.y=H(x,z);take(x,z,8);wall(x,z,ry,7.4,4.6,y+14,-99);cover(x,z,ry,7,4.6);
 chunk(()=>at(x,y,z,ry,()=>portalShape('#e9d9b8','#cbb084','#ff8a1c','#ff3f1a')),600);portalDisc(x,y,z,ry,'#c92a14','#ff8a1c','#fff0a0')}
