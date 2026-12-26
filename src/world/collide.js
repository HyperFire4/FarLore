/* Collision with the shapes you actually see. Search trees over the drawn triangles are built when the player comes near. */
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {abs,min,max,hypot,floor,V} from './palette.js';
import {FOL} from './kit.js';
import {bodies,solid,obbs} from './solids.js';
import {VARS} from './instancing.js';
import {FLOCKS} from '../forest/flock.js';

const CELL=16;let grid=new Map,all=[],movers=[];
/* things that travel, such as the flying ships. They stand in no square of the grid, so they are looked at every time; whoever moves them keeps x, y, z, r, m, inv and s right */
export const addMover=o=>{movers.push(o);ck=null;return o};
const add=o=>{o.id=all.length;all.push(o);for(let i=floor((o.x-o.r)/CELL);i<=floor((o.x+o.r)/CELL);i++)for(let j=floor((o.z-o.r)/CELL);j<=floor((o.z+o.r)/CELL);j++){const k=i*4096+j,l=grid.get(k);l?l.push(o):grid.set(k,[o])}};
/* soft[t] is 1 for triangles you can pass through: water, flowers, ferns, string lights */
export const finishBodies=()=>{for(const b of bodies){const c=b.g.boundingSphere;add({src:b,x:c.center.x,z:c.center.z,y:c.center.y,r:c.radius,m:null})}
  for(const v of VARS){if(v.air)continue;const src={g:v.g,soft:v.g.soft};v.g.computeBoundingSphere();const c=v.g.boundingSphere;for(const p of v.list){const o=V().copy(c.center).applyMatrix4(p.m);add({src,x:o.x,y:o.y,z:o.z,r:c.radius*p.s*(p.far||1),m:p.m,inv:p.m.clone().invert(),s:p.s})}}
  for(const v of FLOCKS){if(!v.col)continue;const src={g:v.col,soft:v.col.soft};v.col.computeBoundingSphere();const c=v.col.boundingSphere;for(const p of v.list){const o=V().copy(c.center).applyMatrix4(p.m);add({src,x:o.x,y:o.y,z:o.z,r:c.radius*max(p.s,p.sy??p.s),m:p.m,inv:p.m.clone().invert(),s:p.s})}}};
const tree=b=>b.src.bvh??=new MeshBVH(b.src.g,{indirect:true,targetLeafSize:8});
let leafGrid=new Map;export const finishLeaves=()=>{for(const o of FOL){if(o.s<.9)continue;for(let i=floor((o.x-o.s)/CELL);i<=floor((o.x+o.s)/CELL);i++)for(let j=floor((o.z-o.s)/CELL);j<=floor((o.z+o.s)/CELL);j++){const k=i*4096+j,l=leafGrid.get(k);l?l.push(o):leafGrid.set(k,[o])}}};

let here=[],leaves=[],hard=[],ck=null;
const gather=(x,z)=>{const k=floor(x/4)*8192+floor(z/4);if(k===ck)return;ck=k;const s=new Set,l=new Set;for(let i=floor((x-14)/CELL);i<=floor((x+14)/CELL);i++)for(let j=floor((z-14)/CELL);j<=floor((z+14)/CELL);j++){const q=i*4096+j;for(const b of grid.get(q)||[])if(hypot(b.x-x,b.z-z)<b.r+14)s.add(b);for(const o of leafGrid.get(q)||[])l.add(o)}here=[...s,...movers];leaves=[...l];
  hard=[...solid.filter(o=>o.hard&&hypot(o.x-x,o.z-z)<o.r+14),...obbs.filter(o=>o.hard&&hypot(o.x-x,o.z-z)<o.R+14)]};
/* each place has its own search grid. useWorld gives back the old one */
export const newWorld=()=>{grid=new Map;all=[];movers=[];leafGrid=new Map;ck=null};
export const useWorld=w=>{const o={grid,all,leafGrid,movers};if(w)({grid,all,leafGrid,movers=[]}=w);ck=null;here=[];leaves=[];hard=[];return o};
/* build the heaviest search trees while the loading screen is up. at: only round this spot, prepare() makes the others on the way there */
export const prebuild=(n=15000,at=null,reach=0)=>{for(const o of all)if(!o.src.bvh&&o.src.g.attributes.position.count/3>n&&(!at||hypot(o.x-at[0],o.z-at[1])-o.r<reach||o.src.g.attributes.position.count/3>36000))tree(o)};
/* build a few search trees ahead of time while the player moves about */
export const prepare=(x,z,reach=70)=>{let b=null,d=reach;for(const o of[...all,...movers]){if(o.src.bvh)continue;const q=hypot(o.x-x,o.z-z)-o.r;if(q<d){d=q;b=o}}if(b)tree(b)};

