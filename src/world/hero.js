/* The main character: body and clothes */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from './state.js';
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss,rnd,rr,V,now} from './palette.js';
import {TAU} from './land.js';
import {S,ramp,U,mat,inkM,wear,kindsOf} from './ink.js';
import {inkShell,C,M4,put,flat,tube} from './kit.js';
import {WD} from './blocks.js';
import {makeBlade,ribbons} from './skyblade.js';

/* =============== HERO =============== */
const hero=new T.Group();S.add(hero);const part=(p,f)=>{const o=ST.bin,b=ST.base;ST.bin=[];ST.base=new T.Matrix4();f();const g=mergeGeometries(ST.bin),h=inkShell(ST.bin);ST.bin=o;ST.base=b;const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.add(new T.Mesh(h,inkM));p.add(m);return m};
const joint=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};

/* what he glides on */
ST.turnV=0;const GL=makeBlade();hero.add(GL);S.add(ribbons);

/* =============== MAIN CHARACTER ===============
   Built in code on the Mixamo skeleton (centimetres, T-pose), so any Mixamo clip can drive him. */
const AN=await(await fetch(import.meta.env.BASE_URL+'hero-anim.json')).json();
/* metres in the world for one centimetre of the skeleton. A taller hero has a larger one */
let HS=.0105;export const setSize=(k=1)=>{HS=.0105*k;rigG.scale.setScalar(HS)};
const BN=AN.bones.map(b=>b.n),bi=n=>BN.indexOf(n),BP=[],BQ=[];               /* bind pose: world position and rotation */
AN.bones.forEach((b,i)=>{const q=new T.Quaternion(...b.q),t=V(...b.t);if(b.p>=0){t.applyQuaternion(BQ[b.p]).add(BP[b.p]);q.premultiply(BQ[b.p])}BP.push(t);BQ.push(q)});
const PAR=AN.bones.map(b=>b.p),NM=BN.length;
/* extra bones for cloth: coat panels and scarf */
const CH=[];const chain=(parent,pts,o)=>{const ids=[];pts.slice(0,-1).forEach((p,k)=>{BN.push('c'+BN.length);BP.push(V(...p));BQ.push(new T.Quaternion());PAR.push(k?BN.length-2:bi(parent));ids.push(BN.length-1)});CH.push({...o,ids,anchor:bi(parent),pts:pts.map(p=>V(...p)),p:[],o:[],len:pts.slice(1).map((p,k)=>V(...p).distanceTo(V(...pts[k])))});return ids};
const cst=(a,rx,rz,y)=>[sin(a)*rx,y,cos(a)*rz-1];
const COATB=[.85,2.35,-.85,-2.35].map(a=>chain('Hips',[cst(a,14.5,10.8,101),cst(a,20,16.5,78),cst(a,27,23,54)],{stiff:.16,grav:9,drag:.86,leg:1}));
/* ---- weights ---- */
const lin=(v,st)=>{for(let i=0;i<st.length-1;i++){const[n0,a]=st[i],[n1,b]=st[i+1];if(v<=a)return[[n0,1]];if(v<b){const t=(v-a)/(b-a);return[[n0,1-t],[n1,t]]}}return[[st.at(-1)[0],1]]};
const rig=(...a)=>()=>a.length===1?[[a[0],1]]:a;
const wT=(x,y)=>lin(y,[['Hips',105],['Spine',116],['Spine1',126],['Spine2',137],['Spine2',146],['Neck',153]]);
const wA=s=>x=>lin(abs(x),[['Spine2',8],[s+'Shoulder',13],[s+'Arm',22],[s+'Arm',39],[s+'ForeArm',47],[s+'ForeArm',68],[s+'Hand',73]]);
const wL=s=>(x,y)=>lin(-y,[['Hips',-101],[s+'UpLeg',-90],[s+'UpLeg',-58],[s+'Leg',-49],[s+'Leg',-12],[s+'Foot',-6]]);
const wF=s=>(x,y,z)=>y>10?[[s+'Leg',.5],[s+'Foot',.5]]:lin(z,[[s+'Foot',5],[s+'ToeBase',11]]);
const wC=(x,y,z)=>{const a=atan2(x/22,(z+1)/18),s=a>0?0:2,A=abs(a),k=ss(1.25,1.95,A),v=ss(70,86,y),h=ss(97,103,y),out=[];for(const[i,w]of[[s,1-k],[s+1,k]]){if(w<=0)continue;out.push([COATB[i][0],w*v*(1-h)],[COATB[i][1],w*(1-v)*(1-h)])}out.push(['Hips',h]);return out.sort((p,q)=>q[1]-p[1]).slice(0,4)};
/* ---- mesh collector ---- */
const mkBuf=()=>({p:[],n:[],h:[],c:[],k:[],si:[],sw:[]}),BODY=mkBuf(),HEAD=mkBuf();let TO=BODY;
const add=(list,w)=>{const B=TO,s0=B.p.length/3,hm=new Map();for(let[g,c,k]of list){if(!g.attributes.normal)g.computeVertexNormals();g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,col=C(c);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);B.p.push(x,y,z);B.n.push(n.getX(i),n.getY(i),n.getZ(i));B.c.push(col.r,col.g,col.b);B.k.push(k||0);const W=w(x,y,z),t=W.reduce((a,b)=>a+b[1],0)||1;for(let j=0;j<4;j++){const q=W[j];B.si.push(q?(typeof q[0]==='string'?bi(q[0]):q[0]):0);B.sw.push(q?q[1]/t:0)}}}
 const key=i=>Math.round(B.p[i*3]*20)+','+Math.round(B.p[i*3+1]*20)+','+Math.round(B.p[i*3+2]*20);const e=B.p.length/3;for(let i=s0;i<e;i+=3){const a=V(...B.p.slice(i*3,i*3+3)),b=V(...B.p.slice(i*3+3,i*3+6)),c=V(...B.p.slice(i*3+6,i*3+9)),f=b.sub(a).cross(c.sub(a));for(let j=0;j<3;j++){const k=key(i+j);hm.has(k)?hm.get(k).add(f):hm.set(k,f.clone())}}for(const v of hm.values())v.normalize();for(let i=s0;i<e;i++){const v=hm.get(key(i));B.h.push(v.x,v.y,v.z)}};
