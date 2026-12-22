/* Shape kit: helpers that build and colour geometry */
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from './state.js';
import {PI,sin,cos,abs,hypot,sqrt,mix,rnd,rr,V} from './palette.js';
import {S,cam,mat,inkM} from './ink.js';

/* ------- kit ------- */
ST.bin=[];const C=(h,j=0)=>{const c=new T.Color(h);if(j)c.offsetHSL(rr(-j,j)*.25,rr(-j,j)*.5,rr(-j,j)*.5);return c};
const M4=(x,y,z,s=[1,1,1],r=[0,0,0])=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...r,'YXZ')),V(...s));
ST.base=new T.Matrix4();const tag=(g,c,k)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),b=new Float32Array(n).fill(k);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('kind',new T.BufferAttribute(b,1));return g};
const put=(g,c,k,m=new T.Matrix4())=>{g=g.index?g.toNonIndexed():g.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);g.applyMatrix4(m).applyMatrix4(ST.base);ST.bin.push(tag(g,c.isColor?c:C(c),k))};
const box=(c,k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>put(new T.BoxGeometry(w,h,d),c,k,M4(x,y,z,[1,1,1],[rx,ry,rz]));
const cyl=(c,k,x,y,z,a,b,h,n=12)=>put(new T.CylinderGeometry(a,b,h,n),c,k,M4(x,y,z));
const flat=g=>{g=g.index?g.toNonIndexed():g.clone();g.computeVertexNormals();return g};
const lathe=(pts,n,fl)=>{if(pts[0][1]>pts[pts.length-1][1]&&pts[pts.length-1][0]<.01)pts=[...pts].reverse();let g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,PI/n);return fl?flat(g):g};
const tube=(c,k,pts,r0,r1,seg=18,rad=8,wob=0)=>{const cv=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(cv,seg,1,rad),p=g.attributes.position;for(let i=0;i<=seg;i++){const o=cv.getPointAt(i/seg),r=mix(r0,r1,i/seg);for(let j=0;j<=rad;j++){const q=i*(rad+1)+j,w=1+wob*sin(j*2.4+i*.8);p.setXYZ(q,o.x+(p.getX(q)-o.x)*r*w,o.y+(p.getY(q)-o.y)*r*w,o.z+(p.getZ(q)-o.z)*r*w)}}g.computeVertexNormals();put(g,c,k)};
const at=(x,y,z,ry,f,s=1)=>{const o=ST.base;ST.base=o.clone().multiply(M4(x,y,z,[s,s,s],[0,ry,0]));f();ST.base=o};

/* roofs: concave sweep with turned-up eaves */
const roofP=(w,h)=>[[w*1.06,.34*h*.32],[w,.02],[w*.8,.1*h],[w*.55,.27*h],[w*.33,.5*h],[w*.15,.77*h],[.05,h]];
const roof=(c,x,y,z,w,h,n=4,sx=1,sz=1)=>{put(lathe(roofP(w,h),n,1),c,1,M4(x,y,z,[sx,1,sz],[0,0,0]));put(lathe([[w*1.06,.34*h*.32],[w*.96,-.12],[0,-.1]],n,1),'#6b4326',3,M4(x,y,z,[sx,1,sz]));if(n<=8)for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI+ (n===4?0:0),P=roofP(w,h).map(([r,q])=>V(x+sin(a)*r*sx,y+q+.06,z+cos(a)*r*sz));tube('#e8b070',0,P,.13,.08,8,5)}
 put(lathe([[0,-.4],[.28,-.2],[.12,.1],[.24,.35],[.06,.6],[.03,1.5],[0,1.6]],8),'#e9c46a',0,M4(x,y+h,z,[w*.18,w*.18,w*.18]))};
const dome=(c,x,y,z,r,h=1.05,rib='#e3bd6c')=>{const P=[];for(let i=0;i<=12;i++){const t=i/12*PI/2;P.push([r*cos(t)*(1+.12*sin(t*2)),r*h*sin(t)*(1+.18*t*t/2.4)])}put(lathe(P,24),c,1,M4(x,y,z));put(new T.TorusGeometry(r*1.02,r*.07,6,28).rotateX(PI/2),rib,0,M4(x,y,z));for(let i=0;i<8;i++){const a=i/8*2*PI;tube(rib,0,P.filter((_,j)=>j%2<1).map(([q,e])=>V(x+cos(a)*q*1.01,y+e,z+sin(a)*q*1.01)),r*.035,r*.02,8,4)}put(lathe([[0,-.3],[.3,0],[.1,.35],[.22,.6],[.05,.9],[.02,2.2],[0,2.3]],8),'#f2cf73',0,M4(x,y+r*h*1.2,z,[r*.4,r*.4,r*.4]))};