const seg=new T.Line3,bb=new T.Box3,ca=V(),cb=V(),a=V(),dir=V(),ray=new T.Ray,nm=V();let nb=null;
/* push a standing body out of anything it overlaps. Returns how deep it was */
export const push=(p,r=.3,lo=.8,hi=1.45)=>{gather(p.x,p.z);let worst=0;
  for(const o of here){if(hypot(o.x-p.x,o.z-p.z)>o.r+r||p.y>o.y+o.r||p.y+2<o.y-o.r)continue;const t=tree(o),soft=o.src.soft;
    for(let k=0;k<3;k++){seg.start.set(p.x,p.y+lo,p.z);seg.end.set(p.x,p.y+hi,p.z);let R=r;if(o.inv){seg.start.applyMatrix4(o.inv);seg.end.applyMatrix4(o.inv);R=r/o.s}
      bb.makeEmpty().expandByPoint(seg.start).expandByPoint(seg.end).expandByScalar(R);let best=R,bx=0,bz=0;
      t.shapecast({intersectsBounds:q=>q.intersectsBox(bb),intersectsTriangle:(q,i)=>{if(soft&&soft[i])return false;const d=q.closestPointToSegment(seg,ca,cb);if(d<best){let x=cb.x-ca.x,z=cb.z-ca.z;if(hypot(x,z)<1e-3){q.getNormal(a);x=a.x;z=a.z}if(hypot(x,z)<1e-3)return false;best=d;bx=x;bz=z}return false}});
      if(best>=R)break;a.set(bx,0,bz);if(o.m)a.transformDirection(o.m);else a.normalize();const e=(R-best)*(o.s||1)+.002;p.x+=a.x*e;p.z+=a.z*e;worst=max(worst,e)}}
  for(const o of leaves){const y=(p.y+.9-o.y)/o.sy;if(abs(y)>=1)continue;const R=o.s*Math.sqrt(1-y*y)*.86+r*.5,dx=p.x-o.x,dz=p.z-o.z,d=hypot(dx,dz)||1e-3;if(d<R){p.x+=dx/d*(R-d);p.z+=dz/d*(R-d);worst=max(worst,R-d)}}
  for(const o of hard){if(p.y>o.top-.1||p.y+1.8<o.bot)continue;const dx=p.x-o.x,dz=p.z-o.z;if(o.hx===undefined){const d=hypot(dx,dz)||1e-3,R=o.r+r;if(d<R){p.x+=dx/d*(R-d);p.z+=dz/d*(R-d);worst=max(worst,R-d)}continue}
    let u=dx*o.c-dz*o.s,w=dx*o.s+dz*o.c;const A=o.hx+r-abs(u),B=o.hz+r-abs(w);if(A>0&&B>0){if(A<B)u+=A*(u<0?-1:1);else w+=B*(w<0?-1:1);p.x=o.x+u*o.c+w*o.s;p.z=o.z-u*o.s+w*o.c;worst=max(worst,min(A,B))}}
  return worst};
const line=(o,x,y,z,dx,dy,dz,best,up)=>{let ok=false;ca.set(o.x-x,o.y-y,o.z-z);const t=max(0,min(best,ca.x*dx+ca.y*dy+ca.z*dz));if(hypot(ca.x-dx*t,ca.y-dy*t,ca.z-dz*t)>o.r)return best;ray.origin.set(x,y,z);ray.direction.set(dx,dy,dz);let s=1;if(o.inv){/* some are stretched in height, so one metre in there depends on the direction */ray.origin.applyMatrix4(o.inv);const e=o.inv.elements,d=ray.direction;d.set(e[0]*dx+e[4]*dy+e[8]*dz,e[1]*dx+e[5]*dy+e[9]*dz,e[2]*dx+e[6]*dy+e[10]*dz);s=1/d.length();d.multiplyScalar(s)}
    const soft=o.src.soft;tree(o).shapecast({intersectsBounds:q=>{const h=ray.intersectBox(q,ca);return!!h&&(q.containsPoint(ray.origin)||h.distanceTo(ray.origin)*s<best)},intersectsTriangle:(q,i)=>{if(soft&&soft[i])return false;const h=ray.intersectTriangle(q.a,q.b,q.c,false,ca);if(!h)return false;const d=h.distanceTo(ray.origin)*s;if(d<best){if(up&&abs(q.getNormal(cb).y)<.62)return false;best=d;ok=true;q.getNormal(nm);nb=o}return false}});return best};
