/* The far world. Everything built in place gets a simpler twin that takes over at a distance, so nothing has to vanish.
   All twins of a region are drawn together, in one go for the shapes and one for their outlines */
import * as T from 'three';
import {min,max,hypot} from './palette.js';
import {S,mat,inkM,wear} from './ink.js';

/* corners that fall into the same small cube become one corner. Triangles that shrink to nothing are left out.
   want: gives false when less surface than this would be left, before the costly rest is done */
export const coarse=(g,ink,cell,want=0)=>{const P=g.attributes.position.array,N=P.length/3,o=g.boundingSphere.center,r=g.boundingSphere.radius+cell*2,ox=o.x-r,oy=o.y-r,oz=o.z-r,W=Math.ceil(2*r/cell)+3,at=new Map,id=new Int32Array(N),sum=[];
 const key=(x,y,z)=>((Math.floor((x-ox)/cell)*W)+Math.floor((y-oy)/cell))*W+Math.floor((z-oz)/cell);
 for(let i=0;i<N;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],k=key(x,y,z);let n=at.get(k);if(n===undefined){n=sum.length/4;at.set(k,n);sum.push(0,0,0,0)}id[i]=n;sum[n*4]+=x;sum[n*4+1]+=y;sum[n*4+2]+=z;sum[n*4+3]++}
 const M=sum.length/4,seen=new Map,keep=[];let turned=0;const once=(a,b,c)=>{if(a===b||b===c||a===c)return false;const l=min(a,b,c),h=max(a,b,c),m=a+b+c-l-h,odd=l===a?m===c:l===b?m===a:m===b,k=((l*M+m)*M+h)*2;/* the same face turned the other way counts as another one */if(seen.has(k+odd))return false;seen.set(k+odd,1);turned=k+!odd;return true};
 for(let i=0;i<N;i+=3)if(once(id[i],id[i+1],id[i+2])&&!seen.has(turned))keep.push(i);if(!keep.length)return null;
 if(want){let s=0;for(const i of keep){const a=id[i]*4,b=id[i+1]*4,c=id[i+2]*4,u=sum[a+3],v=sum[b+3],w=sum[c+3],x=sum[a]/u,y=sum[a+1]/u,z=sum[a+2]/u,bx=sum[b]/v-x,by=sum[b+1]/v-y,bz=sum[b+2]/v-z,dx=sum[c]/w-x,dy=sum[c+1]/w-y,dz=sum[c+2]/w-z;s+=hypot(by*dz-bz*dy,bz*dx-bx*dz,bx*dy-by*dx)}if(s<=want)return false}
 const out=new T.BufferGeometry(),n=keep.length*3;for(const[k,s]of[['position',3],['normal',3],['uv',2],['color',3],['kind',1]]){const a=g.attributes[k].array,b=new Float32Array(n*s);keep.forEach((i,t)=>{if(k==='position')for(let j=0;j<3;j++){const q=id[i+j]*4,w=sum[q+3];b[t*9+j*3]=sum[q]/w;b[t*9+j*3+1]=sum[q+1]/w;b[t*9+j*3+2]=sum[q+2]/w}else for(let j=0;j<3*s;j++)b[t*3*s+j]=a[i*s+j]});out.setAttribute(k,new T.BufferAttribute(b,s))}
 /* the outline follows the same corners */
 let line=null;const I=ink?.index?.array;if(I?.length){const p=ink.attributes.position.array,q=ink.attributes.normal.array,m=p.length/3,ii=new Int32Array(m).fill(-1),nn=new Float32Array(M*3);for(let i=0;i<m;i++){const x=q[i*3],y=q[i*3+1],z=q[i*3+2],l=hypot(x,y,z);if(Math.abs(l-1)>.3)continue;const c=at.get(key(p[i*3],p[i*3+1],p[i*3+2]));if(c===undefined)continue;ii[i]=c;nn[c*3]+=x;nn[c*3+1]+=y;nn[c*3+2]+=z}
  /* something thin that has become flat has two faces back to back. Its outline would cover it, so both go */
  seen.clear();let idx=[];const F=[],sig=[];for(let i=0;i<I.length;i+=3){const a=ii[I[i]],b=ii[I[i+1]],c=ii[I[i+2]];if(a>=0&&b>=0&&c>=0&&once(a,b,c)){F.push(a,b,c);sig.push(turned)}}
  sig.forEach((k,i)=>{if(!seen.has(k))idx.push(F[i*3],F[i*3+1],F[i*3+2])});
  if(idx.length){const u=new Map,v=[],w=[],J=idx.map(c=>{let k=u.get(c);if(k===undefined){k=v.length/3;u.set(c,k);const s=sum[c*4+3],l=hypot(nn[c*3],nn[c*3+1],nn[c*3+2])||1;v.push(sum[c*4]/s,sum[c*4+1]/s,sum[c*4+2]/s);w.push(nn[c*3]/l,nn[c*3+1]/l,nn[c*3+2]/l)}return k});line=new T.BufferGeometry();line.setAttribute('position',new T.Float32BufferAttribute(v,3));line.setAttribute('normal',new T.Float32BufferAttribute(w,3));line.setIndex(J)}}
 return[out,line]};

