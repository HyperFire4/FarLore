/* Hanging moss and creepers. They are first put roughly where they should grow. When all walls stand, every one looks for
   the stone behind it and takes root there: it is moved onto the face, moved along if part of it would hang past an edge,
   lowered if the wall has crumbled away, and left out when there is no stone near at all */
import {abs,min,max,hypot} from '../world/palette.js';
import {cast} from '../world/collide.js';
import {H} from './land.js';

const SPOTS=[-.34,0,.34];
export const takeRoot=kinds=>{let gone=0,moved=0;for(const v of kinds)v.list=v.list.filter(o=>{const e=o.m.elements,k=o.s,W=v.wide*k,l=hypot(e[8],e[10])||1,nx=e[8]/l,nz=e[10]/l,X=e[12],Y=e[13],Z=e[14];
  /* how far in front of the first place the stone is, at u along the wall and at height y. null: none */
  const face=(u,y)=>{for(const R of[4.5,1.6]){const x=X+nz*u+nx*R,z=Z-nx*u+nz*R,d=cast(x,y,z,-nx,0,-nz,R+9);if(d<Infinity&&d>.05)return R-d}return null};
  for(let dy=0;dy<=18;dy+=dy<4?1:2){let u=0,q=1;for(let t=0;t<4;t++){const y=Y-dy-.35*k*q,f=SPOTS.map(a=>face(u+a*W*q,y)),ok=f.map(a=>a!==null);if(!ok[1]&&!ok[0]&&!ok[2]||y-H(X,Z)<v.long*k*.6)break;
    const hi=max(...f.map(a=>a??-99)),good=f.map(a=>a!==null&&hi-a<1.1*k*q);
    if(good[0]&&good[1]&&good[2]){const s=k*q,x=X+nz*u+nx*(hi+.04),z=Z-nx*u+nz*(hi+.04);if(q<1)for(let i=0;i<11;i++)if(i%4<3)e[i]*=q;e[12]=x;e[13]=Y-dy;e[14]=z;o.x=x;o.z=z;o.y+=-dy;o.s=s;if(dy||u||q<1||abs(hi)>.5)moved++;return true}
    /* towards the side that holds, and a little smaller */
    u+=((good[2]?1:0)-(good[0]?1:0))*W*q*.26;q*=.78}}
  gone++;return false});if(import.meta.env.DEV)console.info('hanging plants',kinds.reduce((a,v)=>a+v.list.length,0),'moved',moved,'left out',gone)};
