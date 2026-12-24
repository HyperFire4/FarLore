/* Plants, stones and trees of the Spirit Forest: a few designs placed thousands of times, each design in one or two draws.
   Close ones are detailed and outlined, far ones are simple. Every one can have its own tint */
import * as T from 'three';
import {hypot,max,V} from '../world/palette.js';
import {S,cam,mat,inkM} from '../world/ink.js';
import {C,M4,fwd,put16,grow,view} from '../world/kit.js';
import {buildGeo,shadeOnly,shaded} from '../world/instancing.js';

export const FLOCKS=[];
/* near design, far design (or null), how far the near one is used, how far anything is drawn.
   o.ink: how far outlines are drawn. o.r: rough size, for the view test. o.col: simpler shape to walk into, or false to walk through */
/* o.mid: a design in between, used from nd to o.md */
export const flock=(hi,lo,nd,fd,o={})=>{const[g,h]=buildGeo(hi),v={g,h,nd,fd,md:o.md,ink:o.ink??fd,r:o.r??3,shade:o.shade??1,on:o.on,list:[]};if(lo)[v.lg,v.lh]=buildGeo(lo);if(o.mid)[v.mg,v.mh]=buildGeo(o.mid);v.col=o.col===false?null:o.col?buildGeo(o.col)[0]:g;FLOCKS.push(v);return v};
const white=C('#fff');
export const plant=(v,x,y,z,ry,s,c=white,rx=0,sy=s)=>{const o={x,y:y+v.r*sy*.5,z,s,sy,c:c.isColor?c:C(c,.05),m:M4(x,y,z,[s,sy,s],[rx,ry,0])};v.list.push(o);return o};
const I=(g,m,n,c)=>{const i=new T.InstancedMesh(g,m,n);i.frustumCulled=false;i.instanceMatrix.setUsage(T.DynamicDrawUsage);if(c)i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);i.count=0;S.add(i);return i};
export const finishFlocks=()=>{for(const v of FLOCKS){if(v.near)continue;const n=max(1,v.list.length);v.near=I(v.g,mat,n,1);v.near.castShadow=!!v.shade;shadeOnly(v.near);v.near.receiveShadow=true;v.nearI=I(v.h,inkM,n);v.nearI.instanceMatrix=v.near.instanceMatrix;if(v.lg){v.far=I(v.lg,mat,n,1);v.farI=I(v.lh,inkM,n);v.farI.instanceMatrix=v.far.instanceMatrix}if(v.mg){v.mid=I(v.mg,mat,n,1);v.midI=I(v.mh,inkM,n);v.midI.instanceMatrix=v.mid.instanceMatrix;v.mid.receiveShadow=true}}};
const late=[],lit=[];
const set=(a,c,i,o)=>{put16(a,i,o.m.elements,o.k);c[i*3]=o.c.r;c[i*3+1]=o.c.g;c[i*3+2]=o.c.b};
export const sortFlocks=()=>{const p=cam.position;const asked=new Map;for(const v of FLOCKS){/* a whole kind can be out of sight, behind a wall or above the cliffs */if(v.on){let y=asked.get(v.on);if(y===undefined)asked.set(v.on,y=v.on());if(!y){for(const k of['near','nearI','mid','midI','far','farI'])if(v[k])v[k].visible=false;continue}}let n=0,k=0,f=0,fi=0,q=0;late.length=lit.length=0;const a=v.near.instanceMatrix.array,ac=v.near.instanceColor.array,b=v.far?.instanceMatrix.array,bc=v.far?.instanceColor.array,e=v.mid?.instanceMatrix.array,ec=v.mid?.instanceColor.array;
  for(const o of v.list){const dx=o.x-p.x,dy=o.y-p.y,dz=o.z-p.z;if(dx>v.fd||dx<-v.fd||dz>v.fd||dz<-v.fd)continue;const d=hypot(dx,dy,dz),R=v.r*max(o.s,o.sy??o.s);if(d>v.fd||d>R*2+14&&dx*fwd.x+dy*fwd.y+dz*fwd.z<d*view.k-R*1.3)continue;
   o.k=grow(d,v.fd);if(!b||d<v.nd){if(v.shade&&shaded(o,R))set(a,ac,n++,o);else(d<v.ink?lit:late).push(o)}else if(e&&d<v.md)set(e,ec,q++,o);else if(d<v.ink)set(b,bc,f++,o);else late.push(o)}
  v.near.sh=n;for(const o of lit)set(a,ac,n++,o);k=n;fi=f;for(const o of late)if(b)set(b,bc,f++,o);else set(a,ac,n++,o);
  v.near.count=n;v.nearI.count=k;v.near.visible=n>0;v.nearI.visible=k>0;if(n)v.near.instanceMatrix.needsUpdate=v.near.instanceColor.needsUpdate=true;
  if(e){v.mid.count=v.midI.count=q;v.mid.visible=v.midI.visible=q>0;if(q)v.mid.instanceMatrix.needsUpdate=v.mid.instanceColor.needsUpdate=true}
  if(b){v.far.count=f;v.farI.count=fi;v.far.visible=f>0;v.farI.visible=fi>0;if(f)v.far.instanceMatrix.needsUpdate=v.far.instanceColor.needsUpdate=true}}};