/* thin things such as nets and rails would shrink away. Try finer cubes until most of the surface is still there */
const area=g=>{const p=g.attributes.position.array;let s=0;for(let i=0;i<p.length;i+=9){const a=p[i+3]-p[i],b=p[i+4]-p[i+1],c=p[i+5]-p[i+2],d=p[i+6]-p[i],e=p[i+7]-p[i+1],f=p[i+8]-p[i+2];s+=hypot(b*f-c*e,c*d-a*f,a*e-b*d)}return s};
const simple=(c,cell)=>{const want=area(c.m.geometry)*.86;for(let k=0;k<4;k++,cell*=.5){const q=coarse(c.m.geometry,c.i?.geometry,cell,k<3?want:0);if(q)return q}return null};

/* far outlines sit a touch further back, so they never lie over a pool, a lava stream or a banner */
export const farInk=inkM.clone();farInk.color=inkM.color;farInk.onBeforeCompile=inkM.onBeforeCompile;farInk.polygonOffset=true;farInk.polygonOffsetFactor=1;farInk.polygonOffsetUnits=4;wear(farInk);
const batch=(list,m)=>{let v=0,i=0;for(const[,g]of list){v+=g.attributes.position.count;i+=g.index?.count??0}const B=new T.BatchedMesh(list.length,v,i||undefined,m);B.sortObjects=false;B.frustumCulled=false;for(const[c,g,k]of list){const id=B.addInstance(B.addGeometry(g));B.setMatrixAt(id,ONE);B.setVisibleAt(id,false);c.twin[k]=id}S.add(B);return B},ONE=new T.Matrix4();
export const buildTwins=chunks=>{const A=[],B=[];for(const c of chunks){if(!c.m||c.spi||c.lo||c.far>=3000||!c.m.geometry.attributes.uv)continue;const r=c.c.radius,swap=c.near??min(c.far*.92,max(170,r*4+110)),q=simple(c,c.cell??max(.24,swap*.0016));if(!q)continue;c.twin={swap,a:-1,b:-1};A.push([c,q[0],'a']);if(q[1])B.push([c,q[1],'b'])}
 if(!A.length)return;const a=batch(A,mat),b=B.length?batch(B,farInk):null;a.receiveShadow=true;for(const c of chunks)if(c.twin){c.twin.A=a;c.twin.B=b;c.twin.on=c.twin.ink=false}};
/* what looks smaller than this is left out */
export const FAR={cut:.003};
/* true when the twin stands in for the real thing. d: distance to its edge */
export const useTwin=(c,d)=>{const t=c.twin,on=d>t.swap,show=on&&c.c.radius>d*FAR.cut,ink=show&&d<340;if(show!==t.on){t.on=show;t.A.setVisibleAt(t.a,show)}if(t.b>=0&&ink!==t.ink){t.ink=ink;t.B.setVisibleAt(t.b,ink)}return on};
