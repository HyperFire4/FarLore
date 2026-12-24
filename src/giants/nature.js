/* The ground, the cliffs beyond the wall, still water and falling water */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,V} from '../world/palette.js';
import {S,U,mat} from '../world/ink.js';
import {C,M4,tag,put,soft} from '../world/kit.js';
import {GR,GW,inGR,H,raw,out,paved,canal,beyond,across,narrow,ring,RING,OUTER,TOWER,STREET,LAKE,TARN,TARNY,PIT,RIM,WIDE,RIVER,CANAL,SPOKES} from './land.js';
import {GROUND,STILL,CLIFF} from './kit.js';

const grassy=(x,z,q,c1,c2,c3)=>q.copy(c1).lerp(c3,ss(-.3,.8,sin(x*.019+1)*cos(z*.021)+.3*sin(x*.05+z*.043))).lerp(c2,ss(.2,.9,sin(x*.037)*sin(z*.031+2)));
const mesh=(p,n,u,cc,ix,k,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,c,k);if(cc)g.setAttribute('color',new T.Float32BufferAttribute(cc,3));const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m);return m};
/* ---- ground, in tiles. Each tile has three versions: fine underfoot, plainer further off, very plain in the distance. The fine ones are
   made when the traveller comes near and only a few dozen exist at a time. All of it is one draw ---- */
const c1=C('#687f54'),c2=C('#526b42'),c3=C('#7e8c60'),q0=new T.Color();
let G=null;const TILES=[],POOL=[];
const patch=(g,I,J,N,step,drop)=>{const{nx,nz,s,h}=g,at=(i,j)=>h[min(nz-1,max(0,j))*nx+min(nx-1,max(0,i))],w=N/step,p=[],n=[],u=[],cc=[],ix=[],wide=g===GW;
 const add=(X,Z,dy)=>{const x=g.x+X*s,z=g.z+Z*s,y=at(X,Z),v=V(at(X-step,Z)-at(X+step,Z),2*s*step,at(X,Z-step)-at(X,Z+step)).normalize(),e=out(x,z);p.push(x,y-dy,z);n.push(v.x,v.y,v.z);u.push(paved(x,z),max(e>60?.30:0,y<-1&&y>-20?.5:0));grassy(x,z,q0,c1,c2,c3);cc.push(q0.r,q0.g,q0.b)};
 for(let j=0;j<=w;j++)for(let i=0;i<=w;i++)add(I+i*step,J+j*step,0);
 const face=(a,b,c)=>ix.push(a,b,c),inside=(i,j)=>wide&&inGR(g.x+(I+i*step+step/2)*s,g.z+(J+j*step+step/2)*s);
 for(let j=0;j<w;j++)for(let i=0;i<w;i++)if(!inside(i,j)){const k=j*(w+1)+i,l=k+w+1;face(k,l,k+1);face(l,l+1,k+1)}
 /* an apron round the edge closes the gap to a plainer neighbour */
 const ring=[];for(let i=0;i<w;i++)ring.push([i,0]);for(let i=0;i<w;i++)ring.push([w,i]);for(let i=w;i>0;i--)ring.push([i,w]);for(let i=w;i>0;i--)ring.push([0,i]);const o=p.length/3;for(const[i,j]of ring)add(I+i*step,J+j*step,drop);ring.forEach(([i,j],k)=>{const m=(k+1)%ring.length,a=j*(w+1)+i,b=ring[m][1]*(w+1)+ring[m][0];if(inside(min(w-1,min(i,ring[m][0])),min(w-1,min(j,ring[m][1]))))return;face(a,b,o+k);face(b,o+m,o+k)});
 const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(p,3));r.setAttribute('normal',new T.Float32BufferAttribute(n,3));r.setAttribute('uv',new T.Float32BufferAttribute(u,2));r.setAttribute('color',new T.Float32BufferAttribute(cc,3));r.setAttribute('kind',new T.Float32BufferAttribute(new Float32Array(p.length/3).fill(GROUND),1));r.setIndex(new T.BufferAttribute(new Uint32Array(ix),1));r.computeBoundingSphere();return r};
