/* The sculpted creatures and colossal monuments, packed in works.bin by tools/works. Read once, when the kingdom is first opened */
import * as T from 'three';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {put,at,tag,C} from '../world/kit.js';
import {chunk,chunks} from '../world/blocks.js';

let parts=null;
const read=buf=>{const raw=gunzipSync(new Uint8Array(buf)),n=raw[0]|raw[1]<<8|raw[2]<<16|raw[3]<<24;let o=4+n;const out={};
 for(const[name,col,kind,nv,nt,flat,has,lo,hi]of JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n)))){
  /* one column per number: 16-bit steps from the vertex before, low bytes first, then high bytes */
  const cols=lo.map((l,a)=>{const c=new Float32Array(nv),A=nv*lo.length,k=(hi[a]-l)/65535;let v=0;for(let i=0;i<nv;i++){const j=a*nv+i,z=raw[o+j]|raw[o+A+j]<<8;v=(v+(z&1?-(z+1)/2:z/2))&65535;c[i]=l+v*k}return c});o+=nv*lo.length*2;
  /* triangles: how far behind the newest vertex each corner is */
  const idx=new Uint32Array(nt*3),B=nt*3;let top=-1;for(let i=0;i<B;i++){const q=top+1-(raw[o+i]|raw[o+B+i]<<8);idx[i]=q;if(q>top)top=q}o+=B*2;
  const weave=(l)=>{const a=new Float32Array(nv*l.length);l.forEach((c,j)=>{if(c)for(let i=0;i<nv;i++)a[i*l.length+j]=c[i]});return new T.BufferAttribute(a,l.length)},g=new T.BufferGeometry(),u=has&1?3:0;
  g.setAttribute('position',weave(cols.slice(0,3)));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();g.setAttribute('uv',weave(u?cols.slice(3,5):[null,null]));if(has&2)g.setAttribute('aux',weave(cols.slice(3+(u?2:0))));(out[name]??=[]).push([g,col,kind])}
 return out};
export const loadWorks=async()=>{if(parts)return;const r=await fetch(new URL('./works.bin',import.meta.url));if(!r.ok)throw new Error('works '+r.status);parts=read(await r.arrayBuffer())};
/* a creature as one shape. paint swaps colours */
export const creature=(name,paint={})=>mergeGeometries(parts[name].map(([g,c,k])=>tag(g.clone(),C(paint[c]??c),k)));
/* a monument that stands still. mir: mirrored left to right. Beyond swap metres a much lighter copy is drawn */
const add=(name,x,y,z,s,ry,mir)=>()=>at(x,y,z,ry,()=>{for(const[g,c,k]of parts[name]){let q=g;if(mir){q=g.clone();q.scale(-1,1,1);const i=q.index.array;for(let j=0;j<i.length;j+=3){const t=i[j];i[j]=i[j+1];i[j+1]=t}const n=q.attributes.normal,p=q.attributes.position;n.needsUpdate=p.needsUpdate=true;q.computeVertexNormals()}put(q,c,k)}},s);
export const raise=(name,x,y,z,s,ry,swap,mir=false)=>{chunk(add(name,x,y,z,s,ry,mir),2600);chunk(add(name+'~',x,y,z,s,ry,mir),9001);const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap})};
/* several that stand together, as one: list of [name,x,y,z,s,ry] */
export const raiseAll=(list,swap)=>{chunk(()=>list.forEach(([n,...a])=>add(n,...a)()),2600);chunk(()=>list.forEach(([n,...a])=>add(n+'~',...a)()),9001);const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap})};
export const freeWorks=()=>{parts=null};
