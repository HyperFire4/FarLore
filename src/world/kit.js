/* Shape kit: helpers that build and colour geometry */
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from './state.js';
import {PI,sin,cos,min,max,abs,hypot,sqrt,mix,rnd,rr,V} from './palette.js';
import {S,cam,mat,inkM} from './ink.js';

/* ------- kit ------- */
ST.bin=[];const C=(h,j=0)=>{const c=new T.Color(h);if(j)c.offsetHSL(rr(-j,j)*.25,rr(-j,j)*.5,rr(-j,j)*.5);return c};
const M4=(x,y,z,s=[1,1,1],r=[0,0,0])=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...r,'YXZ')),V(...s));
ST.base=new T.Matrix4();const tag=(g,c,k)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),b=new Float32Array(n).fill(k);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('kind',new T.BufferAttribute(b,1));return g};
const put=(g,c,k,m=new T.Matrix4())=>{const sheet=/^(Plane|Shape|Circle|Ring)Geo/.test(g.type);g=g.index?g.toNonIndexed():g.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);g.applyMatrix4(m).applyMatrix4(ST.base);if(import.meta.env.DEV)globalThis.AUD?.part(g,k);tag(g,c.isColor?c:C(c),k);g.soft=ST.soft||k===6;g.sheet=sheet;g.wet=k===6||k===5&&sheet||ST.noInk;ST.bin.push(g)};
/* ink outline shells. solids: the whole surface, pushed outward along its normals.
   flat sheets (leaves, fins, sails, flags): only a thin strip along their edges, seen from both sides,
   so they never turn black from behind. strips carry normals of length 2 (outer side) or 0 (inner side). water and window panes get none. */
const inkShell=list=>{const pos=[],nor=[],idx=[];
 const solid=list.filter(g=>!g.sheet&&!g.wet);
 if(solid.length){let n=0;for(const g of solid)n+=g.attributes.position.array.length;const a=new Float32Array(n);n=0;for(const g of solid){a.set(g.attributes.position.array,n);n+=g.attributes.position.array.length}
  let h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(a,3));h=mergeVertices(h,1e-3);h.computeVertexNormals();if(solid.length===list.length)return h;
  for(const v of h.attributes.position.array)pos.push(v);for(const v of h.attributes.normal.array)nor.push(v);for(const v of h.index.array)idx.push(v)}
 for(const g of list){if(!g.sheet||g.wet)continue;let h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position.clone());h=mergeVertices(h,1e-3);const p=h.attributes.position,I=h.index.array,E=new Map(),o=pos.length/3,N=[...Array(p.count)].map(()=>V(0,0,0)),A=V(),B=V(),D=V();
  for(let i=0;i<I.length;i+=3)for(let j=0;j<3;j++){const a=I[i+j],b=I[i+(j+1)%3],k=a<b?a+'_'+b:b+'_'+a;E.has(k)?E.set(k,null):E.set(k,[a,b,I[i+(j+2)%3]])}
  for(const e of E.values()){if(!e)continue;A.fromBufferAttribute(p,e[0]);B.fromBufferAttribute(p,e[1]).sub(A).normalize();D.fromBufferAttribute(p,e[2]).sub(A);D.addScaledVector(B,-D.dot(B)).normalize().negate();N[e[0]].add(D);N[e[1]].add(D)}
  for(const v of N)if(v.lengthSq()>1e-6)v.setLength(2);let q=o;
  for(const e of E.values()){if(!e)continue;for(const i of[e[0],e[1]])for(const m of[0,1]){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(N[i].x*m,N[i].y*m,N[i].z*m)}idx.push(q,q+1,q+2,q+2,q+1,q+3,q,q+2,q+1,q+2,q+3,q+1);q+=4}}
 const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(pos,3));h.setAttribute('normal',new T.Float32BufferAttribute(nor,3));h.setIndex(idx);return h};
