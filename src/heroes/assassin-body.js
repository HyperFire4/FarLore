/* The assassin's clothes and gear, built on the same skeleton as the first hero (centimetres, T-pose), so every move fits him too */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V} from '../world/palette.js';
import {mat,ramp,wear,kindsOf} from '../world/ink.js';
import {flat} from '../world/kit.js';
import {TOOLS,skin,buf,mkBuf,inkH,bi,BP} from '../world/hero.js';

const {add,into,xf,gridG,out,tubeR,sheet,cord,ribbon,hoop,on,nr2,cr,lin,rig,wT,wA,wL,wF,wC,wH,HR,faceG}=TOOLS,TAU=PI*2;
const CLOTH='#455273',PANEL='#36415f',HOOD='#3a4668',DARK='#23262f',TROU='#343846',LEA='#7a4a30',LEA2='#52321f',STEEL='#a3adbb',STEEL2='#7d8898',EDGE='#565f70',BRASS='#d3953a',BRASS2='#93601f',RED='#b52a37',RED2='#86202c',SKN='#d9a27c',EYE='#35f0dc';
const box=(w,h,d,x,y,z,r=[0,0,0])=>xf(new T.BoxGeometry(w,h,d),x,y,z,[1,1,1],r),b3=box,gem=(x,y,z,s,r=[0,0,0])=>{const g=xf(flat(new T.OctahedronGeometry(1,0)),x,y,z,s,r);g.computeVertexNormals();return g};

/* a fold of cloth that goes all the way round: p(q) is its middle line, h how high and t how thick the roll is */
const fold=(p,h,t,c,w,n=30)=>{const R=[];for(let i=0;i<=n;i++){const q=i/n*TAU,o=p(q),k=1+.13*sin(q*5+h)+.08*sin(q*9);R.push(Array.from({length:9},(_,j)=>{const a=j/9*TAU,u=cos(a)*t*k,v=sin(a)*h*(1+.1*sin(q*7+1));return[o[0]+sin(q)*u,o[1]+v,o[2]+cos(q)*u]}))}add([[out(gridG(R,1)),c]],w)};
const buckle=(q,w,h,r,c=STEEL)=>{for(const[a,b,x,y]of[[w,.9,0,h/2],[w,.9,0,-h/2],[.9,h,w/2,0],[.9,h,-w/2,0],[w*.8,.6,0,0]])add([[new T.BoxGeometry(a,b,.9).translate(x,y,0).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...r,'YXZ'))).translate(...q),c]],rig(...(q[1]>108?['Spine1','Spine2'].map(k=>[k,.5]):['Hips'])))};

