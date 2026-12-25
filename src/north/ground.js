/* The snow, the mountains beyond it, the fjord, the river with its frozen falls, the lake of ice and the hot pools */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {S,mat} from '../world/ink.js';
import {C,tag} from '../world/kit.js';
import {covered,old,GR,H,far,paved,fjord,RIVER,LAKE,lakeE,POOLS} from './land.js';
import {K} from './kit.js';

const mesh=(p,n,u,cc,ix,k,c,shade=true)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,C(c),k);if(cc)g.setAttribute('color',new T.Float32BufferAttribute(cc,3));const m=new T.Mesh(g,mat);m.receiveShadow=shade;S.add(m);return m};
const a1=C('#f3f8ff'),a2=C('#dbe8f7'),a3=C('#e9eefb'),q=new T.Color();
const white=(x,z)=>q.copy(a1).lerp(a2,ss(-.2,.9,sin(x*.021+1)*cos(z*.024)+.3*sin(x*.06+z*.05))).lerp(a3,ss(.3,.9,sin(x*.043)*sin(z*.037)));
/* ---- ground, in tiles ---- */
export const drawGround=()=>{const{nx,nz,s,h}=GR,N=61,at=(i,j)=>h[min(nz-1,max(0,j))*nx+min(nx-1,max(0,i))];
 for(let J=0;J<nz-1;J+=N)for(let I=0;I<nx-1;I+=N){const w=min(N,nx-1-I),d=min(N,nz-1-J),p=[],n=[],u=[],cc=[],ix=[];let hi=-99;
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const a=I+i,b=J+j,x=GR.x+a*s,z=GR.z+b*s,y=at(a,b),v=V(at(a-1,b)-at(a+1,b),2*s,at(a,b-1)-at(a,b+1)).normalize();hi=max(hi,y);p.push(x,y,z);n.push(v.x,v.y,v.z);u.push(paved(x,z),0);white(x,z);cc.push(q.r,q.g,q.b);
   if(i<w&&j<d){const k=j*(w+1)+i,l=k+w+1;ix.push(k,l,k+1,l,l+1,k+1)}}
  if(hi>-6.5)mesh(p,n,u,cc,ix,K.snow,'#fff')}};
/* the land over the rooms that were cut into it */
export const drawRoofs=()=>{const{nx,nz,s}=GR,p=[],n=[],u=[],cc=[],ix=[],id=new Map,add=(i,j)=>{const k=j*nx+i;let o=id.get(k);if(o===undefined){o=p.length/3;id.set(k,o);const x=GR.x+i*s,z=GR.z+j*s,v=V(old(i-1,j)-old(i+1,j),2*s,old(i,j-1)-old(i,j+1)).normalize();p.push(x,old(i,j),z);n.push(v.x,v.y,v.z);u.push(99,0);white(x,z);cc.push(q.r,q.g,q.b)}return o};
 const todo=new Set;for(const k of GR.o.keys())for(const d of[0,1,nx,nx+1])todo.add(k-d);for(const k of todo){const i=k%nx,j=(k-i)/nx;if(covered(i,j))ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i,j+1),add(i+1,j+1),add(i+1,j))}
 mesh(p,n,u,cc,ix,K.snow,'#fff').castShadow=true};