/* pieces the player can walk through */
const soft=f=>{const o=ST.soft;ST.soft=true;f();ST.soft=o};
const softMap=l=>{if(!l.some(g=>g.soft))return null;const a=[];for(const g of l)for(let i=0;i<g.attributes.position.count/3;i++)a.push(g.soft?1:0);return Uint8Array.from(a)};
const box=(c,k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>put(new T.BoxGeometry(w,h,d),c,k,M4(x,y,z,[1,1,1],[rx,ry,rz]));
const cyl=(c,k,x,y,z,a,b,h,n=12)=>put(new T.CylinderGeometry(a,b,h,n),c,k,M4(x,y,z));
const flat=g=>{g=g.index?g.toNonIndexed():g.clone();g.computeVertexNormals();return g};
const lathe=(pts,n,fl)=>{if(pts[0][1]>pts[pts.length-1][1]&&pts[pts.length-1][0]<.01)pts=[...pts].reverse();let g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,PI/n);return fl?flat(g):g};
const tube=(c,k,pts,r0,r1,seg=18,rad=8,wob=0)=>{const cv=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(cv,seg,1,rad),p=g.attributes.position;for(let i=0;i<=seg;i++){const o=cv.getPointAt(i/seg),r=mix(r0,r1,i/seg);for(let j=0;j<=rad;j++){const q=i*(rad+1)+j,w=1+wob*sin(j%rad*2.4+i*.8);p.setXYZ(q,o.x+(p.getX(q)-o.x)*r*w,o.y+(p.getY(q)-o.y)*r*w,o.z+(p.getZ(q)-o.z)*r*w)}}g.computeVertexNormals();if(import.meta.env.DEV)globalThis.AUD?.ends(pts,r0,r1,ST.base);put(g,c,k)};
const at=(x,y,z,ry,f,s=1)=>{const o=ST.base;ST.base=o.clone().multiply(M4(x,y,z,[s,s,s],[0,ry,0]));f();ST.base=o};

/* timber edge under a curled roof lip: r at height y is its lowest point, R at Y its tip */
const rim=(n,r,y,R,Y,m)=>put(lathe([[r*.7,y-.03],[r+.1,y-.05],[R+.05,Y+.02]],n,1),'#8a5a32',3,m);
/* roofs: concave sweep with turned-up eaves */
const roofP=(w,h)=>[[w*1.06,.34*h*.32],[w,.02],[w*.8,.1*h],[w*.55,.27*h],[w*.33,.5*h],[w*.15,.77*h],[.05,h]];
const roof=(c,x,y,z,w,h,n=4,sx=1,sz=1)=>{put(lathe(roofP(w,h),n,1),c,1,M4(x,y,z,[sx,1,sz],[0,0,0]));put(lathe([[w*1.07,.34*h*.32+.02],[w*1.025,-.1],[0,-.1]],n,1),'#8a5a32',3,M4(x,y,z,[sx,1,sz]));if(n<=8)for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI+ (n===4?0:0),P=roofP(w,h).map(([r,q])=>V(x+sin(a)*r*sx,y+q+.06,z+cos(a)*r*sz));tube('#e8b070',0,P,.13,.08,8,5)}
 put(lathe([[0,-.4],[.28,-.2],[.12,.1],[.24,.35],[.06,.6],[.03,1.5],[0,1.6]],8),'#e9c46a',0,M4(x,y+h,z,[w*.18,w*.18,w*.18]))};
const dome=(c,x,y,z,r,h=1.05,rib='#e3bd6c')=>{const P=[];for(let i=0;i<=12;i++){const t=i/12*PI/2;P.push([r*cos(t)*(1+.12*sin(t*2)),r*h*sin(t)*(1+.18*t*t/2.4)])}put(lathe(P,24),c,1,M4(x,y,z));put(new T.TorusGeometry(r*1.02,r*.07,6,28).rotateX(PI/2),rib,0,M4(x,y,z));for(let i=0;i<8;i++){const a=i/8*2*PI;tube(rib,0,P.filter((_,j)=>j%2<1).map(([q,e])=>V(x+cos(a)*q*1.01,y+e,z+sin(a)*q*1.01)),r*.035,r*.02,8,4)}put(lathe([[0,-.3],[.3,0],[.1,.35],[.22,.6],[.05,.9],[.02,2.2],[0,2.3]],8),'#f2cf73',0,M4(x,y+r*h*1.2,z,[r*.4,r*.4,r*.4]))};