const body=()=>{
/* ---- chest: a close jacket of panels, broad at the shoulders ---- */
add([[tubeR('y',[[93,13,9.4,-.4],[100,13,9.4,-.4],[106,12.2,8.8,-.7],[114,12.6,9.1,-1],[122,14.8,10.2,-1.7],[130,17.2,11.4,-2.3],[137,18,11.4,-3],[142,16,10.1,-3.9],[146,11.4,8,-4.4],[149,6.6,6.2,-4.7]],24,3),CLOTH]],wT);
const ys=[99,103,108,113,119,125,131,136,140,143];
/* side panels, darker, and the seams of the jacket */
for(const s of[-1,1]){const a0=y=>mix(.62,1.02,ss(104,134,y)),P=ys.map(y=>Array.from({length:10},(_,j)=>on(s*mix(a0(y),1.95,j/9),y,1.5)));sheet(P,.7,PANEL,PANEL,wT);cord(P.map(r=>r[0]),.36,DARK,wT,0,4);cord(ys.map(y=>on(s*2.62,y,1.3)),.34,DARK,wT,0,4)}
cord(ys.map(y=>on(.0,y,1.5)),.46,DARK,wT,0,4);for(const y of[107,113,119,125,131,137])for(const s of[-1,1])add([[xf(new T.SphereGeometry(.55,6,5),...on(s*.1,y,1.7)),STEEL2]],wT);
/* two straps that cross on the chest */
for(const s of[1,-1]){const P=[],N=[],n=40;for(let i=0;i<n;i++){const t=i/n;let a,y;if(t<.42){const u=t/.42;a=mix(-.66,1.12,u);y=mix(144,107,u)}else{const u=(t-.42)/.58;a=mix(1.12,TAU-.66,u);y=107+37*ss(.12,.98,u)}P.push(on(a*s,y,2.6+(s>0?.6:0)));N.push(nr2(a*s))}ribbon(P,N,s>0?1.75:1.45,.8,s>0?LEA:LEA2,wT,1)}
{const q=on(-.36,137.6,4.4);buckle(q,4.6,4.4,[0,-.36,.72])}
/* ---- the case of his wings: small and flat between the shoulder blades, with brass sockets where the wings come out. Its feather lids move, they are drawn in wings.js ---- */
{const w=rig('Spine2'),o=[[5.6,142.6],[8.4,139],[8.6,130],[6.4,122],[2.4,118.4]],plate=(k,z,d)=>{const m=130.5,sh=new T.Shape([...o,...o.map(([x,y])=>[-x,y]).reverse()].map(([x,y])=>new T.Vector2(x*k,m+(y-m)*k)));return new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}).translate(0,0,z)},disc=(r,h,x,y,z,n=16)=>new T.CylinderGeometry(r,r,h,n).rotateX(PI/2).translate(x,y,z);
 add([[plate(1,-19.4,6),DARK],[plate(1.09,-17.2,1.5),BRASS2],[plate(.92,-20.2,1.2),EDGE]],w);
 for(const s of[1,-1])add([[new T.CylinderGeometry(3.3,3.3,2.4,14).rotateZ(PI/2).translate(s*8.6,136.5,-17.4),BRASS],[new T.CylinderGeometry(2,2,3,10).rotateZ(PI/2).translate(s*8.8,136.5,-17.4),DARK],[xf(new T.SphereGeometry(.8,6,5),s*6.6,123.4,-17.6),STEEL]],w);
 add([[box(1.5,18,1.6,0,130,-23),BRASS2],[disc(3.6,2.6,0,141.2,-22.6),BRASS],[disc(2.2,3.4,0,141.2,-22.8),BRASS2],[disc(1.1,4.2,0,141.2,-23,6),STEEL],[xf(new T.SphereGeometry(1,6,5),0,121,-23.4),STEEL]],w)}
/* belts: a broad one with pouches, a thin one that hangs askew */
hoop(97.4,103.6,2.6,LEA);hoop(103.4,104.4,2.9,LEA2);hoop(96.6,97.6,2.9,LEA2);hoop(91.4,94,4.4,LEA2,2.8);
buckle(on(0,100.5,4.4),6.2,6,[0,0,0]);buckle(on(.5,92.6+1.3,6),3.4,3.4,[0,.5,0],BRASS);
for(const[a,w]of[[.55,5],[.93,5],[1.32,4.6],[-.55,5],[-.93,5],[-1.32,4.6],[2.15,5],[-2.15,5]]){const q=on(a,99.4,5);add([[box(w,7.6,3.4,...q,[0,a,0]),LEA],[box(w+.8,3,4,q[0],q[1]+2.9,q[2],[0,a,0]),LEA2],[xf(new T.SphereGeometry(.7,6,5),q[0]+sin(a)*2.3,q[1]+1.7,q[2]+cos(a)*2.3),BRASS]],rig('Hips'))}
/* ---- two bare daggers crossed on the lower back ---- */
for(const s of[1,-1]){const w=rig('Hips'),q=new T.Quaternion().setFromAxisAngle(V(0,0,1),s*1.0),o=V(0,99,-15.6-(s>0?1.6:0)),put=(g,c)=>add([[g.applyQuaternion(q).translate(o.x,o.y,o.z),c]],w);
 {const b=[[2.1,3],[2.3,-4],[1.9,-11],[.05,-18.5]],R=b.map(([r,y])=>[[r,0],[.2,.55],[-r,0],[.2,-.55]].map(([x,z])=>[x+(y<-8?(-8-y)*.12:0),y,z]));add([[(()=>{const g=out(gridG(R,1)).toNonIndexed();g.computeVertexNormals();return g.applyQuaternion(q).translate(o.x,o.y,o.z)})(),'#cdd6e2']],w)}
 put(new T.BoxGeometry(7.2,1.7,2.6).translate(0,4,0),STEEL2);put(new T.CylinderGeometry(1.15,1.3,10,8).translate(0,10,0),LEA2);for(const y of[6.6,9,11.4,13.8])put(new T.TorusGeometry(1.35,.3,5,8).rotateX(PI/2).translate(0,y,0),DARK);put(new T.SphereGeometry(1.8,8,6).translate(0,16,0),STEEL)}
