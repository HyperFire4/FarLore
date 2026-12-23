/* The great statues: sculpted from a real human body with simulated cloth, and packed in statues.bin.
   The body data comes from MakeHuman (CC0). Read once, when the kingdom is first opened */
import * as T from 'three';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {put,at} from '../world/kit.js';
import {chunk,chunks} from '../world/blocks.js';

let parts=null;
const read=buf=>{const raw=gunzipSync(new Uint8Array(buf)),n=raw[0]|raw[1]<<8|raw[2]<<16|raw[3]<<24;let o=4+n;const out={};
 for(const[st,col,nv,nt,flat,lo,hi]of JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n)))){
  /* positions: three columns of 16-bit steps from the vertex before, low bytes first, then high bytes */
  const pos=new Float32Array(nv*3),A=nv*3;for(let a=0;a<3;a++){let v=0;const k=(hi[a]-lo[a])/65535;for(let i=0;i<nv;i++){const j=a*nv+i,z=raw[o+j]|raw[o+A+j]<<8;v=(v+(z&1?-(z+1)/2:z/2))&65535;pos[i*3+a]=lo[a]+v*k}}o+=A*2;
  /* triangles: how far behind the newest vertex each corner is */
  const idx=new Uint32Array(nt*3),B=nt*3;let top=-1;for(let i=0;i<B;i++){const q=top+1-(raw[o+i]|raw[o+B+i]<<8);idx[i]=q;if(q>top)top=q}o+=B*2;
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));if(flat)g=g.toNonIndexed();g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));(out[st]??=[]).push([g,col])}
 return out};
export const loadStatues=async()=>{if(parts)return;const r=await fetch(new URL('./statues.bin',import.meta.url));if(!r.ok)throw new Error('statues '+r.status);parts=read(await r.arrayBuffer())};
/* stand one at x,y,z, facing +z. Beyond `swap` metres a much lighter copy is drawn instead */
const add=(name,x,y,z,s)=>()=>at(x,y,z,0,()=>{for(const[g,c]of parts[name])put(g,c,10)},s);
export const stand=(name,x,y,z,s,swap)=>{chunk(add(name,x,y,z,s),2600);chunk(add(name+'~',x,y,z,s),9001);const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap})};
/* the shapes are copied into the world, so the originals can go once all three stand */
export const freeStatues=()=>{parts=null};