/* nearest thing along a line, as a distance, or Infinity. up: only count surfaces you can stand on */
export const cast=(x,y,z,dx,dy,dz,len,up=false)=>{gather(x,z);let best=len;for(const o of here)best=line(o,x,y,z,dx,dy,dz,best,up);return best<len?best:Infinity};
/* what a body meets on its way in any direction: how far, and the way the surface faces, towards him. null when it is free */
export const strike=(x,y,z,dx,dy,dz,len)=>{const d=cast(x,y,z,dx,dy,dz,len);if(d===Infinity)return null;const n=nm.clone();if(nb.m)n.transformDirection(nb.m);if(n.x*dx+n.y*dy+n.z*dz>0)n.negate();return{d,n}};
/* the same for long lines, such as a thrown rope: first pick everything round the thrower, then look along as many lines as needed.
   Only uses search trees that are already there, so a throw never makes the picture stutter */
let far=[],crowns=[];
/* ok: which things count, all if left out */
export const lookRound=(x,y,z,len,ok)=>{far=all.filter(o=>o.src.bvh&&hypot(o.x-x,o.y-y,o.z-z)<o.r+len&&(!ok||ok(o)));crowns=FOL.filter(o=>o.s>1.6&&hypot(o.x-x,o.y-y,o.z-z)<o.s+len)};
export const castFar=(x,y,z,dx,dy,dz,len)=>{let best=len;for(const o of far)best=line(o,x,y,z,dx,dy,dz,best,false);
  for(const o of crowns){const k=o.s/o.sy,ox=x-o.x,oy=(y-o.y)*k,oz=z-o.z,ey=dy*k,a=dx*dx+ey*ey+dz*dz,b=ox*dx+oy*ey+oz*dz,c=ox*ox+oy*oy+oz*oz-o.s*o.s*.7,q=b*b-a*c;if(c<0||q<0)continue;const t=(-b-Math.sqrt(q))/a;if(t>0&&t<best)best=t}
  return best<len?best:Infinity};
/* the wall one meets along a level line: how far, and which way it faces (level, towards you). null when there is none, or when it is more of a slope */
export const wallAt=(x,y,z,dx,dz,len)=>{const d=cast(x,y,z,dx,0,dz,len);if(d===Infinity)return null;const n=nm.clone();if(nb.m)n.transformDirection(nb.m);if(abs(n.y)>.4)return null;n.y=0;n.normalize();if(n.x*dx+n.z*dz>0)n.negate();return{d,n}};
/* true when the straight line from one chest position to the next goes through something solid */
export const crosses=(x,y,z,X,Y,Z)=>{const dx=X-x,dy=Y-y,dz=Z-z,L=hypot(dx,dy,dz);return L>1e-4&&cast(x,y+1.1,z,dx/L,dy/L,dz/L,L+.02)<Infinity};
/* top of whatever is under this point, at most h above y. -Infinity when there is nothing */
export const floorAt=(x,z,y,h=.5,drop=60)=>{const d=cast(x,y+h,z,0,-1,0,drop,true);return d===Infinity?-Infinity:y+h-d};
/* what is under this point of one single thing, as a height, or -Infinity */
export const floorOf=(o,x,y,z,h=.5,drop=1.2)=>{const d=line(o,x,y+h,z,0,-1,0,drop+h,true);return d<drop+h?y+h-d:-Infinity};
/* for tests: which way the first face along a line looks. Above 0: it is seen from behind, so one stands inside of something */
export const look=import.meta.env.DEV&&((x,y,z,dx,dy,dz,len)=>{let best=len,k=0;const n=V();for(const o of all){ca.set(o.x-x,o.y-y,o.z-z);const t=max(0,min(best,ca.x*dx+ca.y*dy+ca.z*dz));if(hypot(ca.x-dx*t,ca.y-dy*t,ca.z-dz*t)>o.r)continue;ray.origin.set(x,y,z);ray.direction.set(dx,dy,dz);let s=1;if(o.inv){ray.origin.applyMatrix4(o.inv);const e=o.inv.elements,d=ray.direction;d.set(e[0]*dx+e[4]*dy+e[8]*dz,e[1]*dx+e[5]*dy+e[9]*dz,e[2]*dx+e[6]*dy+e[10]*dz);s=1/d.length();d.multiplyScalar(s)}const h=tree(o).raycastFirst(ray,T.DoubleSide);if(!h||h.distance*s>=best||o.src.soft?.[h.faceIndex])continue;best=h.distance*s;k=h.face.normal.dot(ray.direction)}return k});
export const debugBodies=()=>({all,leaves:leafGrid});