/* ---- coat: four panels, open in front and slit behind, with pointed corners ---- */
for(const s of[-1,1]){const S=s>0?'LeftUpLeg':'RightUpLeg',nA=12,Y=[102,96,90,83,76,69,62,56],L=Y.length-1;
 {const pt=(i,j)=>{const t=i/L,u=j/(nA-1),a=mix(1.36,PI-.07,u),e=t**1.1,dip=t*t*(3+7*u*u-3*sin(u*PI));return[s*sin(a)*mix(15.4,23.5,e),Y[i]-dip,cos(a)*mix(11.8,22.5,e)-1]},P=Y.map((_,i)=>Array.from({length:nA},(_,j)=>pt(i,j)));
  sheet(s>0?P.map(r=>[...r].reverse()):P,.9,CLOTH,DARK,wC);cord(Array.from({length:nA},(_,j)=>pt(L,j)),.55,PANEL,wC,0,5);for(const j of[0,nA-1])cord(Y.map((_,i)=>pt(i,j)),.5,PANEL,wC,0,5);cord(Y.map((_,i)=>pt(i,5)),.3,DARK,wC,0,4)}
 {const F=[102,96,90,84,78,72,67],M=F.length-1,w=(x,y)=>lin(-y,[['Hips',-97],[S,-80]]),pt=(i,j)=>{const t=i/M,u=j/9,a=s*mix(.36-.05*t,1.52,u),y=F[i]-t*t*(8*(1-u)**2+2*u),r=on(a,max(F[i],94),2.4+5*t);return[r[0]*(1+.05*t),y,r[2]+1.5*t]},P=F.map((_,i)=>Array.from({length:10},(_,j)=>pt(i,j)));
  sheet(s>0?[...P].reverse():P,.9,PANEL,DARK,w);cord(P[M],.55,CLOTH,w,0,5);cord(P.map(r=>r[0]),.5,CLOTH,w,0,5);cord(P.map(r=>r[4]),.3,DARK,w,0,4)}}
