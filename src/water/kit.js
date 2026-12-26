/* Shapes shared by everything the people of the sea build: pearl stone, gold, glass and light */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,mix,rnd,rr,pick,V} from '../world/palette.js';
import {C,M4,put,box,cyl,lathe as turn,tube,flat,soft} from '../world/kit.js';
import {limb as branch,glow,paint} from '../forest/shapes.js';
export {glow,paint};
export const TAU=PI*2,PEARL='#f4ede2',PEARL2='#dfe3e4',GOLD='#ecb845',TEAL='#17a7b8',SEAG='#5ff2ff',WARM='#ffcf7a',PINK='#ff7d92',ORANGE='#ff9448',VIOLET='#9a6bff',GREEN='#2fd6a0';
/* kinds, see world/ink.js */
export const K={glow:41,pearl:42,pave:43,canal:44,fall:45,pane:46,wire:47,floor:48,coral:49,para:50,tile:51,stem:52,strand:53,skin:54,warm:55,weed:56,coat:57,gold:10};
/* no outline */
export const bare=f=>{const o=ST.noInk;ST.noInk=true;f();ST.noInk=o};
/* six times the volume a list of triangles closes in. Below 0 the shape is inside out */
const volume=(p,ix)=>{const x=p[0],y=p[1],z=p[2];let v=0;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ax=p[a]-x,ay=p[a+1]-y,az=p[a+2]-z,bx=p[b]-x,by=p[b+1]-y,bz=p[b+2]-z,cx=p[c]-x,cy=p[c+1]-y,cz=p[c+2]-z;v+=ax*(by*cz-bz*cy)-ay*(bx*cz-bz*cx)+az*(bx*cy-by*cx)}return v};
const invert=ix=>{for(let k=0;k<ix.length;k+=3){const t=ix[k];ix[k]=ix[k+1];ix[k+1]=t}};
/* a surface through rings of points. uv: f(ring, place) or metres. close: the rings are closed loops. Such a shape is a solid:
   its faces always look outwards, and both ends are closed (caps:false leaves them open, [first,last] picks) unless the last ring meets the first */
