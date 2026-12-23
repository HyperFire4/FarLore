/* The ground, the cliffs beyond the wall, still water and falling water */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,V} from '../world/palette.js';
import {S,U,mat} from '../world/ink.js';
import {C,M4,tag,put,soft} from '../world/kit.js';
import {GR,H,raw,out,paved,RING,STREET,LAKE,TARN,TARNY,PIT} from './land.js';
import {GROUND,STILL,CLIFF} from './kit.js';

const grassy=(x,z,q,c1,c2,c3)=>q.copy(c1).lerp(c3,ss(-.3,.8,sin(x*.019+1)*cos(z*.021)+.3*sin(x*.05+z*.043))).lerp(c2,ss(.2,.9,sin(x*.037)*sin(z*.031+2)));
const mesh=(p,n,u,cc,ix,k,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,c,k);if(cc)g.setAttribute('color',new T.Float32BufferAttribute(cc,3));const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m);return m};
/* ---- ground, in tiles. Far from the player's side of the wall it can be coarser ---- */
export const drawGround=()=>{const{nx,nz,s,h}=GR,N=57,at=(i,j)=>h[min(nz-1,max(0,j))*nx+min(nx-1,max(0,i))],c1=C('#687f54'),c2=C('#526b42'),c3=C('#7e8c60'),q=new T.Color();
 for(let J=0;J<nz-1;J+=N)for(let I=0;I<nx-1;I+=N){const mx=GR.x+(I+N/2)*s,mz=GR.z+(J+N/2)*s,o=out(mx,mz),step=o>170&&!(mz>400&&abs(mx)<260)?3:1,w=min(N,nx-1-I),d=min(N,nz-1-J),p=[],n=[],u=[],cc=[],ix=[],A=[],B=[];for(let i=0;i<w;i+=step)A.push(i);A.push(w);for(let j=0;j<d;j+=step)B.push(j);B.push(d);
  for(const[b,j]of B.entries())for(const[a,i]of A.entries()){const X=I+i,Z=J+j,x=GR.x+X*s,z=GR.z+Z*s,y=at(X,Z),v=V(at(X-1,Z)-at(X+1,Z),2*s,at(X,Z-1)-at(X,Z+1)).normalize(),e=out(x,z);p.push(x,y,z);n.push(v.x,v.y,v.z);u.push(paved(x,z),max(e>60?.35:0,y<-1&&y>-20?.5:0));
   grassy(x,z,q,c1,c2,c3);cc.push(q.r,q.g,q.b);if(a<A.length-1&&b<B.length-1){const k=b*A.length+a,l=k+A.length;ix.push(k,l,k+1,l,l+1,k+1)}}
  mesh(p,n,u,cc,ix,GROUND,c1)}
 /* mountains round about, further than anyone can walk */
 const R=24,M=112,p=[],n=[],u=[],cc=[],ix=[],pt=(i,j)=>{const a=i/M*2*PI,t=j/R,X=sin(a),Z=cos(a),r=mix(760,3000,t**1.7),x=RING.x+X*r*.98,z=RING.z+150*0+Z*r*1.08,ins=x>GR.x&&x<GR.x+(GR.nx-1)*s&&z>GR.z&&z<GR.z+(GR.nz-1)*s;const v=V(x,raw(x,z)-(ins?25:0),z);v.ins=ins;return v};
 const P=[];for(let j=0;j<=R;j++)for(let i=0;i<=M;i++)P.push(pt(i,j));const G=(i,j)=>P[min(R,max(0,j))*(M+1)+(i+M)%M];for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){const v=P[j*(M+1)+i],e=G(i+1,j).clone().sub(G(i-1,j)),f=G(i,j+1).clone().sub(G(i,j-1)),m=f.cross(e).normalize();if(m.y<0)m.negate();p.push(v.x,v.y,v.z);n.push(m.x,m.y,m.z);u.push(9,.35);grassy(v.x,v.z,q,c1,c2,c3);cc.push(q.r,q.g,q.b);if(i<M&&j<R&&[v,P[j*(M+1)+i+1],P[(j+1)*(M+1)+i],P[(j+1)*(M+1)+i+1]].some(e=>!e.ins)){const k=j*(M+1)+i,l=k+M+1;ix.push(k,l,k+1,l,l+1,k+1)}}
 mesh(p,n,u,cc,ix,GROUND,c1)};
/* ---- still water. uv.x: 1 at the shore ---- */
export const drawWater=()=>{const s=8,x0=-256,x1=256,z0=-492,z1=328,nx=(x1-x0)/s,nz=(z1-z0)/s,p=[],n=[],u=[],ix=[],id=new Map,add=(i,j)=>{const k=j*(nx+1)+i;let q=id.get(k);if(q===undefined){q=p.length/3;id.set(k,q);const x=x0+i*s,z=z0+j*s;p.push(x,0,z);n.push(0,1,0);let e=1;for(const[a,b]of[[0,0],[6,0],[-6,0],[0,6],[0,-6]])e=min(e,ss(0,-3.4,H(x+a,z+b)));u.push(1-e,0)}return q};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let wet=false;for(const a of[0,.5,1])for(const b of[0,.5,1])if(H(x0+(i+a)*s,z0+(j+b)*s)<.2)wet=true;if(!wet)continue;ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i+1,j),add(i,j+1),add(i+1,j+1))}
 mesh(p,n,u,null,ix,STILL,C('#0c2a28'));
 for(const[x,y,z,r]of[[TARN.x,TARNY,TARN.z,TARN.r-1],[PIT.x,PIT.deep+2.4,PIT.z,PIT.r]]){const g=new T.CircleGeometry(r,48).rotateX(-PI/2),q=g.attributes.uv,o=g.attributes.position;for(let i=0;i<q.count;i++)q.setXY(i,ss(r-5,r,hypot(o.getX(i),o.getZ(i))),0);tag(g,C('#0c2a28'),STILL);const m=new T.Mesh(g,mat);m.position.set(x,y,z);S.add(m)}};
/* white water falling from x,y,z towards dir */
export const fall=(x,y,z,w,h,dir=0,o=2)=>{const g=new T.PlaneGeometry(w,h,5,12),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/h,X=p.getX(i)/w*2;p.setXYZ(i,p.getX(i)*(1+.25*v+.06*sin(v*9+X*3)),-v*h,o*Math.sqrt(max(0,v))+.5*(1-X*X)+.2);u.setXY(i,(X*.5+.5)*w/14,1-v*h/34)}g.computeVertexNormals();soft(()=>put(g,'#cfe6e2',40,M4(x,y,z,[1,1,1],[0,dir,0])))};