/* the mountains further than anyone can walk: a wide ring that begins under the edge of the grid */
export const drawMountains=()=>{const x0=GR.x+4,z0=GR.z+4,x1=GR.x+(GR.nx-1)*GR.s-4,z1=GR.z+(GR.nz-1)*GR.s-4,P=[],R=40,M=260;
 for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){const a=i/M*2*PI,sx=sin(a),sz=cos(a),cx=(x0+x1)/2,cz=(z0+z1)/2,k=min((x1-cx)/max(1e-6,abs(sx)),(z1-cz)/max(1e-6,abs(sz))),o=k-(j?0:10)+1900*(j/R)**1.9,x=cx+sx*o,z=cz+sz*o;P.push(V(x,(j===1||j===0?H(min(x1,max(x0,x)),min(z1,max(z0,z)))-(j?0:9):far(x,z)),z))}
 const at=(i,j)=>P[min(R,max(0,j))*(M+1)+((i%M)+M)%M],p=[],n=[],u=[],cc=[],ix=[];
 for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){const v=P[j*(M+1)+i],e=at(i+1,j).clone().sub(at(i-1,j)),f=at(i,j+1).clone().sub(at(i,j-1)),m=f.cross(e).normalize();if(m.y<0)m.negate();p.push(v.x,v.y,v.z);n.push(m.x,m.y,m.z);u.push(99,0);white(v.x,v.z);cc.push(q.r,q.g,q.b);if(i<M&&j<R){const k=j*(M+1)+i,l=k+M+1;ix.push(k,l,k+1,l,l+1,k+1)}}
 mesh(p,n,u,cc,ix,K.snow,'#fff')};
/* a level sheet of water or ice wherever wet() is above 0. uv.x: 0 at the shore, 1 far from it */
const sheet=(x0,x1,z0,z1,s,y,wet,k,c,deep)=>{const nx=Math.ceil((x1-x0)/s),nz=Math.ceil((z1-z0)/s),p=[],n=[],u=[],ix=[],id=new Map,W=new Float32Array((nx+1)*(nz+1));for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)W[j*(nx+1)+i]=wet(x0+i*s,z0+j*s);
 const add=(i,j)=>{const t=j*(nx+1)+i;let o=id.get(t);if(o===undefined){o=p.length/3;id.set(t,o);p.push(x0+i*s,y,z0+j*s);n.push(0,1,0);u.push(min(1,max(0,W[t]/deep)),0)}return o};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const t=j*(nx+1)+i;if(max(W[t],W[t+1],W[t+nx+1],W[t+nx+2])<=0)continue;ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i+1,j),add(i,j+1),add(i+1,j+1))}
 return mesh(p,n,u,null,ix,k,c)};
export const drawWater=()=>{sheet(-160,642,20,486,6,0,(x,z)=>fjord(x,z)+9,K.fjord,'#123c5c',26);sheet(420,1500,474,2100,40,0,(x,z)=>fjord(x,z)+30,K.fjord,'#123c5c',60);
 sheet(LAKE.x-140,LAKE.x+140,LAKE.z-90,LAKE.z+90,6,LAKE.y,(x,z)=>(1.10-lakeE(x,z))*80,K.ice,'#bfe2f4',30);
 for(const[x,z,r,y]of POOLS){const g=new T.CircleGeometry(r+1.4,36).rotateX(-PI/2),uv=g.attributes.uv,o=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,1-ss(r-4,r,hypot(o.getX(i),o.getZ(i))),0);tag(g,C('#38c4c8'),K.spring);const m=new T.Mesh(g,mat);m.position.set(x,y,z);S.add(m)}
 /* the river: a ribbon. Where it drops steeply it becomes a fall */
 {const p=[],n=[],u=[],ix=[],M=6;RIVER.forEach((q,i)=>{const w=q.w+1.6,b=RIVER[min(RIVER.length-1,i+1)],a=RIVER[max(0,i-1)],st=(a.y-b.y)/max(.1,b.s-a.s);for(let j=0;j<=M;j++){const t=j/M*2-1;p.push(q.x+q.nx*w*t,q.y+(st>.5?.5*(1-t*t):.06*(1-t*t)),q.z+q.nz*w*t);n.push(0,1,0);u.push(t*w,q.s+(st>.35?40+min(1,(st-.35)*1.6)*1000*0:0));if(i<RIVER.length-1&&j<M){const e=i*(M+1)+j,f=e+M+1;ix.push(e,e+1,f,e+1,f+1,f)}}});
  const m=mesh(p,n,u,null,ix,K.river,'#2f86b4');/* the paint reads how steep it is from the shape */m.geometry.computeVertexNormals()}};