const xf=(g,x,y,z,s=[1,1,1],r=[0,0,0])=>g.applyMatrix4(M4(x,y,z,s,r));
const gridG=(P,wrap,flip)=>{const m=P.length,n=P[0].length,v=[],ix=[];for(const r of P)for(const q of r)v.push(...q);for(let i=0;i<m-1;i++)for(let j=0;j<(wrap?n:n-1);j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;flip?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
/* smooth ring interpolation: rings are number lists, first value is position along the axis */
const cr=(R,sub)=>{const o=[];for(let i=0;i<R.length-1;i++)for(let k=0;k<sub;k++){const t=k/sub,a=R[max(0,i-1)],b=R[i],c=R[i+1],d=R[min(R.length-1,i+2)];o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}o.push(R.at(-1));return o};
/* tubes along y (y,rx,rz,zc,xc), x (x,ry,rz,yc,zc) or z (z,rx,ry,yc,xc) */
const PT={y:(r,a)=>[(r[4]||0)+sin(a)*r[1],r[0],(r[3]||0)+cos(a)*r[2]],x:(r,a)=>[r[0],(r[3]??144.1)+cos(a)*r[1],(r[4]??-7.1)+sin(a)*r[2]],z:(r,a)=>[(r[4]||0)+sin(a)*r[1],max(.1,(r[3]||0)+cos(a)*r[2]),r[0]]};
const out=(g,cx)=>{const p=g.attributes.position,n=g.attributes.normal;let s=0;const c=V(0,0,0);g.computeBoundingBox();g.boundingBox.getCenter(c);for(let i=0;i<p.count;i++)s+=(p.getX(i)-c.x)*n.getX(i)+(p.getY(i)-c.y)*n.getY(i)+(p.getZ(i)-c.z)*n.getZ(i);if(s<0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.computeVertexNormals()}return g};
const tubeR=(ax,R,N=20,sub=3,caps=1)=>{const df=ax==='x'?[0,0,0,144.1,-7.1]:[0,0,0,0,0];let Q=cr(R.map(r=>df.map((v,i)=>r[i]??v)),sub);if(caps){const z=r=>{const c=[...r];c[1]=c[2]=.02;return c};Q=[z(Q[0]),...Q,z(Q.at(-1))]}return out(gridG(Q.map(r=>Array.from({length:N},(_,j)=>PT[ax](r,j/N*TAU))),1))};
/* thick open sheet, coloured differently inside */
const axisOf=q=>{const[x,y,z]=q;return abs(x)>18.5&&y>125?[x,144,-7]:y<9&&z>-3?[x>0?8.2:-8.2,2,z]:y<48.5&&hypot(abs(x)-8.2,z)<13?[x>0?8.2:-8.2,y,-1]:[0,y,-2.5]};
const sheet=(P,th,c1,c2,w,k)=>{let g=gridG(P);{let d=0;const n=g.attributes.normal,m=P[0].length;P.forEach((r,i)=>r.forEach((q,j)=>{const a=axisOf(q),x=i*m+j;d+=(q[0]-a[0])*n.getX(x)+(q[1]-a[1])*n.getY(x)+(q[2]-a[2])*n.getZ(x)}));if(d<0){P=[...P].reverse();g=gridG(P)}}const n=g.attributes.normal,m=P[0].length,ip=P.map((r,i)=>r.map((q,j)=>{const x=i*m+j;return[q[0]-n.getX(x)*th,q[1]-n.getY(x)*th,q[2]-n.getZ(x)*th]}));const E=[],L=P.length;const loop=[];for(let j=0;j<m;j++)loop.push([0,j]);for(let i=1;i<L;i++)loop.push([i,m-1]);for(let j=m-2;j>=0;j--)loop.push([L-1,j]);for(let i=L-2;i>=0;i--)loop.push([i,0]);add([[g,c1,k],[gridG(ip,0,1),c2,0],[gridG([loop.map(([i,j])=>ip[i][j]),loop.map(([i,j])=>P[i][j])]),c1,0]],w)};
const cord=(P,r,c,w,k=0,rad=6,r2=r)=>{const cv=new T.CatmullRomCurve3(P.map(p=>V(...p))),n=max(2,P.length*3),g=new T.TubeGeometry(cv,n,1,rad),p=g.attributes.position;for(let i=0;i<=n;i++){const o=cv.getPointAt(i/n),q=mix(r,r2,i/n);for(let j=0;j<=rad;j++){const x=i*(rad+1)+j;p.setXYZ(x,o.x+(p.getX(x)-o.x)*q,o.y+(p.getY(x)-o.y)*q,o.z+(p.getZ(x)-o.z)*q)}}g.computeVertexNormals();add([[g,c,k]],w)};
const ribbon=(P,N,hw,th,c,w,cl)=>{const rows=[];const m=P.length;P.forEach((p,i)=>{const a=V(...P[cl?(i-1+m)%m:max(0,i-1)]),b=V(...P[cl?(i+1)%m:min(m-1,i+1)]),t=b.sub(a).normalize(),n=V(...N[i]).normalize(),s=t.clone().cross(n).normalize(),o=V(...p);rows.push([[1,1],[-1,1],[-1,0],[1,0]].map(([u,v])=>o.clone().addScaledVector(s,u*hw).addScaledVector(n,v*th).toArray()))});if(cl)rows.push(rows[0]);const g=gridG(rows,1);const f=g.toNonIndexed();f.computeVertexNormals();const p=f.attributes.position,q=f.attributes.normal;let s=0;for(let i=0;i<p.count;i++){const k=min(m-1,floor(i/24)),n=N[k];const mid=P[k];s+=(p.getX(i)-mid[0]-n[0]*0)*q.getX(i)+(p.getY(i)-mid[1])*q.getY(i)+(p.getZ(i)-mid[2])*q.getZ(i)}if(s<0){for(let i=0;i<p.count;i+=3){const a=[p.getX(i),p.getY(i),p.getZ(i)];p.setXYZ(i,p.getX(i+1),p.getY(i+1),p.getZ(i+1));p.setXYZ(i+1,...a)}f.computeVertexNormals()}add([[f,c,0]],w)};
const NAVY='#2a56b8',NAVY2='#1f4296',CREAM='#fff0d2',GREEN='#1f8a5a',GREEN2='#43b980',RED='#e8323a',LEA='#9a5226',LEA2='#6a3819',PANT='#3a3f52',GLD='#f2bd45',SIL='#b3bfd2',CYA='#8ff6ff',SKN='#ffd0a4',LIN='#d8cbb8';
/* ---- torso, coat ---- */
const TR0=[[93,13.4,9.8,-.4],[100,13.6,9.8,-.4],[106,12.5,9,-.7],[114,12.5,9,-1],[122,14.4,10,-1.7],[130,16.4,11,-2.3],[137,17.2,11,-3],[142,15.6,9.9,-3.9],[146,11.4,8,-4.4],[149,6.6,6.2,-4.7]],TRC=cr(TR0,4);
const TA=(y,o=0)=>{let i=0;while(i<TRC.length-2&&TRC[i+1][0]<y)i++;const a=TRC[i],b=TRC[i+1],t=min(1,max(0,(y-a[0])/(b[0]-a[0])));return a.map((v,j)=>mix(v,b[j],t)+(j===1||j===2?o:0))};
const on=(a,y,o)=>{const r=TA(y,o);return[sin(a)*r[1],y,r[3]+cos(a)*r[2]]},nr2=(a,y)=>[sin(a),0,cos(a)];
add([[tubeR('y',TR0,24,3),GREEN]],wT);for(const a of[-.26,0,.26])cord([146,138,130,120,110,104].map(y=>on(a,min(y,143),.25)),a?.32:.42,GREEN2,wT,0,5);
const arc=(a0,a1,ys,o,n=22)=>ys.map((y,i)=>Array.from({length:n},(_,j)=>on(mix(a0,a1,j/(n-1)),y,typeof o==='function'?o(i/(ys.length-1),j/(n-1)):o)));
const ysC=[101,105,110,115,120,125,130,134,138,141,144,146.5];sheet(arc(.52,TAU-.52,ysC,1.7,34),.9,NAVY,LIN,wT);
for(const s of[-1,1]){cord(ysC.map(y=>on(s*.52,y,1.7)),.55,GLD,wT,0,5);/* lapels */
 const L=[147,143,138,132,126,121].map((y,i)=>Array.from({length:5},(_,j)=>on(s*(.44+[.2,.42,.46,.34,.18,.04][i]*j/4),min(146,y)+(i?0:1.5),2.7)));sheet(s<0?L:L.map(r=>[...r].reverse()),.7,CREAM,CREAM,wT);for(const y of[112,118])add([[xf(new T.SphereGeometry(1,8,6),...on(s*.66,y,2)),GLD]],wT)}
/* green hem and coat skirt */
{const R=[[101,15,11,-.4],[96,15.6,11.8,-.4],[89,16.8,13.2,-.2]].map((r,i)=>Array.from({length:33},(_,j)=>{const a=j/32*TAU,z=i===2?3.4*abs(((j/4)%1)-.5)*2-2:0;return[sin(a)*r[1],r[0]+z,r[3]+cos(a)*r[2]]}));sheet(R.reverse(),.6,GREEN,GREEN2,(x,y)=>[['Hips',.75],[x>0?'LeftUpLeg':'RightUpLeg',.25]])}
for(const s of[-1,1]){const A=[.56,PI-.07],Y=[103,97,90,83,76,69,62,55,49],nA=15;const pt=(i,j)=>{const t=i/(Y.length-1),u=j/(nA-1),a=mix(A[0],A[1],u),e=t**1.15;const dip=t*t*(5*(1-ss(0,.3,u))+2.5*ss(.75,1,u)-3);return[s*sin(a)*mix(15.4,30,e),Y[i]-dip,cos(a)*mix(11.6,26,e)-1+sin(u*15)*t*1.1]};
 const P=Y.map((_,i)=>Array.from({length:nA},(_,j)=>pt(i,j)));sheet(s>0?P.map(r=>[...r].reverse()):P,.9,NAVY,LIN,wC);const L=Y.length-1;cord(Y.map((_,i)=>pt(i,0)),.6,GLD,wC,0,5);cord(Array.from({length:nA},(_,j)=>pt(L,j)),.65,GLD,wC,0,5);cord(Y.map((_,i)=>pt(i,nA-1)),.6,GLD,wC,0,5);
 const off=q=>{const l=hypot(q[0],q[2]);return[q[0]*(1+.7/l),q[1],q[2]*(1+.7/l)]};for(const[j0,d]of[[1,1],[nA-2,-1]]){cord([[8,0],[7,.6],[6,.5],[5,1.3]].map(([i,j])=>off(pt(i,j0+d*j))),.42,GLD,wC,0,5);cord([[8,1.6],[7,1.7],[6.0,2.3]].map(([i,j])=>{const q=pt(Math.round(i),j0+d*j);return off(q)}),.38,GLD,wC,0,5)}}
/* ---- belts, straps, pouch, compass ---- */
const hoop=(y0,y1,o,c,tl=0,w=rig('Hips'))=>{const R=[[0,0],[0,1.1],[1,1.1],[1,0]].map(([u,v])=>Array.from({length:26},(_,j)=>{const a=j/26*TAU,y=mix(y0,y1,u)+sin(a)*tl,r=TA(max(94,y),o+v);return[sin(a)*r[1],y,r[3]+cos(a)*r[2]]}));const g=out(gridG(R,1));const f=g.toNonIndexed();f.computeVertexNormals();add([[f,c]],w)};
hoop(99.4,103.6,2.6,LEA);hoop(94.6,97.6,3.6,LEA2,-2.6);
add([[xf(new T.BoxGeometry(6.4,5.6,1.2),0,101.5,13.3),GLD],[xf(new T.BoxGeometry(3.8,3.2,1.3),0,101.5,13.5),LEA2],[xf(new T.BoxGeometry(4.6,.8,1.4),1,101.5,13.7),SIL]],rig('Hips'));add([[xf(new T.BoxGeometry(4,4,1),-4.6,97.4,14.6,[1,1,1],[0,-.3,.2]),SIL]],rig('Hips'));
{const w=rig(['Hips',.8],['LeftUpLeg',.2]);add([[xf(new T.SphereGeometry(1,12,8),18.2,94.5,3,[3.2,4.8,4.6]),LEA],[xf(new T.BoxGeometry(2.6,4.6,8.8),19.4,96.6,3),LEA2],[xf(new T.SphereGeometry(.9,7,5),21.2,94.8,3),GLD]],w);
 const wc=rig(['Hips',.45],['LeftUpLeg',.55]),x=10.2,z=14.8;cord([[9.6,97,14.4],[10,94,15],[x,91.6,z]],.4,GLD,wc,0,5);const D=(r,h,c,o,s=20)=>[xf(new T.CylinderGeometry(r,r,h,s).rotateX(PI/2),x,87,z+o),c];const nd=(c,a)=>[xf(new T.ConeGeometry(.6,2.6,4).translate(0,1.3,0),x,87,z+1.2,[1,1,.4],[0,0,a]),c];add([D(4.3,1.3,GLD,0),D(3.4,1.5,'#fff6dc',.08),nd('#e8323a',-.5),nd('#2a56b8',PI-.5)],wc);for(let i=0;i<8;i++){const a=i/8*TAU;add([[xf(new T.BoxGeometry(.35,.9,.3),x+sin(a)*2.8,87+cos(a)*2.8,z+.95,[1,1,1],[0,0,-a]),LEA2]],wc)}add([[xf(new T.SphereGeometry(.7,7,5),x,82,z),RED],[xf(new T.OctahedronGeometry(1),x,78.6,z,[1.1,2.8,1.1]),CYA,5]],wc)}
for(const s of[1,-1]){const P=[],N=[],n=44;for(let i=0;i<n;i++){const t=i/n;let a,y;if(t<.42){const u=t/.42;a=mix(-.62,1.05,u);y=mix(143,107,u)}else{const u=(t-.42)/.58;a=mix(1.05,TAU-.62,u);y=107+36*ss(.18,.98,u)}P.push(on(a*s,y,2.5+(s>0?.5:0)));N.push(nr2(a*s))}ribbon(P,N,1.7,.9,s>0?LEA:LEA2,wT,1)}
add([[xf(new T.BoxGeometry(4.4,4.4,1),...on(.12,127.5,4.2),[1,1,1],[0,0,.75]),GLD],[xf(new T.BoxGeometry(2.4,2.4,1.2),...on(.12,127.5,4.4),[1,1,1],[0,0,.75]),LEA2]],wT);{const q=on(PI,126,4.4);add([[xf(new T.OctahedronGeometry(1),...q,[3.4,4,1.2]),SIL],[xf(new T.OctahedronGeometry(1),q[0],q[1],q[2]-.5,[1.5,1.9,1.2]),CYA,5]],wT)}
/* ---- arms ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),X=R=>R.map(r=>[r[0]*s,...r.slice(1)]),AR=(R,c,w=W,N=16)=>add([[tubeR('x',X(R),N,3),c]],w);
 AR([[8,8.6,8,141.5,-5.5],[13,8.6,8,142.6,-6.3],[18,7.7,7.6],[26,6.6,6.7],[35,6.2,6.3],[38,6.1,6.2]],NAVY);AR([[29.4,7,7.1],[30,7.5,7.6],[32.6,7.4,7.5],[33.2,6.9,7]],LEA);
 AR([[34.6,6.6,6.6],[36.4,8,8],[39,8.1,8.2],[40.2,7.3,7.4],[42,7.7,7.8],[44.6,7,7],[46.4,5.4,5.4]],CREAM);
 const br=s>0?GLD:LEA;AR([[45,5.6,5.6],[46.4,6.9,6.9],[48,6.5,6.5],[56,5.9,5.9],[64,5.1,5.1],[66,5.2,5.2],[67.6,5.8,5.8],[69,5,5]],br);
 const top=(x,a,o)=>{const r=mix(6.6,5.2,(x-47)/18)+o;return[x*s,144.1+cos(a)*r,-7.1+sin(a)*r]};
 if(s>0){const P=[[46.6,-1.3],[46.6,-.6],[46.6,0],[46.6,.6],[46.6,1.3]];sheet([47,52,57,62,66].map((x,i)=>Array.from({length:9},(_,j)=>top(x,mix(-1.15,1.15,j/8)*(1-.12*i),.9))).reverse(),.7,SIL,SIL,W);for(const q of[[[49,-.5],[52,-.5],[54,0],[58,0],[60,-.45],[64,-.4]],[[49,.5],[52,.5],[55,.75],[60,.6]],[[56,0],[58,.35],[63,.35]]])cord(q.map(([x,a])=>top(x,a,1.5)),.55,CYA,W,5,5);add([[xf(new T.OctahedronGeometry(1),...top(50.4,0,1.6),[2,1.2,1.5]),CYA,5]],W)}
 else{for(const x of[49.5,55,61]){const o=[];AR([[x-1,6.5-(x-49)*.08,6.5-(x-49)*.08],[x-.8,7-(x-49)*.08,7-(x-49)*.08],[x+.8,7-(x-49)*.08,7-(x-49)*.08],[x+1,6.5-(x-49)*.08,6.5-(x-49)*.08]],LEA2)}sheet([50,55,60,64].map((x,i)=>Array.from({length:7},(_,j)=>top(x,mix(-.7,.7,j/6)*(1-.15*i),1.3))),.7,GLD,GLD,W)}
 /* glove and fingers */
 AR([[68.4,3.8,4.2],[71,3.4,4.5],[75,3,5.3,144,-7.3],[80,2.6,5.2,143.8,-7.4],[82,2.1,4.7,143.7,-7.5]],LEA2);AR([[69.4,4.3,4.7],[70,4.7,5.1],[71.4,4.5,5],[72,3.9,4.7]],LEA);
 for(const[f,r]of[['Thumb',1.5],['Index',1.2],['Middle',1.25],['Ring',1.2],['Pinky',1.05]])for(let k=1;k<4;k++){const a=BP[bi(S+'Hand'+f+k)],b=BP[bi(S+'Hand'+f+(k+1))],m=a.clone().add(b).multiplyScalar(.5),l=a.distanceTo(b),R=r*(1-(k-1)*.1);if(f==='Thumb'&&k===1){add([[new T.CapsuleGeometry(R*1.3,l,4,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).translate(m.x,m.y,m.z),LEA2]],rig(S+'Hand'+f+k));continue}add([[new T.CapsuleGeometry(R,l*.95,4,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).translate(m.x,m.y,m.z),k===1?LEA2:SKN]],rig(S+'Hand'+f+k))}
 /* shoulders */
 const capS=(xs,rs,a0,a1,o,c1,w,yo=0)=>{const P=xs.map((x,i)=>Array.from({length:15},(_,j)=>{const a=mix(a0,a1,j/14);return[x*s,143.6+yo+cos(a)*rs[i],-7+sin(a)*rs[i]*1.02]}));sheet(s>0?P.reverse():P,.9,c1,c1,w);return i=>P[s>0?xs.length-1-i:i]};
 if(s>0){const w1=rig(['LeftShoulder',.45],['LeftArm',.55]),w2=rig('LeftArm');const rim=(E,w)=>cord(E.filter((_,i)=>i%2===0),.75,GLD,w,0,6);
  let E=capS([25,29,33.5],[9.6,9.6,8.4],-1.75,1.75,0,SIL,w2);rim(E(2),w2);E=capS([20,25,29],[10.4,10.6,9.4],-1.85,1.85,0,SIL,w2,.6);rim(E(2),w2);E=capS([9.5,12,16,20,24],[6.5,10,12,12,10.2],-1.9,1.9,0,SIL,w1,1);rim(E(4),w1);rim(E(0),w1);
  const sw=(x,a,r=13)=>[x,144.6+cos(a)*r,-7+sin(a)*r];for(const q of[-1,1]){cord([sw(11.6,q*.12,11),sw(13.4,q*.42,12),sw(17,q*.62,12.9),sw(21,q*.5,12.7),sw(23.4,q*.16,11.6)],.6,GLD,w1);cord([sw(12.5,q*1.05,11.4),sw(16,q*1.3,12.7),sw(20,q*1.2,12.8)],.55,GLD,w1)}add([[xf(new T.OctahedronGeometry(1),...sw(16,0,13),[2.4,1.3,2]),CYA,5]],w1);for(const q of[-1.2,0,1.2])add([[xf(new T.SphereGeometry(.8,7,5),...sw(26.6,q,10.6)),GLD]],w2);
  add([[xf(new T.CylinderGeometry(3.3,3.3,1.2,16).rotateX(PI/2),13.2,140,7.6,[1,1,1],[0,.25,0]),GLD],[xf(new T.CylinderGeometry(1.8,1.8,1.4,12).rotateX(PI/2),13.2,140,7.8,[1,1,1],[0,.25,0]),SIL]],rig('Spine2'))}
 else{const w1=rig(['RightShoulder',.5],['RightArm',.5]);capS([9,13,18,23],[7,9.6,9.8,8.2],-1.5,1.5,0,LEA,w1,.6);for(const q of[-.9,0,.9])add([[xf(new T.SphereGeometry(.85,7,5),-20.4,144.2+cos(q)*9.4,-7+sin(q)*9.4),GLD]],w1)}}
/* ---- legs and boots ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wL(S),X=8.2*s,LR=(R,c,w=W,N=16)=>add([[tubeR('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]??X]),N,3),c]],w);
 LR([[34,5.6,6,-1.4],[40,6.8,7.3,-.8],[46,7.3,7.9,-.2],[52,7.1,7.8,.2],[58,7.4,7.9,0],[70,8.2,8.9,-.4],[84,9.2,10,-.6],[93,9.6,10.4,-.6,X*.93],[100,8.8,9.6,-.5,X*.8]],PANT);
 for(const[y,t]of[[62,.4],[66,-.3]])cord([-.9,-.4,.1,.6].map(a=>[X+sin(a+t)*8.3,y+a*1.5,cos(a+t)*8.8-.3]),.3,'#262a38',W,0,4,.12);
 if(s<0){LR([[72,9,9.7],[72.4,9.5,10.2],[75.2,9.7,10.4],[75.6,9.2,9.9]],LEA);LR([[78,9.3,10],[78.4,9.7,10.4],[79.8,9.8,10.5],[80.2,9.3,10]],LEA2);add([[xf(new T.BoxGeometry(3,3.6,1),X-3,73.8,10),SIL],[xf(new T.BoxGeometry(2.2,10,4),X-10.6,76,1),LEA2]],W)}
 const wk=rig([S+'UpLeg',.45],[S+'Leg',.55]);{const g=flat(new T.OctahedronGeometry(1,0));xf(g,X,53.4,7.6,[5.4,8,4.2]);g.computeVertexNormals();const g2=flat(new T.OctahedronGeometry(1,0));xf(g2,X,59.6,7,[4.6,3.6,3.4]);g2.computeVertexNormals();add([[g,SIL],[g2,'#8f9cb4']],wk)}
 LR([[8,5.4,6.6,-3.4],[14,5.6,6.6,-3],[20,6.3,7,-2.6],[30,7.3,8.1,-1.6],[38,7.6,8.4,-.9],[42,7.7,8.4,-.6]],LEA,(x,y)=>lin(-y,[[S+'Leg',-13],[S+'Foot',-7]]));
 {const P=[[45.5,9.6,10.3,-.4],[42,9.7,10.3,-.5],[38,9.2,9.8,-.7],[35.5,8.5,9.2,-.9]].map((r,i)=>Array.from({length:19},(_,j)=>{const a=j/18*TAU;return[X+sin(a)*r[1],r[0]-(i===3?2.6*max(0,cos(a))**3:0),r[3]+cos(a)*r[2]]}));sheet([...P].reverse(),1,LEA2,LEA,rig(S+'Leg'))}
 for(const y of[24,13.5])LR([[y,mix(5.9,6.9,(y-13)/12)+.3,mix(6.9,7.7,(y-13)/12)+.3,-2.6],[y+.3,mix(5.9,6.9,(y-13)/12)+.9,mix(6.9,7.7,(y-13)/12)+.9,-2.6],[y+2.2,mix(6,7,(y-13)/12)+.9,mix(7,7.8,(y-13)/12)+.9,-2.5],[y+2.5,mix(6,7,(y-13)/12)+.3,mix(7,7.8,(y-13)/12)+.3,-2.5]],LEA2,rig(S+'Leg'));
 add([[xf(new T.BoxGeometry(3.4,3.4,1),X,25.2,6.2),GLD]],rig(S+'Leg'));{const g=xf(flat(new T.OctahedronGeometry(1,0)),X,31,6.4,[3,4.6,1.8]);g.computeVertexNormals();add([[g,'#8f9cb4']],rig(S+'Leg'))}
 const F=(R,c)=>add([[tubeR('z',R.map(r=>[...r,X]),14,3),c]],wF(S));F([[-10.4,3.3,3,4],[-8.5,4.5,4.6,5],[-3,5,6.2,6.6],[2,5.1,5.6,6.2],[7,5.4,4.4,4.9],[12,5.3,3.5,3.9],[16,4.2,2.7,3.1],[18.4,2,1.4,2.2]],LEA);F([[-11,3.8,1,1],[-8,5,1.2,1.1],[0,4.9,1.2,1.1],[8,5.9,1.2,1.1],[14,5.4,1.2,1.1],[19,2.4,1,1]],LEA2);
 sheet([-2.4,0,2.4].map(z=>Array.from({length:9},(_,j)=>{const a=mix(-1.7,1.7,j/8);return[X+sin(a)*5.9,6.4+cos(a)*6-z*.22,z+2.4]})),.8,SIL,SIL,rig(S+'Foot'))}
/* ---- sword, sheathed at the left hip ---- */
const SWORD=BN.length,SCAB=SWORD+1;
{const w=rig('Hips'),Q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(-.1,.66,.74).normalize()),O=V(21.5,95,1),g=()=>[[SWORD,1]],sc=()=>[[SCAB,1]],S=(g,c,k)=>[g.applyQuaternion(Q).translate(O.x,O.y,O.z),c,k],/* grip and blade have a bone of their own, so that he can draw it. As long as nobody moves that bone it stays in the scabbard */bx=(a,b,c,x,y,z,r=0)=>new T.BoxGeometry(a,b,c).rotateX(r).translate(x,y,z);
 const sh=new T.CylinderGeometry(3.4,2.3,70,4,1).rotateY(PI/4).scale(.55,1,1.15).translate(0,-28,0);add([S(sh,LEA2)],sc);for(const y of[4.5,-14,-40])add([S(new T.CylinderGeometry(3.7,3.6,2.6,4).rotateY(PI/4).scale(.6,1,1.15).translate(0,y,0),y===4.5?GLD:SIL)],sc);add([S(new T.ConeGeometry(2.8,9,4).rotateX(PI).rotateY(PI/4).scale(.6,1,1.15).translate(0,-66,0),SIL)],sc);
 /* the scabbard too can be tilted, round its mouth */for(const[n,y]of[['Sword',0],['Scabbard',7]]){BN.push(n);BP.push(V(0,y,0).applyQuaternion(Q).add(O));BQ.push(Q.clone());PAR.push(bi('Hips'))}
 {const R=[[8,2.5],[-20,2.3],[-46,1.95],[-54,1.5],[-61,.05]],P=R.map(([y,r])=>[[.55*min(1,r),0],[0,1],[-.55*min(1,r),0],[0,-1]].map(([x,z])=>[x,y,z*r]));const h=out(gridG(P,1)).toNonIndexed();h.computeVertexNormals();add([S(h,'#e4f1fb')],g)}
 add([S(bx(2.2,3,12,0,9.5,0),GLD),S(bx(1.8,2.6,8,0,12,6.6,-.75),GLD),S(bx(1.8,2.6,8,0,12,-6.6,.75),GLD),S(bx(1.6,2.2,5,0,7,5.6,.7),GLD),S(bx(1.6,2.2,5,0,7,-5.6,-.7),GLD),S(new T.OctahedronGeometry(1).scale(2,3.2,2.6).translate(0,9.8,0),CYA,5)],g);add([S(new T.CylinderGeometry(1.35,1.5,15,8).translate(0,19,0),'#8a2f26')],g);for(const y of[14,17,20,23])add([S(new T.TorusGeometry(1.5,.3,5,10).rotateX(PI/2).translate(0,y,0),LEA2)],g);add([S(new T.OctahedronGeometry(1).scale(2.1,3,2.1).translate(0,28.4,0),GLD)],g);
 ribbon(Array.from({length:8},(_,i)=>{const t=i/7;return[mix(15,22.4,t),mix(97,92,t),mix(6,-3,t)]}),Array.from({length:8},()=>[1,.1,.1]),1.2,.8,LEA,w)}
