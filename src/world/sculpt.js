/* Sculpted shapes made in Blender and packed in one file by tools/works. Each region has its own file, read when the region is first opened */
import * as T from 'three';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {put,at,tag,C} from './kit.js';
import {chunk,chunks} from './blocks.js';

const read=buf=>{const raw=gunzipSync(new Uint8Array(buf)),n=raw[0]|raw[1]<<8|raw[2]<<16|raw[3]<<24;let o=4+n;const out={};
 for(const[name,col,kind,nv,nt,flat,has,lo,hi]of JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n)))){
  /* one column per number: 16-bit steps from the vertex before, low bytes first, then high bytes */
  const cols=lo.map((l,a)=>{const c=new Float32Array(nv),A=nv*lo.length,k=(hi[a]-l)/65535;let v=0;for(let i=0;i<nv;i++){const j=a*nv+i,z=raw[o+j]|raw[o+A+j]<<8;v=(v+(z&1?-(z+1)/2:z/2))&65535;c[i]=l+v*k}return c});o+=nv*lo.length*2;
  /* triangles: how far behind the newest vertex each corner is */
  const idx=new Uint32Array(nt*3),B=nt*3;let top=-1;for(let i=0;i<B;i++){const q=top+1-(raw[o+i]|raw[o+B+i]<<8);idx[i]=q;if(q>top)top=q}o+=B*2;
  const weave=(l)=>{const a=new Float32Array(nv*l.length);l.forEach((c,j)=>{if(c)for(let i=0;i<nv;i++)a[i*l.length+j]=c[i]});return new T.BufferAttribute(a,l.length)},g=new T.BufferGeometry(),u=has&1?3:0;
  g.setAttribute('position',weave(cols.slice(0,3)));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();g.setAttribute('uv',weave(u?cols.slice(3,5):[null,null]));if(has&2)g.setAttribute('aux',weave(cols.slice(3+(u?2:0))));(out[name]??=[]).push([flat?sharp(g):g,col,kind])}
 return out};
/* hard edges */
const sharp=g=>{g=g.toNonIndexed();g.computeVertexNormals();const n=g.attributes.position.count,i=new Uint32Array(n);for(let k=0;k<n;k++)i[k]=k;g.setIndex(new T.BufferAttribute(i,1));return g};
const flip=g=>{const q=g.clone();q.scale(-1,1,1);const i=q.index.array;for(let j=0;j<i.length;j+=3){const t=i[j];i[j]=i[j+1];i[j+1]=t}q.attributes.normal.needsUpdate=q.attributes.position.needsUpdate=true;q.computeVertexNormals();return q};
export const sculpts=url=>{let parts=null;
 const load=async()=>{if(parts)return;const r=await fetch(url);if(!r.ok)throw new Error('sculpts '+r.status);parts=read(await r.arrayBuffer())};
 /* a creature as one shape. paint swaps colours */
 const creature=(name,paint={})=>mergeGeometries(parts[name].map(([g,c,k])=>tag(g.clone(),C(paint[c]??c),k)));
 /* the shape alone, put where the builder is. mir: mirrored left to right */
 const carve=(name,x,y,z,s,ry,mir)=>at(x,y,z,ry,()=>{for(const[g,c,k]of parts[name])put(mir?flip(g):g,c,k)},s);
 /* a monument that stands still. Beyond swap metres a much lighter copy is drawn. more: other work that belongs to it, told whether it is the light copy */
 const raise=(name,x,y,z,s,ry,swap,mir=false,more=null)=>{chunk(()=>{carve(name,x,y,z,s,ry,mir);more?.(false)},2600);chunk(()=>{carve(name+'~',x,y,z,s,ry,mir);more?.(true)},9001);const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap});return chunks.at(-1)};
 /* several that stand together, as one: list of [name,x,y,z,s,ry] */
 const raiseAll=(list,swap)=>{chunk(()=>list.forEach(a=>carve(...a)),2600);chunk(()=>list.forEach(([n,...a])=>carve(n+'~',...a)),9001);const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap})};
 return{load,partsOf:n=>parts[n],creature,carve,raise,raiseAll,free:()=>{parts=null}}};
