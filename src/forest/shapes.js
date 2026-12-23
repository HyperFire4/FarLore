/* Shapes shared by everything in the Spirit Forest */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,min,max,hypot,sqrt,mix,rnd,rr,pick,V} from '../world/palette.js';
import {C,M4,put,lump} from '../world/kit.js';
import {deep} from '../world/wild.js';

/* a branch, root or stem whose thickness changes along the way. uv: along, around */
export const limb=(c,k,P,R,seg=16,rad=7,wob=.12)=>{const cv=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(cv,seg,1,rad),p=g.attributes.position,ph=rnd()*6;for(let i=0;i<=seg;i++){const t=i/seg,o=cv.getPointAt(t),q=cv.getUtoTmapping(t)*(R.length-1),a=min(R.length-2,Math.floor(q)),r=mix(R[a],R[a+1],q-a);
  for(let j=0;j<=rad;j++){const n=i*(rad+1)+j,w=r*(1+wob*sin(j%rad*2.4+i*.8+ph));p.setXYZ(n,o.x+(p.getX(n)-o.x)*w,o.y+(p.getY(n)-o.y)*w,o.z+(p.getZ(n)-o.z)*w)}}g.computeVertexNormals();put(g,c,k)};
/* paint the last shape put down: f(x,y,z,colour) */
export const paint=f=>{const g=ST.bin.at(-1),p=g.attributes.position,a=g.attributes.color,q=new T.Color();for(let i=0;i<p.count;i++){q.setRGB(a.getX(i),a.getY(i),a.getZ(i));f(p.getX(i),p.getY(i),p.getZ(i),q);a.setXYZ(i,q.r,q.g,q.b)}};
const LUMP=[0,1,2].map(d=>lump(d,.22));
/* a heap of leaves: light on top, dark below, with loose leaves sticking out. n: how many */
export const puff=(x,y,z,r,sy,c,det=1,n=30,k=8,low=.42)=>{const f=(X,Y,Z,q)=>q.multiplyScalar(mix(low,1.12,min(1,max(0,((Y-y)/(r*sy)+.75)/1.5))));put(LUMP[det],c,k,M4(x,y,z,[r,r*sy,r],[0,rnd()*6,0]));paint(f);if(!n)return;
  const p=[],m=[],u=[],a=V(),d=V(),t1=V(),b=V();for(let i=0;i<n;i++){const Y=1-1.5*(i+.5)/n,q=sqrt(1-Y*Y),t=i*2.39996+x;d.set(cos(t)*q,Y,sin(t)*q);t1.set(rnd()-.5,rnd()-.8,rnd()-.5).cross(d).normalize();b.copy(d).cross(t1).addScaledVector(d,.75).normalize();const L=rr(.15,.25),o=rr(.98,1.12),Q=[[0,-L],[L*.55,0],[0,L*1.3],[-L*.55,0]].map(e=>a.copy(d).multiplyScalar(o).addScaledVector(t1,e[0]).addScaledVector(b,e[1]).toArray());for(const j of[0,1,2,0,2,3]){p.push(...Q[j]);m.push(d.x,d.y,d.z);u.push(0,0)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(m,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));const o=ST.noInk;ST.noInk=true;put(g,c,k,M4(x,y,z,[r,r*sy,r],[0,rnd()*6,0]));ST.noInk=o;paint(f)};
/* a stream of light along a line. beads: broken into hanging drops */
export const stream=(c,P,r,seg=24,beads=0)=>{const cv=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(cv,seg,1,5),p=g.attributes.position,u=g.attributes.uv,L=cv.getLength();for(let i=0;i<=seg;i++){const o=cv.getPointAt(i/seg),w=r*min(1,8*(1-i/seg)+.15);for(let j=0;j<=5;j++){const n=i*6+j;p.setXYZ(n,o.x+(p.getX(n)-o.x)*w,o.y+(p.getY(n)-o.y)*w,o.z+(p.getZ(n)-o.z)*w);u.setXY(n,beads?-1:.2,i/seg*L)}}const o=ST.noInk;ST.noInk=true;put(g,c,24);ST.noInk=o};
/* a hanging strand of light: two crossed ribbons */
export const strand=(c,x,y,z,l,w=.5)=>{const o=ST.noInk;ST.noInk=true;for(const a of[0,PI/2]){const g=new T.PlaneGeometry(w,l),u=g.attributes.uv,q=rnd()*40;for(let i=0;i<u.count;i++)u.setXY(i,-1,u.getY(i)*l+q);put(g,c,24,M4(x,y-l/2,z,[1,1,1],[0,a+x,0]))}ST.noInk=o};
/* a boulder */
export const stone=(x,y,z,a,b,c,ry=rnd()*6,col='#6f8088',det=1)=>{const g=lump(det,.3).toNonIndexed();g.computeVertexNormals();put(g,col,26,M4(x,y,z,[a,b,c],[0,ry,0]))};

/* soft lights, all drawn at once: x, y, z, size in metres, colour, strength, twinkle */
export const GLOWS=[];export const glow=(x,y,z,r,c,k=.6,tw=0)=>{const v=V(x,y,z).applyMatrix4(ST.base);GLOWS.push([v.x,v.y,v.z,r,C(c),k,tw])};
export {deep};
