/* Where the first two portals of the town once stood. They now stand with all the others in the Grove of Portals, see forest/grove.js.
   By the library there is a small garden pavilion, and by the lake road the great stones that were brought from the City of the Giants still lie about */
import {H} from './land.js';
import {at,box,cyl} from './kit.js';
import {chunk,pavilion} from './blocks.js';
import {cover} from './solids.js';
import {take} from './instancing.js';

{const x=-36,z=-377,ry=1.13;take(x,z,8);cover(x,z,ry,7,4.6);chunk(()=>pavilion(x,H(x,z),z,1,'#1fa7a8'),600)}
{const x=19,z=52,ry=-1.42,y=H(x,z)-.3;take(x,z,9);cover(x,z,ry,9,7);
 chunk(()=>at(x,y,z,ry,()=>{for(const[a,b,c,w,h,d,r]of[[-3.4,.7,1.5,3.4,2.6,2.6,.3],[-4.8,.4,-2.6,2.4,1.9,2.2,1],[3.6,.9,-.6,3,3.1,2.7,-.4],[2.6,.2,3.4,2.2,1.5,1.9,.8]])box('#959b8b',2,a,b,c,w,h,d,r,.06,.08);cyl('#a9ad9c',2,5.4,1.1,3.2,1.5,1.7,3.6,12)}),600)}