TO=HEAD;
/* ---- collar ---- */
{const ys=[[145,11,9.6],[149,12.4,10.8],[153.5,13.6,12.2],[157,15.2,13.8]],P=ys.map(([y,a,b],i)=>Array.from({length:21},(_,j)=>{const q=mix(.62,TAU-.62,j/20),e=(1-ss(0,.22,j/20)+ss(.78,1,j/20));return[sin(q)*a*(1+e*.08*i),y+e*i*.9,cos(q)*b-4.6]}));sheet(P,.9,NAVY2,CREAM,rig('Spine2'));cord(P[3],.55,GLD,rig('Spine2'),0,5)}
/* ---- head ---- */
const wH=rig('Head');add([[tubeR('y',[[146,5.6,5.8,-4.4],[153,5,5.4,-3.6],[161,5.3,6,-2.4]],14,3),SKN]],(x,y)=>lin(y,[['Neck',153],['Head',160]]));
const HR=[[157.8,.7,.9,5.9],[158.6,2.7,2.9,4.9],[160.4,5.3,5.8,2.6],[163,7.1,8.2,.6],[166.4,8.1,9.8,-.5],[170,8.9,10.6,-1.2],[174,9.2,11,-1.6],[178,8.9,10.6,-1.8],[181.6,7.4,8.9,-1.9],[184,4.7,5.7,-2],[185.2,.3,.4,-2]];
const faceG=(()=>{const Q=cr(HR,4),P=Q.map(r=>Array.from({length:32},(_,j)=>{const a=j/32*TAU,c=cos(a),fl=c>0?1-.055*c*c*c:1;return[sin(a)*r[1],r[0],r[3]+c*r[2]*fl]}));return out(gridG(P,1))})();
for(const s of[-1,1])add([[xf(new T.SphereGeometry(1,10,8),s*9,168.6,-1.6,[1.2,2.9,1.9],[0,s*.3,0]),SKN]],wH);{const g=new T.ConeGeometry(1,2.6,5);xf(g,0,166.3,9.5,[.75,1,.95],[.32,0,0]);add([[g,SKN]],wH)}
/* hair: every lock is a curved, tapered blade */
const pol=(az,el,r=1)=>{az*=PI/180;el*=PI/180;return V(sin(az)*cos(el)*9.7*r,173.2+sin(el)*12.6*r,-1.8+cos(az)*cos(el)*11.4*r)},HC=V(0,172,-2),HCOL=['#20222e','#2a2d3d','#181922'];
const lock=(a,b,c,w0,col,th=.42)=>{const cv=new T.CatmullRomCurve3([a,a.clone().lerp(b,.5).add(b.clone().sub(HC).normalize().multiplyScalar(.6)),b,b.clone().lerp(c,.55).add(b.clone().sub(HC).normalize().multiplyScalar(.35)),c]),n=9,P=[];for(let i=0;i<=n;i++){const t=i/n,o=cv.getPoint(t),d=cv.getTangent(t),N=o.clone().sub(HC).normalize(),s=d.clone().cross(N).normalize();N.copy(s).cross(d).normalize();const w=max(.03,w0*(.7+.5*sin(min(1,t*1.6)*PI*.5))*(1-t**2.2)),h=w*th;P.push([[1,0],[.45,.85],[0,1.25],[-.45,.85],[-1,0],[0,-.7]].map(([u,v])=>o.clone().addScaledVector(s,u*w).addScaledVector(N,v*h).toArray()))}add([[out(gridG(P,1)),col]],wH)};
add([[xf(new T.SphereGeometry(1,20,12,0,TAU,0,1.75),0,173.4,-2.6,[9.9,12.9,11.2],[-.42,0,0]),HCOL[2]]],wH);
const LK=(r,m,t,w,k=0,th)=>lock(pol(...r),pol(...m),pol(...t),w,k<3?HCOL[k]:'#454c68',th);
for(const L of[ /* fringe: swept from a parting on his right */
 [[-24,64],[-52,34,1.16],[-80,-10,1.24],3.6,0],[[-18,68],[-38,38,1.18],[-54,-4,1.2],3.3,1],[[-10,70],[-22,40,1.2],[-34,7,1.22],2.9,3],[[-4,72],[-9,42,1.21],[-17,-6,1.19],2.8,0],[[2,72],[10,44,1.24],[-3,3,1.24],3.1,1],[[8,72],[26,44,1.24],[14,-2,1.22],3.3,0],[[12,70],[42,42,1.22],[36,-1,1.22],3.4,3],[[16,68],[56,38,1.2],[58,-6,1.22],3.5,1],[[22,62],[72,30,1.18],[84,-16,1.24],3.6,0],
 /* sides */[[-60,50],[-84,8,1.12],[-86,-40,1.1],3.4,1],[[-80,44],[-104,2,1.16],[-116,-34,1.3],3.8,0],[[60,50],[86,6,1.12],[88,-42,1.1],3.4,0],[[80,44],[106,2,1.16],[118,-34,1.3],3.8,1],
 /* crown: tousled, lying back over the head with a few raised tips */[[-30,80],[-48,58,1.13],[-74,30,1.36],4.3,1],[[30,80],[50,58,1.14],[78,30,1.38],4.4,0],[[-8,84],[-20,66,1.15],[-40,52,1.34],3.6,3],[[12,82],[20,66,1.16],[44,54,1.36],3.7,1],[[80,78],[92,48,1.13],[108,16,1.4],4.6,3],[[-80,78],[-94,48,1.13],[-110,16,1.4],4.6,0],[[130,80],[138,52,1.14],[146,22,1.44],4.7,1],[[-130,80],[-138,52,1.14],[-146,22,1.44],4.7,3],[[180,82],[178,56,1.14],[172,28,1.46],4.8,0],[[60,84],[66,66,1.16],[84,50,1.4],3.7,0],[[-60,84],[-68,66,1.16],[-86,50,1.38],3.7,1],[[150,84],[154,70,1.18],[160,50,1.44],3.9,3],[[-150,84],[-156,70,1.18],[-164,52,1.42],3.8,0],[[0,88],[8,80,1.17],[-6,74,1.36],2.8,1]])LK(...L);