export const loft=(R,{close=true,uv=null,hard=false,caps=close}={})=>{const M=R.length,N=R[0].length,p=[],u=[],ix=[],w=close?N+1:N;for(let j=0;j<M;j++)for(let i=0;i<w;i++){const q=R[j][i%N];p.push(q[0]??q.x,q[1]??q.y,q[2]??q.z);u.push(...(uv?uv(j,i):[i/(w-1),j/(M-1)]))}
 for(let j=0;j<M-1;j++)for(let i=0;i<w-1;i++){const k=j*w+i;ix.push(k,k+w,k+1,k+1,k+w,k+w+1)}
 if(close){const l=(M-1)*w*3;let gap=0;for(let i=0;i<w*3;i++)gap=max(gap,abs(p[i]-p[l+i]));const ring=gap<.01;const side=ix.length;
  /* the ends have corners of their own, so the light does not bend round the edge */
  if(!ring)for(const[j,s]of[[0,1],[M-1,-1]]){const o=p.length/3;let x=0,y=0,z=0;for(let i=0;i<w;i++){const k=(j*w+i)*3;if(i<N){x+=p[k];y+=p[k+1];z+=p[k+2]}p.push(p[k],p[k+1],p[k+2]);u.push(u[k/3*2],u[k/3*2+1])}p.push(x/N,y/N,z/N);u.push(u[j*w*2],u[j*w*2+1]);for(let i=0;i<w-1;i++){const a=o+i;s>0?ix.push(o+w,a,a+1):ix.push(o+w,a+1,a)}}
  if(volume(p,ix)<0)invert(ix);if(!ring&&caps!==true){const[a,b]=caps||[0,0],k=N*3;ix.push(...ix.splice(side).filter((_,i)=>i<k?a:b))}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 if(close){/* the seam is one line, so both sides share its direction */const n=g.attributes.normal;for(let j=0;j<M;j++){const a=j*w,b=a+w-1,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
 return hard?flat(g):g};
/* a turned shape without open ends. What is slim gets a lid at both ends. What is wide and low is a ring: its profile is closed on the inside.
   open: left as it is, for thin skins whose inside has a wall of its own */
export const lathe=(pts,n,fl,open)=>{if(open)return turn(pts,n,fl);const a=pts[0],b=pts.at(-1),E=.06,ys=pts.map(q=>q[1]),L=[pts];
 if(a[0]<E||b[0]<E||max(...ys)-min(...ys)>1.2*max(...pts.map(q=>q[0]))){if(a[0]>=E)L.push([[0,a[1]],a]);if(b[0]>=E)L.push([b,[0,b[1]]])}else if(hypot(a[0]-b[0],a[1]-b[1])>.01)L.push([b,a]);
 let g=mergeGeometries(L.map(P=>new T.LatheGeometry(P.map(q=>new T.Vector2(...q)),n,PI/n)));const ix=g.index.array;if(volume(g.attributes.position.array,ix)<0){invert(ix);const m=g.attributes.normal.array;for(let i=0;i<m.length;i++)m[i]*=-1}return fl?flat(g):g};
/* a branch with a round tip */
export const limb=(c,k,P,r,n,m,w)=>{branch(c,k,P,r,n,m,w);const e=r.at(-1);if(e>.14)put(new T.SphereGeometry(e*1.02,m,4),c,k,M4(P.at(-1).x,P.at(-1).y,P.at(-1).z))};
/* turns a shape inside out when its faces look the wrong way */
export const turned=g=>{const i=g.index?.array;if(!i)return g;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}g.computeVertexNormals();return g};
/* a tower that twists: lobes round it, turns on the way up. prof: [radius, height]. Its corners wind up with the lobes, so ridges and grooves are clean lines */
export const twist=(c,k,x,y,z,prof,{lobes=5,turns=.6,deep=.12,n=30,seg=20,uv=null}={})=>{n=Math.ceil(n/lobes/2)*lobes*2;const P=prof.map(([r,h])=>new T.Vector2(r,h)),cv=new T.SplineCurve(P),R=[];for(let j=0;j<=seg;j++){const p=cv.getPoint(j/seg),h=p.y/P.at(-1).y,ring=[];for(let i=0;i<n;i++){const b=-i/n*TAU,a=b-h*turns*TAU,q=1+deep*cos(lobes*b);ring.push([x+sin(a)*p.x*q,y+p.y,z+cos(a)*p.x*q])}R.push(ring)}
 put(loft(R,{uv:uv??((j,i)=>[i/n*12,j/seg*P.at(-1).y/3])}),c,k)};
/* a line that winds up such a tower, in the groove (off .5) or on the ridge (off 0) */
export const wind=(c,k,x,y,z,prof,r,{lobes=5,turns=.6,deep=.12,off=.5,which=0,seg=30,out=1.045,rad=5,from=0,to=1}={})=>{const cv=new T.SplineCurve(prof.map(([a,b])=>new T.Vector2(a,b))),top=prof.at(-1)[1],Q=[];for(let j=0;j<=seg;j++){const p=cv.getPoint(mix(from,to,j/seg)),h=p.y/top,a=(which+off)/lobes*TAU-h*turns*TAU,q=(1+deep*cos(off*TAU))*out;Q.push(V(x+sin(a)*p.x*q,y+p.y,z+cos(a)*p.x*q))}wire(c,k,Q,r,seg,rad)};
/* a bar along points whose uv.y counts metres, so light can run through it */
/* a tube along a line, written straight into number arrays: a three.js tube works out every point of the line several times over, and the city has thousands of tubes.
   The cross section is carried along without twisting. cap: closed at both ends */
const hose=(cv,seg,rad,r,r1,loop,cap)=>{const L=cv.getLength(),W=rad+1,n=(seg+1)*W,N=n+(cap?2:0),p=new Float32Array(N*3),m=new Float32Array(N*3),u=new Float32Array(N*2),ix=new Uint16Array((seg*rad*2+(cap?rad*2:0))*3),X=[],D=[],A=[],t=V(),v=V();
 for(let i=0;i<=seg;i++){const w=cv.getUtoTmapping(i/seg);X.push(cv.getPoint(w));D.push(cv.getTangent(w))}
 {const d=D[0],x=abs(d.x),y=abs(d.y),z=abs(d.z),l=min(x,y,z);t.set(+(z>l&&y>l),+(z>l&&y<=l),+(z<=l));v.crossVectors(d,t).normalize();A.push(V().crossVectors(d,v))}
 for(let i=1;i<=seg;i++){const a=A[i-1].clone();v.crossVectors(D[i-1],D[i]);if(v.length()>1e-12)a.applyAxisAngle(v.normalize(),Math.acos(max(-1,min(1,D[i-1].dot(D[i])))));A.push(a)}
 if(loop){let q=Math.acos(max(-1,min(1,A[0].dot(A[seg]))))/seg;if(D[0].dot(v.crossVectors(A[0],A[seg]))>0)q=-q;for(let i=1;i<=seg;i++)A[i].applyAxisAngle(D[i],q*i);X[seg]=X[0];A[seg]=A[0];D[seg]=D[0]}
 let q=0,k=0;for(let i=0;i<=seg;i++){const o=X[i],a=A[i],w=mix(r,r1,i/seg);v.crossVectors(D[i],a);for(let j=0;j<W;j++,q++){const h=j/rad*TAU,s=sin(h)*w,c=-cos(h)*w;p[q*3]=o.x+c*a.x+s*v.x;p[q*3+1]=o.y+c*a.y+s*v.y;p[q*3+2]=o.z+c*a.z+s*v.z;u[q*2]=j/rad;u[q*2+1]=i/seg*L}}
 for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*W+j,b=a+W;for(const e of[a,b,a+1,b,b+1,a+1])ix[k++]=e}
 for(let i=0;i<k;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2],f=p[a]-p[b],g=p[a+1]-p[b+1],h=p[a+2]-p[b+2],nx=y*h-z*g,ny=z*f-x*h,nz=x*g-y*f;for(const e of[a,b,c]){m[e]+=nx;m[e+1]+=ny;m[e+2]+=nz}}
 for(let i=0;i<n*3;i+=3){const l=hypot(m[i],m[i+1],m[i+2])||1;m[i]/=l;m[i+1]/=l;m[i+2]/=l}
 if(cap)for(const e of[0,1]){const i=e*seg*W,o=X[e*seg],d=D[e*seg],s=e?1:-1;p.set([o.x,o.y,o.z],(n+e)*3);m.set([d.x*s,d.y*s,d.z*s],(n+e)*3);u.set([.5,e*L],(n+e)*2);for(let j=0;j<rad;j++){ix[k++]=n+e;ix[k++]=e?i+j:i+j+1;ix[k++]=e?i+j+1:i+j}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(new T.BufferAttribute(ix,1));return g};
export const wire=(c,k,Q,r,seg=16,rad=5,r1=r,loop=false)=>{const cv=new T.CatmullRomCurve3(Q,loop);cv.arcLengthDivisions=min(200,max(24,seg*3,Q.length*8));const g=hose(cv,seg,rad,r,r1,loop,!loop&&k!==K.wire&&k!==K.glow&&r>=.1);if(k===K.wire||k===K.glow)bare(()=>put(g,c,k));else put(g,c,k);
 /* thick bars end in a knob */if(!loop&&k!==K.wire&&k!==K.glow&&Q[0].distanceTo(Q.at(-1))>.01)for(const[o,w]of[[Q[0],r],[Q.at(-1),r1]])if(w>=.3)put(new T.SphereGeometry(w*1.04,rad+1,4),c,k,M4(o.x,o.y,o.z))};
/* a dome of glass tiles with golden seams, or of gold. h: height in parts of the radius */
export const cupola=(c,k,x,y,z,r,h=1,tiles=18,n=20,onion=0)=>{const P=[];for(let i=0;i<=9;i++){const t=i/9*PI/2;P.push([max(.02,r*cos(t)*(1+onion*sin(t*2))),r*h*sin(t)*(1+onion*.6*t)])}const g=turn(P,n),u=g.attributes.uv;put(new T.CylinderGeometry(r*.99,r*.9,.3,n),PEARL,K.pearl,M4(x,y+.05,z));if(k===K.tile)for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*tiles,u.getY(i)*tiles*.42);put(g,c,k,M4(x,y,z))};
export const finial=(x,y,z,s,c=GOLD)=>put(lathe([[0,0],[.9,.05],[.5,.5],[.75,1],[.35,1.6],[.5,2],[.12,2.8],[.05,6],[0,6.2]],8),c,K.gold,M4(x,y,z,[s,s,s]));
/* a pointed arch as a flat plate with a hole: w wide, h high, the hole a and b. Sits on y, faces +z */
export const archPlate=(c,k,x,y,z,w,h,a,b,th,ry=0,pts=8)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-a/2,0);const y0=b-a*.75;s.lineTo(-a/2,y0);for(let i=1;i<=pts;i++){const t=i/pts;s.lineTo(-a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9)}for(let i=pts-1;i>=0;i--){const t=i/pts;s.lineTo(a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9)}s.lineTo(a/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);put(new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false}).translate(0,0,-th/2),c,k,M4(x,y,z,[1,1,1],[0,ry,0]))};
/* the line of that arch, as a golden moulding */
export const archLine=(c,x,y,z,a,b,r,ry=0,k=K.gold,rad=5)=>{const y0=b-a*.75,Q=[[-a/2,0],[-a/2,y0*.5],[-a/2,y0]];for(let i=1;i<=5;i++){const t=i/5;Q.push([-a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9])}for(let i=4;i>=0;i--){const t=i/5;Q.push([a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9])}Q.push([a/2,y0*.5],[a/2,0]);wire(c,k,Q.map(([u,v])=>V(x+u*cos(ry),y+v,z-u*sin(ry))),r,22,rad)};
/* a pane of light in such an arch */
export const archPane=(c,k,x,y,z,a,b,ry=0,cell=1.1)=>{const s=new T.Shape(),y0=b-a*.75;s.moveTo(-a/2,0);s.lineTo(a/2,0);s.lineTo(a/2,y0);for(let i=1;i<=6;i++){const t=i/6;s.lineTo(a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9)}for(let i=5;i>=0;i--){const t=i/6;s.lineTo(-a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9)}const g=new T.ShapeGeometry(s),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/cell+.5,u.getY(i)/cell);bare(()=>put(g,c,k,M4(x,y,z,[1,1,1],[0,ry,0])))};
/* a window that stands out of a round or leaning wall: a solid arched frame that reaches back into the wall, the pane in it, and a golden moulding on its front.
   x, y, z: middle of the sill at the front. tilt: how far the wall leans back. dep: how far the frame reaches back */