/* ---- arms, and a grapple gun on each ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),X=R=>R.map(r=>[r[0]*s,...r.slice(1)]),AR=(R,c,w=W,N=16)=>add([[tubeR('x',X(R),N,3),c]],w),fore=rig(S+'ForeArm');
 AR([[8,8.6,8,141.5,-5.5],[13,8.8,8.2,142.6,-6.3],[18,8.2,8],[26,7.2,7.3],[31,6.9,7],[35,6.4,6.5],[39,6.6,6.6],[43,6.1,6.2],[47,5.8,5.9]],CLOTH);
 for(const x of[31.4])AR([[x,6.9,7],[x+.4,7.6,7.7],[x+3.4,7.4,7.5],[x+3.8,6.7,6.8]],LEA);
 for(const x of[39.4,42.2])AR([[x,6.2,6.3],[x+.7,7,7],[x+1.6,6.2,6.3]],CLOTH);
 /* bracer of brown leather with two buckled straps */
 AR([[45,5.6,5.7],[46.2,7.2,7.3],[48,7,7.1],[56,6.2,6.4],[64,5.4,5.6],[67.6,5.6,5.8],[69.4,5,5.2]],LEA);
 for(const x of[47.2,55,65.4]){const r=x<50?7:x<60?6.3:5.5;AR([[x-1.5,r,r],[x-1.2,r+.8,r+.9],[x+1.2,r+.8,r+.9],[x+1.5,r,r]],LEA2)}
 for(const x of[55,65.4])add([[box(3.4,.8,3.6,x*s,143.6+(x<60?-7.2:-6.2),-7),STEEL]],fore);
 /* the gun: a brass plate, a drum of steel cable, two pistons, a brass block and the hook on its rod */
 const z=-7,py=151.4,pl=[[43.5,-3.2],[43.5,3.2],[46.4,6.8],[53.6,6.8],[57,4.6],[63.4,4.2],[66.6,5],[71,3.2],[71,-3.2],[66.6,-5],[63.4,-4.2],[57,-4.6],[53.6,-6.8],[46.4,-6.8]];
 {const sh=new T.Shape(pl.map(([x,v])=>new T.Vector2(x,v))),pg=(h,k,y)=>{const g=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}).translate(-57,0,0).scale(k,k,1).translate(57,0,0).rotateX(-PI/2).translate(0,y,z);if(s<0)g.rotateZ(0).applyMatrix4(new T.Matrix4().makeScale(-1,1,1)),g.index||(()=>{const p=g.attributes.position;for(let i=0;i<p.count;i+=3){const a=[p.getX(i),p.getY(i),p.getZ(i)];p.setXYZ(i,p.getX(i+1),p.getY(i+1),p.getZ(i+1));p.setXYZ(i+1,...a)}g.computeVertexNormals()})();return g};
  add([[pg(2.2,1,py-2),BRASS2],[pg(1.3,.94,py+.1),BRASS]],fore);for(const[x,v]of[[45.6,3.6],[45.6,-3.6],[68.6,2],[68.6,-2]])add([[xf(new T.SphereGeometry(.7,6,5),x*s,py+1.6,z+v),STEEL]],fore)}
 const cy=(r0,r1,h,x,y,Z=z,n=18)=>new T.CylinderGeometry(r0,r1,h,n).translate(x*s,y,Z),cx=(r0,r1,l,x,y=154.4,Z=z,n=10)=>new T.CylinderGeometry(r0,r1,l,n).rotateZ(-PI/2*s).translate(x*s,y,Z);
 add([[cy(6.4,6.4,1.4,50,153.2),BRASS2],[cy(4.9,4.9,4.6,50,155.6),STEEL2]],fore);for(const h of[154.7,155.9,157.1])add([[new T.TorusGeometry(5.2,.62,6,20).rotateX(PI/2).translate(50*s,h,z),h===155.9?STEEL2:STEEL]],fore);
 add([[cy(6.2,6.2,1.3,50,158.5),BRASS],[cy(4.2,4.6,.8,50,159.4),BRASS2],[cy(1.7,1.9,1.4,50,160.2,z,8),STEEL]],fore);
 for(const Z of[-2.1,2.1])add([[cx(1.15,1.15,9,60,154.6,z+Z),STEEL],[cx(1.6,1.6,2.2,57.4,154.6,z+Z),EDGE]],fore);
 add([[b3(4.4,5.4,7.6,66.4*s,154.4,z),BRASS],[cx(2.6,2.2,2.4,69.6),BRASS2],[cx(1.9,1.9,1.6,71.4),BRASS]],fore);
 add([[cx(.95,.95,12,77.4),STEEL],[cx(1.5,.15,4.4,86.6,154.4,z,6),STEEL]],fore);for(let i=0;i<3;i++){const a=i/3*TAU+PI/2;cord([[85.4,.4],[84,2.6],[81,4.7],[78.2,5.3],[76.4,4.9]].map(([x,r])=>[x*s,154.4+sin(a)*r,z+cos(a)*r]),1.05,STEEL,fore,0,6,.2)}
 /* glove without fingertips, a steel plate on the back of the hand */
 AR([[68.4,4.1,4.6],[71,3.7,4.9],[75,3.3,5.5,144,-7.3],[80,2.8,5.4,143.8,-7.4],[82,2.3,4.8,143.7,-7.5]],LEA2);{const P=[70.5,74,78,81.4].map((x,i)=>Array.from({length:7},(_,j)=>{const u=j/3-1;return[x*s,148.2-i*.42-u*u*1.5,-7.3+u*(4.2-(i===3?1.6:0))]}));sheet(s>0?[...P].reverse():P,.8,STEEL,STEEL2,rig(S+'Hand'))}
 for(const[f,r]of[['Thumb',1.5],['Index',1.2],['Middle',1.25],['Ring',1.2],['Pinky',1.05]])for(let k=1;k<4;k++){const a=BP[bi(S+'Hand'+f+k)],q=BP[bi(S+'Hand'+f+(k+1))],m=a.clone().add(q).multiplyScalar(.5),l=a.distanceTo(q),R=r*(1-(k-1)*.1)*(f==='Thumb'&&k===1?1.3:1);add([[new T.CapsuleGeometry(R*(k<2?1.12:1),l*.95,4,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),q.clone().sub(a).normalize())).translate(m.x,m.y,m.z),k<2?LEA2:SKN]],rig(S+'Hand'+f+k))}
 /* shoulder: a big rounded plate and two smaller ones that hang below it */
 const cap=(xs,rs,am,c,w,yo,rim)=>{const P=xs.map((x,i)=>Array.from({length:15},(_,j)=>{const u=j/7-1,a=u*am;return[x*s+(i===xs.length-1?s*1.6*(1-u*u):0),143.4+yo+cos(a)*rs[i],-7+sin(a)*rs[i]*1.04]}));sheet(s>0?[...P].reverse():P,.9,c,EDGE,w);cord(P[xs.length-1],rim,EDGE,w,0,5);for(const j of[0,14])cord(P.map(r=>r[j]),rim*.8,EDGE,w,0,5);return P};
 const w1=rig([S+'Shoulder',.35],[S+'Arm',.65]),w2=rig(S+'Arm');cap([29,32,35.6],[10.2,9.9,9],1.25,STEEL2,w2,.1,.55);cap([24,28,31.6],[12,11.7,10.6],1.4,STEEL2,w2,.2,.6);const P=cap([9.5,12.5,16.5,21,25,27.4],[5.4,10.2,13,13.9,13.4,12.6],1.5,STEEL,w1,.6,.75);for(const j of[3,11])add([[xf(new T.SphereGeometry(.8,6,5),...P[4][j]),EDGE]],w1)}
