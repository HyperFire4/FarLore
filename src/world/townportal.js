/* The portals of the first town: one to the Flame Kingdom, and one outside the Forest Gate to the City of the Giants */
import {H} from './land.js';
import {at,box,cyl} from './kit.js';
import {chunk} from './blocks.js';
import {wall,cover} from './solids.js';
import {portalShape,portalDisc} from './portal.js';
import {take} from './instancing.js';

export const TP={x:-36,z:-377,ry:1.13,to:'flame'};
{const{x,z,ry}=TP,y=TP.y=H(x,z);take(x,z,8);wall(x,z,ry,7.4,4.6,y+14,-99);cover(x,z,ry,7,4.6);
 chunk(()=>at(x,y,z,ry,()=>portalShape('#e9d9b8','#cbb084','#ff8a1c','#ff3f1a')),600);portalDisc(x,y,z,ry,'#c92a14','#ff8a1c','#fff0a0')}
/* old grey stone beside the lake road, just outside the gate */
export const GP={x:19,z:52,ry:-1.42,to:'giants'};
{const{x,z,ry}=GP,y=GP.y=H(x,z)-.3;take(x,z,9);wall(x,z,ry,8.6,5.4,y+14,-99);cover(x,z,ry,9,7);
 chunk(()=>at(x,y,z,ry,()=>{portalShape('#a9ad9c','#7f8a7c','#7fe0cf','#e9f2c0');
  /* blocks far too large for this place lie round about */
  for(const[a,b,c,w,h,d,r]of[[-10.4,.7,1.5,3.4,2.6,2.6,.3],[-11.8,.4,-2.6,2.4,1.9,2.2,1],[10.6,.9,-.6,3,3.1,2.7,-.4],[9.6,.2,3.4,2.2,1.5,1.9,.8]])box('#959b8b',2,a,b,c,w,h,d,r,.06,.08);cyl('#a9ad9c',2,12.4,1.1,3.2,1.5,1.7,3.6,12)}),600);
 portalDisc(x,y,z,ry,'#1f5a55','#6fcfbd','#f4ffe0')}