const arch=(a,b)=>{const y0=b-a*.75,Q=[[-a/2,0],[a/2,0],[a/2,y0]];for(let i=1;i<=6;i++){const t=i/6;Q.push([a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9])}for(let i=5;i>=0;i--){const t=i/6;Q.push([-a/2*cos(t*PI/2)**.8,y0+(b-y0)*sin(t*PI/2)**.9])}return Q};
export const oriel=(c,wall,x,y,z,a,b,ry=0,{tilt=0,dep=1.5,cell=1.1,r=.12}={})=>{const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(-tilt,ry,0,'YXZ')).setPosition(x,y,z),w=a+r*2.6,h=b+r*3,Q=arch(w,h);
 put(loft([-dep,-r*.4].map(d=>Q.map(([u,v])=>[u,v-r*1.3,d])),{caps:true,hard:true}).applyMatrix4(m),wall,K.pearl);
 const g=new T.ShapeGeometry(new T.Shape(arch(a,b).map(q=>new T.Vector2(...q)))),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/cell+.5,u.getY(i)/cell);bare(()=>put(g.applyMatrix4(m),c,K.pane));
 const E=arch(a+r*1.2,b+r);wire(GOLD,K.gold,[...E.slice(1),E[0],E[1]].map(([u,v])=>V(u,v-r*.4,0).applyMatrix4(m)),r,26,4)};
