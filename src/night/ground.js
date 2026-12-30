/* The ground of the city, the land over the rooms below it, the black river, and the land that goes on under the fog */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,ss,V} from '../world/palette.js';
import {S,mat} from '../world/ink.js';
import {C,tag} from '../world/kit.js';
import {covered,old,GR,H,far,paved,urban,gorge,RIVER_Y} from './land.js';
import {K} from './kit.js';

export const mesh=(p,n,u,ix,k,c,shade=true)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,C(c),k);const m=new T.Mesh(g,mat);m.receiveShadow=shade;S.add(m);return m};
/* in tiles, so that what lies behind him is not drawn. What nobody can see through the fog, the deep of the gorge, stays in */
export const drawGround=()=>{const{nx,nz,s,h}=GR,N=61,at=(i,j)=>h[min(nz-1,max(0,j))*nx+min(nx-1,max(0,i))];
 for(let J=0;J<nz-1;J+=N)for(let I=0;I<nx-1;I+=N){const w=min(N,nx-1-I),d=min(N,nz-1-J),p=[],n=[],u=[],ix=[];
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const a=I+i,b=J+j,x=GR.x+a*s,z=GR.z+b*s,y=at(a,b),v=V(at(a-1,b)-at(a+1,b),2*s,at(a,b-1)-at(a,b+1)).normalize();p.push(x,y,z);n.push(v.x,v.y,v.z);u.push(paved(x,z),urban(x,z));
   if(i<w&&j<d){const k=j*(w+1)+i,l=k+w+1;ix.push(k,l,k+1,l,l+1,k+1)}}
  mesh(p,n,u,ix,K.ground,'#3a4048')}};
export const drawRoofs=()=>{const{nx,nz,s}=GR,p=[],n=[],u=[],ix=[],id=new Map,add=(i,j)=>{const k=j*nx+i;let o=id.get(k);if(o===undefined){o=p.length/3;id.set(k,o);const x=GR.x+i*s,z=GR.z+j*s,v=V(old(i-1,j)-old(i+1,j),2*s,old(i,j-1)-old(i,j+1)).normalize();p.push(x,old(i,j),z);n.push(v.x,v.y,v.z);u.push(paved(x,z)<0?4:paved(x,z),1)}return o};
 const todo=new Set;for(const k of GR.o.keys())for(const d of[0,1,nx,nx+1])todo.add(k-d);for(const k of todo){const i=k%nx,j=(k-i)/nx;if(covered(i,j))ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i,j+1),add(i+1,j+1),add(i+1,j))}
 mesh(p,n,u,ix,K.ground,'#3a4048').castShadow=true};
/* a wide ring that begins under the edge of the grid */
export const drawBeyond=()=>{const x0=GR.x+4,z0=GR.z+4,x1=GR.x+(GR.nx-1)*GR.s-4,z1=GR.z+(GR.nz-1)*GR.s-4,R=14,M=120,p=[],n=[],u=[],ix=[];
 for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){const a=i/M*2*PI,sx=sin(a),sz=cos(a),cx=(x0+x1)/2,cz=(z0+z1)/2,k=min((x1-cx)/max(1e-6,abs(sx)),(z1-cz)/max(1e-6,abs(sz))),o=k-(j?0:10)+1500*(j/R)**1.7,x=cx+sx*o,z=cz+sz*o;p.push(x,j<2?H(min(x1,max(x0,x)),min(z1,max(z0,z)))-(j?0:9):far(x,z),z);n.push(0,1,0);u.push(99,0);if(i<M&&j<R){const k=j*(M+1)+i,l=k+M+1;ix.push(k,l,k+1,l,l+1,k+1)}}
 mesh(p,n,u,ix,K.ground,'#3a4048')};
/* a level sheet of water wherever wet() is above 0. uv.x: 0 at the bank */
export const sheet=(x0,x1,z0,z1,s,y,wet,k,c,deep)=>{const nx=Math.ceil((x1-x0)/s),nz=Math.ceil((z1-z0)/s),p=[],n=[],u=[],ix=[],id=new Map,W=new Float32Array((nx+1)*(nz+1));for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)W[j*(nx+1)+i]=wet(x0+i*s,z0+j*s);
 const add=(i,j)=>{const t=j*(nx+1)+i;let o=id.get(t);if(o===undefined){o=p.length/3;id.set(t,o);p.push(x0+i*s,y,z0+j*s);n.push(0,1,0);u.push(min(1,max(0,W[t]/deep)),0)}return o};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const t=j*(nx+1)+i;if(max(W[t],W[t+1],W[t+nx+1],W[t+nx+2])<=0)continue;ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i+1,j),add(i,j+1),add(i+1,j+1))}
 return mesh(p,n,u,ix,k,c)};
export const drawRiver=()=>sheet(-644,470,-659,420,9,RIVER_Y+1,(x,z)=>-5-gorge(x,z)[0],K.river,'#0a1220',24);