for(const[el,te,r,st,o,w]of[[54,6,1.42,25,0,4.2],[30,-16,1.36,23,11,4],[6,-38,1.26,21,3,3.6],[-14,-58,1.1,22,12,3]])for(let a=110+o*.5;a<=250;a+=st)LK([a,el],[a+rr(-3,3),(el+te)/2+8,1.2],[a+(a-180)*.06+rr(-6,6),te+rr(-6,7),r+rr(-.03,.1)],w,floor(rnd()*3.5));
/* face, painted on a small canvas (32 px per cm). shut: his eyes are closed. o: a look (heroes/rider-face.js), without it he is calm.
   brow: how far the brows are drawn together and down, lid: how far the upper lids are lowered, glow: his eyes burn with wind, mouth: smile, firm, shout or grin */
const faceTex=(shut,o={})=>{const{brow:B=0,lid:L=0,glow=0,mouth='smile'}=o,c=document.createElement('canvas');c.width=640;c.height=960;const x=c.getContext('2d'),X=v=>320+v*32,Y=v=>(187-v)*32;/* only: nothing but the light of his eyes, on black */const only=o.only;x.fillStyle=only?'#000':SKN;x.fillRect(0,0,640,960);x.lineCap=x.lineJoin='round';const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=only?'#000':s;x.lineWidth=w;x.stroke()}};
 if(!only){x.fillStyle='#f2a884';x.globalAlpha=.55;P([[-9,177],[-9,174],[-5,172.2,0,173],[5,172.2,9,174],[9,177]],'#e89a76');x.globalAlpha=.35;for(const s of[-1,1]){x.beginPath();x.ellipse(X(s*5.4),Y(165.4),42,20,0,0,7);x.fill()}x.globalAlpha=1}
 for(const s of[-1,1]){const e=(a,b)=>[s*a,b],E=(a,b,c,d)=>[s*a,b,s*c,d],ink='#141420',disc=(dx,y,w,h,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(X(s*3.75+dx),Y(y),w,h,0,0,7);x.fill()};
  if(shut){P([e(1.9,168.8),E(3.8,167.9-.3*B,5.9,169.2)],0,ink,13);if(B>.5)for(const q of[.0,.7])P([e(5.9-q,169.0-q*.35),e(6.6-q,168.5-q*.45)],0,ink,6)}else{x.save();P([e(1.7,168.6),E(2.2,171-1.1*L,4,171.2-.8*L),E(5.7,171-.2*L,6,169.4),E(5.4,167.4+.3*L,3.8,167.3+.3*L),E(2.2,167.3+.4*L,1.7,168.6)],glow?'#8ff4ff':'#ffffff');x.clip();
   if(glow){const g=x.createRadialGradient(X(s*3.75),Y(169.1),6,X(s*3.75),Y(169.1),80);g.addColorStop(0,'#ffffff');g.addColorStop(.42,'#f2ffff');g.addColorStop(.7,'#8ff0ff');g.addColorStop(1,'#25b9e6');x.fillStyle=g;x.fillRect(X(-9),Y(174),600,260);x.strokeStyle='#4fd8f5';x.lineWidth=5;x.beginPath();x.ellipse(X(s*3.75),Y(169.1),34,40,0,0,7);x.stroke()}
   else{disc(0,169.3-.2*L,46-7*L,62-10*L,'#5a2a0c');disc(0,169-.2*L,38-6*L,53-10*L,'#d9861f');disc(0,168.3,28-4*L,27-4*L,'#ffc64a');disc(0,169.3-.3*L,17-5*L,27-9*L,'#2a1206');x.fillStyle='#00000055';x.fillRect(X(-9),Y(171.4-.8*L),600,24);disc(-.55,170.15-.6*L,12-3*L,14-4*L,'#fff');x.fillStyle='#fff';x.beginPath();x.arc(X(s*3.75+.6),Y(168.3),6,0,7);x.fill()}
   x.restore();
   P([e(1.55,168.9+.1*L),E(2.2,171.3-1.2*L,4.1,171.4-.8*L),E(5.7,171.3-.3*L,6.4+.2*L,170.2+.2*L)],0,ink,17+3*L);P([e(2.6,167.4+.3*L),E(4,166.9+.3*L,5.4,167.7+.2*L)],0,B>.5?ink:'#8a4a34',5+2*B);if(B<.5)P([e(2.5,172.2),E(4,172.6,5.6,172)],0,'#c97f5e',5)}
  if(only)continue;P([e(1.3-.25*B,171.9-1.0*B),E(3.6,173.7-1.1*B,7.2+.2*B,173.9+.8*B),E(4,175-.2*B,1.1-.2*B,173.4-.8*B)],'#15161f','#15161f',9);
  /* the skin folds where the brows meet */if(B>.5)P([e(.55,172.6),E(.35,171.8,.62,171.1)],0,'#a85f45',6)}
 if(!only){P([[-.5,165.4],[.1,165,.6,165.3]],0,'#b5684a',6);if(mouth==='smile'){P([[-2.5,162.4],[-.4,161.5,1.6,162.1],[2.3,162.4,2.8,163.1]],0,'#7a3324',8);P([[-.8,160.7],[.2,160.45,1.1,160.7]],0,'#d98f6c',6)}
 else if(mouth==='firm'){P([[-2.3,161.7],[-1.2,162.3,0,162.25],[1.2,162.3,2.3,161.7]],0,'#5e2418',9);P([[-.9,160.6],[0,160.9,.9,160.6]],0,'#c97f5e',6)}
 else{const M=mouth==='shout'?[[-2.5,163.0],[0,163.7,2.5,163.0],[2.9,161.4,1.9,159.9],[0,159.2,-1.9,159.9],[-2.9,161.4,-2.5,163.0]]:[[-2.3,162.3],[.2,162.0,3.2,163.6],[2.9,161.6,1.2,161.0],[-1.0,160.9,-2.3,162.3]];x.save();P(M,'#4a1512');x.clip();x.fillStyle='#ffffff';mouth==='shout'?(x.fillRect(X(-4),Y(164),256,40),x.fillRect(X(-4),Y(160.3),256,60)):x.fillRect(X(-4),Y(164),256,100);if(mouth==='shout'){x.fillStyle='#c4524a';x.beginPath();x.ellipse(X(0),Y(160.2),38,20,0,0,7);x.fill()}x.restore();P(M,0,'#3a1410',8);if(mouth==='grin')P([[3.3,164.1],[3.7,163.6,3.5,163.0]],0,'#a85f45',6);else for(const s of[-1,1])P([[s*3.3,165],[s*4.1,163.6,s*3.6,161.8]],0,'#c97f5e',6)}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
/* ---- skeleton and skinned meshes ---- */
const BONES=BN.map((n,i)=>{const b=new T.Bone();b.name=n;return b});BONES.forEach((b,i)=>{const p=PAR[i];if(p<0){b.position.copy(BP[i]);b.quaternion.copy(BQ[i])}else{const iq=BQ[p].clone().invert();b.position.copy(BP[i]).sub(BP[p]).applyQuaternion(iq);b.quaternion.copy(iq.multiply(BQ[i]));BONES[p].add(b)}});
const rigG=new T.Group();rigG.add(BONES[0]);hero.add(rigG);rigG.updateMatrixWorld(true);const SK=new T.Skeleton(BONES);
const skin=(g,m)=>{const s=new T.SkinnedMesh(g,m);s.frustumCulled=false;rigG.add(s);s.bind(SK,new T.Matrix4());return s};
const inkH=inkM.clone();inkH.color=now.ink;U.wh={value:2};inkH.onBeforeCompile=s=>{inkM.onBeforeCompile(s);s.uniforms.uW=U.wh};inkH.customProgramCacheKey=()=>'heroink';wear(inkH);
const buf=(B,hu)=>{const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',B.p,3);f('normal',hu?B.h:B.n,3);if(!hu){f('color',B.c,3);f('kind',B.k,1);f('uv',new Array(B.p.length/3*2).fill(-10),2)}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(B.si,4));f('skinWeight',B.sw,4);return g};
const gB=buf(BODY),gH=buf(HEAD),skinM=mat.clone();skinM.onBeforeCompile=mat.onBeforeCompile;wear(skinM,kindsOf(gB,gH));
const bodyM=[skin(gB,skinM),skin(buf(BODY,1),inkH)],headM=[skin(gH,skinM),skin(buf(HEAD,1),inkH)];
{const p=faceG.attributes.position,n=p.count,uv=[],si=[],sw=[];for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);uv.push(z<-1.5?.02:.5+x/20,z<-1.5?.98:(y-157)/30);si.push(bi('Head'),0,0,0);sw.push(1,0,0,0)}faceG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));faceG.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));faceG.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4))}
const NIGHT=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);NIGHT.colorSpace=T.SRGBColorSpace;NIGHT.needsUpdate=true;const FT=[faceTex(0),faceTex(1)],faceM=new T.MeshToonMaterial({gradientMap:ramp,map:FT[0],/* what shines by itself: nothing, until the wind looks out of him (heroes/rider-face.js) */emissive:'#ffffff',emissiveIntensity:.8,emissiveMap:NIGHT});headM.push(skin(faceG,faceM));{const h=new T.BufferGeometry();for(const k of['position','normal','skinIndex','skinWeight'])h.setAttribute(k,faceG.attributes[k]);h.setIndex(faceG.index);headM.push(skin(h,inkH))}
for(const m of[bodyM[0],headM[0],headM[2]])m.castShadow=m.receiveShadow=true;headM[2].receiveShadow=false;
rigG.scale.setScalar(HS);

/* who is being played. kit: what this character can do beyond walking, climbing and gliding (see src/heroes). body, head: what is drawn */
export const WHO={id:'rider',kit:null,body:bodyM,head:headM,faceM,FT,/* the first hero's own body, whoever is played */own:{body:bodyM,head:headM,faceM,FT}};
/* the tailor's tools, for the clothes of the other characters. into: which collection the next pieces go to */
export const TOOLS={add,into:B=>{TO=B},xf,gridG,out,cr,tubeR,sheet,cord,ribbon,hoop,on,nr2,TA,lin,rig,wT,wA,wL,wF,wC,wH,HR,lock,pol,faceG,ramp};
export {faceTex,SWORD,SCAB,rigG,skin,buf,mkBuf,inkH,hero,GL,AN,HS,BN,bi,BP,BQ,PAR,NM,CH,BONES,headM};