/* how a wall of [radius, height] leans at a height: [radius there, lean] */
export const lean=(prof,y)=>{const cv=new T.SplineCurve(prof.map(([r,h])=>new T.Vector2(r,h)));let a=0,b=1;for(let i=0;i<22;i++){const t=(a+b)/2;if(cv.getPoint(t).y<y)a=t;else b=t}const p=cv.getPoint(a),d=cv.getTangent(a);return[p.x,Math.atan2(-d.x,d.y)]};
/* half a ball as a closed shape, for the simple versions of things far away */
export const dome=(r,h,n=8)=>lathe([[r,0],[r*.87,h*.5],[r*.5,h*.87],[.02,h]],n);
/* column with a golden foot and head */
export const pillar=(x,y,z,r,h,n=9,c=PEARL)=>{put(lathe([[r*1.5,0],[r*1.45,r*.8],[r*1.02,r*1.2],[r*.86,h*.5],[r*.92,h-r*1.6],[r*1.5,h-r*.6],[r*1.6,h]],n),c,K.pearl,M4(x,y,z));for(const e of[r*1.05,h-r*1.4])put(new T.TorusGeometry(r*1.08,r*.2,5,n+3).rotateX(PI/2),GOLD,K.gold,M4(x,y+e,z))};
/* a scallop shell standing up, facing +z */
export const scallop=(c,k,x,y,z,s,ry=0,rx=0,m=9)=>{const R=[];for(let i=0;i<=m*2;i++){const a=(i/(m*2)-.5)*2.7,q=(i%2?1.07:.97)*s,b=(i%2?.10:-.02)*s;R.push([[0,0,0],[sin(a)*q*.5,cos(a)*q*.5,.24*s+b],[sin(a)*q*.85,cos(a)*q*.85,.22*s+b],[sin(a)*q,cos(a)*q,.06*s+b],[sin(a)*q*.9,cos(a)*q*.9,-.05*s],[0,.05*s,-.12*s]])}put(loft(R),c,k,M4(x,y,z,[1,1,1],[rx,ry,0]))};
/* a crystal lamp on a golden post */
export const lampPost=(h=5,c=SEAG)=>{put(lathe([[.55,0],[.5,.25],[.2,.5],[.14,1],[.11,h-.8],[.3,h-.5],[.16,h-.35]],8),GOLD,K.gold);for(const s of[-1,1])wire(GOLD,K.gold,[V(0,h-1.1,0),V(s*.5,h-.8,0),V(s*.62,h-.1,0),V(s*.35,h+.35,0)],.06,8,4);bare(()=>put(new T.OctahedronGeometry(.42),c,K.glow,M4(0,h+.25,0,[1,1.6,1])));finial(0,h+.9,0,.1)};
/* railing along points on the ground: golden rail, slim posts */
export const rail=(Q,h=1,step=2,c=GOLD)=>{for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],L=a.distanceTo(b),n=max(1,Math.round(L/step)),m=a.clone().add(b).multiplyScalar(.5),d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),d.clone().normalize());put(new T.BoxGeometry(.16,.16,L+.1),c,K.gold,new T.Matrix4().compose(m.clone().add(V(0,h,0)),q,V(1,1,1)));for(let j=0;j<=n;j++){const p=a.clone().lerp(b,j/n);put(new T.CylinderGeometry(.06,.09,h,4,1,true),c,K.gold,M4(p.x,p.y+h/2,p.z))}}};
/* a dangling strand of small lights, sway comes from the shader */
export const strand=(c,x,y,z,l,w=.3)=>bare(()=>soft(()=>{for(const a of[0,PI/2]){const g=new T.PlaneGeometry(w,l,1,2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i),l*(1-u.getY(i)));put(g,c,K.strand,M4(x,y-l/2,z,[1,1,1],[0,a+x,0]))}}));
/* coral: branching fans, tubes and brains. One of several shapes */
export const coral=(kind,s,c,det=1)=>{const tip=(P,r,h0,h1)=>{limb(c,K.coral,P,r,det?5:2,det?6:4,.1);const g=ST.bin.at(-1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i),min(1,max(0,(p.getY(i)-h0)/(h1-h0))))};
 if(kind===0){const n=det?9:5;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(),l=s*rr(.7,1.15),b=rr(.3,.75);tip([V(0,-.1*s,0),V(sin(a)*l*b*.4,l*.4,cos(a)*l*b*.4),V(sin(a+.3)*l*b,l,cos(a+.3)*l*b)],[.13*s,.10*s,.07*s],0,s*1.1);if(det)tip([V(sin(a)*l*b*.4,l*.4,cos(a)*l*b*.4),V(sin(a+.8)*l*b*.9,l*.62,cos(a+.8)*l*b*.9),V(sin(a+.9)*l*b*1.15,l*.9,cos(a+.9)*l*b*1.15)],[.08*s,.07*s,.05*s],0,s*1.1)}}
 else if(kind===1){/* fan */const R=[],n=det?11:6,m=det?5:3;for(let j=0;j<=m;j++){const q=[];for(let i=0;i<=n;i++){const a=(i/n-.5)*2.3,l=s*1.25*(j/m)*(1-.18*abs(sin(i*2.1)))*(1-.2*abs(a)*.5);q.push([sin(a)*l,cos(a)*l,.16*s*sin(i*.9)*(j/m)])}R.push(q)}const g=loft(R,{close:false,uv:(j,i)=>[i/n*2,j/m]});g.type='PlaneGeometry';put(g,c,K.coral);limb(c,K.coral,[V(0,-.2*s,0),V(0,.2*s,0),V(0,.5*s,0)],[.1*s,.07*s,.04*s],det?3:1,det?5:3,0)}
 else if(kind===2){/* pipes */for(let i=0;i<(det?7:4);i++){const a=i*2.4,q=s*.13*Math.sqrt(i)*1.7,h=s*rr(.55,1.25),r=s*rr(.11,.17);const g=lathe([[r*.7,-.1*s],[r,h*.5],[r*1.25,h],[r*.9,h*1.0],[r*.7,h*.8]],det?9:6),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k),max(0,p.getY(k)/h));put(g,c,K.coral,M4(sin(a)*q,0,cos(a)*q,[1,1,1],[.12*cos(a),0,-.12*sin(a)]))}}
 else if(kind===3){/* plates like a table, one over the other */for(let i=0;i<(det?4:3);i++){const r=s*(1-.2*i)*rr(.8,1),y=s*(.25+.32*i),a=i*2.1;const g=lathe([[.05*s,y-.22*s],[r*.4,y-.10*s],[r,y+.02*s],[r*1.02,y+.07*s],[r*.4,y+.02*s],[0,y]],det?13:8),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*1.6,hypot(p.getX(k),p.getZ(k))/r);put(g,c,K.coral,M4(sin(a)*.2*s,0,cos(a)*.2*s))}limb(c,K.coral,[V(0,-.2*s,0),V(0,.5*s,0),V(.1*s,1.2*s,0)],[.2*s,.12*s,.06*s],3,6,0);{const u=ST.bin.at(-1).attributes.uv;for(let k=0;k<u.count;k++)u.setY(k,0)}}
 else{/* brain */const g=new T.IcosahedronGeometry(s*.7,det?2:1),p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(p.getX(k)+p.getY(k))/s*.9,.35+.3*p.getY(k)/s);put(g,c,K.coral,M4(0,s*.2,0,[1.1,.8,1.1]))}};
/* long weed that sways */
export const kelp=(h,c,n=5,seg=6)=>soft(()=>{for(let i=0;i<n;i++){const a=i*2.4,q=.35*Math.sqrt(i),w=h*.035+.12,l=h*rr(.7,1),g=new T.PlaneGeometry(w,l,1,seg).translate(0,l/2,0),p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++){const t=p.getY(k)/l;p.setX(k,p.getX(k)*(1-t*.7)*(1+.5*sin(t*22)));p.setZ(k,.06*l*sin(t*5+a));u.setXY(k,u.getX(k)*.12,t)}g.computeVertexNormals();put(g,c,K.weed,M4(sin(a)*q*w*4,0,cos(a)*q*w*4,[1,1,1],[0,a,0]))}});
export {C,M4,put,box,cyl,tube,flat,soft,V,T};