/* foliage: chunky comic blobs, drawn near or far as needed */
const lump=(det,n)=>{const q=new T.IcosahedronGeometry(1,det);q.deleteAttribute('normal');q.deleteAttribute('uv');const g=mergeVertices(q),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.9+n*(abs(sin(x*3.1+1))*abs(cos(z*3.3+y*2))+.5*abs(sin(y*4+x*2)));p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2));return g};
const FOL=[],clump=(x,y,z,s,c='#4fae3a',sy=.75)=>{if(ST.NC)return;const v=V(x,y,z).applyMatrix4(ST.base);FOL.push({x:v.x,y:v.y,z:v.z,s,sy:s*sy,c:C(c,.05),m:new T.Matrix4().compose(v,new T.Quaternion().setFromEuler(new T.Euler(0,rnd()*6,0)),V(s,s*sy,s))})};
const nearG=(()=>{const a=lump(2,.22).toNonIndexed(),p=[],n=[],N=80;for(let i=0;i<N;i++){const y=1-1.6*(i+.5)/N,r=sqrt(1-y*y),t=i*2.39996,d=V(cos(t)*r,y,sin(t)*r),o=d.clone().multiplyScalar(rr(1,1.16)),t1=V(rnd()-.5,rnd()-.7,rnd()-.5).cross(d).normalize(),b=d.clone().cross(t1).addScaledVector(d,.6).normalize(),L=rr(.13,.2);const q=[[0,-L],[L*.6,0],[0,L],[-L*.6,0]].map(e=>o.clone().addScaledVector(t1,e[0]).addScaledVector(b,e[1]));for(const k of[0,1,2,0,2,3]){p.push(...q[k].toArray());n.push(d.x,d.y,d.z)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2));return tag(mergeGeometries([a,g]),C('#fff'),8)})();
const farG=tag(lump(1,.2),C('#fff'),8),ns=g=>{g=g.clone();for(const k of['uv','color','kind'])g.deleteAttribute(k);return g};
const NEAR=620,FAR=6500,imesh=(g,m,n)=>{const I=new T.InstancedMesh(g,m,n);I.frustumCulled=false;I.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(I);return I};
const leafN=imesh(nearG,mat,NEAR),leafNi=imesh(ns(lump(2,.22)),inkM,NEAR),leafF=imesh(farG,mat,FAR),leafFi=imesh(ns(lump(1,.2)),inkM,FAR);leafN.castShadow=leafN.receiveShadow=true;
for(const I of[leafN,leafF])I.instanceColor=new T.InstancedBufferAttribute(new Float32Array((I===leafN?NEAR:FAR)*3).fill(1),3);
leafNi.instanceMatrix=leafN.instanceMatrix;leafFi.instanceMatrix=leafF.instanceMatrix;
const fwd=V(0,0,-1);function sortLeaves(){let n=0,f=0;const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;cam.getWorldDirection(fwd);const am=leafN.instanceMatrix.array,ac=leafN.instanceColor.array,bm=leafF.instanceMatrix.array,bc=leafF.instanceColor.array;for(const o of FOL){const dx=o.x-cx,dy=o.y-cy,dz=o.z-cz,d=hypot(dx,dy,dz),dot=dx*fwd.x+dy*fwd.y+dz*fwd.z;if(d>32+o.s*2&&dot<d*.42-o.s*2)continue;if(d<30+o.s*9&&n<NEAR){am.set(o.m.elements,n*16);ac[n*3]=o.c.r;ac[n*3+1]=o.c.g;ac[n*3+2]=o.c.b;n++}else if(f<FAR){bm.set(o.m.elements,f*16);bc[f*3]=o.c.r;bc[f*3+1]=o.c.g;bc[f*3+2]=o.c.b;f++}}leafN.count=leafNi.count=n;leafF.count=leafFi.count=f;leafN.instanceMatrix.needsUpdate=leafN.instanceColor.needsUpdate=leafF.instanceMatrix.needsUpdate=leafF.instanceColor.needsUpdate=true}
ST.NC=false;const greens=['#46b03a','#2f9a3e','#7cc436','#1f8a48'];

export {C,M4,tag,put,box,cyl,flat,lathe,tube,at,roof,dome,lump,FOL,clump,ns,imesh,fwd,sortLeaves,greens,leafFi};