/* grid, cells per tile, steps of the three versions, up to where each is used, depth of the apron, how many fine ones exist at once */
const SORTS=[[GR,48,[1,2,4],[330,1300],50,34],[GW,66,[1,3,6],[260,1300],26,12]];
export const drawGround=()=>{TILES.length=POOL.length=0;const list=[];let nv=0,ni=0;const sizes=(N,st)=>{const w=N/st;return[(w+1)**2+4*w,w*w*6+w*24]};
 for(const[g,N,st,far,drop,many]of SORTS){for(let J=0;J<g.nz-1;J+=N)for(let I=0;I<g.nx-1;I+=N){const x0=g.x+I*g.s,z0=g.z+J*g.s,l=N*g.s;if(g===GW&&inGR(x0+1,z0+1)&&inGR(x0+l-1,z0+l-1))continue;const t={g,I,J,N,st,far,drop,x:x0+l/2,z:z0+l/2,r:l/2,id:[],lv:-1,slot:null};TILES.push(t);for(const k of[1,2]){const e=patch(g,I,J,N,st[k],drop);list.push([t,k,e]);nv+=e.attributes.position.count;ni+=e.index.count}}const[a,b]=sizes(N,st[0]);nv+=a*many;ni+=b*many}
 G=new T.BatchedMesh(list.length+POOLN,nv,ni,mat);G.sortObjects=false;G.frustumCulled=false;G.receiveShadow=true;const one=new T.Matrix4();const inst=(e,a,b)=>{const id=G.addInstance(G.addGeometry(e,a,b));G.setMatrixAt(id,one);G.setVisibleAt(id,false);return id};
 for(const[t,k,e]of list)t.id[k]=inst(e);
 for(const s of SORTS){const[g,N,st,,,many]=s,[a,b]=sizes(N,st[0]);for(let i=0;i<many;i++)POOL.push({g,geo:G._geometryCount,id:inst(empty(),a,b),t:null,used:0})}
 S.add(G)};
const POOLN=SORTS.reduce((a,s)=>a+s[5],0),empty=()=>{const g=new T.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2],['color',3],['kind',1]])g.setAttribute(k,new T.Float32BufferAttribute(new Float32Array(9*n),n));g.setIndex(new T.BufferAttribute(new Uint32Array(3),1));g.boundingSphere=new T.Sphere(V(0,0,0),1);return g};
/* which version of each tile is drawn. Close to the eye fine ones are made, one at a time while walking, all at once after a jump */
let last=V(1e9,0,0),clock=0;export const moveGround=p=>{if(!G)return;const jump=p.distanceTo(last)>150;last.copy(p);clock++;if(!jump&&clock%3)return;const want=[];
 for(const t of TILES){const d=hypot(max(0,abs(p.x-t.x)-t.r),max(0,abs(p.z-t.z)-t.r),(p.y>60?p.y-60:0)*.7);t.d=d;let lv=d<t.far[0]?0:d<t.far[1]?1:2;if(lv===0){if(t.slot)t.slot.used=clock;else{want.push(t);lv=1}}show(t,lv)}
 want.sort((a,b)=>a.d-b.d);for(const t of want.slice(0,jump?99:1)){let s=null;for(const o of POOL)if(o.g===t.g&&(!o.t||o.t.lv!==0)&&(!s||(o.t?o.used:-1)<(s.t?s.used:-1)))s=o;if(!s)continue;if(s.t)s.t.slot=null;const e=patch(t.g,t.I,t.J,t.N,t.st[0],t.drop);G.setGeometryAt(s.geo,e);s.t=t;s.used=clock;t.slot=s;show(t,0)}};
const show=(t,lv)=>{if(t.lv===lv&&(lv||t.on===t.slot))return;if(t.lv===0&&t.on)G.setVisibleAt(t.on.id,false);else if(t.lv>0)G.setVisibleAt(t.id[t.lv],false);t.lv=lv;t.on=lv?null:t.slot;G.setVisibleAt(lv?t.id[lv]:t.slot.id,true)};
/* the mountains outside the great wall, further than anyone can walk */
export const drawMountains=()=>{const R=30,M=168,p=[],n=[],u=[],cc=[],ix=[],P=[],q=q0;for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){const a=i/M*2*PI,o=mix(-20,7000,(j/R)**2.1),x=OUTER.x+sin(a)*(OUTER.rx+o),z=OUTER.z+cos(a)*(OUTER.rz+o),ins=x>GW.x&&x<-GW.x&&z>GW.z&&z<GW.z+(GW.nz-1)*GW.s,v=V(x,raw(x,z)-(ins?26:0),z);v.ins=ins;P.push(v)}
 const Q=(i,j)=>P[min(R,max(0,j))*(M+1)+(i+M)%M];for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){const v=P[j*(M+1)+i],e=Q(i+1,j).clone().sub(Q(i-1,j)),f=Q(i,j+1).clone().sub(Q(i,j-1)),m=f.cross(e).normalize();if(m.y<0)m.negate();p.push(v.x,v.y,v.z);n.push(m.x,m.y,m.z);u.push(9,.35);grassy(v.x*.4,v.z*.4,q,c1,c2,c3);cc.push(q.r,q.g,q.b);if(i<M&&j<R&&[v,P[j*(M+1)+i+1],P[(j+1)*(M+1)+i],P[(j+1)*(M+1)+i+1]].some(e=>!e.ins)){const k=j*(M+1)+i,l=k+M+1;ix.push(k,l,k+1,l,l+1,k+1)}}
 mesh(p,n,u,cc,ix,GROUND,c1)};