/* ---- legs: dark trousers, steel knees and shins, brown boots ---- */
for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wL(S),X=8.2*s,LR=(R,c,w=W,N=16)=>add([[tubeR('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]??X]),N,3),c]],w);
 LR([[34,5.4,5.9,-1.4],[40,7,7.6,-.8],[44,7.9,8.4,-.2],[47,7.4,8,.2],[52,7.6,8.2,.2],[58,8,8.5,0],[64,8.7,9.2,-.2],[70,9,9.7,-.4],[84,10,10.8,-.6],[93,9.8,10.6,-.6,X*.93],[100,8.6,9.4,-.5,X*.8]],TROU);
 if(s<0){LR([[72,9,9.7],[72.3,9.8,10.5],[75.2,10,10.7],[75.5,9.2,9.9]],LEA);add([[box(3,3.6,1,X+2.4,73.8,10.6),STEEL]],W)}
 const wk=rig([S+'UpLeg',.45],[S+'Leg',.55]),pad=(L,z0,c,w,rim)=>{const P=L.map(([y,am,r,pt])=>Array.from({length:9},(_,j)=>{const u=j/4-1,a=u*am;return[X+sin(a)*r,y+(pt||0)*(1-abs(u)),z0+cos(a)*(r+1.2)+(j===4?.7:0)]}));sheet([...P].reverse(),1,c,EDGE,w);cord([...P.map(r=>r[0]),...[...P].reverse().map(r=>r[8]),P[0][0]],rim,EDGE,w,0,5)};
 /* boot of brown leather up to the knee, with straps round the calf */
 LR([[8,5.4,6.5,-3.4],[14,5.6,6.6,-3],[20,6.3,7.1,-2.6],[30,7.3,8.2,-1.6],[38,7.7,8.6,-.9],[43,7.8,8.6,-.4],[44.4,7.2,8,-.4]],LEA,(x,y)=>lin(-y,[[S+'Leg',-13],[S+'Foot',-7]]));
 for(const y of[17,25,33,40]){const k=(y-13)/28;LR([[y,mix(5.9,7.5,k),mix(6.8,8.3,k),mix(-2.9,-.7,k)],[y+.2,mix(6.7,8.3,k),mix(7.6,9.2,k),mix(-2.9,-.7,k)],[y+2.2,mix(6.9,8.4,k),mix(7.8,9.3,k),mix(-2.8,-.7,k)],[y+2.4,mix(6.2,7.8,k),mix(7.1,8.6,k),mix(-2.8,-.7,k)]],LEA2,rig(S+'Leg'))}
 pad([[43.5,1.05,9,1.5],[36,1.15,9.2,0],[27,1.1,8.7,0],[19,1,8,0],[13.5,.8,7.6,-2.4]],-.4,STEEL,rig(S+'Leg'),.6);cord([[42,9.4],[34,9.7],[24,9.1],[14,8.1]].map(([y,r])=>[X,y,r]),.55,STEEL2,rig(S+'Leg'),0,5);
 pad([[59.5,.6,8.4,1.6],[56,.98,9.4,0],[51.5,1.08,9.9,0],[47,.95,9.2,0],[43.6,.55,8.2,-1.6]],.6,STEEL,wk,.6);add([[gem(X,51.6,12,[4,4.6,1.6]),STEEL2]],wk);
 const F=(R,c,w=wF(S))=>add([[tubeR('z',R.map(r=>[...r,X]),14,3),c]],w);F([[-10,3.1,3,4],[-8.2,4.3,4.4,4.8],[-3,4.9,6,6.5],[2,5,5.4,6.1],[7,5.3,4.2,4.8],[12,5.2,3.4,3.9],[16,4.1,2.6,3.1],[18.2,1.9,1.3,2.2]],LEA2);F([[-10.6,3.7,.9,.9],[-8,4.9,1,1],[0,4.8,1,1],[8,5.8,1,1],[14,5.3,1,1],[18.8,2.3,.9,.9]],DARK);
 {const P=[[2,5.2,11.6],[6,5.2,9.6],[10,5,7.9]].map(([z,r,y])=>Array.from({length:7},(_,j)=>{const u=j/3-1;return[X+u*r,y-u*u*3.4,z]}));sheet([...P].reverse(),.8,STEEL,EDGE,rig(S+'Foot'));cord(P[2],.5,EDGE,rig(S+'Foot'),0,5)}}
};
const head=()=>{
const wM=(x,y)=>lin(y,[['Spine2',151],['Neck',157]]),wO=(x,y)=>lin(y,[['Spine2',150],['Neck',155],['Head',161]]),wR=(x,y)=>lin(y,[['Spine2',148],['Neck',158]]);
/* ---- the scarf wound three times round the neck ---- */
fold(q=>[sin(q)*17.4,144.6-4.6*max(0,cos(q))**2+1.6*abs(sin(q))-1.2*max(0,-cos(q)),-4.6+cos(q)*(14.2+1.6*max(0,cos(q)))],3.3,2.5,RED,wR,34);
fold(q=>[sin(q+.1)*15.2,149.2-3.4*max(0,cos(q-.35))**2+.8*sin(q),-4.4+cos(q)*14.2],3.1,2.7,RED2,wR,34);
fold(q=>[sin(q)*13.4,153-1.8*max(0,cos(q+.4))**2-.7*sin(q),-3.8+cos(q)*13.2],3,2.6,RED,wR,34);
/* ---- the hood: pointed over the brow, dark inside ---- */
{const R=[[150,12,11.6,.72,0],[154,12,12.6,.70,.8],[158,12.2,13.6,.70,1.6],[163,12.7,14.6,.74,2.6],[168,12.9,15.2,.78,3.4],[173,12.8,15.4,.76,4.2],[178,12,15.2,.64,5],[182,10.4,14.4,.47,5.6],[185.6,7.8,12.8,.28,5.6],[188.4,4.4,10,.14,4.6],[190.2,1.2,5.4,.04,2]],P=cr(R,2).map(([y,a,b,o,f])=>Array.from({length:29},(_,j)=>{const u=j/28,q=mix(o,TAU-o,u),e=1-ss(0,.2,min(u,1-u));return[sin(q)*a,y+e*f*.1-max(0,-cos(q))**3*ss(174,190,y)*4,-2.4+cos(q)*b+e*f]}));sheet(P,1.3,HOOD,DARK,wO);
 const rim=[...P.map(r=>r[0]),...[...P].reverse().map(r=>r[28])];cord(rim,1,PANEL,wO,0,6);cord(P.map(r=>[r[14][0],r[14][1],r[14][2]-.5]),.42,PANEL,wO,0,5);for(const j of[6,22])cord(P.slice(2,-3).map(r=>[r[j][0]*1.01,r[j][1],r[j][2]]),.3,PANEL,wO,0,4);
 /* black lining close to the head, so that the face lies in shade */
 const I=R.slice(2,-1).map(([y,a,b])=>Array.from({length:19},(_,j)=>{const q=mix(.72,TAU-.72,j/18);return[sin(q)*min(a-1.6,10.6),y-.6,-2.2+cos(q)*(b-3.4)]}));sheet(I,.4,DARK,DARK,wO);
 /* a black cap that comes down to the brow */
 const C=cr(HR,4).filter(r=>r[0]>=173.6),K=C.map((r,i)=>Array.from({length:17},(_,j)=>{const a=mix(-1.9,1.9,j/16),c=cos(a);return[sin(a)*(r[1]+.7),r[0]+(i===0?-.7*(1-abs(a)/1.9):0),r[3]+c*(r[2]+.7)*(c>0?1-.055*c*c*c:1)]}));sheet(K,.4,DARK,DARK,wH)}
add([[tubeR('y',[[146,5.6,5.8,-4.4],[153,5.4,5.8,-3.6],[161,5.9,6.6,-2.4]],14,3),DARK]],(x,y)=>lin(y,[['Neck',153],['Head',160]]));
/* ---- the mask, drawn to a ridge over the nose ---- */
{const Q=cr(HR,4).filter(r=>r[0]>=157.7&&r[0]<=168.2),P=Q.map((r,i)=>Array.from({length:25},(_,j)=>{const a=mix(-1.9,1.9,j/24),c=cos(a),t=i/(Q.length-1),n=1-ss(0,.4,abs(a));return[sin(a)*(r[1]+.8),r[0]+(i===Q.length-1?1.7*n-1.2*(1-n):0),r[3]+c*(r[2]+.8)*(c>0?1-.055*c*c*c:1)+n*2.6*ss(.4,1,t)]}));sheet(P,.5,'#2b2e39',DARK,wH);for(const k of[.3,.62])cord(P[Math.round(k*(P.length-1))].filter((_,j)=>j%3===0).map(q=>[q[0]*1.01,q[1],q[2]+.2]),.3,'#15171f',wH,0,4)}
};
/* ---- the part of the face one sees: narrow teal eyes in the shade of the hood ---- */
/* shut: 1 with closed lids, 2 only what glows, on black */
const face=shut=>{const c=document.createElement('canvas');c.width=640;c.height=960;const x=c.getContext('2d'),X=v=>320+v*32,Y=v=>(187-v)*32,INK='#10131f';x.fillStyle=SKN;x.fillRect(0,0,640,960);x.lineCap=x.lineJoin='round';
 const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 x.fillStyle='#7c4f3c';x.fillRect(0,0,640,Y(173.2));P([[-10,173.4],[-10,170.8],[-6.5,170.4,-1.4,171.6],[0,172.4,1.4,171.6],[6.5,170.4,10,170.8],[10,173.4]],'#7c4f3c');
 if(shut===2){x.fillStyle='#000';x.fillRect(0,0,640,960);for(const s of[-1,1]){x.save();P([[s*1.5,168.5],[s*3,170.4,s*6.4,170.9],[s*6,168.2,s*4,167.6],[s*2.4,167.5,s*1.5,168.5]],'#0a4a46');x.clip();x.fillStyle='#1fcfbd';x.beginPath();x.ellipse(X(s*3.75),Y(169.1),44,49,0,0,7);x.fill();x.fillStyle='#04161a';x.beginPath();x.ellipse(X(s*3.75),Y(169.2),10,24,0,0,7);x.fill();x.restore()}}
 else for(const s of[-1,1]){const e=(a,b)=>[s*a,b],E=(a,b,c,d)=>[s*a,b,s*c,d];
  if(shut===1)P([e(1.6,168.7),E(3.8,168.2,6.3,169.6)],0,INK,15);else{x.save();P([e(1.5,168.5),E(3,170.4,6.4,170.9),E(6,168.2,4,167.6),E(2.4,167.5,1.5,168.5)],'#eafffb');x.clip();for(const[r,col]of[[50,'#0c6f73'],[41,EYE],[24,'#b9fff2']]){x.fillStyle=col;x.beginPath();x.ellipse(X(s*3.75),Y(169.1),r,r*1.12,0,0,7);x.fill()}x.fillStyle='#06262c';x.beginPath();x.ellipse(X(s*3.75),Y(169.2),11,25,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X(s*3.75-.45),Y(169.8),8,0,7);x.fill();x.restore();
   P([e(1.2,168.6),E(3,170.6,7,171.3)],0,INK,20);P([e(2.2,167.3),E(4,166.9,5.8,168.1)],0,'#7d4a3a',6)}
  P([e(.9,171),E(3.4,172.3,7.6,174.2),E(4,174.2,.8,172.6)],INK,INK,10)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

/* ---- all of it as skinned meshes ---- */
/* his own paint, so that he can darken without the world */
const paint=mat.clone();paint.onBeforeCompile=mat.onBeforeCompile;const LIT=new T.Color(1,1,1),DIM=new T.Color('#3a3f6e');
export const dress=()=>{const B=mkBuf(),D=mkBuf();into(B);body();into(D);head();
  const gB=buf(B),gD=buf(D);wear(paint,kindsOf(gB,gD));const b=[skin(gB,paint),skin(buf(B,1),inkH)],h=[skin(gD,paint),skin(buf(D,1),inkH)],FT=[face(0),face(1)],faceM=new T.MeshToonMaterial({gradientMap:ramp,map:FT[0],emissive:'#ffffff',emissiveMap:face(2),emissiveIntensity:.15}),f=skin(faceG,faceM);h.push(f);
  for(const m of[b[0],h[0],f])m.castShadow=m.receiveShadow=true;f.receiveShadow=false;
  /* k: 0 in the light, 1 a shadow in which only the eyes glow */
  const shade=k=>{paint.color.copy(LIT).lerp(DIM,k);faceM.color.copy(paint.color);faceM.emissiveIntensity=faceM.map===FT[1]?0:.15+.85*k};
  /* through his own eyes the shoulder plates, and on the ropes the upper arms too, would fill the picture: leave them out. 0 all, 1 no plates, 2 only the arms in front of him and his legs */
  const UP=['LeftShoulder','LeftArm','RightShoulder','RightArm'].map(bi),TRUNK=[...UP,...['Hips','Spine','Spine1','Spine2','Neck'].map(bi)],IX=[1,2].map(k=>b.map(m=>{const g=m.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=[];
    for(let i=0;i<p.count;i+=3){let w=0,far=0;for(let j=i;j<i+3;j++){for(let n=0;n<4;n++)if((k>1?TRUNK:UP).includes(si.getComponent(j,n)))w+=sw.getComponent(j,n)/3;far+=hypot(p.getY(j)-143.4,p.getZ(j)+7)/3}if(!(w>.5&&(k>1||far>8.9)))ix.push(i,i+1,i+2)}return new T.Uint32BufferAttribute(ix,1)}));
  /* the hooks on his guns. While one is out on its rope, its corners are drawn together inside the barrel, so that the gun is empty */
  const HOOK=['LeftForeArm','RightForeArm'].map((n,s)=>b.map(m=>{const p=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,j=bi(n),ix=[];for(let i=0;i<p.count;i++)if(si.getX(i)===j&&p.getX(i)*(s?-1:1)>73&&p.getY(i)>148.5)ix.push(i);return{p,ix,old:ix.map(i=>[p.getX(i),p.getY(i),p.getZ(i)]),x:s?-70:70}})),out=[false,false];
  const hook=(s,o)=>{if(out[s]===o)return;out[s]=o;for(const{p,ix,old,x}of HOOK[s]){ix.forEach((i,k)=>o?p.setXYZ(i,x,154.4,-7):p.setXYZ(i,...old[k]));p.addUpdateRange(ix[0]*3,(ix[ix.length-1]-ix[0]+1)*3);p.needsUpdate=true}};
  let now=0;const eyes=k=>{if(k!==now){now=k;b.forEach((m,i)=>m.geometry.setIndex(k?IX[k-1][i]:null))}};
  return{body:b,head:h,faceM,FT,shade,eyes,hook,paint}};