/* foliage: chunky comic blobs, drawn near or far as needed */
const lump=(det,n)=>{const q=new T.IcosahedronGeometry(1,det);q.deleteAttribute('normal');q.deleteAttribute('uv');const g=mergeVertices(q),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.9+n*(abs(sin(x*3.1+1))*abs(cos(z*3.3+y*2))+.5*abs(sin(y*4+x*2)));p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));return g};
const FOL=[],clump=(x,y,z,s,c='#4fae3a',sy=.75)=>{if(ST.NC)return;const v=V(x,y,z).applyMatrix4(ST.base);if(import.meta.env.DEV)globalThis.AUD?.leaf(FOL.length);FOL.push({x:v.x,y:v.y,z:v.z,s,sy:s*sy,c:C(c,.05),m:new T.Matrix4().compose(v,new T.Quaternion().setFromEuler(new T.Euler(0,rnd()*6,0)),V(s,s*sy,s))})};
const nearG=(()=>{const a=lump(2,.22).toNonIndexed(),p=[],n=[],N=80;for(let i=0;i<N;i++){const y=1-1.6*(i+.5)/N,r=sqrt(1-y*y),t=i*2.39996,d=V(cos(t)*r,y,sin(t)*r),o=d.clone().multiplyScalar(rr(1,1.16)),t1=V(rnd()-.5,rnd()-.7,rnd()-.5).cross(d).normalize(),b=d.clone().cross(t1).addScaledVector(d,.6).normalize(),L=rr(.13,.2);const q=[[0,-L],[L*.6,0],[0,L],[-L*.6,0]].map(e=>o.clone().addScaledVector(t1,e[0]).addScaledVector(b,e[1]));for(const k of[0,1,2,0,2,3]){p.push(...q[k].toArray());n.push(d.x,d.y,d.z)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2));return tag(mergeGeometries([a,g]),C('#fff'),8)})();
const farG=tag(lump(1,.2),C('#fff'),8),ns=g=>{g=g.clone();for(const k of['uv','color','kind'])g.deleteAttribute(k);return g};
const NEAR=620,FAR=6500,imesh=(g,m,n)=>{const I=new T.InstancedMesh(g,m,n);I.frustumCulled=false;I.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(I);return I};
const leafN=imesh(nearG,mat,NEAR),leafNi=imesh(ns(lump(2,.22)),inkM,NEAR),leafF=imesh(farG,mat,FAR),leafFi=imesh(ns(lump(1,.2)),inkM,FAR),leafT=imesh(tag(lump(0,.1),C('#fff'),8),mat,FAR);leafN.castShadow=leafN.receiveShadow=true;const leafs=[leafN,leafNi,leafF,leafFi,leafT];
for(const I of[leafN,leafF,leafT])I.instanceColor=new T.InstancedBufferAttribute(new Float32Array((I===leafN?NEAR:FAR)*3).fill(1),3);
leafNi.instanceMatrix=leafN.instanceMatrix;leafFi.instanceMatrix=leafF.instanceMatrix;
/* write a placed thing into a draw list. k below 1 draws it smaller: things grow in at the edge of sight instead of popping up */
const put16=(a,i,e,k=1)=>{a.set(e,i*=16);if(k<1)for(let j=0;j<11;j++)a[i+j]*=k},grow=(d,far)=>min(1,max(.02,(far-d)/(far*.16)));
/* view.k: how wide the camera sees, with room to spare for turning. What lies outside is not drawn */
const view={k:.42},look=()=>{const h=Math.tan(cam.fov*PI/360);cam.getWorldDirection(fwd);view.k=min(.62,1/hypot(1,h,h*cam.aspect)-.09)};
const fwd=V(0,0,-1);function sortLeaves(){let n=0,f=0,t=0;const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;look();const am=leafN.instanceMatrix.array,ac=leafN.instanceColor.array,bm=leafF.instanceMatrix.array,bc=leafF.instanceColor.array,tm=leafT.instanceMatrix.array,tc=leafT.instanceColor.array;for(const o of FOL){const dx=o.x-cx,dy=o.y-cy,dz=o.z-cz,d=hypot(dx,dy,dz),dot=dx*fwd.x+dy*fwd.y+dz*fwd.z;if(d>32+o.s*2&&dot<d*view.k-o.s*2)continue;if(d<30+o.s*9&&n<NEAR){am.set(o.m.elements,n*16);ac[n*3]=o.c.r;ac[n*3+1]=o.c.g;ac[n*3+2]=o.c.b;n++}else if(o.s<d*.0024)continue;else if(o.s<d*.0125){/* tiny far ones: simplest shape, no outline */if(t<FAR){put16(tm,t,o.m.elements,grow(d,o.s/.0024));tc[t*3]=o.c.r;tc[t*3+1]=o.c.g;tc[t*3+2]=o.c.b;t++}}else if(f<FAR){bm.set(o.m.elements,f*16);bc[f*3]=o.c.r;bc[f*3+1]=o.c.g;bc[f*3+2]=o.c.b;f++}}leafN.count=leafNi.count=n;leafF.count=leafFi.count=f;leafT.count=t;leafT.instanceMatrix.needsUpdate=leafT.instanceColor.needsUpdate=true;leafN.instanceMatrix.needsUpdate=leafN.instanceColor.needsUpdate=leafF.instanceMatrix.needsUpdate=leafF.instanceColor.needsUpdate=true}
ST.NC=false;const greens=['#46b03a','#2f9a3e','#7cc436','#1f8a48'];

export {view,put16,grow,leafs,inkShell,rim,soft,softMap,C,M4,tag,put,box,cyl,flat,lathe,tube,at,roof,dome,lump,FOL,clump,ns,imesh,fwd,sortLeaves,greens,leafFi};