/* ---- still water. uv.x: 1 at the shore ---- */
export const drawWater=()=>{const s=8,x0=-256,x1=256,z0=-492,z1=328,nx=(x1-x0)/s,nz=(z1-z0)/s,p=[],n=[],u=[],ix=[],id=new Map,add=(i,j)=>{const k=j*(nx+1)+i;let q=id.get(k);if(q===undefined){q=p.length/3;id.set(k,q);const x=x0+i*s,z=z0+j*s;p.push(x,0,z);n.push(0,1,0);let e=1;for(const[a,b]of[[0,0],[6,0],[-6,0],[0,6],[0,-6]])e=min(e,ss(0,-3.4,H(x+a,z+b)));u.push(1-e,0)}return q};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let wet=false;for(const a of[0,.5,1])for(const b of[0,.5,1])if(H(x0+(i+a)*s,z0+(j+b)*s)<.2)wet=true;if(!wet)continue;ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i+1,j),add(i,j+1),add(i+1,j+1))}
 mesh(p,n,u,null,ix,STILL,C('#0c2a28'));
 for(const[x,y,z,r]of[[TARN.x,TARNY,TARN.z,TARN.r-1],[PIT.x,PIT.deep+2.4,PIT.z,PIT.r]]){const g=new T.CircleGeometry(r,48).rotateX(-PI/2),q=g.attributes.uv,o=g.attributes.position;for(let i=0;i<q.count;i++)q.setXY(i,ss(r-5,r,hypot(o.getX(i),o.getZ(i))),0);tag(g,C('#0c2a28'),STILL);const m=new T.Mesh(g,mat);m.position.set(x,y,z);S.add(m)}
 /* canals of the outer city */
 {const s=12,p=[],n=[],u=[],ix=[],id=new Map,nx=410,add=(i,j)=>{const k=j*nx+i;let q=id.get(k);if(q===undefined){q=p.length/3;id.set(k,q);const x=-2460+i*s,z=-3372+j*s;p.push(x,CANAL,z);n.push(0,1,0);u.push(1-ss(0,3.6,CANAL-H(x,z)),0)}return q};
  for(let j=0;j<520;j++)for(let i=0;i<nx-1;i++){const x=-2460+(i+.5)*s,z=-3372+(j+.5)*s;if(canal(x,z)>40||beyond(x,z)>-20||across(x,z)<WIDE+4)continue;ix.push(add(i,j),add(i,j+1),add(i+1,j),add(i+1,j),add(i,j+1),add(i+1,j+1))}mesh(p,n,u,null,ix,STILL,C('#0c2a28'))}
 /* the river in the depths */
 {const p=[],n=[],u=[],ix=[],M=360,R=6;for(let i=0;i<=M;i++){const a=i/M*2*PI,b=ring(a,250),k=narrow(b.x,b.z);for(let j=0;j<=R;j++){const e=ring(a,RIM+mix(184,254,j/R)*k);p.push(e.x,RIVER,e.z);n.push(0,1,0);u.push(ss(.35,.9,abs(j/R*2-1)),0);if(i<M&&j<R){const k=i*(R+1)+j;ix.push(k,k+R+1,k+1,k+1,k+R+1,k+R+2)}}}mesh(p,n,u,null,ix,STILL,C('#0c2a28'))}};
/* white water falling from x,y,z towards dir */
export const fall=(x,y,z,w,h,dir=0,o=2)=>{const g=new T.PlaneGeometry(w,h,5,12),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/h,X=p.getX(i)/w*2;p.setXYZ(i,p.getX(i)*(1+.25*v+.06*sin(v*9+X*3)),-v*h,o*Math.sqrt(max(0,v))+.5*(1-X*X)+.2);u.setXY(i,(X*.5+.5)*w/14,1-v*h/34)}g.computeVertexNormals();soft(()=>put(g,'#cfe6e2',40,M4(x,y,z,[1,1,1],[0,dir,0])))};
