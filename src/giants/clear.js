/* Trees that ended up in a wall are taken out again. Runs once, when everything stands and before anything is handed to the graphics card */
import * as T from 'three';
import {floor,hypot,min,max,V} from '../world/palette.js';
import {chunks} from '../world/blocks.js';
import {VARS} from '../world/instancing.js';
import {FLOCKS} from '../forest/flock.js';
import {trees} from './kit.js';

const C=8,key=(i,j)=>i*8192+j,tri=new T.Triangle,near=V(),q=V(),m=new T.Matrix4,box=new T.Box3;
export const clearTrees=()=>{const grid=new Map,kinds=trees(),hit=new Set;
 for(const v of kinds)for(const o of v.list){const e=o.m.elements,t={o,x:e[12],y:e[13],z:e[14],h:o.sy??o.s,r:.55*o.s+.25},k=key(floor(t.x/C),floor(t.z/C)),l=grid.get(k);l?l.push(t):grid.set(k,[t])}
 const around=(x0,z0,x1,z1,f)=>{for(let i=floor(x0/C);i<=floor(x1/C);i++)for(let j=floor(z0/C);j<=floor(z1/C);j++)for(const t of grid.get(key(i,j))||[])if(t.x>=x0&&t.x<=x1&&t.z>=z0&&t.z<=z1&&!hit.has(t.o))f(t)};
 /* does the trunk, from a little above its foot up to the crown, touch one of these faces? s: size of the place it is seen from */
 const test=(p,x,i0,i1,t,X,Y,Z,s)=>{const R=t.r/s,H=t.h/s;for(let i=i0;i<i1;i+=3){const a=(x?x[i]:i)*3,b=(x?x[i+1]:i+1)*3,c=(x?x[i+2]:i+2)*3;
   if(max(p[a],p[b],p[c])<X-R||min(p[a],p[b],p[c])>X+R||max(p[a+2],p[b+2],p[c+2])<Z-R||min(p[a+2],p[b+2],p[c+2])>Z+R||max(p[a+1],p[b+1],p[c+1])<Y+H*1.5||min(p[a+1],p[b+1],p[c+1])>Y+H*7)continue;
   tri.a.fromArray(p,a);tri.b.fromArray(p,b);tri.c.fromArray(p,c);for(const h of[2,4,6])if(tri.closestPointToPoint(q.set(X,Y+H*h,Z),near).distanceTo(q)<R)return true}return false};
 for(const c of chunks){if(!c.m||c.m.geometry.index)continue;const g=c.m.geometry,p=g.attributes.position.array;g.computeBoundingBox();const b=g.boundingBox;let some=false;around(b.min.x-2,b.min.z-2,b.max.x+2,b.max.z+2,()=>{some=true});if(!some)continue;
  for(let i=0;i<p.length;i+=9)around(min(p[i],p[i+3],p[i+6])-1.4,min(p[i+2],p[i+5],p[i+8])-1.4,max(p[i],p[i+3],p[i+6])+1.4,max(p[i+2],p[i+5],p[i+8])+1.4,t=>{if(test(p,null,i/3,i/3+3,t,t.x,t.y,t.z,1))hit.add(t.o)})}
 const each=(g,o)=>{if(!g.boundingBox)g.computeBoundingBox();box.copy(g.boundingBox).applyMatrix4(o.m);let inv=false;around(box.min.x-1,box.min.z-1,box.max.x+1,box.max.z+1,t=>{if(box.max.y<t.y+1||box.min.y>t.y+7*t.h)return;if(!inv){m.copy(o.m).invert();inv=true}
   const f=near.set(t.x,t.y,t.z).applyMatrix4(m),p=g.attributes.position.array;if(test(p,g.index?.array,0,g.index?g.index.count:p.length/3,t,f.x,f.y,f.z,o.s||1))hit.add(t.o)})};
 for(const v of VARS)if(!v.air)for(const o of v.list)each(v.g,o);
 for(const v of FLOCKS)if(v.r>9&&v.col&&!kinds.includes(v))for(const o of v.list)each(v.col,o);
 for(const v of kinds)v.list=v.list.filter(o=>!hit.has(o));return hit.size};
